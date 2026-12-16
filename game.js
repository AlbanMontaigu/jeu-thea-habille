/* ====== Habille-moi : moteur ======
   État, manches, fenêtre, armoire, expressions, aide, étoiles, démarrage.
   Gestes (mettre, enlever, porte) : gestures.js. Sortie, conséquences drôles, réussites : scenes.js.
   Pile (docs/FRAMEWORK.md § 2, 6) : GSAP pour tout ce qui réagit à l'enfant (Draggable, timelines,
   delayedCall), Howler pour les bruitages, canvas-confetti pour la fête. */
gsap.registerPlugin(Draggable, MotionPathPlugin);
gsap.defaults({ overwrite: 'auto' });

/* ====== Raccourcis ====== */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const centerOf = node => { const r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const VM = () => Math.min(innerWidth, innerHeight) / 100; // 1 vmin en px
const vm = n => n * VM();
const hitTest = (x, y, target, pad = 30) => {
  const r = target.getBoundingClientRect();
  return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
};
const fx = $('#fx'), persoEl = $('#perso'), placeEl = $('#perso-place'), armoireEl = $('#armoire'),
  porteEl = $('#porte'), fenetreEl = $('#fenetre'), dehorsEl = $('#dehors'), etoilesEl = $('#etoiles');

/* ====== Portée d'une manche (gsap.context, FRAMEWORK § 6.8) ======
   Tout ce qu'une manche lance (animations, minuteries, Draggable) s'arrête d'un coup au changement de manche. */
const Scope = {
  ctx: gsap.context(() => {}),
  reset() { this.ctx.revert(); this.ctx = gsap.context(() => {}); fx.replaceChildren(); },
  run(fn) { let r; this.ctx.add(() => { r = fn(); }); return r; },
  bind(fn) {
    const c = this.ctx, scope = this;
    return function (...a) { if (c !== scope.ctx) return; let r; c.add(() => { r = fn.apply(this, a); }); return r; };
  },
};
const later = (s, fn) => Scope.run(() => gsap.delayedCall(s, Scope.bind(fn)));

/* ====== Petites animations communes (data:'pop' : le test de chevauchement les termine avant de mesurer) ====== */
const pop = node => Scope.run(() => gsap.fromTo(node, { scale: .6 }, { scale: 1, duration: .35, ease: 'back.out(3)', data: 'pop' }));
const popIn = (nodes, delay = 0, stagger = 0) => Scope.run(() =>
  gsap.from(nodes, { scale: 0, duration: .4, ease: 'back.out(2.5)', delay, stagger, data: 'pop' }));
const bump = node => Scope.run(() =>
  gsap.to(node, { keyframes: { rotation: [0, -6, 6, 0], scale: [1, 1.04, 1.04, 1] }, duration: .45, data: 'pop' }));

const SPARK_COLORS = ['#ffd23f', '#ff8fb1', '#7ed4ff', '#9be38a', '#ffb703'];
function sparkle(x, y, n = 8) {
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const s = el('div', 'spark', STAR(pick(SPARK_COLORS))); fx.appendChild(s);
      const a = (i / n) * Math.PI * 2, d = rand(60, 140);
      gsap.fromTo(s, { x, y, xPercent: -50, yPercent: -50 },
        { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: .3, rotation: 180, opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => s.remove() });
    }
  });
}
/* gouttes d'eau qui giclent autour d'un point (flaque, ébrouement) */
function splash(x, y, n = 10, up = true) {
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const d = el('div', 'drop'); fx.appendChild(d);
      const a = up ? Math.PI * (1 + i / (n - 1)) : (i / n) * Math.PI * 2, r = rand(vm(6), vm(14));
      gsap.fromTo(d, { x, y, xPercent: -50, yPercent: -50, scale: rand(.7, 1.3) },
        { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, opacity: 0, duration: .6, ease: 'power2.out', onComplete: () => d.remove() });
    }
  });
}
function party() {
  if (typeof confetti !== 'function') return;
  const opts = { particleCount: 70, spread: 75, startVelocity: 55, disableForReducedMotion: true,
    colors: ['#ff5c93', '#ffd23f', '#2ec4b6', '#8e6bff', '#ff9f1c', '#6ad35a', '#4fb8ee'] };
  confetti({ ...opts, angle: 60, origin: { x: 0, y: .75 } });
  confetti({ ...opts, angle: 120, origin: { x: 1, y: .75 } });
}

