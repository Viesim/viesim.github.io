/* Sơ Yếu Lý Lịch: how AI changes jobs over the decades. Pure logic.
   S.aik: kỹ năng dùng AI 0..100 | S.rtr = [nghề đã học lại] | S.rts = { o: nghề đang học lại, l: số năm còn lại }
   Nghiên cứu của ILO về Việt Nam (2026) cho biết khoảng 20,8% việc làm chịu tác động của AI tạo sinh, nhiều nhất là nhóm văn phòng, và chủ yếu là đổi cách làm chứ không mất hẳn.
   Bảng theo từng nghề bên dưới, tốc độ thay đổi qua các năm, ảnh hưởng tới lương và việc làm đều là dự báo của trò chơi (ước tính). */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, rnd } = SY, T = 1e6, spare = S => S.cash + S.inv.dep;
  /* [mức chạm tới 0..1, xu hướng -1 (thu hẹp) tới 1 (mở rộng)] */
  const E = {
    software: [0.8, 0.1], ai_data: [0.9, 0.9], data_analyst: [0.8, 0.1], tester: [0.8, -0.6], it_support: [0.7, -0.5], devops_security: [0.6, 0.6], it_project_manager: [0.5, 0.1], ui_ux_designer: [0.7, -0.3], electronics: [0.3, 0.3], semiconductor: [0.4, 0.7], mechanical: [0.3, 0.1], automation: [0.5, 0.8],
    civil_engineer: [0.3, 0.1], architect: [0.5, -0.1], production_supervisor: [0.4, 0], auto_technician: [0.2, 0], factory_worker: [0.3, -0.5], garment_worker: [0.3, -0.5], welder: [0.2, 0.1], electrician: [0.1, 0.6], construction_worker: [0.1, 0.1], general_labourer: [0.1, -0.2], cleaner: [0.1, 0], security_guard: [0.3, -0.3], warehouse_staff: [0.4, -0.5], domestic_worker: [0.05, 0.5],
    accountant: [0.8, -0.6], auditor: [0.7, -0.3], bank_teller: [0.9, -0.9], credit_officer: [0.7, -0.4], financial_analyst: [0.8, -0.1], securities_broker: [0.7, -0.5], insurance_advisor: [0.6, -0.4], marketing: [0.7, -0.2], sales: [0.4, 0], ecommerce: [0.6, 0.1], hr: [0.6, -0.3], logistics: [0.5, -0.1], lawyer: [0.6, -0.1],
    customer_service: [0.95, -0.9], retail_staff: [0.4, -0.4], real_estate_broker: [0.4, -0.1], journalist: [0.8, -0.5], graphic_designer: [0.85, -0.6], content_creator: [0.8, -0.1], translator: [0.95, -0.9], private_teacher: [0.4, 0.2], english_teacher: [0.6, -0.4], researcher: [0.6, 0.4], psychologist: [0.3, 0.6],
    doctor: [0.4, 0.4], dentist: [0.2, 0.3], nurse: [0.2, 0.7], pharmacist: [0.5, -0.1], medical_technician: [0.5, 0], physiotherapist: [0.1, 0.6], veterinarian: [0.2, 0.3], hotel_receptionist: [0.6, -0.4], tour_guide: [0.4, 0], chef: [0.1, 0.2], barista_waiter: [0.2, 0], hairdresser: [0.05, 0.2], delivery_driver: [0.3, -0.2], truck_driver: [0.3, -0.3], flight_attendant: [0.1, 0.1], pilot: [0.3, 0.1], seafarer: [0.2, 0], farmer: [0.1, 0], fisher: [0.1, -0.2], agri_engineer: [0.4, 0.4]
  };
  SY.AIE = E;
  const of = id => E[id] || [0.3, 0], occ = S => SY.D.occ[S.job.o];
  SY.aiLevel = y => 1 - Math.exp(-Math.max(0, y - 2026) / 18);
  const sk = S => S.aik || 0; SY.aiSkill = sk;
  /* tác động một năm: đường lương thực tế và khả năng bị cắt giảm */
  SY.aiRaise = (S, id) => { const [x, t] = of(id), L = SY.aiLevel(S.year); return L * (t * 0.012 + x * (sk(S) - 35) / 100 * 0.016); };
  SY.aiLay = (S, id) => { const [, t] = of(id), L = SY.aiLevel(S.year); return t < 0 ? 1 - t * L * 2.2 * (1 - sk(S) / 130) : 1 - t * L * 0.35; };
  SY.aiWant = (S, id) => { const [, t] = of(id); return Math.exp(t * SY.aiLevel(S.year) * 1.1); };
  SY.aiOdds = (S, id) => { const [x, t] = of(id), L = SY.aiLevel(S.year); return L * (t * 0.1 + x * (sk(S) - 30) / 100 * 0.16); };
  const TR = [[0.45, ['Mở rộng nhanh', 'Growing fast']], [0.15, ['Mở rộng', 'Growing']], [-0.15, ['Ít thay đổi', 'Little change']], [-0.45, ['Thu hẹp dần', 'Slowly shrinking']], [-2, ['Thu hẹp mạnh', 'Shrinking fast']]];
  SY.aiTrend = id => TR.find(x => of(id)[1] >= x[0])[1];

  /* ---------- learning ---------- */
  SY.AIFEE = 3 * T;
  const shut = S => S.jail || S.mil || SY.wayOut(S) ? ['Không làm được lúc này', 'Not possible right now'] : SY.actsLeft(S) <= 0 ? ['Hết lượt trong năm', 'No free time left this year'] : null;
  SY.aiOff = S => S.yr.aih ? ['Đã học năm nay', 'Done this year'] : shut(S) || (sk(S) >= 97 ? ['Bạn đã rất thạo', 'You are already an expert'] : S.age >= 18 && spare(S) < SY.AIFEE ? ['Không đủ tiền', 'Not enough money'] : null);
  SY.aiLearn = function (S) {
    if (S.q.length || SY.aiOff(S)) return null; const g = SY.G(S); S.yr.aih = 1; S.yr.n = (S.yr.n || 0) + 1; S.d = {}; if (S.age >= 18) g.pay(SY.AIFEE);
    S.aik = clamp(sk(S) + (100 - sk(S)) * 0.26 * (0.75 + S.st.iq / 200)); g.fx({ iq: 0.6, perf: 3, joy: 1 });
    const t = pick(S, [['Bạn học cách giao việc cho AI, và quan trọng hơn, cách kiểm tra lại nó.', 'You learn how to give work to an AI and, more importantly, how to check what comes back.'], ['Bạn nhờ AI làm báo cáo trong mười phút, rồi mất hai tiếng tìm ra con số nó bịa.', 'The AI writes the report in ten minutes. You spend two hours finding the number it made up.'], ['Bạn dạy lại cả phòng. Người học nhanh nhất là bác kế toán sắp nghỉ hưu.', 'You teach the whole office. The quickest learner is the accountant about to retire.']]);
    const d = S.d; S.d = null; log(S, t, 'work'); return { t, d };
  };
  /* học lại nghề khác: nhóm nghề cần giấy phép hành nghề thì không học tắt được */
  const LOCK = ['doctor', 'dentist', 'nurse', 'pharmacist', 'medical_technician', 'physiotherapist', 'lawyer', 'auditor', 'pilot', 'flight_attendant', 'seafarer', 'veterinarian', 'private_teacher', 'architect', 'psychologist', 'researcher', 'farmer', 'fisher'];
  const COST = { none: 4 * T, thpt: 8 * T, vocational: 20 * T, college: 30 * T, university: 45 * T }, high = S => SY.hasDeg(S, 'dh') || S.edu.deg.some(d => ['ths', 'ts'].includes(d.lv));
  SY.retrainList = function (S) {
    if (S.age < 18) return []; const ok = { vocational: !!(S.edu.exam && S.edu.exam.pass) || S.edu.deg.length > 0 || S.age > 24, college: S.edu.deg.length > 0, university: high(S) };
    return SY.D.occ.filter(o => !o.off && !LOCK.includes(o.id) && ok[o.ed] && of(o.id)[1] >= 0 && !SY.qualifies(S, o)).map(o => ({ id: o.id, t: [o.vi, o.en], c: COST[o.ed], y: o.ed === 'university' ? 2 : 1, tr: SY.aiTrend(o.id), w: of(o.id)[1] })).sort((a, b) => b.w - a.w);
  };
  SY.retrainOff = (S, id) => { const x = SY.retrainList(S).find(q => q.id === id); return !x ? ['Không học được nghề này', 'Not open to you'] : S.rts ? ['Bạn đang học một nghề rồi', 'You are already retraining'] : S.abroad ? ['Không làm được lúc này', 'Not possible right now'] : shut(S) || (spare(S) < x.c ? ['Không đủ tiền', 'Not enough money'] : null); };
  SY.retrain = function (S, id) {
    if (S.q.length || SY.retrainOff(S, id)) return null; const x = SY.retrainList(S).find(q => q.id === id), g = SY.G(S); S.yr.n = (S.yr.n || 0) + 1; S.d = {}; g.pay(x.c); g.fx({ joy: -2 }); S.rts = { o: id, l: x.y };
    const d = S.d, t = X('Bạn đăng ký học lại nghề: {o}. Lớp buổi tối, {y} năm, hết {v}.', 'You sign up to retrain as: {o}. Evening classes, {y} {w}, {v}.', { o: SY.low(x.t), y: x.y, w: ['năm', x.y > 1 ? 'years' : 'year'], v: M(x.c) }); S.d = null; log(S, t, 'edu'); return { t, d };
  };

  /* ---------- each year ---------- */
  SY.aiYear = function (S, g) {
    if (S.aik) S.aik = clamp(S.aik - 2.5 - SY.aiLevel(S.year));
    if (S.rts && !S.jail && !S.mil && !S.abroad && --S.rts.l <= 0) {
      const id = S.rts.o, o = SY.D.occ.find(x => x.id === id); S.rts = null; (S.rtr = S.rtr || []).push(id); const was = S.job && SY.isCorp(S) ? S.xp[occ(S).id] || 0 : 0; if (was > 5) S.xp[id] = Math.max(S.xp[id] || 0, Math.min(3, Math.floor(was / 5)));
      g.fx({ joy: 7, iq: 1 }); S.d = null; g.ach('hocnghe'); log(S, X('Bạn học xong nghề mới: {o}. Bảng việc làm từ nay có thêm nghề này.', 'You finish retraining as: {o}. The job board now includes this work.', { o: SY.low([o.vi, o.en]) }), 'edu');
    }
    if (!SY.isCorp(S) || S.abroad || S.mil || S.jail || S.q.length > 1 || S.year < 2028) return; const [x, t] = of(occ(S).id), L = SY.aiLevel(S.year);
    if (!S.seen.ai_congcu && x > 0.35 && chance(S, 0.2)) SY.enqueue(S, 'ai_congcu');
    else if (t < -0.25 && S.age - (S.fl.aic || -20) > 9 && chance(S, -t * L * 0.16 * (1 - sk(S) / 150))) { S.fl.aic = S.age; SY.enqueue(S, 'ai_catgiam'); }
  };
  SY.addAct({ id: 'hocai', cat: 'edu', a: [16, 70], pan: 'ai', free: 1, if: S => !S.jail && !S.mil, l: ['AI và nghề của bạn', 'AI and your work'], s: S => X('Kỹ năng AI {n}/100', 'AI skill {n}/100', { n: Math.round(sk(S)) }), f: () => null });
})(globalThis.SY = globalThis.SY || {});
