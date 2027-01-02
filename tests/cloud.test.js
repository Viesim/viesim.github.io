/* Save codes: the real screens (game/ui-cloud.js) talking to the real server (server/worker.js) over an in-memory database. */
const test = require('node:test'), assert = require('node:assert');
const { SY, UI, faults, buttons, over, app } = require('../scripts/ui-play.js'), { play } = require('../scripts/sim.js'), server = require('../scripts/cloud-local.js');
const C = UI.cloud, on = UI.on, sent = []; let srv, down = false;
globalThis.fetch = async (u, o = {}) => { if (down) throw new Error('offline'); const p = u.replace('http://localhost:8787', ''); sent.push({ p, body: o.body }); return srv.call(p, { method: o.method, body: o.body, headers: { Origin: 'https://viesim.github.io' } }); };
const device = () => { const m = {}; return { on() { Object.assign(globalThis.localStorage, { getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }); C.reset(); UI.S = UI.pan = UI.res = null; }, m }; };
const look = w => { for (const k of [0, 1]) { UI.k = k; UI.draw(); assert.deepEqual(faults(over() + app()), [], w); } UI.k = 0; UI.draw(); return over(); };
const press = async (a, v) => { assert.ok(buttons(over()).some(b => b.a === a && (v === undefined || b.v === v)), 'no button ' + a + ' ' + (v || '') + ' in ' + over().replace(/<[^>]*>/g, ' ')); on[a](v); await C.job; return look(a); };
const code = () => over().match(/class="code">([\w-]+)</)[1], enter = async c => { on.open('cloud'); UI.input.ccode(c); return press('cfind'); };
const life = (seed, age) => { let S; const o = SY.ageUp; S = play(seed, 'average').S; SY.ageUp = o; S.alive = true; S.q = []; return S; };
test.beforeEach(async () => { srv = await server(); sent.length = 0; down = false; C.url = 'http://localhost:8787'; UI.k = 0; });

