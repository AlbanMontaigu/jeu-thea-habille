/* ====== Habille-moi : DESSINS (SVG, aucune logique de jeu) ======
   Gros fichier : le parcourir avec grep -n, jamais le lire en entier.
   - ICON.<id>   : vêtement dans l'armoire (viewBox 0 0 100 100)
   - WEAR.<id>   : vêtement porté, dans le repère du personnage (viewBox 0 0 260 360)
   - FACES.<nom> : expressions (neutre, sourire, moue, trempe, grelotte, ebloui, sueur, perplexe)
   - ZONE_PT / ZONE_BOX : point d'arrivée d'un vêtement et zone qu'on tape pour l'enlever
   - characterSVG(), outsideSVG(temps, saison), doorSVG(), STAR(couleur) */

const A = AVATAR;
const SK = `fill="${A.skin}" stroke="${A.skinShade}" stroke-width="2"`;
const INK = '#5b3a29';

/* ---------- Repères du personnage (viewBox 0 0 260 360) ---------- */
const ZONE_PT = {
  tete: [130, 62], yeux: [130, 106], cou: [130, 150], mains: [173, 228], haut: [130, 190],
  manteau: [130, 200], bas: [130, 272], chaussettes: [130, 318], pieds: [130, 324], tenue: [130, 50],
};
const ZONE_BOX = { // [x1, y1, x2, y2] : où taper pour enlever
  tete: [78, 20, 182, 98], yeux: [96, 90, 164, 122], cou: [100, 134, 160, 172], mains: [70, 210, 190, 246],
  haut: [96, 150, 164, 236], manteau: [90, 146, 170, 266], bas: [100, 226, 160, 320],
  chaussettes: [100, 296, 160, 334], pieds: [92, 280, 168, 340], tenue: [40, 0, 260, 90],
};

/* ---------- Vêtements portés ---------- */
const sleeve = (c, line, w = 24, to = 0) => {
  const [lx, ly] = to ? [106 - 18 * to, 160 + 64 * to] : [89, 222];
  const [rx, ry] = to ? [154 + 18 * to, 160 + 64 * to] : [171, 222];
  return `<path d="M106 160 L${lx} ${ly} M154 160 L${rx} ${ry}" stroke="${line}" stroke-width="${w + 4}" stroke-linecap="round"/>
    <path d="M106 160 L${lx} ${ly} M154 160 L${rx} ${ry}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
};
const boot = (x, flip, c, line, top = 284) => {
  const t = flip ? `transform="translate(260 0) scale(-1 1)"` : '';
  return `<g ${t}><path d="M${x - 11} ${top} L${x + 11} ${top} L${x + 11} 322 Q${x + 12} 334 ${x} 334 L${x - 22} 334 Q${x - 30} 334 ${x - 26} 325 Q${x - 22} 318 ${x - 11} 318 Z" fill="${c}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="${x - 13}" y="${top - 4}" width="26" height="10" rx="5" fill="${line}"/></g>`;
};

/* partie dessinée DERRIÈRE la tête (le manche du parapluie passe derrière, la toile au-dessus) */
const WEAR_BACK = {
  parapluie: `<path transform="rotate(-6 173 228)" d="M173 50 L173 238 Q173 252 163 252 Q154 252 154 243" stroke="#555" stroke-width="5" fill="none" stroke-linecap="round"/>`,
};
const WEAR = {
  parapluie: `<g transform="rotate(-6 173 228)">
    <path d="M93 52 Q173 -14 253 52 Q233 42 213 52 Q193 42 173 52 Q153 42 133 52 Q113 42 93 52 Z" fill="#ff5d73" stroke="#c93a50" stroke-width="3" stroke-linejoin="round"/>
    <path d="M173 12 Q150 30 133 52 M173 12 Q196 30 213 52" stroke="#c93a50" stroke-width="2.5" fill="none"/>
    <path d="M173 12 Q160 30 153 47 L173 52 Z M173 12 Q186 30 193 47 L173 52 Z" fill="#ff8a9a"/>
    <circle cx="173" cy="9" r="4" fill="#555"/></g>`,
  cire: `<path d="M100 150 Q130 142 160 150 L166 262 Q130 270 94 262 Z" fill="#ffd23f" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>
    ${sleeve('#ffd23f', '#d9a400')}
    <path d="M130 166 L130 266" stroke="#d9a400" stroke-width="3"/>
    <path d="M110 150 L130 168 L150 150" stroke="#d9a400" stroke-width="5" fill="#ffe680" stroke-linejoin="round"/>
    <rect x="124" y="184" width="12" height="5" rx="2.5" fill="#8a5a3b"/><rect x="124" y="208" width="12" height="5" rx="2.5" fill="#8a5a3b"/><rect x="124" y="232" width="12" height="5" rx="2.5" fill="#8a5a3b"/>
    <path d="M104 214 L122 214 M138 214 L156 214" stroke="#d9a400" stroke-width="3" stroke-linecap="round"/>`,
  'bottes-pluie': boot(119, false, '#34b36a', '#1f7a45') + boot(119, true, '#34b36a', '#1f7a45'),
  bonnet: `<path d="M83 94 Q82 38 130 38 Q178 38 177 94 Z" fill="#3a8dde" stroke="#2a6db4" stroke-width="3"/>
    <path d="M104 50 Q100 70 102 90 M130 40 L130 90 M156 50 Q160 70 158 90" stroke="#2a6db4" stroke-width="2.5" fill="none"/>
    <rect x="78" y="82" width="104" height="18" rx="9" fill="#2a6db4"/>
    <circle cx="130" cy="34" r="11" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`,
};

