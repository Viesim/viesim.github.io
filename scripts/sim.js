/* Headless auto-player. node scripts/sim.js [lives] [average|random|civil]
   average: sensible wishes, looks for work, otherwise random. random: everything at random. civil: a careerist in government. */
const SY = require('./engine.js');
const HOLE = /\{\w+\}/, BADTXT = /undefined|\bNaN\b|\[object/;

function checkText(t, where) {
  if (t === null || t === undefined) return;
  if (!Array.isArray(t) || t.length !== 2 || typeof t[0] !== 'string' || typeof t[1] !== 'string') throw new Error('not a pair in ' + where + ': ' + JSON.stringify(t));
  for (const s of t) if (HOLE.test(s) || BADTXT.test(s) || /\u2014/.test(s)) throw new Error('bad text in ' + where + ': ' + s);
}
function checkNum(o, p) {
  for (const k in o) { const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('bad number at ' + p + '.' + k); if (typeof v === 'function') throw new Error('function in state at ' + p + '.' + k); if (v && typeof v === 'object') checkNum(v, p + '.' + k); }
}
function wishes(S, R) {
  if (R() < [0.38, 0.3, 0.22, 0.14, 0.06, 0.04, 0.04, 0.04][S.fam.q - 1]) return [];   // goes to work or college instead of applying
  const D = SY.D, ok = [];
  for (const r of D.rows) { const c = SY.chanceOf(S, D.uni[r.u], D.uni[r.u].maj[r.m]); if (c.how === 'direct' || (c.how === 'score' && c.gap > -1.2)) ok.push([r, c.how === 'direct' ? 9 : c.gap]); }
  for (const [u, x] of D.uni.entries()) { const o = SY.hol(x) && SY.holApp(S, x); if (o && o.ok && R() < 0.4 + o.sch / 2) return [{ u, m: o.m }]; }
  const near = ok.filter(x => x[1] > -1.2 && x[1] < 3);
  const l = []; const pool = near.length > 6 ? near : ok;
  for (let i = 0; i < 9 && pool.length; i++) l.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  return l.sort((a, b) => a[1] - b[1]).map(x => ({ u: x[0].u, m: x[0].m }));
}
function play(seed, mode, opt) {
  let s = (seed * 7919 + 13) >>> 0; const R = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const S = opt && opt.S || SY.create(Object.assign({ seed }, opt)), stat = { ev: {}, ch: {} };
  let guard = 0;
  let applied = -1;
  const pickI = n => Math.floor(R() * n);
  const drain = () => {
    let k = 0;
    while (S.alive && S.q.length) {
      if (k++ > 40) throw new Error('queue does not drain: ' + S.q.map(q => q.id));
      const v = SY.view(S); if (!v) break;
      checkText(v.title, v.id + '.t'); checkText(v.text, v.id + '.d'); stat.ev[v.id] = (stat.ev[v.id] || 0) + 1;
      if (v.ui === 'subjects') { const e = SY.ELECT.slice().sort((a, b) => SY.guess(S, b) - SY.guess(S, a)); const p = mode === 'random' ? [pickI(10), pickI(10)] : [0, 1 + pickI(3)]; if (p[0] === p[1]) p[1] = (p[0] + 1) % 10; const E = mode === 'random' ? SY.ELECT : R() < 0.55 ? ['anh', ...e.filter(x => x !== 'anh')] : e; SY.setSubjects(S, E[p[0]], E[p[1]]); continue; }
      if (v.ui === 'exam') { SY.closeExam(S); continue; }
      if (v.ui === 'wishes' && applied !== S.age) { applied = S.age; for (const [u, x] of SY.D.uni.entries()) if (SY.hol(x) && R() < 0.35) SY.applyHol(S, u, pickI(x.maj.length)); if (S.q[0].id !== 'm_nguyenvong') continue; }
      if (v.ui === 'wishes') { SY.doWishes(S, R() < 0.12 ? [] : wishes(S, R)); continue; }
      if (v.ui === 'quiz') { SY.endCivil(S, mode === 'civil' ? 4 : pickI(6)); continue; }
      checkText(v.law, v.id + '.law');
      const live = v.choices.map((c, i) => i).filter(i => !v.choices[i].off);
      if (!live.length) throw new Error('no choice in ' + v.id);
      v.choices.forEach(c => { checkText(c.label, v.id + '.l'); checkText(c.sub, v.id + '.s'); });
      let i = live[pickI(live.length)];
      /* outside random mode, illegal or plainly unwise choices are mostly avoided */
      if (mode !== 'random' && v._c[i].x && R() < 0.93) { const l = live.filter(j => !v._c[j].x); if (l.length) i = l[pickI(l.length)]; }
      if (mode !== 'random') { if (['m_nghihuu', 'm_bonhiem', 'm_chihuy', 'm_vebo', 'm_lopchihuy', 'm_ungcu', 'm_nghiavu', 'm_lydi'].includes(v.id)) i = live[0]; if (v.id === 'm_lop10') i = live[R() < 0.9 ? Math.min(live.length - 1, v.choices.length > 4 && S.st.iq > 70 ? 0 : live.length > 4 && S.st.iq > 58 ? 1 : 0) : pickI(live.length)]; if (v.id === 'm_ratruong' || v.id === 'm_truotdh') i = live[R() < 0.7 ? (v.id === 'm_ratruong' ? 0 : pickI(3)) : pickI(live.length)]; if (v.id === 'm_thieutien') i = live[pickI(2)]; }
      const r = SY.choose(S, i); if (!r) throw new Error('choice failed in ' + v.id + ' #' + i); checkText(r.text, v.id + '.r' + i);
      stat.ch[v.id + '#' + v.choices[i].label[1]] = 1;
    }
  };
  drain();
  while (S.alive && guard++ < 130) {
    SY.ageUp(S); drain(); if (!S.alive) break;
    const g = SY.G(S);
    /* the owner opens a business as soon as there is money for one */
    if (S.job && SY.isArms(S)) { stat.arms = 1; const a = SY.armsActs(S); a.forEach(x => { checkText(x.l, x.id); checkText(x.s, x.id); }); SY.armsChecks(S).forEach(x => checkText(x.t, 'arms')); const o = a.filter(x => !x.off); if (o.length && R() < 0.4) checkText((SY.doArms(S, o[pickI(o.length)].id) || {}).t, 'doArms'); stat.top = Math.max(stat.top || 0, S.job.r || 0); }
    if (S.ret && !S.biz && S.age < 72 && R() < 0.06) { const l = ['hkd', 'cty'].flatMap(k => SY.bizList(S, k).filter(x => !x.why.length).map(x => [k, x.i])); if (l.length) { const o = l[pickI(l.length)]; SY.openBiz(S, o[0], o[1]); stat.retbiz = 1; } }
    S.assets.forEach((a, i) => { if (SY.isProp(a) && R() < 0.08) checkText((SY.setLet(S, i, !SY.isLet(S, a)) || {}).t, 'let'); });
    { const i = S.assets.findIndex(a => a.k === 'land'); if (i >= 0 && R() < 0.3) { const b = SY.buildList(S, i).filter(x => !x.off); if (b.length) checkText((SY.buildHouse(S, i, b[pickI(b.length)].id) || {}).t, 'build'); } }
    if (mode === 'owner' && !S.biz && !S.ret && !S.jail && S.age >= 20 && S.age < 58) { const l = ['hkd', 'cty'].flatMap(k => SY.bizList(S, k).filter(x => !x.why.length).map(x => [k, x.i])); if (l.length && R() < 0.5) { const o = l[pickI(l.length)], c = SY.bizList(S, o[0])[o[1]].cap; SY.openBiz(S, o[0], o[1], R() < 0.3 ? { cap: SY.openMax(S, c) * (0.3 + R() * 0.6) } : undefined); } }
    /* looking for work */
    if (!S.job && !S.biz && !S.ret && SY.canWork(S) && S.age >= 18 && S.age < 62) {
      if (mode === 'civil') { for (let i = 0; i < SY.civilBoard(S).length && !S.job; i++) { SY.startCivil(S, i); drain(); } }
      if (!S.job && R() < 0.3) { const l = SY.civilBoard(S); if (l.length) { SY.startCivil(S, pickI(l.length)); drain(); } }
      if (!S.job && R() < 0.6) for (let i = 0; i < SY.unitBoard(S).length && !S.job; i++) { const r = SY.applyUnit(S, i); if (r) checkText(r.t, 'unit'); drain(); }
      if (!S.job) { const t = SY.autoJob(S); checkText(t, 'autoJob'); }
      if (SY.isTut(S) && R() < 0.25) { SY.setTut(S, mode === 'random' ? ['', 'tt', 'nha', 'lop'][pickI(4)] : 'tt', 1 + pickI(3)); if (mode === 'random') { const i = SY.BIZ.findIndex(b => b.id === 'daythem'); SY.tutSpOpen(S, 'hkd', i); } }
      if (!S.job && (mode === 'random' || R() < 0.12)) for (const k of ['hkd', 'cty']) { const l = SY.bizList(S, k).filter(x => !x.why.length); if (l.length && R() < 0.2 && !S.biz) SY.openBiz(S, k, l[pickI(l.length)].i); }
      if (!S.job && !S.biz && R() < 0.15) { const l = SY.abroadList(S).filter(x => !x.why.length); if (l.length) SY.applyAbroad(S, l[pickI(l.length)].c); }
    }
    /* studying abroad, and a career in front of an audience */
    { const lv = SY.osLevels(S); if (lv.length && R() < (mode === 'random' ? 0.5 : 0.2)) { const l = lv[pickI(lv.length)]; if (!S.fl.ielts) { SY.doAct(S, 'ielts'); drain(); }
      for (let n = 0; n < 4; n++) { const i = pickI(SY.OSU.length), gs = SY.osGovs(S, SY.OSU[i], l), k = R() < 0.4 && gs.length ? gs[pickI(gs.length)] : ''; checkText(SY.osApplyOff(S, i, l, k), 'osoff'); const r = SY.osApply(S, i, l, SY.OSF[pickI(SY.OSF.length)], k); if (r) { checkText(r.t, 'osApply'); stat.osa = 1; } }
      SY.setOsMe(S, R() < 0.5 ? 1 : 0); const o = SY.osOffers(S).find(o => !SY.osGoOff(S, o)); if (o && S.edu.lv !== 'high' && R() < 0.6) { checkText(SY.osGo(S, o).t, 'osGo'); stat.os = 1; } } }
    if (S.abroad && S.abroad.st === 1) stat.os = 1;
    if (!SY.starOff(S)) { if (!S.star && S.age < 40 && R() < (mode === 'random' ? 0.04 : 0.008)) checkText((SY.starStart(S, R() < 0.5 ? 'sing' : 'tik') || {}).t, 'star');
      if (S.star) { stat.star = 1; const w = S.star.tik ? 'tik' : 'sing'; if (!S.star.ft && R() < 0.1) checkText((SY.starFull(S, w) || {}).t, 'full'); for (let n = 0; n < SY.starCap(S); n++) { const l = SY.starActs(S, w); l.forEach(a => { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); }); const k = l.filter(a => !a.off && (mode === 'random' || !a.x)); if (k.length && !S.q.length) { const r = SY.doStar(S, w, k[pickI(k.length)].id); if (r) checkText(r.t, 'star'); drain(); if (!S.alive || !S.star || SY.starOff(S)) break; } } if (S.star && S.star.ft && R() < 0.05) SY.starPart(S); } }
    if (!S.alive) break;
    /* home life, Tết, card, another city, the boss, old secrets */
    if (!S.q.length && R() < (mode === 'random' ? 0.6 : 0.25)) {
      const say = (r, w) => { if (r) { checkText(r.t, w); stat[w] = 1; } drain(); }, rnd = a => a[pickI(a.length)];
      for (const r of S.rel.filter(r => SY.kidHere(S, r) && r.age >= 3)) if (R() < 0.3) say(SY.kidSet(S, r, rnd(['st', 'sc', 'ph', 'tu']), pickI(3)), 'kidSet');
      if (SY.G(S).spouse) { if (R() < 0.3) SY.mateSet(S, rnd(['mn', 'hw']), pickI(4)); const l = SY.mateActs(S).filter(a => { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); return !a.off && (a.id !== 'rieng' || R() < 0.15); }); if (l.length) say(SY.doMate(S, rnd(l).id), 'mate'); }
      for (const r of SY.sibs(S)) { const l = SY.sibActs(S, r).filter(a => { checkText(a.l, a.id); checkText(a.off, a.id); return !a.off; }); if (l.length && R() < 0.3 && !S.q.length) say(SY.doSib(S, r, rnd(l).id), 'sib'); }
      if (SY.careOld(S).length && R() < 0.3) say(SY.careSet(S, rnd(['', 'me', 'ca', 'thue'])), 'care');
      if (R() < 0.3) { SY.tetSet(S, 'go', rnd(Object.keys(SY.TETGO))); SY.tetSet(S, 'lx', pickI(3)); }
      if (R() < 0.15) say(SY.cardOpen(S), 'card'); if (S.card) { SY.cardUse(S, R() < (mode === 'random' ? 0.5 : 0.15) ? 1 : 0); if (R() < 0.15) say(SY.cardDraw(S), 'draw'); }
      if (S.alive && !S.q.length && R() < (mode === 'random' ? 0.08 : 0.02)) { const i = pickI(SY.D.prov.length); checkText(SY.moveOff(S, i), 'moveOff'); say(SY.moveTo(S, i, SY.transferP(S) && R() < 0.6 ? 'xin' : ''), 'move'); }
      if (R() < 0.2) say(SY.shareSet(S), 'share');
      { const l = SY.offActs(S).filter(a => { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); return !a.off; }); if (l.length && !S.q.length) say(SY.doOff(S, rnd(l).id), 'office'); }
      if ((S.sec || []).length && R() < 0.1 && !S.q.length) say(SY.secTell(S, S.sec[0].k), 'secret');
      /* old friends, hobbies, pets, building, insurance, AI */
      const chk = l => l.filter(a => { checkText(a.l, a.id); if (a.s) checkText(a.s, a.id); if (a.off) checkText(a.off, a.id); return !a.off; }), all = mode === 'random';
      if (S.grp) { if (R() < 0.4) say(SY.palMeet(S), 'palMeet'); if (R() < 0.1) say(SY.palFund(S), 'palFund'); for (const r of SY.pals(S)) { const l = chk(SY.palActs(S, r)); if (l.length && !S.q.length && R() < 0.3) say(SY.doPal(S, r, rnd(l).id), 'pal'); } } else if (R() < 0.1) say(SY.palFind(S), 'palFind');
      { const k = R() < 0.75 && SY.hobTop(S) || rnd(Object.keys(SY.HOB)); if (S.hob && S.hob[k] || R() < 0.2) say(SY.hobPlay(S, k, R() < 0.3 ? 'thay' : 'tu'), 'hob'); const l = chk(SY.hobActs(S, k)); if (l.length && !S.q.length) say(SY.doHob(S, rnd(l).id), 'hobdo'); }
      if (SY.pets(S).length ? R() < 0.05 : R() < 0.08) say(SY.petTake(S, rnd(['cho', 'meo']), rnd(['cuu', 'mua'])), 'petTake'); for (const x of SY.pets(S)) { const l = chk(SY.petActs(S, x)); if (l.length && !S.q.length) say(SY.doPet(S, x.id, rnd(l).id), 'pet'); }
      { const i = S.assets.findIndex(a => a.k === 'land'); if (i >= 0 && !S.bld) { const o = { id: rnd(Object.keys(SY.BTYPE)), fin: 1 + pickI(3), by: rnd(Object.keys(SY.BBY)), des: pickI(2) }; const off = SY.bldOff(S, S.assets[i], o); if (off) checkText(off, 'bldOff'); else say(SY.bldStart(S, i, o), 'bld'); } const h = S.assets.findIndex(a => a.k === 'home'), l = h >= 0 ? chk(SY.fixActs(S, S.assets[h])) : []; if (l.length && !S.q.length && R() < 0.08) say(SY.doFix(S, h, rnd(l).id), 'fix'); }
      if (R() < 0.12 && !S.q.length) { const w = rnd(['me', 'sp']), k = rnd(['tk', 'hh']), i = pickI(all ? 3 : 1), h = R() < 0.5 ? 'giau' : 'that'; if (S.ins && S.ins[w]) { if (R() < 0.15) say(SY.insStop(S, w), 'insStop'); else if (S.ins[w] && S.ins[w].lap) say(SY.insRedo(S, w), 'insRedo'); else if (R() < 0.3) say(SY.insTell(S), 'insTell'); } else { const off = SY.insOff(S, w, k, SY.INSUM[i], h); if (off) checkText(off, 'insOff'); else say(SY.insBuy(S, w, k, i, h), 'insBuy'); } }
      if (S.year > 2030 && SY.isCorp(S) && R() < 0.25) say(SY.aiLearn(S), 'ai'); if (R() < 0.03 && !S.q.length) { const l = SY.retrainList(S); if (l.length) { const x = rnd(l.slice(0, 8)); checkText(x.t, 'rt'); say(SY.retrain(S, x.id), 'retrain'); } }
      if (!S.alive) break;
    }
    if (SY.milOn(S) && !S.q.length) for (let n = 0; n < 2; n++) { const l = SY.milActs(S).filter(a => { checkText(a.l, a.id); checkText(a.s, a.id); return !a.off; }); if (l.length && !S.q.length && R() < 0.8) { const r = SY.doMil(S, l[pickI(l.length)].id); if (r) { checkText(r.t, 'mil'); stat.mil = 1; } drain(); } }
    for (const e of S.alb || []) checkText(SY.albText(e), 'album');
    /* a life in sport */
    if (!S.sp && !S.q.length) { const ks = Object.keys(SY.SPK).filter(k => !SY.spStartOff(S, k)); if (ks.length && R() < (mode === 'random' ? 0.12 : 0.012)) checkText((SY.spStart(S, ks[pickI(ks.length)]) || {}).t, 'sport'); }
    if (S.sp) { stat.sport = 1; const s = S.sp;
      if (s.of.length && R() < 0.7) { const i = s.of.findIndex(o => !SY.spTakeOff(S, o)); if (i >= 0 && (mode === 'random' || !S.job || S.age < 23)) { const r = SY.spSign(S, i); if (r) { checkText(r.t, 'spSign'); stat.signed = 1; } } }
      if (SY.SPCIR[s.s] && !s.ft && R() < 0.15 && s.sk > 55) checkText((SY.spPro(S) || {}).t, 'spPro'); if (SY.SPCIR[s.s] && s.ft) { const C = SY.SPCIR[s.s]; let b = 0; C.forEach((c, i) => { if (SY.spPrize(s, i) - c.c > SY.spPrize(s, b) - C[b].c) b = i; }); checkText((SY.spCir(S, b) || {}).t, 'spCir'); }
      for (let n = SY.spOn(S) ? SY.spLeft(S) : 0; n > 0; n--) { const l = SY.spActs(S); l.forEach(a => { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); }); const k = l.filter(a => !a.off); if (!k.length || S.q.length) break; const r = SY.doSp(S, k[pickI(k.length)].id); if (r) checkText(r.t, 'doSp'); }
      if (s.end && !s.co && !S.job && R() < 0.2) checkText((SY.spCoach(S) || {}).t, 'coach'); checkText(SY.spLine(S), 'spLine'); checkText(SY.nowLine(S), 'now'); drain(); }
    /* farming */
    if (!S.farm && !S.q.length && !SY.farmOff(S) && S.age < 70 && R() < (mode === 'random' ? 0.05 : S.fam.q <= 3 && !S.job ? 0.03 : 0.004)) { const l = SY.CROPS.filter(c => SY.farmAt(c, S.me.p)); const r = SY.farmStart(S, l[pickI(l.length)], [0.5, 1, 2, 3][pickI(4)]); if (r) checkText(r.t, 'farm'); }
    if (S.farm) { stat.farm = 1; if (!S.job && !S.farm.ft && R() < 0.5) checkText((SY.farmFull(S) || {}).t, 'farmFull'); for (let n = SY.farmLeft(S); n > 0 && S.farm; n--) { const l = SY.farmActs(S); l.forEach(a => { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); }); const k = l.filter(a => !a.off); if (!k.length || S.q.length) break; const r = SY.doFarm(S, k[pickI(k.length)].id); if (r) checkText(r.t, 'doFarm'); }
      if (S.farm && R() < 0.05) SY.farmSell(S, ['lai', 'htx', 'xk'][pickI(3)]); if (S.farm && S.farm.n > 4 && S.farm.sum < 0 && R() < 0.3) checkText(SY.farmStop(S).t, 'farmStop'); drain(); }
    if (S.big) stat['big_' + S.big.k] = 1;
    if (!S.alive) break;
    if (mode === 'civil' && S.job && S.job.k !== 'civil' && S.age < 32) for (let i = 0; i < SY.civilBoard(S).length && S.job.k !== 'civil'; i++) { SY.startCivil(S, i); drain(); }
    if (S.job && S.job.k === 'civil') for (const a of SY.civilActs(S)) if (!a.off && (mode === 'civil' || R() < 0.3)) SY.doCivil(S, a.id);
    if (SY.isLec(S)) for (let n = 0; n < 3; n++) { const l = SY.schActs(S); l.forEach(a => { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); }); SY.schChecks(S).forEach(c => checkText(c.t, 'sch')); const k = l.filter(a => !a.off); if (k.length && R() < 0.6) { const r = SY.doSch(S, k[pickI(k.length)].id); if (r) checkText(r.t, 'sch'); drain(); if (!S.alive || !SY.isLec(S)) break; } }
    if (SY.isLec(S) && S.alive && SY.doSch(S, 'xet')) drain();
    /* activities */
    const list = SY.acts(S).filter(a => !a.off && a.id !== 'nghiviec' && (!['sin', 'theft', 'drug'].includes(a.cat) || (mode === 'random' && seed % 4 === 0 && (a.cat !== 'drug' || R() < 0.05))) && !(mode !== 'random' && ['nhapngu', 'caodang', 'thilai', 'hocthem', 'tiensi', 'thacsi'].includes(a.id) && R() < 0.93));
    SY.acts(S).forEach(a => { checkText(a.l, a.id); checkText(a.s, a.id); });
    const want = mode === 'civil' ? ['camtinh', 'ketnap', 'tinhnguyen', 'onthicc', 'thacsi', 'sach'] : [];
    for (const w of want) if (list.some(a => a.id === w)) { SY.doAct(S, w); drain(); }
    for (let n = mode === 'random' ? pickI(5) : pickI(3); n > 0 && list.length; n--) { const a = list.splice(pickI(list.length), 1)[0]; const r = SY.doAct(S, a.id, a.opts ? a.opts[pickI(a.opts.length)].v : undefined); if (r) checkText(r.t, a.id); drain(); if (!S.alive) break; }
    /* people */
    if (S.age > 22 && !g.partner && R() < 0.35) { SY.doAct(S, 'henho'); drain(); }
    /* the other ways of meeting somebody */
    if (S.age >= 16 && !SY.G(S).partner && R() < (mode === 'random' ? 0.4 : 0.1)) { const ks = Object.keys(SY.DTWAY), k = ks[pickI(ks.length)], sx = S.me.sex === 'M' ? 'F' : 'M'; ks.forEach(x => checkText(SY.dtOff(S, x), 'dtoff'));
      if (SY.DTWAY[k].p) { const r = SY.dtMeet(S, k, sx); if (r) checkText(r.t, 'dt_' + k); } else if (SY.dtSearch(S, k, { sx, ag: pickI(4), ed: pickI(2), sr: pickI(4), pl: pickI(2), ph: pickI(2), vf: pickI(2) })) { stat.dt = 1; for (let i = 0; i < 6 && SY.dtList(S); i++) { const r = SY.dtLike(S, i); if (r) { checkText(r.t, 'dtlike'); drain(); } } } }
    /* handing the business to family and taking it back */
    for (const b of SY.allBiz(S)) { checkText(SY.handOff(S, b), 'handoff'); if (R() < (S.age > 60 ? 0.1 : 0.02)) { const w = SY.handWho(S); if (w.length) { const r = SY.handBiz(S, b, w[pickI(w.length)].id); if (r) checkText(r.t, 'hand'); } } else if (b.off && R() < 0.05) { const r = SY.backBiz(S, b); if (r) checkText(r.t, 'back'); } }
    for (const r of S.rel.slice()) { if (!r.alive || S.q.length) continue; const ac = SY.relActs(S, r).filter(a => !a.off && !['split', 'part'].includes(a.id) || (!a.off && R() < 0.02)); ac.forEach(a => { checkText(a.l, a.id); checkText(a.s, a.id); });
      if (r.role === 'partner' && S.age >= 25 && r.c > 50 && R() < 0.5) { const w = ac.find(a => a.id === 'wed'); if (w) { SY.doRel(S, r, 'wed'); drain(); continue; } }
      if (r.role === 'spouse' && !S.fl.trying && g.kids.length < 2 && R() < 0.35) { const w = ac.find(a => a.id === 'baby'); if (w) SY.doRel(S, r, 'baby'); }
      if (ac.length && R() < 0.3) { const a = ac[pickI(ac.length)]; if (a.id !== 'baby') { const t = SY.doRel(S, r, a.id); if (t) checkText(t.t, a.id); drain(); } } }
    /* money */
    if (S.age >= 18 && S.cash > 60e6) {
      if (R() < 0.5) { const pv = R() < 0.3 ? pickI(SY.D.prov.length) : S.me.p, l = SY.shop(S, pv).filter(x => x.cash || x.credit); if (l.length && !(S.assets.length > 2)) { const x = l[pickI(l.length)]; if (!S.assets.some(a => a.k === x.k)) checkText((SY.buy(S, x.id, x.credit ? 'loan' : 'cash', pv) || {}).t, 'buy'); } }
      const k = ['dep', 'dep', 'stock', 'gold'][pickI(4)]; SY.invest(S, k, Math.max(0, S.cash - 40e6));
    }
    if (S.age >= 18 && S.cash > 30e6 && R() < 0.35) { const id = SY.STK[pickI(12)].id, r = SY.trade(S, id, SY.canBuy(S, id, 0.1 + R() * 0.4)); if (r) { checkText(r.t, 'trade'); stat.tr = (stat.tr || 0) + 1; } }
    for (const id of Object.keys(S.ex ? S.ex.h : {})) if (R() < 0.12) checkText((SY.trade(S, id, -Math.ceil(S.ex.h[id][0] * (R() < 0.5 ? 0.5 : 1))) || {}).t, 'trade');
    /* doctors, working abroad, travel */
    if (SY.medDeg(S)) { SY.docPath(S).forEach(x => checkText(x.t, 'docPath')); for (const lv of ['ck1', 'ck2']) { const w = SY.ckWhy(S, lv); w.forEach(x => checkText(x, 'ck')); if (!w.length && R() < 0.5) { const l = SY.docSps(S), r = SY.ckGo(S, lv, l[pickI(l.length)]); if (r) { checkText(r.t, 'ck'); stat['z_' + lv] = 1; } } } }
    for (const a of SY.osActs(S)) { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); if (!a.off && a.id !== 'home' && R() < 0.25) { const r = SY.doOs(S, a.id); if (r) { checkText(r.t, a.id); stat['ow_' + a.id] = 1; } } }
    if (S.age >= 18 && R() < 0.12) { const l = Object.keys(SY.DEST), id = l[pickI(l.length)], w = Object.keys(SY.TWHO)[pickI(4)], y = pickI(3); checkText(SY.tripOff(S, id, y, w), 'trip'); const r = SY.doTrip(S, id, y, w); if (r) { checkText(r.t, 'trip'); stat.trip = (stat.trip || 0) + 1; } }
    for (const b of SY.allBiz(S)) {
      if (b.off) { if (R() < 0.1) checkText((SY.stake(S, b, R() < 0.7 ? -1 : 1) || {}).t, 'stake'); continue; }
      if (mode === 'owner') { SY.setLever(b, 'kp', b.q > 45 ? 2 : 0); SY.setLever(b, 'st', 2); SY.setProd(b, 'mk', b.q > 55 ? 1 : 0); }
      else if (R() < 0.3) { const k = ['st', 'kp'][pickI(2)]; SY.setLever(b, k, k === 'kp' && b.y > 2 ? 2 : pickI(3)); }
      if (R() < 0.4) { const k = ['in', 'px', 'out', 'mk', 'ch'][pickI(5)]; SY.setProd(b, k, { in: pickI(4), px: 80 + pickI(13) * 5, out: R() < 0.6 ? 0 : 70 + pickI(80), mk: pickI(4), ch: pickI(3) }[k]); if (R() < 0.3) SY.setProd(b, 'px', SY.prodBest(S, b)); checkNum(SY.prodEst(S, b), 'prodEst'); stat.z_pd = 1; }
      for (let i = (b.of || []).length - 1; i >= 0; i--) { const o = b.of[i]; checkText(SY.dealText(S, b, o), 'deal ' + o.k); checkText(SY.dealWho(o), 'who'); checkText(SY.dealOff(S, b, o), 'dealOff'); const r = R() < 0.3 ? SY.dealHaggle(S, b, i) : null; if (r) checkText(r.t, 'haggle'); if (b.of[i] !== o) continue; const q = R() < 0.6 ? SY.dealSign(S, b, i) : SY.dealDrop(S, b, i); if (q) { checkText(q.t, 'sign'); stat['d_' + o.k] = 1; } }
      if (R() < 0.3) { const k = Object.keys(SY.DEAL)[pickI(7)], r = SY.dealSeek(S, b, k); checkText(SY.seekOff(S, b, k), 'seek'); if (r) checkText(r.t, 'seek'); }
      if (b.dl && b.dl.length && R() < 0.08) checkText((SY.dealBreak(S, b, pickI(b.dl.length)) || {}).t, 'break');
      if (SY.bizT(b).ai && R() < 0.2) checkText((SY.setDir(S, b, pickI(3)) || {}).t, 'dir');
      for (const a of SY.bizActs(S, b)) { checkText(a.l, a.id); checkText(a.s, a.id); checkText(a.off, a.id); if (!a.off && R() < 0.3) { checkText((SY.doBiz(S, b, a.id) || {}).t, a.id); stat['z_' + a.id] = 1; } }
      if (!SY.allBiz(S).includes(b)) continue;
      if (SY.isCo(b) && R() < 0.1) SY.setPayer(b, R() < 0.8 ? 1 : 0); if (mode === 'owner' && b.fund > 2e7) SY.capMove(S, b, 'exp', b.fund * 0.8);
      for (const k of ['in', 'loan', 'exp', 'sb', 'ss', 'pay', 'out']) { const l = SY.capLim(S, b, k); checkText(l.off, k); if (!l.off && R() < 0.15) { const r = SY.capMove(S, b, k, l.max * (0.1 + R() * 0.9)); if (r) { checkText(r.t, k); stat['z_' + k] = 1; } } }
      const ck = SY.ipoChecks(b); ck.forEach(x => checkText(x.t, 'ipo')); if (!b.ls && ck.every(x => x.ok) && R() < 0.5) { const r = SY.ipo(S, b, R() < 0.5 ? 0.2 : 0.35); if (r) { checkText(r.t, 'ipo'); stat.ipo = S.age; } }
      if (b.ls && R() < 0.1) checkText((SY.stake(S, b, R() < 0.6 ? -1 : 1) || {}).t, 'stake');
      if (R() < 0.02) SY.sellBiz(S, b);
    }
    if (S.biz && S.age < 60 && SY.allBiz(S).length < 3 && R() < 0.1) for (const k of ['cty', 'hkd']) { const l = SY.bizList(S, k).filter(x => !x.why.length); if (l.length) { SY.openBiz(S, k, l[pickI(l.length)].i); stat.multi = 1; break; } }
    if (S.age >= 25 && R() < 0.02) { const w = SY.willWho(S), p = {}; let left = 100; for (const r of w) if (R() < 0.4) { const v = Math.min(left, pickI(11) * 10); p[r.id] = v; left -= v; } checkText((SY.setWill(S, { p, ch: R() < 0.2 ? left : 0 }) || {}).t, 'will'); }
    if (S.assets.length && R() < 0.03) checkText((SY.sell(S, pickI(S.assets.length)) || {}).t, 'sell');
    if (S.age >= 18 && R() < 0.05) S.life = 1 + pickI(3);
    if (S.age >= 6 && R() < 0.1) S.eff = pickI(3);
    checkText(SY.nowLine(S), 'nowLine');
    checkNum(Object.assign({}, S, { log: S.log.slice(-1) }), 'S');
    if (!stat.pay) stat.pay = {};
    if (S.job && !['army', 'police'].includes(S.job.k)) (stat.pays = stat.pays || []).push([S.age, SY.grossMonth(S), S.job.k, S.job.o, S.job.lv, S.me.p]);
    stat.post = S.job && S.job.post ? S.job.post : stat.post;
    if (S.fl.record) stat.record = 1;
    if (S.age === 60) { stat.nw = SY.netWorth(S); stat.kids = g.kids.length; stat.joy = S.st.joy; }
    if (S.age === 15) stat.iq15 = S.st.iq;
    if (S.age === 45) stat.hp45 = S.st.hp;
  }
  S.log.forEach(y => y.i.forEach(i => checkText(i.t, 'log')));
  SY.formLines(S).forEach(l => { checkText(l[0], 'form'); checkText(l[1], 'form'); }); const en = SY.ending(S); checkText(en.t, 'ending'); stat.end = en.id;
  if (JSON.stringify(JSON.parse(JSON.stringify(S))).length > 900000) throw new Error('save too big');
  stat.size = JSON.stringify(S).length;
  return { S, stat };
}
/* one compact record per life, so that workers can hand results back cheaply */
function record(i, mode) {
  let r; try { r = play(i, mode); } catch (e) { return { i, err: String(e.stack).split('\n').slice(0, 4).join(' | ') }; }
  const { S, stat } = r, w = S.edu.wish && S.edu.wish.hit;
  return { i, age: S.age, sex: S.me.sex, exam: !!S.edu.exam, pass: !!(S.edu.exam && S.edu.exam.pass), uni: !!w, hust: !!w && w.u === 0 && w.m === 1,
    deg: SY.hasDeg(S, 'dh'), civil: S.hist.some(h => h.k === 'civil'), rec: !!stat.record, dep: S.posts.some(p => p.k === 'dep_q'), wed: !!S.fl.weds, posts: S.posts.map(p => p.k),
    pen: S.age > 63 ? (S.ret && S.ret.pen ? 1 : 0) : null, ev: stat.ev, ch: stat.ch, pays: (stat.pays || []).map(p => p[1]), iq15: stat.iq15, nw: stat.nw, kids: stat.kids, joy: stat.joy, hp: stat.hp45, size: stat.size, end: stat.end, ach: S.ach, bz: S.hist.filter(h => h.k === 'hkd' || h.k === 'cty').length, tr: stat.tr || 0, ipo: stat.ipo, multi: stat.multi, up: stat.z_up, inv: stat.z_inv, br: stat.z_br, dead: S.age };
}
/* a family: play a life, divide the estate, carry on as an heir from the reloaded save, up to n generations */
function family(seed, mode, n) {
  let S = play(seed, mode).S, s = seed * 31 + 7; const out = [S];
  const R = k => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s % k; };
  while (out.length < n) {
    checkEstate(S); const h = SY.heirs(S); if (!h.length) break;
    S = JSON.parse(JSON.stringify(S)); const N = SY.heirLife(S, h[R(h.length)].key); checkNum(N, 'heir'); checkTree(N); N.log[0].i.forEach(i => checkText(i.t, 'heir log'));
    S = play(seed + out.length * 1e6, mode, { S: JSON.parse(JSON.stringify(N)) }).S; checkTree(S); out.push(S);
  }
  return out;
}
function checkTree(S) { let me = 0; const T = SY.tree(S); (function walk(x) { checkText(x.rel, 'tree'); if (!x.n) throw new Error('nameless in tree'); me += x.me ? 1 : 0; x.sp.forEach(walk); x.k.forEach(walk); })(T.root); if (me !== 1) throw new Error('player is in the tree ' + me + ' times'); }
function checkEstate(S) {
  const E = SY.estate(S); if (!E) return; checkNum(E, 'estate'); const tot = E.rows.reduce((s, x) => s + x.v, 0) + E.ch + E.st;
  if (Math.abs(tot - Math.max(0, E.net)) > 10) throw new Error('estate adds up to ' + tot + ', not ' + E.net);
  if (E.rows.some(x => x.v < 0 || x.tax < 0 || x.tax > x.v * 0.1 + 1)) throw new Error('bad share');
}
module.exports = { SY, play, checkText, record, family };

