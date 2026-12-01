# AltF4Tech — deploy lên P.A Việt Nam NodeJS Hosting

Gói này dành cho tài khoản NodeJS Hosting mà P.A Việt Nam xác nhận có thể chạy một website trên Node.js 20+ với MySQL/MariaDB và gắn tên miền `thutt.id.vn`.

## Nội dung gói

- Mã nguồn backend Express và frontend React/Vite.
- Bản frontend production tại `frontend/dist/`.
- SQL tạo schema trống tại `database/techstore-pavietnam-clean.sql`.
- Không đóng gói `.env`, `node_modules`, dữ liệu trong `tmp/`, database demo, hoặc ảnh đã tải lên trong `uploads/products/`.

## Cài đặt

1. Trong control panel, tạo database MySQL/MariaDB và tài khoản có quyền trên database đó.
2. Mở phpMyAdmin, chọn database vừa tạo, rồi import `database/techstore-pavietnam-clean.sql`. File chỉ tạo bảng; file không tạo database và không thêm đơn hàng/tài khoản mẫu.
3. Tải ZIP lên thư mục ứng dụng, giải nén để `package.json` nằm ở thư mục ứng dụng.
4. Tạo Node.js App dùng Node.js 20 trở lên. Nếu panel hỏi đường dẫn khởi động, dùng `backend/src/server.js`. Chạy cài đặt dependencies tại thư mục có `package.json` bằng chức năng của panel hoặc `npm install --omit=dev`.
5. Khai báo các biến môi trường trong panel:

   ```ini
   NODE_ENV=production
   PORT=<cổng do hosting cấp; không tự chọn một cổng public>
   DB_HOST=<host database do panel hiển thị>
   DB_PORT=<cổng database do panel hiển thị>
   DB_USER=<tài khoản database đầy đủ>
   DB_PASSWORD=<mật khẩu database>
   DB_NAME=<tên database đầy đủ, có prefix nếu panel thêm prefix>
   JWT_SECRET=<chuỗi ngẫu nhiên riêng, tối thiểu 32 ký tự>
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=https://thutt.id.vn,https://www.thutt.id.vn
   ```

6. Đưa dữ liệu catalog mẫu vào database bằng `npm run db:seed -w backend`. Trước khi chạy, đặt `SEED_ADMIN_PASSWORD` và `SEED_CUSTOMER_PASSWORD` thành mật khẩu riêng, mạnh; xóa hai biến này khỏi panel sau khi seed xong. Không seed khi chưa đặt mật khẩu riêng vì mã nguồn có giá trị mặc định dành cho môi trường dev.
7. Khởi động/restart ứng dụng. Kiểm tra `https://thutt.id.vn/api/health`; phản hồi cần có `success: true` và `db: "connected"`.
8. Chỉ sau khi ứng dụng chạy ổn, cập nhật DNS `@` và `www` theo đúng IP/target P.A Việt Nam cấp cho NodeJS Hosting. Giữ nguyên các bản ghi `MX`, `mail` và bản ghi email khác.

## Lưu ý an toàn

- Không dùng `npm run db:setup` hoặc `npm run db:reset` trên hosting. Các lệnh này dùng database `techstore_db` cố định; lệnh reset sẽ xóa database đó.
- Không import `database/techstore.sql` trên hosting. File local đó chứa dữ liệu demo, tài khoản và đơn hàng mẫu, đồng thời chọn database `techstore_db`.
- Không đưa `.env` lên hosting hoặc gửi qua email/chat. Lưu secrets trong phần Environment Variables của control panel.
- Sau khi seed, đổi mật khẩu tài khoản quản trị nếu đã dùng mật khẩu tạm; không để mật khẩu mẫu/dev hoạt động trên website public.
- ZIP không gồm ảnh cục bộ đã tải lên. Dữ liệu catalog được seed dùng ảnh nguồn bên ngoài; nếu muốn chuyển ảnh riêng, tải ảnh lên sau khi deploy và cập nhật sản phẩm.
- Kiểm tra lại hotline, email, địa chỉ cửa hàng, liên kết mạng xã hội, biểu mẫu đặt hàng và cổng thanh toán trong giao diện trước khi public. Các giá trị Vite được đóng vào bản build.
