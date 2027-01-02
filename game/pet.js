/* Sơ Yếu Lý Lịch: dogs and cats. Pure logic.
   S.pet = [{ id, k: 'cho'|'meo', n, a: tuổi, hp, c: độ quấn, v: tuổi bạn lúc tiêm dại gần nhất, tr: đã triệt sản, mz: có rọ mõm và dây dắt, by: id đứa con được tặng }]
   S.ptd = [{ k, n, a, y }] những con đã mất
   Giá nhận nuôi, tiền ăn, thú y, tuổi thọ, khả năng ốm là ước tính. Mức phạt theo Nghị định 204/2026/NĐ-CP. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, rn, ri, rnd, short } = SY, T = 1e6, spare = S => S.cash + S.inv.dep;
  SY.PETK = { cho: { t: ['Chó', 'Dog'], n: ['con chó', 'the dog'], buy: 5 * T, food: 7 * T, lo: 11, hi: 16 }, meo: { t: ['Mèo', 'Cat'], n: ['con mèo', 'the cat'], buy: 3 * T, food: 6 * T, lo: 12, hi: 18 } };
  const K = SY.PETK, NM = { cho: ['Mực', 'Vàng', 'Ki', 'Lu', 'Đốm', 'Vện', 'Gấu', 'Bin', 'Ngô', 'Đậu'], meo: ['Mướp', 'Mun', 'Bông', 'Mít', 'Sữa', 'Na', 'Cam', 'Khoai', 'Miu', 'Nếp'] };
  SY.PETMAX = 3; SY.PETV = 0.2 * T; SY.PETCHK = 0.8 * T; SY.PETTR = 1.5 * T; SY.PETRES = 0.5 * T; SY.PETGEAR = 0.3 * T;
  const pets = SY.pets = S => S.pet || [], away = S => !!(S.jail || S.mil || S.abroad || SY.wayOut(S)), kid = S => S.age < 18;
  SY.petKid = (S, f) => S.rel.forEach(r => { if (SY.kidHere(S, r) && r.age >= 2 && r.age < 18) f(r); });

  SY.petAdd = function (S, k, o) { S.ptid = (S.ptid || 0) + 1; const used = pets(S).concat(S.ptd || []).map(x => x.n), free = NM[k].filter(n => !used.includes(n)), x = Object.assign({ id: S.ptid, k, n: pick(S, free.length ? free : NM[k]), a: 0, hp: 85, c: 50, v: -9, tr: 0, mz: 0 }, o); (S.pet = S.pet || []).push(x); SY.albAdd(S, 'pet', { x: k, n: x.n }); SY.G(S).ach('thucung'); return x; };
  SY.petOff = function (S, k, how) {
    if (away(S)) return ['Không làm được lúc này', 'Not possible right now']; if (S.age < 6) return X('Từ {n} tuổi', 'From age {n}', { n: 6 }); if (pets(S).length >= SY.PETMAX) return ['Nhà hết chỗ rồi', 'The house is full']; if (S.yr.pet) return ['Mỗi năm một con', 'One a year'];
    const v = how === 'cuu' ? SY.PETRES : K[k].buy; return !kid(S) && spare(S) < v ? ['Không đủ tiền', 'Not enough money'] : null;
  };
  SY.petTake = function (S, k, how) {
    if (!K[k] || SY.petOff(S, k, how) || S.q.length) return null; const g = SY.G(S); S.yr.pet = 1; S.d = {}; let t;
    if (kid(S) && !chance(S, how === 'cuu' ? 0.65 : 0.4)) { g.fx({ joy: -3 }); t = ['Bố mẹ nói: "Con nuôi nổi cái cây chưa?". Cái cây trên bàn bạn đã chết từ tháng trước.', 'Your parents ask: "Can you keep a plant alive yet?" The one on your desk died last month.']; }
    else {
      if (!kid(S)) g.pay(how === 'cuu' ? SY.PETRES : K[k].buy); const x = SY.petAdd(S, k, how === 'cuu' ? { a: ri(S, 1, 4), hp: ri(S, 58, 80), c: ri(S, 30, 50) } : {}); g.fx({ joy: 7 }); SY.petKid(S, r => { SY.kidUp(r).j = clamp(SY.kidUp(r).j + 6); g.bond(r, 3); });
      t = how === 'cuu' ? X('Ở trạm cứu hộ, {k} gầy nhất nhìn bạn rồi quay đi. Bạn chọn đúng con đó. Nó tên là {n}.', 'At the rescue centre {e} with the thinnest ribs looks at you and turns away. You choose that one. Its name is {n}.', { k: K[k].n[0], e: K[k].n[1], n: x.n }) : X('Bạn đón {n} về. Đêm đầu nó khóc, đêm thứ hai nó ngủ trên dép của bạn.', 'You bring {n} home. It cries the first night and sleeps on your slipper the second.', { n: x.n });
    }
    const d = S.d; S.d = null; log(S, t, 'life'); return { t, d };
  };
  /* tiền ăn, cát, sữa tắm: nhà lo khi bạn chưa đủ 18 tuổi */
  SY.petCost = S => away(S) ? 0 : pets(S).reduce((s, x) => s + K[x.k].food, 0);

  SY.petActs = function (S, x) {
    const k = i => away(S) ? ['Không làm được lúc này', 'Not possible right now'] : S.yr['pt' + x.id + i] ? ['Đã làm năm nay', 'Done this year'] : null, poor = v => !kid(S) && spare(S) < v ? ['Không đủ tiền', 'Not enough money'] : null, vac = S.age - x.v < 1;
    return [
      { id: 'choi', l: x.k === 'cho' ? ['Dắt đi dạo mỗi chiều', 'Walk it every evening'] : ['Chơi với nó mỗi tối', 'Play with it every night'], s: ['Quấn bạn hơn, bạn cũng khỏe hơn', 'It bonds with you, and you feel better too'], off: k('choi') },
      { id: 'tiem', l: ['Tiêm phòng dại', 'Rabies vaccination'], s: vac ? ['Năm nay đã tiêm', 'Done for this year'] : ['Bắt buộc. Không tiêm bị phạt 1 đến 2 triệu', 'Required by law. Skipping it brings a fine of 1 to 2m'], cost: SY.PETV, off: vac ? ['Năm nay đã tiêm', 'Done for this year'] : k('tiem') || poor(SY.PETV) },
      { id: 'kham', l: ['Khám thú y', 'Vet check-up'], s: ['Thấy bệnh sớm, sống lâu hơn', 'Finds trouble early and adds years'], cost: SY.PETCHK, off: k('kham') || poor(SY.PETCHK) },
      x.k === 'cho' && !x.mz && { id: 'ro', l: ['Mua rọ mõm và dây dắt', 'Buy a muzzle and a lead'], s: ['Ra nơi công cộng phải có', 'Required in public places'], cost: SY.PETGEAR, off: k('ro') || poor(SY.PETGEAR) },
      !x.tr && { id: 'triet', l: ['Triệt sản', 'Have it neutered'], s: ['Khỏe hơn, ít bỏ nhà đi', 'Healthier and less likely to wander off'], cost: SY.PETTR, off: k('triet') || poor(SY.PETTR) }
    ].filter(Boolean);
  };
  SY.doPet = function (S, pid, id) {
    const x = pets(S).find(p => p.id === +pid), a = x && SY.petActs(S, x).find(q => q.id === id), g = SY.G(S); if (!a || a.off || S.q.length) return null; S.yr['pt' + x.id + id] = 1; S.d = {}; if (a.cost && !kid(S)) g.pay(a.cost); let t; const n = x.n;
    if (id === 'choi') { x.c = clamp(x.c + 11); x.hp = clamp(x.hp + 2); g.fx({ joy: 3, hp: x.k === 'cho' ? 1.5 : 0 }); if (S.bn) S.bn = clamp(S.bn - 4); SY.petKid(S, r => { SY.kidUp(r).j = clamp(SY.kidUp(r).j + 2); }); t = pick(S, x.k === 'cho' ? [X('{n} quen hết các gốc cây trong khu. Bạn quen hết chủ của những con chó khác.', '{n} knows every tree in the area. You know the owner of every other dog.', { n }), X('{n} kéo bạn chạy một vòng hồ. Ai dắt ai thì chưa rõ.', '{n} pulls you once around the lake. It is unclear who is walking whom.', { n })] : [X('{n} bỏ qua món đồ chơi 200 nghìn và chơi với cái hộp đựng nó.', '{n} ignores the 200,000 toy and plays with the box it came in.', { n }), X('{n} nằm lên bàn phím đúng lúc bạn định làm thêm giờ.', '{n} lies down on the keyboard just as you plan to work late.', { n })]); }
    else if (id === 'tiem') { x.v = S.age; t = X('{n} tiêm xong thì giận bạn nửa ngày. Sổ tiêm có thêm một con dấu.', 'After the jab {n} sulks for half a day. The record gains one more stamp.', { n }); }
    else if (id === 'kham') { x.hp = clamp(x.hp + (x.ill ? 12 : 6)); x.ill = 0; t = X('Bác sĩ thú y bảo {n} thừa nửa cân. {n} không đồng ý.', 'The vet says {n} is half a kilo overweight. {n} disagrees.', { n }); }
    else if (id === 'ro') { x.mz = 1; t = X('{n} đeo rọ mõm với vẻ mặt của người bị kiện oan. Cả khu đi bộ yên tâm hơn.', '{n} wears the muzzle like someone falsely accused. The whole street walks more easily.', { n }); g.fx({ rep: 1 }); }
    else { x.tr = 1; x.hp = clamp(x.hp + 4); t = X('{n} về nhà với cái loa quanh cổ và đâm vào mọi cánh cửa.', '{n} comes home in a plastic cone and walks into every door.', { n }); }
    const d = S.d; S.d = null; log(S, t, 'life'); return { t, d };
  };

  /* ---------- each year ---------- */
  SY.petDie = function (S, x, why) {
    const g = SY.G(S); S.pet = S.pet.filter(p => p !== x); (S.ptd = S.ptd || []).push({ k: x.k, n: x.n, a: x.a, y: S.year }); g.fx({ joy: -(4 + x.c / 10) }); S.d = null; SY.petKid(S, r => { SY.kidUp(r).j = clamp(SY.kidUp(r).j - 4); });
    if (!away(S) && S.q.length < 2) SY.enqueue(S, 'pet_mat', { n: x.n, a: x.a, k: x.k, t: K[x.k].n }); else log(S, X('{n} đã mất, {a} tuổi. Người nhà báo cho bạn qua điện thoại.', '{n} has died, aged {a}. Your family tells you over the phone.', { n: x.n, a: x.a }), 'loss'); SY.albAdd(S, 'petmat', { x: x.k, n: x.n });
  };
  SY.petYear = function (S, g) {
    if (!pets(S).length) return; const no = away(S), care = !no || !!g.partner || !!g.parent();
    for (const x of pets(S).slice()) {
      x.a++; const P = K[x.k]; x.c = clamp(x.c + (no ? -8 : 1.5)); x.hp = clamp(x.hp - (x.a > 7 ? 2.4 : 0.5) - (x.a > 11 ? 2 : 0) + rn(S) * 2 - (S.age - x.v > 2 ? 1 : 0) - (x.ill ? 9 : 0) + (x.tr ? 0.3 : 0));
      if (!care) { S.pet = S.pet.filter(p => p !== x); log(S, X('Bạn phải gửi {n} cho người quen nuôi hẳn.', 'You have to give {n} to someone you know, for good.', { n: x.n }), 'loss'); g.fx({ joy: -5 }); S.d = null; continue; }
      if (x.a >= P.hi || x.hp < 12 || x.a >= P.lo - 2 && chance(S, clamp(0.07 + (x.a - P.lo) * 0.09 + (45 - x.hp) / 180, 0.02, 0.85))) { SY.petDie(S, x); continue; }
      if (no) continue; if (x.c > 45) g.fx({ joy: 1.2 }); S.d = null;
      if (S.q.length > 1) continue; const vf = ri(S, 10, 20) * 1e5;
      if (!x.ill && chance(S, x.a > 8 ? 0.16 : 0.05)) { x.ill = 1; SY.enqueue(S, 'pet_om', { i: x.id, n: x.n, t: P.n }); }
      else if (!kid(S) && S.age - x.v > 1 && chance(S, 0.09)) SY.enqueue(S, 'pet_phat', { i: x.id, n: x.n, w: 'v', v: vf, V: M(vf) });
      else if (!kid(S) && x.k === 'cho' && !x.mz && chance(S, 0.08)) SY.enqueue(S, 'pet_phat', { i: x.id, n: x.n, w: 'm', v: vf, V: M(vf) });
    }
  };
  SY.addAct({ id: 'thucung', cat: 'fun', a: [6, 110], pan: 'pets', free: 1, if: S => !S.jail && !S.mil && !S.abroad, l: ['Thú cưng', 'Pets'], s: S => pets(S).length ? X('{n}', '{n}', { n: pets(S).map(x => x.n).join(', ') }) : ['Nhận nuôi chó hoặc mèo', 'Adopt a dog or a cat'], f: () => null });
})(globalThis.SY = globalThis.SY || {});
