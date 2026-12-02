from source_pages import *
from pathlib import Path
from shutil import copyfile
import hashlib,uuid
ROOT=P.parent.parent
T=P/'verified';T.mkdir(exist_ok=True)
terms='https://news.samsung.com/kr/삼성전자-뉴스룸-콘텐츠-이용에-대한-안내'
defs={
'ultra5':('Samsung Galaxy S24 Ultra 256GB','Titanium Gray','Trang SKU xác định Galaxy S24 Ultra 256 GB Titanium Gray. Bài giới thiệu tách riêng bốn màu Ultra và liệt kê 256 GB cùng thông số màn hình 6,8 inch, camera 200 MP.','Ảnh đủ hai mặt máy màu xám, thân góc vuông, ba ống kính lớn, cảm biến phụ và S Pen.','Ảnh bài viết 845×563, đủ đọc các vòng camera trong thẻ sản phẩm. Giới hạn phóng to trên màn chi tiết.'),
's94':('Samsung Galaxy Tab S9 FE 128GB','Gray','SM-X510NZADZTO là Tab S9 FE Wi-Fi 128 GB. Hình hãng phân biệt rõ S9 FE một camera sau và S9 FE+ hai camera.','So song song với ảnh của SKU Wi-Fi, thấy một camera sau, camera trước ở cạnh ngang, thân xám và cùng bố cục hai mặt.','Bản 1000×667 đăng trong bài rõ cạnh, camera và mặt trước.'),
'a91':('Samsung Galaxy Tab A9+ 128GB Wi-Fi','Graphite','SM-X210NZAEINS, Wi-Fi, RAM 8 GB và bộ nhớ 128 GB. Hình dòng A9+ màu graphite khớp hình SKU Wi-Fi của Samsung India.','Một camera sau, mặt trước nằm ngang và viền xám đúng hình sản phẩm Wi-Fi do Samsung công bố.','Ảnh PNG gốc trong bài có đủ hai mặt, rõ cạnh và camera.'),
'ssd2':('Samsung 990 EVO NVMe 2TB','Đen','MZ-V9E2T0BW, NVMe M.2 2280 2 TB, PCIe 4.0 x4 / 5.0 x2. Bài hãng giới thiệu hai mức dung lượng, nhãn trên chính chiếc SSD ghi 2TB.','Đọc được SAMSUNG, 990 EVO, 2TB và chuẩn PCIe trên nhãn; nhìn trọn bo M.2, rãnh bắt vít bên trái, chân tiếp xúc bên phải.','Ảnh 1000×666 vẫn đọc được thông số trên tem.'),
'fe7':('Samsung Galaxy S24 FE 256GB','Xanh dương ở trước; thêm mint, graphite, xám và vàng','Bài Samsung dành riêng cho S24 FE, bố trí camera và thiết kế chung cho các màu. SKU SM-S721BZKCPHL xác nhận bản graphite 256 GB, màn 6,7 inch, camera chính 50 MP. Dữ liệu cửa hàng không bắt buộc màu.','Năm mặt sau FE cùng thiết kế, ba vòng camera rời theo hàng dọc, đèn flash bên cạnh, mặt lưng phẳng. Bản graphite thấy được trong ảnh và đối chiếu với ảnh SKU.','Ảnh nhóm màu 1000×667, máy màu xanh phía trước nhìn trọn. Phù hợp cho sản phẩm chưa chỉ định màu.')}
variants=read('variants.json');images=read('samsung-assets.json')
out=[]
for key,(name,color,identity,visual,quality) in defs.items():
    a=next(x for x in images if x['key']==key);f=ROOT/a['path'];new=T/(str(uuid.uuid5(uuid.NAMESPACE_URL,a['url']))+f.suffix)
    if hashlib.sha256(f.read_bytes()).hexdigest()!=a['sha256']:raise Exception('hash mismatch')
    copyfile(f,new)
    a.update(name=name,localPath=new.relative_to(ROOT).as_posix(),skuPage=variants[key]['url'],referenceImage=variants[key].get('visualReference'),identity=identity,color=color,visual=visual,quality=quality,rights='Samsung Newsroom Korea cho dùng ảnh do tòa soạn tự sản xuất. Ảnh trong bài hãng, không thấy watermark hạn chế hoặc tên tác giả ngoài. Giữ nguyên byte, ghi nguồn, không cắt/biến đổi khi phát hành.',rightsUrl=terms,credit='Samsung Electronics / Samsung Newsroom Korea',status='VERIFIED',application='Chờ duyệt',relation='Ảnh nội dung bài giới thiệu chính thức, chú thích xác định model; kiểm tra độc lập trang SKU.',checked='2026-12-01')
    a.pop('path',None);out.append(a)
sony=next(x for x in read('shots.json') if x['id']==172358 and x['step']==1 and x['position']==1)
old=P/sony['file'];new=T/(str(uuid.uuid5(uuid.NAMESPACE_URL,sony['url']))+'.jpg');copyfile(old,new)
out.append({**{k:sony[k] for k in ('url','page','http','mime','bytes','width','height','format','magic','sha256','phash')},
    'key':'whxm5','name':'Sony WH-1000XM5 chống ồn','aliases':['Sony WH-1000XM5'],'localPath':new.relative_to(ROOT).as_posix(),'color':'Silver (bạc)',
    'skuPage':'https://electronics.sony.com/audio/headphones/headband/p/wh1000xm5-s?nis=8','referenceImage':'https://helpguide.sony.net/mdr/wh1000xm5/v1/en/contents/image/i0030_wh1000xm5.png',
    'identity':'Sony xác nhận mẫu WH-1000XM5/S màu bạc. Hướng dẫn của Miranda chỉ dành cho WH-1000XM5; trang thiết bị liên kết trực tiếp bộ ảnh. Ảnh bước 1 chụp tai nghe nguyên vẹn.',
    'relation':'Trang thiết bị iFixit → bộ ảnh Earpads Replacement của Miranda → ảnh thứ nhất ở bước 1. ID hướng dẫn 172358.','devicePage':sony['device'],
    'visual':'Nhìn thấy trọn hai chụp tai, đệm oval, tay nối hình trụ có chữ SONY và các khe micro. Đã so các vị trí gắn chụp, vòng đầu và micro với hình cấu tạo chính hãng.',
    'quality':'Ảnh tác giả chụp trên nền vải sáng, đủ 2568×1926; giữ nguyên tệp JPEG.','rights':'CC BY-NC-SA 3.0; sử dụng cho bài tập phi thương mại. Ghi tác giả, dẫn nguồn và giấy phép. Giữ nguyên ảnh; nếu chỉnh sửa phải ghi thay đổi và tuân thủ cùng giấy phép.',
    'rightsUrl':'https://www.ifixit.com/Info/Licensing','licenseUrl':'https://creativecommons.org/licenses/by-nc-sa/3.0/','credit':'Miranda / iFixit, CC BY-NC-SA 3.0, ảnh gốc không chỉnh sửa.','status':'VERIFIED','application':'Chờ duyệt','checked':'2026-12-01'})
(P/'staged.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')