const WT = require('worker_threads');
if (!WT.isMainThread && WT.workerData && WT.workerData.sim) {
  const { from, to, mode, step } = WT.workerData, out = [];
  for (let i = from; i < to; i += step) out.push(record(i, mode));
  WT.parentPort.postMessage(out);
} else if (require.main === module) {
  const N = +process.argv[2] || 1000, mode = process.argv[3] || 'average', from = +process.argv[4] || 1, t0 = Date.now();
  const K = Math.max(1, Math.min(+process.env.SIMW || 10, require('os').cpus().length - 4));
  Promise.all(Array.from({ length: K }, (_, k) => new Promise((ok, no) => new WT.Worker(__filename, { workerData: { sim: 1, from: from + k, to: from + N, step: K, mode } }).on('message', ok).on('error', no)))).then(x => report(x.flat(), N, mode, Date.now() - t0));
}
function report(all, N, mode, ms) {
  const bad = all.filter(r => r.err), L = all.filter(r => !r.err), err = {};
  bad.forEach(r => (err[r.err] = err[r.err] || []).push(r.i));
  const n = f => L.filter(f).length, mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, m = x => Math.round(x / 1e5) / 10;
  const q = (a, ps) => { const b = a.slice().sort((x, y) => x - y); return ps.map(p => b[Math.floor(b.length * p)]); }, pc = (a, b) => (a / b * 100).toFixed(1) + '%', got = f => L.map(f).filter(x => x !== undefined && x !== null);
  const evs = {}, posts = {}, pays = L.flatMap(r => r.pays);
  L.forEach(r => { for (const k in r.ev) evs[k] = (evs[k] || 0) + r.ev[k]; new Set(r.posts).forEach(k => { posts[k] = (posts[k] || 0) + 1; }); });
  console.log(`${N} ${mode} lives, ${ms} ms, ${bad.length} crashed`);
  for (const k in err) console.log('ERR', err[k].length, 'seed', err[k][0], k);
  console.log('mean age at death if 6+: men', mean(L.filter(r => r.sex === 'M' && r.age >= 6).map(r => r.age)).toFixed(1), 'women', mean(L.filter(r => r.sex === 'F' && r.age >= 6).map(r => r.age)).toFixed(1));
  const ex = n(r => r.exam);
  console.log('exam', ex, 'pass', pc(n(r => r.pass), ex), 'uni', pc(n(r => r.uni), ex), 'degrees', pc(n(r => r.deg), N), 'HUST CS', n(r => r.hust));
  console.log('gross pay m: p10/50/90', q(pays, [.1, .5, .9]).map(m), 'mean', m(mean(pays)));
  console.log('civil', n(r => r.civil), 'record', n(r => r.rec), 'NA deputies', n(r => r.dep), 'married', pc(n(r => r.wed), N), 'pension of 63+', (mean(got(r => r.pen)) * 100).toFixed(0) + '%');
  console.log('posts', JSON.stringify(posts));
  console.log('iq15', q(got(r => r.iq15), [.1, .5, .9]).map(Math.round), 'hp45', mean(got(r => r.hp)).toFixed(0), 'networth60 m', q(got(r => r.nw), [.1, .5, .9]).map(m), 'kids', mean(got(r => r.kids)).toFixed(2), 'joy60', mean(got(r => r.joy)).toFixed(0), 'save KB max', Math.round(Math.max(...got(r => r.size)) / 1024));
  console.log('business owners', n(r => r.bz), 'several at once', n(r => r.multi), 'branches', n(r => r.br), 'became companies', n(r => r.up), 'raised money', n(r => r.inv), 'listed', n(r => r.ipo), 'share traders', n(r => r.tr));
  const ends = {}, ach = {}; L.forEach(r => { ends[r.end] = (ends[r.end] || 0) + 1; r.ach.forEach(a => { ach[a] = (ach[a] || 0) + 1; }); }); console.log('endings', JSON.stringify(ends), 'unseen', SY.ENDINGS.filter(e => !ends[e.id]).map(e => e.id).join(' ')); console.log('achievements', JSON.stringify(ach), 'unnamed', Object.keys(ach).filter(a => !SY.ACH[a]).join(' '));
  const ids = Object.keys(SY.EV); console.log('events', ids.length, 'with choices never seen:', ids.filter(k => !evs[k] && SY.EV[k].c).join(' '));
  if (process.argv.includes('-e')) console.log(Object.entries(evs).sort((a, b) => a[1] - b[1]).slice(0, 40).map(x => x.join(':')).join(' '));
}
