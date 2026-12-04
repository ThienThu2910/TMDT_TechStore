from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

here = Path(__file__).resolve().parent
document = Document()
section = document.sections[0]
section.page_width, section.page_height = Cm(21), Cm(29.7)
section.top_margin, section.bottom_margin = Cm(2.45), Cm(2.25)
section.left_margin = section.right_margin = Cm(2.5)
section.header_distance = section.footer_distance = Cm(1.15)
section.different_first_page_header_footer = True
document.core_properties.title = 'Báo cáo môn Thương mại điện tử – AltF4Tech'
document.core_properties.subject = 'Thiết kế website bán lẻ thiết bị công nghệ'
document.core_properties.author = 'Nhóm thực hiện đồ án AltF4Tech'

def font(style, size, color='161616'):
    style.font.name = 'Times New Roman'
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string(color)
    style.element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), 'Times New Roman')

for name, size in [('Normal', 12), ('Heading 1', 16), ('Heading 2', 13), ('Title', 19), ('Caption', 10.5), ('Header', 10), ('Footer', 10)]:
    style = document.styles[name]
    font(style, size)
    style.paragraph_format.line_spacing = 1.13
    style.paragraph_format.space_before = Pt(0)
    style.paragraph_format.space_after = Pt(7)
for name in ['Heading 1', 'Heading 2']:
    document.styles[name].font.bold = True
    document.styles[name].paragraph_format.keep_with_next = True
document.styles['Heading 2'].paragraph_format.space_before = Pt(7)
document.styles['Caption'].font.italic = True
for border in document.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):
    border.set(qn('w:val'), 'nil')

def p(value='', style=None):
    return document.add_paragraph(value, style)

def h(value):
    document.add_heading(value, level=2)

def page(title):
    heading = document.add_heading(title, level=1)
    heading.paragraph_format.page_break_before = True

def centered(value, size=12, bold=False, before=0, after=8):
    paragraph = p()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.space_before = Pt(before)
    paragraph.paragraph_format.space_after = Pt(after)
    run = paragraph.add_run(value)
    run.font.size = Pt(size)
    run.bold = bold
    return paragraph

def table(headers, rows, widths):
    t = document.add_table(rows=1, cols=len(headers))
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    for col, width in zip(t.columns, widths):
        col.width = Cm(width)
    for row_index, values in enumerate([headers, *rows]):
        row = t.rows[0] if row_index == 0 else t.add_row()
        props = row._tr.get_or_add_trPr()
        props.append(OxmlElement('w:cantSplit'))
        if row_index == 0:
            props.append(OxmlElement('w:tblHeader'))
        for i, (cell, value) in enumerate(zip(row.cells, values)):
            cell.width = Cm(widths[i])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            cp = cell._tc.get_or_add_tcPr()
            fill = OxmlElement('w:shd')
            fill.set(qn('w:fill'), 'E7EDF4' if row_index == 0 else ('F7F9FB' if row_index % 2 == 0 else 'FFFFFF'))
            cp.append(fill)
            borders = OxmlElement('w:tcBorders')
            for edge in ('top', 'left', 'bottom', 'right'):
                item = OxmlElement('w:' + edge)
                item.set(qn('w:val'), 'single')
                item.set(qn('w:sz'), '4')
                item.set(qn('w:color'), 'D7DFE8')
                borders.append(item)
            cp.append(borders)
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_before = Pt(4)
            paragraph.paragraph_format.space_after = Pt(4)
            paragraph.paragraph_format.line_spacing = 1.08
            paragraph.paragraph_format.keep_with_next = row_index == 0
            run = paragraph.add_run(value)
            run.font.size = Pt(11)
            run.bold = row_index == 0
    return t

def photo(target, name, width, max_height=None):
    file = here / (name + '.png')
    with Image.open(file) as im:
        aspect = im.height / im.width
    if max_height:
        width = min(width, max_height / aspect)
    target.paragraph_format.space_after = Pt(3)
    target.paragraph_format.keep_with_next = True
    target.alignment = WD_ALIGN_PARAGRAPH.CENTER
    inline = target.add_run().add_picture(str(file), width=Cm(width))
    inline._inline.docPr.set('descr', name)

