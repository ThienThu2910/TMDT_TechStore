# TechStore trên InfinityFree và VNPAY Sandbox

## 1. Chuẩn bị hai địa chỉ HTTPS

**Địa chỉ cửa hàng** là tên miền InfinityFree mà khách mở. Trong Client Area, chọn tài khoản hosting, kiểm tra domain và bật chứng chỉ SSL cho đúng domain. Chờ đến khi trình duyệt mở được trang qua HTTPS.

**Địa chỉ backend** là tên miền hoặc tunnel riêng chuyển tiếp đến TechStore Docker, cổng 5080 trên laptop. Trên cấu hình này, người mua gọi API qua trình duyệt và VNPAY gọi IPN đến cùng backend. MySQL chạy trong Docker. Giữ laptop, Docker và tunnel hoạt động suốt buổi demo. Khi tắt backend, giao diện trên InfinityFree vẫn tải được nhưng không thể tạo đơn.

Nếu dùng ngrok đã đăng nhập, chạy `ngrok http 5080` trong một cửa sổ riêng. Sao chép HTTPS Forwarding origin. Với cấu hình này, tunnel cần chuyển tiếp các route `/api/*` và `/uploads/*`, kể cả POST và OPTIONS. Chính sách tunnel chỉ cho phép IPN trong hướng dẫn demo cục bộ sẽ chặn checkout. Trước khi công khai backend, đổi mật khẩu quản trị mẫu trong cửa hàng hoặc dùng database demo riêng có tài khoản quản trị riêng. [Giới hạn webhook của InfinityFree](https://forum.infinityfree.com/t/why-isnt-api-access-working-on-my-website/115198)

## 2. Cấu hình Docker

1. Mở `.env.local` ở thư mục gốc dự án trên laptop. Giữ các giá trị MySQL, JWT, `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` đã cấu hình. Nếu được cấp khóa mới, thay ở đây. Cổng thanh toán theo email là `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`.
2. Đặt `FRONTEND_URL` bằng toàn bộ địa chỉ HTTPS của cửa hàng InfinityFree, không có dấu / cuối. Đây là origin trình duyệt được phép gọi API.
3. Đặt `VNPAY_RETURN_URL` bằng địa chỉ cửa hàng nối với `/payments/vnpay/return`.
4. Từ thư mục có `compose.yaml`, chạy các lệnh sau.

```powershell
docker compose --env-file .env.local config --quiet
docker compose --env-file .env.local up -d --build --wait
Invoke-RestMethod http://localhost:5080/api/health
```

Health phải trả `db=connected`. Mở địa chỉ backend công khai nối với `/api/health` để kiểm tra hướng chuyển tiếp. Nếu đang sử dụng database mới, hãy tạo tài khoản khách và thêm một sản phẩm vào giỏ để kiểm tra catalog cùng đăng nhập.

## 3. Upload đúng gói

1. Giải nén **techstore-vnpay-sandbox.zip** trên máy. Trong `index.html`, tìm `<meta name="techstore-api-origin" content="">`. Dán HTTPS origin **của backend** giữa hai dấu ngoặc kép sau `content=`. Chỉ điền origin, không thêm `/api`, khóa ký hay thông tin MySQL.
2. Trong InfinityFree File Manager hoặc qua FTP, mở thư mục **htdocs của đúng domain**. Nếu đã có website, tải bản sao các tệp sắp thay thế xuống máy. Khi cần duy trì cửa hàng cũ, dùng một subdomain demo riêng.
3. Upload **nội dung đã giải nén** gồm `index.html`, `assets/`, hai tệp SVG và `.htaccess` vào ngay trong htdocs. Bật hiển thị tệp ẩn để thấy `.htaccess`. Gói này dùng MySQL của backend Docker. Không cần nhập SQL vào InfinityFree. Các đơn trong bản PHP cũ thuộc database của bản PHP.
4. Mở trang cửa hàng, tải lại bằng Ctrl+F5, đăng nhập và kiểm tra sản phẩm. Nếu hiện yêu cầu điền `techstore-api-origin`, sửa `index.html` rồi upload lại. Nếu lỗi kết nối, kiểm tra `FRONTEND_URL`, trạng thái tunnel và phản hồi JSON của `/api/catalog` trong Network của trình duyệt.

## 4. Lấy URL IPN để đăng ký

Dán HTTPS origin thật của **backend công khai** khi PowerShell hỏi. Lệnh bên dưới chỉ gửi GET trống. URL in ra là địa chỉ cần cung cấp cho VNPAY Merchant Sandbox.

```powershell
$origin = [uri](Read-Host 'HTTPS origin công khai của backend')
if (!$origin.IsAbsoluteUri -or $origin.Scheme -ne 'https' -or $origin.IsLoopback -or $origin.AbsolutePath -ne '/' -or $origin.Query -or $origin.Fragment -or $origin.UserInfo) { throw 'Cần HTTPS origin của backend' }
$ipn = [uri]::new($origin, '/api/payments/vnpay/ipn')
$result = Invoke-RestMethod $ipn -MaximumRedirection 0 -ErrorAction Stop
if ($result.RspCode -ne '97' -or $result.Message -ne 'Invalid Checksum') { throw 'Chưa tới đúng IPN của TechStore' }
$ipn.AbsoluteUri
```

Đăng ký nguyên URL này cho Terminal Code của bạn. Nếu tài khoản Sandbox chưa có mục sửa IPN, gửi URL và Terminal Code cho bộ phận kỹ thuật qua thông tin liên hệ trong email VNPAY. Khi địa chỉ tunnel thay đổi, cập nhật IPN với VNPAY và cập nhật origin backend trong index.html.

## 5. Thanh toán thẻ thử NCB

1. Mở cửa hàng InfinityFree, đăng nhập tài khoản khách, thêm hàng, mở checkout và chọn **Thanh toán VNPAY (Sandbox)**. Xác nhận chính sách rồi bấm đặt hàng.
2. Trong chi tiết đơn, chọn **Thẻ nội địa thử NCB**. Trên trang Test của VNPAY, chọn **NCB** và đối chiếu số tiền.
3. Theo email merchant, dùng thẻ thử **9704198526191432198**, tên **NGUYEN VAN A**, ngày phát hành **07/15** và OTP thử **123456**.
4. Sau khi trình duyệt quay lại InfinityFree, trang kết quả hiển thị mã đơn và mã tham chiếu. TechStore chỉ ghi **Đã thanh toán** khi backend nhận IPN hợp lệ. Mở **Xem đơn hàng → Lịch sử thanh toán VNPAY** để xem kết quả.
5. Nếu màn hình chờ IPN kéo dài, giữ tunnel mở, kiểm tra lại bước 4 và xác nhận VNPAY đã lưu IPN cho đúng Terminal Code. Để demo hủy, tạo đơn mới rồi bấm hủy tại cổng VNPAY. [Đặc tả VNPAY](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html)

## 6. VNPAY-QR

Trong đơn VNPAY, chọn **Quét mã VNPAY-QR** để mở cổng Sandbox. Merchant của đồ án từng nhận lỗi **76** cho phương thức này. Liên hệ VNPAY để kiểm tra quyền QR nếu gặp lại. Dùng thẻ thử NCB cho kịch bản giao dịch thành công.
