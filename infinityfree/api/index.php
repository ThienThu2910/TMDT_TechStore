<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';
require_once __DIR__ . '/admin.php';

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');

function api_path(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/api', PHP_URL_PATH) ?: '/api';
    if (strpos($path, '/api') === 0) $path = substr($path, 4);
    $path = '/' . trim($path, '/');
    return $path === '/' ? '/' : $path;
}

function api_user_login(array $user): void
{
    app_ok(['token' => app_issue_token($user), 'user' => app_public_user($user)]);
}

function api_auth_rate_limit(string $action): void
{
    $pdo = app_db();
    $ipHash = hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    $statement = $pdo->prepare('SELECT COUNT(*) FROM auth_attempts WHERE ip_hash=? AND action=? AND created_at >= UTC_TIMESTAMP() - INTERVAL 15 MINUTE');
    $statement->execute([$ipHash, $action]);
    if ((int) $statement->fetchColumn() >= 40) app_fail(429, 'Bạn thử quá nhiều lần. Vui lòng quay lại sau ít phút.');
    $pdo->prepare('INSERT INTO auth_attempts(ip_hash,action) VALUES(?,?)')->execute([$ipHash, $action]);
    if (random_int(1, 50) === 1) $pdo->exec('DELETE FROM auth_attempts WHERE created_at < UTC_TIMESTAMP() - INTERVAL 1 DAY');
}

