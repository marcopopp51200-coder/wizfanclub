// Wiz fan Club – Freigaben
// 1) Blendet aus, was ein Spieler nicht darf (Ark / My Battles / Alles andere) und leitet von gesperrten Seiten weg.
// 2) Admin-Seite „🔑 Freigaben“ (Benutzermenü): je Spieler Häkchen Ark · My Battles · Alles andere · Ark-Leader + Kingdom(s).
//    Speichert direkt in Supabase (Tabelle user_access). Die eigentliche Sperre machen die Datenbank-Regeln (sql_freigaben.sql).
// 3) Schickt bei /api/scan den Login mit, damit nur freigegebene Spieler scannen können (kostet API-Geld).
// Eigenständig: hängt sich an scanner.js (window.Rok) an, ohne dass andere Dateien geändert werden müssen.
(function () {
  'use strict';
  const A = () => window.RokAuth;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- Englische Texte ----------
  (function i18n() {
    const I = window.I18N; if (!I || !I.translations || !I.translations.en) return;
    Object.assign(I.translations.en.texts, {
      'Wartet auf Freigabe': 'Waiting for approval', 'Erneut prüfen': 'Check again', 'Abmelden': 'Log out',
      'Ingame-ID': 'In-game ID', '(Governor ID – im Spiel: Profil antippen)': '(Governor ID – in game: tap your profile)', 'z. B. 12345678': 'e.g. 12345678',
      'Bitte deine Ingame-ID (Governor ID, nur Zahlen) eingeben.': 'Please enter your in-game ID (Governor ID, numbers only).',
      'Diese Ingame-ID ist schon bei einem anderen Account eingetragen.': 'This in-game ID is already used by another account.',
      'Freigaben': 'Approvals', '🔑 Freigaben': '🔑 Approvals', 'Admin': 'Admin', '← Zurück': '← Back',
      'Wer darf was sehen? Änderungen gelten sofort (Spieler muss die Seite neu laden).': 'Who may see what? Changes apply at once (the player has to reload the page).',
      'Wartend': 'Waiting', 'Alle': 'All', 'Spieler oder ID suchen …': 'Search player or ID …', 'Ark': 'Ark', 'My Battles': 'My Battles', 'Alles andere': 'Everything else',
      'Ark-Leader': 'Ark leader', 'Kingdom(s)': 'Kingdom(s)', 'z. B. 1079': 'e.g. 1079', 'wartet': 'waiting', 'freigegeben': 'approved', 'Admin – sieht alles': 'Admin – sees everything',
      'angemeldet': 'registered', 'zuletzt da': 'last seen', '✓ gespeichert': '✓ saved', 'Speichern …': 'Saving …', 'Keine Spieler gefunden.': 'No players found.',
      'Spieler werden geladen …': 'Loading players …', '⏳ Niemand wartet auf Freigabe.': '⏳ Nobody is waiting for approval.',
      'Ark ohne Kingdom: Der Spieler sieht in Ark nur „Kein Kingdom zugewiesen“.': 'Ark without kingdom: the player only sees “No kingdom assigned” in Ark.',
      'Die Freigabe-Tabelle fehlt noch in Supabase – bitte zuerst das SQL ausführen.': 'The approval table is missing in Supabase – please run the SQL first.',
      'Darf: Dashboard, Feed, Rangliste, Kingdom, Craft, Help Me … und erscheint dort': 'May use: dashboard, feed, leaderboard, kingdom, craft, Help Me … and appears there',
      'Darf: My Data / Battles der App': 'May use: My Data / battles of the app', 'Darf: Ark seiner Kingdoms ansehen': 'May use: view the Ark of their kingdoms',
      'Darf: in der Ark hochladen und bearbeiten': 'May: upload and edit in the Ark', 'Nicht erlaubt': 'Not allowed',
      'Ark Downloader': 'Ark Downloader', 'Darf: den Ark Downloader herunterladen': 'May: download the Ark Downloader'
    });
  })();

  // ---------- /api/scan: Login mitschicken ----------
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      if (/^\/api\/scan(\?|$)/.test(url) || /\/api\/scan(\?|$)/.test(url.replace(location.origin, ''))) {
        const sb = A() && A().db && A().db();
        const tok = sb ? (await sb.auth.getSession()).data?.session?.access_token : null;
        if (tok) { init = Object.assign({}, init || {}); const h = new Headers(init.headers || (typeof input !== 'string' && input.headers) || {}); h.set('Authorization', 'Bearer ' + tok); init.headers = h; }
      }
    } catch (e) { /* ohne Login weiter – der Server antwortet dann mit 401 */ }
    return origFetch(input, init);
  };

  // ---------- Was darf der Spieler? ----------
  const acc = () => (A() && A().access ? A().access() : { admin: false, ark: true, battles: true, rest: true, ark_lead: false, kingdoms: [] });
  const catOf = (v) => (v === 'aoo' ? 'ark' : v === 'battles' || v === 'memory' ? 'battles' : v === 'access' ? 'admin' : 'rest');
  const allowed = (v) => { const a = acc(); const c = catOf(v); return a.admin || (c === 'admin' ? false : !!a[c]); };
  const firstAllowed = () => { const a = acc(); return a.rest ? 'feed' : a.battles ? 'battles' : a.ark ? 'aoo' : 'feed'; };

  function injectCss() {
    if (document.getElementById('accCss')) return;
    const s = document.createElement('style'); s.id = 'accCss';
    s.textContent = `
      body.acc-no-rest #kingdomTab, body.acc-no-rest .main-tab:not([data-view="aoo"]):not([data-view="battles"]):not([data-view="memory"]),
      body.acc-no-rest #menuProfile, body.acc-no-rest #menuScanner, body.acc-no-rest #menuKvk, body.acc-no-rest #menuShowcases,
      body.acc-no-battles .main-tab[data-view="battles"], body.acc-no-battles .main-tab[data-view="memory"],
      body.acc-no-ark #aooTab, body.acc-no-rest.acc-no-battles #mainNav { display: none !important; }
      .acc-sw { position: relative; width: 2.6rem; height: 1.5rem; border-radius: 999px; background: #212b40; border: 1px solid #2e3a55; transition: background .15s; flex-shrink: 0; }
      .acc-sw::after { content: ''; position: absolute; top: 2px; left: 2px; width: 1.1rem; height: 1.1rem; border-radius: 999px; background: #94a3b8; transition: transform .15s, background .15s; }
      .acc-sw[aria-checked="true"] { background: linear-gradient(180deg,#f5c542,#b7830f); border-color: #f5c542; }
      .acc-sw[aria-checked="true"]::after { transform: translateX(1.1rem); background: #07090f; }
      .acc-sw:focus-visible { outline: 2px solid #f5c542; outline-offset: 2px; }
      .acc-sw[disabled] { opacity: .45; cursor: not-allowed; }`;
    document.head.appendChild(s);
  }
  function applyBodyClasses() {
    const a = acc(), b = document.body;
    b.classList.toggle('acc-no-rest', !a.rest); b.classList.toggle('acc-no-battles', !a.battles); b.classList.toggle('acc-no-ark', !a.ark);
    const m = document.getElementById('menuAccess'); if (m) m.classList.toggle('hidden', !a.admin);
  }

  // Gesperrte Seite aufgerufen → zur ersten erlaubten Seite
  document.addEventListener('rok:view', (e) => {
    const v = e.detail, R = window.Rok;
    if (!R || !acc().ready) return;
    if (!allowed(v)) { const to = firstAllowed(); if (to !== v && R.goView) setTimeout(() => R.goView(to), 0); }
  });
  let myDl = false, myRp = false;   // Häkchen „Ark Downloader“ / „AoO-Replay“ (eigene Zeile in user_access)
  async function loadMyDl() {
    const a = acc(); if (a.admin) { myDl = true; myRp = true; document.dispatchEvent(new CustomEvent('rok:arkdl')); return; }
    try {
      const sb = A().db(), uid = A().myId ? A().myId() : (await sb.auth.getUser()).data?.user?.id;
      const r = await sb.from('user_access').select('ark_dl').eq('user_id', uid).maybeSingle();
      myDl = !r.error && !!(r.data && r.data.ark_dl);
      const q = await sb.from('user_access').select('ark_rp').eq('user_id', uid).maybeSingle();   // eigene Abfrage: Spalte gibt es erst nach dem Replay-SQL
      myRp = !q.error && !!(q.data && q.data.ark_rp);
    } catch (e) { myDl = false; myRp = false; }
    document.dispatchEvent(new CustomEvent('rok:arkdl'));
  }
  document.addEventListener('rok:access', () => { injectCss(); applyBodyClasses(); loadMyDl(); if (acc().admin) refreshBadge(); });

  // ======================================================================
  //  Admin-Seite „🔑 Freigaben“
  // ======================================================================
  const st = { rows: null, err: '', loading: false, tab: 'pending', q: '', saving: {}, saved: {} };
  const isPending = (r) => !r.is_admin && !r.ark && !r.battles && !r.rest;
  async function refreshBadge() {
    try {
      const { data, error } = await A().db().rpc('admin_users');
      if (error) return;
      const n = (data || []).filter(isPending).length;
      document.querySelectorAll('[data-acc-badge]').forEach((b) => { b.textContent = n > 9 ? '9+' : String(n); b.style.display = n > 0 ? '' : 'none'; });
      if (!st.rows) st.rows = data || [];
    } catch (e) {}
  }
  setInterval(() => { if (acc().admin && document.visibilityState === 'visible') refreshBadge(); }, 120000);

  async function load() {
    st.loading = true; st.err = ''; render();
    try {
      const { data, error } = await A().db().rpc('admin_users');
      if (error) throw error;
      st.rows = data || [];
      if (st.tab === 'pending' && !st.rows.some(isPending)) st.tab = 'all';
    } catch (e) {
      const m = String(e && e.message || e);
      st.err = /admin_users|function|does not exist|schema cache/i.test(m) ? 'Die Freigabe-Tabelle fehlt noch in Supabase – bitte zuerst das SQL ausführen.' : m;
    }
    st.loading = false; render(); refreshBadge();
  }
  const parseKd = (txt) => [...new Set(String(txt || '').split(/[^0-9]+/).map((x) => parseInt(x, 10)).filter((n) => n > 0 && n < 1000000))];

  async function save(uid, patch) {
    const r = (st.rows || []).find((x) => x.user_id === uid); if (!r) return;
    Object.assign(r, patch);
    st.saving[uid] = true; st.saved[uid] = false; paintRow(uid);
    try {
      const row = { user_id: uid, ark: !!r.ark, battles: !!r.battles, rest: !!r.rest, ark_lead: !!r.ark_lead, ark_dl: !!r.ark_dl, kingdoms: r.kingdoms || [],
        updated_at: new Date().toISOString(), updated_by: A().myId ? A().myId() : null };
      if (r.ark_rp !== undefined) row.ark_rp = !!r.ark_rp;   // Spalte erst nach dem Replay-SQL vorhanden
      const { error } = await A().db().from('user_access').upsert(row);
      if (error) throw error;
      r.has_row = true; st.saved[uid] = true;
    } catch (e) { window.UI && window.UI.alert ? window.UI.alert('Speichern fehlgeschlagen: ' + (A().germanError ? A().germanError(e) : e.message)) : console.error(e); }
    st.saving[uid] = false; paintRow(uid); refreshBadge();
    setTimeout(() => { st.saved[uid] = false; paintRow(uid); }, 1800);
  }

  const isEn = () => { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } };
  const fmtD = (d) => (d ? new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–');
  const SW = [['rest', 'Alles andere', 'Darf: Dashboard, Feed, Rangliste, Kingdom, Craft, Help Me … und erscheint dort'], ['battles', 'My Battles', 'Darf: My Data / Battles der App'],
    ['ark', 'Ark', 'Darf: Ark seiner Kingdoms ansehen'], ['ark_lead', 'Ark-Leader', 'Darf: in der Ark hochladen und bearbeiten'],
    ['ark_dl', 'Ark Downloader', 'Darf: den Ark Downloader herunterladen'], ['ark_rp', 'AoO-Replay', 'Darf: AoO-Replays seiner Kingdoms ansehen (🎬 Replay)']];
  function rowHtml(r) {
    const pend = isPending(r), uid = esc(r.user_id);
    const sw = (k, label, tip) => {
      const dis = r.is_admin || ((k === 'ark_lead' || k === 'ark_dl' || k === 'ark_rp') && !r.ark) || (k === 'ark_rp' && r.ark_rp === undefined);
      return `<label class="flex items-center gap-2 cursor-pointer select-none" title="${esc(tip)}">
        <button type="button" role="switch" class="acc-sw" data-acc-sw="${k}" data-uid="${uid}" aria-checked="${!!(r.is_admin || r[k])}" ${dis ? 'disabled' : ''} aria-label="${esc(label)}"></button>
        <span class="text-sm ${r[k] || r.is_admin ? 'text-slate-100' : 'text-slate-400'}">${label}</span></label>`;
    };
    const noKd = r.ark && !r.is_admin && !(r.kingdoms || []).length;
    return `<div class="rounded-2xl border ${pend ? 'border-amber-400/50 bg-amber-500/5' : 'border-ink-700 bg-ink-950/50'} p-4 grid gap-3 lg:grid-cols-[minmax(0,14rem)_minmax(0,9rem)_1fr_auto] items-center" data-acc-row="${uid}">
      <div class="min-w-0">
        <div class="flex items-center gap-2 min-w-0"><span class="font-semibold text-white truncate" translate="no">${esc(r.username || '?')}</span>
          ${r.is_admin ? '<span class="shrink-0 rounded-full border border-gold-400/50 px-2 py-0.5 text-[10px] text-gold-200">Admin</span>' : pend ? '<span class="shrink-0 rounded-full bg-amber-500/20 border border-amber-400/50 px-2 py-0.5 text-[10px] text-amber-200">⏳ wartet</span>' : ''}</div>
        <div class="text-xs text-slate-400 tabular-nums">ID <span class="text-slate-200" translate="no">${esc(r.governor_id || '–')}</span> · ${isEn() ? 'registered' : 'angemeldet'} ${fmtD(r.created_at)}</div>
      </div>
      <label class="text-[11px] text-slate-500 flex flex-col gap-1">Kingdom(s)
        <input data-acc-kd="${uid}" value="${esc((r.kingdoms || []).join(', '))}" inputmode="numeric" placeholder="z. B. 1079" ${r.is_admin ? 'disabled' : ''}
          class="w-full bg-ink-950 border ${noKd ? 'border-amber-400/70' : 'border-ink-600'} rounded-lg px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:outline-none focus:border-gold-500 disabled:opacity-50"></label>
      <div class="flex flex-wrap gap-x-5 gap-y-2">${r.is_admin ? '<span class="text-sm text-gold-200">Admin – sieht alles</span>' : SW.map(([k, l, t]) => sw(k, l, t)).join('')}</div>
      <div class="text-xs w-24 text-right" data-acc-state="${uid}">${st.saving[r.user_id] ? '<span class="text-slate-400">Speichern …</span>' : st.saved[r.user_id] ? '<span class="text-emerald-400">✓ gespeichert</span>' : ''}</div>
      ${noKd ? '<div class="lg:col-span-4 text-[11px] text-amber-300">Ark ohne Kingdom: Der Spieler sieht in Ark nur „Kein Kingdom zugewiesen“.</div>' : ''}
    </div>`;
  }
  function paintRow(uid) {
    const el = root() && root().querySelector(`[data-acc-row="${CSS.escape(uid)}"]`); const r = (st.rows || []).find((x) => x.user_id === uid);
    if (!el || !r) return; const tmp = document.createElement('div'); tmp.innerHTML = rowHtml(r); el.replaceWith(tmp.firstElementChild);
  }
  const root = () => document.getElementById('accessView');
  function render() {
    const el = root(); if (!el) return;
    const rows = st.rows || [], nPend = rows.filter(isPending).length, q = st.q.trim().toLowerCase();
    const list = rows.filter((r) => (st.tab === 'pending' ? isPending(r) : true) && (!q || String(r.username || '').toLowerCase().includes(q) || String(r.governor_id || '').includes(q) || (r.kingdoms || []).join(',').includes(q)));
    const tab = (k, l) => `<button type="button" data-acc-tab="${k}" aria-pressed="${st.tab === k}" class="seg-btn rounded-lg px-4 py-2 text-sm font-semibold transition">${l}</button>`;
    el.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div><button type="button" data-acc-back class="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">← Zurück</button>
          <h2 class="font-display text-3xl gold-text">🔑 Freigaben</h2>
          <p class="text-xs text-slate-400">Wer darf was sehen? Änderungen gelten sofort (Spieler muss die Seite neu laden).</p></div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${tab('pending', `⏳ Wartend ${nPend ? `<span class="ml-1 inline-grid place-items-center min-w-[1.25rem] h-5 px-1 rounded-full bg-red-500 text-white text-[11px]">${nPend}</span>` : ''}`)}${tab('all', `Alle <span class="text-slate-500">${rows.length}</span>`)}</div>
          <input data-acc-q value="${esc(st.q)}" placeholder="Spieler oder ID suchen …" class="w-52 bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold-500">
        </div>
      </div>
      ${st.err ? `<div class="panel rounded-2xl p-5 text-sm text-amber-300">⚠ ${esc(st.err)}</div>` : ''}
      ${st.loading && !st.rows ? '<p class="text-sm text-slate-500 text-center py-6">⏳ Spieler werden geladen …</p>' : ''}
      ${st.rows ? `<div class="flex flex-col gap-2.5">${list.length ? list.map(rowHtml).join('') : `<p class="text-sm text-slate-500 text-center py-6">${st.tab === 'pending' ? '⏳ Niemand wartet auf Freigabe.' : 'Keine Spieler gefunden.'}</p>`}</div>` : ''}`;
  }

  function ensureView() {
    const R = window.Rok; if (!R || !R.VIEW_EL) return false;
    if (!document.getElementById('accessView')) {
      const sec = document.createElement('section'); sec.id = 'accessView'; sec.className = 'hidden space-y-6';
      const after = document.getElementById('feedView') || document.querySelector('main section');
      if (after && after.parentNode) after.parentNode.insertBefore(sec, after); else document.body.appendChild(sec);
    }
    R.VIEW_EL.access = 'accessView';
    R.viewHooks.access = () => { if (acc().admin) load(); };
    return true;
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('#menuAccess,[data-acc-tab],[data-acc-back],[data-acc-sw]');
    if (!t) return;
    if (t.id === 'menuAccess') { if (!acc().admin || !ensureView()) return; window.Rok.closeUserMenu?.(); document.getElementById('userMenu')?.classList.add('hidden'); window.Rok.goView('access'); return; }
    if (t.dataset.accTab) { st.tab = t.dataset.accTab; render(); return; }
    if (t.hasAttribute('data-acc-back')) { const R = window.Rok, prev = (R.navStack || []).filter((v) => v !== 'access').pop() || firstAllowed(); R.navBack = true; R.goView(prev); return; }
    if (t.dataset.accSw && !t.disabled) {
      const r = (st.rows || []).find((x) => x.user_id === t.dataset.uid); if (!r) return;
      const k = t.dataset.accSw, v = !r[k], patch = { [k]: v };
      if (k === 'ark' && !v) { patch.ark_lead = false; patch.ark_dl = false; if (r.ark_rp !== undefined) patch.ark_rp = false; }
      save(r.user_id, patch);
    }
  });
  document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-acc-q]')) { st.q = e.target.value; const pos = e.target.selectionStart; render(); const i = root().querySelector('[data-acc-q]'); i.focus(); i.setSelectionRange(pos, pos); } });
  document.addEventListener('change', (e) => {
    const i = e.target.closest && e.target.closest('[data-acc-kd]'); if (!i) return;
    const r = (st.rows || []).find((x) => x.user_id === i.dataset.accKd); if (!r) return;
    const kd = parseKd(i.value); if (kd.join(',') === (r.kingdoms || []).join(',')) { i.value = kd.join(', '); return; }
    save(r.user_id, { kingdoms: kd });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-acc-kd]')) e.target.blur(); });

  // Start: sobald die App läuft
  const start = () => { injectCss(); applyBodyClasses(); ensureView(); if (acc().admin) refreshBadge(); };
  document.addEventListener('rok:view', function once() { start(); document.removeEventListener('rok:view', once); });
  window.RokAccess = { arkDl: () => acc().admin || (acc().ark && myDl), arkRp: () => acc().admin || (acc().ark && myRp), allowed, access: acc, kingdoms: () => acc().kingdoms || [], isLead: (kd) => { const a = acc(); return a.admin || (a.ark_lead && (a.kingdoms || []).includes(Number(kd))); } };
})();
