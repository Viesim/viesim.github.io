/* Sơ Yếu Lý Lịch: trying for a baby when it does not come. Pure logic.
   S.ttc = { co: id người bạn đời, y: số năm đã cố, k: 0 bình thường | 1 khó | 2 rất khó, who: 'm' | 'f' | 'b' | 'u', dx: đã khám, fix: đã chữa, n: số lần làm IVF, em: phôi trữ, end: đã dừng lại }
   Khoảng một phần sáu cặp đôi gặp khó, khả năng có thai và tỷ lệ thành công trong trò chơi là ước tính. Giá: bảng giá bệnh viện năm 2026. */
(function (SY) {
  'use strict';
  const { X, M, log, chance, clamp, wpick, short, ri } = SY, T = 1e6;
  const mate = S => { const s = SY.G(S).spouse; return s && s.sex !== S.me.sex ? s : null; }, her = S => S.me.sex === 'F' ? S.age : mate(S) ? mate(S).age : 99;
  SY.IVF = { cong: { t: ['Bệnh viện công lớn', 'Large public hospital'], c: 90 * T, k: 1 }, tu: { t: ['Phòng khám tư', 'Private clinic'], c: 140 * T, k: 1.04 } }; SY.IVFMOVE = 5 * T;
  SY.ivfP = S => { const a = her(S); return a < 30 ? 0.52 : a < 35 ? 0.47 : a < 38 ? 0.38 : a < 41 ? 0.27 : a < 45 ? 0.12 : 0.03; };
  /* hồ sơ của cặp này, tạo lần đầu khi bắt đầu muốn có con */
  const of = SY.ttcOf = function (S) {
    const s = mate(S); if (!s) return null; if (S.ttc && S.ttc.co === s.id) return S.ttc;
    const had = S.rel.some(r => r.role === 'child' && r.co === s.id && r.ad === undefined), k = wpick(S, had ? [[0, 92], [1, 7], [2, 1]] : [[0, 83], [1, 11], [2, 6]], x => x[1])[0];
    return S.ttc = { co: s.id, y: 0, k, who: wpick(S, [['m', 35], ['f', 35], ['b', 15], ['u', 15]], x => x[1])[0], n: 0, em: 0 };
  };
  /* hệ số nhân vào khả năng có thai tự nhiên mỗi năm */
  SY.ttcK = S => { const t = of(S); return t ? [1, t.fix ? 0.6 : 0.28, t.fix ? 0.12 : 0.03][t.k] : 1; };
  SY.ttcMiss = S => { const t = of(S); if (t) { t.y++; if (t.y >= 2 && !t.dx && !S.fl.ttcq && !S.q.length) { S.fl.ttcq = 1; SY.enqueue(S, 'ttc_kham'); } } };
  SY.ttcWait = S => { const t = S.ttc, s = mate(S); return !!t && !!s && t.co === s.id && t.y >= 1 && !t.end && !S.fl.preg && !SY.apart(S) && !SY.sepd(S); };
  const WHO = { m: ['Nguyên nhân nằm ở phía người chồng.', 'The cause is on the husband\'s side.'], f: ['Nguyên nhân nằm ở phía người vợ.', 'The cause is on the wife\'s side.'], b: ['Cả hai người đều có một phần nguyên nhân.', 'Both of you have part of the cause.'], u: ['Không tìm ra nguyên nhân. Bác sĩ nói chuyện này hay gặp hơn bạn nghĩ.', 'No cause is found. The doctor says this is more common than you think.'] };
  SY.ttcTest = function (S) { const t = of(S), g = SY.G(S); t.dx = 1; g.pay(6 * T); if (!t.k) return ['Kết quả của cả hai đều bình thường. Bác sĩ bảo cứ thong thả, và đừng đọc diễn đàn lúc nửa đêm.', 'Both sets of results are normal. The doctor tells you to take your time and stop reading forums at midnight.']; const w = WHO[t.who]; return [w[0] + (t.k === 2 ? ' Có thai tự nhiên là rất khó.' : ' Chữa được, nhưng cần thời gian.'), w[1] + (t.k === 2 ? ' Conceiving naturally will be very hard.' : ' It can be treated, but it takes time.')]; };
  SY.ttcActs = function (S) {
    const t = S.ttc, s = mate(S); if (!t || !s || t.co !== s.id || S.fl.preg) return []; const y = S.yr, far = SY.apart(S) || SY.sepd(S) ? ['Hai người đang ở xa nhau', 'You are living apart'] : null, once = k => y['tt_' + k] ? ['Mỗi năm một lần', 'Once a year'] : null, old = her(S) >= 50 ? ['Bác sĩ không nhận làm ở tuổi này', 'Doctors do not offer it at this age'] : null, P = Math.round(SY.ivfP(S) * 100) + '%', need = v => S.cash + S.inv.dep < v ? X('Cần {v}', 'Needs {v}', { v: M(v) }) : null;
    return [
      !t.dx && { id: 'kham', l: ['Cùng đi khám', 'Get tested together'], s: X('{v}, cả hai người cùng làm xét nghiệm (ước tính)', '{v}, tests for both of you (estimate)', { v: M(6 * T) }), off: far || old },
      t.dx && t.k > 0 && !t.fix && { id: 'chua', l: ['Điều trị nguyên nhân', 'Treat the cause'], s: X('{v}, tăng khả năng có thai tự nhiên (ước tính)', '{v}, raises the odds of conceiving naturally (estimate)', { v: M(25 * T) }), off: far || old || need(25 * T) },
      ...(t.dx ? Object.keys(SY.IVF).map(k => ({ id: 'ivf_' + k, l: X('Thụ tinh ống nghiệm: {n}', 'IVF: {n}', { n: [SY.IVF[k].t[0].toLowerCase(), SY.IVF[k].t[1].toLowerCase()] }), s: X('{v} một lần, khả năng thành công khoảng {p} (ước tính)', '{v} a round, about {p} chance of success (estimate)', { v: M(SY.IVF[k].c), p: P }), off: far || old || once('ivf') || need(SY.IVF[k].c) })) : []),
      t.em > 0 && { id: 'phoi', l: ['Chuyển phôi đã trữ', 'Transfer a frozen embryo'], s: X('{v} một lần, còn {n} phôi', '{v} a time, {n} left', { v: M(SY.IVFMOVE), n: t.em }), off: far || old || once('phoi') || need(SY.IVFMOVE) },
      { id: 'noi', l: ['Đi tư vấn tâm lý hai vợ chồng', 'See a counsellor together'], s: X('{v}, hai người gần nhau hơn', '{v}, brings you closer', { v: M(3 * T) }), off: far || once('noi') || need(3 * T) },
      !t.end && { id: 'dung', l: ['Cùng nhau dừng lại', 'Decide together to stop'], s: ['Thôi cố có con, sống với những gì đang có', 'Stop trying, and live with what you have'], off: null }
    ].filter(Boolean);
  };
  SY.ttcDo = function (S, id) {
    const a = SY.ttcActs(S).find(x => x.id === id), g = SY.G(S), t = S.ttc, s = mate(S); if (!a || a.off || S.q.length) return null; let r; S.d = {};
    const win = () => { S.fl.preg = 1; S.fl.trying = 0; delete t.end; g.fx({ joy: 16 }); g.bond(s, 6); return X('Điện thoại reo lúc bạn đang rửa bát. Kết quả dương tính. {n} ngồi thụp xuống sàn bếp, và bạn ngồi xuống cạnh.', 'The phone rings while you are washing up. The result is positive. {n} sinks to the kitchen floor and you sit down too.', { n: short(s.n) }); };
    const lose = () => { const c = s.c >= 60; g.fx({ joy: -12 }); g.bond(s, c ? 3 : -7); return c ? X('Không thành. Hai người lái xe về, không bật nhạc. Tới nhà {n} nắm tay bạn và không nói gì.', 'It does not work. You drive home with the radio off. At the door {n} takes your hand and says nothing.', { n: short(s.n) }) : X('Không thành. {n} nói một câu khó nghe trong xe, và bạn nói lại một câu còn khó nghe hơn.', 'It does not work. {n} says something hard in the car, and you say something harder.', { n: short(s.n) }); };
    if (id === 'kham') r = SY.ttcTest(S);
    else if (id === 'chua') { t.fix = S.age; g.pay(25 * T); g.fx({ hp: -2, joy: -2 }); r = ['Sáu tháng thuốc, lịch hẹn và những buổi sáng xin nghỉ nửa ngày. Cơ hội tăng lên, chậm.', 'Six months of medicine, appointments and mornings off work. The odds improve, slowly.']; }
    else if (id.startsWith('ivf_')) { const V = SY.IVF[id.slice(4)]; S.yr.tt_ivf = 1; t.n++; delete t.end; g.pay(V.c); g.fx({ hp: S.me.sex === 'F' ? -5 : -1, joy: -3 }); t.em += ri(S, 0, 3); r = chance(S, clamp(SY.ivfP(S) * V.k, 0, 0.9)) ? win() : lose(); }
    else if (id === 'phoi') { S.yr.tt_phoi = 1; t.em--; g.pay(SY.IVFMOVE); r = chance(S, clamp(SY.ivfP(S) * 0.85, 0, 0.9)) ? win() : lose(); }
    else if (id === 'noi') { S.yr.tt_noi = 1; g.pay(3 * T); g.bond(s, 9); g.fx({ joy: 5 }); r = X('Lần đầu tiên {n} nói mình cũng sợ. Hai người ra về muộn một tiếng, vì còn ngồi nói tiếp ở bãi xe.', 'For the first time {n} says they are scared too. You leave an hour late because you go on talking in the car park.', { n: short(s.n) }); }
    else if (id === 'dung') { t.end = S.age; S.fl.trying = 0; g.fx({ joy: 7 }); g.bond(s, 8); r = X('Bạn và {n} cất tập hồ sơ bệnh viện vào ngăn dưới cùng. Cuối tuần đó hai người đi biển, lần đầu sau mấy năm không phải xem lịch.', 'You and {n} put the hospital folder in the bottom drawer. That weekend you go to the sea, the first trip in years with no calendar to check.', { n: short(s.n) }); g.ach('dunglai'); }
    const d = S.d; S.d = null; log(S, r, 'love'); return { t: r, d };
  };
})(globalThis.SY = globalThis.SY || {});
