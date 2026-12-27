/* Sơ Yếu Lý Lịch: applying to schools abroad, the student abroad, and what the name of a school is worth. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, n1, pc, at, btn, seg, sheet, head, box, kv, EST, link } = UI;
  const U = () => SY.OSU, signed = v => (v >= 0 ? '+' : '-') + Math.round(Math.abs(v) * 100);
  const O = S => { const l = SY.osLevels(S), o = UI.os = Object.assign({ lv: l[l.length - 1], f: '', c: '', g: '' }, UI.os); if (!l.includes(o.lv)) o.lv = l[l.length - 1]; if (!o.f) { const d = SY.topDeg(S); o.f = d && SY.OSF.includes(d.f) ? d.f : 'business'; } return o; };

  /* tên trường đáng giá bao nhiêu khi xin việc */
  UI.prBox = function (S) {
    const p = SY.prOf(S); if (p === null || !S.edu.deg.length) return '';
    const pay = SY.prPay(p) / SY.prPay(0.5) - 1;
    return box(L('Tên trường của bạn: ', 'Your school: ') + t(SY.prTier(p)) + ' ' + EST(), kv([[L('Khả năng trúng tuyển, mới ra trường', 'Hiring odds, first jobs'), signed(SY.prOdds(p, 0)) + L(' điểm %', ' points')], [L('Khả năng trúng tuyển, đã có kinh nghiệm', 'Hiring odds, with experience'), signed(SY.prOdds(p, 2)) + L(' điểm %', ' points')], [L('Lương khởi điểm', 'Starting pay'), signed(pay) + '%'], [L('Tin từ công ty nước ngoài, công ty có tiếng', 'Openings at foreign and well-known firms'), p >= 0.85 ? L('nhiều hơn rõ', 'many more') : p >= 0.6 ? L('nhiều hơn', 'more') : p >= 0.4 ? L('bình thường', 'average') : L('ít hơn', 'fewer')], SY.askMax(S) > 1 && [L('Số công ty được hỏi thẳng mỗi năm', 'Companies you may ask each year'), SY.askMax(S)]]) + `<p class="sm mut">${L('So với một trường trung bình. Kinh nghiệm càng nhiều thì tên trường càng ít quan trọng.', 'Compared with an average school. The more experience you have, the less the name matters.')}</p>`);
  };

  /* thẻ ở mục Học và việc */
  UI.osBox = function (S) {
    const a = S.abroad;
    if (a && a.st) {
      const s = U()[a.sc], c = SY.OSC[a.ct];
      if (a.st === 2) return box(t(['Đi làm ở ' + c.t[0], 'Working in ' + c.t[1]]), kv([[L('Nghề', 'Job'), t([SY.D.occ[a.o].vi, SY.D.occ[a.o].en])], [L('Visa còn', 'Visa left'), a.left + L(' năm', ' years')], [L('Để dành được một năm khoảng', 'Saved per year, about'), m(c.sv) + ' ' + EST()]]));
      const cost = a.gov || (a.lv === 'ts' && a.sch >= 1) ? 0 : SY.osCost(s, a.sch);
      return box(t(s.n), `<p class="mut">${t(SY.OSLV[a.lv])}, ${t(SY.FIELD[a.f])} · ${t(c.t)} · ${t(SY.osRank(s))}</p>` + kv([[L('Năm học', 'Year'), `${Math.min(a.len, a.y + 1)}/${a.len}`], a.gs.length && ['GPA', n1(a.gs.reduce((x, y) => x + y, 0) / a.gs.length, 2) + '/4'], [L('Học bổng', 'Scholarship'), a.gov ? t(SY.OSG[a.gov].t) : a.sch ? pc(a.sch) + L(' học phí', ' of tuition') : L('Không', 'None')], [L('Chi phí một năm', 'Cost per year'), cost ? m(cost) + ' ' + EST() : L('Học bổng lo', 'Covered')], cost && [L('Nhà lo được', 'Family covers'), m(Math.min(cost, SY.osFam(S)))]]) + (a.pt === 2 ? `<p class="bad">${L('Bạn đang làm thêm quá số giờ visa cho phép.', 'You are working more hours than the visa allows.')}</p>` : '') + `<p class="h3">${L('Làm thêm', 'Part-time work')}</p>${seg('ospt', [[0, L('Không', 'None')], [1, L('Đúng luật', 'Within the rules')]], a.pt === 2 ? 1 : a.pt, L('Làm thêm', 'Part-time work'))}<p class="sm mut" style="margin-top:6px">${L('Khoảng ', 'About ')}${m(c.pt)} ${L('một năm (ước tính), điểm giảm nhẹ.', 'a year (estimate), with slightly lower marks.')}</p>`);
    }
    const l = SY.osLevels(S); if (!l.length) return '';
    const o = SY.osOffers(S); return link('os', L('Du học', 'Study abroad'), o.length ? L(`Có ${o.length} thư nhận học`, `${o.length} offer${o.length > 1 ? 's' : ''} waiting`) : L(`${U().length} trường ở 10 nước, học bổng, chi phí và khả năng được nhận`, `${U().length} schools in 10 countries, scholarships, costs and your odds`));
  };
  on.ospt = v => { if (UI.S.abroad) UI.S.abroad.pt = +v; UI.save(); UI.draw(); };

  const money = (S, o) => { const q = SY.osMoney(S, o); return kv([[L('Một năm tốn', 'Cost per year'), q.c ? m(q.c) : L('Học bổng lo', 'Covered')], q.c && [L('Nhà lo được', 'Family covers'), m(q.fam)], q.gap && [L('Bạn tự lo mỗi năm', 'You find each year'), m(q.gap)], q.gap && q.loan && [L('Được vay tối đa mỗi năm', 'May borrow up to, per year'), m(q.loan)]]) + (q.ok ? '' : `<p class="bad">${L('Chưa chứng minh được đủ tài chính.', 'Not enough money to show.')}</p>`); };
  P.os = function (S) {
    const l = SY.osLevels(S); if (!l.length) { UI.pan = { id: 'work' }; return P.work(S); }
    const o = O(S), offers = SY.osOffers(S), sc = SY.osScore(S, o.lv), left = SY.OSMAX - (S.yr.os || 0);
    const list = U().map((s, i) => [s, i]).filter(([s]) => !o.c || s.c === o.c).sort((a, b) => a[0].b - b[0].b || (a[0].r || 99) - (b[0].r || 99));
    const one = ([s, i]) => {
      const off = SY.osApplyOff(S, i, o.lv), q = SY.osOdds(S, s, o.lv), gv = SY.osGovs(S, s, o.lv), C = SY.OSC[s.c];
      return `<li><div class="item"><div class="g"><b>${t(s.n)}</b> <span class="tag${s.b < 3 ? ' ok' : ''}">${t(SY.osRank(s))}</span><p>${t(C.t)} · ${SY.osLen(s, o.lv)} ${L('năm', 'years')}${o.lv === 'dh' && C.lg && s.b > 1 ? L(', gồm 1 năm học tiếng', ', including a language year') : ''}</p><p style="color:var(--text)">${o.lv === 'ts' ? L('Nghiên cứu sinh được miễn học phí, có trợ cấp', 'Doctoral students pay no tuition and get a stipend') : `${L('Học phí', 'Tuition')} <b class="num">${m(s.t)}</b>${s.e ? '' : ' ' + EST()} · ${L('ăn ở', 'living')} <b class="num">${m(C.live)}</b> ${L('một năm', 'a year')}`}</p><p>IELTS ${n1(SY.osIelts(s, o.lv))} · ${L('Khả năng được nhận ', 'Odds ')}<b>${q ? pc(q) : L('chưa tính được', 'not yet known')}</b></p>${off ? `<p class="bad">${t(off)}</p>` : ''}${gv.map(k => { const x = SY.osApplyOff(S, i, o.lv, k); return `<div style="margin-top:6px">${btn('osap', i + ',' + k, L('Nộp kèm ', 'Apply with ') + (UI.k ? SY.OSG[k].t[1] : SY.OSG[k].t[0].replace(/^H/, 'h')), 's alt', !!x)}<p class="sm mut">${x ? t(x) : L('Được cả hai khoảng ', 'Both succeed: about ') + pc(q * SY.osGovP(S, s, o.lv, k))}</p></div>`; }).join('')}</div>${btn('osap', i + ',', L('Nộp', 'Apply'), 's', !!off)}</div></li>`;
    };
    return sheet(head(L('Du học', 'Study abroad'), 1) + `<div class="in">
      ${offers.length ? `<p class="h3">${L('Thư nhận học', 'Your offers')}</p>` + offers.map((x, i) => { const s = U()[x.sc], off = SY.osGoOff(S, x); return box(t(s.n), `<p class="mut">${t(SY.OSLV[x.lv])}, ${t(SY.FIELD[x.f])} · ${x.gov ? t(SY.OSG[x.gov].t) : x.sch ? L('học bổng ', 'scholarship ') + pc(x.sch) : L('không học bổng', 'no scholarship')}</p>${money(S, x)}${off ? `<p class="sm bad">${t(off)}</p>` : S.edu.uni ? `<p class="sm mut">${L('Bạn sẽ bỏ chỗ ở trường trong nước.', 'You give up your place at home.')}</p>` : S.job ? `<p class="sm mut">${L('Bạn sẽ nghỉ việc đang làm.', 'You leave your current job.')}</p>` : ''}${btn('osgo', i, L('Lên đường', 'Go'), 'red w', !!off)}`); }).join('') : ''}
      ${box(L('Hồ sơ của bạn', 'Your application'), kv([['IELTS', S.fl.ielts ? n1(S.fl.ielts) : L('chưa thi', 'not taken')], o.lv === 'dh' && ['SAT', S.fl.sat ? String(S.fl.sat) : L('chưa thi', 'not taken')], [L('Sức hồ sơ', 'Strength'), t(sc >= 3 ? ['Rất mạnh', 'Very strong'] : sc >= 2 ? ['Mạnh', 'Strong'] : sc >= 1 ? ['Khá', 'Good'] : sc >= 0 ? ['Vừa đủ', 'Fair'] : ['Yếu', 'Weak'])], [L('Nhà lo được một năm', 'Family covers per year'), m(SY.osFam(S))], [L('Còn nộp được năm nay', 'Applications left this year'), left]]) + `<p class="sm mut">${L('Học lực, điểm học, IELTS, SAT, giải thưởng đều được tính. Lệ phí mỗi hồ sơ 3 triệu (ước tính), dưới 18 tuổi nhà lo.', 'Learning, grades, IELTS, SAT and prizes all count. Each application costs 3m (estimate); under 18 your family pays.')}${S.fl.ielts ? '' : ' ' + L('Thi IELTS ở mục Hoạt động trước.', 'Sit the IELTS under Activities first.')}</p>`)}
      ${l.length > 1 ? seg('oslv', l.map(x => [x, t(SY.OSLV[x])]), o.lv) + '<div style="height:10px"></div>' : ''}
      <div class="two"><select data-i="osf" aria-label="${L('Ngành', 'Field')}">${SY.OSF.map(f => `<option value="${f}"${o.f === f ? ' selected' : ''}>${t(SY.FIELD[f])}</option>`).join('')}</select><select data-i="osc" aria-label="${L('Nước', 'Country')}"><option value="">${L('Mọi nước', 'All countries')}</option>${Object.keys(SY.OSC).map(c => `<option value="${c}"${o.c === c ? ' selected' : ''}>${UI.k ? SY.OSC[c].t[1].replace(/^the /, '') : SY.OSC[c].t[0]}</option>`).join('')}</select></div>
      <ul class="list" style="margin-top:8px">${list.map(one).join('')}</ul>
      <p class="sm mut">${L('Hạng theo bảng QS 2027, trường ngoài nhóm 50 không ghi hạng. Khả năng được nhận, tỷ giá và chi phí có nhãn là ước tính. Ngành y, dược, điều dưỡng chưa có vì phải xin công nhận bằng và hành nghề riêng.', 'Ranks are from QS 2027; schools outside the top 50 carry no number. Odds, exchange rates and tagged costs are estimates. Medicine, pharmacy and nursing are left out because they need separate recognition and licensing.')}</p>${btn('src', L('du học', 'abroad'), L('Xem nguồn', 'See the sources'), 'alt s')}</div>`, 1);
  };
  UI.input.osf = v => { UI.os.f = v; UI.draw(); }; UI.input.osc = v => { UI.os.c = v; UI.draw(); }; on.oslv = v => { UI.os.lv = v; UI.draw(); };
  on.osap = v => { const [i, k] = v.split(','), o = O(UI.S); UI.did(SY.osApply(UI.S, +i, o.lv, o.f, k)); };
  on.osgo = i => { const r = SY.osGo(UI.S, SY.osOffers(UI.S)[+i]); if (r) UI.pan = { id: 'work' }; UI.did(r); };
})(globalThis.SY = globalThis.SY || {});
