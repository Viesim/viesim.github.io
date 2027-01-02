/* Sơ Yếu Lý Lịch: screens for riding for an app, living with a disability and an apartment building. */
(function (SY) {
  'use strict';
  const UI = SY.ui, on = UI.on, P = UI.panels, { L, t, m, btn, sheet, head, at, kv, box, EST } = UI;
  P.ride = function (S) {
    if (!SY.riding(S)) return sheet(head(L('Chạy xe', 'Riding'), UI.pan.from) + `<div class="in"><p>${L('Bạn không còn chạy xe qua ứng dụng.', 'You no longer ride for an app.')}</p></div>`);
    const x = SY.rideOf(S), ins = x.ins;
    return sheet(head(L('Giờ chạy, số sao, bảo hiểm', 'Hours, stars and insurance'), UI.pan.from) + `<div class="in">${box(L('Tháng này', 'This month'), kv([[L('Về tay một tháng', 'Take-home a month'), m(SY.payOf(S).p.free)], [L('Số sao', 'Stars'), SY.num(x.r, 2)[UI.k]], [L('Số cuốc đã chạy', 'Trips so far'), SY.group(x.n, UI.k ? ',' : '.')]]))}
      <p class="h3">${L('Chạy bao nhiêu', 'How much you ride')}</p>${SY.GGM.map((d, i) => `<button type="button" class="opt${x.m === i ? ' on' : ''}" aria-pressed="${x.m === i}" ${at('ridem', i)}>${t(d.l)}<small>${t(d.s)}. ${L('Thu nhập', 'Income')} ${Math.round(d.k * 100)}%, ${L('tai nạn khoảng', 'accidents about')} ${SY.num(d.acc * 100, 1)[UI.k]}% ${L('một năm', 'a year')} ${EST()}</small></button>`).join('')}
      ${box(L('Nếu bạn ngã xe', 'If you fall'), `<p>${L('Ứng dụng gọi bạn là đối tác, nên không ai đóng bảo hiểm tai nạn cho bạn. Bạn tự đóng được.', 'The app calls you a partner, so nobody pays accident insurance for you. You can pay it yourself.')}</p><p class="sm mut">${L('Mức đóng ', 'The cost is ')}${SY.full(SY.VINS())}${L(' một năm. Ví dụ suy giảm 20% khả năng lao động sau ba năm đóng: nhận một lần ', ' a year. Example: a 20% loss of capacity after three years pays a one-off ')}${m(SY.vinsPay(20, 3))}.</p>` + btn('rideins', undefined, ins ? L('Ngừng đóng', 'Stop paying') : L('Đóng bảo hiểm tai nạn tự nguyện', 'Buy accident insurance'), ins ? 'alt s w' : 's w', !ins && S.cash < SY.VINS() ? [L('Chưa đủ tiền', 'Not enough cash'), L('Chưa đủ tiền', 'Not enough cash')] : null))}
      <p class="sm mut">${L('Ứng dụng khấu trừ thuế trên từng cuốc; doanh thu cả năm dưới 1 tỷ đồng thì được hoàn lại, nên trò chơi không trừ thuế.', 'The app withholds tax on each trip. With yearly revenue under 1bn it is refunded, so the game takes no tax.')}</p></div>`, 1);
  };
  on.ridem = v => { SY.rideSet(UI.S, 'm', v); UI.save(); UI.draw(); };
  on.rideins = () => UI.did(SY.rideSet(UI.S, 'ins'));
  /* ô trong Hồ sơ */
  UI.disBox = function (S) {
    const d = S.dis; if (!d) return ''; const a = SY.disAid(S);
    return box(t(SY.DIS[d.k].t), kv([[L('Mức độ', 'Level'), d.cert ? t(SY.DISLV[d.lv]) : L('Chưa xác nhận', 'Not yet assessed')], [L('Từ', 'Since'), d.a ? L('năm ', 'age ') + d.a + L(' tuổi', '') : L('khi sinh ra', 'birth')], [L('Dụng cụ trợ giúp', 'Equipment'), d.aid ? t(SY.DIS[d.k].aid) : L('Chưa có loại tốt', 'Nothing good yet')], a > 0 && [L('Trợ cấp một tháng', 'Monthly allowance'), m(a)]]) + `<p class="sm mut">${L('Những rào cản khi xin việc trong trò chơi là ước tính: chúng nằm ở nơi tuyển dụng, không nằm ở bạn.', 'The job barriers in this game are estimates. They lie with employers, not with you.')}</p>`);
  };
})(globalThis.SY = globalThis.SY || {});
