#!/bin/sh
# tools/build.sh [workers=3] — dans le dossier du projet : rendu par segments (reprise auto), concat, mix audio, normalisation, mux, SRT, planche.
# Prérequis : timings.js + src/audio.py (écrit out/mix.wav). Refaire un segment : rm out/fin/seg_00X.mp4 puis relancer.
set -e; T=$(dirname "$0"); NW=${1:-3}; mkdir -p out/fin
if [ -f src/toon.js ]; then   # moteur 3D : node src/export.js scale out a b (5 s / segment)
  N=$(node -e "const s=require('fs').readFileSync('src/timeline.js','utf8');const m=s.match(/END:\s*([\d.]+)/);console.log(Math.ceil(m[1]*30/150))")
  i=0; while [ $i -lt $NW ]; do a=$((N*i/NW)); b=$((N*(i+1)/NW-1)); node src/export.js 0.75 out/fin $a $b > out/fin/log_$i.txt 2>&1 & i=$((i+1)); done; wait
  ls out/fin/seg_*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > out/fin/list.txt
else node src/export.js 1 30 out/fin 5 $NW; fi
ffmpeg -y -loglevel error -f concat -safe 0 -i out/fin/list.txt -c copy out/video.mp4
KIT_TOOLS=$T python3 -I src/audio.py && python3 -I $T/norm.py out/mix.wav out/mix_n.wav
ffmpeg -y -loglevel error -i out/video.mp4 -i out/mix_n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/final.mp4
node $T/srt.js out/subtitles.srt; python3 $T/sheet.py out/final.mp4 out/sheet.jpg
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of csv=p=0 out/final.mp4
