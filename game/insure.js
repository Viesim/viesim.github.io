/* Sơ Yếu Lý Lịch: life insurance, from the sales talk to the claim. Pure logic.
   S.ins = { me: P, sp: P } với P = { k: 'tk' tử kỳ | 'hh' hỗn hợp, sum, fee, from, to, paid, n: số năm đã đóng, lie: khai thiếu, ben: 'sp'|'kid', id: người được bảo hiểm, lap: tuổi mất hiệu lực }
   S.insr = { v, to, no } khoản trả sau khi bạn mất
   Luật Kinh doanh bảo hiểm 2022: 21 ngày cân nhắc (Điều 35), gia hạn đóng phí 60 ngày và khôi phục trong 2 năm (Điều 37), loại trừ trách nhiệm (Điều 40).
   Mức phí, giá trị hoàn lại và khả năng bị phát hiện khai thiếu là ước tính, không phải của công ty nào. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, short } = SY, T = 1e6, spare = S => S.cash + S.inv.dep, r1 = v => Math.round(v / 1e5) * 1e5;
  SY.INSUM = [500 * T, 1000 * T, 2000 * T]; SY.INSK = { tk: { t: ['Tử kỳ 20 năm', '20-year term cover'], y: 20, s: ['Phí thấp. Chỉ trả khi người được bảo hiểm mất trong thời hạn', 'Low fee. Pays only on death within the term'] }, hh: { t: ['Hỗn hợp 15 năm', '15-year savings and cover'], y: 15, s: ['Phí cao. Hết hạn nhận lại tiền. Dừng sớm thì lỗ', 'High fee. Pays back at the end. Stopping early costs you'] } };
  SY.INSMAX = 60; SY.INSBACK = [0, 0, 0.25, 0.4, 0.5, 0.58, 0.66, 0.73, 0.79, 0.84, 0.88, 0.92, 0.95, 0.98, 1];
  const sick = S => (S.ill || []).filter(x => x.k && !x.ok), risky = S => !!S.fl.smoke || !!S.fl.drink || sick(S).length > 0, grave = S => sick(S).some(x => x.id === 'k' || x.id === 'than' || x.st >= 3);
  SY.insRisky = risky;
  const sp = S => S.rel.find(r => r.role === 'spouse' && r.alive) || null, pol = (S, w) => S.ins && S.ins[w] || null; SY.insOf = pol;
  /* phí một năm theo tuổi lúc mua */
  SY.insFee = function (S, w, k, sum, load) { const a = w === 'me' ? S.age : (sp(S) || {}).age || 30, tk = a < 30 ? 0.0032 : a < 40 ? 0.0048 : a < 50 ? 0.0095 : 0.02; return r1(sum * (k === 'tk' ? tk : 0.062 + Math.max(0, a - 30) * 0.0006) * (load ? 1.6 : 1)); };
  SY.insOff = function (S, w, k, sum, how) {
    const r = w === 'sp' ? sp(S) : null, a = w === 'me' ? S.age : r && r.age; if (S.jail || S.mil || SY.wayOut(S)) return ['Không làm được lúc này', 'Not possible right now']; if (S.age < 18) return ['Cần đủ 18 tuổi', 'You must be 18']; if (w === 'sp' && !r) return ['Bạn chưa kết hôn', 'You are not married']; if (pol(S, w)) return ['Đã có hợp đồng', 'Already covered'];
    if (a > SY.INSMAX) return X('Chỉ nhận tới {n} tuổi', 'Only up to age {n}', { n: SY.INSMAX }); if (w === 'me' && how !== 'giau' && grave(S)) return ['Công ty từ chối vì bệnh đang nặng', 'The insurer declines because of a serious illness'];
    return spare(S) < SY.insFee(S, w, k, sum, w === 'me' && how !== 'giau' && risky(S)) * 2 ? ['Nên có sẵn ít nhất hai năm phí', 'You should have at least two years of fees in hand'] : null;
  };
  SY.insBuy = function (S, w, k, i, how) {
    const sum = SY.INSUM[i]; if (!SY.INSK[k] || !sum || S.q.length || SY.insOff(S, w, k, sum, how)) return null; const g = SY.G(S), load = w === 'me' && how !== 'giau' && risky(S), fee = SY.insFee(S, w, k, sum, load); S.d = {}; g.pay(fee);
    (S.ins = S.ins || {})[w] = { k, sum, fee, from: S.age, to: S.age + SY.INSK[k].y, paid: fee, n: 1, lie: w === 'me' && how === 'giau' && risky(S) ? 1 : 0, ben: sp(S) || !g.kids.length ? 'sp' : 'kid' }; if (w === 'sp') S.ins[w].id = sp(S).id;
    const d = S.d; S.d = null; const t = X('Bạn mua bảo hiểm nhân thọ cho {p}: {k}, số tiền {s}, phí {f} một năm.{l}', 'You buy life insurance for {p}: {k}, {s} of cover at {f} a year.{l}', { p: w === 'me' ? ['chính mình', 'yourself'] : [short(sp(S).n), short(sp(S).n)], k: SY.low(SY.INSK[k].t), s: M(sum), f: M(fee), l: S.ins[w].lie ? [' Ở ô sức khỏe bạn ghi "bình thường" rồi đặt bút xuống rất nhanh.', ' Under health you write "normal" and put the pen down quickly.'] : load ? [' Bạn khai đủ bệnh và thói quen, nên phí cao hơn.', ' You declare everything about your health, so the fee is higher.'] : ['', ''] }); log(S, t, 'money'); return { t, d };
  };
  /* dừng hợp đồng: trong năm mua thì coi như còn 21 ngày cân nhắc; sau đó nhận giá trị hoàn lại */
  SY.insBack = (S, w) => { const p = pol(S, w); if (!p) return 0; return p.from === S.age ? Math.round(p.paid * 0.98) : p.k === 'tk' ? 0 : Math.round(p.paid * (SY.INSBACK[Math.min(p.n, SY.INSBACK.length - 1)] || 0)); };
  SY.insStop = function (S, w) { const p = pol(S, w); if (!p || S.q.length) return null; const v = SY.insBack(S, w), fresh = p.from === S.age; delete S.ins[w]; S.cash += v; const t = fresh ? X('Bạn trả lại hợp đồng trong thời gian cân nhắc và nhận lại {v}.', 'You return the policy within the cooling-off period and get {v} back.', { v: M(v) }) : v ? X('Bạn chấm dứt hợp đồng, nhận {v} trên tổng {p} đã đóng.', 'You end the policy and get {v} of the {p} you paid in.', { v: M(v), p: M(p.paid) }) : X('Bạn chấm dứt hợp đồng. {p} đã đóng không được hoàn lại.', 'You end the policy. None of the {p} you paid comes back.', { p: M(p.paid) }); log(S, t, 'money'); return { t, d: { cash: v } }; };
  SY.insBen = function (S, v) { const p = pol(S, 'me'); if (!p || !['sp', 'kid'].includes(v) || p.ben === v) return null; p.ben = v; const t = v === 'sp' ? ['Người thụ hưởng giờ là vợ hoặc chồng bạn.', 'Your spouse is now the beneficiary.'] : ['Người thụ hưởng giờ là các con, chia đều.', 'Your children are now the beneficiaries, in equal shares.']; log(S, t, 'money'); return { t }; };
  /* khai lại cho đúng: phí tăng, hết rủi ro bị từ chối */
  SY.insTell = function (S) { const p = pol(S, 'me'); if (!p || !p.lie || S.q.length) return null; p.lie = 0; p.fee = r1(p.fee * 1.6); const t = X('Bạn khai bổ sung tình trạng sức khỏe. Phí tăng lên {f} một năm, và bạn ngủ ngon hơn.', 'You correct your health declaration. The fee rises to {f} a year, and you sleep better.', { f: M(p.fee) }); log(S, t, 'money'); return { t }; };
  SY.insRedo = function (S, w) { const p = pol(S, w); if (!p || !p.lap || S.q.length) return null; const v = p.fee * Math.max(1, S.age - p.lap + 1); if (spare(S) < v) return null; const g = SY.G(S); S.d = {}; g.pay(v); const d = S.d; S.d = null; p.paid += v; p.n += S.age - p.lap; p.lap = 0; const t = X('Bạn đóng bù {v} và khôi phục hợp đồng bảo hiểm.', 'You pay the missing {v} and reinstate the policy.', { v: M(v) }); log(S, t, 'money'); return { t, d }; };

  /* ---------- each year ---------- */
  SY.insYear = function (S, g) {
    for (const w of ['me', 'sp']) {
      const p = pol(S, w); if (!p) continue;
      if (w === 'sp') {
        const r = S.rel.find(x => x.id === p.id);
        if (r && !r.alive) { delete S.ins.sp; if (!p.lap) { S.cash += p.sum; log(S, X('Công ty bảo hiểm chuyển {v} theo hợp đồng của {n}. Bạn nhìn con số rất lâu mà không thấy gì.', 'The insurer pays {v} under {n}\'s policy. You look at the figure for a long time and see nothing.', { v: M(p.sum), n: short(r.n) }), 'money'); } continue; }
        if (!r || r.role !== 'spouse') { const v = Math.round(p.k === 'tk' ? 0 : p.paid * (SY.INSBACK[Math.min(p.n, 14)] || 0)); delete S.ins.sp; S.cash += v; log(S, X('Hợp đồng bảo hiểm cho người cũ chấm dứt, bạn nhận lại {v}.', 'The policy on your former spouse ends and you get {v} back.', { v: M(v) }), 'money'); continue; }
      }
      if (S.age >= p.to) { delete S.ins[w]; if (p.lap) continue; if (p.k === 'hh') { S.cash += p.sum; g.ach('daohan'); } log(S, p.k === 'hh' ? X('Hợp đồng bảo hiểm đáo hạn, bạn nhận {v} sau khi đã đóng {p}.', 'Your policy matures: {v}, after paying in {p}.', { v: M(p.sum), p: M(p.paid) }) : X('Bảo hiểm tử kỳ hết hạn. Bạn đã đóng {p} và không nhận lại gì, vì bạn vẫn sống. Đó là kết quả tốt.', 'Your term cover ends. You paid {p} and get nothing back, because you are alive. That is the good outcome.', { p: M(p.paid) }), 'money'); continue; }
      if (p.lap) { if (S.age - p.lap > 2) { delete S.ins[w]; log(S, ['Quá hai năm không đóng phí, hợp đồng bảo hiểm chấm dứt hẳn.', 'After two years without payment your policy is gone for good.'], 'money'); } continue; }
      if (spare(S) >= p.fee) { g.pay(p.fee); S.d = null; p.paid += p.fee; p.n++; } else { p.lap = S.age; log(S, ['Bạn không đóng được phí bảo hiểm. Hết 60 ngày gia hạn, hợp đồng mất hiệu lực. Bạn còn hai năm để khôi phục.', 'You cannot pay the premium. After the 60-day grace period the policy lapses. You have two years to reinstate it.'], 'money'); }
    }
  };
  /* sau khi bạn mất: tiền bảo hiểm thuộc người thụ hưởng, không nằm trong di sản */
  SY.insDie = function (S) {
    const p = pol(S, 'me'); if (!p || p.lap || S.age >= p.to) return; const kids = S.rel.filter(r => r.alive && r.role === 'child'), to = p.ben === 'kid' && kids.length ? 'kid' : sp(S) ? 'sp' : kids.length ? 'kid' : 'nha';
    const c = S.cause ? S.cause[1] : '', acc = /accident/.test(c); if (p.lie && !acc) { S.insr = { v: 0, to, no: 1, back: Math.round(p.paid * 0.6) }; log(S, X('Công ty bảo hiểm tra hồ sơ bệnh viện và từ chối trả {v}: lúc mua, bạn đã khai thiếu tình trạng sức khỏe.', 'The insurer checks the hospital records and refuses to pay {v}: you left out part of your health history when you signed.', { v: M(p.sum) }), 'end'); return; }
    S.insr = { v: p.sum, to, no: 0 }; log(S, X('Công ty bảo hiểm trả {v} cho {w}. Trong hồ sơ có chữ ký của bạn, hơi nghiêng, rất rõ.', 'The insurer pays {v} to {w}. Your signature is on the form, a little slanted and very clear.', { v: M(p.sum), w: to === 'sp' ? ['vợ hoặc chồng bạn', 'your spouse'] : to === 'kid' ? ['các con bạn', 'your children'] : ['gia đình bạn', 'your family'] }), 'end'); if (!S.ach.includes('baove')) S.ach.push('baove');
  };
  SY.addAct({ id: 'baohiem', cat: 'pap', a: [18, 110], pan: 'insure', free: 1, if: S => !S.jail && !S.mil, l: ['Bảo hiểm', 'Insurance'], s: S => pol(S, 'me') ? X('Nhân thọ {v}', 'Life cover {v}', { v: M(pol(S, 'me').sum) }) : ['Nhân thọ, sức khỏe, y tế', 'Life, private health, public health'], f: () => null });
})(globalThis.SY = globalThis.SY || {});
