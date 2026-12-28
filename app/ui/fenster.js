/* Wiz fan Club App – Grundgerüst der neuen Oberfläche.
   Der Kern (Python) schickt fertige Zahlen, und nur die, die sich geändert haben. Hier wird nichts gerechnet:
   jede Seite wird EINMAL gebaut und bleibt stehen, danach tauscht UI.bind() nur einzelne Texte und Schalter. */
'use strict';
const UI = (() => {
  const S = {};                       // letzter Stand vom Kern: S.home.mode, S.side.user …
  const subs = [];                    // wer will Bescheid wissen: {sl, keys, fn}
  const hold = new Map();             // gerade geklickt, noch nicht bestätigt -> sofort anzeigen
  const pages = {};                   // Seiten, die es hier schon gibt: UI.page('home', bauen)
  const built = {};
  let init = null, cur = '', seq = 0, key = '', main, navBtn = {};
  const perf = { sw: [], lag: [], cmd: [] };

  /* ---------- kleine Helfer ---------- */
  const T = (k, v) => { let s = (init && init.txt[k]) || k; if (v) for (const n in v) s = s.replaceAll('{' + n + '}', v[n]); return s; };
  function h(tag, p, ...kids) {
    const e = document.createElement(tag);
    for (const k in p || {}) {
      const v = p[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v;
      else if (k in e && !k.startsWith('aria') && k !== 'list') e[k] = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat().filter((x) => x != null && x !== false));
    return e;
  }
  const icon = (name, cls) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name] || '';                          // feste Symbole aus symbole.js, nie Text von außen
    return s;
  };
  const text = (e, s) => { s = s == null ? '' : String(s); if (e.textContent !== s) e.textContent = s; };
  const attr = (e, k, v) => { v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
  const show = (e, on) => { if (e.hidden === !!on) e.hidden = !on; };

  /* Zahlen und Tage in der Sprache der App. Spieltage wechseln um 00:00 UTC, darum rechnen Tage hier immer in UTC. */
  const loc = () => (init && init.lang === 'en' ? 'en-GB' : 'de-DE');
  const DAY = 864e5, fx = {};
  const nf = (o) => { const k = loc() + JSON.stringify(o); return fx[k] || (fx[k] = new Intl.NumberFormat(loc(), o)); };
  const fmt = {
    num: (n, d) => nf({ maximumFractionDigits: d || 0 }).format(n || 0),
    short: (n) => nf({ notation: 'compact', maximumFractionDigits: 1 }).format(n || 0),
    ms: (iso) => Date.parse(iso + 'T00:00:00Z'), iso: (ms) => new Date(ms).toISOString().slice(0, 10), DAY,
    today: () => new Date().toISOString().slice(0, 10),
    day: (iso, o) => new Intl.DateTimeFormat(loc(), Object.assign({ timeZone: 'UTC' }, o || { weekday: 'short', day: 'numeric', month: 'short' })).format(fmt.ms(iso)),
    /* Uhrzeiten: eigene Zeit oder UTC (Schalter „Uhrzeiten“). uhr() nennt beide, damit nie unklar ist, welche gemeint ist. */
    utc: () => !!get('sync', 'utc'), hm: (ms, utc) => new Intl.DateTimeFormat(loc(), Object.assign({ hour: '2-digit', minute: '2-digit' }, utc ? { timeZone: 'UTC' } : {})).format(ms),
    clock: (ms) => (fmt.utc() ? fmt.hm(ms, true) + ' UTC' : fmt.hm(ms)),
    uhr: (ms) => { const u = fmt.hm(ms, true), o = fmt.hm(ms); return u === o ? T('cal_clock', { t: o }) : fmt.utc() ? T('zeit_beide', { u, o }) : T('cal_clock', { t: o }) + ' · ' + u + ' UTC'; },
    dayz: (ms, o) => new Intl.DateTimeFormat(loc(), Object.assign({}, fmt.utc() ? { timeZone: 'UTC' } : {}, o || { weekday: 'long', day: 'numeric', month: 'long' })).format(ms),
    isoz: (ms) => { if (fmt.utc()) return fmt.iso(ms); const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
    ts: (iso, z) => { const [y, m, d] = iso.split('-').map(Number), [H, M] = z.split(':').map(Number); return fmt.utc() ? Date.UTC(y, m - 1, d, H, M) : new Date(y, m - 1, d, H, M).getTime(); },
    stamp: (ms) => new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(ms),
    left: (ms) => { const m = Math.max(0, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h_ = Math.floor(m / 60) % 24; return d ? T('u_dh', { d, h: h_ }) : h_ ? T('u_hm', { h: h_, m: m % 60 }) : T('u_m', { m }); },
    in: (n) => T(n <= 0 ? 'u_now' : n === 1 ? 'u_tomorrow' : 'u_in', { n }),
  };
  /* Bilder der Items liegen in der App selbst (icons/…), fehlt eines, bleibt das Feld einfach leer */
  const pic = (src) => { if (!/^\/icons\/[\w ()./%-]+\.(webp|png)$/.test(src || '')) return null; const e = h('img', { src: (window.WFC_IMG || {})[src] || src, alt: '', draggable: false }); e.addEventListener('error', () => e.remove()); return e; };

  /* ---------- Zustand ---------- */
  const get = (sl, k) => { const x = hold.get(sl + '.' + k); return x ? x.v : (S[sl] || {})[k]; };
  function bind(sl, keys, fn) {
    const s = { sl, keys: keys.split(' '), fn };
    subs.push(s);
    if (S[sl]) fn(...s.keys.map((k) => get(sl, k)));
    return s;
  }
  function run(changed) {
    for (const s of subs) if (s.keys.some((k) => changed.has(s.sl + '.' + k))) {
      try { s.fn(...s.keys.map((k) => get(s.sl, k))); } catch (e) { report(e); }
    }
  }
  function apply(m) {
    const ch = new Set();
    for (const sl in m.d) {
      S[sl] = m.t === 's' ? m.d[sl] : Object.assign(S[sl] || {}, m.d[sl]);
      for (const k in m.d[sl]) if (!hold.has(sl + '.' + k)) ch.add(sl + '.' + k);
    }
    if (m.t === 's') { hold.clear(); for (const s of subs) for (const k of s.keys) ch.add(s.sl + '.' + k); }
    seq = m.n;
    for (const [k, x] of hold) if (x.n && x.n <= seq) { hold.delete(k); ch.add(k); }      // Kern hat bestätigt
    run(ch);
  }

  /* ---------- Leitung zum Kern (nur 127.0.0.1, Schlüssel je Start) ---------- */
  const net = {
    async post(path, body) {
      const r = await fetch(path, { method: 'POST', headers: { 'X-Key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok || d.error) throw new Error(d.error || r.status);
      return d;
    },
    async init() { const r = await fetch('/api/init', { headers: { 'X-Key': key } }); if (!r.ok) throw new Error('init ' + r.status); return r.json(); },
    async events(on) {
      const r = await fetch('/api/events', { headers: { 'X-Key': key } });
      if (!r.ok) throw new Error('events ' + r.status);
      const rd = r.body.getReader(), dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await rd.read();
        if (done) return;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); if (l) on(JSON.parse(l)); }
      }
    },
  };
  /* Befehl an den Kern. opt = {'home.mode': 'off'} -> wird sofort so angezeigt, der Kern bestätigt danach. */
  async function send(c, a, opt) {
    const ks = Object.keys(opt || {}), mine = {};
    for (const k of ks) hold.set(k, mine[k] = { v: opt[k], n: 0 });
    if (ks.length) run(new Set(ks));
    const t0 = performance.now();
    try {
      const d = await net.post('/api/cmd', { c, a: a || {} });
      perf.cmd.push([c, performance.now() - t0]);
      const ch = new Set();
      for (const k of ks) if (hold.get(k) === mine[k]) { if (d.n <= seq) { hold.delete(k); ch.add(k); } else mine[k].n = d.n; }
      run(ch);
      return d.r;
    } catch (e) {
      const ch = new Set();
      for (const k of ks) if (hold.get(k) === mine[k]) { hold.delete(k); ch.add(k); }
      run(ch);
      toast(T('ui_retry'), true);
      return undefined;
    }
  }

  /* ---------- Bausteine ---------- */
  const panel = (title, ...kids) => h('section', { class: 'panel' }, title && h('h2', {}, title), ...kids);
  const btn = (label, ic, fn, cls) => h('button', { class: 'btn' + (cls ? ' ' + cls : ''), type: 'button', onclick: fn }, ic && icon(ic), h('span', {}, label));
  /* Schalter: UI.sw('Ton an', null, 'home', 'sound', 'sound') */
  function sw(label, sub, sl, k, cmd, arg) {
    let tx = sub || '';                                          // Erklärung hinter einem „!“
    const s = h('span', { class: 'inf', role: 'button', title: T('ui_info'), hidden: !sub, onclick: (x) => { x.stopPropagation(); SEITEN.tipp(s, label, tx); } }, '!');
    const e = h('button', { class: 'sw', type: 'button', role: 'switch', onclick: () => { const v = !get(sl, k); send(cmd, arg ? arg(v) : { v }, { [sl + '.' + k]: v }); } }, h('i'), h('span', {}, h('b', {}, label)), s);
    bind(sl, k, (v) => attr(e, 'aria-checked', !!v));
    e.sub = (t) => { tx = t || ''; show(s, !!t); };
    return e;
  }
  /* Kleine Erklärung neben einer Überschrift: „!“ zum Anklicken */
  const inf = (t, x) => { const b = h('button', { class: 'inf', type: 'button', 'aria-label': T('ui_info'), onclick: (e) => { e.stopPropagation(); SEITEN.tipp(b, t, x); } }, '!'); return b; };
  /* Teile, die eine vom Kern beschriebene Seite an einer bestimmten Stelle einbaut: UI.teil('name', bauen), geholt mit UI.teil('name') – jedes wird nur einmal gebaut */
  const teile = {}, fertig = {};
  function teil(n, bauen) {
    if (bauen) { teile[n] = bauen; return null; }
    if (!fertig[n]) { fertig[n] = h('div', { class: 'teil' }); if (teile[n]) teile[n](fertig[n]); }
    return fertig[n];
  }
  /* Auswahlfeld aus [Wert, Name, Gruppe, Art] – die Liste wird nur neu gebaut, wenn sie sich ändert */
  function pick(label, fn) {
    const face = h('button', {}, document.createElement('selectedcontent'));
    const s = h('select', { 'aria-label': label, onchange: () => fn(s.value) }, face);
    let last = '';
    s.fill = (items, val, none) => {
      const sig = JSON.stringify([items, none]);
      if (sig !== last) {
        last = sig;
        s.replaceChildren(face);
        if (none) s.append(h('option', { value: '', disabled: true, hidden: true }, none));
        let g = null, name = '';
        for (const [v, t, grp] of items) {
          if (grp && grp !== name) { name = grp; g = h('optgroup', { label: grp }); s.append(g); }
          (grp ? g : s).append(h('option', { value: v }, t));
        }
      }
      s.value = val;
    };
    return s;
  }
  const reich = (e, t) => { if (typeof SEITEN !== 'undefined') SEITEN.rich(e, t || ''); else e.textContent = t || ''; };      // Emojis im Text werden zu Symbolen
  function toast(t, bad) {
    const e = h('div', { class: 'toast' + (bad ? ' bad' : '') });
    reich(e, t);
    toasts.append(e);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => e.remove(), bad ? 7000 : 4500);
  }
  const toasts = h('div', { class: 'toasts', role: 'status' });
  const lost = h('div', { class: 'lost', role: 'alert', hidden: true });

  /* ---------- Seiten ---------- */
  const page = (k, build) => { pages[k] = build; };
  function build(k) {
    if (built[k]) return built[k];
    const n = init.nav.find((x) => x.k === k);
    const extra = h('div', { class: 'row' });
    const e = h('div', { class: 'page', hidden: true }, h('header', { class: 'head' }, h('div', {}, h('h1', {}, T(n.lab)), h('p', {}, T(n.sub))), extra));
    main.append(e);
    built[k] = e;
    if (pages[k]) pages[k](e, extra);
    e.bau = SEITEN.mount(e);                                    // Platz für Teile, die der Kern beschreibt (ganze Seite oder Anhang)
    return e;
  }
  /* Kern schickt eine beschriebene Seite (pg = {k: Seite, g: Nummer, t: Inhalt}) */
  let pend = '', pendT = 0;
  const seite = (k, g, t) => {
    if (!k || !init.nav.some((n) => n.k === k)) return;
    const e = build(k);
    SEITEN.zeig(e.bau, g, t);
    if (k === 'home') attr(e, 'data-nur-bau', !!t);             // Einrichtung beim ersten Start ersetzt die Startseite
    e.voll = true;
    if (pend === k) { clearTimeout(pendT); pend = ''; if (cur !== k) zeigen(k); } else if (!pend && cur && cur !== k) zeigen(k);
  };
  function go(k) {
    if (!init.nav.some((n) => n.k === k)) return;
    const e = build(k);
    SEITEN.tippZu();
    pend = k; clearTimeout(pendT);
    if (cur !== k && document.activeElement && document.activeElement.matches('main input')) document.activeElement.blur();      // Eingabe vor dem Wechsel sichern
    send('page', { p: k }).then(() => setTimeout(() => { if (pend === k) { clearTimeout(pendT); pend = ''; if (cur !== k) zeigen(k); } }, 120));      // Kern war schon auf der Seite -> es kommt nichts Neues
    if (pages[k] || e.voll) zeigen(k);
    else pendT = setTimeout(() => { if (pend === k) zeigen(k); }, 350);      // erster Besuch: erst zeigen, wenn der Inhalt da ist (wenige ms)
  }
  let t0 = 0;
  document.addEventListener('pointerdown', () => { t0 = performance.now(); }, true);
  function zeigen(k) {
    const st = performance.now() - t0 < 1500 ? t0 : performance.now(), e = build(k), old = cur && built[cur];
    if (old && old !== e) { old.hidden = true; SEITEN.tippZu(); }
    e.hidden = false;
    if (old !== e) e.scrollTop = 0;                               // jede Seite fängt oben an
    if (navBtn[cur]) navBtn[cur].removeAttribute('aria-current');
    cur = k;
    if (navBtn[k]) { navBtn[k].setAttribute('aria-current', 'page'); const g = navBtn[k].closest('.sub'); if (g && g.hidden && document.documentElement.dataset.skin !== 'banner') g.previousElementSibling.click(); }
    try { sessionStorage.setItem('page', k); } catch (x) { /* egal */ }
    painted(() => perf.sw.push([k, performance.now() - st]));
  }
  const painted = (fn) => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = fn; c.port2.postMessage(0); });

  /* ---------- linke Leiste ---------- */
  function sidebar() {
    const upT = h('b'), upO = h('small'), upBar = h('i'), up = h('button', { class: 'upd', type: 'button', onclick: () => send('update') }, icon('update'), h('span', {}, upT, upO), upBar);
    const tone = { check: 'gold', load: 'gold', new: 'new', start: 'good', ok: 'good', err: 'bad' };
    bind('upd', 'st text pct err old', (st, t, pct, err, old) => { text(upT, t); text(upO, old || ''); show(upO, !!old); attr(up, 'data-tone', tone[st] || ''); up.title = err || (old ? t : ''); upBar.style.transform = 'scaleX(' + (st === 'load' ? pct / 100 : 0) + ')'; });

    const nav = h('nav', { class: 'nav', 'aria-label': T('ui_menu') });
    navBtn = {};
    let subs2 = [];                                            // Aufbau „Banner“: Gruppen klappen als Menü auf und gehen beim Klick daneben zu
    const auf = {};                                            // welche Gruppe ist offen?
    const closeSubs = (but) => { if (document.documentElement.dataset.skin === 'banner') for (const [hd, bx, g] of subs2) if (bx !== but) { bx.hidden = true; auf[g] = false; attr(hd, 'aria-expanded', false); } };
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.grp')) closeSubs(); });
    const fav = () => get('app', 'fav') || [];
    const heften = (k) => { const L = fav(), n = L.includes(k) ? L.filter((x) => x !== k) : [...L, k]; send('fav', { v: n }, { 'app.fav': n }); };
    const item = (n) => {
      if (navBtn[n.k]) return navBtn[n.k];
      const pin = h('i', { class: 'pin', role: 'button', onclick: (x) => { x.stopPropagation(); heften(n.k); } }, icon('pin'));
      const b = h('button', { type: 'button', onclick: () => { go(n.k); closeSubs(); }, oncontextmenu: (x) => { x.preventDefault(); heften(n.k); }, title: T(n.lab) }, icon(n.k), h('span', {}, T(n.lab)), pin);
      b.pin = pin; navBtn[n.k] = b;
      return b;
    };
    const kann = init.nav.filter((n) => !n.hide), ver = init.ver;
    function navBauen(F) {                                     // Favoriten stehen oben und dafür nicht mehr an ihrem alten Platz
      const oben = F.map((k) => kann.find((n) => n.k === k)).filter(Boolean), ist = new Set(oben.map((n) => n.k)), out = [];
      subs2 = [];
      if (oben.length) out.push(h('div', { class: 'favs' }, h('small', {}, T('nav_fav')), oben.map(item)));
      for (const n of kann) {
        if (n.grp) continue;
        if (!ist.has(n.k)) out.push(item(n));
        for (const g of init.grp) if (g.after === n.k) {
          const L = kann.filter((x) => x.grp === g.k && !ist.has(x.k)); if (!L.length) continue;
          const box = h('div', { class: 'sub', hidden: !auf[g.k] }, L.map(item));
          const hd = h('button', { type: 'button', 'aria-expanded': String(!!auf[g.k]), onclick: () => { closeSubs(box); box.hidden = !box.hidden; auf[g.k] = !box.hidden; attr(hd, 'aria-expanded', !box.hidden); } }, icon(g.k), h('span', {}, T(g.lab)), icon('chevron', 'chev'));
          hd.title = T(g.lab);
          out.push(h('div', { class: 'grp' }, hd, box));
          subs2.push([hd, box, g.k]);
        }
      }
      nav.replaceChildren(...out);
      for (const k in navBtn) { const an = ist.has(k); attr(navBtn[k].pin, 'data-an', an); navBtn[k].pin.title = T(an ? 'nav_unpin' : 'nav_pin'); }
    }
    bind('app', 'fav', (F) => navBauen(F || []));
    if (!nav.childNodes.length) navBauen([]);
    bind('app', 'lead', (v) => { if (navBtn.lead) show(navBtn.lead, v); });
    const dot = h('span', { class: 'dot' }), nm = h('span'), id = h('small'), pi = h('div', { class: 'pi' }), st = h('div', { class: 'st' });
    bind('side', 'conn user gid', (c, u, g) => { attr(dot, 'data-on', !!c); text(nm, c ? u : T('ui_notconn_t')); text(id, c && g ? T('ui_id', { n: g }) : ''); });
    bind('side', 'pilot', (p) => { text(pi, p ? T('pilot_piloting') + ': ' + p : ''); show(pi, !!p); });
    bind('side', 'status alarm', (s, a) => { if (st._r !== s) { st._r = s; reich(st, s); } attr(st, 'data-alarm', !!a); st.title = s || ''; });
    return h('aside', { class: 'side' },
      h('div', { class: 'brand' }, h('div', { class: 'logo' }, 'W'), h('div', {}, h('b', {}, 'Wiz fan Club'), h('small', {}, 'Battle App v' + ver))),
      up, search(), nav,
      h('div', { class: 'me' }, h('button', { class: 'who', type: 'button', onclick: () => go('acc') }, dot, nm, id), pi, st));
  }

  /* Suche: Liste einmal vom Kern holen, danach sucht das Fenster selbst (sofort) */
  function search() {
    let idx = null, sel = 0, hits = [];
    const box = h('div', { class: 'hits', role: 'listbox', hidden: true });
    const inp = h('input', { type: 'text', placeholder: T('ui_search'), 'aria-label': T('ui_search') });
    inp.spellcheck = false;
    const close = () => { box.hidden = true; };
    const open = (x) => { if (!x) return; close(); inp.value = ''; inp.blur(); pend = ''; send('search_go', { i: x[4] }); };
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      if (q.length < 2 || !idx) return close();
      hits = idx.filter((x) => x[0].toLowerCase().includes(q) || x[1].toLowerCase().includes(q)).slice(0, 14);
      sel = Math.min(sel, Math.max(0, hits.length - 1));
      box.replaceChildren(...(hits.length ? hits.map((x, i) => h('button', { type: 'button', role: 'option', 'aria-selected': String(i === sel), onmousedown: (e) => { e.preventDefault(); open(x); } }, x[0], h('small', {}, x[1]))) : [h('p', {}, T('search_none'))]));
      box.hidden = false;
    };
    const load = async () => { const r = await send('search_index'); if (r) { idx = r.map((x, i) => [...x, i]); draw(); } };
    inp.addEventListener('focus', load);
    inp.addEventListener('blur', close);
    inp.addEventListener('input', () => { sel = 0; draw(); });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length); draw(); }
      else if (e.key === 'Enter') open(hits[sel]);
      else if (e.key === 'Escape') { inp.value = ''; close(); inp.blur(); }
    });
    document.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); inp.focus(); inp.select(); } });
    return h('div', { class: 'find' }, icon('search'), inp, box);
  }

  /* eigenes Fensterchen (z. B. Erinnerung bearbeiten): dialog(Titel, Inhalt, Speichern) */
  function dialog(title, content, save, label) {
    const d = h('dialog', {}, h('h2', {}, title), content, h('div', { class: 'row' }, btn(T('ui_cancel'), null, () => d.close()), btn(label || T('ui_save'), null, () => { if (save() !== false) d.close(); }, 'main')));
    d.addEventListener('close', () => d.remove());
    d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); d.querySelector('.btn.main').click(); } });
    document.body.append(d); d.showModal();
    return d;
  }

  /* Rückfragen vom Kern (z. B. „Mit dieser Website verbinden?“) */
  function dialogs() {
    const p = h('p'), inp = h('input', { class: 'in', type: 'text', hidden: true }), row = h('div', { class: 'row' }), d = h('dialog', {}, p, inp, row);
    let id = 0;
    const ans = (ok) => { const i = id; id = 0; d.close(); send('answer', inp.hidden ? { id: i, ok } : { id: i, ok, v: inp.value }); };
    d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); ans(true); } });
    document.body.append(d);
    d.addEventListener('cancel', (e) => { e.preventDefault(); ans(false); });
    bind('app', 'dialog', (x) => {
      if (!x) { id = 0; if (d.open) d.close(); return; }
      if (x.id === id) return;
      id = x.id;
      text(p, x.text);
      show(inp, x.inp != null); inp.value = x.inp || '';
      row.replaceChildren(...(x.inp != null ? [btn(T('ui_cancel'), null, () => ans(false)), btn(T('ui_ok'), null, () => ans(true), 'main')] : x.ask ? [btn(T('ui_no'), null, () => ans(false)), btn(T('ui_yes'), null, () => ans(true), 'main')] : [btn(T('ui_ok'), null, () => ans(true), 'main')]));
      if (!d.open) d.showModal();
    });
  }

  /* „Du nutzt eine alte Version“: kommt einmal je neuer Version, danach bleibt nur der goldene Knopf in der Leiste. Bei einem Fehler: Grund + Weg über den Browser. */
  function updDialog() {
    const t = h('h2'), p = h('p'), n = h('p', { class: 'note' }), web = btn(T('upd_web'), 'globe', () => { send('upd_web'); d.close(); });
    const d = h('dialog', {}, t, p, n, h('div', { class: 'row' }, web, btn(T('upd_later'), null, () => d.close()), btn(T('upd_now'), 'down', () => { d.close(); send('update'); }, 'main')));
    document.body.append(d);                                   // erst einhängen: wartet die Meldung schon beim Öffnen, scheitert showModal() sonst
    let mode = '', was = '';
    d.addEventListener('close', () => { if (mode === 'msg') send('upd_seen', {}, { 'upd.msg': false }); mode = ''; });
    const open = (m, a, b, c) => { mode = m; text(t, a); text(p, b); text(n, c); show(web, m === 'err'); if (!d.open) d.showModal(); };
    bind('upd', 'msg st ver info err', (msg, st, ver, info, err) => {
      if (st === 'err' && was !== 'err' && ver) open('err', T('upd_s_err'), err, T('upd_err_n'));
      else if (msg && !mode) open('msg', T('upd_old_t'), info, T('upd_old_n'));
      else if (!msg && mode === 'msg') { mode = ''; d.close(); }
      was = st;
    });
  }

  /* ---------- Messen: steht später in app_log.txt neben den alten Werten ---------- */
  const report = (e) => { try { net.post('/api/log', { m: String((e && e.stack) || e) }).catch(() => {}); } catch (x) { /* egal */ } };
  function gpu() {
    try {
      const g = document.createElement('canvas').getContext('webgl');
      const x = g.getExtension('WEBGL_debug_renderer_info');
      const n = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER);
      const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      return n;
    } catch (e) { return 'ohne WebGL'; }
  }
  function measure() {
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 60) perf.lag.push([cur, e.duration]); }).observe({ type: 'longtask' }); } catch (e) { /* egal */ }
    setInterval(() => { if (perf.sw.length + perf.lag.length + perf.cmd.length) net.post('/api/perf', { sw: perf.sw.splice(0), lag: perf.lag.splice(0), cmd: perf.cmd.splice(0) }).catch(() => {}); }, 4000);
  }

  /* übrige Seiten schon bauen, wenn gerade nichts los ist: der erste Klick ist dann so schnell wie jeder weitere */
  function ahead() {
    const k = Object.keys(pages).find((x) => !built[x] && init.nav.some((n) => n.k === x));
    if (k) requestIdleCallback(() => { try { build(k); } catch (e) { report(e); } setTimeout(ahead, 120); }, { timeout: 4000 });
  }

  /* ---------- Start ---------- */
  function mount() {
    document.documentElement.lang = init.lang;
    bind('look', 'v', (v) => LOOK.apply(v));                   // Farben und Aufbau, bevor irgendetwas zu sehen ist
    main = h('main');
    document.getElementById('app').replaceChildren(sidebar(), main);
    document.body.append(toasts, lost);
    dialogs(); updDialog();
    bind('pg', 'k g t', seite);
    text(lost, T('ui_lost'));
    let k = 'home';
    try { k = sessionStorage.getItem('page') || k; } catch (e) { /* egal */ }
    go(init.nav.some((n) => n.k === k) ? k : 'home');
    let seen = 0;
    bind('app', 'flash', (f) => { if (f && f[0] !== seen) { seen = f[0]; toast(f[1], f[1].startsWith('⚠')); } });
    bind('app', 'lang', (l) => { if (l && l !== init.lang) location.reload(); });      // andere Sprache -> einmal frisch laden
  }
  async function start(demo) {
    if (demo) Object.assign(net, demo);
    else {
      key = new URLSearchParams(location.hash.slice(1)).get('k') || sessionStorage.getItem('k') || '';
      sessionStorage.setItem('k', key);
      history.replaceState(null, '', location.pathname);
    }
    window.addEventListener('error', (e) => report(e.error || e.message));
    window.addEventListener('unhandledrejection', (e) => report(e.reason));
    window.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });
    let timer = 0;
    for (;;) {
      try {
        if (!init) init = await net.init();
        await net.events((m) => {
          clearTimeout(timer); lost.hidden = true;
          apply(m);
          if (!main) {
            mount();
            painted(() => { net.post('/api/ready', { ms: performance.now(), gpu: gpu() }).catch(() => {}); setTimeout(measure, 1500); setTimeout(ahead, 900); });
          }
        });
      } catch (e) { if (demo) throw e; }
      clearTimeout(timer);
      timer = setTimeout(() => { lost.hidden = !main; }, 1500);
      await new Promise((r) => setTimeout(r, 700));
    }
  }
  document.addEventListener('DOMContentLoaded', () => start(window.WFC_DEMO));      // dann sind alle Seiten-Dateien geladen und angemeldet
  return { setz: (k) => built[k], T, h, icon, text, attr, show, get, bind, send, panel, btn, sw, pick, toast, page, go, perf, fmt, pic, teil, inf, spring: (t, s) => { pend = ''; send('ov_tab', { t, s }); }, lang: () => init.lang, dialog };
})();
