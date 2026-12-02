# Kết quả cập nhật ảnh trên InfinityFree ngày 02/12/2026

Cửa hàng [AltF4Tech](https://altf4-tech.site.je/) có 14 sản phẩm. Đợt này thay ảnh cho ba sản phẩm đã được duyệt trong [báo cáo đối chiếu](product-image-review.html).

| ID | Slug | Model và trang đang chạy | Tệp JPEG trong `/uploads/products/` | Kích thước gốc |
|---:|---|---|---|---:|
| 5 | `sony-wh-1000xm5` | [Sony WH-1000XM5 chống ồn](https://altf4-tech.site.je/product/5) | `62ec8844-e625-5254-bc96-056488f56338.jpg` | 2568 × 1926 |
| 7 | `samsung-galaxy-s24-ultra` | [Samsung Galaxy S24 Ultra 256GB](https://altf4-tech.site.je/product/7) | `e3b9bec5-4d4f-581a-9580-1620227e3052.jpg` | 845 × 563 |
| 12 | `samsung-galaxy-tab-s9-fe` | [Samsung Galaxy Tab S9 FE 128GB](https://altf4-tech.site.je/product/12) | `7549f89a-1abd-5f28-a925-6ba0722932b2.jpg` | 1000 × 667 |

## Tính toàn vẹn của ảnh trên hosting

Khi tải JPEG trực tiếp, hosting đã đổi dung lượng tệp. Để giữ nguyên ảnh được duyệt, bản cuối được chuyển dưới dạng nhị phân rồi đổi về đúng tên JPEG qua FTPS. Cả ba tệp đã được tải ngược từ đúng thư mục của tên miền và xác minh bằng SHA-256. Sau đó đã tải mới từng trang chi tiết và kiểm tra lại đường dẫn cùng kích thước tự nhiên. Thư mục hosting cuối cùng chứa ba JPEG và tệp cấu hình `.htaccess`.

| ID | Số byte trên hosting | SHA-256 trùng với bản đã duyệt |
|---:|---:|---|
| 5 | 442401 | `9304611cfcdc1f784d2fc60e3519eedd5e8695a6658d44f76af099f9356af764` |
| 7 | 40327 | `3c4c11a1b19b27e6aa8383299acfcb40cc2e7dddeaa1c24229d8271bfb0d7b7e` |
| 12 | 31406 | `b8151e8ee478e183ce9b5fec12fb0baa1003bfa87a6c3a60900a2381b1f662ef` |

## Dữ liệu và bản sao lưu

Trước khi cập nhật, tệp SQL kiểm tra ID, slug, tên model, hãng, số lượng ảnh cũ và mã băm của các URL cũ theo đúng thứ tự. Bảng `image_backup_20261201_three_approved` trong cơ sở dữ liệu hosting giữ đủ 7 dòng gốc, gồm ID ảnh, ID sản phẩm, URL, mô tả, thứ tự và thời điểm tạo. Ba dòng ảnh chính nhận URL mới. Bốn dòng ảnh phụ cũ được bỏ khỏi bộ ảnh của ba sản phẩm.

phpMyAdmin ban đầu thêm `LIMIT` vào lệnh khóa dòng nên lần nhập đầu dừng trước khi đổi ảnh. Sau khi sửa câu lệnh, lần nhập tiếp theo chạy thành công 18 truy vấn. phpMyAdmin ghi nhận 7 dòng sao lưu, 3 dòng cập nhật và 4 dòng liên kết ảnh phụ được bỏ. Danh mục công khai sau cập nhật có 28 liên kết ảnh. Khi đối chiếu toàn bộ phản hồi `/api/catalog` trước và sau, khác biệt duy nhất là ba mảng `images` được duyệt. Danh sách sản phẩm, giá, tồn kho, thông số và dữ liệu của 11 sản phẩm còn lại đều khớp.

- [Ánh xạ từ danh mục công khai trước khi sửa](backups/product-images-live-catalog-2026-12-01T12-19-12-919Z.json)
- [Bản sao tệp giao diện lấy từ hosting trước khi thay](backups/hosting-index-before-three-images-2026-12-02.html)
- [Bản sao ánh xạ local từ lần kiểm kê](backups/product-images-local-2026-12-01T12-18-20-331Z.json)

## Kiểm thử

| Khu vực | Kết quả |
|---|---|
| Ba trang chi tiết | Đã xem trực tiếp tai nghe Sony màu bạc, S24 Ultra kèm S Pen và Tab S9 FE nhìn từ trước và sau. Cả ba ảnh tải được đúng kích thước, có ghi nguồn. Trang Sony có liên kết giấy phép CC BY-NC-SA 3.0. |
| Điện thoại, máy tính bảng, laptop | Kiểm tra cả ba sản phẩm ở chiều rộng 390, 820 và 1366 px. Ảnh giữ tỷ lệ với `object-fit: contain`. Cả chín lượt đều có chiều rộng nội dung bằng chiều rộng hiển thị, không tràn ngang. |
| Trang chủ | Kiểm tra ảnh Sony và Galaxy S24 Ultra ở những vị trí trang chủ dùng hai sản phẩm này. Sau khi tải lại, trang dùng bản giao diện mới và giữ trọn ảnh trong khung. |
| Danh sách và tìm kiếm | Đã thấy ba liên kết ảnh mới trên hai trang danh sách. Tìm “Galaxy” trả về hai sản phẩm Samsung, tìm “WH-1000XM5” trả về Sony. Cả ba ảnh trên kết quả tìm kiếm đều tải được. Tìm nhanh cũng trả về đúng tên model. |
| Giỏ hàng và yêu thích | Thử Galaxy S24 Ultra trong phiên khách. Ảnh đúng và có chiều rộng gốc 845 px ở cả hai nơi. Đã gỡ sản phẩm thử khỏi giỏ và danh sách yêu thích. |
| Quản trị sản phẩm | Hosting chuyển sang màn hình đăng nhập. Tài khoản quản trị demo hiển thị trên website bị từ chối, nên chưa kiểm tra được ảnh trong giao diện quản trị. |
| Kiểm thử tự động | Sau cập nhật, cả 7 test trong `backend/test/productImages.test.js` và `backend/test/orderRules.test.js` đều đạt. |
| Build | `npm run build` trong `frontend` thành công. Vite cảnh báo về `__dirname` trong cấu hình khi chuyển sang trình nạp cấu hình tương lai. |

## Tệp của đợt cập nhật

- [ProductImage.tsx](../frontend/src/ProductImage.tsx) và [ProductDetail.tsx](../frontend/src/pages/ProductDetail.tsx) chứa ánh xạ nguồn ảnh, cách hiển thị đủ khung và dòng ghi công.
- [approved-product-images.sql](../deploy/infinityfree/approved-product-images.sql) cập nhật ánh xạ trên hosting và sao lưu các dòng cũ.
- [Thư mục ảnh triển khai](../infinityfree/uploads/products/) chứa ba JPEG có tên trong bảng đầu báo cáo. [Gói ZIP](../deploy/infinityfree/approved-product-jpegs.zip) chứa ba tệp gốc để lưu trữ.
- Tệp giao diện đã đưa lên thư mục gốc của tên miền gồm `index.html`, `assets/index-DYhAu489.js`, `assets/Admin-BgRyyo8I.js` và `assets/index-TzQVe8vG.css`.

## 11 sản phẩm trên hosting còn thiếu ảnh đã xác minh và phê duyệt

| ID | Sản phẩm | ID | Sản phẩm |
|---:|---|---:|---|
| 1 | MacBook Air 13 inch chip M3 8GB/256GB | 9 | ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070 |
| 2 | iPhone 16 128GB | 10 | Dell XPS 13 9340 Core Ultra 7 |
| 3 | iPad Air M2 11 inch Wi-Fi 128GB | 11 | iPhone 16 Pro Max 256GB |
| 4 | Dell UltraSharp 27 4K U2723QE | 13 | Samsung Odyssey G5 32 inch 2K 165Hz |
| 6 | MacBook Pro 14 inch M3 Pro 18GB/512GB | 14 | AirPods Pro 2 USB-C |
| 8 | LG UltraGear 27 inch 2K 165Hz | | |

Trong 32 vị trí ảnh trên hosting lúc kiểm kê, 13 vị trí được xếp loại sai sản phẩm, 4 có cờ chất lượng thấp và 3 có trạng thái chính “chưa đủ bằng chứng”. Các cờ có thể trùng. Chi tiết từng ảnh cũ nằm trong [báo cáo kiểm kê](product-image-audit.md).
