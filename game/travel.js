/* Sơ Yếu Lý Lịch: travelling. Places, how to go, who comes along, visas, and a list of everywhere you have been. Pure logic.
   S.trv = { id điểm đến: số lần }. Chi phí mỗi người cho một chuyến kiểu vừa phải và khả năng xin visa là ước tính */
(function (SY) {
  'use strict';
  const { clamp, X, M, chance, pick, rnd } = SY, T = 1e6;
  /* k: vn trong nước, a châu Á, e châu Âu, m châu Mỹ, o châu Úc, f châu Phi. v: cần xin visa trước. j: tinh thần */
  const DEST = SY.DEST = {
    hagiang: { k: 'vn', t: ['Hà Giang', 'Hà Giang'], c: 5, j: 6, l: ['Bạn chạy qua Mã Pí Lèng với tốc độ 15 km/h và tự thấy mình dũng cảm.', 'You cross the Mã Pí Lèng pass at 15 km/h and feel very brave.'] },
    sapa: { k: 'vn', t: ['Sa Pa', 'Sa Pa'], c: 5.5, j: 5, l: ['Sương dày tới mức ảnh nào cũng giống nhau. Bạn đăng cả chín tấm.', 'The fog is so thick that every photo looks the same. You post all nine.'] },
    halong: { k: 'vn', t: ['Vịnh Hạ Long', 'Hạ Long Bay'], c: 6, j: 6, l: ['Hướng dẫn viên chỉ một hòn đá và bảo nó giống con gà. Bạn gật đầu cho xong.', 'The guide points at a rock and says it looks like a chicken. You nod to move things along.'] },
    ninhbinh: { k: 'vn', t: ['Ninh Bình', 'Ninh Bình'], c: 3, j: 5, l: ['Cô lái đò chèo bằng chân và dùng tay bán cho bạn một chiếc khăn.', 'The boat woman rows with her feet and uses her hands to sell you a scarf.'] },
    hue: { k: 'vn', t: ['Huế', 'Huế'], c: 5, j: 5, l: ['Trời mưa đủ bốn ngày. Người Huế bảo thế mới là Huế.', 'It rains for all four days. Locals say that is the real Huế.'] },
    hoian: { k: 'vn', t: ['Đà Nẵng, Hội An', 'Đà Nẵng and Hội An'], c: 7, j: 7, l: ['Bạn may một bộ đồ trong 24 giờ, và mặc đúng một lần.', 'You have a suit made in 24 hours and wear it exactly once.'] },
    dalat: { k: 'vn', t: ['Đà Lạt', 'Đà Lạt'], c: 5, j: 6, l: ['Bạn mua ba ký dâu, ăn một ký trên xe, còn hai ký làm quà.', 'You buy three kilos of strawberries, eat one on the bus and give away the rest.'] },
    nhatrang: { k: 'vn', t: ['Nha Trang', 'Nha Trang'], c: 6, j: 6, l: ['Bạn lặn xuống biển và gặp một con cá đang nhìn bạn với vẻ thương hại.', 'You dive and meet a fish that looks at you with pity.'] },
    phuquoc: { k: 'vn', t: ['Phú Quốc', 'Phú Quốc'], c: 8.5, j: 8, l: ['Hoàng hôn đẹp tới mức bạn quên chụp, và mang về sáu chai nước mắm.', 'The sunset is so good that you forget to photograph it. You bring home six bottles of fish sauce.'] },
    condao: { k: 'vn', t: ['Côn Đảo', 'Côn Đảo'], c: 9, j: 6, l: ['Bạn thắp hương lúc nửa đêm ở nghĩa trang Hàng Dương, giữa rất nhiều người không quen mà không ai nói to.', 'You light incense at midnight in Hàng Dương cemetery, among strangers who all keep their voices down.'] },
    mientay: { k: 'vn', t: ['Miền Tây', 'the Mekong Delta'], c: 4, j: 6, l: ['Bạn hỏi đường và được mời ăn cơm.', 'You ask for directions and are invited to lunch.'] },
    taynguyen: { k: 'vn', t: ['Tây Nguyên', 'the Central Highlands'], c: 5, j: 5, l: ['Bạn uống ly cà phê đậm nhất đời mình lúc 4 giờ chiều và thức tới sáng thứ năm.', 'You drink the strongest coffee of your life at 4 p.m. and stay awake until Thursday.'] },
    campuchia: { k: 'a', t: ['Campuchia', 'Cambodia'], c: 9, j: 7, l: ['Angkor Wat lúc bình minh, bên cạnh 900 người cũng muốn được ở một mình.', 'Sunrise at Angkor Wat, next to 900 others who also wanted to be alone.'] },
    thailan: { k: 'a', t: ['Thái Lan', 'Thailand'], c: 13, j: 8, l: ['Bạn phát hiện mình trả giá bằng tiếng Việt vẫn được.', 'You find that bargaining in Vietnamese works fine.'] },
    bali: { k: 'a', t: ['Bali, Indonesia', 'Bali, Indonesia'], c: 18, j: 8, l: ['Một con khỉ lấy kính của bạn và đòi chuối. Cuộc thương lượng công bằng nhất năm.', 'A monkey takes your glasses and wants a banana. The fairest negotiation of the year.'] },
    sing: { k: 'a', t: ['Singapore', 'Singapore'], c: 19, j: 7, l: ['Bạn cầm vỏ kẹo suốt ba ngày vì sợ bị phạt.', 'You carry a sweet wrapper for three days for fear of the fine.'] },
    trungquoc: { k: 'a', t: ['Trung Quốc', 'China'], c: 17, j: 8, v: 0.9, l: ['Bạn đi bộ trên Vạn Lý Trường Thành và hiểu vì sao kẻ địch bỏ cuộc.', 'You walk the Great Wall and understand why the enemy gave up.'] },
    hanquoc: { k: 'a', t: ['Hàn Quốc', 'South Korea'], c: 24, j: 8, v: 0.75, l: ['Bạn thuê hanbok, chụp 400 tấm, và mua mỹ phẩm nặng hơn vali.', 'You rent a hanbok, take 400 photos and buy more cosmetics than the suitcase can hold.'] },
    nhat: { k: 'a', t: ['Nhật Bản', 'Japan'], c: 34, j: 10, v: 0.78, l: ['Bạn ngắm lá đỏ và ăn mì gói mang theo.', 'You admire the autumn leaves and eat the noodles you packed.'] },
    ando: { k: 'a', t: ['Ấn Độ', 'India'], c: 22, j: 7, v: 0.92, l: ['Taj Mahal đẹp hơn trong ảnh. Còi xe thì ảnh không có.', 'The Taj Mahal is even better than the photos, which leave out the car horns.'] },
    dubai: { k: 'a', t: ['Dubai', 'Dubai'], c: 38, j: 8, v: 0.85, l: ['Ngoài trời 44 độ, trong trung tâm thương mại có tuyết.', 'It is 44 degrees outside, and snowing in the shopping mall.'] },
    phap: { k: 'e', t: ['Pháp', 'France'], c: 62, j: 11, v: 0.68, l: ['Bạn nhìn tháp Eiffel từ bảy góc và bị từ chối phục vụ ở một quán vì nói tiếng Anh.', 'You see the Eiffel Tower from seven angles and are ignored in one café for speaking English.'] },
    y: { k: 'e', t: ['Ý', 'Italy'], c: 64, j: 11, v: 0.68, l: ['Bạn xin thêm tương ớt cho đĩa mì. Người đầu bếp bước ra nhìn.', 'You ask for chilli sauce with the pasta. The chef comes out to look at you.'] },
    thuysi: { k: 'e', t: ['Thụy Sĩ', 'Switzerland'], c: 90, j: 12, v: 0.66, l: ['Núi đẹp như hình nền máy tính. Ly nước lọc giá 180 nghìn.', 'The mountains look like a desktop wallpaper. A glass of water costs 180,000 đồng.'] },
    anh: { k: 'e', t: ['Anh', 'the UK'], c: 72, j: 10, v: 0.62, l: ['Bạn xếp hàng 40 phút rồi phát hiện đó không phải hàng của mình.', 'You queue for 40 minutes and find it was not your queue.'] },
    my: { k: 'm', t: ['Mỹ', 'the US'], c: 95, j: 12, v: 0.5, l: ['Cốc nước cỡ nhỏ đủ cho cả nhà.', 'The small drink is enough for the whole family.'] },
    brazil: { k: 'm', t: ['Brazil', 'Brazil'], c: 105, j: 11, v: 0.85, l: ['Bạn đá bóng trên bãi biển với một cậu bé tám tuổi và thua 7-1.', 'You play football on the beach with an eight-year-old and lose 7-1.'] },
    uc: { k: 'o', t: ['Úc', 'Australia'], c: 66, j: 11, v: 0.62, l: ['Con kangaroo nhìn bạn, bạn nhìn nó, và cả hai cùng giả vờ bận.', 'The kangaroo looks at you, you look at it, and both pretend to be busy.'] },
    newzealand: { k: 'o', t: ['New Zealand', 'New Zealand'], c: 82, j: 12, v: 0.68, l: ['Bạn gặp nhiều cừu hơn người, và cừu lịch sự hơn.', 'You meet more sheep than people, and the sheep are more polite.'] },
    aicap: { k: 'f', t: ['Ai Cập', 'Egypt'], c: 48, j: 10, v: 0.85, l: ['Kim tự tháp đã đứng đó 4.500 năm. Người bán tranh đứng cạnh bạn được bốn tiếng.', 'The pyramids have stood for 4,500 years. The man selling papyrus stands next to you for four hours.'] },
    namphi: { k: 'f', t: ['Nam Phi', 'South Africa'], c: 85, j: 12, v: 0.72, l: ['Sư tử ngủ suốt buổi đi xem. Bạn hiểu nó.', 'The lion sleeps through the whole safari. You understand it.'] }
  };
  SY.TSTY = [{ t: ['Tiết kiệm', 'Budget'], k: 0.55, j: 0 }, { t: ['Vừa phải', 'Standard'], k: 1, j: 1 }, { t: ['Sang trọng', 'Luxury'], k: 3, j: 4 }];
  SY.TWHO = { me: ['Một mình', 'Alone'], pt: ['Với người yêu, vợ chồng', 'With your partner'], fam: ['Cả nhà', 'The whole family'], fr: ['Với bạn bè', 'With friends'] };
  SY.TREG = { vn: ['Trong nước', 'In Vietnam'], a: ['Châu Á', 'Asia'], e: ['Châu Âu', 'Europe'], m: ['Châu Mỹ', 'The Americas'], o: ['Châu Đại Dương', 'Oceania'], f: ['Châu Phi', 'Africa'] };
  const near = S => S.rel.filter(r => r.alive);
  SY.tripWith = function (S, w) { const R = near(S); return w === 'pt' ? R.filter(r => ['spouse', 'partner'].includes(r.role)).slice(0, 1) : w === 'fam' ? R.filter(r => ['spouse', 'mother', 'father'].includes(r.role) || (r.role === 'child' && r.age < 18)) : w === 'fr' ? R.filter(r => r.role === 'friend').slice(0, 3) : []; };
  /* bạn bè tự trả phần mình; đi cả nhà thì bạn trả hết, trẻ dưới 12 tuổi tính 70% */
  SY.tripCost = function (S, id, sty, who) { const d = DEST[id]; let n = 1; if (who === 'pt' || who === 'fam') for (const r of SY.tripWith(S, who)) n += r.age < 12 ? 0.7 : 1; const res = S.abroad && S.abroad.st && d.k !== 'vn' ? 0.9 : 1; return Math.round(d.c * SY.TSTY[sty].k * n * res * 10) / 10 * T; };
  /* visa: có việc, có tiền và đã từng đi nhiều nơi thì dễ hơn. Là ước tính */
  SY.tripVisa = function (S, id) { const d = DEST[id]; if (!d.v || (S.abroad && S.abroad.st && { us: 'my', uk: 'anh', au: 'uc', jp: 'nhat', kr: 'hanquoc', fr: 'phap', cn: 'trungquoc' }[S.abroad.ct] === id)) return 1; const n = Object.keys(S.trv || {}).filter(k => DEST[k] && DEST[k].k !== 'vn').length; return clamp(d.v + Math.min(0.2, n * 0.04) + (S.job || S.biz ? 0.04 : -0.12) + (SY.netWorth(S) > 2e9 ? 0.1 : SY.netWorth(S) < 2e8 ? -0.12 : 0) - (S.fl.record ? 0.3 : 0), 0.1, 0.98); };
  SY.VISAFEE = 4 * T;
  SY.tripOff = function (S, id, sty, who) {
    if (!DEST[id] || !SY.TSTY[sty] || !SY.TWHO[who]) return ['Không có chuyến này', 'No such trip']; if (who !== 'me' && !SY.tripWith(S, who).length) return who === 'fr' ? ['Bạn chưa có bạn thân nào', 'You have no close friends yet'] : ['Không có ai đi cùng', 'Nobody to go with'];
    const a = SY.acts(S).find(x => x.id === 'dulich'); if (!a) return ['Cần đủ 18 tuổi', 'You must be 18']; if (a.off) return a.off; const c = SY.tripCost(S, id, sty, who); return S.cash + S.inv.dep < c + (DEST[id].v ? SY.VISAFEE : 0) ? X('Cần {v}', 'Needs {v}', { v: M(c + (DEST[id].v ? SY.VISAFEE : 0)) }) : null;
  };
  const MIS = [
    [['Vali đi nhầm sang nước khác và về nhà trước bạn hai ngày.', 'Your suitcase flies to another country and gets home two days before you.'], { joy: -3 }],
    [['Bạn bị móc túi. Kẻ trộm lấy tiền và để lại tấm ảnh thẻ xấu nhất của bạn.', 'You are pickpocketed. The thief takes the money and leaves your worst ID photo.'], { joy: -5, pay: 3 * T }],
    [['Đồ ăn ngon quá mức an toàn. Bạn nằm phòng một ngày rưỡi.', 'The food is good beyond the limits of safety. You spend a day and a half in the room.'], { joy: -3, hp: -4 }],
    [['Bão tới. Bạn được ở thêm hai ngày, trong khách sạn, không điện.', 'A storm arrives. You get two extra days, in the hotel, without electricity.'], { joy: -4 }],
    [['Khách sạn khác hẳn trong ảnh. Bể bơi thật ra là bể cá.', 'The hotel looks nothing like the photos. The pool is a fish tank.'], { joy: -3 }]
  ];
  /* gọi từ hoạt động "Đi du lịch" */
  SY.tripRun = function (S, g, id, sty, who) {
    const d = DEST[id], c = SY.tripCost(S, id, sty, who), L = SY.tripWith(S, who), T0 = S.trv = S.trv || {}, n0 = T0[id] || 0;
    if (d.v) { g.pay(SY.VISAFEE); if (!chance(S, SY.tripVisa(S, id))) { g.fx({ joy: -4 }); return X('Hồ sơ xin visa đi {p} bị từ chối. Phí {f} không hoàn. Bạn đi ăn một bữa thật ngon ở nhà hàng của nước đó, ngay trong thành phố.', 'Your visa for {p} is refused, and the {f} fee is not returned. You go to a very good restaurant from that country, in your own town.', { p: d.t, f: M(SY.VISAFEE) }); } }
    g.pay(c); T0[id] = n0 + 1; const N = Object.keys(T0).filter(k => DEST[k]), reg = new Set(N.map(k => DEST[k].k)); let j = Math.max(2, d.j * (n0 ? Math.max(0.45, 0.8 - n0 * 0.1) : 1)) + SY.TSTY[sty].j + (who === 'me' ? 0 : 2);
    if (who === 'fam') { g.bond('parents', 5); g.bond('partner', 4); for (const r of L) if (r.role === 'child') r.c = clamp(r.c + 5); } else if (who === 'pt') g.bond('partner', 7); else if (who === 'fr') L.forEach(r => { r.c = clamp(r.c + 6); });
    const mis = chance(S, sty === 0 ? 0.24 : sty === 1 ? 0.14 : 0.07) ? pick(S, MIS) : null; g.fx({ joy: Math.round(j), iq: n0 ? 0 : 0.3, hp: sty === 2 ? 1 : 0 }); if (mis) g.fx(mis[1]);
    if (N.length >= 10) g.ach('dukhach'); if (['a', 'e', 'm', 'o', 'f'].every(k => reg.has(k))) g.ach('namchau');
    const who1 = who === 'me' ? ['', ''] : who === 'fr' ? [' cùng bạn bè', ' with friends'] : who === 'pt' ? [' cùng ' + SY.short(L[0].n), ' with ' + SY.short(L[0].n)] : [' cùng cả nhà', ' with the family'];
    return X('Bạn đi {p}{w}, hết {c}. {l}{m}', 'You travel to {p}{w} for {c}. {l}{m}', { p: d.t, w: who1, c: M(c), l: d.l, m: mis ? [' ' + mis[0][0], ' ' + mis[0][1]] : ['', ''] });
  };
  SY.doTrip = (S, id, sty, who) => SY.tripOff(S, id, sty, who) ? null : SY.doAct(S, 'dulich', id + '~' + sty + '~' + who);
  SY.tripCount = S => Object.keys(S.trv || {}).filter(k => DEST[k]).length;
})(globalThis.SY = globalThis.SY || {});
