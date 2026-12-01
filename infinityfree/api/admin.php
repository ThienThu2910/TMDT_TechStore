<?php
declare(strict_types=1);

function admin_coupon_out(array $row): array
{
    return [
        'id' => (int) $row['id'], 'code' => $row['code'], 'description' => $row['description'] ?? '',
        'type' => $row['discount_type'], 'value' => (float) $row['discount_value'],
        'maxDiscount' => $row['maximum_discount'] === null ? null : (float) $row['maximum_discount'],
        'minOrder' => (float) $row['minimum_order'], 'limit' => (int) $row['usage_limit'],
        'used' => (int) $row['used_count'], 'startsAt' => app_iso($row['starts_at']),
        'endsAt' => app_iso($row['ends_at']), 'status' => $row['status'],
    ];
}

function admin_parse_product(array $body): array
{
    $name = app_str($body['name'] ?? '', 'Tên sản phẩm', 2, 220);
    $price = app_int($body['price'] ?? null, 'Giá bán', 1000);
    $original = !empty($body['originalPrice']) ? app_int($body['originalPrice'], 'Giá niêm yết', 1) : null;
    if ($original !== null && $original < $price) app_fail(400, 'Giá niêm yết phải lớn hơn hoặc bằng giá bán.');
    if (array_key_exists('images', $body) && !is_array($body['images'])) app_fail(400, 'Danh sách ảnh sản phẩm không hợp lệ.');
    $images = [];
    foreach (($body['images'] ?? []) as $image) {
        if (!is_string($image)) continue;
        $image = trim($image);
        if ($image !== '' && !in_array($image, $images, true)) $images[] = $image;
    }
    if (count($images) > 10) app_fail(400, 'Mỗi sản phẩm có thể dùng tối đa 10 ảnh.');
    foreach ($images as $image) if (strlen($image) > 700) app_fail(400, 'Đường dẫn ảnh quá dài.');
    $specs = [];
    foreach (($body['specs'] ?? []) as $spec) {
        if (!is_array($spec)) continue;
        $key = app_substr(trim((string) ($spec[0] ?? '')), 0, 120);
        $value = app_substr(trim((string) ($spec[1] ?? '')), 0, 500);
        if ($key !== '' && $value !== '') $specs[] = [$key, $value];
        if (count($specs) >= 30) break;
    }
    $status = in_array($body['status'] ?? '', ['active', 'draft', 'archived'], true) ? $body['status'] : 'active';
    return [
        'name' => $name, 'price' => $price, 'originalPrice' => $original, 'images' => $images,
        'specs' => $specs, 'stock' => app_int($body['stock'] ?? 0, 'Tồn kho'),
        'categoryId' => app_int($body['categoryId'] ?? null, 'Danh mục', 1),
        'brand' => app_str($body['brand'] ?? '', 'Thương hiệu', 1, 120),
        'description' => is_string($body['description'] ?? null) ? app_substr(trim($body['description']), 0, 5000) : '',
        'isNew' => !empty($body['isNew']) ? 1 : 0, 'isFeatured' => !empty($body['isFeatured']) ? 1 : 0,
        'status' => $status,
    ];
}

function admin_local_image_name(string $url): ?string
{
    if (!preg_match('#^/?uploads/products/([0-9a-f-]{16,64})\.(jpg|png|webp)$#i', $url, $match)) return null;
    return $match[1] . '.' . strtolower($match[2]);
}

function admin_assert_product_images(array $images, array $existing = []): void
{
    foreach ($images as $image) {
        if (admin_local_image_name($image) === null && !in_array($image, $existing, true)) {
            app_fail(400, 'Ảnh mới phải được tải lên từ máy và lưu trong thư mục uploads/products/.');
        }
    }
}

