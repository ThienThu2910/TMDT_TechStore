# Cơ sở dữ liệu `techstore_db` (MySQL / MariaDB, InnoDB, utf8mb4)

Tạo bằng `database/techstore.sql`. Tất cả bảng dùng khóa chính `BIGINT UNSIGNED AUTO_INCREMENT`, ràng buộc khóa ngoại đầy đủ.

| Bảng | Nội dung chính |
|---|---|
| `users` | Tài khoản (`role`: customer / admin, `status`: active / locked), mật khẩu băm bcrypt |
| `categories`, `brands` | Danh mục (có `slug`, `sort_order`) và thương hiệu |
| `products` | Tên, `slug`, giá bán, `original_price`, `stock`, `is_new`, `is_featured`, `sales_count`, `status` (active / draft / archived) |
| `product_images`, `product_specs` | Ảnh và thông số kỹ thuật của từng sản phẩm (có `sort_order`) |
| `orders` | Tổng tiền, người nhận, địa chỉ, trạng thái và phương thức `COD`, `SIMULATED`, `BANK_TRANSFER`, `MOMO`, `VNPAY` hoặc `DEMO_QR` |
| `order_items` | Dòng hàng — **lưu tên và đơn giá tại thời điểm mua** nên lịch sử không đổi khi sản phẩm đổi giá |
| `payments` | Trạng thái thanh toán của đơn (COD: pending → paid khi giao) |
| `order_transfers` | Dữ liệu thanh toán theo đơn của chuyển khoản, MoMo, VNPAY và QR mô phỏng. |
| `vnpay_attempts` | Mỗi lượt qua VNPAY có tham chiếu riêng, phương thức, kết quả IPN và mã giao dịch thành công. |
| `vnpay_attempt_events` | Nhật ký mở phiên và kết quả IPN, gồm thời điểm, số tiền, mã phản hồi, trạng thái và mã giao dịch từ VNPAY. |
| `demo_qr_tokens` | Mỗi đơn QR mô phỏng có một bản băm token và thời điểm hết hạn. Lượt xác nhận hợp lệ ghi `payments.status = simulated`. |
| `order_status_history` | Nhật ký chuyển trạng thái của đơn |
| `inventory_transactions` | Nhật ký kho: bán, hoàn, nhập, điều chỉnh (`quantity_change` âm / dương) |
| `coupons`, `coupon_usages` | Mã giảm giá (% hoặc cố định, tối thiểu, giảm tối đa, lượt dùng, hiệu lực) và lịch sử dùng |
| `reviews` | Đánh giá 1–5 sao, duy nhất theo (sản phẩm, người dùng, đơn) |
| `wishlists`, `wishlist_items` | Danh sách yêu thích theo tài khoản |
| `subscribers` | Email đăng ký nhận ưu đãi |
| `carts`, `cart_items`, `addresses` | Đã có sẵn trong schema để mở rộng (giỏ hàng hiện lưu ở trình duyệt) |

Quan hệ chính: `users 1—n orders 1—n order_items n—1 products`; `products n—1 categories / brands`, `products 1—n product_images / product_specs / reviews`.

`product_images.image_url` là `VARCHAR(700)`. Ảnh tải mới dùng đường dẫn tương đối như `uploads/products/<uuid>.jpg`; file nằm trong thư mục gốc dự án và MySQL không chứa BLOB ảnh. Dữ liệu demo cũ có thể còn URL ảnh từ nguồn bên ngoài; các URL này không được tự chuyển thành file cục bộ vì cần có ảnh nguồn để sao chép.

Dữ liệu mẫu: 5 danh mục, 7 thương hiệu, 14 sản phẩm, 7 tài khoản, 15 đơn hàng trải trong 4 tuần gần nhất (để biểu đồ có số liệu), 13 đánh giá, 3 mã giảm giá (`TECH10`, `WELCOME500`, `BLACKFRIDAY`). Thời gian mẫu tính tương đối theo lúc nhập nên luôn "mới".
