#!/bin/sh
# Makes the fixed copy of the app that one Play Store version opens: r/<N>/ (N = the Android versionCode).
# The website keeps changing; an installed app keeps showing this copy until the next app file is uploaded.
# Only the app's code is copied; recordings, lessons, books and planet pictures are shared with the site (see sw.js).
set -e
N="$1"; [ -n "$N" ] || { echo "usage: make-release.sh <versionCode>"; exit 1; }
cd "$(dirname "$0")/.."
D="r/$N"
[ -e "$D" ] && { echo "$D exists already: a release copy is never changed"; exit 1; }
mkdir -p "$D"
cp app.html index.html sw.js manifest.json privacy.html delete-account.html ai-catalog.json emma3d.js "$D/"
cp ./*.png ./*.svg ./*.ico "$D/"
cp -r js img mu ga firebase "$D/"
# the copy's first open: stopped before anything is drawn, its own worker put in place, then opened once (the opening never restarts)
python3 - "$D/app.html" "$N" <<'PY'
import sys
p, n = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
gate = ("<script>/* Play Store app, release " + n + ": a fixed copy of the app, kept by its own offline worker until the next app update. "
     "First open only: the page is stopped before anything is drawn (dark launch colour), the app's own worker is put in place, and the page opens once, so the opening never restarts */"
     "(function(){try{window.__lrRelease='" + n + "';if(!('serviceWorker' in navigator)||!window.isSecureContext)return;"
     "var me=new URL('sw.js',location.href).href,sw=navigator.serviceWorker,c=sw.controller;if(c&&c.scriptURL===me)return;"
     "function reg(){return sw.register('sw.js',{scope:'./'})}if(navigator.onLine===false){reg().catch(function(){});return}"
     "try{if(sessionStorage.getItem('lrRelGate')){reg().catch(function(){});return}sessionStorage.setItem('lrRelGate','1')}catch(e){reg().catch(function(){});return}"
     "try{window.stop()}catch(e){}var d=document.documentElement;d.style.background='#070B16';d.style.colorScheme='dark';"
     "var gone=false;function go(){if(gone)return;gone=true;location.reload()}"
     "sw.addEventListener('controllerchange',function(){var c2=sw.controller;if(c2&&c2.scriptURL===me)go()});"
     "setTimeout(go,6000);reg().then(function(){return sw.ready}).then(function(){setTimeout(go,1200)}).catch(go)}catch(e){}})();</script>")
i = s.index('<head>') + len('<head>')
s = s[:i] + gate + s[i:]
open(p, 'w', encoding='utf-8').write(s)
PY
du -sh "$D"
