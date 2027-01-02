/* Sơ Yếu Lý Lịch: living with a disability, and giving your organs. Pure logic.
   S.dis = { k: 'vd' vận động | 'nghe' | 'nhin', lv: 0 nhẹ, 1 nặng, 2 đặc biệt nặng, a: tuổi bắt đầu (0 là bẩm sinh), cert: tuổi có giấy xác nhận, aid: tuổi có dụng cụ trợ giúp, rh: đã phục hồi chức năng }
   S.fl.hien = tuổi đăng ký hiến mô, tạng sau khi qua đời | S.fl.hienN = đã nói với gia đình | S.org = { ok, n } việc hiến sau khi mất
   Mức trợ cấp: Nghị định 335/2026/NĐ-CP. Tỷ lệ bẩm sinh, khả năng bị thương tật sau tai nạn, tác động tới việc làm và khả năng đủ điều kiện hiến tạng là ước tính hoặc thông số trò chơi. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, wpick, short } = SY, T = 1e6;
  SY.DIS = { vd: { t: ['Khuyết tật vận động', 'A mobility disability'], aid: ['Xe lăn vừa người, hoặc nẹp chân', 'A wheelchair that fits, or leg braces'], c: 18 * T }, nghe: { t: ['Khuyết tật nghe', 'A hearing disability'], aid: ['Máy trợ thính', 'Hearing aids'], c: 32 * T }, nhin: { t: ['Khuyết tật nhìn', 'A visual disability'], aid: ['Gậy dò đường và máy tính có phần mềm đọc màn hình', 'A white cane and a computer with a screen reader'], c: 21 * T } };
  SY.DISLV = [['nhẹ', 'mild'], ['nặng', 'severe'], ['đặc biệt nặng', 'very severe']];
  /* số riêng sinh từ hạt giống của đời, để không đổi vận may của phần còn lại */
  const own = (S, k) => SY.rnd({ r: ((S.seed || 0) ^ k) | 0 }), level = x => x < 0.45 ? 0 : x < 0.9 ? 1 : 2;
  SY.DISBIRTH = 0.012;
  SY.disBorn = function (S, want) {
    const k = SY.DIS[want] ? want : want === undefined && own(S, 0x6a09e667) < SY.DISBIRTH ? ['vd', 'nghe', 'nhin'][Math.floor(own(S, 0x510e527f) * 3)] : null; if (!k) return;
    S.dis = { k, lv: level(own(S, 0x3c6ef372)), a: 0 };
    log(S, k === 'vd' ? ['Bác sĩ nói chân bạn sẽ cần thêm thời gian và thêm dụng cụ. Mẹ hỏi: "Thế nó có cười không?" Bạn cười.', 'The doctor says your legs will need more time and some equipment. Your mother asks: "But does the baby laugh?" You do.'] : k === 'nghe' ? ['Tiếng cửa sập không làm bạn giật mình. Bố mẹ hiểu ra, rồi bắt đầu học nói bằng tay.', 'A door slams and you do not stir. Your parents understand, and begin learning to talk with their hands.'] : ['Bạn không nhìn theo cái xúc xắc, nhưng quay đầu đúng về phía nó kêu. Cả nhà tập nói tên mình trước khi bế bạn.', 'You do not follow the rattle with your eyes, but you turn exactly to where it sounds. The family learns to say who they are before picking you up.'], 'life');
  };
  /* sau một tai nạn nặng */
  SY.disHurt = function (S, k) { if (S.dis || S.age < 6 || !S.alive) return false; S.dis = { k: k || 'vd', lv: wpick(S, [[0, 55], [1, 38], [2, 7]], x => x[1])[0], a: S.age }; SY.enqueue(S, 'ds_sau', { t0: SY.low(SY.DIS[S.dis.k].t)[0], t1: SY.low(SY.DIS[S.dis.k].t)[1] }); return true; };
  SY.disHp = S => S.dis ? [0.5, 2.5, 5][S.dis.lv] - (S.dis.rh ? 1 : 0) : 0;
  /* những năm đầu sau thương tật rất nặng nề, rồi đời sống có nhịp mới: nghiên cứu gọi là thích nghi */
  SY.disJoy = S => { const d = S.dis; if (!d || !d.a) return 0; const y = S.age - d.a; return y >= 4 ? 0 : [14, 10, 6, 3][Math.max(0, y)] - (d.rh ? 3 : 0); };
  /* rào cản khi xin việc: ở phía nơi tuyển, giảm khi có dụng cụ phù hợp */
  SY.disOdds = S => S.dis ? -([0.03, 0.1, 0.16][S.dis.lv] * (S.dis.aid ? 0.55 : 1)) : 0;
  const NO = { nhin: ['delivery_driver', 'truck_driver', 'pilot', 'seafarer', 'flight_attendant', 'security_guard', 'electrician', 'welder', 'construction_worker', 'fisher'], nghe: ['pilot', 'seafarer', 'flight_attendant'], vd: ['construction_worker', 'general_labourer', 'warehouse_staff', 'pilot', 'flight_attendant', 'seafarer', 'fisher', 'truck_driver', 'security_guard'] };
  SY.disNo = (S, o) => !!S.dis && S.dis.lv > 0 && NO[S.dis.k].includes(o.id);
  SY.disDrive = S => !(S.dis && S.dis.k === 'nhin');
  /* trợ cấp một tháng: mức chuẩn 540.000 đồng nhân hệ số; người từ 75 tuổi đã có trợ cấp hưu trí xã hội thì chỉ hưởng mức cao hơn */
  SY.DISBASE = 540e3; const KA = [0, 1.5, 2], KC = [0, 2, 2.5];
  SY.disAid = function (S) { const d = S.dis; if (!d || !d.cert || S.jail || S.ret && S.ret.pen) return 0; return Math.round(SY.DISBASE * (S.age < 16 || S.age >= 60 ? KC : KA)[d.lv]); };
  SY.disFree = S => SY.disAid(S) > 0;
  SY.disYear = function (S, g) {
    const d = S.dis; if (!d) return;
    if (!d.a && !d.cert && S.age === 6) { d.cert = 6; if (d.lv) log(S, X('UBND xã cấp giấy xác nhận khuyết tật cho bạn, mức {l}. Gia đình nhận trợ cấp {v} một tháng và thẻ bảo hiểm y tế miễn phí.', 'The commune issues your disability certificate, level: {l}. The family receives {v} a month and you get a free health insurance card.', { l: SY.DISLV[d.lv], v: M(SY.disAid(S)) }), 'gov'); }
    const v = SY.disAid(S); if (v && S.age >= 18) { const got = (v - (S.fl.social && S.age >= 75 ? SY.LAW.socialPension : 0)) * 12; if (got > 0) { S.cash += got; S.tot.pens += got; } }
  };
  SY.addAct({ id: 'xacnhan', cat: 'pap', a: [14, 100], free: 1, if: S => !!S.dis && !S.dis.cert && !S.jail && !S.mil && !S.abroad, l: ['Xin giấy xác nhận khuyết tật', 'Apply for a disability certificate'], s: ['Miễn phí, nộp ở UBND cấp xã, kết luận trong 20 ngày làm việc', 'Free, at the commune office, decided within 20 working days'], f: (S, g) => {
    S.dis.cert = S.age; const v = SY.disAid(S); return S.dis.lv ? X('Hội đồng của xã gồm năm người, cái bàn và một ấm trà. Họ hỏi bạn làm được gì mỗi ngày, rồi ghi: mức {l}. Từ nay bạn có {v} một tháng và thẻ bảo hiểm y tế miễn phí.', 'The commune board is five people, a table and a pot of tea. They ask what you can do in a day and write: {l}. You now have {v} a month and a free health insurance card.', { l: SY.DISLV[S.dis.lv], v: M(v) }) : ['Hội đồng kết luận mức nhẹ. Mức này không có trợ cấp hằng tháng, nhưng tờ giấy vẫn có ích khi đi học, đi làm.', 'The board decides on the mild level. There is no monthly allowance at this level, but the paper still helps at school and at work.']; } });
  SY.addAct({ id: 'dungcu', cat: 'hp', a: [5, 100], if: S => !!S.dis && !S.dis.aid && !S.jail, l: ['Sắm dụng cụ trợ giúp tốt', 'Get proper equipment'], cost: S => S.age < 18 ? 0 : SY.DIS[S.dis.k].c, s: S => X('{a}. Giá là ước tính', '{a}. The price is an estimate', { a: SY.DIS[S.dis.k].aid }), f: (S, g) => {
    S.dis.aid = S.age; g.fx({ joy: 9, hp: 1 }); return S.dis.k === 'vd' ? ['Cái xe cũ rộng hơn bạn mười phân. Cái mới vừa khít. Chiều đó bạn đi một vòng quanh phố chỉ để đi.', 'The old chair was ten centimetres too wide. This one fits. That afternoon you go round the block for no reason except going.'] : S.dis.k === 'nghe' ? ['Bạn nghe thấy tiếng mưa trên mái tôn, tiếng tủ lạnh, và tiếng hàng xóm hát karaoke. Hai trong ba thứ đó rất hay.', 'You hear rain on a tin roof, the fridge, and the neighbours\' karaoke. Two of the three are lovely.'] : ['Máy tính đọc cho bạn nghe cả thư viện, với giọng hơi vội. Sau một tuần bạn chỉnh nó nhanh gấp đôi, và không ai khác theo kịp.', 'The computer reads you a whole library in a slightly hurried voice. After a week you double its speed, and nobody else can keep up.']; } });

  /* ---------- organ donation ---------- */
  SY.addAct({ id: 'hientang', cat: 'pap', a: [18, 100], free: 1, if: S => !S.jail, l: S => S.fl.hien ? ['Hủy đăng ký hiến mô, tạng', 'Cancel your organ donor registration'] : ['Đăng ký hiến mô, tạng sau khi qua đời', 'Register as an organ donor'], s: S => S.fl.hien ? X('Đã có thẻ từ năm {a} tuổi.{n}', 'You have held the card since age {a}.{n}', { a: S.fl.hien, n: S.fl.hienN ? [' Gia đình đã biết', ' Your family knows'] : [' Gia đình chưa biết', ' Your family does not know'] }) : ['Từ đủ 18 tuổi, miễn phí, đổi ý lúc nào cũng được', 'From age 18, free, and you can change your mind at any time'], f: (S, g) => {
    if (S.fl.hien) { delete S.fl.hien; delete S.fl.hienN; return ['Bạn trả lại thẻ. Không ai hỏi vì sao, và như thế là đúng.', 'You hand back the card. Nobody asks why, and that is how it should be.']; }
    S.fl.hien = S.age; g.fx({ joy: 3, rep: 1 }); return ['Tờ đơn một trang. Tấm thẻ nhỏ bằng thẻ căn cước, nằm trong ví sau ảnh chụp cả nhà. Người ở bàn nhận đơn dặn: "Nhớ nói với gia đình".', 'The form is one page. The card is the size of an ID and sits in your wallet behind the family photo. The woman at the desk says: "Remember to tell your family."']; } });
  SY.addAct({ id: 'noihien', cat: 'soc', a: [18, 100], free: 1, if: (S, g) => !!S.fl.hien && !S.fl.hienN && !S.jail && S.rel.some(r => r.alive && ['spouse', 'child', 'mother', 'father', 'sib'].includes(r.role) && r.age >= 15), l: ['Nói với gia đình về thẻ hiến tạng', 'Tell your family about the donor card'], s: ['Lúc đó họ là người ký', 'When the time comes, they are the ones who sign'], f: (S, g) => { S.fl.hienN = S.age; g.fx({ joy: 2 }); return ['Bạn nói giữa bữa cơm. Im lặng một lúc. Rồi có người bảo: "Được rồi, nhớ rồi. Giờ thì ăn đi".', 'You say it over dinner. There is a silence. Then somebody says: "All right. We will remember. Now eat."']; } });
  /* lúc qua đời. Tim, gan, thận chỉ hiến được khi chết não hoặc chết tuần hoàn trong bệnh viện, nên hiếm; giác mạc thì gần như ai cũng có thể */
  SY.orgDie = function (S) {
    if (!S.fl.hien || S.age < 18) return; const c = S.cause ? S.cause[1] : '', kin = S.rel.filter(r => r.alive && ['spouse', 'father', 'mother', 'sib'].includes(r.role) || r.alive && r.role === 'child' && r.age >= 18);
    const ok = chance(S, !kin.length ? 0.6 : S.fl.hienN ? 0.93 : 0.5); if (!ok) { S.org = { ok: 0 }; log(S, S.fl.hienN ? ['Gia đình cầm tấm thẻ hiến tạng của bạn rất lâu, và không ký được. Không ai trách họ.', 'Your family holds your donor card for a long time and cannot sign. Nobody blames them.'] : ['Trong ví bạn có tấm thẻ hiến tạng. Cả nhà chưa từng nghe bạn nhắc tới. Họ không dám quyết thay bạn.', 'There is a donor card in your wallet. Your family never heard you speak of it. They do not dare decide for you.'], 'end'); return; }
    const big = /accident|stroke/.test(c) && S.age <= 70 && chance(S, 0.35), n = big ? SY.ri(S, 4, 6) : 2; S.org = { ok: 1, n, big: big ? 1 : 0 };
    log(S, big ? X('Trước phòng mổ, cả hàng người mặc áo trắng cúi đầu. Gia đình đã ký. Đêm đó {n} người lạ, ở những thành phố khác nhau, được gọi dậy để sống tiếp.', 'Outside the operating theatre a line of people in white coats bow their heads. Your family has signed. That night {n} strangers in different cities are woken to go on living.', { n }) : ['Gia đình làm đúng điều bạn dặn. Vài tuần sau, hai người ở hai nơi khác nhau tháo băng mắt và nhìn thấy buổi sáng.', 'Your family does as you asked. A few weeks later two people in two different places take off their bandages and see the morning.'], 'end');
    if (!S.ach.includes('songtiep')) S.ach.push('songtiep');
  };
  /* người thân mất khi chưa quá già: bệnh viện hỏi gia đình */
  SY.orgAsk = function (S, r) { if (S.fl.odn || S.age < 18 || r.age < 18 || r.age > 72 || !['spouse', 'father', 'mother', 'sib'].includes(r.role) || !SY.kit.free(S) || !chance(S, 0.16)) return; S.fl.odn = 1; SY.enqueue(S, 'od_nha', { id: r.id, n: short(r.n), w0: SY.low(SY.kin(r))[0], w1: SY.low(SY.kin(r))[1] }); };
})(globalThis.SY = globalThis.SY || {});
