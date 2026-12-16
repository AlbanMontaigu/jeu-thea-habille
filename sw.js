/* Mode hors ligne : garde tous les fichiers du jeu en cache.
   VERSION suit le numéro de build : écrite par jeux-thea/tools/build.py, jamais à la main.
   L'appel météo (api.open-meteo.com) n'est JAMAIS mis en cache : il passe tout droit. */
const VERSION = 'habille-20261216-0814-a98534';
const FILES = [
  './', './index.html', './style.css', './content.js', './perso.js', './art.js', './gestures.js', './scenes.js', './game.js', './thea-kit.js',
  './vendor/gsap.min.js', './vendor/Draggable.min.js', './vendor/MotionPathPlugin.min.js', './vendor/howler.core.min.js', './vendor/confetti.browser.js',
  './sounds/pop.wav', './sounds/ding.wav', './sounds/splash.wav', './sounds/shake.wav', './sounds/door.wav',
  './art/fond-l.webp', './art/fond-p.webp', './art/baie.webp', './art/porte-cadre.webp', './art/porte-battant.webp', './art/armoire.webp', './art/planche.webp', './art/perso.webp', './art/habits.webp',
  './art/dehors-l.webp', './art/dehors-p.webp', './art/arbre-printemps.webp', './art/arbre-ete.webp', './art/arbre-automne.webp', './art/arbre-hiver.webp',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // seulement les caches de CE jeu (« <jeu>-<build> ») : tous les jeux partagent l'origine thea.montaigu.org (14/12/2026)
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k.split('-')[0] === VERSION.split('-')[0]).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// D'abord le réseau (pour avoir la dernière version), sinon le cache (hors ligne).
// Seulement nos propres fichiers : tout autre domaine (météo) n'est ni intercepté ni gardé.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
