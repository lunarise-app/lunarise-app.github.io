// Keep only the face shapes Emma uses (ARKit 52 + Oculus visemes 15), with standard names; drop the rest.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
const [, , inp, out] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inp);
const canon = (n) => {
  let m = n.match(/^AK_\d+_(\w+)$/); if (m) return m[1][0].toLowerCase() + m[1].slice(1);
  m = n.match(/^AA_VI_\d+_(\w+)$/); if (m) { const v = m[1]; return 'viseme_' + ({ Sil: 'sil', KK: 'kk' }[v] || v); }
  return null;
};
let kept = 0;
for (const mesh of doc.getRoot().listMeshes()) {
  const names = (mesh.getExtras() && mesh.getExtras().targetNames) || [];
  const keep = names.map((n, i) => [canon(n), i]).filter(x => x[0]);
  for (const prim of mesh.listPrimitives()) {
    const ts = prim.listTargets();
    ts.forEach((t, i) => { if (!keep.find(k => k[1] === i)) prim.removeTarget(t); });
  }
  const w = mesh.getWeights(); mesh.setWeights(keep.map(k => w[k[1]] || 0));
  mesh.setExtras(Object.assign({}, mesh.getExtras(), { targetNames: keep.map(k => k[0]) }));
  kept = keep.length;
}
await doc.transform(prune(), dedup());
await io.write(out, doc);
console.log(out, 'targets kept', kept);
