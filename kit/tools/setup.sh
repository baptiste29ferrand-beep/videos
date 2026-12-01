#!/bin/sh
# tools/setup.sh — une fois par nouvelle machine : dépendances Python/Node + Chromium pour Playwright.
pip install --break-system-packages -q numpy scipy pillow 2>/dev/null || pip install -q numpy scipy pillow
node -e "require('playwright')" 2>/dev/null || npm i -g playwright
npx -y playwright install chromium >/dev/null 2>&1 || true
which ffmpeg >/dev/null || echo "⚠ ffmpeg manquant (apt-get install -y ffmpeg)"
echo "setup ok"
