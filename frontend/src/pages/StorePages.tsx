import { ArrowRight, ArrowUpRight, Banknote, CreditCard, ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { Breadcrumb } from '../components'
import { Link } from '../nav'
import { embeddedGoogleFormUrl, storeConfig } from '../siteConfig'
import Checkout from './Checkout'
import { useStore } from '../store'

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="mb-7 max-w-3xl sm:mb-10">
      <p className="eyebrow text-brand-600">{eyebrow}</p>
      <h1 className="mt-2 text-[clamp(1.875rem,5vw,3rem)] font-bold leading-tight">{title}</h1>
      <p className="mt-3 text-ink-2">{description}</p>
    </header>
  )
}

export function OrderFormPage() {
  const formUrl = storeConfig.orderFormUrl
  if (!formUrl) return <Checkout />

  return (
    <div className="container-x pb-12">
      <Breadcrumb items={[{ label: 'Đặt hàng' }]} />
      <PageHeading eyebrow="ĐẶT HÀNG" title="Gửi yêu cầu đặt hàng" description="Điền biểu mẫu để cửa hàng tiếp nhận sản phẩm, số lượng và thông tin giao hàng của bạn." />
      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card" aria-label="Biểu mẫu đặt hàng">
        <div className="flex justify-end border-b border-line p-4 sm:px-6">
          <a href={formUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={15} />Mở biểu mẫu trong tab mới</a>
        </div>
        <iframe title="Google Form đặt hàng AltF4Tech" src={embeddedGoogleFormUrl(formUrl)} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="h-[75dvh] min-h-72 w-full md:min-h-[32rem] border-0 bg-white" />
      </section>
    </div>
  )
}

export function PaymentPage() {
  const { transfers } = useStore()
  return (
    <div className="container-x pb-12">
      <Breadcrumb items={[{ label: 'Thanh toán' }]} />
      <PageHeading eyebrow="THANH TOÁN" title="Chọn cách thanh toán phù hợp" description="Chọn phương thức tại bước đặt hàng. Bạn có thể theo dõi thanh toán trong chi tiết đơn." />
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="card flex flex-col p-5 sm:p-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ok/10 text-ok"><Banknote size={21} /></span>
          <h2 className="mt-4 text-lg font-bold">Thanh toán khi nhận hàng</h2>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">Nhận và kiểm tra đơn hàng trước khi thanh toán cho đơn vị giao hàng.</p>
          <Link to="/cart" className="btn btn-secondary mt-5 w-full">Tiếp tục đặt hàng <ArrowRight size={15} /></Link>
        </article>
        <article className="card flex flex-col p-5 sm:p-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600"><CreditCard size={21} /></span>
          <h2 className="mt-4 text-lg font-bold">Thanh toán VNPAY (Sandbox)</h2>
          <p className="mt-2 flex-1 text-sm text-ink-2">{transfers?.vnpay ? 'Thanh toán thử qua cổng VNPAY bằng thẻ nội địa NCB hoặc VNPAY-QR nếu được hỗ trợ.' : 'Cửa hàng chưa cấu hình phương thức này.'}</p>
          <Link to="/checkout" className="btn btn-secondary mt-5 w-full">Đến bước thanh toán <ArrowRight size={15} /></Link>
        </article>
      </div>
    </div>
  )
}

export function ContactPage() {
  const phoneHref = storeConfig.phone.replace(/[^\d+]/g, '')
  const mapQuery = encodeURIComponent(storeConfig.address)
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`

  return (
    <div className="container-x pb-12">
      <Breadcrumb items={[{ label: 'Liên hệ' }]} />
      <PageHeading eyebrow="LIÊN HỆ" title="AltF4Tech luôn sẵn sàng hỗ trợ" description="Liên hệ với cửa hàng để được tư vấn sản phẩm, tình trạng đơn hàng và chính sách hậu mãi." />
      <div className="max-w-3xl">
        <section className="card p-5 sm:p-7" aria-labelledby="contact-info-heading">
          <h2 id="contact-info-heading" className="text-lg font-bold">Thông tin cửa hàng</h2>
          <ul className="mt-5 space-y-4">
            <li className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Phone size={18} /></span><div><p className="text-xs text-ink-3">Hotline · 8:00–22:00</p><a href={`tel:${phoneHref}`} className="mt-0.5 font-semibold hover:text-brand-600">{storeConfig.phone}</a></div></li>
            <li className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Mail size={18} /></span><div><p className="text-xs text-ink-3">Email hỗ trợ</p><a href={`mailto:${storeConfig.email}`} className="mt-0.5 break-all font-semibold hover:text-brand-600">{storeConfig.email}</a></div></li>
            <li className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><MapPin size={18} /></span><div><p className="text-xs text-ink-3">Khu vực cửa hàng</p><p className="mt-0.5 font-semibold">{storeConfig.address}</p></div></li>
          </ul>
          {storeConfig.socials.length > 0 && (
            <div className="mt-6 border-t border-line pt-5">
              <h3 className="text-sm font-bold">Mạng xã hội</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {storeConfig.socials.map((social) => <li key={social.name}><a href={social.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">{social.name}<ArrowUpRight size={14} /></a></li>)}
              </ul>
            </div>
          )}
          <a href={mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 w-full">Mở vị trí trên Google Maps <ArrowUpRight size={15} /></a>
        </section>
      </div>
    </div>
  )
}

export function MapPage() {
  const mapQuery = encodeURIComponent(storeConfig.address)
  const mapEmbedUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`

  return (
    <div className="container-x pb-12">
      <Breadcrumb items={[{ label: 'Bản đồ' }]} />
      <PageHeading eyebrow="VỊ TRÍ CỬA HÀNG" title="Tìm AltF4Tech trên bản đồ" description="Xem vị trí cửa hàng tại Cà Mau hoặc mở chỉ đường trong Google Maps." />
      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card" aria-label="Bản đồ Google Maps">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><h2 className="font-bold">Trường Đại học Bình Dương - Phân hiệu Cà Mau</h2><p className="mt-1 text-sm text-ink-2">{storeConfig.address}</p></div>
          <a href={mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm shrink-0">Mở Google Maps <ArrowUpRight size={15} /></a>
        </div>
        <iframe title={`Bản đồ Google Maps: ${storeConfig.address}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[clamp(16rem,60dvh,40rem)] w-full border-0 bg-surface" />
      </section>
    </div>
  )
}
