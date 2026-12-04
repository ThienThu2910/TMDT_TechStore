import 'dotenv/config'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import express from 'express'
import jwt from 'jsonwebtoken'
import mysql from 'mysql2/promise'

// Mỗi lần chạy sở hữu một database riêng trên MySQL cục bộ.
export async function openPaymentShop() {
  const name = 'techstore_test_' + randomBytes(8).toString('hex')
  const db = await mysql.createConnection({ host: '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', multipleStatements: true, charset: 'utf8mb4' })
  let pool, server, created = false
  async function close() {
    if (server) {
      server.closeAllConnections()
      await new Promise(resolve => server.close(resolve))
    }
    await pool?.end()
    try { if (created) await db.query('DROP DATABASE ??', [name]) }
    finally { await db.end() }
  }
  try {
    await db.query('CREATE DATABASE ?? CHARACTER SET utf8mb4', [name])
    created = true
    const schema = await readFile(new URL('../../../database/techstore.sql', import.meta.url), 'utf8')
    await db.query(schema.replaceAll('techstore_db', name))
    const secret = randomBytes(32).toString('hex')
    Object.assign(process.env, {
      DB_HOST: '127.0.0.1', DB_NAME: name, JWT_SECRET: secret, VNPAY_HASH_SECRET: secret, VNPAY_TMN_CODE: randomBytes(4).toString('hex').toUpperCase(),
      VNPAY_PAY_URL: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
      VNPAY_RETURN_URL: 'http://localhost/payments/vnpay/return', DEMO_QR_ENABLED: 'true', DEMO_QR_SHOP_URL: 'http://localhost',
      BANK_NAME: 'Test', BANK_ACCOUNT_NUMBER: '1234', BANK_ACCOUNT_HOLDER: 'Test',
      MOMO_PARTNER_CODE: 'TEST', MOMO_ACCESS_KEY: 'test', MOMO_SECRET_KEY: secret, MOMO_IPN_URL: 'https://example.test/ipn',
    })
    ;({ default: pool } = await import('../../src/config/db.js'))
    const { default: routes } = await import('../../src/routes/index.js')
    const { errors } = await import('../../src/middlewares/errors.js')
    const { env } = await import('../../src/config/env.js')
    const app = express()
    app.use(express.json())
    app.use('/api', routes)
    const dist = fileURLToPath(new URL('../../../frontend/dist/', import.meta.url))
    app.use(express.static(dist))
    app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile('index.html', { root: dist }))
    app.use(errors)
    server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    const base = 'http://127.0.0.1:' + server.address().port
    env.demoQr.shopUrl = base
    env.vnpay.returnUrl = base + '/payments/vnpay/return'
    const token = id => jwt.sign({ id, role: id === 1 ? 'admin' : 'customer' }, secret)
    return { base, pool, secret, token, env, close }
  } catch (error) { await close(); throw error }
}
