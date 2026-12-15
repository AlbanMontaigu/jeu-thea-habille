/* ====== Habille-moi : sortie, conséquences drôles, réussites ======
   Il n'y a jamais de « faux » : une tenue qui ne va pas donne une petite scène drôle dehors (GAGS),
   il rentre tout seul, se remet (AFTER), et l'indispensable qui manquait clignote dans l'armoire.
   Une tenue réussie donne une scène joyeuse (WINS), une étoile, des confettis, puis le temps suivant.
   Chaque scène reçoit la timeline de la sortie et y ajoute ses étapes. Chargé avant game.js. */

/* La tenue va-t-elle ? Un indispensable qui manque d'abord (c'est la leçon), puis un contresens. */
function verdict() {
  const w = WEATHERS[game.weather], worn = wornIds(), ng = needs();
  const badGag = id => w.bad[id] || CLOTHES[id].alwaysBad;
  const bad = worn.filter(badGag); // les contresens retournent dans l'armoire au retour, dans tous les cas
  for (let i = 0; i < ng.length; i++) {
    if (ng[i].some(id => worn.includes(id))) continue;
    const zone = CLOTHES[ng[i][0]].zone, occ = game.worn[zone], fix = ng[i].filter(id => CLOTHES[id]);
    if (occ && badGag(occ)) return { gag: badGag(occ), fix, remove: bad, zone };        // un contresens à sa place : SA conséquence
    if (occ && missGag(i) === 'oups') continue;                                          // il a quelque chose à cet endroit : pas en sous-vêtements
    return { gag: missGag(i), fix, remove: bad, zone };
  }
  if (bad.length) return { gag: badGag(bad[0]), fix: [], remove: bad, zone: CLOTHES[bad[0]].zone, item: bad[0] };
  return { win: w.win };
}

const leaf = () => $('.battant', porteEl);

function goOut() {
  game.phase = 'dehors'; clearHelp();
  $$('.tube').forEach(n => n.remove());
  const v = verdict(), d = centerOf(porteEl), p = centerOf(persoEl);
  const dy = porteEl.getBoundingClientRect().bottom - persoEl.getBoundingClientRect().bottom; // la porte est au fond, sur le mur
  sound('door');
  Scope.run(() => gsap.timeline()
    .to(leaf(), { scaleX: .15, transformOrigin: '0% 50%', duration: .3, ease: 'power2.out' })
    .to(persoEl, { x: d.x - p.x, y: dy, scale: .6, autoAlpha: 0, transformOrigin: '50% 100%', duration: .6, ease: 'power1.in' })
    .add(Scope.bind(() => outside(v))));
}

/* la scène dehors : il arrive de la gauche, puis la scène drôle ou joyeuse */
function outside(v) {
  $('.dehors-vue', dehorsEl).innerHTML = outsideSVG(look(), game.season, true);
  $('.dehors-deco', dehorsEl).replaceChildren();
  $('.dehors-perso', dehorsEl).appendChild(persoEl);
  dehorsEl.classList.remove('hidden'); document.body.dataset.phase = 'dehors';
  vueDehors();
  setFace('neutre');
  game.lastScene = v.win || v.gag;
  const tl = gsap.timeline();
  tl.fromTo(persoEl, { x: -innerWidth * .6, y: 0, scale: 1, rotation: 0, autoAlpha: 1 }, { x: 0, duration: .8, ease: 'power2.out' })
    .fromTo(persoEl, { rotation: -4 }, { rotation: 4, duration: .1, repeat: 5, yoyo: true, transformOrigin: '50% 100%' }, 0)
    .set(persoEl, { rotation: 0 });
  (v.win ? WINS[v.win] : GAGS[v.gag])(tl);
  tl.add(Scope.bind(() => feel(v)), .9); // ce qu'il ressent, en images
  if (v.win) tl.add(Scope.bind(() => win()), '+=.2');
  else tl.add(Scope.bind(() => comeBack(v)), `+=${SETTINGS.outsideS / 3}`);
}

