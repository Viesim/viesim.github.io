/* Sơ Yếu Lý Lịch: the road of a doctor. Training, licence, specialties, pay and clinic. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, n1, pc, at, btn, sheet, head, box, kv, EST, link, ic } = UI, SP = SY.DSP;
  const isMed = S => { const u = S.edu.uni; return !!SY.medDeg(S) || SY.inResidency(S) || !!(u && SY.D.uni[u.u].maj[u.m].f === 'medicine'); };
  const title = S => { const d = S.doc || {}; return d.nt ? L('Bác sĩ nội trú, ', 'Resident, ') + t(SY.low(SP[d.nt.sp].t)) : d.lv ? t(SY.DLV[d.lv]) + ', ' + t(SY.low(SP[d.sp].t)) : S.fl.lic ? L('Bác sĩ đa khoa có giấy phép', 'Licensed general doctor') : SY.medDeg(S) ? L('Bác sĩ chưa có giấy phép', 'Doctor, not yet licensed') : L('Sinh viên y', 'Medical student'); };
  UI.docBox = function (S) {
    if (!isMed(S)) return ''; const d = S.doc || {}, p = SY.docPath(S), done = p.filter(x => x.ok).length;
    if (d.nt) return box(title(S), kv([[L('Năm nội trú', 'Year of residency'), (d.nt.y + 1) + '/3'], [L('Phụ cấp một năm', 'Allowance a year'), m(SY.DSTI) + ' ' + EST()], [L('Học phí một năm', 'Tuition a year'), m(SY.DTUI) + ' ' + EST()]]) + btn('open', 'doc', L('Con đường bác sĩ', 'Your road as a doctor'), 's w'));
    return link('doc', L('Con đường bác sĩ', 'Your road as a doctor'), title(S) + ' · ' + done + '/' + p.length + L(' bước', ' steps'));
  };
  const sign = v => (v >= 1 ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + '%';
  P.doc = function (S) {
    const d = S.doc || {}, deg = SY.medDeg(S), path = SY.docPath(S), h = [];
    h.push(box(title(S), `<ul class="check">${path.map(x => `<li>${x.ok ? `<span class="ok">${ic('ok')}</span>` : `<span class="mut">${ic(x.skip ? 'no' : 'go')}</span>`}<span>${t(x.t)}<span class="mut sm"> ${x.ok ? L('(xong)', '(done)') : x.on ? L('(đang làm)', '(under way)') : x.skip ? L('(đã qua, còn đường chuyên khoa I)', '(closed; the first specialist degree is still open)') : ''}</span></span></li>`).join('')}</ul>`));
    if (d.ck) h.push(box(t(SY.DLV[d.ck.lv]), kv([[L('Năm học', 'Year'), (d.ck.y + 1) + '/2'], [L('Chuyên ngành', 'Specialty'), t(SP[d.ck.sp].t)], [L('Học phí một năm', 'Tuition a year'), m(SY.DCK[d.ck.lv]) + ' ' + EST()]])));
    if (deg && !d.nt && !d.ck && d.lv !== 'ck2') {
      const lv = d.lv ? 'ck2' : 'ck1', w = SY.ckWhy(S, lv), p = Math.round(SY.ckOdds(S, lv) * 100), done = S.yr.ck;
      h.push(box(lv === 'ck1' ? L('Học chuyên khoa I', 'First specialist degree') : L('Học chuyên khoa II', 'Second specialist degree'), `<p class="sm">${L('Hai năm, vừa làm vừa học. Học phí khoảng ', 'Two years, alongside work. Tuition about ')}${m(SY.DCK[lv])}${L(' một năm. Khả năng đậu khoảng ', ' a year. About ')}${p}%${L('.', ' to be admitted.')} ${EST()}</p>`
        + (w.length ? w.map(x => `<p class="sm bad">${t(x)}</p>`).join('') : done ? `<p class="sm mut">${L('Năm nay đã thi rồi.', 'You have already sat it this year.')}</p>` : (lv === 'ck2' ? [d.sp] : SY.docSps(S)).map(k => `<button type="button" class="opt" ${at('ckgo', lv + ',' + k)}>${t(SP[k].t)}<small>${L('Viện công: phụ cấp ', 'Public: allowance ')}${pc(SP[k].pc)}, ${L('trực ', '')}${SP[k].ca}${L(' ca một tháng. Viện tư: lương ', ' shifts a month. Private: pay ')}${sign(SP[k].pv)}${L('. Phòng khám: ', '. Clinic: ')}${sign(SP[k].cl)}</small></button>`).join(''))));
    }
    if (d.nt) h.push(btn('ntquit', undefined, L('Xin thôi nội trú', 'Leave the residency'), 'alt s w'));
    h.push(box(L('Mười lăm chuyên khoa', 'Fifteen specialties'), `<div class="tw"><table class="tb"><thead><tr><th>${L('Chuyên khoa', 'Specialty')}</th><th>${L('Chỉ tiêu', 'Places')}</th><th>${L('Phụ cấp', 'Allowance')}</th><th>${L('Viện tư', 'Private')}</th></tr></thead><tbody>${Object.keys(SP).map(k => `<tr${d.sp === k ? ' class="on"' : ''}><td>${t(SP[k].t)}</td><td class="num">${SP[k].ne ? '~' : ''}${SP[k].st}</td><td class="num">${pc(SP[k].pc)}</td><td class="num">${sign(SP[k].pv)}</td></tr>`).join('')}</tbody></table></div><p class="sm mut">${L('Chỉ tiêu nội trú năm 2026 của Trường Đại học Y Hà Nội; số có dấu ~ là ước tính. Phụ cấp ưu đãi nghề theo Nghị định 350/2026; khoa không được nêu tên thì xếp mức khám chữa bệnh thông thường. Chênh lệch lương viện tư là ước tính.', 'Residency places in 2026 at Hanoi Medical University; a figure marked ~ is an estimate. Allowances follow Decree 350/2026; a specialty the decree does not name is placed at the ordinary care level. The private pay gap is an estimate.')}</p>`));
    h.push(box(L('Lương và phòng khám', 'Pay and clinic'), `<ul class="list">${[
      L('Viện công: lương hệ số, phụ cấp ưu đãi nghề, tiền trực và tiền mổ, thu nhập tăng thêm của viện.', 'Public hospital: coefficient salary, professional allowance, on-call and surgery pay, and extra income from the hospital.'),
      L('Viện tư: không có chuyên khoa thì lương sớm chững lại; chuyên khoa I, nội trú rồi chuyên khoa II mới lên các mức trên.', 'Private hospital: without a specialty your pay soon levels off; the higher bands need a specialist degree or residency.'),
      L('Phòng khám: cần giấy phép đúng chuyên khoa và 36 tháng hành nghề. Phòng khám ngoài giờ cho bạn giữ việc ở bệnh viện.', 'Clinic: needs a licence in that specialty and 36 months of practice. An after-hours clinic lets you keep the hospital job.')].map(x => `<li><p>${x}</p></li>`).join('')}</ul><div class="btns">${btn('open', 'biz', L('Mở phòng khám', 'Open a clinic'), 's')}${btn('src', 'bác sĩ', L('Xem nguồn', 'See the sources'), 'alt s')}</div>`));
    return sheet(head(L('Con đường bác sĩ', 'Your road as a doctor'), 1) + `<div class="in">${h.join('')}</div>`, 1);
  };
  on.ckgo = v => { const [lv, k] = v.split(','); UI.did(SY.ckGo(UI.S, lv, k)); };
  on.ntquit = () => UI.did(SY.ntQuit(UI.S));
})(globalThis.SY = globalThis.SY || {});
