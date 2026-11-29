/* ====== Habille-moi : gestes ======
   Un geste = une fonction. Mettre (tape ou glisser depuis l'armoire), enlever (tape sur le vêtement porté,
   sur lui ou dans l'armoire), la porte. Chargé avant game.js : rien ne s'exécute ici au chargement. */

const slotOf = id => armoireEl.querySelector(`.habit[data-id="${id}"]`);
const wearEls = id => $$(`.wear[data-id="${id}"]`, persoEl); // dessin porté (parfois en 2 morceaux : devant / derrière la tête)
const isWorn = id => game.worn[CLOTHES[id].zone] === id;
const persoSvg = () => persoEl.querySelector('svg');
/* point du personnage (repère du dessin) → écran */
function zonePoint(zone) {
  const [x, y] = ZONE_PT[zone];
  const p = new DOMPoint(x, y).matrixTransform(persoSvg().getScreenCTM());
  return { x: p.x, y: p.y };
}
const slotSize = id => { const s = slotOf(id); return s ? s.getBoundingClientRect().width / VM() * .8 : 14; };

/* toute action de l'enfant : l'aide se rendort */
function poke() { armHelp(); }

/* tape (ou dépôt) sur un vêtement de l'armoire */
function toggle(id) {
  if (game.phase !== 'habille') return false;
  poke();
  if (isWorn(id)) takeOff(id); else wear(id);
}

