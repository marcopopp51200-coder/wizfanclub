/* KvK-Kalender in kurz: Kristalle pro Tag und Termine rechnet der KvK-Rechner der Website, die App zeigt die Kurzfassung.
   Eingaben hier (Kristalle jetzt, ausgegeben, Barbaren heute, Start, Pass 4) gehen an die Website zurück und stehen sofort da. */
'use strict';
const KVK = (() => {
  const DAY = 864e5, K = () => UI.get('sync', 'kvk') || { none: 1 };
  const tag = (k, ms) => Math.floor(((ms || Date.now()) - k.start) / DAY) + 1;          // KvK-Tag (Tag 1 beginnt um 0 Uhr UTC)
  /* 12,5m · 350k · 1.250.000 → Zahl; Unsinn → NaN */
  const zahl = (s) => {
    s = String(s == null ? '' : s).trim().toLowerCase().replace(/\s/g, ''); if (!s) return 0;
    const m = /^([\d.,]+)(k|m|mio|b|mrd)?$/.exec(s); if (!m) return NaN;
    if (!m[2]) return +m[1].replace(/[.,]/g, '');
    const n = m[1].replace(',', '.'); if ((n.match(/\./g) || []).length > 1) return NaN;
    return Math.round(parseFloat(n) * { k: 1e3, m: 1e6, mio: 1e6, b: 1e9, mrd: 1e9 }[m[2]]);
  };
  const FARBE = { pass: 'var(--kv-pass)', altar: 'var(--kv-altar)', ruin: 'var(--kv-ruin)', kk: 'var(--kv-kk)', other: 'var(--dim)' };
  const name = (e) => (e[1] === 'pass' ? UI.T('kvk_pass', { n: e[2] }) : e[1] === 'altar' ? UI.T('kvk_altar') : e[1] === 'ruin' ? UI.T('kvk_ruin') : e[1] === 'kk' ? UI.T('kvk_kk', { d: UI.T('kvk_kk_' + 'enh'[e[2]]) }) : String(e[2] || ''));
  const kurz = (e) => (e[1] === 'pass' ? 'P' + e[2] : e[1] === 'altar' ? 'A' : e[1] === 'ruin' ? 'R' : e[1] === 'kk' ? 'K' : '•');
  /* alle Termine: [ms, Art, Zusatz, ganzer Tag] – Kau Karuak hat nur einen Tag, keine Uhrzeit */
  const termine = (k) => (k.none ? [] : [...(k.ev || []).map((e) => [e[0], e[1], e[2], 0]), ...(k.kk || []).map((d, i) => (d >= 1 && d <= k.D ? [k.start + (d - 1) * DAY, 'kk', i, 1] : null)).filter(Boolean)].sort((a, b) => a[0] - b[0]));
  /* nächster Pass und nächster Altar für Kalender-Seite und Listen */
  const bald = () => { const k = K(), now = Date.now(), da = new Set(), out = []; if (k.none || now > k.start + k.D * DAY) return out;
    for (const e of termine(k)) { if ((e[1] !== 'pass' && e[1] !== 'altar') || e[0] + 36e5 <= now || da.has(e[1])) continue; da.add(e[1]); out.push({ k: 'kvk', ico: 'kvkev', name: name(e), a: e[0], b: e[0] + 36e5, uhr: 1 }); }
    return out; };
  return { K, tag, zahl, name, kurz, termine, bald, FARBE, DAY };
})();

