# Emma 3D (speaking examiner)

`emma3d.js` in the site root is built from `emma3d.src.js` (three.js r170 + GLTFLoader + meshopt decoder, bundled):

    npm i three@0.170.0 esbuild
    npx esbuild tools/emma3d/emma3d.src.js --bundle --minify --format=iife --target=es2019 --legal-comments=none --outfile=emma3d.js

`examiner.glb` is Business Female 01 from the Microsoft Rocketbox Avatar Library (MIT, see
`examiner.glb.LICENSE.txt`), taken from the glb conversion in the Hugging Face dataset
`codepawl/rocketbox-avatars-glb` (`objects/business-female-01.glb`). `prune.mjs` keeps only the
face shapes the player uses (52 ARKit + 15 visemes, renamed to `jawOpen`, `viseme_aa`, ...) and
re-encodes it with meshopt:

    npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
    node tools/emma3d/prune.mjs business-female-01.glb examiner.glb

The player reads any Rocketbox (Bip01), Mixamo or Ready Player Me style rig, so another
Rocketbox avatar can be swapped in the same way.

After changing either file, raise `?v=` where app.html loads them (`emma3d.js?v=2`, `examiner.glb?v=2`).
