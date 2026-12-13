#!/bin/sh
# Construit out/Hunter-Evolution-Installation.exe (Windows 64 bits) depuis Linux.
set -e
cd "$(dirname "$0")"
mkdir -p base && cp ../jeu.html ../lanceur.html ../version.json base/
npm install --no-audit --no-fund
npx electron-builder --win --x64
python3 -c "from PIL import Image;Image.open('icone.png').convert('RGBA').save('out/win-unpacked/icone.ico',sizes=[(256,256),(64,64),(48,48),(32,32),(16,16)])"
N=$(dirname "$(dirname "$(find "$HOME/.cache/electron-builder" -path '*linux/makensis' -type f | head -1)")")
# makensis est téléchargé par electron-builder au premier essai d'une cible nsis
NSISDIR="$N" "$N/linux/makensis" -V2 -INPUTCHARSET UTF8 installer.nsi
ls -la out/*.exe
