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

/* --- Vêtements. tags = temps pour lesquels il est fait (sert aux intrus et à l'aide).
   under : au niveau 3 (ordre réaliste), se met AVANT ce qu'il y a dans ces zones (sinon il glisse : « hein ? »).
   socks : chaussure fermée, au niveau 3 elle demande des chaussettes.
   trapFor : vêtement PIÈGE, il ressemble à celui qu'il faut pour ces temps (mis à sa place, c'est l'indispensable qui manque :
             lunettes de piscine au soleil = ébloui). À partir du niveau 2, l'armoire en propose exprès.
   alwaysBad : conséquence drôle quel que soit le temps (les palmes). --- */
const CLOTHES = {
  parapluie:      { zone: 'tenue',   tags: ['pluie'] },
  cire:           { zone: 'manteau', tags: ['pluie'], under: ['cou'] },
  'bottes-pluie': { zone: 'pieds',   tags: ['pluie'], socks: true },
  sandales:       { zone: 'pieds',   tags: ['chaud'] },
  baskets:        { zone: 'pieds',   tags: ['frais', 'soleil'], socks: true },
  bonnet:         { zone: 'tete',    tags: ['neige', 'froid'] },
  manteau:        { zone: 'manteau', tags: ['neige', 'froid'], under: ['cou'] },
  moufles:        { zone: 'mains',   tags: ['neige', 'froid'] },
  'apres-ski':    { zone: 'pieds',   tags: ['neige'], socks: true },
  echarpe:        { zone: 'cou',     tags: ['neige', 'froid'] }, // un plus dans la neige, jamais exigé
  casquette:      { zone: 'tete',    tags: ['soleil', 'chaud'] },
  chapeau:        { zone: 'tete',    tags: ['soleil', 'chaud'] },
  lunettes:       { zone: 'yeux',    tags: ['soleil', 'chaud'] },
  teeshirt:       { zone: 'haut',    tags: ['chaud', 'soleil'], under: ['manteau'] },
  short:          { zone: 'bas',     tags: ['chaud'] },
  pull:           { zone: 'haut',    tags: ['froid', 'frais', 'neige'], under: ['manteau'] },
  chaussettes:    { zone: 'chaussettes', tags: ['froid', 'frais', 'neige', 'pluie'], under: ['pieds'] },
  pantalon:       { zone: 'bas',     tags: ['froid', 'frais', 'neige', 'pluie'] },
  'pantalon-pluie': { zone: 'bas',   tags: ['pluie'] },
  'pantalon-ski': { zone: 'bas',     tags: ['neige', 'froid'] },
  /* --- vêtements pièges --- */
  'lunettes-piscine': { zone: 'yeux',  tags: [], trapFor: ['soleil', 'chaud', 'soleil-hiver'] },
  'bonnet-bain':  { zone: 'tete',    tags: [], trapFor: ['neige', 'froid', 'pluie-froide'] },
  'gants-vaisselle': { zone: 'mains', tags: [], trapFor: ['neige', 'froid'] },
  'parapluie-troue': { zone: 'tenue', tags: [], trapFor: ['pluie', 'pluie-froide'] },
  maillot:        { zone: 'haut',    tags: ['chaud'], trapFor: ['frais', 'froid', 'neige'] },
  chaussons:      { zone: 'pieds',   tags: [], trapFor: ['pluie', 'frais', 'neige'] },
  palmes:         { zone: 'pieds',   tags: [], trapFor: ['pluie'], alwaysBad: 'palmes' },
  creme:          { zone: 'joues',   tags: ['soleil', 'chaud'], gesture: 'frotter' }, // un plus, jamais exigé : on la frotte sur les joues
};

/* --- Temps qu'il fait.
   need  : indispensables, un groupe = « l'un OU l'autre ». Au niveau 1 seul le 1er groupe compte.
   miss  : conséquence drôle quand le groupe de même rang manque.
   bad   : contresens grave (vêtement porté → conséquence).
   win   : la petite scène joyeuse dehors.
   seasons : saisons possibles (l'arbre dehors).
   look  : décor dehors (par défaut l'id du temps) ; temp : 'froid' (buée, thermomètre bleu) ou 'chaud' (thermomètre rouge).
   levels : niveaux où ce temps peut tomber (par défaut tous). --- */