/* Fait voler un dessin en arc (MotionPath). .then(fn) : fn à l'arrivée, jamais si la manche a changé. */
function fly(html, from, to, { size = 14, dur = .55, endScale = 1 } = {}) {
  const f = el('div', 'flyer', html); fx.appendChild(f);
  f.style.width = f.style.height = size + 'vmin';
  const arrive = [];
  const lift = -Math.min(vm(25), Math.abs(to.x - from.x) * 0.35 + vm(6));
  Scope.run(() => {
    gsap.set(f, { x: from.x, y: from.y, xPercent: -50, yPercent: -50 });
    gsap.timeline({ onComplete: () => { f.remove(); arrive.forEach(fn => fn()); } })
      .to(f, { duration: dur, ease: 'power1.inOut', motionPath: { path: [{ x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) + lift }, to], curviness: 1 } }, 0)
      .to(f, { duration: dur, keyframes: { scale: [1, 1.1, endScale], rotation: [0, -12, 0] } }, 0);
  });
  return { then(fn) { arrive.push(Scope.bind(fn)); } };
}

/* Prendre un objet : une tape suffit, le glisser jusqu'à la cible marche aussi (Draggable).
   Lâché ailleurs : il revient doucement à sa place, sans punition. */
function drag(node, { target, onDrop }) {
  const back = () => gsap.to(node, { x: 0, y: 0, scale: 1, duration: .35, ease: 'back.out(2)' });
  const drop = () => { gsap.set(node, { x: 0, y: 0, scale: 1 }); if (onDrop() === false) { back(); bump(node); } };
  return Draggable.create(node, {
    type: 'x,y', zIndexBoost: true, minimumMovement: 12,
    onPress: Scope.bind(() => gsap.to(node, { scale: 1.12, duration: .1 })),
    onRelease: Scope.bind(function () { if (!this.isDragging) gsap.to(node, { scale: 1, duration: .15 }); }),
    onClick: Scope.bind(drop),
    onDragEnd: Scope.bind(function () { if (hitTest(this.pointerX, this.pointerY, target())) drop(); else back(); }),
  })[0];
}

/* ====== Sons (Howler) : bruitages seulement, le jeu se comprend sans ====== */
const SND = {};
function sound(n) {
  try { if (!SND[n]) SND[n] = new Howl({ src: [`sounds/${n}.wav`], volume: .55 }); SND[n].play(); } catch (e) { /* sans son, tant pis */ }
}

/* ====== État ====== */
const game = {
  level: 1,          // 1, 2, 3
  weather: null,     // id dans WEATHERS
  season: null,      // printemps | ete | automne | hiver
  worn: {},          // zone → id du vêtement porté
  phase: 'habille',  // habille | dehors
  last: null,        // temps de la manche d'avant (jamais deux fois de suite)
  forced: null,      // #w=pluie : premier temps imposé
  round: 0,
  stars: 0,
  lastScene: null,   // dernière scène jouée (lue par les tests)
  lastSlip: null,    // dernier vêtement qui a glissé (ordre réaliste, lu par les tests)
  fixed: new Set(),  // niveau 1 : la tenue de base, déjà sur lui (on ne l'enlève pas)
};

const W = () => WEATHERS[game.weather];
const look = () => W().look || game.weather;   // décor dehors
const temp = () => W().temp || null;           // 'froid' | 'chaud' | null
/* indispensables de la manche : au niveau 1, seulement le premier groupe ; au niveau 3, des chaussettes
   avec des chaussures fermées */
const needs = () => {
  const w = W(), base = game.level === 1 ? w.need.slice(0, 1) : w.need;
  const socks = LEVELS[game.level].socks && CLOTHES.chaussettes && base.some(g => g.every(id => CLOTHES[id] && CLOTHES[id].socks));
  return socks ? [...base, ['chaussettes']] : base;
};
/* conséquence drôle quand le groupe i manque */
const missGag = i => (needs()[i].includes('chaussettes') ? SOCKS_GAG : W().miss[i]);
const wornIds = () => Object.values(game.worn);

function pickWeather() {
  if (game.forced && WEATHERS[game.forced] && game.round === 0) return game.forced;
  const ids = Object.keys(WEATHERS).filter(w => !WEATHERS[w].levels || WEATHERS[w].levels.includes(game.level));
  const choices = ids.filter(w => w !== game.last);
  return pick(choices.length ? choices : ids);
}

