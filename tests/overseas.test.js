/* Studying abroad, coming home, and what a school's rank does to jobs in Vietnam. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const at = re => SY.OSU.findIndex(s => re.test(s.n[1])), MIT = at(/^MIT/), MEL = at(/Melbourne/), SNU = at(/Seoul National/), STATE = at(/state public/);
const pupil = (seed, q, iq) => { const S = SY.create({ seed, q: q || 7, prov: 0 }); S.q = []; S.age = 17; S.year = 2043; S.edu.lv = 'high'; S.edu.grade = 12; S.edu.hb = [9.2, 9.3, 9.4]; S.st.iq = iq || 88; S.fl.ielts = 8; S.fl.sat = 1500; S.yr = {}; S.log = [{ a: 17, y: 2043, i: [] }]; return S; };
const passed = S => { S.age = 18; S.edu.lv = 'done12'; S.edu.grade = 0; S.edu.exam = { pass: 1, hb: 9.3, subs: ['anh', 'ly'], sc: { toan: 9, van: 8, anh: 9, ly: 9 }, grad: 9 }; S.yr = {}; return S; };
const grad = (pr, os, lv) => { const S = SY.create({ seed: 4, prov: 0 }); S.q = []; S.age = 23; S.edu.lv = 'done'; S.edu.grade = 0; S.edu.exam = { pass: 1, hb: 8, subs: [], sc: {} }; S.st.iq = 70; S.yr = {}; S.log = [{ a: 23, y: 2049, i: [] }]; const d = { lv: lv || 'dh', f: 'business', gpa: 3, a: 23, pr, n: ['Kinh doanh', 'Business'], sn: ['Trường', 'School'] }; if (os !== undefined) d.os = os; S.edu.deg = [d]; return S; };

test('every school is complete, ranked ones carry their QS place', () => {
  for (const s of SY.OSU) { assert.ok(s.n[0] && s.n[1]); assert.ok(SY.OSC[s.c]); assert.ok(s.t > 0 && s.b >= 1 && s.b <= 4); if (s.r) assert.equal(s.b, s.r <= 20 ? 1 : 2); }
  assert.equal(SY.OSU[MIT].r, 1); assert.equal(SY.OSU[MEL].r, 22); for (const f of SY.OSF) assert.ok(SY.FIELD[f], f);
});
test('better pupils and lower-ranked schools mean better odds; IELTS is required', () => {
  const odds = (iq, i) => SY.osOdds(pupil(1, 7, iq), SY.OSU[i], 'dh'); assert.ok(odds(90, MIT) > odds(75, MIT)); assert.ok(odds(75, STATE) > odds(75, MEL) && odds(75, MEL) > odds(75, MIT)); assert.ok(odds(75, MIT) < 0.05);
  const S = pupil(1); S.fl.ielts = 5; assert.equal(SY.osOdds(S, SY.OSU[MEL], 'dh'), 0); assert.match(SY.osApplyOff(S, MEL, 'dh')[1], /IELTS/);
});
test('apply in grade 12, leave after the exam, and money decides', () => {
  const S = pupil(2); assert.deepEqual(SY.osLevels(S), ['dh']); let r; for (let i = 0; i < 4 && !(r && r.ok); i++) { S.yr = {}; r = SY.osApply(S, MEL, 'dh', 'it'); } assert.ok(r.ok); const o = SY.osOffers(S)[0]; assert.ok(SY.osGoOff(S, o)); passed(S); assert.equal(SY.osGoOff(S, o), null);
  const P = passed(pupil(2, 2)); P.fl.os = [{ sc: MEL, lv: 'dh', f: 'it', sch: 0, a: 18 }]; assert.match(SY.osGoOff(P, P.fl.os[0])[1], /visa/); P.fl.os[0].sch = 1; P.fl.os[0].gov = 'gks'; assert.equal(SY.osGoOff(P, P.fl.os[0]), null, 'a full scholarship opens the door');
  passed(S); S.age = 17; S.edu.lv = 'high'; S.edu.grade = 12; S.age = 18; S.edu.lv = 'done12'; S.edu.grade = 0; S.q = [{ id: 'm_diemthi', p: {} }]; SY.closeExam(S); assert.equal(S.q[0].id, 'os_di'); assert.equal(S.q[1].id, 'm_nguyenvong'); SY.choose(S, 0); assert.ok(S.abroad && S.abroad.st === 1); assert.equal(S.q.length, 0, 'no wishes left'); assert.match(SY.nowLine(S)[1], /Studying at/);
});
test('study, graduate, come home with a degree that counts', () => {
  const S = passed(pupil(3)); S.fl.os = [{ sc: MEL, lv: 'dh', f: 'it', sch: 0, a: 18 }]; SY.osGo(S, S.fl.os[0]); let n = 0;
  while (S.abroad && n++ < 9 && S.alive) { SY.ageUp(S); while (S.q.length && S.alive) { const v = SY.view(S); if (!v) break; SY.choose(S, v.choices.findIndex((c, i) => !c.off && !v._c[i].x)); } }
  assert.ok(!S.abroad); const d = S.edu.deg.find(d => d.os === MEL); assert.ok(d); assert.equal(d.pr, 1.2); assert.equal(d.u, undefined); assert.ok(S.ach.includes('duhocsinh')); assert.ok(SY.formLines(S).some(([, v]) => /Melbourne/.test(v[1]))); assert.ok(!S.edu.uni);
  assert.doesNotThrow(() => JSON.stringify(S)); assert.equal(SY.isDental(d), false);
});
test('government scholarships: work first, return home, repay if you break the state one', () => {
  const S = grad(0.7); assert.ok(SY.osGovWhy(S, 'aas', 'ths').length); S.hist = [{ k: 'private', o: 0, e: null, a: 20, z: 23 }]; assert.equal(SY.osGovWhy(S, 'aas', 'ths').length, 0); S.age = 41; assert.ok(SY.osGovWhy(S, 'gks', 'ths').length);
  const A = grad(0.7); A.fl.os = [{ sc: MEL, lv: 'ths', f: 'business', sch: 1, gov: 'nn', a: 23 }]; SY.osGo(A, A.fl.os[0]); A.abroad.y = 1; SY.enqueue(A, 'os_xong'); const v = SY.view(A); assert.ok(!v.choices.some(c => /find a job|Look for a job/i.test(c.label[1]))); A.q = []; SY.osHome(A, 'drop'); const l = A.loans.find(l => l.k === 'duhoc'); assert.ok(l && l.bal > 1e9); assert.ok(SY.LOAN.duhoc);
});
test('working too many hours can end the visa', () => {
  let out = 0; for (let i = 1; i <= 40; i++) { const S = passed(pupil(i)); S.fl.os = [{ sc: MEL, lv: 'dh', f: 'it', sch: 0, a: 18 }]; SY.osGo(S, S.fl.os[0]); S.abroad.pt = 2; SY.enqueue(S, 'os_kiemtra'); SY.choose(S, i % 2); if (!S.abroad) out++; } assert.ok(out >= 28, String(out));
});
test('a higher-ranked school means better odds, pay, openings and more companies to ask', () => {
  const run = (pr, os) => { let odds = 0, pay = 0, good = 0, n = 0; for (let i = 1; i <= 60; i++) { const S = grad(pr, os); S.seed = i * 977; S.rng = i * 977; S.age = 23; S.board = null; if (S.r !== undefined) S.r = i * 977; for (let k = 0; k < i; k++) SY.rnd(S); for (const b of SY.makeBoard(S)) { if (!SY.D.occ[b.o].f.includes('business')) continue; n++; odds += SY.jobOdds(S, b); pay += b.gross; if (b.k === 'fdi' || b.rp > 1) good++; } } return [odds / n, pay / n, good / n]; };
  const lo = run(0.3), mid = run(0.6), hi = run(1), top = run(1.4, MIT); for (const [a, b] of [[lo, mid], [mid, hi], [hi, top]]) { assert.ok(b[1] > a[1], 'pay'); assert.ok(b[2] > a[2], 'openings ' + a[2] + ' ' + b[2]); }
  const S = grad(0.5), b = SY.makeBoard(S)[0], base = SY.jobOdds(Object.assign({}, S), b); S.edu.deg[0].pr = 1.2; assert.ok(SY.jobOdds(S, b) >= base); assert.ok(Math.abs(SY.prOdds(1.2, 0) - 0.238) < 1e-9); assert.ok(SY.prOdds(1.2, 3) < SY.prOdds(1.2, 0));
  assert.equal(SY.askMax(grad(0.5)), 1); assert.equal(SY.askMax(grad(1.2, MEL)), 2);
});
test('a foreign doctorate helps with lecturer posts', () => {
  const b = { u: 'gvdh', prov: 5, un: 'BKA' }, A = grad(0.5, undefined, 'ts'), B = grad(1.4, MIT, 'ts'); assert.ok(SY.unitOdds(B, b) >= SY.unitOdds(A, b)); assert.ok(SY.prUnit(B) > SY.prUnit(A));
});
test('worker-abroad events stay with workers', () => {
  const S = passed(pupil(5)); S.age = 25; S.fl.os = []; S.abroad = { st: 1, sc: SNU, ct: 'kr', lv: 'dh', f: 'it', y: 1, len: 5, gs: [], sch: 0, gov: 0, pt: 0, short: 0 }; assert.ok(!SY.EV.x_tron.when(S)); S.abroad = { c: 'kr', left: 3 }; assert.ok(SY.EV.x_tron.when(S)); assert.ok(!SY.EV.os_lamthem.when(S)); assert.equal(SY.nowLine(S)[1], 'Working in South Korea');
});
test('you can pay for it yourself: who pays first, how long the money lasts, gold and shares count', () => {
  const o = { sc: MEL, lv: 'ths', f: 'business', sch: 0, a: 26 }, mk = cash => { const S = grad(0.7); S.age = o.a = 26; S.cash = cash / 2; S.inv.gold = cash / 2; S.fl.os = [o]; return S; };
  const A = mk(1e10), fam = SY.osMoney(A, o, 0), me = SY.osMoney(A, o, 1); assert.ok(fam.fam > 0 && me.fam === 0 && me.gap === me.c); assert.equal(me.own, 1e10); assert.equal(me.yrs, me.n); assert.ok(me.ok); assert.equal(me.total, me.c * me.n);
  SY.osGo(A, o, 1); assert.equal(A.abroad.me, 1); const h = SY.ready(A); SY.osYear(A, SY.G(A)); assert.equal(A.abroad.bill.own, me.c); assert.equal(A.abroad.bill.fam, 0); assert.ok(Math.abs(h - SY.ready(A) - me.c) < 1e6); assert.ok(!A.loans.length);
  const G = mk(1e10); G.cash = 0; G.inv.gold = 1e10; SY.osGo(G, o, 1); SY.osYear(G, SY.G(G)); assert.equal(G.abroad.short, 0); assert.ok(G.inv.gold < 1e10 && G.cash >= 0);
  const B = mk(me.c * 1.2), q = SY.osMoney(B, o, 1); assert.ok(q.ok && q.yrs < q.n, 'one year is enough to leave'); assert.match(SY.osGoOff(mk(1e6), o)[1], /visa/);
  const C = grad(0.7); C.age = 50; assert.deepEqual(SY.osLevels(C), ['ths']); assert.equal(SY.osFam(C), 0); C.age = 61; assert.deepEqual(SY.osLevels(C), []);
});
