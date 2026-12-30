/* Sơ Yếu Lý Lịch: handing a business to a member of the family, taking it back, and what each heir would receive. Pure logic.
   b.by = id of the relative who runs it (b.off = 1: the owner does not run it). b.gu = 1: the owner is a minor, a guardian keeps it running.
   Luật Doanh nghiệp 2020, Điều 78 khoản 3: chủ sở hữu công ty chết thì người thừa kế là chủ sở hữu hoặc thành viên công ty; nhiều người thừa kế thì cùng là thành viên.
   Phần chia nửa lãi cho người trông, mức vay 40% và mức tối thiểu 5% là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, log, short, M } = SY, low = t => SY.low(t), MINOWN = 0.05;
  const ORD = ['child', 'spouse', 'sib', 'father', 'mother'];
  /* ai trong nhà nhận trông cơ sở được: người lớn còn sống, cha mẹ thì dưới 75 tuổi */
  SY.handWho = S => S.rel.filter(r => r.alive && ORD.includes(r.role) && r.age >= 18 && (!['father', 'mother'].includes(r.role) || r.age < 75) && r.c >= 30).sort((a, b) => ORD.indexOf(a.role) - ORD.indexOf(b.role) || b.c - a.c);
  /* người được chọn sẵn khi nghỉ hưu: người đã hẹn, nếu không thì người đứng đầu danh sách */
  SY.handNext = S => { const l = SY.handWho(S); return l.find(r => r.id === S.fl.succ) || l[0] || null; };
  SY.handOff = (S, b) => b.ls ? ['Công ty niêm yết do hội đồng quản trị điều hành. Người nhà nhận cổ phần khi thừa kế', 'A listed company is run by its board. Family receive the shares by inheritance'] : b.sp !== undefined ? ['Vợ hoặc chồng bạn đang điều hành', 'Your spouse already runs it'] : S.jail || S.age < 18 ? ['Không làm được lúc này', 'Not possible right now'] : S.yr['hand' + SY.bizKey(b)] ? ['Mỗi năm giao một lần', 'Once a year'] : null;
  const shut = (S, b) => { const h = S.hist[b.h]; if (h && h.z === null) h.z = S.age; };
  SY.handBiz = function (S, b, id) {
    const r = SY.handWho(S).find(x => x.id === id); if (!r || !b || S.q.length || SY.handOff(S, b) || b.by === id) return null;
    b.by = id; b.off = 1; delete b.gu; shut(S, b); S.yr['hand' + SY.bizKey(b)] = 1;
    if (S.biz === b) { S.biz = null; S.more = S.more || []; const i = S.more.findIndex(x => !x.off); if (i >= 0) S.biz = S.more.splice(i, 1)[0]; S.more.unshift(b); }
    const t = X('Bạn giao {b} cho {n} điều hành. {n} hưởng nửa phần lãi, bạn vẫn là chủ.', 'You hand the {b} to {n} to run. {n} keeps half the profit and you remain the owner.', { b: low(SY.bizName(b)), n: short(r.n) });
    SY.G(S).bond(r, 8); S.d = null; log(S, t, 'work'); return { t };
  };
  /* tự đứng ra (lại) */
  SY.backOff = (S, b) => !b.off || b.ls || b.sp !== undefined ? ['Không áp dụng', 'Does not apply'] : S.age < 18 ? ['Bạn chưa đủ 18 tuổi, người giám hộ đang lo', 'You are under 18; your guardian looks after it'] : S.job ? ['Bạn đang đi làm, hãy nghỉ việc trước', 'You have a job; leave it first'] : S.mil || S.abroad || S.jail || S.edu.uni || S.edu.voc || SY.wayOut(S) || (S.sin && S.sin.run !== undefined) ? ['Không làm được lúc này', 'Not possible right now'] : null;
  SY.backBiz = function (S, b) {
    if (!b || S.q.length || SY.backOff(S, b)) return null;
    const r = b.by !== undefined && S.rel.find(x => x.id === b.by); b.yk = SY.bizKey(b); delete b.by; delete b.gu; b.off = 0; S.hist.push({ k: b.k, b: b.i, a: S.age, z: null }); b.h = S.hist.length - 1;
    if (!S.biz) { S.more = S.more.filter(x => x !== b); S.biz = b; }
    if (r && r.alive) SY.G(S).bond(r, -6); S.d = null;
    const t = X('Từ nay bạn tự điều hành {n}.', 'From now on you run the {n} yourself.', { n: low(SY.bizName(b)) }); log(S, t, 'work'); return { t };
  };
  /* mỗi năm: người trông không còn trong nhà thì quản lý thuê trông tiếp; chủ đủ 18 tuổi thì được hỏi */
  SY.handCheck = function (S) {
    for (const b of SY.allBiz(S)) {
      if (b.by !== undefined) { const r = S.rel.find(x => x.id === b.by); if (!r || !r.alive || r.role === 'ex') { delete b.by; log(S, X('{n} không còn trông {b} nữa. Bạn thuê quản lý.', '{n} no longer runs the {b}. You hire a manager.', { n: r ? short(r.n) : ['Người nhà', 'Your relative'], b: low(SY.bizName(b)) }), 'work'); } }
      if (b.gu && S.age >= 18) { delete b.gu; if (!S.jail && !S.mil) SY.enqueue(S, 'b_lon', { h: b.h, n: low(SY.bizName(b)) }); }
    }
  };

  /* ---------- inheritance ---------- */
  /* người sống tiếp nhận chính cơ sở, không quy ra tiền. Đủ suất thì nhận cả; thiếu tới 40% ở cơ sở lớn nhất thì vay trả phần người khác;
     thiếu nhiều hơn thì người thừa kế khác giữ phần còn lại, cùng làm chủ. Phần dưới 5% thì nhận tiền. Trả về [{ b, own, val, owe }] và tiền còn lại */
  SY.heirTake = function (S, got, age) {
    const out = []; let left = got;
    for (const b of SY.allBiz(S).filter(b => b.val > 0).sort((x, y) => y.val - x.val)) {
      if (left < 1) break;
      if (b.val <= left) { out.push({ b, own: b.own, val: b.val, owe: 0 }); left -= b.val; }
      else if (!out.length && !b.ls && age >= 18 && b.val * 0.6 <= left) { out.push({ b, own: b.own, val: b.val, owe: Math.round(b.val - left) }); left = 0; }
      else { const own = Math.round(b.own * left / b.val * 1000) / 1000; if (own >= MINOWN) { out.push({ b, own, val: Math.round(left), owe: 0 }); left = 0; } }
    }
    return { l: out, left };
  };
  SY.heirBizText = (S, got, age) => SY.heirTake(S, got, age).l.map(x => X(x.own < 0.9995 ? '{n} (giữ {o}%)' : '{n}', x.own < 0.9995 ? '{n} ({o}% of it)' : '{n}', { n: low(SY.bizName(x.b)), o: SY.num(x.own * 100) }));
})(globalThis.SY = globalThis.SY || {});
