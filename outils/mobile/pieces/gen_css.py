#!/usr/bin/env python3
"""Écrit le bloc CSS des pièces (lots 06 à 08) dans src/m2.css, entre /*@P2:<page>@*/ et /*@/P2:<page>@*/.
Pièce fixe : proportions exactes du tableau. Pièce extensible : bords à l'échelle, milieu répété (round) avec 2 % de marge peinte sur les côtés."""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D)
from spec import PAGES
geo = json.load(open(os.path.join(D, 'geo.json')))
CSS = os.path.join(D, '..', 'src', 'm2.css')
U = 'var(--u)'
c = lambda v: f'calc({v:g} * {U})'


def bloc(page):
    cfg, g = PAGES[page], geo[page]['jour']
    pf, ht = cfg['pref'], f"m2-{cfg['pref']}"
    out = [f"/*@P2:{page}@*/"]
    noms = [n for n, *_ in cfg['pieces']]
    vs = [f"--{pf}-{n}=p2/{page}/{n}" for n in noms] + [f"--{pf}-{n}-o=p2/{page}/{n}-o" for n in noms if 'o' in g[n]]
    if '_anneau' in g: vs.append(f"--{pf}-ann=p2/{page}/anneau")
    out.append(f"@VARS {cfg['cont']} | " + ', '.join(vs))
    opts = {n: o for n, _, _, o in cfg['pieces']}
    for n in noms:
        e = g[n]; sel = f"@M.{ht} {cfg['sel'] + ' ' if cfg.get('sel') else ''}.m2-{pf}-{n}"; on = '' if n in cfg.get('tot', []) else '.m2-on'
        if 't' not in e:
            out.append(f"{sel}{{display:block!important;aspect-ratio:1024/{e['h']}}}")
            out.append(f"{sel}{on}{{background:var(--{pf}-{n}) 0 0/100% 100% no-repeat!important}}")
            continue
        t, b, h = e['t'], e['b'], e['h']
        pad = e.get('pad', [t, 40, b, 40])
        out.append(f"{sel}{{min-height:{c(h)}!important;padding:max(14px,{c(pad[0])}) {c(pad[1])} max(14px,{c(pad[2])}) {c(pad[3])}!important}}")
        w = f"{c(t)} {c(20.48)} {c(b)}"
        out.append(f"{sel}{on}::before{{border-width:{w}!important;border-image:var(--{pf}-{n}) {100 * t / h:.3f}% 2% {100 * b / h:.3f}% 2% fill/{w} stretch {opts[n].get('v', 'round')}!important}}")
        if 'o' in e:
            oy, oh = e['o']
            out.append(f"{sel}>.m2-o{{position:absolute;left:0;right:0;top:50%;height:{c(oh)};margin-top:{c(-(h / 2 - oy))};pointer-events:none}}")
            out.append(f"{sel}{on}>.m2-o{{background:var(--{pf}-{n}-o) 0 0/100% 100% no-repeat}}")
    if '_anneau' in g:
        for th, mac in (('jour', 'J'), ('nuit', 'N')):
            a = geo[page][th]['_anneau']
            out.append(f"@{mac}.{ht} .m2-tk{{--ks:{a['s']};--kx:{a['x']};--ky:{a['y']};--kix:{a['ix']};--kiy:{a['iy']};--kri:{a['ri']}}}")
    out.append(f"/*@/P2:{page}@*/")
    return '\n'.join(out)


s = open(CSS).read()
for page in (sys.argv[1:] or PAGES):
    b = bloc(page)
    m = re.search(r'/\*@P2:%s@\*/.*?/\*@/P2:%s@\*/' % (page, page), s, re.S)
    if m: s = s[:m.start()] + b + s[m.end():]
    else:
        i = s.index('/*@P2-FIN@*/'); s = s[:i] + b + '\n' + s[i:]
    print(page, b.count('\n') + 1, 'lignes')
open(CSS, 'w').write(s)