/* ====== Ce qu'il ressent dehors, en images (aucun mot) ======
   Conséquence drôle : une bulle de pensée à côté de lui, avec l'émoticône de ce qu'il ressent et le dessin du vêtement
   qui lui manque (ou de celui qui ne va pas), plus un cercle qui pulse sur la partie du corps concernée.
   Réussite : des cœurs qui montent. La bulle ne touche jamais le personnage (test de chevauchement). */
const FEEL = { trempe: '💧', splotch: '💦', grelotte: '🥶', atchoum: '🤧', ebloui: '😣', sueur: '🥵', brule: '🔥',
  pue: '🤢', palmes: '😵', oups: '😳', aie: '🤕' };
function feel(v) {
  if (v.win) {
    const h = zonePoint('tete');
    Scope.run(() => ['❤️', '😄', '❤️', '💛', '❤️'].forEach((e, i) => {
      const c = el('div', 'coeur', e); fx.appendChild(c);
      gsap.fromTo(c, { x: h.x + (i - 2) * vm(6), y: h.y - vm(8), xPercent: -50, yPercent: -50, scale: .3, opacity: 0 },
        { y: h.y - vm(26), scale: 1, opacity: 1, duration: .9, delay: i * .15, ease: 'back.out(2)',
          onComplete: () => gsap.to(c, { opacity: 0, duration: .5, delay: .6, onComplete: () => c.remove() }) });
    }));
    return;
  }
  const deco = $('.dehors-deco', dehorsEl), d = deco.getBoundingClientRect(), body = $('.body', persoEl).getBoundingClientRect();
  const show = v.fix[0] || v.item;
  const b = el('div', 'pensee', `<span class="emo">${FEEL[v.gag] || '😕'}</span>${show ? `<span class="besoin">${art(show)}</span>` : ''}`);
  deco.appendChild(b);
  const W = b.offsetWidth, H = b.offsetHeight, gap = vm(8), pad = vm(2);
  const clamp = (x, a, z) => Math.max(a, Math.min(z, x));
  let left, top;
  if (d.right - body.right - gap - pad >= W) { left = body.right - d.left + gap; top = clamp(body.top - d.top, pad, d.height - H - pad); }           // à droite
  else if (body.top - d.top - gap / 2 - pad >= H) { left = clamp(body.left - d.left + body.width / 2 - W / 2, pad, d.width - W - pad); top = body.top - d.top - H - gap / 2; } // au-dessus
  else { left = pad; top = pad; }                                                                                                                     // en dernier recours
  gsap.set(b, { left, top });
  popIn(b);
  Scope.run(() => gsap.to($('.emo', b), { scale: 1.15, duration: .4, yoyo: true, repeat: 5, ease: 'sine.inOut' }));
  // le cercle sur la partie du corps (tête, mains, pieds…)
  if (v.zone && ZONE_PT[v.zone]) {
    const p = zonePoint(v.zone), r = el('div', 'douleur'); fx.appendChild(r);
    Scope.run(() => gsap.fromTo(r, { x: p.x, y: p.y, xPercent: -50, yPercent: -50, scale: .4, opacity: 1 },
      { scale: 1.6, opacity: 0, duration: .9, repeat: 2, ease: 'power1.out', onComplete: () => r.remove() }));
  }
}

/* remet le personnage dans la chambre (fin de sortie, ou nouvelle manche) */
function backInside() {
  if (persoEl.parentNode !== placeEl) placeEl.appendChild(persoEl);
  dehorsEl.classList.add('hidden'); delete document.body.dataset.phase;
}

