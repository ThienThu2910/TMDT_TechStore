import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'
import { fail, orderCode } from '../utils/http.js'

const sandbox = 'https://test-payment.momo.vn'
const createKeys = ['accessKey', 'amount', 'extraData', 'ipnUrl', 'orderId', 'orderInfo', 'partnerCode', 'redirectUrl', 'requestId', 'requestType']
const ipnKeys = ['accessKey', 'amount', 'extraData', 'message', 'orderId', 'orderInfo', 'orderType', 'partnerCode', 'payType', 'requestId', 'responseTime', 'resultCode', 'transId']
const queryKeys = ['accessKey', 'orderId', 'partnerCode', 'requestId']
const finalFailures = new Set([98, 99, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1017, 1026, 4001, 4002, 4100])

export function momoReady(config = env.momo) {
  return Boolean(config.partnerCode && config.accessKey && config.secretKey &&
    URL.canParse(config.ipnUrl) && new URL(config.ipnUrl).protocol === 'https:' &&
    URL.canParse(config.shopUrl) && ['http:', 'https:'].includes(new URL(config.shopUrl).protocol))
}

function sign(keys, data, config) {
  const values = { ...data, accessKey: config.accessKey }
  const raw = keys.map(key => key + '=' + values[key]).join('&')
  return createHmac('sha256', config.secretKey).update(raw, 'utf8').digest('hex')
}

export function verifyNotification(data, config = env.momo) {
  if (!config.secretKey || !config.accessKey || !data || data.partnerCode !== config.partnerCode ||
      typeof data.signature !== 'string' || !/^[0-9a-f]{64}$/i.test(data.signature) || data.requestId !== data.orderId ||
      !ipnKeys.slice(1).every(key => ['number', 'string'].includes(typeof data[key]))) return false
  return timingSafeEqual(Buffer.from(data.signature, 'hex'), Buffer.from(sign(ipnKeys, data, config), 'hex'))
}

export function paymentOutcome(resultCode) {
  if (resultCode === 0) return 'paid'
  return finalFailures.has(resultCode) ? 'failed' : 'pending'
}

async function post(action, data, keys, config) {
  if (!momoReady(config)) throw fail(409, 'Cửa hàng chưa cấu hình đủ thông tin MoMo Sandbox.')
  let result, response
  try {
    response = await fetch(sandbox + '/v2/gateway/api/' + action, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(35000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, lang: 'vi', signature: sign(keys, data, config) }),
    })
    result = await response.json()
  } catch {
    throw fail(409, 'Chưa nhận được phản hồi từ MoMo. Hãy kiểm tra lại giao dịch trong đơn hàng này.')
  }
  if (!Number.isInteger(result?.resultCode) || (!response.ok && result.resultCode === 0)) {
    throw fail(409, 'MoMo chưa trả về kết quả hợp lệ. Vui lòng kiểm tra lại giao dịch.')
  }
  if (result.partnerCode !== data.partnerCode || result.orderId !== data.orderId || result.requestId !== data.requestId) {
    throw fail(409, 'Phản hồi MoMo không khớp với yêu cầu. Mã phản hồi: ' + result.resultCode)
  }
  return result
}

export async function createMomoLink(id, momoId, amount, config = env.momo) {
  const payload = {
    partnerCode: config.partnerCode, requestId: momoId, orderId: momoId,
    orderInfo: 'Thanh toan don ' + orderCode(id), amount, extraData: '',
    requestType: 'captureWallet', autoCapture: true,
    redirectUrl: new URL('/orders/' + id, config.shopUrl).href, ipnUrl: config.ipnUrl,
  }
  const result = await post('create', payload, createKeys, config)
  if (result.resultCode === 0 && (Number(result.amount) !== amount || !URL.canParse(result.payUrl) ||
      new URL(result.payUrl).origin !== sandbox)) throw fail(409, 'MoMo trả về liên kết thanh toán không hợp lệ.')
  return result
}

export function queryMomo(momoId, config = env.momo) {
  return post('query', { partnerCode: config.partnerCode, requestId: randomUUID(), orderId: momoId }, queryKeys, config)
}
