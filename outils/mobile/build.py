#!/usr/bin/env python3
"""Fabrique la couche téléphone : commun/m2.css + commun/m2.js, et pose le chargeur dans le <head> des pages données.
usage : python3 build.py <site> [page.html ...]   (sans page : seulement les fichiers communs)"""
import hashlib, json, pathlib, re, sys

SP = pathlib.Path(__file__).resolve().parent
SITE = pathlib.Path(sys.argv[1])
PAGES = sys.argv[2:]
IS = '#_a #_b #_c #_d #_e #_f #_g #_h #_i #_j,html'
MAC = {'MJH': f'html.mob2.clair.m2-hd:is({IS})', 'MNH': f'html.mob2.m2-hd:not(.clair):is({IS})',
       'MJ': f'html.mob2.clair:is({IS})', 'MN': f'html.mob2:not(.clair):is({IS})',
       'J': f'html.mob2.clair:is({IS})', 'N': f'html.mob2:not(.clair):is({IS})', 'M': f'html.mob2:is({IS})'}
LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'


def ff(fam, style, w, fic, rng):
    return (f"@font-face{{font-family:'{fam}';font-style:{style};font-weight:{w};font-display:swap;"
            f"src:url(/accueil/polices/{fic}.woff2) format('woff2');unicode-range:{rng}}}")


POLICES = '\n'.join([
    ff('Cormorant Garamond', 'normal', '500 700', 'CormorantGaramond-normal-latin', LAT),
    ff('Cormorant Garamond', 'normal', '500 700', 'CormorantGaramond-normal-latin-ext', EXT),
    ff('Cormorant Garamond', 'italic', '500 700', 'CormorantGaramond-italic-latin', LAT),
    ff('Atkinson Hyperlegible Next', 'normal', '200 800', 'AtkinsonHyperlegibleNext-normal-latin', LAT),
    ff('Atkinson Hyperlegible Next', 'normal', '200 800', 'AtkinsonHyperlegibleNext-normal-latin-ext', EXT),
    ff('Atkinson Hyperlegible Next', 'italic', '200 800', 'AtkinsonHyperlegibleNext-italic-latin', LAT),
    ff('Cinzel', 'normal', '400 900', 'Cinzel-normal-latin', LAT),
])


def bg(m):
    sel, rel = m.group(1).strip(), m.group(2).strip()
    out = []
    for mac, th, suf in (('MJ', 'jour', '-780'), ('MN', 'nuit', '-780'), ('MJH', 'jour', ''), ('MNH', 'nuit', '')):
        out.append(f'@{mac} {sel}{{background-image:url(/fond/m/{th}/{rel}{suf}.webp)!important}}')
    return '\n'.join(out)


def vars_(m):
    """@VARS sel | --nom=chemin, --nom2=chemin! : variables url() par thème ; « ! » = pièce sans version -780 (toujours pleine taille)."""
    sel, defs = m.group(1).strip(), [x.strip() for x in m.group(2).split(',') if x.strip()]
    out = []
    for mac, th, suf in (('MJ', 'jour', '-780'), ('MN', 'nuit', '-780'), ('MJH', 'jour', ''), ('MNH', 'nuit', '')):
        corps = []
        for d in defs:
            nom, rel = d.split('=')
            plein = rel.endswith('!')
            corps.append(f"{nom.strip()}:url(/fond/m/{th}/{rel.strip().rstrip('!')}{'' if plein else suf}.webp)")
        out.append(f'@{mac} {sel}{{' + ';'.join(corps) + '}')
    return '\n'.join(out)


def css():
    s = (SP / 'src/m2.css').read_text()
    s = re.sub(r'^@VARS (.+?) \| (.+)$', vars_, s, flags=re.M)
    s = re.sub(r'^@BG (.+?) \| (.+)$', bg, s, flags=re.M)
    s = s.replace('/*@POLICES@*/', POLICES)
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    s = re.sub(r'@(MJH|MNH|MJ|MN|M|J|N)(?=[\s{,.:#\[])', lambda m: MAC[m.group(1)], s)
    s = re.sub(r'\n\s*\n+', '\n', s).strip() + '\n'
    assert '@BG' not in s and '@VARS' not in s and not re.search(r'@(M|J|N)\b', s), 'macro restante'
    return s


BILAN_ACCUEIL = {"fr": [[1, ["Étape 2", "Le bilan, chez vous", "Votre santé, vos habitudes, puis des tests simples qui donnent votre point de départ."]], [2, ["Étape 3", "Vos objectifs, ensemble", "Des objectifs concrets, qui comptent pour vous."]], [4, ["Étape 5", "Vos progrès, en chiffres", "On refait les tests régulièrement : vous voyez clairement ce qui a changé."]]], "en": [[1, ["Step 2", "The assessment, at your home", "Your health, your habits, then simple tests that give your starting point."]], [2, ["Step 3", "Your goals, together", "Concrete goals that matter to you."]], [4, ["Step 5", "Your progress, in figures", "We repeat the tests regularly: you see clearly what has changed."]]]}
"""Les trois plaques du bilan de l'accueil (téléphone) : figées, elles ne suivent pas le déroulé de Méthode (aucune formule dans le bilan de l'accueil)."""