/* ---------- Icônes de l'armoire (viewBox 0 0 100 100) ---------- */
const ICON = {
  parapluie: `<path d="M50 20 L50 78 Q50 90 40 90 Q32 90 32 82" stroke="#555" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M8 44 Q50 2 92 44 Q81 37 71 44 Q61 37 50 44 Q39 37 29 44 Q19 37 8 44 Z" fill="#ff5d73" stroke="#c93a50" stroke-width="3" stroke-linejoin="round"/>
    <path d="M50 14 Q44 28 40 41 L50 44 Z M50 14 Q56 28 60 41 L50 44 Z" fill="#ff8a9a"/><circle cx="50" cy="12" r="3.5" fill="#555"/>`,
  cire: `<path d="M30 14 Q50 8 70 14 L86 30 L80 56 L74 50 L76 92 Q50 98 24 92 L26 50 L20 56 L14 30 Z" fill="#ffd23f" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>
    <path d="M36 14 L50 28 L64 14" stroke="#d9a400" stroke-width="4" fill="#ffe680"/><path d="M50 28 L50 94" stroke="#d9a400" stroke-width="3"/>
    <rect x="45" y="42" width="10" height="4" rx="2" fill="#8a5a3b"/><rect x="45" y="60" width="10" height="4" rx="2" fill="#8a5a3b"/><rect x="45" y="78" width="10" height="4" rx="2" fill="#8a5a3b"/>`,
  'bottes-pluie': `<g fill="#34b36a" stroke="#1f7a45" stroke-width="3" stroke-linejoin="round">
    <path d="M18 18 L40 18 L40 78 Q41 90 30 90 L8 90 Q2 90 4 82 Q8 76 18 76 Z"/><path d="M60 18 L82 18 L82 76 Q92 76 96 82 Q98 90 92 90 L70 90 Q59 90 60 78 Z"/></g>
    <rect x="15" y="13" width="28" height="9" rx="4.5" fill="#1f7a45"/><rect x="57" y="13" width="28" height="9" rx="4.5" fill="#1f7a45"/>`,
  bonnet: `<path d="M16 72 Q14 18 50 18 Q86 18 84 72 Z" fill="#3a8dde" stroke="#2a6db4" stroke-width="3"/>
    <path d="M34 26 Q30 46 32 66 M50 20 L50 66 M66 26 Q70 46 68 66" stroke="#2a6db4" stroke-width="2.5" fill="none"/>
    <rect x="10" y="62" width="80" height="18" rx="9" fill="#2a6db4"/><circle cx="50" cy="16" r="10" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`,
};

