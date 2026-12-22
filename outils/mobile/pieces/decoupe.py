#!/usr/bin/env python3
"""Découpe les tableaux téléphone (lots 06 à 08 : Méthode, Tarifs, Qui suis-je) en bandes empilables.
usage : python3 -I decoupe.py <dossier des lots extraits> <site> [page ...]
Chaque bande : fixe (décor) ou plaque à milieu extensible (border-image, milieu répété en « round », rendu raccordable).
Anneaux peints : effacés de la plaque puis rendus à part (calque avec transparence), pour rester ronds et centrés.
Ornements dans la zone extensible (rameaux) : déplacés sur un calque, la pierre dessous est reconstituée.
Sorties : fond/m/{jour,nuit}/p2/<page>/<pièce>.webp (+ -780.webp) et geo.json à côté de ce script."""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec import PAGES

LOTS, SITE = sys.argv[1], sys.argv[2]
CHOIX = sys.argv[3:] or list(PAGES)
TH = {'jour': '01_JOUR', 'nuit': '02_NUIT'}
GEO_F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'geo.json')
geo = json.load(open(GEO_F)) if os.path.exists(GEO_F) else {}


def sauve(arr, page, nom, th, seul=False):
    d = f'{SITE}/fond/m/{th}/p2/{page}'; os.makedirs(d, exist_ok=True)
    a = np.clip(arr, 0, 255).astype(np.uint8)
    im = Image.fromarray(a, 'RGBA' if a.shape[2] == 4 else 'RGB')
    q = 84 if im.mode == 'RGBA' else 80
    im.save(f'{d}/{nom}.webp', 'WEBP', quality=q, method=6)
    if seul: return
    im.resize((780, max(1, round(im.height * 780 / im.width))), Image.LANCZOS).save(f'{d}/{nom}-780.webp', 'WEBP', quality=q - 2, method=6)


def flou(x, sig):
    return cv2.GaussianBlur(x, (0, 0), sig)


def remplit(A, M, TEX, sig=10):
    """Remplace A là où M (0..1) par : ton bas-fréquence pris autour (flou normalisé) + grain de TEX (haute fréquence)."""
    ys, xs = np.nonzero(M > 0)
    mg = int(sig * 6)
    y0, y1, x0, x1 = max(0, ys.min() - mg), min(A.shape[0], ys.max() + mg), max(0, xs.min() - mg), min(A.shape[1], xs.max() + mg)
    a, m, tex = A[y0:y1, x0:x1], M[y0:y1, x0:x1], TEX[y0:y1, x0:x1]
    hors = (m < .02).astype(np.float32)
    bas = flou(a * hors[..., None], sig) / np.maximum(flou(hors, sig), 1e-4)[..., None]
    for _ in range(3):  # les trous plus larges que le flou : on recommence avec le résultat
        trou = flou(hors, sig) < .05
        if not trou.any(): break
        h2 = np.maximum(hors, (~trou).astype(np.float32))
        bas = np.where(trou[..., None], flou(bas * h2[..., None], sig * 2) / np.maximum(flou(h2, sig * 2), 1e-4)[..., None], bas)
    grain = tex - flou(tex, 3)
    a[:] = a * (1 - m[..., None]) + (bas + grain) * m[..., None]


def anneau(a, cx, cy, rr=((70, 84), (55, 66))):
    """Cercles extérieur et intérieur de l'anneau doré peint (Hough sur l'image adoucie) : (x, y, r) chacun."""
    R = rr[0][1] + 26; z = np.clip(a[cy - R:cy + R, cx - R:cx + R], 0, 255).astype(np.uint8)
    g = cv2.GaussianBlur(cv2.cvtColor(z, cv2.COLOR_RGB2GRAY), (0, 0), 1.5)
    out = []
    for lo, hi in rr:
        c = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1, minDist=200, param1=80, param2=20, minRadius=lo, maxRadius=hi)
        x, y, r = c[0][0]; out.append((float(cx - R + x), float(cy - R + y), float(r)))
    return out


