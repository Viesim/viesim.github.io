/* Sơ Yếu Lý Lịch: screens for home life, Tết, the credit card, spotting scams, moving city, the boss and old secrets. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, at, btn, seg, sheet, head, box, kv, EST, esc } = UI, bar = UI.barOf || UI.bar, short = r => esc(SY.short(r.n));
  const row = (a, v, x) => `<button type="button" class="opt row" ${at(a, v)}${x.off ? ' disabled' : ''}><span>${t(x.l)}${x.off || x.s ? `<small>${t(x.off || x.s)}</small>` : ''}</span>${x.cost ? `<span class="r">${m(x.cost)}</span>` : ''}</button>`;
  const go = (id, l, s, r) => `<button type="button" class="opt row" ${at('open', id)}><span>${l}<small>${s}</small></span>${r ? `<span class="r">${r}</span>` : ''}</button>`;
  const field = (l, s) => `<div><p class="sm" style="margin:10px 0 4px"><b>${l}</b></p>${s}</div>`, meter = (l, v, c) => `<div><p class="sm">${l} <b class="num">${Math.round(v)}</b></p>${bar(v, c)}</div>`;
  const say = (r, off) => UI.did(r && r.t ? r : off ? { t: off } : null);

  /* ---------- people: extra boxes on one person's screen ---------- */
  UI.homeBox = function (S, r) {
    if (r.role === 'child' && r.age >= 3 && r.age < 18 && S.age >= 18) {
      if (!SY.kidHere(S, r)) return '';
      const u = r.up || { st: 1, sc: 0, ph: 1, tu: 0, j: 62 }, f = SY.kidFee(S, r);
      return box(L('Nuôi dạy ', 'Raising ') + short(r), (r.age >= 6 ? meter(L('Học lực', 'Learning'), r.iq || 50) : '') + meter(L('Con vui tới đâu', 'How happy they are'), u.j, 'var(--joy)')
        + field(L('Cách dạy', 'Your style'), seg('kdst', SY.UPST.map((x, i) => [r.id + ',' + i, t(x)]), r.id + ',' + u.st))
        + (r.age >= 6 ? field(L('Trường', 'School'), seg('kdsc', SY.UPSC.map((x, i) => [r.id + ',' + i, t(x.t)]), r.id + ',' + u.sc)) + field(L('Học thêm', 'Extra classes'), seg('kdtu', SY.UPTU.map((x, i) => [r.id + ',' + i, t(x.t)]), r.id + ',' + u.tu)) + field(L('Điện thoại', 'Phone'), seg('kdph', SY.UPPH.map((x, i) => [r.id + ',' + i, t(x)]), r.id + ',' + u.ph))
          + `<p class="sm mut" style="margin-top:8px">${L('Trường và học thêm một năm: ', 'School and classes a year: ')}<b>${m(f)}</b> ${EST()}. ${L(`Tư thục ${SY.M(SY.UPSC[1].v)[0]}, quốc tế ${SY.M(SY.UPSC[2].v)[0]}, học thêm ${SY.M(SY.UPTU[1].v)[0]} hoặc ${SY.M(SY.UPTU[2].v)[0]}. Trường công lập miễn học phí.`, `Private ${SY.M(SY.UPSC[1].v)[1]}, international ${SY.M(SY.UPSC[2].v)[1]}, extra classes ${SY.M(SY.UPTU[1].v)[1]} or ${SY.M(SY.UPTU[2].v)[1]}. Public school is tuition free.`)}</p>` : '')
        + `<p class="sm mut">${L('Học lực mở cửa đại học và việc làm. Niềm vui lúc 18 tuổi quyết định con còn hay về không.', 'Learning opens university and jobs. How happy they are at 18 decides how often they come home.')}</p>`);
    }
    if (r.role === 'child' && r.age >= 18 && r.up && r.up.r) return `<p class="sm mut" style="margin-bottom:10px">${r.up.r === 'vui' ? L('Lớn lên vui vẻ, vẫn hay về nhà.', 'Grew up happy and still comes home often.') : r.up.r === 'dau' ? L('Lớn lên với nhiều điều chưa nói.', 'Grew up with a lot left unsaid.') : L('Lớn lên như bao đứa trẻ khác.', 'Grew up like most children do.')}${r.gross ? ' ' + L('Lương khoảng ', 'Earns about ') + m(r.gross) + L(' một tháng.', ' a month.') : ''}</p>`;
    if (r.role === 'spouse') {
      const x = r.mr || { mn: 0, hw: 0, il: 55, tr: 72 };
      return box(L('Đời sống vợ chồng', 'Your marriage'), (x.sep ? `<p class="bad">${L('Hai người đang sống riêng.', 'You are living apart.')}</p>` : '') + meter(L('Lòng tin', 'Trust'), x.tr) + meter(L('Tình cảm với nhà bên kia', 'Standing with your in-laws'), x.il, 'var(--joy)')
        + field(L('Ai giữ tiền', 'Who keeps the money'), seg('mtmn', SY.MRMN.map((q, i) => [i, t(q)]), x.mn)) + field(L('Việc nhà', 'Housework'), seg('mthw', SY.MRHW.map((q, i) => [i, t(q)]), x.hw))
        + `<p class="sm mut" style="margin:8px 0">${L('Thuê người giúp khoảng ', 'Hired help costs about ')}${m(SY.HELPER)} ${L('một tháng', 'a month')} ${EST()}</p>`) + SY.mateActs(S).map(a => row('domate', a.id, a)).join('');
    }
    if (r.role === 'sib') return (r.lo || r.bo ? `<p class="sm" style="margin-bottom:10px">${r.lo ? L('Còn nợ bạn ', 'Owes you ') + `<b>${m(r.lo)}</b>. ` : ''}${r.bo ? L('Bạn còn nợ ', 'You owe ') + `<b>${m(r.bo)}</b>.` : ''}</p>` : '') + SY.sibActs(S, r).map(a => row('dosib', r.id + ',' + a.id, a)).join('');
    if ((r.role === 'father' || r.role === 'mother') && r.age >= 60 && S.age >= 22) return go('care', L('Chăm sóc bố mẹ', 'Care for your parents'), L('Đón về ở, chia ca với anh chị em, thuê người', 'Live together, take turns with siblings, hire a carer'), S.pcare ? t(SY.PCARE[S.pcare]) : '');
    return '';
  };
  const kidOn = k => v => { const [id, x] = v.split(','), S = UI.S, r = S.rel.find(q => q.id === +id); if (!r) return; const off = SY.kidSetOff(S, r, k, +x); say(SY.kidSet(S, r, k, +x), (r.up || { st: 1, sc: 0, ph: 1, tu: 0 })[k] !== +x && off); };
  on.kdst = kidOn('st'); on.kdsc = kidOn('sc'); on.kdph = kidOn('ph'); on.kdtu = kidOn('tu');
  on.mtmn = v => UI.did(SY.mateSet(UI.S, 'mn', +v)); on.mthw = v => { const r = SY.mateSet(UI.S, 'hw', +v); say(r, !r && +v === 3 && UI.S.cash + UI.S.inv.dep < SY.HELPER * 12 && ['Chưa đủ tiền cho một năm', 'Not enough for one year']); };
  on.domate = v => UI.did(SY.doMate(UI.S, v)); on.dosib = v => { const [id, a] = v.split(','), S = UI.S; UI.did(SY.doSib(S, S.rel.find(r => r.id === +id), a)); };

  P.care = function (S) {
    const l = SY.careOld(S), cur = S.pcare || '', it = (k, a, s, r) => { const off = k && SY.careOff(S, k); return `<button type="button" class="opt row" ${at('careset', k)}${cur === k || off ? ' disabled' : ''}><span>${a}${cur === k ? ` <span class="tag ok">${L('hiện tại', 'now')}</span>` : ''}<small>${off && cur !== k ? t(off) : s}</small></span>${r ? `<span class="r">${r}</span>` : ''}</button>`; };
    return sheet(head(L('Chăm sóc bố mẹ', 'Care for your parents'), 1) + `<div class="in">${l.length ? '' : `<p class="mut">${L('Mục này mở khi bố hoặc mẹ từ 68 tuổi.', 'This opens once a parent is 68 or older.')}</p>`}
      ${it('', L('Bố mẹ tự lo', 'They manage on their own'), L('Không tốn gì, và không ai ở đó ban đêm', 'It costs nothing, and nobody is there at night'))}${it('me', t(SY.PCARE.me), L('Gần gũi nhất. Bạn mệt hơn, nhà chật hơn', 'The closest. You get more tired and the house more crowded'))}${it('ca', t(SY.PCARE.ca), L('Không ai kiệt sức, nếu mọi người giữ lời', 'Nobody burns out, if everyone keeps their word'))}${it('thue', t(SY.PCARE.thue), L(`Khoảng ${SY.M(SY.CARER)[0]} một tháng (ước tính), chia với anh chị em còn thân`, `About ${SY.M(SY.CARER)[1]} a month (estimate), split with siblings you are close to`))}
      <p class="sm mut">${L('Có người chăm thì bố mẹ sống lâu hơn một chút (thông số trò chơi). Tiền chăm sóc nằm trong chi tiêu hằng năm.', 'Parents who are cared for live a little longer (game setting). The cost is part of your yearly spending.')}</p>${SY.sibs(S).length ? `<p class="h3">${L('Anh chị em', 'Brothers and sisters')}</p>` + SY.sibs(S).map(r => go('person|' + r.id, short(r), `${L('Độ thân', 'Closeness')} ${Math.round(r.c)}${r.job ? ' · ' + t(r.job) : ''}`)).join('') : ''}</div>`, 1);
  };
  on.careset = v => UI.did(SY.careSet(UI.S, v || ''));

  /* ---------- Tết ---------- */
  P.tet = function (S) {
    const no = SY.tetNo(S), x = S.tet || { go: '', lx: -1 };
    return sheet(head(L('Tính chuyện Tết', 'Plan for Tết'), 1) + `<div class="in"><p>${L('Kế hoạch này lặp lại mỗi năm cho tới khi bạn đổi.', 'The plan repeats every year until you change it.')}</p>${no ? `<p class="bad">${t(no)}</p>` : ''}
      <p class="h3">${L('Tết ở đâu', 'Where to spend it')}</p>${Object.keys(SY.TETGO).map(k => { const off = SY.tetOff(S, k), c = SY.tetCost(S, k), w = k === 'lam' ? SY.tetPay(S) : 0; return `<button type="button" class="opt row" ${at('tetgo', k)}${off || x.go === k ? ' disabled' : ''}><span>${t(SY.TETGO[k])}${x.go === k ? ` <span class="tag ok">${L('đang chọn', 'chosen')}</span>` : ''}<small>${off ? t(off) : { ve: L('Bố mẹ, anh chị em gần hơn', 'Closer to parents and siblings'), lam: L('Có tiền, xa người nhà hơn', 'More money, further from family'), choi: L('Vui, và có người ở nhà nhắc mãi', 'Fun, and someone at home will bring it up for years'), nha: L('Nghỉ ngơi thật', 'A real rest') }[k]}</small></span>${off ? '' : `<span class="r">${w ? '+' + m(w) : c ? m(c) : ''}</span>`}</button>`; }).join('')}
      <p class="h3">${L('Lì xì và quà', 'Lucky money and gifts')}</p>${SY.TETLX.map((l, i) => `<button type="button" class="opt row" ${at('tetlx', i)}${no || x.lx === i ? ' disabled' : ''}><span>${t(l.t)}${x.lx === i ? ` <span class="tag ok">${L('đang chọn', 'chosen')}</span>` : ''}</span><span class="r">${m(l.v)}</span></button>`).join('')}
      ${x.last ? `<p class="sm mut">${L('Tết gần nhất: chi ', 'Last Tết: spent ')}${m(x.last.cost)}${x.last.got ? L(', lương ngày lễ ', ', holiday pay ') + m(x.last.got) : ''}.</p>` : ''}
      <p class="sm mut">${L('Tiền tàu xe, quà và lì xì là ước tính. Làm ba ngày Tết được tính ít nhất 300% lương ngày.', 'Travel, gifts and lucky money are estimates. Working the three days of Tết counts at least 300% of daily pay.')}</p></div>`, 1);
  };
  on.tetgo = v => UI.did(SY.tetSet(UI.S, 'go', v)); on.tetlx = v => UI.did(SY.tetSet(UI.S, 'lx', +v));

  /* ---------- scams ---------- */
  P.scam = function (S) {
    const x = S.scm || { ok: 0, bad: 0, lost: 0 }, ul = l => `<ul class="list">${l.map(s => `<li>${t(s)}</li>`).join('')}</ul>`;
    return sheet(head(L('Nhận diện lừa đảo', 'How to spot a scam'), 1) + `<div class="in">${box(L('Dấu hiệu cảnh báo', 'Warning signs'), ul(SY.SCSIGN))}${box(L('Việc cần làm', 'What to do'), ul(SY.SCDO))}${box(L('Trong đời này', 'In this life'), kv([[L('Xử lý đúng', 'Handled well'), x.ok], [L('Mắc bẫy', 'Fooled'), x.bad], [L('Mất vì lừa đảo', 'Lost to scams'), m(x.lost)]]))}
      <p class="sm mut">${L('Không phải tin nào cũng là lừa đảo: một phần nhỏ trong trò chơi là thật. Kiểm tra qua số chính thức luôn là cách an toàn. Các vụ việc trong trò chơi là hư cấu, dựa theo những kiểu lừa mà công an cảnh báo năm 2026.', 'Not every message is a scam: a few in this game are genuine. Checking through an official number is always safe. The cases are made up, based on the kinds of scam the police warned about in 2026.')}</p></div>`, 1);
  };

  /* ---------- credit card ---------- */
  P.ccard = function (S) {
    const c = S.card, off = SY.cardOff(S), owe = SY.cardOwe(S);
    return sheet(head(L('Thẻ tín dụng', 'Credit card'), 1) + `<div class="in">${c ? box(L('Thẻ của bạn', 'Your card'), kv([[L('Hạn mức', 'Limit'), m(c.lim)], [L('Đang nợ', 'You owe'), m(owe), 'tot']]) + field(L('Cách dùng', 'How you use it'), seg('cduse', [[0, L('Trả đủ mỗi tháng', 'Pay in full')], [1, L('Trả tối thiểu', 'Pay the minimum')]], c.use)) + `<p class="sm mut" style="margin-top:8px">${c.use ? L('Mua sắm thoải mái hơn, dư nợ lớn dần. Vượt hạn mức thì thẻ bị khóa và có nợ xấu.', 'You spend more freely and the debt grows. Go over the limit and the card is locked with a bad debt record.') : L('Không mất lãi, hoàn tiền một ít, trừ phí thường niên.', 'No interest and a little cashback, less the yearly fee.')}</p>`)
      + btn('cddraw', undefined, L('Rút tiền mặt ', 'Draw cash ') + m(Math.round(c.lim * 0.3 / 1e6) * 1e6), 'alt w', !!S.yr.card || owe + c.lim * 0.3 > c.lim) + btn('cdshut', undefined, owe ? L('Trả hết nợ mới đóng được thẻ', 'Clear the debt before closing it') : L('Đóng thẻ', 'Close the card'), 'alt w', !!owe) + (owe ? btn('open', 'money', L('Trả bớt trong Tài sản', 'Repay under Assets'), 'w') : '')
      : `<p>${L('Trả đủ mỗi tháng thì thẻ gần như miễn phí. Trả tối thiểu thì phần còn lại chịu lãi.', 'Pay in full every month and the card is almost free. Pay the minimum and the rest accrues interest.')}</p>${owe ? `<p class="bad">${L('Còn nợ thẻ cũ ', 'Old card debt: ')}${m(owe)}</p>` : ''}${off ? `<p class="bad">${t(off)}</p>` : `<p>${L('Hạn mức có thể được cấp: ', 'Likely limit: ')}<b>${m(SY.cardLim(S))}</b></p>`}` + btn('cdopen', undefined, L('Mở thẻ', 'Get the card'), 'w', !!off)}
      <p class="sm mut" style="margin-top:12px">${L(`Trò chơi dùng lãi 28% một năm, phí rút 4%, phí thường niên ${SY.M(SY.CARDFEE)[0]} (ước tính). Các ngân hàng nêu lãi khoảng 20 đến 40% một năm và mức trả tối thiểu thường khoảng 5% dư nợ.`, `The game uses 28% interest a year, a 4% cash fee and a ${SY.M(SY.CARDFEE)[1]} yearly fee (estimates). Banks quote about 20 to 40% a year and a minimum payment of usually around 5% of the balance.`)}</p></div>`, 1);
  };
  on.cdopen = () => UI.did(SY.cardOpen(UI.S)); on.cduse = v => UI.did(SY.cardUse(UI.S, +v)); on.cddraw = () => UI.did(SY.cardDraw(UI.S)); on.cdshut = () => UI.did(SY.cardShut(UI.S));

  /* ---------- another city ---------- */
  P.city = function (S, v) {
    const here = SY.cityRow(S, S.me.p), pick = v !== undefined && v !== '' && SY.D.prov[+v] ? +v : null, nm = r => t(r.n), corp = SY.isCorp(S);
    const tb = r => kv([[S.job ? L('Lương thực nhận cùng việc', 'Take-home, same job') : L('Thực nhận nếu lương 12 triệu ở đây', 'Take-home on 12m here'), m(r.net)], [L('Tiền thuê', 'Rent'), r.rent ? m(r.rent) : r.par ? L('Ở với bố mẹ', 'With your parents') : L('Có nhà', 'You own a home')], [L('Ăn ở, đi lại', 'Living costs'), m(r.live)], [L('Còn lại mỗi tháng', 'Left each month'), `<b class="${r.left < 0 ? 'bad' : ''}">${m(r.left)}</b>`, 'tot']]);
    if (pick !== null && pick !== S.me.p) { const r = SY.cityRow(S, pick), off = SY.moveOff(S, pick), p = SY.transferP(S);
      return sheet(head(L('Chuyển tới ', 'Move to ') + nm(r), 1) + `<div class="in">${box(nm(r), tb(r))}${box(nm(here) + L(' (hiện tại)', ' (now)'), tb(here))}<p>${L('Chi phí chuyển nhà: ', 'Moving costs: ')}<b>${m(SY.moveCost(S))}</b> ${EST()}</p>${off ? `<p class="bad">${t(off)}</p>` : ''}
        ${corp && p ? btn('cityxin', pick, L('Xin công ty điều chuyển', 'Ask for a transfer') + ` (${UI.pc(p)})`, 'w', !!off) : ''}${btn('citygo', pick, S.job ? L('Nghỉ việc rồi chuyển', 'Quit and move') : L('Chuyển đi', 'Move'), 'alt w', !!off)}<p class="sm mut">${L('Bạn bè và người yêu sẽ xa hơn; con đang đi học phải làm quen lại. Nhà bạn đang có vẫn là của bạn.', 'Friends and partners grow more distant, and school-age children must start over. Any home you own stays yours.')}</p></div>`, 1); }
    const l = SY.D.prov.map((x, i) => SY.cityRow(S, i)).filter(r => !r.here), ro = SY.shareOff(S), em = r => r.em ? L(`${r.em} nơi tuyển dụng`, `${r.em} employer${r.em > 1 ? 's' : ''}`) : L('Ít nơi tuyển dụng', 'Few employers');
    return sheet(head(L('Chuyển tới thành phố khác', 'Move to another city'), 1) + `<div class="in">${box(nm(here) + L(' (hiện tại)', ' (now)'), tb(here))}${S.fl.rs || !ro ? btn('cityrs', undefined, S.fl.rs ? L('Thôi ở ghép, ra ở riêng', 'Stop sharing and live alone') : L('Ở ghép, giảm 40% tiền thuê', 'Share a place and cut rent by 40%'), 'alt w') : ''}
      <p class="sm mut" style="margin:10px 0">${L('Số bên phải là tiền còn lại mỗi tháng nếu làm cùng nghề. Nơi ít nhà tuyển dụng thì khó tìm việc hơn. Lương, tiền thuê và chi tiêu là ước tính.', 'The figure on the right is what is left each month in the same job. Fewer employers means a harder job hunt. Pay, rent and living costs are estimates.')}</p>${[L('Hai thành phố lớn nhất', 'The two biggest cities'), L('Thành phố trực thuộc trung ương', 'Other centrally run cities'), L('Các tỉnh', 'Provinces')].map((h, q) => { const a = l.filter(r => r.tier === q).sort((x, y) => y.par - x.par || y.em - x.em || y.left - x.left); return a.length ? `<p class="h3">${h}</p>` + a.map(r => go('city|' + r.i, nm(r) + (r.par ? ` <span class="tag ok">${L('nhà bố mẹ', 'your parents')}</span>` : ''), `${L('Nhận', 'Pay')} ${m(r.net)}, ${L('thuê', 'rent')} ${m(r.rent)}. ${em(r)}`, (r.left > 0 ? '+' : '') + m(r.left))).join('') : ''; }).join('')}</div>`, 1);
  };
  const moved = r => { if (r) UI.pan = null; UI.did(r); };
  on.citygo = v => moved(SY.moveTo(UI.S, +v, '')); on.cityxin = v => moved(SY.moveTo(UI.S, +v, 'xin')); on.cityrs = () => UI.did(SY.shareSet(UI.S));

  /* ---------- the boss and burnout ---------- */
  P.office = function (S) {
    if (!SY.offOn(S) || !S.job.bs) return sheet(head(L('Ở chỗ làm', 'At work'), 1) + `<div class="in"><p>${L('Làm hết năm đầu tiên, bạn sẽ hiểu sếp mình là người thế nào.', 'Finish your first year and you will know what your boss is like.')}</p></div>`, 1);
    const b = S.job.bs, bn = S.bn || 0;
    return sheet(head(L('Ở chỗ làm', 'At work'), 1) + `<div class="in">${box(L('Sếp của bạn: ', 'Your boss: ') + esc(b.n), `<p class="mut">${t(SY.BOSS[b.t].t)}</p>` + meter(L('Quan hệ với sếp', 'How you get on'), b.c, 'var(--joy)'))}${box(L('Kiệt sức', 'Burnout'), meter(bn > 70 ? L('Rất cao', 'Very high') : bn > 45 ? L('Đang tăng', 'Building up') : L('Trong tầm kiểm soát', 'Under control'), bn, bn > 70 ? 'var(--red)' : undefined) + `<p class="sm mut">${L('Trên 70 thì sức khỏe, tinh thần và kết quả công việc đều giảm. Mức nỗ lực "Thong thả" giúp hồi lại.', 'Above 70 your health, mood and performance all fall. The "Easy" effort setting helps you recover.')}</p>`)}${SY.offActs(S).map(a => row('dooff', a.id, a)).join('')}</div>`, 1);
  };
  on.dooff = v => UI.did(SY.doOff(UI.S, v));

  /* ---------- things left unsaid ---------- */
  P.past = function (S) {
    const l = S.sec || [];
    return sheet(head(L('Chuyện cũ chưa nói', 'Things left unsaid'), 1) + `<div class="in"><p>${L('Mỗi chuyện giấu đi làm bạn kém vui một chút mỗi năm, và có thể tự quay lại sau 10 đến 28 năm.', 'Each one takes a little joy from you every year, and may come back by itself after 10 to 28 years.')}</p>${l.length ? l.map(x => { const off = SY.secOff(S, x.k); return box(t(SY.SEC[x.k]), `<p class="mut">${L('Năm bạn ' + x.a + ' tuổi', 'When you were ' + x.a)}</p>${off ? `<p class="bad">${t(off)}</p>` : ''}${btn('sectell', x.k, L('Tự nói ra', 'Tell the truth') + (SY.secCost(x.k) ? ', ' + m(SY.secCost(x.k)) : ''), 'w', !!off)}`); }).join('') : `<p class="mut">${L('Không còn gì phải giấu.', 'Nothing left to hide.')}</p>`}</div>`, 1);
  };
  on.sectell = v => UI.did(SY.secTell(UI.S, v));
})(globalThis.SY = globalThis.SY || {});