def donnees():
    """Étapes (page Méthode), recopiées telles quelles à chaque fabrication : une seule source, la page officielle."""
    out = {}
    for lg, tar, meth in (('fr', 'tarifs/index.html', 'methode/index.html'), ('en', 'en/pricing/index.html', 'en/method/index.html')):
        t = (SITE / tar).read_text()
        bloc = re.search(r'<!--@offre-tarif-->(.*?)<!--/@offre-tarif-->', t, re.S).group(1)
        arts = re.findall(r'<article class="offre lune-c[^"]*" id="(lc-[a-z-]+)">(.*?)</article>', bloc, re.S)
        assert len(arts) == 4, len(arts)
        arts = [[i, re.sub(r'<img [^>]*>', '', h)] for i, h in arts]
        court = re.search(r'<p class="tf-court[^"]*">(.*?)</p>', t, re.S).group(1)
        m = (SITE / meth).read_text()
        ol = re.search(r'<ol class="chemin[^"]*"[^>]*>(.*?)</ol>', m, re.S).group(1)
        et = [list(x) for x in re.findall(r'<div class="et-t"><small>(.*?)</small><h3>(.*?)</h3><p>(.*?)</p></div>', ol, re.S)]
        assert len(et) == 5, len(et)
        out[lg] = {'etapes': et, 'bilan': BILAN_ACCUEIL[lg]}
    return out


def js():
    s = (SP / 'src/m2.js').read_text()
    assert s.count('/*@DONNEES@*/{}') == 1
    return s.replace('/*@DONNEES@*/{}', json.dumps(donnees(), ensure_ascii=False, separators=(',', ':')))


HERO = {'/': 'a1/h-haut', '/en/': 'a1/h-haut',
        '/activite-physique-adaptee-domicile/': 'p1/eveil/o-haut',
        '/remise-en-forme-domicile/': 'p1/elan/o-haut',
        '/preparation-physique-domicile/': 'p1/envol/o-haut',
        '/coach-sportif-enfants/': 'p1/plume/o-haut'}


def chargeur(v):
    carte = ','.join(f"'{k}':'{p}'" for k, p in HERO.items())
    return ('<!--m2--><script>(function(){var m=matchMedia("(min-width:1200px)");if(m.matches||Math.min(screen.width,screen.height)>=600)return;'
            'var h=document.documentElement,c=h.classList,r=window.devicePixelRatio||1;c.add("mob2");'
            'var hd=r*Math.min(innerWidth||390,600)>820;if(hd)c.add("m2-hd");'
            f'var H={{{carte}}}[location.pathname.replace(/index\\.html$/,"")],t=c.contains("clair")?"jour":"nuit";'
            f'document.write(\'<link rel="stylesheet" href="/commun/m2.css?v={v}"><script src="/commun/m2.js?v={v}" defer><\\/script>\''
            '+(H?\'<link rel="preload" as="image" fetchpriority="high" href="/fond/m/\'+t+"/"+H+(hd?"":"-780")+\'.webp">\':"")'
            '+\'<link rel="preload" as="font" type="font/woff2" crossorigin href="/accueil/polices/CormorantGaramond-normal-latin.woff2">'
            '<link rel="preload" as="font" type="font/woff2" crossorigin href="/accueil/polices/AtkinsonHyperlegibleNext-normal-latin.woff2">'
            '<link rel="preload" as="font" type="font/woff2" crossorigin href="/accueil/polices/Cinzel-normal-latin.woff2">\''
            '+(/^\\/(en\\/)?((mal-de-dos|reprise-apres-maladie|sport-sur-ordonnance|coach-sportif-senior|back-pain|exercise-after-illness|exercise-on-prescription|fitness-after-60)\\/)?$/.test(location.pathname)?\'<link rel="preload" as="font" type="font/woff2" crossorigin href="/accueil/polices/CormorantGaramond-italic-latin.woff2">\':""));'
            'm.addEventListener&&m.addEventListener("change",function(e){e.matches&&location.reload()})})()</script><!--/m2-->')


def main():
    c, j = css(), js()
    v = hashlib.sha1((c + j).encode()).hexdigest()[:8]
    (SITE / 'commun/m2.css').write_text(c)
    (SITE / 'commun/m2.js').write_text(j)
    for p in PAGES:
        f = SITE / p
        h = f.read_text()
        h = re.sub(r'<!--m2-->.*?<!--/m2-->', '', h, flags=re.S)
        k = h.index('grues-blanches')
        k = h.index('</script>', k) + len('</script>')
        h = h[:k] + chargeur(v) + h[k:]
        f.write_text(h)
    print('m2', v, len(c), 'o css', len(j), 'o js', len(PAGES), 'page(s)')


main()