def caption(target, text):
    target.style = 'Caption'
    target.alignment = WD_ALIGN_PARAGRAPH.CENTER
    target.add_run(text)

def fig(name, label, width=15.9, max_height=None):
    photo(p(), name, width, max_height)
    caption(p(), label)

def two_fig(left, right):
    t = document.add_table(rows=1, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    for i, (name, label) in enumerate((left, right)):
        t.columns[i].width = Cm(8)
        cell = t.cell(0, i)
        cell.width = Cm(8)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        photo(cell.paragraphs[0], name, 7.6)
        caption(cell.add_paragraph(), label)

header = section.header.paragraphs[0]
header.paragraph_format.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT)
header.add_run('ALTF4TECH\tTHƯƠNG MẠI ĐIỆN TỬ')
footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
field = OxmlElement('w:fldSimple')
field.set(qn('w:instr'), 'PAGE')
footer._p.append(field)

# 1. Bìa và thông tin nhóm
centered('[TÊN TRƯỜNG]', 13, True, before=20)
centered('[KHOA / BỘ MÔN]', 12, True)
centered('BÁO CÁO MÔN THƯƠNG MẠI ĐIỆN TỬ', 18, True, before=72, after=18)
centered('THIẾT KẾ WEBSITE BÁN LẺ\nTHIẾT BỊ CÔNG NGHỆ', 19, True, after=14)
centered('AltF4Tech', 18, True, after=40)
for label in ['Nhóm thực hiện   [Tên nhóm]', 'Lớp học phần      [Mã lớp hoặc tên lớp]', 'Giảng viên           [Họ và tên]']:
    line = p(label)
    line.paragraph_format.left_indent = Cm(2.1)
centered('DANH SÁCH THÀNH VIÊN', 12, True, before=19, after=10)
table(['STT', 'Họ và tên', 'Mã số sinh viên'], [(str(i), '[Điền họ và tên]', '[Điền MSSV]') for i in range(1, 5)], [1.5, 9.0, 5.5])
centered('Tháng 12 năm 2026', 12, before=50)

# 2. Mục lục và phạm vi
page('Mục lục')
for title, number in [
    ('Tóm tắt đề tài', 2), ('1. Ý tưởng kinh doanh', 3),
    ('2. Quy trình thiết kế website', 4), ('3. Kiến trúc và cơ sở dữ liệu', 5),
    ('4. Trải nghiệm tìm và chọn sản phẩm', 6), ('5. Quy trình đặt hàng', 7),
    ('6. Vận hành và quản trị cửa hàng', 8), ('7. Điểm nổi bật, khó khăn và kiểm thử', 9),
    ('8. Kết luận và hướng phát triển', 10), ('Tài liệu tham khảo', 10),
]:
    row = p(f'{title}\t{number}')
    row.paragraph_format.tab_stops.add_tab_stop(Cm(15.9), WD_TAB_ALIGNMENT.RIGHT, 1)
    row.paragraph_format.space_after = Pt(6)
h('Tóm tắt đề tài')
p('AltF4Tech là website bán lẻ thiết bị công nghệ theo mô hình doanh nghiệp bán trực tiếp cho người tiêu dùng (B2C). Đồ án mô phỏng hoạt động của một cửa hàng trực tuyến từ giới thiệu hàng hóa, tìm kiếm và chọn sản phẩm đến đặt hàng, theo dõi trạng thái và quản trị cửa hàng.')
p('Mục tiêu của đề tài là kết nối giao diện mua sắm với dữ liệu giá, tồn kho và đơn hàng. Khách truy cập có thể xem sản phẩm, thêm vào giỏ và đăng nhập để đặt hàng. Quản trị viên có thể xử lý đơn, cập nhật sản phẩm và quản lý khuyến mãi.')
p('Báo cáo sử dụng mã nguồn và tài liệu trong dự án AltF4Tech. Các ảnh minh họa được chụp trên phiên bản chạy cục bộ với React, Express và MySQL. Phần triển khai InfinityFree được trình bày dựa trên tài liệu triển khai của dự án.')

