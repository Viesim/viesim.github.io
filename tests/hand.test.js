/* Handing a business to family while alive, and passing the business itself on after death. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const copy = S => JSON.parse(JSON.stringify(S));
const owner = (o, kids) => {
  const S = SY.create({ seed: 21 }); S.age = 60; S.year = 2086; S.log = [{ a: 60, y: 2086, i: [] }]; S.edu.grade = 0; S.edu.lv = 'done'; S.cash = 5e10; S.rel = []; S.pid = 0; S.fut = []; S.q = []; S.st.rep = 60;
  for (const [n, sex, age] of kids || [['Lê Văn Nối', 'M', 32], ['Lê Thị Khác', 'F', 30]]) S.rel.push(SY.person(S, 'child', { n, sex, age, iq: 55, c: 60 }));
  const b = SY.openBiz(S, 'cty', 0); Object.assign(b, { y: 5, q: 70, g: 2, eq: 4e9, val: 6e9, last: { rev: 5e9, profit: 1.5e9, net: 1.2e9 } }, o); S.cash = 1e8; S.job = null; S.q = []; return S;
};
test('any adult relative can take over at any age of the owner, and the owner can take it back', () => {
  const S = owner(), b = S.biz, [k] = SY.handWho(S); S.age = 84; eq(SY.handOff(S, b), null); const c = S.cash; assert.ok(SY.handBiz(S, b, k.id)); eq(b.by, k.id); eq(b.off, 1); eq(S.biz, null); assert.ok(SY.allBiz(S).includes(b)); eq(S.cash, c, 'nothing is sold');
  eq(SY.handBiz(S, b, k.id), null); eq(SY.backOff(S, b), null); assert.ok(SY.backBiz(S, b)); eq(S.biz, b); eq(b.by, undefined); eq(b.off, 0); eq(SY.allBiz(S).filter(x => x === b).length, 1);
  S.job = { k: 'private' }; SY.handBiz(S, b, k.id); assert.ok(SY.backOff(S, b)); assert.doesNotThrow(() => JSON.stringify(S));
});
test('a spouse or a sibling will do; children under 18, the distant and the dead will not', () => {
  const S = owner({}, [['Lê Bé', 'M', 10]]); eq(SY.handWho(S).length, 0); eq(SY.handNext(S), null); S.rel.push(SY.person(S, 'sib', { n: 'Lê Em', sex: 'F', age: 50, c: 60 }), SY.person(S, 'spouse', { n: 'Trần Bạn', sex: 'F', age: 58, c: 80 })); assert.deepEqual(SY.handWho(S).map(r => r.role), ['spouse', 'sib']);
  S.rel[2].c = 10; eq(SY.handWho(S).length, 1); S.rel[1].alive = false; eq(SY.handWho(S).length, 0);
});
test('when the relative dies or leaves, a manager steps in and the business stays', () => {
  const S = owner(), b = S.biz; SY.handBiz(S, b, S.rel[0].id); S.rel[0].alive = false; SY.handCheck(S); eq(b.by, undefined); eq(b.off, 1); assert.ok(SY.allBiz(S).includes(b)); assert.ok(SY.backBiz(S, b));
});
test('retirement offers to hand it over, and a public job does not force a sale once family runs it', () => {
  const S = owner(); S.si = { y: 20, sum: 20 * 1e7, un: 0, unBase: 0 }; SY.enqueue(S, 'm_nghihuu', {}); const v = SY.view(S), i = v.choices.findIndex(c => /hand the business to/.test(c.label[1])); assert.ok(i >= 0); SY.choose(S, i); assert.ok(S.ret); eq(SY.allBiz(S).length, 1); eq(SY.allBiz(S)[0].by, S.rel[0].id);
});
test('the heir receives the company itself: whole, or with the others as co-owners', () => {
  const S = owner(); S.alive = false; const E = SY.estate(S), row = E.rows[0], got = row.v - row.tax, b = S.biz; assert.ok(got < b.val * 0.6); const N = SY.heirLife(S, row.key), h = SY.heirBiz(N); assert.ok(h); assert.ok(Math.abs(h.own - got / b.val) < 0.01); eq(h.val, got); assert.ok(!h.off && N.biz === h || N.job); eq(h.fund, b.fund, 'its money comes along');
  const W = owner(); W.will = { p: { [W.rel[0].id]: 100 }, ch: 0 }; W.alive = false; const r = SY.estate(W).rows.find(x => x.id === W.rel[0].id), M = SY.heirLife(W, r.key), w = SY.heirBiz(M); eq(w.own, 1); assert.match(SY.heirBizText(W, r.v - r.tax, 32)[0][1], /./);
  const Z = owner({ by: 1, off: 1 }); Z.more = [Z.biz]; Z.biz = null; Z.alive = false; assert.ok(SY.heirBiz(SY.heirLife(Z, SY.estate(Z).rows[1].key)), 'also when a relative was running it');
});
test('a child under 18 keeps the company under a manager, saves the profit, and is asked at 18', () => {
  const S = owner({}, [['Lê Bé', 'M', 12]]); S.rel.push(SY.person(S, 'spouse', { n: 'Trần Bạn', sex: 'F', age: 50, c: 80 })); S.alive = false; const row = SY.estate(S).rows.find(x => x.id === S.rel[0].id), N = SY.heirLife(S, row.key), b = SY.allBiz(N)[0]; assert.ok(b && b.gu && b.off); eq(N.biz, null); assert.ok(SY.backOff(N, b));
  const d = N.inv.dep; b.q = 80; SY.bizYears(N, SY.G(N)); if (b.last.mine > 0) eq(N.inv.dep - d, b.last.mine);
  N.age = 18; N.edu.lv = 'done'; N.edu.grade = 0; N.q = []; SY.handCheck(N); eq(N.q[0].id, 'b_lon'); const v = SY.view(N); assert.ok(!v.choices[1].off); SY.choose(N, 1); eq(N.biz, b); eq(b.off, 0);
});