function wear(id) {
  const zone = CLOTHES[id].zone, old = game.worn[zone], slot = slotOf(id);
  const blocker = LEVELS[game.level].order && (CLOTHES[id].under || []).map(z => game.worn[z]).find(Boolean);
  if (blocker) return slip(id, blocker); // niveau 3 : ça se met avant (chaussettes avant les bottes…)
  if (old && game.fixed.has(old)) return bump(persoEl); // niveau 1 : la tenue de base reste
  if (old) takeOff(old);
  if (CLOTHES[id].gesture === 'frotter') return rubCream(id);
  game.worn[zone] = id;
  slot.classList.add('sur-lui');
  sound('pop');
  fly(art(id), centerOf(slot), zonePoint(zone), { size: slotSize(id), endScale: .7 }).then(() => {
    if (game.worn[zone] !== id) return; // enlevé pendant le vol
    const g = wearEls(id); g.forEach(n => { n.style.display = ''; });
    gsap.fromTo(g, { scale: .8, transformOrigin: '50% 50%' }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    react(id);
  });
}

function takeOff(id) {
  const zone = CLOTHES[id].zone, slot = slotOf(id);
  if (game.worn[zone] !== id) return;
  if (game.fixed.has(id) || !slot) return bump(persoEl); // tenue de base du niveau 1 : elle reste
  const from = zonePoint(zone);
  delete game.worn[zone];
  wearEls(id).forEach(n => { n.style.display = 'none'; });
  $$('.tube', placeEl).forEach(n => n.remove());
  fly(art(id), from, centerOf(slot), { size: slotSize(id) * .7, endScale: 1.3 }).then(() => {
    if (!isWorn(id)) { slot.classList.remove('sur-lui'); pop(slot); }
  });
  setFace(idleFace());
}

/* ordre réaliste (niveau 3) : le vêtement arrive, glisse et tombe, il fait « hein ? » en haussant les épaules,
   et ce qui gêne brille dans l'armoire (l'enlever d'abord). Jamais d'échec. */
function slip(id, blocker) {
  const zone = CLOTHES[id].zone, slot = slotOf(id), p = zonePoint(zone), feet = zonePoint('pieds');
  game.lastSlip = id;
  sound('pop');
  fly(art(id), centerOf(slot), p, { size: slotSize(id), endScale: .7 }).then(() => {
    setFace('perplexe');
    Scope.run(() => gsap.to(persoEl, { keyframes: { y: [0, -vm(2.5), 0, -vm(2.5), 0] }, duration: .7, ease: 'power1.inOut' })); // haussement d'épaules
    fly(art(id), p, { x: p.x + vm(4), y: feet.y }, { size: slotSize(id) * .7, dur: .45 }).then(() =>
      fly(art(id), { x: p.x + vm(4), y: feet.y }, centerOf(slot), { size: slotSize(id) * .7, endScale: 1.3 }).then(() => {
        pop(slot);
        const b = slotOf(blocker); if (b) b.classList.add('aide');
        later(.8, () => setFace(idleFace()));
      }));
  });
}

/* crème solaire : le tube vole jusqu'à sa joue, puis on frotte (glisser le tube sur le visage).
   Une tape sur le tube suffit (il étale tout seul), et si personne ne frotte, il étale tout seul au bout de 5 s. */
function rubCream(id) {
  const zone = CLOTHES[id].zone, slot = slotOf(id);
  game.worn[zone] = id;
  slot.classList.add('sur-lui');
  sound('pop');
  fly(art(id), centerOf(slot), zonePoint('joues'), { size: slotSize(id) * .7, endScale: 1 }).then(() => {
    if (game.worn[zone] !== id) return;
    const marks = wearEls(id);
    marks.forEach(n => { n.style.display = ''; });
    gsap.set(marks, { opacity: 0 });
    const size = vm(12), pr = placeEl.getBoundingClientRect(), c = zonePoint('joues');
    const tube = el('div', 'tube', art(id)); placeEl.appendChild(tube);
    gsap.set(tube, { width: size, height: size, left: c.x - pr.left + vm(3), top: c.y - pr.top - size / 2 });
    let done = 0, over = false;
    const finish = () => {
      if (over) return; over = true;
      drg.kill();
      const from = centerOf(tube); tube.remove();
      gsap.to(marks, { opacity: .7, duration: .3 });
      fly(art(id), from, centerOf(slot), { size: slotSize(id) * .7, endScale: 1 });
      react(id);
    };
    const rub = d => { done = Math.min(1, done + d); gsap.set(marks, { opacity: done }); if (done >= 1) finish(); };
    const auto = () => {
      if (over) return;
      drg.disable();
      gsap.to(tube, { keyframes: { x: [0, -vm(16), 0, -vm(16), 0] }, duration: 1, ease: 'sine.inOut',
        onUpdate() { rub(this.progress() - done + .001); }, onComplete: finish });
    };
    const drg = Draggable.create(tube, { type: 'x,y', minimumMovement: 4,
      onDrag: Scope.bind(function () { poke(); rub(Math.hypot(this.deltaX, this.deltaY) / vm(70)); }),
      onClick: Scope.bind(() => { poke(); auto(); }) })[0];
    later(5, auto);
  });
}

/* il réagit à ce qu'on lui met : sourire si c'est fait pour ce temps, moue si c'est un contresens */
function react(id) {
  const w = WEATHERS[game.weather];
  const good = needs().some(g => g.includes(id)) || CLOTHES[id].tags.includes(game.weather) || CLOTHES[id].tags.includes(look()) || CLOTHES[id].tags.includes(temp());
  if (w.bad[id] || CLOTHES[id].alwaysBad) setFace('moue');
  else if (good) { setFace('sourire'); later(1.1, () => setFace(idleFace())); }
  else setFace(idleFace());
  bump(persoEl);
}

/* tape sur le personnage : enlève le vêtement touché (la plus petite zone qui contient le doigt) */
function tapPerso(e) {
  if (game.phase !== 'habille') return;
  poke();
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(persoSvg().getScreenCTM().inverse());
  const area = z => (ZONE_BOX[z][2] - ZONE_BOX[z][0]) * (ZONE_BOX[z][3] - ZONE_BOX[z][1]);
  // la tenue de base (niveau 1) ne s'enlève pas : on vise ce qui est par-dessus
  const hit = Object.keys(game.worn).filter(z => !game.fixed.has(game.worn[z])).filter(z => { const [x1, y1, x2, y2] = ZONE_BOX[z]; return p.x >= x1 - 6 && p.x <= x2 + 6 && p.y >= y1 - 6 && p.y <= y2 + 6; })
    .sort((a, b) => area(a) - area(b))[0];
  if (hit) takeOff(game.worn[hit]); else bump(persoEl);
}

/* la porte : il sort */
function tapDoor() {
  if (game.phase !== 'habille') return;
  goOut();
}

/* une tape = pointerdown, comme dans la cuisine : la réaction part dès que le doigt touche (retour < 100 ms) */
function bindGestures() {
  persoEl.addEventListener('pointerdown', e => { e.preventDefault(); tapPerso(e); });
  porteEl.addEventListener('pointerdown', e => { e.preventDefault(); if (game.phase !== 'habille') return; bump(porteEl); tapDoor(); });
}
