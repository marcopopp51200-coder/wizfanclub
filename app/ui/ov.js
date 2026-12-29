/* Overlay-Seite: zeichnet Haupt-Overlay und Kalender. Der Kern schickt fertige Texte, Uhr und Countdowns laufen hier selbst weiter. */
'use strict';
const card = document.getElementById('card'), box = document.getElementById('m'), menu = document.getElementById('menu');
const svg = (k) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ((window.ICONS || {})[k] || window.ICONS.cal) + '</svg>'; return t.content.firstChild; };
const COL = { good: 'var(--good)', bad: 'var(--bad)', gold: 'var(--gold)', dim: 'var(--dim)' };
const col = (c) => COL[c] || (/^#f5c542$/i.test(c || '') ? 'var(--gold)' : c) || '';
const two = (n) => String(n).padStart(2, '0');
function left(ms) {                                                  // wie fmt_left() im Kern
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s >= 86400) return Math.floor(s / 86400) + (lang === 'de' ? ' T ' : ' d ') + Math.floor(s % 86400 / 3600) + ' h';
  return s >= 3600 ? Math.floor(s / 3600) + ':' + two(Math.floor(s % 3600 / 60)) + ':' + two(s % 60) : Math.floor(s / 60) + ':' + two(s % 60);
}
/* Ein Teil der Karte: wird nur neu gebaut, wenn sich seine Daten ändern */
const parts = new Map();
function part(name, data, build) {
  let p = parts.get(name); const j = JSON.stringify(data);
  if (!p) { p = { e: h('div', { class: 'part' }), j: null }; parts.set(name, p); card.append(p.e); }
  if (p.j !== j) { p.j = j; const n = data == null || (Array.isArray(data) && !data.length) ? [] : [].concat(build(data, p.e)); p.e.replaceChildren(...n); p.e.hidden = !n.length; }
  return p.e;
}
const ticks = new Map();                                             // was jede Sekunde weiterläuft

