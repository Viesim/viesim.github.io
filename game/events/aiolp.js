/* Sơ Yếu Lý Lịch: the AI olympiads. School pupils (VOAI, then the team for the IOAI) and university students (OlpAI). */
(function (SY) {
  'use strict';
  const { clamp, X, M, wpick } = SY, { E, Q, c, awOne: one, awAsk: ask, awOpts: opts, awNext: next } = SY.kit;
  const pc = p => Math.round(p * 100) + '%';

  /* ---------- school pupils ---------- */
  /* sức thi AI của học sinh, từ 0 đến 1,2 (ước tính): học lực, năng khiếu toán, lớp chuyên, giải Tin quốc gia */
  SY.aiK = S => clamp((S.st.iq + S.tal.toan * 6 - 74) / 50 + ({ tin: 0.14, toan: 0.08 }[S.edu.cl] || 0) + (S.fl.hsg && S.fl.hsg.s === 'tin' ? 0.12 : 0) + (S.eff - 1) * 0.05, 0, 1.2);
  /* sơ loại: năm 2026 có 246 trong 1.188 thí sinh vào vòng hai, khoảng 21%. Chung kết: năm 2025 có 87 trong 98 em có giải; tỷ lệ giữa các hạng giải là ước tính */
  SY.aiP1 = S => clamp(0.12 + 0.55 * SY.aiK(S), 0.03, 0.85);
  SY.AIW = [[1, 8], [2, 17], [3, 27], [4, 48]];
  const aiZ = S => (SY.aiK(S) - 0.35) * 4;
  /* vào đội tuyển 8 người: chỉ xét giải nhất, giải nhì (thông số trò chơi) */
  SY.aiTeam = (S, g) => g > 2 ? 0 : clamp([0, 0.42, 0.14][g] + 0.35 * SY.aiK(S), 0, 0.9);
  /* huy chương của 16 lượt học sinh Việt Nam năm 2025 và 2026: 5 vàng, 2 bạc, 7 đồng, 1 khuyến khích, 1 không có giải */
  SY.IOAIW = [[1, 5], [2, 2], [3, 7], [4, 1], [0, 1]];

  const fin = (S, g, b) => {
    if (!g.chance(clamp(0.7 + 0.25 * SY.aiK(S) + b, 0.4, 0.97))) { g.fx({ joy: -3, iq: 0.6 }); return ['Mô hình của bạn chạy xong sau giờ nộp bài mười phút. Lần này không có giải.', 'Your model finishes training ten minutes after the deadline. No prize this time.']; }
    const k = wpick(S, SY.tier(SY.AIW, aiZ(S) + b * 4), x => x[1])[0], o = S.fl.voai; if (!o || k < o.g) S.fl.voai = { g: k, a: S.age };
    g.fx({ joy: [0, 12, 10, 7, 4][k], rep: [0, 6, 5, 3, 1][k], iq: 0.8 }); if (k <= 2) next(S, 'aw_voai', { r: 3, g: k, q: one(S, 'ai') });
    return X('{g} Olympic AI học sinh.{t}', '{g} in the school AI olympiad.{t}', { g: SY.OLG[k], t: k <= 2 ? [' Bạn được xét vào đội tuyển dự Olympic AI quốc tế.', ' You are considered for the international team.'] : [' Muốn được xét vào đội tuyển quốc tế thì cần từ giải nhì.', ' The international team only looks at second prize or better.'] });
  };
  E('aw_voai', 'edu', null, (S, g, p) => [['Olympic AI học sinh: sơ loại', 'School AI olympiad: first round'], 0, ['Olympic AI học sinh: chung kết', 'School AI olympiad: the final'], ['Chọn đội tuyển Olympic AI quốc tế', 'Picking the international AI olympiad team']][p.r || 0],
    (S, g, p) => p.r === 2 ? ['Sáu tiếng, một máy có GPU, một bài xử lý ảnh và một bài xử lý văn bản. Mô hình đầu tiên của bạn đoán con mèo là cái chảo.', 'Six hours, one machine with a GPU, one vision problem and one language problem. Your first model thinks the cat is a frying pan.']
      : p.r === 3 ? X('Cả nước chỉ lấy 8 người. {q}', 'The whole country picks only 8. {q}', { q: ask(p.q) })
      : X('Vòng sơ loại năm 2026 có 1.188 thí sinh, 246 người đi tiếp. Khả năng qua vòng của bạn khoảng {p} (ước tính). {q}', 'In 2026 the first round had 1,188 entrants and 246 went through. Your odds are about {p} (estimate). {q}', { p: pc(SY.aiP1(S)), q: ask(p.q) }), null, {
      milestone: true, when: (S, g, p) => !!p.r || !!p.q, p: S => ({ r: 0, q: one(S, 'ai') }),
      law: (S, g, p) => p.r ? null : ['Hội Tin học Việt Nam tổ chức kỳ thi này từ năm 2025, dưới sự chỉ đạo của Bộ Giáo dục và Đào tạo. Trò chơi chưa tính tuyển thẳng cho giải AI vì chưa tìm thấy quy định.', 'The Vietnam Association for Information Processing has run this contest since 2025 under the Ministry of Education and Training. The game gives no direct university entry for AI prizes because no such rule was found.'],
      c: (S, g, p) => p.r === 2 ? [
        c(['Chạy một mô hình nhỏ trước, rồi cải tiến dần', 'Get a small model working first, then improve it'], { joy: -1 }, null, { f: (S, g) => fin(S, g, 0.04) }),
        c(['Huấn luyện mô hình lớn nhất máy chịu được', 'Train the biggest model the machine can take'], { iq: 0.5, joy: -1 }, null, { f: (S, g) => fin(S, g, g.chance(0.45) ? 0.15 : -0.2) }),
        c(['Dành tiếng đầu soát lại dữ liệu', 'Spend the first hour checking the data'], { iq: 0.5 }, null, { f: (S, g) => fin(S, g, 0.05) })]
        : opts(p.q, (S, g, p, ok) => {
          if (p.r === 3) {
            if (!g.chance(clamp(SY.aiTeam(S, p.g) + (ok ? 0.06 : -0.08), 0.02, 0.92))) { g.fx({ joy: -2, iq: 0.6 }); return ['Bạn không có tên trong danh sách 8 người. Giải của bạn vẫn còn đó.', 'Your name is not among the 8. Your prize is still yours.']; }
            S.fl.ioai = { m: 0, a: S.age }; g.fx({ joy: 10, rep: 6, iq: 1.2 }); next(S, 'aw_ioai', { k: 1 }); return ['Bạn vào đội tuyển Việt Nam dự Olympic Trí tuệ nhân tạo quốc tế.', 'You make the Vietnamese team for the International Olympiad in AI.'];
          }
          if (!g.chance(clamp(SY.aiP1(S) + (ok ? 0.08 : -0.08), 0.02, 0.9))) { g.fx({ joy: -2, iq: 0.6 }); return ['Bạn dừng ở vòng sơ loại. Máy tính của bạn được nghỉ sớm.', 'You stop at the first round. Your computer gets an early night.']; }
          g.fx({ joy: 3, rep: 1 }); next(S, 'aw_voai', { r: 2 }); return ['Bạn vào chung kết.', 'You are through to the final.'];
        }) });

  const abroad = (S, g, b) => {
    const m = wpick(S, SY.tier(SY.IOAIW, SY.ivPow(S, 'ai') + b, 0.35), x => x[1])[0], pay = SY.olyPay(S, 'qt', m); S.fl.ioai.m = m;
    if (!m) { g.fx({ joy: -5, rep: 1 }); return ['Bạn không có huy chương. Cả đội vẫn chụp ảnh với con robot trước cổng.', 'No medal. The team still takes a photo with the robot at the gate.']; }
    g.fx({ joy: [0, 18, 15, 12, 7][m], rep: [0, 20, 17, 14, 8][m] }); S.cash += pay.s + pay.p; if (S.d) S.d.cash = (S.d.cash || 0) + pay.s + pay.p; if (m < 4) g.ach('ioai');
    return X('{m} Olympic Trí tuệ nhân tạo quốc tế! Bạn được thưởng {a} (giả định bằng mức của Olympic các môn học).', '{m} at the International Olympiad in AI! You are awarded {a} (assuming the same scale as the subject olympiads).', { m: SY.MEDAL[m], a: M(pay.s + pay.p) });
  };
  E('aw_ioai', 'edu', null, ['Olympic Trí tuệ nhân tạo quốc tế', 'International Olympiad in AI'], ['Năm 2026 có 471 thí sinh của 108 đội dự thi. Còn hai tiếng, bảng điểm tạm xếp bạn ngay sát vạch huy chương.', 'In 2026 there were 471 contestants from 108 teams. With two hours left the live board puts you right on the medal line.'], [
    c(['Soát lại cách chia dữ liệu', 'Recheck how the data is split'], { iq: 0.5 }, null, { f: (S, g) => abroad(S, g, 0.3) }),
    c(['Tin vào bảng điểm tạm, chỉnh theo từng điểm nhỏ', 'Trust the live board and tune for every point'], { joy: -1 }, null, { f: (S, g) => abroad(S, g, g.chance(0.4) ? 1 : -1) }),
    c(['Ghép ba mô hình đã có rồi nộp', 'Combine your three models and submit'], { hp: 1 }, null, { f: (S, g) => abroad(S, g, 0.2) })], { milestone: true, when: (S, g, p) => !!p.k && !!S.fl.ioai });

  /* ---------- university students, teams of three ---------- */
  SY.aisK = function (S, tm) {
    const u = S.edu.uni, f = u && SY.D.uni[u.u].maj[u.m].f, v = S.fl.voai;
    return clamp((S.st.iq - 72) / 45 + S.tal.toan * 0.08 + (f === 'it' ? 0.12 : ['electronics', 'science'].includes(f) ? 0.05 : 0) + (S.fl.ioai ? 0.18 : v && v.g <= 3 ? 0.1 : 0) + Math.min(3, S.fl.aisn || 0) * 0.05 + (S.eff - 1) * 0.05 + (tm || 0), 0, 1.4);
  };
  /* năm 2026: 193 đội thi vòng khu vực, 62 đội vào chung kết (32%); chung kết có 1 vô địch, 3 nhất, 8 nhì, 12 ba, 24 khuyến khích, tức 48 trong 62 đội có giải. Hạng 0,5 là vô địch */
  SY.AISW = [[0.5, 1], [1, 3], [2, 8], [3, 12], [4, 24]];
  SY.aisP = k => clamp(0.12 + 0.5 * k, 0.03, 0.9);
  const mate = (tm, l, s, joy, line) => ({ l, s: S => X('{s}. Khả năng vào chung kết khoảng {p} (ước tính)', '{s}. About {p} to reach the final (estimate)', { s, p: pc(SY.aisP(SY.aisK(S, tm))) }), f: (S, g) => { g.fx({ joy }); S.fl.aisn = (S.fl.aisn || 0) + 1; next(S, 'aw_olpai', { r: 1, tm, q: one(S, 'ais') }); return line; } });
  E('aw_olpai', 'edu', null, (S, g, p) => [['Olympic AI sinh viên: lập đội', 'Student AI olympiad: form a team'], ['Olympic AI sinh viên: vòng khu vực', 'Student AI olympiad: regional round'], ['Olympic AI sinh viên: chung kết', 'Student AI olympiad: the final']][p.r || 0],
    (S, g, p) => p.q ? X(p.r === 2 ? 'Chung kết toàn quốc, sáu tiếng. {q}' : 'Ba miền thi cùng một ngày. {q}', p.r === 2 ? 'The national final, six hours. {q}' : 'All three regions sit it on the same day. {q}', { q: ask(p.q) }) : ['Mỗi đội có ba người. Bạn rủ ai?', 'Each team has three people. Who do you ask?'], null, {
      milestone: true, when: (S, g, p) => !!S.edu.uni, p: () => ({ r: 0 }),
      law: (S, g, p) => p.r ? null : ['Năm 2026 có 193 đội dự vòng khu vực, 62 đội vào chung kết và 48 đội có giải.', 'In 2026, 193 teams entered the regional round, 62 reached the final and 48 won a prize.'],
      c: (S, g, p) => !p.r ? [
        mate(0.12, ['Hai anh chị ở phòng thí nghiệm AI', 'Two seniors from the AI lab'], ['Mạnh nhất, họp đội lúc 11 giờ đêm', 'The strongest, with team meetings at 11 p.m.'], -3, ['Nhóm chat có 400 tin nhắn, trong đó 390 là đường dẫn tới bài báo khoa học.', 'The group chat has 400 messages, and 390 of them are links to papers.']),
        mate(0.06, ['Một bạn giỏi toán, một bạn giỏi viết mã', 'One good at maths, one good at code'], ['Vừa sức, mỗi người một phần', 'Balanced, one part each'], 0, ['Ba người ba phần việc. Phần đặt tên đội mất nhiều thời gian nhất.', 'Three people, three jobs. Choosing the team name takes the longest.']),
        mate(0, ['Hai bạn cùng bàn', 'The two people at your desk'], ['Vui nhất, vừa học vừa thi', 'The most fun, learning as you go'], 4, ['Cả đội học từ đầu bằng một khóa miễn phí trên mạng, xem ở tốc độ gấp đôi.', 'The team learns from scratch with a free online course, played at double speed.'])]
        : opts(p.q, (S, g, p, ok) => {
          const k = SY.aisK(S, p.tm), b = ok ? 0.06 : -0.06;
          if (p.r === 1) {
            if (!g.chance(clamp(SY.aisP(k) + b, 0.03, 0.93))) { g.fx({ joy: -2, iq: 0.6 }); return ['Đội bạn dừng ở vòng khu vực. Mô hình vẫn đang chạy trên máy của trường, không ai nhớ tắt.', "Your team stops at the regional round. The model is still running on the university's machine because nobody remembered to stop it."]; }
            g.fx({ joy: 4, rep: 2, iq: 0.5 }); next(S, 'aw_olpai', { r: 2, tm: p.tm, q: one(S, 'ais') }); return ['Đội bạn vào chung kết toàn quốc.', 'Your team reaches the national final.'];
          }
          if (!g.chance(clamp(0.55 + 0.35 * k + b, 0.2, 0.95))) { g.fx({ joy: 1, iq: 0.6 }); return ['Đội bạn không có giải ở chung kết. Bù lại, cả ba đã biết GPU kêu to thế nào.', 'No prize at the final. At least all three of you now know how loud a GPU gets.']; }
          const w = wpick(S, SY.tier(SY.AISW, (k - 0.6) * 3 + (ok ? 0.2 : -0.2)), x => x[1])[0], v = w < 1, n = v ? 1 : w, o = S.fl.olpai, cash = v ? 8e6 : [0, 5e6, 3e6, 2e6, 1e6][n];
          if (!o || v || (n < o.g && !o.v)) S.fl.olpai = v ? { g: 1, v: 1, a: S.age } : { g: n, a: S.age };
          g.fx({ joy: v ? 14 : [0, 11, 9, 7, 3][n], rep: v ? 8 : [0, 6, 5, 4, 1][n], iq: 0.6, cash }); if (n <= 3) g.ach('olpai');
          return X('{k} Olympic AI sinh viên. Trường thưởng phần bạn {v} (ước tính).', '{k} in the student AI olympiad. Your share of the university reward is {v} (estimate).', { k: v ? ['Vô địch', 'Champions'] : SY.OLG[n], v: M(cash) });
        }) });

  /* ---------- small moments ---------- */
  Q('aw_meocao', 'edu', [16, 24], ['Mô hình của bạn nhận ra mọi con mèo trên đời, trừ con mèo nhà bạn.', 'Your model recognises every cat in the world except the one at home.'], { joy: 2 }, { max: 1, w: 3, when: S => !!S.fl.voai || !!S.fl.olpai });
})(globalThis.SY = globalThis.SY || {});
