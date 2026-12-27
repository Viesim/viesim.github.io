/* Adopting a child: who may, how the child joins the family, and that nothing about birth is counted. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0, q: 3, sex: 'F' }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = 'done'; S.edu.grade = 0; S.edu.exam = { pass: 1, hb: 7, subs: [], sc: {} }; S.cash = 5e8; S.yr = {}; S.log = [{ a: age, y: S.year, i: [] }]; S.st.hp = 75; S.st.rep = 60; S.rel = S.rel.filter(r => r.role !== 'spouse' && r.role !== 'partner'); return S; };
const wed = (S, age, o) => { const r = SY.person(S, 'spouse', Object.assign({ n: 'Trần Văn Chồng', sex: 'M', age, c: 80 }, o)); S.rel.push(r); return r; };
const act = S => SY.acts(S).find(a => a.id === 'connuoi'), kids = S => S.rel.filter(r => r.role === 'child');
const meet = (S, v) => { const r = SY.doAct(S, 'connuoi', v); assert.ok(r); assert.equal(S.q[0].id, 'ad_gap'); return S.q[0].p; };

test('the law\'s conditions decide who may adopt', () => {
  assert.equal(act(life(1, 40)).off, null); assert.ok(!act(life(1, 20)));
  const no = (f, w) => { const S = life(1, 40); f(S); assert.ok(SY.adoptOff(S), w); };
  no(S => { S.fl.record = 38; }, 'record'); no(S => { S.fl.con = 30; }, 'conviction'); no(S => { S.fl.drug = 1; }, 'drugs'); no(S => { S.fl.treo = 45; }, 'probation'); no(S => { S.st.hp = 20; }, 'health'); no(S => { S.st.rep = 30; }, 'character'); no(S => { S.cash = 1e6; }, 'means'); no(S => wed(S, 38, { c: 20 }), 'the spouse says no');
  assert.ok(!SY.adoptOff(life(1, 80)), 'no upper age in the law');
});
test('both parents are at least 20 years older than the child', () => {
  assert.deepEqual(SY.adoptAges(life(1, 23)).map(x => x.v), ['1']); assert.deepEqual(SY.adoptAges(life(1, 40)).map(x => x.v), ['1', '4', '7', '12']);
  const S = life(1, 40); wed(S, 25); assert.deepEqual(SY.adoptAges(S).map(x => x.v), ['1', '4']);
  for (let s = 1; s < 80; s++) { const A = life(s, 21 + s % 20); if (SY.adoptOff(A)) continue; for (const o of SY.adoptAges(A)) assert.ok(SY.adoptFind(A, o.v).a <= A.age - 20); }
});
test('the child joins the family with the name you chose, and has rights, looks and talent of their own', () => {
  const S = life(3, 38), sp = wed(S, 40), p = meet(S, '1'), money = S.cash; assert.equal(money, 5e8 - SY.ADFEE);
  assert.ok(SY.choose(S, 0)); const [r] = kids(S); assert.ok(r); assert.equal(r.age, p.a); assert.equal(r.n.split(' ')[0], 'Trần'); assert.equal(r.co, sp.id); assert.match(SY.kin(r)[0], /nuôi/); assert.ok(S.ach.includes('connuoi') && S.ach.includes('lambome')); assert.ok(r.look);
  const K = life(3, 38); const q = meet(K, '4'); SY.choose(K, 1); assert.equal(kids(K)[0].n, q.nm); assert.equal(kids(K)[0].co, undefined);
  const N = life(3, 38); meet(N, '1'); SY.choose(N, 2); assert.equal(kids(N).length, 0);
});
test('from seven on the child has a say', () => {
  let yes = 0, n = 0; for (let s = 1; s <= 150; s++) { const S = life(s, 45); if (SY.adoptOff(S)) continue; meet(S, '12'); SY.choose(S, 0); n++; yes += kids(S).length; } assert.ok(yes > n * 0.65 && yes < n * 0.93, yes + '/' + n);
  for (let s = 1; s <= 40; s++) { const S = life(s, 45); meet(S, '4'); SY.choose(S, 0); assert.equal(kids(S).length, 1); }
});
test('an adopted child inherits like a birth child and can carry the story on', () => {
  const S = life(5, 60); S.rel = []; SY.adopt(S, { nm: 'Lê Thị An', n: 'An', sex: 'F', a: 10 }, 1); S.rel.push(SY.person(S, 'child', { n: 'Lê Văn Bình', sex: 'M', age: 20, iq: 60 }));
  const E = SY.estate(S), v = E.rows.map(x => x.v); assert.equal(v.length, 2); assert.ok(Math.abs(v[0] - v[1]) < 2);
  assert.match(SY.tree(S).root.k.concat(SY.tree(S).root).map(x => x.rel[0]).join() , /Con gái nuôi/);
  S.alive = false; const h = SY.heirs(S).find(x => x.n === 'Lê Thị An'); assert.ok(h); const N = SY.heirLife(S, h.key); assert.equal(N.me.n, 'Lê Thị An'); assert.ok(N.st.bea > 0); assert.ok(SY.ageUp(N));
});
test('birth allowances and leave count birth children only', () => {
  const S = life(6, 30), T = life(6, 30); wed(S, 32); wed(T, 32); SY.adopt(S, { nm: 'Lê An', n: 'An', sex: 'F', a: 3 }, 0); const a = S.cash, b = T.cash; SY.baby(S); SY.baby(T); assert.equal(S.cash - a, T.cash - b);
});
test('stories of adopted children: only for them, clean text, every answer works', () => {
  const ev = Object.values(SY.EV).filter(e => /^ad_/.test(e.id)); assert.ok(ev.length >= 10); const BAD = /\{\w+\}|undefined|NaN|\[object|[\u2014\u2013]/;
  const plain = life(8, 50); plain.rel.push(SY.person(plain, 'child', { n: 'Lê Văn Bình', sex: 'M', age: 10 })); const g0 = SY.G(plain);
  for (const e of ev) if (!e.chain) assert.ok(!e.when(plain, g0), e.id);
  let met = 0;
  for (const e of ev) for (const a of [5, 9, 13, 20]) for (const i of e.c ? e.c.map((_, i) => i) : [0]) {
    const S = life(9, 50); SY.adopt(S, { nm: 'Lê Thị An', n: 'An', sex: 'F', a }, 0); const g = SY.G(S), r = kids(S)[0];
    if (!e.chain && !e.when(S, g)) continue;
    const p = e.p ? e.p(S, g) : e.id === 'ad_gap' ? SY.adoptFind(S, '4') : Object.assign(SY.clanWho(S, r), { me: ['mẹ', 'Mum'] });
    if (!e.c) { const t = e.f(S, g, p); assert.ok(!BAD.test(t.join())); met++; continue; }
    S.q = []; SY.enqueue(S, e.id, p); const v = SY.view(S); assert.ok(!BAD.test(JSON.stringify([v.t, v.d, v.choices.map(c => c.l)])), e.id); SY.choose(S, i); assert.ok(!BAD.test(S.log[0].i.map(x => x.t.join()).join())); assert.deepEqual(JSON.parse(JSON.stringify(S)), S); met++;
  }
  assert.ok(met >= 40, String(met));
});
