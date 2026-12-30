/* Sport careers: starting, contracts at home and abroad, prize money, medals, bans, and that few reach the top. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const next = S => { S.yr = {}; S.age++; S.year++; S.q = []; S.log = [{ a: S.age, y: S.year, i: [] }]; };
const texts = S => S.log.flatMap(y => y.i.map(x => x.t[1])).join(' | ');

const ath = (seed, k, age, sk, o) => { const S = life(seed, SY.SPK[k].a[0] + 1, o); assert.ok(SY.spStart(S, k)); S.age = age; S.year = 2026 + age; S.edu.lv = 'done'; S.sp.sk = sk; S.sp.cap = Math.max(S.sp.cap, sk); S.sp.fit = 75; S.yr = {}; return S; };
const sign = (S, id, w, y) => { S.sp.of = [{ id, pl: 0, w: w || SY.SPLG[id].w[0], fee: 0, y: y || 2 }]; return SY.spSign(S, 0); };
test('one sport per life, young, and not for officers', () => {
  const S = life(1, 10); assert.ok(SY.spStart(S, 'fb')); assert.equal(SY.spStart(S, 'tn'), null); assert.equal(SY.spStart(life(1, 30), 'fb'), null, 'too old');
  const P = life(1, 19); P.job = { k: 'police', r: 1 }; assert.ok(SY.spStartOff(P, 'fb')); assert.ok(SY.spStart(life(1, 12), 'sg', 'bl')); 
});
test('a foreign contract: 18 or older, paid in full, taxed, living away', () => {
  const S = ath(2, 'fb', 23, 86); assert.ok(sign(S, 'k1', 6e9)); assert.ok(SY.spFt(S)); assert.match(SY.nowLine(S)[1], /K League 1/); const c = S.cash; next(S); SY.sportYear(S); const l = S.sp.last; assert.ok(l.rev >= 6e9 && l.tax > 1e9 && l.net > 3e9 && Math.abs(S.cash - c - l.net) < 1); assert.equal(S.yr.away, 1); assert.ok(S.ach.includes('xuatngoai'));
  const Y = ath(2, 'fb', 17, 86); assert.equal(sign(Y, 'k1'), null, 'under 18');
});
test('semi-pro teams go with a job; full-time teams end it; a new job ends the contract', () => {
  const S = ath(3, 'fb', 22, 60), job = { k: 'private', o: 0, lv: 0, gross: 12e6, y: 1 }; S.job = Object.assign({}, job); assert.ok(sign(S, 'h2')); assert.ok(S.job); S.sp.cl = null; assert.ok(sign(S, 'h1')); assert.equal(S.job, null); assert.ok(SY.spFt(S)); S.job = Object.assign({}, job); assert.ok(!SY.spFt(S)); next(S); SY.sportYear(S); assert.equal(S.sp.cl, null);
});
test('domestic contracts pay tax and insurance and count toward a pension', () => {
  const S = ath(4, 'fb', 24, 72), y = S.si.y; sign(S, 'vl', 600e6); next(S); SY.sportYear(S); assert.ok(S.sp.last.ins > 0 && S.sp.last.tax > 0); assert.ok(S.si.y > y); assert.equal(SY.hiOf(S).r, 0.8);
});
test('tennis: a mid-level player loses money on the Challenger circuit, a top 50 player does not', () => {
  const run = sk => { const S = ath(5, 'tn', 24, sk); SY.spPro(S); SY.spCir(S, sk > 84 ? 3 : 2); next(S); S.sp.inj = 0; SY.sportYear(S); return S.sp.last; };
  assert.ok(run(68).net < 0); assert.ok(run(92).net > 5e9); assert.ok(SY.spRank({ s: 'tn', sk: 84.5 }) > 120 && SY.spRank({ s: 'tn', sk: 84.5 }) < 190);
});
test('medal prizes follow Decree 349/2025', () => {
  assert.deepEqual(SY.SPMED.oly, [3.5e9, 2.2e9, 1.4e9]); assert.equal(SY.SPMED.asd[0], 250e6); assert.equal(SY.SPMED.sea[0], 54e6);
  let n = 0; for (let i = 1; i <= 60; i++) { const S = ath(i, 'sg', 23, 88); S.year = 2049; S.sp.inj = 0; const g0 = S.sp.med.sea[0]; SY.sportYear(S); if (S.sp.med.sea[0] > g0) { n++; assert.match(texts(S), /gold at the SEA Games/); } assert.equal(S.sp.med.oly[0], 0, 'odd year'); } assert.ok(n > 10, String(n));
});
test('doping and match fixing end badly, saying no costs nothing', () => {
  let ban = 0; for (let i = 1; i <= 40; i++) { const S = ath(i, 'fb', 24, 70); sign(S, 'vl'); S.q = [{ id: 'sp_doping', p: {} }]; SY.choose(S, 1); if (S.sp.ban > S.age) { ban++; assert.equal(S.sp.cl, null); } } assert.ok(ban > 24, String(ban));
  const S = ath(1, 'fb', 24, 70); sign(S, 'vl'); S.q = [{ id: 'sp_banTran', p: { v: SY.M(2e8) } }]; assert.match(SY.view(S).text[1], /envelope/); SY.choose(S, 2); assert.ok(S.jail); assert.equal(S.sp.ban, 99); assert.equal(SY.spCoach(S), null);
  const R = ath(1, 'fb', 24, 70); sign(R, 'vl'); R.q = [{ id: 'sp_banTran', p: { v: SY.M(2e8) } }]; SY.choose(R, 0); assert.ok(!R.jail && R.sp.cl);
});
test('retirement opens coaching, which pays a salary with tax', () => {
  const S = ath(6, 'bb', 36, 60); sign(S, 'vba'); SY.spQuit(S); assert.equal(S.sp.end, 36); S.q = []; S.sp.lic = 30; assert.ok(SY.spCoach(S)); assert.equal(S.sp.co, 2); assert.ok(SY.selfWork(S)); next(S); SY.sportYear(S); assert.ok(S.sp.last.net > 1e8); assert.match(SY.histLine(S.hist[S.hist.length - 1])[0][1], /Coach/);
});
test('most who try stay near the bottom, a few reach the top', () => {
  const pk = []; for (let i = 1; i <= 240; i++) { const S = life(i * 7, 10); if (!SY.spStart(S, 'fb')) continue; let m = 0; while (S.age < 28) { next(S); if (S.age >= 18) S.edu.lv = 'done'; for (const k of ['kt', 'tl', 'nghi']) SY.doSp(S, k); S.q = []; SY.sportYear(S); m = Math.max(m, S.sp.sk); } pk.push(m); }
  const n = v => pk.filter(x => x >= v).length / pk.length; assert.ok(n(66) > 0.1 && n(66) < 0.45, 'V.League level ' + n(66)); assert.ok(n(81) < 0.12, 'K League level ' + n(81)); assert.ok(n(92) < 0.03);
});
