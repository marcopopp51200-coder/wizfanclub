/* Gear: alle Sets auf einen Blick, je Teil Stufe + Refine + Ziel. Angeklickt: was es noch kostet und ab wann es geht */
'use strict';
UI.page('gear', (body, extra) => {
  const { T, h, icon, text, attr, show, get, bind, send, panel, btn, fmt } = UI, P = PLANER;
  P.head(extra);
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V'], open = {};                          // Set -> angeklickter Platz
  const box = h('div', { class: 'stack' }), sum = h('div', { class: 'big' }), sB = h('b'), sS = h('span'); sum.append(sB, sS);
  const need = h('div', { class: 'cost' }), pSum = panel(null, sum, need); need.style.marginTop = '12px';
  const pNo = panel(T('gear_none_t'), h('p', { class: 'note' }, T('gear_none2')), h('div', { class: 'row' }, btn(T('ui_site'), 'globe', () => send('site'), 'main'))); pNo.classList.add('gold');
  body.append(pNo, pSum, box);
  const tiles = {};

  const stepsOf = (id, s) => ((get('sync', 'plan') || {}).steps || []).filter((x) => x.set === id && (!s || x.s === s));
  function detail(set, sl) {
    const goal = sl.zid && sl.zid !== sl.id ? sl.zn : '', L = stepsOf(set.id, sl.s), t = get('sync', 't');
    const d = h('div', { class: 'detail' }, h('h3', {}, sl.n || T('gear_empty')), h('p', { class: 'note' }, [T('sl_' + sl.s), sl.n ? (sl.t ? T('st_tier', { t: ROM[sl.t] }) : T('gear_t0')) : '', sl.r ? (sl.r >= 100 ? T('gear_crit') : T('gear_ref', { n: sl.r })) : '', sl.bp ? T('gear_bp', { n: fmt.num(sl.bp, 1) }) : ''].filter(Boolean).join(' · ')));
    if (goal) d.append(h('p', { class: 'note' }, T('gear_goal', { n: goal })));
    if (L.length) d.append(h('div', { class: 'list' }, L.map((s) => { const day = P.stepDay(s, t); return h('div', { class: 'li' }, h('span', { class: 'ic' }, UI.pic(s.ic) || icon('craft')), h('div', {}, h('b', {}, P.step(s)), s.c ? P.cost(s.c) : h('small', {}, T('st_unknown'))), h('div', { class: 'r' }, s.unk ? '' : day ? (day === fmt.today() ? h('b', { class: 'good-t' }, T('st_now')) : fmt.day(day, { day: 'numeric', month: 'short', year: 'numeric' })) : T('st_far'), s.bpw && day ? h('small', {}, T('st_bpw')) : null)); })));
    else d.append(h('p', { class: 'note' }, T(sl.zid ? 'gear_ok' : 'gear_nogoal')));
    return d;
  }
  function draw() {
    const S = get('sync', 'sets') || [], pl = get('sync', 'plan'), ov = new Set(get('sync', 'ov') || []), eds = new Set(get('sync', 'ed') || []);
    show(pNo, !S.length); show(pSum, !!pl && S.length > 0);
    if (pl) {
      const now = pl.steps.filter((s) => s.day === 0).length;
      text(sB, pl.n ? T(pl.n === 1 ? 'gear_sum_1' : 'gear_sum', { n: pl.n }) : T('gear_sum_0')); text(sS, pl.n ? (now ? T('gear_sum_now', { n: now }) : T('gear_sum_none')) : '');
      need.replaceChildren(...P.cost(pl.need).childNodes); show(need, pl.n > 0);
    }
    box.replaceChildren(...S.map((s) => {
      const fi = h('i'), tr = h('div', { class: 'track' }, fi), pc = s.pct == null ? 0 : Math.min(100, s.pct); fi.style.transform = 'scaleX(' + pc / 100 + ')'; attr(tr, 'data-full', pc >= 99.95);
      const n = s.slots.filter((x) => x.n).length, hold = h('div');
      const row = h('div', { class: 'slots' }, s.slots.map((x) => {
        const tier = x.zid ? (x.zid !== x.id ? T('gear_new') : x.zt > x.t ? '→ ' + ROM[x.zt] : x.zr > x.r ? '→ ' + x.zr + ' %' : '') : '';
        const b = h('button', { type: 'button', class: 'slot', 'data-rar': x.n ? x.rar : '', 'aria-pressed': 'false', title: x.n || T('gear_empty'), onclick: () => { open[s.id] = open[s.id] === x.s ? '' : x.s; mark(); if (hold.firstChild) hold.scrollIntoView({ block: 'nearest' }); } },
          h('span', { class: 'pic' }, (x.n && UI.pic(x.ic)) || icon('gear'), x.t ? h('span', { class: 'tier' }, ROM[x.t]) : null, x.r ? h('span', { class: 'crit', 'data-full': String(x.r >= 100) }, x.r >= 100 ? T('gear_c') : x.r + ' %') : null),
          h('small', {}, T('sl_' + x.s)), h('small', { class: tier ? 'to' : 'done' }, tier || (x.zid && x.n ? T('gear_done') : '\u00a0')));
        return b;
      }));
      const mark = () => { [...row.children].forEach((b, i) => attr(b, 'aria-pressed', s.slots[i].s === open[s.id])); const x = s.slots.find((y) => y.s === open[s.id]); hold.replaceChildren(...(x ? [detail(s, x)] : [])); };
      mark();
      const sw = h('button', { class: 'sw', type: 'button', role: 'switch', 'aria-checked': String(ov.has(s.id)), onclick: () => { const o = new Set(get('sync', 'ov') || []); o.has(s.id) ? o.delete(s.id) : o.add(s.id); send('gear_ov', { id: s.id, v: o.has(s.id) }, { 'sync.ov': [...o] }); } }, h('i'), h('span', {}, h('b', {}, T('gear_ov'))));
      const auf = eds.has(String(s.id)), ed = btn(T('gear_ed'), 'edit', async () => { await send('gear_ed', { id: s.id, v: !auf }); if (!auf) setTimeout(() => { const b = UI.setz('gear').bau; if (b.firstChild) b.firstChild.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120); }, auf ? 'main' : ''); ed.title = T('gear_ed_tip');
      const e = panel(null, h('div', { class: 'shead' }, h('h2', {}, s.name, h('small', {}, T('gear_crits', { a: s.crit, b: n }))), h('div', { class: 'row' }, ed, sw), h('div', { class: 'prog' }, tr, h('span', {}, s.pct == null ? T('gear_pct_none') : T('gear_pct', { n: fmt.num(Math.floor(pc)) })))), row, hold);
      e.classList.add('set'); return e;
    }));
  }
  bind('sync', 'sets plan ov ed', draw);
});
