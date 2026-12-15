// Captures pour relecture : node tools/shot.js [dossier] [temps] → paysage.png (1280×800), portrait.png (412×892), tablette-portrait.png (800×1280)
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/habille-shots'); fs.mkdirSync(OUT, { recursive: true });
const WX = process.argv[3] || 'pluie';
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const url = `http://127.0.0.1:${server.address().port}/index.html#w=${WX}&n=1`;
  for (const [w, h, tag] of [[1280, 800, 'paysage'], [412, 892, 'portrait'], [800, 1280, 'tablette-portrait']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
    p.on('pageerror', e => console.log('ERREUR', e.message));
    await p.goto(url); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(OUT, `${tag}.png`) });
    await p.close();
  }
  await b.close(); server.close(); console.log('captures :', OUT);
})().catch(e => { console.error(e); process.exit(1); });
