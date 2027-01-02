/* Sơ Yếu Lý Lịch: living in an apartment building. The monthly fee, the seat on the management board. Pure logic.
   S.ap = { bq: tuổi vào ban quản trị, br: đã nhận tiền của nhà thầu, a: tuổi dọn vào }
   Mức phí một m² là ước tính nằm trong khung giá của Hà Nội và TP.HCM năm 2026; khung giá cao nhất là 16.500 đồng. */
(function (SY) {
  'use strict';
  const { X, M, log, chance } = SY;
  const RATE = { cu: 2500, cb: 5500, ch: 9500, cc: 14500, hs: 16500, pe: 16500, ss: 16500 };
  SY.flatOf = function (S) { const a = SY.liveHome(S); if (!a || S.age < 18) return null; const p = SY.propType(a); return a.noxh || p && p.w === 1 ? a : null; };
  SY.flatNew = a => !!a && !(SY.propType(a) && SY.propType(a).id.startsWith('cu'));       // tòa nhà có thang máy, ban quản trị
  SY.flatM2 = a => a.noxh ? 55 : (SY.propType(a) || { m: 60 }).m;
  SY.flatRate = a => a.noxh ? 5500 : RATE[SY.propType(a).id.slice(0, 2)] || 9500;
  SY.flatFee = S => { const a = SY.flatOf(S); return a ? Math.round(SY.flatRate(a) * SY.flatM2(a) * 12) : 0; };
  SY.flatYear = function (S, g) {
    const a = SY.flatOf(S); if (!a) { delete S.ap; return; } if (!S.ap) S.ap = { a: S.age };
    if (S.ap.bq === undefined) return;
    /* ban quản trị: việc không lương, ai cũng có ý kiến */
    g.fx({ joy: -1.5, rep: 0.6 });
    if (S.ap.br && chance(S, 0.3)) { const v = S.ap.br; g.pay(Math.round(v * 2)); g.fx({ rep: -22, joy: -14 }); S.fl.record = S.fl.record || S.age; S.ap = { a: S.ap.a, out: 1 }; log(S, X('Kiểm toán quỹ bảo trì tìm thấy {v} chuyển cho bạn. Bạn nộp lại, bị phạt, có án tích, và cả tòa nhà biết số căn hộ của bạn.', 'An audit of the maintenance fund finds the {v} that went to you. You repay it, are fined, get a criminal record, and the whole building knows your flat number.', { v: M(v) }), 'loss'); }
    else if (S.age - S.ap.bq >= 3) { const ok = !S.ap.br; S.ap = { a: S.ap.a, out: 1, br: S.ap.br }; if (ok) { g.fx({ rep: 5, joy: 4 }); g.ach('totruong'); log(S, ['Hết nhiệm kỳ ba năm ở ban quản trị. Sổ quỹ khớp tới từng nghìn đồng. Bác bảo vệ bắt tay bạn bằng cả hai tay.', 'Your three years on the management board are over. The accounts match to the last thousand dong. The guard shakes your hand with both of his.'], 'life'); } }
  };
})(globalThis.SY = globalThis.SY || {});
