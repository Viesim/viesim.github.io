/* Sơ Yếu Lý Lịch: looks, fame and standing. Each has a level it is pulled toward every year, built from a list of reasons the player can read. */
(function (SY) {
  'use strict';
  const { clamp, X, rn, chance, pick, log, M } = SY, T = 1e6;
  const bea = SY.beaOf = S => S.st.bea === undefined ? 50 : S.st.bea, fame = SY.fameOf = S => S.st.fame || 0;
  /* số riêng sinh từ hạt giống của đời, để việc thêm chỉ số này không đổi phần còn lại của đời */
  const own = (S, k) => rn({ r: ((S.seed || 0) ^ k) | 0 });
  /* bản lưu cũ và đời mới: S.bg là nhan sắc trời cho (di truyền), S.bea là nền hiện nay sau khi can thiệp */
  SY.traitInit = function (S) {
    if (S.bg === undefined) { S.bg = Math.round(clamp(50 + own(S, 0x5bd1e995) * 14, 12, 92)); S.bea = S.bg; }
    if (S.st.fame === undefined) S.st.fame = 0;
    if (S.st.bea === undefined) S.st.bea = clamp(S.age ? beaGoal(S) : S.bea);
    return S;
  };
  /* con giống bố mẹ một phần, phần còn lại là may rủi; sửa mũi thì không di truyền */
  SY.beaHeir = (S, r) => Math.round(clamp(50 + (r.ad !== undefined || S.bg === undefined ? 0 : S.bg - 50) * 0.5 + rn({ r: (S.seed ^ ((r.id || 1) * 40503)) | 0 }) * 12, 12, 92));

  /* ---------- the reasons ---------- */
  const sum = l => l.reduce((s, x) => s + x[1], 0);
  const L = (l, t, v) => { v = Math.round(v * 10) / 10; if (v) l.push([t, v]); };
  SY.beaSrc = function (S) {
    const a = S.age, f = S.fl, l = [[['Trời cho', 'Born with'], S.bg]];
    L(l, ['Đã can thiệp thẩm mỹ', 'Cosmetic work'], S.bea - S.bg);
    L(l, ['Tuổi tác', 'Age'], a < 12 ? 4 : a < 17 ? -4 : a <= 32 ? 3 : Math.max(-26, 3 - (a - 32) * 0.45));
    L(l, ['Sức khỏe', 'Health'], clamp((S.st.hp - SY.expHp(a)) * 0.15, -8, 4));
    L(l, ['Tập thể dục', 'Exercise'], f.gym ? 3 : 0); L(l, ['Chăm chút bản thân', 'Grooming'], (f.care || 0) * 1.5);
    L(l, ['Thuốc lá, rượu bia', 'Smoking and drinking'], -(f.smoke ? 3 : 0) - (f.drink ? 2 : 0)); L(l, ['Làm việc quá sức', 'Overwork'], S.eff === 2 && a >= 18 ? -1.5 : 0);
    return l;
  };
  const beaGoal = S => clamp(sum(SY.beaSrc(S)), 2, 98);
  const postFame = p => ({ x: [2, 4, 8, 12], p: [4, 7, 13, 20, 32, 45], c: [4, 8, 14, 24, 42, 62, 75, 88] })[p.lv][p.o - 1] || 0;
  /* nguồn của sự nổi tiếng: lấy nguồn lớn nhất, các nguồn khác góp thêm một phần tư */
  SY.fameSrc = function (S) {
    const l = [], j = S.job, fo = S.star ? ['sing', 'tik'].reduce((n, w) => n + (S.star[w] ? S.star[w].f : 0), 0) : 0;
    L(l, ['Người theo dõi', 'Followers'], fo > 1000 ? clamp(20 * (Math.log10(fo) - 3), 0, 95) : 0);
    if (j && j.k === 'civil' && j.post && SY.POST[j.post]) L(l, ['Chức vụ', 'Public office'], postFame(SY.POST[j.post]));
    if (j && (j.k === 'army' || j.k === 'police') && j.r >= 8) L(l, ['Hàm tướng', 'General\'s rank'], 14 + (j.r - 8) * 12);
    L(l, ['Đại biểu Quốc hội', 'National Assembly deputy'], S.dep ? 28 : 0);
    const b = SY.allBiz(S).reduce((m, x) => Math.max(m, (x.ls ? 18 : 0) + (x.val > 1e11 ? 12 * Math.log10(x.val / 1e11) : 0)), 0); L(l, ['Công ty của bạn', 'Your company'], Math.min(60, b));
    L(l, ['Sự nghiệp thể thao', 'Sporting career'], SY.sportFame(S));
    L(l, ['Giải thưởng', 'Prizes'], S.age < 40 ? Math.min(14, SY.awP(S) * 5) : 0);
    return l.sort((a, b) => b[1] - a[1]);
  };
  const fameGoal = S => { const l = SY.fameSrc(S); return l.length ? clamp(l[0][1] + 0.25 * sum(l.slice(1))) : 0; };
  /* uy tín: mức 44 là người chưa ai biết rõ. Cộng trừ theo việc bạn đang làm và đã làm */
  SY.REP0 = 44;
  const LEAD = S => { const j = S.job; if (!j) return 0; if (j.k === 'civil') return j.post && SY.POST[j.post] ? 3 + SY.POST[j.post].o * 1.6 : 3; if (j.k === 'army' || j.k === 'police') return 3 + (j.cp || 0) * 1.2; if (j.k === 'unit') return (/^gv/.test(j.u) || ['bs', 'dd', 'ds'].includes(j.u) ? 5 : 3) + (j.up || 0) * 1.5; return [0, 0, 1, 2, 4, 6, 8, 10][j.lv] || 0; };
  SY.repSrc = function (S) {
    const l = [], f = S.fl, j = S.job, a = S.age;
    if (a < 18) { L(l, ['Nỗ lực ở trường', 'Effort at school'], S.edu.grade > 0 ? [-3, 1, 4][S.eff] : 3); }
    else {
      L(l, ['Học vấn', 'Education'], SY.hasDeg(S, 'ts') ? 6 : SY.hasDeg(S, 'ths') ? 4 : SY.hasDeg(S, 'dh') ? 2.5 : 0);
      L(l, ['Công việc, chức vụ', 'Job and position'], LEAD(S)); if (j) L(l, ['Kết quả làm việc', 'Results at work'], clamp(((j.perf === undefined ? 55 : j.perf) - 55) / 5, -6, 6));
      if (S.biz) L(l, ['Việc kinh doanh', 'Your business'], S.biz.cr ? -4 : clamp((S.biz.q - 48) / 5, -4, 6));
      if (S.ret) L(l, ['Đã nghỉ hưu', 'Retired'], 3);
      if (a >= 24 && a < 60 && !j && !S.biz && !S.ret && !S.edu.uni && !SY.selfWork(S) && !S.abroad && !S.mil && !SY.inResidency(S)) L(l, ['Không có việc làm', 'Out of work'], -5);
      const fm = S.rel.filter(r => r.alive && r.role !== 'friend'); if (fm.length) L(l, ['Tình cảm gia đình', 'Family ties'], clamp((fm.reduce((s, r) => s + r.c, 0) / fm.length - 62) / 7, -5, 4));
      if (S.dep) L(l, ['Đại biểu dân cử', 'Elected deputy'], 6);
    }
    if (S.sp) { const m = S.sp.med; L(l, ['Huy chương cho đội tuyển', 'Medals for the country'], Math.min(9, m.sea[0] + m.asd[0] * 2 + m.oly.reduce((a, b) => a + b, 0) * 5)); L(l, ['Án cấm thi đấu', 'Banned from sport'], S.sp.ban === 99 ? -8 : S.sp.ban > a ? -5 : 0); }
    L(l, ['Tình nguyện, hiến máu', 'Volunteering and blood donation'], Math.min(6, ((f.act || 0) + (f.blood || 0)) * 0.6));
    L(l, ['Nợ nần, thiếu trước hụt sau', 'Money trouble'], f.broke ? -2 * Math.min(3, f.broke) : 0);
    L(l, ['Án tích', 'Criminal record'], S.jail && !S.jail.w ? -22 : f.record !== undefined ? -17 : f.con !== undefined ? Math.min(0, -9 + (a - f.con) * 0.4) : 0);
    L(l, ['Đang sa ngã', 'A life off the rails'], S.way ? -12 : 0); if (S.star) L(l, ['Tai tiếng trên mạng', 'Online scandal'], -S.star.sc / 6);
    return l;
  };
  const repGoal = S => clamp(SY.REP0 + sum(SY.repSrc(S)), 3, 92);
  SY.traitGoal = (S, k) => k === 'bea' ? beaGoal(S) : k === 'fame' ? fameGoal(S) : repGoal(S);
  SY.REPPULL = 0.22;
  SY.traitYear = function (S) {
    SY.traitInit(S);
    S.st.rep = clamp(S.st.rep + (repGoal(S) - S.st.rep) * SY.REPPULL);
    S.st.bea = clamp(S.st.bea + (beaGoal(S) - S.st.bea) * 0.35, 1); if (S.fl.care) S.fl.care = Math.max(0, S.fl.care - 1);
    const f = fameGoal(S); S.st.fame = clamp(S.st.fame + (f - S.st.fame) * (f > S.st.fame ? 0.6 : 0.22)); if (S.st.fame < 0.5) S.st.fame = 0;
    S.fl.fmax = Math.max(S.fl.fmax || 0, Math.round(S.st.fame)); if (S.st.fame >= 70 && !S.ach.includes('nguoinoitieng')) SY.G(S).ach('nguoinoitieng');
  };

  /* ---------- the effects, one function each, so that the panel shows the numbers the engine uses ---------- */
  /* nổi tiếng khuếch đại uy tín: chuyện xấu lan nhanh hơn chuyện tốt */
  SY.fameAmp = (S, v) => 1 + fame(S) / (v < 0 ? 100 : 250);
  /* nghề gặp khách mỗi ngày. Mức thưởng 5% và phạt 9% theo Hamermesh và Biddle; việc làm với dữ liệu, máy móc thì không đổi */
  const FACE = 'sales retail_staff customer_service hotel_receptionist tour_guide flight_attendant barista_waiter real_estate_broker insurance_advisor marketing content_creator journalist hr hairdresser bank_teller'.split(' '), KNOWN = 'sales marketing content_creator journalist ecommerce real_estate_broker insurance_advisor'.split(' ');
  SY.isFace = o => FACE.includes(o.id);
  SY.beaPay = (S, o) => { const d = clamp((bea(S) - 50) / 35, -1, 1); return !SY.isFace(o) ? 1 : 1 + (d > 0 ? 0.05 : 0.09) * d; };
  SY.beaOdds = (S, o) => SY.isFace(o) ? clamp((bea(S) - 50) / 260, -0.12, 0.14) : 0;
  const good = S => S.st.rep >= 45 ? 1 : -1;
  SY.fameOdds = (S, o) => KNOWN.includes(o.id) ? good(S) * Math.min(0.15, fame(S) / 450) : 0;
  SY.loveP = S => clamp(0.5 + (S.st.joy - 50) / 200 + (S.st.rep - 50) / 250 + (bea(S) - 50) / 170 + fame(S) / 400, 0.12, 0.92);
  SY.beaWarm = S => Math.round(clamp((bea(S) - 50) / 6, -6, 7));
  SY.starLook = (S, w) => 1 + clamp((bea(S) - 50) / (w === 'tik' ? 170 : 260), -0.25, 0.28);
  SY.fameBiz = S => fame(S) * 0.03 * good(S);
  SY.fameVote = S => clamp((fame(S) - 10) / 30, 0, 1.6) * (S.st.rep >= 55 ? 1 : -1);
  SY.fameLeak = S => 1 + fame(S) / 120;
  SY.fameJoy = S => -Math.max(0, fame(S) - 35) * 0.12;

  const lab = (l, v) => l.find(x => v < x[0])[1];
  SY.TRAITW = {
    bea: v => lab([[30, ['Ít ai để ý', 'Rarely noticed']], [45, ['Bình thường', 'Ordinary']], [60, ['Ưa nhìn', 'Pleasant']], [75, ['Nổi bật', 'Striking']], [101, ['Cả phố ngoái nhìn', 'Turns every head']]], v),
    fame: v => lab([[8, ['Không ai biết', 'Unknown']], [22, ['Cả xóm biết', 'Known on your street']], [42, ['Có tiếng trong vùng', 'Known in the area']], [65, ['Nổi tiếng', 'Famous']], [82, ['Cả nước biết', 'A household name']], [101, ['Ra đường là kẹt xe', 'Stops traffic']]], v),
    rep: v => lab([[20, ['Tai tiếng', 'Disgraced']], [40, ['Bị nghi ngại', 'Distrusted']], [55, ['Bình thường', 'Ordinary']], [68, ['Được tin cậy', 'Trusted']], [80, ['Được kính trọng', 'Respected']], [101, ['Lời nói nặng ngàn cân', 'Your word carries weight']]], v)
  };

  /* ---------- activities ---------- */
  SY.ACTCAT.img = ['Ngoại hình và tên tuổi', 'Looks and fame'];
  const add = o => SY.addAct(Object.assign({ cat: 'img' }, o)), free = S => SY.kit.free(S) && !S.way;
  const p100 = p => Math.round(p * 100) + '%';
  /* tiền công ngoài lương: trừ trước 10% thuế thu nhập cá nhân, cách tính rút gọn như bên giảng viên */
  const earn = (S, v) => { v = Math.round(v / 1e5) * 1e5; const tax = Math.round(v * 0.1); S.cash += v - tax; S.tot.gross += v; S.tot.tax += tax; S.d = S.d || {}; S.d.cash = (S.d.cash || 0) + v - tax; return v - tax; };
  const gig = S => (3 + Math.max(0, bea(S) - 60) * 0.5 + fame(S) * 0.6) * T;
  const show = S => 4 * T * Math.pow(10, fame(S) / 36);
  add({ id: 'chamsoc', a: [16, 90], cost: 8 * T, l: ['Cắt tóc, chăm da, sắm quần áo', 'Hair, skin and new clothes'], s: ['Nhan sắc tăng, giữ được vài năm. Chi phí ước tính', 'Better looks for a few years. Estimated cost'], f: (S, g) => {
    S.fl.care = Math.min(4, (S.fl.care || 0) + 2); g.fx({ bea: 2.5, joy: 2 });
    return pick(S, [['Thợ cắt tóc hỏi: "Như cũ hả?". Lần đầu tiên trong mười năm bạn đáp: "Không".', 'The barber asks, "Same as always?" For the first time in ten years you say no.'], ['Bạn bôi bảy lớp kem trước khi ngủ. Cái gối đẹp lên trông thấy.', 'You put on seven layers of cream before bed. The pillow has never looked better.'], ['Bạn mua áo mới. Mẹ hỏi giá, bạn khai một phần ba.', 'You buy a new shirt. Your mother asks the price and you admit to a third of it.']]); } });
  add({ id: 'thammy', a: [18, 70], cost: 70 * T, if: free, l: ['Phẫu thuật thẩm mỹ ở bệnh viện', 'Cosmetic surgery at a hospital'], s: S => X('Nhan sắc tăng khoảng {n}, biến chứng khoảng {p}. Số ước tính', 'Looks up by about {n}, about {p} risk of complications. Estimates', { n: cutUp(S), p: p100(cutP(S)) }), off: S => (S.fl.cut || 0) >= 5 ? ['Bác sĩ từ chối: đã can thiệp quá nhiều lần', 'The surgeon refuses: too many operations already'] : null, f: (S, g) => {
    const up = cutUp(S), bad = g.chance(cutP(S)); S.fl.cut = (S.fl.cut || 0) + 1;
    if (bad) { S.bea = clamp(S.bea - 5); g.fx({ bea: -5, hp: -7, joy: -8 }); return ['Vết mổ nhiễm trùng, phải mổ lại. Bệnh viện xin lỗi bằng một giỏ hoa và một phiếu giảm giá.', 'The wound gets infected and needs a second operation. The hospital apologises with flowers and a discount voucher.']; }
    S.bea = clamp(S.bea + up); g.fx({ bea: up, joy: 4, hp: -1 });
    return S.fl.cut < 3 ? ['Hết sưng, bạn soi gương và thấy một người quen quen. Máy quét khuôn mặt ở ngân hàng thì không.', 'The swelling goes down and the mirror shows someone vaguely familiar. The bank\'s face scanner disagrees.'] : ['Bạn mổ thêm lần nữa. Bác sĩ nhớ tên bạn, tên con bạn và ngày sinh của bạn.', 'You go under the knife again. The surgeon now knows your name, your children\'s names and your birthday.']; } });
  const cutUp = S => [7, 5, 3, 1, 1][S.fl.cut || 0] || 1, cutP = S => Math.min(0.4, 0.04 + 0.05 * (S.fl.cut || 0) + Math.max(0, S.age - 50) * 0.004);
  add({ id: 'maumau', a: [18, 60], if: S => free(S) && (bea(S) >= 62 || fame(S) >= 25), l: ['Nhận làm mẫu ảnh', 'Take a modelling job'], s: S => X('Khoảng {v} trước thuế, theo nhan sắc và tiếng tăm (ước tính)', 'About {v} before tax, by looks and fame (estimate)', { v: M(gig(S)) }), off: S => SY.starOff(S), f: (S, g) => {
    const v = earn(S, gig(S) * (0.8 + SY.rnd(S) * 0.4)); g.fx({ fame: 2, hp: -0.5 });
    return X('{t} Bạn nhận {v} sau thuế.', '{t} You take home {v} after tax.', { t: pick(S, [['Bạn cười với một cái nồi chiên không dầu suốt sáu tiếng.', 'You smile at an air fryer for six hours.'], ['Bạn mặc áo len chụp bộ sưu tập mùa đông, ngoài trời 39 độ.', 'You model the winter knitwear collection. It is 39 degrees outside.'], ['Ảnh bạn lên bao bì hạt hướng dương. Cả xóm mua, để cắn.', 'Your face goes on a bag of sunflower seeds. The whole street buys one, to eat.']]), v: M(v) }); } });
  add({ id: 'sukien', a: [18, 85], if: S => free(S) && fame(S) >= 30, l: ['Dự sự kiện, cắt băng khánh thành', 'Appear at events and cut ribbons'], s: S => X('Khoảng {v} trước thuế, theo tiếng tăm (ước tính)', 'About {v} before tax, by fame (estimate)', { v: M(show(S)) }), off: S => SY.starOff(S) || (S.st.rep < 35 ? ['Không ai muốn mời lúc này, uy tín dưới 35', 'Nobody wants to invite you now: standing under 35'] : null), f: (S, g) => {
    const v = earn(S, show(S) * (0.8 + SY.rnd(S) * 0.4)); g.fx({ fame: 1, joy: -1 });
    return X('Bạn cắt băng khánh thành một quán trà sữa. Kéo cùn, bạn cắt bốn lần. Bạn nhận {v} sau thuế.', 'You cut the ribbon at a bubble tea shop. The scissors are blunt and it takes four goes. You take home {v} after tax.', { v: M(v) }); } });
  add({ id: 'kintieng', a: [18, 90], if: S => fame(S) >= 30, l: ['Lánh ánh đèn một thời gian', 'Step out of the spotlight'], s: ['Bớt nổi tiếng, tinh thần khá hơn', 'Less fame, better mood'], f: (S, g) => { g.fx({ fame: -8, joy: 7 }); if (S.star) { S.star.burn = Math.max(0, S.star.burn - 15); } return ['Bạn tắt máy ba tuần, về quê cho gà ăn. Lũ gà không theo dõi ai cả.', 'You switch off for three weeks and go home to feed the chickens. The chickens follow nobody.']; } });
  add({ id: 'hoakhoi', a: [18, 27], if: S => free(S) && !S.fl.hk && !!(S.edu.uni || S.job), l: ['Thi người đẹp', 'Enter a beauty pageant'], cost: 15 * T, s: S => X('Khả năng đoạt vương miện khoảng {p} (thông số trò chơi). Thi một lần trong đời', 'About {p} chance of the crown (game setting). Once in a lifetime', { p: p100(hkP(S)) }), off: S => SY.starOff(S) || (bea(S) < 58 ? ['Cần nhan sắc từ 58', 'Needs looks of 58 or more'] : null), f: (S, g) => {
    S.fl.hk = 1; const m = S.me.sex === 'M';
    if (g.chance(hkP(S))) { S.fl.hk = 2; g.fx({ fame: 38, joy: 13, rep: 3 }).ach('hoakhoi'); return m ? ['Bạn đoạt ngôi nam vương. Phần ứng xử bạn nói về môi trường, rồi được tặng 40 chai nhựa nước khoáng.', 'You win the title. In the interview round you talk about the environment, and are then handed 40 plastic bottles of water.'] : ['Bạn đăng quang. Phần ứng xử bạn nói về môi trường, rồi được tặng 40 chai nhựa nước khoáng.', 'You win the crown. In the interview round you talk about the environment, and are then handed 40 plastic bottles of water.']; }
    if (g.chance(0.45)) { g.fx({ fame: 10, joy: 4 }); return ['Bạn vào chung kết và nhận giải "Thí sinh thân thiện". Người duy nhất bình chọn hai lần là bố.', 'You reach the final and win "Friendliest Contestant". Your father voted twice.']; }
    g.fx({ joy: -4, fame: 2 }); return ['Bạn dừng ở vòng sơ khảo. Đôi giày cao 15 phân dừng trước đó một vòng.', 'You go out in the first round. Your 15 cm heels gave up a round earlier.']; } });
  const hkP = S => clamp((bea(S) - 58) / 90 + (S.st.iq - 55) / 260 + (S.st.rep - 50) / 400, 0.01, 0.5);
})(globalThis.SY = globalThis.SY || {});
