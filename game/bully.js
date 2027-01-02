/* Sơ Yếu Lý Lịch: school bullying, and what it leaves behind. Pure logic.
   S.bl = { v: từng bị bắt nạt 0.., b: từng bắt nạt người khác 0.., w: từng đứng nhìn 0.., ok: tuổi đã thôi mang theo, n: tên người bắt nạt, t: tên người bị bạn bắt nạt }
   Mức ảnh hưởng về sau là thông số trò chơi. Hình thức kỷ luật học sinh: Thông tư 19/2025/TT-BGDĐT. */
(function (SY) {
  'use strict';
  const { log, chance } = SY, of = S => S.bl || (S.bl = { v: 0, b: 0, w: 0 });
  SY.blAdd = (S, k, n) => { const b = of(S); b[k] = Math.max(0, b[k] + n); return b; };
  /* vết cũ: người từng bị bắt nạt nhiều mang theo tới khi được giúp, nhẹ dần sau 40 tuổi */
  SY.blHurt = S => S.bl && S.bl.v >= 2 && S.bl.ok === undefined && S.age < 45;
  SY.blYear = function (S, g) {
    if (!S.bl) return; if (SY.blHurt(S)) { g.fx({ joy: -Math.min(3, S.bl.v) * (S.age < 18 ? 1 : 0.6) }); S.d = null; if (S.age === 24 && chance(S, 0.8)) log(S, ['Mỗi khi có tiếng cười sau lưng, bạn vẫn quay lại xem có phải họ cười mình không. Bạn đã ra trường từ lâu.', 'Whenever there is laughter behind you, you still turn to see if it is about you. You left school years ago.'], 'life'); }
    if (S.bl.b >= 2 && S.bl.ok === undefined && S.age >= 18) { g.fx({ rep: -0.6 }); S.d = null; }
  };
  const heal = S => { S.bl.ok = S.age; };
  SY.addAct({ id: 'tamly', cat: 'hp', a: [10, 60], if: S => SY.blHurt(S), cost: S => S.age < 18 ? 0 : 4e6, l: S => S.age < 18 ? ['Tìm phòng tư vấn của trường', 'Go to the school counsellor'] : ['Gặp chuyên gia tâm lý về chuyện hồi đi học', 'See a therapist about your school days'], s: S => S.age < 18 ? ['Miễn phí, và người ta chỉ ngồi nghe', 'Free, and somebody simply listens'] : ['Chi phí ước tính. Chuyện cũ thôi kéo tinh thần xuống mỗi năm', 'Cost is an estimate. The past stops dragging your mood down each year'],
    f: (S, g) => { if (g.chance(S.age < 18 ? 0.5 : 0.65)) { heal(S); g.fx({ joy: 9 }); return ['Bạn kể hết, lần đầu tiên, từ đầu. Người ngồi đối diện không hỏi "sao em không đánh lại". Bạn ra về, và thấy vai mình nhẹ.', 'You tell it all, for the first time, from the start. The person across from you does not ask why you never hit back. You walk out with lighter shoulders.']; } g.fx({ joy: 3 }); return ['Hôm nay bạn mới nói được về thời tiết và món căng tin. Người ta bảo thế cũng là bắt đầu rồi.', 'Today you only managed the weather and the canteen food. They say that counts as a start.']; } });
})(globalThis.SY = globalThis.SY || {});
