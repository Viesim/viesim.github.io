/* Sơ Yếu Lý Lịch: old age. Where to live, and giving property away. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, at, btn, sheet, head, box, kv, EST, esc } = UI;
  P.elder = function (S, v) {
    const e = S.eld || { k: '' }, no = SY.eldOff(S), kids = SY.eldKids(S), done = !!S.yr.eld, c = SY.costs(S), it = (id, l, s, r, cur) => `<button type="button" class="opt row" ${at('eldset', id)}${cur || no || done ? ' disabled' : ''}><span>${l}${cur ? ` <span class="tag ok">${L('hiện tại', 'now')}</span>` : ''}<small>${s}</small></span>${r ? `<span class="r">${r}</span>` : ''}</button>`;
    const i = /^g\d+$/.test(v || '') ? +v.slice(1) : -1, a = S.assets[i];
    if (a && SY.isProp(a)) return sheet(head(L('Cho con ', 'Give away: ') + t(SY.low(a.n)), 1) + `<div class="in"><p>${L('Giá trị hiện tại ', 'Worth now ')}<b>${m(a.v)}</b>. ${L('Nhà đất cha mẹ cho con được miễn thuế thu nhập cá nhân.', 'Property given by parents to children is exempt from personal income tax.')}</p><p class="mut">${L('Cho rồi thì không còn là của bạn. Kèm điều kiện được ở tới cuối đời thì bạn an toàn hơn, còn con thì vui ít hơn một chút. Cho lệch thì các con còn lại sẽ buồn.', 'Once given, it is no longer yours. A condition that you may live there for life keeps you safer, and pleases your child a little less. Uneven gifts hurt the others.')}</p>${S.rel.filter(r => r.alive && r.role === 'child' && r.age >= 18).map(r => box(esc(r.n) + `, ${r.age}`, `<div class="btns">${btn('eldgive', i + ',' + r.id + ',1', L('Cho, giữ quyền ở', 'Give, keep the right to live there'), 's')}${btn('eldgive', i + ',' + r.id + ',0', L('Cho hẳn', 'Give outright'), 'alt s')}</div>`)).join('') || `<p>${L('Bạn chưa có con đủ 18 tuổi.', 'You have no child of 18 or over.')}</p>`}</div>`, 1);
    const props = S.assets.map((x, n) => [x, n]).filter(x => SY.isProp(x[0]));
    return sheet(head(L('Cuộc sống tuổi già', 'Living in old age'), 1) + `<div class="in">
      ${no ? `<p class="bad">${t(no)}</p>` : done ? `<p class="mut">${L('Năm nay bạn đã chuyển chỗ ở một lần rồi.', 'You have already moved once this year.')}</p>` : ''}
      <p class="h3">${L('Ở đâu', 'Where to live')}</p>
      ${it('', L('Ở nhà mình', 'In your own home'), L('Tự do nhất. Từ 75 tuổi, ở một mình khi sức khỏe yếu thì dễ buồn', 'The most freedom. From 75, living alone in poor health wears you down'), '', !e.k)}
      ${kids.map(r => it('con,' + r.id, L('Ở với ', 'With ') + esc(SY.short(r.n)), L(`Độ thân ${Math.round(r.c)}. Càng thân ở chung càng vui`, `Closeness ${Math.round(r.c)}. The closer you are, the better it goes`), '', e.k === 'con' && e.id === r.id)).join('')}
      ${it('ngay', L('Trung tâm chăm sóc ban ngày', 'Day care centre'), L('Ban ngày có bạn, tối về nhà', 'Company by day, home at night'), m(SY.DAYCARE), e.k === 'ngay')}
      ${SY.CARE.map((x, n) => it('vien,' + n, t(x.t), [L('Rẻ nhất, ồn, có người trông', 'Cheapest, noisy, someone is always there'), L('Có vườn, có bác sĩ mỗi tuần', 'A garden and a weekly doctor'), L('Phòng riêng, điều dưỡng ngày đêm', 'A private room and nurses day and night')][n], m(x.v), e.k === 'vien' && e.t === n)).join('')}
      <p class="sm mut">${L('Giá một tháng. Viện dưỡng lão 6 đến 25 triệu, trung tâm ban ngày công lập ở Hà Nội 5,68 triệu theo báo chí 2026. Ba hạng viện là cách chia của trò chơi.', 'Prices per month. Care homes run from 6m to 25m, and a public day centre in Hanoi costs 5.68m, per 2026 press reports. The three classes are the game\'s own.')}</p>
      ${box(L('Chi tiêu một năm hiện tại', 'Your yearly costs now'), kv([[L('Ăn ở, đi lại', 'Living costs'), m(c.live)], c.rent && [L('Thuê nhà', 'Rent'), m(c.rent)], c.care && [L('Chăm sóc', 'Care'), m(c.care)], [L('Tiền mặt và tiết kiệm', 'Cash and savings'), m(S.cash + S.inv.dep), 'tot']]))}
      ${props.length ? `<p class="h3">${L('Chia nhà đất khi còn sống', 'Give property while you are alive')}</p>${props.map(([x, n]) => { const off = SY.giveOff(S, x); return `<button type="button" class="opt row" ${at('open', 'elder|g' + n)}${off ? ' disabled' : ''}><span>${t(x.n)}<small>${off ? t(off) : L('Chọn người nhận', 'Choose who gets it')}</small></span><span class="r">${m(x.v)}</span></button>`; }).join('')}` : ''}
      ${(S.gave || []).length ? box(L('Đã cho', 'Given'), `<ul class="list">${S.gave.map(x => { const r = S.rel.find(q => q.id === x.id); return `<li>${t(x.a.n)}: ${esc(r ? SY.short(r.n) : '')}${x.keep ? L(', bạn được ở tới cuối đời', ', you may live there for life') : ''}${x.sold ? L(', đã bán', ', sold') : ''}</li>`; }).join('')}</ul>`) : ''}
      ${btn('open', 'will', L('Di chúc', 'Your will'), 'alt w')}</div>`, 1);
  };
  on.eldset = v => { const [k, x] = v.split(','); UI.did(SY.eldSet(UI.S, k, x)); };
  on.eldgive = v => { const [i, id, k] = v.split(','), r = SY.giveProp(UI.S, +i, id, +k); if (r) UI.pan = { id: 'elder' }; UI.did(r); };
})(globalThis.SY = globalThis.SY || {});
