// Wiz fan Club – AOO (Ark of Osiris)
// Eigene Hauptseite, Knopf oben in der Mitte direkt neben „My Kingdom“.
// Reiter:
//   📋 Plan    – Google-Slides-Plan eingebettet (◀ ▶, Vollbild) + rechts „Name eingeben → meine Aufgaben“ (Text über /api/aooplan)
//   👥 Spieler – Leader trägt Spieler ein (Name/ID, Märsche 1–5, Truppen), Teams A–J (2–10), Aufgabe je Marsch, Team-Übersicht
//   🗺️ Karte   – Spielfeld in 5 Lanes, Leader gibt jeder Lane ein Team, Gebäude antippen → Garnison eintragen
//   🎬 Spiele  – entschlüsselte Aufzeichnungen (aoo-games.json)
// Gemeinsamer Stand: Supabase-Tabelle aoo_state (Zeile id='main'). Bearbeiten nur Admin / feature_access 'aoo_lead'.
// Eigenständig: hängt sich nach dem Start von scanner.js (window.Rok) selbst ein – scanner.js muss nicht geändert werden.
(function () {
  'use strict';

  // ---------- Einstellungen ----------
  const PLAN_ID = '1Aex6iogRE-642ZLOnsaBseCQixx5deFicFtwj-QYvUM';   // aktueller Plan (Google Slides) – neuer Link = nur diese ID tauschen
  const GAMES_URL = 'aoo-games.json';
  const MAP_URL = 'aoo-map.jpg';
  const MAP_W = 1600, MAP_H = 1142;
  const LETTERS = 'ABCDEFGHIJ';
  const TEAM_COL = ['#60a5fa', '#f87171', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#22d3ee', '#fb923c', '#a3e635', '#e5e7eb'];
  const MTYPES = ['', 'garrison', 'rally', 'gather', 'extra'];
  const TROOPS = [['inf', '🛡️'], ['cav', '🐎'], ['arc', '🏹'], ['sie', '🪨']];

  // Gebäude (Koordinaten auf aoo-map.jpg) und ihre Lane (1 = oben rechts … 5 = unten links)
  const BLD = [
    { id: 'ob_n', k: 'ob', s: 'N', x: 850, y: 165, lane: 1 }, { id: 'ob_e', k: 'ob', s: 'O', x: 1370, y: 545, lane: 1 },
    { id: 'sol_n', k: 'sol', s: 'N', x: 1087, y: 195, lane: 1 }, { id: 'sky_e', k: 'sky', s: 'O', x: 1308, y: 345, lane: 1 },
    { id: 'oi_1', k: 'oi', s: '1', x: 550, y: 205, lane: 2 }, { id: 'da_n', k: 'da', s: 'N', x: 867, y: 365, lane: 2 },
    { id: 'sow_e', k: 'sow', s: 'O', x: 1088, y: 505, lane: 2 }, { id: 'os_2', k: 'os', s: '2', x: 1262, y: 718, lane: 2 },
    { id: 'oi_3', k: 'oi', s: '3', x: 535, y: 378, lane: 3 }, { id: 'os_1', k: 'os', s: '1', x: 993, y: 720, lane: 3 },
    { id: 'oi_2', k: 'oi', s: '2', x: 284, y: 345, lane: 4 }, { id: 'sow_w', k: 'sow', s: 'W', x: 438, y: 588, lane: 4 },
    { id: 'da_s', k: 'da', s: 'S', x: 660, y: 740, lane: 4 }, { id: 'os_3', k: 'os', s: '3', x: 997, y: 905, lane: 4 },
    { id: 'ob_w', k: 'ob', s: 'W', x: 174, y: 505, lane: 5 }, { id: 'ob_s', k: 'ob', s: 'S', x: 663, y: 960, lane: 5 },
    { id: 'sol_s', k: 'sol', s: 'S', x: 392, y: 925, lane: 5 }, { id: 'sky_w', k: 'sky', s: 'W', x: 196, y: 735, lane: 5 }
  ];
  // Lane-Grenzen (Linien wie auf der Vorlage): Punkt + Steigung
  const LINES = [{ x: 849, y: 185, k: 0.7246 }, { x: 462, y: 202, k: 0.767 }, { x: 392, y: 427, k: 0.752 }, { x: 177, y: 519, k: 0.924 }];
  const LANE_LBL = [[1480, 80], [1530, 790], [1120, 835], [45, 300], [60, 1060]];

  const I18N = {
    de: {
      tab: 'AOO', title: 'AOO – Ark of Osiris',
      tPlan: '📋 Plan', tPlayers: '👥 Spieler', tMap: '🗺️ Karte', tGames: '🎬 Spiele',
      planHint: 'Kommt direkt aus Google Slides – Änderungen sind nach „Neu laden“ da.',
      openNew: 'Neuer Tab ↗', reload: '↻ Neu laden', full: '⛶ Vollbild', exitFull: '✕ Vollbild beenden', slide: 'Folie',
      myTasks: 'Meine Aufgaben', namePh: 'Name oder Code (z. B. 3A) …', find: 'Suchen',
      planLoading: 'Plan wird gelesen …', planErr: 'Der Plan-Text konnte nicht geladen werden (Freigabe „Jeder mit dem Link“ nötig, /api/aooplan hochgeladen?).',
      notFound: 'Nichts gefunden – Schreibweise prüfen oder den Code (z. B. 3A) eingeben.', alsoIn: 'Außerdem erwähnt', pickHint: 'Namen eingeben, dann steht hier alles, was du laut Plan machen musst.',
      teams: 'Teams', addPlayer: '+ Spieler hinzufügen', name: 'Name', govId: 'ID (optional)', marches: 'Märsche', team: 'Team', none: '—',
      noTeam: 'Ohne Team', add: 'Hinzufügen', del: 'Entfernen', delQ: 'Spieler wirklich entfernen?',
      inf: 'Infanterie', cav: 'Kavallerie', arc: 'Bogen', sie: 'Belagerung', troops: 'Truppen', total: 'Gesamt',
      t_: 'offen', t_garrison: 'Garnison', t_rally: 'Rally', t_gather: 'Sammeln', t_extra: 'Extra',
      note: 'Notiz', building: 'Gebäude …', players: 'Spieler', noPlayers: 'Noch keine Spieler eingetragen.',
      readOnly: 'Nur Leader können hier etwas ändern.', saving: 'Speichert …', saved: '✓ Gespeichert', saveErr: 'Speichern fehlgeschlagen:',
      noTable: 'Die Tabelle aoo_state fehlt noch in Supabase – bitte das SQL ausführen. Bis dahin wird nur in diesem Browser gespeichert.',
      loadingState: 'Lade …', lane: 'Lane', laneTeams: 'Teams je Lane', garrison: 'Garnison', addGar: '+ Garnison', pickPlayer: 'Spieler wählen …',
      march: 'Marsch', free: 'frei', busy: 'belegt', mapHint: 'Gebäude antippen, um die Garnison zu sehen oder einzutragen.', close: 'Schließen',
      noGar: 'Noch keine Garnison.', inLane: 'aus Lane-Team', other: 'andere', limit: 'max. 5',
      loading: 'Lade Spiele …', noneG: 'Noch keine Spiele vorhanden.', loadErr: 'Die Spieldaten (aoo-games.json) konnten nicht geladen werden.',
      gamesHint: 'Aus den Aufzeichnungen im Spiel (save/abrecords) entschlüsselt.',
      win: 'Sieg', score: 'Punkte', kingdom: 'Königreich', mvp: 'MVP', duration: 'Dauer', min: 'Min.',
      partial: 'Nur Ausschnitt aufgezeichnet', partialText: (a, b) => `Aufgezeichnet nur Minute ${a}–${b} – Punkte = Zwischenstand, keine Endstatistik.`,
      interim: 'Zwischenstand', all: 'Alle', search: 'Spieler suchen …', show: 'Spieler anzeigen', hide: 'Spieler ausblenden',
      cName: 'Spieler', cKp: 'Kill-Punkte', cKills: 'Getötet', cLost: 'Erlittene KP', cHealed: 'Geheilt', cBattles: 'Kämpfe',
      guess: 'Hinweis: Punkte, Sieger und Namen sind sicher – die Spalten in der Tabelle sind vorläufig zugeordnet.', seen: 'Gesichtete Spieler',
      B: { ob: 'Obelisk', oi: 'Außenposten Iset', os: 'Außenposten Seth', sol: 'Schrein des Lebens', sow: 'Schrein des Krieges', da: 'Wüstenaltar', sky: 'Himmelsaltar' },
      dir: { N: 'Nord', O: 'Ost', S: 'Süd', W: 'West' }
    },
    en: {
      tab: 'AOO', title: 'AOO – Ark of Osiris',
      tPlan: '📋 Plan', tPlayers: '👥 Players', tMap: '🗺️ Map', tGames: '🎬 Games',
      planHint: 'Comes straight from Google Slides – changes appear after “Reload”.',
      openNew: 'New tab ↗', reload: '↻ Reload', full: '⛶ Fullscreen', exitFull: '✕ Exit fullscreen', slide: 'Slide',
      myTasks: 'My tasks', namePh: 'Name or code (e.g. 3A) …', find: 'Search',
      planLoading: 'Reading the plan …', planErr: 'The plan text could not be loaded (sharing “Anyone with the link” needed, /api/aooplan uploaded?).',
      notFound: 'Nothing found – check the spelling or enter the code (e.g. 3A).', alsoIn: 'Also mentioned', pickHint: 'Enter your name and everything you have to do according to the plan shows up here.',
      teams: 'Teams', addPlayer: '+ Add player', name: 'Name', govId: 'ID (optional)', marches: 'Marches', team: 'Team', none: '—',
      noTeam: 'No team', add: 'Add', del: 'Remove', delQ: 'Really remove this player?',
      inf: 'Infantry', cav: 'Cavalry', arc: 'Archers', sie: 'Siege', troops: 'Troops', total: 'Total',
      t_: 'open', t_garrison: 'Garrison', t_rally: 'Rally', t_gather: 'Gather', t_extra: 'Extra',
      note: 'Note', building: 'Building …', players: 'Players', noPlayers: 'No players entered yet.',
      readOnly: 'Only leaders can change things here.', saving: 'Saving …', saved: '✓ Saved', saveErr: 'Saving failed:',
      noTable: 'The table aoo_state is still missing in Supabase – please run the SQL. Until then it is only saved in this browser.',
      loadingState: 'Loading …', lane: 'Lane', laneTeams: 'Teams per lane', garrison: 'Garrison', addGar: '+ Garrison', pickPlayer: 'Choose player …',
      march: 'March', free: 'free', busy: 'taken', mapHint: 'Tap a building to see or add its garrison.', close: 'Close',
      noGar: 'No garrison yet.', inLane: 'lane team', other: 'others', limit: 'max. 5',
      loading: 'Loading games …', noneG: 'No games yet.', loadErr: 'The game data (aoo-games.json) could not be loaded.',
      gamesHint: 'Decoded from the in-game recordings (save/abrecords).',
      win: 'Win', score: 'Points', kingdom: 'Kingdom', mvp: 'MVP', duration: 'Duration', min: 'min',
      partial: 'Only a part was recorded', partialText: (a, b) => `Only minutes ${a}–${b} were recorded – points are an interim score, no final stats.`,
      interim: 'Interim score', all: 'All', search: 'Search player …', show: 'Show players', hide: 'Hide players',
      cName: 'Player', cKp: 'Kill points', cKills: 'Killed', cLost: 'KP taken', cHealed: 'Healed', cBattles: 'Battles',
      guess: 'Note: points, winner and names are certain – the table columns are a preliminary mapping.', seen: 'Players seen',
      B: { ob: 'Obelisk', oi: 'Outpost of Iset', os: 'Outpost of Seth', sol: 'Shrine of Life', sow: 'Shrine of War', da: 'Desert Altar', sky: 'Sky Altar' },
      dir: { N: 'North', O: 'East', S: 'South', W: 'West' }
    }
  };
  const lang = () => { try { return localStorage.getItem('lang') === 'en' ? 'en' : 'de'; } catch (e) { return 'de'; } };
  const T = () => I18N[lang()];
  const loc = () => (lang() === 'en' ? 'en-US' : 'de-DE');
  const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString(loc()) : '–');
  const short = (n) => { const a = Math.abs(n || 0); if (a >= 1e6) return (n / 1e6).toLocaleString(loc(), { maximumFractionDigits: 2 }) + 'M'; if (a >= 1e3) return (n / 1e3).toLocaleString(loc(), { maximumFractionDigits: 1 }) + 'K'; return String(n || 0); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dt = (ms) => new Date(ms).toLocaleString(loc(), { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  // „250k“, „1,2m“, „1.5 Mio“, „300000“ → Zahl
  function parseNum(v) {
    let s = String(v == null ? '' : v).trim().toLowerCase().replace(/\s/g, '');
    if (!s) return 0;
    let mul = 1;
    if (/(m|mio)$/.test(s)) { mul = 1e6; s = s.replace(/(mio|m)$/, ''); } else if (/k$/.test(s)) { mul = 1e3; s = s.slice(0, -1); }
    if (mul > 1) s = s.replace(',', '.'); else s = s.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
    const n = parseFloat(s);
    return Number.isFinite(n) ? Math.max(0, Math.round(n * mul)) : 0;
  }
  const bName = (b, t) => `${t.B[b.k]} ${t.dir[b.s] || b.s}`;
  const teamCol = (L) => TEAM_COL[LETTERS.indexOf(L)] || '#94a3b8';

  let R0 = null, rootEl = null;
  let sub = LS.get('aoo_sub', 'plan'); if (!['plan', 'players', 'map', 'games'].includes(sub)) sub = 'plan';

  // =====================================================================
  //  Gemeinsamer Stand (Supabase aoo_state)
  // =====================================================================
  const blank = () => ({ v: 1, teams: 2, players: [], lanes: {} });
  let st = null, stLoading = false, stErr = null, noTable = false, isLead = false, saveTimer = null, saveState = '', dirty = false;
  const db = () => (window.RokAuth && window.RokAuth.db ? window.RokAuth.db() : null);
  function norm(s) {
    s = Object.assign(blank(), s || {});
    s.teams = Math.min(10, Math.max(2, s.teams | 0 || 2));
    s.players = (s.players || []).map((p) => {
      const n = Math.min(5, Math.max(1, p.marches | 0 || 1));
      const m = Array.from({ length: 5 }, (_, i) => Object.assign({ t: '', n: '', b: '' }, (p.m || [])[i] || {}));
      return { k: p.k || uid(), name: p.name || '', gid: p.gid || '', team: p.team || '', marches: n, tr: Object.assign({ inf: 0, cav: 0, arc: 0, sie: 0 }, p.tr || {}), m };
    });
    s.lanes = s.lanes || {};
    return s;
  }
  const uid = () => Math.random().toString(36).slice(2, 10);
  async function loadState(force) {
    if (stLoading || (dirty && !force)) return;
    stLoading = true;
    try {
      const sb = db();
      if (!sb) throw new Error('no db');
      const r = await sb.from('aoo_state').select('data,updated_at').eq('id', 'main').maybeSingle();
      if (r.error) throw r.error;
      noTable = false; stErr = null;
      st = norm(r.data && r.data.data);
    } catch (e) {
      const msg = String(e && (e.message || e.code) || e);
      if (/aoo_state|42P01|does not exist|schema cache/i.test(msg)) noTable = true; else stErr = msg;
      st = norm(JSON.parse(LS.get('aoo_state_local', 'null')));
    } finally {
      stLoading = false;
      if (sub === 'players' || sub === 'map') render();
    }
  }
  function changed() {
    dirty = true; saveState = 'saving';
    LS.set('aoo_state_local', JSON.stringify(st));
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 700);
    paintSave();
  }
  async function saveNow() {
    const sb = db();
    if (!sb || noTable) { dirty = false; saveState = noTable ? '' : 'saved'; paintSave(); return; }
    try {
      const uidMe = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null;
      const r = await sb.from('aoo_state').upsert({ id: 'main', data: st, updated_at: new Date().toISOString(), updated_by: uidMe });
      if (r.error) throw r.error;
      dirty = false; saveState = 'saved';
    } catch (e) {
      const msg = String(e && (e.message || e.code) || e);
      if (/aoo_state|42P01|does not exist|schema cache/i.test(msg)) { noTable = true; saveState = ''; dirty = false; render(); return; }
      saveState = 'err:' + msg;
    }
    paintSave();
  }
  function paintSave() {
    const el = rootEl && rootEl.querySelector('[data-aoo-save]'); if (!el) return;
    const t = T();
    el.textContent = saveState === 'saving' ? t.saving : saveState === 'saved' ? t.saved : saveState.startsWith('err:') ? `${t.saveErr} ${saveState.slice(4)}` : '';
    el.className = 'text-xs ' + (saveState.startsWith('err:') ? 'text-red-300' : 'text-slate-400');
  }
  function checkLead() {
    const A = window.RokAuth; if (!A) return;
    Promise.all([A.isAdmin ? A.isAdmin() : false, A.hasFeature ? A.hasFeature('aoo_lead') : false])
      .then(([a, l]) => { const v = !!(a || l); if (v !== isLead) { isLead = v; if (sub === 'players' || sub === 'map') render(); } }).catch(() => {});
  }

  // =====================================================================
  //  📋 Plan
  // =====================================================================
  let slideNo = 1, planText = null, planErr = false, planLoading = false, planQuery = LS.get('aoo_me', '');
  function loadPlan(force) {
    if (planLoading || (planText && !force)) return;
    planLoading = true; planErr = false;
    fetch('/api/aooplan?id=' + encodeURIComponent(PLAN_ID) + (force ? '&t=' + Date.now() : ''))
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((txt) => { planText = txt; })
      .catch(() => { planErr = true; })
      .finally(() => { planLoading = false; paintTasks(); });
  }
  const CODE_RE = /\b(\d{1,2})\s?([A-Da-d])\b/g;
  const isHead = (l) => l.length >= 3 && l.length <= 60 && /[A-Z]/.test(l) && l === l.toUpperCase();
  function planIndex() {
    const lines = planText.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim());
    // Blöcke: jede Zeile, die mit einem Code (1A, 12C …) beginnt und kurz ist, startet einen Block
    const blocks = {}; let cur = null;
    lines.forEach((l, i) => {
      const m = /^(\d{1,2})\s?([A-D])\b/.exec(l);
      if (m && l.length <= 40) { cur = { code: m[1] + m[2], start: i, lines: [] }; (blocks[cur.code] = blocks[cur.code] || []).push(cur); }
      if (cur) cur.lines.push(l);
    });
    // Name ↔ Code aus Zeilen wie „3A: Saif“ / „3A – Saif“ / „3A Saif“
    const names = {};
    lines.forEach((l) => {
      const re = /\b(\d{1,2}[A-D])\s*[:\-–—)]?\s*([^\s:–—][^:–—\t]{1,28}?)(?=\s{2,}|\s*$|\s+\d{1,2}[A-D]\b)/g; let m;
      while ((m = re.exec(l))) { const nm = m[2].trim(); if (nm && !/^(team|teleport|march|role)/i.test(nm)) (names[m[1]] = names[m[1]] || {})[nm] = ((names[m[1]] || {})[nm] || 0) + 1; }
    });
    return { lines, blocks, names };
  }
  function findTasks(q) {
    const idx = planIndex(); const ql = q.trim().toLowerCase();
    if (!ql) return null;
    let code = null;
    const cm = /^(\d{1,2})\s?([a-d])$/i.exec(ql);
    if (cm) code = cm[1] + cm[2].toUpperCase();
    if (!code) {
      const votes = {};
      idx.lines.forEach((l, i) => {
        if (!l.toLowerCase().includes(ql)) return;
        const near = [l, idx.lines[i - 1] || '', idx.lines[i + 1] || ''];
        near.forEach((x, j) => { let m; const re = new RegExp(CODE_RE.source, 'g'); while ((m = re.exec(x))) { const c = m[1] + m[2].toUpperCase(); votes[c] = (votes[c] || 0) + (j === 0 ? 3 : 1); } });
      });
      Object.entries(idx.names).forEach(([c, nm]) => { if (Object.keys(nm).some((n) => n.toLowerCase() === ql)) votes[c] = (votes[c] || 0) + 10; });
      const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
      if (best) code = best[0];
    }
    const main = code && idx.blocks[code] ? idx.blocks[code].slice().sort((a, b) => b.lines.length - a.lines.length)[0] : null;
    const nm = code && idx.names[code] ? Object.entries(idx.names[code]).sort((a, b) => b[1] - a[1])[0][0] : '';
    // weitere Erwähnungen (Name oder Code) außerhalb des Hauptblocks, mit Überschrift davor
    const mentions = []; let head = '';
    const tokens = [ql]; if (code) tokens.push(code.toLowerCase()); if (nm) tokens.push(nm.toLowerCase());
    idx.lines.forEach((l, i) => {
      if (isHead(l)) head = l;
      if (main && i >= main.start && i < main.start + main.lines.length) return;
      const low = l.toLowerCase();
      const hit = tokens.some((tk) => tk.length >= 2 && (tk === code?.toLowerCase() ? new RegExp('\\b' + tk + '\\b', 'i').test(l) : low.includes(tk)));
      if (hit && l.length > 1 && mentions.length < 40) mentions.push({ head, l });
    });
    if (!main && !mentions.length) return { none: true };
    return { code, name: nm, main, mentions };
  }
  function tasksHtml(t) {
    if (planLoading && !planText) return `<div class="text-sm text-slate-400 py-6 text-center">${t.planLoading}</div>`;
    if (planErr) return `<div class="text-xs text-red-300">${t.planErr}</div>`;
    if (!planText) return '';
    if (!planQuery.trim()) return `<div class="text-xs text-slate-400">${t.pickHint}</div>`;
    const r = findTasks(planQuery);
    if (!r || r.none) return `<div class="text-sm text-amber-200">${t.notFound}</div>`;
    let h = `<div class="flex items-baseline gap-2 mb-2"><span class="font-display text-2xl text-gold-300" translate="no">${esc(r.code || '')}</span><span class="font-semibold text-white" translate="no">${esc(r.name || planQuery)}</span></div>`;
    if (r.main) {
      h += `<div class="space-y-1">` + r.main.lines.slice(1).filter((l) => l).map((l) => isHead(l)
        ? `<div class="pt-2 text-[11px] font-bold uppercase tracking-wider text-gold-300">${esc(l)}</div>`
        : `<div class="text-sm text-slate-200 leading-snug">• ${esc(l)}</div>`).join('') + `</div>`;
    }
    if (r.mentions.length) {
      h += `<div class="mt-4 pt-3 border-t border-ink-700"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">${t.alsoIn}</div>` +
        r.mentions.map((m) => `<div class="text-xs text-slate-300 leading-snug py-0.5">${m.head ? `<span class="text-gold-300/80">${esc(m.head)}:</span> ` : ''}${esc(m.l)}</div>`).join('') + `</div>`;
    }
    return h;
  }
  function paintTasks() { const el = rootEl && rootEl.querySelector('[data-aoo-tasks]'); if (el) el.innerHTML = tasksHtml(T()); }
  const planSrc = () => `https://docs.google.com/presentation/d/${PLAN_ID}/embed?start=false&loop=false&delayms=60000&rm=minimal#slide=${slideNo}`;
  function planHtml(t) {
    loadPlan(false);
    const arrow = (d, s) => `<button type="button" data-aoo-slide="${d}" title="${d < 0 ? '◀' : '▶'}" class="aoo-arrow shrink-0 w-10 sm:w-12 self-stretch rounded-xl border border-ink-600 bg-ink-950/80 hover:border-gold-400 hover:text-gold-300 text-2xl grid place-items-center">${s}</button>`;
    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs text-slate-400">${t.planHint}</p>
        <div class="flex gap-2">
          <button type="button" data-aoo-reload class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.reload}</button>
          <button type="button" data-aoo-full="aooPlanWrap" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.full}</button>
          <a href="https://docs.google.com/presentation/d/${PLAN_ID}/view" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.openNew}</a>
        </div>
      </div>
      <div id="aooPlanWrap" class="aoo-fs grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-3">
        <div class="aoo-fs-main flex flex-col gap-2 min-w-0">
          <div class="flex gap-2 items-stretch flex-1 min-h-0">
            ${arrow(-1, '‹')}
            <div class="aoo-frame relative flex-1 min-w-0 overflow-hidden rounded-xl bg-ink-950 border border-ink-700">
              <div class="aoo-ratio" style="padding-top:59.3%"></div>
              <iframe data-aoo-frame src="${planSrc()}" class="absolute inset-0 w-full h-full" frameborder="0" allowfullscreen="true" title="AOO Plan"></iframe>
            </div>
            ${arrow(1, '›')}
          </div>
          <div class="flex items-center justify-center gap-3 text-xs text-slate-400">
            <span>${t.slide} <b data-aoo-slideno class="text-slate-200 tabular-nums">${slideNo}</b></span>
            <button type="button" data-aoo-fsexit class="aoo-fs-only hidden px-3 py-1 rounded-lg border border-ink-600 hover:text-gold-300">${t.exitFull}</button>
          </div>
        </div>
        <aside class="aoo-fs-side panel rounded-2xl p-4 flex flex-col min-h-0">
          <div class="font-display text-lg text-gold-300 mb-2">🧭 ${t.myTasks}</div>
          <form data-aoo-find class="flex gap-2 mb-3">
            <input data-aoo-me value="${esc(planQuery)}" placeholder="${t.namePh}" class="flex-1 min-w-0 rounded-lg bg-ink-950 border border-ink-700 px-3 py-2 text-sm focus:outline-none focus:border-gold-500/60" translate="no">
            <button class="px-3 py-2 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-sm font-semibold">${t.find}</button>
          </form>
          <div data-aoo-tasks class="overflow-y-auto min-h-0 flex-1 pr-1" style="max-height:70vh">${tasksHtml(t)}</div>
        </aside>
      </div>`;
  }

  // =====================================================================
  //  👥 Spieler
  // =====================================================================
  const sel = (attr, opts, val, dis, cls = '') => `<select ${attr} ${dis ? 'disabled' : ''} class="rounded-md bg-ink-950 border border-ink-700 px-1.5 py-1 text-xs ${cls}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const inp = (attr, val, ph, dis, cls = '') => `<input ${attr} value="${esc(val)}" placeholder="${esc(ph)}" ${dis ? 'disabled' : ''} class="rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs focus:outline-none focus:border-gold-500/60 disabled:opacity-80 ${cls}">`;
  const teamOpts = (t) => [['', t.none]].concat(LETTERS.slice(0, st.teams).split('').map((L) => [L, 'Team ' + L]));
  function teamStats(L) {
    const ps = st.players.filter((p) => p.team === L);
    const s = { n: ps.length, m: 0, types: { '': 0, garrison: 0, rally: 0, gather: 0, extra: 0 }, tr: { inf: 0, cav: 0, arc: 0, sie: 0 } };
    ps.forEach((p) => { s.m += p.marches; for (let i = 0; i < p.marches; i++) s.types[p.m[i].t || ''] = (s.types[p.m[i].t || ''] || 0) + 1; TROOPS.forEach(([k]) => { s.tr[k] += p.tr[k] || 0; }); });
    s.trTotal = TROOPS.reduce((a, [k]) => a + s.tr[k], 0);
    s.lanes = Object.entries(st.lanes).filter(([, v]) => v === L).map(([k]) => k).sort();
    return s;
  }
  function teamCard(L, t) {
    const s = teamStats(L), c = teamCol(L);
    const chip = (k, n) => `<span class="px-1.5 py-0.5 rounded bg-ink-950 border border-ink-700 ${k === '' && n ? 'text-amber-300' : 'text-slate-300'}">${t['t_' + k]} <b class="tabular-nums">${n}</b></span>`;
    return `<div class="rounded-xl border bg-ink-950/60 p-3" style="border-color:${c}66">
      <div class="flex items-center gap-2"><span class="w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-ink-950" style="background:${c}">${L}</span>
        <span class="font-semibold text-white">Team ${L}</span>${s.lanes.length ? `<span class="ml-auto text-[11px] text-slate-400">${t.lane} ${s.lanes.join(', ')}</span>` : ''}</div>
      <div class="mt-2 text-xs text-slate-300">${t.players}: <b>${s.n}</b> · ${t.marches}: <b>${s.m}</b></div>
      <div class="mt-1.5 flex flex-wrap gap-1 text-[11px]">${['garrison', 'rally', 'gather', 'extra', ''].map((k) => chip(k, s.types[k] || 0)).join('')}</div>
      <div class="mt-1.5 grid grid-cols-2 gap-x-3 text-[11px] text-slate-400">${TROOPS.map(([k, ic]) => `<span>${ic} ${t[k]}: <b class="text-slate-200 tabular-nums">${short(s.tr[k])}</b></span>`).join('')}</div>
      <div class="mt-1 text-[11px] text-slate-400">${t.total}: <b class="text-gold-300 tabular-nums">${short(s.trTotal)}</b></div>
    </div>`;
  }
  function playerRow(p, t) {
    const dis = !isLead;
    const marchOpts = [1, 2, 3, 4, 5].map((n) => [n, n]);
    const bOpts = [['', t.building]].concat(BLD.map((b) => [b.id, bName(b, t)]));
    const slots = Array.from({ length: p.marches }, (_, i) => {
      const m = p.m[i];
      return `<div class="flex flex-wrap items-center gap-1 rounded-lg bg-ink-950/70 border border-ink-700 px-1.5 py-1">
        <span class="text-[10px] font-bold text-slate-500">M${i + 1}</span>
        ${sel(`data-aoo-mt="${p.k}:${i}"`, MTYPES.map((k) => [k, t['t_' + k]]), m.t, dis, m.t ? '' : 'text-amber-300')}
        ${m.t === 'garrison' ? sel(`data-aoo-mb="${p.k}:${i}"`, bOpts, m.b, dis, 'max-w-[9.5rem]') : ''}
        ${inp(`data-aoo-mn="${p.k}:${i}"`, m.n, '+ ' + t.note, dis, 'w-24')}
      </div>`;
    }).join('');
    return `<div class="rounded-xl border border-ink-700 bg-ink-900/60 p-2.5 space-y-2">
      <div class="flex flex-wrap items-center gap-1.5">
        ${inp(`data-aoo-pf="${p.k}:name"`, p.name, t.name, dis, 'w-36 font-semibold !text-sm')}
        ${inp(`data-aoo-pf="${p.k}:gid"`, p.gid, t.govId, dis, 'w-28')}
        ${sel(`data-aoo-pf="${p.k}:team"`, teamOpts(t), p.team, dis)}
        <span class="text-[11px] text-slate-400 ml-1">${t.marches}</span>${sel(`data-aoo-pf="${p.k}:marches"`, marchOpts, p.marches, dis)}
        ${TROOPS.map(([k, ic]) => `<span class="text-xs" title="${t[k]}">${ic}</span>${inp(`data-aoo-tr="${p.k}:${k}"`, p.tr[k] ? short(p.tr[k]) : '', t[k], dis, 'w-16 text-right')}`).join('')}
        ${isLead ? `<button type="button" data-aoo-del="${p.k}" title="${t.del}" class="ml-auto px-2 py-1 rounded-md text-red-300 hover:bg-red-600 hover:text-white text-xs">✕</button>` : ''}
      </div>
      <div class="flex flex-wrap gap-1.5">${slots}</div>
    </div>`;
  }
  function playersHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    const dis = !isLead;
    const letters = LETTERS.slice(0, st.teams).split('');
    const groups = letters.map((L) => [L, st.players.filter((p) => p.team === L)]).concat([['', st.players.filter((p) => !p.team || !letters.includes(p.team))]]);
    return `
      ${noTable ? `<div class="text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">${t.noTable}</div>` : ''}
      ${!isLead ? `<div class="text-xs text-slate-400">🔒 ${t.readOnly}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-slate-300">${t.teams}:</span>
        ${sel('data-aoo-teams', [2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, `${n} (A–${LETTERS[n - 1]})`]), st.teams, dis)}
        <span data-aoo-save class="text-xs text-slate-400"></span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">${letters.map((L) => teamCard(L, t)).join('')}</div>
      ${isLead ? `<form data-aoo-add class="panel rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
        <span class="text-sm font-semibold text-gold-300 mr-1">${t.addPlayer}</span>
        <input name="name" required placeholder="${t.name}" class="w-36 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm">
        <input name="gid" placeholder="${t.govId}" class="w-28 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs">
        ${sel('name="team"', teamOpts(t), '', false)}
        <span class="text-[11px] text-slate-400">${t.marches}</span>${sel('name="marches"', [1, 2, 3, 4, 5].map((n) => [n, n]), 5, false)}
        ${TROOPS.map(([k, ic]) => `<span class="text-xs" title="${t[k]}">${ic}</span><input name="${k}" placeholder="${t[k]}" class="w-16 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs text-right">`).join('')}
        <button class="ml-auto px-3 py-1.5 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-sm font-semibold">${t.add}</button>
      </form>` : ''}
      ${st.players.length ? groups.filter(([, ps]) => ps.length).map(([L, ps]) => `
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-sm font-semibold" style="color:${L ? teamCol(L) : '#94a3b8'}">${L ? 'Team ' + L : t.noTeam} <span class="text-xs text-slate-500">(${ps.length})</span></div>
          ${ps.map((p) => playerRow(p, t)).join('')}
        </div>`).join('') : `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.noPlayers}</div>`}`;
  }

  // =====================================================================
  //  🗺️ Karte
  // =====================================================================
  let selB = null;
  const lineY = (L, x) => L.y + L.k * (x - L.x);
  function clip(poly, L, keepBelow) {
    const out = []; const ins = (p) => (keepBelow ? p[1] >= lineY(L, p[0]) : p[1] <= lineY(L, p[0]));
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ia = ins(a), ib = ins(b);
      if (ia) out.push(a);
      if (ia !== ib) { const fa = a[1] - lineY(L, a[0]), fb = b[1] - lineY(L, b[0]); const u = fa / (fa - fb); out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]); }
    }
    return out;
  }
  function lanePoly(n) {   // n = 1..5
    let p = [[0, 0], [MAP_W, 0], [MAP_W, MAP_H], [0, MAP_H]];
    if (n > 1) p = clip(p, LINES[n - 2], true);
    if (n < 5) p = clip(p, LINES[n - 1], false);
    return p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
  }
  const garOf = (bid) => { const r = []; st.players.forEach((p) => { for (let i = 0; i < p.marches; i++) if (p.m[i].t === 'garrison' && p.m[i].b === bid) r.push({ p, i }); }); return r; };
  function mapSvg(t) {
    const lanes = [1, 2, 3, 4, 5].map((n) => { const L = st.lanes[n]; return L ? `<polygon points="${lanePoly(n)}" fill="${teamCol(L)}" fill-opacity=".16"/>` : ''; }).join('');
    const lines = LINES.map((L) => `<line x1="0" y1="${lineY(L, 0)}" x2="${MAP_W}" y2="${lineY(L, MAP_W)}" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-dasharray="18 12"/>`).join('');
    const labels = LANE_LBL.map(([x, y], i) => { const L = st.lanes[i + 1]; const c = L ? teamCol(L) : '#1f2937';
      return `<g transform="translate(${x},${y})"><rect x="-38" y="-30" width="${L ? 120 : 76}" height="60" rx="14" fill="${c}" fill-opacity="${L ? .95 : .8}" stroke="#000" stroke-opacity=".3"/>
        <text x="0" y="12" text-anchor="middle" font-size="34" font-weight="800" fill="${L ? '#0b0d12' : '#fff'}">${i + 1}</text>
        ${L ? `<text x="52" y="12" text-anchor="middle" font-size="30" font-weight="800" fill="#0b0d12">${L}</text>` : ''}</g>`; }).join('');
    const blds = BLD.map((b) => { const g = garOf(b.id).length, L = st.lanes[b.lane], c = L ? teamCol(L) : '#f5c542', on = selB === b.id;
      return `<g data-aoo-b="${b.id}" class="aoo-bld" style="cursor:pointer">
        <circle cx="${b.x}" cy="${b.y - 22}" r="${on ? 52 : 44}" fill="${c}" fill-opacity="${on ? .35 : .12}" stroke="${c}" stroke-width="${on ? 6 : 4}" stroke-opacity=".9"/>
        ${g ? `<g transform="translate(${b.x + 38},${b.y - 62})"><circle r="22" fill="#f5c542" stroke="#0b0d12" stroke-width="3"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#0b0d12">${g}</text></g>` : ''}
      </g>`; }).join('');
    return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="block w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      <image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>${lanes}${lines}${blds}${labels}</svg>`;
  }
  function bldPanel(t) {
    const b = BLD.find((x) => x.id === selB); if (!b) return `<div class="text-xs text-slate-400">${t.mapHint}</div>`;
    const L = st.lanes[b.lane], gar = garOf(b.id), dis = !isLead;
    const trSum = (p) => TROOPS.reduce((a, [k]) => a + (p.tr[k] || 0), 0);
    let h = `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">${esc(bName(b, t))}</div>
      <div class="text-xs text-slate-400">${t.lane} ${b.lane}${L ? ` · <b style="color:${teamCol(L)}">Team ${L}</b>` : ''}</div></div>
      <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
      <div class="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">🛡️ ${t.garrison} (${gar.length})</div>
      <div class="mt-1 space-y-1">${gar.length ? gar.map(({ p, i }) => `<div class="flex items-center gap-2 rounded-lg bg-ink-950/70 border border-ink-700 px-2 py-1.5 text-sm">
          ${p.team ? `<span class="text-[10px] font-bold px-1 rounded text-ink-950" style="background:${teamCol(p.team)}">${p.team}</span>` : ''}
          <span class="text-slate-100 truncate" translate="no">${esc(p.name)}</span><span class="text-[11px] text-slate-500">M${i + 1}</span>
          <span class="ml-auto text-[11px] text-slate-400 tabular-nums">${short(trSum(p))}</span>
          ${isLead ? `<button type="button" data-aoo-gdel="${p.k}:${i}" class="px-1.5 rounded text-red-300 hover:bg-red-600 hover:text-white text-xs">✕</button>` : ''}
        </div>`).join('') : `<div class="text-xs text-slate-500">${t.noGar}</div>`}</div>`;
    if (!dis) {
      const lanePs = st.players.filter((p) => L && p.team === L), others = st.players.filter((p) => !(L && p.team === L));
      const optP = (p) => `<option value="${p.k}">${esc(p.name)}${p.team ? ' (' + p.team + ')' : ''}</option>`;
      h += `<form data-aoo-gadd class="mt-3 flex flex-wrap gap-1.5 items-center">
        <select name="p" required class="flex-1 min-w-[9rem] rounded-md bg-ink-950 border border-ink-700 px-2 py-1.5 text-xs">
          <option value="">${t.pickPlayer}</option>
          ${lanePs.length ? `<optgroup label="${t.inLane}">${lanePs.map(optP).join('')}</optgroup>` : ''}
          ${others.length ? `<optgroup label="${t.other}">${others.map(optP).join('')}</optgroup>` : ''}
        </select>
        <select name="m" class="rounded-md bg-ink-950 border border-ink-700 px-2 py-1.5 text-xs"></select>
        <button class="px-3 py-1.5 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-xs font-semibold">${t.addGar}</button>
      </form>`;
    }
    return h;
  }
  function fillMarchSelect(form) {
    const t = T(); const p = st.players.find((x) => x.k === fv(form, 'p')); const s = form.querySelector('[name="m"]');
    if (!p) { s.innerHTML = ''; return; }
    s.innerHTML = Array.from({ length: p.marches }, (_, i) => { const m = p.m[i]; const busy = m.t && !(m.t === 'garrison' && !m.b);
      const where = m.t === 'garrison' && m.b ? (BLD.find((b) => b.id === m.b) ? bName(BLD.find((b) => b.id === m.b), t) : '') : t['t_' + m.t];
      return `<option value="${i}" ${busy ? '' : ''}>${t.march} ${i + 1} – ${busy ? where : t.free}</option>`; }).join('');
    const firstFree = p.m.slice(0, p.marches).findIndex((m) => !m.t); if (firstFree >= 0) s.value = String(firstFree);
  }
  function mapHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    const dis = !isLead;
    return `
      ${noTable ? `<div class="text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">${t.noTable}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-slate-300">${t.laneTeams}:</span>
        ${[1, 2, 3, 4, 5].map((n) => `<label class="flex items-center gap-1 text-xs text-slate-400">${t.lane} ${n} ${sel(`data-aoo-lane="${n}"`, teamOpts(t), st.lanes[n] || '', dis)}</label>`).join('')}
        <button type="button" data-aoo-full="aooMapWrap" class="ml-auto px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.full}</button>
        <span data-aoo-save class="text-xs text-slate-400"></span>
      </div>
      <div id="aooMapWrap" class="aoo-fs grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-3">
        <div class="aoo-fs-main min-w-0"><div class="panel rounded-2xl p-1.5 overflow-hidden"><div data-aoo-map class="aoo-mapbox">${mapSvg(t)}</div></div>
          <div class="mt-2 flex justify-center"><button type="button" data-aoo-fsexit class="aoo-fs-only hidden px-3 py-1 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${t.exitFull}</button></div></div>
        <aside class="aoo-fs-side panel rounded-2xl p-4 min-h-0 overflow-y-auto" data-aoo-bpanel>${bldPanel(t)}</aside>
      </div>`;
  }
  function repaintMap() {
    const t = T();
    const m = rootEl.querySelector('[data-aoo-map]'); if (m) m.innerHTML = mapSvg(t);
    const p = rootEl.querySelector('[data-aoo-bpanel]'); if (p) p.innerHTML = bldPanel(t);
  }

  // =====================================================================
  //  🎬 Spiele (aus aoo-games.json)
  // =====================================================================
  let games = null, gamesErr = false, gamesLoading = false;
  const openG = {}, sortBy = {}, filt = {};
  function loadGames() {
    if (gamesLoading) return; gamesLoading = true; gamesErr = false;
    fetch(GAMES_URL + '?v=' + Date.now()).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((d) => { games = (d && d.games) || []; }).catch(() => { gamesErr = true; games = null; })
      .finally(() => { gamesLoading = false; if (sub === 'games') render(); });
  }
  const COLS = [['kp', 'cKp'], ['kills', 'cKills'], ['kp_lost', 'cLost'], ['healed', 'cHealed'], ['battles', 'cBattles']];
  function allyBadge(a, g, t) {
    const won = g.complete && g.winner === a.id;
    return `<div class="flex-1 min-w-0 rounded-xl border ${won ? 'border-gold-400/70 bg-gold-500/10' : 'border-ink-700 bg-ink-950/60'} p-3">
      <div class="flex items-center gap-2 min-w-0"><span class="text-xs font-bold px-1.5 py-0.5 rounded bg-ink-800 border border-ink-600 text-slate-200" translate="no">${esc(a.tag)}</span>
        <span class="font-semibold text-slate-100 truncate" translate="no">${esc(a.name)}</span>
        ${won ? `<span class="ml-auto shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950">🏆 ${t.win}</span>` : ''}</div>
      <div class="mt-1 text-[11px] text-slate-400">${t.kingdom} ${esc(a.kingdom)}</div>
      <div class="mt-1 font-display text-2xl ${won ? 'text-gold-300' : 'text-slate-200'} tabular-nums">${fmt(a.score)}</div>
      ${g.complete ? `<div class="text-[11px] text-slate-400">${t.cKp}: <b class="text-slate-200 tabular-nums">${fmt(a.kp)}</b></div>` : `<div class="text-[11px] text-amber-300/80">${t.interim}</div>`}
    </div>`;
  }
  function gameTable(g, t) {
    const f = filt[g.id] || { ally: 0, q: '' }, col = sortBy[g.id] || 'kp';
    const tagOf = Object.fromEntries(g.alliances.map((a) => [a.id, a.tag]));
    let rows = g.players.filter((p) => (!f.ally || p.alliance === f.ally) && (!f.q || String(p.name).toLowerCase().includes(f.q.toLowerCase())));
    rows = rows.slice().sort((a, b) => (b[col] || 0) - (a[col] || 0));
    const ctl = `<div class="flex flex-wrap items-center gap-2 mb-2"><div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700">
        ${[[0, t.all]].concat(g.alliances.map((a) => [a.id, a.tag])).map(([id, l]) => `<button type="button" data-aoo-ally="${g.id}:${id}" aria-pressed="${f.ally === id}" class="seg-btn rounded-md px-3 py-1 text-xs font-semibold" translate="no">${esc(l)}</button>`).join('')}</div>
      <input data-aoo-q="${g.id}" value="${esc(f.q)}" placeholder="${t.search}" class="flex-1 min-w-[10rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm focus:outline-none focus:border-gold-500/60"></div>`;
    if (!g.complete) return ctl + `<div class="text-xs text-slate-400 mb-1">${t.seen}: ${rows.length}</div><div class="flex flex-wrap gap-1.5">${rows.sort((a, b) => String(a.name).localeCompare(String(b.name))).map((p) => `<span class="px-2 py-1 rounded-lg bg-ink-950 border border-ink-700 text-xs" translate="no"><span class="text-slate-500">${esc(tagOf[p.alliance] || '')}</span> ${esc(p.name)}</span>`).join('')}</div>`;
    const th = (k, l) => `<th class="py-2 px-2 text-right font-medium whitespace-nowrap"><button type="button" data-aoo-sort="${g.id}:${k}" class="hover:text-gold-300 ${col === k ? 'text-gold-300' : ''}">${l}${col === k ? ' ▾' : ''}</button></th>`;
    return ctl + `<div class="overflow-x-auto"><table class="w-full text-sm border-separate border-spacing-y-1">
      <thead class="text-[11px] uppercase tracking-wider text-slate-400"><tr><th class="py-2 px-2 text-left font-medium w-8">#</th><th class="py-2 px-2 text-left font-medium">${t.cName}</th>${COLS.map(([k, l]) => th(k, t[l])).join('')}</tr></thead>
      <tbody>${rows.map((p, i) => `<tr class="bg-ink-950/60 ${g.mvp && g.mvp.id === p.id ? 'ring-1 ring-gold-500/50' : ''}">
        <td class="py-1.5 px-2 rounded-l-lg text-slate-500 tabular-nums">${i + 1}</td>
        <td class="py-1.5 px-2 whitespace-nowrap" translate="no"><span class="text-[10px] text-slate-500 mr-1">${esc(tagOf[p.alliance] || '')}</span><span class="text-slate-100">${esc(p.name)}</span>${g.mvp && g.mvp.id === p.id ? ' <span class="text-[10px] font-bold text-gold-300">MVP</span>' : ''}</td>
        ${COLS.map(([k], j) => `<td class="py-1.5 px-2 text-right tabular-nums ${j === COLS.length - 1 ? 'rounded-r-lg' : ''} ${col === k ? 'text-white font-semibold' : 'text-slate-300'}">${fmt(p[k] || 0)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="mt-2 text-[11px] text-slate-500">${t.guess}</p>`;
  }
  function gameCard(g, t) {
    const dur = Math.round((g.end - g.start) / 60000); let partial = '';
    if (!g.complete && g.recorded) { const a = Math.max(0, Math.floor((g.recorded[0] - g.start) / 60000)), b = Math.ceil((g.recorded[1] - g.start) / 60000); partial = `<div class="mt-3 text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">⚠️ <b>${t.partial}</b> – ${t.partialText(a, b)}</div>`; }
    const isOpen = !!openG[g.id];
    return `<div class="panel rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3"><div class="text-sm text-slate-300">📅 ${dt(g.start)} <span class="text-slate-500">· ${t.duration} ${dur} ${t.min}</span></div>
        ${g.mvp ? `<div class="text-xs text-slate-300">⭐ ${t.mvp}: <b class="text-gold-300" translate="no">${esc(g.mvp.name)}</b></div>` : ''}</div>
      <div class="flex flex-col sm:flex-row gap-2 sm:items-stretch">${allyBadge(g.alliances[0], g, t)}<div class="self-center font-display text-slate-500 text-sm">VS</div>${allyBadge(g.alliances[1], g, t)}</div>
      ${partial}
      <button type="button" data-aoo-open="${g.id}" class="mt-3 w-full px-3 py-2 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-sm">👥 ${isOpen ? t.hide : t.show} (${g.players.length})</button>
      ${isOpen ? `<div class="mt-3">${gameTable(g, t)}</div>` : ''}</div>`;
  }
  function gamesHtml(t) {
    if (!games && !gamesErr) { loadGames(); return `<div class="py-12 text-center text-sm text-slate-400">${t.loading}</div>`; }
    if (gamesErr) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.loadErr}</div>`;
    if (!games.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.noneG}</div>`;
    return `<p class="text-xs text-slate-400">${t.gamesHint}</p>` + games.map((g) => gameCard(g, t)).join('');
  }

  // =====================================================================
  //  Seite
  // =====================================================================
  function render() {
    if (!rootEl) return;
    const t = T();
    const btn = (k, l) => `<button type="button" data-aoo-sub="${k}" aria-pressed="${sub === k}" class="seg-btn rounded-lg px-3 sm:px-4 py-2 text-sm font-semibold transition whitespace-nowrap">${l}</button>`;
    const body = sub === 'plan' ? planHtml(t) : sub === 'players' ? playersHtml(t) : sub === 'map' ? mapHtml(t) : gamesHtml(t);
    rootEl.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 class="font-display text-3xl gold-text">🏺 ${t.title}</h2>
        <div class="grid grid-cols-4 gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 max-w-full overflow-x-auto" role="tablist">${btn('plan', t.tPlan)}${btn('players', t.tPlayers)}${btn('map', t.tMap)}${btn('games', t.tGames)}</div>
      </div>
      <div class="space-y-4">${body}</div>`;
    paintSave();
  }

  const fv = (f, n) => { const x = f.querySelector(`[name="${n}"]`); return x ? x.value : ''; };
  function findP(k) { return st && st.players.find((p) => p.k === k); }
  function bind(el) {
    el.addEventListener('click', (e) => {
      const s = e.target.closest('[data-aoo-sub]');
      if (s) { sub = s.dataset.aooSub; LS.set('aoo_sub', sub); if (sub === 'players' || sub === 'map') loadState(false); render(); return; }
      if (e.target.closest('[data-aoo-reload]')) { const f = el.querySelector('[data-aoo-frame]'); if (f) { f.src = 'about:blank'; setTimeout(() => { f.src = planSrc(); }, 50); } loadPlan(true); return; }
      const sl = e.target.closest('[data-aoo-slide]');
      if (sl) { slideNo = Math.max(1, slideNo + Number(sl.dataset.aooSlide)); const f = el.querySelector('[data-aoo-frame]'); if (f) f.src = planSrc(); const n = el.querySelector('[data-aoo-slideno]'); if (n) n.textContent = slideNo; return; }
      const fs = e.target.closest('[data-aoo-full]');
      if (fs) { const w = document.getElementById(fs.dataset.aooFull); if (w && w.requestFullscreen) w.requestFullscreen().catch(() => {}); else if (w && w.webkitRequestFullscreen) w.webkitRequestFullscreen(); return; }
      if (e.target.closest('[data-aoo-fsexit]')) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; }
      // Karte
      const b = e.target.closest('[data-aoo-b]');
      if (b) { selB = b.dataset.aooB; repaintMap(); return; }
      if (e.target.closest('[data-aoo-bclose]')) { selB = null; repaintMap(); return; }
      const gd = e.target.closest('[data-aoo-gdel]');
      if (gd && isLead) { const [k, i] = gd.dataset.aooGdel.split(':'); const p = findP(k); if (p) { p.m[i] = { t: '', n: '', b: '' }; changed(); repaintMap(); } return; }
      // Spieler
      const d = e.target.closest('[data-aoo-del]');
      if (d && isLead) { if (!confirm(T().delQ)) return; st.players = st.players.filter((p) => p.k !== d.dataset.aooDel); changed(); render(); return; }
      // Spiele
      const o = e.target.closest('[data-aoo-open]'); if (o) { openG[o.dataset.aooOpen] = !openG[o.dataset.aooOpen]; render(); return; }
      const so = e.target.closest('[data-aoo-sort]'); if (so) { const [id, k] = so.dataset.aooSort.split(':'); sortBy[id] = k; render(); return; }
      const al = e.target.closest('[data-aoo-ally]'); if (al) { const [id, a] = al.dataset.aooAlly.split(':'); filt[id] = Object.assign({ q: '' }, filt[id], { ally: Number(a) }); render(); }
    });
    el.addEventListener('submit', (e) => {
      const f = e.target;
      if (f.matches('[data-aoo-find]')) { e.preventDefault(); planQuery = f.querySelector('[data-aoo-me]').value; LS.set('aoo_me', planQuery); paintTasks(); return; }
      if (f.matches('[data-aoo-add]') && isLead) {
        e.preventDefault();
        const name = fv(f, 'name').trim(); if (!name) return;
        const tr = {}; TROOPS.forEach(([k]) => { tr[k] = parseNum(fv(f, k)); });
        st.players.push(norm({ players: [{ name, gid: fv(f, 'gid').trim(), team: fv(f, 'team'), marches: Number(fv(f, 'marches')), tr }] }).players[0]);
        changed(); render();
        const n = el.querySelector('[data-aoo-add] [name="name"]'); if (n) n.focus();
        return;
      }
      if (f.matches('[data-aoo-gadd]') && isLead) {
        e.preventDefault();
        const p = findP(fv(f, 'p')); if (!p || !selB) return;
        const i = Number(fv(f, 'm')) || 0;
        p.m[i] = { t: 'garrison', b: selB, n: p.m[i].n || '' };
        changed(); repaintMap();
      }
    });
    el.addEventListener('change', (e) => {
      const x = e.target;
      if (x.matches('[data-aoo-gadd] [name="p"]')) { fillMarchSelect(x.form); return; }
      if (!st || !isLead) return;
      if (x.matches('[data-aoo-teams]')) { st.teams = Number(x.value); changed(); render(); return; }
      if (x.matches('[data-aoo-lane]')) { st.lanes[x.dataset.aooLane] = x.value; if (!x.value) delete st.lanes[x.dataset.aooLane]; changed(); repaintMap(); return; }
      if (x.dataset.aooPf) {
        const [k, f] = x.dataset.aooPf.split(':'); const p = findP(k); if (!p) return;
        p[f] = f === 'marches' ? Math.min(5, Math.max(1, Number(x.value))) : x.value.trim();
        changed(); if (f === 'team' || f === 'marches') render(); return;
      }
      if (x.dataset.aooTr) { const [k, f] = x.dataset.aooTr.split(':'); const p = findP(k); if (!p) return; p.tr[f] = parseNum(x.value); x.value = p.tr[f] ? short(p.tr[f]) : ''; changed(); refreshCards(); return; }
      if (x.dataset.aooMt) { const [k, i] = x.dataset.aooMt.split(':'); const p = findP(k); if (!p) return; p.m[i].t = x.value; if (x.value !== 'garrison') p.m[i].b = ''; changed(); render(); return; }
      if (x.dataset.aooMb) { const [k, i] = x.dataset.aooMb.split(':'); const p = findP(k); if (!p) return; p.m[i].b = x.value; changed(); return; }
      if (x.dataset.aooMn) { const [k, i] = x.dataset.aooMn.split(':'); const p = findP(k); if (!p) return; p.m[i].n = x.value.trim(); changed(); }
    });
    el.addEventListener('input', (e) => {
      const q = e.target.closest('[data-aoo-q]'); if (!q) return;
      const id = q.dataset.aooQ; filt[id] = Object.assign({ ally: 0 }, filt[id], { q: q.value });
      const pos = q.selectionStart; render();
      const n = el.querySelector(`[data-aoo-q="${id}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
    });
  }
  function refreshCards() {   // Team-Karten neu, ohne die Eingabefelder zu stören
    const t = T(); const grid = rootEl.querySelector('[data-aoo-teams]')?.closest('div')?.nextElementSibling;
    if (grid) grid.innerHTML = LETTERS.slice(0, st.teams).split('').map((L) => teamCard(L, t)).join('');
  }

  function injectCss() {
    if (document.getElementById('aoo-css')) return;
    const s = document.createElement('style'); s.id = 'aoo-css';
    s.textContent = `.aoo-fs:fullscreen{background:#07090d;padding:14px;height:100vh;width:100vw;grid-template-columns:1fr 22rem;overflow:hidden}
      .aoo-fs:fullscreen .aoo-fs-main{height:100%;min-height:0}
      .aoo-fs:fullscreen .aoo-ratio{display:none}
      .aoo-fs:fullscreen .aoo-frame{height:100%}
      .aoo-fs:fullscreen .aoo-fs-side{height:100%;overflow-y:auto}
      .aoo-fs:fullscreen [data-aoo-tasks]{max-height:none!important}
      .aoo-fs:fullscreen .aoo-fs-only{display:inline-block!important}
      .aoo-fs:fullscreen .aoo-mapbox svg{max-height:calc(100vh - 80px);width:auto;max-width:100%;margin:0 auto}
      .aoo-bld:hover circle:first-child{fill-opacity:.3}
      @media (max-width:1023px){.aoo-fs:fullscreen{grid-template-columns:1fr;grid-template-rows:1fr auto}.aoo-fs:fullscreen .aoo-fs-side{max-height:40vh}}`;
    document.head.appendChild(s);
  }

  function init(R) {
    if (!R || R.__aooInit) return; R.__aooInit = true; R0 = R;
    injectCss();
    let sec = document.getElementById('aooView');
    if (!sec) {
      sec = document.createElement('section'); sec.id = 'aooView'; sec.className = 'hidden space-y-6';
      const after = document.getElementById('kingdomView');
      if (after && after.parentNode) after.parentNode.insertBefore(sec, after.nextSibling); else document.body.appendChild(sec);
    }
    rootEl = sec; rootEl.setAttribute('translate', 'no');
    bind(rootEl);

    // Knopf oben in der Mitte direkt neben „My Kingdom“
    const slot = document.getElementById('kingdomSlot'), kTab = document.getElementById('kingdomTab');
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
    R.viewHooks.aoo = () => { checkLead(); if (sub === 'players' || sub === 'map') loadState(false); render(); };
    window.addEventListener('langchange', () => { const s = document.querySelector('[data-aoo-tab]'); if (s) s.textContent = T().tab; if (R.view === 'aoo') render(); });
    // Stand anderer Leader alle 20 s nachladen (nicht während man tippt)
    setInterval(() => {
      if (R.view !== 'aoo' || !(sub === 'players' || sub === 'map') || document.visibilityState !== 'visible' || dirty) return;
      const a = document.activeElement; if (a && rootEl.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return;
      const before = JSON.stringify(st); loadStateQuiet().then(() => { if (JSON.stringify(st) !== before) { if (sub === 'map') repaintMap(); else render(); } });
    }, 20000);

    let last = null; try { last = localStorage.getItem('rok_view'); } catch (e) {}
    if (R.view === 'aoo' || last === 'aoo') { R.view = 'aoo'; R.applyView && R.applyView(); }
  }
  async function loadStateQuiet() {
    const sb = db(); if (!sb || noTable) return;
    try { const r = await sb.from('aoo_state').select('data').eq('id', 'main').maybeSingle(); if (!r.error && !dirty) st = norm(r.data && r.data.data); } catch (e) {}
  }

  window.AOO = { state: () => st, findTasks: (q) => (planText ? findTasks(q) : null) };

  // ---------- Einhängen: nach dem Start von scanner.js ----------
  const tryInit = () => { if (window.Rok && window.Rok.VIEW_EL && window.Rok.viewHooks) { try { init(window.Rok); } catch (e) { console.error('Modul aoo', e); } return true; } return false; };
  if (!tryInit()) {
    const orig = window.RokApp;
    if (typeof orig === 'function') window.RokApp = function () { const r = orig.apply(this, arguments); tryInit(); return r; };
    document.addEventListener('rok:view', function once() { if (tryInit()) document.removeEventListener('rok:view', once); });
    document.addEventListener('DOMContentLoaded', () => { tryInit(); });
  }
})();
