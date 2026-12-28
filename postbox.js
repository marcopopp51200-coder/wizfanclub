// Wiz fan Club – 📮 Nachrichten an den Admin
// 1) Knopf unten links auf jeder Seite (und im Benutzermenü): Fehler, Wunsch oder Nachricht schreiben. Privat: nur der Schreiber und der Admin sehen den Eintrag.
// 2) „Meine Nachrichten“: eigene Einträge mit Status und Antwort, rote Zahl bei einer neuen Antwort.
// 3) Admin-Seite „📮 Nachrichten“: alle Einträge mit Name, Datum, Seite und Status, Antwortfeld, offene Einträge als Liste kopieren.
// Speicher: Tabelle admin_posts (die Sperre machen die Datenbank-Regeln). Eigenständig: hängt sich an scanner.js (window.Rok) und auth.js (window.RokAuth) an.
(function () {
  'use strict';
  const A = () => window.RokAuth, TAB = 'admin_posts', MAX = 4000;
  const isDe = () => { try { return localStorage.getItem('lang') !== 'en'; } catch (e) { return true; } }, T = (d, e) => (isDe() ? d : e);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sb = () => (A() && A().db ? A().db() : null), me = () => (A() && A().myId ? A().myId() : null), adm = () => !!(A() && A().access && A().access().admin);
  const KIND = { bug: ['🐞', () => T('Fehler', 'Bug')], wish: ['💡', () => T('Wunsch', 'Wish')], msg: ['💬', () => T('Nachricht', 'Message')] };
  const STAT = { neu: [() => T('Neu', 'New'), 'border-sky-400/60 bg-sky-500/10 text-sky-200'], plan: [() => T('Geplant', 'Planned'), 'border-amber-400/60 bg-amber-500/10 text-amber-200'], done: [() => T('Erledigt', 'Done'), 'border-emerald-400/60 bg-emerald-500/10 text-emerald-300'] };
  const kindOf = (k) => KIND[k] || KIND.msg, statOf = (s) => STAT[s] || STAT.neu;
  const when = (t) => { const d = new Date(t); return Number.isNaN(+d) ? '' : d.toLocaleString(isDe() ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  const unread = (p) => !!p.changed_at && (!p.seen_at || Date.parse(p.seen_at) < Date.parse(p.changed_at));
  const noTable = (e) => /admin_posts|42P01|PGRST20\d|does not exist|schema cache/i.test(String(e && (e.code + ' ' + e.message)));
  const errTxt = (e) => { const m = String((e && e.message) || e); if (/admin_posts_limit/.test(m)) return T('Heute sind schon 20 Nachrichten von dir angekommen. Morgen geht es weiter.', 'You already sent 20 messages today. Please continue tomorrow.'); if (noTable(e) && !/row-level|permission/i.test(m)) return T('Die Nachrichten sind noch nicht eingerichtet (das SQL fehlt in Supabase).', 'Messages are not set up yet (the SQL is missing in Supabase).'); return A() && A().germanError && isDe() ? A().germanError(e) : m; };
  const say = (m) => (window.UI && window.UI.alert ? window.UI.alert(m) : alert(m)), ask = (m, ok) => (window.UI && window.UI.confirm ? window.UI.confirm(m, { ok, danger: true }) : Promise.resolve(confirm(m)));

  // ---------- Zustand ----------
  const st = { open: false, tab: 'new', kind: 'bug', text: '', busy: false, sent: false, err: '', own: null, gone: false, n: 0 };
  const ad = { rows: null, names: new Map(), err: '', load: false, tab: 'neu', kind: '', q: '', rep: {}, ok: {}, all: false };
  try { const d = JSON.parse(localStorage.getItem('pb_draft') || '{}'); if (typeof d.text === 'string') st.text = d.text.slice(0, MAX); if (KIND[d.kind]) st.kind = d.kind; } catch (e) { /* egal */ }
  const keep = () => { try { if (st.text) localStorage.setItem('pb_draft', JSON.stringify({ text: st.text, kind: st.kind })); else localStorage.removeItem('pb_draft'); } catch (e) { /* egal */ } };

  // ---------- Auf welcher Seite ist der Spieler? ----------
  const VN = { feed: 'Feed', battles: 'My Data', memory: 'Memory', rank: 'Rangliste', craft: 'Craft', help: 'Help Me', kingdom: 'Kingdom', scanner: 'Scanner & Dashboard', profile: 'Game Profil', kvk: 'KvK', showcases: 'Showcases', news: 'News', access: 'Freigaben', ctech: 'Kristall-Technologie', aoo: 'Ark', postbox: 'Nachrichten' };
  const AN = { plan: 'Plan', stats: 'My Stats', matches: 'Kingdom Ark', other: 'Other Games', replay: 'Replay', admin: 'Admin' };
  function where() {
    const R = window.Rok || {}, v = R.view || '', P = [VN[v] || v || 'Start'], el = R.VIEW_EL && document.getElementById(R.VIEW_EL[v]);
    if (v === 'aoo') { const a = el && el.querySelector('[data-aoo-area][aria-pressed="true"]'); if (a) P.push(AN[a.dataset.aooArea] || a.dataset.aooArea); const w = window.AooLive && window.AooLive.current && window.AooLive.current(); if (w && w.title) P.push(`${w.title()} ${w.clock ? w.clock() : ''}`.trim()); }
    else if (el) { const a = [...el.querySelectorAll('.seg-btn[aria-pressed="true"],[role="tab"][aria-selected="true"]')].find((x) => x.offsetParent && !x.classList.contains('main-tab') && x.textContent.trim()); const x = a ? (a.innerText.trim().split('\n').map((z) => z.trim()).find((z) => /\p{L}/u.test(z)) || '').replace(/[^\p{L}\p{N} .:&+-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40) : ''; if (x && x !== P[0]) P.push(x); }
    return `${P.join(' › ')} · ${window.innerWidth < 700 ? 'Handy' : 'PC'}`.slice(0, 200);
  }

  // ---------- Aussehen ----------
  function css() {
    if (document.getElementById('pbCss')) return; const s = document.createElement('style'); s.id = 'pbCss';
    s.textContent = `.pb-fab{position:fixed;left:14px;bottom:14px;z-index:45;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:20px;background:#0c1019;border:1px solid #2e3a55;box-shadow:0 6px 20px rgba(0,0,0,.5);transition:border-color .15s}.pb-fab:hover{border-color:#f5c542}.pb-fab:focus-visible{outline:2px solid #f5c542;outline-offset:2px}
      .pb-num{min-width:1.2rem;height:1.2rem;padding:0 .3rem;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center}.pb-fab .pb-num{position:absolute;top:-4px;right:-4px}
      .pb-win{position:fixed;left:14px;bottom:70px;z-index:46;width:min(25rem,calc(100vw - 28px));max-height:min(38rem,calc(100dvh - 90px));display:flex;flex-direction:column;border-radius:1rem;border:1px solid #33415f;background:#0b101b;box-shadow:0 18px 50px rgba(0,0,0,.65);color:#e2e8f0;overflow:hidden}
      .pb-body{overflow-y:auto;overscroll-behavior:contain;padding:.9rem}.pb-text{width:100%;min-height:8.5rem;max-height:40vh;resize:vertical;border-radius:.75rem;border:1px solid #2e3a55;background:#07090f;color:#f1f5f9;padding:.65rem .75rem;font-size:16px;line-height:1.45}.pb-text:focus{outline:none;border-color:#f5c542}
      .pb-pre{white-space:pre-wrap;overflow-wrap:anywhere}@media (min-width:640px){.pb-text{font-size:14px}}`;
    document.head.appendChild(s);
  }
  const pill = (p) => `<span class="px-2 py-0.5 rounded-full border text-[11px] font-semibold ${statOf(p.status)[1]}">${statOf(p.status)[0]()}</span>`;
  const num = (n) => (n > 0 ? `<span class="pb-num">${n > 99 ? '99+' : n}</span>` : '');

  // ---------- Knopf und Fenster ----------
  let fab = null, win = null;
  function paintFab() {
    const on = !!me() && !(st.gone && !adm()); if (!fab) { if (!on) return; css(); fab = document.createElement('button'); fab.type = 'button'; fab.className = 'pb-fab'; fab.setAttribute('translate', 'no'); fab.setAttribute('data-pb-fab', ''); document.body.appendChild(fab); }
    fab.style.display = on ? '' : 'none'; const l = T('Nachricht an den Admin', 'Message to the admin'); fab.title = l; fab.setAttribute('aria-label', l + (st.n ? ` (${st.n})` : '')); fab.setAttribute('aria-expanded', String(st.open)); fab.innerHTML = `<span aria-hidden="true">📮</span>${num(st.n)}`;
    menuItem();
  }
  function menuItem() {
    const ref = document.getElementById('menuAccess'); if (!ref) return; let b = document.getElementById('menuPost'); if (!b) { b = document.createElement('button'); b.id = 'menuPost'; b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('translate', 'no'); b.className = 'w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-left hover:bg-ink-800 hover:text-gold-300'; ref.after(b); }
    b.innerHTML = adm() ? `<span>📮</span> ${T('Nachrichten', 'Messages')} <span class="ml-auto text-[11px] text-slate-500">Admin</span>${num(st.n)}` : `<span>📮</span> ${T('Nachricht an den Admin', 'Message to the admin')} <span class="ml-auto">${num(st.n)}</span>`; b.classList.toggle('hidden', !me() || (st.gone && !adm()));
  }
  function paintWin(focus) {
    if (!st.open) { if (win) win.remove(); win = null; paintFab(); return; }
    css(); if (!win) { win = document.createElement('div'); win.className = 'pb-win'; win.setAttribute('role', 'dialog'); win.setAttribute('translate', 'no'); win.setAttribute('data-pb-win', ''); document.body.appendChild(win); } win.setAttribute('aria-label', T('Nachricht an den Admin', 'Message to the admin'));
    const nu = (st.own || []).filter(unread).length, tab = (k, l) => `<button type="button" data-pb-tab="${k}" aria-pressed="${st.tab === k}" class="seg-btn rounded-lg px-3 py-1.5 text-sm font-semibold transition flex items-center gap-1.5">${l}</button>`, y = win.querySelector('.pb-body') ? win.querySelector('.pb-body').scrollTop : 0;
    const form = st.sent ? `<div class="text-center py-6"><div class="text-3xl">✅</div><div class="mt-2 font-semibold">${T('Danke, ist angekommen.', 'Thanks, it has arrived.')}</div><p class="mt-1 text-sm text-slate-400">${T('Die Antwort siehst du unter „Meine Nachrichten“.', 'You will find the reply under “My messages”.')}</p><button type="button" data-pb-again class="mt-4 px-4 py-2 rounded-lg border border-ink-600 text-sm hover:border-gold-500/60 hover:text-gold-300">${T('Noch eine schreiben', 'Write another one')}</button></div>`
      : `<div class="flex gap-1.5" role="group" aria-label="${T('Art', 'Kind')}">${Object.keys(KIND).map((k) => `<button type="button" data-pb-kind="${k}" aria-pressed="${st.kind === k}" class="flex-1 rounded-lg border px-2 py-2 text-sm font-semibold ${st.kind === k ? 'border-gold-500 bg-gold-500/10 text-gold-300' : 'border-ink-600 text-slate-300 hover:border-gold-500/60'}">${KIND[k][0]} ${KIND[k][1]()}</button>`).join('')}</div>
        <textarea data-pb-text maxlength="${MAX}" class="pb-text mt-3" aria-label="${T('Deine Nachricht', 'Your message')}" placeholder="${st.kind === 'bug' ? T('Was geht nicht? Was hast du gemacht, bevor es passiert ist?', 'What does not work? What did you do before it happened?') : st.kind === 'wish' ? T('Was wünschst du dir und wofür brauchst du es?', 'What would you like and what do you need it for?') : T('Deine Nachricht an den Admin', 'Your message to the admin')}">${esc(st.text)}</textarea>
        <p class="mt-1.5 text-[11px] text-slate-400">${T('Nur du und der Admin sehen das, der Admin sieht deinen Namen. Mitgeschickt wird die Seite:', 'Only you and the admin see this, the admin sees your name. The page is sent along:')} <b class="text-slate-200">${esc(st.page)}</b></p>
        ${st.err ? `<p class="mt-2 text-sm text-amber-300" role="alert">⚠ ${esc(st.err)}</p>` : ''}
        <button type="button" data-pb-send ${st.busy || st.text.trim().length < 3 ? 'disabled' : ''} class="mt-3 w-full px-4 py-2.5 rounded-lg bg-gold-500 text-ink-950 font-semibold disabled:opacity-40">${st.busy ? T('Wird gesendet …', 'Sending …') : T('Abschicken', 'Send')}</button>`;
    const list = !st.own ? `<p class="text-sm text-slate-400 text-center py-6">${st.err ? '⚠ ' + esc(st.err) : '⏳ ' + T('Wird geladen …', 'Loading …')}</p>` : !st.own.length ? `<p class="text-sm text-slate-400 text-center py-6">${T('Du hast noch nichts geschrieben.', 'You have not written anything yet.')}</p>`
      : st.own.map((p) => `<div class="rounded-xl border ${p._u ? 'border-gold-500/60' : 'border-ink-700'} bg-ink-950/60 p-3 mb-2"><div class="flex items-center justify-between gap-2 text-[11px] text-slate-400"><span>${kindOf(p.kind)[0]} ${kindOf(p.kind)[1]()} · ${when(p.created_at)}</span>${pill(p)}</div><div class="pb-pre mt-1.5 text-sm">${esc(p.body)}</div>${p.reply ? `<div class="mt-2 rounded-lg border border-gold-500/40 bg-gold-500/5 px-2.5 py-2"><div class="text-[11px] font-semibold text-gold-300">${T('Antwort vom Admin', 'Reply from the admin')}</div><div class="pb-pre text-sm">${esc(p.reply)}</div></div>` : ''}${p.status === 'neu' && !p.reply ? `<button type="button" data-pb-own-del="${esc(p.id)}" class="mt-2 text-[11px] text-slate-400 hover:text-red-300">${T('Zurückziehen', 'Withdraw')}</button>` : ''}</div>`).join('');
    win.innerHTML = `<div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-ink-700"><div class="flex flex-wrap gap-1">${tab('new', T('Schreiben', 'Write'))}${tab('own', T('Meine Nachrichten', 'My messages') + num(nu))}</div><button type="button" data-pb-close aria-label="${T('Schließen', 'Close')}" class="w-9 h-9 grid place-items-center rounded-lg text-slate-400 hover:text-white">✕</button></div>${adm() ? `<button type="button" data-pb-inbox class="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gold-300 border-b border-ink-700 hover:bg-ink-800">📥 ${T('Alle Nachrichten der Spieler öffnen', 'Open all player messages')} ${num(st.n)}</button>` : ''}<div class="pb-body">${st.tab === 'new' ? form : list}</div>`;
    win.querySelector('.pb-body').scrollTop = y; if (focus) { const f = win.querySelector('[data-pb-text]'); if (f && window.innerWidth > 700) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } } paintFab();
  }
  function toggle(on) { st.open = on; st.err = ''; if (on) { st.page = where(); st.sent = false; st.tab = !adm() && st.n ? 'own' : 'new'; if (st.tab === 'own') loadOwn(true); } paintWin(true); if (!on && fab) fab.focus({ preventScroll: true }); }

  // ---------- Eigene Einträge ----------
  async function loadOwn(seen) {
    const c = sb(), u = me(); if (!c || !u) return; st.err = '';
    try {
      const r = await c.from(TAB).select('id,kind,body,page,status,reply,changed_at,seen_at,created_at').eq('user_id', u).order('created_at', { ascending: false }).limit(200); if (r.error) throw r.error; if (u !== me()) return;
      const old = new Set((st.own || []).filter((p) => p._u).map((p) => p.id)); st.own = r.data || []; st.own.forEach((p) => { p._u = unread(p) || old.has(p.id); });
      if (seen && st.own.some(unread)) { const q = await c.rpc('admin_posts_seen'); if (!q.error) { const t = new Date().toISOString(); st.own.forEach((p) => { if (unread(p)) p.seen_at = t; }); if (!adm()) st.n = 0; } }
    } catch (e) { st.err = errTxt(e); }
    if (st.open) paintWin(); else paintFab();
  }
  async function send() {
    const c = sb(), body = st.text.trim(); if (!c || st.busy || body.length < 3) return; st.busy = true; st.err = ''; paintWin();
    try { const r = await c.from(TAB).insert({ kind: st.kind, body, page: st.page || where() }); if (r.error) throw r.error; st.text = ''; st.sent = true; st.own = null; keep(); } catch (e) { st.err = errTxt(e); }
    st.busy = false; paintWin(!st.sent); count();
  }
  async function delOwn(id) {
    if (!(await ask(T('Diese Nachricht zurückziehen?', 'Withdraw this message?'), T('Zurückziehen', 'Withdraw')))) return;
    const r = await sb().from(TAB).delete().eq('id', id).select('id'); if (r.error || !(r.data || []).length) say(r.error ? errTxt(r.error) : T('Der Admin hat schon geantwortet, deshalb bleibt sie stehen.', 'The admin already replied, so it stays.')); loadOwn();
  }

  // ---------- Rote Zahl: Admin = neue Einträge, Spieler = ungelesene Antworten ----------
  let cnt = false;
  async function count() {
    const c = sb(), u = me(); if (!c || !u || cnt) { paintFab(); return; } cnt = true;
    try {
      if (adm()) { const r = await c.from(TAB).select('id', { count: 'exact', head: true }).eq('status', 'neu'); if (r.error) throw r.error; st.n = r.count || 0; }
      else { const r = await c.from(TAB).select('changed_at,seen_at').eq('user_id', u).not('changed_at', 'is', null).order('changed_at', { ascending: false }).limit(50); if (r.error) throw r.error; st.n = (r.data || []).filter(unread).length; }
      st.gone = false;
    } catch (e) { if (/42P01|PGRST205/.test(String(e && e.code))) st.gone = true; }
    cnt = false; paintFab();
  }
  setInterval(() => { if (me() && document.visibilityState === 'visible') count(); }, 180000);

  // ======================================================================
  //  Admin-Seite „📮 Nachrichten“
  // ======================================================================
  const root = () => document.getElementById('postboxView');
  function ensureView() {
    const R = window.Rok; if (!R || !R.VIEW_EL || !R.viewHooks) return false;
    if (!root()) { const s = document.createElement('section'); s.id = 'postboxView'; s.className = 'hidden space-y-4'; s.setAttribute('translate', 'no'); const f = document.getElementById('feedView') || document.querySelector('main section'); if (f && f.parentNode) f.parentNode.insertBefore(s, f); else document.body.appendChild(s); }
    R.VIEW_EL.postbox = 'postboxView'; R.viewHooks.postbox = () => { css(); if (adm()) loadAll(); else setTimeout(() => R.goView('feed'), 0); }; return true;
  }
  const openInbox = () => { if (!adm() || !ensureView()) return; if (st.open) toggle(false); window.Rok.goView('postbox'); };
  async function loadAll() {
    ad.load = true; ad.err = ''; render(); const c = sb();
    try {
      const [r, n] = await Promise.all([c.from(TAB).select('*').order('created_at', { ascending: false }).limit(1000), c.rpc('admin_users')]); if (r.error) throw r.error;
      ad.rows = r.data || []; if (!n.error) ad.names = new Map((n.data || []).map((u) => [u.user_id, u])); if (ad.tab === 'neu' && !ad.rows.some((p) => p.status === 'neu') && ad.rows.length) ad.tab = 'all';
    } catch (e) { ad.err = errTxt(e); }
    ad.load = false; render(); if (ad.rows) { st.n = ad.rows.filter((p) => p.status === 'neu').length; paintFab(); }
  }
  const nameOf = (p) => (ad.names.get(p.user_id) || {}).username || T('Unbekannter Spieler', 'Unknown player');
  const shown = () => { const q = ad.q.trim().toLowerCase(); return (ad.rows || []).filter((p) => (ad.tab === 'all' || p.status === ad.tab) && (!ad.kind || p.kind === ad.kind) && (!q || (p.body + ' ' + (p.reply || '') + ' ' + nameOf(p) + ' ' + p.page + ' ' + ((ad.names.get(p.user_id) || {}).governor_id || '')).toLowerCase().includes(q))); };
  function rowHtml(p) {
    const u = ad.names.get(p.user_id) || {}, v = ad.rep[p.id] != null ? ad.rep[p.id] : p.reply || '', dirty = v.trim() !== (p.reply || '').trim();
    return `<div class="panel rounded-2xl p-3 sm:p-4" data-pb-row="${esc(p.id)}"><div class="flex flex-wrap items-start justify-between gap-2"><div class="min-w-0"><div class="font-semibold text-gold-200">${esc(nameOf(p))}${u.governor_id ? ` <span class="text-xs font-normal text-slate-500 tabular-nums">${esc(u.governor_id)}</span>` : ''}</div><div class="text-xs text-slate-400">${kindOf(p.kind)[0]} ${kindOf(p.kind)[1]()} · ${when(p.created_at)}${p.page ? ` · ${esc(p.page)}` : ''}</div></div>
        <div class="flex items-center gap-1.5"><span class="inline-flex rounded-lg border border-ink-600 overflow-hidden" role="group" aria-label="Status">${Object.keys(STAT).map((s) => `<button type="button" data-pb-stat="${s}" data-id="${esc(p.id)}" aria-pressed="${p.status === s}" class="px-2.5 py-1 text-xs font-semibold ${p.status === s ? 'bg-gold-500 text-ink-950' : 'text-slate-300 hover:text-gold-300'}">${STAT[s][0]()}</button>`).join('')}</span><button type="button" data-pb-del="${esc(p.id)}" aria-label="${T('Löschen', 'Delete')}" class="w-8 h-8 grid place-items-center rounded-lg text-slate-500 hover:text-red-300">🗑</button></div></div>
      <div class="pb-pre mt-2 text-sm text-slate-100">${esc(p.body)}</div>
      <div class="mt-3 flex flex-wrap items-end gap-2"><textarea data-pb-rep="${esc(p.id)}" rows="${v ? Math.min(6, v.split('\n').length + 1) : 1}" maxlength="${MAX}" aria-label="${T('Antwort', 'Reply')}" placeholder="${T('Antwort schreiben (sieht nur dieser Spieler)', 'Write a reply (only this player sees it)')}" class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold-500">${esc(v)}</textarea><button type="button" data-pb-reply="${esc(p.id)}" ${dirty ? '' : 'disabled'} class="px-3 py-2 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold disabled:opacity-40">${ad.ok[p.id] ? '✓ ' + T('gesendet', 'sent') : p.reply ? T('Antwort ändern', 'Update reply') : T('Antworten', 'Reply')}</button></div></div>`;
  }
  function render() {
    const el = root(); if (!el) return; const R_ = ad.rows || [], n = (s) => R_.filter((p) => p.status === s).length, L_ = shown(), open_ = n('neu') + n('plan');
    const tab = (k, l, c) => `<button type="button" data-pb-atab="${k}" aria-pressed="${ad.tab === k}" class="seg-btn rounded-lg px-3 py-2 text-sm font-semibold transition flex items-center gap-1.5">${l} ${k === 'neu' ? num(c) : `<span class="text-slate-500">${c}</span>`}</button>`;
    el.innerHTML = `<div class="flex flex-wrap items-end justify-between gap-3"><div><button type="button" data-pb-back class="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">← ${T('Zurück', 'Back')}</button><h2 class="font-display text-3xl flex items-center gap-2"><span class="text-2xl" aria-hidden="true">📮</span><span class="gold-text">${T('Nachrichten', 'Messages')}</span></h2><p class="text-xs text-slate-400">${T('Fehler, Wünsche und Nachrichten der Spieler. Jeder Spieler sieht nur seine eigenen.', 'Bugs, wishes and messages from the players. Every player only sees their own.')}</p></div>
        <div class="flex flex-wrap items-center gap-2"><button type="button" data-pb-copy ${open_ ? '' : 'disabled'} class="px-3 py-2 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold disabled:opacity-40">📋 ${T('Offene als Liste kopieren', 'Copy open ones as list')} (${open_})</button><button type="button" data-pb-reload aria-label="${T('Neu laden', 'Reload')}" class="px-3 py-2 rounded-lg border border-ink-600 text-sm hover:text-gold-300">↻</button></div></div>
      <div class="flex flex-wrap items-center gap-2"><div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${tab('neu', T('Neu', 'New'), n('neu'))}${tab('plan', T('Geplant', 'Planned'), n('plan'))}${tab('done', T('Erledigt', 'Done'), n('done'))}${tab('all', T('Alle', 'All'), R_.length)}</div>
        <select data-pb-akind aria-label="${T('Art', 'Kind')}" class="bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="">${T('Alle Arten', 'All kinds')}</option>${Object.keys(KIND).map((k) => `<option value="${k}" ${ad.kind === k ? 'selected' : ''}>${KIND[k][0]} ${KIND[k][1]()}</option>`).join('')}</select><input data-pb-q value="${esc(ad.q)}" placeholder="${T('Name oder Text suchen …', 'Search name or text …')}" class="w-52 bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold-500"></div>
      ${ad.err ? `<div class="panel rounded-2xl p-5 text-sm text-amber-300">⚠ ${esc(ad.err)}</div>` : ''}${ad.load && !ad.rows ? `<p class="text-sm text-slate-500 text-center py-6">⏳ ${T('Nachrichten werden geladen …', 'Loading messages …')}</p>` : ''}
      ${ad.rows ? (L_.length ? `<div class="flex flex-col gap-2.5">${L_.slice(0, ad.all ? 1000 : 60).map(rowHtml).join('')}</div>${L_.length > 60 && !ad.all ? `<button type="button" data-pb-more class="w-full py-2 text-sm text-slate-400 hover:text-gold-300">${T(`Weitere ${L_.length - 60} zeigen`, `Show ${L_.length - 60} more`)}</button>` : ''}` : `<p class="text-sm text-slate-500 text-center py-6">${ad.q || ad.kind ? T('Nichts gefunden.', 'Nothing found.') : ad.tab === 'neu' ? T('Keine neuen Nachrichten.', 'No new messages.') : T('Hier ist noch nichts.', 'Nothing here yet.')}</p>`) : ''}`;
  }
  async function change(id, patch) {
    const p = (ad.rows || []).find((x) => x.id === id); if (!p) return; const old = { status: p.status, reply: p.reply };
    Object.assign(p, patch); render(); const r = await sb().from(TAB).update(patch).eq('id', id).select('id');
    if (r.error || !(r.data || []).length) { Object.assign(p, old); render(); say(r.error ? errTxt(r.error) : T('Das hat nicht geklappt. Bitte neu laden.', 'That did not work. Please reload.')); return; }
    if ('reply' in patch) { delete ad.rep[id]; ad.ok[id] = true; render(); setTimeout(() => { delete ad.ok[id]; const b = root() && root().querySelector(`[data-pb-reply="${CSS.escape(id)}"]`); if (b && ad.rep[id] == null) render(); }, 1800); }
    st.n = ad.rows.filter((x) => x.status === 'neu').length; paintFab();
  }
  async function del(id) {
    if (!(await ask(T('Diese Nachricht löschen? Der Spieler sieht sie dann auch nicht mehr.', 'Delete this message? The player will no longer see it either.'), T('Löschen', 'Delete')))) return;
    const r = await sb().from(TAB).delete().eq('id', id); if (r.error) { say(errTxt(r.error)); return; } ad.rows = ad.rows.filter((p) => p.id !== id); st.n = ad.rows.filter((p) => p.status === 'neu').length; render(); paintFab();
  }
  function listText() {   // neue zuerst, dann geplante, je älteste oben
    const L_ = (ad.rows || []).filter((p) => p.status !== 'done').sort((a, b) => (a.status === b.status ? Date.parse(a.created_at) - Date.parse(b.created_at) : a.status === 'neu' ? -1 : 1));
    return L_.map((p, i) => `${i + 1}. ${kindOf(p.kind)[0]} ${kindOf(p.kind)[1]()}${p.status === 'plan' ? ` (${STAT.plan[0]()})` : ''}: ${p.body.replace(/\s+/g, ' ').trim()} (${[nameOf(p), p.page, when(p.created_at)].filter(Boolean).join(', ')})`).join('\n');
  }
  async function copy(b) {
    const t = listText(); if (!t) return; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { /* egal */ } a.remove(); }
    const o = b.textContent; b.textContent = ok ? '✓ ' + T('kopiert', 'copied') : T('Kopieren nicht möglich', 'Copy not possible'); setTimeout(() => { if (b.isConnected) b.textContent = o; }, 1800);
  }

  // ---------- Bedienung ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-pb-fab],[data-pb-win] button,#menuPost,#postboxView button'); if (!t) return; const d = t.dataset;
    if (t.id === 'menuPost') { window.Rok && window.Rok.closeUserMenu && window.Rok.closeUserMenu(); const m = document.getElementById('userMenu'); if (m) m.classList.add('hidden'); if (adm()) openInbox(); else toggle(true); return; }
    if ('pbFab' in d) { toggle(!st.open); return; }
    if ('pbClose' in d) { toggle(false); return; }
    if ('pbInbox' in d) { openInbox(); return; }
    if (d.pbTab) { st.tab = d.pbTab; st.err = ''; if (st.tab === 'own') loadOwn(true); paintWin(true); return; }
    if (d.pbKind) { st.kind = d.pbKind; keep(); paintWin(true); return; }
    if ('pbSend' in d) { send(); return; }
    if ('pbAgain' in d) { st.sent = false; paintWin(true); return; }
    if (d.pbOwnDel) { delOwn(d.pbOwnDel); return; }
    if (d.pbAtab) { ad.tab = d.pbAtab; ad.all = false; render(); return; }
    if ('pbMore' in d) { ad.all = true; render(); return; }
    if ('pbReload' in d) { loadAll(); return; }
    if ('pbCopy' in d) { copy(t); return; }
    if (d.pbStat) { change(d.id, { status: d.pbStat }); return; }
    if (d.pbDel) { del(d.pbDel); return; }
    if (d.pbReply) { const v = (ad.rep[d.pbReply] || '').trim(); change(d.pbReply, { reply: v || null }); return; }
    if ('pbBack' in d) { const R = window.Rok, v = (R.navStack || []).filter((x) => x !== 'postbox').pop() || 'feed'; R.navBack = true; R.goView(v); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target; if (!t.matches) return;
    if (t.matches('[data-pb-text]')) { st.text = t.value; keep(); const b = win && win.querySelector('[data-pb-send]'); if (b) b.disabled = st.busy || st.text.trim().length < 3; return; }
    if (t.matches('[data-pb-rep]')) { const id = t.dataset.pbRep, p = (ad.rows || []).find((x) => x.id === id); ad.rep[id] = t.value; const b = root().querySelector(`[data-pb-reply="${CSS.escape(id)}"]`); if (b) b.disabled = !p || t.value.trim() === (p.reply || '').trim(); return; }
    if (t.matches('[data-pb-q]')) { ad.q = t.value; const s = t.selectionStart; render(); const i = root().querySelector('[data-pb-q]'); i.focus(); i.setSelectionRange(s, s); }
  });
  document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('[data-pb-akind]')) { ad.kind = e.target.value; render(); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.open && win && (win.contains(document.activeElement) || document.activeElement === document.body)) { e.stopPropagation(); toggle(false); } });
  window.addEventListener('langchange', () => { if (st.open) paintWin(); else paintFab(); if (root() && !root().classList.contains('hidden')) render(); });
  document.addEventListener('rok:view', () => { ensureView(); if (st.open && st.tab === 'new' && !st.sent) { st.page = where(); paintWin(); } });
  document.addEventListener('rok:access', () => { ensureView(); st.own = null; count(); });
  window.RokPost = { open: () => toggle(true), where };
})();
