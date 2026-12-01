-- Chọn đúng database TechStore trong phpMyAdmin và sao lưu trước khi nhập.
-- Chuyển bộ mã của các bảng hiện có trước khi khôi phục những chữ đã thành dấu hỏi.
SET NAMES utf8mb4;

ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE addresses CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE categories CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE brands CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE products CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE product_images CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE product_specs CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE carts CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE cart_items CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE coupons CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE orders CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE order_items CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE payments CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE reviews CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE coupon_usages CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE wishlists CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE wishlist_items CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE inventory_transactions CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE order_status_history CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE subscribers CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE auth_attempts CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Chỉ sửa từng trường khớp đúng dữ liệu mẫu bị mất dấu. So sánh theo byte để giữ các bản đã chỉnh sửa.
START TRANSACTION;

UPDATE categories
SET name = 'Điện thoại'
WHERE slug = 'dien-thoai'
  AND BINARY name = '?i?n tho?i';

UPDATE categories
SET name = 'Máy tính bảng'
WHERE slug = 'may-tinh-bang'
  AND BINARY name IN ('Máy tính b?ng', 'M?y t?nh b?ng');

UPDATE categories
SET name = 'Màn hình'
WHERE slug = 'man-hinh'
  AND BINARY name = 'M?n h?nh';

UPDATE categories
SET name = 'Phụ kiện'
WHERE slug = 'phu-kien'
  AND BINARY name = 'Ph? ki?n';

UPDATE products
SET description = 'Mỏng nhẹ, pin cả ngày và hiệu năng mạnh mẽ cho học tập, làm việc và sáng tạo nội dung.'
WHERE slug = 'macbook-air-13-m3'
  AND BINARY description IN ('M?ng nh?, pin c? ngày và hi?u n?ng m?nh m? cho h?c t?p, làm vi?c và sáng t?o n?i dung.', 'M?ng nh?, pin c? ng?y v? hi?u n?ng m?nh m? cho h?c t?p, l?m vi?c v? s?ng t?o n?i dung.');

UPDATE products
SET description = 'Chip A18 mạnh mẽ, camera nâng cấp và nút Camera Control mới.'
WHERE slug = 'iphone-16-128gb'
  AND BINARY description IN ('Chip A18 m?nh m?, camera nâng c?p và nút Camera Control m?i.', 'Chip A18 m?nh m?, camera n?ng c?p v? n?t Camera Control m?i.');

UPDATE products
SET description = 'Hiệu năng chip M2 trong thiết kế mỏng nhẹ, hỗ trợ Apple Pencil Pro.'
WHERE slug = 'ipad-air-m2-11'
  AND BINARY description = 'Hi?u n?ng chip M2 trong thi?t k? m?ng nh?, h? tr? Apple Pencil Pro.';

UPDATE products
SET description = 'Màn hình IPS Black 4K cho độ tương phản cao, màu sắc chuẩn xác cho dân thiết kế.'
WHERE slug = 'dell-ultrasharp-27-4k'
  AND BINARY description IN ('Màn hình IPS Black 4K cho ?? t??ng ph?n cao, màu s?c chu?n xác cho dân thi?t k?.', 'M?n h?nh IPS Black 4K cho ?? t??ng ph?n cao, m?u s?c chu?n x?c cho d?n thi?t k?.');

UPDATE products
SET name = 'Sony WH-1000XM5 chống ồn'
WHERE slug = 'sony-wh-1000xm5'
  AND BINARY name = 'Sony WH-1000XM5 ch?ng ?n';

UPDATE products
SET description = 'Chống ồn hàng đầu, âm thanh Hi-Res và thời lượng pin 30 giờ.'
WHERE slug = 'sony-wh-1000xm5'
  AND BINARY description IN ('Ch?ng ?n hàng ??u, âm thanh Hi-Res và th?i l??ng pin 30 gi?.', 'Ch?ng ?n h?ng ??u, ?m thanh Hi-Res v? th?i l??ng pin 30 gi?.');

