/* Becoming a doctor: the residency exam, choosing a specialty, training on the job, pay and the clinic. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const uni = re => { for (const [u, U] of SY.D.uni.entries()) for (const [m, x] of U.maj.entries()) if (x.f === 'medicine' && re.test(x.vi)) return { u, m }; };
const doc = (o, re) => { const S = SY.create({ seed: 5, prov: 0 }); S.age = 24; S.year += 24; S.q = []; S.edu.lv = 'done'; S.cash = 3e8; S.st.iq = 82; S.st.joy = 70; S.log = [{ a: 24, y: S.year, i: [] }]; S.edu.deg.push(Object.assign({ lv: 'dh', f: 'medicine', gpa: 3.3, a: 24, pr: 0.9, xl: ['Giỏi', 'Very good'] }, uni(re || /Y khoa/))); return Object.assign(S, o); };
const year = S => { S.age++; S.year++; S.yr = {}; S.log.push({ a: S.age, y: S.year, i: [] }); }, occ = SY.D.occ.findIndex(o => o.id === 'doctor');
test('the exam is once only, needs a good degree, an age of 27 or less and the right degree', () => {
  eq(SY.ntWhy(doc()).length, 0); const S = doc(); SY.ntSit(S, 0); assert.match(SY.ntWhy(S)[0][0], /một lần/); assert.ok(SY.ntWhy(doc({ age: 28 })).length);
  const T = doc(); T.edu.deg[0].gpa = 2.4; assert.ok(SY.ntWhy(T).length); assert.ok(SY.ntWhy(doc({}, /dự phòng/)).length);
});
test('about two in five pass, better students pass more often, and studying helps', () => {
  let ok = 0; const N = 600; for (let i = 0; i < N; i++) { const S = doc(); S.r = i * 97 + 3; S.st.iq = 80 + SY.rn(S) * 11; S.edu.deg[0].gpa = Math.min(4, Math.max(2.5, 3.05 + SY.rn(S) * 0.3)); if (SY.ntSit(S, 0).ok) ok++; } assert.ok(ok / N > 0.3 && ok / N < 0.5, 'pass rate ' + ok / N);
  const a = doc(), b = doc(); b.st.iq = 95; assert.ok(SY.ntOdds(b, 0) > SY.ntOdds(a, 0) + 0.1); assert.ok(SY.ntOdds(a, 1) > SY.ntOdds(a, 0));
});
test('the best ranks choose from everything and the last ones from what is left', () => {
  const S = doc(); const top = SY.ntOpen(S, 1), low = SY.ntOpen(S, 700); assert.ok(top.includes('san') && top.length === 13); assert.ok(low.includes('tamthan') && !low.includes('dalieu') && low.length <= 3);
  assert.deepStrictEqual(SY.docSps(doc({}, /Răng/)), ['rhm']); assert.deepStrictEqual(SY.docSps(doc({}, /cổ truyền/)), ['yhct']);
});
test('graduation leads to the exam, then Match Day, three years of residency, and the right to practise', () => {
  let done = 0; for (let s = 1; s < 25 && !done; s++) { const S = doc({ r: s * 31 }); S.st.iq = 96; SY.enqueue(S, 'dr_nt'); SY.enqueue(S, 'm_ratruong'); SY.choose(S, 0); const v = SY.view(S); if (v.id !== 'dr_match') continue; assert.ok(v.choices.length >= 2); SY.choose(S, 0);
    assert.ok(SY.inResidency(S)); assert.ok(!SY.canWork(S)); assert.ok(!S.q.some(q => q.id === 'm_ratruong')); assert.ok(SY.bizList(S, 'hkd')[0].why.length);
    for (let y = 0; y < 4 && SY.inResidency(S); y++) { year(S); S.cash = 3e8; SY.docYear(S); S.q = S.q.filter(q => q.id === 'm_ratruong'); } assert.ok(!SY.inResidency(S)); eq(S.doc.lv, 'nt'); assert.ok(S.fl.prac); assert.ok(S.ach.includes('noitru')); assert.ok(S.q.some(q => q.id === 'm_ratruong')); assert.match(SY.histLine(S.hist.at(-1))[0][1], /Resident/); done = 1; }
  assert.ok(done);
});
test('a first specialist degree is taken while working and needs a licence; the second comes years later', () => {
  const S = doc(); S.job = { k: 'unit', u: 'bs', n: ['BV', 'Hospital'], hang: 3, bac: 3, by: 0, vk: 0, perf: 60, rate: [], prov: 0, hs: 2.67, y: 2, xp: 2, a: 24 }; S.hist.push({ k: 'unit', u: 'bs', a: 22, z: null, n: ['BV', 'Hospital'] }); assert.ok(SY.ckWhy(S, 'ck1').length); S.fl.lic = 24; eq(SY.ckWhy(S, 'ck1').length, 0); assert.ok(SY.ckWhy(S, 'ck2').length);
  for (let i = 0; i < 9 && !(S.doc && S.doc.ck); i++) { year(S); SY.ckGo(S, 'ck1', 'nhi'); } assert.ok(S.doc.ck); for (let y = 0; y < 2; y++) { year(S); SY.docYear(S); } eq(S.doc.lv, 'ck1'); assert.ok(S.job, 'keeps the job'); assert.match(SY.ckWhy(S, 'ck2')[0][0], /3 năm/); S.age += 3; eq(SY.ckWhy(S, 'ck2').length, 0);
});
test('public pay: allowance by specialty, on-call pay, and higher extra income for specialists', () => {
  const S = doc(); S.job = { k: 'unit', u: 'bs', n: ['BV', 'Hospital'], hang: 3, bac: 3, by: 0, vk: 0, perf: 60, rate: [], prov: 0, hs: 3.0, y: 4, xp: 4, a: 24 }; const g = d => { S.doc = d; return SY.payOf(S); }, a = g({}), b = g({ lv: 'ck1', sp: 'tamthan' }), c = g({ lv: 'ck2', sp: 'ngoai' });
  eq(a.parts.udr, 0.4); eq(b.parts.udr, 0.8); assert.ok(b.parts.ud > a.parts.ud * 1.9); assert.ok(a.parts.du > 1e6 && a.parts.du < 3e6); assert.ok(c.parts.add > a.parts.add * 1.3); assert.ok(c.parts.du > a.parts.du); S.age = 56; eq(g({}).parts.duc, 0);
});
test('private pay follows training: a generalist levels off, specialists reach the upper bands', () => {
  const o = SY.D.occ[occ], pay = (d, lv) => { const S = doc(); S.doc = d; const r = SY.payRange(o, lv).r; return (r[0] + r[1]) / 2 * SY.adK(o, lv) * SY.docK(S, o, lv) / 1e6; };
  assert.ok(pay({}, 0) >= 12 && pay({}, 0) <= 20); assert.ok(pay({}, 3) < 45); const c1 = pay({ lv: 'ck1', sp: 'noi' }, 2), c2 = pay({ lv: 'ck2', sp: 'tim' }, 3); assert.ok(c1 >= 30 && c1 <= 60, c1); assert.ok(c2 >= 50 && c2 <= 100, c2);
  for (let lv = 1; lv < 5; lv++) assert.ok(pay({}, lv) >= pay({}, lv - 1) - 0.01, 'never falls ' + lv);
});
test('a clinic needs your own specialty and 36 months; the after-hours one keeps your hospital job', () => {
  const ph = SY.BIZ.findIndex(b => b.id === 'phongmach'), S = doc({ age: 32, cash: 2e9 }); S.fl.lic = 25; S.job = { k: 'unit', u: 'bs', n: ['BV', 'Hospital'], hang: 3, bac: 3, by: 0, vk: 0, perf: 60, rate: [], prov: 0, hs: 3.0, y: 6, xp: 6, a: 25 }; S.hist.push({ k: 'unit', u: 'bs', a: 25, z: null, n: ['BV', 'Hospital'] });
  assert.ok(SY.bizList(S, 'hkd')[ph].why.length); S.doc = { lv: 'ck1', sp: 'nhi', la: 30 }; eq(SY.bizList(S, 'hkd')[ph].why.length, 0); const b = SY.openBiz(S, 'hkd', ph); assert.ok(S.job, 'job kept'); eq(b.ck, 'nhi'); assert.ok(SY.leadOf(S, b)); year(S); SY.bizYears(S, SY.G(S)); eq(b.last.hire, 0);
  const T = doc({ age: 32, cash: 2e10 }), c = SY.openBiz(T, 'cty', SY.CO.findIndex(x => x.id === 'phongkham')); year(T); SY.bizYears(T, SY.G(T)); assert.ok(c.last.hire > 0, 'without a specialty a doctor is hired');
});
test('every specialty has sane figures and the allowance levels of the decree', () => { for (const k in SY.DSP) { const s = SY.DSP[k]; assert.ok([0.4, 0.5, 0.6, 0.7, 0.8].includes(s.pc), k); assert.ok(s.pv > 0.7 && s.pv < 1.4 && s.ca >= 0 && s.st > 0); } });
