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
  joues: [130, 118],
  bouche: [130, 128], // pas une zone : d'où sort le souffle quand il a froid
};
const ZONE_BOX = { // [x1, y1, x2, y2] : où taper pour enlever
  tete: [78, 20, 182, 98], yeux: [96, 90, 164, 122], cou: [100, 134, 160, 172], mains: [70, 210, 190, 246],
  haut: [96, 150, 164, 236], manteau: [90, 146, 170, 266], bas: [100, 226, 160, 320],
  chaussettes: [100, 296, 160, 334], pieds: [92, 280, 168, 340], tenue: [40, 0, 260, 90], joues: [94, 112, 166, 132],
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
  'parapluie-troue': `<path transform="rotate(-6 173 228)" d="M173 50 L173 238 Q173 252 163 252 Q154 252 154 243" stroke="#6b6b6b" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  parapluie: `<path transform="rotate(-6 173 228)" d="M173 50 L173 238 Q173 252 163 252 Q154 252 154 243" stroke="#555" stroke-width="5" fill="none" stroke-linecap="round"/>`,
};
const mirror = g => g + `<g transform="translate(260 0) scale(-1 1)">${g}</g>`; // pied / main gauche → les deux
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
  sandales: mirror(`<ellipse cx="113" cy="332" rx="18" ry="5" fill="#c98b55" stroke="#8a5a3b" stroke-width="2"/>
    <path d="M102 324 Q112 316 122 323 M108 331 L118 319" stroke="#ff8fb1" stroke-width="4.5" stroke-linecap="round" fill="none"/>`),
  baskets: mirror(`<path d="M128 313 L128 326 Q128 335 117 335 L96 335 Q89 335 91 327 Q95 316 106 313 Z" fill="#ff7a59" stroke="#c4492b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M92 330 L127 330" stroke="#fff" stroke-width="4"/><path d="M108 316 L114 322 M115 314 L121 320" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  'apres-ski': mirror(boot(119, false, '#8e6bff', '#5a3fc0', 292) + `<ellipse cx="119" cy="291" rx="18" ry="8" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`),
  manteau: `<path d="M98 148 Q130 140 162 148 L168 266 Q130 274 92 266 Z" fill="#e94f64" stroke="#b0303f" stroke-width="3" stroke-linejoin="round"/>
    ${sleeve('#e94f64', '#b0303f', 26)}
    <path d="M96 182 Q130 190 164 182 M95 212 Q130 220 165 212 M94 242 Q130 250 166 242 M92 196 L84 194 M168 196 L176 194" stroke="#b0303f" stroke-width="2.5" fill="none"/>
    <path d="M130 156 L130 270" stroke="#fff" stroke-width="3"/>
    <path d="M104 151 Q130 168 156 151 Q152 141 130 145 Q108 141 104 151Z" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`,
  moufles: mirror(`<ellipse cx="79" cy="227" rx="5.5" ry="7.5" fill="#2ec4b6" stroke="#1d8c82" stroke-width="2.5"/>
    <path d="M78 220 Q78 210 88 210 Q98 210 98 222 L98 238 Q98 247 88 247 Q78 247 78 238 Z" fill="#2ec4b6" stroke="#1d8c82" stroke-width="2.5"/>
    <rect x="77" y="207" width="22" height="7" rx="3.5" fill="#fff" stroke="#d6dde6" stroke-width="1.5"/>`),
  echarpe: `<path d="M140 154 L148 204 L132 206 L127 158 Z" fill="#ff5c5c" stroke="#c43c3c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M133 206 L132 214 M138 205 L138 213 M143 205 L144 212" stroke="#c43c3c" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M100 142 Q130 160 160 142 L161 157 Q130 174 99 157 Z" fill="#ff5c5c" stroke="#c43c3c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M112 149 L112 162 M124 153 L124 166 M148 151 L148 162 M130 180 L143 178 M132 193 L145 191" stroke="#fff" stroke-width="3.5"/>`,
  casquette: `<path d="M84 88 Q84 42 130 42 Q176 42 176 88 Z" fill="#ffb703" stroke="#c98a00" stroke-width="3"/>
    <path d="M130 44 L130 86 M106 50 Q100 68 102 86 M154 50 Q160 68 158 86" stroke="#c98a00" stroke-width="2" fill="none"/>
    <ellipse cx="130" cy="88" rx="52" ry="9" fill="#e08e00" stroke="#c98a00" stroke-width="2.5"/><circle cx="130" cy="42" r="5" fill="#c98a00"/>`,
  chapeau: `<path d="M98 80 Q98 42 130 42 Q162 42 162 80 Z" fill="#f6d77a" stroke="#c9a640" stroke-width="3"/>
    <path d="M98 72 Q130 80 162 72 L162 80 Q130 88 98 80 Z" fill="#ff6fa5"/>
    <ellipse cx="130" cy="82" rx="74" ry="14" fill="#f6d77a" stroke="#c9a640" stroke-width="3"/>
    <path d="M98 80 Q130 90 162 80" stroke="#c9a640" stroke-width="2" fill="none"/>`,
  lunettes: `<path d="M86 100 L101 103 M174 100 L159 103" stroke="#2b2b40" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="100" y="94" width="27" height="21" rx="10" fill="#2b2b40"/><rect x="133" y="94" width="27" height="21" rx="10" fill="#2b2b40"/>
    <path d="M126 102 Q130 98 134 102" stroke="#2b2b40" stroke-width="3.5" fill="none"/>
    <path d="M105 100 L111 98 M138 100 L144 98" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`,
  teeshirt: `${sleeve('#4fb8ee', '#2a8cc4', 24, .38)}
    <path d="M104 150 Q130 144 156 150 L159 238 Q130 244 101 238 Z" fill="#4fb8ee" stroke="#2a8cc4" stroke-width="3" stroke-linejoin="round"/>
    <path d="M116 150 Q130 160 144 150" stroke="#2a8cc4" stroke-width="3" fill="none"/>
    <circle cx="130" cy="192" r="10" fill="#ffd23f"/><path d="M130 174 L130 178 M130 206 L130 210 M112 192 L116 192 M144 192 L148 192 M117 179 L120 182 M140 202 L143 205 M143 179 L140 182 M120 202 L117 205" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>`,
  short: `<path d="M103 224 L157 224 L160 264 L134 264 L130 244 L126 264 L100 264 Z" fill="#2ec4b6" stroke="#1d8c82" stroke-width="3" stroke-linejoin="round"/>
    <path d="M103 232 L157 232" stroke="#1d8c82" stroke-width="2.5"/>`,
  creme: `<g fill="#fff" opacity=".85"><ellipse cx="104" cy="119" rx="11" ry="6"/><ellipse cx="156" cy="119" rx="11" ry="6"/><circle cx="130" cy="112" r="3.5"/></g>`,
  pull: `${sleeve('#ff9f1c', '#d97706', 24)}
    <path d="M102 150 Q130 143 158 150 L161 240 Q130 247 99 240 Z" fill="#ff9f1c" stroke="#d97706" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 230 Q130 237 160 230" stroke="#d97706" stroke-width="5" fill="none"/>
    <path d="M114 150 Q130 162 146 150" stroke="#d97706" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M114 186 L122 194 L130 186 L138 194 L146 186 M114 204 L122 212 L130 204 L138 212 L146 204" stroke="#fff3d6" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M85 214 L94 216 M175 214 L166 216" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>`,
  pantalon: `<path d="M104 224 L156 224 L154 320 L133 320 L130 252 L127 320 L106 320 Z" fill="#4a6fd1" stroke="#2f4f9e" stroke-width="3" stroke-linejoin="round"/>
    <path d="M104 232 L156 232 M118 240 L118 314 M142 240 L142 314" stroke="#2f4f9e" stroke-width="2"/>`,
  chaussettes: mirror(`<path d="M109 294 L129 294 L129 322 Q129 334 117 334 L101 334 Q94 334 96 326 Q99 318 109 318 Z" fill="#fff" stroke="#d6dde6" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M109 300 L129 300 M109 307 L129 307" stroke="#ff5c93" stroke-width="3.5"/>`),
  'pantalon-pluie': `<path d="M104 224 L156 224 L154 320 L133 320 L130 252 L127 320 L106 320 Z" fill="#ffd23f" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>
    <path d="M106 296 L127 296 M133 296 L154 296" stroke="#cfd8dc" stroke-width="5"/><path d="M130 232 L130 250" stroke="#d9a400" stroke-width="2.5"/>`,
  'pantalon-ski': `<path d="M101 224 L159 224 L158 322 L133 322 L130 254 L127 322 L102 322 Z" fill="#3a4fb0" stroke="#26357a" stroke-width="3" stroke-linejoin="round"/>
    <rect x="112" y="178" width="36" height="50" rx="5" fill="#3a4fb0" stroke="#26357a" stroke-width="3"/>
    <path d="M114 180 L108 152 M146 180 L152 152" stroke="#26357a" stroke-width="6" stroke-linecap="round"/>
    <path d="M104 262 L126 262 M134 262 L157 262 M104 292 L127 292 M133 292 L157 292" stroke="#26357a" stroke-width="2.5"/>
    <rect x="122" y="194" width="16" height="10" rx="2" fill="#7ed4ff"/>`,
  'lunettes-piscine': `<path d="M86 104 Q130 96 174 104" stroke="#2a8cc4" stroke-width="5" fill="none"/>
    <ellipse cx="113" cy="105" rx="13" ry="10" fill="rgba(126,200,255,.45)" stroke="#2a8cc4" stroke-width="3.5"/>
    <ellipse cx="147" cy="105" rx="13" ry="10" fill="rgba(126,200,255,.45)" stroke="#2a8cc4" stroke-width="3.5"/>
    <path d="M126 104 L134 104" stroke="#2a8cc4" stroke-width="3.5"/><path d="M106 100 L111 98" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  'bonnet-bain': `<path d="M83 98 Q80 40 130 40 Q180 40 177 98 Q130 86 83 98 Z" fill="#7ed4ff" stroke="#3fa9d6" stroke-width="3"/>
    <g fill="#fff"><circle cx="110" cy="60" r="5"/><circle cx="150" cy="56" r="5"/><circle cx="130" cy="72" r="4"/><circle cx="96" cy="80" r="4"/><circle cx="164" cy="78" r="4"/></g>
    <g fill="#ffd23f"><circle cx="110" cy="60" r="2"/><circle cx="150" cy="56" r="2"/></g>`,
  'gants-vaisselle': mirror(`<path d="M74 194 L102 194 L99 206 L77 206 Z" fill="#ffe14d" stroke="#d4b000" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M78 204 L98 204 L98 238 Q98 250 88 250 Q78 250 78 238 Z" fill="#ffe14d" stroke="#d4b000" stroke-width="2.5"/>
    <path d="M82 244 L82 252 M88 246 L88 254 M94 244 L94 252" stroke="#d4b000" stroke-width="4" stroke-linecap="round"/>`),
  'parapluie-troue': `<g transform="rotate(-6 173 228)">
    <path d="M93 52 Q173 -14 253 52 L240 44 L228 54 Q213 42 200 52 L188 40 L176 54 Q153 42 140 52 L126 42 L114 54 Q103 44 93 52 Z" fill="#9aa7b8" stroke="#6b7a8c" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#e8f2ff" stroke="#6b7a8c" stroke-width="2"><circle cx="140" cy="30" r="7"/><circle cx="196" cy="26" r="6"/><circle cx="170" cy="40" r="5"/><circle cx="222" cy="40" r="4"/></g>
    <circle cx="173" cy="9" r="4" fill="#6b6b6b"/></g>`,
  maillot: `<path d="M112 150 L114 168 Q104 176 104 196 L104 232 L156 232 L156 196 Q156 176 146 168 L148 150 L142 150 L138 166 Q130 172 122 166 L118 150 Z" fill="#ff6fa5" stroke="#e0407f" stroke-width="3" stroke-linejoin="round"/>
    <path d="M104 230 L156 230 L156 248 Q143 256 132 246 L128 246 Q117 256 104 248 Z" fill="#ff6fa5" stroke="#e0407f" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#fff"><circle cx="118" cy="190" r="3.5"/><circle cx="140" cy="200" r="3.5"/><circle cx="126" cy="218" r="3.5"/><circle cx="146" cy="232" r="3"/><circle cx="114" cy="238" r="3"/><circle cx="132" cy="184" r="3"/></g>`,
  chaussons: mirror(`<path d="M92 334 Q88 316 110 314 Q130 314 130 328 Q130 337 118 337 L98 337 Q92 337 92 334 Z" fill="#c9a0dc" stroke="#9b6bb5" stroke-width="2.5"/>
    <circle cx="101" cy="318" r="6" fill="#fff" stroke="#e3d3ec" stroke-width="1.5"/>`),
  palmes: mirror(`<path d="M108 316 L130 316 L132 330 Q116 356 72 350 Q66 340 78 332 Q94 326 108 324 Z" fill="#2ec4b6" stroke="#1d8c82" stroke-width="3" stroke-linejoin="round"/>
    <path d="M110 330 Q96 338 80 342 M118 332 Q104 344 90 348" stroke="#1d8c82" stroke-width="2" fill="none"/>`),
  /* --- accessoires bonus (BONUS dans content.js) --- */
  'bottes-pluie@pois': mirror(boot(119, false, '#ff5c5c', '#c43c3c') + `<g fill="#fff"><circle cx="115" cy="294" r="3"/><circle cx="124" cy="304" r="3"/><circle cx="113" cy="312" r="3"/><circle cx="104" cy="327" r="3"/><circle cx="124" cy="322" r="2.6"/></g>`),
  'bonnet@pompon': `<path d="M83 94 Q82 38 130 38 Q178 38 177 94 Z" fill="#ff8fb1" stroke="#e0607f" stroke-width="3"/>
    <path d="M86 70 Q130 60 174 70 M84 54 Q130 44 176 54" stroke="#fff" stroke-width="7" fill="none"/>
    <rect x="78" y="82" width="104" height="18" rx="9" fill="#e0607f"/>
    <circle cx="130" cy="26" r="20" fill="#fff" stroke="#f3c6d3" stroke-width="2.5"/><circle cx="124" cy="20" r="5" fill="#f9e3ea"/>`,
  'parapluie@grenouille': `<g transform="rotate(-6 173 228)">
    <path d="M93 52 Q173 -14 253 52 Q233 42 213 52 Q193 42 173 52 Q153 42 133 52 Q113 42 93 52 Z" fill="#6ad35a" stroke="#3f9a33" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="150" cy="16" r="11" fill="#6ad35a" stroke="#3f9a33" stroke-width="2.5"/><circle cx="196" cy="16" r="11" fill="#6ad35a" stroke="#3f9a33" stroke-width="2.5"/>
    <circle cx="150" cy="15" r="6" fill="#fff"/><circle cx="196" cy="15" r="6" fill="#fff"/><circle cx="151" cy="16" r="3" fill="#222"/><circle cx="197" cy="16" r="3" fill="#222"/>
    <path d="M150 36 Q173 50 196 36" stroke="#3f9a33" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="140" cy="38" rx="5" ry="3" fill="#ff8fb1" opacity=".8"/><ellipse cx="206" cy="38" rx="5" ry="3" fill="#ff8fb1" opacity=".8"/></g>`,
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
  sandales: `<g transform="rotate(-8 30 60)"><ellipse cx="30" cy="62" rx="16" ry="30" fill="#c98b55" stroke="#8a5a3b" stroke-width="3"/><path d="M16 46 Q30 36 44 46 M18 66 Q30 58 42 66" stroke="#ff8fb1" stroke-width="7" stroke-linecap="round" fill="none"/></g>
    <g transform="rotate(8 70 60)"><ellipse cx="70" cy="62" rx="16" ry="30" fill="#c98b55" stroke="#8a5a3b" stroke-width="3"/><path d="M56 46 Q70 36 84 46 M58 66 Q70 58 82 66" stroke="#ff8fb1" stroke-width="7" stroke-linecap="round" fill="none"/></g>`,
  baskets: `<g transform="translate(0 4)"><path d="M28 30 L46 30 L46 62 Q46 76 32 76 L8 76 Q0 76 2 66 Q6 54 28 48 Z" fill="#ff7a59" stroke="#c4492b" stroke-width="3" stroke-linejoin="round"/><path d="M3 70 L45 70" stroke="#fff" stroke-width="5"/><path d="M28 40 L36 46 M34 34 L42 40" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><g transform="translate(100 14) scale(-1 1)"><path d="M28 30 L46 30 L46 62 Q46 76 32 76 L8 76 Q0 76 2 66 Q6 54 28 48 Z" fill="#ff7a59" stroke="#c4492b" stroke-width="3" stroke-linejoin="round"/><path d="M3 70 L45 70" stroke="#fff" stroke-width="5"/><path d="M28 40 L36 46 M34 34 L42 40" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`,
  'apres-ski': `<g fill="#8e6bff" stroke="#5a3fc0" stroke-width="3" stroke-linejoin="round">
    <path d="M16 26 L40 26 L40 78 Q41 90 30 90 L8 90 Q1 90 3 82 Q7 74 16 74 Z"/><path d="M60 26 L84 26 L84 74 Q93 74 97 82 Q99 90 92 90 L70 90 Q59 90 60 78 Z"/></g>
    <ellipse cx="28" cy="24" rx="17" ry="9" fill="#fff" stroke="#d6dde6" stroke-width="2"/><ellipse cx="72" cy="24" rx="17" ry="9" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`,
  manteau: `<path d="M30 14 Q50 8 70 14 L88 32 L82 60 L76 54 L78 94 Q50 100 22 94 L24 54 L18 60 L12 32 Z" fill="#e94f64" stroke="#b0303f" stroke-width="3" stroke-linejoin="round"/>
    <path d="M24 40 Q50 46 76 40 M23 62 Q50 68 77 62 M22 82 Q50 88 78 82" stroke="#b0303f" stroke-width="2.5" fill="none"/><path d="M50 22 L50 96" stroke="#fff" stroke-width="3"/>
    <path d="M30 16 Q50 30 70 16 Q66 8 50 11 Q34 8 30 16Z" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`,
  moufles: `<g fill="#2ec4b6" stroke="#1d8c82" stroke-width="3"><ellipse cx="12" cy="46" rx="7" ry="11"/><path d="M14 36 Q14 18 30 18 Q46 18 46 36 L46 66 Q46 80 30 80 Q14 80 14 66 Z"/>
    <ellipse cx="88" cy="46" rx="7" ry="11"/><path d="M54 36 Q54 18 70 18 Q86 18 86 36 L86 66 Q86 80 70 80 Q54 80 54 66 Z"/></g>
    <rect x="12" y="76" width="36" height="11" rx="5.5" fill="#fff" stroke="#d6dde6" stroke-width="2"/><rect x="52" y="76" width="36" height="11" rx="5.5" fill="#fff" stroke="#d6dde6" stroke-width="2"/>`,
  echarpe: `<path d="M10 30 Q50 46 90 30 L90 48 Q50 64 10 48 Z" fill="#ff5c5c" stroke="#c43c3c" stroke-width="3" stroke-linejoin="round"/>
    <path d="M58 50 L70 88 L54 92 L46 54 Z" fill="#ff5c5c" stroke="#c43c3c" stroke-width="3" stroke-linejoin="round"/>
    <path d="M24 38 L24 54 M40 42 L40 58 M74 40 L74 54 M50 70 L63 66 M53 82 L66 78" stroke="#fff" stroke-width="4"/>
    <path d="M55 92 L54 99 M61 90 L61 98 M67 89 L68 96" stroke="#c43c3c" stroke-width="3" stroke-linecap="round"/>`,
  casquette: `<path d="M18 64 Q18 18 54 18 Q90 18 90 64 Z" fill="#ffb703" stroke="#c98a00" stroke-width="3"/>
    <path d="M54 20 L54 62 M36 26 Q30 44 32 62 M72 26 Q78 44 76 62" stroke="#c98a00" stroke-width="2.5" fill="none"/>
    <path d="M18 62 Q4 66 4 76 Q30 80 56 70 Z" fill="#e08e00" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/><circle cx="54" cy="18" r="5" fill="#c98a00"/>`,
  chapeau: `<path d="M28 58 Q28 20 50 20 Q72 20 72 58 Z" fill="#f6d77a" stroke="#c9a640" stroke-width="3"/>
    <path d="M28 48 Q50 56 72 48 L72 58 Q50 66 28 58 Z" fill="#ff6fa5"/>
    <ellipse cx="50" cy="62" rx="46" ry="14" fill="#f6d77a" stroke="#c9a640" stroke-width="3"/><path d="M28 58 Q50 70 72 58" stroke="#c9a640" stroke-width="2" fill="none"/>`,
  lunettes: `<path d="M4 44 L16 48 M96 44 L84 48" stroke="#2b2b40" stroke-width="4" stroke-linecap="round"/>
    <rect x="12" y="36" width="34" height="28" rx="13" fill="#2b2b40"/><rect x="54" y="36" width="34" height="28" rx="13" fill="#2b2b40"/>
    <path d="M45 46 Q50 40 55 46" stroke="#2b2b40" stroke-width="4" fill="none"/><path d="M19 44 L27 41 M61 44 L69 41" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  teeshirt: `<path d="M32 16 Q50 24 68 16 L92 30 L82 48 L72 42 L72 90 Q50 96 28 90 L28 42 L18 48 L8 30 Z" fill="#4fb8ee" stroke="#2a8cc4" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 17 Q50 28 62 17" stroke="#2a8cc4" stroke-width="3" fill="none"/><circle cx="50" cy="56" r="10" fill="#ffd23f"/>`,
  short: `<path d="M14 22 L86 22 L92 80 L56 80 L50 50 L44 80 L8 80 Z" fill="#2ec4b6" stroke="#1d8c82" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 32 L86 32" stroke="#1d8c82" stroke-width="3"/>`,
  creme: `<rect x="30" y="20" width="40" height="64" rx="10" fill="#fff" stroke="#7fb8e0" stroke-width="3"/><rect x="40" y="8" width="20" height="14" rx="3" fill="#ff8c1a"/>
    <circle cx="50" cy="52" r="11" fill="#ffd23f"/><path d="M50 34 L50 38 M50 66 L50 70 M32 52 L36 52 M64 52 L68 52" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>`,
  pull: `<path d="M32 14 Q50 22 68 14 L90 28 L92 82 L78 82 L76 44 L74 90 Q50 96 26 90 L24 44 L22 82 L8 82 L10 28 Z" fill="#ff9f1c" stroke="#d97706" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 15 Q50 26 62 15" stroke="#d97706" stroke-width="4" fill="none"/><path d="M26 86 Q50 92 74 86" stroke="#d97706" stroke-width="4" fill="none"/>
    <path d="M36 50 L43 57 L50 50 L57 57 L64 50 M36 64 L43 71 L50 64 L57 71 L64 64" stroke="#fff3d6" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  pantalon: `<path d="M22 8 L78 8 L84 94 L58 94 L50 34 L42 94 L16 94 Z" fill="#4a6fd1" stroke="#2f4f9e" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 18 L78 18 M32 26 L28 88 M68 26 L72 88" stroke="#2f4f9e" stroke-width="2.5"/>`,
  'pantalon-pluie': `<path d="M22 8 L78 8 L84 94 L58 94 L50 34 L42 94 L16 94 Z" fill="#ffd23f" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 72 L44 72 M56 72 L82 72" stroke="#cfd8dc" stroke-width="6"/>`,
  'pantalon-ski': `<path d="M18 30 L82 30 L86 96 L58 96 L50 50 L42 96 L14 96 Z" fill="#3a4fb0" stroke="#26357a" stroke-width="3" stroke-linejoin="round"/>
    <rect x="34" y="6" width="32" height="30" rx="4" fill="#3a4fb0" stroke="#26357a" stroke-width="3"/><path d="M36 8 L28 2 M64 8 L72 2" stroke="#26357a" stroke-width="5" stroke-linecap="round"/>
    <rect x="42" y="14" width="16" height="9" rx="2" fill="#7ed4ff"/><path d="M16 66 L44 66 M56 66 L84 66" stroke="#26357a" stroke-width="2.5"/>`,
  'lunettes-piscine': `<path d="M2 48 Q50 36 98 48" stroke="#2a8cc4" stroke-width="5" fill="none"/>
    <ellipse cx="30" cy="50" rx="17" ry="13" fill="rgba(126,200,255,.45)" stroke="#2a8cc4" stroke-width="4"/><ellipse cx="70" cy="50" rx="17" ry="13" fill="rgba(126,200,255,.45)" stroke="#2a8cc4" stroke-width="4"/>
    <path d="M47 49 L53 49" stroke="#2a8cc4" stroke-width="4"/><path d="M20 45 L27 42" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  'bonnet-bain': `<path d="M14 76 Q12 20 50 20 Q88 20 86 76 Q50 64 14 76 Z" fill="#7ed4ff" stroke="#3fa9d6" stroke-width="3"/>
    <g fill="#fff"><circle cx="34" cy="40" r="6"/><circle cx="64" cy="36" r="6"/><circle cx="50" cy="56" r="5"/><circle cx="24" cy="62" r="4"/><circle cx="76" cy="60" r="4"/></g>
    <g fill="#ffd23f"><circle cx="34" cy="40" r="2.5"/><circle cx="64" cy="36" r="2.5"/></g>`,
  'gants-vaisselle': `<g fill="#ffe14d" stroke="#d4b000" stroke-width="3" stroke-linejoin="round">
    <path d="M8 6 L42 6 L38 22 L12 22 Z"/><path d="M14 20 L36 20 L36 70 Q36 86 25 86 Q14 86 14 70 Z"/>
    <path d="M58 6 L92 6 L88 22 L62 22 Z"/><path d="M64 20 L86 20 L86 70 Q86 86 75 86 Q64 86 64 70 Z"/></g>
    <path d="M18 80 L18 94 M25 82 L25 96 M32 80 L32 94 M68 80 L68 94 M75 82 L75 96 M82 80 L82 94" stroke="#d4b000" stroke-width="5" stroke-linecap="round"/>`,
  'parapluie-troue': `<path d="M50 30 L50 80 Q50 92 40 92 Q32 92 32 84" stroke="#6b6b6b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M6 52 Q50 4 94 52 L86 46 L78 54 Q70 46 62 52 L56 44 L48 54 Q38 46 30 52 L22 44 L14 54 Z" fill="#9aa7b8" stroke="#6b7a8c" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#fdf8ee" stroke="#6b7a8c" stroke-width="2"><circle cx="34" cy="32" r="6"/><circle cx="64" cy="28" r="5"/><circle cx="50" cy="42" r="4"/><circle cx="78" cy="42" r="3.5"/></g>`,
  maillot: `<path d="M30 6 L34 24 Q20 34 20 56 L20 76 Q36 92 50 82 Q64 92 80 76 L80 56 Q80 34 66 24 L70 6 L62 6 L58 22 Q50 30 42 22 L38 6 Z" fill="#ff6fa5" stroke="#e0407f" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#fff"><circle cx="34" cy="50" r="4"/><circle cx="60" cy="58" r="4"/><circle cx="44" cy="70" r="4"/><circle cx="66" cy="40" r="3.5"/><circle cx="50" cy="44" r="3"/></g>`,
  chaussons: `<g fill="#c9a0dc" stroke="#9b6bb5" stroke-width="3"><path d="M6 76 Q2 40 26 36 Q46 36 46 66 Q46 84 32 84 L14 84 Q6 84 6 76 Z"/><path d="M94 76 Q98 40 74 36 Q54 36 54 66 Q54 84 68 84 L86 84 Q94 84 94 76 Z"/></g>
    <circle cx="20" cy="42" r="8" fill="#fff" stroke="#e3d3ec" stroke-width="2"/><circle cx="80" cy="42" r="8" fill="#fff" stroke="#e3d3ec" stroke-width="2"/>`,
  palmes: `<g fill="#2ec4b6" stroke="#1d8c82" stroke-width="3" stroke-linejoin="round"><path d="M18 8 L38 8 L44 30 Q48 70 28 96 Q4 88 4 60 Q6 34 18 26 Z"/><path d="M82 8 L62 8 L56 30 Q52 70 72 96 Q96 88 96 60 Q94 34 82 26 Z"/></g>
    <path d="M28 40 L20 80 M34 42 L34 86 M72 40 L80 80 M66 42 L66 86" stroke="#1d8c82" stroke-width="2"/>`,
  chaussettes: `<g fill="#fff" stroke="#d6dde6" stroke-width="3" stroke-linejoin="round"><path d="M14 10 L38 10 L38 66 Q38 86 22 86 L8 86 Q0 86 2 76 Q4 66 14 64 Z"/><path d="M62 10 L86 10 L86 64 Q96 66 98 76 Q100 86 92 86 L78 86 Q62 86 62 66 Z"/></g>
    <path d="M14 20 L38 20 M14 30 L38 30 M62 20 L86 20 M62 30 L86 30" stroke="#ff5c93" stroke-width="5"/>`,
  'bottes-pluie@pois': `<g fill="#ff5c5c" stroke="#c43c3c" stroke-width="3" stroke-linejoin="round">
    <path d="M18 18 L40 18 L40 78 Q41 90 30 90 L8 90 Q2 90 4 82 Q8 76 18 76 Z"/><path d="M60 18 L82 18 L82 76 Q92 76 96 82 Q98 90 92 90 L70 90 Q59 90 60 78 Z"/></g>
    <rect x="15" y="13" width="28" height="9" rx="4.5" fill="#c43c3c"/><rect x="57" y="13" width="28" height="9" rx="4.5" fill="#c43c3c"/>
    <g fill="#fff"><circle cx="26" cy="34" r="4"/><circle cx="33" cy="52" r="4"/><circle cx="24" cy="68" r="4"/><circle cx="12" cy="84" r="3.5"/><circle cx="74" cy="34" r="4"/><circle cx="67" cy="52" r="4"/><circle cx="76" cy="68" r="4"/><circle cx="88" cy="84" r="3.5"/></g>`,
  'bonnet@pompon': `<path d="M16 76 Q14 26 50 26 Q86 26 84 76 Z" fill="#ff8fb1" stroke="#e0607f" stroke-width="3"/>
    <path d="M18 58 Q50 50 82 58 M20 44 Q50 36 80 44" stroke="#fff" stroke-width="6" fill="none"/>
    <rect x="10" y="66" width="80" height="18" rx="9" fill="#e0607f"/><circle cx="50" cy="18" r="16" fill="#fff" stroke="#f3c6d3" stroke-width="2.5"/>`,
  'parapluie@grenouille': `<path d="M50 30 L50 80 Q50 92 40 92 Q32 92 32 84" stroke="#555" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M6 52 Q50 4 94 52 Q83 45 72 52 Q61 45 50 52 Q39 45 28 52 Q17 45 6 52 Z" fill="#6ad35a" stroke="#3f9a33" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="34" cy="20" r="10" fill="#6ad35a" stroke="#3f9a33" stroke-width="2.5"/><circle cx="66" cy="20" r="10" fill="#6ad35a" stroke="#3f9a33" stroke-width="2.5"/>
    <circle cx="34" cy="19" r="5.5" fill="#fff"/><circle cx="66" cy="19" r="5.5" fill="#fff"/><circle cx="35" cy="20" r="2.8" fill="#222"/><circle cx="67" cy="20" r="2.8" fill="#222"/>
    <path d="M36 36 Q50 46 64 36" stroke="#3f9a33" stroke-width="3" fill="none" stroke-linecap="round"/>`,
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
  grelotte: `<g class="pupils">${eye(114, 104)}${eye(146, 104)}</g><path d="M106 97 L120 92 M154 97 L140 92" stroke="${A.hairShade}" stroke-width="3" stroke-linecap="round"/>
    <rect x="117" y="130" width="26" height="9" rx="3" fill="#fff" stroke="#6a8fc0" stroke-width="2"/><path d="M121.5 130 L121.5 139 M126 130 L126 139 M130.5 130 L130.5 139 M135 130 L135 139 M139.5 130 L139.5 139" stroke="#6a8fc0" stroke-width="1.5"/>
    <circle cx="130" cy="114" r="6.5" fill="#ff6b6b"/>
    <path class="icicle" d="M131 119 L136 119 L133.5 128 Z" fill="#dff4ff" stroke="#8fd3ff" stroke-width="1.5" stroke-linejoin="round"/>`,
  ebloui: `<path d="M106 106 L122 104 M138 104 L154 106" stroke="${A.eyes}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M104 98 L110 101 M156 98 L150 101" stroke="${A.eyes}" stroke-width="2.5" stroke-linecap="round"/><path d="M122 128 Q130 124 138 128" ${MOUTH}/>`,
  sueur: `<circle cx="130" cy="100" r="44" fill="#ff5a5a" opacity=".3"/>
    <ellipse cx="104" cy="121" rx="10" ry="6.5" fill="#ff4d6d" opacity=".7"/><ellipse cx="156" cy="121" rx="10" ry="6.5" fill="#ff4d6d" opacity=".7"/>
    ${eye(114, 107)}${eye(146, 107)}<path d="M106 105 Q114 98 122 105 Z M138 105 Q146 98 154 105 Z" fill="${A.skin}"/>
    <path d="M106 105 L122 105 M138 105 L154 105" stroke="${A.eyes}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="130" cy="130" rx="8" ry="7" fill="#b04a5a"/><path d="M124 133 Q130 148 136 133 Z" fill="#ff8fa3" stroke="#e8709f" stroke-width="1.5"/>
    <path class="sweat" d="M90 78 Q84 90 90 94 Q96 90 90 78Z M170 80 Q164 92 170 96 Q176 92 170 80Z M118 62 Q113 72 118 75 Q123 72 118 62Z" fill="#9fdcff" stroke="#5bb6ec" stroke-width="1.5"/>`,
  gene: `<ellipse cx="102" cy="120" rx="12" ry="8" fill="#ff4d6d" opacity=".75"/><ellipse cx="158" cy="120" rx="12" ry="8" fill="#ff4d6d" opacity=".75"/>
    <circle cx="114" cy="105" r="8" fill="#fff" stroke="${A.eyes}" stroke-width="2"/><circle cx="146" cy="105" r="8" fill="#fff" stroke="${A.eyes}" stroke-width="2"/>
    <circle cx="114" cy="107" r="4.5" fill="${A.eyes}"/><circle cx="146" cy="107" r="4.5" fill="${A.eyes}"/>
    <path d="M106 93 Q114 88 122 93 M138 93 Q146 88 154 93" stroke="${A.hairShade}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="130" cy="130" rx="5" ry="6" fill="#b04a5a"/>`,
  perplexe: `<g class="pupils">${eye(114, 107)}${eye(146, 105)}</g><path d="M138 92 Q146 84 154 92" stroke="${A.hairShade}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M120 129 Q128 127 140 131" ${MOUTH}/>
    <path class="huh" d="M196 40 Q196 26 208 26 Q220 26 220 38 Q220 46 210 50 L210 58 M210 66 L210 68" stroke="#8e6bff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

/* ---------- RELIEF (même principe que la cuisine) ----------
   Un peu de volume sur des dessins qui restent simples : chaque forme pleine reçoit un dégradé radial (lumière en haut
   à gauche, ombre en bas à droite). Restent plats : ce qui a un attribut opacity (joues, reflets), les blancs sans contour
   (reflets des yeux), les couleurs rgba. Ids uniques : un dégradé défini dans un SVG ne sert pas dans un autre. */
const hex2rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const rgb2hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shade = (c, k) => rgb2hex(hex2rgb(c).map(v => (k > 0 ? v + (255 - v) * k : v * (1 + k))));
const lum = c => { const [r, g, b] = hex2rgb(c); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
let reliefId = 0;
function relief(inner) {
  const grads = {}; let defs = '';
  const grad = c => {
    if (grads[c]) return grads[c];
    const id = 'rl' + (++reliefId), soft = lum(c) > .85 ? .5 : 1; // les blancs : une ombre légère, pas du gris
    defs += `<radialGradient id="${id}" cx=".4" cy=".32" r=".78" fx=".32" fy=".22"><stop offset="0" stop-color="${shade(c, .35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.22 * soft)}"/></radialGradient>`;
    return (grads[c] = id);
  };
  const out = inner.replace(/<(path|circle|ellipse|rect)\b([^>]*?)(\/?)>/g, (m, tag, attrs, close) => {
    if (/\bopacity=/.test(attrs)) return m;
    const outlined = /\bstroke="#/.test(attrs);
    const a = attrs.replace(/\bfill="(#[0-9a-fA-F]{6})"/, (f, c) => (!outlined && lum(c) > .9 ? f : `fill="url(#${grad(c.toLowerCase())})"`));
    return `<${tag}${a}${close}>`;
  });
  return defs ? `<defs>${defs}</defs>${out}` : out;
}

/* ---------- La fille peinte (perso.js, tools/peint-perso.py) ----------
   Chaque calque peint (corps, tête, visage, vêtement porté) est un morceau de l'atlas art/perso.webp posé dans le MÊME
   viewBox que le dessin : il tombe exactement sur le corps. Peint (.vp) et dessiné (.vd) sont tous deux dans le SVG ;
   body.p-perso (les deux atlas chargés, game.js) montre le peint, sinon le dessin reste (repli). Un calque peint
   absent → son dessin reste visible même en mode peint. */
const PERSO_OK = typeof PERSO !== 'undefined';
// style en ligne : les règles « .perso svg { width: 100% } » visent aussi ce svg imbriqué (en SVG, px = unités du viewBox)
const slice = (href, [ax, ay, aw, ah], [W, H], x, y, w, h, cls = 'vp') =>
  `<svg class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${ax} ${ay} ${aw} ${ah}" preserveAspectRatio="none" style="overflow:hidden;width:${w}px;height:${h}px"><image href="${href}" width="${W}" height="${H}"/></svg>`;
// calque de la fille = rectangle rempli d'un motif (morceau d'atlas) : sa boîte englobante est celle du calque (un svg imbriqué
// compterait l'atlas entier dans getBoundingClientRect du personnage → placement dehors et contrôles faussés)
const pimg = n => { const r = PERSO_OK && PERSO.img[n]; if (!r) return ''; const [ax, ay, aw, ah, x, y, w, h] = r, id = 'pp-' + n.replace(/[^a-z0-9-]/gi, '_');
  return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${ax} ${ay} ${aw} ${ah}" preserveAspectRatio="none"><image href="art/perso.webp" width="${PERSO.atlas[0]}" height="${PERSO.atlas[1]}"/></pattern></defs><rect class="vp" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`; };
// dessin + calque peint (sans calque peint, le dessin reste) ; back : morceau dessiné derrière la tête, rien en peint
const peint = (n, drawn, back) => { const p = pimg(n); return p ? `<g class="vd">${drawn}</g>${back ? '' : p}` : drawn; };
// masques (un seul personnage dans la page : ids fixes). m-corps : ce qu'un vêtement porté cache du corps sans le recouvrir
// (culotte plus large que le pantalon) ; m-bas : le pantalon rentre dans les bottes hautes. Chaque morceau est un .wear :
// il s'allume avec son vêtement (wearEls).
const persoMasks = () => { const ids = Object.keys(CLOTHES), k = id => SKINS[id] || id, sk = id => SKINS[id] ? ` data-skin="${SKINS[id]}"` : '', M = '<rect x="-60" y="-60" width="380" height="480" fill="white"/>';
  const er = ids.filter(id => PERSO.img['e:' + k(id)]).map(id => `<g class="wear" data-id="${id}"${sk(id)} style="display:none">${pimg('e:' + k(id))}</g>`).join('');
  const tu = ids.filter(id => PERSO.tuck[k(id)]).map(id => `<rect class="wear" data-id="${id}"${sk(id)} style="display:none" x="-60" y="${PERSO.tuck[k(id)]}" width="380" height="200" fill="black"/>`).join('');
  const m = (id, c) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="380" height="480">${M}${c}</mask>`;
  return `<defs>${m('m-corps', er)}${m('m-bas', tu)}</defs>`; };
// la peau qu'un vêtement découvre (cuisses sous le manteau…) : sur le corps, sous tous les vêtements
const peau = () => Object.keys(CLOTHES).filter(id => PERSO.img['r:' + (SKINS[id] || id)])
  .map(id => `<g class="wear" data-id="${id}" style="display:none">${pimg('r:' + (SKINS[id] || id))}</g>`).join('');
// visage peint : l'expression peinte + les effets dessinés (goutte au nez, glaçon, sueur, « ? ») recalés sur le visage peint
const FX = /<path class="(nose-drop|icicle|sweat|huh)"[^>]*\/>/g;
const faceLayer = n => { const p = n === 'neutre' ? '' : pimg('f:' + n), fx = (FACES[n].match(FX) || []).join('');
  if (!PERSO_OK || (!p && n !== 'neutre')) return FACES[n];
  return `<g class="vd">${FACES[n]}</g>${p}${fx ? `<g class="vp" transform="matrix(.84 0 0 .84 20.8 8)">${fx}</g>` : ''}`; };

/* ---------- Le personnage complet : calques dans l'ordre de dessin ---------- */
function characterSVG() {
  const couette = `<g class="couette"><path d="M84 92 Q50 82 46 112 Q44 142 62 156 Q58 130 70 120 Q84 108 86 98 Z" fill="${A.hair}" stroke="${A.hairShade}" stroke-width="2"/>
    <path d="M70 100 Q56 112 58 138" stroke="${A.hairShade}" stroke-width="2" fill="none"/><circle cx="84" cy="94" r="6" fill="${A.hairTie}"/></g>`;
  const layer = z => `<g class="zone" data-zone="${z}"${PERSO_OK && z === 'bas' ? ' mask="url(#m-bas)"' : ''}>${Object.keys(CLOTHES).filter(id => CLOTHES[id].zone === z && WEAR[id])
    .map(id => `<g class="wear" data-id="${id}"${SKINS[id] ? ` data-skin="${SKINS[id]}"` : ''} style="display:none">${peint('w:' + (SKINS[id] || id), WEAR[SKINS[id]] || WEAR[id])}</g>`).join('')}</g>`;
  const byLayer = Object.keys(ZONES).sort((a, b) => ZONES[a].layer - ZONES[b].layer);
  const L = (...zs) => zs.filter(z => byLayer.includes(z)).map(layer).join('');
  const inner = `
  <ellipse class="shadow" cx="130" cy="336" rx="56" ry="9" fill="rgba(0,0,0,.12)"/>
  ${PERSO_OK ? persoMasks() : ''}
  <g class="body">${PERSO_OK ? `<g mask="url(#m-corps)">${pimg('corps')}</g>${peau()}` : ''}<g class="vd">
    <g class="couettes"><g class="couette-g">${couette}</g><g class="couette-d" transform="translate(260 0) scale(-1 1)">${couette}</g></g>
    <circle cx="130" cy="98" r="48" fill="${A.hair}"/>
    <path d="M119 232 L119 318 M141 232 L141 318" stroke="${A.skin}" stroke-width="20" stroke-linecap="round"/>
    <ellipse cx="114" cy="326" rx="14" ry="8" ${SK}/><ellipse cx="146" cy="326" rx="14" ry="8" ${SK}/></g>
    ${L('chaussettes')}
    <path class="vd" d="M106 226 L154 226 L156 250 Q143 257 132 246 L128 246 Q117 257 104 250 Z" fill="${A.under}" stroke="${A.underTrim}" stroke-width="2.5" stroke-linejoin="round"/>
    ${L('bas', 'pieds')}
    <g class="wet-feet" style="visibility:hidden;opacity:0" fill="#7ec8ff" stroke="#4aa3e8" stroke-width="1.5">
      <path d="M96 300 Q91 310 96 313 Q101 310 96 300Z M164 300 Q159 310 164 313 Q169 310 164 300Z M130 306 Q126 314 130 317 Q134 314 130 306Z"/>
      <path d="M100 340 Q114 334 128 340 M132 340 Q146 334 160 340" fill="none" stroke-width="3" stroke-linecap="round"/></g>
    <g class="vd"><rect x="121" y="132" width="18" height="24" fill="${A.skin}"/>
    <path d="M106 160 L88 224" stroke="${A.skin}" stroke-width="15" stroke-linecap="round"/>
    <path class="arm-d" d="M154 160 L172 224" stroke="${A.skin}" stroke-width="15" stroke-linecap="round"/>
    <path d="M106 152 Q130 146 154 152 L156 232 Q130 238 104 232 Z" fill="${A.under}" stroke="${A.underTrim}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M114 152 Q130 164 146 152" stroke="${A.underTrim}" stroke-width="2.5" fill="none"/></g>
    ${L('haut', 'manteau')}
    <g class="hands vd"><circle cx="87" cy="228" r="9.5" ${SK}/><circle class="hand-d" cx="173" cy="228" r="9.5" ${SK}/></g>

    ${L('cou', 'mains')}
    ${Object.keys(WEAR_BACK).filter(id => CLOTHES[id]).map(id => `<g class="wear" data-id="${id}" style="display:none">${peint('w:' + (SKINS[id] || id), WEAR_BACK[id], true)}</g>`).join('')}
    <g class="head">${PERSO_OK ? pimg('tete') : ''}<g class="vd">
      <circle cx="130" cy="100" r="44" fill="${A.skin}"/>
      <ellipse cx="104" cy="121" rx="7.5" ry="4.5" fill="${A.cheeks}" opacity=".7"/><ellipse cx="156" cy="121" rx="7.5" ry="4.5" fill="${A.cheeks}" opacity=".7"/>
      <path d="M126 115 Q130 119 134 115" stroke="${A.skinShade}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
      ${Object.keys(FACES).map(n => `<g class="face" data-face="${n}"${n === 'neutre' ? '' : ' style="visibility:hidden;opacity:0"'}>${faceLayer(n)}</g>`).join('')}
      <path class="fringe vd" d="M86 100 Q80 50 130 50 Q180 50 174 100 Q170 74 152 70 Q146 82 130 77 Q114 82 108 70 Q90 74 86 100 Z" fill="${A.hair}" stroke="${A.hairShade}" stroke-width="2"/>
      <path class="vd" d="M112 58 Q120 64 118 72 M144 58 Q140 66 146 72" stroke="${A.hairShade}" stroke-width="2" fill="none"/>
      <g class="wet" style="visibility:hidden;opacity:0">
        <path d="M92 72 L90 94 M104 64 L102 84 M156 64 L158 84 M168 72 L170 94" stroke="#4aa3e8" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <path d="M90 96 Q86 104 90 107 Q94 104 90 96Z M170 96 Q166 104 170 107 Q174 104 170 96Z" fill="#7ec8ff"/>
      </g>
    </g>
    ${L('joues', 'tete', 'yeux', 'tenue')}
<g class="glace" style="visibility:hidden;opacity:0"><path d="M80 222 L94 222 L87 246 Z" fill="#e8b46a" stroke="#b5813c" stroke-width="2" stroke-linejoin="round"/>
      <path d="M82 226 L91 234 M92 226 L84 236" stroke="#b5813c" stroke-width="1.5"/>
      <g class="boule"><circle cx="87" cy="214" r="11" fill="#ff9ec4" stroke="#e8709f" stroke-width="2"/><circle cx="84" cy="210" r="2.5" fill="#fff" opacity=".7"/></g></g>
    <g class="visor vd" style="visibility:hidden;opacity:0"><path d="M154 162 Q192 140 176 98" stroke="${A.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <ellipse cx="158" cy="90" rx="24" ry="8" transform="rotate(-8 158 90)" ${SK}/></g>
    <g class="fan" style="visibility:hidden;opacity:0"><path d="M60 150 L44 114 A38 38 0 0 1 84 112 Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M60 150 L52 113 M60 150 L64 111 M60 150 L75 111" stroke="#e0a800" stroke-width="2"/><rect x="57" y="148" width="6" height="16" rx="3" fill="#8a5a3b"/></g>
  </g>
`;
  return `<svg viewBox="0 -12 260 372" preserveAspectRatio="xMidYMax meet">${relief(inner)}</svg>`;
}

/* ---------- Dehors : ciel, sol, arbre de saison, temps qui tombe (viewBox 0 0 300 300, rogné) ---------- */
const SKY = { pluie: ['#8fa6bd', '#c3d0dc'], neige: ['#c9d6e3', '#eef3f8'], froid: ['#a9c6e0', '#e3eef7'],
  soleil: ['#5fb8f5', '#bfe6ff'], chaud: ['#4aa8f0', '#ffe9a8'], frais: ['#9fb8cc', '#dbe6ee'] };
const GROUND = { printemps: '#8fd46a', ete: '#a6d64f', automne: '#b9b25a', hiver: '#f4f8fc' };
function treeSVG(season, windy = false) {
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
  return `${trunk}<g class="crown${windy ? ' sway' : ''}"><circle cx="232" cy="120" r="38" fill="${crown}"/><circle cx="204" cy="130" r="24" fill="${crown}"/><circle cx="262" cy="128" r="24" fill="${crown}"/>${d}</g>`;
}
function weatherFx(w, x0 = 0, x1 = 300) {
  if (w === 'pluie') {
    let r = '';
    const n = Math.round(26 * (x1 - x0) / 300);
    for (let i = 0; i < n; i++) { const x = x0 + (i * 47) % (x1 - x0) + 4, y = (i * 83) % 300; for (let k = 0; k < 4; k++) r += `<path d="M${x} ${y - 300 * k} l-6 18"/>`; }
    return `<g class="rain" stroke="#e8f2ff" stroke-width="3.4" stroke-linecap="round" opacity=".85">${r}</g>`;
  }
  if (w === 'neige') {
    let f = '';
    const n = Math.round(30 * (x1 - x0) / 300);
    for (let i = 0; i < n; i++) { const x = x0 + (i * 53) % (x1 - x0) + 3, y = (i * 71) % 300, r = 3 + (i % 3) * 1.2; for (let k = 0; k < 4; k++) f += `<circle cx="${x}" cy="${y - 300 * k}" r="${r}"/>`; }
    return `<g class="snow" fill="#fff" opacity=".95">${f}</g>`;
  }
  return '';
}
/* feuille = ellipse 5×3 tournée, rotation dessinée dans le tracé (arcs) : un attribut transform sur un enfant empêche
   Chrome de composer l'animation du groupe (.leaves-fall) → SVG repeint à chaque image (perf-check, 11/12/2026) */
function leafPath(x, y, deg, fill) {
  const a = deg * Math.PI / 180, dx = +(5 * Math.cos(a)).toFixed(3), dy = +(5 * Math.sin(a)).toFixed(3);
  return `<path d="M${x + dx} ${y + dy} A5 3 ${deg} 1 0 ${x - dx} ${y - dy} A5 3 ${deg} 1 0 ${x + dx} ${y + dy}Z" fill="${fill}"/>`;
}
/* couleur d'un aplat c, opacité a, en mix-blend-mode multiply sur lui-même (bande sombre du sol), calculée d'avance :
   le vrai mix-blend-mode coûtait une passe hors écran par image dès que les rayons du soleil tournent (11/12/2026) */
function multiplyOver(c, a) {
  return '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return Math.round(255 * v * (1 - a + a * v)).toString(16).padStart(2, '0'); }).join('');
}
/* jardin peint (art/dehors-l|p.webp, tools/peint.py) : ciel transparent, le ciel de la météo passe derrière ; une image par
   orientation (CSS), posée dans le repère de la scène (SETTINGS.peint.dehors : x y largeur hauteur, la clôture vers y = 214).
   Par-dessus, des voiles FIXES selon le temps et la saison (rien d'animé) : gris par temps couvert, givre, neige, herbe sèche
   d'automne (fondu de y = 112 à 150, sous la ligne du ciel la plus basse, pour ne pas teinter le ciel). Montrés seulement quand les peintures sont chargées (body.p-dehors) ; sinon le sol dessiné reste. */
function dehorsPeint(w, season, ground) {
  const D = SETTINGS.peint.dehors, img = o => { const [x, y, W, H] = D[o];
    return `<image class="pd-${o}" href="art/dehors-${o}.webp" x="${x}" y="${y}" width="${W}" height="${H}" preserveAspectRatio="none"/>`; };
  const all = (c, a) => `<linearGradient id="vg${c.slice(1)}" gradientUnits="userSpaceOnUse" x1="0" y1="112" x2="0" y2="150"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>
    <rect x="-160" y="112" width="620" height="348" fill="url(#vg${c.slice(1)})" opacity="${a}"/>`;
  const sol = (c, a) => `<path d="M-160 216 Q90 204 460 216 L460 460 L-160 460 Z" fill="${c}" opacity="${a}"/>`;
  const voile = (w === 'neige' || season === 'hiver' ? all('#fff', .4) + sol('#fff', .62) : w === 'froid' ? all('#eaf4fa', .3) + sol('#e3f0f6', .45)
    : season === 'automne' ? sol('#d9a441', .25) : '') + (w === 'pluie' || w === 'frais' || w === 'neige' ? all('#6f8196', .16) : '');
  return `<g class="pd">${img('l')}${img('p')}${voile}</g>`;
}
/* wide : la grande scène dehors (plus large que la fenêtre, pour un écran en paysage). Fenêtre : la baie est haute, le ciel
   monte jusqu'à y = -600 ; la fenêtre prend la scène large et game.js (vueBaie) cadre le viewBox sur la vitre */
function outsideSVG(w, season, wide = false) {
  const x0 = wide ? -160 : 0, x1 = wide ? 460 : 300;
  const [s1, s2] = SKY[w] || SKY.frais;
  const grey = w === 'pluie' || w === 'frais' || w === 'neige';
  const ground = w === 'froid' ? '#d3e4da' : GROUND[season]; // grand froid sans neige : sol givré
  const cloud = (x, y, k, c) => `<g fill="${c}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="0" r="20"/><circle cx="22" cy="-8" r="24"/><circle cx="46" cy="0" r="18"/><rect x="-6" y="0" width="58" height="16" rx="8"/></g>`;
  const puddles = w === 'pluie' ? `<ellipse cx="70" cy="272" rx="40" ry="8" fill="#7fa8d8"/><ellipse cx="180" cy="286" rx="34" ry="6" fill="#7fa8d8"/>
    <ellipse class="ripple" cx="70" cy="272" rx="14" ry="3" fill="none" stroke="#e8f2ff" stroke-width="2"/>` : '';
  return `<svg viewBox="${wide ? '-110 40 520 260' : '0 0 300 300'}" preserveAspectRatio="xMidYMax slice">
  <defs><linearGradient id="sky-${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
  <rect x="${x0}" y="-600" width="${x1 - x0}" height="900" fill="${s1}"/><rect x="${x0}" width="${x1 - x0}" height="300" fill="url(#sky-${w})"/>
  ${grey ? '' : `<g class="sun-rays" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-opacity="1">${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${70 + Math.cos(a) * 38} ${64 + Math.sin(a) * 38} L${70 + Math.cos(a) * 50} ${64 + Math.sin(a) * 50}"/>`; }).join('')}</g>
  <circle class="sun" cx="70" cy="64" r="${w === 'chaud' ? 34 : 28}" fill="${w === 'chaud' ? '#ffc21a' : '#ffd23f'}"/>`}
  <g class="clouds">${cloud(30, 60, 1, grey ? '#7d8fa3' : '#fff')}${cloud(170, 40, 1.3, grey ? '#94a5b7' : '#fff')}${grey ? cloud(110, 90, .9, '#6f8196') : ''}${cloud(200, -90, 1.2, grey ? '#7d8fa3' : '#fff') + (grey ? cloud(40, -40, 1.1, '#8a9bae') + cloud(120, -190, 1.3, '#7d8fa3') : '')}</g>
  <path d="M${x0} 214 Q-60 230 0 220 Q80 200 160 214 Q230 226 300 210 Q380 196 ${x1} 216 L${x1} 460 L${x0} 460 Z" fill="${ground}"/>
  <path d="M${x0} 240 Q90 226 ${x1} 240 L${x1} 460 L${x0} 460 Z" fill="${multiplyOver(ground, .7)}"/>
  ${dehorsPeint(w, season, ground)}
  ${w === 'froid' ? `<ellipse cx="70" cy="272" rx="44" ry="9" fill="#d6f0ff" stroke="#fff" stroke-width="2"/><path d="M44 270 L60 274 M78 268 L98 272 M60 278 L74 276" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : ''}
  ${puddles}
  ${w === 'neige' ? `<ellipse cx="60" cy="262" rx="46" ry="12" fill="#fff"/><ellipse cx="170" cy="282" rx="40" ry="9" fill="#fff"/><ellipse cx="${x1 - 50}" cy="250" rx="50" ry="12" fill="#fff"/>` : ''}
  <g class="vec-d">${treeSVG(season, w === 'frais')}</g>
  <g class="pd${w === 'frais' ? ' sway' : ''}"><image href="art/arbre-${season}.webp" x="156" y="79" width="160" height="175" preserveAspectRatio="xMidYMax meet"/></g>
  ${season === 'automne' ? `<g class="leaves-fall">${[[190, 40], [250, 10], [215, -60], [270, -120], [200, -170], [240, -230]].map(([x, y], i) =>
    leafPath(x, y, i * 50, i % 2 ? '#e0782e' : '#c94a1f')).join('')}</g>` : ''}
  ${weatherFx(w, x0, x1)}
</svg>`;
}

/* ---------- Porte (viewBox 0 0 100 200) : le battant s'ouvre vers la gauche ---------- */
function doorSVG() {
  // peinte (art/porte-*.webp, SETTINGS.peint) : chambranle ouvert en bas, le jardin derrière, le battant qui pivote (.battant) ;
  // le dessin vectoriel (.vec) reste dessous en repli, masqué quand les images sont chargées (body.p-porte)
  const P = SETTINGS.peint, [W, H] = P.porte, [x1, y1, x2, y2] = P.battant, [v1, w1, v2, w2] = P.vue;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet">
  <g class="vec" transform="scale(${W / 100} ${H / 200})"><rect x="4" y="4" width="92" height="196" rx="6" fill="#8a5a3b"/></g>
  <rect x="${v1}" y="${w1}" width="${v2 - v1}" height="${w2 - w1}" fill="#fff6c9"/>
  <path d="M${v1} ${w2 - 360} Q${(v1 + v2) / 2} ${w2 - 420} ${v2} ${w2 - 360} L${v2} ${w2} L${v1} ${w2}Z" fill="#a6d64f"/>
  <image class="peint" href="art/porte-cadre.webp" x="0" y="0" width="${W}" height="${H}"/>
  <g class="battant"><g class="vec" transform="translate(${x1} ${y1}) scale(${(x2 - x1) / 76} ${(y2 - y1) / 188}) translate(-12 -12)">
    <rect x="12" y="12" width="76" height="188" fill="#e98b4a" stroke="#b5622b" stroke-width="3"/>
    <rect x="22" y="24" width="56" height="64" rx="5" fill="none" stroke="#b5622b" stroke-width="3"/>
    <rect x="22" y="104" width="56" height="80" rx="5" fill="none" stroke="#b5622b" stroke-width="3"/>
    <circle cx="76" cy="100" r="6" fill="#ffd23f" stroke="#b58a00" stroke-width="2"/></g>
    <image class="peint" href="art/porte-battant.webp" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" preserveAspectRatio="none"/></g>
</svg>`;
}

/* ---------- Bonhomme de neige (viewBox 0 0 100 140) : 3 boules + déco, qui apparaissent l'une après l'autre ---------- */
function snowmanSVG() {
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">
  <circle class="b1" cx="50" cy="110" r="28" fill="#fff" stroke="#c9d6e3" stroke-width="3"/>
  <circle class="b2" cx="50" cy="68" r="20" fill="#fff" stroke="#c9d6e3" stroke-width="3"/>
  <g class="b3"><circle cx="50" cy="36" r="15" fill="#fff" stroke="#c9d6e3" stroke-width="3"/>
    <circle cx="44" cy="32" r="2.5" fill="#333"/><circle cx="56" cy="32" r="2.5" fill="#333"/><path d="M50 37 L64 40 L50 41 Z" fill="#ff8c1a"/>
    <path d="M42 44 Q50 48 58 44" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <g class="deco"><path d="M31 64 L10 50 M69 64 L90 50" stroke="#7a5236" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M36 52 Q50 60 64 52 L64 58 Q50 66 36 58 Z" fill="#2ec4b6"/><path d="M36 22 L64 22 L60 6 L40 6 Z" fill="#333"/><rect x="32" y="20" width="36" height="5" rx="2" fill="#333"/>
    <circle cx="50" cy="66" r="2.5" fill="#333"/><circle cx="50" cy="76" r="2.5" fill="#333"/></g>
</svg>`;
}

/* ---------- Cerf-volant (viewBox 0 0 100 200) ; la ficelle est tracée à part (scenes.js), de sa main au cerf-volant ---------- */
function kiteSVG() {
  return `<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMin meet" overflow="visible">
  <path d="M50 70 Q60 100 46 120 Q34 140 52 160" stroke="#ff5c93" stroke-width="3" fill="none"/>
  <path d="M46 120 l-8 -4 l2 8 Z M52 160 l-8 -4 l2 8 Z" fill="#ffd23f"/>
  <path d="M50 4 L82 36 L50 70 L18 36 Z" fill="#ff5c93" stroke="#c43c6c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 4 L50 70 M18 36 L82 36" stroke="#c43c6c" stroke-width="2"/><path d="M50 4 L82 36 L50 36 Z M18 36 L50 70 L50 36 Z" fill="#ffd23f"/>
</svg>`;
}

/* ---------- Thermomètre de la fenêtre (viewBox 0 0 40 100) : pas de chiffres, juste la couleur et le niveau ---------- */
function thermoSVG(hot) {
  const c = hot ? '#ff4d4d' : '#3a8dde', top = hot ? 14 : 62;
  return `<svg viewBox="0 0 40 100"><rect x="12" y="6" width="16" height="74" rx="8" fill="#fff" stroke="#999" stroke-width="3"/>
  <rect x="16" y="${top}" width="8" height="${78 - top}" rx="4" fill="${c}"/><circle cx="20" cy="82" r="13" fill="${c}" stroke="#999" stroke-width="3"/></svg>`;
}

const STAR = c => `<svg viewBox="0 0 100 100"><path d="M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38Z" fill="${c}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`;
/* accessoires bonus gagnés : SKINS[id] = 'id@skin' (rempli par game.js) */
const SKINS = {};
// icône de l'armoire : peinte (art/habits.webp) quand elle existe, le dessin reste dessous pour le repli
const art = id => { const d = relief(ICON[SKINS[id]] || ICON[id] || ''), I = PERSO_OK && PERSO.icons, r = I && (I.img[SKINS[id]] || I.img[id]);
  if (!r) return `<svg viewBox="0 0 100 100">${d}</svg>`;
  const k = 92 / Math.max(r[2], r[3]), w = r[2] * k, h = r[3] * k;
  return `<svg viewBox="0 0 100 100"><g class="vd">${d}</g>${slice('art/habits.webp', r, I.atlas, (100 - w) / 2, (100 - h) / 2, w, h)}</svg>`; };