/* ---------- Expressions (viewBox du personnage) ---------- */
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${A.eyes}"/><circle cx="${x + 2}" cy="${y - 2.2}" r="2.1" fill="#fff"/>`;
const MOUTH = 'stroke="#b04a5a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const FACES = {
  neutre: `<g class="pupils">${eye(114, 106)}${eye(146, 106)}</g><path d="M120 126 Q130 133 140 126" ${MOUTH}/>`,
  sourire: `<path d="M107 108 Q114 99 121 108 M139 108 Q146 99 153 108" stroke="${A.eyes}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <path d="M117 123 Q130 142 143 123 Z" fill="#b04a5a" stroke="#b04a5a" stroke-width="2" stroke-linejoin="round"/><path d="M124 133 Q130 129 136 133 Q130 139 124 133Z" fill="#ff8fa3"/>`,
  moue: `<g class="pupils">${eye(114, 107)}${eye(146, 107)}</g><path d="M106 95 L120 98 M154 95 L140 98" stroke="${A.hairShade}" stroke-width="3" stroke-linecap="round"/>
    <path d="M123 131 Q130 125 137 131" ${MOUTH}/>`,
  trempe: `<path d="M108 101 L119 106 L108 111 M152 101 L141 106 L152 111" stroke="${A.eyes}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M117 130 Q121 125 125 130 Q129 135 133 130 Q137 125 141 130" ${MOUTH}/>
    <path class="nose-drop" d="M130 117 Q125 126 130 129 Q135 126 130 117Z" fill="#7ec8ff" stroke="#4aa3e8" stroke-width="1.5"/>`,
  grelotte: `<g class="pupils">${eye(114, 106)}${eye(146, 106)}</g><circle cx="130" cy="116" r="6.5" fill="#ff6b6b"/>
    <rect x="118" y="124" width="24" height="9" rx="3" fill="#fff" stroke="#6a8fc0" stroke-width="2"/><path d="M122 124 L122 133 M126 124 L126 133 M130 124 L130 133 M134 124 L134 133 M138 124 L138 133" stroke="#6a8fc0" stroke-width="1.5"/>
    <path class="icicle" d="M127 121 L133 121 L130 136 Z" fill="#dff4ff" stroke="#8fd3ff" stroke-width="1.5" stroke-linejoin="round"/>`,
  ebloui: `<path d="M106 106 L122 104 M138 104 L154 106" stroke="${A.eyes}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M104 98 L110 101 M156 98 L150 101" stroke="${A.eyes}" stroke-width="2.5" stroke-linecap="round"/><path d="M122 128 Q130 124 138 128" ${MOUTH}/>`,
  sueur: `<circle cx="130" cy="100" r="44" fill="#ff5a5a" opacity=".22"/>
    <path d="M107 106 Q114 102 121 106 M139 106 Q146 102 153 106" stroke="${A.eyes}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <path d="M120 124 Q130 138 140 124 Z" fill="#b04a5a"/><path d="M126 130 Q130 142 136 131 Z" fill="#ff8fa3"/>
    <path class="sweat" d="M92 82 Q88 90 92 93 Q96 90 92 82Z M170 86 Q166 94 170 97 Q174 94 170 86Z" fill="#9fdcff" stroke="#5bb6ec" stroke-width="1.2"/>`,
  perplexe: `<g class="pupils">${eye(114, 107)}${eye(146, 105)}</g><path d="M138 92 Q146 84 154 92" stroke="${A.hairShade}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M120 129 Q128 127 140 131" ${MOUTH}/>
    <path class="huh" d="M196 40 Q196 26 208 26 Q220 26 220 38 Q220 46 210 50 L210 58 M210 66 L210 68" stroke="#8e6bff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

/* ---------- Le personnage complet : calques dans l'ordre de dessin ---------- */
function characterSVG() {
  const couette = `<g class="couette"><path d="M84 92 Q50 82 46 112 Q44 142 62 156 Q58 130 70 120 Q84 108 86 98 Z" fill="${A.hair}" stroke="${A.hairShade}" stroke-width="2"/>
    <path d="M70 100 Q56 112 58 138" stroke="${A.hairShade}" stroke-width="2" fill="none"/><circle cx="84" cy="94" r="6" fill="${A.hairTie}"/></g>`;
  const layer = z => `<g class="zone" data-zone="${z}">${Object.keys(CLOTHES).filter(id => CLOTHES[id].zone === z && WEAR[id])
    .map(id => `<g class="wear" data-id="${id}" style="display:none">${WEAR[id]}</g>`).join('')}</g>`;
  const byLayer = Object.keys(ZONES).sort((a, b) => ZONES[a].layer - ZONES[b].layer);
  const L = (...zs) => zs.filter(z => byLayer.includes(z)).map(layer).join('');
  return `<svg viewBox="0 -12 260 372" preserveAspectRatio="xMidYMax meet">
  <ellipse class="shadow" cx="130" cy="336" rx="56" ry="9" fill="rgba(0,0,0,.12)"/>
  <g class="body">
    <g class="couettes"><g class="couette-g">${couette}</g><g class="couette-d" transform="translate(260 0) scale(-1 1)">${couette}</g></g>
    <circle cx="130" cy="98" r="48" fill="${A.hair}"/>
    <path d="M119 232 L119 318 M141 232 L141 318" stroke="${A.skin}" stroke-width="20" stroke-linecap="round"/>
    <ellipse cx="114" cy="326" rx="14" ry="8" ${SK}/><ellipse cx="146" cy="326" rx="14" ry="8" ${SK}/>
    ${L('chaussettes')}
    <path d="M106 226 L154 226 L156 250 Q143 257 132 246 L128 246 Q117 257 104 250 Z" fill="${A.under}" stroke="${A.underTrim}" stroke-width="2.5" stroke-linejoin="round"/>
    ${L('bas', 'pieds')}
    <rect x="121" y="132" width="18" height="24" fill="${A.skin}"/>
    <path d="M106 160 L88 224 M154 160 L172 224" stroke="${A.skin}" stroke-width="15" stroke-linecap="round"/>
    <path d="M106 152 Q130 146 154 152 L156 232 Q130 238 104 232 Z" fill="${A.under}" stroke="${A.underTrim}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M114 152 Q130 164 146 152" stroke="${A.underTrim}" stroke-width="2.5" fill="none"/>
    ${L('haut', 'manteau')}
    <g class="hands"><circle cx="87" cy="228" r="9.5" ${SK}/><circle cx="173" cy="228" r="9.5" ${SK}/></g>
    ${L('cou', 'mains')}
    ${Object.keys(WEAR_BACK).filter(id => CLOTHES[id]).map(id => `<g class="wear" data-id="${id}" style="display:none">${WEAR_BACK[id]}</g>`).join('')}
    <g class="head">
      <circle cx="130" cy="100" r="44" fill="${A.skin}"/>
      <ellipse cx="104" cy="121" rx="7.5" ry="4.5" fill="${A.cheeks}" opacity=".7"/><ellipse cx="156" cy="121" rx="7.5" ry="4.5" fill="${A.cheeks}" opacity=".7"/>
      <path d="M126 115 Q130 119 134 115" stroke="${A.skinShade}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      ${Object.keys(FACES).map(n => `<g class="face" data-face="${n}"${n === 'neutre' ? '' : ' style="visibility:hidden;opacity:0"'}>${FACES[n]}</g>`).join('')}
      <path class="fringe" d="M86 100 Q80 50 130 50 Q180 50 174 100 Q170 74 152 70 Q146 82 130 77 Q114 82 108 70 Q90 74 86 100 Z" fill="${A.hair}" stroke="${A.hairShade}" stroke-width="2"/>
      <path d="M112 58 Q120 64 118 72 M144 58 Q140 66 146 72" stroke="${A.hairShade}" stroke-width="2" fill="none"/>
      <g class="wet" style="visibility:hidden;opacity:0">
        <path d="M92 72 L90 94 M104 64 L102 84 M156 64 L158 84 M168 72 L170 94" stroke="#4aa3e8" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <path d="M90 96 Q86 104 90 107 Q94 104 90 96Z M170 96 Q166 104 170 107 Q174 104 170 96Z" fill="#7ec8ff"/>
      </g>
    </g>
    ${L('tete', 'yeux', 'tenue')}
  </g>
