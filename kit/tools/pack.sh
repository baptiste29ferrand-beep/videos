#!/bin/sh
# tools/pack.sh <slug> — zip de livraison : vidéo, voix brutes et traitées, SRT, sources, mix, planche, README
set -e; S=$1; Z=out/${S}_pack; rm -rf $Z; mkdir -p $Z/voix_brutes $Z/voix_traitees $Z/projet
cp out/final.mp4 $Z/$S.mp4; cp out/subtitles.srt $Z/; cp out/mix_n.wav $Z/mix.wav; cp out/sheet.jpg $Z/planche.jpg
cp voices/raw/*.mp3 $Z/voix_brutes/ 2>/dev/null || true; cp voices/*.wav $Z/voix_traitees/ 2>/dev/null || true
cp -r index.html src voices.json timings.js $Z/projet/; [ -d fonts ] && cp -r fonts $Z/projet/
[ -f README_pack.md ] && cp README_pack.md $Z/README.md
(cd out && rm -f ${S}_pack.zip && zip -qr ${S}_pack.zip ${S}_pack); ls -la out/${S}_pack.zip
