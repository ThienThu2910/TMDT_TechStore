import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, Cpu, Truck, ShieldCheck, CreditCard, Headphones, Star, Zap, GripVertical, SquarePen } from 'lucide-react'
import { discountPct, shortName, vnd, type LatestReview, type Product } from '../data'
import { EmptyState, ProductCard } from '../components'
import { Link } from '../nav'
import { api } from '../api'
import { CountUp, Magnetic, Reveal, canHover, onSpot, useCountdown } from '../hooks'
import { useStore } from '../store'
import { ProductDrawer } from './AdminSections'
import ProductImage from '../ProductImage'
import { storeConfig } from '../siteConfig'

const trust = [
  { i: Truck, t: 'Miễn phí vận chuyển', d: 'Đơn từ 5.000.000đ' },
  { i: ShieldCheck, t: 'Bảo hành chính hãng', d: '12 tháng toàn quốc' },
  { i: CreditCard, t: 'Thanh toán COD', d: 'Nhận hàng rồi trả tiền' },
  { i: Headphones, t: `Hotline ${storeConfig.phone}`, d: 'Hỗ trợ mỗi ngày' },
]

/* =========================================================================
   HERO. "Sân khấu sản phẩm": 3 sản phẩm luân phiên, mọi chip thông tin lấy từ dữ liệu thật của sản phẩm đang hiển thị
   (trước đây chip "Pin 28 giờ" được gắn cứng nên sai khi đổi sang điện thoại / máy tính bảng).
   Tự chuyển bằng chính animation CSS của thanh tiến độ (onAnimationEnd) => không cần setInterval,
   tạm dừng khi rê chuột/focus, và tự tắt khi người dùng bật "giảm chuyển động".
   ========================================================================= */
const DUR = 6500
const tints = [['rgba(91,140,255,.55)', 'rgba(139,92,246,.45)'], ['rgba(255,106,61,.5)', 'rgba(139,92,246,.4)'], ['rgba(61,220,151,.4)', 'rgba(91,140,255,.45)']]