function admin_product_image_upload(): void
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') app_fail(400, 'Vui lòng chọn ảnh JPG, JPEG, PNG hoặc WEBP hợp lệ.');
    if (strlen($raw) > 5 * 1024 * 1024) app_fail(413, 'Ảnh vượt quá giới hạn 5 MB.');
    $mime = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    $extensionHeader = strtolower(ltrim((string) ($_SERVER['HTTP_X_IMAGE_EXTENSION'] ?? ''), '.'));
    $detected = (new finfo(FILEINFO_MIME_TYPE))->buffer($raw);
    $allowed = ['image/jpeg' => ['jpg', 'jpeg'], 'image/png' => ['png'], 'image/webp' => ['webp']];
    if (!isset($allowed[$mime]) || !in_array($extensionHeader, $allowed[$mime], true) || $detected !== $mime) {
        app_fail(400, 'Định dạng hoặc nội dung ảnh không khớp. Chỉ hỗ trợ JPG, JPEG, PNG và WEBP.');
    }
    $extension = $mime === 'image/jpeg' ? 'jpg' : ($mime === 'image/png' ? 'png' : 'webp');
    $uuid = bin2hex(random_bytes(16));
    $directory = dirname(__DIR__) . '/uploads/products';
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        app_fail(503, 'Không thể tạo thư mục lưu ảnh. Hãy kiểm tra quyền ghi thư mục uploads/products/.', 'PRODUCT_IMAGE_STORAGE_ERROR');
    }
    $file = $directory . '/' . $uuid . '.' . $extension;
    if (file_put_contents($file, $raw, LOCK_EX) === false) app_fail(503, 'Không thể lưu ảnh. Hãy kiểm tra quyền ghi thư mục uploads/products/.', 'PRODUCT_IMAGE_STORAGE_ERROR');
    app_ok(['url' => '/uploads/products/' . $uuid . '.' . $extension], 201);
}

function admin_brand_id(PDO $pdo, string $name): int
{
    $statement = $pdo->prepare('SELECT id FROM brands WHERE name=? LIMIT 1');
    $statement->execute([$name]);
    $id = $statement->fetchColumn();
    if ($id) return (int) $id;
    $base = app_slug($name);
    $slug = $base;
    $statement = $pdo->prepare('SELECT id FROM brands WHERE slug=?');
    $statement->execute([$slug]);
    if ($statement->fetch()) $slug = $base . '-' . random_int(1000, 999999);
    $pdo->prepare('INSERT INTO brands(name,slug) VALUES(?,?)')->execute([$name, $slug]);
    return (int) $pdo->lastInsertId();
}

function admin_product_slug(PDO $pdo, string $name, int $selfId = 0): string
{
    $base = app_slug($name);
    $statement = $pdo->prepare('SELECT id FROM products WHERE slug=? AND id<>? LIMIT 1');
    $statement->execute([$base, $selfId]);
    if (!$statement->fetch()) return $base;
    for ($i = 0; $i < 5; $i++) {
        $candidate = $base . '-' . random_int(10000, 999999);
        $statement->execute([$candidate, $selfId]);
        if (!$statement->fetch()) return $candidate;
    }
    app_fail(500, 'Không tạo được đường dẫn sản phẩm duy nhất.');
}

function admin_replace_media(PDO $pdo, int $productId, array $product): void
{
    $pdo->prepare('DELETE FROM product_images WHERE product_id=?')->execute([$productId]);
    $pdo->prepare('DELETE FROM product_specs WHERE product_id=?')->execute([$productId]);
    $statement = $pdo->prepare('INSERT INTO product_images(product_id,image_url,alt_text,sort_order) VALUES(?,?,?,?)');
    foreach ($product['images'] as $index => $image) $statement->execute([$productId, $image, $product['name'], $index]);
    $statement = $pdo->prepare('INSERT INTO product_specs(product_id,spec_name,spec_value,sort_order) VALUES(?,?,?,?)');
    foreach ($product['specs'] as $index => $spec) $statement->execute([$productId, $spec[0], $spec[1], $index]);
}

function admin_check_category(PDO $pdo, int $id): void
{
    $statement = $pdo->prepare('SELECT id FROM categories WHERE id=?');
    $statement->execute([$id]);
    if (!$statement->fetch()) app_fail(400, 'Danh mục không tồn tại.');
}

