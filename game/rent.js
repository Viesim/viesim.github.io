/* Sơ Yếu Lý Lịch: renting a room. The deposit, the landlord and the day you move out. Pure logic.
   S.rt = { dep: tiền cọc, a: tuổi dọn vào, ll: kiểu chủ nhà, p: tỉnh, q: phòng tốt tới đâu 0..2 }
   Tiền cọc một tháng, kiểu chủ nhà, khả năng lấy lại cọc và mọi con số trong tình huống là ước tính hoặc thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, M, log, chance, wpick } = SY, T = 1e6;
  SY.LANDL = [{ t: ['Dễ tính, hay cho rau', 'Easy-going, brings you vegetables'], back: 0.97, joy: 0.6, w: 3 }, { t: ['Đúng hợp đồng, không hơn không kém', 'By the contract, no more and no less'], back: 0.9, joy: 0, w: 4 }, { t: ['Hay ghé bất ngờ', 'Drops in unannounced'], back: 0.7, joy: -0.8, w: 3 }, { t: ['Thu thêm đủ thứ phí', 'Invents new fees'], back: 0.4, joy: -1, w: 2 }];
  SY.ROOM = [['ẩm, hướng tây', 'damp and facing west'], ['đủ dùng', 'decent enough'], ['sáng, có ban công', 'bright, with a balcony']];
  /* đang tự thuê chỗ ở (không tính ký túc xá, nhà mình, nhà bố mẹ, doanh trại) */
  SY.renting = function (S) {
    if (!SY.kit.free(S) || S.age < 18 || SY.wanted(S) || SY.wayOut(S) || SY.liveHome(S) || S.fl.ktx || SY.isCadet(S) || S.job && ['army', 'police'].includes(S.job.k) && S.age < 30) return false;
    if (S.edu.uni) return S.me.p !== SY.homeP(S); return !SY.withParents(S) && !!S.fl.moved && S.edu.lv !== 'high';
  };
  SY.rentOne = S => { const p = SY.prov(S), g = SY.G(S), fam = !!g.spouse || g.kids.length > 0; return Math.round((fam ? p.rent2 : p.rent1) * (S.edu.uni ? 0.6 : [0.75, 1, 1.5][S.life - 1]) * (S.fl.rs && !fam ? SY.SHARE : 1) / 1e5) * 1e5; };
  const moveIn = (S, q) => { const d = SY.rentOne(S); S.rt = { dep: d, a: S.age, ll: SY.LANDL.indexOf(wpick(S, SY.LANDL, x => x.w)), p: S.me.p, q: q === undefined ? wpick(S, [[0, 3], [1, 4], [2, 2]], x => x[1])[0] : q }; SY.G(S).pay(d); return d; };
  /* dọn đi: lấy lại cọc hay không tùy chủ nhà */
  const moveOut = function (S, soft) { const r = S.rt; if (!r) return null; S.rt = null; const ok = soft || chance(S, SY.LANDL[r.ll].back); if (ok) S.cash += r.dep; return { ok, v: r.dep }; };
  SY.rentIn = moveIn; SY.rentOut = moveOut;
  SY.rentYear = function (S, g) {
    const on = SY.renting(S);
    if (S.rt && (!on || S.rt.p !== S.me.p)) { const r = moveOut(S); log(S, r.ok ? X('Bạn trả phòng trọ và nhận lại {v} tiền cọc.', 'You hand back the rented room and get your {v} deposit back.', { v: M(r.v) }) : X('Bạn trả phòng trọ. Chủ nhà trừ hết {v} tiền cọc vì "hao mòn", gồm cả vết ố có từ trước khi bạn tới.', 'You hand back the rented room. The landlord keeps the whole {v} deposit for "wear", including a stain older than your lease.', { v: M(r.v) }), 'money'); }
    if (on && !S.rt) { const d = moveIn(S); S.d = null; log(S, X('Bạn thuê một phòng trọ {q}, đặt cọc {v}. Chủ nhà: {l}.', 'You rent a room, {q}, with a deposit of {v}. The landlord: {l}.', { q: SY.ROOM[S.rt.q], v: M(d), l: SY.low(SY.LANDL[S.rt.ll].t) }), 'money'); return; }
    if (S.rt) { g.fx({ joy: SY.LANDL[S.rt.ll].joy + (S.rt.q - 1) * 0.8, hp: S.rt.q ? 0 : -0.5 }); S.d = null; }
  };
  SY.addAct({ id: 'doiphong', cat: 'pap', a: [18, 90], if: S => !!S.rt && SY.renting(S), l: ['Đổi phòng trọ', 'Find a better room'], cost: S => SY.rentOne(S) + 1.5 * T, s: S => X('Đang ở: phòng {q}. Chủ nhà: {l}. Đặt cọc lại một tháng (ước tính)', 'Now: a room that is {q}. Landlord: {l}. A new one-month deposit (estimate)', { q: SY.ROOM[S.rt.q], l: SY.low(SY.LANDL[S.rt.ll].t) }),
    f: (S, g) => { const q = S.rt.q, r = moveOut(S); g.pay(1.5 * T); moveIn(S, Math.min(2, chance(S, 0.75) ? Math.max(1, q + 1) : q)); g.fx({ joy: 2 }); return r.ok ? X('Bạn xem mười một phòng trong hai ngày và chọn phòng thứ hai. Phòng {q}. Chủ cũ trả đủ tiền cọc.', 'You view eleven rooms in two days and take the second. It is {q}. The old landlord returns the full deposit.', { q: SY.ROOM[S.rt.q] }) : X('Phòng mới {q}. Chủ cũ giữ luôn {v} tiền cọc, và chúc bạn may mắn.', 'The new room is {q}. The old landlord keeps the {v} deposit and wishes you luck.', { q: SY.ROOM[S.rt.q], v: M(r.v) }); } });
})(globalThis.SY = globalThis.SY || {});
