const path = require('node:path');
const { chromium } = require(process.env.TECHSTORE_REPORT_PLAYWRIGHT);
const assert = require('node:assert/strict');
const base = 'http://localhost:5173';

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--disable-background-networking'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1.35 });
    await context.addInitScript(() => localStorage.setItem('ts-theme', 'light'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const visit = url => page.goto(base + url, { waitUntil: 'domcontentloaded' });
    const shot = async (name, height, target = page) => {
      await target.waitForTimeout(650);
      await target.screenshot({ path: path.join(__dirname, name + '.png'), animations: 'disabled', clip: { x: 0, y: 0, width: target.viewportSize().width, height } });
      console.log(name, await target.locator('h1').first().textContent());
    };
    const login = async type => {
      const email = type === 'admin' ? 'admin@techstore.vn' : 'khach@techstore.vn';
      const password = type === 'admin' ? 'Admin123!' : 'Khach123!';
      await page.locator('input[type=email]').first().fill(email);
      await page.locator('input[type=password]').fill(password);
      await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
      await page.waitForFunction(() => Boolean(localStorage.getItem('ts-token')));
    };
    await visit('/');
    await page.locator('h1').first().waitFor();
    await shot('home', 725);
    await visit('/products?q=Galaxy');
    await page.getByText('Samsung Galaxy S24 Ultra 256GB', { exact: true }).first().waitFor();
    await shot('catalog', 775);
    await visit('/product/7');
    await page.getByRole('heading', { name: 'Samsung Galaxy S24 Ultra 256GB' }).waitFor();
    await shot('product', 785);
    await page.getByRole('button', { name: 'Mua ngay', exact: true }).click();
    await page.waitForURL('**/cart');
    await page.getByText('Samsung Galaxy S24 Ultra 256GB', { exact: true }).first().waitFor();
    await shot('cart', 635);
    await visit('/checkout');
    await page.getByText('Đăng nhập để đặt hàng', { exact: true }).waitFor();
    await visit('/account?next=/checkout');
    await login('customer');
    await page.waitForURL('**/checkout');
    await page.getByRole('heading', { name: 'Thông tin người nhận' }).waitFor();
    await page.locator('input[autocomplete=name]').fill('Khách minh họa');
    await page.locator('input[autocomplete=tel]').fill('');
    await shot('checkout', 850);
    await page.locator('#coupon').fill('BAOCAO-VOID');
    await page.getByRole('button', { name: 'Áp dụng' }).click();
    await page.getByText(/Mã giảm giá không tồn tại hoặc đã hết hạn/).waitFor();
    await page.evaluate(() => localStorage.clear());
    await visit('/admin');
    await page.locator('input[type=email]').first().waitFor();
    await login('admin');
    await visit('/admin');
    await page.getByText('Doanh thu đã giao', { exact: true }).first().waitFor();
    await shot('admin', 535);
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await mobile.addInitScript(() => localStorage.setItem('ts-theme', 'light'));
    await mobile.goto(base + '/product/7', { waitUntil: 'domcontentloaded' });
    await mobile.getByRole('heading', { name: 'Samsung Galaxy S24 Ultra 256GB' }).waitFor();
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await shot('mobile', 805, mobile);
    assert.deepEqual(errors, []);
    console.log('Verified customer checkout gate, invalid coupon, admin overview, responsive detail and JavaScript errors.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
