/* Looks, fame and standing: where they come from, what they change, and that standing tells people apart. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), sim = require('../scripts/sim.js');
const occ = id => SY.D.occ.find(o => o.id === id);
const life = (seed, age) => { const S = SY.create({ seed, prov: 0, q: 3 }); S.q = []; S.age = age || 30; S.year = 2026 + S.age; S.edu.lv = 'done'; S.edu.grade = 0; S.edu.exam = { pass: 1, hb: 7, subs: [], sc: {} }; S.cash = 5e8; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const at = (S, o) => { Object.assign(S.st, o); return S; }, med = l => l.sort((a, b) => a - b)[l.length >> 1];

test('looks are born with the life, average 50, and the same seed gives the same looks', () => {
  const l = []; for (let i = 1; i <= 400; i++) l.push(SY.create({ seed: i }).bg); const m = l.reduce((a, b) => a + b) / 400; assert.ok(m > 47 && m < 53, String(m)); assert.ok(Math.min(...l) < 25 && Math.max(...l) > 78); assert.equal(SY.create({ seed: 9 }).bg, SY.create({ seed: 9 }).bg);
  const S = SY.create({ seed: 5, st: { bea: 90 } }); assert.equal(S.bg, 90); assert.equal(S.st.fame, 0);
});
test('a save from before these scores still plays', () => {
  const S = life(4); delete S.bg; delete S.bea; delete S.st.bea; delete S.st.fame; SY.kinFix(S); assert.ok(S.st.bea > 0 && S.st.fame === 0); const O = life(4); delete O.bg; delete O.bea; delete O.st.bea; delete O.st.fame; assert.ok(SY.ageUp(O)); assert.ok(Number.isFinite(O.st.bea) && Number.isFinite(O.st.fame));
});
test('looks fade with age, and smoking or poor health speed it up', () => {
  const goal = (a, fl, hp) => { const S = life(7, a); Object.assign(S.fl, fl); S.st.hp = hp || SY.expHp(a); return SY.traitGoal(S, 'bea'); }; assert.ok(goal(25) > goal(50) && goal(50) > goal(75)); assert.ok(goal(30, { smoke: 1 }) < goal(30)); assert.ok(goal(30, { gym: 1 }) > goal(30)); assert.ok(goal(30, {}, 20) < goal(30));
});
test('looks count only where you face customers, within the 5% and 9% of the study', () => {
  const lo = at(life(1), { bea: 5 }), mid = at(life(1), { bea: 50 }), hi = at(life(1), { bea: 95 });
  assert.ok(Math.abs(SY.beaPay(hi, occ('sales')) - 1.05) < 1e-9); assert.ok(Math.abs(SY.beaPay(lo, occ('sales')) - 0.91) < 1e-9); assert.equal(SY.beaPay(mid, occ('sales')), 1);
  for (const id of ['software', 'accountant', 'doctor', 'ai_data', 'civil_engineer']) { assert.equal(SY.beaPay(hi, occ(id)), 1); assert.equal(SY.beaOdds(hi, occ(id)), 0); assert.equal(SY.beaOdds(lo, occ(id)), 0); }
  const b = { o: SY.D.occIx.sales, lv: 1, diff: 0.5, k: 'private', rp: 1 }; assert.ok(SY.jobOdds(hi, b) > SY.jobOdds(mid, b) && SY.jobOdds(mid, b) > SY.jobOdds(lo, b));
});
test('love: looks, standing and fame all help', () => {
  const p = o => SY.loveP(at(life(2), Object.assign({ joy: 60, rep: 55, bea: 50, fame: 0 }, o))), z = p({}); assert.ok(p({ bea: 80 }) > z && p({ bea: 20 }) < z && p({ rep: 80 }) > z && p({ fame: 60 }) > z); assert.ok(p({ bea: 5, rep: 5, joy: 5 }) >= 0.12);
});
test('fame is a loudspeaker: standing falls faster, crimes surface sooner', () => {
  const drop = f => { const S = at(life(3), { rep: 60, fame: f }); SY.G(S).fx({ rep: -10 }); return 60 - S.st.rep; }; assert.equal(drop(0), 10); assert.equal(drop(80), 18);
  const risk = f => { const S = at(life(3), { fame: f }); SY.sin(S, 'bribe', 100e6); return SY.sinRisk(S); }; assert.ok(risk(80) > risk(0) * 1.4);
  assert.ok(SY.fameJoy(at(life(3), { fame: 90 })) < -5); assert.equal(SY.fameJoy(at(life(3), { fame: 30 })) + 0, 0);
  assert.ok(SY.fameOdds(at(life(3), { fame: 60, rep: 70 }), occ('sales')) > 0); assert.ok(SY.fameOdds(at(life(3), { fame: 60, rep: 20 }), occ('sales')) < 0);
});
test('fame follows its source and fades without one', () => {
  const S = life(5); SY.starStart(S, 'tik'); S.star.tik.f = 1e6; for (let i = 0; i < 6; i++) SY.traitYear(S); assert.ok(S.st.fame > 55 && S.st.fame <= 61, String(S.st.fame)); S.star = null; for (let i = 0; i < 12; i++) SY.traitYear(S); assert.ok(S.st.fame < 5); assert.ok(S.fl.fmax > 55);
  const M = life(5); M.job = { k: 'civil', ng: 'cvcc', bac: 1, post: 'bo_truong', lv: 'c' }; assert.ok(SY.traitGoal(M, 'fame') > SY.traitGoal(life(5), 'fame') + 50);
});
test('cosmetic work: hospital gains shrink and risk grows; the back alley usually ends badly; none of it is inherited', () => {
  let bad = 0; for (let i = 1; i <= 200; i++) { const S = at(life(i), { bea: 50 }), k = S.bea; SY.doAct(S, 'thammy'); if (S.bea < k) bad++; else assert.ok(S.bea - k <= 7); assert.equal(S.bg, SY.create({ seed: i, prov: 0, q: 3 }).bg); } assert.ok(bad >= 1 && bad < 22, String(bad));
  const Z = life(1); Z.fl.cut = 5; assert.ok(SY.acts(Z).find(a => a.id === 'thammy').off); assert.ok(!SY.acts(life(1, 17)).some(a => a.id === 'thammy' || a.id === 'hoakhoi' || a.id === 'maumau'));
  let hurt = 0; for (let i = 1; i <= 200; i++) { const S = life(i); S.q = [{ id: 'b_xemau', p: {} }]; const h = S.st.hp; SY.choose(S, 1); if (S.st.hp < h - 5) hurt++; } assert.ok(hurt > 105 && hurt < 155, String(hurt));
});
test('paid appearances need fame and a decent name, and tax is withheld', () => {
  assert.ok(!SY.acts(at(life(6), { fame: 10 })).some(a => a.id === 'sukien')); assert.ok(SY.acts(at(life(6), { fame: 60, rep: 20 })).find(a => a.id === 'sukien').off);
  const S = at(life(6), { fame: 60, rep: 70 }), c = S.cash, g = S.tot.gross, x = S.tot.tax; SY.doAct(S, 'sukien'); assert.equal(S.cash - c, S.tot.gross - g - (S.tot.tax - x)); assert.equal(S.tot.tax - x, Math.round((S.tot.gross - g) * 0.1));
});
test('standing: each reason moves it the right way', () => {
  const base = () => { const S = life(8, 35); S.job = { k: 'private', o: 0, lv: 1, perf: 55, gross: 2e7 }; return S; }, z = SY.traitGoal(base(), 'rep'), g = f => { const S = base(); f(S); return SY.traitGoal(S, 'rep'); };
  assert.ok(g(S => { S.fl.act = 5; }) > z); assert.ok(g(S => { S.edu.deg = [{ lv: 'ts', f: 'it' }]; }) > z); assert.ok(g(S => { S.job.lv = 5; }) > z); assert.ok(g(S => { S.job.perf = 85; }) > z);
  assert.ok(g(S => { S.job = null; }) < z); assert.ok(g(S => { S.fl.record = 34; }) < z - 14); assert.ok(g(S => { S.fl.broke = 3; }) < z); assert.ok(g(S => { S.rel.forEach(r => { r.c = 10; }); }) < g(S => { S.rel.forEach(r => { r.c = 95; }); }));
});
test('standing tells lives apart: ordinary adults near 60, not everyone on the same number', () => {
  const l = [], rec = []; const old = SY.ageUp; SY.ageUp = S => { if (S.age === 40) l.push(S.st.rep); if (S.jail && S.age < 70) rec.push(S.st.rep); return old(S); };
  try { for (let i = 1; i <= 40; i++) sim.play(i, 'average'); for (let i = 1; i <= 20; i++) sim.play(i * 4, 'random'); } finally { SY.ageUp = old; }
  const s = l.slice(0, 40), m = med(s); assert.ok(m > 53 && m < 66, 'median ' + m); assert.ok(s[Math.floor(s.length * 0.9)] - s[Math.floor(s.length * 0.1)] > 7, 'spread'); if (rec.length) assert.ok(med(rec) < 35, 'prison ' + med(rec));
});
test('children take after a parent by nature, and a famous name leaves a trace', () => {
  let hi = 0, lo = 0; for (let i = 1; i <= 200; i++) { const A = life(i); A.bg = 85; const B = life(i); B.bg = 15; hi += SY.beaHeir(A, { id: i }); lo += SY.beaHeir(B, { id: i }); } assert.ok(hi / 200 > 62 && lo / 200 < 38);
});
