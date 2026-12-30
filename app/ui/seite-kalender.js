/* Kalender: nächstes Event, Monat mit allen Terminen, Liste mit Countdown, eigene Erinnerungen */
'use strict';
const PLANER = (() => {                                              // gemeinsam für Kalender, Gear und Plan
  const EN = { Brust: 'Chest', Handschuhe: 'Gloves', Stiefel: 'Boots', Helm: 'Helmet', Hose: 'Legs', Waffe: 'Weapon', Accessoire: 'Accessory', Infanterie: 'Infantry', 'Bogenschützen': 'Archers', 'Führung': 'Leadership', Kavallerie: 'Cavalry',
    'Blaue Mats': 'Blue mats', 'Lila Mats': 'Purple mats', 'Eigener Kauf': 'Own purchase', 'Eigenes Event': 'Own event' };
  const tr = (s) => (UI.lang() === 'en' ? String(s || '').split(', ').map((x) => EN[x] || x).join(', ') : String(s || ''));
  const KIND = ['egg', 'hammer', 'mtg', 'mge', 'house'];
  const color = (k) => (KIND.includes(k) || k === 'ark' || k === 'kvk' ? 'var(--ev-' + k + ')' : 'var(--line2)');
  const MAT = { leather: 'leather', iron: 'stone', ebony: 'wood', bone: 'bones' };
  const matPic = (k) => UI.pic(k === 'choice' ? '/icons/mats/choicematchest.png' : k === 'gold' ? '/icons/ressourcen/gold.png' : k === 'bp' ? '/icons/ressourcen/blueprint.webp' : k === 'crystal' ? '/icons/ressourcen/iconic_crystal.webp' : '/icons/mats/mat' + MAT[k] + 'orange.png');
  const cost = (c) => UI.h('div', { class: 'cost' }, ['leather', 'iron', 'ebony', 'bone', 'bp', 'crystal', 'gold'].filter((k) => c && c[k] > 0).map((k) => UI.h('span', { title: UI.T('mat_' + k) }, matPic(k), k === 'gold' ? UI.fmt.short(c[k]) : UI.fmt.num(c[k], 2))));
  const step = (s) => (s.k === 'craft' ? UI.T('st_craft') : s.k === 'tier' ? UI.T('st_tier', { t: ['I', 'II', 'III', 'IV', 'V'][s.t - 1] || s.t }) : UI.T('st_ref', { a: s.a || 0, p: s.p }));
  /* Tag eines Schritts: die Website rechnet ab dem Tag, an dem sie zuletzt offen war */
  const stepDay = (s, t) => (s.day == null ? null : UI.fmt.iso(Math.max(UI.fmt.ms(UI.fmt.today()), UI.fmt.ms(UI.fmt.iso(t || Date.now())) + s.day * UI.fmt.DAY)));
  /* Kopf rechts: Stand + Knopf „Neu holen“ */
  function head(extra) {
    const s = UI.h('span', { class: 'note' });
    UI.bind('sync', 't', (t) => UI.text(s, t ? UI.T('pl_at', { t: UI.fmt.stamp(t) }) : ''));
    extra.append(s, UI.btn(UI.T('pl_sync'), 'update', () => UI.send('sync_now')));
  }
  return { tr, KIND, color, matPic, cost, step, stepDay, head };
})();

