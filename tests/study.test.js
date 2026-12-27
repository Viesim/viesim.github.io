/* Private universities with interviews, scholarships, the STEM scholarship and graduate study. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), D = SY.D;
const uni = id => D.uni.findIndex(u => u.id === id), maj = (u, f) => D.uni[u].maj.findIndex(m => m.f === f);
const teen = (seed, o) => { const S = SY.create({ seed }); S.age = 18; S.year += 18; S.q = [{ id: 'm_nguyenvong', p: {} }]; S.edu.lv = 'done'; S.st.iq = 92; S.edu.exam = { hb: 9.5, sc: { toan: 9.5, van: 8, ly: 9, anh: 9 }, subs: ['toan', 'van', 'ly', 'anh'], grad: 9, pass: true, y: S.year }; Object.assign(S.fl, { ielts: 7.5, sat: 1500, act: 4 }, o); return S; };
const talk = (S, j) => { while (S.q[0] && S.q[0].id === 'm_phongvan') { SY.view(S); const p = S.q[0].p; SY.choose(S, p.o[p.i].indexOf(j)); } };
const student = (id, f, o) => { const S = teen(5), u = uni(id), m = maj(u, f); S.q = []; S.edu.lv = 'uni'; S.edu.uni = Object.assign({ u, m, y: 0, len: 4, gs: [], sch: 0, free: false, stip: 0, pt: 0 }, o); return S; };

test('the four schools admit by application only, and their minimums hold', () => {
  for (const id of ['VIN', 'FUV', 'RMU', 'BUV']) {
    const S = teen(1), u = uni(id); assert.ok(u >= 0, id); assert.equal(SY.chanceOf(S, D.uni[u], D.uni[u].maj[0]).how, 'apply');
    SY.doWishes(S, [{ u, m: 0 }]); assert.ok(!S.edu.uni, id + ' cannot be entered without applying');
  }
  const S = teen(1, { ielts: 5 }); for (const id of ['VIN', 'RMU', 'BUV']) assert.equal(SY.applyHol(S, uni(id), 0), false, id);
  assert.equal(SY.applyHol(S, uni('FUV'), 0), true);
});
test('strong files and good interviews earn more; every award is a real tier; the interview comes before the wishes', () => {
  const sum = {}, tiers = id => [D.hol[id].base, ...D.hol[id].tiers.map(t => t[0])];
  for (const [k, o, j] of [['weak', { sat: 0, act: 0, ielts: 6.5 }, 1], ['strong', {}, 0], ['olympiad', { hsg: { s: 'toan', g: 1 } }, 0]]) { sum[k] = 0; for (let s = 1; s <= 30; s++) for (const id of ['VIN', 'FUV', 'RMU', 'BUV']) {
    const S = teen(s, o); assert.ok(SY.applyHol(S, uni(id), 0)); assert.equal(S.q[0].id, 'm_phongvan'); assert.equal(SY.applyHol(S, uni(id), 0), false); talk(S, j); assert.equal(S.q[0].id, 'm_nguyenvong');
    const a = SY.holApp(S, D.uni[uni(id)]); if (a.ok) { assert.ok(tiers(id).includes(a.sch), id + a.sch); sum[k] += a.sch; } else assert.equal(a.sch, 0);
    if (a.ok) { SY.doWishes(S, [{ u: uni(id), m: 0 }]); assert.equal(S.edu.uni.sch, a.sch); assert.equal(D.uni[S.edu.uni.u].id, id); }
  } }
  assert.ok(sum.strong > sum.weak * 1.5 && sum.olympiad > sum.strong, JSON.stringify(sum));
});
test('VinUni students pay 65% of the list price, and a lost scholarship falls back to that', () => {
  const S = student('VIN', 'it', { sch: 1, gs: [2.4] }), u = S.edu.uni; assert.equal(SY.tuit(D.uni[u.u].maj[u.m]), 815850000);
  SY.holYear(S, SY.G(S)); assert.equal(u.sch, 0.35); delete u.sch; assert.equal(SY.schOf(u), 0.35);
  const R = student('RMU', 'it', { sch: 0.5, gs: [3] }); SY.holYear(R, SY.G(R)); assert.equal(R.edu.uni.sch, 0.5);
});
test('merit scholarship: top marks earn 1.5 times tuition, never at military schools or the four private ones', () => {
  const S = student('BKA', 'it'); assert.equal(SY.merit(S, 3.7), 1.5); assert.equal(SY.merit(S, 3.45), 1.2); assert.equal(SY.merit(S, 3.1), 0); assert.equal(SY.merit(student('VIN', 'it'), 3.9), 0);
  let got = 0; for (let s = 1; s <= 40; s++) { const T = student('BKA', 'it'); T.r = s * 999; T.st.iq = 99; T.eff = 2; const c = T.cash; SY.uniYear(T, SY.G(T)); if (T.edu.uni.mer) { got++; assert.ok(T.cash > c); } } assert.ok(got > 5, 'merit ' + got);
});
test('STEM scholarship: right majors, right subjects, right score, right money', () => {
  assert.deepEqual([D.stem.dh, D.stem.ths, D.stem.ts], [[3.7e6, 4.2e6], [5.5e6, 6.3e6], [7.4e6, 8.4e6]]);
  const S = teen(3), u = D.uni[uni('BKA')], it = u.maj.find(m => m.f === 'it'), biz = u.maj.find(m => m.f === 'business'); assert.ok(SY.stemOk(S, it)); assert.ok(!SY.stemOk(S, biz));
  S.edu.exam.sc.toan = 5; assert.ok(!SY.stemOk(S, it)); S.fl.hsg = { s: 'toan', g: 3 }; assert.ok(SY.stemOk(S, it));
  const V = teen(3); V.edu.exam.sc = { toan: 10, van: 10, su: 10, ly: 10 }; assert.ok(!SY.stemOk(V, it), 'needs two qualifying electives');
  assert.equal(SY.stemYear({ stem: 3.7e6, y: 1, gs: [3] }), 37e6); assert.equal(SY.stemYear({ stem: 3.7e6, y: 1, gs: [2.2] }), 0);
  for (const x of D.uni) for (const m of x.maj) if (m.st) { assert.ok(D.stem.cut[m.st], m.vi); assert.ok(['it', 'electronics', 'engineering', 'science', 'construction'].includes(m.f), m.vi); }
});
test('dropping out means paying the STEM money back', () => {
  const S = student('BKA', 'it', { stem: 3.7e6, stemGot: 74e6, y: 2 }); S.cash = 10e6; S.loans = []; SY.stemBack(S); assert.equal(S.cash, 0); assert.equal(S.loans[0].bal, 64e6); SY.stemBack(S); assert.equal(S.loans.length, 1);
});
test('graduate study: three routes, no tuition on a full stipend, no job while full time', () => {
  const mk = (iq, gpa) => { const S = teen(7); S.age = 23; S.q = []; S.st.iq = iq; const u = uni('BKA'), m = maj(u, 'it'); S.edu.deg = [{ lv: 'dh', f: 'it', u, m, gpa, pr: 0.8 }]; S.fl.nckh = gpa > 3 ? 1 : 0; S.q = [{ id: 'm_sauhoc', p: { lv: 'ths' } }]; return S; };
  let S = mk(80, 3.4), v = SY.view(S); assert.equal(v.choices.length, 4); SY.choose(S, 1); assert.equal(S.edu.pg.st, 5.5e6); assert.equal(SY.canWork(S), false);
  S.cash = 0; SY.pgYear(S, SY.G(S)); assert.ok(S.cash > 0 && S.loans.every(l => l.k !== 'cons') || S.cash === 5.5e6 * 12 - 40e6);
  S = mk(80, 3.4); SY.view(S); SY.choose(S, 0); assert.ok(!S.edu.pg.st && SY.canWork(S));
  let hi = 0, lo = 0; for (let i = 1; i <= 40; i++) for (const [iq, g, w] of [[95, 3.8, 1], [68, 2.7, 0]]) { const T = mk(iq, g); T.r = i * 7331; SY.view(T); SY.choose(T, 2); talk(T, 0); if (T.edu.pg) { assert.deepEqual([T.edu.pg.t, T.edu.pg.st], [0, 20e6]); const c = T.cash; SY.pgYear(T, SY.G(T)); assert.equal(T.cash - c, 240e6); w ? hi++ : lo++; } }
  assert.ok(hi > 30 && lo === 0, hi + ' ' + lo);
});
test('interview questions: three answers each, one best, both languages', () => {
  for (const q of [...SY.ASK, ...SY.LAB]) { assert.equal(q.length, 4); assert.equal(q.slice(1).filter(a => a[1] === 1).length, 1); for (const s of [q[0], ...q.slice(1).map(a => a[0])]) { assert.equal(s.length, 2); s.forEach(x => assert.ok(x && !/[\u2014\u2013]/.test(x))); } }
});
test('STEM money goes into the student\'s own cash with a diary line every year, for rich and poor families alike', () => {
  const run = (off, inc, q) => { const S = student('BKA', 'it', off ? {} : { stem: 3.7e6 }); S.fam.inc = inc; S.fam.q = q; S.cash = 0; S.loans = []; S.edu.uni.loan = 'stem'; const n = S.log[S.log.length - 1].i.length; SY.uniYear(S, SY.G(S)); return { v: S.cash - S.loans.reduce((a, l) => a + l.bal, 0), l: JSON.stringify(S.log[S.log.length - 1].i.slice(n)), S }; };
  for (const [inc, q] of [[5e6, 1], [30e6, 3], [90e6, 5], [400e6, 7]]) { const a = run(0, inc, q), b = run(1, inc, q); assert.equal(a.v - b.v, 37e6, 'family class ' + q); assert.equal(a.S.edu.uni.stemGot, 37e6); assert.ok(/Học bổng STEM năm 1/.test(a.l) && /STEM scholarship for year 1/.test(a.l)); assert.ok(!/STEM/.test(b.l)); }
  const P = student('BKA', 'it', { stem: 3.7e6, y: 1, gs: [2.1] }); SY.uniYear(P, SY.G(P)); assert.ok(!P.edu.uni.stemGot, 'paused below a 2.5 GPA');
});
test('every major says why it does or does not qualify, and the reason agrees with the award', () => {
  const pair = t => Array.isArray(t) && t.length === 2 && t.every(s => s && !/\{\w+\}|undefined|NaN/.test(s)), kinds = new Set();
  const M1 = teen(3), M2 = teen(3), M3 = teen(3, { hsg: { s: 'toan', g: 2 } }), M4 = teen(3), M5 = teen(3);
  Object.assign(M2.edu.exam, { sc: { toan: 9.5, van: 7, tin: 9.5, anh: 9.5 } }); Object.assign(M4.edu.exam, { sc: { toan: 7, van: 7, ly: 7.5, anh: 8.2 } }); M5.edu.exam = null;
  for (const S of [M1, M2, M3, M4, M5]) for (const u of D.uni) for (const m of u.maj) { const w = SY.stemWhy(S, u, m); assert.ok(pair(w.t), u.id + m.vi); kinds.add(w.k); if (u.ty !== 'armed') assert.equal(w.ok, SY.stemOk(S, m)); else assert.ok(!w.ok); }
  assert.deepEqual([...kinds].sort(), ['armed', 'cut', 'exam', 'grp', 'hsg', 'sub']);
  const U = D.uni[uni('BKA')], it = U.maj.find(m => m.f === 'it'), w = SY.stemWhy(M4, U, it); assert.ok(/22,7 /.test(w.t[0]) || /22,70/.test(w.t[0]), w.t[0]); assert.ok(/short by 1\.15/.test(w.t[1]), w.t[1]); assert.ok(/Tin học/.test(SY.stemWhy(M2, U, it).t[0]));
  for (const [S, ok] of [[M1, true], [M2, false]]) { S.q = []; SY.enrol(S, uni('BKA'), U.maj.indexOf(it)); assert.equal(!!S.edu.uni.stem, ok); assert.equal(SY.stemNow(S).ok, ok); assert.ok(JSON.stringify(S.log[S.log.length - 1]).includes(ok ? 'You get the STEM scholarship' : 'You do not get the STEM scholarship')); }
  delete M1.edu.uni.stem; assert.equal(SY.stemNow(M1).k, 'late');
});
