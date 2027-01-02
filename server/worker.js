/* Sơ Yếu Lý Lịch: the save-code server, a Cloudflare Worker with one D1 table.
   The browser encrypts every save before sending it, with a key made from the save code, and the code itself never comes here.
   So this server keeps blocks of bytes it cannot read: no names, no addresses, no IP numbers, no cookies.

   GET  /s/<id>         the save, with its version in the X-Version header
   POST /s/<id>?n=<n>   store it. n is the version this device last saw, 0 for a new save. Answers 409 if another device saved since
   POST /s/<id>/del     delete it

   <id> is 64 hex digits worked out from the code in game/ui-cloud.js. Requests are plain GET and POST, so that the browser sends one
   request for each action and not two. */
const MAX = 200 * 1024;   // a long life with its collection is about 50 KB; D1 itself stops at 2 MB a row
const KEEP = 365;         // days without anyone saving or loading before a save is deleted
const TABLE = 'CREATE TABLE IF NOT EXISTS saves (id TEXT PRIMARY KEY, n INTEGER NOT NULL, body BLOB NOT NULL, day INTEGER NOT NULL) WITHOUT ROWID';
const INDEX = 'CREATE INDEX IF NOT EXISTS saves_day ON saves (day)';
const today = () => Math.floor(Date.now() / 864e5);

/* the table is made on first use, so there is no setup step to forget */
async function db(env, run) {
  try { return await run(env.DB); } catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    await env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(INDEX)]); return run(env.DB);
  }
}
const sites = env => String(env.SITES || '').split(/[\s,]+/).filter(Boolean);
function heads(req, env) {
  const o = req.headers.get('Origin'), h = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
  if (o && sites(env).includes(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Expose-Headers': 'X-Version' });
  return h;
}
async function answer(req, env, h) {
  const url = new URL(req.url), say = (status, o) => new Response(JSON.stringify(o), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (url.pathname === '/') return say(200, { ok: true, game: 'so-yeu-ly-lich' });
  const p = url.pathname.match(/^\/s\/([0-9a-f]{64})(\/del)?$/); if (!p) return say(404, { e: 'path' });
  const o = req.headers.get('Origin'); if (o && !sites(env).includes(o)) return say(403, { e: 'site' });
  const get = req.method === 'GET'; if (!get && req.method !== 'POST') return say(405, { e: 'method' });
  /* Cloudflare counts this in memory for one minute; the address is not stored */
  const lim = get ? env.READS : env.WRITES; if (lim && !(await lim.limit({ key: req.headers.get('CF-Connecting-IP') || 'none' })).success) return say(429, { e: 'slow' });
  const id = p[1], day = today();

  if (get && !p[2]) {
    const r = await db(env, d => d.prepare('SELECT n, body, day FROM saves WHERE id = ?').bind(id).first()); if (!r) return say(404, { e: 'none' });
    if (r.day < day) await env.DB.prepare('UPDATE saves SET day = ? WHERE id = ?').bind(day, id).run();
    return new Response(new Uint8Array(r.body), { status: 200, headers: { ...h, 'Content-Type': 'application/octet-stream', 'X-Version': String(r.n) } });
  }
  if (get) return say(405, { e: 'method' });
  if (p[2]) { await db(env, d => d.prepare('DELETE FROM saves WHERE id = ?').bind(id).run()); return say(200, { ok: true }); }

  const q = url.searchParams.get('n') || '', n = +q; if (!/^\d{1,9}$/.test(q)) return say(400, { e: 'version' });
  if (+(req.headers.get('Content-Length') || 0) > MAX) return say(413, { e: 'big' });
  const body = await req.arrayBuffer(); if (body.byteLength > MAX) return say(413, { e: 'big' }); if (body.byteLength < 64) return say(400, { e: 'empty' });
  const r = await db(env, d => n ? d.prepare('UPDATE saves SET n = n + 1, body = ?, day = ? WHERE id = ? AND n = ? RETURNING n').bind(body, day, id, n).first()
    : d.prepare('INSERT INTO saves (id, n, body, day) VALUES (?, 1, ?, ?) ON CONFLICT DO NOTHING RETURNING n').bind(id, body, day).first());
  if (r) return say(200, { n: r.n });
  const have = await env.DB.prepare('SELECT n FROM saves WHERE id = ?').bind(id).first();
  return have ? say(409, { e: 'newer', n: have.n }) : say(404, { e: 'none' });
}
export default {
  async fetch(req, env) {
    const h = heads(req, env);
    /* mostly the database being full or the free daily limit being used up */
    try { return await answer(req, env, h); } catch (e) { return new Response('{"e":"down"}', { status: 503, headers: { ...h, 'Content-Type': 'application/json' } }); }
  },
  async scheduled(event, env) { await db(env, d => d.prepare('DELETE FROM saves WHERE day < ?').bind(today() - KEEP).run()); }
};