function admin_delete_unused_images(array $urls): void
{
    $pdo = app_db();
    foreach (array_unique($urls) as $url) {
        $filename = admin_local_image_name((string) $url);
        if ($filename === null) continue;
        $statement = $pdo->prepare('SELECT 1 FROM product_images WHERE image_url IN (?,?) LIMIT 1');
        $statement->execute(['uploads/products/' . $filename, '/uploads/products/' . $filename]);
        if ($statement->fetch()) continue;
        $file = dirname(__DIR__) . '/uploads/products/' . $filename;
        if (is_file($file) && !is_link($file)) @unlink($file);
    }
}

function admin_coupon_list(): array
{
    $rows = app_db()->query('SELECT * FROM coupons ORDER BY id DESC')->fetchAll();
    return array_map('admin_coupon_out', $rows);
}

function app_admin_route(string $method, string $path, array $user): void
{
    $pdo = app_db();
    $body = null;
    $jsonBody = static function () use (&$body): array {
        if ($body === null) $body = app_body();
        return $body;
    };

    if ($method === 'GET' && $path === '/admin/dashboard') {
        $kpis = $pdo->query("SELECT (SELECT COALESCE(SUM(total_amount),0) FROM orders WHERE status IN ('delivered','completed')) AS revenue,
            (SELECT COUNT(*) FROM orders) AS orders,(SELECT COUNT(*) FROM users WHERE role='customer') AS customers,
            (SELECT COUNT(*) FROM products WHERE status='active') AS products,(SELECT COUNT(*) FROM orders WHERE status='pending') AS pending")->fetch();
        foreach (['orders', 'customers', 'products', 'pending'] as $key) $kpis[$key] = (int) $kpis[$key];
        $kpis['revenue'] = (float) $kpis['revenue'];
        $statusCounts = ['pending' => 0, 'confirmed' => 0, 'shipping' => 0, 'delivered' => 0, 'cancelled' => 0];
        foreach ($pdo->query('SELECT status,COUNT(*) AS n FROM orders GROUP BY status')->fetchAll() as $row) {
            $key = $row['status'] === 'completed' ? 'delivered' : $row['status'];
            if (isset($statusCounts[$key])) $statusCounts[$key] = (int) $row['n'];
        }
        $zone = new DateTimeZone('Asia/Ho_Chi_Minh');
        $today = new DateTimeImmutable('today', $zone);
        $since = $today->modify('-27 days');
        $sinceUtc = $since->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
        $statement = $pdo->prepare("SELECT total_amount,created_at FROM orders WHERE status IN ('delivered','completed') AND created_at>=?");
        $statement->execute([$sinceUtc]);
        $perDay = array_fill(0, 28, 0.0);
        foreach ($statement->fetchAll() as $row) {
            $day = (new DateTimeImmutable($row['created_at'], new DateTimeZone('UTC')))->setTimezone($zone)->setTime(0, 0);
            $index = (int) $since->diff($day)->format('%r%a');
            if ($index >= 0 && $index < 28) $perDay[$index] += (float) $row['total_amount'];
        }
        $weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        $weekLabels = [];
        $weekValues = [];
        for ($i = 0; $i < 7; $i++) {
            $day = $today->modify('-' . (6 - $i) . ' days');
            $weekLabels[] = $weekDays[(int) $day->format('w')];
            $weekValues[] = round($perDay[21 + $i] / 100000) / 10;
        }
        $monthValues = [];
        for ($week = 0; $week < 4; $week++) $monthValues[] = round(array_sum(array_slice($perDay, $week * 7, 7)) / 100000) / 10;
        $recentRows = $pdo->query('SELECT o.*,u.name AS account_name,u.email AS account_email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC,o.id DESC LIMIT 5')->fetchAll();
        app_ok(['kpis' => $kpis, 'statusCounts' => $statusCounts,
            'series' => ['week' => ['labels' => $weekLabels, 'values' => $weekValues], 'month' => ['labels' => ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'], 'values' => $monthValues]],
            'recent' => app_serialize_orders($recentRows)]);
    }

    if ($method === 'GET' && $path === '/admin/orders') {
        $tail = ($_GET['all'] ?? '') === '1' ? '' : 'LIMIT 500';
        $rows = $pdo->query('SELECT o.*,u.name AS account_name,u.email AS account_email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC,o.id DESC ' . $tail)->fetchAll();
        app_ok(app_serialize_orders($rows));
    }

    if (preg_match('#^/admin/orders/(\d+)/status$#', $path, $match) && $method === 'PATCH') {
        $id = app_int($match[1], 'Mã đơn hàng', 1);
        $next = (string) ($jsonBody()['status'] ?? '');
        $allowed = ['pending' => ['confirmed', 'cancelled'], 'confirmed' => ['shipping', 'cancelled'], 'shipping' => ['delivered'], 'delivered' => [], 'completed' => [], 'cancelled' => []];
        $pdo->beginTransaction();
        try {
            $statement = $pdo->prepare('SELECT * FROM orders WHERE id=? FOR UPDATE');
            $statement->execute([$id]);
            $order = $statement->fetch();
            if (!$order) app_fail(404, 'Không tìm thấy đơn hàng.');
            if (!in_array($next, $allowed[$order['status']] ?? [], true)) app_fail(409, 'Không thể chuyển đơn sang trạng thái này.');
            if ($next === 'cancelled') {
                app_cancel_order($pdo, $order, (int) $user['id'], 'Quản trị viên hủy đơn');
            } else {
                $pdo->prepare('UPDATE orders SET status=? WHERE id=?')->execute([$next, $id]);
                $pdo->prepare('INSERT INTO order_status_history(order_id,status,note,changed_by) VALUES(?,?,?,?)')
                    ->execute([$id, $next, 'Cập nhật bởi quản trị viên', (int) $user['id']]);
                if ($next === 'delivered') $pdo->prepare("UPDATE payments SET status='paid',paid_at=UTC_TIMESTAMP() WHERE order_id=? AND status IN ('pending','simulated')")->execute([$id]);
            }
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $error;
        }
        $rows = $pdo->prepare('SELECT o.*,u.name AS account_name,u.email AS account_email FROM orders o JOIN users u ON u.id=o.user_id WHERE o.id=?');
        $rows->execute([$id]);
        app_ok(app_serialize_orders($rows->fetchAll())[0]);
    }

    if ($method === 'GET' && $path === '/admin/products') {
        $categories = $pdo->query('SELECT id,name,slug FROM categories ORDER BY sort_order,name')->fetchAll();
        $brands = $pdo->query('SELECT id,name FROM brands ORDER BY name')->fetchAll();
        foreach ($categories as &$row) $row['id'] = (int) $row['id'];
        unset($row);
        foreach ($brands as &$row) $row['id'] = (int) $row['id'];
        unset($row);
        app_ok(['products' => app_product_rows('', [], 'p.id DESC'), 'categories' => $categories, 'brands' => $brands]);
    }

    if ($method === 'POST' && $path === '/admin/product-images') admin_product_image_upload();

    if ($method === 'POST' && $path === '/admin/products') {
        $product = admin_parse_product($jsonBody());
        admin_assert_product_images($product['images']);
        $pdo->beginTransaction();
        try {
            admin_check_category($pdo, $product['categoryId']);
            $brandId = admin_brand_id($pdo, $product['brand']);
            $slug = admin_product_slug($pdo, $product['name']);
            $pdo->prepare('INSERT INTO products(name,slug,description,category_id,brand_id,price,original_price,stock,is_new,is_featured,status) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
                ->execute([$product['name'], $slug, $product['description'], $product['categoryId'], $brandId, $product['price'], $product['originalPrice'], $product['stock'], $product['isNew'], $product['isFeatured'], $product['status']]);
            $id = (int) $pdo->lastInsertId();
            admin_replace_media($pdo, $id, $product);
            if ($product['stock'] > 0) $pdo->prepare("INSERT INTO inventory_transactions(product_id,quantity_change,type,note,created_by) VALUES(?,?,'restock','Nhập kho ban đầu',?)")->execute([$id, $product['stock'], (int) $user['id']]);
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $error;
        }
        app_ok(app_product($id, false), 201);
    }

    if (preg_match('#^/admin/products/(\d+)$#', $path, $match)) {
        $id = app_int($match[1], 'Mã sản phẩm', 1);
        if ($method === 'DELETE') {
            $statement = $pdo->prepare("UPDATE products SET status='archived' WHERE id=?");
            $statement->execute([$id]);
            if ($statement->rowCount() === 0) {
                $check = $pdo->prepare('SELECT id FROM products WHERE id=?');
                $check->execute([$id]);
                if (!$check->fetch()) app_fail(404, 'Không tìm thấy sản phẩm.');
            }
            app_ok(app_product($id, false));
        }
        if ($method === 'PUT') {
            $body = $jsonBody();
            $product = admin_parse_product($body);
            $pdo->beginTransaction();
            try {
                $statement = $pdo->prepare('SELECT id,stock FROM products WHERE id=? FOR UPDATE');
                $statement->execute([$id]);
                $current = $statement->fetch();
                if (!$current) app_fail(404, 'Không tìm thấy sản phẩm.');
                $statement = $pdo->prepare('SELECT image_url FROM product_images WHERE product_id=? ORDER BY sort_order,id FOR UPDATE');
                $statement->execute([$id]);
                $previous = array_column($statement->fetchAll(), 'image_url');
                $nextImages = array_key_exists('images', $body) && is_array($body['images']) ? $product['images'] : $previous;
                admin_assert_product_images($nextImages, $previous);
                $product['images'] = $nextImages;
                admin_check_category($pdo, $product['categoryId']);
                $brandId = admin_brand_id($pdo, $product['brand']);
                $slug = admin_product_slug($pdo, $product['name'], $id);
                $pdo->prepare('UPDATE products SET name=?,slug=?,description=?,category_id=?,brand_id=?,price=?,original_price=?,stock=?,is_new=?,is_featured=?,status=? WHERE id=?')
                    ->execute([$product['name'], $slug, $product['description'], $product['categoryId'], $brandId, $product['price'], $product['originalPrice'], $product['stock'], $product['isNew'], $product['isFeatured'], $product['status'], $id]);
                admin_replace_media($pdo, $id, $product);
                $delta = (int) $product['stock'] - (int) $current['stock'];
                if ($delta !== 0) $pdo->prepare("INSERT INTO inventory_transactions(product_id,quantity_change,type,note,created_by) VALUES(?,?,?,?,?)")
                    ->execute([$id, $delta, $delta > 0 ? 'restock' : 'adjustment', 'Quản trị viên chỉnh tồn kho', (int) $user['id']]);
                $pdo->commit();
            } catch (Throwable $error) {
                if ($pdo->inTransaction()) $pdo->rollBack();
                throw $error;
            }
            admin_delete_unused_images(array_values(array_diff($previous, $nextImages)));
            app_ok(app_product($id, false));
        }
    }

    if ($method === 'GET' && $path === '/admin/customers') {
        $rows = $pdo->query("SELECT u.id,u.name,u.email,u.phone,u.status,u.created_at,COUNT(o.id) AS orders,
            COALESCE(SUM(CASE WHEN o.status IN ('delivered','completed') THEN o.total_amount ELSE 0 END),0) AS spent
            FROM users u LEFT JOIN orders o ON o.user_id=u.id WHERE u.role='customer'
            GROUP BY u.id,u.name,u.email,u.phone,u.status,u.created_at ORDER BY u.created_at DESC")->fetchAll();
        $out = [];
        foreach ($rows as $row) $out[] = ['id' => (int) $row['id'], 'name' => $row['name'], 'email' => $row['email'],
            'phone' => $row['phone'] ?? '', 'status' => $row['status'], 'createdAt' => app_iso($row['created_at']),
            'orders' => (int) $row['orders'], 'spent' => (float) $row['spent']];
        app_ok($out);
    }

    if (preg_match('#^/admin/customers/(\d+)$#', $path, $match) && $method === 'PATCH') {
        $id = app_int($match[1], 'Mã khách hàng', 1);
        $status = ($jsonBody()['status'] ?? '') === 'locked' ? 'locked' : 'active';
        $statement = $pdo->prepare("UPDATE users SET status=? WHERE id=? AND role='customer'");
        $statement->execute([$status, $id]);
        if (!$statement->rowCount()) {
            $check = $pdo->prepare("SELECT id FROM users WHERE id=? AND role='customer'");
            $check->execute([$id]);
            if (!$check->fetch()) app_fail(404, 'Không tìm thấy khách hàng.');
        }
        app_ok(['id' => $id, 'status' => $status]);
    }

    if ($method === 'GET' && $path === '/admin/coupons') app_ok(admin_coupon_list());

    if ($method === 'POST' && $path === '/admin/coupons') {
        $body = $jsonBody();
        $code = strtoupper(app_str($body['code'] ?? '', 'Mã giảm giá', 3, 50));
        if (!preg_match('/^[A-Z0-9_-]+$/', $code)) app_fail(400, 'Mã chỉ gồm chữ cái, số, dấu gạch ngang hoặc gạch dưới.');
        $type = ($body['type'] ?? '') === 'fixed' ? 'fixed' : 'percent';
        $value = app_int($body['value'] ?? null, 'Giá trị giảm', 1);
        if ($type === 'percent' && $value > 100) app_fail(400, 'Phần trăm giảm tối đa là 100.');
        $minOrder = app_int($body['minOrder'] ?? 0, 'Đơn tối thiểu');
        $maxDiscount = !empty($body['maxDiscount']) ? app_int($body['maxDiscount'], 'Giảm tối đa', 1) : null;
        $limit = app_int($body['limit'] ?? 100, 'Số lượt dùng', 1, 1000000);
        $days = app_int($body['days'] ?? 30, 'Thời hạn (ngày)', 1, 730);
        $description = is_string($body['description'] ?? null) ? app_substr(trim($body['description']), 0, 255) : '';
        $statement = $pdo->prepare('SELECT id FROM coupons WHERE code=?');
        $statement->execute([$code]);
        if ($statement->fetch()) app_fail(409, 'Mã giảm giá này đã tồn tại.');
        $statement = $pdo->prepare("INSERT INTO coupons(code,description,discount_type,discount_value,maximum_discount,minimum_order,usage_limit,starts_at,ends_at)
            VALUES(?,?,?,?,?,?,?,UTC_TIMESTAMP(),DATE_ADD(UTC_TIMESTAMP(),INTERVAL ? DAY))");
        $statement->execute([$code, $description ?: null, $type, $value, $maxDiscount, $minOrder, $limit, $days]);
        $id = (int) $pdo->lastInsertId();
        $statement = $pdo->prepare('SELECT * FROM coupons WHERE id=?');
        $statement->execute([$id]);
        app_ok(admin_coupon_out($statement->fetch()), 201);
    }

    if (preg_match('#^/admin/coupons/(\d+)$#', $path, $match) && $method === 'PATCH') {
        $id = app_int($match[1], 'Mã', 1);
        $status = ($jsonBody()['status'] ?? '') === 'inactive' ? 'inactive' : 'active';
        $statement = $pdo->prepare('UPDATE coupons SET status=? WHERE id=?');
        $statement->execute([$status, $id]);
        $statement = $pdo->prepare('SELECT * FROM coupons WHERE id=?');
        $statement->execute([$id]);
        $row = $statement->fetch();
        if (!$row) app_fail(404, 'Không tìm thấy mã giảm giá.');
        app_ok(admin_coupon_out($row));
    }

    app_json(['success' => false, 'message' => 'Không tìm thấy API được yêu cầu.'], 404);
}
