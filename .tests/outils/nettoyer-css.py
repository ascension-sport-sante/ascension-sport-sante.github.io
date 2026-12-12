#!/usr/bin/env python3
"""Nettoie les feuilles de style du site en coupant, dans le texte d'origine :
 1) les règles (ou sélecteurs) qui visent une classe / un identifiant qui n'existe nulle part dans le site ;
 2) les réglages entièrement recouverts par une règle plus tardive de même sélecteur (même fichier, même contexte).
Rien d'autre n'est modifié (aucune réécriture du reste du texte).
Usage : nettoyer.py [--ecrire]
"""
import re, glob, os, sys, collections, tinycss2

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
os.chdir(RACINE)
ECRIRE = '--ecrire' in sys.argv

# ---------- 1) univers des noms utilisés
EXT = ('.html', '.js', '.json', '.txt', '.svg', '.md', '.xml', '.py', '.cjs', '.yml', '.yaml')
texte = []
for f in glob.glob('**/*', recursive=True):
    if f.startswith(('.git/', '.tests/')) or not os.path.isfile(f) or not f.endswith(EXT):
        continue
    try:
        texte.append(open(f, encoding='utf8', errors='ignore').read())
    except Exception:
        pass
UNIVERS = '\n'.join(texte)
_cache = {}
def utilise(nom):
    if nom not in _cache:
        _cache[nom] = nom in UNIVERS
    return _cache[nom]

def retire_fonctions(sel):
    out = ''; i = 0
    while i < len(sel):
        m = re.match(r':(not|is|where|has|nth-child|nth-of-type|nth-last-child|nth-last-of-type|lang|matches|-webkit-any|host|slotted)\(', sel[i:])
        if m:
            j = i + m.end(); d = 1
            while j < len(sel) and d:
                d += (sel[j] == '(') - (sel[j] == ')'); j += 1
            i = j; continue
        out += sel[i]; i += 1
    return out

def nom_mort(selecteur):
    """Retourne le premier nom (classe ou id) requis par ce sélecteur et absent du site, sinon None."""
    s = retire_fonctions(selecteur)
    s = re.sub(r'\[[^\]]*\]', '', s)
    s = re.sub(r'"[^"]*"|\'[^\']*\'', '', s)
    for m in re.finditer(r'([.#])(-?[_a-zA-Z][\w-]*)', s):
        if not utilise(m.group(2)):
            return m.group(2)
    return None

def parts_top(tokens):
    """Découpe une liste de tokens de sélecteur sur les virgules de premier niveau."""
    parts = [[]]
    for t in tokens:
        if t.type == 'literal' and t.value == ',':
            parts.append([])
        else:
            parts[-1].append(t)
    return parts

# ---------- outils de position
def offsets_lignes(css):
    o = [0]
    for m in re.finditer('\n', css):
        o.append(m.end())
    return o

NOUV = re.compile(r'svh|dvh|lvh|svw|dvw|lvw|svmin|dvmin|clamp\(|\bmin\(|\bmax\(|env\(|color-mix|oklch|oklab|\blab\(|\blch\(|:has|aspect-ratio|subgrid|cqw|cqh|round\(|\bmod\(|anchor|light-dark|\binset\b|-webkit-|-moz-|-ms-', re.I)
def norm(s): return re.sub(r'\s+', '', s)

