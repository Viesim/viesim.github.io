/* Sơ Yếu Lý Lịch: the life of the day, and what other players chose. Both talk to server/worker.js and stay quiet when it is away.
   The life of the day: everybody gets the same birth, worked out from the date in Vietnam. One try a day on each device, no going back.
   The result is sent only when the player presses the button, with a made-up nickname and an id that is thrown away after that day.
   What others chose: for the big decisions below, one is added to a counter. Nothing about the player or the life goes with it. */
(function (SY) {
  'use strict';
  const UI = SY.ui, on = UI.on, C = UI.cloud, { L, t, btn, sheet, head, store, esc, at, box, kv } = UI;
  const W = C.daily = { day: 0, b: null, busy: 0, bad: '', job: null }, live = () => C.live();
  const day = W.now = () => Math.floor((Date.now() + 7 * 36e5) / 864e5), dmy = d => { const x = new Date(d * 864e5); return String(x.getUTCDate()).padStart(2, '0') + '/' + String(x.getUTCMonth() + 1).padStart(2, '0') + '/' + x.getUTCFullYear(); };
  const ask = async (p, post) => { const c = new AbortController(), w = setTimeout(() => c.abort(), 15000); try { const r = await fetch(C.url.replace(/\/$/, '') + p, { method: post ? 'POST' : 'GET', signal: c.signal }); if (!r.ok) throw Object.assign(new Error('no'), { st: r.status }); return await r.json(); } finally { clearTimeout(w); } };

  /* ---------- nicknames: a dish, a mood and a number. Nobody can type anything, so nobody can write anything rude ---------- */
  const DISH = [['Cá Kho', 'Braised Fish'], ['Bánh Mì', 'Bánh Mì'], ['Chè Đậu', 'Bean Dessert'], ['Phở Bò', 'Beef Phở'], ['Cà Phê', 'Coffee'], ['Trà Đá', 'Iced Tea'], ['Xôi Gấc', 'Red Sticky Rice'], ['Bún Chả', 'Bún Chả'], ['Mì Tôm', 'Instant Noodles'], ['Bánh Xèo', 'Sizzling Pancake'], ['Dưa Hấu', 'Watermelon'], ['Kem Que', 'Ice Lolly'], ['Trứng Vịt', 'Duck Egg'], ['Rau Muống', 'Morning Glory'], ['Bánh Chưng', 'Bánh Chưng'], ['Nem Rán', 'Spring Roll'], ['Khoai Lang', 'Sweet Potato'], ['Sầu Riêng', 'Durian'], ['Cơm Tấm', 'Broken Rice'], ['Bánh Bao', 'Steamed Bun']];
  const MOOD = [['Lạc Quan', 'Optimistic'], ['Ngủ Gật', 'Dozing'], ['Chăm Chỉ', 'Hardworking'], ['Mộng Mơ', 'Dreamy'], ['Kiên Nhẫn', 'Patient'], ['Vội Vàng', 'Hurried'], ['Dũng Cảm', 'Brave'], ['Bí Ẩn', 'Mysterious'], ['Hiền Lành', 'Gentle'], ['Lang Thang', 'Wandering'], ['Nghiêm Túc', 'Serious'], ['Vui Tính', 'Cheerful'], ['Đúng Giờ', 'Punctual'], ['Hay Quên', 'Forgetful'], ['Tiết Kiệm', 'Thrifty'], ['Nói Ít', 'Quiet'], ['Ham Học', 'Studious'], ['Tốt Bụng', 'Kind'], ['Bình Tĩnh', 'Calm'], ['Tò Mò', 'Curious']];
  const nick = s => { const [a, b, c] = String(s).split('-').map(Number), x = DISH[a % DISH.length] || DISH[0], y = MOOD[b % MOOD.length] || MOOD[0]; return UI.k ? `${y[1]} ${x[1]} ${c || 0}` : `${x[0]} ${y[0]} ${c || 0}`; };
  const rnd = n => Math.floor(Math.random() * n), newNick = () => [rnd(DISH.length), rnd(MOOD.length), rnd(100)].join('-'), newPid = () => Array.from({ length: 16 }, () => rnd(16).toString(16)).join('');
  W.nick = nick;

  /* ---------- the birth ---------- */
  W.seed = d => { let h = 2166136261; for (const c of 'so-yeu-ly-lich ' + d) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 1) || 1; };
  W.birth = d => { const S = SY.create({ seed: W.seed(d) }); S.day = d; return S; };
  /* z = { d: ngày, p: mã của ngày đó, n: biệt danh, s, a, e: kết quả, sent } */
  const mem = () => { const z = store.get('day') || W.mem; return z && typeof z.d === 'number' ? z : null; }, put = z => { W.mem = z; store.set('day', z); };
  const today = () => { const z = mem(); return z && z.d === day() ? z : null; };
  on.dgo = () => { const d = day(); if (today()) return; put({ d, p: newPid(), n: newNick() }); W.b = null; UI.start(W.birth(d)); };
  /* đời hôm nay thì không quay lại năm trước được, để mọi người chơi như nhau */
  const mark = UI.mark, undoTo = UI.undoTo, pu = UI.panels.undo;
  UI.mark = S => { if (!S.day) mark(S); }; UI.undoTo = S => S && S.day ? null : undoTo(S);
  UI.panels.undo = S => S && S.day ? sheet(head(L('Quay lại một năm', 'Go back one year'), UI.pan.from) + `<div class="in"><p>${L('Đời hôm nay không quay lại được. Mọi người cùng sống một lần như nhau.', 'There is no going back in the life of the day. Everybody gets the same single try.')}</p></div>`) : pu(S);
  const fin = () => { const S = UI.S, z = mem(); if (!S || !S.day || S.alive || !z || z.d !== S.day || z.s !== undefined) return; z.s = SY.score(S).n; z.a = S.age; z.e = SY.ending(S).id; put(z); W.note(z); };

  /* ---------- your own days: kept on this device only. [{ d, s, a, e, b: hơn bao nhiêu phần trăm người chơi }] ---------- */
  const LINK = 'https://viesim.github.io/';
  W.days = () => { const l = store.get('days'); return Array.isArray(l) ? l.filter(x => x && typeof x.d === 'number' && typeof x.s === 'number') : []; };
  W.note = function (z, b) { const l = W.days(), i = l.findIndex(x => x.d === z.d), o = i >= 0 ? l[i] : { d: z.d, s: z.s, a: z.a, e: z.e }; if (b !== undefined) o.b = b; if (i < 0) l.push(o); store.set('days', l.sort((x, y) => x.d - y.d).slice(-400)); };
  /* chuỗi ngày: tính tới hôm nay, hoặc hôm qua nếu hôm nay chưa chơi xong */
  W.streak = function () { const has = new Set(W.days().map(x => x.d)), d = day(); let n = 0, e = has.has(d) ? d : d - 1, best = 0, run = 0, last = -9; while (has.has(e)) { n++; e--; } for (const x of W.days()) { run = x.d === last + 1 ? run + 1 : 1; last = x.d; best = Math.max(best, run); } return { n, best }; };
  W.shareText = function (x) {
    const q = SY.ENDINGS.find(k => k.id === x.e), n = W.streak().n, b = x.b >= 5 ? L(`, hơn ${x.b}% người chơi`, `, better than ${x.b}% of players`) : '';
    return [L(`Đời hôm nay ${dmy(x.d)}: ${x.s} điểm, ${x.a} tuổi${b}.`, `Life of the day ${dmy(x.d)}: ${x.s} points, aged ${x.a}${b}.`), q ? L('Danh hiệu: ', 'Title: ') + q.t[UI.k] + '.' : '', n > 1 ? L(`Chơi ${n} ngày liền.`, `${n} days in a row.`) : '', L('Cùng một lần sinh ra, bạn sống được bao nhiêu điểm?', 'Same birth for everyone. What would your life score?'), LINK].filter(Boolean).join('\n');
  };
  const pickDay = v => W.days().find(x => x.d === +v);
  on.dcopy = v => { const x = pickDay(v); if (!x) return; const s = W.shareText(x), fail = () => UI.open('daytext', v), ok = () => UI.toast(L('Đã chép. Dán vào tin nhắn là xong.', 'Copied. Now paste it into a message.')); try { navigator.clipboard.writeText(s).then(ok, fail); } catch (e) { fail(); } };
  on.dshare = v => { const x = pickDay(v); if (!x) return; if (typeof navigator === 'undefined' || !navigator.share) return on.dcopy(v); try { navigator.share({ text: W.shareText(x) }).catch(e => { if (e && e.name !== 'AbortError') on.dcopy(v); }); } catch (e) { on.dcopy(v); } };
  UI.panels.daytext = (S, v) => { const x = pickDay(v); return sheet(head(L('Chép bằng tay', 'Copy by hand'), UI.pan.from) + `<div class="in"><p class="sm mut">${L('Trình duyệt không cho chép tự động. Bôi đen đoạn dưới đây.', 'The browser blocked copying. Select the text below.')}</p><p style="white-space:pre-wrap;user-select:all;margin-top:10px">${x ? esc(W.shareText(x)) : ''}</p></div>`); };
  /* bảy ngày gần nhất, ngày bỏ trống cũng hiện */
  const mine = function () {
    const l = W.days(); if (!l.length) return ''; const d = day(), k = W.streak(), top = l.reduce((a, x) => x.s > a.s ? x : a), wk = Array.from({ length: 7 }, (_, i) => d - 6 + i), name = x => dmy(x).slice(0, 5);
    return box(L('Những ngày của bạn', 'Your days'), kv([[L('Chơi liền', 'In a row'), k.n + L(' ngày', k.n === 1 ? ' day' : ' days')], k.best > k.n && [L('Chuỗi dài nhất', 'Longest run'), k.best + L(' ngày', k.best === 1 ? ' day' : ' days')], [L('Cao điểm nhất', 'Best score'), `${top.s} <span class="sm mut">(${dmy(top.d)})</span>`]])
      + `<ul class="wk">${wk.map(i => { const x = l.find(y => y.d === i); return `<li${x ? '' : ' class="no"'}><i style="height:${x ? Math.max(6, Math.round(x.s / 10 * 0.56)) : 2}px"></i><b class="num">${x ? x.s : '·'}</b><span>${name(i)}</span></li>`; }).join('')}</ul><p class="sm mut">${L('Chỉ lưu trên máy này. Bỏ một ngày thì chuỗi tính lại từ đầu, và không sao cả.', 'Kept on this device only. Miss a day and the run starts again, which is fine.')}</p>`);
  };

  /* ---------- the board ---------- */
  const draw = () => { if (UI.pan && UI.pan.id === 'day') UI.draw(); };
  const get = (d, post) => {
    if (!live() || W.busy) return W.job; const z = mem(), own = z && z.d === d ? z : null, p = own ? own.p : newPid();
    W.busy = 1; W.bad = ''; draw();
    return W.job = ask(`/d/${d}?p=${p}` + (post ? `&s=${own.s}&a=${own.a}&e=${own.e}&n=${own.n}` : ''), post).then(b => { if (!b || !Array.isArray(b.top)) throw new Error('bad'); W.b = b; W.day = d; if (b.me) { if (post) { own.sent = 1; put(own); } if (own && own.s !== undefined && b.n > 1) W.note(own, Math.round((b.n - b.me.r) / (b.n - 1) * 100)); } }).catch(e => { W.bad = e.st === 410 ? 'closed' : e.st === 400 ? 'form' : 'net'; }).then(() => { W.busy = 0; draw(); });
  };
  on.dsend = () => { const z = mem(); if (z && z.s !== undefined && !z.sent) return get(z.d, 1); };
  on.dnick = () => { const z = mem(); if (z && !z.sent) { z.n = newNick(); put(z); UI.draw(); } };
  on.dseen = v => get(+v || day());
  const BAD = { closed: ['Bảng của ngày này đã đóng. Kết quả chỉ nhận trong ngày và ngày hôm sau.', 'This board has closed. Results are accepted on the day and the day after.'], form: ['Máy chủ không nhận kết quả này.', 'The server did not accept this result.'], net: ['Chưa kết nối được với bảng. Bạn thử lại sau nhé.', 'Could not reach the board. Please try again later.'] };
  const table = (b, z) => { const e = SY.ENDINGS, row = x => { const q = e.find(k => k.id === x.e); return `<li><b class="num">${+x.s || 0}</b><span><b>${esc(nick(x.nick))}</b>, ${+x.a || 0} ${L('tuổi', 'yrs')}${q ? `<br><span class="sm mut">${t(q.t)}</span>` : ''}</span></li>`; };
    const beat = b.me && b.n > 1 ? Math.round((b.n - b.me.r) / (b.n - 1) * 100) : null;
    return (b.n ? box(L('Mọi người hôm đó', 'Everyone that day'), kv([[L('Đời đã gửi', 'Lives sent'), b.n], [L('Điểm trung bình', 'Average score'), b.m], b.me && [L('Điểm của bạn', 'Your score'), b.me.s], b.me && [L('Hạng của bạn', 'Your place'), b.me.r + '/' + b.n]]) + (beat !== null && beat >= 5 ? `<p>${L(`Bạn hơn ${beat}% người đã gửi kết quả.`, `You did better than ${beat}% of those who sent a result.`)}</p>` : '')) + `<p class="h3">${L('Mười đời cao điểm nhất', 'The ten best lives')}</p><ol class="rank">${b.top.map(row).join('')}</ol>` : `<p>${L('Chưa có ai gửi kết quả. Bạn có thể là người đầu tiên.', 'Nobody has sent a result yet. You could be the first.')}</p>`); };
  const RULES = () => `<p class="sm mut" style="margin-top:16px">${L('Mỗi máy một lần một ngày, không quay lại năm trước. Ngày tính theo giờ Việt Nam. Kết quả chỉ gửi khi bạn bấm gửi, gồm điểm, tuổi, danh hiệu và biệt danh ngẫu nhiên, và bị xóa sau 30 ngày. Máy chủ loại các điểm không thể có, nhưng không phát hiện được mọi kết quả gian lận.', 'One try a day on each device, with no going back. The day follows Vietnam time. A result is sent only when you press send. It holds the score, age, title and a random nickname, and is deleted after 30 days. The server turns away impossible scores, but it cannot spot every cheat.')}</p>`;
  UI.panels.day = function (S) {
    const z = mem(), d = day(), own = z && z.s !== undefined && !z.sent && z.d >= d - 1 ? z : null, cur = S && S.day && S.alive, D = own || z && z.sent && z.d >= d - 1 ? z.d : d, sv = S || store.get('save'), at0 = W.b && W.day === D ? W.b : null;
    const done = z && z.s !== undefined ? pickDay(z.d) : null, kid = W.birth(d), born = kid.me, about = `<p>${L('Hôm nay ai cũng sinh ra là ', 'Today everybody is born as ')}<b>${esc(born.n)}</b>${L(', ở ', ', in ')}${esc(UI.k ? SY.prov(kid).en : SY.prov(kid).vi)}${L('. Cùng gia đình, cùng năng khiếu, cùng vận may. Khác nhau ở lựa chọn.', '. The same family, the same talents, the same luck. Only the choices differ.')}</p>`;
    const me = own ? box(L('Kết quả của bạn', 'Your result') + ', ' + dmy(own.d), `<p class="score num">${own.s}</p>${kv([[L('Biệt danh', 'Nickname'), esc(nick(own.n))]])}${btn('dsend', undefined, W.busy ? L('Đang gửi...', 'Sending...') : L('Gửi kết quả và so sánh', 'Send it and compare'), 'w', W.busy)}${btn('dnick', undefined, L('Đổi biệt danh khác', 'Another nickname'), 'alt w', W.busy)}`) : '';
    const go = today() ? cur ? `<p>${L('Bạn đang sống đời hôm nay. Sống hết rồi quay lại đây để gửi kết quả.', 'You are living today\'s life. Finish it, then come back here to send the result.')}</p>` : z.sent ? `<p style="margin-bottom:12px">${L('Bạn đã xong đời hôm nay. Ngày mai có một người khác ra đời.', 'You have finished today\'s life. Somebody else is born tomorrow.')}</p>` : own ? '' : `<p>${L('Bạn đã dùng lượt của hôm nay. Ngày mai có một người khác ra đời.', 'You have used today\'s try. Somebody else is born tomorrow.')}</p>` : about + (sv && sv.alive ? `<p class="warn">${L('Đời đang chơi dở sẽ bị thay: ', 'This replaces the life in progress: ')}${esc(sv.me.n)}, ${sv.age} ${L('tuổi', 'yrs')}.</p>` : '') + (own ? `<p class="warn">${L('Gửi kết quả ở trên trước, vì bắt đầu đời mới sẽ bỏ nó.', 'Send the result above first. Starting a new life drops it.')}</p>` : '') + '<div style="height:10px"></div>' + btn('dgo', undefined, L('Ra đời', 'Be born'), 'w');
    return sheet(head(L('Đời hôm nay', 'Life of the day') + ' · ' + dmy(d), UI.pan.from) + `<div class="in">${me}${go}<div role="status">${W.bad ? `<p class="bad">${t(BAD[W.bad])}</p>` : ''}</div>${at0 ? table(at0, z) : '<div style="height:10px"></div>' + btn('dseen', D, W.busy ? L('Đang tải...', 'Loading...') : L('Xem bảng ', 'See the board for ') + dmy(D), 'alt w', W.busy)}<div style="height:16px"></div>${done ? btn('dshare', done.d, L('Khoe kết quả ', 'Share your result for ') + dmy(done.d).slice(0, 5), 'alt w') + '<div style="height:14px"></div>' : ''}${mine()}${RULES()}</div>`, 1);
  };
  UI.dayBtn = () => { if (!live()) return ''; const z = today(); return btn('open', 'day', L('Đời hôm nay', 'Life of the day') + (z ? z.sent ? L(': xem bảng', ': the board') : '' : W.streak().n > 1 ? L(`: ${W.streak().n} ngày liền`, `: ${W.streak().n} days running`) : ''), 'alt'); };
  const end = UI.big.end; UI.big.end = S => { fin(); const h = end(S); return S.day && live() && mem() && mem().d === S.day ? h.replace('<div class="btns col"', () => `<div style="margin-top:14px">${btn('open', 'day', mem().sent ? L('Xem bảng đời hôm nay', 'See today\'s board') : L('So với người khác', 'Compare with others'), 'w')}${btn('dshare', S.day, L('Khoe kết quả hôm nay', 'Share today\'s result'), 'alt w')}</div><div class="btns col"`) : h; };
  const open = on.open; on.open = v => { if (v === 'day') { W.bad = ''; W.b = null; } open(v); };

  /* ---------- what others chose ---------- */
  const ASK = C.ASK = ('m_truotdh m_vay m_thieutien m_ratruong m_nghiavu m_cuoi m_lyhon m_lydi m_vono m_bonhiem m_ungcu c_batnat h_nghe h_quaycop w_nhau w_tangluong w_viecnhe w_luachon '
    + 'l_giuc l_yeuxa l_nguoithu3 l_boommang l_anhem s_phongbi s_dayt s_congan s_tiendao s_nhatvi s_trungso rd_chiakhoa rd_nan rd_camera xk_het xk_cho xk_nhaxay ttc_kham ttc_nhachong ttc_no '
    + 'bl_ghe bl_quayphim bl_ruru bl_nguoicu bl_hoplop rt_chay').split(' ');
  const V = C.votes = { on: store.get('ask') !== 0, off: 0, job: null, FEW: 20 }, key = S => S.seed + '|' + (S.year - S.age);
  const pick = on.pick;
  on.pick = (v, el) => {
    const S = UI.S, q = S && S.alive && S.q.length ? SY.view(S) : null, c = q && q._c ? q._c[+v] : null, ev = q && SY.EV[q.id], i = c && ev && Array.isArray(ev.c) ? ev.c.indexOf(c) : -1, id = q && q.id;
    const r = pick(v, el); if (i < 0 || i > 7 || !V.on || V.off || !live() || !ASK.includes(id) || !UI.res) return r;
    /* mỗi câu hỏi chỉ đếm một lần trong một đời, kể cả khi quay lại năm trước */
    let z = store.get('asked'); if (!z || z.k !== key(S)) z = { k: key(S), l: [] }; if (z.l.includes(id)) return r; z.l.push(id); store.set('asked', z);
    const res = UI.res; V.job = ask(`/c/${id}.1/${i}`, 1).then(a => { const n = a && a.n; if (!Array.isArray(n) || !(n[i] > 0)) return; res.poll = [n[i], n.reduce((s, x) => s + (+x || 0), 0)]; if (UI.res === res) UI.draw(); }, e => { if (e.st === 404) V.off = 1; }); return r;
  };
  UI.pollLine = r => { if (!r.poll) return ''; const [n, all] = r.poll; return `<p class="sm mut poll" role="status">${all < V.FEW ? L('Bạn là một trong những người đầu tiên trả lời câu này.', 'You are one of the first to answer this one.') : L(`${Math.round(n / all * 100)}% người chơi cũng chọn như bạn, trong ${all.toLocaleString('vi-VN')} lượt.`, `${Math.round(n / all * 100)}% of players chose the same, out of ${all.toLocaleString('en-US')} answers.`)}</p>`; };
  on.votes = () => { V.on = !V.on; store.set('ask', V.on ? 1 : 0); UI.draw(); };

  const method = UI.panels.method;
  UI.panels.method = S => live() ? method(S).replace(/<\/ul><\/div><\/div>/, () => `</ul><p class="h3">${L('Người chơi khác', 'Other players')}</p><ul class="src"><li>${L('Sau một số quyết định lớn, trò chơi gửi đi đúng một điều: câu hỏi nào, chọn câu trả lời thứ mấy. Máy chủ chỉ cộng vào tổng số, không biết ai chọn. Mỗi câu đếm một lần trong một đời. Đây là lựa chọn của người chơi trò này, không phải điều tra xã hội.', 'After some big decisions the game sends exactly one thing: which question, and which answer. The server adds one to a total and does not know who chose it. Each question counts once per life. These are choices of players of this game, not a survey of society.')}</li><li>${L('Đời hôm nay: ai cũng có cùng một lần sinh ra, tính từ ngày. Trong lần sinh đó, chọn giống nhau thì vận may giống nhau. Điểm là cách chấm của trò chơi.', 'Life of the day: everyone gets the same birth, worked out from the date. Within it, the same choices bring the same luck. The score is the game\'s own.')}</li></ul>${btn('votes', undefined, V.on ? L('Tắt phần đếm lựa chọn', 'Stop counting my choices') : L('Bật phần đếm lựa chọn', 'Count my choices again'), 'alt w')}</div></div>`) : method(S);
})(globalThis.SY = globalThis.SY || {});
