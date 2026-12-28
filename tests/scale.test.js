/* How big a company can start and grow. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const rich = (cash, o) => { const S = SY.create({ seed: 9, prov: 0 }); S.age = 40; S.year += 40; S.q = []; S.edu.lv = 'done'; S.log = [{ a: 40, y: S.year, i: [] }]; S.cash = cash; S.inv.dep = 0; return Object.assign(S, o); };
test('a company can start with 100bn, paid in full by the owner', () => {
  for (const i of SY.CO.keys()) { const S = rich(1.2e11), b = SY.openBiz(S, 'cty', i, { cap: 1e11 }); eq(S.cash, 2e10); eq(S.loans.length, 0); eq(b.eq, 1e11); eq(b.fund, 1e10); assert.ok(b.g > 4 && b.g === b.kf); assert.match(S.log[0].i.at(-1).t[0], /với 100 tỷ vốn/); JSON.parse(JSON.stringify(S)); }
});
test('without a choice nothing changes, and you cannot start with money you do not have', () => {
  const S = rich(2e10), b = SY.openBiz(S, 'cty', 0), c = b.cap; eq(b.g, 1); eq(b.eq, c); eq(S.cash, 2e10 - c);
  const T = rich(2e10), x = SY.openBiz(T, 'cty', 0, { cap: 1e12 }); eq(x.eq, 2e10); eq(T.cash, 0); eq(T.loans.length, 0);
  const H = rich(1e11), h = SY.openBiz(H, 'hkd', 0, { cap: 5e10 }); eq(h.eq, h.cap, 'a household business stays at its usual size');
});
test('gold and shares are sold when cash is short', () => { const S = rich(1e10); S.inv.gold = 5e10; S.inv.stock = 5e10; const m = SY.openMax(S, 5e8); assert.ok(m > 1e11 && m < 1.1e11); const b = SY.openBiz(S, 'cty', 0, { cap: 1e11 }); eq(b.eq, 1e11); assert.ok(S.cash >= 0 && S.inv.gold + S.inv.stock < 1.1e10); eq(S.loans.length, 0); });
test('all at once or bit by bit gives the same size', () => {
  const S = rich(2e11), a = SY.openBiz(S, 'cty', 2, { cap: 1e11 }); SY.capMove(S, a, 'exp', a.fund);
  const T = rich(2e11), b = SY.openBiz(T, 'cty', 2); while (b.eq < 1e11) { SY.capMove(T, b, 'in', Math.min(2e10, 1e11 - b.eq)); SY.capMove(T, b, 'exp', b.fund); } SY.capMove(T, b, 'exp', b.fund);
  assert.ok(Math.abs(a.g / b.g - 1) < 0.03, a.g + ' ' + b.g);
});
test('more capital always means more size but less for each đồng, and size turns back into capital', () => {
  for (const i of SY.CO.keys()) { const b = { k: 'cty', i, cap: SY.CO[i].cap }; let pg = 0, pr = 9; for (let K = b.cap; K < 2e13; K *= 1.7) { const g = SY.sizeOf(b, K), r = g / K * b.cap; assert.ok(g > pg && r <= pr + 1e-9); assert.ok(Math.abs(SY.capOf(b, g) / K - 1) < 1e-6); pg = g; pr = r; } }
});
test('a company rich in assets sells some and shrinks instead of closing', () => {
  let n = 0; for (let s = 1; s < 40; s++) { const S = rich(1e11), b = SY.openBiz(S, 'cty', 0, { cap: 1e11 }); Object.assign(b, { y: 4, neg: 1, cr: 1, q: 25, fund: 0 }); b.eq = 9e10; S.r = s * 77; S.cash = 0; S.age++; S.year++; S.yr = {}; const g = b.g; SY.bizYears(S, SY.G(S)); assert.ok(S.biz, 'still open'); const i = S.q.findIndex(q => q.id === 'b_can'); if (i < 0) continue; n++; S.q = [S.q[i]]; const v = SY.view(S), k = v.choices.findIndex(c => /Bán bớt tài sản/.test(c.label[0])); assert.ok(k >= 0); const e = b.eq, g1 = b.g; SY.choose(S, k); assert.ok(S.biz && b.g < g1 && b.eq < e && b.eq > 5e10); eq(S.cash, 0); }
  assert.ok(n > 5, 'seen ' + n);
});
test('opening big and selling at once loses money', () => { for (const i of SY.CO.keys()) { const S = rich(1e11); SY.openBiz(S, 'cty', i, { cap: 1e11 }); SY.sellBiz(S); assert.ok(S.cash < 9.5e10); } });
test('branches have no cap: many at once, limited by money, one round a year, and opening too fast hurts', () => {
  const S = rich(1.1e12), i = SY.CO.findIndex(c => c.id === 'nhahang'), b = SY.openBiz(S, 'cty', i, { cap: 1e11 }); Object.assign(b, { y: 3, q: 80, br: 200, fund: 1e12 }); b.eq += 1e12; const g = b.g, u = Math.round(b.cap * 0.7 / 1e6) * 1e6, f = b.fund;
  assert.ok(SY.doBiz(S, b, 'br500')); eq(b.br, 700); eq(b.fund, f - Math.round(b.cap * 0.7 * 500 / 1e6) * 1e6); assert.ok(b.g > g * 2); eq(b.q, 68); assert.ok(SY.bizActs(S, b).filter(a => /^br/.test(a.id)).every(a => a.off), 'once a year');
  S.yr = {}; const q = b.q; assert.ok(SY.doBiz(S, b, 'br')); eq(b.br, 701); eq(q - b.q, 1); S.yr = {}; b.fund = u * 6; const ids = SY.bizActs(S, b).filter(a => /^br/.test(a.id)).map(a => a.id); assert.deepStrictEqual(ids, ['br', 'br5']); eq(SY.doBiz(S, b, 'br20'), null);
  const H = rich(1e11), h = SY.openBiz(H, 'hkd', 0); Object.assign(h, { y: 3, q: 80, br: 4 }); assert.deepStrictEqual(SY.bizActs(H, h).filter(a => /^br/.test(a.id)).map(a => !!a.off), [true]);
});
