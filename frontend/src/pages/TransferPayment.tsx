import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api, type VnpayEvent } from '../api'
import { paymentLabel, transferStatusLabel, vnd, type Order, type Transfer } from '../data'
import { useStore } from '../store'

export default function TransferPayment({ order, transfer }: { order: Order; transfer: Transfer }) {
  const { refreshOrders } = useStore()
  const [params] = useSearchParams()
  const checkedReturn = useRef('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [history, setHistory] = useState<VnpayEvent[]>([])
  const [historyError, setHistoryError] = useState('')
  const [qr, setQr] = useState<{ url: string; expiresAt: number } | null>(null)
  const momo = order.payment === 'MOMO'
  const vnpay = order.payment === 'VNPAY'
  const demo = order.payment === 'DEMO_QR'
  const pending = transfer.status === 'pending'
  const canPay = order.status === 'pending' && (pending || transfer.status === 'failed')

  useEffect(() => {
    if (!vnpay) return
    let active = true
    setHistory([])
    setHistoryError('')
    api.vnpayHistory(order.id).then(events => { if (active) setHistory(events) })
      .catch(error => { if (active) setHistoryError(error.message) })
    return () => { active = false }
  }, [order.id, vnpay, transfer.status, transfer.started])

  useEffect(() => {
    if (!pending || !(demo || (vnpay && transfer.started))) return
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const poll = async () => {
      try {
        const latest = await api.order(order.id)
        if (active && latest.transfer?.status !== 'pending') await refreshOrders()
      } catch { /* Tiếp tục khi kết nối trở lại. */ }
      if (active) timer = setTimeout(poll, 3000)
    }
    timer = setTimeout(poll, 3000)
    return () => { active = false; clearTimeout(timer) }
  }, [order.id, pending, demo, vnpay, transfer.started, refreshOrders])

  useEffect(() => {
    if (!qr || !pending) return
    const timer = setTimeout(() => { setQr(null); setMessage('Mã đã hết hạn. Hãy tạo mã mới để tiếp tục.') }, Math.max(0, qr.expiresAt - Date.now()))
    return () => clearTimeout(timer)
  }, [qr, pending])

  const check = async () => {
    setBusy(true)
    setMessage('')
    try {
      const result = momo ? await api.checkMomo(order.id) : undefined
      await refreshOrders()
      if (result?.transfer?.status === 'pending') setMessage('MoMo chưa xác nhận thanh toán. Bạn có thể kiểm tra lại sau.')
    } catch (error) { setMessage((error as Error).message) }
    finally { setBusy(false) }
  }

  useEffect(() => {
    if (momo && pending && params.has('resultCode') && checkedReturn.current !== order.id) {
      checkedReturn.current = order.id
      void check()
    }
  }, [order.id, momo, pending, params])

  const pay = async (bank?: 'VNPAYQR' | 'VNBANK') => {
    setBusy(true)
    setMessage('')
    try {
      if (demo) {
        setQr(await api.issueDemoQr(order.id))
        setBusy(false)
      } else {
        const result = bank ? await api.startVnpay(order.id, bank) : await api.startMomo(order.id)
        window.location.assign(result.payUrl)
      }
    } catch (error) {
      setMessage((error as Error).message)
      await refreshOrders().catch(() => {})
      setBusy(false)
    }
  }

  return (
    <section className="payment-panel card space-y-4 p-5 sm:p-6" aria-labelledby="transfer-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="transfer-heading" className="text-xl font-bold">{paymentLabel[order.payment]}</h2>
        <strong aria-live="polite" className={['paid', 'simulated'].includes(transfer.status) ? 'rounded-full bg-ok/10 px-3 py-1 text-xs text-ok' : 'rounded-full bg-subtle px-3 py-1 text-xs text-ink-2'}>{transferStatusLabel[transfer.status]}</strong>
      </div>
      <p className="payment-amount"><span>Số tiền thanh toán</span><b className="num">{vnd(order.total)}</b></p>
      {transfer.bank && pending && (
        <>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 rounded-xl bg-subtle p-4 text-sm">
            <dt>Ngân hàng</dt><dd className="font-semibold">{transfer.bank.name}</dd>
            <dt>Chủ tài khoản</dt><dd className="font-semibold">{transfer.bank.holder}</dd>
            <dt>Số tài khoản</dt><dd className="select-all break-all font-mono">{transfer.bank.account}</dd>
            <dt>Nội dung chuyển</dt><dd className="select-all font-mono font-bold">{order.code}</dd>
          </dl>
          <p className="text-sm text-ink-2">Chuyển đúng số tiền và ghi mã đơn vào nội dung. Cửa hàng sẽ xác nhận sau khi kiểm tra sao kê.</p>
        </>
      )}
      {momo && canPay && <p className="text-sm text-ink-2">Mở cổng thử nghiệm và dùng ứng dụng MoMo Test quét mã QR. Giao dịch dùng số dư thử nghiệm.</p>}
      {demo && <p className="font-semibold text-ink-2">Mô phỏng – không chuyển tiền thật</p>}
      {demo && pending && qr && <div className="space-y-2">
        <QRCodeSVG value={qr.url} size={224} marginSize={4} level="M" title={'QR xác nhận đơn ' + order.code} />
        <p className="text-sm text-ink-2">Mở camera điện thoại, quét mã rồi bấm xác nhận. Mã có hiệu lực đến {new Date(qr.expiresAt).toLocaleTimeString('vi-VN')}.</p>
      </div>}
      {vnpay && canPay && <p className="text-sm text-ink-2">Để thử trên máy tính, chọn thẻ nội địa rồi chọn NCB trên cổng Sandbox. VNPAY chỉ hiển thị QR khi đã bật phương thức này cho cửa hàng.</p>}
      {transfer.reference && <p className="break-all text-sm">Mã giao dịch <b>{transfer.reference}</b></p>}
      <div className="flex flex-wrap gap-2">
        {momo && canPay && <button className="btn btn-primary" disabled={busy} onClick={() => pay()}>{transfer.status === 'failed' ? 'Thử thanh toán lại' : 'Mở MoMo Sandbox'}</button>}
        {demo && canPay && <button className="btn btn-primary" disabled={busy} onClick={() => pay()}>{qr ? 'Tạo mã QR mới' : 'Hiển thị QR mô phỏng'}</button>}
        {vnpay && canPay && <>
          {transfer.bankCode !== 'VNBANK' && <button className="btn btn-primary" disabled={busy} onClick={() => pay('VNPAYQR')}>Quét mã VNPAY-QR</button>}
          {transfer.bankCode !== 'VNPAYQR' && <button className={transfer.bankCode === 'VNBANK' ? 'btn btn-primary' : 'btn btn-secondary'} disabled={busy} onClick={() => pay('VNBANK')}>Thẻ nội địa thử NCB</button>}
        </>}
        {pending && (!momo || transfer.started) && <button className="btn btn-secondary" disabled={busy} onClick={check}>Kiểm tra thanh toán</button>}
      </div>
      <p aria-live="polite" className="text-sm text-ink-2">{busy ? 'Đang xử lý…' : message}</p>
      {vnpay && historyError && <p role="alert" className="text-sm text-danger">{historyError}</p>}
      {vnpay && history.length > 0 && <details className="border-t border-line pt-3 text-sm">
        <summary className="cursor-pointer font-semibold">Lịch sử thanh toán VNPAY</summary>
        <ol className="divide-y">{history.map(item => <li key={item.txnRef + item.event} className="space-y-1 py-3 text-sm">
          <p><b>{item.responseCode === '24' ? 'Đã hủy trên VNPAY' : {
            created: 'Đã mở phiên thanh toán', pending: 'Chờ thanh toán', paid: 'Đã thanh toán', failed: 'Thanh toán thất bại',
          }[item.event]}</b> · {vnd(item.amount)}</p>
          <p>{item.bankCode === 'VNPAYQR' ? 'VNPAY-QR' : 'Thẻ nội địa'}{item.occurredAt && ' · ' + new Date(item.occurredAt).toLocaleString('vi-VN')}</p>
          <p className="break-all">Mã tham chiếu {item.txnRef}</p>
          {item.transactionNo && item.transactionNo !== '0' && <p>Mã giao dịch {item.transactionNo}</p>}
        </li>)}</ol>
      </details>}
    </section>
  )
}
