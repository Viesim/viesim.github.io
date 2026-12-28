/* Sơ Yếu Lý Lịch: ways to meet somebody. Dating app, matchmaking relatives, friends, a hobby class, a speed dating night. Pure logic.
   S.fl.dt = { a: tuổi lúc quẹt, k: 'app' | 'ev', plus, ed, left, l: [hồ sơ] }. Hồ sơ: { n, sex, age, lvl, job, gross, be nhan sắc, cp hợp nhau, v đã xác minh, sr tìm gì, ab lời tự giới thiệu, cl dấu hiệu, x ẩn: 'scam' | 'wed' | 'pic' | 0, st }
   Mọi giá tiền, tỷ lệ và tỷ lệ hồ sơ giả là ước tính, thông số trò chơi. Ứng dụng trong trò chơi không có tên và không phải ứng dụng có thật. */
(function (SY) {
  'use strict';
  const { clamp, chance, pick, ri, rn, X, M, log, short } = SY, low = t => SY.low(t);
  const PLUS = 600e3, TICKET = 500e3, CLASS = 3e6, GIFT = 1e6;
  Object.assign(SY, { DTPLUS: PLUS, DTTICKET: TICKET, DTCLASS: CLASS });
  const have = S => S.cash + S.inv.dep, single = S => !S.rel.some(r => r.alive && (r.role === 'partner' || r.role === 'spouse'));
  /* người đang tìm gì: ảnh hưởng tình cảm lúc bắt đầu */
  SY.DTSEEK = [['Tìm người để cưới', 'Looking to marry'], ['Hẹn hò nghiêm túc', 'A serious relationship'], ['Cứ quen đã, tính sau', 'Just seeing where it goes']];
  const ABOUT = [
    ['Thích cà phê, ghét người đến muộn. Hay đến muộn.', 'Likes coffee, hates people who are late. Is often late.'],
    ['Nuôi hai con mèo. Mèo sẽ phỏng vấn bạn.', 'Has two cats. The cats will interview you.'],
    ['Biết nấu ba món, cả ba đều là trứng.', 'Can cook three dishes, all of them eggs.'],
    ['Cuối tuần leo núi. Ảnh nào cũng đứng trên đỉnh.', 'Climbs mountains at weekends. Every photo is on a summit.'],
    ['Mẹ giục nên tạo tài khoản. Chào mẹ.', 'Opened this account because of Mum. Hi, Mum.'],
    ['Nói ít, gõ phím nhanh.', 'Speaks little, types fast.'],
    ['Tìm người chịu nghe kể lại phim từ đầu tới cuối.', 'Seeks someone willing to hear whole films retold.'],
    ['Không hút thuốc, không uống rượu, có hát karaoke.', 'No smoking, no drinking, some karaoke.'],
    ['Thứ Bảy đi chợ, Chủ nhật ngủ. Xin đừng đổi lịch.', 'Market on Saturday, sleep on Sunday. Please do not touch the schedule.'],
    ['Đang tiết kiệm mua nhà. Đã đủ mua cái cửa.', 'Saving up for a home. Can already afford the door.'],
    ['Đọc sách trước khi ngủ, trung bình hai trang.', 'Reads before bed, two pages on average.'],
    ['Trả lời tin nhắn trong vòng ba phút hoặc ba ngày.', 'Answers messages within three minutes or three days.']];
  const CLUE = {
    scam: [['Mới lập tài khoản tuần này, ảnh như chụp quảng cáo', 'Account opened this week, photos like an advert'], ['Khoe lãi đầu tư ngay dòng đầu', 'Shows off investment profits in the first line'], ['Đang ở nước ngoài, xin chuyển sang nhắn tin riêng', 'Is overseas and wants to move to private messages']],
    wed: [['Chỉ nhắn được giờ hành chính', 'Can only text in office hours'], ['Không đăng ảnh rõ mặt, "lý do cá nhân"', 'No clear photo, "for personal reasons"']],
    pic: [['Cả năm tấm ảnh cùng một góc nghiêng', 'All five photos from the same angle'], ['Ảnh nào cũng mờ mịn như sương', 'Every photo is as soft as mist']]
  };

  /* ---------- the ways ---------- */
  const has = r => r.alive && ['father', 'mother', 'sib'].includes(r.role);
  const jail = S => S.jail || (S.sin && S.sin.run !== undefined) || SY.wayOut(S) || S.mil;
  const p0 = S => SY.loveP(S);
  SY.DTWAY = {
    app: { t: ['Ứng dụng hẹn hò', 'Dating app'], s: ['Lọc theo tuổi, học vấn, mục đích rồi xem từng hồ sơ. Coi chừng hồ sơ giả', 'Filter by age, education and purpose, then read each profile. Beware of fakes'], a: [18, 80], c: 0 },
    ev: { t: ['Buổi hẹn hò nhanh', 'Speed dating night'], s: ['Gặp trực tiếp sáu người, mỗi người năm phút', 'Meet six people face to face, five minutes each'], a: [20, 65], c: TICKET },
    ban: { t: ['Nhờ bạn bè giới thiệu', 'Ask friends to introduce someone'], s: ['Người quen của bạn bè nên dễ hợp', 'A friend of a friend, so you tend to get on'], a: [16, 70], c: 0, p: S => clamp(p0(S) + 0.06, 0.1, 0.93), off: S => S.rel.some(r => r.alive && r.role === 'friend') ? null : ['Bạn chưa có người bạn thân nào', 'You have no close friend yet'] },
    mai: { t: ['Để người nhà mai mối', 'Let the family matchmake'], s: ['Dễ thành, người được chọn có việc ổn định. Đổi lại, cả họ cùng biết', 'Good odds, and the match has a steady job. In return, the whole clan knows'], a: [22, 60], c: 0, p: S => clamp(p0(S) + 0.12, 0.2, 0.94), off: S => S.rel.some(has) ? null : ['Không còn người nhà nào để nhờ', 'No relatives left to ask'] },
    lop: { t: ['Tham gia lớp học, câu lạc bộ', 'Join a class or a club'], s: ['Không gặp ai thì vẫn khỏe và vui hơn', 'Even if you meet nobody you end up healthier and happier'], a: [16, 80], c: CLASS, p: S => clamp(p0(S) - 0.05, 0.08, 0.88) },
    tu: { t: ['Để duyên tự đến', 'Leave it to chance'], s: ['Ở quán quen, chỗ làm, đám cưới bạn', 'At your usual café, at work, at a friend\'s wedding'], a: [16, 80], c: 0, p: S => clamp(p0(S), 0.12, 0.92) }
  };
  SY.dtOff = function (S, k) {
    const w = SY.DTWAY[k]; if (!w) return ['Không áp dụng', 'Does not apply'];
    if (!single(S)) return ['Bạn đang có người yêu rồi', 'You already have somebody']; if (jail(S)) return ['Không làm được lúc này', 'Not possible right now'];
    if (S.age < w.a[0]) return X('Từ {n} tuổi', 'From age {n}', { n: w.a[0] }); if (S.age > w.a[1]) return X('Tới {n} tuổi', 'Up to {n}', { n: w.a[1] });
    if (S.yr['hh_' + k]) return ['Đã thử năm nay', 'Already tried this year'];
    if (w.off && w.off(S)) return w.off(S);
    if (w.c && have(S) < w.c) return ['Không đủ tiền', 'Not enough money'];
    return SY.actsLeft(S) <= 0 ? ['Hết lượt trong năm', 'No free time left this year'] : null;
  };
  const use = (S, k) => { S.yr['hh_' + k] = 1; S.yr.n = (S.yr.n || 0) + 1; };
  const sexOf = (S, sx) => sx === 'M' || sx === 'F' ? sx : chance(S, 0.5) ? 'M' : 'F';

  /* gặp trực tiếp, không qua hồ sơ. sx: 'M', 'F' hoặc 'B' */
  SY.dtMeet = function (S, k, sx) {
    const w = SY.DTWAY[k]; if (!w || !w.p || S.q.length || SY.dtOff(S, k)) return null;
    const g = SY.G(S), sex = sexOf(S, sx), ok = chance(S, w.p(S)); use(S, k); S.d = {}; if (w.c) g.pay(w.c);
    let t; const say = a => pick(S, a);
    if (k === 'lop') g.fx({ joy: 3, hp: 1.5 });
    if (!ok) {
      if (k !== 'lop') g.fx({ joy: k === 'mai' ? -4 : -2 });
      t = k === 'ban' ? say([['Bạn bè giới thiệu một người rất hợp, với một người khác trong nhóm.', 'Your friends introduce someone who is a perfect match for somebody else in the group.'], ['Buổi hẹn bốn người thành buổi bạn trông ba lô cho ba người kia.', 'The double date ends with you minding three people\'s bags.']])
        : k === 'mai' ? say([['Hai bên gia đình rất ưng nhau. Hai nhân vật chính thì không.', 'The two families get on famously. The two of you do not.'], ['Người được giới thiệu cũng bị ép đi. Hai người bắt tay, chúc nhau may mắn.', 'The other person was dragged there too. You shake hands and wish each other luck.']])
          : k === 'lop' ? say([['Lớp gốm toàn các cô trên 60. Bạn về với một cái bát lệch và năm số điện thoại của các cháu trai, cháu gái.', 'The pottery class is all women over 60. You leave with a lopsided bowl and no date.'], ['Câu lạc bộ chạy bộ chạy nhanh quá, bạn chỉ quen được lưng của mọi người.', 'The running club is too fast. You only get to know people\'s backs.']])
            : say([['Bạn cười với người ở quán cà phê. Người ấy cười với người ngồi sau bạn.', 'You smile at someone in a café. They are smiling at the person behind you.'], ['Ở đám cưới bạn thân, bạn bắt được bó hoa và một trận cảm.', 'At your friend\'s wedding you catch the bouquet and a cold.']]);
    } else {
      const r = SY.meet(S, sex, k === 'mai' ? {} : {}); if (k === 'ban') r.c = clamp(r.c + 6); if (k === 'mai') { r.c = clamp(r.c - 4); r.lvl = Math.max(r.lvl || 1, 2); if (!r.gross && r.age >= 22) { const j = SY.rollJob(S, r.age, 2); r.job = j.t; r.gross = j.g; } }
      g.fx({ joy: 7 });
      t = X(k === 'ban' ? 'Bạn của bạn giới thiệu {n}. Hai người nói chuyện tới lúc quán xếp ghế.' : k === 'mai' ? 'Người nhà giới thiệu {n}. Buổi đầu có mười một người ngồi cùng bàn, buổi hai thì chỉ còn hai.' : k === 'lop' ? 'Ở lớp, bạn được xếp cặp với {n}. Hết khóa, hai người vẫn đi cặp.' : 'Trời mưa, bạn và {n} cùng đứng dưới một mái hiên. Mưa tạnh lâu rồi mà chưa ai đi.',
        k === 'ban' ? 'A friend introduces you to {n}. You talk until the café stacks its chairs.' : k === 'mai' ? 'Your family introduces {n}. Eleven people sit at the first dinner, only two at the second.' : k === 'lop' ? 'The class pairs you with {n}. The course ends and you are still a pair.' : 'Caught in the rain, you and {n} share a doorway. The rain stopped long ago and nobody has left.', { n: short(r.n) });
    }
    const d = S.d; S.d = null; log(S, t, 'life'); return { t, d, ok };
  };

  /* ---------- profiles ---------- */
  SY.DTAGE = [['Trẻ hơn', 'Younger', -9, -1], ['Bằng tuổi', 'About my age', -3, 3], ['Lớn hơn', 'Older', 1, 10], ['Tuổi nào cũng được', 'Any age', -9, 10]];
  const FAKE = { app: 0.3, ev: 0 };
  function profile(S, k, f) {
    const sex = sexOf(S, f.sx), [, , a0, a1] = SY.DTAGE[f.ag] || SY.DTAGE[3], min = S.age >= 18 ? 18 : 16, age = clamp(S.age + ri(S, a0, a1), min, 85);
    const lvl = f.ed ? 2 : chance(S, 0.5) ? 2 : 1, j = age >= 22 && age < 62 ? SY.rollJob(S, age, lvl) : null, sr = f.sr !== undefined && f.sr < 3 && chance(S, 0.75) ? f.sr : ri(S, 0, 2);
    const p = { n: SY.fullname(S, sex), sex, age, lvl, job: j ? j.t : age >= 62 ? ['đã nghỉ hưu', 'retired'] : lvl === 2 ? ['sinh viên', 'student'] : ['đang tìm việc', 'looking for work'], gross: j ? j.g : 0, be: Math.round(clamp(52 + rn(S) * 15, 12, 97)), cp: Math.round(clamp(58 + rn(S) * 17, 10, 98)), v: chance(S, 0.55) ? 1 : 0, sr, ab: pick(S, ABOUT), x: 0 };
    if (chance(S, FAKE[k] * (f.vf ? 0.4 : 1))) { p.x = SY.wpick ? SY.wpick(S, ['scam', 'wed', 'pic'], x => ({ scam: 4, wed: 2, pic: 3 })[x]) : pick(S, ['scam', 'wed', 'pic']); p.v = p.x === 'scam' ? 0 : p.v && p.x === 'pic' ? 1 : 0; if (p.x === 'scam') { p.be = clamp(p.be + 26, 70, 97); p.cp = clamp(p.cp + 18, 70, 99); } if (chance(S, 0.75)) p.cl = pick(S, CLUE[p.x]); }
    if (f.vf && !p.v && p.x !== 'scam') p.v = 1;
    return p;
  }
  /* f: { sx, ag 0..3, ed chỉ tìm người học đại học, sr mục đích, vf chỉ xem hồ sơ đã xác minh, pl gói trả phí, ph ảnh đã chỉnh } */
  SY.dtSearch = function (S, k, f) {
    if (!['app', 'ev'].includes(k) || S.q.length || SY.dtOff(S, k)) return null; f = Object.assign({ sx: 'B', ag: 1 }, f);
    const pl = k === 'app' && f.pl ? 1 : 0, c = k === 'ev' ? TICKET : pl ? PLUS : 0; if (c && have(S) < c) return null;
    if (f.vf && !pl) f.vf = 0;
    use(S, k); if (c) { SY.G(S).pay(c); S.d = null; } const n = k === 'ev' ? 6 : pl ? 8 : 5, l = []; for (let i = 0; i < n; i++) l.push(profile(S, k, f));
    S.fl.dt = { a: S.age, k, plus: pl, ed: k === 'app' && f.ph ? 1 : 0, left: k === 'ev' ? 2 : pl ? 5 : 3, l };
    const t = k === 'ev' ? ['Bạn dán bảng tên lên áo. Chuông reo, sáu người lần lượt ngồi xuống.', 'You stick a name tag on your shirt. A bell rings and six people take their turns.'] : X('Bạn viết phần giới thiệu bốn lần rồi xóa còn một câu. Có {n} hồ sơ hợp với bộ lọc.', 'You write your profile four times and cut it to one sentence. {n} people match your filters.', { n });
    log(S, t, 'life'); return { t };
  };
  SY.dtList = S => { const d = S.fl.dt; return d && d.a === S.age && single(S) ? d : null; };
  /* khả năng người ấy đồng ý gặp: sức hút của bạn, độ hợp, người càng đẹp càng khó */
  SY.dtOdds = function (S, p) {
    const d = S.fl.dt || {}; if (p.x === 'scam') return clamp(p0(S) * 0.75 + 0.35, 0.5, 0.97);
    return clamp(p0(S) * 0.72 + (p.cp - 55) / 160 - (p.be - 52) / 190 + (p.lvl === 2 && !SY.hasDeg(S, 'dh') && !S.edu.uni ? -0.05 : 0) + (d.plus ? 0.05 : 0) + (d.ed ? 0.1 : 0) + (d.k === 'ev' ? 0.08 : 0), 0.04, 0.93);
  };
  SY.dtLike = function (S, i) {
    const d = SY.dtList(S), p = d && d.l[i]; if (!p || p.st || d.left <= 0 || S.q.length) return null;
    const g = SY.G(S), q = { n: short(p.n) }, ok = chance(S, SY.dtOdds(S, p)); d.left--; S.d = {}; let t;
    if (!ok) { p.st = 'no'; g.fx({ joy: -1 }); t = pick(S, [X('{n} đã xem. Ba dấu chấm hiện lên, rồi biến mất.', '{n} has read it. Three dots appear, then vanish.', q), X('{n} trả lời "haha". Cuộc trò chuyện dừng ở đó.', '{n} replies "haha". The conversation ends there.', q), X('{n} chúc bạn sớm tìm được người phù hợp.', '{n} hopes you find the right person soon.', q)]); }
    else if (p.x === 'scam') { p.st = 'ok'; SY.enqueue(S, 'hh_dautu', { n: q.n, v: ri(S, 3, 12) * 10e6 }); t = X('{n} trả lời ngay và rất ngọt. Mới ba ngày đã gọi bạn là "nửa kia".', '{n} replies at once, very sweetly. By day three you are "my other half".', q); }
    else if (p.x === 'wed') { p.st = 'ok'; SY.enqueue(S, 'hh_vochong', { n: q.n }); t = X('{n} hẹn gặp, lần nào cũng là trưa thứ Ba.', '{n} agrees to meet, always at noon on a Tuesday.', q); }
    else {
      p.st = 'ok'; const pic = p.x === 'pic', mine = d.ed && chance(S, 0.4);
      if (mine) { p.st = 'no'; g.fx({ joy: -6, rep: -1 }); t = X('Buổi hẹn đầu, {n} nhìn ảnh, nhìn bạn, rồi nhớ ra là đang nấu dở nồi canh.', 'On the first date {n} looks at the photo, looks at you, and remembers a pot left on the stove.', q); }
      else if (pic) { SY.enqueue(S, 'hh_anh', { n: q.n, i }); t = X('{n} đồng ý gặp ở quán cà phê gần nhà bạn.', '{n} agrees to meet at a café near your place.', q); }
      else { SY.dtPair(S, p, d.ed ? -6 : 0); g.fx({ joy: 8 }); t = pick(S, [X('Buổi hẹn đầu với {n} kéo dài sáu tiếng, gồm hai quán ăn và một lần lạc đường.', 'The first date with {n} lasts six hours, two eateries and one wrong turn.', q), X('Bạn và {n} đều đến sớm nửa tiếng để tập nói trước. Hai người gặp nhau lúc đang tập.', 'You and {n} both arrive half an hour early to rehearse, and catch each other rehearsing.', q), X('{n} ngoài đời giống ảnh, chỉ nói nhiều hơn. Bạn thấy thế là vừa.', '{n} looks just like the photos but talks more. You find that is about right.', q)]); }
    }
    const dl = S.d; S.d = null; log(S, t, 'life'); return { t, d: dl, ok };
  };
  /* thành đôi: hồ sơ trở thành người yêu */
  SY.dtPair = (S, p, k) => { const r = SY.meet(S, p.sex, { n: p.n, age: p.age, job: p.job, gross: p.gross, lvl: p.lvl }); r.c = clamp(50 + (p.cp - 55) * 0.3 + [8, 4, -5][p.sr] + SY.beaWarm(S) + (k || 0), 20, 88); delete S.fl.dt; return r; };
  SY.DTGIFT = GIFT;
})(globalThis.SY = globalThis.SY || {});
