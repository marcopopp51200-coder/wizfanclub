/* Ark-Overlay: zeichnet die Anzeigen aus dem Website-Replay (aoo-live.js) durchsichtig über das Spiel.
   Die Zeit kommt vom Kern, der sie von der Uhr im Spiel abliest; dazwischen läuft sie hier selbst weiter. */
'use strict';
const cv = document.getElementById('cv'), bar = document.getElementById('edit');
let V = null, W = null, OVS = null, asked = '', pct = 0, t = null, last = 0, vis = true, loaded = 0;
/* freier Platz für die Anzeigen des Spiels (an einem echten 4K-Bild ausgemessen, Anteile der Bildhöhe): Punkte, Namen und Skill-Meldung oben, Zeiten links, Karte rechts, Replay-Leiste unten, Relikte unten rechts */
const PLATZ = [0.142, 0.283, 0.176, 0.152, 0.236];
const conf = (a) => Object.assign({ sf: PLATZ, pos: a.p || {}, osz: a.sz || 1, oal: a.al || 0.84, at: a.at_, nf: a.nf, nb: a.nb, nr: a.nr, np: a.np, ne: a.ne, umg: a.umg || [] }, a.o);
const weg = () => !vis || !!(S.ark && S.ark.h);                        // Spiel verdeckt, Uhr noch nicht bekannt oder Replay gerade nicht im Bild: fertig gebaut, aber unsichtbar
const goal = (a) => a.t + (a.v ? (Date.now() - a.at) / 100 * a.v : 0);

function build() {                                                   // dem Rechner im Hintergrund sagen, was da ist
  const a = S.ark; if (!a || !a.id || !W) return;
  const need = !!V && goal(a) > loaded - 900 * Math.max(1, a.sp), k = [a.id, a.n, a.mt, a.done, need].join();
  if (k === asked) return; asked = k; W.postMessage({ id: a.id, done: a.done, need, key: KEY });
}
function got2(e) {
  const m = e.data, a = S.ark; if (!a || m.id !== a.id) return;
  if (m.k === 'p') { pct = m.p; return; }
  if (m.k === 'e') { log('Error Replay bauen: ' + m.m); return; }
  const t0 = performance.now(); if (V) V.free();
  OVS = { canvas: cv, o: conf(a), part: !m.all, off: weg(), save: (o) => { if (!S.ark.edit) return; const s = {}; for (const k in S.ark.o) s[k] = !!o[k]; cmd('ark_pos', { p: o.pos || {}, o: s }); } };
  V = AooLive.viewer(m.R, { ov: OVS }); loaded = V.dur; if (a.edit) V.edit(true);
  cmd('ark_done', { id: a.id, sec: Math.round(V.dur / 10), all: m.all, ms: m.ms + Math.round(performance.now() - t0) }).catch(() => {}); root.classList.toggle('da', !weg()); build();
}
/* Solange noch nichts fertig ist: kleiner Hinweis oben, damit man sieht, dass etwas passiert */
function waiting() {
  const q = devicePixelRatio || 1, g = cv.getContext('2d'), w = cv.clientWidth, s = T('ovn_prep') + (pct ? ' ' + Math.round(pct * 100) + ' %' : ' …');
  if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(cv.clientHeight * q); }
  g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, cv.clientHeight); if (weg()) return; g.translate(0, cv.clientHeight * PLATZ[0]); g.font = '600 14px "Segoe UI", system-ui'; const b = g.measureText(s).width + 28;
  g.fillStyle = 'rgba(11,14,22,.88)'; g.beginPath(); g.roundRect((w - b) / 2, 10, b, 30, 15); g.fill(); g.strokeStyle = 'rgba(245,197,66,.5)'; g.stroke(); g.fillStyle = '#fde68a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, 25.5);
}
/* Nur zeichnen, wenn es etwas zu sehen gibt: 4 Bilder je Sekunde, beim Ein- und Ausblenden 16. Vorher waren es ständig 30 über den ganzen Bildschirm, das kostet im Spiel Leistung. */
function takt() {
  const a = S.ark; setTimeout(takt, !a || weg() ? 350 : a.edit ? 30 : !V ? 200 : V.lebhaft() ? 60 : 250); requestAnimationFrame(frame);
}
function frame(n) {
  const dt = last ? Math.min(0.5, (n - last) / 1000) : 0; last = n;
  const a = S.ark; if (!a) return; if (!V) { waiting(); return; }
  if (weg()) { if (OVS && !OVS.off) { OVS.off = true; setTimeout(() => { if (V && weg()) V.draw(0); }, 230); } t = null; return; }
  if (OVS && OVS.off) OVS.off = false;
  const g = goal(a);
  if (t === null || Math.abs(g - t) > 15 * Math.max(1, a.sp)) t = g;                              // Sprung im Replay
  else { t += dt * 10 * a.v; t += (g - t) * Math.min(1, dt * 2.5); }                               // kleine Korrekturen weich einarbeiten, damit nichts zuckt
  V.set(t, a.sp || 1); V.draw(a.v ? dt : 0);
}
setInterval(build, 4000);
let rj = '', gj = '', zieht = false, gemeldet = 0;
/* Dem Fenster sagen, wo Felder liegen: Beim Anordnen fängt es die Maus nur dort ab, dazwischen lässt sich die Karte im Spiel weiter bewegen. */
function platz(ganz) {
  const q = devicePixelRatio || 1, L = ganz ? null : V && !weg() ? V.panes().map((p) => [p.x, p.y, p.x + p.w, p.y + p.h]) : [];
  if (L && !bar.hidden) { const b = bar.getBoundingClientRect(); L.push([b.left, b.top, b.right, b.bottom]); }
  const r = L && L.map((p) => p.map((v) => Math.round(v * q))), j = JSON.stringify(r); if (j !== gj) { gj = j; tell({ k: 'rgn', r }); }
  if (r && r.length && V && !gemeldet++) cmd('ark_da', { n: r.length }).catch(() => {});
}
setInterval(() => { if (!zieht) platz(); }, 300);
addEventListener('pointerdown', () => { zieht = true; platz(true); }, true);
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, () => { zieht = false; setTimeout(platz, 60); }, true);
setInterval(() => { if (!V) return; const q = devicePixelRatio || 1, r = V.panes().map((p) => [p.x, p.y, p.x + p.w, p.y + p.h].map((v) => Math.round(v * q))), j = JSON.stringify(r); if (j !== rj) { rj = j; cmd('ark_r', { r }).catch(() => {}); } }, 3000);