/* ---------- Haupt-Overlay ---------- */
const head = h('h1'), clk = h('small'), dot = h('i', { class: 'dot' });
function drawOv(d) {
  root.style.setProperty('--fs', d.fs * 96 / 72 + 'px'); root.style.setProperty('--ba', d.ba); root.style.setProperty('--sp', d.sp + 'px'); root.style.setProperty('--wadd', d.wadd + 'px');
  root.dataset.box = FEST && d.box === 'none' ? 'flat' : d.box; root.dataset.st = d.style;
  if (d.style === 'bar') return drawBar(d);
  if (card.classList.contains('leiste')) { card.className = ''; card.replaceChildren(); parts.clear(); }
  if (!parts.has('hd')) card.append(part('hd', 1, () => h('div', { class: 'hd' }, h('span', { class: 'lg' }, 'W'), head, dot, clk)));
  text(head, d.head); clk.hidden = !d.clock;
  part('tm', d.tm.length ? [d.tm, d.tmc] : null, ([L, c]) => { const r = L.map((t) => { const v = h('span'), b = h('i'); return { t, v, b, e: h('div', { class: 'ln tm' }, h('span', {}, t[0] + ' ' + t[1]), v, b) }; }); ticks.set('tm', () => r.forEach((x) => timer(x, c))); return r.map((x) => x.e); });
  if (!d.tm.length) ticks.delete('tm');
  part('kb', d.kb.concat(d.lines), (L) => { const run = []; const o = L.map(([a, b, c]) => { const v = h('span'), e = h('div', { class: 'ln' }, h('span', {}, a), v); e.style.color = col(c); if (typeof b === 'number') run.push([v, b]); else text(v, b); return e; }); ticks.set('kb', () => run.forEach(([v, b]) => { const s = Math.max(0, Math.floor((b - Date.now()) / 1000)); text(v, s < 3600 ? Math.ceil(s / 60) + (lang === 'de' ? ' Min' : ' min') : Math.floor(s / 3600) + ':' + two(Math.floor(s % 3600 / 60)) + ' h'); })); return o; });
  goals(d.goals);
  part('al', d.al, (L) => { const bl = []; const o = L.map((a) => { const e = h('div', { class: 'al' }, h('b', {}, (a.i + '  ' + a.t).trim()), a.s ? a.s.split('\n').map((x) => h('span', {}, x)) : null); e.style.setProperty('--c', a.c); bl.push([e, a]); return e; }); ticks.set('al', () => bl.forEach(([e, a]) => { e.classList.toggle('bl', !!a.b && Date.now() - a.b < (S.all && S.all.bs != null ? S.all.bs : 10) * 1000); e.hidden = Date.now() > a.u; })); return o; });
  part('mk', d.mk, (m) => { const run = []; const o = h('div', { class: 'mk' }, h('h2', {}, m.h), m.r.map((r) => { const v = h('span'), e = h('div', { class: 'mr' }, h('i'), h('b', {}, r[0]), r[1] ? h('span', {}, r[1]) : null, v); run.push([e, v, r]); return e; })); o.firstChild.style.color = m.all ? 'var(--gold)' : 'var(--bad)'; ticks.set('mk', () => run.forEach(([e, v, r]) => { const s = (Date.now() - r[2]) / 1000; e.style.color = r[3] || (s < 60 ? 'var(--good)' : s < 120 ? 'var(--warn)' : 'var(--bad)'); text(v, s < 60 ? '<1 Min' : Math.floor(s / 60) + ' Min'); })); return o; });
  values(d);
  dot.dataset.on = d.fl > Date.now() ? '2' : String(d.ok); dot.title = d.live;
  tick();
}
function timer(x, c) {
  const now = Date.now(), l = x.t[2] - now, fin = l <= 0, bs = (S.all && S.all.bs != null ? S.all.bs : 10) * 1000, lauf = fin && x.t[5] > now;   // lauf: Baulur-Run / Ark hat angefangen und läuft noch
  text(x.v, lauf ? (lang === 'de' ? 'läuft · ' : 'running · ') + left(x.t[5] - now) : fin ? '✔' : left(l)); x.e.classList.toggle('fin', fin && -l < bs);
  if (lauf) { x.e.style.color = 'var(--gold)'; x.b.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (x.t[5] - now) / Math.max(1, x.t[5] - x.t[2]))) + ')'; return; }
  x.e.style.color = fin ? 'var(--good)' : !c[0] ? 'var(--gold)' : l <= c[2] * 1000 ? 'var(--bad)' : l <= c[1] * 1000 ? 'var(--warn)' : 'var(--good)';
  x.b.style.transform = 'scaleX(' + (fin || !x.t[4] ? 1 : Math.max(0, Math.min(1, l / 1000 / x.t[4]))) + ')';
}
let goalE = [];
function goals(L) {                                                  // Balken wachsen weich, deshalb nicht neu bauen
  const e = part('goals', L.map((g) => [g[0], g[4]]), (K) => { goalE = K.map(([n]) => { const v = h('b'), b = h('i'); return { v, b, e: h('div', { class: 'goal' }, h('div', {}, h('span', {}, n), v), h('div', { class: 'bar' }, b)) }; }); return goalE.map((x) => x.e); });
  L.forEach((g, i) => { const c = g[3] >= 100 ? 'var(--good)' : col(g[4]), x = goalE[i]; if (!x) return; text(x.v, g[1] + (g[3] >= 100 ? '  ✔ ' + (g[5] || '') : ' · ' + g[3] + ' %')); x.v.style.color = c; e.children[i].style.setProperty('--c', c); x.b.style.transform = 'scaleX(' + g[2] + ')'; });
}
let valE = new Map();
function values(d) {
  const tiles = d.style, K = d.rows.map((r) => r[0] + r[1] + r[2] + (r[5] || ''));
  const e = part('val', K.length ? [tiles, K] : null, () => { valE = new Map(); return d.rows.map((r) => { const b = h('b'), s = h('span', { title: r[2] }, tiles === 'mini' && r[1] ? r[1] : (r[1] ? r[1] + '  ' : '') + r[2]); if (r[5]) s.style.color = r[5]; const x = h('div', { class: 'v' }, s, b); valE.set(r[0], { x, b, v: null }); return x; }); });
  e.className = tiles; e.style.setProperty('--cols', d.rows.length > 1 ? 2 : 1);
  for (const r of d.rows) {
    const o = valE.get(r[0]); if (!o) continue;
    o.b.style.color = r[4] === 'kpl' ? (d.fl > Date.now() ? 'var(--gold)' : '') : col(r[4]);
    if (o.v !== r[3]) { const old = o.v; o.v = r[3]; text(o.b, r[3]); if (old != null) { o.x.classList.remove('neu'); void o.x.offsetWidth; o.x.classList.add('neu'); } }
  }
}
function drawBar(d) {
  if (!card.classList.contains('leiste')) { card.replaceChildren(); parts.clear(); ticks.clear(); card.className = 'leiste'; card.dataset.j = ''; }
  const P = [];
  for (const a of d.al) P.push([a.i, a.t, a.c]);
  if (d.mk) for (const m of d.mk.r.slice(0, 5)) { const s = (Date.now() - m[2]) / 1000; P.push(['●', m[0], m[3] || (s < 60 ? 'var(--good)' : s < 120 ? 'var(--warn)' : 'var(--bad)')]); }
  for (const r of d.rows) P.push([r[1], r[3], r[4] === 'kpl' ? '' : col(r[4])]);
  dot.dataset.on = String(d.ok); const j = JSON.stringify(P);
  if (card.dataset.j !== j) { card.dataset.j = j; card.replaceChildren(dot, ...P.map(([i, v, c]) => { const e = h('span', { class: 'p' }, i ? h('i', {}, i) : null, h('b', {}, v)); e.lastChild.style.color = c; return e; })); }
}

