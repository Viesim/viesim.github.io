/* Years that hit everyone: how often, how long, and that jobs, shares, property, shops and farms all move together. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const next = S => { S.yr = {}; S.age++; S.year++; S.q = []; S.log = [{ a: S.age, y: S.year, i: [] }]; };
const texts = S => S.log.flatMap(y => y.i.map(x => x.t[1])).join(' | ');

const inYear = (seed, k, age) => { const S = life(seed, age || 35); S.big = { k, y: 0, a: S.age }; return S; };
test('one shared event at a time, about once every 8 to 20 years', () => {
  let n = 0, y = 0; for (let i = 1; i <= 60; i++) { const S = life(i, 18); for (let a = 0; a < 50; a++) { next(S); SY.shockYear(S); y++; } n += Object.values(S.bigs || {}).reduce((a, b) => a + b, 0); } assert.ok(y / n > 8 && y / n < 20, String(y / n));
});
test('no event, no effect', () => { const S = life(1, 30); for (const k of ['z', 'prop', 'raise', 'fp']) assert.equal(SY.shockK(S, k), 0); for (const k of ['lay', 'rev']) assert.equal(SY.shockK(S, k), 1); assert.equal(SY.propIx(S), 1); });
test('a property freeze lowers what you own and what is for sale, then prices recover', () => {
  const S = life(2, 35); S.me.p = 0; const p0 = SY.shop(S).find(x => x.k === 'home' && !x.noxh).v; S.big = { k: 'bds', y: -1, a: 35 }; next(S); SY.shockYear(S); assert.ok(S.pg < 0.9); assert.ok(SY.shop(S).find(x => x.k === 'home' && !x.noxh).v < p0 * 0.9);
  S.assets.push({ k: 'home', id: 'ngo@0', u: 1, n: ['Nhà', 'House'], v: 5e9, c: 5e9, y: 1, p: 0, z: 0 }); let lost = 0; for (let i = 1; i <= 30; i++) { const T = JSON.parse(JSON.stringify(S)); T.rng = T.seed = i; T.assets[0].v = 5e9; T.mk = { stock: 0 }; SY.assetYear(T, { inc: 0 }); if (T.assets[0].v < 5e9) lost++; } assert.ok(lost > 15);
  const Q = life(9, 35); Q.pix = -0.25; for (let i = 0; i < 25; i++) { Q.big = null; Q.bigz = Q.age; next(Q); Q.bigz = Q.age; SY.shockYear(Q); } assert.ok(Math.abs(Q.pix || 0) < 0.03, 'back to normal');
});
test('an epidemic hurts a noodle shop, helps an online shop', () => {
  const S = inYear(3, 'dich'), i = id => SY.BIZ.findIndex(b => b.id === id); assert.ok(SY.shockBiz(S, { k: 'hkd', i: i('pho') }) < 0.6); assert.ok(SY.shockBiz(S, { k: 'hkd', i: i('online') }) > 1);
});
test('a hard year means more layoffs, a boom means fewer', () => { assert.ok(SY.shockK(inYear(1, 'suy'), 'lay') > 2); assert.ok(SY.shockK(inYear(1, 'len'), 'lay') < 1); });
test('every event has its story, with an unwise way out that costs', () => {
  for (const k in SY.SHOCK) { const S = inYear(4, k), e = SY.EV[SY.SHOCK[k].ev]; S.cash = 1e9; assert.ok(e); S.q = [{ id: SY.SHOCK[k].ev, p: e.p ? e.p(S, SY.G(S)) : {} }]; const v = SY.view(S); assert.ok(v && v.choices.length >= 2, k); assert.ok(e.c.some(c => c.x), k); SY.choose(S, 0); assert.ok(S.alive); }
});
test('children and prisoners read about it instead of deciding', () => {
  for (let i = 1; i <= 400; i++) { const S = life(i, 10); S.edu.lv = 'pri'; next(S); SY.shockYear(S); if (S.big) { assert.equal(S.q.length, 0); assert.ok(texts(S).length > 10); return; } } assert.fail('no event in 400 childhoods');
});
