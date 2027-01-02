/* Sơ Yếu Lý Lịch: driving. Licence points, drink-driving, and what happens when somebody gets hurt. Pure logic.
   S.lp = { n: điểm còn lại 0..12, d: tuổi lúc bị trừ gần nhất } | S.fl.licBan: tước bằng tới tuổi này | S.fl.hit: từng gây tai nạn có người bị nạn
   Mức phạt: Nghị định 168/2024, sửa đổi 2026. Khung hình phạt: Điều 247 Bộ luật Hình sự 2026. Khả năng gặp chốt, gây tai nạn và tiền bồi thường là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, M, log, chance, ri, clamp } = SY, T = 1e6;
  const veh = (S, k) => S.assets.some(a => a.k === k);
  SY.LICMAX = 12; SY.licPts = S => S.lp ? S.lp.n : 12;
  SY.hasLic = S => !!(S.fl.licA || S.fl.licM || S.fl.licB);
  /* có xe và đang ở nhà, có thể tự lái */
  SY.drives = S => SY.kit.free(S) && SY.disDrive(S) && !SY.wanted(S) && S.age >= 18 && (veh(S, 'moto') || veh(S, 'car')) && !(S.fl.licBan > S.age);
  SY.byCar = S => veh(S, 'car') && !!S.fl.licB;
  SY.losePts = function (S, n) {
    if (!SY.hasLic(S)) return 0; const l = S.lp = S.lp || { n: 12, d: S.age }, was = l.n; l.n = Math.max(0, l.n - n); l.d = S.age;
    if (!l.n) S.fl.licBan = Math.max(S.fl.licBan || 0, S.age + 1); return was - l.n;
  };
  SY.licTake = function (S, yrs) { S.fl.licBan = S.age + yrs; delete S.fl.licA; delete S.fl.licB; delete S.fl.licM; delete S.lp; };
  const ALC = { moto: [[2, 3], [6, 8], [8, 10]], car: [[6, 8], [18, 20], [30, 40]] };
  const ptTxt = S => SY.hasLic(S) ? X(' Bằng lái còn {n} điểm.', ' Your licence is down to {n} points.', { n: SY.licPts(S) }) : ['', ''];
  const join = (a, b) => [a[0] + b[0], a[1] + b[1]];
  /* bị bắt khi có nồng độ cồn, mức 1 đến 3 */
  SY.drunkFine = function (S, lv, car) {
    const g = SY.G(S), r = ALC[car ? 'car' : 'moto'][lv - 1], v = ri(S, r[0] * 2, r[1] * 2) / 2 * T; g.pay(v); g.fx({ joy: -5 - lv * 2, rep: -2 - lv }); S.fl.alc = (S.fl.alc || 0) + 1;
    if (lv === 3) { SY.licTake(S, 2); return X('Máy đo báo mức cao nhất. Bạn nộp phạt {v} và bị tước bằng lái 23 tháng. Xe ở lại bãi, bạn đi bộ về.', 'The meter shows the top level. You pay {v} and lose your licence for 23 months. The vehicle stays in the pound and you walk home.', { v: M(v) }); }
    SY.losePts(S, [4, 10][lv - 1]); return join(X('Chốt kiểm tra ngay đầu cầu. Bạn nộp phạt {v}.', 'There is a checkpoint by the bridge. You pay a fine of {v}.', { v: M(v) }), ptTxt(S));
  };
  /* uống rồi tự lái: về được, bị phạt, tự ngã, hoặc gây tai nạn cho người khác */
  SY.drunkDrive = function (S, lv, o) {
    const g = SY.G(S), car = SY.byCar(S), r = SY.rnd(S), k = [0.5, 1, 1.7][lv - 1]; o = o || {};
    if (r < 0.012 * k && S.age >= 18) { SY.die(S, ['tai nạn giao thông sau khi uống rượu bia', 'a crash after drinking']); return ['Bạn không về tới nhà.', 'You never get home.']; }
    if (r < 0.06 * k) { S.fl.alc = (S.fl.alc || 0) + 1; g.push('rd_nan', { alc: 1, car: car ? 1 : 0 }); return ['Bạn không kịp thấy người ấy. Chỉ nghe một tiếng động, rồi cả con đường im lặng.', 'You never see them. There is a sound, and then the whole street goes quiet.']; }
    if (r < 0.14 * k) { const v = ri(S, 15, 45) * T; g.fx({ hp: -16 * k, joy: -12 }); g.pay(v); return X('Bạn ngã ở khúc cua và tỉnh dậy trong phòng cấp cứu. Viện phí {v}. Bác sĩ hỏi uống bao nhiêu, rồi ghi vào bệnh án.', 'You go down on a bend and wake in the emergency room. The bill is {v}. The doctor asks how much you drank and writes it in the file.', { v: M(v) }); }
    if (r < 0.14 * k + (o.stop || 0.4)) return SY.drunkFine(S, lv, car);
    g.fx({ joy: -3 }); return ['Bạn về tới nhà và không nhớ mình đã đi đường nào. Đó không phải là may mắn, đó là một lần nợ.', 'You get home and cannot remember the way. That was not luck. That was a debt you have not paid yet.'];
  };
  /* một lỗi thường: trả lời về số tiền và điểm */
  SY.roadFine = function (S, lo, hi, pts) { const g = SY.G(S), v = Math.round((lo + SY.rnd(S) * (hi - lo)) / 1e5) * 1e5; g.pay(v); g.fx({ joy: -4 }); if (pts) SY.losePts(S, pts); return join(X('Bạn nộp phạt {v}.', 'You pay a fine of {v}.', { v: M(v) }), pts ? ptTxt(S) : ['', '']); };
  /* gây tai nạn có người bị nạn. o: alc có cồn, run bỏ chạy, dead người ấy không qua khỏi */
  SY.roadTrial = function (S, o) {
    const g = SY.G(S), bad = o.alc || o.run || !SY.hasLic(S), comp = (o.dead ? ri(S, 150, 300) : ri(S, 40, 110)) * T; S.fl.hit = S.age; g.pay(comp);
    if (!o.dead && !bad) { g.fx({ joy: -12, rep: -4 }); return X('Người ấy nằm viện hai tháng rồi đi lại được. Bạn trả viện phí và bồi thường {v}, và tuần nào cũng vào thăm.', 'They spend two months in hospital and walk again. You pay {v} in bills and compensation and visit every week.', { v: M(comp) }); }
    if (!o.dead) { g.fx({ joy: -18, rep: -12 }); if (SY.hasLic(S)) SY.licTake(S, 2); return X('Người ấy sống, nhưng không đi lại được như trước. Bạn bồi thường {v}, mất bằng lái, và từ đó không dám đi qua con đường ấy.', 'They live, but will never walk as before. You pay {v}, lose your licence, and never take that road again.', { v: M(comp) }); }
    S.fl.killed = S.age;
    if (!bad && chance(S, 0.6)) { const tr = ri(S, 2, 4); S.fl.record = S.age; S.fl.treo = S.age + tr; S.fl.recEnd = S.age + tr + 1; S.fl.con = S.age; g.fx({ joy: -26, rep: -12 }); return X('Người ấy không qua khỏi. Bạn bồi thường {v}. Tòa phạt tù nhưng cho hưởng án treo, thử thách {t} năm. Gia đình họ không nhìn bạn một lần nào.', 'They do not survive. You pay {v} in compensation. The court gives a suspended sentence with {t} years of probation. Their family never once looks at you.', { v: M(comp), t: tr }); }
    const y = bad ? ri(S, o.alc && o.run ? 6 : 3, o.alc && o.run ? 10 : 7) : ri(S, 1, 3); SY.licTake(S, 2);
    return join(X('Người ấy không qua khỏi. Bạn bồi thường {v}. ', 'They do not survive. You pay {v} in compensation. ', { v: M(comp) }), SY.jail(S, y, ['tội vi phạm quy định về tham gia giao thông đường bộ', 'breaking road traffic rules and causing a death']));
  };
  SY.roadYear = function (S) {
    if (S.lp && S.age > S.lp.d + 1 && S.lp.n > 0) delete S.lp;
    if (S.lp && !SY.hasLic(S)) delete S.lp;
  };
  SY.roadNote = S => S.fl.licBan > S.age && !(S.lp && !S.lp.n) ? X('Bằng lái bị tước tới năm {a} tuổi', 'Licence suspended until age {a}', { a: S.fl.licBan }) : S.lp && SY.hasLic(S) ? X('Bằng lái còn {n}/12 điểm', 'Licence points: {n} of 12', { n: S.lp.n }) : null;

  SY.addAct({ id: 'phuchoi', cat: 'pap', a: [18, 90], if: S => !!S.lp && !S.lp.n && SY.hasLic(S), off: S => S.fl.licBan > S.age ? ['Phải chờ ít nhất 6 tháng, sang năm mới được thi', 'You must wait at least 6 months: try next year'] : null, cost: 1e6, l: ['Thi lại kiến thức để phục hồi điểm bằng lái', 'Sit the test to restore your licence points'], s: ['Bằng lái hết điểm thì không được lái xe', 'You may not drive on a licence with no points'],
    f: (S, g) => { if (chance(S, clamp(0.6 + (S.st.iq - 50) / 120, 0.4, 0.95))) { delete S.lp; g.fx({ joy: 3 }); return ['Bạn đạt bài kiểm tra luật giao thông. Bằng lái trở lại đủ 12 điểm.', 'You pass the traffic-law test. Your licence is back to 12 points.']; } g.fx({ joy: -3 }); return ['Bạn trượt ở câu về nồng độ cồn. Giám thị nhìn bạn khá lâu.', 'You fail on the question about alcohol. The examiner looks at you for quite a while.']; } });
  SY.addAct({ id: 'laixean', cat: 'pap', a: [18, 80], if: S => SY.drives(S) && !S.fl.safe, cost: 3e6, l: ['Học lái xe an toàn', 'Take a safe-driving course'], s: ['Giảm hẳn khả năng gặp tai nạn. Chi phí ước tính', 'Cuts your risk of a crash. Cost is an estimate'], f: (S, g) => { S.fl.safe = S.age; g.fx({ hp: 1, joy: 1 }); return ['Bạn học phanh gấp trên đường ướt. Hóa ra hai mươi năm nay bạn phanh sai.', 'You practise hard braking on a wet road. It turns out you have been doing it wrong for twenty years.']; } });
  SY.roadP = (S, p) => p * (S.fl.safe ? 0.5 : 1) * (S.age < 25 ? 1.3 : S.age > 72 ? 1.6 : 1);
})(globalThis.SY = globalThis.SY || {});
