# Kit vidéo vertical 1080×1920 · 30 fps (2D Canvas + 3D Three.js)

Le moteur est permanent. Pour chaque vidéo, on n'écrit que le **scénario** : voix, minutage, plans et animations propres à la vidéo.
Le kit ne contient aucune clé API. ElevenLabs et Windsor passent par les connecteurs MCP de la session, et git utilise l'accès déjà configuré.

## Workflow (une vidéo = une conversation)
```sh
KIT=~/videos/kit                         # après : git clone https://github.com/baptiste29ferrand-beep/videos ~/videos
$KIT/tools/setup.sh                      # une fois : numpy/scipy/pillow, playwright+chromium
$KIT/tools/new.sh monslug 3d              # ou 2d → ~/projets/monslug (moteur copié + modèle)
cd ~/projets/monslug
# 1. voices.json : répliques (who, prompt avec balises, text affiché, cap pause max, tempo)
python3 -I $KIT/tools/voices.py list    # → pour chaque ligne : creative_generate_speech (eleven_v4, generations_count 1)
python3 -I $KIT/tools/voices.py dl N0 "<full_res_url>"   # après creative_get_generations
python3 -I $KIT/tools/voices.py build   # voices/*.wav + timings.js (durées, enveloppe bouche, mots)
# 2. scénario : src/timeline.js + src/main.js (3D) | src/renderer.js (2D) ; src/audio.py (musique + bruitages)
$KIT/tools/snap.sh 1 4.5 12 20      # images clés pleine taille + out/q/sheet.jpg → les REGARDER
$KIT/tools/build.sh 3               # rendu // (reprise auto), concat, mix −14 LUFS, mux AAC, SRT, planche
$KIT/tools/pack.sh monslug          # zip de livraison → SendUserFile
ATTRIB="…" $KIT/tools/publish.sh out/final.mp4 monslug.mp4   # dépôt public videos → URL brute
```
Pour publier : Windsor `execute_action` avec connector `instagram`, action `create_video_post`, account `17841468645641112`, params `{video_url, caption, share_to_feed: true}`. **Jamais Facebook.** Envoyer aussi le MP4 à Baptiste pour TikTok.
Pour refaire un segment : `rm out/fin/seg_00X.mp4`, puis relancer `build.sh`.

## Arborescence
| Dossier | Rôle |
|---|---|
| `engine3d/` | index.html (canvas `#gl` WebGL + `#ov` overlay 2D), polices Anton / Archivo Black, `src/` |
| `engine3d/src/kit.js` | scène, lumières, `mk(preset)`, `base(t,{…})`, `talk/mouthOf/laughM/blinkAt`, `EXPR`, `SHOTS`→`shotAt/renderShot` (split haut/bas), `dolly/orbit/zoomPunch`, `ready()` |
| `engine3d/src/character.js` | `buildCharacter(id, opts)` · presets `nico sam mamie vendeur` · opts couleurs `top top2 pants hair`, `style short/bun/cap/bald`, `glasses`, `h` · `c.pose({x,y,z,ry, seated, walk, armR/armL:{f,o,e,tw}, mouth:{open,wide,smile}, wide, squint, browAng, browUp, look:[x,y], blink, hp,hy,hr, lean, sq, roll, sweat, legSpread, breath})` · rig `c.R.head/neck/spine/arms[i].hand/brows` |
| `engine3d/src/overlay_lib.js` | `buildChunks, subs` (sous-titres mot à mot, `TL.KEY` en jaune), `badge, star, countdown, numberCard` (format TOP, `TL.SEC`, `TL.HOOK`), `flash, vignette, endCard` |
| `engine3d/src/toon.js` | `toon(couleur)`, `part(parent, géom, mat, contour, pos, rot)`, `G` (géométries), `rng` |
| `engine3d/src/sets/` | **apt** appartement · **nsets** salon de Noël, traîneau, jardin, garage, disco, rue · **props** façade+voiture, buanderie, chambre, frigo, repas, `canvasTex` · **fprops** bibliothèque, assiette, canette, fourchette, pizza, burger, laptop, téléphone · **car** voiture + habitacle (ceinture, fissures) · **world** rivière + eau · **creatures** dinde, boule de Noël, figurine, magie · **rink** patinoire 60×30 m + piste short-track ISU 111,12 m (`buildRink`, `trackAt(s, lane)`, `curveAmt`, plots, protections écrasables, tracé révélable) · **skater** patineur de vitesse (`mkSkater(mk, couleur)` casque/lunettes/protège-cou/gants/lames décalées, `skate(c, {mode race/start/stand/kick/win/fall, curve, ph, kick})`) — exemple : projet shorttrack |
| `engine2d/` | index.html (canvas `#c`), Poppins embarquée, `src/` : util (`W H clamp lerp smooth easeOut hash wob rrect fillOut circle PAL`), facialExpressions (`EMO`: neutral ready shock stare caught nervous ashamed vulnerable regret justify confused angry soft hurt sad), lipSync (`VIS`), characterRig (`blinkAt`, bras IK), characters (`CH.max/CH.lea`, `drawCharacter(g, who, état)`), camera (`camAt/applyCam`), props/environments/ap_env/noel_env/pull_env/chars_pull (décors 2D) |
| `engine2d/src/kit2d.js` | `mkLines, talk, visOf, fakeVis, F, chr, mixC, buildChunks, drawSubs, countdown, bigNumber, flashAt, vignette, bigText, wrap, ready2d` |
| `tools/` | `voices.py`, `audio_lib.py` (`timeline()`, `Mix` avec ducking, piano, cloche, pizz, pluck, basse, cuivres, kick, snare, clap, hat, grelots, whoosh, riser, impact, pop, boing, clic, verre, ding, notif, sonnerie, toc, souffle, magie, cœur, rire, `phone_fx`, `muffle`), `norm.py`, `srt.js`, `sheet.py`, `build/snap/new/pack/publish/setup.sh` |
| `templates/2d`, `templates/3d` | squelettes minimaux qui fonctionnent (9 s, 3 répliques) |
| `exemples/` | scénarios complets déjà publiés : frere (TOP 7, écran partagé), dinde, parents, eau (3D) · narc (TOP 7), trucs (2D). À consulter **seulement** pour copier un procédé. |

## Règles de production
- Une seule prise ElevenLabs par réplique. Les voix viennent du plan gratuit, donc pas de droits commerciaux : le signaler dans le rapport.
- Le narrateur est accéléré à `tempo 1.1`. Durée cible : 40 à 60 s.
- Le rendu est déterministe : tout dépend de `t`, sans `Math.random` (utiliser `rng`/`hash`).
- 3D : rendu calculé à l'échelle 0.75 puis agrandi ; overlay en pleine résolution. Les décors de différentes scènes sont placés côte à côte en x (+40, −40…) et la caméra saute de l'un à l'autre.
- Contrôle qualité :
  - avant le rendu complet, regarder quelques images avec snap.sh ;
  - après le rendu, vérifier `out/sheet.jpg` ;
  - pour les plans intérieurs, vérifier que la caméra n'est pas dans un mur ou dans un personnage.
- Livraison : MP4 H.264 + AAC 192k faststart, SRT et zip. Rapport court en français.
