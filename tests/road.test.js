/* driving, contract work abroad, trying for a baby, bullying, rented rooms, idle land */
const test = require('node:test'), assert = require('node:assert'), SY = require('../scripts/engine.js'), eq = assert.deepStrictEqual;
const life = (seed, age, o) => { const S = SY.create(Object.assign({ seed, sex: 'M', prov: 0, q: 4 }, o)); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = age >= 18 ? 'done' : 'sec'; S.edu.grade = age >= 18 ? 0 : 9; S.cash = 2e9; S.yr = {}; S.log = [{ a: S.age, y: S.year, i: [] }]; return S; };
const good = (t, w) => { assert.ok(t && t[0] && t[1], 'no text: ' + w); for (const s of t) assert.ok(!/undefined|NaN|\{\w+\}|[\u2013\u2014]|\[object/.test(s), w + ': ' + s); return t; };
const bike = S => { S.assets.push({ id: 'vision', k: 'moto', v: 3e7, c: 3e7, n: ['x', 'x'], y: 0 }); S.fl.licA = 18; return S; };
const wife = S => { const r = SY.G(S).newRel('spouse', { n: 'Trần Thị Mai', sex: S.me.sex === 'M' ? 'F' : 'M', age: S.age, c: 70, gross: 1e7, job: ['a', 'a'] }); S.fl.weds = 1; S.fl.moved = 1; return r; };
const pick = (S, en) => { const v = SY.view(S), i = v.choices.findIndex(c => c.label[1].startsWith(en)); assert.ok(i >= 0, v.id + ': ' + v.choices.map(c => c.label[1]).join(' | ')); return SY.choose(S, i); };

test('every new question reads cleanly whatever is chosen and however the dice fall', () => {
  const ids = Object.keys(SY.EV).filter(k => /^(rd|xk|ttc|bl|rt)_/.test(k)); assert.ok(ids.length > 65, ids.length); let seen = 0; const miss = [];
  for (const id of ids) { const ev = SY.EV[id]; let hit = 0;
    for (let n = 0; n < 24; n++) for (let i = 0; i < 4; i++) {
      const lo = ev.a ? Math.max(ev.a[0], id.startsWith('rd_giay') ? 74 : id.startsWith('ttc') ? 21 : 8) : 30, hi = ev.a ? ev.a[1] : 50, S = life(n * 31 + i + 7, Math.min(hi, lo + n % 12 + (/^(ttc_sau|rt_|xk_con|bl_con|rd_muon)/.test(id) ? 6 : 1)), { sex: n % 2 ? 'F' : 'M' }), g = SY.G(S);
      bike(S); if (n % 3 === 0) { S.fl.licB = 18; S.assets.push({ id: 'sedan', k: 'car', v: 4e8, c: 5e8, n: ['x', 'x'], y: 0 }); } if (S.age >= 20 && !/^(rt_cung|rt_nuoc|rt_gio)/.test(id)) { const w = wife(S); SY.ttcOf(S); Object.assign(S.ttc, { y: 3, k: 1, n: 2, dx: 1, who: S.me.sex === 'M' ? 'm' : 'f', co: w.id }); if (id === 'ttc_sau') S.ttc.end = S.age - 1; else S.fl.trying = 1; }
      if (/^(xk_con|bl_conminh|rd_giay|rd_muon)/.test(id)) g.newRel('child', { n: 'Trần An', sex: 'M', age: id === 'rd_giay' ? 45 : 8, c: 60, iq: 50 });
      S.bl = { v: 3, b: 2, w: 1, t: 'Nam' }; S.fl.killed = S.age - 3; S.fl.homeA = S.age - 1; S.fl.langk = 1; if (/^(rt|n_tien)/.test(id)) { S.fl.moved = 1; S.assets = []; SY.rentIn(S); S.rt.a = S.age - 6; } if (/^(xk_)/.test(id) && !/mai|phien|cho$/.test(id)) { SY.goAbroad(S, 'jp'); S.abroad.left = 0; if (id === 'xk_ve') S.abroad.il = S.age - 2; } if (/rd_sang|bl_gap|ttc_nghi/.test(id)) S.job = { k: 'private', o: 0, e: 0, lv: 1, gross: 2e7, y: 2, perf: 55, prov: 0 }; if (id === 'xk_cho') S.fam.q = 2;
      if (ev.f) { if (!ev.when || ev.when(S, g, {})) { good(ev.f(S, g, {}), id); hit++; } continue; }
      SY.enqueue(S, id); const v = SY.view(S); if (!v || v.id !== id) continue; good(v.title, id); good(v.text, id); if (v.law) good(v.law, id); if (i >= v.choices.length || v.choices[i].off) continue; good(v.choices[i].label, id); if (v.choices[i].sub) good(v.choices[i].sub, id);
      const r = SY.choose(S, i); good(r.text, id + ' #' + i); hit++; seen++; assert.ok(Number.isFinite(S.cash) && Object.values(S.st).every(Number.isFinite), id);
    } if (!hit) miss.push(id); }
  eq(miss, []); assert.ok(seen > 2500, seen);
});
test('drinking and driving is never a good idea, and the law follows the level', () => {
  let die = 0, fine = 0, hurt = 0, ban = 0; for (let i = 0; i < 1500; i++) { const S = bike(life(i, 30)), c = S.cash; good(SY.drunkDrive(S, 3), 'drunk'); if (!S.alive) die++; else if (S.q.length) { eq(S.q[0].id, 'rd_nan'); hurt++; } else if (S.fl.licBan) { ban++; assert.ok(c - S.cash >= 8e6 && c - S.cash <= 10e6); assert.ok(!SY.hasLic(S) && !SY.drives(S)); } else if (c > S.cash) fine++; }
  assert.ok(die > 10 && die < 70, 'deaths ' + die); assert.ok(hurt > 70, 'hurt ' + hurt); assert.ok(ban > 400, 'ban ' + ban); assert.ok(fine > 60);
  const S = bike(life(3, 30)), c = S.cash; SY.drunkFine(S, 1, false); assert.ok(c - S.cash >= 2e6 && c - S.cash <= 3e6); eq(SY.licPts(S), 8); SY.drunkFine(S, 2, true); eq(SY.licPts(S), 0); assert.ok(!SY.drives(S)); S.age++; SY.roadYear(S); eq(SY.licPts(S), 0); S.yr = {}; S.st.iq = 95; let n = 0; while (S.lp && n++ < 30) { S.yr = {}; SY.doAct(S, 'phuchoi'); } eq(SY.licPts(S), 12); assert.ok(SY.drives(S));
  SY.losePts(S, 4); S.age += 2; SY.roadYear(S); eq(SY.licPts(S), 12);
});
test('running away after a crash ends in prison, staying mostly does not', () => {
  let stay = 0, run = 0; for (let i = 0; i < 120; i++) { let S = bike(life(i, 30)); SY.enqueue(S, 'rd_nan', {}); pick(S, 'Stay'); if (S.jail) stay++; S = bike(life(i, 30)); SY.enqueue(S, 'rd_nan', {}); pick(S, 'Drive away'); S.q = []; SY.enqueue(S, 'rd_camera', S.fut[0].p); pick(S, 'Admit'); assert.ok(S.jail && S.jail.left >= 3 && S.jail.left <= 10); run++; }
  assert.ok(stay < 25, stay); eq(run, 120);
});
test('the end of a contract is a decision, and staying on without papers ends badly', () => {
  const S = life(4, 24); SY.goAbroad(S, 'jp'); let n = 0; while (!S.q.some(q => q.id === 'xk_het') && n++ < 8) { S.q = []; SY.ageUp(S); } eq(n, 3); S.q = S.q.filter(q => q.id === 'xk_het'); const c = S.cash; pick(S, 'Go home'); eq(S.abroad, null); eq(S.cash - c, SY.ABROAD.jp.bonus); eq(SY.brokerOff(S, 'jp'), null);
  let caught = 0; for (let i = 0; i < 40; i++) { const T = life(i, 24); SY.goAbroad(T, 'tw'); SY.runOff(T); let k = 0; while (T.alive && T.abroad && k++ < 30) { T.q = []; SY.ageUp(T); } if (T.fl.noab) { caught++; eq(SY.abroadList(Object.assign(T, { jail: null })).every(x => x.why.length > 0), true); } } assert.ok(caught > 32, caught);
  let lost = 0; for (let i = 0; i < 200; i++) { const T = life(i, 24), c0 = T.cash, r = SY.goBroker(T, 'jp'); good(r.t, 'broker'); eq(c0 - T.cash, SY.BROKER.jp); if (!T.abroad) lost++; else { assert.ok(T.abroad.br && !T.abroad.dep); assert.ok(SY.abPay(T) < 1); } } assert.ok(lost > 65 && lost < 115, lost);
});
test('a baby does not always come, and treatment helps without promising anything', () => {
  let kid = 0, hard = 0, N = 240; for (let i = 0; i < N; i++) { const S = life(i, 27); wife(S); S.fl.trying = 1; for (let y = 0; y < 5 && !S.fl.preg; y++) { S.age++; SY.G(S).spouse.age++; S.q = []; SY.familyYear(S); S.fl.trying = S.fl.preg ? 0 : 1; } if (S.fl.preg || SY.G(S).kids.length) kid++; if (S.ttc.k) hard++; }
  assert.ok(kid / N > 0.8 && kid / N < 0.96, 'children ' + kid / N); assert.ok(hard / N > 0.1 && hard / N < 0.25, 'hard ' + hard / N);
  let ok = 0; for (let i = 0; i < 300; i++) { const S = life(i, 31); wife(S); SY.ttcOf(S); Object.assign(S.ttc, { y: 2, k: 2, dx: 1 }); const c = S.cash, r = SY.ttcDo(S, 'ivf_cong'); good(r.t, 'ivf'); eq(c - S.cash, SY.IVF.cong.c); if (S.fl.preg) ok++; else { eq(SY.ttcDo(S, 'ivf_cong'), null); } } assert.ok(ok > 115 && ok < 170, ok);
  const old = life(1, 30); wife(old).age = 51; SY.ttcOf(old); Object.assign(old.ttc, { y: 2, dx: 1 }); assert.ok(SY.ttcActs(old).filter(a => /ivf|kham/.test(a.id)).every(a => a.off)); const s = life(2, 33); wife(s); SY.ttcOf(s).y = 4; s.fl.trying = 1; SY.ttcDo(s, 'dung'); eq(s.fl.trying, 0); assert.ok(!SY.ttcWait(s) && s.ach.includes('dunglai'));
});
test('bullying follows a life until somebody listens', () => {
  const S = life(6, 14); SY.blAdd(S, 'v', 3); assert.ok(SY.blHurt(S)); const j = S.st.joy; SY.blYear(S, SY.G(S)); assert.ok(S.st.joy < j); S.age = 30; S.edu.grade = 0; let n = 0; while (SY.blHurt(S) && n++ < 40) { S.yr = {}; SY.doAct(S, 'tamly'); } assert.ok(!SY.blHurt(S)); const k = S.st.joy; SY.blYear(S, SY.G(S)); eq(S.st.joy, k);
});
test('renting: a deposit on the way in, and sometimes on the way out', () => {
  let back = 0; for (let i = 0; i < 80; i++) { const S = life(i, 25); S.fl.moved = 1; const c = S.cash; SY.rentYear(S, SY.G(S)); assert.ok(S.rt); eq(c - S.cash, S.rt.dep); eq(S.rt.dep, SY.rentOne(S)); const d = S.cash; S.assets.push({ id: 'ch45', k: 'home', v: 2e9, n: ['x', 'x'], p: 0 }); SY.rentYear(S, SY.G(S)); eq(S.rt, null); if (S.cash > d) back++; good(S.log[0].i.slice(-1)[0].t, 'rent'); } assert.ok(back > 45 && back < 78, back);
  const P = life(3, 20); SY.rentYear(P, SY.G(P)); assert.ok(!P.rt, 'living with parents');
});
test('land left idle is taxed at 0.2% until something is done with it', () => {
  const S = life(5, 40); S.fl.moved = 1; S.job = null; const a = { id: 'dat', k: 'land', v: 2e9, y: 1, n: ['x', 'x'], p: 0 }; S.assets = [a]; eq(SY.costs(S).land, 0); a.y = 2; eq(SY.costs(S).land, 4e6); a.let = 1; eq(SY.costs(S).land, 0); delete a.let; a.bl = 1; eq(SY.costs(S).land, 0); delete a.bl; a.farm = 1; eq(SY.costs(S).land, 0); S.year = 2026; delete a.farm; eq(SY.costs(S).land, 0);
});
test('nothing that needs you at home turns up while you live abroad', () => {
  const S = life(8, 30, { q: 8 }); S.year = 2030; SY.goAbroad(S, 'jp'); const g = SY.G(S); for (const id of ['gi_congty', 'gi_canho', 'rd_nhau', 'rt_coc', 'xk_cho']) assert.ok(!SY.eligible(S, SY.EV[id], g), id); assert.ok(!SY.acts(S).some(a => a.id === 'tuungcu'));
});
test('the screens for a broker, a couple that waits, licence points and a rented room', () => {
  const { UI, faults, over, app, buttons } = require('../scripts/ui-play.js'), on = UI.on, look = w => { for (const k of [1, 0]) { UI.k = k; UI.draw(); eq(faults(over() + app()), [], w); } return over(); };
  const S = bike(life(11, 26)); UI.start(S); S.q = []; S.age = 26; on.open('abroad'); assert.match(look('abroad'), /Có người hứa lo nhanh/); for (const c of ['jp', 'kr', 'tw']) { on.open('broker|' + c); assert.match(look('broker'), /cấm thu tiền môi giới/); on.back(); } on.open('broker|tw'); on.broker('tw'); look('after'); assert.ok(S.abroad || S.fl.brk); S.abroad = null; SY.goAbroad(S, 'tw', 1); on.open('work'); assert.match(look('contract'), /hợp pháp/); S.abroad.il = 25; assert.match(look('illegal'), /ở lại trái phép/); S.abroad = null;
  const w = wife(S); SY.ttcOf(S); Object.assign(S.ttc, { y: 2, k: 1 }); S.cash = 3e9; on.open('person|' + w.id); assert.match(look('person'), /Chuyện có con/); on.open('ttc'); assert.match(look('ttc'), /không phải lời khuyên y tế/); on.ttc('kham'); look('tested'); assert.ok(S.ttc.dx); let n = 0; while (!S.fl.preg && n++ < 9) { S.yr = {}; on.ttc('ivf_tu'); look('ivf'); } S.fl.preg = 0; S.ttc.y = 3; on.ttc('dung'); look('stop');
  S.rel = S.rel.filter(r => r !== w); S.fl.moved = 1; SY.rentIn(S); SY.losePts(S, 4); on.open('money'); assert.match(look('money'), /8\/12/); assert.match(over(), /Tiền cọc phòng trọ/);
});
