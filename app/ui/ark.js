/* Ark-Overlay: zeichnet die Anzeigen aus dem Website-Replay (aoo-live.js) durchsichtig über das Spiel.
   Die Zeit kommt vom Kern, der sie von der Uhr im Spiel abliest; dazwischen läuft sie hier selbst weiter. */
'use strict';
const cv = document.getElementById('cv'), bar = document.getElementById('edit');
/* „bild“ (App unter Windows): Diese Seite rechnet und zeichnet nur, unsichtbar in einem winzigen Fenster. Jedes Feld geht als fertiges Bild an den Fenster-Prozess, der es über das Spiel legt. */
const BILD = Q.has('bild'), c2 = cv.getContext('2d', BILD ? { willReadFrequently: true } : undefined);
const DPR = devicePixelRatio || 1; let gr = null;                                                       // [Breite, Höhe] des Spiels in Bildpunkten
let V = null, W = null, OVS = null, asked = '', pct = 0, t = null, last = 0, vis = true, loaded = 0;
/* freier Platz für die Anzeigen des Spiels (an einem echten 4K-Bild ausgemessen, Anteile der Bildhöhe): Punkte, Namen und Skill-Meldung oben, Zeiten links, Karte rechts, Replay-Leiste unten, Relikte unten rechts */
const PLATZ = [0.142, 0.283, 0.176, 0.152, 0.236];
/* Anzeigen des Spiels (an echten Bildern ausgemessen, Einheit: Bildhöhe = 900, Rand links, Mitte oder rechts): Punkte und Namen, Skill-Meldung, Schalter, Zeiten, Karte, Liste, Relikte links und rechts, Replay-Leiste, Verlassen, Knopf unten rechts. Die Felder suchen sich einen Platz daneben. */
const SPIEL = [[420, 0, 1180, 72, 0], [560, 72, 1040, 124, 0], [0, 0, 170, 66, -1], [0, 78, 80, 252, -1], [1415, 4, 1590, 150, 1], [1365, 68, 1412, 110, 1], [5, 692, 392, 775, -1], [1205, 692, 1600, 775, 1], [466, 786, 1135, 890, 0], [10, 832, 72, 895, -1], [1535, 835, 1600, 895, 1]];
const conf = (a) => Object.assign({ sf: PLATZ, pos: a.p || {}, osz: a.sz || 1, oal: a.al || 0.84, at: a.at_, nf: a.nf, nb: a.nb, nr: a.nr, np: a.np, ne: a.ne, zo: SPIEL, ges: a.ges || 0, umg: a.umg || [], fz: a.fz || null, fe: a.fe || null }, a.o);
const weg = () => !vis || !!(S.ark && S.ark.h);                        // Spiel verdeckt, Uhr noch nicht bekannt oder Replay gerade nicht im Bild: fertig gebaut, aber unsichtbar
const goal = (a) => a.t + (a.v ? (Date.now() - a.at) / 100 * a.v : 0);

