/* Raising children, marriage, siblings, Tết, scams, the credit card, moving city, the boss and old secrets. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const next = S => { S.yr = {}; S.age++; S.year++; S.q = []; S.log.push({ a: S.age, y: S.year, i: [] }); };
const kidOf = (S, age, o) => SY.G(S).newRel('child', Object.assign({ sex: 'F', age, c: 70, iq: 50, n: 'Nguyễn Thu An' }, o));
const wed = S => { const r = SY.G(S).newRel('spouse', { sex: S.me.sex === 'M' ? 'F' : 'M', age: S.age, c: 70, n: 'Trần Minh Anh' }); r.reg = true; r.gross = 12e6; r.net = 1.2e8; return r; };
const job = (S, e) => { const o = SY.D.occ.findIndex(x => x.id === 'accountant' || (x.ed === 'university' && (SY.D.empBy[x.id] || []).length > 4)), id = SY.D.occ[o].id, em = SY.D.empBy[id].find(i => ['private', 'fdi'].includes(SY.D.emp[i].k)); SY.takeJob(S, { o, e: e === null ? null : em, lv: 1, gross: 20e6, prov: S.me.p, k: 'private' }); return S.job; };
const choose = (S, en) => { const v = SY.view(S), i = v.choices.findIndex(c => c.label[1].startsWith(en)); assert.ok(i >= 0, 'choice ' + en + ' in ' + v.id); return SY.choose(S, i); };
const grow = (up, seed) => { const S = life(seed, 32), k = kidOf(S, 6); k.up = Object.assign({ st: 1, sc: 0, ph: 1, tu: 0, j: 62 }, up); S.rel = S.rel.filter(r => r === k); for (let i = 0; i < 12; i++) { next(S); k.age++; S.cash = 5e9; SY.homeYear(S, SY.G(S)); } return k; };
const avg = f => { let s = 0; for (let i = 1; i <= 40; i++) s += f(i); return s / 40; };

test('how you raise a child changes learning, happiness and closeness', () => {
  const strict = { st: 2, tu: 2, ph: 0 }, easy = { st: 0, ph: 2 };
  assert.ok(avg(i => grow(strict, i).iq) > avg(i => grow(easy, i).iq) + 4); assert.ok(avg(i => grow(strict, i).up.j) < avg(i => grow(easy, i).up.j) - 15); assert.ok(avg(i => grow(strict, i).c) < avg(i => grow(easy, i).c));
});
test('school fees are part of the yearly costs, and a child in the custody of an ex is not yours to place', () => {
  const S = life(1, 38), k = kidOf(S, 9), a = SY.costs(S).kids; assert.ok(SY.kidSet(S, k, 'sc', 1)); assert.equal(SY.costs(S).kids - a, 60e6); assert.equal(SY.kidSet(S, k, 'sc', 2), null, 'one change a year');
  S.fl.alimony = 1; S.fl.divorced = 35; assert.equal(SY.kidSet(S, k, 'tu', 1), null);
});
test('no money, no fees: the child goes back to a public school', () => { const S = life(2, 38), k = kidOf(S, 9); SY.kidSet(S, k, 'sc', 1); S.cash = -1e6; SY.homeYear(S, SY.G(S)); assert.equal(k.up.sc, 0); });
test('close grown children help an old parent, distant ones do not', () => { const S = life(3, 70), k = kidOf(S, 40, { c: 90 }); assert.ok(SY.kidHelp(S) > 0); k.c = 40; assert.equal(SY.kidHelp(S), 0); });
test('an affair that stays hidden ends trust; confessing clears it', () => {
  const S = life(4, 38), s = wed(S); SY.mrOf(s).af = 37; const t0 = s.mr.tr; let found = 0;
  for (let i = 0; i < 12 && !found; i++) { next(S); SY.homeYear(S, SY.G(S)); found = S.q.some(q => q.id === 'mt_lo'); } assert.ok(found, 'found out sooner or later'); assert.ok(s.mr.tr < t0);
  S.q = []; S.yr = {}; assert.ok(SY.doMate(S, 'thu')); assert.equal(s.mr.af, undefined);
});
test('living apart costs a second rent and stops trying for a child', () => { const S = life(5, 33), s = wed(S), a = SY.costs(S).total; SY.doMate(S, 'rieng'); assert.ok(SY.sepd(S)); assert.ok(SY.costs(S).total > a); S.fl.trying = 1; for (let i = 0; i < 8; i++) { next(S); SY.familyYear(S); S.q = []; s.c = 60; } assert.ok(!S.fl.preg && S.rel.every(r => r.role !== 'child')); });
test('money lent to a sibling is tracked, returned or forgiven', () => {
  const S = life(6, 35), r = SY.G(S).newRel('sib', { sex: 'M', age: 33, c: 80, n: 'Nguyễn Văn Bình' }), c = S.cash, v = SY.sibAmt(S); assert.ok(SY.doSib(S, r, 'slend')); assert.equal(r.lo, v); assert.equal(S.cash, c - v);
  for (let i = 0; i < 40 && r.lo; i++) { next(S); r.c = 80; SY.homeYear(S, SY.G(S)); } assert.equal(r.lo, 0);
});
test('when the last parent dies siblings must settle the estate, equal by law', () => {
  let n = 0; for (let s = 1; s <= 30; s++) { const S = life(s, 45, { q: 5 }); S.rel = []; const g = SY.G(S); g.newRel('sib', { sex: 'F', age: 43, c: 60, n: 'Nguyễn Thị Lan' }); SY.sibSplit(S, 400e6); if (S.q[0] && S.q[0].id === 'sb_chia') { n++; const c = S.cash; choose(S, 'Give your share'); assert.equal(S.cash, c - 400e6); } } assert.equal(n, 30);
});
test('caring for parents needs parents, siblings who are close, and money', () => {
  const S = life(7, 45); S.rel = []; assert.equal(SY.careSet(S, 'me'), null); const g = SY.G(S), m = g.newRel('mother', { sex: 'F', age: 74, c: 50, n: 'Lê Thị Hoa' }); assert.equal(SY.careSet(S, 'ca'), null, 'no sibling'); const r = g.newRel('sib', { sex: 'M', age: 40, c: 70, n: 'Nguyễn Văn Bình' });
  assert.ok(SY.careSet(S, 'thue')); assert.equal(SY.careCost(S), SY.CARER * 6); r.c = 20; assert.equal(SY.careCost(S), SY.CARER * 12); assert.ok(SY.careK(S, m) < 1); S.pcare = ''; assert.equal(SY.careK(S, m), 1);
});
test('the Tết plan repeats: holiday pay for working, closeness for going home', () => {
  const run = go => { const S = life(8, 30); S.rel.forEach(r => { r.c = 50; }); job(S); S.tet = { go, lx: 0 }; const c = S.cash; SY.tetYear(S, SY.G(S)); return { d: S.cash - c, c: S.rel.find(r => r.role === 'mother').c, S }; };
  const a = run('ve'), b = run('lam'); assert.ok(b.d > a.d && b.d > 0); assert.ok(a.c > 50 && b.c < 50); assert.equal(b.S.tet.last.got, SY.tetPay(b.S)); assert.equal(SY.tetPay(b.S), Math.round(20e6 / 26 * 9 / 1e5) * 1e5);
});
test('scams: following loses money, checking does not, and a genuine warning should not be blocked', () => {
  const S = life(9, 40); SY.enqueue(S, 'sc_dien'); let c = S.cash; choose(S, 'Tap and pay'); assert.ok(S.cash < c && S.scm.bad === 1 && S.scm.lost === c - S.cash); assert.equal(S.q[0].id, 'sc_sau'); choose(S, 'Call the bank'); S.q = [];
  c = S.cash; SY.enqueue(S, 'sc_dien'); choose(S, 'Stop and call'); assert.equal(S.cash, c); assert.equal(S.scm.ok, 1);
  SY.enqueue(S, 'sc_nganhang'); choose(S, 'Lock the card'); assert.equal(S.cash, c); SY.enqueue(S, 'sc_nganhang'); choose(S, 'Block it'); assert.ok(S.cash < c);
});
test('every scam case can be handled safely by checking', () => {
  for (const id of Object.keys(SY.EV).filter(k => /^sc_/.test(k) && !['sc_sau', 'sc_bome'].includes(k))) { const S = life(10, 40); kidOf(S, 9); S.cash = 30e6; SY.enqueue(S, id); const v = SY.view(S), c = S.cash, i = v.choices.findIndex(x => /official number/.test(x.label[1])); assert.ok(i > 0, id); SY.choose(S, i); assert.ok(c - S.cash <= 1.2e6, id); assert.equal(S.scm.ok, 1, id); }
});
test('a card paid in full is cheap; minimum payments grow into locked debt', () => {
  const S = life(11, 30); job(S); assert.ok(SY.cardOpen(S)); const lim = S.card.lim; assert.equal(lim, 60e6); for (let i = 0; i < 5; i++) { next(S); SY.cardYear(S, SY.G(S)); } assert.equal(SY.cardOwe(S), 0);
  SY.cardUse(S, 1); let years = 0; for (; years < 15 && S.card; years++) { next(S); SY.cardYear(S, SY.G(S)); S.q = []; const l = S.loans.find(x => x.k === 'card'); if (l) { const p = SY.law.annuity(l.bal, l.rate, l.yrs); l.bal = Math.round(l.bal * (1 + l.rate) - p); } } assert.ok(!S.card && S.fl.cardbad, 'locked'); assert.ok(S.loans.some(l => l.k === 'cons')); assert.ok(SY.cardOff(S)); assert.ok(years >= 2);
});
test('moving compares pay with costs, keeps a job only through a transfer, and asks for registration', () => {
  const S = life(12, 28); S.fl.moved = 1; job(S); const to = SY.D.prov.findIndex((p, i) => !p.big && i !== S.me.p), a = SY.cityRow(S, S.me.p), b = SY.cityRow(S, to); assert.ok(b.net < a.net && b.live < a.live); assert.equal(b.left, b.net - b.rent - b.live);
  assert.ok(SY.moveTo(S, to, '')); assert.equal(S.me.p, to); assert.equal(S.job, null); assert.equal(S.q[0].id, 'cty_tamtru'); choose(S, 'Register'); assert.equal(S.fl.tt, to); assert.equal(SY.moveTo(S, 0, ''), null, 'once a year');
  const T = life(13, 28); T.job = { k: 'civil', gross: 0 }; assert.ok(SY.moveOff(T, to));
});
test('sharing a room cuts the rent, and ends when you marry', () => { const S = life(14, 26); S.fl.moved = 1; const a = SY.costs(S).rent; SY.shareSet(S); assert.equal(SY.costs(S).rent, Math.round(a * SY.SHARE)); wed(S); SY.cityYear(S, SY.G(S)); assert.equal(S.fl.rs, 0); });
test('working flat out burns you out, easing off brings you back', () => {
  const S = life(15, 30); job(S); S.job.bs = { t: 1, c: 46, n: 'A' }; S.eff = 2; for (let i = 0; i < 8; i++) { next(S); SY.cityYear(S, SY.G(S)); if (!S.job) break; } const hi = S.bn; assert.ok(hi > 60, String(hi)); S.eff = 0; for (let i = 0; i < 6; i++) { next(S); SY.cityYear(S, SY.G(S)); } assert.ok(S.bn < hi - 25);
});
test('a headhunter offer is a real job elsewhere with better pay for the place', () => { const S = life(16, 30); job(S); S.job.bs = { t: 0, c: 60, n: 'A' }; const x = SY.huntOffer(S); assert.ok(x && x.b.e !== S.job.e); const k = SY.payK(SY.D.prov[x.b.prov]) / SY.payK(SY.prov(S)); assert.ok(x.b.gross >= 20e6 * k * 1.09); SY.enqueue(S, 'of_moi', { b: x.b, e: ['x', 'x'], v: ['1', '1'], o: ['1', '1'], p: ['1', '1'], far: 0 }); choose(S, 'Accept'); assert.equal(S.job.e, x.b.e); });
test('a secret weighs on you, returns after 10 years or more, and can be told first', () => {
  const S = life(17, 15); S.edu.grade = 10; S.edu.lv = 'high'; SY.enqueue(S, 'ps_quylop'); choose(S, 'Borrow it'); assert.ok(SY.secHas(S, 'quylop')); const f = S.fut.find(x => x.id === 'ps_quylop2'); assert.ok(f.a >= 25 && f.a <= 43);
  assert.equal(SY.secTell(S, 'quylop'), null, 'too young'); S.age = 24; assert.ok(SY.secTell(S, 'quylop')); assert.ok(!SY.secHas(S, 'quylop')); assert.ok(!SY.EV.ps_quylop2.when(S)); assert.ok(S.ach.includes('noithat'));
});
test('a life saved before this update goes on without new fields', () => { const S = life(18, 40), k = kidOf(S, 9); delete k.up; delete S.scm; delete S.sec; delete S.bn; wed(S); for (let i = 0; i < 3; i++) { S.q = []; SY.ageUp(S); } assert.ok(k.up); assert.doesNotThrow(() => JSON.stringify(S)); });
test('every new friend has a name', () => { for (let s = 1; s <= 20; s++) { const S = life(s, 65); S.rel = S.rel.filter(r => r.role !== 'friend'); SY.doAct(S, 'duongsinh'); SY.newPal(S, 60, 50); assert.ok(S.rel.every(r => r.n && Number.isFinite(r.age))); } });
