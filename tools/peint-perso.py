#!/usr/bin/env python3
"""La fille peinte et ses vêtements (Gemini) : art-src/perso/*.png → art/perso.webp + art/habits.webp + perso.js.

Usage : python3 tools/peint-perso.py [--voir id,id]   (depuis le dépôt ; lit art-src/perso/, gitignoré)

Méthode (calques calés au pixel sur la même fille) :
  base.png              la fille debout de face, en sous-vêtements (fond blanc) → calques « corps » et « tete »
  w-<id>.png            la MÊME image retouchée par Gemini (run.sh habits.tsv, consigne edit.tpl) : elle porte <id>
  f-<nom>.png           la même, seule l'expression change (run.sh faces.tsv, face.tpl)
  icones-<n>.png        planches d'autocollants (icônes de l'armoire), découpées par cutout.py, ordre = ICONES ci-dessous
Un vêtement porté = les pixels qui changent entre base.png et w-<id>.png (recalage ±3 px, seuil, nettoyage), limités
à la région de sa zone du corps (ROI). Tous les calques partagent le repère de base.png, posé dans le viewBox du
personnage (0 0 260 360) par une seule mise à l'échelle : ils tombent donc exactement sur le corps.
Sorties : un atlas pour la fille (corps, tête, visages, vêtements portés), un pour les icônes, et perso.js (positions
dans l'atlas et dans le viewBox, zones du corps mesurées sur les calques). Le dessin SVG reste le repli.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art-src/perso')
K = .30            # échelle base.png → atlas (la fille ≈ 725 px de haut : net sur la tablette)
Q = 68             # qualité webp
# repère : centre de la fille, haut des cheveux et plante des pieds dans base.png → viewBox du dessin
BX, BTOP, BFEET = 900, 262, 2278
VX, VTOP, VFEET = 130, 50, 336
S = (VFEET - VTOP) / (BFEET - BTOP)
v = lambda x, y: (round(VX + (x - BX) * S, 2), round(VTOP + (y - BTOP) * S, 2))

# régions où chercher chaque zone (px de base.png : x1 y1 x2 y2) — le reste de l'image retouchée est ignoré ; le calque
# s'estompe sur 60 px au bord de sa région : garder chaque vêtement à plus de 60 px du bord
ROI = {
  'tenue': [(0, 0, 1792, 790), (1160, 0, 1792, 1760)], 'tete': (250, 0, 1550, 760), 'yeux': (500, 420, 1300, 760), 'joues': (560, 470, 1240, 800),
  'cou': (560, 640, 1240, 1400), 'haut': (300, 760, 1500, 1800), 'manteau': (300, 700, 1500, 1950),
  'mains': (250, 1100, 1550, 1720), 'bas': (450, 1180, 1350, 2400), 'pieds': (250, 1650, 1550, 2400),
  'chaussettes': (400, 1850, 1400, 2400),
}
FACE = (560, 470, 1240, 830)   # région du visage (expressions)
TROUS = {'parapluie'}   # le blanc du fond vu à travers (entre le manche et la tête) reste transparent ; pas la grenouille (yeux blancs)
RENTRE = {'bottes-pluie', 'apres-ski'}   # bottes hautes : le pantalon rentre dedans
PEAU = {'haut', 'manteau', 'bas', 'cou'}   # zones dont la peau découverte passe sous les autres vêtements (calque r:)

def clothes():
    txt = open(os.path.join(ROOT, 'content.js')).read()
    import re
    body = txt[txt.index('const CLOTHES'):txt.index('const WEATHERS')]
    return dict(re.findall(r"^\s+'?([a-z-]+)'?:\s*\{\s*zone:\s*'([a-z]+)'", body, re.M))

TETE = 'thea/base-2.png'   # la tête de Théa (15/12 : base.png retouchée, photo de référence hors dépôt) ; visages : thea/f-*.png
PAD = 288   # parapluies : retouchés sur base-haut.png (base.png + 288 px de blanc en haut, format 2:3) pour que la toile tienne
def tall(f): im = Image.open(os.path.join(SRC, f)); return im.height / im.width > 1.42
def load(f): return np.asarray(Image.open(os.path.join(SRC, f)).convert('RGB').resize((1792, 2400 + PAD * tall(f)), Image.LANCZOS)).astype(np.int16)

def half_flood(m):
    """remplissage depuis le bord d'un masque (à mi-résolution : floodfill de PIL est lent), renvoie la zone atteinte"""
    h, w = m.shape
    q = np.pad(m, ((0, h % 2), (0, w % 2)), constant_values=True)
    q = q[0::2, 0::2] & q[1::2, 0::2] & q[0::2, 1::2] & q[1::2, 1::2]   # un bloc n'est libre que tout entier : un contour fin bloque
    im = Image.fromarray(np.pad(q, 2, constant_values=True).astype(np.uint8) * 255).copy()
    ImageDraw.floodfill(im, (0, 0), 128)
    r = (np.asarray(im)[2:-2, 2:-2] == 128).repeat(2, 0).repeat(2, 1)[:h, :w]
    return r & m

