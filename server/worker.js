/* Sơ Yếu Lý Lịch: the game's server, a Cloudflare Worker with one D1 database. Three jobs: save codes, the life of the day, and
   counting which answer players pick at the big decisions.

   SAVE CODES. The browser encrypts every save before sending it, with a key made from the save code, and the code itself never comes here.
   So this server keeps blocks of bytes it cannot read: no names, no addresses, no IP numbers, no cookies.

   GET  /s/<id>         the save, with its version in the X-Version header
   POST /s/<id>?n=<n>   store it. n is the version this device last saw, 0 for a new save. Answers 409 if another device saved since
   POST /s/<id>/del     delete it

   THE LIFE OF THE DAY. One row for each finished life that a player chose to send. Kept 30 days.
   GET  /d/<day>?p=<pid>                             how many, the average, the ten best, and where pid stands
   POST /d/<day>?p=<pid>&s=<score>&a=<age>&e=<title>&n=<nickname>   the first result counts, later ones change nothing
   <day> counts days since 1970 in Vietnam time. <pid> is made up by the browser for that day only. The nickname is three numbers pointing
   at word lists in game/ui-daily.js, so nobody can write anything on the board. A cheat can still send a false but possible score.

   DECISIONS. Only a counter for each answer, with nothing about who chose it.
   POST /c/<question>/<n>   add one to answer n of that question and return all of its counters

   <id> is 64 hex digits worked out from the code in game/ui-cloud.js. Requests are plain GET and POST, so that the browser sends one
   request for each action and not two. */
const MAX = 200 * 1024;   // a long life with its collection is about 50 KB; D1 itself stops at 2 MB a row
const KEEP = 365;         // days without anyone saving or loading before a save is deleted
const TABLE = 'CREATE TABLE IF NOT EXISTS saves (id TEXT PRIMARY KEY, n INTEGER NOT NULL, body BLOB NOT NULL, day INTEGER NOT NULL) WITHOUT ROWID';
const INDEX = 'CREATE INDEX IF NOT EXISTS saves_day ON saves (day)';
const DAILY = 'CREATE TABLE IF NOT EXISTS daily (day INTEGER NOT NULL, pid TEXT NOT NULL, s INTEGER NOT NULL, a INTEGER NOT NULL, e TEXT NOT NULL, nick TEXT NOT NULL, PRIMARY KEY (day, pid)) WITHOUT ROWID';
const BEST = 'CREATE INDEX IF NOT EXISTS daily_best ON daily (day, s)';
const PICKS = 'CREATE TABLE IF NOT EXISTS picks (q TEXT NOT NULL, i INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (q, i)) WITHOUT ROWID';
const KEEPDAY = 30;       // days a daily board stays
/* the questions that are counted, the same list as in game/ui-daily.js. A question whose answers change order gets a new number */
const ASKED = new Set(('m_truotdh m_vay m_thieutien m_ratruong m_nghiavu m_cuoi m_lyhon m_lydi m_vono m_bonhiem m_ungcu c_batnat h_nghe h_quaycop w_nhau w_tangluong w_viecnhe w_luachon '
  + 'l_giuc l_yeuxa l_nguoithu3 l_boommang l_anhem s_phongbi s_dayt s_congan s_tiendao s_nhatvi s_trungso rd_chiakhoa rd_nan rd_camera xk_het xk_cho xk_nhaxay ttc_kham ttc_nhachong ttc_no '
  + 'bl_ghe bl_quayphim bl_ruru bl_nguoicu bl_hoplop rt_chay').split(' ').map(q => q + '.1'));
const today = () => Math.floor(Date.now() / 864e5), vnDay = () => Math.floor((Date.now() + 7 * 36e5) / 864e5);

