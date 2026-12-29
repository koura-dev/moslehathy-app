/**
 * Capture phone screenshots of the exported Expo web bundle.
 *
 * Usage: node capture.js <app> <distDir> <outDir> [email] [password]
 *
 * The app is served locally, opened in a 360x780 viewport at 3x (1080x2340 frames)
 * and walked: login, signup, then sign in and tour the tab bar and one content card.
 * Chrome runs with web security disabled because the API only allows the
 * koura-dev.github.io origin; that flag belongs to this capture tool, not the app.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const [, , app, distDir, outDir, email, password] = process.argv;
if (!app || !distDir || !outDir) {
  console.error('usage: node capture.js <app> <distDir> <outDir> [email] [password]');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function serve(dir) {
  const root = path.resolve(dir);
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let file = decodeURIComponent(req.url.split('?')[0]);
      if (file === '/') file = '/index.html';
      const full = path.join(root, file);
      if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(fs.readFileSync(path.join(root, 'index.html')));
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
      res.end(fs.readFileSync(full));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function screenText(page) {
  return page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').trim());
}

async function tapText(page, labels) {
  for (const label of labels) {
    const handle = await page.evaluateHandle((text) => {
      const nodes = Array.from(document.querySelectorAll('div,span,a,button,p'));
      const exact = nodes.find((el) => (el.textContent || '').trim() === text);
      if (exact) return exact;
      const loose = nodes.find((el) => {
        const t = (el.textContent || '').trim();
        return t.length < 40 && t.includes(text);
      });
      return loose || null;
    }, label);
    const el = handle.asElement();
    if (!el) continue;
    const box = await el.boundingBox();
    if (!box || box.width === 0) continue;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    return label;
  }
  return null;
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const server = await serve(distDir);
  const port = server.address().port;
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-web-security', '--user-data-dir=/tmp/chrome-capture'],
  });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 200)));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('[console error]', m.text().slice(0, 200));
  });
  await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 3 });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(5000);

  const log = [];
  const dims = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const W = dims.w;
  const H = dims.h;
  log.push(`layout ${W}x${H} css`);
  const shot = async (name) => {
    const text = (await screenText(page)).slice(0, 140);
    log.push(`${name}: ${text}`);
    await page.screenshot({ path: path.join(outDir, `${name}.png`) });
  };

  await shot('01-login');

  const signupLabel = app === 'technician' ? ['سجّل كصنايعي', 'اعمل حساب جديد'] : ['اعمل حساب جديد'];
  const tapped = await tapText(page, signupLabel);
  log.push(`signup tap: ${tapped || 'nothing'}`);
  await sleep(3500);
  await shot('02-signup');

  // back to login: reload, the header back control is an icon with no text
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(4000);
  await shot('03-login-again');

  if (email && password) {
    const inputs = await page.evaluate(() => document.querySelectorAll('input').length);
    log.push(`inputs on screen: ${inputs}`);
    if (inputs >= 2) {
      await page.evaluate(() => document.querySelectorAll('input')[0].focus());
      await page.keyboard.type(email, { delay: 25 });
      await page.evaluate(() => document.querySelectorAll('input')[1].focus());
      await page.keyboard.type(password, { delay: 25 });
      const submitted = await tapText(page, ['دخول']);
      log.push(`login tap: ${submitted || 'nothing'}`);
      await sleep(8000);
      await shot('04-home');

      // walk the tab bar by label
      const tabs = app === 'technician'
        ? ['الشغل', 'السجل', 'حسابي', 'الطلبات']
        : ['الخدمات', 'الفنيين', 'طلباتي', 'حساب'];
      let i = 0;
      const fractions = [0.7, 0.5, 0.3, 0.1];
      for (const label of tabs) {
        const fx = fractions[i] || 0.5;
        await page.mouse.click(W * fx, H - 22);
        await sleep(2500);
        i += 1;
        log.push(`tab ${label} at x=${Math.round(W * fx)} y=${H - 22}`);
        await shot(`05-tab-${i}-${label}`);
      }

      // from the services list, open the first card and follow it into the booking form
      const backToServices = await tapText(page, app === 'technician' ? ['الطلبات'] : ['الخدمات']);
      log.push(`back to list: ${backToServices || 'nothing'}`);
      await sleep(2000);
      const card = await tapText(page, app === 'technician' ? ['كمّل بياناتك'] : ['سباكة', 'كهرباء']);
      log.push(`card tap: ${card || 'nothing'}`);
      await sleep(3000);
      await shot('06-detail');
      const next = await tapText(page, app === 'technician' ? ['حسابي', 'الشغل'] : ['اطلب', 'احجز', 'الفنيين']);
      log.push(`next tap: ${next || 'nothing'}`);
      await sleep(3000);
      await shot('07-detail-2');
    }
  }

  fs.writeFileSync(path.join(outDir, 'capture.log'), log.join('\n') + '\n');
  await browser.close();
  server.close();
  console.log(log.join('\n'));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
