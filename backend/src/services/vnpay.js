import { createHmac, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'
import { fail, orderCode } from '../utils/http.js'

const sandboxUrls = new Set([
  'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
  'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
])

export function vnpayReady(config = env.vnpay) {
  return sandboxUrls.has(config.payUrl) && /^[a-z0-9]{8}$/i.test(config.tmnCode ?? '') &&
    Boolean(config.hashSecret) && URL.canParse(config.returnUrl) &&
    ['http:', 'https:'].includes(new URL(config.returnUrl).protocol)
}
const encode = value => encodeURIComponent(value).replace(/%20/g, '+')
const canonical = fields => Object.keys(fields).sort().map(key => encode(key) + '=' + encode(fields[key])).join('&')
const checksum = (fields, secret) => createHmac('sha512', secret).update(canonical(fields)).digest('hex')
const vnDate = ms => new Date(ms + 7 * 3600000).toISOString().slice(0, 19).replace(/[-:T]/g, '')

export function paymentUrl(order, ref, bank, ip, now = Date.now(), config = env.vnpay) {
  if (!vnpayReady(config)) throw fail(409, 'Cấu hình VNPAY Sandbox chưa hợp lệ.')
  const amount = order.total_amount * 100
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999999) {
    throw fail(400, 'Số tiền của đơn nằm ngoài phạm vi VNPAY hỗ trợ.')
  }
  const fields = {
    vnp_Version: '2.1.0', vnp_Command: 'pay', vnp_TmnCode: config.tmnCode,
    vnp_Amount: String(amount), vnp_CurrCode: 'VND', vnp_BankCode: bank,
    vnp_TxnRef: ref, vnp_OrderInfo: 'Thanh toan don ' + orderCode(order.id), vnp_OrderType: 'other',
    vnp_Locale: 'vn', vnp_ReturnUrl: config.returnUrl, vnp_CreateDate: vnDate(now),
    vnp_ExpireDate: vnDate(now + 15 * 60000), vnp_IpAddr: ip === '::1' ? '127.0.0.1' : ip.replace(/^::ffff:/, ''),
  }
  return config.payUrl + '?' + canonical(fields) + '&vnp_SecureHash=' + checksum(fields, config.hashSecret)
}

export function verifiedCallback(url, config = env.vnpay) {
  if (!config.hashSecret || !config.tmnCode) return null
  const fields = Object.create(null)
  for (const [key, value] of new URL(url, 'http://localhost').searchParams) {
    if (!key.startsWith('vnp_')) continue
    if (Object.hasOwn(fields, key)) return null
    fields[key] = value
  }
  const signature = fields.vnp_SecureHash
  delete fields.vnp_SecureHash
  delete fields.vnp_SecureHashType
  if (!/^[a-f0-9]{128}$/i.test(signature) || fields.vnp_TmnCode !== config.tmnCode) return null
  return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(checksum(fields, config.hashSecret), 'hex')) ? fields : null
}

export const validResult = fields => /^[A-Za-z0-9]{1,100}$/.test(fields.vnp_TxnRef ?? '') &&
  /^\d{1,12}$/.test(fields.vnp_Amount ?? '') && /^\d{2}$/.test(fields.vnp_ResponseCode ?? '') &&
  /^\d{2}$/.test(fields.vnp_TransactionStatus ?? '') && /^\d{1,15}$/.test(fields.vnp_TransactionNo ?? '')

export function gatewayOutcome(fields) {
  if (fields.vnp_TransactionStatus === '00') {
    return fields.vnp_ResponseCode === '00' && Number(fields.vnp_TransactionNo) > 0 ? 'paid' : 'pending'
  }
  if (fields.vnp_TransactionStatus === '02' && fields.vnp_ResponseCode !== '00') return 'failed'
  // Chưa hoàn tất hoặc trạng thái cần đối soát. Không mở lượt thanh toán thứ hai.
  return 'pending'
}
