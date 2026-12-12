#!/bin/bash
# Lance le site en local, puis enchaîne les contrôles principaux.
# Utilisation : bash .tests/lancer.sh        (depuis le dossier du site)
cd "$(dirname "$0")/.." || exit 1
PORT="${PORT:-8802}"
node .tests/serveur.cjs "$PWD" "$PORT" &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
export BASE="http://127.0.0.1:$PORT"
SORTIE="${TMPDIR:-/tmp}/controles-ascension"
mkdir -p "$SORTIE"
echo "=== 1/5 Toutes les pages : erreurs et débordements (téléphone + PC)"
node .tests/controles/pages-et-erreurs.cjs | tail -5
echo "=== 2/5 Questions fréquentes"
node .tests/controles/faq.cjs "$BASE/" | tail -3
echo "=== 3/5 Formulaire « Être appelé » (aucune demande réelle n'est envoyée)"
node .tests/controles/formulaire.cjs "$SORTIE/formulaire" | grep -E '"scenario"|"texteEchec"|"texteOk"' | head -20
echo "=== 4/5 Sauts de page au chargement (limite : 0,1)"
node .tests/controles/sauts-de-page.cjs "/,/etre-appele/,/tarifs/,/en/" | grep '^##'
echo "=== 5/5 Bilans d'exemple : accueil et zoom"
node .tests/controles/bilans-accueil.cjs "$SORTIE/bilans" | tail -4
node .tests/controles/bilans-zoom.cjs "$SORTIE/zoom" | tail -4
echo "=== Bonus : titres des parcours et points de suspension"
node .tests/controles/textes-des-parcours.cjs "$SORTIE/parcours" | tail -1
node .tests/controles/points-de-suspension.cjs "$SORTIE/suspension" | tail -1
echo "Captures et détails : $SORTIE"
