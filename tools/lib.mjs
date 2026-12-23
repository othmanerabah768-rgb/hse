// Outils partagés : passer de src/ (fichiers lisibles) à index.html (page publiée) et inversement.
// Aucune dépendance : seulement Node.js (version 18 ou plus).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const SRC = path.join(ROOT, 'src');
const BLOB = '{{BLOB}}';
const INC = /^<!-- include (\S+) -->$/;

// ---------- src/ -> page complète ----------
export function assemble(srcDir = SRC) {
  const tpl = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
  const out = [];
  for (const line of tpl.split('\n')) {
    const m = line.match(INC);
    if (!m) { out.push(line + '\n'); continue; }
    let part = fs.readFileSync(path.join(srcDir, m[1]), 'utf8');
    if (!part.endsWith('\n')) part += '\n';
    out.push(part);
  }
  return out.join('').slice(0, -1); // le dernier « \n » ajouté ci-dessus n'existe pas dans le modèle
}

export function pack(page, srcDir = SRC) {
  const loader = fs.readFileSync(path.join(srcDir, 'loader.html'), 'utf8');
  if (!loader.includes(BLOB)) throw new Error('src/loader.html doit contenir ' + BLOB);
  const b64 = zlib.gzipSync(Buffer.from(page, 'utf8'), { level: 9 }).toString('base64');
  return loader.replace(BLOB, () => b64);
}

// ---------- index.html -> page complète ----------
export function unpack(html) {
  const m = html.match(/const B="([A-Za-z0-9+/=]+)"/);
  if (!m) return { page: html, loader: null }; // page déjà « en clair »
  const page = zlib.gunzipSync(Buffer.from(m[1], 'base64')).toString('utf8');
  return { page, loader: html.replace(m[1], () => BLOB) };
}

// ---------- page complète -> src/ ----------
const slug = s => s.replace(/^\/\*\s*=+\s*/, '').replace(/\s*=+\s*\*\/.*$/, '')
  .replace(/^(v\d+|phase \d+)\s*:\s*/i, '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
  .reduce((a, w) => (a.full || (a.length && (a.join('-') + '-' + w).length > 36) ? Object.assign(a, { full: 1 }) : [...a, w]), []).join('-') || 'partie';

export function split(page, loader, srcDir = SRC) {
  const L = page.split('\n');
  const files = {};
  const tpl = [];
  let i = 0, nScript = 0;
  const take = (a, b) => L.slice(a, b).join('\n') + '\n';
  while (i < L.length) {
    const line = L[i];
    if (line === '<style>') {
      const end = L.indexOf('</style>', i + 1);
      if (end < 0) throw new Error('<style> sans </style>');
      const name = 'styles.css';
      if (files[name]) throw new Error('plusieurs blocs <style> sur leur propre ligne');
      files[name] = take(i + 1, end);
      tpl.push(line, `<!-- include ${name} -->`, '</style>');
      i = end + 1; continue;
    }
    if (line === '<script>') {
      const end = L.indexOf('</script>', i + 1);
      if (end < 0) throw new Error('<script> sans </script>');
      nScript++;
      const dir = nScript === 1 ? 'js' : 'js' + nScript;
      tpl.push(line);
      // découpe aux titres de section « /* ===== … ===== */ »
      const cuts = [i + 1];
      for (let k = i + 2; k < end; k++) if (L[k].startsWith('/* =====')) cuts.push(k);
      cuts.push(end);
      let n = 0;
      for (let c = 0; c < cuts.length - 1; c++) {
        if (cuts[c] === cuts[c + 1]) continue;
        const head = L[cuts[c]];
        const name = `${dir}/${String(n++).padStart(2, '0')}-${head.startsWith('/* =====') ? slug(head) : 'debut'}.js`;
        files[name] = take(cuts[c], cuts[c + 1]);
        tpl.push(`<!-- include ${name} -->`);
      }
      tpl.push('</script>');
      i = end + 1; continue;
    }
    if (INC.test(line)) throw new Error('ligne qui ressemble à un « include » dans la page : ' + line);
    tpl.push(line); i++;
  }
  files['index.html'] = tpl.join('\n');
  if (loader) files['loader.html'] = loader;
  // écrit src/ (les anciens morceaux js/ sont remplacés)
  for (const d of fs.existsSync(srcDir) ? fs.readdirSync(srcDir) : [])
    if (/^js\d*$/.test(d)) fs.rmSync(path.join(srcDir, d), { recursive: true });
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(srcDir, name)), { recursive: true });
    fs.writeFileSync(path.join(srcDir, name), body);
  }
  if (!fs.existsSync(path.join(srcDir, 'loader.html'))) throw new Error('src/loader.html manquant');
  return Object.keys(files);
}

// Le numéro BUILD de l'application (src/js) doit être le même que la version du cache de sw.js :
// sinon l'écran Diagnostic annonce toujours « Nouvelle version disponible ».
export function swVersion(root = ROOT) {
  const m = fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/hse-cache-v(\d+)/);
  if (!m) throw new Error('sw.js : nom de cache hse-cache-vNNN introuvable');
  return +m[1];
}
export function appBuild(srcDir = SRC) {
  for (const f of fs.readdirSync(path.join(srcDir, 'js'))) {
    const m = fs.readFileSync(path.join(srcDir, 'js', f), 'utf8').match(/const BUILD=(\d+),BUILD_DATE='[^']*'/);
    if (m) return { file: path.join(srcDir, 'js', f), build: +m[1] };
  }
  throw new Error("src/js : « const BUILD=…,BUILD_DATE='…' » introuvable");
}
export function setAppBuild(v, srcDir = SRC) {
  const { file } = appBuild(srcDir), d = new Date();
  const date = [d.getUTCDate(), d.getUTCMonth() + 1].map(n => String(n).padStart(2, '0')).join('/') + '/' + d.getUTCFullYear();
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/const BUILD=\d+,BUILD_DATE='[^']*'/, `const BUILD=${v},BUILD_DATE='${date}'`));
}

export function bumpSw(root = ROOT) {
  const f = path.join(root, 'sw.js');
  const s = fs.readFileSync(f, 'utf8');
  let v;
  const t = s.replace(/hse-cache-v(\d+)/, (_, n) => 'hse-cache-v' + (v = +n + 1));
  if (!v) throw new Error('sw.js : nom de cache hse-cache-vNNN introuvable');
  fs.writeFileSync(f, t);
  return v;
}
