/* Sơ Yếu Lý Lịch: years that hit everyone at once. Storm, epidemic, property crash, slump, boom. Pure logic.
   S.big = { k: loại, y: năm thứ mấy, a: tuổi lúc bắt đầu }; S.bigs = số lần từng loại; S.bigz: tuổi lúc cú gần nhất kết thúc.
   Khả năng và mức ảnh hưởng là thông số trò chơi, không phải dự báo. */
(function (SY) {
  'use strict';
  const { X, log, chance } = SY;
  /* pr: khả năng một năm; len: kéo dài; tác động theo từng năm. z: chứng khoán, prop: giá nhà đất, lay: khả năng mất việc, rev: doanh thu cơ sở kinh doanh, fp: giá nông sản, raise: lương */
  const D = SY.SHOCK = {
    bao: { t: ['Năm bão lớn', 'The year of the great storm'], pr: 0.03, len: 1, lay: [1.2], rev: [0.9], ev: 'bg_bao' },
    dich: { t: ['Dịch bệnh lan rộng', 'An epidemic'], pr: 0.013, len: 2, z: [-0.28, 0.12], lay: [2.4, 1.5], rev: [0.72, 0.9], raise: [-0.02, -0.01], fp: [-0.12, 0], ev: 'bg_dich' },
    bds: { t: ['Bất động sản đóng băng', 'The property freeze'], pr: 0.02, len: 3, z: [-0.18, -0.05, 0.05], prop: [-0.17, -0.09, -0.03], lay: [1.4, 1.3, 1], rev: [0.94, 0.95, 1], ev: 'bg_bds' },
    suy: { t: ['Kinh tế khó khăn', 'A hard economy'], pr: 0.022, len: 2, z: [-0.3, 0.08], prop: [-0.04, -0.01], lay: [2.3, 1.6], rev: [0.86, 0.94], raise: [-0.018, -0.008], fp: [-0.1, 0], ev: 'bg_suy' },
    len: { t: ['Những năm tăng trưởng nóng', 'The boom years'], pr: 0.028, len: 2, z: [0.24, 0.06], prop: [0.13, 0.08], lay: [0.5, 0.7], rev: [1.12, 1.06], raise: [0.018, 0.01], fp: [0.08, 0], ev: 'bg_len' }
  };
  SY.shockIs = (S, k) => !!S.big && S.big.k === k;
  SY.shockK = function (S, f) { const b = S.big, d = b && D[b.k], v = d && d[f] ? d[f][Math.min(b.y, d[f].length - 1)] : undefined; return v === undefined ? f === 'lay' || f === 'rev' ? 1 : 0 : v; };
  /* mỗi ngành chịu khác nhau */
  const HARD = { dich: ['pho', 'cafe', 'homestay', 'karaoke', 'gym', 'luhanh', 'khachsan', 'nhahang', 'nail', 'toc', 'trasua', 'pickle', 'lopthem', 'daythem', 'trungtam', 'luyenthi', 'duhoc', 'studio', 'maymac'], bds: ['xaydung', 'noithat'], bao: ['farm', 'nongsan', 'homestay', 'khachsan'] }, SOFT = { dich: ['online', 'nhathuoc', 'phanmem', 'game', 'logistics', 'ai'] };
  SY.shockBiz = function (S, b) { const k = SY.shockK(S, 'rev'); if (!S.big || k === 1) return 1; const id = SY.bizT(b).id, h = (HARD[S.big.k] || []).includes(id), s = (SOFT[S.big.k] || []).includes(id); return h ? Math.max(0.45, 1 - (1 - k) * 1.8 - 0.06) : s ? 1 + (1 - k) * 0.4 : k; };
  /* miền Bắc và miền Trung hay có bão hơn */
  const P = (S, k) => D[k].pr * (k === 'bao' ? { N: 1.1, C: 1.6, S: 0.35 }[SY.prov(S).reg] || 1 : 1);

  /* chỉ số giá nhà đất chung: lệch khỏi mức bình thường trong những năm sốt đất, đóng băng, rồi quay lại dần */
  SY.propIx = S => Math.exp(S.pix || 0);
  SY.SHOCKK = 1.35;
  SY.shockYear = function (S) { shock(S); const p = S.pix || 0, q = p * 0.8 + SY.shockK(S, 'prop'); S.pg = Math.exp(q - p); S.pix = Math.abs(q) < 0.004 ? 0 : q; };
  function shock(S) {
    const b = S.big; if (b) { if (++b.y >= D[b.k].len) { S.big = null; S.bigz = S.age; if (S.age >= 12 && b.k !== 'bao' && b.k !== 'len') log(S, X('{n} đã qua. Người ta lại than phiền về những chuyện nhỏ, và thế là dấu hiệu tốt.', '{n} is over. People are back to complaining about small things, which is a good sign.', { n: SY.low(D[b.k].t).map((x, i) => i ? 'The ' + x.replace(/^(the|an|a) /, '') : SY.cap([x])[0]) }), 'life'); } return; }
    if (S.age < 4 || S.bigz !== undefined && S.age - S.bigz < 4) return;
    for (const k in D) if (chance(S, P(S, k) * SY.SHOCKK)) { S.big = { k, y: 0, a: S.age }; S.bigs = S.bigs || {}; S.bigs[k] = (S.bigs[k] || 0) + 1; S.yr.big = k; if (S.age < 18) log(S, KID[k], 'life'); else if (S.jail || S.mil || S.abroad || SY.wayOut(S)) log(S, X('Ở nhà đang là {n}. Bạn theo dõi qua điện thoại và tin nhắn chậm.', 'Back home it is {n}. You follow it through a phone and late messages.', { n: SY.low(D[k].t) }), 'life'); else SY.enqueue(S, D[k].ev); break; }
  }
  const KID = { bao: ['Bão lớn đi qua. Cả nhà ngủ chung một phòng, và bạn thấy đó là đêm vui nhất năm.', 'A great storm passes over. The whole family sleeps in one room, and you think it is the best night of the year.'], dich: ['Trường đóng cửa vì dịch. Bạn học qua màn hình và học được cách tắt tiếng.', 'School closes for the epidemic. You learn through a screen, and learn how to mute it.'], bds: ['Người lớn trong nhà nói nhỏ về một lô đất. Từ "lãi" xuất hiện trong mọi bữa cơm.', 'The adults talk quietly about a plot of land. The word "interest" turns up at every meal.'], suy: ['Năm nay kinh tế khó khăn. Bố mẹ bảo Tết này áo cũ vẫn đẹp.', 'Times are hard this year. Your parents say last year\'s clothes still look lovely for Tết.'], len: ['Người người mở cửa hàng. Bạn được ăn gà rán hai lần trong một tháng.', 'Everybody is opening a shop. You have fried chicken twice in one month.'] };
})(globalThis.SY = globalThis.SY || {});
