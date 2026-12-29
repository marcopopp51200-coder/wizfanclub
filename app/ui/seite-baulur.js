/* Baulur-Run: Uhrzeiten, wie oft, jeden Tag gleich oder im Wechsel (einen Tag 2×, am nächsten 3×). Steht danach im Kalender und zählt im Events-Overlay herunter. */
'use strict';
const BAUL = (() => {
  const B = () => UI.get('sync', 'baul') || { on: false, art: 'gleich', a: [], b: [], ex: {}, next: [] };
  /* Uhrzeiten an einem Tag – dieselbe Regel wie baulur_tag() im Kern */
  const plan = (iso) => { const b = B(); if (b.art !== 'wechsel') return b.a; const n = Math.round((UI.fmt.ms(iso) - UI.fmt.ms(b.start || heute())) / UI.fmt.DAY); return ((n % 2) + 2) % 2 ? b.b : b.a; };
  const heute = () => UI.fmt.isoz(Date.now());
  /* „Bei dir: 20:00, 23:30“ bzw. „In UTC: 19:00, 22:30“ – immer die andere Zeit dazu */
  const andere = (Z) => { const f = UI.fmt, u = f.utc(), L = Z.map((z) => [z, f.hm(f.ts(heute(), z), !u)]); return L.length && L.some(([a, b]) => a !== b) ? UI.T(u ? 'zeit_bei' : 'zeit_in_utc', { t: L.map((x) => x[1]).join(', ') }) : ''; };
  /* Schalter „Meine Uhrzeit | UTC“, auf jeder Seite mit Uhrzeiten */
  function zeitwahl() {
    const { h, T, attr, bind, send } = UI, E = [[false, 'zeit_own'], [true, 'zeit_utc']].map(([v, t]) => h('button', { type: 'button', class: 'opt slim', role: 'radio', onclick: () => send('zeit', { utc: v }) }, h('b', {}, T(t))));
    bind('sync', 'utc', (u) => E.forEach((e, i) => attr(e, 'aria-checked', !!u === !!i)));
    return h('div', { class: 'opl' }, h('span', { class: 'ol' }, T('zeit_t'), UI.inf(T('zeit_t'), T('zeit_info'))), h('div', { class: 'chips', role: 'radiogroup' }, E));
  }
  const eigen = (iso) => !!(B().ex || {})[iso];
  const tag = (iso) => (!B().on ? [] : (B().ex || {})[iso] || plan(iso));
  /* Eine Reihe Uhrzeit-Felder mit ✕ und „+“ */
  function felder(L, melden) {
    const { h, T, icon } = UI, e = h('div', { class: 'zeiten' }); let Z = [...L];
    const lies = () => [...e.querySelectorAll('input')].map((i) => i.value).filter(Boolean);
    const bau = () => {
      e.replaceChildren(...Z.map((z, i) => h('span', { class: 'z' }, h('input', { type: 'time', value: z, 'aria-label': T('cal_rem_t') + ' ' + (i + 1), onchange: () => { Z = lies(); melden([...Z]); } }), Z.length > 1 ? h('button', { class: 'ib', type: 'button', 'aria-label': '✕', onclick: () => { Z.splice(i, 1); bau(); melden([...Z]); } }, icon('close')) : null)),
        Z.length < 6 ? h('button', { class: 'ib', type: 'button', title: T('baul_mehr'), 'aria-label': T('baul_mehr'), onclick: () => { const l = Z[Z.length - 1] || '08:00', n = Math.min(23, +l.slice(0, 2) + 4); Z.push(Z.includes(String(n).padStart(2, '0') + l.slice(2)) ? '23:30' : String(n).padStart(2, '0') + l.slice(2)); bau(); melden([...Z]); } }, icon('add')) : '');
    };
    e.setz = (L2) => { if (JSON.stringify(L2) !== JSON.stringify(Z) && !e.contains(document.activeElement)) { Z = [...L2]; bau(); } };
    e.lies = lies; bau(); return e;
  }
  const setz = (o) => UI.send('baul_set', o, { 'sync.baul': Object.assign({}, B(), o) });
  /* Kalender: nur an diesem Tag andere Zeiten */
  function tagDialog(iso) {
    const { h, T, fmt } = UI;
    if (!B().on) { UI.go('baul'); return; }
    const f = felder(tag(iso).length ? tag(iso) : ['20:00'], () => {});
    const d = UI.dialog(T('baul_tag') + ': ' + fmt.day(iso, { weekday: 'long', day: 'numeric', month: 'long' }), h('div', { class: 'form' }, f, h('div', { class: 'row' }, UI.btn(T('baul_aus'), null, () => { UI.send('baul_tag', { date: iso, t: [] }); d.close(); }), eigen(iso) ? UI.btn(T('baul_plan'), null, () => { UI.send('baul_tag', { date: iso, t: null }); d.close(); }) : null)),
      () => { UI.send('baul_tag', { date: iso, t: f.lies() }); return true; });
  }
  return { B, tag, eigen, felder, setz, tagDialog, heute, zeitwahl, andere };
})();