function build() {                                                   // dem Rechner im Hintergrund sagen, was da ist
  const a = S.ark; if (!a || !a.id || !W) return;
  const need = !!V && goal(a) > loaded - 900 * Math.max(1, a.sp), k = [a.id, a.n, a.mt, a.done, need].join();
  if (k === asked) return; asked = k; W.postMessage({ id: a.id, done: a.done, need, key: KEY });
}
function got2(e) {
  const m = e.data, a = S.ark; if (!a || m.id !== a.id) return;
  if (BILD && !gr && m.k !== 'p') { setTimeout(() => got2(e), 200); return; }                      // Größe des Spiels noch nicht bekannt
  if (m.k === 'p') { pct = m.p; return; }
  if (m.k === 'e') { log('Error Replay bauen: ' + m.m); return; }
  const t0 = performance.now(); if (V) V.free();
  OVS = { canvas: cv, o: conf(a), part: !m.all, off: weg(), save: (o) => { if (!S.ark.edit) return; const s = {}; for (const k in S.ark.o) s[k] = !!o[k]; cmd('ark_pos', { p: o.pos || {}, o: s }); } };
  V = AooLive.viewer(m.R, { ov: OVS }); loaded = V.dur; if (a.edit) V.edit(true);
  cmd('ark_done', { id: a.id, sec: Math.round(V.dur / 10), all: m.all, ms: m.ms + Math.round(performance.now() - t0) }).catch(() => {}); root.classList.toggle('da', !weg()); build();
}
/* Solange noch nichts fertig ist: kleiner Hinweis oben, damit man sieht, dass etwas passiert */
function waiting() {
  const q = devicePixelRatio || 1, g = c2, w = cv.clientWidth, s = T('ovn_prep') + (pct ? ' ' + Math.round(pct * 100) + ' %' : ' …');
  if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(cv.clientHeight * q); }
  g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, cv.clientHeight); if (weg()) return; g.translate(0, cv.clientHeight * PLATZ[0]); g.font = '600 14px "Segoe UI", system-ui'; const b = g.measureText(s).width + 28;
  EXTRA = [{ id: '_w', x: (w - b) / 2 - 1, y: cv.clientHeight * PLATZ[0] + 9, w: b + 2, h: 32 }];
  g.fillStyle = 'rgba(11,14,22,.88)'; g.beginPath(); g.roundRect((w - b) / 2, 10, b, 30, 15); g.fill(); g.strokeStyle = 'rgba(245,197,66,.5)'; g.stroke(); g.fillStyle = '#fde68a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, 25.5);
}
/* Nur zeichnen, wenn es etwas zu sehen gibt: 4 Bilder je Sekunde, beim Ein- und Ausblenden 16. Vorher waren es ständig 30 über den ganzen Bildschirm, das kostet im Spiel Leistung. */
function takt() {
  const a = S.ark; setTimeout(takt, !a || weg() ? 350 : a.edit ? (!BILD ? 30 : zieht === 'sz' ? 40 : 250) : !V ? 200 : V.lebhaft() ? (BILD ? 120 : 60) : BILD ? 300 : 250);
  if (!BILD) { requestAnimationFrame(frame); return; }
  if (!gr || zieht === 'mv') return;                                  // beim Verschieben zieht Windows das fertige Bild, hier ist nichts zu tun
  EXTRA = []; frame(performance.now()); if (a && a.edit && V && !weg()) { zonen(); leiste(); } senden();
}
/* ---- Bilder je Feld ---- */
let EXTRA = [], LB = null, letzte = '', zieht = '', zug = ''; const ALT = new Map();       // LB = Knopf „Fertig“, ALT = Feld → [Prüfsumme, Breite, Höhe]
const b64 = (u) => { if (u.toBase64) return u.toBase64(); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
function senden() {
  const q = devicePixelRatio || 1, L = [], da = new Set(); let neu = false;
  if (!weg()) for (const p of (V ? V.panes() : []).concat(EXTRA)) {
    const rd = S.ark && S.ark.edit && p.id[0] !== '_' ? Math.ceil(17 * q) : 2;                    // Anordnen: Name, ✕ und Größen-Ecke stehen über den Rand hinaus
    const x = Math.max(0, Math.floor(p.x * q) - rd), y = Math.max(0, Math.floor(p.y * q) - rd), w = Math.min(cv.width, Math.ceil((p.x + p.w) * q) + rd) - x, hh = Math.min(cv.height, Math.ceil((p.y + p.h) * q) + rd) - y;
    if (w < 3 || hh < 3 || da.has(p.id)) continue; da.add(p.id);
    if (zieht === 'sz' && p.id !== zug && ALT.has(p.id)) { const o = ALT.get(p.id); L.push([p.id, x, y, o[1], o[2], 0]); continue; }      // beim Vergrößern nur das eine Feld neu schicken
    const im = p.bild ? p.bild.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, hh) : c2.getImageData(x, y, w, hh), v = new Uint32Array(im.data.buffer); let z = 2166136261;
    for (let i = 0; i < v.length; i++) z = Math.imul(z ^ v[i], 16777619);
    const o = ALT.get(p.id); if (o && o[0] === z && o[1] === w && o[2] === hh) { L.push([p.id, x, y, w, hh, 0]); continue; }
    for (let i = 0; i < v.length; i++) {                             // RGBA → BGRA, Farbe mal Deckkraft (so will es Windows)
      const c = v[i], a = c >>> 24; if (!a) { v[i] = 0; continue; }
      const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255; v[i] = a === 255 ? (0xff000000 | r << 16 | g << 8 | b) >>> 0 : (a << 24 | ((r * a + 127) / 255 | 0) << 16 | ((g * a + 127) / 255 | 0) << 8 | ((b * a + 127) / 255 | 0)) >>> 0;
    }
    ALT.set(p.id, [z, w, hh]); L.push([p.id, x, y, w, hh, b64(new Uint8Array(v.buffer))]); neu = true;
  }
  for (const k of [...ALT.keys()]) if (!da.has(k)) ALT.delete(k);
  const j = L.map((e) => e.slice(0, 5)).join(';'); if (neu || j !== letzte) { letzte = j; tell({ k: 'bild', l: L }); }
}
/* Anordnen: zeigen, wo das Spiel seine eigenen Anzeigen hat */
const ZB = new Map();
function zonen() {
  const q = devicePixelRatio || 1, g = cv.clientHeight / 900, rand = cv.clientWidth - 1600 * g;
  SPIEL.forEach(([x0, y0, x1, y1, a], i) => {
    const x = Math.round((x0 * g + (a ? (a > 0 ? rand : 0) : rand / 2)) * q) / q, y = Math.round(y0 * g * q) / q, w = Math.round((x1 - x0) * g * q) / q, hh = Math.round((y1 - y0) * g * q) / q, k = i + '|' + w + '|' + hh; let b = ZB.get(k);
    if (!b) {
      b = document.createElement('canvas'); b.width = Math.round(w * q) + 6; b.height = Math.round(hh * q) + 6; const c = b.getContext('2d', { willReadFrequently: true }); c.setTransform(q, 0, 0, q, 2, 2);
      c.fillStyle = 'rgba(248,113,113,.13)'; c.fillRect(0, 0, w, hh); c.setLineDash([7, 5]); c.lineWidth = 1.5; c.strokeStyle = 'rgba(252,165,165,.85)'; c.strokeRect(1, 1, w - 2, hh - 2);
      c.font = '600 11px "Segoe UI", system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fecaca'; c.shadowColor = '#000'; c.shadowBlur = 4; if (w > 90) c.fillText(T('ovn_spiel'), w / 2, hh / 2, w - 8); ZB.set(k, b);
    }
    EXTRA.push({ id: '_s' + i, x, y, w, h: hh, bild: b });
  });
}
/* Anordnen: Hinweis und Knopf „Fertig“ mit aufs Bild zeichnen (die Leiste der Seite selbst ist hier nicht zu sehen) */
function leiste() {
  const q = devicePixelRatio || 1, g = c2, s = T('ovn_edit'), k = T('ovn_done'); g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.textBaseline = 'middle'; g.font = '700 15px "Segoe UI", system-ui';
  const kw = g.measureText(k).width + 36; g.font = '500 15px "Segoe UI", system-ui'; const w = g.measureText(s).width + kw + 46, x = (cv.clientWidth - w) / 2, y = cv.clientHeight * 0.88 - 54;
  g.clearRect(x - 2, y - 2, w + 4, 58); g.fillStyle = '#0b0e16'; g.strokeStyle = '#f5c542'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, w, 54, 13); g.fill(); g.stroke(); g.fillStyle = '#e2e8f0'; g.textAlign = 'left'; g.fillText(s, x + 18, y + 28);
  LB = [x + w - kw - 12, y + 10, kw, 34]; g.fillStyle = '#f5c542'; g.beginPath(); g.roundRect(...LB, 9); g.fill(); g.fillStyle = '#161002'; g.font = '700 15px "Segoe UI", system-ui'; g.textAlign = 'center'; g.fillText(k, LB[0] + kw / 2, y + 28);
  EXTRA.push({ id: '_l', x, y, w, h: 54 });
}
function maus(art, X, Y) {                                           // Klick auf ein Bild → dieselbe Bedienung wie auf der Website
  const q = devicePixelRatio || 1, x = X / q, y = Y / q; if (!V || !S.ark.edit) return;
  if (art === 'down') { const g = LB && x >= LB[0] && y >= LB[1] && x <= LB[0] + LB[2] && y <= LB[1] + LB[3] ? null : V.griff(x, y); zieht = g && g[1] !== 'x' ? g[1] : ''; zug = g ? g[0] : ''; tell({ k: 'griff', id: zug, z: zieht }); }
  if (art === 'down' && LB && x >= LB[0] && y >= LB[1] && x <= LB[0] + LB[2] && y <= LB[1] + LB[3]) { cmd('ark_pos', { done: true }); return; }
  if (art === 'up') zieht = '';
  cv.dispatchEvent(new PointerEvent('pointer' + art, { clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true }));
  if (art === 'up' && gr) { EXTRA = []; frame(performance.now()); if (S.ark.edit && V && !weg()) { zonen(); leiste(); } senden(); }      // sofort an der neuen Stelle zeigen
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
let rj = '';
setInterval(() => { if (!V) return; const q = devicePixelRatio || 1, r = V.panes().map((p) => [p.x, p.y, p.x + p.w, p.y + p.h].map((v) => Math.round(v * q))), j = JSON.stringify(r); if (j !== rj) { rj = j; cmd('ark_r', { r }).catch(() => {}); } }, 3000);

onState = (n) => {
  if (n.all && n.all.lang) { try { localStorage.setItem('lang', n.all.lang); } catch (e) { /* egal */ } }
  const a = S.ark, d = n.ark; if (!a || !d) return;
  if ('id' in d && V && d.id !== undefined) { if (W && asked && asked.split(',')[0] !== a.id) { V.free(); V = null; t = null; pct = 0; asked = ''; } }
  if (V && ['o', 'p', 'sz', 'al', 'at_', 'nf', 'nb', 'nr', 'np', 'ne', 'umg', 'fz', 'fe', 'ges'].some((k) => k in d)) V.opts(conf(a));
  if ('edit' in d) { root.classList.toggle('edit', a.edit); bar.hidden = !a.edit || BILD; bar.firstChild.textContent = T('ovn_edit'); bar.lastChild.textContent = T('ovn_done'); if (V) V.edit(a.edit); }
  if ('h' in d) root.classList.toggle('da', !weg());
  if (!ready) { ready = true; root.classList.toggle('da', !weg()); tell({ k: 'ready' }); fetch('/api/ready', { method: 'POST', headers: { 'X-Key': KEY }, body: JSON.stringify({ ms: Math.round(performance.now()), gpu: 'Ark' }) }).catch(() => {}); }
  build();
};
bar.lastChild.addEventListener('click', () => cmd('ark_pos', { done: true }));
if (HOST) HOST.addEventListener('message', (e) => {
  const m = String(e.data).split(':');
  if (m[0] === 'mass') {                                             // Schrift wächst mit der Größe des Spiels mit, sonst ist sie auf einem 4K-Bildschirm winzig
    gr = [+m[1], +m[2]]; const q = Math.max(1, DPR, Math.round(gr[1] / 1350 * 20) / 20); Object.defineProperty(window, 'devicePixelRatio', { value: q, configurable: true }); cv.style.width = gr[0] / q + 'px'; cv.style.height = gr[1] / q + 'px'; return; }
  if (m[0] === 'alles') { ALT.clear(); return; }
  if (m[0] === 'maus') { maus(m[1], +m[2], +m[3]); return; }
  if (e.data === 'zu') { vis = false; root.classList.remove('da'); setTimeout(() => tell({ k: 'weg' }), 220); } else if (e.data === 'da') { vis = true; root.classList.toggle('da', !weg()); }
});
const s = document.createElement('script'); s.src = '/aoo-live.js';
s.onload = () => { W = new Worker('ark-bau.js'); W.onmessage = got2; W.onerror = (e) => log('Error Rechner: ' + e.message); connect(); takt(); };
s.onerror = () => log('Error aoo-live.js fehlt'); document.head.append(s);
