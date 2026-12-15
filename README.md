# Habille-moi

Jeu pour Théa (3 ans), sur tablette : le personnage attend devant la fenêtre, on l'habille selon le temps qu'il fait, puis il sort par la porte.
Sans texte à lire, sans voix ; quelques bruitages, mais tout se comprend son coupé.

But : reconnaître le temps et les saisons, la logique « s'il pleut, alors parapluie », et l'autonomie pour s'habiller le matin.

## Comment on joue

- **La baie vitrée** (grande, du haut du mur jusqu'au parquet ; en portrait, la fille se tient devant son bas) montre le temps (pluie, flaques, neige, soleil qui rayonne… ; thermomètre bleu ou rouge, buée quand il fait froid, jamais de chiffres) et la saison par l'arbre (fleurs au printemps, fruits l'été, feuilles rousses l'automne, branches nues l'hiver).
- **L'armoire** : taper un vêtement, il vole sur le personnage (le glisser marche aussi). Taper un vêtement porté (sur lui ou dans l'armoire) : il retourne dans l'armoire.
- **La crème solaire** : elle vole jusqu'à sa joue ; on frotte en faisant glisser le tube sur son visage (une tape sur le tube suffit, et au bout de 5 s il étale tout seul).
- **La porte** (sur le mur du fond, au ras du plancher) : il sort.
  - Tenue qui ne va pas : une petite scène **drôle** dehors (trempé, goutte au bout du nez…), il rentre tout seul, se remet (il s'ébroue comme un chien), et ce qui manquait **clignote** dans l'armoire. Jamais de croix ni de « non ».
  - Tenue réussie : scène joyeuse (il saute dans les flaques, fait un bonhomme de neige, des bulles, mange une glace, fait voler un cerf-volant, glisse sur la glace), confettis, une étoile, puis un autre temps.
- Aide : seulement sur demande, bouton main 👆 au bout de la bande du haut (kit commun). Après 10 s sans rien faire, seul ce bouton bouge ; une tape dessus fait briller et sautiller l'indispensable qui manque (ou le vêtement à enlever, ou la porte), jusqu'au prochain geste.
- Niveau : 1, 2 ou 3 pastilles dans la bande du haut (gardé sur la tablette). Raccourcis : `#w=pluie` (premier temps imposé), `#n=2` (niveau).

## Avancement

| Étape | État |
|---|---|
| Prototype : la pluie, 4 vêtements (parapluie, ciré, bottes de pluie, bonnet), « trempé », « saute dans les flaques » | ✅ à valider sur la tablette |
| Pluie complète : bottes de pluie (niveau 2), « splotch » dans la flaque si sandales, baskets ou pieds nus (il vide ses chaussures en rentrant) | ✅ |
| Neige : bonnet, manteau, moufles, après-ski (+ écharpe en plus) ; « grelotte » (nez rouge, glaçon, il souffle sur ses doigts) ; réussite = bonhomme de neige | ✅ à valider sur la tablette |
| Soleil (printemps, automne) : lunettes, puis casquette ou chapeau ; « ébloui » (yeux plissés, main en visière) ; réussite = bulles de savon | ✅ à valider sur la tablette |
| Chaud (été) : casquette ou chapeau, lunettes, sandales ; « ébloui », « ça brûle » (sautille pieds nus), « en sueur » (manteau, bonnet… : tout rouge, il s'évente) ; réussite = une glace ; crème solaire en plus, frottée sur les joues | ✅ à valider sur la tablette |
| Frais (printemps, automne, du vent) : pull, puis baskets ; « atchoum » (il éternue) ; réussite = cerf-volant | ✅ à valider sur la tablette |
| Froid (automne, hiver, sans neige : sol givré, flaque gelée) : manteau, puis bonnet et moufles ; « grelotte » (aussi en short ou en sandales) ; réussite = glissade sur la flaque gelée | ✅ à valider sur la tablette |
| Tenue complète à chaque partie du corps : aux niveaux 2 et 3 il part en sous-vêtements et il faut toujours un haut, un bas et des chaussures, en plus de ce que le temps demande (haut ou bas oublié = « oups », il se cache, tout rouge). Au niveau 1 il porte déjà une tenue de base adaptée et on ne cherche que l'indispensable du temps | ✅ |
| Ce qu'il ressent dehors, en images : bulle de pensée (🥶 💧 🥵 🤧 😳 🤕…) avec le dessin du vêtement qui manque, cercle sur la partie du corps concernée ; cœurs quand c'est réussi | ✅ à valider sur la tablette |
| Dessins avec du volume (dégradé de lumière, comme la cuisine) | ✅ à valider sur la tablette |
| Niveau 2 : tenue complète + intrus et 2 pièges, 10 vêtements | ✅ |
| Niveau 3 : 12 vêtements dans l'armoire, temps mélangés (pluie froide : ciré + bonnet + bottes ; soleil d'hiver : lunettes + manteau), chaussettes dans les chaussures fermées (sinon « ça pue »), ordre réaliste (chaussettes avant les chaussures, pull avant le manteau, écharpe par-dessus : sinon le vêtement glisse, « hein ? », et ce qui gêne brille) | ✅ à valider sur la tablette |
| Pantalons (jean, de pluie, de ski) exigés quand il fait froid (neige, froid, frais, temps mélangés) | ✅ |
| Vêtements pièges (lunettes de piscine, bonnet de bain, gants de vaisselle, parapluie troué, maillot, chaussons, palmes) : ils ressemblent au bon ; mis à sa place, c'est la conséquence du bon qui manque, et le bon brille. Palmes = il marche en canard et tombe, quel que soit le temps. Proposés exprès dès le niveau 2 | ✅ à valider sur la tablette |
| Accessoires bonus : 5 étoiles = bottes à pois, 10 = bonnet à gros pompon, 15 = parapluie grenouille (montrés en grand, puis portés) | ✅ à valider sur la tablette |
| Le vrai temps de Saint-Avertin (Open-Meteo) pour la 1re manche | à faire |

## Avatar

Dessiné (jamais de photo, jamais le prénom écrit : dépôt public). Réglages en tête de `content.js` (`AVATAR`) : cheveux châtains mi-longs en deux couettes, peau claire, yeux marron.

## Fichiers

`index.html`, `style.css`, `game.js` (moteur), `gestures.js` (gestes), `scenes.js` (sortie, scènes drôles et joyeuses), `content.js` (données), `art.js` (dessins), `art/` (décor peint de la chambre : fond paysage/portrait, baie vitrée, porte, armoire, étagère ; jardin dehors paysage/portrait à ciel transparent et arbre des 4 saisons ; webp produits par `tools/peint.py` depuis `art-src/`, gitignoré, peint par `tools/gemini-img.py` ; repères dans `SETTINGS.sol` / `SETTINGS.peint`), `sounds/` (bruitages synthétisés par `tools/make-sounds.py`), `vendor/` (GSAP 3.15.1, Howler 2.2.4, canvas-confetti 1.9.4), `thea-kit.js` (kit commun, copie), `sw.js` + `manifest.json` + `icons/` (`tools/make-icons.js`), `tools/` (tests).

## Tests

```sh
node tools/play-check.js --only pluie --level 1 2>&1 | tail -20   # parties jouées comme un enfant
node tools/overlap-check.js 2>&1 | tail -20                       # chevauchements, 6 tailles d'écran
node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30          # fluidité sur la tablette (tools/perf-scenario.js)
```
Dernière ligne : `VERDICT: OK` ou `VERDICT: FAIL`. `playwright-core` : `~/thea-jeux/node_modules`.
