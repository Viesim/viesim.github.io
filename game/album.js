/* Sơ Yếu Lý Lịch: the photo album. Pure logic; the pictures are drawn in ui-album.js.
   S.alb = [{ k: cảnh, a: tuổi, y: năm, w: [{ s: giới tính, g: tuổi, l: gương mặt, n: tên }], x, n }]
   S.albs = số đếm của lần quét trước, để biết năm nay có gì mới | S.albp = { n: tên người để lại, l: ảnh } */
(function (SY) {
  'use strict';
  const { X, log, short } = SY;
  SY.ALBMAX = 44;
  /* k: [lời ghi sau ảnh, mức quan trọng 1..3] */
  const K = SY.ALBK = {
    sinh: [['Ngày đầu tiên', 'The first day'], 3], lop1: [['Ngày đầu vào lớp 1', 'First day of school'], 2], hoi: [['Hội bạn', 'The gang'], 1], tn12: [['Chia tay lớp 12', 'Leaving grade 12'], 3], dh: [['Ngày tốt nghiệp', 'Graduation day'], 3], linh: [['Ngày ra quân', 'Leaving the army'], 2], lu: [['Chuyến xuồng đêm ấy', 'The boat that night'], 3],
    viec: [['Thẻ nhân viên đầu tiên', 'The first staff card'], 2], cuoi: [['Ngày cưới', 'The wedding'], 3], con: [['Ngày con ra đời', 'The day {n} was born'], 3], nha: [['Ngôi nhà mới', 'The new house'], 2], tiem: [['Ngày khai trương', 'Opening day'], 2], pet: [['{n} về nhà', '{n} comes home'], 1], petmat: [['Tạm biệt {n}', 'Goodbye, {n}'], 2],
    nuoi: [['Ngày {n} về nhà', 'The day {n} came home'], 3], bome: [['Nhớ {n}', 'Remembering {n}'], 3], bien: [['Chuyến đi biển', 'By the sea'], 1], dien: [['Hôm ấy ai cũng vỗ tay', 'The day they all clapped'], 2], sach: [['Cuốn sách đầu tay', 'The first book'], 3], xa: [['Sân bay', 'At the airport'], 2], huu: [['Ngày nghỉ hưu', 'Retirement day'], 3], chau: [['Cháu đầu tiên', 'The first grandchild'], 3], sn: [['Sinh nhật {x} tuổi', 'Turning {x}'], 1]
  };
  K.con[0][0] = 'Ngày {n} ra đời';
  SY.albText = e => { const t = K[e.k][0]; return X(t[0], t[1], { n: e.n || '', x: e.x || '' }); };
  const face = SY.albFace = (S, r) => ({ s: r.sex, g: r.age, l: SY.relLook(S, r), n: short(r.n) });
  const near = (S, f, n) => S.rel.filter(r => r.alive && f(r)).slice(0, n);
  SY.albAdd = function (S, k, o) {
    if (!K[k]) return; o = o || {}; const l = S.alb = S.alb || [], e = { k, a: o.a === undefined ? S.age : o.a, y: S.year - (o.a === undefined ? 0 : S.age - o.a), w: (o.w || []).slice(0, 3).map(r => r.l ? r : face(S, r)) }; if (o.x !== undefined) e.x = o.x; if (o.n) e.n = o.n;
    if (K[k][1] === 1 && l.filter(q => q.k === k).length >= 5 || l.some(q => q.k === k && q.a === e.a && q.n === e.n && k !== 'con' && k !== 'nuoi')) return; l.push(e);
    if (l.length > SY.ALBMAX) { const i = l.findIndex(q => K[q.k][1] === 1), j = i >= 0 ? i : l.findIndex(q => K[q.k][1] === 2); l.splice(j >= 0 ? j : 1, 1); }
  };
  const isPa = r => r.role === 'father' || r.role === 'mother', kids = S => S.rel.filter(r => r.role === 'child'), fam = S => near(S, r => r.role === 'spouse', 1).concat(near(S, r => r.role === 'child', 2));
  const count = S => ({ deg: S.edu.deg.filter(d => ['cd', 'dh', 'ths', 'ts'].includes(d.lv)).length, wed: S.fl.weds || 0, kid: kids(S).length, home: S.assets.some(a => a.k === 'home') ? 1 : 0, biz: S.biz ? 1 : 0, ret: S.ret ? 1 : 0, gk: kids(S).some(r => (r.gc || []).length) ? 1 : 0, ab: S.abroad ? 1 : 0, job: S.job ? 1 : 0, dead: S.rel.filter(r => isPa(r) && !r.alive).length });
  /* cuối mỗi năm: có gì mới thì chụp lại */
  SY.albYear = function (S) {
    const c = count(S), o = S.albs; S.albs = c; if (S.jail) return; const add = (k, x) => SY.albAdd(S, k, x), g = SY.G(S), pa = near(S, isPa, 2);
    if (!o) {
      /* ván cũ hoặc đời nối tiếp: dựng lại vài tấm từ những gì còn nhớ được */
      if (!S.alb) { S.alb = []; if (!(S.line || []).length) add('sinh', { a: 0, w: S.age < 3 ? pa : [] }); for (const r of kids(S)) if (S.age - r.age >= 14 && r.ad === undefined) add('con', { a: S.age - r.age, n: short(r.n), w: [Object.assign(face(S, r), { g: 0 })] }); const s = near(S, r => r.role === 'spouse' && r.wed, 1)[0]; if (s && s.wed <= S.age) add('cuoi', { a: s.wed, w: [Object.assign(face(S, s), { g: Math.max(18, s.age - S.age + s.wed) })] }); S.alb.sort((a, b) => a.a - b.a); } return;
    }
    if (S.age === 6 && S.edu.grade) add('lop1', { w: pa.slice(0, 1) }); if (S.age === 18 && S.edu.exam) add('tn12', { w: SY.pals(S).length ? SY.pals(S) : near(S, r => r.role === 'friend' && Math.abs(r.age - S.age) < 4, 2) });
    if (c.deg > o.deg) add('dh', { w: pa }); if (c.job && !o.job && !(S.alb || []).some(e => e.k === 'viec')) add('viec'); if (c.wed > o.wed) { const s = near(S, r => r.role === 'spouse', 1); add('cuoi', { a: s[0] && s[0].wed && s[0].wed <= S.age ? s[0].wed : S.age, w: s }); }
    if (c.kid > o.kid) for (const r of kids(S).slice(-(c.kid - o.kid))) if (r.alive) add(r.ad === undefined ? 'con' : 'nuoi', { a: r.ad === undefined ? Math.max(0, S.age - r.age) : S.age, n: short(r.n), w: [r.ad === undefined ? Object.assign(face(S, r), { g: 0 }) : r].concat(near(S, x => x.role === 'spouse', 1)) });
    if (c.home && !o.home) add('nha', { w: fam(S).slice(0, 2), x: 2 }); if (c.biz && !o.biz && !(S.alb || []).some(e => e.k === 'tiem')) add('tiem'); if (c.ab && !o.ab) add('xa', { w: pa.slice(0, 1) }); if (c.ret && !o.ret) add('huu'); if (c.gk && !o.gk) { const r = kids(S).find(r => (r.gc || []).length), b = r.gc[0]; add('chau', { w: [{ s: b.sex, g: b.age, l: SY.lookAs(S, b, 1), n: short(b.n) }, face(S, r)] }); }
    if (c.dead > o.dead) for (const r of S.rel.filter(r => isPa(r) && !r.alive && r.dy === S.year)) add('bome', { n: short(r.n), w: [r] });
    if ([1, 10, 30, 50, 60, 70, 80, 90, 100].includes(S.age)) add('sn', { x: S.age, w: S.age < 18 ? pa : fam(S) });
  };
  /* đời sau tìm thấy cuốn album */
  SY.albGive = function (S, N) { const l = (S.alb || []).filter(e => K[e.k][1] > 1).slice(-18); if (!l.length) return; N.albp = { n: S.me.n, sex: S.me.sex, l: S.me.look, a: S.age, e: JSON.parse(JSON.stringify(l)), sec: (S.sec || []).map(x => x.k).slice(0, 1) }; };
  SY.addAct({ id: 'album', cat: 'fun', a: [1, 120], pan: 'album', free: 1, if: S => (S.alb || []).length > 0 || !!S.albp, l: ['Xem album ảnh', 'Look at the photo album'], s: S => X('{n} tấm', '{n} photos', { n: (S.alb || []).length }), f: () => null });
})(globalThis.SY = globalThis.SY || {});