function InlineProductEditor({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { categories, brands, refreshCatalog, toast } = useStore()
  if (!product) return null
  const editorCategories = categories
    .filter((category) => typeof category.id === 'number')
    .map((category) => ({ ...category, id: category.id as number }))
  return <ProductDrawer product={product} cats={editorCategories} brands={brands} onClose={onClose} onSaved={() => {
    onClose()
    toast('Đã cập nhật sản phẩm.')
    refreshCatalog().catch(() => toast('Không tải lại được danh mục sản phẩm.', 'err'))
  }} />
}

function Hero({ slides, total, rating }: { slides: Product[]; total: number; rating: number }) {
  const { user } = useStore()
  const SLIDES = slides
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cur = SLIDES[i % SLIDES.length]
  const d = discountPct(cur)
  const spec = cur.specs[0] ?? ['Thương hiệu', cur.brand]
  const move = (e: React.MouseEvent) => {
    if (!canHover() || !stage.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    stage.current.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`
  }
  const leave = () => { setPaused(false); if (stage.current) stage.current.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)' }
  return (
    <section className="container-x relative grid items-center gap-5 py-6 sm:gap-8 md:grid-cols-[1.05fr_1fr] md:py-10 lg:gap-14 lg:py-14">
      <div className="min-w-0">
        <span className="glass num inline-flex items-center gap-2 !rounded-full px-4 py-1.5 text-xs text-ink-2"><span className="pulse-dot h-2 w-2 rounded-full bg-lime" />Hàng mới về tuần này</span>
        <h1 className="display mt-4 max-w-[15ch] text-[clamp(2.25rem,7vw,4.75rem)] leading-[1.02] md:mt-5">
          Công nghệ bạn <span className="text-grad">khao khát</span>, <span className="text-outline">giao tận tay.</span>
        </h1>
        <p className="mt-3 max-w-xl md:mt-5 text-base text-ink-2 sm:text-lg">Khám phá thiết bị công nghệ chính hãng, ưu đãi phù hợp cho mọi nhu cầu. Thanh toán khi nhận hàng, đổi trả trong 30 ngày.</p>
        <div className="mt-5 flex flex-wrap gap-2 md:mt-7">
          <Magnetic><Link to="/products" className="btn btn-primary btn-lg">Mua ngay <ArrowRight size={18} /></Link></Magnetic>
          <Link to="/products?sale=1" className="btn btn-secondary btn-lg">Xem săn deal</Link>
        </div>
        <dl className="mt-5 grid auto-cols-fr grid-flow-col gap-2 border-t border-line pt-3 md:mt-7">
          {[[<CountUp to={total} />, 'sản phẩm chính hãng'], ...(rating > 0 ? [[<><CountUp to={rating} decimals={1} /><Star size={16} className="ml-1 inline fill-warn text-warn" /></>, 'đánh giá trung bình']] : []), [<CountUp to={30} />, 'ngày đổi trả']].map(([n, l], k) => (
            <div key={k}><dt className="font-display text-xl font-bold sm:text-2xl">{n}</dt><dd className="text-sm text-ink-3">{l as string}</dd></div>
          ))}
        </dl>
      </div>

      <div className="relative min-w-0" onMouseMove={move} onMouseEnter={() => setPaused(true)} onMouseLeave={leave} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        {SLIDES.map((_, n) => (
          <div key={n} aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-1000" style={{ opacity: n === i ? 0.9 : 0, background: `radial-gradient(closest-side at 38% 38%, ${tints[n % 3][0]}, transparent), radial-gradient(closest-side at 64% 64%, ${tints[n % 3][1]}, transparent)` }} />
        ))}
        <div ref={stage} className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-transform duration-200 sm:rounded-3xl">
          <Link to={`/product/${cur.id}`} className="group block" aria-label={`${cur.name}, xem chi tiết`}>
            <div className="relative aspect-[3/2] overflow-hidden bg-white md:aspect-[4/3]">
              {SLIDES.map((p, n) => (
                <div key={p.id} className="hero-slide absolute inset-0" data-on={n === i} aria-hidden={n !== i}>
                  <ProductImage src={p.images[n === 0 ? 1 : 0] ?? p.images[0]} alt={n === i ? p.name : ''} width={800} height={600} fetchPriority={n === 0 ? 'high' : 'low'} className="h-full w-full p-[clamp(0.75rem,2vw,1.75rem)]" />
                </div>
              ))}
              {(d > 0 || cur.isNew) && <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-black">{d > 0 ? `−${d}%` : 'MỚI'}</span>}
            </div>
            <div className="grid gap-1.5 p-3.5 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-display">
                <span className="text-lg font-bold leading-tight group-hover:text-brand-600">{cur.name}</span>
                <span className="num whitespace-nowrap font-bold text-brand-600">{vnd(cur.price)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2 sm:text-sm">
                <span className="inline-flex items-center gap-1.5"><Cpu size={15} />{spec[0]} {spec[1]}</span>
                <span className="inline-flex items-center gap-1.5"><Zap size={15} />Giao 2h</span>
              </div>
            </div>
          </Link>
          {user?.role === 'admin' && <button type="button" onClick={() => setEditingProduct(cur)} className="absolute right-2 top-2 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-surface px-3 text-xs font-semibold"><SquarePen size={14} />Sửa sản phẩm banner</button>}
        </div>
        <div className="relative mt-2 grid auto-cols-fr grid-flow-col gap-2 sm:gap-3" role="tablist" aria-label="Sản phẩm nổi bật">
          {SLIDES.map((p, n) => (
            <button key={p.id} role="tab" aria-label={p.name} aria-selected={n === i} onClick={() => setI(n)} className={`group min-h-11 min-w-0 py-2 text-left transition-opacity ${n === i ? 'opacity-100' : 'opacity-55 hover:opacity-100'}`}>
              <span className="relative block h-0.5 overflow-hidden rounded-full bg-line">
                {n === i && <span key={i} className="hero-fill absolute inset-0 rounded-full" style={{ background: 'var(--grad-brand)', ['--dur' as string]: `${DUR}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                  onAnimationEnd={(e) => { if (e.animationName === 'heroFill') setI((x) => (x + 1) % SLIDES.length) }} />}
              </span>
              <span className="mt-1.5 block truncate text-sm font-semibold">{shortName(p.name)}</span>
            </button>
          ))}
        </div>
      </div>
      <InlineProductEditor product={editingProduct} onClose={() => setEditingProduct(null)} />
    </section>
  )
}

