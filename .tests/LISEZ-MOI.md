# Contrôles automatiques du site

Ces outils vérifient le site **en local**, avant toute mise en ligne. Ils ne touchent à rien d'autre que
des copies en mémoire du navigateur. **Aucune vraie demande n'est jamais envoyée** par le formulaire :
toutes les requêtes vers Google sont interceptées.

Il faut Node.js et Playwright (avec Chromium). Pour tout lancer d'un coup, depuis le dossier du site :

    bash .tests/lancer.sh

## Ce que fait chaque outil (dossier `controles/`)

| Fichier | À quoi il sert |
|---|---|
| `pages-et-erreurs.cjs` | Ouvre toutes les pages (téléphone et PC) : erreurs dans la console, page qui déborde sur le côté. Attendu : « problèmes 0 ». |
| `faq.cjs` | Contrôle la phrase sur l'avance immédiate (FR et EN) dans les questions fréquentes. |
| `textes-des-parcours.cjs` | Contrôle le texte du haut de chaque page parcours (rien de caché, rien qui déborde). |
| `bilans-accueil.cjs` | Contrôle la carte « bilans d'exemple » de l'accueil (boutons, pastille). Un seul écart connu : le lien caché de Tarifs. |
| `bilans-zoom.cjs` | Teste la fenêtre de zoom des bilans : boutons, pincement, double-toucher, glisser, bords visibles. |
| `points-de-suspension.cjs` | Vérifie que les « … » sont dessinés sur la ligne (pas dans les airs). |
| `formulaire.cjs` | Teste le formulaire « Être appelé » avec des réponses de Google simulées : succès, erreur 500, page d'erreur, refus, connexion coupée, lenteur, hors ligne. Chaque cas annonce ce que le visiteur doit voir ; attendu : « écarts 0 ». Limite : il ne dit pas si ton vrai script Google répond de façon lisible (seul un vrai envoi le montre). |
| `sauts-de-page.cjs` | Mesure les sauts de mise en page pendant le chargement (téléphone ralenti). Limite « bonne » : 0,1. |
| `comparer-rendu.cjs` | Compare le rendu de deux copies du site (styles de tous les éléments). Sert avant/après un nettoyage. |

## Outils (dossier `outils/`)

- `nettoyer-css.py` : retire des feuilles de style les règles qui visent une classe qui n'existe nulle part,
  et les réglages recouverts par une règle plus tardive. Sans option, il **simule** et n'écrit rien ;
  avec `--ecrire`, il modifie les fichiers. À toujours suivre de `comparer-rendu.cjs`.

- `cartes-de-partage.cjs` : fabrique les images d'aperçu (celles qui s'affichent quand on envoie le lien d'une page
  dans WhatsApp ou par SMS), une par page, en français et en anglais, dans `apercu/`. Les textes sont ceux déjà
  écrits sur le site ; pour changer une carte, modifier le tableau en haut du fichier puis relancer
  (`node .tests/outils/cartes-de-partage.cjs`), puis `python3 .traduction/construire.py` pour les pages anglaises.

## Règle d'or

Rien ne se met en ligne sans que ces contrôles soient propres et sans accord explicite.
