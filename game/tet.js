/* Sơ Yếu Lý Lịch: Tết every year, spotting scams, and the credit card. Pure logic.
   S.tet = { go: 've' về nhà | 'lam' ở lại làm | 'choi' đi chơi | 'nha' ở nhà mình, lx: mức lì xì 0..2 }
   S.scm = { ok: số lần nhận ra, bad: số lần mắc bẫy, lost: tiền mất }
   S.card = { lim, use: 0 trả đủ | 1 trả tối thiểu }; dư nợ thẻ nằm trong S.loans với k = 'card'
   Tiền tàu xe, lì xì, quà, phí thẻ là ước tính; mức cộng trừ quan hệ là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, short } = SY, T = 1e6;
  const spare = S => S.cash + S.inv.dep;

  /* ---------- Tết ---------- */
  SY.TETGO = { ve: ['Về với bố mẹ', 'Go home to your parents'], nha: ['Ăn Tết ở nhà mình', 'Stay in your own home'], lam: ['Đi làm lấy lương ngày lễ', 'Work for holiday pay'], choi: ['Đi du lịch', 'Go travelling'] };
  SY.TETLX = [{ t: ['Tượng trưng', 'Token'], v: 0.8 * T }, { t: ['Vừa phải', 'Moderate'], v: 4 * T }, { t: ['Rộng rãi', 'Generous'], v: 14 * T }];
  const heads = S => { const g = SY.G(S); return 1 + (g.spouse ? 1 : 0) + g.kids.filter(k => k.age < 18).length * 0.6; };
  const away = S => S.me.p !== SY.homeP(S);
  SY.tetPay = S => S.job ? Math.round(SY.grossMonth(S) / 26 * 3 * 3 / 1e5) * 1e5 : 0;         // ba ngày Tết, mỗi ngày 300%
  SY.tetCost = (S, go) => Math.round((go === 've' ? (away(S) ? 2.6 * T * heads(S) : 0) + 2 * T : go === 'choi' ? 11 * T * heads(S) : go === 'nha' ? 2.5 * T : 0) / 1e5) * 1e5;
  SY.tetNo = S => S.jail || S.mil || S.abroad || SY.wanted(S) || SY.wayOut(S) ? ['Năm nay bạn không ăn Tết ở nhà được', 'You cannot have Tết at home this year'] : S.age < 18 ? ['Đủ 18 tuổi bạn mới tự quyết', 'You decide for yourself from 18'] : null;
  SY.tetOff = (S, go) => SY.tetNo(S) || (go === 've' && !SY.G(S).parent() ? ['Bố mẹ đã mất', 'Your parents have passed away'] : go === 'lam' && !S.job ? ['Bạn chưa có việc làm', 'You have no job'] : go === 'choi' && spare(S) < SY.tetCost(S, 'choi') ? ['Chưa đủ tiền', 'Not enough money'] : null);
  SY.tetSet = function (S, k, v) {
    if (SY.tetNo(S) || k === 'go' && (!SY.TETGO[v] || SY.tetOff(S, v)) || k === 'lx' && !SY.TETLX[v]) return null;
    S.tet = S.tet || { go: SY.G(S).parent() ? 've' : 'nha', lx: 1 }; S.tet[k] = v; return { ok: 1 };
  };
  const LINE = {
    ve: [['Tết. Bạn về nhà, ăn cơm ba mâm và được gói cho một thùng đồ to hơn lúc mang về.', 'Tết. You go home, eat at three tables and leave with a bigger box than you brought.'], ['Ở nhà để phần bạn cái đùi gà từ hôm 30. Hôm nay mùng 2.', 'Someone has been saving you a chicken leg since New Year\'s Eve. It is the second.'], ['Giao thừa ở nhà. Có người ngủ gật trước lúc bắn pháo hoa, như mọi năm, và chối, như mọi năm.', 'New Year\'s Eve at home. Someone dozes off before the fireworks, as every year, and denies it, as every year.']],
    lam: [['Tết này bạn đi làm. Phố vắng tới mức nghe được đèn đỏ chuyển sang xanh.', 'You work through Tết. The streets are so empty you can hear the lights change.'], ['Đêm giao thừa, cả ca trực góp nhau một cái bánh chưng và một cái điện thoại để gọi về nhà.', 'On New Year\'s Eve the whole shift shares one bánh chưng and takes turns calling home.']],
    choi: [['Bạn ăn Tết ở bãi biển. Ảnh rất đẹp. Nhóm chat họ hàng rất im.', 'You spend Tết at the beach. The photos are lovely. The family chat is very quiet.']],
    nha: [['Tết ở nhà mình: ngủ, ăn, xem lại một bộ phim cũ và không giải thích với ai.', 'Tết in your own home: sleep, eat, rewatch an old film and explain yourself to no one.'], ['Bạn tự gói bánh chưng. Nó vuông ở ba góc.', 'You wrap your own bánh chưng. It is square at three corners.']]
  };
  SY.tetYear = function (S, g) {
    if (SY.tetNo(S)) return;
    if (!S.tet) { if (S.age >= 21 && S.age <= 60 && (S.job || S.biz || S.fl.moved) && g.mother && !S.q.length) SY.enqueue(S, 't_dau'); return; }
    const x = S.tet; if (SY.tetOff(S, x.go)) x.go = g.parent() ? 've' : 'nha'; if (spare(S) < SY.TETLX[x.lx].v + SY.tetCost(S, x.go)) x.lx = 0;
    const up = (r, d) => r && g.bond(r, d > 0 ? d * (100 - r.c) / 50 : d), pa = d => { up(g.rel('mother'), d); up(g.rel('father'), d); };
    let cost = SY.tetCost(S, x.go) + SY.TETLX[x.lx].v, got = 0, joy = 0;
    if (x.go === 've') { pa(3); SY.sibs(S).forEach(r => up(r, 1.5)); joy = 1.5; if (g.spouse && g.spouse.mr) g.spouse.mr.il = clamp(g.spouse.mr.il - 0.5); }
    if (x.go === 'lam') { got = SY.tetPay(S); pa(-2.5); if (g.spouse) g.bond(g.spouse, -1.5); g.perf(1); joy = -3; }
    if (x.go === 'choi') { pa(-1.5); if (g.spouse) up(g.spouse, 3); g.kids.forEach(k => k.age < 18 && up(k, 2)); joy = 4; }
    if (x.go === 'nha') { pa(-1); joy = 1; }
    pa([-0.4, 0.3, 1.2][x.lx]); g.fx({ joy, rep: [-0.4, 0, 0.6][x.lx] }); S.d = null; S.cash += got - cost; x.last = { a: S.age, cost, got };
    if (chance(S, 0.24)) log(S, pick(S, LINE[x.go]), 'love');
  };

  /* ---------- scams ---------- */
  SY.scm = S => S.scm || (S.scm = { ok: 0, bad: 0, lost: 0 });
  SY.SCSIGN = [
    ['Thúc bạn làm ngay, dọa mất tiền, bị bắt hoặc lỡ cơ hội', 'Rushes you: you will lose money, be arrested or miss out'],
    ['Đòi mật khẩu, mã OTP, hoặc cài ứng dụng từ đường link lạ', 'Asks for a password, an OTP, or to install an app from an unknown link'],
    ['Bảo chuyển tiền vào tài khoản cá nhân để "xác minh", "mở khóa", "đặt cọc"', 'Wants a transfer to a personal account to "verify", "unlock" or "hold" something'],
    ['Lãi cao mà không rủi ro, việc nhẹ mà lương cao', 'High returns with no risk, or easy work with high pay'],
    ['Dặn bạn giữ bí mật với người nhà, với ngân hàng', 'Tells you to keep it from your family or your bank']
  ];
  SY.SCDO = [
    ['Dừng lại, cúp máy. Tự tìm số chính thức rồi gọi lại', 'Stop and hang up. Look up the official number yourself and call back'],
    ['Lỡ chuyển tiền: gọi ngân hàng ngay để khóa tài khoản, thẻ', 'If you have paid: call your bank at once to lock the account and card'],
    ['Giữ lại tin nhắn, số tài khoản, biên lai rồi trình báo công an gần nhất', 'Keep the messages, account numbers and receipts, then report it to the nearest police'],
    ['Không trả thêm tiền cho ai hứa "lấy lại tiền giúp": đó thường là lần lừa thứ hai', 'Pay nobody who promises to "recover" it: that is often the second scam']
  ];
  SY.scamHit = function (S, v) { const x = SY.scm(S); x.bad++; x.lost += Math.round(v); };
  /* nhận ra nhiều lần thì được mời ít hơn; đã mất tiền thì danh sách nạn nhân bị chuyền tay */
  SY.scamW = S => S.scm ? clamp(1 + S.scm.bad * 0.35 - S.scm.ok * 0.08, 0.5, 2) : 1;

  /* ---------- credit card ---------- */
  const NOM = SY.CARDRATE = 0.28, FEE = SY.CARDFEE = 0.4 * T;
  SY.LOAN.card = ['Dư nợ thẻ tín dụng', 'Credit card debt'];
  const rate = (1 + NOM) / (1 + SY.ECO.infl) - 1, loan = S => S.loans.find(l => l.k === 'card');
  SY.cardOwe = S => { const l = loan(S); return l ? l.bal : 0; };
  const add = (S, v) => { const l = loan(S); if (l) l.bal = Math.round(l.bal + v); else S.loans.push({ k: 'card', bal: Math.round(v), rate, yrs: 4, why: null }); };
  SY.cardLim = S => clamp(Math.round((S.job ? SY.grossMonth(S) * 3 : S.ret ? S.ret.pen * 2 : 0) / 5e6) * 5e6, 0, 300 * T);
  SY.cardOff = S => S.age < 18 ? X('Từ {n} tuổi', 'From age {n}', { n: 18 }) : S.jail || S.mil || S.abroad ? ['Không làm được lúc này', 'Not possible right now'] : S.fl.cardbad && S.age - S.fl.cardbad < 5 ? ['Bạn đang có nợ xấu, chờ đủ 5 năm (giả định)', 'You have a bad debt record; wait 5 years (assumed)'] : SY.cardLim(S) < 10 * T ? ['Cần thu nhập ổn định hơn', 'You need a steadier income'] : null;
  SY.cardOpen = function (S) { if (S.card || SY.cardOff(S)) return null; S.card = { lim: SY.cardLim(S), use: 0 }; const t = X('Ngân hàng cấp cho bạn thẻ tín dụng, hạn mức {v}. Chữ to ghi "miễn lãi", chữ nhỏ ghi phần còn lại.', 'The bank gives you a credit card with a {v} limit. The big print says "interest free". The small print says the rest.', { v: M(S.card.lim) }); log(S, t, 'money'); return { t }; };
  SY.cardUse = (S, v) => { if (!S.card || !(v === 0 || v === 1)) return null; S.card.use = v; return { ok: 1 }; };
  SY.cardDraw = function (S) { const c = S.card; if (!c || S.yr.card) return null; const v = Math.round(c.lim * 0.3 / 1e6) * 1e6; if (SY.cardOwe(S) + v > c.lim) return null; S.yr.card = 1; add(S, v * 1.04); S.cash += v; const t = X('Bạn rút {v} từ thẻ. Phí 4% tính ngay, lãi chạy từ hôm nay chứ không đợi 45 ngày.', 'You draw {v} on the card. The 4% fee lands at once and interest starts today, not in 45 days.', { v: M(v) }); log(S, t, 'money'); return { t }; };
  SY.cardShut = function (S) { if (!S.card || SY.cardOwe(S) > 0) return null; delete S.card; const t = ['Bạn cắt đôi cái thẻ. Kéo cùn hơn bạn nghĩ, hoặc thẻ cứng hơn bạn nghĩ.', 'You cut the card in two. The scissors are blunter than you thought, or the card is tougher.']; log(S, t, 'money'); return { t }; };
  SY.cardYear = function (S, g) {
    const c = S.card, l = loan(S); if (l) l.yrs = 4;       // trả tối thiểu: gốc giảm rất chậm, mô phỏng bằng khoản trả đều bốn năm luôn làm mới
    if (!c) return; S.cash -= FEE; if (S.jail || S.mil || S.abroad) return;
    if (!c.use) { S.cash += Math.min(1.2 * T, c.lim * 0.01); return; }
    const v = Math.round(c.lim * (0.28 + SY.rnd(S) * 0.2) / 1e5) * 1e5; add(S, v); g.fx({ joy: 3 }); S.d = null;
    if (SY.cardOwe(S) > c.lim) { delete S.card; S.fl.cardbad = S.age; const k = loan(S); k.k = 'cons'; k.yrs = 5; g.fx({ joy: -10, rep: -4 }); S.d = null; log(S, X('Thẻ vượt hạn mức và bị khóa. Bạn còn nợ {v} và có tên trong danh sách nợ xấu.', 'The card goes over its limit and is locked. You owe {v} and now have a bad debt record.', { v: M(k.bal) }), 'money'); return; }
    if (SY.cardOwe(S) > c.lim * 0.55 && !S.q.length && chance(S, 0.5) && !(S.last.no_the > S.age - 4)) SY.enqueue(S, 'no_the', { v: M(SY.cardOwe(S)) });
  };
  SY.addAct({ id: 'tet', cat: 'soc', a: [18, 110], pan: 'tet', free: 1, if: S => !SY.tetNo(S), l: ['Tính chuyện Tết', 'Plan for Tết'], s: S => S.tet ? X('Năm tới: {g}, lì xì {l}', 'This year: {g}, {l} lucky money', { g: SY.low(SY.TETGO[S.tet.go]), l: SY.low(SY.TETLX[S.tet.lx].t) }) : ['Về đâu, làm hay nghỉ, lì xì bao nhiêu', 'Where to go, work or rest, how much lucky money'], f: () => null });
  SY.addAct({ id: 'thetd', cat: 'pap', a: [18, 90], pan: 'ccard', free: 1, if: S => !S.jail && !S.mil, l: ['Thẻ tín dụng', 'Credit card'], s: S => S.card ? X('Dư nợ {v}', 'You owe {v}', { v: M(SY.cardOwe(S)) }) : ['Tiện nếu trả đủ, đắt nếu trả tối thiểu', 'Handy if you pay in full, costly if you do not'], f: () => null });
  SY.addAct({ id: 'luadao', cat: 'pap', a: [14, 110], pan: 'scam', free: 1, l: ['Nhận diện lừa đảo', 'How to spot a scam'], s: ['Dấu hiệu cảnh báo và việc cần làm ngay', 'Warning signs, and what to do at once'], f: () => null });
})(globalThis.SY = globalThis.SY || {});
