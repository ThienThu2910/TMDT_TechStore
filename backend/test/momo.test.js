import { createHmac } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createMomoLink, paymentOutcome, verifyNotification } from '../src/services/momo.js'

const config = {
  accessKey: 'test-access', secretKey: 'test-secret', partnerCode: 'DEMO',
  shopUrl: 'http://localhost:5173', ipnUrl: 'https://example.test/api/payments/momo/ipn',
}
const digest = raw => createHmac('sha256', config.secretKey).update(raw).digest('hex')

test('create signs the order total and the two callback URLs in the MoMo field order', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://test-payment.momo.vn/v2/gateway/api/create')
    const body = JSON.parse(options.body)
    assert.equal(body.signature, digest('accessKey=test-access&amount=50000&extraData=&ipnUrl=https://example.test/api/payments/momo/ipn&orderId=abc&orderInfo=Thanh toan don TS10007&partnerCode=DEMO&redirectUrl=http://localhost:5173/orders/7&requestId=abc&requestType=captureWallet'))
    assert.equal(body.secretKey, undefined)
    return Response.json({ ...body, resultCode: 0, payUrl: 'https://test-payment.momo.vn/v2/gateway/pay?t=demo' })
  })
  const result = await createMomoLink(7, 'abc', 50000, config)
  assert.equal(result.resultCode, 0)
})

test('only accepts the signed notification for the configured partner and request', () => {
  const notification = {
    amount: 50000, extraData: '', message: 'Thành công.', orderId: 'abc', orderInfo: 'Demo', orderType: 'momo_wallet',
    partnerCode: 'DEMO', payType: 'qr', requestId: 'abc', responseTime: 1234, resultCode: 0, transId: 5678,
    signature: digest('accessKey=test-access&amount=50000&extraData=&message=Thành công.&orderId=abc&orderInfo=Demo&orderType=momo_wallet&partnerCode=DEMO&payType=qr&requestId=abc&responseTime=1234&resultCode=0&transId=5678'),
  }
  assert.ok(verifyNotification(notification, config))
  for (const changes of [{ amount: 1 }, { orderId: 'def' }, { partnerCode: 'OTHER' }, { signature: '' }, { signature: [notification.signature] }]) {
    assert.equal(verifyNotification({ ...notification, ...changes }, config), false)
  }
})

test('distinguishes settled, rejected and unresolved transactions', () => {
  assert.equal(paymentOutcome(0), 'paid')
  for (const code of [1001, 1005, 1006]) assert.equal(paymentOutcome(code), 'failed')
  for (const code of [1000, 7002, 9000, 42, 12345]) assert.equal(paymentOutcome(code), 'pending')
})
