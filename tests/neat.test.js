/* The tidier screens: the diary folded into decades, career cards first, businesses in groups, goals with progress, the life card. */
const test = require('node:test'), assert = require('node:assert');
const { SY, UI, faults, buttons, over, app } = require('../scripts/ui-play.js'), { play } = require('../scripts/sim.js');
const life = (s, m) => { const r = play(s, m); return r.S || r; }, grown = age => { const S = SY.create({ seed: 5 }); S.age = age; S.year = 2026 + age; S.q = []; S.edu.grade = 0; S.edu.lv = 'done'; S.cash = 9e8; S.yr = {}; S.log = [{ a: age, y: S.year, i: [] }]; return S; };
const draw = (S, pan) => { UI.S = S; UI.res = null; UI.pan = pan; UI.draw(); return over() || app(); };

test('folding the diary loses no line, keeps the last five years open and marks the big moments', () => {
  for (const s of [3, 8, 15]) {
    const S = life(s, s % 2 ? 'random' : 'average'), j = JSON.stringify(S), F = SY.folds(S, 5, 5); assert.equal(JSON.stringify(S), j);
    assert.deepEqual(F.old.flatMap(g => g.ys).concat(F.now), S.log); assert.ok(F.now.every(y => !F.old.length || y.a > S.age - 5));
    for (const g of F.old) { assert.ok(g.big.length <= 5); assert.equal(g.n, g.ys.reduce((n, y) => n + y.i.length, 0)); g.big.forEach((b, i) => assert.ok(b.a >= g.a && b.a <= g.z && (!i || b.a >= g.big[i - 1].a))); }
  }
  const S = grown(12); S.log = [10, 11, 12].map(a => ({ a, y: 2026 + a, i: [] })); assert.equal(SY.folds(S, 5, 5).old.length, 0);
});
test('a decade opens and closes, and the choice does not leak into the next life', () => {
  let S = null; for (let s = 1; s < 60 && !S; s++) { const x = life(s, 'average'); if (x.age > 45) S = x; } S = JSON.parse(JSON.stringify(S)); S.alive = true; S.q = []; UI.dec = {}; UI.k = 0; draw(S, null);
  const b = buttons(app()).find(x => x.a === 'dec'), n = app().length; assert.ok(b); UI.on.dec(b.v); assert.ok(app().length > n); assert.equal(faults(app()).join(), ''); UI.on.dec(b.v); assert.equal(app().length, n); UI.on.dec(b.v); UI.put(grown(20)); assert.deepEqual(UI.dec, {});
});
test('every business is in exactly one group, and both kinds can be reached', () => {
  const l = SY.BIZG.flatMap(g => g.l), all = [...SY.BIZ, ...SY.CO].map(x => x.id); assert.deepEqual([...l].sort(), [...all].sort());
  const S = grown(30); for (const k of [0, 1]) for (const kind of ['hkd', 'cty']) { UI.k = k; const seen = new Set(); UI.bzk = kind; UI.bzg = null; draw(S, { id: 'biz' }); for (const x of buttons(over()).filter(b => b.a === 'bzg')) { UI.on.bzg(x.v); assert.equal(faults(over()).join(), ''); buttons(over()).filter(b => b.a === 'openbiz' || b.a === 'newco').forEach(b => seen.add(b.v)); } assert.ok(seen.size > 8, kind); }
  UI.k = 0; UI.bzk = UI.bzg = null;
});
test('what you live on is the first card, with this year\'s moves on it', () => {
  const S = grown(23); S.age = 11; S.edu.grade = 6; SY.spStart(S, 'fb'); S.age = 23; S.edu.grade = 0; Object.assign(S.sp, { sk: 78, cap: 88, fit: 74 }); S.sp.of = [{ id: 'vl', pl: 0, w: 620e6, fee: 15e8, y: 2 }]; SY.spSign(S, 0); S.yr = {}; S.q = [];
  const h = draw(S, { id: 'work' }), i = h.indexOf('class="box"'), first = h.slice(i, h.indexOf('</section>', i)); assert.match(first, /Bóng đá/); assert.ok(buttons(first).some(b => b.a === 'spact')); assert.equal(faults(h).join(), '');
  const left = SY.spLeft(S); UI.on.spact(buttons(first).find(b => b.a === 'spact').v); assert.equal(SY.spLeft(S), left - 1); assert.equal(UI.pan.id, 'work');
});
test('goals: three on top, the rest one tap away, and progress matches the state', () => {
  const S = grown(40); S.si.y = 12; const p = SY.goalProg(S, 'luonghuu'); assert.equal(p.p, 0.8); assert.equal(p.t[0], '12/15 năm đóng'); assert.equal(SY.goalProg(S, 'casi'), null);
  UI.gall = false; const n = buttons(draw(S, { id: 'goals' })).filter(b => b.a === 'goal').length; assert.equal(n, 3); UI.on.goalall(); assert.equal(buttons(over()).filter(b => b.a === 'goal').length, SY.goalsNow(S).length); UI.gall = false;
  S.goal = 'nha'; assert.equal(SY.goalsNear(S, {}, 3)[0][0].k, 'nha');
  for (const s of [2, 9]) { const L = life(s, 'average'); for (const k in SY.GOALS) { const x = SY.goalProg(L, k); if (x) assert.ok(x.p >= 0 && x.p <= 1 && x.t.every(z => !/undefined|NaN|\{/.test(z)), k); } }
});
test('the life card has a full set of lines in both languages', () => {
  for (const s of [2, 4, 7]) { const S = life(s, 'random'); for (const k of [0, 1]) { const l = SY.cardLines(S, k); assert.equal(l.length, 4); for (const r of l) assert.ok(r.every(x => typeof x === 'string' && x && !/undefined|NaN|\{|—/.test(x)), r.join()); }
    S.alive = false; for (const k of [0, 1]) { UI.k = k; assert.equal(faults(draw(S, { id: 'card' })).join(), ''); } UI.k = 0; }
});