/* il rentre tout seul par la porte, se remet de sa mésaventure, et on répare */
function comeBack(v) {
  gsap.timeline()
    .to(persoEl, { autoAlpha: 0, duration: .25 })
    .add(Scope.bind(() => {
      backInside();
      const dx = centerOf(porteEl).x - centerOf(placeEl).x, dy = porteEl.getBoundingClientRect().bottom - placeEl.getBoundingClientRect().bottom;
      const tl = gsap.timeline();
      tl.set(leaf(), { scaleX: .15, transformOrigin: '0% 50%' })
        .fromTo(persoEl, { x: dx, y: dy, scale: .6, autoAlpha: 0, transformOrigin: '50% 100%' }, { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: .6, ease: 'power1.out' })
        .to(leaf(), { scaleX: 1, duration: .3 });
      if (AFTER[v.gag]) AFTER[v.gag](tl);
      tl.add(Scope.bind(() => {
        v.remove.forEach(takeOff);
        game.phase = 'habille';
        setFace(idleFace());
        armHelp();
        v.fix.map(slotOf).filter(Boolean).forEach(s => s.classList.add('aide')); // ce qui manquait clignote
      }));
    }));
}

/* réussite : étoile, bruitage, confettis, puis le temps suivant */
function win() {
  sound('ding'); party();
  addStar(zonePoint('tete'));
  later(1.8, startRound);
}

/* gouttes de pluie qui tombent sur sa tête */
function rainOn(n = 14) {
  const h = zonePoint('tete');
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const d = el('div', 'drop'); fx.appendChild(d);
      gsap.fromTo(d, { x: h.x + rand(-vm(10), vm(10)), y: h.y - vm(30), xPercent: -50 },
        { y: h.y + rand(-vm(2), vm(4)), duration: .45, delay: i * .06, ease: 'power1.in', onComplete: () => d.remove() });
    }
  });
}

/* petits nuages de souffle qui sortent de sa bouche (il a froid) */
function puffs(n = 3, to = null) {
  const m = zonePoint('bouche');
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const p = el('div', 'puff'); fx.appendChild(p);
      const dx = to ? to.x - m.x : rand(-vm(4), vm(4)), dy = to ? to.y - m.y : -vm(10);
      gsap.fromTo(p, { x: m.x, y: m.y, xPercent: -50, yPercent: -50, scale: .4, opacity: .9 },
        { x: m.x + dx, y: m.y + dy, scale: 1.6, opacity: 0, duration: .9, delay: i * .35, ease: 'power1.out', onComplete: () => p.remove() });
    }
  });
}
/* il grelotte (tout le corps tremble vite) */
const shiver = (tl, d = 1, pos) => tl.to(persoEl, { keyframes: { x: [0, -4, 4, -4, 4, -3, 3, 0] }, duration: .35, repeat: Math.round(d / .35) - 1, ease: 'none' }, pos);

/* petites vagues de chaleur qui montent (de la tête, ou des pieds sur le sol brûlant) */
function heatWaves(from = zonePoint('tete'), n = 3, color = '#ff8c1a') {
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const v = el('div', 'vague', `<svg viewBox="0 0 20 40"><path d="M10 38 Q2 30 10 22 Q18 14 10 6" stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`);
      fx.appendChild(v);
      gsap.fromTo(v, { x: from.x + (i - (n - 1) / 2) * vm(5), y: from.y - vm(4), xPercent: -50, yPercent: -50, opacity: 1 },
        { y: from.y - vm(16), opacity: 0, duration: .9, delay: i * .12, ease: 'power1.out', onComplete: () => v.remove() });
    }
  });
}

