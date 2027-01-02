/* friends for life, hobbies, pets, army life, AI and work, building, insurance, the album */
const test = require('node:test'), assert = require('node:assert'), SY = require('../scripts/engine.js'), { eq } = { eq: assert.deepStrictEqual };
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, sex: 'M', prov: 0, q: 4 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.edu.exam = { pass: true }; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const { play } = require('../scripts/sim.js');
const pair = (r, re) => { assert.ok(r && r.t && r.t[0] && r.t[1], 'no result'); for (const s of r.t) assert.ok(!/undefined|NaN|\{\w+\}|[\u2013\u2014]/.test(s), s); if (re) assert.match(r.t[1], re); return r; };
const pick = (S, en) => { const v = SY.view(S), i = v.choices.findIndex(c => c.label[1].startsWith(en)); assert.ok(i >= 0, v.id + ': ' + v.choices.map(c => c.label[1]).join(' | ')); return SY.choose(S, i); };
const corp = S => { const o = SY.D.occ.findIndex(x => x.id === 'accountant'), e = SY.D.emp.findIndex(x => x.occ.includes('accountant') && x.k === 'private'); S.job = null; S.ret = null; S.edu.uni = S.edu.voc = S.edu.pg = null; S.edu.lv = 'done'; S.edu.grade = 0; SY.takeJob(S, { o, e, lv: 2, gross: 20e6, prov: S.me.p, k: 'private' }); S.q = []; return S.job; };

