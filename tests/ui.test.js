/* The real screens, drawn and pressed in Node (scripts/ui-play.js): nothing crashes, no hole in the text, no button without a handler, in both languages.
   Also the suggestions and goals: they read the state and never change it, and every place they point to exists. */
const test = require('node:test'), assert = require('node:assert');
const { SY, UI, run, faults, buttons, over, app } = require('../scripts/ui-play.js'), { play } = require('../scripts/sim.js');
const list = f => [...f].map(([k, x]) => x.n + 'x ' + k + ' at ' + x.where + ' seed ' + x.seed + ' after ' + x.trail.slice(-3).join(' > ')).join('\n');

test('random presses on every kind of screen', () => {
  const found = new Map(), seen = {}, T = Date.now(); let i = 1; for (; i <= 14 && Date.now() - T < 30000; i++) run(i * 7, 900, found, seen);
  assert.equal(list(found), ''); assert.ok(Object.keys(seen).filter(k => k.startsWith('panel:')).length > 20, 'screens reached');
});
test('the test itself notices a broken screen', () => {
  UI.k = 1; for (const [h, w] of [['<p>undefined</p>', 'text'], ['<p>NaN</p>', 'text'], ['<p>{n} left</p>', 'text'], ['<div><p>a</p>', 'tags'], ['<button data-a="nope">x</button>', 'handler'], ['<p>as a engineer</p>', 'grammar'], ['<p>&lt;b&gt;4</p>', 'raw tag'], ['<p>in 1 years</p>', 'grammar']]) assert.ok(faults(h).some(f => f.includes(w)), h);
  assert.deepEqual(faults('<p>You give Nghĩa an apple for 1.1 years</p>'), []); UI.k = 0;
});
test('suggestions and goals change nothing, repeat the same answer, and lead somewhere', () => {
  const o = SY.ageUp, bad = []; let n = 0; const kinds = new Set();
  SY.ageUp = S => { const r = o(S); if (!S.alive) return r; const j = JSON.stringify(S), a = SY.tips(S, {}), g = SY.goalsNow(S, {}); if (JSON.stringify(S) !== j) bad.push('changed the state at ' + S.age); if (JSON.stringify(SY.tips(S, {})) !== JSON.stringify(a)) bad.push('two answers'); assert.ok(a.length <= 3);
    for (const x of a) { n++; kinds.add(x.k); for (const t of [x.l, x.s]) if (!Array.isArray(t) || t.length !== 2 || /undefined|NaN|\{|[\u2013\u2014]/.test(t.join())) bad.push(x.k + ' ' + JSON.stringify(t)); if (!UI.on[x.a]) bad.push('no action ' + x.a); if (x.a === 'open' && !UI.panels[x.v.split('|')[0]]) bad.push('no panel ' + x.v); if (x.a === 'do' && SY.acts(S).find(q => q.id === x.v).off) bad.push('closed ' + x.v); }
    for (const x of g) if (S.ach.includes(x.k)) bad.push('goal already reached ' + x.k); return r; };
  try { for (let i = 1; i < 14; i++) play(i * 17, ['average', 'random', 'owner'][i % 3]); } finally { SY.ageUp = o; }
  assert.deepEqual(bad.slice(0, 5), []); assert.ok(n > 1000 && kinds.size >= 10, n + ' ' + [...kinds]);
});
test('every milestone has a goal with a hint, and nothing illegal or addictive is ever suggested', () => {
  assert.deepEqual(Object.keys(SY.GOALS).sort(), Object.keys(SY.ACH).sort()); for (const k in SY.GOALS) { const [a, z, h] = SY.GOALS[k]; assert.ok(a <= z && h.length === 2 && h[0] && h[1], k); }
  UI.res = null; for (const age of [18, 25, 40]) { const S = SY.create({ seed: 4 }); S.age = age; S.q = []; S.edu.grade = 0; S.edu.lv = 'done'; S.cash = 1e9; S.log = [{ a: age, y: 2026 + age, i: [] }]; UI.S = S; UI.pan = { id: 'act', v: 'top' }; UI.draw(); const ids = buttons(over()).map(b => b.v || ''); assert.ok(!ids.some(v => /^(x_|d_|t_)|veso|thammy/.test(v.replace('actopt|', ''))), ids.join()); UI.pan = { id: 'act', v: 'law' }; UI.draw(); assert.ok(buttons(over()).some(b => /^d_/.test(b.v))); }
  UI.S = UI.pan = null;
});
test('entering university full time ends a full-time job', () => {
  const S = SY.create({ seed: 8 }); S.age = 22; S.year = 2048; S.q = []; S.edu.grade = 0; S.edu.lv = 'done'; S.log = [{ a: 22, y: 2048, i: [] }]; const b = SY.makeBoard(S)[0]; SY.takeJob ? SY.takeJob(S, b) : S.job = { k: 'private', o: b.o, e: b.e, lv: 0, y: 1, gross: 1e7, prov: S.me.p };
  assert.ok(S.job); SY.enrol(S, 0, 0, 0); assert.equal(S.job, null); assert.ok(S.edu.uni); assert.ok(S.log[0].i.some(x => /học chính quy/.test(x.t[0])));
});
test('sentences fit the word they are given', () => {
  const X = SY.X; assert.equal(X('', 'as a {j}', { j: 'AI engineer' })[1], 'as an AI engineer'); assert.equal(X('', 'a {j}', { j: 'UI/UX designer' })[1], 'a UI/UX designer'); assert.equal(X('', 'a {j}', { j: 'university' })[1], 'a university'); assert.equal(X('', 'a {j}', { j: '8.5m' })[1], 'an 8.5m');
  assert.equal(X('chữ {t}.', 'says {t}.', { t: ['TS.', 'Dr.'] }).join(), 'chữ TS.,says Dr.'); assert.equal(X('', '{n} years', { n: 1 })[1], '1 year'); assert.equal(X('', '{n} years', { n: 21 })[1], '21 years'); assert.equal(X('{x}', '{x}', {})[0], '{x}');
});
