/* Sơ Yếu Lý Lịch: the group of school friends who stay for life. Pure logic.
   S.grp = { a: tuổi lúc lập hội, nm: tên hội, fd: có góp quỹ, fn: quỹ hiện có, last: tuổi lần họp gần nhất }
   r.pal = { w: số phận, wa: tuổi chuyện xảy ra, m: tuổi cưới, wd: đã cưới, k: số con, x: tuổi lúc giận nhau, lo: còn nợ bạn, bo: bạn còn nợ, ri: giàu, h: đang ốm, far: ở nước ngoài, hd: khó khăn }
   Mọi khả năng, mức vay và mức góp quỹ là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, wpick, rn, ri, short } = SY, T = 1e6;
  const spare = S => S.cash + S.inv.dep, away = S => !!(S.jail || S.mil || S.abroad || SY.wayOut(S));
  SY.GRPN = [['Hội bàn cuối', 'The Back Row'], ['Tổ ba người rưỡi', 'Three and a Half'], ['Hội trà đá cổng trường', 'The School Gate Iced Teas'], ['Đội trực nhật', 'The Cleaning Squad'], ['Hội chép bài', 'The Homework Exchange']];
  SY.PALFUND = 2.4 * T; SY.PALMEET = 1.5 * T;
  const WAY = [['giau', 2], ['om', 2], ['xa', 1.5], ['kho', 2], ['binh', 3]];
  const mk = (S, r) => { r.pal = { w: wpick(S, WAY, x => x[1])[0], wa: Math.max(r.age + 1, ri(S, 27, 50)), m: chance(S, 0.82) ? Math.max(r.age + 1, ri(S, 23, 33)) : 0, k: 0 }; return r; };
  SY.pals = S => S.rel.filter(r => r.alive && r.role === 'friend' && r.pal);
  SY.palOk = S => SY.pals(S).filter(r => !r.pal.x);

  /* lập hội: biến bạn thân sẵn có thành người trong hội trước, thiếu thì thêm người mới */
  SY.palStart = function (S, n, c) {
    const l = SY.G(S).rels('friend').filter(r => !r.pal && Math.abs(r.age - S.age) <= 3).slice(0, n); l.forEach(r => mk(S, r));
    while (l.length < n) l.push(mk(S, SY.newPal(S, Math.max(3, S.age + ri(S, -1, 1)), ri(S, c, c + 14))));
    S.grp = { a: S.age, nm: ri(S, 0, SY.GRPN.length - 1), fd: 0, fn: 0, last: S.age };
    for (const r of l) if (r.age >= 22) work(S, r); return l;
  };
  const work = (S, r) => { const j = SY.rollJob(S, r.age, chance(S, 0.55) ? 2 : 1); r.job = j.t; r.gross = j.g; };
  SY.palNames = l => [0, 1].map(k => { const a = l.map(r => short(r.n)); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + [' và ', ' and '][k] + a[a.length - 1]; });

  /* ---------- each year ---------- */
  SY.palYear = function (S, g) {
    if (!S.grp) return; const l = SY.pals(S), G = S.grp, no = away(S);
    if (G.fd && !no) { if (spare(S) < SY.PALFUND * 2 || !SY.palOk(S).length) G.fd = 0; else { g.pay(SY.PALFUND); S.d = null; G.fn += SY.PALFUND * (1 + SY.palOk(S).length); } }
    for (const r of l) {
      const p = r.pal; r.c = clamp(r.c + (p.x ? 0 : 1.2 + (G.fd ? 0.9 : 0) - (p.far ? 0.5 : 0)));
      if (r.age === 22 || r.age > 22 && !r.job) work(S, r); else if (r.age === 62) { r.job = ['hưu trí', 'retired']; r.gross = 0; }
      if (p.wd && p.k < 3 && r.age < 42 && chance(S, [0.3, 0.16, 0.04][p.k])) p.k++;
      if (p.m && !p.wd && r.age >= p.m) { if (p.x || no || S.q.length > 1) { p.wd = 1; if (p.x) log(S, X('Bạn thấy ảnh cưới của {n} trên mạng. Không ai báo cho bạn.', 'You see {n}\'s wedding photos online. Nobody told you.', { n: short(r.n) }), 'life'); } else SY.enqueue(S, 'pal_cuoi', who(r)); }
      else if (!p.hit && p.w !== 'binh' && r.age >= p.wa && !no && S.q.length < 2) { p.hit = 1; if (p.w === 'giau') p.ri = 1; if (p.w === 'om') p.h = 1; if (p.w === 'xa') p.far = 1; if (p.w === 'kho') p.hd = S.age; if (!p.x) SY.enqueue(S, 'pal_' + p.w, who(r)); }
      if (p.ri && r.gross && !p.up) { p.up = 1; r.gross = Math.round(r.gross * 4 / T) * T; }
      if (p.lo && chance(S, p.hd && S.age - p.hd < 5 ? 0.08 : 0.3)) { S.cash += p.lo; log(S, X('{n} trả lại bạn {v}, kèm một túi cam.', '{n} repays your {v}, along with a bag of oranges.', { n: short(r.n), v: M(p.lo) }), 'money'); p.lo = 0; r.c = clamp(r.c + 4); }
      if (p.h) { const q = p.h > 1 ? 0.06 : 0.13; if (chance(S, 0.3 + (p.h > 1 ? 0.15 : 0))) { p.h = 0; log(S, X('{n} khỏe lại. Cả hội đi ăn cháo mừng, vì bác sĩ chưa cho ăn lẩu.', '{n} is well again. The group celebrates with rice porridge, since hotpot is not allowed yet.', { n: short(r.n) }), 'life'); g.fx({ joy: 4 }); S.d = null; } else if (r.age > 30 && chance(S, q)) SY.relDies(S, r, g); }
    }
  };
  const who = r => ({ id: r.id, n: short(r.n) }); SY.palWho = who;

  /* ---------- meeting, and the fund ---------- */
  SY.palMeetOff = S => away(S) ? ['Không làm được lúc này', 'Not possible right now'] : !SY.palOk(S).length ? ['Không còn ai trong hội', 'Nobody left in the group'] : S.yr.pm ? ['Đã họp năm nay', 'Already met this year'] : SY.actsLeft(S) <= 0 ? ['Hết lượt trong năm', 'No free time left this year'] : S.age >= 18 && spare(S) < SY.PALMEET ? X('Cần {v}', 'Needs {v}', { v: M(SY.PALMEET) }) : null;
  SY.palMeet = function (S) {
    if (!S.grp || SY.palMeetOff(S) || S.q.length) return null; const g = SY.G(S), l = SY.palOk(S); S.yr.pm = 1; S.yr.n = (S.yr.n || 0) + 1; S.grp.last = S.age; S.d = {};
    if (S.age >= 18) g.pay(SY.PALMEET); l.forEach(r => g.bond(r, r.pal.far ? 5 : 9)); g.fx({ joy: 4 + Math.min(3, l.length) }); if (S.bn) S.bn = clamp(S.bn - 6);
    const t = pick(S, [X('Hội gặp nhau đủ {k} người. {n} kể lại chuyện năm lớp 10, phiên bản thứ chín, có thêm một con chó.', 'The group meets, {k} of you. {n} tells the grade 10 story again, version nine, now with a dog in it.', { k: l.length + 1, n: short(pick(S, l).n) }),
      X('Hẹn 7 giờ, 8 giờ rưỡi mới đủ người. Không ai xem điện thoại tới tận lúc tính tiền.', 'You agree on seven and are complete by half past eight. Nobody looks at a phone until the bill comes.'),
      X('{n} đặt bàn, gọi món, rồi ngủ quên trên ghế. Cả hội chụp ảnh làm bằng chứng.', '{n} books the table, orders the food and falls asleep in the chair. The group takes photos as evidence.', { n: short(pick(S, l).n) })]);
    const d = S.d; S.d = null; log(S, t, 'life'); SY.albAdd(S, 'hoi', { w: l.slice(0, 3) }); return { t, d };
  };
  SY.palFund = function (S) {
    const G = S.grp; if (!G || S.age < 18 || away(S) || !G.fd && (spare(S) < SY.PALFUND * 2 || !SY.palOk(S).length)) return null; G.fd = G.fd ? 0 : 1;
    const t = G.fd ? X('Cả hội góp quỹ, mỗi người {v} một tháng. Thủ quỹ là người tính toán giỏi nhất, và hay quên nhất.', 'Everyone pays {v} a month into a shared fund. The treasurer is the best at sums and the worst at remembering.', { v: M(SY.PALFUND / 12) }) : ['Bạn thôi góp quỹ hội.', 'You stop paying into the group fund.'];
    log(S, t, 'life'); return { t };
  };
  /* tìm lại bạn cũ: cho người lớn chưa có hội */
  SY.palFind = function (S) {
    if (S.grp && SY.pals(S).length || away(S) || S.age < 20 || S.yr.pf || S.q.length || SY.actsLeft(S) <= 0) return null; S.yr.pf = 1; S.yr.n = (S.yr.n || 0) + 1;
    if (!chance(S, 0.7)) { const t = ['Bạn tìm được nhóm lớp cũ trên mạng. Tin cuối cùng là lời chúc Tết bốn năm trước.', 'You find the old class chat. The last message is a New Year greeting from four years ago.']; log(S, t, 'life'); return { t }; }
    const l = SY.palStart(S, 3, 42), t = X('Bạn nhắn vào nhóm lớp cũ: "Còn ai không?". {l} trả lời trong vòng một phút.', 'You write in the old class chat: "Anyone still here?" {l} reply within a minute.', { l: SY.palNames(l) }); log(S, t, 'life'); return { t };
  };

  /* ---------- with one friend ---------- */
  const lend = r => Math.round(Math.min(r.pal.ri ? 300 * T : 60 * T, Math.max(10 * T, (r.gross || 8 * T) * (r.pal.ri ? 6 : 3))) / T) * T;
  SY.palActs = function (S, r) {
    if (!r.pal || S.age < 18) return []; const p = r.pal, no = away(S) ? ['Không làm được lúc này', 'Not possible right now'] : null, k = i => no || (S.yr['pl' + r.id + i] ? ['Mỗi năm một lần', 'Once a year'] : null);
    return [
      p.x && { id: 'hoa', l: ['Làm hòa', 'Make peace'], s: X('Giận nhau từ năm bạn {a} tuổi', 'You have not spoken since you were {a}', { a: p.x }), off: k('hoa') },
      !p.x && !p.bo && { id: 'vay', l: ['Hỏi vay tiền', 'Ask for a loan'], s: X('Tới {v}, không lãi. Thân từ 65 mới nên hỏi', 'Up to {v}, no interest. Best from a closeness of 65', { v: M(lend(r)) }), off: k('vay') || (r.c < 55 ? ['Chưa đủ thân để hỏi', 'Not close enough to ask'] : null) },
      p.bo && { id: 'tra', l: ['Trả nợ', 'Pay back what you owe'], s: M(p.bo), off: k('tra') || (spare(S) < p.bo ? ['Không đủ tiền', 'Not enough money'] : null) },
      p.lo && !p.x && { id: 'doi', l: ['Nhắc khoản nợ', 'Mention the money'], s: X('Còn nợ bạn {v}', 'They owe you {v}', { v: M(p.lo) }), off: k('doi') },
      p.lo && { id: 'xoa', l: ['Xóa nợ cho bạn', 'Forget the debt'], s: ['Mất tiền, giữ người', 'Lose the money, keep the friend'], off: no },
      p.h && !p.x && { id: 'giup', l: ['Góp tiền chữa bệnh', 'Help pay for treatment'], s: X('{v}, tăng khả năng khỏi (thông số trò chơi)', '{v}; raises the odds of recovery (game setting)', { v: M(30 * T) }), off: k('giup') || (spare(S) < 30 * T ? ['Không đủ tiền', 'Not enough money'] : null) },
      p.ri && !p.x && { id: 'viec', l: ['Nhờ giới thiệu việc', 'Ask for an introduction'], s: ['Có thể có lời mời tốt hơn', 'May bring a better offer'], off: k('viec') || (!SY.isCorp(S) || S.job.lv > 6 ? ['Khi bạn đang làm ở doanh nghiệp', 'While you work at a company'] : r.c < 60 ? ['Chưa đủ thân để hỏi', 'Not close enough to ask'] : null) }
    ].filter(Boolean);
  };
  SY.doPal = function (S, r, id) {
    const a = SY.palActs(S, r).find(x => x.id === id), g = SY.G(S), p = r.pal, n = short(r.n); if (!a || a.off || S.q.length) return null; S.yr['pl' + r.id + id] = 1; S.d = {}; let t;
    if (id === 'hoa') { const q = clamp(0.35 + (S.age - p.x) * 0.03 + (r.c - 30) / 150, 0.2, 0.9); if (chance(S, q)) { p.x = 0; g.bond(r, 26).fx({ joy: 9 }); t = X('Bạn đứng trước cửa nhà {n}, quên sạch câu đã tập. {n} mở cửa và hỏi: "Ăn cơm chưa?"', 'You stand at {n}\'s door and forget every word you rehearsed. {n} opens it and asks: "Have you eaten?"', { n }); g.ach('lamhoa'); } else { g.fx({ joy: -4 }); g.bond(r, 2); t = X('{n} nghe hết, cảm ơn, và nói hôm nay hơi bận.', '{n} hears you out, thanks you, and says today is a busy day.', { n }); } }
    else if (id === 'vay') { const v = lend(r); if (chance(S, clamp((r.c - 40) / 50, 0.1, 0.95))) { p.bo = v; p.ba = S.age; S.cash += v; S.d.cash = v; g.bond(r, -3); t = X('{n} chuyển {v} và chỉ nhắn một chữ: "Ừ".', '{n} sends {v} with a one-word message: "Sure."', { n, v: M(v) }); } else { g.bond(r, -5).fx({ joy: -3 }); t = X('{n} im lặng một lúc rồi bảo đang kẹt. Câu chuyện sau đó ngắn hơn mọi khi.', '{n} is quiet for a while, then says money is tight. The rest of the talk is shorter than usual.', { n }); } }
    else if (id === 'tra') { const v = p.bo; g.pay(v); p.bo = 0; g.bond(r, 12).fx({ joy: 4, rep: 2 }); t = X('Bạn trả {n} đủ {v}. {n} bảo đã quên rồi. Không ai tin.', 'You repay {n} all {v}. {n} claims to have forgotten it. Nobody believes that.', { n, v: M(v) }); }
    else if (id === 'doi') { if (chance(S, 0.5)) { const v = p.lo; p.lo = 0; S.cash += v; S.d.cash = v; g.bond(r, -4); t = X('{n} trả đủ {v}, và từ đó gọi bạn bằng cả họ lẫn tên.', '{n} pays back all {v}, and from then on uses your full name.', { n, v: M(v) }); } else { g.bond(r, -10); if (r.c < 45 && chance(S, 0.5)) { p.x = S.age; t = X('{n} nói bạn coi tiền hơn bạn bè. Hai người thôi nói chuyện từ tối đó.', '{n} says you value money over friends. You stop speaking that night.', { n }); g.fx({ joy: -7 }); } else t = X('{n} hẹn tháng sau. Bạn không hỏi là tháng nào.', '{n} promises next month. You do not ask which one.', { n }); } }
    else if (id === 'xoa') { const v = p.lo; p.lo = 0; g.bond(r, 14).fx({ joy: 3, rep: 2 }); t = X('Bạn nói với {n}: {v} coi như tiền mừng. {n} quay mặt đi, bảo bụi vào mắt.', 'You tell {n} to call the {v} a gift. {n} looks away and blames the dust.', { n, v: M(v) }); }
    else if (id === 'giup') { g.pay(30 * T); p.h = 2; g.bond(r, 16).fx({ joy: 4, rep: 2 }); t = X('Bạn góp 30 triệu cho {n}. Cả hội lập bảng thay nhau trực ở bệnh viện, và lần này không ai trốn trực nhật.', 'You put in 30m for {n}. The group draws up a hospital rota, and this time nobody skips their turn.', { n }); }
    else { g.bond(r, -2); t = SY.huntCall(S) ? X('{n} gọi đúng một cuộc điện thoại. Hôm sau có người hẹn gặp bạn.', '{n} makes one phone call. The next day someone asks to meet you.', { n }) : X('{n} hỏi khắp nơi nhưng năm nay chưa có chỗ nào hợp.', '{n} asks around, but nothing suits you this year.', { n }); }
    const d = S.d; S.d = null; log(S, t, 'life'); return { t, d };
  };
  SY.addAct({ id: 'hoiban', cat: 'soc', a: [13, 110], pan: 'pals', free: 1, if: S => !S.jail && (!!S.grp || S.age >= 20), l: S => S.grp && SY.pals(S).length ? SY.GRPN[S.grp.nm] : ['Hội bạn học', 'Your school friends'], s: S => S.grp && SY.pals(S).length ? X('{n} người bạn thân từ thời đi học', '{n} close friends from your school days', { n: SY.pals(S).length }) : ['Tìm lại bạn cũ', 'Look up old classmates'], f: () => null });
})(globalThis.SY = globalThis.SY || {});
