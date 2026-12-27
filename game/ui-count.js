/* Sơ Yếu Lý Lịch: counts visits, lives started and lives finished with GoatCounter (goatcounter.com).
   Only the name of the event goes out, never the character, the choices or the save. Only the real site counts:
   copies, tests and localhost send nothing. If the service is blocked or down, the game carries on without it. */
(function (SY) {
  'use strict';
  const UI = SY.ui, C = UI.count = { code: 'nghiadeptrai', host: 'viesim.github.io', n: null, p: 0 };
  const loc = () => globalThis.location || {}, live = () => !!C.code && loc().hostname === C.host, base = () => 'https://' + C.code + '.goatcounter.com/count';
  C.url = (p, o) => base() + '?' + Object.entries(Object.assign({ p }, o, { rnd: Date.now().toString(36) })).filter(x => x[1]).map(x => x[0] + '=' + encodeURIComponent(x[1])).join('&');
  const send = u => { try { if (!navigator.sendBeacon || !navigator.sendBeacon(u)) new Image().src = u; } catch (e) { /* chặn hoặc mất mạng: bỏ qua */ } };
  /* ns: mỗi đời là một lượt, kể cả khi một người chơi nhiều đời liền */
  /* GoatCounter giữ tạm số công khai tới 4 tiếng. Máy này nhớ số lớn nhất từng thấy, cộng các đời vừa bắt đầu tại đây, cho tới khi số công khai đuổi kịp */
  const seen = v => { try { if (v) localStorage.setItem('syll.lives', v); return +localStorage.getItem('syll.lives') || 0; } catch (e) { return 0; } };
  UI.hit = ev => { if (!live()) return; if (ev === 'life-start') { if (C.n) seen(++C.n); else C.p++; } send(C.url(ev, { t: ev === 'life-end' ? 'Life finished' : 'Life started', e: 'true', ns: 'true' })); };
  /* dòng đếm trên trang bìa: chỉ hiện khi chủ trang bật số đếm công khai trong GoatCounter */
  UI.lives = () => C.n ? `<p class="sm mut" style="text-align:center">${UI.L(C.n.toLocaleString('vi-VN') + ' cuộc đời đã được khai sinh', C.n.toLocaleString('en-US') + (C.n === 1 ? ' life' : ' lives') + ' registered so far')}</p>` : '';
  C.load = async function () {
    if (!live()) return;
    send(C.url(loc().pathname, { t: 'Sơ Yếu Lý Lịch', r: document.referrer }));
    try { const r = await fetch(base() + 'er/life-start.json', { credentials: 'omit' }); if (!r.ok) return; const n = +String((await r.json()).count).replace(/\D/g, ''); C.n = n ? Math.max(n + C.p, seen()) : null; C.p = 0; seen(C.n); if (C.n && !UI.S && !UI.pan) UI.draw(); } catch (e) { /* không có số đếm thì thôi */ }
  };
})(globalThis.SY = globalThis.SY || {});
