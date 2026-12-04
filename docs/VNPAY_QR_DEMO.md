# Demo VNPAY Sandbox và quét QR bằng hai thiết bị

TechStore chạy React/Vite, Express và MySQL của XAMPP. Bạn có thể trình diễn QR mô phỏng ngay trong mạng Wi-Fi. Phần VNPAY dùng thông tin merchant Sandbox và kết nối Internet.

## Chạy bằng Docker Desktop với MySQL 8.4

Mở PowerShell ở thư mục gốc. Docker Compose dùng `.env.local`. Khi cài trên máy mới, chạy `if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }`. Tệp `.env` ở gốc thuộc phiên bản cũ của repo và được Git theo dõi. Tệp cấu hình riêng của backend khi chạy bằng npm là `backend/.env`.

| Biến trong `.env.local` | Giá trị |
|---|---|
| `VNPAY_TMN_CODE` | Terminal Code trong email Sandbox |
| `VNPAY_HASH_SECRET` | Secret Key trong cùng email |
| `VNPAY_PAY_URL` | `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` theo email cấp merchant |
| `VNPAY_RETURN_URL` | `http://localhost:5080/payments/vnpay/return` khi người mua dùng trình duyệt trên laptop |
| `DOCKER_DB_PASSWORD`, `JWT_SECRET` | Hai chuỗi ngẫu nhiên riêng. Có thể chạy `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` hai lần trên máy mới. |

```powershell
docker compose --env-file .env.local config --quiet
docker compose --env-file .env.local up --build --wait
docker compose --env-file .env.local ps
Invoke-RestMethod http://localhost:5080/api/health
(Invoke-RestMethod http://localhost:5080/api/catalog).data.transfers
Invoke-RestMethod http://localhost:5080/api/payments/vnpay/ipn
```

Mở [TechStore Docker](http://localhost:5080). Health trả `db=connected`, catalog trả `vnpay=True` khi đủ cấu hình. IPN trống trả `RspCode=97`. Khi thay khóa trong tệp cấu hình, chạy lại `docker compose --env-file .env.local up -d`. Để dừng và giữ dữ liệu, chạy `docker compose --env-file .env.local down`. Volume MySQL mới lấy schema và tài khoản demo từ `database/techstore.sql`.

## Chạy bằng XAMPP và npm

1. Bật **MySQL** trong XAMPP. Chạy lệnh từ thư mục gốc dự án. Lần đầu dùng `npm install`. Trên Windows, có thể thay `npm` bằng `npm.cmd`.
2. Database đã có VNPAY cần [migration 003 cho lịch sử](../database/migrations/003-vnpay-history.sql). Database mới có MoMo cần chạy [migration 002](../database/migrations/002-vnpay-demo-qr.sql) trước 003. Khi cài từ đầu dùng `npm run db:setup`.
3. Để cả hai thiết bị dùng chung một cổng, chạy bản build. Express phục vụ cả giao diện lẫn API trên cổng 5000.

```powershell
npm run build
npm start
```

## Kịch bản 1 · Máy tính hiển thị QR, điện thoại xác nhận

**Chuẩn bị.** Trên máy tính, chạy `ipconfig` và tìm IPv4 của adapter Wi-Fi. Điền hai biến dưới đây vào `backend/.env`, thay địa chỉ minh họa bằng IPv4 của máy. Khởi động lại Express. Trên điện thoại, kết nối cùng Wi-Fi và thử mở trang chủ tại địa chỉ đó. Nếu trang chủ chưa mở được, kiểm tra kết nối giữa hai thiết bị và quyền truy cập Node.js trên mạng riêng của Windows.

```dotenv
DEMO_QR_ENABLED=true
DEMO_QR_SHOP_URL=http://192.168.1.20:5000
```

Với Docker, đặt ba biến trong `.env.local` rồi chạy lại Compose. Dùng `TECHSTORE_BIND_ADDRESS=0.0.0.0`, `DEMO_QR_ENABLED=true` và `DEMO_QR_SHOP_URL` là địa chỉ HTTP của IPv4 Wi-Fi thật ở cổng 5080. Hai thiết bị dùng cùng Wi-Fi, và Windows cần cho phép cổng 5080 trên mạng riêng.

| Bước | Máy tính | Điện thoại |
|---|---|---|
| 1 | Đăng nhập tài khoản khách, thêm sản phẩm vào giỏ. Ở checkout chọn **Quét QR mô phỏng → Đặt hàng**. | Mở camera. |
| 2 | Trong chi tiết đơn, bấm **Hiển thị QR mô phỏng**. Giữ trang mở ở trạng thái **Chờ thanh toán**. | Quét QR, mở liên kết TechStore. Kiểm tra mã đơn, số tiền và dòng **Mô phỏng – không chuyển tiền thật**. |
| 3 | Quan sát trạng thái trên máy tính. | Bấm **Xác nhận thanh toán mô phỏng**. |
| 4 | Trong khoảng 3 giây khi mạng ổn định, đơn tự chuyển sang **Đã thanh toán (mô phỏng)**. | Tải lại trang để xem kết quả đã ghi nhận. |

Mã có hiệu lực 5 phút và chỉ dùng cho đơn QR mô phỏng đã tạo mã. Nút **Tạo mã QR mới** thay thế mã cũ. Mở liên kết chỉ xem thông tin đơn. Người xác nhận dùng camera và trình duyệt điện thoại, không cần đăng nhập hoặc mở ứng dụng ngân hàng. Đặt `DEMO_QR_ENABLED=false` rồi khởi động lại để tắt cả lựa chọn checkout và API mô phỏng.

## Kịch bản 2 · VNPAY Sandbox

1. Đăng ký merchant thử nghiệm, lấy mã website và khóa bí mật theo hướng dẫn VNPAY. Điền vào `backend/.env`. `VNPAY_RETURN_URL` trỏ tới **giao diện** khách sẽ quay về. Khi demo trên cùng laptop, dùng địa chỉ dưới đây. [Đăng ký Sandbox](https://sandbox.vnpayment.vn/devreg/) · [Đặc tả thanh toán](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html)

```dotenv
VNPAY_TMN_CODE=
VNPAY_HASH_SECRET=
VNPAY_PAY_URL=https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html
VNPAY_RETURN_URL=http://localhost:5000/payments/vnpay/return
```

2. Cấu hình HTTPS công khai cho **GET /api/payments/vnpay/ipn** đến cổng 5080 của Docker hoặc cổng 5000 của XAMPP. Trong VNPAY Merchant Sandbox, đăng ký nguyên URL do bước kiểm tra bên dưới in ra. Nếu Merchant không có ô chỉnh IPN, cung cấp URL đó cho đầu mối kỹ thuật Sandbox. Giữ địa chỉ và tunnel hoạt động trong suốt buổi demo. [Mô hình IPN và Return URL](https://sandbox.vnpaytest.vn/apis/docs/thanh-toan-pay/pay.html)
3. Khởi động lại Express sau khi sửa biến môi trường. Trên máy tính chọn **Thanh toán VNPAY (Sandbox) → Đặt hàng**. Trong chi tiết đơn bấm **Thẻ nội địa thử NCB**, rồi chọn ngân hàng **NCB** trên cổng VNPAY. Dùng số thẻ thử `9704198526191432198`, chủ thẻ `NGUYEN VAN A`, ngày phát hành `07/15`, OTP `123456`. [Bộ thẻ và trang demo chính thức](https://sandbox.vnpayment.vn/apis/vnpay-demo/)
4. Khi trình duyệt quay về TechStore, trang kết quả hiển thị phản hồi đã kiểm tra chữ ký. Nếu trình duyệt về trước IPN, trang hiện **TechStore đang chờ thông báo IPN từ VNPAY** và tự kiểm tra lại. Kiểm tra cấu hình IPN tại VNPAY và trạng thái tunnel nếu thông báo này kéo dài.
5. Sau khi VNPAY bật QR cho merchant, tạo **đơn thử thứ hai** và chọn **Quét mã VNPAY-QR** để mở QR trên trang Sandbox. Với merchant của đồ án, cổng đã mở trang chọn NCB, còn `VNPAYQR` trả mã `76` và thông báo website chưa hỗ trợ phương thức này. Nếu gặp mã đó, yêu cầu VNPAY Sandbox kiểm tra quyền VNPAY-QR của Terminal Code. Dùng kịch bản 1 để demo quét camera trong lúc chờ. Khả năng thanh toán QR Sandbox bằng một ứng dụng cụ thể cần được VNPAY xác nhận.

TechStore gửi `VNPAYQR` hoặc `VNBANK` theo lựa chọn. Mỗi phiên có mã tham chiếu riêng. Khi IPN báo thất bại hoặc hủy, người dùng có thể mở phiên mới trên cùng đơn. Phiên đang chờ IPN giữ nguyên phương thức đã chọn. Nếu đóng tab và để URL VNPAY hết hạn trước khi có kết quả, dùng một đơn thử mới để tiếp tục buổi demo và đối soát đơn cũ trong Sandbox.

## Lấy URL IPN để điền trên VNPAY Merchant Sandbox

Ở PowerShell, dán tên miền HTTPS hoặc địa chỉ tunnel **của TechStore** đã trỏ đến backend. Đoạn lệnh gửi GET rỗng để kiểm tra tuyến HTTPS và phản hồi đặc trưng của API. URL chỉ được in sau khi kiểm tra thành công. Nếu dùng ngrok, có thể giới hạn tunnel riêng cho IPN bằng `ngrok http 5080 --traffic-policy-file docs/vnpay-ipn.yml`.

```powershell
$origin = [uri](Read-Host 'Dán HTTPS origin công khai của TechStore')
if (!$origin.IsAbsoluteUri -or $origin.Scheme -ne 'https' -or $origin.IsLoopback -or $origin.UserInfo -or $origin.Query -or $origin.Fragment -or $origin.AbsolutePath -ne '/') { throw 'Cần HTTPS origin công khai của TechStore' }
$ipn = [uri]::new($origin, '/api/payments/vnpay/ipn')
$reply = Invoke-RestMethod -Uri $ipn -MaximumRedirection 0 -ErrorAction Stop
if ($reply.RspCode -ne '97' -or $reply.Message -ne 'Invalid Checksum') { throw 'Tên miền chưa chuyển tiếp đúng đến IPN TechStore' }
$ipn.AbsoluteUri
```

Người mua có thể kiểm tra các lần thử trong **Chi tiết đơn → Lịch sử thanh toán VNPAY**. Với các phiên mới, MySQL ghi thời điểm tạo, số tiền, kết quả IPN, mã phản hồi và mã giao dịch. Các phiên từ trước migration vẫn đọc được với dữ liệu vốn có.

## Kiểm tra lại trên máy phát triển

Hai lệnh đầu kiểm tra bản build và TypeScript. Bộ kiểm thử tích hợp ở lệnh cuối dùng MySQL cục bộ, tự tạo database `techstore_test_…` và dọn riêng database này khi xong. Tài khoản MySQL chạy kiểm thử cần quyền tạo và xóa database thử.

```powershell
npm run build
npm exec -w frontend -- tsc --noEmit
cd backend
$env:TECHSTORE_PAYMENT_TEST = '1'
node --test test/*.test.js
```

Các ca kiểm thử gồm chữ ký và số tiền trong URL, Return URL trước IPN, IPN sai chữ ký/sai tiền/sai mã đơn, IPN lặp đồng thời, hủy, thẻ thất bại và thử lại. QR mô phỏng có các ca quét lại, bấm hai lần, đổi mã, hết hạn, sai đơn, tắt demo và giữ trạng thái mô phỏng sau giao hàng. COD, mô phỏng cũ, chuyển khoản và MoMo có kiểm tra hồi quy.

## Tệp tạo và sửa trong lần hoàn thiện Sandbox

| Phần | Tệp |
|---|---|
| Docker và cấu hình mẫu | Tạo [compose.yaml](../compose.yaml), [Dockerfile](../Dockerfile), [.dockerignore](../.dockerignore). Cập nhật [.env.example](../.env.example) và [backend/.env.example](../backend/.env.example). |
| Cấu hình cục bộ trên máy demo | Tạo `.env.local` và cập nhật `backend/.env`. Hai tệp có khóa thật được Git và Docker build bỏ qua. |
| Backend | [Cấu hình](../backend/src/config/env.js), [ký và kiểm tra chữ ký](../backend/src/services/vnpay.js), [các phương thức khả dụng](../backend/src/services/transfers.js), [xử lý VNPAY](../backend/src/controllers/vnpay.js), [khai báo API](../backend/src/routes/index.js). |
| MySQL | Tạo [migration 003](../database/migrations/003-vnpay-history.sql). Cập nhật [schema cài mới](../database/techstore.sql) và [schema tương thích hosting](../database/techstore-pavietnam-clean.sql). |
| Giao diện | [API phía trình duyệt](../frontend/src/api.ts), [thanh toán và lịch sử](../frontend/src/pages/TransferPayment.tsx), [trang kết quả](../frontend/src/pages/PaymentResults.tsx). |
| Kiểm thử | [Các ca thanh toán](../backend/test/paymentFlows.test.js), [database thử cô lập](../backend/test/support/paymentShop.js). |
| Tài liệu | [API](API.md), [cơ sở dữ liệu](DATABASE.md) và hướng dẫn demo này. |