const WEATHERS = {
  pluie: {
    seasons: ['printemps', 'automne'],
    need: [['parapluie', 'cire'], ['bottes-pluie']],
    miss: ['trempe', 'splotch'],
    bad: { sandales: 'splotch', baskets: 'splotch', chaussons: 'splotch' },
    win: 'flaques',
  },
  neige: {
    seasons: ['hiver'], temp: 'froid',
    need: [['bonnet'], ['manteau'], ['moufles'], ['apres-ski'], ['pantalon-ski', 'pantalon']],
    miss: ['grelotte', 'grelotte', 'grelotte', 'grelotte', 'grelotte'],
    bad: { sandales: 'grelotte', maillot: 'grelotte', chaussons: 'grelotte' },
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
    seasons: ['ete'], temp: 'chaud',
    need: [['casquette', 'chapeau'], ['lunettes'], ['sandales']],
    miss: ['ebloui', 'ebloui', 'brule'],
    bad: { manteau: 'sueur', cire: 'sueur', bonnet: 'sueur', moufles: 'sueur', echarpe: 'sueur', 'apres-ski': 'sueur', pull: 'sueur' },
    win: 'glace',
  },
  frais: { // frais et nuageux, du vent
    seasons: ['printemps', 'automne'],
    need: [['pull'], ['pantalon'], ['baskets']],
    miss: ['atchoum', 'atchoum', 'atchoum'],
    bad: { sandales: 'atchoum', maillot: 'atchoum' },
    win: 'cerf-volant',
  },
  froid: { // grand froid sans neige : sol givré, flaque gelée
    seasons: ['automne', 'hiver'], temp: 'froid',
    need: [['manteau'], ['bonnet'], ['moufles'], ['pantalon', 'pantalon-ski']],
    miss: ['grelotte', 'grelotte', 'grelotte', 'grelotte'],
    bad: { sandales: 'grelotte', short: 'grelotte', maillot: 'grelotte', chaussons: 'grelotte' },
    win: 'glissade',
  },
  /* temps mélangés : niveau 3 seulement */
  'pluie-froide': {
    look: 'pluie', temp: 'froid', levels: [3],
    seasons: ['automne', 'hiver'],
    need: [['cire'], ['bonnet'], ['bottes-pluie'], ['pantalon-pluie', 'pantalon']],
    miss: ['trempe', 'grelotte', 'splotch', 'grelotte'],
    bad: { sandales: 'splotch', baskets: 'splotch' },
    win: 'flaques',
  },
  'soleil-hiver': {
    look: 'soleil', temp: 'froid', levels: [3],
    seasons: ['hiver'],
    need: [['lunettes'], ['manteau'], ['pantalon', 'pantalon-ski']],
    miss: ['ebloui', 'grelotte', 'grelotte'],
    bad: { sandales: 'grelotte', short: 'grelotte' },
    win: 'bonhomme',
  },
};

/* sans chaussettes dans des chaussures fermées (niveau 3) */
const SOCKS_GAG = 'pue';

/* --- Accessoires bonus : débloqués par les étoiles, ils remplacent le dessin du vêtement (art.js : WEAR/ICON['id@skin']). --- */
const BONUS = [
  { stars: 5, id: 'bottes-pluie', skin: 'pois' },     // bottes à pois
  { stars: 10, id: 'bonnet', skin: 'pompon' },        // bonnet à gros pompon
  { stars: 15, id: 'parapluie', skin: 'grenouille' }, // parapluie grenouille
];

/* --- Niveaux : nombre de vêtements dans l'armoire (indispensables + intrus). --- */
const LEVELS = {
  1: { wardrobe: 4 },
  2: { wardrobe: 8, traps: 2 },
  3: { wardrobe: 10, traps: 3, order: true, socks: true }, // ordre réaliste, chaussettes dans les chaussures fermées
};

/* --- Réglages du jeu --- */
const SETTINGS = {
  helpSoftS: 10,   // l'indispensable qui manque brille doucement
  helpStrongS: 20, // puis il sautille
  outsideS: 2.2,   // durée de la scène dehors avant la conséquence / la fête
};
