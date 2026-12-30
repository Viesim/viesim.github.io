/* Farming: where each crop grows, waiting years, weather, state support, selling, and money adding up. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, prov: 0 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : S.edu.lv; S.edu.grade = 0; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const next = S => { S.yr = {}; S.age++; S.year++; S.q = []; S.log = [{ a: S.age, y: S.year, i: [] }]; };
const texts = S => S.log.flatMap(y => y.i.map(x => x.t[1])).join(' | ');

const farm = (seed, c, ha, o) => { const S = life(seed, 30, o); S.me.p = SY.CROP[c].at ? SY.CROP[c].at[0] : 31; S.cash = 9e9; assert.ok(SY.farmStart(S, c, ha || 2), c); return S; };
test('crops only grow where they grow', () => {
  assert.ok(SY.farmAt('lua', 0)); assert.ok(!SY.farmAt('sau', 0), 'no durian in Hanoi'); assert.ok(SY.farmAt('caphe', 23), 'coffee in Đắk Lắk'); assert.ok(SY.farmAt('tom', 33), 'shrimp in Cà Mau'); assert.ok(!SY.farmAt('tom', 25), 'no shrimp in Lâm Đồng');
  const S = life(1, 30); assert.equal(SY.farmStart(S, 'sau', 1), null); assert.equal(SY.farmStart(life(1, 15), 'lua', 1), null, 'too young');
});
test('the yearly result adds up and lands in cash', () => {
  for (const c of SY.CROPS) for (let i = 1; i <= 8; i++) { const S = farm(i, c); const v = S.cash; next(S); SY.farmYear(S); const l = S.farm.last; assert.equal(l.net, l.rev + l.ins + l.aid - l.cost); assert.ok(Math.abs(S.cash - v - l.net) < 1); }
});
test('newly planted trees give nothing at first', () => {
  const S = farm(2, 'sau', 1); S.farm.y = 0; for (let i = 0; i < 4; i++) { next(S); SY.farmYear(S); assert.equal(S.farm.last.rev, 0); } next(S); SY.farmYear(S); assert.ok(S.farm.last.rev > 0, 'fruit in year five');
});
test('state support follows Decree 9/2025 and is only for bad weather', () => {
  assert.deepEqual(SY.FAID.lua, [10e6, 5e6]); assert.deepEqual(SY.FAID.sau, [20e6, 10e6]); assert.equal(SY.FAID.tom, null);
  let n = 0; for (let i = 1; i <= 80; i++) { const S = farm(i, 'lua', 3); for (let y = 0; y < 5; y++) { next(S); SY.farmYear(S); const l = S.farm.last; if (l.aid) { n++; assert.ok(l.dm >= 30); assert.equal(l.aid, (l.dm > 70 ? 10e6 : 5e6) * 3); } } } assert.ok(n > 10);
});
test('the export channel needs certification and the cooperative needs joining', () => {
  const S = farm(3, 'rau', 1); assert.equal(SY.farmSell(S, 'xk'), null); assert.equal(SY.farmSell(S, 'htx'), null); assert.ok(SY.doFarm(S, 'htx')); assert.equal(S.farm.sell, 'htx'); assert.ok(SY.farmSell(S, 'lai'));
});
test('land you buy is an asset you can sell, and the farm shrinks with it', () => {
  const S = farm(4, 'lua', 1); S.cash = 5e10; const w = SY.netWorth(S); assert.ok(SY.doFarm(S, 'mua')); assert.equal(SY.farmOwn(S, 31), 1); assert.ok(w - SY.netWorth(S) < w * 0.01); const a = SY.farmArea(S); SY.sell(S, 0); assert.ok(SY.farmArea(S) < a || a === 1); 
});
test('full time leaves the job, a job makes it part time, moving abroad ends it', () => {
  const S = farm(5, 'caphe'); S.job = { k: 'private', o: 0, lv: 0, gross: 12e6, y: 1 }; assert.ok(SY.farmFull(S)); assert.equal(S.job, null); assert.ok(SY.farmFt(S)); assert.match(SY.nowLine(S)[1], /Farmer/); S.job = { k: 'private', o: 0, lv: 0, gross: 12e6, y: 1 }; next(S); SY.farmYear(S); assert.equal(S.farm.ft, 0); S.abroad = { c: 'jp' }; next(S); SY.farmYear(S); assert.equal(S.farm, null); assert.ok(S.hist.some(h => h.k === 'farm' && h.z !== null));
});
test('banned pesticide usually costs far more than it saves', () => {
  let n = 0; for (let i = 1; i <= 40; i++) { const S = farm(i, 'rau', 1); next(S); SY.farmYear(S); const v = S.cash; S.q = [{ id: 'fm_cam', p: {} }]; SY.choose(S, 1); if (S.cash < v - 30e6) n++; } assert.ok(n > 28, String(n));
});
