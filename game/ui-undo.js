/* Sơ Yếu Lý Lịch: go back one year. Keeps a copy of the life as it stood at the start of this year and of the year before.
   The copies sit next to the save in this browser (syll.undo) and never go anywhere else. */
(function (SY) {
  'use strict';
  const UI = SY.ui, on = UI.on, { L, btn, sheet, head, store, esc } = UI;
  let B = null, dirty = false;
  const key = S => [S.seed, S.year - S.age].join('|');
  const box = S => { const k = key(S); if (!B || B.k !== k) { const x = store.get('undo'); B = x && x.k === k && Array.isArray(x.l) ? x : { k, l: [] }; } return B; };
  /* gọi khi một năm mới vừa bắt đầu và người chơi chưa quyết định gì */
  UI.mark = S => { const b = box(S); b.l = b.l.filter(x => x.a < S.age).slice(-1).concat({ a: S.age, s: JSON.stringify(S) }); dirty = true; };
  UI.unmark = () => { B = null; dirty = false; store.del('undo'); };
  UI.undoTo = S => { const l = S ? box(S).l.filter(x => x.a < S.age) : []; return l.length ? l[l.length - 1] : null; };
  const year = SY.ageUp;
  SY.ageUp = S => { const r = year(S); if (r && S === UI.S && S.alive) UI.mark(S); return r; };
  /* bản lưu chính quan trọng hơn: hết chỗ thì bỏ bản quay lại */
  UI.save = () => { if (!UI.S) return; if (!store.set('save', UI.S)) { store.del('undo'); store.set('save', UI.S); } if (dirty && B) { dirty = false; if (!store.set('undo', B)) store.del('undo'); } };

  const did = n => L(`Đời này đã quay lại ${n} lần`, n === 1 ? 'Went back in time once' : `Went back in time ${n} times`);
  UI.undoNote = S => S.bk ? `<p class="sm mut">${did(S.bk)}</p>` : '';
  UI.panels.undo = function (S) {
    const x = UI.undoTo(S); if (!x) return sheet(head(L('Quay lại một năm', 'Go back one year'), UI.pan.from) + `<div class="in"><p>${S.age ? L('Trò chơi chỉ nhớ một năm trước. Sống thêm một năm rồi bạn quay lại được.', 'The game only remembers the year before. Live one more year and you can go back again.') : L('Bạn vừa mới sinh.', 'You have only just been born.')}</p></div>`);
    return sheet(head(L('Quay lại một năm', 'Go back one year'), UI.pan.from) + `<div class="in"><p>${esc(S.me.n)}${L(` sẽ trở về đầu năm ${x.a} tuổi.`, ` returns to the start of age ${x.a}.`)}${S.alive ? '' : L(' Bạn sẽ sống lại, và đời này được gỡ khỏi bảng xếp hạng cho tới khi kết thúc lần nữa.', ' You will be alive again, and this life leaves the ranking until it ends once more.')}</p>
      <p>${L('Mọi việc xảy ra và mọi quyết định từ lúc đó sẽ mất.', 'Everything that happened and everything you decided since then is lost.')}</p>
      <p class="sm mut">${L('Vận may vẫn như cũ: làm y hệt thì mọi chuyện diễn ra y hệt. Muốn khác thì phải chọn khác. Điểm không bị trừ, nhưng bảng xếp hạng ghi số lần quay lại.', 'Luck stays the same: do exactly the same and the same things happen. To change the outcome, choose differently. You lose no points, but the ranking shows how often you went back.')}</p></div>
      <div class="foot">${btn('undo', undefined, L(`Về năm ${x.a} tuổi`, `Return to age ${x.a}`), 'red w')}${btn('close', undefined, L('Ở lại hiện tại', 'Stay in the present'), 'alt w')}</div>`);
  };
  on.undo = () => {
    const O = UI.S, x = UI.undoTo(O); if (!x) return; const S = JSON.parse(x.s), b = box(O); b.l = b.l.filter(y => y.a <= x.a); dirty = true;
    S.bk = (O.bk || 0) + 1; if (O.goal !== undefined) S.goal = O.goal; if (O.fl.filed) { UI.unbury(O); S.fl.ended = 1; } else if (O.fl.ended) S.fl.ended = 1;
    S.log[S.log.length - 1].i.unshift({ t: ['Bạn có cảm giác rất rõ là mình đã sống năm nay rồi.', 'You have a very clear feeling that you have already lived this year.'], k: 'life' });
    SY.kinFix(S); UI.put(S); if (!S.q.length) UI.toast(L(`Bạn đang ở đầu năm ${S.age} tuổi.`, `You are at the start of age ${S.age}.`));
  };
})(globalThis.SY = globalThis.SY || {});