# 3. Kinh doanh
page('1. Ý tưởng kinh doanh')
h('1.1. Nhu cầu và khách hàng mục tiêu')
p('Khi mua thiết bị công nghệ, khách thường phải đối chiếu cấu hình, giá và tình trạng còn hàng trước khi quyết định. AltF4Tech tập trung trình bày các thông tin đó ngay trên trang sản phẩm, đồng thời tổ chức danh mục để người mua có thể thu hẹp lựa chọn theo nhu cầu.')
p('Khách hàng mục tiêu là sinh viên, nhân viên văn phòng và người dùng công nghệ có nhu cầu mua điện thoại, laptop, máy tính bảng, màn hình hoặc phụ kiện. Sinh viên có thể ưu tiên giá và tính cơ động. Người làm việc văn phòng thường quan tâm đến cấu hình phù hợp công việc, màn hình và phụ kiện đi kèm.')
h('1.2. Mô hình tạo doanh thu')
p('Nguồn doanh thu dự kiến là bán thiết bị và phụ kiện. Cửa hàng có thể bán kèm phụ kiện phù hợp khi khách mua thiết bị chính. Giá bán, giá niêm yết và mã giảm giá hỗ trợ công bố ưu đãi, còn điều kiện áp dụng mã giúp kiểm soát chi phí khuyến mãi.')
table(['Thành phần', 'Phương án kinh doanh'], [
    ('Giá trị cho khách', 'Xem cấu hình, giá, tình trạng hàng và chi phí dự kiến trước khi xác nhận mua.'),
    ('Kênh bán và hỗ trợ', 'Website là kênh đặt hàng chính. Trang liên hệ hỗ trợ khách cần hỏi thêm về sản phẩm hoặc quy trình mua.'),
    ('Tiếp cận khách hàng', 'Giới thiệu sản phẩm theo danh mục, nêu rõ ưu đãi và phát triển nội dung hướng dẫn chọn thiết bị.'),
    ('Chi phí dự kiến', 'Nhập hàng, vận chuyển, bảo hành, vận hành website và chi phí tiếp thị.'),
], [4.1, 11.9])
h('1.3. Đo hiệu quả khi vận hành')
p('Có thể theo dõi tỷ lệ khách đặt hàng sau khi thêm sản phẩm vào giỏ, giá trị đơn trung bình và tỷ lệ đơn bị hủy. Khi có dữ liệu vận hành, các chỉ số này giúp đánh giá ưu đãi nào thúc đẩy mua hàng và nhóm sản phẩm nào cần cải thiện thông tin. Đây là các chỉ số đề xuất cho giai đoạn triển khai thực tế.')

# 4. Thiết kế
page('2. Quy trình thiết kế website')
p('Website được tổ chức theo hai luồng. Khách hàng đi từ trang chủ hoặc tìm kiếm đến chi tiết sản phẩm, giỏ hàng, thanh toán và theo dõi đơn. Quản trị viên đi từ bảng tổng quan đến các màn hình xử lý đơn, sản phẩm, khách hàng và mã giảm giá.')
table(['Bước', 'Thiết kế và kết quả trong dự án'], [
    ('1. Xác định yêu cầu', 'Xác định hai vai trò và các nghiệp vụ cốt lõi như xem danh mục, mua hàng, xử lý đơn và quản lý hàng hóa.'),
    ('2. Tổ chức nội dung', 'Xây dựng cấu trúc trang theo hành trình mua. Lặp lại các thành phần như thanh tìm kiếm, thẻ sản phẩm và đường dẫn phân cấp.'),
    ('3. Thiết kế dữ liệu', 'Tách sản phẩm, hình ảnh, thông số và tồn kho. Thiết kế quan hệ giữa tài khoản, đơn, dòng hàng, thanh toán và mã giảm giá.'),
    ('4. Xây dựng giao diện và API', 'Dùng React cho giao diện, Express cho API tại máy cục bộ và MySQL để lưu dữ liệu. Kết nối giao diện với API danh mục, tài khoản, đơn hàng và quản trị.'),
    ('5. Kiểm thử và triển khai', 'Kiểm tra hành trình mua sắm, quyền truy cập và hiển thị trên điện thoại. Chuẩn bị bản PHP/MySQL cho InfinityFree theo môi trường hosting của dự án.'),
], [4.3, 11.7])
h('2.1. Quyết định về giao diện')
p('Trang chủ ưu tiên lối vào danh mục và nhóm hàng nổi bật. Trang chi tiết tách thông tin cần để quyết định mua như giá, tình trạng hàng và cấu hình khỏi phần mô tả dài. Giỏ hàng và thanh toán trình bày số lượng, tạm tính và tổng tiền theo cùng một thứ tự để khách dễ đối chiếu.')
fig('home', 'Hình 1. Trang chủ AltF4Tech trên máy tính.', max_height=8.0)

