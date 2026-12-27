/* Singer and TikToker: who may start, money, tax, fines, full time, and that few people become stars. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age) => { const S = SY.create({ seed, prov: 0 }); S.q = []; S.age = age || 22; S.year = 2026 + S.age; S.edu.lv = 'done'; S.edu.grade = 0; S.edu.exam = { pass: 1, hb: 7, subs: [], sc: {} }; S.cash = 2e8; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const star = (seed, w, f, age) => { const S = life(seed, age); SY.starStart(S, w); S.star[w].f = f; S.star[w].cp = f * 2; return S; };
const next = S => { S.yr = {}; S.age++; S.log = [{ a: S.age, y: 1, i: [] }]; };

test('who may start', () => {
  assert.ok(SY.starStart(life(1), 'sing')); assert.ok(SY.starStart(life(1, 15), 'tik')); assert.equal(SY.starStart(life(1, 14), 'tik'), null);
  const S = life(1); S.job = { k: 'police', r: 1 }; assert.ok(SY.starOff(S)); S.job = { k: 'civil', ng: 'cv', bac: 1 }; assert.ok(SY.starOff(S)); S.job = null; S.jail = { left: 2 }; assert.ok(SY.starOff(S));
  const A = life(1); SY.starStart(A, 'sing'); assert.equal(SY.starStart(A, 'sing'), null, 'once'); assert.ok(SY.starStart(A, 'tik'), 'both at once');
});
test('two moves a year part time, four full time, each once', () => {
  const S = star(3, 'tik', 3e3); assert.equal(SY.starLeft(S), 2); assert.ok(SY.doStar(S, 'tik', 'dang')); assert.equal(SY.doStar(S, 'tik', 'dang'), null); assert.ok(SY.doStar(S, 'tik', 'ban')); assert.equal(SY.starLeft(S), 0); assert.equal(SY.doStar(S, 'tik', 'live'), null);
  assert.ok(SY.starFull(S, 'tik')); assert.equal(SY.starLeft(S), 2); assert.equal(SY.starFt(S), 'tik'); assert.match(SY.nowLine(S)[1], /followers/); assert.equal(SY.histLine(S.hist[S.hist.length - 1])[0][0], 'TikToker');
});
test('fees per night follow the tiers', () => {
  for (const [f, lo, hi] of [[4e4, 5e6, 10e6], [3e5, 30e6, 100e6], [1.2e6, 100e6, 250e6], [4e6, 250e6, 700e6], [8e6, 700e6, 2000e6]]) { const v = SY.starFee(star(2, 'sing', f)); assert.ok(v >= lo && v <= hi, f + ': ' + v); }
  assert.equal(SY.doStar(star(2, 'sing', 1e4), 'sing', 'show'), null, 'no bookings below the D list'); assert.equal(SY.doStar(star(2, 'tik', 500), 'tik', 'ban'), null, 'selling needs 1,000 followers');
});
test('tax starts above one billion of revenue', () => {
  const pay = rev => { const S = star(4, 'tik', 1e5); S.star.rev = rev; const c = S.cash; next(S); SY.starYear(S); return [c - S.cash, S.star.last]; };
  assert.equal(pay(9e8)[0], 0); const [t, l] = pay(2e9); assert.equal(t, 0.05 * 2e9 + 0.02 * 1e9); assert.equal(l.net, 2e9 - t);
});
test('a bad product read from the script costs 80 to 100m plus the pay; checking it first costs nothing', () => {
  let fined = 0; for (let i = 1; i <= 60; i++) for (const k of [0, 1]) {
    const S = star(i, 'tik', 2e5); S.cash = 1e9; S.q = [{ id: 'st_quangcao', p: { n: ['trà', 'tea'], bad: 1, k: 5, v: 40e6, m: SY.M(40e6) } }]; const v = SY.view(S); assert.match(v.law[0], /87\/2026/); const r = SY.choose(S, k);
    if (k === 0) assert.equal(S.star.bad, 0); else if (S.star.bad) { fined++; const lost = 1e9 - S.cash; assert.ok(lost >= 80e6 && lost <= 100e6, String(lost)); assert.match(r.text[0], /bị phạt/); } }
  assert.ok(fined > 30 && fined < 55, String(fined));
});
test('taking a job ends full time, and old saves without a star still age', () => {
  const S = star(5, 'sing', 5e4); SY.starFull(S, 'sing'); const h = S.star.h; SY.takeJob(S, SY.makeBoard(S)[0]); assert.equal(SY.starFt(S), ''); next(S); SY.starYear(S); assert.equal(S.star.ft, ''); assert.notEqual(S.hist[h].z, null);
  const O = life(6); delete O.star; delete O.fl.os; assert.ok(SY.ageUp(O));
});
test('most people never live on it', () => {
  let big = 0, small = 0; for (let i = 1; i <= 120; i++) { const S = life(i, 20); SY.starStart(S, 'tik'); SY.starFull(S, 'tik'); for (let y = 0; y < 10; y++) { S.cash = Math.max(S.cash, 1e8); for (const id of S.star.tik.f < 1e4 ? ['dang', 'chat', 'ban'] : ['ban', 'dang', 'chat']) { SY.doStar(S, 'tik', id); S.q = []; } next(S); SY.starYear(S); } if (S.star.tik.f > 1e6) big++; if (S.star.tik.f < 2e5) small++; }
  assert.ok(big < 14, 'stars ' + big); assert.ok(small > 60, 'small ' + small);
});
test('sinking deterrents: betting links lose the channel', () => {
  const S = star(8, 'tik', 1e5); S.q = [{ id: 'st_cobac', p: { m: SY.M(1e8) } }]; const c = S.cash; SY.choose(S, 1); assert.ok(S.star.tik.f <= 3e4); assert.equal(S.cash, c, 'the money goes back'); assert.ok(S.star.sc >= 50);
});
