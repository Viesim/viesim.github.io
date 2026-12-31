/* Sơ Yếu Lý Lịch: one picture of a finished life, to save or share. Drawn on this device, nothing is sent anywhere. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { L, esc, btn, sheet, head } = UI, W = 1080, H = 1350;
  let file = null;
  /* chữ trên ảnh: [nhãn, nội dung] */
  SY.cardLines = function (S, k) {
    const X = SY.X, h = S.hist.filter(x => !['os', 'nt'].includes(x.k) || x.w).map(x => ({ x, n: (x.z === null || x.z === undefined ? S.age : x.z) - x.a })).sort((a, b) => b.n - a.n)[0], ch = S.rel.filter(r => r.role === 'child').length, wed = S.rel.some(r => r.role === 'spouse') || S.fl.weds;
    const job = h ? SY.histLine(h.x)[0] : ['Chưa kịp đi làm', 'Never got to work'], yrs = h ? Math.max(1, h.n) : 0;
    return [
      [['Nghề lâu nhất', 'Longest job'], h ? X('{j}, {n} năm', '{j}, {n} ' + (yrs > 1 ? 'years' : 'year'), { j: job, n: yrs }) : job],
      [['Gia đình', 'Family'], X('{w}, {c}', '{w}, {c}', { w: wed ? ['Từng lập gia đình', 'Married'] : ['Không lập gia đình', 'Never married'], c: ch ? X('{n} con', ch > 1 ? '{n} children' : '{n} child', { n: ch }) : ['không có con', 'no children'] })],
      [['Tài sản để lại', 'Estate'], SY.M(SY.netWorth(S))],
      [['Điểm cuộc đời', 'Life score'], [SY.score(S).n + '/1000', SY.score(S).n + '/1000']]
    ].map(r => [r[0][k], r[1][k]]);
  };
  function wrap(c, s, w, max) { const out = []; let l = ''; for (const x of s.split(' ')) { const n = l ? l + ' ' + x : x; if (c.measureText(n).width > w && l) { out.push(l); l = x; } else l = n; } out.push(l); if (out.length > max) { out.length = max; out[max - 1] = out[max - 1].replace(/[\s,.]*\S*$/, '') + '…'; } return out; }
  const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
  async function paint(S, k) {
    const cv = document.createElement('canvas'); if (!cv.getContext) return null; cv.width = W; cv.height = H; const c = cv.getContext('2d'), hand = '"Playwrite VN", "Segoe Script", cursive', body = '"Be Vietnam Pro", system-ui, sans-serif';
    try { await Promise.all([document.fonts.load('60px "Playwrite VN"', 'Sơ Yếu Lý Lịch'), document.fonts.load('700 40px "Be Vietnam Pro"', 'Điểm'), document.fonts.load('400 40px "Be Vietnam Pro"', 'Điểm')]); } catch (e) { /* phông dự phòng vẫn đọc được */ }
    const text = (s, x, y, f, col, al) => { c.font = f; c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(s, x, y); };
    c.fillStyle = '#fcfcff'; c.fillRect(0, 0, W, H);
    for (const [st, a] of [[18, .1], [72, .3]]) { c.strokeStyle = `rgba(112,88,196,${a})`; c.lineWidth = 1.5; c.beginPath(); for (let i = st; i < W; i += st) { c.moveTo(i, 0); c.lineTo(i, H); } for (let i = st; i < H; i += st) { c.moveTo(0, i); c.lineTo(W, i); } c.stroke(); }
    c.fillStyle = '#ffffff'; c.strokeStyle = '#d8d1ee'; c.lineWidth = 3; c.beginPath(); c.rect(56, 56, W - 112, H - 112); c.fill(); c.stroke();
    text('Sơ Yếu Lý Lịch', W / 2, 168, `62px ${hand}`, '#45289a', 'center');
    /* ảnh thẻ 3x4 */
    c.fillStyle = '#3f86c9'; c.fillRect(110, 246, 252, 336); try { let s = SY.myFace(S); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); s = s.replace(/<svg([^>]*)>/, (m, a) => /\swidth=/.test(a) ? m : `<svg${a} width="252" height="336">`); c.drawImage(await load(s), 110, 246, 252, 336); } catch (e) { /* không vẽ được thì để nền xanh */ }
    c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.strokeRect(110, 246, 252, 336); c.strokeStyle = '#d8d1ee'; c.lineWidth = 2; c.strokeRect(104, 240, 264, 348);
    const e = SY.ending(S), x = 410, w = W - 110 - x; let y = 296;
    c.font = `700 46px ${body}`; for (const l of wrap(c, S.me.n, w, 2)) { text(l, x, y, `700 46px ${body}`, '#282240'); y += 56; }
    text(`${S.year - S.age} ${k ? 'to' : 'đến'} ${S.year}, ${k ? 'aged ' + S.age : S.age + ' tuổi'}`, x, y, `400 32px ${body}`, '#635b7e'); y += 72;
    c.font = `700 40px ${body}`; for (const l of wrap(c, e.t[k], w, 2)) { text(l, x, y, `700 40px ${body}`, '#c01f2d'); y += 50; }
    y = 650; c.font = `400 34px ${body}`; for (const l of wrap(c, e.d[k], W - 220, 3)) { text(l, 110, y, `400 34px ${body}`, '#282240'); y += 48; }
    y = Math.max(y + 22, 790); for (const [a, b] of SY.cardLines(S, k)) { c.strokeStyle = '#d8d1ee'; c.lineWidth = 2; c.beginPath(); c.moveTo(110, y - 44); c.lineTo(W - 110, y - 44); c.stroke(); text(a, 110, y, `400 30px ${body}`, '#635b7e'); c.font = `700 32px ${body}`; const ls = wrap(c, b, W - 220 - 270, 2); ls.forEach((l, i) => text(l, W - 110, y + i * 40, `700 32px ${body}`, '#282240', 'right')); y += 78 + (ls.length - 1) * 40; }
    /* con dấu */
    c.save(); c.translate(W - 190, H - 178); c.rotate(-0.2); c.globalAlpha = .85; c.strokeStyle = '#c01f2d'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 66, 0, 7); c.stroke(); text(k ? 'FILE' : 'ĐÃ', 0, -4, `800 30px ${body}`, '#c01f2d', 'center'); text(k ? 'CLOSED' : 'KHAI', 0, 30, `800 ${k ? 24 : 30}px ${body}`, '#c01f2d', 'center'); c.restore();
    text(k ? 'Live your own at viesim.github.io' : 'Sống thử một đời ở viesim.github.io', 110, H - 160, `700 32px ${body}`, '#45289a'); text(SY.FORMNOTE[k], 110, H - 112, `400 25px ${body}`, '#635b7e');
    return cv;
  }
  UI.paintCard = paint;
  P.card = function (S) {
    file = null; const k = UI.k;
    UI.after = () => { paint(S, k).then(cv => { const b = document.getElementById('cardbox'); if (!cv || !b || UI.k !== k) return; const u = cv.toDataURL('image/png'); b.innerHTML = `<img src="${u}" width="${W}" height="${H}" alt="${esc(S.me.n)}, ${esc(SY.ending(S).t[k])}">`; cv.toBlob(x => { if (x) file = x; }, 'image/png'); }).catch(() => { const b = document.getElementById('cardbox'); if (b) b.textContent = k ? 'The picture could not be drawn on this browser.' : 'Trình duyệt này không vẽ được ảnh.'; }); };
    return sheet(head(L('Ảnh kỷ niệm', 'Life card')) + `<div class="in"><div id="cardbox" class="card" role="status">${L('Đang vẽ...', 'Drawing...')}</div><p class="sm mut" style="margin-top:10px">${L('Ảnh được vẽ ngay trên máy bạn, không gửi đi đâu. Nếu nút lưu không chạy, giữ tay vào ảnh rồi chọn lưu.', 'The picture is drawn on your device and sent nowhere. If the save button does nothing, press and hold the picture to save it.')}</p></div><div class="foot">${btn('cardshare', undefined, L('Chia sẻ', 'Share'), 'red w')}${btn('cardsave', undefined, L('Lưu ảnh', 'Save the picture'), 'alt w')}</div>`, 1);
  };
  const name = 'so-yeu-ly-lich.png', wait = () => UI.toast(L('Ảnh chưa vẽ xong, thử lại sau một giây.', 'The picture is not ready yet. Try again in a second.'));
  const save = () => { const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  on.cardsave = () => { if (!file) return wait(); try { save(); UI.toast(L('Đã gửi ảnh tới mục tải về.', 'The picture was sent to your downloads.')); } catch (e) { UI.toast(L('Giữ tay vào ảnh rồi chọn lưu.', 'Press and hold the picture to save it.')); } };
  on.cardshare = () => {
    if (!file) return wait(); let f = null; try { f = new File([file], name, { type: 'image/png' }); } catch (e) { /* trình duyệt cũ */ }
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e && e.name !== 'AbortError') on.cardsave(); }); else on.cardsave();
  };
})(globalThis.SY = globalThis.SY || {});
