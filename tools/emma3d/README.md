# Emma 3D (speaking examiner)

`emma3d.js` in the site root is built from `emma3d.src.js` (three.js r170 + GLTFLoader + meshopt decoder, bundled):

    npm i three@0.170.0 esbuild
    npx esbuild tools/emma3d/emma3d.src.js --bundle --minify --format=iife --target=es2019 --legal-comments=none --outfile=emma3d.js

`emma.glb` is `luna-teacher.glb` compressed (8.7 MB → 1.6 MB, all face expressions kept):

    npx @gltf-transform/cli optimize luna-teacher.glb emma.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify false --join false --instance false --flatten false

After changing either file, raise `?v=` where app.html loads them (`emma3d.js?v=1`, `emma.glb?v=1`).