/* ====== Conséquences drôles (dehors) ====== */
const GAGS = {
  /* pas de parapluie ni de ciré sous la pluie : trempé, cheveux collés, goutte au bout du nez */
  trempe(tl) {
    tl.add(() => rainOn(), '+=.1')
      .add(() => { setFace('trempe'); sound('splash'); }, '+=.9')
      .to($$('.wet', persoEl), { autoAlpha: 1, duration: .3 }, '<')
      .to($$('.couette', persoEl), { rotation: -30, transformOrigin: '90% 8%', duration: .6, ease: 'bounce.out' }, '<')
      .fromTo($$('.nose-drop', persoEl), { scale: .5, transformOrigin: '50% 0%' }, { scale: 1.3, duration: .35, repeat: 3, yoyo: true }, '<.2');
  },
  /* sandales, baskets ou pieds nus dans la flaque : SPLOTCH, les pieds trempés */
  splotch(tl) {
    tl.add(() => { const f = el('div', 'flaque'); $('.dehors-deco', dehorsEl).appendChild(f); popIn(f); })
      .to(persoEl, { y: -vm(10), duration: .3, ease: 'power2.out' }, '+=.3')
      .to(persoEl, { y: 0, duration: .25, ease: 'power2.in' })
      .add(() => { const f = zonePoint('pieds'); splash(f.x, f.y, 16); sound('splash'); setFace('trempe'); })
      .to($$('.wet-feet', persoEl), { autoAlpha: 1, duration: .2 }, '<')
      .to(persoEl, { keyframes: { scaleY: [1, .92, 1.04, 1] }, duration: .4, transformOrigin: '50% 100%' })
      .to({}, { duration: .5 });
  },
  /* chaussures fermées sans chaussettes : ça sent mauvais ! petites vagues vertes, il se bouche le nez */
  pue(tl) {
    tl.add(() => setFace('perplexe'), '+=.4');
    for (let i = 0; i < 3; i++) tl.add(() => heatWaves(zonePoint('pieds'), 3, '#7bc043'), `+=${i ? .45 : 0}`);
    tl.to(persoEl, { keyframes: { rotation: [0, -5, 5, 0] }, duration: .6, transformOrigin: '50% 100%' })
      .add(() => setFace('moue'))
      .to({}, { duration: .5 });
  },
  /* oublié le haut ou le bas : il se regarde… oups, il est en culotte ! tout rouge, il trépigne */
  oups(tl) {
    tl.add(() => setFace('perplexe'), '+=.2')
      .to(persoEl, { rotation: 5, duration: .35, transformOrigin: '50% 100%' })
      .add(() => setFace('gene'), '+=.25')
      .to(persoEl, { rotation: 0, scaleX: .92, scaleY: .96, duration: .2 })
      .to(persoEl, { x: -vm(2), duration: .08, yoyo: true, repeat: 7 })
      .to(persoEl, { scaleX: 1, scaleY: 1, x: 0, duration: .2 })
      .to({}, { duration: .4 });
  },
  /* pieds nus : aïe, un caillou ! il sautille sur un pied */
  aie(tl) {
    const deco = $('.dehors-deco', dehorsEl);
    tl.add(() => { const c = el('div', 'caillou'); deco.appendChild(c); const f = zonePoint('pieds'), d = deco.getBoundingClientRect();
      gsap.set(c, { left: f.x - d.left - vm(4), top: f.y - d.top - vm(1) }); })
      .add(() => setFace('trempe'), '+=.3');
    for (let i = 0; i < 4; i++) {
      tl.to(persoEl, { y: -vm(5), rotation: 8, duration: .16, transformOrigin: '50% 100%' })
        .to(persoEl, { y: 0, rotation: 4, duration: .14 })
        .add(() => { const f = zonePoint('pieds'); sparkle(f.x, f.y, 4); });
    }
    tl.to(persoEl, { rotation: 0, duration: .2 });
  },
  /* avec des palmes : il avance en canard, flap flap… et pouf, il tombe (tout doucement) */
  palmes(tl) {
    tl.add(() => setFace('perplexe'), '+=.2');
    for (let i = 0; i < 4; i++) tl.to(persoEl, { rotation: i % 2 ? 7 : -7, x: `+=${vm(2.5)}`, duration: .2, transformOrigin: '50% 100%' }).add(() => sound('pop'));
    tl.to(persoEl, { rotation: -70, duration: .35, ease: 'power2.in' })
      .add(() => { setFace('trempe'); const f = zonePoint('pieds'); sparkle(f.x, f.y, 6); })
      .to(persoEl, { rotation: 0, x: 0, duration: .6, ease: 'back.out(1.5)' }, '+=.6')
      .add(() => setFace('moue'));
  },
  /* pas de lunettes ni de casquette au soleil : il plisse les yeux, main en visière, il cherche à voir */
  ebloui(tl) {
    tl.add(() => setFace('ebloui'), '+=.3')
      .to($$('.arm-d, .hand-d', persoEl), { autoAlpha: 0, duration: .1 }, '<')
      .to($$('.visor', persoEl), { autoAlpha: 1, duration: .1 }, '<')
      .fromTo($$('.visor', persoEl), { rotation: 25, svgOrigin: '154 162' }, { rotation: 0, duration: .35, ease: 'back.out(2)' }, '<')
      .to(persoEl, { keyframes: { x: [0, -vm(4), vm(4), 0] }, duration: 1.4, ease: 'sine.inOut' })
      .to({}, { duration: .3 });
  },
  /* manteau, bonnet… sous le grand soleil : tout rouge, il transpire, il s'évente */
  sueur(tl) {
    tl.add(() => { setFace('sueur'); heatWaves(); }, '+=.3')
      .to($$('.fan', persoEl), { autoAlpha: 1, duration: .1 }, '<')
      .fromTo($$('.fan', persoEl), { rotation: -18, svgOrigin: '60 160' }, { rotation: 18, duration: .16, repeat: 9, yoyo: true, ease: 'sine.inOut' }, '<')
      .fromTo($$('.sweat', persoEl), { y: 0, opacity: 1 }, { y: 12, opacity: 0, duration: .55, repeat: 2 }, '<')
      .add(() => heatWaves(), '-=.8');
  },
  /* pieds nus ou mauvaises chaussures sur le sol brûlant : il sautille d'un pied sur l'autre */
  brule(tl) {
    tl.add(() => setFace('sueur'), '+=.2');
    for (let i = 0; i < 5; i++) {
      tl.to(persoEl, { y: -vm(4), rotation: i % 2 ? 7 : -7, duration: .14, transformOrigin: '50% 100%', ease: 'power1.out' })
        .to(persoEl, { y: 0, rotation: 0, duration: .12, ease: 'power1.in' })
        .add(() => heatWaves(zonePoint('pieds'), 2));
    }
  },
  /* pas de pull ou pieds nus quand il fait frais : il éternue, ATCHOUM */
  atchoum(tl) {
    tl.add(() => setFace('moue'), '+=.3');
    shiver(tl, .7);
    tl.to(persoEl, { rotation: -7, duration: .5, transformOrigin: '50% 100%', ease: 'power1.out' }) // il prend son élan…
      .add(() => setFace('trempe'))
      .to(persoEl, { rotation: 9, duration: .12, ease: 'power3.in' })                                // …ATCHOUM
      .add(() => { const n = zonePoint('joues'); splash(n.x, n.y, 10, false); sound('shake'); })
      .to(persoEl, { rotation: 0, duration: .4, ease: 'elastic.out(1, .4)' })
      .add(() => setFace('moue'))
      .to({}, { duration: .4 });
  },
  /* pas de bonnet, de manteau, de moufles ou d'après-ski dans la neige : nez rouge, glaçon, il grelotte */
  grelotte(tl) {
    tl.add(() => setFace('grelotte'), '+=.4')
      .fromTo($$('.icicle', persoEl), { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: .6, ease: 'back.out(2)' }, '<');
    shiver(tl, 1.4, '<');
    tl.add(() => puffs(3));
  },
};