</svg>`;
}

/* ---------- Dehors : ciel, sol, arbre de saison, temps qui tombe (viewBox 0 0 300 300, rogné) ---------- */
const SKY = { pluie: ['#8fa6bd', '#c3d0dc'], neige: ['#c9d6e3', '#eef3f8'], froid: ['#a9c6e0', '#e3eef7'],
  soleil: ['#5fb8f5', '#bfe6ff'], chaud: ['#4aa8f0', '#ffe9a8'], frais: ['#9fb8cc', '#dbe6ee'] };
const GROUND = { printemps: '#8fd46a', ete: '#a6d64f', automne: '#b9b25a', hiver: '#f4f8fc' };
function treeSVG(season) {
  const trunk = `<path d="M232 252 L236 170 Q222 150 206 146 M236 172 Q248 150 262 144 M235 190 Q250 182 258 172" stroke="#7a5236" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M226 254 L230 168 L242 168 L246 254 Z" fill="#7a5236"/>`;
  if (season === 'hiver') return `${trunk}<path d="M206 146 Q200 136 192 134 M262 144 Q270 136 276 134 M236 170 L236 128" stroke="#7a5236" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M198 136 Q206 130 212 140 M254 140 Q264 132 272 138 M228 132 Q236 124 244 132" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const crown = { printemps: '#9fe07a', ete: '#3fa34d', automne: '#e0782e' }[season];
  const dots = { printemps: ['#ffc2de', '#fff'], ete: ['#e8433f', '#e8433f'], automne: ['#c94a1f', '#f2b134'] }[season];
  let d = '';
  [[208, 116], [228, 98], [252, 112], [262, 134], [218, 138], [244, 128], [232, 118], [200, 132]].forEach(([x, y], i) => {
    d += `<circle cx="${x}" cy="${y}" r="${season === 'ete' ? 5 : 4.5}" fill="${dots[i % 2]}"/>`;
  });
  return `${trunk}<g class="crown"><circle cx="232" cy="120" r="38" fill="${crown}"/><circle cx="204" cy="130" r="24" fill="${crown}"/><circle cx="262" cy="128" r="24" fill="${crown}"/>${d}</g>`;
}
function weatherFx(w, x0 = 0, x1 = 300) {
  if (w === 'pluie') {
    let r = '';
    const n = Math.round(26 * (x1 - x0) / 300);
    for (let i = 0; i < n; i++) { const x = x0 + (i * 47) % (x1 - x0) + 4, y = (i * 83) % 300; r += `<path d="M${x} ${y} l-5 14 M${x} ${y - 300} l-5 14"/>`; }
    return `<g class="rain" stroke="#e8f2ff" stroke-width="2.6" stroke-linecap="round" opacity=".85">${r}</g>`;
  }
  return '';
}
/* wide : la grande scène dehors (plus large que la fenêtre, pour un écran en paysage) */
function outsideSVG(w, season, wide = false) {
  const x0 = wide ? -160 : 0, x1 = wide ? 460 : 300;
  const [s1, s2] = SKY[w] || SKY.frais;
  const grey = w === 'pluie' || w === 'frais' || w === 'neige';
  const cloud = (x, y, k, c) => `<g fill="${c}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="0" r="20"/><circle cx="22" cy="-8" r="24"/><circle cx="46" cy="0" r="18"/><rect x="-6" y="0" width="58" height="16" rx="8"/></g>`;
  const puddles = w === 'pluie' ? `<ellipse cx="70" cy="272" rx="40" ry="8" fill="#7fa8d8"/><ellipse cx="180" cy="286" rx="34" ry="6" fill="#7fa8d8"/>
    <ellipse class="ripple" cx="70" cy="272" rx="14" ry="3" fill="none" stroke="#e8f2ff" stroke-width="2"/>` : '';
  return `<svg viewBox="${wide ? '-110 40 520 260' : '0 0 300 300'}" preserveAspectRatio="xMidYMax slice">
  <defs><linearGradient id="sky-${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
  <rect x="${x0}" width="${x1 - x0}" height="300" fill="url(#sky-${w})"/>
  ${grey ? '' : `<circle class="sun" cx="70" cy="64" r="30" fill="#ffd23f"/>`}
  <g class="clouds">${cloud(30, 60, 1, grey ? '#7d8fa3' : '#fff')}${cloud(170, 40, 1.3, grey ? '#94a5b7' : '#fff')}${grey ? cloud(110, 90, .9, '#6f8196') : ''}</g>
  <path d="M${x0} 214 Q-60 230 0 220 Q80 200 160 214 Q230 226 300 210 Q380 196 ${x1} 216 L${x1} 300 L${x0} 300 Z" fill="${GROUND[season]}"/>
  <path d="M${x0} 240 Q90 226 ${x1} 240 L${x1} 300 L${x0} 300 Z" fill="${GROUND[season]}" opacity=".7" style="mix-blend-mode:multiply"/>
  ${puddles}
  ${treeSVG(season)}
  ${weatherFx(w, x0, x1)}
</svg>`;
}

/* ---------- Porte (viewBox 0 0 100 200) : le battant s'ouvre vers la gauche ---------- */
function doorSVG() {
  return `<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMax meet">
  <rect x="4" y="4" width="92" height="196" rx="6" fill="#8a5a3b"/>
  <rect x="12" y="12" width="76" height="188" fill="#fff6c9"/>
  <path d="M12 150 Q50 140 88 150 L88 200 L12 200Z" fill="#a6d64f"/>
  <g class="battant"><rect x="12" y="12" width="76" height="188" fill="#e98b4a" stroke="#b5622b" stroke-width="3"/>
    <rect x="22" y="24" width="56" height="64" rx="5" fill="none" stroke="#b5622b" stroke-width="3"/>
    <rect x="22" y="104" width="56" height="80" rx="5" fill="none" stroke="#b5622b" stroke-width="3"/>
    <circle cx="76" cy="100" r="6" fill="#ffd23f" stroke="#b58a00" stroke-width="2"/></g>
</svg>`;
}

const STAR = c => `<svg viewBox="0 0 100 100"><path d="M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38Z" fill="${c}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`;
const art = id => `<svg viewBox="0 0 100 100">${ICON[id] || ''}</svg>`;