function TrustStrip() {
  return (
    <section className="container-x">
      <ul className="grid grid-cols-2 divide-line border-y border-line lg:grid-cols-4 lg:divide-x">
        {trust.map((t, i) => (
          <li key={t.t} className={`flex items-center gap-2 px-2 py-3 sm:gap-3 sm:py-4 lg:px-6 ${i % 2 === 1 ? 'border-l border-line lg:border-l-0' : ''} ${i > 1 ? 'border-t border-line lg:border-t-0' : ''}`}>
            <t.i size={26} strokeWidth={1.5} className="shrink-0 text-brand-600" />
            <div><div className="text-sm font-semibold">{t.t}</div><div className="text-xs text-ink-3">{t.d}</div></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

const bentoLayout = ['lg:col-span-2 lg:row-span-2', '', '', 'lg:col-span-2']

function Bento() {
  const time = useCountdown()
  const { products, categories } = useStore()
  const maxOff = Math.max(0, ...products.map(discountPct))
  const onSale = products.filter((p) => p.originalPrice).length
  return (
    <section className="container-x section-gap">
      <Reveal><h2 className="h-section">Mua theo <span className="text-outline">danh mục</span></h2></Reveal>
      <div className="bento-grid mt-5 grid grid-cols-2 sm:grid-cols-3 lg:mt-8 lg:grid-cols-4">
        {categories.map((c, i) => {
          const slug = c.slug
          const inCat = products.filter((p) => p.category === slug)
          const n = inCat.length
          const cover = inCat[0] ? (inCat[0].images[1] ?? inCat[0].images[0]) : ''
          const big = i === 0
          return (
            <Reveal key={slug} delay={i * 80} className={`min-w-0 ${bentoLayout[i] ?? ''}`}>
              <Link to={`/products?cat=${slug}`} onMouseMove={onSpot} className="spot group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl border border-line bg-surface-2">
                <ProductImage src={cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full opacity-80 transition-opacity duration-700 group-hover:opacity-100" />
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 to-transparent" />
                <span className="absolute right-4 top-4 grid h-10 w-10 -translate-x-2 translate-y-2 place-items-center rounded-full bg-white/90 text-black opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={18} /></span>
                <div className="relative z-[3] p-3 text-white sm:p-4 lg:p-5">
                  <div className="num text-xs text-white/90">{n} sản phẩm</div>
                  <div className={`break-words font-display text-lg font-bold leading-tight tracking-tight sm:text-xl ${big ? 'lg:text-4xl' : 'lg:text-2xl'}`}>{c.name}</div>
                </div>
              </Link>
            </Reveal>
          )
        })}
        <Reveal delay={240} className="min-w-0 lg:col-span-3">
          <Link to="/products?sale=1" className="flex h-full flex-col justify-between gap-1 rounded-2xl bg-linear-to-br from-[#9c3650] to-[#62359b] p-3 text-white sm:rounded-3xl sm:p-4 lg:flex-row lg:items-end lg:p-5">
            <div>
              <span className="text-xs font-semibold">Săn deal hôm nay</span>
              <div className="font-display text-lg font-bold leading-tight sm:text-xl lg:text-3xl">{maxOff > 0 ? `Giảm đến ${maxOff}%` : 'Ưu đãi mỗi ngày'}</div>
              {onSale > 0 && <span className="text-xs text-white/85 sm:text-sm">{onSale} sản phẩm giảm giá</span>}
            </div>
            <div className="w-fit rounded-lg bg-black/25 px-2 py-1 lg:px-3 lg:py-2"><span className="sr-only">Kết thúc sau </span><span className="num text-sm font-bold lg:text-2xl">{time}</span></div>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

function Featured() {
  const { products } = useStore()
  return (
    <section className="container-x section-gap">
      <div className="flex items-end justify-between gap-4">
        <Reveal><h2 className="h-section">Sản phẩm <span className="text-grad">nổi bật</span></h2></Reveal>
        <Link to="/products" className="group relative shrink-0 pb-1 text-sm font-semibold">Xem tất cả →<span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-ink transition-transform duration-300 group-hover:scale-x-100" /></Link>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 lg:mt-8 lg:grid-cols-4">
        {products.slice(0, 4).map((p, i) => <Reveal key={p.id} delay={i * 80} className="min-w-0"><ProductCard p={p} /></Reveal>)}
      </div>
    </section>
  )
}

function Brands() {
  const { brands } = useStore()
  const row = (k: number) => <div className="marquee__track" aria-hidden={k > 0}>{brands.concat(brands).map((b, i) => <span key={i} className="font-display text-4xl font-bold tracking-tight text-ink-3 transition-colors hover:text-ink sm:text-5xl">{b}</span>)}</div>
  return (
    <section className="section-gap" aria-label="Thương hiệu">
      <div className="eyebrow mb-8 text-center">Thương hiệu đồng hành</div>
      <div className="marquee">{row(0)}{row(1)}</div>
    </section>
  )
}

function Compare() {
  const { user, products } = useStore()
  const [leftId, setLeftId] = useState<number>()
  const [rightId, setRightId] = useState<number>()
  const [pos, setPos] = useState(50)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const set = (x: number) => { const r = box.current!.getBoundingClientRect(); setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100))) }
  const a = products.find(p => p.id === leftId) ?? products[0]
  const others = products.filter(p => p.id !== a.id)
  const b = others.find(p => p.id === rightId) ?? others.find(p => p.category === a.category) ?? others[0]
  const spec = (p: Product, k: string) => p.specs.find((s) => s[0] === k)?.[1] ?? '—'
  const keys = [...new Set([...a.specs, ...b.specs].map(([key]) => key))]
  const rows = [...keys.map((k) => [k, spec(a, k), spec(b, k)]), ['Giá', vnd(a.price), vnd(b.price)]]
  return (
    <>
      <section className="container-x section-gap">
        <Reveal><h2 className="h-section max-w-2xl">So sánh <span className="text-outline">nhanh</span></h2></Reveal>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[a, b].map((product, side) => (
            <label key={side} className="grid min-w-0 gap-1.5 text-sm font-semibold">
              {side === 0 ? 'Sản phẩm bên trái' : 'Sản phẩm bên phải'}
              <select className="input" value={product.id} onChange={event => {
                const id = Number(event.target.value)
                if (id === (side === 0 ? b.id : a.id)) {
                  setLeftId(b.id)
                  setRightId(a.id)
                } else {
                  setLeftId(side === 0 ? id : a.id)
                  setRightId(side === 1 ? id : b.id)
                }
                setPos(50)
              }}>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          ))}
        </div>
        <div className="mt-5 grid items-center gap-5 md:grid-cols-[1.1fr_1fr] lg:mt-8">
        <div className="card overflow-hidden">
          <div ref={box} className="compare-stage"
            onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX) }}
            onPointerMove={(e) => drag.current && set(e.clientX)}
            onLostPointerCapture={() => { drag.current = false }}>
            {[a, b].map((product, i) => (
              <div key={product.id} className="compare-photo" style={{ width: `${i === 0 ? pos : 100 - pos}%` }}>
                <ProductImage src={product.images[0]} alt={product.name} draggable={false} />
              </div>
            ))}
            <div className="compare-divider" style={{ left: `${pos}%` }}><span><GripVertical size={18} /></span></div>
            <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Kéo để so sánh ảnh hai sản phẩm" className="sr-only" />
          </div>
          <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
            {[a, b].map(product => (
              <div key={product.id} className="flex min-w-0 items-center justify-between gap-2 p-3 sm:p-4">
                <div><p className="text-xs font-semibold text-ink-3">{product.brand}</p><p className="mt-1 text-sm font-bold">{product.name}</p></div>
                {user?.role === 'admin' && <button type="button" aria-label={`Sửa ${product.name}`} onClick={() => setEditingProduct(product)} className="grid size-8 shrink-0 place-items-center rounded-full bg-subtle hover:text-brand-600"><SquarePen size={14} /></button>}
              </div>
            ))}
          </div>
        </div>
        <div className="card overflow-hidden">
          <table className="compare-table w-full table-fixed text-sm">
            <thead><tr className="border-b border-line text-left text-ink-3"><th className="p-4 font-medium">Thông số</th><th className="p-4 font-semibold text-ink">{a.name}</th><th className="p-4 font-semibold text-ink">{b.name}</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map(([k, x, y]) => <tr key={k}><td className="p-4 text-ink-3">{k}</td><td className="num p-4">{x}</td><td className="num p-4">{y}</td></tr>)}
            </tbody>
          </table>
          <div className="flex gap-2 p-4"><Link to={`/product/${a.id}`} className="btn btn-secondary btn-sm min-w-0 flex-1"><span className="truncate">Xem {a.brand}</span></Link><Link to={`/product/${b.id}`} className="btn btn-secondary btn-sm min-w-0 flex-1"><span className="truncate">Xem {b.brand}</span></Link></div>
        </div>
        </div>
      </section>
      <InlineProductEditor product={editingProduct} onClose={() => setEditingProduct(null)} />
    </>
  )
}

