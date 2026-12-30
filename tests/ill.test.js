/* Serious illness: who pays, screening, recovery, and that ordinary lives do not end too early. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const next = S => { S.yr = {}; S.age++; S.year++; S.q = []; S.log = [{ a: S.age, y: S.year, i: [] }]; };
const texts = S => S.log.flatMap(y => y.i.map(x => x.t[1])).join(' | ');

test('insurance pays its share and never more than the bill', () => {
  for (const id of Object.keys(SY.ILL)) for (const tx of Object.keys(SY.TX)) for (const f of [0, 1]) { const S = life(1, 50); S.fl.bhyt = f; const x = SY.illAdd(S, id, { k: 1, st: 2 }), c = SY.illCost(S, x, tx); assert.ok(c.me >= 0 && c.hi >= 0 && Math.abs(c.all - c.hi - c.pv - c.me) < 1, id + tx); if (!f) assert.equal(c.hi, 0, 'no card, no cover'); }
  const S = life(1, 50); S.fl.bhyt = 1; const x = SY.illAdd(S, 'k', { k: 1, st: 3 }), c = SY.illCost(S, x, 'cong'); assert.ok(c.hi / c.all > 0.15 && c.hi / c.all < 0.6, 'cancer cover is partial');
});
test('private insurance does not cover an illness that came first', () => {
  const S = life(2, 45), x = SY.illAdd(S, 'tim', { k: 1, st: 2, on: 44 }); S.fl.pvhi = 45; assert.equal(SY.illCost(S, x, 'cong').pv, 0); x.on = 46; assert.ok(SY.illCost(S, x, 'cong').pv > 0);
});
test('screening finds early cancer far more often than a normal check', () => {
  let a = 0, b = 0; for (let i = 1; i <= 150; i++) for (const deep of [0, 1]) { const S = life(i, 50); SY.illAdd(S, 'k', { st: 1 }); const n = SY.illCheck(S, deep).length; if (deep) b += n; else a += n; } assert.ok(b > 110 && a < b / 2, a + ' ' + b);
});
test('early treatment saves more people than none or herbal cures', () => {
  const live = tx => { let n = 0; for (let i = 1; i <= 120; i++) { const S = life(i * 3, 50); S.cash = 1e11; const x = SY.illAdd(S, 'k', { k: 1, st: 1, tx }); for (let y = 0; y < 6 && S.alive; y++) { next(S); SY.illYear(S, SY.G(S)); S.q = []; if (S.alive) SY.illDeath(S); } if (S.alive) n++; } return n; };
  const real = live('cong'), none = live(''), nam = live('nam'); assert.ok(real > none + 25 && real > nam + 25, [real, none, nam].join());
});
test('an old save with the chronic flag becomes high blood pressure', () => {
  const S = life(4, 60); delete S.ill; S.fl.chronic = 55; S.fl.treat = 1; SY.illMend(S); assert.equal(S.ill[0].id, 'ha'); assert.equal(S.ill[0].tx, 'cong'); assert.equal(S.fl.chronic, undefined);
});
