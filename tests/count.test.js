/* The play counter: one hit for each life started and finished, nothing personal in it, silent everywhere but on the real site. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const SY = require('../scripts/engine.js'), dir = path.join(__dirname, '../game');
const el = () => ({ innerHTML: '', inert: false, style: {}, dataset: {}, classList: { add() {} }, querySelector: () => null, querySelectorAll: () => [], firstElementChild: { classList: { add() {} } }, contains: () => false });
const els = { app: el(), over: el(), toast: el() }, mem = {}, sent = [];
let beacon = u => { sent.push(u); return true; }, get = async () => ({ ok: true, json: async () => ({ count: '12 480' }) });
Object.assign(globalThis, { document: { referrer: '', documentElement: { dataset: {}, scrollHeight: 0 }, body: el(), activeElement: null, getElementById: k => els[k], addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }, window: globalThis, scrollTo() {}, scrollY: 0, location: { hostname: 'localhost', pathname: '/' }, matchMedia: () => ({ matches: true }), fetch: (...a) => get(...a),
  localStorage: { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } } });
Object.defineProperty(globalThis, 'navigator', { value: { sendBeacon: u => beacon(u) }, configurable: true });
for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/src="(ui[^"]*\.js)"/g)) vm.runInThisContext(fs.readFileSync(path.join(dir, m[1]), 'utf8'), { filename: m[1] });
const UI = SY.ui, C = UI.count, HOST = C.host, die = () => { const S = UI.S; S.q = []; S.alive = false; S.endAge = S.age; UI.on.pick(0); };

test('nothing is sent from localhost, from a copy, or without a code', async () => {
  C.code = 'testcode'; for (const h of ['localhost', 'www.claudeusercontent.com', 'example.com']) { location.hostname = h; UI.on.rand(); die(); await C.load(); }
  C.code = ''; location.hostname = HOST; UI.on.rand(); die(); await C.load(); assert.deepEqual(sent, []); assert.equal(C.n, null);
});
test('each life counts once at the start and once at the end, with nothing personal', () => {
  C.code = 'testcode'; location.hostname = HOST; sent.length = 0;
  for (let i = 0; i < 3; i++) { UI.on.rand(); UI.S.me.n = 'Trần Bí Mật'; die(); UI.on.pick(0); UI.on.home(); }
  const p = sent.map(u => new URL(u)); assert.deepEqual(p.map(u => u.searchParams.get('p')), Array(3).fill(['life-start', 'life-end']).flat());
  for (const u of p) { assert.equal(u.origin + u.pathname, 'https://testcode.goatcounter.com/count'); assert.equal(u.searchParams.get('ns'), 'true'); assert.deepEqual([...u.searchParams.keys()].sort(), ['e', 'ns', 'p', 'rnd', 't']); assert.ok(!/M%E1%BA%ADt|Trần/.test(u.href)); }
});
test('the cover shows the total in both languages, and a blocked or failing counter never stops the game', async () => {
  C.code = 'testcode'; location.hostname = HOST; UI.S = null; UI.pan = null; UI.k = 0; C.p = 0; delete mem['syll.lives']; await C.load(); assert.equal(C.n, 12480); assert.match(els.app.innerHTML, /12\.480 cuộc đời đã được khai sinh/); UI.k = 1; UI.draw(); assert.match(els.app.innerHTML, /12,480 lives registered/); UI.k = 0;
  C.n = null; get = async () => ({ ok: false }); await C.load(); assert.equal(UI.lives(), ''); get = async () => { throw new Error('offline'); }; await C.load(); assert.equal(UI.lives(), '');
  beacon = () => { throw new Error('blocked'); }; UI.on.rand(); assert.ok(UI.S && UI.S.alive); die(); assert.ok(UI.S.fl.filed);
});
test('a life started here shows on the cover at once, and is not added twice when the public number catches up', async () => {
  C.code = 'testcode'; location.hostname = HOST; beacon = () => true; delete mem['syll.lives']; C.n = null; C.p = 0; let pub = '3'; get = async () => ({ ok: true, json: async () => ({ count: pub }) });
  const cover = () => { UI.on.home(); return +/(\d+) cuộc đời/.exec(els.app.innerHTML)[1]; }, life = () => { UI.on.rand(); die(); UI.on.pick(0); }, reload = async () => { C.n = null; C.p = 0; UI.on.home(); await C.load(); };
  await reload(); assert.equal(cover(), 3); life(); assert.equal(cover(), 4); life(); assert.equal(cover(), 5);
  await reload(); assert.equal(cover(), 5); pub = '5'; await reload(); assert.equal(cover(), 5); pub = '9'; await reload(); assert.equal(cover(), 9);
  delete mem['syll.lives']; C.n = null; C.p = 0; life(); UI.on.home(); await C.load(); assert.equal(cover(), 10);
});
