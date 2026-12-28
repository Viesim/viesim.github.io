/* Going back one year, from an ordinary year, after skipping ahead, after a reload and after death. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, { SY, UI, faults, over, app } = require('../scripts/ui-play.js');
const life = (seed, to) => { UI.start(SY.create({ seed, prov: 0 })); let g = 0; while (UI.S.alive && UI.S.age < to && g++ < 900) step(); return UI.S; };
const step = () => { const S = UI.S; UI.res = UI.pan = null; if (!S.q.length) return UI.on.age(); const v = SY.view(S); if (!v) return; if (v.ui) { S.q.shift(); return; } UI.on.pick(String(Math.max(0, v.choices.findIndex(c => !c.off)))); };
const clean = S => { const x = JSON.parse(JSON.stringify(S)); delete x.bk; delete x.goal; x.fl = Object.assign({}, x.fl); delete x.fl.ended; x.log.at(-1).i = x.log.at(-1).i.filter(i => !/already lived this year/.test(i.t[1])); return x; };
test('it returns to the start of the year before, exactly as it was', () => {
  life(11, 20); let at20 = null; const o = UI.mark; UI.mark = S => { o(S); }; at20 = JSON.parse(UI.store.get('undo').l.at(-1).s); eq(at20.age, 20); let g = 0; while (UI.S.age < 21 && g++ < 50) step(); UI.S.cash += 777; UI.on.undo();
  eq(UI.S.age, 20); eq(UI.S.bk, 1); assert.deepEqual(clean(UI.S), clean(at20)); eq(UI.S.log.at(-1).a, 20); assert.match(JSON.stringify(UI.S.log.at(-1)), /already lived this year/); eq(UI.store.get('save').age, 20);
});
test('only one year is remembered, and living on makes it available again', () => {
  life(12, 25); UI.on.undo(); eq(UI.S.age, 24); eq(UI.undoTo(UI.S), null); UI.on.undo(); eq(UI.S.age, 24); UI.pan = { id: 'undo' }; for (const k of [0, 1]) { UI.k = k; UI.draw(); assert.deepEqual(faults(over()), []); assert.ok(!/data-a="undo"/.test(over())); }
  UI.pan = null; UI.draw(); let g = 0; while (UI.S.age < 25 && g++ < 60) step(); UI.on.undo(); eq(UI.S.age, 24); eq(UI.S.bk, 2);
});
test('the same choices bring the same year, a different one can change it', () => {
  life(13, 30); const run = () => { let g = 0; while (UI.S.alive && UI.S.age < 30 && g++ < 60) step(); return clean(UI.S); }; UI.on.undo(); const a = run(); UI.on.undo(); const b = run(); assert.deepEqual(a, b);
});
test('after skipping ahead it goes back one year, not to where the skip began', () => { life(14, 32); UI.S.q = []; let g = 0; const from = UI.S.age; while (UI.S.age < from + 3 && g++ < 40) { UI.S.q = []; UI.on.skip(); } const a = UI.S.age; UI.on.undo(); eq(UI.S.age, a - 1); });
test('it still works after closing and reopening the game, and never mixes two lives', () => {
  life(15, 22); UI.on.home(); UI.on.cont(); eq(UI.S.age, 22); assert.ok(UI.undoTo(UI.S)); const old = UI.S; UI.start(SY.create({ seed: 99, prov: 3 })); eq(UI.undoTo(UI.S), null); eq(UI.undoTo(old), null); UI.on.giveup(); eq(UI.store.get('undo'), null);
});
test('after death you live again, the collection is put back, and the life is counted once', () => {
  const hits = [], h = UI.hit; UI.hit = e => hits.push(e); try { life(16, 40); UI.goal0 = 0; const g0 = JSON.stringify(UI.gal()), a = UI.S.age; UI.S.alive = false; UI.S.cause = UI.S.cause || ['Tuổi già', 'Old age']; UI.S.q = []; UI.on.pick('0'); const g1 = UI.gal(); eq(g1.l.length, JSON.parse(g0).l.length + 1);
    for (const k of [0, 1]) { UI.k = k; UI.draw(); assert.match(app(), /data-v="undo"/); UI.pan = { id: 'undo' }; UI.draw(); assert.deepEqual(faults(over()), []); UI.pan = null; }
    UI.on.undo(); assert.ok(UI.S.alive); eq(UI.S.age, a - 1); eq(JSON.stringify(UI.gal()), g0); UI.S.alive = false; UI.S.cause = ['Tuổi già', 'Old age']; UI.S.q = []; UI.on.pick('0'); eq(UI.gal().l[0].b, 1); eq(hits.filter(x => x === 'life-end').length, 1); eq(hits.filter(x => x === 'life-start').length, 1);
    UI.k = 1; UI.draw(); assert.match(app(), /Went back in time once/); UI.pan = { id: 'gallery' }; UI.draw(); assert.match(over(), /went back 1/); assert.deepEqual(faults(over()), []); } finally { UI.hit = h; }
});
test('a full browser store keeps the main save and gives up the copy', () => {
  life(17, 18); const s = localStorage.setItem; localStorage.setItem = (k, v) => { if (k === 'syll.undo') throw new Error('full'); s(k, v); }; try { let g = 0; while (UI.S.age < 19 && g++ < 40) step(); eq(UI.store.get('save').age, 19); eq(UI.store.get('undo'), null); assert.ok(UI.undoTo(UI.S), 'still there until the page closes'); } finally { localStorage.setItem = s; }
});
