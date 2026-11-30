# Đặt hàng qua Google Forms và Google Sheets

Trang `/dat-hang` nhúng Google Form để khách gửi đơn và có nút mở biểu mẫu riêng. Phản hồi được lưu vào Google Sheet do chủ sở hữu biểu mẫu liên kết; website không cần quyền truy cập vào bảng tính riêng tư.

## Cấu hình

1. Tạo Google Form với các trường tối thiểu: họ tên, số điện thoại, địa chỉ, sản phẩm, số lượng, phương thức thanh toán và ghi chú.
2. Trong tab **Câu trả lời / Responses** của Google Form, chọn biểu tượng Google Sheets để tạo hoặc liên kết bảng tính. Giữ bảng tính ở chế độ riêng tư cho nhóm quản lý.
3. Công bố biểu mẫu cho người trả lời và sao chép URL công khai kết thúc bằng `/viewform`. Không dùng URL chỉnh sửa của chủ sở hữu.
4. Sao chép `frontend/.env.example` thành `frontend/.env`, rồi gán URL công khai:

   ```dotenv
   VITE_GOOGLE_ORDER_FORM_URL=https://docs.google.com/forms/d/e/FORM_ID/viewform
   ```

5. Khởi động lại Vite. Khi phát hành website, cấu hình cùng biến `VITE_GOOGLE_ORDER_FORM_URL` trong môi trường build của máy chủ.

Trang đặt hàng nhúng form và vẫn hiển thị nút mở form ở tab mới. Khi chưa cấu hình URL, trang báo rõ cần thiết lập form và đưa khách về giỏ hàng / checkout nội bộ.

URL chỉ được chấp nhận khi là liên kết HTTPS của Google Forms dạng `https://docs.google.com/forms/.../viewform`. Không dùng URL chỉnh sửa của chủ sở hữu.

## Thông tin cửa hàng và liên kết tùy chọn

Trang `/lien-he` hiển thị hotline, email, địa chỉ và các liên kết mạng xã hội đã cấu hình. Trang `/ban-do` là trang bản đồ Google Maps riêng; menu desktop, menu điện thoại và chân trang đều dẫn tới trang này. Các biến `VITE_STORE_PHONE`, `VITE_STORE_EMAIL`, `VITE_STORE_ADDRESS` và `VITE_SOCIAL_*_URL` điều khiển nội dung. Điền địa chỉ chính xác và hồ sơ mạng xã hội thật trước khi công bố website.

Trang `/thanh-toan` hiển thị COD và các liên kết MoMo, VNPay, PayPal khi có cấu hình. Các biến `VITE_PAYMENT_MOMO_URL`, `VITE_PAYMENT_VNPAY_URL` và `VITE_PAYMENT_PAYPAL_URL` chỉ nhận URL HTTPS công khai do cửa hàng / nhà cung cấp cấp. Để trống nếu chưa kết nối cổng thanh toán. Giá trị có tiền tố `VITE_` được đưa vào mã frontend công khai; không đặt mật khẩu, khóa API riêng tư hoặc dữ liệu ngân hàng nhạy cảm ở đây.
