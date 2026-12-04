# AltF4Tech API

Base URL: `http://localhost:5000/api` (khi `npm run dev`, giao diện gọi qua proxy `/api`).
Phản hồi thành công: `{ "success": true, "data": … }` · lỗi: `{ "success": false, "message": "…" }`.
Xác thực: header `Authorization: Bearer <token>` (token trả về khi đăng nhập / đăng ký).
JSON dùng camelCase; tiền tệ là số nguyên VND.

## Công khai
| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/health` | Kiểm tra API + kết nối MySQL |
| GET | `/catalog` | Toàn bộ danh mục, sản phẩm đang bán (kèm ảnh, thông số, điểm đánh giá) và 6 đánh giá mới nhất |
| GET | `/products` | Danh sách lọc phía máy chủ: `q, category, brand, minPrice, maxPrice, sort (price_asc, price_desc, popular, newest), page, limit` |
| GET | `/products/:id` | Chi tiết + `reviewList` |
| POST | `/newsletter` | `{ email }` — lưu email nhận ưu đãi |
| POST | `/auth/register` | `{ name, email, password (≥ 8 ký tự) }` |
| POST | `/auth/login` | `{ email, password }` |
| POST | `/payments/momo/ipn` | Nhận thông báo MoMo ký HMAC-SHA256, kiểm tra đơn và số tiền. Trả HTTP 204 khi đã xử lý. |
| GET | `/payments/vnpay/ipn` | Kiểm tra HMAC-SHA512, merchant, tham chiếu, số tiền, kết quả và trạng thái trước khi cập nhật. Trả JSON `RspCode`, `Message`. |
| GET | `/payments/vnpay/return` | Đọc kết quả của lượt thanh toán từ các tham số có chữ ký. |
| GET | `/payments/demo-qr/:id` | Xem mã đơn, số tiền và trạng thái với header `X-Demo-Token`. |
| POST | `/payments/demo-qr/:id/confirm` | Xác nhận đơn `DEMO_QR` khi token đúng đơn, còn hạn và chế độ demo đang bật. |

## Cần đăng nhập
| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET / PATCH | `/auth/me` | Xem / sửa `{ name, phone }` |
| POST | `/products/:id/reviews` | `{ rating 1–5, comment }` — chỉ khi đã nhận hàng, mỗi sản phẩm / đơn một lần |
| POST | `/coupons/validate` | `{ code, subtotal }` → `{ code, description, discount }` |
| GET · PUT | `/wishlist` | Xem danh sách mã sản phẩm · gộp `{ ids: [] }` |
| PUT · DELETE | `/wishlist/:productId` | Thêm · bỏ |
| POST | `/orders` | `{ items: [{ productId, qty }], customer, phone, address, note, payment, coupon?, checkoutId? }`. Đơn mới nhận `COD` hoặc `VNPAY`. Các phương thức dùng `order_transfers` nhận cùng `checkoutId` (32 ký tự hex) khi thử lại cùng yêu cầu. |
| POST | `/orders/:id/momo` | Mở hoặc tiếp tục phiên thanh toán của đơn, trả `{ payUrl }`. |
| POST | `/orders/:id/vnpay` | Với đơn `VNPAY`, gửi `bankCode` bằng `VNPAYQR` hoặc `VNBANK`, nhận `payUrl` đã ký. |
| GET | `/orders/:id/vnpay/history` | Lịch sử của chính chủ đơn, gồm mã lượt, thời điểm, số tiền, phương thức và kết quả IPN. |
| POST | `/orders/:id/demo-qr` | Với đơn `DEMO_QR`, tạo mã mới và trả URL xác nhận kèm thời điểm hết hạn. |
| POST | `/orders/:id/momo/status` | Đối chiếu kết quả trực tiếp với MoMo rồi trả đơn đã cập nhật. |
| GET | `/orders` · `/orders/:id` | Đơn của chính mình |
| POST | `/orders/:id/cancel` | Hủy đơn đang `pending` / `confirmed` (hoàn kho) |

## Quản trị (`role = admin`)
| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/admin/dashboard` | KPI, doanh thu 7 ngày / 4 tuần, số đơn theo trạng thái, 5 đơn gần nhất |
| GET | `/admin/orders` | Tất cả đơn (tối đa 500, mới nhất trước) |
| POST | `/admin/orders/:id/bank-receipt` | Ghi nhận khoản chuyển sau khi đối chiếu sao kê, nhận `{ reference }` là mã giao dịch ngân hàng. |
| PATCH | `/admin/orders/:id/status` | `{ status }` theo luồng: pending → confirmed → shipping → delivered; pending / confirmed → cancelled |
| GET · POST | `/admin/products` | Danh sách (cả bản nháp / ngừng bán) + danh mục + thương hiệu · tạo sản phẩm |
| PUT · DELETE | `/admin/products/:id` | Sửa · ngừng bán (không xóa cứng) |
| POST | `/admin/product-images` | Tải ảnh nhị phân JPG/JPEG, PNG hoặc WEBP (tối đa 5 MB); cần Bearer token quản trị, trả đường dẫn `uploads/products/<uuid>.<ext>` |
| GET | `/admin/customers` | Khách hàng + số đơn + đã chi tiêu |
| PATCH | `/admin/customers/:id` | `{ status: "active" \| "locked" }` |
| GET · POST | `/admin/coupons` | Danh sách · tạo `{ code, type, value, minOrder, maxDiscount, limit, days, description }` |
| PATCH | `/admin/coupons/:id` | `{ status: "active" \| "inactive" }` |

Mã lỗi thường gặp: `400` dữ liệu sai · `401` chưa đăng nhập / token hết hạn · `403` không đủ quyền · `409` xung đột (hết hàng, sai luồng trạng thái) · `503` MySQL chưa chạy hoặc chưa có database (kèm hướng dẫn).

Ảnh tải mới được lưu ở `uploads/products/` trong thư mục gốc dự án. `product_images.image_url` lưu đường dẫn tương đối, không lưu dữ liệu ảnh. Nếu quản trị viên không tải ảnh mới, biểu mẫu giữ ảnh hiện tại; API cũng giữ ảnh nếu request bỏ trường `images`. Ảnh cũ chỉ được dọn sau khi cập nhật DB thành công và không còn sản phẩm nào dùng chung.