onState = (n) => {
  if (n.all && n.all.lang) { try { localStorage.setItem('lang', n.all.lang); } catch (e) { /* egal */ } }
  const a = S.ark, d = n.ark; if (!a || !d) return;
  if ('id' in d && V && d.id !== undefined) { if (W && asked && asked.split(',')[0] !== a.id) { V.free(); V = null; t = null; pct = 0; asked = ''; } }
  if (V && ['o', 'p', 'sz', 'al', 'at_', 'nf', 'nb', 'nr', 'np', 'ne', 'umg'].some((k) => k in d)) V.opts(conf(a));
  if ('edit' in d) { root.classList.toggle('edit', a.edit); bar.hidden = !a.edit; bar.firstChild.textContent = T('ovn_edit'); bar.lastChild.textContent = T('ovn_done'); if (V) V.edit(a.edit); }
  if ('h' in d) root.classList.toggle('da', !weg());
  if (!ready) { ready = true; root.classList.toggle('da', !weg()); tell({ k: 'ready' }); fetch('/api/ready', { method: 'POST', headers: { 'X-Key': KEY }, body: JSON.stringify({ ms: Math.round(performance.now()), gpu: 'Ark' }) }).catch(() => {}); }
  build();
};
bar.lastChild.addEventListener('click', () => cmd('ark_pos', { done: true }));
if (HOST) HOST.addEventListener('message', (e) => {
  if (e.data === 'zu') { vis = false; root.classList.remove('da'); setTimeout(() => tell({ k: 'weg' }), 220); } else if (e.data === 'da') { vis = true; root.classList.toggle('da', !weg()); }
});
const s = document.createElement('script'); s.src = '/aoo-live.js';
s.onload = () => { W = new Worker('ark-bau.js'); W.onmessage = got2; W.onerror = (e) => log('Error Rechner: ' + e.message); connect(); takt(); };
s.onerror = () => log('Error aoo-live.js fehlt'); document.head.append(s);
