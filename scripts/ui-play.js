/* Plays the real interface in Node with no browser: draws every screen in both languages and presses buttons at random.
   node scripts/ui-play.js [first seed] [last seed] [steps]. Used by tests/ui.test.js. */
const fs = require('fs'), path = require('path');
const els = {}, el = id => els[id] || (els[id] = mk(id));
function mk(id) {
  return { id, innerHTML: '', textContent: '', value: '', dataset: {}, style: {}, scrollTop: 0, offsetHeight: 0, scrollHeight: 0, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, focus() {}, contains: () => false, closest: () => null,
    getBoundingClientRect: () => ({ top: 0, left: 0, right: 0, width: 1, height: 1 }), querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, removeAttribute() {}, scrollIntoView() {}, get firstElementChild() { return this.innerHTML ? mk('') : null; }, previousElementSibling: { textContent: '' } };
}
const mem = {};
const G = globalThis, def = (k, v) => Object.defineProperty(G, k, { value: v, configurable: true, writable: true });
def('document', { getElementById: el, documentElement: mk('html'), body: mk('body'), activeElement: null, referrer: '', addEventListener() {}, querySelector: () => mk(''), querySelectorAll: () => [], createElement: () => mk('') });
def('window', { scrollTo() {}, scrollY: 0, addEventListener() {} }); def('matchMedia', () => ({ matches: false })); def('innerWidth', 375); def('innerHeight', 812);
def('getComputedStyle', () => ({ colorScheme: 'dark' }));
def('localStorage', { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } });
def('navigator', { clipboard: { writeText: () => Promise.resolve() }, sendBeacon: () => true }); def('setTimeout', () => 0); def('clearTimeout', () => {});
const SY = require('./engine.js'), dir = path.join(__dirname, '..', 'game');
for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/<script src="(ui[^"]*)"/g)) require(path.join(dir, m[1]));
const UI = SY.ui, over = () => el('over').innerHTML, app = () => el('app').innerHTML;
const BAD = /undefined|\bNaN\b|\[object|\{[a-z]\w*\}|\bnull\b|Infinity|\u2014/, un = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/* what is wrong with a piece of HTML */
function faults(h) {
  const out = [], text = h.replace(/<[^>]*>/g, '\u0001'); let m = text.match(BAD); if (m) out.push('text: ' + text.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\u0001+/g, ' | '));
  m = text.match(/&lt;\/?[a-z]+/); if (m) out.push('raw tag: ' + text.slice(Math.max(0, m.index - 20), m.index + 30));
  if (UI.k) { m = text.match(/(?<![\p{L}\d])a (?=[aeiou])(?!one|once|eu|uni|use)\w+|\b(?<![.,\d])1 (?:years|months|points|people|branches|homes)\b|\b(?<![.,\d])1\u0001* (?:years|points)\b/u); if (m) out.push('grammar: ' + text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\u0001+/g, ' | ')); }
  m = text.match(/[^.]\.\.(?!\.)|\?\.|[a-zà-ỹ] ,[^,]/); if (m) out.push('punctuation: ' + text.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\u0001+/g, ' | '));
  m = h.match(/="[^"]*(undefined|NaN|\[object)[^"]*"/); if (m) out.push('attribute: ' + m[0].slice(0, 90));
  for (const t of ['div', 'ul', 'li', 'button', 'p', 'section', 'label', 'select', 'span', 'b', 'small']) { const a = (h.match(new RegExp('<' + t + '[\\s>]', 'g')) || []).length, z = (h.match(new RegExp('</' + t + '>', 'g')) || []).length; if (a !== z) out.push('tags <' + t + '> ' + a + ' open, ' + z + ' closed'); }
  for (const b of h.matchAll(/data-a="([^"]*)"(?: data-v="([^"]*)")?/g)) { if (!UI.on[b[1]]) out.push('no handler for ' + b[1]); if (b[1] === 'open' && !UI.panels[un(b[2] || '').split('|')[0]]) out.push('no panel ' + b[2]); }
  for (const b of h.matchAll(/data-i="([^"]*)"/g)) if (!UI.input[b[1]]) out.push('no input ' + b[1]);
  return out;
}
const buttons = h => [...h.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].filter(b => !/\sdisabled/.test(b[1])).map(b => ({ a: (b[1].match(/data-a="([^"]*)"/) || [])[1], v: b[1].includes('data-v="') ? un(b[1].match(/data-v="([^"]*)"/)[1]) : undefined, l: b[2].replace(/<[^>]*>/g, ' ').trim().slice(0, 60) })).filter(b => b.a);
const nums = (o, p, d) => { for (const k in o) { const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) return p + '.' + k + ' is ' + v; if (v && typeof v === 'object' && d < 7) { const r = nums(v, p + '.' + k, d + 1); if (r) return r; } } return null; };
/* found: Map of a short key to { n, where, trail } */
function run(seed, steps, found, seen) {
  let s = (seed * 7919 + 13) >>> 0; const R = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, pick = a => a[Math.floor(R() * a.length)];
  const trail = [], add = (k, where) => { const x = found.get(k); if (x) x.n++; else found.set(k, { n: 1, where, seed, trail: trail.slice(-6) }); };
  const where = () => (UI.S ? 'age ' + UI.S.age + ' ' : '') + (UI.res ? 'result' : UI.S && UI.S.q && UI.S.q.length ? 'q:' + UI.S.q[0].id : UI.pan ? 'panel ' + UI.pan.id + '|' + UI.pan.v : 'main');
  const id = () => UI.res ? 'result' : UI.S && UI.S.alive && UI.S.q.length ? 'q:' + UI.S.q[0].id : UI.pan ? 'panel:' + UI.pan.id : 'main';
  const guard = (n, f) => { try { f(); return true; } catch (e) { add('CRASH ' + n + ': ' + e.message + ' @' + ((e.stack.split('\n')[1] || '').match(/([\w-]+\.js:\d+)/) || [])[1], where()); return false; } };
  const check = () => { for (const k of [1, 0]) { UI.k = k; if (!guard('draw ' + id(), () => UI.draw())) { UI.pan = UI.res = null; return; } for (const f of faults(over() || app())) add(id() + (k ? ' EN ' : ' VI ') + f, where()); } seen[id()] = (seen[id()] || 0) + 1; };
  for (const k in mem) delete mem[k]; UI.S = UI.pan = UI.res = null; UI.k = 0;
  const o = pick([{}, {}, { q: 8 }, { q: 1 }, { q: 7, st: { hp: 90, joy: 80, iq: 90, rep: 70, bea: 85 } }]); guard('start', () => UI.start(SY.create(Object.assign({ seed }, o))));
  for (let i = 0; i < steps; i++) {
    check(); const S = UI.S; if (S) { const b = nums(S, 'S', 0); if (b) { add('number ' + b.replace(/\.\d+/g, '.#'), where()); return; } if (S.alive && S.age >= 18 && R() < 0.004) S.cash += pick([5e8, 1e10, 2e11]); }
    if (!S) { guard('start', () => UI.start(SY.create({ seed: seed * 1000 + i }))); continue; }
    const inp = [...over().matchAll(/data-i="([^"]*)"(?: data-k="([^"]*)")?/g)];
    if (inp.length && R() < 0.15) { const x = pick(inp), v = x[1] === 'pv' || x[1] === 'fprov' ? String(Math.floor(R() * 34)) : pick(['', '5', '500', '100000', 'a', 'Hà Nội']); if (!['zn', 'fcom', 'fq', 'fst', 'ftal', 'osf', 'osc', 'wf'].includes(x[1])) { trail.push('type ' + x[1] + '=' + v); guard('input ' + x[1], () => UI.input[x[1]](v, Object.assign(mk(''), { dataset: { k: x[2] } }))); } continue; }
    const B = buttons(over() || app()).filter(b => !['home', 'giveup', 'theme', 'lang'].includes(b.a) && !(b.a === 'open' && b.v === 'quit') && !(b.a === 'skip' && R() < 0.8)); if (!B.length) { add('stuck: no button on ' + id(), where()); UI.pan = UI.res = null; continue; }
    let b = pick(B); if (over() && R() < 0.12) b = B.find(x => x.a === 'close') || b; else if (!over() && R() < 0.35) b = B.find(x => x.a === 'age') || b;
    trail.push(b.a + ' ' + (b.v === undefined ? '' : b.v) + ' "' + b.l + '"'); const h0 = over() + app() + el('toast').innerHTML, s0 = JSON.stringify(S);
    if (!guard('press ' + b.a + (b.a === 'open' ? ' ' + b.v.split('|')[0] : ''), () => UI.on[b.a](b.v, mk('')))) { UI.pan = UI.res = null; continue; }
    if (!['back', 'close'].includes(b.a) && over() + app() + el('toast').innerHTML === h0 && UI.S === S && JSON.stringify(S) === s0 && !/^(seg|theme)$/.test(b.a)) seen['dead ' + b.a] = (seen['dead ' + b.a] || 0) + 1;
    if (/undefined|NaN|\[object|\{\w+\}/.test(el('toast').innerHTML)) add('toast after ' + b.a + ': ' + el('toast').innerHTML.slice(0, 120), where());
  }
}
module.exports = { SY, UI, run, faults, buttons, over, app };
if (require.main === module) {
  const [a, z, n] = [process.argv[2] || 1, process.argv[3] || 5, process.argv[4] || 1500].map(Number), found = new Map(), seen = {}, T = Date.now();
  for (let i = a; i <= z && Date.now() - T < 50000; i++) run(i, n, found, seen);
  for (const [k, x] of [...found].sort((p, q) => q[1].n - p[1].n)) console.log(x.n + 'x', k, '\n    at', x.where, 'seed', x.seed, '\n    ', x.trail.slice(-3).join(' > '));
  console.log('time', Date.now() - T, 'panels not opened:', Object.keys(UI.panels).filter(p => !seen['panel:' + p]).join(' '), '\ndead presses:', Object.entries(seen).filter(x => /^dead/.test(x[0])).map(x => x.join(' ')).join(', '));
}