UI.page('cal', (body, extra) => {
  const { T, h, icon, text, attr, show, get, bind, send, panel, btn, fmt } = UI, P = PLANER, D = fmt.DAY;
  P.head(extra);
  const off = new Set();                                             // ausgeblendete Arten: gelten auch in der Liste und im Events-Overlay, der Kern merkt sie sich
  const aus = (k, v) => { v ? off.add(k) : off.delete(k); send('cal_hide', { k, v }, { 'sync.off': [...off] }); };
  const ark = () => { const q = get('sync', 'ark'); return q && q.ts && q.ts + 36e5 > Date.now() ? { k: 'ark', name: 'Ark of Osiris', a: q.ts, b: q.ts + 36e5, uhr: 1 } : null; };
  /* Termine mit Uhrzeit, die nicht von der Website-Liste kommen: Ark diese Woche, nächster Pass und Altar aus dem KvK-Kalender */
  const mehr = () => [off.has('ark') ? null : ark(), ...(off.has('kvk') ? [] : KVK.bald())].filter(Boolean);
  let month = 0, sel = '';

  /* ---- alles, was an einem Tag passiert ---- */
  const evs = () => (get('sync', 'cal') || []).filter((e) => !off.has(e.k)).map((e) => Object.assign({ a: fmt.ms(e.date), b: fmt.ms(e.date) + (e.days || 1) * D }, e)).sort((x, y) => x.a - y.a || (y.b - y.a) - (x.b - x.a));
  const steps = () => { const p = get('sync', 'plan'), t = get('sync', 't'), M = new Map(); if (p && !off.has('craft')) for (const s of p.steps) { const d = P.stepDay(s, t); if (d) { if (!M.has(d)) M.set(d, []); M.get(d).push(s); } } return M; };
  const rems = () => (off.has('rem') ? [] : (get('sync', 'rem') || []).filter((r) => r.on && r.next && !String(r.id).startsWith('rc_')));
  const localDay = (ms) => fmt.isoz(ms);

  /* ---- Als Nächstes ---- */
  const nIc = h('span', { class: 'ic' }), nB = h('b'), nS = h('small'), nT = h('span'), nE = h('em'), nTime = h('time', {}, nT, nE);
  const pNext = panel(null, h('div', { class: 'next' }, nIc, nB, nS, nTime));
  function drawNext() {
    const now = Date.now(), L = evs().filter((e) => e.b > now).concat(mehr()).sort((x, y) => x.a - y.a), run = L.find((e) => e.uhr && e.a <= now) || L.find((e) => e.a <= now), e = run || L[0];
    show(pNext, !!e); if (!e) return;
    nIc.style.setProperty('--c', P.color(e.k)); nIc.replaceChildren(icon(e.k));
    text(nB, e.name + (run ? ' ' + T('cal_runs') : '')); text(nS, [P.tr(e.rot), (e.uhr ? fmt.dayz(e.a) : fmt.day(e.date, { weekday: 'long', day: 'numeric', month: 'long' })) + ', ' + fmt.uhr(e.a), e.cost ? T('cal_cost', { n: fmt.num(e.cost) }) : ''].filter(Boolean).join(' · '));
    text(nT, fmt.left((run ? e.b : e.a) - now)); text(nE, T(run ? 'cal_till_end' : 'cal_till_start'));
  }

  /* ---- Monat ---- */
  const mName = h('h2'), prev = h('button', { class: 'ib', type: 'button', 'aria-label': T('cal_prev'), onclick: () => { month--; draw(); } }, icon('prev')), next = h('button', { class: 'ib', type: 'button', 'aria-label': T('cal_next'), onclick: () => { month++; draw(); } }, icon('chevron'));
  const weeks = h('div'), dow = h('div', { class: 'dow' }, [4, 5, 6, 7, 8, 9, 10].map((d) => h('span', {}, fmt.day('2026-01-' + String(d + 1).padStart(2, '0'), { weekday: 'short' }))));
  const legB = {}, nAus = h('span', { class: 'note' }), leg = h('div', { class: 'leg' }, [...P.KIND, 'baul', 'ark', 'kvk', 'own', 'craft', 'rem'].map((k) => {
    const p = h('i', { class: 'pip' + (k === 'craft' ? ' sq' : '') }); p.style.setProperty('--c', k === 'own' ? 'var(--line2)' : 'var(--ev-' + k + ')');
    return (legB[k] = h('button', { type: 'button', 'aria-pressed': 'true', onclick: () => aus(k, !off.has(k)) }, p, T('cal_k_' + k)));
  }));
  /* Knopf „Ark diese Woche“: Samstag oder Sonntag, Uhrzeit, fertig */
  const aT = h('input', { class: 'in', type: 'time', 'aria-label': T('cal_rem_t') }), aP = h('input', { class: 'in', type: 'number', min: 0, max: 1440, 'aria-label': T('cal_rem_pre') }), aN = h('small', { class: 'note' }); let aWd = 5;
  const aE = [[5, 'ark_w_sa'], [6, 'ark_w_so']].map(([v, t]) => h('button', { type: 'button', class: 'opt slim', role: 'radio', onclick: () => { aWd = v; aZeig(); } }, h('b', {}, T(t))));
  const aZeig = () => { aE.forEach((e, i) => attr(e, 'aria-checked', aWd === 5 + i)); text(aN, aT.value ? BAUL.andere([aT.value]) : ''); };
  aT.addEventListener('input', aZeig);
  const aForm = h('div', { class: 'arkw', hidden: true }, h('div', { class: 'chips', role: 'radiogroup' }, aE), h('label', {}, h('span', {}, T('cal_rem_t')), aT), h('label', {}, h('span', {}, T('cal_rem_pre')), aP), btn(T('ark_w_add'), 'ok', () => { if (!aT.value) return aT.focus(); send('ark_woche', { wd: aWd, time: aT.value, pre: +aP.value || 0 }); aForm.hidden = true; }, 'main'), aN);
  const aKn = btn(T('ark_w_t'), 'ark', () => { const q = get('sync', 'ark') || {}; aForm.hidden = !aForm.hidden; if (!aForm.hidden) { aWd = q.wd === 6 ? 6 : 5; aT.value = q.time || '20:00'; aP.value = q.pre == null ? 30 : q.pre; aZeig(); } }), aTx = h('span', { class: 'arkda' }), aWeg = h('button', { class: 'ib', type: 'button', 'aria-label': T('ark_w_del'), title: T('ark_w_del'), onclick: () => send('ark_woche', { weg: 1 }) }, icon('close'));
  const aBox = h('div', { class: 'arkz' }, h('div', { class: 'row wrap' }, aKn, aTx, aWeg, UI.inf(T('ark_w_t'), T('ark_w_info'))), aForm);
  const drawArk = () => { const q = ark(); show(aTx, !!q); show(aWeg, !!q); if (q) text(aTx, fmt.dayz(q.a, { weekday: 'long', day: 'numeric', month: 'short' }) + ', ' + fmt.uhr(q.a) + ' · ' + (q.a > Date.now() ? T('u_in_z', { t: fmt.left(q.a - Date.now()) }) : T('cal_runs'))); };
  const pMonth = panel(null, h('div', { class: 'mhead' }, mName, btn(T('cal_today_b'), null, () => { month = 0; sel = fmt.today(); draw(); }), prev, next), dow, weeks, h('div', { class: 'row wrap legt' }, h('span', { class: 'note' }, T('cal_hide_t')), UI.inf(T('cal_hide_t'), T('cal_hide')), nAus), leg, aBox);
  function draw() {
    const today = fmt.today(), t0 = new Date(fmt.ms(today)), first = Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + month, 1), lastD = Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + month + 1, 0);
    text(mName, fmt.day(fmt.iso(first), { month: 'long', year: 'numeric' })); prev.disabled = month <= 0; next.disabled = month >= 5;
    const E = evs(), S = steps(), RM = new Set(rems().map((r) => localDay(r.next * 1000))), aq = off.has('ark') ? null : ark(), aIso = aq ? localDay(aq.a) : '', rows = [];
    for (let w = first - ((new Date(first).getUTCDay() + 6) % 7) * D; w <= lastD; w += 7 * D) {
      const cells = [], bars = h('div', { class: 'bars' }), lanes = [];
      for (let i = 0; i < 7; i++) {
        const ms = w + i * D, iso = fmt.iso(ms), out = ms < first || ms > lastD, st = S.get(iso), pips = h('span', { class: 'pips' });
        if (st) { const p = h('i', { class: 'pip sq', title: T('cal_k_craft') }); p.style.setProperty('--c', 'var(--ev-craft)'); pips.append(p); }
        if (RM.has(iso)) { const p = h('i', { class: 'pip', title: T('cal_k_rem') }); p.style.setProperty('--c', 'var(--ev-rem)'); pips.append(p); }
        if (iso === aIso) { const p = h('i', { class: 'pip lauf', title: 'Ark of Osiris: ' + fmt.uhr(aq.a) }, 'Ark'); p.style.setProperty('--c', 'var(--ev-ark)'); pips.prepend(p); }
        const bz = off.has('baul') ? [] : BAUL.tag(iso); if (bz.length && iso >= today) { const p = h('i', { class: 'pip lauf', title: T('baul_n') + ': ' + bz.join(', ') }, bz.length + '×'); p.style.setProperty('--c', 'var(--ev-baul)'); pips.prepend(p); }
        cells.push(h('button', { type: 'button', class: 'day', 'data-out': String(out), 'data-past': String(iso < today), 'data-today': String(iso === today), 'aria-pressed': String(iso === sel), 'aria-label': fmt.day(iso, { weekday: 'long', day: 'numeric', month: 'long' }), onclick: () => { sel = sel === iso ? '' : iso; draw(); } }, h('span', { class: 'n' }, String(new Date(ms).getUTCDate())), pips));
      }
      for (const e of E) {
        if (e.b <= w || e.a >= w + 7 * D) continue;
        const a = Math.max(0, Math.round((e.a - w) / D)), b = Math.min(7, Math.round((e.b - w) / D));
        let l = lanes.findIndex((x) => x <= a); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = b;
        const x = h('span', { class: 'bar', title: e.name + (e.rot ? ' · ' + P.tr(e.rot) : ''), 'data-l': String(e.a < w), 'data-r': String(e.b > w + 7 * D) }, icon(e.k), h('span', {}, e.name));
        x.style.setProperty('--c', P.color(e.k)); x.style.gridColumn = (a + 1) + ' / ' + (b + 1); x.style.gridRow = String(l + 1); bars.append(x);
      }
      if (lanes.length > 2) cells[0].style.minHeight = 40 + lanes.length * 25 + 'px';
      rows.push(h('div', { class: 'wk', 'data-old': String(w + 7 * D <= t0.getTime()) }, cells, bars));
    }
    weeks.replaceChildren(...rows); drawDay(E, S);
  }

  /* ---- angeklickter Tag ---- */
  const dT = h('h2'), dL = h('div', { class: 'list' }), dN = h('p', { class: 'empty' }, T('cal_day_none'));
  const pDay = panel(null, h('div', { class: 'mhead' }, dT, btn(T('baul_tab'), 'baul', () => BAUL.tagDialog(sel)), btn(T('cal_rem_here'), 'add', () => edit({ date: sel, time: '20:00', pre: 10, n: '', wd: [], on: true, ov: true })), h('button', { class: 'ib', type: 'button', 'aria-label': T('ui_close'), onclick: () => { sel = ''; draw(); } }, icon('close'))), dL, dN);
  const ic = (k, c) => { const e = h('span', { class: 'ic' }, icon(k)); e.style.setProperty('--c', c); return e; };
  function drawDay(E, S) {
    show(pDay, !!sel); if (!sel) return;
    text(dT, fmt.day(sel, { weekday: 'long', day: 'numeric', month: 'long' }));
    const ms = fmt.ms(sel), L = E.filter((e) => e.a <= ms && e.b > ms).map((e) => h('div', { class: 'li' }, ic(e.k, P.color(e.k)), h('div', {}, h('b', {}, e.name), h('small', {}, [P.tr(e.rot), e.days > 1 ? T('cal_dayof', { a: Math.round((ms - e.a) / D) + 1, b: e.days }) : ''].filter(Boolean).join(' · '))), h('div', { class: 'r' }, e.cost ? T('cal_cost', { n: fmt.num(e.cost) }) : '')));
    for (const s of S.get(sel) || []) L.push(h('div', { class: 'li' }, h('span', { class: 'ic' }, UI.pic(s.ic) || icon('craft')), h('div', {}, h('b', {}, s.n), h('small', {}, P.step(s))), h('div', { class: 'r' })));
    for (const r of rems()) if (localDay(r.next * 1000) === sel) L.push(h('div', { class: 'li' }, ic('clock', 'var(--ev-rem)'), h('div', {}, h('b', {}, r.n), h('small', {}, fmt.uhr(r.next * 1000))), h('div', { class: 'r' })));
    const aq = off.has('ark') ? null : ark(); if (aq && localDay(aq.a) === sel) L.push(h('div', { class: 'li' }, ic('ark', 'var(--ev-ark)'), h('div', {}, h('b', {}, aq.name), h('small', {}, fmt.uhr(aq.a))), h('div', { class: 'r' })));
    const bz = off.has('baul') ? [] : BAUL.tag(sel); if (bz.length) L.push(h('div', { class: 'li' }, ic('baul', 'var(--ev-baul)'), h('div', {}, h('b', {}, T('baul_n') + ' · ' + bz.length + '×'), h('small', {}, bz.map((z) => fmt.clock(fmt.ts(sel, z))).join(' · ') + (BAUL.andere(bz) ? ' · ' + BAUL.andere(bz) : '') + (BAUL.eigen(sel) ? ' · ' + T('baul_nur') : ''))), h('div', { class: 'r' }), h('button', { class: 'ib', type: 'button', 'aria-label': T('gear_ed'), title: T('baul_tag'), onclick: () => BAUL.tagDialog(sel) }, icon('edit'))));
    dL.replaceChildren(...L); show(dN, !L.length);
  }

  /* ---- Liste mit Countdown ---- */
  const list = h('div', { class: 'list' }), none = h('p', { class: 'empty' }, T('cal_none2')), pList = panel(T('cal_list'), list, none, UI.sw(T('ui_cal_ov'), T('ui_cal_ov_s'), 'home', 'cov', 'cal_ov'), h('div', { class: 'row wrap' }, UI.btn(T('baul_tab'), 'baul', () => UI.go('baul')), UI.btn(T('ovl_cn'), 'ovl', () => UI.spring('calw', 'calg'))));
  function drawList() {
    const now = Date.now(), cd = new Set(get('sync', 'cd') || []), G = get('sync', 'gems'), left = new Map((G && G.list || []).map((x) => [x.k + '|' + x.date, x.left]));
    const weg = (e) => h('button', { class: 'ib', type: 'button', 'aria-label': T('cal_hide_b', { n: T('cal_k_' + e.k) }), title: T('cal_hide_b', { n: T('cal_k_' + e.k) }), onclick: () => aus(e.k, true) }, icon('e_eye_off'));
    const L = evs().filter((e) => e.b > now).concat(mehr()).sort((x, y) => x.a - y.a).slice(0, 8).map((e) => {
      if (e.uhr) return h('div', { class: 'li' }, ic(e.ico || e.k, P.color(e.k)), h('div', {}, h('b', {}, e.name), h('small', {}, fmt.dayz(e.a, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + fmt.uhr(e.a))), h('div', { class: 'r' }, e.a > now ? T('u_in_z', { t: fmt.left(e.a - now) }) : T('cal_runs')), h('span'), weg(e));
      const n = Math.round((e.a - fmt.ms(fmt.today())) / D), id = e.k + '|' + e.date, on = cd.has(id), lf = left.get(id);
      return h('div', { class: 'li' }, ic(e.k, P.color(e.k)),
        h('div', {}, h('b', {}, e.name), h('small', {}, [fmt.day(e.date) + ' – ' + fmt.day(fmt.iso(e.b - D)), P.tr(e.rot)].filter(Boolean).join(' · '))),
        h('div', { class: 'r' }, e.cost ? T('cal_cost', { n: fmt.num(e.cost) }) : fmt.in(n), e.cost ? h('small', { 'data-tone': lf != null && lf < 0 ? 'bad' : '' }, lf == null ? fmt.in(n) : fmt.in(n) + ', ' + (lf < 0 ? T('cal_miss', { n: fmt.num(-lf) }) : T('cal_left', { n: fmt.num(lf) }))) : null),
        n > 0 ? h('button', { class: 'ib', type: 'button', 'aria-pressed': String(on), 'aria-label': T(on ? 'cal_cd_stop' : 'cal_cd'), title: T(on ? 'cal_cd_stop' : 'cal_cd_tip'), onclick: () => { const c = new Set(get('sync', 'cd') || []); on ? c.delete(id) : c.add(id); send('cal_cd', { k: e.k, date: e.date }, { 'sync.cd': [...c] }); } }, icon('clock')) : h('span'), weg(e));
    });
    list.replaceChildren(...L); show(none, !L.length); list.classList.add('mit5');
  }

  /* ---- Erinnerungen ---- */
  const WD = [0, 1, 2, 3, 4, 5, 6], wdn = (d, l) => fmt.day('2026-01-' + String(5 + d).padStart(2, '0'), { weekday: l || 'short' });
  const rl = h('div', { class: 'list' }), rn = h('p', { class: 'empty' }, T('cal_rem_none'));
  const pRem = panel(null, h('div', { class: 'mhead' }, h('h2', {}, T('rem_title')), btn(T('rem_add'), 'add', () => edit({ date: '', time: '20:00', pre: 10, n: '', wd: [], on: true, ov: true }))), rl, rn);
  function edit(r) {
    const n = h('input', { class: 'in', type: 'text', maxLength: 40, value: r.n || '', placeholder: T('cal_rem_ph') }), t = h('input', { class: 'in', type: 'time', value: r.time || '20:00' }), p = h('input', { class: 'in', type: 'number', min: 0, max: 1440, value: String(r.pre || 0) }), d = h('input', { class: 'in', type: 'date', value: r.date || '' });
    const wd = new Set(r.wd || []), days = h('div', { class: 'days' }, WD.map((x) => { const b = h('button', { type: 'button', 'aria-pressed': String(wd.has(x)), onclick: () => { wd.has(x) ? wd.delete(x) : wd.add(x); attr(b, 'aria-pressed', wd.has(x)); if (wd.size) d.value = ''; } }, wdn(x)); return b; }));
    d.addEventListener('change', () => { if (d.value) { wd.clear(); [...days.children].forEach((b) => attr(b, 'aria-pressed', false)); } });
    UI.dialog(T(r.id ? 'cal_rem_edit' : 'rem_add'), h('div', { class: 'form' }, h('label', {}, h('span', {}, T('cal_rem_n')), n), h('div', { class: 'two' }, h('label', {}, h('span', {}, T('cal_rem_t') + (fmt.utc() ? ' (UTC)' : '')), t), h('label', {}, h('span', {}, T('cal_rem_pre')), p)),
      h('div', {}, h('span', {}, T('cal_rem_wd')), days), h('label', {}, h('span', {}, T('cal_rem_date')), d)),
    () => { if (!t.value) { t.focus(); return false; } send('rem_set', { id: r.id || '', n: n.value.trim(), time: t.value, pre: +p.value || 0, date: d.value, wd: [...wd].sort(), on: r.on !== false, ov: r.ov !== false }); return true; });
    n.focus();
  }
  function drawRem(R) {
    R = (R || []).filter((r) => !String(r.id).startsWith('rc_'));
    rl.replaceChildren(...R.map((r) => {
      const s = h('button', { class: 'sw', type: 'button', role: 'switch', 'aria-checked': String(!!r.on), 'aria-label': r.n, onclick: () => send('rem_set', Object.assign({}, r, { on: !r.on }), { 'sync.rem': (get('sync', 'rem') || []).map((x) => (x.id === r.id ? Object.assign({}, x, { on: !r.on }) : x)) }) }, h('i'));
      return h('div', { class: 'li' }, s, h('div', {}, h('b', {}, r.n), h('small', {}, [r.date ? fmt.day(r.date) : r.wd.length && r.wd.length < 7 ? r.wd.map((x) => wdn(x)).join(', ') : T('cal_daily'), r.next ? fmt.uhr(r.next * 1000) : T('cal_clock', { t: r.time }), r.pre ? T('cal_pre', { n: r.pre }) : ''].filter(Boolean).join(' · '))),
        h('button', { class: 'ib', type: 'button', 'aria-label': T('cal_rem_edit'), title: T('cal_rem_edit'), onclick: () => edit(r) }, icon('edit')), h('button', { class: 'ib', type: 'button', 'aria-label': T('cal_rem_del'), title: T('cal_rem_del'), onclick: () => send('rem_del', { id: r.id }, { 'sync.rem': (get('sync', 'rem') || []).filter((x) => x.id !== r.id) }) }, icon('del')));
    }));
    show(rn, !R.length);
  }

  /* ---- noch nichts da ---- */
  const pNo = panel(T('pl_none_t'), h('p', { class: 'note' }, T('pl_none')), h('div', { class: 'row' }, btn(T('ui_site'), 'globe', () => send('site'), 'main'))); pNo.classList.add('gold');
  pRem.append(BAUL.zeitwahl()); body.append(pNo, pNext, pMonth, pDay, pList, pRem);
  bind('sync', 'off', (L) => { off.clear(); (L || []).forEach((k) => off.add(k)); for (const k in legB) attr(legB[k], 'aria-pressed', !off.has(k)); const n = Object.keys(legB).filter((k) => off.has(k)).length; text(nAus, n ? T('cal_hidden', { n }) : ''); if (get('sync', 'cal')) { drawNext(); draw(); drawList(); } });
  bind('sync', 'cal plan rem baul ark kvk utc', (c, p, r) => { show(pNo, !(c || []).length); show(pMonth, true); drawNext(); draw(); drawRem(r); drawArk(); });
  bind('sync', 'cal cd gems ark kvk utc', drawList);
  setInterval(() => { if (body.hidden) return; drawNext(); drawArk(); }, 20000);
  let dayNow = fmt.today(); setInterval(() => { if (fmt.today() !== dayNow) { dayNow = fmt.today(); draw(); drawList(); } }, 60000);
});
