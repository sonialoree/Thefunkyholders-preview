// Atelier · The Funky Holders — PWA backend (Cloudflare Worker)
// State (one JSON document) and login live in D1; uploaded photos and PDFs live in KV.

const COOKIE = 'fh_session';
const MAX_BLOB = 25 * 1024 * 1024;
const PUBLIC = new Set(['/login', '/login.html', '/manifest.webmanifest', '/sw.js', '/api/login', '/api/setup', '/api/status']);

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

async function kvGet(env, k) {
  const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first();
  return r ? r.v : null;
}
async function kvSet(env, k, v) {
  await env.DB.prepare('INSERT INTO kv (k, v, updated) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated = excluded.updated')
    .bind(k, v, new Date().toISOString()).run();
}

async function pbkdf2(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return hex(bits);
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function cookieOf(req) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})'));
  return m ? m[1] : null;
}
async function authed(req, env) {
  const t = cookieOf(req);
  if (!t) return false;
  const r = await env.DB.prepare('SELECT h FROM sessions WHERE h = ?').bind(await sha(t)).first();
  return !!r;
}
async function newSession(req, env) {
  const t = rand(32);
  await env.DB.prepare('INSERT INTO sessions (h, created, ua) VALUES (?, ?, ?)').bind(await sha(t), new Date().toISOString(), (req.headers.get('user-agent') || '').slice(0, 200)).run();
  return `${COOKIE}=${t}; Path=/; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax`;
}

async function readJson(req) {
  try { return await req.json(); } catch { return {}; }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;

    // --- public routes ---
    if (p === '/api/status') {
      return json({ setup: !(await kvGet(env, 'pass')) });
    }
    if (p === '/api/setup' && req.method === 'POST') {
      if (await kvGet(env, 'pass')) return json({ error: 'Parola e deja aleasă.' }, 409);
      const { password } = await readJson(req);
      if (!password || String(password).length < 8) return json({ error: 'Parola trebuie să aibă cel puțin 8 caractere.' }, 400);
      const salt = rand(16);
      await kvSet(env, 'pass', salt + ':' + (await pbkdf2(String(password), salt)));
      return json({ ok: true }, 200, { 'set-cookie': await newSession(req, env) });
    }
    if (p === '/api/login' && req.method === 'POST') {
      const stored = await kvGet(env, 'pass');
      if (!stored) return json({ error: 'Alege întâi o parolă.' }, 409);
      const { password } = await readJson(req);
      const [salt, hash] = stored.split(':');
      if (!password || !same(await pbkdf2(String(password), salt), hash)) {
        await new Promise((r) => setTimeout(r, 800));
        return json({ error: 'Parola nu e corectă.' }, 401);
      }
      return json({ ok: true }, 200, { 'set-cookie': await newSession(req, env) });
    }
    if (PUBLIC.has(p) || p.startsWith('/icons/')) {
      return env.ASSETS.fetch(req);
    }

    // --- everything else needs a session ---
    if (!(await authed(req, env))) {
      if (p.startsWith('/api/') || p.startsWith('/_blob/')) return json({ error: 'login' }, 401);
      return Response.redirect(new URL('/login', url).toString(), 302);
    }

    if (p === '/api/logout' && req.method === 'POST') {
      const t = cookieOf(req);
      if (t) await env.DB.prepare('DELETE FROM sessions WHERE h = ?').bind(await sha(t)).run();
      return json({ ok: true }, 200, { 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` });
    }

    if (p === '/api/state') {
      if (req.method === 'GET') {
        const v = await kvGet(env, 'state');
        return json({ data: v ? JSON.parse(v) : null });
      }
      if (req.method === 'PUT') {
        const text = await req.text();
        try { JSON.parse(text); } catch { return json({ error: 'JSON invalid' }, 400); }
        if (text.length > 1900000) return json({ error: 'too_large' }, 413);
        await kvSet(env, 'state', text);
        const day = 'backup:' + new Date().toISOString().slice(0, 10);
        if (!(await env.DB.prepare('SELECT 1 FROM kv WHERE k = ?').bind(day).first())) await kvSet(env, day, text);
        return json({ ok: true });
      }
    }

    if (p === '/api/blob' && req.method === 'POST') {
      const type = req.headers.get('content-type') || 'application/octet-stream';
      const body = await req.arrayBuffer();
      if (body.byteLength > MAX_BLOB) return json({ code: 'too_large' }, 413);
      const id = rand(16);
      await env.BLOBS.put('blob:' + id, body, { metadata: { type, size: body.byteLength } });
      return json({ id, contentType: type, sizeBytes: body.byteLength });
    }
    const bm = p.match(/^\/(?:api\/blob|_blob)\/([a-f0-9]{16,64})$/);
    if (bm) {
      if (req.method === 'DELETE') {
        await env.BLOBS.delete('blob:' + bm[1]);
        return json({ ok: true });
      }
      const { value, metadata } = await env.BLOBS.getWithMetadata('blob:' + bm[1], { type: 'stream' });
      if (!value) return new Response('Not found', { status: 404 });
      return new Response(value, { headers: { 'content-type': (metadata && metadata.type) || 'application/octet-stream', 'cache-control': 'private, max-age=31536000, immutable' } });
    }

    if (p.startsWith('/api/')) return json({ error: 'not found' }, 404);
    return env.ASSETS.fetch(req);
  },
};