test('with no server set, no screen mentions save codes and nothing is sent', () => {
  C.url = ''; device().on(); UI.draw(); assert.ok(!/Mã lưu/.test(app())); UI.put(life(3)); on.open('menu'); assert.ok(!/Mã lưu/.test(over())); on.open('method'); assert.ok(!/Mã lưu/.test(over())); assert.equal(sent.length, 0);
});
test('a life goes to another device through its code, unchanged, and the server cannot read it', async () => {
  const a = device(), b = device(); a.on(); UI.draw(); assert.match(app(), /Mã lưu/); const S = life(5); S.me.n = 'Trần Bí Mật'; UI.put(S); UI.store.set('gal', { e: { x: 2 }, a: {}, l: [{ n: 'A', a: 70, e: 'x', s: 500 }] });
  on.open('menu'); assert.match(look('menu'), /Mã lưu/); on.open('method'); assert.match(look('method'), /được mã hóa trên máy bạn/); on.open('cloud'); look('empty'); await press('cnew'); const c = code(); assert.match(c, /^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){2}$/); assert.match(over(), /Chép mã này lại/); const was = JSON.stringify(UI.S);
  const row = srv.env.DB.raw.prepare('SELECT * FROM saves').all(); assert.equal(row.length, 1); assert.ok(row[0].body.length < 90000, row[0].body.length + ' bytes'); for (const x of ['Trần', 'log', 'gal', c, c.replace(/-/g, '')]) assert.ok(!Buffer.from(row[0].body).includes(x) && !row[0].id.includes(x.toLowerCase()) && !sent.some(y => y.p.includes(x)), x);
  b.on(); UI.store.set('gal', { e: { x: 1, y: 1 }, a: {}, l: [{ n: 'B', a: 60, e: 'y', s: 400 }] }); UI.draw(); assert.match(await enter(' ' + c.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'l').replace(/-/g, ' ') + ' '), /Trần Bí Mật/); assert.equal(UI.S, null); await press('cload');
  const clean = s => s.replace(/\\"/g, '').replace(/[“”]/g, ''), T = JSON.parse(was); SY.kinFix(T); assert.equal(clean(JSON.stringify(UI.S)), clean(JSON.stringify(T))); assert.ok(b.m['syll.save'].includes('Trần Bí Mật')); const g = UI.gal(); assert.deepEqual(g.l.map(x => x.n), ['B', 'A']); assert.deepEqual(g.e, { x: 2, y: 1 });
  for (let i = 0; i < 30 && UI.S.alive; i++) { if (UI.S.q.length) SY.choose(UI.S, SY.view(UI.S).choices.findIndex(x => !x.off)); else SY.ageUp(UI.S); }
});
test('the device that is behind is told, and chooses which save to keep', async () => {
  const a = device(), b = device(); a.on(); UI.put(life(5)); on.open('cloud'); await press('cnew'); const c = code();
  b.on(); await enter(c); await press('cload'); UI.S.cash = 777; on.open('cloud'); await press('csave'); assert.match(over(), /Đã lưu lên mạng/);
  a.on(); UI.S = UI.store.get('save'); UI.S.cash = 111; on.open('cloud'); assert.match(await press('csave'), /máy khác/); await press('cpull'); await press('cload'); assert.equal(UI.S.cash, 777);
  on.open('cloud'); await press('csave'); b.on(); UI.S = UI.store.get('save'); UI.S.cash = 5; on.open('cloud'); await press('csave'); await press('cforce'); assert.match(over(), /Đã lưu lên mạng/); a.on(); await enter(c); assert.match(over(), /sẽ bị thay/); await press('cload'); assert.equal(UI.S.cash, 5);
});
test('wrong codes, no network, a full server and a deleted save all end in a sentence', async () => {
  const a = device(); a.on(); UI.put(life(7)); on.open('cloud'); assert.match(await press('cfind'), /12 ký tự/); assert.match(await enter('0000-0000-0000'), /Không có bản lưu/); down = true; on.open('cloud'); assert.match(await press('cnew'), /Không kết nối được/); down = false; const D = srv.env.DB; srv.env.DB = { prepare() { throw new Error('database is full'); } }; assert.match(await press('cnew'), /Máy chủ đang đầy/); srv.env.DB = D; await press('cnew'); const c = code();
  srv.env.WRITES = { limit: async () => ({ success: false }) }; assert.match(await press('csave'), /Đợi một phút/); delete srv.env.WRITES; await press('open', 'cloud|del'); await press('cdel'); assert.match(over(), /Đã xóa/); assert.equal(D.raw.prepare('SELECT COUNT(*) c FROM saves').get().c, 0); assert.match(await enter(c), /Không có bản lưu/); assert.ok(UI.store.get('save'));
});
test('a booby-trapped code can neither run a script nor replace a good life', async () => {
  const a = device(); a.on(); UI.put(life(9)); const good = a.m['syll.save'], c = C.make(), { id, key } = await C.keys(c);
  const put = async o => { srv = await server(); await srv.call('/s/' + id + '?n=0', { method: 'POST', body: await C.pack(o, key) }); return enter(c); }, base = () => JSON.parse(good), X = '<img src=x onerror=alert(1)>" onclick="alert(1)';
  for (const f of [S => { S.age = X; }, S => { delete S.me; }, S => { S.log = []; }, S => { S.st.hp = X; }, S => { S.q = [{ id: 'nope', p: {} }]; S.rel = [null]; }, S => { S.log[0].i[0].t = 'x'; }, S => { S.fl[X] = 1; }, S => { S.v = 2; }]) { const S = base(); f(S); await put({ v: 1, t: 1, S, gal: null }); if (buttons(over()).some(b => b.a === 'cload')) { on.cload(); } assert.match(look('bad'), /bị hỏng/, String(f)); assert.equal(a.m['syll.save'], good); assert.equal(UI.S.me.n, base().me.n); }
  const S = base(); S.me.n = X; S.fam.job = X; S.rel.forEach(r => { r.n = X; }); await put({ v: 1, t: 1, S, gal: { l: [{ n: X, a: 3, e: X, s: 1 }, { n: 'z', a: X, e: 'x' }], e: { x: X } } }); await press('cload'); const bad = () => assert.ok(!/<img|" onclick="/.test(over() + app()), over().slice(0, 200));
  for (const p of ['menu', 'rel', 'work', 'money', 'act', 'gallery', 'tree', 'cloud']) { on.open(p); look(p); bad(); } assert.ok(!('x' in UI.gal().e));
});
test('the server: limits, sites, versions and yearly clean-up', async () => {
  const id = 'a'.repeat(64), P = (p, n, o) => srv.call(p, { method: 'POST', body: new Uint8Array(n), headers: o ? { Origin: o } : {} }), st = async r => (await r).status;
  assert.equal(await st(P('/s/' + id + '?n=0', 300000)), 413); assert.equal(await st(P('/s/' + id + '?n=0', 3)), 400); assert.equal(await st(P('/s/xyz?n=0', 100)), 404); assert.equal(await st(P('/s/' + id, 100)), 400); assert.equal(await st(P('/s/' + id + '?n=0', 100, 'https://evil.example')), 403);
  assert.equal(await st(P('/s/' + id + '?n=4', 100)), 404); assert.equal(await st(P('/s/' + id + '?n=0', 100)), 200); assert.equal(await st(P('/s/' + id + '?n=0', 100)), 409); assert.deepEqual(await (await P('/s/' + id + '?n=1', 120)).json(), { n: 2 }); assert.equal(await st(P('/s/' + id + '?n=1', 100)), 409);
  const r = await srv.call('/s/' + id, { headers: { Origin: 'https://viesim.github.io' } }); assert.equal(r.headers.get('X-Version'), '2'); assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://viesim.github.io'); assert.equal((await r.arrayBuffer()).byteLength, 120);
  const raw = srv.env.DB.raw, day = Math.floor(Date.now() / 864e5); raw.prepare('UPDATE saves SET day = ?').run(day - 300); await srv.cron(); assert.equal((await srv.call('/s/' + id)).status, 200); assert.equal(raw.prepare('SELECT day FROM saves').get().day, day); raw.prepare('UPDATE saves SET day = ?').run(day - 366); await srv.cron(); assert.equal((await srv.call('/s/' + id)).status, 404);
});
