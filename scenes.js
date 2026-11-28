/* ====== Habille-moi : sortie, conséquences drôles, réussites ======
   Il n'y a jamais de « faux » : une tenue qui ne va pas donne une petite scène drôle dehors (GAGS),
   il rentre tout seul, se remet (AFTER), et l'indispensable qui manquait clignote dans l'armoire.
   Une tenue réussie donne une scène joyeuse (WINS), une étoile, des confettis, puis le temps suivant.
   Chaque scène reçoit la timeline de la sortie et y ajoute ses étapes. Chargé avant game.js. */

/* La tenue va-t-elle ? Un indispensable qui manque d'abord (c'est la leçon), puis un contresens. */
function verdict() {
  const w = WEATHERS[game.weather], worn = wornIds(), ng = needs();
  for (let i = 0; i < ng.length; i++)
    if (!ng[i].some(id => worn.includes(id))) return { gag: w.miss[i], fix: ng[i].filter(id => CLOTHES[id]), remove: [] };
  const bad = worn.filter(id => w.bad[id]);
  if (bad.length) return { gag: w.bad[bad[0]], fix: [], remove: bad };
  return { win: w.win };
}

const leaf = () => $('.battant', porteEl);

function goOut() {
  game.phase = 'dehors'; clearHelp();
  const v = verdict(), d = centerOf(porteEl), p = centerOf(persoEl);
  sound('door');
  Scope.run(() => gsap.timeline()
    .to(leaf(), { scaleX: .15, transformOrigin: '0% 50%', duration: .3, ease: 'power2.out' })
    .to(persoEl, { x: d.x - p.x, scale: .8, autoAlpha: 0, duration: .5, ease: 'power1.in' })
    .add(Scope.bind(() => outside(v))));
}

/* la scène dehors : il arrive de la gauche, puis la scène drôle ou joyeuse */
function outside(v) {
  $('.dehors-vue', dehorsEl).innerHTML = outsideSVG(game.weather, game.season, true);
  $('.dehors-perso', dehorsEl).appendChild(persoEl);
  dehorsEl.classList.remove('hidden'); document.body.dataset.phase = 'dehors';
  setFace('neutre');
  game.lastScene = v.win || v.gag;
  const tl = gsap.timeline();
  tl.fromTo(persoEl, { x: -innerWidth * .6, y: 0, scale: 1, rotation: 0, autoAlpha: 1 }, { x: 0, duration: .8, ease: 'power2.out' })
    .fromTo(persoEl, { rotation: -4 }, { rotation: 4, duration: .1, repeat: 5, yoyo: true, transformOrigin: '50% 100%' }, 0)
    .set(persoEl, { rotation: 0 });
  (v.win ? WINS[v.win] : GAGS[v.gag])(tl);
  if (v.win) tl.add(Scope.bind(() => win()), '+=.2');
  else tl.add(Scope.bind(() => comeBack(v)), `+=${SETTINGS.outsideS / 3}`);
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
      const dx = centerOf(porteEl).x - centerOf(placeEl).x;
      const tl = gsap.timeline();
      tl.set(leaf(), { scaleX: .15, transformOrigin: '0% 50%' })
        .fromTo(persoEl, { x: dx, scale: .8, autoAlpha: 0 }, { x: 0, scale: 1, autoAlpha: 1, duration: .5, ease: 'power1.out' })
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
};

/* ====== De retour dans la chambre ====== */
const AFTER = {
  /* il s'ébroue comme un chien */
  trempe(tl) {
    tl.to(persoEl, { keyframes: { rotation: [0, -9, 9, -9, 9, -6, 6, 0] }, duration: .8, ease: 'none', transformOrigin: '50% 100%' })
      .add(() => { const h = zonePoint('tete'); splash(h.x, h.y, 16, false); sound('shake'); }, '<')
      .add(() => { const h = zonePoint('haut'); splash(h.x, h.y, 12, false); }, '<.35')
      .to($$('.wet', persoEl), { autoAlpha: 0, duration: .4 })
      .to($$('.couette', persoEl), { rotation: 0, duration: .4, ease: 'back.out(2)' }, '<')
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
};
