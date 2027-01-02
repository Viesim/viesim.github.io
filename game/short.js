/* Sơ Yếu Lý Lịch: the short life. Same rules and the same yearly step, but only the big moments stop the clock. Pure logic.
   S.fast = 1, S.sh = { g: tuổi lần cuối hỏi chuyện yêu, w: số lần hỏi cưới, wa: tuổi hỏi cưới gần nhất, c: tuổi hỏi chuyện con, no: không sinh con, h: tuổi hỏi mua nhà, t: đã hỏi chuyện tiền, bg: số biến cố lớn đã gặp }
   Những việc nhỏ người chơi thường tự làm (tìm việc, tìm người yêu, mua nhà, để dành) được hỏi thành một câu, hoặc tự làm như người bình thường sẽ làm. */
(function (SY) {
  'use strict';
  const { log, chance, X } = SY;
  const adult = S => !S.jail && !S.mil && !SY.wanted(S) && !SY.wayOut(S);
  /* nhà vừa sức nhất: trả góp hoặc trả thẳng, ưu tiên căn lớn hơn trong nửa dưới của các căn mua được */
  SY.shortHome = function (S) { const l = SY.shop(S).filter(x => x.k === 'home' && !x.noxh && x.w && (x.cash || x.credit)).sort((a, b) => a.v - b.v); return l.length ? l[Math.floor((l.length - 1) / 2)] : null; };
  /* chuyện nhỏ thì đời ngắn bỏ qua; biến cố lớn của đất nước hỏi nhiều nhất hai lần */
  const SMALL = new Set(['t_dau', 'of_sepmoi', 'of_moi', 'bld_dot', 'pal_xa']);
  SY.shortSkip = function (S, id) { if (SMALL.has(id)) return true; if (/^bg_/.test(id)) { const s = S.sh = S.sh || {}; s.bg = (s.bg || 0) + 1; return s.bg > 2; } return false; };
  SY.shortYear = function (S, g) {
    const s = S.sh = S.sh || {}, a = S.age, busy = () => S.q.length > 0;
    /* những bữa cơm, cuộc gọi không được hỏi tới vẫn diễn ra */
    for (const r of S.rel) if (r.alive && ['spouse', 'child', 'mother', 'father'].includes(r.role) && r.c < 78) r.c = SY.clamp(r.c + (r.role === 'spouse' ? 1.7 : 0.7));
    /* việc làm: tự nộp đơn, vì câu hỏi lớn là sống thế nào chứ không phải nộp ở đâu */
    if (a >= 18 && a < 60 && adult(S) && !busy() && SY.canWork(S) && !S.job && !S.biz && !S.ret && !S.farm && !S.abroad && !S.fl.retake && !SY.selfWork(S) && !S.way && !(S.edu.pg && S.edu.pg.ft)) { const t = SY.autoJob(S); if (t && S.job) log(S, t, 'work'); }
    if (!adult(S) || S.abroad || busy()) return;
    const pa = g.rel('partner'), sp = g.spouse;
    if (a >= 21 && a <= 60 && !g.partner && a - (s.g || 0) >= (a < 40 ? 4 : 8)) { s.g = a; return SY.enqueue(S, 'sh_gap'); }
    if (pa && a >= 22 && (s.w || 0) < 3 && a - (s.wa || 0) >= 2 && a > (pa.since || 0)) { const ok = SY.marryOK(S, pa); if (ok.ageMe && ok.ageThem) { s.w = (s.w || 0) + 1; s.wa = a; return SY.enqueue(S, 'm_cuoi', { id: pa.id }); } }
    if (sp && sp.sex !== S.me.sex && !s.no && !S.fl.preg && !S.fl.trying && !SY.sepd(S) && (S.me.sex === 'F' ? a : sp.age) < 43 && g.kids.length < 3 && a - (s.c || 0) >= (g.kids.length ? 4 : 2)) { s.c = a; return SY.enqueue(S, 'sh_con'); }
    if (a === 30 && (S.job || S.biz)) return SY.enqueue(S, 'sh_nhip');
    if (a >= 26 && a <= 58 && !SY.ownHome(S) && a - (s.h || 0) >= 9) { const x = SY.shortHome(S); if (x) { s.h = a; return SY.enqueue(S, 'sh_nha', { h: x.id, v: x.v, l: x.loan, r: x.reg, t0: x.t[0], t1: SY.low(x.t)[1] }); } }
    if (a >= 36 && a <= 70 && (s.t || 0) < 1 && S.cash > 150e6) { s.t = 1; return SY.enqueue(S, 'sh_tien'); }
  };
})(globalThis.SY = globalThis.SY || {});
