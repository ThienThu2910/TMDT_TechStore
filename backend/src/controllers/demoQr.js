import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'
import { withTransaction } from '../services/orders.js'
import { lockTransfer, transferAvailable } from '../services/transfers.js'
import { fail, int, ok, orderCode } from '../utils/http.js'

const digest = token => createHash('sha256').update(token).digest()
const lifetime = 5 * 60 * 1000
function demoOrderId(req, res) {
  res.set('Cache-Control', 'no-store')
  if (!transferAvailable('DEMO_QR')) throw fail(404, 'Chức năng QR mô phỏng chưa bật.')
  return int(req.params.id, 'Mã đơn hàng', { min: 1 })
}

export async function issue(req, res) {
  const id = demoOrderId(req, res)
  const result = await withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id, req.user.id)
    if (payment.method !== 'DEMO_QR' || payment.status !== 'pending' || order.status !== 'pending') {
      throw fail(409, 'Đơn này không chờ thanh toán QR mô phỏng.')
    }
    const token = randomBytes(32).toString('base64url')
    const expiresAt = Date.now() + lifetime
    await conn.query(`INSERT INTO demo_qr_tokens (order_id, token_hash, expires_at_ms) VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash), expires_at_ms = VALUES(expires_at_ms)`, [id, digest(token), expiresAt])
    const url = new URL('/demo/qr/' + id, env.demoQr.shopUrl)
    url.hash = token
    return { url: url.href, expiresAt }
  })
  return ok(res, result)
}

async function handleToken(req, res, confirm) {
  const id = demoOrderId(req, res)
  const token = req.get('X-Demo-Token') ?? ''
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw fail(404, 'Mã QR mô phỏng không hợp lệ.')
  const result = await withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id)
    const [[row]] = await conn.query('SELECT token_hash, expires_at_ms FROM demo_qr_tokens WHERE order_id = ?', [id])
    if (payment.method !== 'DEMO_QR' || !row || !timingSafeEqual(row.token_hash, digest(token))) throw fail(404, 'Mã QR mô phỏng không hợp lệ.')
    if (row.expires_at_ms <= Date.now()) throw fail(410, 'Mã QR đã hết hạn. Hãy tạo mã mới trên máy tính.')
    let status = payment.status
    if (status !== 'simulated' && (status !== 'pending' || order.status !== 'pending')) throw fail(409, 'Đơn này không còn chờ thanh toán.')
    if (confirm && status === 'pending') {
      await conn.query("UPDATE payments SET status = 'simulated' WHERE order_id = ? AND method = 'DEMO_QR' AND status = 'pending'", [id])
      status = 'simulated'
    }
    return { code: orderCode(id), amount: payment.amount, status }
  })
  return ok(res, result)
}

export const preview = (req, res) => handleToken(req, res, false)
export const confirm = (req, res) => handleToken(req, res, true)
