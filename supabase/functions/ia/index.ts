// OSS — fonction « ia » : les clés Groq / Gemini restent ici (secrets Supabase), jamais sur le téléphone.
// Secrets à créer dans Supabase > Edge Functions > Secrets : GROQ_API_KEY, GEMINI_API_KEY, ALLOWED_EMAILS (votre e-mail).
// Seul un compte connecté (et listé dans ALLOWED_EMAILS) peut l'utiliser, et seulement pour ces 4 adresses de l'API.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const out = (status: number, obj: unknown) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const UP: Record<string, string> = {
  groq: 'https://api.groq.com/openai/v1',
  gem: 'https://generativelanguage.googleapis.com/v1beta',
};
const PATHS: Record<string, RegExp[]> = {
  groq: [/^\/models$/, /^\/chat\/completions$/],
  gem: [/^\/models\?pageSize=200$/, /^\/models\/[A-Za-z0-9._-]+:generateContent$/],
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return out(405, { oss: 'method' });

  // 1) qui appelle ? (session Supabase de l'app)
  const auth = req.headers.get('Authorization') || '';
  const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (!auth.startsWith('Bearer ')) return out(401, { oss: 'auth' });
  const ur = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', { headers: { Authorization: auth, apikey } });
  if (!ur.ok) return out(401, { oss: 'auth' });
  const user = await ur.json();
  const allow = (Deno.env.get('ALLOWED_EMAILS') || '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
  if (allow.length && !allow.includes(String(user.email || '').toLowerCase())) return out(403, { oss: 'forbidden' });

  // 2) quoi ? seulement les appels dont l'app a besoin
  let q: { p?: string; path?: string; body?: unknown };
  try { q = await req.json(); } catch { return out(400, { oss: 'path' }); }
  const p = String(q?.p || ''), path = String(q?.path || '');
  if (!UP[p] || !PATHS[p].some((r) => r.test(path))) return out(400, { oss: 'path' });
  const key = Deno.env.get(p === 'groq' ? 'GROQ_API_KEY' : 'GEMINI_API_KEY');
  if (!key) return out(503, { oss: 'nokey' });

  // 3) appel au service avec la clé du serveur
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (p === 'groq') h.Authorization = 'Bearer ' + key; else h['x-goog-api-key'] = key;
  const r = await fetch(UP[p] + path, q.body ? { method: 'POST', headers: h, body: JSON.stringify(q.body) } : { headers: h });
  return new Response(r.body, {
    status: r.status,
    headers: { ...CORS, 'Content-Type': r.headers.get('Content-Type') || 'application/json' },
  });
});
