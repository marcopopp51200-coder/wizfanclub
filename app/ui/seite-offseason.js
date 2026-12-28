/* Offseason: Diagramm je Tag oder Woche, nach Quelle oder nach Account – als Balken oder Linie, mit Tabelle zum Nachlesen */
'use strict';
UI.teil('off_dia', (body) => {
  const { T, h, icon, text, attr, show, bind, send, btn, fmt } = UI, NS = 'http://www.w3.org/2000/svg';
  const s_ = (n, a, st) => { const e = document.createElementNS(NS, n); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); for (const k in st || {}) e.style[k] = st[k]; return e; };
  const set = (k, v) => send('off', { k, v });
  const reihe = (key, L, sl) => { const E = L.map(([v, t, ic]) => h('button', { type: 'button', class: 'opt slim', role: 'radio', onclick: () => set(key, v) }, ic && icon(ic), h('b', {}, t))); bind('off', key, (x) => E.forEach((e, i) => attr(e, 'aria-checked', L[i][0] === x))); return h('div', { class: 'chips' + (sl || ''), role: 'radiogroup' }, E); };
  const was = reihe('m', ['gems', 'barb', 'echt', 'fort', 'baul', 'kahar', 'ap'].map((k) => [k, T('off_m_' + k)]));
  const by = reihe('by', [['src', T('off_src')], ['acc', T('off_acc')]]), rng = reihe('rng', [[0, T('off_heute')], [1, T('off_1t')], [7, T('off_t', { n: 7 })], [14, T('off_t', { n: 14 })], [30, T('off_t', { n: 30 })], [84, T('off_w')]]), art = reihe('art', [['bar', T('off_bar')], ['line', T('off_line')]]);
  const who = UI.pick(T('ui_account'), (v) => set('who', v)); who.classList.add('dd');
  const gB = h('b'), gS = h('span'), leg = h('div', { class: 'oleg' }), chart = h('div', { class: 'chart' }), tip = h('div', { class: 'tip', hidden: true }), leer = h('p', { class: 'empty' }, T('off_leer')), tab = h('div', { class: 'tab otab', hidden: true }), wieB = h('p', { class: 'note' }, T('barb_info'));
  const tog = btn(T('plan_table'), null, () => { tab.hidden = !tab.hidden; text(tog.lastChild, T(tab.hidden ? 'plan_table' : 'plan_table_off')); });
  body.append(was, h('div', { class: 'ofil' }, by, who, rng, art), h('div', { class: 'big' }, gB, gS), wieB, leg, chart, leer, h('div', { class: 'row' }, tog), tab);
  const farbe = (s) => 'var(--dia' + (s.f + 1) + ')', tag = (iso, w) => (typeof iso === 'number' ? fmt.dayz(iso, { weekday: 'short' }) + ' ' + fmt.hm(iso, fmt.utc()) + '–' + fmt.clock(iso + 36e5) : w ? T('off_woche', { d: fmt.day(iso, { day: 'numeric', month: 'short' }) }) : fmt.day(iso, { weekday: 'short', day: 'numeric', month: 'short' }));
  let D = null, geo = null;
  function malen() {
    if (!D || !D.x || body.offsetWidth < 40) return;
    const da = D.s.length > 0; show(chart, da); show(leer, !da); show(leg, D.s.length > 1); show(tog, da); show(who, D.by === 'src'); show(by, D.src); if (!da) { tab.hidden = true; return; }
    show(wieB, D.m === 'barb' || D.m === 'echt');
    const W = Math.max(300, chart.clientWidth), H = 236, pl = 54, pr = 12, pt = 14, pb = 26, n = D.x.length, bar = D.art === 'bar', std = D.rng < 7, nl = D.rng === 0 ? Math.min(n, Math.ceil(D.nu)) : n, summe = D.x.map((_, i) => D.s.reduce((a, s) => a + s.v[i], 0));
    const hi = Math.max(1, ...(bar ? summe : D.s.flatMap((s) => s.v))), raw = hi / 4, mag = 10 ** Math.floor(Math.log10(raw)), st = Math.max(1, [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw)), y1 = Math.ceil(hi / st) * st;
    const bw = (W - pl - pr) / n, X = (i) => pl + bw * (i + 0.5), Y = (v) => H - pb - (v / y1) * (H - pt - pb), svg = s_('svg', { viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': T('off_m_' + D.m) });
    for (let v = 0; v <= y1 + 1e-6; v += st) { svg.append(s_('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v) }, { stroke: v ? 'var(--line)' : 'var(--line2)' })); const t = s_('text', { x: pl - 8, y: Y(v) + 4, 'text-anchor': 'end' }); t.textContent = v >= 10000 ? fmt.short(v) : fmt.num(v); svg.append(t); }
    const je = Math.ceil(n / Math.max(3, Math.floor((W - pl) / 74))); D.x.forEach((iso, i) => { if ((n - 1 - i) % je) return; const t = s_('text', { x: X(i), y: H - 7, 'text-anchor': i === n - 1 && bw < 40 ? 'end' : 'middle' }); if (i === n - 1 && bw < 40) t.setAttribute('x', W - pr); t.textContent = typeof iso === 'number' ? fmt.hm(iso, fmt.utc()) : fmt.day(iso, { day: 'numeric', month: 'short' }); svg.append(t); });
    const hell = s_('rect', { y: pt, height: H - pt - pb, width: bw, rx: 4 }, { fill: 'var(--g12)', display: 'none' }); svg.append(hell);
    if (bar) {
      const w = Math.min(24, Math.max(3, bw * 0.68));
      D.x.forEach((_, i) => { let u = 0; const L = D.s.filter((s) => s.v[i] > 0); L.forEach((s, k) => { const y0 = Y(u), y = Y(u + s.v[i]), oben = k === L.length - 1, hh = Math.max(1, y0 - y - (k ? 2 : 0)), yy = y, x = X(i) - w / 2, r = oben ? Math.min(4, hh, w / 2) : 0; u += s.v[i];
        svg.append(s_('path', { d: 'M' + x + ' ' + (yy + hh) + 'V' + (yy + r) + (r ? 'Q' + x + ' ' + yy + ' ' + (x + r) + ' ' + yy : '') + 'H' + (x + w - r) + (r ? 'Q' + (x + w) + ' ' + yy + ' ' + (x + w) + ' ' + (yy + r) : '') + 'V' + (yy + hh) + 'Z' }, { fill: farbe(s) })); }); });
    } else for (const s of D.s) {
      svg.append(s_('path', { d: s.v.slice(0, nl).map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, { stroke: farbe(s) }));
      svg.append(s_('circle', { cx: X(nl - 1), cy: Y(s.v[nl - 1]), r: 4.5, 'stroke-width': 2 }, { fill: farbe(s), stroke: 'var(--card)' }));
    }
    geo = { W, bw, pl, hell, X }; chart.replaceChildren(svg, tip); tip.hidden = true;
    leg.replaceChildren(...D.s.map((s) => { const i = h('i'); i.style.background = farbe(s); return h('span', {}, i, s.n, h('b', {}, fmt.num(s.v.reduce((a, v) => a + v, 0)))); }));
    text(gB, fmt.num(D.sum) + ' ' + (D.m === 'echt' ? T('off_m_echt').charAt(0).toLowerCase() + T('off_m_echt').slice(1) : T('off_m_' + D.m))); const w = D.rng >= 84, d = D.vor ? Math.round((D.sum / D.vor - 1) * 100) : null;
    const je1 = D.sum / (D.nu || n);
    text(gS, [w ? T('off_w') : std ? T(D.rng ? 'off_24h' : 'off_heute') : T('off_t', { n: D.rng }), T('off_schnitt', { n: fmt.num(je1, je1 < 10 ? 1 : 0), w: T(w ? 'off_je_w' : std ? 'off_je_h' : 'off_je_t') }), d == null ? '' : T(std ? 'off_vor_h' : 'off_vor', { n: (d > 0 ? '+' : d < 0 ? '−' : '±') + Math.abs(d) })].filter(Boolean).join(' · '));
    tab.replaceChildren(h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, T(w ? 'off_kw' : std ? 'off_kh' : 'off_kt')), D.s.map((s) => h('th', {}, s.n)), D.s.length > 1 ? h('th', {}, T('off_sum')) : null)),
      h('tbody', {}, D.x.map((iso, i) => h('tr', {}, h('td', {}, tag(iso, w)), D.s.map((s) => h('td', {}, fmt.num(s.v[i]))), D.s.length > 1 ? h('td', {}, h('b', {}, fmt.num(summe[i]))) : null)).reverse())));
  }
  const zeigen = (e) => {
    if (!geo || !D) return; const r = chart.getBoundingClientRect(), i = Math.floor((((e.clientX - r.left) / r.width) * geo.W - geo.pl) / geo.bw); if (i < 0 || i >= D.x.length) return weg();
    geo.hell.style.display = ''; geo.hell.setAttribute('x', geo.pl + geo.bw * i); const L = D.s.map((s) => [s, s.v[i]]).filter((q) => q[1]).sort((a, b) => b[1] - a[1]);
    tip.replaceChildren(h('b', {}, tag(D.x[i], D.rng >= 84)), ...(L.length ? L.map(([s, v]) => { const k = h('i', { class: 'kl' }); k.style.background = farbe(s); return h('div', { class: 'tz' }, k, h('span', {}, s.n), h('b', {}, fmt.num(v))); }) : [h('div', {}, '0')]), L.length > 1 ? h('div', { class: 'tz sum' }, h('span', {}, T('off_sum')), h('b', {}, fmt.num(L.reduce((a, q) => a + q[1], 0)))) : ''); tip.hidden = false;
    const x = geo.X(i) / geo.W; tip.style.left = x < 0.6 ? 'calc(' + x * 100 + '% + 14px)' : 'auto'; tip.style.right = x < 0.6 ? 'auto' : 'calc(' + (1 - x) * 100 + '% + 14px)';
  };
  const weg = () => { tip.hidden = true; if (geo) geo.hell.style.display = 'none'; };
  chart.addEventListener('pointermove', zeigen); chart.addEventListener('pointerleave', weg);
  bind('off', 'whos who', (L, w) => { if (L) who.fill(L, w); });
  bind('off', 'm by who rng nu x s sum vor src art', () => { D = { m: UI.get('off', 'm'), by: UI.get('off', 'by'), rng: UI.get('off', 'rng'), nu: UI.get('off', 'nu'), x: UI.get('off', 'x'), s: UI.get('off', 's') || [], sum: UI.get('off', 'sum'), vor: UI.get('off', 'vor'), src: UI.get('off', 'src'), art: UI.get('off', 'art') }; malen(); });
  let w0 = 0; new ResizeObserver(() => { const w = body.offsetWidth; if (w && Math.abs(w - w0) > 4) { w0 = w; malen(); } }).observe(body);
});
