#!/bin/sh
# builds the Parallel Universe bundles; needs three@0.170 and esbuild (npm i three@0.170 esbuild in a build folder, NODE_PATH to it)
NM=${NM:-/tmp/claude-0/s/792557489169/scratchpad/build/node_modules}
cd "$(dirname "$0")"
NODE_PATH=$NM $NM/.bin/esbuild src/${1:-main}.js --bundle --minify --format=iife --target=es2020 --outfile=${2:-../js/pu-air.js} --log-level=warning
