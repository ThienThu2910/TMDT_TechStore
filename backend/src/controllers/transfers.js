import { randomUUID } from 'node:crypto'
import pool from '../config/db.js'
import { fail, int, ok, str } from '../utils/http.js'
import { serializeOrders, withTransaction } from '../services/orders.js'
import { availableTransfers, lockTransfer } from '../services/transfers.js'
import { createMomoLink, paymentOutcome, queryMomo, verifyNotification } from '../services/momo.js'

const orderId = req => int(req.params.id, 'Mã đơn hàng', { min: 1 })

function assertPayable(order, payment) {
  if (payment.method !== 'MOMO' || order.status !== 'pending' || !['pending', 'failed'].includes(payment.status)) {
    throw fail(409, 'Đơn hàng không còn chờ thanh toán MoMo.')
  }
}

export async function startMomo(req, res) {
  if (!availableTransfers().momo) throw fail(409, 'Cửa hàng chưa cấu hình MoMo Sandbox.')
  const id = orderId(req)
  // Lưu mã trước khi gọi MoMo. Khi mất mạng, gửi lại đúng mã đã lưu.
  const attempt = await withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id, req.user.id)
    assertPayable(order, payment)
    if (payment.status === 'pending' && payment.momo_id) return payment
    const momoId = randomUUID()
    await conn.query('UPDATE order_transfers SET momo_id = ?, pay_url = NULL WHERE order_id = ?', [momoId, id])
    await conn.query("UPDATE payments SET status = 'pending' WHERE order_id = ?", [id])
    return { momo_id: momoId, amount: payment.amount }
  })
  if (attempt.pay_url) return ok(res, { payUrl: attempt.pay_url })
  const result = await createMomoLink(id, attempt.momo_id, attempt.amount)
  // Khóa lại trước khi cấp URL vì khách có thể đã hủy đơn trong lúc chờ MoMo.
  const payUrl = await withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id, req.user.id)
    assertPayable(order, payment)
    if (payment.status !== 'pending' || payment.momo_id !== attempt.momo_id) throw fail(409, 'Phiên thanh toán đã kết thúc.')
    if (payment.pay_url) return payment.pay_url
    if (result.resultCode !== 0) throw fail(409, 'MoMo chưa cấp liên kết thanh toán (mã ' + result.resultCode + '). Bạn có thể kiểm tra lại hoặc hủy đơn.')
    await conn.query('UPDATE order_transfers SET pay_url = ? WHERE order_id = ?', [result.payUrl, id])
    return result.payUrl
  })
  return ok(res, { payUrl })
}

async function applyMomoResult(id, result, userId) {
  return withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id, userId)
    if (payment.method !== 'MOMO' || payment.momo_id !== result.orderId || Number(result.amount) !== payment.amount) {
      throw fail(409, 'Mã giao dịch hoặc số tiền MoMo không khớp với đơn hàng.')
    }
    const status = paymentOutcome(result.resultCode)
    if (status === 'pending' || status === 'failed' && payment.status !== 'pending') return
    if (status === 'paid' && !/^[1-9]\d*$/.test(String(result.transId))) throw fail(400, 'Thiếu mã giao dịch thành công của MoMo.')
    if (payment.status === 'paid' && payment.transaction_ref === String(result.transId)) return
    if (order.status === 'cancelled' || payment.status !== 'pending') throw fail(409, 'Kết quả MoMo khác với giao dịch đã ghi nhận.')
    await conn.query(`UPDATE payments SET status = ?, transaction_ref = ?, paid_at = IF(? = 'paid', NOW(), NULL)
      WHERE order_id = ? AND method = 'MOMO'`, [status, status === 'paid' ? String(result.transId) : null, status, id])
  })
}

export async function momoIpn(req, res) {
  const body = req.body
  if (!verifyNotification(body)) throw fail(400, 'Chữ ký MoMo không hợp lệ.')
  if (!/^(0|[1-9]\d*)$/.test(String(body.resultCode))) throw fail(400, 'Mã kết quả MoMo không hợp lệ.')
  const [[attempt]] = await pool.query('SELECT order_id FROM order_transfers WHERE momo_id = ?', [body.orderId])
  if (!attempt) throw fail(404, 'Không tìm thấy phiên thanh toán.')
  await applyMomoResult(attempt.order_id, { ...body, resultCode: Number(body.resultCode) })
  return res.status(204).end()
}

export async function checkMomo(req, res) {
  const id = orderId(req)
  const { payment } = await withTransaction(conn => lockTransfer(conn, id, req.user.id))
  if (payment.method !== 'MOMO') throw fail(409, 'Đơn hàng không sử dụng MoMo.')
  if (payment.status === 'pending' && payment.momo_id) {
    const result = await queryMomo(payment.momo_id)
    if (paymentOutcome(result.resultCode) !== 'pending') await applyMomoResult(id, result, req.user.id)
    else if (![1000, 7000, 7002, 9000].includes(result.resultCode)) {
      throw fail(409, 'Chưa tra cứu được giao dịch trên MoMo (mã ' + result.resultCode + ').')
    }
  }
  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [id, req.user.id])
  return ok(res, (await serializeOrders(orders))[0])
}

export async function confirmBank(req, res) {
  const id = orderId(req)
  const receipt = str(req.body.reference, 'Mã giao dịch trên sao kê', { max: 120 })
  await withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id)
    if (payment.method !== 'BANK_TRANSFER') throw fail(409, 'Chỉ đối soát thủ công cho chuyển khoản ngân hàng.')
    if (payment.status === 'paid' && payment.bank_receipt === receipt) return
    if (order.status !== 'pending' || payment.status !== 'pending') throw fail(409, 'Đơn không còn chờ đối soát.')
    try {
      await conn.query('UPDATE order_transfers SET bank_receipt = ? WHERE order_id = ?', [receipt, id])
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw fail(409, 'Mã giao dịch này đã ghi nhận cho đơn khác.')
      throw error
    }
    await conn.query("UPDATE payments SET status = 'paid', transaction_ref = ?, paid_at = NOW() WHERE order_id = ?", [receipt, id])
    await conn.query("INSERT INTO order_status_history (order_id, status, note, changed_by) VALUES (?, 'pending', 'Đã đối soát chuyển khoản ngân hàng', ?)", [id, req.user.id])
  })
  const [orders] = await pool.query('SELECT o.*, u.name AS account_name, u.email AS account_email FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?', [id])
  return ok(res, (await serializeOrders(orders))[0])
}
