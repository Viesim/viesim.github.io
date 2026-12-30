/* Sơ Yếu Lý Lịch: two careers that live on an audience, singer and TikToker. On the side or full time. Pure logic.
   S.star = { sing, tik, ft: '' | 'sing' | 'tik', burn, sc, rev, cost, sum, last, ag, team, bad }. Fees per show and per booking are sourced ranges;
   followers, odds, skill, other income and costs are game settings. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, ri, rn, pick, num } = SY, T = 1e6;
  const MIN = 15, MAX = 75;
  SY.STARK = { sing: ['Ca sĩ', 'Singer'], tik: ['TikToker', 'TikToker'] };
  /* hạng ca sĩ: [người nghe từ, tên hạng, cát sê một đêm thấp, cao, số đêm một năm]. Khung cát sê lấy theo báo chí 2024; ngưỡng người nghe và số đêm là thông số trò chơi */
  const TIER = [
    [0, ['Hát phòng trà', 'Lounge singer'], 0.6 * T, 1.5 * T, [20, 50]],
    [3e4, ['Ca sĩ hạng D', 'D-list singer'], 5 * T, 10 * T, [15, 35]],
    [25e4, ['Ca sĩ hạng C', 'C-list singer'], 30 * T, 100 * T, [12, 30]],
    [1e6, ['Ca sĩ hạng B', 'B-list singer'], 100 * T, 250 * T, [10, 25]],
    [3e6, ['Ca sĩ hạng A', 'A-list singer'], 250 * T, 700 * T, [8, 20]],
    [7e6, ['Ngôi sao hạng S', 'S-list star'], 700 * T, 2000 * T, [6, 14]]
  ];
  SY.SINGT = TIER;
  /* hạng nhà sáng tạo: [người theo dõi từ, tên, giá một bài quảng cáo thấp, cao] */
  const KOL = [
    [0, ['Kênh mới lập', 'New channel'], 0, 0],
    [1e3, ['Người bán hàng qua video', 'Small seller'], 0, 0],
    [1e4, ['KOC', 'KOC'], 2 * T, 3 * T],
    [1e5, ['KOC tầm trung', 'Mid-size KOC'], 5 * T, 10 * T],
    [1e6, ['KOL', 'KOL'], 30 * T, 40 * T]
  ];
  SY.KOLT = KOL;
  const lvl = (tb, f) => { let i = 0; while (i + 1 < tb.length && f >= tb[i + 1][0]) i++; return i; };
  SY.starLv = (S, w) => lvl(w === 'sing' ? TIER : KOL, S.star && S.star[w] ? S.star[w].f : 0);
  SY.starTier = (S, w) => (w === 'sing' ? TIER : KOL)[SY.starLv(S, w)][1];
  SY.fans = n => n >= 1e6 ? X('{n} triệu', '{n}m', { n: num(Math.round(n / 1e5) / 10) }) : n >= 1e4 ? X('{n} nghìn', '{n}k', { n: String(Math.round(n / 1e3)) }) : [String(Math.round(n / 10) * 10), String(Math.round(n / 10) * 10)];
  SY.starFt = S => !!S.star && !!S.star.ft && !S.job && !S.mil && !S.abroad && !S.jail ? S.star.ft : '';
  SY.TLT = w => w === 'sing' ? [['Giọng thường', 'Plain voice'], ['Giọng ổn', 'Decent voice'], ['Giọng hay', 'Fine voice'], ['Giọng hiếm có', 'Rare voice']] : [['Hơi nhạt', 'A bit flat'], ['Có duyên', 'Likeable'], ['Rất có duyên', 'Very likeable'], ['Sinh ra trước ống kính', 'Born for the camera']];
  SY.starTal = s => s.tl < -0.5 ? 0 : s.tl < 0.6 ? 1 : s.tl < 1.5 ? 2 : 3;

  /* ai không theo được */
  SY.starOff = function (S) {
    if (S.age < MIN) return ['Từ 15 tuổi mới bắt đầu được (thông số trò chơi)', 'Open from age 15 (game setting)'];
    if (S.age > MAX) return ['Đã đến lúc nghỉ ngơi', 'Time to rest'];
    if (S.jail || S.mil || SY.wayOut(S) || (S.sin && S.sin.run !== undefined)) return ['Không làm được lúc này', 'Not possible right now'];
    if (S.abroad && !S.abroad.st) return ['Hợp đồng lao động ở nước ngoài không cho làm nghề khác', 'Your contract abroad does not allow other work'];
    if (SY.isCadet(S) || (S.job && ['civil', 'army', 'police'].includes(S.job.k))) return ['Công chức, sĩ quan và học viên quân đội, công an không theo nghề này được (thông số trò chơi)', 'Not open to civil servants, officers and cadets (game setting)'];
    return null;
  };
  const cap = S => S.star && S.star.ft ? 4 : 2;
  SY.starCap = cap;
  SY.starLeft = S => Math.max(0, cap(S) - (S.yr.st || 0));
  const box = S => S.star = S.star || { ft: '', burn: 0, sc: 0, rev: 0, cost: 0, sum: 0, bad: 0, did: {} };

  SY.starStart = function (S, w) {
    if (SY.starOff(S) || !SY.STARK[w] || (S.star && S.star[w]) || S.q.length) return null;
    const s = box(S), tl = clamp(rn(S), -2, 2);
    s[w] = { a: S.age, f: Math.round(ri(S, 40, 300) * (1 + SY.fameOf(S) / 5)), sk: clamp(24 + tl * 8 + (w === 'sing' ? (S.st.iq - 50) / 12 : (S.st.joy - 50) / 8), 5, 60), tl, cp: Math.round(3e4 * Math.exp(tl * 1.05 + rn(S) * 0.95)), y: 0, top: 0 };
    const t = w === 'sing' ? pick(S, [['Bạn đăng bản hát lại đầu tiên. Bình luận đầu tiên là của mẹ: "Con ăn cơm chưa?"', 'You post your first cover. The first comment is from your mother: "Have you eaten?"'], ['Bạn thu bài đầu tiên trong tủ quần áo cho cách âm. Giọng khá ổn, chỉ hơi có mùi long não.', 'You record your first song inside the wardrobe for the sound. It comes out well, with a hint of mothballs.']])
      : pick(S, [['Bạn đăng video đầu tiên: 212 lượt xem, trong đó 40 lượt là của bạn.', 'You post your first video: 212 views, 40 of them yours.'], ['Bạn quay video đầu tiên 17 lần. Bản được đăng là bản số 1.', 'You film your first video seventeen times. You post take one.']]);
    log(S, t, 'work'); return { t };
  };

  /* ---------- growth and money ---------- */
  const mul = s => s.ag ? 1.35 : 1;
  /* mỗi người có một mức trần riêng do năng khiếu và may mắn; bài nổi, tay nghề và công ty quản lý nâng trần lên. Phần lớn kênh dừng ở vài chục nghìn người */
  const room = (s, a) => a.cp * (0.4 + a.sk / 70) * (s.ag ? 1.25 : 1);
  SY.starGrow = function (S, w, q, vp) {
    const s = S.star, a = s[w]; if (!a) return 0;
    const k = (0.35 + a.sk / 80) * (1 + a.tl * 0.15) * (1 - s.burn / 160) * (1 - s.sc / 130) * mul(s) * SY.starLook(S, w) * (s.team && w === 'tik' ? 1.2 : 1);
    const hit = chance(S, (vp || 0) * (0.4 + a.sk / 90)), v = Math.round(q * k * (500 + a.f * 0.2) * Math.max(0.05, 1 - a.f / room(s, a)) * (0.6 + rnd(S) * 0.8) * (hit ? 3 + rnd(S) * 4 : 1) + (hit ? a.cp * k * (0.1 + rnd(S) * 0.4) : 0));
    if (hit) a.cp = Math.round(a.cp * 1.2);
    a.f += v; a.top = Math.max(a.top, a.f); a.sk = clamp(a.sk + 1.2); a.hit = hit ? S.age : a.hit; return hit ? -v : v;
  };
  /* tiền về túi ngay; phần của công ty quản lý trừ trước; thuế tính cuối năm */
  /* paid: chi phí đã trả từ trước, chỉ dùng để tính phần chia trên tiền lãi */
  SY.starEarn = function (S, v, cost, paid) {
    const s = S.star; v = Math.round(v); cost = Math.round(cost || 0);
    const cut = s.ag ? Math.round((v - cost > 0 ? v - cost : 0) * s.ag.cut) : 0;
    if (paid) cost = 0;
    s.rev += v; s.cost += cost + cut; S.cash += v - cost - cut; if (S.d) S.d.cash = (S.d.cash || 0) + v - cost - cut;
    return v - cost - cut;
  };
  SY.starSpend = (S, g, v) => { S.star.cost += v; g.pay(v); };
  const ft = S => S.star.ft ? 1.6 : 1;
  /* ước tính thu nhập một năm từ quà tặng và bán hàng theo số người theo dõi */
  SY.tikLive = S => 36 * T * Math.pow(S.star.tik.f / 1e5, 0.6) * (0.5 + S.star.tik.sk / 100) * ft(S);
  SY.tikSell = S => 90 * T * Math.pow(S.star.tik.f / 1e5, 0.7) * (0.5 + S.star.tik.sk / 100) * ft(S);
  const showN = S => { const t = TIER[SY.starLv(S, 'sing')]; return t[4].map(n => Math.round(n * (S.star.ft === 'sing' ? 1 : 0.5) * (1 - S.star.sc / 140))); };
  const fee = (S, x) => { const t = TIER[SY.starLv(S, 'sing')]; return t[2] + (t[3] - t[2]) * clamp(S.star.sing.sk / 110 + (x || 0), 0.05, 1); };
  SY.starFee = fee;
  /* chi phí ban nhạc, ê kíp, đi lại: ước tính 35% cát sê từ hạng C */
  const crew = S => SY.starLv(S, 'sing') >= 2 ? 0.35 : 0.1;

  /* ---------- the moves ---------- */
  const LIVE = 3.5e9, up = v => v < 0 ? -v : v, hot = v => v < 0;
  const F = SY.fans, need = (S, w, n) => S.star[w].f < n ? X('Cần ít nhất {n} người theo dõi', 'Needs at least {n} followers', { n: F(n) }) : null;
  const est = v => X('Khoảng {v} (ước tính)', 'About {v} (estimate)', { v: M(v) });
  const contP = S => clamp(0.1 + (S.star.sing.sk - 35) / 110 + S.star.sing.tl * 0.05, 0.03, 0.8);
  const MV = [
    { id: 'tap', w: 'sing', l: ['Học thanh nhạc', 'Take singing lessons'], s: ['Giọng lên tay rõ, học phí là ước tính', 'Clearly better singing; the fee is an estimate'], cost: () => 12 * T, f: (S, g) => { S.star.sing.sk = clamp(S.star.sing.sk + 9 * (1 - S.star.sing.sk / 105)); g.fx({ joy: 1 }); return ['Thầy bắt bạn thở bụng suốt ba tháng. Hàng xóm giờ thuộc luôn bài luyện thanh.', 'Your teacher has you breathing from the belly for three months. The neighbours know the scales by heart.']; } },
    { id: 'phongtra', w: 'sing', l: ['Hát phòng trà, quán cà phê', 'Sing in lounges and cafes'], s: S => X('{a} đến {b} đêm, mỗi đêm {c} đến {d}, quán thường giữ một nửa', '{a} to {b} nights at {c} to {d} each; the venue often keeps half', { a: 20, b: 50, c: M(TIER[0][2]), d: M(TIER[0][3]) }), f: (S, g) => {
      const n = Math.round(ri(S, 20, 50) * (S.star.ft ? 1.5 : 1)), v = SY.starEarn(S, n * (TIER[0][2] + rnd(S) * (TIER[0][3] - TIER[0][2])) * 0.5), u = up(SY.starGrow(S, 'sing', 1, 0.02)); g.fx({ hp: -1 });
      return X('Bạn hát {n} đêm, được {v} và thêm {f} người nghe. Bàn số 4 lần nào cũng yêu cầu một bài, và lần nào cũng nói chuyện suốt bài đó.', 'You sing {n} nights for {v} and win {f} more listeners. Table four requests the same song every time and talks all the way through it.', { n, v: M(v), f: F(u) }); } },
    { id: 'thi', w: 'sing', l: ['Thi cuộc thi hát trên truyền hình', 'Enter a TV singing contest'], if: S => (S.star.cn || 0) < 3 && S.age <= 40, s: S => X('Khả năng vào sâu khoảng {p} (thông số trò chơi). Tối đa ba lần trong đời', 'About {p} to go far (game setting). Three tries in a lifetime', { p: Math.round(contP(S) * 100) + '%' }), f: (S, g) => {
      const a = S.star.sing; S.star.cn = (S.star.cn || 0) + 1;
      if (!chance(S, contP(S))) { a.f += ri(S, 2, 9) * 100; g.fx({ joy: -4 }); return pick(S, [['Bạn dừng ở vòng giấu mặt. Giám khảo khen "có màu riêng", nghĩa là không.', 'You go out in the blind round. The judges say you have "a colour of your own", which means no.'], ['Bạn bị loại, nhưng đoạn bạn khóc được phát lại bốn lần.', 'You are eliminated, but the clip of you crying airs four times.']]); }
      const win = chance(S, 0.22 + a.tl * 0.05), n = win ? ri(S, 250, 600) * 1e3 : ri(S, 50, 180) * 1e3; a.f += n; a.cp = Math.max(a.cp * 1.4, a.f * (win ? 0.8 : 0.5)); a.top = Math.max(a.top, a.f); a.sk = clamp(a.sk + 5); g.fx({ joy: win ? 14 : 8, rep: win ? 6 : 3 }); if (win) { S.star.win = S.age; }
      return X(win ? 'Bạn đăng quang. Pháo giấy bay vào miệng đúng nốt cao nhất. Thêm {f} người theo dõi.' : 'Bạn vào tới chung kết và được cả nước nhớ mặt, vài người nhớ tên. Thêm {f} người theo dõi.', win ? 'You win. Confetti flies into your mouth on the highest note. {f} new followers.' : 'You reach the final. The whole country knows your face, and some of it knows your name. {f} new followers.', { f: F(n) }); } },
    { id: 'single', w: 'sing', l: ['Ra một ca khúc mới', 'Release a single'], cost: () => 60 * T, s: ['Thuê nhạc sĩ, phòng thu, phát hành (chi phí ước tính). Có thể thành hit', 'Songwriter, studio, release (estimated cost). It might become a hit'], f: (S, g) => {
      const v = SY.starGrow(S, 'sing', 2.2, 0.12); S.star.songs = (S.star.songs || 0) + 1; if (hot(v)) { g.fx({ joy: 10, rep: 3 }); const m = SY.starEarn(S, 40 * T + S.star.sing.f * 90, 60 * T, 1); return X('Bài hát thành hit. Quán trà sữa nào cũng mở, kể cả lúc bạn đang trốn trong đó. Thêm {f} người theo dõi, tiền nhạc số {m}.', 'The song is a hit. Every bubble tea shop plays it, including the one you are hiding in. {f} new followers and {m} in streaming money.', { f: F(-v), m: M(m) }); }
      return X('Ca khúc ra mắt, thêm {f} người theo dõi. Thuật toán nghe hết 8 giây đầu rồi đi mất.', 'The song is out and brings {f} new followers. The algorithm listens to eight seconds and leaves.', { f: F(v) }); } },
    { id: 'mv', w: 'sing', l: ['Quay MV đầu tư lớn', 'Shoot a big music video'], cost: () => 400 * T, if: S => S.star.sing.f >= 2e4, s: ['Chi phí ước tính. Dễ bùng nổ hơn một ca khúc thường, hỏng thì đau ví', 'Estimated cost. More likely to explode than a plain single, and painful if it does not'], f: (S, g) => {
      const v = SY.starGrow(S, 'sing', 4.5, 0.24); if (hot(v)) { g.fx({ joy: 12, rep: 4 }); const m = SY.starEarn(S, 150 * T + S.star.sing.f * 160, 400 * T, 1); return X('MV lên thịnh hành. Người ta bắt chước cả đoạn bạn trượt chân. Thêm {f} người theo dõi, thu về {m}.', 'The video trends. People even copy the part where you slip. {f} new followers and {m} in income.', { f: F(-v), m: M(m) }); }
      g.fx({ joy: -3 }); return X('MV đẹp, có cả ngựa và mưa nhân tạo. Thêm {f} người theo dõi. Con ngựa được khen nhiều nhất.', 'A handsome video, with a horse and artificial rain. {f} new followers. The horse gets the best reviews.', { f: F(v) }); } },
    { id: 'show', w: 'sing', l: ['Nhận show cả năm', 'Take bookings all year'], off: S => need(S, 'sing', 3e4), s: S => { const t = TIER[Math.max(1, SY.starLv(S, 'sing'))], n = showN(S); return X('Cát sê một đêm hạng của bạn: {a} đến {b}. Khoảng {c} đến {d} đêm', 'Fee per night at your tier: {a} to {b}. About {c} to {d} nights', { a: M(t[2]), b: M(t[3]), c: n[0], d: n[1] }); }, f: (S, g) => {
      const r = showN(S), n = ri(S, r[0], r[1]), v = n * fee(S, (rnd(S) - 0.5) * 0.3), m = SY.starEarn(S, v, v * crew(S)); S.star.burn = clamp(S.star.burn + 10); SY.starGrow(S, 'sing', 0.8, 0.03); g.fx({ hp: -2, joy: 1 });
      return X('Bạn diễn {n} đêm, còn lại {m} sau tiền ê kíp. Có đêm bạn chào nhầm tên tỉnh, khán giả hát chữa giúp.', 'You play {n} nights and keep {m} after paying the crew. One night you greet the wrong province and the crowd sings to cover for you.', { n, m: M(m) }); } },
    { id: 'dem', w: 'sing', l: ['Làm liveshow riêng', 'Put on your own concert'], cost: () => LIVE, off: S => need(S, 'sing', 5e5), s: ['Khoảng 3 đến 5 tỷ cho 600 đến 1.000 ghế. Bán không hết vé thì lỗ thật', 'About 3 to 5bn for 600 to 1,000 seats. Unsold tickets mean a real loss'], f: (S, g) => {
      const a = S.star.sing, k = clamp(0.35 + Math.log10(a.f / 5e5) * 0.75 + a.sk / 250 + rn(S) * 0.22 - S.star.sc / 160, 0.1, 1.9), v = SY.starEarn(S, LIVE * k, LIVE, 1), full = k >= 1; g.fx({ joy: full ? 14 : -10, rep: full ? 5 : 0 }); if (full) { g.ach('liveshow'); SY.starGrow(S, 'sing', 2, 0.1); }
      return X(full ? 'Liveshow kín chỗ, thu về {v}. Người nhà bạn ngồi hàng đầu và vỗ tay sai nhịp suốt hai tiếng.' : 'Vé bán chậm, bạn chỉ thu về {v} trên 3,5 tỷ bỏ ra. Ba hàng cuối là họ hàng.', full ? 'The concert sells out and brings in {v}. Your family sits in the front row and claps off the beat for two hours.' : 'Tickets sell slowly. You get back {v} of the 3.5bn you put in. The last three rows are relatives.', { v: M(v) }); } },
    { id: 'dang', w: 'tik', l: ['Đăng video đều đặn', 'Post regularly'], s: ['Miễn phí. Khoảng một phần mười năm có video bùng nổ', 'Free. A video takes off about one year in ten'], f: (S, g) => {
      const v = SY.starGrow(S, 'tik', 1.6, 0.11); S.star.burn = clamp(S.star.burn + 6); if (hot(v)) { g.fx({ joy: 9, rep: 1 }); return pick(S, [X('Video con mèo nhà bạn chê cá đạt 9 triệu lượt xem. Thêm {f} người theo dõi, phần lớn hỏi thăm con mèo.', 'A video of your cat refusing fish gets 9 million views. {f} new followers, most of them asking after the cat.', { f: F(-v) }), X('Bạn làm rơi mâm cơm lúc đang quay, và cả nước cười cùng. Thêm {f} người theo dõi.', 'You drop the dinner tray while filming and the whole country laughs along. {f} new followers.', { f: F(-v) })]); }
      return X('Bạn đăng 150 video trong năm, thêm {f} người theo dõi. Video tâm huyết nhất có 300 lượt xem.', 'You post 150 videos in the year and gain {f} followers. The one you cared about most has 300 views.', { f: F(v) }); } },
    { id: 'chat', w: 'tik', l: ['Làm loạt video đầu tư', 'Make a quality series'], cost: () => 40 * T, s: ['Máy quay, dựng phim (chi phí ước tính). Tay nghề và người xem tăng rõ hơn', 'Camera and editing (estimated cost). Skill and audience grow faster'], f: (S, g) => {
      const v = SY.starGrow(S, 'tik', 3.2, 0.16); S.star.tik.sk = clamp(S.star.tik.sk + 6 * (1 - S.star.tik.sk / 105)); S.star.burn = clamp(S.star.burn + 5); g.fx({ iq: 0.4 }); if (hot(v)) { g.fx({ joy: 9, rep: 3 }); }
      return X(hot(v) ? 'Loạt video về nghề thủ công quê bạn được chia sẻ khắp nơi. Các cụ thợ giờ có người xin chữ ký. Thêm {f} người theo dõi.' : 'Loạt video chỉn chu, ít người xem nhưng xem hết. Thêm {f} người theo dõi.', hot(v) ? 'Your series on the craftspeople back home is shared everywhere. The old masters are now asked for autographs. {f} new followers.' : 'A careful series: not many viewers, but they stay to the end. {f} new followers.', { f: F(up(v)) }); } },
    { id: 'live', w: 'tik', l: ['Livestream nhận quà', 'Livestream for gifts'], off: S => need(S, 'tik', 1e3), s: S => est(SY.tikLive(S)), f: (S, g) => {
      const v = SY.starEarn(S, SY.tikLive(S) * (0.6 + rnd(S) * 0.8)); S.star.burn = clamp(S.star.burn + 14); SY.starGrow(S, 'tik', 0.6, 0.03); g.fx({ hp: -2, joy: -1 });
      return X('Bạn ngồi trước đèn mỗi tối, đọc tên từng người tặng hoa hồng. Cả năm được {v}. Có người tên "Bố của bạn" tặng đều nhất.', 'You sit under the ring light every night reading out names. The year brings {v}. The steadiest donor is called "Your dad".', { v: M(v) }); } },
    { id: 'ban', w: 'tik', l: ['Gắn giỏ hàng, bán hàng', 'Sell through your videos'], off: S => need(S, 'tik', 1e3), s: S => X('Cần khoảng 1.000 người theo dõi. Hoa hồng khoảng {v} một năm (ước tính)', 'Needs about 1,000 followers. About {v} a year in commission (estimate)', { v: M(SY.tikSell(S)) }), f: (S, g) => {
      const v = SY.starEarn(S, SY.tikSell(S) * (0.55 + rnd(S) * 0.9)); S.star.burn = clamp(S.star.burn + 11); S.star.tik.f = Math.round(S.star.tik.f * 0.985); g.fx({ hp: -1 });
      return X('Hoa hồng cả năm {v}. Nhà bạn có 14 cây lau nhà mẫu và chưa cây nào lau sạch.', 'Commission for the year: {v}. You own fourteen sample mops and none of them cleans.', { v: M(v) }); } },
    { id: 'nhan', w: '*', l: ['Nhận quảng cáo cho nhãn hàng', 'Take a brand deal'], off: S => S.star.tik && S.star.tik.f >= 1e4 || S.star.sing && S.star.sing.f >= 3e4 ? null : ['Cần 10 nghìn người theo dõi trên TikTok, hoặc 30 nghìn người nghe', 'Needs 10k followers on TikTok, or 30k listeners'], s: S => X('Giá mỗi bài {a} đến {b}. Hãy xem kỹ món hàng trước khi nhận', '{a} to {b} per post. Look hard at the product before you say yes', { a: M(SY.postFee(S)[0]), b: M(SY.postFee(S)[1]) }), f: S => { SY.enqueue(S, 'st_quangcao'); return null; } },
    { id: 'chung', w: '*', l: ['Hợp tác với người nổi tiếng hơn', 'Team up with someone bigger'], s: ['Xin ké khán giả của nhau. Có khi bị từ chối', 'Borrow each other\'s audience. You may be turned down'], f: (S, g) => {
      const w = S.star.sing && (!S.star.tik || S.star.sing.f > S.star.tik.f) ? 'sing' : 'tik'; if (!chance(S, clamp(0.45 + (S.st.rep - 50) / 120 - S.star.sc / 120, 0.1, 0.85))) { g.fx({ joy: -2 }); return ['Họ trả lời "để em xem lịch" từ tháng Ba. Giờ là tháng Mười hai.', 'They answered "let me check my schedule" in March. It is now December.']; }
      const v = up(SY.starGrow(S, w, 2.6, 0.08)); g.fx({ joy: 3 }); return X('Hai bên quay chung một ngày, thêm {f} người theo dõi. Bạn đứng hơi sát mép khung hình.', 'You film together for a day and gain {f} followers. You are standing rather close to the edge of the frame.', { f: F(v) }); } },
    { id: 'mua', w: '*', x: 1, l: ['Mua người theo dõi ảo', 'Buy fake followers'], cost: () => 15 * T, s: ['Con số đẹp ngay. Bị phát hiện thì mất nhiều hơn', 'A handsome number at once. You lose far more if it comes out'], f: (S, g) => {
      const w = S.star.tik ? 'tik' : 'sing', a = S.star[w], n = Math.round(4e3 + a.f * 0.25);
      if (chance(S, 0.6)) { a.f = Math.round(a.f * 0.7); S.star.sc = clamp(S.star.sc + 22); g.fx({ rep: -9, joy: -8 }); return ['Nền tảng quét tài khoản ảo và bóp tương tác. Một bài phân tích chỉ ra 80% người theo dõi bạn sống ở một nhà kho. Bạn mất 30% khán giả thật.', 'The platform sweeps out fake accounts and throttles your reach. Someone shows that 80% of your followers live in one warehouse. You lose 30% of your real audience.']; }
      a.f += n; a.sk = clamp(a.sk - 2); g.fx({ joy: 1, rep: -2 }); return X('Thêm {f} người theo dõi, không ai thả tim. Nhãn hàng bắt đầu hỏi vì sao.', '{f} more followers and not one of them leaves a heart. Brands start to ask why.', { f: F(n) }); } },
    { id: 'nghi', w: '*', free: 1, l: ['Tắt điện thoại, nghỉ một thời gian', 'Switch off and rest'], if: S => S.star.burn >= 20, s: ['Không tốn lượt. Bớt kiệt sức, mất chút khán giả', 'No move used. Less burnout, a slightly smaller audience'], f: (S, g) => { S.star.burn = clamp(S.star.burn - 35); for (const w of ['sing', 'tik']) if (S.star[w]) S.star[w].f = Math.round(S.star[w].f * 0.95); g.fx({ joy: 6, hp: 2 }); return ['Bạn về quê hai tuần, không quay gì cả. Bà nội hỏi "thế cháu làm nghề gì?" lần thứ chín.', 'You go home for two weeks and film nothing. Grandma asks what it is you do for the ninth time.']; } },
    { id: 'kyhd', w: '*', free: 1, l: ['Ký với công ty quản lý', 'Sign with a management company'], if: S => !S.star.ag, off: S => Math.max(S.star.tik ? S.star.tik.f : 0, S.star.sing ? S.star.sing.f : 0) < 2e4 ? ['Cần ít nhất 20 nghìn người theo dõi', 'Needs at least 20k followers'] : null, s: ['Khán giả tăng nhanh hơn 35%, công ty giữ 35% tiền lãi trong 5 năm (thông số trò chơi)', 'The audience grows 35% faster and the company keeps 35% of the profit for 5 years (game setting)'], f: S => { SY.enqueue(S, 'st_hopdong'); return null; } },
    { id: 'doi', w: 'tik', free: 1, l: S => S.star.team ? ['Cho ê kíp nghỉ', 'Let the team go'] : ['Thuê ê kíp ba người', 'Hire a team of three'], off: S => S.star.team ? null : need(S, 'tik', 5e4), s: S => S.star.team ? ['Bớt 300 triệu một năm (ước tính)', 'Saves 300m a year (estimate)'] : ['300 triệu một năm (ước tính). Khán giả tăng nhanh hơn, bạn đỡ kiệt sức', '300m a year (estimate). Faster growth and less burnout'], f: S => { S.star.team = S.star.team ? 0 : 1; return S.star.team ? ['Bạn có người quay, người dựng và một người chuyên nói "thêm lần nữa".', 'You now have a camera operator, an editor and someone whose job is to say "once more".'] : ['Bạn trả lương tháng cuối và lại tự cầm điện thoại.', 'You pay the last month and hold your own phone again.']; } }
  ];
  /* giá một bài quảng cáo: theo số người theo dõi TikTok; ca sĩ quy đổi theo số người nghe */
  SY.postFee = S => { const f = Math.max(S.star.tik ? S.star.tik.f : 0, S.star.sing ? S.star.sing.f : 0), t = KOL[Math.max(2, lvl(KOL, f))]; return [t[2], t[3]]; };
  const v1 = (f, S) => typeof f === 'function' ? f(S) : f;
  SY.starActs = function (S, w) {
    if (!S.star || !S.star[w]) return [];
    const no = SY.starOff(S);
    return MV.filter(a => (a.w === w || a.w === '*') && (!a.if || a.if(S))).map(a => { const c = a.cost ? a.cost(S) : 0; return { id: a.id, l: v1(a.l, S), s: v1(a.s, S), cost: c, free: !!a.free, x: a.x, off: no || (S.yr['s_' + a.id] ? ['Đã làm năm nay', 'Done this year'] : null) || (a.off && a.off(S)) || (!a.free && SY.starLeft(S) < 1 ? ['Hết lượt trong năm', 'No moves left this year'] : null) || (c && S.cash + S.inv.dep < c ? ['Không đủ tiền', 'Not enough money'] : null) }; });
  };
  SY.doStar = function (S, w, id) {
    const v = SY.starActs(S, w).find(a => a.id === id), a = MV.find(x => x.id === id); if (!v || v.off || S.q.length) return null;
    const g = SY.G(S), s = S.star; S.yr['s_' + id] = 1; if (!a.free) S.yr.st = (S.yr.st || 0) + 1; s.did[w] = 1; S.d = {};
    if (v.cost) SY.starSpend(S, g, v.cost);
    const t = a.f(S, g), d = S.d; S.d = null; if (t) log(S, t, 'work'); milestones(S, g); return { t, d };
  };

  /* ---------- full time ---------- */
  SY.starFull = function (S, w) {
    if (!S.star || !S.star[w] || S.star.ft === w || SY.starOff(S) || S.q.length || S.age < 18 || !SY.canWork(S)) return null;
    if (S.star.ft) SY.starPart(S, 1);
    if (S.job) SY.leaveJob(S, 'quit');
    if (S.sp && !S.sp.end && S.sp.ft) SY.spStop(S, 1); if (S.sp && S.sp.co) SY.spCoachEnd(S, 1); if (S.farm && S.farm.ft) SY.farmPart(S, 1);
    S.star.ft = w; S.hist.push({ k: 'star', w, a: S.age, z: null }); S.star.h = S.hist.length - 1;
    const t = w === 'sing' ? ['Bạn nói với cả nhà rằng từ nay đi hát là nghề chính. Bữa cơm im lặng, chỉ có tiếng quạt.', 'You tell your family that singing is now your job. Dinner is silent except for the fan.'] : ['Bạn ghi vào mục nghề nghiệp: TikToker. Nhân viên ngân hàng gõ lại thành "tự do".', 'Under occupation you write: TikToker. The bank clerk types "freelance".'];
    log(S, t, 'work'); return { t };
  };
  SY.starPart = function (S, quiet) {
    const s = S.star; if (!s || !s.ft) return null; const h = S.hist[s.h]; if (h && h.k === 'star' && h.z === null) h.z = S.age; s.ft = '';
    const t = ['Bạn thôi làm toàn thời gian, giờ chỉ còn là việc làm thêm buổi tối.', 'You stop doing it full time. From now on it is an evening job.']; if (!quiet) log(S, t, 'work'); return { t };
  };
  function milestones(S, g) {
    const s = S.star, m = Math.max(s.sing ? s.sing.f : 0, s.tik ? s.tik.f : 0);
    if (s.tik && s.tik.f >= 1e6 && !S.ach.includes('trieufollow')) { g.ach('trieufollow'); S.d = null; log(S, ['Kênh của bạn cán mốc một triệu người theo dõi. Bạn mua một cái bánh, quay lại lúc cắt bánh, rồi ăn một mình.', 'Your channel passes a million followers. You buy a cake, film yourself cutting it, and eat it alone.'], 'work'); }
    if (s.sing && s.sing.f >= 3e6 && !S.ach.includes('casi')) { g.ach('casi'); S.d = null; log(S, ['Báo gọi bạn là ca sĩ hạng A. Bà bán phở vẫn gọi bạn là "thằng bé" hoặc "con bé" hồi trước.', 'The papers call you an A-list singer. The phở lady still calls you the kid from down the road.'], 'work'); }
    return m;
  }

  /* ---------- one year ---------- */
  SY.starYear = function (S) {
    const s = S.star; if (!s) return; const g = SY.G(S), w0 = s.ft;
    if (s.ft && (S.job || S.mil || S.abroad || S.jail || SY.starOff(S))) SY.starPart(S, 1);
    if (s.team && s.tik) { const c = 300 * T; if (S.cash + S.inv.dep >= c && !SY.starOff(S)) SY.starSpend(S, g, c); else s.team = 0; }
    const net0 = s.rev - s.cost, tx = SY.hkdTax(s.rev, net0, { vat: 0.05, pit: 0.02 }).total;
    if (tx) S.cash -= tx;
    if (s.rev || s.cost) {
      S.tot.gross += s.rev; S.tot.tax += tx; s.sum += net0 - tx; s.last = { a: S.age, rev: s.rev, net: net0 - tx, tax: tx };
      log(S, tx ? X('Thu nhập từ khán giả năm qua: doanh thu {r}, còn lại {n} sau chi phí và {t} tiền thuế.', 'Audience income for the year: {r} in revenue, {n} left after costs and {t} in tax.', { r: M(s.rev), n: M(net0 - tx), t: M(tx) }) : X('Thu nhập từ khán giả năm qua: doanh thu {r}, sau chi phí {n}.', 'Audience income for the year: {r} in revenue, {n} after costs.', { r: M(s.rev), n: M(net0) }), 'work');
    }
    for (const w of ['sing', 'tik']) if (s[w]) { const a = s[w]; if (S.age > 38) a.cp *= 0.975; a.f = Math.max(10, Math.round(a.f * (s.did[w] ? a.f > room(s, a) ? 0.86 : 0.94 : 0.78) * (1 - s.sc / 400))); if (s.did[w]) a.y++; else a.sk = clamp(a.sk - 1.5); }
    if (s.burn > 60) { g.fx({ hp: -2, joy: -5 }); } if (w0) g.fx({ joy: s.burn > 45 ? -1 : 2 });
    s.burn = clamp(s.burn - (s.team ? 16 : 9)); s.sc = clamp(s.sc * 0.62 - 1); s.rev = 0; s.cost = 0; s.did = {};
    if (s.ag && --s.ag.y <= 0) { s.ag = null; log(S, ['Hết hợp đồng với công ty quản lý. Hai bên bắt tay, và cùng giữ mật khẩu kênh.', 'Your contract with the management company ends. You shake hands, and both of you keep the channel password.'], 'work'); }
    S.d = null;
  };
})(globalThis.SY = globalThis.SY || {});
