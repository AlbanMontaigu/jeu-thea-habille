/* ====== Habille-moi : CONTENU (données seulement, aucune logique) ======
   Ajouter un vêtement : une entrée dans CLOTHES + son dessin dans art.js (WEAR.<id> et ICON.<id>).
   Ajouter un temps : une entrée dans WEATHERS + son décor dans art.js (outside). Le moteur ne bouge pas. */

/* --- Avatar : réglages du dessin. Jamais de photo, jamais le prénom écrit (dépôt public). --- */
const AVATAR = {
  hair: '#8a5a3b',       // châtain
  hairShade: '#6e4529',  // mèches, ombre
  hairTie: '#ff6fa5',    // élastiques des couettes
  style: 'couettes',     // mi-longs, deux couettes
  skin: '#ffe2cc',
  skinShade: '#f4c4a6',
  cheeks: '#ffa9b4',
  eyes: '#5b3a24',       // marron
  under: '#ffffff',      // sous-vêtements
  underTrim: '#ffc2d8',
};

/* --- Zones du corps : une seule pièce par zone (en mettre une autre renvoie la première dans l'armoire).
   layer = ordre de superposition du dessin (petit = dessous). --- */
const ZONES = {
  chaussettes: { layer: 1 },
  bas:         { layer: 2 },
  pieds:       { layer: 3 },
  haut:        { layer: 4 },
  manteau:     { layer: 5 },
  cou:         { layer: 6 },
  mains:       { layer: 7 },
  joues:       { layer: 7.5 }, // crème solaire
  tete:        { layer: 8 },
  yeux:        { layer: 9 },
  tenue:       { layer: 10 }, // tenu à la main (parapluie)
};

/* --- Vêtements. tags = temps pour lesquels il est fait (sert aux intrus et à l'aide). --- */
const CLOTHES = {
  parapluie:      { zone: 'tenue',   tags: ['pluie'] },
  cire:           { zone: 'manteau', tags: ['pluie'] },
  'bottes-pluie': { zone: 'pieds',   tags: ['pluie'] },
  sandales:       { zone: 'pieds',   tags: ['chaud'] },
  baskets:        { zone: 'pieds',   tags: ['frais', 'soleil'] },
  bonnet:         { zone: 'tete',    tags: ['neige', 'froid'] },
  manteau:        { zone: 'manteau', tags: ['neige', 'froid'] },
  moufles:        { zone: 'mains',   tags: ['neige', 'froid'] },
  'apres-ski':    { zone: 'pieds',   tags: ['neige'] },
  echarpe:        { zone: 'cou',     tags: ['neige', 'froid'] }, // un plus dans la neige, jamais exigé
  casquette:      { zone: 'tete',    tags: ['soleil', 'chaud'] },
  chapeau:        { zone: 'tete',    tags: ['soleil', 'chaud'] },
  lunettes:       { zone: 'yeux',    tags: ['soleil', 'chaud'] },
  teeshirt:       { zone: 'haut',    tags: ['chaud', 'soleil'] },
  short:          { zone: 'bas',     tags: ['chaud'] },
  pull:           { zone: 'haut',    tags: ['froid', 'frais', 'neige'] },
  pantalon:       { zone: 'bas',     tags: ['froid', 'frais', 'neige', 'pluie'] },
  creme:          { zone: 'joues',   tags: ['soleil', 'chaud'], gesture: 'frotter' }, // un plus, jamais exigé : on la frotte sur les joues
};

/* --- Temps qu'il fait.
   need  : indispensables, un groupe = « l'un OU l'autre ». Au niveau 1 seul le 1er groupe compte.
   miss  : conséquence drôle quand le groupe de même rang manque.
   bad   : contresens grave (vêtement porté → conséquence).
   win   : la petite scène joyeuse dehors.
   seasons : saisons possibles (l'arbre dehors). --- */
const WEATHERS = {
  pluie: {
    seasons: ['printemps', 'automne'],
    need: [['parapluie', 'cire'], ['bottes-pluie']],
    miss: ['trempe', 'splotch'],
    bad: { sandales: 'splotch', baskets: 'splotch' },
    win: 'flaques',
  },
  neige: {
    seasons: ['hiver'],
    need: [['bonnet'], ['manteau'], ['moufles'], ['apres-ski']],
    miss: ['grelotte', 'grelotte', 'grelotte', 'grelotte'],
    bad: { sandales: 'grelotte' },
    win: 'bonhomme',
  },
  soleil: { // soleil doux (printemps, automne)
    seasons: ['printemps', 'automne'],
    need: [['lunettes'], ['casquette', 'chapeau']],
    miss: ['ebloui', 'ebloui'],
    bad: {},
    win: 'bulles',
  },
  chaud: { // grand soleil d'été
    seasons: ['ete'],
    need: [['casquette', 'chapeau'], ['lunettes'], ['sandales']],
    miss: ['ebloui', 'ebloui', 'brule'],
    bad: { manteau: 'sueur', cire: 'sueur', bonnet: 'sueur', moufles: 'sueur', echarpe: 'sueur', 'apres-ski': 'sueur', pull: 'sueur' },
    win: 'glace',
  },
  frais: { // frais et nuageux, du vent
    seasons: ['printemps', 'automne'],
    need: [['pull'], ['baskets']],
    miss: ['atchoum', 'atchoum'],
    bad: { sandales: 'atchoum' },
    win: 'cerf-volant',
  },
  froid: { // grand froid sans neige : sol givré, flaque gelée
    seasons: ['automne', 'hiver'],
    need: [['manteau'], ['bonnet'], ['moufles']],
    miss: ['grelotte', 'grelotte', 'grelotte'],
    bad: { sandales: 'grelotte', short: 'grelotte' },
    win: 'glissade',
  },
};

/* --- Niveaux : nombre de vêtements dans l'armoire (indispensables + intrus). --- */
const LEVELS = {
  1: { wardrobe: 4 },
  2: { wardrobe: 7 },
  3: { wardrobe: 10 },
};

/* --- Réglages du jeu --- */
const SETTINGS = {
  helpSoftS: 10,   // l'indispensable qui manque brille doucement
  helpStrongS: 20, // puis il sautille
  outsideS: 2.2,   // durée de la scène dehors avant la conséquence / la fête
};