/* armoire : les indispensables (toutes leurs variantes) + des intrus, mélangés */
function wardrobeFor() {
  const busy = new Set([...game.fixed].map(id => CLOTHES[id].zone)); // zones déjà habillées par la tenue de base (niveau 1)
  const free = id => !game.fixed.has(id) && !busy.has(CLOTHES[id].zone);
  const need = needs().flat().filter(id => CLOTHES[id] && free(id));
  const traps = shuffle(Object.keys(CLOTHES).filter(id => free(id) && !need.includes(id) && (CLOTHES[id].trapFor || []).some(t => t === game.weather || t === look())))
    .slice(0, LEVELS[game.level].traps || 0); // les pièges de ce temps, exprès (niveaux 2 et 3)
  const others = shuffle(Object.keys(CLOTHES).filter(id => free(id) && !need.includes(id) && !traps.includes(id)));
  return shuffle([...need, ...traps, ...others].slice(0, Math.max(need.length, LEVELS[game.level].wardrobe)));
}

function startRound() {
  Scope.reset(); clearHelp(); backInside();
  if (applySkins()) loadStars(); applySkins();
persoEl.innerHTML = characterSVG(); // un accessoire bonus vient d'être gagné
  // remise à zéro explicite : défaire la portée ne suffit pas quand une animation en a écrasé une autre
  // (overwrite:'auto'), le personnage pouvait rester invisible après une sortie réussie
  gsap.set([persoEl, $('.battant', porteEl), ...$$('.couette, .nose-drop, .icicle, .sweat, .arm-d, .hand-d, .boule', persoEl)], { clearProps: 'transform,opacity,visibility' });
  gsap.set($$('.wet, .wet-feet, .visor, .fan, .glace', persoEl), { autoAlpha: 0 });
  $$('.tube').forEach(n => n.remove());
  game.weather = pickWeather(); game.last = game.weather; game.round++;
  game.season = pick(WEATHERS[game.weather].seasons);
  game.worn = {}; game.phase = 'habille'; game.lastScene = null; game.lastSlip = null; game.fixed = new Set();
  $$('.wear', persoEl).forEach(g => { g.style.display = 'none'; });
  // niveau 1 : déjà habillé d'une tenue de base adaptée (jamais en sous-vêtements), on ne cherche que l'indispensable du temps
  if (game.level === 1) (W().base || []).filter(id => CLOTHES[id]).forEach(id => {
    game.worn[CLOTHES[id].zone] = id; game.fixed.add(id);
    wearEls(id).forEach(n => { n.style.display = ''; });
  });
  drawWindow();
  buildWardrobe();
  setFace(idleFace(), true);
  lookAtWindow();
  armHelp();
}

function drawWindow() {
  $('.dehors-vue', fenetreEl).innerHTML = outsideSVG(look(), game.season, true);
  vueBaie();
  const cold = temp() === 'froid', hot = temp() === 'chaud';
  fenetreEl.classList.toggle('froid', cold);
  const th = $('.thermo', fenetreEl);
  th.classList.toggle('hidden', !cold && !hot);
  th.innerHTML = cold || hot ? thermoSVG(hot) : '';
}

/* ====== Décor peint (tools/peint.py, SETTINGS.sol / SETTINGS.peint) ======
   Chaque peinture remplace son dessin seulement une fois chargée (body.p-fond, p-fenetre, p-porte, p-armoire) : le décor
   dessiné reste le repli. La mise en page suit la peinture et se recalcule à chaque resize (vrai ou émis par le kit). */
