/* Gemeinsam für alle Overlay-Seiten: Leitung zum Kern (nur 127.0.0.1, mit Schlüssel) und zum Fenster-Prozess */
'use strict';
const HOST = window.chrome && window.chrome.webview;
const Q = new URLSearchParams(location.hash.slice(1)), KEY = Q.get('k'), ID = Q.get('w') || 'ov', FEST = Q.has('fest');
const S = {}, root = document.documentElement;
let TX = {}, lang = 'de', ready = false;
root.classList.toggle('fest', FEST);
const T = (k, v) => String(TX[k] == null ? k : TX[k]).replace(/\{(\w+)\}/g, (_, n) => (v && v[n] != null ? v[n] : ''));
const tell = (o) => { if (HOST) HOST.postMessage(JSON.stringify(o)); };
const cmd = async (c, a) => { const r = await fetch('/api/cmd', { method: 'POST', headers: { 'X-Key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ c, a: Object.assign({ id: ID }, a) }) }); return (await r.json()).r; };
const log = (m) => fetch('/api/log', { method: 'POST', headers: { 'X-Key': KEY }, body: JSON.stringify({ m: 'Overlay ' + ID + ': ' + m }) }).catch(() => {});
addEventListener('error', (e) => log('Error ' + e.message + ' ' + e.lineno));
addEventListener('unhandledrejection', (e) => { if (ready) log('Error ' + (e.reason && e.reason.message)); });

function h(tag, a, ...c) {
  const e = document.createElement(tag);
  for (const k in a || {}) if (a[k] != null) { if (k === 'class') e.className = a[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); }
  e.append(...c.flat().filter((x) => x != null));
  return e;
}
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; };
/* Zustand vom Kern: beim Verbinden alles, danach nur Änderungen. onState(neueTeile) zeichnet. */
let onState = () => {};
function got(d) {
  const n = d.d || {};
  for (const sl in n) S[sl] = d.t === 's' ? n[sl] : Object.assign({}, S[sl], n[sl]);
  onState(n);
}
async function connect() {
  for (let miss = 0; ; miss++) {
    try {
      const r = await fetch('/api/init', { headers: { 'X-Key': KEY } }); const i = await r.json(); TX = i.txt || {}; lang = i.lang || 'de'; root.lang = lang;
      const e = await fetch('/api/events', { headers: { 'X-Key': KEY } }), rd = e.body.getReader(), dec = new TextDecoder(); let buf = ''; miss = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, k); buf = buf.slice(k + 1); if (ln) { const o = JSON.parse(ln); if (o.d && o.d.all && o.d.all.lang && o.d.all.lang !== lang) location.reload(); got(o); } } }
    } catch (x) { /* Kern startet neu oder ist weg: der Fenster-Prozess räumt auf */ }
    await new Promise((z) => setTimeout(z, Math.min(5000, 500 + miss * 500)));
  }
}