/* ====== De retour dans la chambre ====== */
const AFTER = {
  oups(tl) { tl.add(() => setFace('moue')); },
  /* il s'ébroue comme un chien */
  trempe(tl) {
    tl.to(persoEl, { keyframes: { rotation: [0, -9, 9, -9, 9, -6, 6, 0] }, duration: .8, ease: 'none', transformOrigin: '50% 100%' })
      .add(() => { const h = zonePoint('tete'); splash(h.x, h.y, 16, false); sound('shake'); }, '<')
      .add(() => { const h = zonePoint('haut'); splash(h.x, h.y, 12, false); }, '<.35')
      .to($$('.wet', persoEl), { autoAlpha: 0, duration: .4 })
      .to($$('.couette', persoEl), { rotation: 0, duration: .4, ease: 'back.out(2)' }, '<')
      .add(() => setFace('moue'));
  },
  /* il vide l'eau de ses chaussures, un pied puis l'autre */
  splotch(tl) {
    tl.add(() => setFace('moue'));
    [-1, 1].forEach(side => {
      tl.to(persoEl, { rotation: 8 * side, duration: .2, transformOrigin: '50% 100%' })
        .add(() => { const f = zonePoint('pieds'); for (let i = 0; i < 6; i++) later(i * .06, () => splash(f.x - side * vm(5), f.y, 3)); })
        .to(persoEl, { rotation: 0, duration: .25 }, '+=.45');
    });
    tl.to($$('.wet-feet', persoEl), { autoAlpha: 0, duration: .3 });
  },
  /* il baisse la main et se frotte les yeux */
  ebloui(tl) {
    tl.to($$('.visor', persoEl), { autoAlpha: 0, duration: .15 })
      .to($$('.arm-d, .hand-d', persoEl), { autoAlpha: 1, duration: .15 }, '<')
      .add(() => setFace('moue'));
  },
  /* il range l'éventail et s'essuie le front */
  sueur(tl) {
    tl.to($$('.fan', persoEl), { autoAlpha: 0, duration: .2 })
      .to(persoEl, { keyframes: { rotation: [0, -4, 4, 0] }, duration: .5, transformOrigin: '50% 100%' })
      .add(() => setFace('moue'));
  },
  /* il se frotte le nez, et un petit frisson */
  atchoum(tl) {
    shiver(tl, .35);
    tl.add(() => setFace('moue'));
  },
  /* il souffle sur ses doigts pour les réchauffer, puis ça va mieux */
  grelotte(tl) {
    shiver(tl, .7);
    tl.add(() => puffs(4, zonePoint('mains')))
      .to($$('.icicle', persoEl), { scaleY: 0, duration: .5 }, '+=1')
      .add(() => setFace('moue'));
  },
};