def calque_anneau(a0, ext, inte):
    """L'anneau seul, coupé net sur ses deux bords, avec une ombre douce recalculée (rien de la plaque d'origine)."""
    (xo, yo, ro), (xi, yi, ri) = ext, inte
    ro += 1.5  # le cercle mesuré tombe parfois sur la moulure : on garde le bord extérieur entier
    R = int(ro + 10); x0, y0 = int(round(xo)) - R, int(round(yo)) - R
    z = a0[y0:y0 + 2 * R, x0:x0 + 2 * R].copy()
    ys, xs = np.mgrid[y0:y0 + 2 * R, x0:x0 + 2 * R]
    al = np.clip((ro + .3 - np.hypot(xs - xo, ys - yo)) / 1.4, 0, 1) * np.clip((np.hypot(xs - xi, ys - yi) - (ri - .3)) / 1.4, 0, 1)
    om = cv2.GaussianBlur(np.roll(np.roll(al, 3, 0), 1, 1), (0, 0), 3.2) * .55
    A = al + om * (1 - al)
    C = (z * al[..., None]) / np.maximum(A, 1e-4)[..., None] * (al / np.maximum(A, 1e-4))[..., None]
    return np.dstack([C, A * 255]), (x0, y0, 2 * R)


def efface_rangee(a, a0, y0, y1, xa, xb, dx):
    """Efface l'anneau d'une plaque unie : colonnes [xa, xb) recopiées depuis x+dx dans les mêmes lignes de l'intérieur de la plaque,
    ton recalé (écart mesuré de part et d'autre, interpolé, lissé en hauteur), bords fondus."""
    z = a0[y0:y1, 300:700]
    med = np.median(z.reshape(-1, 3), 0)
    prof = np.median(np.linalg.norm(z - med, axis=2), axis=1)
    ok = np.nonzero(prof < 3 * np.median(prof) + 6)[0]
    t, b = y0 + ok[0] + 2, y0 + ok[-1] - 1
    src = a0[t:b, xa + dx:xb + dx]
    gr = a0[t:b, xb:xb + 12].mean(1) - a0[t:b, xb + dx:xb + 12 + dx].mean(1)
    gr = flou(gr[:, None, :], 5)[:, 0]
    fill = src + gr[:, None]
    al = rect_doux((b - t, xb - xa), 0, 0, xb - xa, b - t, 1)
    al = np.minimum(al, np.clip(np.arange(xb - xa) / 3, 0, 1)[None, :])
    al = np.minimum(al, np.clip((xb - xa - np.arange(xb - xa)) / 14, 0, 1)[None, :])
    a[t:b, xa:xb] = a[t:b, xa:xb] * (1 - al[..., None]) + fill * al[..., None]
    return t, b


