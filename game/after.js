/* Sơ Yếu Lý Lịch: after a divorce. Who the children live with, weekends, child support both ways, and the family that comes next. Pure logic.
   con chung: r.cu = 'me' ở với bạn | 'ex' hoặc trống: ở với người kia; r.vs: tuổi lần cuối bạn đón cuối tuần; r.np: người kia không gửi cấp dưỡng
   người yêu: r.sk = { n, sex, a } con riêng của người ấy, 0 là không có | con riêng về ở cùng: role 'step', co: mã người bạn đời
   Luật Hôn nhân và gia đình 2014: con dưới 36 tháng giao cho mẹ nếu không có thỏa thuận khác, con từ đủ 7 tuổi được hỏi nguyện vọng (Điều 81), quyền thăm con (Điều 82, 83), đổi người nuôi (Điều 84), cha dượng mẹ kế (Điều 79).
   Khả năng được giao con, khả năng người kia chậm cấp dưỡng và khả năng người yêu có con riêng là ước tính của trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, ri, short, person, LAW } = SY;
  const byId = (S, id) => S.rel.find(r => r.id === id);
  /* con chung chưa đủ 18 tuổi với người đã ly hôn còn sống */
  SY.exKids = (S, id) => S.rel.filter(c => c.alive && c.role === 'child' && c.age < 18 && (c.co === undefined ? c.ad === undefined && S.age - c.age <= S.fl.divorced : id !== undefined ? c.co === id : S.rel.some(r => r.id === c.co && r.role === 'ex' && r.alive)));
  const half = S => LAW.minWage[SY.prov(S).zone - 1] * 0.5;
  /* khả năng tòa giao con cho bạn: 0..1 */
  SY.cuOdds = function (S, k, o) {
    const mum = S.me.sex === 'F', g = SY.G(S), inc = SY.netMonth(S); o = o || {};
    if (k.age < 3) return clamp(mum ? (inc < half(S) && !SY.liveHome(S) && S.cash < 50e6 ? 0.7 : 0.93) : 0.1, 0, 1);
    return Math.max(0.05, Math.min(0.95, 0.46 + (k.c - 62) / 110 * (k.age >= 7 ? 1.6 : 1) + (inc > 8e6 ? 0.07 : -0.1) + (SY.liveHome(S) || SY.withParents(S) ? 0.04 : 0) - (S.fl.record ? 0.25 : 0) - (S.fl.drink ? 0.1 : 0) - (S.eff === 2 ? 0.06 : 0) + (o.law ? 0.08 : 0)));
  };
  SY.cuSet = function (S, k, who) { k.cu = who; if (who === 'me') { delete k.vs; } else k.vs = S.age; S.fl.alimony = SY.exKids(S).filter(c => c.cu !== 'me').length; };
  /* ngay sau ly hôn: hỏi chuyện con */
  SY.cuAsk = function (S, sp) {
    const l = SY.exKids(S, sp.id); S.rel = S.rel.filter(r => !(r.role === 'step' && r.co === sp.id)); if (!l.length) { if (!SY.exKids(S).some(c => c.cu !== 'me')) S.fl.alimony = 0; return; }
    if (sp.reg === false) { l.forEach(k => SY.cuSet(S, k, 'me')); return; }   // cưới không đăng ký được: con đứng tên bạn
    for (const k of l) delete k.cu;
    SY.enqueue(S, 'dv_con', { id: sp.id, n: short(sp.n), k: l.map(c => short(c.n)).join(', '), m: l.length, y: Math.min(...l.map(c => c.age)), o: Math.max(...l.map(c => c.age)) });
  };
  SY.stepOf = S => { const s = SY.G(S).spouse; return s ? S.rel.filter(r => r.alive && r.role === 'step' && r.co === s.id) : []; };
  SY.stepCost = function (S) { const k = SY.costK(S.me.p); return Math.round(SY.stepOf(S).filter(r => r.age < 18).reduce((n, r) => n + (r.age < 6 ? 2.6e6 : 3.1e6) * [0.7, 1, 1.9][S.life - 1] * k * 12, 0)); };
  /* cưới người có con riêng: con về ở cùng */
  SY.stepIn = function (S, r) {
    if (!r.sk) return; const k = person(S, 'step', { n: r.sk.n, sex: r.sk.sex, age: r.sk.a, c: ri(S, 30, 46) + (r.sk.met ? 8 : 0), co: r.id, in: S.age }); S.rel.push(k); delete r.sk;
    log(S, X('{k}, con riêng của {n}, dọn về ở cùng. Con mang theo một ba lô và một câu hỏi chưa nói ra.', '{k}, {n}\'s child, moves in with a backpack and a question left unasked.', { k: short(k.n), n: short(r.n) }), 'love');
    if (k.age < 18) SY.enqueue(S, 'st_dau', { id: k.id, k: short(k.n), n: short(r.n), x: S.me.sex === 'M' ? 'bố' : 'mẹ', y: S.me.sex === 'M' ? 'Dad' : 'Mum' });
  };
  SY.afterYear = function (S, g) {
    /* người ở xa: thân nhạt dần nếu không gặp */
    const mine = SY.exKids(S);
    for (const k of mine) {
      if (k.cu !== 'me') { if (SY.supKid(S, k) && S.age - (k.vs || 0) >= 1) k.c = clamp(k.c - 2.5); continue; }
      const ex = byId(S, k.co); if (!ex || !ex.alive) continue;
      /* người kia gửi cấp dưỡng mức tối thiểu; có năm không gửi */
      if (k.np === undefined) k.np = chance(S, 0.28) ? 1 : 0;
      if (!k.np) S.cash += Math.round(half(S) * 12); else if (k.np === 1 && !S.q.length) { k.np = 2; SY.enqueue(S, 'dv_khongtra', { id: ex.id, n: short(ex.n), c: short(k.n), k: k.id, v: Math.round(half(S) * 12) }); }
    }
    /* người yêu có con riêng: biết sau khoảng một năm quen nhau */
    const pa = g.rel('partner');
    if (pa && pa.sk === undefined && S.age - (pa.since || 0) >= 1 && pa.age >= 27 && S.age >= 25) { pa.sk = chance(S, pa.age >= 33 || S.fl.divorced ? 0.3 : 0.1) ? { n: pa.sex === 'M' ? SY.kidName(S, pa.n.split(' ')[0], 'F') : SY.fullname(S, 'F'), sex: 'F', a: ri(S, 2, Math.max(3, Math.min(12, pa.age - 21))) } : 0; if (pa.sk && chance(S, 0.5)) { pa.sk.sex = 'M'; pa.sk.n = pa.sk.n.split(' ')[0] + ' ' + SY.given(S, 'M'); } if (pa.sk && !S.q.length) SY.enqueue(S, 'st_biet', { id: pa.id, n: short(pa.n), k: short(pa.sk.n), a: pa.sk.a }); }
    if (pa && pa.sk) pa.sk.a++;
    for (const r of SY.stepOf(S)) if (r.age === 18) { r.indep = 1; r.job = ['đi học, đi làm', 'studying and working']; log(S, r.c >= 60 ? X('{k} tròn 18 tuổi và dọn ra ở trọ. Con để lại chìa khóa nhà, rồi quay lại lấy: "Con giữ một cái nhé".', '{k} turns 18 and moves into a rented room, leaves the house key on the table, then comes back for it: "I will keep one, all right?"', { k: short(r.n) }) : X('{k} tròn 18 tuổi, dọn đi trong một buổi sáng. Phòng rất gọn.', '{k} turns 18 and is gone in a morning. The room is very tidy.', { k: short(r.n) }), 'love'); }
  };
  const far = S => mineFar(S).length > 0, mineFar = S => SY.exKids(S).filter(k => SY.supKid(S, k)); SY.farKids = mineFar;
  SY.addAct({ id: 'thamcon', cat: 'soc', a: [18, 80], if: S => far(S) && !S.jail && !S.mil && !S.abroad, l: ['Đón con cuối tuần', 'Have the children for the weekends'], cost: 6e6, s: S => X('Đón {k} đều đặn cả năm. Chi phí là ước tính', 'Pick up {k} regularly all year. The cost is an estimate', { k: mineFar(S).map(k => short(k.n)).join(', ') }), f: (S, g) => {
    const l = mineFar(S); for (const k of l) { k.vs = S.age + 1; g.bond(k, 9 * (105 - k.c) / 55); } g.fx({ joy: 5 });
    return X('Chiều thứ Sáu nào bạn cũng đứng ở cổng. {k} kể chuyện cả tuần trong mười phút đầu, rồi im lặng vui vẻ tới Chủ nhật.', 'Every Friday afternoon you are at the gate. {k} tells you the whole week in ten minutes, then is happily quiet until Sunday.', { k: short(l[0].n) }); } });
})(globalThis.SY = globalThis.SY || {});
