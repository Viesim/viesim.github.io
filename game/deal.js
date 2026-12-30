/* Sơ Yếu Lý Lịch: working with other firms. Offers, haggling, contracts that run for years, partners who do not pay, and one kind of deal that is a crime. Pure logic.
   b.of = lời mời đang chờ, b.dl = hợp đồng đang chạy: { k, n, y số năm còn lại, ... }. Tỷ lệ đều tính trên doanh thu lúc bình thường. Thông số trò chơi, trừ mức phạt 8% và mức phạt cạnh tranh */
(function (SY) {
  'use strict';
  const { clamp, rnd, chance, pick, ri, X, M, log } = SY, m6 = v => Math.round(v / 1e6) * 1e6, low = t => SY.low(t), pc = v => SY.num(Math.round(v * 1000) / 10);
  const DEAL = SY.DEAL = {
    cung: { t: ['Hợp đồng cung ứng dài hạn', 'Long-term supply contract'], who: [['Một nhà cung cấp trong nước', 'A domestic supplier'], ['Một nhà nhập khẩu lớn', 'A large importer'], ['Một hợp tác xã', 'A cooperative']] },
    don: { t: ['Đơn hàng lớn', 'Big order'], who: [['Một tập đoàn bán lẻ', 'A retail group'], ['Một khách hàng nước ngoài', 'A customer abroad'], ['Một công ty có 2.000 nhân viên', 'A firm with 2,000 staff'], ['Một công ty mới thành lập', 'A brand new company']] },
    phoi: { t: ['Hợp đồng phân phối', 'Distribution contract'], who: [['Một nền tảng đặt hàng trên mạng', 'An online ordering platform'], ['Một nhà phân phối có mặt ở 20 tỉnh', 'A distributor in 20 provinces'], ['Một hệ thống đại lý', 'A network of dealers']] },
    cm: { t: ['Cùng quảng bá', 'Joint promotion'], who: [['Một thương hiệu bạn hay thấy ở sân bay', 'A brand you see at airports'], ['Một ngân hàng muốn tặng mã giảm giá', 'A bank that wants to give out vouchers']] },
    gc: { t: ['Thuê ngoài gia công', 'Outsourcing'], who: [['Một xưởng còn trống nửa công suất', 'A workshop running half empty'], ['Một đội làm thuê trọn gói', 'A contract crew']] },
    rd: { t: ['Hợp tác nghiên cứu', 'Joint research'], co: 1, who: [['Một trường đại học', 'A university'], ['Một viện nghiên cứu', 'A research institute']] },
    jv: { t: ['Góp vốn liên doanh', 'Joint venture'], co: 1, who: [['Một đối tác nước ngoài', 'A foreign partner'], ['Một công ty cùng ngành', 'A firm in your trade']] },
    gia: { t: ['Thỏa thuận cùng giữ giá', 'A pact to keep prices up'], bad: 1, who: [['Ba đối thủ, trong một phòng ăn kín', 'Three rivals, in a private dining room']] }
  };
  /* tên nơi hợp tác khi đứng giữa câu */
  const NONE = { disc: 0, vol: 0, pp: 1, dem: 0, fee: 0, kap: 0 };
  SY.dealSum = function (b) {
    if (!b.dl || !b.dl.length) return NONE; const r = Object.assign({}, NONE); let val = 0;
    for (const d of b.dl) { if (d.k === 'cung') r.disc += d.disc; else if (d.k === 'don') { r.vol += d.vol; val += d.vol * d.pp; } else if (d.k === 'phoi') { r.dem += d.dem; r.fee += d.fee; } else if (d.k === 'cm') { r.dem += d.dem; r.fee += d.fee; } else if (d.k === 'gc') { r.kap += 0.4; r.fee += d.fee; } }
    if (r.vol) r.pp = val / r.vol; return r;
  };
  const r3 = v => Math.round(v * 1000) / 1000;
  /* rút ngẫu nhiên điều khoản của một lời mời. mv: tỷ lệ phần đóng góp của ngành, để ngành lãi mỏng nhận mức hợp với nó */
  function make(S, b, k) {
    const cv = 1 - SY.prodOf(b)[2], o = { k, n: ri(S, 0, DEAL[k].who.length - 1) }, u = rnd(S);
    if (k === 'cung') { o.y = 3; o.disc = r3(0.03 + 0.05 * u); o.min = 0.8; }
    else if (k === 'don') { o.y = ri(S, 1, 2); o.vol = r3(0.12 + 0.28 * u); o.pp = r3(1 - cv * (0.1 + 0.4 * rnd(S))); o.risk = r3(o.n === 3 ? 0.15 + 0.15 * rnd(S) : 0.02 + 0.06 * rnd(S)); }
    else if (k === 'phoi') { o.y = 3; o.dem = r3(0.06 + 0.08 * u); o.fee = r3(o.dem * cv * (0.45 + 0.6 * rnd(S))); }
    else if (k === 'cm') { o.y = 1; o.dem = r3(0.04 + 0.06 * u); o.fee = r3(o.dem * cv * (0.4 + 0.7 * rnd(S))); }
    else if (k === 'gc') { o.y = 2; o.fee = r3(cv * (0.01 + 0.02 * u)); }
    else if (k === 'rd') { o.y = 2; o.c = Math.max(20e6, m6(b.cap * Math.max(1, b.g) * (0.06 + 0.06 * u))); o.p = r3(0.5 + 0.35 * rnd(S)); }
    else if (k === 'jv') { o.y = 5; o.c = Math.max(100e6, m6(b.cap * Math.max(1, b.g) * (0.15 + 0.2 * u))); o.r = r3(0.03 + 0.11 * rnd(S)); }
    else o.y = 3;
    return o;
  }
  const kinds = b => Object.keys(DEAL).filter(k => !DEAL[k].bad && (!DEAL[k].co || SY.isCo(b)) && !(b.dl || []).some(d => d.k === k));
  SY.dealWho = o => DEAL[o.k].who[o.n];
  /* điều khoản bằng lời */
  SY.dealText = function (S, b, o) {
    const r0 = SY.rev0(S, b);
    if (o.k === 'cung') return X('Đầu vào rẻ hơn {p}% trong {y} năm. Bán dưới 80% mức thường thì vẫn phải trả tiền phần hàng đã hẹn mua.', 'Inputs {p}% cheaper for {y} years. If you sell under 80% of normal, you still pay for what you promised to buy.', { p: pc(o.disc), y: o.y });
    if (o.k === 'don') return X('Mua thêm {v}% sản lượng thường, trả {p}% giá thị trường, khoảng {m} một năm, trong {y} năm. Khả năng trả tiền: {r}.', 'Buys an extra {v}% of normal output at {p}% of the market price, about {m} a year, for {y} years. Likely to pay: {r}.', { v: pc(o.vol), p: pc(o.pp), m: M(m6(r0 * o.vol * o.pp)), y: o.y, r: o.risk < 0.045 ? ['tốt', 'good'] : o.risk < 0.1 ? ['khá', 'fair'] : ['không rõ', 'unclear'] });
    if (o.k === 'phoi') return X('Thêm {d}% khách trong {y} năm, phí khoảng {f} một năm.', '{d}% more demand for {y} years, for about {f} a year in fees.', { d: pc(o.dem), y: o.y, f: M(m6(r0 * o.fee)) });
    if (o.k === 'cm') return X('Thêm {d}% khách trong một năm, phần chi của bạn khoảng {f}.', '{d}% more demand for one year; your share of the cost is about {f}.', { d: pc(o.dem), f: M(m6(r0 * o.fee)) });
    if (o.k === 'gc') return X('Công suất tối đa tăng từ 120% lên 160% trong {y} năm, phí khoảng {f} một năm. Hợp khi khách đông hơn sức làm.', 'Top capacity rises from 120% to 160% for {y} years, for about {f} a year. Useful when demand outruns you.', { y: o.y, f: M(m6(r0 * o.fee)) });
    if (o.k === 'rd') return X('Bỏ {c}, sau {y} năm có {p}% khả năng ra công nghệ mới: công nghệ tăng 2 mức, quy mô tăng 10%.', 'Costs {c}. After {y} years there is a {p}% chance of new technology: up 2 levels, and 10% more size.', { c: M(o.c), y: o.y, p: pc(o.p) });
    if (o.k === 'jv') return X('Góp {c} trong {y} năm. Mỗi năm chia lãi, có năm lỗ; cuối kỳ nhận lại phần vốn, có thể ít hơn hoặc nhiều hơn.', 'Put in {c} for {y} years. Profit is shared yearly, some years at a loss; at the end you get your stake back, worth less or more.', { c: M(o.c), y: o.y });
    return ['Cùng tăng giá, không ai phá giá. Đây là hành vi luật cạnh tranh cấm: phạt 1% tới 10% doanh thu và tịch thu khoản lãi có được.', 'Everyone raises prices and nobody undercuts. Competition law forbids it: a fine of 1% to 10% of revenue, and the gains are confiscated.'];
  };
  /* lời mời mới mỗi năm */
  SY.dealYear = function (S, b) {
    b.of = []; if (b.off || !b.y || S.jail || S.abroad) return; const L = kinds(b), n = (chance(S, clamp(0.35 + (b.q - 50) / 120 + (S.st.rep - 50) / 200, 0.1, 0.85)) ? 1 : 0) + (chance(S, 0.2) ? 1 : 0);
    for (let i = 0; i < n && L.length; i++) b.of.push(make(S, b, L.splice(ri(S, 0, L.length - 1), 1)[0]));
    if (chance(S, 0.05) && !(b.dl || []).some(d => d.k === 'gia')) b.of.push(make(S, b, 'gia'));
  };
  const key = (b, k) => 'dl_' + k + SY.bizKey(b), up = (S, b) => (S.d = null, b);
  SY.DLMAX = 4;
  SY.dealOff = (S, b, o) => b.off ? ['Bạn không còn điều hành cơ sở này', 'You no longer run this business'] : (b.dl || []).length >= SY.DLMAX ? ['Chỉ theo được bốn hợp đồng cùng lúc', 'You can keep up with four contracts at most'] : (b.dl || []).some(d => d.k === o.k) ? ['Đang có một hợp đồng cùng loại', 'You already have a contract of this kind'] : o.c && (SY.payer(b) ? b.fund : S.cash + S.inv.dep) < o.c ? X('Cần {v}', 'Needs {v}', { v: M(o.c) }) : null;
  SY.dealSign = function (S, b, i) {
    const o = b && b.of && b.of[i]; if (!o || SY.dealOff(S, b, o) || S.q.length) return null; const g = SY.G(S); b.of.splice(i, 1); const pay = SY.payer(b); /* chủ bỏ tiền túi vào liên doanh của công ty: là góp thêm vốn */ if (o.k === 'jv' && !pay) SY.ownerIn(S, b, o.c, 1); if (o.c) { if (pay || o.k === 'jv') { b.fund -= o.c; b.eq = Math.max(1, b.eq - o.c); b.val = Math.max(1, Math.round(b.val - (o.k === 'jv' ? 0.4 : 1) * o.c * b.own)); } else g.pay(o.c); }
    delete o.hg; o.y0 = o.y; (b.dl = b.dl || []).push(o); S.fl.deals = (S.fl.deals || 0) + 1; if (S.fl.deals >= 10) g.ach('doitac');
    const t = o.k === 'gia' ? ['Bốn người bắt tay trong phòng kín và không ai viết gì ra giấy. Ai cũng biết vì sao.', 'Four people shake hands in a closed room. Nobody writes anything down, and everyone knows why.'] : X('{n} ký {k} với {w}, thời hạn {y} năm.', '{n} signs a {k} with {w} for {y} years.', { n: SY.bizName(b), k: low(DEAL[o.k].t), w: low(SY.dealWho(o)), y: o.y });
    up(S, b); log(S, t, 'work'); return { t };
  };
  SY.haggleP = (S, b) => clamp(0.42 + (S.st.iq - 65) / 160 + (S.st.rep - 50) / 220 + (b.q - 50) / 260, 0.1, 0.85);
  SY.dealHaggle = function (S, b, i) {
    const o = b && b.of && b.of[i]; if (!o || o.hg || DEAL[o.k].bad || S.q.length) return null; o.hg = 1;
    if (chance(S, SY.haggleP(S, b))) {
      if (o.k === 'cung') o.disc = r3(o.disc + 0.015); else if (o.k === 'don') o.pp = r3(o.pp + (1 - SY.prodOf(b)[2]) * 0.12); else if (o.fee) o.fee = r3(o.fee * 0.75); else if (o.k === 'rd') o.c = m6(o.c * 0.8); else if (o.k === 'jv') o.r = r3(o.r + 0.02);
      return { t: ['Bạn uống hết ba ấm trà và không nói câu nào thừa. Họ nhượng một bước.', 'Three pots of tea later, without one wasted word from you, they give ground.'] };
    }
    if (chance(S, 0.5)) { b.of.splice(i, 1); return { t: ['Họ xem đồng hồ, bắt tay rất chặt và không bao giờ gọi lại.', 'They look at the time, shake your hand firmly and never call again.'] }; }
    return { t: ['Họ giữ nguyên giá, nhưng khen bạn kiên trì.', 'They do not move on price, but they admire your persistence.'] };
  };
  SY.dealDrop = function (S, b, i) { if (!b || !b.of || !b.of[i]) return null; const o = b.of.splice(i, 1)[0]; if (DEAL[o.k].bad) S.st.rep = clamp(S.st.rep + 1); return { t: DEAL[o.k].bad ? ['Bạn đứng dậy trước khi món chính ra. Cạnh tranh thì mệt, nhưng ngủ ngon.', 'You get up before the main course. Competing is tiring, but you sleep well.'] : ['Bạn từ chối lịch sự. Họ để lại danh thiếp.', 'You decline politely. They leave a business card.'] }; };
  /* tự đi tìm đối tác: mỗi năm một lần cho mỗi cơ sở */
  SY.seekP = (S, b) => clamp(0.4 + (b.q - 50) / 110 + (S.st.rep - 50) / 160 + Math.min(0.12, b.g * 0.01), 0.08, 0.92);
  SY.seekOff = (S, b, k) => b.off ? ['Bạn không còn điều hành cơ sở này', 'You no longer run this business'] : !b.y ? ['Hãy chạy một năm đã', 'Run it for a year first'] : S.yr[key(b, 'tim')] ? ['Năm nay đã đi tìm rồi', 'You have already looked this year'] : !kinds(b).includes(k) ? ['Đang có, hoặc chỉ công ty mới làm được', 'Already in place, or only for companies'] : null;
  SY.dealSeek = function (S, b, k) {
    if (!b || !DEAL[k] || SY.seekOff(S, b, k) || S.q.length) return null; S.yr[key(b, 'tim')] = 1;
    if (!chance(S, SY.seekP(S, b))) return { t: ['Bạn gặp mười hai nơi, phát hết hộp danh thiếp và về với một cây bút khuyến mãi.', 'You meet twelve firms, hand out a whole box of cards and come home with a promotional pen.'] };
    b.of = (b.of || []).filter(o => o.k !== k); b.of.push(make(S, b, k)); return { t: X('{w} muốn nói chuyện. Lời mời nằm trong mục Hợp đồng.', '{w} wants to talk. The offer is under Contracts.', { w: SY.dealWho(b.of[b.of.length - 1]) }) };
  };
  /* bỏ ngang: phạt 8% giá trị phần nghĩa vụ bị vi phạm, mức trần của Luật Thương mại 2005 */
  const worth = (S, b, d) => SY.rev0(S, b) * (d.k === 'don' ? d.vol * d.pp : d.k === 'cung' ? SY.prodOf(b)[2] * 0.8 : d.fee || 0) * d.y;
  SY.breakFee = (S, b, d) => ['rd', 'jv', 'gia'].includes(d.k) ? 0 : m6(worth(S, b, d) * 0.08);
  SY.dealBreak = function (S, b, i) {
    const d = b && b.dl && b.dl[i]; if (!d || S.q.length) return null; const v = SY.breakFee(S, b, d), g = SY.G(S); b.dl.splice(i, 1); if (v) { SY.firmPay(S, b, v, g); g.fx({ rep: -2 }); }
    let back = 0; if (d.k === 'jv') { back = m6(d.c * 0.6); if (SY.isCo(b)) { b.fund += back; b.eq += back; } else S.cash += back; }
    const t = d.k === 'gia' ? ['Bạn rút khỏi thỏa thuận giữ giá. Ba người kia không gọi nữa, và bạn thấy nhẹ người.', 'You leave the price pact. The other three stop calling, and you feel lighter.'] : back ? X('Bạn rút sớm khỏi liên doanh, nhận lại {v}.', 'You leave the joint venture early and get {v} back.', { v: M(back) }) : v ? X('{n} chấm dứt hợp đồng trước hạn và trả {v} tiền phạt.', '{n} ends the contract early and pays a {v} penalty.', { n: SY.bizName(b), v: M(v) }) : X('{n} dừng hợp tác.', '{n} ends the partnership.', { n: SY.bizName(b) });
    up(S, b); log(S, t, 'work'); return { t };
  };
  /* gọi trong năm, sau khi biết đã bán được bao nhiêu. Trả về tiền cộng vào lãi (âm là mất) và khoản đối tác không trả */
  SY.dealRun = function (S, b, s, r0) {
    const out = { v: 0, pen: 0, bad: 0, jv: 0 }; if (!b.dl || !b.dl.length) return out; const nm = SY.bizName(b), say = (vi, en, p) => log(S, X(vi, en, Object.assign({ n: nm, w: undefined }, p)), 'work'), L = [];
    for (const d of b.dl) {
      d.y--; let end = d.y <= 0; const w = low(SY.dealWho(d));
      if (d.k === 'cung') { const gap = d.min - (s.sold + s.ord); if (gap > 0) { const v = m6(r0 * SY.prodOf(b)[2] * gap * 0.5); out.pen += v; if (v) say('{n} bán chậm nhưng vẫn phải trả {v} cho lượng hàng đã hẹn mua.', '{n} sells slowly but still owes {v} for the goods it promised to buy.', { v: M(v) }); } }
      else if (d.k === 'don') {
        const val = r0 * d.vol * d.pp, late = s.late > 0.02 ? Math.min(1, s.late / d.vol) : b.q < 45 && chance(S, 0.3) ? 0.6 : 0;
        if (late) { const v = m6(val * late * 0.08); out.pen += v; say('{n} giao trễ đơn hàng lớn, bị phạt hợp đồng {v}.', '{n} delivers the big order late and pays a {v} contract penalty.', { v: M(v) }); }
        if (chance(S, d.risk)) { const v = m6(val * 0.6); out.bad += v; end = true; }
      } else if (d.k === 'rd' && end) { if (chance(S, d.p)) { b.tech = Math.min(5, (b.tech || 0) + 2); b.kf = (b.kf || 1) * 1.04; b.g *= 1.1; say('Dự án nghiên cứu chung của {n} thành công. Bản báo cáo dày 300 trang, phần có ích dài nửa trang.', "{n}'s joint research works. The report has 300 pages, and the useful part is half a page."); } else say('Dự án nghiên cứu chung của {n} kết thúc bằng một hội thảo và rất nhiều bánh ngọt.', "{n}'s joint research ends with a seminar and a great deal of cake."); }
      else if (d.k === 'jv') { out.jv += m6(d.c * (d.r + SY.rn(S) * 0.07)); if (end) { const v = m6(d.c * clamp(0.85 + d.r * 2 + SY.rn(S) * 0.25, 0.3, 1.8)); if (SY.isCo(b)) { b.fund += v; b.eq += v; } else S.cash += v; say(v >= d.c ? 'Liên doanh của {n} hết hạn. Góp {c}, nhận lại {v}.' : 'Liên doanh của {n} hết hạn và hụt vốn. Góp {c}, nhận lại {v}.', v >= d.c ? "{n}'s joint venture ends. {c} went in and {v} comes back." : "{n}'s joint venture ends short. {c} went in and {v} comes back.", { c: M(d.c), v: M(v) }); } }
      else if (d.k === 'gia') {
        const v = m6(r0 * (1 - SY.prodOf(b)[2]) * 0.1); d.got = (d.got || 0) + v; out.jv += v;
        if (chance(S, 0.4)) { end = true; const f = m6(r0 * (0.03 + 0.07 * rnd(S))), all = f + d.got; out.pen += all; SY.G(S).fx({ rep: -16, joy: -12 }); b.q = clamp(b.q - 10); S.d = null; say('Cơ quan cạnh tranh có đủ bằng chứng về thỏa thuận giữ giá. {n} bị phạt {f} và tịch thu {g} tiền lãi. Tên bạn lên báo.', 'The competition authority proves the price pact. {n} is fined {f} and loses the {g} it gained. Your name is in the papers.', { f: M(f), g: M(d.got) }); }
      }
      if (!end) L.push(d); else if (!['rd', 'jv', 'gia'].includes(d.k) && !out.bad) log(S, X('Hợp đồng với {w} hết hạn. Hai bên chụp ảnh bắt tay.', 'The contract with {w} runs out. Both sides pose for a handshake photo.', { w }), 'work');
    }
    b.dl = L; out.v = out.jv - out.pen - out.bad; if (out.bad && !b.off) SY.enqueue(S, 'hd_no', { h: b.h, n: low(nm), v: M(out.bad), raw: out.bad }); return out;
  };
  /* tiền đòi được: về quỹ công ty hoặc túi chủ */
  SY.firmGet = (S, b, v) => { if (SY.isCo(b)) { b.fund = (b.fund || 0) + v; b.eq += v; } else S.cash += v; };
})(globalThis.SY = globalThis.SY || {});
