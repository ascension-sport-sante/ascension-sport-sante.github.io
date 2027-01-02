# Version anglaise du site (/en/)

Les pages anglaises sont **fabriquées** à partir des pages françaises : on ne les modifie jamais à la main.

- `pages.json` : correspondance des adresses (français → anglais), scripts anglais, liens vers les versions anglaises des sources.
- `textes.json` : toutes les phrases des pages (français → anglais). Les balises en ligne sont notées `<strong1>…</strong1>`, `<svg2/>`.
- `js.json` : les phrases affichées par les scripts. Les réponses du formulaire restent envoyées en français au coach, avec la mention « [Site anglais] ».
- `construire.py` : fabrique `/en/`, les scripts `-en.js`, et ajoute aux pages françaises les liens hreflang et le bouton EN.

Après toute modification d'une page française :

    python3 .traduction/construire.py --manquants   # liste ce qu'il reste à traduire (manquants.json)
    python3 .traduction/construire.py              # refuse d'écrire s'il manque une seule traduction

`numerote.py` aide à traduire par lots numérotés ; `chaines_js.py` liste les phrases françaises d'un script.
Sources : les recommandations de l'OMS sont recopiées mot pour mot de leur texte officiel anglais ; les sources françaises (HAS, Inserm, Code de la santé publique, Vidal, service-public) sont traduites et marquées « (our translation) ».

## Retouches propres à la version anglaise (`retouches` dans `pages.json`)

Certaines choses sont volontairement différentes en anglais. L'outil les refait lui-même, après la traduction :

- téléphone : le petit script qui précharge l'image du haut garde les adresses françaises, comme en ligne ;
- accueil ordinateur : l'accueil animé (statue, `/vivant/`) et l'arrivée animée sur les parcours (`vv-lune`) n'existent qu'en français ;
- prix « €38 » dans la liste « In short » (Tarifs et les 4 parcours).

Chaque retouche a un champ `pourquoi`. Son texte `avant` doit se trouver **une seule fois** dans la page fabriquée : sinon l'outil refuse d'écrire (une page française a changé à cet endroit, il faut mettre la retouche à jour).

Vérifié le 2 janvier 2027 : la refabrication complète donne exactement, au caractère près, les fichiers en ligne (pages françaises, pages anglaises et scripts). Avant de publier une refabrication, refaire cette comparaison sur une copie.