function api_review_rows(int $productId, int $limit = 50): array
{
    $statement = app_db()->prepare("SELECT r.id,r.rating,r.comment,r.created_at,u.name AS customer
        FROM reviews r JOIN users u ON u.id=r.user_id WHERE r.product_id=? AND r.status='visible'
        ORDER BY r.created_at DESC LIMIT " . max(1, min(50, $limit)));
    $statement->execute([$productId]);
    return array_map(static function ($row) {
        return ['id' => (int) $row['id'], 'rating' => (int) $row['rating'], 'comment' => $row['comment'] ?: '',
            'customer' => $row['customer'], 'createdAt' => app_iso($row['created_at'])];
    }, $statement->fetchAll());
}

function api_product_detail(int $id): array
{
    $product = app_product($id);
    if (!$product) app_fail(404, 'Không tìm thấy sản phẩm.');
    $product['reviewList'] = api_review_rows($id);
    return $product;
}

function api_catalog(): array
{
    $statement = app_db()->query('SELECT id,name,slug FROM categories WHERE is_active=1 ORDER BY sort_order,name');
    $categories = array_map(static function ($row) {
        return ['id' => (int) $row['id'], 'name' => $row['name'], 'slug' => $row['slug']];
    }, $statement->fetchAll());
    $statement = app_db()->query("SELECT r.id,r.rating,r.comment,r.created_at,u.name AS customer,p.name AS product
        FROM reviews r JOIN users u ON u.id=r.user_id JOIN products p ON p.id=r.product_id
        WHERE r.status='visible' AND r.comment IS NOT NULL AND r.comment<>'' AND p.status='active'
        ORDER BY r.created_at DESC LIMIT 6");
    $latest = array_map(static function ($row) {
        return ['id' => (int) $row['id'], 'rating' => (int) $row['rating'], 'comment' => $row['comment'],
            'customer' => $row['customer'], 'product' => $row['product'], 'createdAt' => app_iso($row['created_at'])];
    }, $statement->fetchAll());
    return ['categories' => $categories, 'products' => app_product_rows(), 'latestReviews' => $latest];
}

function api_order_rows(string $where, array $params = [], string $tail = ''): array
{
    $statement = app_db()->prepare("SELECT o.* FROM orders o $where ORDER BY o.created_at DESC,o.id DESC $tail");
    $statement->execute($params);
    return app_serialize_orders($statement->fetchAll());
}

function api_create_order(array $user, array $body): array
{
    $customer = app_str($body['customer'] ?? '', 'Họ tên người nhận', 2, 120);
    $phone = preg_replace('/\s+/', '', (string) ($body['phone'] ?? ''));
    if (!preg_match('/^(0|\+84)\d{9}$/', $phone)) app_fail(400, 'Số điện thoại không hợp lệ.');
    $address = app_str($body['address'] ?? '', 'Địa chỉ giao hàng', 8, 700);
    $note = is_string($body['note'] ?? null) ? app_substr(trim($body['note']), 0, 500) : '';
    $method = ($body['payment'] ?? '') === 'SIMULATED' ? 'SIMULATED' : 'COD';
    $couponCode = is_string($body['coupon'] ?? null) ? trim($body['coupon']) : '';
    $items = $body['items'] ?? null;
    if (!is_array($items) || !$items || count($items) > 50) app_fail(400, 'Giỏ hàng đang trống.');

    $quantities = [];
    foreach ($items as $item) {
        if (!is_array($item)) app_fail(400, 'Thông tin sản phẩm trong giỏ không hợp lệ.');
        $id = app_int($item['productId'] ?? null, 'Mã sản phẩm', 1);
        $qty = app_int($item['qty'] ?? null, 'Số lượng', 1, 100);
        $quantities[$id] = ($quantities[$id] ?? 0) + $qty;
    }
    ksort($quantities, SORT_NUMERIC);
    $pdo = app_db();
    $pdo->beginTransaction();
    try {
        $statement = $pdo->prepare("SELECT id FROM users WHERE id=? AND status='active' FOR UPDATE");
        $statement->execute([(int) $user['id']]);
        if (!$statement->fetch()) app_fail(403, 'Tài khoản không hoạt động.');

        $resolved = [];
        $subtotalCents = 0;
        foreach ($quantities as $id => $qty) {
            $statement = $pdo->prepare('SELECT id,name,price,stock,status FROM products WHERE id=? FOR UPDATE');
            $statement->execute([(int) $id]);
            $product = $statement->fetch();
            if (!$product || $product['status'] !== 'active') app_fail(400, 'Một sản phẩm trong giỏ hàng không còn kinh doanh.');
            if ((int) $product['stock'] < $qty) {
                app_fail(409, (int) $product['stock'] === 0 ? $product['name'] . ' đã hết hàng.' : $product['name'] . ' chỉ còn ' . (int) $product['stock'] . ' sản phẩm trong kho.');
            }
            $unitCents = app_to_cents($product['price']);
            $subtotalCents += $unitCents * $qty;
            $resolved[] = ['product' => $product, 'qty' => $qty, 'unitCents' => $unitCents];
        }

        $discountCents = 0;
        $coupon = null;
        if ($couponCode !== '') [$coupon, $discountCents] = app_coupon($pdo, $couponCode, $subtotalCents, (int) $user['id'], true);
        $totalCents = max(0, $subtotalCents - $discountCents);
        $statement = $pdo->prepare("INSERT INTO orders(user_id,status,subtotal,discount_amount,total_amount,recipient_name,recipient_phone,shipping_address,note,payment_method)
            VALUES(?,'pending',?,?,?,?,?,?,?,?)");
        $statement->execute([(int) $user['id'], app_from_cents($subtotalCents), app_from_cents($discountCents), app_from_cents($totalCents),
            $customer, $phone, $address, $note ?: null, $method]);
        $orderId = (int) $pdo->lastInsertId();

        foreach ($resolved as $line) {
            $product = $line['product'];
            $qty = (int) $line['qty'];
            $unitCents = (int) $line['unitCents'];
            $pdo->prepare('INSERT INTO order_items(order_id,product_id,product_name,quantity,unit_price,line_total) VALUES(?,?,?,?,?,?)')
                ->execute([$orderId, (int) $product['id'], $product['name'], $qty, app_from_cents($unitCents), app_from_cents($unitCents * $qty)]);
            $pdo->prepare('UPDATE products SET stock=stock-?,sales_count=sales_count+? WHERE id=?')
                ->execute([$qty, $qty, (int) $product['id']]);
            $pdo->prepare("INSERT INTO inventory_transactions(product_id,order_id,quantity_change,type,note,created_by) VALUES(?,?,?,'sale','Khách đặt hàng',?)")
                ->execute([(int) $product['id'], $orderId, -$qty, (int) $user['id']]);
        }
        $pdo->prepare('INSERT INTO payments(order_id,method,amount,status) VALUES(?,?,?,?)')
            ->execute([$orderId, $method, app_from_cents($totalCents), $method === 'COD' ? 'pending' : 'simulated']);
        $pdo->prepare("INSERT INTO order_status_history(order_id,status,note,changed_by) VALUES(?,'pending','Đơn hàng được tạo',?)")
            ->execute([$orderId, (int) $user['id']]);
        if ($coupon) {
            $pdo->prepare('INSERT INTO coupon_usages(coupon_id,user_id,order_id,discount_amount) VALUES(?,?,?,?)')
                ->execute([(int) $coupon['id'], (int) $user['id'], $orderId, app_from_cents($discountCents)]);
            $pdo->prepare('UPDATE coupons SET used_count=used_count+1 WHERE id=?')->execute([(int) $coupon['id']]);
        }
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $error;
    }
    return api_order_rows('WHERE o.id=?', [$orderId])[0];
}

function api_cancel_customer_order(array $user, int $id): array
{
    $pdo = app_db();
    $pdo->beginTransaction();
    try {
        $statement = $pdo->prepare('SELECT * FROM orders WHERE id=? AND user_id=? FOR UPDATE');
        $statement->execute([$id, (int) $user['id']]);
        $order = $statement->fetch();
        if (!$order) app_fail(404, 'Không tìm thấy đơn hàng.');
        if (!in_array($order['status'], ['pending', 'confirmed'], true)) app_fail(409, 'Chỉ có thể hủy đơn đang chờ xác nhận hoặc đã xác nhận.');
        app_cancel_order($pdo, $order, (int) $user['id'], 'Khách hàng hủy đơn');
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $error;
    }
    return api_order_rows('WHERE o.id=?', [$id])[0];
}

function api_route(): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $path = api_path();
    $pdo = app_db();

    if ($method === 'GET' && $path === '/health') {
        $count = (int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
        app_json(['success' => true, 'message' => 'AltF4Tech API đang hoạt động', 'db' => 'connected', 'products' => $count]);
    }

    if ($method === 'GET' && $path === '/catalog') app_ok(api_catalog());

    if ($method === 'GET' && $path === '/products') {
        $query = $_GET;
        $where = ["p.status='active'"];
        $params = [];
        if (!empty($query['q'])) { $where[] = '(p.name LIKE ? OR p.description LIKE ?)'; $params[] = '%' . $query['q'] . '%'; $params[] = '%' . $query['q'] . '%'; }
        if (!empty($query['category'])) { $where[] = 'c.slug=?'; $params[] = (string) $query['category']; }
        if (!empty($query['brand'])) { $where[] = 'b.name=?'; $params[] = (string) $query['brand']; }
        if (isset($query['minPrice']) && is_numeric($query['minPrice'])) { $where[] = 'p.price>=?'; $params[] = (float) $query['minPrice']; }
        if (isset($query['maxPrice']) && is_numeric($query['maxPrice'])) { $where[] = 'p.price<=?'; $params[] = (float) $query['maxPrice']; }
        $orderMap = ['price_asc' => 'p.price ASC', 'price_desc' => 'p.price DESC', 'popular' => 'p.sales_count DESC', 'newest' => 'p.created_at DESC'];
        $order = $orderMap[$query['sort'] ?? ''] ?? 'p.is_featured DESC,p.sales_count DESC,p.id ASC';
        $limit = max(1, min(100, (int) ($query['limit'] ?? 24)));
        $page = max(1, (int) ($query['page'] ?? 1));
        $whereSql = 'WHERE ' . implode(' AND ', $where);
        $rows = app_product_rows($whereSql, $params, $order, $limit, ($page - 1) * $limit);
        $count = $pdo->prepare("SELECT COUNT(*) FROM products p LEFT JOIN categories c ON c.id=p.category_id LEFT JOIN brands b ON b.id=p.brand_id $whereSql");
        $count->execute($params);
        app_json(['success' => true, 'data' => $rows, 'meta' => ['page' => $page, 'limit' => $limit, 'total' => (int) $count->fetchColumn()]]);
    }

    if (preg_match('#^/products/(\d+)$#', $path, $match)) {
        $id = (int) $match[1];
        if ($method === 'GET') app_ok(api_product_detail($id));
        if ($method === 'POST') {
            $user = app_current_user();
            $body = app_body();
            $rating = app_int($body['rating'] ?? null, 'Số sao', 1, 5);
    $comment = is_string($body['comment'] ?? null) ? app_substr(trim($body['comment']), 0, 1000) : '';
            $statement = $pdo->prepare("SELECT o.id FROM orders o JOIN order_items oi ON oi.order_id=o.id
                WHERE o.user_id=? AND oi.product_id=? AND o.status IN ('delivered','completed')
                AND NOT EXISTS(SELECT 1 FROM reviews r WHERE r.order_id=o.id AND r.product_id=oi.product_id AND r.user_id=o.user_id)
                ORDER BY o.created_at DESC LIMIT 1");
            $statement->execute([(int) $user['id'], $id]);
            $eligible = $statement->fetch();
            if (!$eligible) app_fail(403, 'Bạn chỉ có thể đánh giá sản phẩm sau khi đã nhận hàng (và mỗi đơn đánh giá một lần).');
            $pdo->prepare('INSERT INTO reviews(product_id,user_id,order_id,rating,comment) VALUES(?,?,?,?,?)')
                ->execute([$id, (int) $user['id'], (int) $eligible['id'], $rating, $comment ?: null]);
            app_ok(api_product_detail($id));
        }
    }

    if ($method === 'POST' && $path === '/newsletter') {
        $email = strtolower(app_str(app_body()['email'] ?? '', 'Email', 1, 190));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) app_fail(400, 'Email không hợp lệ.');
        $pdo->prepare('INSERT IGNORE INTO subscribers(email) VALUES(?)')->execute([$email]);
        app_ok(['email' => $email]);
    }

    if ($method === 'POST' && ($path === '/auth/register' || $path === '/auth/login')) {
        api_auth_rate_limit($path === '/auth/login' ? 'login' : 'register');
        $body = app_body();
        if ($path === '/auth/register') {
            $name = app_str($body['name'] ?? '', 'Họ tên', 2, 120);
            $email = strtolower(app_str($body['email'] ?? '', 'Email', 1, 190));
            $password = is_string($body['password'] ?? null) ? $body['password'] : '';
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) app_fail(400, 'Email không hợp lệ.');
            if (strlen($password) < 8) app_fail(400, 'Mật khẩu tối thiểu 8 ký tự.');
            if (strlen($password) > 72) app_fail(400, 'Mật khẩu tối đa 72 ký tự.');
            $statement = $pdo->prepare('SELECT id FROM users WHERE email=?');
            $statement->execute([$email]);
            if ($statement->fetch()) app_fail(409, 'Email này đã được đăng ký.');
            $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);
            $pdo->prepare("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'customer')")
                ->execute([$name, $email, $hash]);
            api_user_login(['id' => (int) $pdo->lastInsertId(), 'name' => $name, 'email' => $email, 'role' => 'customer']);
        }
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        $statement = $pdo->prepare('SELECT id,name,email,phone,password_hash,role,status FROM users WHERE email=?');
        $statement->execute([$email]);
        $user = $statement->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) app_fail(401, 'Email hoặc mật khẩu không chính xác.');
        if ($user['status'] !== 'active') app_fail(403, 'Tài khoản đã bị khóa. Vui lòng liên hệ cửa hàng.');
        api_user_login($user);
    }

    if ($path === '/auth/me' && $method === 'GET') app_ok(app_public_user(app_current_user()));
    if ($path === '/auth/me' && $method === 'PATCH') {
        $user = app_current_user();
        $body = app_body();
        $name = app_str($body['name'] ?? '', 'Họ tên', 2, 120);
        $phone = is_string($body['phone'] ?? null) ? preg_replace('/\s+/', '', $body['phone']) : '';
        if ($phone !== '' && !preg_match('/^(0|\+84)\d{9}$/', $phone)) app_fail(400, 'Số điện thoại không hợp lệ.');
        $pdo->prepare('UPDATE users SET name=?,phone=? WHERE id=?')->execute([$name, $phone ?: null, (int) $user['id']]);
        $user['name'] = $name;
        $user['phone'] = $phone ?: null;
        app_ok(app_public_user($user));
    }

    if ($method === 'POST' && $path === '/coupons/validate') {
        $user = app_current_user();
        $body = app_body();
        $code = app_str($body['code'] ?? '', 'Mã giảm giá', 1, 50);
        $subtotal = $body['subtotal'] ?? null;
        if (!is_numeric($subtotal) || (float) $subtotal <= 0) app_fail(400, 'Giỏ hàng đang trống.');
        [$coupon, $discount] = app_coupon($pdo, $code, app_to_cents($subtotal), (int) $user['id']);
        app_ok(['code' => $coupon['code'], 'description' => $coupon['description'] ?? '', 'discount' => app_from_cents($discount)]);
    }

    if (preg_match('#^/wishlist(?:/(\d+))?$#', $path, $match)) {
        $user = app_current_user();
        $id = isset($match[1]) && $match[1] !== '' ? (int) $match[1] : null;
        $statement = $pdo->prepare('INSERT IGNORE INTO wishlists(user_id) VALUES(?)');
        if ($method === 'PUT' || ($method === 'GET' && $id === null)) $statement->execute([(int) $user['id']]);
        $statement = $pdo->prepare('SELECT id FROM wishlists WHERE user_id=?');
        $statement->execute([(int) $user['id']]);
        $wishlistId = (int) $statement->fetchColumn();
        if ($method === 'GET' && $id === null) {
            $statement = $pdo->prepare('SELECT product_id FROM wishlist_items WHERE wishlist_id=? ORDER BY id');
            $statement->execute([$wishlistId]);
            app_ok(array_map('intval', $statement->fetchAll(PDO::FETCH_COLUMN)));
        }
        if ($method === 'PUT' && $id === null) {
            $body = app_body();
            $ids = is_array($body['ids'] ?? null) ? array_slice(array_values(array_unique(array_filter(array_map('intval', $body['ids']), static function ($n) { return $n > 0; }))), 0, 200) : [];
            if ($ids) {
                $marks = implode(',', array_fill(0, count($ids), '?'));
                $statement = $pdo->prepare("SELECT id FROM products WHERE id IN ($marks)");
                $statement->execute($ids);
                foreach ($statement->fetchAll(PDO::FETCH_COLUMN) as $validId) {
                    $pdo->prepare('INSERT IGNORE INTO wishlist_items(wishlist_id,product_id) VALUES(?,?)')->execute([$wishlistId, (int) $validId]);
                }
            }
            $statement = $pdo->prepare('SELECT product_id FROM wishlist_items WHERE wishlist_id=? ORDER BY id');
            $statement->execute([$wishlistId]);
            app_ok(array_map('intval', $statement->fetchAll(PDO::FETCH_COLUMN)));
        }
        if ($id !== null && $method === 'PUT') {
            $statement = $pdo->prepare('SELECT id FROM products WHERE id=?');
            $statement->execute([$id]);
            if ($statement->fetch()) $pdo->prepare('INSERT IGNORE INTO wishlist_items(wishlist_id,product_id) VALUES(?,?)')->execute([$wishlistId, $id]);
        } elseif ($id !== null && $method === 'DELETE') {
            $pdo->prepare('DELETE FROM wishlist_items WHERE wishlist_id=? AND product_id=?')->execute([$wishlistId, $id]);
        }
        if ($id !== null && in_array($method, ['PUT', 'DELETE'], true)) {
            $statement = $pdo->prepare('SELECT product_id FROM wishlist_items WHERE wishlist_id=? ORDER BY id');
            $statement->execute([$wishlistId]);
            app_ok(array_map('intval', $statement->fetchAll(PDO::FETCH_COLUMN)));
        }
    }

    if ($path === '/orders' && $method === 'POST') app_ok(api_create_order(app_current_user(), app_body()), 201);
    if ($path === '/orders' && $method === 'GET') {
        $user = app_current_user();
        app_ok(api_order_rows('WHERE o.user_id=?', [(int) $user['id']]));
    }
    if (preg_match('#^/orders/(\d+)(?:/(cancel))?$#', $path, $match)) {
        $user = app_current_user();
        $id = (int) $match[1];
        if (($match[2] ?? '') === 'cancel' && $method === 'POST') app_ok(api_cancel_customer_order($user, $id));
        if (($match[2] ?? '') === '' && $method === 'GET') {
            $rows = api_order_rows('WHERE o.id=? AND o.user_id=?', [$id, (int) $user['id']]);
            if (!$rows) app_fail(404, 'Không tìm thấy đơn hàng.');
            app_ok($rows[0]);
        }
    }

    if (strpos($path, '/admin/') === 0) {
        app_admin_route($method, $path, app_current_user(true));
    }

    app_json(['success' => false, 'message' => 'Không tìm thấy API được yêu cầu.'], 404);
}

try {
    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET' && api_path() === '/health') {
        try {
            $products = (int) app_db()->query('SELECT COUNT(*) FROM products')->fetchColumn();
            app_json(['success' => true, 'message' => 'AltF4Tech API đang hoạt động', 'db' => 'connected', 'products' => $products]);
        } catch (Throwable $error) {
            error_log('[InfinityFree health] ' . $error->getMessage());
            app_json(['success' => false, 'db' => 'unavailable', 'message' => 'API chưa kết nối được database hoặc chưa có bảng products.'], 503);
        }
    }
    api_route();
} catch (AppError $error) {
    $response = ['success' => false, 'message' => $error->getMessage()];
    if ($error->errorCode !== null) $response['code'] = $error->errorCode;
    app_json($response, $error->httpStatus);
} catch (Throwable $error) {
    error_log('[InfinityFree API] ' . $error->getMessage());
    app_json(['success' => false, 'message' => 'Đã có lỗi máy chủ.'], 500);
}
