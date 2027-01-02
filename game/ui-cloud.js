/* Sơ Yếu Lý Lịch: save codes. Puts a life online so that it can be continued on another device (server/worker.js).
   The save is zipped and encrypted here, with a key made from the code. The server gets neither the code nor anything readable.
   Nothing is sent until the player presses a button, or switches on saving by itself every few years. With C.url empty the whole feature is off and no screen mentions it. */
(function (SY) {
  'use strict';
  const UI = SY.ui, on = UI.on, { L, btn, sheet, head, store, esc, at } = UI;
  const C = UI.cloud = { url: 'https://so-yeu-ly-lich.viesim.workers.dev', host: 'viesim.github.io' };
  const B = { busy: '', msg: '', bad: 0, typed: '', got: null, clash: 0 };   // trạng thái của tờ này, không thuộc bản lưu
  const local = /^http:\/\/localhost[:/]/;
  const live = C.live = () => !!C.url && ((globalThis.location || {}).hostname === C.host || local.test(C.url));

  /* ---------- the code: 12 signs, 60 random bits, no letters that look like digits ---------- */
  const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', show = c => c.replace(/(.{4})(?=.)/g, '$1-');
  C.make = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => SIGNS[b & 31]).join('');
  C.read = s => { const c = String(s).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[\s.\-\u2010-\u2015]/g, ''); return c.length === 12 && [...c].every(x => SIGNS.includes(x)) ? c : null; };
  /* one slow step gives both the address on the server and the key, so an address tells nobody the key */
  C.keys = async code => {
    const te = new TextEncoder(), k = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('so-yeu-ly-lich save 1'), iterations: 200000 }, k, 512));
    return { id: [...b.slice(0, 32)].map(x => x.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', b.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
  };
  const LIMIT = 5e6;
  const through = async (bytes, s, max) => {
    const r = new Blob([bytes]).stream().pipeThrough(s).getReader(), out = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel(); throw new Error('bad'); } out.push(value); }
    return new Blob(out).arrayBuffer();
  };
  C.pack = async (o, key) => { const iv = crypto.getRandomValues(new Uint8Array(12)), z = await through(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('gzip'), 1e9); return new Blob([iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, z)]).arrayBuffer(); };
  C.unpack = async (buf, key) => { const b = new Uint8Array(buf), z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)); return JSON.parse(new TextDecoder().decode(await through(z, new DecompressionStream('gzip'), LIMIT))); };

  /* ---------- a code can come from a stranger, so nothing inside it is trusted ---------- */
  function clean(x, d) {
    if (typeof x === 'string') { let n = 0; return x.replace(/[<>]/g, '').replace(/"/g, () => n++ % 2 ? '”' : '“'); }
    if (!x || typeof x !== 'object') return x;
    if (d > 40) throw new Error('bad');
    if (Array.isArray(x)) return x.map(y => clean(y, d + 1));
    const o = {}; for (const k of Object.keys(x)) { if (/[<>"]/.test(k) || k === '__proto__') throw new Error('bad'); o[k] = clean(x[k], d + 1); } return o;
  }
  const num = v => typeof v === 'number' && Number.isFinite(v), map = v => !!v && typeof v === 'object' && !Array.isArray(v), pair = v => Array.isArray(v) && v.length === 2 && v.every(s => typeof s === 'string');
  C.check = o => {
    o = clean(o, 0); if (!map(o) || o.v !== 1 || !num(o.t)) throw new Error('bad');
    const S = o.S, g = o.gal;
    if (S) {
      if (!map(S) || S.v !== 1 || !map(S.me) || typeof S.me.n !== 'string' || !['seed', 'year', 'age', 'cash', 'r'].every(k => num(S[k])) || typeof S.alive !== 'boolean') throw new Error('bad');
      if (!['st', 'fl', 'fam', 'edu', 'seen', 'yr', 'inv', 'mk'].every(k => map(S[k])) || !['log', 'q', 'rel', 'ach', 'assets', 'loans'].every(k => Array.isArray(S[k]))) throw new Error('bad');
      if (!Object.values(S.st).every(num) || !S.log.length || !S.log.every(y => map(y) && num(y.a) && num(y.y) && Array.isArray(y.i) && y.i.every(i => map(i) && pair(i.t)))) throw new Error('bad');
    } else o.S = null;
    const count = m => map(m) ? Object.fromEntries(Object.entries(m).filter(x => num(x[1]))) : {};
    o.gal = map(g) ? { e: count(g.e), a: count(g.a), l: (Array.isArray(g.l) ? g.l : []).filter(x => map(x) && typeof x.n === 'string' && num(x.a) && typeof x.e === 'string' && (x.s === undefined || num(x.s)) && (x.b === undefined || num(x.b))).slice(0, 60) } : null;
    return o;
  };
  /* two devices: keep every life once, and the higher count of each title */
  C.merge = (a, b) => {
    if (!b) return a; const max = (x, y) => { const r = Object.assign({}, x); for (const k in y) r[k] = Math.max(r[k] || 0, y[k]); return r; }, id = x => [x.n, x.a, x.e, x.s].join('|'), has = new Set(a.l.map(id));
    const g = { e: max(a.e, b.e), a: max(a.a, b.a), l: a.l.concat(b.l.filter(x => !has.has(id(x)))) }, keep = UI.rank(g).slice(0, 10).concat(UI.rank(g, 1).slice(0, 10)); g.l = g.l.filter((x, i) => i < 30 || keep.includes(x)); return g;
  };

  /* ---------- talking to the server ---------- */
  const fail = e => Object.assign(new Error(e), { e });
  async function ask(path, body) {
    const c = new AbortController(), w = setTimeout(() => c.abort(), 20000); let r;
    try {
      r = await fetch(C.url.replace(/\/$/, '') + path, body === undefined ? { signal: c.signal } : { method: 'POST', body, signal: c.signal });
      if (r.ok) return body === undefined ? { n: +r.headers.get('X-Version'), buf: await r.arrayBuffer() } : await r.json();
    } catch (x) { throw fail('net'); } finally { clearTimeout(w); }
    throw fail({ 404: 'none', 409: 'newer', 413: 'big', 429: 'slow' }[r.status] || 'down');
  }
  const WHY = {
    net: ['Không kết nối được. Kiểm tra mạng rồi thử lại. Bản lưu trên máy này vẫn còn nguyên.', 'Could not connect. Check your connection and try again. The save on this device is safe.'],
    none: ['Không có bản lưu nào với mã này. Xem lại từng ký tự, hoặc bản lưu đã bị xóa.', 'There is no save with this code. Check each character, or the save may have been deleted.'],
    slow: ['Bạn bấm hơi nhanh. Đợi một phút rồi thử lại.', 'That was a little too quick. Wait a minute and try again.'],
    big: ['Cuộc đời này quá dài để lưu lên mạng.', 'This life is too long to save online.'],
    down: ['Máy chủ đang đầy hoặc tạm nghỉ. Thử lại vào ngày mai. Bản lưu trên máy này vẫn còn nguyên.', 'The server is full or resting. Try again tomorrow. The save on this device is safe.'],
    bad: ['Bản lưu này bị hỏng hoặc không đọc được.', 'This save is damaged or cannot be read.'],
    code: ['Mã có 12 ký tự, gồm chữ và số. Bạn xem lại nhé.', 'A code has 12 letters and digits. Please check it.'],
    old: ['Trình duyệt này quá cũ để dùng mã lưu. Hãy cập nhật trình duyệt.', 'This browser is too old for save codes. Please update it.']
  };
  const able = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function' && !!(globalThis.crypto && crypto.subtle);
  const draw = () => { if (UI.pan && UI.pan.id === 'cloud') UI.draw(); };
  /* only one job at a time; whatever goes wrong becomes a sentence */
  C.job = null;
  const job = (k, f) => {
    if (B.busy) return C.job; B.msg = ''; B.bad = 0;
    if (!able()) { B.msg = 'old'; B.bad = 1; draw(); return C.job = Promise.resolve(); }
    B.busy = k; draw();
    return C.job = f().catch(e => { B.bad = 1; B.msg = WHY[e.e] ? e.e : 'bad'; }).then(() => { B.busy = ''; draw(); });
  };
  const mine = () => { const S = UI.S || store.get('save'); return S && S.me && S.v === 1 ? S : null; };
  const which = S => S.seed + '|' + (S.year - S.age), say = (vi, en) => { B.msg = [vi, en]; };
  const rec = () => store.get('cloud');

  async function send(r, n) {
    const S = mine(), g = UI.gal(); if (!S && !g.l.length) return; const t = Date.now(), { id, key } = await C.keys(r.c), body = await C.pack({ v: 1, t, S, gal: g }, key); let a;
    try { a = await ask('/s/' + id + '?n=' + n, body); } catch (e) { if (e.e === 'newer') { B.clash = 1; return; } if (e.e === 'none' && n) a = await ask('/s/' + id + '?n=0', body); else throw e; }
    B.clash = 0; const z = { c: r.c, n: a.n, t, k: S ? which(S) : '', w: S ? S.me.n : '', a: S ? S.age : 0, e: S && !S.alive ? S.age : undefined };
    if (!store.set('cloud', z)) B.keep = z;
  }
  const now = () => rec() || B.keep;
  async function fetchCode(c) {
    const { id, key } = await C.keys(c), a = await ask('/s/' + id); let o; try { o = C.check(await C.unpack(a.buf, key)); } catch (e) { throw fail('bad'); }
    B.got = { c, n: a.n, o }; B.clash = 0;
  }

  on.cnew = () => job('save', async () => { await send({ c: C.make() }, 0); if (now()) say('Đã lưu. Chép mã này lại và giữ cẩn thận.', 'Saved. Copy this code and keep it safe.'); });
  on.csave = () => job('save', async () => { const r = now(); if (!r) return; await send(r, r.n); if (!B.clash) say('Đã lưu lên mạng.', 'Saved online.'); });
  on.cforce = () => { if (B.busy || !B.clash) return; return job('save', async () => { const r = now(), { id } = await C.keys(r.c), a = await ask('/s/' + id); await send(r, a.n); if (!B.clash) say('Đã lưu lên mạng.', 'Saved online.'); }); };
  on.cfind = () => { const c = C.read(B.typed); if (!c) { B.msg = 'code'; B.bad = 1; draw(); return; } return job('find', () => fetchCode(c)); };
  on.cpull = () => { const r = now(); if (r) return job('find', () => fetchCode(r.c)); };
  on.cno = () => { B.got = null; B.msg = ''; draw(); };
  on.cload = () => {
    const x = B.got; if (!x || B.busy) return; const S = x.o.S, before = UI.S, kept = store.get('save');
    /* vẽ thử trước khi thay bản lưu trên máy: bản hỏng không được làm mất đời đang chơi */
    if (S) try { SY.kinFix(S); if (S.alive) SY.nowLine(S); else SY.ending(S); JSON.stringify(S.q.length && S.alive ? SY.view(S) : 0); UI.pan = null; UI.S = S; UI.draw(); } catch (e) { UI.S = before; if (kept) store.set('save', kept); UI.pan = { id: 'cloud' }; B.got = null; B.msg = 'bad'; B.bad = 1; UI.draw(); return; }
    store.set('gal', C.merge(UI.gal(), x.o.gal)); const z = { c: x.c, n: x.n, t: x.o.t, k: S ? which(S) : '', w: S ? S.me.n : '', a: S ? S.age : 0 }; if (!store.set('cloud', z)) B.keep = z;
    B.got = null; B.typed = ''; B.msg = '';
    if (S) { if (UI.unmark) UI.unmark(); UI.put(S); UI.toast(L(`Chào mừng trở lại, ${S.me.n}.`, `Welcome back, ${S.me.n}.`)); } else { say('Đã nhập bộ sưu tập.', 'Your collection has been loaded.'); draw(); }
  };
  on.cdel = () => { const r = now(); if (!r) return; return job('del', async () => { const { id } = await C.keys(r.c); await ask('/s/' + id + '/del', ''); B.keep = null; B.clash = 0; store.del('cloud'); UI.pan = { id: 'cloud' }; say('Đã xóa bản lưu trên mạng. Mã cũ không dùng được nữa.', 'The online save is deleted. The old code no longer works.'); }); };
  on.ccopy = () => { const r = now(); if (!r) return; const no = () => { B.msg = ['Trình duyệt không cho chép tự động. Bạn ghi lại mã nhé.', 'The browser blocked copying. Please write the code down.']; draw(); }; try { navigator.clipboard.writeText(show(r.c)).then(() => UI.toast(L('Đã chép mã.', 'Code copied.')), no); } catch (e) { no(); } };
  UI.input.cauto = () => on.cauto();
  UI.input.ccode = v => { B.typed = v; };
  /* tự lưu: chỉ khi người chơi đã có mã và tự bật. Cứ 5 năm của cuộc đời, và lúc cuộc đời kết thúc. Lỗi mạng thì im lặng, hai năm sau thử lại */
  const auto = () => store.get('cauto') === 1, EVERY = 5; let tried = null;
  on.cauto = () => { store.set('cauto', auto() ? 0 : 1); UI.draw(); };
  C.auto = () => {
    const r = now(), S = UI.S; if (!auto() || !live() || !r || !S || B.busy || B.clash || r.k !== which(S)) return; const gap = Math.abs(S.age - r.a), dead = !S.alive && r.e !== S.age; if (gap < EVERY && !dead) return;
    const w = which(S) + S.age + S.alive; if (tried && (tried.w === w || tried.k === r.k && S.alive && Math.abs(S.age - tried.a) < 2)) return; tried = { w, k: r.k, a: S.age };
    return job('auto', async () => { try { await send(r, r.n); } catch (e) { return; } if (B.clash) UI.toast(L('Bản lưu trên mạng mới hơn máy này. Mở Mã lưu để chọn bản muốn giữ.', 'The online save is newer than this device. Open Save code to choose which to keep.')); });
  };
  for (const k of ['age', 'skip', 'pick']) { const f = on[k]; on[k] = (v, el) => { const r = f(v, el); C.auto(); return r; }; }
  C.reset = () => { tried = null; Object.assign(B, { busy: '', msg: '', bad: 0, typed: '', got: null, clash: 0, keep: null }); };

  /* ---------- screens ---------- */
  const two = x => String(x).padStart(2, '0'), when = t => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}, ${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const who = (n, a) => `<b>${esc(n)}</b>${L(`, ${a} tuổi`, `, aged ${a}`)}`;
  const note = () => { const m = Array.isArray(B.msg) ? B.msg : WHY[B.msg]; return `<p role="status" class="${B.bad ? 'bad' : 'ok'}">${m ? UI.t(m) : ''}</p>`; };
  const wait = (k, a, b) => B.busy === k ? L('Đang làm, đợi chút...', 'Working, one moment...') : L(a, b);
  UI.panels.cloud = function (S, v) {
    const r = now(), me = mine(), busy = !!B.busy, h = (t, f) => head(t, f === undefined ? UI.pan.from : f);
    if (v === 'del' && r) return sheet(h(L('Xóa bản lưu trên mạng?', 'Delete the online save?')) + `<div class="in"><p>${L('Bản lưu trên mạng mất hẳn, không lấy lại được. Đời đang chơi trên máy này vẫn còn.', 'The online save is gone for good and cannot be recovered. The life on this device stays.')}</p>${B.bad ? note() : ''}</div><div class="foot">${btn('cdel', undefined, wait('del', 'Xóa bản lưu trên mạng', 'Delete the online save'), 'red w', busy)}${btn('back', undefined, L('Giữ lại', 'Keep it'), 'alt w', busy)}</div>`);
    if (B.got) { const o = B.got.o, X = o.S, other = X && me && me.alive; return sheet(h(L('Tìm thấy bản lưu', 'Save found')) + `<div class="in"><div class="box"><p>${X ? who(X.me.n, X.age) + (X.alive ? '' : L(', đã kết thúc', ', finished')) : L('Chỉ có bộ sưu tập, không có đời đang chơi.', 'Only a collection, with no life in progress.')}</p><p class="sm mut">${L('Lưu lúc ', 'Saved at ')}${when(o.t)}</p></div>${other ? `<p>${L('Đời đang chơi trên máy này sẽ bị thay: ', 'This replaces the life on this device: ')}${who(me.me.n, me.age)}.</p>` : ''}<p class="sm mut">${L('Bảng xếp hạng và bộ sưu tập của hai máy được gộp lại.', 'The rankings and collections of both devices are combined.')}</p></div><div class="foot">${btn('cload', undefined, X ? L('Chơi tiếp bản này', 'Continue this save') : L('Nhập bộ sưu tập', 'Load the collection'), other ? 'red w' : 'w')}${btn('cno', undefined, L('Thôi', 'Cancel'), 'alt w')}</div>`); }
    const top = B.clash && r ? `<div class="box"><p>${L('Bản trên mạng đã được lưu từ một máy khác sau lần lưu cuối ở đây. Bạn muốn giữ bản nào?', 'The online save was updated from another device after the last save here. Which one do you want to keep?')}</p>${note()}${btn('cpull', undefined, wait('find', 'Xem bản trên mạng', 'See the online save'), 'w', busy)}${btn('cforce', undefined, wait('save', 'Ghi đè bằng máy này', 'Replace it with this device'), 'alt w', busy)}</div>`
      : r ? `<div class="box"><p>${L('Mã lưu của bạn', 'Your save code')}</p><p class="code">${show(r.c)}</p>${note()}<p class="sm mut">${r.w ? L('Đang giữ: ', 'Holds: ') + who(r.w, r.a) + '. ' : ''}${L('Lưu lúc ', 'Saved at ')}${when(r.t)}</p>${me && r.k && r.k !== which(me) ? `<p class="warn">${L('Lưu bây giờ sẽ thay đời đó bằng ', 'Saving now replaces that life with ')}${who(me.me.n, me.age)}.</p>` : ''}${btn('csave', undefined, wait('save', 'Lưu tiến độ hiện tại', 'Save current progress'), 'w', busy || !me && !UI.gal().l.length)}${btn('ccopy', undefined, L('Chép mã', 'Copy the code'), 'alt w')}<label class="sw" style="margin-top:10px"><input type="checkbox" data-i="cauto"${auto() ? ' checked' : ''}>${L('Tự lưu sau mỗi 5 năm tuổi', 'Save by itself every 5 years of age')}</label></div>`
        : me || UI.gal().l.length ? `<div class="box"><p>${L('Tạo một mã để chơi tiếp cuộc đời này trên điện thoại hoặc máy tính khác. Không cần tên, email hay mật khẩu.', 'Make a code to continue this life on another phone or computer. No name, email or password needed.')}</p>${note()}${btn('cnew', undefined, wait('save', 'Lưu lên mạng và lấy mã', 'Save online and get a code'), 'w', busy)}</div>` : note();
    return sheet(h(L('Mã lưu', 'Save code')) + `<div class="in">${top}<div class="box"><label class="field"><span>${L('Chơi tiếp từ máy khác', 'Continue from another device')}</span><input type="text" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" data-i="ccode" value="${esc(B.typed)}" placeholder="XXXX-XXXX-XXXX"></label>${btn('cfind', undefined, wait('find', 'Tìm bản lưu', 'Find the save'), 'alt w', busy)}</div>
      <p class="sm mut">${L('Ai có mã đều mở, sửa và xóa được bản lưu, và mất mã thì không ai lấy lại giúp được. Bản lưu được mã hóa ngay trên máy bạn, nên người làm game không đọc được. Mã không dùng trong 1 năm sẽ bị xóa. Trò chơi chỉ gửi khi bạn bấm lưu, hoặc khi bạn bật tự lưu.', 'Anyone with the code can open, change and delete the save, and nobody can recover a lost code. The save is encrypted on your device, so the makers of the game cannot read it. A code left unused for a year is deleted. The game only sends it when you press save, or if you switch on saving by itself.')}</p></div>${r ? `<div class="foot">${btn('open', 'cloud|del', L('Xóa bản lưu trên mạng', 'Delete the online save'), 'alt w', busy)}</div>` : ''}`);
  };
  /* mở tờ: bỏ lời nhắn cũ */
  const open = on.open; on.open = v => { if (v === 'cloud' || v === 'cloud|del') { B.msg = ''; B.bad = 0; if (!B.busy) B.got = null; } open(v); };
  UI.cloudLink = () => live() ? `<button type="button" ${at('open', 'cloud')}>${L('Mã lưu', 'Save code')}</button>` : '';
  const menu = UI.panels.menu;
  UI.panels.menu = S => live() ? menu(S).replace(/(<button type="button" class="opt" data-a="open" data-v="undo">)/, (x) => `<button type="button" class="opt" ${at('open', 'cloud')}>${L('Mã lưu: chơi tiếp trên máy khác', 'Save code: continue on another device')}</button>` + x) : menu(S);
  /* phần Phương pháp chỉ nói tới mã lưu khi tính năng đang bật */
  const method = UI.panels.method;
  UI.panels.method = S => live() ? method(S).replace(/<\/ul><\/div><\/div>/, () => `</ul><p class="h3">${L('Mã lưu', 'Save codes')}</p><ul class="src"><li>${L('Ngoài việc đếm lượt chơi và những gì ghi ở phần Người chơi khác, trò chơi chỉ gửi bản lưu khi bạn tự bấm lưu lên mạng hoặc tự bật tự lưu. Bản lưu được mã hóa trên máy bạn trước khi gửi tới Cloudflare, và máy chủ không nhận được mã của bạn.', 'Apart from counting plays and what is listed under Other players, the game only sends your save when you press save online or switch on saving by itself. It is encrypted on your device before it goes to Cloudflare, and the server never receives your code.')}</li></ul></div></div>`) : method(S);
})(globalThis.SY = globalThis.SY || {});
