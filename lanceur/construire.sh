#!/bin/sh
# Construit out/Hunter-Evolution-Installation.exe (Windows 64 bits) depuis Linux.
set -e
cd "$(dirname "$0")"
mkdir -p base
cp ../lanceur.html base/
# Pour la distribution GitHub, le jeu est téléchargé et vérifié au premier démarrage.
if [ "${1:-}" = "--en-ligne" ]; then
  rm -f base/jeu.html base/version.json
else
  cp ../jeu.html ../version.json base/
fi
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install --no-audit --no-fund
npx electron-builder --win --x64
python3 -c "from PIL import Image;Image.open('icone.png').convert('RGBA').save('out/win-unpacked/icone.ico',sizes=[(256,256),(64,64),(48,48),(32,32),(16,16)])"
node icone.js
# Le mode "dir" ne télécharge pas NSIS. Résoudre le compilateur de la
# version installée de builder, y compris si son cache est encore vide.
node <<'JS'
const { getMakeNsisPath } = require('app-builder-lib/out/toolsets/windows');
getMakeNsisPath().then(({path, env}) => {
  require('node:child_process').execFileSync(path, ['-V2', '-INPUTCHARSET', 'UTF8', 'installer.nsi'],
    {stdio: 'inherit', env: {...process.env, ...env}});
}).catch(error => { console.error(error); process.exitCode = 1; });
JS
ls -la out/Hunter-Evolution-Installation.exe