UPDATE products
SET description = 'Hiệu năng chuyên nghiệp với màn hình Liquid Retina XDR.'
WHERE slug = 'macbook-pro-14-m3-pro'
  AND BINARY description IN ('Hi?u n?ng chuyên nghi?p v?i màn hình Liquid Retina XDR.', 'Hi?u n?ng chuy?n nghi?p v?i m?n h?nh Liquid Retina XDR.');

UPDATE products
SET description = 'Camera 200MP, bút S Pen và Galaxy AI.'
WHERE slug = 'samsung-galaxy-s24-ultra'
  AND BINARY description = 'Camera 200MP, b?t S Pen v? Galaxy AI.';

UPDATE products
SET description = 'Tần số quét cao, phản hồi 1ms, mượt mà cho mọi tác vụ.'
WHERE slug = 'lg-ultragear-27-2k-165hz'
  AND BINARY description IN ('T?n s? quét cao, ph?n h?i 1ms, m??t mà cho m?i tác v?.', 'T?n s? qu?t cao, ph?n h?i 1ms, m??t m? cho m?i t?c v?.');

UPDATE products
SET description = 'Laptop gaming 14 inch nhỏ gọn, màn hình OLED 120Hz và hiệu năng đồ họa mạnh mẽ.'
WHERE slug = 'asus-rog-zephyrus-g14'
  AND BINARY description IN ('Laptop gaming 14 inch nh? g?n, màn hình OLED 120Hz và hi?u n?ng ?? h?a m?nh m?.', 'Laptop gaming 14 inch nh? g?n, m?n h?nh OLED 120Hz v? hi?u n?ng ?? h?a m?nh m?.');

UPDATE products
SET description = 'Thiết kế nguyên khối cao cấp, viền màn hình siêu mỏng, pin bền cho cả ngày làm việc.'
WHERE slug = 'dell-xps-13-9340'
  AND BINARY description IN ('Thi?t k? nguyên kh?i cao c?p, vi?n màn hình siêu m?ng, pin b?n cho c? ngày làm vi?c.', 'Thi?t k? nguy?n kh?i cao c?p, vi?n m?n h?nh si?u m?ng, pin b?n cho c? ng?y l?m vi?c.');

UPDATE products
SET description = 'Khung titan, màn hình lớn 6.9 inch và hệ thống camera chuyên nghiệp.'
WHERE slug = 'iphone-16-pro-max-256gb'
  AND BINARY description IN ('Khung titan, màn hình l?n 6.9 inch và h? th?ng camera chuyên nghi?p.', 'Khung titan, m?n h?nh l?n 6.9 inch v? h? th?ng camera chuy?n nghi?p.');

UPDATE products
SET description = 'Màn hình 10.9 inch mượt mà, bút S Pen đi kèm và chuẩn kháng nước IP68.'
WHERE slug = 'samsung-galaxy-tab-s9-fe'
  AND BINARY description IN ('Màn hình 10.9 inch m??t mà, bút S Pen ?i kèm và chu?n kháng n??c IP68.', 'M?n h?nh 10.9 inch m??t m?, b?t S Pen ?i k?m v? chu?n kh?ng n??c IP68.');

UPDATE products
SET description = 'Màn hình cong 1000R đắm chìm, tần số quét 165Hz cho game thủ.'
WHERE slug = 'samsung-odyssey-g5-32'
  AND BINARY description IN ('Màn hình cong 1000R ??m chìm, t?n s? quét 165Hz cho game th?.', 'M?n h?nh cong 1000R ??m ch?m, t?n s? qu?t 165Hz cho game th?.');

UPDATE products
SET description = 'Chống ồn chủ động, âm thanh không gian và hộp sạc USB-C có loa tìm kiếm.'
WHERE slug = 'airpods-pro-2-usb-c'
  AND BINARY description IN ('Ch?ng ?n ch? ??ng, âm thanh không gian và h?p s?c USB-C có loa tìm ki?m.', 'Ch?ng ?n ch? ??ng, ?m thanh kh?ng gian v? h?p s?c USB-C c? loa t?m ki?m.');

UPDATE product_images AS i
JOIN products AS p ON p.id = i.product_id
SET i.alt_text = 'Sony WH-1000XM5 chống ồn'
WHERE p.slug = 'sony-wh-1000xm5'
  AND BINARY i.alt_text = 'Sony WH-1000XM5 ch?ng ?n';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'Apple M3 8 nhân'