const roomEl = $('.room'), meubleEl = $('.meuble');
const portrait = () => matchMedia('(orientation: portrait)').matches;
// la ligne du sol peinte (bas de la plinthe, fond `cover` calé en bas) : la porte s'y pose, la fille et l'armoire devant
// le fond peint `cover`, calé en bas et centré : position et échelle à l'écran
function fondGeo() {
  const [iw, ih, f] = SETTINGS.sol[portrait() ? 'p' : 'l'], b = document.body.getBoundingClientRect(), k = Math.max(b.width / iw, b.height / ih);
  return { k, x: b.left + (b.width - iw * k) / 2, y: b.bottom - ih * k, w: iw * k, h: ih * k, sol: b.bottom - (1 - f) * ih * k };
}
// boîtes à l'écran des éléments peints fixes du fond (SETTINGS.decor) : la baie ne les coupe pas
function decorBoxes() {
  const g = fondGeo();
  return Object.entries(SETTINGS.decor[portrait() ? 'p' : 'l']).map(([name, [a, b, c, d]]) =>
    ({ name, left: g.x + a * g.w, top: g.y + b * g.h, right: g.x + c * g.w, bottom: g.y + d * g.h }));
}
function poseSol() {
  const solY = fondGeo().sol;
  const r = roomEl.getBoundingClientRect(), cs = getComputedStyle(roomEl), gap = parseFloat(cs.rowGap) || 0;
  const bas = r.bottom - parseFloat(cs.paddingBottom), vm = Math.min(innerWidth, innerHeight) / 100, root = document.documentElement.style;
  if (portrait()) {   // rangées : mur (baie, porte ; bas = plinthe) | sol (pieds de la fille, devant la baie) | armoire devant
    const fl = 14 * vm; root.setProperty('--floor', fl + 'px');
    root.setProperty('--bas', Math.max(.22 * r.height, bas - solY - fl - 2 * gap).toFixed(1) + 'px');
  } else root.setProperty('--floor', Math.min(.4 * r.height, Math.max(7 * vm, bas - gap - solY)).toFixed(1) + 'px');
}
// épaisseurs du meuble peint (border-image) : crête et socle à l'échelle de la largeur ; s'amincissent quand il y a beaucoup
// d'habits (niveau 3) pour que chaque case garde ses 12 vmin (taille minimale d'une cible)
function meubleTranches() {
  const [iw] = SETTINGS.peint.armoire, [t, r, b, l] = SETTINGS.peint.tranches, w = meubleEl.clientWidth, h = meubleEl.clientHeight;
  const n = armoireEl.children.length || 4, vm = Math.min(innerWidth, innerHeight) / 100, k0 = Math.min(w / iw, .26 * h / (t + b));
  if (!w || !h) return;
  let k = k0;
  for (let f = 1; f >= .3; f -= .05) {
    k = k0 * f; const cw = w - Math.min(k * l, .13 * w) - Math.min(k * r, .13 * w) - 1.6 * vm, ch = h - k * (t + b) - 1.2 * vm;
    let best = 0;
    for (let c = 1; c <= n; c++) { const rows = Math.ceil(n / c); best = Math.max(best, Math.min(cw / c, (ch - (rows - 1) * vm) / rows)); }
    if (best >= 12.4 * vm) break;
  }
  const side = x => Math.min(k * x, .13 * w).toFixed(1) + 'px';
  meubleEl.style.setProperty('--mt', (k * t).toFixed(1) + 'px'); meubleEl.style.setProperty('--mb', (k * b).toFixed(1) + 'px');
  meubleEl.style.setProperty('--ml', side(l)); meubleEl.style.setProperty('--mr', side(r));
}
/* la baie vitrée peinte, la plus grande possible dans sa case, posée en bas : cadre, tringle et rideaux à l'échelle k de
   l'image (border-image), seule la vitre s'étire (au plus SETTINGS.peint.etire) pour remplir la case */
