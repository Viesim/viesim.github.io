/* Sơ Yếu Lý Lịch: old age. Where you live, who looks after whom, and giving things away while you are still here. Pure logic.
   S.eld = { k: '' ở nhà mình | 'con' ở với con | 'ngay' trung tâm chăm sóc ban ngày | 'vien' viện dưỡng lão, id: con, t: hạng viện, y: số năm }
   S.gave = [{ id: người nhận, a: nhà đất đã cho, y: tuổi lúc cho, keep: có giữ quyền ở, sold }] */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, rn } = SY, T = 1e6, FROM = SY.ELDFROM = 60;
  /* viện dưỡng lão 6 đến 25 triệu một tháng, trung tâm ban ngày công lập 5,68 triệu một tháng ở Hà Nội (báo chí 2026). Ba hạng là cách chia của trò chơi */
  SY.CARE = [{ t: ['Viện dưỡng lão phòng sáu người', 'Care home, room for six'], v: 8 * T, joy: -4, hp: 1 }, { t: ['Viện dưỡng lão phòng đôi', 'Care home, double room'], v: 14 * T, joy: 0, hp: 2 }, { t: ['Viện dưỡng lão cao cấp', 'High-end care home'], v: 25 * T, joy: 3, hp: 3 }];
  SY.DAYCARE = 5.68 * T;
  const eld = S => S.eld || { k: '' };
  SY.eldOff = S => S.age < FROM ? X('Từ {n} tuổi', 'From age {n}', { n: FROM }) : S.jail || S.abroad || S.mil || SY.wanted(S) || SY.wayOut(S) ? ['Không làm được lúc này', 'Not possible right now'] : null;
  /* con đã lớn, ở riêng hoặc đi làm, và còn đủ thân để cùng một mái nhà */
  SY.eldKids = S => S.rel.filter(r => r.alive && r.role === 'child' && r.age >= 23);
  SY.eldSet = function (S, k, v) {
    if (SY.eldOff(S) || S.q.length || S.yr.eld) return null; const g = SY.G(S), e = eld(S); let t;
    if (k === 'con') {
      const r = SY.eldKids(S).find(x => x.id === +v); if (!r || e.k === 'con' && e.id === r.id) return null; S.yr.eld = 1;
      if (r.c < 30 || r.c < 50 && !g.chance(0.4)) { g.bond(r, -2).fx({ joy: -6 }); S.d = null; t = X('{n} nói nhà chật, để thu xếp đã. Câu chuyện chuyển sang thời tiết.', '{n} says the flat is small and they will see what they can do. The talk turns to the weather.', { n: SY.short(r.n) }); log(S, t, 'love'); return { t }; }
      S.eld = { k, id: r.id, y: 0 }; t = X('Bạn dọn về ở với {n}, mang theo hai va li, một cái đài và mười chậu cây.', 'You move in with {n}, bringing two suitcases, a radio and ten pot plants.', { n: SY.short(r.n) });
    } else if (k === 'vien') { const c = SY.CARE[+v]; if (!c || e.k === 'vien' && e.t === +v) return null; S.eld = { k, t: +v, y: 0 }; t = X('Bạn dọn vào: {n}, {v} một tháng. Người phòng bên sang hỏi ngay bạn có biết đánh cờ không.', 'You move in: {n}, {v} a month. Someone from the next room comes at once to ask if you play chess.', { n: SY.low(c.t), v: M(c.v) }); }
    else if (k === 'ngay') { if (e.k === 'ngay') return null; S.eld = { k, y: 0 }; t = X('Ban ngày bạn tới trung tâm chăm sóc, tối về nhà. {v} một tháng.', 'You spend the days at a care centre and the nights at home. {v} a month.', { v: M(SY.DAYCARE) }); }
    else { if (!e.k) return null; S.eld = null; t = ['Bạn về lại nhà mình. Cái ghế cũ vẫn lún đúng chỗ ngày xưa.', 'You go back to your own place. The old chair still sags in exactly the right spot.']; }
    S.yr.eld = 1; log(S, t, 'life'); return { t };
  };
  /* ở viện thì tiền ăn ở nằm trong phí; ở với con thì không phải thuê nhà và chỉ góp tiền ăn */
  SY.eldCosts = function (S, o) {
    const e = eld(S); o.care = 0; if (!e.k) return; const sp = !!SY.G(S).spouse;
    if (e.k === 'vien') { o.care = SY.CARE[e.t].v * 12 * (sp ? 1.8 : 1); o.live = Math.round(o.live * 0.12); o.rent = 0; } else if (e.k === 'ngay') { o.care = SY.DAYCARE * 12; o.live = Math.round(o.live * 0.85); } else { o.live = Math.round(o.live * 0.6); o.rent = 0; }
  };
  /* cho nhà đất khi còn sống: giữa cha mẹ và con thì miễn thuế thu nhập cá nhân. Tặng cho có điều kiện: Điều 462 Bộ luật Dân sự 2015 */
  SY.giveOff = function (S, a) { return S.age < 45 ? ['Từ 45 tuổi trong trò chơi', 'From age 45 in the game'] : !SY.isProp(a) ? ['Chỉ áp dụng cho nhà đất', 'Property only'] : a.bl ? ['Đang xây dở', 'Still under construction'] : a.noxh ? ['Nhà ở xã hội không cho tặng trong trò chơi', 'Social housing cannot be given away in the game'] : SY.debtOn(S, a).length ? ['Còn nợ vay gắn với nhà đất này', 'There is still a loan on it'] : S.jail || SY.wanted(S) ? ['Không làm được lúc này', 'Not possible right now'] : null; };
  SY.giveProp = function (S, i, id, keep) {
    const a = S.assets[i], r = S.rel.find(x => x.id === +id && x.alive && x.role === 'child' && x.age >= 18), g = SY.G(S); if (!a || !r || SY.giveOff(S, a) || S.q.length) return null;
    const home = a === SY.liveHome(S); S.assets.splice(i, 1); (S.gave = S.gave || []).push({ id: r.id, a: JSON.parse(JSON.stringify(a)), y: S.age, keep: keep ? 1 : 0 });
    g.bond(r, keep ? 8 : 14); const sum = x => S.gave.filter(q => q.id === x.id).reduce((s, q) => s + q.a.v, 0);
    for (const x of g.kids) if (x !== r && x.age >= 16 && sum(x) < sum(r) * 0.6) g.bond(x, -9);
    S.d = null; if (home && !SY.liveHome(S) && !eld(S).k) S.eld = { k: 'con', id: r.id, y: 0 };
    const t = X('Bạn sang tên {n} cho {r} ở phòng công chứng{k}.', 'At the notary you transfer your {n} to {r}{k}.', { n: SY.low(a.n), r: SY.short(r.n), k: keep ? [', có điều kiện: bạn được ở tới cuối đời', ', on one condition: you may live there for life'] : [', không kèm điều kiện gì', ', with no conditions'] });
    log(S, t, 'love'); return { t };
  };
  /* ---------- one year ---------- */
  SY.eldYear = function (S, g) {
    const e = S.eld; const little = S.rel.some(r => r.role === 'child' && (r.gc || []).some(x => x.age < 11));
    if (S.fl.gkc && !little) S.fl.gkc = 0;
    if (S.fl.gkc && !S.jail && !S.abroad) { g.fx({ joy: 3, hp: -1.5 }); g.kids.forEach(c => { if ((c.gc || []).length) g.bond(c, 3); }); S.d = null; }
    if (!e || !e.k) { if (S.age >= 75 && !g.spouse && !S.jail && S.st.hp < 45) { g.fx({ joy: -2 }); S.d = null; } return; }
    if (SY.eldOff(S)) { S.eld = null; return; }
    e.y++;
    if (e.k === 'con') {
      const r = S.rel.find(x => x.id === e.id); if (!r || !r.alive) { S.eld = null; return; }
      g.fx({ joy: clamp((r.c - 55) / 8, -4, 4), hp: 1 }); g.bond(r, rn(S) * 2.2 - (S.fl.gkc ? 0 : 0.8)); S.d = null;
    } else if (e.k === 'vien') {
      const c = SY.CARE[e.t], near = g.kids.length ? g.kids.reduce((s, x) => s + x.c, 0) / g.kids.length : 40; g.fx({ joy: c.joy + clamp((near - 58) / 12, -3, 3), hp: c.hp }); S.d = null;
      /* không còn tiền đóng: viện cho chuyển phòng rẻ hơn, rồi phải về */
      if (S.cash + S.inv.dep < 0) { if (e.t) { e.t--; log(S, ['Tiền không đủ, bạn chuyển sang phòng rẻ hơn. Cửa sổ nhìn ra bãi xe, nhưng bạn cùng phòng kể chuyện rất hay.', 'Money is short, so you move to a cheaper room. It overlooks the car park, but your room-mate tells wonderful stories.'], 'life'); } else { const k = SY.eldKids(S).sort((a, b) => b.c - a.c)[0]; S.eld = k && k.c >= 30 ? { k: 'con', id: k.id, y: 0 } : null; log(S, k && k.c >= 30 ? X('Hết tiền đóng viện, {n} tới đón bạn về.', 'The money runs out and {n} comes to take you home.', { n: SY.short(k.n) }) : ['Hết tiền đóng viện, bạn thu dọn đồ về nhà cũ.', 'The money runs out and you pack up and go back to your old place.'], 'life'); } }
    } else { g.fx({ joy: 3, hp: 1.5 }); S.d = null; }
  };
  SY.eldLine = function (S) { const e = S.eld; if (!e || !e.k) return null; const r = e.k === 'con' && S.rel.find(x => x.id === e.id); return e.k === 'con' ? X('Ở với {n}', 'Living with {n}', { n: r ? SY.short(r.n) : ['con', 'a child'] }) : e.k === 'ngay' ? ['Ban ngày ở trung tâm chăm sóc', 'Days at a care centre'] : SY.CARE[e.t].t; };

  /* ---------- activities ---------- */
  const add = SY.addAct;
  add({ id: 'tuoigia', cat: 'soc', a: [FROM, 110], pan: 'elder', free: 1, l: ['Cuộc sống tuổi già', 'Living in old age'], s: S => SY.eldLine(S) || ['Ở với con, trung tâm ban ngày, viện dưỡng lão, chia nhà đất', 'Living with children, day care, care homes, dividing property'], f: () => null });
  add({ id: 'trongchau', cat: 'soc', a: [45, 88], free: 1, if: S => !!S.fl.gkc || S.rel.some(r => r.alive && r.role === 'child' && (r.gc || []).some(x => x.age < 10)), l: S => S.fl.gkc ? ['Thôi trông cháu', 'Stop minding the grandchildren'] : ['Trông cháu giúp con', 'Mind the grandchildren'], s: S => S.fl.gkc ? ['Sức khỏe đỡ mệt, con phải thuê người', 'Easier on your body; your children must hire someone'] : ['Vui, thân với con hơn, nhưng mệt', 'Happy, closer to your children, and tiring'], f: (S, g) => {
    if (S.fl.gkc) { S.fl.gkc = 0; g.kids.forEach(c => g.bond(c, -4)); return ['Bạn nói lưng bạn xin nghỉ hưu lần hai. Các con hiểu, sau ba ngày.', 'You say your back is retiring for a second time. Your children understand, after three days.']; }
    S.fl.gkc = S.age; g.fx({ joy: 4 }); return ['Từ nay cháu gọi bạn trước khi gọi bố mẹ. Trong túi áo bạn lúc nào cũng có kẹo.', 'From now on the grandchildren call you before their parents. There are always sweets in your pocket.']; } });
  add({ id: 'duongsinh', cat: 'hp', a: [55, 105], l: ['Tập dưỡng sinh ở công viên', 'Morning exercises in the park'], s: ['Sức khỏe và bạn mới', 'Health and new friends'], f: (S, g) => { g.fx({ hp: 3, joy: 4 }); if (g.rels('friend').length < 3 && g.chance(0.4)) SY.newPal(S, S.age + g.ri(-4, 4), 55); return g.pick([['Bốn mươi người giơ tay cùng một lúc, trừ bạn. Bạn giơ sau nửa nhịp, rất đều.', 'Forty people raise their arms together, except you. You are half a beat late, very consistently.'], ['Bài múa quạt có ba mươi sáu động tác. Bạn nhớ được chín và bịa phần còn lại.', 'The fan dance has 36 moves. You remember nine and invent the rest.']]); } });
  add({ id: 'chamcay', cat: 'fun', a: [55, 105], l: ['Chăm cây, nuôi chim', 'Tend plants and songbirds'], s: ['Tinh thần tốt hơn', 'Better spirits'], f: (S, g) => { g.fx({ joy: 5, hp: 0.5 }); return g.pick([['Chậu mai nở đúng mùng Một. Bạn gọi cả nhà ra xem, rồi gọi cả phố.', 'The apricot tree blooms exactly on New Year\'s Day. You call the family out to look, then the street.'], ['Con chim học được một câu. Đó là câu bạn hay nói khi mất điều khiển tivi.', 'The bird learns one sentence. It is the one you say when you lose the remote.']]); } });
  add({ id: 'hoiky', cat: 'fun', a: [60, 105], if: S => !S.fl.hoiky, l: ['Viết hồi ký cho con cháu', 'Write down your life for the family'], s: ['Kể lại đời mình', 'Tell your own story'], f: (S, g) => { S.fl.hoiky = S.age; g.fx({ joy: 8, iq: 1, rep: 1 }); g.kids.forEach(c => g.bond(c, 4)); return ['Bạn viết 140 trang. Có một trang bạn xé đi, và cả nhà chỉ hỏi về trang đó.', 'You write 140 pages. You tear one out, and it is the only page the family asks about.']; } });
})(globalThis.SY = globalThis.SY || {});
