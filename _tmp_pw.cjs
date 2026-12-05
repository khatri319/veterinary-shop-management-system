const { chromium } = require('C:/Users/bhism/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const path = require('path');

(async () => {
  const repo = process.cwd();
  const env = Object.fromEntries(fs.readFileSync(path.join(repo,'backend/.env'),'utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('='); return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
  const conn = await mysql.createConnection({host:env.DB_HOST,port:+env.DB_PORT,user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME});
  const hash = await bcrypt.hash('TempPass123!',10);
  await conn.execute("DELETE FROM users WHERE username IN ('tmp_owner_pw','tmp_staff_pw','tmp_consumer_pw')");
  await conn.execute("INSERT INTO users (name,username,email,password_hash,role,is_active) VALUES ('Tmp Owner','tmp_owner_pw','tmp_owner_pw@example.com',?,'shop_owner',1)",[hash]);
  await conn.execute("INSERT INTO users (name,username,email,password_hash,role,is_active) VALUES ('Tmp Staff','tmp_staff_pw','tmp_staff_pw@example.com',?,'shop_staff',1)",[hash]);
  await conn.execute("INSERT INTO users (name,username,email,password_hash,role,is_active) VALUES ('Tmp Consumer','tmp_consumer_pw','tmp_consumer_pw@example.com',?,'consumer',1)",[hash]);
  await conn.end();

  async function login(identifier){
    const r = await fetch('http://127.0.0.1:5000/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier,password:'TempPass123!'})});
    return r.json();
  }
  const owner = await login('tmp_owner_pw');
  const staff = await login('tmp_staff_pw');
  const consumer = await login('tmp_consumer_pw');

  const browser = await chromium.launch({ executablePath: 'C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe', headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(String(err.stack || err)));
  page.on('console', msg => { if (msg.type() === 'error') pageErrors.push('[console.error] '+msg.text()); });
  page.on('requestfailed', req => { const f=req.failure()?.errorText||''; if(!f.includes('ERR_ABORTED')) pageErrors.push('[requestfailed] '+req.url()+' :: '+f); });

  async function testAs(user, path) {
    pageErrors.length = 0;
    await page.goto('http://localhost:5173/login', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.evaluate((u) => {
      localStorage.setItem('token', u.token);
      localStorage.setItem('user', JSON.stringify(u.user));
    }, user);
    await page.goto('http://localhost:5173'+path, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => {
      const root = document.getElementById('root');
      return {
        url: location.pathname,
        text: (root?.innerText || '').slice(0, 400),
        htmlLen: (root?.innerHTML || '').length,
        hasErrorBoundary: (root?.innerText || '').includes('Something went wrong'),
      };
    });
    return { role: user.user.role, path, info, errors: pageErrors.filter(e => !e.includes('favicon') && !e.includes('third-party')).slice(0,10) };
  }

  const results = [];
  results.push(await testAs(consumer, '/catalog'));
  results.push(await testAs(staff, '/catalog'));
  results.push(await testAs(owner, '/catalog'));
  results.push(await testAs(owner, '/medicines'));

  console.log(JSON.stringify(results, null, 2));
  await browser.close();

  // cleanup
  const conn2 = await mysql.createConnection({host:env.DB_HOST,port:+env.DB_PORT,user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME});
  await conn2.execute("DELETE FROM users WHERE username IN ('tmp_owner_pw','tmp_staff_pw','tmp_consumer_pw')");
  await conn2.end();
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
