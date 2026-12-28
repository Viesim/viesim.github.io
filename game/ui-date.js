/* Sơ Yếu Lý Lịch: the screen for meeting people: the ways, the filters, the profiles. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, pc, at, btn, seg, esc, sheet, head, box, kv, EST } = UI;
  const F = () => UI.df || (UI.df = { sx: '', ag: 1, ed: 0, sr: 3, vf: 0, pl: 0, ph: 0 });
  const sx = S => { const f = F(); if (!f.sx) f.sx = S.me.sex === 'M' ? 'F' : 'M'; return f; };
  const who = S => `<p class="sm mut">${L('Bạn muốn gặp', 'You would like to meet')}</p>${seg('dtf', [['sx,M', L('Nam', 'Men')], ['sx,F', L('Nữ', 'Women')], ['sx,B', L('Cả hai', 'Both')]], 'sx,' + sx(S).sx, L('Muốn gặp', 'Meet'))}`;
  P.love = function (S) {
    const l = SY.dtList(S), f = sx(S), W = SY.DTWAY, taken = S.rel.some(r => r.alive && (r.role === 'partner' || r.role === 'spouse'));
    if (taken) { UI.pan = { id: 'rel' }; return P.rel(S); }
    const row = k => { const w = W[k], off = SY.dtOff(S, k), wait = l && l.k === k && l.left > 0; return `<button type="button" class="opt row" ${k === 'app' && !wait ? at('open', 'dtapp') : wait ? at('open', 'dtl') : at('dtgo', k)}${off && !wait ? ' disabled' : ''}><span>${t(w.t)}<small>${wait ? L('Còn hồ sơ chưa xem hết', 'Profiles still waiting') : off ? t(off) : t(w.s) + (w.p ? L('. Khả năng khoảng ', '. Odds about ') + pc(w.p(S)) : '')}</small></span>${w.c ? `<span class="r">${m(w.c)}</span>` : ''}</button>`; };
    return sheet(head(L('Tìm người yêu', 'Look for love'), 1) + `<div class="in"><p class="mut">${L('Còn ', '')}<b>${SY.actsLeft(S)}</b>${L(' lượt năm nay. Mỗi cách tốn một lượt, thử một lần một năm.', ' left this year. Each way takes one and can be tried once a year.')}</p>
      ${box('', who(S))}<div style="height:12px"></div>${Object.keys(W).map(row).join('')}
      <p class="sm mut">${EST()} ${L('Tinh thần, nhan sắc, uy tín, nổi tiếng làm khả năng tăng hoặc giảm.', 'Mood, looks, standing and fame move the odds.')}</p></div>`, 1);
  };
  P.dtapp = function (S) {
    const f = sx(S), off = SY.dtOff(S, 'app'), yn = (k, a, b) => seg('dtf', [[k + ',0', a], [k + ',1', b]], k + ',' + f[k], '');
    return sheet(head(t(SY.DTWAY.app.t), 1) + `<div class="in">${box(L('Bộ lọc', 'Filters'), who(S)
      + `<p class="sm mut">${L('Tuổi', 'Age')}</p>${seg('dtf', SY.DTAGE.map((a, i) => ['ag,' + i, i === 3 ? L('Tùy', 'Any') : a[UI.k]]), 'ag,' + f.ag, L('Tuổi', 'Age'))}`
      + `<p class="sm mut">${L('Đang tìm', 'Looking for')}</p>${seg('dtf', [['sr,0', L('Cưới', 'Marriage')], ['sr,1', L('Nghiêm túc', 'Serious')], ['sr,2', L('Cứ quen đã', 'Casual')], ['sr,3', L('Tùy', 'Any')]], 'sr,' + f.sr, L('Mục đích', 'Purpose'))}`
      + `<p class="sm mut">${L('Học vấn', 'Education')}</p>${yn('ed', L('Tùy', 'Any'), L('Từ đại học', 'University'))}`)}<div style="height:12px"></div>
      ${box(L('Hồ sơ của bạn', 'Your profile'), `<p class="sm mut">${L('Ảnh', 'Photos')}</p>${yn('ph', L('Ảnh thật', 'Real photos'), L('Chỉnh thật đẹp', 'Heavily edited'))}<p class="sm mut">${f.ph ? L('Dễ được hẹn hơn 10 điểm %, nhưng gặp mặt có thể vỡ mộng.', 'Ten points better odds of a date, but meeting face to face may go badly.') : L('Người đến gặp biết mình sẽ gặp ai.', 'Whoever comes knows whom they will meet.')}</p>
        <p class="sm mut">${L('Gói', 'Plan')}</p>${yn('pl', L('Miễn phí', 'Free'), L('Trả phí, ', 'Paid, ') + m(SY.DTPLUS))}<p class="sm mut">${f.pl ? L('Tám hồ sơ, năm lượt nhắn, lọc được hồ sơ đã xác minh.', 'Eight profiles, five messages, and a filter for verified people.') : L('Năm hồ sơ, ba lượt nhắn.', 'Five profiles, three messages.')}</p>${f.pl ? yn('vf', L('Mọi hồ sơ', 'All profiles'), L('Chỉ đã xác minh', 'Verified only')) : ''}`)}
      <p class="sm mut" style="margin:12px 0">${EST()} ${L('Giá và tỷ lệ là thông số trò chơi. Ứng dụng này không có thật. Hồ sơ giả thì có.', 'Prices and odds are game settings. This app is not real. Fake profiles are.')}</p>${off ? `<p class="sm bad">${t(off)}</p>` : ''}${btn('dtgo', 'app', L('Xem hồ sơ', 'See profiles'), 'red w', !!off)}</div>`, 1);
  };
  P.dtl = function (S) {
    const d = SY.dtList(S); if (!d) { UI.pan = { id: 'love' }; return P.love(S); }
    const one = (p, i) => `<li><div class="item"><span class="photo">${SY.relFace(S, { id: 1, role: 'friend', sex: p.sex, age: p.age, c: 60, look: SY.lookAs(S, p) })}</span><div class="g"><b>${esc(SY.short(p.n))}, ${p.age}</b> ${d.k === 'app' ? `<span class="tag${p.v ? ' ok' : ''}">${p.v ? L('Đã xác minh', 'Verified') : L('Chưa xác minh', 'Not verified')}</span>` : ''}<p>${t(p.job)}${p.lvl === 2 && p.age >= 22 ? L(', tốt nghiệp đại học', ', graduate') : ''}</p><p style="color:var(--text)">${t(p.ab)}</p><p>${t(SY.DTSEEK[p.sr])} · ${L('hợp nhau ', 'match ')}${p.cp}%</p>${p.cl ? `<p class="warn">${t(p.cl)}</p>` : ''}${p.st ? `<p class="${p.st === 'no' ? 'bad' : 'ok'}">${p.st === 'no' ? L('Không thành', 'No luck') : L('Đã hẹn gặp', 'You have a date')}</p>` : `<p>${L('Khả năng đồng ý khoảng ', 'About ')}<b>${pc(SY.dtOdds(S, p))}</b>${L('', ' likely to say yes')}</p>`}</div>${p.st ? '' : btn('dtlike', i, d.k === 'ev' ? L('Xin gặp lại', 'Meet again') : L('Nhắn tin', 'Message'), 's', d.left <= 0)}</div></li>`;
    return sheet(head(t(SY.DTWAY[d.k].t), 1) + `<div class="in"><p>${L('Còn ', '')}<b>${d.left}</b>${d.k === 'ev' ? L(' lần xin gặp lại.', ' more chances to ask.') : L(' lượt nhắn tin.', ' messages left.')} <span class="mut">${L('Hồ sơ chỉ còn tới hết năm nay.', 'These profiles last until the end of this year.')}</span></p><ul class="list">${d.l.map(one).join('')}</ul>${d.k === 'app' ? `<p class="sm mut">${L('Chưa xác minh không có nghĩa là giả. Đừng chuyển tiền cho người chưa từng gặp.', 'Not verified does not mean fake. Never send money to someone you have not met.')}</p>${btn('src', L('hẹn hò', 'dating'), L('Xem nguồn', 'See the sources'), 'alt s')}` : ''}</div>`, 1);
  };
  on.dtf = v => { const [k, x] = v.split(','), f = F(); f[k] = k === 'sx' ? x : +x; if (k === 'pl' && !f.pl) f.vf = 0; UI.draw(); };
  on.dtgo = k => { const S = UI.S, f = sx(S); if (SY.DTWAY[k].p) { UI.did(SY.dtMeet(S, k, f.sx)); return; } const r = SY.dtSearch(S, k, Object.assign({}, f)); if (r) UI.pan = { id: 'dtl', from: { id: 'love', from: { id: 'act' } } }; UI.did(r); };
  on.dtlike = i => { const r = SY.dtLike(UI.S, +i); if (r && r.ok && !UI.S.q.length && !SY.dtList(UI.S)) UI.pan = { id: 'rel' }; UI.did(r); };
})(globalThis.SY = globalThis.SY || {});