WHERE (p.slug, s.sort_order) IN (
    ('macbook-air-13-m3', 0))
  AND BINARY s.spec_value = 'Apple M3 8 nh?n';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Ổ cứng'
WHERE (p.slug, s.sort_order) IN (
    ('macbook-air-13-m3', 2),
    ('macbook-pro-14-m3-pro', 2),
    ('asus-rog-zephyrus-g14', 2),
    ('dell-xps-13-9340', 2))
  AND BINARY s.spec_name = '? c?ng';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Màn hình'
WHERE (p.slug, s.sort_order) IN (
    ('macbook-air-13-m3', 3),
    ('iphone-16-128gb', 2),
    ('ipad-air-m2-11', 2),
    ('macbook-pro-14-m3-pro', 3),
    ('samsung-galaxy-s24-ultra', 2),
    ('asus-rog-zephyrus-g14', 4),
    ('dell-xps-13-9340', 3),
    ('iphone-16-pro-max-256gb', 2),
    ('samsung-galaxy-tab-s9-fe', 2))
  AND BINARY s.spec_name = 'M?n h?nh';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'Đến 18 giờ'
WHERE (p.slug, s.sort_order) IN (
    ('macbook-air-13-m3', 4))
  AND BINARY s.spec_value = '??n 18 gi?';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Trọng lượng'
WHERE (p.slug, s.sort_order) IN (
    ('macbook-air-13-m3', 5),
    ('dell-xps-13-9340', 4))
  AND BINARY s.spec_name = 'Tr?ng l??ng';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Bộ nhớ'
WHERE (p.slug, s.sort_order) IN (
    ('iphone-16-128gb', 1),
    ('ipad-air-m2-11', 1),
    ('samsung-galaxy-s24-ultra', 1),
    ('iphone-16-pro-max-256gb', 1),
    ('samsung-galaxy-tab-s9-fe', 1))
  AND BINARY s.spec_name = 'B? nh?';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Cổng sạc'
WHERE (p.slug, s.sort_order) IN (
    ('iphone-16-128gb', 4),
    ('iphone-16-pro-max-256gb', 4),
    ('airpods-pro-2-usb-c', 4))
  AND BINARY s.spec_name = 'C?ng s?c';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Kết nối'
WHERE (p.slug, s.sort_order) IN (
    ('ipad-air-m2-11', 3),
    ('sony-wh-1000xm5', 3),
    ('samsung-galaxy-tab-s9-fe', 3),
    ('airpods-pro-2-usb-c', 3))
  AND BINARY s.spec_name = 'K?t n?i';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Kích thước'
WHERE (p.slug, s.sort_order) IN (
    ('dell-ultrasharp-27-4k', 0),
    ('lg-ultragear-27-2k-165hz', 0),
    ('samsung-odyssey-g5-32', 0))
  AND BINARY s.spec_name IN ('Kích th??c', 'K?ch th??c');

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Độ phân giải'
WHERE (p.slug, s.sort_order) IN (
    ('dell-ultrasharp-27-4k', 1),
    ('lg-ultragear-27-2k-165hz', 1),
    ('samsung-odyssey-g5-32', 1))
  AND BINARY s.spec_name IN ('?? phân gi?i', '?? ph?n gi?i');

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = '3840 × 2160'
WHERE (p.slug, s.sort_order) IN (
    ('dell-ultrasharp-27-4k', 1))
  AND BINARY s.spec_value = '3840 ? 2160';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Tấm nền'
WHERE (p.slug, s.sort_order) IN (
    ('dell-ultrasharp-27-4k', 2),
    ('samsung-odyssey-g5-32', 2))
  AND BINARY s.spec_name = 'T?m n?n';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Tần số quét'
WHERE (p.slug, s.sort_order) IN (
    ('dell-ultrasharp-27-4k', 3),
    ('lg-ultragear-27-2k-165hz', 2),
    ('samsung-odyssey-g5-32', 3))
  AND BINARY s.spec_name IN ('T?n s? quét', 'T?n s? qu?t');

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Cổng'
WHERE (p.slug, s.sort_order) IN (
    ('dell-ultrasharp-27-4k', 4))
  AND BINARY s.spec_name = 'C?ng';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Loại'
