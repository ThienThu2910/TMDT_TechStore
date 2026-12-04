import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api, type DemoQrResult, type VnpayResult } from '../api'
import { ArrowRight, Check, Clock3, CreditCard, LoaderCircle, ReceiptText, X } from 'lucide-react'
import { vnd } from '../data'

function PaymentScreen({ title, children }: { title: string; children: ReactNode }) {
  return <main className="mx-auto max-w-lg px-4 py-12">
    <section className="card space-y-4 p-6">
      <p className="text-sm font-semibold text-brand-600">TechStore</p>
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </section>
  </main>
}

export function DemoQrConfirm() {
  const { id = '' } = useParams()
  const token = useLocation().hash.slice(1)
  const [result, setResult] = useState<DemoQrResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let current = true
    setResult(null); setError('')
    api.previewDemoQr(id, token).then(data => { if (current) setResult(data) })
      .catch(e => { if (current) setError(e.message) })
    return () => { current = false }
  }, [id, token])

  async function confirm() {
    setBusy(true); setError('')
    try { setResult(await api.confirmDemoQr(id, token)) }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return <PaymentScreen title="Xác nhận đơn bằng QR">
    <p className="font-semibold text-brand-600">Mô phỏng – không chuyển tiền thật</p>
    {result && <>
      <p>Đơn <b>{result.code}</b></p><p className="text-xl font-bold">{vnd(result.amount)}</p>
      {result.status === 'simulated' ? <p role="status" className="font-semibold text-ok">Đã thanh toán (mô phỏng)</p> :
        <button className="btn btn-primary w-full" disabled={busy} onClick={confirm}>Xác nhận thanh toán mô phỏng</button>}
    </>}
    {error ? <p role="alert" className="text-danger">{error}</p> : !result && <p role="status">Đang kiểm tra mã QR…</p>}
  </PaymentScreen>
}

export function VnpayReturn() {
  const { search } = useLocation()
  const [result, setResult] = useState<VnpayResult | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      try {
        const data = await api.vnpayReturn(search)
        if (!active) return
        setResult(data); setError('')
        if (data.status === 'pending') timer = setTimeout(load, 5000)
      } catch (e) { if (active) setError((e as Error).message) }
    }
    setResult(null); setError('')
    void load()
    return () => { active = false; clearTimeout(timer) }
  }, [search])
  const confirmed = result?.status === 'paid'
  const cancelled = !confirmed && result?.cancelled
  const failed = !confirmed && (result?.status === 'failed' || result?.gateway === 'failed')
  const waiting = !result && !error
  const problem = cancelled || failed || (!result && !!error)
  const StatusIcon = confirmed ? Check : problem ? X : waiting ? LoaderCircle : Clock3
  const title = confirmed ? 'Đã thanh toán' : cancelled ? 'Giao dịch đã hủy' : failed ? 'Giao dịch chưa thành công'
    : result ? 'Đang chờ xác nhận' : error ? 'Chưa thể kiểm tra giao dịch' : 'Đang kiểm tra giao dịch'
  const gatewayLabel = result?.cancelled ? 'Đã hủy' : result && { paid: 'Thành công', failed: 'Thất bại', pending: 'Đang xử lý' }[result.gateway]
  return <main className="mx-auto w-full max-w-xl px-4 py-8 sm:py-16">
    <section aria-labelledby="receipt-title" className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-8">
        <span className="flex items-center gap-2 font-display text-lg font-bold"><CreditCard size={21} className="text-brand-600" />TechStore</span>
        <span className="rounded-full bg-subtle px-3 py-1 text-xs font-semibold text-ink-2">VNPAY Sandbox</span>
      </header>
      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <div role="status" className="text-center">
          <span className={`mx-auto grid size-14 place-items-center rounded-2xl ${confirmed ? 'bg-ok/10 text-ok' : problem ? 'bg-danger/10 text-danger' : 'bg-brand-50 text-brand-600'}`}>
            <StatusIcon aria-hidden size={27} className={waiting ? 'motion-safe:animate-spin' : ''} />
          </span>
          <h1 id="receipt-title" className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {result?.status === 'pending' && <p className="mt-2 text-sm text-ink-2">TechStore đang chờ xác nhận cuối cùng từ VNPAY.</p>}
        </div>
        {result && <>
          <div className="mt-6 rounded-2xl border border-line bg-subtle px-4 py-5 sm:px-5">
            <div className="flex items-center justify-between gap-3 text-sm text-ink-2"><span>Số tiền giao dịch</span><ReceiptText size={18} aria-hidden /></div>
            <p className="num mt-1 text-3xl font-bold tracking-tight">{vnd(result.amount)}</p>
            <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-dashed border-line pt-4 text-sm">
              <dt className="text-ink-2">Mã đơn hàng</dt><dd className="break-all text-right font-semibold">{result.code}</dd>
              <dt className="text-ink-2">Kết quả từ VNPAY</dt><dd className="text-right font-semibold">{gatewayLabel}</dd>
              {result.transactionNo && result.transactionNo !== '0' && <><dt className="text-ink-2">Mã giao dịch</dt><dd className="break-all text-right font-mono">{result.transactionNo}</dd></>}
              <dt className="text-ink-2">Mã tham chiếu</dt><dd className="break-all text-right font-mono">{result.txnRef}</dd>
            </dl>
          </div>
          <Link className="btn btn-primary mt-5 w-full" to={'/orders/' + result.id}>Xem đơn hàng <ArrowRight size={16} /></Link>
        </>}
        {error && <p role="alert" className="mt-4 break-words rounded-xl bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      </div>
    </section>
  </main>
}