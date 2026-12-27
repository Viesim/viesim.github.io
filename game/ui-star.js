/* Sơ Yếu Lý Lịch: the panel of a singer or TikToker. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, pc, at, btn, seg, sheet, head, box, kv, EST, link, barOf } = UI;
  /* thẻ ở mục Học và việc */
  UI.starBox = function (S) {
    if (S.age < 15 || S.jail || S.mil) return '';
    const s = S.star, sub = !s ? L('Làm thêm buổi tối hoặc theo nghề toàn thời gian', 'An evening sideline or a full-time career') : ['sing', 'tik'].filter(w => s[w]).map(w => `${t(SY.starTier(S, w))}, ${t(SY.fans(s[w].f))} ${L('người theo dõi', 'followers')}`).join(' · ');
    return `<p class="h3">${L('Nghề đặc biệt', 'Special careers')}</p>` + link('star' + (s ? '|' + (s.ft || (s.tik ? 'tik' : 'sing')) : ''), L('Ca sĩ, TikToker', 'Singer, TikToker'), sub);
  };
  const intro = { sing: ['Từ phòng trà tới liveshow. Cát sê theo hạng: từ 5 triệu tới 2 tỷ một đêm. Phần lớn ca sĩ dừng ở hạng D.', 'From lounges to your own concert. Fees by tier run from 5m to 2bn a night. Most singers stop at the D list.'], tik: ['Đăng video, livestream, bán hàng, nhận quảng cáo. Phần lớn kênh không bao giờ nuôi nổi chủ kênh.', 'Post, livestream, sell, take brand deals. Most channels never support their owner.'] };
  P.star = function (S, w) {
    w = w === 'tik' ? 'tik' : 'sing'; const s = S.star, a = s && s[w], no = SY.starOff(S), tabs = seg('startab', [['sing', L('Ca sĩ', 'Singer')], ['tik', 'TikToker']], w) + '<div style="height:14px"></div>';
    if (!a) return sheet(head(L('Nghề đặc biệt', 'Special careers'), 1) + `<div class="in">${tabs}${box(t(SY.STARK[w]), `<p>${t(intro[w])}</p><p class="sm mut">${L('Mỗi năm có 2 lượt riêng cho nghề này, 4 lượt nếu theo toàn thời gian. Không tốn lượt hoạt động thường.', 'You get 2 moves a year for this, or 4 full time, on top of your usual activities.')}</p>`)}${no ? `<p class="bad">${t(no)}</p>` : ''}${btn('starnew', w, w === 'sing' ? L('Bắt đầu đi hát', 'Start singing') : L('Lập kênh', 'Open a channel'), 'red w', !!no)}</div>`, 1);
    const T = w === 'sing' ? SY.SINGT : SY.KOLT, i = SY.starLv(S, w), nx = T[i + 1], full = s.ft === w;
    const acts = SY.starActs(S, w), row = x => `<button type="button" class="opt row" ${at('staract', w + ',' + x.id)}${x.off ? ' disabled' : ''}><span>${t(x.l)}<small>${x.off ? t(x.off) : t(x.s)}</small></span>${x.cost ? `<span class="r">${m(x.cost)}</span>` : x.free ? `<span class="r">${L('Không tốn lượt', 'No move')}</span>` : ''}</button>`;
    const ladder = `<ol class="rungs">${T.map((r, k) => `<li class="${k === i ? 'now' : k < i ? 'on' : ''}"><i>${k + 1}</i><span><b>${t(r[1])}</b>${k === i ? ` <span class="tag">${L('bạn ở đây', 'you are here')}</span>` : ''}<br><span class="mut sm">${k ? L('Từ ', 'From ') + t(SY.fans(r[0])) + L(' người theo dõi', ' followers') : L('Ai cũng bắt đầu ở đây', 'Everyone starts here')}${r[2] ? `. ${m(r[2])} ${L('đến', 'to')} ${m(r[3])} ${w === 'sing' ? L('một đêm', 'a night') : L('một bài quảng cáo', 'per sponsored post')}` : ''}</span></span></li>`).reverse().join('')}</ol>`;
    return sheet(head(L('Nghề đặc biệt', 'Special careers'), 1) + `<div class="in">${tabs}
      ${box(t(SY.starTier(S, w)), `<p class="score num">${t(SY.fans(a.f))}</p><p class="sm mut">${L('người theo dõi', 'followers')}${nx ? L('. Hạng tiếp theo từ ', '. Next tier from ') + t(SY.fans(nx[0])) : ''}</p>` + kv([[w === 'sing' ? L('Giọng trời cho', 'Natural voice') : L('Duyên trước ống kính', 'Camera charm'), t(SY.TLT(w)[SY.starTal(a)])], [L('Tay nghề', 'Skill'), Math.round(a.sk) + '/100'], s.last && [L('Năm vừa rồi còn lại', 'Kept last year'), m(s.last.net)], s.last && s.last.tax && [L('Thuế đã nộp', 'Tax paid'), m(s.last.tax)], [L('Cả đời', 'Lifetime'), m(s.sum), 'tot'], s.ag && [L('Công ty quản lý giữ', 'Management keeps'), pc(s.ag.cut) + L(', còn ', ', ') + s.ag.y + L(' năm', ' years left')], s.bad && [L('Số lần bị xử lý', 'Times penalised'), s.bad]]) + `<div><p class="sm">${L('Kiệt sức', 'Burnout')} <b class="num">${Math.round(s.burn)}</b></p>${barOf(s.burn, 'var(--red)')}</div>${s.sc >= 5 ? `<div style="margin-top:8px"><p class="sm">${L('Tai tiếng', 'Scandal')} <b class="num">${Math.round(s.sc)}</b></p>${barOf(s.sc, 'var(--red)')}</div>` : ''}`)}
      ${no ? `<p class="bad">${t(no)}</p>` : ''}<p class="h3">${L('Năm nay', 'This year')} <span class="mut sm">${L('còn ', '')}${SY.starLeft(S)}${L(' lượt', ' moves left')}</span></p>${acts.map(row).join('')}
      <div style="height:12px"></div>${full ? btn('starpart', undefined, L('Thôi làm toàn thời gian', 'Go back to part time'), 'alt w') : btn('starfull', w, S.job ? L('Nghỉ việc, theo nghề toàn thời gian', 'Quit your job and do this full time') : L('Theo nghề toàn thời gian', 'Do this full time'), 'w', !!no || S.age < 18 || !SY.canWork(S))}
      <p class="sm mut" style="margin:8px 0 16px">${L('Toàn thời gian: 4 lượt một năm, thu nhập cao hơn, không có bảo hiểm và không có thưởng Tết.', 'Full time: 4 moves a year and higher income, with no insurance and no Tết bonus.')}</p>
      ${box(L('Các hạng', 'The tiers'), ladder + `<p class="sm mut">${w === 'sing' ? L('Cát sê theo khung báo chí nêu năm 2024. Ngưỡng người theo dõi, số đêm và chi phí là ước tính.', 'Fees follow ranges reported in 2024. Follower thresholds, number of nights and costs are estimates.') : L('Giá quảng cáo theo báo giá thị trường Việt Nam. Ngưỡng người theo dõi và các khoản thu khác là ước tính.', 'Post prices follow Vietnamese market quotes. Thresholds and other income are estimates.')}</p>`)}
      <p class="sm mut">${L('Doanh thu tới 1 tỷ một năm không phải nộp thuế; trên mức đó tính như cá nhân kinh doanh dịch vụ.', 'No tax on revenue up to 1bn a year; above that you are taxed as a self-employed service business.')}</p>${btn('src', L('người nổi tiếng', 'creator'), L('Xem nguồn', 'See the sources'), 'alt s')}</div>`, 1);
  };
  on.startab = v => { UI.pan.v = v; UI.draw(); };
  on.starnew = w => UI.did(SY.starStart(UI.S, w));
  on.starfull = w => UI.did(SY.starFull(UI.S, w));
  on.starpart = () => UI.did(SY.starPart(UI.S));
  on.staract = v => { const [w, id] = v.split(','), r = SY.doStar(UI.S, w, id); UI.did(r && r.t ? r : null); };
})(globalThis.SY = globalThis.SY || {});
