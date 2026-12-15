#!/usr/bin/env python3
"""Prépare le décor peint de la chambre (Gemini) : art-src/*.png → art/*.webp, et mesure la ligne du sol.

Usage : python3 tools/peint.py      (depuis le dépôt ; lit art-src/, gitignoré)
  art-src/bg-l.png, bg-p.png    → art/fond-l.webp (1920 px de large), art/fond-p.webp (1080 px)   (mur, plinthe, parquet)
  art-src/baie.png              → art/baie.webp (baie vitrée du sol au plafond, rideaux repoussés, vitres trouées : la vue
                                  météo passe derrière ; étirée en hauteur seulement, border-image, cf. SETTINGS.peint.baie)
  art-src/porte.png             → art/porte-cadre.webp + art/porte-battant.webp (chambranle ouvert en bas, battant)
  art-src/armoire.png           → art/armoire.webp (meuble ouvert, étiré en border-image : bords intacts, milieu étiré)
  art-src/planche.png           → art/planche.webp (l'étagère sous chaque vêtement)
Consignes de peinture : art-src/*.txt ; génération : python3 tools/gemini-img.py OUT.png --ratio 16:9 < art-src/x.txt
Repères (vitre, ouverture de la porte, tranches de l'armoire) : SETTINGS.peint dans content.js, en px des images
détourées (art-src/cut, avant réduction). Une nouvelle peinture = relire ces repères sur une grille (cf. README).
"""
import os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, CUT, ART = (os.path.join(ROOT, d) for d in ('art-src', 'art-src/cut', 'art'))
os.makedirs(ART, exist_ok=True)
cut = lambda planche, c, r, names, mx, holes='': subprocess.run(
    [sys.executable, os.path.join(ROOT, 'tools/cutout.py'), os.path.join(SRC, planche + '.png'), str(c), str(r), CUT, *names,
     '--max', str(mx), '--holes', holes], check=True, stdout=subprocess.DEVNULL)
cut('baie', 1, 1, ['baie'], 2400, 'baie')
cut('porte', 2, 1, ['porte-cadre', 'porte-battant'], 2048)
cut('armoire', 1, 1, ['armoire'], 2048)
cut('planche', 1, 1, ['planche'], 1400)
cut('arbres', 2, 2, ['arbre-printemps', 'arbre-ete', 'arbre-automne', 'arbre-hiver'], 900, 'arbre-hiver')

def save(im, name, width, q=80):
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(ART, name + '.webp'), quality=q, method=6)
    return os.path.getsize(os.path.join(ART, name + '.webp'))

total = 0
for o, w in (('l', 1920), ('p', 1080)):
    im = Image.open(os.path.join(SRC, f'bg-{o}.png')).convert('RGB')
    # plante peinte à gauche retirée (15/12 : la baie vitrée la coupait) : on y recopie le mur, la plinthe et le parquet pris
    # 5 rayures plus à droite (345 px), avec un fondu de 48 px sur le bord droit et le bord haut du raccord
    a = np.asarray(im).astype(float); y0, y1 = (430, 1536) if o == "l" else (1150, 2752); X, D, F = 300, 345, 48
    wx = np.clip((X - np.arange(X)) / F, 0, 1)[None, :, None]; wy = np.clip((np.arange(y0, y1) - y0) / F, 0, 1)[:, None, None]
    m = np.minimum(wx, wy); a[y0:y1, :X] = a[y0:y1, D:D + X] * m + a[y0:y1, :X] * (1 - m)
    im = Image.fromarray(a.astype(np.uint8))
    if o == 'p':   # plinthe peinte trop bas (70 %) : on retire une bande du mur uni (rayures verticales, 10 périodes des pois)
        a = np.asarray(im).astype(float); L = 120; t = np.linspace(0, 1, L)[:, None, None]   # fondu de L lignes au raccord
        mix = a[420:420 + L] * (1 - t) + a[420 + 586:420 + 586 + L] * t
        im = Image.fromarray(np.concatenate([a[:420], mix, a[420 + 586 + L:]]).astype(np.uint8))
    a = np.asarray(im).astype(int); H, W = a.shape[:2]
    # ligne du sol = bas de la plinthe blanche : dernière ligne claire au-dessus du parquet (milieu de l'image)
    lum = a[:, W // 4: 3 * W // 4].mean(axis=(1, 2))
    rows = [y for y in range(H // 3, H - 1) if lum[y] > 225 and lum[y + 6:y + 30].mean() < 200]
    print(f'fond-{o} : {W}×{H}, sol (bas de la plinthe) à {rows[-1] / H:.3f}' if rows else f'fond-{o} : plinthe introuvable')
    total += save(im, f'fond-{o}', w, 76)

arm = Image.open(os.path.join(CUT, 'armoire.webp')).convert('RGBA'); a = np.array(arm)
a[830:945, :46, 3] = 0; a[830:945, 1664:, 3] = 0          # boutons qui dépassent des portes ouvertes (étirés sinon)
total += save(Image.fromarray(a), 'armoire', 1712 // 2, 80)
total += save(Image.open(os.path.join(CUT, 'baie.webp')).convert('RGBA'), 'baie', 640, 78)
total += save(Image.open(os.path.join(CUT, 'porte-cadre.webp')).convert('RGBA'), 'porte-cadre', 432, 82)
total += save(Image.open(os.path.join(CUT, 'porte-battant.webp')).convert('RGBA'), 'porte-battant', 364, 82)
total += save(Image.open(os.path.join(CUT, 'planche.webp')).convert('RGBA'), 'planche', 616, 82)
# dehors (jardin, art-src/dehors-l/p.png) : le ciel blanc peint devient transparent (blanc relié au bord du haut) pour que le
# ciel de la météo (dégradé, soleil, nuages d'outsideSVG) passe derrière ; bord adouci d'1 px
from PIL import ImageDraw, ImageFilter
for o, w in (('l', 1600), ('p', 900)):
    im = Image.open(os.path.join(SRC, f'dehors-{o}.png')).convert('RGB'); a = np.asarray(im).astype(int)
    white = (a.min(2) >= 232) & (a.max(2) - a.min(2) <= 16)
    m = Image.fromarray(np.pad(white, 2, constant_values=True).astype(np.uint8) * 255).copy()
    ImageDraw.floodfill(m, (0, 0), 128); sky = np.asarray(m)[2:-2, 2:-2] == 128
    alpha = Image.fromarray(((~sky) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    rows = np.where((~sky).any(1))[0]; print(f'dehors-{o} : {im.width}×{im.height}, haut du décor à {rows[0] / im.height:.3f}')
    total += save(Image.merge('RGBA', (*im.split(), alpha)), f'dehors-{o}', w, 70)
for n in ('printemps', 'ete', 'automne', 'hiver'):
    t = Image.open(os.path.join(CUT, f'arbre-{n}.webp')).convert('RGBA'); print(f'arbre-{n} : {t.width}×{t.height}')
    total += save(t, f'arbre-{n}', 300, 74)
for n in sorted(os.listdir(ART)): print(f'  {n:22} {os.path.getsize(os.path.join(ART, n)) // 1024} Ko')
print(f'total : {total // 1024} Ko')
