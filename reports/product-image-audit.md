# Kiểm kê ảnh sản phẩm TechStore

**Ngày 01/12/2026 · Giai đoạn 5 · Chờ duyệt.** Mở [trang so ảnh](product-image-review.html) để chọn từng góc ảnh, lọc theo danh mục, nguồn dữ liệu hoặc trạng thái. [CSV](product-image-audit.csv) có một dòng cho từng ánh xạ. [JSON](product-image-audit.json) lưu cả ánh xạ trước khi sửa và kết quả kiểm tra tệp.

## Phạm vi và kết quả

Có 142 bản ghi ở ba nguồn, 70 tên sản phẩm khác nhau và 80 slug. Một model có thể có nhiều tên hoặc slug. ID được hiểu trong từng cơ sở dữ liệu. Seed chưa được cấp ID.

| Nguồn | Bản ghi | Vị trí ảnh | Sai sản phẩm | Sai phiên bản | Có cờ chất lượng thấp | Chưa đủ bằng chứng¹ | Có ảnh mới | Cần ảnh phù hợp |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| InfinityFree | 14 | 32 | 13 | 0 | 4 | 3 | 3 | 11 |
| MySQL local | 72 | 126 | 3 | 1 | 65 | 50 | 7 | 65 |
| Seed | 56 | 56 | 1 | 0 | 21 | 31 | 4 | 52 |
| Tổng số bản ghi | 142 | 214 | 17 | 1 | 90 | 84 | 14 | 128 |

¹ Trạng thái chính UNVERIFIED. Ngoài ra có 23 vị trí có trạng thái chính nghi trùng. Các cờ bổ sung có thể cùng xuất hiện. 0 ảnh cũ đạt đủ điều kiện để đề xuất giữ nguyên. Có 0 liên kết ảnh được xác nhận hỏng và 0 vị trí thiếu ảnh. Nguồn trang sản phẩm trả lỗi được ghi riêng với URL ảnh hỏng.

Đã xem các ảnh ở 137 đường dẫn đang tham chiếu. Có 137 nội dung tệp khác nhau theo SHA-256. Có 6 tệp mới đạt yêu cầu và nằm trong thư mục tạm. 63/70 tên trong kiểm kê còn cần kiểm tra thủ công.

## Ảnh mới đề nghị phê duyệt

