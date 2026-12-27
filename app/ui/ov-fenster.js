/* Die kleinen Overlay-Fenster: Feed, Märsche, Timer, Gear, Notizen, Pop-ups, Banner. Der Kern schickt fertige Texte (model() in rok_app.py). */
'use strict';
const FARB = { gold: 'var(--gold)', good: 'var(--good)', bad: 'var(--bad)', dim: 'var(--dim)', muted: 'var(--muted)', acc: 'var(--pi)', warn: 'var(--warn)', text: '' };
const fcol = (c) => (c in FARB ? FARB[c] : /^#[0-9a-f]{6}$/i.test(c || '') ? c : '');
const mit = (e, c) => { const x = fcol(c); if (x) e.style.color = x; return e; };
const kopf2 = (L, g) => { const n = L.length > 1, b = h('span', { class: 'hb' }, L.map(([src, t], i) => (src ? h('img', { src, alt: '', class: i ? 'zwei' : '' }) : h('i', { class: i ? 'zwei' : '' }, t)))); b.style.setProperty('--i', g + 'px'); b.style.width = (n ? g * 1.72 : g) + 'px'; return b; };
function rahmen(d, art) {
  root.dataset.box = FEST && d.box === 'none' ? 'flat' : d.box || 'card'; root.dataset.art = art; root.style.setProperty('--ba', d.ba);
}
const leer = (t) => h('p', { class: 'leer' }, t);

function drawFeed(d) {
  rahmen(d, 'feed'); root.style.setProperty('--fs', '12.5px'); card.style.setProperty('--g', d.g + 'px');
  part('feed', [d.r, d.i, d.no], () => (d.r.length ? d.r.map((q) => {
    const l1 = h('div', { class: 'z1' }, mit(h('b', {}, q.x + (q.n > 1 ? '  ×' + q.n : '')), q.c), q.m && h('s', {}, q.m), h('small', {}, q.a));
    const l2 = h('div', { class: 'z2' }, h('span', {}, q.s, q.k && h('em', {}, ' 🔗 ' + q.k)), q.r && q.r[0] && mit(h('b', {}, q.r[0][0]), q.r[0][1]));
    const rest = (q.r || []).slice(1), l3 = q.t || rest[0] ? h('div', { class: 'z3' }, q.t ? mit(h('span', {}, q.t[0]), q.t[1]) : h('span', {}, q.e || ''), rest[0] && mit(h('b', {}, rest[0][0]), rest[0][1])) : null;
    const l4 = q.ac || (q.t && q.e) || rest[1] ? h('div', { class: 'z4' }, h('span', {}, q.ac && mit(h('i', {}, q.ac[0]), q.ac[1]), q.ac && q.e && q.t ? ' · ' : '', q.t ? q.e || '' : ''), rest[1] && mit(h('b', {}, rest[1][0]), rest[1][1])) : null;
    const e = h('div', { class: 'fk' }, kopf2(q.h, d.i), h('div', {}, l1, l2, l3, l4)); e.style.setProperty('--c', fcol(q.c)); return e;
  }) : [leer(d.no)]));
}

function drawMarch(d) {
  rahmen(d, 'march'); root.style.setProperty('--fs', '13.4px'); card.style.setProperty('--g', d.g + 'px');
  part('kette', d.ch || null, (t) => h('div', { class: 'kette' }, '🔗 ' + t));
  part('mar', [d.r, d.i, d.no, d.g], () => (d.r.length ? d.r.map((q) => h('div', { class: 'platz' }, h('div', { class: 'mz' + (q.v.length ? '' : ' frei') }, q.h.length ? kopf2(q.h, d.i) : null, h('div', {}, q.v.length ? q.v.map(([t, c]) => mit(h('b', {}, t), c)) : '–'), h('small', {}, q.n)))) : [leer(d.no)]));
}

function drawTm(d) {
  rahmen(d, 'tm'); root.style.setProperty('--fs', d.fs * 96 / 72 + 'px'); card.style.minWidth = d.w + 'px'; root.dataset.tm = d.st;
  part('tm', d.tm.length ? [d.tm, d.tmc] : null, ([L, c]) => { const r = L.map((t) => { const v = h('span'), b = h('i'); return { t, v, b, e: h('div', { class: 'ln tm' }, h('span', {}, t[0] + ' ' + t[1]), v, b) }; }); ticks.set('tm', () => r.forEach((x) => timer(x, c))); return r.map((x) => x.e); });
  if (!d.tm.length) ticks.delete('tm');
  part('no', d.tm.length ? null : 1, () => leer('⏱ ' + d.no));
  tick();
}

const RAR = { legendary: '#e8b13a', epic: '#a855f7', elite: '#3b82f6', advanced: '#22c55e', normal: '#6b7280' };
const GPOS = { helm: [2, 1], chest: [2, 3], weapon: [1, 4], gloves: [3, 4], legs: [2, 5], acc1: [1, 6], acc2: [3, 6], boots: [2, 7] };
function drawGear(d) {
  rahmen(d, 'gear'); root.style.setProperty('--fs', '12.5px'); card.style.setProperty('--px', (d.kl ? Math.max(22, d.px * 0.62) : d.px) + 'px');
  part('gear', [d.r, d.px, d.kl, d.no], () => (d.r.length ? h('div', { class: 'sets' }, d.r.map((s) => h('div', {}, h('h2', {}, (s.m ? '⭐ ' : '') + s.n), d.kl ? null : h('small', {}, h('i', { class: 'rot' }), s.c + (s.p == null ? '' : '  ·  ' + s.p + ' %')),
    h('div', { class: 'raute' }, s.s.map(([k, kurz, ic, n, rar, t, r]) => {
      const im = n && /^\/icons\/[\w ()./%-]+\.(webp|png)$/.test(ic) ? h('img', { src: ic, alt: '', onerror: (e) => e.target.remove() }) : null;
      const e = h('div', { class: n ? 'gs' : 'gs leer2' }, im || h('span', {}, n || kurz), t ? h('b', {}, t) : null, r >= 100 ? h('i', { class: 'rot' }) : r ? h('em', {}, r + '%') : null);
      e.style.gridArea = GPOS[k][1] + '/' + GPOS[k][0] + '/span 2/auto'; if (n) e.style.borderColor = RAR[rar] || '#374151'; return e;
    })), s.bp.length ? h('p', { class: 'bp' }, h('b', {}, '📜 '), s.bp.join(' · ')) : null))) : [leer(d.no)]));
}

function drawNotes(d) {
  rahmen(d, 'notes'); root.style.setProperty('--fs', d.fs * 96 / 72 + 'px'); card.style.width = d.w + 'px';
  part('not', [d.r, d.no], () => (d.r.length ? d.r.map((n) => h('div', { class: 'nz' }, h('h2', {}, h('span', {}, '📝 ' + n.t), h('small', {}, n.z)), n.r.length ? h('ol', {}, n.r.map(([i, t]) => h('li', { value: i }, t))) : h('p', {}, '✔ ' + d.ok), n.m ? h('small', {}, '… +' + n.m) : null)) : [leer(d.no)]));
}

/* Pop-up nach einem Kampf oder für Nachrichten: gleitet herein, bleibt, blendet aus */
let popId = 0, popT = 0;
function drawPop(d) {
  root.dataset.art = 'pop'; root.style.setProperty('--ba', d.ba || .9); box.style.width = d.w ? d.w + 'px' : '';
  if (!d.id || d.id === popId) return;
  popId = d.id; clearTimeout(popT);
  const e = h('div', { class: 'pop' }, d.h && d.h.length ? kopf2(d.h, 34) : h('span', { class: 'pi' }, d.i || '!'), h('div', {}, h('b', {}, d.a), h('span', {}, d.b)));
  e.style.setProperty('--c', d.c); card.replaceChildren(e); parts.clear(); void e.offsetWidth; e.classList.add('an');
  popT = setTimeout(() => { e.classList.add('weg'); popT = setTimeout(() => { if (popId === d.id) card.replaceChildren(); }, 320); }, d.d);
}
function drawBan(d) {
  root.dataset.art = 'ban'; box.style.width = d.w + 'px';
  part('ban', d.t, (t) => h('div', { class: 'banner' }, t)); card.style.setProperty('--c', d.c);
}
function drawLead(d) {
  root.dataset.art = 'lead'; box.style.width = d.w + 'px';
  const cd = h('time');
  part('lead', [d.t, d.s, d.e], () => {
    ticks.set('lead', () => { const l = d.e - Date.now(); text(cd, d.e ? left(l) : ''); cd.style.color = l <= 10000 ? 'var(--bad)' : l <= 60000 ? 'var(--warn)' : ''; cd.classList.toggle('puls', d.e && l <= 10000); });
    return h('div', { class: 'leadb', onclick: () => cmd('ov_klick') }, h('span', { class: 'pi' }, '📢'), h('div', {}, h('b', {}, d.t), d.s ? h('p', {}, d.s) : null), cd, h('span', { class: 'x' }, '✕'));
  });
  tick();
}

/* gezeichnetes Bild (Match-Overlay und Live-Feed zum Replay) */
function drawBlatt(d) {
  rahmen(d, 'blatt');
  const NS = 'http://www.w3.org/2000/svg', c = { text: 'var(--text)', muted: 'var(--muted)', dim: 'var(--dim)', gold: 'var(--gold)', gold2: 'var(--gold2)', good: 'var(--good)', bad: 'var(--bad)', warn: 'var(--warn)', acc: 'var(--pi)', line: 'var(--line)', line2: 'var(--line2)', card: 'var(--card)', card2: 'var(--card2)', side: 'var(--side)', bg: 'var(--bg)', input: 'var(--ink-900)', gold_dim: 'color-mix(in srgb, var(--gold2) 25%, transparent)' };
  const f = (x) => c[x] || x || 'none', sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] !== '' && a[k] != null) e.setAttribute(k, a[k]); return e; };
  part('blatt', [d.w, d.h, d.it], () => {
    const s = sv('svg', { width: d.w, height: d.h, viewBox: '0 0 ' + d.w + ' ' + d.h });
    d.it.forEach((q, nr) => {
      const p = q[1];
      if (q[0] === 't') { const a = q[6], t = sv('text', { x: p[0], y: p[1], fill: f(q[2]), 'font-size': q[4] * 96 / 72, 'font-weight': q[5] ? 700 : 500, 'text-anchor': a === 'center' || a === 'n' || a === 's' ? 'middle' : a.endsWith('e') ? 'end' : 'start', 'dominant-baseline': a[0] === 'n' ? 'hanging' : a[0] === 's' ? 'auto' : 'central' }); t.textContent = q[3]; s.append(t); return; }
      if (q[0] === 'i') { s.append(sv('image', { x: q[3] === 'nw' ? p[0] : p[0] - q[4][0] / 2, y: q[3] === 'nw' ? p[1] : p[1] - q[4][1] / 2, width: q[4][0], height: q[4][1], href: q[2] })); return; }
      if (q[0] === 'l') { s.append(sv('polyline', { points: p.join(' '), fill: 'none', stroke: f(q[2]), 'stroke-width': q[4] })); return; }
      const xs = p.filter((_v, i) => i % 2 === 0), ys = p.filter((_v, i) => i % 2), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0, st = { fill: f(q[2]), stroke: q[3] ? f(q[3]) : '', 'stroke-width': q[3] ? q[4] : '' };
      if (q[0] === 'p') { s.append(sv('polygon', Object.assign({ points: p.join(' ') }, st))); return; }
      if (q[0] === 'o') { s.append(sv('ellipse', Object.assign({ cx: x0 + W / 2, cy: y0 + H / 2, rx: W / 2, ry: H / 2 }, st))); return; }
      const e = sv('rect', Object.assign({ x: x0, y: y0, width: W, height: H, rx: q[0] === 'rr' ? Math.min(Math.abs(p[0] - x0) || 6, H / 2, W / 2) : 0 }, st)); if (!nr) e.setAttribute('class', 'grund'); s.append(e);
    });
    return [s];
  });
}
const DRAWX = { feed: drawFeed, march: drawMarch, tm: drawTm, gear: drawGear, notesw: drawNotes, pop: drawPop, ban: drawBan, lead: drawLead, aoolive: drawBlatt, aoofeed: drawBlatt };
