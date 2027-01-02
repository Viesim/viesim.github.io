/* Life of the day, what others chose, saving by itself, and the sound switch: the real screens over the real server code. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { SY, UI, faults, buttons, over, app } = require('../scripts/ui-play.js'), { play } = require('../scripts/sim.js'), server = require('../scripts/cloud-local.js');
const C = UI.cloud, W = C.daily, V = C.votes, on = UI.on, sent = []; let srv, down = false;
globalThis.fetch = async (u, o = {}) => { if (down) throw new Error('offline'); const p = u.replace('http://localhost:8787', ''); sent.push({ p, body: o.body, m: o.method || 'GET' }); return srv.call(p, { method: o.method, body: o.body, headers: { Origin: 'https://viesim.github.io' } }); };
const device = () => { const m = {}; return { on() { Object.assign(globalThis.localStorage, { getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }); C.reset(); W.mem = W.b = null; V.off = 0; V.on = true; UI.S = UI.pan = UI.res = null; }, m }; };
const look = w => { for (const k of [1, 0]) { UI.k = k; UI.draw(); assert.deepEqual(faults(over() + app()), [], w); } return over() || app(); };
const press = async (a, v) => { assert.ok(buttons(over() || app()).some(b => b.a === a && (v === undefined || b.v === v)), 'no button ' + a + ' in ' + (over() || app()).replace(/<[^>]*>/g, ' ').slice(0, 600)); on[a](v); await W.job; return look(a); };
const finish = S => { S.q = []; S.age = 70; S.year = 2096; S.alive = false; S.cause = ['x', 'x']; UI.draw(); };
const post = p => srv.call(p, { method: 'POST' }), raw = () => srv.env.DB.raw;
test.beforeEach(async () => { srv = await server(); sent.length = 0; down = false; C.url = 'http://localhost:8787'; UI.k = 0; });

test('everyone gets the same birth on the same day, and another one the next day', () => {
  const d = W.now(), a = W.birth(d), b = W.birth(d); a.fl = b.fl; assert.deepEqual(a, b); assert.equal(a.day, d); assert.deepEqual(a.old, {}); const n = new Set(); for (let i = 0; i < 60; i++) { const S = W.birth(d + i); n.add(S.me.n + S.me.p + S.fam.q); } assert.ok(n.size > 55);
});
test('a day: born once, no going back, sent once, and compared with the others', async () => {
  const names = []; for (let i = 0; i < 3; i++) {
    const D = device(); D.on(); UI.draw(); assert.match(app(), /Đời hôm nay/); on.open('day'); assert.match(look('before'), /Hôm nay ai cũng sinh ra là <b>[^<]+<\/b>, ở (TP\. )?[^.,<]{3,}\. Cùng/); assert.equal(sent.filter(x => x.m === 'POST').length, i); await press('dgo'); const S = UI.S; names.push(S.me.n); assert.equal(S.day, W.now()); assert.equal(UI.undoTo(S), null); SY.ageUp(S); assert.equal(UI.undoTo(S), null); S.q = []; on.open('undo'); assert.match(look('undo'), /không quay lại được/); on.open('day'); assert.match(look('during'), /đang sống đời hôm nay/); assert.ok(!buttons(over()).some(b => b.a === 'dgo'));
    S.cash = i * 1e10; UI.pan = null; finish(S); look('end'); assert.ok(buttons(app()).some(b => b.a === 'open' && b.v === 'day')); await press('open', 'day'); const was = W.nick(UI.store.get('day').n); await press('dnick'); assert.match(over(), /Gửi kết quả/); await press('dsend'); assert.match(over(), new RegExp('Đời đã gửi</dt><dd class="">' + (i + 1))); assert.ok(!buttons(over()).some(b => b.a === 'dsend' || b.a === 'dgo'), was);
  }
  assert.equal(new Set(names).size, 1); assert.match(over(), /Hạng của bạn<\/dt><dd class="">1\/3/); assert.match(over(), /hơn 100%/); const r = raw().prepare('SELECT * FROM daily').all(); assert.equal(r.length, 3); assert.ok(!JSON.stringify(r).includes(names[0])); for (const x of sent) assert.ok(!decodeURIComponent(x.p).includes(names[0]) && !x.body);
});
test('the board refuses what cannot be true and keeps the first result only', async () => {
  const d = W.now(), P = 'a'.repeat(16), q = (o, day = d) => post(`/d/${day}?` + new URLSearchParams(Object.assign({ p: P, s: 500, a: 70, e: 'tiensi', n: '1-2-3' }, o))).then(async r => [r.status, await r.json()]);
  for (const o of [{ s: 1001 }, { s: 990, a: 60 }, { s: 600, a: 10 }, { s: -5 }, { s: '1e2' }, { a: 400 }, { e: '<b>' }, { n: 'tục tĩu' }, { p: 'x' }]) assert.equal((await q(o))[0], 400, JSON.stringify(o)); assert.equal((await q({}, d + 1))[0], 404); assert.equal((await q({}, d - 2))[0], 410); assert.equal((await q({}, d - 1))[0], 200);
  assert.equal((await q({}))[1].me.r, 1); const again = (await q({ s: 900, a: 100 }))[1]; assert.equal(again.me.s, 500); assert.equal(again.n, 1); const other = (await q({ p: 'b'.repeat(16), s: 700 }))[1]; assert.equal(other.top[0].s, 700); assert.equal(other.m, 600); assert.ok(!JSON.stringify(other).includes(P));
  raw().prepare('UPDATE daily SET day = day - 40').run(); await srv.cron(); assert.equal(raw().prepare('SELECT COUNT(*) c FROM daily').get().c, 0);
});
test('no real life scores more than the board allows', () => { for (const m of ['average', 'owner', 'civil']) for (let i = 1; i <= 12; i++) { const S = play(i, m).S, z = SY.score(S).n; assert.ok(z <= Math.min(1000, 2 * Math.min(100, S.age) + (S.age < 18 ? 500 : 800)), z + ' at ' + S.age); assert.match(SY.ending(S).id, /^[a-z0-9]{2,16}$/); } });
test('a big decision shows what others chose, once in a life, and can be switched off', async () => {
  const D = device(); D.on(); UI.start(SY.create({ seed: 5 })); const S = UI.S; S.q = []; S.age = 30; const free = id => { const w = SY.EV[id].when; SY.EV[id].when = null; return () => { SY.EV[id].when = w; }; }, back = free('w_luachon'); S.job = { k: 'private', o: 0, e: 0, lv: 1, gross: 2e7, y: 2, perf: 55, prov: 0 }; SY.enqueue(S, 'w_luachon'); on.pick('1'); await V.job; assert.deepEqual(sent.map(x => x.p), ['/c/w_luachon.1/1']); assert.match(look('few'), /những người đầu tiên/); on.ok();
  SY.enqueue(S, 'w_luachon'); on.pick('0'); on.ok(); back(); assert.equal(sent.length, 1, 'asked twice'); raw().prepare('INSERT INTO picks VALUES (?, 0, 74)').run('s_phongbi.1'); raw().prepare('INSERT INTO picks VALUES (?, 1, 25)').run('s_phongbi.1'); SY.enqueue(S, 's_phongbi'); const w = SY.EV.s_phongbi.when; SY.EV.s_phongbi.when = null; on.pick('0'); await V.job; assert.match(look('many'), /75% người chơi cũng chọn như bạn, trong 100 lượt/); on.ok(); SY.EV.s_phongbi.when = w;
  on.open('method'); assert.match(look('method'), /không biết ai chọn/); on.votes(); assert.match(over(), /Bật phần đếm/); on.close(); SY.enqueue(S, 'w_viecnhe'); const k = SY.EV.w_viecnhe.when; SY.EV.w_viecnhe.when = null; on.pick('0'); SY.EV.w_viecnhe.when = k; assert.equal(sent.length, 2); on.ok();
  for (const p of ['/c/hack.1/0', '/c/m_cuoi.2/0']) assert.equal((await post(p)).status, 404); assert.equal((await post('/c/m_cuoi.1/9')).status, 404);
});
test('the counted questions exist, in the same list on both sides, with the answers in the recorded order', () => {
  const w = fs.readFileSync(path.join(__dirname, '../server/worker.js'), 'utf8'), l = [...w.match(/ASKED = new Set\(\(([\s\S]*?)\)\.split/)[1].matchAll(/'([^']*)'/g)].map(x => x[1]).join('').split(' '); assert.deepEqual(l, C.ASK);
  const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); }, now = {}; for (const id of C.ASK) { const c = SY.EV[id] && SY.EV[id].c; assert.ok(Array.isArray(c) && c.length <= 8 && c.every(x => Array.isArray(x.l)), id); now[id] = hash(c.map(x => x.l[0]).join('|')); }
  /* changed on purpose? give the question a new number in ui-daily.js and worker.js, then run: node scripts/asked.js */
  assert.deepEqual(now, JSON.parse(fs.readFileSync(path.join(__dirname, 'asked.json'), 'utf8')));
});
test('saving by itself: only when switched on, every five years and at the end, and never over a newer save', async () => {
  const D = device(); D.on(); UI.start(SY.create({ seed: 9 })); let S = UI.S; const step = async n => { for (let i = 0; i < n; i++) { S.q = []; S.st.hp = 90; on.age(); S.alive = true; S.q = []; await C.job; } }, n = () => raw().prepare('SELECT n FROM saves').get().n;
  await step(2); on.open('cloud'); on.cnew(); await C.job; assert.equal(n(), 1); UI.pan = null; await step(7); assert.equal(n(), 1); on.open('cloud'); assert.match(look('auto'), /Tự lưu sau mỗi 5 năm/); UI.input.cauto(true); on.close(); await step(1); assert.equal(n(), 2); await step(4); assert.equal(n(), 2); down = true; await step(1); down = false; assert.equal(n(), 2); await step(1); assert.equal(n(), 2); await step(1); assert.equal(n(), 3);
  raw().prepare('UPDATE saves SET n = 9').run(); await step(6); assert.equal(n(), 9); await step(6); assert.equal(n(), 9); on.open('cloud'); assert.match(look('clash'), /máy khác/); on.cforce(); await C.job; assert.equal(n(), 10); UI.start(SY.create({ seed: 10 })); S = UI.S; await step(8); assert.equal(n(), 10, 'another life must not replace it');
});
test('an old or missing server changes nothing on screen', async () => {
  const D = device(); D.on(); down = true; on.open('day'); await press('dseen'); assert.match(over(), /Chưa kết nối được/); await press('dgo'); UI.S.q = []; SY.enqueue(UI.S, 's_phongbi'); const w = SY.EV.s_phongbi.when; SY.EV.s_phongbi.when = null; on.pick('0'); await V.job; assert.ok(!/class="sm mut poll"/.test(look('res'))); SY.EV.s_phongbi.when = w; on.ok();
  C.url = ''; on.home(); UI.draw(); assert.ok(!/Đời hôm nay/.test(app()));
});
test('sound: a stamp each year, a tune for big moments, and a switch that stays off', () => {
  const D = device(); D.on(); const A = UI.snd; A.on = true; UI.start(SY.create({ seed: 3 })); UI.S.q = []; A.last = ''; on.age(); assert.ok(A.last); UI.res = null; UI.S.q = [];
  const b = { a: true, j: false, n: 0, k: 0, m: false }; assert.equal(A.pick(b, { ...b, a: false }), 'bell'); assert.equal(A.pick(b, { ...b, j: true }), 'gate'); assert.equal(A.pick(b, { ...b, k: 1 }), 'joy'); assert.equal(A.pick(b, b, { joy: -9 }), 'bad'); assert.equal(A.pick(b, b, { joy: 6 }), 'good'); assert.equal(A.pick(b, b, { joy: 1 }), null);
  on.open('menu'); assert.match(look('menu'), /Tắt âm thanh/); on.snd(); assert.match(over(), /Bật âm thanh/); assert.equal(D.m['syll.snd'], '0'); A.last = ''; on.close(); UI.S.q = []; on.age(); assert.equal(A.last, ''); A.on = true;
});
test('days played stay on the device: the streak, the best run and a short text to share', () => {
  const D = device(); D.on(); const d = W.now(), e = SY.ENDINGS[2].id; for (const [k, s] of [[9, 300], [4, 655], [3, 702], [2, 540], [1, 812]]) W.note({ d: d - k, s, a: 70, e }, s > 800 ? 81 : undefined); assert.deepEqual(W.streak(), { n: 4, best: 4 }); W.note({ d, s: 500, a: 66, e }); assert.equal(W.streak().n, 5); assert.equal(W.days().length, 6); W.note({ d, s: 999, a: 1, e }); assert.equal(W.days().length, 6, 'one result a day');
  for (const k of [0, 1]) { UI.k = k; const t = W.shareText(W.days()[4]); assert.match(t, /812/); assert.match(t, /81%/); assert.match(t, /https:\/\//); assert.ok(!/undefined|NaN|[\u2013\u2014]/.test(t), t); } on.open('day'); assert.match(look('days'), /class="wk"/); assert.equal(sent.filter(x => x.m === 'POST').length, 0, 'nothing is sent');
});
test('short lives are ranked apart from full lives', () => { const g = { l: [{ n: 'A', s: 900, a: 80 }, { n: 'B', s: 950, a: 80, f: 1 }, { n: 'C', s: 700, a: 80 }] }; assert.deepEqual(UI.rank(g).map(x => x.n), ['A', 'C']); assert.deepEqual(UI.rank(g, 1).map(x => x.n), ['B']); });
