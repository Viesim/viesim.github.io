/* Sơ Yếu Lý Lịch: studying abroad, and what the rank of a school does to a career in Vietnam. Pure logic.
   S.abroad = { st: 1, sc, lv, f, y, len, gs, sch, gov, pt } while studying, { st: 2, sc, f, y, left, o } while working there afterwards.
   Ranks are QS World University Rankings 2027 where shown. Costs of Japan, Korea, the UK (living), Canada (living) come from official pages;
   other costs, exchange rates, admission odds, scholarships by odds and savings are estimates. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, rn, ri, num } = SY, T = 1e6;
  /* nước: học phí một năm theo trường, sinh hoạt phí một năm, số năm cử nhân và thạc sĩ, năm học tiếng, thu nhập làm thêm, tiền để dành một năm nếu ở lại làm, khả năng xin được việc ở lại */
  SY.OSC = {
    us: { t: ['Mỹ', 'the US'], live: 530 * T, dh: 4, ths: 2, lg: 0, pt: 110 * T, sv: 350 * T, stay: 0.4 },
    uk: { t: ['Anh', 'the UK'], live: 505 * T, dh: 3, ths: 1, lg: 0, pt: 150 * T, sv: 200 * T, stay: 0.45 },
    au: { t: ['Úc', 'Australia'], live: 520 * T, dh: 3, ths: 2, lg: 0, pt: 220 * T, sv: 300 * T, stay: 0.55 },
    ca: { t: ['Canada', 'Canada'], live: 445 * T, dh: 4, ths: 2, lg: 0, pt: 170 * T, sv: 220 * T, stay: 0.55 },
    sg: { t: ['Singapore', 'Singapore'], live: 310 * T, dh: 4, ths: 1, lg: 0, pt: 90 * T, sv: 280 * T, stay: 0.5 },
    jp: { t: ['Nhật Bản', 'Japan'], live: 214 * T, dh: 4, ths: 2, lg: 1, pt: 140 * T, sv: 130 * T, stay: 0.7 },
    kr: { t: ['Hàn Quốc', 'South Korea'], live: 194 * T, dh: 4, ths: 2, lg: 1, pt: 110 * T, sv: 130 * T, stay: 0.5 },
    de: { t: ['Đức', 'Germany'], live: 363 * T, dh: 3, ths: 2, lg: 1, pt: 190 * T, sv: 220 * T, stay: 0.65 },
    fr: { t: ['Pháp', 'France'], live: 305 * T, dh: 3, ths: 2, lg: 1, pt: 130 * T, sv: 160 * T, stay: 0.45 },
    cn: { t: ['Trung Quốc', 'China'], live: 148 * T, dh: 4, ths: 2, lg: 1, pt: 30 * T, sv: 100 * T, stay: 0.3 }
  };
  /* [vi, en, nước, hạng QS 2027 hoặc 0, nhóm 1 đến 4, học phí một năm (triệu đồng), học phí có nguồn, khó thêm]
     Thêm trường mới vào cuối: bản lưu nhớ trường theo số thứ tự. Trường không ghi hạng thì nhóm là ước tính */
  const G = (vi, en, c, b, t, e) => ({ n: [vi, en], c, r: 0, b, t: t * T, e: e || 0, any: 1 });
  const R = (vi, en, c, r, t, h, e) => ({ n: [vi, en || vi], c, r, b: r && r <= 20 ? 1 : r && r <= 50 ? 2 : 3, t: t * T, h: h || 0, e: e || 0 });
  const U = SY.OSU = [
    R('Viện Công nghệ Massachusetts (MIT)', 'MIT', 'us', 1, 1690, 1.4), R('Đại học Stanford', 'Stanford University', 'us', 2, 1720, 1.4), R('Đại học Harvard', 'Harvard University', 'us', 5, 1600, 1.4),
    R('Imperial College London', '', 'uk', 2, 1330, 0.4), R('Đại học Oxford', 'University of Oxford', 'uk', 4, 1400, 1), R('Đại học Cambridge', 'University of Cambridge', 'uk', 6, 1400, 1), R('University College London (UCL)', '', 'uk', 8, 1190), R('Đại học Manchester', 'University of Manchester', 'uk', 40, 1080),
    R('Đại học New South Wales (UNSW)', 'UNSW Sydney', 'au', 19, 900, -0.5), R('Đại học Melbourne', 'University of Melbourne', 'au', 22, 880), R('Đại học Sydney', 'University of Sydney', 'au', 28, 900), R('Đại học Monash', 'Monash University', 'au', 31, 830), R('Đại học Queensland', 'University of Queensland', 'au', 40, 820),
    R('Đại học McGill', 'McGill University', 'ca', 30, 760), R('Đại học Toronto', 'University of Toronto', 'ca', 32, 1160), R('Đại học British Columbia', 'University of British Columbia', 'ca', 45, 950),
    R('Đại học Quốc gia Singapore (NUS)', 'National University of Singapore', 'sg', 10, 700, 0.3), R('Đại học Công nghệ Nanyang (NTU)', 'Nanyang Technological University', 'sg', 12, 680, 0.2),
    R('Đại học Tokyo', 'University of Tokyo', 'jp', 39, 139, 0.3, 1), R('Đại học Kyoto', 'Kyoto University', 'jp', 0, 139, 0.4, 1), R('Đại học Osaka', 'University of Osaka', 'jp', 0, 139, 0.1, 1),
    R('Đại học Quốc gia Seoul', 'Seoul National University', 'kr', 38, 79, 0.2, 1), R('Đại học Yonsei', 'Yonsei University', 'kr', 42, 141, 0, 1), R('Viện KAIST', 'KAIST', 'kr', 0, 126, 0.4),
    R('Đại học Kỹ thuật Munich (TUM)', 'Technical University of Munich', 'de', 25, 150), R('Đại học Heidelberg', 'Heidelberg University', 'de', 0, 92),
    R('Đại học PSL, Paris', 'PSL University, Paris', 'fr', 34, 90), R('Đại học Sorbonne', 'Sorbonne University', 'fr', 0, 88),
    R('Đại học Bắc Kinh', 'Peking University', 'cn', 13, 110), R('Đại học Thanh Hoa', 'Tsinghua University', 'cn', 14, 110, 0.2),
    G('Một đại học công lập cấp bang', 'A state public university', 'us', 4, 660), G('Một đại học vùng ở miền bắc nước Anh', 'A regional university in northern England', 'uk', 4, 560), G('Một đại học vùng ở Úc', 'A regional university in Australia', 'au', 4, 520),
    G('Một đại học tỉnh bang nhỏ', 'A small provincial university', 'ca', 4, 420), G('Một học viện tư ở Singapore', 'A private institute in Singapore', 'sg', 4, 330), G('Một đại học tư ở vùng Kansai', 'A private university in Kansai', 'jp', 4, 170), G('Một đại học tư ở tỉnh', 'A private university outside Seoul', 'kr', 4, 141, 1),
    G('Một trường đại học khoa học ứng dụng', 'A university of applied sciences', 'de', 4, 20), G('Một đại học vùng ở Pháp', 'A regional university in France', 'fr', 4, 88), G('Một đại học cấp tỉnh', 'A provincial university', 'cn', 4, 65)
  ];
  SY.OSF = ['it', 'electronics', 'engineering', 'construction', 'architecture', 'science', 'business', 'finance', 'logistics', 'law', 'media', 'social', 'language', 'tourism', 'arts', 'education', 'agri'];
  SY.osRank = s => s.r ? X('Hạng {r} QS 2027', 'QS 2027 rank {r}', { r: s.r }) : s.b === 3 ? ['Trường lớn ngoài nhóm 50', 'Major school outside the top 50'] : ['Trường không xếp hạng cao', 'No high ranking'];

  /* ---------- how much a school counts at home (game settings) ---------- */
  const PR = [0, 1.4, 1.2, 1, 0.7];
  const QSV = /^(BKA|QH.|QS[BTCKXQA]|DVL|DDT|DTT|TCT|IUH|DKC)$/;
  SY.inQs = u => QSV.test(SY.D.uni[u].id);
  /* sức nặng của tên trường: bằng đại học trở lên nặng nhất; trường trong nước có tên trên bảng QS cộng 0,08. null: chưa có bằng nào tính được */
  SY.prOf = function (S) {
    const l = S.edu.deg.filter(d => ['dh', 'ths', 'ts'].includes(d.lv) && d.pr !== undefined).map(d => d.pr + (d.u !== undefined && d.m !== undefined && SY.inQs(d.u) ? 0.08 : 0));
    if (l.length) return Math.max(...l); const d = SY.topDeg(S); return d && d.pr !== undefined ? d.pr : null;
  };
  const TIERS = [[1.3, ['Nhóm 20 thế giới', 'World top 20']], [1.1, ['Nhóm 50 thế giới', 'World top 50']], [0.85, ['Trường hàng đầu', 'Leading school']], [0.6, ['Trường tốt', 'Good school']], [0.4, ['Trường trung bình', 'Average school']], [-1, ['Trường ít người biết', 'Little-known school']]];
  SY.prTier = p => TIERS.find(t => p >= t[0])[1];
  SY.prPay = p => 0.9 + p * 0.22;
  SY.prOdds = (p, lv) => (p - 0.5) * (lv < 2 ? 0.34 : lv < 4 ? 0.12 : 0.05);
  /* nơi có tiếng và doanh nghiệp nước ngoài tìm tới trường mạnh nhiều hơn */
  SY.prSee = (p, e) => p === null || !((e.rp || 1) > 1 || e.k === 'fdi') ? 1 : p >= 1.1 ? 2.6 : p >= 0.85 ? 2 : p >= 0.6 ? 1.25 : p >= 0.4 ? 0.9 : 0.6;
  SY.osDeg = S => S.edu.deg.filter(d => d.os !== undefined).sort((a, b) => b.pr - a.pr)[0] || null;
  SY.prUnit = S => { const d = SY.osDeg(S), p = SY.prOf(S); return d ? [0, 0.14, 0.12, 0.08, 0.03][U[d.os].b] : p === null ? 0 : clamp((p - 0.5) * 0.1, -0.05, 0.05); };

  /* ---------- applying ---------- */
  SY.OSMAX = 4;
  /* tuổi muộn nhất để nộp: thông số trò chơi, không phải luật. Nhà chỉ lo tới 32 tuổi, sau đó là tiền của mình */
  SY.OSAGE = { dh: 40, all: 60 };
  SY.osLevels = function (S) {
    const e = S.edu, l = [], best = e.deg.filter(d => d.lv === 'dh').reduce((a, d) => Math.max(a, d.gpa || 0), 0);
    if (S.jail || S.mil || S.abroad || SY.wayOut(S) || S.fl.con || S.age > SY.OSAGE.all || SY.isCadet(S)) return l;
    if (!SY.hasDeg(S, 'dh') && S.age <= SY.OSAGE.dh && ((e.lv === 'high' && e.grade === 12) || (e.exam && e.exam.pass && !e.voc && !(e.uni && e.uni.y > 0)))) l.push('dh');
    if (SY.hasDeg(S, 'dh') && !SY.hasDeg(S, 'ths') && !e.uni && !e.pg) l.push('ths');
    if ((SY.hasDeg(S, 'ths') || best >= 3.4) && !SY.hasDeg(S, 'ts') && !e.uni && !e.pg) l.push('ts');
    return l;
  };
  SY.OSLV = { dh: ['Cử nhân', "Bachelor's"], ths: ['Thạc sĩ', "Master's"], ts: ['Tiến sĩ', 'Doctorate'] };
  const NEED = [0, 3.2, 2.2, 1.2, 0], IEL = [0, 7, 6.5, 6, 5.5];
  SY.osIelts = (s, lv) => Math.max(5, IEL[s.b] - (SY.OSC[s.c].lg ? 1 : 0) + (lv === 'dh' ? 0 : s.b > 2 ? 0.5 : 0));
  SY.osLen = (s, lv) => (lv === 'ts' ? 4 : SY.OSC[s.c][lv]) + (lv === 'dh' && SY.OSC[s.c].lg && s.b > 1 ? 1 : 0);
  /* sức hồ sơ, cùng thang với ngưỡng của trường: học lực, điểm học, SAT, giải thưởng, kinh nghiệm */
  SY.osScore = function (S, lv) {
    const e = S.edu, hb = e.exam ? e.exam.hb : e.hb.length ? e.hb.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, e.hb.length) : 6.5, gp = e.deg.filter(d => d.gpa && d.lv !== 'cd' && d.lv !== 'tc').sort((a, b) => b.a - a.a)[0];
    const aw = Math.min(5, SY.awP(S)) * (lv === 'dh' ? 0.32 : 0.24), iq = (S.st.iq - 62) / 13;
    return lv === 'dh' ? iq + (hb - 7.8) * 0.45 + (S.fl.sat ? (S.fl.sat - 1200) / 320 : 0) + aw : iq + ((gp && gp.gpa || 2.8) - 2.9) * 1.6 + aw + ((SY.prOf(S) || 0.5) - 0.5) * 0.7 + (S.fl.nckhq ? 0.6 : S.fl.nckh ? 0.3 : 0) + (lv === 'ts' && SY.hasDeg(S, 'ths') ? 0.4 : 0);
  };
  const gap = (S, s, lv) => SY.osScore(S, lv) - NEED[s.b] - (s.h || 0) + (lv === 'dh' ? 0 : 0.4) + ((S.fl.ielts || 0) - SY.osIelts(s, lv)) * 0.25;
  SY.osOdds = (S, s, lv) => S.fl.ielts && S.fl.ielts >= SY.osIelts(s, lv) ? clamp(1 / (1 + Math.exp(-gap(S, s, lv) * 1.7)), 0.01, 0.96) : 0;
  /* học bổng chính phủ: chỉ những điều kiện ghi "nguồn" trong mục Nguồn số liệu là thật; thời gian làm việc hai năm và ngưỡng điểm là thông số trò chơi */
  const exp = S => S.hist.reduce((a, h) => a + (h.k === 'star' || (h.k === 'os' && !h.w) ? 0 : (h.z === null || h.z === undefined ? S.age : h.z) - h.a), 0);
  SY.OSG = {
    che: { t: ['Học bổng Chevening', 'Chevening scholarship'], c: ['uk'], lv: ['ths'], xp: 2, back: 1, z: 1.9 },
    aas: { t: ['Học bổng Chính phủ Úc', 'Australia Awards'], c: ['au'], lv: ['ths'], xp: 2, back: 1, z: 1.7 },
    ful: { t: ['Học bổng Fulbright', 'Fulbright scholarship'], c: ['us'], lv: ['ths'], xp: 2, back: 1, z: 2.1 },
    gks: { t: ['Học bổng Chính phủ Hàn Quốc GKS', 'Global Korea Scholarship (GKS)'], c: ['kr'], lv: ['dh', 'ths', 'ts'], hb: 8, z: 1.4 },
    mext: { t: ['Học bổng Chính phủ Nhật Bản MEXT', 'Japanese government scholarship (MEXT)'], c: ['jp'], lv: ['dh', 'ths', 'ts'], hb: 8, z: 1.6 },
    nn: { t: ['Học bổng ngân sách nhà nước', 'State-budget scholarship'], c: ['us', 'uk', 'au', 'ca', 'sg', 'jp', 'kr', 'de', 'fr', 'cn'], lv: ['ths', 'ts'], hb: 0, back: 1, z: 1.8 }
  };
  SY.osGovs = (S, s, lv) => Object.keys(SY.OSG).filter(k => SY.OSG[k].c.includes(s.c) && SY.OSG[k].lv.includes(lv));
  SY.osGovWhy = function (S, k, lv) {
    const g = SY.OSG[k], w = [], hb = S.edu.exam ? S.edu.exam.hb : S.edu.hb.length ? S.edu.hb.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, S.edu.hb.length) : 0;
    if (g.xp && exp(S) < g.xp) w.push(['Cần 2 năm đi làm', 'Needs 2 years of work']);
    if (g.hb && lv === 'dh' && hb < g.hb) w.push(['Cần điểm trung bình từ 8,0', 'Needs an average of 8.0']);
    if (g.hb && lv === 'dh' && S.age >= 25) w.push(['Phải dưới 25 tuổi', 'Under 25 only']);
    if (S.age >= 40) w.push(['Phải dưới 40 tuổi', 'Under 40 only']);
    if (S.fl.record) w.push(['Không nhận người có án tích', 'Not open to people with a record']);
    return w;
  };
  SY.osGovP = (S, s, lv, k) => clamp(1 / (1 + Math.exp(-(SY.osScore(S, lv) - SY.OSG[k].z) * 1.6)) * 0.55, 0.01, 0.5);

  /* ---------- money ---------- */
  SY.osFam = S => S.age <= 32 ? SY.famCap(S) * 1.25 : 0;
  /* vay du học: phần nhà còn thiếu, tối đa 35% thu nhập một năm của gia đình (ước tính) */
  const loanCap = S => S.age <= 32 && SY.G(S).parent() ? S.fam.inc * 12 * 0.35 : 0;
  SY.osCost = (s, sch, gov) => gov ? 0 : Math.round(s.t * (1 - (sch || 0)) + SY.OSC[s.c].live);
  /* ai trả trước: me = 0 nhà lo trước, thiếu thì tiền của bạn; me = 1 tiền của bạn trước, thiếu thì nhờ nhà. Tiền của bạn gồm tiền mặt, tiết kiệm, vàng, cổ phiếu.
     Visa: phải đủ ít nhất năm đầu (thông số trò chơi). yrs là số năm tiền của bạn lo được phần của mình */
  SY.osMe = S => S.fl.osme ? 1 : 0;
  SY.setOsMe = (S, v) => { S.fl.osme = v ? 1 : 0; if (S.abroad && S.abroad.st === 1) S.abroad.me = S.fl.osme; return { ok: true }; };
  SY.osMoney = function (S, o, me) {
    me = me === undefined ? SY.osMe(S) : me;
    const s = U[o.sc], n = SY.osLen(s, o.lv), c = o.lv === 'ts' && o.sch >= 1 ? 0 : SY.osCost(s, o.sch, o.gov), cap = SY.osFam(S), own = Math.max(0, SY.ready(S)), loan = loanCap(S);
    const fam = me ? Math.min(cap, Math.max(0, c - own / n)) : Math.min(c, cap), gap = Math.max(0, c - fam);
    return { c, n, total: c * n, fam, own, loan, me, gap, need: gap * n, yrs: gap > 0 ? Math.min(n, Math.floor(own / gap + 1e-6)) : n, ok: gap <= own + loan + 1 };
  };
  const offers = S => S.fl.os || [];
  SY.osOffers = S => offers(S).filter(o => S.age - o.a <= 1 && SY.osLevels(S).includes(o.lv));
  SY.osFee = 3 * T;
  SY.osApplyOff = function (S, i, lv, gov) {
    const s = U[i]; if (!s || !SY.osLevels(S).includes(lv)) return ['Chưa nộp được lúc này', 'Not open to you right now'];
    if ((S.yr.os || 0) >= SY.OSMAX) return ['Mỗi năm nộp tối đa bốn hồ sơ', 'Four applications a year at most'];
    if ((S.yr.osd || []).includes(i + lv + (gov || ''))) return ['Đã nộp năm nay', 'Already applied this year'];
    if (!S.fl.ielts || S.fl.ielts < SY.osIelts(s, lv)) return X('Cần IELTS {n}', 'Needs IELTS {n}', { n: num(SY.osIelts(s, lv)) });
    if (gov) { const w = SY.osGovWhy(S, gov, lv); if (w.length) return w[0]; }
    return S.age >= 18 && S.cash + S.inv.dep < SY.osFee ? ['Không đủ tiền nộp hồ sơ', 'Not enough money for the fee'] : null;
  };
  SY.osApply = function (S, i, lv, f, gov) {
    if (S.q.length || SY.osApplyOff(S, i, lv, gov) || !SY.OSF.includes(f)) return null;
    const s = U[i], g = SY.G(S); S.yr.os = (S.yr.os || 0) + 1; (S.yr.osd = S.yr.osd || []).push(i + lv + (gov || '')); S.d = {}; if (S.age >= 18) g.pay(SY.osFee); S.d = null;
    const say = (t, ok) => { log(S, t, 'edu'); return { ok, t }; };
    if (!chance(S, SY.osOdds(S, s, lv))) { S.st.joy = clamp(S.st.joy - 3); return say(X('{n} gửi thư từ chối. Đoạn đầu cảm ơn rất dài.', '{n} turns you down. The first paragraph thanks you at great length.', { n: s.n }), false); }
    if (gov && !chance(S, SY.osGovP(S, s, lv, gov))) { S.st.joy = clamp(S.st.joy - 2); gov = 0; }
    const z = gap(S, s, lv) + rn(S) * 0.4, sch = gov ? 1 : lv === 'ts' ? 1 : s.t < 30 * T ? 0 : z > 2.4 ? 1 : z > 1.6 ? 0.5 : z > 0.9 ? 0.25 : 0;
    const o = { sc: i, lv, f, sch, a: S.age }; if (gov) o.gov = gov;
    S.fl.os = offers(S).filter(x => S.age - x.a <= 1).concat([o]).slice(-6); S.st.joy = clamp(S.st.joy + 7);
    return say(gov ? X('{n} nhận bạn, và bạn được {g} toàn phần.', '{n} admits you, with a full {g}.', { n: s.n, g: SY.OSG[gov].t }) : lv === 'ts' ? X('{n} nhận bạn làm nghiên cứu sinh, miễn học phí và có trợ cấp đủ sống (ước tính).', '{n} takes you on as a doctoral student, with no tuition and a living stipend (estimate).', { n: s.n })
      : sch ? X('{n} nhận bạn, kèm học bổng {p} học phí.', '{n} admits you with a scholarship worth {p} of tuition.', { n: s.n, p: sch * 100 + '%' }) : X('{n} nhận bạn, không kèm học bổng.', '{n} admits you without a scholarship.', { n: s.n }), true);
  };

  /* ---------- leaving ---------- */
  SY.osGoOff = function (S, o) {
    if (S.edu.lv === 'high') return ['Đi sau khi thi tốt nghiệp', 'You leave after the graduation exam'];
    if (!SY.osLevels(S).includes(o.lv) || S.age - o.a > 1) return ['Thư mời đã hết hạn', 'The offer has expired'];
    if (S.job && ['army', 'police'].includes(S.job.k)) return ['Sĩ quan phải nghỉ việc trước', 'Officers must leave the service first'];
    return SY.osMoney(S, o).ok ? null : ['Không chứng minh được đủ tài chính để xin visa', 'You cannot show enough money for the visa'];
  };
  SY.osGo = function (S, o, me) {
    if (me !== undefined) S.fl.osme = me ? 1 : 0;
    if (!o || SY.osGoOff(S, o)) return null;
    const s = U[o.sc], C = SY.OSC[s.c]; if (S.job) SY.leaveJob(S, 'switch'); if (S.star && S.star.ft) SY.starPart(S, 1);
    S.edu.uni = null; if (S.edu.lv !== 'done') S.edu.lv = 'done';
    S.abroad = { st: 1, sc: o.sc, ct: s.c, lv: o.lv, f: o.f, y: 0, len: SY.osLen(s, o.lv), gs: [], sch: o.sch || 0, gov: o.gov || 0, pt: 0, short: 0, me: SY.osMe(S) };
    S.hist.push({ k: 'os', sc: o.sc, lv: o.lv, a: S.age, z: null }); S.abroad.h = S.hist.length - 1; S.fl.os = []; S.fl.osn = (S.fl.osn || 0) + 1; delete S.fl.retake;
    const t = X('Bạn lên máy bay sang {c}, học {l} ở {n}. Vali 23 ký, trong đó 9 ký là đồ ăn mẹ nhét vào.', 'You fly to {c} for your {l} at {n}. The suitcase weighs 23 kg, nine of them food your mother packed.', { c: C.t, l: SY.low(SY.OSLV[o.lv]), n: s.n });
    log(S, t, 'edu'); return { t };
  };
  const close = S => { const h = S.hist[S.abroad.h]; if (h && h.k === 'os' && h.z === null) h.z = S.age; };
  /* về nước; how: 'deg' học xong, 'drop' bỏ dở, 'work' sau vài năm đi làm */
  SY.osHome = function (S, how) {
    const a = S.abroad, g = SY.G(S); if (!a || !a.st) return null; close(S); S.abroad = null; S.edu.lv = 'done';
    if (how === 'drop' && a.gov === 'nn') { const v = Math.round((U[a.sc].t + SY.OSC[a.ct].live) * Math.max(1, a.y)); SY.borrow(S, 'duhoc', v, 10); log(S, X('Bỏ học giữa chừng, bạn phải hoàn trả toàn bộ chi phí đào tạo {v} cho ngân sách nhà nước.', 'You left before finishing, so you must repay the whole {v} cost of the course to the state budget.', { v: M(v) }), 'money'); }
    if (how !== 'drop') { S.gradAge = S.age; if (!S.ret && S.age < 60) { SY.enqueue(S, 'aw_moi'); SY.enqueue(S, 'm_ratruong'); } } else S.gradAge = S.age;
    g.fx({ joy: 6 }); S.d = null;
    return how === 'drop' ? ['Bạn về nước, chưa có bằng. Cả nhà ra sân bay và không ai hỏi gì.', 'You come home without the degree. The whole family is at the airport and nobody asks.'] : ['Bạn về nước. Hải quan hỏi vali có gì, bạn đáp: "Bằng cấp và mắm tôm".', 'You come home. Customs asks what is in the suitcase. "A diploma and shrimp paste," you say.'];
  };

  /* ---------- one year ---------- */
  SY.osYear = function (S, g) {
    const a = S.abroad, s = U[a.sc], C = SY.OSC[s.c]; S.fl.abroadYrs = (S.fl.abroadYrs || 0) + 1;
    if (a.st === 2) return osWork(S, g);
    a.y++; const prep = a.lv === 'dh' && C.lg && s.b > 1 && a.y === 1, free = a.gov || (a.lv === 'ts' && a.sch >= 1);
    let gp = 2.95 + (S.st.iq - 66) / 30 * 0.75 - [0, 0.3, 0.2, 0.1, 0][s.b] + [-0.35, 0, 0.27][S.eff] - a.pt * 0.1 + rn(S) * 0.17; gp = Math.round(clamp(gp, 0.8, 4) * 100) / 100;
    if (!prep) a.gs.push(gp);
    S.st.iq = clamp(S.st.iq + [0, 1.5, 1.3, 1.1, 0.8][s.b] * [0.5, 1, 1.25][S.eff]); S.eng = (S.eng || 0) + 0.5;
    const cost = free ? 0 : SY.osCost(s, a.sch), cap = SY.osFam(S), pt = a.pt ? Math.round(C.pt * (a.pt === 2 ? 1.8 : 1)) : 0;
    let bal = pt - cost, lent = 0, fam = 0, own = 0; S.tot.edu += free ? 0 : Math.round(s.t * (1 - a.sch)); if (a.pt) S.tot.gross += pt;
    const home = () => { if (bal < 0) { fam = Math.min(cap, -bal); bal += fam; } }, mine = () => { if (bal < 0) { own = Math.min(Math.max(0, SY.ready(S)), -bal); if (own) { SY.raiseCash(S, own); own = Math.min(own, Math.max(0, S.cash + S.inv.dep)); const c = Math.min(Math.max(0, S.cash), own); S.cash -= c; S.inv.dep -= own - c; bal += own; } } };
    if (a.me) { mine(); home(); } else { home(); mine(); }
    a.bill = { c: cost, fam: Math.round(fam), own: Math.round(own), pt };
    if (bal < 0) { lent = Math.min(-bal, loanCap(S)); if (lent > 0) { const l = S.loans.find(x => x.k === 'duhoc'); if (l) { l.bal += Math.round(lent); l.yrs = 10; } else SY.borrow(S, 'duhoc', lent, 10); bal += lent; } }
    if (bal < -5 * T) { a.short++; g.fx({ joy: -8, hp: -4 }); } else { a.short = 0; if (bal > 0) S.cash += Math.round(bal); }
    g.fx({ joy: a.pt === 2 ? -6 : -2, hp: a.pt === 2 ? -4 : 0 }); S.d = null;
    log(S, prep ? X('Năm đầu ở {c}: học tiếng, học đi chợ, học phân loại rác. {m}', 'First year in {c}: language classes, grocery shopping and sorting rubbish. {m}', { c: C.t, m: osBill(cost, lent, fam, own, pt) }) : X('Hết năm {y} ở {n}: GPA {g}/4. {m}', 'Year {y} at {n} done: GPA {g}/4. {m}', { y: a.y, n: s.n, g: num(gp, 2), m: osBill(cost, lent, fam, own, pt) }), 'edu');
    if (gp < 1.5) { a.warn = (a.warn || 0) + 1; if (a.warn > 1) { g.fx({ joy: -14, rep: -3 }); S.d = null; log(S, ['Trường cho bạn thôi học, visa hết hiệu lực theo.', 'The university dismisses you and the visa goes with it.'], 'edu'); log(S, SY.osHome(S, 'drop'), 'edu'); return; } }
    if (a.short > 1) { SY.enqueue(S, 'os_hettien'); return; }
    if (a.y < a.len) return;
    const gpa = a.gs.length ? Math.round(a.gs.reduce((x, y) => x + y, 0) / a.gs.length * 100) / 100 : gp;
    if (a.len < SY.osLen(s, a.lv) + 2 && (a.lv === 'ts' ? !chance(S, clamp(0.35 + (S.st.iq - 62) / 45 + (S.eff - 1) * 0.15, 0.1, 0.95)) : gpa < 2)) { a.len++; log(S, a.lv === 'ts' ? ['Giáo sư trả lại bản thảo với 212 ghi chú. Bạn xin thêm một năm.', 'Your professor returns the draft with 212 notes. You ask for one more year.'] : ['Bạn chưa đủ điều kiện tốt nghiệp, phải học thêm một năm.', 'You cannot graduate yet and stay another year.'], 'edu'); return; }
    const xl = SY.rankOf(gpa), d = { lv: a.lv, f: a.f, n: SY.FIELD[a.f], sn: s.n, a: S.age, pr: PR[s.b], os: a.sc, gpa, xl }; S.edu.deg.push(d); a.done = 1;
    g.fx({ joy: 13, rep: a.lv === 'ts' ? 9 : s.b < 3 ? 6 : 4 }).ach('duhocsinh'); if (a.gov) g.ach('hbcp'); if (a.lv === 'ts') g.ach('tiensi'); S.d = null; S.fl.lang2 = s.c;
    log(S, X('Bạn tốt nghiệp {l} ngành {f}, {n}. Bố mẹ xem lễ qua điện thoại lúc 2 giờ sáng.', 'You graduate from {n} with a {l} in {f}. Your parents watch the ceremony on a phone at two in the morning.', { l: SY.low(SY.OSLV[a.lv]), f: SY.low(SY.FIELD[a.f]), n: s.n }), 'edu');
    SY.enqueue(S, 'os_xong');
  };
  /* ai đã trả: nhà, bạn, làm thêm, vay */
  const osBill = (c, l, fam, own, pt) => {
    if (!c) return ['Học bổng lo hết.', 'The scholarship covers everything.'];
    const p = [[fam, 'nhà lo', 'family'], [own, 'tiền của bạn', 'your own money'], [Math.min(pt, c), 'làm thêm', 'part-time work'], [l, 'vay', 'borrowed']].filter(x => x[0] > T);
    return X('Cả năm tốn {c}: {l}.', 'The year costs {c}: {l}.', { c: M(c), l: [0, 1].map(k => p.map(x => k ? M(x[0])[1] + ' ' + x[2] : x[1] + ' ' + M(x[0])[0]).join(', ') || (k ? 'unpaid' : 'chưa ai trả')) });
  };
  SY.osStayP = S => { const a = S.abroad, s = U[a.sc]; return clamp(SY.OSC[s.c].stay + [0, 0.2, 0.12, 0.03, -0.08][s.b] + (S.st.iq - 65) / 200 + (['it', 'electronics', 'engineering'].includes(a.f) ? 0.1 : 0), 0.08, 0.9); };
  SY.osStay = function (S) {
    const a = S.abroad, D = SY.D, l = D.occ.map((o, i) => i).filter(i => !D.occ[i].off && D.occ[i].f.includes(a.f) && D.occ[i].ed === 'university' && D.occ[i].id !== 'pilot'), l2 = l.length ? l : D.occ.map((o, i) => i).filter(i => D.occ[i].f.includes(a.f) && !D.occ[i].off && D.occ[i].id !== 'pilot');
    a.st = 2; a.left = 3; a.wy = 0; a.o = l2.length ? l2[ri(S, 0, l2.length - 1)] : D.occIx ? D.occIx.marketing : 0;
    close(S); S.hist.push({ k: 'os', w: 1, sc: a.sc, o: a.o, a: S.age, z: null }); a.h = S.hist.length - 1;
  };
  function osWork(S, g) {
    const a = S.abroad, C = SY.OSC[a.ct], o = SY.D.occ[a.o], sv = Math.round(C.sv * (0.8 + rnd(S) * 0.4) / T) * T; a.left--; a.wy = (a.wy || 0) + 1; a.y++;
    S.cash += sv; S.tot.gross += Math.round(sv * 2.6); S.xp[o.id] = (S.xp[o.id] || 0) + 1; S.top = S.top || {}; S.top[o.id] = Math.max(S.top[o.id] || 0, Math.min(3, SY.lvOf(S.xp[o.id]))); S.fl.osw = (S.fl.osw || 0) + 1;
    g.fx({ joy: -1 }); S.d = null; log(S, X('Một năm đi làm ở {c}, nghề {o}: bạn để dành được {v}.', 'A year of work in {c} as a {o}: you save {v}.', { c: C.t, o: SY.low([o.vi, o.en]), v: M(sv) }), 'work');
    if (a.left <= 0) SY.enqueue(S, 'os_hetvisa');
  }
})(globalThis.SY = globalThis.SY || {});
