// Joue chaque temps à chaque niveau comme un enfant (tapes et glissés à la souris) :
//  - tenue complète → porte → la scène joyeuse, une étoile, puis le temps suivant ;
//  - un indispensable manquant (chaque groupe à tour de rôle) → la bonne conséquence drôle, il rentre tout seul,
//    les bons vêtements restent sur lui, ce qui manquait clignote dans l'armoire, et jamais un élément « faux » ;
//  - un vêtement piège (lunettes de piscine au soleil…) à la place du bon → la conséquence du bon qui manque, le bon brille ;
//  - un contresens (WEATHERS.<temps>.bad, et les palmes partout) → sa conséquence, et le vêtement retourne dans l'armoire ;
//  - une fois : glisser un vêtement sur lui l'habille, taper le vêtement porté l'enlève ;
//  - niveau 3, une fois : le manteau avant le pull → le pull glisse (« hein ? »), le manteau brille ; dans l'ordre, ça passe ;
//  - une fois : la 5e étoile montre le cadeau (bottes à pois) et la manche suivante les dessine ;
//  - aide, une fois par taille : rien ne brille tout seul, après 10 s seul le bouton 👆 bouge, une tape dessus fait briller ce qui manque ;
//  - une fois : la crème solaire s'étale en frottant le tube sur le visage, ou d'une tape sur le tube.
// node tools/play-check.js [--only pluie,neige] [--level 1,2] [--size 1280x800]. Dernière ligne : VERDICT: OK|FAIL.
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { console.error('playwright-core manquant'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = (opt('--only') || '').split(',').filter(Boolean);
const ONLY_LVL = (opt('--level') || '').split(',').filter(Boolean).map(Number);
const SIZES = (opt('--size') || '1280x800,768x1024').split(',').map(s => s.split('x').map(Number));
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let bad = 0, played = 0;
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.evaluate(() => { gsap.globalTimeline.timeScale(20); try { localStorage.clear(); } catch (e) {} });
    const fail = msg => { bad++; console.log(`  ✗ ${w}x${h} ${msg}`); };
    const C = sel => page.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    const tapAt = async (x, y) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); };
    const tap = async sel => { const c = await C(sel); if (c) await tapAt(c.x, c.y); return !!c; };
    const settle = () => page.waitForTimeout(120);
    const S = () => page.evaluate(() => ({ phase: game.phase, scene: game.lastScene, round: game.round, stars: game.stars, worn: Object.values(game.worn),
      home: persoEl.parentNode === placeEl, aide: $$('.habit.aide').map(n => n.dataset.id),
      faux: document.querySelectorAll('.faux, .croix, .erreur, .nope').length }));
    // on attend la fin de la sortie : retour dans la chambre (conséquence) ou nouvelle manche (réussite)
    const waitBack = round => page.waitForFunction(r => game.phase === 'habille' && (game.round !== r || persoEl.parentNode === placeEl) && document.body.dataset.phase !== 'dehors',
      round, { timeout: 8000 }).then(() => true).catch(() => false);
    const start = (wid, lvl, extra = []) => startRaw(wid, lvl, extra).then(async r => { await page.waitForTimeout(120); return r; }); // l'armoire finit d'apparaître
    const startRaw = (wid, lvl, extra = []) => page.evaluate(([wid, lvl, extra]) => {
      game.level = lvl; game.forced = wid; game.round = 0; startRound();
      if (extra.length) buildWardrobe([...new Set([...needs().flat().filter(id => CLOTHES[id]), ...extra])]);
      return { zone: Object.fromEntries(Object.entries(CLOTHES).map(([k, v]) => [k, v.zone])), need: needs().map(g => g.filter(id => CLOTHES[id])), miss: needs().map((g, i) => missGag(i)), win: WEATHERS[wid].win,
        bad: { ...Object.fromEntries(Object.entries(CLOTHES).filter(([k, v]) => v.alwaysBad).map(([k, v]) => [k, v.alwaysBad])), ...WEATHERS[wid].bad },
        traps: Object.keys(CLOTHES).filter(id => (CLOTHES[id].trapFor || []).includes(wid)),
        fixedZones: [...game.fixed].map(id => CLOTHES[id].zone) };
    }, [wid, lvl, extra]);
    // on habille dans l'ordre réaliste (chaussettes, bas, chaussures, haut, manteau…) : au niveau 3, l'inverse glisse
    const LAYER = await page.evaluate(() => Object.fromEntries(Object.entries(CLOTHES).map(([k, v]) => [k, ZONES[v.zone].layer])));
    const dress = async ids => { for (const id of [...ids].sort((a, b) => LAYER[a] - LAYER[b])) { await tap(`.habit[data-id="${id}"]`); await settle(); } };
    const undress = async () => { await page.evaluate(() => Object.values(game.worn).forEach(takeOff)); await page.waitForTimeout(150); };
    // la porte : on attend que la sortie COMMENCE (phase « dehors »), puis qu'elle finisse. Sans la 1re attente, une porte qui ne
    // répond pas passait pour une sortie déjà finie et décalait toute la suite (22 échecs en cascade le 29/11 : la porte avait été
    // poussée hors de l'écran par la grille, cf. minmax(0, …) dans style.css).
    const goDoor = async () => {
      const r = (await S()).round;
      await tap('#porte');
      const started = await page.waitForFunction(() => game.phase === 'dehors', null, { timeout: 3000 }).then(() => true).catch(() => false);
      return { ok: started && await waitBack(r), r };
    };

    const ids = await page.evaluate(() => Object.keys(WEATHERS));
    const levels = await page.evaluate(() => Object.keys(LEVELS).map(Number));
    let gestureDone = false, creamDone = false, orderDone = false, giftDone = false;
    // aide (une fois par taille) : rien ne brille tout seul ; après 10 s seul le bouton 👆 bouge ; une tape dessus = ce qui manque brille
    {
      await start(ids.find(w => !ONLY.length || ONLY.includes(w)), ONLY_LVL[0] || 2);
      await page.waitForTimeout(1000);   // 10 s à ×20 = 0,5 s
      const pre = await page.evaluate(() => ({ nudge: !!document.querySelector('.bar .tk-help.tk-nudge'), aide: $$('.aide').length }));
      if (!pre.nudge) fail('aide : le bouton 👆 ne bouge pas après 10 s');
      if (pre.aide) fail('aide : quelque chose brille tout seul');
      await page.click('.bar .tk-help', { force: true }); await page.waitForTimeout(150);
      const post = await page.evaluate(() => ({ nudge: !!document.querySelector('.bar .tk-help.tk-nudge'), aide: $$('.aide').length }));
      if (!post.aide) fail('aide : rien ne brille après la tape sur 👆');
      if (post.nudge) fail('aide : le bouton bouge encore après la tape');
    }
    for (const wid of ids) {
      if (ONLY.length && !ONLY.includes(wid)) continue;
      for (const lvl of levels) {
        if (ONLY_LVL.length && !ONLY_LVL.includes(lvl)) continue;
        const tag = `${wid} niveau ${lvl}`;
        // 0. niveau 1 : la tenue de base est sur lui et reste (taper dessus ne l'enlève pas)
        if (lvl === 1) {
          const b = await page.evaluate(w => { game.level = 1; game.forced = w; game.round = 0; startRound();
            return { base: (WEATHERS[w].base || []).filter(id => CLOTHES[id]), worn: Object.values(game.worn) }; }, wid);
          if (b.base.some(id => !b.worn.includes(id))) fail(`${tag} : tenue de base ${JSON.stringify(b.base)} pas sur lui ${JSON.stringify(b.worn)}`);
          await page.waitForTimeout(150);
          for (const id of b.base) { const p = await page.evaluate(id => zonePoint(CLOTHES[id].zone), id); await tapAt(p.x, p.y); }
          await page.waitForTimeout(200);
          const after = (await S()).worn;
          if (b.base.some(id => !after.includes(id))) fail(`${tag} : la tenue de base s'enlève ${JSON.stringify(after)}`);
        }
        // 1. tenue complète → réussite
        let info = await start(wid, lvl);
        if (info.need.some(g => !g.length)) { fail(`${tag} : un indispensable n'existe pas dans CLOTHES`); continue; }
        await dress(info.need.map(g => g[0]));
        const stars0 = (await S()).stars;
        let r = await goDoor(); let s = await S();
        played++;
        if (!r.ok) fail(`${tag} réussite : la sortie ne finit pas (phase ${s.phase})`);
        else if (s.round === r.r) fail(`${tag} réussite : pas de temps suivant (scène ${s.scene}, portait ${JSON.stringify(s.worn)})`);
        else if (s.stars !== stars0 + 1) fail(`${tag} réussite : étoiles ${stars0} → ${s.stars}`);
        // 2. chaque indispensable manquant → sa conséquence drôle
        for (let i = 0; i < info.need.length; i++) {
          info = await start(wid, lvl);
          const others = info.need.filter((g, k) => k !== i).map(g => g[0]);
          await dress(others);
          r = await goDoor(); s = await S(); played++;
          const want = info.miss[i];
          if (!r.ok) fail(`${tag} sans ${info.need[i].join('/')} : la sortie ne finit pas`);
          else if (s.scene !== want) fail(`${tag} sans ${info.need[i].join('/')} : scène ${s.scene}, attendu ${want}`);
          else if (s.round !== r.r || !s.home) fail(`${tag} sans ${info.need[i].join('/')} : il n'est pas rentré`);
          else if (others.some(id => !s.worn.includes(id))) fail(`${tag} sans ${info.need[i].join('/')} : les bons vêtements ne sont plus sur lui ${JSON.stringify(others)} → ${JSON.stringify(s.worn)}`);
          else if (!info.need[i].some(id => s.aide.includes(id))) fail(`${tag} sans ${info.need[i].join('/')} : ce qui manque ne clignote pas`);
          if (s.faux) fail(`${tag} : un élément « faux » est affiché`);
          // on répare et on ressort → réussite
          await undress(); await dress(info.need.map(g => g[0])); // on répare : toute la tenue, dans l'ordre
          r = await goDoor(); s = await S(); played++;
          if (!r.ok || s.round === r.r) fail(`${tag} réparé : pas de réussite (scène ${s.scene})`);
        }
        // 3. contresens graves
        for (const [badId, gag] of Object.entries(info.bad)) {
          if (info.fixedZones.includes(info.zone[badId])) continue; // niveau 1 : cette zone porte la tenue de base
          info = await start(wid, lvl, [badId]);
          await dress([...info.need.map(g => g[0]).filter(id => info.zone[id] !== info.zone[badId]), badId]);
          r = await goDoor(); s = await S(); played++;
          const want = gag; // contresens à la place d'un indispensable ou en plus : toujours SA conséquence
          if (!r.ok || s.scene !== want) fail(`${tag} avec ${badId} : scène ${s.scene}, attendu ${want}`);
          else if (s.worn.includes(badId)) fail(`${tag} avec ${badId} : il le porte encore après être rentré`);
          if (s.faux) fail(`${tag} : un élément « faux » est affiché`);
        }
        // 3 bis. vêtements pièges : mis à la place du bon, c'est la conséquence du bon qui manque, et le bon brille
        for (const trap of info.traps) {
          const gi = info.need.findIndex(g => g.every(id => info.zone[id] === info.zone[trap]));
          if (gi < 0 || info.miss[gi] === 'oups' || info.fixedZones.includes(info.zone[trap])) continue; // rien à piéger ici
          info = await start(wid, lvl, [trap]);
          await dress([...info.need.filter((g, k) => k !== gi).map(g => g[0]), trap]);
          r = await goDoor(); s = await S(); played++;
          const wantT = info.bad[trap] || info.miss[gi]; // un piège qui est aussi un contresens ici donne sa conséquence
          if (!r.ok || s.scene !== wantT) fail(`${tag} piège ${trap} : scène ${s.scene}, attendu ${wantT}`);
          else if (!info.need[gi].some(id => s.aide.includes(id))) fail(`${tag} piège ${trap} : ${info.need[gi].join('/')} ne brille pas`);
          if (s.faux) fail(`${tag} : un élément « faux » est affiché`);
        }
        // 4. crème solaire (un temps qui la propose) : frotter en glissant le tube sur le visage, puis une tape sur le tube
        if (!creamDone && (await page.evaluate(w => !!CLOTHES.creme && CLOTHES.creme.tags.includes(w), wid))) {
          creamDone = true;
          await start(wid, lvl, ['creme']);
          await page.evaluate(() => { gsap.globalTimeline.timeScale(1); }); // vitesse réelle : sinon le repli « il étale tout seul à 5 s » masquerait un frottement cassé
          await page.waitForTimeout(900); // l'armoire finit d'apparaître
          await tap('.habit[data-id="creme"]'); await page.waitForTimeout(800);
          const t = await C('.tube');
          if (!t) fail('crème : le tube n\'arrive pas sur sa joue ');
          else {
            await page.mouse.move(t.x, t.y); await page.mouse.down();
            for (let k = 0; k < 40; k++) await page.mouse.move(t.x - (k % 2 ? 120 : 0), t.y + (k % 3) * 4);
            await page.mouse.up(); await page.waitForTimeout(300);
            const c = await page.evaluate(() => ({ tube: !!$('.tube'), worn: Object.values(game.worn).includes('creme'), op: +getComputedStyle($('.wear[data-id="creme"]')).opacity }));
            if (c.tube || !c.worn || c.op < .5) fail(`crème frottée : ${JSON.stringify(c)}`);
            await tap('.habit[data-id="creme"]'); await page.waitForTimeout(800);  // l'enlever
            await tap('.habit[data-id="creme"]'); await page.waitForTimeout(800);  // la remettre…
            await tap('.tube'); await page.waitForTimeout(1400);                   // …et une tape sur le tube suffit
            const d = await page.evaluate(() => ({ tube: !!$('.tube'), worn: Object.values(game.worn).includes('creme') }));
            if (d.tube || !d.worn) fail(`crème par une tape : ${JSON.stringify(d)}`);
          }
          await page.evaluate(() => { gsap.globalTimeline.timeScale(20); });
        }
        // 5. niveau 3, une fois : ordre réaliste
        if (lvl === 3 && !orderDone && (await page.evaluate(() => !!(CLOTHES.pull && CLOTHES.manteau && LEVELS[3].order)))) {
          orderDone = true;
          await start(wid, 3, ['pull', 'manteau']);
          await tap('.habit[data-id="manteau"]'); await settle(); await page.waitForTimeout(200);
          await tap('.habit[data-id="pull"]'); await page.waitForTimeout(500);
          let o = await page.evaluate(() => ({ slip: game.lastSlip, worn: Object.values(game.worn), aide: $$('.habit.aide').map(n => n.dataset.id), faux: document.querySelectorAll('.faux, .croix, .erreur, .nope').length }));
          if (o.slip !== 'pull' || o.worn.includes('pull') || !o.worn.includes('manteau') || !o.aide.includes('manteau') || o.faux) fail(`ordre : pull après manteau ${JSON.stringify(o)}`);
          await tap('.habit[data-id="manteau"]'); await settle(); await page.waitForTimeout(200); // on enlève le manteau…
          await tap('.habit[data-id="pull"]'); await settle(); await page.waitForTimeout(200);    // …le pull d'abord…
          await tap('.habit[data-id="manteau"]'); await settle(); await page.waitForTimeout(200); // …puis le manteau
          o = await page.evaluate(() => Object.values(game.worn));
          if (!o.includes('pull') || !o.includes('manteau')) fail(`ordre : pull puis manteau ne passe pas ${JSON.stringify(o)}`);
        }
        // 6. une fois : le cadeau de la 5e étoile
        if (!giftDone && (await page.evaluate(() => BONUS.some(b => b.stars === 5)))) {
          giftDone = true;
          await page.evaluate(() => { game.stars = 4; applySkins(); addStar({ x: 100, y: 100 }); });
          await page.waitForTimeout(250);
          const g = await page.evaluate(() => { const had = game.lastGift === BONUS.find(x => x.stars === 5).id; startRound(); const b = BONUS.find(x => x.stars === 5);
            return { had, skin: SKINS[b.id], drawn: $(`.wear[data-id="${b.id}"]`).dataset.skin === `${b.id}@${b.skin}` }; });
          if (!g.had || !g.skin || !g.drawn) fail(`cadeau 5 étoiles : ${JSON.stringify(g)}`);
          await page.evaluate(() => { game.stars = 0; saveStars(); applySkins(); persoEl.innerHTML = characterSVG(); });
        }
        // 7. une fois : glisser pour habiller, taper sur lui pour enlever
        if (!gestureDone) {
          gestureDone = true;
          info = await start(wid, lvl);
          const id = info.need[0][0];
          const a = await C(`.habit[data-id="${id}"]`), b = await C('#perso');
          await page.mouse.move(a.x, a.y); await page.mouse.down();
          for (let k = 1; k <= 10; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 10, a.y + (b.y - a.y) * k / 10);
          await page.mouse.up(); await page.waitForTimeout(250);
          if (!(await S()).worn.includes(id)) fail(`glisser ${id} sur lui ne l'habille pas`);
          else {
            const p = await page.evaluate(id => zonePoint(CLOTHES[id].zone), id);
            await tapAt(p.x, p.y); await page.waitForTimeout(250);
            if ((await S()).worn.includes(id)) fail(`taper ${id} porté ne l'enlève pas`);
          }
        }
      }
    }
    errs.forEach(e => fail('erreur JS : ' + e));
    await page.close();
  }
  await browser.close(); server.close();
  console.log(`${played} sorties jouées, ${bad} problème(s)`);
  console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });
