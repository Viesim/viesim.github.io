/* Sơ Yếu Lý Lịch: farming as a real way of life. Rice, vegetables, coffee, durian, shrimp; prices, weather, a trader or a cooperative. Pure logic.
   S.farm = { cr: loại cây, p: tỉnh, rt: số ha thuê, pa: số ha mượn của bố mẹ, y: tuổi cây, ft: làm toàn thời gian, tech, soil, wat: có hồ trữ nước, coop, cert, ins, sell: 'lai'|'htx'|'xk', n, last, sum, h }
   S.fp = { cây: độ lệch giá so với mức bình thường (log) }. Đất nông nghiệp mua thêm là một tài sản { k: 'land', farm: 1, ha }.
   Giá cà phê, lợi nhuận sầu riêng, chi phí nuôi tôm, mức hỗ trợ thiên tai theo số liệu đã công bố; năng suất, giá bình thường, rủi ro và giá thuê đất là ước tính. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, ri, rn, pick } = SY, T = 1e6;
  const MK = [29, 30, 31, 32, 33], HL = [22, 23, 25], SE = [26, 28], COAST = [1, 2, 4, 5, 15, 16, 17, 18, 19, 20, 21, 24, 29, 30, 31, 33];
  /* r, c: doanh thu và chi phí một ha một năm ở giá bình thường; set: vốn dựng ban đầu một ha; rent: thuê đất một ha; sd: giá lên xuống; y0: số năm chờ cây ra trái; at: tỉnh trồng được; pr: giá một kg bình thường */
  const C = SY.CROP = {
    lua: { t: ['Lúa', 'Rice'], r: 112 * T, c: 74 * T, set: 14 * T, rent: 22 * T, sd: 0.11, y0: 0, at: null, max: 10, pr: 6700, s: ['Hai, ba vụ một năm. Ít lời, ít mất trắng', 'Two or three crops a year. Small profits, rarely a total loss'] },
    rau: { t: ['Rau màu', 'Vegetables'], r: 335 * T, c: 262 * T, set: 110 * T, rent: 38 * T, sd: 0.18, y0: 0, at: null, max: 3, pr: 14000, s: ['Tốn công nhất, tiền về đều. Tối đa 3 ha', 'The most work and the steadiest cash. Three hectares at most'] },
    caphe: { t: ['Cà phê', 'Coffee'], r: 219 * T, c: 112 * T, set: 60 * T, rent: 52 * T, sd: 0.27, y0: 3, at: HL.concat(8, 11, 26), max: 10, pr: 73000, s: ['Khoảng 3 tấn một ha. Giá thế giới quyết định năm no năm đói', 'About 3 tonnes a hectare. World prices decide the fat and lean years'] },
    sau: { t: ['Sầu riêng', 'Durian'], r: 640 * T, c: 330 * T, set: 160 * T, rent: 130 * T, sd: 0.42, y0: 5, at: MK.concat(HL, SE), max: 10, pr: 45000, s: ['Chờ 5 năm mới có trái. Lời lớn, rớt giá cũng lớn', 'Five years before the first fruit. Big profits and big crashes'] },
    tom: { t: ['Tôm', 'Shrimp'], r: 830 * T, c: 640 * T, set: 240 * T, rent: 42 * T, sd: 0.23, y0: 0, at: COAST, max: 8, pr: 120000, s: ['Mỗi vụ là một canh bạc. Dịch bệnh có thể xóa sạch cả ao', 'Every crop is a gamble. Disease can empty a pond'] }
  };
  SY.CROPS = Object.keys(C);
  /* mức hỗ trợ sản xuất theo Nghị định 9/2025/NĐ-CP, một ha: thiệt hại trên 70%, từ 30 đến 70% */
  SY.FAID = { lua: [10 * T, 5 * T], rau: [10 * T, 5 * T], caphe: [20 * T, 10 * T], sau: [20 * T, 10 * T], tom: null };
  const SELL = SY.FSELL = { lai: { t: ['Bán cho thương lái', 'Sell to a trader'], k: 0.94, s: ['Tiền ngay tại vườn, giá thấp hơn một chút', 'Cash at the gate, slightly lower price'] }, htx: { t: ['Bán qua hợp tác xã', 'Sell through the cooperative'], k: 1.02, s: ['Giá ổn định hơn: năm rớt giá đỡ hơn, năm sốt giá kém hơn', 'Steadier: better in bad years, worse in boom years'] }, xk: { t: ['Bán đạt chuẩn xuất khẩu', 'Sell to export standard'], k: 1.14, s: ['Giá cao nhất. Lô không đạt kiểm định bị trả về', 'The best price. Batches that fail inspection are sent back'] } };
  /* giá đất nông nghiệp một ha: cùng cách tính với mục Mua sắm, 2% giá đất ở của khu nông thôn (ước tính) */
  SY.farmHa = (S, p) => { const z = SY.D.prov[p].z.find(x => x[7] === 'r') || SY.D.prov[p].z.find(x => x[7] === 'o') || SY.D.prov[p].z[SY.D.prov[p].z.length - 1]; return Math.round(z[4] * 0.02 * SY.propIx(S) * 1e4 / 1e7) * 1e7; };
  const HA = { nong: 0.1, vtc: 0.05 };
  SY.farmOwn = (S, p) => Math.round(S.assets.filter(a => a.farm && a.p === p && !a.let).reduce((s, a) => s + (a.ha || HA[String(a.id).split('@')[0]] || 0), 0) * 100) / 100;
  const area = SY.farmArea = S => { const f = S.farm; return f ? Math.round((SY.farmOwn(S, f.p) + f.rt + (f.pa || 0)) * 100) / 100 : 0; };
  SY.farmFt = S => !!S.farm && !!S.farm.ft && !S.job && !S.mil && !S.abroad && !S.jail;
  const price = SY.farmPrice = (S, c) => Math.exp((S.fp && S.fp[c]) || 0);
  SY.farmOff = S => S.age < 18 ? ['Từ 18 tuổi', 'From age 18'] : S.age > 78 ? ['Đã đến lúc nghỉ ngơi', 'Time to rest'] : S.jail || S.mil || S.abroad || SY.wayOut(S) || SY.wanted(S) ? ['Không làm được lúc này', 'Not possible right now'] : null;
  /* đất bố mẹ cho mượn: nhà ở nông thôn mức sống từ trung bình trở xuống (thông số trò chơi) */
  SY.farmPa = S => { const g = SY.G(S); return g.parent() && S.fam.q <= 3 && S.me.p === SY.homeP(S) && !SY.D.prov[S.me.p].big ? 0.5 : 0; };
  SY.farmAt = (c, p) => !C[c].at || C[c].at.includes(p);
  SY.farmStartCost = (S, c, ha) => Math.round((C[c].set * ha + C[c].rent * Math.max(0, ha - SY.farmOwn(S, S.me.p) - SY.farmPa(S)) * 0.5) / T) * T;
  SY.farmStart = function (S, c, ha) {
    ha = Math.max(0.5, Math.min(C[c] ? C[c].max : 0, +ha)); if (!C[c] || S.farm || SY.farmOff(S) || S.q.length || !SY.farmAt(c, S.me.p)) return null; const g = SY.G(S), cost = SY.farmStartCost(S, c, ha); if (!g.can(cost)) return null;
    const own = SY.farmOwn(S, S.me.p), pa = Math.min(SY.farmPa(S), Math.max(0, ha - own)), rt = Math.max(0, Math.round((ha - own - pa) * 100) / 100); g.pay(cost);
    /* thuê vườn thì cây đã lớn; đất của mình thì trồng mới */
    S.farm = { cr: c, p: S.me.p, rt, pa, y: rt >= ha / 2 ? 8 : 0, ft: 0, tech: 0, soil: 55, wat: 0, coop: 0, cert: 0, ins: 0, sell: 'lai', n: 0, sum: 0, last: null }; S.hist.push({ k: 'farm', cr: c, a: S.age, z: null }); S.farm.h = S.hist.length - 1; g.fx({ joy: 5 }); S.d = null;
    const t = X('Bạn bắt đầu làm {n} trên {h} ha, vốn ban đầu {v}. Bà hàng xóm nhìn hai bàn tay bạn và cười.', 'You start growing {m} on {h} ha with {v} up front. The neighbour looks at your hands and laughs.', { n: SY.low(C[c].t)[0], m: SY.low(C[c].t)[1], h: SY.num(ha), v: M(cost) }); log(S, t, 'work'); return { t };
  };
  SY.farmFull = function (S) { const f = S.farm; if (!f || f.ft || SY.farmOff(S) || S.q.length || !SY.canWork(S)) return null; if (S.job) SY.leaveJob(S, 'quit'); if (S.star && S.star.ft) SY.starPart(S, 1); if (S.sp && !S.sp.end && S.sp.ft) SY.spStop(S, 1); if (S.sp && S.sp.co) SY.spCoachEnd(S, 1); f.ft = 1; const t = ['Bạn nghỉ hết việc khác để làm ruộng vườn. Đồng hồ báo thức được thay bằng con gà.', 'You give up everything else to farm. A rooster replaces the alarm clock.']; log(S, t, 'work'); return { t }; };
  SY.farmPart = function (S, quiet) { const f = S.farm; if (!f || !f.ft) return null; f.ft = 0; const t = ['Bạn thuê người trông vườn và chỉ về cuối tuần.', 'You hire someone to mind the farm and only come at weekends.']; if (!quiet) log(S, t, 'work'); return { t }; };
  SY.farmStop = function (S, quiet) { const f = S.farm; if (!f) return null; const h = S.hist[f.h]; if (h && h.k === 'farm' && h.z === null) h.z = S.age; S.farm = null; const t = ['Bạn thôi làm nông. Đất thuê trả lại chủ, cái cuốc treo lên vách.', 'You give up farming. The rented land goes back and the hoe goes up on the wall.']; if (!quiet) log(S, t, 'work'); return { t }; };

  /* ---------- this year's moves ---------- */
  SY.farmCap = S => S.farm && S.farm.ft ? 3 : 2; SY.farmLeft = S => SY.farmCap(S) - (S.yr.fm || 0);
  const crop = S => C[S.farm.cr];
  const MV = [
    { id: 'kt', if: S => S.farm.tech < 4, l: ['Học lớp khuyến nông', 'Take an extension course'], s: ['Năng suất tăng 4% mỗi lớp, tối đa 4 lớp', 'Yields up 4% per course, four at most'], f: (S, g, f) => { f.tech++; g.fx({ iq: 0.5 }); return ['Cán bộ khuyến nông chỉ vào lá cây và nói tên bệnh. Lá cây nghe như bị oan.', 'The adviser points at a leaf and names the disease. The leaf looks wrongly accused.']; } },
    { id: 'dat', l: ['Bón hữu cơ, nghỉ đất', 'Organic manure and rest for the soil'], cost: S => 9 * T * Math.max(1, area(S)), s: ['Đất khỏe lên, năng suất bền hơn', 'Healthier soil and steadier yields'], f: (S, g, f) => { f.soil = clamp(f.soil + 16); return ['Bạn rải phân, và cả xóm biết bạn đang rải phân.', 'You spread manure, and the whole hamlet knows you are spreading manure.']; } },
    { id: 'nuoc', if: S => !S.farm.wat, l: ['Đào hồ, lắp tưới tiết kiệm', 'Dig a pond and fit drip irrigation'], cost: S => 45 * T * Math.max(1, area(S)), s: ['Hạn, mặn gây hại ít hơn một nửa', 'Halves the damage from drought and salt'], f: (S, g, f) => { f.wat = 1; return ['Cái hồ đầy nước sau trận mưa đầu tiên, và đầy trẻ con sau trận mưa thứ hai.', 'The pond fills with water after the first rain and with children after the second.']; } },
    { id: 'htx', if: S => !S.farm.coop, l: ['Vào hợp tác xã', 'Join the cooperative'], cost: () => 5 * T, s: ['Vật tư rẻ hơn 4%, bán chung được giá ổn định', 'Supplies 4% cheaper and a steadier shared price'], f: (S, g, f) => { f.coop = S.age; f.sell = 'htx'; g.fx({ rep: 3, joy: 2 }); return ['Cuộc họp đầu tiên kéo dài ba tiếng, trong đó hai tiếng bàn về cái loa.', 'The first meeting takes three hours, two of them about the loudspeaker.']; } },
    { id: 'cn', if: S => !S.farm.cert && (S.farm.tech >= 2), l: ['Làm chứng nhận, mã số vùng trồng', 'Get certified and register a growing area code'], cost: S => 20 * T + 6 * T * area(S), s: ['Mở đường bán đạt chuẩn xuất khẩu', 'Opens the door to export-standard buyers'], f: (S, g, f) => { f.cert = S.age; f.sell = 'xk'; return ['Bạn ghi chép từng lần phun, từng lần bón. Cuốn sổ dày hơn học bạ của bạn.', 'You write down every spray and every feed. The book is thicker than your school report.']; } },
    { id: 'bh', l: S => S.farm.ins ? ['Ngừng bảo hiểm cây trồng', 'Drop crop insurance'] : ['Mua bảo hiểm cây trồng', 'Buy crop insurance'], free: 1, s: ['Phí khoảng 4% doanh thu, đền 60% thiệt hại do thiên tai (ước tính)', 'About 4% of revenue; pays 60% of weather losses (estimate)'], f: (S, g, f) => { f.ins = f.ins ? 0 : 1; return f.ins ? ['Người bán bảo hiểm đi dép lê vào vườn và đọc hết điều khoản dưới gốc cây.', 'The insurance agent walks into the orchard in flip-flops and reads out every clause under a tree.'] : ['Bạn hủy bảo hiểm cây trồng. Trời hôm đó rất xanh.', 'You cancel the crop insurance. The sky is very blue that day.']; } },
    { id: 'mua', l: ['Mua thêm 1 ha đất nông nghiệp', 'Buy another hectare of farmland'], cost: S => Math.round(SY.farmHa(S, S.farm.p) * 1.005 / T) * T, off: S => S.assets.length && S.assets.filter(SY.isProp).length >= SY.PROPMAX && !S.assets.some(a => a.ha && a.p === S.farm.p) ? ['Đã đủ số nhà, đất tối đa', 'You own the maximum number of properties'] : area(S) + 1 > crop(S).max ? X('Tối đa {n} ha', '{n} ha at most', { n: crop(S).max }) : null, s: ['Giá đất nông nghiệp là ước tính. Đất đứng tên bạn, bán lại được', 'Farmland prices are estimates. It is yours and can be resold'], f: (S, g, f) => {
      const v = SY.farmHa(S, f.p), z = Math.max(0, SY.D.prov[f.p].z.findIndex(x => x[7] === 'r')), a = S.assets.find(x => x.ha && x.p === f.p); if (a) { a.ha++; a.v += v; a.c += v; } else S.assets.push({ k: 'land', id: 'fa@' + z, u: S.fl.au = (S.fl.au || 0) + 1, n: null, v, c: v, y: 0, p: f.p, z, farm: 1, ha: 1 });
      const b = S.assets.find(x => x.ha && x.p === f.p); b.n = X('Đất nông nghiệp {n} ha', '{n} ha of farmland', { n: b.ha }); if (f.rt >= 1) f.rt = Math.round((f.rt - 1) * 100) / 100; g.fx({ joy: 4 }); return ['Bạn đi hết bốn góc đất rồi đứng giữa, chưa biết làm gì tiếp, chỉ thấy vui.', 'You walk all four corners and stand in the middle with nothing to do except be happy.']; } },
    { id: 'thue', l: ['Thuê thêm 1 ha', 'Rent another hectare'], cost: S => crop(S).set, off: S => area(S) + 1 > crop(S).max ? X('Tối đa {n} ha', '{n} ha at most', { n: crop(S).max }) : null, s: S => X('Thêm {v} tiền thuê mỗi năm', 'Adds {v} a year in rent', { v: M(crop(S).rent) }), f: (S, g, f) => { f.rt = Math.round((f.rt + 1) * 100) / 100; return ['Chủ đất bắt tay bạn rồi dặn: "Đừng chặt cây xoài, bà nhà tôi trồng".', 'The landlord shakes your hand and says: "Do not cut the mango tree. My wife planted it."']; } },
    { id: 'bot', if: S => S.farm.rt >= 1, l: ['Trả bớt 1 ha đất thuê', 'Give back a rented hectare'], free: 1, s: ['Bớt chi phí, bớt rủi ro', 'Lower costs and lower risk'], f: (S, g, f) => { f.rt = Math.round((f.rt - 1) * 100) / 100; return ['Bạn trả đất đúng hẹn. Chủ đất tặng lại bạn một thúng xoài.', 'You return the land on time. The landlord gives you a basket of mangoes.']; } }
  ];
  const v1 = (f, S) => typeof f === 'function' ? f(S) : f;
  SY.farmActs = function (S) {
    if (!S.farm) return []; const no = SY.farmOff(S);
    return MV.filter(a => !a.if || a.if(S)).map(a => { const c = a.cost ? a.cost(S) : 0; return { id: a.id, l: v1(a.l, S), s: v1(a.s, S), cost: c, free: !!a.free, off: no || (S.yr['fm_' + a.id] ? ['Đã làm năm nay', 'Done this year'] : null) || (a.off && a.off(S)) || (!a.free && SY.farmLeft(S) < 1 ? ['Hết lượt trong năm', 'No moves left this year'] : null) || (c && S.cash + S.inv.dep < c ? ['Không đủ tiền', 'Not enough money'] : null) }; });
  };
  SY.doFarm = function (S, id) {
    const a = MV.find(x => x.id === id), v = SY.farmActs(S).find(x => x.id === id), g = SY.G(S); if (!a || !v || v.off || S.q.length) return null;
    S.yr['fm_' + id] = 1; if (!a.free) S.yr.fm = (S.yr.fm || 0) + 1; S.d = {}; if (v.cost) g.pay(v.cost); const t = a.f(S, g, S.farm), d = S.d; S.d = null; log(S, t, 'work'); return { t, d };
  };
  SY.farmSell = function (S, k) { const f = S.farm; if (!f || !SELL[k] || f.sell === k || k === 'htx' && !f.coop || k === 'xk' && !f.cert) return null; f.sell = k; return { t: X('Vụ tới: {n}.', 'Next harvest: {n}.', { n: SY.low(SELL[k].t) }) }; };
  SY.farmSwitch = function (S, c) {
    const f = S.farm; if (!f || !C[c] || f.cr === c || S.yr.fsw || SY.farmOff(S) || !SY.farmAt(c, f.p) || S.q.length) return null; const g = SY.G(S), ha = Math.min(area(S), C[c].max), cost = Math.round(C[c].set * ha / T) * T; if (!g.can(cost)) return null;
    S.yr.fsw = 1; g.pay(cost); S.d = null; f.cr = c; f.y = 0; f.rt = Math.max(0, Math.min(f.rt, Math.round((C[c].max - SY.farmOwn(S, f.p) - (f.pa || 0)) * 100) / 100)); const h = S.hist[f.h]; if (h) h.cr = c;
    const t = X('Bạn phá đi trồng lại: từ nay là {n}, tốn {v}. Ông bán cây giống bắt tay bạn rất chặt.', 'You clear everything and start again with {m}, at a cost of {v}. The seedling seller shakes your hand very firmly.', { n: SY.low(C[c].t)[0], m: SY.low(C[c].t)[1], v: M(cost) }); log(S, t, 'work'); return { t };
  };

  /* ---------- one year ---------- */
  /* giá mỗi loại cây trồi sụt quanh mức bình thường, kể cả khi bạn chưa làm nông */
  SY.farmMarket = function (S) { const P = S.fp = S.fp || {}; for (const c in C) P[c] = clamp((P[c] || 0) * 0.68 + C[c].sd * rn(S) + SY.shockK(S, 'fp'), -1.1, 1.05); };
  /* thiên tai theo vùng: [tên, khả năng một năm, thiệt hại thấp, cao, có liên quan tới nước không] */
  const HAZ = p => MK.includes(p) ? [['xâm nhập mặn', 'salt water', 0.15, 0.2, 0.6, 1], ['ngập úng', 'flooding', 0.07, 0.15, 0.5, 0]] : HL.includes(p) || SE.includes(p) ? [['hạn hán', 'drought', 0.15, 0.15, 0.55, 1], ['mưa đá', 'hail', 0.05, 0.1, 0.4, 0]] : [['bão', 'a storm', 0.15, 0.2, 0.75, 0], ['rét hại', 'a cold spell', 0.07, 0.1, 0.4, 0]];
  SY.farmGrow = f => { const y0 = C[f.cr].y0; return !y0 ? 1 : f.y < y0 ? 0 : Math.min(1, 0.45 + (f.y - y0) * 0.2); };
  SY.farmEst = function (S) { const f = S.farm, c = C[f.cr], ha = area(S), gr = SY.farmGrow(f), k = yieldK(S, f), P = SELL[f.sell].k * Math.exp(((S.fp || {})[f.cr] || 0) * (f.sell === 'htx' ? 0.6 : 1)), rev = c.r * ha * gr * k * P, cost = costOf(S, f, ha, gr) + (f.ins ? rev * 0.04 : 0); return { ha, rev: Math.round(rev / T) * T, cost: Math.round(cost / T) * T, net: Math.round((rev - cost) / T) * T }; };
  const yieldK = (S, f) => (0.86 + f.soil / 390) * (1 + 0.04 * f.tech) * (f.ft ? [0.97, 1, 1.05][S.eff] : 0.93);
  const costOf = (S, f, ha, gr) => C[f.cr].c * ha * (gr ? 0.55 + 0.45 * gr : 0.3) * (f.ft ? Math.max(0.8, 0.8 + (ha - 2) * 0.02) : 1.1) * (f.coop ? 0.96 : 1) + C[f.cr].rent * f.rt;
  SY.farmYear = function (S) {
    SY.farmMarket(S); const f = S.farm; if (!f) return; const g = SY.G(S), c = C[f.cr];
    if (S.jail || S.mil || S.abroad || SY.wayOut(S) || SY.wanted(S)) { SY.farmStop(S); return; } if (S.age > 78) { SY.farmStop(S); return; }
    if (f.ft && (S.job || S.edu.uni || S.edu.voc)) SY.farmPart(S, 1);
    f.pa = f.pa && g.parent() ? f.pa : 0; const ha = area(S); if (ha < 0.05) { SY.farmStop(S); return; }
    f.n++; f.y++; const gr = SY.farmGrow(f); let k = yieldK(S, f), dm = 0, why = null, wet = 0;
    for (const h of HAZ(f.p)) if (!dm && chance(S, h[2] * (h[0] === 'bão' && SY.shockIs(S, 'bao') ? 5 : 1))) { dm = (h[3] + rnd(S) * (h[4] - h[3])) * (h[5] && f.wat ? 0.42 : 1); why = [h[0], h[1]]; wet = 1; }
    if (f.cr === 'tom' && chance(S, 0.3 - 0.035 * f.tech)) { const d = 0.45 + rnd(S) * 0.5; if (d > dm) { dm = d; why = ['dịch bệnh ở ao nuôi', 'disease in the ponds']; wet = 0; } } else if (!dm && chance(S, 0.1 - 0.015 * f.tech)) { dm = 0.12 + rnd(S) * 0.25; why = ['sâu bệnh', 'pests']; }
    const base = c.r * ha * gr * k; let P = SELL[f.sell].k * Math.exp((S.fp[f.cr] || 0) * (f.sell === 'htx' ? 0.6 : 1)), back = 0; if (f.sell === 'xk' && gr && chance(S, 0.1)) { back = 1; P *= 0.66; }
    let rev = Math.round(base * (1 - dm) * P / 1e5) * 1e5; const cost = Math.round((costOf(S, f, ha, gr) + (f.ins ? base * 0.04 : 0)) / 1e5) * 1e5, ins = f.ins && wet ? Math.round(base * dm * 0.6 / 1e5) * 1e5 : 0, A = SY.FAID[f.cr], aid = wet && A && dm >= 0.3 ? Math.round(A[dm > 0.7 ? 0 : 1] * ha / 1e5) * 1e5 : 0;
    const net = rev + ins + aid - cost; S.cash += net; S.tot.gross += rev; f.sum += net; f.last = { a: S.age, rev, cost, ins, aid, net, dm: Math.round(dm * 100), why, pr: Math.round(c.pr * Math.exp(S.fp[f.cr] || 0) / 100) * 100 };
    f.soil = clamp(f.soil - (f.cr === 'tom' ? 5 : 3.5)); if (f.ft) g.fx({ hp: S.age > 55 ? -1 : 0.5, joy: net > 0 ? 2 : -4 }); S.d = null;
    if (dm && gr) log(S, X('{w} lấy đi {d}% sản lượng{a}.', '{v} takes {d}% of the harvest{a}.', { w: SY.cap(why)[0], v: SY.cap(why)[1], d: Math.round(dm * 100), a: aid || ins ? X(', bạn nhận {x} tiền hỗ trợ và bảo hiểm', ', and you receive {x} in state support and insurance', { x: M(aid + ins) }) : ['', ''] }), 'work');
    if (back) log(S, ['Một lô hàng không qua kiểm định, bị trả về từ cửa khẩu. Cả tuần nhà bạn ăn đúng một món.', 'One shipment fails inspection and is sent back from the border. Your household eats a single dish all week.'], 'work');
    log(S, gr ? X('Vụ {n} năm nay: thu {r}, chi {c}, {w} {v}. Thu nhập từ nông sản chưa chế biến được miễn thuế.', 'This year\'s {m}: {r} in sales, {c} in costs, {x} {v}. Income from unprocessed farm produce is tax free.', { n: SY.low(c.t)[0], m: SY.low(c.t)[1], r: M(rev), c: M(cost), w: net >= 0 ? 'lời' : 'lỗ', x: net >= 0 ? 'a profit of' : 'a loss of', v: M(Math.abs(net)) }) : X('Cây chưa ra trái, năm nay chỉ có chi: {c}.', 'The trees bear nothing yet; this year is all costs: {c}.', { c: M(cost) }), 'work');
    if (net >= 1e9) g.ach('typhunong');
  };
  SY.addAct({ id: 'lamnong', cat: 'pap', a: [18, 72], pan: 'farm', free: 1, if: S => !S.farm && !S.jail && !S.mil && !S.abroad, l: ['Làm nông', 'Start farming'], s: ['Lúa, rau, cà phê, sầu riêng, tôm. Đất thuê, đất nhà hoặc đất mua', 'Rice, vegetables, coffee, durian, shrimp, on rented, family or bought land'], f: () => null });
})(globalThis.SY = globalThis.SY || {});