test('the school group forms, meets, pays into a fund and drifts less than ordinary friends', () => {
  const S = life(11, 24); S.grp = null; S.rel = S.rel.filter(r => r.role !== 'friend'); S.cash = 1e9; S.q = []; const l = SY.palStart(S, 3, 60); eq(SY.pals(S).length, 3); l.forEach(r => { assert.ok(r.job, 'an adult friend has a job'); r.c = 50; r.pal.m = 0; });
  pair(SY.palMeet(S)); eq(SY.palMeet(S), null, 'once a year'); assert.ok(l.every(r => r.c > 50)); pair(SY.palFund(S), /fund|treasurer/); const c = S.cash; SY.palYear(S, SY.G(S)); eq(c - S.cash, SY.PALFUND); eq(S.grp.fn, SY.PALFUND * 4);
});
test('money between friends: borrowing, repaying, forgiving, falling out and making peace', () => {
  const S = life(12, 30); S.grp = null; S.rel = S.rel.filter(r => r.role !== 'friend'); S.cash = 1e8; const r = SY.palStart(S, 1, 99)[0]; r.c = 99; let n = 0; while (!r.pal.bo && n++ < 20) { S.yr = {}; r.c = 99; pair(SY.doPal(S, r, 'vay')); } const v = r.pal.bo; assert.ok(v >= 10e6); S.yr = {}; const c = S.cash; pair(SY.doPal(S, r, 'tra')); eq(c - S.cash, v); eq(r.pal.bo, 0);
  r.pal.lo = 5e7; pair(SY.doPal(S, r, 'xoa')); eq(r.pal.lo, 0); r.pal.x = 29; assert.ok(!SY.palOk(S).includes(r)); n = 0; while (r.pal.x && n++ < 60) { S.yr = {}; r.c = 70; SY.doPal(S, r, 'hoa'); } eq(r.pal.x, 0); assert.ok(S.ach.includes('lamhoa'));
});
test('a friend\'s wedding and loan both change the friendship', () => {
  const S = life(13, 28); S.grp = null; S.rel = S.rel.filter(r => r.role !== 'friend'); S.cash = 2e8; const r = SY.palStart(S, 1, 60)[0]; r.c = 60; SY.enqueue(S, 'pal_cuoi', SY.palWho(r)); pick(S, 'Send an envelope'); assert.ok(r.c < 60 && r.pal.wd); SY.enqueue(S, 'pal_kho', SY.palWho(r)); const c = S.cash; pick(S, 'Lend 50m'); eq(c - S.cash, 5e7); eq(r.pal.lo, 5e7); pair(SY.doPal(S, r, 'doi'));
});
test('a hobby grows with practice, slows near the top and fades when dropped', () => {
  const S = life(14, 20); S.cash = 1e9; S.hob = null; const g = id => SY.hobOf(S, id).sk; let last = 0; for (let i = 0; i < 12; i++) { S.yr = {}; S.q = []; pair(SY.hobPlay(S, 'dan', 'thay')); assert.ok(g('dan') > last); last = g('dan'); S.age++; }
  assert.ok(last > 70 && last < 100, last); const lo = { S: 10, hi: 90 }; S.hob.dan.sk = lo.S; const a = SY.hobGain(S, 'dan', 'tu'); S.hob.dan.sk = lo.hi; assert.ok(SY.hobGain(S, 'dan', 'tu') < a / 2); S.hob.dan.l = S.age - 5; SY.hobYear(S, SY.G(S)); assert.ok(g('dan') < 90);
});
test('skill opens paid work, contests and a published book', () => {
  const S = life(15, 30); S.cash = 1e9; S.hob = { viet: { sk: 20, a: 20, l: 30, n: 5, win: 0 } }; S.yr = {}; assert.ok(SY.hobActs(S, 'viet').every(a => a.off)); S.hob.viet.sk = 95; let n = 0; while (!(S.hbk || []).length && n++ < 60) { S.yr = {}; S.q = []; SY.doHob(S, 'insach'); } eq(S.hbk.length, 1); assert.ok(S.ach.includes('rasach')); assert.ok(S.alb.some(e => e.k === 'sach')); const v = S.hbk[0].v, c = S.cash; S.age++; SY.hobYear(S, SY.G(S)); eq(S.cash - c, v); assert.ok(S.hbk[0].v < v);
});
test('pets: adoption, yearly cost, vaccination, old age', () => {
  const S = life(16, 28); S.cash = 1e9; S.pet = []; S.ptd = []; S.yr = {}; pair(SY.petTake(S, 'cho', 'cuu')); eq(S.pet.length, 1); eq(SY.petTake(S, 'meo', 'mua'), null, 'one a year'); eq(SY.petCost(S), SY.PETK.cho.food); const x = S.pet[0]; pair(SY.doPet(S, x.id, 'tiem')); eq(x.v, S.age); assert.ok(SY.petActs(S, x).find(a => a.id === 'tiem').off);
  x.a = 30; S.q = []; SY.petYear(S, SY.G(S)); eq(S.pet.length, 0); eq(S.ptd.length, 1); eq(S.q[0].id, 'pet_mat'); pick(S, 'Bury it');
});
test('an unvaccinated pet can be fined 1 to 2m, the legal range', () => {
  const S = life(17, 30); S.cash = 1e9; S.pet = []; const x = SY.petAdd(S, 'cho', { a: 3 }); for (const v of [1e6, 2e6]) { S.q = []; SY.enqueue(S, 'pet_phat', { i: x.id, n: x.n, w: 'v', v, V: SY.M(v) }); assert.ok(SY.view(S).law); const c = S.cash; pick(S, 'Pay and leave'); eq(c - S.cash, v); }
});
test('the army: a unit, limited moves, leave only in the second year, and the old job waiting', () => {
  const S = life(18, 21); S.fl.vet = 0; S.fl.reserve = null; const j = corp(S); SY.enlist(S); eq(S.job, null); eq(S.q[0].id, 'mil_donvi'); pick(S, 'Driving'); eq(S.mil.u, 'xe'); S.yr = {}; assert.ok(SY.milActs(S).find(a => a.id === 'phep').off); const xp = S.xp.auto_technician || 0; pair(SY.doMil(S, 'nghe')); eq(S.xp.auto_technician, xp + 1); pair(SY.doMil(S, 'tap')); eq(SY.doMil(S, 'dan'), null, 'two moves a year');
  const m = S.mil; S.mil = null; S.fl.vet = 1; S.q = []; SY.milEnd(S, m); eq(S.q[0].id, 'mil_ve'); pick(S, 'Go back to your old job'); eq(S.job.gross, j.gross); eq(S.job.e, j.e); eq(S.hist[S.hist.length - 1].z, null);
});
test('AI: nothing changes in 2026, shrinking jobs carry more risk later, skill lowers it', () => {
  const S = life(19, 30); eq(SY.aiLevel(2026), 0); S.year = 2026; assert.ok(SY.aiRaise(S, 'bank_teller') === 0); eq(SY.aiLay(S, 'bank_teller'), 1); S.year = 2050; S.aik = 0; const r = SY.aiLay(S, 'bank_teller'); assert.ok(r > 1.5); assert.ok(SY.aiRaise(S, 'bank_teller') < 0); S.aik = 90; assert.ok(SY.aiLay(S, 'bank_teller') < r); assert.ok(SY.aiRaise(S, 'bank_teller') > SY.aiRaise(Object.assign({}, S, { aik: 0 }), 'bank_teller')); assert.ok(SY.aiWant(S, 'nurse') > 1);
  for (const o of SY.D.occ) assert.ok(SY.AIE[o.id], o.id); const mean = Object.values(SY.AIE).reduce((s, x) => s + x[1], 0) / Object.keys(SY.AIE).length; assert.ok(Math.abs(mean) < 0.1, 'the outlook is balanced: ' + mean);
});
test('retraining opens new work but never a licensed profession', () => {
  const S = life(20, 35); S.cash = 1e9; S.year = 2040; S.rtr = []; S.rts = null; corp(S); const l = SY.retrainList(S); assert.ok(l.length); for (const id of ['doctor', 'lawyer', 'nurse', 'pilot']) assert.ok(!l.some(x => x.id === id)); const x = l[0], o = SY.D.occ.find(q => q.id === x.id); assert.ok(!SY.qualifies(S, o)); pair(SY.retrain(S, x.id)); for (let i = 0; i < x.y; i++) { S.q = []; SY.aiYear(S, SY.G(S)); } assert.ok(SY.qualifies(S, o)); eq(S.rts, null);
});
const plot = S => assert.ok(SY.buy(S, SY.shop(S).find(x => x.id.startsWith('dat@')).id, 'cash'));
const land = (seed, o) => { const S = life(seed, 35); S.cash = 2e10; S.assets = []; S.loans = []; plot(S); S.q = []; S.yr = {}; pair(SY.bldStart(S, 0, Object.assign({ id: 'nha3', fin: 2, by: 'cty', des: 1 }, o))); return S; };
test('building: half up front, no sale meanwhile, the keys at the end', () => {
  const S = land(21), a = S.assets[0], c = S.bld.c; eq(S.bld.pd, Math.round(c * 0.5 / 1e6) * 1e6); assert.ok(SY.saleOf(S, 0).off); eq(SY.sell(S, 0), null); eq(SY.bldStart(S, 0, { id: 'nha2', fin: 1, by: 'cty' }), null); let n = 0; const cash = S.cash, pd = S.bld.pd; let x = 0; while (S.bld && n++ < 6) { SY.bldYear(S, SY.G(S)); while (S.q.length) { if (S.q[0].id === 'bld_xong') { x = S.bld.x; pick(S, 'Cook the first meal'); } else { const v = SY.view(S); SY.choose(S, v.choices.findIndex(q => !q.off)); } } }
  eq(S.bld, null); eq(a.k, 'home'); assert.ok(!a.bl && a.cd > 60); eq(cash - S.cash, c + x - pd); assert.ok(S.ach.includes('xaynha')); eq(SY.liveHome(S), a); assert.ok(S.alb.some(e => e.k === 'nha'));
});
test('building: costs rise with floors and finish, and permits follow the 2026 rule', () => {
  const S = life(22, 35); S.cash = 2e10; S.assets = []; plot(S); const a = S.assets[0], f = o => SY.bldCost(S, a, Object.assign({ id: 'nha2', fin: 1, by: 'cty', des: 0 }, o)); assert.ok(f({ id: 'nha3' }) > f({})); assert.ok(f({ fin: 3 }) > f({ fin: 2 })); assert.ok(f({ by: 'tu' }) < f({ by: 'quen' })); eq(SY.bldPermit(a, 'toa'), 1); const rural = Object.assign({}, a), z = SY.zoneKind; SY.zoneKind = () => 'r'; eq(SY.bldPermit(rural, 'nha3'), 0); SY.zoneKind = z; assert.ok(SY.bldOff(S, a, { id: 'bietthu', fin: 1, by: 'cty' }));
});
test('running out of money on site means borrowing against the house, not losing it', () => {
  const S = land(23, { by: 'quen' }); S.cash = 1e7; S.inv.dep = 0; S.bld.n = 0; SY.enqueue(S, 'bld_xong', {}); pick(S, 'Cook the first meal'); const l = S.loans.find(x => x.k === 'home'); assert.ok(l && l.bal > 1e8); eq(l.as, S.assets[0].u); assert.ok(S.cash >= 0);
});
test('a house wears out and repairs bring it back', () => {
  const S = life(24, 40); S.cash = 1e10; S.assets = []; SY.buy(S, 'ngo@1', 'cash'); S.q = []; S.yr = {}; const a = S.assets[0]; for (let i = 0; i < 10; i++) SY.bldYear(S, SY.G(S)); assert.ok(a.cd < 70); const cd = a.cd, v = a.v; S.q = []; pair(SY.doFix(S, 0, 'noithat')); assert.ok(a.cd > cd && a.v > v); eq(SY.doFix(S, 0, 'son'), null, 'one job a year'); S.yr = {}; pair(SY.doFix(S, 0, 'tang')); eq(a.up, 1);
});
test('life insurance: cooling off, lapse, reinstatement, maturity', () => {
  const S = life(25, 30); S.cash = 1e9; S.ill = []; S.fl.smoke = S.fl.drink = 0; S.ins = null; pair(SY.insBuy(S, 'me', 'hh', 0, 'that')); const p = S.ins.me; eq(SY.insBack(S, 'me'), Math.round(p.paid * 0.98)); S.age += 1; eq(SY.insBack(S, 'me'), 0, 'nothing back in the second year'); S.cash = 0; S.inv.dep = 0; SY.insYear(S, SY.G(S)); assert.ok(p.lap); S.cash = 1e9; pair(SY.insRedo(S, 'me')); eq(p.lap, 0); S.age = p.to; const c = S.cash; SY.insYear(S, SY.G(S)); eq(S.cash - c, p.sum); eq(S.ins.me, undefined);
});
test('life insurance pays the beneficiary, and refuses a false declaration', () => {
  for (const lie of [0, 1]) { const S = life(26, 40); S.cash = 1e9; S.ill = []; S.ins = null; S.fl.smoke = 1; const c1 = SY.insFee(S, 'me', 'tk', 1e9, 1); pair(SY.insBuy(S, 'me', 'tk', 1, lie ? 'giau' : 'that')); if (!lie) eq(S.ins.me.fee, c1); eq(S.ins.me.lie, lie); S.q = []; SY.die(S, ['bệnh tim mạch', 'heart disease']); eq(S.insr.v, lie ? 0 : 1e9); eq(SY.netWorth(S) < 1.5e9, true, 'the payout is not part of the estate'); }
});
test('the album fills up, stays within its limit and passes to the next generation', () => {
  let S, h; for (let s = 30; s < 60 && !h; s++) { S = play(s, 'average').S; h = SY.heirs(S).find(x => x.age >= 10 && x.age < 90); } assert.ok(S.alb.length > 4 && S.alb.length <= SY.ALBMAX); eq(S.alb[0].k, 'sinh'); for (const e of S.alb) { pair({ t: SY.albText(e) }); assert.ok(SY.ALBK[e.k]); }
  for (let i = 0; i < 80; i++) SY.albAdd(S, 'bome', { a: i, n: 'x' + i }); eq(S.alb.length, SY.ALBMAX); eq(S.alb[0].k, 'sinh'); const N = SY.heirLife(S, h.key); eq(N.albp.n, S.me.n); assert.ok(N.q.some(q => q.id === 'alb_tim')); eq(JSON.parse(JSON.stringify(N)).albp.e.length, N.albp.e.length);
});
test('an old save without any of this keeps going', () => {
  const S = life(27, 45); const r = SY.G(S).newRel('child', { sex: 'F', age: 20, c: 70, n: 'Nguyễn Thu An' }); for (const k of ['grp', 'hob', 'hbk', 'pet', 'ptd', 'ptid', 'aik', 'rtr', 'rts', 'bld', 'ins', 'alb', 'albs', 'albp']) assert.equal(S[k], undefined, k); for (let i = 0; i < 20 && S.alive; i++) { S.q = []; SY.ageUp(S); } assert.ok(S.alb.some(e => e.k === 'con' && e.a === S.age - r.age));
});
