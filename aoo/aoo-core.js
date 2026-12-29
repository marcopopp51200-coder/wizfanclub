// Wiz fan Club – AOO Teil „Core“: Einstellungen, Hilfsfunktionen, Kingdom, gemeinsamer Stand
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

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
  let sub = LS.get('aoo_sub', 'plan'); if (!['plan', 'players', 'troops', 'profile', 'map', 'fill', 'stats', 'matches', 'games', 'admin', 'gather', 'lead', 'replay', 'vgl'].includes(sub)) sub = 'plan';
  let wCat = LS.get('aoo_cat', 'kark') === 'other' ? 'other' : 'kark';   // Kingdom Ark / Other Games
  const PLAN_SUBS = ['plan', 'players', 'troops', 'map', 'gather'], STAT_SUBS = ['profile', 'fill', 'stats', 'games'];
  const catOf = (M) => (M.cat === 'kark' || M.cat === 'other' ? M.cat : 'other');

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
      if (selM === id) selM = ''; mList = null; loadMatches(); } catch (e) { UI.alert(String((e && e.message) || e), { title: UI.t('Das hat nicht geklappt', 'That did not work') }); }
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
    UI.alert((EN() ? `Kingdom ${KD}: imported ${ok.join(', ') || '–'}` : `Kingdom ${KD}: übernommen ${ok.join(', ') || '–'}`) + (miss.length ? (EN() ? ` · not found: ` : ` · nicht gefunden: `) + miss.join(', ') : ''), { title: UI.t('Alte Dateien übernommen', 'Old files copied') });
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

