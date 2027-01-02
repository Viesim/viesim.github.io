/* Sơ Yếu Lý Lịch: a life in sport. Football, basketball, tennis, badminton, SEA Games sports, esports; clubs at home and abroad. Pure logic.
   S.sp = { s: môn, d: nội dung (môn SEA Games), a: tuổi bắt đầu, sk: trình độ 0-100, tl: năng khiếu 0-4, cap: trần, fit: thể lực, bu: quá tải, ft: toàn thời gian,
     cl: { id: giải, pl: nơi đóng quân, w: lương năm, fee: lót tay một năm, y: số năm còn lại, n: đã ở đội mấy năm } | null, cir: hệ thống giải đang đánh (tennis, cầu lông), of: lời mời,
     inj: mức chấn thương, bad: số lần chấn thương nặng, ban: cấm thi đấu tới tuổi, nat: số năm lên tuyển, med: { sea:[v,b,đ], asd:[..], oly:[..] }, last, sum, end: tuổi giải nghệ, co: cấp huấn luyện viên }
   Lương V.League, K League, J.League, Thai League, năm giải lớn châu Âu, NBA, VBA, tiền thưởng cầu lông và huy chương theo số liệu đã công bố; trình độ cần có, khả năng, chấn thương và các mức còn lại là ước tính. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, ri, rn, pick, wpick, law, LAW } = SY, T = 1e6, B = 1e9;
  /* tỷ giá dùng trong trò chơi */
  const USD = 26400;
  const vn = [['Hà Nội', 'Hanoi'], ['TP. Hồ Chí Minh', 'Ho Chi Minh City'], ['Đà Nẵng', 'Da Nang'], ['Hải Phòng', 'Hai Phong'], ['Nghệ An', 'Nghe An'], ['Ninh Bình', 'Ninh Binh'], ['Gia Lai', 'Gia Lai']];
  const c2 = l => l.split('|').map(x => { const [a, b] = x.split('='); return [a, b || a]; });
  /* giải: n trình độ cần có, w lương một năm thấp và cao, f lót tay một năm cao nhất, sm: vừa học, vừa làm được, c: nước ngoài, e: mức lương là ước tính */
  const L = SY.SPLG = {
    h2: { s: 'fb', t: ['Giải hạng Nhì', 'Second Division'], n: 46, w: [60 * T, 110 * T], sm: 1, e: 1, pl: vn },
    h1: { s: 'fb', t: ['Giải hạng Nhất', 'First Division'], n: 56, w: [110 * T, 260 * T], e: 1, pl: vn },
    vl: { s: 'fb', t: ['V.League', 'V.League'], n: 66, w: [180 * T, 1200 * T], f: 4 * B, pl: vn },
    th: { s: 'fb', t: ['Giải vô địch Thái Lan', 'Thai League 1'], n: 72, w: [1.6 * B, 8 * B], c: ['Thái Lan', 'Thailand'], pl: c2('Băng Cốc=Bangkok|Buriram|Chonburi') },
    k2: { s: 'fb', t: ['Giải hạng hai Hàn Quốc', 'K League 2'], n: 75, w: [1.3 * B, 4 * B], e: 1, c: ['Hàn Quốc', 'South Korea'], pl: c2('Busan|Suwon|Incheon') },
    j2: { s: 'fb', t: ['Giải hạng hai Nhật Bản', 'J2 League'], n: 75, w: [0.65 * B, 3.6 * B], c: ['Nhật Bản', 'Japan'], pl: c2('Niigata|Mito|Yamagata') },
    k1: { s: 'fb', t: ['K League 1', 'K League 1'], n: 81, w: [4.4 * B, 15.5 * B], c: ['Hàn Quốc', 'South Korea'], pl: c2('Seoul|Ulsan|Jeonju') },
    j1: { s: 'fb', t: ['J1 League', 'J1 League'], n: 82, w: [3 * B, 20 * B], c: ['Nhật Bản', 'Japan'], pl: c2('Tokyo|Osaka|Yokohama') },
    e2: { s: 'fb', t: ['Giải hạng hai ở châu Âu', 'A European second division'], n: 85, w: [4 * B, 16 * B], e: 1, c: ['châu Âu', 'Europe'], pl: c2('Pháp=France|Đức=Germany|Bỉ=Belgium|Hà Lan=the Netherlands') },
    e5: { s: 'fb', t: ['Một trong năm giải lớn châu Âu', 'One of the five big European leagues'], n: 92, w: [31 * B, 105 * B], c: ['châu Âu', 'Europe'], pl: c2('Anh=England|Tây Ban Nha=Spain|Ý=Italy|Đức=Germany|Pháp=France') },
    bs: { s: 'bb', t: ['Đội bóng rổ bán chuyên', 'Semi-pro basketball team'], n: 44, w: [24 * T, 60 * T], sm: 1, e: 1, pl: vn },
    vba: { s: 'bb', t: ['Giải bóng rổ chuyên nghiệp Việt Nam', 'VBA'], n: 58, w: [100 * T, 420 * T], pl: vn.slice(0, 4) },
    sea: { s: 'bb', t: ['Giải bóng rổ Đông Nam Á', 'A Southeast Asian basketball league'], n: 70, w: [350 * T, 1.6 * B], e: 1, c: ['Đông Nam Á', 'Southeast Asia'], pl: c2('Manila|Băng Cốc=Bangkok|Jakarta') },
    jb: { s: 'bb', t: ['Giải bóng rổ Nhật Bản', "Japan's B.League"], n: 79, w: [1.2 * B, 9 * B], e: 1, c: ['Nhật Bản', 'Japan'], pl: c2('Tokyo|Chiba|Okinawa') },
    nba: { s: 'bb', t: ['NBA', 'the NBA'], n: 95, w: [35.9 * B, 260 * B], c: ['Mỹ', 'the United States'], pl: c2('Texas|California|Florida') },
    bp: { s: 'es', t: ['Đội tuyển bán chuyên', 'Semi-pro esports team'], n: 45, w: [15 * T, 60 * T], sm: 1, e: 1, pl: vn.slice(0, 2) },
    vcs: { s: 'es', t: ['Giải esports quốc gia', 'National esports league'], n: 60, w: [150 * T, 700 * T], e: 1, pl: vn.slice(0, 2) },
    lk: { s: 'es', t: ['Giải esports hàng đầu châu Á', 'A top Asian esports league'], n: 80, w: [2 * B, 22 * B], e: 1, c: ['Hàn Quốc, Trung Quốc', 'South Korea and China'], pl: c2('Seoul|Thượng Hải=Shanghai|Bắc Kinh=Beijing') },
    ti: { s: 'sg', t: ['Đội tuyển tỉnh', 'Provincial team'], n: 46, w: [72 * T, 110 * T], e: 1, pl: vn },
    tr: { s: 'sg', t: ['Đội tuyển trẻ quốc gia', 'National youth team'], n: 57, w: [430e3 * 280, 430e3 * 300], to: 21, pl: vn.slice(0, 3) },
    qg: { s: 'sg', t: ['Đội tuyển quốc gia', 'National team'], n: 67, w: [550e3 * 280, 550e3 * 300], pl: vn.slice(0, 3) },
    cb: { s: 'bm', t: ['Giải câu lạc bộ cầu lông châu Âu', 'A European badminton club league'], n: 70, w: [250 * T, 1.4 * B], e: 1, c: ['châu Âu', 'Europe'], pl: c2('Đan Mạch=Denmark|Đức=Germany|Pháp=France') }
  };
  /* tennis, cầu lông: chọn hệ thống giải mỗi năm. c: chi phí đi thi đấu một năm, m: thu nhập tối đa từ hệ thống ấy */
  const CIR = SY.SPCIR = {
    tn: [
      { t: ['Giải trong nước', 'Domestic events'], n: 0, c: 40 * T, m: 120 * T }, { t: ['Giải trẻ và giải nhỏ quốc tế ITF', 'ITF junior and small events'], n: 48, c: 420 * T, m: 0.6 * B },
      { t: ['Hệ thống Challenger', 'The Challenger circuit'], n: 66, c: 1.35 * B, m: 5.8 * B }, { t: ['Hệ thống ATP, WTA và Grand Slam', 'The ATP or WTA tour and the Grand Slams'], n: 86, c: 5.2 * B, m: 1e13 }],
    bm: [
      { t: ['Giải trong nước', 'Domestic events'], n: 0, c: 12 * T, m: 90 * T }, { t: ['Giải quốc tế hạng Series, Super 100', 'International Series and Super 100'], n: 52, c: 160 * T, m: 0.45 * B },
      { t: ['Super 300, Super 500', 'Super 300 and Super 500'], n: 70, c: 420 * T, m: 3 * B }, { t: ['Super 750, Super 1000 và giải vô địch thế giới', 'Super 750, Super 1000 and the World Championships'], n: 85, c: 700 * T, m: 1e13 }]
  };
  /* thu nhập một năm theo thứ hạng thế giới, đô la. Neo theo mức đã công bố quanh hạng 150 (tennis) và tiền thưởng mỗi giải (cầu lông); còn lại là ước tính */
  const RK = { tn: [[3, 9e6], [10, 4e6], [30, 1.7e6], [50, 1.1e6], [75, 7e5], [100, 4.5e5], [175, 2.2e5], [250, 7e4], [500, 18e3], [1000, 4e3], [1e9, 800]], bm: [[3, 9e5], [10, 3.2e5], [20, 14e4], [40, 6e4], [80, 22e3], [150, 9e3], [300, 3e3], [1e9, 600]] };
  const K = SY.SPK = {
    fb: { t: ['Bóng đá', 'Football'], u: ['cầu thủ bóng đá', 'footballer'], team: 1, a: [8, 19], pe: 29, end: 38, lg: ['h2', 'h1', 'vl', 'th', 'k2', 'j2', 'k1', 'j1', 'e2', 'e5'], nat: 73, sea: 22, inj: 1.15, s: ['Từ lò đào tạo trẻ tới V.League, Thái Lan, Hàn Quốc, Nhật Bản, châu Âu', 'From a youth academy to the V.League, Thailand, Korea, Japan and Europe'] },
    bb: { t: ['Bóng rổ', 'Basketball'], u: ['cầu thủ bóng rổ', 'basketball player'], team: 1, a: [9, 20], pe: 30, end: 38, lg: ['bs', 'vba', 'sea', 'jb', 'nba'], nat: 68, inj: 1, s: ['Bán chuyên, giải chuyên nghiệp trong nước, Đông Nam Á, Nhật Bản. NBA gần như là chuyện cổ tích', 'Semi-pro, the national league, Southeast Asia, Japan. The NBA is close to a fairy tale'] },
    tn: { t: ['Quần vợt', 'Tennis'], u: ['tay vợt', 'tennis player'], a: [6, 16], pe: 30, end: 38, cir: 1, nat: 70, inj: 0.8, s: ['Tự trả tiền đi khắp thế giới. Dưới hạng 150 phần lớn là lỗ', 'You pay your own way around the world. Below about No. 150 most players lose money'] },
    bm: { t: ['Cầu lông', 'Badminton'], u: ['tay vợt cầu lông', 'badminton player'], a: [7, 17], pe: 29, end: 36, cir: 1, lg: ['cb'], nat: 70, inj: 0.8, s: ['Giải trong nước, hệ thống BWF World Tour, giải câu lạc bộ châu Âu', 'Domestic events, the BWF World Tour, European club leagues'] },
    sg: { t: ['Môn thể thao SEA Games', 'A SEA Games sport'], u: ['vận động viên', 'athlete'], team: 1, a: [8, 19], pe: 27, end: 34, lg: ['ti', 'tr', 'qg'], nat: 70, inj: 1, s: ['Đội tỉnh rồi đội tuyển quốc gia. Nhà nước trả tiền công, thưởng theo huy chương', 'Provincial team, then the national team. The State pays a daily wage and a prize per medal'] },
    es: { t: ['Esports', 'Esports'], u: ['tuyển thủ esports', 'esports player'], team: 1, a: [13, 22], pe: 22, end: 29, lg: ['bp', 'vcs', 'lk'], nat: 66, inj: 0.45, s: ['Đỉnh cao tới rất sớm và hết cũng rất sớm', 'The peak comes very early and leaves just as early'] }
  };
  SY.SPD = { dk: ['Điền kinh', 'Athletics'], bl: ['Bơi', 'Swimming'], vv: ['Vovinam', 'Vovinam'], tk: ['Taekwondo', 'Taekwondo'], ct: ['Cử tạ', 'Weightlifting'], td: ['Thể dục dụng cụ', 'Gymnastics'] };
  const TAL = SY.SPTAL = [['Bình thường', 'Ordinary'], ['Khá', 'Decent'], ['Có năng khiếu', 'Gifted'], ['Hiếm thấy', 'Rare'], ['Một thế hệ một người', 'Once in a generation']];
  /* Nghị định 349/2025/NĐ-CP: vàng Olympic 3,5 tỷ, bạc 2,2 tỷ, đồng 1,4 tỷ; vàng ASIAD 250 triệu; vàng SEA Games 54 triệu. Bạc, đồng ASIAD và SEA Games là ước tính theo tỷ lệ mức cũ */
  SY.SPMED = { oly: [3500 * T, 2200 * T, 1400 * T], asd: [250 * T, 150 * T, 100 * T], sea: [54 * T, 30 * T, 24 * T] };
  const GN = { oly: ['Olympic', 'the Olympics'], asd: ['ASIAD', 'the Asian Games'], sea: ['SEA Games', 'the SEA Games'] }, MN = SY.MEDN = [['huy chương vàng', 'gold'], ['huy chương bạc', 'silver'], ['huy chương đồng', 'bronze']];
  const nameOf = s => s.s === 'sg' && s.d ? SY.SPD[s.d] : K[s.s].t; SY.spName = nameOf;

  /* ---------- state ---------- */
  SY.spOn = S => !!S.sp && !S.sp.end;
  SY.spFt = S => SY.spOn(S) && !!S.sp.ft && !S.job && !S.mil && !S.abroad && !S.jail;
  SY.spCo = S => !!S.sp && !!S.sp.co && !S.job && !S.mil && !S.abroad && !S.jail && !S.ret;
  /* đang sống bằng nghề không có hợp đồng công ty: ca sĩ, thể thao, làm ruộng */
  SY.selfWork = S => !!SY.starFt(S) || SY.spFt(S) || SY.spCo(S) || !!(SY.farmFt && SY.farmFt(S));
  SY.spOff = function (S) {
    if (S.dis && S.dis.lv) return ['Trò chơi chưa mô phỏng thể thao người khuyết tật chuyên nghiệp', 'The game does not yet simulate professional para sport'];
    if (S.jail || S.mil || S.abroad || SY.wayOut(S) || SY.wanted(S)) return ['Không làm được lúc này', 'Not possible right now'];
    if (SY.isCadet(S) || S.job && ['civil', 'army', 'police'].includes(S.job.k)) return ['Công chức, sĩ quan và học viên quân đội, công an không theo được (thông số trò chơi)', 'Not open to civil servants, officers and cadets (game setting)'];
    return null;
  };
  SY.spStartOff = function (S, k) {
    const x = K[k]; if (S.sp) return ['Mỗi đời chỉ theo một môn', 'One sport per life']; if (SY.spOff(S)) return SY.spOff(S);
    if (S.age < x.a[0]) return X('Từ {n} tuổi', 'From age {n}', { n: x.a[0] }); if (S.age > x.a[1]) return X('Bắt đầu muộn nhất năm {n} tuổi (thông số trò chơi)', 'Age {n} is the latest start (game setting)', { n: x.a[1] });
    if (S.st.hp < (k === 'es' ? 35 : 55)) return ['Sức khỏe chưa đủ', 'Health not good enough'];
    return null;
  };
  const CAP = [53, 64, 76, 87, 97];
  SY.spStart = function (S, k, d) {
    if (!K[k] || SY.spStartOff(S, k) || S.q.length) return null; const g = SY.G(S), late = (S.age - K[k].a[0]) / (K[k].a[1] - K[k].a[0]);
    const tl = wpick(S, [[0, 34], [1, 33], [2, 21], [3, 9.5], [4, 2.5]], x => x[1])[0], b = k === 'bb' || k === 'es' ? 0 : (S.st.hp - 75) / 10;
    S.sp = { s: k, a: S.age, sk: clamp(20 + (S.age - 8) * 1.2 + tl * 2 + b + rn(S) * 2, 10, 48), tl, cap: clamp(CAP[tl] + rn(S) * 3 + b - late * 7, 40, 99.5), fit: 60, bu: 0, ft: 0, cl: null, cir: 0, of: [], inj: 0, bad: 0, nat: 0, med: { sea: [0, 0, 0], asd: [0, 0, 0], oly: [0, 0, 0] }, sum: 0, last: null };
    if (k === 'sg') S.sp.d = SY.SPD[d] ? d : pick(S, Object.keys(SY.SPD)); g.fx({ joy: 6, hp: 1 }); S.d = null;
    const t = X('Bạn bắt đầu theo {n}. Buổi đầu tiên huấn luyện viên không nhìn bạn, chỉ nhìn đồng hồ.', 'You take up {m} seriously. On the first day the coach does not look at you, only at a stopwatch.', { n: SY.low(nameOf(S.sp))[0], m: SY.low(nameOf(S.sp))[1] });
    log(S, t, 'work'); return { t };
  };
  SY.spLv = s => s.cl ? L[s.cl.id].t : K[s.s].cir && s.ft ? CIR[s.s][s.cir].t : ['Tập luyện, chưa có đội', 'Training, no club yet'];
  const pow = (d, a, p) => Math.max(1, Math.round(a * Math.pow(Math.max(0.4, d), p)));
  SY.spRank = s => s.s === 'tn' ? pow(100 - s.sk, 1.07, 1.82) : s.s === 'bm' ? pow(100 - s.sk, 0.8, 1.72) : null;
  SY.spPrize = (s, c) => { const C = CIR[s.s][c], r = SY.spRank(s), v = RK[s.s].find(x => r <= x[0])[1] * USD; return Math.round(Math.min(C.m, v * (c === 0 ? 0.25 : 1)) * (s.sk >= C.n ? 1 : 0.3) / 1e6) * 1e6; };
  /* nữ: giải bóng đá, bóng rổ trả thấp hơn nhiều; hệ số là ước tính */
  const sexK = (S, id) => S.me.sex === 'F' && ['fb', 'bb'].includes(L[id].s) ? L[id].c ? 0.2 : 0.4 : 1;

  /* ---------- offers and contracts ---------- */
  SY.spOffers = function (S, more) {
    const s = S.sp, k = K[s.s]; s.of = []; if (!k.lg || s.ban > S.age || S.age < 16) return;
    const cur = s.cl ? L[s.cl.id].n : 0, form = s.sk + (s.fit - 60) / 12 - s.inj * 4 - Math.max(0, S.age - k.pe) * 0.4 + (S.fl.lang2 ? 0.5 : 0);
    for (const id of k.lg) { const l = L[id]; if (l.to && S.age > l.to) continue; const p = clamp(0.32 + (form - l.n) / 7 + (more ? 0.18 : 0), 0, 0.92) * (l.n < cur - 6 ? 0.35 : 1) * (form - l.n > 24 ? 0.25 : 1); if (s.of.length < 3 && form > l.n - 3 && chance(S, p)) {
      const fr = clamp((s.sk - l.n) / 13, 0, 1), w = Math.round(l.w[0] * Math.pow(l.w[1] / l.w[0], fr * (0.75 + rnd(S) * 0.25)) * sexK(S, id) / 1e6) * 1e6, fee = l.f && fr > 0.12 ? Math.round(l.f * Math.pow(fr, 1.6) * sexK(S, id) * (0.6 + rnd(S) * 0.4) / 1e7) * 1e7 : 0;
      s.of.push({ id, pl: Math.floor(rnd(S) * l.pl.length), w, fee, y: ri(S, 1, S.age > 31 ? 1 : 3) }); } }
    s.of.sort((a, b) => b.w + b.fee - a.w - a.fee); s.of = s.of.slice(0, 3);
  };
  const place = c => L[c.id].pl[c.pl] || L[c.id].pl[0]; SY.spPlace = place;
  SY.spTakeOff = function (S, o) { const l = L[o.id]; return SY.spOff(S) || (S.q.length ? ['Trả lời việc đang chờ trước', 'Answer the pending question first'] : !l.sm && !SY.canWork(S) ? S.edu.uni || S.edu.voc ? ['Đang học, chỉ nhận được đội bán chuyên', 'While studying you can only join semi-pro teams'] : ['Học xong phổ thông mới ký hợp đồng chuyên nghiệp được', 'Finish school before signing a professional contract'] : l.c && S.age < 18 ? ['Đủ 18 tuổi mới ra nước ngoài thi đấu', 'You must be 18 to play abroad'] : null); };
  function closeH(S) { const s = S.sp, h = S.hist[s.h]; if (h && h.k === 'sport' && h.z === null) h.z = S.age; }
  SY.spSign = function (S, i) {
    const s = S.sp, o = s && s.of[i]; if (!o || SY.spTakeOff(S, o)) return null; const l = L[o.id], g = SY.G(S), first = !s.cl && !S.hist.some(h => h.k === 'sport');
    if (!l.sm) { if (S.job) SY.leaveJob(S, 'quit'); if (S.star && S.star.ft) SY.starPart(S, 1); if (S.farm && S.farm.ft) SY.farmPart(S, 1); }
    closeH(S); s.cl = { id: o.id, pl: o.pl, w: o.w, fee: o.fee, y: o.y, n: 0 }; s.ft = l.sm ? 0 : 1; s.of = []; S.hist.push({ k: 'sport', s: s.s, l: o.id, p: o.pl, a: S.age, z: null }); s.h = S.hist.length - 1;
    g.fx({ joy: first ? 12 : 6, rep: 1 }); if (l.c) { g.ach('xuatngoai'); s.out = (s.out || 0) + 1; } S.d = null;
    const t = X('Bạn ký {y} năm với một đội ở {p}, {l}: {w} một năm{f}.', 'You sign for {y} years with a team in {p}, {l}: {w} a year{f}.', { y: o.y, p: place(o), l: l.t, w: M(o.w), f: o.fee ? X(', thêm {v} lót tay mỗi năm', ', plus a signing fee of {v} a year', { v: M(o.fee) }) : ['', ''] });
    log(S, t, 'work'); return { t };
  };
  SY.spCir = function (S, c) { const s = S.sp; if (!s || !K[s.s].cir || !CIR[s.s][c] || s.cir === +c) return null; s.cir = +c; return { t: X('Năm tới bạn đánh: {n}.', 'Next year you play: {n}.', { n: SY.low(CIR[s.s][c].t) }) }; };
  /* tennis, cầu lông: chuyển hẳn sang thi đấu chuyên nghiệp */
  SY.spPro = function (S) {
    const s = S.sp; if (!s || s.end || !K[s.s].cir || s.ft || SY.spOff(S) || S.q.length || S.age < 16 || !SY.canWork(S)) return null;
    if (S.job) SY.leaveJob(S, 'quit'); if (S.star && S.star.ft) SY.starPart(S, 1); if (S.farm && S.farm.ft) SY.farmPart(S, 1); s.ft = 1; closeH(S); S.hist.push({ k: 'sport', s: s.s, l: null, a: S.age, z: null }); s.h = S.hist.length - 1;
    const t = ['Từ nay bạn sống bằng cây vợt. Va li của bạn có bánh xe tốt hơn xe của bạn.', 'From now on you live by the racket. Your suitcase has better wheels than your motorbike.']; log(S, t, 'work'); return { t };
  };
  SY.spStop = function (S, quiet) { const s = S.sp; if (!s) return null; closeH(S); s.ft = 0; s.cl = null; s.of = []; const t = ['Bạn thôi thi đấu chuyên nghiệp, giữ đôi giày cũ trong tủ.', 'You stop playing professionally and keep the old shoes in the cupboard.']; if (!quiet) log(S, t, 'work'); return { t }; };
  SY.spQuit = function (S) {
    const s = S.sp; if (!s || s.end || S.q.length) return null; const pro = S.hist.some(h => h.k === 'sport'); SY.spStop(S, 1); s.end = S.age; SY.G(S).fx({ joy: -6 }); S.d = null;
    if (pro && S.age >= 18) SY.enqueue(S, 'sp_giainghe'); const t = pro ? ['Bạn giải nghệ. Tủ đồ trong phòng thay đồ có tên người khác trước cả khi bạn dọn xong.', 'You retire. Someone else\'s name is on your locker before you finish clearing it.'] : ['Bạn thôi tập. Buổi chiều bỗng dài ra.', 'You stop training. The afternoons suddenly get long.']; log(S, t, 'work'); return { t };
  };

  /* ---------- this year's moves ---------- */
  SY.spCap = S => S.sp.ft ? 4 : 2; SY.spLeft = S => SY.spCap(S) - (S.yr.sp || 0);
  const gain = (S, q) => { const s = S.sp, a = S.age, k = K[s.s], sp = a <= 17 ? 0.055 : a <= 22 ? 0.05 : a <= k.pe - 2 ? 0.03 : 0.012; return Math.max(0, (s.cap - s.sk) * sp * q * (s.s === 'es' ? 1.5 : 1) * (s.inj ? 0.4 : 1)); };
  const MV = [
    { id: 'kt', l: ['Tập kỹ thuật', 'Work on technique'], s: ['Trình độ tăng, dễ quá tải', 'Raises your level; tiring'], f: (S, g, s) => { s.sk += gain(S, 1); s.bu += 9; g.fx({ joy: -1 }); return pick(S, [['Bạn lặp lại một động tác 400 lần. Lần thứ 401 nó tự tới.', 'You repeat one movement 400 times. On the 401st it comes by itself.'], ['Huấn luyện viên nói "tạm được". Cả đội quay lại nhìn bạn, vì ông chưa khen ai như thế.', 'The coach says "not bad". The whole team turns to look: nobody has ever been praised so highly.']]); } },
    { id: 'tl', l: ['Tập thể lực', 'Build strength and stamina'], s: ['Thể lực tăng, ít chấn thương hơn', 'Fitter, fewer injuries'], f: (S, g, s) => { s.fit = clamp(s.fit + 12); s.bu += 7; g.fx({ hp: 1.5 }); return ['Bạn chạy lên đồi, chạy xuống, rồi phát hiện ra còn chín lần nữa.', 'You run up the hill and down, and then learn there are nine more to go.']; } },
    { id: 'dau', l: ['Đấu thêm giải', 'Enter extra competitions'], s: ['Trình độ tăng nhẹ, dễ được mời hơn', 'A little better, and scouts see you'], f: (S, g, s) => { s.sk += gain(S, 0.6); s.bu += 11; s.see = (s.see || 0) + 1; g.fx({ joy: 2 }); if (S.age >= 16) { const v = ri(S, 1, 6) * 1e6 * (s.sk > 60 ? 4 : 1); S.cash += v; S.tot.gross += v; } return ['Sân đất, lưới rách, khán giả là hai con bò. Bạn vẫn đá như trận chung kết.', 'A dirt pitch, a torn net and two cows for a crowd. You still play as if it were a final.']; } },
    { id: 'nghi', l: ['Nghỉ và hồi phục', 'Rest and recover'], s: ['Bớt quá tải, giảm nguy cơ chấn thương', 'Less strain, lower injury risk'], f: (S, g, s) => { s.bu = Math.max(0, s.bu - 30); g.fx({ joy: 3, hp: 1 }); return ['Bạn ngủ mười tiếng, ngâm chân nước đá và không làm gì cả. Khó hơn bạn tưởng.', 'You sleep ten hours, ice your feet and do nothing. It is harder than it sounds.']; } },
    { id: 'hlv', l: ['Thuê huấn luyện viên riêng', 'Hire a private coach'], cost: S => S.sp.s === 'tn' ? 180 * T : 60 * T, s: ['Trình độ tăng nhanh hơn (chi phí ước tính)', 'Faster progress (estimated cost)'], fam: 1, f: (S, g, s) => { s.sk += gain(S, 1.9); s.bu += 5; return ['Huấn luyện viên quay phim bạn, chiếu chậm, và chỉ ra 14 lỗi trong bốn giây.', 'The coach films you, plays it back slowly and finds 14 mistakes in four seconds.']; } },
    { id: 'tt', if: S => S.age >= 16 && S.sp.sk >= 55, l: ['Gặp báo chí, quay quảng cáo', 'Press and advertising'], s: ['Nổi tiếng hơn, có tiền quảng cáo', 'More fame and sponsor money'], f: (S, g, s) => { const v = SY.spAd(S); s.ads = (s.ads || 0) + v; g.fx({ fame: 1 + s.sk / 30 }); s.bu += 4; return v > 5e6 ? X('Bạn uống một chai nước tăng lực 27 lần trước ống kính. Tiền công: {v}.', 'You drink an energy drink 27 times for the camera. The fee: {v}.', { v: M(v) }) : ['Phóng viên hỏi bạn cảm nghĩ, ghi sai tên bạn, và hỏi lại tên.', 'The reporter asks how you feel, misspells your name and asks for it again.']; } },
    { id: 'hv', if: S => S.age < 22, l: ['Không bỏ việc học', 'Keep up with school'], s: ['Học lực tăng. Sự nghiệp thể thao có thể dừng bất cứ lúc nào', 'Better learning. A sporting career can stop at any moment'], f: (S, g) => { g.fx({ iq: 2, joy: -1 }); return ['Bạn học trên xe buýt của đội, giữa một người ngáy và một người hát.', 'You study on the team bus, between someone snoring and someone singing.']; } },
    { id: 'bc', if: S => S.age >= 25 && !S.sp.lic, l: ['Học bằng huấn luyện viên', 'Take a coaching licence'], cost: () => 30 * T, s: ['Để có nghề sau khi giải nghệ (chi phí ước tính)', 'A trade for after you retire (estimated cost)'], f: (S, g, s) => { s.lic = S.age; g.fx({ iq: 1, rep: 1 }); return ['Bạn học cách nói với cầu thủ trẻ mà không quát. Bài này trượt nhiều nhất lớp.', 'You learn to talk to young players without shouting. It is the exam most people fail.']; } },
    { id: 'tim', if: S => !!K[S.sp.s].lg && S.age >= 16, l: ['Nhờ người đại diện tìm đội', 'Have an agent find you a club'], s: ['Có lời mời mới ngay trong năm', 'New offers this very year'], f: (S, g, s) => { SY.spOffers(S, 1); return s.of.length ? X('Người đại diện gửi về {n} lời mời, và tin nhắn thứ hai về phần trăm của mình.', 'The agent sends {n} offers, and a second message about their percentage.', { n: s.of.length }) : ['Người đại diện nói "đang làm việc với vài bên". Vài bên không trả lời.', 'The agent says they are "talking to several parties". The parties do not reply.']; } }
  ];
  SY.spActs = function (S) {
    if (!SY.spOn(S)) return []; const no = SY.spOff(S) || (S.sp.ban > S.age ? X('Bị cấm thi đấu tới năm {n} tuổi', 'Banned until age {n}', { n: S.sp.ban }) : null);
    return MV.filter(a => !a.if || a.if(S)).map(a => { const c = a.cost ? a.cost(S) : 0, kid = S.age < 18; return { id: a.id, l: a.l, s: a.s, cost: c, off: no || (S.yr['sp_' + a.id] ? ['Đã làm năm nay', 'Done this year'] : null) || (SY.spLeft(S) < 1 ? ['Hết lượt trong năm', 'No moves left this year'] : null) || (c && (kid ? S.fam.inc < c / 12 * 1.5 : S.cash + S.inv.dep < c) ? kid ? ['Gia đình không kham nổi', 'Your family cannot afford it'] : ['Không đủ tiền', 'Not enough money'] : null) }; });
  };
  SY.doSp = function (S, id) {
    const a = MV.find(x => x.id === id), v = SY.spActs(S).find(x => x.id === id), g = SY.G(S); if (!a || !v || v.off || S.q.length) return null;
    S.yr['sp_' + id] = 1; S.yr.sp = (S.yr.sp || 0) + 1; S.d = {}; if (v.cost && S.age >= 18) g.pay(v.cost);
    const t = a.f(S, g, S.sp), d = S.d; S.sp.sk = clamp(S.sp.sk, 5, 99.5); S.sp.bu = clamp(S.sp.bu); S.d = null; log(S, t, 'work'); return { t, d };
  };
  SY.spAd = S => { const s = S.sp, f = SY.fameOf(S) + (S.st.bea ? (S.st.bea - 50) / 6 : 0); return Math.round((f > 12 ? Math.pow(f, 2.1) * 0.13 * T : 0) * (s.med.oly[0] ? 2 : 1) / 1e6) * 1e6; };
  SY.sportFame = S => { const s = S.sp; if (!s) return 0; const m = s.med, md = m.sea[0] * 3 + m.sea[1] + m.asd[0] * 12 + m.asd[1] * 5 + m.oly[0] * 45 + m.oly[1] * 28 + m.oly[2] * 22, cl = s.cl ? { h2: 0, h1: 3, vl: 12, th: 26, k2: 28, j2: 28, k1: 40, j1: 42, e2: 46, e5: 78, vba: 6, sea: 16, jb: 26, nba: 80, vcs: 12, lk: 40, qg: 6 }[s.cl.id] || 0 : 0, rk = s.ft && K[s.s].cir ? (r => r <= 10 ? 62 : r <= 50 ? 42 : r <= 100 ? 32 : r <= 200 ? 18 : r <= 400 ? 6 : 0)(SY.spRank(s)) : 0; return clamp(Math.min(60, md) * (s.end ? Math.max(0.35, 1 - (S.age - s.end) * 0.05) : 1) + (s.end ? 0 : cl + rk) + (s.nat && !s.end ? 6 : 0), 0, 96); };

  /* ---------- the national team ---------- */
  function games(S, g) {
    const s = S.sp, k = K[s.s], y = S.year; if (s.inj > 1 || s.ban > S.age || S.age < 15) return 0;
    const ev = y % 4 === 0 ? 'oly' : y % 4 === 2 ? 'asd' : 'sea', x = s.sk + (s.fit - 60) / 15 + rn(S) * 3; if (x < k.nat) return 0;
    s.nat++; if (s.nat === 1) { g.fx({ joy: 10, rep: 3, fame: 3 }).ach('tuyenqg'); S.d = null; log(S, ['Bạn được gọi lên đội tuyển quốc gia. Mẹ là phẳng chiếc áo đỏ ba lần.', 'You are called up to the national team. The red shirt gets ironed three times.'], 'work'); }
    const days = s.s === 'sg' ? 0 : 60; let pay = days * 550e3;
    /* bóng đá nam SEA Games là lứa U22; bóng rổ, esports không có ở Olympic trong trò chơi */
    const no = ev === 'oly' && ['es', 'bb'].includes(s.s) || ev === 'sea' && s.s === 'fb' && S.me.sex === 'M' && S.age > 22, soft = k.team && s.s !== 'sg' ? 0.55 : 1, need = { sea: k.nat, asd: 84, oly: 91 }[ev];
    if (!no && !(ev === 'oly' && x < 80)) {
      const z = x - need, p = ev === 'sea' ? [clamp(0.09 + z / 48, 0.03, 0.62), 0.24, 0.24] : ev === 'asd' ? [clamp((z + 3) / 42, 0.002, 0.34), clamp((z + 8) / 45, 0.01, 0.26), clamp((z + 14) / 45, 0.02, 0.3)] : [clamp((z + 1) / 50, 0.0005, 0.22), clamp((z + 5) / 50, 0.002, 0.2), clamp((z + 9) / 50, 0.006, 0.24)];
      const u = rnd(S), i = u < p[0] * soft ? 0 : u < (p[0] + p[1]) * soft ? 1 : u < (p[0] + p[1] + p[2]) * soft ? 2 : -1;
      if (i >= 0) {
        s.med[ev][i]++; const v = Math.round(SY.SPMED[ev][i] * (soft < 1 ? 0.6 : 1) / 1e6) * 1e6; pay += v; g.fx({ joy: [16, 9, 7][i] + (ev === 'oly' ? 12 : 0), rep: ev === 'oly' ? 10 : 4 - i, fame: ev === 'oly' ? 30 : ev === 'asd' ? 10 - 2 * i : 5 - i }); if (ev === 'sea' && !i) g.ach('vangsea'); if (ev === 'oly') g.ach('olympic'); S.d = null;
        log(S, X('Bạn giành {m} ở {g}. Tiền thưởng theo quy định: {v}.', 'You win {m} at {g}. The official prize: {v}.', { m: MN[i], g: GN[ev], v: M(v) }), 'work');
      } else if (ev !== 'sea' || chance(S, 0.5)) log(S, X('Bạn dự {g} và ra về tay trắng. Người quét sân là người cuối cùng bắt tay bạn.', 'You compete at {g} and come home empty-handed. The groundskeeper is the last person to shake your hand.', { g: GN[ev] }), 'work');
    }
    /* phụ cấp hằng tháng khi đang tập trung: vàng Olympic 40 triệu, bạc 30 triệu, đồng Olympic hoặc vàng ASIAD 20 triệu */
    const al = s.med.oly[0] ? 40 : s.med.oly[1] ? 30 : s.med.oly[2] || s.med.asd[0] ? 20 : 0; return pay + al * T * 12;
  }
  SY.SPINJ = 1;
  SY.sportYear = function (S) {
    const s = S.sp; if (!s) return; const g = SY.G(S), k = K[s.s];
    if (s.co) return coachYear(S, g, s); if (s.end) return;
    if (s.ft && (S.job || S.mil || S.abroad || S.jail || SY.spOff(S) || S.edu.uni || S.edu.voc)) SY.spStop(S);
    if (S.jail || S.mil || S.abroad) { s.sk = clamp(s.sk - 2, 5); s.of = []; return; }
    /* thu nhập năm qua */
    let rev = 0, cost = 0, tax = 0, ins = 0; const ban = s.ban > S.age - 1;
    if (s.cl) {
      const l = L[s.cl.id], c = s.cl, w = ban ? 0 : c.w; rev += w + (ban ? 0 : c.fee);
      if (w && l.c) { tax += Math.round((w + c.fee) * 0.18); cost += Math.round(Math.min(700 * T, 180 * T + w * 0.12)); }
      else if (w && !l.sm) { const y = law.payYear({ si: Math.min(w / 12, LAW.ref * 20), extra: Math.max(0, w / 12 - LAW.ref * 20) + c.fee / 12, zone: SY.prov(S).zone, deps: SY.deps(S) }, 0); tax += y.tax; ins += y.ins; SY.siAdd(S, y.month.base, 1, y.month.baseTN); }
      if (l.c) { S.yr.away = 1; s.oy = (s.oy || 0) + 1; }
      c.n++; if (--c.y <= 0) { log(S, X('Hết hợp đồng với đội ở {p}.', 'Your contract with the team in {p} runs out.', { p: place(c) }), 'work'); closeH(S); s.cl = null; if (!k.cir) s.ft = 0; }
    }
    if (k.cir && s.ft && !ban && !s.cl) { const C = CIR[s.s][s.cir], v = s.inj > 1 ? 0 : SY.spPrize(s, s.cir); rev += v; cost += Math.round(C.c * (s.sk >= k.nat + 4 && s.s === 'bm' ? 0.35 : s.sk >= 80 ? 0.7 : 1)); tax += Math.round(v * (s.cir ? 0.2 : 0.05)); if (s.cir) S.yr.away = s.cir > 1 ? 1 : 0; }
    const nat = games(S, g); rev += nat; if (s.ads) { rev += s.ads; tax += Math.round(s.ads * 0.1); s.ads = 0; }
    if (rev || cost) {
      const net = rev - cost - tax - ins; if (S.age >= 18) S.cash += net; else if (net > 0) S.inv.dep += net; S.tot.gross += rev; S.tot.tax += tax; S.tot.ins += ins; s.sum += net; s.last = { a: S.age, rev, cost, tax, ins, net };
      log(S, X('Thu nhập thể thao năm qua: {r}{c}, còn lại {n}.', 'Sporting income for the year: {r}{c}, leaving {n}.', { r: M(rev), c: cost ? X(', chi phí {v}', ', costs of {v}', { v: M(cost) }) : ['', ''], n: M(net) }), 'work');
    } else s.last = null;
    /* tập luyện, tuổi tác */
    s.sk += gain(S, 0.7); if (S.age > k.pe) s.sk -= 0.5 + (S.age - k.pe) * (s.s === 'es' ? 1.1 : 0.42); s.sk = clamp(s.sk + rn(S) * 0.8, 5, 99.5);
    s.fit = clamp(s.fit + (62 - s.fit) * 0.35 + (S.st.hp - 70) * 0.08 - Math.max(0, S.age - k.pe) * 1.2 + (S.fl.gym ? 2 : 0) - (S.fl.drink ? 5 : 0) - (S.fl.smoke ? 7 : 0));
    if (s.inj) s.inj--; g.fx({ hp: s.s === 'es' ? -1.5 : 1, joy: s.bu > 55 ? -4 : 2 }); S.d = null;
    /* chấn thương */
    if (!s.inj && chance(S, SY.SPINJ * k.inj * (0.05 + s.bu / 520 + Math.max(0, S.age - 28) * 0.008 + (s.old ? 0.04 : 0) + (s.fit < 50 ? 0.04 : 0)) * (s.ft || s.cl ? 1 : 0.5))) SY.enqueue(S, 'sp_chanthuong', { k: chance(S, 0.42) ? 2 : 1 });
    s.bu = clamp(s.bu - (s.ft ? 14 : 18)); s.see = 0;
    if (S.age >= 16 && !(s.cl && s.cl.y > 1)) SY.spOffers(S, 0); else s.of = [];
    if (s.of.length && !s.cl && S.age >= 18 && !s.ft) log(S, X('Có {n} đội muốn ký với bạn.', '{n} teams want to sign you.', { n: s.of.length }), 'work');
    if (k.cir && s.ft && SY.spRank(s) <= 100 && !S.ach.includes('top100')) { g.ach('top100'); g.fx({ joy: 14, fame: 8 }); S.d = null; log(S, X('Bạn vào nhóm 100 người mạnh nhất thế giới môn {n}.', 'You break into the world top 100 in {m}.', { n: SY.low(k.t)[0], m: SY.low(k.t)[1] }), 'work'); }
    /* hết tuổi */
    if (S.age >= k.end || S.age > k.pe + 2 && !s.cl && !s.of.length && !(k.cir && s.ft && s.sk > 60)) SY.spQuit(S);
  };
  /* ---------- coaching ---------- */
  /* lương huấn luyện viên theo cấp, một tháng: ước tính */
  SY.COACH = [{ t: ['Trợ lý huấn luyện viên đội trẻ', 'Youth team assistant coach'], v: 11 * T }, { t: ['Huấn luyện viên đội trẻ', 'Youth team coach'], v: 18 * T }, { t: ['Trợ lý đội một', 'First-team assistant coach'], v: 35 * T }, { t: ['Huấn luyện viên trưởng', 'Head coach'], v: 85 * T }];
  SY.spCoach = function (S) { const s = S.sp; if (!s || !s.end || s.co || S.ret || !SY.canWork(S) || SY.spOff(S)) return null; if (S.job) SY.leaveJob(S, 'quit'); s.co = s.lic ? 2 : 1; S.hist.push({ k: 'sport', s: s.s, co: 1, a: S.age, z: null }); s.h = S.hist.length - 1; const t = X('Bạn bắt đầu nghề huấn luyện: {n}, khoảng {v} một tháng.', 'You start coaching: {n}, about {v} a month.', { n: SY.low(SY.COACH[s.co - 1].t), v: M(SY.COACH[s.co - 1].v) }); log(S, t, 'work'); return { t }; };
  SY.spCoachEnd = function (S, quiet) { const s = S.sp; if (!s || !s.co) return null; closeH(S); s.co = 0; s.coz = S.age; const t = ['Bạn thôi nghề huấn luyện, giữ lại cái còi.', 'You give up coaching and keep the whistle.']; if (!quiet) log(S, t, 'work'); return { t }; };
  function coachYear(S, g, s) {
    if (S.job || S.mil || S.abroad || S.jail || S.ret || SY.spOff(S) || S.age > 68) return SY.spCoachEnd(S);
    const C = SY.COACH[s.co - 1], w = C.v * (0.9 + rnd(S) * 0.25), y = law.payYear({ si: w, extra: 0, zone: SY.prov(S).zone, deps: SY.deps(S) }, w); S.cash += y.net; S.tot.gross += y.gross; S.tot.tax += y.tax; S.tot.ins += y.ins; SY.siAdd(S, y.month.base, 1, y.month.baseTN); s.last = { a: S.age, rev: y.gross, cost: 0, tax: y.tax, ins: y.ins, net: y.net }; s.sum += y.net; s.coy = (s.coy || 0) + 1;
    log(S, X('Lương huấn luyện cả năm thực nhận {n}.', 'Coaching income for the year, after tax: {n}.', { n: M(y.net) }), 'work');
    if (s.co === 4 && chance(S, 0.2)) { s.co = 3; g.fx({ joy: -10, rep: -2 }); S.d = null; log(S, ['Đội thua sáu trận liền. Ban lãnh đạo khẳng định tin tưởng bạn tuyệt đối vào thứ Sáu, và thay bạn vào thứ Hai.', 'Six defeats in a row. The board expresses full confidence in you on Friday and replaces you on Monday.'], 'work'); }
    else if (s.co < 4 && s.coy > 1 && chance(S, clamp(0.09 + (S.st.iq - 50) / 260 + (S.st.rep - 50) / 260 + (s.lic ? 0.06 : 0) + (s.nat ? 0.04 : 0) + [0.05, 0, -0.06][s.co - 1], 0.02, 0.35))) { s.co++; g.fx({ joy: 9, rep: 2 }); if (s.co === 4) g.ach('hlvtruong'); S.d = null; log(S, X('Bạn được giao việc mới: {n}.', 'You are given a new job: {n}.', { n: SY.low(SY.COACH[s.co - 1].t) }), 'work'); }
  }
  SY.spTitle = s => s.co ? SY.COACH[s.co - 1].t : SY.cap(K[s.s].u);
  SY.spLine = function (S) { const s = S.sp, u = SY.spTitle(s); return s.co ? [u[0] + ' · ' + K[s.s].t[0], u[1] + ' · ' + K[s.s].t[1]] : s.cl ? X('{u} · {l}, {p}', '{u} · {l}, {p}', { u, l: L[s.cl.id].t, p: place(s.cl) }) : X('{u} · hạng {r} thế giới', '{u} · world No. {r}', { u, r: SY.spRank(s) || 0 }); };
  SY.addAct({ id: 'thethao', cat: 'hp', a: [6, 22], pan: 'sport', free: 1, if: S => !S.sp && Object.keys(K).some(k => !SY.spStartOff(S, k)), l: ['Theo nghiệp thể thao', 'Take up a sport seriously'], s: ['Bóng đá, bóng rổ, quần vợt, cầu lông, môn SEA Games, esports', 'Football, basketball, tennis, badminton, SEA Games sports, esports'], f: () => null });
})(globalThis.SY = globalThis.SY || {});
