/* Sơ Yếu Lý Lịch: home life. Raising children, a marriage after the wedding, brothers and sisters. Pure logic.
   child.up = { st: cách dạy 0 thoải mái, 1 vừa phải, 2 nghiêm khắc | sc: trường 0 công lập, 1 tư thục, 2 quốc tế | ph: điện thoại 0 cấm, 1 có giờ, 2 tự do | tu: học thêm 0, 1, 2 | j: con vui tới đâu | r: kết quả lúc 18 tuổi }; child.iq là học lực của con
   spouse.mr = { mn: ai giữ tiền | hw: ai làm việc nhà | il: tình cảm với nhà bên kia | tr: lòng tin | sep: tuổi lúc ra ở riêng | af: bạn đang giấu một chuyện }
   sib.lo: số tiền họ còn nợ bạn; sib.bo: số tiền bạn còn nợ họ. S.pcare: cách chăm bố mẹ già
   Mọi hệ số là thông số trò chơi; học phí, tiền giúp việc là ước tính. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, rn, ri, short } = SY, T = 1e6;
  const busy = S => S.jail || S.mil || SY.wanted(S) || SY.wayOut(S) || S.abroad && !S.abroad.fam ? ['Không làm được lúc này', 'Not possible right now'] : null;
  SY.homeOff = busy; const spare = S => S.cash + S.inv.dep;

  /* ---------- children ---------- */
  SY.UPST = [['Thoải mái', 'Relaxed'], ['Vừa phải', 'Balanced'], ['Nghiêm khắc', 'Strict']];
  SY.UPSC = [{ t: ['Công lập', 'Public'], v: 0 }, { t: ['Tư thục', 'Private'], v: 60 * T }, { t: ['Quốc tế', 'International'], v: 450 * T }];
  SY.UPPH = [['Cấm', 'Banned'], ['Có giờ', 'Set hours'], ['Tự do', 'Free']];
  SY.UPTU = [{ t: ['Không', 'None'], v: 0 }, { t: ['Vài buổi', 'A few'], v: 10 * T }, { t: ['Kín tuần', 'Every day'], v: 30 * T }];
  const LIKE = SY.KIDLIKE = [['vẽ', 'drawing'], ['đá bóng', 'football'], ['lắp ráp đồ điện', 'building gadgets'], ['nấu ăn', 'cooking'], ['âm nhạc', 'music'], ['động vật', 'animals'], ['lập trình trò chơi', 'coding games'], ['kể chuyện', 'telling stories']];
  SY.kidLike = r => LIKE[(r.id * 5 + r.n.length) % LIKE.length];
  SY.kidUp = r => r.up || (r.up = { st: 1, sc: 0, ph: 1, tu: 0, j: 62 });
  const at = r => r.up || { st: 1, sc: 0, ph: 1, tu: 0, j: 62 };
  /* con đang ở với bạn, còn đi học phổ thông */
  SY.kidHere = (S, r) => r.alive && r.role === 'child' && r.age < 18 && !SY.supKid(S, r);
  SY.kidFee = (S, r) => { if (r.age < 6 || !SY.kidHere(S, r) || r.indep) return 0; const u = at(r); return SY.UPSC[u.sc].v + SY.UPTU[u.tu].v; };
  SY.kidFees = S => S.rel.reduce((s, r) => s + (r.role === 'child' && r.up ? SY.kidFee(S, r) : 0), 0);
  SY.kidSetOff = function (S, r, k, v) {
    if (busy(S)) return busy(S); if (S.abroad) return ['Không làm được lúc này', 'Not possible right now']; if (r.age < (k === 'st' ? 3 : 6)) return X('Từ {n} tuổi', 'From age {n}', { n: k === 'st' ? 3 : 6 });
    if (k === 'sc') { if (S.yr['ks' + r.id]) return ['Mỗi năm đổi trường một lần', 'One change of school a year']; if (v === 2 && !SY.prov(S).city) return ['Tỉnh bạn sống không có trong trò chơi', 'Not available in your province in this game']; if (SY.UPSC[v].v > S.cash + S.inv.dep) return ['Chưa đủ tiền cho một năm', 'Not enough for one year']; }
    if (k === 'tu' && SY.UPTU[v].v > S.cash + S.inv.dep) return ['Chưa đủ tiền cho một năm', 'Not enough for one year'];
    return null;
  };
  SY.kidSet = function (S, r, k, v) {
    if (!r || !SY.kidHere(S, r) || !['st', 'sc', 'ph', 'tu'].includes(k) || !(v >= 0 && v <= 2)) return null; const u = SY.kidUp(r); if (u[k] === v || SY.kidSetOff(S, r, k, v)) return null;
    u[k] = v; if (k !== 'sc') return { ok: 1 }; S.yr['ks' + r.id] = 1; u.j = clamp(u.j - 5);
    const t = X('{n} chuyển sang trường {s}. Tuần đầu con ăn trưa một mình, tuần sau đã có biệt danh.', '{n} moves to a {s} school. The first week it is lunch alone, the next there is already a nickname.', { n: short(r.n), s: SY.low(SY.UPSC[v].t) }); log(S, t, 'love'); return { t };
  };
  /* mỗi năm: học lực và niềm vui của con đi theo cách nuôi. Cách mặc định gần như không đổi gì */
  function kidYear(S, g, r) {
    const u = r.up, here = SY.kidHere(S, r) && !busy(S);
    if (r.age < 18) {
      if (!here) { if (u) u.j = clamp(u.j - 3); return; } if (!u) { if (r.age < 6) return; }
      const w = SY.kidUp(r);
      if (r.age >= 6) { const d = [0, 0.6, 0.9][w.sc] + [0, 0.9, 1.3][w.tu] + [-0.4, 0, 0.5][w.st] + [0.2, 0, -0.7][w.ph] + clamp((w.j - 60) / 40, -0.8, 0.5); r.iq = clamp((r.iq || 50) + (d > 0 ? d * Math.min(1, (100 - (r.iq || 50)) / 45) : d), 8, 99); }
      const want = 60 + ((r.id * 7 + r.n.length * 5) % 19 - 9) + [6, 2, -10][w.st] + [-6, 0, 3][w.ph] + [1, 0, -9][w.tu] + (r.c - 65) * 0.3; w.j = clamp(w.j + (want - w.j) * 0.25 + rn(S) * 5);
      g.bond(r, [0.4, 0, -1.2][w.st] + (w.j < 35 ? -1.5 : 0));
      if (S.cash + S.inv.dep < 0 && (w.sc || w.tu)) { w.sc = w.tu = 0; log(S, X('Hết tiền đóng học, {n} về trường công lập và thôi học thêm. Con bảo không sao, hai lần.', 'The money for fees runs out. {n} goes back to a public school and drops the extra classes, and says it is fine, twice.', { n: short(r.n) }), 'love'); }
      if (r.age === 15) { if (r.iq > 80 && chance(S, clamp((r.iq - 74) / 26, 0, 0.8))) { r.gif = 1; r.iq = clamp(r.iq + 1.5); log(S, X('{n} đỗ lớp 10 chuyên.', '{n} gets into a gifted high school.', { n: short(r.n) }), 'love'); } else if (!w.sc && !chance(S, clamp(0.55 + (r.iq - 35) / 45, 0.1, 0.98)) && !S.q.length) SY.enqueue(S, 'kd_lop10', { id: r.id, n: short(r.n) }); }
      return;
    }
    if (u && !u.r && r.age === 18) { u.r = u.j >= 68 ? 'vui' : u.j < 48 ? 'dau' : 'on'; if (u.r === 'vui') g.ach('convui'); if (u.r !== 'on') log(S, u.r === 'vui' ? X('{n} đủ 18 tuổi. Trong bài văn cuối cùng, con viết về nhà mình, ba trang.', '{n} turns 18. The last school essay is about home, and runs to three pages.', { n: short(r.n) }) : X('{n} đủ 18 tuổi, xếp vali nhanh hơn bạn tưởng.', '{n} turns 18 and packs a suitcase faster than you expected.', { n: short(r.n) }), 'love'); }
    if (u && u.r === 'vui') g.bond(r, 0.7); if (u && u.r === 'dau') g.bond(r, -0.8);
    if (r.age === 22 && !r.gross && r.o !== undefined) { const o = SY.D.occ[r.o], p = o.pay.junior || o.pay.fresher || [8 * T, 12 * T]; r.gross = Math.round((p[0] + (p[1] - p[0]) * clamp((r.iq || 50) / 100, 0.1, 0.95)) / 1e5) * 1e5; }
  }
  /* con lớn đỡ đần khi bạn già: tùy độ thân và lương của con */
  SY.kidHelp = S => S.age < 60 || S.abroad || S.jail ? 0 : S.rel.reduce((s, r) => s + (r.alive && r.role === 'child' && r.age >= 25 && r.c >= 62 ? Math.round((r.c - 50) / 50 * (r.gross ? Math.min(2 * T, r.gross * 0.05) : 0.6 * T) * 12 / 1e5) * 1e5 : 0), 0);

  /* ---------- marriage ---------- */
  SY.MRMN = [['Quỹ chung', 'Shared pot'], ['Bạn giữ', 'You keep it'], ['Người ấy giữ', 'They keep it'], ['Tiền ai nấy giữ', 'Separate']];
  SY.MRHW = [['Chia đều', 'Shared'], ['Người ấy làm gần hết', 'Mostly them'], ['Bạn làm gần hết', 'Mostly you'], ['Thuê người giúp', 'Hire help']];
  const HELP = SY.HELPER = 4 * T;
  SY.mrOf = r => r.mr || (r.mr = { mn: 0, hw: 0, il: 55, tr: 72 });
  SY.sepd = S => { const s = SY.G(S).spouse; return !!(s && s.mr && s.mr.sep); };
  SY.mateCost = S => { const s = SY.G(S).spouse; return s && s.mr ? (s.mr.hw === 3 ? HELP * 12 : 0) + (s.mr.sep ? Math.round(SY.prov(S).rent1 * 12) : 0) : 0; };
  SY.mateSet = function (S, k, v) { const s = SY.G(S).spouse; if (!s || busy(S) || !['mn', 'hw'].includes(k) || !(v >= 0 && v <= 3)) return null; const m = SY.mrOf(s); if (m[k] === v || k === 'hw' && v === 3 && S.cash + S.inv.dep < HELP * 12) return null; m[k] = v; return { ok: 1 }; };
  SY.mateActs = function (S) {
    const s = SY.G(S).spouse; if (!s) return []; const m = SY.mrOf(s), y = S.yr, no = busy(S), once = k => no || (y['mt_' + k] ? ['Mỗi năm một lần', 'Once a year'] : null), need = v => S.cash + S.inv.dep < v ? X('Cần {v}', 'Needs {v}', { v: M(v) }) : null;
    return [
      { id: 'noi', l: ['Tắt tivi, nói chuyện thật', 'Switch off the TV and really talk'], s: ['Lòng tin tăng. Càng để lâu càng khó mở lời', 'Trust grows. The longer you wait, the harder it is to start'], off: once('noi') },
      { id: 'noingoai', l: X('Về thăm bố mẹ {n}', 'Visit {n}\'s parents', { n: short(s.n) }), s: ['Tình cảm với nhà bên kia tăng', 'Your in-laws warm to you'], cost: 3 * T, off: once('noingoai') || need(3 * T) },
      { id: 'tuvan', l: ['Gặp chuyên gia tư vấn hôn nhân', 'See a marriage counsellor'], s: ['Hiệu quả nhất khi hai người còn muốn nghe. Giá là ước tính', 'Works best while both still want to listen. The price is an estimate'], cost: 6 * T, off: once('tuvan') || need(6 * T) },
      m.af && { id: 'dut', l: ['Chấm dứt chuyện đang giấu', 'End what you are hiding'], s: ['Dừng lại thì vẫn còn phải sống với nó', 'Stopping still leaves you to live with it'], off: no },
      m.af && { id: 'thu', l: ['Thú nhận', 'Confess'], s: ['Đau ngay bây giờ, nhưng là từ miệng bạn', 'It hurts now, but it comes from you'], off: no },
      { id: 'rieng', l: m.sep ? ['Dọn về với nhau', 'Move back in together'] : ['Sống riêng một thời gian', 'Live apart for a while'], s: m.sep ? ['Cần còn thân ít nhất 35', 'Needs a closeness of at least 35'] : ['Vẫn là vợ chồng. Bớt cãi nhau, tốn thêm một chỗ thuê', 'Still married. Fewer fights, one more rent to pay'], off: once('rieng') || (m.sep && s.c < 35 ? ['Người ấy chưa sẵn lòng', 'They are not ready'] : null) }
    ].filter(Boolean);
  };
  SY.doMate = function (S, id) {
    const a = SY.mateActs(S).find(x => x.id === id), g = SY.G(S), s = g.spouse; if (!a || a.off || S.q.length) return null; const m = SY.mrOf(s), n = short(s.n); S.yr['mt_' + id] = 1; S.d = {}; if (a.cost) g.pay(a.cost); let t;
    if (id === 'noi') { m.tr = clamp(m.tr + 7); g.bond(s, 5).fx({ joy: 2 }); t = pick(S, [X('Hai người nói tới nửa đêm. Phần lớn là chuyện cái bồn rửa bát, và hóa ra không phải chuyện cái bồn rửa bát.', 'You talk until midnight, mostly about the sink, and it turns out not to be about the sink.'), X('{n} kể một chuyện bạn chưa từng nghe, sau ngần ấy năm.', '{n} tells you something you had never heard, after all these years.', { n })]); }
    else if (id === 'noingoai') { m.il = clamp(m.il + 11); g.bond(s, 4); t = X('Bố mẹ {n} gói cho hai người đủ thức ăn để mở quán. Trên đường về, {n} nắm tay bạn.', '{n}\'s parents pack you enough food to open a restaurant. On the way home {n} holds your hand.', { n }); }
    else if (id === 'tuvan') { if (chance(S, clamp(0.35 + s.c / 130, 0.35, 0.9))) { m.tr = clamp(m.tr + 14); g.bond(s, 12).fx({ joy: 3 }); t = ['Chuyên gia bảo mỗi người nhắc lại điều người kia vừa nói. Lần đầu tiên cả hai cùng trả lời đúng câu hỏi.', 'The counsellor has each of you repeat what the other just said. For the first time you both answer the actual question.']; } else { g.fx({ joy: -2 }); t = X('{n} nhìn đồng hồ suốt buổi. Hai người ra về bằng hai xe.', '{n} watches the clock all session. You go home on two separate bikes.', { n }); } }
    else if (id === 'dut') { delete m.af; g.fx({ joy: -5 }); t = ['Bạn xóa một số điện thoại. Không ai biết, trừ người phải nhớ nó.', 'You delete a number. Nobody knows, except the one who has to remember it.']; }
    else if (id === 'thu') { delete m.af; m.tr = clamp(m.tr - 40); g.bond(s, -24).fx({ joy: -8 }); t = X('Bạn nói ra. {n} nghe hết, đứng dậy rửa cái cốc đã sạch, rất lâu.', 'You say it. {n} hears you out, then stands and washes a clean cup for a very long time.', { n }); }
    else if (m.sep) { delete m.sep; g.bond(s, 6).fx({ joy: 5 }); t = X('{n} mở cửa. Bàn chải của bạn vẫn ở chỗ cũ.', '{n} opens the door. Your toothbrush is where you left it.', { n }); }
    else { m.sep = S.age; g.fx({ joy: -6 }); t = X('Bạn thuê một căn phòng cách nhà bốn cây số. Tối đầu tiên, bạn vẫn nấu cơm cho hai người.', 'You rent a room four kilometres away. On the first night you still cook rice for two.', { n }); }
    const d = S.d; S.d = null; log(S, t, 'love'); return { t, d };
  };
  function mateYear(S, g) {
    const s = g.spouse; if (!s || !s.mr) return; const m = s.mr;
    if (m.hw === 3 && S.cash + S.inv.dep < 0) m.hw = 0;
    m.tr = clamp(m.tr + (m.tr < 72 ? 2 : 0) - (m.af ? 4 : 0) - (m.mn === 3 ? 1 : 0)); m.il = clamp(m.il + (55 - m.il) * 0.12 + rn(S) * 2);
    let d = [0, -0.4, 0.3, 0][m.mn] + [0, -2, 1.2, 1][m.hw] + (m.tr < 40 ? -2.2 : 0) + (m.il < 32 ? -1 : m.il > 72 ? 0.7 : 0); if (m.sep) d = s.c < 45 ? 2.4 : -1.2;
    g.bond(s, d); g.fx({ joy: (m.hw === 2 ? -1.5 : m.hw === 3 ? 0.6 : 0) + (m.sep ? -2 : 0) + (m.af ? -1 : 0) }); S.d = null;
    if (m.af && !busy(S) && !S.q.length && chance(S, 0.38)) SY.enqueue(S, 'mt_lo', { id: s.id, n: short(s.n) });
    else if (m.sep && S.age - m.sep >= 3 && s.c < 35 && !S.q.length) SY.enqueue(S, 'm_lydi');
  }

  /* ---------- brothers and sisters ---------- */
  SY.sibs = S => S.rel.filter(r => r.alive && r.role === 'sib');
  SY.sibAmt = S => clamp(Math.round((S.cash + S.inv.dep) * 0.2 / 10e6) * 10e6, 10 * T, 300 * T);
  const sibCan = r => clamp(Math.round((r.gross || 0) * 5 / 10e6) * 10e6, 0, 200 * T);
  SY.sibActs = function (S, r) {
    if (S.age < 18 || r.age < 20 || r.role !== 'sib') return []; const y = S.yr, no = busy(S), k = i => no || (y['r' + r.id + i] ? ['Mỗi năm một lần', 'Once a year'] : null), v = SY.sibAmt(S), b = sibCan(r);
    return [
      !r.lo && { id: 'slend', l: X('Cho vay {v}', 'Lend {v}', { v: M(v) }), s: ['Không giấy tờ thì có khi phải chờ lâu', 'With nothing in writing you may wait a long time'], off: k('slend') || (S.cash + S.inv.dep < v ? ['Không đủ tiền', 'Not enough money'] : null) },
      r.lo && { id: 'sask', l: X('Nhắc khoản nợ {v}', 'Bring up the {v} they owe', { v: M(r.lo) }), s: ['Dễ mất vui', 'It may sour things'], off: k('sask') },
      r.lo && { id: 'sgive', l: ['Cho luôn khoản nợ', 'Let the debt go'], s: ['Tiền mất, tình còn', 'The money goes, the bond stays'], off: k('sgive') },
      !r.bo && b >= 10 * T && { id: 'sborrow', l: X('Hỏi vay {v}', 'Ask to borrow {v}', { v: M(b) }), s: ['Không lãi, nhưng có người nhớ', 'No interest, but someone will remember'], off: k('sborrow') },
      r.bo && { id: 'spay', l: X('Trả nợ {v}', 'Repay {v}', { v: M(r.bo) }), s: ['Trả đúng hẹn thì lần sau dễ nói', 'Pay on time and the next talk is easier'], off: S.cash + S.inv.dep < r.bo ? ['Không đủ tiền', 'Not enough money'] : null }
    ].filter(Boolean);
  };
  SY.doSib = function (S, r, id) {
    const a = r && SY.sibActs(S, r).find(x => x.id === id), g = SY.G(S), n = r && short(r.n); if (!a || a.off || S.q.length) return null; S.yr['r' + r.id + id] = 1; S.d = {}; let t;
    if (id === 'slend') { const v = SY.sibAmt(S); g.pay(v); r.lo = v; r.loy = S.age; g.bond(r, 9); t = X('Bạn chuyển cho {n} {v}. {n} nhắn "sang năm trả", kèm một trái tim.', 'You send {n} {v}. {n} replies "I will pay you back next year", with a heart.', { n, v: M(v) }); }
    else if (id === 'sask') { if (chance(S, clamp(0.3 + r.c / 200 + (r.gross ? 0.15 : 0), 0.2, 0.85))) { const v = r.lo; S.cash += v; r.lo = 0; g.bond(r, -3); t = X('{n} chuyển trả đủ {v}, nội dung: "Em cảm ơn".', '{n} sends back the full {v}, with the note "Thank you".', { n, v: M(v) }); } else { g.bond(r, -9).fx({ joy: -3 }); t = X('{n} bảo tháng này kẹt. Trên mạng, {n} vừa đăng ảnh ở resort.', '{n} is short this month. Online, {n} has just posted from a resort.', { n }); } }
    else if (id === 'sgive') { r.lo = 0; g.bond(r, 14).fx({ joy: 3 }); t = X('Bạn bảo {n} thôi khỏi trả. {n} im lặng, rồi hôm sau mang sang một nồi cá kho.', 'You tell {n} to forget it. {n} says nothing, and next day brings over a pot of braised fish.', { n }); }
    else if (id === 'sborrow') { const v = sibCan(r); if (chance(S, clamp((r.c - 25) / 70, 0.05, 0.92))) { S.cash += v; r.bo = v; r.boy = S.age; g.bond(r, -2); t = X('{n} cho bạn vay {v}, không hỏi để làm gì. Câu "không hỏi" được nói hai lần.', '{n} lends you {v} and does not ask what for. The not asking is mentioned twice.', { n, v: M(v) }); } else { g.bond(r, -4).fx({ joy: -3 }); t = X('{n} nói tiền đang gửi có kỳ hạn. Cả hai cùng biết là không.', '{n} says the money is locked in a deposit. You both know it is not.', { n }); } }
    else { const v = r.bo; g.pay(v); r.bo = 0; g.bond(r, 10).fx({ joy: 2 }); t = X('Bạn trả {n} đủ {v}. {n} bảo "vội gì", rồi đếm lại số không.', 'You repay {n} the full {v}. {n} says "no hurry", then checks the zeros.', { n, v: M(v) }); }
    const d = S.d; S.d = null; log(S, t, 'love'); return { t, d };
  };
  function sibYear(S, g) {
    for (const r of SY.sibs(S)) {
      if (r.age >= 22 && !r.job) { const j = SY.rollJob(S, r.age, chance(S, clamp(0.3 + (S.fam.q - 2) * 0.1, 0.2, 0.75)) ? 2 : 1); r.job = j.t; r.gross = j.g; if (S.age >= 12 && r.age < 27) log(S, X('{n} đi làm {j}.', '{n} starts work as a {j}.', { n: short(r.n), j: j.t }), 'love'); }
      if (r.gross && r.age >= 60 && !r.ret) { r.ret = 1; r.gross = Math.round(r.gross * 0.5); r.job = ['nghỉ hưu', 'retired']; }
      if (r.lo && S.age > r.loy && chance(S, 0.16 + r.c / 500)) { S.cash += r.lo; log(S, X('{n} trả bạn {v}, đúng như đã hứa, hơi muộn một chút.', '{n} pays back {v} as promised, a little late.', { n: short(r.n), v: M(r.lo) }), 'money'); r.lo = 0; g.bond(r, 5); }
      if (r.bo && S.age - r.boy >= 2) g.bond(r, -4);
    }
  }

  /* ---------- looking after ageing parents ---------- */
  const old = S => S.rel.filter(r => r.alive && (r.role === 'father' || r.role === 'mother') && r.age >= 68);
  SY.PCARE = { me: ['Đón bố mẹ về ở cùng', 'Have them live with you'], ca: ['Anh chị em chia ca', 'Take turns with your siblings'], thue: ['Thuê người chăm', 'Hire a carer'] };
  const CARER = SY.CARER = 9 * T, share = S => 1 + SY.sibs(S).filter(r => r.age >= 24 && r.c >= 50).length;
  SY.careOld = old;
  SY.careOff = (S, k) => busy(S) || (S.abroad ? ['Không làm được lúc này', 'Not possible right now'] : null) || (S.age < 22 ? X('Từ {n} tuổi', 'From age {n}', { n: 22 }) : null) || (!old(S).length ? ['Khi bố hoặc mẹ từ 68 tuổi', 'Once a parent is 68 or older'] : null) || (k === 'ca' && share(S) < 2 ? ['Cần một anh chị em từ 24 tuổi và còn thân từ 50', 'Needs a sibling of 24 or over with closeness of 50'] : null);
  SY.careSet = function (S, k) {
    if (k ? SY.careOff(S, k) || !SY.PCARE[k] : 0) return null; if ((S.pcare || '') === k || S.q.length) return null; const g = SY.G(S); S.pcare = k; const o = old(S);
    const t = !k ? ['Bố mẹ tự lo lấy. Ở nhà bảo thế cho thoải mái, rồi hỏi cuối tuần bạn có về không.', 'Your parents manage on their own. It is easier that way, they say, and ask if you are coming at the weekend.'] : k === 'me' ? ['Nhà bạn đông thêm. Dọn tới cùng là bàn thờ, ấm trà và ý kiến về mọi thứ.', 'Your household grows. With it come the family altar, a teapot and an opinion on everything.'] : k === 'ca' ? ['Anh chị em lập một bảng chia ca. Người đầu tiên xin đổi ca là người lập bảng.', 'You and your siblings draw up a rota. The first to ask for a swap is the one who drew it up.'] : X('Bạn thuê người chăm bố mẹ, {v} một tháng, chia cho {n} người.', 'You hire a carer for {v} a month, split {n} ways.', { v: M(CARER), n: share(S) });
    if (k) o.forEach(r => g.bond(r, 6)); log(S, t, 'love'); return { t };
  };
  SY.careCost = S => { const n = old(S).length; if (!S.pcare || !n) return 0; return S.pcare === 'thue' ? Math.round(CARER * 12 / share(S)) : S.pcare === 'me' ? Math.round(SY.ECO.live[0] * 0.6 * 12 * n) : 0; };
  /* có người chăm thì khả năng mất trong năm giảm 15%: thông số trò chơi */
  SY.careK = (S, r) => S.pcare && (r.role === 'father' || r.role === 'mother') && r.age >= 68 ? 0.85 : 1;
  function careYear(S, g) {
    if (!S.pcare) return; const o = old(S); if (!o.length || S.pcare === 'ca' && share(S) < 2) { S.pcare = ''; return; }
    if (S.jail || S.abroad || S.mil) return; o.forEach(r => g.bond(r, S.pcare === 'thue' ? 0.8 : 2.4)); g.fx({ joy: S.pcare === 'me' ? -1.6 : S.pcare === 'ca' ? -0.6 : 0, rep: 0.4 }); S.d = null;
    if (S.pcare === 'thue' && spare(S) < 0) { S.pcare = ''; log(S, ['Không còn tiền thuê người chăm bố mẹ. Cô chăm gửi lại chìa khóa và một tờ giấy dặn giờ uống thuốc.', 'There is no money left for the carer. She hands back the key and a note with the medicine times.'], 'love'); }
    if (S.pcare === 'me' && g.spouse) { const m = SY.mrOf(g.spouse); g.bond(g.spouse, m.il > 60 ? 0 : -1); } if (S.pcare === 'ca') SY.sibs(S).forEach(r => g.bond(r, rn(S) * 2 + 0.5));
  }
  /* cha mẹ mất hết: phần của bạn đã chia đều theo luật, câu chuyện là có giữ như vậy không */
  SY.sibSplit = function (S, v) { const l = SY.sibs(S).filter(r => r.age >= 18); if (S.age < 22 || v < 30 * T || !l.length || busy(S) || S.abroad) return; const r = pick(S, l); SY.enqueue(S, 'sb_chia', { id: r.id, n: short(r.n), v: M(v), x: v, me: S.pcare === 'me' || (S.fl.pcm || 0) > 2 ? 1 : 0 }); };

  SY.homeYear = function (S, g) {
    for (const r of S.rel) if (r.role === 'child' && r.alive) kidYear(S, g, r);
    mateYear(S, g); sibYear(S, g); if (S.pcare === 'me') S.fl.pcm = (S.fl.pcm || 0) + 1; careYear(S, g);
    const h = SY.kidHelp(S); if (h) { S.cash += h; if (!S.fl.kidh || S.age - S.fl.kidh >= 6) { S.fl.kidh = S.age; log(S, X('Các con gửi bạn {v} trong năm. Bạn bảo khỏi cần, rồi khoe với cả tổ dân phố.', 'Your children send you {v} over the year. You say there is no need, then tell the whole street.', { v: M(h) }), 'love'); } }
  };
})(globalThis.SY = globalThis.SY || {});