WHERE (p.slug, s.sort_order) IN (
    ('sony-wh-1000xm5', 0),
    ('airpods-pro-2-usb-c', 0))
  AND BINARY s.spec_name = 'Lo?i';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'Over-ear không dây'
WHERE (p.slug, s.sort_order) IN (
    ('sony-wh-1000xm5', 0))
  AND BINARY s.spec_value = 'Over-ear kh?ng d?y';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Chống ồn'
WHERE (p.slug, s.sort_order) IN (
    ('sony-wh-1000xm5', 1),
    ('airpods-pro-2-usb-c', 1))
  AND BINARY s.spec_name = 'Ch?ng ?n';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'ANC thích ứng'
WHERE (p.slug, s.sort_order) IN (
    ('sony-wh-1000xm5', 1))
  AND BINARY s.spec_value IN ('ANC thích ?ng', 'ANC th?ch ?ng');

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = '30 giờ'
WHERE (p.slug, s.sort_order) IN (
    ('sony-wh-1000xm5', 2))
  AND BINARY s.spec_value = '30 gi?';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'M3 Pro 11 nhân'
WHERE (p.slug, s.sort_order) IN (
    ('macbook-pro-14-m3-pro', 0))
  AND BINARY s.spec_value = 'M3 Pro 11 nh?n';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = '2560 × 1440'
WHERE (p.slug, s.sort_order) IN (
    ('lg-ultragear-27-2k-165hz', 1),
    ('samsung-odyssey-g5-32', 1))
  AND BINARY s.spec_value = '2560 ? 1440';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Card đồ họa'
WHERE (p.slug, s.sort_order) IN (
    ('asus-rog-zephyrus-g14', 3))
  AND BINARY s.spec_name = 'Card ?? h?a';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Chống nước'
WHERE (p.slug, s.sort_order) IN (
    ('samsung-galaxy-tab-s9-fe', 4))
  AND BINARY s.spec_name = 'Ch?ng n??c';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_name = 'Phản hồi'
WHERE (p.slug, s.sort_order) IN (
    ('samsung-odyssey-g5-32', 4))
  AND BINARY s.spec_name = 'Ph?n h?i';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'In-ear không dây'
WHERE (p.slug, s.sort_order) IN (
    ('airpods-pro-2-usb-c', 0))
  AND BINARY s.spec_value = 'In-ear kh?ng d?y';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'ANC chủ động'
WHERE (p.slug, s.sort_order) IN (
    ('airpods-pro-2-usb-c', 1))
  AND BINARY s.spec_value = 'ANC ch? ??ng';

UPDATE product_specs AS s
JOIN products AS p ON p.id = s.product_id
SET s.spec_value = 'Đến 30 giờ (kèm hộp sạc)'
WHERE (p.slug, s.sort_order) IN (
    ('airpods-pro-2-usb-c', 2))
  AND BINARY s.spec_value IN ('??n 30 gi? (kèm h?p s?c)', '??n 30 gi? (k?m h?p s?c)');

UPDATE coupons
SET description = 'Giảm 10% cho đơn từ 1 triệu (tối đa 3 triệu)'
WHERE code = 'TECH10'
  AND BINARY description = 'Gi?m 10% cho ??n t? 1 tri?u (t?i ?a 3 tri?u)';

UPDATE coupons
SET description = 'Giảm 500.000₫ cho đơn từ 5 triệu'
WHERE code = 'WELCOME500'
  AND BINARY description = 'Gi?m 500.000? cho ??n t? 5 tri?u';

UPDATE coupons
SET description = 'Giảm 15% cho đơn từ 10 triệu (tối đa 5 triệu)'
WHERE code = 'BLACKFRIDAY'
  AND BINARY description = 'Gi?m 15% cho ??n t? 10 tri?u (t?i ?a 5 tri?u)';

COMMIT;

SELECT slug, name FROM categories ORDER BY sort_order, slug;
