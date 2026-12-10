#!/usr/bin/env node
// Utilisé par GitHub Actions : garde src/ et index.html d'accord après chaque modification.
//   node tools/sync.mjs <commit de base>
// - seul src/ a changé       -> reconstruit index.html et augmente la version du cache (sw.js)
// - seul index.html a changé -> redécoupe index.html dans src/
// - les deux ont changé      -> ils doivent déjà être d'accord, sinon erreur
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const base = process.argv[2];
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
let changed = [];
try { if (base && !/^0+$/.test(base)) changed = git('diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean); }
catch (e) { console.log('base inconnue (' + base + '), simple vérification'); }
const src = changed.some(f => f.startsWith('src/')), idx = changed.includes('index.html');
const run = (s, ...a) => execFileSync(process.execPath, [path.join(ROOT, 'tools', s), ...a], { stdio: 'inherit' });
console.log('modifié : src/=' + src + ' index.html=' + idx);
if (src && !idx) run('build.mjs', '--bump');
else if (idx && !src) run('split.mjs');
else {
  try { run('build.mjs', '--check'); }
  catch { console.error(src && idx ? 'src/ et index.html ont été modifiés tous les deux et ne correspondent pas. Modifier un seul des deux.' : ''); process.exit(1); }
}
