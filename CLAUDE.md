# Habille-moi

https://thea.montaigu.org/habille/ — le personnage (Théa en avatar dessiné) attend devant la fenêtre ; on l'habille selon le temps qu'il fait, puis il sort par la porte. Tenue qui ne va pas = petite scène drôle dehors, il rentre tout seul, on répare. Jamais de « faux ». Règles, contenu, état d'avancement : `README.md`.

## Fichiers (où chercher)

- `game.js` : **moteur** — état (`game`), manches (`startRound`, `pickWeather` filtré par niveau, `needs` + chaussettes au niveau 3, `missGag`, `look` / `temp`, `wardrobeFor`), niveaux (`drawLevels`), accessoires bonus (`applySkins` → `SKINS` lu par art.js, `showGift`), fenêtre, armoire, expressions (`setFace`, `idleFace`), aide sur le bouton 👆 du kit (`aide`, `armHelp`, `showHelp`, `SETTINGS.aideS`), étoiles, démarrage. Briques GSAP reprises de la cuisine : `Scope`, `later`, `fly`, `drag`, `pop` / `popIn` / `bump`, `sparkle`, `splash`, `party`.
- `gestures.js` : mettre (`wear` ; au niveau 3, `slip` = « hein ? » si un vêtement `under` est déjà mis), crème solaire (`rubCream` : tube draggable sur la joue, frotter = distance glissée, tape = étale tout seul), enlever (`takeOff`, `tapPerso` = la plus petite zone touchée), réagir (`react`), la porte.
- `scenes.js` : `verdict()` (indispensable manquant d'abord ; un contresens à sa place = SA conséquence ; zone occupée = pas « oups »), `feel()` (bulle de pensée + cercle sur la partie du corps, cœurs), sortie (`goOut` → `outside` → `comeBack` / `win`), et les scènes : `GAGS` (dehors), `AFTER` (de retour dans la chambre), `WINS`.
- `content.js` : **contenu** — `AVATAR` (cheveux, peau, yeux), `ZONES`, `CLOTHES` (`under` = ordre réaliste, `socks` = chaussure fermée, `trapFor` = vêtement piège, `alwaysBad`, `gesture`), `WEATHERS` (`need` = toujours un haut, un bas, des chaussures + le temps, `miss`, `bad`, `win`, `seasons`, `base` = tenue déjà portée au niveau 1, `look` = décor, `temp` = froid/chaud, `levels`), `SOCKS_GAG`, `BONUS` (accessoires par paliers d'étoiles), `LEVELS` (`wardrobe`, `traps` = pièges proposés exprès, `order`, `socks` au niveau 3), `SETTINGS`.
- `art.js` : **dessins** SVG, passés par `relief()` (volume automatique, comme la cuisine : dessiner à plat, en couleurs pleines `#rrggbb`). Gros fichier : `grep -n`, jamais lu en entier. `WEAR.<id>` (porté, repère 0 0 260 360), `WEAR_BACK` (morceau derrière la tête), `ICON.<id>` (armoire), `FACES`, `ZONE_PT` / `ZONE_BOX`, `characterSVG`, `outsideSVG(temps, saison, large)`, `doorSVG`.
- `art/` + `tools/peint.py` : **décor peint** (15/12/2026, même méthode que cherche/véto) — `fond-l`/`fond-p` (mur, plinthe, parquet ; portrait repeint, `cover` calé en bas sur body), `baie` (baie vitrée du sol au plafond, 15/12 au soir : vitres trouées, la vue météo `outsideSVG` passe derrière dans `.vitre` ; `baie()` = border-image, cadre et rideaux intacts, seule la vitre s’étire : haute en paysage, bandeau en portrait ; `vueBaie()` cadre le viewBox), `porte-cadre` + `porte-battant` (images dans `doorSVG`, le battant pivote), `armoire` (border-image : crête, socle et portes intacts, milieu étiré), `planche` (étagère sous chaque habit). Sources `art-src/` (gitignoré, consignes `*.txt`, `tools/gemini-img.py`, `cutout.py`). Repères : `SETTINGS.sol` (ligne du sol = bas de la plinthe) et `SETTINGS.peint` (vitre, battant, tranches). Chaque peinture remplace son dessin **une fois chargée** (`body.p-fond`, `p-fenetre`, `p-porte`, `p-armoire`, `peindre()` dans game.js) : le décor dessiné reste le repli. `poseSol()` cale la grille sur la plinthe peinte (porte posée dessus, fille et armoire devant), `meubleTranches()` règle l'épaisseur du meuble (amincie s'il le faut pour des cases ≥ 12 vmin) ; les deux au relayout du kit. Dehors (15/12 au soir) : `dehors-l`/`dehors-p` (jardin, ciel détouré : le ciel météo d'`outsideSVG` passe derrière ; placés par `SETTINGS.peint.dehors`, une image par orientation en CSS) + `arbre-<saison>` ; `dehorsPeint()` ajoute des voiles FIXES (gris, givre, neige, automne) ; même scène dans la baie ; `vueDehors()` cadre la scène en portrait (fille plus petite). `body.p-dehors`, sinon dessin. Baie : bas posé sur le parquet (`baie()`, ligne du sol `fondGeo()`), jamais sur un décor fixe déclaré (`SETTINGS.decor`, `decorBoxes()` ; plante retirée de la peinture) ; contrôlé par overlap-check. Captures : `node tools/shot.js [dossier] [temps]`.
- `perso.js` + `art/perso.webp` + `art/habits.webp` : **la fille peinte** (tête d'après Théa, cheveux longs lâchés, 15/12/2026), générés par `tools/peint-perso.py` depuis `art-src/perso/` (`base.png` = repère des vêtements `w-*.png` ; `thea/base-2.png` + `thea/f-*.png` = tête et expressions). Chaque calque = `rect` rempli d'un motif de l'atlas (`pimg` dans art.js) : boîte englobante juste. `body.p-perso` une fois chargés, sinon le dessin SVG (repli). Captures : `node tools/shot-tenues.js`.
- `style.css` : `.room` = le mur (papier peint, repli) ; `.sol` = le sol en parquet (décor sans tape, rangée « sol » de la grille, sa bordure haute = la plinthe). `--floor` = profondeur du sol devant le mur. Porte posée sur la plinthe, fenêtre plus haut ; fille et armoire (`.meuble` : corniche, montants, portes ouvertes, pieds ; `#armoire` dedans, une étagère par rangée, colonnes choisies par `wardrobeGrid` pour les plus grandes cases) debout sur le sol. Paysage : baie | fille | porte | armoire ; portrait : baie haute à gauche jusqu'au parquet, la fille debout devant son bas (à gauche, ne cache pas plus de la moitié de la vitre : overlap-check), porte à droite, armoire devant en bas. Les boutons du kit sont rangés dans la bande du haut (`TheaKit.dock`).
- `sounds/` : bruitages fabriqués par `tools/make-sounds.py` (synthèse, aucune voix).
- `vendor/` : gsap, Draggable, MotionPathPlugin (3.15.1), howler (2.2.4), confetti (1.9.4). Jamais ouvert.
- `sw.js` : hors ligne. `VERSION` écrite par `python3 ../jeux-thea/tools/build.py .` (avant chaque commit), un nouveau fichier va dans `FILES`. Ne met jamais en cache un autre domaine (météo).
- `thea-kit.js` : copie du kit commun, ne pas modifier ici (FRAMEWORK § 9).

## Règles du moteur

- Tout ce qu'une manche lance vit dans sa portée (`Scope`) et s'arrête au changement de manche. Attente : `later(s, fn)`, jamais `setTimeout`. Rappel d'événement : `Scope.bind(fn)`.
- `startRound` remet à zéro **explicitement** le personnage et la porte (`clearProps`) : défaire la portée ne suffit pas quand une animation en a écrasé une autre.
- Ajouter un temps ou un vêtement = `content.js` + `art.js` (+ une scène dans `scenes.js` si nouvelle conséquence). Le moteur ne bouge pas.
- Une zone = une seule pièce ; en mettre une autre renvoie la première dans l'armoire.
- Grilles en `minmax(0, …fr)` + `min-width: 0`, bande du haut `overflow: hidden` : une piste `fr` ne descend jamais sous le contenu minimal. Le 29/11, au bout d'une trentaine d'étoiles, la bande dépassait l'écran en portrait et poussait la chambre (porte comprise) hors de l'écran : porte injoignable. `overlap-check` met 64 étoiles (pire cas) pour le voir.
- Accessoire bonus = dessin `WEAR['id@skin']` + `ICON['id@skin']` dans art.js, et une ligne `BONUS` : rien d'autre à toucher.

## Tester (obligatoire avant mise en ligne)

- `node tools/play-check.js --only pluie --level 1 2>&1 | tail -20` : joue réussite, crème solaire (à vitesse réelle, sinon le repli à 5 s masque un frottement cassé), chaque indispensable manquant (bonne conséquence, il rentre, ce qui manque clignote, jamais de « faux »), contresens, glisser et taper pour enlever.
- `node tools/overlap-check.js --only pluie --level 1 --size 1280x800,768x1024 2>&1 | tail -20` pendant le dev (un écran faux est remesuré une fois 0,5 s plus tard : une animation en cours ne compte pas, un vrai défaut reste) (sans filtre = suite complète, gros changement seulement) : chevauchements et cibles ≥ 12 vmin sur 6 tailles, chambre / habillé / dehors / retour, avec le vrai 🔄 du kit.
- `play-check` : la porte attend que la sortie COMMENCE (phase « dehors ») avant d'attendre la fin ; sinon une porte qui ne répond pas passe pour une sortie finie et tout se décale (22 échecs en cascade).
- Test de mutation : committer d'abord, casser par `sed`, restaurer par le `sed` inverse — jamais `git checkout <fichier>` (il efface aussi le travail non commité).
- Fluidité : `node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30` (scénario `tools/perf-scenario.js` : pluie niveau 1, repos, aide 👆 sur l'armoire, habiller au doigt, aide sur la porte, sortie). Dans le décor SVG animé (`.rain`, `.leaves-fall`…), **jamais d'attribut `transform` sur un enfant** (Chrome ne compose plus l'animation, tout le SVG se repeint : dessiner la rotation dans le tracé, cf. `leafPath`) ni de `mix-blend-mode` (couleur calculée d'avance, `multiplyOver`). Lueurs d'aide = deux ombres figées en fondu d'opacité, jamais un `box-shadow`/`drop-shadow` animé.
- Dans un test Playwright, `page.evaluate(() => { gsap.globalTimeline.timeScale(20); })` **avec accolades** : renvoyer la timeline fait boucler la sérialisation.

## Mise en ligne

`python3 ../jeux-thea/tools/build.py .`, commit, `git push`, puis `python3 ~/.openclaw/scripts/coolify-deploy.py habille` (Coolify construit depuis le dépôt ; pas de webhook). L'app Coolify `habille` (projet `thea`), l'ingress cloudflared et le CNAME sont l'affaire de Clawd, jamais d'ici.

<!-- COMMUN:DEBUT (bloc synchronisé depuis jeux-thea/docs/CLAUDE-commun.md, ne pas éditer ici) -->
## Consignes communes aux jeux de Théa

> Bloc synchronisé : source `jeux-thea/docs/CLAUDE-commun.md`. **Ne pas le modifier dans un jeu** : modifier la source, puis `python3 ../jeux-thea/tools/sync.py` (depuis un jeu) ou `python3 tools/sync.py` (depuis `jeux-thea`).
> Référence complète : `docs/FRAMEWORK.md` (copie synchronisée dans chaque dépôt). **La lire par section** (sommaire en tête), jamais en entière sans raison.

### Pour qui
Théa, **3 ans**, sur tablette. Elle ne lit pas.

### Règles de conception (Alban, non négociables) → FRAMEWORK § 3
- **Aucun texte à lire**, tout passe par l'image, l'animation et le geste.
- **Pas de voix de synthèse** (ni `speechSynthesis`, ni voix générée). Bruitages permis, mais le jeu reste compréhensible son coupé.
- **Jamais un bouton posé sur un élément de jeu**, ni un élément sur un autre (contrôlé par test).
- **Pas d'échec** : une erreur fait gigoter l'objet ou dire « non » au guide, rien de plus.
- **Gestes réalistes** : en versant, le récipient d'arrivée est en dessous ; le four s'allume avant d'enfourner ; etc.
- **Chaque geste a un résultat visible.** Déplacer un objet = le **glisser** à sa place ; une tape seule ne le déplace pas (pas de mode facile : retiré de tous les jeux le 13/12/2026). Les gestes qui sont des tapes dans la vie (couper, casser l'œuf, appuyer sur un bouton) restent des tapes (Alban, 29/11/2026).
- Grandes cibles (≈ 12 vmin min.), retour immédiat à chaque tape.
- **Toute page respecte les zones sûres via le kit** (14/12/2026 : en appli installée sur Android, la barre d'état et la barre de navigation recouvraient les écrans) : meta viewport avec `viewport-fit=cover` ; le conteneur racine et tout élément fixé au bord s'écartent de `var(--sat)` / `--sar` / `--sab` / `--sal` (définies par le kit = `env(safe-area-inset-*)`) ; hauteurs en `100dvh`, jamais `100vh` seul ; seul le décor (sans tapes) passe sous les barres. Test : `node ../jeux-thea/tools/safe-area-check.js --only <jeu>` (FRAMEWORK § 9).
- **La mise en page se recalcule via le relayout du kit, jamais figée à l'init** (14/12/2026 : en appli installée, Chrome démarre avec taille et zones sûres provisoires puis les corrige sans `resize`). Le kit surveille la géométrie (sonde `env(safe-area-inset-*)` + ResizeObserver, visualViewport, rotation, retour d'onglet…) et émet un `resize` (+ `TheaKit.onLayout(fn)`) quand elle change vraiment : tout calcul de taille en JS (colonnes, `vmin()` mis en cache, canvas, positions) se refait dans cet écouteur, **sans toucher à l'état de la partie**. Test : `node ../jeux-thea/tools/relayout-check.js --only <jeu>` (FRAMEWORK § 9).
- **Objets posés sur un tableau peint (cherche-et-trouve, trouve le chat…) : ils appartiennent à la peinture** (Alban, 06/12/2026). Taille selon la profondeur (petit au fond, à une fenêtre, sur un toit ; plus grand devant, à l'échelle des gens et objets voisins), pas de grossissement global ni de gros plancher ; teinte du tableau (filtre CSS déclaratif par tableau : soleil, crépuscule, neige, nuit…) et ombre douce au sol, jamais de halo ni de couleurs plus vives que le décor. Seule l'image rapetisse : la zone de tape reste ≥ 12 vmin. L'objet trouvé reprend ses vraies couleurs. Vérifier chaque tableau sur captures.
- **Images peintes → `tools/gpt-img.py`** (gpt-image-2, abonnement ChatGPT d'Alban, 19/12/2026 ; même interface que l'ancien outil, 3 formats natifs recadrés au ratio demandé, pas de fond transparent → détourage `cutout.py` ; FRAMEWORK § 18). **`gemini-img.py` = secours, seulement si Alban le décide** (payé à l'usage). Puis `cutout.py`, `peint.py` comme avant (15/12/2026, refonte d'habille) : un personnage ou un objet peint garde des **proportions vraies** (les bottes couvrent le bas des jambes, aucun trou ; des doigts de gant ronds d'enfant, jamais des griffes ; à défaut, des moufles). Une fenêtre qui sert à lire la météo est **grande et va jusqu'au sol** ; aucun élément peint du fond ne coupe un autre (contrôle dans `overlap-check`). **Discipline** : 3 générations au plus par image, un détourage propre *à la taille d'affichage* (pas au pixel ; s'il résiste après 2 essais → repeindre sur fond uni, recouvrir ou couper plus large), une passe bornée (~40 min) puis on livre et on liste ce qui reste. Un agent a été arrêté le 15/12 après 1 h passée à tourner en rond sur des masques. **Photo réelle d'un enfant** (modèle pour Théa, envoyée au générateur d'images avec l'accord d'Alban) : on la lit à son emplacement, elle ne va **jamais** dans le dépôt, `art-src`, un commit ou une capture publiée ; le résultat reste un dessin animé, pas un portrait.
- **L'aide ne vient jamais seule** : elle s'affiche seulement quand on tape le bouton d'aide 👆 ; si rien ne se passe (≈ 10 s), seul le bouton d'aide bouge (Alban, 06/12/2026). Bouton commun : `TheaKit.help` ; l'aide elle-même = `TheaKit.show` (voile troué + main qui rejoue le geste, 07/12/2026), jamais une simple lueur (FRAMEWORK § 9). **Pas de plein écran automatique** (07/12/2026) : seul le bouton ⛶. Manifeste PWA en `"display": "standalone"`, jamais `fullscreen` ni `display_override` (sinon l'appli installée démarre en plein écran, 13/12/2026).

### Pile technique → FRAMEWORK § 2, 5, 6
- **HTML + CSS + SVG + JS pur**, `<script>` classiques, pas de modules, pas d'outil de construction, pas de React/Vue.
- **GSAP 3.15.1** (cœur + Draggable + InertiaPlugin + MotionPathPlugin + Flip) pour toute animation qui réagit à l'enfant, tout enchaînement et tout glisser-déposer. Optionnels : Physics2DPlugin, MorphSVGPlugin.
- **Howler.js 2.2.4** pour les bruitages, **canvas-confetti 1.9.4** pour la fête de fin.
- Bibliothèques **copiées dans `vendor/`**, jamais chargées depuis un CDN (hors ligne + Cloudflare Access). Ajouter les nouveaux fichiers à `sw.js`.
- Phaser / KAPLAY / PixiJS : non (KAPLAY seulement pour un futur jeu d'action). Rive / Lottie : non.
- Kit commun `thea-kit.js` : **source dans `jeux-thea`**, copie dans chaque jeu, **jamais modifiée dans un jeu** (FRAMEWORK § 9).

### Économie de tokens (obligatoire) → FRAMEWORK § 12
1. Lire ce fichier, puis seulement la section utile de `docs/FRAMEWORK.md`.
2. **Ne jamais lire en entier** un fichier de contenu (dessins, recettes, tableaux) : `grep -n` puis lire autour.
3. **Ne jamais ouvrir `vendor/`, `node_modules/`.**
4. **Ne jamais réécrire ce que la pile fait** : glisser → Draggable ; enchaînement → `gsap.timeline()` ; attente → `gsap.delayedCall()` ; déplacement dans le DOM → Flip ; son → Howler. Un `pointermove` fait main ou des `setTimeout` en cascade = signal d'alerte.
5. Éditions ciblées, jamais réécrire un fichier entier. Un sujet par modification.
6. **Tests ciblés, pas de bout en bout par réflexe** (règle d'or d'Alban, 28/11/2026) : une fonction ajoutée ou corrigée se teste *spécifiquement* (`--only <id>`, l'écran ou le geste touché). La suite complète (`play-check.js` sans filtre, `overlap-check.js` toutes tailles) **seulement pour un gros changement** (moteur, kit commun, mise en page, migration). Toujours ne lire que la fin (`… 2>&1 | tail -20`).
   - **Pas d'emballement dans les tests** (Alban, 13/12/2026 : des correctifs qui passaient 20 à 40 min dans des suites de tests) : budget indicatif **~5 min de tests par correctif**. On lance le test qui couvre ce qui a changé, **une fois** ; on ne relance pas plusieurs suites « pour être sûr », ni en double en arrière-plan.
   - **Un nouveau test de régression reste petit** : le cas qui reproduit le bug (le format et le scénario signalés par Alban) + 1 format opposé (paysage/portrait). Pas de matrice « 10 formats × 3 parties × toutes les étapes » ; si un balayage large a un intérêt, il va derrière une option (`--full`) et le mode par défaut reste rapide (< 1 min).
   - **Captures** : 3 à 4 suffisent (tablette paysage, tablette portrait, téléphone portrait, + le cas signalé) ; pas de série par légume × étape × format.
   - **Perf-check** seulement si on touche aux animations, aux images ou à la mise en page, et en mode court.
7. Le contenu est déclaratif : ajouter une recette ou un tableau ne touche pas au moteur.
8. Mettre à jour README + partie spécifique de ce `CLAUDE.md` quand la structure change.

### Tests et mise en ligne → FRAMEWORK § 10, 11
- **Aucune mise en ligne sans tests verts** (dernière ligne `VERDICT: OK`) : les tests *ciblés* sur ce qui a changé suffisent pour une petite modif (règle 6). `playwright-core` est installé dans `~/thea-jeux/node_modules` (Chrome : `/Applications/Google Chrome.app`).
- Les nouveaux dessins restent à valider par Alban sur la tablette.
- **Fluide sur la tablette** (Redmi Pad 2, GPU Mali faible) : seuls `transform`/`opacity` s'animent en continu, décoration sans fin = animation du navigateur (pas une boucle GSAP), jamais de `filter`/`box-shadow` flou animé ; on enlève le coût, pas la beauté. Mesure : `node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30` (scénario `tools/perf-scenario.js`, captures avant/après `--shots`/`--diff`) → FRAMEWORK § 17.
- **Numéro de build** : après toute modification, avant le commit, `python3 ../jeux-thea/tools/build.py` (jamais de numéro ni de `VERSION` à la main) → FRAMEWORK § 11.
- Commits en français, messages courts et parlants. Dépôts publics : jamais de secret, jamais `deploy.py` (local, gitignoré).

### Mise en ligne sur Coolify → FRAMEWORK § 11
**Une seule appli installable** (14/12/2026) : l'accueil https://thea.montaigu.org et chaque jeu en sous-chemin **https://thea.montaigu.org/<jeu>/** (plus de sous-domaine par jeu). Seul l'accueil a un manifeste ; un jeu n'en a pas, son `sw.js` ne touche qu'à ses caches (`<jeu>-<build>`), ses chemins sont relatifs. Tous les sites tournent sur **Coolify (Dedibox), projet `thea`**, derrière Cloudflare Access `*.montaigu.org`. **Un `git push` ne met jamais en ligne** (pas de webhook). Se lance **depuis le Mac mini** (les scripts passent par l'accès SSH root à la Dedibox ; l'API HTTP de Coolify répond 403, ne pas l'essayer).

Deux modes, selon le site (la commande exacte est dans la partie propre au jeu, plus haut) :
- **Coolify construit depuis GitHub** (cuisine, habille, veto, dessine, potager, chat, bulles) : tests verts → `python3 ../jeux-thea/tools/build.py .` → commit → `git push` → `python3 ~/.openclaw/scripts/coolify-deploy.py <app>`. Le script attend la fin et affiche `✅ Déploiement terminé` ; il déploie **le dernier commit poussé**, donc un oubli de push = ancienne version en ligne.
- **Script local `deploy.py`** (accueil `jeux-thea`, `cherche`) : tests verts → `build.py` → commit → `git push` (sauvegarde) → `python3 deploy.py`. Il empaquette les fichiers de sa liste `FILES` (un nouveau fichier servi doit y entrer) et refuse si le numéro de build n'est pas à jour.

Vérifier (un `curl` public tombe sur la page Access, 302, ça ne prouve rien) :
- `node ../jeux-thea/tools/live-check.js --only <jeu>` : le jeu en ligne sous `/<jeu>/` (sans erreur console ni 404, SW de portée `/<jeu>/`, pas de manifeste propre) ; sans `--only` : l'accueil (manifeste, icônes, liens) + tous les jeux.
- `python3 ~/.openclaw/scripts/coolify-deploy.py --list` : nom, uuid et statut de chaque app.
- `python3 ~/.openclaw/scripts/dedibox.py exec "docker ps --format '{{.Image}} {{.Status}}' | grep <uuid>"` : en mode GitHub, l'image porte le **SHA du commit** déployé (`<uuid>:<sha>`), à comparer à `git rev-parse HEAD`. En mode `deploy.py` (tag `latest`), regarder un fichier dans le conteneur (`docker exec <conteneur> grep … /usr/share/nginx/html/index.html`).
- Côté tablette, le kit affiche 🔄 si le numéro de build du serveur a changé. La date du build est **tout en haut à droite** dans tous les jeux (Alban, 13/12/2026) : un jeu laisse ce coin libre (test `node ../jeux-thea/tools/kit-build-corner-check.js --only <jeu>`).

Hors de portée d'une session de jeu (c'est le travail de Clawd) : créer l'app Coolify d'un nouveau jeu (domaine `https://thea.montaigu.org/<jeu>`, routage par chemin ; plus d'ingress cloudflared ni de CNAME par jeu). Un nouveau jeu sans app Coolify → le demander, ne pas improviser.
<!-- COMMUN:FIN -->