# 5. Kiến trúc
page('3. Kiến trúc và cơ sở dữ liệu')
h('3.1. Các lớp của hệ thống')
table(['Lớp', 'Công nghệ và nhiệm vụ'], [
    ('Giao diện', 'React và TypeScript tổ chức các màn hình. Vite phục vụ và đóng gói giao diện. React Router điều hướng, Tailwind CSS định dạng và Chart.js vẽ biểu đồ quản trị.'),
    ('API', 'Node.js và Express xử lý yêu cầu danh mục, xác thực, mã giảm giá, đơn hàng và quản trị. JWT xác định phiên đăng nhập và bcryptjs băm mật khẩu.'),
    ('Dữ liệu', 'MySQL/MariaDB lưu danh mục, tài khoản và các nghiệp vụ bán hàng. XAMPP cung cấp máy chủ cơ sở dữ liệu ở môi trường cục bộ.'),
], [3.5, 12.5])
h('3.2. Quan hệ dữ liệu chính')
table(['Nhóm dữ liệu', 'Quan hệ và mục đích'], [
    ('Danh mục và sản phẩm', 'Mỗi sản phẩm liên kết với danh mục và thương hiệu, đồng thời có thể có nhiều ảnh và nhiều thông số.'),
    ('Tài khoản và đơn hàng', 'Một khách có thể đặt nhiều đơn. Mỗi đơn có các dòng hàng lưu tên và đơn giá tại thời điểm mua để giữ đúng lịch sử.'),
    ('Thanh toán và khuyến mãi', 'Khoản thanh toán gắn với đơn. Lượt dùng mã giảm giá liên kết với mã, khách và đơn để tra cứu và kiểm soát giới hạn.'),
    ('Kho và trạng thái', 'Nhật ký tồn kho ghi các biến động phát sinh. Lịch sử trạng thái ghi các mốc xử lý đơn.'),
], [4.7, 11.3])
h('3.3. Khác biệt môi trường triển khai')
p('Khi chạy cục bộ, Vite chuyển yêu cầu /api sang Express. Gói InfinityFree giữ giao diện React đã đóng gói và dùng PHP cùng MySQL cho API. Cách đóng gói này phù hợp với môi trường hosting của dự án và đòi hỏi kiểm tra riêng cấu hình đăng nhập, bộ mã tiếng Việt và đường dẫn ảnh.')

# 6. Khám phá sản phẩm
page('4. Trải nghiệm tìm và chọn sản phẩm')
p('Khách có thể bắt đầu bằng danh mục hoặc tìm theo từ khóa. Trang danh sách hỗ trợ lọc và sắp xếp, giúp người mua giảm số sản phẩm cần xem. Ở trang chi tiết, người mua xem ảnh, giá, tình trạng tồn kho, cấu hình và các lựa chọn thêm vào giỏ, mua ngay hoặc lưu yêu thích.')
fig('catalog', 'Hình 2. Danh sách sản phẩm khi tìm theo từ khóa Galaxy.', max_height=8.2)
fig('product', 'Hình 3. Chi tiết Samsung Galaxy S24 Ultra 256GB trên máy tính.', max_height=8.2)
p('Các ảnh minh họa sử dụng cùng một sản phẩm ở danh sách và trang chi tiết để thể hiện cách người mua chuyển từ tìm kiếm đến quyết định thêm hàng vào giỏ.')

