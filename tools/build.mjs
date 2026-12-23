#!/usr/bin/env node
// src/ -> index.html
//   node tools/build.mjs          reconstruit index.html depuis src/
//   node tools/build.mjs --check  vérifie seulement que index.html correspond à src/ (code 1 sinon)
//   node tools/build.mjs --bump   reconstruit et, si la page a changé, augmente la version du cache dans sw.js
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, assemble, pack, unpack, bumpSw, setAppBuild } from './lib.mjs';

const arg = process.argv[2] || '';
const file = path.join(ROOT, 'index.html');
let page = assemble();
const cur = fs.existsSync(file) ? unpack(fs.readFileSync(file, 'utf8')) : { page: null };
const same = cur.page === page && cur.loader === fs.readFileSync(path.join(ROOT, 'src/loader.html'), 'utf8');

if (arg === '--check') {
  if (same) { console.log('index.html correspond à src/'); process.exit(0); }
  console.error('index.html ne correspond pas à src/ : lancer « node tools/build.mjs »');
  process.exit(1);
}
if (same) { console.log('index.html déjà à jour'); process.exit(0); }
if (arg === '--bump') {
  const v = bumpSw();
  setAppBuild(v);
  page = assemble();
  console.log('sw.js : cache v' + v + ' ; BUILD=' + v + ' dans src/js');
}
fs.writeFileSync(file, pack(page));
console.log('index.html reconstruit (' + Buffer.byteLength(page) + ' octets de page)');