UI.page('baul', (body) => {
  const { T, h, icon, text, attr, show, bind, panel, btn, fmt } = UI, { B, felder, setz } = BAUL;
  const zeile = (l, ...c) => h('div', { class: 'opl' }, h('span', { class: 'ol' }, l), ...c);
  const an = h('button', { class: 'sw', type: 'button', role: 'switch', onclick: () => setz({ on: !B().on }) }, h('i'), h('span', {}, h('b', {}, T('baul_an'))));
  const wahl = (key, L) => { const E = L.map(([v, t]) => h('button', { type: 'button', class: 'opt slim', role: 'radio', onclick: () => setz({ [key]: v }) }, h('b', {}, t))); bind('sync', 'baul', (b) => E.forEach((e, i) => attr(e, 'aria-checked', (b || {})[key] === L[i][0]))); return h('div', { class: 'chips', role: 'radiogroup' }, E); };
  const fa = felder(B().a, (Z) => setz({ a: Z })), fb = felder(B().b, (Z) => setz({ b: Z })), la = h('span', { class: 'ol' }), za = h('div', { class: 'opl' }, la, fa), lb = h('span', { class: 'ol' }), zb = h('div', { class: 'opl' }, lb, fb), na = h('small', { class: 'note' }), nb = h('small', { class: 'note' }); fa.after(na); za.append(na); zb.append(nb);
  const st = h('input', { class: 'in', type: 'date', 'aria-label': T('baul_start'), onchange: () => { if (st.value) setz({ start: st.value }); } }), zs = zeile(T('baul_start'), st);
  const dau = h('input', { class: 'in', type: 'number', min: 1, max: 600, 'aria-label': T('baul_min'), onchange: () => setz({ min: Math.max(1, Math.min(600, +dau.value || 120)) }) });
  const ovs = h('button', { class: 'sw', type: 'button', role: 'switch', onclick: () => setz({ ov: !B().ov }) }, h('i'), h('span', {}, h('b', {}, T('baul_timer'))));
  const mehr = h('div', {}, zeile(T('baul_art'), wahl('art', [['gleich', T('baul_gleich')], ['wechsel', T('baul_wechsel')]])), za, zb, zs, zeile(T('baul_min'), dau), zeile(T('cal_rem_pre'), wahl('pre', [0, 5, 10, 15, 30, 60].map((n) => [n, n ? String(n) : T('baul_nie')]))), ovs);
  const list = h('div', { class: 'list' }), pN = panel(T('baul_next'), list);
  const cov = UI.sw(T('ovl_cal_on'), null, 'home', 'cov', 'cal_ov');
  body.append(panel(null, an, mehr, BAUL.zeitwahl()), pN, panel(T('ovl_cal'), cov, h('div', { class: 'row' }, btn(T('cal_title'), 'cal', () => UI.go('cal')), btn(T('ovl_cn'), 'ovl', () => UI.spring('calw', 'calg')))));
  const next = () => {
    const L = (B().next || []).filter((q) => q[1] > Date.now()); show(pN, B().on && L.length > 0);
    list.replaceChildren(...L.map(([a, b, i, n]) => { const e = h('span', { class: 'ic' }, icon('baul')), lauf = a <= Date.now(); e.style.setProperty('--c', 'var(--ev-baul)');
      return h('div', { class: 'li' }, e, h('div', {}, h('b', {}, fmt.dayz(a) + ', ' + fmt.uhr(a)), h('small', {}, T('baul_lauf', { i, n }))), h('div', { class: 'r' }, lauf ? T('cal_runs') : fmt.left(a - Date.now()))); }));
  };
  bind('sync', 'baul utc', (b) => {
    if (!b) return; const w = b.art === 'wechsel';
    attr(an, 'aria-checked', b.on); attr(ovs, 'aria-checked', b.ov); show(mehr, b.on); show(zb, w); show(zs, w);
    text(la, w ? T('baul_tag_a', { n: b.a.length }) : T('baul_zeiten', { n: b.a.length })); text(lb, T('baul_tag_b', { n: b.b.length }));
    fa.setz(b.a); fb.setz(b.b); text(na, BAUL.andere(b.a)); text(nb, BAUL.andere(b.b)); if (document.activeElement !== st) st.value = b.start || BAUL.heute(); if (document.activeElement !== dau) dau.value = b.min; next();
  });
  setInterval(() => { if (!body.hidden) next(); }, 20000);
});
