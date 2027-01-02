/* Sơ Yếu Lý Lịch: building a house step by step, and looking after the one you have. Pure logic.
   S.bld = { id: loại nhà, fin: hoàn thiện 1..3, by: 'cty'|'quen'|'tu', des: có kiến trúc sư, c: dự toán, pd: đã trả, n: số năm còn lại, x: phát sinh, q: chất lượng 0..100, fl: tầng xây thêm }
   asset.bl = đang xây trên mảnh này | asset.cd: tình trạng nhà 0..100 | asset.up: số tầng đã xây thêm
   Đơn giá trọn gói 5 đến 8 triệu một m², móng tính 40%, mái tính 50% diện tích một tầng: theo bảng giá nhà thầu năm 2026. Phần còn lại là ước tính của trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, wpick, rnd, rn, ri } = SY, T = 1e6, spare = S => S.cash + S.inv.dep, r5 = v => Math.round(v / T) * T;
  SY.BTYPE = {
    cap4: { t: ['Nhà cấp 4', 'Single-storey house'], f: 1, cov: 0.85, max: 110, as: 'cap4', y: 1 },
    nha2: { t: ['Nhà 2 tầng', 'Two-storey house'], f: 2, cov: 0.8, max: 90, as: 'ngo', y: 1 },
    nha3: { t: ['Nhà 3 tầng', 'Three-storey house'], f: 3, cov: 0.8, max: 90, as: 'ngo', y: 1 },
    nha5: { t: ['Nhà 5 tầng', 'Five-storey house'], f: 5, cov: 0.8, max: 90, as: 'ong', y: 2 },
    bietthu: { t: ['Biệt thự sân vườn', 'Villa with a garden'], f: 3, cov: 0.5, max: 130, as: 'bietthu', y: 2, min: 150 },
    tro: { t: ['Dãy trọ 10 phòng', 'Ten-room boarding house'], f: 2, cov: 0.9, max: 110, as: 'tro', y: 1, let: 1 },
    toa: { t: ['Tòa nhà cho thuê 7 tầng', 'Seven-storey rental building'], f: 7, cov: 0.8, max: 90, as: 'toa', y: 2, let: 1 }
  };
  SY.BFIN = [null, { t: ['Phổ thông', 'Basic'], c: 5.2 * T, v: 0.96 }, { t: ['Khá', 'Good'], c: 6.5 * T, v: 1 }, { t: ['Cao cấp', 'High-end'], c: 8 * T, v: 1.03 }];
  SY.BBY = {
    cty: { t: ['Công ty xây dựng', 'Building company'], k: 1.08, q: 82, s: ['Đắt hơn, có hợp đồng và bảo hành', 'Costs more, with a contract and a warranty'] },
    quen: { t: ['Đội thợ người quen', 'Builders you know'], k: 0.96, q: 68, s: ['Rẻ hơn, hợp đồng bằng cái bắt tay', 'Cheaper, sealed with a handshake'] },
    tu: { t: ['Tự mua vật tư, tự trông thợ', 'Run it yourself'], k: 0.88, q: 60, s: ['Rẻ nhất. Mệt, và dễ phát sinh', 'The cheapest. Tiring, and prone to extras'] }
  };
  const B = SY.BTYPE, plot = a => (SY.propType(a) || {}).m || 80, away = S => !!(S.jail || S.mil || S.abroad || SY.wayOut(S));
  const art = (n, e) => (/^[aeiou]/i.test(e) ? 'an ' : 'a ') + e;
  SY.bldAt = S => S.assets.find(a => a.bl) || null;
  SY.bldArea = (a, id) => { const b = B[id], one = Math.round(Math.min(plot(a) * b.cov, b.max)); return { one, all: one * b.f, pay: Math.round(one * (b.f + 0.9)) }; };
  SY.bldCost = function (S, a, o) { const k = 0.7 + 0.3 * SY.costK(a.p === undefined ? S.me.p : a.p); return r5(SY.bldArea(a, o.id).pay * SY.BFIN[o.fin].c * SY.BBY[o.by].k * k * (o.des ? 1.04 : 1)); };
  /* giấy phép: từ 1/7/2026 nhà ở riêng lẻ dưới 7 tầng, dưới 500 m² sàn được miễn, trừ khu đô thị, khu dân cư nông thôn đã quy hoạch, nơi có quy chế kiến trúc */
  SY.bldPermit = function (a, id) { const z = SY.zoneKind(a), x = SY.bldArea(a, id); return B[id].f >= 7 || x.all >= 500 || ['c', 'n', 'v', 'b'].includes(z) ? 1 : 0; };
  SY.bldOff = function (S, a, o) {
    if (!a || a.k !== 'land' || a.farm) return ['Chỉ xây được trên đất ở', 'Only on residential land']; if (S.bld) return ['Mỗi lần chỉ xây một nhà', 'One building site at a time']; if (away(S)) return ['Không làm được lúc này', 'Not possible right now']; if (S.age < 18) return ['Cần đủ 18 tuổi', 'You must be 18'];
    const b = B[o.id]; if (!b || !SY.BFIN[o.fin] || !SY.BBY[o.by]) return ['Không hợp lệ', 'Not valid']; if (b.min && plot(a) < b.min) return X('Cần đất từ {n} m²', 'Needs a plot of {n} m² or more', { n: b.min });
    return spare(S) < SY.bldCost(S, a, o) * 0.6 ? ['Cần có sẵn ít nhất 60% dự toán', 'You need at least 60% of the budget in hand'] : null;
  };
  SY.bldStart = function (S, i, o) {
    const a = S.assets[i]; if (S.q.length || SY.bldOff(S, a, o)) return null; const g = SY.G(S), c = SY.bldCost(S, a, o), b = B[o.id], pay = r5(c * 0.5); S.d = {}; g.pay(pay); g.fx({ joy: 3 }); const d = S.d; S.d = null;
    S.bld = { id: o.id, fin: o.fin, by: o.by, des: o.des ? 1 : 0, c, pd: pay, n: b.y, x: 0, q: SY.BBY[o.by].q + (o.des ? 6 : 0) + o.fin * 2 }; a.bl = 1; delete a.let; a.v += Math.round(pay * 0.9); a.c += pay;
    const t = X('Bạn động thổ xây {b}. Dự toán {c}, trả trước {p}. {m}', 'You break ground on {b}. The budget is {c}, with {p} paid up front. {m}', { b: [SY.low(b.t)[0], art(0, SY.low(b.t)[1])], c: M(c), p: M(pay), m: SY.bldPermit(a, o.id) ? ['Giấy phép xây dựng có sau 7 ngày.', 'The building permit arrives in seven days.'] : ['Nhà này được miễn giấy phép xây dựng.', 'This house does not need a building permit.'] });
    log(S, t, 'money'); return { t, d };
  };
  /* trả phần còn thiếu; hết tiền thì ngân hàng cho vay thế chấp chính ngôi nhà */
  const settle = SY.bldPay = function (S, v) { const g = SY.G(S), a = SY.bldAt(S); let bor = 0; if (spare(S) < v) { bor = r5(v - spare(S) + 5 * T); SY.borrow(S, 'home', bor, 15, null); if (a) { if (a.u === undefined) a.u = S.fl.au = (S.fl.au || 0) + 1; S.loans[S.loans.length - 1].as = a.u; } S.cash += bor; } if (v > 0) g.pay(v); return bor; };
  SY.bldDone = function (S) {
    const P = S.bld, a = SY.bldAt(S), g = SY.G(S); S.bld = null; if (!P || !a) return ['', '']; const b = B[P.id], rest = Math.max(0, P.c + P.x - P.pd), bor = settle(S, rest), all = P.c + P.x, z = a.z === undefined ? 0 : a.z; delete a.bl;
    const val = Math.round(P.c * (0.78 + P.q / 100 * 0.2) * SY.BFIN[P.fin].v * (1 + P.des * 0.05)) + (P.fl ? r5(P.c * 0.1) : 0);
    Object.assign(a, { k: 'home', id: b.as + '@' + z, n: X('{b} tự xây', '{b} you built', { b: b.t }), v: Math.round(a.v - P.pd * 0.9 + val), c: a.c + rest, cd: Math.round(clamp(60 + P.q * 0.4)), up: P.fl ? 1 : 0, mine: 1 });
    g.fx({ joy: 10 + P.fin, rep: 2 }); g.ach('nha'); g.ach('xaynha'); if (!b.let && (a.p === undefined || a.p === S.me.p)) S.fl.moved = 1; SY.albAdd(S, 'nha', { x: b.f });
    return X('Nhà xong. Tổng chi {c}, {o}{l}.', 'The house is finished. It cost {c} in all, {o}{l}.', { c: M(all), o: P.x > 0 ? X('vượt dự toán {v}', '{v} over budget', { v: M(P.x) }) : P.x < 0 ? X('rẻ hơn dự toán {v}', '{v} under budget', { v: M(-P.x) }) : ['đúng dự toán, chuyện hiếm', 'exactly on budget, a rare thing'], l: bor ? X('. Bạn vay thêm {v} thế chấp chính ngôi nhà', '. You borrow {v} against the house itself', { v: M(bor) }) : ['', ''] });
  };
  SY.bldYear = function (S, g) {
    for (const a of S.assets) if (a.k === 'home') a.cd = clamp((a.cd === undefined ? 80 : a.cd) - (a.mine ? 1.6 : 2));
    const P = S.bld; if (P) {
      const a = SY.bldAt(S); if (!a) { S.bld = null; return; } P.n--;
      if (P.n > 0) { const v = r5(P.c * 0.25); settle(S, v); S.d = null; P.pd += v; a.v += Math.round(v * 0.9); a.c += v; }
      const e = wpick(S, [['bld_gia', 3], ['bld_nut', ['c', 'n', 'v'].includes(SY.zoneKind(a)) ? 2.5 : 1], ['bld_tho', P.by === 'cty' ? 0.15 : P.by === 'quen' ? 2 : 1.4], ['bld_mua', 1.5], ['bld_tang', P.fl || B[P.id].f < 2 ? 0 : 1.3], ['', P.by === 'cty' ? 3 : 0.8]].filter(x => x[0] !== P.e), x => x[1])[0];
      if (away(S)) { P.q = clamp(P.q - 8); P.x += r5(P.c * 0.06); } else if (e && S.q.length < 3) { P.e = e; SY.enqueue(S, e, { c: P.c }); }
      if (P.n <= 0) { if (away(S)) { const t = SY.bldDone(S); S.d = null; log(S, t, 'money'); } else SY.enqueue(S, 'bld_xong', { l: B[P.id].let ? 1 : 0 }); }
      return;
    }
    const h = SY.liveHome(S); if (h && h.cd < 38 && !away(S) && S.q.length < 2 && S.age - (S.fl.dot || -20) > 5 && chance(S, 0.3)) { S.fl.dot = S.age; SY.enqueue(S, 'bld_dot', { n: SY.low(h.n) }); }
  };

  /* ---------- looking after a house ---------- */
  const area = a => { const x = SY.propType(a) || { m: 60, w: 1 }; return x.w === 1 ? x.m : Math.min(260, x.m * 2); };
  SY.fixActs = function (S, a) {
    if (!a || a.k !== 'home') return []; const m = area(a), x = SY.propType(a) || {}, one = Math.round(Math.min(90, (x.m || 60) * 0.8)), k = 0.7 + 0.3 * SY.costK(a.p === undefined ? S.me.p : a.p), w = c => (away(S) ? ['Không làm được lúc này', 'Not possible right now'] : S.yr.fix ? ['Năm nay đã sửa nhà rồi', 'You have already had builders in this year'] : spare(S) < c ? ['Không đủ tiền', 'Not enough money'] : null), P = (id, l, s, c, o) => Object.assign({ id, l, s, cost: c, off: w(c) }, o);
    return [P('son', ['Sơn lại, chống dột', 'Repaint and fix the roof'], ['Nhà bền hơn', 'Keeps the house sound'], r5(m * 0.3 * T * k)), P('noithat', ['Làm lại nội thất, bếp, nhà tắm', 'New interior, kitchen and bathroom'], ['Ở sướng hơn, giá nhà tăng một phần', 'Nicer to live in; the price rises by part of the cost'], r5(m * 2.8 * T * k))]
      .concat(x.w === 2 && !['tro', 'toa', 'fstay'].includes(x.id) ? [P('tang', ['Xây thêm một tầng', 'Add a floor'], X('{n} m² nữa. Móng phải chịu được', '{n} m² more, if the foundations can take it', { n: one }), r5(one * 1.5 * 6.2 * T * k), (a.up || 0) >= 2 ? { off: ['Móng không chịu thêm được nữa', 'The foundations will take no more'] } : null)] : []);
  };
  SY.doFix = function (S, i, id) {
    const a = S.assets[i], x = SY.fixActs(S, a).find(q => q.id === id), g = SY.G(S); if (!x || x.off || S.q.length) return null; S.yr.fix = 1; S.d = {}; g.pay(x.cost); a.c += x.cost; const live = a === SY.liveHome(S), cd = a.cd === undefined ? 80 : a.cd; let t;
    if (id === 'son') { a.cd = clamp(cd + 28); a.v += Math.round(x.cost * 0.3); g.fx({ joy: live ? 3 : 0 }); t = ['Cả nhà chọn màu sơn mất ba tuần. Cuối cùng vẫn là màu kem.', 'The family spends three weeks choosing a colour. It ends up cream, as always.']; }
    else if (id === 'noithat') { a.cd = clamp(cd + 48); a.v += Math.round(x.cost * 0.6); g.fx({ joy: live ? 8 : 0, rep: 1 }); t = ['Bếp mới có cái tủ đóng rất êm. Ai tới nhà cũng được mời đóng thử.', 'The new kitchen has a cupboard that closes silently. Every guest is invited to try it.']; }
    else { const bad = chance(S, 0.16); a.up = (a.up || 0) + 1; a.cd = clamp(cd + (bad ? -14 : 10)); a.v += Math.round(x.cost * (bad ? 0.6 : 0.92)); g.fx({ joy: live ? 6 : 1 }); t = bad ? ['Tầng mới xong thì tường tầng dưới nứt một đường. Thợ bảo đó là "vân".', 'The new floor is done, and a crack runs down the wall below. The builder calls it "texture".'] : ['Nhà cao thêm một tầng. Từ sân thượng bạn thấy được cái chợ, cái chùa và quần áo của cả xóm.', 'The house grows by a floor. From the roof you can see the market, the pagoda and the whole street\'s laundry.']; }
    const d = S.d; S.d = null; log(S, t, 'money'); return { t, d };
  };
})(globalThis.SY = globalThis.SY || {});