function baie() {
  const { baie: [iw, ih], vitre: [x1, y1, x2, y2], etire: [e0, e1] } = SETTINGS.peint, cadre = $('.cadre-f', fenetreEl);
  const f = fenetreEl.getBoundingClientRect(), vm = Math.min(innerWidth, innerHeight) / 100;
  // le bas de la baie (appui) posé sur le parquet, juste devant la plinthe (15/12 : elle s'arrêtait au-dessus du sol) ;
  // le haut sous les éléments peints du fond qu'elle croiserait (guirlande)
  const bot = Math.min(f.bottom, fondGeo().sol + 1.2 * vm);
  const top = decorBoxes().reduce((t, d) => d.right > f.left && d.left < f.right && d.bottom < bot - 20 * vm ? Math.max(t, d.bottom + .5 * vm) : t, f.top);
  const cw = fenetreEl.clientWidth, ch = bot - top;
  cadre.style.marginBottom = Math.max(0, f.bottom - bot).toFixed(1) + 'px';
  if (cw && ch > 0) {
    const k = Math.min(cw / iw, ch / ih), l = x1, rt = iw - x2, t = y1, b = ih - y2, px = v => (k * v).toFixed(1) + 'px', pc = (v, d) => (100 * v / d).toFixed(2) + '%';
    const w = Math.min(cw / k, l + rt + (x2 - x1) * e0), h = Math.min(ch / k, t + b + (y2 - y1) * e1);
    Object.entries({ '--bw': px(w), '--bh': px(h), '--vt': px(t), '--vr': px(rt), '--vb': px(b), '--vl': px(l),
      '--st': pc(t, ih), '--sr': pc(rt, iw), '--sb': pc(b, ih), '--sl': pc(l, iw) }).forEach(([n, v]) => cadre.style.setProperty(n, v));
  }
  vueBaie();
}
// la vue dehors couvre la vitre, le sol en bas : vitre haute = le paysage (soleil à gauche, arbre à droite) et beaucoup de
// ciel ; vitre large (bandeau en portrait) = la scène large (x de -160 à 460), ciel et sol
function vueBaie() {
  const svg = $('.dehors-vue svg', fenetreEl), v = $('.vitre', fenetreEl);
  if (!svg || !v.clientWidth || !v.clientHeight) return;
  const a = v.clientWidth / v.clientHeight, H = Math.min(900, 300 / Math.min(a, 1)), W = Math.min(620, 270 * a);
  // portrait : la fille se tient devant le bas de la baie → la scène remonte (on voit plus de pelouse, y jusqu'à 420) pour
  // que le soleil et l'arbre restent au-dessus et à côté d'elle
  const yb = portrait() && a < 1.25 ? 420 : 300;
  svg.setAttribute('viewBox', a >= 1.25 ? `${150 - W / 2} 30 ${W} 270` : `0 ${yb - H} 300 ${H}`);
}
// la scène dehors à la même échelle en portrait qu'en paysage : écran haut = vue plus haute (350 unités) et plus étroite,
// centrée sur le chemin ; la fille y est plus petite (style.css) et reste à l'échelle de la clôture
function vueDehors() {
  const svg = $('.dehors-vue svg', dehorsEl), w = dehorsEl.clientWidth, h = dehorsEl.clientHeight;
  if (!svg || !w || !h) return;
  const a = w / h;
  svg.setAttribute('viewBox', a >= 1 ? '-110 40 520 260' : `${(150 - 175 * a).toFixed(1)} -50 ${(350 * a).toFixed(1)} 350`);
}
function peindre() {
  const imgs = { fond: `art/fond-${portrait() ? 'p' : 'l'}.webp`, fenetre: 'art/baie.webp', porte: 'art/porte-cadre.webp', armoire: 'art/armoire.webp',
    dehors: `art/dehors-${portrait() ? 'p' : 'l'}.webp` };
  Object.entries(imgs).forEach(([k, src]) => { const i = new Image(); i.onload = () => { document.body.classList.add('p-' + k); relayout(); }; i.src = src; });
  peindrePerso();
}
/* fille peinte (perso.js, tools/peint-perso.py) : quand ses deux atlas sont chargés, body.p-perso montre les calques peints
   (sinon le dessin reste) et ses zones, mesurées sur les vêtements peints, remplacent celles du dessin (taper pour enlever,
   point d'arrivée d'un habit, aide, bulle de pensée) */
function peindrePerso() {
  if (typeof PERSO === 'undefined') return;
  let n = 0;
  const ok = () => {
    if (++n < 2) return;
    Object.entries(PERSO.zoneBox).forEach(([z, b]) => {
      ZONE_BOX[z] = b;
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      ZONE_PT[z] = z === 'mains' ? [b[2] - 9, cy] : z === 'tete' ? [cx, b[1] + .45 * (b[3] - b[1])] : z === 'tenue' ? ZONE_PT[z] : [cx, cy];
    });
    ZONE_PT.bouche = [130, 113];
    document.body.classList.add('p-perso');
  };
  [PERSO_SRC, HABITS_SRC || 'art/habits.webp'].forEach(src => { const i = new Image(); i.onload = ok; i.src = src; });
}
function relayout() { poseSol(); meubleTranches(); wardrobeGrid(); baie(); vueDehors(); }

