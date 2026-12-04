# Chạy demo thanh toán MoMo trên XAMPP

Hướng dẫn dành cho bản React và Express của AltF4Tech. Bạn cần MySQL trong XAMPP, tài khoản cửa hàng để lấy khóa Test và một ví MoMo Test đóng vai người mua. Tiền dùng khi quét QR là số dư thử nghiệm. Bạn cũng có thể xem trước màn hình của MoMo bằng cách chọn **Ví MoMo → WebPay** trên trang demo của họ. [Demo Checkout của MoMo](https://developers.momo.vn/v3/vi/checkout/)

## 1. Lấy khóa Test của cửa hàng

Đăng ký hoặc đăng nhập **MoMo for Business**. Trong phần thông tin tích hợp, chọn môi trường **Test** và lấy **Partner Code**, **Access Key**, **Secret Key** cho giải pháp thanh toán ví. Nếu tài khoản chưa có bộ khóa, kiểm tra hồ sơ và quyền tích hợp trong M4B. Giữ khóa trong `backend/.env` trên máy chạy Express. [Cổng M4B](https://business.momo.vn/) · [Hướng dẫn đăng ký](https://developers.momo.vn/v3/vi/docs/payment/onboarding/merchant-profile/) · [Thông tin tích hợp](https://developers.momo.vn/v3/docs/payment/onboarding/integration-process/)

## 2. Tạo ví và nạp tiền thử

1. Cài **MoMo Test** trên điện thoại thử nghiệm. MoMo hướng dẫn gỡ ứng dụng MoMo thông thường trên thiết bị đó trước khi cài bản Test. [Tải ứng dụng thử nghiệm](https://developers.momo.vn/v3/download/)
2. Trong ứng dụng Test, đăng ký bằng số điện thoại thử hợp lệ gồm 10 chữ số. Nhập OTP `000000` hoặc `0000` theo độ dài ô nhập, tạo mật khẩu 6 chữ số rồi điền hồ sơ.
3. Vào **Ví của tôi → Liên kết tài khoản → Agribank → Liên kết bằng số thẻ ATM**. Dùng số thẻ thử 16 chữ số bắt đầu bằng `970405` theo mẫu MoMo. Chọn **Nạp tiền** và nạp đủ cho tổng đơn dự định thử. [Tạo ví, liên kết thẻ và nạp số dư thử nghiệm](https://developers.momo.vn/v3/vi/docs/payment/onboarding/test-instructions/)

## 3. Tạo địa chỉ để MoMo báo kết quả về máy

Trang mua hàng có thể chạy ở `localhost:5173`. MoMo cần một địa chỉ HTTPS công khai để gửi thông báo thanh toán (IPN) tới Express ở cổng `5000`. Nếu đã có máy chủ HTTPS, dùng đường dẫn `/api/payments/momo/ipn` trên máy chủ đó. Khi demo trên Windows, bạn có thể dùng ngrok.

1. Cài ngrok và lấy authtoken trong tài khoản ngrok của bạn. [Cài ngrok cho Windows](https://ngrok.com/download/windows)
2. Chạy hai lệnh dưới đây tại thư mục gốc của dự án. Thay chuỗi mẫu bằng token của bạn. Tệp chính sách đi kèm chỉ chuyển tiếp yêu cầu POST đến đường dẫn IPN. [Cách ngrok lọc yêu cầu HTTP](https://ngrok.com/docs/gateway/traffic-policy/actions/custom-response)

```powershell
ngrok config add-authtoken "TOKEN_NGROK_CUA_BAN"
ngrok http 5000 --traffic-policy-file docs/momo-ipn.yml
```

3. Giữ cửa sổ ngrok đang chạy. Sao chép địa chỉ HTTPS ở dòng **Forwarding** và nối thêm `/api/payments/momo/ipn` để có giá trị cho `MOMO_IPN_URL`.

## 4. Cấu hình TechStore

Mở XAMPP và bật **MySQL**. Tại thư mục gốc, tạo file cấu hình nếu đây là lần chạy đầu.

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

Điền các giá trị sau trong `backend/.env`. Thay toàn bộ giá trị minh họa bằng thông tin của bạn. `MOMO_SHOP_URL` là địa chỉ giao diện bạn đăng nhập trên trình duyệt. Nếu dùng bản build qua Express, đổi thành `http://localhost:5000`.

```dotenv
MOMO_PARTNER_CODE=PARTNER_CODE_TEST_CUA_BAN
MOMO_ACCESS_KEY=ACCESS_KEY_TEST_CUA_BAN
MOMO_SECRET_KEY=SECRET_KEY_TEST_CUA_BAN
MOMO_SHOP_URL=http://localhost:5173
MOMO_IPN_URL=https://TEN_MIEN_NGROK_CUA_BAN/api/payments/momo/ipn
```

Nếu database đã có dữ liệu, chọn đúng database trong phpMyAdmin rồi nhập `database/migrations/001-transfer-payments.sql`. File này bổ sung hai phương thức và bảng đối soát. Nếu cài dự án lần đầu, dùng `npm install` và `npm run db:setup` tại thư mục gốc. Sau đó chạy `npm run dev`. Khởi động lại Express sau mỗi lần sửa `backend/.env`.

## 5. Thanh toán một đơn thử

1. Mở [cửa hàng cục bộ](http://localhost:5173), đăng nhập tài khoản khách, thêm một sản phẩm vào giỏ rồi đến **Thanh toán**. Chọn đơn có tổng sau giảm giá từ 1.000 ₫ đến 50.000.000 ₫ và đủ số dư trong ví Test. [Giới hạn giao dịch và luồng thanh toán QR](https://developers.momo.vn/v3/vi/docs/payment/api/wallet/onetime/)
2. Chọn **MoMo Sandbox → Đặt hàng**. Trong chi tiết đơn, bấm **Mở MoMo Sandbox** để lấy QR do MoMo cấp cho đúng số tiền của đơn.
3. Giữ trang thanh toán mở trên máy tính. Mở **MoMo Test** trên điện thoại, quét QR và xác nhận. Khi quay lại TechStore, kiểm tra nhãn **Đã thanh toán** và mã giao dịch. Đơn vẫn **Chờ xác nhận** cho đến khi cửa hàng xử lý giao hàng.
4. Để thử trường hợp thất bại, tạo đơn thử khác rồi từ chối thanh toán trên MoMo. Sau khi MoMo xác nhận giao dịch thất bại, bạn có thể bấm **Thử thanh toán lại** trên cùng đơn. Nếu chỉ đóng tab, vào **Tài khoản → Đơn hàng** để tiếp tục hoặc **Kiểm tra thanh toán**.

| Hiện tượng | Cách kiểm tra |
|---|---|
| MoMo Sandbox bị mờ | Kiểm tra ba khóa Test, định dạng HTTPS của IPN và địa chỉ giao diện trong `backend/.env`, sau đó khởi động lại Express và tải lại trang. |
| MoMo báo mã 13 | Kiểm tra ba khóa thuộc cùng một tài khoản và môi trường Test. [Mã kết quả MoMo](https://developers.momo.vn/v3/vi/docs/payment/api/result-handling/resultcode/) |
| Quét thành công nhưng đơn còn chờ | Trong đơn, bấm **Kiểm tra thanh toán** để Express hỏi trực tiếp MoMo. Kiểm tra ngrok còn chạy, đường dẫn IPN đúng và POST hợp lệ trả HTTP 204. [API tra cứu giao dịch](https://developers.momo.vn/v3/vi/docs/payment/api/payment-api/query/) |
| Trở về cửa hàng lại phải đăng nhập | Đặt `MOMO_SHOP_URL` khớp với địa chỉ đã dùng để đăng nhập, kể cả cổng. Mở lại đơn bằng cùng tài khoản. |

## Chuyển khoản trực tiếp vào tài khoản cửa hàng

Điền `BANK_NAME`, `BANK_ACCOUNT_NUMBER` và `BANK_ACCOUNT_HOLDER` trong `backend/.env`, rồi khởi động lại Express. Khách chọn **Chuyển khoản ngân hàng**, tạo đơn và nhận tên ngân hàng, chủ tài khoản, số tài khoản, số tiền và nội dung chuyển, ví dụ `TS10016`. Thông tin thụ hưởng được lưu cho từng đơn.

Trong **Quản trị → Đơn hàng**, mở đơn, đối chiếu số tiền và nội dung với khoản ghi có trên sao kê, nhập mã giao dịch ngân hàng rồi chọn **Xác nhận đã nhận tiền**. Mỗi mã giao dịch chỉ ghi nhận cho một đơn. Khi trình diễn trên dữ liệu thật, dùng **MoMo Sandbox** cho phần thanh toán thử.