# 7. Đặt hàng
page('5. Quy trình đặt hàng')
p('Khách chọn số lượng và kiểm tra tạm tính trong giỏ hàng. Khi sang bước thanh toán, hệ thống yêu cầu đăng nhập, sau đó cho nhập thông tin người nhận, chọn phương thức thanh toán và áp dụng mã giảm giá nếu có. Khách xác nhận thông tin trước khi gửi yêu cầu đặt hàng.')
fig('cart', 'Hình 4. Giỏ hàng sau khi chọn sản phẩm.', max_height=6.4)
fig('checkout', 'Hình 5. Trang thanh toán với thông tin minh họa trước khi gửi đơn.', max_height=8.4)
p('Máy chủ lấy giá và tồn kho từ cơ sở dữ liệu, kiểm tra mã giảm giá rồi ghi đơn, thanh toán, biến động kho và lịch sử trạng thái trong cùng một giao dịch cơ sở dữ liệu. Phương thức trong luồng đặt hàng gồm thanh toán khi nhận hàng (COD) và chuyển khoản mô phỏng.')

# 8. Quản trị
page('6. Vận hành và quản trị cửa hàng')
p('Bảng tổng quan hiển thị các chỉ số như doanh thu đơn đã giao, tổng đơn hàng, đơn chờ xác nhận, số khách hàng và số sản phẩm đang bán. Từ đây quản trị viên có thể chuyển sang xử lý đơn hoặc cập nhật danh mục sản phẩm.')
fig('admin', 'Hình 6. Bảng tổng quan quản trị trên môi trường cục bộ.', max_height=7)
table(['Màn hình', 'Thao tác nghiệp vụ'], [
    ('Đơn hàng', 'Tìm và xem đơn, xem tổng tiền và tình trạng xử lý, cập nhật trạng thái và mở bản in hóa đơn.'),
    ('Sản phẩm', 'Thêm hoặc cập nhật sản phẩm, giá, tồn kho, ảnh và thông số. Có thể chuyển sản phẩm sang ngừng bán để giữ lịch sử giao dịch.'),
    ('Khách hàng', 'Tìm tài khoản, xem thông tin và chuyển trạng thái hoạt động hoặc khóa tài khoản.'),
    ('Mã giảm giá', 'Tạo mã theo phần trăm hoặc số tiền cố định, đặt thời hạn, số lượt dùng và bật hoặc tắt mã.'),
], [4.1, 11.9])
h('6.1. Xử lý trạng thái và hoàn kho')
p('Luồng xử lý thông thường đi từ chờ xác nhận đến đã xác nhận, đang giao và đã giao. Đơn đang chờ xác nhận hoặc đã xác nhận có thể hủy. Khi hủy, máy chủ ghi lịch sử, hoàn lại tồn kho, cập nhật trạng thái thanh toán và trả lại lượt dùng mã nếu đơn có áp dụng.')

