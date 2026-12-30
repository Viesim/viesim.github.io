/* Old age: where to live, what it costs, and giving property to a child. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const next = S => { S.yr = {}; S.age++; S.year++; S.q = []; S.log = [{ a: S.age, y: S.year, i: [] }]; };
const texts = S => S.log.flatMap(y => y.i.map(x => x.t[1])).join(' | ');

const withKid = (seed, age, c) => { const S = life(seed, age), g = SY.G(S); g.newRel('child', { sex: 'M', age: age - 28, c, n: 'Nguyễn Văn Nam' }); return S; }, kid = S => S.rel.find(r => r.role === 'child');
test('care homes cost what the panel says and replace rent', () => {
  const S = life(1, 72); assert.ok(SY.eldSet(S, 'vien', 1)); const c = SY.costs(S); assert.equal(c.care, SY.CARE[1].v * 12); assert.equal(c.rent, 0); assert.equal(SY.eldSet(S, 'vien', 2), null, 'one move a year');
});
test('a close child takes you in, a distant one does not', () => {
  const A = withKid(2, 74, 85); SY.eldSet(A, 'con', kid(A).id); assert.equal(A.eld.k, 'con'); const B = withKid(2, 74, 20); SY.eldSet(B, 'con', kid(B).id); assert.ok(!B.eld);
});
test('property given away leaves your assets and is remembered', () => {
  const S = withKid(3, 70, 70); S.assets.push({ k: 'home', id: 'ngo@0', u: 1, n: ['Nhà trong ngõ', 'Alley house'], v: 5e9, c: 5e9, y: 5, p: 0, z: 0 }); const w = SY.netWorth(S); assert.ok(SY.giveProp(S, 0, kid(S).id, 1)); assert.equal(S.assets.length, 0); assert.equal(S.gave[0].keep, 1); assert.ok(Math.abs(w - SY.netWorth(S) - 5e9) < 1);
  const Y = withKid(3, 40, 70); Y.assets.push({ k: 'home', id: 'ngo@0', u: 1, n: ['Nhà', 'House'], v: 5e9, c: 5e9, y: 5, p: 0, z: 0 }); assert.equal(SY.giveProp(Y, 0, kid(Y).id, 1), null, 'too young');
});
test('nobody is left in a home they cannot pay for', () => {
  const S = life(5, 80); SY.eldSet(S, 'vien', 2); S.cash = -1e6; S.inv.dep = 0; for (let i = 0; i < 4; i++) { next(S); S.cash = -1e6; SY.eldYear(S, SY.G(S)); } assert.ok(!S.eld || S.eld.k !== 'vien');
});
