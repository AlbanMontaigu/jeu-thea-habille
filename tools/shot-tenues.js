// Captures de la fille entièrement habillée pour chaque temps (relecture des dessins peints : bottes, gants, couches)
// node tools/shot-tenues.js [dossier] [temps,...]  → <temps>.png cadrées sur elle (×3), + chambre-<temps>.png (1280×800)
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/habille-tenues'); fs.mkdirSync(OUT, { recursive: true });
const TENUES = {
  pluie: ['chaussettes', 'pantalon', 'bottes-pluie', 'pull', 'cire', 'parapluie'],
  neige: ['chaussettes', 'pantalon-ski', 'apres-ski', 'pull', 'manteau', 'echarpe', 'moufles', 'bonnet'],
  soleil: ['chaussettes', 'pantalon', 'baskets', 'teeshirt', 'casquette', 'lunettes', 'creme'],
  chaud: ['short', 'sandales', 'teeshirt', 'chapeau', 'lunettes', 'creme'],
  frais: ['chaussettes', 'pantalon', 'baskets', 'pull'],
  froid: ['chaussettes', 'pantalon', 'bottes-pluie', 'pull', 'manteau', 'moufles', 'bonnet'],
  pieges: ['palmes', 'maillot', 'gants-vaisselle', 'bonnet-bain', 'lunettes-piscine', 'parapluie-troue'],
};
const only = (process.argv[3] || '').split(',').filter(Boolean);
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const [wx, ids] of Object.entries(TENUES)) {
    if (only.length && !only.includes(wx)) continue;
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 3, hasTouch: true });
    p.on('pageerror', e => console.log('ERREUR', e.message));
    await p.goto(`http://127.0.0.1:${server.address().port}/index.html#w=${wx === 'pieges' ? 'pluie' : wx}&n=2`);
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(1200);
    const painted = await p.evaluate(ids => {
      ids.forEach(id => { game.worn[CLOTHES[id].zone] = id; wearEls(id).forEach(n => { n.style.display = ''; }); });
      return document.body.classList.contains('p-perso');
    }, ids);
    await p.waitForTimeout(300);
    const box = await p.$eval('#perso svg', s => { const r = s.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    await p.screenshot({ path: path.join(OUT, `${wx}.png`), clip: { x: box.x - 10, y: Math.max(0, box.y - 30), width: box.width + 20, height: box.height + 40 } });
    await p.screenshot({ path: path.join(OUT, `chambre-${wx}.png`), scale: 'css' });
    console.log(wx, painted ? 'peint' : 'DESSIN (atlas non chargé)');
    await p.close();
  }
  await b.close(); server.close(); console.log('captures :', OUT);
})().catch(e => { console.error(e); process.exit(1); });
