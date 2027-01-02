/* Sơ Yếu Lý Lịch: riding for an app. Hours, stars, and who pays when you fall. Pure logic.
   S.gg = { m: 0 thong thả | 1 cả ngày | 2 chạy cố, r: số sao, ins: đang đóng bảo hiểm tai nạn tự nguyện, t: số năm đã đóng, y: số năm chạy, n: số cuốc, out: tháng nghỉ vì tai nạn }
   Bảo hiểm tai nạn lao động tự nguyện: Nghị định 143/2024, sửa bởi 418/2026. Hệ số thu nhập theo giờ chạy, số sao, khả năng tai nạn, số cuốc là ước tính hoặc thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, ri, LAW } = SY, T = 1e6;
  SY.riding = S => !!S.job && S.job.k === 'gig' && SY.D.occ[S.job.o].id === 'delivery_driver';
  SY.GGM = [{ l: ['Chạy thong thả', 'Easy hours'], s: ['Khoảng 6 tiếng một ngày', 'About 6 hours a day'], k: 0.7, acc: 0.025, hp: 0, joy: 1, n: 3200 }, { l: ['Chạy cả ngày', 'Full days'], s: ['Khoảng 9 tiếng một ngày', 'About 9 hours a day'], k: 1, acc: 0.05, hp: -0.8, joy: 0, n: 4800 }, { l: ['Chạy cố', 'All hours'], s: ['Khoảng 13 tiếng, cả đêm và ngày lễ', 'About 13 hours, nights and holidays too'], k: 1.3, acc: 0.11, hp: -3, joy: -3, n: 6700 }];
  const of = S => S.gg || (S.gg = { m: 1, r: 4.8, ins: 0, t: 0, y: 0, n: 0 }); SY.rideOf = S => S.gg || { m: 1, r: 4.8, ins: 0, t: 0, y: 0, n: 0 };
  /* tiền về tay so với mức chung của nghề */
  SY.rideK = S => { if (!SY.riding(S)) return 1; const x = SY.rideOf(S); return SY.GGM[x.m].k * (0.86 + (clamp(x.r, 4, 5) - 4) * 0.175) * (x.cut ? 0.94 : 1); };
  SY.VINS = () => Math.round(LAW.minWage[3] * 0.12); // mức đóng một năm: 12% lương tối thiểu vùng IV
  /* trợ cấp một lần khi suy giảm từ 5% khả năng lao động: theo mức suy giảm và số năm đã đóng */
  SY.vinsPay = (m, t) => m < 5 ? 0 : Math.round(((3 + (m - 5) * 0.3) + (0.5 + Math.max(0, t - 1) * 0.3)) * LAW.minWage[3]);
  SY.rideSet = function (S, k, v) { if (!SY.riding(S)) return null; const x = of(S); if (k === 'm') x.m = clamp(+v, 0, 2); else { if (!x.ins && S.cash < SY.VINS()) return null; x.ins = x.ins ? 0 : 1; if (x.ins) S.cash -= SY.VINS(); return { t: x.ins ? X('Bạn đóng {v} bảo hiểm tai nạn lao động tự nguyện cho một năm. Rẻ hơn hai lần thay lốp.', 'You pay {v} for a year of voluntary work accident insurance. Less than two sets of tyres.', { v: M(SY.VINS()) }) : ['Bạn ngừng đóng bảo hiểm tai nạn tự nguyện.', 'You stop paying for accident insurance.'] }; } return {}; };
  SY.rideYear = function (S, g) {
    if (!SY.riding(S)) { if (S.gg) S.gg.ins = 0; return; }
    const x = of(S), d = SY.GGM[x.m]; x.y++; x.n += Math.round(d.n * (0.9 + rnd(S) * 0.2));
    if (x.ins) { x.t++; if (x.y > 1) { if (S.cash >= SY.VINS()) S.cash -= SY.VINS(); else x.ins = 0; } }
    x.r = Math.round(clamp(x.r + (4.78 - x.r) * 0.4 + (rnd(S) - 0.5) * 0.14 - (x.m === 2 ? 0.05 : 0), 4, 5) * 100) / 100;
    g.fx({ hp: d.hp, joy: d.joy }); S.d = null;
    if (x.n >= 50000) g.ach('vancuoc');
    if (chance(S, d.acc) && !S.q.some(q => q.id === 'gg_tainan')) { const sev = chance(S, 0.14) ? 2 : chance(S, 0.5) ? 1 : 0; SY.enqueue(S, 'gg_tainan', { v: sev, m: sev === 2 ? ri(S, 16, 45) : sev ? ri(S, 5, 14) : 0, c: [3, 14, 62][sev] * T }); }
  };
  SY.addAct({ id: 'chayxe', cat: 'pap', a: [18, 75], free: 1, pan: 'ride', if: S => SY.riding(S), l: ['Giờ chạy, số sao, bảo hiểm', 'Hours, stars and insurance'], s: S => X('{m}, {r} sao', '{m}, {r} stars', { m: SY.GGM[SY.rideOf(S).m].l, r: SY.num(SY.rideOf(S).r, 2) }), f: () => null });
})(globalThis.SY = globalThis.SY || {});
