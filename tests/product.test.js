/* What a business sells, its rivals, its contracts, and the new kinds of company. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const mk = (kind, id, o, s) => { const S = SY.create({ seed: s || 4, prov: 0 }); S.age = 35; S.year += 35; S.q = []; S.edu.lv = 'done'; S.st.rep = 60; S.st.iq = 72; S.cash = 5e10; S.log = [{ a: 35, y: S.year, i: [] }]; const L = kind === 'hkd' ? SY.BIZ : SY.CO, b = SY.openBiz(S, kind, L.findIndex(x => x.id === id)); Object.assign(b, { y: 3, q: 65 }, o); b.mt = { d: 1, ta: 0, ch: 0, rv: [{ p: 1, q: 1 }, { p: 1, q: 1 }, { p: 1, q: 1 }] }; return [S, b]; };
const year = S => { S.age++; S.year++; S.yr = {}; S.q = []; S.log.push({ a: S.age, y: S.year, i: [] }); SY.bizYears(S, SY.G(S)); };
const all = [...SY.BIZ.map(t => ['hkd', t.id]), ...SY.CO.map(t => ['cty', t.id])];
test('every business has a product, a price and a cost share', () => { for (const [, id] of all) { const p = SY.PRD[id]; assert.ok(p && p[0][1] && p[1] > 0 && p[2] >= 0.1 && p[2] <= 0.75, id); } eq(SY.BIZ[14].id, 'daythem'); eq(SY.CO[11].id, 'luyenthi'); });
test('left alone, a business earns its usual margin; the usual price is the best one in a normal year', () => {
  for (const [k, id] of all) { const [S, b] = mk(k, id), s = SY.sales(b, 0.2, b.pd); assert.ok(Math.abs(s.pro - 0.2) < 0.005 && Math.abs(s.rev - 1) < 0.005, id + ' ' + s.pro); for (const px of [70, 85, 115, 140]) assert.ok(SY.sales(b, 0.2, { ...b.pd, px }).pro <= s.pro + 1e-9, id + ' at ' + px); if (!SY.bizT(b).sct) eq(SY.prodBest(S, b), 100); else assert.ok(SY.prodBest(S, b) >= 100, 'excise is paid on sales, so a higher price can pay'); }
});
test('good choices help and are bounded; bad ones hurt', () => {
  for (const [k, id] of all) { const [S, b] = mk(k, id); b.mt.d = 1.15; b.mt.ta = 0.8; let best = -9; for (const i of [0, 1, 2, 3]) for (let px = 60; px <= 180; px += 5) for (const m of [0, 1, 2]) best = Math.max(best, SY.sales(b, 0.2, { in: i, px, out: 0, mk: m, ch: 0 }).pro); const d = SY.sales(b, 0.2, b.pd).pro; assert.ok(best >= d && best < d + 0.16, id + ' ' + d + ' ' + best); }
  const [, b] = mk('hkd', 'pho'), p = o => SY.sales(b, 0.2, { ...b.pd, ...o }).pro; assert.ok(p({ out: 150 }) < p({}) - 0.05, 'unsold goods'); assert.ok(p({ out: 60 }) < p({}) - 0.05, 'lost customers'); b.mt.d = 1.4; assert.ok(p({ out: 140 }) > p({}), 'a plan pays in a boom');
});
test('dearer rivals send you customers, and selling cheap makes them follow', () => {
  const [S, b] = mk('hkd', 'cafe'), d = () => SY.sales(b, 0.2, b.pd).dem, x = d(); b.mt.rv.forEach(r => { r.p = 1.2; }); assert.ok(d() > x * 1.1); b.pd.px = 75; let low = 0; for (let i = 0; i < 6; i++) { SY.prodYear(S, b, { miss: 0 }); low = Math.min(low || 9, ...b.mt.rv.map(r => r.p)); } assert.ok(low <= 0.76, 'followed down to ' + low);
});
test('settings are clamped, and old saves keep their price and advertising', () => {
  const [, b] = mk('hkd', 'pho'); SY.setProd(b, 'px', 999); eq(b.pd.px, 180); SY.setProd(b, 'out', 10); eq(b.pd.out, 0); eq(SY.setProd(b, 'x', 1), null); eq(SY.setProd(b, 'px', NaN), null); delete b.pd; delete b.mt; b.pr = 2; b.mk = 2; SY.prodFix(b); eq(b.pd.px, 110); eq(b.pd.mk, 2); eq(b.pr, undefined);
});
test('the forecast matches what happens, give or take the luck of the year', () => {
  let r = []; for (let i = 0; i < 40; i++) { const [S, b] = mk('cty', 'thucpham', {}, i * 13 + 1), e = SY.prodEst(S, b); b.y = 3; year(S); if (b.cr || !b.last) continue; r.push(b.last.rev / e.rev); } r.sort((a, b) => a - b); const m = r[r.length >> 1]; assert.ok(m > 0.9 && m < 1.15, m);
});
test('software and AI companies pay no tax for four profitable years, then 5%, then 10%', () => {
  const b = { sw: 1 }, t = n => { b.ty = n; return SY.citOf(b, 6e10, 1e9); }; eq(t(0), 0); eq(t(3), 0); eq(t(4), 5e7); eq(t(12), 5e7); eq(t(13), 1e8); eq(t(15), SY.citTax(6e10, 1e9)); eq(SY.citOf({}, 6e10, 1e9), SY.citTax(6e10, 1e9)); eq(SY.citOf(b, 6e10, -1), 0);
});
test('the books say why a software or AI company pays little tax', () => {
  const n = (ty, tax) => (SY.citNote({ ty, tax, profit: 1e9 }) || ['', ''])[0]; eq(n(1, 0), 'Miễn thuế phần mềm, năm 1/4'); eq(n(2, 0), 'Miễn thuế phần mềm, năm 2/4'); eq(n(5, 5e7), 'Giảm một nửa thuế phần mềm, năm 1/9'); eq(n(13, 5e7), 'Giảm một nửa thuế phần mềm, năm 9/9'); eq(n(15, 1e8), 'Thuế phần mềm 10%, năm 15/15'); eq(n(16, 1e8), ''); eq(n(7, 0), '');
  const [S, b] = mk('cty', 'ai', { fund: 1e11 }); let seen = 0; for (let i = 0; i < 12 && S.biz; i++) { const was = b.ty || 0; year(S); if (!S.biz) break; if (b.last.profit > 0) { eq(b.last.ty, was + 1); assert.ok(SY.citNote(b.last)); if (was < 4) eq(b.last.tax, 0); seen++; } else { eq(b.last.ty, undefined); eq(SY.citNote(b.last, b), null); } } assert.ok(seen > 2);
  eq(SY.citNote({ profit: 1e9, tax: 0 }, { sw: 1, ty: 3 })[0], 'Miễn thuế phần mềm, năm 3/4'); const [T, c] = mk('cty', 'thucpham'); year(T); eq(SY.citNote(c.last, c), null);
});
test('an AI company chooses its road; training a large model needs 100bn', () => {
  const [S, b] = mk('cty', 'ai'); eq(b.dir, 0); assert.ok(SY.dirOff(S, b, 2)); eq(SY.setDir(S, b, 2), null); b.eq = 6e9; assert.ok(SY.setDir(S, b, 1)); eq(b.dir, 1); assert.ok(SY.dirOff(S, b, 0), 'once a year'); S.yr = {}; b.eq = 2e11; assert.ok(SY.setDir(S, b, 2)); assert.ok(SY.marOf(S, b) < 0); b.q = 80; b.tech = 5; assert.ok(SY.marOf(S, b) > 0.3); const [T, c] = mk('cty', 'game'); eq(SY.setDir(T, c, 1), null);
});
const deal = (S, b, k, o) => { b.of = []; for (let i = 0; i < 60 && !b.of.length; i++) { S.yr = {}; SY.dealSeek(S, b, k); } Object.assign(b.of[0], o); return b.of[0]; };
test('each contract does what it says', () => {
  for (const k of Object.keys(SY.DEAL).filter(k => !SY.DEAL[k].bad)) { const [S, b] = mk('cty', 'thucpham', { fund: 1e10 }); deal(S, b, k); assert.ok(SY.dealText(S, b, b.of[0])[1].length > 20); const f = b.fund, before = SY.sales(b, 0.1, b.pd), n = b.of[0]; assert.ok(SY.dealSign(S, b, 0), k); eq(b.of.length, 0); eq(b.dl.length, 1); if (n.c) eq(b.fund, f - n.c); const s = SY.sales(b, 0.1, b.pd);
    if (k === 'cung') assert.ok(s.pro > before.pro); if (k === 'don') assert.ok(s.ord > 0 && s.rev > before.rev); if (k === 'phoi' || k === 'cm') assert.ok(s.dem > before.dem); if (k === 'gc') { b.mt.d = 1.9; assert.ok(SY.sales(b, 0.1, b.pd).made > 1.5); }
    for (let i = 0; i < 7 && b.dl.length && S.biz; i++) { b.q = 65; year(S); } eq(b.dl.filter(d => d === n).length, 0, k + ' ends'); }
});
test('at most four at once, one of a kind, and only companies form joint ventures', () => {
  const [S, b] = mk('hkd', 'pho'); eq(SY.dealSeek(S, b, 'jv'), null); deal(S, b, 'cung'); SY.dealSign(S, b, 0); S.yr = {}; assert.ok(SY.seekOff(S, b, 'cung')); const [T, c] = mk('cty', 'thucpham', { fund: 5e10 }); c.dl = [1, 2, 3, 4].map(() => ({ k: 'x', y: 1 })); c.of = [{ k: 'cung', n: 0, y: 3, disc: 0.05, min: 0.8 }]; assert.ok(SY.dealOff(T, c, c.of[0]));
});
test('ending early costs 8% of what is left, no more', () => { const [S, b] = mk('cty', 'thucpham', { fund: 1e10 }); deal(S, b, 'don', { vol: 0.2, pp: 1, y: 2 }); SY.dealSign(S, b, 0); const v = SY.breakFee(S, b, b.dl[0]); assert.ok(Math.abs(v / (SY.rev0(S, b) * 0.2 * 2 * 0.08) - 1) < 0.02); const f = b.fund; SY.dealBreak(S, b, 0); eq(b.fund, f - v); eq(b.dl.length, 0); });
test('a price pact is caught sooner or later and loses more than it earned', () => {
  let caught = 0, gain = 0; for (let s = 1; s <= 60; s++) { const [S, b] = mk('cty', 'thucpham', { fund: 1e12 }, s); b.eq += 1e12; b.of = [{ k: 'gia', n: 0, y: 3 }]; SY.dealSign(S, b, 0); const d = b.dl[0]; let got = 0, lost = 0; for (let i = 0; i < 3 && b.dl.includes(d); i++) { S.biz.q = 65; year(S); got += b.last.d_jv || 0; lost += b.last.d_pen || 0; } if (lost) caught++; gain += got - lost; } assert.ok(caught > 38, 'caught ' + caught); assert.ok(gain < 0, 'it never pays on average');
});
test('a customer who does not pay leaves you a choice, and the money recovered goes to the company', () => {
  for (const k of [0, 1, 2, 3]) { const [S, b] = mk('cty', 'thucpham', { fund: 1e9 }); SY.enqueue(S, 'hd_no', { h: b.h, n: ['công ty', 'company'], v: SY.M(1e9), raw: 1e9 }); const v = SY.view(S); eq(v.id, 'hd_no'); eq(v.choices.length, 4); const c = S.cash; SY.choose(S, k); if (k < 2) eq(S.cash, c); if (k === 1) assert.ok(b.fund > 1.3e9); assert.ok(!S.q.some(q => q.id === 'hd_no')); }
});
