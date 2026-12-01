#!/bin/sh
# tools/new.sh <nom> <2d|3d> [dossier=~/projets] — crée un projet : copie du moteur + modèle de scénario.
set -e; KIT=$(cd "$(dirname "$0")/.." && pwd); N=$1; E=${2:-3d}; D=${3:-$HOME/projets}/$N
[ -z "$N" ] && { echo "usage: new.sh nom 2d|3d"; exit 1; }; [ -e "$D" ] && { echo "$D existe déjà"; exit 1; }
mkdir -p "$D/voices/raw" "$D/out"; cp -r "$KIT/engine$E/." "$D/"; cp -r "$KIT/templates/$E/." "$D/"
if [ "$E" = 3d ]; then (cd "$D" && npm i -s three@0.170.0 >/dev/null 2>&1) || echo "⚠ npm i three a échoué"; fi
echo "{\"todo\":{},\"done\":{}}" > "$D/voice_jobs.json"; echo "KIT=$KIT" > "$D/.kit"
echo "projet prêt : $D  (moteur $E) — éditer voices.json, puis src/ (timeline.js+main.js en 3D, renderer.js en 2D), src/audio.py"