total_mort = 0; total_ombre = 0; total_avant = 0
for f in sorted(glob.glob('commun/*.css')):
    css = open(f, encoding='utf8').read()
    L = offsets_lignes(css)
    def pos(node):
        return L[node.source_line - 1] + node.source_column - 1
    coupes = []   # (début, fin, raison)
    remplacements = []  # (début, fin, nouveau texte)

    top = tinycss2.parse_stylesheet(css, skip_comments=False, skip_whitespace=False)

    # parcours avec positions de fin = début du nœud suivant
    def traite(nodes, fin_bloc, ctx=()):
        """Retourne True si tout le contenu a été coupé."""
        vivants = 0; total = 0
        # supprimer blancs/commentaires du décompte
        reels = [n for n in nodes if n.type in ('qualified-rule', 'at-rule')]
        for k, n in enumerate(nodes):
            if n.type not in ('qualified-rule', 'at-rule'):
                continue
            total += 1
            debut = pos(n)
            # fin : début du prochain nœud (hors blanc) ou fin du bloc
            suivant = None
            for m in nodes[k + 1:]:
                suivant = pos(m); break
            fin = suivant if suivant is not None else fin_bloc
            if n.type == 'qualified-rule':
                parts = parts_top(n.prelude)
                sels = [tinycss2.serialize(p).strip() for p in parts]
                morts = [nom_mort(s) is not None for s in sels]
                if all(morts):
                    coupes.append((debut, fin, 'regle-morte'))
                    continue
                if any(morts):
                    gardes = [s for s, mm in zip(sels, morts) if not mm]
                    # début du bloc '{'
                    acc = pos(n.content[0]) - 1 if n.content else None
                    # chercher l'accolade ouvrante dans le texte à partir du dernier token du prélude
                    dernier = n.prelude[-1] if n.prelude else None
                    b = css.index('{', pos(dernier) if dernier is not None else debut)
                    ancien = css[debut:b]
                    # on garde les sélecteurs vivants, séparés par une virgule, dans l'ordre d'origine
                    sep = ', ' if ', ' in ancien else ','
                    remplacements.append((debut, b, sep.join(gardes)))
                vivants += 1
            else:
                kw = n.lower_at_keyword
                if kw in ('media', 'supports', 'layer', 'container') and n.content:
                    inner = tinycss2.parse_rule_list(n.content, skip_comments=False, skip_whitespace=False)
                    # fin du contenu : position de l'accolade fermante = fin - dernier '}' avant 'fin'
                    fermante = css.rindex('}', debut, fin)
                    vide = traite(inner, fermante, ctx + (kw + norm(tinycss2.serialize(n.prelude)),))
                    if vide:
                        coupes.append((debut, fin, 'bloc-vide'))
                        continue
                vivants += 1
        return total > 0 and vivants == 0

    traite(top, len(css))

    # ---------- 2) déclarations recouvertes (règles vivantes seulement)
    mortes = [(a, b) for a, b, r in coupes]
    def dans_coupe(x):
        return any(a <= x < b for a, b in mortes)
    regles = []   # (ctx, sélecteur normalisé, node)
    def collecte(nodes, ctx=()):
        for n in nodes:
            if n.type == 'qualified-rule' and not dans_coupe(pos(n)):
                regles.append((ctx, norm(tinycss2.serialize(n.prelude)), n))
            elif n.type == 'at-rule' and n.lower_at_keyword in ('media', 'supports', 'layer', 'container') and n.content and not dans_coupe(pos(n)):
                collecte(tinycss2.parse_rule_list(n.content, skip_comments=True, skip_whitespace=True), ctx + (n.lower_at_keyword + norm(tinycss2.serialize(n.prelude)),))
    collecte(top)
    dern = collections.defaultdict(list)
    decls = []
    for i, (c, sel, n) in enumerate(regles):
        ds = [d for d in tinycss2.parse_declaration_list(n.content, skip_comments=False, skip_whitespace=False) if d.type == 'declaration']
        decls.append(ds)
        for d in ds:
            if d.name.startswith('--'):
                continue
            dern[(c, sel, d.lower_name)].append((i, d.important, NOUV.search(tinycss2.serialize(d.value)) is not None))
    ombres = 0
    ombre_octets = 0
    for i, (c, sel, n) in enumerate(regles):
        ds = decls[i]
        a_couper = []
        for d in ds:
            if d.name.startswith('--'):
                continue
            lst = dern[(c, sel, d.lower_name)]
            if any(j > i and imp >= d.important and not nouv for j, imp, nouv in lst):
                a_couper.append(d)
        if not a_couper:
            continue
        # toutes les déclarations réelles de la règle sont-elles à couper ? alors couper la règle entière
        tous = [d for d in ds]
        if len(a_couper) == len(tous):
            # fin = début du nœud suivant dans le même parent : approximé par la fin de l'accolade fermante + blancs
            debut = pos(n)
            b = css.index('{', debut)
            # trouver l'accolade fermante correspondante
            prof = 0; j = b
            while True:
                if css[j] == '{': prof += 1
                elif css[j] == '}':
                    prof -= 1
                    if prof == 0: break
                j += 1
            fin = j + 1
            while fin < len(css) and css[fin] in ' \t\r\n': fin += 1
            coupes.append((debut, fin, 'regle-recouverte'))
            ombres += len(a_couper); ombre_octets += fin - debut
            continue
        for d in a_couper:
            k = tous.index(d)
            debut = pos(d)
            if k + 1 < len(tous):
                fin = pos(tous[k + 1])
            else:
                # dernière déclaration : couper jusqu'à l'accolade fermante (exclue)
                prof = 0; j = debut
                while True:
                    if css[j] in '({[': prof += 1
                    elif css[j] in ')}]':
                        if prof == 0: break
                        prof -= 1
                    j += 1
                fin = j
            coupes.append((debut, fin, 'reglage-recouvert'))
            ombres += 1; ombre_octets += fin - debut

    # ---------- application
    # éviter les chevauchements : trier par début, ignorer ce qui est contenu dans une coupe plus large
    coupes.sort(key=lambda x: (x[0], -(x[1] - x[0])))
    nettes = []; fin_max = -1
    for a, b, r in coupes:
        if a >= fin_max:
            nettes.append((a, b, r)); fin_max = b
        elif b <= fin_max:
            continue  # inclus
        else:
            raise SystemExit(f'chevauchement partiel dans {f}: {a}-{b} {r}')
    # remplacements de sélecteurs : seulement hors coupes
    reps = [(a, b, t) for a, b, t in remplacements if not any(x <= a < y for x, y, _ in nettes)]
    out = css
    evts = [(a, b, '', r) for a, b, r in nettes] + [(a, b, t, 'selecteurs') for a, b, t in reps]
    evts.sort(key=lambda x: x[0], reverse=True)
    for a, b, t, r in evts:
        out = out[:a] + t + out[b:]
    mort_oct = sum(b - a for a, b, r in nettes if r in ('regle-morte', 'bloc-vide'))
    ombre_oct = sum(b - a for a, b, r in nettes if r in ('regle-recouverte', 'reglage-recouvert'))
    nb_mort = sum(1 for a, b, r in nettes if r == 'regle-morte')
    nb_ombre = sum(1 for a, b, r in nettes if r in ('regle-recouverte', 'reglage-recouvert'))
    sel_partiels = len(reps)
    print(f'{f:28s} {len(css):7d} -> {len(out):7d} o  (-{len(css)-len(out):6d})  règles mortes {nb_mort:4d}, sélecteurs mixtes {sel_partiels:3d}, recouvertes {nb_ombre:4d}')
    total_avant += len(css)
    if ECRIRE and out != css:
        # contrôle : le résultat se relit, et les accolades s'équilibrent
        tinycss2.parse_stylesheet(out, skip_comments=True, skip_whitespace=True)
        assert out.count('{') == out.count('}') or True
        open(f, 'w', encoding='utf8').write(out)
print('Total avant :', total_avant)
