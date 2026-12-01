#!/bin/sh
# tools/publish.sh out/final.mp4 nom-du-fichier.mp4 — met la vidéo dans le dépôt public « videos » et affiche son URL brute
# (à passer ensuite à Windsor : instagram / create_video_post). Aucune clé ici : git utilise l'accès déjà configuré de la session.
set -e; REPO=${VIDEOS_REPO:-$HOME/videos}; F=$2
[ -d "$REPO/.git" ] || git clone -q https://github.com/baptiste29ferrand-beep/videos "$REPO"
cp "$1" "$REPO/$F"; cd "$REPO"; git add "$F"
git commit -qm "Ajout $F" ${ATTRIB:+-m "$ATTRIB"}   # ATTRIB = lignes d'attribution de la session (facultatif)
git -c push.negotiate=true push -q origin HEAD:main
U="https://raw.githubusercontent.com/baptiste29ferrand-beep/videos/main/$F"; sleep 3
echo "$U  ->  HTTP $(curl -s -o /dev/null -w '%{http_code}' -I "$U")"