// grille de l'armoire selon l'orientation : recalculée à chaque resize (vrai ou émis par le kit), sans toucher aux habits
function wardrobeGrid(n = armoireEl.children.length) {
  if (!n) return;
  // le nombre de colonnes qui donne les plus grandes cases dans la place réelle de l'armoire (portrait comme paysage)
  const W = armoireEl.clientWidth || innerWidth, H = armoireEl.clientHeight || innerHeight;
  const gap = parseFloat(getComputedStyle(armoireEl).rowGap) || 0;   // les rangées sont séparées : sans compter l'écart, 6 rangées passaient sous 12 vmin
  let cols = 1, best = 0;
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(W / c, (H - (r - 1) * gap) / r); if (s > best + .5) { best = s; cols = c; } }
  armoireEl.style.setProperty('--cols', cols);
  armoireEl.style.setProperty('--rows', Math.ceil(n / cols));
}
addEventListener('resize', relayout);
function buildWardrobe(ids = wardrobeFor()) {
  armoireEl.replaceChildren(...ids.map(id => {
    const d = el('div', 'habit', art(id)); d.dataset.id = id;
    Scope.run(() => drag(d, { target: () => persoEl, onDrop: () => toggle(id) }));
    return d;
  }));
  meubleTranches(); wardrobeGrid(ids.length);
  popIn($$('.habit', armoireEl), .1, .06);
}

/* ====== Le personnage ====== */
let faceNow = 'neutre';
function setFace(name, instant = false) {
  if (name === faceNow && !instant) return;
  faceNow = name;
  $$('.face', persoEl).forEach(f => {
    const on = f.dataset.face === name;
    if (instant) gsap.set(f, { autoAlpha: on ? 1 : 0 }); else gsap.to(f, { autoAlpha: on ? 1 : 0, duration: .15 });
  });
}
/* visage « en attendant » : petite moue s'il fait froid et qu'il n'est pas encore couvert */
function idleFace() {
  const cold = temp() === 'froid';
  return cold && needs().some(g => !g.some(id => wornIds().includes(id))) ? 'moue' : 'neutre';
}
/* il regarde la fenêtre (toujours à sa gauche) */
function lookAtWindow() { Scope.run(() => gsap.fromTo($$('.pupils', persoEl), { x: 0 }, { x: -3, duration: .4, delay: .3 })); }

/* ====== Aide : seulement sur le bouton 👆 (kit, dans la bande du haut) ======
   L'aide ne vient jamais seule (Alban, 06/12/2026) : SETTINGS.aideS s sans rien faire → seul le bouton bouge.
   Bouton au bout de la bande (après les étoiles). Une tape dessus → l'indispensable qui manque (ou le contresens à enlever, ou la porte) brille et sautille, jusqu'au prochain geste. */
const aide = window.TheaKit && TheaKit.help ? TheaKit.help({ into: $('.bar'), idle: SETTINGS.aideS, onAsk: () => showHelp() })
  : { arm() {}, stop() {} };
let helpCalls = [], helpTween = null;
function helpTargets() {
  const worn = wornIds(), w = WEATHERS[game.weather];
  const bad = worn.filter(id => w.bad[id] || CLOTHES[id].alwaysBad);
  if (bad.length) return bad.map(slotOf).filter(Boolean);
  const miss = needs().find(g => !g.some(id => worn.includes(id)));
  if (miss) return miss.map(slotOf).filter(Boolean);
  return [porteEl];
}
function clearHelp() {
  helpCalls.forEach(c => c.kill()); helpCalls = [];
  if (helpTween) { helpTween.progress(1).kill(); helpTween = null; }
  $$('.aide').forEach(n => n.classList.remove('aide'));
  aide.stop();
}
function armHelp() {
  clearHelp();
  if (game.phase !== 'habille') return aide.stop();
  aide.arm();
}
function showHelp() {
  if (game.phase !== 'habille' || helpTween) return;
  const t = helpTargets(); t.forEach(n => n.classList.add('aide'));
  helpTween = gsap.to(t, { y: -vm(1.5), duration: .3, repeat: -1, yoyo: true, repeatDelay: .4, ease: 'power1.out' });
  // projecteur + main du kit (Alban, 07/12/2026 : l'aide doit montrer clairement quoi faire)
  if (!window.TheaKit || !TheaKit.show || !t.length) return;
  const worn = wornIds(), w = WEATHERS[game.weather];
  const removing = worn.some(id => w.bad[id] || CLOTHES[id].alwaysBad);
  if (t[0] === porteEl || removing) TheaKit.show({ on: t, tap: t[0], pad: 1 });   // sortir / enlever : une tape
  else TheaKit.show({ on: [...t, persoEl], from: t[0], to: persoEl, pad: 1 });   // mettre : glisser sur le personnage
}

