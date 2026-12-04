import { env } from '../config/env.js'
import { fail } from '../utils/http.js'
import { momoReady } from './momo.js'
import { vnpayReady } from './vnpay.js'

const optionByMethod = { BANK_TRANSFER: 'bank', MOMO: 'momo', VNPAY: 'vnpay', DEMO_QR: 'demoQr' }
export const isTransfer = method => Object.hasOwn(optionByMethod, method)
export const transferAvailable = method => availableTransfers()[optionByMethod[method]]
const httpUrl = value => URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol)

export function availableTransfers() {
  const { name, account, holder } = env.bank
  return {
    bank: Boolean(name && account && holder && name.length <= 160 && account.length <= 64 && holder.length <= 160),
    momo: momoReady(),
    vnpay: vnpayReady(),
    demoQr: env.demoQr.enabled && httpUrl(env.demoQr.shopUrl),
  }
}

export async function addTransfer(conn, id, method, checkoutId) {
  const bank = method === 'BANK_TRANSFER' ? env.bank : {}
  await conn.query('INSERT INTO order_transfers (order_id, checkout_id, bank_name, bank_account, bank_holder) VALUES (?, ?, ?, ?, ?)',
    [id, checkoutId, bank.name ?? null, bank.account ?? null, bank.holder ?? null])
}

export async function readTransfers(conn, ids) {
  if (!ids.length) return []
  const [rows] = await conn.query(`SELECT t.*, p.status, p.transaction_ref, p.amount, p.method
    FROM order_transfers t JOIN payments p ON p.order_id = t.order_id
    WHERE t.order_id IN (?) AND p.method IN (?)`, [ids, Object.keys(optionByMethod)])
  return rows
}

// Người gọi giữ khóa orders cho tới khi hoàn tất mọi thay đổi thanh toán.
export async function lockTransfer(conn, id, userId) {
  const [[order]] = await conn.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [id])
  if (!order || (userId !== undefined && order.user_id !== userId)) throw fail(404, 'Không tìm thấy đơn hàng.')
  if (!isTransfer(order.payment_method)) throw fail(409, 'Đơn hàng không dùng phương thức chuyển khoản.')
  const [payment] = await readTransfers(conn, [id])
  if (!payment || payment.method !== order.payment_method || payment.amount !== order.total_amount) {
    throw fail(409, 'Dữ liệu thanh toán không khớp với đơn hàng.')
  }
  return { order, payment }
}

export function canCancelTransfer(payment) {
  return payment?.status === 'failed' || (payment?.status === 'pending' && !payment.pay_url)
}

export function transferInfo(p) {
  return {
    status: p.status, reference: p.transaction_ref, canCancel: canCancelTransfer(p),
    started: Boolean(p.momo_id || p.pay_url),
    ...(p.method === 'VNPAY' && p.status === 'pending' && p.pay_url
      ? { bankCode: new URL(p.pay_url).searchParams.get('vnp_BankCode') } : {}),
    ...(p.method === 'BANK_TRANSFER' ? { bank: { name: p.bank_name, account: p.bank_account, holder: p.bank_holder } } : {}),
  }
}
