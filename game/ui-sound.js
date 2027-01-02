/* Sơ Yếu Lý Lịch: sound. A stamp each year and a few soft notes for the big moments, made on the spot with Web Audio.
   No sound files are loaded. The switch is in the menu and is remembered on this device (syll.snd). */
(function (SY) {
  'use strict';
  const UI = SY.ui, on = UI.on, { L, store } = UI, A = UI.snd = { on: store.get('snd') !== 0, last: '' };
  let x = null;
  const ctx = () => { if (x) return x; const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return null; try { x = new K(); } catch (e) { return null; } return x; };
  /* một nốt: tần số đầu, tần số cuối, bắt đầu sau bao lâu, dài bao lâu, độ to */
  const note = (c, f, z, at, len, vol, type) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (z !== f) o.frequency.exponentialRampToValueAtTime(z, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + 0.02); };
  /* tiếng giấy bị ép: một chút nhiễu trắng qua bộ lọc thông thấp */
  const thud = (c, at, vol) => { const n = Math.floor(c.sampleRate * 0.07), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + at); };
  const S = {
    stamp: c => { thud(c, 0, 0.5); note(c, 150, 52, 0, 0.13, 0.32); },
    good: c => { note(c, 523, 523, 0, 0.22, 0.07); note(c, 659, 659, 0.09, 0.3, 0.07); },
    bad: c => { note(c, 262, 247, 0, 0.3, 0.08, 'triangle'); note(c, 196, 185, 0.14, 0.4, 0.08, 'triangle'); },
    joy: c => [523, 659, 784, 1047].forEach((f, i) => note(c, f, f, i * 0.1, 0.5, 0.07)),
    gate: c => { thud(c, 0, 0.7); note(c, 98, 92, 0.02, 0.9, 0.2, 'triangle'); note(c, 65, 62, 0.25, 1.1, 0.2, 'triangle'); },
    bell: c => { [392, 784, 1176].forEach((f, i) => note(c, f, f * 0.998, 0, 2.4 - i * 0.6, 0.09 / (i + 1))); note(c, 294, 293, 0.7, 2.6, 0.07); }
  };
  A.play = k => { if (!A.on || !S[k]) return; A.last = k; const c = ctx(); if (!c) return; try { if (c.state === 'suspended') c.resume(); S[k](c); } catch (e) { /* thiết bị không phát được thì im lặng */ } };
  /* so trước và sau một lần bấm để biết có chuyện lớn hay không */
  const at = () => { const s = UI.S; return s ? { a: s.alive, j: !!s.jail, n: s.ach.length, k: s.rel.filter(r => r.role === 'child').length, m: s.rel.some(r => r.role === 'spouse' && r.alive) } : null; };
  A.pick = (b, e, d) => { if (!b || !e) return null; if (b.a && !e.a) return 'bell'; if (!b.j && e.j) return 'gate'; if (e.k > b.k || !b.m && e.m || e.n > b.n) return 'joy'; if (!d) return null; const v = (d.joy || 0) + (d.rep || 0) * 0.5 + (d.hp || 0) + Math.max(-8, Math.min(8, (d.cash || 0) / 2e7)); return v >= 4 ? 'good' : v <= -6 ? 'bad' : null; };
  const wrap = (k, first) => { const f = on[k]; on[k] = (v, el) => { const b = at(); if (first) A.play(first); const r = f(v, el), big = A.pick(b, at(), k === 'pick' && UI.res ? UI.res.delta : null); if (big) A.play(big); return r; }; };
  wrap('age', 'stamp'); wrap('skip', 'stamp'); wrap('pick');
  on.snd = () => { A.on = !A.on; store.set('snd', A.on ? 1 : 0); UI.draw(); if (A.on) A.play('stamp'); };
  UI.sndRow = () => ['snd', '', A.on ? L('Tắt âm thanh', 'Turn sound off') : L('Bật âm thanh', 'Turn sound on')];
})(globalThis.SY = globalThis.SY || {});