def efface_bords(a, a0, y0, y1, t, b, cx, cy, ro, dx):
    """Au-dessus et au-dessous de l'intérieur (moulure droite) : là où l'image s'écarte des mêmes lignes prises à x+dx, on recopie."""
    src = np.roll(a0, -dx, axis=1)
    x0, x1 = int(cx - ro * .7), int(cx + ro + 12)
    for r0, r1 in ((max(y0, int(cy - ro - 12)), t + 2), (b - 2, min(y1, int(cy + ro + 12)))):
        if r1 <= r0: continue
        z, s_ = a0[r0:r1, x0:x1], src[r0:r1, x0:x1]
        lz = cv2.cvtColor(np.clip(z, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
        ls = cv2.cvtColor(np.clip(s_, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
        m = (np.linalg.norm(lz - ls, axis=2) > 14).astype(np.uint8)
        m = cv2.dilate(m, np.ones((7, 7), np.uint8)).astype(np.float32)
        m = np.minimum(flou(m, 1.5) * 1.6, 1)
        a[r0:r1, x0:x1] = a[r0:r1, x0:x1] * (1 - m[..., None]) + s_ * m[..., None]


def copie(a, a0, r):
    """Rectangle [x0, x1) x [y0, y1) recopié depuis les mêmes lignes décalées de dx (séparation, anneau, interstice),
    ton recalé ligne par ligne d'après les colonnes voisines à gauche et à droite, bords gauche et droit fondus."""
    x0, y0, x1, y1, dx = r
    w = x1 - x0
    src = a0[y0:y1, x0 + dx:x1 + dx]
    gl = a0[y0:y1, x0 - 4:x0].mean(1) - a0[y0:y1, x0 - 4 + dx:x0 + dx].mean(1)
    gr = a0[y0:y1, x1:x1 + 4].mean(1) - a0[y0:y1, x1 + dx:x1 + 4 + dx].mean(1)
    gl, gr = flou(gl[:, None, :], 3)[:, 0], flou(gr[:, None, :], 3)[:, 0]
    t = np.linspace(0, 1, w)[None, :, None]
    fill = src + gl[:, None] * (1 - t) + gr[:, None] * t
    al = np.clip(np.minimum(np.arange(w) + 1, w - np.arange(w)) / 4, 0, 1)[None, :, None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - al) + fill * al


def bouche(a, a0, r, connus, tex):
    """Rectangle rebouché en pierre : ton de chaque ligne interpolé entre des colonnes de mur connues, grain fin de la pierre du lot."""
    x0, y0, x1, y1 = r
    z = flou(a0[y0:y1], 1.2)
    xs = [(c0 + c1) / 2 for c0, c1 in connus]
    v = np.stack([np.median(z[:, c0:c1], axis=1) for c0, c1 in connus], 1)
    X = np.arange(x0, x1)
    v = cv2.GaussianBlur(v, (0, 0), sigmaX=.1, sigmaY=6)
    low = np.stack([np.stack([np.interp(X, xs, v[y, :, c]) for c in range(3)], -1) for y in range(y1 - y0)])
    low = cv2.GaussianBlur(low, (0, 0), sigmaX=6, sigmaY=3)
    g = tex[y0:y1, x0:x1]
    fill = low + (g - flou(g, 4)) * 1.1
    al = rect_doux((y1 - y0, x1 - x0), 0, 0, x1 - x0 - 1, y1 - y0 - 1, 3)[..., None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - al) + fill * al


def disque(shape, cx, cy, r, f):
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    return np.clip((r + f - np.hypot(xs - cx, ys - cy)) / f, 0, 1).astype(np.float32)


def rect_doux(shape, x0, y0, x1, y1, f):
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    e = np.minimum.reduce([xs - x0, x1 - xs, ys - y0, y1 - ys]).astype(np.float32)
    return np.clip(e / f + 1, 0, 1)


def pierre_tex(th, shape, lot='l07'):
    pm = np.asarray(Image.open(f'{LOTS}/{lot}/03_ELEMENTS_ORIGINAUX/{th}/pierre-milieu.webp').convert('RGB'), dtype=np.float32)
    reps = (shape[0] // pm.shape[0] + 1, shape[1] // pm.shape[1] + 1, 1)
    return np.tile(pm, reps)[:shape[0], :shape[1]]


def raccord(p, t, b, K):
    """Milieu [t, h-b) raccordable à lui-même (répété) : ses K dernières lignes glissent vers les K lignes qui précèdent t."""
    h = p.shape[0]
    for j in range(K):
        w = (j + 1) / (K + 1)
        p[h - b - K + j] = p[h - b - K + j] * (1 - w) + p[t - K + j] * w


def efface_rameau(a, a0, r, how):
    """Rameau posé sur une plaque : masque serré (or : écart de jaune ; relief : écart à la médiane, plus grande tache),
    effacé dans a ; rend l'alpha doux (pleine image) du rameau pour le calque."""
    x0, y0, x1, y1 = r
    z8 = np.clip(a0[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    lab = cv2.cvtColor(z8, cv2.COLOR_RGB2LAB).astype(np.float32)
    dore = not isinstance(how, tuple)
    med = cv2.cvtColor(cv2.medianBlur(z8, 41 if dore else 31), cv2.COLOR_RGB2LAB).astype(np.float32)
    el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    if dore:
        m = ((lab[..., 2] - med[..., 2]) > 10).astype(np.uint8)
        n, lb, st, ce = cv2.connectedComponentsWithStats(m, 8)
        k = np.zeros_like(m); H, W = m.shape
        for i in range(1, n):  # le rameau : ni collé au bord du rectangle (cadre), ni dans un coin (bout de moulure)
            x, y, w, h, s_ = st[i]; cx, cy = ce[i]
            if s_ >= 40 and x > 0 and y > 0 and x + w < W and y + h < H and .12 * W < cx < .88 * W and .1 * H < cy < .9 * H: k[lb == i] = 1
        k = cv2.dilate(cv2.morphologyEx(k, cv2.MORPH_CLOSE, el(7)), el(9))
    else:
        m = (np.linalg.norm(lab - med, axis=2) > 14).astype(np.uint8)
        m[:2] = 0; m[-2:] = 0; m[:, :2] = 0; m[:, -2:] = 0  # le rectangle s'arrête juste avant le cadre voisin
        n, lb, st, _ = cv2.connectedComponentsWithStats(m, 8)
        k = (lb == (np.argmax(st[1:, 4]) + 1)).astype(np.uint8) if n > 1 else np.zeros_like(m)
        k = cv2.dilate(cv2.morphologyEx(k, cv2.MORPH_CLOSE, el(5)), el(11))
    k = k.astype(np.float32)
    z = a0[y0:y1, x0:x1]
    if dore:  # la même plaque, quelques centimètres plus loin sur les mêmes lignes, ton recalé en basse fréquence
        src = a0[y0:y1, x0 + how:x1 + how]
        ref = np.median(lab[k == 0].reshape(-1, 3), 0)
        w = (1 - k) * (np.linalg.norm(lab - ref, axis=2) < 14)  # recalage pris sur la plaque seule (pas la moulure du cadre)
        fill = src + flou((z - src) * w[..., None], 6) / np.maximum(flou(w, 6), 1e-3)[..., None]
    else:  # basse fréquence diffusée + grain d'un petit carreau propre de la niche
        sx = how[1]  # grain fin pris dans la plaque unie voisine, mêmes lignes
        low = cv2.inpaint(np.clip(flou(z, 1.5), 0, 255).astype(np.uint8), k.astype(np.uint8), 6, cv2.INPAINT_TELEA).astype(np.float32)
        g = a0[y0:y1, x0 + sx:x1 + sx]
        fill = low + (g - flou(g, 1.2))
    ms = np.minimum(flou(k, 1.2) * 1.3, 1)
    a[y0:y1, x0:x1] = z * (1 - ms[..., None]) + fill * ms[..., None]
    M = np.zeros(a.shape[:2], np.float32); M[y0:y1, x0:x1] = ms
    return M


def coupe(page, cfg, th):
    toiles, g = {}, {}
    for nom, y0, y1, o in cfg['pieces']:
        sn = o.get('src', cfg['src'])
        if sn not in toiles:
            t0 = np.asarray(Image.open(f"{LOTS}/{cfg['lot']}/{TH[th]}/{sn}.png").convert('RGB'), dtype=np.float32)
            toiles[sn] = (t0, t0.copy())
        a0, a = toiles[sn]
        e = {'h': y1 - y0}
        for r in o.get('copie', []): copie(a, a0, r)
        for r, kn in o.get('bouche', []): bouche(a, a0, r, kn, pierre_tex(th, a.shape[:2], cfg['lot']))
        dx = o.get('dx', 230)
        rr = o.get('rr', ((70, 84), (55, 66)))
        for cx, cy in o.get('mesure', []):
            ext, inte = anneau(a0, cx, cy, rr)
            e.setdefault('km', []).append([round(ext[0], 1), round(ext[1] - y0, 1), round(ext[2], 1), round(inte[0], 1), round(inte[1] - y0, 1), round(inte[2], 1)])
        for k, (cx, cy) in enumerate(o.get('anneaux', [])):
            ext, inte = anneau(a0, cx, cy, rr)
            if o.get('modele'):
                cal, (bx, by, bs) = calque_anneau(a0, ext, inte)
                mn = o['modele'] if isinstance(o['modele'], str) else 'anneau'
                sauve(cal, page, mn, th)
                g['_' + mn] = {'x': round(ext[0] - bx, 1), 'y': round(ext[1] - by, 1), 's': bs, 'ro': round(ext[2], 1), 'ri': round(inte[2], 1),
                                'ix': round(inte[0] - bx, 1), 'iy': round(inte[1] - by, 1)}
            t, b = efface_rangee(a, a0, y0, y1, int(ext[0] - ext[2] - 9), int(ext[0] + ext[2] + 16), dx)
            efface_bords(a, a0, y0, y1, t, b, ext[0], ext[1], ext[2], dx)
            e.setdefault('k', []).append([round(ext[0], 1), round(ext[1] - y0, 1)])
        if o.get('orn'):
            ys = [r[1] for r in o['orn']] + [r[3] for r in o['orn']]
            oy0, oy1 = min(ys), max(ys)
            if all(len(r) == 4 for r in o['orn']):  # ancienne méthode (Tarifs) : rectangle entier sur calque, pierre refaite dessous
                cal = np.zeros((oy1 - oy0, 1024, 4), np.float32)
                tex = pierre_tex(th, a.shape[:2], cfg['lot'])
                for (x0, ry0, x1, ry1) in o['orn']:
                    m = rect_doux(a.shape[:2], x0, ry0, x1, ry1, 6)
                    al = m[oy0:oy1]
                    cal[..., :3] += a0[oy0:oy1] * al[..., None]
                    cal[..., 3] = np.maximum(cal[..., 3], al * 255)
                    remplit(a, m, tex, 8)
            else:  # rameau seul (masque serré) sur calque ; dessous : plaque recopiée (dx) ou niche reconstituée ('relief', px, py)
                oy0, oy1 = oy0 - 8, oy1 + 8
                M = np.zeros(a.shape[:2], np.float32)
                for (x0, ry0, x1, ry1, how) in o['orn']:
                    M = np.maximum(M, efface_rameau(a, a0, (x0, ry0, x1, ry1), how))
                cal = np.dstack([a0[oy0:oy1], M[oy0:oy1] * 255])
            sauve(cal, page, f'{nom}-o', th)
            e['o'] = [oy0 - y0, oy1 - oy0]
        p = a[y0:y1].copy()
        if 's' in o:
            s0, s1 = o['s']; e['t'], e['b'] = s0 - y0, y1 - s1
            K = o.get('K', min(24, (s1 - s0) // 3))
            if K: raccord(p, e['t'], e['b'], K)
        if 'i' in o:
            x, y, w, hh = o['i']; e['pad'] = [y - y0, 1024 - x - w, y1 - (y + hh), x]
        sauve(p, page, nom, th)
        g[nom] = e
    for nom, sn, (x0, y0, x1, y1) in cfg.get('modules', []):
        t0 = np.asarray(Image.open(f"{LOTS}/{cfg['lot']}/{TH[th]}/{sn}.png").convert('RGB'), dtype=np.float32)
        sauve(t0[y0:y1, x0:x1], page, nom, th, seul=True)
        g['_' + nom] = [x1 - x0, y1 - y0]
    for nom, chemin in cfg.get('images', []):
        im = np.asarray(Image.open(chemin.format(lots=LOTS, th=th)).convert('RGB'), dtype=np.float32)
        sauve(im, page, nom, th)
        g['_' + nom] = [im.shape[1], im.shape[0]]
    return g

for page in CHOIX:
    cfg = PAGES[page]
    geo[page] = {th: coupe(page, cfg, th) for th in TH}
    print(page, len(cfg['pieces']), 'pièces')
json.dump(geo, open(GEO_F, 'w'), indent=1, ensure_ascii=False)
