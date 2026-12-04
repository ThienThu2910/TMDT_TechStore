# Hướng dẫn sử dụng AltF4Tech

## Người mua

1. Mở http://localhost:5173, tìm kiếm hoặc duyệt danh mục.
2. Chọn **Thêm vào giỏ**, mở giỏ và điều chỉnh số lượng.
3. Tiến hành thanh toán. Đăng ký/đăng nhập trước khi đặt hàng.
4. Nhập người nhận, số điện thoại, địa chỉ và ghi chú. Có thể kiểm tra coupon ở phần tóm tắt; server sẽ xác thực lại giá, kho và mã khi tạo đơn.
5. Chọn phương thức thanh toán. Với **Chuyển khoản ngân hàng**, mở chi tiết đơn để lấy số tài khoản và nội dung chuyển. Với **MoMo Sandbox**, bấm **Mở MoMo Sandbox** rồi quét QR bằng ví Test. COD và mô phỏng cục bộ cũng có sẵn. [Hướng dẫn cấu hình và chạy demo](docs/THANH_TOAN_MOMO.md)
6. Sau khi tạo đơn, trang chi tiết cho biết trạng thái, sản phẩm, tổng tiền và lịch sử. Khách có thể hủy khi đơn còn chờ xác nhận/đã xác nhận; hủy sẽ hoàn kho và lượt coupon.
7. Mở **Tài khoản** để xem đơn trước đây và đăng xuất.

Để trình diễn trên hai thiết bị, chọn **Quét QR mô phỏng**. Để thử trên cổng VNPAY, chọn **Thanh toán VNPAY (Sandbox)**. [Kịch bản cho máy tính và điện thoại](docs/VNPAY_QR_DEMO.md)

Các tài khoản seed dùng cho demo:

- Admin: `admin@techstore.vn` / `Admin123!`
- Khách: `khach@techstore.vn` / `Khach123!`

Đổi mật khẩu demo trước khi chia sẻ website ra ngoài máy local. Không nhập thông tin thẻ/payment thật.

## Quản trị viên

Đăng nhập admin rồi mở http://localhost:5173/admin. Dùng thanh mục quản trị để chuyển giữa Tổng quan, Đơn hàng, Sản phẩm, Khách hàng và Mã giảm giá.

- **Xuất báo cáo:** ở Tổng quan, chọn **Xuất báo cáo**. File CSV gồm các chỉ số hiện tại và chuỗi doanh thu theo khoảng thời gian đang chọn.
- **Sản phẩm:** tìm kiếm hoặc lọc trạng thái trước nếu cần, rồi chọn **Xuất CSV**. File chứa các sản phẩm phù hợp với bộ lọc, gồm giá, tồn kho, hình ảnh, thông số và trạng thái.
- **Khách hàng:** tìm khách theo tên, email hoặc số điện thoại, rồi chọn **Xuất CSV**. File chỉ chứa kết quả tìm kiếm hiện tại và có dữ liệu liên hệ, số đơn, tổng chi tiêu.
- **Đơn hàng:** tìm mã đơn/khách hoặc lọc trạng thái, rồi chọn **Xuất CSV**. File chứa tất cả đơn phù hợp với tìm kiếm và bộ lọc, không chỉ các dòng đang thấy trên trang hiện tại. Mở **Xem** ở một đơn rồi chọn **Xuất hóa đơn PDF**; trong hộp thoại in của trình duyệt, chọn **Lưu thành PDF**.
- **Mã giảm giá:** chọn **Xuất CSV** ở danh sách mã để tải thông tin ưu đãi, giới hạn lượt dùng, thời hạn và trạng thái.

Các file danh sách dùng định dạng CSV UTF-8, mở được bằng Excel hoặc Google Sheets. Hóa đơn được tạo từ thông tin của đơn hàng khi cần; dự án chưa lưu hóa đơn thành một loại hồ sơ riêng. Trạng thái đơn có thể cập nhật trong mục Đơn hàng theo quy tắc hiện có. Hủy chỉ khả dụng khi đơn còn chờ xác nhận hoặc đã xác nhận.

## Cấu hình cửa hàng

Thiết lập kết nối MySQL trong `backend/.env` (tạo từ `backend/.env.example`). Các hotline, địa chỉ, Google Form và URL thanh toán tùy chọn nằm trong `frontend/.env` (mẫu tại `frontend/.env.example`). Vite đọc các giá trị này lúc chạy hoặc build. URL thanh toán chỉ là liên kết tùy chọn; chúng không xác nhận thanh toán và không tích hợp webhook.
