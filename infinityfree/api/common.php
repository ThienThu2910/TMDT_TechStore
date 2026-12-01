<?php
declare(strict_types=1);

$appConfigPath = __DIR__ . '/config.php';
if (is_file($appConfigPath)) require_once $appConfigPath;
date_default_timezone_set('Asia/Ho_Chi_Minh');

class AppError extends RuntimeException
{
    public $httpStatus;
    public $errorCode;

    public function __construct(int $status, string $message, ?string $code = null)
    {
        parent::__construct($message);
        $this->httpStatus = $status;
        $this->errorCode = $code;
    }
}

function app_fail(int $status, string $message, ?string $code = null): void
{
    throw new AppError($status, $message, $code);
}

function app_json(array $body, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function app_ok($data, int $status = 200): void
{
    app_json(['success' => true, 'data' => $data], $status);
}

function app_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;

    foreach (['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_PORT', 'JWT_SECRET'] as $name) {
        if (!defined($name)) app_fail(503, 'Chưa cấu hình đầy đủ api/config.php.', 'CONFIG_MISSING');
    }
    if (strpos(DB_HOST, 'sqlXXX') !== false || strpos(DB_NAME, 'XXXXXXXX') !== false || strpos(DB_PASSWORD, 'REPLACE_') === 0) {
        app_fail(503, 'Hãy điền thông tin database trong api/config.php.', 'CONFIG_MISSING');
    }
    if (strlen((string) JWT_SECRET) < 32 || strpos((string) JWT_SECRET, 'REPLACE_WITH_') === 0) {
        app_fail(503, 'Hãy đặt JWT_SECRET ngẫu nhiên, riêng tư và dài ít nhất 32 ký tự.', 'CONFIG_MISSING');
    }

    try {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASSWORD,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        $pdo->exec("SET time_zone = '+00:00'");
    } catch (Throwable $error) {
        error_log('[InfinityFree DB] ' . $error->getMessage());
        app_fail(503, 'Không kết nối được database. Hãy kiểm tra thông tin trong api/config.php.', 'DB_UNAVAILABLE');
    }
    return $pdo;
}

function app_body(): array
{
    static $body = null;
    if (is_array($body)) return $body;
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') return $body = [];
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) app_fail(400, 'Nội dung yêu cầu không hợp lệ.');
    return $body = $decoded;
}

function app_strlen(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen(iconv('UTF-8', 'UTF-32LE', $value) ?: $value) / 4;
}

function app_substr(string $value, int $start, ?int $length = null): string
{
    if (function_exists('mb_substr')) return mb_substr($value, $start, $length, 'UTF-8');
    $encoded = iconv('UTF-8', 'UTF-32LE', $value);
    if ($encoded === false) return substr($value, $start, $length);
    $characters = $length === null ? substr($encoded, $start * 4) : substr($encoded, $start * 4, $length * 4);
    return iconv('UTF-32LE', 'UTF-8', $characters) ?: '';
}

function app_str($value, string $label, int $min = 1, int $max = 255): string
{
    $value = is_string($value) ? trim($value) : '';
    if (app_strlen($value) < $min) app_fail(400, $label . ' là bắt buộc' . ($min > 1 ? ' (tối thiểu ' . $min . ' ký tự)' : '') . '.');
    if (app_strlen($value) > $max) app_fail(400, $label . ' quá dài (tối đa ' . $max . ' ký tự).');
    return $value;
}

function app_int($value, string $label, int $min = 0, int $max = 2000000000): int
{
    if (is_string($value) && trim($value) === '') app_fail(400, $label . ' không hợp lệ.');
    $validated = filter_var($value, FILTER_VALIDATE_INT);
    if ($validated === false || $validated < $min || $validated > $max) app_fail(400, $label . ' không hợp lệ.');
    return (int) $validated;
}

