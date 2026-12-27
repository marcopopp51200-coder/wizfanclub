/* Mein Plan: nächster Schritt, Gems bis zu den nächsten Events, Material-Engpass, Bau-Reihenfolge */
'use strict';
UI.page('plan', (body, extra) => {
  const { T, h, icon, text, attr, show, get, bind, send, panel, btn, fmt } = UI, P = PLANER, D = fmt.DAY, NS = 'http://www.w3.org/2000/svg';
  P.head(extra);
  const pNo = panel(T('pl_none_t'), h('p', { class: 'note' }, T('pl_none')), h('div', { class: 'row' }, btn(T('ui_site'), 'globe', () => send('site'), 'main'))); pNo.classList.add('gold');

  /* nächster Schritt */
  const nT = h('b'), nS = h('span'), nC = h('div'), pNext = panel(T('plan_next'), h('div', { class: 'big' }, nT, nS), nC); nC.style.marginTop = '10px';

  /* Gems */
  const gB = h('b'), gS = h('span'), chart = h('div', { class: 'chart' }), tip = h('div', { class: 'tip', hidden: true }), note = h('div'), gl = h('div', { class: 'list' });
  const tog = btn(T('plan_table'), null, () => { gl.hidden = !gl.hidden; text(tog.lastChild, T(gl.hidden ? 'plan_table' : 'plan_table_off')); }); gl.hidden = true;
  const pGem = panel(T('plan_gems'), h('div', { class: 'big' }, gB, gS), chart, note, gl, h('div', { class: 'row' }, tog));

  /* Material */
  const mB = h('div', { class: 'big' }), mb = h('b'), ms = h('span'), mats = h('div', { class: 'mats' }); mB.append(mb, ms); mats.style.marginTop = '14px';
  const pMat = panel(T('plan_mats'), mB, mats);

  /* Reihenfolge */
  const sl = h('div', { class: 'list' }), more = btn('', null, () => { all = !all; drawSteps(); }), pStep = panel(T('plan_steps'), sl, h('div', { class: 'row' }, more)); let all = false;
  body.append(pNo, pNext, pGem, pMat, pStep);

  const setName = (id) => ((get('sync', 'sets') || []).find((s) => s.id === id) || {}).name || '';
  const when = (s) => { const d = P.stepDay(s, get('sync', 't')); return s.unk ? T('st_unknown') : !d ? T('st_far') : d === fmt.today() ? T('st_now') : fmt.day(d, { day: 'numeric', month: 'short', year: 'numeric' }); };

  function drawNext() {
    const p = get('sync', 'plan'); show(pNext, !!p); if (!p) return;
    const s = p.steps[0]; show(nC, !!s && !!s.c);
    if (!s) { text(nT, T('plan_done')); text(nS, T('plan_done_s')); return; }
    const d = P.stepDay(s, get('sync', 't'));
    text(nT, s.n + ': ' + P.step(s)); text(nS, [setName(s.set), T('sl_' + s.s), s.unk ? T('st_unknown') : !d ? T('st_far') : d === fmt.today() ? T('plan_can') : T(s.bpw ? 'plan_from_bp' : 'plan_from', { d: fmt.day(d, { day: 'numeric', month: 'long', year: 'numeric' }) })].filter(Boolean).join(' · '));
    nC.replaceChildren(...(s.c ? [P.cost(s.c)] : []));
  }

  /* Verlauf: Bestand Tag für Tag (Zuwachs minus geplante Käufe) */
  let pts = [], geo = null;
  function drawGems() {
    const g = get('sync', 'gems'), t = get('sync', 't'); show(pGem, !!g && g.now != null); if (!g || g.now == null) return;
    const t0 = fmt.ms(fmt.iso(t || Date.now())), L = g.list || [], N = 60, by = {};
    for (const x of L) { const d = Math.round((fmt.ms(x.date) - t0) / D); if (d >= 0 && d <= N) (by[d] = by[d] || []).push(x); }
    let v = g.now; pts = [];
    for (let d = 0; d <= N; d++) { if (d) v += g.day; for (const x of by[d] || []) v -= x.cost; pts.push({ d, v, x: by[d] || [] }); }
    const bad = L.find((x) => x.left < 0);
    text(gB, T('plan_gems_now', { n: fmt.num(g.now) })); text(gS, T('plan_gems_day', { n: fmt.num(g.day), m: fmt.num(g.day * 30) }));
    const al = h('div', { class: 'alert' + (bad ? '' : ' good') }, icon(bad ? 'warn' : 'ok'), h('div', {}, bad ? T('plan_gems_bad', { d: fmt.day(bad.date, { day: 'numeric', month: 'long' }), n: fmt.num(-bad.left), e: bad.name }) : T(L.length ? 'plan_gems_ok' : 'plan_gems_none')));
    note.replaceChildren(al);
    gl.replaceChildren(...L.map((x) => { const i = h('span', { class: 'ic' }, icon(ICONS[x.k] ? x.k : 'buy')); i.style.setProperty('--c', P.color(x.k)); return h('div', { class: 'li' }, i, h('div', {}, h('b', {}, P.tr(x.name)), h('small', {}, [fmt.day(x.date), P.tr(x.rot)].filter(Boolean).join(' · '))), h('div', { class: 'r' }, '−' + fmt.num(x.cost), h('small', { 'data-tone': x.left < 0 ? 'bad' : '' }, T('plan_left', { n: fmt.num(x.left) }))), h('span')); }));
    show(tog, L.length > 0); paint(t0);
  }
  const s_ = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function paint(t0) {
    const W = Math.max(320, chart.clientWidth || pGem.clientWidth - 40 || 700), H = 200, pl = 62, pr = 14, ptop = 12, pb = 26;
    const hi = Math.max(1, ...pts.map((p) => p.v)), lo = Math.min(0, ...pts.map((p) => p.v)), raw = (hi - lo) / 4, mag = 10 ** Math.floor(Math.log10(raw || 1)), st = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw) || raw;
    const pad = (hi - lo) * 0.06, y0 = lo < 0 ? lo - pad : 0, y1 = hi + pad, X = (d) => pl + (d / 60) * (W - pl - pr), Y = (v) => ptop + ((y1 - v) / (y1 - y0)) * (H - ptop - pb);
    const svg = s_('svg', { viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': T('plan_gems') });
    for (let v = Math.ceil(y0 / st) * st; v <= y1 + 1e-6; v += st) { svg.append(s_('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v) })); const l = svg.lastChild; l.style.stroke = Math.abs(v) < 1e-6 ? 'var(--line2)' : 'var(--line)'; const tx = s_('text', { x: pl - 8, y: Y(v) + 4, 'text-anchor': 'end' }); tx.textContent = fmt.short(v); svg.append(tx); }
    for (let d = 0; d <= 56; d += 14) { const tx = s_('text', { x: X(d), y: H - 6, 'text-anchor': d ? 'middle' : 'start' }); tx.textContent = d ? fmt.day(fmt.iso(t0 + d * D), { day: 'numeric', month: 'short' }) : T('u_now'); svg.append(tx); }
    let path = ''; pts.forEach((p, i) => { path += i ? 'H' + X(p.d).toFixed(1) + 'V' + Y(p.v).toFixed(1) : 'M' + X(0).toFixed(1) + ' ' + Y(p.v).toFixed(1); });
    const zero = Y(0).toFixed(1), id = 'gz';
    const area = s_('path', { d: path + 'V' + zero + 'H' + X(0).toFixed(1) + 'Z' }); area.style.fill = 'var(--gold)'; area.style.opacity = '.12'; svg.append(area);
    if (lo < 0) { const c = s_('clipPath', { id }); c.append(s_('rect', { x: 0, y: zero, width: W, height: H })); svg.append(c); }
    const line = s_('path', { d: path, fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round' }); line.style.stroke = 'var(--gold)'; svg.append(line);
    if (lo < 0) { const r = line.cloneNode(); r.style.stroke = 'var(--bad)'; r.setAttribute('clip-path', 'url(#' + id + ')'); svg.append(r); }
    for (const p of pts) if (p.x.some((x) => P.KIND.includes(x.k))) { const e = p.x.find((x) => P.KIND.includes(x.k)), c = s_('circle', { cx: X(p.d), cy: Y(p.v), r: 5, 'stroke-width': 2 }); c.style.fill = P.color(e.k); c.style.stroke = 'var(--card)'; svg.append(c); }
    const cur = s_('line', { y1: ptop, y2: H - pb }); cur.style.stroke = 'var(--dim)'; cur.style.display = 'none'; svg.append(cur);
    geo = { W, X, Y, t0, cur }; chart.replaceChildren(svg, tip);
  }
  const hover = (e) => {
    if (!geo) return; const r = chart.getBoundingClientRect(), d = Math.max(0, Math.min(60, Math.round((((e.clientX - r.left) / r.width) * geo.W - 62) / (geo.W - 76) * 60))), p = pts[d]; if (!p) return;
    geo.cur.style.display = ''; geo.cur.setAttribute('x1', geo.X(d)); geo.cur.setAttribute('x2', geo.X(d));
    tip.replaceChildren(h('b', {}, fmt.day(fmt.iso(geo.t0 + d * D))), T('plan_left', { n: fmt.num(p.v) }), ...p.x.map((x) => h('div', {}, P.tr(x.name) + ': −' + fmt.num(x.cost)))); tip.hidden = false;
    const x = geo.X(d) / geo.W; tip.style.left = x < 0.6 ? 'calc(' + x * 100 + '% + 12px)' : 'auto'; tip.style.right = x < 0.6 ? 'auto' : 'calc(' + (1 - x) * 100 + '% + 12px)';
  };
  chart.addEventListener('pointermove', hover); chart.addEventListener('pointerleave', () => { tip.hidden = true; if (geo) geo.cur.style.display = 'none'; });
  let w0 = 0; new ResizeObserver(() => { const w = chart.clientWidth; if (w && Math.abs(w - w0) > 4) { w0 = w; if (pts.length) drawGems(); } }).observe(chart);

  function drawMats() {
    const p = get('sync', 'plan'); show(pMat, !!p && p.n > 0); if (!p || !p.n) return;
    const K = ['leather', 'iron', 'ebony', 'bone'].filter((k) => p.need[k] > 0 || p.stock[k] > 0), R = K.map((k) => ({ k, need: p.need[k] || 0, have: p.stock[k] || 0, day: p.day[k] || 0 })).map((x) => Object.assign(x, { miss: Math.max(0, x.need - x.have) }));
    const worst = R.filter((x) => x.miss > 0.005).sort((a, b) => (b.day ? b.miss / b.day : 1e9) - (a.day ? a.miss / a.day : 1e9))[0], sumM = R.reduce((a, x) => a + x.miss, 0);
    text(mb, worst ? T('plan_neck', { m: T('mat_' + worst.k) }) : T('plan_neck_no')); text(ms, worst ? T('plan_neck_s', { n: fmt.num(sumM), c: fmt.num(p.stock.choice || 0) }) : T('plan_neck_no_s'));
    mats.replaceChildren(...R.flatMap((x) => { const i = h('i'), f = x.need ? Math.min(1, x.have / x.need) : 1; i.style.transform = 'scaleX(' + f + ')';
      return [h('div', { class: 'mat' }, P.matPic(x.k), h('div', { class: 'm' }, h('b', {}, T('mat_' + x.k)), h('small', {}, T('plan_have', { a: fmt.num(x.have, 1), b: fmt.num(x.need, 1) })), h('div', { class: 'track', 'data-full': String(f >= 1) }, i)), h('div', { class: 'r' }, x.miss > 0.005 ? T('plan_miss', { n: fmt.num(x.miss, 1) }) : h('span', { class: 'good-t' }, T('plan_enough')), h('small', {}, T('plan_perday', { n: fmt.num(x.day, 2) }))))]; }));
  }
  function drawSteps() {
    const p = get('sync', 'plan'); show(pStep, !!p && p.steps.length > 0); if (!p) return;
    const L = all ? p.steps : p.steps.slice(0, 6);
    sl.replaceChildren(...L.map((s) => h('div', { class: 'li' }, h('span', { class: 'ic' }, UI.pic(s.ic) || icon('craft')), h('div', {}, h('b', {}, s.n), h('small', {}, P.step(s) + ' · ' + setName(s.set)), s.c ? P.cost(s.c) : null), h('div', { class: 'r' + (P.stepDay(s, get('sync', 't')) === fmt.today() && !s.unk ? ' good-t' : '') }, when(s), s.bpw && s.day ? h('small', {}, T('st_bpw')) : null), h('span'))));
    show(more, p.steps.length > 6); text(more.lastChild, T(all ? 'plan_less' : 'plan_more', { n: p.steps.length }));
  }
  bind('sync', 'plan sets', (p) => { drawNext(); drawMats(); drawSteps(); });
  bind('sync', 'gems plan', (g, p) => { show(pNo, !g && !p); drawGems(); });
});
