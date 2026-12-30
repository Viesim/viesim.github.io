/* Sơ Yếu Lý Lịch: becoming a doctor. Six years of school, one try at the residency exam, choosing a specialty, the licence,
   specialist training (CKI, CKII), pay by specialty, and what is needed to run a clinic. Pure logic.
   S.doc = { sp, lv: 'nt'|'ck1'|'ck2', la (age the last step was finished), ex (residency exam taken), nt: { y, sp }, ck: { y, sp, lv }, pr (years of practice in training after the licence) } */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, rn, num, LAW } = SY, T = 1e6;
  /* Mỗi chuyên khoa: pc phụ cấp ưu đãi nghề ở viện công (Nghị định 350/2026; khoa không được nêu tên thì theo mức khám chữa bệnh thông thường 40%);
     st chỉ tiêu nội trú năm 2026 ở Trường Đại học Y Hà Nội (ne: ước tính vì chưa có nguồn); rk hạng cuối cùng còn chỗ, trên 709 người đậu (ước tính, dựa trên việc Sản khoa được chọn đầu tiên,
     Chẩn đoán hình ảnh hết chỗ trước hạng 200 và Tâm thần có người chọn đầu tiên sau hạng 300); ca số ca trực một tháng, k hệ số trực 1,5 ở khoa cấp cứu, hồi sức; mo tiền mổ, thủ thuật một tháng;
     pv lương viện tư so với mức chung; cl doanh thu phòng khám so với mức chung. Bốn mục sau là ước tính */
  const SP = SY.DSP = {
    san: { t: ['Sản phụ khoa', 'Obstetrics and gynaecology'], pc: 0.4, st: 15, rk: 60, ca: 5, k: 1.5, mo: 3 * T, pv: 1.12, cl: 1.15 },
    dalieu: { t: ['Da liễu', 'Dermatology'], pc: 0.5, st: 22, rk: 90, ca: 2, k: 1, mo: 0.6 * T, pv: 1.2, cl: 1.35 },
    cdha: { t: ['Chẩn đoán hình ảnh', 'Diagnostic imaging'], pc: 0.5, st: 30, rk: 185, ca: 4, k: 1, mo: 0.5 * T, pv: 1.12, cl: 1 },
    ngoai: { t: ['Ngoại khoa', 'Surgery'], pc: 0.4, st: 15, rk: 200, ca: 6, k: 1, mo: 4 * T, pv: 1.15, cl: 0.85 },
    mat: { t: ['Nhãn khoa', 'Ophthalmology'], pc: 0.4, st: 20, rk: 265, ca: 3, k: 1, mo: 2 * T, pv: 1.08, cl: 1.15 },
    tim: { t: ['Tim mạch', 'Cardiology'], pc: 0.4, st: 20, rk: 300, ca: 5, k: 1, mo: 2 * T, pv: 1.12, cl: 1.05 },
    gmhs: { t: ['Gây mê hồi sức', 'Anaesthesiology'], pc: 0.5, st: 15, ne: 1, rk: 420, ca: 6, k: 1.5, mo: 3 * T, pv: 1.1, cl: 0.6 },
    ungbuou: { t: ['Ung bướu', 'Oncology'], pc: 0.6, st: 20, rk: 430, ca: 4, k: 1, mo: 1.5 * T, pv: 1.03, cl: 0.75 },
    nhi: { t: ['Nhi khoa', 'Paediatrics'], pc: 0.5, st: 15, rk: 460, ca: 5, k: 1, mo: 0.5 * T, pv: 0.92, cl: 1.15 },
    noi: { t: ['Nội khoa', 'Internal medicine'], pc: 0.4, st: 50, rk: 580, ca: 5, k: 1, mo: 0.5 * T, pv: 0.95, cl: 1 },
    yhgd: { t: ['Y học gia đình', 'Family medicine'], pc: 0.4, st: 15, rk: 660, ca: 2, k: 1, mo: 0, pv: 0.88, cl: 1.05 },
    hscc: { t: ['Hồi sức cấp cứu', 'Emergency and intensive care'], pc: 0.8, st: 16, rk: 690, ca: 8, k: 1.5, mo: 1.5 * T, pv: 1, cl: 0.55 },
    tamthan: { t: ['Tâm thần', 'Psychiatry'], pc: 0.8, st: 20, rk: 709, ca: 4, k: 1, mo: 0, pv: 0.88, cl: 0.9 },
    rhm: { t: ['Răng hàm mặt', 'Dentistry'], pc: 0.4, st: 20, rk: 26, ca: 1, k: 1, mo: 1.5 * T, pv: 1.1, cl: 1.3, only: 'rhm' },
    yhct: { t: ['Y học cổ truyền', 'Traditional medicine'], pc: 0.4, st: 15, rk: 21, ca: 2, k: 1, mo: 0, pv: 0.85, cl: 0.95, only: 'yhct' }
  };
  /* số người thi và số người đậu điểm sàn ở Trường Đại học Y Hà Nội năm 2026: khoảng 2.000 người thi, 780 đậu (709 y khoa, 40 răng hàm mặt, 31 y học cổ truyền). Chia số người thi theo ngành là ước tính */
  const POOL = SY.DPOOL = { yk: [1820, 709, 409], rhm: [100, 40, 20], yhct: [80, 31, 15] };
  SY.DLV = { nt: ['Bác sĩ nội trú', 'Residency-trained doctor'], ck1: ['Bác sĩ chuyên khoa I', 'Specialist, first degree'], ck2: ['Bác sĩ chuyên khoa II', 'Specialist, second degree'] };
  SY.DTUI = 55 * T; SY.DSTI = 48 * T; SY.DCK = { ck1: 45 * T, ck2: 60 * T };

  const medDeg = SY.medDeg = S => S.edu.deg.find(d => d.lv === 'dh' && d.f === 'medicine') || null;
  /* ngành của tấm bằng: yk y khoa, rhm răng hàm mặt, yhct y học cổ truyền, dp y học dự phòng */
  SY.docMaj = function (d) { if (!d) return ''; if (d.u === undefined || d.m === undefined) return 'yk'; const n = SY.D.uni[d.u].maj[d.m].vi; return /Răng/i.test(n) ? 'rhm' : /cổ truyền/i.test(n) ? 'yhct' : /dự phòng/i.test(n) ? 'dp' : 'yk'; };
  SY.docSps = S => { const k = SY.docMaj(medDeg(S)); return Object.keys(SP).filter(x => k === 'yk' || k === 'dp' ? !SP[x].only && (k === 'yk' || ['noi', 'yhgd', 'nhi'].includes(x)) : SP[x].only === k); };
  const D = S => S.doc = S.doc || {};
  SY.docLv = S => S.doc && S.doc.lv || '';
  SY.inResidency = S => !!(S.doc && S.doc.nt);
  const isDocJob = j => !!j && ((j.k === 'unit' && j.u === 'bs') || (j.o !== undefined && SY.D.occ[j.o] && ['doctor', 'dentist'].includes(SY.D.occ[j.o].id)));
  SY.isDocJob = isDocJob;
  /* số năm hành nghề: năm đi làm bác sĩ cộng những năm nội trú sau khi có giấy phép */
  SY.docYears = S => S.hist.reduce((s, h) => s + (h.u === 'bs' || (h.o !== undefined && !h.w && SY.D.occ[h.o] && ['doctor', 'dentist'].includes(SY.D.occ[h.o].id)) ? (h.z === null || h.z === undefined ? S.age : h.z) - h.a : 0), 0) + (S.doc && S.doc.pr || 0);

  /* ---------- the residency exam: once, straight after graduation ---------- */
  SY.ntWhy = function (S) {
    const d = medDeg(S), w = [], k = SY.docMaj(d);
    if (!d) return [['Cần bằng đại học y', 'Needs a medical degree']];
    if (S.doc && S.doc.ex) w.push(['Mỗi người chỉ được thi một lần', 'Each person may sit it only once']);
    if (d.gpa && d.gpa < 2.5) w.push(['Cần tốt nghiệp loại khá trở lên', 'Needs a "good" classification or better']);
    if (S.age > 27) w.push(['Không quá 27 tuổi', 'No older than 27']);
    if (k === 'dp') w.push(['Ngành y học dự phòng không tuyển nội trú năm 2026', 'Preventive medicine took no residents in 2026']);
    if (S.fl.record) w.push(['Có án tích', 'A criminal record']);
    return w;
  };
  /* điểm thi so với các thí sinh khác, độ lệch chuẩn 1. Thông số trò chơi */
  const zOf = (S, prep) => { const d = medDeg(S); return (S.st.iq - 80) / 11 + ((d && d.gpa || 3) - 3.05) * 1.1 + (S.eff - 1) * 0.2 + (prep ? 0.45 : 0) + Math.min(1, SY.awP(S) * 0.15); };
  const NOISE = 0.75, cdf = z => 1 / (1 + Math.exp(-1.7 * z)), inv = p => -Math.log(1 / p - 1) / 1.7;
  SY.ntRank = (S, z) => { const P = POOL[SY.docMaj(medDeg(S))] || POOL.yk; return Math.max(1, Math.round(P[0] * (1 - cdf(z)))); };
  /* khả năng vào được trong số r người đứng đầu */
  SY.ntOdds = (S, prep, r) => { const P = POOL[SY.docMaj(medDeg(S))] || POOL.yk, need = inv(1 - (r || P[1]) / P[0]); return clamp(cdf((zOf(S, prep) - need) / NOISE), 0.01, 0.98); };
  SY.ntSit = function (S, prep) { D(S).ex = S.age; const z = zOf(S, prep) + rn(S) * NOISE, P = POOL[SY.docMaj(medDeg(S))] || POOL.yk, r = SY.ntRank(S, z); return { r, ok: r <= P[1], of: P[0], pass: P[1], seats: P[2] }; };
  /* chuyên khoa còn chỗ khi tới lượt hạng r; mỗi năm xê dịch một ít. Gọi một lần khi xếp sự kiện */
  SY.ntOpen = (S, r) => SY.docSps(S).filter(k => r <= Math.round(SP[k].rk * (0.88 + rnd(S) * 0.24)) || (SP[k].rk >= 709 && r <= 709));
  SY.ntStart = function (S, sp) {
    if (S.job) SY.leaveJob(S, 'switch'); S.fl.pracNow = 0; D(S).nt = { y: 0, sp }; S.board = null;
    S.hist.push({ k: 'nt', sp, a: S.age, z: null }); S.doc.h = S.hist.length - 1; S.q = S.q.filter(q => q.id !== 'm_ratruong' && q.id !== 'aw_moi');
  };
  const closeNt = S => { const h = S.hist[S.doc.h]; if (h && h.k === 'nt' && h.z === null) h.z = S.age; delete S.doc.nt; };
  /* đi tù, nhập ngũ, ra nước ngoài: mọi khóa đào tạo và kỳ thực hành dừng lại */
  SY.docStop = function (S) {
    const d = S.doc; if (!d) { S.fl.pracNow = 0; return; } if (d.nt || d.ck) log(S, d.nt ? ['Kỳ nội trú của bạn dừng lại ở đây.', 'Your residency ends here.'] : ['Khóa chuyên khoa của bạn dừng lại ở đây.', 'Your specialist training ends here.'], 'edu');
    if (d.nt) closeNt(S); delete d.ck; S.fl.pracNow = 0;
  };
  const docWork = S => isDocJob(S.job) || SY.allBiz(S).some(b => SY.bizT(b).lic && SY.bizT(b).lic.f === 'medicine' && !b.off);
  SY.ntQuit = function (S) { if (!SY.inResidency(S)) return null; closeNt(S); const t = ['Bạn nộp đơn xin thôi học nội trú. Trưởng khoa ký, không hỏi, rồi rót cho bạn một chén trà.', 'You hand in your notice as a resident. The head of department signs without asking and pours you a cup of tea.']; S.st.joy = clamp(S.st.joy + 4); S.st.rep = clamp(S.st.rep - 3); log(S, t, 'edu'); return { t }; };

  /* ---------- specialist training while working: CKI, then CKII ---------- */
  SY.ckWhy = function (S, lv) {
    const w = [], d = S.doc || {}, y = SY.docYears(S);
    if (!medDeg(S)) return [['Cần bằng đại học y', 'Needs a medical degree']];
    if (d.nt || d.ck) w.push(['Đang trong một khóa đào tạo', 'Already in training']);
    if (!S.fl.lic) w.push(['Cần giấy phép hành nghề', 'Needs a practising licence']);
    if (lv === 'ck1') { if (d.lv) w.push(['Đã có chuyên khoa', 'You already have a specialty']); if (y < 1) w.push(['Cần ít nhất 1 năm làm bác sĩ (thông số trò chơi)', 'Needs at least 1 year as a doctor (game setting)']); }
    else { if (d.lv !== 'nt' && d.lv !== 'ck1') w.push(d.lv === 'ck2' ? ['Đã có chuyên khoa II', 'You already hold it'] : ['Cần bằng nội trú hoặc chuyên khoa I', 'Needs residency or the first specialist degree']); else if (S.age - d.la < 3) w.push(['Cần 3 năm làm đúng chuyên khoa (thông số trò chơi)', 'Needs 3 years in the specialty (game setting)']); }
    if (!docWork(S)) w.push(['Phải đang làm bác sĩ', 'You must be working as a doctor']);
    return w;
  };
  SY.ckOdds = (S, lv) => clamp((lv === 'ck1' ? 0.72 : 0.6) + (S.st.iq - 72) / 70 + (S.eff - 1) * 0.08, 0.15, 0.96);
  SY.ckGo = function (S, lv, sp) {
    if (SY.ckWhy(S, lv).length || S.q.length || S.yr.ck) return null; S.yr.ck = 1; const d = D(S), s = lv === 'ck2' ? d.sp : sp; if (!SP[s] || !SY.docSps(S).concat(d.sp || []).includes(s)) return null;
    if (!chance(S, SY.ckOdds(S, lv))) { S.st.joy = clamp(S.st.joy - 4); const t = X('Bạn thi {l} và thiếu nửa điểm. Khoa vẫn xếp bạn trực tối hôm đó.', 'You sit the {l} exam and miss by half a point. You are still on call that night.', { l: SY.low(SY.DLV[lv]) }); log(S, t, 'edu'); return { ok: false, t }; }
    d.ck = { y: 0, sp: s, lv }; const t = X('Bạn trúng tuyển {l}, chuyên ngành {s}. Hai năm vừa làm vừa học, và cuối tuần không còn là của bạn.', 'You are admitted for {l} in {s}. Two years of work and study, and your weekends are gone.', { l: SY.low(SY.DLV[lv]), s: SY.low(SP[s].t) }); log(S, t, 'edu'); return { ok: true, t };
  };
  /* có thêm bằng thì viện tư trả lại lương theo mức mới */
  function step(S, lv, sp) {
    const d = D(S), o = S.job && S.job.o !== undefined ? SY.D.occ[S.job.o] : null, k0 = o ? SY.docK(S, o, S.job.lv) : 1; d.lv = lv; d.sp = sp; d.la = S.age; S.board = null;
    if (o && S.job.gross && S.job.k !== 'gig') { const k1 = SY.docK(S, o, S.job.lv); if (k1 > k0) { S.job.gross = Math.round(S.job.gross * k1 / k0 / 1e5) * 1e5; log(S, X('Bệnh viện xếp lại lương theo chuyên khoa mới: {v} một tháng trước thuế.', 'The hospital resets your pay for the new qualification: {v} a month before tax.', { v: M(S.job.gross) }), 'work'); } }
  }

  /* ---------- one year ---------- */
  SY.docYear = function (S) {
    const d = S.doc; if (!d) return; const g = SY.G(S);
    if (d.nt && (S.jail || S.mil || S.abroad)) { closeNt(S); return; }
    if (d.nt) {
      const n = d.nt; n.y++; const net = SY.DSTI - SY.DTUI; S.tot.edu += SY.DTUI; S.tot.gross += SY.DSTI; if (S.fl.lic) d.pr = (d.pr || 0) + 1; else S.fl.prac = 1;
      if (net < 0) { const cap = SY.osFam(S); if (cap < -net) g.pay(-net); } else S.cash += net;
      S.xp.doctor = (S.xp.doctor || 0) + 1; (S.top = S.top || {}).doctor = Math.max(S.top.doctor || 0, Math.min(3, SY.lvOf(S.xp.doctor))); g.fx({ iq: 1.4, joy: -5, hp: -3 }); S.d = null;
      log(S, X('Năm nội trú thứ {y}, {s}. Bạn ngủ ở viện nhiều hơn ở nhà. Phụ cấp {a}, học phí {b} (ước tính).', 'Year {y} of residency in {s}. You sleep at the hospital more than at home. Allowance {a}, tuition {b} (estimate).', { y: n.y, s: SY.low(SP[n.sp].t), a: M(SY.DSTI), b: M(SY.DTUI) }), 'edu');
      if (n.y >= 3) {
        if (!n.re && !chance(S, clamp(0.93 + (S.st.iq - 75) / 200, 0.7, 0.99))) { n.re = 1; n.y = 2; log(S, ['Hội đồng chưa cho bạn qua. Bạn ở lại thêm một năm.', 'The board does not pass you yet. You stay one more year.'], 'edu'); return; }
        const sp = n.sp; closeNt(S); step(S, 'nt', sp); g.fx({ joy: 14, rep: 9 }).ach('noitru'); S.d = null;
        log(S, X('Bạn tốt nghiệp bác sĩ nội trú {s}. Bạn ngủ một mạch mười bốn tiếng, và mơ thấy chuông gọi trực.', 'You finish your residency in {s}. You sleep fourteen hours straight and dream of the on-call bell.', { s: SY.low(SP[sp].t) }), 'edu');
        if (!S.job && !S.biz && !S.ret) { S.gradAge = S.age; SY.enqueue(S, 'm_ratruong'); }
      }
      return;
    }
    if (d.ck && (S.jail || S.mil || S.abroad)) { delete d.ck; return; }
    if (d.ck && !docWork(S)) { log(S, ['Khóa chuyên khoa tạm dừng: bạn phải đang làm bác sĩ thì mới học tiếp được.', 'Your specialist training is on hold: you must be working as a doctor to continue.'], 'edu'); return; }
    if (d.ck) {
      const c = d.ck; c.y++; g.pay(SY.DCK[c.lv]); S.tot.edu += SY.DCK[c.lv]; g.fx({ joy: -3, hp: -1.5, iq: 1 }); S.d = null;
      if (c.y >= 2) { delete d.ck; step(S, c.lv, c.sp); g.fx({ joy: 9, rep: c.lv === 'ck2' ? 7 : 4 }); if (c.lv === 'ck2') g.ach('ck2'); S.d = null; log(S, X('Bạn bảo vệ xong luận văn và nhận bằng {l}, {s}.', 'You defend your thesis and become a {l} in {s}.', { l: SY.low(SY.DLV[c.lv]), s: SY.low(SP[c.sp].t) }), 'edu'); }
      else log(S, X('Năm đầu học {l}: sáng khám, chiều học, tối trực. Học phí {v} (ước tính).', 'First year of training as a {l}: clinic in the morning, class in the afternoon, on call at night. Tuition {v} (estimate).', { l: SY.low(SY.DLV[c.lv]), v: M(SY.DCK[c.lv]) }), 'edu');
    }
  };

  /* ---------- pay ---------- */
  /* viện tư: bảng lương 2026 theo trình độ. Không có chuyên khoa thì ở lâu cũng chỉ hưởng mức bác sĩ đa khoa có kinh nghiệm; CKI, nội trú rồi CKII mới tới các bậc trên */
  const QK = { '': [1, 1, 0.62, 0.42, 0.4], ck1: [1.15, 1.15, 1, 0.75, 0.75], nt: [1.25, 1.25, 1.08, 0.85, 0.85], ck2: [1.3, 1.3, 1.2, 1, 1] };
  SY.docK = function (S, o, lv) { if (!o || !['doctor', 'dentist'].includes(o.id)) return 1; const d = S.doc || {}, q = o.id === 'dentist' ? (d.lv ? 1.1 : 1) : QK[d.lv || ''][Math.min(4, lv || 0)]; return q * (d.lv && d.sp && SP[d.sp] ? SP[d.sp].pv : 1); };
  SY.docPc = S => S.doc && S.doc.lv && SP[S.doc.sp] ? SP[S.doc.sp].pc : 0.4;
  /* thu nhập tăng thêm của viện theo trình độ (ước tính) */
  SY.docAdd = S => ({ nt: 1.2, ck1: 1.15, ck2: 1.4 })[SY.docLv(S)] || 1;
  /* tiền trực: 325.000 đồng một ca 24 giờ ở bệnh viện hạng đặc biệt, hạng I, cộng 40.000 tiền ăn; khoa cấp cứu, hồi sức 1,5 lần (Nghị định 192/2026). Số ca và tiền mổ là ước tính. Từ 55 tuổi thôi trực */
  SY.DUTY = 325e3; SY.docDuty = function (S) { const d = S.doc || {}, s = d.lv && SP[d.sp], ca = S.age >= 55 ? 0 : s ? s.ca : 4, yr = Math.min(1, SY.docYears(S) / 12); return { ca, v: Math.round((ca * (SY.DUTY * (s ? s.k : 1) + 40e3) + (s ? s.mo * (0.4 + 0.6 * yr) : 0)) / 1e4) * 1e4 }; };

  /* ---------- clinics ---------- */
  /* người phụ trách phải có giấy phép đúng chuyên khoa của phòng khám và đủ 36 tháng hành nghề. Phòng khám mở từ trước khi có mục này thì giữ nguyên cách cũ */
  SY.clinicOk = (S, b) => b && b.ck === undefined && b.y > 0 ? true : !!(S.fl.lic && S.doc && S.doc.lv && (!b || b.ck === undefined || b.ck === S.doc.sp));
  SY.clinicK = function (S, b) { const s = b.ck && SP[b.ck]; return s ? s.cl * (S.doc && S.doc.sp === b.ck && S.doc.lv === 'ck2' ? 1.15 : 1) : 1; };
  /* đường đi của một bác sĩ, cho màn hình: [chữ, đã xong, đang làm] */
  SY.docPath = function (S) {
    const d = S.doc || {}, deg = medDeg(S), y = SY.docYears(S), u = S.edu.uni, inMed = u && SY.D.uni[u.u].maj[u.m].f === 'medicine', cl = SY.allBiz(S).some(b => SY.bizT(b).lic && SY.bizT(b).lic.f === 'medicine');
    return [
      { t: ['Học đại học y 6 năm', 'Six years of medical school'], ok: !!deg, on: !!inMed },
      { t: ['Thi bác sĩ nội trú (một lần, ngay sau khi tốt nghiệp)', 'Residency exam (once, right after graduating)'], ok: d.lv === 'nt' || !!d.nt, on: !!d.nt, skip: !!deg && d.lv !== 'nt' && !d.nt && (!!d.ex || SY.ntWhy(S).length > 0 || !!d.sk) },
      { t: ['Thực hành 12 tháng ở bệnh viện', '12 months of hospital practice'], ok: !!(S.fl.prac || S.fl.lic), on: !!S.fl.pracNow },
      { t: ['Kiểm tra năng lực, được cấp giấy phép hành nghề', 'Pass the competency test and get the licence'], ok: !!S.fl.lic, on: !!S.fl.prac && !S.fl.lic },
      { t: ['Chọn chuyên khoa: nội trú 3 năm hoặc chuyên khoa I 2 năm', 'A specialty: 3 years of residency or a 2-year first degree'], ok: !!d.lv, on: !!(d.nt || (d.ck && d.ck.lv === 'ck1')) },
      { t: X('Hành nghề đủ 36 tháng (đã có {n} năm)', '36 months of practice (years so far: {n})', { n: Math.min(y, 99) }), ok: y >= 3, on: y > 0 && y < 3 },
      { t: ['Mở phòng khám riêng', 'Open a clinic of your own'], ok: cl, on: false },
      { t: ['Chuyên khoa II, 2 năm', 'Second specialist degree, 2 years'], ok: d.lv === 'ck2', on: !!(d.ck && d.ck.lv === 'ck2') }
    ];
  };
})(globalThis.SY = globalThis.SY || {});
