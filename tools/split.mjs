#!/usr/bin/env node
// index.html -> src/   (à utiliser quand une nouvelle index.html complète a été déposée)
//   node tools/split.mjs [fichier]   (par défaut : index.html à la racine)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, unpack, split, assemble } from './lib.mjs';

const file = path.resolve(process.argv[2] || path.join(ROOT, 'index.html'));
const { page, loader } = unpack(fs.readFileSync(file, 'utf8'));
const names = split(page, loader);
if (assemble() !== page) { console.error('ERREUR : src/ ne redonne pas la même page'); process.exit(1); }
console.log('src/ mis à jour : ' + names.length + ' fichiers');