/* ---------- Kalender ---------- */
function when(q, now) {                                              // dieselbe Regel wie CalWin.when() im Kern
  if (q.a <= now) return T('cw_run', { t: left(q.b - now) });
  const day = (t) => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; }, d = day(q.a) - day(now), s = q.a - now;
  if (s < 432e5 || d === 0) return s >= 36e5 ? T('cw_in_h', { t: left(s).replace(/:\d\d$/, '') }) : T('cw_in_m', { t: left(s) });
  if (d === 1) return T('cw_tom');
  return d >= 12 ? T('cw_in_w', { n: Math.floor(d / 7 + 0.5) }) : T('cw_in_d', { n: d });
}
function drawCal(d) {
  root.dataset.box = FEST && d.box === 'none' ? 'flat' : d.box; root.dataset.cs = d.st;
  root.style.setProperty('--fs', d.fs * 96 / 72 + 'px'); root.style.setProperty('--ba', d.ba);
  if (!parts.has('hd')) { part('hd', 1, () => h('div', { class: 'hd' }, h('span', { class: 'lg' }, 'W'), h('h1', {}, T('cw_title')), h('i'))); }
  const run = [], loc = lang === 'de' ? 'de-DE' : 'en-GB';
  part('ev', d.r.length ? [d.r, d.date, d.st] : null, () => d.r.map((q, nr) => {
    const t = h('time'), n = [];
    q.rot.forEach(([x, m], i) => { if (i) n.push(m || q.rot[i - 1][1] ? ' ' : ', '); n.push(m ? h('em', {}, x) : x); });
    if (q.you) n.push(' ', h('u', {}, q.you)); if (q.cost) n.push((n.length ? ' · ' : '') + q.cost + ' Gems'); if (q.miss) n.push(' ', h('s', {}, '−' + q.miss));
    const e = h('div', { class: d.st === 'next' && !nr ? 'ev gross' : 'ev' }, h('span', { class: 'ic' }, svg(q.k === 'rem' ? 'clock' : q.k)), h('b', {}, q.n), t, h('p', {}, n),
      h('span', { class: 'd' }, !d.date ? '' : q.k === 'baul' || q.k === 'rem' || q.k === 'ark' || q.k === 'kvk' ? new Date(q.a).toLocaleString(loc, Object.assign({ weekday: 'short', hour: '2-digit', minute: '2-digit' }, S.all && S.all.utc ? { timeZone: 'UTC' } : {})) + (S.all && S.all.utc ? ' UTC' : '') : new Date(q.a).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' })));
    e.style.setProperty('--c', 'var(--ev-' + (/^(egg|hammer|mtg|mge|house|baul|ark|kvk|craft|rem)$/.test(q.k) ? q.k : 'own') + ')'); run.push([e, t, q]); return e;
  }));
  part('no', d.r.length ? null : 1, () => h('p', { class: 'leer' }, T('cw_none')));
  ticks.set('cal', () => run.forEach(([e, t, q]) => { const n = Date.now(); text(t, when(q, n)); e.dataset.run = q.a <= n ? '1' : '0'; }));
  tick();
}

/* ---------- Takt, Größe, Aussehen ---------- */
function tick() {
  const n = new Date(), u = !!(S.all && S.all.utc);
  text(clk, n.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', Object.assign({ weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }, u ? { timeZone: 'UTC' } : {})) + ' · ' + two(u ? n.getUTCHours() : n.getHours()) + ':' + two(u ? n.getUTCMinutes() : n.getMinutes()) + (u ? ' UTC' : ''));
  for (const f of ticks.values()) f();
}
(function beat() { setTimeout(() => { if (ready) tick(); beat(); }, 1000 - Date.now() % 1000 + 5); })();
let sent = '', shr = 0;
function size() {                                                    // Fenster so groß wie die Karte (+ Rand für den Schatten)
  const r = box.getBoundingClientRect(), q = devicePixelRatio || 1, w = Math.ceil((box.offsetWidth + (FEST ? 0 : 1)) * q), hh = Math.ceil((box.offsetHeight + (FEST ? 0 : 1)) * q), s = w + 'x' + hh;
  if (s === sent || !r) return;
  const old = sent.split('x').map(Number), go = () => { sent = s; tell({ k: 'size', w, h: hh, m: FEST ? 0 : Math.round(16 * q) }); };
  clearTimeout(shr); if (sent && w <= old[0] && hh <= old[1]) shr = setTimeout(go, 220); else go();        // wachsen sofort, schrumpfen kurz später: nichts wird abgeschnitten
}
new ResizeObserver(size).observe(box);
function look() {
  const t = LOOK.norm(S.all && S.all.look), k = LOOK.paint(root, t);
  root.dataset.skin = t.skin; root.style.colorScheme = k.light ? 'light' : 'dark';
}
const DRAW = Object.assign({ ov: drawOv, cal: drawCal }, DRAWX), ZEICHNE = DRAW[ID] || DRAW[ID.split('_')[0]];
let due = false;
function draw() { due = false; if (S[ID]) ZEICHNE(S[ID]); root.classList.toggle('blink', !!(S.all && S.all.blink === ID)); if (!ready && S[ID]) { ready = true; tick(); size(); root.classList.add('da'); tell({ k: 'ready' }); fetch('/api/ready', { method: 'POST', headers: { 'X-Key': KEY }, body: JSON.stringify({ ms: Math.round(performance.now()), gpu: 'Overlay' }) }).catch(() => {}); } }
onState = (n) => {
  if (n.all && 'look' in n.all) look();
  if (!due) { due = true; queueMicrotask(draw); }
};
if (HOST) HOST.addEventListener('message', (e) => {
  if (e.data === 'zu') { root.classList.remove('da'); setTimeout(() => tell({ k: 'weg' }), 200); } else if (e.data === 'da') root.classList.add('da');
  else if (e.data === 'fort') root.classList.add('fort'); else if (e.data === 'her') requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('fort')));
  else if (e.data === 'spiegel') spiegel();
});
/* „Maus geht durch“: Windows zeigt nur ein Bild dieser Seite. Bei jeder Änderung Bescheid sagen, solange sich etwas bewegt auch zwischendurch. */
let sp = false;
function spiegel() {
  if (sp) return; sp = true; root.classList.add('sp'); let z = 0;
  const neu = () => { tell({ k: 'neu' }); clearTimeout(z); z = setTimeout(() => { if (document.getAnimations().some((a) => a.playState === 'running')) neu(); else tell({ k: 'neu' }); }, 110); };
  new MutationObserver(neu).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
  document.addEventListener('load', neu, true); if (document.fonts) document.fonts.ready.then(neu); neu();
}

/* ---------- Maus: ziehen, Rechtsklick, Doppelklick ---------- */
const lock = () => !!(S[ID] && S[ID].lock);
card.addEventListener('pointerdown', (e) => { if (e.button === 0) { closeMenu(); if (!lock()) tell({ k: 'drag' }); } });
card.addEventListener('dblclick', () => cmd('ov_copy'));
let mt = 0;
const closeMenu = () => { menu.hidden = true; clearTimeout(mt); };
function items(L) {
  return L.map((it) => {
    if (!it) return h('hr');
    const b = h('button', { type: 'button', 'data-on': it.on ? '1' : null, 'data-sub': it.sub ? '1' : null, 'aria-expanded': it.sub ? 'false' : null }, it.t);
    if (!it.sub) { b.addEventListener('click', async () => { closeMenu(); if (it.n != null) await cmd('ov_menu_do', { n: it.n }); }); return b; }
    const d = h('div'); d.hidden = true; b.addEventListener('click', () => { if (!d.childNodes.length) d.append(...items(it.sub).flat()); d.hidden = !d.hidden; b.setAttribute('aria-expanded', String(!d.hidden)); });
    return [b, d];
  }).flat();
}
addEventListener('contextmenu', async (e) => {
  e.preventDefault(); if (menu.contains(e.target)) return; if (!menu.hidden) return closeMenu();
  if (S[ID] && S[ID].k === 'aus') return;
  const L = await cmd('ov_menu', { y: (e.clientY - card.getBoundingClientRect().top) * (devicePixelRatio || 1) }); menu.replaceChildren(...items(L || []), h('hr'), h('button', { type: 'button', onclick: closeMenu }, T('ovn_close'))); menu.hidden = false; keep();
});
const keep = () => { clearTimeout(mt); mt = setTimeout(closeMenu, 15000); };
menu.addEventListener('pointermove', keep);
connect();