# 9. Điểm nổi bật, khó khăn và kiểm thử
page('7. Điểm nổi bật, khó khăn và kiểm thử')
h('7.1. Điểm nổi bật')
p('Trang sản phẩm kết hợp bộ ảnh, thông số, trạng thái tồn kho và sản phẩm liên quan để hỗ trợ quyết định mua. Về vận hành, việc lưu đơn, trừ kho và ghi nhận mã giảm giá trong một giao dịch giúp tránh tình trạng đơn đã tạo nhưng kho hoặc lượt dùng mã chưa được cập nhật.')
h('7.2. Khó khăn và cách xử lý')
table(['Khó khăn', 'Cách xử lý trong dự án'], [
    ('Tồn kho và lượt dùng mã', 'Kiểm tra ở máy chủ, khóa các dòng dữ liệu liên quan khi tạo đơn và ghi hoàn kho khi hủy đơn.'),
    ('Tiếng Việt trên hosting', 'Gói triển khai có tệp sửa dữ liệu mẫu và cấu hình bộ mã utf8mb4 để xử lý lỗi hiển thị dấu.'),
    ('Ảnh sai model hoặc hiển thị chưa rõ', 'Đối chiếu ảnh theo model, thay các ảnh đã duyệt và giữ tỷ lệ ảnh trong khung. Báo cáo cập nhật ngày 02/12/2026 ghi nhận ba sản phẩm được thay ảnh trên InfinityFree.'),
    ('Phiên đăng nhập khi chuyển môi trường', 'Cấu hình Apache chuyển thông tin xác thực đến PHP để các yêu cầu tài khoản nhận được phiên đã tạo.'),
], [5.0, 11.0])
h('7.3. Kết quả kiểm tra')
table(['Hạng mục', 'Kết quả'], [
    ('API cục bộ', 'API kiểm tra trạng thái phản hồi HTTP 200. Danh mục có 70 sản phẩm tại thời điểm kiểm tra cục bộ.'),
    ('Trình duyệt', 'Đã kiểm tra tìm kiếm, chọn hàng, giỏ hàng, yêu cầu đăng nhập khi thanh toán, phản hồi khi nhập mã sai và bảng tổng quan quản trị. Trang chi tiết ở 390 px không tràn ngang.'),
    ('Kiểm thử tự động', '7/7 bài kiểm thử đạt, bao gồm quy tắc đơn hàng và kiểm tra tệp ảnh sản phẩm.'),
    ('Bằng chứng đặt và hủy đơn', 'Báo cáo QA ngày 25/11/2026 ghi nhận đặt và hủy đơn COD, hoàn kho và hoàn lượt dùng mã trong môi trường kiểm thử trước đó.'),
], [5.0, 11.0])

# 10. Kết luận, phát triển, nguồn
page('8. Kết luận và hướng phát triển')
p('AltF4Tech minh họa một quy trình bán lẻ trực tuyến có đủ các bước từ giới thiệu sản phẩm, tạo giỏ, tiếp nhận đơn đến xử lý đơn trong trang quản trị. Đồ án gắn các quyết định giao diện với nghiệp vụ cụ thể như xác nhận giá, giữ đúng tồn kho và lưu lịch sử giao dịch.')
h('8.1. Hướng phát triển')
table(['Ưu tiên', 'Nội dung đề xuất'], [
    ('Chuẩn hóa danh mục', 'Rà soát ảnh của các model còn lại, bổ sung nguồn ảnh và trình bày thông số nhất quán trong từng danh mục.'),
    ('Mở rộng thanh toán và giao hàng', 'Thử cổng thanh toán trong môi trường thử nghiệm, đối soát trạng thái đơn và kết nối theo dõi vận chuyển.'),
    ('Đánh giá khả năng vận hành', 'Đo thời gian tải trang, kiểm tra trên thiết bị thực và theo dõi tỷ lệ hoàn tất đơn khi có dữ liệu sử dụng.'),
], [5, 11])
h('Tài liệu tham khảo')
for item in [
    '1. AltF4Tech, README.md và USER_GUIDE.md, mô tả kiến trúc, khởi chạy và sử dụng hệ thống.',
    '2. AltF4Tech, database/techstore.sql và backend/src, lược đồ dữ liệu và quy tắc xử lý nghiệp vụ.',
    '3. AltF4Tech, TEST_REPORT.md, báo cáo kiểm thử ngày 25/11/2026.',
    '4. AltF4Tech, deploy/infinityfree/README.md, tài liệu triển khai lên InfinityFree.',
    '5. AltF4Tech, reports/product-image-integration.md, kết quả cập nhật ảnh ngày 02/12/2026.',
]:
    row = p(item)
    row.paragraph_format.space_after = Pt(4)

document.save(here.parent.parent / 'reports' / 'Bao_cao_Thuong_mai_dien_tu_AltF4Tech.docx')