function app_iso($value): ?string
{
    if ($value === null || $value === '') return null;
    try {
        return (new DateTimeImmutable((string) $value, new DateTimeZone('UTC')))
            ->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d\TH:i:s\Z');
    } catch (Throwable $error) {
        return null;
    }
}

function app_b64url(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function app_jwt_secret(): string
{
    if (!defined('JWT_SECRET') || strlen((string) JWT_SECRET) < 32 || strpos((string) JWT_SECRET, 'REPLACE_WITH_') === 0) {
        app_fail(503, 'JWT_SECRET chưa được cấu hình an toàn trong api/config.php.', 'CONFIG_MISSING');
    }
    return (string) JWT_SECRET;
}

function app_issue_token(array $user): string
{
    $now = time();
    $header = app_b64url(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload = app_b64url(json_encode([
        'id' => (int) $user['id'],
        'role' => (string) $user['role'],
        'iat' => $now,
        'exp' => $now + 7 * 86400,
    ]));
    $signature = app_b64url(hash_hmac('sha256', $header . '.' . $payload, app_jwt_secret(), true));
    return $header . '.' . $payload . '.' . $signature;
}

function app_current_user(bool $admin = false): array
{
    $authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!$authorization && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authorization = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (!preg_match('/^Bearer\s+(.+)$/i', trim((string) $authorization), $matches)) {
        app_fail(401, 'Vui lòng đăng nhập.');
    }
    $parts = explode('.', $matches[1]);
    if (count($parts) !== 3) app_fail(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
    [$header, $payload, $signature] = $parts;
    $expected = app_b64url(hash_hmac('sha256', $header . '.' . $payload, app_jwt_secret(), true));
    if (!hash_equals($expected, $signature)) app_fail(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
    $decoded = json_decode(base64_decode(strtr($payload, '-_', '+/')), true);
    if (!is_array($decoded) || empty($decoded['id']) || empty($decoded['exp']) || (int) $decoded['exp'] < time()) {
        app_fail(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
    }

    $statement = app_db()->prepare("SELECT id, name, email, phone, role, status FROM users WHERE id = ? LIMIT 1");
    $statement->execute([(int) $decoded['id']]);
    $user = $statement->fetch();
    if (!$user || $user['status'] !== 'active') app_fail(401, 'Tài khoản không còn hoạt động.');
    if ($admin && $user['role'] !== 'admin') app_fail(403, 'Bạn không có quyền thực hiện thao tác này.');
    return $user;
}

function app_public_user(array $user): array
{
    $out = ['id' => (int) $user['id'], 'name' => $user['name'], 'email' => $user['email'], 'role' => $user['role']];
    if (!empty($user['phone'])) $out['phone'] = $user['phone'];
    return $out;
}

function app_slug(string $text): string
{
    $folded = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
    $slug = strtolower((string) $folded);
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
    $slug = trim((string) $slug, '-');
    return substr($slug ?: 'san-pham', 0, 120);
}

function app_product_rows(string $where = "WHERE p.status = 'active'", array $params = [], string $order = 'p.is_featured DESC, p.sales_count DESC, p.id ASC', ?int $limit = null, int $offset = 0): array
{
    $pdo = app_db();
    $sql = "SELECT p.id,p.name,p.slug,p.description,p.price,p.original_price,p.stock,p.is_new,p.is_featured,p.sales_count,p.status,p.created_at,
                   b.name AS brand,c.slug AS category,c.name AS category_name,
                   (SELECT ROUND(AVG(r.rating),1) FROM reviews r WHERE r.product_id=p.id AND r.status='visible') AS rating,
                   (SELECT COUNT(*) FROM reviews r WHERE r.product_id=p.id AND r.status='visible') AS review_count
              FROM products p LEFT JOIN brands b ON b.id=p.brand_id LEFT JOIN categories c ON c.id=p.category_id
              $where ORDER BY $order";
    if ($limit !== null) $sql .= ' LIMIT ' . max(1, min(100, $limit)) . ' OFFSET ' . max(0, $offset);
    $statement = $pdo->prepare($sql);
    $statement->execute($params);
    $rows = $statement->fetchAll();
    if (!$rows) return [];

    $ids = array_map(static function ($row) { return (int) $row['id']; }, $rows);
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $statement = $pdo->prepare("SELECT product_id,image_url FROM product_images WHERE product_id IN ($marks) ORDER BY sort_order,id");
    $statement->execute($ids);
    $images = [];
    foreach ($statement->fetchAll() as $row) $images[(int) $row['product_id']][] = $row['image_url'];
    $statement = $pdo->prepare("SELECT product_id,spec_name,spec_value FROM product_specs WHERE product_id IN ($marks) ORDER BY sort_order,id");
    $statement->execute($ids);
    $specs = [];
    foreach ($statement->fetchAll() as $row) $specs[(int) $row['product_id']][] = [$row['spec_name'], $row['spec_value']];

    $out = [];
    foreach ($rows as $row) {
        $id = (int) $row['id'];
        $price = (float) $row['price'];
        $original = $row['original_price'] !== null ? (float) $row['original_price'] : null;
        $product = [
            'id' => $id, 'name' => $row['name'], 'slug' => $row['slug'],
            'brand' => $row['brand'] ?: 'Khác', 'category' => $row['category'] ?: '',
            'categoryName' => $row['category_name'] ?: '', 'price' => $price,
            'stock' => (int) $row['stock'], 'rating' => (float) ($row['rating'] ?? 0),
            'reviews' => (int) $row['review_count'], 'isNew' => (bool) $row['is_new'],
            'isFeatured' => (bool) $row['is_featured'], 'sold' => (int) $row['sales_count'],
            'status' => $row['status'], 'description' => $row['description'] ?: '',
            'images' => $images[$id] ?? [], 'specs' => $specs[$id] ?? [],
        ];
        if ($original !== null && $original > $price) $product['originalPrice'] = $original;
        $out[] = $product;
    }
    return $out;
}

function app_product(int $id, bool $onlyActive = true): ?array
{
    $where = 'WHERE p.id = ?' . ($onlyActive ? " AND p.status = 'active'" : '');
    $rows = app_product_rows($where, [$id]);
    return $rows[0] ?? null;
}

function app_order_code($id): string
{
    return 'TS' . (10000 + (int) $id);
}

function app_serialize_orders(array $rows): array
{
    if (!$rows) return [];
    $ids = array_map(static function ($row) { return (int) $row['id']; }, $rows);
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $statement = app_db()->prepare("SELECT oi.id,oi.order_id,oi.product_id,oi.product_name,oi.quantity,oi.unit_price,
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id=oi.product_id ORDER BY pi.sort_order,pi.id LIMIT 1) AS image
        FROM order_items oi WHERE oi.order_id IN ($marks) ORDER BY oi.id");
    $statement->execute($ids);
    $itemsByOrder = [];
    foreach ($statement->fetchAll() as $item) {
        $itemsByOrder[(int) $item['order_id']][] = [
            'id' => (int) $item['id'], 'productId' => $item['product_id'] === null ? null : (int) $item['product_id'],
            'name' => $item['product_name'], 'price' => (float) $item['unit_price'],
            'qty' => (int) $item['quantity'], 'image' => $item['image'] ?: '',
        ];
    }
    $out = [];
    foreach ($rows as $row) {
        $status = $row['status'] === 'completed' ? 'delivered' : $row['status'];
        $order = [
            'id' => (string) $row['id'], 'code' => app_order_code($row['id']), 'createdAt' => app_iso($row['created_at']),
            'status' => $status, 'customer' => $row['recipient_name'], 'phone' => $row['recipient_phone'],
            'address' => $row['shipping_address'], 'payment' => $row['payment_method'],
            'subtotal' => (float) $row['subtotal'], 'discount' => (float) $row['discount_amount'],
            'total' => (float) $row['total_amount'], 'items' => $itemsByOrder[(int) $row['id']] ?? [],
        ];
        if ($row['note'] !== null && $row['note'] !== '') $order['note'] = $row['note'];
        if (!empty($row['account_email'])) $order['account'] = ['name' => $row['account_name'], 'email' => $row['account_email']];
        $out[] = $order;
    }
    return $out;
}

function app_to_cents($amount): int
{
    return (int) round(((float) $amount) * 100);
}

function app_from_cents(int $cents): float
{
    return $cents / 100;
}

function app_coupon(PDO $pdo, string $code, int $subtotalCents, int $userId, bool $lock = false): array
{
    $sql = "SELECT * FROM coupons WHERE code=? AND status='active' AND starts_at<=UTC_TIMESTAMP() AND ends_at>=UTC_TIMESTAMP()";
    if ($lock) $sql .= ' FOR UPDATE';
    $statement = $pdo->prepare($sql);
    $statement->execute([strtoupper(trim($code))]);
    $coupon = $statement->fetch();
    if (!$coupon) app_fail(400, 'Mã giảm giá không tồn tại hoặc đã hết hạn.');
    if ((int) $coupon['used_count'] >= (int) $coupon['usage_limit']) app_fail(400, 'Mã giảm giá đã hết lượt sử dụng.');
    if ($subtotalCents < app_to_cents($coupon['minimum_order'])) {
        app_fail(400, 'Đơn hàng chưa đạt giá trị tối thiểu để dùng mã này.');
    }
    $statement = $pdo->prepare("SELECT COUNT(*) FROM coupon_usages cu JOIN orders o ON o.id=cu.order_id WHERE cu.coupon_id=? AND cu.user_id=? AND o.status<>'cancelled'");
    $statement->execute([(int) $coupon['id'], $userId]);
    if ((int) $statement->fetchColumn() > 0) app_fail(400, 'Bạn đã sử dụng mã giảm giá này rồi.');
    $valueCents = app_to_cents($coupon['discount_value']);
    $discount = $coupon['discount_type'] === 'percent' ? (int) round($subtotalCents * (float) $coupon['discount_value'] / 100) : $valueCents;
    if ($coupon['discount_type'] === 'percent' && $coupon['maximum_discount'] !== null) {
        $discount = min($discount, app_to_cents($coupon['maximum_discount']));
    }
    $discount = max(0, min($discount, $subtotalCents));
    return [$coupon, $discount];
}

function app_cancel_order(PDO $pdo, array $order, int $actorId, string $note): void
{
    $statement = $pdo->prepare('SELECT product_id,quantity FROM order_items WHERE order_id=? AND product_id IS NOT NULL');
    $statement->execute([(int) $order['id']]);
    foreach ($statement->fetchAll() as $item) {
        $pdo->prepare('UPDATE products SET stock=stock+?,sales_count=GREATEST(sales_count-?,0) WHERE id=?')
            ->execute([(int) $item['quantity'], (int) $item['quantity'], (int) $item['product_id']]);
        $pdo->prepare("INSERT INTO inventory_transactions(product_id,order_id,quantity_change,type,note,created_by) VALUES(?,?,?,'return',?,?)")
            ->execute([(int) $item['product_id'], (int) $order['id'], (int) $item['quantity'], $note, $actorId]);
    }
    $pdo->prepare("UPDATE orders SET status='cancelled',cancelled_at=UTC_TIMESTAMP() WHERE id=?")->execute([(int) $order['id']]);
    $pdo->prepare("UPDATE payments SET status='cancelled' WHERE order_id=?")->execute([(int) $order['id']]);
    $pdo->prepare("INSERT INTO order_status_history(order_id,status,note,changed_by) VALUES(?,'cancelled',?,?)")
        ->execute([(int) $order['id'], $note, $actorId]);
    $pdo->prepare('UPDATE coupons SET used_count=GREATEST(used_count-1,0) WHERE id IN (SELECT coupon_id FROM coupon_usages WHERE order_id=?)')
        ->execute([(int) $order['id']]);
}
