/* Startseite: Modus, Account + Status, Overlay, Ton */
'use strict';
UI.page('home', (body, extra) => {
  const { T, h, icon, text, attr, show, get, bind, send, panel, btn, sw, pick } = UI;
  extra.append(btn(T('ui_connect'), 'conn', () => UI.go('conn')), btn(T('ui_site'), 'globe', () => send('site'), 'main'));

  // Noch nicht verbunden / Einrichtung
  const non = panel(T('ui_notconn_t'), h('p', { class: 'note' }, T('ui_notconn')),
    h('div', { class: 'row' }, btn(T('ui_site'), 'globe', () => send('site'), 'main'), btn(T('ui_code'), 'conn', () => UI.go('conn'))));
  non.classList.add('gold');
  bind('side', 'conn', (c) => show(non, !c));

  // Modus
  const M = [['fight', T('mode_fight'), T('ui_mode_fight_s')], ['off', T('mode_off'), T('ui_mode_off_s')], ['ark', T('mode_ark'), T('ui_mode_ark_s')]];
  const setMode = (v) => { if (get('home', 'mode') !== v) send('mode', { v }, { 'home.mode': v }); };
  const tiles = M.map(([k, n, s]) => h('button', { type: 'button', role: 'radio', onclick: () => setMode(k) }, icon(k), h('b', {}, n), h('small', {}, s)));
  const modes = h('div', { class: 'modes', role: 'radiogroup', 'aria-label': T('ui_mode'), onkeydown: (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); const i = (tiles.indexOf(document.activeElement) + d + 3) % 3; tiles[i].focus(); setMode(M[i][0]); }
  } }, tiles);
  bind('home', 'mode', (m) => tiles.forEach((t, i) => { attr(t, 'aria-checked', M[i][0] === m); t.tabIndex = M[i][0] === m ? 0 : -1; }));
  const pMode = panel(T('ui_mode'), modes, h('div', { class: 'row' },
    sw(T('ui_mode_auto'), null, 'home', 'mode_auto', 'mode_auto'), sw(T('ui_ark_auto'), null, 'home', 'ark_auto', 'ark_auto')));

  // Account, Pilot, Status
  const acc = pick(T('ui_account'), (v) => send('focus', { v }, { 'side.focus': v }));
  bind('side', 'accs focus', (a, f) => acc.fill(a, f));
  const pil = pick(T('ui_pilot'), (gid) => send('pilot', { gid, on: true }, { 'home.pilot_gid': gid, 'home.pilot_on': true }));
  bind('home', 'pilots pilot_gid', (p, g) => { pil.fill(p, g, p.length ? T('pilot_pick') : T('pilot_none')); pil.disabled = !p.length; });
  const pilSw = sw(T('ui_pilot'), T('ui_pilot_info'), 'home', 'pilot_on', 'pilot', (v) => ({ on: v }));
  pilSw.addEventListener('click', (e) => { if (!e.target.closest('.inf') && !get('home', 'pilot_gid')) { e.stopImmediatePropagation(); pil.focus(); try { pil.showPicker(); } catch (x) { /* egal */ } } }, true);
  const dl = h('dl', { class: 'stat' }), rows = {};
  bind('home', 'rows', (r) => {                                 // Zeilen bleiben stehen, nur der Text wird getauscht
    const seen = new Set();
    for (const [k, tone, name, val] of r) {
      seen.add(k);
      if (!rows[k]) { const dt = h('dt'), dd = h('dd'); rows[k] = { e: h('div', {}, dt, dd), dt, dd }; dl.append(rows[k].e); }
      text(rows[k].dt, name); text(rows[k].dd, val); attr(rows[k].e, 'data-tone', tone); show(rows[k].e, true);
    }
    for (const k in rows) if (!seen.has(k)) show(rows[k].e, false);
  });
  const pAcc = panel(T('ui_account'), acc, h('div', { class: 'fld' }), pilSw, pil, dl);

  // Overlay
  const ov = sw(T('ui_ov_all'), '', 'home', 'ov_on', 'overlay');
  bind('home', 'ov_on', (v) => ov.sub(T(v ? 'ui_ov_on_s' : 'ui_ov_off_s')));
  const neuT = h('p', { class: 'note' }), neu = h('div', { class: 'alert' }, icon('warn'), h('div', {}, h('b', {}, T('ovn_title')), neuT, h('div', { class: 'row' }, btn(T('ovn_test'), 'update', () => send('ovn', { v: true })))));      // nur wenn die schnelle Technik auf diesem PC nicht ging
  bind('home', 'ovn ovn_s', (v, t) => { show(neu, !v); text(neuT, t); });
  const caE = [['weich', 'ca_weich'], ['durch', 'ca_durch']].map(([v, t]) => h('button', { type: 'button', class: 'opt slim', role: 'radio', onclick: () => send('click_art', { v }, { 'home.ca': v }) }, h('b', {}, T(t))));
  const caw = h('div', { class: 'opl' }, h('span', { class: 'ol' }, T('ca_wie'), UI.inf(T('ca_wie'), T('ca_info'))), h('div', { class: 'chips', role: 'radiogroup' }, caE));
  bind('home', 'click ca', (c, a) => { show(caw, !!c); caE.forEach((e, i) => attr(e, 'aria-checked', (a === 'durch') === !!i)); });
  const pOv = panel(T('ui_overlay'), ov, sw(T('ui_click'), T('ui_click_s'), 'home', 'click', 'click'), caw, neu, h('div', { class: 'row wrap' }, btn(T('ovl_look'), 'ovl', () => UI.spring('view', 'look'), 'main'), btn(T('ov_settings'), 'ov', () => UI.go('ov'))));

  // Ton
  const out = h('output'), rg = h('input', { type: 'range', min: 0, max: 100, step: 1, 'aria-label': T('ui_vol') });
  const vIc = icon('snd'), vol = h('label', { class: 'vol' }, vIc, rg, out);
  const paint = (v) => { rg.style.setProperty('--p', v + '%'); text(out, v + ' %'); };
  let drag = false;
  rg.addEventListener('input', () => { drag = true; paint(rg.value); });
  rg.addEventListener('change', () => { drag = false; const v = +rg.value; send('vol', { v }, { 'home.vol': v }); });
  bind('home', 'vol', (v) => { if (!drag) { rg.value = v; paint(v); } });
  bind('home', 'sound', (s) => attr(vol, 'data-off', !s));
  const pSnd = panel(T('ui_sound'), sw(T('ui_sound_all'), null, 'home', 'sound', 'sound'), vol);

  // Ark-Replay im Spiel: was die App gerade sieht, mit direktem Weg zu Match und Zeit
  const aN = h('b'), aT = h('small'), arkZ = h('div', { class: 'alert ark' }, icon('aoo'), h('div', {}, aN, aT), btn(T('ui_ark_btn'), null, () => UI.go('aoo')));
  bind('home', 'ark', (x) => { show(arkZ, !!x); if (!x) return; arkZ.classList.toggle('good', x[0] === 'ok'); show(aN, !!x[1]); text(aN, x[1]); text(aT, x[2]); });

  body.append(non, arkZ, pMode, h('div', { class: 'cols gleich' }, pAcc, h('div', { class: 'bund' }, pOv, pSnd)));
});
