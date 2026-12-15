// Contrôle des chevauchements : node tools/overlap-check.js [--only pluie,neige] [--level 1] [--size 1280x800] [--shots DIR]
// Pendant le dev : TOUJOURS ciblé (--only, --level, --size). Sans filtre = suite complète, seulement pour un gros changement.
// Ouvre le jeu dans Chrome sans écran, sur 6 tailles (paysage et portrait, tablette et téléphone), et pour
// chaque temps : chambre au départ, tout dans l'armoire porté, la scène dehors (conséquence drôle puis réussite),
// le retour dans la chambre. Vérifie qu'AUCUN bouton du kit (🌈, plein écran, 🔄, aide 👆, numéro de build) ne touche
// un élément de jeu (fenêtre, personnage, porte, armoire, vêtements), que les éléments de jeu ne se chevauchent
// pas entre eux, restent dans l'écran, et que vêtements et porte font au moins 12 vmin.
// Le 🔄 est le vrai : le serveur de test répond un autre numéro de build au kit, qui l'affiche.
// Dépendance : playwright-core (~/thea-jeux/node_modules) + Chrome. Dernière ligne : VERDICT: OK|FAIL.
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { console.error('playwright-core manquant'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const SHOTS = opt('--shots'), ONLY = (opt('--only') || '').split(',').filter(Boolean);
const ONLY_LVL = (opt('--level') || '').split(',').filter(Boolean).map(Number);
let VIEWPORTS = [
  [1280, 800, 'tablette 16:10 paysage'], [1024, 768, 'tablette 4:3 paysage'], [1180, 820, 'iPad Air paysage'],
  [800, 1280, 'tablette 16:10 portrait'], [768, 1024, 'tablette 4:3 portrait'], [915, 412, 'téléphone paysage'],
];
if (opt('--size')) VIEWPORTS = opt('--size').split(',').map(s => [...s.split('x').map(Number), s]);
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const [p0, q] = decodeURIComponent(req.url).split('?');
  const p = path.join(ROOT, p0.replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  if (q && q.startsWith('tk=')) // le kit demande le numéro du serveur : on en donne un autre → 🔄
    return res.end(fs.readFileSync(p, 'utf8').replace(/(name="thea-build" content=")[^"]*/, '$1test-nouvelle-version'));
  fs.createReadStream(p).pipe(res);
});

const PAGE_HELPERS = () => {
  window.__measure = () => {
    const vis = n => {
      if (!n || !n.isConnected) return false;
      for (let e = n; e && e !== document.documentElement; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      }
      const r = n.getBoundingClientRect(); return r.width > 2 && r.height > 2;
    };
    const vmin = Math.min(innerWidth, innerHeight) / 100;
    const box = (n, name, grow = 0) => { const b = n.getBoundingClientRect(); return { name, el: n, left: b.left - grow, top: b.top - grow, right: b.right + grow, bottom: b.bottom + grow }; };
    const label = n => n.id ? '#' + n.id : '.' + [...n.classList].join('.') + (n.dataset.id ? `[${n.dataset.id}]` : '');
    document.querySelectorAll('.tk-help').forEach(e => e.style.animation = 'none');   // dandinement du bouton d'aide : mesurer au repos
    const FIXED = ['.tk-home', '.tk-fs', '.tk-upd', '.tk-help', '.tk-build', '#etoiles', '.niveau'];
    const fixed = [];
    FIXED.forEach(s => document.querySelectorAll(s).forEach(n => { if (vis(n)) fixed.push(box(n, s, s === '.tk-build' || s === '#etoiles' ? 0 : .8 * vmin)); }));
    // éléments de jeu : dans la chambre, ou dehors pendant une sortie
    const GAME = ['#fenetre', '#perso-place', '#porte', '#armoire', '.habit', '#dehors', '.pensee'];
    const items = [];
    GAME.forEach(s => document.querySelectorAll(s).forEach(n => { if (vis(n)) items.push(box(n, label(n))); }));
    const inter = (a, b, tol = 1) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > tol && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > tol;
    const issues = [];
    items.forEach(it => fixed.forEach(f => { if (inter(it, f)) issues.push(`${f.name} touche ${it.name}`); }));
    for (let i = 0; i < fixed.length; i++) for (let j = i + 1; j < fixed.length; j++)
      if (inter(fixed[i], fixed[j], 1)) issues.push(`${fixed[i].name} touche ${fixed[j].name}`);
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      // Théa peut se tenir DEVANT la baie (portrait, 15/12) : contrôlé plus bas (la vitre reste lisible autour d'elle)
      if ([a.name, b.name].sort().join() === '#fenetre,#perso-place') continue;
      if (inter(a, b, 1)) issues.push(`${a.name} chevauche ${b.name}`);
    }
    // le dessin du personnage reste dans sa case (le parapluie ne déborde pas sur la fenêtre ou la porte)
    const body = document.querySelector('#perso .body'), host = document.querySelector('#perso').parentElement;
    if (vis(body) && host.id === 'perso-place') { const b = body.getBoundingClientRect(), h = host.getBoundingClientRect();
      const d = Math.max(h.left - b.left, b.right - h.right, h.top - b.top, b.bottom - h.bottom);
      if (d > 2) issues.push(`le dessin du personnage déborde de sa case (${(d / vmin).toFixed(1)} vmin)`); }
    // la baie vitrée peinte (15/12/2026) : son bas posé sur le parquet (au plus 2 px au-dessus de la ligne du sol peinte),
    // jamais sur un élément peint fixe du fond (SETTINGS.decor : guirlande, panier… ; la plante a été retirée), et la fille
    // devant elle n'en cache pas plus de la moitié de la vitre
    const cadre = document.querySelector('#fenetre .cadre-f'), vitre = document.querySelector('#fenetre .vitre');
    if (vis(cadre) && document.body.classList.contains('p-fond') && document.body.classList.contains('p-fenetre') && !document.body.dataset.phase) {
      const c = cadre.getBoundingClientRect(), sol = fondGeo().sol;
      if (c.bottom < sol - 2) issues.push(`la baie ne va pas jusqu'au sol (${((sol - c.bottom) / vmin).toFixed(1)} vmin au-dessus)`);
      decorBoxes().forEach(d => { if (inter(c, d, 1)) issues.push(`la baie coupe ${d.name} (décor peint du fond)`); });
      const v = vitre.getBoundingClientRect(), pb = body && vis(body) && host.id === 'perso-place' ? body.getBoundingClientRect() : null;
      if (pb) { const ix = Math.max(0, Math.min(v.right, pb.right) - Math.max(v.left, pb.left)), iy = Math.max(0, Math.min(v.bottom, pb.bottom) - Math.max(v.top, pb.top));
        if (ix * iy > .5 * v.width * v.height) issues.push(`la fille cache ${Math.round(100 * ix * iy / (v.width * v.height))} % de la vitre`); }
    }
    // la bulle de pensée ne touche jamais le dessin du personnage
    const bulle = document.querySelector('.pensee');
    if (vis(bulle) && vis(body)) { const a = bulle.getBoundingClientRect(), b = body.getBoundingClientRect();
      if (inter({ left: a.left, right: a.right, top: a.top, bottom: a.bottom }, { left: b.left, right: b.right, top: b.top, bottom: b.bottom })) issues.push('la bulle de pensée touche le personnage'); }
    items.forEach(it => { if (it.left < -1 || it.top < -1 || it.right > innerWidth + 1 || it.bottom > innerHeight + 1) issues.push(`${it.name} sort de l'écran`); });
    fixed.forEach(f => { if (f.left < -2 || f.right > innerWidth + 2 || f.top < -2 || f.bottom > innerHeight + 2) issues.push(`${f.name} sort de l'écran`); });
    // grandes cibles
    document.querySelectorAll('.habit, #porte, .tk-help').forEach(n => { if (!vis(n)) return; const r = n.getBoundingClientRect();
      if (Math.min(r.width, r.height) < 12 * vmin - 1) issues.push(`${label(n)} trop petit (${(Math.min(r.width, r.height) / vmin).toFixed(1)} vmin)`); });
    return [...new Set(issues)];
  };
};

