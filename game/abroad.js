/* Sơ Yếu Lý Lịch: working abroad on contract, the part after you say yes. Brokers, the end of the contract, staying on without papers. Pure logic.
   S.abroad thêm: br đi qua "cò" | il: tuổi bắt đầu ở lại trái phép | ex: số lần gia hạn | S.fl.noab: không đi nữa được | S.fl.langk: trình độ tiếng 0..3
   Luật 69/2020: cấm thu tiền môi giới của người lao động. Nghị định 283/2026: ở lại trái phép bị phạt 80 đến 100 triệu đồng.
   Giá của "cò", khả năng bị lừa, bị phát hiện và lương khi làm chui là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, M, log, chance, ri } = SY, T = 1e6;
  SY.contractor = S => !!S.abroad && !S.abroad.st; SY.legalAb = S => SY.contractor(S) && !S.abroad.il;
  SY.BROKER = { jp: 170 * T, kr: 260 * T, tw: 130 * T }; SY.BRSCAM = 0.45;
  /* đi qua người môi giới không có giấy phép */
  SY.brokerOff = function (S, c) {
    const o = SY.abroadList(S).find(x => x.c === c); if (!o || !SY.BROKER[c]) return ['Không làm được lúc này', 'Not possible right now'];
    if (S.age < o.D.min || S.age > 45) return X('Tuổi từ {a} đến {b}', 'Ages {a} to {b}', { a: o.D.min, b: 45 }); if (S.yr.brk) return ['Mỗi năm một lần', 'Once a year']; return S.fl.noab || S.fl.record ? ['Không ai nhận hồ sơ của bạn nữa', 'Nobody will take your file any more'] : null;
  };
  SY.goBroker = function (S, c) {
    if (!SY.ABROAD[c] || SY.brokerOff(S, c) || S.q.length) return null; const g = SY.G(S), v = SY.BROKER[c], n = SY.ABROAD[c].t; S.yr.brk = 1; S.d = {}; g.pay(v);
    if (chance(S, SY.BRSCAM)) { S.fl.brk = (S.fl.brk || 0) + 1; g.fx({ joy: -18, rep: -3 }); const d = S.d; S.d = null; const t = X('Bạn đưa {v} và chờ lịch bay. Một tháng sau số điện thoại không liên lạc được, văn phòng thành tiệm trà sữa. Không có chuyến bay nào cả.', 'You hand over {v} and wait for a flight date. A month later the number is dead and the office sells bubble tea. There was never a flight.', { v: M(v) }); log(S, t, 'work'); return { t, d }; }
    S.d = null; SY.goAbroad(S, c, 1);
    const t = X('Bạn tới {n}. Việc không giống lời hứa: lương thấp hơn hợp đồng, phòng tám người, và món nợ {v} đi theo bạn.', 'You reach {n}. The job is not what was promised: less pay than the contract says, eight to a room, and a debt of {v} that came with you.', { n, v: M(v) }); log(S, t, 'work'); return { ok: true, t };
  };
  /* hệ số lương năm nay */
  SY.abPay = S => (S.abroad.br ? 0.78 : 1) * (S.abroad.il ? 1.2 : 1);
  SY.comeHome = function (S, why) {
    const a = S.abroad, D = SY.ABROAD[a.c], g = SY.G(S), back = why === 'deport' ? 0 : a.il ? 0 : (a.dep || 0) + (why === 'early' || a.br ? 0 : D.bonus); S.cash += back; SY.endAbroad(S); S.fl.back = a.c; S.fl.lang = a.c; S.fl.homeA = S.age;
    if (why !== 'deport') { g.fx({ joy: 9, rep: a.il ? -2 : 2 }); S.d = null; }
    return back ? X('Hết hợp đồng, bạn về nước và nhận {b} tiền hoàn ký quỹ hoặc hỗ trợ về nước.', 'The contract ends and you come home, with {b} back from your deposit or as a return bonus.', { b: M(back) }) : ['Bạn về nước. Ở sân bay, cô bán sim hỏi bạn là khách nước nào.', 'You come home. At the airport the woman selling SIM cards asks which country you are from.'];
  };
  SY.deport = function (S) {
    const g = SY.G(S), n = SY.ABROAD[S.abroad.c].t, v = ri(S, 80, 100) * T; g.pay(v); SY.comeHome(S, 'deport'); S.fl.noab = S.age; g.fx({ joy: -20, rep: -12, hp: -4 }); S.d = null;
    const t = X('Cảnh sát kiểm tra xưởng lúc ba giờ sáng. Bạn bị trục xuất khỏi {n}, mất tiền ký quỹ, về nước nộp phạt {v} và không đi lao động nước ngoài được nữa.', 'Police raid the workshop at three in the morning. You are deported from {n}, lose your deposit, pay a fine of {v} at home and can never work abroad again.', { n, v: M(v) }); log(S, t, 'gov'); return t;
  };
  SY.runOff = S => { const a = S.abroad; a.il = S.age; a.left = 99; a.dep = 0; S.fl.ranoff = S.age; };
  SY.extendP = S => { const a = S.abroad; return Math.max(0.1, Math.min(0.9, 0.5 + (S.fl.langk || 0) * 0.12 - (a.br ? 0.25 : 0) - (a.ex || 0) * 0.2 - Math.max(0, S.age - 38) * 0.04)); };
  /* mỗi năm ở lại trái phép: trả lời true nếu đã bị đưa về */
  SY.illegalYear = function (S, g) {
    if (!S.abroad.il || S.age === S.abroad.il) return false; g.fx({ joy: -6, hp: -3 }); S.d = null;
    if (chance(S, 0.3)) { SY.deport(S); return true; } return false;
  };
  SY.LANGT = [['chưa biết tiếng', 'no language yet'], ['đủ đi chợ', 'enough for the market'], ['nói chuyện được', 'can hold a conversation'], ['làm phiên dịch được', 'good enough to interpret']];
})(globalThis.SY = globalThis.SY || {});
