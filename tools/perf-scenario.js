// Scénario de mesure pour ../jeux-thea/tools/perf-check.js (FRAMEWORK § 17) :
//   node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30
// pluie au niveau 1 (le temps le plus animé : pluie, flaque) : repos devant la fenêtre → aide 👆 (voile + main)
// → on habille au doigt (glisser chaque indispensable sur le personnage) → aide 👆 sur la porte → la porte : il sort, scène dehors, retour/manche suivante
const centre = sel => `(() => { const n = document.querySelector('${sel}'); if (!n) return null; const b = n.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`;
const manque = () => { const worn = Object.values(game.worn), g = needs().find(g => !g.some(id => worn.includes(id)));
  const id = g && g.find(id => document.querySelector(`.habit[data-id="${id}"]`)); return id || null; };
module.exports = {
  hash: 'index.html#w=pluie&n=1',
  phases: [
    { name: 'repos', ms: 5000, rest: true },
    { name: 'aide', ms: 4000, run: async (page, h) => { await h.tapEl('.tk-help'); } },
    { name: 'jeu', run: async (page, h) => {
      for (let i = 0; i < 6; i++) {
        const id = await h.eval(`(${manque})()`); if (!id) break;
        const a = await h.eval(centre(`.habit[data-id="${id}"]`)), b = await h.eval(centre('#perso'));
        if (!a || !b) break;
        await h.drag(a.x, a.y, b.x, b.y); await h.wait(900);
      }
    } },
    { name: 'aide-porte', ms: 4000, run: async (page, h) => { await h.tapEl('.tk-help'); } },   // tout est mis : l'aide montre la porte
    { name: 'dehors', ms: 6000, run: async (page, h) => { await h.tapEl('#porte'); } },
  ],
};
