// Wiz fan Club – AOO (Ark of Osiris)
// Eigene Hauptseite, Knopf oben in der Mitte direkt neben „My Kingdom“.
// Reiter:
//   📋 Plan    – Google-Slides-Plan eingebettet (◀ ▶, Vollbild) + rechts „Name eingeben → meine Aufgaben“ (Text über /api/aooplan)
//   👥 Spieler – Leader trägt Spieler ein (Name/ID, Märsche 1–5, Truppen), Teams A–J (2–10), Aufgabe je Marsch, Team-Übersicht
//   🗺️ Karte   – Spielfeld in 5 Lanes, Leader gibt jeder Lane ein Team, Gebäude antippen → Garnison eintragen
//   🎬 Spiele  – entschlüsselte Aufzeichnungen (aoo-games.json)
// Jedes Kingdom hat seine eigene Ark: Stand in aoo_state (Zeile id = Kingdom-Nummer), Matches in aoo_matches (Spalte kingdom),
// Spiele/Filling/Statistik in aoo_files (je Kingdom). Sehen: Freigabe „Ark“ + Kingdom; Bearbeiten/Hochladen: „Ark-Leader“ (access.js).
// Eigenständig: hängt sich nach dem Start von scanner.js (window.Rok) selbst ein – scanner.js muss nicht geändert werden.
(function () {
  'use strict';

  // ---------- Einstellungen ----------
  const DEFAULT_PLAN = { '1903': '1Aex6iogRE-642ZLOnsaBseCQixx5deFicFtwj-QYvUM' };   // Plan (Google Slides) je Kingdom – sonst stellt der Ark-Leader den Link ein
  const GAMES_URL = '/aoo/aoo-games.json';
  const MATCH_URL = '/aoo/aoo-matches.json';
  const FILL_URL = '/aoo/aoo-filling.json';
  const STATS_URL = '/aoo/aoo-stats.json';
  const MAP_URL = '/aoo/aoo-map.jpg';
  const MAP_W = 1600, MAP_H = 1142;
  const LETTERS = 'ABCDEFGHIJ';
  const TEAM_COL = ['#60a5fa', '#f87171', '#34d399', '#a855f7', '#e879f9', '#f472b6', '#22d3ee', '#fb923c', '#a3e635', '#e5e7eb'];   // D = lila
  const MID_COL = '#facc15';   // Mitte = gelb
  const MTYPES = ['', 'garrison', 'rally', 'filler', 'gather', 'extra'];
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
  // Raster (Zeichnung): Obelisk–Obelisk, Außenposten–Außenposten, Außenposten–Außenposten, Obelisk–Obelisk (von oben rechts nach unten links)
  const SEG = [[[850, 143], [1370, 523]], [[550, 183], [1262, 696]], [[284, 323], [997, 883]], [[174, 483], [663, 938]]];
  const LINES = SEG.map(([a, b]) => ({ x: a[0], y: a[1], k: (b[1] - a[1]) / (b[0] - a[0]) }));
  const ZN = ['', 'TD', 'TC', 'M', 'TB', 'TA'];
  const ANUBIS = { A1: [191, 916], A2: [1365, 144] };
  const LANE_LBL = [[1450, 330], [1490, 700], [1150, 820], [70, 270], [90, 1060]];
  // 3 Bereiche: Linien von Außenposten (Iset) zu Außenposten (Seth)
  const SEG3 = [[[550, 183], [1262, 696]], [[284, 323], [997, 883]]];
  const LINES3 = SEG3.map(([a, b]) => ({ x: a[0], y: a[1], k: (b[1] - a[1]) / (b[0] - a[0]) }));
  const ZONE_LBL = [[1330, 110], [1180, 840], [110, 1040]];

  const I18N = {
    de: {
      tab: 'AOO', title: 'AOO – Ark of Osiris',
      tPlan: '📋 Plan', tPlayers: '👥 Spieler', tMap: '🗺️ Karte', tFill: '📊 Filling', tStats: '📈 Analyse', tGames: '🎬 Spiele', tTroops: '🪖 Truppen', tProfile: '👤 Profil', tMatches: '⚔️ Matches', testBtn: 'Testmodus', testOn: 'Testmodus aktiv', testInfo: 'zusätzliche Beispieldaten (verlorene Garnison, Rally + Swarm, eingenommenes Gebäude, gelbe/rote/diagonale Felder, Truppenverluste aller Spieler). Nicht echt!', ownOnly: 'Nur eigene Spiele (Königreich {k})', showAll: 'Alle Spiele zeigen', noOwn: 'Keine eigenen Spiele gefunden.',
      sLoading: 'Lade Analyse …', sErr: 'Die Analyse-Daten (aoo-stats.json) konnten nicht geladen werden.', sSrc: (n) => `Automatisch aus ${n}s Kampfberichten in diesem AOO`,
      sFights: 'Gefechte', sKp: 'Kill-Punkte gemacht', sKpLost: 'Kill-Punkte verloren', sSev: 'Schwer verwundet (eigene)', sKills: 'Gegner verwundet/getötet', sEnemies: 'Gegner-Spieler', sERally: 'Gegner-Rallys', sORally: 'Eigene Rallys',
      sTimeline: 'Verlauf (je 5 Minuten)', sMin: 'Min.', sMyMarches: 'Eigene Märsche', sGear: 'Ausrüstung', sEnemyList: 'Gegner', sMarches: 'Märsche', sMaxTroops: 'max. Truppen', sRallyLead: 'Rally-Leader', sVsUs: 'KP gegen sie', sFromUs: 'KP von uns', sERallies: 'Gegner-Rallys', sMembers: 'Teilnehmer', sRallySize: 'Rally-Größe', sOurKp: 'unsere KP', sTheirKp: 'ihre KP', sOurSev: 'unsere Schwerverwundeten', sHitVs: 'traf', sORallies: 'Eigene Rallys', sLeft: 'Rest', sNoGear: 'keine Ausrüstung im Bericht', sNote: 'Rally- und Garnisons-Werte zählen für die ganze Rally/Garnison. Gear von Mitspielern steht nicht in Lolis Berichten – nur Lolis eigenes.', sMore: 'mehr', sLess: 'weniger', sRatio: 'KP-Verhältnis',
      fLoading: 'Lade Filling-Berichte …', fErr: 'Die Filling-Daten (aoo-filling.json) konnten nicht geladen werden.', fSearch: 'Spieler hervorheben …',
      fPlayers: 'Spieler-Übersicht', fFills: 'Märsche gefüllt', fEvents: 'Einsätze', fLate: 'davon spät', fAssigned: 'eingeteilt', fRate: 'Quote eingeteilt',
      fLegAssigned: 'eingeteilt (Plan)', fLeg2: '2+ Märsche', fLegLate: 'spät (Regel oben; +Sek. & Truppen beim Ankommen)', fLegOk: 'gehalten / gewonnen', fLegBad: 'verloren / gescheitert',
      fTotal: 'Summe', fTime: 'Zeit', fSit: 'Lage', fRes: 'Ergebnis', fAll: 'Alle Seiten', fShowAll: 'Alle Spieler anzeigen', fShowLess: 'Weniger anzeigen',
      fRes_Held: 'Gehalten', fRes_Lost: 'Verloren', fRes_Win: 'Sieg', fRes_Fail: 'Gescheitert', fNoSec: 'Keine Einträge.', fFill1: 'Marsch gefüllt', fLateRule: 'Spät =', fLateInfo: 'spät = nach dem ersten Treffer angekommen', fL_p25: 'noch < 25 % Truppen drin', fL_k100: 'noch < 100k Truppen drin', fL_s10: 'später als 10 s', fL_s20: 'später als 20 s', fL_rep: 'jede Sekunde nach Start', 'fRes_?': 'unklar',
      planHint: 'Kommt direkt aus Google Slides – Änderungen sind nach „Neu laden“ da.',
      openNew: 'Neuer Tab ↗', reload: '↻ Neu laden', full: '⛶ Vollbild', exitFull: '✕ Vollbild beenden', slide: 'Folie',
      myTasks: 'Meine Aufgaben', namePh: 'Name oder Code (z. B. 3A) …', find: 'Suchen',
      planLoading: 'Plan wird gelesen …', planErr: 'Der Plan-Text konnte nicht geladen werden (Freigabe „Jeder mit dem Link“ nötig, /api/aooplan hochgeladen?).',
      notFound: 'Nichts gefunden – Schreibweise prüfen oder den Code (z. B. 3A) eingeben.', alsoIn: 'Außerdem erwähnt', pickHint: 'Namen eingeben, dann steht hier alles, was du laut Plan machen musst.',
      teams: 'Teams', addPlayer: '+ Spieler hinzufügen', name: 'Name', govId: 'ID (optional)', marches: 'Märsche', team: 'Team', none: '—',
      noTeam: 'Ohne Team', add: 'Hinzufügen', del: 'Entfernen', delQ: 'Spieler wirklich entfernen?',
      inf: 'Infanterie', cav: 'Kavallerie', arc: 'Bogen', sie: 'Belagerung', troops: 'Truppen', total: 'Gesamt',
      t_: 'offen', t_garrison: 'Garnison', t_rally: 'Rally', t_filler: 'Füller', t_gather: 'Sammeln', t_extra: 'Extra', rmStart: 'nur Start', rmAlways: 'immer', midP: '+ Mitte', midT: 'Mitte',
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
      tPlan: '📋 Plan', tPlayers: '👥 Players', tMap: '🗺️ Map', tFill: '📊 Filling', tStats: '📈 Analysis', tGames: '🎬 Games', tTroops: '🪖 Troops', tProfile: '👤 Profile', tMatches: '⚔️ Matches', testBtn: 'Test mode', testOn: 'Test mode on', testInfo: 'extra sample data (lost garrison, rally + swarm, captured building, yellow/red/diagonal cells, troop losses for all players). Not real!', ownOnly: 'Only own games (kingdom {k})', showAll: 'Show all games', noOwn: 'No own games found.',
      sLoading: 'Loading analysis …', sErr: 'The analysis data (aoo-stats.json) could not be loaded.', sSrc: (n) => `Automatically from ${n}'s battle reports in this AOO`,
      sFights: 'Fights', sKp: 'Kill points gained', sKpLost: 'Kill points lost', sSev: 'Severely wounded (own)', sKills: 'Enemies wounded/killed', sEnemies: 'Enemy players', sERally: 'Enemy rallies', sORally: 'Own rallies',
      sTimeline: 'Timeline (per 5 minutes)', sMin: 'min', sMyMarches: 'Own marches', sGear: 'Equipment', sEnemyList: 'Enemies', sMarches: 'Marches', sMaxTroops: 'max. troops', sRallyLead: 'Rally leader', sVsUs: 'KP against them', sFromUs: 'KP from us', sERallies: 'Enemy rallies', sMembers: 'Members', sRallySize: 'Rally size', sOurKp: 'our KP', sTheirKp: 'their KP', sOurSev: 'our severely wounded', sHitVs: 'hit', sORallies: 'Own rallies', sLeft: 'left', sNoGear: 'no equipment in the report', sNote: 'Rally and garrison values count for the whole rally/garrison. Teammates\' gear is not in Loli\'s reports – only Loli\'s own.', sMore: 'more', sLess: 'less', sRatio: 'KP ratio',
      fLoading: 'Loading filling reports …', fErr: 'The filling data (aoo-filling.json) could not be loaded.', fSearch: 'Highlight player …',
      fPlayers: 'Player overview', fFills: 'Marches filled', fEvents: 'Fights', fLate: 'of them late', fAssigned: 'assigned', fRate: 'Assigned rate',
      fLegAssigned: 'assigned (plan)', fLeg2: '2+ marches', fLegLate: 'late (joined while being hit)', fLegOk: 'held / won', fLegBad: 'lost / failed',
      fTotal: 'Total', fTime: 'Time', fSit: 'Situation', fRes: 'Result', fAll: 'All sides', fShowAll: 'Show all players', fShowLess: 'Show less',
      fRes_Held: 'Held', fRes_Lost: 'Lost', fRes_Win: 'Win', fRes_Fail: 'Fail', fNoSec: 'No entries.', fFill1: 'march filled', fLateRule: 'Late =', fLateInfo: 'late = joined after the first hit', fL_p25: '< 25 % troops left', fL_k100: '< 100k troops left', fL_s10: 'later than 10 s', fL_s20: 'later than 20 s', fL_rep: 'any second after start', 'fRes_?': 'unclear',
      planHint: 'Comes straight from Google Slides – changes appear after “Reload”.',
      openNew: 'New tab ↗', reload: '↻ Reload', full: '⛶ Fullscreen', exitFull: '✕ Exit fullscreen', slide: 'Slide',
      myTasks: 'My tasks', namePh: 'Name or code (e.g. 3A) …', find: 'Search',
      planLoading: 'Reading the plan …', planErr: 'The plan text could not be loaded (sharing “Anyone with the link” needed, /api/aooplan uploaded?).',
      notFound: 'Nothing found – check the spelling or enter the code (e.g. 3A).', alsoIn: 'Also mentioned', pickHint: 'Enter your name and everything you have to do according to the plan shows up here.',
      teams: 'Teams', addPlayer: '+ Add player', name: 'Name', govId: 'ID (optional)', marches: 'Marches', team: 'Team', none: '—',
      noTeam: 'No team', add: 'Add', del: 'Remove', delQ: 'Really remove this player?',
      inf: 'Infantry', cav: 'Cavalry', arc: 'Archers', sie: 'Siege', troops: 'Troops', total: 'Total',
      t_: 'open', t_garrison: 'Garrison', t_rally: 'Rally', t_filler: 'Filler', t_gather: 'Gather', t_extra: 'Extra', rmStart: 'start only', rmAlways: 'always', midP: '+ middle', midT: 'Middle',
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
  const EN = () => lang() === 'en';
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
  let sub = LS.get('aoo_sub', 'plan'); if (!['plan', 'players', 'troops', 'profile', 'map', 'fill', 'stats', 'matches', 'games'].includes(sub)) sub = 'plan';

  // =====================================================================
  //  Gemeinsamer Stand (Supabase aoo_state)
  // =====================================================================
  const blank = () => ({ v: 1, teams: 2, players: [], lanes: {}, side: '', split: '5', zones: {}, bt: {} });
  let st = null, stLoading = false, stErr = null, noTable = false, isLead = false, saveTimer = null, saveState = '', dirty = false;
  const db = () => (window.RokAuth && window.RokAuth.db ? window.RokAuth.db() : null);
  // ---------- Kingdom: jeder sieht nur die Ark seiner Kingdoms (Admin: alle) ----------
  let KD = '', adminKds = [];
  const accInfo = () => (window.RokAccess ? window.RokAccess.access() : { admin: false, kingdoms: [] });
  const kdList = () => { const a = accInfo(); let L = (a.kingdoms || []).map(String); if (a.admin) L = L.concat(adminKds); return [...new Set(L)].sort((x, y) => x - y); };
  function pickKd() { const L = kdList(), saved = LS.get('aoo_kd', ''); KD = L.includes(saved) ? saved : (L.includes(KD) ? KD : (L[0] || '')); }
  async function loadAdminKds() {
    if (!accInfo().admin) return; const sb = db(); if (!sb) return;
    try {
      const [a, b, c] = await Promise.all([sb.from('aoo_state').select('id'), sb.from('aoo_matches').select('kingdom'), sb.from('user_access').select('kingdoms')]);
      const L = [].concat((a.data || []).map((x) => x.id), (b.data || []).map((x) => x.kingdom), ...((c.data || []).map((x) => x.kingdoms || [])));
      adminKds = [...new Set(L.map(String).filter((x) => /^\d{1,6}$/.test(x)))];
      if (!KD) pickKd(); render();
    } catch (e) {}
  }
  function switchKd(k) {
    k = String(k || '').replace(/\D/g, ''); if (!k || k === KD) return;
    if (dirty) saveNow();
    KD = k; LS.set('aoo_kd', k); if (accInfo().admin && !adminKds.includes(k)) adminKds.push(k);
    st = null; dirty = false; saveState = ''; planText = null; planErr = false;
    games = null; mList = null; selM = ''; fill = null; fillRaw = null; stats = null; statsRaw = null;
    checkLead(); loadState(true); render();
  }
  async function kdFile(name) {   // Spiele / Filling / Statistik des Kingdoms (früher öffentliche Dateien im Ordner aoo/)
    const sb = db(); if (!sb || !KD) return null;
    const r = await sb.from('aoo_files').select('data').eq('kingdom', +KD).eq('name', name).maybeSingle();
    if (r.error) throw r.error;
    return r.data ? r.data.data : null;
  }
  async function delStatic(id) {   // Match aus den übernommenen Dateien (aoo_files 'matches') entfernen
    const sb = db(); if (!sb || !KD || !isLead) return;
    try { const d = (await kdFile('matches')) || {}; const L = (d.matches || []).filter((m) => m.id !== id); const q = await sb.from('aoo_files').upsert({ kingdom: +KD, name: 'matches', data: Object.assign({}, d, { matches: L }), updated_at: new Date().toISOString() }); if (q.error) throw q.error;
      if (selM === id) selM = ''; mList = null; loadMatches(); } catch (e) { alert(String((e && e.message) || e)); }
  }
  async function importOldFiles() {   // Admin: alte Dateien aus aoo/ einmalig in dieses Kingdom übernehmen
    const sb = db(); if (!sb || !KD) return;
    const L = [['games', GAMES_URL], ['matches', MATCH_URL], ['filling', FILL_URL], ['stats', STATS_URL]], ok = [], miss = [];
    for (const [name, url] of L) {
      try {
        const r = await fetch(url + '?v=' + Date.now()); if (!r.ok) { miss.push(name); continue; }
        const data = await r.json();
        const q = await sb.from('aoo_files').upsert({ kingdom: +KD, name, data, updated_at: new Date().toISOString() });
        if (q.error) throw q.error; ok.push(name);
      } catch (e) { miss.push(name + ' (' + ((e && e.message) || e) + ')'); }
    }
    alert((EN() ? `Kingdom ${KD}: imported ${ok.join(', ') || '–'}` : `Kingdom ${KD}: übernommen ${ok.join(', ') || '–'}`) + (miss.length ? (EN() ? ` · not found: ` : ` · nicht gefunden: `) + miss.join(', ') : ''));
    games = null; mList = null; fill = null; fillRaw = null; stats = null; statsRaw = null; render();
  }
  function norm(s) {
    s = Object.assign(blank(), s || {});
    s.teams = Math.min(10, Math.max(2, s.teams | 0 || 2));
    s.players = (s.players || []).map((p) => {
      const n = Math.min(5, Math.max(1, p.marches | 0 || 1));
      const m = Array.from({ length: 5 }, (_, i) => Object.assign({ t: '', n: '', b: '', rm: '' }, (p.m || [])[i] || {}));
      const o = { k: p.k || uid(), name: p.name || '', gid: p.gid || '', team: p.team || '', mid: !!p.mid, marches: n, tr: Object.assign({ inf: 0, cav: 0, arc: 0, sie: 0 }, p.tr || {}), m };
      if (Array.isArray(p.tp) && p.tp.length === 2) o.tp = p.tp;
      return o;
    });
    s.lanes = s.lanes || {}; s.side = s.side === 'top' || s.side === 'bot' ? s.side : '';
    s.split = s.split === '3' ? '3' : '5'; s.zones = s.zones || {}; s.bt = s.bt || {}; s.mf = s.mf || {}; s.mid = Array.isArray(s.mid) ? s.mid : []; s.etp = normEtp(s.etp); s.otp = s.otp || {};
    return s;
  }
  const uid = () => Math.random().toString(36).slice(2, 10);
  function normEtp(e) {   // Entry-TP: 3 Plätze vorne + 7×4 Raster (28)
    const sl = (x) => ({ p: (x && x.p) || '', c: (x && x.c) || '' });
    if (Array.isArray(e)) return { f: [0, 1, 2].map(() => sl()), g: Array.from({ length: 28 }, (_, i) => sl(e[i])) };
    e = e || {};
    return { f: [0, 1, 2].map((i) => sl((e.f || [])[i])), g: Array.from({ length: 28 }, (_, i) => sl((e.g || [])[i])) };
  }
  async function loadState(force) {
    if (stLoading || (dirty && !force)) return;
    if (!KD) { st = norm(null); return; }
    stLoading = true;
    const kd = KD;
    try {
      const sb = db();
      if (!sb) throw new Error('no db');
      const r = await sb.from('aoo_state').select('data,updated_at').eq('id', kd).maybeSingle();
      if (kd !== KD) return;
      if (r.error) throw r.error;
      noTable = false; stErr = null;
      st = norm(r.data && r.data.data);
    } catch (e) {
      const msg = String(e && (e.message || e.code) || e);
      if (/aoo_state|42P01|does not exist|schema cache/i.test(msg)) noTable = true; else stErr = msg;
      st = norm(JSON.parse(LS.get('aoo_state_local_' + KD, 'null')));
    } finally {
      stLoading = false;
      if (sub === 'players' || sub === 'map' || sub === 'matches' || (sub === 'plan' && !planText)) render();
    }
  }
  function changed() {
    dirty = true; saveState = 'saving';
    LS.set('aoo_state_local_' + KD, JSON.stringify(st));
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 700);
    paintSave();
  }
  async function saveNow() {
    const sb = db();
    if (!sb || noTable || !KD) { dirty = false; saveState = noTable ? '' : 'saved'; paintSave(); return; }
    try {
      const uidMe = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null;
      const r = await sb.from('aoo_state').upsert({ id: KD, data: st, updated_at: new Date().toISOString(), updated_by: uidMe });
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
    const v = window.RokAccess ? window.RokAccess.isLead(KD) : false;   // Admin oder „Ark-Leader“ für dieses Kingdom
    if (v !== isLead) { isLead = v; render(); }
  }

  // =====================================================================
  //  📋 Plan
  // =====================================================================
  let planEdit = false;
  let slideNo = 1, planText = null, planErr = false, planLoading = false, planQuery = LS.get('aoo_me', '');
  const planId = () => (st && st.planId) || DEFAULT_PLAN[KD] || '';
  const planFromLink = (v) => { v = String(v || '').trim(); const m = v.match(/\/presentation\/d\/([A-Za-z0-9_-]{20,})/); return m ? m[1] : (/^[A-Za-z0-9_-]{20,}$/.test(v) ? v : ''); };
  function loadPlan(force) {
    if (planLoading || (planText && !force)) return;
    if (!planId()) return;
    planLoading = true; planErr = false;
    fetch('/api/aooplan?id=' + encodeURIComponent(planId()) + (force ? '&t=' + Date.now() : ''))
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
  const planSrc = () => `https://docs.google.com/presentation/d/${planId()}/embed?start=false&loop=false&delayms=60000&rm=minimal#slide=${slideNo}`;
  function planHtml(t) {
    const P = EN() ? { none: 'No plan set for this kingdom yet.', lead: 'Paste the Google Slides link (sharing: “Anyone with the link”):', save: 'Save plan', change: '🔗 Change plan link', wait: 'Loading …' }
      : { none: 'Für dieses Kingdom ist noch kein Plan eingestellt.', lead: 'Google-Slides-Link einfügen (Freigabe: „Jeder mit dem Link“):', save: 'Plan speichern', change: '🔗 Plan-Link ändern', wait: 'Wird geladen …' };
    const setForm = `<form data-aoo-planset class="flex flex-wrap items-center gap-2"><input name="plan" value="${esc(st && st.planId ? 'https://docs.google.com/presentation/d/' + st.planId + '/edit' : '')}" placeholder="https://docs.google.com/presentation/d/…" class="flex-1 min-w-[16rem] bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold-500"><button class="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 text-sm font-semibold">${P.save}</button></form>`;
    if (!st) return `<div class="panel rounded-2xl p-5 text-sm text-slate-400">⏳ ${P.wait}</div>`;
    if (!planId()) return `<div class="panel rounded-2xl p-5 flex flex-col gap-3"><div class="text-sm text-slate-300">📋 ${P.none}</div>${isLead ? `<div class="text-xs text-slate-400">${P.lead}</div>${setForm}` : ''}</div>`;
    loadPlan(false);
    const arrow = (d, s) => `<button type="button" data-aoo-slide="${d}" title="${d < 0 ? '◀' : '▶'}" class="aoo-arrow shrink-0 w-10 sm:w-12 self-stretch rounded-xl border border-ink-600 bg-ink-950/80 hover:border-gold-400 hover:text-gold-300 text-2xl grid place-items-center">${s}</button>`;
    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs text-slate-400">${t.planHint}</p>
        <div class="flex gap-2">
          ${isLead ? `<button type="button" data-aoo-planedit class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${P.change}</button>` : ''}
          <button type="button" data-aoo-reload class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.reload}</button>
          <button type="button" data-aoo-full="aooPlanWrap" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.full}</button>
          <a href="https://docs.google.com/presentation/d/${planId()}/view" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.openNew}</a>
        </div>
      </div>
      ${planEdit && isLead ? `<div class="panel rounded-2xl p-3 flex flex-col gap-2"><div class="text-xs text-slate-400">${P.lead}</div>${setForm}</div>` : ''}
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
    s.lanes = Object.entries(laneMap()).filter(([k, v]) => v === L && k !== '3').map(([k]) => k).concat(st.mid.includes(L) ? ['3'] : []).sort();
    s.blds = BLD.filter((b) => bTeam(b) === L);
    return s;
  }
  function midCard(t) {   // Mitte: Spieler mit Haken „+ Mitte“ (aus allen Teams)
    const ps = st.players.filter((p) => p.mid); if (!ps.length && !st.mid.length) return '';
    const tr = ps.reduce((a, p) => a + TROOPS.reduce((b, [k]) => b + (p.tr[k] || 0), 0), 0), mm = ps.reduce((a, p) => a + p.marches, 0);
    return `<div class="rounded-xl border bg-ink-950/60 p-3" style="border-color:${MID_COL}66">
      <div class="flex items-center gap-2"><span class="w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-ink-950" style="background:${MID_COL}">M</span><span class="font-semibold text-white">${t.midT}</span>${st.mid.length ? `<span class="ml-auto text-[11px] text-slate-400">Team ${st.mid.join(' + ')}</span>` : ''}</div>
      <div class="mt-2 text-xs text-slate-300">${t.players}: <b>${ps.length}</b> · ${t.marches}: <b>${mm}</b> · ${t.total}: <b class="text-gold-300">${short(tr)}</b></div>
      <div class="mt-1 flex flex-wrap gap-1">${ps.map((p) => `<span class="px-1.5 py-0.5 rounded bg-ink-900 text-[11px]" translate="no">${p.team ? `<b style="color:${teamCol(p.team)}">${p.team}</b> ` : ''}${esc(p.name)}</span>`).join('')}</div></div>`;
  }
  function teamCard(L, t) {
    const s = teamStats(L), c = teamCol(L);
    const chip = (k, n) => `<span class="px-1.5 py-0.5 rounded bg-ink-950 border border-ink-700 ${k === '' && n ? 'text-amber-300' : 'text-slate-300'}">${t['t_' + k]} <b class="tabular-nums">${n}</b></span>`;
    return `<div class="rounded-xl border bg-ink-950/60 p-3" style="border-color:${c}66">
      <div class="flex items-center gap-2"><span class="w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-ink-950" style="background:${c}">${L}</span>
        <span class="font-semibold text-white">Team ${L}</span>${s.lanes.length ? `<span class="ml-auto text-[11px] text-slate-400">${s.lanes.map((z) => ZN[z]).join(', ')}</span>` : ''}</div>
      ${s.blds.length ? `<div class="mt-1 text-[11px] text-slate-400">🏛️ ${TX().blds}: <span class="text-slate-200">${s.blds.map((b) => esc(bName(b, t))).join(', ')}</span></div>` : ''}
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
      return `<div class="flex flex-wrap items-center gap-1 rounded-lg bg-ink-950/70 border border-ink-700 px-1.5 py-1 w-full sm:w-[calc(50%-0.2rem)] xl:w-[calc(33.3%-0.3rem)]">
        <span class="text-[10px] font-bold text-slate-500">M${i + 1}</span>
        ${sel(`data-aoo-mt="${p.k}:${i}"`, MTYPES.map((k) => [k, t['t_' + k]]), m.t, dis, m.t ? '' : 'text-amber-300')}
        ${sel(`data-aoo-mb="${p.k}:${i}"`, bOpts, m.b, dis, 'max-w-[9.5rem]')}
        ${m.t === 'rally' ? sel(`data-aoo-mr="${p.k}:${i}"`, [['', t.rmAlways], ['start', t.rmStart]], m.rm, dis) : ''}
        <textarea data-aoo-mn="${p.k}:${i}" rows="2" placeholder="+ ${esc(t.note)}" ${dis ? 'disabled' : ''} class="w-full rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs focus:outline-none focus:border-gold-500/60 disabled:opacity-80 resize-y">${esc(m.n)}</textarea>
      </div>`;
    }).join('');
    return `<div class="rounded-xl border border-ink-700 bg-ink-900/60 p-2.5 space-y-2">
      <div class="flex flex-wrap items-center gap-1.5">
        ${inp(`data-aoo-pf="${p.k}:name"`, p.name, t.name, dis, 'w-36 font-semibold !text-sm')}
        ${inp(`data-aoo-pf="${p.k}:gid"`, p.gid, t.govId, dis, 'w-28')}
        ${sel(`data-aoo-pf="${p.k}:team"`, teamOpts(t), p.team, dis)}
        <label class="flex items-center gap-1 text-[11px] font-semibold" style="color:${MID_COL}"><input type="checkbox" data-aoo-pmid="${p.k}" ${p.mid ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${t.midP}</label>
        <span class="text-[11px] text-slate-400 ml-1">${t.marches}</span>${sel(`data-aoo-pf="${p.k}:marches"`, marchOpts, p.marches, dis)}
        ${TROOPS.map(([k, ic]) => `<span class="text-xs" title="${t[k]}">${ic}</span>${inp(`data-aoo-tr="${p.k}:${k}"`, p.tr[k] ? short(p.tr[k]) : '', t[k], dis, 'w-16 text-right')}`).join('')}
        ${isLead ? `<button type="button" data-aoo-del="${p.k}" title="${t.del}" class="ml-auto px-2 py-1 rounded-md text-red-300 hover:bg-red-600 hover:text-white text-xs">✕</button>` : ''}
      </div>
      <div class="flex flex-wrap gap-1.5">${slots}</div>
      ${p.tp ? (() => { const X = TX(), nb = nearBld(p.tp), ck = tpCheck(p); return `<div class="text-[11px] text-slate-400">📍 ${X.tpOf}: <span class="text-slate-200">${nb ? esc(bName(nb, t)) : X.field}</span>
        ${ck && !ck.nodata ? (ck.ok ? ` · <b class="text-emerald-300">✓ ${X.tpOk}</b>` : ` · <b class="text-red-300">✕ ${X.tpBad} (${X.tpOff(ck.d)})</b>`) : ''}</div>`; })() : ''}
    </div>`;
  }
  function playersHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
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
      <div class="grid grid-cols-1 sm:grid-cols-2 ${st.teams === 4 ? '' : 'lg:grid-cols-3'} gap-2">${letters.map((L) => teamCard(L, t)).join('')}${midCard(t)}</div>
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

  // ---------- Match-Daten auf der Karte: Heatmap, Gebäude-Geschichte, TP-Planung ----------
  // Spielkoordinaten (aus den Berichten) -> Bildkoordinaten der Karte (aus 18 Gebäuden berechnet)
  const HG = [[4.205054439062464, 0.5506444935402602, -3999.361903333898], [-0.06000485239527815, -2.732351029163673, 3803.179075887351], [1.4878937072193362e-05, 0.00042552450758287703, 1.0]];
  const inv3 = (m) => { const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2]; const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C;
    return [[A / det, (c * h - b * i) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, (c * d - a * f) / det], [C / det, (b * g - a * h) / det, (a * e - b * d) / det]]; };
  const HI = inv3(HG);
  const proj = (M, p) => { const w = M[2][0] * p[0] + M[2][1] * p[1] + M[2][2]; return [(M[0][0] * p[0] + M[0][1] * p[1] + M[0][2]) / w, (M[1][0] * p[0] + M[1][1] * p[1] + M[1][2]) / w]; };
  const g2i = (p) => proj(HG, p), i2g = (p) => proj(HI, p);
  const TX = () => lang() === 'de' ? {
    heat: 'Heatmap', hOff: 'Aus', hAll: 'Alle Kämpfe', hRally: 'Rallys', hGar: 'Garnisonen', tp: 'TP planen', tpPick: 'Spieler wählen …', tpHint: 'Spieler wählen, dann auf die Karte oder ein Gebäude tippen.', tpShow: 'TPs zeigen',
    inMatch: 'Im Match (aus den Berichten)', noMatch: 'In den Berichten kein Kampf an diesem Gebäude.', og: 'Eigene Garnison', or: 'Eigene Rally', er: 'Gegner-Rally', eg: 'Gegner-Garnison (angegriffen)',
    held: 'gehalten', lost: 'verloren', unk: 'unklar', win: 'Sieg', fail: 'gescheitert', members: 'Teilnehmer', vs: 'gegen', size: 'Größe', fights: 'Gefechte', minutes: 'Minute', near: 'bei', field: 'freies Feld',
    cluster: 'Kampfpunkt', of: 'davon', tpCheck: 'TP-Check', tpOk: 'richtig', tpBad: 'falsch TP', tpOff: (d) => `${d} Felder daneben`, planned: 'geplant', actual: 'tatsächlich', noTp: 'Kein TP geplant.',
    tpNoData: 'keine Berichte von diesem Spieler', tpRemove: 'TP löschen', tpOf: 'TP', path: 'Weg laut Berichten', spawn: 'Start', min: 'Min.',
    pAll: 'Alle Spieler', pOwn: 'Eigene', pEnemy: 'Gegner', time: 'Zeit', play: '▶ Abspielen', pause: '⏸ Pause', reset: '↺', fAll: 'Alle', fGar: 'Garnisonen', fRally: 'Rallys',
    fillers: (n, m) => `${n} Füller · ${m} Märsche`, show: 'anzeigen', hide: 'ausblenden', lead: 'Leader', arm: 'Armaments', gear: 'Ausrüstung', joinedLate: 'kam nach',
    base: 'Basis', baseTop: 'Basis oben (Iset)', baseBot: 'Basis unten (Seth)', ours: 'unsere', theirs: 'Gegner', side: 'Wir starten', sTop: 'oben', sBot: 'unten', auto: 'automatisch erkannt', baseFights: 'Kämpfe nahe der Basis', cmp: 'Leader-Vergleich', otpTeam: 'Teamfarben', otpChk: 'Richtig/Falsch', otpMove: 'Plätze verschieben', otpFix: 'Fertig (fest)', otpAuto: 'automatisch anordnen', front: 'vorne', etpInfo: 'Vorne 3 Plätze, dahinter 7 × 4. Farbe pro Platz: Rot/Blau (Seite) oder Teamfarbe.', gTiers: 'Iconic-Stufen gesamt', gSpec: 'Teile mit Spezialisierung', gNote: 'Ausrüstungswerte ohne Crit (Crit steht nicht im Kampfbericht) · römische Zahl = Iconic-Stufe · Symbol = Spezialisierung', midZ: 'Mitte', selPl: 'Spieler', etpTitle: 'Entry-TP-Reihenfolge', etpNone: 'Noch keine Reihenfolge eingetragen.', etpShort: 'Entry-TP', name: 'Name', red: 'Rot', blue: 'Blau', slot: 'Platz', otpTitle: 'Obelisk-TP', otpInfo: 'Zeit = Restzeit auf der Match-Uhr (z. B. 45:30) oder leer = sofort. Grün/rot nach den Stadt-Koordinaten aus den Berichten.', now: 'sofort', tooEarly: 'zu früh', noRepS: 'keine Berichte', markOk: 'richtig', tasksOf: 'Aufgaben von', swTot: 'Truppen gesamt', garInfo: 'Unsere Garnisonen: 🔴 von Rally angegriffen · 🟡 geswarmt (kleine Märsche bis zur Swarm-Grenze)', cap: 'eingenommen', lostB: 'verloren', heldB: 'gehalten', bTitle: 'Gebäude eingenommen / verloren', bInfo: 'Laut Berichten: eingenommen = eigene Rally hat gewonnen · verloren = eigene Garnison ist gefallen.', hSwarm: 'Swarm', swMax: 'Swarm bis', zones: 'Zonen', halfOwn: 'unsere Hälfte · Garnisonen', halfEn: 'Gegner-Hälfte · Rallys', ztInfo: (n) => `Märsche je Zone im Zeitabschnitt · 🟢 eigene (aus den Berichten von ${n}) · 🔴 verschiedene Gegner-Märsche`, swTitle: 'Swarm an diesem Gebäude', swOwn: 'unser Swarm', swEn: 'Gegner-Swarm', marchesN: (n) => `${n} Märsche`, us: 'Wir', them: 'Gegner', diff: 'Unterschied', cTroops: 'Truppen', cLv: 'Level', cStars: 'Sterne', cAw: 'Erwacht', cSk: 'Skill-Punkte', cAtk: 'Armament Angriff', cDef: 'Armament Verteidigung', cHp: 'Armament Gesundheit', cOther: 'Armament sonstige', noOpp: 'Gegner-Leader nicht im Bericht', enFill: (n, m) => `+${n} Füller · ${m} Märsche`, split: 'Einteilung', s5: '5 Lanes', s3: '3 Bereiche', zone: 'Bereich', zN: ['', 'Oben', 'Mitte', 'Unten'], bteam: 'Besetzt von', bteamAuto: 'wie Lane/Bereich', blds: 'Gebäude', insc: 'Inschriften' } : {
    heat: 'Heatmap', hOff: 'Off', hAll: 'All fights', hRally: 'Rallies', hGar: 'Garrisons', tp: 'Plan TP', tpPick: 'Choose player …', tpHint: 'Choose a player, then tap the map or a building.', tpShow: 'Show TPs',
    inMatch: 'In the match (from the reports)', noMatch: 'No fight at this building in the reports.', og: 'Own garrison', or: 'Own rally', er: 'Enemy rally', eg: 'Enemy garrison (attacked)',
    held: 'held', lost: 'lost', unk: 'unclear', win: 'win', fail: 'failed', members: 'Members', vs: 'vs', size: 'Size', fights: 'fights', minutes: 'minute', near: 'at', field: 'open field',
    cluster: 'Fight spot', of: 'of them', tpCheck: 'TP check', tpOk: 'correct', tpBad: 'wrong TP', tpOff: (d) => `${d} tiles off`, planned: 'planned', actual: 'actual', noTp: 'No TP planned.',
    tpNoData: 'no reports from this player', tpRemove: 'Delete TP', tpOf: 'TP', path: 'Path from the reports', spawn: 'Start', min: 'min',
    pAll: 'All players', pOwn: 'Own', pEnemy: 'Enemy', time: 'Time', play: '▶ Play', pause: '⏸ Pause', reset: '↺', fAll: 'All', fGar: 'Garrisons', fRally: 'Rallies',
    fillers: (n, m) => `${n} fillers · ${m} marches`, show: 'show', hide: 'hide', lead: 'Leader', arm: 'Armaments', gear: 'Equipment', joinedLate: 'joined after',
    base: 'Base', baseTop: 'Base top (Iset)', baseBot: 'Base bottom (Seth)', ours: 'ours', theirs: 'enemy', side: 'We start', sTop: 'top', sBot: 'bottom', auto: 'detected automatically', baseFights: 'Fights near the base', cmp: 'Leader comparison', otpTeam: 'Team colours', otpChk: 'Right/wrong', otpMove: 'Move slots', otpFix: 'Done (fixed)', otpAuto: 'arrange automatically', front: 'front', etpInfo: 'Front 3 slots, behind them 7 × 4. Colour per slot: red/blue (side) or team colour.', gTiers: 'Iconic tiers total', gSpec: 'Pieces with specialization', gNote: 'Equipment values without crit (crit is not in the battle report) · roman number = iconic tier · icon = specialization', midZ: 'Middle', selPl: 'Player', etpTitle: 'Entry teleport order', etpNone: 'No order entered yet.', etpShort: 'Entry TP', name: 'Name', red: 'Red', blue: 'Blue', slot: 'Slot', otpTitle: 'Obelisk TP', otpInfo: 'Time = time left on the match clock (e.g. 45:30) or empty = right away. Green/red from the city coordinates in the reports.', now: 'right away', tooEarly: 'too early', noRepS: 'no reports', markOk: 'correct', tasksOf: 'Tasks of', swTot: 'total troops', garInfo: 'Our garrisons: 🔴 hit by a rally · 🟡 swarmed (small marches up to the swarm limit)', cap: 'captured', lostB: 'lost', heldB: 'held', bTitle: 'Buildings captured / lost', bInfo: 'From the reports: captured = own rally won · lost = own garrison fell.', hSwarm: 'Swarm', swMax: 'Swarm up to', zones: 'Zones', halfOwn: 'our half · garrisons', halfEn: 'enemy half · rallies', ztInfo: (n) => `Marches per zone in the time range · 🟢 own (from ${n}'s reports) · 🔴 different enemy marches`, swTitle: 'Swarm at this building', swOwn: 'our swarm', swEn: 'enemy swarm', marchesN: (n) => `${n} marches`, us: 'Us', them: 'Enemy', diff: 'Difference', cTroops: 'Troops', cLv: 'Level', cStars: 'Stars', cAw: 'Awakened', cSk: 'Skill points', cAtk: 'Armament attack', cDef: 'Armament defense', cHp: 'Armament health', cOther: 'Armament other', noOpp: 'Enemy leader not in the report', enFill: (n, m) => `+${n} fillers · ${m} marches`, split: 'Split', s5: '5 lanes', s3: '3 zones', zone: 'Zone', zN: ['', 'Top', 'Middle', 'Bottom'], bteam: 'Held by', bteamAuto: 'same as lane/zone', blds: 'Buildings', insc: 'Inscriptions' };
  let heatMode = ['off', 'all', 'rally', 'gar', 'swarm'].includes(LS.get('aoo_heat', 'all')) ? LS.get('aoo_heat', 'all') : 'all', selC = null, tpPlayer = '', showTp = LS.get('aoo_tpshow', '1') === '1';
  let selPl = '', swThr = Number(LS.get('aoo_swthr', '350000')) || 350000, heatP = '', tFrom = 0, tTo = 60, playT = null, evF = 'all', openF = {}, selBase = null;
  // Basen (Startpunkte) auf dem Kartenbild
  const BASES = { top: { x: 215, y: 140, r: 115 }, bot: { x: 1385, y: 1000, r: 125 } };
  function autoSide() { const m = match(); if (!m || !m.castle || !m.castle.length) return ''; const [x, y] = g2i([m.castle[0][1], m.castle[0][2]]);
    return Math.hypot(x - BASES.top.x, y - BASES.top.y) < Math.hypot(x - BASES.bot.x, y - BASES.bot.y) ? 'top' : 'bot'; }
  const ourSide = () => (st && st.side) || autoSide() || 'top';
  // Kommandanten-Icon / Gear-Icon / Rauten
  const cIcon = (id) => id ? `<img src="/icons/comander/${esc(id)}.webp" alt="" class="w-9 h-9 rounded-lg object-cover border border-ink-600 bg-ink-900" loading="lazy" onerror="this.style.display='none'">` : '';
  const GSLOT = ['⚔️', '🪖', '🛡️', '🧤', '👖', '👢', '💍', '💍'];
  // Ausrüstung in Rautenform wie im Spiel (Helm oben, Brust, Waffe/Handschuhe, Beine, Accessoires, Schuhe)
  const ROMN = ['', 'I', 'II', 'III', 'IV', 'V'], SPEC = { 1: ['infantry.webp', 'Infanterie', 'Infantry'], 2: ['archer (1).webp', 'Bogen', 'Archer'], 3: ['cavalry (1).webp', 'Kavallerie', 'Cavalry'] };
  // Ausrüstungs-Werte aus equipment.json (ohne Crit – steht nicht im Bericht): Grundwerte + Iconic bis zur Stufe + Set-Boni
  function gearStats(L) {
    const m = match(), EQ = m && m.eq, r = {}, de = lang() === 'de';
    let tiers = 0, spec = 0;
    if (!EQ || !L || !L.gear) return { r, tiers, spec };
    const add = (en, dn, v) => { if (/Special skill/i.test(en) || /^\d+$/.test(String(en)) || (!/Base|Capacity/i.test(en) && v >= 1)) return; const k = en; r[k] = r[k] || { l: de ? dn : en, v: 0, abs: /Base|Capacity/i.test(en) }; r[k].v += v; };
    const sets = {};
    L.gear.forEach((x) => { const it = EQ.items[x[4]]; tiers += x[5] || 0; if (x[6]) spec++; if (!it) return;
      it.s.forEach((st) => add(st[0], st[1], st[2]));
      for (let l = 1; l <= (x[5] || 0); l++) { const ic = it.ic[l - 1]; if (ic) add(ic[0], ic[1], ic[2]); }
      if (it.set) sets[it.set] = (sets[it.set] || 0) + 1; });
    Object.entries(sets).forEach(([g, n]) => { const S = EQ.sets[g]; if (S) S.b.forEach(([pc, l]) => { if (n >= pc) l.forEach((st) => add(st[0], st[1], st[2])); }); });
    return { r, tiers, spec };
  }
  const gfmt = (o, v) => (o.abs ? '+' + Math.round(v).toLocaleString(loc()) : '+' + (v * 100).toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%');
  const GPOS = { 2: [0, 0], 3: [0, 1], 1: [-0.5, 1.5], 4: [0.5, 1.5], 5: [0, 2], 7: [-0.5, 2.5], 8: [0.5, 2.5], 6: [0, 3] };
  function gearForm(gear, D = 40) {
    const de = lang() === 'de';
    if (!gear || !gear.length) return '';
    return `<div class="aoo-gf" style="--d:${D}px;width:${2 * D}px;height:${4 * D}px">${gear.map((x) => { const p = GPOS[x[0]] || [0, 0];
      const tier = x[5] || 0, spec = SPEC[x[6]];
      return `<div style="left:${(p[0] + 0.5) * D}px;top:${p[1] * D}px" title="${esc(de ? x[2] : x[1])}${tier ? ' · Iconic ' + ROMN[tier] : ''}${spec ? ' · ' + (de ? spec[1] : spec[2]) : ''}"><i>${x[3] ? `<img src="/icons/gear/${esc(x[3])}.webp" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${GSLOT[x[0] - 1] || '•'}'))">` : `<span>${GSLOT[x[0] - 1] || '•'}</span>`}</i>
        ${tier ? `<b class="aoo-gt" style="font-size:${Math.max(8, D * 0.27)}px">${ROMN[tier]}</b>` : ''}${spec ? `<img class="aoo-gs" src="/icons/gear/${encodeURIComponent(spec[0])}" alt="" style="width:${D * 0.32}px;height:${D * 0.32}px">` : ''}</div>`; }).join('')}</div>`;
  }
  const INSC_C = { y: ['linear-gradient(180deg,#fde68a,#f8b62c 55%,#e58a0e)', '#7a2e08', '#fff3c4'], b: ['linear-gradient(180deg,#e0e7ff,#aab6fb 55%,#7f8ef0)', '#1f2f80', '#f0f3ff'], g: ['linear-gradient(180deg,#f1f5f9,#cbd5e1 55%,#94a3b8)', '#1f2937', '#f8fafc'] };
  const HEX = 'clip-path:polygon(8% 0,92% 0,100% 50%,92% 100%,8% 100%,0 50%)';
  const inscPill = (i, sm) => { const c = INSC_C[i[2]] || INSC_C.g; return `<div style="background:${c[2]};padding:1.5px;${HEX}${sm ? ';max-width:100%' : ''}"><div class="grid place-items-center font-extrabold whitespace-nowrap overflow-hidden ${sm ? 'px-1.5 text-[8.5px] h-[18px]' : 'px-2.5 text-[10.5px] h-6'} leading-none" style="background:${c[0]};color:${c[1]};${HEX}" translate="no">${esc(lang() === 'de' ? i[1] : i[0])}</div></div>`; };
  const ARM_DE = { Attack: 'Angriff', Defense: 'Verteidigung', Health: 'Gesundheit', 'March Speed': 'Marschtempo', Damage: 'Schaden' };
  function armStats(L) {   // Armament-Werte zusammengefasst (ohne Truppenart), wie im Showcase
    const r = {};
    ((L && L.arm) || []).forEach((x) => (x[1] || []).forEach((b) => { const k = String(b[1] || '').replace(/^(Infantry|Cavalry|Archer|Siege|Troop|All Troops?)\s+/i, ''); r[k] = (r[k] || 0) + b[2]; }));
    return r;
  }
  const armLbl = (k) => (lang() === 'de' ? ARM_DE[k] || k : k);
  const pct = (v) => (v ? '+' : '') + v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%';
  function inscOf(L) { const out = []; ((L && L.arm) || []).forEach((x) => (x[4] || []).forEach((i) => out.push(i))); return out.sort((a, b) => 'ybg'.indexOf(a[2]) - 'ybg'.indexOf(b[2])); }
  function armList(arm, X) {
    const L = { arm }, ins = inscOf(L), st2 = armStats(L);
    if (!ins.length && !Object.keys(st2).length) return '';
    const ord = ['Attack', 'Defense', 'Health', 'March Speed'];
    const ks = Object.keys(st2).sort((a, b) => (ord.indexOf(a) + 1 || 9) - (ord.indexOf(b) + 1 || 9));
    return `<div class="flex flex-col items-center gap-1">${ins.map(inscPill).join('')}
      <div class="mt-0.5 text-[11px] leading-snug">${ks.map((k) => `<div><span class="text-sky-400">➘</span> <span class="text-slate-100">${esc(armLbl(k))}</span> <b class="text-emerald-400">${pct(st2[k])}</b></div>`).join('')}</div></div>`;
  }
  const STATK = ['cTroops', 'cLv', 'cStars', 'cAw', 'cSk'];
  const fmtV = (k, v) => v == null ? '–' : k === 'cTroops' ? short(v) : /^c(Atk|Def|Hp|Other)$/.test(k) ? v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%' : String(v);
  const cmdHead = (L, right) => `<div class="flex flex-col items-center gap-1 w-[3.4rem]">${cIcon(L.ic && L.ic[0])}${cIcon(L.ic && L.ic[1])}<div class="text-[10px] leading-tight text-center ${right ? 'text-red-200' : 'text-emerald-200'} font-semibold break-words w-full" translate="no">${esc(L.name)}</div></div>`;
  function leaderHtml(L, X, label, d) {
    if (!L) return '';
    const V = cmpVals(Object.assign({}, d || {}, { L, troops: d ? d.troops : null })), ks = STATK.filter((k) => V[k] != null);
    return `<div class="mt-1.5 rounded-xl bg-ink-900/60 border border-ink-700 p-2">
      <div class="text-xs mb-1"><span class="text-slate-400">${label || X.lead}:</span> <b class="text-white" translate="no">${esc(L.name)}</b> <span class="text-slate-500">${esc(L.abbr || '')}</span> · <span class="text-slate-300" translate="no">${esc(L.h.filter(Boolean).join(' + '))}</span></div>
      <div class="flex gap-3"><div class="flex flex-col gap-1">${cIcon(L.ic && L.ic[0])}${cIcon(L.ic && L.ic[1])}</div>
        <div class="grid grid-cols-[auto_auto] gap-x-3 text-[11px] content-start">${ks.map((k) => `<span class="text-slate-400">${X[k]}</span><b class="text-slate-100 tabular-nums">${fmtV(k, V[k])}</b>`).join('')}</div></div>
      <div class="mt-2 flex flex-wrap gap-4 items-start justify-center">${gearForm(L.gear, 32)}${(() => { const g = gearStats(L), ks = Object.keys(g.r).sort((a, b) => (g.r[b].abs ? 0 : g.r[b].v) - (g.r[a].abs ? 0 : g.r[a].v)).slice(0, 8);
          return ks.length || g.tiers ? `<div class="text-[11px] leading-snug"><div class="text-[10px] uppercase tracking-wider text-slate-500">${X.gear}</div><div class="text-slate-300">${X.gTiers}: <b class="text-amber-200">${g.tiers}</b> · ${X.gSpec}: <b class="text-white">${g.spec}</b></div>${ks.map((k) => `<div><span class="text-slate-100">${esc(g.r[k].l)}</span> <b class="text-emerald-400">${gfmt(g.r[k], g.r[k].v)}</b></div>`).join('')}<div class="text-[9px] text-slate-500 mt-0.5">${X.gNote}</div></div>` : ''; })()}${armList(L.arm, X)}</div></div>`;
  }
  function vsGrid(rows, headL, headR) {   // 5 Spalten: Kopf links | Wert | Name + Unterschied | Wert | Kopf rechts
    const N = Math.max(1, rows.length);
    return `<div class="grid" style="grid-template-columns:auto auto 1fr auto auto;column-gap:8px;row-gap:3px;align-items:center">
      ${headL ? `<div style="grid-column:1;grid-row:1 / span ${N}" class="self-start">${headL}</div>` : ''}
      ${rows.map(([lbl, a, b, d, fmt], i) => { const col = d == null || Math.abs(d) < 1e-9 ? 'text-slate-500' : d > 0 ? 'text-emerald-300' : 'text-red-300';
        const ds = d == null ? '' : Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '−') + fmt(Math.abs(d));
        return `<b class="text-right text-[11px] tabular-nums text-slate-100" style="grid-column:2;grid-row:${i + 1}">${a == null ? '–' : fmt(a)}</b>
        <div class="text-center leading-none" style="grid-column:3;grid-row:${i + 1}"><div class="text-[9px] text-slate-500">${lbl}</div><div class="text-[11px] font-bold tabular-nums ${col}">${ds}</div></div>
        <b class="text-left text-[11px] tabular-nums text-red-100" style="grid-column:4;grid-row:${i + 1}">${b == null ? '–' : fmt(b)}</b>`; }).join('')}
      ${headR ? `<div style="grid-column:5;grid-row:1 / span ${N}" class="self-start">${headR}</div>` : ''}</div>`;
  }
  function vsCard(pr, X) {
    const A = cmpVals(pr.us), B = cmpVals(pr.them);
    const main = STATK.filter((k) => A[k] != null && B[k] != null).map((k) => [X[k], A[k], B[k], (v) => fmtV(k, v)]);
    const sa = armStats(pr.us.L), sb = armStats(pr.them.L), ord = ['Attack', 'Defense', 'Health', 'March Speed'];
    const ak = [...new Set([...Object.keys(sa), ...Object.keys(sb)])].sort((a, b) => (ord.indexOf(a) + 1 || 9) - (ord.indexOf(b) + 1 || 9));
    const pf = (v) => v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%';
    const arm = ak.map((k) => [armLbl(k), sa[k] || 0, sb[k] || 0, pf]);
    const ga = gearStats(pr.us.L), gb = gearStats(pr.them.L);
    const gk = [...new Set([...Object.keys(ga.r), ...Object.keys(gb.r)])].sort((a, b) => Math.max(gb.r[b]?.v || 0, ga.r[b]?.v || 0) * (ga.r[b]?.abs || gb.r[b]?.abs ? 0.002 : 1) - Math.max(gb.r[a]?.v || 0, ga.r[a]?.v || 0) * (ga.r[a]?.abs || gb.r[a]?.abs ? 0.002 : 1)).slice(0, 8);
    const gear = [[X.gTiers, ga.tiers, gb.tiers, (v) => String(v)], [X.gSpec, ga.spec, gb.spec, (v) => String(v)]].concat(gk.map((k) => { const o = ga.r[k] || gb.r[k]; return [o.l, ga.r[k]?.v || 0, gb.r[k]?.v || 0, (v) => gfmt(o, v).replace('+', '')]; }));
    const line = ([lbl, a, b, fmt]) => { const d = a - b, col = Math.abs(d) < 1e-9 ? 'text-slate-500' : d > 0 ? 'text-emerald-300' : 'text-red-300', ds = Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '−') + fmt(Math.abs(d));
      return `<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-1 py-[2px] border-b border-ink-800/80 last:border-0"><b class="text-right text-[11px] tabular-nums text-slate-100">${fmt(a)}</b>
        <div class="text-center leading-none min-w-[4rem] max-w-[7.5rem] mx-auto"><div class="text-[8.5px] text-slate-500 leading-tight">${lbl}</div><div class="text-[10.5px] font-bold tabular-nums ${col}">${ds}</div></div><b class="text-left text-[11px] tabular-nums text-red-100">${fmt(b)}</b></div>`; };
    const side = (L, right) => `<div class="flex flex-col items-center gap-1 min-w-0">
      <div class="flex gap-0.5">${cIcon(L.ic && L.ic[0])}${cIcon(L.ic && L.ic[1])}</div>
      <div class="text-[10px] leading-tight text-center font-semibold ${right ? 'text-red-200' : 'text-emerald-200'} break-words w-full" translate="no">${esc(L.name)}</div>
      ${gearForm(L.gear, 30)}
      <div class="flex flex-col items-center gap-0.5 w-full">${inscOf(L).map((i) => inscPill(i, true)).join('')}</div></div>`;
    return `<div class="mt-2 rounded-xl bg-ink-900/70 border border-ink-700 p-2">
      <div class="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-1"><span class="text-emerald-300">${X.us}</span><span class="text-gold-300">⚖️ ${X.cmp}</span><span class="text-red-300">${X.them}</span></div>
      <div class="grid grid-cols-[6rem_1fr_6rem] gap-1.5 items-start">${side(pr.us.L)}
        <div class="min-w-0">${main.map(line).join('')}
          ${ga.tiers || gb.tiers || gk.length ? `<div class="mt-1 pt-1 text-center text-[9px] font-bold uppercase tracking-wider text-slate-400">${X.gear}</div>${gear.map(line).join('')}` : ''}
          ${arm.length ? `<div class="mt-1 pt-1 text-center text-[9px] font-bold uppercase tracking-wider text-slate-400">${X.arm}</div>${arm.map(line).join('')}` : ''}</div>
        ${side(pr.them.L, true)}</div>
      <div class="mt-1 text-[9px] text-slate-500 text-center">${X.gNote}</div></div>`;
  }
  const duo = (pr, d, X) => (pr && pr.us && pr.them && pr.us.L && pr.them.L ? vsCard(pr, X) : leaderHtml(d.L, X, '', d));
  // Füller: nur Namen, Anzahl Märsche, aufklappbar; bei eigenen mit Ankunft
  function fillersHtml(key, d, X, enemy) {
    const names = d.members.map((x) => x[0]).filter((n) => !d.L || n !== d.L.name);
    const uniq = [...new Set(names)];
    if (enemy) return uniq.length ? `<div class="mt-1 text-[11px] text-slate-500">👥 ${X.enFill(uniq.length, names.length)}</div>` : '';
    const open = !!openF[key];
    return `<button type="button" data-aoo-fopen="${esc(key)}" class="mt-1 text-[11px] text-sky-300 hover:underline">👥 ${X.fillers(uniq.length, names.length)} ${open ? '▴' : '▾'}</button>
      ${open ? `<div class="mt-1 flex flex-wrap gap-1">${uniq.map((n) => { const cnt = names.filter((x) => x === n).length, j = d.j && d.j[n], late = j && lateJ(j);
        return `<span class="px-1.5 py-0.5 rounded-md text-[11px] ${late ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40' : 'bg-ink-900 text-slate-200'}" translate="no">${esc(n)}${cnt > 1 ? ` <b>×${cnt}</b>` : ''}${j ? ` <span class="text-[10px] opacity-80">+${j[0]}s · ${short(j[1])}</span>` : ''}</span>`; }).join('')}</div>` : ''}`;
  }
  // Gegenüber eines Ereignisses: unser Leader vs. Gegner-Leader
  const near2 = (list, d) => (list || []).filter((x) => x.b && x.b === d.b && Math.abs(x.min - d.min) <= 2).sort((a, b) => Math.abs(a.min - d.min) - Math.abs(b.min - d.min))[0] || null;
  function pairOf(k, d) {
    const m = match(); if (!m) return null;
    if (k === 'og') { const o = near2(m.enemyRallies, d); return { us: d, them: o }; }
    if (k === 'or') { const o = near2(m.enemyGarrisons, d); return { us: d, them: o }; }
    if (k === 'er') { const o = near2(m.ownGarrisons, d); return { us: o, them: d }; }
    if (k === 'eg') { const o = near2(m.ownRallies, d); return { us: o, them: d }; }
    return null;
  }
  function armSum(L) {
    const r = { atk: 0, def: 0, hp: 0, oth: 0 };
    ((L && L.arm) || []).forEach((x) => (x[1] || []).forEach((b) => { const n = b[1] || ''; const k = /Attack/.test(n) ? 'atk' : /Defense/.test(n) ? 'def' : /Health/.test(n) ? 'hp' : 'oth'; r[k] += b[2]; }));
    return r;
  }
  function cmpVals(d) {
    const L = d && d.L, i = (L && L.info) || {}, a = armSum(L);
    const sum = (v) => (v || []).reduce((x, y) => x + (Number(y) || 0), 0);
    return { cTroops: d ? d.troops : null, cLv: L ? sum(i.lv) : null, cStars: L ? sum(i.st) : null, cAw: L ? (i.aw || []).filter(Boolean).length : null,
      cSk: L ? sum((i.sk || []).join('').split('')) : null, cAtk: L ? a.atk : null, cDef: L ? a.def : null, cHp: L ? a.hp : null, cOther: L ? a.oth : null };
  }
  function cmpHtml(pair, X) {
    if (!pair || !pair.us || !pair.them || !pair.us.L || !pair.them.L) return '';
    const A = cmpVals(pair.us), B = cmpVals(pair.them);
    const f = (k, v) => v == null ? '–' : k === 'cTroops' ? short(v) : /^c(Atk|Def|Hp|Other)$/.test(k) ? v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%' : String(v);
    const rows = ['cTroops', 'cLv', 'cStars', 'cAw', 'cSk', 'cAtk', 'cDef', 'cHp', 'cOther'].filter((k) => A[k] != null && B[k] != null && (A[k] || B[k])).map((k) => {
      const d = A[k] - B[k], col = Math.abs(d) < 1e-9 ? 'text-slate-400' : d > 0 ? 'text-emerald-300' : 'text-red-300';
      const ds = Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '−') + f(k, Math.abs(d)).replace(/^-/, '');
      return `<tr class="border-t border-ink-800"><td class="py-0.5 pr-2 text-slate-400">${X[k]}</td><td class="py-0.5 px-1 text-right text-slate-100 tabular-nums">${f(k, A[k])}</td><td class="py-0.5 px-1 text-right text-red-100 tabular-nums">${f(k, B[k])}</td><td class="py-0.5 pl-1 text-right font-bold tabular-nums ${col}">${ds}</td></tr>`; }).join('');
    return `<div class="mt-2 rounded-lg bg-ink-900/70 border border-ink-700 px-2 py-1.5"><div class="text-[10px] font-bold uppercase tracking-wider text-gold-300">⚖️ ${X.cmp}</div>
      <table class="w-full text-[11px] mt-1"><thead><tr class="text-[10px] text-slate-500"><th></th><th class="text-right px-1 font-semibold text-emerald-200" translate="no">${X.us} · ${esc(pair.us.L.name)}</th><th class="text-right px-1 font-semibold text-red-200" translate="no">${X.them} · ${esc(pair.them.L.name)}</th><th class="text-right pl-1">${X.diff}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  // Erfolg aus unserer Sicht: true = grün, false = rot, null = grau
  function evOk(e) {
    const m = match(), d = e.d;
    if (e.k === 'og') return d.held;
    if (e.k === 'or') return d.enemyLeft === 0 ? true : (d.enemyLeft > 0 ? false : null);
    if (e.k === 'er') { const g = (m.ownGarrisons || []).find((x) => x.b === d.b && Math.abs(x.min - d.min) <= 2); return g ? g.held : null; }
    if (e.k === 'eg') return (d.kpOurs || 0) >= (d.kpTheirs || 0);
    return null;
  }
  const okCol = (ok) => ok === true ? '#34d399' : ok === false ? '#f87171' : '#94a3b8';
  // Heatmap aus Einzelpunkten: Filter Spieler + Zeit + Art, dann zusammenfassen
  function heatPoints() {
    const m = match(); if (!m) return [];
    if (heatMode === 'gar') {
      let gp = (m.gp || []).filter((x) => x[2] >= tFrom && x[2] <= tTo).map((x) => [x[0], x[1], x[3] === 2 || x[5] > swThr ? 2 : 3, x[2], x[4]]);
      if (heatP.startsWith('en:')) gp = gp.filter((p) => p[4] === heatP.slice(3));
      return gp;
    }
    if (heatMode === 'swarm') {
      let sw = (m.sw || []).filter((x) => x[3] && x[3] <= swThr && x[1] >= tFrom && x[1] <= tTo).map((x) => [x[6], x[7], 3, x[1], x[0] === 1 ? x[4] : '', x[0]]);
      if (heatP.startsWith('en:')) sw = sw.filter((p) => p[4] === heatP.slice(3));
      else if (heatP) sw = sw.filter((p) => p[5] === 0 && heatP === 'me:' + m.me);
      return sw;
    }
    const pts = m.pts || [];
    let list = pts.filter((p) => p[3] >= tFrom && p[3] <= tTo && p[2] !== 1 && (heatMode === 'all' || p[2] === 2));
    if (heatP) {
      if (heatP === 'me:' + m.me) { /* alle Punkte des Bericht-Besitzers */ }
      else if (heatP.startsWith('en:')) { const n = heatP.slice(3); list = list.filter((p) => p[4] === n); }
      else if (heatP.startsWith('own:')) { const n = heatP.slice(4); list = [];
        [...(m.ownGarrisons || []).map((g) => [g, 1]), ...(m.ownRallies || []).map((g) => [g, 2])].forEach(([g, k]) => {
          if (g.pos && g.min >= tFrom && g.min <= tTo && k === 2 && (g.members.some((x) => x[0] === n) || (g.L && g.L.name === n))) list.push([g.pos[0], g.pos[1], k, g.min, (g.enemy || [])[0] || '']); }); }
    }
    return list;
  }
  function heatList() {
    if (heatMode === 'off') return [];
    const C = [];
    heatPoints().forEach((p) => { let best = null, bd = 1e9; C.forEach((c) => { const d = Math.hypot(c.sx / c.n - p[0], c.sy / c.n - p[1]); if (d < bd) { bd = d; best = c; } });
      if (!best || bd > 28) { best = { sx: 0, sy: 0, n: 0, k: [0, 0, 0, 0], m: [p[3], p[3]], en: {} }; C.push(best); }
      best.sx += p[0]; best.sy += p[1]; best.n++; best.k[p[2]]++; best.m = [Math.min(best.m[0], Math.floor(p[3])), Math.max(best.m[1], Math.ceil(p[3]))]; if (p[4]) best.en[p[4]] = (best.en[p[4]] || 0) + 1; });
    return C.map((c, i) => ({ i, w: c.n, c: { x: c.sx / c.n, y: c.sy / c.n, n: c.n, k: c.k, m: c.m, en: Object.entries(c.en).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]) } })).sort((a, b) => b.w - a.w);
  }
  let heatCache = [];

  const match = () => (stats && stats[0]) || null;
  const bById = (id) => BLD.find((b) => b.id === id);
  const normN = (s) => String(s || '').normalize('NFKD').replace(/[Łł]/g, 'l').replace(/[Øø]/g, 'o').toLowerCase().replace(/[^a-z0-9]/g, '');
  function reportOf(p) {   // gehört der Spieler zu den Berichten? (ID oder Name)
    const m = match(); if (!m || !p) return null;
    const a = normN(p.name), b = normN(m.me);
    return (p.gid && String(p.gid) === String(m.mePid)) || (a && b && (a === b || (a.length >= 3 && b.includes(a)))) ? m : null;
  }
  function tpCheck(p) {
    if (!p.tp) return null;
    const m = reportOf(p); if (!m || !m.castle || m.castle.length < 2) return { nodata: true };
    const g = i2g(p.tp), a = m.castle[1];               // castle[0] = Start in der Basis, castle[1] = erster TP
    const d = Math.round(Math.hypot(a[1] - g[0], a[2] - g[1]));
    return { d, ok: d <= 20, act: [a[1], a[2]], min: a[0], path: m.castle };
  }
  const nearBld = (pt) => { let best = null, bd = 1e9; BLD.forEach((b) => { const d = Math.hypot(b.x - pt[0], b.y - 22 - pt[1]); if (d < bd) { bd = d; best = b; } }); return bd < 90 ? best : null; };
  function bldEvents(bid) {
    const m = match(); if (!m) return [];
    const ev = [];
    (m.ownGarrisons || []).forEach((d) => d.b === bid && ev.push({ k: 'og', d }));
    (m.ownRallies || []).forEach((d) => d.b === bid && ev.push({ k: 'or', d }));
    (m.enemyRallies || []).forEach((d) => d.b === bid && ev.push({ k: 'er', d }));
    (m.enemyGarrisons || []).forEach((d) => d.b === bid && ev.push({ k: 'eg', d }));
    return ev.sort((a, b) => a.d.min - b.d.min);
  }
  // ---- 75 Entry-TP-Reihenfolge (Leitung trägt ein)
  const ETPC = { r: '#e06666', b: '#6d9eeb' };
  // Farbe eines Platzes: r/b = rote/blaue Seite, A–J = Teamfarbe
  const slotCol = (c) => (c === 'r' ? ETPC.r : c === 'b' ? ETPC.b : c && LETTERS.includes(c) ? teamCol(c) : '#94a3b8');
  function etpHtml(X) {
    const dis = !isLead, E = st.etp;
    const colOpts = [['', '—'], ['r', X.red], ['b', X.blue]].concat(LETTERS.slice(0, st.teams).split('').map((L) => [L, 'Team ' + L]));
    const card = (x, key, num) => `<div class="flex flex-col items-center gap-1 min-w-0">
        ${dis ? `<div class="w-full rounded-md bg-slate-100 text-ink-950 text-center text-[11px] font-bold px-1 py-1.5 truncate shadow" translate="no">${esc(x.p || (key.startsWith('g') && num === 28 ? 'N/A' : '—'))}</div>`
          : `<input list="aooPl" data-aoo-etpn="${key}" value="${esc(x.p)}" placeholder="—" class="w-full rounded-md bg-slate-100 text-ink-950 text-center text-[11px] font-bold px-1 py-1.5 shadow focus:outline-none focus:ring-2 focus:ring-gold-400">`}
        ${dis ? `<div class="px-3 rounded text-white text-xs font-extrabold" style="background:${slotCol(x.c)}">${num}</div>`
          : `<select data-aoo-etpc="${key}" class="w-full min-w-0 appearance-none text-center rounded text-white text-[10.5px] font-extrabold px-0.5 py-0.5 border-0 truncate" style="background:${slotCol(x.c)}">${colOpts.map(([v, l]) => `<option value="${v}" ${v === x.c ? 'selected' : ''} style="background:#0b0d12">${num}${v ? ' ' + esc(v === 'r' || v === 'b' ? l : v) : ''}</option>`).join('')}</select>`}</div>`;
    return `<div class="mt-3 rounded-xl p-2 sm:p-3" style="background:#d2b183">
      <div class="inline-block rounded-lg px-4 py-1.5 text-white font-extrabold text-sm shadow" style="background:#e69138">🚀 ${X.etpTitle}</div>
      ${dis ? '' : `<datalist id="aooPl">${st.players.map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist>`}
      <div class="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2">
        <div class="col-start-4">${card(E.f[0], 'f0', 1)}</div>
        <div class="col-start-3 row-start-2">${card(E.f[1], 'f1', 2)}</div><div class="col-start-5 row-start-2">${card(E.f[2], 'f2', 3)}</div></div>
      ${[0, 1, 2, 3].map((r) => `<div class="mt-2 pt-2 ${r ? 'border-t-2 border-dashed border-ink-950/70' : ''} grid grid-cols-7 gap-1.5 sm:gap-2">${E.g.slice(r * 7, r * 7 + 7).map((x, i) => card(x, 'g' + (r * 7 + i), r * 7 + i + 1)).join('')}</div>`).join('')}
      <div class="mt-2 text-[10px] text-ink-950/70">${X.etpInfo}</div></div>`;
  }
  // ---- 77 Obelisk-TP
  const parseClock = (v) => { v = String(v || '').trim().toLowerCase(); if (!v || /^(jetzt|now|sofort|0)$/.test(v)) return 0; const m = /^(\d{1,2})(?::(\d{1,2}))?$/.exec(v); return m ? Math.max(0, 60 - (Number(m[1]) + (Number(m[2] || 0) / 60))) : 0; };
  const playerByName = (n) => { const a = normN(n); return a ? st.players.find((p) => normN(p.name) === a) || st.players.find((p) => { const b = normN(p.name); return b.length >= 3 && (a.includes(b) || b.includes(a)); }) : null; };
  function otpCheck(b, s1) {   // ok | early | bad | null (keine Berichte)
    if (!s1 || !s1.p) return null;
    if (s1.ok) return 'ok';
    const p = playerByName(s1.p), m = p ? reportOf(p) : null;
    if (!m || !m.castle || m.castle.length < 2) return null;
    const g = i2g([b.x, b.y - 22]), plan = parseClock(s1.t);
    const hit = m.castle.slice(1).find((c) => Math.hypot(c[1] - g[0], c[2] - g[1]) <= 32);
    if (!hit) return 'bad';
    return hit[0] < plan - 1.5 ? 'early' : 'ok';
  }
  function otpState(bid) { const b = bById(bid), L = (st && st.otp[bid]) || []; const r = L.map((x) => otpCheck(b, x)).filter(Boolean); return !r.length ? null : r.every((x) => x === 'ok') ? 'ok' : 'bad'; }
  let otpEdit = false, otpMode = LS.get('aoo_otpmode', 'team') === 'chk' ? 'chk' : 'team', otpDrag = null;
  function otpHtml(b, X, t) {
    const L = st.otp[b.id] || [], dis = !isLead, W = 340, cx = W / 2, cy = W / 2;
    const pos = (i) => { const x = L[i]; if (x && Number.isFinite(x.x) && Number.isFinite(x.y)) return [x.x, x.y];
      const inner = i < 5, k = inner ? i : i - 5, n = inner ? Math.min(5, L.length) : Math.max(1, L.length - 5), r = inner ? 82 : 146, a = -Math.PI / 2 + k / n * Math.PI * 2 + (inner ? 0 : Math.PI / Math.max(5, n)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const SC = { ok: '#34d399', early: '#f87171', bad: '#f87171' }, chk = otpMode === 'chk';
    const svg = `<svg data-aoo-otpsvg="${b.id}" viewBox="0 0 ${W} ${W}" class="w-full max-w-sm mx-auto ${otpEdit ? 'touch-none' : ''}"><circle cx="${cx}" cy="${cy}" r="${L.length > 5 ? 168 : 112}" fill="#eef2f7" fill-opacity=".07"/>
      <circle cx="${cx}" cy="${cy}" r="26" fill="#f59e0b"/><text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="26">🗼</text>
      ${L.map((x, i) => { const [px, py] = pos(i), p = playerByName(x.p), ck = otpCheck(b, x), tcol = p && p.team ? teamCol(p.team) : '#94a3b8', col = chk ? (ck ? SC[ck] : '#64748b') : tcol;
        return `<g data-aoo-otpslot="${b.id}:${i}" transform="translate(${px.toFixed(1)},${py.toFixed(1)})" style="${otpEdit ? 'cursor:grab' : ''}"><circle r="30" fill="${col}" fill-opacity="${chk ? .45 : .3}" stroke="${!chk && ck ? SC[ck] : '#000'}" stroke-width="${!chk && ck ? 5 : 2}" ${ck || chk ? '' : 'stroke-dasharray="4 3"'}/>
          <rect x="-12" y="-40" width="24" height="16" rx="4" fill="${col}"/><text y="-28" text-anchor="middle" font-size="11" font-weight="800" fill="#0b0d12">${i + 1}</text>
          <text y="3" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${esc((x.p || '—').slice(0, 11))}</text>
          ${x.t ? `<text y="17" text-anchor="middle" font-size="10" font-weight="700" fill="#fde68a" stroke="#000" stroke-width="3" paint-order="stroke">${esc(x.t)}</text>` : ''}</g>`; }).join('')}</svg>`;
    const tools = `<div class="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
      <div class="flex gap-0.5 p-0.5 rounded-md bg-ink-900 border border-ink-700"><button type="button" data-aoo-otpmode="team" aria-pressed="${!chk}" class="seg-btn rounded px-2 py-0.5 font-semibold">${X.otpTeam}</button><button type="button" data-aoo-otpmode="chk" aria-pressed="${chk}" class="seg-btn rounded px-2 py-0.5 font-semibold">${X.otpChk}</button></div>
      ${dis ? '' : `<button type="button" data-aoo-otpedit class="px-2 py-0.5 rounded-md border font-semibold ${otpEdit ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-ink-600 text-slate-300'}">${otpEdit ? '✓ ' + X.otpFix : '✥ ' + X.otpMove}</button>${L.some((x) => Number.isFinite(x.x)) ? `<button type="button" data-aoo-otpreset="${b.id}" class="px-2 py-0.5 rounded-md border border-ink-600 text-slate-400">↺ ${X.otpAuto}</button>` : ''}`}</div>`;
    const dl = `<datalist id="aooPl2">${st.players.map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist>`;
    return `<div class="mt-3 rounded-xl border border-gold-500/30 bg-ink-950/60 p-2">
      <div class="text-[11px] font-bold uppercase tracking-wider text-gold-300">🗼 ${X.otpTitle}</div>
      <div class="text-[10px] text-slate-500">${X.otpInfo}</div>${svg}${tools}
      <div class="mt-1 space-y-1">${L.map((x, i) => { const ck = otpCheck(b, x);
        return `<div class="flex flex-wrap items-center gap-1.5 text-xs"><b class="w-5 text-right tabular-nums">${i + 1}</b>
          ${dis ? `<span class="flex-1 text-slate-100" translate="no">${esc(x.p || '—')}</span><span class="text-gold-200 tabular-nums">${esc(x.t || X.now)}</span>`
            : `<input list="aooPl2" data-aoo-otpp="${b.id}:${i}" value="${esc(x.p || '')}" placeholder="${X.name}" class="flex-1 min-w-[7rem] rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs">
              <input data-aoo-otpt="${b.id}:${i}" value="${esc(x.t || '')}" placeholder="${X.now} / 45:30" class="w-24 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs">`}
          <span class="text-[11px] font-bold ${ck === 'ok' ? 'text-emerald-300' : ck ? 'text-red-300' : 'text-slate-500'}">${ck === 'ok' ? '✓ ' + X.tpOk : ck === 'early' ? '✕ ' + X.tooEarly : ck === 'bad' ? '✕ ' + X.tpBad : X.noRepS}</span>
          ${dis ? '' : `<label class="flex items-center gap-1 text-[11px] text-slate-400"><input type="checkbox" data-aoo-otpok="${b.id}:${i}" ${x.ok ? 'checked' : ''}> ${X.markOk}</label><button type="button" data-aoo-otpdel="${b.id}:${i}" class="px-1.5 text-red-300">✕</button>`}</div>`; }).join('')}</div>
      ${dis ? '' : `${dl}<button type="button" data-aoo-otpadd="${b.id}" class="mt-2 px-3 py-1.5 rounded-lg bg-gold-500/90 text-ink-950 text-xs font-semibold">+ ${X.slot}</button>`}</div>`;
  }
  // ---- 78 Wege eines Spielers + 76 Aufgaben
  function plRoute(p) {
    const B = BASES[ourSide()], start = [B.x, B.y], steps = [];
    let tp = null;
    Object.entries(st.otp || {}).forEach(([bid, L]) => L.forEach((x, i) => { if (!tp && x.p && playerByName(x.p) === p) { const b = bById(bid); if (b) tp = { b, t: x.t, n: i + 1 }; } }));
    const ms = p.m.slice(0, p.marches).map((m, i) => Object.assign({ i }, m)).filter((m) => m.b && bById(m.b));
    ms.filter((m) => m.t === 'rally' && m.rm === 'start').forEach((m) => steps.push({ k: 1, a: start, b: bById(m.b), m }));
    const from = tp ? [tp.b.x, tp.b.y - 22] : start;
    if (tp) steps.push({ k: 2, a: start, b: tp.b, tp });
    ms.filter((m) => !(m.t === 'rally' && m.rm === 'start')).forEach((m) => steps.push({ k: 3, a: from, b: bById(m.b), m }));
    return steps;
  }
  function pathsSvg() {
    const p = selPl && findP(selPl); if (!p) return '';
    const ci = p.team ? 2 + LETTERS.indexOf(p.team) : 1, col = p.team ? teamCol(p.team) : '#fff';
    return plRoute(p).map((s) => { const bx = s.b.x, by = s.b.y - 22, [ax, ay] = s.a, d = Math.hypot(bx - ax, by - ay) || 1, ex = bx - (bx - ax) / d * 50, ey = by - (by - ay) / d * 50;
      const c = s.k === 1 ? '#f97316' : col, mi = s.k === 1 ? 0 : ci, mx = (ax + ex) / 2, my = (ay + ey) / 2;
      const lbl = s.k === 2 ? (s.tp.t || TX().now) : 'M' + (s.m.i + 1) + (s.m.t ? ' ' + T()['t_' + s.m.t] : '');
      return `<line x1="${ax}" y1="${ay}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#000" stroke-opacity=".5" stroke-width="13" stroke-linecap="round"/>
        <line x1="${ax}" y1="${ay}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${c}" stroke-width="8" stroke-linecap="round" ${s.k === 2 ? 'stroke-dasharray="26 14"' : ''} marker-end="url(#aooArr${mi})"/>
        <g transform="translate(${mx.toFixed(1)},${my.toFixed(1)})"><circle r="20" fill="${c}" stroke="#000" stroke-width="3"/><text y="8" text-anchor="middle" font-size="22" font-weight="800" fill="#0b0d12">${['', '①', '②', '③'][s.k]}</text>
        <text y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">${esc(lbl)}</text></g>`; }).join('');
  }
  function myTasks(t) {
    const p = selPl && findP(selPl); if (!p) return '';
    const X = TX(), eAll = st.etp.f.map((e, i) => ['f', i, e]).concat(st.etp.g.map((e, i) => ['g', i, e])), eH = eAll.find(([, , e]) => e.p && playerByName(e.p) === p);
    let tp = null; Object.entries(st.otp || {}).forEach(([bid, L]) => L.forEach((x, i) => { if (!tp && x.p && playerByName(x.p) === p) tp = { b: bById(bid), x, n: i + 1 }; }));
    return `<div class="panel rounded-2xl p-3 sm:p-4 mb-3"><div class="font-display text-lg text-gold-300">📋 ${X.tasksOf} <span translate="no">${esc(p.name)}</span> ${p.team ? `<span class="text-sm" style="color:${teamCol(p.team)}">Team ${p.team}</span>` : ''}${p.mid ? ` <span class="text-sm" style="color:${MID_COL}">+ ${t.midT}</span>` : ''}</div>
      <div class="mt-1 flex flex-wrap gap-2 text-xs">${eH ? `<span class="px-2 py-1 rounded-lg text-white font-bold" style="background:${slotCol(eH[2].c)}">🚀 ${X.etpShort} ${eH[0] === 'f' ? X.front + ' ' : ''}#${eH[1] + 1}</span>` : ''}
        ${tp && tp.b ? `<span class="px-2 py-1 rounded-lg bg-ink-900 border border-gold-500/40 text-gold-200">🗼 ${esc(bName(tp.b, t))} · #${tp.n} · ${esc(tp.x.t || X.now)}</span>` : ''}</div>
      <div class="mt-2 space-y-1.5">${p.m.slice(0, p.marches).map((m, i) => `<div class="rounded-lg bg-ink-950/70 border border-ink-700 px-2 py-1.5">
        <div class="text-sm"><b class="text-slate-400">M${i + 1}</b> · <b class="text-white">${t['t_' + m.t]}</b>${m.b && bById(m.b) ? ` → ${esc(bName(bById(m.b), t))}` : ''}${m.t === 'rally' ? ` <span class="text-[11px] text-orange-300">(${m.rm === 'start' ? t.rmStart : t.rmAlways})</span>` : ''}</div>
        ${m.n ? `<div class="mt-0.5 text-xs text-slate-300 whitespace-pre-wrap">${esc(m.n)}</div>` : ''}</div>`).join('')}</div></div>`;
  }
  function bldCount(bid) {   // laut Berichten: eingenommen (eigene Rally gewonnen) / verloren (eigene Garnison gefallen) / gehalten
    const m = match(); if (!m) return { cap: 0, lost: 0, held: 0 };
    return { cap: (m.ownRallies || []).filter((r) => r.b === bid && r.enemyLeft === 0).length, lost: (m.ownGarrisons || []).filter((g) => g.b === bid && g.held === false).length, held: (m.ownGarrisons || []).filter((g) => g.b === bid && g.held === true).length };
  }
  function swCard(g2, X) {   // Swarm-Welle groß: Gesamt-Truppen + alle Märsche
    const b = bById(g2.bid), tot = g2.list.reduce((a, y) => a + y[3], 0);
    return `<div class="rounded-xl bg-ink-950/70 border border-gold-500/40 p-3">
      <div class="flex flex-wrap items-baseline justify-between gap-2"><div class="text-sm font-bold text-gold-300">🐝 ${g2.side ? X.swEn : X.swOwn}${b ? ' · ' + esc(bName(b, T())) : ''}</div><div class="text-xs text-slate-400">${X.min} ${Math.floor(g2.a)}${Math.ceil(g2.b) > Math.floor(g2.a) ? '–' + Math.ceil(g2.b) : ''}</div></div>
      <div class="mt-2 grid grid-cols-2 gap-2 text-center"><div class="rounded-lg bg-ink-900 p-2"><div class="font-display text-xl text-white">${short(tot)}</div><div class="text-[10px] text-slate-400">${X.swTot}</div></div><div class="rounded-lg bg-ink-900 p-2"><div class="font-display text-xl text-white">${g2.list.length}</div><div class="text-[10px] text-slate-400">${X.marchesN('').trim()}</div></div></div>
      <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1">${g2.list.map((y) => `<div class="rounded-lg bg-ink-900/80 px-2 py-1 text-xs flex justify-between gap-2"><span translate="no"><b class="${g2.side ? 'text-red-200' : 'text-emerald-200'}">${esc(y[4])}</b> <span class="text-slate-400">${esc(y[5])}</span></span><b class="tabular-nums text-slate-100">${short(y[3])}</b></div>`).join('')}</div></div>`;
  }
  function swarmAt(bid) {   // Swarm-Märsche an einem Gebäude, in 3-Minuten-Wellen gruppiert
    const m = match(); if (!m) return [];
    const L = (m.sw || []).filter((x) => x[2] === bid && x[3] && x[3] <= swThr).sort((a, b) => a[1] - b[1]), G = [];
    L.forEach((x) => { const g = G.find((y) => y.side === x[0] && x[1] - y.b <= 3); if (g) { g.list.push(x); g.b = x[1]; } else G.push({ side: x[0], a: x[1], b: x[1], list: [x] }); });
    return G;
  }
  const EVI = { og: ['🛡️', '#60a5fa'], or: ['⚔️', '#f5c542'], er: ['🎯', '#f87171'], eg: ['🏰', '#c084fc'] };
  const mem = (list) => list.map((x) => `<span class="text-slate-200" translate="no">${esc(x[0])}</span> <span class="text-slate-500">(${esc(x[1])}${x[2] ? ' + ' + esc(x[2]) : ''})</span>`).join(' · ');
  function evHtml(e, t, X, key) {
    const d = e.d, [ic] = EVI[e.k], ok = evOk(e), col = okCol(ok);
    const res = ok === true ? `<b class="text-emerald-300">✓ ${e.k === 'og' ? X.held : X.win}</b>` : ok === false ? `<b class="text-red-300">✕ ${e.k === 'og' ? X.lost : X.fail}</b>` : `<span class="text-slate-400">${X.unk}</span>`;
    const title = { og: X.og, or: X.or, er: X.er, eg: X.eg }[e.k];
    return `<div class="rounded-lg bg-ink-950/70 border-l-4 px-2 py-1.5" style="border-color:${col}">
      <div class="flex flex-wrap items-baseline justify-between gap-1"><div class="text-xs text-slate-200">${ic} <b class="tabular-nums">${esc(d.t)}</b> <span class="text-slate-500">(${X.min} ${d.min})</span> · ${title}</div><div class="text-xs">${res}</div></div>
      ${(() => { const pr = pairOf(e.k, d), en = e.k === 'er' || e.k === 'eg', opp = pr && (en ? pr.us : pr.them);
        return `<div class="text-[11px] text-slate-400">${X.size} <b class="text-white">${short(d.troops)}</b>${!en && opp && opp.L ? ` · ${X.vs} <span class="text-red-200" translate="no">${esc(opp.L.name)}</span>` : ''}${en && opp && opp.L ? ` · ${X.vs} <span class="text-emerald-200" translate="no">${esc(opp.L.name)}</span>` : ''}</div>
      ${duo(pr, d, X)}
      ${fillersHtml(key || (e.k + d.t), d, X, en)}`; })()}
    </div>`;
  }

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
  const is3 = () => false;
  const LNS = () => (is3() ? LINES3 : LINES);
  const laneMap = () => (is3() ? st.zones : st.lanes);
  const laneNo = (b) => 1 + LINES.filter((L) => b.y - 22 > lineY(L, b.x)).length;
  const bTeam = (b) => (st.bt && st.bt[b.id]) || (laneNo(b) === 3 ? st.mid[0] || '' : laneMap()[laneNo(b)]) || '';
  const laneLbl = (b) => TX().zone + ' ' + ZN[laneNo(b)];
  function lanePoly(n) {   // n = 1..5 (bzw. 1..3)
    const LL = LNS(), N = LL.length + 1;
    let p = [[0, 0], [MAP_W, 0], [MAP_W, MAP_H], [0, MAP_H]];
    if (n > 1) p = clip(p, LL[n - 2], true);
    if (n < N) p = clip(p, LL[n - 1], false);
    return p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
  }
  const garOf = (bid) => { const r = []; st.players.forEach((p) => { for (let i = 0; i < p.marches; i++) if ((p.m[i].t === 'garrison' || p.m[i].t === 'filler') && p.m[i].b === bid) r.push({ p, i }); }); return r; };
  function mapSvg(t) {
    const X = TX(), LM = laneMap(), NL = LNS().length + 1;
    const lanes = Array.from({ length: NL }, (_, i) => i + 1).map((n) => { const L = n === 3 && st.mid.length ? 'M' : LM[n]; return L ? `<polygon points="${lanePoly(n)}" fill="${L === 'M' ? MID_COL : teamCol(L)}" fill-opacity=".16"/>` : ''; }).join('');
    const lines = is3() ? SEG3.map(([a, b], i) => { const L = LINES3[i];
        return `<line x1="0" y1="${lineY(L, 0)}" x2="${MAP_W}" y2="${lineY(L, MAP_W)}" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-dasharray="10 14"/>
        <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-opacity=".8" stroke-width="7" stroke-dasharray="26 12" stroke-linecap="round"/>`; }).join('')
      : SEG.map(([a, b], i) => { const L = LINES[i];
        return `<line x1="0" y1="${lineY(L, 0)}" x2="${MAP_W}" y2="${lineY(L, MAP_W)}" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-dasharray="8 14"/>
        <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-dasharray="22 12" stroke-linecap="round"/>`; }).join('');
    const sideTop = ourSide() === 'top', A1 = ANUBIS.A1, A2 = ANUBIS.A2, ang = Math.atan2(A2[1] - A1[1], A2[0] - A1[0]) * 180 / Math.PI;
    const nx = -(A2[1] - A1[1]), ny = A2[0] - A1[0], nl = Math.hypot(nx, ny), P0 = [A1[0] + 0.32 * (A2[0] - A1[0]), A1[1] + 0.32 * (A2[1] - A1[1])];
    const half = (sgn, txt, col) => { const px = P0[0] + sgn * nx / nl * 46, py = P0[1] + sgn * ny / nl * 46;
      return `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" text-anchor="middle" font-size="26" font-weight="800" fill="${col}" stroke="#000" stroke-width="6" paint-order="stroke">${txt}</text>`; };
    const midLine = `<line x1="${A1[0]}" y1="${A1[1]}" x2="${A2[0]}" y2="${A2[1]}" stroke="#f5c542" stroke-opacity=".85" stroke-width="6" stroke-dasharray="30 14" stroke-linecap="round"/>
      ${half(-1, sideTop ? '▲ ' + X.halfOwn : '▲ ' + X.halfEn, sideTop ? '#6ee7b7' : '#fca5a5')}${half(1, sideTop ? '▼ ' + X.halfEn : '▼ ' + X.halfOwn, sideTop ? '#fca5a5' : '#6ee7b7')}
      ${Object.entries(ANUBIS).map(([k, [x, y]]) => `<g transform="translate(${x},${y})"><circle r="40" fill="#0b0d12" fill-opacity=".85" stroke="#f5c542" stroke-width="5"/><text y="-2" text-anchor="middle" font-size="34">🐺</text><text y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#f5c542">${k}</text></g>`).join('')}`;
    const labels = LANE_LBL.map(([x, y], i) => { const z = i + 1, mid = z === 3, L = mid ? '' : LM[z];
      const txt = mid ? (st.mid.length ? X.midZ + ' · ' + st.mid.join('+') : X.midZ) : L ? 'Team ' + L : ZN[z], c = mid ? (st.mid.length ? MID_COL : '#1f2937') : L ? teamCol(L) : '#1f2937', w = Math.max(76, txt.length * 19 + 24), dark = mid ? st.mid.length : L;
      return `<g transform="translate(${x},${y})"><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="14" fill="${c}" fill-opacity="${dark ? .95 : .8}" stroke="#000" stroke-opacity=".3"/>
        <text x="0" y="11" text-anchor="middle" font-size="30" font-weight="800" fill="${dark ? '#0b0d12' : '#fff'}">${esc(txt)}</text></g>`; }).join('');
    heatCache = heatList();
    const side = ourSide();
    const bases = Object.entries(BASES).map(([k, B]) => { const ours = k === side, col = ours ? '#34d399' : '#f87171', on = selBase === k;
      return `<g data-aoo-base="${k}" style="cursor:pointer"><circle cx="${B.x}" cy="${B.y}" r="${B.r}" fill="${col}" fill-opacity="${on ? .28 : .14}" stroke="${col}" stroke-width="${on ? 9 : 6}" stroke-dasharray="22 12"/>
        <text x="${B.x}" y="${B.y + 12}" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke">${ours ? '🏠 ' + X.ours : '⚠️ ' + X.theirs}</text></g>`; }).join('');
    const lbl = [];
    const heat = heatCache.map(({ c, i, w }) => { const [x, y] = g2i([c.x, c.y]); const r = 9 + Math.sqrt(w) * 3, col = heatMode === 'rally' ? '#f87171' : heatMode === 'swarm' ? '#f5c542' : heatMode === 'gar' ? (c.k[2] >= c.k[3] ? '#f87171' : '#f5c542') : '#fb923c';
      const showL = w >= 2 && !lbl.some(([a, b]) => Math.hypot(a - x, b - y) < 72); if (showL) lbl.push([x, y]);
      return `<g data-aoo-c="${i}" style="cursor:pointer"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" fill-opacity="${selC === i ? .75 : .45}" stroke="${col}" stroke-width="${selC === i ? 6 : 2.5}"/>
        ${showL ? `<text x="${x.toFixed(1)}" y="${(y + 8).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" stroke="#000" stroke-width="5" paint-order="stroke">${w}</text>` : ''}</g>`; }).join('');
    const tps = false ? st.players.filter((p) => p.tp).map((p) => { const [x, y] = p.tp, col = p.team ? teamCol(p.team) : '#e5e7eb', ck = tpCheck(p);
      let extra = '';
      if (ck && ck.act) { const [ax, ay] = g2i(ck.act); extra = `<line x1="${x}" y1="${y}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="${ck.ok ? '#34d399' : '#f87171'}" stroke-width="5" stroke-dasharray="12 8"/>
        <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="16" fill="${ck.ok ? '#34d399' : '#f87171'}" stroke="#000" stroke-width="3"/>`; }
      return `${extra}<g transform="translate(${x},${y})"><path d="M0 0 L-16 -34 A20 20 0 1 1 16 -34 Z" fill="${col}" stroke="#000" stroke-width="3"/>
        <text x="0" y="-62" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">${esc(p.name)}</text></g>`; }).join('') : '';
    const blds = BLD.map((b) => { const g = garOf(b.id).length, L = bTeam(b), own = st.bt && st.bt[b.id], c = own ? teamCol(own) : laneNo(b) === 3 && st.mid.length ? MID_COL : L ? teamCol(L) : '#f5c542', on = selB === b.id;
      const oc2 = b.k === 'ob' ? otpState(b.id) : null;
      const ev = bldEvents(b.id), cnt = (k) => ev.filter((e) => e.k === k).length;
      const oc = cnt('og') + cnt('or'), en = cnt('er') + cnt('eg');
      const badge = ev.length ? `<g transform="translate(${b.x},${b.y + 34})"><rect x="-58" y="-20" width="116" height="34" rx="12" fill="#0b0d12" fill-opacity=".85" stroke="#f5c542" stroke-opacity=".5"/>
        <text x="0" y="6" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">${oc ? '🛡️' + oc : ''}${oc && en ? ' ' : ''}${en ? '🎯' + en : ''}</text></g>` : '';
      return `<g data-aoo-b="${b.id}" class="aoo-bld" style="cursor:pointer">
        ${oc2 ? `<circle cx="${b.x}" cy="${b.y - 22}" r="62" fill="none" stroke="${oc2 === 'ok' ? '#34d399' : '#f87171'}" stroke-width="10" stroke-opacity=".75" filter="url(#aooGlow)"/>` : ''}
        <circle cx="${b.x}" cy="${b.y - 22}" r="${on ? 52 : 44}" fill="${c}" fill-opacity="${on ? .35 : .12}" stroke="${c}" stroke-width="${on ? 6 : 4}" stroke-opacity=".9"/>
        ${own ? `<g transform="translate(${b.x - 40},${b.y - 64})"><rect x="-22" y="-22" width="44" height="44" rx="10" fill="${c}" stroke="#0b0d12" stroke-width="3"/><text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="#0b0d12">${own}</text></g>` : ''}
        ${g ? `<g transform="translate(${b.x + 38},${b.y - 62})"><circle r="22" fill="#f5c542" stroke="#0b0d12" stroke-width="3"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#0b0d12">${g}</text></g>` : ''}
        ${badge}
      </g>`; }).join('');
    return `<svg data-aoo-svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="block w-full h-auto select-none ${tpPlayer ? 'cursor-crosshair' : ''}" xmlns="http://www.w3.org/2000/svg">
      <image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/><defs><filter id="aooGlow"><feGaussianBlur stdDeviation="6"/></filter>${['#f97316', '#fff', ...TEAM_COL].map((c, i) => `<marker id="aooArr${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join('')}</defs>
      ${lanes}${lines}${midLine}${bases}${heat}${blds}${labels}${tps}${pathsSvg()}</svg>`;
  }
  function bldPanel(t) {
    const X = TX();
    if (selBase) {
      const ours = selBase === ourSide();
      return `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl ${ours ? 'text-emerald-300' : 'text-red-300'}">${ours ? '🏠' : '⚠️'} ${selBase === 'top' ? X.baseTop : X.baseBot}</div>
          <div class="text-xs text-slate-400">${ours ? X.ours : X.theirs}${!(st && st.side) && autoSide() ? ' · ' + X.auto : ''}</div></div>
          <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
        ${ours ? etpHtml(X) : ''}`;
    }
    if (selC != null && heatCache.find((h) => h.i === selC)) {
      const c = heatCache.find((h) => h.i === selC).c; const nbI = (() => { const [x, y] = g2i([c.x, c.y]); return nearBld([x, y]); })(), nb = nbI;
      return `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">🔥 ${X.cluster}</div>
          <div class="text-xs text-slate-400">${nb ? X.near + ' ' + esc(bName(nb, t)) : X.field}</div></div>
          <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
        <div class="mt-3 grid grid-cols-3 gap-1.5 text-center">
          <div class="rounded-lg bg-ink-950/70 p-2"><div class="font-display text-xl text-white">${c.n}</div><div class="text-[10px] text-slate-400">${X.fights}</div></div>
          <div class="rounded-lg bg-ink-950/70 p-2"><div class="font-display text-xl text-red-300">${c.k[2]}</div><div class="text-[10px] text-slate-400">${X.hRally}</div></div>
          <div class="rounded-lg bg-ink-950/70 p-2"><div class="font-display text-xl text-gold-300">${c.k[3]}</div><div class="text-[10px] text-slate-400">🐝 ${X.hSwarm}</div></div></div>
        ${heatMode === 'gar' ? `<div class="mt-1 text-[11px] text-slate-400">🛡️ ${X.garInfo}</div>` : ''}
        <div class="mt-2 text-xs text-slate-300">⏱️ ${X.min} ${c.m[0]}–${c.m[1]}</div>
        <div class="mt-1 text-xs text-slate-400">${X.vs}: <span class="text-red-200" translate="no">${esc(c.en.join(', '))}</span></div>`;
    }
    const b = BLD.find((x) => x.id === selB);
    if (!b) {
      const obs = BLD.filter((x) => x.k === 'ob' && (st.otp[x.id] || []).length);
      return `<div class="text-xs text-slate-400">${t.mapHint}</div>
        ${obs.length ? `<div class="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">🗼 ${X.otpTitle}</div><div class="mt-1 flex flex-wrap gap-1.5">${obs.map((x) => { const sx = otpState(x.id);
          return `<button type="button" data-aoo-b="${x.id}" class="px-2 py-1 rounded-lg text-xs border ${sx === 'ok' ? 'border-emerald-400/60 text-emerald-300' : sx === 'bad' ? 'border-red-400/60 text-red-300' : 'border-ink-600 text-slate-300'}">${esc(bName(x, t))} · ${(st.otp[x.id] || []).length}</button>`; }).join('')}</div>` : ''}`;
    }
    const L = bTeam(b), gar = garOf(b.id), dis = !isLead;
    const trSum = (p) => TROOPS.reduce((a, [k]) => a + (p.tr[k] || 0), 0);
    let h = `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">${esc(bName(b, t))}</div>
      <div class="text-xs text-slate-400">${laneLbl(b)}${L ? ` · <b style="color:${teamCol(L)}">Team ${L}</b>` : ''}</div></div>
      <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
      ${b.k === 'ob' ? otpHtml(b, X, t) : ''}
      <label class="mt-2 flex items-center gap-2 text-xs text-slate-300">🚩 ${X.bteam}: ${sel(`data-aoo-bt="${b.id}"`, [['', X.bteamAuto + (laneMap()[laneNo(b)] ? ' (' + laneMap()[laneNo(b)] + ')' : '')]].concat(LETTERS.slice(0, st.teams).split('').map((x) => [x, 'Team ' + x])), (st.bt && st.bt[b.id]) || '', dis)}</label>
      <div class="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">🛡️ ${t.garrison} (${gar.length})</div>
      <div class="mt-1 space-y-1">${gar.length ? gar.map(({ p, i }) => `<div class="flex items-center gap-2 rounded-lg bg-ink-950/70 border border-ink-700 px-2 py-1.5 text-sm">
          ${p.team ? `<span class="text-[10px] font-bold px-1 rounded text-ink-950" style="background:${teamCol(p.team)}">${p.team}</span>` : ''}
          <span class="text-slate-100 truncate" translate="no">${esc(p.name)}</span><span class="text-[11px] text-slate-500">M${i + 1} · ${t['t_' + p.m[i].t]}</span>
          <span class="ml-auto text-[11px] text-slate-400 tabular-nums">${short(trSum(p))}</span>
          ${isLead ? `<button type="button" data-aoo-gdel="${p.k}:${i}" class="px-1.5 rounded text-red-300 hover:bg-red-600 hover:text-white text-xs">✕</button>` : ''}
        </div>`).join('') : `<div class="text-xs text-slate-500">${t.noGar}</div>`}</div>`;
    const bc = bldCount(b.id);
    h += `<div class="mt-3 flex flex-wrap gap-1.5 text-[11px]"><span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">🏳️ ${X.cap} ${bc.cap}</span><span class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 font-bold">🏴 ${X.lostB} ${bc.lost}</span><span class="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">🛡️ ${X.heldB} ${bc.held}</span></div>`;
    const swB = swarmAt(b.id);
    if (swB.length) h += `<div class="mt-4 text-[11px] font-bold uppercase tracking-wider text-gold-300">🐝 ${X.swTitle}</div><div class="mt-1 space-y-2">${swB.map((g) => swCard(Object.assign({ bid: b.id }, g), X)).join('')}</div>`;
    const evAll = bldEvents(b.id), ev = evAll.filter((e) => evF === 'all' || (evF === 'gar' ? (e.k === 'og' || e.k === 'eg') : (e.k === 'or' || e.k === 'er')));
    const fb = (k, l) => `<button type="button" data-aoo-evf="${k}" aria-pressed="${evF === k}" class="seg-btn rounded-md px-2.5 py-1 text-[11px] font-semibold">${l}</button>`;
    h += `<div class="mt-4 flex items-center justify-between gap-2"><div class="text-[11px] font-bold uppercase tracking-wider text-gold-300">📜 ${X.inMatch}</div>
      <div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${fb('all', X.fAll)}${fb('gar', X.fGar)}${fb('rally', X.fRally)}</div></div>`;
    if (ev.length) {
      h += `<div class="mt-1.5 flex flex-wrap gap-1">${ev.map((e) => { const c = okCol(evOk(e)); return `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums" style="background:${c}26;color:${c};box-shadow:inset 0 0 0 1px ${c}66">${EVI[e.k][0]} ${esc(e.d.t)}</span>`; }).join('')}</div>
        <div class="mt-2 space-y-1.5">${ev.map((e, i) => evHtml(e, t, X, b.id + ':' + i)).join('')}</div>`;
    } else h += `<div class="mt-1 text-xs text-slate-500">${X.noMatch}</div>`;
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
    if (!stats && !statsErr) loadStats();
    const dis = !isLead, X = TX();
    const hb = (k, l) => `<button type="button" data-aoo-heat="${k}" aria-pressed="${heatMode === k}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    const toolbar = `<div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-slate-300">🔥 ${X.heat}:</span>
        <div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700">${hb('off', X.hOff)}${hb('all', X.hAll)}${hb('rally', X.hRally)}${hb('gar', '🛡️ ' + X.hGar)}${hb('swarm', '🐝 ' + X.hSwarm)}</div>
        ${heatMode === 'swarm' || heatMode === 'gar' ? `<label class="flex items-center gap-1 text-xs text-slate-300">${X.swMax} ${sel('data-aoo-swthr', [250000, 300000, 350000, 400000, 500000].map((v) => [v, '≤ ' + short(v)]), swThr, false)}</label>` : ''}
        ${(() => { const m = match(); if (!m) return ''; const own = new Set([m.me]); [...(m.ownGarrisons || []), ...(m.ownRallies || [])].forEach((g) => { g.members.forEach((x) => own.add(x[0])); if (g.L) own.add(g.L.name); });
          const opts = [['', X.pAll]].concat([...own].map((n) => [n === m.me ? 'me:' + n : 'own:' + n, '🟢 ' + n])).concat(m.enemies.map((e) => ['en:' + e.name, '🔴 ' + e.name]));
          return sel('data-aoo-heatp', opts, heatP, false, 'max-w-[11rem]'); })()}
        <label class="flex items-center gap-1 text-xs text-slate-300">👤 ${X.selPl}: ${sel('data-aoo-selpl', [['', '—']].concat(st.players.map((p) => [p.k, (p.team ? p.team + ' · ' : '') + p.name])), selPl, false, 'max-w-[10rem]')}</label>
        <label class="flex items-center gap-1 text-xs text-slate-300">${X.side}: ${sel('data-aoo-side', [['', (autoSide() ? (autoSide() === 'top' ? X.sTop : X.sBot) + ' (' + X.auto + ')' : '—')], ['top', X.sTop], ['bot', X.sBot]], (st && st.side) || '', !isLead)}</label>
      </div>
      <div class="flex flex-wrap items-center gap-2 rounded-xl bg-ink-950/60 border border-ink-700 px-3 py-2">
        <span class="text-xs text-slate-300">⏱️ ${X.time}: <b class="text-white tabular-nums" data-aoo-trange>${tFrom}–${tTo} ${X.min}</b></span>
        <input type="range" min="0" max="60" value="${tFrom}" data-aoo-tfrom class="w-24 accent-amber-400">
        <input type="range" min="0" max="60" value="${tTo}" data-aoo-tto class="w-24 accent-amber-400">
        <button type="button" data-aoo-play class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${playT ? X.pause : X.play}</button>
        <button type="button" data-aoo-treset class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${X.reset}</button>
        <div data-aoo-zt class="w-full">${zoneTl()}</div>
      </div>
      <div class="hidden">
        ${isLead ? `<span class="text-sm text-slate-300">📍 ${X.tp}:</span>${sel('data-aoo-tpp', [['', X.tpPick]].concat(st.players.map((p) => [p.k, p.name + (p.tp ? ' ✓' : '')])), tpPlayer, false)}
          ${tpPlayer ? `<span class="text-[11px] text-amber-200">${X.tpHint}</span>${(st.players.find((p) => p.k === tpPlayer) || {}).tp ? `<button type="button" data-aoo-tpdel class="px-2 py-1 rounded-md text-xs text-red-300 border border-red-500/30">${X.tpRemove}</button>` : ''}` : ''}` : ''}
      </div>`;
    return `
      ${noTable ? `<div class="text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">${t.noTable}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-slate-300">${X.zones}:</span>
        ${[5, 4].map((n) => `<label class="flex items-center gap-1 text-xs text-slate-400"><b class="text-slate-200">${ZN[n]}</b> ${sel(`data-aoo-lane="${n}"`, teamOpts(t), st.lanes[n] || '', dis)}</label>`).join('')}
        <span class="flex items-center gap-1 text-xs rounded-md px-1.5 py-0.5 border" style="border-color:${MID_COL}66"><b style="color:${MID_COL}">${X.midZ}</b>${LETTERS.slice(0, st.teams).split('').map((L) => `<label class="flex items-center gap-0.5"><input type="checkbox" data-aoo-midt="${L}" ${st.mid.includes(L) ? 'checked' : ''} ${dis ? 'disabled' : ''}><span style="color:${teamCol(L)}">${L}</span></label>`).join('')}</span>
        ${[2, 1].map((n) => `<label class="flex items-center gap-1 text-xs text-slate-400"><b class="text-slate-200">${ZN[n]}</b> ${sel(`data-aoo-lane="${n}"`, teamOpts(t), st.lanes[n] || '', dis)}</label>`).join('')}
        <button type="button" data-aoo-full="aooMapWrap" class="ml-auto px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.full}</button>
        <span data-aoo-save class="text-xs text-slate-400"></span>
      </div>
      ${toolbar}
      <div id="aooMapWrap" class="aoo-fs grid grid-cols-1 gap-3">
        <div class="aoo-fs-main min-w-0"><div class="panel rounded-2xl p-1.5 overflow-hidden"><div data-aoo-map class="aoo-mapbox">${mapSvg(t)}</div></div>
          <div class="mt-2 flex justify-center"><button type="button" data-aoo-fsexit class="aoo-fs-only hidden px-3 py-1 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${t.exitFull}</button></div></div>
        <div data-aoo-mytasks>${myTasks(t)}</div>
        <aside class="aoo-fs-side panel rounded-2xl p-4 min-h-0" data-aoo-bpanel>${bldPanel(t)}</aside>
      </div>`;
  }
  // Märsche je Zone im gewählten Zeitabschnitt (eigene = Märsche des Bericht-Besitzers, Gegner = verschiedene Gegner-Märsche)
  function zoneTl() {
    const m = match(); if (!m) return '';
    const X = TX(), own = {}, en = {};
    (m.pts || []).forEach((p) => { if (p[3] < tFrom || p[3] > tTo) return; const [x, y] = g2i([p[0], p[1]]); const z = 1 + LINES.filter((L) => y > lineY(L, x)).length;
      (own[z] = own[z] || new Set()).add(p[5]); (en[z] = en[z] || new Set()).add(p[4] + '|' + p[6]); });
    return `<div class="mt-1 grid grid-cols-5 gap-1 text-center">${[5, 4, 3, 2, 1].map((z) => `<div class="rounded-lg bg-ink-900/80 border border-ink-700 px-1 py-1"><div class="text-[11px] font-bold text-slate-200">${ZN[z]}${z === 3 && st.mid.length ? ` <span style="color:${MID_COL}">(${st.mid.join('+')})</span>` : laneMap()[z] && z !== 3 ? ` <span style="color:${teamCol(laneMap()[z])}">(${laneMap()[z]})</span>` : ''}</div>
      <div class="text-[11px] tabular-nums leading-tight"><span class="text-emerald-300">🟢 ${own[z] ? own[z].size : 0}</span><br><span class="text-red-300">🔴 ${en[z] ? en[z].size : 0}</span></div></div>`).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-0.5">${X.ztInfo(m.me)}</div>`;
  }
  function paintTime() {
    const r = rootEl && rootEl.querySelector('[data-aoo-trange]'); if (r) r.textContent = `${tFrom}–${tTo} ${TX().min}`;
    const a = rootEl && rootEl.querySelector('[data-aoo-tfrom]'); if (a) a.value = tFrom;
    const b = rootEl && rootEl.querySelector('[data-aoo-tto]'); if (b) b.value = tTo;
    selC = null; repaintMap();
  }
  function stopPlay() { if (playT) { clearInterval(playT); playT = null; const b = rootEl && rootEl.querySelector('[data-aoo-play]'); if (b) b.textContent = TX().play; } }
  function togglePlay() {
    if (playT) { stopPlay(); return; }
    if (tTo >= 60) tTo = tFrom;
    playT = setInterval(() => { tTo = Math.min(60, tTo + 1); paintTime(); if (tTo >= 60) stopPlay(); }, 350);
    const b = rootEl && rootEl.querySelector('[data-aoo-play]'); if (b) b.textContent = TX().pause;
  }
  function repaintMap() {
    const t = T();
    const m = rootEl.querySelector('[data-aoo-map]'); if (m) m.innerHTML = mapSvg(t);
    const p = rootEl.querySelector('[data-aoo-bpanel]'); if (p) p.innerHTML = bldPanel(t);
    const z = rootEl.querySelector('[data-aoo-zt]'); if (z) z.innerHTML = zoneTl();
  }


  // =====================================================================
  //  📊 Filling (aoo-filling.json – aus Excel-Liste oder automatisch aus Kampfberichten)
  // =====================================================================
  let fill = null, fillErr = false, fillLoading = false;
  let fRep = LS.get('aoo_frep', ''), fSide = 'all', fQ = '', fAllP = false, lateRule = LS.get('aoo_late', 'p25');
  const lateJ = (j) => !!j && j[0] > 0;   // spät = nach dem ersten Treffer angekommen
  const LATE = { rep: (j) => true, s10: (j) => j[0] > 10, s20: (j) => j[0] > 20, p25: (j) => j[2] > 0 && j[1] / j[2] < 0.25, k100: (j) => j[1] < 100000 };
  const isLate = (r, n) => (r.j && r.j[n]) ? lateJ(r.j[n]) : (r.late || []).includes(n);
  // 🧪 Testmodus: ergänzt Beispieldaten für alles, was in den echten Berichten (noch) nicht vorkommt
  let testMode = LS.get('aoo_test', '') === '1', statsRaw = null, fillRaw = null;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const BGP = { sow_e: [1192.2, 1072.9], ob_e: [1282.7, 1072.8], sky_e: [1252.7, 1172.8], da_n: [1132.7, 1162.8] };
  function testStats(m0) {
    const m = clone(m0), og = m.ownGarrisons[0], er = m.enemyRallies[0], or0 = m.ownRallies[0], eg0 = (m.enemyGarrisons || [])[0];
    if (og) m.ownGarrisons.push(Object.assign(clone(og), { b: 'sow_e', pos: BGP.sow_e, t: '21:46', min: 45, held: false, troops: 1650000, kp: 3100000, kpLost: 5200000, test: 1 }));
    if (er) m.enemyRallies.push(Object.assign(clone(er), { b: 'sow_e', pos: BGP.sow_e, t: '21:46', min: 45, troops: 1500000, test: 1 }));
    ['Super Nix', 'HaHHIbal', 'TeamFuzionˢᶜ', 'Ёgoza'].forEach((n, i) => { m.sw.push([1, 45 + i * 0.2, 'sow_e', 305000 + i * 9000, n, 'Ivan IV + Achilles', BGP.sow_e[0], BGP.sow_e[1]]); (m.gp = m.gp || []).push([BGP.sow_e[0], BGP.sow_e[1], 45 + i * 0.2, 3, n, 305000 + i * 9000]); });
    m.gp.push([BGP.sow_e[0], BGP.sow_e[1], 45, 2, er ? er.lead : 'Test', 1500000]);
    if (or0) m.ownRallies.push(Object.assign(clone(or0), { b: 'ob_e', pos: BGP.ob_e, t: '21:51', min: 50, enemyLeft: 0, kp: 2400000, kpLost: 900000, test: 1 }));
    if (eg0) (m.enemyGarrisons = m.enemyGarrisons || []).push(Object.assign(clone(eg0), { b: 'ob_e', pos: BGP.ob_e, t: '21:51', min: 50, kpOurs: 2400000, kpTheirs: 900000, test: 1 }));
    ['ownGarrisons', 'enemyRallies', 'ownRallies', 'enemyGarrisons'].forEach((k) => (m[k] || []).sort((a, b) => a.min - b.min));
    // zweiter Gegner-Leader mit anderen Werten → sichtbare Unterschiede im Vergleich
    const er2 = er && Object.assign(clone(er), { b: 'sky_e', pos: BGP.sky_e, t: '21:56', min: 55, troops: 1250000, test: 1, lead: 'TestGegner' });
    if (er2 && er2.L) { er2.L.name = 'TestGegner'; er2.L.info = { lv: [60, 55], st: [6, 5], aw: [true, false], sk: ['5555', '5511'] }; er2.L.gear = er2.L.gear.slice(0, 6);
      er2.L.arm = (er2.L.arm || []).map((x) => [x[0], (x[1] || []).map((b) => [b[0], b[1], Math.round(b[2] * 6) / 10]), x[2], x[3], (x[4] || []).map((i) => [i[0], i[1], 'g'])]); m.enemyRallies.push(er2); }
    if (og) m.ownGarrisons.push(Object.assign(clone(og), { b: 'sky_e', pos: BGP.sky_e, t: '21:56', min: 55, held: true, troops: 1900000, test: 1 }));
    // Heatmap-Punkte rund um die Test-Kämpfe
    const P = (b, k, mn, n) => { const [x, y] = BGP[b]; m.pts.push([x + (mn % 3) * 4 - 4, y + (mn % 2) * 5 - 2, k, mn, n, 0, 0]); };
    [44, 45, 45, 46, 46, 47].forEach((mn, i) => P('sow_e', i % 3 ? 0 : 2, mn, ['Super Nix', 'HaHHIbal', 'TeamFuzionˢᶜ'][i % 3]));
    [48, 49, 49, 50, 50, 51, 52].forEach((mn, i) => P('ob_e', 0, mn, ['ClownyMaaLaaKii', 'JohnWShepard'][i % 2]));
    [54, 55, 55, 56].forEach((mn, i) => P('sky_e', i ? 0 : 2, mn, 'TestGegner'));
    m.gp.push([BGP.sky_e[0], BGP.sky_e[1], 55, 2, 'TestGegner', 1250000]);
    ['ownGarrisons', 'enemyRallies', 'ownRallies', 'enemyGarrisons'].forEach((k) => (m[k] || []).sort((a, b) => a.min - b.min));
    m.title = '🧪 ' + m.title;
    return m;
  }
  function testFill(reps) {
    const R0 = clone(reps), rep = R0.find((r) => r.src === 'reports');
    // Muster: [Märsche, davon spät] → rot (2/2), gelb (1/1), grün, diagonal (2/1), grün, gelb (1/1)
    const PAT = [[2, 2], [1, 1], [1, 0], [2, 1], [1, 0], [1, 1], [1, 0], [2, 0]];
    if (rep) rep.sides.forEach((sd) => sd.sections.forEach((sc) => {
      const base = sc.rows[0]; if (!base) return;
      const names = sc.cols.slice(0, PAT.length), c = {}, lc = {}, jn = [];
      let tt = 6;
      names.forEach((n, i) => { const [v, l] = PAT[i]; c[n] = v; if (l) lc[n] = l; for (let k = 0; k < l; k++) { jn.push([n, tt, 240000 + i * 30000 + k * 15000, 18]); tt += 7; } });
      if (names[2]) jn.push([names[2], 58, 0, 26]);
      jn.sort((a, b) => a[1] - b[1]);
      const cv = [[0, 1650000], [8, 1400000], [15, 1100000], [22, 1250000], [30, 900000], [38, 1020000], [46, 600000], [55, 300000], [64, 0]];
      sc.rows.push(Object.assign(clone(base), { l: (sc.kind === 'atk' ? 'Atk ' : 'Def ') + (sc.rows.length + 1), t: '21:46', s: '🧪 Test', s_en: '🧪 test', r: sc.kind === 'atk' ? 'Win' : 'Lost', ok: sc.kind === 'atk',
        c, lc, late: Object.keys(lc), j: Object.fromEntries(Object.keys(lc).map((n) => [n, [jn.find((x) => x[0] === n)[1], 0, 1650000]])), cv, st0: 1650000, st: names.filter((n) => c[n] - (lc[n] || 0) > 0), jn,
        atk: sc.kind === 'atk' ? null : { r: 1, s: 4 } }));
    }));
    return R0;
  }
  function applyTest() {
    stats = statsRaw ? (testMode && statsRaw[0] ? [testStats(statsRaw[0])].concat(statsRaw.slice(1)) : statsRaw) : stats;
    fill = fillRaw ? (testMode ? testFill(fillRaw) : fillRaw) : fill;
  }
  function loadFill() {
    if (fillLoading) return; fillLoading = true; fillErr = false;
    kdFile('filling')
      .then((d) => { fillRaw = (d && d.reports) || []; applyTest(); }).catch(() => { fillErr = true; fill = null; })
      .finally(() => { fillLoading = false; if (sub === 'fill' || sub === 'profile') render(); });
  }
  const resOk = (r) => r.ok;
  let fKind = LS.get('aoo_fkind', 'def') === 'atk' ? 'atk' : 'def', fPOpen = LS.get('aoo_fpopen', '1') === '1', fSort = 'fills', fOpenRow = {};
  const FX = () => lang() === 'de' ? { kDef: '🛡️ Garnison', kAtk: '⚔️ Rally', sortBy: 'Sortieren', sFills: 'nach Füllungen', sTeam: 'nach Team', troops: 'Truppen', troopsInfo: 'Truppen = bekannte Truppen beim Nachfüllen (aus den Berichten; Startbesetzung ohne Einzelwerte).',
      empty: 'Ohne Einträge', mainF: 'Hauptfüller', cOk: 'rechtzeitig', cLate1: '1× spät', cLate2: 'ab 2× spät', cMix: '1× rechtzeitig + 1× spät', rs: 'Rally + Swarm', mfTip: 'Name antippen = Hauptfüller (blau)', target: 'Ziel + Leader', bld: 'Gebäude + Leader', start: 'Am Anfang drin (0 s)', startTr: 'Start', joined: 'gejoint', left: 'raus', curve: 'Truppen im Verlauf', noCurve: 'Für diese Zeile gibt es keinen Verlauf (nur aus Kampfberichten).', tap: 'Zeile antippen = Verlauf', sec: 's', noTeam: 'ohne Team' }
    : { kDef: '🛡️ Garrison', kAtk: '⚔️ Rally', sortBy: 'Sort', sFills: 'by fills', sTeam: 'by team', troops: 'Troops', troopsInfo: 'Troops = known troops when joining (from the reports; starting members have no single values).',
      empty: 'No entries', mainF: 'main filler', cOk: 'on time', cLate1: '1× late', cLate2: '2×+ late', cMix: '1× on time + 1× late', rs: 'rally + swarm', mfTip: 'tap a name = main filler (blue)', target: 'Target + leader', bld: 'Building + leader', start: 'In from the start (0 s)', startTr: 'Start', joined: 'joined', left: 'left', curve: 'Troops over time', noCurve: 'No timeline for this row (only from battle reports).', tap: 'Tap a row = timeline', sec: 's', noTeam: 'no team' };
  function fillStats(rep, sides) {
    const P = {};
    sides.forEach((sd) => sd.sections.forEach((sec) => {
      sec.cols.forEach((n, j) => { const p = (P[n] = P[n] || { n, fills: 0, ev: 0, late: 0, asg: 0, asgHit: 0, tr: 0 }); if (sec.assigned[j]) p.asg += sec.rows.length; });
      sec.rows.forEach((r) => {
        Object.entries(r.c).forEach(([n, v]) => {
          const p = (P[n] = P[n] || { n, fills: 0, ev: 0, late: 0, asg: 0, asgHit: 0, tr: 0 });
          p.fills += v; p.ev += 1; if (isLate(r, n)) p.late += 1;
          const j = sec.cols.indexOf(n); if (j >= 0 && sec.assigned[j]) p.asgHit += 1;
        });
        (r.jn || []).forEach((x) => { if (x[3] === 18 && P[x[0]]) P[x[0]].tr += x[2] || 0; });
      });
    }));
    return Object.values(P).sort((a, b) => b.fills - a.fills || b.ev - a.ev || a.n.localeCompare(b.n));
  }
  const teamOfName = (n) => { if (!st) return ''; const a = normN(n); const p = st.players.find((x) => { const b = normN(x.name); return b && a && (a === b || (b.length >= 3 && a.includes(b)) || (a.length >= 3 && b.includes(a))); }); return p ? p.team : ''; };
  function curveSvg(r) {
    const F = FX(), cv = r.cv || [], jn = r.jn || [];
    if (!cv.length) return `<div class="text-xs text-slate-500">${F.noCurve}</div>`;
    const W = 640, H = 210, L = 52, Rr = 16, top = 16, bot = 150;
    const tMax = Math.max(10, ...cv.map((x) => x[0]), ...jn.map((x) => x[1])), yMax = Math.max(1, ...cv.map((x) => x[1]));
    const X = (t) => L + t / tMax * (W - L - Rr), Y = (v) => bot - v / yMax * (bot - top);
    const at = (t) => { let v = cv[0][1]; cv.forEach((x) => { if (x[0] <= t) v = x[1]; }); return v; };
    let g = '';
    [0, .5, 1].forEach((f) => { const v = yMax * f; g += `<line x1="${L}" y1="${Y(v).toFixed(1)}" x2="${W - Rr}" y2="${Y(v).toFixed(1)}" stroke="#2e3a55" stroke-dasharray="3 4"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#94a3b8">${short(v)}</text>`; });
    g += `<polyline points="${cv.map((x) => X(x[0]).toFixed(1) + ',' + Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="#22d3ee" stroke-width="3.5" stroke-linejoin="round"/>`;
    g += `<circle cx="${X(cv[0][0])}" cy="${Y(cv[0][1])}" r="5" fill="#a5f3fc"/><circle cx="${X(cv[cv.length - 1][0])}" cy="${Y(cv[cv.length - 1][1])}" r="5" fill="#a5f3fc"/>`;
    jn.forEach((x, i) => { const xx = X(x[1]), yy = Y(at(x[1])), c = x[3] === 18 ? '#f5c542' : '#f87171', ly = bot + 18 + (i % 3) * 14;
      g += `<line x1="${xx.toFixed(1)}" y1="${top}" x2="${xx.toFixed(1)}" y2="${bot}" stroke="${c}" stroke-opacity=".5" stroke-dasharray="3 3"/><circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="6" fill="${c}" stroke="#000"/>
        <text x="${xx.toFixed(1)}" y="${ly}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${c}">${esc(x[0])} ${x[3] === 18 ? '+' + short(x[2]) : '↩'}</text>`; });
    g += `<line x1="${L}" y1="${bot}" x2="${W - Rr}" y2="${bot}" stroke="#475569"/>`;
    for (let t = 0; t <= tMax; t += tMax > 80 ? 20 : 10) g += `<text x="${X(t).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#64748b">${t}${F.sec}</text>`;
    return `<div class="text-[11px] font-bold uppercase tracking-wider text-gold-300 mb-1">📉 ${F.curve}</div><svg viewBox="0 0 ${W} ${H}" class="w-full h-auto max-w-3xl">${g}</svg>
      <div class="mt-1 text-[11px] text-slate-300"><b class="text-slate-400">⏱️ ${F.start}:</b> <span translate="no">${esc((r.st || []).join(', ') || '–')}</span> · ${F.startTr} <b class="text-white">${short(r.st0 || cv[0][1])}</b></div>
      <div class="mt-0.5 flex flex-wrap gap-1">${jn.map((x) => `<span class="px-1.5 py-0.5 rounded text-[10px] ${x[3] === 18 ? 'bg-amber-400/15 text-amber-200' : 'bg-red-500/15 text-red-200'}" translate="no">+${x[1]}${F.sec} ${esc(x[0])} ${x[3] === 18 ? F.joined + ' · ' + short(x[2]) : F.left}</span>`).join('')}</div>`;
  }
  function cellStyle(v, lc) {   // grün = rechtzeitig, gelb = 1× spät, rot = ab 2× spät, diagonal = 1× rechtzeitig + 1× spät
    const on = v - lc;
    if (lc >= 2) return 'background:rgba(248,113,113,.32);color:#fecaca;box-shadow:inset 0 0 0 1px rgba(248,113,113,.7)';
    if (lc === 1 && on >= 1) return 'background:linear-gradient(135deg,rgba(52,211,153,.5) 50%,rgba(250,204,21,.5) 50%);color:#fff;box-shadow:inset 0 0 0 1px rgba(250,204,21,.6)';
    if (lc === 1) return 'background:rgba(250,204,21,.3);color:#fef08a;box-shadow:inset 0 0 0 1px rgba(250,204,21,.7)';
    return 'background:rgba(52,211,153,.22);color:#a7f3d0;box-shadow:inset 0 0 0 1px rgba(52,211,153,.5)';
  }
  const mfKey = (sec) => sec.b || sec.title || '';
  const isMain = (sec, n) => !!(st && st.mf && (st.mf[mfKey(sec)] || []).includes(n));
  function secHtml(sec, t, key) {
    const q = fQ.trim().toLowerCase(), F = FX();
    const hit = (n) => q && n.toLowerCase().includes(q);
    const tot = sec.cols.map((n) => sec.rows.reduce((a, r) => a + (r.c[n] || 0), 0));
    const wins = sec.rows.filter(resOk).length, unk = sec.rows.filter((r) => r.r === '?').length;
    const bnm = sec.b && bById(sec.b) ? bName(bById(sec.b), t) : ((EN() && sec.title_en) || sec.title);
    const th = sec.cols.map((n, j) => { const main = sec.assigned[j] || isMain(sec, n);
      return `<th class="px-1 pb-1 align-bottom"><${isLead ? `button type="button" data-aoo-mf="${esc(mfKey(sec))}|${esc(n)}" title="${F.mfTip}"` : 'div'} class="text-[11px] font-semibold leading-tight max-w-[6.5rem] break-words px-1 py-0.5 rounded ${main ? 'bg-sky-500/30 text-sky-100' : 'text-slate-200'} ${hit(n) ? 'ring-2 ring-gold-400 text-gold-200' : ''}" translate="no">${esc(n)}</${isLead ? 'button' : 'div'}></th>`; }).join('');
    const nc = sec.cols.length + 4;
    const atkB = (a) => !a ? '' : a.r && a.s ? `<div class="mt-0.5 text-[10px] font-bold text-orange-300">🎯+🐝 ${F.rs}</div>` : a.r ? `<div class="mt-0.5 text-[10px] font-bold text-red-300">🎯 Rally</div>` : a.s ? `<div class="mt-0.5 text-[10px] font-bold text-gold-300">🐝 Swarm</div>` : '';
    const rows = sec.rows.map((r, ri) => { const rk = key + ':' + ri, open = !!fOpenRow[rk], rc = r.r === '?' ? '#94a3b8' : r.ok ? '#34d399' : '#f87171';
      return `<tr class="border-t border-ink-800 ${r.cv ? 'cursor-pointer' : ''} hover:bg-ink-800/40" data-aoo-frow="${esc(rk)}">
        <td class="aoo-sticky px-2 py-1.5 whitespace-nowrap text-xs font-semibold text-slate-200" style="box-shadow:inset 3px 0 0 ${rc}">${r.cv ? (open ? '▾ ' : '▸ ') : ''}${esc(r.l)}</td>
        <td class="px-1.5 py-1.5 text-xs tabular-nums text-slate-300 whitespace-nowrap">${esc(r.t)}</td>
        <td class="px-1.5 py-1.5 text-[11px] leading-tight min-w-[8rem] max-w-[11rem]"><div class="text-slate-100">${esc(bnm)}</div>
          ${r.ld ? `<div class="text-sky-200" translate="no">👑 ${esc(r.ld)}</div><div class="text-[10px] text-slate-500" translate="no">${esc((r.lh || []).filter(Boolean).join(' + '))}</div>` : ''}
          <div class="text-[10px] text-slate-500 truncate">${esc(EN() && r.s_en ? r.s_en : r.s)}</div></td>
        <td class="px-1 py-1.5 text-center"><span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${r.r === '?' ? 'bg-ink-800 text-slate-400' : r.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}">${esc(t['fRes_' + r.r] || r.r)}</span>${atkB(r.atk)}</td>
        ${sec.cols.map((n) => { const v = r.c[n] || 0, lc = Math.min(v, r.lc ? (r.lc[n] || 0) : ((r.late || []).includes(n) ? 1 : 0));
          return `<td class="text-center tabular-nums text-xs py-1.5 ${hit(n) ? 'bg-gold-500/10' : ''}">${v ? `<span class="inline-grid place-items-center w-6 h-6 rounded-md font-bold ${v >= 2 ? 'text-sm' : ''}" style="${cellStyle(v, lc)}">${v}</span>` : '<span class="text-ink-700">·</span>'}</td>`; }).join('')}
      </tr>${open ? `<tr><td colspan="${nc}" class="px-2 py-2 bg-ink-950/70">${curveSvg(r)}</td></tr>` : ''}`; }).join('');
    const hd = (l) => `<th class="text-left text-[10px] uppercase tracking-wider text-slate-500 font-medium px-1.5 align-bottom pb-1">${l}</th>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <div><div class="font-display text-lg text-gold-300">${sec.kind === 'atk' ? '⚔️' : '🛡️'} ${esc(sec.kind === 'atk' && sec.b ? 'Rally → ' + bnm : bnm + (sec.b ? ' – ' + t.garrison : ''))}</div>
          <div class="text-[11px] text-slate-400">${esc((EN() && sec.sub_en) || sec.sub || '')}${sec.rows.some((r) => r.cv) ? ' · ' + F.tap : ''}${isLead ? ' · ' + F.mfTip : ''}</div></div>
        <div class="flex gap-1 text-[11px]"><span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">✓ ${wins}</span><span class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 font-bold">✕ ${sec.rows.length - wins - unk}</span>${unk ? `<span class="px-2 py-0.5 rounded-full bg-ink-800 text-slate-400 font-bold">? ${unk}</span>` : ''}</div>
      </div>
      ${sec.rows.length ? `<div class="overflow-x-auto -mx-1 px-1"><table class="text-sm border-separate border-spacing-0">
        <thead><tr><th class="aoo-sticky text-left text-[10px] uppercase tracking-wider text-slate-500 font-medium px-2 align-bottom pb-1">#</th>${hd(t.fTime)}${hd(sec.kind === 'atk' ? F.target : F.bld)}${hd(t.fRes)}${th}</tr></thead>
        <tbody>${rows}
          <tr class="border-t-2 border-gold-500/30"><td class="aoo-sticky px-2 py-1.5 text-xs font-bold text-gold-300">${t.fTotal}</td><td></td><td></td><td></td>
            ${tot.map((v, j) => `<td class="text-center text-xs font-bold tabular-nums py-1.5 ${hit(sec.cols[j]) ? 'bg-gold-500/10' : ''} ${v ? 'text-white' : 'text-slate-600'}">${v}</td>`).join('')}</tr>
        </tbody></table></div>` : `<div class="text-xs text-slate-500">${t.fNoSec}</div>`}
    </div>`;
  }
  function fillHtml(t) {
    if (!fill && !fillErr) { loadFill(); return `<div class="py-12 text-center text-sm text-slate-400">${t.fLoading}</div>`; }
    if (fillErr || !fill.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.fErr}</div>`;
    if (!st && !stLoading) loadState(false);
    const F = FX();
    const rep = fill.find((r) => r.id === fRep) || fill[0]; fRep = rep.id;
    const sides0 = fSide === 'all' || !rep.sides.some((s) => s.name === fSide) ? rep.sides : rep.sides.filter((s) => s.name === fSide);
    const sides = sides0.map((sd) => Object.assign({}, sd, { sections: sd.sections.filter((sc) => (sc.kind || 'def') === fKind) }));
    let stats = fillStats(rep, sides);
    stats.forEach((p) => { p.team = teamOfName(p.n); });
    const hasTeam = stats.some((p) => p.team);
    if (fSort === 'team' && hasTeam) stats = stats.slice().sort((a, b) => (a.team || '~').localeCompare(b.team || '~') || b.fills - a.fills);
    const q = fQ.trim().toLowerCase();
    const shown = fAllP || q ? stats.filter((p) => !q || p.n.toLowerCase().includes(q)) : stats.slice(0, 10);
    const maxF = Math.max(1, ...stats.map((p) => p.fills));
    const chip = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    // alle Gebäude: Abschnitte mit Gebäude-ID, dazu leere Gebäude als Liste
    const EB = I18N.en.B, secsAll = [];
    sides.forEach((sd) => sd.sections.forEach((sc, si) => secsAll.push([sd, sc, sd.name + ':' + fKind + ':' + si])));
    const withB = new Set(secsAll.map(([, sc]) => sc.b).filter(Boolean));
    const kinds = new Set(secsAll.filter(([, sc]) => !sc.b).map(([, sc]) => Object.keys(EB).find((k) => (sc.title || '').toLowerCase().includes(String(EB[k]).toLowerCase()))).filter(Boolean));
    const anyB = secsAll.some(([, sc]) => sc.b);
    const emptyL = anyB || !secsAll.length ? BLD.filter((b) => !withB.has(b.id)).map((b) => bName(b, t)) : Object.keys(t.B).filter((k) => !kinds.has(k)).map((k) => t.B[k]);
    const ordered = secsAll.slice().sort((a, b) => { const ia = a[1].b ? BLD.findIndex((x) => x.id === a[1].b) : 99, ib = b[1].b ? BLD.findIndex((x) => x.id === b[1].b) : 99; return ia - ib; });
    return `
      <div class="flex gap-1.5 overflow-x-auto pb-1">${fill.map((r) => chip(`data-aoo-frep="${esc(r.id)}"`, r.id === rep.id, (r.src === 'reports' ? '🤖 ' : '📄 ') + esc(r.title))).join('')}</div>
      <div class="text-[11px] text-slate-400 -mt-2">${esc((EN() && rep.note_en) || rep.note || '')}</div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700">${chip('data-aoo-fkind="def"', fKind === 'def', F.kDef)}${chip('data-aoo-fkind="atk"', fKind === 'atk', F.kAtk)}</div>
        ${rep.sides.length > 1 ? `<div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700 overflow-x-auto">${chip('data-aoo-fside="all"', fSide === 'all', t.fAll)}${rep.sides.map((s) => chip(`data-aoo-fside="${esc(s.name)}"`, fSide === s.name, esc(s.name))).join('')}</div>` : ''}
        <input data-aoo-fq value="${esc(fQ)}" placeholder="${t.fSearch}" class="flex-1 min-w-[10rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm focus:outline-none focus:border-gold-500/60">
      </div>
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" data-aoo-fpopen class="font-display text-lg text-gold-300">${fPOpen ? '▾' : '▸'} 🏅 ${t.fPlayers} <span class="text-xs text-slate-400 font-sans">(${stats.length})</span></button>
          ${fPOpen && hasTeam ? `<div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${chip('data-aoo-fsort="fills"', fSort === 'fills', F.sFills)}${chip('data-aoo-fsort="team"', fSort === 'team', F.sTeam)}</div>` : ''}
        </div>
        ${fPOpen ? `<div class="mt-2 space-y-1">${shown.map((p) => `<div class="grid grid-cols-[1.5rem_1fr_auto] items-center gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5">
            <span class="text-xs text-slate-500 tabular-nums">${stats.indexOf(p) + 1}</span>
            <div class="min-w-0"><div class="flex items-center gap-2">${p.team ? `<span class="text-[10px] font-bold px-1 rounded text-ink-950" style="background:${teamCol(p.team)}">${p.team}</span>` : ''}<span class="text-sm text-slate-100 truncate" translate="no">${esc(p.n)}</span>
              ${p.asg ? `<span class="text-[10px] px-1.5 rounded bg-sky-500/20 text-sky-200">${t.fAssigned} ${p.asgHit}/${p.asg}</span>` : ''}</div>
              <div class="mt-1 h-1.5 rounded-full bg-ink-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300" style="width:${Math.round(p.fills / maxF * 100)}%"></div></div></div>
            <div class="text-right text-[11px] text-slate-400 whitespace-nowrap"><b class="text-white text-sm tabular-nums">${p.fills}</b> ${p.fills === 1 ? t.fFill1 : t.fFills}${p.tr ? ` · 🪖 <b class="text-slate-200">${short(p.tr)}</b>` : ''}<br>${p.ev} ${t.fEvents}${p.late ? ` · <span class="text-amber-300">${p.late} ${t.fLate}</span>` : ''}</div>
          </div>`).join('') || `<div class="text-xs text-slate-500">${t.fNoSec}</div>`}</div>
          ${!q && stats.length > 10 ? `<button type="button" data-aoo-fallp class="mt-2 w-full px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${fAllP ? t.fShowLess : t.fShowAll + ` (${stats.length})`}</button>` : ''}
          ${stats.some((p) => p.tr) ? `<div class="mt-1 text-[10px] text-slate-500">🪖 ${F.troopsInfo}</div>` : ''}` : ''}
      </div>
      <div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
        <span><span class="inline-block w-3 h-3 rounded bg-sky-500/40 align-middle"></span> ${F.mainF}</span>
        <span><b class="text-gold-300">2</b> ${t.fLeg2}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:rgba(52,211,153,.4)"></span> ${F.cOk}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:rgba(250,204,21,.45)"></span> ${F.cLate1}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:rgba(248,113,113,.5)"></span> ${F.cLate2}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:linear-gradient(135deg,rgba(52,211,153,.7) 50%,rgba(250,204,21,.7) 50%)"></span> ${F.cMix}</span>
        <span class="text-slate-500">(${t.fLateInfo})</span>
        <span class="text-emerald-300">▌ ${t.fLegOk}</span><span class="text-red-300">▌ ${t.fLegBad}</span>
      </div>
      ${ordered.map(([sd, sc, k]) => `${rep.sides.length > 1 ? `<div class="text-[11px] uppercase tracking-wider text-slate-500 -mb-2">${esc(sd.name)}</div>` : ''}${secHtml(sc, t, k)}`).join('')}
      ${emptyL.length ? `<div class="panel rounded-2xl p-3"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🏛️ ${F.empty}</div><div class="flex flex-wrap gap-1">${emptyL.map((n) => `<span class="px-2 py-0.5 rounded-md bg-ink-950/70 border border-ink-700 text-[11px] text-slate-400">${esc(n)}</span>`).join('')}</div></div>` : ''}`;
  }


  // =====================================================================
  //  📈 Analyse (aoo-stats.json – automatisch aus Kampfberichten, nur AOO)
  // =====================================================================
  let stats = null, statsErr = false, statsLoading = false; const sOpen = {};
  function loadStats() {
    if (statsLoading) return; statsLoading = true; statsErr = false;
    kdFile('stats')
      .then((d) => { statsRaw = (d && d.matches) || []; applyTest(); }).catch(() => { statsErr = true; stats = null; })
      .finally(() => { statsLoading = false; if (sub === 'stats' || sub === 'map' || sub === 'players' || sub === 'troops' || sub === 'profile' || sub === 'matches') render(); });
  }
  const GEAR_IC = ['⚔️', '🪖', '🛡️', '🧤', '👖', '👢', '💍', '💍'];
  const heroes = (h) => `<span class="text-slate-100" translate="no">${esc(h[0] || '–')}</span>${h[1] ? `<span class="text-slate-500"> + </span><span class="text-slate-300" translate="no">${esc(h[1])}</span>` : ''}`;
  function gearHtml(g, t) {
    if (!g || !g.length) return `<div class="text-[11px] text-slate-500">${t.sNoGear}</div>`;
    const de = lang() === 'de';
    return `<div class="flex flex-wrap gap-1">${g.map((x) => `<span class="px-1.5 py-0.5 rounded-md bg-ink-950 border border-ink-700 text-[11px] text-slate-200" translate="no">${GEAR_IC[x[0] - 1] || '•'} ${esc(de ? x[2] : x[1])}</span>`).join('')}</div>`;
  }
  const tile = (ic, l, v, cls = 'text-white') => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2.5"><div class="text-[10px] uppercase tracking-wider text-slate-400">${ic} ${l}</div><div class="mt-0.5 font-display text-xl tabular-nums ${cls}">${v}</div></div>`;
  const tog = (k, t, n) => `<button type="button" data-aoo-sopen="${k}" class="mt-2 w-full px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${sOpen[k] ? t.sLess : t.sMore + (n ? ` (${n})` : '')}</button>`;
  // Zeitachse 0–60 Min.: Gegner-Rallys (rot, oben) und eigene Rallys (gold, unten)
  let chMode = LS.get('aoo_chart', 'rally') === 'gar' ? 'gar' : 'rally', chSel = null;
  function swWaves(m) {
    const W = []; [...new Set((m.sw || []).map((x) => x[2]).filter(Boolean))].forEach((b) => swarmAt(b).forEach((g) => W.push(Object.assign({ bid: b }, g))));
    return W.sort((a, b) => a.a - b.a);
  }
  function chartItems(m) {
    const it = [];
    if (chMode === 'rally') {
      (m.ownRallies || []).forEach((d, i) => it.push({ id: 'or:' + i, up: true, min: d.min, v: d.troops, col: '#34d399', k: 'or', d, t: d.t }));
      (m.enemyRallies || []).forEach((d, i) => it.push({ id: 'er:' + i, up: false, min: d.min, v: d.troops, col: '#f87171', k: 'er', d, t: d.t }));
      swWaves(m).forEach((g, i) => it.push({ id: 'sw:' + i, up: g.side === 0, min: g.a, v: g.list.reduce((a, x) => a + x[3], 0), col: '#f5c542', k: 'sw', d: g, t: '' }));
    } else {
      (m.ownGarrisons || []).forEach((d, i) => it.push({ id: 'og:' + i, up: true, min: d.min, v: d.troops, col: '#60a5fa', k: 'og', d, t: d.t }));
      (m.enemyGarrisons || []).forEach((d, i) => it.push({ id: 'eg:' + i, up: false, min: d.min, v: d.troops, col: '#c084fc', k: 'eg', d, t: d.t }));
    }
    return it;
  }
  function rallyChart(m, T) {
    const W = 440, H = 290, L = 30, R = 14, top = 26, mid = 145, bot = 264, x = (mn) => L + Math.min(60, Math.max(0, mn)) / 60 * (W - L - R);
    const st0 = /(\d{1,2}):(\d{2})\s*$/.exec(m.start || ''); const base = st0 ? (+st0[1]) * 60 + (+st0[2]) : null;
    const clock = (mn) => base == null ? Math.round(mn) + "'" : String(Math.floor((base + mn) / 60) % 24).padStart(2, '0') + ':' + String(Math.round(base + mn) % 60).padStart(2, '0');
    let g = '';
    for (let mn = 0; mn <= 60; mn += 5) {
      const X = x(mn).toFixed(1), big = mn % 15 === 0;
      g += `<line x1="${X}" y1="${top}" x2="${X}" y2="${bot}" stroke="#2e3a55" stroke-width="${big ? 1.2 : .6}" ${big ? '' : 'stroke-dasharray="3 3"'}/>`;
      if (mn % 10 === 0) g += `<text x="${X}" y="${bot + 18}" text-anchor="middle" font-size="13" fill="#64748b">${mn}'</text><text x="${X}" y="${top - 10}" text-anchor="middle" font-size="12" fill="#64748b">${clock(mn)}</text>`;
    }
    g += `<line x1="${L}" y1="${mid}" x2="${W - R}" y2="${mid}" stroke="#64748b" stroke-width="1.2"/>`;
    g += `<text x="${L - 6}" y="${(top + mid) / 2 + 4}" text-anchor="end" font-size="17">🟢</text><text x="${L - 6}" y="${(mid + bot) / 2 + 4}" text-anchor="end" font-size="17">🔴</text>`;
    const it = chartItems(m), maxV = Math.max(1, ...it.map((a) => a.v));
    const srt = it.slice().sort((a, b) => a.min - b.min);
    srt.forEach((a) => { const grp = srt.filter((b) => b.up === a.up && Math.abs(b.min - a.min) < 1.6); a.gn = grp.length; a.gi = grp.indexOf(a); });
    srt.forEach((a) => {
      const bw = a.gn > 1 ? 6 : 10, X = x(a.min) + (a.gi - (a.gn - 1) / 2) * 7, h = 12 + (a.v / maxV) * (mid - top - 16), on = chSel === a.id, y = a.up ? mid - h : mid;
      g += `<g data-aoo-chs="${a.id}" style="cursor:pointer"><rect x="${(X - bw / 2 - 2).toFixed(1)}" y="${a.up ? top : mid}" width="${bw + 4}" height="${a.up ? mid - top : bot - mid}" fill="transparent"/>
        <rect x="${(X - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2.5" fill="${a.col}" ${on ? 'stroke="#fff" stroke-width="2.5"' : ''}/></g>`;
    });
    const chips = srt.map((a) => `<button type="button" data-aoo-chs="${a.id}" class="px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums" style="color:${a.col};background:${a.col}${chSel === a.id ? '40' : '1a'};box-shadow:inset 0 0 0 1px ${a.col}${chSel === a.id ? 'cc' : '55'}">${a.up ? '▲' : '▼'} ${a.t || clock(a.min)}${a.k === 'sw' ? ' 🐝' : ''}</button>`).join('');
    const TT = lang() === 'de' ? { r: 'Rallys', g: 'Garnisonen', oR: 'eigene Rally', eR: 'Gegner-Rally', sw: 'Swarm', oG: 'eigene Garnison', eG: 'Gegner-Garnison', up: 'oben = wir · unten = Gegner · Balken antippen', none: 'Keine Einträge.' }
                                : { r: 'Rallies', g: 'Garrisons', oR: 'own rally', eR: 'enemy rally', sw: 'Swarm', oG: 'own garrison', eG: 'enemy garrison', up: 'top = us · bottom = enemy · tap a bar', none: 'No entries.' };
    const leg = (c, l) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-middle" style="background:${c}"></span> ${l}</span>`;
    const btn = (k, l) => `<button type="button" data-aoo-chm="${k}" aria-pressed="${chMode === k}" class="seg-btn rounded-md px-3 py-1 text-xs font-semibold">${l}</button>`;
    const sel = it.find((a) => a.id === chSel);
    let det = '';
    if (sel && sel.k === 'sw') { const g2 = sel.d, X = TX(), b = bById(g2.bid);
      det = swCard(g2, X); }
    else if (sel) det = evHtml({ k: sel.k, d: sel.d }, T0(), TX(), 'ch' + sel.id);
    return `<div class="flex flex-wrap items-center justify-between gap-2 mb-1"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${btn('rally', '⚔️ ' + TT.r)}${btn('gar', '🛡️ ' + TT.g)}</div><span class="text-[11px] text-slate-500">${TT.up}</span></div>
      ${it.length ? `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">${g}</svg><div class="mt-1 flex flex-wrap gap-1">${chips}</div>` : `<div class="text-xs text-slate-500 py-3">${TT.none}</div>`}
      <div class="flex flex-wrap gap-3 text-[11px] text-slate-400">${chMode === 'rally' ? leg('#34d399', TT.oR) + leg('#f87171', TT.eR) + leg('#f5c542', TT.sw) : leg('#60a5fa', TT.oG) + leg('#c084fc', TT.eG)}<span>${T.hBar}</span></div>
      ${det ? `<div class="mt-2">${det}</div>` : ''}`;
  }
  const T0 = () => T();
  const infoTxt = (i) => !i ? '' : (lang() === 'de' ? `Lv ${i.lv.filter(Boolean).join('/')} · ★${i.st.filter((x) => x != null).join('/')} · ${i.aw.map((a) => a ? 'erwacht' : '–').join('/')} · Skills ${i.sk.filter(Boolean).join(' / ')}`
                                                      : `Lv ${i.lv.filter(Boolean).join('/')} · ★${i.st.filter((x) => x != null).join('/')} · ${i.aw.map((a) => a ? 'awakened' : '–').join('/')} · skills ${i.sk.filter(Boolean).join(' / ')}`);
  const ratioB = (a, b, goodHigh) => { const r = b ? a / b : 0; const good = goodHigh ? r >= 1 : r < 1; return `<b class="tabular-nums ${good ? 'text-emerald-300' : 'text-red-300'}">${r.toLocaleString(loc(), { maximumFractionDigits: 2 })}×</b>`; };
  function cmdSection(m, t, T) {
    const de = lang() === 'de';
    const L = de ? { title: 'Rally- & Garnisons-Kommandanten', eRl: 'Gegner-Rally-Leader', eGl: 'Gegner-Garnisons-Leader', oG: 'Eigene Garnisonen', oR: 'Eigene Rallys', eRm: 'Kommandanten in Gegner-Rallys (Teilnehmer)', vsT: 'Gegeneinander',
                   n: 'mal', avg: 'Ø Größe', kpT: 'KP-Verhältnis (ihre ÷ unsere)', kpO: 'KP-Verhältnis (unsere ÷ ihre)', sev: 'Schwerverwundete ihre/unsere', at: 'an', held: 'gehalten', lost: 'verloren', unk: 'unklar', rally: 'Rally', gar: 'Garnison', hint: 'Grün = gut für uns, rot = gut für den Gegner.' }
                 : { title: 'Rally & garrison commanders', eRl: 'Enemy rally leaders', eGl: 'Enemy garrison leaders', oG: 'Own garrisons', oR: 'Own rallies', eRm: 'Commanders in enemy rallies (members)', vsT: 'Head to head',
                   n: 'times', avg: 'avg. size', kpT: 'KP ratio (theirs ÷ ours)', kpO: 'KP ratio (ours ÷ theirs)', sev: 'severely wounded theirs/ours', at: 'at', held: 'held', lost: 'lost', unk: 'unclear', rally: 'Rally', gar: 'Garrison', hint: 'Green = good for us, red = good for the enemy.' };
    const bn = (id) => { const b = id && bById(id); return b ? bName(b, t) : (de ? 'Feld' : 'field'); };
    const grp = (list) => { const G = {}; list.forEach((r) => { const k = r.h.filter(Boolean).join(' + '); const x = (G[k] = G[k] || { k, n: 0, tr: 0, kO: 0, kT: 0, sO: 0, sT: 0, who: [], info: r.info });
      x.n++; x.tr += r.troops; x.kO += r.kpOurs || 0; x.kT += r.kpTheirs || 0; x.sO += r.sevOurs || 0; x.sT += r.sevTheirs || 0; if (!x.who.includes(r.lead)) x.who.push(r.lead); }); return Object.values(G).sort((a, b) => b.n - a.n); };
    const box = (x) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5"><div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100" translate="no">${esc(x.k)}</span><b class="text-red-200 text-sm">${x.n}×</b></div>
      <div class="text-[11px] text-slate-400">${L.avg} <b class="text-white">${short(Math.round(x.tr / x.n))}</b> · ${L.kpT} ${ratioB(x.kT, x.kO, false)} · ${L.sev} ${short(x.sT)}/${short(x.sO)}</div>
      <div class="text-[10px] text-slate-500" translate="no">${esc(x.who.join(', '))}${x.info ? ' · ' + esc(infoTxt(x.info)) : ''}</div></div>`;
    const memC = {}; m.enemyRallies.forEach((r) => r.members.forEach((x) => { [x[1], x[2]].filter(Boolean).forEach((h) => { memC[h] = (memC[h] || 0) + 1; }); }));
    const vs = [];
    (m.ownGarrisons || []).forEach((g) => m.enemyRallies.filter((r) => r.b === g.b && Math.abs(r.min - g.min) <= 2).forEach((r) => vs.push({ a: `🎯 ${L.rally} ${r.lead} (${r.h.filter(Boolean).join(' + ')}, ${short(r.troops)})`, b: `🛡️ ${L.gar} ${bn(g.b)} (${g.members.length}, ${short(g.troops)})`, t: g.t, res: g.held === true ? `<b class="text-emerald-300">✓ ${L.held}</b>` : g.held === false ? `<b class="text-red-300">✕ ${L.lost}</b>` : L.unk, r: ratioB(g.kp, g.kpLost, true) })));
    (m.ownRallies || []).forEach((o) => (m.enemyGarrisons || []).filter((e) => e.b === o.b && Math.abs(e.min - o.min) <= 2).forEach((e) => vs.push({ a: `⚔️ ${L.rally} (${o.members.length}, ${short(o.troops)})`, b: `🏰 ${L.gar} ${e.lead} (${e.h.filter(Boolean).join(' + ')}, ${short(e.troops)})`, t: o.t, res: '', r: ratioB(o.kp, o.kpLost, true) })));
    return `<div class="panel rounded-2xl p-3 sm:p-4 space-y-3">
      <div class="font-display text-lg text-gold-300">🧠 ${L.title}</div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🎯 ${L.eRl}</div><div class="space-y-1">${grp(m.enemyRallies).map(box).join('') || '–'}</div></div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🏰 ${L.eGl}</div><div class="space-y-1">${grp(m.enemyGarrisons || []).map(box).join('') || '–'}</div></div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🛡️ ${L.oG}</div><div class="space-y-1">${(m.ownGarrisons || []).map((g) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5">
          <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100">${esc(g.t)} · ${esc(bn(g.b))}</span><span class="text-xs">${g.held === true ? `<b class="text-emerald-300">✓ ${L.held}</b>` : g.held === false ? `<b class="text-red-300">✕ ${L.lost}</b>` : L.unk}</span></div>
          <div class="text-[11px] text-slate-400">${short(g.troops)} · ${L.kpO} ${ratioB(g.kp, g.kpLost, true)} · ${L.sev} ${short(g.sevThem)}/${short(g.sev)}</div>
          ${duo(pairOf('og', g), g, TX())}${fillersHtml('aog' + g.t, g, TX())}</div>`).join('') || '–'}</div></div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">⚔️ ${L.oR}</div><div class="space-y-1">${(m.ownRallies || []).map((r) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5">
          <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100">${esc(r.t)} · → ${esc(bn(r.b))}</span><span class="text-[11px] text-slate-400">${short(r.troops)}</span></div>
          <div class="text-[11px] text-slate-400">${L.kpO} ${ratioB(r.kp, r.kpLost, true)} · ${L.sev} ${short(r.sevThem)}/${short(r.sev)}</div>
          ${duo(pairOf('or', r), r, TX())}${fillersHtml('aor' + r.t, r, TX())}</div>`).join('') || '–'}</div></div>
      ${vs.length ? `<div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🥊 ${L.vsT}</div><div class="space-y-1">${vs.map((v) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5 text-[11px] text-slate-300">
          <div class="text-slate-400">${esc(v.t)}</div><div translate="no">${esc(v.a)}</div><div class="text-slate-500">${lang() === 'de' ? 'gegen' : 'vs'}</div><div translate="no">${esc(v.b)}</div>
          <div class="mt-0.5">${v.res} ${L.kpO} ${v.r}</div></div>`).join('')}</div></div>` : ''}
      <p class="text-[11px] text-slate-500">${L.hint}</p>
    </div>`;
  }
  let frKind = 'all', frSide = 'own';
  let mvmOpen = {};
  function mvmHtml(m) {
    const de = lang() === 'de', V = m.mvm || [];
    if (!V.length) return '';
    const L = de ? { title: 'Feldmärsche: wir gegen Gegner', info: (n) => `Eigene Feldmärsche von ${n} (max. 5, jedes Paar nur einmal) gegen die Gegner-Paare, auf die sie trafen. Verhältnis = unsere KP ÷ ihre KP.`, fights: 'Gefechte', more: 'mehr', vs: 'gegen' }
                 : { title: 'Field marches: us vs enemy', info: (n) => `${n}'s own field marches (max. 5, each pair once) against the enemy pairs they met. Ratio = our KP ÷ their KP.`, fights: 'fights', more: 'more', vs: 'vs' };
    const own = [...new Set(V.map((v) => v.us))].map((k) => ({ k, list: V.filter((v) => v.us === k).sort((a, b) => b.n - a.n) })).map((o) => Object.assign(o, { n: o.list.reduce((a, v) => a + v.n, 0), kU: o.list.reduce((a, v) => a + v.kpUs, 0), kT: o.list.reduce((a, v) => a + v.kpThem, 0) })).sort((a, b) => b.n - a.n).slice(0, 5);
    return `<div class="panel rounded-2xl p-3 sm:p-4">
      <div class="font-display text-lg text-gold-300 mb-1">🗡️ ${L.title}</div>
      <div class="text-[11px] text-slate-400 mb-2">${L.info(esc(m.me))}</div>
      <div class="space-y-2">${own.map((o) => { const open = !!mvmOpen[o.k], list = open ? o.list : o.list.slice(0, 4);
        return `<div class="rounded-xl bg-ink-950/60 border border-ink-700 p-2.5">
          <div class="flex flex-wrap items-baseline justify-between gap-2"><b class="text-emerald-200 text-sm" translate="no">🟢 ${esc(o.k)}</b><span class="text-[11px] text-slate-400">${o.n} ${L.fights} · ${ratioB(o.kU, o.kT, true)}</span></div>
          <div class="mt-1 space-y-0.5">${list.map((v) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] items-baseline"><span class="text-red-200 truncate" translate="no">${L.vs} ${esc(v.them)} <span class="text-slate-500">(${esc(v.en.slice(0, 2).join(', '))}${v.en.length > 2 ? '…' : ''})</span></span><span class="text-slate-400 tabular-nums">${v.n}×</span>${ratioB(v.kpUs, v.kpThem, true)}</div>`).join('')}</div>
          ${o.list.length > 4 ? `<button type="button" data-aoo-mvm="${esc(o.k)}" class="mt-1 text-[11px] text-sky-300 hover:underline">${open ? '▴' : '▾ +' + (o.list.length - 4) + ' ' + L.more}</button>` : ''}</div>`; }).join('')}</div></div>`;
  }
  let trMin = 60;
  function troopsHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
    const de = lang() === 'de', m = match();
    const L = de ? { title: 'Truppen nach Teams', info: 'Start = Truppen aus „Spieler“. Abgezogen werden Schwerverwundete + Tote aus den Kampfberichten (ohne Heilen). Live, sobald die App die Berichte hochlädt.', upTo: 'bis Minute', start: 'Start', lost: 'verloren', left: 'übrig', noRep: 'keine Berichte', noP: 'Noch keine Spieler im Reiter „Spieler“.', u50: 'unter 50 %', u25: 'unter 25 %', ready: 'bereit für die Mitte (≥ 50 %)', noTeam: 'ohne Team', id: 'ID' }
                 : { title: 'Troops by team', info: 'Start = troops from “Players”. Severely wounded + dead from the battle reports are subtracted (no healing). Live once the app uploads the reports.', upTo: 'up to minute', start: 'Start', lost: 'lost', left: 'left', noRep: 'no reports', noP: 'No players in the “Players” tab yet.', u50: 'below 50 %', u25: 'below 25 %', ready: 'ready for the middle (≥ 50 %)', noTeam: 'no team', id: 'ID' };
    const lossUpTo = (mm) => (m && m.loss ? m.loss.filter((x) => x[0] <= mm).reduce((a, x) => a + x[1] + x[2], 0) : 0);
    const hsh = (n) => [...String(n)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997;
    const rows = st.players.map((p) => { const s0 = TROOPS.reduce((a, [k]) => a + (p.tr[k] || 0), 0), rep = reportOf(p), lost = rep ? lossUpTo(trMin) : testMode ? Math.round(s0 * (0.2 + hsh(p.name) * 0.75) * trMin / 60) : null;
      const left = lost == null ? null : Math.max(0, s0 - lost); return { p, s0, lost, left, pct: s0 && left != null ? Math.round(left / s0 * 100) : null }; });
    const known = rows.filter((r) => r.pct != null), u50 = known.filter((r) => r.pct < 50), u25 = known.filter((r) => r.pct < 25), ready = known.filter((r) => r.pct >= 50);
    const row = (r) => `<div class="grid grid-cols-[1fr_auto] items-center gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 ${r.pct != null && r.pct < 25 ? 'ring-1 ring-red-500/50' : r.pct != null && r.pct < 50 ? 'ring-1 ring-amber-400/40' : ''}">
      <div class="min-w-0"><div class="flex items-center gap-2"><span class="text-sm text-slate-100 truncate" translate="no">${esc(r.p.name)}</span>${r.p.gid ? `<span class="text-[10px] text-slate-500 tabular-nums">${L.id} ${esc(r.p.gid)}</span>` : ''}${r.p.mid ? `<span class="text-[10px] font-bold" style="color:${MID_COL}">M</span>` : ''}</div>
        ${r.pct != null ? `<div class="mt-1 h-1.5 rounded-full bg-ink-800 overflow-hidden"><div class="h-full rounded-full ${r.pct >= 50 ? 'bg-emerald-400' : r.pct >= 25 ? 'bg-amber-400' : 'bg-red-400'}" style="width:${r.pct}%"></div></div>` : ''}</div>
      <div class="text-right text-[11px] text-slate-400 whitespace-nowrap">${L.start} <b class="text-slate-200">${r.s0 ? short(r.s0) : '–'}</b>${r.lost != null ? ` · ${L.lost} <b class="text-red-300">${short(r.lost)}</b><br>${L.left} <b class="${r.pct >= 50 ? 'text-emerald-300' : r.pct >= 25 ? 'text-amber-300' : 'text-red-300'} text-sm">${short(r.left)}</b> (${r.pct}%)` : `<br><span class="text-slate-600">${L.noRep}</span>`}</div></div>`;
    const groups = LETTERS.slice(0, st.teams).split('').map((T_) => [T_, rows.filter((r) => r.p.team === T_)]).concat([['', rows.filter((r) => !r.p.team)]]).filter(([, l]) => l.length);
    const grpCard = (T_, l, isMid) => { const c = isMid ? MID_COL : T_ ? teamCol(T_) : '#94a3b8', s0 = l.reduce((a, r) => a + r.s0, 0), lf = l.reduce((a, r) => a + (r.left != null ? r.left : r.s0), 0);
      return `<div class="rounded-xl border bg-ink-950/40 p-2 space-y-1" style="border-color:${c}55"><div class="flex flex-wrap items-baseline justify-between gap-2 px-1"><b style="color:${c}">${isMid ? t.midT : T_ ? 'Team ' + T_ : L.noTeam}</b>
        <span class="text-[11px] text-slate-400">${l.length} · ${L.start} <b class="text-slate-200">${short(s0)}</b> · ${L.left} <b class="text-white">${short(lf)}</b>${s0 ? ` (${Math.round(lf / s0 * 100)}%)` : ''}</span></div>${l.sort((a, b) => (a.pct ?? 101) - (b.pct ?? 101)).map(row).join('')}</div>`; };
    const mids = rows.filter((r) => r.p.mid);
    const cnt = (lbl, l, cls) => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2 text-center"><div class="font-display text-2xl ${cls}">${l.length}</div><div class="text-[10px] text-slate-400">${lbl}</div>
      <div class="mt-0.5 text-[10px] text-slate-300 leading-tight" translate="no">${esc(l.slice(0, 8).map((r) => r.p.name).join(', '))}${l.length > 8 ? '…' : ''}</div></div>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4 space-y-3">
      <div class="font-display text-lg text-gold-300">🪖 ${L.title}</div>
      <div class="text-[11px] text-slate-400">${L.info}</div>
      <label class="flex items-center gap-2 text-xs text-slate-300">⏱️ ${L.upTo} <b class="text-white tabular-nums w-6">${trMin}</b><input type="range" min="0" max="60" value="${trMin}" data-aoo-trmin class="flex-1 max-w-xs accent-amber-400"></label>
      <div class="grid grid-cols-3 gap-2">${cnt(L.ready, ready, 'text-emerald-300')}${cnt(L.u50, u50, 'text-amber-300')}${cnt(L.u25, u25, 'text-red-300')}</div>
      ${rows.length ? `<div class="grid grid-cols-1 ${st.teams === 4 ? 'md:grid-cols-2' : 'lg:grid-cols-2'} gap-2">${groups.map(([T_, l]) => grpCard(T_, l)).join('')}${mids.length ? grpCard('', mids, true) : ''}</div>` : `<div class="text-xs text-slate-500">${L.noP}</div>`}
    </div>`;
  }
  // ---- 69 Spieler-Profil
  let profP = LS.get('aoo_prof', '');
  function profileHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
    if (!fill && !fillErr) loadFill();
    const de = lang() === 'de', X = TX(), m = match();
    const L = de ? { title: 'Spieler-Profil', pick: 'Spieler wählen …', tasks: 'Aufgaben', fill: 'Filling', fills: 'Märsche gefüllt', ev: 'Einsätze', late: 'davon spät', gar: 'Garnisonen', ral: 'Rallys', asLead: 'als Leader', asFill: 'als Füller', none: 'Keine Einträge.', rep: 'Aus den eigenen Berichten', fights: 'Gefechte', kp: 'KP', lost: 'verloren (Schwerverw. + Tote)', marches: 'Feldmärsche', swarm: 'Swarm-Märsche' }
                 : { title: 'Player profile', pick: 'Choose player …', tasks: 'Tasks', fill: 'Filling', fills: 'marches filled', ev: 'fights', late: 'of them late', gar: 'Garrisons', ral: 'Rallies', asLead: 'as leader', asFill: 'as filler', none: 'No entries.', rep: 'From own reports', fights: 'fights', kp: 'KP', lost: 'lost (sev. wounded + dead)', marches: 'Field marches', swarm: 'Swarm marches' };
    const names = new Set(st.players.map((p) => p.name));
    (fill || []).forEach((r) => r.sides.forEach((sd) => sd.sections.forEach((sc) => sc.cols.forEach((n) => names.add(n)))));
    if (m) [...(m.ownGarrisons || []), ...(m.ownRallies || [])].forEach((g) => g.members.forEach((x) => names.add(x[0])));
    const uniq = []; [...names].forEach((n) => { if (n && !uniq.some((u) => normN(u) === normN(n))) uniq.push(n); });
    uniq.sort((a, b) => a.localeCompare(b));
    const pick = sel('data-aoo-prof', [['', L.pick]].concat(uniq.map((n) => [n, n])), profP, false, 'min-w-[12rem]');
    if (!profP) return `<div class="panel rounded-2xl p-4 space-y-2"><div class="font-display text-lg text-gold-300">👤 ${L.title}</div>${pick}</div>`;
    const same = (a) => { const x = normN(a), y = normN(profP); return x && y && (x === y || (y.length >= 3 && x.includes(y)) || (x.length >= 3 && y.includes(x))); };
    const p = st.players.find((q) => same(q.name));
    // Filling
    const fr = []; let fs = 0, fe = 0, fl = 0;
    (fill || []).forEach((r) => r.sides.forEach((sd) => sd.sections.forEach((sc) => sc.rows.forEach((rw) => { const n = Object.keys(rw.c).find(same); if (!n) return;
      const v = rw.c[n], lc = Math.min(v, rw.lc ? (rw.lc[n] || 0) : (rw.late || []).includes(n) ? 1 : 0); fs += v; fe++; if (lc) fl++;
      fr.push({ r, sc, rw, v, lc }); }))));
    // Garnisonen / Rallys
    const ev = []; if (m) { (m.ownGarrisons || []).forEach((g) => { if (g.members.some((x) => same(x[0])) || (g.L && same(g.L.name))) ev.push({ k: 'og', d: g, lead: g.L && same(g.L.name) }); });
      (m.ownRallies || []).forEach((g) => { if (g.members.some((x) => same(x[0])) || (g.L && same(g.L.name))) ev.push({ k: 'or', d: g, lead: g.L && same(g.L.name) }); }); }
    const own = m && same(m.me);
    const box = (title, body) => `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">${title}</div>${body}</div>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-center gap-2"><span class="font-display text-lg text-gold-300">👤 ${L.title}</span>${pick}
        ${p && p.team ? `<span class="px-2 py-0.5 rounded text-xs font-bold text-ink-950" style="background:${teamCol(p.team)}">Team ${p.team}</span>` : ''}${p && p.mid ? `<span class="px-2 py-0.5 rounded text-xs font-bold text-ink-950" style="background:${MID_COL}">${t.midT}</span>` : ''}${p && p.gid ? `<span class="text-xs text-slate-400">ID ${esc(p.gid)}</span>` : ''}</div>
      ${p ? (() => { const sp = selPl; selPl = p.k; const h = myTasks(t); selPl = sp; return h; })() : ''}
      ${box('📊 ' + L.fill, `<div class="grid grid-cols-3 gap-2 mb-2">${tile('🎯', L.fills, fs)}${tile('⚔️', L.ev, fe)}${tile('⏰', L.late, fl, fl ? 'text-amber-300' : '')}</div>
        ${fr.length ? `<div class="space-y-1">${fr.map((x) => `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 text-xs"><span><span class="text-slate-500">${esc(x.r.title)}</span> · ${x.sc.kind === 'atk' ? '⚔️' : '🛡️'} ${esc(x.sc.b && bById(x.sc.b) ? bName(bById(x.sc.b), t) : (EN() && x.sc.title_en) || x.sc.title)} · ${esc(x.rw.l)} ${esc(x.rw.t)}</span>
          <span class="flex items-center gap-1.5"><span class="inline-grid place-items-center w-6 h-6 rounded-md font-bold" style="${cellStyle(x.v, x.lc)}">${x.v}</span><span class="${x.rw.r === '?' ? 'text-slate-400' : x.rw.ok ? 'text-emerald-300' : 'text-red-300'}">${esc(t['fRes_' + x.rw.r] || x.rw.r)}</span></span></div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${L.none}</div>`}`)}
      ${box('🛡️ ' + L.gar + ' & ' + L.ral, ev.length ? `<div class="space-y-1">${ev.map((e) => { const b = bById(e.d.b), j = e.d.j && Object.entries(e.d.j).find(([n]) => same(n));
        return `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 text-xs"><span>${e.k === 'og' ? '🛡️' : '⚔️'} <b class="tabular-nums">${esc(e.d.t)}</b> · ${b ? esc(bName(b, t)) : ''} · ${e.lead ? `<b class="text-sky-300">👑 ${L.asLead}</b>` : L.asFill}${j ? ` · <span class="text-amber-300">⏰ +${j[1][0]}s</span>` : ''}</span>
          <span class="${evOk(e) === true ? 'text-emerald-300' : evOk(e) === false ? 'text-red-300' : 'text-slate-400'}">${evOk(e) === true ? '✓' : evOk(e) === false ? '✕' : '?'}</span></div>`; }).join('')}</div>` : `<div class="text-xs text-slate-500">${L.none}</div>`)}
      ${own ? box('📜 ' + L.rep, `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${tile('⚔️', L.fights, fmt(m.totals.fights))}${tile('💀', L.kp, short(m.totals.kp), 'text-gold-300')}${tile('🩸', L.lost, short((m.loss || []).reduce((a, x) => a + x[1] + x[2], 0)), 'text-red-300')}${tile('🐝', L.swarm, (m.sw || []).filter((x) => x[0] === 0).length)}</div>
        <div class="mt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">${L.marches}</div><div class="mt-1 flex flex-wrap gap-1">${m.myMarches.map((x) => `<span class="px-2 py-1 rounded-lg bg-ink-950/70 border border-ink-700 text-[11px]" translate="no">${esc(x.h.filter(Boolean).join(' + '))} · ${x.fights}</span>`).join('')}</div>`) : ''}`;
  }
  function fillRank(m, t) {
    const de = lang() === 'de';
    const L = de ? { title: 'Füller-Rangliste', all: 'Alle', rally: 'Rallys', gar: 'Garnisonen', own: 'Eigene', en: 'Gegner', fills: 'Märsche', times: 'Einsätze', late: 'spät', info: 'Wie oft jemand in Rallys/Garnisonen gefüllt hat (ohne Leader). Bei Gegnern ohne Ankunftszeit.' }
                 : { title: 'Filler ranking', all: 'All', rally: 'Rallies', gar: 'Garrisons', own: 'Own', en: 'Enemy', fills: 'marches', times: 'times', late: 'late', info: 'How often someone filled rallies/garrisons (leaders excluded). Enemies without arrival time.' };
    const src = frSide === 'own' ? [...(frKind !== 'rally' ? (m.ownGarrisons || []) : []), ...(frKind !== 'gar' ? (m.ownRallies || []) : [])]
                                 : [...(frKind !== 'rally' ? (m.enemyGarrisons || []) : []), ...(frKind !== 'gar' ? (m.enemyRallies || []) : [])];
    const P = {};
    src.forEach((g) => { const names = g.members.map((x) => x[0]).filter((n) => !g.L || n !== g.L.name); const seen = new Set();
      names.forEach((n) => { const x = (P[n] = P[n] || { n, f: 0, e: 0, late: 0 }); x.f++; if (!seen.has(n)) { seen.add(n); x.e++; const j = g.j && g.j[n]; if (j && lateJ(j)) x.late++; } }); });
    const rows = Object.values(P).sort((a, b) => b.f - a.f || b.e - a.e), mx = Math.max(1, ...rows.map((r) => r.f));
    const b = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-md px-2.5 py-1 text-[11px] font-semibold">${l}</button>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4">
      <div class="font-display text-lg text-gold-300 mb-1">🧑‍🤝‍🧑 ${L.title}</div>
      <div class="flex flex-wrap gap-2 mb-2"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${b('data-aoo-frs="own"', frSide === 'own', L.own)}${b('data-aoo-frs="en"', frSide === 'en', L.en)}</div>
        <div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${b('data-aoo-frk="all"', frKind === 'all', L.all)}${b('data-aoo-frk="rally"', frKind === 'rally', L.rally)}${b('data-aoo-frk="gar"', frKind === 'gar', L.gar)}</div></div>
      <div class="space-y-1">${rows.length ? rows.map((r, i) => `<div class="grid grid-cols-[1.4rem_1fr_auto] items-center gap-2 rounded-lg bg-ink-950/60 px-2 py-1">
          <span class="text-[11px] text-slate-500 tabular-nums">${i + 1}</span>
          <div class="min-w-0"><div class="text-sm text-slate-100 truncate" translate="no">${esc(r.n)}</div><div class="h-1 rounded-full bg-ink-800"><div class="h-full rounded-full ${frSide === 'own' ? 'bg-emerald-400' : 'bg-red-400'}" style="width:${Math.round(r.f / mx * 100)}%"></div></div></div>
          <div class="text-right text-[11px] text-slate-400 whitespace-nowrap"><b class="text-white text-sm">${r.f}</b> ${L.fills} · ${r.e} ${L.times}${r.late ? ` · <span class="text-amber-300">${r.late} ${L.late}</span>` : ''}</div></div>`).join('') : '<div class="text-xs text-slate-500">–</div>'}</div>
      <p class="mt-2 text-[11px] text-slate-500">${L.info}</p></div>`;
  }
  function comboTable(list, T, own) {
    if (!list.length) return '<div class="text-xs text-slate-500">–</div>';
    return `<div class="space-y-1">${list.map((c) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5">
      <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100 truncate" translate="no">${esc(c.k)}</span>
        <b class="shrink-0 tabular-nums text-sm ${c.r >= 1 ? (own ? 'text-emerald-300' : 'text-red-300') : (own ? 'text-red-300' : 'text-emerald-300')}">${c.r.toLocaleString(loc(), { maximumFractionDigits: 2 })}×</b></div>
      <div class="text-[11px] text-slate-400">${own ? '' : `${c.n} ${T.cUse} · `}${c.f} ${T.cF} · ${T.cKp} <b class="text-slate-200">${short(c.them)}</b> · ${T.cLost} <b class="text-slate-200">${short(c.us)}</b></div>
      ${!own && c.who.length ? `<div class="text-[10px] text-slate-500 truncate" translate="no">${esc(c.who.join(', '))}</div>` : ''}</div>`).join('')}</div>`;
  }
  function statsHtml(t) {
    if (!stats && !statsErr) { loadStats(); return `<div class="py-12 text-center text-sm text-slate-400">${t.sLoading}</div>`; }
    if (statsErr || !stats.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.sErr}</div>`;
    const m = stats[0], T0 = m.totals, de = lang() === 'de';
    const ratio = T0.lostkp ? (T0.kp / T0.lostkp) : 0;
    const totMarches = m.enemies.reduce((a, e) => a + e.marches.length, 0);
    // häufigste Gegner-Kommandanten-Paare
    const pairs = {};
    m.enemies.forEach((e) => e.marches.forEach((x) => { const k = x.h.filter(Boolean).join(' + '); const P = (pairs[k] = pairs[k] || { k, n: 0, who: [] }); P.n++; if (!P.who.includes(e.name)) P.who.push(e.name); }));
    const combos = {};
    m.enemies.forEach((e) => e.marches.forEach((x) => { const k = x.h.filter(Boolean).join(' + '); const C = (combos[k] = combos[k] || { k, n: 0, who: [], f: 0, them: 0, us: 0 });
      C.n++; if (!C.who.includes(e.name)) C.who.push(e.name); C.f += x.seen || 0; C.them += x.kpThem || 0; C.us += x.kpUs || 0; }));
    const cl = Object.values(combos).map((c) => Object.assign(c, { r: c.us ? c.them / c.us : (c.them ? 9 : 0) }));
    const byCount = cl.slice().sort((a, b) => b.n - a.n || b.f - a.f);
    const byPerf = cl.filter((c) => c.f >= 10).sort((a, b) => b.r - a.r);
    const ours = m.myMarches.filter((x) => x.fights >= 5).map((x) => ({ k: x.h.filter(Boolean).join(' + '), n: 1, who: [], f: x.fights, them: x.kp, us: x.lostkp, r: x.lostkp ? x.kp / x.lostkp : 0 })).sort((a, b) => b.r - a.r);
    const singles = {}; m.enemies.forEach((e) => e.marches.forEach((x) => x.h.filter(Boolean).forEach((h) => { singles[h] = (singles[h] || 0) + 1; })));
    const topSingles = Object.entries(singles).sort((a, b) => b[1] - a[1]).slice(0, 12);
    // Rally-Rhythmus
    const rl = m.enemyRallies, mins = rl.map((r) => r.min);
    const gaps = mins.slice(1).map((v, i) => v - mins[i]).filter((g) => g > 0);
    const avgGap = gaps.length ? gaps.reduce((a, g) => a + g, 0) / gaps.length : 0;
    const avgSize = rl.length ? rl.reduce((a, r) => a + r.troops, 0) / rl.length : 0;
    const leaders = {}; rl.forEach((r) => { const L = (leaders[r.lead] = leaders[r.lead] || { n: 0, h: r.h, abbr: r.abbr }); L.n++; });
    const enemies = sOpen.en ? m.enemies : m.enemies.slice(0, 10);
    const eRal = sOpen.er ? rl : rl.slice(0, 4);
    const T = de ? { chart: 'Rallys & Garnisonen im Spielverlauf (60 Min.)', oG: 'eigene Garnison', eR: 'Gegner-Rally', oR: 'eigene Rally', hBar: 'Balkenhöhe = Rally-Größe', combo: 'Marsch-Kombinationen', comboInfo: 'Kommandanten-Paare der Gegner – wie oft genutzt und wie gut sie gegen uns waren.', most: 'Am häufigsten', best: 'Am besten performt (mind. 10 Gefechte)', ours: 'Unsere Kombinationen', cPair: 'Kombination', cUse: 'Spieler', cF: 'Gefechte', cKp: 'KP gemacht', cLost: 'KP verloren', cR: 'Verhältnis', ratioInfo: 'Verhältnis = KP gemacht ÷ KP verloren. Über 1 = die Kombination hat mehr Schaden gemacht als bekommen. Gegner-Werte = gegen uns (Lolis Märsche).', tMarch: 'Gegner-Märsche gesamt', pairs: 'Häufigste Gegner-Kommandanten', used: 'Märsche', by: 'von', rhythm: 'Rally-Rhythmus der Gegner', every: 'alle', avgSize: 'Ø Rally-Größe', first: 'erste', last: 'letzte', lead: 'Rally-Leader', times: 'Rallys', hint: 'Tipp: Garnisonen dann auffüllen, wenn die nächste Rally fällig ist.', biggest: 'größter Marsch' }
                   : { chart: 'Rallies & garrisons over the game (60 min)', oG: 'own garrison', eR: 'enemy rally', oR: 'own rally', hBar: 'bar height = rally size', combo: 'March combinations', comboInfo: 'Enemy commander pairs – how often used and how well they did against us.', most: 'Most used', best: 'Best performing (min. 10 fights)', ours: 'Our combinations', cPair: 'Combination', cUse: 'Players', cF: 'Fights', cKp: 'KP gained', cLost: 'KP lost', cR: 'Ratio', ratioInfo: 'Ratio = KP gained ÷ KP lost. Above 1 = the combination dealt more than it took. Enemy values = against us (Loli\'s marches).', tMarch: 'Enemy marches total', pairs: 'Most used enemy commanders', used: 'marches', by: 'by', rhythm: 'Enemy rally rhythm', every: 'every', avgSize: 'Avg. rally size', first: 'first', last: 'last', lead: 'Rally leader', times: 'rallies', hint: 'Tip: fill garrisons when the next rally is due.', biggest: 'biggest march' };
    return `
      <div><div class="font-display text-xl text-gold-300">🤖 ${esc(m.title)}</div><div class="text-[11px] text-slate-400">${esc(t.sSrc(m.me))} · ${esc(m.start)}</div></div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${tile('👥', t.sEnemies, T0.enemies)}${tile('🐎', T.tMarch, totMarches, 'text-red-200')}${tile('🎯', t.sERally, T0.eRallies, 'text-red-200')}${tile('⚖️', t.sRatio, ratio.toLocaleString(loc(), { maximumFractionDigits: 2 }) + '×', ratio >= 1 ? 'text-emerald-300' : 'text-red-300')}
        ${tile('💀', t.sKp, short(T0.kp), 'text-gold-300')}${tile('🩸', t.sKpLost, short(T0.lostkp), 'text-red-300')}${tile('🤕', t.sSev, short(T0.sev))}${tile('⚔️', t.sFights, fmt(T0.fights))}
      </div>
      ${rl.length || (m.ownGarrisons || []).length ? `<div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-1">⏱️ ${T.chart}</div>
        <div class="mb-3">${rallyChart(m, T)}</div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">${T.rhythm}</div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${tile('🔁', T.every, avgGap ? '~' + avgGap.toLocaleString(loc(), { maximumFractionDigits: 1 }) + ' ' + t.sMin : '–')}${tile('📦', T.avgSize, short(Math.round(avgSize)))}
          ${tile('🟢', T.first, t.sMin + ' ' + mins[0])}${tile('🔴', T.last, t.sMin + ' ' + mins[mins.length - 1])}
        </div>
        <div class="mt-2 flex flex-wrap gap-1">${rl.map((r) => `<span class="px-2 py-0.5 rounded-md bg-red-500/15 text-red-200 text-[11px] tabular-nums">${esc(r.t)}</span>`).join('')}</div>
        <div class="mt-2 space-y-1">${Object.entries(leaders).sort((a, b) => b[1].n - a[1].n).map(([n, L]) => `<div class="text-xs"><span class="text-slate-400">${T.lead}:</span> <b class="text-red-200" translate="no">${esc(n)}</b> <span class="text-slate-500">${esc(L.abbr || '')}</span> · ${L.n} ${T.times} · ${heroes(L.h)}</div>`).join('')}</div>
        <p class="mt-2 text-[11px] text-slate-500">💡 ${T.hint}</p>
      </div>` : ''}
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-2">🎯 ${t.sERallies}</div>
        <div class="space-y-2">${eRal.map((r) => `<div class="rounded-xl bg-ink-950/60 border border-red-500/20 p-2.5 space-y-1.5">
          <div class="flex flex-wrap justify-between gap-2"><span class="text-sm">🕘 ${esc(r.t)} <span class="text-[11px] text-slate-500">(${t.sMin} ${r.min})</span> · <b class="text-red-200" translate="no">${esc(r.lead)}</b></span>
            <span class="text-[11px] text-slate-400">${t.sRallySize} <b class="text-white">${short(r.troops)}</b></span></div>
          ${r.b && bById(r.b) ? `<div class="text-xs text-slate-400">→ ${esc(bName(bById(r.b), t))}</div>` : ''}
          ${duo(pairOf('er', r), r, TX())}
          ${fillersHtml('aer' + r.t + r.lead, r, TX(), true)}
        </div>`).join('')}</div>
        ${rl.length > 4 ? tog('er', t, rl.length) : ''}
      </div>
      ${m.ownRallies.length ? `<div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-2">🚩 ${t.sORallies}</div>
        ${m.ownRallies.map((r) => `<div class="rounded-xl bg-ink-950/60 border border-ink-700 p-2.5 space-y-1.5">
          <div class="flex flex-wrap justify-between gap-2 text-sm"><span>🕘 ${esc(r.t)} <span class="text-slate-500">(${t.sMin} ${r.min})</span></span><span class="text-[11px] text-slate-400">${t.sRallySize} <b class="text-white">${short(r.troops)}</b></span></div>
          ${(() => { const pr = pairOf('or', r); return pr && pr.them && pr.them.L ? `<div class="text-[11px] text-slate-400">${t.sHitVs}: <span class="text-red-200" translate="no">${esc(pr.them.L.name)}</span></div>` : ''; })()}
          ${duo(pairOf('or', r), r, TX())}
          ${fillersHtml('aor2' + r.t, r, TX())}
        </div>`).join('')}</div>` : ''}
      ${(() => { const X = TX(), L = BLD.map((b) => [b, bldCount(b.id)]).filter(([, c]) => c.cap || c.lost || c.held);
        return L.length ? `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏳️ ${X.bTitle}</div><div class="space-y-1">${L.map(([b, c]) => `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 text-xs"><span class="text-slate-100">${esc(bName(b, t))}</span><span class="flex gap-1"><span class="px-1.5 rounded bg-emerald-500/15 text-emerald-300">🏳️ ${c.cap}</span><span class="px-1.5 rounded bg-red-500/15 text-red-300">🏴 ${c.lost}</span><span class="px-1.5 rounded bg-sky-500/15 text-sky-300">🛡️ ${c.held}</span></span></div>`).join('')}</div><div class="mt-1 text-[10px] text-slate-500">${X.bInfo}</div></div>` : ''; })()}
      ${cmdSection(m, t, T)}
      ${mvmHtml(m)}
      ${fillRank(m, t)}
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-1">🧭 ${T.combo}</div>
        <div class="text-[11px] text-slate-400 mb-2">${T.comboInfo}</div>
        <div class="flex flex-wrap gap-1 mb-3">${topSingles.map(([h, n]) => `<span class="px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/25 text-xs" translate="no">${esc(h)} <b class="text-red-200">${n}×</b></span>`).join('')}</div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">📊 ${T.most}</div>
        ${comboTable(byCount.slice(0, 8), T)}
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-3 mb-1">🏆 ${T.best}</div>
        ${comboTable(byPerf.slice(0, 8), T)}
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-3 mb-1">🛡️ ${T.ours} – ${esc(m.me)}</div>
        ${comboTable(ours, T, true)}
        <p class="mt-2 text-[11px] text-slate-500">${T.ratioInfo}</p>
      </div>
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-2">🛡️ ${t.sEnemyList}</div>
        <div class="space-y-1.5">${enemies.map((e) => { const big = Math.max(0, ...e.marches.map((x) => x.troops)); return `<div class="rounded-xl bg-ink-950/60 border border-ink-700 p-2.5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <span><b class="text-white" translate="no">${esc(e.name)}</b> <span class="text-[11px] text-slate-500">${esc(e.abbr || '')}</span>${e.rallies ? ` <span class="text-[10px] px-1.5 rounded bg-red-500/20 text-red-200">${t.sRallyLead} ×${e.rallies}</span>` : ''}</span>
            <span class="text-[11px] text-slate-400"><b class="text-red-200 text-sm">${e.marches.length}</b> ${t.sMarches} · ${T.biggest} <b class="text-white">${short(big)}</b> · ${t.sFromUs} <b class="text-red-300">${short(e.kpFrom)}</b></span></div>
          <div class="mt-1 flex flex-wrap gap-1">${e.marches.map((x) => `<span class="px-1.5 py-0.5 rounded-md bg-ink-900 border border-ink-700 text-[11px]" translate="no">${esc(x.h.filter(Boolean).join(' + '))} <span class="text-slate-500">${short(x.troops)}</span></span>`).join('')}</div>
        </div>`; }).join('')}</div>
        ${m.enemies.length > 10 ? tog('en', t, m.enemies.length) : ''}
      </div>
      <p class="text-[11px] text-slate-500">${t.sNote}</p>`;
  }

  // =====================================================================
  //  🎬 Spiele (aus aoo-games.json)
  // =====================================================================
  let games = null, gamesErr = false, gamesLoading = false, gAll = false;
  const OWN_KD = { includes: (k) => String(k) === KD, join: () => KD };   // eigenes Kingdom = gerade gewähltes
  const openG = {}, sortBy = {}, filt = {};
  function loadGames() {
    if (gamesLoading) return; gamesLoading = true; gamesErr = false;
    kdFile('games')
      .then((d) => { games = (d && d.games) || []; }).catch(() => { gamesErr = true; games = null; })
      .finally(() => { gamesLoading = false; if (sub === 'games' || sub === 'matches') render(); });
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
    const own = games.filter((g) => (g.alliances || []).some((a) => OWN_KD.includes(Number(a.kingdom))));
    const list = gAll ? games : own;
    return `<div class="flex flex-wrap items-center justify-between gap-2"><p class="text-xs text-slate-400">${t.gamesHint}</p>
        <button type="button" data-aoo-gall class="px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${gAll ? t.ownOnly.replace('{k}', OWN_KD.join('/')) : t.showAll + ' (' + games.length + ')'}</button></div>`
      + (list.length ? list.map((g) => gameCard(g, t)).join('') : `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.noOwn}</div>`);
  }

  // =====================================================================
  //  ⚔️ Matches: Lolis Berichte + Replay-Auswertungen (aoo-matches.json) + Aufnahmen
  // =====================================================================
  let mLay = { bld: true, ff: true, bf: false, st: false, city: false, ark: true }, mT = [0, 60], mRoute = '';
  const mTmax = (M) => { let mx = 1; ['ff', 'bf'].forEach((k) => Object.values(M[k] || {}).forEach((L) => L.forEach((r) => { if (r[2] > mx) mx = r[2]; }))); return mx + 1; };
  let mList = null, mErr = false, mLoading = false, selM = '', mTab = 'over', mSort = 'pts', mAl = '', mPl = '', mQ = '';
  let mDb = [], mNoTable = false, mUp = null, EQN = null;
  function loadMatches() {
    if (mLoading) return; mLoading = true; mErr = false;
    const a = kdFile('matches').then((d) => (d && d.matches) || []).catch(() => []);
    const b = (async () => { const sb = db(); if (!sb || !KD) return []; try { const r = await sb.from('aoo_matches').select('id,kind,title,data,created_by,created_at').eq('kingdom', +KD).order('created_at', { ascending: false }); if (r.error) { if (/aoo_matches|42P01|does not exist|schema cache/i.test(r.error.message || '')) mNoTable = true; return []; } return r.data || []; } catch (e) { return []; } })();
    Promise.all([a, b]).then(([st0, rows]) => {
      mDb = rows; const L = rows.map((r) => { const o = Object.assign({}, r.data, { id: r.id, kind: r.kind || 'watched', dbBy: r.created_by }); if (o.x && !(o.x.v >= 2)) { delete o.x; o.xOld = true; } return o; });
      st0.forEach((m) => { if (!L.some((x) => x.id === m.id)) L.push(Object.assign({ kind: 'watched' }, m, { stat: true })); });
      mList = L;
    }).catch(() => { mErr = true; mList = []; }).finally(() => { mLoading = false; if (sub === 'matches') render(); });
    if (!EQN) fetch('/equipment.json').then((r) => r.json()).then((d) => { EQN = {}; (d.equipment || []).forEach((e) => { EQN[e.name_de] = e.name_en; EQN[e.name_en] = e.name_en; }); if (sub === 'matches') render(); }).catch(() => { EQN = {}; });
  }
  const gearSlug = (n) => { const en = (EQN && EQN[n]) || n; return String(en || '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); };
  const gearDia = (n) => `<div class="aoo-dia" title="${esc(n)}"><img src="/icons/gear/${esc(gearSlug(n))}.webp" alt="" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.src.replace('.webp','_purple.webp')}else{this.replaceWith(document.createTextNode('•'))}"></div>`;
  // Excel hochladen: SheetJS + Umwandler laden, umrechnen, in Supabase speichern
  const loadScript = (src) => new Promise((ok, no) => { if ([...document.scripts].some((x) => x.src.endsWith(src))) return ok(); const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
  async function uploadMatch(file) {
    const X = MX();
    mUp = { st: X.upRead }; render();
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
      await loadScript('/aoo/aoo-import.js');
      const buf = await file.arrayBuffer();
      mUp = { st: X.upCalc }; render(); await new Promise((r) => setTimeout(r, 30));
      const wb = window.XLSX.read(buf, { type: 'array', dense: true });
      const get = (n) => (wb.Sheets[n] ? window.XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }) : null);
      const M = window.AooImport.convert(get);
      if (!M.al || M.al.length < 2 || !M.pl.length) throw new Error(X.upBad);
      M.kind = 'watched';
      const sb = db(); if (!sb) throw new Error(X.upLogin);
      mUp = { st: X.upSave }; render();
      const rid = KD + '_' + M.id;
      const r = await sb.from('aoo_matches').upsert({ id: rid, kind: 'watched', title: M.title, data: M, kingdom: +KD });
      if (r.error) throw new Error(/aoo_matches|42P01|does not exist|schema cache/i.test(r.error.message || '') ? X.upNoTable : r.error.message);
      mUp = { ok: X.upOk(M.al.map((a) => a.tag).join(' vs ')) }; mList = null; selM = rid; loadMatches();
    } catch (e) { mUp = { err: (e && e.message) || String(e) }; render(); }
  }
  // Replay-Ordner hochladen: Dateien nach Match gruppieren, im Browser entschlüsseln, umrechnen, speichern
  const rpKey = (f) => String(f.name || '').split('_')[1] || '';
  async function uploadReplay(files) {
    const X = MX();
    files = Array.from(files || []).filter((f) => /_\d+_d$/.test(String(f.name || '')));
    if (!files.length) { mUp = { err: X.rpNone }; render(); return; }
    const sb = db(); if (!sb) { mUp = { err: X.upLogin }; render(); return; }
    mUp = { st: X.upRead }; render();
    const G = {}; files.forEach((f) => { const k = rpKey(f); (G[k] = G[k] || []).push(f); });
    const ids = Object.keys(G), have = new Set((mList || []).filter((m) => m.x && m.x.v >= 2).map((m) => String(m.folder || '')).filter(Boolean));
    const ok = [], skip = [], bad = []; let lastId = '';
    try {
      await loadScript('/aoo/aoo-import.js');
      await loadScript('/aoo/aoo-replay.js');
      if (!window.AooReplay) throw new Error(X.rpMiss);
    } catch (e) { mUp = { err: X.rpMiss }; render(); return; }
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], pre = ids.length > 1 ? `${X.rpMatch} ${i + 1}/${ids.length}: ` : '';
      if (have.has(id)) { skip.push(id); continue; }
      try {
        const r = await window.AooReplay.read(G[id], (t) => { mUp = { st: pre + t }; render(); });
        mUp = { st: pre + X.upCalc }; render(); await new Promise((z) => setTimeout(z, 20));
        const M = window.AooImport.convert((n) => (r && r.sheets && r.sheets[n]) || null);
        if (!M.al || M.al.length < 2 || !M.pl.length) throw new Error(X.rpBad);
        M.kind = 'watched'; M.src = 'replay'; if (!M.folder) M.folder = id;
        try { await loadScript('/aoo/aoo-analyze.js'); if (window.AooAnalyze && r.trk) { mUp = { st: pre + X.upCalc }; render(); await new Promise((z) => setTimeout(z, 20)); M.x = window.AooAnalyze.run(M, r.trk, null, { box: st && st.box }) || undefined; if (M.x) delete M.rt;
          if (M.x) (M.cmd || []).forEach((c) => { const pi = M.x.pl.findIndex((p) => p[0] === c[0]); c[5] = []; c[7] = (c[7] || []).filter((pq) => { const rr = M.x.roles[pi + '|' + String(pq[0]).split(' + ')[0]]; return rr === 'r' || rr === 'g'; }); }); } } catch (e) { console.warn('AoO-Analyse', e); }
        mUp = { st: pre + X.upSave }; render();
        { const nid = KD + '_' + M.id, tg = M.al.map((a) => a.tag).sort().join('|'); const dup = (mList || []).filter((o) => o.id !== nid && o.date === M.date && (o.al || []).map((a) => a.tag).sort().join('|') === tg);
          if (dup.length && confirm(WX4().dup(M.al.map((a) => a.tag).join(' vs '), M.date))) { for (const o of dup) { try { if (o.dbBy) await sb.from('aoo_matches').delete().eq('id', o.id); else if (o.stat && isLead) { const d = (await kdFile('matches')) || {}; await sb.from('aoo_files').upsert({ kingdom: +KD, name: 'matches', data: Object.assign({}, d, { matches: (d.matches || []).filter((m) => m.id !== o.id) }), updated_at: new Date().toISOString() }); } } catch (er) { /* egal */ } } } }
        const q = await sb.from('aoo_matches').upsert({ id: KD + '_' + M.id, kind: 'watched', title: M.title, data: M, kingdom: +KD });
        if (q.error) throw new Error(/aoo_matches|42P01|does not exist|schema cache/i.test(q.error.message || '') ? X.upNoTable : q.error.message);
        ok.push(M.al.map((a) => a.tag).join(' vs ') + (M.miss && M.miss.length ? ` ⚠️ ${WX4().miss}: ${M.miss.map((r) => `${r[2]}–${r[3]}`).join(', ')}` : '')); lastId = KD + '_' + M.id; have.add(id);
      } catch (e) { bad.push(`${id}: ${(e && e.message) || e}`); }
    }
    const msg = [ok.length ? X.upOk(ok.join(', ')) : '', skip.length ? X.rpSkip(skip.length) : '', bad.length ? X.rpErr + ' ' + bad.join(' · ') : ''].filter(Boolean).join(' — ');
    mUp = ok.length || skip.length ? { ok: msg, warn: bad.length > 0 } : { err: msg || X.rpBad };
    if (ok.length) { mList = null; if (ok.length === 1) selM = lastId; loadMatches(); } else render();
  }
  // Ordner per Drag & Drop: alle Dateien (auch Unterordner) einsammeln
  async function dropFiles(dt) {
    const out = [], items = Array.from((dt && dt.items) || []);
    const ents = items.map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)).filter(Boolean);
    if (!ents.length) return Array.from((dt && dt.files) || []);
    const walk = (en) => new Promise((ok) => {
      if (en.isFile) { en.file((f) => { out.push(f); ok(); }, () => ok()); return; }
      if (!en.isDirectory) return ok();
      const rd = en.createReader(), all = [];
      const more = () => rd.readEntries(async (list) => { if (!list.length) { for (const c of all) await walk(c); ok(); return; } all.push(...list); more(); }, () => ok());
      more();
    });
    for (const en of ents) await walk(en);
    return out;
  }
  const MX = () => lang() === 'de' ? {
    title: 'Matches', info: 'Match antippen, dann kommen alle Daten.', ownM: 'Eigene Matches', ownInfo: 'Aus den Kampfberichten unserer Spieler – kommt später automatisch über die App.', watched: 'Angeschaute Matches', watchedInfo: 'Aus Replay-Daten (abrecords), selbst hochgeladen.',
    up: '📄 oder Excel', rpUp: '📁 Replay-Ordner hochladen', rpDrop: 'oder Ordner hier reinziehen', upInfo: 'Ordner aus save\\abrecords wählen – ein Match-Unterordner oder gleich den ganzen abrecords-Ordner (dann werden alle Matches einzeln eingelesen, schon vorhandene übersprungen). Alles wird im Browser entschlüsselt, nur das Ergebnis wird für alle gespeichert.', rpNone: 'Keine Replay-Dateien gefunden (Namen wie „1578_578602611405257_0_d“). Bitte einen Ordner aus save\\abrecords wählen.', rpMiss: 'aoo/aoo-replay.js fehlt auf der Website.', rpBad: 'Kein vollständiges AoO-Replay.', rpMatch: 'Match', rpSkip: (n) => `${n} schon vorhanden, übersprungen`, rpErr: 'Fehler:', upRead: 'Lese Datei …', upCalc: 'Rechne um … (große Dateien brauchen 10–30 Sek.)', upSave: 'Speichere …', upOk: (n) => `Gespeichert: ${n}`, upBad: 'Das sieht nicht nach einer AoO-Replay-Excel aus.', upLogin: 'Bitte einloggen.', upNoTable: 'Die Tabelle aoo_matches fehlt noch in Supabase – bitte das SQL ausführen.', upPc: 'Am PC hochladen.', del: 'löschen', delQ: 'Dieses Match für alle löschen?',
    layers: 'Ebenen', lBld: 'Gebäude', lFF: 'Feldkämpfe', lBF: 'Gebäudekämpfe', lSt: 'Marsch-Startpunkte / TP', lCity: 'Städte (Ende)', lRt: 'Weg', pickPl: 'Spieler für Weg & Startpunkte …', toMap: '🗺️ Weg auf der Karte', joins: 'Wer kam dazu (Kampf-Ereignisse)', pairsEq: 'Ausrüstung je Paar',
    loli: 'Aus Lolis Kampfberichten', replay: 'Aus Replay-Daten', rec: 'Aufnahme (abrecords)', open: 'öffnen', back: '← alle Matches', win: 'Sieg', lose: 'Niederlage',
    tOver: 'Überblick', tPl: 'Spieler', tMap: 'Karte & Ereignisse', tCmd: 'Kommandanten', tRep: 'Berichte', score: 'Punkte', players: 'Spieler', kw: 'Kampfwert', top: 'oben (Iset)', bot: 'unten (Seth)',
    chart: 'Punkteverlauf', mvp: 'Bestwerte', troops: 'Truppenarten (Märsche)', pairs: 'Häufigste Kommandanten-Paare', skills: 'Map-Skills', pts: 'Spielerpunkte', kp: 'Kill-Punkte', enSev: 'Gegner schwer verw.', ownSev: 'Eigene schwer verw.', heal: 'Heilung', fights: 'Kämpfe', marches: 'Märsche', loss: 'Truppenverlust', power: 'Machtverlust',
    all: 'Alle', search: 'Spieler suchen …', formation: 'Formation', heroes: 'Kommandanten', gear: 'Ausrüstung', insc: 'Rüstungswerte', used: 'Genutzte Paare', mList: 'Märsche', rList: 'Kampfberichte', none: 'Keine Einträge.',
    events: 'Ereignisse', caps: 'Gebäude erobert / übernommen', bld: 'Gebäude', own: 'gehört', time: 'Zeit', vs: 'gegen', start: 'Start', end: 'Ende', min: 'Min.', lead: 'Führung', gap: 'Abstand', note: 'Kampfwert = vermutlich getötete/verwundete Gegner (Bedeutung nicht bestätigt). Kampfberichte gibt es im Replay nur für Kämpfe an Gebäuden.' } : {
    title: 'Matches', info: 'Tap a match to see all data.', ownM: 'Own matches', ownInfo: 'From our players’ battle reports – will come automatically via the app later.', watched: 'Watched matches', watchedInfo: 'From replay data (abrecords), uploaded by you.',
    up: '📄 or Excel', rpUp: '📁 Upload replay folder', rpDrop: 'or drag the folder here', upInfo: 'Choose a folder from save\\abrecords – one match subfolder or the whole abrecords folder (then every match is read separately, existing ones are skipped). Everything is decoded in the browser, only the result is saved for everyone.', rpNone: 'No replay files found (names like “1578_578602611405257_0_d”). Please choose a folder from save\\abrecords.', rpMiss: 'aoo/aoo-replay.js is missing on the website.', rpBad: 'Not a complete AoO replay.', rpMatch: 'Match', rpSkip: (n) => `${n} already there, skipped`, rpErr: 'Errors:', upRead: 'Reading file …', upCalc: 'Converting … (big files take 10–30 s)', upSave: 'Saving …', upOk: (n) => `Saved: ${n}`, upBad: 'This does not look like an AoO replay Excel.', upLogin: 'Please log in.', upNoTable: 'The table aoo_matches is still missing in Supabase – please run the SQL.', upPc: 'Upload on a PC.', del: 'delete', delQ: 'Delete this match for everyone?',
    layers: 'Layers', lBld: 'Buildings', lFF: 'Field fights', lBF: 'Building fights', lSt: 'March start points / TP', lCity: 'Cities (end)', lRt: 'Route', pickPl: 'Player for route & start points …', toMap: '🗺️ Route on the map', joins: 'Who joined (battle events)', pairsEq: 'Equipment per pair',
    loli: 'From Loli’s battle reports', replay: 'From replay data', rec: 'Recording (abrecords)', open: 'open', back: '← all matches', win: 'Win', lose: 'Loss',
    tOver: 'Overview', tPl: 'Players', tMap: 'Map & events', tCmd: 'Commanders', tRep: 'Reports', score: 'Score', players: 'Players', kw: 'Combat value', top: 'top (Iset)', bot: 'bottom (Seth)',
    chart: 'Score over time', mvp: 'Best values', troops: 'Troop types (marches)', pairs: 'Most used commander pairs', skills: 'Map skills', pts: 'Player points', kp: 'Kill points', enSev: 'Enemy sev. wounded', ownSev: 'Own sev. wounded', heal: 'Healing', fights: 'Fights', marches: 'Marches', loss: 'Troop loss', power: 'Power loss',
    all: 'All', search: 'Search player …', formation: 'Formation', heroes: 'Commanders', gear: 'Equipment', insc: 'Armament values', used: 'Pairs used', mList: 'Marches', rList: 'Battle reports', none: 'No entries.',
    events: 'Events', caps: 'Buildings captured / taken', bld: 'Building', own: 'owned by', time: 'Time', vs: 'vs', start: 'Start', end: 'End', min: 'min', lead: 'Lead', gap: 'Gap', note: 'Combat value = probably killed/wounded enemies (meaning not confirmed). The replay only has battle reports for fights at buildings.' };
  const EVT = { 'Phase 1 Start': ['🏁', 'Phase 1 start'], 'Phase 2 Start': ['🏁', 'Phase 2 start'], 'Gebäude zuerst angegriffen (First Blood)': ['🩸', 'First blood on building'], 'Gebäude erobert': ['🏳️', 'Building captured'], 'Gebäude übernommen (vom Gegner)': ['🔄', 'Building taken from enemy'],
    'Boss-Meldung': ['🐺', 'Boss message'], 'Flaggen erscheinen bald': ['🚩', 'Flags appear soon'], 'Flaggen erschienen': ['🚩', 'Flags appeared'], 'Rune aufgenommen': ['🔷', 'Rune picked up'], 'Rune abgegeben': ['🔷', 'Rune delivered'] };
  const ALC = ['#60a5fa', '#f87171'];
  const EVR = [[/ark appears soon|flag.*(soon|bald)|flag_refresh_prepare/i, '🏺', 'Ark erscheint bald', 'Ark appears soon'], [/ark appeared|flags appeared|flaggen erschienen|flag_refresh/i, '🏺', 'Ark erschienen', 'Ark appeared'], [/(ark|rune).*(picked|aufgenommen|aufgehoben)/i, '🏺', 'Ark aufgehoben', 'Ark picked up'], [/(ark|rune).*(deliver|abgegeben|abgeliefert)/i, '🏁', 'Ark abgeliefert', 'Ark delivered'], [/anubis appears|anubis erscheint|boss/i, '🐍', 'Anubis erscheint', 'Anubis appears'],
    [/first blood|zuerst angegriffen/i, '🩸', 'Gebäude zuerst angegriffen', 'Building first attacked'], [/übernommen|taken/i, '🔄', 'Gebäude übernommen', 'Building taken from enemy'], [/erobert|captured/i, '🏳️', 'Gebäude erobert', 'Building captured'],
    [/phase 1/i, '🏁', 'Phase 1 Start', 'Phase 1 start'], [/phase 2/i, '🏁', 'Phase 2 Start', 'Phase 2 start'], [/boss/i, '🐺', 'Boss-Meldung', 'Boss message'], [/flag.*(soon|bald)/i, '🚩', 'Flaggen erscheinen bald', 'Flags appear soon'], [/flag/i, '🚩', 'Flaggen erschienen', 'Flags appeared'],
    [/rune.*(aufgenommen|picked)/i, '🔷', 'Rune aufgenommen', 'Rune picked up'], [/rune/i, '🔷', 'Rune abgegeben', 'Rune delivered']];
  const evInfo = (s) => { const r = EVR.find((x) => x[0].test(String(s || ''))); return r ? [r[1], lang() === 'de' ? r[2] : r[3]] : ['•', String(s || '')]; };
  const isCap = (s) => /erobert|übernommen|captured|taken/i.test(String(s || ''));
  const alCol = (M, tag) => ALC[Math.max(0, M.al.findIndex((a) => a.tag === tag))] || '#94a3b8';
  function matchesHtml(t) {
    if (!mList && !mErr) loadMatches();
    if (!stats && !statsErr) loadStats();
    if (!games && !gamesErr) loadGames();
    const X = MX();
    if (selM && mList) { const M = mList.find((m) => m.id === selM); if (M) return mDash(M, t, X); }
    const card = (attr, icon, title, sub, right) => `<button type="button" ${attr} class="w-full text-left rounded-2xl panel p-3 sm:p-4 hover:border-gold-500/60 border border-ink-700 transition">
      <div class="flex flex-wrap items-center justify-between gap-2"><div class="min-w-0"><div class="font-display text-lg text-gold-300">${icon} ${title}</div><div class="text-[11px] text-slate-400">${sub}</div></div><div class="text-right">${right}</div></div></button>`;
    const m0 = stats && stats[0], A = window.RokAuth, me = A && A.myId ? A.myId() : null;
    const W = WX();
    const delB = (M) => (M.stat && isLead ? ` <span role="button" tabindex="0" data-aoo-sdel="${esc(M.id)}" title="${W.delT}" class="inline-flex items-center justify-center ml-1 w-7 h-7 rounded-lg border border-ink-600 bg-ink-950/80 text-sm hover:border-red-400">${W.del}</span>` : '') + (M.dbBy && (M.dbBy === me || isLead) ? ` <span role="button" tabindex="0" data-aoo-mdel="${esc(M.id)}" title="${W.delT}" class="inline-flex items-center justify-center ml-1 w-7 h-7 rounded-lg border border-ink-600 bg-ink-950/80 text-sm hover:border-red-400">${W.del}</span>` : '');
    const rp = (mList || []).filter((M) => M.kind !== 'own').map((M) => card(`data-aoo-msel="${esc(M.id)}"`, '⚔️', M.al.map((a) => `<span style="color:${alCol(M, a.tag)}">${esc(a.tag)}</span>`).join(' vs '), `${esc(M.date)} · ${esc(M.from)}–${esc(M.to)} · ${M.x ? W.viaFolder : W.viaExcel}`,
      `<div class="font-display text-xl tabular-nums">${M.al.map((a) => `<span style="color:${alCol(M, a.tag)}">${fmt(a.score)}</span>`).join(' <span class="text-slate-500">:</span> ')}</div><div class="text-[11px] text-slate-400">🏆 ${esc((M.al.find((a) => a.win || /Sieg|win|victory/i.test(a.res)) || {}).tag || '–')}${delB(M)}</div>`)).join('');
    const gm = (games || []).map((g) => card('data-aoo-gosub="games"', '🎬', (g.alliances || []).map((a) => esc(a.tag)).join(' vs '), `${new Date(g.start).toLocaleString(loc(), { dateStyle: 'short', timeStyle: 'short' })} · ${X.rec}`, `<span class="text-xs text-slate-400">${X.open} →</span>`)).join('');
    const ownDb = (mList || []).filter((M) => M.kind === 'own').map((M) => card(`data-aoo-msel="${esc(M.id)}"`, '⚔️', esc(M.title), esc(M.date), '')).join('');
    const sec = (ic, tt, inf) => `<div class="pt-2"><div class="font-display text-lg text-gold-300">${ic} ${tt}</div><div class="text-[11px] text-slate-400">${inf}</div></div>`;
    const busy = mUp && mUp.st;
    const upBox = `<div data-aoo-drop class="panel rounded-2xl p-3 border-2 border-dashed border-gold-500/40 transition">
        <div class="flex flex-wrap items-center gap-2">
        <label class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-sm font-semibold ${busy ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}">${X.rpUp}<input type="file" webkitdirectory directory multiple data-aoo-rpup class="hidden"></label>
        <span class="text-xs text-slate-400">${X.rpDrop}</span>
        <label class="ml-auto inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-ink-600 text-xs text-slate-300 ${busy ? 'opacity-50 pointer-events-none' : 'cursor-pointer hover:border-gold-500/60'}">${X.up}<input type="file" accept=".xlsx" data-aoo-mup class="hidden"></label></div>
        <div class="mt-1 text-[11px] text-slate-400">${X.upInfo} ${X.upPc}</div>
        ${mNoTable ? `<div class="mt-1 text-[11px] text-amber-300">${X.upNoTable}</div>` : ''}
        ${mUp ? `<div class="mt-1 text-xs ${mUp.err ? 'text-red-300' : mUp.warn ? 'text-amber-300' : mUp.ok ? 'text-emerald-300' : 'text-sky-300'}">${busy ? '⏳ ' : ''}${esc(mUp.err || mUp.ok || mUp.st)}</div>` : ''}</div>`;
    void m0; void ownDb; void gm; void sec;
    if (!st && !stLoading) loadState(false);
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="flex flex-wrap items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">👀 ${X.watched}</div><div class="text-[11px] text-slate-400">${X.watchedInfo} ${X.info}</div></div>
        <button type="button" data-aoo-wcmp aria-pressed="${wCmp}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${W.cmpBtn}</button></div></div>
      ${wCmp ? wCmpHtml(W, X) : ''}
      ${me && isLead ? upBox : ''}
      ${mList ? rp || `<div class="py-6 text-center text-sm text-slate-400">${W.none}</div>` : `<div class="py-6 text-center text-sm text-slate-400">${t.loading}</div>`}
      ${mList ? cmdListHtml(W) : ''}`;
  }
  function mPlayers(M) {   // alle Werte je Spieler zusammenführen
    const P = {}; const g = (n, tag) => (P[n] = P[n] || { n, tag, pts: 0, kw: 0, kp: 0, enSev: 0, ownSev: 0, heal: 0, fights: 0, power: 0, marches: 0, loss: 0, pid: '' });
    M.pl.forEach((r) => { const p = g(r[0], r[1]); p.pts = r[2]; p.kw = r[3]; p.pid = r[4]; });
    M.sum.forEach((r) => { const p = g(r[0], r[1]); p.fights = r[2]; p.kp = r[3]; p.enSev = r[4]; p.ownSev = r[6]; p.heal = r[8]; p.power = r[9]; });
    M.mar.forEach((r) => { const p = g(r[1], r[2]); p.marches++; p.loss += r[12] || 0; });
    return Object.values(P);
  }
  function mDash(M, t, X) {
    const tb = (k, l) => `<button type="button" data-aoo-mtab="${k}" aria-pressed="${mTab === k}" class="seg-btn rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    const head = `<div class="grid grid-cols-2 gap-2">${M.al.map((a, i) => { const w = a.win || /Sieg|win|victory/i.test(a.res);
      return `<div class="rounded-2xl panel p-3 border-2" style="border-color:${ALC[i]}88"><div class="flex items-baseline justify-between gap-2"><div class="min-w-0"><div class="font-display text-lg truncate" style="color:${ALC[i]}">${w ? '🏆 ' : ''}${esc(a.tag)}</div><div class="text-[11px] text-slate-400 truncate">${esc(a.name)}</div></div>
        <div class="font-display text-2xl tabular-nums text-white">${fmt(a.score)}</div></div>
        <div class="mt-1 text-[11px] text-slate-400">${w || a.win ? `<b class="text-emerald-300">${X.win}</b>` : `<b class="text-red-300">${X.lose}</b>`} · ${a.n} ${X.players} · ${X.kw} ${short(a.kw)}${a.side ? ' · ' + (a.side === 'top' ? X.top : X.bot) : ''}</div>
        ${a.sd ? (() => { const R3 = WX3(); return `<div class="mt-0.5 text-[11px] text-slate-300">${R3.occ} ${fmt(a.sd.occ)} · ${R3.ark} ${fmt(a.sd.ark)} · ${R3.prov} ${fmt(a.sd.prov)}</div>`; })() : ''}</div>`; }).join('')}</div>`;
    const W = WX();
    if (mTab === 'note' && !isLead) mTab = 'over';
    const arkB = `<div><button type="button" data-aoo-wark aria-pressed="${wArk}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${W.arkBtn}</button></div>${wArk ? secArk(M, W) : ''}`;
    let body = '';
    try { body = mTab === 'pl' ? mCardHtml(M, W, X) : mTab === 'map' ? mMapHtml(M, X, t) : mTab === 'cmd' ? mCmdHtml(M, X) : mTab === 'rep' ? mRepHtml(M, X) : mTab === 'mid' ? mMidHtml(M, W) : mTab === 'tl' ? mTlHtml(M, W) : mTab === 'lanes' ? mLanesHtml(M, W) : mTab === 'march' ? mMarchHtml(M, W) : mTab === 'fill' ? mFillHtml(M, W) : mTab === 'ana' ? mAnaHtml(M, W) : mTab === 'note' ? mNoteHtml(M, W) : mTab === 'my' ? mMyHtml(M, W) : arkB + mOverHtml(M, X); } catch (er) { console.error('AoO', er); body = `<div class="panel rounded-2xl p-4 text-sm text-red-300">⚠️ ${esc((er && er.message) || er)}</div>`; };
    const A = window.RokAuth, me = A && A.myId ? A.myId() : null, canDel = M.dbBy && (M.dbBy === me || isLead);
    return `<div class="flex flex-wrap items-center justify-between gap-2"><button type="button" data-aoo-msel="" class="px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${X.back}</button>
        <div class="text-[11px] text-slate-400">${esc(M.date)} · ${esc(M.from)}–${esc(M.to)} · ${M.x ? W.viaFolder : W.viaExcel}${canDel ? ` · <button type="button" data-aoo-mdel="${esc(M.id)}" class="text-red-300 hover:underline">${X.del}</button>` : ''}${M.stat && isLead ? ` · <button type="button" data-aoo-sdel="${esc(M.id)}" class="text-red-300 hover:underline">${X.del}</button>` : ''}</div></div>
      ${head}${M.miss && M.miss.length ? `<div class="rounded-xl border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">⚠️ <b>${WX4().miss}: ${M.miss.map((r) => `${esc(r[2])}–${esc(r[3])} (${Math.round((r[1] - r[0]) / 60 * 10) / 10} ${WX().min})`).join(', ')}</b><div class="text-amber-100/80">${WX4().missD}</div></div>` : ''}<div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${isLead ? tb('note', '📝 ' + W.tNote) : ''}${tb('my', '⭐ ' + W.tMy)}${tb('over', '📊 ' + X.tOver)}${tb('mid', '🎯 ' + W.tMid)}${tb('march', '🧭 ' + W.tMarch)}${tb('map', '🗺️ ' + X.tMap)}${tb('tl', '⏱️ ' + W.tTl)}${tb('lanes', '🛣️ ' + W.tLanes)}${tb('ana', '🧠 ' + W.tAna)}${tb('fill', '🧱 ' + W.tFill)}${tb('pl', '👥 ' + W.tCard)}${tb('cmd', '🧠 ' + X.tCmd)}${tb('rep', '📜 ' + X.tRep)}</div><div ${mTab !== 'my' && mTab !== 'note' ? `data-aoo-body="m:${mTab}"` : ''} class="space-y-4">${body}</div>
      <p class="text-[10px] text-slate-500">${X.note}</p>`;
  }
  function mChart(M, X) {
    const W = 460, H = 210, L = 40, R = 12, top = 14, bot = 180, tl = M.tl; if (!tl.length) return '';
    const m0 = tl[0][0], m1 = tl[tl.length - 1][0], mx = Math.max(1, ...tl.map((r) => Math.max(r[2], r[3])));
    const x = (m) => L + (m - m0) / Math.max(1, m1 - m0) * (W - L - R), y = (v) => bot - v / mx * (bot - top);
    let g = ''; [0, .5, 1].forEach((f) => { g += `<line x1="${L}" x2="${W - R}" y1="${y(mx * f)}" y2="${y(mx * f)}" stroke="#2e3a55" stroke-dasharray="3 4"/><text x="${L - 4}" y="${y(mx * f) + 4}" text-anchor="end" font-size="10" fill="#64748b">${short(mx * f)}</text>`; });
    let lastL = -1e9; const gapL = Math.max(1, (m1 - m0) / 8); tl.forEach((r, i) => { if ((r[0] - lastL >= gapL && m1 - r[0] >= gapL * 0.6) || i === tl.length - 1) { lastL = r[0]; g += `<text x="${x(r[0])}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#64748b">${esc(r[1])}</text>`; } });
    [2, 3].forEach((k, i) => { g += `<polyline points="${tl.map((r) => x(r[0]).toFixed(1) + ',' + y(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[i]}" stroke-width="3" stroke-linejoin="round"/>`;
      const lr = tl[tl.length - 1]; g += `<circle cx="${x(lr[0])}" cy="${y(lr[k])}" r="4" fill="${ALC[i]}"/>`; });
    const last = tl[tl.length - 1], gap = last[3] - last[2];
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">${g}</svg><div class="text-[11px] text-slate-400">${X.gap}: <b class="text-white">${fmt(Math.abs(gap))}</b> · ${X.lead}: <b style="color:${ALC[gap > 0 ? 1 : 0]}">${esc(M.al[gap > 0 ? 1 : 0].tag)}</b></div>`;
  }
  function mOverHtml(M, X) {
    const P = mPlayers(M), best = (k, ic, l) => { const p = P.slice().sort((a, b) => b[k] - a[k])[0]; return p && p[k] ? `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-400">${ic} ${l}</div><div class="text-sm font-bold truncate" style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</div><div class="font-display text-lg text-white tabular-nums">${short(p[k])}</div></div>` : ''; };
    const tt = {}; M.mar.forEach((r) => { const k = String(r[7] || '?').split(',')[0].trim(); (tt[k] = tt[k] || [0, 0])[M.al[0].tag === r[2] ? 0 : 1]++; });
    const ttl = Object.entries(tt).sort((a, b) => (b[1][0] + b[1][1]) - (a[1][0] + a[1][1])).slice(0, 10), ttm = Math.max(1, ...ttl.map(([, v]) => Math.max(v[0], v[1])));
    const pairs = M.al.map((a) => { const c = {}; M.mar.filter((r) => r[2] === a.tag).forEach((r) => { const k = [r[3], r[5]].filter(Boolean).join(' + '); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 6); });
    return `${secResult(M)}<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-1">📈 ${X.chart}</div>${scoreCore(M, WX())}</div>
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏅 ${X.mvp}</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${best('pts', '⭐', X.pts)}${best('kw', '⚔️', X.kw)}${best('kp', '💀', X.kp)}${best('enSev', '🩸', X.enSev)}${best('fights', '🥊', X.fights)}${best('heal', '💚', X.heal)}${best('loss', '📉', X.loss)}${best('marches', '🐎', X.marches)}</div></div>
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🪖 ${X.troops}</div><div class="space-y-1">${ttl.map(([k, v]) => `<div class="grid grid-cols-[9rem_1fr] gap-2 items-center text-[11px]"><span class="text-slate-200 truncate">${esc(k)}</span>
        <div class="space-y-0.5">${[0, 1].map((i) => `<div class="flex items-center gap-1"><div class="h-2 rounded" style="width:${Math.round(v[i] / ttm * 100)}%;background:${ALC[i]};min-width:${v[i] ? 3 : 0}px"></div><span class="text-slate-400 tabular-nums">${v[i] || ''}</span></div>`).join('')}</div></div>`).join('')}</div></div>
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🧭 ${X.pairs}</div><div class="grid sm:grid-cols-2 gap-3">${pairs.map((L, i) => `<div><div class="text-xs font-bold mb-1" style="color:${ALC[i]}">${esc(M.al[i].tag)}</div>${L.map(([k, n]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1 mb-0.5"><span class="truncate" translate="no">${esc(k)}</span><b class="tabular-nums">${n}×</b></div>`).join('')}</div>`).join('')}</div></div>
      ${M.sk.length ? `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">✨ ${X.skills}</div><div class="space-y-1">${M.sk.map((r) => `<div class="flex flex-wrap gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-300">${esc(r[0])}</b><span style="color:${alCol(M, r[3])}">${esc(r[3])}</span><span translate="no">${esc(r[2])}</span><b class="text-gold-200">${esc(r[4])}</b></div>`).join('')}</div></div>` : ''}`;
  }
  function mPlHtml(M, X) {
    let P = mPlayers(M); if (mAl) P = P.filter((p) => p.tag === mAl); const q = mQ.trim().toLowerCase(); if (q) P = P.filter((p) => p.n.toLowerCase().includes(q));
    P.sort((a, b) => (mSort === 'n' ? a.n.localeCompare(b.n) : b[mSort] - a[mSort]));
    const cols = [['pts', X.pts], ['kw', X.kw], ['kp', X.kp], ['enSev', X.enSev], ['ownSev', X.ownSev], ['heal', X.heal], ['fights', X.fights], ['marches', X.marches], ['loss', X.loss]];
    const chip = (v, l) => `<button type="button" data-aoo-mal="${esc(v)}" aria-pressed="${mAl === v}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${l}</button>`;
    return `<div class="flex flex-wrap items-center gap-2"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${chip('', X.all)}${M.al.map((a, i) => chip(a.tag, `<span style="color:${ALC[i]}">${esc(a.tag)}</span>`)).join('')}</div>
        <input data-aoo-mq value="${esc(mQ)}" placeholder="${X.search}" class="flex-1 min-w-[9rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"></div>
      <div class="panel rounded-2xl p-2 overflow-x-auto"><table class="text-xs w-full border-separate border-spacing-0"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500">
        <th class="aoo-sticky text-left px-2 py-1"><button type="button" data-aoo-msort="n">${X.players}</button></th>${cols.map(([k, l]) => `<th class="px-1.5 py-1 text-right whitespace-nowrap"><button type="button" data-aoo-msort="${k}" class="${mSort === k ? 'text-gold-300' : ''}">${l}${mSort === k ? ' ▾' : ''}</button></th>`).join('')}</tr></thead>
        <tbody>${P.map((p) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-800/40 ${mPl === p.n ? 'bg-gold-500/10' : ''}" data-aoo-mpl="${esc(p.n)}"><td class="aoo-sticky px-2 py-1.5 whitespace-nowrap" style="box-shadow:inset 3px 0 0 ${alCol(M, p.tag)}"><span translate="no">${esc(p.n)}</span></td>
          ${cols.map(([k]) => `<td class="px-1.5 py-1.5 text-right tabular-nums ${mSort === k ? 'text-white font-bold' : 'text-slate-300'}">${p[k] ? short(p[k]) : '–'}</td>`).join('')}</tr>${mPl === p.n ? `<tr><td colspan="${cols.length + 1}" class="p-2 bg-ink-950/70">${mPlayerCard(M, p.n, X)}</td></tr>` : ''}`).join('')}</tbody></table></div>`;
  }
  const gNames = (g) => (g || []).map((x) => (Array.isArray(x) ? x[0] : x)).filter(Boolean);
  function mPlayerCard(M, n, X) {
    const c = M.cmd.find((r) => r[0] === n), ms = M.mar.filter((r) => r[1] === n), rs = M.rep.filter((r) => r[3] === n);
    return `<div class="grid gap-3 lg:grid-cols-2">
      <div class="space-y-2">${c ? `<div class="text-[11px]"><b class="text-slate-400">${X.formation}:</b> ${esc(c[3] || '–')}</div>
        <div class="text-[11px]"><b class="text-slate-400">${X.used}:</b> <span translate="no">${esc(c[2] || '–')}</span></div>
        <div><div class="text-[10px] uppercase tracking-wider text-slate-500">${X.gear}</div><div class="flex flex-wrap gap-1 mt-1">${gNames(c[5]).map(gearDia).join('')}</div><div class="text-[10px] text-slate-400">${gNames(c[5]).map(esc).join(' · ')}</div></div>
        ${(c[7] || []).length > 1 ? `<details class="text-[11px]"><summary class="cursor-pointer text-sky-300">${X.pairsEq} (${c[7].length})</summary><div class="space-y-1 mt-1">${c[7].map((pq) => `<div><div class="text-slate-300" translate="no">${esc(pq[0])}</div><div class="flex flex-wrap gap-1">${(pq[1] || []).map(gearDia).join('')}</div></div>`).join('')}</div></details>` : ''}
        ${(M.rt && M.rt[n]) || (M.st && M.st[n]) ? `<button type="button" data-aoo-mroute="${esc(n)}" class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${X.toMap}</button>` : ''}
        <div class="text-[11px]"><b class="text-slate-400">${X.insc}:</b> <span class="text-slate-300">${esc(c[6] || '–')}</span></div>
        <details class="text-[11px]"><summary class="cursor-pointer text-sky-300">${X.heroes}</summary><div class="whitespace-pre-wrap text-slate-300 mt-1" translate="no">${esc(c[4] || '')}</div></details>` : `<div class="text-xs text-slate-500">${X.none}</div>`}</div>
      <div class="space-y-2"><div><div class="text-[10px] uppercase tracking-wider text-slate-500">🐎 ${X.mList} (${ms.length})</div><div class="max-h-56 overflow-y-auto space-y-0.5 mt-1">${ms.map((r) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-1.5 text-[11px] rounded bg-ink-900/70 px-1.5 py-0.5"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate" translate="no">${esc([r[3], r[5]].filter(Boolean).join(' + '))} · <span class="text-slate-500">${esc(r[7] || '')}</span></span><span class="tabular-nums">${short(r[8])}${r[12] ? ` <span class="text-red-300">−${short(r[12])}</span>` : ''}</span></div>`).join('') || X.none}</div></div>
        <div><div class="text-[10px] uppercase tracking-wider text-slate-500">📜 ${X.rList} (${rs.length})</div><div class="max-h-56 overflow-y-auto space-y-0.5 mt-1">${rs.map((r) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-1.5 text-[11px] rounded bg-ink-900/70 px-1.5 py-0.5"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate">${esc(r[1] || '')}${r[2] ? ` <span class="text-slate-500">(${esc(r[2])})</span>` : ''}</span><span class="tabular-nums">${r[15] ? '💀 ' + short(r[15]) : ''}${r[12] ? ` <span class="text-red-300">🩸${short(r[12])}</span>` : ''}</span></div>`).join('') || X.none}</div></div></div></div>`;
  }
  function mMapHtml(M, X, t) {
    const caps = M.ev.filter((e) => e[7] && isCap(e[2]) && e[1] <= mT[1]), byB = {};
    caps.forEach((e) => { const o = (byB[e[7]] = byB[e[7]] || { n: {}, last: '' }); o.n[e[3]] = (o.n[e[3]] || 0) + 1; o.last = e[3]; });
    const has = { ff: M.ff && Object.keys(M.ff).length, bf: M.bf && Object.keys(M.bf).length, st: M.st && Object.keys(M.st).length, city: M.city && M.city.length };
    const lay = (k, l, on) => `<button type="button" data-aoo-mlay="${k}" aria-pressed="${on}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap">${l}</button>`;
    const plNames = [...new Set([...Object.keys(M.rt || {}), ...Object.keys(M.st || {}), ...(M.x ? M.x.pl.map((p) => p[0]) : [])])].filter(Boolean).sort();
    const tool = `<div class="flex flex-wrap items-center gap-1.5"><span class="text-xs text-slate-300">${X.layers}:</span>${lay('bld', X.lBld, mLay.bld)}${has.ff ? lay('ff', '⚔️ ' + X.lFF, mLay.ff) : ''}${has.bf ? lay('bf', '🏛️ ' + X.lBF, mLay.bf) : ''}${has.st ? lay('st', '📍 ' + X.lSt, mLay.st) : ''}${has.city ? lay('city', '🏠 ' + X.lCity, mLay.city) : ''}${M.x && arkCarry(M).length ? lay('ark', '🏺 ' + WX4().carry, mLay.ark) : ''}</div>
      ${has.ff || has.bf ? `<div class="flex flex-wrap items-center gap-2 text-xs text-slate-300">⏱️ <b class="tabular-nums text-white">${mT[0]}–${mT[1]} ${X.min}</b><input type="range" min="0" max="${mTmax(M)}" value="${mT[0]}" data-aoo-mt0 class="w-24 accent-amber-400"><input type="range" min="0" max="${mTmax(M)}" value="${mT[1]}" data-aoo-mt1 class="w-24 accent-amber-400"></div>` : ''}
      ${plNames.length ? `<div>${sel('data-aoo-mroutesel', [['', X.pickPl]].concat(plNames.map((n) => [n, n])), mRoute, false, 'max-w-[16rem]')}</div>` : ''}`;
    const heatL = (D, op) => Object.entries(D || {}).map(([tag, L]) => { const c = alCol(M, tag), cell = {};
      L.forEach(([x, y, m, n]) => { if (m < mT[0] || m > mT[1]) return; const k = Math.round(x / 16) + '|' + Math.round(y / 16); const o = (cell[k] = cell[k] || [0, 0, 0]); o[0] += x * n; o[1] += y * n; o[2] += n; });
      return Object.values(cell).map(([sx, sy, n]) => { const [ix, iy] = g2i([sx / n, sy / n]); return `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="${(6 + Math.sqrt(n) * 1.6).toFixed(1)}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity=".8" stroke-width="2"/>`; }).join(''); }).join('');
    const routeL = (() => { if (!mRoute) return ''; const p = mPlayers(M).find((q) => q.n === mRoute), c = p ? alCol(M, p.tag) : '#fff'; let h = '';
      if (!(M.rt && M.rt[mRoute]) && M.x) lives(M).filter((l) => l.n === mRoute).forEach((l) => { h += lifeLine(M, l, [mT[0] * 60, (mT[1] + 1) * 60], false, false, c); });
      const R0 = (M.rt || {})[mRoute] || []; R0.forEach((r) => { if (r[0] / 60 < mT[0] || r[0] / 60 > mT[1] + 1) return; const [ax, ay] = g2i([r[3], r[4]]), [bx, by] = g2i([r[1], r[2]]); h += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="4" stroke-opacity=".75" marker-end="url(#mArr)"/>`; });
      ((M.st || {})[mRoute] || []).forEach(([x, y, n]) => { const [ix, iy] = g2i([x, y]); h += `<g><rect x="${(ix - 13).toFixed(1)}" y="${(iy - 13).toFixed(1)}" width="26" height="26" rx="5" fill="#fff" stroke="${c}" stroke-width="5" transform="rotate(45 ${ix.toFixed(1)} ${iy.toFixed(1)})"/><text x="${ix.toFixed(1)}" y="${(iy + 7).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="800" fill="#0b0d12">${n}</text></g>`; });
      const cy = (M.city || []).find((r) => r[0] === mRoute); if (cy) { const [ix, iy] = g2i([cy[2], cy[3]]); h += `<text x="${ix.toFixed(1)}" y="${(iy + 14).toFixed(1)}" text-anchor="middle" font-size="40">🏠</text>`; }
      return h; })();
    const stL = mLay.st && !mRoute ? Object.entries(M.st || {}).map(([n, L]) => { const p = mPlayers(M).find((q) => q.n === n), c = p ? alCol(M, p.tag) : '#fff';
      return L.filter((x) => x[2] >= 2).map(([x, y, k]) => { const [ix, iy] = g2i([x, y]); return `<rect x="${(ix - 7).toFixed(1)}" y="${(iy - 7).toFixed(1)}" width="14" height="14" fill="${c}" fill-opacity=".8" stroke="#000" stroke-width="1.5" transform="rotate(45 ${ix.toFixed(1)} ${iy.toFixed(1)})"><title>${esc(n)} · ${k}×</title></rect>`; }).join(''); }).join('') : '';
    const cityL = mLay.city ? (M.city || []).map(([n, tag, x, y]) => { const [ix, iy] = g2i([x, y]); return `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="9" fill="${alCol(M, tag)}" stroke="#fff" stroke-width="2"><title>${esc(n)}</title></circle>`; }).join('') : '';
    const svg = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="block w-full h-auto"><defs><marker id="mArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#fff"/></marker></defs><image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>
      ${mLay.ff ? heatL(M.ff, 0.35) : ''}${mLay.bf ? heatL(M.bf, 0.25) : ''}${cityL}${stL}${mLay.ark && M.x ? carryLayer(M, [mT[0] * 60, (mT[1] + 1) * 60]) : ''}
      ${M.al.map((a, i) => a.side ? (() => { const B = BASES[a.side]; return `<circle cx="${B.x}" cy="${B.y}" r="${B.r}" fill="${ALC[i]}" fill-opacity=".15" stroke="${ALC[i]}" stroke-width="6" stroke-dasharray="22 12"/><text x="${B.x}" y="${B.y + 12}" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke">${esc(a.tag)}</text>`; })() : '').join('')}
      ${mLay.bld ? BLD.map((b) => { const o = byB[b.id], c = o ? alCol(M, o.last) : '#94a3b8';
        return `<g data-aoo-mbld="${b.id}" style="cursor:pointer"><circle cx="${b.x}" cy="${b.y - 22}" r="44" fill="${c}" fill-opacity="${o ? .35 : .1}" stroke="${wBld === b.id ? '#fff' : c}" stroke-width="${wBld === b.id ? 10 : 5}"/>${o ? `<g transform="translate(${b.x},${b.y + 30})"><rect x="-60" y="-20" width="120" height="34" rx="12" fill="#0b0d12" fill-opacity=".85"/><text y="6" text-anchor="middle" font-size="22" font-weight="800">${M.al.map((a, i) => o.n[a.tag] ? `<tspan fill="${ALC[i]}">🏳️${o.n[a.tag]} </tspan>` : '').join('')}</text></g>` : ''}</g>`; }).join('') : ''}${routeL}</svg>`;
    const inRng = (m) => m >= mT[0] && m <= mT[1];
    const skL = (M.sk || []).filter((r) => inRng(r[1])).map((r) => `<div class="flex flex-wrap items-center gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400 w-12">${esc(String(r[0]).slice(0, 5))}</b><span>✨</span><span class="text-slate-200">${esc(r[4])}</span><b style="color:${alCol(M, r[3])}" translate="no">${esc(r[2])}</b></div>`);
    const evL = M.ev.filter((e) => inRng(e[1])).map((e) => { const T_ = evInfo(e[2]), b = e[7] && bById(e[7]);
      return `<div class="flex flex-wrap items-center gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400 w-12">${esc(String(e[0]).slice(0, 5))}</b><span>${T_[0]}</span><span class="text-slate-200">${esc(T_[1])}</span>${e[3] ? `<b style="color:${alCol(M, e[3])}">${esc(e[3])}</b>` : ''}${b ? `<span class="text-slate-400">· ${esc(bName(b, t))}</span>` : e[4] ? `<span class="text-slate-400">· ${esc(e[4])}</span>` : ''}</div>`; }).join('');
    return `${tool}<div class="panel rounded-2xl p-1.5 overflow-hidden">${svg}</div>${bldCard(M, t)}
      ${(M.bh || []).length ? `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏛️ ${X.bld}</div><div class="space-y-1">${M.bh.map((r) => { const b = bById(r[0]); return `<div class="text-[11px] rounded bg-ink-950/60 px-2 py-1"><div class="flex justify-between gap-2"><b class="text-slate-100">${b ? esc(bName(b, t)) : esc(r[1])}</b><span>${r[2]}× · ${X.end}: <b style="color:${alCol(M, r[5])}">${esc(r[5] || '–')}</b></span></div><div class="text-slate-400">${esc(r[6] || '')}</div></div>`; }).join('')}</div></div>` : ''}
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏳️ ${X.caps}</div><div class="grid sm:grid-cols-2 gap-1">${BLD.filter((b) => byB[b.id]).map((b) => { const o = byB[b.id]; return `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span>${esc(bName(b, t))}</span><span>${M.al.map((a, i) => `<b style="color:${ALC[i]}">${o.n[a.tag] || 0}</b>`).join(' : ')} · <span class="text-slate-400">${X.end}: </span><b style="color:${alCol(M, o.last)}">${esc(o.last)}</b></span></div>`; }).join('') || X.none}</div></div>
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">📜 ${X.events} · ${mT[0]}–${mT[1]} ${X.min} (${M.ev.filter((e) => inRng(e[1])).length + skL.length})</div><div class="space-y-0.5 max-h-[60vh] overflow-y-auto">${evL}${skL.join('')}</div></div>`;
  }
  function mCmdHtml(M, X) {
    if (M.x) { const W = WX(); const C2 = M.cmd.filter((c) => !mAl || c[1] === mAl).map((c) => { const pi = M.x.pl.findIndex((p) => p[0] === c[0]); const P_ = (c[7] || []).filter((pq) => { const r = roleOf(M, pi, String(pq[0]).split(' + ')[0]); return r === 'r' || r === 'g'; }); return [c, P_]; }).filter(([, P_]) => P_.length);
      return `${teamChips(M, W)}<div class="text-[11px] text-slate-400">${W.gearRG}</div><div class="grid gap-2 lg:grid-cols-2">${C2.map(([c, P_]) => `<div class="rounded-xl panel p-2.5 border-l-4" style="border-color:${alCol(M, c[1])}"><div class="flex justify-between gap-2"><b translate="no">${esc(c[0])}</b><span class="text-[11px] text-slate-400">${esc(c[3] || '')}</span></div>
        ${P_.map((pq) => { const c1 = String(pq[0]).split(' + ')[0]; return `<div class="mt-1"><div class="text-[11px] text-slate-300" translate="no">${esc(pq[0])} <span class="text-slate-500">${W.roles[roleOf(M, M.x.pl.findIndex((p) => p[0] === c[0]), c1)] || ''}</span></div><div class="flex flex-wrap gap-1">${(pq[1] || []).map(gearDia).join('')}</div></div>`; }).join('')}</div>`).join('') || `<div class="text-xs text-slate-500">${W.none}</div>`}</div>`; }
    const C = M.cmd.filter((c) => !mAl || c[1] === mAl);
    const chip = (v, l) => `<button type="button" data-aoo-mal="${esc(v)}" aria-pressed="${mAl === v}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${l}</button>`;
    return `<div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700 w-max">${chip('', X.all)}${M.al.map((a, i) => chip(a.tag, `<span style="color:${ALC[i]}">${esc(a.tag)}</span>`)).join('')}</div>
      <div class="grid gap-2 lg:grid-cols-2">${C.map((c) => `<div class="rounded-xl panel p-2.5 border-l-4" style="border-color:${alCol(M, c[1])}"><div class="flex justify-between gap-2"><b translate="no">${esc(c[0])}</b><span class="text-[11px] text-slate-400">${esc(c[3] || '')}</span></div>
        <div class="flex flex-wrap gap-1 mt-1">${gNames(c[5]).map(gearDia).join('')}</div>
        <div class="mt-1 text-[11px] text-slate-300" translate="no">${esc(String(c[2] || '').split(';').slice(0, 3).join(' ·'))}</div>
        <div class="mt-0.5 text-[10px] text-slate-500">${esc(c[6] || '')}</div></div>`).join('')}</div>`;
  }
  function mRepHtml(M, X) {
    const q = mQ.trim().toLowerCase(), R_ = M.rep.filter((r) => (!mAl || r[4] === mAl) && (!q || String(r[3]).toLowerCase().includes(q)));
    const byT = {}; M.rep.forEach((r) => { const k = r[1] || '?'; const o = (byT[k] = byT[k] || {}); const a = (o[r[4]] = o[r[4]] || { n: 0, kp: 0, sev: 0 }); a.n++; a.kp += r[15] || 0; a.sev += r[12] || 0; });
    const chip = (v, l) => `<button type="button" data-aoo-mal="${esc(v)}" aria-pressed="${mAl === v}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${l}</button>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏛️ ${X.bld}</div><div class="space-y-1">${Object.entries(byT).map(([k, o]) => `<div class="grid grid-cols-[8rem_1fr] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="text-slate-200">${esc(k)}</span><span>${M.al.map((a, i) => o[a.tag] ? `<span style="color:${ALC[i]}"><b>${esc(a.tag)}</b> ${o[a.tag].n}× · 💀 ${short(o[a.tag].kp)} · 🩸 ${short(o[a.tag].sev)}</span>` : '').filter(Boolean).join(' &nbsp; ')}</span></div>`).join('')}</div></div>
      ${(M.bev || []).length ? `<details class="panel rounded-2xl p-3 sm:p-4"><summary class="cursor-pointer font-display text-lg text-gold-300">➕ ${X.joins} (${M.bev.length})</summary><div class="mt-2 space-y-0.5 max-h-[50vh] overflow-y-auto">${M.bev.filter((r) => (!mAl || r[6] === mAl) && (!q || String(r[5]).toLowerCase().includes(q))).map((r) => `<div class="grid grid-cols-[3.4rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate"><span class="text-slate-500">${esc(r[1] || '')}</span> · <b style="color:${alCol(M, r[6])}" translate="no">${esc(r[5])}</b> <span class="text-slate-400" translate="no">${esc(r[7] || '')}</span></span><span class="tabular-nums">+${r[4]}s · ${short(r[8])}</span></div>`).join('')}</div></details>` : ''}
      <div class="flex flex-wrap items-center gap-2"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${chip('', X.all)}${M.al.map((a, i) => chip(a.tag, `<span style="color:${ALC[i]}">${esc(a.tag)}</span>`)).join('')}</div>
        <input data-aoo-mq value="${esc(mQ)}" placeholder="${X.search}" class="flex-1 min-w-[9rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"></div>
      <div class="panel rounded-2xl p-2 overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1">${X.time}</th><th class="px-1.5">${X.bld}</th><th class="px-1.5">${X.players}</th><th class="px-1.5">${X.heroes}</th><th class="px-1.5 text-right">${X.start}</th><th class="px-1.5 text-right">💀 KP</th><th class="px-1.5 text-right">🩸 ${X.ownSev}</th><th class="px-1.5 text-right">${X.enSev}</th></tr></thead>
        <tbody>${R_.map((r) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1 tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</td><td class="px-1.5">${esc(r[1] || '')}${r[2] ? ` <span class="text-slate-500">(${esc(r[2])})</span>` : ''}</td><td class="px-1.5 whitespace-nowrap" style="color:${alCol(M, r[4])}" translate="no">${esc(r[3])}</td><td class="px-1.5 text-slate-400 whitespace-nowrap" translate="no">${esc([r[5], r[7]].filter(Boolean).join(' + '))}</td>
          <td class="px-1.5 text-right tabular-nums">${r[9] ? short(r[9]) : '–'}</td><td class="px-1.5 text-right tabular-nums">${r[15] ? short(r[15]) : '–'}</td><td class="px-1.5 text-right tabular-nums text-red-300">${r[12] ? short(r[12]) : '–'}</td><td class="px-1.5 text-right tabular-nums text-emerald-300">${r[21] ? short(r[21]) : '–'}</td></tr>`).join('')}</tbody></table></div>`;
  }

  // =====================================================================
  //  👀 Watched: Auswertungen aus dem Replay-Ordner (M.x – beim Hochladen berechnet)
  // =====================================================================
  const WX = () => lang() === 'de' ? {
    aOwn: 'Own', aOwnD: 'Planung, Filling & Auswertungen aus unseren Berichten (später über die App)', aW: 'Watched', aWD: 'Replays hochladen: Mitte, Marsch-Linien, Zeitleisten, Lanes, Vergleich',
    tNote: 'Notiz', tMy: 'My Overview', tMid: 'Mitte', tTl: 'Zeitleisten', tLanes: 'Lanes & Märsche', tMarch: 'Marsch-Linien', tFill: 'Filling', tAna: 'Analyse', tCard: 'Spieler',
    needFolder: 'Diese Auswertung gibt es nur, wenn das Match als Replay-Ordner hochgeladen wurde (nicht per Excel). Einfach den Ordner nochmal hochladen.',
    viaFolder: '📁 aus Ordner', viaExcel: '📄 aus Excel (ohne Mitte/Linien)', none: 'Keine Einträge.', all: 'Alle', min: 'Min.',
    // Überblick
    arkBtn: '🏺 Ark & Anubis', arkT: 'Ark & Anubis', arkNone: 'Keine Ark- oder Anubis-Ereignisse im Replay gefunden.', ark: 'Ark', anubis: 'Anubis', anTaken: (t, p) => `eingenommen von ${t}${p ? ' (letzter Treffer: ' + p + ')' : ''}`, anHits: 'Treffer', midF: 'Mittelkampf',
    // Mitte
    midNone: 'In diesem Replay wurde kein richtiger Mittelkampf erkannt (zu wenig Treffer im Mitte-Kasten).', hitsMin: 'Treffer pro Minute im Mitte-Kasten (markiert = Mittelkämpfe)', boxT: 'Mitte-Kasten (zählt als Mitte)',
    overall: 'Gesamt-Score Mitte', eng: 'Engagement', afk: 'Aktivität (Anti-AFK)', rage: 'Wutkontrolle', aoe: 'Flächenschaden (AoE)',
    engD: (s, a, b, k) => `Ankunft im Kasten: ${a}–${b} · Streuung ${s} s${k ? ` (ohne die ${k} ersten/letzten)` : ''}`, afkD: (p, s) => `${p}% der Zeit mit Gegner in Reichweite ohne Angriff und ohne Bewegung (${s})`,
    rageD: (k, n, s) => `${k} von ${n} angreifenden Märschen machten einen Todesstoß (Wut weg) · ${s} Zielwechsel`, aoeD: (p, c) => `${p}% der möglichen Ziele getroffen · ${c} Flächenskills`,
    midTr: 'Truppen im Mitte-Kasten (je Minute)', plTable: 'Spieler in der Mitte', cArr: 'Ankunft', cDiff: 'Δ Team', cAfk: 'AFK %', cLives: 'Märsche', cKills: 'Todesstöße', cSw: 'Zielwechsel', cAoe: 'AoE %', cHits: 'Treffer', cMin: 'Min.', cScore: 'Score',
    how: 'So wird gerechnet', howTxt: 'Mitte = nur der Kasten am Ark-Turm zwischen den zwei Wänden (siehe Karte). Mittelkämpfe = Zeiträume mit vielen Treffern im Kasten (Ark 1, Ark 2 …). Engagement = wie eng die Märsche eines Teams im Kasten ankommen: Zeit vom ersten bis zum letzten Marsch, die 3 frühesten und 3 spätesten zählen nicht; 0 s = 100, 5 Min. = 0. AFK = Sekunden mit Gegner in Reichweite (≈14 Felder), in denen der Marsch weder angreift noch sich bewegt. Wutkontrolle = Anteil der angreifenden Märsche OHNE Todesstoß (eigener Treffer war der letzte, Gegner fiel auf 0 → eigene Wut weg). Gut ist: anhitten und Ziel wechseln. AoE = Ø getroffene Gegner pro Flächenskill geteilt durch die Ziele des Kommandanten aus der Kommandanten-Liste (❓ = 5). Gesamt = Mittelwert der vier Werte. Wut selbst steht nicht im Replay – alles Annäherungen.',
    // Zeitleisten
    skills: 'Map-Skills', bldTl: 'Gebäude-Besitz', score: 'Punkteverlauf', tlInfo: 'Punkte antippen bzw. darüberfahren für Details.', held: 'gehalten', changes: 'Wechsel', retake: 'Ø zurückerobert in', longest: 'längste Lücke', laneSum: 'Besitz je Lane',
    // Lanes
    lanes: 'Märsche pro Lane', lanesD: 'Märsche, die in der Zone gekämpft haben · Spieler', roleBtn: '🎭 nach Rolle', roles: { g: 'Garnison', r: 'Rally', f: 'Filler', x: 'Feld' }, marches: 'Märsche', players: 'Spieler',
    sad: 'Frische & traurige Märsche', sadD: 'oben erstes Team, unten zweites · blau = frisch raus · rot = traurig (0 Truppen)', fresh: 'frisch', sadL: 'traurig', perPl: 'Pro Spieler', speed: 'Marschgeschwindigkeit', spMed: 'Ø Tempo', spMax: 'max.', spN: 'Märsche', pair: 'Paar', pairsTop: 'Häufigste Marsch-Gruppen',
    // Linien
    pick: 'Spieler wählen …', allRoutes: '🔥 Alle Wege', startBtn: '🚩 Start', startT: 'Startaufstellung (erste 5 Min.)', play: '▶ Abspielen', pause: '⏸ Pause', onlyPl: '👤 Nur Spieler', range: 'Zeitraum', lives: 'Märsche dieses Spielers', start: 'Start', end: 'Ende', dur: 'Dauer', dist: 'Strecke', fightT: 'Kampfzeit', fights: 'Kämpfe', troops: 'Truppen', wiped: 'vernichtet 💀', alive: 'überlebt', tiles: 'Felder', speedU: 'Tempo',
    legend: 'Linie: grün = viele Truppen → gelb → rot = wenig · gestrichelt = TP/Sprung · ⚔️ Kampf · 💀 vernichtet', pbInfo: 'Abspielen zeigt die Märsche im Zeitraffer (Größe = Truppen); Gebäude färben sich mit.',
    // Filling
    fillTot: 'Filling gesamt', fills: 'Füllungen', fillLane: 'Gefüllte Truppen je Lane', fillSum: 'Füller-Rangliste', fillB: 'Nach Gebäude', fillD: 'Aus den Kampf-Ereignissen an Gebäuden (wer kam dazu, mit wie vielen Truppen).', times: '×',
    // Analyse
    omT: 'Übermacht-Momente', omD: 'Wo ein Team mindestens doppelt so viele Gegner gegen sich hatte (≥2 eigene, ≥5 Gegner).', rotT: 'Rotation', rotD: 'Größere Wechsel (≥3 Märsche eines Teams in 1 Min. von A nach B)', midIO: 'In / aus der Mitte rotiert',
    idleT: 'Leerlauf & verlorene Zeit', idleD: 'Steh-Phasen ≥30 s ohne Laufen und ohne Angriff. „gewartet“ = eigene Märsche standen daneben, „allein“ = stand allein.', idleW: 'gewartet', idleA: 'allein', idleTop: 'Längste Steh-Phasen', idleZ: 'Wo am meisten allein gestanden wurde',
    lateT: 'Zu spät gekommen', lateD: 'Kämpfe mit ≥8 Spielern. Zu spät = mehr als 30 s nach dem Großteil des eigenen Teams.', lateRank: 'Am häufigsten zu spät', lateF: 'Kämpfe',
    // Spieler-Karte
    cardPick: 'Spielername eingeben …', cardThis: 'Dieses Match', cardAll: 'Alle Matches', cardNone: 'Spieler wählen, dann kommt hier alles zu ihm.', toLines: '🧭 Linien zeigen', gearRG: 'Gear (Rally / Garnison)', midRows: 'Mitte', reports: 'Kampfberichte', lateN: 'zu spät', idleN: 'Leerlauf',
    // Notiz
    noteT: 'Notiz zum Match', notePl: 'Notiz zu Spieler', notePick: 'Spieler eingeben …', save: '💾 Zwischenspeichern', copy: '📋 Kopieren', copied: 'Kopiert ✓', saved: (t) => `gespeichert ${t}`, unsaved: '⚠️ nicht gespeichert', saving: 'speichere …', noteTable: 'Tabelle „aoo_notes“ fehlt – SQL ausführen.', noteOnly: 'Nur für die Leitung sichtbar.',
    // My Overview
    myEdit: '✏️ Bearbeiten', myDone: '✓ Fertig', mySave: '💾 Speichern', myDef: '⭐ Als Standard für alle', myAdd: '➕ Baustein hinzufügen …', myEmpty: 'Noch leer – „Bearbeiten“ antippen und Bausteine auswählen.', half: '½', full: '▭', mySaved: 'gespeichert ✓',
    // Kommandanten-Liste
    cmdT: '⚙️ Kommandanten-Liste (AoE & Rolle)', cmdD: 'Gilt für alle Matches. AoE = wie viele Ziele der Flächenskill trifft. Rolle = Rückfall, wenn sie nicht aus den Berichten erkannt wird. Nur die Leitung kann ändern.', cmdQ: 'Kommandant suchen …', unk: '❓',
    // Vergleich
    cmpBtn: '🆚 Vergleich', cmpT: 'Vergleich', cmpPick: 'Match wählen …', cmpTeam: 'Team', cmpCats: 'Was vergleichen', cmpPl: 'Spieler in beiden Matches', cmpNo: 'Zwei Matches wählen.',
    cats: { score: 'Punkte & Kampfwert', mid: 'Mitte-Scores', afk: 'AFK', fill: 'Filling', bld: 'Gebäude', lanes: 'Lanes', sad: 'Traurig / frisch', speed: 'Tempo', idle: 'Leerlauf & zu spät' },
    del: '🗑️', delT: 'Match löschen'
  } : {
    aOwn: 'Own', aOwnD: 'Planning, filling & analyses from our reports (later via the app)', aW: 'Watched', aWD: 'Upload replays: mid, march lines, timelines, lanes, compare',
    tNote: 'Notes', tMy: 'My Overview', tMid: 'Mid', tTl: 'Timelines', tLanes: 'Lanes & marches', tMarch: 'March lines', tFill: 'Filling', tAna: 'Analysis', tCard: 'Players',
    needFolder: 'This analysis only exists if the match was uploaded as a replay folder (not via Excel). Just upload the folder again.',
    viaFolder: '📁 from folder', viaExcel: '📄 from Excel (no mid/lines)', none: 'No entries.', all: 'All', min: 'min',
    arkBtn: '🏺 Ark & Anubis', arkT: 'Ark & Anubis', arkNone: 'No Ark or Anubis events found in the replay.', ark: 'Ark', anubis: 'Anubis', anTaken: (t, p) => `taken by ${t}${p ? ' (last hit: ' + p + ')' : ''}`, anHits: 'hits', midF: 'Mid fight',
    midNone: 'No real mid fight was detected in this replay (too few hits in the mid box).', hitsMin: 'Hits per minute in the mid box (marked = mid fights)', boxT: 'Mid box (counts as mid)',
    overall: 'Overall mid score', eng: 'Engagement', afk: 'Activity (anti-AFK)', rage: 'Rage control', aoe: 'AoE effectiveness',
    engD: (s, a, b, k) => `Arrival in the box: ${a}–${b} · spread ${s} s${k ? ` (without the first/last ${k})` : ''}`, afkD: (p, s) => `${p}% of the time with an enemy in range without attacking or moving (${s})`,
    rageD: (k, n, s) => `${k} of ${n} attacking marches landed a killing blow (rage lost) · ${s} target switches`, aoeD: (p, c) => `${p}% of possible targets hit · ${c} AoE skills`,
    midTr: 'Troops in the mid box (per minute)', plTable: 'Players in the middle', cArr: 'Arrival', cDiff: 'Δ team', cAfk: 'AFK %', cLives: 'Marches', cKills: 'Kills', cSw: 'Switches', cAoe: 'AoE %', cHits: 'Hits', cMin: 'Min.', cScore: 'Score',
    how: 'How it is calculated', howTxt: 'Mid = only the box at the Ark tower between the two walls (see map). Mid fights = periods with many hits in the box (Ark 1, Ark 2 …). Engagement = how tightly a team\'s marches arrive in the box: time from first to last march, ignoring the 3 earliest and 3 latest; 0 s = 100, 5 min = 0. AFK = seconds with an enemy in range (≈14 tiles) where the march neither attacks nor moves. Rage control = share of attacking marches WITHOUT a killing blow (own hit was the last one and the enemy dropped to 0 → own rage lost). Good: hit low and switch targets. AoE = Ø enemies hit per AoE skill divided by the commander\'s targets from the commander list (❓ = 5). Overall = average of the four. Rage itself is not in the replay – all approximations.',
    skills: 'Map skills', bldTl: 'Building ownership', score: 'Score over time', tlInfo: 'Tap or hover the dots for details.', held: 'held', changes: 'changes', retake: 'Ø retaken in', longest: 'longest gap', laneSum: 'Ownership per lane',
    lanes: 'Marches per lane', lanesD: 'Marches that fought in the zone · players', roleBtn: '🎭 by role', roles: { g: 'Garrison', r: 'Rally', f: 'Filler', x: 'Field' }, marches: 'Marches', players: 'Players',
    sad: 'Fresh & sad marches', sadD: 'top first team, bottom second · blue = fresh out · red = sad (0 troops)', fresh: 'fresh', sadL: 'sad', perPl: 'Per player', speed: 'March speed', spMed: 'Ø speed', spMax: 'max', spN: 'Marches', pair: 'Pair', pairsTop: 'Most used march groups',
    pick: 'Choose player …', allRoutes: '🔥 All routes', startBtn: '🚩 Start', startT: 'Starting setup (first 5 min)', play: '▶ Play', pause: '⏸ Pause', onlyPl: '👤 Player only', range: 'Time range', lives: 'Marches of this player', start: 'Start', end: 'End', dur: 'Duration', dist: 'Distance', fightT: 'Fight time', fights: 'Fights', troops: 'Troops', wiped: 'wiped 💀', alive: 'survived', tiles: 'tiles', speedU: 'Speed',
    legend: 'Line: green = many troops → yellow → red = few · dashed = TP/jump · ⚔️ fight · 💀 wiped', pbInfo: 'Play shows the marches in fast motion (size = troops); buildings change colour too.',
    fillTot: 'Filling total', fills: 'Fills', fillLane: 'Troops filled per lane', fillSum: 'Filler ranking', fillB: 'By building', fillD: 'From the battle events at buildings (who joined, with how many troops).', times: '×',
    omT: 'Outnumbered moments', omD: 'Where a team faced at least twice as many enemies (≥2 own, ≥5 enemies).', rotT: 'Rotation', rotD: 'Bigger moves (≥3 marches of a team within 1 min from A to B)', midIO: 'Rotated in / out of the middle',
    idleT: 'Idle & lost time', idleD: 'Standing phases ≥30 s without walking or attacking. "waited" = own marches stood next to it, "alone" = stood alone.', idleW: 'waited', idleA: 'alone', idleTop: 'Longest standing phases', idleZ: 'Where most time was spent standing alone',
    lateT: 'Arrived late', lateD: 'Fights with ≥8 players. Late = more than 30 s after most of the own team.', lateRank: 'Most often late', lateF: 'Fights',
    cardPick: 'Enter player name …', cardThis: 'This match', cardAll: 'All matches', cardNone: 'Choose a player and everything about them shows up here.', toLines: '🧭 Show lines', gearRG: 'Gear (rally / garrison)', midRows: 'Mid', reports: 'Battle reports', lateN: 'late', idleN: 'idle',
    noteT: 'Match notes', notePl: 'Player note', notePick: 'Enter player …', save: '💾 Save now', copy: '📋 Copy', copied: 'Copied ✓', saved: (t) => `saved ${t}`, unsaved: '⚠️ not saved', saving: 'saving …', noteTable: 'Table "aoo_notes" missing – run the SQL.', noteOnly: 'Only visible to leadership.',
    myEdit: '✏️ Edit', myDone: '✓ Done', mySave: '💾 Save', myDef: '⭐ Set as default for everyone', myAdd: '➕ Add block …', myEmpty: 'Still empty – tap "Edit" and choose blocks.', half: '½', full: '▭', mySaved: 'saved ✓',
    cmdT: '⚙️ Commander list (AoE & role)', cmdD: 'Applies to all matches. AoE = how many targets the AoE skill hits. Role = fallback when it is not detected from the reports. Only leadership can change it.', cmdQ: 'Search commander …', unk: '❓',
    cmpBtn: '🆚 Compare', cmpT: 'Compare', cmpPick: 'Choose match …', cmpTeam: 'Team', cmpCats: 'What to compare', cmpPl: 'Players in both matches', cmpNo: 'Choose two matches.',
    cats: { score: 'Score & combat value', mid: 'Mid scores', afk: 'AFK', fill: 'Filling', bld: 'Buildings', lanes: 'Lanes', sad: 'Sad / fresh', speed: 'Speed', idle: 'Idle & late' },
    del: '🗑️', delT: 'Delete match'
  };
  let wPl = '', wPairs = null, wAll = false, wStart = false, wT = null, wLife = -1, pbT = null, pbTimer = null, wMs = 9, wFi = -1, wPbOnly = false, wPbSpd = 1, wArk = false, wRole = false;
  let wCard = '', wCardAll = false, wNoteP = '', wCmp = false, wCmpA = '', wCmpB = '', wCmpTa = 0, wCmpTb = 0, wCmpCats = ['score', 'mid', 'afk', 'fill', 'bld', 'sad'], wCmdQ = '', wCmdOpen = false;
  let myEdit = false, myLay = null, myMsg = '';
  const NOTES = {}; let noteNoTable = false, noteTimer = null;
  const ZNAME = { 0: 'Mitte', 1: 'TD', 2: 'TC', 3: 'M', 4: 'TB', 5: 'TA' };
  const zn = (z) => (z === 0 ? (lang() === 'de' ? '🏺 Mitte' : '🏺 Mid') : ZNAME[z] || '?');
  const clk = (M, s) => { const m = /^(\d+):(\d+):(\d+)/.exec((M.x && M.x.c0) || ''); if (!m) return Math.round(s / 60) + "'"; let t = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + Math.round(s); t = ((t % 86400) + 86400) % 86400; return String(Math.floor(t / 3600)).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0'); };
  const minClk = (M, m) => { if (M.x && M.x.c0) return clk(M, m * 60); const r = (M.tl || []).find((q) => q[0] === m); return r ? r[1] : m + "'"; };
  const noX = (W) => `<div class="panel rounded-2xl p-4 text-sm text-slate-300">📁 ${W.needFolder}</div>`;   // auch bei alter Auswertung (vor dem Update) → Ordner neu hochladen
  const trCol = (f) => (f == null || f < 0 ? '#94a3b8' : f > 0.66 ? '#34d399' : f > 0.33 ? '#facc15' : f > 0 ? '#f87171' : '#64748b');
  const tIdx = (M, tag) => Math.max(0, M.al.findIndex((a) => a.tag === tag));
  const scCol = (v) => (v >= 75 ? '#34d399' : v >= 50 ? '#facc15' : '#f87171');
  const bar = (v, c) => `<div class="h-2 rounded bg-ink-800 overflow-hidden"><div class="h-full rounded" style="width:${Math.max(0, Math.min(100, v))}%;background:${c}"></div></div>`;
  const panel = (title, body, extra = '') => `<div class="panel rounded-2xl p-3 sm:p-4" ${extra}>${title ? `<div class="font-display text-lg text-gold-300 mb-1">${title}</div>` : ''}${body}</div>`;
  const fold = (title, body, open) => `<details class="panel rounded-2xl p-3 sm:p-4" ${open ? 'open' : ''}><summary class="cursor-pointer font-display text-lg text-gold-300">${title}</summary><div class="mt-2">${body}</div></details>`;
  const teamChips = (M, W) => { const c = (v, l) => `<button type="button" data-aoo-mal="${esc(v)}" aria-pressed="${mAl === v}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${l}</button>`;
    return `<div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700 w-max">${c('', W.all)}${M.al.map((a, i) => c(a.tag, `<span style="color:${ALC[i]}">${esc(a.tag)}</span>`)).join('')}</div>`; };
  const wMapSvg = (inner, vb) => `<svg viewBox="${vb || `0 0 ${MAP_W} ${MAP_H}`}" class="block w-full h-auto"><image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>${inner}</svg>`;
  const BOXG = { s0: 2065, s1: 2220, d0: -100, d1: 115 };
  const boxPoly = () => { const B = (st && st.box) || BOXG; return [[B.s0, B.d0], [B.s1, B.d0], [B.s1, B.d1], [B.s0, B.d1]].map(([s, d]) => g2i([(s + d) / 2, (s - d) / 2])).map((p) => p[0].toFixed(0) + ',' + p[1].toFixed(0)).join(' '); };
  const inMap = (p) => p[0] > -20 && p[1] > -20 && p[0] < MAP_W + 20 && p[1] < MAP_H + 20;
  // Kommandanten-Liste (in aoo_state, gilt für alle Matches)
  const cmdT = () => (st && st.cmdT) || {};
  const aoeRef = (c1) => { const v = (cmdT()[c1] || {}).a; return v === 1 || v === 3 || v === 5 ? v : 5; };
  const roleOf = (M, pl, c1) => { const x = M.x; const r = x && x.roles && x.roles[pl + '|' + c1]; return r || (cmdT()[c1] || {}).r || 'x'; };
  const LVC = new WeakMap();
  // v4: Punkte als kurze Zeichenfolge, Kommandanten als Nummer
  const cnm = (x, c) => (typeof c === 'number' ? (c < 0 ? '' : (x.cn || [])[c] || '') : c);
  const PAL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const PIX = (() => { const o = {}; for (let i = 0; i < 64; i++) o[PAL[i]] = i; return o; })();
  function decPts(str) { const out = []; let u = 0, mul = 1; for (let i = 0; i < str.length; i++) { const d = PIX[str[i]]; if (d >= 32) { u += (d - 32) * mul; mul *= 32; } else { u += d * mul; out.push(u % 2 ? -(u + 1) / 2 : u / 2); u = 0; mul = 1; } } return out; }
  function lives(M) {
    const x = M.x; if (!x) return []; if (LVC.has(x)) return LVC.get(x);
    const L = x.lv.map((r, i) => { const [pl, c1_, c2_, sp, mx, wiped, f0, F] = r; const P = []; const dl = (x.v || 0) >= 3; const c1 = cnm(x, c1_), c2 = cnm(x, c2_), f = typeof f0 === 'string' ? decPts(f0) : f0; let ps = 0, px = 0, py = 0, pt = -1;
      for (let k = 0; k < f.length; k += 4) { if (dl && k) { ps += f[k]; px += f[k + 1]; py += f[k + 2]; if (f[k + 3] !== -2) pt = f[k + 3]; } else { ps = f[k]; px = f[k + 1]; py = f[k + 2]; pt = f[k + 3]; } P.push([ps, px, py, pt < 0 ? null : pt * 100]); }
      const tag = (x.pl[pl] || [])[1]; return { i, pl, n: (x.pl[pl] || [])[0], tag, t: tIdx(M, tag), c1, c2, sp, mx: mx * 100, wiped: !!wiped, P, F: F || [], a: P[0][0], b: P[P.length - 1][0] }; });
    LVC.set(x, L); return L;
  }
  const lifeAt = (l, s) => { const P = l.P; if (s < l.a || s > l.b) return null; let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] <= s) lo = m; else hi = m; }
    const A = P[lo], B = P[hi], f = B[0] > A[0] ? (s - A[0]) / (B[0] - A[0]) : 0; return [A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, A[3]]; };
  const imgZone = (ix, iy) => 1 + LINES.filter((Ln) => iy > Ln.y + Ln.k * (ix - Ln.x)).length;
  // Gebäude-Besitz als Abschnitte [von, bis, tag] (Sekunden)
  function owners(M) {
    const end = (M.x && M.x.end) || Math.max(60, ...(M.tl || []).map((r) => r[0] * 60), ...M.ev.map((e) => e[1] * 60)) + 60;
    const secE = (e) => { if (M.x && M.x.c0) { const a = /^(\d+):(\d+):(\d+)/.exec(M.x.c0), b = /^(\d+):(\d+):?(\d+)?/.exec(String(e[0])); if (a && b) { let d = (+b[1] * 3600 + +b[2] * 60 + +(b[3] || 0)) - (+a[1] * 3600 + +a[2] * 60 + +a[3]); if (d < -43200) d += 86400; return d; } } return e[1] * 60; };
    const O = {}; M.ev.filter((e) => e[7] && isCap(e[2]) && e[3]).forEach((e) => { const s = secE(e); const L = (O[e[7]] = O[e[7]] || []); if (L.length && L[L.length - 1][2] === e[3]) return; if (L.length) L[L.length - 1][1] = s; L.push([s, end, e[3]]); });
    return { O, end };
  }
  const ownerAt = (M, bid, s) => { const L = owners(M).O[bid] || []; let o = ''; L.forEach((g) => { if (g[0] <= s) o = g[2]; }); return o; };

  // ---------- Mitte: Kampf wählen + Werte berechnen ----------
  function midAgg(M) {
    const x = M.x, F = x.mid.fights || []; const list = wFi >= 0 && F[wFi] ? [F[wFi]] : F;
    const teams = M.al.map((a, ti) => {
      const T_ = list.map((f) => f.teams[ti]).filter(Boolean); const w = (k, wk) => { const s = T_.reduce((q, t) => q + (t[wk] || 0), 0); return s ? Math.round(T_.reduce((q, t) => q + t[k] * (t[wk] || 0), 0) / s) : 0; };
      const ao = list.flatMap((f) => f.aoe.filter((r) => (x.pl[r[0]] || [])[1] === a.tag)); let num = 0, den = 0, casts = 0;
      ao.forEach(([, c1, c, tg]) => { const ref = aoeRef(c1); if (ref === 1) return; num += Math.min(1, (tg / c) / ref) * c; den += c; casts += c; });
      const aoe = den ? Math.round((num / den) * 100) : 0;
      const o = { tag: a.tag, eng: w('eng', 'marches'), afk: w('afk', 'nearSec'), rage: w('rage', 'atkL'), aoe, casts, kl: T_.reduce((q, t) => q + t.kl, 0), atkL: T_.reduce((q, t) => q + t.atkL, 0), sw: T_.reduce((q, t) => q + t.sw, 0),
        afkSec: T_.reduce((q, t) => q + t.afkSec, 0), nearSec: T_.reduce((q, t) => q + t.nearSec, 0), spread: T_.length === 1 ? T_[0].spread : Math.round(T_.reduce((q, t) => q + t.spread, 0) / Math.max(1, T_.length)), t0: T_[0] ? T_[0].t0 : null, t1: T_.length ? T_[T_.length - 1].t1 : null, cut: T_[0] ? T_[0].cut : 0, n: Math.max(0, ...T_.map((t) => t.n)) };
      try { const AE = arkEng(M); if (AE) { const SP = AE.map((q) => q.sp); const idx = [...new Set(list.map((f) => { let bi = 0; SP.forEach((sp, k) => { if (Math.abs(sp - f.a) < Math.abs(SP[bi] - f.a)) bi = k; }); return bi; }))];
        const vals = idx.map((k) => teamArkSc(AE, a.tag, k)).filter((v) => v != null); if (vals.length) { o.eng = Math.round(vals.reduce((p, q) => p + q, 0) / vals.length); o.engArk = true; } } } catch (e) { /* egal */ }
      o.all = Math.round((o.eng + o.afk + o.rage + o.aoe) / 4); return o;
    });
    const P = {}; list.forEach((f) => f.rows.forEach((r) => { const p = (P[r[0]] = P[r[0]] || { pl: r[0], arr: null, d: [], afkN: 0, near: 0, lives: 0, kills: 0, sw: 0, hits: 0, min: 0 });
      if (r[1] != null && (p.arr == null || r[1] < p.arr)) p.arr = r[1]; if (r[2] != null) p.d.push(r[2]); p.afkN += (r[3] / 100) * (r[9] || 0); p.near += r[9] || 0; p.lives += r[4]; p.kills += r[5]; p.sw += r[6]; p.hits += r[7]; p.min += r[8]; }));
    const aoP = {}; list.forEach((f) => f.aoe.forEach(([pl, c1, c, tg]) => { const ref = aoeRef(c1); if (ref === 1) return; const o = (aoP[pl] = aoP[pl] || [0, 0]); o[0] += Math.min(1, (tg / c) / ref) * c; o[1] += c; }));
    const rows = Object.values(P).map((p) => { const d = p.d.length ? Math.round(p.d.reduce((a, b) => a + b, 0) / p.d.length) : null; const afk = p.near ? Math.round((p.afkN / p.near) * 100) : 0; const ao = aoP[p.pl] ? Math.round((aoP[p.pl][0] / aoP[p.pl][1]) * 100) : null;
      const sE = d == null ? 50 : Math.max(0, Math.round(100 - Math.abs(d) / 3)), sR = Math.max(0, 100 - p.kills * 25), sA = ao == null ? 50 : ao;
      return { pl: p.pl, n: x.pl[p.pl][0], tag: x.pl[p.pl][1], v: [null, p.arr, d, afk, p.lives, p.kills, p.sw, ao, p.hits, Math.round((sE + (100 - afk) + sR + sA) / 4), p.min] }; });
    return { list, teams, rows };
  }
  function secMidHits(M, W) {
    const x = M.x, D = x.mid, pm = D.perMin, mx = Math.max(1, ...pm), CW = 900, CH = 120, bw = (CW - 30) / Math.max(1, pm.length);
    const inF = (m) => (D.fights || []).findIndex((f) => m * 60 >= f.a && m * 60 < f.b);
    const svg = `<svg viewBox="0 0 ${CW} ${CH + 18}" class="w-full h-auto">${pm.map((v, m) => { const h = (v / mx) * (CH - 10), fi = inF(m), on = fi >= 0 && (wFi < 0 || wFi === fi);
      return `<rect x="${(25 + m * bw).toFixed(1)}" y="${(CH - h).toFixed(1)}" width="${Math.max(1, bw - 1.5).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${on ? '#f5c542' : fi >= 0 ? '#a16207' : '#475569'}"><title>${minClk(M, m)} · ${v}</title></rect>${m % 5 === 0 ? `<text x="${(25 + m * bw + bw / 2).toFixed(1)}" y="${CH + 13}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m)}</text>` : ''}`; }).join('')}</svg>`;
    return panel('', `<div class="text-[11px] text-slate-400">${W.hitsMin}</div>${svg}`);
  }
  function fightChips(M, W) {
    const F = (M.x.mid.fights || []); const c = (i, l) => `<button type="button" data-aoo-wfi="${i}" aria-pressed="${wFi === i}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    return `<div class="flex flex-wrap gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700 w-max max-w-full">${c(-1, W.all)}${F.map((f, i) => c(i, `🏺 ${W.ark} ${i + 1} · ${clk(M, f.a)}–${clk(M, f.b)}`)).join('')}</div>`;
  }
  function secMidCards(M, W) {
    const A = midAgg(M);
    const card = (T_, i) => { const c = ALC[i];
      const row = (l, v, d) => `<div class="space-y-0.5"><div class="flex justify-between text-[11px]"><span class="text-slate-300">${l}</span><b class="tabular-nums" style="color:${scCol(v)}">${v}</b></div>${bar(v, scCol(v))}<div class="text-[10px] text-slate-500">${d}</div></div>`;
      return `<div class="rounded-2xl panel p-3 border-2 space-y-2" style="border-color:${c}88"><div class="flex items-baseline justify-between"><b class="font-display text-lg" style="color:${c}">${esc(T_.tag)}</b><span class="text-[11px] text-slate-400">${T_.n} ${W.players}</span></div>
        <div class="flex items-center gap-3"><div class="font-display text-4xl tabular-nums" style="color:${scCol(T_.all)}">${T_.all}</div><div class="text-[11px] text-slate-400">${W.overall}</div></div>
        ${row('⏱️ ' + W.eng, T_.eng, T_.engArk ? (lang() === 'de' ? 'Pünktlich zum Ark-Spawn bzw. Midcall (siehe Ark-Engagement unten)' : 'On time for the ark spawn or mid call (see Ark engagement below)') : W.engD(Math.round(T_.spread), T_.t0 != null ? clk(M, T_.t0) : '–', T_.t1 != null ? clk(M, T_.t1) : '–', T_.cut))}
        ${row('💤 ' + W.afk, T_.afk, W.afkD(100 - T_.afk, `${Math.round(T_.afkSec / 60)} / ${Math.round(T_.nearSec / 60)} ${W.min}`))}
        ${row('🔥 ' + W.rage, T_.rage, W.rageD(T_.kl, T_.atkL, T_.sw))}
        ${row('💥 ' + W.aoe, T_.aoe, W.aoeD(T_.aoe, T_.casts))}</div>`; };
    return `<div class="grid gap-3 sm:grid-cols-2">${A.teams.map(card).join('')}</div>`;
  }
  function secMidTroops(M, W) {
    const D = M.x.mid, tr = D.tr, tmx = Math.max(1, ...tr.map((r) => Math.max(r[1], r[2]))), TW = 900, TH = 190, n = Math.max(1, tr.length - 1);
    const tx = (m) => 40 + (m / n) * (TW - 50), ty = (v) => TH - 8 - (v / tmx) * (TH - 20);
    const sh = (D.fights || []).map((f, i) => `<rect x="${tx(f.a / 60).toFixed(1)}" y="4" width="${Math.max(2, tx(f.b / 60) - tx(f.a / 60)).toFixed(1)}" height="${TH - 12}" fill="#f5c542" fill-opacity="${wFi < 0 || wFi === i ? .15 : .05}"/>`).join('');
    const arkL = arkSpawns(M).map((sp, i) => `<line x1="${tx(sp / 60).toFixed(1)}" x2="${tx(sp / 60).toFixed(1)}" y1="4" y2="${TH - 8}" stroke="#facc15" stroke-width="2.5"/><text x="${(tx(sp / 60) + 4).toFixed(1)}" y="16" font-size="12" font-weight="700" fill="#facc15">🏺 Ark ${i + 1} · ${clk(M, sp)}</text>`).join('');
    return panel('🪖 ' + W.midTr, `<svg viewBox="0 0 ${TW} ${TH + 16}" class="w-full h-auto">${sh}${arkL}
      ${[0, .5, 1].map((f) => `<text x="34" y="${(ty(tmx * f) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#64748b">${short(tmx * f)}</text>`).join('')}
      ${[1, 2].map((k) => `<polyline points="${tr.map((r) => tx(r[0]).toFixed(1) + ',' + ty(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[k - 1]}" stroke-width="2.5"/>`).join('')}
      ${tr.filter((r) => r[0] % 5 === 0).map((r) => `<text x="${tx(r[0]).toFixed(1)}" y="${TH + 11}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, r[0])}</text>`).join('')}</svg>`);
  }
  function secMidBox(M, W) {
    const pts = boxPoly(); return panel('🏺 ' + W.boxT, `<div class="max-w-md mx-auto">${wMapSvg(`<polygon points="${pts}" fill="#f5c542" fill-opacity=".18" stroke="#f5c542" stroke-width="6"/>`, '420 260 760 560')}</div>`);
  }
  function secMidPlayers(M, W) {
    const A = midAgg(M);
    const cols = [[1, W.cArr], [2, W.cDiff], [3, W.cAfk], [4, W.cLives], [5, W.cKills], [6, W.cSw], [7, W.cAoe], [8, W.cHits], [10, W.cMin], [9, W.cScore]];
    let R = A.rows.filter((o) => !mAl || o.tag === mAl);
    const asc = wMs === 1 || wMs === 3 || wMs === 5 || wMs === 2; R.sort((a, b) => { const va = a.v[wMs], vb = b.v[wMs]; if (va == null) return 1; if (vb == null) return -1; return asc ? (wMs === 2 ? Math.abs(va) - Math.abs(vb) : va - vb) : vb - va; });
    const cell = (o, k) => { const v = o.v[k]; if (v == null) return '–'; if (k === 1) return clk(M, v); if (k === 2) return (v > 0 ? '+' : '') + v + 's'; if (k === 3) return `<span style="color:${v > 30 ? '#f87171' : v > 15 ? '#facc15' : '#34d399'}">${v}%</span>`; if (k === 9 || k === 7) return `<b style="color:${scCol(v)}">${v}${k === 7 ? '%' : ''}</b>`; if (k === 5) return v ? `<span class="text-red-300">${v}</span>` : '0'; return fmt(v); };
    return `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}</div><div class="panel rounded-2xl p-2 overflow-x-auto"><div class="font-display text-lg text-gold-300 px-1 mb-1">👥 ${W.plTable}${wFi >= 0 ? ` · ${W.ark} ${wFi + 1}` : ''}</div><table class="text-xs w-full border-separate border-spacing-0"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500"><th class="aoo-sticky text-left px-2 py-1">${W.players}</th>${cols.map(([k, l]) => `<th class="px-1.5 py-1 text-right whitespace-nowrap"><button type="button" data-aoo-wms="${k}" class="${wMs === k ? 'text-gold-300' : ''}">${l}${wMs === k ? ' ▾' : ''}</button></th>`).join('')}</tr></thead>
      <tbody>${R.map((o) => `<tr class="border-t border-ink-800"><td class="aoo-sticky px-2 py-1.5 whitespace-nowrap" style="box-shadow:inset 3px 0 0 ${alCol(M, o.tag)}"><button type="button" data-aoo-wcardgo="${esc(o.n)}" class="hover:text-gold-300" translate="no">${esc(o.n)}</button></td>${cols.map(([k]) => `<td class="px-1.5 py-1.5 text-right tabular-nums text-slate-300">${cell(o, k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function mMidHtml(M, W) {
    const x = M.x; if (!x) return noX(W);
    if (!(x.mid.fights || []).length) return `${secMidBox(M, W)}${secBoxEdit(M)}<div class="panel rounded-2xl p-4 text-sm text-slate-300">${W.midNone}</div>`;
    if (wFi >= x.mid.fights.length) wFi = -1;
    return `${fightChips(M, W)}${secMidHits(M, W)}${secMidCards(M, W)}${secArkEng(M, W)}${secMidTroops(M, W)}${secMidPlayers(M, W)}${secMidBox(M, W)}${secBoxEdit(M)}
      <details class="panel rounded-2xl p-3 text-[11px] text-slate-400"><summary class="cursor-pointer text-sky-300">ℹ️ ${W.how}</summary><p class="mt-1">${W.howTxt}</p></details>`;
  }

  // ---------- 🏺 Ark & Anubis (Überblick) ----------
  function secArk(M, W) {
    const ev = M.ev.filter((e) => /rune|ark|flag/i.test(String(e[2])) && !/boss|anubis|soon|prepare|bald/i.test(String(e[2])));
    const rows = ev.map((e) => ({ t: String(e[0]).slice(0, 5), ic: evInfo(e[2])[0], tx: (evInfo(e[2])[1] || e[2]) + (mdGet(e, 'player_name') ? ' · ' + mdGet(e, 'player_name') : ''), tag: e[3] }));
    const x = M.x; (x && x.anubis || []).forEach((a) => rows.push({ t: clk(M, a[4]), ic: '🐍', tx: `${W.anubis} ${a[0] + 1}: ${W.anTaken(M.al[a[5]] ? M.al[a[5]].tag : '?', x.pl[a[8]] ? x.pl[a[8]][0] : '')} · ${W.anHits} ${a[6]}/${a[7]}`, tag: M.al[a[5]] && M.al[a[5]].tag }));
    (x && x.mid.fights || []).forEach((f, i) => rows.push({ t: clk(M, f.a), ic: '⚔️', tx: `${W.midF} ${W.ark} ${i + 1} (${clk(M, f.a)}–${clk(M, f.b)})`, tag: '' }));
    rows.sort((a, b) => String(a.t || '').localeCompare(String(b.t || '')));
    return panel('🏺 ' + W.arkT, rows.length ? `<div class="space-y-0.5">${rows.map((r) => `<div class="flex flex-wrap gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400 w-11">${esc(r.t)}</b><span>${r.ic}</span><span class="text-slate-200">${esc(r.tx)}</span>${r.tag ? `<b style="color:${alCol(M, r.tag)}">${esc(r.tag)}</b>` : ''}</div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${W.arkNone}</div>`);
  }

  // ---------- v3: Zusätze (Ergebnis, Anordnen/Einklappen, Midcall, Kasten, Start-Statistik, Gebäude-Karte) ----------
  const WX3 = () => lang() === 'de' ? {
    res: 'Ergebnis', occ: 'Besatzung', ark: 'Ark of Osiris', prov: 'Versorgung', tot: 'Gesamt', tp: 'Teleports', kills: 'Total Kills', sev: 'Schwer verwundet', resG: 'Gesammelt',
    arr: '✏️ Anordnen', arrDone: '✓ Fertig', reset: '↺ Standard', marks: 'Markierungen',
    mc: 'Midcall', mcSet: 'Midcall-Zeit (Uhrzeit, z. B. 21:30:05)', mcPick: 'Wähle oben einen Mittelkampf (Ark 1, Ark 2 …), um den Midcall einzutragen.', mcNone: 'Noch kein Midcall eingetragen.', mcList: 'Ankunft in der Mitte nach dem Midcall', mcLate: 'spät', mcOnly: 'Nur die Leitung kann den Midcall eintragen.',
    box: '📐 Mitte-Kasten anpassen', boxD: 'Gilt für dieses Kingdom ab dem nächsten Upload (vorhandene Matches bitte neu hochladen).', boxW: 'Breite (Wand zu Wand)', boxL: 'Länge (entlang der Wände)', boxS: 'Verschieben', boxReset: 'Standard',
    pairsAll: 'alle', pairsHint: 'Märsche antippen, um sie anzuzeigen.', names: '🏷️ Namen', tps: '📍 TPs', rngPl: '⏱️ nur seine Märsche', rngAll: '⏱️ ganzes Spiel', startMin: 'Start-Zeitraum',
    info: 'Info', at: 'um', sStat: 'Start-Statistik', disp: 'erster Marsch', afkS: 'AFK beim Start (kein Marsch in 30 s)', firstRally: 'Erste Rally', firstHit: 'Erster Kampf', ball: 'Ball', ballSet: '⚽ Ball setzen', ballHint: 'Lane wählen und dann auf die Karte tippen, wo der Ball war.', ballAll: 'alle am Ball nach', ballMed: 'Ø am Ball', lane: 'Lane', noData: '–', sec: 's',
    bCard: 'Gebäude', bRally: 'Rallys', bGarn: 'Garnison', bFill: 'Filling', bOwn: 'Besitz', bClose: '✖', bHint: 'Gebäude auf der Karte antippen für Rallys, Garnison und Filling.', top: 'Obere Hälfte (Iset)', bot: 'Untere Hälfte (Seth)',
    bars: 'Balken', lines: 'Linien', sum: 'Summe', delSt: 'Match aus den übernommenen Dateien löschen?'
  } : {
    res: 'Result', occ: 'Occupation', ark: 'Ark of Osiris', prov: 'Provisions', tot: 'Total', tp: 'Teleports', kills: 'Total kills', sev: 'Severely wounded', resG: 'Gathered',
    arr: '✏️ Arrange', arrDone: '✓ Done', reset: '↺ Default', marks: 'Markers',
    mc: 'Mid call', mcSet: 'Mid call time (clock, e.g. 21:30:05)', mcPick: 'Choose a mid fight above (Ark 1, Ark 2 …) to enter the mid call.', mcNone: 'No mid call entered yet.', mcList: 'Arrival in the middle after the mid call', mcLate: 'late', mcOnly: 'Only leadership can enter the mid call.',
    box: '📐 Adjust mid box', boxD: 'Applies to this kingdom from the next upload (please re-upload existing matches).', boxW: 'Width (wall to wall)', boxL: 'Length (along the walls)', boxS: 'Move', boxReset: 'Default',
    pairsAll: 'all', pairsHint: 'Tap marches to show them.', names: '🏷️ Names', tps: '📍 TPs', rngPl: '⏱️ only his marches', rngAll: '⏱️ whole game', startMin: 'Start period',
    info: 'Info', at: 'at', sStat: 'Start statistics', disp: 'first march', afkS: 'AFK at start (no march within 30 s)', firstRally: 'First rally', firstHit: 'First fight', ball: 'Ball', ballSet: '⚽ Set ball', ballHint: 'Choose a lane and tap the map where the ball was.', ballAll: 'all at the ball after', ballMed: 'Ø at the ball', lane: 'Lane', noData: '–', sec: 's',
    bCard: 'Building', bRally: 'Rallies', bGarn: 'Garrison', bFill: 'Filling', bOwn: 'Ownership', bClose: '✖', bHint: 'Tap a building on the map for rallies, garrison and filling.', top: 'Top half (Iset)', bot: 'Bottom half (Seth)',
    bars: 'Bars', lines: 'Lines', sum: 'Total', delSt: 'Delete match from the imported files?'
  };
  let wBld = '', wStartMin = 5, wNames = false, wTp = false, wRngPl = false, wSadLine = false, wBallEdit = false, wBallLane = 3, wInfo = null, wTlInfo = '', wArr = false;
  // ---- Ergebnis wie im Spiel ----
  function secResult(M) {
    const R = WX3(); if (!M.al.some((a) => a.sd)) return '';
    const rows = [['occ', R.occ], ['ark', R.ark], ['prov', R.prov], ['tp', R.tp], ['kills', R.kills], ['sev', R.sev], ['res', R.resG]];
    return panel('🏆 ' + R.res, `<div class="overflow-x-auto"><table class="text-xs w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500"><th></th>${M.al.map((a, i) => `<th class="px-2 text-right" style="color:${ALC[i]}">${esc(a.tag)}</th>`).join('')}</tr></thead><tbody>
      <tr class="border-t border-ink-800"><td class="px-2 py-1 font-bold text-white">${R.tot}</td>${M.al.map((a) => `<td class="px-2 text-right tabular-nums font-display text-lg text-white">${fmt((a.sd || {}).tot || a.score || 0)}</td>`).join('')}</tr>
      ${rows.map(([k, l]) => `<tr class="border-t border-ink-800"><td class="px-2 py-1 text-slate-300">${l}</td>${M.al.map((a) => `<td class="px-2 text-right tabular-nums text-slate-200">${a.sd && a.sd[k] != null ? (k === 'kills' || k === 'sev' || k === 'res' ? short(a.sd[k]) : fmt(a.sd[k])) : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
  }
  // ---- Einklappen + Anordnen für jede Seite (nach dem Zeichnen) ----
  const PREF = { ord: {}, col: {}, open: {} };
  try { const p = JSON.parse(LS.get('aoo_pref3', 'null')); if (p) Object.assign(PREF, p); } catch (e) { /* egal */ }
  let prefTimer = null;
  function savePref() {
    LS.set('aoo_pref3', JSON.stringify(PREF)); clearTimeout(prefTimer);
    prefTimer = setTimeout(async () => { const sb = db(), me = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null; if (!sb || !me) return;
      try { const r = await sb.from('aoo_prefs').select('data').eq('user_id', me).maybeSingle(); const d = Object.assign({}, (r.data && r.data.data) || {}, { pref: PREF }); await sb.from('aoo_prefs').upsert({ user_id: me, data: d }); } catch (e) { /* egal */ } }, 1500);
  }
  let prefLoaded = false;
  async function loadPref() { if (prefLoaded) return; prefLoaded = true; const sb = db(), me = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null; if (!sb || !me) return;
    try { const r = await sb.from('aoo_prefs').select('data').eq('user_id', me).maybeSingle(); const p = r.data && r.data.data && r.data.data.pref; if (p && typeof p === 'object') { Object.assign(PREF, p); LS.set('aoo_pref3', JSON.stringify(PREF)); render(); } } catch (e) { /* egal */ } }
  const ckeyOf = (el, i) => { const h = el.querySelector('.font-display'); const t = h ? h.textContent.replace(/[▾▸⏫⏬⬆⬇✏️↺✖]/g, '').replace(/[\d().,:·–+%]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) : ''; return t || ('#' + i); };
  function enhance() {
    if (!rootEl) return; loadPref(); const R = WX3();
    rootEl.querySelectorAll('[data-aoo-body]').forEach((body) => {
      const bk = body.dataset.aooBody; const kids = [...body.children].filter((c) => !c.hasAttribute('data-aoo-tool'));
      const keys = kids.map((c, i) => ckeyOf(c, i)); const ord = PREF.ord[bk] || [];
      const sorted = kids.map((c, i) => [c, keys[i], i]).sort((a, b) => { const ra = ord.indexOf(a[1]), rb = ord.indexOf(b[1]); return (ra < 0 ? 1000 + a[2] : ra) - (rb < 0 ? 1000 + b[2] : rb); });
      const bar = document.createElement('div'); bar.setAttribute('data-aoo-tool', ''); bar.className = 'flex justify-end gap-1 -mb-2';
      bar.innerHTML = `<button type="button" data-aoo-arr class="px-2 py-0.5 rounded-md border border-ink-600 text-[11px] text-slate-300 hover:text-gold-300">${wArr ? R.arrDone : R.arr}</button>${wArr ? `<button type="button" data-aoo-arrreset="${esc(bk)}" class="px-2 py-0.5 rounded-md border border-ink-600 text-[11px] text-slate-400 hover:text-gold-300">${R.reset}</button>` : ''}`;
      body.prepend(bar);
      sorted.forEach(([c, k]) => {
        body.appendChild(c);
        if (c.tagName === 'DETAILS') { const ok = bk + '|' + k; if (PREF.open[ok] != null) c.open = !!PREF.open[ok]; c.dataset.aooOk = ok; }
        const h = c.tagName === 'DETAILS' ? null : c.querySelector('.font-display');
        if (h && !k.startsWith('#')) {
          let hc = h; while (hc.parentElement && hc.parentElement !== c) hc = hc.parentElement; if (hc.parentElement === c) hc.setAttribute('data-aoo-hc', '');
          const ck = bk + '|' + k, col = !!PREF.col[ck];
          const b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-aoo-col', ck); b.className = 'ml-2 text-xs text-slate-400 hover:text-gold-300 align-middle'; b.textContent = col ? '▸' : '▾'; h.appendChild(b);
          if (col && hc.parentElement === c) c.classList.add('aoo-colp');
        }
        if (wArr) { const t = document.createElement('div'); t.setAttribute('data-aoo-hc', ''); t.className = 'flex items-center gap-1 mb-1 text-[11px]';
          t.innerHTML = `<b class="text-gold-200 flex-1 truncate">${esc(k)}</b>${[['-99', '⏫'], ['-1', '⬆️'], ['1', '⬇️'], ['99', '⏬']].map(([d, ic]) => `<button type="button" data-aoo-mv="${esc(bk)}§${esc(k)}§${d}" class="px-1.5 rounded border border-ink-600">${ic}</button>`).join('')}`;
          c.prepend(t); c.classList.add('ring-1', 'ring-gold-500/40', 'rounded-2xl'); }
      });
      body.dataset.aooKeys = JSON.stringify(sorted.map((s) => s[1]));
    });
    if (!document.getElementById('aooColCss')) { const s = document.createElement('style'); s.id = 'aooColCss'; s.textContent = '.aoo-colp > :not([data-aoo-hc]){display:none!important}'; document.head.appendChild(s); }
  }
  function moveSec(spec) {
    const [bk, k, d] = spec.split('§'); const body = rootEl.querySelector(`[data-aoo-body="${CSS.escape(bk)}"]`); if (!body) return;
    const keys = JSON.parse(body.dataset.aooKeys || '[]'); const i = keys.indexOf(k); if (i < 0) return; keys.splice(i, 1);
    const n = +d; const j = n <= -99 ? 0 : n >= 99 ? keys.length : Math.max(0, Math.min(keys.length, i + n)); keys.splice(j, 0, k);
    PREF.ord[bk] = keys; savePref(); render();
  }
  // ---- Mitte-Kasten je Kingdom ----
  const boxCur = () => (st && st.box) || BOXG;
  // ---- Midcall ----
  const clkToSec = (M, v) => { const a = /^(\d+):(\d+):(\d+)/.exec((M.x && M.x.c0) || ''), b = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(v || '').trim()); if (!a || !b) return null; let d = (+b[1] * 3600 + +b[2] * 60 + +(b[3] || 0)) - (+a[1] * 3600 + +a[2] * 60 + +a[3]); if (d < -43200) d += 86400; return d; };
  const secToClk = (M, s) => { const m = /^(\d+):(\d+):(\d+)/.exec((M.x && M.x.c0) || ''); if (!m) return ''; let t = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + Math.round(s); t = ((t % 86400) + 86400) % 86400; return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map((v) => String(v).padStart(2, '0')).join(':'); };
  function secMidCall(M, W) {
    const R = WX3(); if (wFi < 0) return panel('📣 ' + R.mc, `<div class="text-xs text-slate-400">${R.mcPick}</div>`);
    const F = M.x.mid.fights[wFi]; const mc = st && st.midCall && st.midCall[selM] && st.midCall[selM][wFi];
    const inp = isLead ? `<form data-aoo-wmcf class="flex flex-wrap items-center gap-2"><label class="text-xs text-slate-300">${R.mcSet}</label><input name="mc" value="${mc != null ? secToClk(M, mc) : ''}" placeholder="${secToClk(M, F.a)}" class="w-28 rounded-lg bg-ink-950 border border-ink-700 px-2 py-1 text-sm tabular-nums"><button class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">OK</button></form>` : `<div class="text-[11px] text-slate-500">${R.mcOnly}</div>`;
    if (mc == null) return panel('📣 ' + R.mc, `${inp}<div class="text-xs text-slate-400 mt-1">${R.mcNone}</div>`);
    const rows = F.rows.filter((r) => r[1] != null && (!mAl || (M.x.pl[r[0]] || [])[1] === mAl)).map((r) => [r[0], r[1] - mc]).sort((a, b) => a[1] - b[1]);
    return panel('📣 ' + R.mc + ' · ' + secToClk(M, mc), `${inp}<div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${R.mcList}</div>
      <div class="grid sm:grid-cols-2 gap-1 mt-1">${rows.map(([p, d]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" style="color:${alCol(M, (M.x.pl[p] || [])[1])}" translate="no">${esc((M.x.pl[p] || ['?'])[0])}</span><b class="tabular-nums ${d > 60 ? 'text-red-300' : d > 30 ? 'text-amber-300' : 'text-emerald-300'}">${d >= 0 ? '+' : ''}${Math.round(d)} ${R.sec}${d > 60 ? ' · ' + R.mcLate : ''}</b></div>`).join('')}</div>`);
  }
  function secBoxEdit(M) {
    if (!isLead) return ''; const R = WX3(), B = boxCur(); const w = B.s1 - B.s0, l = B.d1 - B.d0, cs = (B.s0 + B.s1) / 2, cd = (B.d0 + B.d1) / 2;
    const rng = (k, v, mn, mx) => `<label class="flex items-center gap-2 text-[11px] text-slate-300"><span class="w-40">${k[1]}</span><input type="range" min="${mn}" max="${mx}" value="${Math.round(v)}" data-aoo-wbox="${k[0]}" class="flex-1 accent-amber-400"><b class="w-10 tabular-nums text-right">${Math.round(v)}</b></label>`;
    return `<details class="panel rounded-2xl p-3 sm:p-4"><summary class="cursor-pointer font-display text-lg text-gold-300">${R.box}</summary><div class="text-[11px] text-slate-400 mt-1">${R.boxD}</div>
      <div class="mt-2 space-y-1">${rng(['w', R.boxW], w, 60, 400)}${rng(['l', R.boxL], l, 80, 500)}${rng(['cs', R.boxS + ' ↗'], cs, 2000, 2300)}${rng(['cd', R.boxS + ' ↔'], cd, -150, 150)}</div>
      <button type="button" data-aoo-wboxreset class="mt-2 px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${R.boxReset}</button></details>`;
  }
  // ---- Start-Statistik ----
  function startStats(M, L, s0, s1) {
    const R = WX3(), R4 = WX4(), x = M.x; const pl = {};
    L.forEach((l) => { const o = (pl[l.n] = pl[l.n] || { n: l.n, tag: l.tag, t: l.t, first: null, fl: null, zc: {} }); if (o.first == null || l.a < o.first) { o.first = l.a; o.fl = l; }
      const q = lifeAt(l, Math.min(l.b, s1)); if (q && l.a <= s1) { const p = g2i([q[0], q[1]]); const z = inBoxUI(q[0], q[1]) ? 0 : imgZone(p[0], p[1]); o.zc[z] = (o.zc[z] || 0) + 1; } });
    // Spieler ohne einen einzigen Marsch im ganzen Spiel trotzdem zeigen (AFK)
    x.pl.forEach((p) => { if (!pl[p[0]] && L.some((l) => l.tag === p[1])) pl[p[0]] = { n: p[0], tag: p[1], t: tIdx(M, p[1]), first: null, fl: null, zc: {} }; });
    const cityAt = (pi, t) => { const c = (x.cty || []).find((q) => q[0] === pi); if (!c) return null; let r = null; c[1].forEach((q) => { if (q[0] <= t) r = q; }); return r; };
    const joinR = (l) => { const e = l.P[l.P.length - 1]; return x.pl.some((p, pi) => pi !== l.pl && p[1] === l.tag && (() => { const c = cityAt(pi, l.b); return c && Math.hypot(c[1] - e[1], c[2] - e[2]) < 20; })()); };
    const P = Object.values(pl).map((o) => { o.rl = o.fl ? (roleOf(M, o.fl.pl, o.fl.c1) === 'r' ? 'lead' : (o.fl.b - o.fl.a < 300 && !o.fl.wiped && joinR(o.fl)) ? 'join' : '') : '';
      const z = Object.entries(o.zc).sort((a, b) => b[1] - a[1])[0]; o.z = z ? +z[0] : null; o.d = o.first != null ? Math.round(o.first - s0) : null; return o; });
    const teams = M.al.map((a, ti) => {
      const T_ = P.filter((o) => o.t === ti); const afk = T_.filter((o) => o.d == null || o.d > 30);
      const ral = L.filter((l) => l.t === ti && roleOf(M, l.pl, l.c1) === 'r').sort((p, q) => p.a - q.a)[0];
      let fh = null; L.filter((l) => l.t === ti).forEach((l) => { if (l.F[0] && (!fh || l.F[0][0] < fh[0])) fh = [l.F[0][0], l.n]; });
      const lanes = {}; T_.forEach((o) => { if (o.z == null) return; (lanes[o.z] = lanes[o.z] || []).push(o); });
      return { a, ti, T_, afk, ral, fh, lanes, dmed: (() => { const d = T_.map((o) => o.d).filter((v) => v != null).sort((p, q) => p - q); return d.length ? d[Math.floor(d.length / 2)] : null; })() };
    }).filter((T_) => T_.T_.length);
    const rl = (o) => (o.rl ? ` 🚩${o.rl === 'lead' ? R4.rallyL : R4.joined}` : '');
    return panel('📊 ' + R.sStat, `<div class="grid ${teams.length > 1 ? 'lg:grid-cols-2' : ''} gap-3">${teams.map((T_) => `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${ALC[T_.ti]}"><b style="color:${ALC[T_.ti]}">${esc(T_.a.tag)}</b>
      <div class="grid grid-cols-2 gap-1 mt-1 text-[11px]"><div><span class="text-slate-400">Ø ${R.disp}</span><div class="text-white tabular-nums">${T_.dmed != null ? '+' + T_.dmed + ' ' + R.sec : '–'}</div></div>
        <div><span class="text-slate-400">${R.firstRally}</span><div class="text-white tabular-nums" translate="no">${T_.ral ? '+' + Math.round(T_.ral.a - s0) + ' ' + R.sec + ' · ' + esc(T_.ral.n) : '–'}</div></div>
        <div class="col-span-2"><span class="text-slate-400">${R.firstHit}</span><div class="text-white tabular-nums" translate="no">${T_.fh ? '+' + Math.round(T_.fh[0] - s0) + ' ' + R.sec + ' · ' + esc(T_.fh[1]) : '–'}</div></div></div>
      ${T_.afk.length ? `<div class="mt-1 text-[11px] text-red-300">⚠️ ${R.afkS}: <span translate="no">${T_.afk.map((o) => esc(o.n) + (o.d != null ? ` (+${o.d}${R.sec}${rl(o)})` : ' (–)')).join(', ')}</span></div>` : ''}
      <div class="mt-1 space-y-1">${[5, 4, 0, 3, 2, 1].filter((z) => T_.lanes[z]).map((z) => { const L_ = T_.lanes[z].slice().sort((p, q) => (p.d || 0) - (q.d || 0));
        return `<div class="rounded bg-ink-900/60 px-2 py-1 text-[11px]"><b class="text-gold-200">${zn(z)} (${L_.length})</b>
          <div class="text-slate-300" translate="no">${L_.map((o) => `${esc(o.n)} <span class="text-slate-500">+${o.d}${R.sec}${rl(o)}</span>`).join(' · ')}</div></div>`; }).join('')}</div></div>`).join('')}</div>`);
  }
  const inBoxUI = (x, y) => { const B = boxCur(); const s = x + y, d = x - y; return s >= B.s0 && s <= B.s1 && d >= B.d0 && d <= B.d1; };
  // ---- Gebäude-Karte (Karte & Ereignisse) ----
  const bAt = (gx, gy) => { if (typeof gx !== 'number') return null; const p = g2i([gx, gy]); let b = null, d = 1e9; BLD.forEach((q) => { const e = Math.hypot(q.x - p[0], q.y - p[1]); if (e < d) { d = e; b = q; } }); return d < 70 ? b : null; };
  const halfOf = (b) => { const [x1, y1] = ANUBIS.A1, [x2, y2] = ANUBIS.A2; return (x2 - x1) * (b.y - y1) - (y2 - y1) * (b.x - x1) < 0 ? 0 : 1; };
  function bldCard(M, t) {
    const R = WX3(); if (!wBld) return `<div class="text-[11px] text-slate-500">🏛️ ${R.bHint}</div>`;
    const b = bById(wBld); if (!b) return ''; const inR = (m) => m >= mT[0] && m <= mT[1] + 1;
    const secM = (tm) => { const s = M.x ? clkToSec(M, String(tm).slice(0, 8)) : null; return s != null ? s / 60 : null; };
    const reps = (M.rep || []).filter((r) => { const bb = bAt(r[25], r[26]); return bb && bb.id === b.id; }).filter((r) => { const m = secM(r[0]); return m == null || inR(m); });
    const ral = reps.filter((r) => (r[18] || 0) > 450000); const garn = {}; reps.forEach((r) => { const g = String(r[1] || '').split(' / ')[0].trim(); if (g && String(r[1]).includes(' / ')) garn[g + '|' + r[2]] = (garn[g + '|' + r[2]] || 0) + 1; });
    const fills = (M.bev || []).filter((r) => r[2] === b.id && /18|join/i.test(String(r[3]))).filter((r) => { const m = secM(r[0]); return m == null || inR(m); });
    const own = (owners(M).O[b.id] || []).filter((g) => g[1] / 60 >= mT[0] && g[0] / 60 <= mT[1] + 1);
    const fs = M.al.map((a) => fills.filter((r) => r[6] === a.tag).reduce((p, r) => p + (r[8] || 0), 0));
    const line = (a, b_, c, col) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${a}</span><span class="truncate" ${col ? `style="color:${col}"` : ''} translate="no">${b_}</span><span class="tabular-nums">${c}</span></div>`;
    return panel(`🏛️ ${esc(bName(b, t))} <button type="button" data-aoo-mbld="" class="ml-2 text-xs text-slate-400 hover:text-red-300">${R.bClose}</button>`, `<div class="grid lg:grid-cols-2 gap-3">
      <div><div class="text-[10px] uppercase tracking-wider text-slate-500">⚔️ ${R.bRally} (${ral.length})</div>${ral.map((r) => line(esc(String(r[0]).slice(0, 5)), `${esc(r[3])} <span class="text-slate-400">${esc([r[5], r[7]].filter(Boolean).join(' + '))}</span>`, short(r[18]), alCol(M, r[4]))).join('') || `<div class="text-xs text-slate-500">–</div>`}
        <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">🛡️ ${R.bGarn}</div>${Object.entries(garn).map(([k, n]) => { const [g, tag] = k.split('|'); return line('', esc(g), n + '×', alCol(M, tag)); }).join('') || `<div class="text-xs text-slate-500">–</div>`}</div>
      <div><div class="text-[10px] uppercase tracking-wider text-slate-500">🧱 ${R.bFill} (${fills.length}) · ${M.al.map((a, i) => `<span style="color:${ALC[i]}">${esc(a.tag)} ${short(fs[i])}</span>`).join(' · ')}</div>${fills.map((r) => line(esc(String(r[0]).slice(0, 5)), `${esc(r[5])} <span class="text-slate-400">${esc(r[7] || '')}</span>`, short(r[8]), alCol(M, r[6]))).join('') || `<div class="text-xs text-slate-500">–</div>`}
        <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">🏳️ ${R.bOwn}</div>${own.map((g) => line('', `<b style="color:${alCol(M, g[2])}">${esc(g[2])}</b>`, `${clk(M, g[0])}–${clk(M, g[1])} · ${Math.round((g[1] - g[0]) / 60)} ${WX().min}`)).join('') || `<div class="text-xs text-slate-500">–</div>`}</div></div>`);
  }

  // ---------- v4: Ark-Spawn & Engagement, Ark-Träger, Punkte-Aufteilung, Gebäudeverlust, AFK, TPs, Bälle ----------
  const WX4 = () => lang() === 'de' ? {
    arkE: 'Ark-Engagement', arkAll: 'Gesamt', arkSp: 'Ark-Spawn', arkWin: 'Märsche sollen so viele Minuten vor dem Ark-Spawn in der Mitte sein', arkCall: 'Eigener Midcall für diese Ark (Uhrzeit)', arkCallD: 'leer = Regel oben', dl: 'Soll-Zeit',
    ok: 'pünktlich', late: 'zu spät', no: 'nicht da', score: 'Score', onTime: 'pünktlich', tot: 'Gesamt über alle Arks', arkN: 'Ark', none: 'Keine Ark-Spawns im Replay (Ordner neu hochladen).', only: 'Nur die Leitung kann die Zeiten einstellen.',
    carry: 'Ark-Träger', carryT: 'getragen', pts: 'Punkte', deliv: 'abgeliefert', drop: 'nicht abgeliefert', parts: 'Punkte-Aufteilung', occ: 'Besatzung', ark: 'Ark', prov: 'Versorgung', partsNone: 'Keine Aufteilung vorhanden (Ordner neu hochladen).',
    loss: 'Punkte durch Gebäudeverlust', lossD: 'Geschätzt aus dem Besatzungs-Verlauf: so viele Punkte hätte das Team mehr, wenn es das Gebäude nicht verloren hätte.', rate: 'Punkte/Min. je Gebäude', bonus: 'Eroberungs-Bonus', wait: 'Wartezeit nach Eroberung', missed: 'verpasst', lostTo: 'verloren an', back: 'zurück', never: 'nicht zurückgeholt', est: '≈ geschätzt',
    afk: '💤 AFK', afkS: 'ab Sekunden', afkG: 'mit Garnison', afkL: 'Stillstand ohne Kampf', afkNone: 'Kein Stillstand in diesem Zeitraum.', where: 'wo', dur: 'Dauer',
    showAll: '👥 alle zeigen', tpE: 'Entry-TP (Start-Aufstellung)', tpO: 'Obelisk-TPs', tpNone: 'Keine TP-Daten (Ordner neu hochladen).', toMid: 'Richtung Mitte', plan: 'Plan', notPlan: 'nicht im Plan', missP: 'fehlt laut Plan', early: 'zu früh', other: 'andere Stelle',
    balls: 'Bälle', ballNew: '🟣 Ball setzen', ballDone: '✓ Fertig', ballHint: 'Auf die Karte tippen, wohin die Märsche laufen sollen (Team oben wählen). Mehrere Bälle möglich.', arrived: 'angekommen', notArr: 'nicht angekommen', first: 'erster', last: 'letzter', ballNone: 'Noch keine Bälle gesetzt.',
    rallyL: 'Rally', joined: 'in Rally', miss: 'Im Replay fehlen Stücke', missD: 'In diesem Zeitraum fehlen Märsche und Kämpfe. Im Replay dorthin springen, warten bis es geladen ist, und den Ordner neu hochladen.', dup: (a, d) => `Das Match ${a} vom ${d} gibt es schon. Altes ersetzen (löschen)?`,
    clear: '✖', pickPl: 'Spieler wählen …'
  } : {
    arkE: 'Ark engagement', arkAll: 'Total', arkSp: 'Ark spawn', arkWin: 'Marches should be in the middle this many minutes before the ark spawns', arkCall: 'Own mid call for this ark (clock)', arkCallD: 'empty = rule above', dl: 'Target time',
    ok: 'on time', late: 'late', no: 'missing', score: 'Score', onTime: 'on time', tot: 'Total over all arks', arkN: 'Ark', none: 'No ark spawns in the replay (re-upload the folder).', only: 'Only leadership can set the times.',
    carry: 'Ark carrier', carryT: 'carried', pts: 'points', deliv: 'delivered', drop: 'not delivered', parts: 'Score breakdown', occ: 'Occupation', ark: 'Ark', prov: 'Provisions', partsNone: 'No breakdown available (re-upload the folder).',
    loss: 'Points lost by losing buildings', lossD: 'Estimated from the occupation curve: the team would have this many more points if it had not lost the building.', rate: 'Points/min per building', bonus: 'Capture bonus', wait: 'Wait after capture', missed: 'missed', lostTo: 'lost to', back: 'back', never: 'not retaken', est: '≈ estimated',
    afk: '💤 AFK', afkS: 'from seconds', afkG: 'incl. garrison', afkL: 'Standing still without fighting', afkNone: 'No standing still in this period.', where: 'where', dur: 'duration',
    showAll: '👥 show all', tpE: 'Entry TP (start formation)', tpO: 'Obelisk TPs', tpNone: 'No TP data (re-upload the folder).', toMid: 'towards the middle', plan: 'Plan', notPlan: 'not in plan', missP: 'missing per plan', early: 'too early', other: 'other spot',
    balls: 'Balls', ballNew: '🟣 Set ball', ballDone: '✓ Done', ballHint: 'Tap the map where the marches should go (choose the team above). Several balls possible.', arrived: 'arrived', notArr: 'not arrived', first: 'first', last: 'last', ballNone: 'No balls set yet.',
    rallyL: 'Rally', joined: 'in rally', miss: 'Parts of the replay are missing', missD: 'Marches and fights are missing in this period. Jump there in the replay, wait until it has loaded and upload the folder again.', dup: (a, d) => `The match ${a} from ${d} already exists. Replace (delete) the old one?`,
    clear: '✖', pickPl: 'Choose player …'
  };
  let wArkI = -1, wArkL = false, wAfk = false, wAfkS = 20, wAfkG = false;
  const evSec = (M, e) => { if (e[9] != null && e[9] !== '') return +e[9]; const s = M.x ? clkToSec(M, String(e[0]).slice(0, 8)) : null; return s != null ? s : (e[1] || 0) * 60; };
  const mdGet = (e, k) => { const m = new RegExp('(?:^|; )' + k + '=([^;]*)').exec(String(e[8] || '')); return m ? m[1] : ''; };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const plSorted = (M) => { const x = M.x; const L = x ? x.pl.map((p) => [p[0], p[1]]) : mPlayers(M).map((p) => [p.n, p.tag]); return L.filter((p) => p[0]); };
  // Spieler-Auswahl nach Team getrennt (+ ✖ zum Leeren)
  function plSelect(attr, M, val, ph, clr) {
    const P = plSorted(M); const R4 = WX4();
    const grp = M.al.filter((a) => !mAl || a.tag === mAl).map((a) => `<optgroup label="${esc(a.tag)}">${P.filter((p) => p[1] === a.tag).sort((p, q) => String(p[0]).localeCompare(String(q[0]))).map((p) => `<option value="${esc(p[0])}" ${p[0] === val ? 'selected' : ''}>${esc(p[0])}</option>`).join('')}</optgroup>`).join('');
    return `<span class="inline-flex items-center gap-1"><select ${attr} class="max-w-[16rem] rounded-lg bg-ink-950 border border-ink-700 px-2 py-1.5 text-sm" translate="no"><option value="">${esc(ph || R4.pickPl)}</option>${grp}</select>${val && clr ? `<button type="button" ${clr} class="px-2 py-1 rounded-md border border-ink-600 text-xs text-slate-300 hover:text-red-300">${R4.clear}</button>` : ''}</span>`;
  }
  // ---- Ark-Spawns, Träger, Punkte ----
  const arkSpawns = (M) => M.ev.filter((e) => /ark appeared|flags appeared|flag_refresh\d*$/i.test(String(e[2])) && !/soon|prepare|bald/i.test(String(e[2]))).map((e) => evSec(M, e)).sort((a, b) => a - b);
  const partAt = (M, tag, m, k) => { const R = (M.tlp || {})[tag] || []; let v = 0; for (const r of R) { if (r[0] <= m) v = r[k]; else break; } return v; };
  function arkCarry(M) {
    const E = M.ev.filter((e) => /(ark|rune).*(picked|aufgenommen|delivered|abgegeben|abgeliefert)/i.test(String(e[2]))).map((e) => ({ s: evSec(M, e), up: /picked|aufgenommen/i.test(e[2]), tag: e[3], n: mdGet(e, 'player_name') })).sort((a, b) => a.s - b.s);
    const R = []; E.forEach((e) => { if (e.up) R.push({ a: e.s, n: e.n, tag: e.tag, b: null }); else { const r = [...R].reverse().find((q) => q.b == null && (!e.n || q.n === e.n)); if (r) r.b = e.s; } });
    const SP = arkSpawns(M);
    R.forEach((r, i) => { r.i = i; r.ark = Math.max(0, SP.filter((s) => s <= r.a + 1).length - 1); r.pts = r.b != null && M.tlp ? partAt(M, r.tag, Math.floor(r.b / 60) + 1, 2) - partAt(M, r.tag, Math.floor(r.a / 60) - 1, 2) : null; });
    return R;
  }
  function carryLayer(M, R) {
    if (!M.x) return ''; const L = lives(M); let h = '';
    arkCarry(M).forEach((c) => { const b = c.b != null ? c.b : c.a + 600; if (R && (b < R[0] || c.a > R[1])) return;
      L.filter((l) => l.n === c.n && l.b >= c.a && l.a <= b).forEach((l) => { h += lifeLine(M, l, [c.a, b], true, false, '#facc15'); });
      [[c.a, '🏺'], [c.b, '🏁']].forEach(([s, ic]) => { if (s == null) return; const l = L.find((q) => q.n === c.n && q.a <= s + 2 && q.b >= s - 2); const q = l && lifeAt(l, Math.max(l.a, Math.min(l.b, s))); if (!q) return; const p = g2i([q[0], q[1]]);
        h += `<text x="${p[0].toFixed(1)}" y="${(p[1] + 12).toFixed(1)}" text-anchor="middle" font-size="36">${ic}<title>${esc(c.n)} · ${clk(M, s)}</title></text><text x="${(p[0] + 18).toFixed(1)}" y="${(p[1] - 14).toFixed(1)}" font-size="20" font-weight="800" fill="#facc15" stroke="#000" stroke-width="5" paint-order="stroke">${esc(c.n)}</text>`; }); });
    return h;
  }
  function secCarry(M) {
    const R4 = WX4(), C = arkCarry(M); if (!C.length) return '';
    return panel('🏺 ' + R4.carry, `<div class="space-y-1">${C.map((c) => `<div class="grid grid-cols-[3.4rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="text-gold-200">${R4.arkN} ${c.ark + 1}</b><span translate="no"><b style="color:${alCol(M, c.tag)}">${esc(c.n || '?')}</b> <span class="text-slate-400">${esc(c.tag || '')} · ${clk(M, c.a)} → ${c.b != null ? clk(M, c.b) : '–'}</span></span><span class="tabular-nums ${c.b != null ? 'text-emerald-300' : 'text-red-300'}">${c.b != null ? `${R4.deliv} · ${mmss(c.b - c.a)} ${R4.carryT}${c.pts ? ' · +' + fmt(c.pts) + ' ' + R4.pts : ''}` : R4.drop}</span></div>`).join('')}</div>`);
  }
  // ---- Ark-Engagement (Spawn bzw. Midcall je Ark) ----
  const arkWinM = () => (st && st.arkWin != null ? +st.arkWin : 1);
  function arkEng(M) {
    if (!M.x) return null; const SP = arkSpawns(M); if (!SP.length) return null;
    const key = selM + '|' + arkWinM() + '|' + JSON.stringify((st && st.arkCall && st.arkCall[selM]) || {}) + '|' + JSON.stringify(boxCur());
    if (M._ae && M._ae.k === key) return M._ae.v;
    const L = lives(M), calls = (st && st.arkCall && st.arkCall[selM]) || {}, byPl = {}; L.forEach((l) => { (byPl[l.pl] = byPl[l.pl] || []).push(l); });
    const A = SP.map((sp, i) => { const dl = calls[i] != null ? +calls[i] : sp - arkWinM() * 60, w0 = Math.min(dl, sp) - 900, w1 = sp + 300;
      const rows = M.x.pl.map((p, pi) => { let arr = null;
        (byPl[pi] || []).forEach((l) => { if (l.b < w0 || l.a > w1) return; for (let t = Math.max(w0, l.a); t <= Math.min(w1, l.b); t += 4) { if (arr != null && t >= arr) break; const q = lifeAt(l, t); if (q && inBoxUI(q[0], q[1])) { arr = t; break; } } });
        const d = arr == null ? null : Math.round(arr - dl), stt = arr == null ? 'no' : d <= 0 ? 'ok' : 'late';
        return { pi, n: p[0], tag: p[1], arr, d, st: stt, sc: stt === 'ok' ? 100 : stt === 'late' ? Math.max(0, Math.round(100 - d / 1.8)) : 0 }; });
      return { i, sp, dl, call: calls[i] != null, rows }; });
    M._ae = { k: key, v: A }; return A;
  }
  const teamArkSc = (A, tag, idx) => { const R = (idx == null ? A : [A[idx]]).filter(Boolean).flatMap((a) => a.rows.filter((r) => r.tag === tag)); return R.length ? Math.round(R.reduce((p, r) => p + r.sc, 0) / R.length) : null; };
  function secArkEng(M, W) {
    const R4 = WX4(), A = arkEng(M); if (!A) return panel('🏺 ' + R4.arkE, `<div class="text-xs text-slate-400">${R4.none}</div>`);
    const chip = (i, l) => `<button type="button" data-aoo-warki="${i}" aria-pressed="${wArkI === i}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    const chips = `<div class="flex flex-wrap gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700 w-max max-w-full">${chip(-1, R4.arkAll)}${A.map((a, i) => chip(i, `🏺 ${R4.arkN} ${i + 1} · ${clk(M, a.sp)}`)).join('')}</div>`;
    const set = isLead ? `<div class="flex flex-wrap items-center gap-2 text-[11px] text-slate-300 mt-2"><span>${R4.arkWin}</span><input type="number" min="0" max="15" step="0.5" value="${arkWinM()}" data-aoo-warkwin class="w-16 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm tabular-nums"></div>
      ${wArkI >= 0 && A[wArkI] ? `<form data-aoo-warkcf class="flex flex-wrap items-center gap-2 text-[11px] text-slate-300 mt-1"><span>${R4.arkCall}</span><input name="mc" value="${A[wArkI].call ? secToClk(M, A[wArkI].dl) : ''}" placeholder="${secToClk(M, A[wArkI].sp - arkWinM() * 60)}" class="w-24 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm tabular-nums"><button class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">OK</button><span class="text-slate-500">${R4.arkCallD}</span></form>` : ''}` : `<div class="text-[10px] text-slate-500 mt-1">${R4.only}</div>`;
    const teams = M.al.filter((a) => !mAl || a.tag === mAl);
    const stC = { ok: 'text-emerald-300', late: 'text-amber-300', no: 'text-red-300' };
    let body = '';
    if (wArkI >= 0 && A[wArkI]) { const a = A[wArkI];
      body = `<div class="text-[11px] text-slate-400 mt-2">${R4.arkSp} ${clk(M, a.sp)} · ${R4.dl} <b class="text-white">${clk(M, a.dl)}</b>${a.call ? ' (Midcall)' : ''}</div><div class="grid ${teams.length > 1 ? 'lg:grid-cols-2' : ''} gap-3 mt-1">${teams.map((t) => { const R = a.rows.filter((r) => r.tag === t.tag).sort((p, q) => (p.arr == null) - (q.arr == null) || (p.d || 0) - (q.d || 0)); const c = (k) => R.filter((r) => r.st === k).length;
        return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, t.tag)}"><div class="flex justify-between text-xs"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)}</b><span>${R4.score} <b class="text-white">${teamArkSc(A, t.tag, wArkI)}</b></span></div>
          <div class="text-[11px] text-slate-300"><span class="text-emerald-300">${c('ok')} ${R4.ok}</span> · <span class="text-amber-300">${c('late')} ${R4.late}</span> · <span class="text-red-300">${c('no')} ${R4.no}</span></div>
          <div class="mt-1 space-y-0.5">${R.map((r) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] rounded bg-ink-900/60 px-2 py-0.5"><span class="truncate" translate="no">${esc(r.n)}</span><span class="tabular-nums text-slate-400">${r.arr != null ? clk(M, r.arr) : '–'}</span><b class="tabular-nums ${stC[r.st]}">${r.st === 'no' ? R4.no : (r.d > 0 ? '+' : '') + r.d + ' s'}</b></div>`).join('')}</div></div>`; }).join('')}</div>`;
    } else {
      body = `<div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${R4.tot}</div><div class="grid ${teams.length > 1 ? 'lg:grid-cols-2' : ''} gap-3 mt-1">${teams.map((t) => { const P = {}; A.forEach((a) => a.rows.filter((r) => r.tag === t.tag).forEach((r) => { const o = (P[r.n] = P[r.n] || { n: r.n, ok: 0, late: 0, no: 0, ls: [], sc: 0 }); o[r.st]++; if (r.st === 'late') o.ls.push(r.d); o.sc += r.sc / A.length; }));
        const R = Object.values(P).sort((p, q) => p.sc - q.sc);
        return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, t.tag)}"><div class="flex justify-between text-xs"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)}</b><span>${R4.score} <b class="text-white">${teamArkSc(A, t.tag)}</b> · ${A.map((a, i) => `${R4.arkN} ${i + 1}: ${teamArkSc(A, t.tag, i)}`).join(' · ')}</span></div>
          <div class="mt-1 space-y-0.5">${R.map((o) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] rounded bg-ink-900/60 px-2 py-0.5"><span class="truncate" translate="no">${esc(o.n)}</span><span class="tabular-nums"><span class="text-emerald-300">${o.ok}✓</span> <span class="text-amber-300">${o.late}⏱${o.ls.length ? ' Ø+' + Math.round(o.ls.reduce((p, q) => p + q, 0) / o.ls.length) + 's' : ''}</span> <span class="text-red-300">${o.no}✗</span></span><b class="tabular-nums text-white">${Math.round(o.sc)}</b></div>`).join('')}</div></div>`; }).join('')}</div>`;
    }
    return panel('🏺 ' + R4.arkE, `${chips}${set}${body}`);
  }
  // ---- Punkte-Aufteilung (Besatzung / Ark / Versorgung) ----
  function secScoreParts(M) {
    const R4 = WX4(); if (!M.tlp) return panel('📊 ' + R4.parts, `<div class="text-xs text-slate-400">${R4.partsNone}</div>`);
    const S = M.al.map((a) => (M.tlp[a.tag] || [])); const m1 = Math.max(1, ...S.flatMap((R) => R.map((r) => r[0]))), mx = Math.max(1, ...S.flatMap((R) => R.map((r) => Math.max(r[1], r[2], r[3]))));
    const CW = 900, CH = 220, X_ = (m) => 50 + (m / m1) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);
    const DS = ['', '10 6', '2 5'];
    let g = [0, .5, 1].map((f) => `<line x1="50" x2="${CW - 20}" y1="${Y_(mx * f)}" y2="${Y_(mx * f)}" stroke="#2e3a55" stroke-dasharray="3 5"/><text x="44" y="${Y_(mx * f) + 4}" text-anchor="end" font-size="11" fill="#64748b">${short(mx * f)}</text>`).join('');
    S.forEach((R, ti) => [1, 2, 3].forEach((k) => { if (!R.length) return; g += `<polyline points="${R.map((r) => X_(r[0]).toFixed(1) + ',' + Y_(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[ti]}" stroke-width="${k === 1 ? 3 : 2.5}" ${DS[k - 1] ? `stroke-dasharray="${DS[k - 1]}"` : ''}/>`; }));
    arkSpawns(M).forEach((s, i) => { g += `<line x1="${X_(s / 60)}" x2="${X_(s / 60)}" y1="10" y2="${CH - 20}" stroke="#facc15" stroke-opacity=".6" stroke-dasharray="4 4"/><text x="${X_(s / 60)}" y="12" text-anchor="middle" font-size="13">🏺<title>${R4.arkN} ${i + 1} · ${clk(M, s)}</title></text>`; });
    for (let m = 0; m <= m1; m += 5) g += `<text x="${X_(m)}" y="${CH - 4}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m)}</text>`;
    const leg = `<div class="flex flex-wrap gap-3 text-[11px] text-slate-300"><span>━ ${R4.occ}</span><span>╍ ${R4.ark}</span><span>┈ ${R4.prov}</span>${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)}: ${fmt(partAt(M, a.tag, 1e9, 1))} / ${fmt(partAt(M, a.tag, 1e9, 2))} / ${fmt(partAt(M, a.tag, 1e9, 3))}</b>`).join('')}</div>`;
    return panel('📊 ' + R4.parts, `${leg}<svg viewBox="0 0 ${CW} ${CH}" class="w-full h-auto">${g}</svg>`);
  }
  // ---- Punkte durch Gebäudeverlust (Rate je Gebäudetyp aus dem Besatzungs-Verlauf geschätzt) ----
  function solveLS(X, y) {   // kleinste Quadrate, negative Werte rausnehmen
    let act = X[0] ? X[0].map((_, j) => j) : [];
    for (let it = 0; it < 12 && act.length; it++) {
      const n = act.length, A = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
      X.forEach((r, i) => { act.forEach((j, a) => { b[a] += r[j] * y[i]; act.forEach((k, c) => { A[a][c] += r[j] * r[k]; }); }); });
      for (let a = 0; a < n; a++) A[a][a] += 1e-6;
      for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; const d = A[c][c] || 1e-9; for (let r = 0; r < n; r++) { if (r === c) continue; const f = A[r][c] / d; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
      const sol = b.map((v, a) => v / (A[a][a] || 1e-9)); const neg = sol.findIndex((v) => v < 0);
      if (neg < 0) { const w = Array(X[0].length).fill(0); act.forEach((j, a) => { w[j] = sol[a]; }); return w; }
      act = act.filter((_, a) => sol[a] >= 0 && a !== neg);
    }
    return X[0] ? X[0].map(() => 0) : [];
  }
  function bldLoss(M) {
    if (!M.tlp || !M.x) return null; if (M._bl) return M._bl;
    const { O, end } = owners(M), KK = (b) => (b.k === 'oi' || b.k === 'os' ? 'op' : b.k), K = [...new Set(BLD.map(KK))], nm = Math.floor(end / 60);
    const occ = M.al.map((a) => { const m = new Map(); (M.tlp[a.tag] || []).forEach((r) => m.set(r[0], r[1])); return m; });
    const caps = M.al.map((a) => M.ev.filter((e) => e[3] === a.tag && isCap(e[2])).map((e) => evSec(M, e)));
    let best = null;
    [0, 30, 60, 90, 120, 180].forEach((lag) => {
      const X = [], y = [];
      M.al.forEach((a, ti) => { for (let m = 1; m <= nm; m++) { if (!occ[ti].has(m) || !occ[ti].has(m - 1)) continue; const t0 = m * 60, t1 = t0 + 60; const row = K.map(() => 0);
        BLD.forEach((b) => (O[b.id] || []).forEach((g) => { if (g[2] !== a.tag) return; const o = Math.max(0, Math.min(t1, g[1]) - Math.max(t0, g[0] + lag)); if (o > 0) row[K.indexOf(KK(b))] += o / 60; }));
        row.push(caps[ti].filter((s) => s >= t0 && s < t1).length); X.push(row); y.push(occ[ti].get(m) - occ[ti].get(m - 1)); } });
      if (X.length < 8) return; const w = solveLS(X, y); let e = 0; X.forEach((r, i) => { const p = r.reduce((s, v, j) => s + v * w[j], 0); e += (p - y[i]) ** 2; });
      if (!best || e < best.e) best = { e, w, lag };
    });
    if (!best) return null;
    const rate = {}; K.forEach((k, j) => { rate[k] = best.w[j]; });
    const L = [], tot = {}; M.al.forEach((a) => { tot[a.tag] = 0; });
    BLD.forEach((b) => { const G = O[b.id] || []; G.forEach((g, i) => { if (i === 0) return; const A_ = G[i - 1][2]; if (!A_ || A_ === g[2]) return; const back = G.slice(i).find((h) => h[2] === A_);
      const until = back ? Math.min(end, back[0] + best.lag) : end; const pts = Math.round((rate[KK(b)] || 0) * (until - g[0]) / 60); if (pts <= 0) return; tot[A_] = (tot[A_] || 0) + pts; L.push({ b, tag: A_, to: g[2], t: g[0], back: back ? back[0] : null, pts }); }); });
    L.sort((p, q) => q.pts - p.pts);
    M._bl = { rate, bonus: best.w[K.length] || 0, lag: best.lag, L, tot }; return M._bl;
  }
  function secBldLoss(M) {
    const R4 = WX4(), B = bldLoss(M); if (!B) return M.tlp ? '' : panel('💸 ' + R4.loss, `<div class="text-xs text-slate-400">${R4.partsNone}</div>`);
    const kn = (k) => { const b = BLD.find((q) => q.k === (k === 'op' ? 'oi' : k)); return b ? bName(b, T()).replace(/\s+\S+$/, '') : k; };
    return panel('💸 ' + R4.loss, `<div class="text-[11px] text-slate-400">${R4.lossD}</div>
      <div class="grid grid-cols-2 gap-2 mt-2">${M.al.map((a, i) => `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${ALC[i]}"><b style="color:${ALC[i]}">${esc(a.tag)}</b><div class="font-display text-2xl tabular-nums text-white">−${fmt(B.tot[a.tag] || 0)}</div><div class="text-[11px] text-slate-400">${R4.missed} ${R4.est}</div></div>`).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${R4.rate} ${R4.est}</div><div class="flex flex-wrap gap-1 mt-1">${Object.entries(B.rate).map(([k, v]) => `<span class="text-[11px] rounded bg-ink-950/60 px-2 py-0.5">${esc(kn(k))} <b class="tabular-nums text-white">${Math.round(v * 10) / 10}</b></span>`).join('')}<span class="text-[11px] rounded bg-ink-950/60 px-2 py-0.5">${R4.bonus} <b class="text-white">${Math.round(B.bonus)}</b></span><span class="text-[11px] rounded bg-ink-950/60 px-2 py-0.5">${R4.wait} <b class="text-white">${B.lag} s</b></span></div>
      <div class="mt-2 space-y-0.5 max-h-72 overflow-y-auto">${B.L.filter((r) => !mAl || r.tag === mAl).map((r) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span><b style="color:${alCol(M, r.tag)}">${esc(r.tag)}</b> · ${esc(bName(r.b, T()))} · ${R4.lostTo} <b style="color:${alCol(M, r.to)}">${esc(r.to)}</b> ${clk(M, r.t)} · ${r.back != null ? R4.back + ' ' + clk(M, r.back) : R4.never}</span><b class="tabular-nums text-red-300">−${fmt(r.pts)}</b></div>`).join('')}</div>`);
  }
  // ---- AFK: Stillstand ohne Kampf ----
  const nearB4 = (x, y) => { const p = g2i([x, y]); return BLD.find((b) => Math.hypot(b.x - p[0], b.y - 22 - p[1]) < 70); };
  function idleSegs(l, X) {
    const P = l.P, S = []; let i = 0;
    while (i < P.length - 1) { let j = i; while (j + 1 < P.length && Math.hypot(P[j + 1][1] - P[i][1], P[j + 1][2] - P[i][2]) < 2.5) j++;
      if (j > i && P[j][0] - P[i][0] >= X) { const a = P[i][0], b = P[j][0]; if (!l.F.some((f) => f[1] >= a && f[0] <= b)) { const nb = nearB4(P[i][1], P[i][2]); S.push({ a, b, x: P[i][1], y: P[i][2], g: !!nb, bld: nb }); } i = j; } else i++; }
    return S;
  }
  function afkList(M, L, R) { const out = []; L.forEach((l) => idleSegs(l, wAfkS).forEach((s) => { if (s.g && !wAfkG) return; if (s.b < R[0] || s.a > R[1]) return; out.push(Object.assign({ l }, s)); })); return out.sort((p, q) => (q.b - q.a) - (p.b - p.a)); }
  function afkLayer(M, A) { let h = ''; A.forEach((s) => { const p = g2i([s.x, s.y]); if (!inMap(p)) return; h += `<g><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="20" fill="none" stroke="#a78bfa" stroke-width="5" stroke-dasharray="6 4"/><text x="${p[0].toFixed(1)}" y="${(p[1] + 8).toFixed(1)}" text-anchor="middle" font-size="22">💤<title>${esc(s.l.n)} · ${clk(M, s.a)}–${clk(M, s.b)} · ${Math.round(s.b - s.a)} s</title></text><text x="${(p[0] + 22).toFixed(1)}" y="${(p[1] - 10).toFixed(1)}" font-size="16" font-weight="700" fill="#c4b5fd" stroke="#000" stroke-width="4" paint-order="stroke">${esc(s.l.n)} ${Math.round(s.b - s.a)}s</text></g>`; }); return h; }
  function secAfk(M, A) {
    const R4 = WX4();
    return panel('💤 ' + R4.afkL + ` (${A.length})`, A.length ? `<div class="space-y-0.5 max-h-72 overflow-y-auto">${A.map((s) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" translate="no"><b style="color:${ALC[s.l.t]}">${esc(s.l.n)}</b> <span class="text-slate-400">${esc([s.l.c1, s.l.c2].filter(Boolean).join(' + '))} · ${s.bld ? esc(bName(s.bld, T())) : zn(imgZone(...g2i([s.x, s.y])))}</span></span><span class="tabular-nums text-slate-400">${clk(M, s.a)}–${clk(M, s.b)}</span><b class="tabular-nums text-violet-300">${Math.round(s.b - s.a)} s</b></div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${R4.afkNone}</div>`);
  }
  // ---- TPs: Start-Aufstellung + Obelisk-TPs (wie die Plan-Bilder) ----
  const midImg = () => { const B = boxCur(), s = (B.s0 + B.s1) / 2, d = (B.d0 + B.d1) / 2; return g2i([(s + d) / 2, (s - d) / 2]); };
  const nmN = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9À-ɏЀ-ӿ؀-ۿ]/g, '');
  function planNo(name) { if (!st || !st.etp) return ''; const n = nmN(name); if (!n) return ''; const f = st.etp.f.findIndex((x) => x.p && nmN(x.p) === n); if (f >= 0) return 'F' + (f + 1); const g = st.etp.g.findIndex((x) => x.p && nmN(x.p) === n); return g >= 0 ? String(g + 1) : ''; }
  // Schilder auseinanderschieben, damit sich nichts überdeckt (Reihenfolge/Richtung bleibt erhalten)
  function relax(Q, W_, H_) { for (let it = 0; it < 80; it++) { let mv = false; for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) { const a = Q[i], b = Q[j], dx = b.X - a.X, dy = b.Y - a.Y, ox = 110 - Math.abs(dx), oy = 50 - Math.abs(dy);
      if (ox > 0 && oy > 0) { mv = true; const fa = a.fix ? 0 : b.fix ? 2 : 1, fb = 2 - fa; if (ox / 110 < oy / 50) { const m = ox / 2 * (dx >= 0 ? 1 : -1); a.X -= m * fa; b.X += m * fb; } else { const m = oy / 2 * (dy >= 0 ? 1 : -1); a.Y -= m * fa; b.Y += m * fb; } } }
      Q.forEach((q) => { if (q.fix) return; q.X = Math.max(56, Math.min(W_ - 56, q.X)); q.Y = Math.max(32, Math.min(H_ - 18, q.Y)); }); if (!mv) break; } return Q; }
  const pill = (x, y, top, name, sub, col, warn) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="-52" y="-15" width="104" height="30" rx="7" fill="#f8fafc" stroke="${warn ? '#ef4444' : '#0f172a'}" stroke-width="${warn ? 3 : 1}"/><text y="-1" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${esc(String(name).slice(0, 14))}</text><text y="11" text-anchor="middle" font-size="9" fill="#475569">${esc(sub)}</text><rect x="-14" y="-29" width="28" height="15" rx="4" fill="${col}"/><text y="-18" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${esc(top)}</text></g>`;
  function secTp(M) {
    const R4 = WX4(), x = M.x; if (!x || !(x.cty || []).length) return panel('📍 TPs', `<div class="text-xs text-slate-400">${R4.tpNone}</div>`);
    const C = x.cty.map(([pi, L]) => ({ pi, n: (x.pl[pi] || [])[0], tag: (x.pl[pi] || [])[1], L })).filter((c) => c.n && c.L.length && (!mAl || c.tag === mAl));
    const MI = midImg();
    const entry = M.al.filter((a) => !mAl || a.tag === mAl).map((a) => { const T_ = C.filter((c) => c.tag === a.tag).map((c) => ({ c, s: c.L[0][0], p: g2i([c.L[0][1], c.L[0][2]]) })).sort((p, q) => p.s - q.s); if (!T_.length) return '';
      const cx = T_.reduce((s, q) => s + q.p[0], 0) / T_.length, cy = T_.reduce((s, q) => s + q.p[1], 0) / T_.length, ang = Math.atan2(MI[1] - cy, MI[0] - cx), th = -Math.PI / 2 - ang, co = Math.cos(th), si = Math.sin(th);
      const Q = T_.map((q, i) => { const dx = q.p[0] - cx, dy = q.p[1] - cy; return Object.assign(q, { o: i + 1, rx: dx * co - dy * si, ry: dx * si + dy * co }); });
      const W_ = 820, H_ = Math.max(260, Math.min(520, 70 + Q.length * 18)), mxX = Math.max(1, ...Q.map((q) => Math.abs(q.rx))), mxY = Math.max(1, ...Q.map((q) => Math.abs(q.ry))), k = Math.min((W_ / 2 - 60) / mxX, (H_ / 2 - 40) / mxY, 14);
      const col = alCol(M, a.tag); Q.forEach((q) => { q.X = W_ / 2 + q.rx * k; q.Y = H_ / 2 + q.ry * k + 8; }); relax(Q, W_, H_);
      return `<div class="rounded-xl bg-[#d2b48c]/90 p-1 mt-2"><div class="text-xs font-bold px-2 pt-1" style="color:#0f172a">${esc(a.tag)} · ${R4.tpE} · ⬆ ${R4.toMid}</div><svg viewBox="0 0 ${W_} ${H_}" class="w-full h-auto">${Q.map((q) => { const pn = planNo(q.c.n); return pill(q.X, q.Y, String(q.o), q.c.n, `${mmss(q.s)}${pn ? ' · ' + R4.plan + ' ' + pn : ''}`, col, pn && /^\d+$/.test(pn) && Math.abs(+pn - q.o) > 3); }).join('')}</svg></div>`; }).join('');
    // Obelisk-TPs
    const G = {}; C.forEach((c) => c.L.slice(1).forEach((q) => { const p = g2i([q[1], q[2]]); let b = null, d = 1e9; BLD.forEach((bb) => { const e = Math.hypot(bb.x - p[0], bb.y - 22 - p[1]); if (e < d) { d = e; b = bb; } }); const key = b && d < 170 ? b.id : '_'; (G[key] = G[key] || []).push({ c, s: q[0], p, b: key === '_' ? null : b }); }));
    const obs = Object.entries(G).sort((p, q) => Math.min(...p[1].map((r) => r.s)) - Math.min(...q[1].map((r) => r.s))).map(([bid, R]) => { R.sort((p, q) => p.s - q.s); const b = bById(bid);
      const plan = (st && st.otp && st.otp[bid]) || [], pn = new Set(plan.map((z) => nmN(z.p)).filter(Boolean)), here = new Set(R.map((r) => nmN(r.c.n)));
      const W_ = 480, H_ = 460, c0 = b ? [b.x, b.y - 22] : [R[0].p[0], R[0].p[1]], k = Math.min(4, (W_ / 2 - 60) / Math.max(1, ...R.map((r) => Math.hypot(r.p[0] - c0[0], r.p[1] - c0[1]))));
      R.forEach((r) => { r.X = W_ / 2 + (r.p[0] - c0[0]) * k; r.Y = H_ / 2 + (r.p[1] - c0[1]) * k; }); relax(R.concat([{ X: W_ / 2, Y: H_ / 2, fix: 1 }]), W_, H_);
      const svg = `<svg viewBox="0 0 ${W_} ${H_}" class="w-full h-auto"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="26" fill="#f59e0b"/><text x="${W_ / 2}" y="${H_ / 2 + 8}" text-anchor="middle" font-size="24">🗼</text>${R.map((r, i) => { const pl = plan.find((z) => nmN(z.p) === nmN(r.c.n)); const early = pl && parseClock(pl.t) && r.s / 60 < parseClock(pl.t) - 1.5;
        return pill(r.X, r.Y, String(i + 1), r.c.n, `${mmss(r.s)} · ${clk(M, r.s)}${pl ? (early ? ' · ' + R4.early : ' ✓') : plan.length ? ' · ✗' : ''}`, alCol(M, r.c.tag), plan.length && (!pl || early)); }).join('')}</svg>`;
      const missing = plan.filter((z) => z.p && !here.has(nmN(z.p)));
      return `<div class="rounded-xl bg-[#d2b48c]/90 p-1"><div class="text-xs font-bold px-2 pt-1 text-slate-900">${b ? esc(bName(b, T())) : R4.other} (${R.length})</div>${svg}${plan.length ? `<div class="text-[10px] px-2 pb-1 text-slate-900">${R4.plan}: ${plan.length}${missing.length ? ` · <b class="text-red-700">${R4.missP}: ${missing.map((z) => esc(z.p)).join(', ')}</b>` : ''}${R.filter((r) => !pn.has(nmN(r.c.n))).length && plan.length ? ` · ${R4.notPlan}: ${R.filter((r) => !pn.has(nmN(r.c.n))).map((r) => esc(r.c.n)).join(', ')}` : ''}</div>` : ''}</div>`; }).join('');
    return panel('📍 TPs', `${entry}<div class="font-display text-gold-300 mt-3">🗼 ${R4.tpO}</div><div class="grid sm:grid-cols-2 gap-2 mt-1">${obs || `<div class="text-xs text-slate-400">–</div>`}</div>`);
  }
  function tpLayer(M, names_, s) {   // s = Abspielzeit (nur TPs bis dahin)
    const x = M.x; let h = ''; (x.cty || []).forEach(([pi, L]) => { const P = x.pl[pi]; if (!P || !names_(P)) return; const c = alCol(M, P[1]);
      L.forEach((q, k) => { if (s != null && q[0] > s) return; const p = g2i([q[1], q[2]]); if (!inMap(p)) return; const fresh = s != null && s - q[0] < 15;
        if (k) { const a = g2i([L[k - 1][1], L[k - 1][2]]); h += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="${c}" stroke-width="3" stroke-dasharray="8 8" stroke-opacity=".6"/>`; }
        h += `<text x="${p[0].toFixed(1)}" y="${(p[1] + 8).toFixed(1)}" text-anchor="middle" font-size="${fresh ? 40 : 22}">📍<title>${esc(P[0])} · ${clk(M, q[0])}${k === 0 ? ' · Entry' : ' · TP'}</title></text>${wNames || fresh ? `<text x="${(p[0] + 12).toFixed(1)}" y="${(p[1] - 12).toFixed(1)}" font-size="${fresh ? 22 : 15}" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">${esc(P[0])} ${mmss(q[0])}</text>` : ''}`; }); });
    return h;
  }
  // ---- Bälle (Leitung setzt am Start, wohin die Märsche laufen sollen) ----
  function ballsOf() { const b = st && st.ball && st.ball[selM]; if (!b) return []; if (Array.isArray(b)) return b; return Object.values(b).map((v) => ({ x: v[0], y: v[1], t: '' })); }
  function ballStats(M, L, s0, s1) {
    const B = ballsOf(); if (!B.length) return [];
    return B.map((b, i) => { const T_ = L.filter((l) => (!b.t || l.tag === b.t) && l.a <= s1 + 300); const arr = {};
      T_.forEach((l) => { for (let t = Math.max(s0, l.a); t <= Math.min(s1 + 300, l.b); t += 3) { const q = lifeAt(l, t); if (q && Math.hypot(q[0] - b.x, q[1] - b.y) < 18) { if (arr[l.n] == null || t < arr[l.n].t) arr[l.n] = { t, tag: l.tag }; break; } } });
      const z = imgZone(...g2i([b.x, b.y])); const exp = new Set(); L.forEach((l) => { if (b.t && l.tag !== b.t) return; if (l.a > s1) return; const q = lifeAt(l, Math.min(l.b, s1)); if (q && imgZone(...g2i([q[0], q[1]])) === z) exp.add(l.n); });
      Object.keys(arr).forEach((n) => exp.add(n));
      return { i, b, z, arr: Object.entries(arr).map(([n, o]) => ({ n, t: o.t, tag: o.tag })).sort((p, q) => p.t - q.t), exp: [...exp] }; });
  }
  function ballLayer(M, BS, s) { let h = ''; ballsOf().forEach((b, i) => { const p = g2i([b.x, b.y]); const st_ = BS && BS[i]; const n = st_ ? st_.arr.filter((r) => s == null || r.t <= s).length : null;
    h += `<g><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="30" fill="#a855f7" fill-opacity=".22" stroke="#a855f7" stroke-width="6"/><text x="${p[0].toFixed(1)}" y="${(p[1] + 8).toFixed(1)}" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" stroke="#581c87" stroke-width="5" paint-order="stroke">${i + 1}</text>${n != null ? `<text x="${(p[0] + 34).toFixed(1)}" y="${(p[1] - 20).toFixed(1)}" font-size="22" font-weight="800" fill="#e9d5ff" stroke="#000" stroke-width="5" paint-order="stroke">${n}/${st_.exp.length}</text>` : ''}</g>`; }); return h; }
  function secBalls(M, BS, s0) {
    const R4 = WX4(); if (!BS.length) return isLead ? '' : '';
    return panel('🟣 ' + R4.balls, `<div class="grid sm:grid-cols-2 gap-2">${BS.map((o) => { const miss = o.exp.filter((n) => !o.arr.some((r) => r.n === n));
      return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4 border-violet-500"><div class="flex justify-between gap-2 text-xs"><b class="text-violet-300">🟣 ${o.i + 1} · ${zn(o.z)}${o.b.t ? ` · <span style="color:${alCol(M, o.b.t)}">${esc(o.b.t)}</span>` : ''}</b>${isLead ? `<button type="button" data-aoo-wballdel="${o.i}" class="text-slate-400 hover:text-red-300">✖</button>` : ''}</div>
        <div class="text-[11px] text-slate-300"><b class="text-white">${o.arr.length}/${o.exp.length}</b> ${R4.arrived}${o.arr.length ? ` · ${R4.first} +${Math.round(o.arr[0].t - s0)} s · ${R4.last} +${Math.round(o.arr[o.arr.length - 1].t - s0)} s` : ''}</div>
        <div class="text-[11px] text-slate-300 mt-0.5" translate="no">${o.arr.map((r) => `<span style="color:${alCol(M, r.tag)}">${esc(r.n)}</span> <span class="text-slate-500">+${Math.round(r.t - s0)}s</span>`).join(' · ')}</div>
        ${miss.length ? `<div class="text-[11px] text-red-300 mt-0.5" translate="no">${R4.notArr}: ${miss.map(esc).join(', ')}</div>` : ''}</div>`; }).join('')}</div>`);
  }
  // ---- Punkteverlauf: Fadenkreuz wie im Depot ----
  function scHover(sv, clientX) {
    const M = mList && mList.find((m) => m.id === selM); if (!M || !(M.tl || []).length) return;
    const pt = sv.createSVGPoint(); pt.x = clientX; pt.y = 0; const cm = sv.getScreenCTM(); if (!cm) return; const vx = pt.matrixTransform(cm.inverse()).x;
    const tl = M.tl, CW = 900, CH = 220, m0 = tl[0][0], m1 = tl[tl.length - 1][0], mx = Math.max(1, ...tl.map((r) => Math.max(r[2], r[3])));
    const m = m0 + ((vx - 50) / (CW - 70)) * Math.max(1, m1 - m0); let r = tl[0]; tl.forEach((q) => { if (Math.abs(q[0] - m) < Math.abs(r[0] - m)) r = q; });
    const X_ = 50 + ((r[0] - m0) / Math.max(1, m1 - m0)) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);
    const g = sv.querySelector('[data-aoo-sch]'); if (g) g.innerHTML = `<line x1="${X_}" x2="${X_}" y1="10" y2="${CH - 20}" stroke="#e2e8f0" stroke-width="1.5"/>${[2, 3].map((k) => `<circle cx="${X_}" cy="${Y_(r[k])}" r="6" fill="${ALC[k - 2]}" stroke="#fff" stroke-width="2"/>`).join('')}`;
    const R4 = WX4(), d = (r[2] || 0) - (r[3] || 0), lead = d >= 0 ? M.al[0] : M.al[1];
    const box = sv.parentElement && sv.parentElement.querySelector('[data-aoo-scinfo]');
    if (box) box.innerHTML = `<b class="tabular-nums text-white">${esc(r[1] || minClk(M, r[0]))}</b> · ${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)} ${fmt(r[2 + i] || 0)}</b>${M.tlp ? ` <span class="text-slate-400">(${fmt(partAt(M, a.tag, r[0], 1))} / ${fmt(partAt(M, a.tag, r[0], 2))} / ${fmt(partAt(M, a.tag, r[0], 3))})</span>` : ''}`).join(' · ')} · <b style="color:${alCol(M, lead && lead.tag)}">${esc(lead ? lead.tag : '')} +${fmt(Math.abs(d))}</b>${M.tlp ? ` <span class="text-slate-500">(${R4.occ} / ${R4.ark} / ${R4.prov})</span>` : ''}`;
  }

  // ---------- ⏱️ Zeitleisten ----------
  function secScore(M, W) { return panel('📈 ' + W.score, scoreCore(M, W)); }
  function scoreCore(M, W) {
    const tl = M.tl || []; if (!tl.length) return `<div class="text-xs text-slate-500">${W.none}</div>`;
    const CW = 900, CH = 220, m0 = tl[0][0], m1 = tl[tl.length - 1][0], mx = Math.max(1, ...tl.map((r) => Math.max(r[2], r[3])));
    const X_ = (m) => 50 + ((m - m0) / Math.max(1, m1 - m0)) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);
    let g = [0, .5, 1].map((f) => `<line x1="50" x2="${CW - 20}" y1="${Y_(mx * f)}" y2="${Y_(mx * f)}" stroke="#2e3a55" stroke-dasharray="3 5"/><text x="44" y="${Y_(mx * f) + 4}" text-anchor="end" font-size="11" fill="#64748b">${short(mx * f)}</text>`).join('');
    const marks = [], R4m = WX4(); arkSpawns(M).forEach((sp, i) => marks.push([sp / 60, '🏺', `${R4m.arkN} ${i + 1} ${lang() === 'de' ? 'erscheint' : 'appears'}`, clk(M, sp)]));
    arkCarry(M).forEach((c) => { if (c.b != null) marks.push([c.b / 60, '🏁', `${lang() === 'de' ? 'Ark abgeliefert' : 'Ark delivered'} · ${c.tag || ''} · ${c.n || ''}${c.pts ? ' +' + fmt(c.pts) : ''}`, clk(M, c.b)]); });
    (M.x && M.x.anubis || []).forEach((a) => marks.push([Math.round(a[4] / 60), '🐍', W.anubis + ' ' + (a[0] + 1) + ' · ' + (M.al[a[5]] ? M.al[a[5]].tag : ''), clk(M, a[4])]));
    (M.x && M.x.mid.fights || []).forEach((f, i) => marks.push([Math.round(f.a / 60), '⚔️', W.midF + ' ' + W.ark + ' ' + (i + 1), clk(M, f.a)]));
    marks.sort((a, b) => a[0] - b[0]);
    marks.forEach(([m, ic, t, tt]) => { if (m < m0 || m > m1) return; g += `<line x1="${X_(m)}" x2="${X_(m)}" y1="14" y2="${CH - 20}" stroke="#f5c542" stroke-opacity=".5" stroke-dasharray="4 4"/><text x="${X_(m)}" y="14" text-anchor="middle" font-size="16">${ic}<title>${esc(t)}</title></text>`; });
    [2, 3].forEach((k) => { g += `<polyline points="${tl.map((r) => X_(r[0]).toFixed(1) + ',' + Y_(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[k - 2]}" stroke-width="3"/>`; });
    let last = -1e9; tl.forEach((r) => { if (r[0] - last >= Math.max(1, (m1 - m0) / 8)) { last = r[0]; g += `<text x="${X_(r[0])}" y="${CH - 4}" text-anchor="middle" font-size="11" fill="#64748b">${esc(r[1])}</text>`; } });
    const R3 = WX3();
    return `<div class="text-[11px] text-slate-300 min-h-[1.2rem]" data-aoo-scinfo>${lang() === 'de' ? '👆 Maus/Finger über den Verlauf für die Werte' : '👆 Hover/tap the chart for values'}</div><svg viewBox="0 0 ${CW} ${CH}" class="w-full h-auto touch-pan-y" data-aoo-sc style="cursor:crosshair">${g}<g data-aoo-sch pointer-events="none"></g></svg>${marks.length ? `<div class="mt-1 text-[10px] uppercase tracking-wider text-slate-500">${R3.marks}</div><div class="flex flex-wrap gap-1 mt-0.5">${marks.map(([, ic, t, tt]) => `<span class="text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><b class="tabular-nums text-slate-400">${esc(tt || '')}</b> ${ic} ${esc(t)}</span>`).join('')}</div>` : ''}`;
  }
  function secSkillTl(M, W) {
    const sk = M.sk || []; const end = Math.max(1, ...(M.tl || []).map((r) => r[0]), ...sk.map((r) => r[1]));
    const TW = 900, L_ = 90, R_ = 10, RH = 30, TH = 2 * RH + 26; const xx = (m) => L_ + (m / end) * (TW - L_ - R_); let g = '';
    for (let m = 0; m <= end; m += 5) g += `<line x1="${xx(m)}" x2="${xx(m)}" y1="4" y2="${TH - 18}" stroke="#2e3a55" stroke-dasharray="2 4"/><text x="${xx(m)}" y="${TH - 6}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m)}</text>`;
    M.al.forEach((a, ti) => { const y = 8 + ti * RH + RH / 2; g += `<text x="4" y="${y + 4}" font-size="12" fill="${ALC[ti]}">${esc(a.tag)}</text><line x1="${L_}" x2="${TW - R_}" y1="${y}" y2="${y}" stroke="#334155"/>`;
      sk.filter((r) => r[3] === a.tag).forEach((r) => { const tt = `${String(r[0]).slice(0, 8)} · ${r[2]} · ${r[4]}`; g += `<circle data-aoo-wtli="${esc('✨ ' + tt)}" cx="${xx(r[1]).toFixed(1)}" cy="${y}" r="8" fill="${ALC[ti]}" stroke="#fff" stroke-width="1.5" style="cursor:pointer"><title>${esc(tt)}</title></circle>`; }); });
    return panel('✨ ' + W.skills, `<div class="text-[11px] text-slate-400">${W.tlInfo}</div>${wTlInfo && wTlInfo.startsWith('✨') ? `<div class="mt-1 rounded bg-sky-500/10 border border-sky-500/40 px-2 py-1 text-[11px] text-sky-200" translate="no">${esc(wTlInfo)}</div>` : ''}<div class="overflow-x-auto"><svg viewBox="0 0 ${TW} ${TH}" class="w-full min-w-[560px] h-auto">${g}</svg></div>
      <details class="mt-1"><summary class="cursor-pointer text-xs text-sky-300">${sk.length}×</summary><div class="space-y-0.5 max-h-64 overflow-y-auto mt-1">${sk.map((r) => `<div class="flex gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</b><span style="color:${alCol(M, r[3])}" translate="no">${esc(r[2])}</span><span class="text-slate-200">${esc(r[4])}</span></div>`).join('')}</div></details>`);
  }
  function bldStats(M) {
    const { O, end } = owners(M); const out = [];
    BLD.forEach((b) => { const L = O[b.id]; if (!L) return; const tm = {}; M.al.forEach((a) => { tm[a.tag] = 0; }); L.forEach((g) => { tm[g[2]] = (tm[g[2]] || 0) + (g[1] - g[0]); });
      const lost = {}; M.al.forEach((a) => { lost[a.tag] = []; }); L.forEach((g, i) => { if (i === 0) return; const prev = L[i - 1][2]; const back = L.slice(i).find((h) => h[2] === prev); lost[prev] = lost[prev] || []; lost[prev].push(back ? back[0] - g[0] : end - g[0]); });
      out.push({ b, L, tm, ch: L.length - 1, lost, first: L[0][0], end, lane: imgZone(b.x, b.y) }); });
    return out;
  }
  function secBldTl(M, W) {
    const S0 = bldStats(M); if (!S0.length) return panel('🏛️ ' + W.bldTl, `<div class="text-xs text-slate-500">${W.none}</div>`); const R3 = WX3();
    S0.forEach((o) => { o.h = halfOf(o.b); }); const S = S0.filter((o) => o.h === 0).concat(S0.filter((o) => o.h === 1)); const nTop = S0.filter((o) => o.h === 0).length;
    const end = S[0].end, TW = 900, L_ = 150, RH = 18, GAP = 14, TH = S.length * RH + 24 + GAP, xx = (s) => L_ + (s / end) * (TW - L_ - 10);
    let g = ''; for (let m = 0; m <= end / 60; m += 5) g += `<line x1="${xx(m * 60)}" x2="${xx(m * 60)}" y1="2" y2="${TH - 18}" stroke="#2e3a55" stroke-dasharray="2 4"/><text x="${xx(m * 60)}" y="${TH - 5}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m)}</text>`;
    if (nTop && nTop < S.length) { const yd = 4 + nTop * RH + GAP / 2; g += `<line x1="0" x2="${TW}" y1="${yd}" y2="${yd}" stroke="#f5c542" stroke-width="2"/>`; }
    S.forEach((o, i) => { const y = 4 + i * RH + (i >= nTop ? GAP : 0); g += `<text x="4" y="${y + 12}" font-size="11" fill="#cbd5e1">${esc(bName(o.b, T()))}</text><rect x="${L_}" y="${y + 2}" width="${TW - L_ - 10}" height="${RH - 5}" fill="#1e293b"/>`;
      o.L.forEach((h) => { const tt = `🏛️ ${bName(o.b, T())} · ${h[2]} · ${clk(M, h[0])}–${clk(M, h[1])} · ${Math.round((h[1] - h[0]) / 6) / 10} ${W.min}`; g += `<rect data-aoo-wtli="${esc(tt)}" x="${xx(h[0]).toFixed(1)}" y="${y + 2}" width="${Math.max(1, xx(h[1]) - xx(h[0])).toFixed(1)}" height="${RH - 5}" fill="${alCol(M, h[2])}" style="cursor:pointer"><title>${esc(tt)}</title></rect>`; }); });
    const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length / 6) / 10 : null);
    const tbl = `<div class="overflow-x-auto mt-2"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1"></th>${M.al.map((a, i) => `<th class="px-1.5 text-right" style="color:${ALC[i]}">${esc(a.tag)} ${W.held}</th>`).join('')}<th class="px-1.5 text-right">${W.changes}</th>${M.al.map((a, i) => `<th class="px-1.5 text-right" style="color:${ALC[i]}">${W.retake}</th>`).join('')}</tr></thead>
      <tbody>${S.map((o, i) => `${i === 0 || i === nTop ? `<tr><td colspan="${2 * M.al.length + 2}" class="px-1.5 pt-2 text-[10px] uppercase tracking-wider text-gold-300 ${i ? 'border-t-2 border-gold-500/60' : ''}">${o.h ? R3.bot : R3.top}</td></tr>` : ''}<tr class="border-t border-ink-800"><td class="px-1.5 py-1 whitespace-nowrap text-slate-200">${esc(bName(o.b, T()))} <span class="text-slate-500">${zn(o.lane)}</span></td>${M.al.map((a) => `<td class="px-1.5 text-right tabular-nums">${Math.round((o.tm[a.tag] || 0) / 60)} ${W.min} <span class="text-slate-500">${Math.round(((o.tm[a.tag] || 0) / Math.max(1, o.end - o.first)) * 100)}%</span></td>`).join('')}<td class="px-1.5 text-right tabular-nums">${o.ch}</td>${M.al.map((a) => { const v = avg(o.lost[a.tag] || []); return `<td class="px-1.5 text-right tabular-nums text-slate-300">${v == null ? '–' : v + ' ' + W.min}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    const lane = {}; S.forEach((o) => { const r = (lane[o.lane] = lane[o.lane] || {}); M.al.forEach((a) => { r[a.tag] = (r[a.tag] || 0) + (o.tm[a.tag] || 0); }); });
    const lsum = `<div class="mt-2 grid sm:grid-cols-5 gap-1">${[5, 4, 3, 2, 1].filter((z) => lane[z]).map((z) => { const r = lane[z], tot = Object.values(r).reduce((a, b) => a + b, 0) || 1; return `<div class="rounded bg-ink-950/60 px-2 py-1 text-[11px]"><b class="text-gold-200">${zn(z)}</b> ${M.al.map((a, i) => `<span style="color:${ALC[i]}">${esc(a.tag)} ${Math.round((r[a.tag] || 0) / tot * 100)}%</span>`).join(' · ')}</div>`; }).join('')}</div>`;
    return panel('🏛️ ' + W.bldTl, `${wTlInfo && wTlInfo.startsWith('🏛️') ? `<div class="mb-1 rounded bg-sky-500/10 border border-sky-500/40 px-2 py-1 text-[11px] text-sky-200" translate="no">${esc(wTlInfo)}</div>` : ''}<div class="overflow-x-auto"><svg viewBox="0 0 ${TW} ${TH}" class="w-full min-w-[620px] h-auto">${g}</svg></div><div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.laneSum}</div>${lsum}${tbl}`);
  }
  function mTlHtml(M, W) { return `${secScore(M, W)}${secScoreParts(M)}${secCarry(M)}${secSkillTl(M, W)}${secBldTl(M, W)}${secBldLoss(M)}`; }

  // ---------- 🛣️ Lanes & Märsche ----------
  function secLanes(M, W) {
    const x = M.x; const order = [5, 4, 3, 2, 1], LN = order.map((z) => x.lanes.find((r) => r[0] === z) || [z, 0, 0, 0, 0, {}]), lm = Math.max(1, ...LN.map((r) => Math.max(r[1], r[2])));
    const RC = { g: '#a78bfa', r: '#f97316', f: '#22d3ee', x: '#64748b' };
    const roleRow = (r, i) => { const ro = r[5] || {}; return `<div class="flex flex-wrap gap-1.5 text-[10px] ml-1">${['g', 'r', 'f', 'x'].map((k) => (ro[k] && ro[k][i] ? `<span class="rounded px-1.5" style="background:${RC[k]}33;color:${RC[k]}">${W.roles[k]} ${ro[k][i]}</span>` : '')).join('')}</div>`; };
    const body = `<div class="flex justify-end -mt-7 mb-2"><button type="button" data-aoo-wrole aria-pressed="${wRole}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${W.roleBtn}</button></div><div class="space-y-1.5">${LN.map((r) => `<div class="grid grid-cols-[2.6rem_1fr] gap-2 items-center"><b class="font-display text-gold-200">${ZNAME[r[0]]}</b><div class="space-y-0.5">${[0, 1].map((i) => `<div class="flex flex-wrap items-center gap-2 text-[11px]"><div class="h-3 rounded" style="width:${Math.round((r[1 + i] / lm) * 60)}%;min-width:${r[1 + i] ? 3 : 0}px;background:${ALC[i]}"></div><span class="tabular-nums text-slate-300 whitespace-nowrap">${r[1 + i]} ${W.marches} · ${r[3 + i]} ${W.players}</span>${wRole ? roleRow(r, i) : ''}</div>`).join('')}</div></div>`).join('')}</div>`;
    return panel('🛣️ ' + W.lanes, `<div class="text-[11px] text-slate-400 mb-2">${W.lanesD}</div>${body}`);
  }
  function secSadChart(M, W) {
    const x = M.x, S = x.sad, sm = Math.max(1, ...S.map((r) => Math.max(r[1], r[2], r[3], r[4]))), SW = 900, SH = 220, mid = SH / 2, bw = (SW - 40) / Math.max(1, S.length);
    const R3 = WX3(); let sg = `<line x1="30" x2="${SW}" y1="${mid}" y2="${mid}" stroke="#000" stroke-width="4"/><text x="4" y="16" font-size="12" fill="${ALC[0]}">${esc(M.al[0].tag)}</text><text x="4" y="${SH - 4}" font-size="12" fill="${ALC[1]}">${esc((M.al[1] || {}).tag || '')}</text>`;
    if (wSadLine) { [0, 1].forEach((t) => { const up = t === 0; [[3, '#3b82f6'], [1, '#ef4444']].forEach(([k, c]) => { sg += `<polyline points="${S.map((r, m) => { const hv = (r[k + t] / sm) * (mid - 10); return (35 + m * bw + bw / 2).toFixed(1) + ',' + (up ? mid - hv : mid + hv).toFixed(1); }).join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>`; }); }); }
    S.forEach((r, m) => { const x0 = 35 + m * bw, w = Math.max(1, (bw - 2) / 2);
      if (!wSadLine) [0, 1].forEach((t) => { const hf = (r[3 + t] / sm) * (mid - 10), hs = (r[1 + t] / sm) * (mid - 10); const up = t === 0;
        if (hf) sg += `<rect x="${x0.toFixed(1)}" y="${(up ? mid - hf : mid).toFixed(1)}" width="${w.toFixed(1)}" height="${hf.toFixed(1)}" fill="#3b82f6"><title>${minClk(M, m)} · ${esc(M.al[t].tag)} · ${r[3 + t]} ${W.fresh}</title></rect>`;
        if (hs) sg += `<rect x="${(x0 + w).toFixed(1)}" y="${(up ? mid - hs : mid).toFixed(1)}" width="${w.toFixed(1)}" height="${hs.toFixed(1)}" fill="#ef4444"><title>${minClk(M, m)} · ${esc(M.al[t].tag)} · ${r[1 + t]} ${W.sadL}</title></rect>`; });
      if (m % 5 === 0) sg += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${SH + 12}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m)}</text>`; });
    const tot = [0, 1].map((i) => [S.reduce((a, r) => a + r[3 + i], 0), S.reduce((a, r) => a + r[1 + i], 0)]);
    return panel('😢 ' + W.sad, `<div class="flex justify-end"><button type="button" data-aoo-wsadl class="px-2 py-0.5 rounded-md border border-ink-600 text-[11px] hover:text-gold-300">${wSadLine ? '📊 ' + R3.bars : '📈 ' + R3.lines}</button></div><div class="text-[11px] text-slate-400">${W.sadD}</div><div class="flex flex-wrap gap-3 text-[11px] mt-1">${M.al.map((a, i) => `<span style="color:${ALC[i]}"><b>${esc(a.tag)}</b> · <span class="text-sky-300">${tot[i][0]} ${W.fresh}</span> · <span class="text-red-300">${tot[i][1]} ${W.sadL}</span></span>`).join('')}</div><svg viewBox="0 0 ${SW} ${SH + 16}" class="w-full h-auto">${sg}</svg>`);
  }
  function secSadList(M, W) {
    const x = M.x; const R = x.pl.map((p, i) => [i, x.freshP[i] || 0, x.sadP[i] || 0]).filter((r) => (r[1] || r[2]) && (!mAl || x.pl[r[0]][1] === mAl)).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
    return fold(`👥 ${W.sad} · ${W.perPl}`, `${teamChips(M, W)}<div class="grid sm:grid-cols-2 gap-1 mt-2">${R.map(([p, f, s]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" style="color:${alCol(M, x.pl[p][1])}" translate="no">${esc(x.pl[p][0])}</span><span class="tabular-nums"><span class="text-sky-300">${f} ${W.fresh}</span> · <span class="text-red-300">${s} ${W.sadL}</span></span></div>`).join('')}</div>`, false);
  }
  function secSpeed(M, W) {
    const x = M.x, sp = x.speed.filter((r) => !mAl || x.pl[r[0]][1] === mAl).slice(0, 60);
    return fold('🏇 ' + W.speed, `<div class="overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1">${W.players}</th><th class="px-1.5">${W.pair}</th><th class="px-1.5 text-right">${W.spMed}</th><th class="px-1.5 text-right">${W.spMax}</th><th class="px-1.5 text-right">${W.spN}</th></tr></thead>
      <tbody>${sp.map((r) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1 whitespace-nowrap" style="color:${alCol(M, x.pl[r[0]][1])}" translate="no">${esc(x.pl[r[0]][0])}</td><td class="px-1.5 text-slate-300" translate="no">${esc([r[1], r[2]].filter(Boolean).join(' + '))}</td><td class="px-1.5 text-right tabular-nums text-white">${r[3]}</td><td class="px-1.5 text-right tabular-nums text-slate-400">${r[4]}</td><td class="px-1.5 text-right tabular-nums text-slate-400">${r[5]}</td></tr>`).join('')}</tbody></table></div>`, false);
  }
  function secPairs(M, W) {
    const L = lives(M); const T_ = M.al.map((a, ti) => { const c = {}; L.filter((l) => l.t === ti && l.c1).forEach((l) => { const k = [l.c1, l.c2].filter(Boolean).join(' + '); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((p, q) => q[1] - p[1]).slice(0, 10); });
    return fold('🧭 ' + W.pairsTop, `<div class="grid sm:grid-cols-2 gap-3">${T_.map((Lp, i) => `<div><div class="text-xs font-bold mb-1" style="color:${ALC[i]}">${esc(M.al[i].tag)}</div>${Lp.map(([k, n]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5 mb-0.5"><span class="truncate" translate="no">${esc(k)}</span><b class="tabular-nums">${n}×</b></div>`).join('')}</div>`).join('')}</div>`, false);
  }
  function mLanesHtml(M, W) { if (!M.x) return noX(W); return `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}</div>${secLanes(M, W)}${secSadChart(M, W)}${secSadList(M, W)}${secPairs(M, W)}${secSpeed(M, W)}`; }

  // ---------- 🧠 Analyse: Übermacht, Rotation, Leerlauf, zu spät ----------
  const pName = (M, p) => (M.x.pl[p] || ['?'])[0], pTag = (M, p) => (M.x.pl[p] || ['', ''])[1];
  function secOM(M, W) {
    const R = (M.x.om || []).filter((e) => !mAl || M.al[e[3]].tag === mAl);
    return fold('⚖️ ' + W.omT, `<div class="text-[11px] text-slate-400 mb-1">${W.omD}</div>${R.length ? `<div class="space-y-0.5 max-h-80 overflow-y-auto">${R.map((e) => `<div class="grid grid-cols-[6.5rem_4.5rem_1fr] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="tabular-nums text-slate-400">${clk(M, e[0])}–${clk(M, e[1])}</span><b class="text-gold-200">${zn(e[2])}</b><span><b style="color:${ALC[e[3]]}">${esc(M.al[e[3]].tag)}</b> ${e[4]} vs ${e[5]} <span class="text-slate-500">(${short(e[6])} vs ${short(e[7])})</span></span></div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${W.none}</div>`}`, true);
  }
  function secRot(M, W) {
    const x = M.x, R = (x.rot || []).filter((r) => !mAl || M.al[r[4]].tag === mAl);
    const flow = M.al.map((a, ti) => { const c = {}; R.filter((r) => r[4] === ti).forEach((r) => { const k = r[2] + '>' + r[3]; c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((p, q) => q[1] - p[1]).slice(0, 8); });
    const big = []; const G = {}; R.forEach((r) => { const k = r[4] + '|' + r[2] + '>' + r[3] + '|' + Math.floor(r[0] / 60); (G[k] = G[k] || { s: r[0], t: r[4], f: r[2], to: r[3], p: new Set() }).p.add(r[1]); }); Object.values(G).forEach((g) => { if (g.p.size >= 3) big.push(g); }); big.sort((a, b) => a.s - b.s);
    const io = x.pl.map((p, i) => [i, (x.midIO[i] || [0, 0])[0], (x.midIO[i] || [0, 0])[1]]).filter((r) => r[1] + r[2] && (!mAl || x.pl[r[0]][1] === mAl)).sort((a, b) => b[1] + b[2] - a[1] - a[2]).slice(0, 30);
    return fold('🔄 ' + W.rotT, `<div class="grid sm:grid-cols-2 gap-3">${flow.map((L_, i) => `<div><div class="text-xs font-bold mb-1" style="color:${ALC[i]}">${esc(M.al[i].tag)}</div>${L_.map(([k, n]) => { const [f, t] = k.split('>'); return `<div class="flex justify-between text-[11px] rounded bg-ink-950/60 px-2 py-0.5 mb-0.5"><span>${zn(+f)} → ${zn(+t)}</span><b class="tabular-nums">${n}×</b></div>`; }).join('')}</div>`).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.rotD}</div><div class="space-y-0.5 max-h-64 overflow-y-auto mt-1">${big.map((g) => `<div class="text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400">${clk(M, g.s)}</b> · <b style="color:${ALC[g.t]}">${esc(M.al[g.t].tag)}</b> ${g.p.size} ${W.marches} ${zn(g.f)} → ${zn(g.to)} <span class="text-slate-500" translate="no">${[...g.p].slice(0, 6).map((p) => esc(pName(M, p))).join(', ')}</span></div>`).join('') || `<div class="text-xs text-slate-500">${W.none}</div>`}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.midIO}</div><div class="grid sm:grid-cols-3 gap-1 mt-1">${io.map(([p, i, o]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" style="color:${alCol(M, pTag(M, p))}" translate="no">${esc(pName(M, p))}</span><span class="tabular-nums">⬇${i} ⬆${o}</span></div>`).join('')}</div>`, false);
  }
  function secIdle(M, W) {
    const x = M.x; const R = x.pl.map((p, i) => [i, ...(x.idleP[i] || [0, 0, 0])]).filter((r) => r[1] && (!mAl || x.pl[r[0]][1] === mAl)).sort((a, b) => b[3] - a[3] || b[1] - a[1]).slice(0, 40);
    const E = (x.idle || []).filter((e) => !mAl || pTag(M, e[2]) === mAl).slice(0, 40);
    const Z = {}; (x.idle || []).forEach((e) => { if (e[5] || (mAl && pTag(M, e[2]) !== mAl)) return; Z[e[6]] = (Z[e[6]] || 0) + (e[1] - e[0]); });
    return fold('💤 ' + W.idleT, `<div class="text-[11px] text-slate-400 mb-1">${W.idleD}</div>
      <div class="flex flex-wrap gap-1.5 text-[11px] mb-2"><span class="text-slate-400">${W.idleZ}:</span>${Object.entries(Z).sort((a, b) => b[1] - a[1]).map(([z, s]) => `<span class="rounded bg-ink-950/60 px-2 py-0.5"><b class="text-gold-200">${zn(+z)}</b> ${Math.round(s / 60)} ${W.min}</span>`).join('')}</div>
      <div class="grid sm:grid-cols-2 gap-1">${R.map(([p, t, w, a]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" style="color:${alCol(M, pTag(M, p))}" translate="no">${esc(pName(M, p))}</span><span class="tabular-nums">${Math.round(t / 6) / 10} ${W.min} · <span class="text-slate-400">${W.idleW} ${Math.round(w / 60)}</span> · <span class="text-red-300">${W.idleA} ${Math.round(a / 60)}</span></span></div>`).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.idleTop}</div><div class="space-y-0.5 max-h-64 overflow-y-auto mt-1">${E.map((e) => `<div class="grid grid-cols-[6.5rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="tabular-nums text-slate-400">${clk(M, e[0])}–${clk(M, e[1])}</span><span class="truncate"><b style="color:${alCol(M, pTag(M, e[2]))}" translate="no">${esc(pName(M, e[2]))}</b> · ${zn(e[6])}</span><span class="${e[5] ? 'text-slate-400' : 'text-red-300'}">${e[5] ? W.idleW : W.idleA}</span></div>`).join('')}</div>`, false);
  }
  function secLate(M, W) {
    const x = M.x; const F = (x.fa || []).map((f) => [f, f[5].filter((r) => r[2] && (!mAl || pTag(M, r[0]) === mAl))]).filter(([, l]) => l.length);
    const R = x.pl.map((p, i) => [i, x.lateP[i] || 0]).filter((r) => r[1] && (!mAl || x.pl[r[0]][1] === mAl)).sort((a, b) => b[1] - a[1]).slice(0, 30);
    return fold('⏰ ' + W.lateT, `<div class="text-[11px] text-slate-400 mb-1">${W.lateD}</div><div class="text-[10px] uppercase tracking-wider text-slate-500">${W.lateRank}</div><div class="grid sm:grid-cols-3 gap-1 mt-1">${R.map(([p, n]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" style="color:${alCol(M, pTag(M, p))}" translate="no">${esc(pName(M, p))}</span><b class="tabular-nums">${n}×</b></div>`).join('') || `<div class="text-xs text-slate-500">${W.none}</div>`}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.lateF}</div><div class="space-y-1 max-h-80 overflow-y-auto mt-1">${F.map(([f, l]) => `<div class="rounded bg-ink-950/60 px-2 py-1 text-[11px]"><b class="tabular-nums text-slate-400">${clk(M, f[0])}–${clk(M, f[1])}</b> · <b class="text-gold-200">${zn(f[2])}</b> · ${f[5].length} ${W.players}<div class="mt-0.5">${l.map((r) => `<span class="inline-block mr-2" style="color:${alCol(M, pTag(M, r[0]))}" translate="no">${esc(pName(M, r[0]))} <span class="text-red-300">+${Math.round(r[1] - f[0])}s</span></span>`).join('')}</div></div>`).join('')}</div>`, true);
  }
  function mAnaHtml(M, W) { if (!M.x) return noX(W); return `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}</div>${secLate(M, W)}${secOM(M, W)}${secRot(M, W)}${secIdle(M, W)}`; }

  // ---------- 🧭 Marsch-Linien + Abspielen + Start ----------
  function pbLayer(M, s) {
    const L = lives(M); let h = '';
    BLD.forEach((b) => { const o = ownerAt(M, b.id, s); if (o) h += `<circle cx="${b.x}" cy="${b.y - 22}" r="40" fill="${alCol(M, o)}" fill-opacity=".3" stroke="${alCol(M, o)}" stroke-width="5"/>`; });
    L.forEach((l) => { if (wPbOnly && wPl && l.n !== wPl) return; if (mAl && l.tag !== mAl && !(wPl && l.n === wPl)) return; const q = lifeAt(l, s); if (!q) return; const p = g2i([q[0], q[1]]); if (!inMap(p)) return; const f = q[2] != null && l.mx ? q[2] / l.mx : 0.5;
      const sl = wPl && l.n === wPl;
      h += `<circle data-aoo-wdot="${l.i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(q[2] === 0 ? 6 : 8 + 12 * Math.sqrt(Math.max(0, f))).toFixed(1)}" fill="${q[2] === 0 ? '#64748b' : ALC[l.t]}" fill-opacity="${q[2] === 0 ? .6 : .85}" stroke="${sl ? '#fff' : '#000'}" stroke-width="${sl ? 5 : 1.5}" style="cursor:pointer"><title>${esc(l.n)} · ${esc([l.c1, l.c2].filter(Boolean).join(' + '))}${q[2] != null ? ' · ' + short(q[2]) : ''}</title></circle>`;
      if (wNames || sl) h += `<text x="${(p[0] + 14).toFixed(1)}" y="${(p[1] - 10).toFixed(1)}" font-size="20" font-weight="700" fill="#fff" stroke="#000" stroke-width="5" paint-order="stroke" pointer-events="none">${esc(l.n)}</text>`;
      if (wAfk) { const sg = idleCache(l).find((g) => g.a <= s && s <= g.b && s - g.a >= wAfkS && (!g.g || wAfkG)); if (sg) h += `<text x="${(p[0] - 18).toFixed(1)}" y="${(p[1] - 16).toFixed(1)}" font-size="26" pointer-events="none">💤</text><text x="${(p[0] + 12).toFixed(1)}" y="${(p[1] + 30).toFixed(1)}" font-size="16" font-weight="700" fill="#c4b5fd" stroke="#000" stroke-width="4" paint-order="stroke" pointer-events="none">${Math.round(s - sg.a)}s</text>`; } });
    if ((wStart || wTp) && M.x) h += tpLayer(M, (P) => (wPl && wPbOnly ? P[0] === wPl : !mAl || P[1] === mAl), s);
    if (wStart) h += ballLayer(M, wBS, s);
    return h + `<text x="${MAP_W - 20}" y="60" text-anchor="end" font-size="44" font-weight="800" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${clk(M, s)}</text>`;
  }
  function stopPb() { if (pbTimer) { clearInterval(pbTimer); pbTimer = null; } }
  const IDC = new WeakMap(); const idleCache = (l) => { let c = IDC.get(l); if (!c || c.X !== wAfkS) { c = { X: wAfkS, v: idleSegs(l, wAfkS) }; IDC.set(l, c); } return c.v; };
  let wBS = [];
  const pbRange = (M) => { const x = M.x; if (wStart) { const s0 = x.s0 != null ? x.s0 : 0; return [s0, s0 + wStartMin * 60]; } if (wPl && wRngPl) { const L = lives(M).filter((l) => l.n === wPl); if (L.length) return [Math.min(...L.map((l) => l.a)), Math.max(...L.map((l) => l.b))]; } return wT || [0, x.end]; };
  function startPb(M) {
    stopPb(); const x = M.x; if (!x) return; const r = pbRange(M); if (pbT == null || pbT >= r[1] || pbT < r[0]) pbT = r[0];
    pbTimer = setInterval(() => { const g = rootEl && rootEl.querySelector('[data-aoo-pbl]'); if (!g) { stopPb(); return; }
      pbT += 2.4 * wPbSpd; if (pbT > r[1]) { pbT = r[1]; stopPb(); const b = rootEl.querySelector('[data-aoo-wplay]'); if (b) b.textContent = WX().play; }
      g.innerHTML = pbLayer(M, pbT); const sl = rootEl.querySelector('[data-aoo-wpbt]'); if (sl) sl.value = pbT; }, 80);
  }
  // Linie eines Marschs zeichnen (ohne Sprünge aus der Karte / zur Stadt nach dem Tod)
  function lifeLine(M, l, R, sel_, thin, col) {
    const P = l.P.filter((q) => q[0] >= R[0] && q[0] <= R[1]); if (P.length < 2) return '';
    const I = P.map((q) => g2i([q[1], q[2]])); let h = '';
    for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k]; if (!inMap(I[k - 1]) || !inMap(I[k])) continue; const d = Math.hypot(b[1] - a[1], b[2] - a[2]); if (d > 150) continue; if (a[3] === 0 && d > 30) continue; const jump = d > 35 && b[0] - a[0] <= 3;
      h += `<line x1="${I[k - 1][0].toFixed(1)}" y1="${I[k - 1][1].toFixed(1)}" x2="${I[k][0].toFixed(1)}" y2="${I[k][1].toFixed(1)}" stroke="${col || trCol(a[3] != null && l.mx ? a[3] / l.mx : null)}" stroke-opacity="${thin ? .18 : 1}" stroke-width="${thin ? 5 : sel_ ? 9 : 6}" stroke-linecap="round" ${jump ? 'stroke-dasharray="10 10"' : ''}/>`; }
    return h;
  }
  const hitLine = (l, R) => { const P = l.P.filter((q) => q[0] >= R[0] && q[0] <= R[1] && inMap(g2i([q[1], q[2]]))); if (P.length < 2) return ''; return `<polyline data-aoo-wlife="${l.i}" points="${P.map((q) => { const p = g2i([q[1], q[2]]); return p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' ')}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="22" style="cursor:pointer"/>`; };
  function mMarchHtml(M, W) {
    const x = M.x; if (!x) return noX(W); const R3 = WX3(), R4 = WX4();
    const L = lives(M), end = x.end;
    if (wPl && mAl && !L.some((l) => l.n === wPl && l.tag === mAl)) wPl = '';
    const mine = wPl ? L.filter((l) => l.n === wPl) : [];
    const pairs = [...new Set(mine.map((l) => l.c1 + '|' + l.c2))];
    const pOn = (k) => !wPairs || wPairs.includes(k);
    const s0 = x.s0 != null ? x.s0 : Math.min(...L.map((l) => l.a));
    const RS = [s0, s0 + wStartMin * 60];
    const R = wStart ? RS : wPl && wRngPl && mine.length ? [Math.min(...mine.map((l) => l.a)), Math.max(...mine.map((l) => l.b))] : wT || [0, end];
    const inR = (l) => l.b >= R[0] && l.a <= R[1];
    const teamOk = (l) => !mAl || l.tag === mAl;
    let lay = '', below = '';
    const nameTag = (l, RR) => { const q = lifeAt(l, Math.min(l.b, RR[1])); if (!q) return ''; const p = g2i([q[0], q[1]]); return inMap(p) ? `<text x="${(p[0] + 8).toFixed(1)}" y="${(p[1] - 8).toFixed(1)}" font-size="16" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke" pointer-events="none">${esc(l.n)}</text>` : ''; };
    const vis = [];
    if (wStart) {
      L.forEach((l) => { if (l.a > RS[1]) return; if (wPl ? l.n !== wPl : !teamOk(l)) return; vis.push(l); lay += lifeLine(M, l, RS, !!wPl, false, wPl ? null : ALC[l.t]) + hitLine(l, RS); if (wNames) lay += nameTag(l, RS); });
      wBS = ballStats(M, L.filter(teamOk), s0, RS[1]);
      lay += ballLayer(M, wBS, null);
      below += secBalls(M, wBS, s0) + startStats(M, L.filter(teamOk), s0, RS[1]);
    } else if (wAll) {
      L.forEach((l) => { if (!teamOk(l) || !inR(l)) return; vis.push(l); lay += lifeLine(M, l, R, false, true, ALC[l.t]) + hitLine(l, R); });
    } else mine.forEach((l) => {
      if (!pOn(l.c1 + '|' + l.c2) || !inR(l)) return; vis.push(l); const sl = wLife === l.i;
      lay += lifeLine(M, l, R, sl) + hitLine(l, R);
      const P = l.P.filter((q) => q[0] >= R[0] && q[0] <= R[1] && inMap(g2i([q[1], q[2]]))); if (P.length < 2) return; const I = P.map((q) => g2i([q[1], q[2]]));
      lay += `<circle cx="${I[0][0].toFixed(1)}" cy="${I[0][1].toFixed(1)}" r="9" fill="${ALC[l.t]}" stroke="#fff" stroke-width="3"><title>${clk(M, P[0][0])} · Start</title></circle>`;
      if (wNames) { const e = I[I.length - 1]; lay += `<text x="${(e[0] + 10).toFixed(1)}" y="${(e[1] - 10).toFixed(1)}" font-size="16" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke" pointer-events="none">${esc([l.c1, l.c2].filter(Boolean).join(' + '))} ${clk(M, P[P.length - 1][0])}</text>`; }
      l.F.forEach((f) => { if (f[0] < R[0] || f[0] > R[1]) return; const p = g2i([f[2], f[3]]); if (!inMap(p)) return; const tg = x.pl[f[4]]; lay += `<text x="${p[0].toFixed(1)}" y="${(p[1] + 9).toFixed(1)}" text-anchor="middle" font-size="26">⚔️<title>${clk(M, f[0])}–${clk(M, f[1])}${tg ? ' · ' + esc(tg[0]) : ''}</title></text>`; });
      if (l.wiped && l.b <= R[1]) { const e = I[I.length - 1]; lay += `<text x="${e[0].toFixed(1)}" y="${(e[1] + 12).toFixed(1)}" text-anchor="middle" font-size="34">💀</text>`; }
    });
    if (wArkL) lay += carryLayer(M, R);
    if (wTp && !wStart) lay += tpLayer(M, (P) => (wPl && !wAll ? P[0] === wPl : !mAl || P[1] === mAl));
    let afkA = null; if (wAfk) { afkA = afkList(M, wAll || wStart || !wPl ? L.filter((l) => (wPl && !wAll ? l.n === wPl : teamOk(l))) : vis, R); lay += afkLayer(M, afkA); }
    const pb = pbT != null ? `<g data-aoo-pbl>${pbLayer(M, pbT)}</g>` : '<g data-aoo-pbl></g>';
    const em = Math.ceil(end / 60);
    const spdSel = `<select data-aoo-wpbspd class="rounded-md bg-ink-950 border border-ink-700 px-1.5 py-1 text-xs">${[0.1, 0.5, 1, 2, 5].map((v) => `<option value="${v}" ${wPbSpd === v ? 'selected' : ''}>×${String(v).replace('.', ',')}</option>`).join('')}</select>`;
    const tg = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${l}</button>`;
    const ctl = `<div class="flex flex-wrap items-center gap-2">
        ${tg('data-aoo-wstart', wStart, W.startBtn)}${tg('data-aoo-wall', wAll, W.allRoutes)}${teamChips(M, W)}
        ${wAll ? '' : plSelect('data-aoo-wpl', M, wPl, W.pick, 'data-aoo-wplclr')}</div>
      <div class="flex flex-wrap items-center gap-1.5">${tg('data-aoo-wnames', wNames, R3.names)}${tg('data-aoo-wtp', wTp, R3.tps)}${tg('data-aoo-warkl', wArkL, '🏺 ' + R4.carry)}${tg('data-aoo-wafk', wAfk, R4.afk)}
        ${wAfk ? `<label class="text-[11px] text-slate-300">${R4.afkS} <input type="number" min="5" max="600" step="5" value="${wAfkS}" data-aoo-wafks class="w-16 rounded-md bg-ink-950 border border-ink-700 px-1.5 py-0.5 text-xs tabular-nums"></label>${tg('data-aoo-wafkg', wAfkG, R4.afkG)}` : ''}
        ${wStart ? `<label class="text-xs text-slate-300">${R3.startMin} ${sel('data-aoo-wstartmin', [3, 5, 10, 15].map((v) => [String(v), v + ' ' + W.min]), String(wStartMin))}</label>${isLead ? tg('data-aoo-wball', wBallEdit, wBallEdit ? R4.ballDone : R4.ballNew) : ''}` : ''}</div>
      ${!wAll && !wStart && pairs.length ? `<div class="flex flex-wrap items-center gap-1">${tg('data-aoo-wpairall', !wPairs, R3.pairsAll)}${pairs.map((k) => { const [c1, c2] = k.split('|'); return `<button type="button" data-aoo-wpair="${esc(k)}" aria-pressed="${!!wPairs && wPairs.includes(k)}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold" translate="no">${esc([c1, c2].filter(Boolean).join(' + ') || '?')}</button>`; }).join('')}${wPairs && !wPairs.length ? `<span class="text-[11px] text-amber-300">👆 ${R3.pairsHint}</span>` : ''}</div>` : ''}
      ${wStart && wBallEdit ? `<div class="text-[11px] text-violet-300">🟣 ${R4.ballHint}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2 text-xs text-slate-300">⏱️ ${W.range}: <b class="tabular-nums text-white">${clk(M, R[0])}–${clk(M, R[1])}</b>
        ${wPl && !wAll && !wStart ? tg('data-aoo-wrngpl', wRngPl, wRngPl ? R3.rngPl : R3.rngAll) : ''}
        ${wStart || (wPl && wRngPl) ? '' : `<input type="range" min="0" max="${em}" value="${Math.floor(R[0] / 60)}" data-aoo-wt0 class="w-24 accent-amber-400"><input type="range" min="0" max="${em}" value="${Math.ceil(R[1] / 60)}" data-aoo-wt1 class="w-24 accent-amber-400">`}
        <button type="button" data-aoo-wplay class="px-2.5 py-1 rounded-md border border-gold-500/60 text-gold-200 font-semibold">${pbTimer ? W.pause : W.play}</button>${spdSel}
        ${wPl ? tg('data-aoo-wpbonly', !wPbOnly, R4.showAll) : ''}
        <input type="range" min="${R[0]}" max="${R[1]}" step="2" value="${pbT != null ? Math.max(R[0], Math.min(R[1], pbT)) : R[0]}" data-aoo-wpbt class="w-40 accent-sky-400"></div>`;
    // Info zum angetippten Punkt / Marsch
    let info = '';
    const desc = (l) => { let d = 0, ft = 0; for (let k = 1; k < l.P.length; k++) { const s_ = Math.hypot(l.P[k][1] - l.P[k - 1][1], l.P[k][2] - l.P[k - 1][2]); if (s_ < 150) d += s_; } l.F.forEach((f) => { ft += Math.max(2, f[1] - f[0]); });
      const tr0 = (l.P.find((q) => q[3] != null) || [])[3], tr1 = l.P[l.P.length - 1][3]; return { d: Math.round(d), ft: Math.round(ft), tr0, tr1 }; };
    const one = L.find((l) => l.i === (wInfo != null ? wInfo.i : wLife));
    if (one) { const d = desc(one), q = wInfo && wInfo.s != null ? lifeAt(one, wInfo.s) : null;
      info = `<div class="panel rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          <div class="col-span-2 sm:col-span-4 flex justify-between gap-2"><span class="font-display text-gold-300" translate="no">🧭 <span style="color:${ALC[one.t]}">${esc(one.n)}</span> · ${esc([one.c1, one.c2].filter(Boolean).join(' + '))} · ${W.roles[roleOf(M, one.pl, one.c1)] || ''}</span><button type="button" data-aoo-winfox class="text-slate-400 hover:text-red-300">✖</button></div>
          ${q ? `<div class="col-span-2 sm:col-span-4 text-sky-300">${R3.at} ${clk(M, wInfo.s)}: ${q[2] != null ? short(q[2]) + ' ' + W.troops : ''}</div>` : ''}
          <div><span class="text-slate-400">${W.start}–${W.end}</span><div class="text-white tabular-nums">${clk(M, one.a)}–${clk(M, one.b)}</div></div><div><span class="text-slate-400">${W.dur}</span><div class="text-white tabular-nums">${Math.round((one.b - one.a) / 60 * 10) / 10} ${W.min}</div></div>
          <div><span class="text-slate-400">${W.dist}</span><div class="text-white tabular-nums">${fmt(d.d)} ${W.tiles}</div></div><div><span class="text-slate-400">${W.speedU}</span><div class="text-white tabular-nums">${one.sp || '–'}</div></div>
          <div><span class="text-slate-400">${W.fightT}</span><div class="text-white tabular-nums">${Math.round(d.ft / 6) / 10} ${W.min} · ${one.F.length} ${W.fights}</div></div><div><span class="text-slate-400">${W.troops}</span><div class="text-white tabular-nums">${d.tr0 != null ? short(d.tr0) : '–'} → ${d.tr1 != null ? short(d.tr1) : '–'}</div></div>
          <div class="col-span-2"><span class="text-slate-400">Status</span><div class="${one.wiped ? 'text-red-300' : 'text-emerald-300'}">${one.wiped ? W.wiped : W.alive}</div></div>
          ${one.n !== wPl ? `<div class="col-span-2 sm:col-span-4"><button type="button" data-aoo-wcardlines="${esc(one.n)}" class="px-2 py-1 rounded-md border border-ink-600 hover:text-gold-300">🧭 ${esc(one.n)}</button></div>` : ''}</div>`; }
    if (!wAll && !wStart && wPl) {
      const ls = mine.slice().sort((a, b) => a.a - b.a);
      info += `<div class="panel rounded-2xl p-2"><div class="text-[10px] uppercase tracking-wider text-slate-500 px-1">${W.lives} (${ls.length})</div><div class="max-h-64 overflow-y-auto space-y-0.5 mt-1">${ls.map((l) => { const tr0 = (l.P.find((q) => q[3] != null) || [])[3], tr1 = l.P[l.P.length - 1][3];
        return `<button type="button" data-aoo-wlife="${l.i}" class="w-full grid grid-cols-[6.5rem_1fr_auto] gap-2 text-left text-[11px] rounded px-2 py-1 ${wLife === l.i ? 'bg-gold-500/15 border border-gold-500/50' : 'bg-ink-950/60 hover:bg-ink-800'}"><span class="tabular-nums text-slate-400">${clk(M, l.a)}–${clk(M, l.b)}</span><span class="truncate" translate="no">${pOn(l.c1 + '|' + l.c2) ? '👁 ' : ''}${esc([l.c1, l.c2].filter(Boolean).join(' + '))}</span><span class="tabular-nums ${l.wiped ? 'text-red-300' : 'text-slate-300'}">${tr0 != null ? short(tr0) : '–'} → ${tr1 != null ? short(tr1) : '–'}${l.wiped ? ' 💀' : ''} · ⚔️${l.F.length}</span></button>`; }).join('')}</div></div>`;
    }
    return `${ctl}<div class="panel rounded-2xl p-1.5 overflow-hidden" data-aoo-wsvg>${wMapSvg(lay + pb)}</div><div class="text-[10px] text-slate-500">${W.legend} · ${W.pbInfo}</div>${info}${afkA ? secAfk(M, afkA) : ''}${wArkL ? secCarry(M) : ''}${below}${wTp || wStart ? secTp(M) : ''}`;
  }

  // ---------- 🧱 Filling ----------
  function fillData(M) { return (M.bev || []).filter((r) => /18|join/i.test(String(r[3]))); }
  const bLane = (bid) => { const b = bid && bById(bid); return b ? imgZone(b.x, b.y) : null; };
  function secFillTot(M, W) {
    const B = fillData(M); const T_ = M.al.map((a) => { const R = B.filter((r) => r[6] === a.tag); return [R.length, R.reduce((s, r) => s + (r[8] || 0), 0)]; });
    const lane = {}; B.forEach((r) => { const z = bLane(r[2]); if (z == null) return; const o = (lane[z] = lane[z] || [0, 0]); o[tIdx(M, r[6])] += r[8] || 0; });
    const lm = Math.max(1, ...Object.values(lane).map((v) => Math.max(v[0], v[1])));
    return panel('🧱 ' + W.fillTot, `<div class="grid grid-cols-2 gap-2">${M.al.map((a, i) => `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${ALC[i]}"><b style="color:${ALC[i]}">${esc(a.tag)}</b><div class="font-display text-2xl tabular-nums text-white">${short(T_[i][1])}</div><div class="text-[11px] text-slate-400">${T_[i][0]} ${W.fills}</div></div>`).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.fillLane}</div><div class="space-y-1 mt-1">${[5, 4, 3, 2, 1].filter((z) => lane[z]).map((z) => `<div class="grid grid-cols-[2.6rem_1fr] gap-2 items-center"><b class="font-display text-gold-200">${ZNAME[z]}</b><div class="space-y-0.5">${[0, 1].map((i) => `<div class="flex items-center gap-2 text-[11px]"><div class="h-2.5 rounded" style="width:${Math.round((lane[z][i] / lm) * 65)}%;min-width:${lane[z][i] ? 3 : 0}px;background:${ALC[i]}"></div><span class="tabular-nums text-slate-300">${short(lane[z][i])}</span></div>`).join('')}</div></div>`).join('')}</div>`);
  }
  function secFillRank(M, W) {
    const q = mQ.trim().toLowerCase(), B = fillData(M).filter((r) => (!mAl || r[6] === mAl) && (!q || String(r[5]).toLowerCase().includes(q)));
    const S = {}; B.forEach((r) => { const o = (S[r[5]] = S[r[5]] || { n: r[5], tag: r[6], c: 0, tr: 0 }); o.c++; o.tr += r[8] || 0; });
    const top = Object.values(S).sort((a, b) => b.tr - a.tr); const R3 = WX3();
    const row1 = (o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><button type="button" data-aoo-wcardgo="${esc(o.n)}" class="truncate text-left font-bold hover:underline" style="color:${alCol(M, o.tag)}" translate="no">${esc(o.n)}</button><span class="tabular-nums text-slate-300">${o.c}${W.times} · ${short(o.tr)}</span></div>`;
    const cols = M.al.filter((a) => !mAl || a.tag === mAl);
    return fold('🏅 ' + W.fillSum, `<div class="text-[11px] text-slate-400 mb-1">${W.fillD}</div>${top.length ? `<div class="grid ${cols.length > 1 ? 'sm:grid-cols-2' : ''} gap-3">${cols.map((a) => { const L = top.filter((o) => o.tag === a.tag); return `<div><div class="flex justify-between text-xs font-bold mb-1" style="color:${alCol(M, a.tag)}"><span>${esc(a.tag)}</span><span class="tabular-nums">${R3.sum} ${short(L.reduce((p, o) => p + o.tr, 0))}</span></div><div class="space-y-0.5">${L.map(row1).join('')}</div></div>`; }).join('')}</div>` : `<div class="text-xs text-slate-500">${W.none}</div>`}`, true);
  }
  function secFillB(M, W) {
    const q = mQ.trim().toLowerCase(), B = fillData(M).filter((r) => (!mAl || r[6] === mAl) && (!q || String(r[5]).toLowerCase().includes(q)));
    const G = {}; B.forEach((r) => { const k = r[2] || String(r[1]).split(' / ').pop(); const g = (G[k] = G[k] || { bid: r[2], nm: String(r[1]).split(' / ').pop(), P: {}, tr: 0, c: 0 }); g.tr += r[8] || 0; g.c++; const p = (g.P[r[5]] = g.P[r[5]] || { n: r[5], tag: r[6], c: 0, tr: 0, pr: {} }); p.c++; p.tr += r[8] || 0; if (r[7]) p.pr[r[7]] = (p.pr[r[7]] || 0) + 1; });
    const ord = (g) => { const b = g.bid && bById(g.bid); return b ? BLD.indexOf(b) : 999; };
    return fold('🏛️ ' + W.fillB, `<div class="space-y-2">${Object.values(G).sort((a, b) => ord(a) - ord(b)).map((g) => { const b = g.bid && bById(g.bid);
      return `<div class="rounded-xl bg-ink-950/60 p-2"><div class="flex justify-between text-[11px]"><b class="text-slate-100">${b ? esc(bName(b, T())) : esc(g.nm)}${b ? ` <span class="text-slate-500">${zn(imgZone(b.x, b.y))}</span>` : ''}</b><span class="tabular-nums text-slate-400">${g.c}${W.times} · ${short(g.tr)}</span></div>
        ${(() => { const cols = M.al.filter((a) => !mAl || a.tag === mAl); const R1 = (p) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px]"><span class="truncate"><b style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</b> <span class="text-slate-400" translate="no">${Object.entries(p.pr).sort((a, b) => b[1] - a[1]).map(([k, n]) => esc(k) + (n > 1 ? ` ×${n}` : '')).join(' · ')}</span></span><span class="tabular-nums text-slate-300">${p.c}${W.times} · ${short(p.tr)}</span></div>`; return `<div class="mt-1 grid ${cols.length > 1 ? 'sm:grid-cols-2' : ''} gap-2">${cols.map((a) => { const Ps = Object.values(g.P).filter((p) => p.tag === a.tag).sort((x1, x2) => x2.tr - x1.tr); return `<div><div class="flex justify-between text-[10px] font-bold" style="color:${alCol(M, a.tag)}"><span>${esc(a.tag)}</span><span class="tabular-nums">${WX3().sum} ${short(Ps.reduce((q1, p) => q1 + p.tr, 0))}</span></div><div class="space-y-0.5">${Ps.map(R1).join('') || '<div class="text-[11px] text-slate-500">–</div>'}</div></div>`; }).join('')}</div>`; })()}</div>`; }).join('') || `<div class="text-xs text-slate-500">${W.none}</div>`}</div>`, false);
  }
  function mFillHtml(M, W) {
    return `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}<input data-aoo-mq value="${esc(mQ)}" placeholder="${MX().search}" class="flex-1 min-w-[9rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"></div>${secFillTot(M, W)}${secFillRank(M, W)}${secFillB(M, W)}`;
  }

  // ---------- 👥 Spieler-Karte ----------
  function pSum(M, n) {
    const x = M.x, P = mPlayers(M).find((p) => p.n === n); if (!P) return null;
    const o = { n, tag: P.tag, pts: P.pts, kw: P.kw, fills: 0, fillTr: 0, sad: null, fresh: null, late: null, idle: null, mid: null, afk: null };
    fillData(M).filter((r) => r[5] === n).forEach((r) => { o.fills++; o.fillTr += r[8] || 0; });
    if (x) { const pi = x.pl.findIndex((p) => p[0] === n); if (pi >= 0) { o.pi = pi; o.sad = x.sadP[pi]; o.fresh = x.freshP[pi]; o.late = x.lateP[pi]; o.idle = (x.idleP[pi] || [0])[0]; const sv = wFi; wFi = -1; const r = midAgg(M).rows.find((q) => q.pl === pi); wFi = sv; if (r) { o.mid = r.v[9]; o.afk = r.v[3]; o.midRow = r; } } }
    return o;
  }
  function mCardHtml(M, W, X) {
    const names = mPlayers(M).map((p) => p.n).filter(Boolean).sort((a, b) => String(a || '').localeCompare(String(b || '')));
    const head = `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}${plSelect('data-aoo-wcard', M, wCard, W.cardPick, 'data-aoo-wcardclr')}
      <div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700"><button type="button" data-aoo-wcardall="0" aria-pressed="${!wCardAll}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${W.cardThis}</button><button type="button" data-aoo-wcardall="1" aria-pressed="${wCardAll}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${W.cardAll}</button></div></div>`;
    if (!wCard || !names.includes(wCard)) {
      const list = `<div class="panel rounded-2xl p-2"><div class="grid sm:grid-cols-3 gap-1">${mPlayers(M).sort((a, b) => String(a.tag || '').localeCompare(String(b.tag || '')) || String(a.n || '').localeCompare(String(b.n || ''))).map((p) => `<button type="button" data-aoo-wcardgo="${esc(p.n)}" class="text-left text-[11px] rounded bg-ink-950/60 px-2 py-1 hover:bg-ink-800 truncate" style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</button>`).join('')}</div></div>`;
      return `${head}<div class="text-xs text-slate-400">${W.cardNone}</div>${list}`;
    }
    if (wCardAll) {
      const R = (mList || []).filter((m) => m.kind !== 'own').map((m) => [m, pSum(m, wCard)]).filter(([, s]) => s);
      return `${head}${panel(`👤 <span translate="no">${esc(wCard)}</span>`, `<div class="overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1">Match</th><th class="px-1.5 text-right">${X.pts}</th><th class="px-1.5 text-right">${W.cScore} ${W.tMid}</th><th class="px-1.5 text-right">${W.cAfk}</th><th class="px-1.5 text-right">${W.fills}</th><th class="px-1.5 text-right">${W.sadL}</th><th class="px-1.5 text-right">${W.lateN}</th><th class="px-1.5 text-right">${W.idleN}</th></tr></thead>
        <tbody>${R.map(([m, s]) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1"><button type="button" data-aoo-msel="${esc(m.id)}" class="hover:text-gold-300">${esc(m.date)} · ${m.al.map((a) => esc(a.tag)).join(' vs ')}</button></td><td class="px-1.5 text-right tabular-nums">${fmt(s.pts || 0)}</td><td class="px-1.5 text-right tabular-nums">${s.mid != null ? `<b style="color:${scCol(s.mid)}">${s.mid}</b>` : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.afk != null ? s.afk + '%' : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.fills} · ${short(s.fillTr)}</td><td class="px-1.5 text-right tabular-nums">${s.sad != null ? s.sad : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.late != null ? s.late : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.idle != null ? Math.round(s.idle / 60) + ' ' + W.min : '–'}</td></tr>`).join('')}</tbody></table></div>`)}`;
    }
    const s = pSum(M, wCard), x = M.x, P = mPlayers(M).find((p) => p.n === wCard);
    const tile = (l, v) => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-400">${l}</div><div class="text-sm font-bold text-white tabular-nums">${v}</div></div>`;
    const L = lives(M).filter((l) => l.n === wCard); const pr = {}; L.forEach((l) => { const k = [l.c1, l.c2].filter(Boolean).join(' + '); const o = (pr[k] = pr[k] || { n: 0, w: 0, sp: l.sp, r: roleOf(M, l.pl, l.c1) }); o.n++; if (l.wiped) o.w++; });
    const c = M.cmd.find((r) => r[0] === wCard); const rgPairs = c && x ? (c[7] || []).filter((pq) => { const c1 = String(pq[0]).split(' + ')[0]; const r = roleOf(M, s.pi, c1); return r === 'r' || r === 'g'; }) : [];
    const fills = fillData(M).filter((r) => r[5] === wCard); const reps = M.rep.filter((r) => r[3] === wCard);
    const midR = s.midRow; const nt = isLead && NOTES[M.id] && NOTES[M.id].p && NOTES[M.id].p[wCard];
    return `${head}${panel(`👤 <span translate="no" style="color:${alCol(M, s.tag)}">${esc(wCard)}</span> <span class="text-xs text-slate-400">${esc(s.tag)}</span>`, `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${tile(X.pts, fmt(s.pts || 0))}${tile(X.kw, short(s.kw || 0))}${tile(W.cScore + ' ' + W.tMid, s.mid != null ? s.mid : '–')}${tile(W.cAfk, s.afk != null ? s.afk + '%' : '–')}${tile(W.fills, `${s.fills} · ${short(s.fillTr)}`)}${tile(W.fresh + ' / ' + W.sadL, `${s.fresh != null ? s.fresh : '–'} / ${s.sad != null ? s.sad : '–'}`)}${tile(W.lateN, s.late != null ? s.late + '×' : '–')}${tile(W.idleN, s.idle != null ? Math.round(s.idle / 60) + ' ' + W.min : '–')}</div>
      ${x ? `<div class="mt-2"><button type="button" data-aoo-wcardlines="${esc(wCard)}" class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${W.toLines}</button></div>` : ''}
      ${nt ? `<div class="mt-2 rounded-lg bg-amber-500/10 border border-amber-500/30 p-2 text-[11px] whitespace-pre-wrap">📝 ${esc(nt)}</div>` : ''}`)}
      ${Object.keys(pr).length ? panel('🐎 ' + W.marches, `<div class="space-y-0.5">${Object.entries(pr).sort((a, b) => b[1].n - a[1].n).map(([k, o]) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span translate="no">${esc(k)} <span class="text-slate-500">${W.roles[o.r] || ''}</span></span><span class="tabular-nums text-slate-300">${o.n}× · 💀${o.w} · ${W.speedU} ${o.sp || '–'}</span></div>`).join('')}</div>`) : ''}
      ${midR ? panel('🎯 ' + W.midRows, `<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">${tile(W.cArr, midR.v[1] != null ? clk(M, midR.v[1]) : '–')}${tile(W.cDiff, midR.v[2] != null ? (midR.v[2] > 0 ? '+' : '') + midR.v[2] + 's' : '–')}${tile(W.cKills, midR.v[5])}${tile(W.cSw, midR.v[6])}${tile(W.cAoe, midR.v[7] != null ? midR.v[7] + '%' : '–')}</div>`) : ''}
      ${rgPairs.length ? panel('🛡️ ' + W.gearRG, rgPairs.map((pq) => `<div class="mb-1"><div class="text-[11px] text-slate-300" translate="no">${esc(pq[0])}</div><div class="flex flex-wrap gap-1">${(pq[1] || []).map(gearDia).join('')}</div></div>`).join('')) : ''}
      ${fills.length ? fold(`🧱 ${W.tFill} (${fills.length})`, `<div class="space-y-0.5">${fills.map((r) => { const b = r[2] && bById(r[2]); return `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate">${b ? esc(bName(b, T())) : esc(String(r[1]).split(' / ').pop())} <span class="text-slate-500" translate="no">${esc(r[7] || '')}</span></span><span class="tabular-nums">${short(r[8])}</span></div>`; }).join('')}</div>`, false) : ''}
      ${reps.length ? fold(`📜 ${W.reports} (${reps.length})`, `<div class="space-y-0.5">${reps.map((r) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate">${esc(r[1] || '')} <span class="text-slate-500" translate="no">${esc([r[5], r[7]].filter(Boolean).join(' + '))}</span></span><span class="tabular-nums">${r[18] ? short(r[18]) : ''}</span></div>`).join('')}</div>`, false) : ''}`;
  }

  // ---------- 📝 Notiz (nur Leitung) ----------
  const noteId = (id) => (String(id).startsWith(KD + '_') ? String(id) : KD + '_' + id);   // Kingdom vorne → Rechte je Kingdom
  async function loadNote(id) {
    if (!isLead || NOTES[id]) return; NOTES[id] = { t: '', p: {}, st: 'load' };
    const sb = db(); if (!sb) return;
    try { const r = await sb.from('aoo_notes').select('data,updated_at').eq('id', noteId(id)).maybeSingle(); if (r.error) throw r.error; const d = (r.data && r.data.data) || {}; NOTES[id] = { t: d.t || '', p: d.p || {}, st: 'ok', at: r.data ? r.data.updated_at : null }; noteNoTable = false; }
    catch (e) { const msg = String(e && (e.message || e.code) || e); if (/aoo_notes|42P01|does not exist|schema cache/i.test(msg)) noteNoTable = true; NOTES[id].st = 'err'; }
    if (mTab === 'note' || mTab === 'pl') render();
  }
  async function saveNote(id) {
    const N = NOTES[id]; if (!N) return; clearTimeout(noteTimer); const sb = db(); if (!sb) return;
    N.st = 'saving'; paintNote(id);
    try { const r = await sb.from('aoo_notes').upsert({ id: noteId(id), data: { t: N.t, p: N.p }, updated_at: new Date().toISOString(), updated_by: window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null }); if (r.error) throw r.error; N.st = 'ok'; N.at = new Date().toISOString(); noteNoTable = false; }
    catch (e) { const msg = String(e && (e.message || e.code) || e); if (/aoo_notes|42P01|does not exist|schema cache/i.test(msg)) noteNoTable = true; N.st = 'err'; }
    paintNote(id);
  }
  function paintNote(id) {
    const el = rootEl && rootEl.querySelector('[data-aoo-wnst]'); if (!el) return; const N = NOTES[id] || {}, W = WX();
    el.textContent = noteNoTable ? W.noteTable : N.st === 'saving' ? W.saving : N.st === 'dirty' || N.st === 'err' ? W.unsaved : N.at ? W.saved(new Date(N.at).toLocaleTimeString(lang() === 'de' ? 'de-DE' : 'en-GB', { hour: '2-digit', minute: '2-digit' })) : '';
    el.className = 'text-xs ' + (N.st === 'dirty' || N.st === 'err' || noteNoTable ? 'text-amber-300' : 'text-slate-400');
  }
  const noteText = (M) => { const N = NOTES[M.id] || { t: '', p: {} }; const W = WX(); return `${M.title || M.al.map((a) => a.tag).join(' vs ')} (${M.date})\n\n${N.t || ''}${Object.keys(N.p || {}).filter((k) => N.p[k]).length ? `\n\n— ${W.notePl} —\n` + Object.entries(N.p).filter(([, v]) => v).map(([k, v]) => `• ${k}: ${v}`).join('\n') : ''}`; };
  function mNoteHtml(M, W) {
    if (!isLead) return ''; loadNote(M.id); const N = NOTES[M.id] || { t: '', p: {} };
    const names = mPlayers(M).map((p) => p.n).filter(Boolean).sort((a, b) => String(a || '').localeCompare(String(b || '')));
    const withNote = Object.entries(N.p || {}).filter(([, v]) => v);
    return `<div class="panel rounded-2xl p-3 sm:p-4 space-y-2"><div class="flex flex-wrap items-center justify-between gap-2"><div class="font-display text-lg text-gold-300">📝 ${W.noteT}</div><div class="flex items-center gap-2"><span data-aoo-wnst class="text-xs text-slate-400"></span>
        <button type="button" data-aoo-wnsave class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">${W.save}</button><button type="button" data-aoo-wncopy class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${W.copy}</button></div></div>
      <div class="text-[10px] text-slate-500">🔒 ${W.noteOnly}</div>
      <textarea data-aoo-wnote rows="10" class="w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-2 text-sm">${esc(N.t || '')}</textarea>
      <div class="font-display text-gold-300 pt-1">👤 ${W.notePl}</div>
      <div>${plSelect('data-aoo-wnp', M, wNoteP, W.notePick, 'data-aoo-wnpclr')}</div>
      ${wNoteP ? `<textarea data-aoo-wnpt rows="3" class="w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-2 text-sm">${esc((N.p || {})[wNoteP] || '')}</textarea>` : ''}
      ${withNote.length ? `<div class="space-y-0.5">${withNote.map(([k, v]) => `<button type="button" data-aoo-wnpgo="${esc(k)}" class="w-full text-left text-[11px] rounded bg-ink-950/60 px-2 py-1 hover:bg-ink-800"><b translate="no">${esc(k)}</b>: <span class="text-slate-300">${esc(String(v).slice(0, 120))}</span></button>`).join('')}</div>` : ''}</div>`;
  }

  function secMvp(M) {
    const X = MX(), P = mPlayers(M); const best = (k, ic, l) => { const p = P.slice().sort((a, b) => b[k] - a[k])[0]; return p && p[k] ? `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-400">${ic} ${l}</div><div class="text-sm font-bold truncate" style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</div><div class="text-[11px] text-slate-300 tabular-nums">${short(p[k])}</div></div>` : ''; };
    return panel('🏅 ' + X.mvp, `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${best('pts', '⭐', X.pts)}${best('kw', '⚔️', X.kw)}${best('kp', '💀', X.kp)}${best('fights', '🥊', X.fights)}${best('heal', '💚', X.heal)}${best('marches', '🐎', X.marches)}</div>`);
  }
  // ---------- ⭐ My Overview ----------
  const MYW = () => { const W = WX(); return [
    ['score', '📈 ' + W.score, (M) => secScore(M, W)], ['ark', '🏺 ' + W.arkT, (M) => secArk(M, W)],
    ['midCards', '🎯 ' + W.overall, (M) => (M.x && (M.x.mid.fights || []).length ? `${fightChips(M, W)}${secMidCards(M, W)}` : noX(W))], ['midHits', '🎯 ' + W.hitsMin, (M) => (M.x ? secMidHits(M, W) : noX(W))],
    ['midTr', '🪖 ' + W.midTr, (M) => (M.x ? secMidTroops(M, W) : noX(W))], ['midPl', '👥 ' + W.plTable, (M) => (M.x && (M.x.mid.fights || []).length ? secMidPlayers(M, W) : noX(W))],
    ['skills', '✨ ' + W.skills, (M) => secSkillTl(M, W)], ['bld', '🏛️ ' + W.bldTl, (M) => secBldTl(M, W)],
    ['lanes', '🛣️ ' + W.lanes, (M) => (M.x ? secLanes(M, W) : noX(W))], ['sad', '😢 ' + W.sad, (M) => (M.x ? secSadChart(M, W) : noX(W))], ['sadPl', '👥 ' + W.sad + ' · ' + W.perPl, (M) => (M.x ? secSadList(M, W) : noX(W))],
    ['pairs', '🧭 ' + W.pairsTop, (M) => (M.x ? secPairs(M, W) : noX(W))], ['speed', '🏇 ' + W.speed, (M) => (M.x ? secSpeed(M, W) : noX(W))],
    ['late', '⏰ ' + W.lateT, (M) => (M.x ? secLate(M, W) : noX(W))], ['om', '⚖️ ' + W.omT, (M) => (M.x ? secOM(M, W) : noX(W))], ['rot', '🔄 ' + W.rotT, (M) => (M.x ? secRot(M, W) : noX(W))], ['idle', '💤 ' + W.idleT, (M) => (M.x ? secIdle(M, W) : noX(W))],
    ['fillTot', '🧱 ' + W.fillTot, (M) => secFillTot(M, W)], ['fillRank', '🏅 ' + W.fillSum, (M) => secFillRank(M, W)], ['fillB', '🏛️ ' + W.fillB, (M) => secFillB(M, W)],
    ['mvp', '🏅 MVP', (M) => secMvp(M)],
    ['note', '📝 ' + W.tNote, (M) => (isLead ? panel('📝 ' + W.tNote, `<div class="text-[11px] whitespace-pre-wrap text-slate-300">${esc(noteText(M))}</div>`) : '')]
  ]; };
  const MY_DEF = [['midCards', 'f'], ['score', 'h'], ['ark', 'h'], ['late', 'f'], ['fillTot', 'h'], ['sad', 'h']];
  async function loadMy() {
    if (myLay) return; myLay = (st && st.ovDef) || MY_DEF; try { const l = JSON.parse(LS.get('aoo_my', 'null')); if (Array.isArray(l)) myLay = l; } catch (e) { /* egal */ }
    const sb = db(), me = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null; if (!sb || !me) return;
    try { const r = await sb.from('aoo_prefs').select('data').eq('user_id', me).maybeSingle(); if (!r.error && r.data && Array.isArray(r.data.data && r.data.data.my)) { myLay = r.data.data.my; if (mTab === 'my') render(); } } catch (e) { /* egal */ }
  }
  async function saveMy(asDef) {
    LS.set('aoo_my', JSON.stringify(myLay)); const W = WX();
    if (asDef && isLead && st) { st.ovDef = myLay; changed(); }
    const sb = db(), me = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null;
    if (sb && me) { try { const r = await sb.from('aoo_prefs').upsert({ user_id: me, data: { my: myLay } }); myMsg = r.error ? '⚠️ ' + r.error.message : W.mySaved; } catch (e) { myMsg = '⚠️ ' + e.message; } } else myMsg = W.mySaved;
    render();
  }
  function mMyHtml(M, W) {
    loadMy(); const R = MYW(), lay = myLay || MY_DEF;
    const tool = `<div class="flex flex-wrap items-center gap-2"><button type="button" data-aoo-myedit class="px-2.5 py-1 rounded-md border border-gold-500/60 text-gold-200 text-xs font-semibold">${myEdit ? W.myDone : W.myEdit}</button>
      ${myEdit ? `<select data-aoo-myadd class="rounded-md bg-ink-950 border border-ink-700 px-1.5 py-1 text-xs"><option value="">${W.myAdd}</option>${R.filter(([k]) => !lay.some((q) => q[0] === k)).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select>
        <button type="button" data-aoo-mysave class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">${W.mySave}</button>${isLead ? `<button type="button" data-aoo-mydef class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${W.myDef}</button>` : ''}` : ''}<span class="text-xs text-slate-400">${esc(myMsg)}</span></div>`;
    if (!lay.length) return `${tool}<div class="panel rounded-2xl p-4 text-sm text-slate-400">${W.myEmpty}</div>`;
    return `${tool}<div class="grid gap-3 lg:grid-cols-2">${lay.map(([k, w], i) => { const d = R.find((q) => q[0] === k); if (!d) return ''; let html = ''; try { html = d[2](M); } catch (e) { html = `<div class="text-xs text-red-300">${esc(e.message)}</div>`; }
      return `<div class="${w === 'f' ? 'lg:col-span-2' : ''} space-y-2 min-w-0">${myEdit ? `<div class="flex items-center gap-1 text-xs"><b class="text-gold-200 flex-1 truncate">${esc(d[1])}</b><button type="button" data-aoo-mymv="${i}|-99" class="px-1.5 rounded border border-ink-600">⏫</button><button type="button" data-aoo-mymv="${i}|-1" class="px-1.5 rounded border border-ink-600">⬆️</button><button type="button" data-aoo-mymv="${i}|1" class="px-1.5 rounded border border-ink-600">⬇️</button><button type="button" data-aoo-mymv="${i}|99" class="px-1.5 rounded border border-ink-600">⏬</button><button type="button" data-aoo-mywd="${i}" class="px-1.5 rounded border border-ink-600">${w === 'f' ? W.half : W.full}</button><button type="button" data-aoo-myrm="${i}" class="px-1.5 rounded border border-ink-600 text-red-300">✖</button></div>` : ''}${html}</div>`; }).join('')}</div>`;
  }

  // ---------- ⚙️ Kommandanten-Liste ----------
  function cmdListHtml(W) {
    const seen = new Set(); (mList || []).forEach((m) => { if (m.x) m.x.lv.forEach((r) => { const c = cnm(m.x, r[1]); if (c) seen.add(c); }); }); Object.keys(cmdT()).forEach((k) => seen.add(k));
    const q = wCmdQ.trim().toLowerCase(); const L = [...seen].filter((n) => !q || n.toLowerCase().includes(q)).sort((a, b) => String(a || '').localeCompare(String(b || '')));
    const dis = !isLead || !st;
    const rows = L.map((n) => { const c = cmdT()[n] || {}; return `<div class="grid grid-cols-[1fr_5rem_7rem] gap-2 items-center text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" translate="no">${esc(n)}</span>
      ${sel(`data-aoo-wcmda="${esc(n)}"`, [['', W.unk], ['1', '1'], ['3', '3'], ['5', '5']], c.a ? String(c.a) : '', dis)}${sel(`data-aoo-wcmdr="${esc(n)}"`, [['', '–'], ['g', W.roles.g], ['r', W.roles.r], ['f', W.roles.f], ['x', W.roles.x]], c.r || '', dis)}</div>`; }).join('');
    return `<details class="panel rounded-2xl p-3 sm:p-4" ${wCmdOpen ? 'open' : ''} data-aoo-wcmdbox><summary class="cursor-pointer font-display text-lg text-gold-300">${W.cmdT}</summary><div class="text-[11px] text-slate-400 mt-1">${W.cmdD}</div>
      <input data-aoo-wcmdq value="${esc(wCmdQ)}" placeholder="${W.cmdQ}" class="mt-2 w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"><div class="mt-2 space-y-0.5 max-h-96 overflow-y-auto">${rows || `<div class="text-xs text-slate-500">${W.none}</div>`}</div></details>`;
  }

  // ---------- 🆚 Vergleich ----------
  function wTeamStats(M, ti) {
    const a = M.al[ti] || {}, tag = a.tag, o = {};
    o.score = a.score || 0; o.kw = a.kw || 0;
    if (M.x && (M.x.mid.fights || []).length) { const sv = wFi; wFi = -1; const A = midAgg(M); wFi = sv; const t = A.teams[ti]; o.midAll = t.all; o.eng = t.eng; o.afkS = t.afk; o.rage = t.rage; o.aoe = t.aoe; o.afkMin = Math.round(t.afkSec / 60); }
    const F = fillData(M).filter((r) => r[6] === tag); o.fills = F.length; o.fillTr = F.reduce((s, r) => s + (r[8] || 0), 0);
    const S = bldStats(M); o.caps = M.ev.filter((e) => isCap(e[2]) && e[3] === tag).length; o.lost = S.reduce((s, b) => s + (b.lost[tag] || []).length, 0); o.heldMin = Math.round(S.reduce((s, b) => s + (b.tm[tag] || 0), 0) / 60);
    if (M.x) { const x = M.x; o.marches = x.lanes.reduce((s, r) => s + r[1 + ti], 0); o.fresh = x.sad.reduce((s, r) => s + r[3 + ti], 0); o.sad = x.sad.reduce((s, r) => s + r[1 + ti], 0);
      const sp = x.speed.filter((r) => x.pl[r[0]][1] === tag).map((r) => r[3]); o.speed = sp.length ? Math.round(sp.reduce((p, q) => p + q, 0) / sp.length * 10) / 10 : null;
      o.idle = Math.round(x.pl.reduce((s, p, i) => s + (p[1] === tag ? (x.idleP[i] || [0])[0] : 0), 0) / 60); o.late = x.pl.reduce((s, p, i) => s + (p[1] === tag ? x.lateP[i] || 0 : 0), 0); }
    return o;
  }
  function wCmpHtml(W, X) {
    const L = (mList || []).filter((m) => m.kind !== 'own'); const opt = [['', W.cmpPick]].concat(L.map((m) => [m.id, `${m.date} · ${m.al.map((a) => a.tag).join(' vs ')}`]));
    const A = L.find((m) => m.id === wCmpA), B = L.find((m) => m.id === wCmpB);
    const tSel = (M, attr, v) => (M ? sel(attr, M.al.map((a, i) => [String(i), a.tag]), String(v)) : '');
    const cats = Object.keys(W.cats).map((k) => `<button type="button" data-aoo-wcmpcat="${k}" aria-pressed="${wCmpCats.includes(k)}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${W.cats[k]}</button>`).join('');
    let body = `<div class="text-xs text-slate-400">${W.cmpNo}</div>`;
    if (A && B) {
      const a = wTeamStats(A, wCmpTa), b = wTeamStats(B, wCmpTb);
      const MET = { score: [['score', lang() === 'de' ? 'Punkte' : 'Score', 1], ['kw', 'Kampfwert', 1]], mid: [['midAll', W.overall, 1], ['eng', W.eng, 1], ['rage', W.rage, 1], ['aoe', W.aoe, 1]], afk: [['afkS', W.afk, 1], ['afkMin', 'AFK ' + W.min, -1]],
        fill: [['fills', W.fills, 1], ['fillTr', W.fillTot, 1]], bld: [['caps', lang() === 'de' ? 'Eroberungen' : 'Captures', 1], ['lost', lang() === 'de' ? 'Gebäude verloren' : 'Buildings lost', -1], ['heldMin', lang() === 'de' ? 'Besitz-Minuten' : 'Owned minutes', 1]],
        lanes: [['marches', W.marches, 1]], sad: [['fresh', W.fresh, 1], ['sad', W.sadL, -1]], speed: [['speed', W.spMed, 1]], idle: [['idle', W.idleN + ' ' + W.min, -1], ['late', W.lateN, -1]] };
      const rows = wCmpCats.flatMap((c) => MET[c] || []).map(([k, l, dir]) => { const va = a[k], vb = b[k]; const d = va != null && vb != null ? vb - va : null; const good = d == null || d === 0 ? '' : (d * dir > 0 ? 'text-emerald-300' : 'text-red-300');
        return `<tr class="border-t border-ink-800"><td class="px-1.5 py-1 text-slate-300">${esc(l)}</td><td class="px-1.5 text-right tabular-nums">${va == null ? '–' : short(va)}</td><td class="px-1.5 text-right tabular-nums">${vb == null ? '–' : short(vb)}</td><td class="px-1.5 text-right tabular-nums ${good}">${d == null ? '' : (d > 0 ? '🔺 +' : d < 0 ? '🔻 ' : '= ') + short(d)}</td></tr>`; }).join('');
      const ta = A.al[wCmpTa].tag, tb = B.al[wCmpTb].tag; const pA = mPlayers(A).filter((p) => p.tag === ta).map((p) => p.n), pB = new Set(mPlayers(B).filter((p) => p.tag === tb).map((p) => p.n));
      const both = pA.filter((n) => n && pB.has(n)); const pr = both.map((n) => [n, pSum(A, n), pSum(B, n)]);
      const dv = (x_, y_, dir) => (x_ == null || y_ == null ? '' : y_ === x_ ? '' : `<span class="${(y_ - x_) * dir > 0 ? 'text-emerald-300' : 'text-red-300'}">${y_ > x_ ? '🔺' : '🔻'}</span>`);
      body = `<div class="overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1"></th><th class="px-1.5 text-right">${esc(ta)} · ${esc(A.date)}</th><th class="px-1.5 text-right">${esc(tb)} · ${esc(B.date)}</th><th class="px-1.5 text-right">Δ</th></tr></thead><tbody>${rows}</tbody></table></div>
        ${pr.length ? `<div class="font-display text-gold-300 mt-3 mb-1">👥 ${W.cmpPl} (${pr.length})</div><div class="overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1">${W.players}</th><th class="px-1.5 text-right">${W.cScore} ${W.tMid}</th><th class="px-1.5 text-right">${W.cAfk}</th><th class="px-1.5 text-right">${W.fills}</th><th class="px-1.5 text-right">${W.sadL}</th><th class="px-1.5 text-right">${W.lateN}</th></tr></thead>
          <tbody>${pr.map(([n, s, t]) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1" translate="no">${esc(n)}</td><td class="px-1.5 text-right tabular-nums">${s.mid != null ? s.mid : '–'} → ${t.mid != null ? t.mid : '–'} ${dv(s.mid, t.mid, 1)}</td><td class="px-1.5 text-right tabular-nums">${s.afk != null ? s.afk : '–'} → ${t.afk != null ? t.afk : '–'} ${dv(s.afk, t.afk, -1)}</td><td class="px-1.5 text-right tabular-nums">${s.fills} → ${t.fills} ${dv(s.fills, t.fills, 1)}</td><td class="px-1.5 text-right tabular-nums">${s.sad != null ? s.sad : '–'} → ${t.sad != null ? t.sad : '–'} ${dv(s.sad, t.sad, -1)}</td><td class="px-1.5 text-right tabular-nums">${s.late != null ? s.late : '–'} → ${t.late != null ? t.late : '–'} ${dv(s.late, t.late, -1)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
    }
    return panel('🆚 ' + W.cmpT, `<div class="grid sm:grid-cols-2 gap-2"><div class="space-y-1">${sel('data-aoo-wcmpa', opt, wCmpA, false, 'w-full')}${tSel(A, 'data-aoo-wcmpta', wCmpTa)}</div><div class="space-y-1">${sel('data-aoo-wcmpb', opt, wCmpB, false, 'w-full')}${tSel(B, 'data-aoo-wcmptb', wCmpTb)}</div></div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.cmpCats}</div><div class="flex flex-wrap gap-1 mt-1">${cats}</div><div class="mt-3">${body}</div>`);
  }

  // =====================================================================
  //  Seite
  // =====================================================================
  function kdBar() {
    const a = accInfo(), L = kdList(), K = EN() ? { kd: 'Kingdom', open: 'Open', imp: '📥 Take over old aoo/ files', lead: '✏️ Leader', view: '👁 view only' } : { kd: 'Kingdom', open: 'Öffnen', imp: '📥 Alte aoo/-Dateien übernehmen', lead: '✏️ Leader', view: '👁 nur ansehen' };
    const pick = L.length > 1 ? `<select data-aoo-kd class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-sm font-semibold text-gold-200 focus:outline-none focus:border-gold-500">${L.map((k) => `<option value="${k}" ${k === KD ? 'selected' : ''}>${K.kd} ${k}</option>`).join('')}</select>`
      : `<span class="px-2.5 py-1.5 rounded-lg border border-gold-500/40 text-sm font-semibold text-gold-200">${K.kd} ${esc(KD)}</span>`;
    return `<div class="flex flex-wrap items-center gap-2">${pick}<span class="text-[11px] ${isLead ? 'text-emerald-300' : 'text-slate-500'}">${isLead ? K.lead : K.view}</span>
      ${a.admin ? `<form data-aoo-kdopen class="flex items-center gap-1"><input name="kd" inputmode="numeric" placeholder="1234" class="w-20 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-gold-500"><button class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${K.open}</button></form>
        <button type="button" data-aoo-import class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-300 hover:text-gold-300">${K.imp}</button>` : ''}</div>`;
  }
  function render() {
    if (!rootEl) return;
    if (!KD) {
      pickKd();
      if (!KD) {
        const a = accInfo();
        rootEl.innerHTML = `<h2 class="font-display text-3xl gold-text">🏺 ${T().title}</h2>
          <div class="panel rounded-2xl p-6 text-sm text-slate-300">🏰 ${EN() ? 'No kingdom assigned – ask the admin to add your kingdom.' : 'Kein Kingdom zugewiesen – frag den Admin, dein Kingdom einzutragen.'}</div>
          ${a.admin ? `<div class="panel rounded-2xl p-4">${kdBar()}</div>` : ''}`;
        return;
      }
      checkLead(); loadState(true);
    }
    const t = T();
    const btn = (k, l) => `<button type="button" data-aoo-sub="${k}" aria-pressed="${sub === k}" class="seg-btn rounded-lg px-3 sm:px-4 py-2 text-sm font-semibold transition whitespace-nowrap">${l}</button>`;
    const W = WX(), area = sub === 'matches' ? 'watched' : 'own';
    const acard = (k, ic, ti, de) => `<button type="button" data-aoo-area="${k}" aria-pressed="${area === k}" class="text-left rounded-2xl px-4 py-3 border transition ${area === k ? 'border-gold-300 shadow-lg shadow-gold-500/20' : 'bg-ink-950/60 border-ink-700 hover:border-gold-500/60'}" ${area === k ? 'style="background:linear-gradient(135deg,#f5c542,#c8941c)"' : ''}>
        <div class="flex items-center gap-3"><span class="text-3xl">${ic}</span><div class="min-w-0"><div class="font-display text-xl ${area === k ? 'text-ink-950' : 'text-gold-200'}">${ti}</div><div class="text-[11px] ${area === k ? 'text-ink-900' : 'text-slate-400'}">${de}</div></div></div></button>`;
    const body = sub === 'plan' ? planHtml(t) : sub === 'players' ? playersHtml(t) : sub === 'troops' ? troopsHtml(t) : sub === 'profile' ? profileHtml(t) : sub === 'map' ? mapHtml(t) : sub === 'fill' ? fillHtml(t) : sub === 'stats' ? statsHtml(t) : sub === 'matches' ? matchesHtml(t) : gamesHtml(t);
    rootEl.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3"><h2 class="font-display text-3xl gold-text">🏺 ${t.title}</h2>${kdBar()}</div>
        <button type="button" data-aoo-test class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${testMode ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200' : 'border-ink-600 text-slate-400 hover:text-fuchsia-200'}">🧪 ${t.testBtn}</button>
      </div>
      <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-2xl border border-ink-700 bg-ink-950/40">${acard('own', '🛡️', W.aOwn, W.aOwnD)}${acard('watched', '👀', W.aW, W.aWD)}</div>
      ${area === 'own' ? `<div class="mt-2 flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 max-w-full" role="tablist">${btn('plan', t.tPlan)}${btn('players', t.tPlayers)}${btn('troops', t.tTroops)}${btn('profile', t.tProfile)}${btn('map', t.tMap)}${btn('fill', t.tFill)}${btn('stats', t.tStats)}${btn('games', t.tGames)}</div>` : ''}
      ${testMode ? `<div class="mt-3 rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/10 text-fuchsia-200 text-xs px-3 py-2">🧪 <b>${t.testOn}</b> – ${t.testInfo}</div>` : ''}
      <div class="space-y-4 mt-3" ${sub !== 'matches' || !selM ? `data-aoo-body="o:${sub}"` : ''}>${body}</div>`;
    paintSave();
    try { enhance(); } catch (e) { console.warn('AoO enhance', e); }
  }

  const fv = (f, n) => { const x = f.querySelector(`[name="${n}"]`); return x ? x.value : ''; };
  function findP(k) { return st && st.players.find((p) => p.k === k); }
  function bind(el) {
    const svgPt = (svg, ev) => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [Math.max(30, Math.min(310, q.x)), Math.max(40, Math.min(310, q.y))]; };
    el.addEventListener('pointerdown', (e) => {
      const g = otpEdit && isLead && e.target.closest('[data-aoo-otpslot]'); if (!g) return;
      const svg = g.ownerSVGElement; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
      otpDrag = { g, svg, key: g.dataset.aooOtpslot };
    });
    el.addEventListener('pointermove', (e) => { if (!otpDrag) return; const [x, y] = svgPt(otpDrag.svg, e); otpDrag.g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`); otpDrag.pos = [x, y]; });
    const endDrag = () => { if (!otpDrag) return; const d = otpDrag; otpDrag = null; if (!d.pos || !st) return; const [b, i] = d.key.split(':'); const s1 = (st.otp[b] || [])[+i]; if (!s1) return; s1.x = Math.round(d.pos[0]); s1.y = Math.round(d.pos[1]); changed(); };
    el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag);
    el.addEventListener('click', (e) => {
      const s = e.target.closest('[data-aoo-sub]');
      if (s) { sub = s.dataset.aooSub; LS.set('aoo_sub', sub); if (sub !== 'matches') LS.set('aoo_osub', sub); stopPb(); if (sub === 'players' || sub === 'map' || sub === 'troops' || sub === 'profile') loadState(false); render(); return; }
      if (e.target.closest('[data-aoo-import]')) { const wr = String(KD) !== '1079' ? (EN() ? `\n\n⚠️ These old files belong to kingdom 1079 – are you sure you want them in ${KD}?` : `\n\n⚠️ Die alten Dateien gehören zu Kingdom 1079 – wirklich in ${KD} übernehmen?`) : ''; if (confirm((EN() ? `Copy the old files from the aoo/ folder into kingdom ${KD}?` : `Die alten Dateien aus dem Ordner aoo/ in Kingdom ${KD} übernehmen?`) + wr)) importOldFiles(); return; }
      if (e.target.closest('[data-aoo-planedit]')) { planEdit = !planEdit; render(); return; }
      if (e.target.closest('[data-aoo-reload]')) { const f = el.querySelector('[data-aoo-frame]'); if (f) { f.src = 'about:blank'; setTimeout(() => { f.src = planSrc(); }, 50); } loadPlan(true); return; }
      const sl = e.target.closest('[data-aoo-slide]');
      if (sl) { slideNo = Math.max(1, slideNo + Number(sl.dataset.aooSlide)); const f = el.querySelector('[data-aoo-frame]'); if (f) f.src = planSrc(); const n = el.querySelector('[data-aoo-slideno]'); if (n) n.textContent = slideNo; return; }
      const fs = e.target.closest('[data-aoo-full]');
      if (fs) { const w = document.getElementById(fs.dataset.aooFull); if (w && w.requestFullscreen) w.requestFullscreen().catch(() => {}); else if (w && w.webkitRequestFullscreen) w.webkitRequestFullscreen(); return; }
      if (e.target.closest('[data-aoo-fsexit]')) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; }
      // Karte
      const hm = e.target.closest('[data-aoo-heat]'); if (hm) { heatMode = hm.dataset.aooHeat; LS.set('aoo_heat', heatMode); selC = null; render(); return; }
      if (e.target.closest('[data-aoo-tpdel]') && isLead) { const p = findP(tpPlayer); if (p) { delete p.tp; changed(); } tpPlayer = ''; render(); return; }
      const svg = e.target.closest('[data-aoo-svg]');
      if (svg && tpPlayer && isLead) {
        const p = findP(tpPlayer); if (!p) return;
        const bb = e.target.closest('[data-aoo-b]'); let pt;
        if (bb) { const B = bById(bb.dataset.aooB); pt = [B.x, B.y - 22]; }
        else { const sp = svg.createSVGPoint(); sp.x = e.clientX; sp.y = e.clientY; const q = sp.matrixTransform(svg.getScreenCTM().inverse()); pt = [Math.round(q.x), Math.round(q.y)]; }
        p.tp = pt; tpPlayer = ''; changed(); render(); return;
      }
      const b = e.target.closest('[data-aoo-b]');
      if (b) { selB = b.dataset.aooB; selC = null; selBase = null; repaintMap(); return; }
      const bs = e.target.closest('[data-aoo-base]'); if (bs) { selBase = bs.dataset.aooBase; selB = null; selC = null; repaintMap(); return; }
      const ef = e.target.closest('[data-aoo-evf]'); if (ef) { evF = ef.dataset.aooEvf; repaintMap(); return; }
      const fo = e.target.closest('[data-aoo-fopen]'); if (fo) { const k = fo.dataset.aooFopen; openF[k] = !openF[k]; if (sub === 'map') repaintMap(); else render(); return; }
      if (e.target.closest('[data-aoo-play]')) { togglePlay(); return; }
      if (e.target.closest('[data-aoo-treset]')) { stopPlay(); tFrom = 0; tTo = 60; render(); return; }
      const cc = e.target.closest('[data-aoo-c]');
      if (cc) { selC = Number(cc.dataset.aooC); selB = null; selBase = null; repaintMap(); return; }
      if (e.target.closest('[data-aoo-bclose]')) { selB = null; selC = null; selBase = null; repaintMap(); return; }
      const gd = e.target.closest('[data-aoo-gdel]');
      if (gd && isLead) { const [k, i] = gd.dataset.aooGdel.split(':'); const p = findP(k); if (p) { p.m[i] = { t: '', n: '', b: '' }; changed(); repaintMap(); } return; }
      // Spieler
      const d = e.target.closest('[data-aoo-del]');
      if (d && isLead) { if (!confirm(T().delQ)) return; st.players = st.players.filter((p) => p.k !== d.dataset.aooDel); changed(); render(); return; }
      // Filling
      const fr = e.target.closest('[data-aoo-frep]'); if (fr) { fRep = fr.dataset.aooFrep; fSide = 'all'; LS.set('aoo_frep', fRep); render(); return; }
      const fs2 = e.target.closest('[data-aoo-fside]'); if (fs2) { fSide = fs2.dataset.aooFside; render(); return; }
      if (isLead && st) {
        if (e.target.closest('[data-aoo-etpadd]')) { st.etp.push({ p: '', c: 'r' }); changed(); repaintMap(); return; }
        const ec = e.target.closest('button[data-aoo-etpc]'); if (ec) { const x = st.etp[+ec.dataset.aooEtpc]; x.c = x.c === 'b' ? 'r' : 'b'; changed(); repaintMap(); return; }
        const eu = e.target.closest('[data-aoo-etpup]'); if (eu) { const i = +eu.dataset.aooEtpup; if (i > 0) { const y = st.etp.splice(i, 1)[0]; st.etp.splice(i - 1, 0, y); changed(); repaintMap(); } return; }
        const ed = e.target.closest('[data-aoo-etpdel]'); if (ed) { st.etp.splice(+ed.dataset.aooEtpdel, 1); changed(); repaintMap(); return; }
        const oa = e.target.closest('[data-aoo-otpadd]'); if (oa) { (st.otp[oa.dataset.aooOtpadd] = st.otp[oa.dataset.aooOtpadd] || []).push({ p: '', t: '', ok: false }); changed(); repaintMap(); return; }
        const od = e.target.closest('[data-aoo-otpdel]'); if (od) { const [b, i] = od.dataset.aooOtpdel.split(':'); st.otp[b].splice(+i, 1); if (!st.otp[b].length) delete st.otp[b]; changed(); repaintMap(); return; }
      }
      const om = e.target.closest('[data-aoo-otpmode]'); if (om) { otpMode = om.dataset.aooOtpmode; LS.set('aoo_otpmode', otpMode); repaintMap(); return; }
      if (e.target.closest('[data-aoo-otpedit]')) { otpEdit = !otpEdit; repaintMap(); return; }
      const orr = e.target.closest('[data-aoo-otpreset]'); if (orr && isLead && st) { (st.otp[orr.dataset.aooOtpreset] || []).forEach((x) => { delete x.x; delete x.y; }); changed(); repaintMap(); return; }
      const ml = e.target.closest('[data-aoo-mlay]'); if (ml) { mLay[ml.dataset.aooMlay] = !mLay[ml.dataset.aooMlay]; render(); return; }
      const mr = e.target.closest('[data-aoo-mroute]'); if (mr) { mRoute = mr.dataset.aooMroute; mTab = 'map'; mT = [0, 60]; render(); return; }
      const sdel = e.target.closest('[data-aoo-sdel]'); if (sdel) { if (!confirm(WX3().delSt)) return; delStatic(sdel.dataset.aooSdel); return; }
      const md = e.target.closest('[data-aoo-mdel]'); if (md) { if (!confirm(MX().delQ)) return; const sb = db(); if (sb) sb.from('aoo_matches').delete().eq('id', md.dataset.aooMdel).then(() => { selM = ''; mList = null; loadMatches(); }); return; }
      const ms = e.target.closest('[data-aoo-msel]'); if (ms) { stopPb(); pbT = null; wPl = ''; wPairs = null; wLife = -1; wT = null; wAll = false; wStart = false; wFi = -1; wNoteP = ''; if (selM && NOTES[selM] && NOTES[selM].st === 'dirty') saveNote(selM); selM = ms.dataset.aooMsel; mTab = 'over'; mPl = ''; mAl = ''; mQ = ''; render(); window.scrollTo({ top: rootEl.offsetTop - 10 }); return; }
      const gs = e.target.closest('[data-aoo-gosub]'); if (gs) { sub = gs.dataset.aooGosub; LS.set('aoo_sub', sub); render(); return; }
      const mt = e.target.closest('[data-aoo-mtab]'); if (mt) { if (mTab === 'note' && NOTES[selM] && NOTES[selM].st === 'dirty') saveNote(selM); mTab = mt.dataset.aooMtab; if (mTab !== 'march') stopPb(); render(); return; }
      const ar = e.target.closest('[data-aoo-area]'); if (ar) { const k = ar.dataset.aooArea; if (k === 'watched') sub = 'matches'; else { sub = LS.get('aoo_osub', 'plan'); if (sub === 'matches' || !['plan', 'players', 'troops', 'profile', 'map', 'fill', 'stats', 'games'].includes(sub)) sub = 'plan'; if (sub === 'players' || sub === 'map' || sub === 'troops' || sub === 'profile') loadState(false); } stopPb(); LS.set('aoo_sub', sub); render(); return; }
      if (e.target.closest('[data-aoo-wall]')) { wAll = !wAll; if (wAll) wStart = false; render(); return; }
      const tli = e.target.closest('[data-aoo-wtli]'); if (tli) { wTlInfo = wTlInfo === tli.dataset.aooWtli ? '' : tli.dataset.aooWtli; render(); return; }
      if (e.target.closest('[data-aoo-wnames]')) { wNames = !wNames; render(); return; }
      if (e.target.closest('[data-aoo-wtp]')) { wTp = !wTp; render(); return; }
      if (e.target.closest('[data-aoo-wrngpl]')) { wRngPl = !wRngPl; stopPb(); pbT = null; render(); return; }
      if (e.target.closest('[data-aoo-wpairall]')) { wPairs = wPairs ? null : []; render(); return; }
      if (e.target.closest('[data-aoo-winfox]')) { wInfo = null; wLife = -1; render(); return; }
      if (e.target.closest('[data-aoo-wball]')) { wBallEdit = !wBallEdit; render(); return; }
      const wdot = e.target.closest('[data-aoo-wdot]'); if (wdot) { wInfo = { i: +wdot.dataset.aooWdot, s: pbT }; wLife = +wdot.dataset.aooWdot; render(); return; }
      if (wBallEdit && wStart && isLead && st && e.target.closest('[data-aoo-wsvg] svg')) { const sv = e.target.closest('svg'); const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = sv.getScreenCTM(); if (m) { const q = pt.matrixTransform(m.inverse()); const g = i2g([q.x, q.y]); st.ball = st.ball || {}; st.ball[selM] = ballsOf().concat([{ x: Math.round(g[0]), y: Math.round(g[1]), t: mAl || '' }]); changed(); render(); } return; }
      const bdel = e.target.closest('[data-aoo-wballdel]'); if (bdel && isLead && st) { const B = ballsOf().slice(); B.splice(+bdel.dataset.aooWballdel, 1); st.ball = st.ball || {}; st.ball[selM] = B; changed(); render(); return; }
      const aki = e.target.closest('[data-aoo-warki]'); if (aki) { wArkI = +aki.dataset.aooWarki; render(); return; }
      if (e.target.closest('[data-aoo-warkl]')) { wArkL = !wArkL; render(); return; }
      if (e.target.closest('[data-aoo-wafk]')) { wAfk = !wAfk; render(); return; }
      if (e.target.closest('[data-aoo-wafkg]')) { wAfkG = !wAfkG; render(); return; }
      if (e.target.closest('[data-aoo-wplclr]')) { wPl = ''; wPairs = null; wLife = -1; wInfo = null; render(); return; }
      if (e.target.closest('[data-aoo-wcardclr]')) { wCard = ''; render(); return; }
      if (e.target.closest('[data-aoo-wnpclr]')) { wNoteP = ''; render(); return; }
      if (e.target.closest('[data-aoo-sc]')) { scHover(e.target.closest('[data-aoo-sc]'), e.clientX); return; }
      if (e.target.closest('[data-aoo-arr]')) { wArr = !wArr; render(); return; }
      const arrr = e.target.closest('[data-aoo-arrreset]'); if (arrr) { delete PREF.ord[arrr.dataset.aooArrreset]; savePref(); render(); return; }
      const mvs = e.target.closest('[data-aoo-mv]'); if (mvs) { moveSec(mvs.dataset.aooMv); return; }
      const colb = e.target.closest('[data-aoo-col]'); if (colb) { e.preventDefault(); const k = colb.dataset.aooCol; PREF.col[k] = !PREF.col[k]; if (!PREF.col[k]) delete PREF.col[k]; savePref(); render(); return; }
      const mbl = e.target.closest('[data-aoo-mbld]'); if (mbl) { wBld = wBld === mbl.dataset.aooMbld ? '' : mbl.dataset.aooMbld; render(); return; }
      if (e.target.closest('[data-aoo-wsadl]')) { wSadLine = !wSadLine; render(); return; }
      if (e.target.closest('[data-aoo-wboxreset]') && isLead && st) { delete st.box; changed(); render(); return; }
      const wpa = e.target.closest('[data-aoo-wpair]'); if (wpa) { const M = mList && mList.find((m) => m.id === selM); const all = M ? [...new Set(lives(M).filter((l) => l.n === wPl).map((l) => l.c1 + '|' + l.c2))] : []; let S_ = wPairs ? wPairs.slice() : all.slice(); const k = wpa.dataset.aooWpair, i = S_.indexOf(k); if (i >= 0) S_.splice(i, 1); else S_.push(k); wPairs = S_.length === all.length ? null : S_; render(); return; }
      const wl = e.target.closest('[data-aoo-wlife]'); if (wl) { const i = +wl.dataset.aooWlife; wLife = wLife === i ? -1 : i; wInfo = wLife < 0 ? null : { i, s: null }; render(); return; }
      if (e.target.closest('[data-aoo-wplay]')) { const M = mList && mList.find((m) => m.id === selM); if (!M) return; if (pbTimer) { stopPb(); render(); } else { if (pbT == null) pbT = (wT || [0])[0]; render(); startPb(M); const b = rootEl.querySelector('[data-aoo-wplay]'); if (b) b.textContent = WX().pause; } return; }
      const wms = e.target.closest('[data-aoo-wms]'); if (wms) { wMs = +wms.dataset.aooWms; render(); return; }
      const curM = () => mList && mList.find((m) => m.id === selM);
      const wfi = e.target.closest('[data-aoo-wfi]'); if (wfi) { wFi = +wfi.dataset.aooWfi; render(); return; }
      if (e.target.closest('[data-aoo-wark]')) { wArk = !wArk; render(); return; }
      if (e.target.closest('[data-aoo-wrole]')) { wRole = !wRole; render(); return; }
      if (e.target.closest('[data-aoo-wstart]')) { wStart = !wStart; stopPb(); if (wStart) { wAll = false; const M = curM(); pbT = M && M.x ? (M.x.s0 != null ? M.x.s0 : 0) : null; } else { wBallEdit = false; pbT = null; } render(); return; }
      if (e.target.closest('[data-aoo-wpbonly]')) { wPbOnly = !wPbOnly; render(); return; } if (false) { const M = curM(); const g = rootEl.querySelector('[data-aoo-pbl]'); if (M && g && pbT != null) g.innerHTML = pbLayer(M, pbT); const b = e.target.closest('[data-aoo-wpbonly]'); b.setAttribute('aria-pressed', String(wPbOnly)); return; }
      const wca = e.target.closest('[data-aoo-wcardall]'); if (wca) { wCardAll = wca.dataset.aooWcardall === '1'; render(); return; }
      const wcg = e.target.closest('[data-aoo-wcardgo]'); if (wcg) { wCard = wcg.dataset.aooWcardgo; wCardAll = false; mTab = 'pl'; stopPb(); render(); return; }
      const wcl = e.target.closest('[data-aoo-wcardlines]'); if (wcl) { wPl = wcl.dataset.aooWcardlines; wPairs = null; wLife = -1; wAll = false; wStart = false; mTab = 'march'; render(); return; }
      if (e.target.closest('[data-aoo-wnsave]')) { saveNote(selM); return; }
      if (e.target.closest('[data-aoo-wncopy]')) { const M = curM(); if (!M) return; const txt = noteText(M); const b = e.target.closest('[data-aoo-wncopy]'); const ok = () => { b.textContent = WX().copied; setTimeout(() => { b.textContent = WX().copy; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => {}); else { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (er) { /* egal */ } ta.remove(); } return; }
      const wnpg = e.target.closest('[data-aoo-wnpgo]'); if (wnpg) { wNoteP = wnpg.dataset.aooWnpgo; render(); return; }
      if (e.target.closest('[data-aoo-myedit]')) { myEdit = !myEdit; myMsg = ''; render(); return; }
      if (e.target.closest('[data-aoo-mysave]')) { saveMy(false); return; }
      if (e.target.closest('[data-aoo-mydef]')) { saveMy(true); return; }
      const mmv = e.target.closest('[data-aoo-mymv]'); if (mmv) { const [i, d] = mmv.dataset.aooMymv.split('|').map(Number); if (myLay && myLay[i]) { const it = myLay.splice(i, 1)[0]; const j = d <= -99 ? 0 : d >= 99 ? myLay.length : Math.max(0, Math.min(myLay.length, i + d)); myLay.splice(j, 0, it); } render(); return; }
      const mwd = e.target.closest('[data-aoo-mywd]'); if (mwd) { const i = +mwd.dataset.aooMywd; if (myLay && myLay[i]) myLay[i] = [myLay[i][0], myLay[i][1] === 'f' ? 'h' : 'f']; render(); return; }
      const mrm = e.target.closest('[data-aoo-myrm]'); if (mrm) { const i = +mrm.dataset.aooMyrm; if (myLay) myLay.splice(i, 1); render(); return; }
      if (e.target.closest('[data-aoo-wcmp]')) { wCmp = !wCmp; render(); return; }
      const wcc = e.target.closest('[data-aoo-wcmpcat]'); if (wcc) { const k = wcc.dataset.aooWcmpcat, i = wCmpCats.indexOf(k); if (i >= 0) wCmpCats.splice(i, 1); else wCmpCats.push(k); render(); return; }
      const mso = e.target.closest('[data-aoo-msort]'); if (mso) { mSort = mso.dataset.aooMsort; render(); return; }
      const mal = e.target.closest('[data-aoo-mal]'); if (mal) { mAl = mal.dataset.aooMal; render(); return; }
      const mpl = e.target.closest('[data-aoo-mpl]'); if (mpl) { mPl = mPl === mpl.dataset.aooMpl ? '' : mpl.dataset.aooMpl; render(); return; }
      if (e.target.closest('[data-aoo-test]')) { testMode = !testMode; LS.set('aoo_test', testMode ? '1' : ''); applyTest(); heatCache = []; selC = null; chSel = null; render(); return; }
      if (e.target.closest('[data-aoo-gall]')) { gAll = !gAll; render(); return; }
      const chm = e.target.closest('[data-aoo-chm]'); if (chm) { chMode = chm.dataset.aooChm; LS.set('aoo_chart', chMode); chSel = null; render(); return; }
      const chs = e.target.closest('[data-aoo-chs]'); if (chs) { chSel = chSel === chs.dataset.aooChs ? null : chs.dataset.aooChs; render(); return; }
      const mv = e.target.closest('[data-aoo-mvm]'); if (mv) { mvmOpen[mv.dataset.aooMvm] = !mvmOpen[mv.dataset.aooMvm]; render(); return; }
      if (e.target.closest('[data-aoo-fallp]')) { fAllP = !fAllP; render(); return; }
      const fk = e.target.closest('[data-aoo-fkind]'); if (fk) { fKind = fk.dataset.aooFkind; LS.set('aoo_fkind', fKind); render(); return; }
      if (e.target.closest('[data-aoo-fpopen]')) { fPOpen = !fPOpen; LS.set('aoo_fpopen', fPOpen ? '1' : '0'); render(); return; }
      const fso = e.target.closest('[data-aoo-fsort]'); if (fso) { fSort = fso.dataset.aooFsort; render(); return; }
      const mf = e.target.closest('[data-aoo-mf]'); if (mf && isLead && st) { const [k, n] = mf.dataset.aooMf.split('|'); const L = (st.mf[k] = st.mf[k] || []); const i = L.indexOf(n); if (i >= 0) L.splice(i, 1); else L.push(n); if (!L.length) delete st.mf[k]; changed(); render(); return; }
      const frw = e.target.closest('[data-aoo-frow]'); if (frw) { const k = frw.dataset.aooFrow; fOpenRow[k] = !fOpenRow[k]; render(); return; }
      const frs = e.target.closest('[data-aoo-frs]'); if (frs) { frSide = frs.dataset.aooFrs; render(); return; }
      const frk = e.target.closest('[data-aoo-frk]'); if (frk) { frKind = frk.dataset.aooFrk; render(); return; }
      const so2 = e.target.closest('[data-aoo-sopen]'); if (so2) { const k = so2.dataset.aooSopen; sOpen[k] = !sOpen[k]; render(); return; }
      // Spiele
      const o = e.target.closest('[data-aoo-open]'); if (o) { openG[o.dataset.aooOpen] = !openG[o.dataset.aooOpen]; render(); return; }
      const so = e.target.closest('[data-aoo-sort]'); if (so) { const [id, k] = so.dataset.aooSort.split(':'); sortBy[id] = k; render(); return; }
      const al = e.target.closest('[data-aoo-ally]'); if (al) { const [id, a] = al.dataset.aooAlly.split(':'); filt[id] = Object.assign({ q: '' }, filt[id], { ally: Number(a) }); render(); }
    });
    el.addEventListener('toggle', (e) => { const d = e.target; if (d && d.dataset && d.dataset.aooOk) { PREF.open[d.dataset.aooOk] = d.open; savePref(); } }, true);
    el.addEventListener('pointermove', (e) => { const sv = e.target.closest && e.target.closest('[data-aoo-sc]'); if (sv) scHover(sv, e.clientX); });
    el.addEventListener('submit', (e) => {
      if (e.target.matches('[data-aoo-warkcf]')) { e.preventDefault(); if (!isLead || !st) return; const M = mList && mList.find((m) => m.id === selM); if (!M || wArkI < 0) return; const v = e.target.querySelector('[name="mc"]').value.trim();
        st.arkCall = st.arkCall || {}; const o = Object.assign({}, st.arkCall[selM] || {}); if (!v) delete o[wArkI]; else { const sec = clkToSec(M, v); if (sec == null) { alert(EN() ? 'Time like 21:30:05' : 'Uhrzeit wie 21:30:05'); return; } o[wArkI] = sec; } st.arkCall[selM] = o; changed(); render(); return; }
      if (e.target.matches('[data-aoo-wmcf]')) { e.preventDefault(); if (!isLead || !st) return; const M = mList && mList.find((m) => m.id === selM); if (!M || wFi < 0) return; const v = e.target.querySelector('[name="mc"]').value.trim();
        st.midCall = st.midCall || {}; const o = Object.assign({}, st.midCall[selM] || {}); if (!v) delete o[wFi]; else { const sec = clkToSec(M, v); if (sec == null) { alert(EN() ? 'Time like 21:30:05' : 'Uhrzeit wie 21:30:05'); return; } o[wFi] = sec; } st.midCall[selM] = o; changed(); render(); return; }
      if (e.target.matches('[data-aoo-kdopen]')) { e.preventDefault(); const v = e.target.querySelector('[name="kd"]').value; switchKd(v); return; }
      if (e.target.matches('[data-aoo-planset]') && isLead && st) {
        e.preventDefault(); const id = planFromLink(e.target.querySelector('[name="plan"]').value);
        if (!id) { alert(EN() ? 'That is not a Google Slides link.' : 'Das ist kein Google-Slides-Link.'); return; }
        st.planId = id; planText = null; planErr = false; planEdit = false; changed(); render(); return;
      }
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
      if (e.target.matches && e.target.matches('[data-aoo-kd]')) { switchKd(e.target.value); return; }
      const x = e.target;
      if (x.matches('[data-aoo-gadd] [name="p"]')) { fillMarchSelect(x.form); return; }
      if (x.matches('[data-aoo-tpshow]')) { showTp = x.checked; LS.set('aoo_tpshow', showTp ? '1' : '0'); repaintMap(); return; }
      if (x.matches('[data-aoo-selpl]')) { selPl = x.value; repaintMap(); const mt = rootEl.querySelector('[data-aoo-mytasks]'); if (mt) mt.innerHTML = myTasks(T()); return; }
      if (x.matches('[data-aoo-tpp]')) { tpPlayer = x.value; render(); return; }
      if (x.matches('[data-aoo-heatp]')) { heatP = x.value; selC = null; repaintMap(); return; }
      if (x.matches('[data-aoo-side]') && isLead && st) { st.side = x.value; changed(); repaintMap(); return; }
      if (x.matches('[data-aoo-mup]') && x.files && x.files[0]) { uploadMatch(x.files[0]); return; }
      if (x.matches('[data-aoo-rpup]') && x.files && x.files.length) { uploadReplay(x.files); return; }
      if (x.matches('[data-aoo-wpl]')) { wPl = x.value; wPairs = []; wLife = -1; wInfo = null; wPbOnly = true; render(); return; }
      if (x.matches('[data-aoo-wafks]')) { wAfkS = Math.max(5, +x.value || 20); render(); return; }
      if (x.matches('[data-aoo-warkwin]') && isLead && st) { st.arkWin = Math.max(0, Math.min(15, +x.value || 0)); changed(); render(); return; }
      if (x.matches('[data-aoo-wstartmin]')) { wStartMin = +x.value || 5; stopPb(); const M = mList && mList.find((m) => m.id === selM); pbT = M && M.x ? (M.x.s0 != null ? M.x.s0 : 0) : null; render(); return; }
      if (x.matches('[data-aoo-wballlane]')) { wBallLane = +x.value; return; }
      if (x.matches('[data-aoo-wbox]') && isLead && st) { const B = Object.assign({}, boxCur()); let w = B.s1 - B.s0, l = B.d1 - B.d0, cs = (B.s0 + B.s1) / 2, cd = (B.d0 + B.d1) / 2; const v = +x.value, k = x.dataset.aooWbox;
        if (k === 'w') w = v; if (k === 'l') l = v; if (k === 'cs') cs = v; if (k === 'cd') cd = v; st.box = { s0: Math.round(cs - w / 2), s1: Math.round(cs + w / 2), d0: Math.round(cd - l / 2), d1: Math.round(cd + l / 2) }; changed(); render(); return; }
      if (x.matches('[data-aoo-wpbspd]')) { wPbSpd = +x.value || 1; return; }
      if (x.matches('[data-aoo-wcard]')) { wCard = x.value.trim(); render(); return; }
      if (x.matches('[data-aoo-wnp]')) { wNoteP = x.value.trim(); render(); return; }
      if (x.matches('[data-aoo-wcmdq]')) { wCmdQ = x.value; wCmdOpen = true; render(); return; }
      if (x.matches('[data-aoo-wcmda],[data-aoo-wcmdr]')) { if (!isLead || !st) return; st.cmdT = st.cmdT || {}; const n = x.dataset.aooWcmda || x.dataset.aooWcmdr; const o = Object.assign({}, st.cmdT[n] || {}); if (x.dataset.aooWcmda != null) o.a = x.value ? +x.value : undefined; else o.r = x.value || undefined; st.cmdT[n] = o; wCmdOpen = true; changed(); return; }
      if (x.matches('[data-aoo-myadd]')) { if (x.value) { myLay = (myLay || []).concat([[x.value, 'h']]); } render(); return; }
      if (x.matches('[data-aoo-wcmpa]')) { wCmpA = x.value; wCmpTa = 0; render(); return; }
      if (x.matches('[data-aoo-wcmpb]')) { wCmpB = x.value; wCmpTb = 0; render(); return; }
      if (x.matches('[data-aoo-wcmpta]')) { wCmpTa = +x.value; render(); return; }
      if (x.matches('[data-aoo-wcmptb]')) { wCmpTb = +x.value; render(); return; }
      if (x.matches('[data-aoo-wt0],[data-aoo-wt1]')) { const M = mList && mList.find((m) => m.id === selM); const end = M && M.x ? M.x.end : 3600; const r = wT || [0, end]; const v = +x.value * 60; wT = x.matches('[data-aoo-wt0]') ? [Math.min(v, r[1]), r[1]] : [r[0], Math.max(r[0], Math.min(end, v))]; if (pbT != null) pbT = Math.max(wT[0], Math.min(wT[1], pbT)); render(); return; }
      if (x.matches('[data-aoo-mroutesel]')) { mRoute = x.value; if (mRoute) mT = [0, 60]; render(); return; }
      if (x.matches('[data-aoo-mt0],[data-aoo-mt1]')) { const v = +x.value; if (x.matches('[data-aoo-mt0]')) mT = [Math.min(v, mT[1]), mT[1]]; else mT = [mT[0], Math.max(v, mT[0])]; render(); return; }
      if (x.matches('[data-aoo-prof]')) { profP = x.value; LS.set('aoo_prof', profP); render(); return; }
      if (x.matches('[data-aoo-trmin]')) { trMin = Number(x.value); render(); return; }
      if (x.matches('[data-aoo-swthr]')) { swThr = Number(x.value); LS.set('aoo_swthr', String(swThr)); selC = null; render(); return; }
      if (!st || !isLead) return;
      if (x.matches('[data-aoo-teams]')) { st.teams = Number(x.value); changed(); render(); return; }
      if (st && isLead) {
        if (x.dataset.aooEtpn != null) { const k = x.dataset.aooEtpn; (k[0] === 'f' ? st.etp.f : st.etp.g)[+k.slice(1)].p = x.value.trim(); changed(); repaintMap(); return; }
        if (x.dataset.aooEtpc != null && x.tagName === 'SELECT') { const k = x.dataset.aooEtpc; (k[0] === 'f' ? st.etp.f : st.etp.g)[+k.slice(1)].c = x.value; changed(); repaintMap(); return; }
        if (x.dataset.aooOtpp) { const [b, i] = x.dataset.aooOtpp.split(':'); st.otp[b][+i].p = x.value.trim(); changed(); repaintMap(); return; }
        if (x.dataset.aooOtpt) { const [b, i] = x.dataset.aooOtpt.split(':'); st.otp[b][+i].t = x.value.trim(); changed(); repaintMap(); return; }
        if (x.dataset.aooOtpok) { const [b, i] = x.dataset.aooOtpok.split(':'); st.otp[b][+i].ok = x.checked; changed(); repaintMap(); return; }
      }
      if (x.matches('[data-aoo-midt]')) { const L = x.dataset.aooMidt; st.mid = st.mid.filter((y) => y !== L); if (x.checked) st.mid.push(L); st.mid.sort(); changed(); render(); return; }
      if (x.matches('[data-aoo-split]')) { st.split = x.value === '3' ? '3' : '5'; changed(); render(); return; }
      if (x.matches('[data-aoo-zone]')) { st.zones[x.dataset.aooZone] = x.value; if (!x.value) delete st.zones[x.dataset.aooZone]; changed(); repaintMap(); return; }
      if (x.matches('[data-aoo-bt]')) { st.bt[x.dataset.aooBt] = x.value; if (!x.value) delete st.bt[x.dataset.aooBt]; changed(); repaintMap(); return; }
      if (x.matches('[data-aoo-lane]')) { st.lanes[x.dataset.aooLane] = x.value; if (!x.value) delete st.lanes[x.dataset.aooLane]; changed(); repaintMap(); return; }
      if (x.dataset.aooPf) {
        const [k, f] = x.dataset.aooPf.split(':'); const p = findP(k); if (!p) return;
        p[f] = f === 'marches' ? Math.min(5, Math.max(1, Number(x.value))) : x.value.trim();
        changed(); if (f === 'team' || f === 'marches') render(); return;
      }
      if (x.dataset.aooTr) { const [k, f] = x.dataset.aooTr.split(':'); const p = findP(k); if (!p) return; p.tr[f] = parseNum(x.value); x.value = p.tr[f] ? short(p.tr[f]) : ''; changed(); refreshCards(); return; }
      if (x.dataset.aooMt) { const [k, i] = x.dataset.aooMt.split(':'); const p = findP(k); if (!p) return; p.m[i].t = x.value; changed(); render(); return; }
      if (x.dataset.aooMr) { const [k, i] = x.dataset.aooMr.split(':'); const p = findP(k); if (!p) return; p.m[i].rm = x.value; changed(); return; }
      if (x.dataset.aooPmid) { const p = findP(x.dataset.aooPmid); if (!p) return; p.mid = x.checked; changed(); refreshCards(); return; }
      if (x.dataset.aooMb) { const [k, i] = x.dataset.aooMb.split(':'); const p = findP(k); if (!p) return; p.m[i].b = x.value; changed(); return; }
      if (x.dataset.aooMn) { const [k, i] = x.dataset.aooMn.split(':'); const p = findP(k); if (!p) return; p.m[i].n = x.value.trim(); changed(); }
    });
    const dz = (e) => e.target.closest && e.target.closest('[data-aoo-drop]');
    el.addEventListener('dragover', (e) => { const z = dz(e); if (!z) return; e.preventDefault(); z.classList.add('border-gold-400', 'bg-gold-500/10'); });
    el.addEventListener('dragleave', (e) => { const z = dz(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('border-gold-400', 'bg-gold-500/10'); });
    el.addEventListener('drop', async (e) => { const z = dz(e); if (!z) return; e.preventDefault(); z.classList.remove('border-gold-400', 'bg-gold-500/10'); if (mUp && mUp.st) return;
      const fs = await dropFiles(e.dataTransfer); if (fs.length === 1 && /\.xlsx$/i.test(fs[0].name)) uploadMatch(fs[0]); else uploadReplay(fs); });
    el.addEventListener('input', (e) => {
      const wn = e.target.closest('[data-aoo-wnote],[data-aoo-wnpt]');
      if (wn) { const N = NOTES[selM]; if (!N) return; if (wn.matches('[data-aoo-wnote]')) N.t = wn.value; else { N.p = N.p || {}; N.p[wNoteP] = wn.value; } N.st = 'dirty'; paintNote(selM); clearTimeout(noteTimer); noteTimer = setTimeout(() => saveNote(selM), 4000); return; }
      const pbs = e.target.closest('[data-aoo-wpbt]');
      if (pbs) { const M = mList && mList.find((m) => m.id === selM); if (!M) return; stopPb(); pbT = +pbs.value; const g = el.querySelector('[data-aoo-pbl]'); if (g) g.innerHTML = pbLayer(M, pbT); const b = el.querySelector('[data-aoo-wplay]'); if (b) b.textContent = WX().play; return; }
      const tr = e.target.closest('[data-aoo-tfrom],[data-aoo-tto]');
      if (tr) { stopPlay(); const v = Number(tr.value); if (tr.matches('[data-aoo-tfrom]')) tFrom = Math.min(v, tTo); else tTo = Math.max(v, tFrom); paintTime(); return; }
      const mq = e.target.closest('[data-aoo-mq]');
      if (mq) { mQ = mq.value; const pos = mq.selectionStart; render(); const n = el.querySelector('[data-aoo-mq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } return; }
      const fq = e.target.closest('[data-aoo-fq]');
      if (fq) { fQ = fq.value; const pos = fq.selectionStart; render(); const n = el.querySelector('[data-aoo-fq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } return; }
      const q = e.target.closest('[data-aoo-q]'); if (!q) return;
      const id = q.dataset.aooQ; filt[id] = Object.assign({ ally: 0 }, filt[id], { q: q.value });
      const pos = q.selectionStart; render();
      const n = el.querySelector(`[data-aoo-q="${id}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
    });
  }
  function refreshCards() {   // Team-Karten neu, ohne die Eingabefelder zu stören
    const t = T(); const grid = rootEl.querySelector('[data-aoo-teams]')?.closest('div')?.nextElementSibling;
    if (grid) grid.innerHTML = LETTERS.slice(0, st.teams).split('').map((L) => teamCard(L, t)).join('') + midCard(t);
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
      .aoo-gf{position:relative;flex:none}
      .aoo-gt{position:absolute;bottom:2%;left:50%;transform:translateX(-50%);font-weight:900;line-height:1;color:#fde68a;text-shadow:0 0 3px #000,0 0 2px #000;pointer-events:none}
      .aoo-gs{position:absolute;top:8%;right:8%;pointer-events:none;filter:drop-shadow(0 0 2px #000)}
      .aoo-gf>div{position:absolute;width:var(--d);height:var(--d);display:grid;place-items:center}
      .aoo-gf>div>i{width:64%;height:64%;transform:rotate(45deg);border:2px solid #e0a91b;border-radius:5px;background:linear-gradient(135deg,#8a6416,#3b2a0a);overflow:hidden;display:grid;place-items:center;box-shadow:0 0 0 1px #000}
      .aoo-gf>div>i>*{transform:rotate(-45deg);width:135%;height:135%;object-fit:contain;display:grid;place-items:center;font-style:normal}
      .aoo-dias{display:flex;flex-wrap:wrap;gap:6px;padding:6px 4px 4px}
      .aoo-dia{width:30px;height:30px;transform:rotate(45deg);border:1.5px solid #e0a91b;border-radius:6px;background:linear-gradient(135deg,#1e293b,#0b0f19);display:grid;place-items:center;overflow:hidden;margin:3px}
      .aoo-dia>*{transform:rotate(-45deg);max-width:34px;max-height:34px}
      .aoo-dia img{width:30px;height:30px;object-fit:contain}
      .aoo-dia-arm{border-color:#f97316}
      .aoo-dia-arm b{position:absolute;font-size:9px;color:#fff;text-shadow:0 0 3px #000;transform:rotate(-45deg) translate(9px,9px)}
      .aoo-vth{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;font-size:11px;font-weight:600;padding:6px 3px;margin:0 1px;border-radius:6px;max-height:7.5rem;overflow:hidden;text-overflow:ellipsis;min-width:28px;display:flex;align-items:center}
      .aoo-sticky{position:sticky;left:0;z-index:1;background:#0d1320}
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
    R.viewHooks.aoo = () => { if (!KD) pickKd(); checkLead(); loadState(false); loadAdminKds(); render(); };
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
    if (!KD) return; const kd = KD;
    try { const r = await sb.from('aoo_state').select('data').eq('id', kd).maybeSingle(); if (!r.error && !dirty && kd === KD) st = norm(r.data && r.data.data); } catch (e) {}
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
