// Vérifie que src/ et index.html disent la même chose, et que l'aller-retour src/ <-> index.html ne perd rien.
// Lancer : node tests/build.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, assemble, pack, unpack, split, swVersion, appBuild } from '../tools/lib.mjs';
const assert = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const { page, loader } = unpack(html);
const fromSrc = assemble();
assert(fromSrc === page, 'index.html is exactly what src/ builds (else run: node tools/build.mjs)');
assert(loader === fs.readFileSync(path.join(ROOT, 'src/loader.html'), 'utf8'), 'loader part of index.html matches src/loader.html');
assert(unpack(pack(fromSrc)).page === fromSrc, 'gzip+base64 packing round-trips');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oss-src-'));
split(page, loader, tmp);
assert(assemble(tmp) === page, 'split of index.html rebuilds the same page');
const same = d => fs.readdirSync(path.join(ROOT, 'src', d)).every(f => fs.readFileSync(path.join(ROOT, 'src', d, f), 'utf8') === fs.readFileSync(path.join(tmp, d, f), 'utf8'));
assert(same('js'), 'split gives the same files as src/js');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
assert(/hse-cache-v\d+/.test(sw), 'sw.js has a cache version');
assert(appBuild().build === swVersion(), `app BUILD (${appBuild().build}) = sw.js cache version (${swVersion()})`);
assert(!/<!-- include /.test(page), 'no include marker left in the page');
fs.rmSync(tmp, { recursive: true });
