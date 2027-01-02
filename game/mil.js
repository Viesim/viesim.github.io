/* Sơ Yếu Lý Lịch: two years of military service, lived through. Pure logic.
   S.mil = { y: số năm đã qua, u: đơn vị, s: rèn luyện 0..100, pal: id đồng đội, tr: tay nghề học được } | S.fl.oldj: việc cũ được giữ { j, h: dòng trong quá trình công tác } | S.fl.vcard: thẻ học nghề
   Loại đơn vị chỉ là cách kể chuyện, không mô tả đơn vị có thật. Điểm rèn luyện và các khả năng là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, ri, rn, short } = SY, T = 1e6;
  SY.MILU = {
    bb: { t: ['Bộ binh', 'Infantry'], d: ['Hành quân, bắn súng, chăn gấp vuông nhất', 'Marches, shooting and the squarest blankets'], hp: 3 },
    tt: { t: ['Thông tin', 'Signals'], d: ['Học đường dây, máy vô tuyến', 'Cables and radio sets'], x: 'it_support', iq: 1 },
    xe: { t: ['Lái xe, sửa chữa', 'Driving and repairs'], d: ['Ra quân biết sửa máy', 'You leave knowing engines'], x: 'auto_technician' },
    bep: { t: ['Nuôi quân', 'Kitchen'], d: ['Dậy 3 giờ rưỡi, nấu cho trăm người', 'Up at half past three to cook for a hundred'], x: 'chef', hob: 1 },
    yt: { t: ['Quân y', 'Medics'], d: ['Sơ cứu, băng bó, trực đêm', 'First aid, bandages and night duty'], iq: 1, hp: 1 }
  };
  SY.milOn = S => !!S.mil && S.mil.u !== undefined;
  const left = S => 2 - (S.yr.ml || 0); SY.milLeft = left;
  SY.milActs = function (S) {
    if (!S.mil) return []; const g = SY.G(S), m = S.mil, k = i => S.yr['ml_' + i] ? ['Đã làm năm nay', 'Done this year'] : left(S) <= 0 ? ['Hết giờ nghỉ trong năm', 'No free hours left this year'] : null, U = SY.MILU[m.u] || SY.MILU.bb, p = g.partner;
    return [
      { id: 'tap', l: ['Tập thêm giờ', 'Train in your free hour'], s: ['Khỏe hơn, điểm rèn luyện cao hơn', 'Fitter, with a better record'], off: k('tap') },
      { id: 'thu', l: p ? X('Viết thư cho {n} và gia đình', 'Write to {n} and your family', { n: short(p.n) }) : ['Viết thư về nhà', 'Write home'], s: ['Người ở nhà không thấy bạn xa', 'You feel less far away to them'], off: k('thu') },
      U.x && { id: 'nghe', l: ['Học nghề trong đơn vị', 'Learn the trade of the unit'], s: X('{o}: tính như có kinh nghiệm khi ra quân', '{o}: counts as experience once you are out', { o: on(U.x) }), off: k('nghe') },
      { id: 'dong', l: ['Kèm đồng đội yếu hơn', 'Help a weaker comrade'], s: ['Có thể thành bạn cả đời', 'May become a friend for life'], off: k('dong') },
      { id: 'dan', l: ['Đi làm dân vận', 'Volunteer in the village'], s: ['Sửa đường, dạy chữ, gặt lúa', 'Mend roads, teach letters, bring in rice'], off: k('dan') },
      { id: 'phep', l: ['Về phép 10 ngày', 'Go home on ten days\' leave'], s: ['Từ tháng thứ 13', 'From the thirteenth month'], off: m.y < 1 ? ['Từ tháng thứ 13 mới được nghỉ phép', 'Leave starts from the thirteenth month'] : k('phep') }
    ].filter(Boolean);
  };
  const on = id => { const o = SY.D.occ.find(o => o.id === id); return [o.vi, o.en]; };
  SY.milPal = function (S, c) { const m = S.mil, r = m.pal && S.rel.find(x => x.id === m.pal && x.alive); if (r) { r.c = clamp(r.c + c); return r; } const sex = S.me.sex, n = SY.G(S).newRel('friend', { n: SY.fullname(S, sex), sex, age: clamp(S.age + ri(S, -2, 2), 18, 27), c: 52 + c, sol: 1 }); m.pal = n.id; return n; };
  SY.doMil = function (S, id) {
    const a = SY.milActs(S).find(x => x.id === id), g = SY.G(S), m = S.mil; if (!a || a.off || S.q.length) return null; S.yr['ml_' + id] = 1; S.yr.ml = (S.yr.ml || 0) + 1; m.s = m.s === undefined ? 50 : m.s; S.d = {}; let t;
    if (id === 'tap') { m.s = clamp(m.s + 10); g.fx({ hp: 4, joy: -1 }); t = ['Xà đơn, mười cái, rồi mười một. Tiểu đội trưởng giả vờ không đếm.', 'Ten pull-ups, then eleven. The squad leader pretends not to count.']; }
    else if (id === 'thu') { for (const r of S.rel) if (r.alive && ['mother', 'father', 'spouse', 'partner', 'child', 'sib'].includes(r.role)) r.c = clamp(r.c + (['spouse', 'partner'].includes(r.role) ? 13 : 6)); g.fx({ joy: 4 }); m.wr = (m.wr || 0) + 1; t = ['Bạn viết rằng mình ăn được, ngủ được. Mẹ đọc ra hết những điều bạn không viết.', 'You write that you eat well and sleep well. Your mother reads everything you left out.']; }
    else if (id === 'nghe') { const x = SY.MILU[m.u]; m.tr = (m.tr || 0) + 1; S.xp[x.x] = (S.xp[x.x] || 0) + 1; if (x.hob && !SY.hobOf(S, 'bep')) { (S.hob = S.hob || {}).bep = { sk: 18, a: S.age, l: S.age, n: 1, win: 0 }; } else if (x.hob) SY.hobOf(S, 'bep').sk = clamp(SY.hobOf(S, 'bep').sk + 8); g.fx({ iq: 1 }); t = X('Bạn học {o} với một người thầy nói rất ít và chỉ đúng chỗ.', 'You learn the work of a {o} from a teacher who says little and points at the right thing.', { o: SY.low(on(x.x)) }); }
    else if (id === 'dong') { const r = SY.milPal(S, 12); m.s = clamp(m.s + 4); g.fx({ joy: 3, rep: 1 }); t = X('Bạn giúp {n} gấp chăn mỗi sáng. Tới tháng thứ ba, {n} gấp đẹp hơn bạn.', 'You help {n} fold blankets every morning. By the third month {n} does it better than you.', { n: short(r.n) }); }
    else if (id === 'dan') { m.s = clamp(m.s + 7); g.fx({ rep: 3, joy: 3 }); t = ['Cả trung đội lợp lại mái trường cho bản. Bọn trẻ vẽ bạn cao gấp đôi cái nhà.', 'The platoon puts a new roof on the village school. The children draw you twice as tall as the building.']; }
    else { for (const r of S.rel) if (r.alive && r.role !== 'ex') r.c = clamp(r.c + 8); g.fx({ joy: 9 }); t = ['Mười ngày phép. Ngày đầu bạn dậy lúc 5 giờ và gấp luôn cái chăn của bố.', 'Ten days at home. On the first you wake at five and fold your father\'s blanket too.']; if (!g.father) t = ['Mười ngày phép. Ngày đầu bạn dậy lúc 5 giờ và gấp hết chăn trong nhà.', 'Ten days at home. On the first you wake at five and fold every blanket in the house.']; }
    const d = S.d; S.d = null; log(S, t, 'gov'); return { t, d };
  };
  /* lúc nhập ngũ: giữ lại việc cũ để có thể quay về */
  SY.milHold = S => { const j = S.job; S.fl.oldj = null; if (j && (SY.isCorp(S) || j.k === 'civil' || j.k === 'unit')) { let h = S.hist.length - 1; while (h >= 0 && !(S.hist[h].z === null && S.hist[h].k === j.k)) h--; S.fl.oldj = { j: JSON.parse(JSON.stringify(j)), h }; } };
  /* lúc xuất ngũ */
  SY.milEnd = function (S, m) {
    const g = SY.G(S), s = m.s === undefined ? 50 : m.s; S.fl.vcard = S.age; if (s >= 76) { S.fl.gioi = 1; g.fx({ rep: 4, joy: 3 }); S.d = null; log(S, ['Bạn được tặng giấy khen vì hoàn thành tốt nhiệm vụ trong quân ngũ.', 'You are commended for your record of service.'], 'gov'); }
    SY.albAdd(S, 'linh'); if (!S.fl.reserve && !S.edu.uni) SY.enqueue(S, 'mil_ve', {}); else S.fl.oldj = null;
  };
  /* về chỗ làm cũ: luật buộc nơi cũ nhận lại, trả lương tương xứng */
  SY.milBack = function (S) {
    const o = S.fl.oldj; if (!o || S.job || !SY.canWork(S)) return ['Chỗ làm cũ chờ bạn, nhưng lúc này bạn chưa đi làm được.', 'The old job is waiting, but you cannot start work just now.']; S.fl.oldj = null; S.job = o.j; if (S.hist[o.h]) S.hist[o.h].z = null;
    return X('Bạn quay lại {e}. Bàn cũ vẫn ở đó, chỉ có cái ghế là bị ai đó đổi.', 'You return to {e}. The old desk is still there. Only the chair has been swapped.', { e: SY.jobPlace(o.j) });
  };
  SY.addAct({ id: 'quanngu', cat: 'soc', a: [18, 30], pan: 'mil', free: 1, if: S => !!S.mil, l: ['Đời lính', 'Life in the army'], s: S => X('{u}, còn {n} lượt năm nay', '{u}, {n} left this year', { u: (SY.MILU[S.mil.u] || { t: ['Chưa phân đơn vị', 'No unit yet'] }).t, n: left(S) }), f: () => null });
})(globalThis.SY = globalThis.SY || {});