UI.page('kvk', (body, extra) => {
  const { T, h, text, attr, show, bind, panel, btn, fmt, send, get } = UI, { K, DAY } = KVK;
  const utcTag = (ms, o) => new Intl.DateTimeFormat(UI.lang() === 'en' ? 'en-GB' : 'de-DE', Object.assign({ timeZone: 'UTC' }, o || { day: '2-digit', month: '2-digit' })).format(ms);
  const stand = h('span', { class: 'note' });
  extra.append(stand, btn(T('pl_sync'), 'update', () => send('sync_now')));
  const setz = (v, neu) => send('kvk_edit', { v }, neu ? { 'sync.kvk': neu } : undefined);
  const kopie = () => JSON.parse(JSON.stringify(K()));

  /* ---- oben: welcher Tag, was kommt heute ---- */
  const tB = h('b'), tS = h('span'), kop = h('div', { class: 'big' }, tB, tS);
  const kpi = (lab) => { const b = h('b'), s = h('small'), e = h('div', { class: 'kpi' }, h('span', {}, lab), b, s); e.b = b; e.s = s; return e; };
  const kH = kpi(T('kvk_heute')), kB = kpi(T('kvk_bisher')), kR = kpi(T('kvk_rest')), kpis = h('div', { class: 'kvk3' }, kH, kB, kR);
  const leer = h('p', { class: 'note' }), pTop = panel(null, kop, kpis, leer);

  /* ---- schnell eintragen ---- */
  const feld = (key, lab) => {
    const i = h('input', { class: 'in zahl', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': lab });
    const fest = () => { const n = KVK.zahl(i.value); if (!Number.isFinite(n)) { UI.toast(T('kvk_zahl'), true); i.value = fmt.num(K().adj[key] || 0); return; }
      if (n === (K().adj[key] || 0)) { i.value = n ? fmt.num(n) : ''; return; }
      const k = kopie(); k.adj[key] = n; k.offen = (k.offen || 0) + 1; setz({ [key]: n }, k); UI.toast(T('kvk_gesp')); };
    i.addEventListener('change', fest); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
    i.addEventListener('focus', () => { i.select(); });
    i.zeig = (v) => { if (document.activeElement !== i) i.value = v ? fmt.num(v) : ''; };
    return h('label', {}, h('span', {}, lab), i);
  };
  const fC = feld('cur', T('kvk_cur')), fS = feld('spent', T('kvk_spent'));
  const dd = (lab) => { const d = h('dd'), e = h('div', {}, h('dt', {}, lab), d); e.d = d; return e; };
  const sI = dd(T('kvk_ist')), sP = dd(''), sD = dd(T('kvk_diff')), st = h('dl', { class: 'stat' }, sI, sP, sD);
  const bI = h('input', { class: 'in zahl', type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': T('kvk_barb') }), bZ = h('span', { class: 'note' }), bOk = btn(T('kvk_barb_ok'), 'ok', () => barb(null, true));
  const bBox = h('div', { class: 'kvkb' }, h('label', {}, h('span', {}, T('kvk_barb')), bI), bOk, bZ);
  let bZiel = 0, bTag = 0;
  function barb(n, voll) {
    if (!bTag) return; const k = kopie(), alt = (k.barb.log[bTag] || [])[0] || 0;
    if (voll) n = Math.max(alt, bZiel); else { n = KVK.zahl(bI.value); if (!Number.isFinite(n)) { UI.toast(T('kvk_zahl'), true); return; } }
    if (n === alt && !voll) return;
    k.barb.log[bTag] = [n, bZiel]; k.offen = (k.offen || 0) + 1; setz({ barb: [bTag, n, bZiel] }, k); UI.toast(T('kvk_gesp'));
  }
  bI.addEventListener('change', () => barb()); bI.addEventListener('keydown', (e) => { if (e.key === 'Enter') bI.blur(); });
  const pEin = panel(T('kvk_ein'), h('div', { class: 'form' }, h('div', { class: 'two' }, fC, fS)), st, bBox);
  pEin.querySelector('h2').append(UI.inf(T('kvk_ein'), T('kvk_ein_info')));

  /* ---- nächste Termine + 14 Tage ---- */
  const list = h('div', { class: 'list' }), keine = h('p', { class: 'note' }, T('kvk_keine')), pNext = panel(T('kvk_next'), list, keine);
  const wo = h('div', { class: 'kvkw' }), pWo = panel(T('kvk_woche'), wo);

  /* ---- Start und Pass 4 ---- */
  const sIn = h('input', { class: 'in', type: 'date', 'aria-label': T('kvk_start'), onchange: () => { if (!sIn.value || sIn.value === K().sd) return; const k = kopie(); k.sd = sIn.value; k.offen = (k.offen || 0) + 1; setz({ start: sIn.value }, k); UI.toast(T('kvk_gesp')); } });
  const pIn = h('input', { class: 'in', type: 'datetime-local', 'aria-label': T('kvk_p4'), onchange: () => { if (!pIn.value || pIn.value.slice(0, 16) === (K().p4 || '')) return; const k = kopie(); k.p4 = pIn.value.slice(0, 16); k.offen = (k.offen || 0) + 1; setz({ p4: k.p4 }, k); UI.toast(T('kvk_gesp')); } });
  const pAuto = btn(T('kvk_p4_auto'), 'prev', () => { const k = kopie(); k.p4 = ''; setz({ p4: '' }, k); });
  const zeile = (l, ...c) => h('div', { class: 'opl' }, h('span', { class: 'ol' }, l), ...c);
  const zP = zeile(T('kvk_p4'), h('div', { class: 'row' }, pIn, pAuto)); zP.querySelector('.ol').append(UI.inf(T('kvk_p4'), T('kvk_p4_info')));
  const nOff = h('p', { class: 'note' }), nWa = h('p', { class: 'note' }, T('kvk_warte'));
  const pSt = panel(T('kvk_termine'), zeile(T('kvk_start'), sIn), zP, nOff, nWa, h('div', { class: 'row', style: 'margin-top:12px' }, btn(T('kvk_web'), 'globe', () => send('site'))));

  body.append(pTop, pEin, pNext, pWo, pSt);

  function draw() {
    const k = K(), now = Date.now(), da = !k.none && !!k.start, D = k.D || 60;
    text(stand, k.t ? T('kvk_stand', { t: fmt.stamp(k.t) }) : '');
    show(kpis, da); show(pEin, da); show(pNext, da); show(pWo, da); show(leer, !da); show(zP, da);
    text(leer, k.ok === false ? T('kvk_login') : T('kvk_leer'));
    if (document.activeElement !== sIn) sIn.value = k.sd || '';
    show(nOff, (k.offen || 0) > 0); text(nOff, T('kvk_offen', { n: k.offen || 0 })); show(nWa, !!k.warte);
    if (!da) { text(tB, T('kvk_tab')); text(tS, ''); return; }
    const d = KVK.tag(k, now), vor = d < 1, aus = d > D, heute = Math.max(1, Math.min(D, d));
    text(tB, vor ? T('kvk_vor', { t: fmt.left(k.start - now) }) : aus ? T('kvk_aus') : T('kvk_tag', { d, n: D }));
    text(tS, T('kvk_seit', { a: utcTag(k.start, { day: 'numeric', month: 'short' }), b: utcTag(k.start + D * DAY - 1, { day: 'numeric', month: 'short' }) }));
    const pv = k.pv || [], ex = k.ex || [], sum = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += (pv[i] || 0) + (ex[i] || 0); return s; };
    text(kH.b, vor || aus ? '–' : '+' + fmt.short((pv[heute - 1] || 0) + (ex[heute - 1] || 0)));
    text(kH.s, vor || aus ? '' : fmt.short(pv[heute - 1] || 0) + ' ' + T('kvk_passiv') + (ex[heute - 1] ? ' · ' + fmt.short(ex[heute - 1]) + ' ' + T('kvk_extra') : ''));
    text(kB.b, '+' + fmt.short(sum(0, vor ? 0 : aus ? D : d - 1))); text(kB.s, T('kvk_bisher_s'));
    text(kR.b, '+' + fmt.short(sum(vor ? 0 : aus ? D : d - 1, D))); text(kR.s, '');
    /* Ist-Abgleich: gleiche Rechnung wie auf der Website (Stand vom letzten vollen Tag) */
    fC.querySelector('input').zeig(k.adj.cur); fS.querySelector('input').zeig(k.adj.spent);
    const ist = (k.adj.cur || 0) + (k.adj.spent || 0), aTag = vor ? 0 : Math.max(1, Math.min(D, d - 1)), plan = aTag ? (k.plan || [])[aTag - 1] : null;
    show(st, ist > 0); text(sI.d, fmt.num(ist));
    show(sP, plan != null); show(sD, plan != null && ist > 0);
    if (plan != null) { text(sP.firstChild, T('kvk_plan', { d: aTag })); text(sP.d, fmt.num(plan)); const df = ist - plan; attr(sD, 'data-tone', df >= 0 ? 'good' : 'bad'); text(sD.d, !df ? T('kvk_genau') : T(df > 0 ? 'kvk_mehr' : 'kvk_weniger', { n: fmt.num(Math.abs(df)) })); }
    /* Barbaren heute */
    const b = k.barb || {}; bTag = vor || aus ? 0 : d;
    const zuT = Math.max(1, (b.to || 0) - d);
    bZiel = bTag && d <= (b.days || D) && ((b.per || 0) > 0 || (b.x || 0) > 0) ? Math.ceil((b.per || 0) + (b.x || 0) / zuT) : 0;
    const log = (b.log || {})[bTag] || [], ges = Math.max(0, Math.round(+log[0] || 0));
    show(bBox, !!bTag); if (document.activeElement !== bI) bI.value = ges ? fmt.num(ges) : '';
    show(bOk, bZiel > 0 && ges < bZiel);
    text(bZ, !bZiel ? T('kvk_barb_kein') : T('kvk_barb_ziel', { n: fmt.num(bZiel) }) + (b.pass ? ' ' + T('kvk_barb_fuer', { n: b.pass }) : '') + ' · ' + (ges >= bZiel ? T('kvk_barb_ok') : T('kvk_barb_rest', { n: fmt.num(bZiel - ges) })));
    attr(bZ, 'data-tone', bZiel && ges >= bZiel ? 'good' : '');
    /* Termine */
    const E = KVK.termine(k), heuteMs = k.start + (heute - 1) * DAY;
    let nR = 0; const L = E.filter((e) => (e[3] ? e[0] + DAY : e[0] + 36e5) > now && (e[1] !== 'ruin' || ++nR <= 2)).slice(0, 8);   // Ruinen kommen alle paar Tage: nur die nächsten zwei
    list.replaceChildren(...L.map((e) => { const c = h('span', { class: 'kvi' }, KVK.kurz(e)); c.style.setProperty('--c', KVK.FARBE[e[1]] || KVK.FARBE.other);
      return h('div', { class: 'li' }, c, h('div', {}, h('b', {}, KVK.name(e)), h('small', {}, e[3] ? utcTag(e[0], { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + T('kvk_tag', { d: KVK.tag(k, e[0]), n: D }) : fmt.dayz(e[0]) + ', ' + fmt.uhr(e[0]))),
        h('div', { class: 'r' }, e[0] <= now ? T('cal_runs') : T('u_in_z', { t: fmt.left(e[0] - now) }))); }));
    show(keine, !L.length);
    const Z = [];
    for (let i = 0; i < 14; i++) { const t = heute + i; if (t > D) break; const a = k.start + (t - 1) * DAY, ev = E.filter((e) => e[0] >= a && e[0] < a + DAY), arten = [];
      ev.forEach((e) => { const q = arten.find((x) => x.e[1] === e[1] && x.e[2] === e[2]); if (q) q.n++; else arten.push({ e, n: 1 }); });
      Z.push(h('div', { class: 'kvd', 'data-heute': String(i === 0 && !vor) }, h('b', {}, utcTag(a, { weekday: 'short' }) + ' ' + utcTag(a)), h('small', {}, T('kvk_tagn', { d: t })),
        h('div', { class: 'chips2' }, arten.map((x) => { const c = h('i', { title: KVK.name(x.e) + (x.e[3] ? '' : ' · ' + ev.filter((e) => e[1] === x.e[1] && e[2] === x.e[2]).map((e) => fmt.clock(e[0])).join(', ')) }, (x.n > 1 ? x.n + '× ' : '') + KVK.name(x.e).replace(/ (öffnet|opens)$/, '')); c.style.setProperty('--c', KVK.FARBE[x.e[1]] || KVK.FARBE.other); return c; })),
        h('span', { class: 'p' }, '+' + fmt.short(pv[t - 1] || 0)), ex[t - 1] ? h('span', { class: 'x', title: T('kvk_extra') }, '+' + fmt.short(ex[t - 1]) + ' ' + T('kvk_extra')) : null)); }
    wo.replaceChildren(...Z); show(pWo, Z.length > 0 && da);
    if (document.activeElement !== pIn) pIn.value = k.p4 || (k.p4ts ? new Date(k.p4ts).toISOString().slice(0, 16) : '');
    show(pAuto, !!k.p4);
  }
  bind('sync', 'kvk utc', draw);
  send('kvk_sync');
  setInterval(() => { if (body.hidden) return; draw(); }, 30000);
  setInterval(() => { if (!body.hidden) send('kvk_sync'); }, 90000);
});