/* the table is made on first use, so there is no setup step to forget */
async function db(env, run) {
  try { return await run(env.DB); } catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    await env.DB.batch([TABLE, INDEX, DAILY, BEST, PICKS].map(q => env.DB.prepare(q))); return run(env.DB);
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
  const p = url.pathname.match(/^\/s\/([0-9a-f]{64})(\/del)?$/), dy = url.pathname.match(/^\/d\/(\d{5})$/), ck = url.pathname.match(/^\/c\/([a-z0-9_.]{3,24})\/([0-7])$/); if (!p && !dy && !ck) return say(404, { e: 'path' });
  const o = req.headers.get('Origin'); if (o && !sites(env).includes(o)) return say(403, { e: 'site' });
  const get = req.method === 'GET'; if (!get && req.method !== 'POST') return say(405, { e: 'method' });
  /* Cloudflare counts this in memory for one minute; the address is not stored */
  const lim = get ? env.READS : env.WRITES; if (lim && !(await lim.limit({ key: (ck ? 'c' : '') + (req.headers.get('CF-Connecting-IP') || 'none') })).success) return say(429, { e: 'slow' });
  if (dy) return daily(env, url.searchParams, +dy[1], get, say);
  if (ck) {
    if (get) return say(405, { e: 'method' }); if (!ASKED.has(ck[1])) return say(404, { e: 'none' });
    const q = ck[1], r = await db(env, d => d.batch([d.prepare('INSERT INTO picks (q, i, n) VALUES (?, ?, 1) ON CONFLICT (q, i) DO UPDATE SET n = n + 1').bind(q, +ck[2]), d.prepare('SELECT i, n FROM picks WHERE q = ?').bind(q)]));
    const n = Array(8).fill(0); for (const x of r[1].results) n[x.i] = x.n; return say(200, { n });
  }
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
/* the board is the same for everybody, so it is worked out at most every 20 seconds */
const board = new Map();
async function daily(env, a, day, get, say) {
  const pid = a.get('p') || '', now = vnDay(); if (!/^[0-9a-f]{16}$/.test(pid)) return say(400, { e: 'who' }); if (day > now || day < now - KEEPDAY) return say(404, { e: 'none' });
  if (!get) {
    const s = a.get('s') || '', y = a.get('a') || '', e = a.get('e') || '', nick = a.get('n') || '';
    if (!/^\d{1,4}$/.test(s) || !/^\d{1,3}$/.test(y) || !/^[a-z0-9]{2,16}$/.test(e) || !/^\d{1,2}-\d{1,2}-\d{1,2}$/.test(nick)) return say(400, { e: 'form' });
    /* no life scores more than this: two points a year, and a child has no career and no fortune */
    if (+y > 115 || +s > Math.min(1000, 2 * Math.min(100, +y) + (+y < 18 ? 500 : 800))) return say(400, { e: 'score' });
    if (day < now - 1) return say(410, { e: 'closed' });
    const w = await db(env, d => d.prepare('INSERT INTO daily (day, pid, s, a, e, nick) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING s').bind(day, pid, +s, +y, e, nick).first()); if (w) board.delete(day);
  }
  let b = board.get(day);
  if (!b || Date.now() - b.t > 2e4 || b.db !== env.DB) {
    const r = await db(env, d => d.batch([d.prepare('SELECT COUNT(*) AS n, AVG(s) AS m FROM daily WHERE day = ?').bind(day), d.prepare('SELECT s, a, e, nick FROM daily WHERE day = ? ORDER BY s DESC LIMIT 10').bind(day)]));
    b = { t: Date.now(), db: env.DB, n: r[0].results[0].n, m: Math.round(r[0].results[0].m || 0), top: r[1].results }; if (board.size > 40) board.clear(); board.set(day, b);
  }
  const me = await db(env, d => d.prepare('SELECT s, a, e, nick, (SELECT COUNT(*) FROM daily o WHERE o.day = x.day AND o.s > x.s) + 1 AS r FROM daily x WHERE day = ? AND pid = ?').bind(day, pid).first());
  return say(200, { n: Math.max(b.n, me ? me.r : 0), m: b.m, top: b.top, me: me || null });
}
export default {
  async fetch(req, env) {
    const h = heads(req, env);
    /* mostly the database being full or the free daily limit being used up */
    try { return await answer(req, env, h); } catch (e) { return new Response('{"e":"down"}', { status: 503, headers: { ...h, 'Content-Type': 'application/json' } }); }
  },
  async scheduled(event, env) { await db(env, d => d.batch([d.prepare('DELETE FROM saves WHERE day < ?').bind(today() - KEEP), d.prepare('DELETE FROM daily WHERE day < ?').bind(vnDay() - KEEPDAY)])); }
};
