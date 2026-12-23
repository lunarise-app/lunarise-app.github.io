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
# the copy registers its own worker at once and reloads one time when that worker takes over (first open only)
python3 - "$D/app.html" "$N" <<'PY'
import sys
p, n = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
gate = ("<script>/* Play Store app, release " + n + ": a fixed copy of the app, kept by its own offline worker until the next app update */"
        "(function(){try{window.__lrRelease='" + n + "';if(!('serviceWorker' in navigator)||!window.isSecureContext)return;"
        "var me=new URL('sw.js',location.href).href,sw=navigator.serviceWorker,c=sw.controller;if(c&&c.scriptURL===me)return;"
        "sw.register('sw.js',{scope:'./'}).catch(function(){});"
        "sw.addEventListener('controllerchange',function(){var c2=sw.controller;if(!c2||c2.scriptURL!==me)return;"
        "try{if(sessionStorage.getItem('lrRelGate'))return;sessionStorage.setItem('lrRelGate','1')}catch(e){return}location.reload()})}catch(e){}})();</script>")
i = s.index('<head>') + len('<head>')
s = s[:i] + gate + s[i:]
open(p, 'w', encoding='utf-8').write(s)
PY
du -sh "$D"
