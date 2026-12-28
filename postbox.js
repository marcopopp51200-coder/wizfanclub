// Wiz fan Club – 📝 Persönliche Listen an den Admin
// 1) Knopf unten links auf jeder Seite (und im Benutzermenü): jeder Spieler hat seine eigene Liste mit Titel und Punkten (Fehler, Wunsch, Nachricht).
// 2) Der Admin hakt Punkte ab, der Spieler sieht das sofort in seiner Liste; rote Zahl am Knopf, solange etwas Neues da ist.
// 3) Admin-Seite „📝 Listen“: alle Listen nach Person, abhaken, „in Arbeit“, kurze Antwort, offene Punkte als Text kopieren.
// Speicher: Tabellen admin_lists und admin_list_items (die Sperre machen die Datenbank-Regeln). Eigenständig: hängt sich an scanner.js (window.Rok) und auth.js (window.RokAuth) an.
(function () {
  'use strict';
  const A = () => window.RokAuth, TI = 'admin_list_items', TL = 'admin_lists', MT = 200, MB = 2000;
  const isDe = () => { try { return localStorage.getItem('lang') !== 'en'; } catch (e) { return true; } }, T = (d, e) => (isDe() ? d : e);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sb = () => (A() && A().db ? A().db() : null), me = () => (A() && A().myId ? A().myId() : null), adm = () => !!(A() && A().access && A().access().admin);
  const KIND = { wish: ['💡', () => T('Wunsch', 'Wish')], bug: ['🐞', () => T('Fehler', 'Bug')], msg: ['💬', () => T('Nachricht', 'Message')] }, kindOf = (k) => KIND[k] || KIND.msg;
  const when = (t) => { const d = new Date(t); return Number.isNaN(+d) ? '' : d.toLocaleString(isDe() ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  const noTable = (e) => /admin_list|42P01|PGRST20\d|does not exist|schema cache/i.test(String(e && (e.code + ' ' + e.message)));
  const errTxt = (e) => { const m = String((e && e.message) || e); if (/admin_list_limit/.test(m)) return T('Heute hast du schon 100 Punkte geschrieben. Morgen geht es weiter.', 'You already wrote 100 items today. Please continue tomorrow.'); if (noTable(e) && !/row-level|permission/i.test(m)) return T('Die Listen sind noch nicht eingerichtet (das SQL fehlt in Supabase).', 'The lists are not set up yet (the SQL is missing in Supabase).'); return A() && A().germanError && isDe() ? A().germanError(e) : m; };
  const say = (m, t) => window.UI.alert(m, { title: t || T('Das hat nicht geklappt', 'That did not work') }), ask = (m, title, ok) => window.UI.confirm(m, { title, ok, cancel: T('Behalten', 'Keep'), danger: true });
  const byPos = (a, b) => a.pos - b.pos || Date.parse(a.created_at) - Date.parse(b.created_at), byDone = (a, b) => Date.parse(b.changed_at || 0) - Date.parse(a.changed_at || 0);

  // ---------- Zustand ----------
  const st = { open: false, kind: 'wish', t: '', d: '', det: false, busy: false, err: '', items: null, title: '', seen: null, gone: false, n: 0, edit: null, old: false, fresh: new Map(), page: '' };
  const ad = { rows: null, lists: new Map(), names: new Map(), err: '', load: false, tab: 'open', kind: '', q: '', rep: {}, note: null, fold: {}, fresh: new Map() };
  try { const d = JSON.parse(localStorage.getItem('pb_draft2') || '{}'); if (typeof d.t === 'string') st.t = d.t.slice(0, MT); if (typeof d.d === 'string') { st.d = d.d.slice(0, MB); st.det = !!st.d; } if (KIND[d.k]) st.kind = d.k; } catch (e) { /* egal */ }
  const keep = () => { try { if (st.t || st.d) localStorage.setItem('pb_draft2', JSON.stringify({ t: st.t, d: st.d, k: st.kind })); else localStorage.removeItem('pb_draft2'); } catch (e) { /* egal */ } };
  const unseen = (p) => !!p.changed_at && (!st.seen || Date.parse(st.seen) < Date.parse(p.changed_at));

  // ---------- Auf welcher Seite ist der Spieler? ----------
  const VN = { feed: 'Feed', battles: 'My Data', memory: 'Memory', rank: 'Rangliste', craft: 'Craft', help: 'Help Me', kingdom: 'Kingdom', scanner: 'Scanner & Dashboard', profile: 'Game Profil', kvk: 'KvK', showcases: 'Showcases', news: 'News', access: 'Freigaben', ctech: 'Kristall-Technologie', aoo: 'Ark', postbox: 'Listen' };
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
      .pb-num{min-width:1.2rem;height:1.2rem;padding:0 .3rem;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;font-weight:700;display:inline-grid;place-items:center}.pb-fab .pb-num{position:absolute;top:-4px;right:-4px}
      .pb-win{position:fixed;left:14px;bottom:70px;z-index:46;width:min(27rem,calc(100vw - 28px));height:min(42rem,calc(100dvh - 90px));display:flex;flex-direction:column;border-radius:1rem;border:1px solid #33415f;background:#0b101b;box-shadow:0 18px 50px rgba(0,0,0,.65);color:#e2e8f0;overflow:hidden}
      .pb-head{padding:.8rem .9rem .7rem;border-bottom:1px solid #1e293b;background:linear-gradient(180deg,rgba(245,197,66,.08),transparent)}.pb-ti{width:100%;min-width:0;background:transparent;border:0;border-bottom:1px dashed transparent;padding:0 0 .1rem;font-size:1.2rem;font-weight:700;color:#fde68a}.pb-ti:hover{border-bottom-color:#475569}.pb-ti:focus{outline:none;border-bottom:1px solid #f5c542}.pb-ti::placeholder{color:#8a7a45}
      .pb-bar{height:6px;border-radius:4px;background:#1b2438;overflow:hidden}.pb-bar>i{display:block;height:100%;border-radius:4px;background:#34d399;transition:width .5s}
      .pb-add{padding:.75rem .9rem;border-bottom:1px solid #1e293b}.pb-in{width:100%;min-width:0;background:#07090f;border:1px solid #2e3a55;border-radius:.65rem;padding:.55rem .7rem;font-size:16px;line-height:1.4;color:#f1f5f9}.pb-in:focus{outline:none;border-color:#f5c542}textarea.pb-in{resize:vertical;min-height:4.2rem;max-height:30vh}@media (min-width:640px){.pb-in{font-size:14px}}
      .pb-go{flex:none;border-radius:.65rem;background:#f5c542;color:#07090f;font-weight:700;font-size:14px;padding:.55rem .9rem}.pb-go:disabled{opacity:.4}
      .pb-k{padding:.22rem .6rem;border-radius:999px;border:1px solid #2e3a55;font-size:12px;color:#cbd5e1}.pb-k:hover{border-color:#64748b}.pb-k[aria-pressed="true"]{border-color:#f5c542;color:#fde68a;background:rgba(245,197,66,.1)}
      .pb-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:.35rem .5rem .8rem}
      .pb-it{display:flex;gap:.65rem;padding:.6rem .45rem;border-radius:.65rem;border-bottom:1px solid #151d2e}.pb-it:hover{background:rgba(148,163,184,.05)}.pb-it.pb-new{animation:pbNew 2.4s ease-out}@keyframes pbNew{0%,35%{background:rgba(52,211,153,.24)}100%{background:transparent}}@media (prefers-reduced-motion:reduce){.pb-it.pb-new{animation:none;background:rgba(52,211,153,.12)}}
      .pb-box{flex:none;width:22px;height:22px;margin-top:1px;border-radius:7px;border:2px solid #475569;display:grid;place-items:center;font-size:13px;font-weight:800;line-height:1;color:#07130d}.pb-box[data-s="work"]{border-color:#fbbf24;color:#fbbf24}.pb-box[data-s="done"]{border-color:#34d399;background:#34d399}button.pb-box{cursor:pointer}button.pb-box:hover{border-color:#34d399}button.pb-box:focus-visible{outline:2px solid #f5c542;outline-offset:2px}
      .pb-tx{font-size:14.5px;font-weight:600;line-height:1.35;color:#f1f5f9;overflow-wrap:anywhere}.pb-done .pb-tx{text-decoration:line-through;text-decoration-color:#64748b;color:#94a3b8;font-weight:500}.pb-bd{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.45;color:#a9b8cd;margin-top:.15rem}.pb-mt{font-size:11px;color:#7f90a8;margin-top:.2rem}
      .pb-nt{margin-top:.4rem;padding:.35rem .6rem;border-left:3px solid #f5c542;border-radius:0 .5rem .5rem 0;background:rgba(245,197,66,.08);font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere}
      .pb-tl{flex:none;display:flex;align-items:flex-start;gap:1px;opacity:.55}.pb-it:hover .pb-tl,.pb-it:focus-within .pb-tl{opacity:1}.pb-tl>button{width:26px;height:26px;display:grid;place-items:center;border-radius:7px;font-size:12px;color:#94a3b8}.pb-tl>button:hover{background:#1b2438;color:#fff}.pb-tl>button:disabled{opacity:.25}
      .pb-sec{display:flex;align-items:center;gap:.4rem;width:100%;padding:.7rem .45rem .35rem;font-size:12.5px;font-weight:600;color:#8fa0b8;text-align:left}
      .pb-cards{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,25rem),1fr));align-items:start}.pb-card{border:1px solid #24304a;border-radius:1rem;background:#0c121e;overflow:hidden}.pb-ch{padding:.75rem .9rem .65rem;border-bottom:1px solid #1e293b}
      .pb-st{padding:.12rem .5rem;border-radius:999px;border:1px solid #2e3a55;font-size:11px;color:#94a3b8}.pb-st:hover{border-color:#fbbf24;color:#fde68a}.pb-st[aria-pressed="true"]{border-color:#fbbf24;color:#fbbf24;background:rgba(251,191,36,.1)}`;
    document.head.appendChild(s);
  }
  const num = (n) => (n > 0 ? `<span class="pb-num">${n > 99 ? '99+' : n}</span>` : '');
  // Eingabe, Cursor und Scroll-Stand über das Neuzeichnen retten
  function keepFocus(root, f) {
    const a = document.activeElement, k = a && root && root.contains(a) ? a.dataset.pbk : null, s = k && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null, sc = [...(root ? root.querySelectorAll('.pb-body') : [])].map((x) => x.scrollTop); f();
    if (!root) return; root.querySelectorAll('.pb-body').forEach((x, i) => { x.scrollTop = sc[i] || 0; }); if (!k) return; const b = root.querySelector(`[data-pbk="${CSS.escape(k)}"]`); if (b && b !== document.activeElement) { b.focus({ preventScroll: true }); if (s) try { b.setSelectionRange(s[0], s[1]); } catch (e) { /* egal */ } }
  }

  // ---------- Knopf ----------
  let fab = null, win = null;
  function paintFab() {
    const on = !!me() && !(st.gone && !adm()); if (!fab) { if (!on) return; css(); fab = document.createElement('button'); fab.type = 'button'; fab.className = 'pb-fab'; fab.setAttribute('translate', 'no'); fab.setAttribute('data-pb-fab', ''); document.body.appendChild(fab); }
    fab.style.display = on ? '' : 'none'; const l = T('Meine Liste für den Admin', 'My list for the admin'); fab.title = l; fab.setAttribute('aria-label', l + (st.n ? ` (${st.n})` : '')); fab.setAttribute('aria-expanded', String(st.open)); fab.innerHTML = `<span aria-hidden="true">📝</span>${num(st.n)}`; menuItem();
  }
  function menuItem() {
    const ref = document.getElementById('menuAccess'); if (!ref) return; let b = document.getElementById('menuPost'); if (!b) { b = document.createElement('button'); b.id = 'menuPost'; b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('translate', 'no'); b.className = 'w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-left hover:bg-ink-800 hover:text-gold-300'; ref.after(b); }
    b.innerHTML = adm() ? `<span>📝</span> ${T('Listen der Spieler', 'Player lists')} <span class="ml-auto text-[11px] text-slate-500">Admin</span>${num(st.n)}` : `<span>📝</span> ${T('Meine Liste für den Admin', 'My list for the admin')} <span class="ml-auto">${num(st.n)}</span>`; b.classList.toggle('hidden', !me() || (st.gone && !adm()));
  }

  // ---------- Eigene Liste ----------
  const bar = (n, all) => `<div class="flex items-center gap-2.5 mt-1.5"><div class="pb-bar flex-1"><i style="width:${all ? Math.round(100 * n / all) : 0}%"></i></div><span class="text-xs text-slate-400 tabular-nums whitespace-nowrap">${all ? T(`${n} von ${all} erledigt`, `${n} of ${all} done`) : T('noch leer', 'still empty')}</span></div>`;
  const BX = { neu: '', work: '…', done: '✓' }, SN = { neu: () => T('offen', 'open'), work: () => T('in Arbeit', 'in progress'), done: () => T('erledigt', 'done') };
  function itemHtml(p, i, n) {
    if (st.edit === p.id) return `<div class="pb-it"><div class="flex-1 min-w-0 space-y-2"><input class="pb-in" data-pb-et data-pbk="et" maxlength="${MT}" value="${esc(st.et)}" aria-label="${T('Punkt', 'Item')}"><textarea class="pb-in" data-pb-ed data-pbk="ed" maxlength="${MB}" placeholder="${T('Einzelheiten (freiwillig)', 'Details (optional)')}" aria-label="${T('Einzelheiten', 'Details')}">${esc(st.ed)}</textarea><div class="flex flex-wrap items-center gap-1.5">${Object.keys(KIND).map((k) => `<button type="button" class="pb-k" data-pb-ek="${k}" aria-pressed="${st.ek === k}">${KIND[k][0]} ${KIND[k][1]()}</button>`).join('')}<span class="ml-auto flex gap-1.5"><button type="button" class="pb-k" data-pb-ex>${T('Abbrechen', 'Cancel')}</button><button type="button" class="pb-go" style="padding:.3rem .8rem" data-pb-es>${T('Speichern', 'Save')}</button></span></div></div></div>`;
    const dn = p.status === 'done', fr = st.fresh.has(p.id); return `<div class="pb-it ${dn ? 'pb-done' : ''} ${fr ? 'pb-new' : ''}"><span class="pb-box" data-s="${esc(p.status)}" title="${SN[p.status]()}" role="img" aria-label="${SN[p.status]()}">${BX[p.status]}</span>
      <div class="flex-1 min-w-0"><div class="pb-tx">${esc(p.title)}</div>${p.body ? `<div class="pb-bd">${esc(p.body)}</div>` : ''}<div class="pb-mt">${kindOf(p.kind)[0]} ${kindOf(p.kind)[1]()} · ${dn ? `<span class="text-emerald-300">${T('erledigt', 'done')} ${when(p.changed_at)}</span>` : p.status === 'work' ? `<span class="text-amber-300">${T('Admin arbeitet daran', 'admin is working on it')}</span>` : when(p.created_at)}</div>${p.note ? `<div class="pb-nt"><b class="text-gold-300">Admin:</b> ${esc(p.note)}</div>` : ''}</div>
      <div class="pb-tl">${dn ? '' : `<button type="button" data-pb-mv="${esc(p.id)}|-1" ${i ? '' : 'disabled'} aria-label="${T('nach oben', 'move up')}" title="${T('nach oben', 'move up')}">▲</button><button type="button" data-pb-mv="${esc(p.id)}|1" ${i < n - 1 ? '' : 'disabled'} aria-label="${T('nach unten', 'move down')}" title="${T('nach unten', 'move down')}">▼</button><button type="button" data-pb-e="${esc(p.id)}" aria-label="${T('ändern', 'edit')}" title="${T('ändern', 'edit')}">✏️</button>`}<button type="button" data-pb-x="${esc(p.id)}" aria-label="${T('löschen', 'delete')}" title="${T('löschen', 'delete')}">🗑</button></div></div>`;
  }
  function listHtml() {
    if (!st.items) return `<p class="text-sm text-slate-400 text-center py-8">${st.err ? '' : '⏳ ' + T('Deine Liste wird geladen …', 'Loading your list …')}</p>`; const op = st.items.filter((p) => p.status !== 'done').sort(byPos), dn = st.items.filter((p) => p.status === 'done').sort(byDone);
    if (!st.items.length) return `<div class="text-center py-8 px-4"><div class="text-3xl">🗒️</div><p class="mt-2 text-sm text-slate-300">${T('Schreib oben deinen ersten Punkt.', 'Write your first item above.')}</p><p class="mt-1 text-xs text-slate-500">${T('Der Admin sieht deine Liste und hakt ab, was fertig ist. Das siehst du hier sofort.', 'The admin sees your list and ticks off what is done. You see it here right away.')}</p></div>`;
    return (op.map((p, i) => itemHtml(p, i, op.length)).join('') || `<p class="text-sm text-emerald-300 text-center py-4">🎉 ${T('Alles erledigt.', 'Everything is done.')}</p>`) + (dn.length ? `<button type="button" class="pb-sec" data-pb-old aria-expanded="${!st.old}">${st.old ? '▸' : '▾'} ${T('Erledigt', 'Done')} (${dn.length})</button>${st.old ? '' : dn.map((p) => itemHtml(p, 0, 0)).join('')}` : '');
  }
  function paintWin(focus) {
    if (!st.open) { if (win) win.remove(); win = null; paintFab(); return; }
    css(); if (!win) { win = document.createElement('div'); win.className = 'pb-win'; win.setAttribute('role', 'dialog'); win.setAttribute('translate', 'no'); win.setAttribute('data-pb-win', ''); document.body.appendChild(win); } win.setAttribute('aria-label', T('Meine Liste für den Admin', 'My list for the admin'));
    const all = (st.items || []).length, dn = (st.items || []).filter((p) => p.status === 'done').length;
    keepFocus(win, () => {
      win.innerHTML = `${adm() ? `<button type="button" data-pb-inbox class="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gold-300 border-b border-ink-700 hover:bg-ink-800">📥 ${T('Listen aller Spieler öffnen', 'Open the lists of all players')} ${num(st.n)}</button>` : ''}
        <div class="pb-head"><div class="flex items-start gap-2"><input class="pb-ti" data-pb-title data-pbk="title" maxlength="80" value="${esc(st.title)}" placeholder="${T('Titel deiner Liste', 'Title of your list')}" aria-label="${T('Titel deiner Liste', 'Title of your list')}"><button type="button" data-pb-close aria-label="${T('Schließen', 'Close')}" class="w-8 h-8 grid place-items-center rounded-lg text-slate-400 hover:text-white">✕</button></div>${bar(dn, all)}</div>
        <div class="pb-add"><div class="flex gap-2"><input class="pb-in" data-pb-t data-pbk="t" maxlength="${MT}" value="${esc(st.t)}" placeholder="${st.kind === 'bug' ? T('Was geht nicht?', 'What does not work?') : st.kind === 'wish' ? T('Was wünschst du dir?', 'What would you like?') : T('Was willst du sagen?', 'What do you want to say?')}" aria-label="${T('Neuer Punkt', 'New item')}"><button type="button" class="pb-go" data-pb-add ${st.busy || st.t.trim().length < 2 ? 'disabled' : ''}>${st.busy ? '…' : T('Senden', 'Send')}</button></div>
          ${st.det ? `<textarea class="pb-in mt-2" data-pb-d data-pbk="d" maxlength="${MB}" placeholder="${T('Einzelheiten: Was hast du gemacht, bevor es passiert ist? Wofür brauchst du es?', 'Details: what did you do before it happened? What do you need it for?')}" aria-label="${T('Einzelheiten', 'Details')}">${esc(st.d)}</textarea>` : ''}
          <div class="flex flex-wrap items-center gap-1.5 mt-2">${Object.keys(KIND).map((k) => `<button type="button" class="pb-k" data-pb-kind="${k}" aria-pressed="${st.kind === k}">${KIND[k][0]} ${KIND[k][1]()}</button>`).join('')}<button type="button" class="pb-k ml-auto" data-pb-det aria-pressed="${st.det}">${st.det ? '−' : '+'} ${T('Einzelheiten', 'Details')}</button></div>
          ${st.err ? `<p class="mt-2 text-sm text-amber-300" role="alert">⚠ ${esc(st.err)}</p>` : `<p class="mt-2 text-[11px] text-slate-500">${T('Mehrere Zeilen einfügen macht aus jeder Zeile einen Punkt. Nur du und der Admin sehen die Liste.', 'Pasting several lines turns every line into an item. Only you and the admin see the list.')}</p>`}</div>
        <div class="pb-body" aria-live="polite">${listHtml()}</div>`;
    });
    if (focus && window.innerWidth > 700) { const f = win.querySelector('[data-pb-t]'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } } paintFab();
  }
  function toggle(on) { st.open = on; st.err = ''; st.edit = null; if (on) { st.page = where(); loadOwn(); } paintWin(on); liveCtl(); if (!on && fab) fab.focus({ preventScroll: true }); }
  const mark = (M, id, f) => { clearTimeout(M.get(id)); M.set(id, setTimeout(() => { M.delete(id); f && f(); }, 2600)); };
  async function seenNow() { const c = sb(); if (!c || !(st.items || []).some(unseen)) return; const r = await c.rpc('admin_list_seen'); if (!r.error) { st.seen = new Date(Date.now() + 3e5).toISOString(); if (!adm()) st.n = 0; paintFab(); } }
  async function loadOwn(quiet) {
    const c = sb(), u = me(); if (!c || !u) return; if (!quiet) st.err = '';
    try {
      const [r, l] = await Promise.all([c.from(TI).select('id,kind,title,body,page,pos,status,note,changed_at,created_at').eq('user_id', u).order('pos').limit(500), c.from(TL).select('title,seen_at').eq('user_id', u).maybeSingle()]); if (r.error) throw r.error; if (l.error) throw l.error; if (u !== me()) return;
      const tf = win && win.querySelector('[data-pb-title]') === document.activeElement; st.items = r.data || []; if (!tf) st.title = (l.data && l.data.title) || ''; st.seen = (l.data && l.data.seen_at) || null; st.gone = false; if (st.open) { for (const p of st.items) if (unseen(p)) mark(st.fresh, p.id); seenNow(); }
    } catch (e) { if (!quiet) st.err = errTxt(e); }
    if (st.open) paintWin(); else paintFab();
  }
  const parse = (x) => String(x).split(/\r?\n/).map((z) => z.replace(/^\s*(?:[-*•–‣▪]|\d{1,3}[.)])\s+/, '').trim()).filter((z) => z.length >= 2).map((z) => z.slice(0, MT));
  async function add(rows) {   // rows = [[Punkt, Einzelheiten], …]
    const c = sb(); if (!c || st.busy || !rows.length) return; st.busy = true; st.err = ''; paintWin(); let pos = Math.max(0, ...(st.items || []).map((p) => p.pos));
    try { const r = await c.from(TI).insert(rows.map(([title, body]) => ({ kind: st.kind, title, body: body || '', page: st.page || where(), pos: ++pos }))).select('id,kind,title,body,page,pos,status,note,changed_at,created_at'); if (r.error) throw r.error; const have = new Set((st.items || []).map((p) => p.id)); st.items = (st.items || []).concat((r.data || []).filter((p) => !have.has(p.id))); for (const p of r.data || []) mark(st.fresh, p.id); st.t = ''; st.d = ''; st.det = false; keep(); st.err = ''; } catch (e) { st.err = errTxt(e); }
    st.busy = false; paintWin(true); const b = win && win.querySelector('.pb-body'), n = b && [...b.querySelectorAll('.pb-new')].pop(); if (n) n.scrollIntoView({ block: 'nearest' }); count();
  }
  const own = (id) => (st.items || []).find((p) => p.id === id);
  async function patchOwn(id, patch) { const p = own(id); if (!p) return; const old = Object.assign({}, p); Object.assign(p, patch); paintWin(); const r = await sb().from(TI).update(patch).eq('id', id).select('id'); if (r.error || !(r.data || []).length) { Object.assign(p, old); paintWin(); say(r.error ? errTxt(r.error) : T('Bitte neu laden.', 'Please reload.')); } }
  async function move(id, d) { const L = st.items.filter((p) => p.status !== 'done').sort(byPos), i = L.findIndex((p) => p.id === id), q = L[i + d]; if (!q) return; const z = L[i + 2 * d], pos = z ? (q.pos + z.pos) / 2 : q.pos + d; await patchOwn(id, { pos }); }
  async function delOwn(id) { const p = own(id); if (!p || !(await ask(T('Der Admin sieht diesen Punkt dann auch nicht mehr.', 'The admin will no longer see this item either.'), T(`„${p.title}“ löschen?`, `Delete “${p.title}”?`), T('Löschen', 'Delete')))) return; const r = await sb().from(TI).delete().eq('id', id); if (r.error) { say(errTxt(r.error)); return; } st.items = st.items.filter((x) => x.id !== id); paintWin(); count(); }
  let tiT = 0; const saveTitle = () => { clearTimeout(tiT); tiT = setTimeout(async () => { const r = await sb().rpc('admin_list_title', { p_title: st.title }); if (r.error && st.open) { st.err = errTxt(r.error); paintWin(); } }, 600); };

  // ---------- Rote Zahl: Admin = offene Punkte der Spieler, Spieler = Neues vom Admin ----------
  let cnt = false;
  async function count() {
    const c = sb(), u = me(); if (!c || !u || cnt) { paintFab(); return; } cnt = true;
    try {
      if (adm()) { const r = await c.from(TI).select('id', { count: 'exact', head: true }).eq('status', 'neu').neq('user_id', u); if (r.error) throw r.error; st.n = r.count || 0; }
      else { const [r, l] = await Promise.all([c.from(TI).select('id,changed_at').eq('user_id', u).not('changed_at', 'is', null).order('changed_at', { ascending: false }).limit(50), c.from(TL).select('seen_at').eq('user_id', u).maybeSingle()]); if (r.error) throw r.error; if (l.error) throw l.error; st.seen = (l.data && l.data.seen_at) || null; st.n = st.open ? 0 : (r.data || []).filter(unseen).length; }
      st.gone = false;
    } catch (e) { if (/42P01|PGRST205/.test(String(e && e.code))) st.gone = true; }
    cnt = false; paintFab();
  }
  setInterval(() => { if (me() && document.visibilityState === 'visible') count(); }, 180000);

  // ---------- Live: solange das Fenster oder die Admin-Seite offen ist ----------
  let ch = null, chOk = false; const adOpen = () => { const r = root(); return !!(r && !r.classList.contains('hidden') && adm()); };
  function liveCtl() {
    const c = sb(), on = !!(c && me() && (st.open || adOpen())); if (!on) { if (ch) { try { c && c.removeChannel(ch); } catch (e) { /* egal */ } ch = null; chOk = false; } return; } if (ch || !c.channel) return;
    const f = adm() ? {} : { filter: 'user_id=eq.' + me() }; ch = c.channel('pb-' + me()).on('postgres_changes', Object.assign({ event: '*', schema: 'public', table: TI }, f), onEv).on('postgres_changes', Object.assign({ event: '*', schema: 'public', table: TL }, f), onList).subscribe((s) => { chOk = s === 'SUBSCRIBED'; });
  }
  setInterval(() => { if (document.visibilityState !== 'visible' || chOk) return; if (st.open) loadOwn(true); if (adOpen()) loadAll(true); }, 15000);   // ohne Live-Verbindung alle 15 Sekunden nachsehen
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (st.open) loadOwn(true); if (adOpen()) loadAll(true); });
  function put(L, ev, fresh, user) {   // Änderung in eine Liste einarbeiten, true = etwas Neues
    const n = ev.new || {}, id = n.id || (ev.old || {}).id, i = L.findIndex((p) => p.id === id); if (ev.eventType === 'DELETE') { if (i < 0) return false; L.splice(i, 1); return true; } if (user && n.user_id !== user) return false;
    if (i < 0) { L.push(n); mark(fresh, id); return true; } const o = L[i]; if (['kind', 'title', 'body', 'pos', 'status', 'note', 'changed_at'].every((k) => o[k] === n[k])) return false; if (o.status !== n.status || (o.note || null) !== (n.note || null)) mark(fresh, id); L[i] = Object.assign({}, o, n); return true;
  }
  function onEv(ev) { if (st.items && put(st.items, ev, st.fresh, me())) { if (st.open) { paintWin(); seenNow(); } else count(); } if (ad.rows && adm() && put(ad.rows, ev, ad.fresh)) { if (!ad.names.has((ev.new || {}).user_id) && ev.eventType === 'INSERT') loadAll(true); else render(); recount(); } }
  function onList(ev) { const n = ev.new || {}; if (n.user_id === me() && !(win && win.querySelector('[data-pb-title]') === document.activeElement) && n.title != null && n.title !== st.title) { st.title = n.title; if (st.open) paintWin(); } if (ad.rows && n.user_id) { const o = ad.lists.get(n.user_id) || {}; if (o.title !== n.title) { ad.lists.set(n.user_id, n); render(); } } }

  // ======================================================================
  //  Admin-Seite „📝 Listen“
  // ======================================================================
  const root = () => document.getElementById('postboxView');
  function ensureView() {
    const R = window.Rok; if (!R || !R.VIEW_EL || !R.viewHooks) return false;
    if (!root()) { const s = document.createElement('section'); s.id = 'postboxView'; s.className = 'hidden space-y-4'; s.setAttribute('translate', 'no'); const f = document.getElementById('feedView') || document.querySelector('main section'); if (f && f.parentNode) f.parentNode.insertBefore(s, f); else document.body.appendChild(s); }
    R.VIEW_EL.postbox = 'postboxView'; R.viewHooks.postbox = () => { css(); if (adm()) { loadAll(); setTimeout(liveCtl, 50); } else setTimeout(() => R.goView('feed'), 0); }; return true;
  }
  const openInbox = () => { if (!adm() || !ensureView()) return; if (st.open) toggle(false); window.Rok.goView('postbox'); };
  const recount = () => { st.n = (ad.rows || []).filter((p) => p.status === 'neu' && p.user_id !== me()).length; paintFab(); };
  async function loadAll(quiet) {
    if (!quiet) { ad.load = true; ad.err = ''; render(); } const c = sb(); if (!c) return;
    try {
      const [r, l, n] = await Promise.all([c.from(TI).select('*').order('created_at', { ascending: false }).limit(2000), c.from(TL).select('user_id,title').limit(1000), c.rpc('admin_users')]); if (r.error) throw r.error; if (l.error) throw l.error;
      ad.rows = r.data || []; ad.lists = new Map((l.data || []).map((x) => [x.user_id, x])); if (!n.error) ad.names = new Map((n.data || []).map((u) => [u.user_id, u]));
    } catch (e) { if (!quiet) ad.err = errTxt(e); }
    ad.load = false; render(); if (ad.rows) recount();
  }
  const nameOf = (u) => (ad.names.get(u) || {}).username || T('Unbekannter Spieler', 'Unknown player'), titleOf = (u) => (ad.lists.get(u) || {}).title || '';
  function people() {   // je Person: gefilterte Punkte; wer etwas Neues hat, steht oben
    const q = ad.q.trim().toLowerCase(), G = new Map(); for (const p of ad.rows || []) { let g = G.get(p.user_id); if (!g) { g = { u: p.user_id, all: [], L: [] }; G.set(p.user_id, g); } g.all.push(p); }
    const O = [...G.values()].map((g) => { const nm = (nameOf(g.u) + ' ' + titleOf(g.u) + ' ' + ((ad.names.get(g.u) || {}).governor_id || '')).toLowerCase(), hit = q && nm.includes(q); g.L = g.all.filter((p) => (ad.tab === 'all' || (ad.tab === 'done') === (p.status === 'done') || (ad.tab === 'open' && ad.fresh.has(p.id))) && (!ad.kind || p.kind === ad.kind) && (!q || hit || (p.title + ' ' + p.body + ' ' + (p.note || '') + ' ' + p.page).toLowerCase().includes(q))); g.op = g.all.filter((p) => p.status !== 'done').length; g.nw = g.all.filter((p) => p.status === 'neu').length; g.last = Math.max(...g.all.map((p) => Date.parse(p.created_at))); return g; });
    return O.filter((g) => g.L.length).sort((a, b) => (b.nw > 0) - (a.nw > 0) || b.last - a.last);
  }
  function aItem(p) {
    const dn = p.status === 'done', no = ad.note === p.id, v = ad.rep[p.id] != null ? ad.rep[p.id] : p.note || '';
    return `<div class="pb-it ${dn ? 'pb-done' : ''} ${ad.fresh.has(p.id) ? 'pb-new' : ''}"><button type="button" class="pb-box" data-s="${esc(p.status)}" data-pb-tick="${esc(p.id)}" aria-pressed="${dn}" aria-label="${dn ? T('wieder öffnen', 'reopen') : T('abhaken', 'tick off')}: ${esc(p.title)}" title="${dn ? T('wieder öffnen', 'reopen') : T('abhaken', 'tick off')}">${BX[p.status]}</button>
      <div class="flex-1 min-w-0"><div class="pb-tx">${esc(p.title)}</div>${p.body ? `<div class="pb-bd">${esc(p.body)}</div>` : ''}<div class="pb-mt">${kindOf(p.kind)[0]} ${kindOf(p.kind)[1]()} · ${when(p.created_at)}${p.page ? ' · ' + esc(p.page) : ''}${dn ? ` · <span class="text-emerald-300">${T('erledigt', 'done')} ${when(p.changed_at)}</span>` : ''}</div>
        ${no ? `<div class="flex gap-2 mt-2"><input class="pb-in" data-pb-note="${esc(p.id)}" data-pbk="n${esc(p.id)}" maxlength="1000" value="${esc(v)}" placeholder="${T('Kurze Antwort an den Spieler', 'Short reply to the player')}" aria-label="${T('Antwort', 'Reply')}"><button type="button" class="pb-go" data-pb-nsave="${esc(p.id)}">${T('Senden', 'Send')}</button></div>` : p.note ? `<div class="pb-nt">${esc(p.note)}</div>` : ''}
        <div class="flex flex-wrap gap-1.5 mt-1.5">${dn ? '' : `<button type="button" class="pb-st" data-pb-work="${esc(p.id)}" aria-pressed="${p.status === 'work'}">🔧 ${T('in Arbeit', 'in progress')}</button>`}<button type="button" class="pb-st" data-pb-ntog="${esc(p.id)}" aria-expanded="${no}">✎ ${p.note ? T('Antwort ändern', 'Edit reply') : T('Antworten', 'Reply')}</button></div></div>
      <div class="pb-tl"><button type="button" data-pb-del="${esc(p.id)}" aria-label="${T('Löschen', 'Delete')}" title="${T('Löschen', 'Delete')}">🗑</button></div></div>`;
  }
  function card(g) {
    const u = ad.names.get(g.u) || {}, dn = g.all.length - g.op, L = g.L.slice().sort((a, b) => (a.status === 'done') - (b.status === 'done') || (a.status === 'done' ? byDone(a, b) : byPos(a, b))), long = L.length > 14 && !ad.fold[g.u];
    return `<section class="pb-card"><div class="pb-ch"><div class="flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs text-slate-400 truncate">👤 <b class="text-slate-200">${esc(nameOf(g.u))}</b>${u.governor_id ? ` <span class="tabular-nums">${esc(u.governor_id)}</span>` : ''}${g.u === me() ? ` · ${T('du', 'you')}` : ''}</div><h3 class="font-semibold text-gold-200 text-lg leading-tight truncate">${esc(titleOf(g.u) || T('Liste ohne Titel', 'List without a title'))}</h3></div>${num(g.nw)}</div>${bar(dn, g.all.length)}</div><div class="p-1.5">${(long ? L.slice(0, 12) : L).map(aItem).join('')}${long ? `<button type="button" data-pb-fold="${esc(g.u)}" class="w-full py-2 text-xs text-slate-400 hover:text-gold-300">${T(`Alle ${L.length} zeigen`, `Show all ${L.length}`)}</button>` : ''}</div></section>`;
  }
  function render() {
    const el = root(); if (!el) return; const R_ = ad.rows || [], op = R_.filter((p) => p.status !== 'done').length, G = people();
    const tab = (k, l, c) => `<button type="button" data-pb-atab="${k}" aria-pressed="${ad.tab === k}" class="seg-btn rounded-lg px-3 py-2 text-sm font-semibold transition">${l} <span class="text-slate-500">${c}</span></button>`;
    keepFocus(el, () => {
      el.innerHTML = `<div class="flex flex-wrap items-end justify-between gap-3"><div><button type="button" data-pb-back class="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">← ${T('Zurück', 'Back')}</button><h2 class="font-display text-3xl flex items-center gap-2"><span class="text-2xl" aria-hidden="true">📝</span><span class="gold-text">${T('Listen der Spieler', 'Player lists')}</span></h2><p class="text-xs text-slate-400">${T('Jeder Spieler hat seine eigene Liste. Was du abhakst, sieht er sofort.', 'Every player has an own list. They see right away what you tick off.')}</p></div>
          <div class="flex flex-wrap items-center gap-2"><button type="button" data-pb-copy ${op ? '' : 'disabled'} class="px-3 py-2 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold disabled:opacity-40">📋 ${T('Offene als Text kopieren', 'Copy open items as text')} (${op})</button><button type="button" data-pb-reload aria-label="${T('Neu laden', 'Reload')}" class="px-3 py-2 rounded-lg border border-ink-600 text-sm hover:text-gold-300">↻</button></div></div>
        <div class="flex flex-wrap items-center gap-2"><div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${tab('open', T('Offen', 'Open'), op)}${tab('done', T('Erledigt', 'Done'), R_.length - op)}${tab('all', T('Alle', 'All'), R_.length)}</div>
          <select data-pb-akind aria-label="${T('Art', 'Kind')}" class="bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="">${T('Alle Arten', 'All kinds')}</option>${Object.keys(KIND).map((k) => `<option value="${k}" ${ad.kind === k ? 'selected' : ''}>${KIND[k][0]} ${KIND[k][1]()}</option>`).join('')}</select><input data-pb-q data-pbk="q" value="${esc(ad.q)}" placeholder="${T('Name oder Text suchen …', 'Search name or text …')}" class="w-52 bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold-500"></div>
        ${ad.err ? `<div class="panel rounded-2xl p-5 text-sm text-amber-300">⚠ ${esc(ad.err)}</div>` : ''}${ad.load && !ad.rows ? `<p class="text-sm text-slate-500 text-center py-6">⏳ ${T('Listen werden geladen …', 'Loading lists …')}</p>` : ''}
        ${ad.rows ? (G.length ? `<div class="pb-cards">${G.map(card).join('')}</div>` : `<p class="text-sm text-slate-500 text-center py-8">${ad.q || ad.kind ? T('Nichts gefunden.', 'Nothing found.') : ad.tab === 'open' ? '🎉 ' + T('Keine offenen Punkte.', 'No open items.') : T('Hier ist noch nichts.', 'Nothing here yet.')}</p>`) : ''}`;
    });
  }
  async function change(id, patch) {
    const p = (ad.rows || []).find((x) => x.id === id); if (!p) return; const old = Object.assign({}, p); Object.assign(p, patch, { changed_at: new Date().toISOString() }); if (patch.status === 'done') mark(ad.fresh, id, render); render(); recount();
    const r = await sb().from(TI).update(patch).eq('id', id).select('id,status,note,changed_at'); if (r.error || !(r.data || []).length) { Object.assign(p, old); render(); recount(); say(r.error ? errTxt(r.error) : T('Bitte neu laden.', 'Please reload.')); return; } Object.assign(p, r.data[0]); const o = own(id); if (o) Object.assign(o, r.data[0]);
  }
  async function del(id) {
    const p = (ad.rows || []).find((x) => x.id === id); if (!p || !(await ask(T('Der Punkt verschwindet auch aus der Liste des Spielers.', 'The item also disappears from the player’s list.'), T(`„${p.title}“ löschen?`, `Delete “${p.title}”?`), T('Löschen', 'Delete')))) return;
    const r = await sb().from(TI).delete().eq('id', id); if (r.error) { say(errTxt(r.error)); return; } ad.rows = ad.rows.filter((x) => x.id !== id); render(); recount();
  }
  function listText() {   // je Person ein Block mit Titel, darunter die offenen Punkte
    const G = new Map(); for (const p of (ad.rows || []).filter((x) => x.status !== 'done')) { if (!G.has(p.user_id)) G.set(p.user_id, []); G.get(p.user_id).push(p); } let n = 0;
    return [...G.entries()].map(([u, L]) => `${nameOf(u)}${titleOf(u) ? ` – ${titleOf(u)}` : ''}\n${L.sort(byPos).map((p) => `${++n}. ${kindOf(p.kind)[0]} ${p.title}${p.status === 'work' ? ` (${SN.work()})` : ''}${p.body ? ': ' + p.body.replace(/\s+/g, ' ').trim() : ''}${p.page ? ` [${p.page}]` : ''}`).join('\n')}`).join('\n\n');
  }
  async function copy(b) {
    const t = listText(); if (!t) return; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { /* egal */ } a.remove(); }
    const o = b.textContent; b.textContent = ok ? '✓ ' + T('kopiert', 'copied') : T('Kopieren nicht möglich', 'Copy not possible'); setTimeout(() => { if (b.isConnected) b.textContent = o; }, 1800);
  }
  const saveNote = (id) => { const v = (ad.rep[id] != null ? ad.rep[id] : '').trim(), p = (ad.rows || []).find((x) => x.id === id); delete ad.rep[id]; ad.note = null; if (!p || v === (p.note || '')) { render(); return; } change(id, { note: v || null }); };
  const saveEdit = () => { const id = st.edit, t = st.et.trim(); if (t.length < 2) return; st.edit = null; patchOwn(id, { title: t, body: st.ed.trim(), kind: st.ek }); };

  // ---------- Bedienung ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-pb-fab],[data-pb-win] button,#menuPost,#postboxView button'); if (!t) return; const d = t.dataset;
    if (t.id === 'menuPost') { window.Rok && window.Rok.closeUserMenu && window.Rok.closeUserMenu(); const m = document.getElementById('userMenu'); if (m) m.classList.add('hidden'); if (adm()) openInbox(); else toggle(true); return; }
    if ('pbFab' in d) { toggle(!st.open); return; }
    if ('pbClose' in d) { toggle(false); return; }
    if ('pbInbox' in d) { openInbox(); return; }
    if ('pbAdd' in d) { add([[st.t.trim(), st.d.trim()]]); return; }
    if (d.pbKind) { st.kind = d.pbKind; keep(); paintWin(true); return; }
    if ('pbDet' in d) { st.det = !st.det; if (!st.det) st.d = ''; keep(); paintWin(); const f = win.querySelector(st.det ? '[data-pb-d]' : '[data-pb-t]'); if (f) f.focus(); return; }
    if ('pbOld' in d) { st.old = !st.old; paintWin(); return; }
    if (d.pbMv) { const [id, x] = d.pbMv.split('|'); move(id, +x); return; }
    if (d.pbE) { const p = own(d.pbE); if (p) { st.edit = p.id; st.et = p.title; st.ed = p.body; st.ek = p.kind; paintWin(); const f = win.querySelector('[data-pb-et]'); if (f) f.focus(); } return; }
    if (d.pbEk) { st.ek = d.pbEk; paintWin(); return; }
    if ('pbEx' in d) { st.edit = null; paintWin(); return; }
    if ('pbEs' in d) { saveEdit(); return; }
    if (d.pbX) { delOwn(d.pbX); return; }
    if (d.pbAtab) { ad.tab = d.pbAtab; render(); return; }
    if ('pbReload' in d) { loadAll(); return; }
    if ('pbCopy' in d) { copy(t); return; }
    if (d.pbTick) { const p = ad.rows.find((x) => x.id === d.pbTick); if (p) change(p.id, { status: p.status === 'done' ? 'neu' : 'done' }); return; }
    if (d.pbWork) { const p = ad.rows.find((x) => x.id === d.pbWork); if (p) change(p.id, { status: p.status === 'work' ? 'neu' : 'work' }); return; }
    if (d.pbNtog) { ad.note = ad.note === d.pbNtog ? null : d.pbNtog; render(); const f = root().querySelector('[data-pb-note]'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } return; }
    if (d.pbNsave) { saveNote(d.pbNsave); return; }
    if (d.pbFold) { ad.fold[d.pbFold] = true; render(); return; }
    if (d.pbDel) { del(d.pbDel); return; }
    if ('pbBack' in d) { const R = window.Rok, v = (R.navStack || []).filter((x) => x !== 'postbox').pop() || 'feed'; R.navBack = true; R.goView(v); setTimeout(liveCtl, 50); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target; if (!t.matches) return;
    if (t.matches('[data-pb-t]')) { st.t = t.value; keep(); const b = win.querySelector('[data-pb-add]'); if (b) b.disabled = st.busy || st.t.trim().length < 2; return; }
    if (t.matches('[data-pb-d]')) { st.d = t.value; keep(); return; }
    if (t.matches('[data-pb-title]')) { st.title = t.value; saveTitle(); return; }
    if (t.matches('[data-pb-et]')) { st.et = t.value; return; } if (t.matches('[data-pb-ed]')) { st.ed = t.value; return; }
    if (t.matches('[data-pb-note]')) { ad.rep[t.dataset.pbNote] = t.value; return; }
    if (t.matches('[data-pb-q]')) { ad.q = t.value; render(); }
  });
  document.addEventListener('paste', (e) => { const t = e.target; if (!t.matches || !t.matches('[data-pb-t]')) return; const x = (e.clipboardData && e.clipboardData.getData('text')) || ''; if (!/\n/.test(x.trim())) return; const L = parse(x).slice(0, 50); if (L.length < 2) return; e.preventDefault(); const pre = st.t.trim(); if (pre) L[0] = (pre + ' ' + L[0]).slice(0, MT); add(L.map((z) => [z, ''])); });
  document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('[data-pb-akind]')) { ad.kind = e.target.value; render(); } });
  document.addEventListener('keydown', (e) => {
    const t = e.target; if (e.key === 'Enter' && t.matches && !e.isComposing) { if (t.matches('[data-pb-t]')) { e.preventDefault(); if (st.t.trim().length >= 2) add([[st.t.trim(), st.d.trim()]]); return; } if (t.matches('[data-pb-title]')) { e.preventDefault(); t.blur(); return; } if (t.matches('[data-pb-et]')) { e.preventDefault(); saveEdit(); return; } if (t.matches('[data-pb-note]')) { e.preventDefault(); saveNote(t.dataset.pbNote); return; } }
    if (e.key === 'Escape' && st.open && win && (win.contains(document.activeElement) || document.activeElement === document.body)) { e.stopPropagation(); if (st.edit) { st.edit = null; paintWin(); } else toggle(false); }
  });
  window.addEventListener('langchange', () => { if (st.open) paintWin(); else paintFab(); if (root() && !root().classList.contains('hidden')) render(); });
  document.addEventListener('rok:view', () => { ensureView(); if (st.open) st.page = where(); setTimeout(liveCtl, 50); });
  document.addEventListener('rok:access', () => { ensureView(); st.items = null; count(); if (st.open) loadOwn(); });
  window.RokPost = { open: () => toggle(true), where };
})();
