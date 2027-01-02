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

## Attention (2 janvier 2027) : ne pas refabriquer tout /en/ tel quel

Les pages anglaises en ligne ont été retouchées directement à des endroits que l'outil ne connaît pas encore. Lancer `construire.py` aujourd'hui les écraserait :

- la fenêtre « Je vous rappelle » : les messages après l'envoi (« Your request has arrived… », « Sending »…) sont traduits dans `commun/6c5dfe3706-en.js` mais absents de `js.json` : ils redeviendraient français ;
- les prix écrits « €38 » dans les pages anglaises redeviendraient « 38€ » ;
- le petit script du téléphone qui précharge l'image du haut (`H={'/':…}`) recevrait des adresses /en/ : la version téléphone changerait ;
- l'accueil anglais recevrait l'accueil animé de l'ordinateur (`/vivant/`) et la lune de « Qui suis-je ? » (`vv-lune`), absents aujourd'hui des pages anglaises.

L'outil refuse encore d'écrire à cause de 3 anciennes phrases de script dans `js.json` (« Confirmée ensuite… ») : ce refus protège les pages en ligne. Ne les retirer qu'après avoir appris à l'outil les retouches ci-dessus, puis vérifier que la refabrication donne exactement les fichiers en ligne.
