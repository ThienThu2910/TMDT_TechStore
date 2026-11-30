function value(input: string | undefined, fallback = '') {
  return input?.trim() || fallback
}

function httpsUrl(input: string | undefined) {
  const raw = input?.trim()
  if (!raw) return ''
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' ? url.toString() : ''
  } catch {
    return ''
  }
}

function googleFormUrl(input: string | undefined) {
  const raw = httpsUrl(input)
  if (!raw) return ''
  try {
    const url = new URL(raw)
    return url.hostname === 'docs.google.com' && /^\/forms\/.*\/viewform\/?$/.test(url.pathname)
      ? url.toString()
      : ''
  } catch {
    return ''
  }
}

export const storeConfig = {
  orderFormUrl: googleFormUrl(import.meta.env.VITE_GOOGLE_ORDER_FORM_URL),
  phone: value(import.meta.env.VITE_STORE_PHONE, '1800 6868'),
  email: value(import.meta.env.VITE_STORE_EMAIL, 'support@techstore.vn'),
  address: value(import.meta.env.VITE_STORE_ADDRESS, 'Trường Đại học Bình Dương - Phân hiệu Cà Mau'),
  socials: [
    { name: 'Facebook', url: httpsUrl(import.meta.env.VITE_SOCIAL_FACEBOOK_URL) },
    { name: 'Instagram', url: httpsUrl(import.meta.env.VITE_SOCIAL_INSTAGRAM_URL) },
    { name: 'TikTok', url: httpsUrl(import.meta.env.VITE_SOCIAL_TIKTOK_URL) },
  ].filter((item) => item.url),
  payments: [
    { name: 'MoMo', url: httpsUrl(import.meta.env.VITE_PAYMENT_MOMO_URL), description: 'Thanh toán qua MoMo' },
    { name: 'VNPay', url: httpsUrl(import.meta.env.VITE_PAYMENT_VNPAY_URL), description: 'Thanh toán qua VNPay' },
    { name: 'PayPal', url: httpsUrl(import.meta.env.VITE_PAYMENT_PAYPAL_URL), description: 'Thanh toán qua PayPal' },
  ].filter((item) => item.url),
}

export function embeddedGoogleFormUrl(url: string) {
  const embedded = new URL(url)
  embedded.searchParams.set('embedded', 'true')
  embedded.searchParams.set('hl', 'vi')
  return embedded.toString()
}
