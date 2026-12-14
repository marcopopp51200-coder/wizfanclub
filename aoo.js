// Wiz fan Club – AOO (Ark of Osiris)
// Eigene Hauptseite, Knopf oben in der Mitte direkt neben „My Kingdom“.
// Reiter: 📋 Plan (Google-Slides-Plan eingebettet, aktualisiert sich automatisch) · 🎬 Spiele (entschlüsselte Aufzeichnungen aus save/abrecords → aoo-games.json)
// Eigenständig: hängt sich nach dem Start von scanner.js (window.Rok) selbst ein – scanner.js muss nicht geändert werden.
(function () {
  'use strict';

  // ---------- Einstellungen ----------
  // Aktueller AOO-Plan (Google Slides). Neuer Link jede Woche? → nur diese ID austauschen.
  const PLAN_ID = '1Aex6iogRE-642ZLOnsaBseCQixx5deFicFtwj-QYvUM';
  const GAMES_URL = 'aoo-games.json';

  const I18N = {
    de: {
      tab: 'AOO', title: 'AOO – Ark of Osiris',
      tPlan: '📋 Plan', tGames: '🎬 Spiele',
      planHint: 'Der Plan kommt direkt aus Google Slides – ändert ihn jemand dort, ist er hier nach dem Neuladen automatisch aktuell.',
      openNew: 'In neuem Tab öffnen ↗', reload: '↻ Neu laden',
      gamesHint: 'Aus den Aufzeichnungen im Spiel (save/abrecords) entschlüsselt.',
      loading: 'Lade Spiele …', none: 'Noch keine Spiele vorhanden.', loadErr: 'Die Spieldaten (aoo-games.json) konnten nicht geladen werden.',
      win: 'Sieg', score: 'Punkte', kingdom: 'Königreich', players: 'Spieler', mvp: 'MVP', duration: 'Dauer', min: 'Min.',
      partial: 'Nur Ausschnitt aufgezeichnet', partialText: (a, b) => `Aufgezeichnet nur Minute ${a}–${b} – Punkte = Zwischenstand, keine Endstatistik.`,
      interim: 'Zwischenstand', all: 'Alle', search: 'Spieler suchen …', show: 'Spieler anzeigen', hide: 'Spieler ausblenden',
      cName: 'Spieler', cKp: 'Kill-Punkte', cKills: 'Getötet', cLost: 'Erlittene KP', cHealed: 'Geheilt', cBattles: 'Kämpfe',
      guess: 'Hinweis: Punkte, Sieger und Namen sind sicher – die Spalten in der Tabelle sind vorläufig zugeordnet. Bitte einmal mit dem Ergebnis-Bildschirm im Spiel vergleichen.',
      seen: 'Gesichtete Spieler'
    },
    en: {
      tab: 'AOO', title: 'AOO – Ark of Osiris',
      tPlan: '📋 Plan', tGames: '🎬 Games',
      planHint: 'The plan comes straight from Google Slides – if someone changes it there, it is up to date here after reloading.',
      openNew: 'Open in new tab ↗', reload: '↻ Reload',
      gamesHint: 'Decoded from the in-game recordings (save/abrecords).',
      loading: 'Loading games …', none: 'No games yet.', loadErr: 'The game data (aoo-games.json) could not be loaded.',
      win: 'Win', score: 'Points', kingdom: 'Kingdom', players: 'Players', mvp: 'MVP', duration: 'Duration', min: 'min',
      partial: 'Only a part was recorded', partialText: (a, b) => `Only minutes ${a}–${b} were recorded – points are an interim score, no final stats.`,
      interim: 'Interim score', all: 'All', search: 'Search player …', show: 'Show players', hide: 'Hide players',
      cName: 'Player', cKp: 'Kill points', cKills: 'Killed', cLost: 'KP taken', cHealed: 'Healed', cBattles: 'Battles',
      guess: 'Note: points, winner and names are certain – the table columns are a preliminary mapping. Please compare once with the result screen in the game.',
      seen: 'Players seen'
    }
  };
  const lang = () => { try { return localStorage.getItem('lang') === 'en' ? 'en' : 'de'; } catch (e) { return 'de'; } };
  const T = () => I18N[lang()];
  const loc = () => (lang() === 'en' ? 'en-US' : 'de-DE');
  const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString(loc()) : '–');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dt = (ms) => new Date(ms).toLocaleString(loc(), { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  let rootEl = null;
  let sub = 'plan';                  // 'plan' | 'games'
  let games = null, gamesErr = false, gamesLoading = false;
  const open = {};                   // Spiel-ID → Spielerliste offen
  const sortBy = {};                 // Spiel-ID → Spalte
  const filt = {};                   // Spiel-ID → { ally, q }
  try { sub = localStorage.getItem('aoo_sub') === 'games' ? 'games' : 'plan'; } catch (e) {}

  function loadGames() {
    if (gamesLoading) return; gamesLoading = true; gamesErr = false;
    fetch(GAMES_URL + '?v=' + Date.now()).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((d) => { games = (d && d.games) || []; })
      .catch(() => { gamesErr = true; games = null; })
      .finally(() => { gamesLoading = false; render(); });
  }

  // ---------- Plan ----------
  function planHtml(t) {
    const src = `https://docs.google.com/presentation/d/${PLAN_ID}/embed?start=false&loop=false&delayms=60000&rm=minimal`;
    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs text-slate-400">${t.planHint}</p>
        <div class="flex gap-2">
          <button type="button" data-aoo-reload class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.reload}</button>
          <a href="https://docs.google.com/presentation/d/${PLAN_ID}/view" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.openNew}</a>
        </div>
      </div>
      <div class="panel rounded-2xl p-1.5 sm:p-2">
        <div class="relative w-full overflow-hidden rounded-xl bg-ink-950" style="padding-top:59.3%">
          <iframe data-aoo-frame src="${src}" class="absolute inset-0 w-full h-full" frameborder="0" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true" loading="lazy" title="AOO Plan"></iframe>
        </div>
      </div>`;
  }

  // ---------- Spiele ----------
  const COLS = [['kp', 'cKp'], ['kills', 'cKills'], ['kp_lost', 'cLost'], ['healed', 'cHealed'], ['battles', 'cBattles']];

  function allyBadge(a, g, t) {
    const won = g.complete && g.winner === a.id;
    return `<div class="flex-1 min-w-0 rounded-xl border ${won ? 'border-gold-400/70 bg-gold-500/10' : 'border-ink-700 bg-ink-950/60'} p-3">
      <div class="flex items-center gap-2 min-w-0">
        <span class="text-xs font-bold px-1.5 py-0.5 rounded bg-ink-800 border border-ink-600 text-slate-200" translate="no">${esc(a.tag)}</span>
        <span class="font-semibold text-slate-100 truncate" translate="no">${esc(a.name)}</span>
        ${won ? `<span class="ml-auto shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950">🏆 ${t.win}</span>` : ''}
      </div>
      <div class="mt-1 text-[11px] text-slate-400">${t.kingdom} ${esc(a.kingdom)}</div>
      <div class="mt-1 font-display text-2xl ${won ? 'text-gold-300' : 'text-slate-200'} tabular-nums">${fmt(a.score)}</div>
      ${g.complete ? `<div class="text-[11px] text-slate-400">${t.cKp}: <b class="text-slate-200 tabular-nums">${fmt(a.kp)}</b></div>` : `<div class="text-[11px] text-amber-300/80">${t.interim}</div>`}
    </div>`;
  }

  function playerTable(g, t) {
    const f = filt[g.id] || { ally: 0, q: '' };
    const col = sortBy[g.id] || 'kp';
    const tagOf = Object.fromEntries(g.alliances.map((a) => [a.id, a.tag]));
    let rows = g.players.filter((p) => (!f.ally || p.alliance === f.ally) && (!f.q || String(p.name).toLowerCase().includes(f.q.toLowerCase())));
    rows = rows.slice().sort((a, b) => (b[col] || 0) - (a[col] || 0));
    const ctl = `<div class="flex flex-wrap items-center gap-2 mb-2">
      <div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700">
        ${[[0, t.all]].concat(g.alliances.map((a) => [a.id, a.tag])).map(([id, l]) => `<button type="button" data-aoo-ally="${g.id}:${id}" aria-pressed="${f.ally === id}" class="seg-btn rounded-md px-3 py-1 text-xs font-semibold" translate="no">${esc(l)}</button>`).join('')}
      </div>
      <input data-aoo-q="${g.id}" value="${esc(f.q)}" placeholder="${t.search}" class="flex-1 min-w-[10rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm focus:outline-none focus:border-gold-500/60">
    </div>`;
    if (!g.complete) {
      return ctl + `<div class="text-xs text-slate-400 mb-1">${t.seen}: ${rows.length}</div>
        <div class="flex flex-wrap gap-1.5">${rows.sort((a, b) => String(a.name).localeCompare(String(b.name))).map((p) => `<span class="px-2 py-1 rounded-lg bg-ink-950 border border-ink-700 text-xs" translate="no"><span class="text-slate-500">${esc(tagOf[p.alliance] || '')}</span> ${esc(p.name)}</span>`).join('')}</div>`;
    }
    const th = (k, l) => `<th class="py-2 px-2 text-right font-medium whitespace-nowrap"><button type="button" data-aoo-sort="${g.id}:${k}" class="hover:text-gold-300 ${col === k ? 'text-gold-300' : ''}">${l}${col === k ? ' ▾' : ''}</button></th>`;
    return ctl + `<div class="overflow-x-auto">
      <table class="w-full text-sm border-separate border-spacing-y-1">
        <thead class="text-[11px] uppercase tracking-wider text-slate-400"><tr>
          <th class="py-2 px-2 text-left font-medium w-8">#</th>
          <th class="py-2 px-2 text-left font-medium">${t.cName}</th>
          ${COLS.map(([k, l]) => th(k, t[l])).join('')}
        </tr></thead>
        <tbody>${rows.map((p, i) => `<tr class="bg-ink-950/60 ${g.mvp && g.mvp.id === p.id ? 'ring-1 ring-gold-500/50' : ''}">
          <td class="py-1.5 px-2 rounded-l-lg text-slate-500 tabular-nums">${i + 1}</td>
          <td class="py-1.5 px-2 whitespace-nowrap" translate="no"><span class="text-[10px] text-slate-500 mr-1">${esc(tagOf[p.alliance] || '')}</span><span class="text-slate-100">${esc(p.name)}</span>${g.mvp && g.mvp.id === p.id ? ' <span class="text-[10px] font-bold text-gold-300">MVP</span>' : ''}</td>
          ${COLS.map(([k], j) => `<td class="py-1.5 px-2 text-right tabular-nums ${j === COLS.length - 1 ? 'rounded-r-lg' : ''} ${col === k ? 'text-white font-semibold' : 'text-slate-300'}">${fmt(p[k] || 0)}</td>`).join('')}
        </tr>`).join('')}</tbody>
      </table></div>
      <p class="mt-2 text-[11px] text-slate-500">${t.guess}</p>`;
  }

  function gameCard(g, t) {
    const dur = Math.round((g.end - g.start) / 60000);
    let partial = '';
    if (!g.complete && g.recorded) {
      const a = Math.max(0, Math.floor((g.recorded[0] - g.start) / 60000)), b = Math.ceil((g.recorded[1] - g.start) / 60000);
      partial = `<div class="mt-3 text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">⚠️ <b>${t.partial}</b> – ${t.partialText(a, b)}</div>`;
    }
    const isOpen = !!open[g.id];
    return `<div class="panel rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="text-sm text-slate-300">📅 ${dt(g.start)} <span class="text-slate-500">· ${t.duration} ${dur} ${t.min}</span></div>
        ${g.mvp ? `<div class="text-xs text-slate-300">⭐ ${t.mvp}: <b class="text-gold-300" translate="no">${esc(g.mvp.name)}</b></div>` : ''}
      </div>
      <div class="flex flex-col sm:flex-row gap-2 sm:items-stretch">
        ${allyBadge(g.alliances[0], g, t)}
        <div class="self-center font-display text-slate-500 text-sm">VS</div>
        ${allyBadge(g.alliances[1], g, t)}
      </div>
      ${partial}
      <button type="button" data-aoo-open="${g.id}" class="mt-3 w-full px-3 py-2 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-sm">👥 ${isOpen ? t.hide : t.show} (${g.players.length})</button>
      ${isOpen ? `<div class="mt-3">${playerTable(g, t)}</div>` : ''}
    </div>`;
  }

  function gamesHtml(t) {
    if (!games && !gamesErr) { loadGames(); return `<div class="py-12 text-center text-sm text-slate-400">${t.loading}</div>`; }
    if (gamesErr) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.loadErr}</div>`;
    if (!games.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.none}</div>`;
    return `<p class="text-xs text-slate-400">${t.gamesHint}</p>` + games.map((g) => gameCard(g, t)).join('');
  }

  function render() {
    if (!rootEl) return;
    const t = T();
    const btn = (k, l) => `<button type="button" data-aoo-sub="${k}" aria-pressed="${sub === k}" class="seg-btn rounded-lg px-4 py-2 text-sm font-semibold transition">${l}</button>`;
    rootEl.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 class="font-display text-3xl gold-text">🏺 ${t.title}</h2>
        <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700" role="tablist">${btn('plan', t.tPlan)}${btn('games', t.tGames)}</div>
      </div>
      <div class="space-y-4">${sub === 'plan' ? planHtml(t) : gamesHtml(t)}</div>`;
  }

  function bind(el) {
    el.addEventListener('click', (e) => {
      const s = e.target.closest('[data-aoo-sub]');
      if (s) { sub = s.dataset.aooSub; try { localStorage.setItem('aoo_sub', sub); } catch (x) {} render(); return; }
      if (e.target.closest('[data-aoo-reload]')) { const f = el.querySelector('[data-aoo-frame]'); if (f) f.src = f.src; return; }
      const o = e.target.closest('[data-aoo-open]');
      if (o) { const id = o.dataset.aooOpen; open[id] = !open[id]; render(); return; }
      const so = e.target.closest('[data-aoo-sort]');
      if (so) { const [id, k] = so.dataset.aooSort.split(':'); sortBy[id] = k; render(); return; }
      const al = e.target.closest('[data-aoo-ally]');
      if (al) { const [id, a] = al.dataset.aooAlly.split(':'); filt[id] = Object.assign({ q: '' }, filt[id], { ally: Number(a) }); render(); }
    });
    el.addEventListener('input', (e) => {
      const q = e.target.closest('[data-aoo-q]'); if (!q) return;
      const id = q.dataset.aooQ; filt[id] = Object.assign({ ally: 0 }, filt[id], { q: q.value });
      const pos = q.selectionStart; render();
      const n = el.querySelector(`[data-aoo-q="${id}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
    });
  }

  function init(R) {
    if (!R || R.__aooInit) return; R.__aooInit = true;

    // Seite anlegen (nach My Kingdom)
    let sec = document.getElementById('aooView');
    if (!sec) {
      sec = document.createElement('section'); sec.id = 'aooView'; sec.className = 'hidden space-y-6';
      const after = document.getElementById('kingdomView');
      if (after && after.parentNode) after.parentNode.insertBefore(sec, after.nextSibling); else document.body.appendChild(sec);
    }
    rootEl = sec; rootEl.setAttribute('translate', 'no');
    bind(rootEl);

    // Knopf oben in der Mitte direkt neben „My Kingdom“
    const slot = document.getElementById('kingdomSlot');
    const kTab = document.getElementById('kingdomTab');
    let tab = document.getElementById('aooTab');
    if (!tab && slot) {
      slot.classList.add('flex', 'gap-2');
      if (kTab) { kTab.classList.remove('sm:min-w-[17rem]'); kTab.classList.add('sm:min-w-[13rem]', 'flex-1', 'sm:flex-none'); }
      tab = document.createElement('button'); tab.type = 'button'; tab.id = 'aooTab';
      tab.className = 'main-tab seg-btn relative flex-1 sm:flex-none sm:min-w-[9rem] rounded-xl border border-gold-500/40 bg-ink-950 px-6 py-3.5 font-display text-lg tracking-wide text-gold-200 hover:border-gold-400 transition';
      tab.dataset.view = 'aoo'; tab.setAttribute('role', 'tab'); tab.setAttribute('aria-pressed', 'false'); tab.setAttribute('translate', 'no');
      tab.innerHTML = `🏺 <span data-aoo-tab>${T().tab}</span>`;
      if (kTab && kTab.parentNode === slot) slot.insertBefore(tab, kTab.nextSibling); else slot.appendChild(tab);
    }
    if (tab) tab.onclick = () => { R.view = 'aoo'; R.applyView && R.applyView(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

    R.VIEW_EL.aoo = 'aooView';
    if (!R.MAIN_VIEWS.includes('aoo')) R.MAIN_VIEWS.push('aoo');
    R.viewHooks.aoo = () => render();
    window.addEventListener('langchange', () => { const s = document.querySelector('[data-aoo-tab]'); if (s) s.textContent = T().tab; if (R.view === 'aoo') render(); });

    // Nach dem Neuladen wieder auf AOO landen, wenn man zuletzt dort war
    let last = null; try { last = localStorage.getItem('rok_view'); } catch (e) {}
    if (R.view === 'aoo' || last === 'aoo') { R.view = 'aoo'; R.applyView && R.applyView(); }
  }

  // ---------- Einhängen: nach dem Start von scanner.js ----------
  const tryInit = () => { if (window.Rok && window.Rok.VIEW_EL && window.Rok.viewHooks) { try { init(window.Rok); } catch (e) { console.error('Modul aoo', e); } return true; } return false; };
  if (!tryInit()) {
    const orig = window.RokApp;
    if (typeof orig === 'function') window.RokApp = function () { const r = orig.apply(this, arguments); tryInit(); return r; };
    document.addEventListener('rok:view', function once() { if (tryInit()) document.removeEventListener('rok:view', once); });
    document.addEventListener('DOMContentLoaded', () => { tryInit(); });
  }
})();