(async () => {
  if (!CHROME) { console.error('Chrome introuvable (variable CHROME)'); process.exit(2); }
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let total = 0, bad = 0;
  const results = await Promise.all(VIEWPORTS.map(async ([w, h, name]) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 1 });
    const out = [], errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(base);
    await page.waitForSelector('.tk-upd', { timeout: 4000 }).catch(() => out.push('  ✗ le 🔄 du kit n\'est pas apparu'));
    await page.waitForFunction(() => ['p-fond', 'p-fenetre', 'p-dehors'].every(c => document.body.classList.contains(c)), null, { timeout: 5000 })
      .catch(() => out.push('  ✗ décor peint non chargé (fond, baie, dehors)'));
    await page.evaluate(PAGE_HELPERS);
    await page.evaluate(() => { gsap.globalTimeline.timeScale(5); game.stars = 64; drawStars(); }); // pire cas : la bande du haut pleine d'étoiles (12 grosses + 4)
    const ids = await page.evaluate(() => Object.keys(WEATHERS));
    const levels = await page.evaluate(() => Object.keys(LEVELS).map(Number));
    const check = async tag => {
      await page.waitForTimeout(60);
      await page.evaluate(() => gsap.globalTimeline.getChildren(true, true, false).forEach(t => t.data === 'pop' && t.progress(1)));
      let iss = await page.evaluate(() => window.__measure());
      if (iss.length) { // une animation en cours (vêtement qui glisse, case qui « pop ») fausse une mesure : on remesure une fois
        await page.waitForTimeout(500);
        await page.evaluate(() => gsap.globalTimeline.getChildren(true, true, false).forEach(t => t.data === 'pop' && t.progress(1)));
        iss = await page.evaluate(() => window.__measure());
      }
      total++; if (iss.length) { bad++; out.push(`  ✗ ${tag} : ${iss.join(' ; ')}`); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${w}x${h}-${tag}.png`) }); }
    };
    const waitPhase = (ph, t = 6000) => page.waitForFunction(ph => game.phase === ph, ph, { timeout: t }).catch(() => {});
    for (const wid of ids) {
      if (ONLY.length && !ONLY.includes(wid)) continue;
      for (const lvl of levels) {
        if (ONLY_LVL.length && !ONLY_LVL.includes(lvl)) continue;
        const tag = `${wid}-n${lvl}`;
        await page.evaluate(([wid, lvl]) => { game.level = lvl; game.forced = wid; game.round = 0; startRound(); }, [wid, lvl]);
        await page.waitForTimeout(150);
        await check(tag + '-chambre');
        // tout ce qu'il y a dans l'armoire, porté (une pièce par zone)
        await page.evaluate(() => $$('.habit').forEach(s => { if (!isWorn(s.dataset.id)) toggle(s.dataset.id); }));
        await page.waitForTimeout(250);
        await check(tag + '-habille');
        // rien sur lui → la conséquence drôle dehors, puis le retour
        await page.evaluate(() => Object.values(game.worn).forEach(takeOff));
        await page.waitForTimeout(150);
        await page.evaluate(() => goOut());
        await waitPhase('dehors');
        await page.waitForFunction(() => document.body.dataset.phase === 'dehors', null, { timeout: 4000 }).catch(() => {});
        await check(tag + '-dehors');
        await page.waitForSelector('.pensee', { timeout: 3000 }).catch(() => {});
        await check(tag + '-bulle');
        await waitPhase('habille');
        await page.waitForTimeout(200);
        await check(tag + '-retour');
        if (SHOTS && lvl === 1) await page.screenshot({ path: path.join(SHOTS, `${w}x${h}-${tag}-retour.png`) });
      }
    }
    await page.close();
    return { name: `${w}x${h} ${name}`, out, errs };
  }));
  results.forEach(r => {
    console.log(`${r.out.length ? '✗' : '✓'} ${r.name}${r.out.length ? ` — ${r.out.length} problème(s)` : ''}`);
    r.out.forEach(l => console.log(l));
    r.errs.forEach(e => { console.log('  ⚠️ erreur JS : ' + e); bad++; });
    bad += r.out.filter(l => l.includes('🔄')).length;
  });
  await browser.close(); server.close();
  console.log(`${total} écrans contrôlés, ${bad} avec un problème`);
  console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });
