# Deploy TechStore lên InfinityFree miễn phí

Gói này giữ giao diện React/Vite đã build tĩnh và thay backend Express/Node bằng PHP + MySQL. Bản local chạy Node.js không bị thay đổi.

## Đăng nhập lần đầu trên InfinityFree

Nếu giao diện cũ gợi ý `admin@techstore.vn` hoặc `khach@techstore.vn`, đó là tài khoản mẫu của bản local. Gói SQL cho InfinityFree tạo bảng `users` trống. Bạn có thể tạo tài khoản ngay cả khi website vẫn hiển thị các nút demo.

1. Trên website đã triển khai, chọn **Tài khoản → Tạo tài khoản**. Đăng ký bằng email của bạn và mật khẩu riêng từ 8 ký tự. Nếu đã có tài khoản trên website, hãy đăng nhập bằng tài khoản đó.
2. Nếu cần quyền quản trị, hãy đăng xuất rồi đăng nhập lại để xác nhận bạn dùng được tài khoản vừa chọn. Trong phpMyAdmin, chọn đúng database ghi ở `DB_NAME` trong `htdocs/api/config.php`. Mở tab **SQL**, thay `EMAIL_CUA_BAN` bằng email vừa đăng nhập thành công rồi chạy lệnh sau.

   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'EMAIL_CUA_BAN' AND role = 'customer';
   ```

3. Sau khi cấp quyền, đăng xuất rồi đăng nhập lại và mở **Tài khoản → Trang quản trị**.

## Sửa lỗi “Phiên đăng nhập đã hết hạn” ngay sau khi đăng nhập

Nếu `POST /api/auth/login` trả về 200 nhưng `PUT /api/wishlist` hoặc `GET /api/auth/me` trả về 401 với thông báo “Vui lòng đăng nhập.”, hãy cập nhật `.htaccess` ở **thư mục gốc của website**. Giao diện gửi mã phiên trong header `Authorization`. Quy tắc dưới đây chuyển header đó đến PHP khi Apache dùng CGI/FastCGI.

1. Mở File Manager của đúng tên miền và chỉnh sửa `htdocs/.htaccess` (cùng thư mục với `index.html`).
2. Ngay sau `RewriteBase /` và trước quy tắc chuyển yêu cầu đến `api/index.php`, thêm hai dòng sau rồi lưu. Tệp `.htaccess` trong gói triển khai mới đã có hai dòng này.

   ```apache
   RewriteCond %{HTTP:Authorization} ^Bearer[[:space:]] [NC]
   RewriteRule ^api(?:/|$) - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
   ```

3. Đăng nhập lại bằng tài khoản hiện có, mở **Tài khoản** rồi tải lại trang. Tên khách hàng vẫn hiển thị. Với quản trị viên, mở thêm **Trang quản trị** để kiểm tra.

## Cập nhật giao diện trên website đang chạy

1. Giải nén `techstore-infinityfree-giao-dien.zip` trên máy. Bên trong có thư mục `assets` và tệp `index.html`.
2. Trong InfinityFree, mở **File Manager** và vào thư mục của tên miền. Với cửa hàng hiện tại, thư mục là `altf4-tech.site.je/htdocs`, nơi đã có `index.html` và `api`.
3. Mở `htdocs/assets` rồi tải tất cả các tệp trong thư mục `assets` vừa giải nén vào đó. Giữ các tệp cũ để khách đang mở trang vẫn dùng được phiên bản trước.
4. Quay lên `htdocs`. Tải `index.html` mới vào đây và chọn **Overwrite** khi được hỏi. Nhấn **Ctrl + F5** và mở **Tài khoản** để kiểm tra. Trang đăng nhập của bản triển khai chỉ hiển thị biểu mẫu đăng nhập và tab **Tạo tài khoản**.

## Sửa lỗi dấu hỏi trên website đang chạy

Nếu trang chủ hiện `?i?n tho?i` hoặc `Máy tính b?ng`, hãy cập nhật cơ sở dữ liệu qua phpMyAdmin. Tệp cần dùng là [techstore-infinityfree-repair-utf8.sql](./techstore-infinityfree-repair-utf8.sql). Với bản sửa này, bạn có thể giữ nguyên toàn bộ tệp trong `htdocs`.

1. Vào tài khoản hosting InfinityFree → **Control Panel** → **phpMyAdmin**. Chọn **Connect Now** cạnh database mà website đang dùng. Nếu có nhiều database, đối chiếu tên với `DB_NAME` trong `htdocs/api/config.php`.
2. Trong phpMyAdmin, chọn database ở cột trái. Chọn **Export (Xuất)** → **Quick** → **SQL** và tải bản sao lưu về máy.
3. Chọn **Import (Nhập)** → **Choose File** và chọn `techstore-infinityfree-repair-utf8.sql` trên máy. Chọn bộ mã tệp **UTF-8**, định dạng **SQL**, rồi nhấn **Import** hoặc **Go** ở cuối trang. Chỉ cần nhập tệp sửa lỗi này một lần.
4. Sau khi nhập thành công, mở `/api/catalog` trên tên miền của bạn, tìm `dien-thoai` và `may-tinh-bang`. Hai trường `name` tương ứng phải là **Điện thoại** và **Máy tính bảng**. Trở về trang chủ và nhấn **Ctrl + F5** để kiểm tra mục **Mua theo danh mục**.

Tệp sửa chuyển các bảng sang `utf8mb4` và đối chiếu từng trường danh mục, sản phẩm, ảnh, thông số và mã giảm giá với dữ liệu mẫu gốc. Với nội dung tự nhập đã bị thay bằng `?` như địa chỉ khách hàng hoặc mô tả riêng, hãy lấy lại chữ đúng từ bản sao trước khi mất dấu hoặc nhập lại từ nguồn gốc sau khi chạy bản sửa.

## Gói gồm những gì

- `techstore-infinityfree.zip`: nội dung tải lên thư mục `htdocs` của hosting.
- `techstore-infinityfree-schema.sql`: tạo các bảng trống cần thiết, không tạo user quản trị hay đơn hàng mẫu.
- `techstore-infinityfree-catalog.sql`: dữ liệu danh mục/sản phẩm/ảnh/thông số và mã giảm giá mẫu; không có tài khoản, đơn hàng hoặc đánh giá mẫu.
- Trong ZIP, `api/config.php.example` là mẫu cấu hình; cần sao chép thành `api/config.php` và điền thông tin MySQL từ InfinityFree.

## Cách triển khai trên hosting mới

1. Tạo tài khoản hosting miễn phí InfinityFree bằng subdomain miễn phí trước. Mở phần Domains và thêm `thutt.id.vn` dưới dạng Custom Domain theo phương thức xác minh panel hiện tại yêu cầu.
2. Trỏ DNS tại P.A Việt Nam theo đúng thông tin trong InfinityFree. Nếu muốn giữ DNS/email tại PA, dùng CNAME xác minh nếu panel cho phép, rồi nhập các bản ghi A/CNAME đích mà InfinityFree đưa ra; giữ nguyên MX/email. Chỉ đổi nameserver nếu bạn muốn chuyển toàn bộ DNS sang InfinityFree. Trước khi đổi, sao lưu và chuẩn bị tạo lại bản ghi MX/email hiện tại, nếu không dịch vụ email theo domain có thể gián đoạn. Không dùng IP/nameserver lấy từ hướng dẫn cũ. Chờ DNS cập nhật.
3. Tạo một MySQL database trong control panel InfinityFree. Ghi lại host, tên database, username, password và port nếu panel có hiển thị.
4. Mở phpMyAdmin của database trống vừa tạo, chọn bộ mã tệp **UTF-8** và import lần lượt `techstore-infinityfree-schema.sql`, sau đó `techstore-infinityfree-catalog.sql`.
5. Giải nén `techstore-infinityfree.zip` trên máy. Trong File Manager hoặc FileZilla, mở thư mục `htdocs` của đúng tên miền và tải **nội dung bên trong** lên. Các tệp `index.html`, `.htaccess` cùng thư mục `assets/`, `api/` và `uploads/` phải nằm trực tiếp trong `htdocs`.
6. Trong File Manager, sao chép `api/config.php.example` thành `api/config.php`. Điền thông tin DB chính xác. Đặt `JWT_SECRET` thành chuỗi bí mật ngẫu nhiên riêng, tối thiểu 32 ký tự. Không chia sẻ hoặc đăng file này.
7. Mở `https://thutt.id.vn/api/health`. Khi đã cấu hình đúng, phản hồi JSON phải báo `success: true`, `db: connected`.
8. Mở trang chủ, thử tải danh mục/sản phẩm, đăng ký một tài khoản của bạn, đăng nhập, thêm giỏ hàng và tạo thử đơn COD.
9. Để cấp quyền quản trị cho tài khoản của bạn, làm theo mục [Đăng nhập lần đầu trên InfinityFree](#đăng-nhập-lần-đầu-trên-infinityfree).

## Giới hạn cần biết

- InfinityFree miễn phí chạy PHP/MySQL, không chạy Express/Node.js. ZIP này là một backend PHP chuyển riêng cho hosting đó.
- Website phải gọi PHP API từ giao diện chạy trên cùng domain. Không dùng hosting miễn phí này làm API công khai cho app di động/đối tác hoặc một website khác.
- Email tự gửi bằng `mail()` không được hỗ trợ trên free hosting; newsletter hiện chỉ lưu email vào database.
- Thanh toán hiện có COD và chế độ mô phỏng; gói này chưa tích hợp cổng thanh toán thật hoặc email xác nhận đơn.
- Bản PHP giữ các tuyến API hiện được giao diện sử dụng; cần kiểm thử trực tiếp sau khi bạn nạp thông tin hosting và database thật.
- HTTPS chỉ bật sau khi domain đã trỏ đúng và InfinityFree cấp SSL cho domain.

## Kiểm tra lỗi thường gặp

- `DB_UNAVAILABLE`: kiểm tra lại DB host/name/user/password trong `api/config.php`, và chắc chắn đã import schema.
- `CONFIG_MISSING`: file `api/config.php` chưa tồn tại hoặc còn giá trị `REPLACE_...`/`sqlXXX`.
- Trang con React báo 404 khi tải lại: kiểm tra `.htaccess` đã được upload và `mod_rewrite` hoạt động.
- Trang hiện dữ liệu mẫu nhưng ảnh không tải: ảnh mẫu dùng URL Unsplash; ảnh do quản trị viên tải lên sẽ nằm trong `uploads/products/`.
