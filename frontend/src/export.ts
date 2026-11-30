import { paymentLabel, statusLabel, type Order } from './data'

export type ExportCell = string | number | boolean | null | undefined

/** Tạo CSV UTF-8 có BOM để tiếng Việt mở đúng trong Excel và Google Sheets. */
export function downloadCsv(filename: string, headers: string[], rows: ExportCell[][]) {
  const csvCell = (value: ExportCell) => {
    let text = value == null ? '' : String(value)
    // Tránh CSV formula injection khi mở dữ liệu do người dùng nhập bằng bảng tính.
    if (typeof value === 'string' && /^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`
    return `"${text.replace(/"/g, '""')}"`
  }
  const content = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportFilename(name: string, extension = 'csv') {
  const now = new Date()
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return `${name}_${date}.${extension}`
}

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char] ?? char))

const money = (value: number) => `${Math.round(value).toLocaleString('vi-VN')} ₫`
const localDate = (value: string) => new Date(value).toLocaleString('vi-VN')

/** Mở phiếu bán hàng dạng in; người dùng chọn Save as PDF trong hộp thoại in của trình duyệt. */
export function printOrderInvoice(order: Order) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) return false
  printWindow.opener = null

  const itemRows = order.items.map((item, index) => `
    <tr>
      <td class="center">${index + 1}</td>
      <td>${escapeHtml(item.name)}</td>
      <td class="number">${money(item.price)}</td>
      <td class="center">${item.qty}</td>
      <td class="number">${money(item.price * item.qty)}</td>
    </tr>`).join('')
  const discount = order.discount > 0 ? `<div class="total-row"><span>Giảm giá</span><span>−${money(order.discount)}</span></div>` : ''
  const note = order.note ? `<section class="note"><b>Ghi chú:</b> ${escapeHtml(order.note)}</section>` : ''

  printWindow.document.open()
  printWindow.document.write(`<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hoa don ${escapeHtml(order.code)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #172033; font: 14px/1.55 Arial, sans-serif; }
  .toolbar { display: flex; justify-content: flex-end; margin: 0 auto 18px; max-width: 800px; }
  .toolbar button { border: 0; border-radius: 8px; background: #5b5bf6; color: white; cursor: pointer; font: 600 14px Arial; padding: 10px 16px; }
  main { max-width: 800px; margin: 0 auto; }
  header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 2px solid #635bff; padding-bottom: 18px; }
  h1 { margin: 0; color: #171d31; font-size: 25px; }
  h2 { margin: 5px 0 0; color: #5b5bf6; font-size: 15px; letter-spacing: .08em; }
  p { margin: 4px 0; }
  .muted { color: #667085; }
  .meta { text-align: right; }
  .block { margin-top: 24px; }
  .block h3 { margin: 0 0 10px; font-size: 15px; }
  .customer { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 24px; }
  .wide { grid-column: 1 / -1; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { border-bottom: 1px solid #d9deea; padding: 10px 8px; vertical-align: top; }
  th { background: #f3f5fb; text-align: left; font-size: 12px; }
  .center { text-align: center; }
  .number { text-align: right; white-space: nowrap; }
  .totals { width: min(350px, 100%); margin: 16px 0 0 auto; }
  .total-row { display: flex; justify-content: space-between; gap: 20px; padding: 5px 0; }
  .grand { margin-top: 6px; border-top: 1px solid #aeb6c8; padding-top: 10px; font-size: 18px; font-weight: 700; }
  .note { margin-top: 24px; border-radius: 8px; background: #f3f5fb; padding: 12px; white-space: pre-wrap; }
  footer { margin-top: 42px; color: #667085; text-align: center; font-size: 12px; }
  @media print { .toolbar { display: none; } }
</style></head><body>
<div class="toolbar"><button onclick="window.print()">In / Lưu thành PDF</button></div>
<main>
  <header><div><h1>TECHSTORE</h1><h2>PHIẾU HÓA ĐƠN BÁN HÀNG</h2><p class="muted">Thông tin đơn hàng</p></div><div class="meta"><b>Mã đơn: ${escapeHtml(order.code)}</b><p>Ngày đặt: ${escapeHtml(localDate(order.createdAt))}</p><p>Trạng thái: ${escapeHtml(statusLabel[order.status])}</p></div></header>
  <section class="block"><h3>Thông tin khách hàng</h3><div class="customer">
    <p><span class="muted">Người nhận:</span> <b>${escapeHtml(order.customer)}</b></p>
    <p><span class="muted">Điện thoại:</span> <b>${escapeHtml(order.phone || '—')}</b></p>
    ${order.account?.email ? `<p class="wide"><span class="muted">Email tài khoản:</span> ${escapeHtml(order.account.email)}</p>` : ''}
    <p class="wide"><span class="muted">Địa chỉ giao hàng:</span> ${escapeHtml(order.address)}</p>
    <p class="wide"><span class="muted">Thanh toán:</span> ${escapeHtml(paymentLabel[order.payment])}</p>
  </div></section>
  <section class="block"><h3>Chi tiết sản phẩm</h3><table><thead><tr><th class="center">STT</th><th>Sản phẩm</th><th class="number">Đơn giá</th><th class="center">SL</th><th class="number">Thành tiền</th></tr></thead><tbody>${itemRows}</tbody></table>
    <div class="totals"><div class="total-row"><span>Tạm tính</span><span>${money(order.subtotal)}</span></div>${discount}<div class="total-row grand"><span>Tổng thanh toán</span><span>${money(order.total)}</span></div></div>
  </section>
  ${note}<footer>Cảm ơn quý khách đã mua sắm tại TECHSTORE.</footer>
</main><script>window.addEventListener('load', () => setTimeout(() => window.print(), 250));</script>
</body></html>`)
  printWindow.document.close()
  return true
}
