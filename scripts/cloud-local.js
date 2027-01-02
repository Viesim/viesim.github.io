/* The save-code server on this computer, for tests: the real server/worker.js over a small stand-in for Cloudflare's D1, kept in memory.
   node scripts/cloud-local.js [port] starts it, 8787 by default. Then in the game's console: SY.ui.cloud.url = 'http://localhost:8787' */
const path = require('path'), { pathToFileURL } = require('url'), { DatabaseSync } = require('node:sqlite');
function d1() {
  const s = new DatabaseSync(':memory:'), out = r => { if (!r) return null; const o = { ...r }; for (const k in o) if (o[k] instanceof Uint8Array) o[k] = Array.from(o[k]); return o; };   // D1 gives a BLOB back as an array of numbers
  const st = (sql, v = []) => ({ bind: (...x) => st(sql, x.map(y => y instanceof ArrayBuffer ? new Uint8Array(y) : y)), first: async () => out(s.prepare(sql).get(...v)), run: async () => { const q = s.prepare(sql); if (/^SELECT/.test(sql)) return { success: true, results: q.all(...v).map(out) }; const r = q.run(...v); return { success: true, results: [], meta: { changes: Number(r.changes) } }; } });
  return { prepare: q => st(q), batch: async l => { const r = []; for (const x of l) r.push(await x.run()); return r; }, raw: s };
}
async function server(o) {
  const w = (await import(pathToFileURL(path.join(__dirname, '../server/worker.js')))).default, env = Object.assign({ DB: d1(), SITES: 'https://viesim.github.io http://localhost:8000' }, o);
  return { env, call: (p, init) => w.fetch(new Request('http://localhost:8787' + p, init), env), cron: () => w.scheduled({}, env) };
}
module.exports = server;
if (require.main === module) server().then(({ call }) => {
  const port = +process.argv[2] || 8787;
  require('http').createServer(async (q, s) => {
    const b = []; for await (const c of q) b.push(c); const r = await call(q.url, { method: q.method, headers: q.headers.origin ? { Origin: q.headers.origin } : {}, body: q.method === 'POST' ? Buffer.concat(b) : undefined });
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
  }).listen(port, '127.0.0.1', () => console.log('save codes on http://localhost:' + port));
});
