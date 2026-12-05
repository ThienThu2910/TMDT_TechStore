import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import test from 'node:test'
import { openPaymentShop } from './support/paymentShop.js'

test('checkout, IPN VNPAY và QR mô phỏng trên MariaDB', { skip: process.env.TECHSTORE_PAYMENT_TEST !== '1' }, async t => {
  const shop = await openPaymentShop()
  t.after(shop.close)
  async function request(path, { actor = 2, body, method, headers, status = 200 } = {}) {
    const res = await fetch(shop.base + '/api' + path, { method: method || (body ? 'POST' : 'GET'),
      headers: { ...(actor && { Authorization: 'Bearer ' + shop.token(actor) }), 'Content-Type': 'application/json', ...headers },
      body: body && JSON.stringify(body) })
    const json = await res.json()
    assert.equal(res.status, status, JSON.stringify(json))
    return json.data ?? json
  }
  const newOrder = (payment, status = 201) => request('/orders', { status, body: { payment, customer: 'Khach demo', phone: '0900000000',
    address: 'Dia chi thu nghiem', items: [{ productId: 14, qty: 1 }], total: 1 } })
  const detail = id => request('/orders/' + id)
  const start = (id, bankCode) => request('/orders/' + id + '/vnpay', { body: { bankCode } })
  function signedQuery(fields) {
    const query = new URLSearchParams(fields)
    query.sort()
    query.set('vnp_SecureHash', createHmac('sha512', shop.secret).update(query.toString()).digest('hex'))
    return query.toString()
  }
  function callback(url, overrides = {}) {
    const query = new URL(url).searchParams
    return signedQuery({ vnp_TmnCode: shop.env.vnpay.tmnCode, vnp_Amount: query.get('vnp_Amount'), vnp_TxnRef: query.get('vnp_TxnRef'),
      vnp_OrderInfo: query.get('vnp_OrderInfo'), vnp_BankCode: 'NCB', vnp_TransactionNo: '123456789',
      vnp_ResponseCode: '00', vnp_TransactionStatus: '00', ...overrides })
  }
  const ipn = q => request('/payments/vnpay/ipn?' + q, { actor: null }).then(r => r.RspCode)
  const history = id => request('/orders/' + id + '/vnpay/history')

  await t.test('URL ký đúng, tiền lấy từ DB, GET Return chỉ hiển thị, IPN hợp lệ cập nhật đúng một lần', async () => {
    const order = await newOrder('VNPAY')
    assert.equal(order.transfer.status, 'pending')
    assert.deepEqual(await history(order.id), [])
    const [{ payUrl }, again] = await Promise.all([start(order.id, 'VNBANK'), start(order.id, 'VNBANK')])
    assert.equal(again.payUrl, payUrl)
    const url = new URL(payUrl)
    assert.equal(url.origin + url.pathname, shop.env.vnpay.payUrl)
    const q = url.searchParams
    assert.equal(q.get('vnp_Version'), '2.1.0')
    assert.equal(q.get('vnp_Command'), 'pay')
    assert.equal(q.get('vnp_BankCode'), 'VNBANK')
    assert.equal(q.get('vnp_Amount'), String(order.total * 100))
    assert.equal(q.get('vnp_ReturnUrl'), shop.env.vnpay.returnUrl)
    const hash = q.get('vnp_SecureHash')
    q.delete('vnp_SecureHash')
    q.sort()
    assert.equal(hash, createHmac('sha512', shop.secret).update(q.toString()).digest('hex'))
    const valid = callback(payUrl)
    const returned = await request('/payments/vnpay/return?' + valid, { actor: null })
    assert.deepEqual([returned.gateway, returned.status], ['paid', 'pending'])
    assert.equal(returned.txnRef, q.get('vnp_TxnRef'))
    assert.deepEqual((await history(order.id)).map(e => e.event), ['created'])
    await request('/orders/' + order.id + '/vnpay/history', { actor: 3, status: 404 })
    await request('/payments/vnpay/return?' + valid.replace('vnp_Amount=', 'vnp_Amount=9'), { actor: null, status: 400 })
    assert.equal(await ipn(callback(payUrl, { vnp_TmnCode: 'INVALID' })), '97')
    assert.equal(await ipn(valid + '&vnp_Amount=' + q.get('vnp_Amount')), '97')
    assert.equal(await ipn(valid.replace('vnp_Amount=', 'vnp_Amount=9')), '97')
    assert.equal(await ipn(callback(payUrl, { vnp_Amount: '100' })), '04')
    assert.equal(await ipn(callback(payUrl, { vnp_TxnRef: 'UNKNOWN' })), '01')
    assert.equal(await ipn(callback(payUrl, { vnp_TransactionStatus: '01' })), '99')
    assert.equal(await ipn(callback(payUrl, { vnp_TransactionNo: '0' })), '99')
    assert.equal(await ipn(callback(payUrl, { vnp_TransactionNo: 'bad' })), '99')
    assert.equal(await ipn(callback(payUrl, { vnp_TransactionStatus: '04', vnp_ResponseCode: '24' })), '99')
    assert.equal((await detail(order.id)).transfer.status, 'pending')
    const replies = await Promise.all([ipn(valid), ipn(valid)])
    assert.deepEqual(replies.sort(), ['00', '02'])
    assert.equal(await ipn(callback(payUrl, { vnp_ResponseCode: '24', vnp_TransactionStatus: '02' })), '02')
    const after = await detail(order.id)
    assert.deepEqual([after.status, after.transfer.status, after.transfer.reference], ['pending', 'paid', '123456789'])
    assert.equal((await request('/payments/vnpay/return?' + valid)).status, 'paid')
    const events = await history(order.id)
    assert.deepEqual(events.map(e => e.event), ['paid', 'created'])
    assert.ok(events.every(e => e.amount === order.total && e.occurredAt && e.txnRef === returned.txnRef))
    assert.equal(events[0].responseCode, '00')
    assert.equal(events[0].transactionNo, '123456789')
  })
  await t.test('một mã giao dịch VNPAY chỉ thanh toán được một đơn', async () => {
    const order = await newOrder('VNPAY')
    const { payUrl } = await start(order.id, 'VNBANK')
    assert.equal(await ipn(callback(payUrl, { vnp_TransactionNo: '000123456789' })), '99')
    assert.deepEqual((await history(order.id)).map(e => e.event), ['created'])
    assert.equal((await detail(order.id)).transfer.status, 'pending')
  })
  await t.test('chỉ chấp nhận cổng Sandbox, các phương thức khác vẫn khả dụng', async () => {
    const url = shop.env.vnpay.payUrl
    try {
      shop.env.vnpay.payUrl = 'https://example.invalid/paymentv2/vpcpay.html'
      const { transfers } = await request('/catalog')
      assert.equal(transfers.vnpay, false)
      assert.equal(transfers.demoQr, false)
    } finally { shop.env.vnpay.payUrl = url }
  })
  await t.test('QR VNPAY, khách hủy và thẻ thất bại, thử lại trên cùng đơn', async () => {
    const order = await newOrder('VNPAY')
    const first = await start(order.id, 'VNPAYQR')
    assert.equal(new URL(first.payUrl).searchParams.get('vnp_BankCode'), 'VNPAYQR')
    const cancelled = callback(first.payUrl, { vnp_ResponseCode: '24', vnp_TransactionStatus: '02', vnp_TransactionNo: '0' })
    assert.equal((await request('/payments/vnpay/return?' + cancelled)).cancelled, true)
    assert.equal(await ipn(cancelled), '00')
    assert.equal((await detail(order.id)).transfer.status, 'failed')
    const retry = await start(order.id, 'VNBANK')
    assert.notEqual(first.payUrl, retry.payUrl)
    assert.equal(await ipn(cancelled), '02')
    assert.equal(await ipn(callback(retry.payUrl, { vnp_ResponseCode: '51', vnp_TransactionStatus: '02' })), '00')
    const events = await history(order.id)
    assert.equal(events.length, 4)
    assert.deepEqual(events.filter(e => e.event === 'failed').map(e => e.responseCode).sort(), ['24', '51'])
    await request('/orders/' + order.id + '/cancel', { body: {} })
    assert.equal((await detail(order.id)).status, 'cancelled')
  })
  await t.test('phiên tạo trước migration vẫn nhận IPN và giữ nguyên lịch sử có sẵn', async () => {
    const order = await newOrder('VNPAY')
    const { payUrl } = await start(order.id, 'VNBANK')
    const ref = new URL(payUrl).searchParams.get('vnp_TxnRef')
    await shop.pool.query('DELETE FROM vnpay_attempt_events WHERE txn_ref = ?', [ref])
    const [legacy] = await history(order.id)
    assert.equal(legacy.event, 'pending')
    assert.equal(legacy.occurredAt, null)
    const query = callback(payUrl, { vnp_TransactionNo: '3256789' })
    assert.equal(await ipn(query), '00')
    assert.equal(await ipn(query), '02')
    assert.deepEqual((await history(order.id)).map(e => e.event), ['paid'])
  })
  await t.test('QR gắn đúng đơn, hết hạn, mở lại, xác nhận đồng thời, giữ trạng thái mô phỏng sau giao hàng', async () => {
    // Đơn QR đã tạo trước khi checkout ngừng cung cấp phương thức này.
    const order = await newOrder('COD')
    await shop.pool.query("UPDATE orders SET payment_method = 'DEMO_QR' WHERE id = ?", [order.id])
    await shop.pool.query("UPDATE payments SET method = 'DEMO_QR' WHERE order_id = ?", [order.id])
    await shop.pool.query('INSERT INTO order_transfers (order_id) VALUES (?)', [order.id])
    const other = await newOrder('VNPAY')
    const issue = '/orders/' + order.id + '/demo-qr'
    await request(issue, { actor: 3, body: {}, status: 404 })
    const qr = await request(issue, { body: {} })
    const path = '/payments/demo-qr/' + order.id
    const first = { 'X-Demo-Token': new URL(qr.url).hash.slice(1) }
    const read = headers => request(path, { actor: null, headers })
    assert.equal((await read(first)).status, 'pending')
    assert.equal((await read(first)).code, order.code)
    await request('/payments/demo-qr/' + other.id + '/confirm', { actor: null, headers: first, body: {}, status: 404 })
    assert.equal((await detail(other.id)).transfer.status, 'pending')
    await shop.pool.query('UPDATE demo_qr_tokens SET expires_at_ms = 1 WHERE order_id = ?', [order.id])
    await request(path + '/confirm', { actor: null, headers: first, body: {}, status: 410 })
    const fresh = await request(issue, { body: {} })
    const headers = { 'X-Demo-Token': new URL(fresh.url).hash.slice(1) }
    await request(path, { actor: null, headers: first, status: 404 })
    shop.env.demoQr.enabled = false
    await request(path + '/confirm', { actor: null, headers, body: {}, status: 404 })
    assert.equal((await request('/catalog')).transfers.demoQr, false)
    shop.env.demoQr.enabled = true
    assert.equal((await read(headers)).amount, order.total)
    assert.equal((await detail(order.id)).transfer.status, 'pending')
    const confirm = () => request(path + '/confirm', { actor: null, headers, body: {} })
    const results = await Promise.all([confirm(), confirm()])
    assert.ok(results.every(r => r.status === 'simulated'))
    assert.equal((await read(headers)).status, 'simulated')
    const changeStatus = status => request('/admin/orders/' + order.id + '/status', { actor: 1, method: 'PATCH', body: { status } })
    assert.equal((await changeStatus('confirmed')).status, 'shipping')
    const [history] = await shop.pool.query('SELECT status FROM order_status_history WHERE order_id = ? ORDER BY id', [order.id])
    assert.deepEqual(history.slice(-2).map(row => row.status), ['confirmed', 'shipping'])
    await changeStatus('delivered')
    assert.equal((await detail(order.id)).transfer.status, 'simulated')
  })
  await t.test('checkout nhận COD và từ chối các phương thức đã bỏ', async () => {
    const order = await newOrder('COD')
    assert.equal((await detail(order.id)).payment, 'COD')
    for (const method of ['SIMULATED', 'BANK_TRANSFER', 'MOMO', 'DEMO_QR']) {
      await newOrder(method, 400)
    }
  })
})
