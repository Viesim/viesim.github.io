/* Sơ Yếu Lý Lịch: helping the player find things. Suggestions on the main screen, activities in groups, goals, and what to try in the next life. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { esc, t, L, m, ic, at, btn, sheet, head, store } = UI, barOf = v => UI.barOf(v);
  const go = () => ic('go').replace('<svg', '<svg width="20" height="20"'), row = (a, v, l, s, r) => `<button type="button" class="opt row" ${at(a, v)}><span>${l}${s ? `<small>${s}</small>` : ''}</span>${r || go()}</button>`;
  /* which activities this player has ever done, in any life on this device */
  UI.tried = () => store.get('act') || {};
  UI.tipsOn = () => store.get('tip') !== 0;
  on.tips = () => { store.set('tip', UI.tipsOn() ? 0 : 1); UI.draw(); };

  /* ---------- the card under the diary ---------- */
  const goalLine = S => { const k = S.goal; if (!k || !SY.GOALS[k]) return ''; const done = S.ach.includes(k), late = SY.goalLate(S, k);
    return row('open', 'goals', done ? `${L('Đạt mục tiêu: ', 'Goal reached: ')}${t(SY.ACH[k])}` : `${L('Mục tiêu: ', 'Goal: ')}${t(SY.ACH[k])}`, done ? L('Chọn mục tiêu tiếp theo', 'Pick the next one') : late ? L('Không còn kịp trong đời này. Chọn mục tiêu khác', 'Too late in this life. Pick another') : (p => (p ? t(p.t) + '. ' : '') + t(SY.GOALS[k][2]))(SY.goalProg(S, k)), done ? `<span class="r tag ok">${L('Xong', 'Done')}</span>` : ''); };
  UI.guide = function (S) {
    if (S.q.length || S.age < 1) return S.q.length ? '' : first(S);
    if (!UI.tipsOn()) return S.goal ? `<div class="tips">${goalLine(S)}</div>` : '';
    if (S.age < 6) return first(S);
    const l = SY.tips(S, UI.tried()); if (!l.length && !S.goal) return '';
    return `<div class="tips"><p class="h3">${L('Năm nay có thể làm', 'Worth a look this year')}</p>${l.map(x => row(x.a, x.v, t(x.l), t(x.s))).join('')}${S.goal ? goalLine(S) : row('open', 'goals', L('Chọn một mục tiêu cho đời này', 'Pick a goal for this life'), L('Có ' + SY.goalsNow(S).length + ' dấu mốc còn kịp', SY.goalsNow(S).length + ' milestones are still open'))}</div>`;
  };
  /* the first minutes of the first life */
  const first = S => UI.gal().l.length || !UI.tipsOn() ? '' : `<div class="tips"><p class="h3">${L('Cách chơi', 'How to play')}</p><ol class="how"><li>${S.fast ? L('Bấm con dấu đỏ để đi tới chuyện lớn tiếp theo, nhiều nhất 10 năm một lần.', 'Tap the red stamp to jump to the next big moment, up to 10 years at a time.') : L('Bấm con dấu đỏ +1 để sống thêm một năm.', 'Tap the red +1 stamp to live one more year.')}</li><li>${L('Có tình huống thì chọn cách xử lý. Không có đáp án đúng cho mọi người.', 'When something comes up, choose what to do. No answer suits everyone.')}</li><li>${L('Từ 6 tuổi, trước khi bấm tiếp, mở bốn mục bên dưới xem năm đó làm được gì.', 'From age 6, open the four tabs below before moving on, to see what you can do that year.')}</li></ol></div>`;

  /* ---------- activities, in groups ---------- */
  const TAB = [['top', ['Gợi ý', 'Suggested']], ['hp', ['Sức khỏe', 'Health']], ['edu', ['Học hành', 'Learning']], ['soc', ['Bạn bè', 'People']], ['fun', ['Giải trí', 'Fun']], ['img', ['Ngoại hình', 'Looks']], ['pap', ['Giấy tờ', 'Papers']], ['law', ['Phạm luật', 'Crime']]];
  const inTab = (x, k) => k === 'law' ? SY.LAWLESS.includes(x.cat) : x.cat === k;
  function item(S, x, tr, here) {
    const mark = here || x.off || SY.LAWLESS.includes(x.cat) ? '' : x.fresh ? `<span class="tag ok">${L('Mới mở', 'New')}</span>` : Object.keys(tr).length >= 6 && !tr[x.id] ? `<span class="tag">${L('Chưa thử', 'Untried')}</span>` : '';
    return `<button type="button" class="opt row" ${at(x.pan || x.opts ? 'open' : 'do', x.pan || (x.opts ? 'actopt|' + x.id : x.id))}${x.off && !(x.pan && SY.dtList(S)) ? ' disabled' : ''}><span>${t(x.l)} ${mark}${x.s || x.off ? `<small>${x.off ? t(x.off) : t(x.s)}</small>` : ''}</span>${x.cost ? `<span class="r">${m(x.cost)}</span>` : x.free ? UI.free() : ''}</button>`;
  }
  /* what the player does most, then what has just opened, then a few things never tried */
  function top(S, l, tr) {
    const ok = l.filter(x => !x.off && !SY.LAWLESS.includes(x.cat) && !SY.NOTIP.includes(x.id)), hab = S.hab || {}, out = [], put = (h, a) => { a = a.filter(x => !out.some(o => o[1].includes(x))); if (a.length) out.push([h, a]); };
    put(L('Bạn hay làm', 'Your usual'), ok.filter(x => hab[x.id] >= 2 && !(x.free && x.id === 'gym')).sort((a, b) => hab[b.id] - hab[a.id]).slice(0, 4));
    put(L('Mới mở năm nay', 'New this year'), ok.filter(x => x.fresh));
    const un = ok.filter(x => !tr[x.id]), i = un.length ? S.age % un.length : 0; put(L('Bạn chưa thử', 'Not tried yet'), un.slice(i).concat(un.slice(0, i)).slice(0, 5));
    if (out.length < 2) put(L('Khác', 'More'), ok.slice(0, 5));
    return out;
  }
  P.act = function (S, tab) {
    const l = SY.acts(S), tr = UI.tried();
    if (!l.length) return sheet(head(L('Hoạt động', 'Activities')) + `<div class="in"><p>${L('Bạn còn bận ngủ 16 tiếng một ngày.', 'You are busy sleeping 16 hours a day.')}</p></div>`);
    const left = SY.actsLeft(S), info = `<p class="mut">${left > 0 ? L(`Còn ${left} lượt năm nay. Hết lượt thì bấm +1 để sang năm mới.`, `${left} left this year. When they run out, tap +1 for a new year.`) : L('Hết lượt năm nay. Bấm +1 để sang năm mới.', 'None left this year. Tap +1 for a new year.')}</p>`;
    const by = (a, f) => Object.keys(SY.ACTCAT).map(c => { const z = a.filter(x => x.cat === c).sort((p, q) => !!p.off - !!q.off); return z.length ? (f ? `<p class="h3">${t(SY.ACTCAT[c])}</p>` : '') + z.map(x => item(S, x, tr)).join('') : ''; }).join('');
    if (l.length <= 12) return sheet(head(L('Hoạt động', 'Activities')) + `<div class="in">${info}${by(l, 1)}</div>`, 1);
    const tabs = TAB.filter(x => x[0] === 'top' || l.some(a => inTab(a, x[0]))), cur = tabs.some(x => x[0] === tab) ? tab : tabs.some(x => x[0] === UI.at) ? UI.at : 'top', here = l.filter(x => inTab(x, cur));
    return sheet(head(L('Hoạt động', 'Activities')) + `<div class="in">${info}<div class="tabs slide" role="group" aria-label="${L('Nhóm hoạt động', 'Activity groups')}">${tabs.map(x => `<button type="button" ${at('acttab', x[0])} aria-pressed="${x[0] === cur}">${t(x[1])}</button>`).join('')}</div>${cur === 'top' ? top(S, l, tr).map(([h, a]) => `<p class="h3">${h}</p>${a.map(x => item(S, x, tr, 1)).join('')}`).join('') : (cur === 'law' ? `<p class="lawnote" style="margin-top:14px">${L('Mức án ghi theo Bộ luật Hình sự. Việc cũ có thể bị phát hiện nhiều năm sau.', 'Penalties follow the Penal Code. Old crimes can surface years later.')}</p>` : '') + by(here, cur === 'law')}</div>`, 1);
  };
  on.acttab = v => { UI.at = v; if (UI.pan) UI.pan.v = undefined; UI.draw(); };

  /* ---------- goals ---------- */
  P.goals = function (S) {
    const g = UI.gal().a, done = S.ach.filter(k => SY.ACH[k]), li = x => `<button type="button" class="opt row" ${at('goal', x.k)} aria-pressed="${S.goal === x.k}"><span>${t(SY.ACH[x.k])} ${S.goal === x.k ? `<span class="tag ok">${L('Đang theo', 'Chosen')}</span>` : g[x.k] || !Object.keys(g).length ? '' : `<span class="tag">${L('Chưa từng đạt', 'Never reached')}</span>`}<small>${t(SY.GOALS[x.k][2])}</small>${x.pg ? `<span class="pg">${barOf(x.pg.p * 100)}<span class="sm num">${t(x.pg.t)}</span></span>` : ''}</span></button>`;
    const [near, rest] = SY.goalsNear(S, g, 3);
    return sheet(head(L('Mục tiêu', 'Goals'), UI.pan.from) + `<div class="in"><p class="mut">${L('Chọn một dấu mốc để theo. Mục tiêu chỉ để nhắc bạn, không thay đổi khả năng.', 'Pick a milestone to aim for. A goal is a reminder and changes no odds.')}</p>
      ${near.length ? `<p class="h3">${L('Gần bạn nhất', 'Closest to you')}</p>${near.map(li).join('')}` : ''}${rest.length ? `<button type="button" class="more" ${at('goalall')} aria-expanded="${!!UI.gall}">${UI.gall ? L('Thu gọn', 'Show fewer') : L(`Xem thêm ${rest.length} mục tiêu`, `Show ${rest.length} more ${rest.length > 1 ? 'goals' : 'goal'}`)}${ic(UI.gall ? 'less' : 'down2')}</button>${UI.gall ? rest.map(li).join('') : ''}` : ''}
      ${done.length ? `<p class="h3">${L('Đã đạt', 'Reached')} ${done.length}</p><div class="chips">${done.map(k => `<span class="chip ok">${t(SY.ACH[k])}</span>`).join('')}</div>` : ''}</div>`, 1);
  };
  on.goalall = () => { UI.gall = !UI.gall; UI.draw(); };
  on.goal = v => { const S = UI.S; S.goal = S.goal === v ? null : v; UI.save(); UI.draw(); };

  /* ---------- after a life: what was new, and what to aim for next ---------- */
  UI.nextLife = function (S) {
    const g = UI.gal(), e = SY.ending(S), nw = S.ach.filter(k => g.a[k] === 1 && SY.ACH[k]), ne = SY.ENDINGS.filter(x => g.e[x.id]).length, na = Object.keys(SY.ACH).filter(k => g.a[k]).length, all = Object.keys(SY.ACH), open = all.filter(k => !g.a[k] && SY.GOALS[k][1] > 0);
    const n = g.l.length, pick = open.length ? [0, 1, 2].map(i => open[(n * 3 + i * Math.max(1, Math.floor(open.length / 3))) % open.length]).filter((k, i, a) => a.indexOf(k) === i) : [];
    return `<div class="box" style="margin-top:16px"><h3>${L('Bộ sưu tập', 'Collection')}</h3><p>${L(`Danh hiệu ${ne}/${SY.ENDINGS.length}, dấu mốc ${na}/${all.length}`, `Titles ${ne}/${SY.ENDINGS.length}, milestones ${na}/${all.length}`)}</p>${g.e[e.id] === 1 || nw.length ? `<div class="chips">${g.e[e.id] === 1 ? `<span class="chip ok">${L('Mới: ', 'New: ')}${t(e.t)}</span>` : ''}${nw.map(k => `<span class="chip ok">${L('Mới: ', 'New: ')}${t(SY.ACH[k])}</span>`).join('')}</div>` : ''}
      ${pick.length ? `<p style="font-weight:600">${L('Đời sau thử cái này', 'Try one of these next')}</p>${pick.map(k => row('aim', k, t(SY.ACH[k]), t(SY.GOALS[k][2]))).join('')}<p class="sm mut">${L('Bấm vào là bắt đầu một đời mới với mục tiêu đó.', 'Tap one to begin a new life with that goal.')}</p>` : ''}</div>`;
  };
  on.aim = k => { on.rand(); UI.S.goal = k; UI.save(); UI.draw(); };
  UI.collected = () => { const g = UI.gal(); return g.l.length ? `<p class="sm mut" style="margin-top:12px">${L(`${g.l.length} đời đã chơi, danh hiệu ${SY.ENDINGS.filter(x => g.e[x.id]).length}/${SY.ENDINGS.length}, dấu mốc ${Object.keys(SY.ACH).filter(k => g.a[k]).length}/${Object.keys(SY.ACH).length}`, `Lives ${g.l.length}, titles ${SY.ENDINGS.filter(x => g.e[x.id]).length}/${SY.ENDINGS.length}, milestones ${Object.keys(SY.ACH).filter(k => g.a[k]).length}/${Object.keys(SY.ACH).length}`)}</p>` : ''; };
})(globalThis.SY = globalThis.SY || {});
