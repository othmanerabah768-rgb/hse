// Lance tous les tests : node tests/run.mjs   (Playwright + Chromium requis pour les tests du navigateur)
// Un petit serveur local (port 8765) sert la racine du dépôt pendant les tests.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(8765, async () => {
  const only = process.argv.slice(2);
  const files = fs.readdirSync(path.join(root, 'tests')).filter(f => /\.test\.m?js$/.test(f) && (!only.length || only.some(o => f.includes(o)))).sort();
  let bad = [];
  for (const f of files) {
    console.log('\n## ' + f);
    const r = await new Promise(ok => {
      const c = spawn(process.execPath, [path.join(root, 'tests', f)], { stdio: ['ignore', 'pipe', 'inherit'] });
      let out = ''; c.stdout.on('data', d => { out += d; process.stdout.write(d) });
      const t = setTimeout(() => c.kill(), 180000);
      c.on('close', status => { clearTimeout(t); ok({ status, out }) });
    });
    if (r.status !== 0 || /^(FAIL|ERR)/m.test(r.out)) bad.push(f);
  }
  srv.close();
  console.log(bad.length ? '\nÉCHEC : ' + bad.join(', ') : '\nTous les tests passent (' + files.length + ')');
  process.exit(bad.length ? 1 : 0);
});
