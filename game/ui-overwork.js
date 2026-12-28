/* Sơ Yếu Lý Lịch: the job abroad, and choosing where to travel. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, at, btn, seg, sheet, head, box, kv, EST, link } = UI, D = SY.DEST;
  UI.owBox = function (S) {
    const a = SY.osJob(S); if (!a) return ''; const c = SY.OSC[a.ct], n = SY.osNet(a.ct, a.g, a.sty, a.fam), sv = n.g - n.tax - n.live;
    return box(t(['Đi làm ở ' + c.t[0], 'Working in ' + c.t[1]]), `<p class="mut">${t([SY.D.occ[a.o].vi, SY.D.occ[a.o].en])} · ${t(SY.low(SY.OSJ[a.j].t))}</p>` + kv([[L('Lương một năm', 'Yearly pay'), `${t(SY.osCur(a.ct, a.g))}<br><span class="sm mut">${m(a.g)}</span>`], [L('Thuế, bảo hiểm', 'Tax and insurance') + ' ' + EST(), '−' + m(n.tax), 'sub'], [L('Sinh hoạt phí', 'Living costs') + ' ' + EST(), '−' + m(n.live), 'sub'], [L('Để dành một năm', 'Saved a year'), (sv < 0 ? '−' : '') + m(Math.abs(sv)), 'tot'], [L('Giấy tờ', 'Status'), a.v === 'pr' ? L('Thường trú', 'Permanent resident') : (a.v === 'grad' ? L('Ở lại sau tốt nghiệp', 'Post-study stay') : L('Visa lao động', 'Work visa')) + L(', còn ', ', ') + a.left + L(' năm', a.left === 1 ? ' year left' : ' years left')]]) + btn('open', 'osw', L('Cuộc sống ở đây', 'Your life there'), 's w'));
  };
  P.osw = function (S) {
    const a = SY.osJob(S); if (!a) { UI.pan = { id: 'work' }; return P.work(S); }
    return sheet(head(L('Cuộc sống ở nước ngoài', 'Life abroad'), 1) + `<div class="in">${UI.owBox(S).replace(/<button[^>]*data-v="osw"[^>]*>.*?<\/button>/, '')}
      ${box(L('Cách tiêu tiền', 'How you spend'), seg('ostyle', SY.OSTY.map((x, i) => [i, t(x)]), a.sty, L('Cách tiêu tiền', 'How you spend')) + `<p class="sm mut">${L('Tiết kiệm thì để dành nhanh hơn nhưng buồn hơn.', 'Frugal living saves faster and feels worse.')}</p>`)}
      <p class="sm mut">${t(SY.OSW[a.ct].v)}.</p>
      ${SY.osActs(S).map(x => `<button type="button" class="opt" ${at('osdo', x.id)}${x.off ? ' disabled' : ''}>${t(x.l)}<small>${t(x.s)}${x.off ? `<br><span class="bad">${t(x.off)}</span>` : ''}</small></button>`).join('')}
      <div style="height:10px"></div>${btn('src', 'visa', L('Xem nguồn', 'See the sources'), 'alt s')}</div>`, 1);
  };
  on.ostyle = v => { SY.osStyle(UI.S, +v); UI.save(); UI.draw(); };
  on.osdo = v => { const r = SY.doOs(UI.S, v); if (r && v === 'home') UI.pan = { id: 'work' }; UI.did(r); };

  /* ---------- travel ---------- */
  const F = () => UI.trip = Object.assign({ r: 'vn', s: 1, w: 'me' }, UI.trip);
  P.trip = function (S) {
    const f = F(), been = S.trv || {}, reg = Object.keys(SY.TREG), n = SY.tripCount(S), ids = Object.keys(D).filter(k => D[k].k === f.r); if (f.w !== 'me' && !SY.tripWith(S, f.w).length) f.w = 'me';
    return sheet(head(L('Đi du lịch', 'Travel'), 1) + `<div class="in"><p>${L('Bạn đã tới ', 'You have been to ')}<b>${n}/${Object.keys(D).length}</b>${L(' nơi, ', ' places on ')}${new Set(Object.keys(been).filter(k => D[k] && D[k].k !== 'vn').map(k => D[k].k)).size}/5${L(' châu lục ngoài chuyến trong nước.', ' continents, not counting trips at home.')}</p>
      <div class="tabs3" style="margin:12px 0">${reg.map(k => `<button type="button" ${at('trreg', k)} aria-pressed="${k === f.r}">${t(SY.TREG[k])}</button>`).join('')}</div>
      ${seg('trsty', SY.TSTY.map((x, i) => [i, t(x.t)]), f.s, L('Kiểu đi', 'Style'))}<div class="tabs3 t2" style="margin:10px 0">${Object.keys(SY.TWHO).filter(k => k === 'me' || SY.tripWith(S, k).length).map(k => `<button type="button" ${at('trwho', k)} aria-pressed="${k === f.w}">${t(SY.TWHO[k])}</button>`).join('')}</div>
      ${ids.map(k => { const d = D[k], off = SY.tripOff(S, k, f.s, f.w), p = SY.tripVisa(S, k); return `<button type="button" class="opt row" ${at('trgo', k)}${off ? ' disabled' : ''}><span>${t(d.t)}${been[k] ? ` <span class="tag ok">${L('Đã đi', 'Been')}${been[k] > 1 ? ' ' + been[k] : ''}</span>` : ''}<small>${d.v ? (p === 1 ? L('Không cần visa', 'No visa needed') : L('Xin visa, đậu khoảng ', 'Visa needed, about ') + Math.round(p * 100) + '%') : d.k === 'vn' ? L('Không cần giấy tờ gì thêm', 'No papers needed') : L('Miễn visa', 'Visa free')}${off ? `<br><span class="bad">${t(off)}</span>` : ''}</small></span><span class="r">${m(SY.tripCost(S, k, f.s, f.w))}</span></button>`; }).join('')}
      <p class="sm mut" style="margin-top:12px">${L('Mỗi năm một chuyến, tốn một lượt hoạt động. Chi phí và khả năng xin visa là ước tính; phí xin visa 4 triệu, bị từ chối không hoàn.', 'One trip a year, using one activity slot. Costs and visa odds are estimates; the visa fee is 4m and is not returned if you are refused.')}</p></div>`, 1);
  };
  on.trreg = v => { F().r = v; UI.draw(); }; on.trsty = v => { F().s = +v; UI.draw(); }; on.trwho = v => { F().w = v; UI.draw(); };
  on.trgo = v => { const f = F(), r = SY.doTrip(UI.S, v, f.s, f.w); if (r) { const z = UI.tried(); if (!z.dulich) { z.dulich = 1; UI.store.set('act', z); } } UI.did(r); };
})(globalThis.SY = globalThis.SY || {});
