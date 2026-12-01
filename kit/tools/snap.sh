#!/bin/sh
# tools/snap.sh t1 t2 … — images de contrôle à pleine taille dans out/q/ + planche out/q/sheet.jpg (dans le dossier du projet)
set -e; T=$(dirname "$0"); mkdir -p out/q; rm -f out/q/*.jpg
if [ -f src/toon.js ]; then node src/snap.js 0.75 out/q/s "$@"; else node src/snap.js 1 out/q "$@"; fi
python3 $T/sheet.py "out/q/*_*.jpg" out/q/sheet.jpg
