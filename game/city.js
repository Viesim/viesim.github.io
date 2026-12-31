/* Sơ Yếu Lý Lịch: moving to another city, life at work, and the things done long ago that come back. Pure logic.
   S.fl.rs: đang ở ghép | S.fl.tt: tỉnh đã đăng ký tạm trú | S.job.bs = { t: kiểu sếp, c: quan hệ với sếp } | S.bn: mức kiệt sức 0..100
   S.sec = [{ k: chuyện cũ, a: tuổi lúc xảy ra }]
   Chi phí chuyển nhà, mức chia tiền ở ghép và mọi hệ số về sếp, kiệt sức là thông số trò chơi hoặc ước tính. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, wpick, rn, ri, rnd, short, law } = SY, T = 1e6;
  const spare = S => S.cash + S.inv.dep, pv = i => [SY.D.prov[i].vi, SY.D.prov[i].en];

  SY.newPal = (S, age, c) => { const sex = chance(S, 0.5) ? 'M' : 'F'; return SY.G(S).newRel('friend', { n: SY.fullname(S, sex), sex, age, c }); };

  /* ---------- another city ---------- */
  SY.SHARE = 0.6;
  SY.moveCost = S => { const g = SY.G(S), n = (g.spouse ? 1 : 0) + g.kids.filter(k => k.age < 18).length; return Math.round((5 * T + n * 4 * T) / 1e5) * 1e5; };
  /* so một tỉnh với nơi đang ở: lương cùng nghề, tiền thuê, chi tiêu, còn lại mỗi tháng */
  SY.cityRow = function (S, i) {
    const P = SY.D.prov[i], g = SY.G(S), fam = !!g.spouse || g.kids.length > 0, me = SY.prov(S), corp = SY.isCorp(S);
    const base = S.job ? SY.grossMonth(S) : 12 * T, gross = Math.round((i === S.me.p || S.job && !corp ? base : base * SY.payK(P) / SY.payK(me)) / 1e5) * 1e5;
    const net = law.payslip({ si: gross, zone: P.zone, deps: SY.deps(S) }).net, own = S.assets.some(a => a.k === 'home' && a.let !== 1 && (a.p === undefined ? S.me.p : a.p) === i), par = i === S.me.p ? SY.withParents(S) : !!g.parent() && !g.spouse && i === SY.homeP(S);
    const rent = own || par ? 0 : Math.round((fam ? P.rent2 : P.rent1) * [0.75, 1, 1.5][S.life - 1] * (S.fl.rs && !fam ? SY.SHARE : 1)), live = Math.round(SY.ECO.live[S.life - 1] * SY.costK(i) * (g.spouse ? 1.72 : 1) * (par ? 0.62 : 1));
    return { i, n: pv(i), gross, net, rent, live, left: net - rent - live, own, par, here: i === S.me.p, tier: P.big ? 0 : P.city ? 1 : 2, em: SY.D.emp.filter(e => e.prov === i).length };
  };
  SY.moveOff = function (S, i) {
    const g = SY.G(S), j = S.job;
    if (i !== undefined && i === S.me.p) return ['Bạn đang sống ở đây', 'You already live here'];
    if (S.age < 18) return X('Từ {n} tuổi', 'From age {n}', { n: 18 }); if (S.jail || S.mil || S.abroad || SY.wanted(S) || SY.wayOut(S)) return ['Không làm được lúc này', 'Not possible right now'];
    if (S.edu.grade || S.edu.uni || S.edu.voc) return ['Học xong đã', 'Finish your studies first']; if (S.yr.move) return ['Mỗi năm một lần', 'Once a year'];
    if (j && ['civil', 'army', 'police', 'unit'].includes(j.k)) return ['Làm nhà nước thì nơi ở theo nơi công tác. Muốn đi thì xin nghỉ trước', 'In a public post you live where you are assigned. Resign first if you want to go'];
    if (S.farm) return ['Bạn đang làm nông ở đây', 'You are farming here']; if (SY.inResidency(S)) return ['Không làm được lúc này', 'Not possible right now'];
    if (g.spouse && !SY.sepd(S) && g.spouse.c < 42) return X('{n} không muốn đi. Cần thân hơn 42', '{n} does not want to go. You need a closeness above 42', { n: short(g.spouse.n) });
    return spare(S) < SY.moveCost(S) ? X('Cần {v}', 'Needs {v}', { v: M(SY.moveCost(S)) }) : null;
  };
  SY.transferP = S => SY.isCorp(S) && S.job.e !== null && S.job.e !== undefined ? clamp(0.2 + ((S.job.perf || 55) - 40) / 110 + S.job.lv * 0.05, 0.05, 0.85) : 0;
  /* how: 'xin' xin công ty điều chuyển, '' cứ đi rồi tìm việc */
  SY.moveTo = function (S, i, how) {
    i = +i; if (!SY.D.prov[i] || SY.moveOff(S, i) || S.q.length) return null; const g = SY.G(S), j = S.job; S.yr.move = 1; S.d = {}; let t;
    if (how === 'xin') {
      const p = SY.transferP(S); if (!p) { S.d = null; return null; }
      if (!chance(S, p)) { g.fx({ joy: -3 }); const d = S.d; S.d = null; t = X('Công ty chưa có chỗ ở {p}. Sếp hỏi bạn có chuyện gì ở đây không.', 'There is no opening in {p}. Your boss asks if something is wrong here.', { p: pv(i) }); log(S, t, 'work'); return { t, d }; }
      j.gross = Math.max(SY.LAW.minWage[SY.D.prov[i].zone - 1], Math.round(j.gross * SY.payK(SY.D.prov[i]) / SY.payK(SY.prov(S)) / 1e5) * 1e5); j.prov = i; delete j.bs;
    } else if (j) SY.leaveJob(S, 'quit');
    const back = i === SY.homeP(S), s = g.spouse; g.pay(SY.moveCost(S)); S.me.p = i; S.fl.moved = back && g.parent() && !s ? 0 : 1; S.fl.rs = 0; S.board = null;
    if (s && !SY.sepd(S)) { g.bond(s, -5); if (s.gross && !s.ret) s.gross = Math.round(s.gross * 0.95 / 1e5) * 1e5; } const pa = g.rel('partner'); if (pa) g.bond(pa, -14);
    g.kids.forEach(k => { if (k.age >= 6 && k.age < 18) { g.bond(k, -5); const u = SY.kidUp(k); u.j = clamp(u.j - 9); if (u.sc === 2 && !SY.D.prov[i].city) u.sc = 1; } }); g.rels('friend').forEach(r => g.bond(r, -9)); if (back) { g.bond('mother', 7); g.bond('father', 7); } else { g.bond('mother', -3); g.bond('father', -3); }
    g.fx({ joy: back ? 2 : -2 });
    t = back ? X('Bạn dọn về {p}. Phòng cũ giờ để máy khâu và 14 cái chăn.', 'You move back to {p}. Your old room now holds a sewing machine and fourteen blankets.', { p: pv(i) }) : pick(S, [X('Bạn chuyển tới {p} với hai vali và một cái quạt. Phòng mới nhìn ra tường nhà bên cạnh.', 'You move to {p} with two suitcases and a fan. The new room looks out on next door\'s wall.', { p: pv(i) }), X('Bạn tới {p} lúc nửa đêm. Người đầu tiên nói chuyện với bạn là bác bảo vệ, hỏi bạn gửi xe tháng hay ngày.', 'You reach {p} at midnight. The first person to speak to you is the guard, asking if you want monthly parking.', { p: pv(i) })]);
    const d = S.d; S.d = null; log(S, t, 'life'); if (!back && S.fl.tt !== i) SY.enqueue(S, 'cty_tamtru', { p: pv(i), i }); return { t, d };
  };
  SY.shareOff = S => { const g = SY.G(S); return S.age < 18 || S.jail || S.mil || S.abroad ? ['Không làm được lúc này', 'Not possible right now'] : g.spouse || g.kids.length ? ['Chỉ khi sống một mình', 'Only when you live alone'] : SY.withParents(S) || SY.liveHome(S) ? ['Bạn không phải thuê nhà', 'You are not renting'] : null; };
  SY.shareSet = function (S) { if (!S.fl.rs && SY.shareOff(S)) return null; S.fl.rs = S.fl.rs ? 0 : 1; const t = S.fl.rs ? ['Bạn ở ghép. Ba người, một nhà tắm, một bảng phân công không ai đọc.', 'You share a place. Three people, one bathroom, one rota nobody reads.'] : ['Bạn ra ở riêng. Lần đầu sau nhiều tháng, tủ lạnh chỉ có đồ của bạn, tức là gần như trống.', 'You move into your own place. For the first time in months the fridge holds only your food, which is to say almost nothing.']; log(S, t, 'life'); return { t }; };
  function cityYear(S, g) { if (S.fl.rs) { if (SY.shareOff(S)) S.fl.rs = 0; else { g.fx({ joy: -1.5 }); if (g.rels('friend').length < 5 && chance(S, 0.18)) { const r = SY.newPal(S, clamp(S.age + ri(S, -3, 4), 18, 90), 55); log(S, X('{n}, người ở ghép, thành bạn thân sau một đêm mất điện.', '{n}, your flatmate, becomes a close friend after a night without power.', { n: r.n }), 'life'); } } } S.d = null; }

  /* ---------- life at work ---------- */
  SY.BOSS = [{ t: ['Tận tâm, chịu khó chỉ việc', 'Takes time to teach you'], c: 62, b: -5, p: 1.5, w: 3 }, { t: ['Soi từng dấu phẩy', 'Checks every comma'], c: 46, b: 6, p: 0.5, w: 3 }, { t: ['Hay nhận công của người khác', 'Takes credit for others\' work'], c: 42, b: 4, p: -2, w: 2 }, { t: ['Dễ tính, ít khi có mặt', 'Easy-going and rarely there'], c: 54, b: -1, p: -0.5, w: 3 }];
  SY.offOn = S => !!S.job && !S.jail && !S.mil && !S.abroad && (SY.isCorp(S) || SY.isUnit(S)) && !(S.job.lv >= 7);
  SY.bossOf = S => S.job.bs || (S.job.bs = newBoss(S));
  const newBoss = S => { const i = SY.BOSS.indexOf(wpick(S, SY.BOSS, b => b.w)); return { t: i, c: clamp(SY.BOSS[i].c + rn(S) * 8), n: SY.fullname(S, chance(S, 0.5) ? 'M' : 'F') }; };
  const raiseP = S => clamp(0.12 + ((S.job.perf || 55) - 40) / 130 + (S.job.bs.c - 50) / 220 - (S.job.ry !== undefined && S.age - S.job.ry < 2 ? 0.25 : 0), 0.03, 0.85), huntP = S => clamp(0.18 + ((S.job.perf || 55) - 50) / 120 + S.job.lv * 0.05 + (S.st.rep - 50) / 250, 0.05, 0.75);
  SY.offActs = function (S) {
    if (!SY.offOn(S) || !S.job.bs) return []; const y = S.yr, corp = SY.isCorp(S), P = p => Math.round(p * 100) + '%', k = i => y['of_' + i] ? ['Mỗi năm một lần', 'Once a year'] : null;
    return [
      corp && { id: 'luong', l: ['Xin tăng lương', 'Ask for a raise'], s: X('Khả năng {p}, tăng 5 đến 9% (thông số trò chơi)', '{p} chance of 5 to 9% (game setting)', { p: P(raiseP(S)) }), off: k('luong') || (S.job.y < 1 ? ['Làm đủ một năm đã', 'Finish a full year first'] : null) },
      { id: 'sep', l: ['Nói chuyện riêng với sếp', 'Talk to your boss one to one'], s: ['Hỏi việc, hỏi kỳ vọng, không hỏi tin đồn', 'About the work and what is expected, not the gossip'], off: k('sep') },
      { id: 'nghi', l: ['Dùng hết ngày phép', 'Take all your leave'], s: ['Kiệt sức giảm mạnh', 'Burnout drops a lot'], off: k('nghi') },
      { id: 'ranh', l: ['Không trả lời tin nhắn sau 8 giờ tối', 'Stop answering messages after 8 pm'], s: ['Kiệt sức giảm, sếp có thể khó chịu', 'Burnout drops; your boss may not like it'], off: k('ranh') },
      { id: 'them', l: ['Nhận thêm việc, làm cuối tuần', 'Take on weekend work'], s: X('Thêm khoảng {v}, kiệt sức tăng mạnh', 'About {v} more; burnout climbs', { v: M(otPay(S)) }), off: k('them') },
      corp && { id: 'san', l: ['Gửi hồ sơ cho người săn đầu người', 'Send your CV to a headhunter'], s: X('Khả năng có lời mời tốt hơn: {p}', '{p} chance of a better offer', { p: P(huntP(S)) }), off: k('san') || (S.job.lv > 6 ? ['Ở cấp này người ta tự gọi', 'At your level they call you'] : null) }
    ].filter(Boolean);
  };
  const otPay = S => Math.round(SY.grossMonth(S) * 0.9 / 1e5) * 1e5;
  /* lời mời: cùng nghề, công ty khác, lương cao hơn 10 đến 25% */
  SY.huntOffer = function (S) { const j = S.job, o = SY.D.occ[j.o], l = (SY.D.empBy[o.id] || []).filter(e => e !== j.e && ['private', 'fdi', 'soe'].includes(SY.D.emp[e].k)), e = l.length ? wpick(S, l, e => SY.D.emp[e].prov === S.me.p ? 5 : SY.D.prov[SY.D.emp[e].prov] && SY.D.prov[SY.D.emp[e].prov].big ? 1.5 : 0.4) : null; if (e === null) return null; const up = 0.1 + rnd(S) * 0.15, pr = SY.D.emp[e].prov, k = SY.payK(SY.D.prov[pr]) / SY.payK(SY.prov(S)); return { b: { o: j.o, e, lv: j.lv, k: SY.D.emp[e].k, prov: pr, gross: Math.round(j.gross * (1 + up) * k / 1e5) * 1e5 }, far: pr !== S.me.p }; };
  SY.huntCall = function (S) { const x = SY.huntOffer(S); if (!x) return false; const n = SY.empName(x.b); SY.enqueue(S, 'of_moi', { b: x.b, e: n, v: M(x.b.gross), o: M(S.job.gross), p: pv(x.b.prov), far: x.far ? 1 : 0 }); return true; };
  SY.doOff = function (S, id) {
    const a = SY.offActs(S).find(x => x.id === id), g = SY.G(S), j = S.job; if (!a || a.off || S.q.length) return null; S.yr['of_' + id] = 1; const b = j.bs, bn = v => { S.bn = clamp((S.bn || 0) + v); }; let t; S.d = {};
    if (id === 'luong') { const p = raiseP(S); j.ry = S.age; if (chance(S, p)) { const r = 0.05 + rnd(S) * 0.04; g.raise(r).fx({ joy: 6 }); t = X('Bạn mang ba con số và một câu hỏi. Sếp ký tăng {p}%.', 'You bring three figures and one question. Your boss signs off {p}%.', { p: Math.round(r * 100) }); } else { g.fx({ joy: -4 }); b.c = clamp(b.c - 4); t = ['Sếp bảo năm nay khó khăn. Ngoài bãi xe, xe của sếp vừa được thay.', 'It has been a hard year, says your boss. There is a new car in the boss\'s parking space.']; } }
    else if (id === 'sep') { b.c = clamp(b.c + [9, 5, 3, 6][b.t]); g.fx({ joy: 1 }); g.perf(1); t = [['Sếp vẽ cho bạn cả con đường trên một tờ giấy ăn. Bạn giữ tờ giấy ăn.', 'Your boss draws the whole path on a napkin. You keep the napkin.'], ['Sếp đưa bạn một danh sách 32 lỗi hay gặp. Nó có ích thật.', 'Your boss gives you a list of 32 common mistakes. It is genuinely useful.'], ['Sếp khen ý tưởng của bạn hay. Hôm sau bạn nghe lại nó trong cuộc họp, giọng khác.', 'Your boss likes your idea. Next day you hear it again in a meeting, in a different voice.'], ['Sếp hẹn 9 giờ, tới lúc 11 giờ, rất vui được gặp bạn.', 'Your boss says nine, arrives at eleven and is delighted to see you.']][b.t]; }
    else if (id === 'nghi') { bn(-26); g.fx({ joy: 5, hp: 2 }); g.perf(-1); t = ['Bạn nghỉ hết phép. Tới ngày thứ tư, bạn thôi nghe thấy tiếng chuông tin nhắn không có thật.', 'You take all your leave. By day four you stop hearing message tones that are not there.']; }
    else if (id === 'ranh') { bn(-13); const bad = chance(S, [0.2, 0.75, 0.5, 0.1][b.t]); if (bad) b.c = clamp(b.c - 6); t = bad ? ['Tối đầu tiên sếp nhắn sáu tin. Sáng hôm sau sếp hỏi bạn có bị mất điện thoại không.', 'On the first night your boss sends six messages. In the morning you are asked if you lost your phone.'] : ['Không ai để ý. Hóa ra phần lớn việc gấp chỉ gấp với người gửi.', 'Nobody notices. Most urgent things, it turns out, are urgent only to the sender.']; }
    else if (id === 'them') { const v = otPay(S); S.cash += v; bn(17); g.fx({ hp: -2, joy: -3 }); g.perf(4); t = X('Bạn làm mười mấy cuối tuần liền, thêm {v}. Cây trong phòng khách chết vào khoảng cuối tuần thứ chín.', 'You work a dozen weekends in a row for {v}. The plant in the living room dies around weekend nine.', { v: M(v) }); }
    else { if (chance(S, huntP(S)) && SY.huntCall(S)) t = ['Có người gọi lại trong ba ngày, giọng rất ấm.', 'Someone calls back within three days, in a very warm voice.']; else { g.fx({ joy: -1 }); t = ['Họ nói sẽ giữ liên lạc. Họ giữ rất chặt.', 'They say they will keep in touch. They keep it very close to their chest.']; } }
    const d = S.d; S.d = null; log(S, t, 'work'); return { t, d };
  };
  function offYear(S, g) {
    if (!SY.offOn(S)) { if (S.bn) S.bn = clamp(S.bn - 25); return; }
    const j = S.job, first = !j.bs, b = SY.bossOf(S), B = SY.BOSS[b.t]; if (!first && chance(S, 0.12)) { j.bs = newBoss(S); if (S.q.length < 1 && chance(S, 0.35)) SY.enqueue(S, 'of_sepmoi', { n: j.bs.n, t: SY.low(SY.BOSS[j.bs.t].t) }); }
    b.c = clamp(b.c + (B.c - b.c) * 0.15 + ((j.perf || 55) - 55) * 0.06 + rn(S) * 2);
    { const to = 34 + [-26, 0, 34][S.eff] + B.b * 3.5 + (S.st.joy < 45 ? 12 : S.st.joy > 65 ? -6 : 0) + (j.lv >= 4 ? 6 : 0), v = S.bn || 0; S.bn = clamp(v + (to - v) * 0.28 + rn(S) * 4); }
    j.perf = clamp((j.perf === undefined ? 55 : j.perf) + B.p + (b.c - 50) / 40);
    if (S.bn > 70) { g.fx({ joy: -3, hp: -1 }); j.perf = clamp(j.perf - 3); S.d = null; if (!S.q.length && !(S.last.of_kiet > S.age - 4)) SY.enqueue(S, 'of_kiet'); }
    else if (SY.isCorp(S) && !S.q.length && S.age < 58 && j.lv <= 6 && (j.perf || 0) > 66 && chance(S, 0.07)) SY.huntCall(S);
  }

  /* ---------- old secrets ---------- */
  SY.SEC = {
    phaobai: ['Để bạn chịu tội thay trong phòng thi', 'Letting a friend take the blame in an exam'], quylop: ['Tiền quỹ lớp bị thiếu', 'The missing class fund'], nobanbe: ['Tiền vay bạn chưa trả', 'Money borrowed and never repaid'],
    khaigian: ['Dòng khai gian trong hồ sơ xin việc', 'The false line on your CV'], vachoi: ['Chiếc xe bạn quệt rồi bỏ đi', 'The car you scraped and drove away from'], loihua: ['Lời hứa với thầy cô cũ', 'A promise to an old teacher']
  };
  SY.secHas = (S, k) => (S.sec || []).some(x => x.k === k);
  SY.secAdd = (S, k) => { if (!SY.secHas(S, k)) (S.sec = S.sec || []).push({ k, a: S.age }); };
  SY.secDrop = (S, k) => { S.sec = (S.sec || []).filter(x => x.k !== k); };
  const OWN = { phaobai: [0, 8, 3], quylop: [6 * T, 6, 3], nobanbe: [30 * T, 8, 3], khaigian: [0, 5, -4], vachoi: [9 * T, 7, 3], loihua: [2 * T, 9, 1] };   // [trả bao nhiêu, tinh thần, uy tín]
  SY.secCost = k => OWN[k][0];
  SY.secOff = (S, k) => S.jail || S.mil || S.abroad ? ['Không làm được lúc này', 'Not possible right now'] : S.age < 18 ? X('Từ {n} tuổi', 'From age {n}', { n: 18 }) : spare(S) < OWN[k][0] ? X('Cần {v}', 'Needs {v}', { v: M(OWN[k][0]) }) : null;
  const TELL = {
    phaobai: ['Bạn tìm số của người bạn cũ và nói một mạch. Đầu dây im lặng, rồi: "Tôi biết từ hôm đó. Tôi chờ xem bạn mất bao lâu."', 'You find your old friend\'s number and say it all in one breath. Silence. Then: "I knew that very day. I wanted to see how long you would take."'],
    quylop: ['Bạn chuyển lại tiền quỹ, cộng cả lãi tự tính. Cô chủ nhiệm cũ trả lời: "Cô sẽ mua cây cho sân trường."', 'You send the money back with interest you worked out yourself. Your old teacher writes: "I will buy trees for the schoolyard."'],
    nobanbe: ['Bạn trả đủ. Người bạn đếm xong, đẩy lại một tờ: "Phần này để hôm nào đi ăn."', 'You pay it all back. Your friend counts it and pushes one note across: "Keep that for dinner some day."'],
    khaigian: ['Bạn tự sửa hồ sơ và báo nhân sự. Cuộc họp dài đúng chín phút. Đêm đó bạn ngủ tám tiếng.', 'You correct the file yourself and tell HR. The meeting lasts nine minutes. That night you sleep for eight hours.'],
    vachoi: ['Bạn tìm lại được người chủ xe nhờ bác bảo vệ cũ. Ông nhận tiền sơn, rồi mời bạn uống nước chè.', 'The old guard helps you find the owner. He takes the money for the paint, then offers you tea.'],
    loihua: ['Bạn về thăm. Thầy đã yếu, nhưng vẫn sửa cho bạn một lỗi chính tả trong tấm thiệp.', 'You go and visit. Your teacher is frail, and still corrects a spelling mistake in your card.']
  };
  SY.secTell = function (S, k) { if (!SY.secHas(S, k) || SY.secOff(S, k) || S.q.length) return null; const g = SY.G(S), o = OWN[k]; S.d = {}; if (o[0]) g.pay(o[0]); g.fx({ joy: o[1], rep: o[2] }); if (k === 'khaigian') g.perf(-6); SY.secDrop(S, k); g.ach('noithat'); const d = S.d; S.d = null; log(S, TELL[k], 'life'); return { t: TELL[k], d }; };
  function secYear(S, g) { const n = (S.sec || []).length; if (n) { g.fx({ joy: -0.5 * Math.min(4, n) }); S.d = null; } }
  SY.cityYear = function (S, g) { cityYear(S, g); offYear(S, g); secYear(S, g); };

  SY.addAct({ id: 'chuyentp', cat: 'soc', a: [18, 80], pan: 'city', free: 1, if: S => !S.jail && !S.mil && !S.abroad && !S.edu.uni && !S.edu.grade, l: ['Chuyển tới thành phố khác', 'Move to another city'], s: ['So lương, tiền thuê, chi tiêu trước khi đi', 'Compare pay, rent and living costs before you go'], f: () => null });
  SY.addAct({ id: 'chuyencu', cat: 'soc', a: [18, 100], pan: 'past', free: 1, if: S => (S.sec || []).length > 0, l: ['Chuyện cũ chưa nói', 'Things left unsaid'], s: S => X('{n} chuyện. Tự nói ra thì nhẹ hơn là để nó tìm tới', '{n} of them. Saying it yourself is easier than being found out', { n: String(S.sec.length) }), f: () => null });
})(globalThis.SY = globalThis.SY || {});