| Sản phẩm | Màu đã đối chiếu | Kích thước | Dung lượng | Ảnh và bằng chứng |
|---|---|---:|---:|---|
| Samsung Galaxy S24 Ultra 256GB | Titanium Gray | 845 × 563 | 39 KiB | [Tệp cục bộ](<../tmp/image-audit/verified/e3b9bec5-4d4f-581a-9580-1620227e3052.jpg>) · [Nguồn ảnh](<https://news.samsung.com/kr/%EC%84%B8%EC%83%81%EA%B3%BC-%EC%86%8C%ED%86%B5%ED%95%98%EB%8A%94-%EB%B0%A9%EC%8B%9D%EC%9D%84-%ED%98%81%EC%8B%A0%ED%95%98%EB%8A%94-%EC%83%88%EB%A1%9C%EC%9A%B4-ai%ED%8F%B0%EC%9D%98-%EC%8B%9C>) · [Trang SKU](<https://www.samsung.com/uy/business/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bztkltu/>) · [Quyền sử dụng](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EB%89%B4%EC%8A%A4%EB%A3%B8-%EC%BD%98%ED%85%90%EC%B8%A0-%EC%9D%B4%EC%9A%A9%EC%97%90-%EB%8C%80%ED%95%9C-%EC%95%88%EB%82%B4>) |
| Samsung Galaxy Tab S9 FE 128GB | Gray | 1000 × 667 | 31 KiB | [Tệp cục bộ](<../tmp/image-audit/verified/7549f89a-1abd-5f28-a925-6ba0722932b2.jpg>) · [Nguồn ảnh](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EB%B3%B4%EB%8F%84%EC%9E%90%EB%A3%8C-%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EA%B0%A4%EB%9F%AD%EC%8B%9C-%ED%83%AD-s9-fe%C2%B7%EA%B0%A4%EB%9F%AD%EC%8B%9C>) · [Trang SKU](<https://www.samsung.com/br/tablets/galaxy-tab-s/galaxy-tab-s9-fe-wifi-gray-128gb-sm-x510nzadzto/>) · [Quyền sử dụng](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EB%89%B4%EC%8A%A4%EB%A3%B8-%EC%BD%98%ED%85%90%EC%B8%A0-%EC%9D%B4%EC%9A%A9%EC%97%90-%EB%8C%80%ED%95%9C-%EC%95%88%EB%82%B4>) |
| Samsung Galaxy Tab A9+ 128GB Wi-Fi | Graphite | 1000 × 666 | 310 KiB | [Tệp cục bộ](<../tmp/image-audit/verified/030868a5-0cb7-5c6e-bfce-361d2c69b25a.png>) · [Nguồn ảnh](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EA%B0%A4%EB%9F%AD%EC%8B%9C-%ED%83%AD-a9-%EC%B6%9C%EC%8B%9C>) · [Trang SKU](<https://www.samsung.com/in/tablets/galaxy-tab-a/galaxy-tab-a9-plus-wifi-graphite-128gb-sm-x210nzaeins/>) · [Quyền sử dụng](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EB%89%B4%EC%8A%A4%EB%A3%B8-%EC%BD%98%ED%85%90%EC%B8%A0-%EC%9D%B4%EC%9A%A9%EC%97%90-%EB%8C%80%ED%95%9C-%EC%95%88%EB%82%B4>) |
| Samsung 990 EVO NVMe 2TB | Đen | 1000 × 666 | 44 KiB | [Tệp cục bộ](<../tmp/image-audit/verified/4e3ebad1-d535-58a4-bfaa-2ad6074e8c27.jpg>) · [Nguồn ảnh](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EC%84%B1%EB%8A%A5%EA%B3%BC-%EB%B2%94%EC%9A%A9%EC%84%B1-%EB%AA%A8%EB%91%90-%EA%B0%96%EC%B6%98-%EC%86%8C%EB%B9%84%EC%9E%90%EC%9A%A9-ssd-990-evo-%EC%B6%9C>) · [Trang SKU](<https://www.samsung.com/uk/business/memory-storage/nvme-ssd/990-evo-2tb-nvme-pcie-mz-v9e2t0bw/>) · [Quyền sử dụng](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EB%89%B4%EC%8A%A4%EB%A3%B8-%EC%BD%98%ED%85%90%EC%B8%A0-%EC%9D%B4%EC%9A%A9%EC%97%90-%EB%8C%80%ED%95%9C-%EC%95%88%EB%82%B4>) |
| Samsung Galaxy S24 FE 256GB | Xanh dương ở trước; thêm mint, graphite, xám và vàng | 1000 × 667 | 104 KiB | [Tệp cục bộ](<../tmp/image-audit/verified/4f1d8f46-59d0-52b2-afa2-9ffdecc11575.jpg>) · [Nguồn ảnh](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90%EA%B0%A4%EB%9F%AD%EC%8B%9C-s24-fe-%EA%B3%B5%EA%B0%9C>) · [Trang SKU](<https://www.samsung.com/ph/smartphones/galaxy-s/galaxy-s24-fe-graphite-256gb-sm-s721bzkcphl/>) · [Quyền sử dụng](<https://news.samsung.com/kr/%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EB%89%B4%EC%8A%A4%EB%A3%B8-%EC%BD%98%ED%85%90%EC%B8%A0-%EC%9D%B4%EC%9A%A9%EC%97%90-%EB%8C%80%ED%95%9C-%EC%95%88%EB%82%B4>) |
| Sony WH-1000XM5 chống ồn | Silver (bạc) | 2568 × 1926 | 432 KiB | [Tệp cục bộ](<../tmp/image-audit/verified/62ec8844-e625-5254-bc96-056488f56338.jpg>) · [Nguồn ảnh](<https://www.ifixit.com/Guide/Sony+WH-1000XM5+Earpads+Replacement/172358>) · [Trang SKU](<https://electronics.sony.com/audio/headphones/headband/p/wh1000xm5-s?nis=8>) · [Quyền sử dụng](<https://www.ifixit.com/Info/Licensing>) |

Ảnh Samsung được giữ nguyên theo điều kiện của bài viết tại Samsung Newsroom Korea. Các kích thước dưới mức khuyến nghị được ghi rõ theo từng tệp trong trang duyệt. Ảnh Sony có giấy phép CC BY-NC-SA 3.0; việc dùng cho bản demo đòi hỏi ghi công Miranda, dẫn liên kết giấy phép và nguồn. [Điều kiện Samsung](https://news.samsung.com/kr/삼성전자-뉴스룸-콘텐츠-이용에-대한-안내) · [Giấy phép iFixit](https://www.ifixit.com/Info/Licensing) · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).

## Sai lệch cần ưu tiên

- Trên hosting, ảnh tai nghe chụp tai được dùng cho AirPods Pro 2. Có hình laptop Apple mang logo sáng trong thư viện ASUS và Dell, cùng một ảnh iMac trong thư viện màn hình Samsung.
- Local gắn ảnh có chữ Galaxy Tab S12 Ultra cho Galaxy Tab S10+. Một ảnh LG ghi FHD 200 Hz trong khi dữ liệu yêu cầu 2K 165 Hz. Một ảnh gắn cho Dell UltraSharp ghi ViewFinity S7.
- Nhiều hình trong seed có khung nhà bán, lời quảng cáo hoặc quà tặng. Ảnh nhận diện được model nhưng chưa có bằng chứng quyền sử dụng giữ trạng thái chờ.

## Nguồn dữ liệu và cách kiểm tra

- Đã đối chiếu API công khai của InfinityFree và tổng số hàng trong phpMyAdmin. Có 14 sản phẩm, 32 ánh xạ ảnh và 65 dòng thông số trên hosting. Tên, ID, slug, thương hiệu, danh mục, thông số và thứ tự URL khớp danh mục triển khai. ID hàng ảnh, alt và sort_order lưu trong bản chụp hosting lấy từ SQL triển khai; API công khai chỉ trả URL có thứ tự.
- Truy vấn đọc MySQL local trả về 72 sản phẩm, gồm 70 active và 2 archived. Seed có 56 định nghĩa. Bản chụp giữ nguyên cả trường thông số lặp trong DB. Có 6 tệp ảnh local không gắn vào các ánh xạ đã đọc; tên tệp và hash có trong JSON. Thư mục infinityfree/uploads/products/ của bản nguồn triển khai không có tệp ảnh sản phẩm.
- Tìm hãng theo từng tên, mã và cấu hình rồi kiểm tra trang chi tiết, SKU hoặc nhóm ảnh Product. Mở thêm nguồn bán lẻ theo tên để đối chiếu. Trong tập trang nguồn đã lưu có 247 URL và 196 phản hồi 200. Một số trang từ chối truy cập hoặc đã chuyển thành trang khác. Đường dẫn nghiên cứu, tựa trang, thông tin SKU và ảnh Product có trong JSON; kết quả tìm kiếm riêng lẻ chỉ là đầu mối.
- Với ảnh chấp nhận, đối chiếu tên và biến thể từ thông số, kiểm tra quan hệ trực tiếp giữa ảnh và bài sản phẩm hoặc thư viện thiết bị, rồi mở ảnh để so đặc điểm trên máy. Tệp giữ nguyên byte để kiểm tra chữ ký và giấy phép. Nguồn hạn chế tái sử dụng hoặc ảnh không chứng minh được model được chuyển sang danh sách thủ công.
- Đã kiểm tra chữ ký, khả năng giải mã, kích thước, dung lượng và SHA-256. pHash dùng DCT 32×32, lấy 8×8 hệ số và ngưỡng khoảng cách Hamming ≤5 để sàng lọc gần trùng. Số liệu LOW_QUALITY gồm ảnh quá nhỏ (cạnh dài dưới 600 px) hoặc kém do khung quảng cáo, cắt mất sản phẩm hay sản phẩm quá nhỏ trong khung. Mức 1200×800 là khuyến nghị; ngoại lệ theo từng ảnh có ghi lý do.

## Luồng hiển thị đã đối chiếu

- Backend Node nhận yêu cầu danh mục tại /api/catalog. Dịch vụ products.js lấy các hàng product_images theo product_id, sắp theo sort_order rồi id. API PHP trên InfinityFree dựng danh mục tương ứng. ProductController và bài kiểm thử productImages không xác minh đúng model qua nội dung ảnh.
- Trang danh sách dùng ProductCard. Chi tiết dùng thư viện ảnh có thứ tự. Các màn hình dùng chung ProductImage có thể nhận URL ngoài hoặc đường dẫn uploads/products, sau đó chuyển sang product-placeholder.svg khi ảnh lỗi. Backend chấp nhận JPEG, PNG và WebP, kiểm MIME, chữ ký, tệp tối đa 5 MiB và tên chuẩn UUID khi quản lý tệp local.
- seed.js, seed-products.js và product-image-sources.js cung cấp ánh xạ khởi tạo. Bộ SQL triển khai dùng một số ảnh theo danh mục. Bản sao ánh xạ nằm trong trường originalMappingSnapshots của JSON.

## Trùng ảnh giữa các tên sản phẩm

| Các ảnh trong JSON | Tên đang dùng chung tệp |
|---|---|
| 2 | MacBook Air 13 inch chip M3 8GB/256GB · MacBook Pro 14 inch M3 Pro 18GB/512GB |
| 3 | Dell XPS 13 9340 Core Ultra 7 · MacBook Air 13 inch chip M3 8GB/256GB · MacBook Pro 14 inch M3 Pro 18GB/512GB |
| 4 | iPhone 16 128GB · iPhone 16 Pro Max 256GB |
| 5 | Samsung Galaxy S24 Ultra 256GB · iPhone 16 128GB |
| 6 | Samsung Galaxy Tab S9 FE 128GB · iPad Air M2 11 inch Wi-Fi 128GB |
| 7 | Samsung Galaxy Tab S9 FE 128GB · iPad Air M2 11 inch Wi-Fi 128GB |
| 9 | Dell UltraSharp 27 4K U2723QE · LG UltraGear 27 inch 2K 165Hz |
| 10 | Dell UltraSharp 27 4K U2723QE · LG UltraGear 27 inch 2K 165Hz |
| 11 | Dell UltraSharp 27 4K U2723QE · Samsung Odyssey G5 32 inch 2K 165Hz |
| 13 | AirPods Pro 2 USB-C · Sony WH-1000XM5 chống ồn |
| 14 | AirPods Pro 2 USB-C · Sony WH-1000XM5 chống ồn |
| 17 | ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070 · Dell XPS 13 9340 Core Ultra 7 |

Có 4 cặp đường dẫn của các tên khác nhau có pHash gần nhau ngoài các tệp trùng byte. Cần xem từng ánh xạ vì các biến thể có thể dùng chung thiết kế.
- Ảnh 16 / 136 · khoảng cách 0 · ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070 / ASUS ROG Zephyrus G14.
- Ảnh 17 / 50 · khoảng cách 0 · ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070 / MacBook Air 13 M3 2024.
- Ảnh 18 / 53 · khoảng cách 2 · iPhone 16 Pro Max 256GB / iPhone 16 Pro 256GB.
- Ảnh 19 / 137 · khoảng cách 2 · Samsung Odyssey G5 32 inch 2K 165Hz / Dell UltraSharp 27 4K.

## Danh sách từng bản ghi

Cột tình trạng ghi số vị trí ảnh theo kết luận chính. Mở HTML để xem tất cả góc, thông số kỹ thuật, bằng chứng trực quan và bằng chứng nguồn.

| Nguồn | ID | Slug | Sản phẩm | Tình trạng ảnh cũ | Đề xuất |
|---|---:|---|---|---|---|
| InfinityFree | 1 | macbook-air-13-m3 | MacBook Air 13 inch chip M3 8GB/256GB | 1 UNVERIFIED, 1 WRONG_PRODUCT, 1 LOW_QUALITY | Placeholder / thủ công |
| InfinityFree | 2 | iphone-16-128gb | iPhone 16 128GB | 2 WRONG_PRODUCT | Placeholder / thủ công |
| InfinityFree | 3 | ipad-air-m2-11 | iPad Air M2 11 inch Wi-Fi 128GB | 2 DUPLICATE_SUSPECTED, 1 UNVERIFIED | Placeholder / thủ công |
| InfinityFree | 4 | dell-ultrasharp-27-4k | Dell UltraSharp 27 4K U2723QE | 3 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| InfinityFree | 5 | sony-wh-1000xm5 | Sony WH-1000XM5 chống ồn | 1 UNVERIFIED, 2 DUPLICATE_SUSPECTED | Ảnh mới chờ duyệt |
| InfinityFree | 6 | macbook-pro-14-m3-pro | MacBook Pro 14 inch M3 Pro 18GB/512GB | 1 WRONG_PRODUCT, 1 LOW_QUALITY | Placeholder / thủ công |
| InfinityFree | 7 | samsung-galaxy-s24-ultra | Samsung Galaxy S24 Ultra 256GB | 1 LOW_QUALITY, 1 WRONG_PRODUCT | Ảnh mới chờ duyệt |
| InfinityFree | 8 | lg-ultragear-27-2k-165hz | LG UltraGear 27 inch 2K 165Hz | 2 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| InfinityFree | 9 | asus-rog-zephyrus-g14 | ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070 | 1 DUPLICATE_SUSPECTED, 1 WRONG_PRODUCT | Placeholder / thủ công |
| InfinityFree | 10 | dell-xps-13-9340 | Dell XPS 13 9340 Core Ultra 7 | 1 WRONG_PRODUCT, 1 LOW_QUALITY | Placeholder / thủ công |
| InfinityFree | 11 | iphone-16-pro-max-256gb | iPhone 16 Pro Max 256GB | 1 DUPLICATE_SUSPECTED, 1 WRONG_PRODUCT | Placeholder / thủ công |
| InfinityFree | 12 | samsung-galaxy-tab-s9-fe | Samsung Galaxy Tab S9 FE 128GB | 2 WRONG_PRODUCT | Ảnh mới chờ duyệt |
| InfinityFree | 13 | samsung-odyssey-g5-32 | Samsung Odyssey G5 32 inch 2K 165Hz | 1 WRONG_PRODUCT, 1 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| InfinityFree | 14 | airpods-pro-2-usb-c | AirPods Pro 2 USB-C | 2 WRONG_PRODUCT | Placeholder / thủ công |
| MySQL local | 1 | macbook-air-13-inch-chip-m3-8gb-256gb | MacBook Air 13 inch chip M3 8GB/256GB | 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 2 | iphone-16-128gb | iPhone 16 128GB | 2 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 3 | ipad-air-m2-11-inch-wi-fi-128gb | iPad Air M2 11 inch Wi-Fi 128GB | 2 DUPLICATE_SUSPECTED, 2 LOW_QUALITY, 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 4 | dell-ultrasharp-27-4k-u2723qe | Dell UltraSharp 27 4K U2723QE | 3 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 5 | sony-wh-1000xm5-chong-on | Sony WH-1000XM5 chống ồn | 1 UNVERIFIED, 1 LOW_QUALITY, 2 DUPLICATE_SUSPECTED | Ảnh mới chờ duyệt |
| MySQL local | 6 | macbook-pro-14-inch-m3-pro-18gb-512gb | MacBook Pro 14 inch M3 Pro 18GB/512GB | 1 WRONG_PRODUCT, 3 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 7 | samsung-galaxy-s24-ultra-256gb | Samsung Galaxy S24 Ultra 256GB | 2 LOW_QUALITY | Ảnh mới chờ duyệt |
| MySQL local | 8 | lg-ultragear-27-inch-2k-165hz | LG UltraGear 27 inch 2K 165Hz | 1 WRONG_VARIANT, 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 9 | asus-rog-zephyrus-g14-ryzen-9-rtx-4070 | ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070 | 1 DUPLICATE_SUSPECTED, 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 10 | dell-xps-13-9340-core-ultra-7 | Dell XPS 13 9340 Core Ultra 7 | 1 UNVERIFIED, 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 11 | iphone-16-pro-max-256gb | iPhone 16 Pro Max 256GB | 1 DUPLICATE_SUSPECTED, 1 UNVERIFIED, 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 12 | samsung-galaxy-tab-s9-fe-128gb | Samsung Galaxy Tab S9 FE 128GB | 1 UNVERIFIED | Ảnh mới chờ duyệt |
| MySQL local | 13 | samsung-odyssey-g5-32-inch-2k-165hz | Samsung Odyssey G5 32 inch 2K 165Hz | 2 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 14 | airpods-pro-2-usb-c | AirPods Pro 2 USB-C | 1 LOW_QUALITY, 2 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 15 | macbook-air-13-m3-2024 | MacBook Air 13 M3 2024 | 2 LOW_QUALITY, 1 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| MySQL local | 16 | iphone-16-pro-256gb | iPhone 16 Pro 256GB | 2 UNVERIFIED, 1 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| MySQL local | 19 | ipad-air-m2-11-inch | iPad Air M2 11 inch | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 21 | lenovo-yoga-slim-7i-aura-edition-14 | Lenovo Yoga Slim 7i Aura Edition 14 | 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 22 | hp-pavilion-plus-14-oled | HP Pavilion Plus 14 OLED | 1 UNVERIFIED, 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 23 | acer-swift-go-14-oled-sfg14 | Acer Swift Go 14 OLED SFG14 | 3 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 24 | asus-zenbook-14-oled-ux3405 | ASUS Zenbook 14 OLED UX3405 | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 25 | lenovo-loq-15irx9-rtx-4060 | Lenovo LOQ 15IRX9 RTX 4060 | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 26 | msi-thin-15-b12ucx | MSI Thin 15 B12UCX | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 27 | dell-inspiron-14-plus-7440 | Dell Inspiron 14 Plus 7440 | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 28 | samsung-galaxy-s24-fe-256gb | Samsung Galaxy S24 FE 256GB | 2 UNVERIFIED | Ảnh mới chờ duyệt |
| MySQL local | 29 | xiaomi-14t-pro-512gb | Xiaomi 14T Pro 512GB | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 30 | google-pixel-9-128gb | Google Pixel 9 128GB | 1 UNVERIFIED, 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 31 | xiaomi-redmi-note-13-pro-plus-256gb | Xiaomi Redmi Note 13 Pro+ 5G 256GB | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 32 | samsung-galaxy-a55-5g-256gb | Samsung Galaxy A55 5G 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 33 | oppo-reno12-5g-256gb | OPPO Reno12 5G 256GB | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 34 | oneplus-12r-256gb | OnePlus 12R 256GB | 1 UNVERIFIED, 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 35 | xiaomi-redmi-13c-256gb | Xiaomi Redmi 13C 256GB | 2 UNVERIFIED, 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 36 | samsung-galaxy-tab-s10-256gb | Samsung Galaxy Tab S10+ 256GB | 1 WRONG_PRODUCT, 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 37 | xiaomi-pad-6s-pro-12-4-256gb | Xiaomi Pad 6S Pro 12.4 256GB | 3 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 38 | lenovo-tab-p12-128gb | Lenovo Tab P12 128GB | 3 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 39 | ipad-mini-a17-pro-128gb-wifi | iPad mini A17 Pro 128GB Wi-Fi | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 40 | huawei-matepad-11-5-s-papermatte-256gb | Huawei MatePad 11.5 S PaperMatte 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 41 | samsung-galaxy-tab-a9-plus-128gb-wifi | Samsung Galaxy Tab A9+ 128GB Wi-Fi | 1 LOW_QUALITY | Ảnh mới chờ duyệt |
| MySQL local | 42 | asus-proart-pa278qv-27-qhd | ASUS ProArt PA278QV 27 inch QHD | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 43 | lg-ultrafine-32un880-32-4k-ergo | LG UltraFine 32UN880 32 inch 4K Ergo | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 44 | aoc-q27g3xmn-27-qhd-180hz | AOC Q27G3XMN 27 inch QHD 180Hz | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 45 | msi-mag-274qrf-qd-e2-27-inch | MSI MAG 274QRF QD E2 27 inch | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 46 | benq-pd2705u-27-inch-4k | BenQ PD2705U 27 inch 4K | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 47 | acer-nitro-xv272u-v3-qhd-180hz | Acer Nitro XV272U V3 27 inch QHD 180Hz | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 48 | xiaomi-monitor-a27i-27-fhd | Xiaomi Monitor A27i 27 inch FHD | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 49 | msi-rtx-4070-super-ventus-2x-12gb | MSI GeForce RTX 4070 SUPER Ventus 2X 12GB | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 50 | asus-dual-rtx-4060-ti-o8g | ASUS Dual GeForce RTX 4060 Ti O8G | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 51 | corsair-vengeance-ddr5-32gb-6000 | Corsair Vengeance DDR5 32GB 6000MHz | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 52 | kingston-fury-renegade-nvme-1tb | Kingston FURY Renegade NVMe 1TB | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 53 | samsung-990-evo-nvme-2tb | Samsung 990 EVO NVMe 2TB | 1 UNVERIFIED | Ảnh mới chờ duyệt |
| MySQL local | 54 | asus-tuf-gaming-b650-plus-wifi | ASUS TUF Gaming B650-PLUS WiFi | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 55 | logitech-mx-master-3s | Logitech MX Master 3S | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 56 | keychron-k8-pro-rgb-hotswap | Keychron K8 Pro RGB Hot-swap | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 57 | razer-deathadder-v3-wired | Razer DeathAdder V3 có dây | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 58 | logitech-brio-4k-webcam | Logitech Brio 4K Webcam | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 59 | hyperx-alloy-origins-core-tkl | HyperX Alloy Origins Core TKL | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 60 | anker-737-power-bank-24000mah-140w | Anker 737 Power Bank 24,000mAh 140W | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 61 | anker-nano-ii-65w-usb-c-charger | Anker Nano II 65W USB-C Charger | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 62 | apple-watch-se-2-gps-40mm | Apple Watch SE 2 GPS 40mm | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 63 | sandisk-extreme-portable-ssd-1tb | SanDisk Extreme Portable SSD 1TB | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 64 | anker-maggo-3-in-1-qi2-charging-station | Anker MagGo 3-in-1 Qi2 Charging Station | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 65 | apple-airpods-4-anc | Apple AirPods 4 chống ồn chủ động | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 66 | jbl-flip-6-bluetooth-speaker | JBL Flip 6 Bluetooth Speaker | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 67 | bose-quietcomfort-ultra-headphones | Bose QuietComfort Ultra Headphones | 1 UNVERIFIED, 2 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 68 | sony-wf-1000xm5-true-wireless | Sony WF-1000XM5 True Wireless | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 69 | marshall-emberton-ii-bluetooth-speaker | Marshall Emberton II Bluetooth Speaker | 1 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 70 | logitech-z407-bluetooth-computer-speakers | Logitech Z407 Bluetooth Computer Speakers | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 73 | asus-rog-zephyrus-g14 | ASUS ROG Zephyrus G14 | 3 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 74 | sony-wh-1000xm5 | Sony WH-1000XM5 | 1 UNVERIFIED, 3 LOW_QUALITY | Ảnh mới chờ duyệt |
| MySQL local | 76 | dell-ultrasharp-27-4k | Dell UltraSharp 27 4K | 1 WRONG_PRODUCT, 2 UNVERIFIED | Placeholder / thủ công |
| MySQL local | 77 | lenovo-yoga-slim-7i-aura-14 | Lenovo Yoga Slim 7i Aura Edition 14 | 1 LOW_QUALITY | Placeholder / thủ công |
| MySQL local | 92 | samsung-galaxy-tab-s10-plus-256gb | Samsung Galaxy Tab S10+ 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | macbook-air-13-m3-2024 | MacBook Air 13 M3 2024 | 1 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| Seed | — | iphone-16-pro-256gb | iPhone 16 Pro 256GB | 1 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| Seed | — | asus-rog-zephyrus-g14 | ASUS ROG Zephyrus G14 | 1 DUPLICATE_SUSPECTED | Placeholder / thủ công |
| Seed | — | sony-wh-1000xm5 | Sony WH-1000XM5 | 1 UNVERIFIED | Ảnh mới chờ duyệt |
| Seed | — | ipad-air-m2-11-inch | iPad Air M2 11 inch | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | dell-ultrasharp-27-4k | Dell UltraSharp 27 4K | 1 WRONG_PRODUCT | Placeholder / thủ công |
| Seed | — | lenovo-yoga-slim-7i-aura-14 | Lenovo Yoga Slim 7i Aura Edition 14 | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | hp-pavilion-plus-14-oled | HP Pavilion Plus 14 OLED | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | acer-swift-go-14-oled-sfg14 | Acer Swift Go 14 OLED SFG14 | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | asus-zenbook-14-oled-ux3405 | ASUS Zenbook 14 OLED UX3405 | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | lenovo-loq-15irx9-rtx-4060 | Lenovo LOQ 15IRX9 RTX 4060 | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | msi-thin-15-b12ucx | MSI Thin 15 B12UCX | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | dell-inspiron-14-plus-7440 | Dell Inspiron 14 Plus 7440 | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | samsung-galaxy-s24-fe-256gb | Samsung Galaxy S24 FE 256GB | 1 UNVERIFIED | Ảnh mới chờ duyệt |
| Seed | — | xiaomi-14t-pro-512gb | Xiaomi 14T Pro 512GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | google-pixel-9-128gb | Google Pixel 9 128GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | xiaomi-redmi-note-13-pro-plus-256gb | Xiaomi Redmi Note 13 Pro+ 5G 256GB | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | samsung-galaxy-a55-5g-256gb | Samsung Galaxy A55 5G 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | oppo-reno12-5g-256gb | OPPO Reno12 5G 256GB | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | oneplus-12r-256gb | OnePlus 12R 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | xiaomi-redmi-13c-256gb | Xiaomi Redmi 13C 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | samsung-galaxy-tab-s10-plus-256gb | Samsung Galaxy Tab S10+ 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | xiaomi-pad-6s-pro-12-4-256gb | Xiaomi Pad 6S Pro 12.4 256GB | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | lenovo-tab-p12-128gb | Lenovo Tab P12 128GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | ipad-mini-a17-pro-128gb-wifi | iPad mini A17 Pro 128GB Wi-Fi | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | huawei-matepad-11-5-s-papermatte-256gb | Huawei MatePad 11.5 S PaperMatte 256GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | samsung-galaxy-tab-a9-plus-128gb-wifi | Samsung Galaxy Tab A9+ 128GB Wi-Fi | 1 LOW_QUALITY | Ảnh mới chờ duyệt |
| Seed | — | asus-proart-pa278qv-27-qhd | ASUS ProArt PA278QV 27 inch QHD | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | lg-ultrafine-32un880-32-4k-ergo | LG UltraFine 32UN880 32 inch 4K Ergo | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | aoc-q27g3xmn-27-qhd-180hz | AOC Q27G3XMN 27 inch QHD 180Hz | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | msi-mag-274qrf-qd-e2-27-inch | MSI MAG 274QRF QD E2 27 inch | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | benq-pd2705u-27-inch-4k | BenQ PD2705U 27 inch 4K | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | acer-nitro-xv272u-v3-qhd-180hz | Acer Nitro XV272U V3 27 inch QHD 180Hz | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | xiaomi-monitor-a27i-27-fhd | Xiaomi Monitor A27i 27 inch FHD | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | msi-rtx-4070-super-ventus-2x-12gb | MSI GeForce RTX 4070 SUPER Ventus 2X 12GB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | asus-dual-rtx-4060-ti-o8g | ASUS Dual GeForce RTX 4060 Ti O8G | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | corsair-vengeance-ddr5-32gb-6000 | Corsair Vengeance DDR5 32GB 6000MHz | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | kingston-fury-renegade-nvme-1tb | Kingston FURY Renegade NVMe 1TB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | samsung-990-evo-nvme-2tb | Samsung 990 EVO NVMe 2TB | 1 UNVERIFIED | Ảnh mới chờ duyệt |
| Seed | — | asus-tuf-gaming-b650-plus-wifi | ASUS TUF Gaming B650-PLUS WiFi | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | logitech-mx-master-3s | Logitech MX Master 3S | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | keychron-k8-pro-rgb-hotswap | Keychron K8 Pro RGB Hot-swap | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | razer-deathadder-v3-wired | Razer DeathAdder V3 có dây | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | logitech-brio-4k-webcam | Logitech Brio 4K Webcam | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | hyperx-alloy-origins-core-tkl | HyperX Alloy Origins Core TKL | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | anker-737-power-bank-24000mah-140w | Anker 737 Power Bank 24,000mAh 140W | 1 LOW_QUALITY | Placeholder / thủ công |
| Seed | — | anker-nano-ii-65w-usb-c-charger | Anker Nano II 65W USB-C Charger | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | apple-watch-se-2-gps-40mm | Apple Watch SE 2 GPS 40mm | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | sandisk-extreme-portable-ssd-1tb | SanDisk Extreme Portable SSD 1TB | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | anker-maggo-3-in-1-qi2-charging-station | Anker MagGo 3-in-1 Qi2 Charging Station | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | apple-airpods-4-anc | Apple AirPods 4 chống ồn chủ động | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | jbl-flip-6-bluetooth-speaker | JBL Flip 6 Bluetooth Speaker | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | bose-quietcomfort-ultra-headphones | Bose QuietComfort Ultra Headphones | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | sony-wf-1000xm5-true-wireless | Sony WF-1000XM5 True Wireless | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | marshall-emberton-ii-bluetooth-speaker | Marshall Emberton II Bluetooth Speaker | 1 UNVERIFIED | Placeholder / thủ công |
| Seed | — | logitech-z407-bluetooth-computer-speakers | Logitech Z407 Bluetooth Computer Speakers | 1 LOW_QUALITY | Placeholder / thủ công |

## Tệp và kiểm thử

Tạo bốn báo cáo trong reports/ và lưu ảnh đạt yêu cầu tại tmp/image-audit/verified/. Các bản chụp, dữ liệu đọc trang và ảnh xem thử nằm tại tmp/image-audit/. Không có lần ghi DB, chạy seed, đổi ảnh trên website hay tải lên hosting trong đợt kiểm kê này. Test tích hợp backend, build frontend và kiểm tra giao diện cửa hàng thuộc giai đoạn 7 sau khi duyệt.

Đã kiểm riêng bốn tệp bàn giao. Trình duyệt Edge mở trang đối chiếu với 142 bản ghi và dữ liệu xem trước tại 137 đường dẫn ảnh cũ. Bộ lọc nguồn, danh mục, tình trạng, đề xuất, tìm kiếm và chọn góc ảnh hoạt động. Khung nhìn 375 px không tràn ngang. SHA-256 và dung lượng của sáu ảnh chờ duyệt khớp với các tệp cục bộ.
