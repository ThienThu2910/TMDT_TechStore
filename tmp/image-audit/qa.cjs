const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.TECHSTORE_AUDIT_PLAYWRIGHT);
(async()=>{
 const root=path.resolve(__dirname,'../..'),reports=path.join(root,'reports');
 const db=JSON.parse(fs.readFileSync(path.join(reports,'product-image-audit.json'),'utf8'));
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-background-networking','--disable-component-update','--no-first-run']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:820}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(reports,'product-image-review.html')).href);
  assert.equal(await page.locator('.card').count(),142);
  const allImages=await page.evaluate(async()=>{
   const all=[...document.querySelectorAll('.frame img')];all.forEach(im=>im.loading='eager');await Promise.all(all.map(im=>im.decode()));return all.every(im=>im.naturalWidth>0);
  });assert.ok(allImages);
  const svgCount=await page.evaluate(()=>JSON.parse(document.querySelector('#payload').textContent).thumbs);assert.equal(Object.keys(svgCount).length,137);
  await page.selectOption('#env','live');assert.equal(await page.locator('.card').count(),14);
  await page.selectOption('#candidate','yes');assert.equal(await page.locator('.card').count(),3);
  await page.fill('#q','sony');assert.equal(await page.locator('.card').count(),1);
  await page.selectOption('#candidate','');await page.fill('#q','');await page.selectOption('#cat','Điện thoại');await page.selectOption('#status','WRONG_PRODUCT');
  assert.ok(await page.locator('.card').count()>0);assert.equal(await page.locator('.card .flag.bad',{hasText:'WRONG_PRODUCT'}).count(),await page.locator('.card').count());
  await page.selectOption('#cat','');await page.selectOption('#status','');const first=page.locator('.card').first();await first.locator('select').selectOption('2');
  assert.match(await first.locator('figcaption').first().textContent(),/Ảnh cũ 2/);
  await page.setViewportSize({width:375,height:812});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.fill('#q','xyz-abc-khong-co');assert.equal(await page.locator('.card').count(),0);
  assert.deepEqual(errors,[]);
  for(const im of db.candidates){
   const f=path.join(root,im.localPath);const data=fs.readFileSync(f);
   assert.equal(crypto.createHash('sha256').update(data).digest('hex'),im.sha256);
   assert.equal(data.length,im.bytes);assert.ok(data.length<=5*1024*1024);
   assert.match(path.basename(f),/^[a-f0-9-]{36}\.(jpg|png|webp)$/);
  }
  console.log('PASS: 142 product records, 137 previews, source/category/status/proposal filters, image selection, 375px layout, 6 original SHA-256 hashes, no JavaScript errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
