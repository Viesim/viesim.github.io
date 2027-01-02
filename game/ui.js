/* Sơ Yếu Lý Lịch: interface core. Start screen, main screen, decisions, saving. Panels live in ui-*.js. */
(function (SY) {
  'use strict';
  const UI = SY.ui = { k: 0, S: null, pan: null, res: null, on: {}, panels: {}, big: {}, scr: {} };
  const { X, M, num } = SY;

  /* ---------- text ---------- */
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const t = p => p ? esc(p[UI.k]) : '';
  const L = (vi, en) => esc(UI.k ? en : vi);
  const m = v => esc(M(Math.round(v))[UI.k]);
  const n1 = (v, d) => esc(num(v, d)[UI.k]);
  const pc = v => Math.round(v * 100) + '%';
  const I = {
    menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', money: 'M4 6h16v12H4zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5', rel: 'M9 11a3.2 3.2 0 100-6.4A3.2 3.2 0 009 11zM3 19c0-3.4 2.6-5.5 6-5.5s6 2.1 6 5.5M16 5a3 3 0 010 6M17.5 13.8c2.2.6 3.5 2.4 3.5 5.2',
    act: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', skip: 'M5 5l7 7-7 7M12 5l7 7-7 7', ok: 'M5 12.5l4.5 4.5L19 7', no: 'M7 7l10 10M17 7L7 17', plus: 'M12 5v14M5 12h14', up: 'M12 19V6M6 11l6-6 6 6', down: 'M12 5v13M6 13l6 6 6-6', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', go: 'M9 5l7 7-7 7', down2: 'M6 9l6 6 6-6', less: 'M6 15l6-6 6 6', img: 'M4 5h16v14H4zM8.5 11a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM5 18l5-5 3 3 3-3 3 3'
  };
  const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]}"/></svg>`;
  const at = (a, v) => `data-a="${a}"` + (v === undefined ? '' : ` data-v="${esc(v)}"`);
  const btn = (a, v, label, c, off) => `<button type="button" class="btn ${c || ''}" ${at(a, v)}${off ? ' disabled' : ''}>${label}</button>`;
  const seg = (a, list, cur, label) => `<div class="seg" role="group" aria-label="${label || ''}">${list.map(([v, l]) => `<button type="button" ${at(a, v)} aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
  const ST = { hp: ['Sức khỏe', 'Health'], joy: ['Tinh thần', 'Mood'], iq: ['Học lực', 'Learning'], rep: ['Uy tín', 'Standing'], bea: ['Nhan sắc', 'Looks'], fame: ['Nổi tiếng', 'Fame'] }, STK = ['hp', 'joy', 'iq', 'rep', 'bea', 'fame'];
  const chips = d => { if (!d) return ''; const a = []; for (const k of STK) { const v = Math.round(d[k] || 0); if (v) a.push(`<span class="chip ${v > 0 ? 'ok' : 'bad'}">${t(ST[k])} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`); } if (d.cash) a.push(`<span class="chip ${d.cash > 0 ? 'ok' : 'bad'}">${d.cash > 0 ? '+' : '−'}${m(Math.abs(d.cash))}</span>`); return a.length ? `<div class="chips">${a.join('')}</div>` : ''; };
  UI.free = () => `<span class="tag ok r">${L('0 lượt', '0 moves')}</span>`;
  Object.assign(UI, { esc, t, L, m, n1, pc, ic, at, btn, seg, chips, ST });

  /* ---------- storage: everything may fail in a private window ---------- */
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('syll.' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('syll.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem('syll.' + k); } catch (e) { /* no storage */ } } };
  UI.store = store;
  UI.save = () => { if (UI.S) store.set('save', UI.S); };
  UI.gal = () => Object.assign({ e: {}, a: {}, l: [] }, store.get('gal') || {});
  /* xếp hạng các đời đã chơi trên máy này; đời cũ chưa có điểm thì đứng ngoài */
  UI.rank = (g, f) => g.l.filter(x => x.s !== undefined && !!x.f === !!f).sort((a, b) => b.s - a.s);
  function bury(S) {
    if (S.fl.filed) return; S.fl.filed = 1; if (UI.hit && !S.fl.ended) UI.hit('life-end');
    const g = UI.gal(), e = SY.ending(S); g.e[e.id] = (g.e[e.id] || 0) + 1; for (const a of S.ach) g.a[a] = (g.a[a] || 0) + 1;
    g.l.unshift({ n: S.me.n, a: S.age, e: e.id, s: SY.score(S).n, c: S.adj, b: S.bk, f: S.fast }); const keep = UI.rank(g).slice(0, 10).concat(UI.rank(g, 1).slice(0, 10)); g.l = g.l.filter((x, i) => i < 30 || keep.includes(x)); store.set('gal', g);
  }
  /* người chơi quay lại trước lúc mất: rút đời này khỏi bộ sưu tập */
  UI.unbury = function (S) {
    const g = UI.gal(), e = SY.ending(S), less = (o, k) => { if (o[k] > 1) o[k]--; else delete o[k]; }, i = g.l.findIndex(x => x.n === S.me.n && x.a === S.age && x.e === e.id); if (i < 0) return;
    g.l.splice(i, 1); less(g.e, e.id); for (const a of S.ach) less(g.a, a); store.set('gal', g);
  };

  /* ---------- drawing ---------- */
  const app = () => document.getElementById('app'), over = () => document.getElementById('over');
  let lastOver = '', lastMain = '';
  UI.head = (title, back) => `<div class="head${back ? ' back' : ''}">${back ? `<button type="button" class="icon" ${at('back')} aria-label="${L('Quay lại', 'Back')}">${ic('back')}</button>` : ''}<h2 tabindex="-1">${title}</h2><button type="button" class="icon" ${at('close')} aria-label="${L('Đóng', 'Close')}">${ic('close')}</button></div>`;
  /* nút đổi ngôn ngữ: có ở đầu trang và trên mọi tờ đang mở, vì tờ mở ra thì phần đầu trang bị khóa */
  UI.langBtn = () => `<button type="button" class="icon lg" ${at('lang')} aria-label="${UI.k ? 'Chuyển sang tiếng Việt' : 'Switch to English'}">${UI.k ? 'VI' : 'EN'}</button>`;
  UI.sheet = (inner, tall) => `<div class="shade"><div class="sheet${tall ? ' tall' : ''}" role="dialog" aria-modal="true">${inner.startsWith('<div class="head') ? inner.replace('</h2>', () => '</h2>' + UI.langBtn()) : UI.langBtn() + inner}</div></div>`;
  /* tiếng Anh có số ít: "1 year", không phải "1 years" */
  const one = h => UI.k ? h.replace(/(^|[^\d.,])1 (year|month|point|home|branche|day|week)s\b/g, (m, a, w) => a + '1 ' + (w === 'branche' ? 'branch' : w)) : h;
  UI.draw = function (keep) {
    const S = UI.S, a = document.activeElement, fa = a && a.dataset && a.dataset.a ? [a.dataset.a, a.dataset.v] : null;
    document.documentElement.lang = UI.k ? 'en' : 'vi';
    const main = !S ? 'start' : !S.alive ? 'end' : 'life', html = !S ? startScreen() : !S.alive ? UI.big.end(S) : lifeScreen(S);
    app().innerHTML = one(html);
    if (main !== lastMain) { window.scrollTo(0, main === 'life' ? 1e7 : 0); lastMain = main; }
    let key = '', o = '';
    const v = S && S.alive && S.q.length ? SY.view(S) : null;
    if (UI.wr) { key = 'wres'; o = UI.big.wres(); }
    else if (UI.res) { key = 'res'; o = resultSheet(UI.res); }
    else if (v) { key = 'q:' + v.id + S.age; o = v.ui ? UI.big[v.ui](S, v) : askSheet(v); }
    else if (UI.pan) { key = 'p:' + UI.pan.id + (UI.pan.v === undefined ? '' : UI.pan.v); o = UI.panels[UI.pan.id](S, UI.pan.v); }
    const old = over().querySelector('.in'), st = old ? old.scrollTop : 0;
    over().innerHTML = one(o); app().inert = !!o; document.body.style.overflow = o ? 'hidden' : '';
    const now = over().querySelector('.in');
    if (o && key !== lastOver) {
      if (!lastOver) over().firstElementChild.classList.add('new');
      const h = over().querySelector('h2, h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      if (now && UI.scr[key] && key[0] === 'p') now.scrollTop = UI.scr[key];
    } else if (now) now.scrollTop = st;
    if (o && key === lastOver && fa) { const b = [...over().querySelectorAll('[data-a]')].find(x => x.dataset.a === fa[0] && x.dataset.v === fa[1]); if (b && !b.disabled) b.focus({ preventScroll: true }); }
    lastOver = key;
    over().querySelectorAll('.tabs.slide').forEach(b => { const c = b.querySelector('[aria-pressed="true"]'); if (c) b.scrollLeft = c.offsetLeft - b.offsetLeft - (b.clientWidth - c.offsetWidth) / 2; });
    if (UI.after) { const f = UI.after; UI.after = null; f(); }
  };
  const remember = () => { const i = over().querySelector('.in'); if (i && lastOver) UI.scr[lastOver] = i.scrollTop; };
  UI.open = (id, v, from) => { remember(); UI.pan = { id, v, from: from === undefined ? UI.pan : from }; UI.scr['p:' + id + (v === undefined ? '' : v)] = 0; UI.draw(); };
  let tt; UI.toast = (html) => { const e = document.getElementById('toast'); e.innerHTML = one(html || ''); clearTimeout(tt); if (html) tt = setTimeout(() => { e.innerHTML = ''; }, 4200); };
  /* result of an action taken inside a panel */
  UI.did = r => { UI.save(); UI.draw(); if (r && r.t) UI.toast(t(r.t) + chips(r.d)); };

  /* ---------- start ---------- */
  const demo = () => SY.face({ sex: UI.demo % 2 ? 'F' : 'M', age: [7, 12, 24, 34, 66][UI.demo % 5], look: { skin: UI.demo % 4, hair: UI.demo % 5, face: UI.demo % 3, brow: 1, glass: UI.demo % 4 ? 99 : 5, nose: UI.demo % 2 }, out: ['white', 'scarf', 'gown', 'hat', 'old'][UI.demo % 5], joy: 80 });
  UI.demo = Math.floor(Math.random() * 60);   // only the cover picture, not part of a life
  const tools = () => `<div class="bar2">${UI.langBtn()}<button type="button" class="icon" ${at('theme')} aria-label="${L('Đổi nền sáng, tối', 'Switch light or dark')}">${ic('sun')}</button></div>`;
  function startScreen() {
    const sv = store.get('save');
    return `<main class="start grid">${tools()}<div class="cover"><h1>Sơ Yếu Lý Lịch</h1><div class="photo">${demo()}</div><div class="seal" aria-hidden="true">${L('CHƯA', 'NOT')}<br>${L('KHAI', 'FILED')}</div>
      <p>${L('Sinh ra ở Việt Nam năm 2026. Phần còn lại bạn tự khai.', 'Born in Vietnam in 2026. You fill in the rest.')}</p>
      ${sv && sv.alive ? btn('cont', undefined, L('Chơi tiếp: ', 'Continue: ') + esc(sv.me.n) + L(', ' + sv.age + ' tuổi', ', aged ' + sv.age)) : ''}
      ${btn('rand', undefined, L('Cuộc đời ngẫu nhiên', 'Random life'), sv && sv.alive ? 'alt' : '')}${btn('short', undefined, L('Đời ngắn, khoảng 5 phút', 'Short life, about 5 minutes'), 'alt')}${btn('open', 'custom', L('Tự khai lý lịch', 'Choose your own start'), 'alt')}${UI.dayBtn ? UI.dayBtn() : ''}
      <div class="links"><button type="button" ${at('open', 'gallery')}>${L('Xếp hạng, bộ sưu tập', 'Ranking, collection')}</button><button type="button" ${at('open', 'method')}>${L('Phương pháp', 'Method')}</button><button type="button" ${at('open', 'sources')}>${L('Nguồn số liệu', 'Sources')}</button>${UI.cloudLink ? UI.cloudLink() : ''}</div>${UI.collected()}</div>
      <p class="sm mut" style="text-align:center;padding-top:16px">${t(SY.FORMNOTE)}</p>${UI.lives ? UI.lives() : ''}</main>`;
  }
  UI.form = null;
  /* starting numbers: random, or set by the player with sliders */
  const TALN = { toan: ['Toán', 'Maths'], van: ['Văn', 'Literature'], anh: ['Tiếng Anh', 'English'], tn: ['Khoa học tự nhiên', 'Natural sciences'], xh: ['Khoa học xã hội', 'Social sciences'] }, LV = [['Rất yếu', 'Very weak'], ['Yếu', 'Weak'], ['Trung bình', 'Average'], ['Khá', 'Good'], ['Xuất sắc', 'Outstanding']];
  const slide = (i, k, l, v, lo, hi, show) => `<label class="sld"><span>${t(l)}</span><b class="num">${show}</b><input type="range" min="${lo}" max="${hi}" step="1" value="${v}" data-i="${i}" data-k="${k}"></label>`;
  const adjBox = f => `<div class="field"><span>${L('Chỉ số ban đầu', 'Starting numbers')}</span>${seg('fadj', [['', L('Ngẫu nhiên', 'Random')], ['1', L('Tự chỉnh', 'Set them')]], f.adj || '')}${f.adj ? `<div style="margin-top:12px">${['hp', 'joy', 'iq', 'rep', 'bea'].map(k => slide('fst', k, ST[k], f.st[k], 10, 95, f.st[k])).join('')}</div>
        <p style="margin:12px 0 4px;font-weight:600">${L('Năng khiếu', 'Talents')}</p>${Object.keys(TALN).map(k => slide('ftal', k, TALN[k], f.tal[k], -2, 2, t(LV[f.tal[k] + 2]))).join('')}
        <p class="sm mut">${L('Đây là chỉ số lúc mới sinh. Học lực còn tăng giảm theo cách bạn học. Đời tự chỉnh vẫn được chấm điểm, có ghi chú trong bảng xếp hạng.', 'These are the numbers at birth. Learning still rises and falls with how you study. Lives with set numbers are scored too, and marked in the ranking.')}</p>` : `<p class="sm mut" style="margin-top:8px">${L('Học lực trung bình khoảng 50, mỗi đời một khác.', 'Learning averages about 50 and differs in every life.')}</p>`}</div>`;
  UI.panels.custom = function () {
    const f = UI.form = Object.assign({ sex: 'M', prov: 0, com: '', q: 3, name: '', adj: '', st: { hp: 78, joy: 72, iq: 50, rep: 50, bea: 50 }, tal: { toan: 0, van: 0, anh: 0, tn: 0, xh: 0 } }, UI.form), D = SY.D, c = D.prov[f.prov].com || [], k = SY.CLASS[f.q - 1], per = SY.famPer(f.q, f.prov), big = per > 25e6 ? 1e7 : 1e6;
    return UI.sheet(UI.head(L('Tự khai lý lịch', 'Choose your own start')) + `<div class="in">
      <label class="field"><span>${L('Họ và tên', 'Full name')}</span><input type="text" maxlength="40" autocomplete="off" data-i="fname" value="${esc(f.name)}" placeholder="${L('Để trống thì bố mẹ đặt', 'Leave blank and your parents choose')}"></label>
      <div class="field"><span>${L('Giới tính', 'Sex')}</span>${seg('fsex', [['M', L('Nam', 'Male')], ['F', L('Nữ', 'Female')]], f.sex)}</div>
      <label class="field"><span>${L('Tỉnh, thành phố', 'Province or city')}</span><select data-i="fprov">${D.prov.map((p, i) => `<option value="${i}"${i === f.prov ? ' selected' : ''}>${esc(UI.k ? p.en : p.vi)}</option>`).join('')}</select></label>
      <label class="field"><span>${L('Xã, phường', 'Commune or ward')}</span><select data-i="fcom"><option value="">${L('Ngẫu nhiên', 'Random')}</option>${c.map(x => `<option${x === f.com ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <div class="field"><label class="field"><span>${L('Mức sống gia đình', 'Family living standard')}</span><select data-i="fq">${SY.CLASS.map((x, i) => `<option value="${i + 1}"${i + 1 === f.q ? ' selected' : ''}>${t(x.t)}</option>`).join('')}</select></label>
        <p style="margin-top:8px">${L('Nhà 4 người: khoảng ', 'A family of four: about ')}<b class="num">${m(Math.round(per * 4 / big) * big)}</b> ${L('một tháng', 'a month')}</p>
        <p class="sm mut">${L('Chia đều cả trẻ em và người già: ', 'Shared by everyone, children and elderly included: ')}${m(Math.round(per / (k.est ? 1e6 : 1e5)) * (k.est ? 1e6 : 1e5))} ${L('một người', 'per person')}. ${L('Ở ', 'In ')}${esc(UI.k ? D.prov[f.prov].en : D.prov[f.prov].vi)}${L(', nhà bạn thuộc ', ' this is ')}${t(k.d)}. ${k.est || D.prov[f.prov].incE ? L('Số ước tính.', 'Estimated figures.') : L('Số liệu dựa trên khảo sát mức sống 2025.', 'Worked out from the 2025 living standards survey.')}</p></div>
      <label class="field"><span>${L('Khuyết tật', 'Disability')}</span><select data-i="fdis">${[['', ['Ngẫu nhiên, khoảng 1% (ước tính)', 'Random, about 1% (estimate)']], ['khong', ['Không', 'None']]].concat(Object.keys(SY.DIS).map(k => [k, SY.DIS[k].t])).map(x => `<option value="${x[0]}"${x[0] === (f.dis || '') ? ' selected' : ''}>${t(x[1])}</option>`).join('')}</select></label>
      ${adjBox(f)}
      </div><div class="foot">${btn('born', undefined, L('Khai sinh', 'Register the birth'), 'red w')}</div>`);
  };

  /* ---------- life ---------- */
  const wayBox = S => !S.way || S.jail || S.q.length ? '' : `<div class="idle"><p>${L('Bạn đang trên đường ', 'You are on the road of ')}${t(SY.WAY[S.way.k].t)}, ${L('năm thứ ' + (S.way.n + 1) + '. Càng lâu càng nguy hiểm và càng khó quay lại.', 'year ' + (S.way.n + 1) + '. The longer it lasts, the deadlier it gets and the harder it is to leave.')}</p>${S.yr.a_quaylai ? '' : btn('do', 'quaylai', L('Tìm đường quay lại', 'Find a way back'), 's')}</div>`;
  function lifeScreen(S) {
    const nw = S.cash, F = SY.folds(S, 5, 5), dec = UI.dec || {};
    const yr = y => `<section class="yr"><h2><span class="hand">${y.a === 0 ? L('Mới sinh', 'Newborn') : L(y.a + ' tuổi', 'Age ' + y.a)}</span><small class="num">${y.y}</small></h2><ul>${y.i.map((i, n) => `<li class="k-${i.k}">${t(i.t)}${i.s && UI.big.logs[i.s.k] ? `<button type="button" class="see" ${at('log', y.a + ',' + n)}>${t(UI.big.logs[i.s.k])}</button>` : ''}</li>`).join('')}</ul></section>`;
    const fold = g => { const o = !!dec[g.d]; return `<section class="yr dec"><h2><button type="button" ${at('dec', g.d)} aria-expanded="${o}"><span class="hand">${g.a === g.z ? L(g.a + ' tuổi', 'Age ' + g.a) : L(`${g.a}-${g.z} tuổi`, `Ages ${g.a}-${g.z}`)}</span><small>${o ? L('Thu gọn', 'Fold') : L(`Xem cả ${g.n} dòng`, `All ${g.n} lines`)}${ic(o ? 'less' : 'down2')}</small></button></h2>${o ? '' : `<ul>${g.big.length ? g.big.map(i => `<li class="k-${i.k}"><b class="num">${i.a}</b> ${t(i.t)}</li>`).join('') : `<li class="mut">${L('Những năm bình yên.', 'Quiet years.')}</li>`}</ul>`}</section>${o ? g.ys.map(yr).join('') : ''}`; };
    return `<header class="top"><div class="wrap"><div class="id"><div class="photo">${SY.myFace(S)}</div><div><h1>${esc(S.me.n)}, ${S.age}${L('\u00a0tuổi', '')}</h1><p>${t(SY.nowLine(S))}</p>${S.way && !S.jail && !SY.wayOut(S) ? `<p class="bad">${L('Sa vào ', 'Caught in ')}${t(SY.WAY[S.way.k].t)}</p>` : ''}<div class="cash num ${nw < 0 ? 'bad' : ''}">${m(nw)}</div></div><div class="tools">${UI.langBtn()}<button type="button" class="icon" ${at('open', 'menu')} aria-label="${L('Trình đơn', 'Menu')}">${ic('menu')}</button></div></div>
      <button type="button" class="stats" ${at('open', 'trait')} aria-label="${L('Xem các chỉ số', 'See your scores')}">${STK.map(k => `<div class="stat"><span>${t(ST[k])} <b>${Math.round(S.st[k] || 0)}</b></span><i class="bar" style="--c:var(--${k})"><i style="width:${Math.round(S.st[k] || 0)}%"></i></i></div>`).join('')}</button></div></header>
      <main class="wrap grid feed">${F.old.map(fold).join('')}${F.now.map(yr).join('')}${wayBox(S)}${UI.guide(S)}</main>
      ${UI.undoTo(S) ? `<button type="button" class="skip bk" ${at('open', 'undo')}>${ic('back')}${L('Lùi 1 năm', 'Back 1 year')}</button>` : ''}<button type="button" class="skip"${S.fast ? ' hidden' : ''} ${at('skip')}>${ic('skip')}${L('Tua nhanh', 'Skip ahead')}</button>
      <nav class="nav"><div class="wrap">${[['work', 'work', L('Học và việc', 'School, work')], ['money', 'money', L('Tài sản', 'Assets')], 0, ['rel', 'rel', L('Quan hệ', 'People')], ['act', 'act', L('Hoạt động', 'Activities')]].map(x => x ? `<button type="button" class="tab" ${at('open', x[0])}>${ic(x[1])}${x[2]}${x[0] === 'act' && S.age >= 6 && SY.actsLeft(S) > 0 ? `<i class="cnt" aria-label="${L('còn ' + SY.actsLeft(S) + ' lượt', SY.actsLeft(S) + ' left')}">${SY.actsLeft(S)}</i>` : ''}</button>` : '<span></span>').join('')}
      <button type="button" class="stamp" ${at('age')}>${S.fast ? `<b>+</b><span>${L('tiếp', 'next')}</span>` : `<b>+1</b><span>${L('tuổi', 'year')}</span>`}</button></div></nav>`;
  }
  function askSheet(v) {
    return UI.sheet(`<div class="in ask">${v.turn ? `<p><span class="tag">${L('Bước ngoặt', 'Turning point')}</span></p>` : ''}<h2>${t(v.title)}</h2><p>${t(v.text)}</p>${v.law ? `<p class="lawnote">${t(v.law)}</p>` : ''}${v.choices.map((c, i) => `<button type="button" class="opt" ${at('pick', i)}${c.off ? ' disabled' : ''}>${t(c.label)}${c.sub ? `<small>${t(c.sub)}</small>` : ''}</button>`).join('')}</div>`);
  }
  const resultSheet = r => UI.sheet(`<div class="in ask"><h2>${t(r.title)}</h2><p>${t(r.text)}</p>${chips(r.delta)}${UI.pollLine ? UI.pollLine(r) : ''}</div><div class="foot">${btn('ok', undefined, L('Tiếp', 'Continue'), 'w')}</div>`);

  /* ---------- actions ---------- */
  const on = UI.on;
  /* which random questions came up in which life, so that a new life starts with ones the player has not met lately */
  const evs = () => Object.assign({ n: 0, e: {} }, store.get('ev') || {});
  function noted(S) { const v = evs(); let ch = 0; for (const id in S.seen) { const e = SY.EV[id]; if (e && !e.milestone && v.e[id] !== v.n) { v.e[id] = v.n; ch = 1; } } if (ch) store.set('ev', v); }
  function fresh() { const v = evs(), old = {}; v.n++; for (const id in v.e) if (v.n - v.e[id] <= 3) old[id] = v.n - v.e[id]; store.set('ev', v); return old; }
  const begin = o => UI.start(SY.create(Object.assign({ old: fresh() }, o)));
  UI.fresh = fresh;
  UI.put = S => { UI.S = S; UI.pv = UI.zn = undefined; UI.sht = 'prop'; UI.sg = UI.ptp = UI.af = 0; UI.wl = null; UI.pan = UI.res = null; UI.dec = {}; UI.gall = false; UI.scr = {}; UI.w = null; lastMain = ''; UI.save(); UI.draw(); };
  UI.start = S => { if (UI.unmark) { UI.unmark(); UI.mark(S); } UI.put(S); if (UI.hit) UI.hit('life-start'); };
  const settle = () => { const S = UI.S; if (S) noted(S); if (S && !S.alive) { bury(S); UI.pan = null; } UI.save(); UI.draw(); if (S && S.alive) { const l = document.querySelector('.feed .yr:last-child'); if (l) { const y = l.getBoundingClientRect().top + window.scrollY - document.querySelector('.top').offsetHeight - 4; window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } } };
  Object.assign(on, {
    rand: () => begin({}), short: () => begin({ fast: 1 }), cont: () => { UI.S = store.get('save'); if (UI.S) SY.kinFix(UI.S); UI.draw(); },
    fsex: v => { UI.form.sex = v; UI.draw(); }, fadj: v => { UI.form.adj = v; UI.draw(); },
    born: () => { const f = UI.form, nm = f.name.trim().replace(/\s+/g, ' '); begin({ custom: true, dis: f.dis || undefined, sex: f.sex, prov: f.prov, com: f.com || undefined, q: f.q, st: f.adj ? f.st : undefined, tal: f.adj ? f.tal : undefined, name: nm ? (nm.includes(' ') ? nm : 'Nguyễn ' + nm) : undefined }); },
    lang: () => {
      const low = document.documentElement.scrollHeight - window.scrollY; UI.k = 1 - UI.k; store.set('set', { k: UI.k, th: UI.th }); UI.toast(''); UI.draw();
      if (UI.S && UI.S.alive) window.scrollTo({ top: document.documentElement.scrollHeight - low, behavior: 'auto' });   // giữ đúng chỗ đang đọc, vì hai thứ tiếng dài ngắn khác nhau
    },
    theme: () => { const dark = getComputedStyle(document.documentElement).colorScheme === 'dark'; UI.th = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = UI.th; store.set('set', { k: UI.k, th: UI.th }); },
    open: v => { UI.toast(''); const [id, a] = v.split('|'); UI.open(id, a); },
    close: () => { UI.pan = null; UI.toast(''); UI.draw(); }, back: () => { const f = UI.pan && UI.pan.from; UI.pan = f || null; UI.draw(); },
    age: () => { UI.toast(''); if (UI.S.fast) SY.skip(UI.S, 10); else SY.ageUp(UI.S); settle(); }, skip: () => { UI.toast(''); SY.skip(UI.S, 10); settle(); }, dec: v => { UI.dec = Object.assign({}, UI.dec, { [v]: !(UI.dec || {})[v] }); UI.draw(); },
    pick: v => { const r = SY.choose(UI.S, +v); if (r && r.text) UI.res = r; settle(); }, ok: () => { UI.res = null; UI.draw(); },
    home: () => { UI.S = UI.pan = UI.res = null; UI.demo++; UI.draw(); }, giveup: () => { store.del('save'); if (UI.unmark) UI.unmark(); on.home(); }
  });
  UI.panels.menu = S => UI.sheet(UI.head(L('Trình đơn', 'Menu')) + `<div class="in">${[['lang', '', UI.k ? 'Tiếng Việt' : 'English'], ['theme', '', L('Đổi nền sáng, tối', 'Switch light or dark')], ...(UI.sndRow ? [UI.sndRow()] : []), ['open', 'undo', L('Quay lại một năm', 'Go back one year')], ['open', 'goals', L('Mục tiêu của đời này', 'Goals for this life')], ['open', 'gallery', L('Bộ sưu tập', 'Collection')], ['tips', '', UI.tipsOn() ? L('Tắt gợi ý trên màn hình chính', 'Hide suggestions on the main screen') : L('Bật gợi ý trên màn hình chính', 'Show suggestions on the main screen')], ['open', 'method', L('Phương pháp và ước tính', 'Method and estimates')], ['open', 'sources', L('Nguồn số liệu', 'Sources')], ['home', '', L('Về trang bìa (đã tự lưu)', 'Back to the cover (saved)')]].map(x => `<button type="button" class="opt" ${at(x[0], x[1])}>${x[2]}</button>`).join('')}<button type="button" class="opt bad" ${at('open', 'quit')}>${L('Bỏ cuộc đời này', 'Abandon this life')}</button></div>`);
  UI.panels.quit = S => UI.sheet(UI.head(L('Bỏ cuộc đời này?', 'Abandon this life?'), 1) + `<div class="in"><p>${L('Bản lưu của ', 'The save for ')}${esc(S.me.n)}${L(' sẽ bị xóa và không vào bộ sưu tập.', ' will be deleted and will not enter the collection.')}</p></div><div class="foot">${btn('giveup', undefined, L('Xóa và về trang bìa', 'Delete and go to the cover'), 'red w')}${btn('back', undefined, L('Chơi tiếp', 'Keep playing'), 'alt w')}</div>`);
  UI.input = {
    fname: v => { UI.form.name = v; }, fdis: v => { UI.form.dis = v; }, fst: (v, e) => { UI.form.st[e.dataset.k] = +v; e.previousElementSibling.textContent = v; }, ftal: (v, e) => { UI.form.tal[e.dataset.k] = +v; e.previousElementSibling.textContent = t(LV[+v + 2]); }, fprov: v => { UI.form.prov = +v; UI.form.com = ''; UI.draw(); }, fcom: v => { UI.form.com = v; }, fq: v => { UI.form.q = +v; UI.draw(); }
  };

  /* ---------- boot ---------- */
  UI.boot = async function (saved) {
    const set = store.get('set') || {}; UI.k = set.k ? 1 : 0; UI.th = set.th; if (UI.th) document.documentElement.dataset.theme = UI.th;
    try {
      const ver = document.documentElement.dataset.v;   // scripts/stamp.js puts it there when the game is deployed
      const raw = Object.fromEntries(await Promise.all(SY.FILES.map(async f => { const r = await fetch('data/' + f + '.json' + (ver ? '?v=' + ver : '')); if (!r.ok) throw new Error(f + ' ' + r.status); return [f, await r.json()]; })));
      SY.init(SY.build(raw));
    } catch (e) { app().innerHTML = `<main class="start grid"><div class="cover"><h1>Sơ Yếu Lý Lịch</h1><p>${L('Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.', 'The data did not load. Check your connection and try again.')}</p>${btn('reload', undefined, L('Tải lại', 'Reload'))}</div></main>`; on.reload = () => location.reload(); return; }
    if (saved && saved.k !== undefined) UI.k = saved.k ? 1 : 0;
    if (saved && saved.S && saved.S.v === 1) { UI.S = saved.S; SY.kinFix(UI.S); }
    UI.draw(); if (UI.count) UI.count.load();
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled) { const f = on[b.dataset.a]; if (f) f(b.dataset.v, b); return; }
    if (e.target.classList && e.target.classList.contains('shade') && UI.pan && !UI.res && !(UI.S && UI.S.q.length)) on.close();
  });
  const inp = e => { const i = e.target.dataset && e.target.dataset.i; if (i && UI.input[i]) UI.input[i](e.target.type === 'checkbox' ? e.target.checked : e.target.value, e.target); };
  document.addEventListener('input', e => { if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') inp(e); });
  document.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') inp(e); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && UI.pan && !UI.res && !(UI.S && UI.S.q.length)) on.close();
    if (e.key === 'Tab' && over().firstElementChild) { const f = [...over().querySelectorAll('button:not(:disabled), input, select, a[href]')]; if (!f.length) return; const a = document.activeElement, out = !over().contains(a); if (e.shiftKey && (a === f[0] || out)) { e.preventDefault(); f[f.length - 1].focus({ preventScroll: true }); } else if (!e.shiftKey && (a === f[f.length - 1] || out)) { e.preventDefault(); f[0].focus({ preventScroll: true }); } }
  });
})(globalThis.SY = globalThis.SY || {});
