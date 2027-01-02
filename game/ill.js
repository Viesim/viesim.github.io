/* Sơ Yếu Lý Lịch: named illnesses, how they are found, where they are treated and who pays. Pure logic.
   S.ill = [{ id, on, st, k, at, tx, y, ok, sp, bad }]
     on: tuổi bắt đầu có bệnh, st: giai đoạn 1 đến 4, k: đã biết bệnh, at: tuổi lúc biết, tx: cách chữa ('' chưa chữa), y: số năm đã chữa, ok: đã ổn (ung thư, trầm cảm), sp: loại ung thư, sum: tiền túi đã trả
   Chi phí ung thư, chạy thận, đặt stent, trị liệu tâm lý theo số liệu đã công bố. Khả năng mắc, tốc độ nặng lên và phần còn lại là ước tính của trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rnd, pick, wpick } = SY, T = 1e6;
  const near = (k, a) => k.reduce((v, [x, y]) => a >= x ? y : v, 0);          // bảng theo tuổi: lấy mốc gần nhất phía dưới
  const old = (S, id) => (S.ill || []).find(x => x.id === id), good = (S, id) => { const x = old(S, id); return !!x && !!x.tx && x.tx !== 'nam'; };
  const bad = (S, id) => { const x = old(S, id); return !!x && !x.ok && !good(S, id); };
  /* inc: khả năng mắc một năm theo tuổi (trước khi nhân nguy cơ); ex: nguy cơ; c: chi phí một năm ở bệnh viện công; cov: phần chi phí nằm trong danh mục bảo hiểm; hz: khả năng tử vong một năm theo giai đoạn khi không chữa; cu: nhân khi chữa; hp: sức khỏe mất theo giai đoạn */
  const D = SY.ILL = {
    ha: { t: ['Tăng huyết áp', 'High blood pressure'], a: 30, inc: [[30, 0.008], [40, 0.018], [50, 0.026], [65, 0.03]], ex: S => (S.fl.smoke ? 1.3 : 1) * (S.fl.drink ? 1.4 : 1) * (S.eff === 2 ? 1.2 : 1) * (S.fl.gym ? 0.65 : 1) * (S.st.hp < SY.expHp(S.age) - 6 ? 1.5 : 1), c: 3.6 * T, cov: 0.85, hz: [0, 0.001, 0.003, 0.006], cu: 0.25, up: 0.06, hp: [3, 5, 7, 9], life: 1, sign: [0.02, 0.08, 0.2, 0.4], ck: 0.95 },
    td: { t: ['Tiểu đường típ 2', 'Type 2 diabetes'], a: 30, inc: [[30, 0.001], [40, 0.003], [50, 0.006], [65, 0.007]], ex: S => (S.fl.drink ? 1.4 : 1) * (S.fl.gym ? 0.55 : 1) * (S.st.hp < SY.expHp(S.age) - 6 ? 1.6 : 1), c: 12 * T, cov: 0.8, hz: [0.001, 0.004, 0.012, 0.04], cu: 0.3, up: 0.09, hp: [3, 5, 9, 14], life: 1, sign: [0.05, 0.15, 0.5, 0.9], ck: 0.92 },
    tim: { t: ['Bệnh mạch vành', 'Coronary heart disease'], a: 35, inc: [[35, 0.0006], [45, 0.002], [55, 0.004], [65, 0.007], [75, 0.009]], ex: S => (S.fl.smoke ? 2.2 : 1) * (bad(S, 'ha') ? 2 : good(S, 'ha') ? 1.2 : 1) * (old(S, 'td') ? 1.5 : 1) * (S.fl.gym ? 0.6 : 1), c: 15 * T, cov: 0.8, hz: [0.01, 0.025, 0.06, 0.13], cu: 0.4, up: 0.16, hp: [4, 8, 13, 18], life: 1, sign: [0.15, 0.4, 0.8, 1], ck: 0.4 },
    phoi: { t: ['Bệnh phổi tắc nghẽn mạn tính', 'Chronic obstructive lung disease'], a: 45, inc: [[45, 0.0006], [60, 0.0016]], ex: S => S.fl.smoke ? 9 : S.fl.smoked ? 3 : 1, c: 14 * T, cov: 0.8, hz: [0.005, 0.015, 0.05, 0.13], cu: 0.55, up: 0.12, hp: [4, 8, 13, 19], life: 1, sign: [0.15, 0.45, 0.8, 1], ck: 0.5 },
    gan: { t: ['Xơ gan', 'Cirrhosis of the liver'], a: 35, inc: [[35, 0.0005], [50, 0.0012]], ex: S => S.fl.drink ? 8 : 0.6, c: 22 * T, cov: 0.75, hz: [0.008, 0.03, 0.09, 0.22], cu: 0.55, up: 0.15, hp: [4, 8, 14, 22], life: 1, sign: [0.1, 0.4, 0.85, 1], ck: 0.6 },
    than: { t: ['Suy thận, phải chạy thận', 'Kidney failure, on dialysis'], a: 18, inc: [[18, 0.0001], [50, 0.0003]], ex: S => { const x = old(S, 'td'); return x && x.st >= 3 ? 90 : bad(S, 'ha') ? 5 : 1; }, c: 156 * T, cov: 0.72, hz: [0.6, 0.7, 0.8, 0.9], cu: 0.13, up: 0.1, hp: [12, 14, 17, 20], life: 1, sign: [1, 1, 1, 1], ck: 1 },
    dotquy: { t: ['Di chứng đột quỵ', 'After a stroke'], a: 25, inc: [[25, 0.0002], [40, 0.001], [50, 0.0025], [60, 0.005], [70, 0.009], [80, 0.014]], ex: S => (S.fl.smoke ? 1.7 : 1) * (S.fl.drink ? 1.3 : 1) * (bad(S, 'ha') ? 2.4 : good(S, 'ha') ? 1.2 : 0.8) * (old(S, 'td') ? 1.4 : 1) * (S.fl.gym ? 0.7 : 1), c: 48 * T, cov: 0.7, hz: [0.004, 0.012, 0.035, 0.07], cu: 0.6, up: 0, hp: [3, 7, 13, 20], life: 1, ev: 'ill_dotquy' },
    k: { t: ['Ung thư', 'Cancer'], a: 20, inc: [[20, 0.0002], [30, 0.0008], [40, 0.002], [50, 0.0045], [60, 0.008], [70, 0.011]], ex: S => (S.fl.smoke ? 2.4 : S.fl.smoked ? 1.4 : 1) * (S.fl.drink ? 1.35 : 1) * (S.fl.gym ? 0.85 : 1), c: 176 * T, cov: 0.37, hz: [0.03, 0.1, 0.3, 0.62], up: 0.5, hp: [4, 8, 16, 26], sign: [0.06, 0.18, 0.6, 1], ck: 0.12 },
    tc: { t: ['Trầm cảm', 'Depression'], a: 13, inc: [[13, 0.002], [18, 0.004], [60, 0.004]], ex: S => S.st.joy < 22 ? 22 : S.st.joy < 35 ? 9 : S.st.joy < 45 ? 2.5 : 0.5, c: 9 * T, cov: 0.35, hz: [0, 0, 0, 0], up: 0.2, hp: [1, 2, 3, 4], sign: [0.3, 0.5, 0.7, 0.9], ck: 0.15 }
  };
  /* ung thư: loại theo tuổi, giới và thói quen. Chi phí một năm theo giai đoạn: bình quân 176 triệu, giai đoạn 1 rẻ hơn khoảng 47 triệu */
  const CAN = SY.CANCER = [
    ['phoi', ['Ung thư phổi', 'Lung cancer'], S => S.fl.smoke ? 9 : 2.5], ['gan', ['Ung thư gan', 'Liver cancer'], S => S.fl.drink ? 7 : 2.5], ['daday', ['Ung thư dạ dày', 'Stomach cancer'], () => 2], ['ruot', ['Ung thư đại trực tràng', 'Colorectal cancer'], () => 2.2],
    ['vu', ['Ung thư vú', 'Breast cancer'], S => S.me.sex === 'F' ? 6 : 0], ['tuyengiap', ['Ung thư tuyến giáp', 'Thyroid cancer'], S => S.me.sex === 'F' ? 2 : 0.6], ['tlt', ['Ung thư tuyến tiền liệt', 'Prostate cancer'], S => S.me.sex === 'M' && S.age > 55 ? 2.5 : 0]
  ];
  const KCOST = [129 * T, 155 * T, 185 * T, 215 * T], KHZ = [0.01, 0.035, 0.13, 0.36];
  SY.illName = x => x.id === 'k' ? (CAN.find(c => c[0] === x.sp) || CAN[0])[1] : D[x.id].t;
  SY.STAGE = x => x.id === 'k' ? X('giai đoạn {n}', 'stage {n}', { n: ['I', 'II', 'III', 'IV'][x.st - 1] }) : [['nhẹ', 'mild'], ['vừa', 'moderate'], ['nặng', 'severe'], ['rất nặng', 'very severe']][x.st - 1];
  /* nơi chữa. k: hệ số chi phí, hi: phần bảo hiểm còn trả ở đó, w: hiệu quả so với bệnh viện công */
  const TX = SY.TX = {
    cong: { t: ['Bệnh viện công', 'Public hospital'], k: 1, hi: 1, w: 1, s: ['Bảo hiểm y tế trả nhiều nhất, chờ lâu', 'Health insurance pays the most; long waits'] },
    tu: { t: ['Bệnh viện tư', 'Private hospital'], k: 1.9, hi: 0.4, w: 0.88, s: ['Nhanh, riêng tư. Bảo hiểm chỉ trả một phần theo giá bệnh viện công (ước tính)', 'Fast and private. Insurance covers only part, at public prices (estimate)'] },
    ngoai: { t: ['Ra nước ngoài chữa', 'Treatment abroad'], k: 9, hi: 0, w: 0.75, s: ['Rất đắt, bảo hiểm trong nước không trả (ước tính)', 'Very expensive, and insurance at home pays nothing (estimate)'] },
    nam: { t: ['Thuốc nam, bài thuốc truyền miệng', 'Herbal cures from a friend of a friend'], k: 0.12, hi: 0, w: 0, s: ['Rẻ. Không có bằng chứng chữa khỏi, và bệnh vẫn nặng lên', 'Cheap. No evidence that it cures, and the illness goes on'] }
  };
  /* ---------- health insurance ---------- */
  /* mức hưởng: 80% phổ biến, 95% người hưởng lương hưu, 100% nhóm ưu tiên. Người không thuộc nhóm nào phải tự mua theo hộ gia đình */
  SY.HIFEE = 113850 * 12;
  SY.hiOf = function (S) {
    const j = S.job, f = S.fl;
    if (S.jail) return { r: 1, t: ['Cơ sở giam giữ lo khám chữa bệnh', 'The prison provides care'] };
    if (S.age < 6) return { r: 1, t: ['Trẻ dưới 6 tuổi', 'Children under 6'] };
    if (S.mil || j && ['army', 'police'].includes(j.k)) return { r: 1, t: ['Lực lượng vũ trang', 'Armed forces'] };
    if (SY.disFree(S)) return { r: 1, t: ['Người khuyết tật hưởng trợ cấp hằng tháng', 'Disabled person on the monthly allowance'] };
    if (S.age >= 75 && !(S.ret && S.ret.pen)) return { r: 1, t: ['Từ 75 tuổi, hưởng trợ cấp hưu trí xã hội', 'From 75, on the social pension'] };
    if (S.ret && S.ret.pen) return { r: 0.95, t: ['Người hưởng lương hưu', 'Pensioners'] };
    if (S.fam.q === 1 && S.age < 18) return { r: 1, t: ['Hộ nghèo, cận nghèo', 'Poor and near-poor households'] };
    if (S.age < 18 || S.edu.uni || S.edu.voc) return { r: 0.8, t: ['Học sinh, sinh viên', 'Pupils and students'] };
    if (j && j.k !== 'gig') return { r: 0.8, t: ['Đóng theo lương', 'Paid through your salary'] };
    if (SY.spFt(S) && S.sp.cl || SY.spCo(S)) return { r: 0.8, t: ['Đóng theo hợp đồng thể thao', 'Paid through your sports contract'] };
    if (S.biz && !S.biz.off) return { r: 0.8, t: ['Chủ cơ sở kinh doanh', 'Business owners'] };
    if (f.bhyt) return { r: 0.8, t: ['Mua theo hộ gia đình', 'Household plan you pay for'] };
    return { r: 0, t: ['Không có bảo hiểm y tế', 'No health insurance'] };
  };
  /* bảo hiểm sức khỏe tư nhân: phí và mức trả là ước tính. Bệnh có trước khi mua thì không được trả */
  SY.PRIV = { fee: a => a < 30 ? 6 * T : a < 45 ? 9 * T : a < 60 ? 16 * T : 28 * T, r: 0.75, max: 500 * T, to: 65 };
  /* chi phí một năm: tổng, bảo hiểm y tế trả, bảo hiểm tư trả, còn lại là tiền túi */
  SY.illCost = function (S, x, tx) {
    const d = D[x.id], z = TX[tx || x.tx]; if (!z) return { all: 0, hi: 0, pv: 0, me: 0, base: 0 };
    let c = x.id === 'k' ? KCOST[x.st - 1] * (x.ok ? 0.05 : x.y >= 2 && x.st <= 2 ? 0.25 : 1) : x.id === 'tim' && x.stent && !x.y ? 100 * T : x.id === 'dotquy' && !x.y ? 75 * T : x.id === 'tc' && x.th ? 24 * T + d.c : d.c * (0.8 + 0.2 * x.st);
    c = Math.round(c * z.k / 1e5) * 1e5;
    const cov = x.id === 'tc' && x.th ? 0.12 : d.cov, hi = Math.round(c * cov * SY.hiOf(S).r * z.hi / 1e5) * 1e5;
    const pv = S.fl.pvhi && S.fl.pvhi < x.on && tx !== 'nam' ? Math.round(Math.min(SY.PRIV.max, (c - hi) * SY.PRIV.r) / 1e5) * 1e5 : 0;
    return { all: c, hi, pv, me: c - hi - pv };
  };

  /* ---------- having an illness ---------- */
  SY.illHas = (S, id) => old(S, id) || null; SY.illBad = bad;
  SY.illAdd = function (S, id, o) {
    S.ill = S.ill || []; const h = old(S, id); if (h) { if (id === 'k' && h.ok) S.ill = S.ill.filter(x => x !== h); else return h; }
    const x = Object.assign({ id, on: S.age, st: 1, k: 0, at: null, tx: '', y: 0, sum: 0 }, o); if (id === 'k' && !x.sp) x.sp = wpick(S, CAN, c => c[2](S))[0];
    if (x.k && x.at === null) x.at = S.age; S.ill.push(x); return x;
  };
  SY.fallIll = (S, id) => SY.illAdd(S, D[id] ? id : 'ha');
  SY.illOpen = S => (S.ill || []).filter(x => x.k && !x.ok);
  SY.illTell = function (S, x) { x.k = 1; x.at = S.age; if (x.id === 'tc') SY.enqueue(S, 'ill_tc', { i: x.id }); else SY.enqueue(S, 'ill_dx', SY.illP(S, x)); };
  SY.illP = (S, x) => ({ i: x.id, n: SY.illName(x), nn: SY.low(SY.illName(x)), g: SY.STAGE(x), hi: SY.hiOf(S).t });
  /* bệnh trừ vào mức sức khỏe hướng tới mỗi năm; bệnh đã chữa thì trừ ít hơn */
  SY.illHp = S => (S.ill || []).reduce((s, x) => s + (x.ok ? 1.5 : D[x.id].hp[x.st - 1] * (x.tx && x.tx !== 'nam' ? 0.45 : 1)), 0);
  SY.illJoy = S => (S.ill || []).reduce((s, x) => s + (x.ok ? 0 : x.id === 'tc' ? (x.tx ? 7 : 15) : x.k ? [1, 2, 5, 9][x.st - 1] * (['ha', 'td'].includes(x.id) ? 0.4 : 1) : 0), 0);

  /* ---------- finding it ---------- */
  /* khám định kỳ thấy bệnh thường gặp; ung thư giai đoạn sớm cần gói tầm soát riêng */
  SY.illCheck = function (S, deep) {
    const l = (S.ill || []).filter(x => !x.k && x.id !== 'dotquy' && chance(S, x.id === 'k' ? (deep ? 0.88 : D.k.ck + 0.1 * x.st) : deep ? 0.95 : D[x.id].ck));
    l.forEach(x => SY.illTell(S, x)); return l;
  };
  SY.illSet = function (S, id, tx, th) {
    const x = old(S, id); if (!x || !x.k || x.ok || !(tx === '' || TX[tx]) || tx === 'nam' && id === 'dotquy' || x.tx === tx && !!th === !!x.th || S.q.length) return null;
    const first = !x.tx; x.tx = tx; x.th = th ? 1 : 0; if (tx && first) x.y = x.y || 0;
    const n = SY.low(SY.illName(x)), t = !tx ? X('Bạn ngừng chữa {n}.', 'You stop treating your {n}.', { n }) : X('Bạn chữa {n} ở nơi mới: {w}. Tiền túi khoảng {v} một năm.', 'You treat your {n} this way: {w}. About {v} a year out of your own pocket.', { n, w: SY.low(TX[tx].t), v: M(SY.illCost(S, x, tx).me) });
    log(S, t, 'hp'); return { t };
  };

  /* ---------- one year ---------- */
  SY.ILLK = 1;                                                  // chỉnh chung khả năng mắc bệnh nặng, để tuổi thọ bình quân không lệch
  SY.illYear = function (S, g) {
    S.ill = S.ill || []; const f = S.fl; if (f.smoke) f.smoked = S.age;
    if (S.age >= 18 && f.bhyt && SY.hiOf(S).t[1] === 'Household plan you pay for') { S.cash -= SY.HIFEE; S.tot.ins += SY.HIFEE; }
    if (f.pvhi) { if (S.age > SY.PRIV.to) { f.pvhi = 0; log(S, ['Công ty bảo hiểm không gia hạn vì bạn đã quá tuổi. Họ gửi kèm một tấm thiệp.', 'The insurer does not renew because of your age. They enclose a card.'], 'hp'); } else S.cash -= SY.PRIV.fee(S.age); }
    /* bệnh mới */
    if (S.age >= 13) for (const id in D) {
      const d = D[id], h = old(S, id); if (S.age < d.a || h && !(id === 'k' && h.ok) || S.ill.length > 4) continue;
      if (!chance(S, Math.min(0.5, near(d.inc, S.age) * d.ex(S) * (id === 'ha' || id === 'tc' ? 1 : SY.ILLK)))) continue;
      if (id === 'dotquy') { if (!S.q.some(q => q.id === d.ev)) SY.enqueue(S, d.ev); continue; }
      SY.illAdd(S, id);
    }
    /* bệnh đang có */
    for (const x of S.ill.slice()) {
      const d = D[x.id], real = x.tx && x.tx !== 'nam', z = TX[x.tx];
      if (x.tx) {
        const c = SY.illCost(S, x); if (c.me && S.age >= 18) { S.cash -= c.me; } else if (c.me) S.cash = Math.max(0, S.cash - c.me);
        x.sum = (x.sum || 0) + c.me; S.fl.med = (S.fl.med || 0) + c.me; S.yr.med = (S.yr.med || 0) + c.me; x.y++;
        if (c.me >= 5 * T) log(S, X('Tiền chữa {n} năm nay {a}: bảo hiểm trả {h}, bạn trả {m}.', 'Treating your {n} costs {a} this year: insurance pays {h}, you pay {m}.', { n: SY.low(SY.illName(x)), a: M(c.all), h: M(c.hi + c.pv), m: M(c.me) }), 'hp', { k: 'ill', c });
        /* hết tiền giữa chừng: phải chọn */
        if (S.age >= 18 && c.me > 2e7 && S.cash + S.inv.dep < 0 && !(S.last.ill_tien > S.age - 3)) SY.enqueue(S, 'ill_tien', Object.assign(SY.illP(S, x), { v: M(c.me) }));
      }
      if (x.ok) { if (x.id === 'k' && chance(S, 0.012)) { x.ok = 0; x.st = 3; x.y = 0; x.tx = ''; SY.illTell(S, x); } continue; }
      if (x.id === 'tc') {
        const p = !x.tx ? S.st.joy > 58 ? 0.25 : 0.05 : x.th ? 0.62 : 0.42;
        if (chance(S, p)) { S.ill = S.ill.filter(q => q !== x); f.tcDone = S.age; if (x.k) log(S, ['Một buổi sáng bạn nhận ra mình đã ngủ trọn đêm và thấy đói. Bác sĩ nói bạn đã qua giai đoạn trầm cảm.', 'One morning you notice you have slept through the night and are hungry. The doctor says the depression has lifted.'], 'hp'); continue; }
      }
      /* nặng lên */
      if (x.st < 4 && chance(S, d.up * (real ? x.id === 'k' ? 0.12 + 0.05 * x.st : 0.3 * z.w : 1))) x.st++;
      if (!x.k && x.id !== 'dotquy' && chance(S, d.sign[x.st - 1])) SY.illTell(S, x);
      /* ung thư: năm năm không tái phát thì coi như khỏi */
      if (x.id === 'k' && real && x.y >= 5 && x.st <= 3) { x.ok = 1; f.kdone = S.age; g.fx({ joy: 14 }); S.d = null; g.ach('khoiung'); log(S, X('Năm năm kể từ ngày chữa {n}, phim chụp sạch. Bác sĩ nói: "Hẹn năm sau", như nói với người khỏe.', 'Five years after treatment for {n}, the scans are clear. The doctor says "see you next year", the way they say it to healthy people.', { n: SY.low(SY.illName(x)) }), 'hp'); }
    }
    if (S.ill.some(x => x.id === 'dotquy' && x.st >= 3) && S.job && !['civil', 'army', 'police'].includes(S.job.k)) { S.job.perf = clamp((S.job.perf === undefined ? 55 : S.job.perf) - 8); }
  };
  /* tử vong vì bệnh, tính riêng với tử vong chung */
  SY.illDeath = function (S) {
    for (const x of S.ill || []) {
      if (x.ok || x.id === 'tc') continue; const d = D[x.id], real = x.tx && x.tx !== 'nam', w = real ? TX[x.tx].w : 1;
      const p = x.id === 'k' ? (real ? KHZ[x.st - 1] * w * (x.y > 2 ? 0.6 : 1) : d.hz[x.st - 1]) : d.hz[x.st - 1] * (real ? d.cu * w : 1);
      if (chance(S, Math.min(0.95, p * (S.age > 75 ? 1.3 : 1)))) { SY.die(S, SY.low(x.id === 'dotquy' ? ['di chứng đột quỵ', 'the after-effects of a stroke'] : x.id === 'than' ? ['suy thận', 'kidney failure'] : SY.illName(x))); return true; }
    }
    return false;
  };
  /* bản lưu cũ chỉ có một cờ "bệnh mạn tính" */
  SY.illMend = function (S) {
    if (!S.ill) S.ill = [];
    if (S.fl.chronic) { if (!old(S, 'ha')) SY.illAdd(S, 'ha', { on: S.fl.chronic, k: 1, at: S.fl.chronic, st: 2, tx: S.fl.treat ? 'cong' : '', y: S.fl.treat ? 1 : 0 }); delete S.fl.chronic; delete S.fl.treat; }
  };

  /* ---------- activities ---------- */
  const add = SY.addAct;
  add({ id: 'benhan', cat: 'hp', a: [18, 110], pan: 'ill', free: 1, if: S => SY.illOpen(S).length > 0, l: ['Bệnh án và cách chữa', 'Medical record and treatment'], s: S => { const l = SY.illOpen(S); return X('{n}. Chọn nơi chữa, xem ai trả tiền', '{n}. Choose where to be treated and see who pays', { n: [0, 1].map(i => l.map(x => SY.illName(x)[i]).join(', ')) }); }, f: () => null });
  add({ id: 'tamsoat', cat: 'hp', a: [25, 85], cost: 4.5 * T, l: ['Tầm soát ung thư', 'Cancer screening'], s: ['Gói 4,5 triệu (ước tính). Tìm ra bệnh khi còn ở giai đoạn sớm', 'A 4.5m package (estimate). Finds disease at an early stage'], f: (S, g) => {
    S.fl.check = S.age; const l = SY.illCheck(S, 1); if (l.length) { g.fx({ joy: -4 }); return X('Bác sĩ dừng lại ở một chỗ trên màn hình hơi lâu, rồi gọi thêm một bác sĩ nữa.', 'The doctor stops at one spot on the screen a little too long, then calls in a colleague.'); }
    g.fx({ joy: 3, hp: 1 }); return ['Mọi thứ bình thường. Bạn ra về nhẹ như vừa trả xong nợ.', 'Everything is normal. You walk out as light as someone who has paid off a loan.']; } });
  add({ id: 'bhyt', cat: 'pap', a: [18, 74], free: 1, if: S => S.fl.bhyt ? !S.jail : SY.hiOf(S).r === 0, l: S => S.fl.bhyt ? ['Ngừng bảo hiểm y tế hộ gia đình', 'Drop household health insurance'] : ['Mua bảo hiểm y tế hộ gia đình', 'Buy household health insurance'], s: () => X('{v} một năm cho người thứ nhất. Trả 80% chi phí trong danh mục', '{v} a year for the first person. Pays 80% of covered costs', { v: M(SY.HIFEE) }), f: (S, g) => {
    S.fl.bhyt = S.fl.bhyt ? 0 : S.age; if (!S.fl.bhyt) return ['Bạn ngừng mua bảo hiểm y tế. Tấm thẻ cũ thành thẻ đánh dấu sách.', 'You drop your health insurance. The old card becomes a bookmark.'];
    g.fx({ joy: 1 }); return ['Bạn mua bảo hiểm y tế theo hộ gia đình ở nhà văn hóa phường. Người bán bảo: "Mong anh chị không phải dùng".', 'You buy household health insurance at the ward hall. The clerk says: "I hope you never need it."']; } });
  add({ id: 'bhtu', cat: 'pap', a: [18, 65], free: 1, l: S => S.fl.pvhi ? ['Ngừng bảo hiểm sức khỏe tư nhân', 'Drop private health cover'] : ['Mua bảo hiểm sức khỏe tư nhân', 'Buy private health cover'], s: S => X('{v} một năm, trả thêm 75% phần còn lại, tối đa 500 triệu. Không trả bệnh có trước (ước tính)', '{v} a year; pays 75% of what is left, up to 500m. Excludes illnesses you already have (estimate)', { v: M(SY.PRIV.fee(S.age)) }), f: S => {
    S.fl.pvhi = S.fl.pvhi ? 0 : S.age; return S.fl.pvhi ? ['Bạn ký hợp đồng dày 64 trang. Trang 41 nói về những thứ không được trả.', 'You sign a 64-page contract. Page 41 lists what it does not cover.'] : ['Bạn hủy hợp đồng bảo hiểm sức khỏe. Người tư vấn nhắn tin hỏi thăm suốt ba tháng.', 'You cancel the policy. The adviser sends kind messages for three months.']; } });
})(globalThis.SY = globalThis.SY || {});
