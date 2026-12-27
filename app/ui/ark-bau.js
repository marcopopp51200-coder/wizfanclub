/* Rechnet im Hintergrund: holt die Replay-Teile vom Kern (nur neue) und baut daraus das Replay – mit demselben Baukasten wie die Website.
   Läuft neben der Anzeige her, deshalb ruckelt dabei nichts. */
'use strict';
importScripts('/aoo-live.js');
let id = '', have = new Map(), built = 0, busy = false, next = null;
const num = (n) => +/_(\d+)_d$/.exec(n)[1];
async function run(q) {
  if (q.id !== id) { id = q.id; have = new Map(); built = 0; }
  const H = { headers: { 'X-Key': q.key } }, t0 = performance.now();
  const L = await (await fetch('/api/ark/list', H)).json(); if (L.id !== id) return;
  let neu = 0;
  for (const [n, size, mt] of L.f.sort((a, b) => num(a[0]) - num(b[0]))) {
    const o = have.get(n), sig = size + '|' + mt; if (o && o.sig === sig) continue;
    const r = await fetch('/api/ark/f/' + n, H); if (!r.ok) continue;
    have.set(n, { sig, u8: new Uint8Array(await r.arrayBuffer()) }); neu++;
  }
  // Neu bauen lohnt sich: beim ersten Mal, wenn deutlich mehr da ist, wenn die Anzeige bald am Ende des Geladenen ist, und zum Schluss einmal komplett
  const n = have.size, go = n >= 2 && neu >= 0 && (!built || n >= built * 1.5 || (q.need && n > built) || (q.done && (n > built || neu)));
  if (!go) return;
  const files = [...have].map(([name, o]) => new File([o.u8], name));
  const R = await AooLive.build(files, (s) => { const m = /(\d+)\/(\d+)/.exec(s); if (m && !built) postMessage({ k: 'p', id, p: m[1] / m[2] }); });
  built = n; postMessage({ k: 'R', id, R, n, all: !!q.done, ms: Math.round(performance.now() - t0) });
}
onmessage = async (e) => {
  next = e.data; if (busy) return; busy = true;
  while (next) { const q = next; next = null; try { await run(q); } catch (x) { postMessage({ k: 'e', id: q.id, m: String(x && x.message || x) }); } }
  busy = false;
};
