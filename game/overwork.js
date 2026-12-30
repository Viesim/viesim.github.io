/* Sơ Yếu Lý Lịch: staying abroad to work after a degree. Job offers, pay by country and field, visas, raises, settling. Pure logic.
   S.abroad = { st: 2, ct, sc, f, o, left (visa còn mấy năm), wy (đã làm mấy năm), g (lương một năm trước thuế, VND), g0, j (loại nơi làm), sty (cách tiêu), v: 'grad'|'work'|'pr', fam } */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, rn, ri } = SY, T = 1e6, m1 = v => Math.round(v / T) * T;
  /* k: đổi ra VND (ước tính). pay: lương một năm của người mới tốt nghiệp theo nhóm ngành [công nghệ, kỹ thuật, kinh doanh, khác], tính bằng tiền nước đó.
     tax: thuế và bảo hiểm trừ vào lương; live: sinh hoạt phí một năm của một người đi làm; yr: số năm được ở lại tìm việc, làm việc sau khi học [cử nhân, thạc sĩ, tiến sĩ]; th: mức lương visa lao động đòi hỏi; vp: khả năng khi đủ mức;
     pr: số năm trước khi xin thường trú. Nguồn: xem mục nguồn trong trò chơi. Thuế, sinh hoạt phí, khả năng và số năm xin thường trú là ước tính */
  const W = SY.OSW = {
    us: { c: 'USD', k: 26300, pay: [81500, 81200, 68900, 52000], tax: 0.22, live: 40000, yr: [1, 1, 1], stem: 3, th: 0, vp: 0.5, pr: 9, v: ['Thực tập sau tốt nghiệp (OPT) một năm, ngành công nghệ, kỹ thuật được ba năm. Sau đó phải trúng xổ số visa H-1B', 'One year of post-study work (OPT), three in technology and engineering. Then you must win the H-1B lottery'] },
    uk: { c: 'GBP', k: 35000, pay: [35000, 33000, 31000, 28500], tax: 0.18, live: 22000, yr: [2, 2, 3], th: 33400, est: 1, vp: 0.62, pr: 8, v: ['Từ năm 2027 được ở lại 18 tháng, tiến sĩ ba năm', 'From 2027 you may stay 18 months, or three years with a doctorate'] },
    au: { c: 'AUD', k: 17500, pay: [75000, 74000, 68000, 66000], tax: 0.2, live: 42000, yr: [2, 2, 3], th: 76500, est: 1, vp: 0.6, pr: 5, v: ['Visa 485: hai năm, tiến sĩ ba năm, dưới 35 tuổi', 'Visa 485: two years, three with a doctorate, under 35'] },
    ca: { c: 'CAD', k: 19000, pay: [66000, 65000, 54000, 48000], pe: 1, tax: 0.21, live: 34000, yr: [3, 3, 3], th: 0, vp: 0.6, pr: 3, v: ['Giấy phép làm việc sau tốt nghiệp tới ba năm', 'A post-graduation work permit of up to three years'] },
    sg: { c: 'SGD', k: 20400, pay: [66000, 57000, 55000, 51000], tax: 0.04, live: 34000, yr: [2, 2, 2], th: 72000, vp: 0.72, pr: 6, v: ['Không có visa chờ việc: phải có công ty xin giấy phép ngay. Từ 2027 loại EP cần từ 6.000 đô la Singapore một tháng', 'No waiting period: a firm must get you a pass at once. From 2027 the EP needs S$6,000 a month'] },
    jp: { c: 'JPY', k: 168, pay: [3.6e6, 3.5e6, 3.4e6, 3.2e6], tax: 0.2, live: 2.05e6, yr: [3, 3, 3], th: 0, vp: 0.85, pr: 10, v: ['Được ở lại một năm tìm việc; có việc thì đổi sang visa lao động khá dễ', 'One year to look for work; once hired, changing to a work visa is fairly easy'] },
    kr: { c: 'KRW', k: 18.5, pay: [38e6, 37e6, 34e6, 31.5e6], pe: 1, tax: 0.13, live: 19e6, yr: [2, 2, 2], th: 31.12e6, vp: 0.6, pr: 6, v: ['Visa E-7-1 cần lương từ 31,12 triệu won một năm', 'The E-7-1 visa needs 31.12 million won a year'] },
    de: { c: 'EUR', k: 30500, pay: [52000, 51000, 47000, 41000], pe: 1, tax: 0.37, live: 21000, yr: [2, 2, 2], th: 48109, vp: 0.82, pr: 3, v: ['Ở lại 18 tháng tìm việc. Thẻ xanh EU năm 2027 cho người mới tốt nghiệp cần từ 48.109 euro một năm', '18 months to look for work. In 2027 the EU Blue Card for recent graduates needs 48,109 euros a year'] },
    fr: { c: 'EUR', k: 30500, pay: [39700, 38000, 36000, 32000], tax: 0.25, live: 20500, yr: [1, 1, 1], th: 0, vp: 0.6, pr: 5, v: ['Được ở lại một năm sau khi tốt nghiệp thạc sĩ', 'One year of stay after a master\'s degree'] },
    cn: { c: 'CNY', k: 3700, pay: [100000, 90000, 77000, 72000], tax: 0.15, live: 48000, yr: [1, 1, 1], th: 0, vp: 0.5, pr: 0, v: ['Visa lao động do công ty xin, khá khó với người mới tốt nghiệp', 'The firm applies for your visa; hard for new graduates'] }
  };
  const TECH = ['it', 'electronics'], ENG = ['engineering', 'construction', 'architecture', 'science'], BUS = ['business', 'finance', 'logistics', 'law'], grpOf = f => TECH.includes(f) ? 0 : ENG.includes(f) ? 1 : BUS.includes(f) ? 2 : 3;
  /* nơi nhận việc. p lương, g khả năng được nhận, v khả năng xin visa, r khả năng mất việc mỗi năm, up tốc độ tăng lương */
  const J = SY.OSJ = [
    { t: ['Một công ty nhỏ chịu bảo lãnh visa', 'A small firm that sponsors visas'], p: 0.88, g: 1.2, v: 0.06, r: 0.03, up: 1, joy: 0 },
    { t: ['Một tập đoàn lớn', 'A large corporation'], p: 1.3, g: 0.55, v: 0.1, r: 0.05, up: 1.3, joy: -2, hp: -1.5 },
    { t: ['Một công ty khởi nghiệp', 'A start-up'], p: 1.08, g: 0.9, v: -0.1, r: 0.13, up: 1.8, joy: 0, hp: -1 },
    { t: ['Phòng nghiên cứu của một trường đại học', 'A university lab'], p: 0.8, g: 0.8, v: 0.18, r: 0.02, up: 0.6, joy: 1 },
    { t: ['Một công ty của người Việt', 'A Vietnamese-owned firm'], p: 0.78, g: 1.4, v: -0.02, r: 0.04, up: 0.8, joy: 2 }
  ];
  SY.OSTY = [['Tiết kiệm', 'Frugal'], ['Vừa phải', 'Normal'], ['Thoải mái', 'Comfortable']]; const STY = [0.72, 1, 1.45], SJ = [-3, 0, 3];
  const cur = (ct, v) => { const w = W[ct], y = v / w.k; return [w.c + ' ' + SY.grp(Math.round(y / 100) * 100)[0], w.c + ' ' + SY.grp(Math.round(y / 100) * 100)[1]]; }; SY.osCur = cur;
  /* lương khởi điểm một năm: nước, ngành, bậc học, tên trường */
  SY.osPay0 = function (S, j) { const a = S.abroad, w = W[a.ct], b = SY.OSU[a.sc].b; return m1(w.pay[grpOf(a.f)] * w.k * ({ dh: 1, ths: 1.1, ts: 1.28 }[a.lv] || 1) * [1, 1.15, 1.08, 1, 0.94][b] * J[j].p); };
  SY.osNet = (ct, g, sty, fam) => { const w = W[ct]; return { g, tax: Math.round(g * w.tax * clamp(0.75 + 0.25 * g / (w.pay[1] * w.k), 0.85, 1.45)), live: Math.round(w.live * w.k * STY[sty === undefined ? 1 : sty] * (fam ? 1.65 : 1)) }; };
  SY.osSave = (ct, g, sty, fam) => { const n = SY.osNet(ct, g, sty, fam); return m1(n.g - n.tax - n.live); };
  /* ba nơi để nộp hồ sơ, và nơi nào nhận. Gọi một lần, trong lựa chọn */
  SY.osHunt = function (S) {
    const a = S.abroad, P = SY.osStayP(S), l = [0, 1, rnd(S) < 0.5 ? 2 : a.lv === 'ts' || ['science', 'it'].includes(a.f) && a.lv === 'ths' ? 3 : 4], out = [];
    for (const j of l) if (chance(S, clamp(P * J[j].g, 0.04, 0.93))) out.push({ j, g: m1(SY.osPay0(S, j) * (0.94 + rnd(S) * 0.14)) }); return out;
  };
  /* khả năng có ít nhất một nơi nhận, để hiện trước khi chọn */
  SY.osAnyP = S => { const P = SY.osStayP(S), q = J.map(x => 1 - clamp(P * x.g, 0.04, 0.93)), l = S.abroad.lv === 'ts' || ['science', 'it'].includes(S.abroad.f) && S.abroad.lv === 'ths' ? 3 : 4; return 1 - q[0] * q[1] * (q[2] + q[l]) / 2; };
  SY.osStay = function (S, o) {
    const a = S.abroad, D = SY.D, u = i => !D.occ[i].off && D.occ[i].f.includes(a.f) && D.occ[i].id !== 'pilot', I = D.occ.map((x, i) => i), l = I.filter(i => u(i) && D.occ[i].ed === 'university'), l2 = l.length ? l : I.filter(u), w = W[a.ct];
    o = o || { j: 0, g: SY.osPay0(S, 0) }; const stem = w.stem && grpOf(a.f) < 2; const h = S.hist[a.h]; if (h && h.k === 'os' && h.z === null) h.z = S.age;
    Object.assign(a, { st: 2, left: stem ? w.stem : w.yr[{ dh: 0, ths: 1, ts: 2 }[a.lv] || 0], wy: 0, o: l2.length ? l2[ri(S, 0, l2.length - 1)] : 0, j: o.j, g: o.g, g0: o.g, sty: 1, v: 'grad' });
    S.hist.push({ k: 'os', w: 1, sc: a.sc, o: a.o, a: S.age, z: null }); a.h = S.hist.length - 1;
  };
  /* bản lưu cũ: người đang làm ở nước ngoài chưa có lương */
  const fix = a => { if (a.g === undefined) Object.assign(a, { j: 0, g: m1(W[a.ct].pay[2] * W[a.ct].k * 0.95), g0: m1(W[a.ct].pay[2] * W[a.ct].k * 0.95), sty: 1, v: 'work' }); return a; };
  SY.osJob = S => S.abroad && S.abroad.st === 2 ? fix(S.abroad) : null;
  SY.osVisaP = S => { const a = fix(S.abroad), w = W[a.ct], r = w.th ? a.g / (w.th * w.k) : 1; return clamp(w.vp + J[a.j].v + (r < 1 ? -(1 - r) * 1.6 : Math.min(0.2, (r - 1) * 0.35)) + (a.ct === 'us' ? Math.min(0.2, (a.g / a.g0 - 1) * 0.3) : 0) + (S.eff - 1) * 0.02, 0.05, 0.95); };
  SY.osVisaOk = S => { const a = S.abroad; a.left = 3; a.v = 'work'; };

  /* ---------- one year of work ---------- */
  SY.osWorkYear = function (S, g) {
    if (S.abroad.fam && !S.rel.some(r => r.alive && (r.role === 'spouse' || r.role === 'child' && r.age < 18))) delete S.abroad.fam;
    const a = fix(S.abroad), C = SY.OSC[a.ct], o = SY.D.occ[a.o], j = J[a.j]; if (a.v !== 'pr') a.left--; a.wy = (a.wy || 0) + 1; a.y++;
    if (a.wy > 1) { a.g = m1(a.g * (1 + 0.012 + 0.012 * S.eff + 0.01 * j.up * rnd(S))); if (chance(S, clamp((0.05 + 0.05 * S.eff + (S.st.iq - 68) / 300) * j.up, 0.02, 0.35)) && a.g < a.g0 * 3.2) { a.g = m1(a.g * (1.1 + rnd(S) * 0.12)); a.lv2 = (a.lv2 || 0) + 1; g.fx({ joy: 4 }); log(S, X('Bạn được thăng chức. Lương mới {g} một năm, khoảng {v}.', 'You are promoted. Your new pay is {g} a year, about {v}.', { g: cur(a.ct, a.g), v: M(a.g) }), 'work'); } }
    const n = SY.osNet(a.ct, a.g, a.sty, a.fam), sv = m1((n.g - n.tax - n.live) * (0.93 + rnd(S) * 0.14)); S.cash += sv; S.tot.gross += n.g; a.last = { g: n.g, tax: n.tax, live: n.live, sv };
    S.xp[o.id] = (S.xp[o.id] || 0) + 1; S.top = S.top || {}; S.top[o.id] = Math.max(S.top[o.id] || 0, Math.min(3, SY.lvOf(S.xp[o.id]))); S.fl.osw = (S.fl.osw || 0) + 1; if (S.fl.osw >= 10) g.ach('dinhcu');
    g.fx({ joy: SJ[a.sty] + (j.joy || 0) - 1 + (a.fam ? 3 : 0), hp: j.hp || 0 }); S.d = null;
    log(S, X(sv >= 0 ? 'Một năm đi làm ở {c}, nghề {o}: lương {g}, thuế và bảo hiểm {x}, sinh hoạt {l}, để dành {v}.' : 'Một năm đi làm ở {c}, nghề {o}: lương {g}, thuế và bảo hiểm {x}, sinh hoạt {l}, hụt {v}.', sv >= 0 ? 'A year of work in {c} as a {o}: pay {g}, tax and insurance {x}, living costs {l}, saved {v}.' : 'A year of work in {c} as a {o}: pay {g}, tax and insurance {x}, living costs {l}, short by {v}.', { c: C.t, o: SY.low([o.vi, o.en]), g: M(n.g), x: M(n.tax), l: M(n.live), v: M(Math.abs(sv)) }), 'work');
    /* hết hạn visa thì phải xử lý trước, kể cả năm đó mất việc hay tới tuổi nghỉ */
    if (a.v !== 'pr' && a.left <= 0) { SY.enqueue(S, 'os_hetvisa'); return; }
    if (S.age >= 66) { SY.enqueue(S, 'os_huu'); return; }
    if (chance(S, j.r)) SY.enqueue(S, 'os_matviec');
  };

  /* ---------- what you can do there, once a year each ---------- */
  SY.osActs = function (S) {
    const a = SY.osJob(S); if (!a) return []; const w = W[a.ct], y = S.yr, once = k => y['ow_' + k] ? ['Mỗi năm một lần', 'Once a year'] : null, sp = S.rel.find(r => r.alive && r.role === 'spouse'), kids = S.rel.filter(r => r.alive && r.role === 'child' && r.age < 18).length, L = [], add = (id, l, s, off) => L.push({ id, l, s, off: off || null });
    add('jump', ['Nhảy việc sang nơi khác', 'Move to another employer'], X('Khoảng {p} có nơi trả cao hơn 8 tới 25%', 'About {p} to find 8 to 25% more', { p: pc(jumpP(S)) }), once('jump') || (!a.wy ? ['Hãy làm hết năm đầu', 'Finish the first year'] : null));
    add('raise', ['Xin tăng lương', 'Ask for a raise'], X('Khoảng {p} được thêm 5 tới 9%', 'About {p} to get 5 to 9% more', { p: pc(raiseP(S)) }), once('raise') || (!a.wy ? ['Hãy làm hết năm đầu', 'Finish the first year'] : null));
    if (w.pr && a.v !== 'pr') add('pr', ['Nộp đơn xin thường trú', 'Apply for permanent residence'], X('Khoảng {p}. Có rồi thì không lo visa. Số năm và khả năng là ước tính', 'About {p}. No more visa worries. The years and odds are estimates', { p: pc(prP(S)) }), once('pr') || (a.wy < w.pr ? X('Cần làm việc {n} năm, bạn mới có {k}', 'Needs {n} years of work, you have {k}', { n: w.pr, k: a.wy }) : null));
    if (sp && !a.fam) add('fam', ['Đón vợ hoặc chồng sang', 'Bring your spouse over'], X('Sinh hoạt phí tăng 65%{k}', 'Living costs rise 65%{k}', { k: kids ? [', con cái đi cùng', ', children included'] : ['', ''] }), a.v === 'grad' ? ['Phải có visa lao động trước', 'You need a work visa first'] : S.cash < 60 * T ? X('Cần {v}', 'Needs {v}', { v: M(60 * T) }) : null);
    add('tet', ['Về nhà ăn Tết', 'Fly home for Tết'], X('Khoảng {v}', 'About {v}', { v: M(tetC(a)) }), once('tet') || (S.cash + S.inv.dep < tetC(a) ? ['Không đủ tiền', 'Not enough money'] : null));
    add('gui', ['Gửi 50 triệu về cho bố mẹ', 'Send 50m home to your parents'], ['Mẹ sẽ nói "gửi làm gì", rồi kể cho cả xóm', 'Your mother will say you should not have, then tell the whole street'], once('gui') || (!S.rel.some(r => r.alive && ['mother', 'father'].includes(r.role)) ? ['Bố mẹ đã mất', 'Your parents have passed away'] : S.cash < 50 * T ? ['Không đủ tiền', 'Not enough money'] : null));
    add('home', ['Về nước hẳn', 'Move back to Vietnam'], ['Mang kinh nghiệm và tiền tiết kiệm về', 'Bring your experience and savings home'], null);
    return L;
  };
  const pc = v => Math.round(v * 100) + '%', jumpP = S => clamp(0.4 + (S.st.iq - 65) / 130 + (S.abroad.v === 'pr' ? 0.18 : S.abroad.v === 'grad' ? 0 : -0.1), 0.1, 0.85), raiseP = S => clamp(0.3 + S.eff * 0.1 + (S.st.iq - 65) / 200, 0.1, 0.75);
  const prP = S => clamp(0.5 + (S.abroad.g / S.abroad.g0 - 1) * 0.2 + (S.st.iq - 65) / 200 + (S.fl.con || S.fl.record ? -0.4 : 0), 0.08, 0.85), tetC = a => ({ us: 45, ca: 48, uk: 36, fr: 34, de: 34, au: 30, jp: 18, kr: 14, sg: 9, cn: 10 }[a.ct] || 30) * T * (a.fam ? 2.2 : 1);
  SY.doOs = function (S, id) {
    const a = SY.osJob(S), x = a && SY.osActs(S).find(k => k.id === id); if (!x || x.off || S.q.length) return null; const g = SY.G(S); let t; S.yr['ow_' + id] = 1; S.d = {};
    if (id === 'jump') { if (chance(S, jumpP(S))) { a.g = m1(a.g * (1.08 + rnd(S) * 0.17)); a.j = [0, 1, 2, 1][ri(S, 0, 3)]; g.fx({ joy: 4 }); t = X('Bạn chuyển sang {j}, lương {g} một năm. Bữa tiệc chia tay có đúng một cái bánh.', 'You move to {j} for {g} a year. There is exactly one cake at the farewell party.', { j: SY.low(J[a.j].t), g: cur(a.ct, a.g) }); } else { g.fx({ joy: -3 }); t = ['Sáu vòng phỏng vấn, một bài kiểm tra ở nhà, rồi một email hai dòng.', 'Six rounds of interviews, a take-home test, then a two-line email.']; } }
    else if (id === 'raise') { if (chance(S, raiseP(S))) { a.g = m1(a.g * (1.05 + rnd(S) * 0.04)); g.fx({ joy: 4 }); t = X('Sếp đồng ý. Lương mới {g} một năm.', 'Your boss agrees. The new pay is {g} a year.', { g: cur(a.ct, a.g) }); } else { g.fx({ joy: -2 }); t = ['Sếp khen bạn suốt mười phút, và bạn hiểu là không có tiền.', 'Your boss praises you for ten minutes, and you understand there is no money.']; } }
    else if (id === 'pr') { g.pay(40 * T); if (chance(S, prP(S))) { a.v = 'pr'; a.left = 99; g.fx({ joy: 14, rep: 3 }); t = X('Bạn được thường trú ở {c}. Tấm thẻ nhỏ hơn bạn tưởng, và nặng hơn.', 'You become a permanent resident of {c}. The card is smaller than you imagined, and heavier.', { c: SY.OSC[a.ct].t }); } else { g.fx({ joy: -6 }); t = ['Hồ sơ dày 214 trang bị trả lại vì thiếu một chữ ký ở trang 3. Phí không hoàn (ước tính 40 triệu).', 'The 214-page file comes back because page 3 is not signed. The fee is not refunded (estimated at 40m).']; } }
    else if (id === 'fam') { g.pay(60 * T); a.fam = 1; g.fx({ joy: 12 }); for (const r of S.rel) if (r.alive && ['spouse', 'child'].includes(r.role)) r.c = clamp(r.c + 8); t = ['Cả nhà ra sân bay đón nhau. Có tám vali, trong đó một vali toàn nước mắm.', 'You meet at the airport. There are eight suitcases, one of them entirely fish sauce.']; }
    else if (id === 'tet') { g.pay(tetC(a)); g.fx({ joy: 9 }); g.bond('mother', 8); g.bond('father', 7); g.bond('partner', 6); t = ['Bạn bay về đúng chiều 30 Tết. Cả nhà hỏi bao giờ đi, trước khi hỏi bạn có đói không.', 'You land on the afternoon of New Year\'s Eve. They ask when you are leaving before they ask if you are hungry.']; }
    else if (id === 'gui') { g.pay(50 * T); g.fx({ joy: 3 }); g.bond('mother', 6); g.bond('father', 6); t = ['Mẹ bảo không cần. Tuần sau nhà có tủ lạnh mới, và cả xóm biết giá.', 'Your mother says there was no need. A week later there is a new fridge and the whole street knows the price.']; }
    else { const r = SY.osHome(S, 'work'); S.d = null; log(S, r, 'work'); return { t: r }; }
    const d = S.d; S.d = null; log(S, t, 'work'); return { t, d };
  };
  SY.osStyle = function (S, v) { const a = SY.osJob(S); if (!a || !STY[v]) return null; a.sty = v; return { ok: true }; };
  /* rời hẳn khi đã lớn tuổi: nhận một lần phần hưu trí đã tích lũy, 6% tổng lương (ước tính) */
  SY.osLump = S => { const a = S.abroad; return a && a.st === 2 && a.wy >= 5 && S.age >= 60 ? m1((a.g + a.g0) / 2 * a.wy * 0.06) : 0; };
})(globalThis.SY = globalThis.SY || {});