/* ====== Scènes joyeuses (dehors) ====== */
const WINS = {
  /* il saute dans les flaques */
  flaques(tl) {
    tl.add(() => setFace('sourire'), '+=.1');
    for (let i = 0; i < 3; i++) {
      tl.to(persoEl, { y: -vm(9), duration: .28, ease: 'power2.out' })
        .to(persoEl, { y: 0, duration: .24, ease: 'power2.in' })
        .add(() => { const f = zonePoint('pieds'); splash(f.x, f.y, 12); sound('splash'); });
    }
  },
  /* il mange une glace, trois coups de langue */
  glace(tl) {
    const g = $$('.glace', persoEl), b = $$('.boule', persoEl);
    tl.add(() => setFace('sourire'))
      .to(g, { autoAlpha: 1, duration: .1 })
      .fromTo(g, { scale: 0, svgOrigin: '87 246' }, { scale: 1, duration: .4, ease: 'back.out(2.5)' }, '<')
      .to(g, { x: 30, y: -84, duration: .45, ease: 'power2.out' });
    for (let i = 0; i < 3; i++) {
      tl.to(g, { x: 38, y: -92, duration: .12, yoyo: true, repeat: 1 })
        .to(b, { scale: 1 - (i + 1) * .18, svgOrigin: '87 222', duration: .2 }, '<.1')
        .add(() => sound('pop'), '<');
    }
    tl.to(persoEl, { y: -vm(5), duration: .2, yoyo: true, repeat: 1 });
  },
  /* il fait des bulles de savon */
  bulles(tl) {
    tl.add(() => setFace('sourire'));
    for (let k = 0; k < 3; k++) {
      tl.add(() => {
        const m = zonePoint('bouche');
        for (let i = 0; i < 5; i++) {
          const bu = el('div', 'bulle'); fx.appendChild(bu);
          const s = rand(.6, 1.5);
          gsap.fromTo(bu, { x: m.x + vm(4), y: m.y, xPercent: -50, yPercent: -50, scale: .2 },
            { x: m.x + rand(vm(6), vm(30)), y: m.y - rand(vm(10), vm(35)), scale: s, duration: rand(1, 1.6), delay: i * .1, ease: 'sine.out',
              onComplete() { sparkle(gsap.getProperty(bu, 'x'), gsap.getProperty(bu, 'y'), 4); bu.remove(); } });
        }
        sound('pop');
      }, k ? '+=.5' : '+=.1');
    }
    tl.to({}, { duration: 1.4 });
  },
  /* le vent fait monter son cerf-volant */
  'cerf-volant'(tl) {
    const deco = $('.dehors-deco', dehorsEl);
    const k = el('div', 'cerf-volant', kiteSVG()); deco.appendChild(k);
    const f = el('div', 'ficelle', '<svg><path stroke="#555" stroke-width="2" fill="none"/></svg>'); deco.appendChild(f);
    const string = () => { // de sa main droite au bas du cerf-volant, avec un peu de mou
      const d = deco.getBoundingClientRect(), h = zonePoint('mains'), kr = k.getBoundingClientRect();
      const kx = kr.left + kr.width / 2 - d.left, ky = kr.top + kr.height * .35 - d.top, hx = h.x - d.left, hy = h.y - d.top;
      $('path', f).setAttribute('d', `M${hx} ${hy} Q${(hx + kx) / 2 + vm(4)} ${(hy + ky) / 2 + vm(8)} ${kx} ${ky}`);
    };
    tl.eventCallback('onUpdate', string);
    tl.add(() => setFace('sourire'))
      .fromTo(k, { x: -vm(30), y: vm(40), scale: .3, rotation: -30 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 1.1, ease: 'power2.out' })
      .to(persoEl, { y: -vm(4), duration: .18, yoyo: true, repeat: 3 }, '<.2')
      .to(k, { rotation: 10, x: vm(3), duration: .45, yoyo: true, repeat: 3, ease: 'sine.inOut' })
      .add(() => sparkle(centerOf(k).x, centerOf(k).y, 8), '<');
  },
  /* il glisse sur la flaque gelée */
  glissade(tl) {
    const ice = el('div', 'glace-sol'); $('.dehors-deco', dehorsEl).appendChild(ice);
    tl.add(() => setFace('sourire'))
      .from(ice, { scaleX: 0, duration: .3 })
      .to(persoEl, { x: -vm(18), rotation: -8, duration: .6, ease: 'power1.inOut', transformOrigin: '50% 100%' })
      .to(persoEl, { x: vm(18), rotation: 8, duration: .9, ease: 'power1.inOut' })
      .add(() => { const f = zonePoint('pieds'); sparkle(f.x, f.y, 6); }, '<.4')
      .to(persoEl, { x: 0, rotation: 0, duration: .6, ease: 'power1.inOut' })
      .to(persoEl, { y: -vm(5), duration: .2, yoyo: true, repeat: 1 });
  },
  /* il fait un bonhomme de neige : trois boules qui roulent en place, puis la déco */
  bonhomme(tl) {
    const b = el('div', 'bonhomme', snowmanSVG()); $('.dehors-deco', dehorsEl).appendChild(b);
    gsap.set($$('.b1, .b2, .b3, .deco', b), { scale: 0, transformOrigin: '50% 100%' });
    tl.add(() => setFace('sourire'))
      .to(persoEl, { x: -vm(14), duration: .4, ease: 'power1.out' });
    $$('.b1, .b2, .b3, .deco', b).forEach(part => {
      tl.to(part, { scale: 1, duration: .35, ease: 'back.out(2.5)' })
        .add(() => sound('pop'), '<')
        .to(persoEl, { y: -vm(3), duration: .12, yoyo: true, repeat: 1 }, '<');
    });
    tl.add(() => sparkle(centerOf(b).x, centerOf(b).y, 10));
  },
};
