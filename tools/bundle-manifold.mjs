// Run with node tools/bundle-manifold.mjs <path-to-node_modules/manifold-3d>.
// Inline the WASM so the builder can also open from a local file without fetch.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
const pkg=resolve(process.argv[2]);
const assets=new URL('../assets/',import.meta.url);
const meta=JSON.parse(readFileSync(join(pkg,'package.json'),'utf8'));
assert.equal(meta.name,'manifold-3d');
assert.equal(meta.version,'4.0.0');
const js=readFileSync(join(pkg,'manifold.js'),'utf8');
const wasm=readFileSync(join(pkg,'manifold.wasm')).toString('base64');
assert.ok(js.trimEnd().endsWith('export default Module;'));
// Classic script, with a concrete base URL for createRequire when testing in Node.
const source=js.replace('export default Module;','').replaceAll('import.meta.url','moduleURL');
const bundled=[
  '// manifold-3d 4.0.0, Apache-2.0. See manifold.LICENSE.txt.',
  '// Adapted for offline use by tools/bundle-manifold.mjs. Embedded WASM, classic script.',
  'globalThis.dddKernel=(()=>{',
  'const moduleURL=globalThis.document?.currentScript?.src || require("node:url").pathToFileURL(__filename).href;',
  source,
  'return Module({wasmBinary:Uint8Array.from(atob("'+wasm+'"),ch=>ch.charCodeAt(0))}).then(m=>{m.setup();return m});',
  '})();',''
];
writeFileSync(new URL('manifold.js',assets),bundled.join('\n'));
copyFileSync(join(pkg,'LICENSE'),new URL('manifold.LICENSE.txt',assets));