/* ====== Étoiles (gardées sur la tablette) ====== */
function loadStars() { try { game.stars = +localStorage.getItem('habille.etoiles') || 0; } catch (e) { game.stars = 0; } }
function saveStars() { try { localStorage.setItem('habille.etoiles', game.stars); } catch (e) { /* pas grave */ } }
function drawStars() {
  const big = Math.floor(game.stars / 5), small = game.stars % 5;
  etoilesEl.replaceChildren(
    ...Array.from({ length: Math.min(big, 4) }, () => el('span', 'gros', STAR('#ffb703'))), // 4 grosses au plus : la bande reste dans l'écran
    ...Array.from({ length: small }, () => el('span', '', STAR('#ffd23f'))));
}
function addStar(from) {
  game.stars++; saveStars();
  const to = centerOf(etoilesEl);
  const gift = BONUS.find(b => b.stars === game.stars && ICON[`${b.id}@${b.skin}`]);
  fly(STAR('#ffd23f'), from, { x: to.x + vm(4), y: to.y }, { size: 9, dur: .8, endScale: .6 }).then(() => {
    drawStars(); pop(etoilesEl.lastChild);
    if (gift) showGift(gift);
  });
}
/* accessoires bonus gagnés : SKINS[id] = 'id@skin' (lu par art.js). Renvoie vrai si ça a changé. */
function applySkins() {
  const before = JSON.stringify(SKINS);
  Object.keys(SKINS).forEach(k => delete SKINS[k]);
  BONUS.forEach(b => { if (game.stars >= b.stars && ICON[`${b.id}@${b.skin}`]) SKINS[b.id] = `${b.id}@${b.skin}`; });
  return JSON.stringify(SKINS) !== before;
}
/* un nouvel accessoire : il apparaît en grand au milieu, tourne, scintille */
function showGift(b) {
  game.lastGift = b.id;
  const g = el('div', 'flyer cadeau', `<svg viewBox="0 0 100 100">${relief(ICON[`${b.id}@${b.skin}`])}</svg>`); fx.appendChild(g);
  g.style.width = g.style.height = '34vmin';
  sound('ding');
  Scope.run(() => gsap.timeline({ onComplete: () => g.remove() })
    .fromTo(g, { x: innerWidth / 2, y: innerHeight / 2, xPercent: -50, yPercent: -50, scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: .6, ease: 'back.out(2)' })
    .add(() => sparkle(innerWidth / 2, innerHeight / 2, 14))
    .to(g, { rotation: 8, duration: .3, yoyo: true, repeat: 3 })
    .to(g, { scale: 0, opacity: 0, duration: .4 }, '+=.3'));
}

/* ====== Niveau (1, 2, 3 pastilles dans la bande du haut ; gardé sur la tablette) ====== */
const niveauxEl = $('.niveaux');
function drawLevels() {
  niveauxEl.replaceChildren(...Object.keys(LEVELS).map(Number).map(n => {
    const b = el('button', 'niveau' + (n === game.level ? ' on' : ''), '<span></span>'.repeat(n));
    b.setAttribute('aria-label', 'Niveau ' + n);
    b.onclick = () => { if (n === game.level || game.phase !== 'habille') return bump(b);
      game.level = n; try { localStorage.setItem('habille.niveau', n); } catch (e) { /* pas grave */ }
      drawLevels(); game.last = null; startRound(); };
    return b;
  }));
}

/* ====== Démarrage ====== */
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  game.forced = h.get('w');
  let saved = 0; try { saved = +localStorage.getItem('habille.niveau'); } catch (e) { /* pas grave */ }
  const n = +h.get('n'); game.level = LEVELS[n] ? n : LEVELS[saved] ? saved : 1;
}
['contextmenu', 'gesturestart', 'gesturechange', 'dblclick', 'selectstart', 'dragstart'].forEach(t =>
  document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });

let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) { /* pas grave */ }
}
document.addEventListener('pointerdown', keepAwake);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

if (window.TheaKit) TheaKit.dock($('.bar .kit'));
persoEl.innerHTML = characterSVG();
porteEl.innerHTML = doorSVG();
peindre(); poseSol(); meubleTranches();
bindGestures();
window.addEventListener('hashchange', () => { readHash(); game.round = 0; game.last = null; startRound(); });
readHash(); drawStars(); drawLevels();
startRound();
