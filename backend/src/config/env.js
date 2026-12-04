import 'dotenv/config'

const DEFAULT_SECRET = 'techstore-dev-secret-hay-doi-trong-file-env'

export const env = {
  port: Number(process.env.PORT || 5000),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'techstore_db',
  },
  jwtSecret: process.env.JWT_SECRET || DEFAULT_SECRET,
  usingDefaultSecret: !process.env.JWT_SECRET || process.env.JWT_SECRET === DEFAULT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bank: {
    name: process.env.BANK_NAME?.trim(),
    account: process.env.BANK_ACCOUNT_NUMBER?.trim(),
    holder: process.env.BANK_ACCOUNT_HOLDER?.trim(),
  },
  momo: {
    partnerCode: process.env.MOMO_PARTNER_CODE?.trim(),
    accessKey: process.env.MOMO_ACCESS_KEY?.trim(),
    secretKey: process.env.MOMO_SECRET_KEY?.trim(),
    ipnUrl: process.env.MOMO_IPN_URL?.trim(),
    shopUrl: process.env.MOMO_SHOP_URL?.trim() || 'http://localhost:5173',
  },
  vnpay: {
    payUrl: process.env.VNPAY_PAY_URL?.trim() || 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
    tmnCode: process.env.VNPAY_TMN_CODE?.trim(),
    hashSecret: process.env.VNPAY_HASH_SECRET?.trim(),
    returnUrl: process.env.VNPAY_RETURN_URL?.trim(),
  },
  demoQr: {
    enabled: process.env.DEMO_QR_ENABLED === 'true',
    shopUrl: process.env.DEMO_QR_SHOP_URL?.trim(),
  },
  frontendOrigins: (process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map((s) => s.trim()).filter(Boolean),
}
