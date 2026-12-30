/* Sơ Yếu Lý Lịch: what a business sells. Input quality, output, price, advertising, this year's demand and the rivals. Pure logic.
   b.pd = { in: hạng đầu vào 0-3, out: sản lượng % so với bình thường (0: theo nhu cầu), px: giá bán % so với giá thị trường, mk: quảng cáo 0-3, ch: kênh 0-2 }
   b.mt = { d: sức mua, ta: khách chuộng rẻ (-1) hay chuộng chất lượng (1), ch: kênh khách hay xem, rv: [{ n, p, q }] ba đối thủ }
   Mọi hệ số ở đây là thông số trò chơi. Để nguyên mặc định thì kết quả như một cơ sở bình thường. */
(function (SY) {
  'use strict';
  const { clamp, rn, rnd, chance, ri, X, log } = SY;
  /* đơn vị bán, giá thị trường (ước tính), tỷ trọng chi phí đầu vào trong giá bán (ước tính) */
  const PRD = SY.PRD = {
    pho: [['bát phở', 'bowls of phở'], 45e3, 0.42], cafe: [['ly cà phê', 'cups of coffee'], 35e3, 0.3], taphoa: [['lượt mua', 'purchases'], 60e3, 0.72], online: [['đơn hàng', 'orders'], 220e3, 0.68],
    toc: [['lượt khách', 'customer visits'], 120e3, 0.2], homestay: [['đêm phòng', 'room nights'], 650e3, 0.2], suaxe: [['lượt sửa xe', 'repairs'], 180e3, 0.4], farm: [['tạ nông sản', 'quintals of produce'], 2.5e6, 0.5],
    trasua: [['ly trà sữa', 'cups of bubble tea'], 42e3, 0.32], giatla: [['ký đồ giặt', 'kilos of laundry'], 20e3, 0.25], gym: [['thẻ tập tháng', 'monthly passes'], 450e3, 0.15], karaoke: [['giờ hát', 'room hours'], 220e3, 0.2],
    nhathuoc: [['đơn thuốc', 'prescriptions'], 110e3, 0.65], lopthem: [['suất học một tháng', 'student months'], 800e3, 0.15], daythem: [['suất học một tháng', 'student months'], 1.1e6, 0.3],
    phongmach: [['lượt khám', 'consultations'], 250e3, 0.2], banhmi: [['ổ bánh mì', 'loaves of bánh mì'], 25e3, 0.48], nail: [['lượt khách', 'customer visits'], 200e3, 0.22], thucung: [['lượt chăm thú cưng', 'pet visits'], 280e3, 0.35],
    studio: [['buổi chụp', 'photo sessions'], 2.5e6, 0.25], pickle: [['giờ thuê sân', 'court hours'], 160e3, 0.12], ruaxe: [['lượt rửa xe', 'car washes'], 90e3, 0.22],
    phanmem: [['tháng công kỹ sư', 'engineer months'], 45e6, 0.35], xaydung: [['mét vuông sàn', 'square metres built'], 6.5e6, 0.68], xuatkhau: [['container hàng', 'containers'], 900e6, 0.75], trungtam: [['khóa học', 'courses sold'], 5e6, 0.3],
    truyenthong: [['chiến dịch', 'campaigns'], 180e6, 0.45], thucpham: [['thùng sản phẩm', 'cases'], 320e3, 0.62], logistics: [['đơn giao', 'deliveries'], 32e3, 0.6], maymac: [['áo sơ mi', 'shirts'], 110e3, 0.62],
    nhahang: [['bữa ăn', 'meals'], 260e3, 0.4], noithat: [['bộ nội thất', 'furniture sets'], 28e6, 0.55], phongkham: [['lượt khám', 'consultations'], 450e3, 0.25], luyenthi: [['khóa luyện thi', 'exam courses'], 4.5e6, 0.3],
    ai: [['nghìn tài khoản dùng một tháng', 'thousand user months'], 60e6, 0.4], chip: [['tháng công kỹ sư chip', 'chip engineer months'], 75e6, 0.35], game: [['nghìn lượt mua trong game', 'thousand in-game purchases'], 45e6, 0.3],
    dienmat: [['bộ điện mặt trời mái nhà', 'rooftop solar sets'], 75e6, 0.66], luhanh: [['suất tour', 'tour seats'], 4.2e6, 0.68], mypham: [['sản phẩm', 'items'], 240e3, 0.4], nongsan: [['tạ rau quả', 'quintals of vegetables'], 4e6, 0.5],
    khachsan: [['đêm phòng', 'room nights'], 1.3e6, 0.22], duhoc: [['hồ sơ du học', 'student files'], 35e6, 0.25]
  };
  const IN = SY.PIN = [[['Rẻ nhất', 'Cheapest'], 0.85, 0.97, -1.6], [['Loại thường', 'Standard'], 1, 1, 0], [['Loại tốt', 'Good'], 1.2, 0.985, 0.8], [['Hạng nhất', 'Premium'], 1.5, 0.95, 1.6]];
  SY.PMK = [['Không', 'None'], ['Ít', 'Light'], ['Vừa', 'Medium'], ['Rầm rộ', 'Heavy']]; SY.PCH = [['Mạng xã hội', 'Social media'], ['Biển hiệu, báo đài', 'Signs and press'], ['Người nổi tiếng', 'Influencers']];
  const MKC = [0, 0.03, 0.075, 0.13], MKD = [1, 1.02, 1.045, 1.065], MKG = SY.PMKG = [0, 0.025, 0.05, 0.065], KAP = 1.2;
  /* ngành AI: ba hướng làm. m biên lãi, g tốc độ lớn, f khả năng gặp biến cố */
  SY.DIR = [
    { t: ['Làm ứng dụng trên mô hình của hãng khác', "Apps on other companies' models"], s: ['Ra sản phẩm nhanh, ít vốn, phụ thuộc giá của họ', 'Quick to launch and cheap, but tied to their prices'], min: 0 },
    { t: ['Tinh chỉnh mô hình mở cho tiếng Việt', 'Tune open models for Vietnamese'], s: ['Cần sức khỏe công ty từ 55 mới lãi hơn hướng đầu', 'Beats the first road only with business health of 55 or more'], min: 5e9 },
    { t: ['Tự huấn luyện mô hình lớn', 'Train a large model of your own'], s: ['Tốn máy tính khủng khiếp. Lỗ dài, chỉ lãi lớn khi công nghệ từ 4/5 và sức khỏe từ 65', 'Burns through computing power. Long losses, and big profit only with technology at 4 of 5 and health of 65'], min: 1e11 }
  ];
  const dirK = SY.dirK = b => b.dir === undefined ? { m: 1, g: 0, f: 1 } : b.dir === 0 ? { m: 1, g: 0.01, f: 1 } : b.dir === 1 ? { m: b.q >= 55 ? 1.15 : 0.8, g: 0.02, f: 1.1 } : { m: b.q >= 65 && (b.tech || 0) >= 4 ? 1.7 : -0.3, g: 0.06, f: 1.5 };
  SY.dirOff = (S, b, d) => b.dir === d ? null : S.yr['dir' + SY.bizKey(b)] ? ['Mỗi năm đổi hướng một lần', 'One change of direction a year'] : SY.opBase(b) + (b.fund || 0) < SY.DIR[d].min ? X('Cần vốn từ {v}', 'Needs capital of {v}', { v: SY.M(SY.DIR[d].min) }) : null;
  SY.setDir = function (S, b, d) { if (!SY.bizT(b).ai || !SY.DIR[d] || b.dir === d || SY.dirOff(S, b, d) || S.q.length) return null; b.dir = d; if (b.y) b.q = clamp(b.q - 6); S.yr['dir' + SY.bizKey(b)] = 1; const t = X('Công ty AI của bạn chọn hướng: {d}.', 'Your AI company picks its road: {d}.', { d: SY.low(SY.DIR[d].t) }); log(S, t, 'work'); return { t }; };

  const RV = [['Chỗ lâu năm trong vùng', 'The long-established one'], ['Chuỗi lớn nhiều vốn', 'The big, well-funded chain'], ['Tay mới nổi trên mạng', 'The online newcomer']];
  SY.prodFix = function (b) {
    if (!b.pd) { b.pd = { in: 1, out: 0, px: [92, 100, 110][b.pr === undefined ? 1 : b.pr], mk: b.mk || 0, ch: 0 }; delete b.pr; delete b.mk; }
    if (!b.mt) b.mt = { d: 1, ta: 0, ch: 0, rv: [{ p: 1, q: 1 }, { p: 0.95, q: 1 }, { p: 1.05, q: 1 }] };
    return b;
  };
  SY.rivalName = i => RV[i]; const spec = SY.prodOf = b => PRD[SY.bizT(b).id];
  const LIM = { in: [0, 3], out: [0, 150], px: [60, 180], mk: [0, 3], ch: [0, 2] };
  SY.setProd = function (b, k, v) { if (!LIM[k] || b.off || !Number.isFinite(v)) return null; SY.prodFix(b).pd[k] = k === 'out' && v < 40 ? 0 : clamp(Math.round(v), LIM[k][0], LIM[k][1]); return { ok: true }; };
  const rivalK = (b, e) => { const a = b.mt.rv.reduce((s, r) => s + r.p / IN[r.q][1], 0) / b.mt.rv.length; return Math.pow(a, Math.min(e, 2.2) * 0.5); };
  /* sức mua tăng giảm bao nhiêu so với năm thường, đã tính đối thủ, quảng cáo, giá và hạng đầu vào. 1 là như thường */
  function demand(b, pd, D) {
    const v = spec(b)[2], e = 1 / (1 - v), q = IN[pd.in], R = q[2] * (1 + 0.06 * b.mt.ta * (pd.in - 1)), k = q[1], hot = pd.mk && pd.ch === b.mt.ch ? 1 + 0.012 * pd.mk : 1;
    return b.mt.d * rivalK(b, e) * R * Math.pow(k, e - 1) * Math.pow(pd.px / 100, -e) * MKD[pd.mk] * hot * (1 + D.dem);
  }
  /* một năm bán hàng, tính theo tỷ lệ trên doanh thu lúc bình thường. mar: biên lãi khi mọi thứ bình thường; z: sai số của nhu cầu */
  const sales = SY.sales = function (b, mar, pd, z) {
    pd = pd || b.pd; const D = SY.dealSum ? SY.dealSum(b) : { disc: 0, vol: 0, pp: 1, dem: 0, fee: 0, kap: 0 }, v = spec(b)[2], p = pd.px / 100, dem = demand(b, pd, D) * Math.exp(z || 0), kap = KAP + D.kap, c = v * IN[pd.in][1] * (1 - D.disc);
    const made = pd.out ? Math.min(pd.out / 100, kap + 0.3) : Math.min(kap, dem + D.vol), ord = Math.min(D.vol, made), sold = Math.min(dem, made - ord), waste = Math.max(0, made - ord - sold), over = Math.max(0, made - kap);
    const rev = sold * p + ord * D.pp, mkc = MKC[pd.mk] * (1 - v), cost = c * (made + 0.25 * over - 0.4 * waste), fixed = 1 - v - mar;
    return { dem, made, sold, ord, waste, rev, mkc, late: D.vol - ord, miss: Math.max(0, dem - sold), pro: rev - cost - mkc - fixed - D.fee, inc: c * made };
  };
  SY.rev0 = (S, b) => b.cap * SY.bizT(b).turn * b.g * (0.8 + b.q / 250) * SY.clinicK(S, b) * SY.shockBiz(S, b);
  /* phần doanh thu phải nộp thuế tiêu thụ đặc biệt */
  const sctK = b => { const r = SY.bizT(b).sct || 0; return r / (1 + r); };
  /* dự báo cho màn hình: theo sức khỏe và quy mô hiện tại, chưa trừ thuế, lãi vay */
  SY.prodEst = function (S, b, pd) {
    pd = Object.assign({}, SY.prodFix(b).pd, pd); const R = SY.rev0(S, b), r0 = R * (b.cr ? 0.7 : 1), x = sctK(b), mar = SY.marOf(S, b), s = sales(b, mar, pd), u = r0 / spec(b)[1], h = sales(b, mar, pd, 0.12), l = sales(b, mar, pd, -0.12), r = v => Math.round(v / 1e6) * 1e6;
    for (const o of [s, h, l]) o.pro -= x * o.rev;
    const o = { price: Math.round(spec(b)[1] * pd.px / 100 / 500) * 500, dem: Math.round(u * s.dem), made: Math.round(u * s.made), sold: Math.round(u * (s.sold + s.ord)), waste: Math.round(u * s.waste), miss: Math.round(u * s.miss), rev: r(r0 * s.rev), profit: r(r0 * s.pro), lo: r(r0 * Math.min(l.pro, h.pro, s.pro)), hi: r(r0 * Math.max(l.pro, h.pro, s.pro)), mk: r(r0 * s.mkc), inc: r(r0 * s.inc), sct: r(r0 * x * s.rev) };
    /* đang gặp biến cố: hoặc gượng dậy và bán như thường, hoặc lỗ thêm một năm (5 đến 14% doanh thu) */
    if (b.cr) Object.assign(o, { cr: SY.upP(b), ok: r(R * s.pro), bad: r(-r0 * s.rev * (0.095 + x)), lo: r(-r0 * s.rev * (0.14 + x)), hi: r(R * Math.max(l.pro, h.pro, s.pro)) }), o.profit = o.bad;
    return o;
  };
  /* kế toán thử các mức giá, giữ nguyên những lựa chọn khác */
  SY.prodBest = function (S, b) { let best = 100, m = -1e18; const mar = SY.marOf(S, b), x = sctK(b); SY.prodFix(b); for (let px = 60; px <= 180; px += 5) { const s = sales(b, mar, Object.assign({}, b.pd, { px })); const v = s.pro - x * s.rev; if (v > m + 1e-6) { m = v; best = px; } } return best; };
  /* sức khỏe và tốc độ lớn chịu ảnh hưởng của cách bán hàng năm nay */
  SY.prodQ = b => { const pd = b.pd, k = IN[pd.in]; return k[3] + clamp((1 - pd.px / 100 / k[1]) * 7, -2.2, 1); };
  SY.prodG = (b, s) => MKG[b.pd.mk] + clamp((s.sold - 1) * 0.06, -0.03, 0.03);
  /* thị trường năm sau: gọi một lần mỗi năm */
  SY.prodYear = function (S, b, s) {
    const m = b.mt, r2 = v => Math.round(v * 100) / 100, ai = SY.bizT(b).ai, low = b.pd.px / 100 < 0.92 * Math.min(1, IN[b.pd.in][1]);
    m.d = r2(clamp(Math.exp(Math.log(m.d) * 0.5 + rn(S) * 0.055), 0.84, 1.18)); m.ta = r2(clamp(m.ta * 0.5 + rn(S) * 0.45, -1, 1)); m.ch = ri(S, 0, 2);
    let cut = 0; m.rv.forEach((r, i) => { if (chance(S, 0.08)) r.q = ri(S, 0, 3); const k = IN[r.q][1]; r.p = r.p + (k * (ai ? 0.95 : 1) - r.p) * 0.5 + rn(S) * 0.035; if (low && chance(S, 0.6)) { r.p = Math.min(r.p, Math.max(0.72, b.pd.px / 100)); cut = 1; } r.p = r2(clamp(r.p, 0.65, 1.7)); });
    if (cut && !b.off) log(S, X('Thấy {n} bán rẻ, đối thủ cũng hạ giá theo.', 'Seeing the {n} sell cheap, rivals cut their prices too.', { n: SY.low(SY.bizName(b)) }), 'work');
    if (s && s.miss > 0.15) b.q = clamp(b.q - 1);
  };
  SY.prodOpen = function (S, b) { SY.prodFix(b); b.mt = { d: Math.round(clamp(1 + rn(S) * 0.05, 0.9, 1.1) * 100) / 100, ta: Math.round(clamp(rn(S) * 0.5, -1, 1) * 100) / 100, ch: ri(S, 0, 2), rv: [1, 1, 1].map((x, i) => { const q = [1, 2, 0][i]; return { p: Math.round((IN[q][1] + rn(S) * 0.04) * 100) / 100, q }; }) }; if (SY.bizT(b).ai) b.dir = 0; };

  /* ---------- software company tax ---------- */
  /* doanh nghiệp sản xuất phần mềm lập mới: 10% trong 15 năm, miễn 4 năm, giảm một nửa 9 năm tiếp theo (Luật 67/2025/QH15). Ở đây đếm từ năm đầu có lãi; công ty AI, thiết kế chip được coi là đủ điều kiện (cách rút gọn của trò chơi) */
  SY.citOf = function (b, rev, profit) { if (!b.sw || profit <= 0) return SY.citTax(rev, profit); const n = b.ty || 0; return n < 4 ? 0 : Math.min(SY.citTax(rev, profit), Math.round(profit * (n < 13 ? 0.05 : n < 15 ? 0.1 : 1))); };
  /* vì sao năm đó thuế thấp: l là sổ một năm, l.ty là năm có lãi thứ mấy. Bản lưu cũ chưa ghi thì lấy từ cơ sở b */
  SY.citNote = function (l, b) {
    const n = l.ty || (b && b.sw && l.profit > 0 ? b.ty : 0) || 0; if (!n || n > 15 || (n > 4 && !l.tax)) return null;
    return n < 5 ? X('Miễn thuế phần mềm, năm {n}/4', 'Software tax exemption, year {n}/4', { n }) : n < 14 ? X('Giảm một nửa thuế phần mềm, năm {n}/9', 'Half software tax, year {n}/9', { n: n - 4 }) : X('Thuế phần mềm 10%, năm {n}/15', 'Software tax rate of 10%, year {n}/15', { n });
  };
})(globalThis.SY = globalThis.SY || {});
