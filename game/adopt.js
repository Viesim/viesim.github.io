/* Sơ Yếu Lý Lịch: adopting a child. Who may adopt, and how the child joins the family.
   Luật Nuôi con nuôi 31/2026/QH16, hiệu lực 1/3/2027: người độc thân hoặc cặp vợ chồng hợp pháp, hơn con từ 20 tuổi, đủ sức khỏe, kinh tế, chỗ ở, tư cách đạo đức tốt; có danh sách tội từng bị kết án thì không được nhận.
   Các ngưỡng số để đo "đủ điều kiện" (sức khỏe 40, uy tín 45, tiền dành dụm) là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, chance, pick, ri, rn, X, M, log, person, short } = SY;
  const GAP = 20, FEE = 400e3, SAVE = 200e6, HP = 40, REP = 45, FULL = 5;
  Object.assign(SY, { ADGAP: GAP, ADFEE: FEE });
  /* vợ chồng có đăng ký thì cùng đứng tên; cưới mà luật chưa công nhận thì chỉ một người đứng tên */
  const mate = S => S.rel.find(r => r.alive && r.role === 'spouse' && r.reg !== false) || null;
  const maxAge = S => Math.min(S.age, (mate(S) || { age: 999 }).age) - GAP;
  const BAND = [['1', 1, 3], ['4', 4, 6], ['7', 7, 11], ['12', 12, 15]];
  const minors = S => S.rel.filter(r => r.alive && r.role === 'child' && r.age < 18).length;
  const earns = S => !!S.job || !!S.biz || !!S.ret || (mate(S) || {}).gross > 0;

  /* lý do chưa nhận được, theo thứ tự hồ sơ bị trả lại; null là đủ điều kiện */
  SY.adoptOff = function (S) {
    const sp = mate(S);
    if (S.jail || (S.sin && S.sin.run !== undefined)) return ['Đang bị xử lý hình sự thì không được nhận con nuôi', 'You cannot adopt during a criminal case or sentence'];
    if (S.fl.treo > S.age) return ['Đang trong thời gian thử thách án treo', 'You are on probation under a suspended sentence'];
    if (S.fl.record !== undefined || S.fl.con) return ['Hồ sơ bị trả lại: lý lịch có án', 'File returned: you have a conviction'];
    if (S.fl.drug) return ['Hồ sơ bị trả lại: từng vi phạm về ma túy', 'File returned: a past drug offence'];
    if (maxAge(S) < 1) return S.age < GAP + 1 ? ['Phải hơn con ít nhất 20 tuổi', 'You must be at least 20 years older than the child'] : ['Cả hai vợ chồng phải hơn con ít nhất 20 tuổi', 'Both spouses must be at least 20 years older than the child'];
    if (sp && sp.c < 45) return X('{n} chưa đồng ý. Vợ chồng cần thân thiết hơn', '{n} is not ready. You two need to be closer', { n: short(sp.n) });
    if (S.st.hp < HP) return ['Sức khỏe chưa đủ, trò chơi lấy mức 40', 'Your health is too low; the game asks for 40'];
    if (S.st.rep < REP) return ['Tư cách đạo đức: trò chơi lấy uy tín từ 45', 'Good character: the game asks for 45 standing'];
    if (SY.netWorth(S) < 0 || (!earns(S) && SY.netWorth(S) < SAVE)) return X('Cần không nợ quá tài sản, và có thu nhập hoặc {v} dành dụm (ước tính)', 'You need more assets than debts, plus an income or {v} saved (estimate)', { v: M(SAVE) });
    if (minors(S) >= FULL) return ['Nhà đã có năm con nhỏ, xã khuyên bạn dừng ở đây', 'There are five young children at home; the commune suggests that is plenty'];
    return null;
  };
  SY.adoptAges = S => BAND.filter(b => b[1] <= maxAge(S)).map(b => ({ v: b[0], l: X('Từ {a} đến {b} tuổi', 'Aged {a} to {b}', { a: b[1], b: Math.min(b[2], maxAge(S)) }) }));

  const FROM = [['ở trung tâm bảo trợ xã hội của tỉnh', 'at the provincial children\'s home'], ['ở làng trẻ em', 'at a children\'s village'], ['ở nhà của bà ngoại đã yếu, không còn ai khác', 'with a frail grandmother and nobody else']];
  const WAYS = [
    [1, 3, ['ngủ ôm một chiếc dép, không ai lấy ra được', 'sleeps holding one slipper and will not give it up']],
    [1, 3, ['chưa nói nhiều, nhưng chỉ tay rất dứt khoát', 'does not say much yet but points with great authority']],
    [4, 6, ['hỏi ngay nhà bạn có mấy cái quạt', 'asks at once how many fans you have at home']],
    [4, 6, ['đếm được tới 40, bỏ qua số 17 vì không thích', 'counts to 40, leaving out 17 because it is a bad number']],
    [7, 11, ['cho bạn xem một hộp bút chì đã gọt, xếp theo chiều cao', 'shows you a box of sharpened pencils arranged by height']],
    [7, 11, ['hỏi ở nhà bạn ai rửa bát, và ghi nhớ câu trả lời', 'asks who does the dishes at your house and remembers the answer']],
    [12, 15, ['bắt tay bạn như đi phỏng vấn, rồi hỏi mật khẩu wifi', 'shakes your hand as if at an interview, then asks for the wifi password']],
    [12, 15, ['nói trước là mình ăn khỏe, để bạn còn tính', 'warns you about a large appetite, so that you can plan']]];
  SY.adoptFind = function (S, v) {
    const b = BAND.find(x => x[0] === v), sex = chance(S, 0.5) ? 'M' : 'F', a = ri(S, b[1], Math.min(b[2], maxAge(S)));
    const own = SY.fullname(S, sex);
    return { nm: own, n: short(own), sex, a, fr: pick(S, FROM), way: pick(S, WAYS.filter(w => a >= w[0] && a <= w[1]))[2] };
  };
  /* con về nhà: đủ quyền như con đẻ, nên cùng vai 'child'; ad là tuổi của bạn lúc nhận. Gương mặt và học lực của riêng con */
  SY.adopt = function (S, p, keep) {
    const sp = mate(S), dad = S.me.sex === 'M' ? S.me.n : sp && sp.sex === 'M' ? sp.n : S.me.n, first = !S.rel.some(r => r.role === 'child');
    const r = person(S, 'child', { n: keep ? p.nm : dad.split(' ')[0] + ' ' + p.nm.split(' ').slice(1).join(' '), sex: p.sex, age: p.a, c: clamp(66 - p.a * 1.6 + rn(S) * 5, 30, 75), bp: S.me.p, iq: clamp(50 + rn(S) * 13), ad: S.age });
    if (sp) r.co = sp.id;
    r.look = Object.assign({}, SY.relLook(S, { id: r.id * 7 + p.a, role: 'friend' }));
    S.rel.push(r); const g = SY.G(S); g.ach('connuoi'); if (first) g.ach('lambome'); return r;
  };

  SY.addAct({ id: 'connuoi', cat: 'soc', a: [21, 90], if: S => SY.kit.free(S) && !S.way, cost: FEE, l: ['Nhận con nuôi', 'Adopt a child'],
    s: X('Nộp hồ sơ ở xã, lệ phí {v}. Phải hơn con từ 20 tuổi', 'Apply at the commune, {v} fee. You must be 20 years older', { v: ['400 nghìn', '400,000 VND'] }), off: S => SY.adoptOff(S), opts: S => SY.adoptAges(S),
    f: (S, g, v) => { const l = SY.adoptAges(S); if (!l.length) return null; const p = SY.adoptFind(S, l.some(x => x.v === v) ? v : l[0].v); SY.enqueue(S, 'ad_gap', p);
      return ['Bạn nộp hồ sơ nhận con nuôi ở xã. Phần "lý do" bạn viết ba nháp, rồi để lại đúng một câu.', 'You file for adoption at the commune. You draft the "reason" box three times and keep a single sentence.']; } });
})(globalThis.SY = globalThis.SY || {});
