/* Sơ Yếu Lý Lịch: businesses. Types, yearly results, choices of the owner, branches, investors, going public. Pure logic. */
(function (SY) {
  'use strict';
  const { clamp, rnd, rn, chance, X, M, log, LAW } = SY;
  /* vốn, vòng quay, biên lãi, tỷ lệ đóng cửa: ước tính. vat, pit theo nhóm ngành của hộ kinh doanh.
     Thêm loại mới ở cuối danh sách: bản lưu cũ nhớ theo số thứ tự */
  const BIZ = [
    { id: 'pho', t: ['Quán phở', 'Phở shop'], cap: 180e6, turn: 6.2, mar: 0.24, vat: 0.03, pit: 0.015, fail: 0.13 },
    { id: 'cafe', t: ['Quán cà phê', 'Coffee shop'], cap: 320e6, turn: 3.0, mar: 0.26, vat: 0.03, pit: 0.015, fail: 0.2 },
    { id: 'taphoa', t: ['Tạp hóa', 'Corner shop'], cap: 220e6, turn: 7.0, mar: 0.12, vat: 0.01, pit: 0.005, fail: 0.09 },
    { id: 'online', t: ['Shop thời trang trên sàn', 'Online fashion shop'], cap: 90e6, turn: 9.0, mar: 0.13, vat: 0.01, pit: 0.005, fail: 0.24 },
    { id: 'toc', t: ['Tiệm tóc', 'Hair salon'], cap: 150e6, turn: 3.4, mar: 0.38, vat: 0.05, pit: 0.02, fail: 0.14 },
    { id: 'homestay', t: ['Homestay', 'Homestay'], cap: 900e6, turn: 0.75, mar: 0.42, vat: 0.05, pit: 0.02, fail: 0.12 },
    { id: 'suaxe', t: ['Tiệm sửa xe máy', 'Motorbike repair shop'], cap: 140e6, turn: 3.6, mar: 0.33, vat: 0.05, pit: 0.02, fail: 0.08 },
    { id: 'farm', t: ['Trại nuôi trồng', 'Farm'], cap: 250e6, turn: 2.2, mar: 0.28, vat: 0, pit: 0, fail: 0.12, farm: true },
    { id: 'trasua', t: ['Quán trà sữa', 'Bubble tea shop'], cap: 380e6, turn: 3.4, mar: 0.27, vat: 0.03, pit: 0.015, fail: 0.22 },
    { id: 'giatla', t: ['Tiệm giặt là', 'Laundry'], cap: 210e6, turn: 2.6, mar: 0.36, vat: 0.05, pit: 0.02, fail: 0.09 },
    { id: 'gym', t: ['Phòng gym', 'Gym'], cap: 1200e6, turn: 1.3, mar: 0.3, vat: 0.05, pit: 0.02, fail: 0.17 },
    { id: 'karaoke', t: ['Quán karaoke', 'Karaoke bar'], cap: 1800e6, turn: 1.5, mar: 0.52, vat: 0.05, pit: 0.02, fail: 0.17, sct: 0.3,
      note: ['Cần giấy phép karaoke. Chịu thêm thuế tiêu thụ đặc biệt 30%.', 'Needs a karaoke licence. Also pays 30% excise tax.'] },
    { id: 'nhathuoc', t: ['Nhà thuốc', 'Pharmacy'], cap: 450e6, turn: 5.2, mar: 0.21, vat: 0.01, pit: 0.005, fail: 0.07, lic: { f: 'pharmacy', y: 2, u: 'ds', o: 'pharmacist', c: 180e6 },
      note: ['Phải có dược sĩ đại học đã thực hành 2 năm phụ trách. Bạn không đủ thì thuê người, khoảng 180 triệu một năm.', 'A graduate pharmacist with 2 years of practice must be in charge. If that is not you, hiring one costs about 180m a year.'] },
    { id: 'lopthem', t: ['Lớp dạy thêm', 'Tutoring class'], cap: 60e6, turn: 5.2, mar: 0.5, vat: 0, pit: 0.02, fail: 0.12, tut: 1,
      note: ['Phải đăng ký kinh doanh, công khai môn học, học phí và danh sách người dạy. Không nhận học sinh tiểu học học thêm môn văn hóa.', 'Must be registered and publish its subjects, fees and teachers. No primary pupils for school subjects.'] },
    { id: 'daythem', t: ['Trung tâm dạy thêm', 'Tutoring centre'], cap: 320e6, turn: 2.9, mar: 0.24, vat: 0, pit: 0.02, fail: 0.16, tut: 1,
      note: ['Thuê phòng và thuê giáo viên. Giáo viên trường công được đứng lớp nhưng không được quản lý, điều hành.', 'Rents rooms and hires teachers. Public school teachers may teach here but may not manage or run it.'] },
    { id: 'phongmach', t: ['Phòng khám ngoài giờ', 'After-hours clinic'], cap: 280e6, turn: 2.3, mar: 0.44, vat: 0, pit: 0.02, fail: 0.05, ng: 1, lic: { f: 'medicine', y: 3, u: 'bs', o: 'doctor', c: 0 },
      note: ['Bạn khám buổi tối và cuối tuần, vẫn giữ việc ở bệnh viện. Phải có giấy phép, chuyên khoa và đủ 36 tháng hành nghề.', 'You see patients in the evenings and at weekends and keep your hospital job. Needs a licence, a specialty and 36 months of practice.'] },
    { id: 'banhmi', t: ['Xe bánh mì', 'Bánh mì cart'], cap: 45e6, turn: 9, mar: 0.3, vat: 0.03, pit: 0.015, fail: 0.12 },
    { id: 'nail', t: ['Tiệm nail', 'Nail salon'], cap: 160e6, turn: 3.3, mar: 0.36, vat: 0.05, pit: 0.02, fail: 0.15 },
    { id: 'thucung', t: ['Tiệm chăm thú cưng', 'Pet care shop'], cap: 280e6, turn: 3, mar: 0.28, vat: 0.05, pit: 0.02, fail: 0.16 },
    { id: 'studio', t: ['Studio chụp ảnh', 'Photo studio'], cap: 350e6, turn: 2.1, mar: 0.34, vat: 0.05, pit: 0.02, fail: 0.18 },
    { id: 'pickle', t: ['Sân pickleball', 'Pickleball courts'], cap: 1500e6, turn: 1, mar: 0.42, vat: 0.05, pit: 0.02, fail: 0.22 },
    { id: 'ruaxe', t: ['Tiệm rửa xe', 'Car wash'], cap: 260e6, turn: 2.6, mar: 0.35, vat: 0.05, pit: 0.02, fail: 0.1 }
  ];
  const CO = [
    { id: 'phanmem', t: ['Công ty phần mềm', 'Software company'], cap: 500e6, turn: 3.2, mar: 0.18, fail: 0.24, f: ['it', 'electronics'], sw: 1 },
    { id: 'xaydung', t: ['Công ty xây dựng', 'Construction company'], cap: 1500e6, turn: 3.6, mar: 0.09, fail: 0.18, f: ['construction', 'architecture', 'engineering'] },
    { id: 'xuatkhau', t: ['Công ty xuất nhập khẩu', 'Trading company'], cap: 1000e6, turn: 7.5, mar: 0.05, fail: 0.18, f: ['business', 'logistics', 'finance'] },
    { id: 'trungtam', t: ['Trung tâm ngoại ngữ', 'Language centre'], cap: 700e6, turn: 2.2, mar: 0.2, fail: 0.17, f: ['language', 'education'] },
    { id: 'truyenthong', t: ['Công ty truyền thông', 'Media agency'], cap: 350e6, turn: 3.8, mar: 0.14, fail: 0.23, f: ['media', 'arts'] },
    { id: 'thucpham', t: ['Công ty chế biến thực phẩm', 'Food company'], cap: 2000e6, turn: 3.0, mar: 0.1, fail: 0.15, f: ['agri', 'science', 'engineering'] },
    { id: 'logistics', t: ['Công ty giao nhận', 'Logistics company'], cap: 1600e6, turn: 3.4, mar: 0.1, fail: 0.17, f: ['logistics', 'business'] },
    { id: 'maymac', t: ['Xưởng may xuất khẩu', 'Garment factory'], cap: 3000e6, turn: 2.6, mar: 0.09, fail: 0.16, f: ['engineering', 'business'] },
    { id: 'nhahang', t: ['Chuỗi nhà hàng', 'Restaurant chain'], cap: 2500e6, turn: 2.8, mar: 0.13, fail: 0.2, f: ['tourism', 'business'] },
    { id: 'noithat', t: ['Xưởng đồ gỗ nội thất', 'Furniture workshop'], cap: 1200e6, turn: 2.8, mar: 0.12, fail: 0.14, f: ['architecture', 'engineering', 'arts'] },
    { id: 'phongkham', t: ['Phòng khám chuyên khoa', 'Specialist clinic'], cap: 2500e6, turn: 1.7, mar: 0.27, fail: 0.1, f: ['medicine'], lic: { f: 'medicine', y: 3, u: 'bs', o: 'doctor', c: 600e6 },
      note: ['Phải có bác sĩ đã hành nghề 36 tháng phụ trách. Bạn không đủ thì thuê người, khoảng 600 triệu một năm.', 'A doctor with 36 months of practice must be in charge. If that is not you, hiring one costs about 600m a year.'] },
    { id: 'luyenthi', t: ['Trung tâm luyện thi', 'Exam prep centre'], cap: 900e6, turn: 2.3, mar: 0.18, fail: 0.16, f: ['education', 'science', 'language'], tut: 1,
      note: ['Dạy thêm lớp 9 và lớp 12 quy mô lớn. Giáo viên trường công được đứng lớp nhưng không được quản lý, điều hành.', 'Large classes for grades 9 and 12. Public school teachers may teach here but may not manage or run it.'] },
    { id: 'ai', t: ['Công ty AI', 'AI company'], cap: 1500e6, turn: 2.4, mar: 0.2, fail: 0.27, f: ['it', 'electronics', 'science'], ai: 1, sw: 1,
      note: ['Lớn rất nhanh hoặc biến mất rất nhanh. Bạn chọn làm ứng dụng, tinh chỉnh mô hình mở hay tự huấn luyện mô hình lớn. Luật Trí tuệ nhân tạo có hiệu lực từ 1/3/2026.', 'Grows very fast or vanishes very fast. You choose between building apps, tuning open models or training a large one. The Law on Artificial Intelligence took effect on 1 March 2026.'] },
    { id: 'chip', t: ['Công ty thiết kế chip', 'Chip design company'], cap: 6000e6, turn: 1.6, mar: 0.22, fail: 0.18, f: ['electronics', 'it', 'engineering'], sw: 1 },
    { id: 'game', t: ['Hãng làm game', 'Game studio'], cap: 800e6, turn: 2.6, mar: 0.22, fail: 0.3, f: ['it', 'arts', 'media'] },
    { id: 'dienmat', t: ['Công ty lắp điện mặt trời', 'Solar installer'], cap: 1200e6, turn: 3.6, mar: 0.1, fail: 0.16, f: ['engineering', 'electronics'] },
    { id: 'luhanh', t: ['Công ty du lịch', 'Travel company'], cap: 600e6, turn: 5, mar: 0.08, fail: 0.2, f: ['tourism', 'business', 'language'] },
    { id: 'mypham', t: ['Hãng mỹ phẩm', 'Cosmetics brand'], cap: 900e6, turn: 3.2, mar: 0.16, fail: 0.22, f: ['science', 'pharmacy', 'business'] },
    { id: 'nongsan', t: ['Nông nghiệp công nghệ cao', 'High-tech farm company'], cap: 3500e6, turn: 1.5, mar: 0.16, fail: 0.14, f: ['agri', 'science'] },
    { id: 'khachsan', t: ['Khách sạn', 'Hotel'], cap: 5000e6, turn: 0.75, mar: 0.26, fail: 0.12, f: ['tourism', 'business'] },
    { id: 'duhoc', t: ['Công ty tư vấn du học', 'Study-abroad agency'], cap: 450e6, turn: 3, mar: 0.18, fail: 0.18, f: ['education', 'language', 'business'] }
  ];
  Object.assign(SY, { BIZ, CO, BIZMAX: 3 });
  /* Thuế hộ kinh doanh từ 2026: tới 1 tỷ doanh thu/năm không phải nộp GTGT và TNCN.
     Trên ngưỡng: GTGT theo tỷ lệ trên doanh thu; TNCN theo tỷ lệ trên phần vượt 1 tỷ, hoặc 15-17-20% trên lãi, lấy cách có lợi hơn nếu doanh thu tới 10 tỷ (Luật 33/2026/QH16, từ kỳ thuế 2027). */
  SY.hkdTax = function (rev, profit, t) {
    const free = 1e9;
    if (rev <= free || t.farm) return { vat: 0, pit: 0, total: 0 };
    const vat = Math.round(rev * t.vat);
    const byProfit = Math.max(0, profit) * (rev <= 3e9 ? 0.15 : rev <= 50e9 ? 0.17 : 0.20);
    const byRev = (rev - free) * t.pit;
    const pit = Math.round(rev <= 10e9 ? Math.min(byProfit, byRev) : byProfit);
    return { vat, pit, total: vat + pit };
  };
  SY.citTax = (rev, profit) => profit <= 0 || rev <= 1e9 ? 0 : Math.round(profit * (rev <= 3e9 ? 0.15 : rev <= 50e9 ? 0.17 : 0.20));
  /* giá tính thuế tiêu thụ đặc biệt = giá bán / (1 + thuế suất) */
  SY.sctTax = (rev, r) => r ? Math.round(rev / (1 + r) * r) : 0;

  /* ---------- helpers ---------- */
  const T = b => (b.k === 'hkd' ? BIZ : CO)[b.i];
  const isCo = b => b.k === 'cty' || !!b.up;
  const all = S => (S.biz ? [S.biz] : []).concat(S.more || []);
  /* bản lưu cũ chưa có các trường mới */
  /* công ty có quỹ tiền riêng (b.fund) và có thể giữ quỹ chỉ số (b.sh, giá vốn b.shc). Lúc đầu, và với bản lưu cũ, quỹ bằng 10% vốn: thông số trò chơi. Hộ kinh doanh không tách tiền với chủ */
  const cash0 = b => { if (isCo(b) && b.fund === undefined) b.fund = Math.max(0, Math.round((b.eq === undefined ? b.cap : b.eq) * 0.1 / 1e6) * 1e6); return b; };
  const liq = SY.firmCash = b => (b.fund || 0) + (b.sh || 0);
  const fix = b => { if (b.own === undefined) Object.assign(b, { own: 1, eq: b.cap, st: 1, kp: 0, br: 0, np: [], acc: 0 }); /* công ty phần mềm trong bản lưu cũ chưa được đánh dấu: coi như đã dùng ưu đãi từ ngày mở */ if (T(b).sw && !b.sw) { b.sw = 1; if (b.y) b.ty = b.y; } return cash0(SY.prodFix(b)); };
  const low = t => SY.low(t);
  Object.assign(SY, { bizT: T, isCo, allBiz: S => all(S).map(fix) });
  const LEV = {
    st: [['Nhân sự', 'Staff'], [['Tinh gọn', 'Lean'], ['Vừa đủ', 'Normal'], ['Đông đủ', 'Full']], ['Thêm người thì tốn lương, nhưng cơ sở khỏe lên theo năm.', 'More staff cost more, but the business gets healthier each year.']],
    kp: [['Giữ lại lãi để tái đầu tư', 'Profit kept in the business'], [['0%', '0%'], ['30%', '30%'], ['70%', '70%']], ['Phần giữ lại làm cơ sở lớn nhanh hơn và cộng vào vốn.', 'What you keep in makes it grow faster and adds to its capital.']]
  };
  SY.BIZLEV = LEV;
  /* ở công ty, lãi giữ lại nằm trong quỹ chờ chủ quyết định, không tự biến thành quy mô */
  SY.levText = (b, k) => k === 'kp' && isCo(b) && !b.off ? [['Lãi giữ lại trong quỹ công ty', 'Profit kept in the company fund'], LEV.kp[1], ['Phần giữ lại vào quỹ, bạn dùng để đầu tư. Phần còn lại chia về túi bạn.', 'What you keep goes into the fund for you to invest. The rest is paid out to you.']] : LEV[k];
  SY.setLever = function (b, k, v) { if (!LEV[k] || !(v >= 0 && v <= 2)) return null; fix(b)[k] = v; return { ok: true }; };
  /* chủ có đủ bằng và năm hành nghề để tự phụ trách chuyên môn không */
  SY.ownLic = function (S, t, b) {
    if (!t.lic) return true; const l = t.lic;
    if (l.f === 'medicine') return S.edu.deg.some(d => d.lv === 'dh' && d.f === 'medicine') && SY.docYears(S) >= l.y && SY.clinicOk(S, b);
    const y = S.hist.reduce((s, h) => s + (h.u === l.u || (h.o !== undefined && SY.D.occ[h.o] && SY.D.occ[h.o].id === l.o) ? (h.z === null || h.z === undefined ? S.age : h.z) - h.a : 0), 0);
    return S.edu.deg.some(d => d.lv === 'dh' && d.f === l.f) && y >= l.y;
  };

  /* ---------- size ---------- */
  /* quy mô của một công ty theo số vốn đang làm ăn, so với vốn thường lệ của ngành. Vốn càng nhiều thì mỗi đồng làm ra càng ít:
     số mũ được chọn sao cho ở 100 tỷ ngành nào cũng lãi khoảng BIGR mỗi năm trước thuế khi sức khỏe trung bình; từ 100 tỷ tới 1.000 tỷ số mũ là SY.PW[0], quá 1.000 tỷ là SY.PW[1] vì thị trường có hạn. Thông số trò chơi */
  const BIGK = 1e11, BIGR = 0.11; SY.PW = [0.7, 0.3];
  const powOf = b => { const t = T(b), r0 = t.turn * (t.mar - (t.sct ? t.sct / (1 + t.sct) : 0)); return clamp(1 + Math.log(BIGR / r0) / Math.log(BIGK / b.cap), 0.5, 0.95); };
  SY.sizeOf = (b, K) => Math.pow(Math.min(K, BIGK) / b.cap, powOf(b)) * Math.pow(clamp(K / BIGK, 1, 10), SY.PW[0]) * Math.pow(Math.max(1, K / BIGK / 10), SY.PW[1]);
  /* ngược lại: cần bao nhiêu vốn để có quy mô g */
  SY.capOf = function (b, g) { const p = powOf(b), g1 = Math.pow(BIGK / b.cap, p), g2 = g1 * Math.pow(10, SY.PW[0]); return g <= g1 ? b.cap * Math.pow(g, 1 / p) : g <= g2 ? BIGK * Math.pow(g / g1, 1 / SY.PW[0]) : BIGK * 10 * Math.pow(g / g2, 1 / SY.PW[1]); };
  /* vốn mở công ty: từ mức thường lệ của ngành tới toàn bộ tiền chủ xoay được. Dưới mức thường lệ thì không mở; vay thêm chỉ cho mức thường lệ */
  SY.openMax = (S, cap) => { const c = S.cash + S.inv.dep, v = Math.floor((c + Math.max(0, SY.ready(S) - c) * 0.97) / 1e6) * 1e6; return Math.max(cap, v); };
  /* ước tính cho màn hình chọn vốn: năm thuận lợi (sức khỏe 65, đã qua năm đầu) và năm gặp biến cố */
  SY.openEst = function (i, cap, K) {
    const t = CO[i], b = { k: 'cty', i, cap }, g = SY.sizeOf(b, Math.max(cap, K * 0.9)), rev = cap * t.turn * g * (0.8 + 65 / 250), r = v => Math.round(v / 1e6) * 1e6;
    return { g, rev: r(rev), good: r(rev * t.mar * (0.35 + 65 / 77)), bad: r(rev * 0.7 * 0.1), fund: r(K * 0.1) };
  };

  /* nhóm để tìm cho dễ trên màn mở kinh doanh */
  SY.BIZG = [
    { k: 'an', t: ['Ăn uống, lưu trú', 'Food and stays'], l: ['pho', 'cafe', 'trasua', 'banhmi', 'homestay', 'nhahang', 'khachsan'] },
    { k: 'ban', t: ['Buôn bán', 'Trade'], l: ['taphoa', 'online', 'nhathuoc', 'xuatkhau', 'logistics', 'mypham'] },
    { k: 'dv', t: ['Dịch vụ', 'Services'], l: ['toc', 'suaxe', 'giatla', 'nail', 'thucung', 'studio', 'ruaxe', 'truyenthong', 'luhanh', 'duhoc'] },
    { k: 'vui', t: ['Thể thao, giải trí', 'Sport and leisure'], l: ['gym', 'karaoke', 'pickle'] },
    { k: 'cn', t: ['Công nghệ', 'Technology'], l: ['phanmem', 'ai', 'chip', 'game'] },
    { k: 'sx', t: ['Sản xuất, nông nghiệp', 'Making and farming'], l: ['farm', 'xaydung', 'thucpham', 'maymac', 'noithat', 'dienmat', 'nongsan'] },
    { k: 'hoc', t: ['Dạy học, y tế', 'Teaching and health'], l: ['lopthem', 'daythem', 'phongmach', 'trungtam', 'luyenthi', 'phongkham'] }
  ];

  /* ---------- opening ---------- */
  SY.bizList = function (S, kind) {
    const L = kind === 'hkd' ? BIZ : CO, k = SY.costK(S.me.p), why = [], mine = SY.allBiz(S).filter(b => b.sp === undefined);
    if (S.age < 18) why.push(['Cần đủ 18 tuổi', 'You must be 18']);
    if (kind === 'cty' && S.fl.postEnd === S.age) why.push(['Người vừa thôi chức vụ lãnh đạo phải chờ 12 tháng mới được lập công ty. Hộ kinh doanh thì không phải chờ', 'After leaving a leadership post you must wait 12 months to set up a company. A household business needs no wait']);
    if (mine.length >= SY.BIZMAX) why.push(['Trò chơi cho giữ tối đa ba cơ sở', 'The game allows three businesses at most']);
    if (mine.length && mine.some(b => !b.y)) why.push(['Hãy chạy cơ sở hiện có ít nhất một năm đã', 'Run the one you have for at least a year first']);
    if (kind === 'hkd' && mine.some(b => !isCo(b))) why.push(['Mỗi người chỉ được đăng ký một hộ kinh doanh trên cả nước', 'Each person may register only one household business nationwide']);
    if (S.job && ['civil', 'army', 'police'].includes(S.job.k)) why.push(['Công chức, sĩ quan không được thành lập, quản lý doanh nghiệp', 'Civil servants and officers may not set up or run a business']);
    if (S.edu.uni || S.edu.voc || S.mil || S.abroad || S.jail || SY.inResidency(S) || SY.wayOut(S) || (S.sin && S.sin.run !== undefined)) why.push(['Không làm được lúc này', 'Not possible right now']);
    return L.map((t, i) => { const cap = Math.round(t.cap * (0.7 + 0.3 * k) / 1e6) * 1e6, w = why.slice(); if (t.ng && !SY.ownLic(S, t)) w.push(['Bạn phải tự khám: cần giấy phép, một chuyên khoa và 36 tháng hành nghề', 'You see the patients yourself: needs a licence, a specialty and 36 months of practice']); if (S.cash + S.inv.dep < cap * 0.4) w.push(X('Cần ít nhất {v} vốn tự có', 'Needs at least {v} of your own money', { v: M(cap * 0.4) })); return { i, t, cap, why: w }; });
  };
  /* o.sp: id của vợ hoặc chồng đứng tên và điều hành, người chơi vẫn giữ việc ở trường công */
  SY.openBiz = function (S, kind, i, o) {
    const sp = o && o.sp;
    const t = (kind === 'hkd' ? BIZ : CO)[i], g = SY.G(S), k = SY.costK(S.me.p), extra = !!S.biz;
    const cap = Math.round(t.cap * (0.7 + 0.3 * k) / 1e6) * 1e6;
    /* K: số vốn chủ chọn bỏ ra. Nhiều hơn mức thường lệ thì phải có đủ tiền: bán vàng, quỹ chỉ số, cổ phiếu trước nếu thiếu tiền mặt */
    let K = kind === 'cty' && sp === undefined && o && o.cap > cap ? Math.min(Math.round(o.cap / 1e6) * 1e6, SY.openMax(S, cap)) : cap;
    if (K > cap && !g.can(K)) { SY.raiseCash(S, K); K = Math.max(cap, Math.min(K, Math.floor((S.cash + S.inv.dep) / 1e6) * 1e6)); }
    if (!g.can(cap)) { const lack = cap - S.cash - S.inv.dep; SY.borrow(S, 'biz', lack, 5); S.cash += lack; }
    g.pay(K); S.d = null;
    if (S.job && sp === undefined && !(t.ng && SY.isDocJob(S.job))) SY.leaveJob(S, 'switch');
    const b = fix({ k: kind, i, cap, val: Math.round(K * 0.8), y: 0, q: clamp(48 + rn(S) * 12 + (S.st.iq - 55) * 0.2 + (kind === 'cty' && S.edu.deg.some(d => t.f.includes(d.f)) ? 8 : 0) + (t.tut ? SY.tutHead(S) : 0)), g: 1, perf: 55 });
    SY.prodOpen(S, b); if (t.lic && t.lic.f === 'medicine') b.ck = S.doc && S.doc.lv ? S.doc.sp : 'noi';
    if (K > cap) { b.eq = K; b.fund = Math.round(K * 0.1 / 1e6) * 1e6; b.g = b.kf = SY.sizeOf(b, Math.max(cap, K - b.fund)); }
    if (sp !== undefined) { b.sp = sp; b.off = 1; (S.more = S.more || []).push(b); log(S, X('{n} đứng tên mở {t} với {c} vốn và tự điều hành. Bạn chỉ đứng lớp.', '{n} registers a {t} with {c} and runs it. You only teach.', { n: SY.short(S.rel.find(r => r.id === sp).n), t: low(t.t), c: M(cap) }), 'work'); g.fx({ joy: 4 }); S.d = null; return b; }
    S.hist.push({ k: kind, b: i, a: S.age, z: null }); b.h = S.hist.length - 1;
    if (extra) (S.more = S.more || []).push(b); else S.biz = b;
    log(S, X(kind === 'hkd' ? 'Bạn đăng ký hộ kinh doanh và mở {t} với {c} vốn.' : 'Bạn thành lập {t} với {c} vốn.', kind === 'hkd' ? 'You register a household business and open a {t} with {c}.' : 'You set up a {t} with {c}.', { t: low(t.t), c: M(K) }), 'work');
    g.fx({ joy: 5 }); S.d = null;
    return b;
  };

  /* ---------- one year ---------- */
  SY.bizYears = function (S, g) {
    SY.tutYear(S, g);
    if (SY.handCheck) SY.handCheck(S);
    for (const b of SY.allBiz(S)) bizYear(S, g, b); if (S.biz && !S.ret) SY.retireCheck(S); };
  /* CRISIS: hệ số khả năng gặp biến cố; tỷ lệ đóng cửa chung thấp hơn cách tính cũ một chút vì chủ kịp cứu. HIT: chuyện gì đã xảy ra */
  SY.CRISIS = 3.2;
  SY.upP = b => clamp(0.25 + b.q / 220 + (b.aid || 0), 0.1, 0.92);
  const HIT = [['Khách hàng lớn nhất bỏ sang chỗ khác, mang theo cả thói quen trả tiền đúng hạn.', 'Your biggest customer leaves, and takes the habit of paying on time with it.'], ['Đối thủ mới mở ngay đối diện, giảm giá nửa năm liền.', 'A rival opens right across the road and cuts prices for six months.'], ['Giá đầu vào tăng vọt, khách thì không chịu tăng theo.', 'Costs shoot up, and customers refuse to go up with them.'], ['Một lô hàng lỗi phải thu hồi, tiền đền nhiều hơn tiền lãi.', 'A faulty batch has to be recalled, and the refunds outrun the profits.']];
  /* đang tại ngũ, đi học toàn thời gian, học nội trú, trốn hay cai nghiện thì không tự điều hành được: quản lý thuê trông */
  SY.away = S => !!(S.abroad || S.jail || S.mil || S.edu.uni || S.edu.voc || (S.edu.pg && S.edu.pg.ft) || SY.inResidency(S) || SY.wayOut(S) || (S.sin && S.sin.run !== undefined));
  const leadOf = SY.leadOf = (S, b) => b === S.biz && (!S.job || !!T(b).ng) && !SY.away(S);
  /* số thứ tự cố định của cơ sở cho các giới hạn mỗi năm: b.h đổi mỗi khi giao rồi nhận lại, b.yk thì không */
  SY.bizKey = b => b.yk !== undefined ? b.yk : b.h === undefined ? 0 : b.h;
  /* phần vốn liên doanh còn thu về được nếu rút sớm */
  SY.jvLeft = b => (b.dl || []).reduce((s, d) => s + (d.k === 'jv' ? d.c * 0.6 : 0), 0);
  /* biên lãi khi bán đúng giá thường, đầu vào thường, không quảng cáo */
  SY.marOf = (S, b, now) => { const t = T(b); return t.mar * (0.35 + b.q / 77) * [1.08, 1, 0.88][b.st] * (leadOf(S, b) ? 1 : b.ceo ? 0.94 : b.sp !== undefined || b.by !== undefined ? 0.92 : 0.82) * (1 + 0.035 * (b.tech || 0) + (b.tm ? 0.03 : 0)) * SY.dirK(b).m - (b.y === (now ? 1 : 0) ? 0.06 : 0); };
  function bizYear(S, g, b) {
    const t = T(b), co = isCo(b), nm = SY.bizName(b);
    const lead = leadOf(S, b);     // chủ tự đứng ra; nếu không thì phải thuê quản lý
    if (t.ng && S.job && !b.off) g.fx({ hp: -1.5, joy: -2 });
    b.y++;
    b.q = clamp(b.q + rn(S) * 7 + (lead ? [-5, 0, 3][S.eff] : 0) + (S.st.rep - 50) * 0.04 + SY.fameBiz(S) + [-2.2, 0, 2][b.st] + SY.prodQ(b) + (b.ceo ? 1.5 : 0) - (b.q > 70 ? (b.q - 70) * 0.12 : 0));
    /* càng lớn càng khó lớn thêm */
    /* quy mô luôn bị kéo về mức mà số vốn gánh được (kf); công ty càng lớn kéo càng mạnh */
    if (co) b.kf = Math.max(b.kf || 1, SY.sizeOf(b, Math.max(b.cap, b.eq + (b.debt || 0) - liq(b))));
    const kf = b.kf || 1, pull = co ? Math.min(0.5, 0.11 + 0.1 * Math.log(Math.max(1, b.g / 3))) : 0.11; if (SY.firmAge) SY.firmAge(S, b);
    b.g = clamp(b.g * (1 + (b.ex ? rn(S) * 0.07 : 0) + (b.q - 47) / 230 + rn(S) * (t.ai ? 0.13 : 0.08) + (b.last && b.last.sold ? SY.prodG(b, b.last) : SY.PMKG[b.pd.mk]) + SY.dirK(b).g + (b.last && b.last.kept > 0 && (!co || b.off) ? [0, 0.05, 0.11][b.kp] : 0) - pull * Math.log(Math.max(co ? 0.5 : 1, b.g / kf))), 0.35, (co ? 60 : 4.5 + 2 * b.br) * Math.max(1, kf));
    /* biến cố: cơ sở yếu, nợ nhiều thì dễ gặp hơn. Đang có biến cố thì doanh thu giảm và năm đó lỗ; mỗi năm sau có thể gượng dậy */
    if (b.cr) { if (chance(S, SY.upP(b))) { delete b.cr; log(S, X('{t} qua được giai đoạn khó khăn.', 'The {t} comes through its rough patch.', { t: [nm[0], low(nm)[1]] }), 'work'); } else b.cr++; }
    else if (chance(S, SY.CRISIS * t.fail * SY.dirK(b).f * (b.q < 38 ? 2.6 : b.q < 50 ? 1.1 : 0.3) * (b.ls ? 0.4 : 1) * (1 + 0.8 * (b.debt || 0) / Math.max(b.eq, b.cap)) / (1 + b.y * 0.12))) { b.cr = 1; log(S, SY.pick(S, HIT), 'work'); }
    delete b.aid; const hit = b.cr ? 0.05 + rnd(S) * 0.09 : 0;
    /* r0: doanh thu lúc bình thường; sl: đã bán thế nào so với lúc đó (product.js); dl: tiền thêm, tiền phạt từ hợp đồng (deal.js) */
    const r0 = SY.rev0(S, b) * (b.cr ? 0.7 : 1), sl = SY.sales(b, SY.marOf(S, b, 1), b.pd, rn(S) * 0.04), rev = Math.round(r0 * sl.rev / 1e6) * 1e6, dl = SY.dealRun(S, b, sl, r0);
    const mar = (hit ? -hit * sl.rev : sl.pro) / sl.rev;
    const sct = SY.sctTax(rev, t.sct), hire = SY.ownLic(S, t, b) && lead ? 0 : t.lic ? t.lic.c : 0, ceo = b.ceo ? SY.CEOPAY : 0, int = b.debt ? Math.round(b.debt * SY.rateOf('firm')) : 0;
    /* tiền nằm trong quỹ hưởng lãi tiền gửi; quỹ chỉ số của công ty lên xuống theo thị trường */
    const fin = b.fund ? Math.round(b.fund * SY.depRate()) : 0; let dsh = 0; if (b.sh) { dsh = Math.round(b.sh * (S.mk ? S.mk.stock : 0)); b.sh += dsh; b.eq += dsh; }
    const profit = Math.round(rev * mar) - sct - hire - ceo - int + fin + dl.v;
    const tax = co ? SY.citOf(b, rev, profit) : SY.hkdTax(rev, profit, t).total;
    /* chủ hộ có đăng ký kinh doanh và chủ công ty đóng BHXH bắt buộc theo mức tự chọn; chỉ tính cho cơ sở chính */
    const base = Math.min(LAW.ref * 20, Math.max(LAW.ref, co ? 10e6 : 6e6)), si = lead && !S.ret && !S.job && profit > 40e6 ? Math.round(base * (0.25 + 0.045) * 12) : 0;
    if (si) SY.siAdd(S, base, 1, 0);
    if (b.sw && profit > 0) b.ty = (b.ty || 0) + 1;
    const net = profit - tax - si;
    /* nợ ngân hàng của công ty: có lãi thì mỗi năm tự trả bớt khoảng một phần năm, không quá nửa phần lãi */
    const pr = b.debt && net > 0 ? Math.min(b.debt, Math.round(net / 2), Math.max(20e6, Math.round(b.debt * 0.2))) : 0; if (pr) { b.debt -= pr; if (b.debt < 1) delete b.debt; }
    const kept = net > 0 ? Math.round((net - pr) * [0, 0.3, 0.7][b.kp]) : 0;
    /* có người cùng góp vốn thì chia theo tỷ lệ; cổ tức nộp 5% */
    /* công ty lỗ thì trừ vào vốn công ty; hộ kinh doanh lỗ thì chủ bù bằng tiền túi */
    let mine = net > 0 ? Math.round((net - pr - kept) * b.own) : co ? 0 : Math.round(net * b.own), dt = 0;
    if (b.by !== undefined && mine > 0) mine = Math.round(mine / 2);
    if (b.own < 1 && mine > 0) { dt = Math.round(mine * 0.05); mine -= dt; }
    if (S.age < 18) { const d = mine > 0 ? mine : -Math.min(S.inv.dep, -mine); S.inv.dep += d; S.cash += mine - d; } else S.cash += mine; S.tot.gross += Math.max(0, Math.round(profit * b.own)); S.tot.tax += Math.round((tax + sct) * b.own) + dt; S.tot.ins += si;
    /* công ty lỗ: lấy quỹ bù trước, rồi tới quỹ chỉ số. short là khoản không còn tiền nào để trả: công ty chỉ tính tiền công ty, hộ kinh doanh tính tiền của chủ */
    let cov = 0;
    if (co && net < 0) { const f = Math.min(b.fund, -net), s = Math.min(b.sh || 0, -net - f); b.fund -= f; if (s) { b.shc = Math.round((b.shc || 0) * (1 - s / b.sh)); b.sh -= s; } cov = f + s; } else if (co && !b.off) b.fund += kept;
    b.eq += kept + pr + (co && net < 0 ? net : 0); b.neg = profit < 0 ? (b.neg || 0) + 1 : 0; b.acc += net; b.np = b.np.concat(profit - tax).slice(-2);
    b.last = { rev, profit, tax, si, net, sct, hire, kept, mine, dt, sold: Math.round((sl.sold + sl.ord) * 100) / 100, un: Math.round(r0 * (sl.sold + sl.ord) / SY.prodOf(b)[1]), up: Math.round(SY.prodOf(b)[1] * b.pd.px / 100), mkc: Math.round(r0 * sl.mkc / 1e6) * 1e6 }; if (sl.waste > 0.02) b.last.ws = Math.round(r0 * sl.waste / SY.prodOf(b)[1]); if (sl.miss > 0.02) b.last.ms = Math.round(r0 * sl.miss / SY.prodOf(b)[1]); for (const k of ['pen', 'bad', 'jv']) if (dl[k]) b.last['d_' + k] = dl[k]; if (b.sw && profit > 0) b.last.ty = b.ty; if (int) b.last.int = int; if (pr) b.last.pr = pr; if (ceo) b.last.ceo = ceo; if (fin) b.last.fin = fin; if (dsh) b.last.dsh = dsh; if (cov) b.last.cov = cov;
    /* định giá: cơ sở nhỏ bằng 2,6 năm lãi, càng lớn càng cao, tới 8 năm lãi; không dưới 25% số vốn đang làm ăn, công ty lớn tới 80% */
    const sz = Math.log(Math.max(1, b.g / 3)), pe = Math.min(8, 2.6 + 1.3 * sz), ak = Math.min(0.8, 0.25 + 0.17 * sz);
    if (b.ls) price(S, b); else b.val = Math.round(Math.max(b.cap * 0.25, Math.max((b.eq + (b.debt || 0) - liq(b) - b.cap) * ak, (profit + int - fin) * pe) + liq(b) - (b.debt || 0) + SY.jvLeft(b)) * b.own);
    S.xp._biz = (S.xp._biz || 0) + (lead ? 1 : 0); SY.prodYear(S, b, sl); SY.dealYear(S, b);
    log(S, X(profit < 0 ? '{t}: doanh thu {r}, lỗ {p}.' : '{t}: doanh thu {r}, lãi {p}, thuế {x}.', profit < 0 ? '{t}: revenue {r}, loss {p}.' : '{t}: revenue {r}, profit {p}, tax {x}.', { t: nm, r: M(rev), p: M(Math.abs(profit)), x: M(tax + sct) }), 'work', { k: 'biz', b: b.last, h: co ? 'cty' : 'hkd', t: b.i });
    /* lỗ không phải là phá sản. Chỉ đóng cửa khi lỗ từ năm thứ hai liền mà hết tiền trả: còn tiền thì còn mở, chủ tự quyết. Năm lỗ đầu tiên chủ nợ còn cho khất */
    const short = net < 0 ? co ? Math.max(0, -net - cov) : Math.min(Math.round(-net * b.own), Math.max(0, -SY.ready(S))) : 0; if (short > 0) b.last.short = short;
    if (b.neg >= 2 && short > 0) {
      /* công ty: chủ còn tiền hoặc nhà đất thì được hỏi có cứu không. Hộ kinh doanh: chủ còn nhà đất thì xoay tiền như mọi khoản thiếu hụt khác */
      const trim = co && SY.trimFor(b, short), ask = !b.off && !S.mil && !S.abroad && !S.jail && b.h !== undefined;
      const can = co ? ask && (trim || SY.ready(S) >= short || SY.landFor(S, short)) : SY.landFor(S, short);
      if (trim && !ask) { SY.trimCo(b, short); b.last.trim = trim; log(S, X('{t} hết tiền mặt, bán gấp {v} máy móc, mặt bằng để trả nợ và nhỏ lại.', '{t} runs out of cash, sells {v} of equipment and premises in a hurry to pay its debts, and shrinks.', { t: nm, v: M(trim) }), 'work'); return; }
      if (!can) { SY.bust(S, b); return; }
      if (co) { b.eq = Math.max(1, b.eq); SY.enqueue(S, 'b_can', { h: b.h, n: low(nm), v: M(short), raw: short, y: b.neg }); return; }
    }
    if (b.neg && b.eq < 1) b.eq = 1;
    if (b.neg && !b.off && !S.mil && !S.abroad && !S.jail) SY.enqueue(S, 'b_lo', { h: b.h, n: low(nm), v: M(-profit), raw: -profit, y: b.neg });
    if (co && rev > 30e9) g.ach('doanhnhan');
  }
  /* tiền chủ xoay được ngay: tiền mặt, tiết kiệm, vàng, cổ phiếu. Nhà đất đủ thế chấp khi giá trị gấp rưỡi khoản cần */
  SY.ready = S => S.cash + S.inv.dep + S.inv.gold + S.inv.stock + SY.exVal(S);
  SY.landFor = (S, v) => S.assets.filter(a => a.k === 'home' || a.k === 'land').reduce((s, a) => s + a.v, 0) - S.loans.reduce((s, l) => s + l.bal, 0) >= v * 1.5;
  /* cần nhiều tiền mặt hơn đang có: bán vàng, quỹ chỉ số, cổ phiếu */
  SY.raiseCash = function (S, v) { for (const k of ['gold', 'stock']) { const n = v - S.cash - S.inv.dep; if (n > 0 && S.inv[k] > 0) { const x = Math.min(S.inv[k], Math.ceil(n * 1.002)); SY.invest(S, k, -x); } } const n = v - S.cash - S.inv.dep; if (n > 0 && S.ex) { const c = S.cash; S.cash = -n; SY.liquidate(S); S.cash += c + n; } };
  /* tiền còn đủ cho bao nhiêu năm lỗ như năm vừa rồi */
  SY.lastYears = function (S, b) { const l = b.last; return l && l.net < 0 ? Math.floor((isCo(b) ? liq(b) : Math.max(0, SY.ready(S))) / -l.net) : null; };
  /* công ty còn nhiều tài sản thì bán bớt để trả nợ, thay vì đóng cửa. Bán gấp chỉ được nửa giá (thông số trò chơi); phần còn lại phải đủ vốn thường lệ của ngành và đủ bảo đảm nợ vay */
  SY.trimFor = (b, v) => { const need = Math.round(v * 2), K = b.eq + (b.debt || 0) - liq(b) - need; return isCo(b) && need > 0 && K >= b.cap && K >= (b.debt || 0) / 0.8 ? need : 0; };
  SY.trimCo = function (b, v) { const need = SY.trimFor(b, v); if (!need) return 0; b.br = Math.floor(b.br * (1 - need / (b.eq + (b.debt || 0) - liq(b)))); SY.resize(b, -need); b.eq = Math.max(1, b.eq - (need - v)); b.val = Math.max(1, Math.round(b.val - (need - v) * b.own * 0.5)); return need; };
  /* hết tiền: đóng cửa, bán thanh lý, trả nợ rồi chủ cầm phần còn lại */
  SY.bust = function (S, b) {
    const nm = SY.bizName(b), g = SY.G(S), back = Math.round((b.ls ? b.val * 0.05 : Math.max(0, Math.max(b.cap, b.eq - liq(b)) * (0.08 + rnd(S) * 0.2) + liq(b) - (b.debt || 0) + SY.jvLeft(b)) * b.own)); S.cash += back; SY.closeBiz(S, b);
    const t = b.ls ? X('{t} mất khả năng trả nợ và bị hủy niêm yết. Cổ phần của bạn chỉ còn {b}.', '{t} cannot pay its debts and is delisted. Your stake is worth only {b}.', { t: nm, b: M(back) })
      : X('{t} hết tiền trả nợ sau {n} năm lỗ và phải đóng cửa. Thanh lý xong bạn cầm về {b}.', 'After {n} losing years the {t} has no money left for its bills and closes. The sale of what remains leaves you {b}.', { t: [nm[0], low(nm)[1]], n: b.neg, b: M(back) });
    log(S, t, 'work'); g.fx({ joy: -16, rep: -2 }); S.d = null; return t;
  };
  SY.bizName = b => b.up ? [T(b).t[0] + ' (công ty)', T(b).t[1] + ' (company)'] : [T(b).t[0], T(b).t[1]];

  /* ---------- leaving a business ---------- */
  SY.closeBiz = function (S, b) {
    b = b || S.biz; if (!b) return;
    const h = b.sp !== undefined ? null : b.h !== undefined ? S.hist[b.h] : S.hist.slice().reverse().find(x => x.k === b.k && x.b === b.i && x.z === null); if (h && h.z === null) h.z = S.age;
    S.more = (S.more || []).filter(x => x !== b);
    if (S.biz === b) { S.biz = null; const i = S.more.findIndex(x => !x.off); if (i >= 0) S.biz = S.more.splice(i, 1)[0]; }
  };
  /* chuyển nhượng: công ty nộp 20% phần lãi vốn; công ty niêm yết bán thỏa thuận thấp hơn giá sàn 10% (ước tính), nộp 0,1% */
  SY.saleBiz = function (b, f) {
    fix(b); const v = Math.round(b.val * (f || 1) * (b.ls ? 0.9 : 1));
    const tax = Math.round(b.ls ? v * LAW.stockRate : isCo(b) ? Math.max(0, v - b.eq * b.own) * 0.2 : 0);
    return { v, tax, net: v - tax };
  };
  SY.sellBiz = function (S, b, f) {
    b = b || S.biz; if (!b) return null;
    const s = SY.saleBiz(b, f), nm = low(SY.bizName(b)); S.cash += s.net; S.tot.tax += s.tax; SY.closeBiz(S, b);
    log(S, X('Bạn sang nhượng {n}, thu về {v} sau thuế.', 'You sell the {n} and take {v} after tax.', { n: nm, v: M(s.net) }), 'work');
    return s.net;
  };
  /* nghỉ hưu, vào cơ quan nhà nước, đi tù: bán hết cơ sở đang điều hành; cổ phần công ty niêm yết thì giữ như một khoản đầu tư */
  /* đã hẹn một người nhà nối nghiệp (S.fl.succ) thì khi nghỉ hưu hoặc vào cơ quan nhà nước người đó trông tiếp và hưởng nửa phần lãi, không bán */
  SY.leaveBiz = function (S, f) {
    const kid = f === undefined && S.fl.succ !== undefined && S.rel.find(r => r.id === S.fl.succ && r.alive) || null, given = [];
    for (const b of SY.allBiz(S)) { if (b.off) continue; if (b.ls || kid) { if (!b.ls) { b.by = kid.id; given.push(low(SY.bizName(b))); } b.off = 1; const h = S.hist[b.h]; if (h && h.z === null) h.z = S.age; } else { b.off = 1; SY.sellBiz(S, b, f); } }
    if (S.biz && S.biz.off) { (S.more = S.more || []).unshift(S.biz); S.biz = null; }
    if (given.length) log(S, X('Bạn giao {b} lại cho {n}. Từ nay {n} điều hành và hưởng nửa phần lãi.', 'You hand the {b} over to {n}, who now runs it and keeps half the profit.', { b: [0, 1].map(k => given.map(x => x[k]).join(', ')), n: SY.short(kid.n) }), 'work');
  };

  /* ---------- owner's actions, once a year each ---------- */
  const done = (S, b, k) => !!S.yr['bz_' + k + SY.bizKey(b)], mark = (S, b, k) => { S.yr['bz_' + k + SY.bizKey(b)] = 1; };
  const brK = b => Math.max(1, b.g / 4);
  /* một chi nhánh của công ty tốn 70% vốn thường lệ của ngành, mở bao nhiêu cũng được nếu đủ tiền. Hộ kinh doanh giữ cách cũ, tối đa bốn */
  const brC = (b, n) => Math.round(b.cap * 0.7 * (isCo(b) ? n || 1 : brK(b)) / 1e6) * 1e6;
  /* mở càng nhiều so với số đang có thì quản lý càng loãng: mất 1 tới 12 điểm sức khỏe (thông số trò chơi) */
  const brQ = (b, n) => isCo(b) ? Math.round(clamp(16 * n / (b.br + 4), 1, 12)) : 4;
  const BRN = [1, 5, 20, 100, 500];
  SY.bizActs = function (S, b) {
    fix(b); if (b.off) return [];
    const A = [], add = (id, l, s, off, gp) => A.push({ id, l, s, off: off || null, gp: gp || 'dev' }), can = v => S.cash + S.inv.dep >= v, own = v => can(v) ? null : X('Bạn cần {v}', 'You need {v}', { v: M(v) }), lack = v => !SY.payer(b) ? own(v) : b.fund >= v ? null : X('Quỹ công ty mới có {f}, cần {v}', 'The company fund has {f}, it needs {v}', { f: M(b.fund), v: M(v) });
    const c = brC(b), co = isCo(b), purse = SY.payer(b) ? b.fund : S.cash + S.inv.dep;
    for (const n of BRN) if (n === 1 || (co && purse >= brC(b, n))) add(n > 1 ? 'br' + n : 'br', n > 1 ? X('Mở {k} chi nhánh, {v}', 'Open {k} branches, {v}', { k: n, v: M(brC(b, n)) }) : X('Mở thêm một chi nhánh, {v}', 'Open one more branch, {v}', { v: M(c) }), X('Đang có {n}. Tăng quy mô, nhưng quản lý loãng ra: sức khỏe giảm {q} điểm.', 'You have {n}. It adds size but stretches management: health falls by {q}.', { n: SY.grp(b.br), q: brQ(b, n) }),
      done(S, b, 'br') ? ['Mỗi năm một đợt mở chi nhánh', 'One round of openings a year'] : !co && b.br >= 4 ? ['Hộ kinh doanh giữ tối đa bốn chi nhánh, hãy chuyển lên công ty', 'Four at most for a household business; turn it into a company'] : !b.y ? ['Hãy chạy một năm đã', 'Run it for a year first'] : b.q < 50 ? ['Sức khỏe cơ sở cần từ 50', 'Business health must be 50 or more'] : lack(brC(b, n)));
    if (!co) add('up', ['Chuyển lên công ty, 20 triệu', 'Turn it into a company, 20m'], ['Nộp thuế thu nhập doanh nghiệp, được gọi vốn và lên sàn. Phí là ước tính.', 'Pays corporate tax, can raise money and go public. The fee is an estimate.'], !b.y ? ['Hãy chạy một năm đã', 'Run it for a year first'] : T(b).farm ? ['Trại nuôi trồng giữ dạng hộ', 'Farms stay as households'] : lack(20e6), 'cap');
    SY.firmActs(S, b, add, k => done(S, b, k), lack, own);
    return A;
  };
  SY.doBiz = function (S, b, id) {
    const a = SY.bizActs(S, b).find(x => x.id === id); if (!a || a.off || S.q.length) return null;
    const g = SY.G(S), nm = SY.bizName(b); let t; const bn = /^br\d*$/.test(id) ? +id.slice(2) || 1 : 0; mark(S, b, bn ? 'br' : id);
    if (bn) {
      const c = brC(b, bn), co = isCo(b); b.q = clamp(b.q - brQ(b, bn)); if (co) SY.resize(b, c * 1.25); if (SY.payer(b)) b.fund -= c; else { g.pay(c); b.eq += c; } if (!co) b.g = Math.min((4.5 + 2 * (b.br + 1)) * Math.max(1, b.kf || 1), b.g + 0.5 * brK(b)); b.br += bn;
      t = X('{n} mở thêm {j} chi nhánh, tổng cộng {k} chi nhánh.', bn > 1 ? '{n} opens {j} branches and now has {k}.' : '{n} opens a branch and now has {k}.', { n: nm, j: bn, k: SY.grp(b.br) }); if (b.br >= 5) g.ach('chuoi');
    } else if (id === 'up') { g.pay(20e6); b.up = 1; fix(b); t = X('{n} chuyển từ hộ kinh doanh lên công ty.', '{n} turns from a household business into a company.', { n: T(b).t }); }
    else t = SY.FIRM[id](S, b, g);
    S.d = null; log(S, t, 'work'); return { t };
  };

  /* ---------- going public ---------- */
  /* Điều kiện niêm yết theo Nghị định 155/2020, sửa đổi bởi Nghị định 245/2025, rút gọn cho trò chơi */
  SY.ipoChecks = function (b) {
    fix(b); const l = b.last, after = l ? l.profit - l.tax : 0;
    return [
      { ok: isCo(b), t: ['Là công ty, không phải hộ kinh doanh', 'A company, not a household business'] },
      { ok: b.eq >= 30e9, t: X('Vốn từ 30 tỷ, hiện có {v}', 'Capital of at least 30bn, now {v}', { v: M(b.eq) }) },
      { ok: b.np.length === 2 && b.np.every(x => x > 0), t: ['Có lãi hai năm liền trước', 'Profitable in both of the last two years'] },
      { ok: !!l && after / b.eq >= 0.05, t: X('Lợi nhuận trên vốn từ 5%, hiện là {p}%', 'Return on capital of at least 5%, now {p}%', { p: SY.num(Math.max(0, after) / b.eq * 100) }) },
      { ok: b.acc >= 0, t: ['Không còn lỗ lũy kế', 'No accumulated losses'] }
    ];
  };
  function price(S, b) {
    const L = b.ls, l = b.last, r = S.mk ? Math.log(1 + S.mk.stock) : 0;
    if (S.year > L.y) L.pe = clamp(L.pe * Math.exp(0.6 * r + 0.1 * rn(S)) * 0.8 + 11 * 0.2, 4, 30);
    const cap = Math.max(b.eq * 0.4, (l.profit - (l.fin || 0) - l.tax) * L.pe + Math.max(0, liq(b) - (b.debt || 0)), 1e9);
    L.p = SY.tick(cap / L.n); L.h.push(L.p); b.val = Math.round(L.p * L.n * b.own);
  }
  /* bán ra công chúng một phần cổ phần của mình; tối thiểu 15% theo luật, trò chơi cho chọn 20% hoặc 35%. Phí tư vấn 3% là ước tính */
  SY.ipo = function (S, b, part) {
    if (!b || b.ls || b.off || ![0.2, 0.35].includes(part) || b.own - part * b.own < 0.2 || !SY.ipoChecks(b).every(c => c.ok) || S.q.length) return null;
    const g = SY.G(S); b.ls = { y: S.year, n: Math.round(b.eq / 1e4), pe: 9 + rnd(S) * 5, h: [], code: 'SY' + String.fromCharCode(65 + b.i, 65 + (b.h || 0) % 26) };
    price(S, b);
    const v = Math.round(b.val * part), cost = Math.round(v * 0.03 + v * LAW.stockRate); S.cash += v - cost; S.tot.tax += Math.round(v * LAW.stockRate);
    b.own = Math.round(b.own * (1 - part) * 1000) / 1000; b.val = Math.round(b.ls.p * b.ls.n * b.own); g.ach('lensan'); g.fx({ joy: 14, rep: 8 }); S.d = null;
    const t = X('{n} lên sàn với mã {c}, giá {p} một cổ phiếu. Bạn thu về {v} và còn giữ {o}%.', '{n} goes public as {c} at {p} a share. You take in {v} and still hold {o}%.', { n: SY.bizName(b), c: b.ls.code, p: M(b.ls.p), v: M(v - cost), o: SY.num(b.own * 100) });
    log(S, t, 'work'); return { t };
  };
  /* cổ đông sáng lập: không bán trong năm đầu; mỗi lần 5% công ty, giữ lại ít nhất 20% (thông số trò chơi) */
  SY.stakeOff = (S, b, d) => !b.ls ? ['Chưa niêm yết', 'Not listed'] : d < 0 ? S.year <= b.ls.y ? ['Năm đầu lên sàn chưa được bán', 'No selling in the first year after listing'] : b.own - 0.05 < 0.2 ? ['Giữ lại ít nhất 20%', 'You must keep at least 20%'] : null
    : b.own + 0.05 > 0.8 ? ['Công chúng phải nắm ít nhất 20%', 'The public must hold at least 20%'] : S.cash < b.ls.p * b.ls.n * 0.05 * (1 + SY.EXFEE) ? ['Không đủ tiền mặt', 'Not enough cash'] : null;
  SY.stake = function (S, b, d) {
    if (SY.stakeOff(S, b, d)) return null;
    const v = Math.round(b.ls.p * b.ls.n * 0.05), f = Math.round(v * SY.EXFEE), tax = d < 0 ? Math.round(v * LAW.stockRate) : 0;
    S.cash += d < 0 ? v - f - tax : -v - f; S.tot.tax += tax; b.own = Math.round((b.own + (d < 0 ? -0.05 : 0.05)) * 1000) / 1000; b.val = Math.round(b.ls.p * b.ls.n * b.own);
    return { t: X(d < 0 ? 'Bạn bán 5% công ty, thu {v}. Còn giữ {o}%.' : 'Bạn mua lại 5% công ty, hết {v}. Đang giữ {o}%.', d < 0 ? 'You sell 5% of the company for {v} and keep {o}%.' : 'You buy back 5% of the company for {v} and hold {o}%.', { v: M(v), o: SY.num(b.own * 100) }) };
  };
})(globalThis.SY = globalThis.SY || {});
