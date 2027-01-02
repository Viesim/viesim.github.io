/* Sơ Yếu Lý Lịch: screens for trying for a baby, unlicensed brokers, licence points and the rented room. */
(function (SY) {
  'use strict';
  const UI = SY.ui, on = UI.on, P = UI.panels, { L, t, m, btn, sheet, head, at, kv, box } = UI;
  const opt = (a, v, x) => `<button type="button" class="opt" ${at(a, v)}${x.off ? ' disabled' : ''}>${t(x.l)}<small>${t(x.off || x.s)}</small></button>`;

  /* ---------- trying for a baby ---------- */
  const WHO = { m: ['phía người chồng', 'the husband\'s side'], f: ['phía người vợ', 'the wife\'s side'], b: ['cả hai người', 'both of you'], u: ['chưa rõ', 'not found'] };
  P.ttc = function (S) {
    const z = S.ttc, l = SY.ttcActs(S); if (!z || !l.length) return sheet(head(L('Chuyện có con', 'Trying for a child'), UI.pan.from) + `<div class="in"><p>${L('Chưa có gì để xem ở đây.', 'There is nothing to see here yet.')}</p></div>`);
    return sheet(head(L('Chuyện có con', 'Trying for a child'), UI.pan.from) + `<div class="in">${box(L('Hai người đang ở đâu', 'Where you are'), kv([[L('Đã cố', 'Trying for'), z.y + L(' năm', ' years')], z.dx && z.k > 0 && [L('Nguyên nhân', 'Cause'), t(WHO[z.who])], z.dx && !z.k && [L('Kết quả khám', 'Test results'), L('bình thường', 'normal')], z.n > 0 && [L('Số lần làm thụ tinh ống nghiệm', 'IVF rounds'), z.n], z.em > 0 && [L('Phôi đang trữ', 'Frozen embryos'), z.em]]))}
      ${l.map(x => opt('ttc', x.id, x)).join('')}<button type="button" class="opt" ${at('open', 'act')}>${L('Nhận con nuôi', 'Adopt a child')}<small>${L('Trong Hoạt động, một con đường khác để có gia đình đông hơn', 'Under Activities: another way to a bigger family')}</small></button>
      <p class="sm mut">${L('Khả năng thành công giảm theo tuổi người vợ và là ước tính của trò chơi, thấp hơn một chút so với số các phòng khám quảng cáo. Bảo hiểm y tế phần lớn không trả. Đây không phải lời khuyên y tế.', 'The odds fall with the age of the woman. They are the game\'s own estimate, a little below what clinics advertise. Health insurance covers very little. This is not medical advice.')}</p></div>`, 1);
  };
  on.ttc = v => UI.did(SY.ttcDo(UI.S, v));
  const home = UI.homeBox;
  UI.homeBox = (S, r) => (home ? home(S, r) : '') + (r.role === 'spouse' && S.ttc && S.ttc.co === r.id && S.ttc.y > 0 && SY.ttcActs(S).length ? `<button type="button" class="opt" ${at('open', 'ttc')}>${L('Chuyện có con', 'Trying for a child')}<small>${L(`Đã ${S.ttc.y} năm. Khám, chữa, hỗ trợ sinh sản`, `${S.ttc.y} years so far. Tests, treatment, fertility care`)}</small></button>` : '');

  /* ---------- the man in the café ---------- */
  P.broker = function (S, c) {
    const D = SY.ABROAD[c], v = SY.BROKER[c], off = SY.brokerOff(S, c);
    return sheet(head(L('Đi qua "cò"', 'Go through a broker'), UI.pan.from) + `<div class="in">${box(t(D.t), `<p>${L('Một người quen của người quen hứa lo trọn gói, không cần thi, bay trong hai tháng. Không có biên nhận.', 'A friend of a friend promises to arrange everything: no test, a flight within two months. There is no receipt.')}</p>` + kv([[L('Số tiền đòi', 'Asking price'), m(v)], [L('Khả năng mất trắng', 'Chance of losing it all'), UI.pc(SY.BRSCAM)], [L('Lương thật so với lời hứa', 'Real pay against the promise'), UI.pc(0.78)]]))}
      <p class="lawnote">${L('Luật cấm thu tiền môi giới của người lao động. Đi đúng đường thì chỉ trả tiền dịch vụ, và tra được tên công ty trong danh sách được cấp phép. Giá và khả năng ở đây là thông số trò chơi.', 'The law bans charging workers a broker fee. The proper way costs only a service fee, and the company can be looked up on the licensed list. The price and odds here are game settings.')}</p>${off ? `<p class="bad">${t(off)}</p>` : ''}</div>
      <div class="foot">${btn('back', undefined, L('Thôi, đi đúng đường', 'No, do it properly'), 'w')}${btn('broker', c, L('Đưa tiền ', 'Hand over ') + m(v), 'red w', off)}</div>`);
  };
  on.broker = c => { const r = SY.goBroker(UI.S, c); if (!r) return; if (r.ok) UI.pan = null; else UI.pan = { id: 'abroad', from: UI.pan && UI.pan.from && UI.pan.from.from }; UI.did(r); };
  UI.brokerRow = (S, c) => SY.BROKER[c] && !SY.brokerOff(S, c) ? btn('open', 'broker|' + c, L('Có người hứa lo nhanh...', 'Somebody offers a shortcut...'), 'alt s w') : '';

  /* ---------- while on a contract abroad ---------- */
  const work = P.work;
  P.work = function (S) {
    const h = work(S); if (!SY.contractor(S)) return h; const a = S.abroad, D = SY.ABROAD[a.c];
    return h.replace('<div class="in">', () => '<div class="in">' + box(L('Hợp đồng ở ', 'Contract in ') + t(D.t), kv([[L('Giấy tờ', 'Papers'), a.il ? L('ở lại trái phép', 'staying without papers') : L('hợp pháp', 'legal'), a.il ? 'bad' : ''], !a.il && [L('Hợp đồng còn', 'Contract left'), a.left + L(' năm', ' years')], [L('Thu nhập một tháng', 'Monthly pay'), m(D.pay * SY.abPay(S))], [L('Tiếng nước sở tại', 'The local language'), t(SY.LANGT[S.fl.langk || 0])]]) + (a.il ? `<p class="sm bad">${L('Bị phát hiện thì bị trục xuất, phạt 80 đến 100 triệu và không được đi lao động nước ngoài nữa.', 'If caught you are deported, fined 80 to 100m and barred from working abroad again.')}</p>` : '')));
  };

  /* ---------- licence and rented room, on the assets page ---------- */
  UI.roadBox = function (S) {
    const a = SY.roadNote(S), r = S.rt, rows = [a && SY.hasLic(S) && S.lp ? [L('Điểm bằng lái', 'Licence points'), S.lp.n + '/12'] : a && [L('Bằng lái', 'Licence'), L('đang bị tước', 'suspended')], r && [L('Tiền cọc phòng trọ', 'Deposit on your room'), m(r.dep)], r && [L('Chủ nhà', 'Landlord'), t(SY.LANDL[r.ll].t)]].filter(Boolean);
    return rows.length ? box(r ? a ? L('Chỗ ở và bằng lái', 'Your room and licence') : L('Chỗ ở', 'Your room') : L('Bằng lái', 'Driving licence'), kv(rows) + (r ? `<p class="sm mut">${L('Đổi phòng trọ trong Hoạt động, mục Giấy tờ.', 'Change rooms under Activities, Papers.')}</p>` : '')) : '';
  };
})(globalThis.SY = globalThis.SY || {});