function Reviews({ items }: { items: LatestReview[] }) {
  if (items.length < 2) return null
  const half = Math.ceil(items.length / 2)
  const col = (list: LatestReview[], rev: boolean) => (
    <div className="vwrap h-60 sm:h-[360px] lg:h-[460px] overflow-hidden" style={{ maskImage: 'linear-gradient(180deg, transparent, #000 15%, #000 85%, transparent)' }}>
      <div className={`vmarquee ${rev ? 'rev' : ''}`}>
        {[...list, ...list].map((r, i) => (
          <figure key={i} className="glass !rounded-[22px] p-5" aria-hidden={i >= list.length}>
            <div className="flex gap-0.5" aria-label={`${r.rating} trên 5 sao`}>{Array.from({ length: 5 }).map((_, s) => <Star key={s} size={14} className={s < r.rating ? 'fill-warn text-warn' : 'text-ink-3'} />)}</div>
            <blockquote className="mt-3 text-sm text-ink">{r.comment}</blockquote>
            <figcaption className="mt-3 text-xs text-ink-3"><b className="text-ink-2">{r.customer}</b> · {r.product}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
  return (
    <section className="container-x section-gap grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
      <Reveal><h2 className="h-section">Khách hàng<br /><span className="text-grad">nói gì</span></h2><p className="mt-4 text-ink-2">Đánh giá thật từ những khách đã nhận hàng tại AltF4Tech.</p></Reveal>
      <div className="grid gap-4 sm:grid-cols-2">{col(items.slice(0, half), false)}{col(items.slice(half), true)}</div>
    </section>
  )
}

function Newsletter() {
  const { toast } = useStore()
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Email không hợp lệ.')
    setErr(''); setBusy(true)
    try { await api.subscribe(email.trim()); setEmail(''); toast('Cảm ơn bạn đã đăng ký nhận ưu đãi.') } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }
  return (
    <section className="container-x section-gap">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl p-5 text-white sm:p-9 lg:p-14" style={{ background: 'var(--grad-brand)' }}>
          <h2 className="h-section max-w-2xl !text-white">Nhận ưu đãi trước mọi người.</h2>
          <p className="mt-4 max-w-lg text-white/85">Đăng ký email để biết sớm hàng mới về và chương trình săn deal.</p>
          <form onSubmit={submit} noValidate className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="flex-1"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email của bạn" aria-label="Email nhận ưu đãi" aria-invalid={!!err} className="h-14 w-full rounded-full border border-white/30 bg-black/25 px-6 text-white outline-none backdrop-blur placeholder:text-white/60 focus:border-white" />{err && <p className="mt-1 pl-4 text-xs text-white">{err}</p>}</div>
            <button className="btn btn-lg h-14 bg-white text-black" disabled={busy}>Đăng ký</button>
          </form>
        </div>
      </Reveal>
    </section>
  )
}

export default function Home() {
  const { products, latestReviews } = useStore()
  const [ready, setReady] = useState(false)
  useEffect(() => { setReady(true) }, [])
  if (!products.length) {
    return <div className="container-x py-16"><EmptyState icon={<Cpu size={30} />} title="Cửa hàng chưa có sản phẩm nào." action={<Link to="/account" className="btn btn-primary">Đăng nhập quản trị để thêm sản phẩm</Link>} /></div>
  }
  const rated = products.filter((p) => p.reviews > 0)
  const rating = rated.length ? rated.reduce((s, p) => s + p.rating * p.reviews, 0) / rated.reduce((s, p) => s + p.reviews, 0) : 0
  const more = products.slice(4, 8)
  return (
    <div data-ready={ready}>
      <Hero slides={products.slice(0, 3)} total={products.length} rating={Math.round(rating * 10) / 10} />
      <TrustStrip />
      <Bento />
      <Featured />
      <Brands />
      {products.length >= 2 && <Compare />}
      <section className="container-x section-gap">
        <Reveal><h2 className="h-section">Mới &amp; được <span className="text-outline">yêu thích</span></h2></Reveal>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 lg:mt-8 lg:grid-cols-4">
          {(more.length ? more : products.slice(0, 4)).map((p, i) => <Reveal key={p.id} delay={i * 80} className="min-w-0"><ProductCard p={p} /></Reveal>)}
        </div>
      </section>
      <Reviews items={latestReviews} />
      <Newsletter />
    </div>
  )
}
