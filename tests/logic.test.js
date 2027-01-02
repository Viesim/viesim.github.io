/* Bugs found by the full check of the rules on 31 December 2026: each test is one that must not come back. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const T = 1e6, X = ['A', 'A'];
const mk = (age, o, seed) => { const S = SY.create({ seed: seed || 5, prov: 0, q: 3, sex: (o || {}).sex || 'M' }); S.age = age; S.year += age; S.q = []; S.yr = {}; S.fl.moved = 1; S.edu.lv = 'done'; S.edu.grade = 0; S.cash = 5e8; S.rel.forEach(r => { r.age = Math.min(r.age + age, 64); r.c = 80; }); S.log = [{ a: age, y: S.year, i: [] }]; return Object.assign(S, o); };
const next = S => { S.age++; S.year++; S.yr = {}; S.q = []; S.log.push({ a: S.age, y: S.year, i: [] }); }, said = (S, re) => S.log.some(y => y.i.some(i => re.test(i.t[1])));
const priv = S => { const o = SY.D.occ.findIndex(x => x.pay && x.ed === 'university' && !x.gig); S.job = { k: 'private', o, e: 0, lv: 1, gross: 15 * T, y: 3, perf: 60, prov: 0, bon: 1 }; S.hist.push({ k: 'private', o, e: 0, a: S.age - 3, z: null }); return S; };
const unit = (S, u) => { S.job = { k: 'unit', u, hang: 3, bac: 3, by: 0, vk: 0, y: 3, perf: 60, rate: [3, 3], prov: 0, hs: 1, n: X }; S.hist.push({ k: 'unit', u, a: S.age - 3, z: null }); return S; };
const wife = (S, o) => { const r = SY.meet(S, S.me.sex === 'M' ? 'F' : 'M', Object.assign({ age: S.age, c: 80 }, o)); r.role = 'spouse'; r.reg = true; r.net = 0; r.gross = 0; return r; };
const kid = (S, age, co) => { const r = SY.G(S).newRel('child', { n: 'An Bình', age, sex: 'F', co }); r.co = co; return r; }, run = S => { S.sin = { l: [{ k: 'steal', v: 9 * T, g: 9 * T, a: S.age }], run: S.age, k: ['steal'] }; return S; };

test('unemployment benefit waits: a new job in the same year means none, and the months stay banked', () => {
  const S = priv(mk(35)); S.si.un = 40; S.si.unBase = 15 * T; const c = S.cash; SY.leaveJob(S, 'laid'); eq(S.cash, c); assert.ok(S.dole.d.total > 0); const A = JSON.parse(JSON.stringify(S)); next(S); SY.workYear(S); eq(S.cash, c + A.dole.d.total); eq(S.si.un, 0); assert.ok(said(S, /in total/));
  priv(A); next(A); SY.workYear(A); assert.ok(!said(A, /months of unemployment benefit/)); assert.ok(A.si.un >= 40); eq(A.dole, null);
});
test('leaving a job closes the job, not the shop', () => { const S = priv(mk(35)); S.hist.push({ k: 'hkd', a: 34, z: null }); SY.leaveJob(S, 'quit'); eq(S.hist.at(-1).z, null); eq(S.hist.at(-2).z, 35); });
test('discipline bites in the year it is given', () => { const S = unit(mk(35), 'gv_th'); S.job.by = 2; S.job.disc = 1; next(S); const b = S.job.bac; SY.stateYear(S, SY.G(S)); eq(S.job.bac, b); eq(S.job.disc, 0); });
test('years in a public hospital count for a private employer', () => { const S = unit(mk(45), 'bs'); S.xp.doctor = 14; next(S); SY.stateYear(S, SY.G(S)); eq(S.top.doctor, 3); });
test('prison ends every course of study, the residency and the retake', () => {
  const S = mk(27); S.edu.voc = { lv: 'cd', y: 1, len: 3, t: 0, f: 'it', n: X, sn: X }; S.edu.lv = 'voc'; S.fl.retake = 1; S.doc = { nt: { y: 1, sp: 'noi' }, h: 0 }; S.fl.pracNow = 1; SY.jail(S, 1, X); eq(S.edu.voc, null); eq(S.fl.retake, undefined); assert.ok(!SY.inResidency(S)); eq(S.fl.pracNow, 0);
  const R = mk(20); R.edu.exam = { pass: 1, sc: {}, subs: [] }; R.fl.retake = 1; R.jail = { left: 3, tot: 3 }; SY.milestones(R); assert.ok(!R.q.some(q => /m_dangky|m_ketqua|exam/.test(q.id)) && R.fl.retake === 1);
});
test('a pension is paid abroad and in prison', () => { for (const o of [{ jail: { left: 5, tot: 5 } }, { abroad: { c: 'jp', left: 3, y: 0, dep: 0 } }]) { const S = mk(62, Object.assign({ ret: { pen: 9 * T } }, o)); next(S); SY.workYear(S); eq(S.tot.pens, 108 * T); } });
test('the five-year graduate allowance is given once in a lifetime', () => {
  const S = mk(23); S.edu.deg.push({ lv: 'dh', f: 'it', gpa: 3.8, a: 22 }); S.fl.nckhq = 1; const old = SY.awTalent; SY.awTalent = () => true; try { const b = { lv: 'x', n: X, prov: 0 }; SY.joinCivil(S, b, {}); eq(S.job.tal, 5); S.age = 26; SY.joinCivil(S, b, {}); eq(S.job.tal, 2); S.age = 29; SY.joinCivil(S, b, {}); eq(S.job.tal, 0); } finally { SY.awTalent = old; }
});
test('labour abroad: no rent or meals charged at home, and you come back to where you lived', () => {
  const S = mk(25); S.me.p = 5; S.fl.moved = 1; SY.goAbroad(S, 'jp'); eq(SY.costs(S).live, 0); eq(SY.costs(S).rent, 0); S.abroad.left = 1; next(S); SY.workYear(S); eq(S.q.filter(q => q.id === 'xk_het').length, 1); S.q = S.q.filter(q => q.id === 'xk_het'); SY.choose(S, 0); eq(S.abroad, null); eq(S.me.p, 5); eq(SY.costs(S).live, 0); next(S); assert.ok(SY.costs(S).live > 0);
});
test('the visa is settled before a lay-off, and a divorce ends the family visa costs', () => {
  const S = mk(66); S.abroad = { st: 2, sc: 0, ct: 'jp', lv: 'dh', f: 'it', y: 5, len: 4, gs: [], left: 1, wy: 2, o: 0, j: 0, g: 6e8, g0: 6e8, sty: 1, v: 'work', fam: 1, h: 0 }; next(S); SY.osWorkYear(S, SY.G(S)); eq(S.q[0].id, 'os_hetvisa'); eq(S.abroad.fam, undefined);
});
test('someone on the run cannot study, travel, leave the country or stand for election', () => {
  const S = run(mk(30)); S.edu.exam = { pass: 1 }; eq(SY.osLevels(S).length, 0); eq(SY.abroadList(S).length, 0); const o = SY.acts(S).filter(a => !a.off && !['theft', 'drug'].includes(a.cat)).map(a => a.id); assert.ok(o.includes('x_tuthu')); for (const id of ['dulich', 'nhapngu', 'tuungcu', 'thilai', 'thacsi', 'gym']) assert.ok(!o.includes(id), id);
  const A = mk(20); A.edu.uni = { u: 0, m: 0, y: 1, len: 4, gs: [3] }; A.edu.lv = 'uni'; A.dep = { a: 20 }; SY.sin(A, 'steal', 9 * T); SY.runAway(A, ['steal']); eq(A.edu.uni, null); eq(A.dep, null);
});
test('debt does not vanish because there is no money', () => {
  const S = mk(45); S.rel = []; S.cash = 0; SY.borrow(S, 'biz', 600 * T, 10); const owe = () => S.loans.reduce((s, l) => s + l.bal, 0); for (let i = 0; i < 12; i++) { S.q = []; S.st.hp = 90; SY.ageUp(S); if (!S.alive) break; } assert.ok(owe() >= 600 * T * 0.95, 'owes ' + owe()); assert.ok(owe() < 900 * T); assert.ok(said(S, /stays on the books/)); assert.ok(S.cash >= 0);
  const R = mk(45); R.cash = 2e9; R.rel = []; SY.borrow(R, 'biz', 100 * T, 3); for (let i = 0; i < 3; i++) { R.q = []; R.st.hp = 90; SY.ageUp(R); } assert.ok(!R.loans.some(l => l.k === 'biz'));
});
test('a divorce splits the business too, but not an inherited one', () => {
  const S = mk(40); S.cash = 1e10; const b = SY.openBiz(S, 'cty', 0, { cap: 8e9 }); wife(S); S.cash = 1e9; S.inv.dep = 0; const v = b.val, w0 = SY.netWorth(S); SY.divorce(S, 'me'); const w1 = SY.netWorth(S); assert.ok(Math.abs(w1 / (w0 / 2) - 1) < 0.02, w0 + ' -> ' + w1); assert.ok(b.own < 1 && b.own >= 0.2 && b.val < v);
  const H = mk(40); H.cash = 1e10; const h = SY.openBiz(H, 'cty', 0, { cap: 8e9 }); h.hr = 1; wife(H); H.cash = 1e9; const x = h.val; SY.divorce(H, 'me'); eq(h.val, x); eq(h.own, 1); eq(H.loans.length, 0); eq(H.cash, 5e8);
});
test('child support covers the children of that marriage only, at half the minimum wage', () => {
  const S = mk(40), a = wife(S), c1 = kid(S, 8, a.id); SY.divorce(S, 'me'); const b = wife(S), c2 = kid(S, 1, b.id); assert.ok(SY.supKid(S, c1) && !SY.supKid(S, c2)); const c = S.cash; S.yr = {}; SY.familyYear(S); eq(c - S.cash, Math.round(SY.LAW.minWage[SY.prov(S).zone - 1] * 6)); a.alive = false; assert.ok(!SY.supKid(S, c1));
});
test('no births from 50, none from a wife who died, and no brother from a dead father', () => {
  let n = 0; for (let i = 1; i <= 60; i++) { const S = mk(52, { sex: 'F' }, i); wife(S, { sex: 'M' }); S.fl.trying = 1; for (let k = 0; k < 3; k++) { next(S); SY.familyYear(S); } n += S.fl.preg || 0; eq(S.fl.trying, 0); } eq(n, 0);
  const D = SY.create({ seed: 3 }); D.age = 7; D.rel.find(r => r.role === 'father').alive = false; for (let i = 0; i < 300; i++) SY.maybeSibling(D); assert.ok(!D.rel.some(r => r.role === 'sib' && r.age === 0));
});
test('savings of a child earn interest and a home keeps its price moving', () => { const S = SY.create({ seed: 4 }); S.age = 9; SY.marketYear(S); S.inv.dep = 1e9; S.assets.push({ k: 'home', id: 'x', n: X, v: 2e9, c: 2e9, y: 0, p: 0, z: 0 }); SY.pocket(S); assert.ok(S.inv.dep > 1e9 && S.assets[0].v !== 2e9 && S.assets[0].y === 1); });
test('time away: what cannot be done from prison, the barracks or abroad is closed', () => {
  const off = (S, r) => SY.relActs(S, r).filter(a => a.off).map(a => a.id); for (const o of [{ jail: { left: 3, tot: 3 } }, { mil: { y: 0 } }, { abroad: { c: 'jp', left: 2, y: 1 } }]) { const S = mk(30, o), w = wife(S), k = kid(S, 8, w.id); assert.ok(off(S, w).includes('trip') && off(S, w).includes('baby')); assert.ok(off(S, k).includes('teach')); S.fl.trying = 1; assert.ok(!off(S, w).includes('baby')); }
});
test('a pupil who serves goes back to school and still sits the exam; conscripts are never taken from class', () => {
  const S = mk(19); S.edu.lv = 'high'; S.edu.grade = 11; S.fl.lag = 2; S.mil = { y: 0 }; next(S); SY.schoolYear(S); eq(S.fl.lag, 3); S.mil = null; let g = 0; while (S.edu.lv === 'high' && !S.edu.exam && !S.q.length && g++ < 5) { next(S); SY.schoolYear(S); } assert.ok(S.q.length || S.edu.exam, 'the exam came'); assert.ok(g <= 3);
  const P = mk(19); P.edu.lv = 'high'; P.edu.grade = 11; assert.ok(!SY.acts(P).some(a => a.id === 'nhapngu')); const U = mk(20); U.edu.uni = { u: 0, m: 0, y: 1, len: 4, gs: [3] }; SY.enqueue(U, 'm_nghiavu'); eq(SY.view(U), null);
});
test('failing the exam does not take away a job you have', () => { const S = priv(mk(25)), j = S.job; SY.enqueue(S, 'm_truotdh', { no: 0 }); const v = SY.view(S), i = v.choices.findIndex(c => /Carry on/.test(c.label[1])); assert.ok(i >= 0 && !v.choices.some(c => /Start working/.test(c.label[1]))); SY.choose(S, i); eq(S.job, j); });
test('a cleared record is not held against you, and events about mum need mum', () => {
  const S = mk(30); S.rel.find(r => r.role === 'mother').alive = false; for (const id of ['n_hanglac', 'ow_ten', 'x_nho']) assert.ok(!SY.paFits(SY.G(S), id)); for (const id in SY.PA) assert.ok(SY.EV[id], id + ' is not an event');
});
test('a manager takes a share of profit, not of money already spent', () => { const S = mk(25); S.star = { sing: { f: 1e5, sk: 50 }, rev: 0, cost: 60 * T, ag: { cut: 0.3 } }; const c = S.cash; SY.starEarn(S, 100 * T, 60 * T, 1); eq(S.cash - c, 88 * T); });
test('the investor round, the withdrawal and the hand-over each happen once a year, even after a change of owner', () => {
  const S = mk(30); S.cash = 2e11; const b = SY.openBiz(S, 'cty', 0, { cap: 1e11 }); for (let y = 0; y < 3; y++) { b.q = 80; next(S); SY.marketYear(S); SY.bizYears(S, SY.G(S)); S.q = []; } let n = 0, h = 0; for (let i = 0; i < 12; i++) { if (SY.doBiz(S, b, 'inv10')) n++; const w = SY.handWho(S)[0]; if (w && SY.handBiz(S, b, w.id)) h++; SY.backBiz(S, b); } eq(n, 1); assert.ok(h <= 1, 'handed over ' + h);
});
test('a software company gets the software rate', () => { const t = SY.CO.find(x => x.id === 'phanmem'); eq(t.sw, 1); });