def bg_mask(a):
    """fond = blanc relié au bord (comme cutout.py)"""
    return half_flood((a.min(2) >= 232) & (a.max(2) - a.min(2) <= 16))

def morph(m, f, n):  # MaxFilter = dilatation, MinFilter = érosion (n impair)
    return np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(f(n))) > 127

def fill_holes(m):
    return ~half_flood(~morph(m, ImageFilter.MaxFilter, 3))

def register(b, e):
    """petit décalage (±3 px) qui aligne la retouche sur la base"""
    sb = np.asarray(Image.fromarray(b.astype(np.uint8)).convert('L').resize((896, 1200))).astype(float)
    se = np.asarray(Image.fromarray(e.astype(np.uint8)).convert('L').resize((896, 1200))).astype(float)
    best = min(((np.abs(np.roll(se, (dy, dx), (0, 1)) - sb)[40:-40, 40:-40].mean(), dx, dy)
                for dy in range(-3, 4) for dx in range(-3, 4)))
    return np.roll(e, (2 * best[2], 2 * best[1]), (0, 1)), best[1:]

def layer(base, bbg, f, roi, open_=7, thr=34, trous=False, grow=5, haut_tige=False, peau=False):
    e, sh = register(base, load(f))
    bl = lambda a: np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.int16)
    d = np.abs(bl(e) - bl(base)).max(2)
    m = d > thr
    rects = roi if isinstance(roi, list) else [roi]   # une région = un rectangle ou une liste de rectangles
    r = np.zeros_like(m)
    for x1, y1, x2, y2 in rects: r[y1:y2, x1:x2] = True
    bge = bg_mask(e)
    m |= ~bge & bbg               # ce qui apparaît sur le fond (un revers blanc sur fond blanc ne se voit pas dans la différence)
    m &= r & ~bge
    raw = m.copy()
    m = morph(morph(m, ImageFilter.MinFilter, open_), ImageFilter.MaxFilter, open_)      # ouverture : bruit, liserés
    m = morph(morph(m, ImageFilter.MaxFilter, 9), ImageFilter.MinFilter, 9)             # fermeture
    m |= raw & morph(m, ImageFilter.MaxFilter, 25)    # les contours fins collés au vêtement reviennent (ourlet de la culotte)
    m = fill_holes(m) & ~bge
    if haut_tige:   # bottes hautes : rien au-dessus du haut de la tige (éclats de jambe)
        rows = np.nonzero(m.sum(1) > 120)[0]
        if len(rows): m[:rows.min()] = False
    if trous: m &= ~((e.min(2) >= 232) & bbg)
    m = morph(m, ImageFilter.MaxFilter, grow) & ~bge & r                         # un peu de marge (bord peint)
    if trous: m &= ~((e.min(2) >= 232) & bbg)
    alpha = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.2))).astype(float)
    # bord doux : autour du vêtement, la retouche reprend la main en proportion de ce qui a changé (une peau à peine
    # repeinte se fond, un ourlet de culotte resté dessous est recouvert)
    near = morph(m, ImageFilter.MaxFilter, 31) & ~m & r & ~bge
    soft = np.where(near, np.clip((d - 10) / (thr - 10), 0, 1) * 255, 0).astype(np.uint8)
    alpha = np.maximum(alpha, np.asarray(Image.fromarray(soft).filter(ImageFilter.GaussianBlur(3))).astype(float))
    # fondu au bord de la région : une peau repeinte un peu autrement (cuisses sous le maillot) ne fait pas de couture nette
    H, W = m.shape; F = 60.
    fade = np.zeros((H, W))
    for x1, y1, x2, y2 in rects:
        ry = np.clip(np.minimum(np.arange(H) - y1 if y1 > 0 else np.full(H, F), y2 - 1 - np.arange(H) if y2 < H else np.full(H, F)) / F, 0, 1)
        rx = np.clip(np.minimum(np.arange(W) - x1 if x1 > 0 else np.full(W, F), x2 - 1 - np.arange(W) if x2 < W else np.full(W, F)) / F, 0, 1)
        fade = np.maximum(fade, ry[:, None] * rx[None, :])
    alpha = (alpha * fade).astype(np.uint8)
    # effacé : ce que le vêtement cache du corps sans le recouvrir (culotte plus large que le pantalon → fond dans la
    # retouche). Rendu en noir : masque SVG sur le calque du corps quand le vêtement est porté.
    er = ~bbg & bge & r
    er = morph(morph(er, ImageFilter.MinFilter, 5), ImageFilter.MaxFilter, 9)
    er = None if er.sum() < 600 else np.dstack([np.zeros(e.shape, np.uint8),
        np.asarray(Image.fromarray(er.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.5)))])
    rev = None
    if peau:   # la peau que la retouche découvre (cuisses sous un manteau, épaules du maillot) : calque à part, posé sur le
        # corps SOUS tous les vêtements — sinon elle se peindrait par-dessus le pantalon
        a_ = e.astype(int); R, G, B = a_[:, :, 0], a_[:, :, 1], a_[:, :, 2]
        sk0 = (R > 185) & (G > 135) & (R > G) & (G > B) & (R - B > 18) & (R - B < 105)
        sk = np.asarray(Image.fromarray((morph(sk0, ImageFilter.MinFilter, 3) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))) / 255.
        # la peau déborde de 12 px sur la peau de la base (invisible) : l'ourlet de la culotte restée dessous est recouvert
        over = morph(m, ImageFilter.MaxFilter, 25) & morph(sk0, ImageFilter.MinFilter, 3) & r & ~bge
        over = np.asarray(Image.fromarray((over * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(float)
        rev = np.dstack([e.astype(np.uint8), np.maximum(alpha * sk, over).astype(np.uint8)])
        alpha = (alpha * (1 - sk)).astype(np.uint8)
        if (rev[:, :, 3] > 128).sum() < 800: rev = None
    return np.dstack([e.astype(np.uint8), alpha]), sh, er, rev

def crop(rgba, pad=2):
    ys, xs = np.nonzero(rgba[:, :, 3] > 8)
    if not len(xs): return None
    x1, y1 = max(0, xs.min() - pad), max(0, ys.min() - pad)
    x2, y2 = min(rgba.shape[1], xs.max() + pad + 1), min(rgba.shape[0], ys.max() + pad + 1)
    return rgba[y1:y2, x1:x2], (x1, y1, x2, y2)

def pack(items, W=2048):
    """étagères : items = [(nom, Image)], renvoie l'atlas et {nom: (x, y, w, h)}"""
    pos, x, y, row = {}, 0, 0, 0
    for n, im in sorted(items, key=lambda t: -t[1].height):
        if x + im.width > W: x, y, row = 0, y + row + 2, 0
        pos[n] = (x, y, im.width, im.height); x += im.width + 2; row = max(row, im.height)
    atlas = Image.new('RGBA', (W, y + row), (0, 0, 0, 0))
    for n, im in items: atlas.paste(im, pos[n][:2])
    return atlas, pos

def small(rgba):
    im = Image.fromarray(rgba, 'RGBA')
    return im.resize((max(1, round(im.width * K)), max(1, round(im.height * K))), Image.LANCZOS)

def main():
    voir = sys.argv[sys.argv.index('--voir') + 1].split(',') if '--voir' in sys.argv else []
    C = clothes()
    base = load('base.png'); bbg = bg_mask(base)       # repère des vêtements (retouches w-*.png faites sur base.png)
    nb = load(TETE); nbg = bg_mask(nb)                  # même corps au pixel, tête de Théa (cheveux longs lâchés)
    A = np.dstack([nb.astype(np.uint8), (~nbg * 255).astype(np.uint8)])
    A[:, :, 3] = np.asarray(Image.fromarray(A[:, :, 3]).filter(ImageFilter.GaussianBlur(1)))
    items, place, zbox, tuck = [], {}, {}, {}
    # tête = au-dessus du menton + les cheveux longs (ce qui diffère de l'ancienne base, jusque sous les épaules) :
    # dessinée PAR-DESSUS haut, manteau, cou — les cheveux tombent sur le col
    yy = np.arange(2400)[:, None]
    hair = (np.abs(nb - base).max(2) > 30) & (yy < 1300) & ~nbg
    hair = morph(morph(hair, ImageFilter.MinFilter, 5), ImageFilter.MaxFilter, 5)
    hair = fill_holes(morph(morph(hair, ImageFilter.MaxFilter, 9), ImageFilter.MinFilter, 9)) & ~nbg
    head = (yy < 790) | hair
    head = np.asarray(Image.fromarray((head * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)))
    T = A.copy(); T[:, :, 3] = np.minimum(A[:, :, 3], head)
    for n, rgba in (('corps', A), ('tete', T)):
        c, box = crop(rgba); items.append((n, small(c))); place[n] = box
    for f in sorted(os.listdir(SRC)) + sorted('thea/' + g for g in os.listdir(os.path.join(SRC, 'thea')) if g.startswith('f-')):
        if not f.endswith('.png') or f.startswith('f-'): continue
        if f.startswith('w-'):
            id_ = f[2:-4]; zone = C.get(id_.split('@')[0])
            if not zone: print('  ? inconnu :', f); continue
            if tall(f):   # même calcul sur la base agrandie, puis retour au repère de base.png (y négatifs = au-dessus)
                rects = [(x1, 0 if y1 == 0 else y1 + PAD, x2, y2 + PAD) for x1, y1, x2, y2 in ROI[zone]]
                rgba, sh, er, rev = layer(np.pad(base, ((PAD, 0), (0, 0), (0, 0)), constant_values=255), np.pad(bbg, ((PAD, 0), (0, 0)), constant_values=True),
                                     f, rects, trous=id_ in TROUS)
                er = None if er is None else er[PAD:]
                off = PAD
            else:
                rgba, sh, er, rev = layer(base, bbg, f, ROI[zone], trous=id_ in TROUS, haut_tige=id_.split('@')[0] in RENTRE,
                                          peau=zone in PEAU); off = 0
            n = 'w:' + id_
        elif f.startswith('thea/f-'):
            rgba, sh, er, rev = layer(nb, nbg, f, FACE, open_=3, thr=22, grow=31); er = None; off = 0
            n = 'f:' + f[7:-4]
        else: continue
        c = crop(rgba)
        if not c: print('  vide :', f); continue
        if f.startswith('w-') and off: c = (c[0], (c[1][0], c[1][1] - off, c[1][2], c[1][3] - off))
        items.append((n, small(c[0]))); place[n] = c[1]
        if er is not None:
            ce = crop(er); items.append(('e:' + id_, small(ce[0]))); place['e:' + id_] = ce[1]
        if rev is not None:
            cr = crop(rev); items.append(('r:' + id_, small(cr[0]))); place['r:' + id_] = cr[1]
        if n.startswith('w:') and zone == 'pieds' and id_.split('@')[0] in RENTRE:
            # bottes hautes : le pantalon rentre dedans (masque sur la zone « bas » sous le haut de la tige)
            a_ = rgba[:, :, 3] > 128; rows = np.nonzero(a_.sum(1) > 120)[0]
            tuck[id_] = v(0, rows.min() + (60 if id_ == 'apres-ski' else 20))[1]   # sous le haut de la tige (sous la fourrure des après-ski) : ni jambe ni trou, ni pantalon qui dépasse à côté
        if n.startswith('w:'):
            z = C[id_.split('@')[0]]; x1, y1, x2, y2 = c[1]
            zb = zbox.setdefault(z, [x1, y1, x2, y2]); zbox[z] = [min(zb[0], x1), min(zb[1], y1), max(zb[2], x2), max(zb[3], y2)]
        if n.split(':')[1] in voir:
            Image.fromarray(c[0], 'RGBA').save(f'/tmp/voir-{n.split(":")[1]}.png')
        print(f'  {n:24} décalage {sh}  {c[1]}')
    atlas, pos = pack(items)
    atlas.save(os.path.join(ROOT, 'art/perso.webp'), quality=Q, alpha_quality=60, method=6)
    # v = empreinte de l'image : la page la charge en art/perso.webp?v=… (coordonnées et image toujours appariées,
    # jamais une ancienne image du cache HTTP avec les nouvelles coordonnées : bug du 16/12/2026)
    out = {'atlas': list(atlas.size), 'v': empreinte('art/perso.webp'), 'k': K, 'img': {}}
    for n, (x1, y1, x2, y2) in place.items():
        (vx1, vy1), (vx2, vy2) = v(x1, y1), v(x2, y2)
        out['img'][n] = list(pos[n]) + [vx1, vy1, round(vx2 - vx1, 2), round(vy2 - vy1, 2)]
    # zones du corps mesurées sur les vêtements peints (boîtes où taper pour enlever, points où ils arrivent)
    out['tuck'] = tuck
    out['zoneBox'] = {z: [*v(b[0], b[1]), *v(b[2], b[3])] for z, b in zbox.items()}
    icons = icon_atlas()
    if icons: out['icons'] = icons
    js = ('/* Généré par tools/peint-perso.py — ne pas modifier à la main.\n   La fille peinte : atlas art/perso.webp '
          '(corps, tête, visages f:, vêtements portés w:) et art/habits.webp (icônes).\n   img[nom] = [x, y, w, h dans '
          "l'atlas, x, y, w, h dans le viewBox du personnage]. */\nconst PERSO = " + json.dumps(out, separators=(',', ':')) + ';\n')
    open(os.path.join(ROOT, 'perso.js'), 'w').write(js)
    for f in ('perso.webp', 'habits.webp'):
        p = os.path.join(ROOT, 'art', f)
        if os.path.exists(p): print(f'{f} : {Image.open(p).size}, {os.path.getsize(p) // 1024} Ko')

def empreinte(rel):
    return hashlib.sha1(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:10]

ICONES = os.path.join(SRC, 'icones.json')   # {"icones-1.png": [4, 4, ["id", ...]], ...}
def icon_atlas(mx=180):
    if not os.path.exists(ICONES): return None
    cut = os.path.join(SRC, 'cut'); items = []
    for planche, (c, r, names) in json.load(open(ICONES)).items():
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools/cutout.py'), os.path.join(SRC, planche), str(c), str(r), cut,
                        *names, '--max', str(mx)], check=True, stdout=subprocess.DEVNULL)
        items += [(n, Image.open(os.path.join(cut, n + '.webp')).convert('RGBA')) for n in names if n != '-']
    atlas, pos = pack(items, 1024)
    atlas.save(os.path.join(ROOT, 'art/habits.webp'), quality=Q, alpha_quality=60, method=6)
    return {'atlas': list(atlas.size), 'v': empreinte('art/habits.webp'), 'img': {n: list(p) for n, p in pos.items()}}

if __name__ == '__main__':
    main()
