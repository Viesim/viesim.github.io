/* Sơ Yếu Lý Lịch: hobbies you get better at over a lifetime. Pure logic.
   S.hob = { [id]: { sk: tay nghề 0..100, a: tuổi bắt đầu, l: tuổi tập gần nhất, n: số năm tập, win: số giải } }
   S.hbk = [{ a: tuổi ra sách, v: nhuận bút năm tới, t: tên sách }]
   Tiền thù lao, giải thưởng, chi phí lớp học và mọi khả năng là ước tính hoặc thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, rn, rnd, ri } = SY, T = 1e6, spare = S => S.cash + S.inv.dep;
  const H = SY.HOB = {
    dan: { t: ['Đàn guitar', 'Guitar'], a: 8, c: 2.5 * T, k: S => 1, pr: [['Bạn tập tới khi hàng xóm thuộc bài trước cả bạn.', 'You practise until the neighbours know the song before you do.'], ['Đầu ngón tay chai đi. Bài hát thì mềm ra.', 'Your fingertips harden. The songs soften.']] },
    bep: { t: ['Nấu ăn', 'Cooking'], a: 9, c: 3 * T, k: S => 1.05, pr: [['Nồi cá kho thứ sáu ăn được. Năm nồi trước là bài học.', 'The sixth pot of braised fish is edible. The first five were lessons.'], ['Bạn thôi nhìn công thức và bắt đầu nghe tiếng dầu.', 'You stop reading the recipe and start listening to the oil.']] },
    co: { t: ['Cờ vua', 'Chess'], a: 6, c: 0.5 * T, k: S => 0.7 + S.st.iq / 200, pr: [['Bạn thua một cụ bảy mươi tuổi ở công viên, lần thứ ba mươi mốt.', 'You lose to a seventy-year-old in the park for the thirty-first time.'], ['Bạn thuộc thêm hai khai cuộc và quên một bữa trưa.', 'You learn two more openings and forget one lunch.']] },
    anh: { t: ['Chụp ảnh', 'Photography'], a: 12, c: 6 * T, k: S => 1, pr: [['Bạn dậy lúc 4 giờ chờ bình minh. Trời nhiều mây. Ảnh đám mây lại đẹp.', 'You get up at four for the sunrise. It is cloudy. The clouds turn out beautiful.'], ['Bạn chụp 900 tấm, giữ lại hai.', 'You take 900 photos and keep two.']] },
    viet: { t: ['Viết lách', 'Writing'], a: 9, c: 0.3 * T, k: S => 0.72 + S.st.iq / 210, pr: [['Bạn viết ba trang, xóa bốn trang. Đó vẫn là tiến bộ.', 'You write three pages and delete four. It still counts as progress.'], ['Bạn ghi lại mọi câu bà chủ quán nước nói. Bà ấy viết hay hơn bạn.', 'You write down everything the tea stall lady says. She is the better writer.']] }
  };
  SY.HOBLV = [[0, ['Mới tập', 'Beginner']], [20, ['Biết chơi', 'Learner']], [40, ['Khá', 'Capable']], [60, ['Giỏi', 'Skilled']], [80, ['Bậc thầy', 'Master']]];
  SY.hobLv = sk => SY.HOBLV.filter(x => sk >= x[0]).pop()[1];
  const of = (S, id) => (S.hob || {})[id] || null; SY.hobOf = of;
  SY.hobTop = S => Object.keys(S.hob || {}).sort((a, b) => S.hob[b].sk - S.hob[a].sk)[0] || null;
  const shut = S => S.jail || SY.wayOut(S) || S.sin && S.sin.run !== undefined ? ['Không làm được lúc này', 'Not possible right now'] : SY.actsLeft(S) <= 0 ? ['Hết lượt trong năm', 'No free time left this year'] : null;
  const fee = (S, id, how) => how === 'thay' ? Math.round((6 * T + H[id].c) / 1e5) * 1e5 : of(S, id) ? 0 : H[id].c;
  SY.hobFee = fee;
  const pays = (S, v) => S.age < 18 ? v <= S.fam.inc * 0.5 + S.cash : spare(S) >= v;
  SY.hobOff = (S, id, how) => S.age < H[id].a ? X('Từ {n} tuổi', 'From age {n}', { n: H[id].a }) : S.yr['hb_' + id] ? ['Đã tập năm nay', 'Practised this year'] : shut(S) || (!of(S, id) && Object.keys(S.hob || {}).length >= 3 ? ['Theo ba thứ là nhiều rồi', 'Three hobbies are enough'] : !pays(S, fee(S, id, how)) ? ['Không đủ tiền', 'Not enough money'] : null);
  /* tập một năm: càng giỏi càng khó lên */
  SY.hobGain = (S, id, how) => { const h = of(S, id), sk = h ? h.sk : 0; return (how === 'thay' ? 13 : 8.5) * H[id].k(S) * Math.pow((104 - sk) / 104, 0.85) * (S.age < 16 ? 1.15 : S.age > 60 ? 0.8 : 1); };
  SY.hobPlay = function (S, id, how) {
    if (!H[id] || SY.hobOff(S, id, how) || S.q.length) return null; const g = SY.G(S), v = fee(S, id, how); S.yr['hb_' + id] = 1; S.yr.n = (S.yr.n || 0) + 1; S.d = {};
    if (v) { if (S.age < 18) S.cash = Math.max(0, S.cash - Math.max(0, v - S.fam.inc * 0.5)); else g.pay(v); }
    const first = !of(S, id), h = first ? (S.hob = S.hob || {})[id] = { sk: ri(S, 2, 8), a: S.age, l: S.age, n: 0, win: 0 } : S.hob[id], was = SY.hobLv(h.sk)[1];
    h.sk = clamp(h.sk + SY.hobGain(S, id, how) * (0.8 + rnd(S) * 0.4)); h.l = S.age; h.n++; g.fx({ joy: 3, iq: id === 'co' || id === 'viet' ? 0.6 : 0 }); if (S.bn) S.bn = clamp(S.bn - 7); if (id === 'bep') for (const r of S.rel) if (r.alive && ['spouse', 'child', 'father', 'mother'].includes(r.role)) r.c = clamp(r.c + 1);
    const now = SY.hobLv(h.sk); let t = first ? X('Bạn bắt đầu học {h}. {p}', 'You take up {h}. {p}', { h: SY.low(H[id].t), p: pick(S, H[id].pr) }) : pick(S, H[id].pr);
    if (!first && now[1] !== was) { t = X('{t} Tay nghề {h} của bạn giờ là: {l}.', '{t} Your level in {h} is now: {l}.', { t, h: SY.low(H[id].t), l: SY.low(now) }); if (h.sk >= 80) g.ach('bacthay'); }
    const d = S.d; S.d = null; log(S, t, 'life'); return { t, d };
  };

  /* ---------- what the skill is good for ---------- */
  /* [id, sở thích, tay nghề cần, nhãn, khả năng theo tay nghề (0 là chắc chắn), thắng [fx, chữ], thua [fx, chữ], chi phí, mô tả] */
  const con = (a, b) => h => clamp((h.sk - a) / b, 0.06, 0.9);
  const D = [
    ['quancafe', 'dan', 30, ['Đàn ở quán cà phê tối thứ bảy', 'Play at a café on Saturdays'], 0, [{ cash: 9 * T, joy: 4, fame: 1 }, ['Khách thứ nhất xin bài buồn, khách thứ hai xin bài vui. Bạn đàn bài buồn nhanh hơn một chút.', 'One guest wants a sad song and another a happy one. You play the sad one slightly faster.']]],
    ['thidan', 'dan', 50, ['Thi tiếng đàn cấp thành phố', 'Enter the city guitar contest'], con(40, 60), [{ cash: 15 * T, joy: 8, rep: 4, fame: 3, win: 1 }, ['Dây số một đứt giữa bài. Bạn đàn tiếp bằng năm dây và được giải.', 'The first string snaps mid-piece. You finish on five and win a prize.']], [{ joy: -2 }, ['Bạn về tay không, nhưng thuộc thêm một bài của người được giải.', 'You go home with nothing but one of the winner\'s songs in your head.']]],
    ['demnhac', 'dan', 70, ['Tự tổ chức một đêm nhạc', 'Put on your own small concert'], con(45, 50), [{ cash: 30 * T, joy: 12, rep: 3, fame: 5 }, ['Tám mươi ghế, tám mươi người, và mẹ bạn đứng ở cuối phòng vì nhường ghế.', 'Eighty chairs, eighty people, and your mother standing at the back because she gave hers away.']], [{ cash: -14 * T, joy: -3 }, ['Trời mưa. Mười một người tới. Họ hát cùng bạn tới bài cuối.', 'It rains. Eleven people come. They sing along to the last song.']], 12 * T],
    ['bancom', 'bep', 35, ['Nhận đặt món cuối tuần', 'Take weekend food orders'], 0, [{ cash: 18 * T, joy: 2, hp: -1 }, ['Cả chung cư biết tên bạn qua món thịt kho.', 'The whole block knows you by your braised pork.']]],
    ['thibep', 'bep', 55, ['Thi nấu ăn trên truyền hình', 'Enter a television cooking contest'], con(48, 60), [{ cash: 50 * T, joy: 10, fame: 6, rep: 3, win: 1 }, ['Giám khảo nếm, im lặng, rồi nếm miếng thứ hai. Miếng thứ hai là câu trả lời.', 'The judge tastes, says nothing, and takes a second bite. The second bite is the answer.']], [{ joy: -3, fame: 1 }, ['Bạn bị loại vì quên bật bếp. Đoạn đó được phát lại bốn lần.', 'You are out for forgetting to turn on the stove. They show it four times.']]],
    ['lopbep', 'bep', 70, ['Mở lớp nấu ăn mười buổi', 'Run a ten-week cooking class'], 0, [{ cash: 45 * T, joy: 6, rep: 3 }, ['Học viên giỏi nhất là một chú 60 tuổi, học để nấu cho vợ.', 'Your best student is a man of sixty learning to cook for his wife.']]],
    ['giaico', 'co', 30, ['Đánh giải phong trào', 'Play a local open tournament'], con(18, 60), [{ cash: 3 * T, joy: 6, rep: 1, win: 1 }, ['Bạn thắng ván cuối bằng một con tốt. Con tốt đó giờ nằm trên bàn làm việc của bạn.', 'You win the last game with a single pawn. It now lives on your desk.']], [{ joy: -1, iq: 0.5 }, ['Bạn thua một em bé chín tuổi. Em ấy bắt tay rất lễ phép.', 'You lose to a nine-year-old, who shakes hands very politely.']]],
    ['dayco', 'co', 45, ['Dạy cờ cho trẻ con', 'Teach chess to children'], 0, [{ cash: 20 * T, joy: 4, rep: 2 }, ['Mười đứa trẻ, tám ván cờ, ba trận khóc. Một đứa hỏi vì sao vua đi chậm thế.', 'Ten children, eight games, three rounds of tears. One asks why the king is so slow.']]],
    ['coqg', 'co', 72, ['Dự giải cờ toàn quốc', 'Play the national championship'], con(66, 60), [{ cash: 25 * T, joy: 12, rep: 6, fame: 3, iq: 1, win: 1 }, ['Ván quyết định dài năm tiếng. Khi đối thủ chìa tay, bạn mới nhớ là mình đang đói.', 'The deciding game lasts five hours. Only when your opponent offers a hand do you notice you are hungry.']], [{ joy: -2, iq: 1 }, ['Bạn đứng thứ mười chín và học được nhiều hơn người đứng thứ nhất.', 'You come nineteenth and learn more than the winner.']]],
    ['chupcuoi', 'anh', 35, ['Chụp ảnh cưới, ảnh kỷ yếu', 'Shoot weddings and graduations'], 0, [{ cash: 24 * T, joy: 2, hp: -1 }, ['Bạn đã xem 30 cô dâu khóc trong một mùa. Lần nào bạn cũng suýt khóc theo.', 'You watch thirty brides cry in one season and nearly join in every time.']]],
    ['thianh', 'anh', 50, ['Gửi ảnh dự thi', 'Enter a photo competition'], con(42, 60), [{ cash: 20 * T, joy: 8, rep: 3, fame: 2, win: 1 }, ['Tấm được giải là tấm bạn chụp lúc chờ xe buýt.', 'The winning photo is one you took while waiting for a bus.']], [{ joy: -1 }, ['Ban giám khảo cảm ơn 4.000 người dự thi. Bạn là một trong số đó.', 'The judges thank 4,000 entrants. You are one of them.']]],
    ['trienlam', 'anh', 72, ['Làm triển lãm ảnh', 'Hold an exhibition'], con(50, 50), [{ cash: 40 * T, joy: 12, rep: 5, fame: 4 }, ['Một bà cụ đứng mười phút trước tấm ảnh cái chợ cũ, rồi chỉ: "Tôi đứng ở góc này".', 'An old woman stands before the photo of the old market for ten minutes, then points: "I was in this corner."']], [{ cash: -18 * T, joy: 1 }, ['Bán được hai tấm, một tấm cho chính chủ phòng tranh.', 'Two prints sell, one of them to the gallery owner.']], 15 * T],
    ['guibai', 'viet', 30, ['Gửi bài cho báo', 'Send a piece to a newspaper'], con(10, 70), [{ cash: 1.5 * T, joy: 6, rep: 2 }, ['Bài của bạn được đăng ở góc trang 7. Bố mua sáu tờ.', 'Your piece runs in a corner of page 7. Your family buys six copies.']], [{ joy: -2 }, ['Tòa soạn không trả lời. Bạn đọc lại bài và thấy họ có lý.', 'No reply. You reread it and see their point.']]],
    ['thitruyen', 'viet', 50, ['Thi truyện ngắn', 'Enter a short story prize'], con(44, 60), [{ cash: 20 * T, joy: 9, rep: 4, fame: 2, win: 1 }, ['Giám khảo hỏi nhân vật bà chủ quán nước có thật không. Bạn mời họ ra uống nước.', 'The judges ask if the tea stall lady is real. You take them to tea.']], [{ joy: -2 }, ['Bạn vào vòng hai rồi dừng. Truyện được khen là "rất dài".', 'You reach the second round. The story is praised as "very long".']]],
    ['insach', 'viet', 66, ['Gửi bản thảo cho nhà xuất bản', 'Send a manuscript to a publisher'], con(40, 62), null, [{ joy: -4 }, ['Nhà xuất bản gửi lại bản thảo với 212 dấu mực đỏ. Bạn bắt đầu viết bản mới.', 'The publisher returns it with 212 marks in red. You start a new draft.']]]
  ];
  const A = Object.fromEntries(D.map(x => [x[0], x]));
  SY.hobActs = (S, id) => D.filter(x => x[1] === id).map(x => { const h = of(S, id) || { sk: 0 }, p = x[4] ? x[4](h) : 0, low = h.sk < x[2]; return { id: x[0], l: x[3], need: x[2], low, p, cost: x[7] || 0, s: low ? X('Cần tay nghề {n}', 'Needs a skill of {n}', { n: x[2] }) : p ? X('Khả năng {p}% (thông số trò chơi)', '{p}% chance (game setting)', { p: Math.round(p * 100) }) : X('Thêm khoảng {v} (ước tính)', 'About {v} extra (estimate)', { v: M(x[5][0].cash) }), off: low ? X('Cần tay nghề {n}', 'Needs a skill of {n}', { n: x[2] }) : S.age < 15 && x[5] && !x[4] ? X('Từ {n} tuổi', 'From age {n}', { n: 15 }) : S.yr['ha_' + x[0]] ? ['Mỗi năm một lần', 'Once a year'] : S.mil || S.abroad ? ['Không làm được lúc này', 'Not possible right now'] : shut(S) || (x[7] && spare(S) < x[7] ? ['Không đủ tiền', 'Not enough money'] : null) }; });
  const BOOK = [['Bà chủ quán nước', 'The Tea Stall Lady'], ['Ngõ không có số', 'The Lane Without a Number'], ['Mùa nước đục', 'Brown Water Season'], ['Chuyến xe 5 giờ sáng', 'The Five A.M. Bus'], ['Những thứ mẹ giữ lại', 'What My Mother Kept']];
  SY.doHob = function (S, k) {
    const x = A[k]; if (!x) return null; const a = SY.hobActs(S, x[1]).find(q => q.id === k), h = of(S, x[1]), g = SY.G(S); if (!a || a.off || S.q.length) return null;
    S.yr['ha_' + k] = 1; S.yr.n = (S.yr.n || 0) + 1; S.d = {}; const ok = !a.p || chance(S, a.p); let t;
    if (k === 'insach' && ok) {
      const v = Math.round((18 * T + (h.sk - 60) * 1.1 * T) * (0.7 + rnd(S) * 0.9) * (chance(S, 0.08) ? 6 : 1) / 1e5) * 1e5, n = BOOK[(S.hbk || []).length % BOOK.length]; (S.hbk = S.hbk || []).push({ a: S.age, v: Math.round(v * 0.5), t: n }); S.cash += v; S.d.cash = v; g.fx({ joy: 14, rep: 6, fame: 4 }); g.ach('rasach'); SY.albAdd(S, 'sach');
      t = X('Cuốn "{n}" của bạn ra mắt, nhuận bút năm đầu {v}. Bạn ra hiệu sách đứng cạnh kệ hai tiếng. Có người cầm lên.', 'Your book "{n}" comes out, with {v} in first-year royalties. You stand by the shelf in a bookshop for two hours. Someone picks it up.', { n, v: M(v) });
    } else {
      const z = ok ? x[5] : x[6], o = Object.assign({}, z[0]), win = o.win; delete o.win; if (o.cash < 0) { g.pay(-o.cash); delete o.cash; } else if (o.cash) S.tot.gross += o.cash; g.fx(o); if (win) { h.win++; g.ach('giaiso'); } t = z[1];
      if (ok && ['demnhac', 'trienlam', 'coqg', 'thibep'].includes(k)) SY.albAdd(S, 'dien', { x: x[1] });
    }
    const d = S.d; S.d = null; log(S, t, 'life'); return { t, d };
  };

  /* ---------- each year ---------- */
  SY.hobYear = function (S, g) {
    for (const id in S.hob || {}) { const h = S.hob[id]; if (S.age - h.l > 1) h.sk = clamp(h.sk - (h.sk > 50 ? 1.6 : 1)); else if (S.age > 60) S.st.iq = clamp(S.st.iq + 0.25); }
    for (const b of S.hbk || []) if (b.a < S.age && b.v > 2e5) { S.cash += b.v; S.tot.gross += b.v; if (b.v > 3 * T) log(S, X('Nhuận bút năm nay của "{n}": {v}.', 'This year\'s royalties for "{n}": {v}.', { n: b.t, v: M(b.v) }), 'money'); b.v = Math.round(b.v * 0.55 / 1e5) * 1e5; }
  };
  SY.addAct({ id: 'sothich', cat: 'fun', a: [6, 110], pan: 'hob', free: 1, if: S => !S.jail, l: ['Sở thích', 'Hobbies'], s: S => { const k = SY.hobTop(S); return k ? X('{h}: {l}', '{h}: {l}', { h: H[k].t, l: SY.low(SY.hobLv(S.hob[k].sk)) }) : ['Đàn, nấu ăn, cờ, chụp ảnh, viết. Tập đều thì giỏi dần', 'Guitar, cooking, chess, photos, writing. Steady practice pays']; }, f: () => null });
})(globalThis.SY = globalThis.SY || {});
