import { randomBytes } from 'node:crypto'
import pool from '../config/db.js'
import { fail, int, ok, orderCode } from '../utils/http.js'
import { withTransaction } from '../services/orders.js'
import { lockTransfer, transferAvailable } from '../services/transfers.js'
import { gatewayOutcome, paymentUrl, validResult, verifiedCallback } from '../services/vnpay.js'

export async function start(req, res) {
  if (!transferAvailable('VNPAY')) throw fail(409, 'Cửa hàng chưa cấu hình VNPAY Sandbox.')
  const id = int(req.params.id, 'Mã đơn hàng', { min: 1 })
  const bank = req.body?.bankCode
  if (!['VNPAYQR', 'VNBANK'].includes(bank)) throw fail(400, 'Chọn VNPAY-QR hoặc thẻ nội địa.')
  const url = await withTransaction(async conn => {
    const { order, payment } = await lockTransfer(conn, id, req.user.id)
    if (payment.method !== 'VNPAY' || order.status !== 'pending' || !['pending', 'failed'].includes(payment.status)) {
      throw fail(409, 'Đơn hàng không còn chờ thanh toán VNPAY.')
    }
    const [[active]] = await conn.query("SELECT bank_code FROM vnpay_attempts WHERE order_id = ? AND status = 'pending'", [id])
    if (active) {
      if (active.bank_code !== bank) throw fail(409, 'Đơn đã có phiên VNPAY. Hãy tiếp tục bằng phương thức đã chọn.')
      return payment.pay_url
    }
    const ref = orderCode(id) + 'V' + randomBytes(12).toString('hex')
    const payUrl = paymentUrl(order, ref, bank, req.socket.remoteAddress || '127.0.0.1')
    await conn.query('INSERT INTO vnpay_attempts (txn_ref, order_id, bank_code) VALUES (?, ?, ?)', [ref, id, bank])
    await conn.query("INSERT INTO vnpay_attempt_events (txn_ref, event_type, amount) VALUES (?, 'created', ?)", [ref, order.total_amount])
    await conn.query('UPDATE order_transfers SET pay_url = ? WHERE order_id = ?', [payUrl, id])
    await conn.query("UPDATE payments SET status = 'pending' WHERE order_id = ? AND method = 'VNPAY'", [id])
    return payUrl
  })
  return ok(res, { payUrl: url })
}

const replies = {
  '00': 'Confirm Success', '01': 'Order not Found', '02': 'Order already confirmed',
  '04': 'Invalid amount', '97': 'Invalid Checksum', '99': 'Unable to process transaction',
}

export async function ipn(req, res) {
  const reply = code => res.status(200).json({ RspCode: code, Message: replies[code] })
  res.set('Cache-Control', 'no-store')
  const fields = verifiedCallback(req.originalUrl)
  if (!fields) return reply('97')
  if (!validResult(fields)) return reply('99')
  try {
    const ref = fields.vnp_TxnRef
    const [[found]] = await pool.query('SELECT order_id FROM vnpay_attempts WHERE txn_ref = ?', [ref])
    if (!found) return reply('01')
    const code = await withTransaction(async conn => {
      const { order, payment } = await lockTransfer(conn, found.order_id)
      if (payment.method !== 'VNPAY') return '01'
      if (Number(fields.vnp_Amount) !== order.total_amount * 100) return '04'
      const [[attempt]] = await conn.query(`SELECT a.status, e.amount AS requested_amount FROM vnpay_attempts a
        LEFT JOIN vnpay_attempt_events e ON e.txn_ref = a.txn_ref AND e.event_type = 'created'
        WHERE a.txn_ref = ? FOR UPDATE`, [ref])
      if (attempt.requested_amount != null && attempt.requested_amount !== order.total_amount) return '04'
      if (attempt.status !== 'pending' || payment.status !== 'pending' || order.status !== 'pending') return '02'
      const status = gatewayOutcome(fields)
      if (status === 'pending') return '99'
      const transaction = status === 'paid' ? BigInt(fields.vnp_TransactionNo).toString() : null
      await conn.query('UPDATE vnpay_attempts SET status = ?, provider_txn = ? WHERE txn_ref = ?', [status, transaction, ref])
      await conn.query(`INSERT INTO vnpay_attempt_events
        (txn_ref, event_type, amount, response_code, transaction_status, transaction_no) VALUES (?, ?, ?, ?, ?, ?)`,
      [ref, status, order.total_amount, fields.vnp_ResponseCode, fields.vnp_TransactionStatus, fields.vnp_TransactionNo])
      await conn.query(`UPDATE payments SET status = ?, transaction_ref = ?, paid_at = IF(? = 'paid', NOW(), NULL)
        WHERE order_id = ? AND method = 'VNPAY'`, [status, transaction, status, order.id])
      return '00'
    })
    return reply(code)
  } catch (error) {
    console.error('[VNPAY IPN]', error.code ?? error.name)
    return reply('99')
  }
}

// Return URL chỉ đọc dữ liệu của lượt thanh toán có chữ ký hợp lệ.
export async function returnResult(req, res) {
  res.set('Cache-Control', 'no-store')
  const fields = verifiedCallback(req.originalUrl)
  if (!fields || !validResult(fields)) throw fail(400, 'Đường dẫn kết quả VNPAY không hợp lệ.')
  const [[row]] = await pool.query(`SELECT a.order_id, a.status, o.total_amount FROM vnpay_attempts a
    JOIN orders o ON o.id = a.order_id WHERE a.txn_ref = ? AND o.payment_method = 'VNPAY'`, [fields.vnp_TxnRef])
  if (!row || row.total_amount * 100 !== Number(fields.vnp_Amount)) throw fail(400, 'Kết quả VNPAY không khớp với đơn hàng.')
  return ok(res, { id: String(row.order_id), code: orderCode(row.order_id), amount: row.total_amount,
    txnRef: fields.vnp_TxnRef, transactionNo: Number(fields.vnp_TransactionNo) > 0 ? fields.vnp_TransactionNo : null,
    status: row.status, gateway: gatewayOutcome(fields), cancelled: fields.vnp_ResponseCode === '24' })
}

export async function history(req, res) {
  const id = int(req.params.id, 'Mã đơn hàng', { min: 1 })
  const [rows] = await pool.query(`SELECT a.txn_ref AS txnRef, a.bank_code AS bankCode,
    COALESCE(e.amount, o.total_amount) AS amount, COALESCE(e.event_type, a.status) AS event,
    e.occurred_at AS occurredAt, e.response_code AS responseCode,
    CASE WHEN e.txn_ref IS NULL THEN a.provider_txn ELSE e.transaction_no END AS transactionNo
    FROM orders o LEFT JOIN vnpay_attempts a ON a.order_id = o.id
    LEFT JOIN vnpay_attempt_events e ON e.txn_ref = a.txn_ref
    WHERE o.id = ? AND o.user_id = ? AND o.payment_method = 'VNPAY'
    ORDER BY e.occurred_at DESC, e.event_type DESC, a.txn_ref`, [id, req.user.id])
  if (!rows.length) throw fail(404, 'Không tìm thấy đơn VNPAY.')
  res.set('Cache-Control', 'no-store')
  return ok(res, rows.filter(row => row.txnRef))
}
