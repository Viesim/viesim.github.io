/* Ways of meeting somebody: who may use them, the profiles, the odds, and what a fake profile leads to. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create({ seed, prov: 0, q: 4, sex: 'M' }); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = 'done'; S.edu.grade = 0; S.cash = 5e8; S.yr = {}; S.log = [{ a: age, y: S.year, i: [] }]; S.rel.push(SY.person(S, 'friend', { n: 'Vũ Bạn', sex: 'M', age, c: 60 })); return Object.assign(S, o); };
const bad = x => /[{}]|undefined|NaN/.test(Array.isArray(x) ? x.join(' ') : String(x));
test('the app and speed dating are for adults, every way needs a free slot and no partner', () => {
  const S = life(1, 17); assert.ok(SY.dtOff(S, 'app') && SY.dtOff(S, 'ev') && SY.dtOff(S, 'mai')); eq(SY.dtOff(S, 'ban'), null); eq(SY.dtSearch(S, 'app', {}), null);
  const A = life(1, 26); for (const k in SY.DTWAY) eq(SY.dtOff(A, k), null, k); A.yr.n = 99; assert.ok(SY.dtOff(A, 'app')); A.yr.n = 0; SY.meet(A, 'F'); for (const k in SY.DTWAY) assert.ok(SY.dtOff(A, k));
});
test('meeting face to face works once a year and gives a partner of the chosen sex', () => {
  for (const k of ['ban', 'mai', 'lop', 'tu']) { let n = 0; for (let i = 1; i <= 60; i++) { const S = life(i, 28), r = SY.dtMeet(S, k, i % 2 ? 'F' : 'M'); assert.ok(r && !bad(r.t)); assert.ok(SY.dtOff(S, k)); const p = SY.G(S).partner; eq(!!p, r.ok); if (p) { n++; eq(p.sex, i % 2 ? 'F' : 'M'); } } assert.ok(n > 15 && n < 58, k + ' ' + n); }
});
test('profiles follow the filters, are adults, and the paid plan shows more', () => {
  for (let i = 1; i <= 40; i++) { const S = life(i, 30); assert.ok(SY.dtSearch(S, 'app', { sx: 'F', ag: 0, ed: 1, pl: i % 2 })); const d = SY.dtList(S); eq(d.l.length, i % 2 ? 8 : 5); eq(d.left, i % 2 ? 5 : 3); eq(S.cash, 5e8 - (i % 2 ? SY.DTPLUS : 0)); for (const p of d.l) { eq(p.sex, 'F'); assert.ok(p.age >= 18 && p.age < 30); eq(p.lvl, 2); const o = SY.dtOdds(S, p); assert.ok(o > 0 && o < 1); } S.age++; eq(SY.dtList(S), null); }
  const fakes = vf => { let n = 0; for (let i = 1; i <= 150; i++) { const S = life(i, 30); SY.dtSearch(S, 'app', { sx: 'F', pl: 1, vf }); n += SY.dtList(S).l.filter(p => p.x).length; } return n; }; assert.ok(fakes(1) < fakes(0) * 0.6);
  const E = life(3, 30); SY.dtSearch(E, 'ev', { sx: 'F' }); assert.ok(SY.dtList(E).l.every(p => !p.x)); eq(E.cash, 5e8 - SY.DTTICKET);
});
test('a yes makes that very person your partner; fakes lead to their own stories and never to a partner by themselves', () => {
  const seen = {}; let real = 0;
  for (let i = 1; i <= 250; i++) { const S = life(i, 30); SY.dtSearch(S, 'app', { sx: 'F', pl: 1 }); const j = i % 8, p = SY.dtList(S).l[j], r = SY.dtLike(S, j); assert.ok(r && !bad(r.t)); const q = SY.G(S).partner;
    if (!r.ok) { assert.ok(!q); continue; } if (S.q.length) { seen[S.q[0].id] = (seen[S.q[0].id] || 0) + 1; assert.ok(!q); } else if (!p.x) { real++; eq(q.n, p.n); eq(q.age, p.age); assert.ok(q.c >= 20); assert.doesNotThrow(() => JSON.stringify(S)); } }
  assert.ok(real > 30 && seen.hh_dautu && seen.hh_vochong && seen.hh_anh, JSON.stringify([real, seen]));
});
test('every dating story runs with every choice, and sending money loses it', () => {
  const mk = id => { const S = life(5, 30); SY.dtSearch(S, 'app', { sx: 'F' }); SY.enqueue(S, id, { n: 'Hoa', v: 1e8, i: 0 }); return S; };
  for (const id of ['hh_dautu', 'hh_them', 'hh_vochong', 'hh_anh']) for (let c = 0; c < 3; c++) { const S = mk(id), v = SY.view(S); assert.ok(!bad(v.title) && !bad(v.text)); if (c >= v.choices.length) continue; const r = SY.choose(S, c); assert.ok(r && !bad(r.text), id + c); }
  const S = mk('hh_dautu'); SY.choose(S, 2); eq(S.cash, 4e8); eq(S.q[0].id, 'hh_them'); SY.choose(S, 1); eq(S.cash, 2e8);
  const A = mk('hh_anh'); SY.choose(A, 0); assert.ok(SY.G(A).partner);
});
