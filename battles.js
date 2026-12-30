// Wiz fan Club – Battles (eigener Bereich, Reiter neben Feed)
// Kampfberichte aus dem Mailcache des Spiels – der Kampf-Uploader auf dem PC (rok_kampf_upload.py) lädt sie hoch.
// Supabase: rok_battles (Einzelkämpfe), rok_loot (Beute), rok_rallies (Gruppenkämpfe), rok_item_names (optionale Namen)
// PvP = nur Kämpfe gegen Spieler mit Kill Points · PvE = Barbaren / Marodeure / Forts (NpcBType aus dem Bericht) + Belohnungen
// Läuft innerhalb von RokApp (scanner.js); R = geteilter Kontext (window.Rok).
window.RokMods = window.RokMods || {};
window.RokMods.battles = (R) => {
  const $ = R.$, esc = R.esc, RokAuth = window.RokAuth;
  // Zahlen auf dieser Seite überall gleich (englische Schreibweise): 9,772 · 154.3K · 228.6M · 3.31B · 1.27 : 1
  const kbNf = Array.from({ length: 5 }, (_, d) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d })), fmt = (n) => kbNf[0].format(Math.round(n) || 0), dec = (v, d = 2) => kbNf[Math.min(4, d)].format(+v || 0);
  const short = (v) => { const n = +v || 0, a = Math.abs(n); return a >= 999.95e6 ? dec(n / 1e9, a >= 99.95e9 ? 1 : 2) + 'B' : a >= 999950 ? dec(n / 1e6, 1) + 'M' : a >= 1000 ? dec(n / 1e3, 1) + 'K' : fmt(n); };
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const makeFold = (sec, key) => { if (sec && R.makeFold) R.makeFold(sec, key); };
  // Einstellungen (Filter, Sortierung, PvE-Zuordnung) – lokal je Profil
  const KEY = 'rok_battles_' + (R.PROFILE?.id || 'x');
  let S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { S = {}; }
  // Farm-Namen, Gruppen, verknüpfte IDs usw. zusätzlich in Supabase (rok_mydata_settings) → gleich auf jedem Gerät / jeder Vercel-Adresse
  const CLOUD_KEYS = ['rsResetSum', 'rsResetAvg', 'feedMin', 'kvkHide', 'badgePick', 'badgeSeen', 'recEver', 'dcSnap', 'weekSeen', 'kdCamp', 'kdCampK', 'anaMin', 'kvks', 'kvkSeen', 'kvkEdit', 'rsNames', 'rsGroups', 'rsGroupNames', 'linkIds', 'rsKvk', 'idNames', 'accKvk', 'heatAcc', 'buffRes', 'buffAck', 'buffHide', 'pveAp', 'pveApG', 'pveGoal', 'pveCryGoal', 'pveGemGoal', 'pveFut', 'pveCharts', 'pveLayouts', 'pveHide', 'rsTax', 'pveRoutes', 'pveOrder', 'feedCat', 'rsListFarm', 'rsListGem', 'trendM', 'repCat', 'flexMin'];
  let cloudReady = false, cloudLast = '', cloudMissing = false;
  const cloudPick = () => { const k = S.kampf || {}, o = {}; CLOUD_KEYS.forEach(x => { if (k[x] != null) o[x] = k[x]; }); return o; };
  const cloudSave = () => {
    if (!cloudReady || cloudMissing) return; const uid = RokAuth?.userId?.(), db = RokAuth?.db?.(); if (!uid || !db) return;
    const v = cloudPick(), j = JSON.stringify(v); if (j === cloudLast) return; cloudLast = j;
    db.from('rok_mydata_settings').upsert({ user_id: uid, settings: v, updated_at: new Date().toISOString() }).then(({ error }) => { if (error) { console.warn('MyData-Einstellungen nicht in Supabase gespeichert', error); if (/rok_mydata_settings|relation|schema/i.test(error.message || '')) cloudMissing = true; } });
  };
  const savePassive = () => { clearTimeout(savePassive._t); savePassive._t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} cloudSave(); }, 300); };
  (async () => {
    try { const uid = RokAuth?.userId?.(), db = RokAuth?.db?.(); if (!uid || !db) return;
      const { data, error } = await db.from('rok_mydata_settings').select('settings').eq('user_id', uid).maybeSingle();
      if (error) { cloudMissing = true; console.warn('Tabelle rok_mydata_settings fehlt? Einstellungen bleiben nur im Browser.', error); return; }
      const cs = data?.settings && typeof data.settings === 'object' ? data.settings : null;
      cloudReady = true;
      if (cs && Object.keys(cs).length) {   // Cloud gewinnt, lokale Einträge die dort fehlen bleiben erhalten
        const k = (S.kampf = S.kampf || {});
        CLOUD_KEYS.forEach(x => { if (cs[x] == null) return; k[x] = (typeof cs[x] === 'object' && !Array.isArray(cs[x]) && k[x] && typeof k[x] === 'object') ? { ...k[x], ...cs[x] } : cs[x]; });
        cloudLast = JSON.stringify(cs);
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
        if (R.view === 'battles' && typeof renderKampf === 'function') renderKampf();
      }
      cloudSave();   // lokal vorhandene Namen einmalig hochladen bzw. zusammengeführten Stand sichern
    } catch (e) { console.warn(e); }
  })();
  if (!$('battlesView')) return;
  (() => {   // ?heat=C13340&p=<ID> → direkt in die Heatmap (Watch)
    let q; try { q = new URLSearchParams(location.search); } catch { return; } const k = q.get('heat'); if (!k) return;
    try { const st = kbSt(), h = (st.heat = st.heat || {}); st.page = 'heat'; h.mode = 'watch'; h.wkvk = /^C\d{5}$/i.test(k) ? k.toUpperCase() : ''; h.watch = /^\d+$/.test(q.get('p') || '') ? q.get('p') : ''; h.src = 'pvp'; h.fight = null; h.pop = null; h.iso = null; h.tl = null; savePassive(); } catch {}
    try { const u = new URL(location.href); u.searchParams.delete('heat'); u.searchParams.delete('p'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch {}
    setTimeout(() => { R.view = 'battles'; R.applyView?.(); window.scrollTo({ top: 0 }); }, 400);
  })();
  (() => {   // My Data öffnet immer mit „Battles“ (außer Direktlink in die Heatmap)
    let hp = false; try { hp = !!new URLSearchParams(location.search).get('heat'); } catch {}
    try { if (!hp) { kbSt().page = 'battles'; } } catch {}
    document.querySelectorAll('.main-tab[data-view="battles"]').forEach(b => b.addEventListener('click', () => { try { if (R.view !== 'battles') kbSt().page = 'battles'; } catch {} }, true));
  })();

  var kbRows = null, kbErr = '', kbLoading = false, kbProg = 0, kbShow = 50, kbNpcCols = true, kbPosCols = true, kbAccCols = true, kbParCols = true, kbKdCols = true, kbFmCols = true;
  function kbSel() { return KB_COLS + (kbNpcCols ? ',npc_btype,npc_type,npc_level,group_size' : '') + (kbPosCols ? ',pos_x,pos_y,city_x,city_y,map_role,room_id' : '') + (kbPosCols && kbAccCols ? ',acclaim' : '') + (kbParCols ? ',parent_id' : '') + (kbKdCols ? ',enemy_kingdom' : '') + (kbFmCols ? ',self_formation,enemy_formation' : '') + (kbSkCols ? ',enemy_skills,enemy_hero_lv' : '') + (kbPlCols ? ',pilot_gov,pilot_name,pilot_user,pilot_ok' : '') + (kbGrCols ? ',self_gear,enemy_gear' : ''); }
  var kbSkCols = true, kbPlCols = true, kbGrCols = true;
  function kbPilotRow(r) { return r.pilot_gov != null && r.pilot_gov !== ''; }   // von einem Piloten gesteuert → zählt beim Account, aber nicht für Ziele/Erfolge
  function kbPilotHidden(r) { return r.pilot_ok === false && String(r.pilot_user || '') !== String(RokAuth.userId?.() || ''); }   // Pilot noch nicht freigegeben
  var KB_COLS = 'mail_id,opponent_id,account,player_id,battle_start,battle_end,is_pvp,self_name,self_alliance,self_hero1,self_hero2,self_troops_start,self_wounded,self_severe,self_dead,self_healing,self_power_lost,enemy_player_id,enemy_name,enemy_alliance,enemy_hero1,enemy_hero2,enemy_troops_start,enemy_wounded,enemy_severe,enemy_dead,enemy_power_lost,kill_points,enemy_kill_points,server_id';
  // Laden pro Account: jede Governor-ID wird einmal geladen und gemerkt – Account-Wechsel ohne Neuladen
  var kbCache = new Map(), kbAllRows = null, kbCurKey = null, kbTotal = 0;
  function kbScopeIds() {   // welche IDs die aktuelle Seite braucht (null = alles, was du sehen darfst)
    const st = kbSt(), h = st.heat || {};
    if (st.page === 'heat' && hmSpect()) { const ws = h.wkvk ? hmWatchSet(hmCfg(st)) : null; return ws ? [...ws].map(String) : []; }   // Zuschauer: erst laden, wenn ein KvK gewählt ist
    const pid = kbProfileId(), base = st.acc ? [String(st.acc)] : pid ? [pid] : [];   // immer nur EIN Account: gewählt oder dein Main (weitere Accounts unter 🕹️ Pilot)
    if (!base.length) return [];   // kein eigener Account (z. B. Test-/Admin-Account): nichts laden, bis jemand ausgewählt ist
    if (st.page === 'heat' && (h.fr || h.cmpOpen)) { if (!hmMates && !hmMatesLoading) hmLoadMates(); (hmMates || []).forEach(m => base.push(String(m.gid))); }
    return [...new Set(base)];
  }
  // Nur so viel laden wie nötig: Standard die letzten 75 Tage (ein ganzes KvK). „Alles“ oder ein früherer Zeitraum lädt den Rest nach.
  var kbCacheFrom = new Map(), kbAllFrom = undefined;
  function kbNeedFrom() {
    const st = kbSt(), d75 = Date.now() - 75 * 864e5; let f = d75;
    if (st.days === 'custom') { if (!st.from) return null; f = Math.min(d75, Date.parse(st.from + 'T00:00:00') - 864e5); }
    else if (!(+st.days > 0)) return null;
    else f = Math.min(d75, Date.now() - (+st.days + 1) * 864e5);
    return new Date(f - f % 864e5).toISOString();
  }
  function kbCovers(from) { const need = kbNeedFrom(); return from == null || (need != null && need >= from); }
  // 🪓 Barbaren als Tages-Summen (rok_barb_daily, Uploader ab v33): werden hier wieder zu einzelnen Zeilen aufgefächert, damit Ketten, Zähler und Diagramme wie gewohnt laufen
  var kbBarbD = null, kbBarbV = 0;
  // 🔥 Feste Heatmap-Punkte (rok_heat_points): Barbaren & Co. mit Ort – bleiben, auch wenn Einzelzeilen zusammengefasst werden
  var kbHeat = null, kbHeatV = 0;
  // Supabase liefert höchstens 1.000 Zeilen je Abfrage, auch wenn limit(5000) dasteht → seitenweise laden. mk() baut die Abfrage mit EINDEUTIGER Sortierung.
  async function kbPages(mk, max = 20000, par = 4) {
    const r0 = await mk().range(0, 999); if (r0.error) throw r0.error; let out = r0.data || []; if (out.length < 1000) return out;
    for (let p = 1; p * 1000 < max; p += par) { const rs = await Promise.all(Array.from({ length: par }, (_, i) => mk().range((p + i) * 1000, (p + i) * 1000 + 999))); let end = false;
      for (const r of rs) { if (r.error) throw r.error; const d = r.data || []; out = out.concat(d); if (d.length < 1000) end = true; } if (end) break; }
    return out;
  }
  function kbUniq(L, kf) { const s = new Set(); return L.filter(r => { const k = kf(r); if (s.has(k)) return false; s.add(k); return true; }); }
  var kbHeatBy = new Map();   // Account → gesicherte Punkte (Barbaren & Co.)
  function kbHeatIds() { const st = kbSt(); if (st.page !== 'heat' || hmSpect()) return []; const a = hmAcc(hmCfg(st)); return a ? [String(a)] : []; }
  async function kbLoadHeat(db, id) {
    const cols = 'mail_id,opp,player_id,t,server_id,map_role,x,y,cx,cy,kind,lv,grp,pvp', kf = (r) => r.mail_id + '|' + r.opp;
    const q = () => db.from('rok_heat_points').select(cols).eq('player_id', id).neq('kind', 0), so = (b) => b.order('t', { ascending: false }).order('mail_id').order('opp');
    const c = await kbIdbGet('heat:' + id); let rows = null;
    if (c && c.v === KB_IDB_V && Array.isArray(c.rows) && c.rows.length) {   // schon im Browser: nur die letzten Tage holen und die Anzahl davor vergleichen
      const since = new Date(Date.parse(c.rows[0].t) - 4 * 864e5).toISOString(), old = c.rows.filter(r => Date.parse(r.t) < Date.parse(since));
      const [n, neu] = await Promise.all([db.from('rok_heat_points').select('mail_id', { count: 'exact', head: true }).eq('player_id', id).neq('kind', 0).lt('t', since), kbPages(() => so(q().gte('t', since)), 100000)]);
      if (!n.error && n.count === old.length) rows = neu.concat(old);
    }
    if (!rows) rows = kbUniq(await kbPages(() => so(q()), 300000, 6), kf);
    let alt = []; try { (await kbPages(() => db.from('rok_heat_pack').select('player_id,day,alt').eq('player_id', id).gt('nf', 0).order('day'), 8000)).forEach(p => { if (p.alt) alt = alt.concat(kbUnpack({ player_id: p.player_id, day: p.day, data: p.alt })); }); } catch {}   // Spieler-Punkte, zu denen es keinen Kampfbericht mehr gibt (alte KvKs)
    kbHeatBy.set(id, alt.length ? rows.concat(alt) : rows); kbIdbPut('heat:' + id, { v: KB_IDB_V, rows, t: Date.now() });
  }
  // App (src='app'), Uploader (src='up') und alte Umrechnung (src='sql') können denselben Tag liefern → gibt es für Spieler + Tag eine andere Zeile, zählt die App-Zeile nicht
  function kbBarbUpSet(loot) { const S = new Set(); (kbBarbD || []).forEach(d => { if ((d.src === 'up' || d.src === 'sql') && (d.march === '*') === loot && (loot ? !!d.loot : +d.n > 0)) S.add(d.player_id + '|' + d.day); }); return S; }
  function kbBarbSyn(ids) {
    if (!kbBarbD || !kbBarbD.length) return []; const want = ids ? new Set(ids.map(String)) : null, out = [], UP = kbBarbUpSet(false);
    kbBarbD.forEach(d => { if (d.march === '*' || !(+d.n > 0) || (want && !want.has(String(d.player_id))) || (d.src === 'app' && UP.has(d.player_id + '|' + d.day))) return; let first = true;
      (Array.isArray(d.chains) ? d.chains : []).forEach((c, ci) => { const t0 = (+c[0] || 0) * 1000, L = Array.isArray(c[1]) ? c[1] : []; L.forEach((lv, j) => { const ts = new Date(t0 + j * 60e3).toISOString();
        out.push({ mail_id: `bd:${d.player_id}:${d.day}:${d.march}:${d.src}:${ci}`, opponent_id: String(j), account: d.account, player_id: d.player_id, battle_start: ts, battle_end: ts, is_pvp: false, self_name: d.account, self_hero1: d.hero1, self_hero2: d.hero2,
          self_troops_start: 0, self_wounded: first ? +d.wounded || 0 : 0, self_severe: first ? +d.severe || 0 : 0, self_dead: first ? +d.dead || 0 : 0, self_healing: 0, self_power_lost: 0,
          enemy_troops_start: 1, enemy_dead: 1, enemy_severe: 0, enemy_wounded: 0, enemy_power_lost: 0, kill_points: 0, enemy_kill_points: 0, npc_btype: 1, npc_type: null, npc_level: +lv || null, group_size: 1, _syn: true }); first = false; }); }); });
    return out;
  }
  function kbBarbLoot() {   // Beute der Barbaren pro Tag → je Gegenstand eine Zeile (unter / ab Lv 41 getrennt)
    const out = [], UP = kbBarbUpSet(true); (kbBarbD || []).forEach(d => { if (d.march !== '*' || !d.loot || (d.src === 'app' && UP.has(d.player_id + '|' + d.day))) return; Object.entries(d.loot).forEach(([k, v]) => { const [t, id] = k.split('_'); [[0, 1], [2, 41]].forEach(([j, lv]) => { const a = +(v || [])[j] || 0; if (!a) return;
      out.push({ account: '', mail_id: `bd:${d.player_id}:${d.day}:${d.src}`, idx: k + ':' + lv, player_id: d.player_id, got_at: d.day + 'T12:00:00', source: 'npc', event_name: null, item_type: +t, item_id: +id, amount: a, npc_btype: 1, npc_level: lv, _syn: true }); }); }); });
    return out;
  }
  // 🎁 Baulurs und Kahar zählen nach Belohnungs-Mail: eine Mail = ein Kill. (Seit dem 8.12.2026 steht im Bericht nie mehr „ganz besiegt“, die Belohnung kommt trotzdem.)
  // Baulur: Mail gehört zum Kampf gegen Ironhand (30) / Khaolak (28) wenige Sekunden davor · die kleinen Baulurs daneben (29) geben keine Belohnung · Kahar: je Mail eine eigene Zeile am Ort des Kampfes
  var kbRwV = 0;
  function kbWithReward(rows, ids) {
    if (!kxLoot) return rows; const W = ids ? new Set(ids.map(String)) : null, RB = new Map();
    kxLoot.forEach(r => { if (r.source !== 'event') return; const c = r.event_name === 'BarCanyonKillBoss' ? 'b' : r.event_name === 'KaharReward' ? 'k' : ''; if (!c) return; const p = String(r.player_id); if (W && !W.has(p)) return; const t = Date.parse(r.got_at); if (!t) return;
      const o = RB.get(p) || RB.set(p, { b: new Map(), k: new Map() }).get(p); if (!o[c].has(r.mail_id)) o[c].set(r.mail_id, t); });
    if (!RB.size) return rows; const add = [], N = new Map(); rows.forEach(r => { if (r.is_pvp || r._syn) return; const b = +r.npc_btype; if (b !== 28 && b !== 29 && b !== 30 && b !== 41) return; const p = String(r.player_id); if (!RB.has(p)) return; const o = N.get(p) || N.set(p, { b: [], k: [] }).get(p); o[b === 41 ? 'k' : 'b'].push({ r, bt: b, t: Date.parse(r.battle_end || r.battle_start) }); });
    const syn = (p, id, t, bt, x) => add.push({ ...(x || {}), _hn: undefined, mail_id: 'rw:' + id, opponent_id: '0', player_id: +p, account: x?.account || '', battle_start: new Date(t).toISOString(), battle_end: new Date(t).toISOString(), is_pvp: false, npc_btype: bt, group_size: x?.group_size || 1, server_id: x?.server_id ?? (bt === 41 ? 10000 : null), self_dead: 0, self_severe: 0, self_wounded: 0, self_healing: 0, self_power_lost: 0, self_troops_start: 0, enemy_troops_start: 1, enemy_dead: 1, enemy_severe: 0, enemy_wounded: 0, enemy_power_lost: 0, kill_points: 0, enemy_kill_points: 0, acclaim: 0, _rw: true, _syn: true });
    RB.forEach((o, p) => { const F = N.get(p) || { b: [], k: [] };
      if (o.b.size) { const T = [...o.b.entries()].sort((a, b) => a[1] - b[1]), t0 = T[0][1] - 864e5; F.b.forEach(x => { x.r._rw = x.t >= t0 ? false : undefined; }); const B = F.b.filter(x => x.bt !== 29 && x.t >= t0).sort((a, b) => a.t - b.t); let i = 0;
        T.forEach(([id, t]) => { while (i < B.length && B[i].t < t - 6e4) i++; let best = null; for (let j = i; j < B.length && B[j].t <= t + 6e4; j++) if (!B[j].u && (!best || Math.abs(B[j].t - t) < Math.abs(best.t - t))) best = B[j]; if (best) { best.u = 1; best.r._rw = true; } else syn(p, id, t, 30, null); }); }
      if (o.k.size) { const T = [...o.k.entries()], t0 = Math.min(...T.map(x => x[1])) - 864e5; F.k.forEach(x => { x.r._rw = x.t >= t0 ? false : undefined; });
        T.forEach(([id, t]) => { let best = null; F.k.forEach(x => { const d = Math.abs(x.t - t); if (d <= 15 * 6e4 && (!best || d < Math.abs(best.t - t))) best = x; }); syn(p, id, t, 41, best?.r); }); } });
    return add.length ? rows.concat(add).sort((a, b) => (b.battle_start || '').localeCompare(a.battle_start || '')) : rows;
  }
  // Kämpfe gegen deine eigenen Accounts (z. B. Main gegen Filler) sind keine Gegner
  function kbOwnIds() { const s = new Set((kbSt().linkIds || []).map(String)), p = kbProfileId(); if (p) s.add(p); (kbAppIds || []).forEach(x => s.add(String(x))); kbPilotLinks.forEach(x => s.delete(String(x))); return s; }
  function kbClean(rows) { const o = kbOwnIds(); return o.size > 1 && rows.some(r => r.is_pvp && o.has(String(r.enemy_player_id))) ? rows.filter(r => !(r.is_pvp && o.has(String(r.enemy_player_id)))) : rows; }
  // Ein Spieler = ein Eintrag, auch wenn er Allianz oder Namen wechselt: gezeigt wird der neueste Name
  var kbFoeL = new Map();
  function kbFoeIx(rows) { const m = new Map(); for (const r of rows) { if (!r.is_pvp || !(+r.enemy_player_id > 0) || !r.enemy_name) continue; const k = String(r.enemy_player_id); if (!m.has(k)) m.set(k, (r.enemy_alliance ? `[${r.enemy_alliance}] ` : '') + r.enemy_name); } kbFoeL = m; }
  // Hat ein Tag beides (Tages-Summe vom Uploader und einzelne Kämpfe aus der App), zählt nur eines davon: die einzelnen Kämpfe, wenn sie vollständig sind – sonst die Tages-Summe
  function kbBarbOnce(rows, syn) {
    const dk = (r) => r.player_id + '|' + new Date(r.battle_start).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }), S = new Map(), E = new Map();
    syn.forEach(r => { r._bd = r.mail_id.split(':').slice(1, 3).join('|'); S.set(r._bd, (S.get(r._bd) || 0) + 1); });
    rows.forEach(r => { if (r.is_pvp || +r.npc_btype !== 1 || +r.group_size > 1 || r._gem || !kbDefeated(r)) return; const k = dk(r); if (S.has(k)) (E.get(k) || E.set(k, new Set()).get(k)).add(r); });
    const weg = new Set(); E.forEach((L, k) => { if (L.size >= S.get(k)) S.delete(k); else L.forEach(r => weg.add(r)); });
    return [weg.size ? rows.filter(r => !weg.has(r)) : rows, syn.filter(r => S.has(r._bd))];
  }
  // 🤝 Mehrere eigene Märsche auf demselben Barbaren: Jeder Bericht zeigt nur seinen Teil, zusammen sind alle Truppen weg → zählt als EIN Barbar.
  // Gleicher Spieler, gleiches Level, gleiche Truppen, gleicher Ort, Kampfzeiten überschneiden sich. Der Marsch mit dem meisten Schaden trägt ihn; für Ketten und AP zählt er nicht mit.
  function kbGemeinsam(rows) {
    const C = []; rows.forEach(r => { if (r._gem) { delete r._gem; delete r._rw; } if (r.is_pvp || r._syn || +r.npc_btype !== 1 || +r.group_size > 1 || !(+r.enemy_troops_start > 0) || r.pos_x == null || kbDefeated(r)) return; const a = Date.parse(r.battle_start); if (a) C.push({ r, a, b: Date.parse(r.battle_end) || a, d: kbN(r.enemy_dead) + kbN(r.enemy_severe) + kbN(r.enemy_wounded), k: r.player_id + '|' + r.npc_level + '|' + r.enemy_troops_start }); });
    C.sort((x, y) => x.a - y.a); const O = new Map(); let n = 0;
    const zu = (g) => { if (g.L.length < 2) return; const T = +g.L[0].r.enemy_troops_start, D = g.L.reduce((s, x) => s + x.d, 0), E = g.L.map(x => x.b); if (!(D >= T * .97 || (g.L.length >= 3 && D >= T * .85 && Math.max(...E) - Math.min(...E) <= 3000))) return; const w = g.L.reduce((x, y) => y.d > x.d ? y : x).r; w._gem = g.L.length; w._rw = true; n++; };   // knapp unter 100 %, aber alle im selben Moment fertig = auch besiegt (ein Bericht fehlt)
    C.forEach(x => { const G = O.get(x.k) || O.set(x.k, []).get(x.k); for (let i = G.length - 1; i >= 0; i--) if (G[i].b + 3000 < x.a) zu(G.splice(i, 1)[0]); const g = G.find(q => Math.abs(q.x - x.r.pos_x) <= 8 && Math.abs(q.y - x.r.pos_y) <= 8); if (g) { g.L.push(x); g.b = Math.max(g.b, x.b); } else G.push({ L: [x], b: x.b, x: +x.r.pos_x, y: +x.r.pos_y }); });
    O.forEach(G => G.forEach(zu)); return n; }
  function kbWithBarb(rows, ids) { kbGemeinsam(rows); let syn = kbBarbSyn(ids); if (syn.length) [rows, syn] = kbBarbOnce(rows, syn); return syn.length ? rows.concat(syn).sort((a, b) => (b.battle_start || '').localeCompare(a.battle_start || '')) : rows; }
  function kbApply() {
    const ids = kbScopeIds(), key = (ids ? ids.slice().sort().join(',') : '*') + '@' + (kbNeedFrom() || 'all') + '#' + kbBarbV + '#' + kbRwV + '#' + kbOwnIds().size;
    if (key === kbCurKey && kbRows) return true;
    if (!ids) { if (!kbAllRows || !kbCovers(kbAllFrom)) return false; kbRows = kbWithReward(kbWithBarb(kbClean(kbAllRows), null), null); kbFoeIx(kbRows); kbCurKey = key; return true; }
    if (ids.some(i => !kbCache.has(i) || !kbCovers(kbCacheFrom.get(i)))) return false;
    kbRows = kbWithReward(kbWithBarb(kbClean(ids.length === 1 ? kbCache.get(ids[0]) : ids.flatMap(i => kbCache.get(i)).sort((a, b) => (b.battle_start || '').localeCompare(a.battle_start || ''))), ids), ids); kbFoeIx(kbRows);
    kbCurKey = key; return true;
  }
  function kbProgUI() { const b = document.getElementById('kbPartBar'); if (!b) return; const z = kbTotal > 0 ? Math.min(1, kbProg / kbTotal) : 0; b.querySelector('i').style.width = (z * 100).toFixed(1) + '%'; b.querySelector('b').textContent = kbTotal ? fmt(Math.min(kbProg, kbTotal)) + ' / ' + fmt(kbTotal) : ''; }   // großes Ladebild: holt sich den Stand selbst (kbLoaderTick)
  // Seite steht schon (letzter Stand oder die neuesten Tage), der Rest kommt leise nach → nur ein schmaler Streifen
  function kbPartHtml() { if (!kbLoading || !kbRows || !kbPart.size) return ''; const boot = [...kbPart.values()].includes('boot');
    return `<div id="kbPartBar" class="max-w-6xl mx-auto mt-2 flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-950/70 px-3 py-1.5 text-[11px] text-slate-400"><span class="shrink-0">⏳ <span>${boot ? 'Letzter Stand – neue Kämpfe werden geholt' : 'Neueste Tage sind da – ältere Kämpfe kommen noch'}</span></span><span class="flex-1 h-1.5 rounded-full bg-ink-800 overflow-hidden"><i class="block h-full rounded-full bg-gold-400" style="width:${kbTotal > 0 ? Math.min(100, kbProg / kbTotal * 100).toFixed(1) : 0}%"></i></span><b class="tabular-nums text-slate-300" translate="no">${kbTotal ? fmt(Math.min(kbProg, kbTotal)) + ' / ' + fmt(kbTotal) : ''}</b></div>`; }
  // ===== ⏳ Ladebild: der Bär (loader-bear.gif) läuft mit dem echten Fortschritt über den Balken =====
  var kbLd = { t0: 0, p: 0, n: 0, raf: 0, seen: 0 };
  function kbLoaderCss() { if (document.getElementById('kbLoadCss')) return; const c = document.createElement('style'); c.id = 'kbLoadCss';
    c.textContent = `.kbldr{max-width:380px;margin:0 auto;padding:10px 0 18px;text-align:center}
      .kbldr .weg{position:relative;height:112px;margin:0 46px}.kbldr .tier{position:absolute;bottom:-4px;left:calc(var(--p,0) * 100%);width:120px;height:112px;margin-left:-60px;overflow:hidden}
      .kbldr .tier img{display:block;width:246px;max-width:none;height:246px;margin:-41px 0 0 -63px}
      .kbldr .bar{position:relative;height:18px;border-radius:10px;border:2px solid #7a3b1d;background:#fff8ea;overflow:hidden}
      .kbldr .bar i{position:absolute;inset:0 auto 0 0;width:0;border-radius:8px 0 0 8px;background:#fad16c}
      .kbldr .txt{margin-top:10px;font-size:17px;font-weight:700;letter-spacing:.06em;color:#fad16c}.kbldr .txt b{display:inline-block;min-width:1.6em;text-align:left}`; document.head.appendChild(c); }
  function kbLoaderHtml(what) {
    kbLoaderCss(); const now = Date.now(); if (now - kbLd.seen > 1500) { kbLd.t0 = now; kbLd.p = 0; kbLd.n = 0; } kbLd.seen = now;   // wird das Ladebild neu gezeichnet, läuft er an derselben Stelle weiter
    if (!kbLd.raf) kbLd.raf = requestAnimationFrame(kbLoaderTick);
    return `<div class="kbldr" role="status"><div class="weg" id="kbMarch" style="--p:${kbLd.p.toFixed(3)}"><div class="tier"><img src="loader-bear.gif" alt="" onerror="this.parentNode.parentNode.style.display='none'"></div></div>
      <div class="bar"><i id="kbLoadBar" style="width:${(kbLd.p * 100).toFixed(1)}%"></i></div>
      <div class="txt" translate="no">Loading <span id="kbLoadPct" class="tabular-nums">${Math.round(kbLd.p * 100)} %</span></div>
      <div class="text-xs text-slate-400 mt-1"><span>${what || 'Lade Kampfberichte'}</span> <span id="kbProg" class="tabular-nums" translate="no"></span></div></div>`;
  }
  function kbLoaderTick() {   // Balken, Reiter und Zahl gleiten weich zum echten Stand
    const b = $('kbLoadBar'); if (!b) { if (Date.now() - kbLd.seen < 400) { kbLd.raf = requestAnimationFrame(kbLoaderTick); return; } kbLd.raf = 0; return; }
    kbLd.seen = Date.now(); const own = kbLoading && kbTotal > 0, z = own ? Math.min(1, kbProg / kbTotal) : .82 * (1 - Math.exp(-(Date.now() - kbLd.t0) / 2600));
    if (z > kbLd.p) kbLd.p += (z - kbLd.p) * .09; if (own && kbProg > kbLd.n) kbLd.n += Math.max(1, (kbProg - kbLd.n) * .14);
    b.style.width = (kbLd.p * 100).toFixed(1) + '%'; const t = $('kbLoadPct'), n = $('kbProg'), m = $('kbMarch'); if (t) t.textContent = Math.round(kbLd.p * 100) + ' %';
    if (n) n.textContent = own ? fmt(Math.min(kbLd.n, kbProg)) + ' / ' + fmt(kbTotal) : ''; if (m) m.style.setProperty('--p', kbLd.p.toFixed(3));
    kbLd.raf = requestAnimationFrame(kbLoaderTick);
  }
  // ===== ✨ Nur beim ERSTEN Öffnen einer Seite zählen die Zahlen hoch und die Balken füllen sich – danach stehen die Werte sofort da, bis die Website neu geladen wird =====
  var kbFxS = { key: '', t0: -1e9, raf: 0, L: [], seen: new Set() };
  const KB_FX_N = 1100, KB_FX_B = 1400, KB_FX_OFF = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function kbFxNum(s) {   // „12,34 Mio.“, „1.234“, „+5 %“, „1,65 : 1“, „3 h 05 min“ → Schreiber für jeden Zwischenstand; Datum, Uhrzeit, IDs und Koordinaten bleiben stehen
    const d = /^(\s*)(\d+) h (\d+) min(\s*)$/.exec(s); if (d) { const m = +d[2] * 60 + +d[3]; return (f) => { const x = Math.round(m * f); return d[1] + Math.floor(x / 60) + ' h ' + String(x % 60).padStart(2, '0') + ' min' + d[4]; }; }
    const q = /^([^\d#]{0,4})(\d{1,3}(?:[.,]\d{3})+|\d{1,6})([.,]\d{1,2})?(\s?(?:Mrd\.|Mio\.|Tsd\.|[KMB]|%|: 1|h|min|×|x)?\s*)$/.exec(s); if (!q || /[A-Za-z]/.test(q[1])) return null;
    const sep = (/[.,]/.exec(q[2]) || [''])[0], dp = q[3] ? q[3].length - 1 : 0, ds = q[3] ? q[3][0] : ',', v = +(q[2].replace(/[.,]/g, '') + (dp ? '.' + q[3].slice(1) : '')); if (!(v > 0)) return null;
    return (f) => { const [a, b] = (v * f).toFixed(dp).split('.'); return q[1] + (sep ? a.replace(/\B(?=(\d{3})+$)/g, sep) : a) + (b ? ds + b : '') + q[4]; }; }
  function kbFxTick() {
    const F = kbFxS, el = performance.now() - F.t0, f = Math.min(1, el / KB_FX_N), e = 1 - Math.pow(1 - f, 3); F.raf = 0;
    F.L.forEach(o => { if (o.n.isConnected) o.n.data = f >= 1 ? o.s : o.w(e); });
    if (f < 1) { F.raf = requestAnimationFrame(kbFxTick); return; }
    F.L.forEach(o => { if (o.tr) o.p.removeAttribute('translate'); }); F.L = [];
  }
  function kbFx(root) {
    if (KB_FX_OFF || !root || root.querySelector('.kbldr')) return; const st = kbSt(), F = kbFxS, now = performance.now();
    const key = st.page || 'battles', lauf = F.key === key && now - F.t0 <= KB_FX_B; if (F.seen.has(key) && !lauf) { if (F.key !== key) { F.key = key; F.t0 = -1e9; if (F.raf) cancelAnimationFrame(F.raf); F.raf = 0; F.L = []; } return; }
    if (!lauf) { F.key = key; F.t0 = now; }
    const past = now - F.t0; if (F.raf) { cancelAnimationFrame(F.raf); F.raf = 0; } F.L.forEach(o => { if (o.tr) o.p.removeAttribute('translate'); }); F.L = [];
    kbLoaderCss(); let nb = 0;
    root.querySelectorAll('div[style*="width:"],span[style*="width:"],i[style*="width:"],div[style*="height:"]').forEach(b => { if (nb > 250 || b.closest('#hmBox')) return; const m = /(?:^|;)\s*(width|height):\s*[\d.]+%/.exec(b.getAttribute('style') || ''); if (!m) return; nb++; b.style.animation = `${m[1] === 'width' ? 'kbBarX' : 'kbBarY'} ${KB_FX_B}ms cubic-bezier(.2,.7,.2,1) -${Math.round(past)}ms backwards`; }); if (nb) F.seen.add(key);
    requestAnimationFrame(() => {   // erst nach der Übersetzung (i18n), damit der fertige Text stimmt
      if (F.key !== key || F.L.length) return; const H = window.innerHeight + 150, L = [];
      for (const p of root.querySelectorAll('[class*="text-base"],[class*="text-lg"],[class*="text-xl"],[class*="text-2xl"],[class*="text-3xl"],[class*="text-4xl"]')) {
        if (L.length >= 70) break; const n = p.childNodes.length === 1 && p.firstChild.nodeType === 3 ? p.firstChild : [...p.childNodes].find(x => x.nodeType === 3 && /\d/.test(x.data)); if (!n || !/\d/.test(n.data) || p.closest('button,select,#hmBox,[contenteditable]')) continue;
        const w = kbFxNum(n.data); if (!w) continue; const r = p.getBoundingClientRect(); if (!r.width || r.top > H || r.bottom < -100) continue;
        L.push({ p, n, s: n.data, w, tr: !p.hasAttribute('translate') }); }
      if (!L.length) return; F.seen.add(key); L.forEach(o => { if (o.tr) o.p.setAttribute('translate', 'no'); }); F.L = L; kbFxTick(); });
  }
  // 💾 Browser-Speicher (IndexedDB): einmal geladene Kämpfe bleiben im Browser – beim nächsten Öffnen kommen nur die neuen der letzten Tage nach
  var kbIdbP = null;
  function kbIdb() { if (kbIdbP) return kbIdbP; kbIdbP = new Promise((ok) => { try { const r = indexedDB.open('wfc_battles', 1); r.onupgradeneeded = () => r.result.createObjectStore('acc'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } }); return kbIdbP; }
  async function kbIdbGet(id) { const d = await kbIdb(); if (!d) return null; return new Promise((ok) => { try { const q = d.transaction('acc').objectStore('acc').get(String(id)); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch { ok(null); } }); }
  async function kbIdbPut(id, v) { const d = await kbIdb(); if (!d) return; try { d.transaction('acc', 'readwrite').objectStore('acc').put(v, String(id)); } catch {} }
  async function kbIdbDel(id) { const d = await kbIdb(); if (!d) return; try { d.transaction('acc', 'readwrite').objectStore('acc').delete(String(id)); } catch {} }
  const KB_IDB_V = 5, KB_IDB_DAYS = 4, KB_IDB_MAXAGE = 14 * 864e5;   // die letzten 4 Tage immer frisch holen + alles, was seit dem letzten Öffnen hochgeladen wurde (auch ältere Berichte) · alle 14 Tage einmal komplett

  var kbBootAcc = false, kbBootWait = false;
  const kbKey = (r) => r.mail_id + '|' + r.opponent_id, kbByNew = (a, b) => { const x = a.battle_start || '', y = b.battle_start || ''; return x < y ? 1 : x > y ? -1 : a.mail_id < b.mail_id ? -1 : a.mail_id > b.mail_id ? 1 : String(a.opponent_id) < String(b.opponent_id) ? -1 : 1; };   // gleiche Sekunde: feste Reihenfolge, egal woher die Kämpfe kommen
  function kbColFix(m) {   // fehlt in Supabase eine neue Spalte (SQL noch nicht ausgeführt), wird sie weggelassen
    if (kbGrCols && /self_gear|enemy_gear/i.test(m)) return !(kbGrCols = false);
    if (kbPlCols && /pilot_/i.test(m)) return !(kbPlCols = false);
    if (kbSkCols && /enemy_skills|enemy_hero_lv/i.test(m)) return !(kbSkCols = false);
    if (kbFmCols && /formation/i.test(m)) return !(kbFmCols = false);
    if (kbKdCols && /enemy_kingdom/i.test(m)) return !(kbKdCols = false);
    if (kbParCols && /parent_id/i.test(m)) return !(kbParCols = false);
    if (kbAccCols && /acclaim/i.test(m)) return !(kbAccCols = false);
    if (kbPosCols && /pos_|city_|map_role|room_id/i.test(m)) return !(kbPosCols = false);
    if (kbNpcCols && /npc_|group_size|column/i.test(m)) return !(kbNpcCols = false);
    return false;
  }
  // Kämpfe eines Accounts im Zeitraum [from, to) laden. Erste Seite sofort, der Rest in 5 Zeit-Stücken gleichzeitig –
  // ist ein Stück fertig, hilft es beim größten übrigen mit (Kämpfe liegen sehr ungleich verteilt).
  async function kbFetchRaw(db, id, from, to, more) {
    const q0 = (cols, opt) => { let q = db.from('rok_battles').select(cols || kbSel(), opt).eq('player_id', id); if (from) q = q.gte('battle_start', from); if (to) q = q.lt('battle_start', to); return more ? more(q) : q; };
    const so = (q) => q.order('battle_start', { ascending: false }).order('mail_id').order('opponent_id'); let first;
    for (let t = 0; t < 10; t++) { first = await so(q0(null, more ? undefined : { count: 'exact' })).range(0, 999); if (!first.error) break; if (!kbColFix(first.error.message || '')) throw first.error; }
    if (first.error) throw first.error;
    const out = first.data || []; kbTotal += Math.max(+first.count || 0, out.length); kbProg += out.length; kbProgUI(); if (out.length < 1000) return out;
    const lo = await q0('battle_start').order('battle_start', { ascending: true }).limit(1); if (lo.error) throw lo.error;
    const top = Date.parse(out[out.length - 1].battle_start), bot = Date.parse(lo.data?.[0]?.battle_start || out[out.length - 1].battle_start), N = top - bot > 6 * 36e5 ? 5 : 1, W = [];
    for (let i = 0; i < N; i++) W.push({ lo: bot + (top - bot) * i / N, hi: bot + (top - bot) * (i + 1) / N, last: null, done: false });
    const iso = (t) => new Date(t).toISOString();
    const run = async (w) => { for (let g = 0; g < 500; g++) {
        let q = q0(); q = w.last == null ? q.lte('battle_start', iso(w.hi + 1)) : w.strict ? q.lt('battle_start', w.last) : q.lte('battle_start', w.last); q = q.gte('battle_start', iso(w.lo - 1));
        const r = await so(q).limit(1000); if (r.error) throw r.error; const d = r.data || []; for (const x of d) out.push(x); kbProg += d.length; if (kbTotal < kbProg) kbTotal = kbProg; kbProgUI();
        if (d.length < 1000) break; const l = d[d.length - 1].battle_start; w.strict = l === w.last; w.last = l; w.hi = Date.parse(l); if (w.hi < w.lo) break; }
      w.done = true; const v = W.filter(x => !x.done && x.last != null).sort((a, b) => (b.hi - b.lo) - (a.hi - a.lo))[0];   // beim größten Rest mithelfen
      if (v && v.hi - v.lo > 36e5) { const mid = (v.hi + v.lo) / 2, n = { lo: v.lo, hi: mid, last: null, done: false }; v.lo = mid; W.push(n); await run(n); } };
    await Promise.all(W.slice().map(run));
    return kbUniq(out, kbKey).sort(kbByNew);
  }
  const kbNoSeen = (rows) => rows.map(r => { if (!r._hn && r._rw === undefined) return r; const x = { ...r }; delete x._hn; delete x._rw; delete x._gem; return x; });
  // ===== 📦 Kampf-Paket (Tabelle rok_packs): jeder fertige Tag eines Accounts liegt gepackt in einer Zeile – statt tausender Zeilen kommen ein paar Pakete =====
  var kbPackOk = null, kbPackM = new Map(), kbUpAt = new Map();   // kbUpAt: letzter Upload laut Paketen
  async function kbPackMeta(db, id) {
    if (kbPackOk === false) return []; const c = kbPackM.get(id); if (c && Date.now() - c.t < 3e5) return c.M;
    try { const M = await kbPages(() => db.from('rok_packs').select('day,pve,part,n,moved,built_at,up_at').eq('player_id', id).order('day', { ascending: false }).order('pve').order('part'), 8000); kbPackOk = true; kbPackM.set(id, { t: Date.now(), M }); kbUpAt.set(id, M.reduce((a, x) => x.up_at > a ? x.up_at : a, '')); return M; }
    catch (e) { if (/rok_packs|42P01|schema cache|does not exist/i.test(e?.message || '')) { kbPackOk = false; return []; } throw e; }   // Netzfehler: nicht so tun, als gäbe es keine Pakete (alte Kämpfe liegen nur noch dort)
  }
  function kbUnpack(p) {   // Paket → dieselben Zeilen wie aus rok_battles
    const j = typeof p.data === 'string' ? JSON.parse(p.data) : p.data, n = j.n, base = Date.parse(p.day + 'T00:00:00Z'), out = new Array(n), T = new Map();
    const tm = (s) => { let v = T.get(s); if (v === undefined) { v = new Date(base + s * 1000).toISOString().slice(0, 19) + '+00:00'; T.set(s, v); } return v; };
    const C = Object.keys(j).filter(k => k !== 'n').map(k => { const c = j[k]; return 's' in c ? [k, 0, c.s] : 'd' in c ? [k, 1, c.i, c.d] : 'v' in c ? [k, 2, c.v] : [k, 3, c.k]; });
    for (let i = 0; i < n; i++) { const o = { player_id: p.player_id }; for (const c of C) o[c[0]] = c[1] === 0 ? (c[2][i] == null ? null : tm(c[2][i])) : c[1] === 1 ? c[3][c[2][i]] : c[1] === 2 ? c[2][i] : c[2]; out[i] = o; }
    return out;
  }
  const kbKept = (x) => +x.group_size > 1 || x.enemy_gear != null || x.self_gear != null;   // Rallys, Garnisonen und Kämpfe mit Ausrüstung bleiben auch an klein gemachten Tagen einzeln stehen
  async function kbFetchPacked(db, id, from, to, onPart) {
    const M = await kbPackMeta(db, id); if (!M.length) return null;
    const iso = (t) => new Date(t).toISOString(), D = 864e5, d0 = (x) => Date.parse(x.day + 'T00:00:00Z'), f = from ? Date.parse(from) : -Infinity, t = to ? Date.parse(to) : Infinity;
    const lo = Math.min(...M.map(d0)), hi = Math.max(...M.map(d0)) + D, built = Math.max(...M.map(x => Date.parse(x.built_at))), L = M.filter(x => d0(x) + D > f && d0(x) < t);
    if (!L.length) return null;
    kbTotal += L.reduce((a, x) => a + x.n, 0); kbProgUI();
    const a = Math.max(f, lo), b = Math.min(t, hi), J = [];
    const fresh = t > hi ? kbFetchRaw(db, id, iso(Math.max(f, hi)), to) : Promise.resolve([]);   // Tage, die noch nicht gepackt sind (heute)
    if (f < lo) J.push(kbFetchRaw(db, id, from, iso(Math.min(t, lo))));
    const late = kbFetchRaw(db, id, iso(a), iso(b), q => q.gte('uploaded_at', iso(built - 36e5)));   // Berichte, die erst nach dem Packen kamen
    const rng = (q) => q.eq('player_id', id).gte('battle_start', iso(a)).lt('battle_start', iso(b)), cnt = rng(db.from('rok_battles').select('mail_id', { count: 'exact', head: true }));
    // die neuesten 7 Tage zuerst, danach der Rest in Stücken
    const days = [...new Set(L.map(x => x.day))].sort().reverse(), nOf = new Map(); L.forEach(x => nOf.set(x.day, (nOf.get(x.day) || 0) + x.n));
    const G = [[]]; let s = 0; const top = Date.parse(days[0] + 'T00:00:00Z'); days.forEach(d => { const first = G.length === 1, far = first ? top - Date.parse(d + 'T00:00:00Z') >= 7 * D : false; if (G[G.length - 1].length && (far || s + nOf.get(d) > 9000)) { G.push([]); s = 0; } G[G.length - 1].push(d); s += nOf.get(d); });
    let keep = 0; const get = async (g) => { const r = await db.from('rok_packs').select('player_id,day,pve,part,n,moved,data').eq('player_id', id).in('day', g); if (r.error) throw r.error; const o = []; (r.data || []).forEach(p => { let R = kbUnpack(p); kbProg += R.length; if (from || to) R = R.filter(x => { const z = Date.parse(x.battle_start); return z >= f && z < t; }); keep += p.moved ? R.filter(kbKept).length : R.length; for (const x of R) o.push(x); }); kbProgUI(); return o; };
    const p0 = await Promise.all([fresh, get(G[0])]); let out = p0[0].concat(p0[1]);
    if (G.length > 1 && onPart) { try { onPart(kbUniq(out, kbKey).sort(kbByNew)); } catch (e) { console.warn('Teilstand', e); } }
    const Q = G.slice(1), rest = []; await Promise.all(Array.from({ length: Math.min(4, Q.length) }, async () => { while (Q.length) rest.push(await get(Q.shift())); }));
    const lt = await late, c = await cnt; out = lt.concat(out, ...rest, ...(await Promise.all(J)));
    if (!c.error && c.count > keep) { const seen = new Set(out.map(kbKey)), add = lt.filter(r => seen.has(kbKey(r))).length; if (c.count > keep + add) out = (await kbFetchRaw(db, id, iso(a), iso(b))).concat(out); }   // Sicherheitsnetz: fehlt im Paket etwas, kommt der Zeitraum wie früher
    return kbUniq(out, kbKey).sort(kbByNew);
  }
  async function kbFetchBattles(db, id, from, to, more, onPart) {
    if (!more) for (let v = 0; ; v++) { try { const r = await kbFetchPacked(db, id, from, to, onPart); if (r) return r; break; } catch (e) { console.warn('Kampf-Paket', e?.message || e); if (kbPackOk === false) break; if (v >= 2) throw e; kbPackM.delete(id); await new Promise(r => setTimeout(r, 700 * (v + 1))); } }
    return kbFetchRaw(db, id, from, to, more);
  }
  var kbPart = new Map(), kbPeek = false;   // Account → 'boot' (letzter Stand steht) | 'rest' (neueste Tage stehen)
  const kbShown = (rows) => rows.filter(r => !kbPilotHidden(r));
  var kbPend = new Map();   // Account → Pilot-Kämpfe, die der Besitzer noch nicht freigegeben hat: auf seiner Heatmap gelb zu sehen, zählen aber nirgends mit
  // Derselbe PvE-Kampf kam vom 05. bis 22.12.2026 aus PC-Client UND MuMu, jeweils mit eigener Mail-Nummer → Forts und Barbaren zählten doppelt.
  // Gleicher Account, gleiche Sekunde, gleicher Gegner, gleiche Verluste = derselbe Kampf: nur einmal zeigen (gelöscht wird nichts, PvP und Heatmap bleiben unberührt)
  function kbPveEcht(rows) { const s = new Set(); return rows.filter(r => { if (r.is_pvp !== false || !r.battle_start) return true; kbNpcFix(r);
    const k = [r.player_id, r.battle_start, r.battle_end, r.npc_btype, r.npc_type, r.opponent_id, r.self_troops_start, r.self_wounded, r.self_severe, r.enemy_wounded, r.enemy_severe, r.enemy_dead].join('|');
    if (s.has(k)) return false; s.add(k); return true; }); }
  const kbTake = (i, rows) => { kbPend.set(String(i), rows.filter(kbPilotHidden)); return kbPveEcht(kbShown(rows)); };
  async function loadBattles(force) {
    if (kbLoading) return;
    const ids = kbScopeIds(); if (!ids) return;
    if (force) { ids.forEach(i => { kbCache.delete(i); kbCacheFrom.delete(i); kbIdbDel(i); kbPackM.delete(i); }); kbCurKey = null; }
    if (kbApply()) return;
    const need = kbNeedFrom(), miss = ids.filter(i => !kbCache.has(i) || !kbCovers(kbCacheFrom.get(i))), had = new Map(miss.map(i => [i, kbCacheFrom.get(i)]));
    kbLoading = true; kbProg = 0; kbTotal = 0; kbErr = ''; kbPart = new Map(); kbPeek = !force;
    const show = () => { kbCurKey = null; if (kbApply() && R.view === 'battles') renderKampf(); };
    // 1) sofort: was vom letzten Mal im Browser liegt – das Ladebild gibt es nur, wenn dort nichts ist
    const boot = new Map();
    if (!force) { await Promise.all(miss.map(async i => { if (kbCache.has(i)) { kbCacheFrom.set(i, need); kbPart.set(i, 'rest'); return; } const c = await kbIdbGet(i); if (!c || c.v !== KB_IDB_V || !Array.isArray(c.rows) || !c.rows.length) return; boot.set(i, c); kbCache.set(i, kbTake(i, c.rows)); kbCacheFrom.set(i, need); kbPart.set(i, 'boot'); })); }
    kbPeek = false; if (kbPart.size === miss.length) show(); else if (R.view === 'battles') renderKampf();
    const one = async (db, i) => {   // ein Account: was schon da ist (Speicher oder Browser) bleibt, geholt wird nur, was fehlt
      let b = had.has(i) && kbPart.get(i) === 'rest' ? { rows: (kbPend.get(i) || []).length ? kbCache.get(i).concat(kbPend.get(i)) : kbCache.get(i), from: had.get(i) ?? null, full: null, mem: true } : null; const t = Date.now();
      if (!b && !force) { const c = boot.get(i); if (c && t - (c.full || 0) < KB_IDB_MAXAGE) b = c; }
      if (!b) { const rows = await kbFetchBattles(db, i, need, null, null, boot.has(i) ? null : (R0) => { kbCache.set(i, kbTake(i, R0)); kbCacheFrom.set(i, need); kbPart.set(i, 'rest'); show(); }); return { rows, from: need || null, full: t, t }; }
      let rows = b.rows; const jobs = [];
      if (!b.mem) { const top = Date.parse(rows[0]?.battle_start || 0) || 0, since = new Date(Math.max(0, top - KB_IDB_DAYS * 864e5)).toISOString(), lo = b.from && b.from > since ? b.from : since;
        jobs.push(kbFetchBattles(db, i, lo, null).then(d => ({ d, cut: lo })));   // die letzten Tage frisch
        if (!b.from || b.from < lo) jobs.push(kbFetchRaw(db, i, b.from || null, lo, q => q.gte('uploaded_at', new Date((b.t || b.full) - 36e5).toISOString())).then(d => ({ d }))); }   // ältere Berichte, die erst danach hochgeladen wurden
      if (b.from != null && (need == null || need < b.from)) jobs.push(kbFetchBattles(db, i, need, b.from).then(d => ({ d })));   // „Alles“/früherer Zeitraum: nur der fehlende Teil davor
      const from = b.from == null || need == null ? null : need < b.from ? need : b.from;
      const res = await Promise.all(jobs), cut = res.find(x => x.cut)?.cut; if (cut) { const c0 = Date.parse(cut); rows = rows.filter(r => Date.parse(r.battle_start) < c0); }
      if (res.length) rows = kbUniq(res.flatMap(x => x.d).concat(rows), kbKey).sort(kbByNew);
      return { rows, from, full: b.full || kbFull.get(i) || t, t: b.mem ? kbLate.get(i) || t : t };
    };
    let same = kbPart.size === miss.length;
    try { const db = RokAuth.db?.(); if (!db) throw new Error('offline'); const Q = miss.slice(); let err = null;
      await Promise.all(Array.from({ length: Math.min(4, Q.length) }, async () => { while (Q.length) { const i = Q.shift();
        try { const o = await one(db, i), nr = kbTake(i, o.rows), cur = kbCache.get(i); if (!cur || cur.length !== nr.length || kbKey(cur[0] || {}) !== kbKey(nr[0] || {})) { same = false; kbCache.set(i, nr); }   // Pilot-Kämpfe ohne Freigabe sieht nur der Pilot selbst
          kbCacheFrom.set(i, o.from); kbLate.set(i, o.t); kbFull.set(i, o.full); kbIdbPut(i, { v: KB_IDB_V, from: o.from, full: o.full, t: o.t, rows: kbNoSeen(o.rows) }); }
        catch (e) { err = e; if (!kbCache.has(i)) kbCache.set(i, []); if (boot.has(i)) kbCacheFrom.set(i, boot.get(i).from ?? null); else if (had.get(i) !== undefined) kbCacheFrom.set(i, had.get(i)); else kbCacheFrom.delete(i); } } }));   // Fehler: was da war, bleibt stehen
      if (err) throw err;
    } catch (e) { miss.forEach(i => { if (!kbCache.has(i)) { kbCache.set(i, []); kbCacheFrom.delete(i); } }); kbErr = /rok_battles|relation|schema cache/i.test(e?.message || '') ? 'missing' : (e?.message || String(e)); }
    kbLoading = false; kbPart = new Map(); kbFreshT = Date.now(); if (!same || kbErr) kbCurKey = null; kbApply(); if (R.view === 'battles') renderKampf();
  }
  // Live: nur Kämpfe nachladen, die neuer sind als der neueste geladene
  var kbFreshT = 0, kbFreshing = false, kbLate = new Map(), kbFull = new Map(), kbLateT = Date.now();
  async function kbLoadNew() {   // neue Kämpfe nachladen – pro ID ab ihrem neuesten Kampf (minus 3 h, weil der Uploader Berichte auch später nachliefert)
    if (kbLoading || !kbRows || kbFreshing) return 0; kbFreshing = true; kbFreshT = Date.now();
    try { const db = RokAuth.db?.(); if (!db) return 0; const ids = kbScopeIds() || [], late = Date.now() - kbLateT > 5 * 6e4; if (late) kbLateT = Date.now(); let n = 0;
      const so = (q) => q.order('battle_start', { ascending: false }).order('mail_id').order('opponent_id');
      await Promise.all(ids.map(async (i) => { const c = kbCache.get(String(i)); if (!c) return; const t = Date.now(), top = Date.parse(c[0]?.battle_start || 0) || Date.now() - 2 * 864e5, since = new Date(top - 3 * 36e5).toISOString(), from = kbCacheFrom.get(String(i));
        const J = [kbPages(() => so(db.from('rok_battles').select(kbSel()).eq('player_id', i).gte('battle_start', since)), 60000)];
        if (late) J.push(kbPages(() => { let q = db.from('rok_battles').select(kbSel()).eq('player_id', i).gte('uploaded_at', new Date((kbLate.get(String(i)) || t) - 36e5).toISOString()).lt('battle_start', since); if (from) q = q.gte('battle_start', from); return so(q); }, 60000));   // alle 5 min: ältere Berichte, die gerade erst hochgeladen wurden
        const got = (await Promise.all(J)).flat(); if (late) kbLate.set(String(i), t);
        const have = new Set(c.map(kbKey)), G = kbUniq(got, kbKey), add = G.filter(r => !have.has(kbKey(r)) && !kbPilotHidden(r)), P0 = kbPend.get(String(i)) || [], hp = new Set(P0.map(kbKey)), ph = G.filter(r => kbPilotHidden(r) && !hp.has(kbKey(r))); if (ph.length) kbPend.set(String(i), ph.concat(P0)); if (!add.length) return;
        const nx = kbPveEcht(c.concat(add)); if (nx.length === c.length) return; kbCache.set(String(i), nx.sort(kbByNew)); n += nx.length - c.length; }));
      if (n) { kbCurKey = null; kbApply(); }
      return n; } catch { return 0; } finally { kbFreshing = false; }
  }
  function kbSt() { const s = (S.kampf = S.kampf || { acc: '', type: 'pvp', days: 30, from: '', to: '' }); if (s.type !== 'pvp' && s.type !== 'pve') s.type = 'pvp'; return s; }
  // PvE-Arten: NpcBType aus dem Bericht → Kategorie (1 = Barbar sicher, Rest einstellbar unter „PvE-Gegnerarten“)
  var KB_CATS = [['barb', '🪓 Barbaren'], ['fort', '🏯 Forts'], ['baulur', '🐗 Baulurs'], ['kahar', '👹 Kahar']];   // Raid-Boss, Kristall-Karuak und Marodeure sind raus (12/2026)
  // NpcBType aus den Berichten: 1 = Barbar (Kdt. 273) · 41 = Fort (Kdt. 272, viele Wellen) · 47 / 28–30 = Baulurs (KvK)
  // 2 = Raid-Boss (Kdt. 204, 2,1 Mio. Truppen, Belohnung per Mail „KillRaidBossReport“) · 13 = Kristall-Karuak? (Kdt. 77, Beute im Bericht)
  // 9 = Karuak ohne Belohnung und alles Unbekannte (z. B. Offseason-Event) → wird nicht gezählt
  // geprüft im Mailcache (12/2026): 2 = Barbarenfestung (NpcType 101–110 = Level 1–10, Kdt. 202) · 2 mit NpcType 124 (Kdt. 204) = Raid-Boss · 41 = Kahar der Verborgene (NpcType 115, Kdt. 272, nur KvK)
  var KB_NPC = { 1: 'barb', 2: 'fort', 41: 'kahar', 47: 'baulur', 28: 'baulur', 29: 'baulur', 30: 'baulur' };   // 902 Raid-Boss / 13 Kristall-Karuak → nicht mehr gezählt
  var KB_KAHAR_CRY = 45000;   // jeder Kahar bringt 45.000 Kristalle (Belohnungs-Mail „Kahars Schatz“)
  var KB_REWARD_MAIL = { FortReward: 'fort', KaharReward: 'kahar', BarCanyonKillBoss: 'baulur' };   // BarCanyonKillBoss = Beute von „Ironhand Baulur“ / „Miser Khaolak“   // Belohnungen, die als eigene Mail kommen → Kategorie
  // Ein Ziel zählt als besiegt, wenn alle Gegner-Truppen weg sind – ein Fort zählt einmal pro Bericht
  function kbDefeated(r) { if (r._rw !== undefined) return r._rw; if (r.joined) return true;   /* mitgekämpft: das Ergebnis steht nicht im Bericht, zählt wie ein Fort als erledigt */ const t = kbN(r.enemy_troops_start); return t > 0 && kbN(r.enemy_dead) + kbN(r.enemy_severe) + kbN(r.enemy_wounded) >= t * 0.999; }
  function kbTargets(rows, cat) {
    const s = new Set(); rows.forEach(r => { kbNpcFix(r); const c = kbCatOf(r.npc_btype, r.group_size); if (cat && c !== cat) return;
      if (c === 'fort') s.add('f|' + r.mail_id); else if (kbDefeated(r)) s.add(r.mail_id + '|' + r.opponent_id); });
    return s.size;
  }
  function kbNpcFix(r) { if (r && r.npc_btype === 2 && r.npc_type != null && !(+r.npc_type >= 101 && +r.npc_type <= 110)) r.npc_btype = 902; return r; }   // Typ 2: Festung oder Raid-Boss
  function kbCatOf(bt, group) {
    if (bt != null) return KB_NPC[bt] || 'skip';
    return group > 1 ? 'fort' : 'skip';   // alte Berichte ohne Art: Rally = Fort
  }
  function kbCatLabel(c) { return (KB_CATS.find(x => x[0] === c) || [c, '–'])[1]; }
  function kxLootCat(r) { return r.source === 'event' ? (KB_REWARD_MAIL[r.event_name] || 'skip') : kbCatOf(r.npc_btype, 1); }
  // Gruppenkämpfe, bei denen du nur Teilnehmer warst (rok_rallies) – als Zeilen für die Zählung
  // Meine IDs: Governor-ID aus dem Profil + selbst verknüpfte IDs (z. B. Filler oder zweiter Account).
  // Battles und Loot zeigen nur Daten dieser IDs – spielst du auf einem anderen Account, trag dessen ID im Profil ein.
  function kbProfileId() { try { return String((window.RokAuth?.ownMeta?.() || {}).governor_id || '').replace(/\D/g, ''); } catch { return ''; } }
  var kbMyIdsC = null;
  function kbMyIds() { if (kbMyIdsC) return kbMyIdsC; queueMicrotask(() => { kbMyIdsC = null; }); return (kbMyIdsC = kbMyIds0()); }   // pro Durchlauf nur einmal bauen
  function kbMyIds0() { const s = new Set((kbSt().linkIds || []).map(String)); const p = kbProfileId(); if (p) s.add(p); if (typeof kbAdmIds !== 'undefined') kbAdmIds.forEach(x => s.add(x)); (kbAppIds || []).forEach(x => s.add(x)); kbPilotLinks.forEach(x => s.add(x)); if (!kbAppIds) kbLoadAppIds(); return s; }
  // In der Wiz-fan-Club-App gebundene IDs (Main + Zweitaccounts, bestätigt) zählen automatisch mit
  var kbAppIds = null;
  var kbLinkNames = new Map();   // ID → Name aus der App-Verknüpfung
  var kbOthPil = new Set();   // Accounts, die andere Spieler steuern (nur als Admin lesbar)
  var kbSeeIds = new Set(), kbPilotLinks = new Set();   // 🕹️ Accounts, die du als Pilot steuerst
  async function kbLoadAppIds() { if (kbAppIds) return; kbAppIds = new Set();
    try { const db = RokAuth?.db?.(); if (!db || !RokAuth?.userId?.()) { kbAppIds = null; return; }
      let q = await db.from('governor_links').select('governor_id,kind,status,user_id,gov_name').eq('status', 'ok'); if (q.error) q = await db.from('governor_links').select('governor_id,kind,status').eq('status', 'ok').eq('user_id', RokAuth.userId());
      (q.data || []).forEach(x => { if (x.gov_name) kbLinkNames.set(String(x.governor_id), x.gov_name); });
      const me = RokAuth.userId(); (q.data || []).filter(x => x.kind === 'pilot' && (!x.user_id || x.user_id === me)).forEach(x => kbPilotLinks.add(String(x.governor_id))); (q.data || []).filter(x => x.kind === 'pilot' && x.user_id && x.user_id !== me).forEach(x => kbOthPil.add(String(x.governor_id))); (q.data || []).filter(x => x.kind !== 'pilot').forEach(x => { const g = String(x.governor_id); if (!x.user_id || x.user_id === me) kbAppIds.add(g); else kbSeeIds.add(g); });   // eigene → werden geladen · fremde (nur als Admin lesbar) → nur anzeigen, laden erst beim Anklicken
      kbAppIds.forEach(g => kbSeeIds.delete(g)); } catch {}
    if (kbAppIds.size && R.view === 'battles') renderKampf(); }
  var kbSiteNames = null;   // Governor-ID → Name auf der Website (leaderboard)
  async function kbLoadSiteNames() { if (kbSiteNames) return; kbSiteNames = new Map();
    try { const db = RokAuth?.db?.(), ids = [...kbMyIds()]; if (!db || !ids.length) return; const q = await db.from('leaderboard').select('username,governor_id').in('governor_id', ids);
      (q.data || []).forEach(x => { const g = String(x.governor_id || '').replace(/\D/g, ''); if (g && x.username) kbSiteNames.set(g, x.username); }); } catch {}
    if (kbSiteNames.size && R.view === 'battles') renderKampf(); }
  function kbIdName(id, names) { id = String(id); return kbSiteNames?.get(id) || (kbSt().idNames || {})[id] || names?.get(id) || kbLinkNames.get(id) || ''; }
  function kbAccNow() { return String(kbSt().acc || kbProfileId() || ''); }   // der Account, den die Seite gerade zeigt (ohne Auswahl: dein Main)
  function kbMine(pid) { const s = kbMyIds(), a = kbSt().acc; return !s.size || s.has(String(pid)) || (!!a && String(pid) === String(a)); }
  function kxRallyRows(pvp, all) {
    const st = kbSt();
    return (kxRally || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && (all || kxInRange(r.battle_start)) && (pvp ? !!r.is_pvp : !r.is_pvp))
      .map(r => ({ mail_id: r.mail_id, opponent_id: 'rally', battle_start: r.battle_start, player_id: r.player_id, npc_btype: r.npc_btype, npc_level: r.npc_level, group_size: Math.max(2, +r.members || 2), is_pvp: !!r.is_pvp, joined: true }));
  }
  function kbIsAoo(r) { if (r.map_role) return r.map_role === 'dungeon'; const g = +r.server_id; return g > 0 && g < 5000 && g !== +kbHomeSrv(r.player_id); }   // Ark of Osiris = eigenes Schlachtfeld („dungeon“); Heimat-Königreich & KvK = Weltkarte („gsmp“)
  function kbHomeSrv(pid) { const c = kbCache.get(String(pid)); if (!c) return 0; for (const r of c) if (r.map_role === 'gsmp' && +r.server_id < 10000) return +r.server_id; return 0; }
  // 🗓️ KvK-Zeitplan: jede KvK-Karte hat ihre eigene Server-ID (= C-Nummer). Start/Ende aus den Kämpfen, von Hand änderbar.
  var kbPlanMemo = { sig: '', v: null };
  function kbVisitId() {   // Admin schaut sich einen fremden Account an → dessen KvK-Zeitleiste statt der eigenen
    const a = String(kbSt().acc || ''); return a && kbAdmOnly(a) ? a : ''; }
  function kbAdmOnly(id) { const st = kbSt(); id = String(id); return typeof kbAdmIds !== 'undefined' && kbAdmIds.has(id) && !(st.linkIds || []).map(String).includes(id) && id !== kbProfileId() && ![...(kbAppIds || [])].map(String).includes(id); }
  var kbVisitMemo = { sig: '', v: [] };
  function kbKvkPlanOf(id) {   // nur aus den Kämpfen dieses Accounts (C-Nummer = Server ab 10000, mind. 20 PvP-Kämpfe)
    const rows = kbCache.get(id) || [], sig = id + '|' + rows.length + '|' + new Date().toISOString().slice(0, 13); if (kbVisitMemo.sig === sig) return kbVisitMemo.v;
    const M = new Map(); for (const r of rows) { const g = +r.server_id; if (!(g >= 10000) || (r.map_role && r.map_role !== 'gsmp') || !r.is_pvp || !r.battle_start) continue; const d = r.battle_start.slice(0, 10), o = M.get(g); if (!o) M.set(g, { a: d, b: d, n: 1 }); else { if (d < o.a) o.a = d; if (d > o.b) o.b = d; o.n++; } }
    const today = new Date().toISOString().slice(0, 10), out = [...M].filter(([, o]) => o.n >= 20).map(([g, o]) => { const live = Date.now() - Date.parse(o.b + 'T00:00:00Z') < 3 * 864e5; return { c: 'C' + g, n: 'C' + g, from: o.a, to: live ? today : o.b, live, edited: false, visit: true }; }).sort((a, b) => b.from.localeCompare(a.from));
    kbVisitMemo = { sig, v: out }; return out;
  }
  function kbKvkPlan() {   // nur die KvKs, die du selbst über „🆕 Neues KvK“ eingetragen hast (eure C-Nummer, eigener Start/Ende) – keine automatische Server-Nummer mehr
    { const vid = kbVisitId(); if (vid) return kbKvkPlanOf(vid); }
    const st = kbSt(), ed = st.kvkEdit || {}, hidK = st.kvkHide || {}, today = new Date().toISOString().slice(0, 10);
    const sig = JSON.stringify(ed) + JSON.stringify(hidK) + '|' + today; if (kbPlanMemo.sig === sig) return kbPlanMemo.v;
    const out = Object.entries(ed).filter(([c, e]) => e && e.from && !hidK[c]).map(([c, e]) => { const live = !e.to || e.to >= today; return { c, n: e.n || c, from: e.from, to: live ? today : e.to, end: e.to || null, live, edited: true }; })
      .sort((a, b) => b.from.localeCompare(a.from));
    kbPlanMemo = { sig, v: out }; return out;
  }
  function kbCNorm(c) { const n = +String(c || '').replace(/\D/g, ''); return n >= 16000 ? 'C' + (n - 2804) : n ? 'C' + n : ''; }   // alte Einträge mit Karten-Nummer (C16144) = C13340
  var kbAccKvkM = new Map();
  function kbAccKvks(acc) {   // alle KvKs, in denen dieser Account wirklich gekämpft hat (eine Karte = ein KvK), neuestes zuerst
    acc = String(acc || kbAccNow()); const st = kbSt(), rows = kbCache.get(acc) || (kbRows || []).filter(r => String(r.player_id) === acc), ed = kbVisitId() ? {} : st.kvkEdit || {}, hid = st.kvkHide || {};
    const sig = rows.length + '|' + (rows[0]?.battle_start || '') + '|' + JSON.stringify(ed) + JSON.stringify(hid) + new Date().toISOString().slice(0, 13), h = kbAccKvkM.get(acc); if (h && h.sig === sig) return h.v;
    const M = new Map(); for (const r of rows) { const g = +r.server_id; if (!(g >= 10000) || (r.map_role && r.map_role !== 'gsmp') || !r.is_pvp || !r.battle_start) continue; const d = r.battle_start.slice(0, 10), o = M.get(g); if (!o) M.set(g, { a: d, b: d, n: 1 }); else { if (d < o.a) o.a = d; if (d > o.b) o.b = d; o.n++; } }
    const today = new Date().toISOString().slice(0, 10), out = [];
    M.forEach((o, g) => { if (o.n < 20 || hid['C' + g] || hid[kbCOf(g)]) return; const c = kbCOf(g), ek = Object.keys(ed).find(k => kbCNorm(k) === c), e = ek ? ed[ek] : null, last = Date.now() - Date.parse(o.b + 'T00:00:00Z');
      const live = e ? (e.to ? e.to >= today : last < 12 * 864e5) : last < 3 * 864e5, near = (d) => d && Math.abs(Date.parse(d) - Date.parse(o.a)) < 60 * 864e5;
      const from = e && near(e.from) ? (e.fix ? e.from : e.from < o.a ? e.from : o.a) : o.a, to = live ? today : e && e.to ? (e.fix ? e.to : e.to > o.b ? e.to : o.b) : o.b;
      out.push({ srv: g, c, pc: ek || '', n: e && e.n && !/^C\d+$/i.test(e.n) ? e.n : c, from, to, end: live ? null : to, live, nf: o.n }); });
    out.sort((x, y) => y.from.localeCompare(x.from) || y.srv - x.srv); if (out.length) kbAccKvkM.set(acc, { sig, v: out }); return out; }
  function kbKvkRows(rows, k) { const a = Date.parse(k.from + 'T00:00:00'), b = Date.parse(k.to + 'T23:59:59');   // Kämpfe im KvK-Zeitraum (KvK-Karte: Server ab 10000)
    return (rows || []).filter(r => { const t = Date.parse(r.battle_start || ''); return t >= a && t <= b && (k.srv ? +r.server_id === k.srv : +r.server_id >= 10000); }); }
  function kbKvkPlanShown() {   // ⏱️ oben nur das aktuelle KvK des gewählten Accounts (ohne Auswahl: dein Main) – Freunde/Farmen erst, wenn du sie anklickst
    const st = kbSt(), id = String(st.acc || kbProfileId() || ''), P = kbKvkPlan(); if (!id) return [];
    const A = kbAccKvks(id), cur = A.find(k => k.live) || P.find(k => k.live && !A.some(x => x.c === kbCNorm(k.c)) && (id === kbProfileId() || !A.length)) || null, last = cur ? null : A[0] || null;   // läuft keins, steht dort das letzte KvK dieses Accounts
    const sel = [...A, ...P].find(k => st.days === 'custom' && st.from === k.from && st.to === k.to);   // gerade gewähltes KvK bleibt sichtbar
    const s = new Set(); return [cur, last, sel].filter(k => k && !s.has(kbCNorm(k.c)) && s.add(kbCNorm(k.c))); }
  function kbKvkOf(code) { const c = String(code || '').toUpperCase(); return c ? kbKvkPlan().find(k => k.c === c) || kbKvkPlan().find(k => kbCNorm(k.c) === kbCNorm(c)) || kbAccKvks().find(k => k.c === kbCNorm(c)) || null : null; }   // Ark of Osiris: eigener Schlachtfeld-Server (z. B. 3443), Königreich/KvK = 5-stellig (16144 …)
  // PvP = Kämpfe gegen Spieler, bei denen etwas passiert ist: eigene KP ODER Gegner-KP ODER eigene schwer Verwundete/Tote.
  // (Bis 12/2026 nur mit eigenen KP – Kämpfe mit reinen Verlusten fehlten dann, und jeder Trade war zu gut.)
  function kbIsPvp(r) { return !!r.is_pvp && (kbN(r.kill_points) > 0 || kbN(r.enemy_kill_points) > 0 || kbN(r.self_severe) > 0 || kbN(r.self_dead) > 0); }

  // ===== Truppentyp (geschätzt): erst nach Rüstungs-Formation, sonst nach Hauptkommandant =====
  const KB_FORM = { 17: 'inf', 20: 'inf', 2: 'arch', 19: 'arch', 9: 'cav', 13: 'cav', 21: 'cav', 3: 'siege' };   // Pincer = Inf, Wedge = Bogen, Delta = Kav, V = Belagerung
  const KB_TT = { inf: ['🛡️', 'Infanterie'], cav: ['🐎', 'Kavallerie'], arch: ['🏹', 'Bogenschützen'], siege: ['🪨', 'Belagerung'] };
  const KB_HERO_T = (() => { const o = {}, add = (t, l) => l.split(',').forEach(n => o[n.trim().toLowerCase()] = t);
    add('inf', 'Sun Tzu,Richard I,Charles Martel,Constantine I,Scipio Africanus,Scipio Africanus Prime,Leonidas I,Björn Ironside,Alexander the Great,Zenobia,Flavius Aetius,Gorgo,Liu Che,Heraclius,Sargon the Great,Bai Qi,William Wallace,Guan Yu,Tariq ibn Ziyad,Wak Chanil Ajaw,Harald Sigurdsson,Philip II,Tokugawa Ieyasu,Hua Mulan,Gaius Marius,Justinian I,Theodora,Martel');
    add('cav', 'Cao Cao,Minamoto no Yoshitsune,Pelagius,Baibars,Saladin,Attila,Takeda Shingen,Xiang Yu,Chandragupta Maurya,Alexander Nevsky,Belisarius,William I,Achilles,Ivan IV,Huo Qubing,El Cid,Lancelot,Bertrand du Guesclin,Jadwiga,Arthur Pendragon,Subutai,Genghis Khan,Tomoe Gozen');
    add('arch', 'Yi Seong-Gye,Hermann,Hermann Prime,Ramesses II,Henry V,Artemisia I,Nebuchadnezzar II,Amanitore,Zhuge Liang,Ashurbanipal,Dido,Yi Sun-sin,Edward of Woodstock,Tomyris,Gilgamesh,Shapur I,Kublai Khan,Qin Shi Huang,Boudica');
    add('siege', 'Mehmed II,Babur,Wu Zetian,Ivar the Boneless'); return o; })();
  var KB_HERO_TI = null;   // Truppentyp nach Bild-ID → funktioniert für deutsche und englische Namen (Iwan IV. = Ivan IV)
  function kbHeroT(n) { n = String(n || '').trim(); if (!n) return null; const d = KB_HERO_T[n.toLowerCase()]; if (d) return d;
    if (!KB_HERO_TI) { KB_HERO_TI = new Map(); Object.entries(KB_HERO_T).forEach(([k, t]) => { const id = hmIconId(k); if (id && !KB_HERO_TI.has(id)) KB_HERO_TI.set(id, t); }); }
    const id = hmIconId(n); return id ? KB_HERO_TI.get(id) || null : null; }
  function kbTroop(f, h1) { const ht = kbHeroT(h1); if (ht === 'siege' || +f === 3) return 'siege'; return KB_FORM[+f] || ht || null; }   // Belagerung: V-Formation oder Belagerungs-Kommandant geht immer vor
  function kbTT(r, side) { return side === 'enemy' ? kbTroop(r.enemy_formation, r.enemy_hero1) : kbTroop(r.self_formation, r.self_hero1); }
  function kbTTChip(t, big) { if (!t) return ''; const x = KB_TT[t]; return `<span class="inline-flex items-center gap-1 rounded-md border border-ink-600 bg-ink-900 px-1.5 py-0.5 ${big ? 'text-xs' : 'text-[10px]'} text-slate-200" title="Truppentyp (geschätzt nach Formation / Kommandant)">${x[0]} <span>${x[1]}</span></span>`; }
  // Kommandanten-Namen vereinheitlichen: der Spiel-Client schreibt sie in seiner Sprache (DE „Iwan IV.“ / EN „Ivan IV“) → immer der englische Name
  var KB_HERO_CANON = {"Julius Cäsar": "Julius Caesar", "Konstantin I": "Constantine I", "Johanna von Orléans": "Joan of Arc", "Boudicca": "Boudica", "Pelayo": "Pelagius", "Drachenulan": "Dragon Lancer", "Königin Tamar von Georgien": "Tamar", "Margarethe I": "Margaret I", "Siyaj K’ak’": "Siyaj K'ak'", "Pippin III": "Pepin III", "Aethelflaed": "Æthelflæd", "Æthelflaed": "Æthelflæd", "Aethelflæd": "Æthelflæd", "Ethelfleda": "Æthelflæd", "Ethelflaed": "Æthelflæd", "Choi Young": "Choe Yeong", "Choe Young": "Choe Yeong", "Achilleus": "Achilles", "Iwan IV.": "Ivan IV", "Iwan III.": "Ivan IV", "Friedrich I.": "Frederick I", "Yi Seong-gye": "Yi Seong-Gye", "Richard I.": "Richard I", "Zenturio": "Centurion", "Kleopatra VII.": "Cleopatra VII", "Osman I.": "Osman I", "Mehmed II.": "Mehmed II", "Dschingis Khan": "Genghis Khan", "Karl der Große": "Charlemagne", "Alexander der Große": "Alexander the Great", "Leonidas": "Leonidas I", "Artemisia I.": "Artemisia I", "Wilhelm I.": "William I", "Mathilde von Flandern": "Matilda of Flanders", "Lü Bu": "Lu Bu", "Kyros der Große": "Cyrus the Great", "Nebukadnezar II.": "Nebuchadnezzar II", "Moctezuma I.": "Moctezuma I", "Gilgamesch": "Gilgamesh", "Alexander Newski": "Alexander Nevsky", "Thutmosis III.": "Thutmose III", "Heinrich V.": "Henry V", "Herakleios": "Heraclius", "Perikles": "Pericles", "Justinian I.": "Justinian I", "Assurbanipal": "Ashurbanipal", "Lapu-Lapu": "Lapulapu", "Eleonore von Aquitanien": "Eleanor of Aquitaine", "Philipp II.": "Philip II", "Stephan I.": "Stephen III", "Johann Hunyadi": "John Hunyadi", "Artus Pendragon": "Arthur Pendragon", "Shapur I.": "Shapur I", "Hektor": "Hector", "Kasimir III.": "Casimir III", "David IV.": "David IV", "Gang Gam-chan": "Gang Gamchan", "Elisabeth I.": "Elizabeth I", "Karl Martell": "Charles Martel", "Konstantin der Große": "Constantine the Great", "Jeanne d’Arc": "Joan of Arc", "Pakal der Große": "Pakal the Great", "Kʼinich Janaabʼ Pakal": "Pakal the Great", "Ramses II.": "Ramesses II", "Sargon der Große": "Sargon the Great", "Süleyman I.": "Suleiman I", "Edward von Woodstock": "Edward of Woodstock", "Harald Hardrada": "Harald Sigurdsson", "Björn Eisenseite": "Björn Ironside", "Afonso I.": "Afonso I", "Pippin der Jüngere": "Pepin the Short", "Maria I.": "Mary I", "Margarete I.": "Margaret I", "Queen Tamar of Georgia": "Tamar", "Katharina": "Catherine I", "Selim I.": "Selim I", "Yi To": "Yi Do", "YiTo": "Yi Do"};
  function kbHeroN(n) { if (!n) return n; const t = String(n).trim(); return KB_HERO_CANON[t] || KB_HERO_CANON[t.replace(/\.$/, '')] || t; }
  function kbHeroNorm(rows, keys) { if (!rows || rows._hnN === rows.length) return; rows._hnN = rows.length; keys = keys || ['self_hero1', 'self_hero2', 'enemy_hero1', 'enemy_hero2']; for (const r of rows) { if (!r || r._hn) continue; r._hn = 1; kbNpcFix(r); for (const k of keys) if (r[k]) r[k] = kbHeroN(r[k]); } }
  function kbMarchOf(r) { return [r.self_hero1, r.self_hero2].filter(Boolean).join(' / ') || '–'; }
  function kbEnemyOf(r) { return kbFoeL.get(String(r.enemy_player_id)) || kbEnemyRaw(r); }
  function kbEnemyRaw(r) { return r.enemy_name ? (r.enemy_alliance ? `[${r.enemy_alliance}] ` : '') + r.enemy_name : null; }
  function kbN(v) { return +v || 0; }
  function kbAgg(rows) {
    const o = { battles: new Set(rows.map(r => r.mail_id)).size, rows: rows.length, kp: 0, sDead: 0, sSev: 0, sWound: 0, sHeal: 0, sPow: 0, sTroops: 0, eDead: 0, eSev: 0, eWound: 0, ePow: 0 };
    rows.forEach(r => { o.kp += kbN(r.kill_points); o.acc = (o.acc || 0) + kbN(r.acclaim); o.sDead += kbN(r.self_dead); o.sSev += kbN(r.self_severe); o.sWound += kbN(r.self_wounded); o.sHeal += kbN(r.self_healing); o.sPow += kbN(r.self_power_lost);
      o.sTroops += kbN(r.self_troops_start); o.eDead += kbN(r.enemy_dead); o.eSev += kbN(r.enemy_severe); o.eWound += kbN(r.enemy_wounded); o.ePow += kbN(r.enemy_power_lost); });
    return o;
  }
  var kbFiltM = { ref: null, m: new Map() };   // gleiche Filter → gleiche Liste (jede Seite fragt sie mehrmals ab)
  function kbFiltered(skipMarch) {
    const s = kbSt(), sig = JSON.stringify([!!skipMarch, s.acc, s.days, s.from, s.to, s.type, s.cat, s.march, s.enemy, s.pvpMode, [...kbMyIds()].join(), (kbRows || []).length, Math.floor(Date.now() / 6e4)]); if (kbFiltM.ref !== kbRows || kbFiltM.m.size > 12) kbFiltM = { ref: kbRows, m: new Map() };
    let v = kbFiltM.m.get(sig); if (!v) kbFiltM.m.set(sig, v = kbFiltered0(skipMarch)); return v.slice();
  }
  function kbFiltered0(skipMarch) {
    const st = kbSt(), rows = (kbRows || []).filter(r => kbMine(r.player_id));
    let from = null, to = null;
    if (st.days === 'custom') { from = st.from ? new Date(st.from + 'T00:00:00').getTime() : null; to = st.to ? new Date(st.to + 'T23:59:59').getTime() : null; }
    else if (+st.days > 0) from = kbDaysFrom(st.days);
    return rows.filter(r => { if (st.acc && String(r.player_id) !== st.acc) return false;
      if (st.type === 'pvp' && !kbIsPvp(r)) return false; if (st.type === 'pve' && r.is_pvp) return false;
      if (st.type === 'pve' && kbCatOf(r.npc_btype, r.group_size) === 'skip') return false;   // Karuak ohne Belohnung
      if (st.type === 'pve' && st.cat && kbCatOf(r.npc_btype, r.group_size) !== st.cat) return false;
      if (!skipMarch && st.march && kbMarchOf(r) !== st.march) return false;
      if (st.type === 'pvp' && st.enemy && kbEnemyOf(r) !== st.enemy) return false;
      if (st.type === 'pvp' && st.pvpMode === 'field' && kbIsAoo(r)) return false; if (st.type === 'pvp' && st.pvpMode === 'aoo' && !kbIsAoo(r)) return false;
      const t = r.battle_start ? Date.parse(r.battle_start) : NaN;
      if (from != null && !(t >= from)) return false; if (to != null && !(t <= to)) return false; return true; });
  }
  function kbHeroes(a, b) { return [a, b].filter(Boolean).map(esc).join(' / ') || '–'; }
  // Beute (rok_loot) + Gruppenkämpfe (rok_rallies) + optionale Item-Namen (rok_item_names)
  var kxLoot = null, kxRally = null, kxNames = {}, kxLoading = false;
  var kxLootBy = new Map(), kxBase = false;   // Account → Beute (nur der gerade gewählte Account wird geladen)
  function kxIds() { const st = kbSt(), a = String(st.acc || kbProfileId() || ''); return a ? [a] : []; }
  function kxLootPage() { return ['loot', 'pveo', 'kvkpve', 'ach', 'hist', 'week', 'scan'].includes(kbSt().page || 'battles'); }   // Beute wird nur auf diesen Seiten gebraucht
  function kxNeed() { return !kxLoading && (!kxBase || kxLootPage() && (!kxLoot || kxIds().some(i => !kxLootBy.has(i))) || kbHeatIds().some(i => !kbHeatBy.has(i))); }
  function kxLoadAll(db, table, cols, ...order) { return kbPages(() => order.reduce((q, o, i) => q.order(o, { ascending: i > 0 }), db.from(table).select(cols)), 200000); }
  async function kxLoadLoot(db, id) {   // Beute eines Accounts – beim nächsten Öffnen kommt nur dazu, was seitdem hochgeladen wurde
    const base = 'account,mail_id,idx,player_id,got_at,source,event_name,item_type,item_id,amount', kf = (r) => r.account + '|' + r.mail_id + '|' + r.idx;
    const so = (b) => b.order('got_at', { ascending: false }).order('account').order('mail_id').order('idx'), c = await kbIdbGet('loot:' + id); let raw = null;
    if (c && c.v === KB_IDB_V && Array.isArray(c.rows) && Date.now() - (c.full || 0) < KB_IDB_MAXAGE) {
      const neu = await kbPages(() => so(db.from('rok_loot').select(base + ',npc_btype,npc_level').eq('player_id', id).gte('uploaded_at', new Date(c.t - 36e5).toISOString())), 200000), nk = new Set(neu.map(kf));
      raw = neu.concat(c.rows.filter(r => !nk.has(kf(r)))); kbIdbPut('loot:' + id, { ...c, rows: raw, t: Date.now() });
    }
    if (!raw) { const t = Date.now(), all = (cols) => kbPages(() => so(db.from('rok_loot').select(cols).eq('player_id', id)), 200000, 6);
      try { raw = await all(base + ',npc_btype,npc_level'); } catch { raw = await all(base); } raw = kbUniq(raw, kf); kbIdbPut('loot:' + id, { v: KB_IDB_V, rows: raw, t, full: t }); }
    // dieselbe Mail kann unter zwei Account-Namen gespeichert sein (Uploader „Main“ + App „Mıʀøx“) → nur einmal zählen, gelöscht wird nichts
    kxLootBy.set(id, kxLootEcht(kbUniq(raw, r => r.mail_id + '|' + r.idx)));
  }
  // dieselbe Beute aus zwei Spiel-Installationen: gleiche Sekunde, gleicher Inhalt, aber die Mail-Nummer endet anders (PC …35, MuMu …14) → nur einmal zählen
  function kxLootEcht(L) { const M = new Map(), S = new Map(), weg = new Set(); L.forEach(r => { const a = M.get(r.mail_id); if (a) a.push(r); else M.set(r.mail_id, [r]); });
    M.forEach((A, id) => { const a = A[0], e = String(id).slice(-2), k = [a.player_id, a.got_at, a.source, a.event_name, A.map(r => r.idx + ':' + r.item_type + ':' + r.item_id + ':' + r.amount).sort().join()].join('|');
      if (!S.has(k)) S.set(k, e); else if (S.get(k) !== e) weg.add(id); });
    return weg.size ? L.filter(r => !weg.has(r.mail_id)) : L; }
  function kxBau() {   // geladene Beute zusammensetzen, sobald sie für die gewählten Accounts da ist
    kxLoot = kxIds().some(i => !kxLootBy.has(i)) ? null : [...kxLootBy.values()].flat().concat(kbBarbLoot()); pvMemo.k = ''; if (kxLoot) { kbRwV++; kbCurKey = null; if (kbRows) kbApply(); }
  }
  async function loadKampfExtra(force) {
    if (kxLoading || (!force && !kxNeed())) return; kxLoading = true;
    if (force) { kxLootBy.clear(); kbHeatBy.clear(); kxBase = false; }
    const wantL = kxLootPage(); if (kxIds().some(i => !kxLootBy.has(i))) kxLoot = null;   // anderer Account → erst „Lädt …“ statt falscher Nullen
    const RC = 'account,mail_id,player_id,battle_start,leader_name,leader_alliance,members,my_hero1,my_hero2,group_kill_points,group_severe,group_dead,enemy_kill_points,opponents,enemy_names,enemy_alliances,is_pvp', jobs = [];
    try { const db = RokAuth.db?.(); if (!db) throw new Error('offline');
      if (force) for (const i of kxIds()) { await kbIdbDel('loot:' + i); await kbIdbDel('heat:' + i); }
      if (wantL) kxIds().filter(i => !kxLootBy.has(i)).forEach(i => jobs.push(kxLoadLoot(db, i).catch(e => { console.warn('Beute', e?.message || e); kxLootBy.set(i, []); })));
      kbHeatIds().filter(i => !kbHeatBy.has(i)).forEach(i => jobs.push(kbLoadHeat(db, i).catch(e => { console.warn('Heatmap-Punkte', e?.message || e); kbHeatBy.set(i, []); })));
      if (!kxBase) {
        jobs.push((async () => { for (const c of [RC + ',npc_btype,npc_level,pos_x,pos_y,map_role', RC + ',npc_btype,npc_level', RC]) { try { kxRally = await kxLoadAll(db, 'rok_rallies', c, 'battle_start', 'account', 'mail_id'); break; } catch { kxRally = []; } }   // neueste Spalten zuerst (SQL v9: Ort)
          kxRally = kbUniq(kxRally || [], r => r.player_id + '|' + r.battle_start + '|' + (r.group_kill_points ?? '') + '|' + (r.enemy_kill_points ?? ''));   // gleicher Gruppenkampf in mehreren Mails nur einmal zählen
          kbHeroNorm(kxRally, ['my_hero1', 'my_hero2']); })());
        jobs.push((async () => { try { kbBarbD = await kxLoadAll(db, 'rok_barb_daily', 'player_id,day,march,src,account,hero1,hero2,n,chains,wounded,severe,dead,loot', 'day', 'player_id', 'march', 'src'); } catch { kbBarbD = kbBarbD || []; } kbHeroNorm(kbBarbD, ['hero1', 'hero2']); kbBarbV++; kbCurKey = null; })());
        jobs.push((async () => { try { const { data } = await db.from('rok_item_names').select('item_type,item_id,name'); kxNames = {}; (data || []).forEach(r => { kxNames[r.item_type + '_' + r.item_id] = r.name; }); } catch { kxNames = {}; } })());
      }
      await Promise.all(jobs); kxBase = true;
    } catch (e) { console.warn('Zusatzdaten', e?.message || e); kxBase = true; if (wantL) kxIds().forEach(i => { if (!kxLootBy.has(i)) kxLootBy.set(i, []); }); kbHeatIds().forEach(i => { if (!kbHeatBy.has(i)) kbHeatBy.set(i, []); }); kxRally = kxRally || []; }
    kxBau();
    { const H = [...kbHeatBy.values()].flat(); if (!kbHeat || H.length !== kbHeat.length || force) { kbHeat = H; kbHeatV++; } }
    kxLoading = false; if (R.view === 'battles') renderKampf();
  }
  // Bekannte Gegenstände (aus den Kampfberichten abgeglichen: Menge pro Drop + Häufigkeit) – Reihenfolge der Gruppen = Anzeige
  var KX_GROUPS = [['crystal', '💎 Kristalle'], ['gem', '💠 Edelsteine'], ['speed', '⏱️ Beschleuniger'], ['mat', '🧱 Materialien'], ['res', '🌾 Ressourcen'], ['other', '📦 Sonstiges']];
  var KX_ITEMS = {
    '1_9': ['crystal', 'Kristalle'],
    '2_26': ['gem', '10 Edelsteine'], '2_145': ['other', 'Pfeil des Widerstands'], '2_28': ['gem', '100 Edelsteine'],
    // aus den Baulur-Belohnungen (vom Spieler im Spiel nachgesehen, 03.12.2026)
    '2_60': ['speed', '30-Min. Universal-Beschleuniger'], '2_65': ['speed', '30-Min. Baubeschleuniger'], '2_85': ['speed', '30-Min. Forschungsbeschleuniger'],
    // Beschleuniger nach Schema (Bau 61–70, Training 71–80, Forschung 81–90, Heilung 91–100; je 1m/5m/10m/15m/30m/60m/3h/8h/15h/24h) + Wissensbücher
    '2_61': ['speed', '1-Min. Baubeschleuniger'], '2_62': ['speed', '5-Min. Baubeschleuniger'], '2_63': ['speed', '10-Min. Baubeschleuniger'], '2_64': ['speed', '15-Min. Baubeschleuniger'], '2_66': ['speed', '60-Min. Baubeschleuniger'], '2_67': ['speed', '3-Std. Baubeschleuniger'], '2_68': ['speed', '8-Std. Baubeschleuniger'], '2_69': ['speed', '15-Std. Baubeschleuniger'], '2_70': ['speed', '24-Std. Baubeschleuniger'], '2_73': ['speed', '10-Min. Trainingsbeschleuniger'], '2_74': ['speed', '15-Min. Trainingsbeschleuniger'], '2_75': ['speed', '30-Min. Trainingsbeschleuniger'], '2_76': ['speed', '60-Min. Trainingsbeschleuniger'], '2_77': ['speed', '3-Std. Trainingsbeschleuniger'], '2_78': ['speed', '8-Std. Trainingsbeschleuniger'], '2_79': ['speed', '15-Std. Trainingsbeschleuniger'], '2_80': ['speed', '24-Std. Trainingsbeschleuniger'], '2_81': ['speed', '1-Min. Forschungsbeschleuniger'], '2_82': ['speed', '5-Min. Forschungsbeschleuniger'], '2_83': ['speed', '10-Min. Forschungsbeschleuniger'], '2_84': ['speed', '15-Min. Forschungsbeschleuniger'], '2_86': ['speed', '60-Min. Forschungsbeschleuniger'], '2_87': ['speed', '3-Std. Forschungsbeschleuniger'], '2_88': ['speed', '8-Std. Forschungsbeschleuniger'], '2_89': ['speed', '15-Std. Forschungsbeschleuniger'], '2_90': ['speed', '24-Std. Forschungsbeschleuniger'], '2_91': ['speed', '1-Min. Heilbeschleuniger'], '2_93': ['speed', '10-Min. Heilbeschleuniger'], '2_94': ['speed', '15-Min. Heilbeschleuniger'], '2_95': ['speed', '30-Min. Heilbeschleuniger'], '2_96': ['speed', '60-Min. Heilbeschleuniger'], '2_97': ['speed', '3-Std. Heilbeschleuniger'], '2_98': ['speed', '8-Std. Heilbeschleuniger'], '2_99': ['speed', '15-Std. Heilbeschleuniger'], '2_100': ['speed', '24-Std. Heilbeschleuniger'], '2_128': ['other', 'Wissensbuch Stufe 1 (100 EP)'], '2_129': ['other', 'Wissensbuch Stufe 2 (500 EP)'],
    '2_7006': ['res', 'Lv.-2-Ressourcenpaket'], '2_58': ['speed', '5-Min. Universal-Beschleuniger'], '2_182': ['other', 'Notfall-Aktionspunkte (50)'], '2_109': ['other', 'Buch der Verpflichtungen'],
    '2_47': ['other', 'Silberschlüssel'], '2_48': ['other', 'Goldschlüssel'], '2_7051': ['mat', 'Material-Truhe (grau)'], '2_7052': ['mat', 'Material-Truhe (grün)'], '2_7053': ['mat', 'Material-Truhe (blau)'], '2_9998': ['other', 'Sternenlicht-Skulptur'], '2_124': ['other', 'Aktionspunkte (100)'],
    '2_113': ['other', '12-Std. Holz-Bonus'], '2_115': ['other', '12-Std. Bonus (Schild)'],
    '2_34': ['speed', '1-Min. Beschleuniger'], '2_71': ['speed', '1-Min. Trainingsbeschleuniger'], '2_72': ['speed', '5-Min. Trainingsbeschleuniger'], '2_92': ['speed', '5-Min. Heilbeschleuniger'],
    '2_412': ['mat', 'Leder (normal)'], '2_413': ['mat', 'Eisenerz (normal)'], '2_414': ['mat', 'Tierknochen (normal)'], '2_417': ['mat', 'Ebenholz (normal)'], '2_419': ['mat', 'Leder (fortgeschritten)'], '2_420': ['mat', 'Eisenerz (fortgeschritten)'], '2_421': ['mat', 'Tierknochen (fortgeschritten)'], '2_424': ['mat', 'Ebenholz (fortgeschritten)'],
    '2_141': ['res', '1.000 Nahrung'], '2_142': ['res', '1.000 Holz'], '2_143': ['res', '750 Stein'], '2_144': ['res', '500 Gold'], '2_7005': ['res', 'Ressourcenpaket C Stufe 1'],
    '2_130': ['other', 'Wissensbuch Stufe 3 (1.000 EP)'],
    // 26.12.2026: mit den Drop-Raten von Kahar, Baulur und Karuak abgeglichen (Pakete je Ressource: 6 Größen hintereinander; 901–912 = Elite-Level 5/10/15 je Schwierigkeit)
    '2_1': ['res', '10.000 Nahrung'], '2_2': ['res', '50.000 Nahrung'], '2_3': ['res', '150.000 Nahrung'], '2_4': ['res', '500.000 Nahrung'], '2_5': ['res', '1.500.000 Nahrung'], '2_6': ['res', '5.000.000 Nahrung'], '2_7': ['res', '10.000 Holz'], '2_8': ['res', '50.000 Holz'], '2_9': ['res', '150.000 Holz'], '2_10': ['res', '500.000 Holz'], '2_11': ['res', '1.500.000 Holz'], '2_12': ['res', '5.000.000 Holz'], '2_13': ['res', '7.500 Stein'], '2_14': ['res', '37.500 Stein'], '2_15': ['res', '112.500 Stein'], '2_16': ['res', '375.000 Stein'], '2_17': ['res', '1.125.000 Stein'], '2_18': ['res', '3.750.000 Stein'], '2_19': ['res', '3.000 Gold'], '2_20': ['res', '15.000 Gold'], '2_21': ['res', '50.000 Gold'], '2_22': ['res', '200.000 Gold'], '2_23': ['res', '600.000 Gold'], '2_24': ['res', '2.000.000 Gold'], '2_27': ['gem', '50 Edelsteine'], '2_29': ['gem', '200 Edelsteine'], '2_30': ['gem', '500 Edelsteine'], '2_31': ['gem', '1.000 Edelsteine'], '2_36': ['speed', '60-Min. Universal-Beschleuniger'], '2_37': ['speed', '3-Std. Universal-Beschleuniger'], '2_38': ['speed', '8-Std. Universal-Beschleuniger'], '2_39': ['speed', '15-Std. Universal-Beschleuniger'], '2_40': ['speed', '24-Std. Universal-Beschleuniger'], '2_41': ['speed', '72-Std. Universal-Beschleuniger'], '2_147': ['other', 'Wissensbuch Stufe 4'], '2_148': ['other', 'Wissensbuch Stufe 5'], '2_149': ['other', 'Wissensbuch Stufe 6'], '2_150': ['other', 'Wissensbuch Stufe 7'], '2_190': ['other', 'Kristallschlüssel'], '2_234': ['other', 'Saison-Münzen'], '2_7054': ['mat', 'Material-Truhe (lila)'], '2_901': ['other', 'Karuak Easy 5: Kristalle pro Stunde'], '2_902': ['other', 'Karuak Easy 10: Kristalle pro Stunde'], '2_903': ['other', 'Karuak Easy 15: Kristalle pro Stunde'], '2_904': ['other', 'Karuak Normal 5: Kristalle pro Stunde'], '2_905': ['other', 'Karuak Normal 10: Kristalle pro Stunde'], '2_906': ['other', 'Karuak Normal 15: Kristalle pro Stunde'], '2_907': ['other', 'Karuak Hard 5: Kristalle pro Stunde'], '2_908': ['other', 'Karuak Hard 10: Kristalle pro Stunde'], '2_909': ['other', 'Karuak Hard 15: Kristalle pro Stunde'], '2_910': ['other', 'Karuak Nightmare 5: Kristalle pro Stunde'], '2_911': ['other', 'Karuak Nightmare 10: Kristalle pro Stunde'], '2_912': ['other', 'Karuak Nightmare 15: Kristalle pro Stunde'] };
  var KX_GEM = { 26: 10, 27: 50, 28: 100, 29: 200, 30: 500, 31: 1000 };   // Edelstein-Pakete
  var KX_ICON = { '1_9': 'ressourcen/crystal.webp', '2_26': 'ressourcen/gems.png', '2_28': 'ressourcen/gems.png', '2_60': 'sonstiges/SpeedUniversal.png', '2_65': 'sonstiges/SpeedBuilding.png', '2_85': 'sonstiges/SpeedResearch.png', '2_47': 'sonstiges/silverkey.png', '2_48': 'sonstiges/goldkey.png', '2_34': 'sonstiges/SpeedUniversal.png', '2_71': 'sonstiges/SpeedTraining.png', '2_72': 'sonstiges/SpeedTraining.png', '2_92': 'sonstiges/SpeedHealing.png',
    '2_412': 'mats/matleathergrey.png', '2_413': 'mats/matstonegrey.png', '2_414': 'mats/matbonesgrey.png', '2_417': 'mats/matwoodgrey.png', '2_141': 'ressourcen/corn.png', '2_142': 'ressourcen/wood.png', '2_143': 'ressourcen/stone.png', '2_144': 'ressourcen/gold.png', '2_7005': 'ressourcen/cornmore.png' , '2_61': 'sonstiges/SpeedBuilding.png', '2_62': 'sonstiges/SpeedBuilding.png', '2_63': 'sonstiges/SpeedBuilding.png', '2_64': 'sonstiges/SpeedBuilding.png', '2_66': 'sonstiges/SpeedBuilding.png', '2_67': 'sonstiges/SpeedBuilding.png', '2_68': 'sonstiges/SpeedBuilding.png', '2_69': 'sonstiges/SpeedBuilding.png', '2_70': 'sonstiges/SpeedBuilding.png', '2_73': 'sonstiges/SpeedTraining.png', '2_74': 'sonstiges/SpeedTraining.png', '2_75': 'sonstiges/SpeedTraining.png', '2_76': 'sonstiges/SpeedTraining.png', '2_77': 'sonstiges/SpeedTraining.png', '2_78': 'sonstiges/SpeedTraining.png', '2_79': 'sonstiges/SpeedTraining.png', '2_80': 'sonstiges/SpeedTraining.png', '2_81': 'sonstiges/SpeedResearch.png', '2_82': 'sonstiges/SpeedResearch.png', '2_83': 'sonstiges/SpeedResearch.png', '2_84': 'sonstiges/SpeedResearch.png', '2_86': 'sonstiges/SpeedResearch.png', '2_87': 'sonstiges/SpeedResearch.png', '2_88': 'sonstiges/SpeedResearch.png', '2_89': 'sonstiges/SpeedResearch.png', '2_90': 'sonstiges/SpeedResearch.png', '2_91': 'sonstiges/SpeedHealing.png', '2_93': 'sonstiges/SpeedHealing.png', '2_94': 'sonstiges/SpeedHealing.png', '2_95': 'sonstiges/SpeedHealing.png', '2_96': 'sonstiges/SpeedHealing.png', '2_97': 'sonstiges/SpeedHealing.png', '2_98': 'sonstiges/SpeedHealing.png', '2_99': 'sonstiges/SpeedHealing.png', '2_100': 'sonstiges/SpeedHealing.png', '2_58': 'sonstiges/SpeedUniversal.png', '2_124': 'ressourcen/ap.png', '2_182': 'ressourcen/ap.png', '2_419': 'mats/matleathergreen.png', '2_420': 'mats/matstonegreen.png', '2_421': 'mats/matbonesgreen.png', '2_424': 'mats/matwoodgreen.png', '2_7051': 'mats/choicematchest.png', '2_7052': 'mats/choicematchest.png', '2_7053': 'mats/choicematchest.png', '2_7006': 'ressourcen/cornmore.png',
    '2_1': 'ressourcen/corn.png', '2_2': 'ressourcen/corn.png', '2_3': 'ressourcen/corn.png', '2_4': 'ressourcen/corn.png', '2_5': 'ressourcen/corn.png', '2_6': 'ressourcen/corn.png', '2_7': 'ressourcen/wood.png', '2_8': 'ressourcen/wood.png', '2_9': 'ressourcen/wood.png', '2_10': 'ressourcen/wood.png', '2_11': 'ressourcen/wood.png', '2_12': 'ressourcen/wood.png', '2_13': 'ressourcen/stone.png', '2_14': 'ressourcen/stone.png', '2_15': 'ressourcen/stone.png', '2_16': 'ressourcen/stone.png', '2_17': 'ressourcen/stone.png', '2_18': 'ressourcen/stone.png', '2_19': 'ressourcen/gold.png', '2_20': 'ressourcen/gold.png', '2_21': 'ressourcen/gold.png', '2_22': 'ressourcen/gold.png', '2_23': 'ressourcen/gold.png', '2_24': 'ressourcen/gold.png', '2_27': 'ressourcen/gems.png', '2_29': 'ressourcen/gems.png', '2_30': 'ressourcen/gems.png', '2_31': 'ressourcen/gems.png', '2_36': 'sonstiges/SpeedUniversal.png', '2_37': 'sonstiges/SpeedUniversal.png', '2_38': 'sonstiges/SpeedUniversal.png', '2_39': 'sonstiges/SpeedUniversal.png', '2_40': 'sonstiges/SpeedUniversal.png', '2_41': 'sonstiges/SpeedUniversal.png', '2_147': 'sonstiges/img_icon_item_273.png', '2_148': 'sonstiges/img_icon_item_273.png', '2_149': 'sonstiges/img_icon_item_273.png', '2_150': 'sonstiges/img_icon_item_273.png', '2_128': 'sonstiges/img_icon_item_273.png', '2_129': 'sonstiges/img_icon_item_273.png', '2_130': 'sonstiges/img_icon_item_273.png', '2_190': 'ressourcen/crystalchest.png', '2_7054': 'mats/choicematchest.png', '2_901': 'ressourcen/crystal.webp', '2_902': 'ressourcen/crystal.webp', '2_903': 'ressourcen/crystal.webp', '2_904': 'ressourcen/crystal.webp', '2_905': 'ressourcen/crystal.webp', '2_906': 'ressourcen/crystal.webp', '2_907': 'ressourcen/crystal.webp', '2_908': 'ressourcen/crystal.webp', '2_909': 'ressourcen/crystal.webp', '2_910': 'ressourcen/crystal.webp', '2_911': 'ressourcen/crystal.webp', '2_912': 'ressourcen/crystal.webp' };
  var KX_GICON = { crystal: 'ressourcen/crystal.webp', gem: 'ressourcen/gems.png', speed: 'sonstiges/SpeedUniversal.png', mat: 'mats/randommats.png', res: 'ressourcen/cornmore.png' };
  function kxIcon(t, id) { const f = KX_ICON[t + '_' + id] || KX_GICON[kxGroupOf(t, id)]; return f ? `<img src="icons/${f}" alt="" class="inline-block w-5 h-5 object-contain mr-1.5 align-middle" loading="lazy">` : '<span class="inline-block w-5 mr-1.5 text-center">📦</span>'; }
  function kxGroupOf(t, id) { return (KX_ITEMS[t + '_' + id] || [])[0] || (t === 1 ? 'res' : 'other'); }
  function kxItemName(t, id) { const k = t + '_' + id, own = kxNames[k]; return KX_ITEMS[k]?.[1] || (own && !/^name hier$/i.test(own.trim()) ? own : (t === 1 ? `Ressource #${id}` : `Gegenstand #${id}`)); }
  function kbDaysFrom(n) { if (+n === 1) return Date.now() - 864e5; const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (+n - 1)); return d.getTime(); }
  function kxInRange(ts) {
    const st = kbSt(); const t = ts ? Date.parse(ts) : NaN;
    if (st.days === 'custom') { const f = st.from ? new Date(st.from + 'T00:00:00').getTime() : null, to = st.to ? new Date(st.to + 'T23:59:59').getTime() : null;
      return (f == null || t >= f) && (to == null || t <= to); }
    return !(+st.days > 0) || t >= kbDaysFrom(st.days);
  }
  function kxSections(mode) {
    if (kxNeed()) loadKampfExtra();
    if (!kxLoot) return '';
    const st = kbSt(), th = 'py-2 px-2 font-medium', td = 'py-1 px-2 text-right tabular-nums';
    const accOk = r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow());
    // Beute
    const isLoot = mode === 'loot', pve = isLoot || st.type === 'pve', cat = pve ? st.cat || '' : '';
    const loot = kxLoot.filter(r => { if (!accOk(r) || !kxInRange(r.got_at)) return false; const c = kxLootCat(r); return c !== 'skip' && (!cat || c === cat) && (c !== 'kahar' || kxGroupOf(+r.item_type, +r.item_id) !== 'other'); });   // 👹 Kahar: Kristalle, Beschleuniger, Materialien (unbekannte Gegenstände ausgeblendet)
    const agg = new Map(); loot.forEach(r => { const k = r.item_type + '_' + r.item_id; const o = agg.get(k) || { t: r.item_type, id: r.item_id, amt: 0, seen: 0 }; o.amt += +r.amount || 0; o.seen++; agg.set(k, o); });
    const gi = (o) => KX_GROUPS.findIndex(g => g[0] === kxGroupOf(o.t, o.id));
    const items = [...agg.values()].sort((a, b) => gi(a) - gi(b) || b.amt - a.amt);
    const nNpc = new Set(loot.filter(r => r.source !== 'event').map(r => r.mail_id + r.idx.split('_')[0])).size, nEv = new Set(loot.filter(r => r.source === 'event').map(r => r.mail_id)).size;
    const lootBox = `<section id="kxLootBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300">🎁 <span>Belohnungen</span>${cat ? ' – <span>' + kbCatLabel(cat) + '</span>' : ''}</h2>
      <p class="text-xs text-slate-400 mb-3">Was du im gewählten Zeitraum aus NPC-Kämpfen (${fmt(nNpc)} besiegte Ziele) und eigenen Belohnungs-Mails (${fmt(nEv)} Mails, z. B. Raid-Boss) bekommen hast.</p>
      ${items.length ? `<div class="overflow-x-auto rounded-lg border border-ink-700"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700">
        <th class="${th} text-left">Gegenstand</th><th class="${th} text-right">Menge</th><th class="${th} text-right">Gesehen</th></tr></thead>
        <tbody>${items.map((o, i) => { const g = kxGroupOf(o.t, o.id), head = !i || kxGroupOf(items[i - 1].t, items[i - 1].id) !== g;
          return (head ? `<tr class="bg-ink-900/60"><td colspan="3" class="py-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-gold-300">${KX_GROUPS.find(x => x[0] === g)[1]}</td></tr>` : '')
            + `<tr class="border-b border-ink-800/60"><td class="py-1 px-2 pl-4">${kxIcon(o.t, o.id)}${esc(kxItemName(o.t, o.id))}</td><td class="${td} text-gold-300">${fmt(o.amt)}</td><td class="${td} text-slate-400">${fmt(o.seen)}×</td></tr>`; }).join('')}</tbody></table></div>
        <div class="mt-2 text-[11px] text-slate-500">Menge = alles zusammen, Gesehen = wie oft der Gegenstand gedroppt ist. Unbekannte Gegenstände stehen als #Nummer unter „Sonstiges“.</div>` : '<div class="text-sm text-slate-500">Keine Beute in diesem Zeitraum.</div>'}</section>`;
    // Gruppenkämpfe
    const modeOk = (r) => st.type !== 'pvp' || (st.pvpMode === 'field' ? !kbIsAoo(r) : st.pvpMode === 'aoo' ? kbIsAoo(r) : true);   // KvK-Ansicht: keine Ark of Osiris
    const ral = (kxRally || []).filter(r => accOk(r) && kxInRange(r.battle_start) && modeOk(r) && (st.type === 'pvp' ? !!r.is_pvp : !r.is_pvp && (!cat || kbCatOf(r.npc_btype, 2) === cat)));
    // eigene Rallys + Garnisonen aus den Kampfberichten (wie vorher in der Heatmap)
    const OG = new Map(); if (st.type === 'pvp') (kbRows || []).forEach(r => { if (!kbIsPvp(r) || !(+r.group_size > 1) || !accOk(r) || !kxInRange(r.battle_start) || !modeOk(r)) return; const k = String(r.parent_id || r.mail_id), o = OG.get(k) || { r, kp: 0, ek: 0, n: 0, sev: 0 }; o.kp += +r.kill_points || 0; o.ek += +r.enemy_kill_points || 0; o.sev += +r.enemy_severe || 0; o.n++; OG.set(k, o); });
    const OGL = [...OG.values()].sort((a, b) => Date.parse(b.r.battle_start) - Date.parse(a.r.battle_start));
    const ownBox = OGL.length ? `<div class="text-xs font-semibold text-slate-200 mt-1 mb-1">🚩 <span>Deine Rallys &amp; Garnisonen</span> <span class="text-[11px] text-slate-500 font-normal">${fmt(OGL.length)} · ${short(OGL.reduce((a, o) => a + o.kp, 0))} KP</span></div>
      <div class="overflow-x-auto rounded-lg border border-ink-700 mb-4"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700"><th class="${th} text-left">Zeit</th><th class="${th} text-left">Art</th><th class="${th} text-left">Ort</th><th class="${th} text-left">Gegner</th><th class="${th} text-right">KP</th><th class="${th} text-right">Gegner-KP</th><th class="${th} text-right">KP-Trade</th></tr></thead>
      <tbody>${OGL.slice(0, 100).map(o => { const r = o.r, gar = /"ct":(5|7)[,}]/.test(r.self_gear || '') || r.joined, kpt = o.ek ? o.kp / o.ek : null; return `<tr class="border-b border-ink-800/60"><td class="py-1 px-2 whitespace-nowrap text-slate-400">${new Date(r.battle_start).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</td><td class="py-1 px-2">${gar ? '🏯 <span>Garnison</span>' : '🚩 Rally'}</td><td class="py-1 px-2 text-slate-400 tabular-nums">${r.pos_x != null ? Math.round(+r.pos_x / 6) + ':' + Math.round(+r.pos_y / 6) : '–'}</td><td class="py-1 px-2 text-slate-300 truncate max-w-[12rem]" translate="no">${esc((r.enemy_alliance ? '[' + r.enemy_alliance + '] ' : '') + (r.enemy_name || '–'))}${o.n > 1 ? ` <span class="text-slate-500">+${o.n - 1}</span>` : ''}</td><td class="${td} text-gold-300">${short(o.kp)}</td><td class="${td} text-red-300">${short(o.ek)}</td><td class="${td} ${kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${kpt == null ? '∞' : dec(kpt, 2) + ' : 1'}</td></tr>`; }).join('')}</tbody></table></div>` : '';
    const rSum = ral.reduce((a, r) => a + (+r.group_kill_points || 0), 0);
    const rallyBox = `<section id="kxRallyBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300">🛡️ Gruppenkämpfe (Rally / Garnison)</h2>
      ${ownBox}<p class="text-xs text-slate-400 mb-3">Kämpfe, bei denen du nur Teilnehmer warst. Die Kill Points sind die <b>Summe der ganzen Gruppe</b> – deinen eigenen Anteil speichert das Spiel nicht im Bericht.</p>
      ${ral.length ? `<div class="text-[11px] text-slate-500 mb-2">${fmt(ral.length)} Gruppenkämpfe · zusammen ${short(rSum)} KP (Gruppe)</div>
        <div class="overflow-x-auto rounded-lg border border-ink-700"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700">
        <th class="${th} text-left">Zeit</th><th class="${th} text-left">Anführer</th><th class="${th} text-left">Deine Kdt.</th><th class="${th} text-right">Teiln.</th><th class="${th} text-left">Gegner</th><th class="${th} text-right">KP Gruppe</th><th class="${th} text-right">SV Gruppe</th></tr></thead>
        <tbody>${ral.slice(0, 100).map(r => `<tr class="border-b border-ink-800/60"><td class="py-1 px-2 whitespace-nowrap text-slate-400">${r.battle_start ? new Date(r.battle_start).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '–'}</td>
          <td class="py-1 px-2">${r.leader_alliance ? `[${esc(r.leader_alliance)}] ` : ''}${esc(r.leader_name || '–')}</td><td class="py-1 px-2 text-slate-400">${kbHeroes(r.my_hero1, r.my_hero2)}</td><td class="${td}">${fmt(r.members)}</td>
          <td class="py-1 px-2 text-slate-400">${r.is_pvp ? '' : '🪓 '}${esc(r.enemy_alliances || r.enemy_names || '–')}</td><td class="${td} text-gold-300">${short(r.group_kill_points)}</td><td class="${td} text-emerald-300">${short(r.group_severe)}</td></tr>`).join('')}</tbody></table></div>
        ${ral.length > 100 ? '<div class="mt-2 text-[11px] text-slate-500">Nur die letzten 100.</div>' : ''}` : '<div class="text-sm text-slate-500">Keine Gruppenkämpfe in diesem Filter.</div>'}</section>`;
    return isLoot ? lootBox : (pve ? '' : rallyBox);   // Loot-Seite: Belohnungen · PvP: Gruppenkämpfe
  }
  // Trade = Gegner-Verluste (Tote + schwer verwundet) pro eigene Verluste
  function kbTrade(a) { const own = a.sDead + a.sSev, en = a.eDead + a.eSev; return own > 0 ? en / own : (en > 0 ? Infinity : null); }
  function kbRatioTxt(v) { return v == null ? '–' : v === Infinity ? '∞' : dec(v, v < 10 ? 2 : 0); }
  // Sortierbare Tabelle: cols = [{k, l, v(row), f(row), left, c}]
  function kbTable(tab, cols, rows, defSort, limit) {
    if (rows.length > 1) cols = cols.filter(c => c.left || ['kp', 'battles', 'rows', 'det', 'n'].includes(c.k) || rows.some(r => { const v = c.v(r); return typeof v === 'string' ? v : v && v !== Infinity; }));   // Spalten, in denen überall 0 steht, weglassen
    const st = kbSt(), so = (st.sort = st.sort || {})[tab] || defSort, col = cols.find(c => c.k === so.k) || cols.find(c => c.k === defSort.k);
    const val = (r) => { const v = col.v(r); return v === Infinity ? 1e18 : v == null ? -1e18 : v; };
    const sorted = rows.slice().sort((a, b) => { const x = val(a), y = val(b); const r = typeof x === 'string' ? String(x).localeCompare(String(y)) : x - y; return so.dir === 'asc' ? r : -r; });
    const shown = limit ? sorted.slice(0, limit) : sorted;
    const th = (c) => `<th class="py-2 px-2 font-medium ${c.left ? 'text-left' : 'text-right'} whitespace-nowrap"><button type="button" data-kbsort="${tab}|${c.k}" class="hover:text-gold-300 ${c.k === col.k ? 'text-gold-300' : ''}">${c.l}${c.k === col.k ? `<span> ${so.dir === 'asc' ? '▲' : '▼'}</span>` : ''}</button></th>`;
    return { n: sorted.length, html: `<div class="overflow-x-auto rounded-lg border border-ink-700"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700">${cols.map(th).join('')}</tr></thead>
      <tbody>${shown.map(r => `<tr class="border-b border-ink-800/60 hover:bg-ink-800/40">${cols.map(c => `<td class="py-1.5 px-2 ${c.left ? 'text-left' : 'text-right tabular-nums'} whitespace-nowrap ${c.c || ''}">${c.f ? c.f(r) : esc(c.v(r))}</td>`).join('')}</tr>` + (r._open && r._subs ? r._subs.map(q => `<tr class="border-b border-ink-800/40 bg-ink-950/60 text-slate-400">${cols.map((c, i) => `<td class="py-1 px-2 ${i === 0 ? 'pl-6' : ''} ${c.left ? 'text-left' : 'text-right tabular-nums'} whitespace-nowrap ${c.c || ''} opacity-80">${c.k === 't' ? '↳' : c.k === 'march' || c.k === 'dur' ? '' : c.f ? c.f(q) : esc(c.v(q))}</td>`).join('')}</tr>`).join('') : '')).join('') || `<tr><td colspan="${cols.length}" class="py-6 text-center text-slate-500">Keine Kämpfe in diesem Filter.</td></tr>`}</tbody></table></div>` };
  }
  // Kennzahlen-Karten (oben, an-/abwählbar → Diagramme)
  var KB_METRICS = [
    { k: 'kp', l: 'Kill Points', icon: '🏆', c: '#f5c542', v: a => a.kp },
    { k: 'eLoss', l: 'Gegner T + SV', icon: '🎯', c: '#34d399', v: a => a.eDead + a.eSev },
    { k: 'sDead', l: 'Eigene Tote', icon: '💀', c: '#f87171', v: a => a.sDead },
    { k: 'sSev', l: 'Eigene schwer verwundet', icon: '🩸', c: '#fb923c', v: a => a.sSev },
    { k: 'sWound', l: 'Eigene verwundet', icon: '🩹', c: '#94a3b8', v: a => a.sWound },
    { k: 'sHeal', l: 'Heilung', icon: '💚', c: '#38bdf8', v: a => a.sHeal }];
  var kbCharts = [];
  var KB_TREND = [['kp', '🏆', 'Kill Points', a => a.kp, true, '#f5c542'], ['acc', '🎖️', 'Verdienst', a => a.acc || 0, null, '#7dd3fc'], ['dead', '💀', 'Tote', a => a.sDead, a => a.eDead, '#f87171'], ['sev', '🩸', 'Schwer verwundet', a => a.sSev, a => a.eSev, '#fb923c']];
  function kbTrendSel(st) { const v = Array.isArray(st.trendM) ? st.trendM.filter(k => KB_TREND.some(x => x[0] === k)) : ['kp', 'dead', 'sev']; return v; }
  function kbSecs(rows) { return kbSecsN(rows).t; }
  function kbSecsN(rows) {   // Kampfdauer: ein Bericht = ein Kampf (alle Gegner darin teilen sich Start/Ende) – gleiche Mail ODER gleicher Account + Marsch + Start + Ende nur einmal
    const m = new Map(), seen = new Set(); rows.forEach(r => { const s = Date.parse(r.battle_start || 0), e = Date.parse(r.battle_end || 0), k2 = r.player_id + '|' + r.battle_start + '|' + r.battle_end + '|' + kbMarchOf(r);
      if (m.has(r.mail_id) || (r.battle_end && seen.has(k2))) return; seen.add(k2); m.set(r.mail_id, s && e && e >= s ? (e - s) / 1000 : 0); });
    let t = 0; m.forEach(v => t += v); return { t, n: m.size }; }
  function kbDur(sec) { if (!(sec > 0)) return '–'; if (sec < 60) return dec(sec, sec < 10 ? 1 : 0) + ' s'; const m = Math.floor(sec / 60), s = Math.round(sec % 60); return m < 60 ? `${m} min ${s} s` : `${Math.floor(m / 60)} h ${m % 60} min`; }
  function kbRange(rows) {   // Tage im Filter (für "/ Tag" und die Diagramm-Achse)
    const st = kbSt(), today = new Date(); today.setHours(0, 0, 0, 0);
    let lo = Infinity; if (!(+st.days > 0)) for (const r of rows) { const t = Date.parse(r.battle_start || 0); if (t && t < lo) lo = t; }   // kein Math.min(...liste): bricht bei sehr vielen Kämpfen ab
    const ts = lo < Infinity ? [lo] : [];
    let from, to = today;
    if (st.days === 'custom') { from = st.from ? new Date(st.from + 'T00:00:00') : (ts.length ? new Date(Math.min(...ts)) : today); if (st.to) to = new Date(st.to + 'T00:00:00'); }
    else if (+st.days > 0) from = new Date(today.getTime() - (st.days - 1) * 86400000);
    else from = ts.length ? new Date(Math.min(...ts)) : today;
    from = new Date(from); from.setHours(0, 0, 0, 0);
    const n = Math.max(1, Math.round((to - from) / 86400000) + 1);
    return { from, n };
  }
  var KB_TOP = { kvk: ['battles', 'heat', 'ana', 'kvkpve', 'pilot', 'ach', 'feed', 'hist'], pve: ['pveo', 'loot', 'res', 'scan', 'week'], maps: ['maps', 'check'] };   // KvK: erst die 4 Kern-Reiter, dann der Rest · Karten eigener Reiter (Admin)
  function kbTopOf(page) { return KB_TOP.pve.includes(page) ? 'pve' : KB_TOP.maps.includes(page) ? 'maps' : 'kvk'; }
  function kbSubTabs() { const page = kbSt().page || 'battles', top = kbTopOf(page);   // zwei Spalten oben: ⚔️ KvK · 🌾 PvE
    const T = { battles: ['⚔️', 'Battles', '#f43f5e'], heat: ['🔥', 'Heatmap', '#fb923c'], ana: ['📊', 'Analyse', '#a78bfa'], hist: ['📚', 'History', '#60a5fa'], pilot: ['🕹️', 'Pilot', '#c084fc'], kvkpve: ['💎', 'KvK-PvE', '#38bdf8'], loot: ['🎁', 'Loot', '#f5c542'], res: ['🌾', 'Ressourcen', '#34d399'], scan: ['📸', 'Scans', '#38bdf8'], pveo: ['📈', 'Übersicht', '#22c55e'], ach: ['🏆', 'Achievements', '#facc15'], feed: ['📣', 'Feed', '#f472b6'], maps: ['🗺️', 'Karten & Camps', '#e879f9'], check: ['🩺', 'Datencheck', '#34d399'], week: ['📰', '<span style="display:inline-block;text-transform:capitalize">Berichte</span>', '#f5c542'] };
    const tile = (k) => { const [i, l, c] = T[k]; return `<button type="button" class="hub-tile kbkach panel" data-kbpage="${k}" role="tab" aria-pressed="${page === k}"><span class="kbki" style="background:linear-gradient(135deg,${c}33,${c}11);border:1px solid ${c}55">${i}</span><span class="kbkl font-display text-white">${l}</span></button>`; };
    const big = (k, i, l, sub) => `<button type="button" data-kbtop="${k}" aria-pressed="${top === k}" title="${sub}" class="seg-btn rounded-xl px-3 py-2 transition min-w-0"><span class="flex items-center justify-center gap-2"><span class="text-xl leading-none">${i}</span><span class="font-display text-base sm:text-lg">${l}</span></span></button>`;
    return `<div class="kbkopf"><div class="grid ${kbIsAdm ? 'grid-cols-3' : 'grid-cols-2'} gap-2" role="tablist">${big('kvk', '⚔️', 'KvK', 'Battles, Heatmap, Pilot, KvK-PvE, Erfolge')}${big('pve', '🌾', 'PvE', 'Barbaren, Forts, Baulurs, Loot, Ressourcen')}${kbIsAdm ? big('maps', '🛠️', 'Admin', 'Karten, Camps, Datencheck') : ''}</div>
      <div class="kbkgr mt-2" style="--n:${KB_TOP[top].length};--m:${top === 'kvk' ? 4 : KB_TOP[top].length}" role="tablist">${KB_TOP[top].map(tile).join('')}</div></div>`; }
  function kbLiveBar() {   // „… kämpft gerade“: Kampf in den letzten 15 min – auf allen Seiten (Heatmap hat ihre eigene Anzeige mit Freunden)
    const L = new Map(), now = Date.now(); kbCache.forEach(rows => { for (const r of rows || []) { const t = Date.parse(r.battle_start || ''); if (!t || now - t > 15 * 6e4) break; if (!r.is_pvp || !kbMine(r.player_id)) continue; const k = String(r.player_id), o = L.get(k); if (!o || t > o.t) L.set(k, { t, name: hmPName(k, r.self_name), n: (o?.n || 0) + 1 }); else o.n++; } });
    if (!L.size) return '';
    return `<div class="max-w-6xl mx-auto mb-2 flex flex-wrap items-center justify-center gap-1.5">${[...L.entries()].map(([id, x]) => `<button type="button" data-kblive="${esc(id)}" title="Zur Heatmap von ${esc(x.name)}" class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 text-xs text-emerald-200"><span class="relative flex w-2.5 h-2.5"><span class="absolute inset-0 rounded-full bg-emerald-400 animate-ping"></span><span class="relative w-2.5 h-2.5 rounded-full bg-emerald-400"></span></span><b translate="no">${esc(x.name)}</b>${kbBadgeIcons(id)} <span>fightet</span> <span class="text-emerald-300/70 tabular-nums">· ${Math.max(0, Math.round((now - x.t) / 6e4))} min</span> <span class="text-emerald-300">🔥 →</span></button>`).join('')}</div>`;
  }
  function kbAccBar() {   // alle Accounts in einer Reihe – gilt für Battles, Heatmap, Analyse, Loot und Ressourcen
    const st = kbSt(), pidP = kbProfileId(), ids = [...kbMyIds()], resP = st.page === 'res', cur = String((resP ? st.rsAcc : st.acc) || ''); if (!kbSiteNames) kbLoadSiteNames();
    const seen = (st.idAuto = st.idAuto || {}); kbCache.forEach((rows, id) => { if (rows[0]?.self_name) seen[id] = rows[0].self_name; });
    const names = new Map(Object.entries(seen)), loaded = (id) => kbCache.has(id);
    const fremd = resP && rsRows ? rsFremd() : new Set(), rsAll = resP && rsRows ? [...new Map(rsRows.filter(r => r.pid != null).map(r => [String(r.pid), rsNameOf(r.pid, r.acc)])).entries()] : [];
    rsAll.forEach(([id, l]) => { if (!names.get(id) && l !== id) names.set(id, l); });   // Name aus den Sammel-Mails, wenn sonst keiner bekannt ist
    const farms = rsAll.filter(([id]) => !ids.includes(id) && !fremd.has(id)), wRang = (id) => kbPilotLinks.has(id) || kbSeeIds.has(id) ? 0 : ids.includes(id) ? 1 : 2;
    const weitere = rsAll.filter(([id]) => id !== pidP && (ids.includes(id) || fremd.has(id))).map(([id, l]) => [id, kbSiteNames?.get(id) || (l === id ? (st.idNames || {})[id] || seen[id] || '' : l)]).sort((a, b) => wRang(a[0]) - wRang(b[0]) || !a[1] - !b[1] || String(a[1] || a[0]).localeCompare(String(b[1] || b[0]), 'de', { numeric: true }));   // Zweitaccounts, gepilotete Accounts und andere Spieler
    const chip = (id, icon, label, extra) => { const on = cur === id; return `<span class="inline-flex items-center rounded-xl border transition ${on ? 'border-gold-400 bg-gold-500/20 text-gold-100 shadow-[0_0_12px_rgba(245,197,66,.25)]' : 'border-ink-600 bg-ink-950/60 text-slate-300 hover:border-gold-500/60'}" translate="no">
      <button type="button" data-kbaccbar="${esc(id)}" class="px-3 py-1.5 text-sm font-semibold whitespace-nowrap">${icon} ${label}${id ? ` <span class="kbnurpc text-[10px] tabular-nums ${on ? 'text-gold-300/80' : 'text-slate-500'}">${esc(id)}</span>${loaded(id) ? '' : ' <span class="text-[10px] text-slate-600" title="Noch nicht geladen">•</span>'}` : ''}</button>${extra || ''}</span>`; };
    const own = ids.slice().sort((a, b) => (b === pidP) - (a === pidP)).map(id => { const n = kbIdName(id, names), me = id === pidP;
      if (!me && kbAdmOnly(id)) return chip(id, '👁️', (n ? esc(n) : '<span class="text-slate-500">?</span>') + kbBadgeIcons(id), `<button type="button" data-kbadmclose="${esc(id)}" class="pr-2 text-slate-500 hover:text-red-300" title="Zuschauen beenden">✕</button>`);   // nur als Admin angeschaut – nicht mit dir verknüpft
      if (!me && kbPilotLinks.has(id)) return chip(id, '🕹️', (n ? esc(n) : '<span class="text-slate-500">?</span>') + kbBadgeIcons(id), '');   // gepiloteter Account
      return chip(id, me ? '👤' : '🔗', (n ? esc(n) : '<span class="text-slate-500">?</span>') + kbBadgeIcons(id), (kbSiteNames?.get(id) ? '' : `<button type="button" data-hmidname="${esc(id)}" class="pr-1 text-slate-500 hover:text-gold-300" title="Namen eintragen">✏️</button>`) + (me ? '' : `<button type="button" data-kbunlink="${esc(id)}" class="pr-2 text-slate-500 hover:text-red-300" title="Verknüpfung lösen">✕</button>`)); });
    return `<div class="kbaccz mt-3 mb-1 flex flex-wrap items-center justify-center gap-2">
      ${resP ? `<button type="button" data-kbaccbar="" class="rounded-xl border ${!cur ? 'border-gold-400 bg-gold-500/20 text-gold-100' : 'border-ink-600 bg-ink-950/60 text-slate-300 hover:border-gold-500/60'} px-3 py-1.5 text-sm font-semibold">🌍 <span>Alle</span></button>` : ''}${own.filter((_, i) => { const id = ids.slice().sort((a, b) => (b === pidP) - (a === pidP))[i]; return id === pidP || id === cur || !pidP && i === 0; }).join('')}${!resP && cur && cur !== pidP && pidP ? `<button type="button" data-kbaccbar="${esc(pidP)}" class="rounded-xl border border-ink-600 bg-ink-950/60 px-2.5 py-1.5 text-xs text-slate-400 hover:border-gold-500/60" title="Zurück zu deinem Account">✕</button>` : ''}
      ${resP && cur && !ids.includes(cur) && fremd.has(cur) ? chip(cur, '👁️', esc((weitere.find(([id]) => id === cur) || [])[1] || '?')) : ''}
      ${resP ? (weitere.length ? `<span class="relative inline-block"><button type="button" data-kbwacctog class="inline-flex items-center gap-1.5 rounded-xl border ${st.wAccOpen ? 'border-gold-400 text-gold-100' : 'border-ink-600 text-slate-300'} bg-ink-950/60 px-3 py-1.5 text-sm font-semibold hover:border-gold-500/60">👥 <span>Weitere Accounts</span> <span class="text-[10px] text-slate-500 tabular-nums">${fmt(weitere.length)}</span> ${st.wAccOpen ? '▴' : '▾'}</button>
          ${st.wAccOpen ? `<div class="absolute z-40 left-1/2 -translate-x-1/2 mt-2 w-[min(92vw,640px)] rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl p-3"><div class="max-h-72 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">${weitere.map(([id, l]) => `<button type="button" data-kbaccbar="${esc(id)}" class="text-left rounded-lg border ${cur === id ? 'border-gold-400 bg-gold-500/20 text-gold-100' : 'border-ink-700 bg-ink-950/60 text-slate-300 hover:border-gold-500/60'} px-2 py-1 text-xs" translate="no"><div class="font-semibold truncate">${kbPilotLinks.has(id) ? '🕹️' : fremd.has(id) ? '👁️' : '🔗'} ${esc(l || '?')}</div><div class="text-[10px] text-slate-500 tabular-nums">${esc(id)}</div></button>`).join('')}</div></div>` : ''}</span>` : '')
        : ids.filter(i => i !== pidP && !kbAdmOnly(i)).length ? `<button type="button" data-kbgopilot class="rounded-xl border border-ink-600 bg-ink-950/60 px-3 py-1.5 text-sm text-slate-300 hover:border-gold-500/60">🕹️ <span>Weitere Accounts</span> <span class="text-[10px] text-slate-500 tabular-nums">${ids.filter(i => i !== pidP && !kbAdmOnly(i)).length}</span></button>` : ''}
      ${farms.length ? (() => { const curF = farms.find(([id]) => id === cur), fs = farms.slice().sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'de', { numeric: true }));
        return `${curF ? chip(curF[0], '🌾', esc(curF[1])) : ''}<span class="relative inline-block"><button type="button" data-kbfarmtog class="inline-flex items-center gap-1.5 rounded-xl border ${st.farmOpen ? 'border-gold-400 text-gold-100' : 'border-ink-600 text-slate-300'} bg-ink-950/60 px-3 py-1.5 text-sm font-semibold hover:border-gold-500/60">🌾 <span>Farmen</span> <span class="text-[10px] text-slate-500 tabular-nums">${fmt(farms.length)}</span> ${st.farmOpen ? '▴' : '▾'}</button>
          ${st.farmOpen ? `<div class="absolute z-40 left-1/2 -translate-x-1/2 mt-2 w-[min(92vw,640px)] rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl p-3"><input data-kbfarmq placeholder="🔍 Farm suchen …" value="${esc(st.farmQ || '')}" class="w-full mb-2 bg-ink-950 border border-ink-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-gold-500">
            <div class="max-h-72 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">${fs.filter(([id, l]) => !st.farmQ || (l + ' ' + id).toLowerCase().includes(st.farmQ.toLowerCase())).map(([id, l]) => `<button type="button" data-kbaccbar="${esc(id)}" class="text-left rounded-lg border ${cur === id ? 'border-gold-400 bg-gold-500/20 text-gold-100' : 'border-ink-700 bg-ink-950/60 text-slate-300 hover:border-gold-500/60'} px-2 py-1 text-xs" translate="no"><div class="font-semibold truncate">🌾 ${esc(l)}</div><div class="text-[10px] text-slate-500 tabular-nums">${esc(id)}</div></button>`).join('')}</div></div>` : ''}</span>`; })() : ''}
      ${(() => { const id = kbAccNow(), L = id && kbCache.get(id); if (!L || resP) return ''; let u = Date.parse(kbUpAt.get(id) || '') || 0; for (let i = 0; i < Math.min(400, L.length); i++) { const t = Date.parse(L[i].uploaded_at || ''); if (t > u) u = t; } if (!u) return ''; const h = (Date.now() - u) / 36e5; return `<span class="inline-flex items-center gap-1 rounded-xl border border-ink-700 px-2.5 py-1.5 text-[11px] tabular-nums ${h < 3 ? 'text-emerald-300' : h < 48 ? 'text-slate-400' : 'text-amber-200'}" title="Letzter Upload deiner Kampfberichte">⬆️ ${kbAgoTxt(u)}</span>`; })()}
      ${kbAdmHtml(st)}
      ${(() => { const see = [...kbSeeIds].filter(id => !ids.includes(id)); if (!see.length) return ids.length ? '' : '<span class="text-[11px] text-amber-300">Keine Governor-ID im Profil – wähle oben über 👑 Admin einen Account.</span>';
        if (ids.length && !st.seeOpen) return `<button type="button" data-kbseetog class="rounded-xl border border-ink-600 bg-ink-950/60 px-3 py-1.5 text-sm text-slate-400 hover:border-gold-500/60">👁️ <span>Andere</span> <span class="text-[10px] text-slate-500">▾ ${see.length}</span></button>`;
        return `${ids.length ? '<button type="button" data-kbseetog class="rounded-xl border border-gold-500/60 bg-ink-950/60 px-3 py-1.5 text-sm text-slate-300">👁️ <span>Andere</span> ▴</button>' : '<span class="basis-full text-center text-[11px] text-slate-500">Account anklicken – geladen wird erst dann.</span>'}${see.sort((a, b) => String(kbIdName(a, names) || a).localeCompare(String(kbIdName(b, names) || b), 'de')).map(id => { const n = kbIdName(id, names);
          return `<button type="button" data-kbseeacc="${esc(id)}" class="rounded-xl border border-dashed border-ink-600 bg-ink-950/40 px-3 py-1.5 text-sm text-slate-400 hover:border-gold-500/60 hover:text-slate-200" translate="no">👁️ ${n ? esc(n) : '<span class="text-slate-500">?</span>'} <span class="text-[10px] text-slate-600 tabular-nums">${esc(id)}</span></button>`; }).join('')}`; })()}
      ${kbYearHint(st)}<button type="button" data-kbapp class="inline-flex items-center gap-1.5 rounded-xl border border-gold-500/60 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 px-3 py-1.5 text-sm font-semibold" title="App herunterladen">📲 <span class="kbnurpc">App herunterladen</span><span class="kbnurhy">App</span></button></div>`;
  }
  // ===== 🎨 Aussehen aller Battles- und PvE-Seiten: eine Schrift für Zahlen, lesbares Grau, keine Schrift unter 11 px, große Knöpfe am Handy =====
  function kbDesCss() {
    if ($('kbDesCss')) return; const e = document.createElement('style'); e.id = 'kbDesCss'; e.textContent = `
      :where(#battlesView) .text-slate-500{color:#8796ab}:where(#battlesView) .text-slate-600{color:#7f8da3}
      :where(#battlesView) :is(.text-\\[10px\\],.text-\\[9px\\],.\\!text-\\[10px\\]){font-size:11px!important}:where(#hmBox) :is(.text-\\[10px\\],.text-\\[9px\\]){font-size:10px!important}
      :where(#battlesView) .font-display.tabular-nums{font-family:Inter,system-ui,sans-serif;font-weight:700}
      .kbkgr{display:grid;gap:8px;grid-template-columns:repeat(var(--n),minmax(0,1fr))}.hub-tile.kbkach{flex-direction:row;gap:.55rem;min-height:0;padding:.5rem .4rem;border-radius:.8rem}
      .kbki{display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:9px;font-size:16px;line-height:1}.kbkl{font-size:14px;line-height:1.15;min-width:0;white-space:nowrap}
      .kbkgr.eng .hub-tile.kbkach{flex-direction:column;gap:.2rem;padding:.4rem .15rem}.kbkgr.eng .kbkl{font-size:12px;letter-spacing:0}.kbkgr.eng2 .kbkl{font-size:10.5px}
      .kbnurhy,.kbzrs{display:none}.kbzrs{background:#07090f;border:1px solid #212b40;border-radius:10px;padding:6px 8px;font-size:13px;font-weight:600;color:#fdeca6}.kbzrs option{background:#0c1019;color:#e2e8f0}
      .kbhg{display:grid;gap:16px}.kbht{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}
      .kbhc{border:1px solid #212b40;background:rgba(7,9,15,.6);border-radius:12px;padding:8px 12px;min-width:0}.kbhc .l{font-size:11px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kbhc .v{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.3;white-space:nowrap}.kbhc.gr{padding:10px 12px}.kbhc.gr .v{font-size:24px}.kbhc .s{font-size:11px;color:#8796ab;overflow:hidden;text-overflow:ellipsis}
      .kbhmap{position:relative;width:100%;aspect-ratio:1;border-radius:18px;overflow:hidden;border:1px solid rgba(255,255,255,.14);box-shadow:0 16px 40px rgba(0,0,0,.55);background:#07090f}.kbhmap img,.kbhmap canvas,.kbhmap svg{position:absolute;inset:0;width:100%;height:100%}.kbhmap img{object-fit:cover;filter:brightness(.55) saturate(.8)}
      .kbhz{display:grid;gap:4px}.kbhz button{display:grid;grid-template-columns:5.5rem 1fr 4rem;align-items:center;gap:8px;padding:3px 8px;border-radius:8px;border:1px solid transparent;font-size:12px;text-align:left;opacity:.5}.kbhz button[aria-pressed=true]{opacity:1;border-color:#212b40;background:rgba(22,30,47,.6)}.kbhz .n{color:var(--c);font-weight:600;white-space:nowrap}.kbhz .b{height:8px;border-radius:4px;background:rgba(148,163,184,.12);overflow:hidden}.kbhz .b i{display:block;height:100%;width:var(--w);border-radius:4px;background:var(--c)}.kbhz b{text-align:right;color:#f1f5f9}
      .kbhd{display:flex;align-items:flex-end;gap:2px;height:84px;border-bottom:1px solid #212b40}.kbhd i{flex:1;min-width:2px;border-radius:2px 2px 0 0;background:#b7830f}.kbhd i.b{background:#fde68a}
      @media (min-width:640px){.kbht{grid-template-columns:repeat(4,minmax(0,1fr))}}@media (min-width:1024px){.kbhg{grid-template-columns:minmax(0,1fr) minmax(0,23rem)}}
      .kbfuell{display:flex;flex-wrap:wrap;gap:8px}.kbfuell>*{flex:1 1 max(140px,calc(100% / var(--c,4) - 8px));min-width:0}#kampfBox>:last-child{margin-bottom:0}
      @media (max-width:1100px){.kbkgr{grid-template-columns:repeat(var(--m),minmax(0,1fr))}}
      @media (max-width:639px){
        .kbkgr{gap:6px}.hub-tile.kbkach{flex-direction:column;gap:.15rem;padding:.35rem .1rem}.kbki{width:auto;height:auto;border:0!important;background:none!important;font-size:18px}.kbkl{font-size:11px;letter-spacing:0}
        .kbnurpc,.kbzrb{display:none!important}.kbnurhy{display:inline}.kbzrs{display:block}
        .kbaccz{gap:6px}.kbaccz button{font-size:12px}.kbaccz>button,.kbaccz>span>button:first-child{padding:6px 8px}.kbaccz>span{font-size:11px}.kbsub{white-space:normal}.kbwert{font-size:17px}.kbeng .text-xl,.kbeng .text-2xl{font-size:16px;white-space:nowrap}
        #battlesView .tabs{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;overscroll-behavior-x:contain}#battlesView .tabs::-webkit-scrollbar{display:none}#battlesView .tabs>*{flex:0 0 auto}#battlesView .tabs.mehr{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 44px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 44px),transparent)}
        :where(#battlesView) :is(button,select,input):not([type=checkbox],[type=radio],[type=range],.kbi){min-height:36px}:where(#battlesView) button.kbi{position:relative}:where(#battlesView) button.kbi::after{content:'';position:absolute;inset:-10px}
        .kbfuell>*{flex-basis:calc(50% - 4px)}
      }`; document.head.append(e); }
  // ===== 📌 Leiste mit Person und Zeitraum: bleibt beim Runterscrollen oben stehen =====
  function kbStkCss() {
    if ($('kbStkCss')) return; const e = document.createElement('style'); e.id = 'kbStkCss'; e.textContent = `
      .kbstk{position:sticky;top:0;z-index:30;margin:10px 0 0;padding:6px 0;border-radius:0 0 14px 14px;background:rgba(7,9,15,.93);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 10px 18px -14px #000}
      .kbstk.frei{position:static}
      .kbsent{height:0}.kbstk:not(.oben){background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.kbstk.oben{padding:6px 10px}
      .kbpers{display:none}.oben .kbpers{display:block;margin-left:auto;order:9}
      .kbstk.nurp{height:0;margin:0;padding:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;border:0}.kbstk.nurp.oben .kbstkr{position:absolute;left:0;right:0;top:0;padding:6px 10px;border-radius:0 0 14px 14px;background:rgba(7,9,15,.93);box-shadow:0 10px 18px -14px #000}
      .kbstkr{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;scrollbar-width:none}.kbstkr::-webkit-scrollbar{display:none}.kbstkr>div{margin:0!important}.kbstkr>div:first-child{flex:1 1 auto}.kbstk .kbstkx{margin-top:6px}
      .kbpers{max-width:15rem;background:#07090f;border:1px solid rgba(245,197,66,.55);border-radius:10px;padding:6px 8px;font-size:12px;font-weight:700;color:#fdeca6;cursor:pointer}.kbpers:focus{outline:none;border-color:#f5c542}.kbpers option,.kbpers optgroup{background:#0c1019;color:#e2e8f0}
      @media (max-width:639px){.kbstk:not(.frei):not(.umb) .kbstkr{flex-wrap:nowrap;overflow-x:auto}.kbstk:not(.frei):not(.umb) .kbstkr>*{flex:0 0 auto}.kbstk:not(.frei):not(.umb) .kbstkr>div,.kbstk:not(.frei):not(.umb) .kbstkr>div>div{flex-wrap:nowrap;white-space:nowrap}.kbsecs{padding:6px 8px!important}.kbsecs>div{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;margin-bottom:4px!important}.kbsecs>div::-webkit-scrollbar{display:none}.kbsecs>div>*{flex:0 0 auto;white-space:nowrap}.kbsecs>div>div{flex-wrap:nowrap!important}.kbpers{max-width:9.5rem}.oben .kbpers{margin-left:0;order:-1}}`; document.head.append(e); }
  function kbPersList(st) {   // dieselben Accounts wie oben, als kurze Liste: [ID, Symbol, Name, Gruppe]
    const me = kbProfileId(), ids = [...kbMyIds()].map(String), resP = st.page === 'res', names = new Map(Object.entries(st.idAuto || {})), O = [], da = new Set(), nm = (id, l) => (kbIdName(id, names) || (l !== id && l) || '').trim();
    kbCache.forEach((rows, id) => { if (rows[0]?.self_name) names.set(String(id), rows[0].self_name); });
    const add = (id, i, l, g) => { id = String(id); if (!id || da.has(id)) return; da.add(id); O.push([id, i, l ? l : id, g]); }, rsN = new Map(resP && rsRows ? rsRows.filter(r => r.pid != null).map(r => [String(r.pid), rsNameOf(r.pid, r.acc)]) : []);
    if (me) add(me, '👤', nm(me, rsN.get(me)), 0); ids.filter(i => i !== me).sort((a, b) => kbPilotLinks.has(b) - kbPilotLinks.has(a)).forEach(i => add(i, kbAdmOnly(i) ? '👁️' : kbPilotLinks.has(i) ? '🕹️' : '🔗', nm(i, rsN.get(i)), 1));
    if (resP && rsRows) { const F = rsFremd(); [...rsN].filter(([i]) => !F.has(i)).sort((a, b) => a[1].localeCompare(b[1], 'de', { numeric: true })).forEach(([i, l]) => add(i, '🌾', l, 2)); [...rsN].filter(([i]) => F.has(i)).forEach(([i, l]) => add(i, '👁️', nm(i, l), 3)); }
    if (kbIsAdm) [...kbSeeIds].forEach(i => add(i, '👁️', nm(i), 3)); return O; }
  function kbPers(st) {
    const resP = st.page === 'res', cur = String((resP ? st.rsAcc : st.acc || kbProfileId()) || ''), O = kbPersList(st); if (cur && !O.some(o => o[0] === cur)) O.push([cur, '👁️', kbIdName(cur) || cur, 3]); if (O.length < 2) return '';
    const opt = (o) => `<option value="${esc(o[0])}" ${o[0] === cur ? 'selected' : ''}>${o[1]} ${esc(o[2])}</option>`, G = ['', 'Weitere Accounts', 'Farmen', 'Andere'];
    return `<select data-kbaccsel class="kbpers" translate="no" title="${esc(kbTr('Person'))}">${resP ? `<option value="" ${cur ? '' : 'selected'}>🌍 ${esc(kbTr('Alle'))}</option>` : ''}${G.map((g, i) => { const L = O.filter(o => o[3] === i); return !L.length ? '' : g ? `<optgroup label="${esc(kbTr(g))}">${L.map(opt).join('')}</optgroup>` : L.map(opt).join(''); }).join('')}</select>`; }
  function kbStk(st, inner, extra, umb) { kbStkCss(); const p = kbPers(st); if (!p && !inner && !extra) return ''; return `<div class="kbsent"></div><div class="kbstk${st.planEdit || st.newKvkOpen ? ' frei' : ''}${umb ? ' umb' : ''}${!inner && !extra ? ' nurp' : ''}"><div class="kbstkr">${inner || ''}${p}</div>${extra ? `<div class="kbstkx">${extra}</div>` : ''}</div>`; }
  var kbObenIO = null;
  function kbObenRun() {   // klebt die Leiste gerade oben? Dann steht die Person mit drin (sonst sieht man sie ja schon darüber)
    const S = [...document.querySelectorAll('#battlesView .kbsent')], f = (x, o) => { const b = x.nextElementSibling; if (b) b.classList.toggle('oben', o); }; S.forEach(x => f(x, x.getBoundingClientRect().top < -1)); if (kbObenIO) kbObenIO.disconnect(); if (!S.length || !window.IntersectionObserver) return;
    kbObenIO = new IntersectionObserver(L => L.forEach(e => f(e.target, !e.isIntersecting && e.boundingClientRect.top < 0))); S.forEach(x => kbObenIO.observe(x)); }
  function kbKachFit() { document.querySelectorAll('#battlesView .kbkgr').forEach(g => { const eng = () => [...g.querySelectorAll('.kbkach')].some(t => { const l = t.querySelector('.kbkl'), i = t.querySelector('.kbki'); return l && (l.scrollWidth > l.clientWidth + 1 || l.offsetWidth + (getComputedStyle(t).flexDirection === 'row' ? i.offsetWidth + 22 : 6) > t.clientWidth); }); g.classList.remove('eng', 'eng2'); if (eng()) { g.classList.add('eng'); if (eng()) g.classList.add('eng2'); } }); }
  if (!window.kbKachRs) { window.kbKachRs = 1; let t = 0; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { try { kbKachFit(); } catch {} }, 120); }); document.fonts?.ready?.then(() => { try { kbKachFit(); } catch {} }); document.fonts?.addEventListener?.('loadingdone', () => { try { kbKachFit(); } catch {} }); }
  function kbReiter() {   // Handy: Reiter-Zeile zum gewählten Reiter schieben, rechts ausblenden, solange noch mehr kommt
    if (!kbPhone()) return; document.querySelectorAll('#battlesView .tabs').forEach(t => { const a = t.querySelector('[aria-pressed="true"]'), m = () => t.classList.toggle('mehr', t.scrollWidth - t.scrollLeft - t.clientWidth > 6); if (a) t.scrollLeft = a.offsetLeft - t.offsetLeft - (t.clientWidth - a.offsetWidth) / 2; t.onscroll = m; m(); }); }
  function kbTabRow(attr, cur, L) { return `<div class="tabs mt-3 mb-3">${L.map(([k, i, l]) => `<button type="button" ${attr}="${k}" aria-pressed="${k === cur}" class="seg-btn rounded-xl px-3.5 py-2 text-sm font-semibold transition">${i} <span>${l}</span></button>`).join('')}</div>`; }   // Knopfreihe wie in der Analyse
  function renderKampf() {
    const pg = kbSt().page || 'battles', D = window.Chart?.defaults, an = D?.animation, ruhig = D && kbFxS.seen.has(pg) && !(kbFxS.key === pg && performance.now() - kbFxS.t0 <= KB_FX_B), x = document.querySelector('.kbstkr')?.scrollLeft || 0;
    if (ruhig) D.animation = false;   // auch die Diagramme wachsen nur beim ersten Öffnen
    try { renderKampf0(); } finally { if (ruhig) D.animation = an; }
    if (x) document.querySelectorAll('.kbstkr').forEach(e => { e.scrollLeft = x; });
    try { kbObenRun(); kbReiter(); kbKachFit(); kbHistDraw(); } catch (e) { console.warn('Leiste', e?.message || e); }
    try { kbFx($('battlesView')); } catch (e) { console.warn('Animation', e?.message || e); } }
  function kbPerKey(st) { return st.days + '|' + (st.from || '') + '|' + (st.to || ''); }
  function kbPerApply(st) { const g = KB_TOP.pve.includes(st.page) ? 'pve' : 'kvk', P = (st.per = st.per || {});
    if (P.g !== g) { if (P.g) P[P.g] = { days: st.days, from: st.from, to: st.to }; else P.auto = 1; if (P[g]) Object.assign(st, P[g]); else if (P.g && g === 'pve') st.days = 30; P.g = g; }
    if (g !== 'kvk' || !P.auto) return; if (P.av && P.av !== kbPerKey(st)) { P.auto = 0; return; }   // selbst einen Zeitraum gewählt → bleibt so
    const k = kbRows && kbKvkPlanShown().find(x => x.live) || kbRows && kbAccKvks()[0]; if (!k) return; st.days = 'custom'; st.from = k.from; st.to = k.to; P.av = kbPerKey(st); }
  function renderKampf0() {
    kbMyIdsC = null; const el = $('battlesView'); if (!el) return; kbDesCss(); rsSieb(); const st0 = kbSt(); kbHeroNorm(kbRows); kbBuffStart(); kbKvkFillLoad();
    const idWarn = kbProfileId() ? '' : `<div class="max-w-3xl mx-auto mb-3 rounded-2xl border-2 border-red-500/70 bg-red-500/10 p-4 text-center"><div class="text-lg font-bold text-red-200">🆔 <span>Bitte trag deine Governor-ID ein</span></div><div class="text-sm text-slate-300 mt-1">Ohne ID kann die Seite deine Kämpfe, Erfolge und Pilot-Daten nicht zuordnen. Du findest sie im Spiel im Profil („Governor (ID: …)“).</div><button type="button" data-kbgoprof class="mt-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold px-5 py-2">👤 <span>Zum Profil – ID eintragen</span></button></div>`;
    const wip = idWarn;
    if (!kbBootAcc && kbProfileId()) { kbBootAcc = true; st0.accV2 = 1; st0.acc = kbProfileId(); if (st0.rsCarry) { st0.rsAcc = ''; st0.rsCarry = 0; } st0.wAccOpen = false; }
    if (!kbBootAcc && !kbProfileId() && !kbBootWait) { kbBootWait = true; st0.acc = ''; let n = 0; const t = setInterval(() => { if (kbProfileId() || ++n > 30) { clearInterval(t); if (R.view === 'battles') renderKampf(); } }, 400); }   // Profil noch nicht da → nichts laden, kurz warten   // My Data startet immer mit dem eigenen Account (auch nach einem Besuch)
    kbPerApply(st0);
    if (st0.pvpV2 !== 1) { st0.pvpV2 = 1; st0.pvpMode = 'field'; }   // KvK und Ark of Osiris getrennt – Standard: nur Weltkarte   // Standard: dein Profil-Account
    if ((st0.page || 'battles') !== 'res' && !kbApply()) { kbRows = null; kbCurKey = null; if (!kbLoading) loadBattles(); }
    else if ((st0.page || 'battles') !== 'res' && kbRows && !kbLoading && !kbFreshing && Date.now() - kbFreshT > 90e3) kbLoadNew().then(n => { if (n && R.view === 'battles') renderKampf(); });   // gemerkte Accounts: neue Kämpfe alle 90 s nachladen
    kbHeroNorm(kbRows);   // DE/EN-Namen zusammenlegen
    kbCharts.forEach(c => { try { c.destroy(); } catch {} }); kbCharts = [];
    const st = kbSt(); let tab = st.tab || 'march'; let cards = (st.cards = st.cards || { kp: true, eLoss: true, sDead: true, sSev: true });
    const segBtn = (attr, k, l, on, cls) => `<button type="button" ${attr}="${k}" aria-pressed="${on}" class="seg-btn rounded-lg ${cls || 'px-2 py-1'} text-xs font-semibold transition">${l}</button>`;
    const inp = 'bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-gold-500';
    const head = (txt) => `<section id="kampfBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300">${(kbSt().page || 'battles') === 'loot' ? '🎁 Loot' : '⚔️ Battles'}</h2>
      <p class="text-xs text-slate-400 mb-3">Deine Kampfberichte aus dem Mailcache des Spiels – der Uploader auf deinem PC lädt sie automatisch hoch. Nur Berichte, die noch im Postfach sind, kommen an.</p>${txt}`;
    let msg = '';
    if (kbLoading && !kbRows && (st.page || 'battles') !== 'res') { el.innerHTML = wip + kbSubTabs() + kbAccBar() + `<section class="panel rounded-2xl p-5">${kbLoaderHtml()}</section>`; kbBind(el); return; }
    if (msg) { el.innerHTML = wip + head(msg + (!kbLoading ? '<button type="button" id="kbReload" class="mt-2 px-3 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">↻ Neu laden</button>' : '')) + '</section>'; kbBind(el); return; }

    // Ohne Daten sieht die Seite genauso aus – nur leer (für Spieler ohne Uploader)
    if (!kbRows) kbRows = [];
    const note = kbErr && kbErr !== 'missing' ? `<div class="mb-3 text-[11px] text-red-400">Laden hat nicht geklappt: ${esc(kbErr)}</div>`
      : !kbRows.length ? '<div class="mb-3 text-[11px] text-slate-500">Noch keine Kampfberichte – sie kommen automatisch, sobald der Kampf-Uploader auf dem PC läuft.</div>' : '';
    const accM = new Map(), accSkip = new Set(); for (const r of kbRows) { if (r.player_id == null) continue; const k = String(r.player_id); if (accM.has(k) || accSkip.has(k)) continue; if (kbMine(k)) accM.set(k, `${r.self_name || 'Spieler'}${r.account ? ` (${r.account})` : ''}`); else accSkip.add(k); }
    const accs = [...accM.entries()];
    const accsRes = [...new Map([...accs, ...(rsRows || []).filter(r => r.pid != null).map(r => [String(r.pid), rsNameOf(r.pid, r.acc)])]).entries()];   // + Farmen (nur Ressourcen)
    if (st.acc && kbMyIds().size && !kbMyIds().has(String(st.acc)) && rsRows && !rsRows.some(r => String(r.pid) === String(st.acc))) st.acc = '';
    st.type = (st.page || 'battles') === 'loot' ? 'pve' : 'pvp';   // Battles = PvP · Loot = kompletter PvE-Bereich
    const pvp = st.type === 'pvp';
    if (!pvp) cards = { ...cards, kp: false };   // PvE bringt keine Kill Points
    const lean = ['heat', 'pilot', 'hist', 'feed', 'maps', 'kvkpve', 'pveo', 'res', 'scan', 'week', 'check'].includes(st.page || 'battles');   // diese Seiten rechnen selbst – die große Filterliste sparen
    const allMarches = lean ? [] : [...new Set(kbFiltered(true).map(kbMarchOf))].sort();
    if (!lean && st.march && !allMarches.includes(st.march)) st.march = '';
    const rows = lean ? [] : kbFiltered(), A = kbAgg(rows), R0 = kbRange(rows);
    // Große Auswahl PvP / PvE
    if (kxNeed()) loadKampfExtra();
    const rallyPvp = kxRallyRows(true), rallyPve = kxRallyRows(false).filter(r => kbCatOf(r.npc_btype, r.group_size) !== 'skip');
    const bigBtn = (k, icon, l, sub, n) => `<button type="button" data-kbtype="${k}" aria-pressed="${st.type === k}" class="seg-btn rounded-xl px-5 py-4 text-left transition">
        <div class="flex items-center gap-3"><span class="text-3xl leading-none">${icon}</span><span><span class="block font-display text-xl tracking-wide">${l}</span><span class="block text-[11px] opacity-80">${sub}</span></span><span class="ml-auto text-sm tabular-nums opacity-80">${fmt(n)}</span></div></button>`;
    // PvE: Kategorie-Auswahl
    const pveAll = pvp || lean ? [] : kbRows.filter(r => !r.is_pvp && kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.battle_start)).concat(rallyPve);
    const catN = (c) => kbTargets(pveAll, c);
    const catSel = pvp ? '' : `<div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 mb-3">${segBtn('data-kbcat', '', 'Alle', !st.cat, 'px-3 py-1.5')}${KB_CATS.map(([k, l]) => segBtn('data-kbcat', k, `${l} <span class="opacity-60 tabular-nums">${fmt(catN(k))}</span>`, st.cat === k, 'px-3 py-1.5')).join('')}</div>`;
    const marchSel = `<select data-kbmarch class="${inp} min-w-[11rem]"><option value="">Alle Märsche</option>${allMarches.map(m => `<option value="${esc(m)}" ${st.march === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>`;
    const enemyChip = pvp && st.enemy ? `<button type="button" data-kbenemy="" class="px-2 py-1 rounded-lg bg-red-500/15 border border-red-500/40 text-xs text-red-200">🎯 ${esc(st.enemy)} ✕</button>` : '';
    const kvSel = st.days === 'custom' && !st.perOpen && kbKvkPlanShown().some(k => k.from === st.from && k.to === st.to);
    const ZR = [[1, '24 h'], [7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage'], [0, 'Alles'], ['custom', 'Zeitraum']];
    const timeRow = (lead, list) => `<div class="flex flex-wrap items-center gap-2 mb-2">${lead}
        <div class="kbzrb flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${ZR.map(([k, l]) => segBtn('data-kbdays', k, l, String(st.days) === String(k) && !(kvSel && k === 'custom'))).join('')}</div>
        <select data-kbdaysel class="kbzrs" title="Zeitraum">${kvSel ? '<option value="" selected>🏁 KvK</option>' : ''}${ZR.map(([k, l]) => `<option value="${k}" ${String(st.days) === String(k) && !kvSel ? 'selected' : ''}>${l}</option>`).join('')}</select>
        ${kbKvkPlanShown().map(k => { const on = st.days === 'custom' && st.from === k.from && st.to === k.to, dd = (x) => x.slice(8, 10) + '.' + x.slice(5, 7) + '.' + x.slice(2, 4);
          return `<span class="inline-flex items-center rounded-lg border ${on ? 'border-gold-500/70 bg-gold-500/15 text-gold-200' : 'border-ink-600 text-slate-300'} text-xs" translate="no"><button type="button" data-kbplan="${esc(k.c)}" class="pl-2 pr-1 py-1" title="KvK-Karte ${esc(k.c)}">🏁 <b>${esc(k.n === k.pc ? k.c : k.n)}</b>${k.n !== k.c && kbCNorm(k.n) !== kbCNorm(k.c) ? ` <span class="text-slate-500">${esc(k.c)}</span>` : ''} <span class="text-slate-400">${k.live ? '' : kbTr('letztes KvK') + ' · '}${dd(k.from)} – ${k.live ? `<span class="text-emerald-300">${kbTr('läuft')}</span>` : dd(k.to)}</span></button>${k.visit || kbVisitId() ? '' : `<button type="button" data-kbplanedit="${esc(k.pc || k.c)}" class="px-1.5 py-1 text-slate-400 hover:text-gold-300" title="Name, Start, Ende ändern oder entfernen">✏️</button>`}</span>`; }).join('')}
        ${kbVisitId() ? '' : `<button type="button" data-kbnewkvk class="inline-flex items-center gap-1 rounded-lg border border-emerald-500/60 bg-emerald-500/10 text-emerald-200 px-2 py-1 text-xs font-semibold">🆕 <span>Neues KvK</span></button>${kbNewKvkHtml(st)}`}${(() => { const k = st.planEdit && (kbAccKvks().find(x => x.pc === st.planEdit || x.c === st.planEdit) || kbKvkOf(st.planEdit)); if (!k) return ''; const e = (st.kvkEdit || {})[k.pc || k.c] || {};
          return `<div class="basis-full mt-2 rounded-2xl border border-gold-500/50 bg-gold-500/5 p-3"><div class="text-sm font-semibold text-gold-100 mb-2" translate="no">✏️ ${esc(k.c)} <span>bearbeiten</span></div><div class="flex flex-wrap items-end gap-2 text-xs">
            <label class="flex flex-col gap-1"><span class="text-slate-400">Name</span><input data-pe="n" value="${esc(e.n || '')}" placeholder="${esc(k.c)}" class="w-48 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100"></label>
            <label class="flex flex-col gap-1"><span class="text-slate-400">Start</span><input data-pe="from" type="date" value="${esc(k.from)}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100"></label>
            <label class="flex flex-col gap-1"><span class="text-slate-400">Ende (leer = läuft noch)</span><input data-pe="to" type="date" value="${esc(e.to || (k.live ? '' : k.to))}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100"></label>
            ${(() => { const ce = kbKvkCanEdit(k.c), ph = kbKvkPhOf(k.c) || e.ph || {};
              return `<div class="basis-full flex flex-wrap items-end gap-2 mt-1"><span class="basis-full text-[11px] text-slate-400">⏱️ <span>Zeitplan für alle (Datum + Uhrzeit)</span> – ${ce ? '<span>legt der Ersteller des KvK fest, Admins können korrigieren</span>' : '<span class="text-amber-200">vom Ersteller festgelegt – nur er oder ein Admin kann das ändern</span>'}</span>${KB_PH.map(([pk, pl]) => `<label class="flex flex-col gap-1"><span class="text-slate-400">${pl}</span><input data-pe="ph_${pk}" type="datetime-local" value="${esc(ph[pk] || '')}" ${ce ? '' : 'disabled'} class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100 disabled:opacity-60"></label>`).join('')}
                ${ce ? `<label class="cursor-pointer rounded-lg border border-sky-500/60 text-sky-200 hover:bg-sky-500/10 px-3 py-1.5">📷 <span>„Save the Dates“-Bild scannen</span><input type="file" accept="image/*" data-pescan class="hidden"></label><span data-pescanmsg class="text-[11px]"></span>` : ''}
                <div class="basis-full">${kbTimelineHtml(ph)}</div></div>`; })()}
            <button type="button" data-pesave class="rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 font-bold px-4 py-1.5">✔ <span>Speichern</span></button><button type="button" data-pedel class="rounded-lg border border-red-500/60 text-red-300 hover:bg-red-500/10 px-3 py-1.5">🗑️ <span>Entfernen</span></button><button type="button" data-pex class="rounded-lg border border-ink-600 px-3 py-1.5 text-slate-300">✕</button></div></div>`; })()}
        ${(st.kvks || []).map((k, i) => { const on = st.days === 'custom' && st.from === k.from && st.to === k.to;
          return `<span class="inline-flex items-center rounded-lg border ${on ? 'border-gold-500/70 bg-gold-500/15 text-gold-200' : 'border-ink-600 text-slate-300'} text-xs"><button type="button" data-kbkvk="${i}" class="pl-2 pr-1 py-1" title="${esc(k.from)} – ${esc(k.to)}">🏁 ${esc(k.n)}</button><button type="button" data-kbkvkdel="${i}" class="px-1.5 py-1 text-slate-500 hover:text-red-300" title="Zeitraum löschen">✕</button></span>`; }).join('')}
        ${st.days === 'custom' && !kvSel ? `<input type="date" data-kbdate="from" value="${esc(st.from)}" class="${inp}"><span class="text-xs text-slate-500">bis</span><input type="date" data-kbdate="to" value="${esc(st.to)}" class="${inp}">
          ${st.from && st.to && !(st.kvks || []).some(k => k.from === st.from && k.to === st.to) ? `<input type="text" data-kbkvkname placeholder="z. B. KvK 3" maxlength="24" class="${inp} w-28"><button type="button" data-kbkvksave class="px-2 py-1 rounded-lg border border-gold-500/50 text-xs text-gold-200 hover:bg-gold-500/10">🏁 Als KvK speichern</button>` : ''}` : ''}
        <button type="button" id="kbReload" class="ml-auto px-3 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">${kbLoading ? 'Lädt …' : '↻ Neu laden'}</button>
      </div>`;
    const nAoo = pvp && !lean ? new Set((kbRows || []).filter(r => kbIsPvp(r) && kbMine(r.player_id) && kbIsAoo(r)).map(r => r.mail_id)).size : 0;
    const modeSel = pvp ? `<div class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${[['', '🌍 Alle'], ['field', '🗺️ Königreich / KvK'], ['aoo', '🏛️ Ark of Osiris']].map(([k, l]) => `<button type="button" data-kbpvpmode="${k}" aria-pressed="${(st.pvpMode || '') === k}" class="seg-btn rounded-lg px-2.5 py-1 text-xs font-semibold transition">${l}${k === 'aoo' ? ` <span class="text-slate-500">${fmt(nAoo)}</span>` : ''}</button>`).join('')}</div>` : '';
    const filters = catSel + `<div class="flex flex-wrap items-center gap-2 mb-2">${modeSel}${marchSel}${enemyChip}</div>`;
    // Unterseiten: Battles · Loot · Ressourcen
    const page = st.page || 'battles';
    const subTabs = kbSubTabs() + kbAccBar() + kbPartHtml() + kbWeekHint(st) + kbLiveBar();
    const pageHead = (icon, t, sub) => `<section class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300">${icon} ${t}</h2><p class="text-xs text-slate-400 mb-3">${sub}</p>`;
    if (page === 'scan') {                                        // v1.8.7: Scans aus der WizFanClub-App
      el.innerHTML = wip + subTabs + kbStk(st) + scHtml(st); kbBind(el); scBind(el, st); return;
    }
    if (page === 'res') {
      if (!rsRows && !rsLoading) loadRes();
      el.innerHTML = wip + subTabs + rsHtml(timeRow('', accsRes));
      kbBind(el); rsDraw(); pvBind(el, st); return;
    }
    try { kbFeedCheck(); kbBadgeSync(); } catch {}
    if (page === 'week' || page === 'check') { el.innerHTML = wip + subTabs + (page === 'week' ? kbRepHtml(st) : kbCheckHtml(st)); kbBind(el); if (page === 'week') kbRepBind(el, st); return; }
    if (page === 'maps') {
      el.innerHTML = wip + subTabs + kbMapsAdmHtml(st); kbBind(el); kbMapsAdmBind(el, st); return;
    }
    if (page === 'kvkpve' || page === 'pveo') {
      el.innerHTML = wip + subTabs + (page === 'kvkpve' ? kbStk(st) + kbKvkPveHtml(st) : kbPveoHtml(st, timeRow('', accs)));
      kbBind(el); el.querySelectorAll('[data-kbpveocat]').forEach(b => b.onclick = () => { st.page = 'loot'; st.cat = b.dataset.kbpveocat; savePassive(); renderKampf(); }); pvBind(el, st);
      if (page === 'pveo' && $('kbChartPve')) { const acc0 = pvAcc(st), tr = (kbRows || []).filter(r => !r.is_pvp && String(r.player_id) === acc0 && kxInRange(r.battle_start)).concat(kxRallyRows(false).filter(r => String(r.player_id) === acc0)); kbDrawPve(tr, kbRange(tr), !!st.cum); } return;
    }
    if (page === 'pilot' || page === 'hist' || page === 'feed') {
      el.innerHTML = wip + subTabs + (page === 'pilot' ? kbMoreAccHtml(st) + kbPilotHtml(st) : page === 'feed' ? kbFeedHtml(st) : kbHistHtml(st));
      if (page === 'hist') kbOvBind(el, st);
      el.querySelectorAll('[data-kbaccgo]').forEach(b => b.onclick = () => { st.acc = b.dataset.kbaccgo; st.accV2 = 1; st.page = 'battles'; st.march = ''; st.enemy = ''; savePassive(); renderKampf(); window.scrollTo({ top: 0 }); });
      el.querySelectorAll('[data-kbfeedmin]').forEach(b => b.onclick = () => { st.feedMin = +b.dataset.kbfeedmin; savePassive(); renderKampf(); }); el.querySelectorAll('[data-kbfeedcat]').forEach(b => b.onclick = () => { st.feedCat = b.dataset.kbfeedcat; savePassive(); renderKampf(); }); el.querySelectorAll('[data-kbfeedf]').forEach(b => b.onclick = () => { st.feedMine = b.dataset.kbfeedf === '1'; renderKampf(); });
      kbBind(el); el.querySelectorAll('[data-kbpses]').forEach(b => b.onclick = () => { const [pid, day, f, t] = b.dataset.kbpses.split('|'), h = hmCfg(st); kbAdmIds.add(pid); st.acc = pid; st.page = 'heat'; h.mode = 'my'; h.t = 'day'; h.day = day; h.hf = f; h.ht = t; h.fight = null; savePassive(); renderKampf(); window.scrollTo({ top: 0 }); });
      el.querySelectorAll('[data-kbpilotsel]').forEach(b => b.onclick = () => { st.pilotSel = b.dataset.kbpilotsel; renderKampf(); });
      el.querySelectorAll('[data-kbpilotre]').forEach(b => b.onclick = () => { kbPilot.key = ''; kbPilotLoad(true); renderKampf(); });
      el.querySelectorAll('[data-kbpiladdgo]').forEach(b => b.onclick = async () => { const msg = el.querySelector('[data-kbpiladdmsg]'), g = (el.querySelector('[data-kbpiladd]')?.value || '').replace(/\D/g, ''), nm = (el.querySelector('[data-kbpiladdn]')?.value || '').trim();
        if (g.length < 5) { msg.innerHTML = '<span class="text-red-300">Governor-ID eingeben.</span>'; return; } b.disabled = true; msg.innerHTML = '<span class="text-slate-300">…</span>';
        try { const ss = await RokAuth.db().auth.getSession(), jwt = ss?.data?.session?.access_token; const r = await fetch('/api/uploader?action=weblink', { method: 'POST', headers: { Authorization: 'Bearer ' + jwt, 'Content-Type': 'application/json' }, body: JSON.stringify({ governor_id: g, kind: 'pilot', gov_name: nm }) }); const d = await r.json();
          if (!r.ok) throw new Error(d.error || r.status); kbPilotLinks.add(g); if (nm) (st.idNames = st.idNames || {})[g] = nm; savePassive(); msg.innerHTML = d.status === 'pending' ? '<span class="text-amber-300">Gespeichert – der Besitzer muss noch zustimmen.</span>' : '<span class="text-emerald-300">✔ Hinzugefügt.</span>'; setTimeout(renderKampf, 1200); }
        catch (e) { msg.innerHTML = `<span class="text-red-300">${esc(e?.message || String(e))}</span>`; b.disabled = false; } });
      el.querySelectorAll('[data-kbhistmk]').forEach(b => b.onclick = () => { st.histMk = st.histMk === false; savePassive(); renderKampf(); });
      el.querySelectorAll('[data-kbhistz]').forEach(b => b.onclick = () => { const z = new Set(st.histZones || ['z4', 'alt', 'p7', 'kl']), k = b.dataset.kbhistz; z.has(k) ? z.delete(k) : z.add(k); st.histZones = [...z]; savePassive(); renderKampf(); });
      el.querySelectorAll('[data-kbhisted]').forEach(b => b.onclick = () => { st.histEdit = st.histEdit === b.dataset.kbhisted ? '' : b.dataset.kbhisted; renderKampf(); });
      el.querySelectorAll('[data-kbhistedsave]').forEach(b => b.onclick = async () => { const id = b.dataset.kbhistedsave, h = (kbHist.rows || []).find(x => String(x.id) === id), box = b.closest('[data-kbhistform]'); if (!h || !box) return;
        const v = (k) => box.querySelector(`[data-he="${k}"]`)?.value?.trim() ?? '', num = (k) => { const x = v(k).replace(/[^\d-]/g, ''); return x === '' ? null : +x; };
        const man = { ...((h.data || {}).man || {}) }; ['n', 'from', 'to'].forEach(k => { if (v(k)) man[k] = v(k); }); ['kp', 'acclaim', 'sDead', 'barb', 'kahar'].forEach(k => { const x = num(k); if (x != null) man[k] = x; });
        const zk = {}; ['z4', 'z5', 'z6', 'alt', 'p7', 'kl'].forEach(k => { const x = num('zk_' + k); if (x != null) zk[k] = x; }); if (Object.keys(zk).length) man.zk = { ...(man.zk || {}), ...zk };
        b.disabled = true; try { const db = RokAuth.db?.(); const data = kbHistApplyMan({ ...(h.data || {}) }, man); const r = await db.from('rok_kvk_history').update({ name: man.n || h.name, date_from: man.from || h.date_from, date_to: man.to || h.date_to, data, updated_at: new Date().toISOString() }).eq('id', h.id); if (r.error) throw r.error; kbHist.msg = '✏️ gespeichert'; st.histEdit = ''; }
        catch (e) { kbHist.err = e?.message || String(e); } kbHist.rows = null; kbHistLoad(true); renderKampf(); });
      el.querySelectorAll('[data-kbhistdel]').forEach(b => b.onclick = async () => { const h = (kbHist.rows || []).find(x => String(x.id) === b.dataset.kbhistdel); if (!h || !await UI.confirm(UI.t('Die gespeicherten Werte dieses KvK sind danach weg.', 'The saved values of this KvK are gone afterwards.'), { title: UI.t(`„${h.name || h.c_code}“ aus der History löschen?`, `Delete “${h.name || h.c_code}” from the history?`), ok: UI.t('Löschen', 'Delete'), cancel: UI.t('Behalten', 'Keep'), danger: true })) return;
        try { const r = await RokAuth.db().from('rok_kvk_history').delete().eq('id', h.id); if (r.error) throw r.error; kbHist.msg = '🗑️ gelöscht'; } catch (e) { kbHist.err = e?.message || String(e); } st.histEdit = ''; kbHist.rows = null; kbHistLoad(true); renderKampf(); });
      el.querySelectorAll('[data-kbhistdup]').forEach(b => b.onclick = () => { st.histDup = !st.histDup; savePassive(); renderKampf(); });
      el.querySelectorAll('[data-kbhistre]').forEach(b => b.onclick = () => { const h = kbHistShow().find(x => String(x.id) === b.dataset.kbhistre); if (h) { kbHistWant(h); renderKampf(); } });
      el.querySelectorAll('[data-kbhist]').forEach(b => b.onclick = () => { st.histOpen = st.histOpen === b.dataset.kbhist ? '' : b.dataset.kbhist; renderKampf(); });
      el.querySelectorAll('[data-kbhistsave]').forEach(b => b.onclick = () => { const todo = kbHistTodo(false); if (!todo.length) { kbHist.msg = 'Keine KvK-Kämpfe im geladenen Zeitraum (mind. 20 PvP).'; renderKampf(); return; } b.disabled = true; kbHistSave(todo).then(n => { kbHist.msg = n + ' gespeichert'; }).catch(e => { kbHist.err = e?.message || String(e); }).finally(() => { kbHist.rows = null; kbHistLoad(true); renderKampf(); }); });
      return;
    }
    if (page === 'ach') loadRes();   // Ressourcen-Abzeichen brauchen die Sammel-Mails
    if (page === 'ana' || page === 'ach') {
      if (kxNeed()) loadKampfExtra();
      const at = st.anaTab || 'nem'; let extra = {};
      if (page === 'ana' && ['march', 'day', 'nem'].includes(at)) { try { const X = kbTblBuild(at === 'nem' ? 'enemy' : at, rows);
        extra = at === 'march' ? { march: X.analysis.replace('class="panel rounded-2xl p-5"', 'class="rounded-2xl border border-ink-700 bg-ink-950/40 p-4"') + `<div class="mt-4"><h4 class="font-semibold text-slate-100 mb-1 text-base">🛡️ <span>Alle Märsche</span></h4><div class="text-[11px] text-slate-500 mb-2">${X.hint}</div>${X.T.html}</div>` }
          : at === 'day' ? { day: `<div class="text-[11px] text-slate-500 mb-2">Zum Sortieren auf eine Spalte klicken.</div>${X.T.html}${X.more}` }
          : { enemy: `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">📋 <span>Alle Gegner</span> <span class="text-[11px] text-slate-500 font-normal">– <span>Zeitraum oben, zum Sortieren auf eine Spalte klicken</span></span></h4>${X.T.html}${X.more}` }; } catch (e) { console.warn('Analyse-Tabellen', e); } }
      el.innerHTML = wip + subTabs + kbStk(st, timeRow('', accsRes)) + anaHtml(st, '', page, extra) + (page === 'ach' && !st.acc ? '<div class="text-center text-xs text-slate-500 mt-2">📌 Account oben auswählen, um ein Abzeichen neben den Namen zu heften.</div>' : '');
      el.querySelectorAll('[data-kbpin]').forEach(b => b.onclick = () => { const m = (st.badgePick = st.badgePick || {}); m[st.acc] = m[st.acc] === b.dataset.kbpin ? '' : b.dataset.kbpin; kbBSync = 0; savePassive(); kbBadgeSync(); renderKampf(); });
      kbBind(el); el.querySelectorAll('[data-anatab]').forEach(b => b.onclick = () => { st.anaTab = b.dataset.anatab; savePassive(); renderKampf(); }); 
      el.querySelectorAll('[data-anatier]').forEach(b => b.onclick = () => { st.anaTier = b.dataset.anatier; savePassive(); renderKampf(); });
      el.querySelectorAll('[data-anamin]').forEach(b => b.onclick = () => { st.anaMin = +b.dataset.anamin; savePassive(); renderKampf(); });
      kbCampBarBind(el);
      el.querySelectorAll('[data-anacampf]').forEach(b => b.onclick = () => { st.anaCampF = +b.dataset.anacampf || 0; savePassive(); renderKampf(); });
      el.querySelectorAll('[data-anaby]').forEach(b => b.onclick = () => { st.anaBy = b.dataset.anaby; savePassive(); renderKampf(); });
      if (page === 'ana' && st.anaTab === 'time') { try { hmPanelBind(el, st); } catch (e) { console.warn('hmPanelBind', e); } }   // zuletzt, damit ein Fehler dort die anderen Schalter nicht blockiert
      el.querySelectorAll('[data-anakd]').forEach(b => b.onclick = () => { const k = +b.dataset.anakd; st.anaKd = st.anaKd != null && +st.anaKd === k ? null : k; savePassive(); renderKampf(); }); return;
    }
    if (page === 'heat') {
      const accSel = accs.length > 1 ? `<select data-kbacc class="${inp}"><option value="">Alle Accounts</option>${accs.map(([k, l]) => `<option value="${esc(k)}" ${st.acc === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : '';
      const keep = $('hmBox'), sideY = $('hmSideBody')?.scrollTop || 0, sideT = st._hmSide;
      const html = wip + subTabs + hmHtml(st, `<button type="button" id="kbReload" class="ml-auto px-3 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">${kbLoading ? 'Lädt …' : '↻ Neu laden'}</button>`), S = hmPageS;
      el.innerHTML = html;
      { const nb = $('hmBox'); if (keep && nb && keep !== nb && keep.dataset.kk === nb.dataset.kk) { keep.querySelector('#hmOver')?.replaceWith(nb.querySelector('#hmOver')); keep.className = nb.className; nb.replaceWith(keep); } }   // die Karte selbst bleibt stehen – kein Flackern, kein Neuladen
      { const sb = $('hmSideBody'); st._hmSide = hmCfg(st).side || 'val'; if (sb && sideT === st._hmSide) sb.scrollTop = sideY; }
      kbBind(el); hmBind(el, st); requestAnimationFrame(() => hmDraw(st, S)); return;
    }
    const last = kbRows[0]?.battle_start ? new Date(kbRows[0].battle_start) : null;
    const nJoin = new Set((pvp ? rallyPvp : rallyPve).map(r => r.mail_id)).size;
    const pidP = kbProfileId(), links = (st.linkIds || []).map(String), names = new Map(kbRows.map(r => [String(r.player_id), r.self_name]));
    const idChip = (id, own) => `<span class="inline-flex items-center gap-1 rounded-lg border ${own ? 'border-gold-500/60 bg-gold-500/10 text-gold-200' : 'border-ink-600 text-slate-300'} px-2 py-0.5" translate="no">${own ? '👤' : '🔗'} ${esc(kbIdName(id, names))} <span class="tabular-nums text-slate-400">${esc(id)}</span>${own ? ' <span class="text-[10px] text-slate-500">Profil</span>' : `<button type="button" data-kbunlink="${esc(id)}" class="text-slate-500 hover:text-red-300" title="Verknüpfung lösen">✕</button>`}</span>`;
    const idBar = `<div class="flex flex-wrap items-center gap-1.5 mb-2 text-[11px]"><span class="text-slate-500">🆔 <span>Angezeigt für</span>:</span>
        ${pidP ? idChip(pidP, true) : '<span class="text-amber-300">Keine Governor-ID im Profil – es werden alle hochgeladenen Accounts gezeigt.</span>'}${links.filter(x => x !== pidP).map(x => idChip(x, false)).join('')}
        <input data-kblinkid inputmode="numeric" placeholder="+ ID verknüpfen" maxlength="12" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-0.5 text-[11px] w-32 text-slate-100 focus:outline-none focus:border-gold-500">
        <button type="button" data-kbapp class="ml-auto inline-flex items-center gap-1 rounded-lg border border-gold-500/60 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 px-2 py-0.5">📲 <span>App &amp; Overlay</span></button></div>`;
    const info = note + `<div class="text-[11px] text-slate-500 mb-4">${nJoin ? `<span class="text-sky-300">🛡️ ${fmt(nJoin)}</span> <span>${pvp ? 'Rally-/Garnisonskämpfe als Teilnehmer (unten)' : 'Rallys als Teilnehmer mitgezählt'}</span> · ` : ''}${fmt(kbRows.length)} Berichte geladen${last ? ` · letzter Kampf ${last.toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}` : ''} · im Filter: ${fmt(rows.length)}</div>`;
    // 1) Karten
    const cardHtml = KB_METRICS.filter(m => pvp || m.k !== 'kp').map(m => { const v = m.v(A), on = !!cards[m.k];
      return `<button type="button" data-kbcard="${m.k}" aria-pressed="${on}" class="text-left rounded-xl border p-3 transition ${on ? 'border-ink-600 bg-ink-950/70' : 'border-ink-800 bg-ink-950/30 opacity-50'} hover:border-gold-500/50">
        <div class="flex items-start justify-between"><span class="text-xl leading-none">${m.icon}</span><span class="w-5 h-5 rounded-full grid place-items-center text-[11px] ${on ? 'bg-white text-ink-950' : 'border border-ink-600'}">${on ? '✓' : ''}</span></div>
        <div class="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400"><span class="w-2 h-2 rounded-full" style="background:${m.c}"></span>${m.l}</div>
        <div class="font-display text-2xl tabular-nums text-white">${short(v)}</div>
        <div class="text-[10px] text-slate-500 tabular-nums">${short(v / R0.n)} / Tag</div></button>`; }).join('');
    // 0) Obere Leiste: Kill Points · Verwundete · Trade % (Kills ÷ Heilung im Lazarett)
    const khKills = A.eDead + A.eSev, khHeal = A.sSev, khTr = khHeal > 0 ? khKills / khHeal : (khKills > 0 ? Infinity : null);
    const khTile = (icon, l, v, sub, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-4"><div class="flex items-center gap-2 text-xs text-slate-400"><span class="text-lg leading-none">${icon}</span>${l}</div>
        <div class="font-display text-3xl tabular-nums ${c}">${v}</div><div class="text-[11px] text-slate-500">${sub}</div></div>`;
    const H = kbHealCost(rows, st.healType || 'auto');
    const rowsT = pvp ? rows : rows.concat(rallyPve.filter(r => !st.cat || kbCatOf(r.npc_btype, r.group_size) === st.cat));   // + Rallys, bei denen du dabei warst
    const cc = (c) => kbTargets(rowsT, c);
    const healTile = `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-4"><div class="flex items-center gap-2 text-xs text-slate-400"><span class="text-lg leading-none">💰</span>Heilkosten<span class="ml-auto px-1.5 py-0.5 rounded bg-ink-800 text-[10px] text-slate-300">${H.tier}</span></div>
        <div class="mt-1 grid grid-cols-2 gap-x-3 text-sm tabular-nums">${[['🌽', 'Nahrung', H.food], ['🪵', 'Holz', H.wood], ['🪨', 'Stein', H.stone], ['🪙', 'Gold', H.gold]].map(([i, l, v]) => `<div class="flex justify-between"><span class="text-slate-400">${i} <span>${l}</span></span><span class="text-white">${short(v)}</span></div>`).join('')}</div>
        <div class="mt-2 flex flex-wrap gap-1">${[['auto', 'Automatisch'], ['mix', 'Gemischt'], ['inf', 'Infanterie'], ['cav', 'Kavallerie'], ['arch', 'Bogen']].map(([k, l]) => segBtn('data-kbheal', k, l, (st.healType || 'auto') === k, 'px-1.5 py-0.5 !text-[10px]')).join('')}</div>
        <div class="mt-1 text-[10px] text-slate-500"><span>Schätzung ohne Boni für</span> ${short(khHeal)} <span>schwer Verwundete.</span> <span>Automatisch: Truppenart aus der Formation, sonst aus dem Hauptkommandanten.</span></div></div>`;
    const sm = (icon, l, v, sub, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/70 px-3 py-2 h-full flex flex-col justify-center"><div class="text-[11px] text-slate-400">${icon} <span>${l}</span></div><div class="text-xl font-bold tabular-nums ${c}">${v}</div><div class="kbsub text-[10px] text-slate-500 truncate">${sub}</div></div>`;
    const hTot = (H.food || 0) + (H.wood || 0) + (H.stone || 0) + (H.gold || 0);
    const topBar = !pvp ? `<div class="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4 items-stretch">
        ${sm('🪓', 'Besiegte Ziele', fmt(kbTargets(rowsT)), KB_CATS.filter(([k]) => cc(k)).map(([k, l]) => `<span style="color:${KB_CAT_COL[k]}">${l.split(' ')[0]} ${fmt(cc(k))}</span>`).join(' · ') || '–', 'text-emerald-300')}
        ${sm('🩸', 'Schwer verwundet', short(khHeal), '<span>eigene Truppen im Lazarett</span>', 'text-orange-300')}
        <div class="col-span-2 rounded-xl border border-ink-700 bg-ink-950/70 px-3 py-2 h-full flex flex-col justify-center"><div class="flex items-center gap-2 text-[11px] text-slate-400">💰 <span>Heilkosten</span><span class="ml-auto px-1.5 py-0.5 rounded bg-ink-800 text-[10px] text-slate-300">${H.tier}</span></div>
          <div class="flex flex-wrap items-baseline gap-x-3"><span class="text-xl font-bold tabular-nums text-gold-200">${short(hTot)}</span><span class="text-[10px] text-slate-500"><span>Ressourcen gesamt</span></span>${[['🌽', H.food], ['🪵', H.wood], ['🪨', H.stone], ['🪙', H.gold]].map(([i2, v]) => `<span class="text-[11px] tabular-nums text-slate-300">${i2} ${short(v)}</span>`).join('')}</div>
          <div class="mt-1 flex flex-wrap gap-1">${[['auto', 'Automatisch'], ['mix', 'Gemischt'], ['inf', 'Infanterie'], ['cav', 'Kavallerie'], ['arch', 'Bogen']].map(([k, l]) => segBtn('data-kbheal', k, l, (st.healType || 'auto') === k, 'px-1.5 py-0.5 !text-[10px]')).join('')}</div></div>
      </div>` : kbPvpTop(rows, A);
    const cardsBox = true ? '' : `<div class="text-[11px] text-slate-500 mb-2">Karten antippen, um sie im Diagramm ein- oder auszublenden. „/ Tag“ zählt jeden Tag im Zeitraum mit.</div><div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">${cardHtml}</div>`;
    // 1b) PvP: meistbekämpfte Gegner · PvE: Gegnerarten zuordnen
    let extraBox = '';
    // (Meister Gewinn / Verlust stehen jetzt unter Analyse → Gegner)
    // 2) Verlauf (eigene Skala je Diagramm)
    const trend = `<section id="kbTrendBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300">Kampfverlauf</h2>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3"><div class="text-[11px] text-slate-500">Werte pro Tag. Jedes Diagramm hat seine eigene Skala.</div>
          <div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${segBtn('data-kbcum', '0', 'Pro Tag', !st.cum)}${segBtn('data-kbcum', '1', 'Kumuliert', !!st.cum)}</div></div>
        ${!pvp ? `<div class="rounded-xl border border-ink-700 p-3"><div class="text-xs font-semibold text-slate-200 mb-2">Besiegte Ziele pro Tag</div><div class="h-64"><canvas id="kbChartPve"></canvas></div></div>` : true ? (() => { const sel = kbTrendSel(st);
          return `<div class="flex flex-wrap items-center gap-1.5 mb-3 text-xs"><span class="text-slate-400">📈 <span>Anzeigen</span>:</span>${KB_TREND.map(([k, i, l]) => segBtn('data-kbtrendm', k, `${i} <span>${l}</span>`, sel.includes(k), 'px-2.5 py-1')).join('')}<span class="text-[11px] text-slate-500"><span>immer eigene und Gegner</span></span></div>
          <div class="grid gap-3 ${sel.length > 1 ? 'lg:grid-cols-2' : ''}">${sel.filter(k => k !== 'dead' || A.sDead || A.eDead).map(k => { const M = KB_TREND.find(x => x[0] === k); return `<div class="rounded-xl border border-ink-700 p-3"><div class="text-xs font-semibold text-slate-200 mb-2">${M[1]} <span>${M[2]}</span></div><div class="h-56"><canvas id="kbChartM_${k}"></canvas></div></div>`; }).join('') || '<div class="py-8 text-center text-xs text-slate-500">Oben mindestens einen Wert auswählen.</div>'}</div>`; })() : `<div class="grid gap-3 ${cards.kp ? 'lg:grid-cols-2' : ''}">
          ${cards.kp ? '<div class="rounded-xl border border-ink-700 p-3"><div class="text-xs font-semibold text-slate-200 mb-2">Kill Points</div><div class="h-56"><canvas id="kbChartKp"></canvas></div></div>' : ''}
          ${KB_METRICS.some(m => m.k !== 'kp' && cards[m.k]) ? '<div class="rounded-xl border border-ink-700 p-3"><div class="text-xs font-semibold text-slate-200 mb-2">Truppen</div><div class="h-56"><canvas id="kbChartTr"></canvas></div></div>' : ''}
          ${!KB_METRICS.some(m => cards[m.k]) ? '<div class="py-8 text-center text-xs text-slate-500">Oben mindestens eine Karte auswählen.</div>' : ''}
        </div>`}</section>`;
    // 3) Marsch-Analyse + Tabellen (Battles-Liste / PvE · für die Analyse: Märsche, Pro Tag, Gegner)
    function kbTblBuild(tab, rows) {
    const marchOf = kbMarchOf, marches = allMarches;
    const mRows = rows, M = kbAgg(mRows), secN = kbSecsN(mRows), sec = secN.t, tr = kbTrade(M);
    const ps = (v) => sec > 0 ? dec(v / sec, v / sec < 100 ? 2 : 0) + ' / s' : '–';
    const stat = (l, d, v, c) => `<div class="border-b border-ink-700 pb-3"><div class="text-sm font-semibold text-slate-100">${l}</div><div class="text-[11px] text-slate-500 min-h-[2rem]">${d}</div><div class="font-display text-2xl tabular-nums ${c || 'text-white'}">${v}</div></div>`;
    const analysis = `<section id="kbMarchBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300">Marsch-Analyse</h2>
        <div class="flex flex-wrap items-center gap-2 mb-4"><select data-kbmarch class="${inp} min-w-[12rem]"><option value="">Alle Märsche zusammen</option>${marches.map(m => `<option value="${esc(m)}" ${st.march === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>
          <span class="text-[11px] text-slate-500">Tipp: In der Tabelle „Märsche“ unten auf einen Marsch klicken.</span></div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
          ${stat('Kampfberichte', 'Alle Berichte mit diesem Marsch im Filter.', fmt(M.battles))}
          ${stat('Kill Points', 'Gesammelte Kill Points mit diesem Marsch.', fmt(M.kp), 'text-gold-300')}
          ${stat('Trade', 'Gegner (Tote + schwer verwundet) geteilt durch deine eigenen. Über 100 % = besser getauscht.', tr == null ? '–' : tr === Infinity ? '∞' : dec(tr * 100, 0) + ' %', tr == null ? '' : tr >= 1 ? 'text-emerald-300' : 'text-red-300')}
          ${stat('Schwer verwundet zugefügt', 'Gegnerische Truppen, die dieser Marsch schwer verwundet hat.', fmt(M.eSev), 'text-emerald-300')}
          ${stat('Schwer verwundet erlitten', 'Eigene Truppen, die mit diesem Marsch schwer verwundet wurden.', fmt(M.sSev), 'text-red-300')}
          ${stat('Tote erlitten', 'Eigene Truppen, die gestorben sind.', fmt(M.sDead), 'text-red-300')}
          ${stat('Gegner getötet', 'Gegnerische Truppen, die dieser Marsch getötet hat.', fmt(M.eDead), 'text-emerald-300')}
          ${stat('Verdienst', 'Verdienst (Acclaim) mit diesem Marsch.', fmt(M.acc || 0), 'text-sky-300')}
          ${stat('Ø Kampfdauer', 'Wie lange ein Kampf im Schnitt gedauert hat.', kbDur(secN.n ? sec / secN.n : 0))}
          ${stat('KP pro Toten', 'Kill Points pro eigenem Toten.', M.sDead > 0 ? dec(M.kp / M.sDead, 0) : '–')}
          ${stat('KP pro Sekunde', 'Kill Points pro Sekunde Kampfzeit.', ps(M.kp), 'text-gold-300')}
          ${stat('SV zugefügt pro Sekunde', 'Gegner schwer verwundet pro Sekunde Kampfzeit.', ps(M.eSev), 'text-emerald-300')}
          ${stat('SV erlitten pro Sekunde', 'Eigene schwer verwundet pro Sekunde Kampfzeit.', ps(M.sSev), 'text-red-300')}
          ${stat('Heilung pro Sekunde', 'Heilung pro Sekunde Kampfzeit.', ps(M.sHeal), 'text-sky-300')}
          ${stat('Power verloren', 'Deine verlorene Power – daneben die des Gegners.', short(M.sPow) + ' <span class="text-sm text-slate-500">/ ' + short(M.ePow) + '</span>')}
        </div></section>`;
    // 4) Tabellen
    const group = (keyFn) => { const m = new Map(); rows.forEach(r => { const k = keyFn(r); if (k == null) return; if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); return [...m.entries()].map(([k, rs]) => ({ k, ...kbAgg(rs), ...(() => { const q = kbSecsN(rs); return { sec: q.t, secN: q.n }; })(), last: rs.reduce((x, r) => Math.max(x, Date.parse(r.battle_start || 0) || 0), 0) })); };
    const red = 'text-red-300', grn = 'text-emerald-300', gold = 'text-gold-300', sky = 'text-sky-300';
    const tradeCol = { k: 'trade', l: 'Trade', v: kbTrade, f: (a) => { const t = kbTrade(a); return `<span class="${t == null ? '' : t >= 1 ? grn : red} font-semibold">${t == null ? '–' : t === Infinity ? '∞' : dec(t * 100, 0) + ' %'}</span>`; } };
    const kpdCol = { k: 'kpd', l: 'KP / Toter', v: (a) => a.sDead > 0 ? a.kp / a.sDead : (a.kp > 0 ? Infinity : null), f: (a) => kbRatioTxt(a.sDead > 0 ? a.kp / a.sDead : (a.kp > 0 ? Infinity : null)) };
    const lossCols = [
      { k: 'sDead', l: 'Tote', v: a => a.sDead, f: a => short(a.sDead), c: red }, { k: 'sSev', l: 'Schwer verw.', v: a => a.sSev, f: a => short(a.sSev), c: red },
      { k: 'acc', l: 'Verdienst', v: a => a.acc || 0, f: a => short(a.acc || 0), c: sky }, { k: 'sHeal', l: 'Heilung', v: a => a.sHeal, f: a => short(a.sHeal), c: sky },
      { k: 'eDead', l: 'Geg. Tote', v: a => a.eDead, f: a => short(a.eDead), c: grn }, { k: 'eSev', l: 'Geg. SV', v: a => a.eSev, f: a => short(a.eSev), c: grn }];
    const lim = kbShow; let T, hint = '';
    if (!pvp) tab = 'list';
    if (tab === 'march') {
      T = kbTable('march', [{ k: 'k', l: 'Marsch', v: a => a.k, left: true, f: a => `<button type="button" data-kbpick="${esc(a.k)}" class="text-left text-slate-200 hover:text-gold-300 underline decoration-dotted underline-offset-2">${esc(a.k)}</button>` },
        { k: 'battles', l: 'Kämpfe', v: a => a.battles, f: a => fmt(a.battles) },
        { k: 'last', l: 'Zuletzt', v: a => a.last, f: a => a.last ? new Date(a.last).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–' },
        { k: 'kp', l: 'Kill Points', v: a => a.kp, f: a => short(a.kp), c: gold }, { k: 'avg', l: 'Ø KP', v: a => a.battles ? a.kp / a.battles : 0, f: a => a.battles ? short(a.kp / a.battles) : '–' },
        tradeCol, kpdCol, { k: 'dur', l: 'Ø Dauer', v: a => a.secN ? a.sec / a.secN : 0, f: a => kbDur(a.secN ? a.sec / a.secN : 0) }, ...lossCols], group(marchOf), { k: 'kp', dir: 'desc' });
      hint = 'Ein Marsch = dein Kommandanten-Paar. Auf den Namen klicken → Marsch-Analyse oben.';
    } else if (tab === 'day') {
      T = kbTable('day', [{ k: 'k', l: 'Tag', v: a => a.k, left: true, f: a => new Date(a.k + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit' }) },
        { k: 'battles', l: 'Kämpfe', v: a => a.battles, f: a => fmt(a.battles) }, { k: 'kp', l: 'Kill Points', v: a => a.kp, f: a => short(a.kp), c: gold },
        tradeCol, kpdCol, ...lossCols], group(r => r.battle_start ? isoDay(new Date(r.battle_start)) : null), { k: 'k', dir: 'desc' }, lim);
    } else if (tab === 'enemy') {
      T = kbTable('enemy', [{ k: 'k', l: 'Gegner', v: a => a.k, left: true, c: 'text-slate-200', f: a => { const id = pvp ? kbFoeIdOf(a.k) : ''; return id ? `<button type="button" data-foe="${esc(id)}" title="Steckbrief öffnen" class="hover:text-gold-300 underline decoration-dotted underline-offset-2" translate="no">${esc(a.k)}</button>` : esc(a.k); } }, { k: 'rows', l: 'Kämpfe', v: a => a.rows, f: a => fmt(a.rows) },
        { k: 'last', l: 'Zuletzt', v: a => a.last, f: a => a.last ? new Date(a.last).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–' },
        { k: 'kp', l: 'Kill Points', v: a => a.kp, f: a => short(a.kp), c: gold }, tradeCol, ...lossCols], group(r => pvp ? kbEnemyOf(r) : `${kbCatLabel(kbCatOf(r.npc_btype, r.group_size))}${r.npc_level ? ' Lv ' + r.npc_level : ''}`), { k: 'rows', dir: 'desc' }, lim);
      hint = pvp ? '' : 'Gegner nach Art und Level.';
    } else {
      const one0 = rows.map(r => ({ ...r, ...kbAgg([r]), t: Date.parse(r.battle_start || 0) || 0, march: marchOf(r), sec: kbSecs([r]) }));
      let one = one0; if (pvp) {   // ein Kampfbericht = eine Zeile – die einzelnen Gegner klappen darunter auf
        const G = new Map(), open = new Set(st.listOpen || []); one0.forEach(o => { const k = o.player_id + '|' + o.battle_start + '|' + (o.battle_end || o.mail_id) + '|' + o.march; (G.get(k) || G.set(k, []).get(k)).push(o); });
        one = [...G.entries()].map(([k, L]) => { if (L.length === 1) return L[0]; const rs = L, f = L.slice().sort((a, b) => (b.kp || 0) - (a.kp || 0))[0];
          return { ...f, ...kbAgg(rs), t: f.t, march: f.march, sec: kbSecs(rs), sTroops: Math.max(...L.map(x => x.sTroops || 0)), _grp: k, _n: L.length, _open: open.has(k), _subs: L.slice().sort((a, b) => (b.kp || 0) - (a.kp || 0)), enemy_alliance: '', enemy_name: '' }; }); }
      T = kbTable('list', [{ k: 't', l: 'Datum', v: a => a.t, left: true, f: a => a.t ? new Date(a.t).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '–' },
        pvp ? null : { k: 'cat', l: 'Art', v: a => kbCatOf(a.npc_btype, a.group_size), left: true, f: a => { const c = kbCatOf(a.npc_btype, a.group_size); return `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold" style="background:${KB_CAT_COL[c]}33;color:${KB_CAT_COL[c]}">${kbCatLabel(c)}</span>`; } },
        pvp ? null : { k: 'lvl', l: 'Level', v: a => +a.npc_level || 0, f: a => a.npc_level ? fmt(a.npc_level) : '–' },
        { k: 'march', l: 'Marsch', v: a => a.march, left: true, c: 'text-slate-200' },
        !pvp ? null : { k: 'enemy', l: 'Gegner', v: a => a._n ? '~' + String(1e4 + a._n) : (a.enemy_alliance ? `[${a.enemy_alliance}] ` : '') + (a.enemy_name || ''), left: true, f: a => a._n ? `<button type="button" data-kblistopen="${esc(a._grp)}" class="inline-flex items-center gap-1 rounded-lg border border-ink-600 hover:border-gold-500/60 px-2 py-0.5 text-slate-200">👥 ${fmt(a._n)} <span>Gegner</span> ${a._open ? '▴' : '▾'}</button>` : `${a.enemy_alliance ? `[${esc(a.enemy_alliance)}] ` : ''}${esc(a.enemy_name || '–')}` },
        pvp ? { k: 'kp', l: 'Kill Points', v: a => a.kp, f: a => a.kp ? fmt(a.kp) : '–', c: gold } : null, { k: 'dur', l: 'Dauer', v: a => a.sec, f: a => kbDur(a.sec) }, { k: 'troops', l: 'Truppen', v: a => a.sTroops, f: a => short(a.sTroops) },
        pvp ? tradeCol : null, ...lossCols,
        pvp ? { k: 'det', l: '🔍', v: a => a.t, f: a => a._n ? '' : `<button type="button" data-kbdetail="${esc(a.mail_id)}|${esc(a.opponent_id)}" title="Details: Ausrüstung, Skills, Rüstung" class="px-2 py-0.5 rounded-lg border border-gold-500/40 text-gold-200 hover:bg-gold-500/10">Details</button>` } : null].filter(Boolean), one, { k: 't', dir: 'desc' }, lim);
      hint = pvp ? 'Ein Kampfbericht = eine Zeile. „👥 Gegner“ klappt die einzelnen Gegner auf · „Details“ → Ausrüstung, Skills und Rüstung.' : hint;
    }
    const tabs = !pvp ? '<h2 class="font-display text-lg text-gold-300 mb-2">📜 Alle Kämpfe</h2>' : `<div class="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 mb-3 max-w-2xl">${[['march', '🛡️ Märsche'], ['day', '📅 Pro Tag'], ['enemy', pvp ? '🎯 Gegner' : '🪓 Ziele'], ['list', '📜 Alle Kämpfe']].map(([k, l]) => segBtn('data-kbtab', k, l, tab === k, 'py-1.5')).join('')}</div>`;
    const more = lim && T.n > lim && tab !== 'march' ? `<button type="button" id="kbMore" class="mt-3 px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">Mehr anzeigen (${fmt(T.n - lim)} weitere)</button>` : '';
      return { analysis, tabs, T, hint, more };
    }
    const fieldBox = pvp ? (() => { try { const hc = hmCfg(st); return `<section class="panel rounded-2xl px-4 pb-4 pt-3 mt-4">${hmQuickHtml(st, hc).replace('grid grid-cols-3 gap-1.5', 'grid grid-cols-3 lg:grid-cols-6 gap-1.5')}</section>${kbGearHtml(st)}`; } catch (e) { return ''; } })() : '';
    let tbHtml = '', d1Html = null;
    if (pvp) {   // 📜 Kampfberichte in eigenen Bereichen: Rally/Garnison (Flagge) · Pass 7 · Stadt · Feld
      const RC = kbRepCatFn(st), CAT = [['all', '📜', 'Alle'], ['flag', '🚩', 'Rally & Garnison (Flagge)'], ['p7', '🏯', 'Pass 7'], ['city', '🏰', 'Stadt (Angriff / Rally)'], ['field', '⚔️', 'Feld']];
      const cnt = { all: rows.length }; rows.forEach(r => { const c = RC(r); cnt[c] = (cnt[c] || 0) + 1; }); try { Object.entries(hmPanelsGet(st).brN || {}).forEach(([c, n]) => { cnt[c] = (cnt[c] || 0) + n; }); } catch {}
      const rc = CAT.some(x => x[0] === st.repCat) ? st.repCat : 'all', X = kbTblBuild('list', rc === 'all' ? rows : rows.filter(r => RC(r) === rc));
      tbHtml = `<section id="kbTabBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300 mb-2">📜 <span>Kampfberichte</span></h2>
        <div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 mb-3">${CAT.map(([k, i, l]) => segBtn('data-kbrepcat', k, `${i} <span>${l}</span> <span class="opacity-60 tabular-nums">${fmt(cnt[k] || 0)}</span>`, rc === k, 'px-2.5 py-1.5')).join('')}</div>
        <div class="text-[11px] text-slate-500 mb-2"><span>Zum Sortieren auf eine Spalte klicken.</span> <span>${X.hint}</span> <span>Stadt = Kampf direkt an einer Stadt · Pass 7 nach der Karte · Flagge = Rally, Garnison oder Gruppenkampf.</span></div>${X.T.html}${X.more}${rc !== 'all' && rc !== 'field' ? (() => { try { return (hmPanelsGet(st).brCat || {})[rc] || ''; } catch { return ''; } })() : ''}</section>${rc === 'flag' ? kxSections() : ''}`;
    } else if (st.cat !== 'baulur') {   // PvE: nur zählen – einzelne Kämpfe gibt es eingeklappt für die letzten 24 Stunden, Baulurs gar nicht
      const d1 = Date.now() - 864e5, L1 = rows.filter(r => Date.parse(r.battle_start) >= d1 && kbCatOf(r.npc_btype, r.group_size) !== 'baulur');
      if (L1.length) d1Html = () => { const X = kbTblBuild(tab, L1); return `<section id="kbTabBox" class="panel rounded-2xl p-4"><h2 class="font-display text-lg text-gold-300">📜 <span>Kämpfe der letzten 24 Stunden</span> <span class="text-xs text-slate-500 tabular-nums">${fmt(L1.length)}</span></h2><div class="text-[11px] text-slate-500 mt-2 mb-2"><span>Danach bleiben nur die Tageszahlen oben.</span></div>${X.T.html}${X.more}</section>`; }; }
    const lootBody = () => {   // 🎁 Loot: oben die wichtigsten Zahlen, darunter ein Knopf je Bereich – gerechnet wird nur der offene
      const LO = (kxLoot || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.got_at) && kxLootCat(r) !== 'skip' && (!st.cat || kxLootCat(r) === st.cat)), B = [];
      [['barb', '🪓', 'Barbaren &amp; Ketten'], ['fort', '🏯', 'Forts'], ['baulur', '🐗', 'Baulurs'], ['kahar', '👹', 'Kahar']].forEach(([c, i, l]) => { if ((!st.cat || st.cat === c) && cc(c)) B.push([c, i, l, () => kbBarbHtml({ ...st, cat: c })]); });
      if (khHeal > 0) B.push(['heal', '💰', 'Heilkosten', () => kbHealHtml(st, rows, R0.n)]);
      B.push(['mat', '🧱', 'Materialien', () => pvMatHtml(st, LO, R0.n)], ['spd', '⏩', 'Beschleuniger', () => pvSpdHtml(st, LO, R0.n)], ['rew', '🎁', 'Belohnungen', () => kxSections('loot')]); if (d1Html) B.push(['d1', '📜', 'Letzte 24 Stunden', d1Html]);
      const on = B.find(x => x[0] === st.lootTab) || B[0], leer = '<section class="panel rounded-2xl p-6 text-center text-sm text-slate-500">' + (!kxLoot ? 'Lädt …' : on[0] === 'mat' ? 'Keine Materialien in dieser Auswahl.' : on[0] === 'spd' ? 'Keine Beschleuniger in dieser Auswahl.' : 'Keine Beute in diesem Zeitraum.') + '</section>'; let h = ''; try { h = on[3](); } catch (e) { console.warn('Loot', on[0], e); }
      return kbTabRow('data-loottab', on[0], B) + (h || leer); };
    if (pvp && !rows.length && !rallyPvp.length && kbRows.some(kbIsPvp)) {   // nichts zu zeigen → ein Hinweis statt lauter Nullen
      const k = kbKvkPlanShown()[0], dd = (x) => x.slice(8, 10) + '.' + x.slice(5, 7) + '.' + x.slice(2, 4), knopf = (a, i, l, gold) => `<button type="button" ${a} class="rounded-xl ${gold ? 'bg-gold-500 hover:bg-gold-400 text-ink-950' : 'border border-ink-600 hover:border-gold-500/60 text-slate-200'} px-4 py-2 text-sm font-semibold">${i} ${l}</button>`;
      const nurFilter = st.pvpMode || st.march || st.enemy ? kbRows.some(r => kbIsPvp(r) && kbMine(r.player_id) && kxInRange(r.battle_start)) : false;
      el.innerHTML = wip + subTabs + kbStk(st, timeRow('')) + head(filters + info) + `<div class="rounded-2xl border border-ink-700 bg-ink-950/60 p-6 text-center"><div class="text-3xl mb-2">🕊️</div><div class="text-base font-semibold text-slate-100">${nurFilter ? 'Mit diesem Filter gibt es keine Kämpfe.' : 'In diesem Zeitraum gibt es keine Kämpfe.'}</div>
        <div class="flex flex-wrap justify-center gap-2 mt-4">${nurFilter ? knopf('data-kbleer', '🌍', '<span>Filter zurücksetzen</span>', 1) : ''}${k && !(st.days === 'custom' && st.from === k.from && st.to === k.to) ? knopf(`data-kbplan="${esc(k.c)}"`, '🏁', `<span>${k.live ? 'Laufendes KvK anzeigen' : 'Letztes KvK anzeigen'}</span> <span class="font-normal opacity-80" translate="no">${dd(k.from)} – ${k.live ? kbTr('heute') : dd(k.to)}</span>`, !nurFilter) : ''}${st.days !== 0 ? knopf('data-kbdays="0"', '📅', '<span>Alles anzeigen</span>') : ''}</div></div></section>`;
      kbBind(el); el.querySelectorAll('[data-kbleer]').forEach(b => b.onclick = () => { st.pvpMode = ''; st.march = ''; st.enemy = ''; savePassive(); renderKampf(); }); return; }
    el.innerHTML = wip + subTabs + kbStk(st, timeRow('')) + head(filters + info + topBar + cardsBox) + `</section>${pvp ? kbFlexTbl(rows, st) : ''}${fieldBox}${extraBox}${pvp ? pvBestWorstHtml(st) : lootBody()}${pvp ? trend : ''}${tbHtml}`;
    makeFold($('kbTrendBox'), 'kbtrend'); ['kbFoeBox', 'kbNpcBox'].forEach(id => $(id) && makeFold($(id), id)); makeFold($('kbMarchBox'), 'kbmarch'); if (pvp && $('kxRallyBox')) makeFold($('kxRallyBox'), 'kxRallyBox');
    if (pvp) kbDrawCharts(rows, R0, cards, !!st.cum, pvp);
    kbBind(el); if (pvp) hmPanelBind(el, st); else pvBind(el, st);
  }
  function kbDrawCharts(rows, R0, cards, cum, pvp) {
    if (!window.Chart) return;
    if (pvp === false) return kbDrawPve(rows, R0, cum);
    const n = Math.min(R0.n, 400), from = new Date(R0.from.getTime() + (R0.n - n) * 86400000);
    const keys = [], labels = [];
    for (let i = 0; i < n; i++) { const d = new Date(from.getTime() + i * 86400000); keys.push(isoDay(d)); labels.push(d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })); }
    const byDay = new Map(keys.map(k => [k, []])); rows.forEach(r => { if (!r.battle_start) return; const k = isoDay(new Date(r.battle_start)); byDay.get(k)?.push(r); });
    const ag = keys.map(k => kbAgg(byDay.get(k)));
    const series = (m) => { let s = 0; return ag.map((a, i) => { const v = m.v(a, i); return cum ? (s += v) : v; }); };
    const mk = (id, ms) => { const c = $(id); if (!c || !ms.length) return;
      kbCharts.push(new Chart(c, { type: cum ? 'line' : 'bar',
        data: { labels, datasets: ms.map(m => ({ label: m.l, data: series(m), backgroundColor: m.c + (cum ? '22' : 'cc'), borderColor: m.c, borderWidth: cum ? 2 : 0, borderRadius: 3, pointRadius: 0, pointHoverRadius: 4, tension: .25, fill: false, maxBarThickness: 18 })) },
        options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
          plugins: { legend: { display: ms.length > 1, labels: { boxWidth: 10, color: '#94a3b8', font: { size: 10 } } }, tooltip: { callbacks: { label: (x) => `${x.dataset.label}: ${fmt(x.raw)}` } } },
          scales: { y: { beginAtZero: true, suggestedMax: 1, ticks: { precision: 0, callback: (v) => short(v), color: '#8796ab' }, grid: { color: 'rgba(148,163,184,.08)' } }, x: { ticks: { maxTicksLimit: 10, color: '#8796ab' }, grid: { display: false } } } } })); };
    // 📈 Kampfverlauf: je gewähltem Wert ein Diagramm – eigene und Gegner
    const ekD = keys.map(k => (byDay.get(k) || []).reduce((a, r) => a + kbN(r.enemy_kill_points), 0));
    kbTrendSel(kbSt()).forEach(k => { const M = KB_TREND.find(x => x[0] === k); if (!M) return; const [, , l, own, en] = M;
      mk('kbChartM_' + k, [{ l: window.I18N?.lang?.() === 'en' ? 'You' : 'Du', c: M[5], v: own }].concat(en ? [{ l: window.I18N?.lang?.() === 'en' ? 'Enemy' : 'Gegner', c: '#94a3b8', v: k === 'kp' ? (a, i) => ekD[i] : en }] : [])); });
  }
  // PvE-Verlauf: besiegte Ziele pro Tag, gestapelt nach Art
  var KB_CAT_COL = { barb: '#34d399', fort: '#facc15', baulur: '#f97316', raid: '#f87171', kahar: '#c084fc', ckaruak: '#38bdf8', maraud: '#a78bfa', skip: '#64748b' };
  function kbDrawPve(rows, R0, cum) {
    const c = $('kbChartPve'); if (!c) return;
    const n = Math.min(R0.n, 400), from = new Date(R0.from.getTime() + (R0.n - n) * 86400000), keys = [], labels = [];
    for (let i = 0; i < n; i++) { const d = new Date(from.getTime() + i * 86400000); keys.push(isoDay(d)); labels.push(d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })); }
    const idx = new Map(keys.map((k, i) => [k, i]));
    const has = new Set(rows.map(r => kbCatOf(r.npc_btype, r.group_size))), cats = KB_CATS.filter(([k]) => k === 'barb' || has.has(k));
    const data = Object.fromEntries(cats.map(([k]) => [k, keys.map(() => 0)]));
    const seen = new Set();
    rows.forEach(r => { if (!r.battle_start) return; const i = idx.get(isoDay(new Date(r.battle_start))); const k = kbCatOf(r.npc_btype, r.group_size); if (i == null || !data[k]) return;
      const key = k === 'fort' ? 'f|' + r.mail_id : r.mail_id + '|' + r.opponent_id; if (seen.has(key) || (k !== 'fort' && !kbDefeated(r))) return; seen.add(key); data[k][i]++; });
    if (cum) Object.values(data).forEach(a => { for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; });
    kbCharts.push(new Chart(c, { type: cum ? 'line' : 'bar',
      data: { labels, datasets: cats.map(([k, l]) => ({ label: l, data: data[k], backgroundColor: KB_CAT_COL[k] + (cum ? '22' : 'dd'), borderColor: KB_CAT_COL[k], borderWidth: cum ? 2 : 0, borderRadius: 3, pointRadius: 0, tension: .25, fill: false, maxBarThickness: 22 })) },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { boxWidth: 10, color: '#94a3b8', font: { size: 11 } } }, tooltip: { callbacks: { label: (x) => `${x.dataset.label}: ${fmt(x.raw)}` } } },
        scales: { x: { stacked: !cum, ticks: { maxTicksLimit: 10, color: '#8796ab' }, grid: { display: false } }, y: { stacked: !cum, beginAtZero: true, ticks: { precision: 0, color: '#8796ab' }, grid: { color: 'rgba(148,163,184,.08)' } } } } }));
  }
  // Heilkosten (Schätzung, ohne Boni) – nur schwer Verwundete kommen ins Lazarett
  var KB_HEAL = { inf: [160, 160, 0, 80], cav: [160, 0, 120, 80], arch: [0, 160, 120, 80] };   // je schwer verwundeter Truppe: [Nahrung, Holz, Stein, Gold]
  function kbHealCost(rows, type) {   // type: 'auto' (Standard) = Truppentyp je Kampf aus Formation, sonst aus dem Hauptkommandanten (z. B. Sun Tzu = Infanterie) · 'mix'/'inf'/'cav'/'arch' = fest
    type = type || 'auto'; const mix = [0, 1, 2, 3].map(j => (KB_HEAL.inf[j] + KB_HEAL.cav[j] + KB_HEAL.arch[j]) / 3), o = { food: 0, wood: 0, stone: 0, gold: 0, n: 0, unk: 0 }, T = { inf: 0, cav: 0, arch: 0 };
    (rows || []).forEach(r => { const sev = kbN(r.self_severe); if (!sev) return; let c;
      if (type === 'auto') { const t = kbTroop(r.self_formation, r.self_hero1); c = KB_HEAL[t]; if (c) T[t] += sev; else { c = mix; o.unk += sev; } } else c = type === 'mix' ? mix : KB_HEAL[type];
      o.food += sev * c[0]; o.wood += sev * c[1]; o.stone += sev * c[2]; o.gold += sev * c[3]; o.n += sev; });
    o.f = o.food; o.w = o.wood; o.s = o.stone; o.g = o.gold; o.tot = o.food + o.wood + o.stone + o.gold; o.T = T;
    o.tier = type !== 'auto' ? '' : o.n ? ['inf', 'cav', 'arch'].filter(k => T[k]).map(k => ({ inf: '🛡️', cav: '🐎', arch: '🏹' })[k] + ' ' + dec(T[k] / o.n * 100, 0) + ' %').join(' · ') + (o.unk ? ' · ❔ ' + dec(o.unk / o.n * 100, 0) + ' %' : '') : '';
    return o;
  }
  // ---------- Ressourcen: Sammel-Mails (rok_mails, mail_type = 'Rss') ----------
  var rsRows = null, rsLoading = false, rsErr = '';
  var RS_TYPES = { 1: ['🌽', 'Nahrung', '#4ade80'], 2: ['🪵', 'Holz', '#b45309'], 3: ['🪨', 'Stein', '#94a3b8'], 4: ['🪙', 'Gold', '#facc15'], 5: ['💠', 'Edelsteine', '#f472b6'] };   // Nahrung grün · Holz braun · Stein grau · Gold gelb · Edelsteine pink (wie bei der Beute)
  function rsType(t) { return RS_TYPES[t] || ['📦', 'Typ ' + t, '#64748b']; }
  async function loadRes(force) {
    if (rsLoading || (rsRows && !force)) return; rsLoading = true; rsErr = '';
    try { const db = RokAuth.db?.(); if (!db) throw new Error('offline');
      const all = [];
      for (let f = 0; f < 200000; f += 1000) {
        const { data, error } = await db.from('rok_mails').select('mail_id,player_id,account,sent_at,content,box').eq('mail_type', 'Rss').order('sent_at', { ascending: false }).range(f, f + 999);
        if (error) throw error; all.push(...(data || [])); if (!data || data.length < 1000) break;
      }
      const rsSeen = new Set();   // dieselbe Mail aus zwei Spiel-Ordnern (z. B. PC + MuMu) nur einmal zählen
      const neu = all.filter(r => !rsSeen.has(r.mail_id) && rsSeen.add(r.mail_id)).map(r => { let c = r.content; if (typeof c === 'string') { try { c = JSON.parse(c); } catch { c = {}; } } c = (c && (c.content || c)) || {};
        return { id: r.mail_id, pid: r.player_id, acc: r.account, t: r.sent_at, type: +c.ResType || 0, val: +c.ResValue || 0, talent: +c.talentAdd || 0, lvl: +c.Level || 0, crystal: +c.ResCollectCrystal || 0, app: r.box === 'App' }; });
      try { const agg = []; for (let f = 0; f < 200000; f += 1000) { const { data, error } = await db.from('rok_res_daily').select('player_id,account,day,res_type,total,cnt,talent,crystal').order('day', { ascending: false }).range(f, f + 999); if (error) break; agg.push(...(data || [])); if (!data || data.length < 1000) break; }
        agg.forEach(a => neu.push({ id: 'agg' + a.player_id + a.day + a.res_type, pid: a.player_id, acc: a.account, t: a.day + 'T12:00:00Z', type: +a.res_type || 0, val: +a.total || 0, talent: +a.talent || 0, lvl: 0, crystal: +a.crystal || 0, cnt: +a.cnt || 1, agg: true })); } catch {}
      rsRoh = neu; rsSieb();   // erst wenn Mails UND Tagessummen da sind – sonst stand kurz (oder bis zum nächsten Klick) zu wenig da
    } catch (e) { rsRows = rsRows || []; rsErr = e?.message || String(e); }
    rsLoading = false; if (R.view === 'battles' && ['res', 'ach', 'pveo', 'week', 'loot', 'hist'].includes(kbSt().page)) renderKampf();
  }
  // 🔒 Farmen sieht nur ihr Besitzer: wer kein Admin ist, bekommt auf allen Seiten nur die Sammel-Daten seiner eigenen, verbundenen und gesteuerten Accounts
  var rsRoh = null, rsSiebM = { src: null, sig: '' };
  function rsSieb() {
    if (!rsRoh) return; const mein = kbIsAdm ? null : new Set([kbProfileId(), ...(kbSt().linkIds || []), ...(kbAppIds || []), ...kbPilotLinks].filter(Boolean).map(String)), sig = mein ? [...mein].sort().join() : '*';
    if (rsSiebM.src === rsRoh && rsSiebM.sig === sig) return; rsSiebM = { src: rsRoh, sig }; rsRows = mein ? rsRoh.filter(r => mein.has(String(r.pid))) : rsRoh; }
  // Gruppen: jede Farm (Spieler-ID) frei einer Gruppe zuordnen, z. B. „Mirox“ oder „Loli“ – lokal gespeichert
  var RS_GROUPS = ['g1', 'g2', 'g3', 'g4', 'g5'];
  function rsGroupOf(pid) { const g = (kbSt().rsGroups || {})[String(pid)] || ''; return RS_GROUPS.includes(g) ? g : ''; }
  function rsGroupLabel(g) { return ((kbSt().rsGroupNames || {})[g] || '').trim() || 'Gruppe ' + (RS_GROUPS.indexOf(g) + 1); }
  function rsNameOf(pid, fallback) { return ((kbSt().rsNames || {})[String(pid)] || '').trim() || fallback || ('Farm ' + pid); }
  // Accounts anderer Spieler (aus deren App, z. B. Saif): zählen nicht in „Alle“ mit, sind aber einzeln wählbar. Eigene, benannte Farmen und alles mit Gruppe bleibt deins.
  var rsFrMemo = { src: null, sig: '', v: new Set() };
  function rsFremd() { const st = kbSt(), own = new Set([kbProfileId(), ...(st.linkIds || []), ...[...(kbAppIds || [])].filter(g => !kbPilotLinks.has(g))].map(String)), gr = Object.keys(st.rsGroups || {}).filter(k => rsGroupOf(k));
    const sig = [...own].join() + '|' + gr.join() + '|' + kbOthPil.size + '|' + kbPilotLinks.size + '|' + kbSeeIds.size; if (rsFrMemo.src === rsRows && rsFrMemo.sig === sig) return rsFrMemo.v;
    gr.forEach(k => own.add(k)); const v = new Set(), M = new Map();
    (rsRows || []).forEach(r => { const k = String(r.pid); if (own.has(k)) return; const o = M.get(k) || M.set(k, { app: 0, pc: 0, name: 0 }).get(k); if (r.app) o.app = 1; else if (!r.agg) o.pc = 1; if (r.acc && String(r.acc) !== k) o.name = 1; });
    M.forEach((o, k) => { const wer = kbPilotLinks.has(k) || kbSeeIds.has(k); if ((kbOthPil.has(k) && !kbPilotLinks.has(k)) || (o.app && (wer || !o.pc)) || (!o.name && !o.pc)) v.add(k); });   // aus einer App, von jemand anderem gesteuert oder nur als Nummer bekannt
    rsFrMemo = { src: rsRows, sig, v }; return v; }
  function rsPick(noGroup) { const st = kbSt(), a = String(st.rsAcc || ''), F = rsFremd(), g = st.rsGroup === '–' ? '' : st.rsGroup;   // gewählter Account gewinnt, sonst alle eigenen (+ Gruppe)
    return (r) => { const k = String(r.pid); return a ? k === a : !F.has(k) && (noGroup || !st.rsGroup || rsGroupOf(k) === g); }; }
  function rsGast() { const a = String(kbSt().rsAcc || ''); return !!a && (rsFremd().has(a) || kbAdmOnly(a)); }   // gerade ein Account von jemand anderem offen?
  function rsWahl(id, go) { const st = kbSt(), me = kbProfileId() || ''; id = String(id || ''); st.rsAcc = id; st.farmOpen = st.wAccOpen = false;   // ein Account = überall derselbe: Ressourcen und die anderen Seiten zeigen den gleichen Spieler
    const spieler = id && id !== me && (go || rsFremd().has(id) || kbMyIds().has(id)); st.rsCarry = spieler ? 1 : 0;
    if (spieler && (kbMyIds().has(id) || kbIsAdm)) { if (!kbMyIds().has(id)) { kbAdmIds.add(id); kbMyIdsC = null; } st.acc = id; st.accV2 = 1; } else if (me) st.acc = me; }
  function rsMit(alt) { const st = kbSt(), a = kbAccNow(), me = kbProfileId() || ''; if (st.page !== 'res' || alt === 'res') return;   // Wechsel auf Ressourcen: den Spieler mitnehmen, den man gerade anschaut
    if (a && a !== me) { st.rsAcc = a; st.rsCarry = 1; } else if (st.rsCarry) { st.rsAcc = ''; st.rsCarry = 0; } }
  function rsFiltered(noGroup) { const st = kbSt(), rz = rsGast() ? 0 : +st.rsResetSum || 0, ok = rsPick(noGroup); return (rsRows || []).filter(r => ok(r) && kxInRange(r.t) && (!rz || Date.parse(r.t || 0) >= rz)); }   // ↺ Gesammelt: zählt erst ab dem Zurücksetzen
  // ================= 📸 Scans aus der App (Edelsteine, AP, Speed-ups, Ressourcen, VIP, Blaupausen, Truhen) =================
  // Die App liest die Zahlen aus dem RoK-Fenster und schickt nur Zahlen (keine Bilder) in public.rok_scans.
  let scRows = null, scLoading = false, scErr = '', scFor = '';
  const SC_KEYS = [['gems', '💠', 'Edelsteine'], ['ap_total', '🧪', 'AP gesamt'], ['ap_bar', '⚡', 'AP-Leiste'], ['ap_items', '🧪', 'AP in Tränken'],
    ['spd_heal', '❤️', 'Beschleuniger Heilen', 'min'], ['spd_train', '⚔️', 'Beschleuniger Training', 'min'], ['spd_uni', '⏩', 'Beschleuniger Universal', 'min'], ['spd_build', '🔨', 'Beschleuniger Bauen', 'min'], ['spd_research', '🔬', 'Beschleuniger Forschung', 'min'],
    ['vip_lvl', '👑', 'VIP-Stufe'], ['vip_pts', '👑', 'VIP-Punkte'], ['vip_next', '👑', 'bis zur nächsten Stufe'], ['vip_items', '👑', 'VIP-Punkte in Items'], ['gem_items', '💠', 'Edelsteine in Items'],
    ['city_food', '🌾', 'Nahrung (Stadt)'], ['city_wood', '🪵', 'Holz (Stadt)'], ['city_stone', '🪨', 'Stein (Stadt)'], ['city_gold', '🪙', 'Gold (Stadt)'],
    ['item_food', '🌾', 'Nahrung (Items)'], ['item_wood', '🪵', 'Holz (Items)'], ['item_stone', '🪨', 'Stein (Items)'], ['item_gold', '🪙', 'Gold (Items)']];
  const scDays = (m) => pvZeit(+m);
  const scVal = (k, v) => { const u = (SC_KEYS.find(x => x[0] === k) || [])[3]; return u === 'min' ? scDays(v) : fmt(Math.round(+v || 0)); };
  async function scLoad(gid) {
    const db = RokAuth.db?.(); if (!db) { scErr = 'Bitte einloggen.'; scRows = []; return; }
    scLoading = true; scErr = ''; scFor = gid;
    try { let q = db.from('rok_scans').select('id,governor_id,data,created_at').order('created_at', { ascending: false }).limit(200);
      if (gid) q = q.eq('governor_id', gid);
      const { data, error } = await q; if (error) throw error; scRows = data || [];
    } catch (e) { scErr = /rok_scans|42P01|does not exist|schema cache/i.test(e?.message || '') ? 'Die Tabelle rok_scans fehlt noch – bitte das SQL aus v1.8.7 ausführen.' : (e?.message || String(e)); scRows = []; }
    scLoading = false; if (kbSt().page === 'scan') renderKampf();
  }
  // aktueller Stand = je Wert der neueste Scan, der ihn enthält
  function scState(rows) { const cur = {}, at = {}; let bp = null, chests = null, items = null, bpAt = '', chAt = '';
    (rows || []).forEach(r => { const v = (r.data && r.data.v) || {}; Object.entries(v).forEach(([k, x]) => { if (x != null && cur[k] == null) { cur[k] = x; at[k] = r.created_at; } });
      if (!bp && Array.isArray(r.data?.bp) && r.data.bp.length) { bp = r.data.bp; bpAt = r.created_at; }
      if (!chests && Array.isArray(r.data?.chests) && r.data.chests.length) { chests = r.data.chests; chAt = r.created_at; }
      if (!items && Array.isArray(r.data?.items) && r.data.items.length) items = r.data.items; });
    return { cur, at, bp: bp || [], chests: chests || [], items: items || [], bpAt, chAt }; }
  function scHtml(st) {
    const gid = String(st.acc || kbProfileId() || '');
    if ((scRows === null || scFor !== gid) && !scLoading) scLoad(gid);
    const when = (t) => t ? new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '–';
    if (scRows === null || scLoading) return '<section class="panel rounded-2xl p-6 text-center text-sm text-slate-400">Lade Scans …</section>';
    if (scErr) return `<section class="panel rounded-2xl p-5 text-sm text-red-300">⚠️ ${esc(scErr)}</section>`;
    const apBox = `<section class="panel rounded-2xl p-4"><div class="flex flex-wrap items-end gap-2"><label class="text-xs text-slate-400">🧪 Mein AP jetzt <span class="text-slate-500">(Leiste + Tränke, z. B. vom Handy)</span><br>
      <input data-scap type="number" min="0" max="99999999" inputmode="numeric" class="mt-1 w-40 rounded-lg border border-ink-600 bg-ink-950 px-2 py-1 text-sm text-slate-100" placeholder="z. B. 125000"></label>
      <button type="button" data-scapsave class="rounded-lg border border-gold-400 bg-gold-500/15 px-3 py-1.5 text-xs font-semibold text-gold-100">Speichern</button>
      <span class="text-[11px] text-slate-500">Die App nimmt den neuesten Wert (Scan oder hier), zieht danach verbrauchte AP ab und rechnet Fort-AP dazu.</span></div></section>`;
    if (!scRows.length) return apBox + `<section class="panel rounded-2xl p-6 text-sm text-slate-300"><h2 class="font-display text-lg text-gold-300">📸 Scans aus der App</h2><p class="mt-1 text-slate-400">Noch keine Scans für diesen Account. In der WizFanClub-App: Reiter <b>📸 Scannen</b> → Ansicht im Spiel öffnen → Scannen → <b>An Website senden</b>. Es werden nur Zahlen gespeichert, keine Bilder.</p></section>`;
    const S = scState(scRows);
    const V = S.cur, nn = (k) => V[k] != null, big = (l, v, sub, at, icon) => `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-3"><div class="flex items-center gap-2 text-xs text-slate-400"><span class="text-base leading-none">${icon}</span><span>${l}</span></div><div class="kbwert font-display text-xl tabular-nums text-gold-200 mt-1 whitespace-nowrap">${v}</div>${sub ? `<div class="text-[11px] text-slate-400 tabular-nums">${sub}</div>` : ''}<div class="text-[10px] text-slate-500">${when(at)}</div></div>`;
    const one = (k, icon, l, sub) => nn(k) ? big(l, scVal(k, V[k]), sub || '', S.at[k], icon) : '';
    // AP: eine Kachel. Leiste und Tränke stehen nur darunter, wenn beides gescannt wurde
    const apT = nn('ap_total') ? V.ap_total : nn('ap_bar') || nn('ap_items') ? (+V.ap_bar || 0) + (+V.ap_items || 0) : null, apSub = nn('ap_bar') && nn('ap_items') && +V.ap_bar > 0 ? `<span>Leiste</span> ${fmt(V.ap_bar)} · <span>Tränke</span> ${fmt(V.ap_items)}` : '';
    const res = [['food', '🌾', 'Nahrung'], ['wood', '🪵', 'Holz'], ['stone', '🪨', 'Stein'], ['gold', '🪙', 'Gold']].map(([k, i, l]) => { const c = V['city_' + k], t = V['item_' + k]; return c == null && t == null ? '' : big(l, short((+c || 0) + (+t || 0)), `${c != null ? `<span>Stadt</span> ${short(c)}` : ''}${c != null && t != null ? ' · ' : ''}${t != null ? `<span>Items</span> ${short(t)}` : ''}`, S.at['item_' + k] || S.at['city_' + k], i); }).join('');
    const spd = ['spd_uni', 'spd_heal', 'spd_train', 'spd_build', 'spd_research'], spSum = spd.reduce((a, k) => a + (+V[k] || 0), 0);
    const GR = [['gems', '💠', 'Edelsteine', one('gems', '💠', 'Edelsteine') + one('gem_items', '💠', 'Edelsteine in Items')],
      ['ap', '🧪', 'AP', apT == null ? '' : big('AP gesamt', fmt(apT), apSub, S.at.ap_total || S.at.ap_items || S.at.ap_bar, '🧪')],
      ['speedups', '⏩', 'Beschleuniger', spSum ? big('Zusammen', scDays(spSum), '', S.at[spd.find(nn)], '⏱️') + one('spd_uni', '⏩', 'Universal') + one('spd_heal', '❤️', 'Heilen') + one('spd_train', '⚔️', 'Training') + one('spd_build', '🔨', 'Bauen') + one('spd_research', '🔬', 'Forschung') : ''],
      ['vip', '👑', 'VIP', one('vip_lvl', '👑', 'VIP-Stufe') + one('vip_pts', '👑', 'VIP-Punkte') + one('vip_next', '👑', 'bis zur nächsten Stufe') + one('vip_items', '👑', 'VIP-Punkte in Items')],
      ['resources', '🌾', 'Ressourcen', res]].filter(g => g[3]);
    const grp = ([m, i, l, h]) => `<div class="rounded-2xl border border-ink-700 bg-ink-950/30 p-3"><div class="flex items-center gap-2 mb-2"><b class="text-sm text-slate-100">${i} <span>${l}</span></b><button type="button" data-scdash="${m}" class="ml-auto rounded-lg border border-ink-600 hover:border-gold-500/60 px-2.5 py-1 text-[11px] text-slate-300">📊 <span>Dashboard öffnen</span> →</button></div><div class="${m === 'speedups' ? 'grid grid-cols-2 sm:grid-cols-3 gap-2' : 'kbfuell'}" style="--c:2">${h}</div></div>`;
    const G1 = GR.filter(g => ['gems', 'ap', 'vip'].includes(g[0])), G2 = GR.filter(g => !['gems', 'ap', 'vip'].includes(g[0])), row = (L) => L.length ? `<div class="grid ${L.length > 2 ? 'lg:grid-cols-3' : L.length > 1 ? 'lg:grid-cols-2' : ''} gap-3">${L.map(grp).join('')}</div>` : '', groups = row(G1) + row(G2);
    const bpRows = S.bp.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'de')).map(b => `<tr class="border-t border-ink-800"><td class="py-1 pr-3">${esc(b.name || b.item || '?')}</td><td class="py-1 pr-3 text-slate-400">${b.t === 'fr' ? 'Fragmente' : 'Blaupause'}</td><td class="py-1 text-right tabular-nums text-gold-200">${fmt(b.n || 0)}</td></tr>`).join('');
    const chRows = S.chests.map(c => `<tr class="border-t border-ink-800"><td class="py-1 pr-3">${esc(c.name || '?')}</td><td class="py-1 pr-3 text-slate-400">${c.kind === 'fr' ? 'Fragmente' : 'ganze BP'}${c.slot ? ' · ' + esc(c.slot) : ''}</td><td class="py-1 text-right tabular-nums text-gold-200">${fmt(c.n || 0)}</td></tr>`).join('');
    const hist = scRows.slice(0, 40).map(r => { const v = r.data?.v || {}; const c = (k) => v[k] != null ? scVal(k, v[k]) : '<span class="text-slate-600">–</span>';
      return `<tr class="border-t border-ink-800"><td class="py-1 pr-3 whitespace-nowrap text-slate-400">${when(r.created_at)}</td><td class="py-1 pr-3 text-right tabular-nums">${c('gems')}</td><td class="py-1 pr-3 text-right tabular-nums">${c('ap_total')}</td><td class="py-1 pr-3 text-right tabular-nums">${c('spd_heal')}</td><td class="py-1 pr-3 text-right tabular-nums">${c('spd_uni')}</td><td class="py-1 pr-3 text-right tabular-nums">${c('vip_lvl')}</td><td class="py-1 text-right"><button type="button" data-scdel="${r.id}" title="Diesen Scan löschen" class="text-slate-500 hover:text-red-300">✕</button></td></tr>`; }).join('');
    if (kxNeed()) loadKampfExtra(); const mach = (f) => { try { return f() || ''; } catch (e) { console.warn('Scans', e); return ''; } }, vor = mach(() => kbStockHtml(gid, V)), SB = [['val', '📸', 'Werte'], ...(vor ? [['stock', '🎒', 'KvK-Vorrat']] : []), ['ap', '🧮', 'AP-Planer'], ['hist', '🕒', 'Verlauf']], so = SB.some(x => x[0] === st.scTab) ? st.scTab : 'val', knopf = kbTabRow('data-sctab', so, SB);
    if (so === 'stock') return knopf + vor; if (so === 'ap') return knopf + apBox + (kxLoot ? mach(() => kbApPlanHtml(st, gid, apT)) : '');
    if (so === 'hist') return knopf + `<section class="panel rounded-2xl p-4"><h2 class="font-display text-lg text-gold-300">🕒 <span>Verlauf</span> <span class="text-xs text-slate-500 font-sans tabular-nums">${fmt(scRows.length)} <span>Scans</span></span></h2><div class="overflow-x-auto mt-2"><table class="w-full text-sm"><tr class="text-[11px] text-slate-500"><th class="text-left font-normal">Zeit</th><th class="text-right font-normal">💠</th><th class="text-right font-normal">🧪 AP</th><th class="text-right font-normal">❤️ Heilen</th><th class="text-right font-normal">⏩ Universal</th><th class="text-right font-normal">👑 VIP</th><th></th></tr>${hist}</table></div></section>`;
    return knopf + `<section class="panel rounded-2xl p-5"><div class="flex flex-wrap items-baseline justify-between gap-2"><h2 class="font-display text-lg text-gold-300">📸 Scans aus der App</h2><button type="button" data-screload class="px-3 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">↻ Neu laden</button></div>
      <p class="text-xs text-slate-400 mb-3">Aktueller Stand – je Wert der neueste Scan. Gespeichert sind nur Zahlen mit Uhrzeit, keine Bilder.</p>
      <div class="space-y-3">${groups || '<div class="text-sm text-slate-400">–</div>'}</div></section>
      ${bpRows ? `<section class="panel rounded-2xl p-5"><h3 class="font-display text-base text-gold-300">📜 Blaupausen <span class="text-xs text-slate-500">${when(S.bpAt)}</span></h3><p class="text-[11px] text-slate-400 mb-2">Werden in ⚒️ Craft → Gear beim Item als Bestand übernommen.</p><table class="w-full text-sm">${bpRows}</table></section>` : ''}
      ${chRows ? `<section class="panel rounded-2xl p-5"><h3 class="font-display text-base text-gold-300">🎁 Blaupausen-Truhen <span class="text-xs text-slate-500">${when(S.chAt)}</span></h3><table class="w-full text-sm">${chRows}</table></section>` : ''}`;
  }
  function scBind(el, st) {
    el.querySelectorAll('[data-scdash]').forEach(b => b.onclick = () => R.openDash?.(b.dataset.scdash));
    el.querySelector('[data-screload]')?.addEventListener('click', () => { scRows = null; renderKampf(); });
    el.querySelector('[data-scapsave]')?.addEventListener('click', async () => {      // v1.8.8: AP von Hand (neuester Wert gilt)
      const n = Math.round(+(el.querySelector('[data-scap]')?.value || '').replace(/[^0-9]/g, ''));
      if (!(n >= 0) || String(el.querySelector('[data-scap]')?.value || '').trim() === '') { UI.alert(UI.t('Bitte eine Zahl eintragen.', 'Please enter a number.'), { title: UI.t('Zahl fehlt', 'Number missing') }); return; }
      const db = RokAuth.db?.(); if (!db) { UI.alert(UI.t('Bitte einloggen.', 'Please log in.'), { title: UI.t('Nicht angemeldet', 'Not logged in') }); return; }
      const { data: ud } = await db.auth.getUser(); const uid = ud?.user?.id; if (!uid) { UI.alert(UI.t('Bitte einloggen.', 'Please log in.'), { title: UI.t('Nicht angemeldet', 'Not logged in') }); return; }
      const gid = String(st.acc || kbProfileId() || '') || null;
      const { error } = await db.from('rok_scans').insert({ user_id: uid, governor_id: gid ? +gid : null, data: { v: { ap_total: n }, src: 'web' } });
      if (error) { UI.alert(/policy|permission|42501/i.test(error.message) ? 'Speichern nicht erlaubt – bitte das SQL aus v1.8.8 ausführen.' : error.message, { title: UI.t('Nicht gespeichert', 'Not saved') }); return; }
      scRows = null; renderKampf(); });
    el.querySelectorAll('[data-scdel]').forEach(b => b.onclick = async () => { if (!await UI.confirm(UI.t('Die Werte dieses Scans sind danach weg.', 'The values of this scan are gone afterwards.'), { title: UI.t('Diesen Scan löschen?', 'Delete this scan?'), ok: UI.t('Löschen', 'Delete'), cancel: UI.t('Behalten', 'Keep'), danger: true })) return; const db = RokAuth.db?.(); if (!db) return;
      const { error } = await db.from('rok_scans').delete().eq('id', +b.dataset.scdel); if (error) { UI.alert(error.message, { title: UI.t('Nicht gelöscht', 'Not deleted') }); return; } scRows = null; renderKampf(); });
  }
  function rsHtml(timeBar) {
    if (!rsRows) return '<section class="panel rounded-2xl p-6 text-center text-sm text-slate-400">Lade Sammel-Mails …</section>';
    const st = kbSt(), rows = rsFiltered(), by = {};
    rows.forEach(r => { const o = by[r.type] || (by[r.type] = { val: 0, n: 0, talent: 0 }); o.val += r.val; o.n += r.cnt || 1; o.talent += r.talent; });
    const types = Object.keys(by).map(Number).sort((a, b) => a - b), tot = rows.reduce((a, r) => a + r.val, 0), cry = rows.reduce((a, r) => a + r.crystal, 0);
    const tile = (icon, l, v, sub, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-4"><div class="flex items-center gap-2 text-xs text-slate-400"><span class="text-lg leading-none">${icon}</span><span>${l}</span></div><div class="font-display text-2xl tabular-nums" style="color:${c}">${short(v)}</div><div class="text-[11px] text-slate-500">${sub}</div></div>`;
    const shown = types.length ? types : [1, 2, 3, 4];
    const rBtn = (attr, on, l, t) => `<button type="button" ${attr} title="${t}" class="rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${on ? 'border-gold-400 bg-gold-500/15 text-gold-100' : 'border-ink-600 text-slate-300 hover:border-gold-500/60'}">${l}</button>`;
    const resetBar = `<div class="flex flex-wrap items-center gap-2 mb-2">${rBtn('data-rsreset="sum"', st.rsResetSum, st.rsResetSum ? '↺ <span>Gesammelt seit</span> ' + new Date(+st.rsResetSum).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' ✕' : '↺ <span>Gesammelt zurücksetzen</span>', 'Zählt das Gesammelte ab jetzt neu – der Durchschnitt pro 3/7 Tage bleibt')}${rBtn('data-rsreset="avg"', st.rsResetAvg, st.rsResetAvg ? '↺ <span>Ø seit</span> ' + new Date(+st.rsResetAvg).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' ✕' : '↺ <span>Ø zurücksetzen</span>', 'Durchschnitt pro Tag ab jetzt neu rechnen')}</div>`;
    const gast = rsGast(), leer = st.rsAcc && !rsRows.some(r => String(r.pid) === String(st.rsAcc));
    const tiles = (gast ? '' : resetBar) + (leer ? '<div class="mb-2 text-xs text-amber-300">Von diesem Account gibt es noch nichts Gesammeltes. Die App lädt es ab Version 1.9.3 automatisch hoch.</div>' : '') + `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        ${tile('📦', 'Gesamt', tot, `${fmt(rows.reduce((a, r) => a + (r.cnt || 1), 0))}× <span>gesammelt</span>`, '#ffffff')}
        ${shown.map(t => { const [i, l, c] = rsType(t), o = by[t] || { val: 0, n: 0, talent: 0 }; return tile(i, l, o.val, `${fmt(o.n)}× · <span>Talent</span> +${short(o.talent)}`, c); }).join('')}
        ${cry ? tile('🔷', 'Kristalle', cry, '<span>aus Kristallminen</span>', '#38bdf8') : ''}</div>`;
    const err = rsErr ? `<div class="mb-2 text-[11px] text-red-400">Laden hat nicht geklappt: ${esc(rsErr)}</div>` : '';
    // Gruppen: oben benennen (bis zu 5) und auswählen
    const used = new Set((rsRows || []).map(r => rsGroupOf(r.pid)));
    const gBtn = (k, l) => `<button type="button" data-rsgfilter="${esc(k)}" aria-pressed="${!st.rsAcc && (st.rsGroup || '') === k}" class="seg-btn rounded-lg px-3 py-1.5 text-xs font-semibold transition" translate="no">${l}</button>`;
    const gInp = 'bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs w-28 text-slate-100 focus:outline-none focus:border-gold-500';
    const editG = !!st.rsEditGroups;
    kbStkCss(); const groupSel = `<div class="kbsent"></div><section class="${editG || st.planEdit || st.newKvkOpen ? '' : 'kbsecs '}sticky top-0 z-30 panel rounded-2xl p-3 !bg-ink-900/95 backdrop-blur shadow-xl">
        <div class="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 mb-2"><span class="px-2 text-sm">👥</span>${gBtn('', '<span>Alle</span>')}${RS_GROUPS.filter(g => used.has(g)).map(g => gBtn(g, esc(rsGroupLabel(g)))).join('')}${used.has('') ? gBtn('–', '<span>Ohne Gruppe</span>') : ''}
          <button type="button" data-rsgedit aria-pressed="${editG}" class="seg-btn ml-auto rounded-lg px-3 py-1.5 text-xs font-semibold transition">✏️ <span>${editG ? 'Fertig' : 'Bearbeiten'}</span></button>${kbPers(st)}</div>
        ${editG ? `<div class="flex flex-wrap items-center gap-2 mb-2 px-1"><span class="text-[11px] text-slate-400">Gruppennamen:</span>${RS_GROUPS.map((g, i) => `<label class="flex items-center gap-1 text-[11px] text-slate-500">${i + 1}<input data-rsgname="${g}" value="${esc((st.rsGroupNames || {})[g] || '')}" placeholder="Gruppe ${i + 1}" maxlength="20" class="${gInp}" translate="no"></label>`).join('')}<span class="text-[11px] text-slate-500">· Farmen zuordnen: in „Pro Account“</span></div>` : ''}
        ${timeBar || ''}</section>`;
    const groups = RS_GROUPS.filter(g => used.has(g));
    // Verlauf & Hochrechnung
    // Hochrechnung unabhängig vom Zeitraum oben: Ø aus den letzten N Tagen × Ziel-Tage (oder bis zum nächsten KvK)
    const avgD0 = +st.rsAvg || 7, since = Math.max(Date.now() - avgD0 * 86400000, gast ? 0 : +st.rsResetAvg || 0), avgD = Math.max(0.5, (Date.now() - since) / 86400000);   // ↺ Ø: Durchschnitt erst ab dem Zurücksetzen (eigener Knopf)
    const kvkDays = st.rsKvk ? Math.max(0, Math.ceil((new Date(st.rsKvk + 'T00:00:00').getTime() - Date.now()) / 86400000)) : null;
    const hzKey = st.rsHz || 30, hz = hzKey === 'kvk' ? (kvkDays ?? 0) : +hzKey;
    const pickOk = rsPick(), base = (rsRows || []).filter(r => pickOk(r) && Date.parse(r.t || 0) >= since);
    const bBy = {}; base.forEach(r => { bBy[r.type] = (bBy[r.type] || 0) + r.val; }); const bTot = base.reduce((a, r) => a + r.val, 0);
    const pTypes = [...new Set([...shown, ...Object.keys(bBy).map(Number)])].sort((a, b) => a - b);
    const card = (i, l, big, sub, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-3"><div class="text-xs text-slate-400">${i} <span>${l}</span></div><div class="font-display text-xl tabular-nums" style="color:${c}">${big}</div><div class="text-[11px] text-slate-500">${sub}</div></div>`;
    const proj = `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-3">${[['📦', 'Gesamt', bTot, '#ffffff'], ...pTypes.map(t => { const [i, l, c] = rsType(t); return [i, l, bBy[t] || 0, c]; })].map(([i, l, v, c]) =>
        card(i, l, short(v / avgD * hz), `Ø ${short(v / avgD)} <span>pro Tag</span>`, c)).join('')}</div>`;
    const seg = (attr, cur, vals, suf) => `<div class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${vals.map(n => `<button type="button" ${attr}="${n}" aria-pressed="${String(cur) === String(n)}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${n}${suf ? ' <span>' + suf + '</span>' : ''}</button>`).join('')}</div>`;
    const kvkSel = `<div class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700"><button type="button" data-rshz="kvk" aria-pressed="${hzKey === 'kvk'}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">🏁 <span>bis KvK</span></button><input type="date" data-rskvk value="${esc(st.rsKvk || '')}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-0.5 text-xs text-slate-100" title="Start des nächsten KvK"></div>`;
    // Sammelzüge: was bringt 1×–5× Rausschicken pro Tag (Ø pro Zug je Farm aus denselben Tagen)
    const trip = new Map(); base.forEach(r => { const k = String(r.pid); const o = trip.get(k) || { n: 0, v: 0 }; o.n += r.cnt || 1; o.v += r.val; trip.set(k, o); });
    const perTrip = [...trip.values()].reduce((a, o) => a + o.v / o.n, 0), farms = trip.size, nowTrips = farms ? base.reduce((a, r) => a + (r.cnt || 1), 0) / avgD / farms : 0;
    const tripBox = `<section id="rsTripBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300 mb-1">🚚 Wie oft rausschicken?</h2>
      <p class="text-xs text-slate-400 mb-3"><span>Ø pro Sammelzug aus den letzten</span> ${fmt(avgD)} <span>Tagen</span> · ${fmt(farms)} <span>Farmen</span> · <span>jetzt Ø</span> ${dec(nowTrips, 1)}× <span>pro Farm und Tag</span></p>
      ${farms ? `<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">${[1, 2, 3, 4, 5].map(n => card('🚚', `${n}× <span>pro Tag</span>`, short(perTrip * n), `<span>in</span> ${fmt(hz)} <span>Tagen</span>: <b class="text-gold-300">${short(perTrip * n * hz)}</b>`, Math.abs(n - nowTrips) < .5 ? '#facc15' : '#ffffff')).join('')}</div>
        <div class="mt-2 text-[11px] text-slate-500">Pro Tag für alle Farmen der Auswahl zusammen. Gelb = ungefähr dein jetziges Tempo.</div>` : '<div class="text-sm text-slate-500">Keine Sammel-Mails in diesen Tagen.</div>'}</section>`;
    const ct = st.rsChart === 'line' ? 'line' : 'bar';
    const trendBox = `<section id="rsTrendBox" class="panel rounded-2xl p-5"><div class="flex flex-wrap items-center justify-between gap-2 mb-2"><h2 class="font-display text-lg text-gold-300">📈 Verlauf</h2>
        <div class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${[['bar', '📊 Balken'], ['line', '📈 Linien']].map(([k, l]) => `<button type="button" data-rschart="${k}" aria-pressed="${ct === k}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${l}</button>`).join('')}</div></div>
        <div class="flex flex-wrap items-center gap-2 mb-2 text-[11px] text-slate-400"><span>Schritte</span><div class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${[['auto', 'Auto'], ['1', '1 Tag'], ['3', '3 Tage'], ['7', 'Woche'], ['30', 'Monat']].map(([k, l]) => `<button type="button" data-rsstep="${k}" aria-pressed="${(st.rsStep || 'auto') === k}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${l}</button>`).join('')}</div><span id="rsStepInfo"></span></div>
        <div class="h-72"><canvas id="rsChart"></canvas></div></section>`;
    const projBox = `<section id="rsProjBox" class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300 mb-2">🔮 Hochrechnung</h2>
        <div class="flex flex-wrap items-center gap-2 text-xs text-slate-400"><span>Durchschnitt aus den letzten</span>${seg('data-rsavg', avgD, [3, 7, 14, 30], 'Tagen')}<span>→ so viel hast du in</span>${seg('data-rshz', hzKey, [7, 30, 60, 90], 'Tagen')}${kvkSel}</div>
        <div class="mt-1 text-[11px] text-slate-500">${hzKey === 'kvk' ? (kvkDays == null ? '<span class="text-amber-300">Trag rechts das Datum vom nächsten KvK ein.</span>' : `<span>Noch</span> <b class="text-gold-300">${fmt(kvkDays)}</b> <span>Tage bis zum KvK.</span> `) : ''}<span>Unabhängig vom Zeitraum oben – Account und Gruppe gelten aber auch hier.</span></div>${proj}</section>`;
    // Pro Account: sortierbar, Bearbeiten-Modus, Summe oder Ø pro Tag
    const td = 'py-1 px-2 text-right tabular-nums', inp = 'bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs w-28 focus:outline-none focus:border-gold-500';
    const accRows = rsFiltered(true), per = new Map(), FR = rsFremd(), tabOk = (r) => gast ? String(r.pid) === String(st.rsAcc) : !FR.has(String(r.pid));   // Tabelle: deine Accounts – oder nur der eine, den du gerade anschaust
    (rsRows || []).filter(r => tabOk(r) && kxInRange(r.t)).forEach(r => { const k = String(r.pid); const o = per.get(k) || { pid: k, acc: r.acc, n: 0, v: {}, tot: 0, last: 0 }; o.n += r.cnt || 1; o.v[r.type] = (o.v[r.type] || 0) + r.val; o.tot += r.val; o.last = Math.max(o.last, Date.parse(r.t || 0) || 0); per.set(k, o); });
    (rsRows || []).filter(tabOk).forEach(r => { const k = String(r.pid); if (!per.has(k)) per.set(k, { pid: k, acc: r.acc, n: 0, v: {}, tot: 0, last: 0 }); });   // auch ohne Mails im Zeitraum zuordnen können
    const cols = [1, 2, 3, 4, ...[...new Set(accRows.map(r => r.type))].filter(t => t > 4).sort()];
    const editA = !!st.rsEditAcc, mode = ['sum', 'avg', '7', '14', '30'].includes(st.rsAccMode) ? st.rsAccMode : 'sum', dDays = Math.max(1, kbRange(rows.map(r => ({ battle_start: r.t }))).n);
    const fac = mode === 'sum' ? 1 : mode === 'avg' ? 1 / dDays : +mode / dDays;
    const V = (v) => v * fac, nm = (o) => rsNameOf(o.pid, o.acc);
    const so = st.rsSort || { k: 'tot', dir: 'desc' };
    const sv = (o) => so.k === 'name' ? nm(o).toLowerCase() : so.k === 'id' ? +o.pid : so.k === 'n' ? o.n : so.k === 'last' ? o.last : so.k === 'tot' ? o.tot : (o.v[so.k] || 0);
    let accs = [...per.values()].filter(o => gast || !st.rsGroup || rsGroupOf(o.pid) === (st.rsGroup === '–' ? '' : st.rsGroup));
    const mainP = String(kbProfileId() || ''); accs.sort((a, b) => { if ((a.pid === mainP) !== (b.pid === mainP)) return a.pid === mainP ? -1 : 1;   // Main immer oben
      const g = (rsGroupOf(a.pid) || 'z').localeCompare(rsGroupOf(b.pid) || 'z'); if (g) return g; const x = sv(a), y = sv(b); const r = typeof x === 'string' ? x.localeCompare(y) : x - y; return so.dir === 'asc' ? r : -r; });
    const addSum = (list) => { const s = { n: 0, v: {}, tot: 0 }; list.forEach(o => { s.n += o.n; s.tot += o.tot; cols.forEach(t => s.v[t] = (s.v[t] || 0) + (o.v[t] || 0)); }); return s; };
    const cnt = (n) => mode === 'sum' ? fmt(n) : dec(n * fac, 1);
    const showGrp = editA, nCol = 4 + cols.length + (showGrp ? 1 : 0);
    const sumRow = (label, s, c, cls) => `<tr class="${cls} font-semibold"><td class="py-2 px-2 text-gold-300" ${showGrp ? 'colspan="2"' : ''}>${label}</td><td class="${td} text-slate-500">${fmt(c)} <span class="text-[10px]">Acc.</span></td><td class="${td}">${cnt(s.n)}</td>${cols.map(t => `<td class="${td}">${s.v[t] ? short(V(s.v[t])) : '–'}</td>`).join('')}<td class="${td} text-gold-300">${short(V(s.tot))}</td><td></td></tr>`;
    let body = accs.length ? sumRow('Σ <span>Alle zusammen</span>', addSum(accs), accs.length, 'bg-ink-900/90 border-b border-ink-700') : '';
    const splitGroups = !st.rsGroup && groups.length;   // bei einer gewählten Gruppe keine Gruppen-Überschriften
    accs.forEach((o, i) => {
      const g = rsGroupOf(o.pid), own = (st.rsNames || {})[o.pid], prev = accs[i - 1];
      if (splitGroups && (!prev || rsGroupOf(prev.pid) !== g)) { const gl = accs.filter(x => rsGroupOf(x.pid) === g); body += sumRow(g ? '👥 ' + esc(rsGroupLabel(g)) : '<span>Ohne Gruppe</span>', addSum(gl), gl.length, 'bg-ink-900/50 border-t border-ink-700'); }
      const nameCell = editA ? `<input data-rsname="${esc(o.pid)}" value="${esc(own || '')}" placeholder="${esc(o.acc || 'Farm ' + o.pid)}" maxlength="30" class="${inp} w-40 text-slate-100" translate="no">` : `<span class="${own ? 'text-slate-100' : 'text-slate-400'}" translate="no">${esc(nm(o))}</span>`;
      const grpCell = showGrp ? `<td class="py-1 px-2"><select data-rsgroup="${esc(o.pid)}" class="${inp}" translate="no"><option value="">–</option>${RS_GROUPS.map(x => `<option value="${x}" ${g === x ? 'selected' : ''}>${esc(rsGroupLabel(x))}</option>`).join('')}</select></td>` : '';
      body += `<tr class="border-b border-ink-800/60 hover:bg-ink-800/40 ${st.rsAcc === o.pid ? 'bg-gold-500/10' : ''}"><td class="py-1.5 px-2 whitespace-nowrap ${splitGroups ? 'pl-5' : ''}">${nameCell}</td>
        ${grpCell}<td class="${td} text-slate-500">${esc(o.pid)}</td><td class="${td}">${cnt(o.n)}</td>${cols.map(t => `<td class="${td}">${o.v[t] ? short(V(o.v[t])) : '–'}</td>`).join('')}<td class="${td} text-gold-300 font-semibold">${short(V(o.tot))}</td><td class="${td} text-slate-400">${o.last ? new Date(o.last).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '–'}</td></tr>`;
    });
    const th = (k, html, left) => `<th class="py-2 px-2 ${left ? 'text-left' : 'text-right'} font-medium whitespace-nowrap"><button type="button" data-rssort="${k}" class="hover:text-gold-300 ${so.k === k ? 'text-gold-300' : ''}">${html}${so.k === k ? (so.dir === 'asc' ? ' ▲' : ' ▼') : ''}</button></th>`;
    const modeTxt = { sum: '', avg: `<span>Durchschnitt pro Tag im gewählten Zeitraum</span> (${fmt(dDays)} <span>Tage</span>). `, 7: '<span>Hochgerechnet auf 7 Tage</span>. ', 14: '<span>Hochgerechnet auf 14 Tage</span>. ', 30: '<span>Hochgerechnet auf 30 Tage</span>. ' }[mode];
    const perBox = `<section id="rsAccBox" class="panel rounded-2xl p-5"><div class="flex flex-wrap items-center justify-between gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">👥 Pro Account</h2>
        <div class="flex flex-wrap items-center gap-2"><div class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${[['sum', 'Σ Summe'], ['avg', 'Ø pro Tag'], ['7', '7 Tage'], ['14', '14 Tage'], ['30', '30 Tage']].map(([k, l]) => `<button type="button" data-rsaccmode="${k}" aria-pressed="${mode === k}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${l}</button>`).join('')}</div>
        <button type="button" data-rsaccedit aria-pressed="${editA}" class="seg-btn rounded-lg px-3 py-1.5 text-xs font-semibold transition border border-ink-700">✏️ <span>${editA ? 'Fertig' : 'Bearbeiten'}</span></button></div></div>
      <p class="text-xs text-slate-400 mb-3">${modeTxt}<span>Zum Sortieren auf eine Spalte klicken. Namen und Gruppen änderst du über ✏️ Bearbeiten (Farmen ohne Namen im Postfach heißen „Farm + ID“). 🔍 zeigt nur diesen Account.</span></p>
      ${accs.length ? `<div class="overflow-x-auto rounded-lg border border-ink-700"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700">
        ${th('name', '<span>Account</span>', true)}${showGrp ? '<th class="py-2 px-2 text-left font-medium">Gruppe</th>' : ''}${th('id', 'ID')}${th('n', mode === 'sum' ? '<span>Sammelzüge</span>' : '<span>Züge</span>')}${cols.map(t => { const [i, l] = rsType(t); return th(String(t), `${i} <span>${l}</span>`); }).join('')}${th('tot', '<span>Gesamt</span>')}${th('last', '<span>Zuletzt</span>')}</tr></thead>
        <tbody>${body}</tbody></table></div>` : '<div class="text-sm text-slate-500">Noch keine Sammel-Mails.</div>'}</section>`;
    const lg = st.rsListGroup || '', lgG = lg || st.rsGroup || '';
    const now = Date.now(), DAY = 86400000;
    // Basis für Liste + Zähler: unabhängig vom Zeitraum oben, aber mit Account- und Gruppenwahl
    const lbase = (rsRows || []).filter(r => r.t && (st.rsAcc ? String(r.pid) === String(st.rsAcc) && (!lg || lg === 'all' || gast || rsGroupOf(r.pid) === (lg === '–' ? '' : lg)) : !FR.has(String(r.pid)) && (!lgG || lgG === 'all' || rsGroupOf(r.pid) === (lgG === '–' ? '' : lgG))));
    const lfarm = st.rsAcc ? '' : st.rsListFarm || '', lgem = st.rsListGem !== false, lfarms = [...new Map(lbase.filter(r => !r.agg).map(r => [String(r.pid), r])).values()].sort((a, b) => rsNameOf(a.pid, a.acc).localeCompare(rsNameOf(b.pid, b.acc)));
    const cntBox = (() => {
      const per = [7, 14].map(d => { const rr = lbase.filter(r => now - new Date(r.t) <= d * DAY), o = {}; rr.forEach(r => { const x = o[r.type] || (o[r.type] = { n: 0, v: 0 }); x.n++; x.v += r.val; }); return { d, rr, o }; });
      const ts = [...new Set(lbase.map(r => r.type))].sort((a, b) => a - b);
      const show = ts.length ? ts : [1, 2, 3, 4];
      return `<div class="overflow-x-auto rounded-lg border border-ink-700 mb-4"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700"><th class="py-2 px-2 text-left font-medium">Zeitraum</th>${show.map(t => { const [i, l] = rsType(t); return `<th class="py-2 px-2 text-right font-medium">${i} <span>${l}</span></th>`; }).join('')}<th class="py-2 px-2 text-right font-medium">Gesamt</th></tr></thead><tbody>
        ${per.map(p => `<tr class="border-b border-ink-800/60"><td class="py-2 px-2 font-semibold text-slate-200"><span>Letzte</span> ${p.d} <span>Tage</span></td>${show.map(t => { const x = p.o[t]; const [, , c] = rsType(t); return `<td class="${td}">${x ? `<b style="color:${c}">${fmt(x.n)}×</b><div class="text-[10px] text-slate-500">${short(x.v)}</div>` : '<span class="text-slate-600">–</span>'}</td>`; }).join('')}<td class="${td}"><b class="text-gold-300">${fmt(p.rr.length)}×</b><div class="text-[10px] text-slate-500">${short(p.rr.reduce((a, r) => a + r.val, 0))}</div></td></tr>`).join('')}</tbody></table></div>`;
    })();
    // Letzte 7 Tage, Mails je Account zu „Runden“ zusammengefasst (alles innerhalb von 2 Std. nach der ersten Mail)
    const week = lbase.filter(r => !r.agg && now - new Date(r.t) <= 7 * DAY && (!lfarm || String(r.pid) === lfarm) && (lgem || +r.type !== 5)).sort((a, b) => new Date(a.t) - new Date(b.t));
    const runs = [], open = new Map();
    week.forEach(r => { const t = +new Date(r.t), cur = open.get(r.pid); if (cur && t - cur.start <= 2 * 3600000) cur.rows.push(r); else { const n = { pid: r.pid, start: t, rows: [r] }; open.set(r.pid, n); runs.push(n); } });
    runs.forEach(x => { x.end = Math.max(...x.rows.map(r => +new Date(r.t))); x.rows.reverse(); });
    runs.sort((a, b) => b.end - a.end);
    const listSel = `<select data-rslistgroup class="${inp} w-40" translate="no"><option value="">wie oben</option><option value="all" ${lg === 'all' ? 'selected' : ''}>Alle Gruppen</option>${groups.map(g => `<option value="${g}" ${lg === g ? 'selected' : ''}>${esc(rsGroupLabel(g))}</option>`).join('')}${used.has('') ? `<option value="–" ${lg === '–' ? 'selected' : ''}>Ohne Gruppe</option>` : ''}</select>`;
    const fdt = (t) => new Date(t).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const runRows = runs.map((x, k) => {
      const n = x.rows.length, bg = k % 2 ? 'bg-slate-400/[.08]' : 'bg-sky-500/[.16]', badge = n >= 5 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : n >= 4 ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      return x.rows.map((r, j) => { const [i, l] = rsType(r.type); return `<tr class="${bg} ${j === n - 1 ? 'border-b-2 border-ink-950' : ''}">
        ${j === 0 ? `<td rowspan="${n}" class="py-1 px-2 align-top border-r border-ink-800/60 whitespace-nowrap"><span class="inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge}">${n} <span>${n === 1 ? 'Marsch' : 'Märsche'}</span></span><div class="text-[10px] text-slate-500 mt-1 tabular-nums">${short(x.rows.reduce((a, q) => a + q.val, 0))}</div></td>` : ''}
        <td class="py-1 px-2 whitespace-nowrap text-slate-300 tabular-nums">${fdt(r.t)}</td><td class="py-1 px-2" translate="no">${esc(rsNameOf(r.pid, r.acc))}</td><td class="py-1 px-2">${i} <span>${l}</span></td><td class="${td}">${r.lvl || '–'}</td><td class="${td} text-gold-300">${fmt(r.val)}</td><td class="${td} text-slate-400">${r.talent ? fmt(r.talent) : '–'}</td></tr>`; }).join('');
    }).join('');
    const mailBox = () => `<section class="panel rounded-2xl p-5"><div class="flex flex-wrap items-center justify-between gap-2 mb-2"><h2 class="font-display text-lg text-gold-300">📜 Letzte Sammel-Mails</h2><div class="flex flex-wrap items-center gap-2"><label class="flex items-center gap-2 text-[11px] text-slate-400"><span>Gruppe</span>${listSel}</label><label class="flex items-center gap-2 text-[11px] text-slate-400"><span>Farm</span><select data-rslistfarm class="${inp} w-40"><option value="">Alle Farmen</option>${lfarms.map(r => `<option translate="no" value="${esc(String(r.pid))}" ${lfarm === String(r.pid) ? 'selected' : ''}>${esc(rsNameOf(r.pid, r.acc))}</option>`).join('')}</select></label><button type="button" data-rslistgem aria-pressed="${lgem}" class="seg-btn rounded-lg px-2 py-1 text-[11px] font-semibold">💠 <span>Edelstein-Sammeln</span> ${lgem ? '✔' : '✕'}</button></div></div>
        <p class="text-xs text-slate-400 mb-3"><span>Wie oft gesammelt wurde (unabhängig vom Zeitraum oben). Darunter die letzten 7 Tage: Mails eines Accounts, die innerhalb von 2 Stunden zurückkamen, bilden eine Runde (abwechselnd blau / grau) – so siehst du, ob alle 5 Märsche draußen waren.</span></p>
        ${cntBox}
        ${runs.length ? `<div class="overflow-x-auto rounded-lg border border-ink-700 max-h-[70vh] overflow-y-auto"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400 sticky top-0 bg-ink-900 z-10"><tr class="border-b border-ink-700">
          <th class="py-2 px-2 text-left font-medium">Runde</th><th class="py-2 px-2 text-left font-medium">Datum</th><th class="py-2 px-2 text-left font-medium">Account</th><th class="py-2 px-2 text-left font-medium">Ressource</th><th class="py-2 px-2 text-right font-medium">Level</th><th class="py-2 px-2 text-right font-medium">Menge</th><th class="py-2 px-2 text-right font-medium">davon Talent</th></tr></thead>
          <tbody>${runRows}</tbody></table></div>` : '<div class="text-sm text-slate-500">Keine Sammel-Mails in den letzten 7 Tagen.</div>'}</section>`;
    // Ein Knopf je Bereich, offen ist immer nur der gewählte
    const RP = [['trend', '📈', 'Verlauf'], ['proj', '🔮', 'Hochrechnung'], ['trip', '🚚', 'Rausschicken'], ['acc', '👥', 'Pro Account'], ['mail', '📜', 'Letzte Sammel-Mails'], ['eff', '⏱️', 'Effizienz'], ['tax', '💸', 'Transport & Steuer']], ro = RP.some(x => x[0] === st.rsOpen) ? st.rsOpen : 'trend';
    const panel = kbTabRow('data-rsopen', ro, RP)
      + (ro === 'trend' ? trendBox : ro === 'proj' ? projBox : ro === 'trip' ? tripBox : ro === 'tax' ? pvRsPlusHtml(st, rows, 'calc') : ro === 'acc' ? perBox : ro === 'mail' ? mailBox() : ro === 'eff' ? `<section class="panel rounded-2xl p-5"><h2 class="font-display text-lg text-gold-300 mb-2">⏱️ <span>Sammel-Effizienz pro Stunde</span></h2>${pvRsPlusHtml(st, rows, 'eff')}</section>` : '');
    return groupSel + `<section class="panel rounded-2xl p-5">${err}${tiles}</section>${panel}`;
  }
  function rsDraw() {
    const c = $('rsChart'); if (!c || !window.Chart || !rsRows) return;
    const rows = rsFiltered(), R0 = kbRange(rows.map(r => ({ battle_start: r.t })));
    const n = Math.min(R0.n, 800), from = new Date(R0.from.getTime() + (R0.n - n) * 86400000), dayKeys = [];
    for (let i = 0; i < n; i++) dayKeys.push(isoDay(new Date(from.getTime() + i * 86400000)));
    const stepSet = kbSt().rsStep || 'auto', step = stepSet === 'auto' ? (n <= 14 ? 1 : n <= 60 ? 3 : n <= 180 ? 7 : 30) : +stepSet;
    // Abschnitte von hinten bilden, damit der neueste vollständig ist
    const nb = Math.ceil(n / step), bucketOf = (i) => nb - 1 - Math.floor((n - 1 - i) / step), bDays = Array(nb).fill(0), bFirst = Array(nb).fill(-1), labels = [];
    dayKeys.forEach((_, i) => { const b = bucketOf(i); bDays[b]++; if (bFirst[b] < 0) bFirst[b] = i; });
    const dl = (d) => d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    for (let b = 0; b < nb; b++) { const d0 = new Date(from.getTime() + bFirst[b] * 86400000), d1 = new Date(d0.getTime() + (bDays[b] - 1) * 86400000); labels.push(bDays[b] === 1 ? dl(d0) : `${dl(d0)}–${dl(d1)}`); }
    const idx = new Map(dayKeys.map((k, i) => [k, bucketOf(i)])), types = [...new Set(rows.filter(r => r.val > 0).map(r => r.type))].sort((a, b) => a - b), data = {};
    types.forEach(t => data[t] = labels.map(() => 0));
    rows.forEach(r => { if (!r.t || !data[r.type]) return; const i = idx.get(isoDay(new Date(r.t))); if (i != null) data[r.type][i] += r.val; });
    if (step > 1) types.forEach(t => data[t] = data[t].map((v, b) => v / bDays[b]));   // Ø pro Tag im Abschnitt → auch angeschnittene Abschnitte vergleichbar
    const keys = labels;
    const inf = $('rsStepInfo'); if (inf) inf.textContent = step > 1 ? `${step === 7 ? 'Woche' : step === 30 ? 'Monat' : step + ' Tage'} je Punkt · Werte = Ø pro Tag` : 'Werte pro Tag';
    const line = kbSt().rsChart === 'line';
    if (line && types.length > 1) data.tot = keys.map((_, i) => types.reduce((a, t) => a + data[t][i], 0));
    const sets = types.map(t => { const [, l, col] = rsType(t); return line ? { label: l, data: data[t], borderColor: col, backgroundColor: col + '22', borderWidth: 2, pointRadius: 2, tension: .3, fill: false } : { label: l, data: data[t], backgroundColor: col + 'dd', borderRadius: 3, maxBarThickness: 22 }; });
    if (data.tot) sets.unshift({ label: 'Gesamt', data: data.tot, borderColor: '#ffffff', backgroundColor: '#ffffff22', borderWidth: 2.5, pointRadius: 2, tension: .3, fill: false });
    kbCharts.push(new Chart(c, { type: line ? 'line' : 'bar', data: { labels, datasets: sets },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { labels: { boxWidth: 10, color: '#94a3b8', font: { size: 11 } } }, tooltip: { callbacks: { label: (x) => `${x.dataset.label}: ${fmt(x.raw)}` } } },
        scales: { x: { stacked: !line, ticks: { maxTicksLimit: 10, color: '#8796ab' }, grid: { display: false } }, y: { stacked: !line, beginAtZero: true, suggestedMax: 1, ticks: { callback: (v) => short(v), color: '#8796ab' }, grid: { color: 'rgba(148,163,184,.08)' } } } } }));
  }
  try { document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-kbbadges]'); if (b) { e.preventDefault(); e.stopPropagation(); kbBadgeModal(b.dataset.kbbadges); } }, true); } catch {}
  function kbBind(el) {
    kbNeuBind(el, kbSt());
    const st = kbSt(), re = () => { kbShow = 50; savePassive(); renderKampf(); };
    el.querySelectorAll('[data-kbgearcmp]').forEach(c => c.onclick = () => { const r = kbGearIdx[+c.dataset.kbgearcmp]; if (r) kbGearCompare(r); });
    el.querySelectorAll('[data-kbpvelist]').forEach(d => d.ontoggle = () => { if (!!st.pveList === d.open) return; st.pveList = d.open; savePassive(); });
    el.querySelectorAll('[data-kbgeardet]').forEach(d => d.ontoggle = () => { if (!!st.gearOpen === d.open) return; st.gearOpen = d.open; savePassive(); if (d.open) renderKampf(); });
    el.querySelectorAll('[data-kbgearq]').forEach(i => i.onchange = () => { st.gearQ = i.value.trim(); re(); });
    kbNewKvkBind(el);
    el.querySelectorAll('[data-kbgopilot]').forEach(b => b.onclick = () => { st.page = 'pilot'; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbgoprof]').forEach(b => b.onclick = () => { try { R.openProfile ? R.openProfile(RokAuth.userId()) : (R.view = 'profile', R.applyView?.()); } catch { R.view = 'profile'; R.applyView?.(); } window.scrollTo({ top: 0 }); });
    el.querySelectorAll('[data-kbapp]').forEach(b => b.onclick = (e) => { e.preventDefault(); kbAppModal(); });
    el.querySelectorAll('[data-kblive]').forEach(b => b.onclick = () => { st.acc = b.dataset.kblive; st.page = 'heat'; const h = hmCfg(st); h.mode = 'my'; re(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    el.querySelectorAll('[data-kbadm]').forEach(b => b.onclick = (e) => { e.stopPropagation(); st.admOpen = !st.admOpen; renderKampf(); });
    el.querySelectorAll('[data-kbadmq]').forEach(i => { i.oninput = () => { const q = i.value.toLowerCase(); i.nextElementSibling.querySelectorAll('[data-kbadmpick]').forEach(b => b.style.display = !q || b.textContent.toLowerCase().includes(q) ? '' : 'none'); };
      i.onkeydown = (e) => { const id = i.value.replace(/\D/g, ''); if (e.key === 'Enter' && id.length >= 5) { kbAdmIds.add(id); st.admOpen = false; st.acc = id; rsWahl(id, 1); re(); } };   // Admin: beliebige ID eintippen + Enter (auch nicht verknüpfte)
      setTimeout(() => i.focus(), 0); });
    el.querySelectorAll('[data-kbseeacc]').forEach(b => b.onclick = () => { const id = b.dataset.kbseeacc; kbAdmIds.add(id); st.acc = id; rsWahl(id, 1); st.accV2 = 1; savePassive(); re(); });
    el.querySelectorAll('[data-kbseetog]').forEach(b => b.onclick = () => { st.seeOpen = !st.seeOpen; re(); });
    el.querySelectorAll('[data-kbadmpick]').forEach(b => b.onclick = () => { const id = b.dataset.kbadmpick; kbAdmIds.add(id); st.admOpen = false; st.acc = id; rsWahl(id, 1); re(); });
    if (st.page !== 'heat') { const h = hmCfg(st);
      el.querySelectorAll('[data-hmfw]').forEach(b => b.onclick = (e) => { e.preventDefault(); h.fw = +b.dataset.hmfw; re(); });
      el.querySelectorAll('[data-hmfrel]').forEach(b => b.onclick = (e) => { e.preventDefault(); kbFieldLoad(kbField.key ? kbField.key.split(',') : [], true); });
      el.querySelectorAll('[data-hmfield]').forEach(d => d.ontoggle = () => { if (h.fieldOpen !== d.open) { h.fieldOpen = d.open; savePassive(); if (d.open) renderKampf(); } }); }
    $('kbReload')?.addEventListener('click', () => { loadBattles(true); loadKampfExtra(true); if (st.page === 'res') loadRes(true); renderKampf(); });
    el.querySelector('[data-kbacc]')?.addEventListener('change', (ev) => { st.acc = ev.target.value; re(); });
    el.querySelectorAll('[data-kbtype]').forEach(b => b.onclick = () => { st.type = b.dataset.kbtype; st.march = ''; st.enemy = ''; re(); });
    el.querySelectorAll('[data-rsgroup]').forEach(i => i.addEventListener('change', () => { const g = (st.rsGroups = st.rsGroups || {}); if (i.value) g[i.dataset.rsgroup] = i.value; else delete g[i.dataset.rsgroup]; re(); }));
    el.querySelectorAll('[data-rsgname]').forEach(i => i.addEventListener('change', () => { const g = (st.rsGroupNames = st.rsGroupNames || {}); g[i.dataset.rsgname] = i.value.trim().slice(0, 20); re(); }));
    el.querySelectorAll('[data-rsname]').forEach(i => i.addEventListener('change', () => { const n = (st.rsNames = st.rsNames || {}), v = i.value.trim().slice(0, 30); if (v) n[i.dataset.rsname] = v; else delete n[i.dataset.rsname]; re(); }));
    el.querySelectorAll('[data-rsgfilter]').forEach(b => b.onclick = () => { st.rsGroup = b.dataset.rsgfilter; rsWahl(''); re(); });
    el.querySelectorAll('[data-rssort]').forEach(b => b.onclick = () => { const k = b.dataset.rssort, cur = st.rsSort || { k: 'tot', dir: 'desc' }; st.rsSort = { k, dir: cur.k === k ? (cur.dir === 'desc' ? 'asc' : 'desc') : (k === 'name' ? 'asc' : 'desc') }; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rsopen]').forEach(b => b.onclick = () => { st.rsOpen = b.dataset.rsopen; savePassive(); renderKampf(); });
    el.querySelector('[data-rsaccedit]')?.addEventListener('click', () => { st.rsEditAcc = !st.rsEditAcc; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rsaccmode]').forEach(b => b.onclick = () => { st.rsAccMode = b.dataset.rsaccmode; savePassive(); renderKampf(); });
    el.querySelector('[data-rskvk]')?.addEventListener('change', (ev) => { st.rsKvk = ev.target.value; st.rsHz = 'kvk'; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rsavg]').forEach(b => b.onclick = () => { st.rsAvg = +b.dataset.rsavg; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rsreset]').forEach(b => b.onclick = async () => { const k = b.dataset.rsreset === 'sum' ? 'rsResetSum' : 'rsResetAvg'; if (!st[k]) { const msg = k === 'rsResetSum' ? 'Gesammelt wirklich zurücksetzen?\n\nDie Summe beginnt dann ab jetzt wieder bei 0.' : 'Durchschnitt wirklich zurücksetzen?\n\nDer Ø wird dann erst ab jetzt neu berechnet.'; const ok = window.UI?.confirm ? await UI.confirm(msg) : window.confirm(msg); if (!ok) return; } st[k] = st[k] ? 0 : Date.now(); savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rsstep]').forEach(b => b.onclick = () => { st.rsStep = b.dataset.rsstep; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rschart]').forEach(b => b.onclick = () => { st.rsChart = b.dataset.rschart; savePassive(); renderKampf(); });
    el.querySelector('[data-rsgedit]')?.addEventListener('click', () => { st.rsEditGroups = !st.rsEditGroups; savePassive(); renderKampf(); });
    el.querySelector('[data-rslistgroup]')?.addEventListener('change', (ev) => { st.rsListGroup = ev.target.value; savePassive(); renderKampf(); });
    el.querySelector('[data-rslistfarm]')?.addEventListener('change', (ev) => { st.rsListFarm = ev.target.value; savePassive(); renderKampf(); });
    el.querySelector('[data-rslistgem]')?.addEventListener('click', () => { st.rsListGem = st.rsListGem === false; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-rshz]').forEach(b => b.onclick = () => { st.rsHz = b.dataset.rshz === 'kvk' ? 'kvk' : +b.dataset.rshz; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbaccpick]').forEach(b => b.onclick = () => { const v = b.dataset.kbaccpick; st.acc = st.acc === v ? '' : v; re(); });
    el.querySelector('[data-kblinkid]')?.addEventListener('change', (ev) => { const v = ev.target.value.replace(/\D/g, ''); if (v) { st.linkIds = [...new Set([...(st.linkIds || []), v])]; } re(); });
    el.querySelectorAll('[data-kbadmclose]').forEach(b => b.onclick = () => { const id = b.dataset.kbadmclose; kbAdmIds.delete(id); kbCache.delete(id); if (String(st.acc) === id) st.acc = kbProfileId() || ''; if (String(st.rsAcc) === id) { st.rsAcc = ''; st.rsCarry = 0; } re(); });
    el.querySelectorAll('[data-kbunlink]').forEach(b => b.onclick = () => { st.linkIds = (st.linkIds || []).filter(x => String(x) !== b.dataset.kbunlink); re(); });
    el.querySelectorAll('[data-kbpage]').forEach(b => b.onclick = () => { const alt = st.page; st.page = b.dataset.kbpage; rsMit(alt); re(); });
    el.querySelectorAll('[data-kbwacctog]').forEach(b => b.onclick = (e) => { e.stopPropagation(); st.wAccOpen = !st.wAccOpen; st.farmOpen = false; re(); });
    el.querySelectorAll('[data-kbtop]').forEach(b => b.onclick = () => { const t = b.dataset.kbtop; if (kbTopOf(st.page || 'battles') !== t) { st.page = KB_TOP[t][0]; re(); } });
    el.querySelectorAll('[data-kbfarmtog]').forEach(b => b.onclick = (e) => { e.stopPropagation(); st.farmOpen = !st.farmOpen; st.wAccOpen = false; re(); });
    el.querySelectorAll('[data-kbfarmq]').forEach(i => { i.oninput = () => { st.farmQ = i.value; const q = i.value.toLowerCase(); i.nextElementSibling.querySelectorAll('[data-kbaccbar]').forEach(b => b.style.display = !q || b.textContent.toLowerCase().includes(q) ? '' : 'none'); }; });
    const accGo = (v) => { st.farmOpen = false; if (st.page === 'res') { rsWahl(v); savePassive(); renderKampf(); return; } /* 🌾 Ressourcen: eigene Auswahl (Standard: alle Farmen), lädt keine Kämpfe */ if (!v) st.accAllOpen = !st.accAllOpen; st.acc = v; st.accV2 = 1; st.march = ''; st.enemy = ''; const h = st.heat; if (h) { h.fight = null; h.tl = null; h.pop = null; h.iso = null; h.march = ''; try { const mp = hmAk(hmCfg(st)).map; if (mp) h.map = mp; } catch {} } hmView = { s: 1, x: 0, y: 0 }; re(); };
    el.querySelectorAll('[data-kbaccbar]').forEach(b => b.onclick = () => accGo(b.dataset.kbaccbar));
    el.querySelectorAll('[data-kbaccsel]').forEach(s => s.onchange = () => { const id = s.value; if (id && st.page !== 'res' && !kbMyIds().has(id)) { kbAdmIds.add(id); kbMyIdsC = null; } accGo(id); });
    el.querySelectorAll('[data-loottab]').forEach(b => b.onclick = () => { st.lootTab = b.dataset.loottab; re(); });
    el.querySelectorAll('[data-sctab]').forEach(b => b.onclick = () => { st.scTab = b.dataset.sctab; re(); });
    el.querySelectorAll('[data-hmidname]').forEach(b => b.onclick = () => { const id = b.dataset.hmidname, n = (st.idNames || {})[id] || '';
      hmAsk('Name für ' + id, n, (v) => { st.idNames = { ...(st.idNames || {}) }; if (v) st.idNames[id] = v.slice(0, 24); else delete st.idNames[id]; re(); }, '', 'z. B. Farm 1'); });
    el.querySelectorAll('[data-kblootcat]').forEach(b => b.onclick = () => { st.lootCat = b.dataset.kblootcat; re(); });
    el.querySelectorAll('[data-kbheal]').forEach(b => b.onclick = () => { st.healType = b.dataset.kbheal; re(); });
    el.querySelectorAll('[data-kbplan]').forEach(b => b.onclick = () => { const k = kbKvkPlanShown().find(x => x.c === b.dataset.kbplan) || kbKvkOf(b.dataset.kbplan); if (!k) return; st.days = 'custom'; st.from = k.from; st.to = k.to; st.pvpMode = 'field'; st.perOpen = false; if (kbKvkPlanShown()[0]?.c === k.c) st.per = { ...(st.per || {}), auto: 1, av: '' }; re(); });
    el.querySelectorAll('[data-kbplanedit]').forEach(b => b.onclick = () => { st.planEdit = st.planEdit === b.dataset.kbplanedit ? '' : b.dataset.kbplanedit; st.newKvkOpen = false; re(); });
    el.querySelectorAll('[data-pex]').forEach(b => b.onclick = () => { st.planEdit = ''; re(); });
    el.querySelectorAll('[data-pescan]').forEach(inp => inp.onchange = async () => { const f = inp.files?.[0]; if (!f) return; const box = inp.closest('[data-kbplanpanel]') || el, c = st.planEdit, ev = await kbSchedScan(f, box, 'data-pe', box.querySelector('[data-pescanmsg]')); if (ev) st.peScanEv = { c, ev }; });
    el.querySelectorAll('[data-pesave]').forEach(b => b.onclick = () => { const c = st.planEdit, g = (k) => el.querySelector(`[data-pe="${k}"]`)?.value?.trim() || '', ok = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x), e = ((st.kvkEdit = st.kvkEdit || {})[c] = st.kvkEdit[c] || {}); e.fix = 1;
      e.n = g('n') || undefined; e.from = ok(g('from')) ? g('from') : undefined; e.to = ok(g('to')) ? g('to') : undefined;
      const ph = {}; KB_PH.forEach(([pk]) => { const v = g('ph_' + pk); if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) ph[pk] = v.slice(0, 16); }); e.ph = undefined;
      { const ev = (st.peScanEv && st.peScanEv.c === c) ? st.peScanEv.ev : kbKvkPhOf(c)?.ev; if (ev && ev.length) ph.ev = ev; st.peScanEv = null; }
      if (kbKvkCanEdit(c) && (Object.keys(ph).length || kbKvkPhOf(c))) kbKvkPhSave(c, ph).then(ok => { if (!ok && Object.keys(ph).length) { e.ph = ph; savePassive(); } renderKampf(); });   // klappt das Speichern für alle nicht (SQL fehlt), bleibt es wenigstens bei dir
      if (!e.n && !e.from && !e.to && !e.ph) delete st.kvkEdit[c]; kbPlanMemo.sig = '';
      try { const k0 = kbKvkOf(c); if (k0 && k0.live && !kbVisitId() && RokAuth.saveKvkStart) RokAuth.saveKvkStart(e.from || k0.from); } catch {}   // laufendes KvK: Start auch ins Profil (KvK-Countdown)
      const k2 = kbKvkOf(c); if (k2 && st.days === 'custom') { st.from = k2.from; st.to = k2.to; } st.planEdit = ''; re(); });
    el.querySelectorAll('[data-pedel]').forEach(b => b.onclick = async () => { const c = st.planEdit; if (!await UI.confirm(UI.t('Die Kämpfe bleiben gespeichert.', 'The battles stay saved.'), { title: UI.t(`${c} aus der Liste entfernen?`, `Remove ${c} from the list?`), ok: UI.t('Entfernen', 'Remove'), cancel: UI.t('Behalten', 'Keep'), danger: true })) return; (st.kvkHide = st.kvkHide || {})[c] = 1; if (st.kvkEdit) delete st.kvkEdit[c]; kbPlanMemo.sig = ''; st.planEdit = ''; re(); });
    el.querySelectorAll('[data-kbkvk]').forEach(b => b.onclick = () => { const k = (st.kvks || [])[+b.dataset.kbkvk]; if (!k) return; st.days = 'custom'; st.from = k.from; st.to = k.to; re(); });
    el.querySelectorAll('[data-kbkvkdel]').forEach(b => b.onclick = () => { (st.kvks || []).splice(+b.dataset.kbkvkdel, 1); re(); });
    el.querySelector('[data-kbkvksave]')?.addEventListener('click', () => { const n = (el.querySelector('[data-kbkvkname]')?.value || '').trim() || 'KvK';
      (st.kvks = st.kvks || []).push({ n, from: st.from, to: st.to }); st.kvks.sort((a, b) => a.from.localeCompare(b.from)); re(); });
    el.querySelectorAll('[data-kbcat]').forEach(b => b.onclick = () => { st.cat = b.dataset.kbcat; re(); });
    el.querySelectorAll('[data-kbpvpmode]').forEach(b => b.onclick = () => { st.pvpMode = b.dataset.kbpvpmode; st.enemy = ''; re(); });
    el.querySelectorAll('[data-kbenemy]').forEach(b => b.onclick = () => { const v = b.dataset.kbenemy; st.enemy = st.enemy === v ? '' : v; re(); });
    el.querySelectorAll('[data-kbenemygo]').forEach(b => b.onclick = () => { st.enemy = b.dataset.kbenemygo; st.page = 'battles'; st.type = 'pvp'; re(); });
    el.querySelectorAll('[data-kbnpc]').forEach(s => s.addEventListener('change', () => { const m = (st.npcMap = st.npcMap || {}); m[s.dataset.kbnpc] = s.value; re(); }));
    { const zr = (v) => { if (v === '') return; st.perOpen = v === 'custom'; st.days = v === 'custom' ? 'custom' : +v; re(); }; el.querySelectorAll('[data-kbdays]').forEach(b => b.onclick = () => zr(b.dataset.kbdays)); el.querySelectorAll('[data-kbdaysel]').forEach(s => s.onchange = () => zr(s.value)); }
    el.querySelectorAll('[data-kbdate]').forEach(i => i.addEventListener('change', () => { st[i.dataset.kbdate] = i.value; re(); }));
    el.querySelectorAll('[data-kbtab]').forEach(b => b.onclick = () => { st.tab = b.dataset.kbtab; re(); });
    el.querySelectorAll('[data-kblistopen]').forEach(b => b.onclick = () => { const k = b.dataset.kblistopen, o = new Set(st.listOpen || []); o.has(k) ? o.delete(k) : o.add(k); st.listOpen = [...o].slice(-30); renderKampf(); });
    el.querySelectorAll('[data-kbsort]').forEach(b => b.onclick = () => { const [t, k] = b.dataset.kbsort.split('|'), S = (st.sort = st.sort || {}), cur = S[t];
      S[t] = { k, dir: cur && cur.k === k ? (cur.dir === 'desc' ? 'asc' : 'desc') : (['k', 'march', 'enemy', 'pvp'].includes(k) ? 'asc' : 'desc') }; savePassive(); renderKampf(); });
    $('kbMore')?.addEventListener('click', () => { kbShow += 50; renderKampf(); });
    el.querySelectorAll('[data-kbcard]').forEach(b => b.onclick = () => { const c = (st.cards = st.cards || {}); c[b.dataset.kbcard] = !c[b.dataset.kbcard]; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbcum]').forEach(b => b.onclick = () => { st.cum = b.dataset.kbcum === '1'; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbflexmin]').forEach(b => b.onclick = () => { st.flexMin = +b.dataset.kbflexmin; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbtrendm]').forEach(b => b.onclick = () => { const v = new Set(kbTrendSel(st)), k = b.dataset.kbtrendm; v.has(k) ? v.delete(k) : v.add(k); st.trendM = KB_TREND.map(x => x[0]).filter(x => v.has(x)); savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbrepcat]').forEach(b => b.onclick = () => { st.repCat = b.dataset.kbrepcat; kbShow = 50; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-kbmarch]').forEach(sel => sel.addEventListener('change', (ev) => { st.march = ev.target.value; re(); }));
    el.querySelectorAll('[data-kbpick]').forEach(b => b.onclick = () => { st.march = b.dataset.kbpick; savePassive(); renderKampf(); setTimeout(() => $('kbMarchBox')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0); });
    el.querySelectorAll('[data-kbdetail]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); const [m, o] = b.dataset.kbdetail.split('|'); kdOpen(m, o); });
    el.querySelectorAll('[data-kbrow]').forEach(tr => tr.onclick = (ev) => { if (ev.target.closest('button,a,input,select')) return; tr.querySelector('[data-kbdetail]')?.click(); });
  }

  // ================= 📊 Analyse: Gegner, Allianzen, Matchups, Leistung, Farm =================
  function anaRows(st) {   // eigene PvP-Kämpfe (Weltkarte, ohne Ark of Osiris, ohne Rally/Garnison) im Zeitraum oben
    return (kbRows || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kbIsPvp(r) && !kbIsAoo(r) && !(+r.group_size > 1) && kxInRange(r.battle_start))
      .filter(r => !(+r.group_size > 1 && r.city_x != null && r.pos_x != null && Math.hypot(+r.pos_x - +r.city_x, +r.pos_y - +r.city_y) <= 30));
  }
  function anaSum(rows) { const o = { n: 0, kp: 0, ekp: 0, my: 0, en: 0, dead: 0, acc: 0 }; rows.forEach(r => { o.n++; o.kp += +r.kill_points || 0; o.acc += +r.acclaim || 0; o.ekp += +r.enemy_kill_points || 0; o.my += (+r.self_severe || 0) + (+r.self_dead || 0); o.en += (+r.enemy_severe || 0) + (+r.enemy_dead || 0); o.dead += +r.self_dead || 0; });
    o.kpt = o.ekp > 0 ? o.kp / o.ekp : (o.kp ? Infinity : null); o.trade = o.my > 0 ? o.en / o.my : (o.en ? Infinity : null); return o; }
  function kbKdNum(k) { k = +k; return k > 0 ? (k < 10000 ? k + 1000 : k) : null; }   // Bericht: COSId = Königreich − 1000 (79 → 1079, 2489 → 3489 …)
  function anaKd(k) { return k ? '#' + k : ''; }
  // 🏕️ Camps: von Hand je Königreich (Analyse) – sonst aus dem KvK-Rechner im Profil (Karte → Camps)
  // 4 Map-Camps: Fire oben links · Earth oben rechts · Wind unten rechts · Water unten links (+ Grau = unbekannt/sonstige)
  var ANA_CAMPS = [{ i: '🔥', n: 'Fire', c: '#f87171', rgb: '248,113,113' }, { i: '🌍', n: 'Earth', c: '#a16207', rgb: '161,98,7' }, { i: '🌪️', n: 'Wind', c: '#c084fc', rgb: '192,132,252' }, { i: '💧', n: 'Water', c: '#60a5fa', rgb: '96,165,250' }, { i: '⚪', n: 'Grau', c: '#9ca3af', rgb: '156,163,175' }];
  var ANA_CAMPS_DEF = ANA_CAMPS;
  function anaCampC(i) { return ANA_CAMPS[i - 1] || ANA_CAMPS_DEF[i - 1] || ANA_CAMPS_DEF[4]; }   // Camp-Farbe sicher holen (Karte mit weniger Camps)
  // 🏕️ Camps je Karte – legt ein Admin fest (Name, Farbe, welche Zonen), gilt für alle (Tabelle rok_map_camps)
  var KB_CCOL = [['🔴', '#f87171'], ['🟠', '#fb923c'], ['🟡', '#facc15'], ['🟢', '#4ade80'], ['🔵', '#60a5fa'], ['🟣', '#c084fc'], ['🟤', '#a16207'], ['⚫', '#475569'], ['⚪', '#e5e7eb']];
  var kbMapCamps = null, kbMapCampsErr = '';
  function kbMapCampsLoad(force) { if (kbMapCamps && !force) return; kbMapCamps = kbMapCamps || new Map(); (async () => { try { const r = await RokAuth.db().from('rok_map_camps').select('map,data'); if (r.error) throw r.error; kbMapCamps = new Map((r.data || []).map(x => [x.map, x.data])); kbMapCampsErr = ''; if (R.view === 'battles') renderKampf(); } catch (e) { kbMapCampsErr = e?.message || String(e); } })(); }
  function kbCampDefs(mk) { kbMapCampsLoad(); const d = kbMapCamps && kbMapCamps.get(mk); return d && Array.isArray(d.camps) && d.camps.length ? d : null; }
  async function kbCampDefsSave(mk, d) { (kbMapCamps = kbMapCamps || new Map()).set(mk, d); const r = await RokAuth.db().from('rok_map_camps').upsert({ map: mk, data: d, updated_by: RokAuth.userId?.(), updated_at: new Date().toISOString() }, { onConflict: 'map' }); if (r.error) { kbMapCampsErr = r.error.message; return false; } kbMapCampsErr = ''; return true; }
  function anaCampsFor(mk) { const d = kbCampDefs(mk); if (!d) return ANA_CAMPS_DEF.slice(0, 4);   // 4-Camp-Karten: kein Grau
    const rgb = (hx) => { const x = parseInt(String(hx).slice(1), 16); return [(x >> 16) & 255, (x >> 8) & 255, x & 255].join(','); };
    const byName = (n) => /wind/i.test(n) ? '#c084fc' : /earth|erde/i.test(n) ? '#a16207' : /fire|feuer/i.test(n) ? '#f87171' : /water|wasser/i.test(n) ? '#60a5fa' : null;   // feste Farben je Camp-Name: Wind lila, Earth braun
    return d.camps.map(c => { const fc = byName(c.n || ''), k = KB_CCOL.find(x => x[1] === (fc || c.c)) || KB_CCOL[0]; return { i: k[0], n: c.n || '?', c: k[1], rgb: rgb(k[1]) }; }).concat(d.camps.length >= 4 ? [] : [ANA_CAMPS_DEF[ANA_CAMPS_DEF.length - 1]]); }
  function kbCampBind(el, h, m, re) {   // 🏕️ Camp-Editor (Heatmap + Admin-Seite „Karten & Camps“)
    const D = () => h.campDraft?.d; el.querySelectorAll('[data-hmcampn]').forEach(i => i.onchange = () => { D().camps[+i.dataset.hmcampn].n = i.value.trim(); re(); });
      el.querySelectorAll('[data-hmcampc]').forEach(i => i.onchange = () => { D().camps[+i.dataset.hmcampc].c = i.value; re(); });
      el.querySelectorAll('[data-hmcampz]').forEach(i => i.onchange = () => { const z = (D().z = D().z || {}); if (+i.value) z[i.dataset.hmcampz] = +i.value; else delete z[i.dataset.hmcampz]; re(); });
      el.querySelectorAll('[data-hmcampadd]').forEach(b => b.onclick = () => { const used = new Set(D().camps.map(c => c.c)); D().camps.push({ n: 'Camp ' + (D().camps.length + 1), c: (KB_CCOL.find(x => !used.has(x[1])) || KB_CCOL[0])[1] }); re(); });
      el.querySelectorAll('[data-hmcampdel]').forEach(b => b.onclick = () => { const k = +b.dataset.hmcampdel, d = D(); d.camps.splice(k, 1); Object.keys(d.z || {}).forEach(z => { const v = +d.z[z]; if (v === k + 1) delete d.z[z]; else if (v > k + 1) d.z[z] = v - 1; }); re(); });
      el.querySelectorAll('[data-hmcampsave]').forEach(b => b.onclick = async () => { b.disabled = true; const ok = await kbCampDefsSave(m.k, D()); if (ok) { h.campEd = false; h.campDraft = null; kbCampM.clear(); try { R.toast?.('🏕️ Camps gespeichert'); } catch {} } re(); });
      el.querySelectorAll('[data-hmcampreset]').forEach(b => b.onclick = async () => { const r = await RokAuth.db().from('rok_map_camps').delete().eq('map', m.k); if (!r.error) { kbMapCamps.delete(m.k); h.campEd = false; h.campDraft = null; kbCampM.clear(); } else kbMapCampsErr = r.error.message; re(); }); }
  function kbCampEditHtml(h, m) {   // Admin: Camps der Karte festlegen
    if (!h.campEd || !kbIsAdm) return ''; const d = kbCampDefs(m.k) || { camps: [{ n: 'Fire', c: '#f87171' }, { n: 'Earth', c: '#a16207' }, { n: 'Wind', c: '#c084fc' }, { n: 'Water', c: '#60a5fa' }], z: {} }, D = (h.campDraft && h.campDraft.k === m.k) ? h.campDraft.d : JSON.parse(JSON.stringify(d)); h.campDraft = { k: m.k, d: D };
    const zones = m.zones.n.map((n, i) => [i, n]).filter(([, n]) => n).sort((a, b) => a[1].localeCompare(b[1], 'de', { numeric: true }));
    return `<div class="mt-3 rounded-xl border border-fuchsia-500/50 bg-fuchsia-500/5 p-3 text-xs"><div class="flex items-center gap-2 mb-2"><b class="text-fuchsia-100">🏕️ <span>Camps für</span> <span translate="no">${esc(m.n)}</span></b><span class="text-slate-400">– <span>gilt für alle Spieler</span></span><button type="button" data-hmcampx class="ml-auto text-slate-400 hover:text-white">✕</button></div>
      <div class="flex flex-wrap gap-2 mb-3">${D.camps.map((c, i) => `<span class="inline-flex items-center gap-1 rounded-lg border border-ink-600 bg-ink-950 px-1.5 py-1"><b class="text-slate-500">${i + 1}</b><input data-hmcampn="${i}" value="${esc(c.n || '')}" maxlength="16" class="w-24 bg-transparent border-b border-ink-600 px-1 text-slate-100"><select data-hmcampc="${i}" class="bg-ink-900 rounded px-0.5">${KB_CCOL.map(([e, hx]) => `<option value="${hx}" ${c.c === hx ? 'selected' : ''}>${e}</option>`).join('')}</select><button type="button" data-hmcampdel="${i}" class="text-slate-500 hover:text-red-300">✕</button></span>`).join('')}${D.camps.length < 8 ? '<button type="button" data-hmcampadd class="rounded-lg border border-dashed border-fuchsia-500/60 px-2 py-1 text-fuchsia-200">+ <span>Camp</span></button>' : ''}</div>
      <div class="text-slate-400 mb-1"><span>Welche Zone gehört zu welchem Camp?</span> <span class="text-slate-500">(Kämpfe dort ordnen die Königreiche dem Camp zu)</span></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5">${zones.map(([i, n]) => { const v = +(D.z || {})[i] || 0, c = v ? KB_CCOL.find(x => x[1] === D.camps[v - 1]?.c) : null; return `<label class="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-950/60 px-2 py-1"><span class="flex-1 truncate" translate="no" style="${c ? `color:${c[1]}` : ''}">${esc(hmDir(n))}</span><select data-hmcampz="${i}" class="bg-ink-900 border border-ink-600 rounded px-1 py-0.5"><option value="0">–</option>${D.camps.map((cc, j) => `<option value="${j + 1}" ${v === j + 1 ? 'selected' : ''}>${(KB_CCOL.find(x => x[1] === cc.c) || KB_CCOL[0])[0]} ${esc(cc.n || '')}</option>`).join('')}</select></label>`; }).join('')}</div>
      ${(() => { const has = new Set(Object.values(D.z || {}).map(Number)), no = D.camps.filter((c, i) => !has.has(i + 1)); return no.length ? `<div class="mt-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-2 py-1.5 text-amber-100">⚠️ <b translate="no">${no.map(c => esc(c.n || '?')).join(', ')}</b> <span>noch ohne Start-Zone – ohne Zone werden die Königreiche dieses Camps nicht automatisch erkannt.</span></div>` : ''; })()}
      <div class="flex items-center gap-2 mt-3"><button type="button" data-hmcampsave class="rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-ink-950 font-bold px-4 py-1.5">✔ <span>Für alle speichern</span></button>${kbCampDefs(m.k) ? '<button type="button" data-hmcampreset class="rounded-lg border border-red-500/50 text-red-300 px-3 py-1.5">🗑️ <span>Zurück auf Standard</span></button>' : ''}<span class="text-[11px] ${kbMapCampsErr ? 'text-red-300' : 'text-slate-500'}">${kbMapCampsErr ? esc(kbMapCampsErr) : '<span>Standard ohne Eintrag: Fire oben links, Earth oben rechts, Wind unten rechts, Water unten links.</span>'}</span></div></div>`; }
  // Zone eines Kampfes auf der Karte → Gruppe (Z5 / Altar / Pass 7 / Kingsland / Camp-Ecke)
  function kbZoneOf(r, h, m) { if (r.pos_x == null || r.pos_y == null || !m?.zones) return null; const [u, v] = hmXY(+r.pos_x, +r.pos_y, h, m), z = hmZoneAt(u, v, m, true); return z >= 0 ? (m.zones.n[z] || null) : null; }
  function kbZoneGrp(n) { n = String(n || ''); return /^Kingsland/.test(n) ? 'kl' : /^Pass 7/.test(n) ? 'p7' : /^Altar/.test(n) ? 'alt' : /^Zone 5/.test(n) ? 'z5' : n ? 'other' : null; }
  function kbZoneGrp2(n) { n = String(n || ''); return /^Kingsland/.test(n) ? 'kl' : /^Pass 7/.test(n) ? 'p7' : /^Altar/.test(n) ? 'alt' : /^Zone 4/.test(n) ? 'z4' : /^Zone 5/.test(n) ? 'z5' : /^Zone 6/.test(n) ? 'z6' : n ? 'other' : null; }
  var KB_QUAD = { NW: 1, NO: 2, NE: 2, SO: 3, SE: 3, SW: 4 }, KB_DIAG = { 1: 3, 2: 4, 3: 1, 4: 2 };
  var anaAutoMemo = { sig: '', v: null };
  function anaCalcCamps() { try { const md = window.KvKCalc?.getState?.()?.mid; if (!md?.camps) return null; const m = new Map(); md.camps.forEach((c, i) => String(c?.kds || '').split(/[,;\s]+/).map(k => k.replace(/[^\d]/g, '').slice(0, 4)).filter(Boolean).forEach(k => m.set(k, i + 1)));
    return { m, my: +md.myCamp || 0 }; } catch { return null; } }
  // 🏕️ Camps pro KvK: Königreiche mit gemeinsamen Allianzen sind eine Gruppe, die Gruppe gehört zu dem Camp, auf dessen Seite gekämpft wird.
  // Echter Gegner erst ab 200 Kämpfen (oder in einer Gruppe mit so einem) – der Rest gilt als aus Versehen getroffen.
  var KB_KD_MIN = 200, kbCampM = new Map();
  function kbCampCalc(rows, pid, srv) {
    const st = kbSt(), R = rows.filter(r => r.is_pvp && +r.server_id === +srv), kf = anaKdOf(), t0 = R.length ? Date.parse(R[R.length - 1].battle_start) : 0, tm = R.length ? Date.parse(R[R.length >> 1].battle_start) : 0;
    const h = hmCfg(st), mn = kbKvkMapName(pid, srv, tm), m = HM_MAPS.find(x => x.n === mn) || hmMap(h), CD = kbCampDefs(m.k), man = (st.kdCampK || {})[srv] || {}, sig = [R.length, R[0]?.battle_start, m.k, JSON.stringify(CD || 0), JSON.stringify(man), JSON.stringify(st.kdCamp || 0)].join('|'), ck = pid + '|' + srv, c0 = kbCampM.get(ck); if (c0 && c0.sig === sig) return c0;
    const nC = CD ? CD.camps.length : 4, zc = (z) => z < 0 ? 0 : CD ? +(CD.z || {})[z] || 0 : (/^Zone 4 /.test(m.zones.n[z] || '') ? KB_QUAD[(String(m.zones.n[z]).match(/(NW|NO|NE|SO|SE|SW)$/) || [])[1]] || 0 : 0);
    const CC = []; m.zones.n.forEach((n, z) => { const c = zc(z); if (c && m.zones.c[z]) CC.push([c, m.zones.c[z][0], m.zones.c[z][1]]); });   // Mitte jeder Start-Zone
    // eigenes Camp: die Start-Zone, in der die eigene Stadt stand (sonst die, der sie am nächsten war) – oder von Hand
    const own = {}, near0 = {}; let oN = 0, cN = 0; for (let q = rows.length - 1; q >= 0 && oN < 25; q--) { const r = rows[q]; if (r.city_x == null || +r.server_id !== +srv) continue; const [u, v] = hmXY(+r.city_x, +r.city_y, h, m), c = zc(hmZoneAt(u, v, m, true)); if (c) { own[c] = (own[c] || 0) + 1; oN++; continue; } let b = null, d2 = 9; CC.forEach(f => { const d = Math.hypot(f[1] - u, f[2] - v); if (!b || d < b[1]) { d2 = b ? b[1] : 9; b = [f[0], d]; } else if (d < d2) d2 = d; }); cN++; if (b) near0[b[0]] = (near0[b[0]] || 0) + Math.min(1, (d2 - b[1]) / .2); }
    const nb = Object.entries(near0).sort((a, b) => b[1] - a[1])[0], nearOk = nb && nb[1] / Math.max(1, cN) >= .4 ? nb[0] : 0;
    const kc = anaCalcCamps(), ci = hmCalc(), cOk = kc && ci && ci.start && t0 && Math.abs(Date.parse(ci.start) - t0) < 25 * 864e5, best = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
    const myA = +(best(own) || [nearOk])[0] || (cOk && kc.my <= nC ? kc.my : 0), my = man.me != null ? +man.me : myA, foes = CC.filter(c => c[0] !== my);
    const K = new Map();
    R.forEach(r => { const kd = kf(r); if (!kd) return; const o = K.get(kd) || K.set(kd, { kd, n: 0, p: 0, v: {}, a: new Map() }).get(kd); o.n++; const al = r.enemy_alliance || ''; if (al) { o.a.set(al, (o.a.get(al) || 0) + 1); }
      if (r.pos_x == null || !foes.length) return; const [u, v] = hmXY(+r.pos_x, +r.pos_y, h, m), z = hmZoneAt(u, v, m, true), c = zc(z); if (c && c === my) return;   // in der eigenen Zone sagt der Ort nichts über den Gegner
      o.p++; if (c) { o.v[c] = (o.v[c] || 0) + 1; return; } let b = null, d2 = 9; foes.forEach(f => { const d = Math.hypot(f[1] - u, f[2] - v); if (!b || d < b[1]) { d2 = b ? b[1] : 9; b = [f[0], d]; } else if (d < d2) d2 = d; });
      o.v[b[0]] = (o.v[b[0]] || 0) + Math.min(1, (d2 - b[1]) / .1); });   // je eindeutiger näher an einem Camp, desto mehr zählt der Kampf (Mitte der Karte = kaum)
    // Gruppen: zwei Königreiche mit derselben Allianz (genug Kämpfe) gehören zusammen
    const L = [...K.values()], par = new Map(L.map(o => [o.kd, o.kd])), find = (x) => { while (par.get(x) !== x) x = par.get(x); return x; };
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { let w = 0; L[a].a.forEach((n, t) => { const q = L[b].a.get(t); if (q) w += Math.min(n, q); }); if (w >= Math.max(5, Math.min(L[a].n, L[b].n) * .03)) par.set(find(L[a].kd), find(L[b].kd)); }
    const G = new Map(); L.forEach(o => { const f = find(o.kd); (G.get(f) || G.set(f, []).get(f)).push(o); });
    const N = R.length, old = tm < Date.parse('2026-12-26') ? st.kdCamp || {} : {}, okC = (c) => c != null && +c >= 0 && +c <= nC, groups = [...G.values()].map(g => { const n = g.reduce((s, o) => s + o.n, 0), v = {}, mv = {}, rl = g.some(o => o.n >= KB_KD_MIN) && n >= N * .02;
      g.forEach(o => { Object.entries(o.v).forEach(([c, x]) => { v[c] = (v[c] || 0) + x; }); const c = okC(man[o.kd]) ? man[o.kd] : rl && okC(old[o.kd]) && +old[o.kd] && +old[o.kd] !== my ? old[o.kd] : cOk && okC(kc.m.get(String(o.kd))) ? kc.m.get(String(o.kd)) : null; if (c != null) mv[c] = (mv[c] || 0) + o.n; });
      const s = g.reduce((a, o) => a + o.p, 0), O = Object.entries(v).map(([c, x]) => [+c, x / Math.max(1e-9, s)]).sort((a, b) => b[1] - a[1]), mb = best(mv); return { g: g.sort((a, b) => b.n - a.n), n, real: rl || g.some(o => okC(man[o.kd]) && +man[o.kd] > 0), O, s, c: mb ? +mb[0] : 0, hand: !!mb, sure: mb ? 1 : 0 }; }).sort((a, b) => b.n - a.n);
    const used = new Set(groups.filter(x => x.real && x.hand && x.c).map(x => x.c)); if (my) groups.filter(x => x.real && !x.hand).sort((a, b) => (b.O[0]?.[1] || 0) * Math.min(1, b.n / 1000) - (a.O[0]?.[1] || 0) * Math.min(1, a.n / 1000)).forEach(x => { const f = x.O.find(([c]) => !used.has(c)), t = x.O[0]; const p = t && used.has(t[0]) && t[1] >= .8 && (!f || f[1] < .15) ? t : f; if (!p || p[1] < .4 || x.s < 20) return; x.c = p[0]; x.sure = p[1]; used.add(p[0]); });
    const out = new Map(); groups.forEach((x, gi) => x.g.forEach(o => { const mc = okC(man[o.kd]) ? +man[o.kd] : null; out.set(o.kd, { c: mc != null ? mc : x.real ? x.c : 0, auto: mc == null, guess: mc == null && !x.hand && x.sure < .6, real: x.real, n: o.n, g: gi }); }));
    const res = { sig, srv: +srv, pid, m, nC, my, myAuto: man.me == null, K: out, groups }; if (kbCampM.size > 12) kbCampM.clear(); kbCampM.set(ck, res); return res;
  }
  function kbSrvNow() {   // das KvK, dessen Kämpfe gerade zu sehen sind (sonst das neueste)
    const pid = kbAccNow(), rows = kbRows || [], st = kbSt(), sig = [pid, rows.length, rows[0]?.battle_start, st.days, st.from, st.to].join('|'); if (anaAutoMemo.sig === sig) return anaAutoMemo.v; const c = {}; let ls = 0, lt = '';
    rows.forEach(r => { const s = +r.server_id; if (!(s >= 10000) || !r.is_pvp) return; if ((r.battle_start || '') > lt) { lt = r.battle_start; ls = s; } if (kxInRange(r.battle_start)) c[s] = (c[s] || 0) + 1; });
    const b = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; anaAutoMemo = { sig, v: b ? +b[0] : ls }; return anaAutoMemo.v; }
  function kbCampNow() { const s = kbSrvNow(); if (!s) return null; try { const x = kbCampCalc(kbRows || [], kbAccNow(), s); ANA_CAMPS = anaCampsFor(x.m.k); return x; } catch (e) { console.warn('Camps', e); return null; } }
  function kbCampPick(kds, cur, n) {   // Knöpfe: ganze Gruppe auf einmal einem Camp geben
    return `<span class="inline-flex flex-wrap gap-1">${ANA_CAMPS.slice(0, n).map((c, i) => `<button type="button" data-campset="${esc(kds.join(','))}|${i + 1}" class="rounded-lg border px-2 py-0.5 font-semibold ${cur === i + 1 ? '' : 'opacity-70 hover:opacity-100'}" style="border-color:${c.c};color:${c.c}${cur === i + 1 ? `;background:${c.c}33` : ''}" translate="no">${anaCampName(i + 1)}</button>`).join('')}</span>`; }
  function kbCampAsk(X) {   // Hinweis nur, wenn etwas nicht eindeutig ist
    if (!X) return ''; const L = [];
    if (!X.my) L.push(`<div class="flex flex-wrap items-center gap-2 py-1"><span>🏠 <b>Dein Camp</b> <span class="text-slate-400">– aus den Kämpfen nicht eindeutig, einmal wählen:</span></span>${kbCampPick(['me'], 0, X.nC)}</div>`);
    X.groups.filter(g => g.real && !g.c && !g.g.every(o => X.K.get(o.kd)?.auto === false)).forEach(g => L.push(`<div class="flex flex-wrap items-center gap-2 py-1"><span>❓ <b translate="no">${g.g.slice(0, 6).map(o => '#' + o.kd).join(' ')}${g.g.length > 6 ? ' +' + (g.g.length - 6) : ''}</b> <span class="text-slate-400">· ${fmt(g.n)} <span>Kämpfe</span> – <span>gehören zusammen (gleiche Allianzen). Welches Camp?</span></span></span>${kbCampPick(g.g.map(o => o.kd), 0, X.nC)}</div>`));
    return L.length ? `<div class="mb-3 rounded-xl border border-amber-500/50 bg-amber-500/5 px-3 py-2 text-xs">${L.join('')}</div>` : ''; }
  function kbCampAcc(X) { const L = X ? X.groups.filter(g => !g.real) : [], n = L.reduce((s, g) => s + g.n, 0); return L.length ? { n, kds: L.flatMap(g => g.g).sort((a, b) => b.n - a.n) } : null; }   // aus Versehen getroffen
  function kbCampAccHtml(X) { const a = kbCampAcc(X); return a ? `<details class="mt-3 rounded-xl border border-ink-700 bg-ink-950/40 px-3 py-2 text-xs text-slate-500"><summary class="cursor-pointer select-none">🩶 <span>Aus Versehen getroffen</span> · ${fmt(a.kds.length)} <span>Königreiche</span> · ${fmt(a.n)} <span>Kämpfe</span></summary><div class="mt-1"><span>Zählt nicht als Gegner-Camp: unter 200 Kämpfe und keine gemeinsame Allianz mit einem echten Gegner.</span></div><div class="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 tabular-nums" translate="no">${a.kds.map(o => `<span>#${o.kd} <span class="text-slate-600">${fmt(o.n)}</span></span>`).join('')}</div></details>` : ''; }
  function kbCampBarBind(el) {
    el.querySelectorAll('[data-anacamp]').forEach(x => x.onchange = () => { const kd = +x.dataset.anacamp, X = kbCampNow(), g = X && X.groups[X.K.get(kd)?.g], man = (kbSt().kdCampK || {})[X?.srv] || {}; const L = x.value === 'auto' ? [kd] : [kd].concat((g?.g || []).map(o => o.kd).filter(k => k !== kd && man[k] == null && X.K.get(k)?.c !== +x.value && !g.c)); kbCampSet(L, x.value); renderKampf(); });
    el.querySelectorAll('[data-campset]').forEach(b => b.onclick = () => { const [k, c] = b.dataset.campset.split('|'); kbCampSet(k.split(',').map(x => x === 'me' ? x : +x), c); renderKampf(); });
    el.querySelectorAll('[data-campme]').forEach(x => x.onchange = () => { kbCampSet(['me'], x.value); renderKampf(); }); }
  function anaCampOf(kd, ctx) { const x = ctx || kbCampNow(), o = x && x.K.get(kd); return o || { c: 0, auto: true, real: false, n: 0, none: true }; }
  function kbCampSet(kds, c) { const st = kbSt(), s = kbSrvNow(); if (!s) return; const all = (st.kdCampK = st.kdCampK || {}), m = (all[s] = all[s] || {}); kds.forEach(k => { if (c === 'auto') delete m[k]; else m[k] = +c; }); savePassive(); }
  function anaCampName(i) { return i && anaCampC(i) ? anaCampC(i).i + ' ' + anaCampC(i).n : '–'; }
  var anaKdCache = { src: null, f: null };
  function anaKdOf() {   // Königreich des Gegners; fehlt es im Bericht → vom selben Spieler, sonst von seiner Allianz
    if (anaKdCache.src === kbRows && anaKdCache.f) return anaKdCache.f;
    const P = new Map(), A = new Map(); (kbRows || []).forEach(r => { const k = kbKdNum(r.enemy_kingdom); if (!k) return; if (r.enemy_player_id) P.set(String(r.enemy_player_id), k);
      if (r.enemy_alliance) { const m = A.get(r.enemy_alliance) || new Map(); m.set(k, (m.get(k) || 0) + 1); A.set(r.enemy_alliance, m); } });
    const AA = new Map([...A.entries()].map(([a, m]) => [a, [...m.entries()].sort((x, y) => y[1] - x[1])[0][0]]));
    const f = (r) => kbKdNum(r.enemy_kingdom) || P.get(String(r.enemy_player_id)) || AA.get(r.enemy_alliance) || null;
    anaKdCache = { src: kbRows, f }; return f;
  }
  // ===== Buff abgelaufen (System-Mail „Buff Ended“ aus rok_mails) → blinkender Hinweis + automatisch im Buff-Rechner =====
  var kbBuffs = null, kbBuffLoading = false, kbBuffTimer = null, kbTitle0 = null, kbTitleT = null;
  const KB_BUFF = { exp: ['🪖', 'Army Expansion'], atk: ['⚔️', 'Angriffs-Buff'], def: ['🛡️', 'Verteidigungs-Buff'], shield: ['🕊️', 'Friedensschild'] };
  function kbBuffKind(x) { x = String(x || '').toLowerCase(); return /army expansion/.test(x) ? 'exp' : /peace shield/.test(x) ? 'shield' : /attack/.test(x) ? 'atk' : /defen[cs]e/.test(x) ? 'def' : null; }
  function kbLocalIso(t) { const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; }
  async function kbBuffLoad() {
    if (kbBuffLoading) return; kbBuffLoading = true;
    try { const db = RokAuth.db?.(); if (!db) throw 0; const since = new Date(Date.now() - 21 * 864e5).toISOString(), cols = 'mail_id,player_id,account,sent_at,content';
      let q = await db.from('rok_mails').select(cols).eq('mail_type', 'System').eq('content->>title', 'Buff Ended').gte('sent_at', since).order('sent_at', { ascending: false }).limit(500);
      if (q.error) q = await db.from('rok_mails').select(cols).eq('mail_type', 'System').gte('sent_at', since).order('sent_at', { ascending: false }).limit(2000);
      if (q.error) throw q.error;
      const seen = new Set();
      kbBuffs = (q.data || []).filter(r => r.content && (r.content.title === 'Buff Ended' || +r.content.subType === 340)).map(r => { const sub = r.content.subTitle || r.content.content || '';
        return { id: String(r.mail_id), pid: String(r.player_id || ''), acc: r.account, t: Date.parse(r.sent_at), kind: kbBuffKind(sub), txt: sub }; })
        .filter(b => b.kind && b.t && !seen.has(b.pid + '|' + b.kind + '|' + Math.round(b.t / 6e4)) && seen.add(b.pid + '|' + b.kind + '|' + Math.round(b.t / 6e4)));
    } catch { kbBuffs = kbBuffs || []; }
    kbBuffLoading = false; kbBuffAlertUI();
  }
  function kbBuffAlertUI() {
    const st = kbSt(), ack = st.buffAck || {}, names = new Map(Object.entries(st.idAuto || {}));
    const L = (kbBuffs || []).filter(b => ['exp', 'atk', 'def'].includes(b.kind) && kbMine(b.pid) && Date.now() - b.t < 3 * 36e5 && !ack[b.id]);
    let box = document.getElementById('kbBuffAlert');
    if (!L.length) { if (box) box.remove(); if (kbTitleT) { clearInterval(kbTitleT); kbTitleT = null; if (kbTitle0 != null) document.title = kbTitle0; } return; }
    if (!document.getElementById('kbBuffCss')) { const c = document.createElement('style'); c.id = 'kbBuffCss'; c.textContent = '@keyframes kbBlink{0%,100%{box-shadow:0 0 0 0 rgba(248,113,113,.9);background:#7f1d1d}50%{box-shadow:0 0 28px 6px rgba(248,113,113,.7);background:#b91c1c}}.kb-blink{animation:kbBlink 1s ease-in-out infinite}'; document.head.appendChild(c); }
    if (!box) { box = document.createElement('div'); box.id = 'kbBuffAlert'; box.className = 'fixed top-3 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 w-[min(94vw,34rem)]'; document.body.appendChild(box); }
    box.innerHTML = L.map(b => { const k = KB_BUFF[b.kind], n = kbIdName(b.pid, names) || b.acc || b.pid, ago = Math.max(0, Math.round((Date.now() - b.t) / 6e4));
      return `<div class="kb-blink rounded-xl border-2 border-red-300 text-white px-4 py-2.5 flex items-center gap-3 shadow-2xl"><span class="text-2xl">${k[0]}</span><div class="flex-1 min-w-0"><div class="font-bold">${k[1]} <span>abgelaufen!</span></div>
        <div class="text-xs text-red-100 truncate"><span translate="no">${esc(n)}</span> · ${new Date(b.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} <span>Uhr</span> · <span>vor</span> ${ago} min</div></div>
        <button type="button" data-kbbuffok="${esc(b.id)}" class="rounded-lg bg-white/90 text-red-800 font-bold px-3 py-1 text-sm hover:bg-white">✓ OK</button></div>`; }).join('');
    box.querySelectorAll('[data-kbbuffok]').forEach(x => x.onclick = () => { st.buffAck = { ...(st.buffAck || {}), [x.dataset.kbbuffok]: 1 }; savePassive(); kbBuffAlertUI(); });
    if (!kbTitleT) { kbTitle0 = document.title; let on = false; kbTitleT = setInterval(() => { on = !on; document.title = on ? '⚠️ Buff abgelaufen!' : kbTitle0; }, 1000); }
  }
  function kbBuffStart() { if (kbBuffTimer) return; kbBuffLoad(); kbBuffTimer = setInterval(() => { if (document.visibilityState === 'visible') kbBuffLoad(); }, 60000); }
  // ===== ⚡ Schnell-Übersicht ganz links (Heute / letzte Stunde) =====
  function hmQuickHtml(st, h) {
    if (hmSpect()) return '';
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const acc = hmAcc(h), names = new Map(Object.entries(st.idAuto || {}));
    const Pd = hmPoints(st, 'pvp', [Math.min(d0.getTime(), Math.floor(Date.now() / 6e4) * 6e4 - 36e5), null], false).filter(p => p.mine && p.k === 'pvp'), P = (from) => Pd.filter(p => p.t >= from);
    const a = hmSum(P(d0.getTime())), b = hmSum(P(Date.now() - 36e5));
    const tile = (i, l, v, v1, c) => `<div class="rounded-lg bg-ink-900/80 border border-ink-700 px-2 py-1.5"><div class="text-[10px] text-slate-400 whitespace-nowrap">${i} <span>${l}</span></div><div class="text-base font-bold tabular-nums leading-tight ${c || 'text-slate-100'}">${v}</div><div class="text-[10px] text-slate-500 tabular-nums">1 h: ${v1}</div></div>`;
    const kc = (t) => t == null ? 'text-slate-300' : t >= 1 ? 'text-emerald-300' : 'text-red-300';
    return `<div class="mt-2 rounded-xl border border-gold-500/40 bg-ink-950/70 p-2">
      <div class="flex items-center justify-between mb-1.5"><div class="text-xs font-bold text-gold-200">⚡ <span>Heute</span></div><div class="text-[10px] text-slate-500 truncate max-w-[6rem]" translate="no">${esc(kbIdName(acc, names) || acc || '')}</div></div>
      <div class="grid grid-cols-3 gap-1.5">
        ${tile('🏆', 'KP', short(a.kp), short(b.kp), 'text-gold-200')}
        ${tile('🎖️', 'Acclaim', a.acc ? short(a.acc) : '–', b.acc ? short(b.acc) : '–', 'text-sky-200')}
        ${tile('⚖️', 'Trade', hmTradeTxt(a.trade), hmTradeTxt(b.trade), kc(a.trade))}
        ${tile('🔁', 'KP-Trade', hmKptTxt(a.kpt), hmKptTxt(b.kpt), kc(a.kpt))}
        ${tile('⚔️', 'Kämpfe', fmt(a.n), fmt(b.n))}
        ${tile('💀', 'Verluste', short(a.dead + a.sev), short(b.dead + b.sev), 'text-red-200')}
      </div>${(() => { try { const m = hmMap(h), Z = { z5: 0, alt: 0, p7: 0, kl: 0 }; P(d0.getTime()).forEach(p => { const g = kbZoneGrp(p.z >= 0 ? hmBaseName(m.zones.n[p.z] || '') : ''); if (g in Z) Z[g] += hmKP(p.r); });
        return `<div class="mt-1.5 rounded-lg bg-ink-900/80 border border-ink-700 px-2 py-1.5"><div class="text-[10px] text-slate-400 mb-0.5">🗺️ <span>KP nach Zone</span></div>${[['z5', 'Zone 5'], ['alt', 'Altar'], ['p7', 'Pass 7'], ['kl', 'Kingsland']].map(([k, l]) => `<div class="flex justify-between gap-2 text-[11px]"><span class="text-slate-400">${l}</span><b class="tabular-nums ${Z[k] ? 'text-gold-200' : 'text-slate-600'}">${Z[k] ? short(Z[k]) : '–'}</b></div>`).join('')}</div>`; } catch (e) { return ''; } })()}</div>`;
  }
  // ⏱️ Kampfzeit aus den Kampfzeiten: Kämpfe mit höchstens 5 min Pause gehören zusammen
  function kbFightTime(rows) { const I = rows.map(r => { const a = Date.parse(r.battle_start || ''), b = Date.parse(r.battle_end || '') || a + 30e3; return [a, Math.max(b, a + 10e3)]; }).filter(x => x[0]).sort((x, y) => x[0] - y[0]);
    let tot = 0, cur = null, n = 0; I.forEach(([a, b]) => { if (cur && a - cur[1] <= 5 * 6e4) cur[1] = Math.max(cur[1], b); else { if (cur) tot += cur[1] - cur[0]; cur = [a, b]; n++; } }); if (cur) tot += cur[1] - cur[0]; return { ms: tot, n }; }
  function kbDurTxt(ms) { const m = Math.round(ms / 6e4); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; }
  function kbRepCatFn(st) { let h = null, m = null; try { h = hmCfg(st); m = hmMap(h); } catch {}
    return (r) => { if (r.city_x != null && r.pos_x != null && Math.hypot(+r.pos_x - +r.city_x, +r.pos_y - +r.city_y) <= 18) return 'city'; try { if (m && kbZoneGrp(kbZoneOf(r, h, m)) === 'p7') return 'p7'; } catch {}
      if (+r.group_size > 1 || r.joined || /"ct":(5|7)[,}]/.test(r.self_gear || '')) return 'flag'; return 'field'; }; }
  function kbFlexTbl(rows, st) {   // 💪 Flex: Battle Streaks (Hauptbericht, ohne Gruppen) nach KP-Stufe
    const G = new Map(); rows.filter(r => !(+r.group_size > 1)).forEach(r => { const k = String(r.parent_id || r.mail_id), o = G.get(k) || G.set(k, { kp: 0, t: Date.parse(r.battle_start) || 0 }).get(k); o.kp += kbN(r.kill_points); o.t = Math.min(o.t, Date.parse(r.battle_start) || o.t); });
    const fm = [1, 2, 3, 4, 5, 6].includes(+st?.flexMin) ? +st.flexMin : 3, BB = []; for (let m = fm; m <= 5; m++) BB.push([m * 1e6, (m + 1) * 1e6, m + 'M']); BB.push([6e6, Infinity, '6M+']);
    const L = [...G.values()], B = BB.map(([a, b, l]) => { const X = L.filter(o => o.kp >= a && o.kp < b); return { l, n: X.length, best: X.reduce((m, o) => Math.max(m, o.kp), 0), last: X.reduce((m, o) => Math.max(m, o.t), 0) }; });
    const tot = B.reduce((a, x) => a + x.n, 0), mx = Math.max(1, ...B.map(x => x.n));
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-1">💪 Flex</h2><div class="text-[11px] text-slate-500 mb-2"><span>Battle Streaks (ganzer Bericht) nach Kill Points</span> · ${fmt(L.length)} <span>Berichte im Zeitraum</span> · ${fmt(tot)} <span>ab</span> ${fm}M</div>
      <div class="flex flex-wrap items-center gap-1 mb-2 text-xs"><span class="text-slate-400"><span>ab</span>:</span>${[1, 2, 3, 4, 5, 6].map(m => `<button type="button" data-kbflexmin="${m}" class="px-2.5 py-1 rounded-lg border ${m === fm ? 'border-gold-400 bg-gold-500/20 text-gold-100' : 'border-ink-600 text-slate-300 hover:border-gold-500/60'} tabular-nums">${m}M</button>`).join('')}</div>
      <div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"><span>Stufe</span></th><th class="text-right"><span>Berichte</span></th><th class="w-1/3"></th><th class="text-right"><span>Anteil</span></th><th class="text-right"><span>Bester</span></th><th class="text-right"><span>Zuletzt</span></th></tr></thead>
      <tbody>${B.map(x => `<tr class="border-t border-ink-800/60"><td class="py-1.5 font-bold text-gold-200">${x.l}</td><td class="text-right tabular-nums text-slate-100 font-semibold">${fmt(x.n)}</td><td class="px-2"><div class="h-2 rounded bg-ink-800"><div class="h-2 rounded bg-gold-400/80" style="width:${x.n / mx * 100}%"></div></div></td><td class="text-right tabular-nums text-slate-400">${L.length ? dec(x.n / L.length * 100, 1) + ' %' : '–'}</td><td class="text-right tabular-nums text-gold-300">${x.best ? short(x.best) : '–'}</td><td class="text-right tabular-nums text-slate-400">${x.last ? new Date(x.last).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : '–'}</td></tr>`).join('')}</tbody></table></div></section>`;
  }
  function kbPvpTop(rows, A) {   // ⚔️ Battles oben: groß KP · Verdienst · Tote → 3 Trades → KvK-Punkte → Kampfzeit & Co.
    const ek = rows.reduce((a, r) => a + kbN(r.enemy_kill_points), 0), kills = A.eDead + A.eSev, heal = A.sHeal || A.sSev;
    const big = (i, l, v, sub, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-3 sm:p-4"><div class="flex items-center gap-2 text-xs text-slate-400"><span class="text-lg leading-none">${i}</span><span>${l}</span></div><div class="font-display text-2xl sm:text-3xl tabular-nums ${c}">${v}</div><div class="text-[11px] text-slate-500 tabular-nums">${sub}</div></div>`;
    const mid = (i, l, v, sub, c, inf) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5"><div class="text-[11px] text-slate-400">${i} <span>${l}</span>${kbI(inf)}</div><div class="text-2xl font-bold tabular-nums ${c || 'text-slate-100'}">${v}</div><div class="text-[10px] text-slate-500 tabular-nums">${sub}</div></div>`;
    const rt = (a, b) => b > 0 ? a / b : (a > 0 ? Infinity : null), rtx = (v, pct) => v == null ? '–' : v === Infinity ? '∞' : pct ? dec(v * 100, 0) + ' %' : dec(v, 2) + ' : 1', rc = (v) => v == null ? 'text-slate-100' : v >= 1 ? 'text-emerald-300' : 'text-red-300';
    const own = A.sDead + A.sSev, tr = kbTrade(A), tKp = rt(A.kp, ek);
    const sv = rows.reduce((o, r) => { if (+r.group_size > 1) return o; o[0] += kbN(r.enemy_severe); o[1] += kbN(r.self_severe); return o; }, [0, 0]), tSv = rt(sv[0], sv[1]);   // Rally/Garnison: Gegner-SV stehen nicht einzeln im Bericht
    const trC = tr == null ? '#94a3b8' : tr >= 1.05 ? '#34d399' : tr >= .95 ? '#facc15' : '#f87171', mxT = Math.max(1, kills, own);
    const trBar = (l, v, d, s, c) => `<div class="mt-2"><div class="flex flex-wrap items-baseline gap-x-2 text-xs"><span class="text-slate-300">${l}</span><b class="tabular-nums text-slate-100">${short(v)}</b><span class="text-[11px] text-slate-500 tabular-nums">${short(s)} <span>schwer verwundet</span> · ${short(d)} <span>tot</span></span></div><div class="h-2.5 mt-1 rounded-full bg-ink-800 overflow-hidden"><div class="h-full rounded-full" style="width:${v / mxT * 100}%;background:${c}"></div></div></div>`;
    const trBox = `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 sm:p-4 mb-2"><div class="flex flex-wrap items-center gap-x-4 gap-y-1"><div class="text-3xl sm:text-4xl font-bold tabular-nums" style="color:${trC}">${kbPctTxt(tr)}</div>
        <div class="flex-1 text-sm text-slate-300" style="min-width:14rem">${tr == null ? '<span>Noch keine Verluste auf beiden Seiten.</span>' : tr === Infinity ? '<span>Du hast selbst nichts verloren.</span>' : `<span>Auf 100 eigene Truppen kommen</span> <b class="tabular-nums text-slate-100">${fmt(Math.round(tr * 100))}</b> <span>vom Gegner.</span> <b style="color:${trC}">${tr >= 1.05 ? 'Du machst Plus.' : tr >= .95 ? 'Ausgeglichen.' : 'Du machst Minus.'}</b>`}</div></div>
      ${trBar('Vom Gegner ausgeschaltet', kills, A.eDead, A.eSev, '#34d399')}${trBar('Selbst verloren', own, A.sDead, A.sSev, '#f87171')}</div>`;
    const ft = kbFightTime(rows), en = new Set(rows.map(r => String(r.enemy_player_id || r.enemy_name || '')).filter(Boolean)), h = ft.ms / 36e5, nB = new Set(rows.map(r => r.mail_id)).size;
    const lab = (t) => `<div class="text-[11px] font-semibold text-slate-400 mt-3 mb-1.5">${t}</div>`;
    const dd = A.sDead > 0;   // ohne eigene Tote keine leeren „0“-Kacheln
    return `<div class="grid grid-cols-2 ${dd ? 'sm:grid-cols-3' : ''} gap-2">${big('🏆', 'Kill Points', short(A.kp), fmt(A.kp), 'text-gold-300')}${big('🎖️', 'Verdienst', short(A.acc || 0), fmt(A.acc || 0), 'text-sky-300')}${dd ? big('💀', 'Tote', short(A.sDead), `<span>Gegner</span> ${short(A.eDead)}`, 'text-red-300') : ''}</div>
      ${lab('⚖️ <span>Trade</span>' + kbI('trade'))}${trBox}<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${mid('🔁', 'KP-Trade', rtx(tKp), `<span>du</span> ${short(A.kp)} · <span>Gegner an dir</span> ${short(ek)}`, rc(tKp), 'kpt')}${mid('🩹', 'Heilen für 1 Mio. KP', A.kp > 0 ? short(A.sSev / A.kp * 1e6) : '–', '<span>eigene Truppen im Lazarett</span>', 'text-orange-200', 'heal1m')}${mid('🩸', 'Nur Schwerverwundete', rtx(tSv, 1), `<span>Gegner</span> ${short(sv[0])} · <span>du</span> ${short(sv[1])}`, rc(tSv), 'svt')}</div>
      ${lab('🏅 <span>KvK-Punkte</span>')}<div class="grid grid-cols-2 ${dd ? 'sm:grid-cols-3' : ''} gap-2">${mid('☠️', 'Kills', short(kills), `${short(A.eDead)} <span>tot</span> · ${short(A.eSev)} SV`, 'text-emerald-300')}${dd ? mid('💀', 'Deads', short(A.sDead), '<span>eigene Tote</span>', 'text-red-300') : ''}${mid('💚', 'Heal', short(heal), A.sHeal ? '<span>eigene geheilt</span>' : '<span>eigene schwer verwundet</span>', 'text-sky-300')}</div>
      ${lab('⏱️ <span>Kampfzeit</span>')}<div class="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4">${mid('⏱️', 'Kampfzeit', kbDurTxt(ft.ms), fmt(ft.n) + ' <span>Schlachten</span>', 'text-amber-200')}${mid('🏆', 'KP pro Stunde', h > 0 ? short(A.kp / h) : '–', '<span>Kampfzeit</span>', 'text-gold-300')}${mid('📊', 'Ø KP pro Kampf', nB ? short(A.kp / nB) : '–', fmt(nB) + ' <span>Berichte</span>')}${mid('⚔️', 'Kämpfe', fmt(rows.length), '<span>einzelne Gegner</span>')}${mid('🎯', 'Gegner', fmt(en.size), '<span>verschiedene Spieler</span>')}</div>`;
  }
  function kbBaseStats(rows, A) {   // 📋 Basis-Statistik unter den großen Kacheln
    const ft = kbFightTime(rows), en = new Set(rows.map(r => String(r.enemy_player_id || r.enemy_name || '')).filter(Boolean)), days = new Set(rows.map(r => (r.battle_start || '').slice(0, 10))).size, h = ft.ms / 36e5;
    const kills = A.eDead + A.eSev, own = A.sDead + A.sSev, ek = rows.reduce((a, r) => a + kbN(r.enemy_kill_points), 0), def = rows.filter(kbDefeated).length;
    const it = (i, l, v, sub, c) => `<div class="rounded-lg border border-ink-800 bg-ink-950/50 px-3 py-2"><div class="text-[10px] text-slate-400">${i} <span>${l}</span></div><div class="text-base font-bold tabular-nums ${c || 'text-slate-100'}">${v}</div>${sub ? `<div class="text-[10px] text-slate-500">${sub}</div>` : ''}</div>`;
    return `<div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-4">
      ${it('⏱️', 'Kampfzeit', kbDurTxt(ft.ms), fmt(ft.n) + ' <span>Schlachten</span>', 'text-amber-200')}
      ${it('⚔️', 'Kämpfe', fmt(rows.length), fmt(days) + ' <span>Tage aktiv</span>')}
      ${it('🎯', 'Gegner', fmt(en.size), '<span>verschiedene Spieler</span>')}
      ${it('🏆', 'KP pro Stunde', h > 0 ? short(A.kp / h) : '–', '<span>Kampfzeit</span>', 'text-gold-300')}
      ${it('📊', 'Ø KP pro Kampf', rows.length ? short(A.kp / rows.length) : '–')}
      ${it('🔁', 'KP-Trade', ek ? dec(A.kp / ek, 2) + ' : 1' : '–', short(ek) + ' <span>Gegner-KP</span>', ek && A.kp / ek >= 1 ? 'text-emerald-300' : 'text-red-300')}
      ${it('☠️', 'Kills', short(kills), short(A.eDead) + ' <span>tot</span> · ' + short(A.eSev) + ' SV', 'text-emerald-300')}
      ${it('💀', 'Eigene Verluste', short(own), short(A.sDead) + ' <span>tot</span> · ' + short(A.sSev) + ' SV · ' + fmt(def) + ' <span>Gegner besiegt</span>', 'text-red-300')}</div>`;
  }
  // 🗺️ Karte pro KvK für alle: wer sein KvK (C-Nummer) einer Karte zuordnet, speichert das für alle (Tabelle rok_kvk_maps)
  var KB_PH = [['z5', 'Zone 5 (Pass 4)'], ['alt', 'Altar'], ['alt2', 'Altar 2'], ['alt3', 'Altar 3'], ['p7', 'Pass 7'], ['kl', 'Kingsland']];
  // 📷 „Save the Dates“-Bild scannen → Zeitplan (Texterkennung im Browser, tesseract.js wird erst beim ersten Scan geladen)
  var kbTessP = null;
  function kbTess() { if (window.Tesseract) return Promise.resolve(window.Tesseract); if (kbTessP) return kbTessP; kbTessP = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; sc.onload = () => ok(window.Tesseract); sc.onerror = () => { kbTessP = null; no(new Error('Texterkennung konnte nicht geladen werden')); }; document.head.appendChild(sc); }); return kbTessP; }
  function kbSchedParse(txt) {   // Zeilen wie „Pass 7 Clash  Thu, 19 Nov 15:30 UTC“ → [{ n, t (UTC ms) }]
    const MO = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 }, ym = /\b(20\d\d)\b/.exec(txt), out = []; let y = ym ? +ym[1] : new Date().getFullYear(), lastM = -1;
    String(txt).split(/\n+/).forEach(line => { const m = /^(.*?)\s*(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*[,.]?\s+(\d{1,2})\s+([a-z]{3})[a-z]*\.?\s+(\d{1,2})\s*[:.]?\s*(\d{2})\b/i.exec(line.trim()); if (!m) return;
      const mo = MO[m[3].toLowerCase()]; if (mo == null) return; if (lastM > mo) y++; lastM = mo; const n = m[1].replace(/[|]/g, '').replace(/\((2)(\d)\)/g, '(Z$2)').replace(/\(Free 2(\d)\)/i, '(Free Z$1)').replace(/\s+/g, ' ').trim(); if (!n || /date|event/i.test(n)) return;
      out.push({ n, t: Date.UTC(y, mo, +m[2], +m[4], +m[5]) }); }); return out; }
  function kbSchedKey(n) { n = String(n).toLowerCase(); if (/unseal/.test(n)) return null; return /pass\s*4|\bz5\b/.test(n) ? 'z5' : /altar.*(1st|\(1)/.test(n) ? 'alt' : /altar.*(2nd|\(2)/.test(n) ? 'alt2' : /altar.*(3rd|\(3)/.test(n) ? 'alt3' : /pass\s*7/.test(n) ? 'p7' : /pass\s*8|\bkl\b|kingsland/.test(n) ? 'kl' : /lk opening|lost kingdom|kvk start/.test(n) ? 'start' : null; }
  async function kbSchedScan(file, root, attr, msgEl) {   // füllt die Felder im Formular, merkt sich alle Events für die Timeline
    try { msgEl.innerHTML = '<span class="text-slate-300">📷 Lade Texterkennung …</span>'; const T = await kbTess(); msgEl.innerHTML = '<span class="text-slate-300">📷 Lese Bild …</span>';
      const r = await T.recognize(file, 'eng'), ev = kbSchedParse(r.data?.text || ''); if (!ev.length) { msgEl.innerHTML = '<span class="text-red-300">Keine Termine erkannt – Bild schärfer/größer versuchen.</span>'; return null; }
      let n = 0; ev.forEach(e => { const k = kbSchedKey(e.n); if (!k) return; if (k === 'start') { const i = root.querySelector(`[${attr}="from"]`); if (i) { i.value = kbLocalIso(e.t).slice(0, 10); n++; } return; } const i = root.querySelector(`[${attr}="ph_${k}"]`); if (i && !i.disabled) { i.value = kbLocalIso(e.t); n++; } });
      msgEl.innerHTML = `<span class="text-emerald-300">✔ ${ev.length} <span>Termine erkannt</span>, ${n} <span>Felder ausgefüllt – bitte prüfen und speichern.</span></span>`; return ev;
    } catch (e) { msgEl.innerHTML = `<span class="text-red-300">${esc(e?.message || String(e))}</span>`; return null; } }
  function kbTimelineHtml(ph) {   // 🗓️ Timeline aus dem gescannten Bild (sonst aus den Phasen)
    const ev = (ph?.ev && ph.ev.length ? ph.ev.map(e => ({ n: e.n, t: +e.t })) : KB_PH.filter(([k]) => ph?.[k]).map(([k, l]) => ({ n: l, t: Date.parse(ph[k]) }))).filter(e => e.t).sort((a, b) => a.t - b.t); if (!ev.length) return '';
    const now = Date.now(), nx = ev.findIndex(e => e.t > now);
    return `<div class="flex gap-1.5 overflow-x-auto pb-1 text-[11px]">${ev.map((e, i) => `<div class="shrink-0 rounded-lg border px-2 py-1 ${i === nx ? 'border-gold-400 bg-gold-500/15 text-gold-100' : e.t < now ? 'border-ink-700 bg-ink-950/40 text-slate-500' : 'border-ink-600 bg-ink-950/70 text-slate-200'}"><div class="font-semibold whitespace-nowrap" translate="no">${i === nx ? '⏭️ ' : e.t < now ? '✔ ' : ''}${esc(e.n)}</div><div class="tabular-nums whitespace-nowrap">${new Date(e.t).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</div></div>`).join('')}</div>`; }
  var kbKvkMaps = null;
  var kbKvkPh = new Map(), kbKvkBy = new Map(), kbKvkPhCol = true;
  function kbKvkMapsLoad() { if (kbKvkMaps) return; kbKvkMaps = new Map(); (async () => { try { let r = await RokAuth.db().from('rok_kvk_maps').select('c_code,map,ph,set_by'); if (r.error) { kbKvkPhCol = false; r = await RokAuth.db().from('rok_kvk_maps').select('c_code,map,set_by'); }
      (r.data || []).forEach(x => { const c = String(x.c_code).toUpperCase(); kbKvkMaps.set(c, x.map); if (x.ph) kbKvkPh.set(c, x.ph); if (x.set_by) kbKvkBy.set(c, x.set_by); }); if (R.view === 'battles' && (r.data || []).length) renderKampf(); } catch {} })(); }
  // ⏱️ KvK-Zeitplan für alle (Pass 4, Zone 5, Altar, Altar 2, Pass 7, Kingsland): setzt der Ersteller des KvK, ändern darf nur er oder ein Admin
  function kbKvkPhOf(c) { kbKvkMapsLoad(); return (c && kbKvkPh.get(String(c).toUpperCase())) || null; }
  function kbKvkCanEdit(c) { kbKvkMapsLoad(); const by = c && kbKvkBy.get(String(c).toUpperCase()); return !by || by === RokAuth.userId?.() || (typeof kbIsAdm !== 'undefined' && kbIsAdm); }
  async function kbKvkPhSave(c, ph, map) { if (!c || !RokAuth.userId?.() || !kbKvkCanEdit(c)) return false; c = String(c).toUpperCase(); kbKvkMapsLoad(); const by = kbKvkBy.get(c) || RokAuth.userId(), mp = map || kbKvkMaps.get(c) || hmCfg(kbSt()).map || HM_MAPS[0].k;
    kbKvkPh.set(c, ph); kbKvkMaps.set(c, mp); kbKvkBy.set(c, by); const r = await RokAuth.db().from('rok_kvk_maps').upsert({ c_code: c, map: mp, ph, set_by: by, updated_at: new Date().toISOString() }, { onConflict: 'c_code' }); if (r.error) { if (/ph/.test(r.error.message || '')) kbKvkPhCol = false; return false; } return true; }
  function kbKvkMap(c) { kbKvkMapsLoad(); const m = c && kbKvkMaps.get(String(c).toUpperCase()); return m && HM_MAPS.some(x => x.k === m) ? m : null; }
  function kbKvkMapSave(c, map) { if (!c || !map || !RokAuth.userId?.()) return; c = String(c).toUpperCase(); kbKvkMapsLoad(); if (!kbKvkCanEdit(c)) return; const by = kbKvkBy.get(c) || RokAuth.userId(); kbKvkMaps.set(c, map); kbKvkBy.set(c, by); RokAuth.db().from('rok_kvk_maps').upsert({ c_code: c, map, set_by: by, updated_at: new Date().toISOString() }, { onConflict: 'c_code' }).then(() => {}, () => {}); }
  // Panels aus der Heatmap, die jetzt woanders stehen: Gegner-Märsche + Buff-Rechner + Trade-Verlauf (Analyse → Aktive Zeiten), Battlereport (Battles)
  var hmPanelsMemo = { sig: '', v: null };
  function hmPanelsGet(st) { const sig = (st.page || '') + '|' + (kbField.t || 0) + '|' + (kbRows || []).length + '|' + (kbRows?.[0]?.battle_start || '') + '|' + st.acc + '|' + st.days + st.from + st.to + '|' + JSON.stringify(st.heat || {}) + '|' + JSON.stringify(st.buffRes || {}).length + '|' + Math.floor(Date.now() / 6e4);   // gleiche Eingaben → Panels nicht neu rechnen
    if (hmPanelsMemo.sig === sig && hmPanelsMemo.v) return hmPanelsMemo.v;
    let v = null; try { v = hmPanelsBuild(st); } catch (e) { console.warn(e); } v = v || { field: '', tc: '', br: '' }; hmPanelsMemo = { sig, v }; return v; }
  function hmPanelBind(el, st) { const h = hmCfg(st), re = () => { savePassive(); renderKampf(); };
    el.querySelectorAll('[data-hmtcb]').forEach(b => b.onclick = () => { h.tcB = +b.dataset.hmtcb; re(); });
    const bDur = () => Math.min(24, Math.max(0.5, +(el.querySelector('[data-hmbuffd]')?.value) || 4));
    el.querySelector('[data-hmbuffd]')?.addEventListener('change', () => { h.buffD = bDur(); savePassive(); });
    const addBuff = (a) => { const B = (h.buffs || []).map(b => typeof b === 'string' ? { a: b, d: 4 } : b); B.push({ a, d: bDur() }); h.buffs = B.sort((x, y) => Date.parse(x.a) - Date.parse(y.a)).slice(-20); re(); };
    el.querySelector('[data-hmbuffadd]')?.addEventListener('click', () => { const v = el.querySelector('[data-hmbuffin]')?.value; if (v) addBuff(v); });
    el.querySelector('[data-hmbuffnow]')?.addEventListener('click', () => { const d = new Date(); d.setSeconds(0, 0); addBuff(new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)); });
    el.querySelectorAll('[data-hmtcr]').forEach(b => b.onclick = () => { h.tcR = b.dataset.hmtcr; if (h.tcR === 'kvk' && (+h.tcB || 60) < 240) h.tcB = 1440; re(); });
    el.querySelectorAll('[data-hmtcz]').forEach(b => b.onclick = () => { h.tcZ = b.dataset.hmtcz; re(); });
    el.querySelector('[data-hmbuff]')?.addEventListener('toggle', (ev) => { h.buffOpen = ev.target.open; savePassive(); });
    el.querySelectorAll('[data-hmbuffx]').forEach(b => b.onclick = () => { h.buffs = (h.buffs || []).filter((_, i) => i !== +b.dataset.hmbuffx); re(); });
    el.querySelectorAll('[data-hmbuffhide]').forEach(b => b.onclick = () => { st.buffHide = { ...(st.buffHide || {}), [b.dataset.hmbuffhide]: 1 }; re(); });
    el.querySelector('[data-hmtc]')?.addEventListener('toggle', (ev) => { h.tcOpen = ev.target.open; savePassive(); });
    el.querySelector('[data-hmbr]')?.addEventListener('toggle', (ev) => { h.brOpen = ev.target.open; savePassive(); });
    el.querySelectorAll('[data-hmfw]').forEach(b => b.onclick = (e) => { e.preventDefault(); h.fw = +b.dataset.hmfw; re(); });
    el.querySelectorAll('[data-hmfrel]').forEach(b => b.onclick = (e) => { e.preventDefault(); kbFieldLoad(kbField.key ? kbField.key.split(',') : [], true); });
    el.querySelectorAll('[data-hmfield]').forEach(d => d.ontoggle = () => { if (h.fieldOpen !== d.open) { h.fieldOpen = d.open; savePassive(); if (d.open) renderKampf(); } });
    try { hmTCc?.destroy(); } catch {} hmTCc = null;
    const tcv = el.querySelector('#hmTradeChart'); if (tcv && window.Chart && hmTC) {
      hmTCDraw(tcv); }
  }
  // ===== 🆕 Neues KvK starten: C-Nummer + Karte angeben → altes KvK landet automatisch in der History =====
  function kbNewKvkHtml(st) { if (!st.newKvkOpen) return ''; const today = new Date().toISOString().slice(0, 10);
    return `<div class="basis-full mt-2 rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-3"><div class="text-sm font-semibold text-emerald-100 mb-2">🆕 <span>Neues KvK starten</span></div>
      <div class="flex flex-wrap items-end gap-2 text-xs"><label class="flex flex-col gap-1"><span class="text-slate-400">C-Nummer</span><input data-nk="c" placeholder="C16152" maxlength="8" class="w-28 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100 uppercase"></label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">Karte</span><select data-nk="map" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100">${HM_MAPS.map(m => `<option value="${m.k}">${esc(m.n)}</option>`).join('')}</select></label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">Start</span><input data-nk="from" type="date" value="${today}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100"></label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">Name (optional)</span><input data-nk="n" placeholder="z. B. KvK 3 – Heroic Anthem" class="w-48 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100"></label>
        <div class="basis-full flex flex-wrap items-end gap-2"><span class="basis-full text-[11px] text-slate-400">⏱️ <span>Zeitplan für alle (optional, später unter ✏️ änderbar – nur du als Ersteller oder ein Admin)</span></span>${KB_PH.map(([pk, pl]) => `<label class="flex flex-col gap-1"><span class="text-slate-400">${pl}</span><input data-nk="ph_${pk}" type="datetime-local" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-slate-100"></label>`).join('')}</div>
        <label class="cursor-pointer rounded-lg border border-sky-500/60 text-sky-200 hover:bg-sky-500/10 px-3 py-1.5">📷 <span>„Save the Dates“-Bild scannen</span><input type="file" accept="image/*" data-nkscan class="hidden"></label><span data-nkscanmsg class="text-[11px]"></span>
        <button type="button" data-nkgo class="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-ink-950 font-bold px-4 py-1.5">✔ <span>Starten</span></button><button type="button" data-nkx class="rounded-lg border border-ink-600 px-3 py-1.5 text-slate-300">✕</button></div>
      <div class="text-[11px] text-slate-400 mt-2">Das laufende KvK wird am Tag davor beendet und mit allen Accounts in der 📚 History gespeichert. Danach zählen Battles, Heatmap und Analyse ab dem Start des neuen KvK.</div><div data-nkmsg class="text-xs mt-1"></div></div>`; }
  function kbNewKvkBind(el) { const st = kbSt(), g = (k) => el.querySelector(`[data-nk="${k}"]`)?.value?.trim() || '';
    el.querySelectorAll('[data-kbnewkvk]').forEach(b => b.onclick = () => { st.newKvkOpen = !st.newKvkOpen; renderKampf(); });
    el.querySelectorAll('[data-nkx]').forEach(b => b.onclick = () => { st.newKvkOpen = false; renderKampf(); });
    el.querySelectorAll('[data-nkscan]').forEach(inp => inp.onchange = async () => { const f = inp.files?.[0]; if (!f) return; const ev = await kbSchedScan(f, el, 'data-nk', el.querySelector('[data-nkscanmsg]')); if (ev) st.nkScanEv = ev; });
    el.querySelectorAll('[data-nkgo]').forEach(b => b.onclick = async () => { const msg = el.querySelector('[data-nkmsg]'), c = ('C' + g('c').replace(/\D/g, '')).toUpperCase(), from = g('from'), map = g('map'), n = g('n');
      if (c.length < 4 || !/^\d{4}-\d{2}-\d{2}$/.test(from)) { msg.innerHTML = '<span class="text-red-300">C-Nummer und Start angeben.</span>'; return; }
      { const cur = kbKvkPlan().find(k => k.live && k.c !== c); if (!await UI.confirm(`${cur ? `Das laufende KvK ${cur.n} wird abgeschlossen (Ende ${new Date(Date.parse(from + 'T12:00:00') - 864e5).toLocaleDateString('de-DE')}) und mit allen Accounts in die History gespeichert.\n` : ''}Danach zählen Battles, Heatmap, Analyse und KvK-PvE nur noch ab dem neuen Start – das alte KvK wird oben zurückgesetzt.\n\nVorher prüfen: Stimmen die Werte in der History? „Laufendes KvK jetzt sichern“ setzt nichts zurück.`, { title: UI.t(`Neues KvK ${c} starten?`, `Start new KvK ${c}?`), ok: UI.t('KvK starten', 'Start KvK'), cancel: UI.t('Abbrechen', 'Cancel'), danger: true })) return; }
      b.disabled = true; msg.innerHTML = '<span class="text-slate-300">Speichere altes KvK …</span>';
      const prev = new Date(Date.parse(from + 'T12:00:00') - 864e5).toISOString().slice(0, 10), ed = (st.kvkEdit = st.kvkEdit || {});
      kbKvkPlan().filter(k => k.c !== c && k.live).forEach(k => { ed[k.c] = { ...(ed[k.c] || {}), to: prev }; });
      ed[c] = { ...(ed[c] || {}), from, to: undefined, n: n || undefined }; kbPlanMemo.sig = '';
      let saved = 0; try { const todo = kbHistTodo(false).filter(x => x.c !== c); if (todo.length) saved = await kbHistSave(todo); kbHist.rows = null; } catch (e) { msg.innerHTML = '<span class="text-red-300">History: ' + esc(e?.message || String(e)) + '</span>'; }
      const acc = (st.accKvk = st.accKvk || {}); [...kbMyIds()].forEach(id => { acc[id] = { ...(acc[id] || {}), kvk: c, start: from, map }; }); try { hmCfg(st).map = map; } catch {}
      { const ph = {}; KB_PH.forEach(([pk]) => { const v = g('ph_' + pk); if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) ph[pk] = v.slice(0, 16); }); if (st.nkScanEv?.length) { ph.ev = st.nkScanEv; st.nkScanEv = null; } if (Object.keys(ph).length) kbKvkPhSave(c, ph, map); else kbKvkMapSave(c, map); }
      st.per = { ...(st.per || {}), auto: 1, av: '' }; st.days = 'custom'; st.from = from; st.to = new Date().toISOString().slice(0, 10); st.pvpMode = 'field'; st.newKvkOpen = false; savePassive(); renderKampf();
      try { R.toast?.(`🆕 ${c} gestartet · ${saved} KvK-Zusammenfassung(en) in der History`); } catch {} }); }
  // ===== 📣 Feed: erreichte Abzeichen-Stufen werden automatisch gepostet (Tabelle rok_feed) =====
  var kbFeed = { rows: null, loading: false, err: '', t: 0 }, kbFeedBusy = false, kbFeedT = 0;
  function kbFeedCheck() {   // neue Stufen der eigenen Accounts erkennen und posten (beim ersten Mal nur merken, nichts posten)
    if (kbFeedBusy || Date.now() - kbFeedT < 20e3 || !RokAuth.userId?.()) return; kbFeedT = Date.now(); const st = kbSt(), seen = (st.badgeSeen = st.badgeSeen || {}), out = []; let ch = false;
    [...kbMyIds()].filter(id => !kbAdmIds.has(id) && kbCache.has(id)).forEach(id => { const B = kbAccBadges(id), was = seen[id]; const nm = (kbCache.get(id) || []).find(r => r.self_name)?.self_name || id;
      if (!was) { seen[id] = Object.fromEntries(B.map(b => [b.k, b.lv])); ch = true; return; }
      B.forEach(b => { if (b.lv > (was[b.k] || 0)) { out.push({ governor_id: +id, name: nm, badge: b.k, icon: b.ic, tier: b.one ? 0 : b.lv, title: b.title, value: String(b.f(b.v)).replace(/<[^>]+>/g, ''), descr: b.d }); was[b.k] = b.lv; ch = true; } }); });
    if (ch) savePassive(); if (!out.length) return; kbFeedBusy = true;
    (async () => { try { const db = RokAuth.db?.(); const r = await db.from('rok_feed').insert(out); if (r.error) throw r.error; kbFeed.rows = null; try { R.toast?.('📣 ' + out.map(o => o.icon + ' ' + o.title).join(' · ')); } catch {} } catch (e) { kbFeed.err = e?.message || String(e); } kbFeedBusy = false; })();
  }
  function kbFeedLoad() { if (kbFeed.loading || (kbFeed.rows && Date.now() - kbFeed.t < 60e3)) return; kbFeed.loading = true;
    (async () => { try { const db = RokAuth.db?.(); const r = await db.from('rok_feed').select('*').order('created_at', { ascending: false }).limit(150); if (r.error) throw r.error; kbFeed.rows = r.data || []; kbFeed.err = ''; }
      catch (e) { kbFeed.rows = []; kbFeed.err = e?.message || String(e); } kbFeed.loading = false; kbFeed.t = Date.now(); if (R.view === 'battles' && kbSt().page === 'feed') renderKampf(); })(); }
  // ältere Einträge haben noch „25 Tsd.“, „279,82 Mio.“ oder „7.293“ gespeichert → gleiche Schreibweise wie überall
  function kbFeedVal(v) { return String(v).replace(/^(\d{1,3})((?:\.\d{3})+)(?=$| )/, (_, a, b) => a + b.replace(/\./g, ',')).replace(/(\d),(\d{1,2})(?!\d)/, '$1.$2').replace(/\s?Tsd\./, 'K').replace(/\s?Mio\./, 'M').replace(/\s?Mrd\./, 'B'); }
  function kbFeedHtml(st) { kbFeedLoad(); const miss = /rok_feed|relation|does not exist|schema cache/i.test(kbFeed.err || ''), mine = new Set([...kbMyIds()]), f = st.feedMine, minT = +st.feedMin || 0;
    // Mindest-Stufe: 0 = alle · 2 = ab Silber · 3 = ab Gold · 4 = ab Platin · 5 = nur Diamant (Einzel-Erfolge zählen wie Gold, Kommandanten nach ihrer Stufe)
    // 8) Feed getrennt: PvP · PvE · Meilensteine (nach der Abzeichen-Kategorie)
    let CATM = null; try { CATM = new Map(kbBadges([], [], []).map(b => [b.k, b.cat])); } catch { CATM = new Map(); }
    const fgrp = (r) => { const c = CATM.get(r.badge) || ''; return c === 'pve' || c === 'res' ? 'pve' : c === 'meta' ? 'ms' : 'pvp'; }, fc = st.feedCat || 'all';
    const tierOf = (r) => r.tier ? +r.tier : 3, L = (kbFeed.rows || []).filter(r => (!f || mine.has(String(r.governor_id))) && tierOf(r) >= minT && (fc === 'all' || fgrp(r) === fc));
    const ago = (t) => { const m = Math.round((Date.now() - Date.parse(t)) / 6e4); return m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; };
    const dayOf = (t) => { const d = new Date(t), td = new Date(); const k = d.toDateString(); return k === td.toDateString() ? 'Heute' : k === new Date(td - 864e5).toDateString() ? 'Gestern' : d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }); };
    const G = []; L.forEach(r => { const d = dayOf(r.created_at); if (!G.length || G[G.length - 1].d !== d) G.push({ d, L: [] }); G[G.length - 1].L.push(r); });
    const seg = (attr, v, l, on) => `<button type="button" ${attr}="${v}" aria-pressed="${on}" class="seg-btn rounded-lg px-2 py-0.5 font-semibold">${l}</button>`;
    const row = (r) => { const t = !r.tier ? KB_ONE : KB_TIER5[r.tier - 1] || KB_TIER5[0];
      return `<div class="flex items-center gap-2.5 py-1.5 border-t border-ink-800/60 first:border-t-0"><span class="grid place-items-center w-8 h-8 rounded-full text-lg shrink-0" style="background:${t[2]}22;box-shadow:0 0 0 1.5px ${t[2]}">${esc(r.icon || '🏅')}</span>
        <div class="min-w-0 flex-1 text-sm leading-tight"><b translate="no">${esc(r.name || r.governor_id)}</b> <span class="text-slate-500">→</span> <b style="color:${t[2]}">${esc(r.title || r.badge)}</b> <span class="text-[11px]" style="color:${t[2]}">${t[0]} ${t[1]}</span><div class="text-[11px] text-slate-500 truncate">${esc(r.descr || '')}${r.value ? `: <b class="text-slate-300">${esc(kbFeedVal(r.value))}</b>` : ''}</div></div><span class="text-[11px] text-slate-500 shrink-0 tabular-nums">${ago(r.created_at)}</span></div>`; };
    return `<section class="panel rounded-2xl p-5 mt-4"><div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">📣 <span>Feed</span></h2>
      <div class="ml-auto flex flex-wrap gap-2"><div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 text-xs">${seg('data-kbfeedmin', 0, '<span>Alle</span>', !minT)}${seg('data-kbfeedmin', 2, '🥈 <span>ab Silber</span>', minT === 2)}${seg('data-kbfeedmin', 3, '🥇 <span>ab Gold</span>', minT === 3)}${seg('data-kbfeedmin', 4, '🏅 <span>ab Platin</span>', minT === 4)}${seg('data-kbfeedmin', 5, '💎 <span>Diamant</span>', minT === 5)}</div>
        <div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 text-xs">${seg('data-kbfeedcat', 'all', '<span>Alles</span>', fc === 'all')}${seg('data-kbfeedcat', 'pvp', '⚔️ PvP', fc === 'pvp')}${seg('data-kbfeedcat', 'pve', '🪓 PvE', fc === 'pve')}${seg('data-kbfeedcat', 'ms', '🏁 <span>Meilensteine</span>', fc === 'ms')}</div>
        <div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 text-xs">${seg('data-kbfeedf', 0, '<span>Alle Spieler</span>', !f)}${seg('data-kbfeedf', 1, '<span>Meine</span>', !!f)}</div></div></div>
      <p class="text-xs text-slate-400 mb-3">Neue Abzeichen-Stufen werden hier automatisch gepostet (ohne Pilot-Kämpfe). Oben wählst du, ab welcher Stufe Einträge angezeigt werden.</p>
      ${miss ? '<div class="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-xs text-amber-100 mb-3">⚠️ <span>Die Tabelle rok_feed fehlt noch – SQL v30 aus dem Chat ausführen.</span></div>' : ''}
      ${G.length ? G.map(g => `<div class="mb-3"><div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1"><span>${g.d}</span> <span class="text-slate-600">· ${g.L.length}</span></div><div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3">${g.L.map(row).join('')}</div></div>`).join('') : `<div class="text-sm text-slate-500 py-6 text-center">${kbFeed.loading ? 'Lädt …' : 'Noch keine Einträge.'}</div>`}</section>`; }
  function kbCmdGrid(B) {   // 🎯 Kommandanten: je Stufe 5 Kommandanten – einmal dagegen gekämpft = geschafft
    const C = B.filter(b => b.cat === 'cmd'); if (!C.length) return '';
    return `<div class="text-[11px] text-slate-500 mb-1.5">Einzel-Erfolge: Triff jeden dieser Kommandanten bei einem echten Gegner (mehrere Berichte gegen denselben Spieler). Seltene Kommandanten geben eine höhere Stufe.</div><div class="space-y-1.5">${[1, 2, 3, 4, 5].map(tier => { const L = C.filter(b => b.ctier === tier); if (!L.length) return ''; const t = KB_TIER5[tier - 1], got = L.filter(b => b.lv).length;
      return `<div class="flex flex-wrap items-center gap-2 rounded-xl border p-2" style="border-color:${t[2]}55;background:${t[2]}0d"><span class="w-24 text-xs font-semibold" style="color:${t[2]}">${t[0]} <span>${t[1]}</span> <span class="text-slate-500 font-normal">${got}/${L.length}</span></span>${L.map(b => { const r = b.lv && b.ref, who = r ? (r.enemy_name || r.enemy_player_id || '?') : '';
        return `<span class="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs ${b.lv ? '' : 'opacity-40 grayscale'}" style="${b.lv ? `box-shadow:0 0 0 1.5px ${t[2]}` : 'box-shadow:0 0 0 1px #334155'}" title="${esc(b.d)}">${hmHeroImg(b.n, 'w-7 h-7 rounded-md')}<span class="leading-tight"><span translate="no">${esc(b.n)}</span>${b.lv ? ' <span class="text-emerald-300">✔</span>' : ''}${r ? `<span class="block text-[10px] text-slate-400" translate="no">${esc(String(who))}</span>` : ''}</span></span>`; }).join('')}</div>`; }).join('')}</div>`;
  }
  // ===== 🎖️ Abzeichen (5 Stufen) – nur eigene Kämpfe, Pilot-Kämpfe zählen nicht =====
  var KB_ONE = ['✅', 'Erreicht', '#f5c542'];
  var KB_CMD = [[1, 'liu', 'Liu Che'], [1, 'huo', 'Huo Qubing'], [1, 'attila', 'Attila'], [1, 'gajah', 'Gajah Mada'], [1, 'alp', 'Alp Arslan'],
    [2, 'scipio', 'Scipio Africanus'], [2, 'nevsky', 'Alexander Nevsky'], [2, 'philip', 'Philip II'], [2, 'joan', 'Joan of Arc'], [2, 'cm', 'Charles Martel'],
    [3, 'beli', 'Belisarius'], [3, 'alex', 'Alexander the Great'], [3, 'shajar', 'Shajar al-Durr'], [3, 'ragnar', 'Ragnar Lodbrok'], [3, 'archimedes', 'Archimedes'],
    [4, 'guan', 'Guan Yu'], [4, 'mina', 'Minamoto no Yoshitsune'], [4, 'aethel', 'Æthelflæd'], [4, 'seondeok', 'Seondeok'], [4, 'thutmose', 'Thutmose III'],
    [5, 'const', 'Constantine the Great'], [5, 'boudica', 'Boudica'], [5, 'richard', 'Richard I'], [5, 'mulan', 'Mulan'], [5, 'trajan', 'Trajan']];   // [Stufe 1–5 (Bronze … Diamant), Icon-ID, Name] – weitere hier ergänzen
  var KB_TIER5 = [['🥉', 'Bronze', '#d08b4f'], ['🥈', 'Silber', '#cbd5e1'], ['🥇', 'Gold', '#f5c542'], ['🏅', 'Platin', '#a5b4fc'], ['💎', 'Diamant', '#67e8f9']];
  function kbBadges(R, MR, ALL) {   // R = PvP-Kämpfe zeitlich sortiert, MR = PvP inkl. Rally/Garnison (für Verdienst/Tote), ALL = alle eigenen Kämpfe inkl. PvE (für PvE-Ziele, Teleports)
    const T = R.map(r => Date.parse(r.battle_start)); let best10 = 0;
    for (let i = 0, j = 0, sum = 0; i < R.length; i++) { sum += +R[i].kill_points || 0; while (T[i] - T[j] > 10 * 6e4) { sum -= +R[j].kill_points || 0; j++; } if (sum > best10) best10 = sum; }
    const S = new Map(); R.forEach(r => { const k = String(r.parent_id || r.mail_id); S.set(k, (S.get(k) || 0) + (+r.kill_points || 0)); }); let bigS = Math.max(0, ...S.values());
    { const G = new Map(), me = new Set(MR.map(r => String(r.player_id))); MR.filter(r => +r.group_size > 1).forEach(r => { const k = String(r.parent_id || r.mail_id); G.set(k, (G.get(k) || 0) + (+r.kill_points || 0)); });   // Rally/Garnison: KP der ganzen Gruppe zählen
      (kxRally || []).forEach(r => { if (r.is_pvp && me.has(String(r.player_id)) && !kbIsAoo(r)) bigS = Math.max(bigS, +r.group_kill_points || 0); }); G.forEach(v => { bigS = Math.max(bigS, v); }); }
    const dayKp = new Map(), dayAcc = new Map(); R.forEach((r, i) => { const d = (r.battle_start || '').slice(0, 10); dayKp.set(d, (dayKp.get(d) || 0) + (+r.kill_points || 0)); });
    MR.forEach(r => { const d = (r.battle_start || '').slice(0, 10); dayAcc.set(d, (dayAcc.get(d) || 0) + (+r.acclaim || 0)); });
    const SS = []; { let cur = null; R.forEach((r, i) => { const t = T[i]; if (!cur || t - cur.b > 45 * 6e4) { cur = { a: t, b: t, rows: [] }; SS.push(cur); } cur.b = t; cur.rows.push(r); }); }
    const bestTrade = Math.max(0, ...SS.map(x => anaSum(x.rows)).filter(w => w.kp >= 1e6).map(w => w.kpt === Infinity ? 99 : w.kpt || 0));
    const longSess = Math.max(0, ...SS.map(x => (x.b - x.a) / 36e5)), night = T.filter(t => new Date(t).getHours() < 2).length, big = R.filter(r => (+r.enemy_severe || 0) + (+r.enemy_dead || 0) >= 1e4).length;
    const deads = MR.reduce((a, r) => a + (+r.self_dead || 0), 0);
    // Battle Streaks (ein Bericht mit mehreren Gegnern = parent_id): Trade pro Streak
    const ST = new Map(); R.forEach(r => { const k = String(r.parent_id || r.mail_id), o = ST.get(k) || { kp: 0, ek: 0 }; o.kp += +r.kill_points || 0; o.ek += +r.enemy_kill_points || 0; ST.set(k, o); });
    let snip = 0, ouch = 0; ST.forEach(o => { if (o.kp >= 1e6 && o.kp >= 5 * Math.max(1, o.ek)) snip++; if (o.ek >= 1e6 && o.ek >= 5 * Math.max(1, o.kp)) ouch++; });
    const maxRep = Math.max(0, ...R.map(r => +r.kill_points || 0)), foes = new Set(R.map(r => String(r.enemy_player_id || r.enemy_name || '')).filter(Boolean)).size;
    let unb = 0; { let run = 0; R.forEach(r => { const kp = +r.kill_points || 0, ek = +r.enemy_kill_points || 0; if (kp < 5e5 && ek < 5e5) return; if (kp >= ek) { run++; unb = Math.max(unb, run); } else run = 0; }); }
    const L = [
      ['⚡', 'blitz', 'Blitzkrieg', 'Mach so viele KP wie möglich innerhalb von 10 Minuten', best10, [1e7, 2e7, 3e7, 4e7, 5e7], short, ['Blitzkrieg', 'Silberner Blitz', 'Goldener Blitz', 'Platin-Blitz', 'Diamant-Blitz']],
      ['🔁', 'trade', 'Trader', 'Bester KP-Trade in einer Schlacht (Pause unter 45 min), ab 1 Mio. KP', bestTrade, [2, 4, 6, 8, 10], v => v >= 99 ? '∞' : dec(v, 1) + ' : 1'],
      ['💥', 'flex', 'Flex-König', 'KP in einem einzigen Battle Streak, einer Rally oder Garnison (bei Rally/Garnison zählen die KP der ganzen Gruppe)', bigS, [2e6, 2.5e7, 1e8, 2.5e8, 5e8], short],
      ['📅', 'day', 'Tageskönig', 'KP an einem einzigen Tag', Math.max(0, ...dayKp.values()), [2e7, 5e7, 1e8, 2.5e8, 5e8], short],
      ['🎖️', 'acc', 'Ruhmesjäger', 'Verdienst (Acclaim) an einem einzigen Tag', Math.max(0, ...dayAcc.values()), [1e5, 2.5e5, 5e5, 1e6, 2e6], short],
      ['💀', 'dead', 'Blutzoll', 'Eigene tote Truppen im gewählten Zeitraum', deads, [5e5, 1e6, 1.5e6, 2e6, 3e6], short],
      ['⏱️', 'mara', 'Marathon', 'Längste Schlacht am Stück (keine Pause über 45 min)', longSess, [1, 2, 4, 6, 8], v => dec(v, 1) + ' h'],
      ['🦉', 'owl', 'Nachteule', 'Kämpfe zwischen 0 und 2 Uhr nachts', night, [100, 500, 1000, 2500, 5000], fmt],
      ['🌙', 'nshift', 'Nachtschicht', 'Selbst gespielte Kämpfe zwischen 3 und 5 Uhr', T.filter(t => { const h = new Date(t).getHours(); return h >= 3 && h < 5; }).length, [50, 100, 250, 500, 1000], fmt],
      ['🌅', 'early', 'Frühaufsteher', 'Kämpfe zwischen 7 und 9 Uhr morgens', T.filter(t => { const h = new Date(t).getHours(); return h >= 7 && h < 9; }).length, [100, 500, 1000, 2500, 5000], fmt],
      ['🎯', 'sniper', 'Scharfschütze', 'Battle Streaks mit mindestens 1 Mio. KP und KP-Trade 5 : 1 oder besser', snip, [10, 50, 100, 250, 500], fmt],
      ['🤕', 'ouch', 'Mach lieber mal Pause', 'Battle Streaks, in denen der Gegner 1 Mio.+ KP macht und du 1 : 5 oder schlechter tradest', ouch, [5, 10, 25, 50, 100], fmt],
      ['🗡️', 'regi', 'Königsmörder', 'Höchste KP in einem einzelnen Kampfbericht', maxRep, [2e6, 5e6, 7e6, 1e7, 1.5e7], short],
      ['🔍', 'hunt', 'Kopfgeldjäger', 'Gegen so viele verschiedene Spieler kämpfen', foes, [20, 30, 50, 100, 200], fmt],
      ['🧱', 'unb', 'Unbesiegt', 'Kampfberichte hintereinander mit KP-Trade 1 : 1 oder besser (nur Berichte ab 500K KP zählen)', unb, [5, 10, 20, 30, 50], fmt],
      ['🌋', 'big', 'Großschlag', 'Kämpfe, in denen der Gegner 10.000+ Truppen verliert (tot oder schwer verwundet)', big, [10, 50, 100, 250, 500], fmt]];
    if (ALL) {   // PvE-Ziele fürs KvK, Teleports, Einzel-Erfolge
      const A2 = ALL.filter(r => !kbPilotRow(r) && !kbIsAoo(r)).map(r => [Date.parse(r.battle_start || ''), r]).filter(x => x[0]).sort((a, b) => a[0] - b[0]), cat = (r) => r.is_pvp ? '' : kbCatOf(r.npc_btype, r.group_size);
      const pids = new Set(ALL.map(r => String(r.player_id))), barb = (() => { const sn = new Set(); return A2.filter(([, r]) => { if (cat(r) !== 'barb' || +r.group_size > 1 || !kbDefeated(r)) return false; const k = r.mail_id + '|' + r.opponent_id; if (sn.has(k)) return false; sn.add(k); return true; }); })();   // nur echte Barbaren (Typ 1), nur besiegte, jeder nur einmal
      const kar = A2.filter(([, r]) => cat(r) === 'kahar').length;   // Kahar = Typ 41
      const fort = A2.filter(([, r]) => !r.is_pvp && +r.group_size > 1).length + (kxRally || []).filter(r => !r.is_pvp && pids.has(String(r.player_id))).length;   // Forts = PvE-Rallys
      let chain = 0; { const last = new Map(); barb.filter(([, r]) => !(+r.group_size > 1)).forEach(([t, r]) => { const k = kbMarchOf(r), c = last.get(k); if (c && t - c.t <= 5 * 6e4) { c.n++; c.t = t; } else last.set(k, { n: 1, t }); chain = Math.max(chain, last.get(k).n); }); }
      let tp = 0, far = 0, lc = null; A2.forEach(([, r]) => { if (r.city_x == null) return; const x = +r.city_x / 6, y = +r.city_y / 6; if (lc) { const d = Math.hypot(x - lc[0], y - lc[1]); if (d > 10) { tp++; far = Math.max(far, d); } } lc = [x, y]; });
      const cityHit = A2.some(([, r]) => r.is_pvp && !r.joined && r.city_x != null && r.pos_x != null && Math.hypot(+r.pos_x - +r.city_x, +r.pos_y - +r.city_y) <= 18 && !(+r.group_size > 1 && r.self_role === 'att'));
      L.push(['🌀', 'tp', 'Teleporter', 'Teleportiere deine Stadt (zählt ab 10 Feldern)', tp, [5, 10, 15, 20, 30], fmt],
        ['🪓', 'barb', 'Barbarenjäger', 'Besiege Barbaren (nur normale Barbaren, keine Forts/Kahar)', barb.length, [500, 1000, 5000, 10000, 20000], fmt],
        ['⛓️', 'chain', 'Kettenmeister', 'Längste Kette besiegter Barbaren mit demselben Marsch, höchstens 5 min Pause (keine Forts/Kahar)', chain, [3, 5, 7, 10, 15], v => v + '×'],
        ['🏯', 'fort', 'Fortbrecher', 'Zerstöre Barbaren-Forts (Rallys auf Forts zählen)', fort, [50, 100, 150, 200, 500], fmt],
        ['👹', 'kar', 'Kahar-Jäger', 'Besiege Kahar den Verborgenen (nur im KvK)', kar, [10, 20, 50, 100, 200], fmt],
        ['🏰', 'city', 'Belagert', 'Einzel-Erfolg: Deine Stadt wird angegriffen', cityHit ? 1 : 0, [1], v => v ? '✔' : '–', null, true],
        ['🚀', 'far', 'Fernreise', 'Einzel-Erfolg: Teleportiere deine Stadt über 300 Felder weit', far, [300], v => fmt(Math.round(v)) + ' <span>Felder</span>', null, true]);
    }
    // 🌾 Ressourcen (aus den Sammel-Mails) + Heilkosten (aus den PvP-Kämpfen)
    { const P = new Set(ALL.map(r => String(r.player_id))); let res = 0, gem = 0; (typeof rsRows !== 'undefined' && rsRows || []).forEach(x => { if (!P.has(String(x.pid))) return; if (+x.type === 5) gem += +x.val || 0; else if (+x.type >= 1 && +x.type <= 4) res += +x.val || 0; });
      const hc = kbHealCost(MR).tot;
      L.push(['🌾', 'resg', 'Rohstoff-Sammler', 'Sammle Ressourcen (Nahrung, Holz, Stein, Gold) auf der Karte', res, [5e7, 2e8, 5e8, 7.5e8, 1e9], short, null, null, 'res'],
        ['💎', 'gems', 'Edelstein-Farmer', 'Sammle Edelsteine aus Edelstein-Minen (Bronze = 2.000)', gem, [2e3, 5e3, 1e4, 2.5e4, 5e4], short, null, null, 'res'],
        ['🩹', 'healc', 'Lazarett-Rechnung', 'Ressourcen, die das Heilen deiner schwer verwundeten Truppen kostet', hc, [1e8, 5e8, 1e9, 5e9, 1e10], short, null, null, 'res']); }
    // ⚔️ Kommandanten-Bereich: Kämpfe gegen bestimmte Kommandanten (Haupt- oder Zweitkommandant)
    const enN = new Map(); R.forEach(r => { const k = String(r.enemy_player_id || r.enemy_name || ''); if (k) enN.set(k, (enN.get(k) || 0) + 1); });   // echter Gegner = mehrere Berichte gegen denselben Spieler und nicht die eigene Allianz
    const seenH = new Map(); R.forEach(r => { const k = String(r.enemy_player_id || r.enemy_name || ''); if (!k || (enN.get(k) || 0) < 2 || (r.enemy_alliance && r.enemy_alliance === r.self_alliance)) return; [r.enemy_hero1, r.enemy_hero2].forEach(x => { const a = hmIconId(x); if (a && !seenH.has(a)) seenH.set(a, r); }); });   // erster Kampf gegen den Kommandanten   // Einzel-Erfolg: einmal gegen den Kommandanten gekämpft
    KB_CMD.forEach(([tier, slug, hn]) => L.push(['⚔️', 'cmd_' + slug, hn, 'Einzel-Erfolg: Triff ' + hn + ' bei einem echten Gegner', seenH.has(slug) ? 1 : 0, [1], v => v ? '✔' : '–', null, tier, 'cmd', seenH.get(slug) || null]));
    const out = L.map(([ic, k, n, d, v, steps, f, names, one, cat, ref]) => { const lv = steps.filter(x => v >= x).length, ct = typeof one === 'number' ? KB_TIER5[one - 1] : KB_ONE;   // Kommandanten: Einzel-Erfolg mit fester Stufenfarbe
      return { ic, k, n, d, v, steps, f, names, lv, ref: ref || null, one: !!one, ctier: typeof one === 'number' ? one : 0, cat: cat || (k === 'far' ? 'pve' : one ? 'one' : ['tp', 'barb', 'chain', 'fort', 'kar'].includes(k) ? 'pve' : 'fight'), t: lv ? (one ? ct : KB_TIER5[lv - 1]) : null, title: lv ? (names ? names[lv - 1] : n) : n }; });
    // 🏆 Meta-Erfolge: zählen die anderen Abzeichen
    const got = out.filter(b => b.lv > 0).length, dia = out.filter(b => !b.one && b.lv >= 5).length;
    [['🏅', 'meta', 'Sammler', 'erreichte Abzeichen', got, [5, 10, 20, 30, 40]], ['💎', 'metad', 'Diamant-Sammler', 'Abzeichen auf Diamant', dia, [1, 3, 5, 10, 15]]].forEach(([ic, k, n, d, v, steps]) => { const lv = steps.filter(x => v >= x).length; out.push({ ic, k, n, d, v, steps, f: fmt, lv, one: false, cat: 'meta', t: lv ? KB_TIER5[lv - 1] : null, title: n }); });
    return out;
  }
  var kbBadgeMemo = new Map();
  function kbAccBadges(id) {   // Abzeichen eines Accounts aus den geladenen Kämpfen (ohne Pilot, ohne Ark of Osiris)
    const rows = kbCache.get(String(id)); if (!rows || !rows.length) return []; const sig = rows.length + '|' + (rows[0]?.battle_start || '') + '|' + (typeof rsRows !== 'undefined' && rsRows ? rsRows.length : 0), m = kbBadgeMemo.get(String(id)); if (m && m.sig === sig) return m.v;
    const MR = rows.filter(r => kbIsPvp(r) && !kbIsAoo(r) && !kbPilotRow(r)), R = MR.filter(r => !(+r.group_size > 1)).sort((a, b) => Date.parse(a.battle_start) - Date.parse(b.battle_start));
    const v = kbBadges(R, MR, rows).filter(b => b.lv > 0); kbBadgeMemo.set(String(id), { sig, v }); return v;
  }
  // Abzeichen neben dem Namen: du wählst EINS aus (Achievements → 📌). Klick darauf zeigt allen (auch Freunden) alle Abzeichen.
  var kbRemoteB = new Map(), kbRemoteBusy = false, kbRemoteWant = new Set(), kbBSync = 0;
  var kbBDataMemo = new Map();
  function kbBadgeData(id) { id = String(id); if (kbCache.has(id) && kbCache.get(id).length) { const B = kbAccBadges(id), pk = (kbSt().badgePick || {})[id] || '', mm = kbBDataMemo.get(id); if (mm && mm.B === B) return { pick: pk, all: mm.all };
      const all = B.map(b => ({ k: b.k, ic: b.ic, t: b.title, tier: b.one ? (b.ctier || 0) : b.lv, v: String(b.f(b.v)).replace(/<[^>]+>/g, ''), d: b.d, cat: b.cat })); kbBDataMemo.set(id, { B, all }); return { pick: pk, all }; }
    const r = kbRemoteB.get(id); if (r) return r; kbRemoteWant.add(id); kbRemoteLoad(); return null; }
  function kbRemoteLoad() { if (kbRemoteBusy || !kbRemoteWant.size) return; kbRemoteBusy = true; const ids = [...kbRemoteWant].filter(x => !kbRemoteB.has(x)).slice(0, 100); kbRemoteWant.clear(); if (!ids.length) { kbRemoteBusy = false; return; }
    (async () => { try { const r = await RokAuth.db().from('rok_badges').select('governor_id,pick,data').in('governor_id', ids.map(Number)); (r.data || []).forEach(x => kbRemoteB.set(String(x.governor_id), { pick: x.pick || '', all: x.data || [] })); ids.forEach(x => { if (!kbRemoteB.has(x)) kbRemoteB.set(x, { pick: '', all: [] }); }); } catch { ids.forEach(x => kbRemoteB.set(x, { pick: '', all: [] })); }
      kbRemoteBusy = false; if (R.view === 'battles') renderKampf(); })(); }
  function kbBadgeSync() {   // eigene Auswahl + Liste für Freunde speichern (höchstens alle 2 min)
    if (Date.now() - kbBSync < 12e4 || !RokAuth.userId?.()) return; kbBSync = Date.now(); const ids = [...kbMyIds()].filter(id => !kbAdmIds.has(id) && kbCache.get(id)?.length); if (!ids.length) return;
    const rows = ids.map(id => { const d = kbBadgeData(id); return { governor_id: +id, user_id: RokAuth.userId(), pick: d.pick || null, data: d.all, updated_at: new Date().toISOString() }; });
    RokAuth.db().from('rok_badges').upsert(rows, { onConflict: 'governor_id' }).then(() => {}, () => {}); }
  function kbBadgeIcons(id) { const d = kbBadgeData(id); if (!d || !d.all.length) return ''; const got = d.all;
    let b = d.pick ? got.find(x => x.k === d.pick) : null; if (!b) b = got.filter(x => x.cat !== 'meta' && x.cat !== 'cmd').sort((x, y) => (y.tier || 0) - (x.tier || 0))[0]; if (!b) return '';
    const t = !b.tier ? KB_ONE : KB_TIER5[b.tier - 1] || KB_ONE;
    return `<span role="button" tabindex="0" data-kbbadges="${esc(id)}" class="inline-grid place-items-center w-6 h-6 rounded-full text-[13px] leading-none ml-1 cursor-pointer hover:scale-110 transition" style="background:${t[2]}26;box-shadow:0 0 0 1.5px ${t[2]}" title="${esc(b.t)} (${t[1]}) · ${esc(b.d)}: ${esc(b.v)} – klicken: alle Abzeichen">${b.ic}</span>`; }
  function kbBadgeModal(id) { document.getElementById('kbBadgeDlg')?.remove(); const d = kbBadgeData(id) || { all: [] }, name = (kbCache.get(String(id)) || []).find(r => r.self_name)?.self_name || hmPName?.(String(id)) || id;
    const got = d.all.slice(), dlg = document.createElement('div'); dlg.id = 'kbBadgeDlg'; dlg.className = 'fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm grid place-items-center p-3';
    dlg.innerHTML = `<div class="panel rounded-2xl w-full max-w-2xl p-4 border border-gold-500/40 max-h-[90vh] overflow-y-auto"><div class="flex items-center gap-2 mb-3"><h2 class="font-display text-lg text-gold-200" translate="no">🏆 ${esc(name)}</h2><span class="text-xs text-slate-400">${got.length} <span>Abzeichen</span></span><button type="button" data-x class="ml-auto text-xl text-slate-400 hover:text-white">✕</button></div>
      ${got.length ? `<div class="grid sm:grid-cols-2 gap-1.5">${got.sort((a, b) => (b.tier || 0) - (a.tier || 0)).map(b => { const t = b.tier ? KB_TIER5[b.tier - 1] : KB_ONE; return `<div class="flex items-center gap-2 rounded-xl border px-2 py-1.5" style="border-color:${t[2]}77;background:${t[2]}12"><span class="text-xl">${b.ic}</span><div class="min-w-0"><div class="text-sm font-semibold" style="color:${t[2]}">${esc(b.t)} <span class="text-[10px]">${t[0]}</span></div><div class="text-[10px] text-slate-400 truncate">${esc(b.d)}: <b class="text-slate-200">${esc(b.v)}</b></div></div>${d.pick === b.k ? '<span class="ml-auto text-xs">📌</span>' : ''}</div>`; }).join('')}</div>` : '<div class="text-sm text-slate-500">Noch keine Abzeichen.</div>'}</div>`;
    dlg.onclick = (e) => { if (e.target === dlg || e.target.closest('[data-x]')) dlg.remove(); }; document.body.appendChild(dlg); }

  // ===== 🕹️ Pilot: Kämpfe, die ich für andere gesteuert habe – und die andere für mich gesteuert haben (Spalte pilot_gov kommt aus der App) =====
  var kbPilot = { key: '', mine: null, forMe: null, loading: false, err: '' };
  // Sitzungs-Summe → „Pseudo-Zeilen“ (PvP + PvE) mit Gewicht _n, damit die Pilot-Seite wie mit echten Kämpfen rechnen kann
  function kbPilotSessRows(L) { const out = []; (L || []).forEach(s => { const base = { player_id: s.player_id, self_name: s.self_name, pilot_gov: s.pilot_gov, pilot_name: s.pilot_name, battle_start: s.a, battle_end: s.b, _b: Date.parse(s.b), server_id: s.server_id, map_role: s.map_role, _sum: 1 };
      if (+s.n_pvp > 0) out.push({ ...base, is_pvp: true, _n: +s.n_pvp, kill_points: +s.kp || 0, enemy_kill_points: +s.ekp || 0, acclaim: +s.acc || 0, self_dead: +s.s_dead || 0, self_severe: +s.s_sev || 0, enemy_dead: +s.e_dead || 0, enemy_severe: +s.e_sev || 0, _pos: Array.isArray(s.pos) ? s.pos : [] });
      if (+s.n_pve > 0) out.push({ ...base, is_pvp: false, _n: +s.n_pve, acclaim: +s.n_pvp > 0 ? 0 : +s.acc || 0 }); }); return out; }
  function kbPilotLoad(force) {
    const me = kbProfileId(), ids = [...kbMyIds()], key = me + '|' + ids.join(','); if (kbPilot.loading || (!force && kbPilot.key === key && kbPilot.mine)) return; kbPilot.loading = true;
    const cols = 'player_id,self_name,pilot_gov,pilot_name,battle_start,battle_end,is_pvp,kill_points,enemy_kill_points,enemy_severe,enemy_dead,self_severe,self_dead,acclaim,mail_id,opponent_id,npc_btype,group_size,server_id,map_role,pos_x,pos_y';
    (async () => { try { const db = RokAuth.db?.(); if (!db) throw new Error('offline');
        // 12/2026: früher max. 20.000 Zeilen (neueste zuerst) → viele Kämpfe eines Accounts (z. B. Dane) haben die anderen verdrängt.
        // Jetzt: erst zählen, dann alle Seiten (bis 150.000) in 6er-Paketen parallel laden.
        const all = async (mk) => { const c = await mk(true); if (c.error) throw c.error; const n = Math.min(c.count || 0, 150000), P = [];
          for (let p = 0; p * 1000 < n; p++) P.push(p); let out = [];
          for (let i = 0; i < P.length; i += 6) { const rs = await Promise.all(P.slice(i, i + 6).map(p => mk().range(p * 1000, p * 1000 + 999))); for (const r of rs) { if (r.error) throw r.error; out = out.concat(r.data || []); } }
          return out; };
        // 📦 Zwischenspeicher: abgeschlossene Tage kommen als Sitzungs-Summen aus rok_pilot_sess, nur HEUTE wird live aus rok_battles geladen.
        //    Fehlt die Tabelle noch (SQL nicht ausgeführt), wird wie früher alles aus rok_battles geladen.
        let cut = null, S1 = [], S2 = [];
        try { const rf = await db.rpc('rok_pilot_sess_refresh'); if (rf.error) throw rf.error;
          const qs = (f) => all((h) => f(h ? db.from('rok_pilot_sess').select('a', { count: 'exact', head: true }) : db.from('rok_pilot_sess').select('*').order('a', { ascending: false }).order('player_id')));
          S1 = me ? await qs(b => b.eq('pilot_gov', +me)) : []; S2 = ids.length ? await qs(b => b.in('player_id', ids)) : [];
          const d0 = new Date(); d0.setHours(0, 0, 0, 0); cut = d0.toISOString(); } catch (e) { console.warn('Pilot-Zwischenspeicher fehlt – lade alles', e?.message || e); cut = null; S1 = []; S2 = []; }
        const q = (head, f) => { let b = head ? db.from('rok_battles').select('mail_id', { count: 'exact', head: true }) : db.from('rok_battles').select(cols); if (cut) b = b.gte('battle_start', cut); return f(b); };
        const mine = (me ? await all((h) => q(h, b => { b = b.eq('pilot_gov', +me); return h ? b : b.order('battle_start', { ascending: false }).order('mail_id').order('opponent_id'); })) : []).concat(kbPilotSessRows(S1));
        const forMe = (ids.length ? await all((h) => q(h, b => { b = b.in('player_id', ids).not('pilot_gov', 'is', null); return h ? b : b.order('battle_start', { ascending: false }).order('mail_id').order('opponent_id'); })) : []).concat(kbPilotSessRows(S2));
        kbPilot = { key, mine, forMe: forMe.filter(r => String(r.pilot_gov) !== me), loading: false, err: '' }; }
      catch (e) { kbPilot = { key, mine: [], forMe: [], loading: false, err: e?.message || String(e) }; }
      if (R.view === 'battles' && kbSt().page === 'pilot') renderKampf(); })();
  }
  // ================= 💎 KvK-PvE: Barbaren + Kristall-Karuak im laufenden KvK (Kristall-Gewinn) =================
  function kbCrystal(r) { return +r.item_type === 1 && +r.item_id === 9 ? +r.amount || 0 : 0; }
  // ❗ Kleine Erklärungen: gelbes „!“ neben einem Wert, Antippen öffnet den Text (geht auch am Handy, dort gibt es kein Drüberfahren)
  var KB_INFO = { trade: ["Trade", "Wie viele Gegner du ausschaltest für die Truppen, die du selbst verlierst. Gezählt werden Tote und Schwerverwundete – Leichtverwundete nicht, die kommen von allein zurück. 100 % = gleich viel. 171 % = für 100 eigene Truppen nimmst du 171 vom Gegner raus."], kpt: ["KP-Trade", "Deine Kill Points geteilt durch die Kill Points, die der Gegner an dir gemacht hat. 1,63 : 1 = für jeden Punkt, den du verschenkst, bekommst du 1,63. Meist fast gleich wie der Trade. Ein Unterschied entsteht, wenn du auf kleinere Truppen-Stufen triffst, denn die geben weniger Punkte."], svt: ["Nur Schwerverwundete", "Wie der Trade, aber ohne Tote: nur die Truppen, die ins Lazarett mussten. In Rallys und Garnisonen meldet das Spiel die Schwerverwundeten des Gegners nicht einzeln, deshalb zählen diese Kämpfe hier nicht mit."], heal1m: ["Heilen für 1 Mio. KP", "So viele eigene Truppen landen im Lazarett, während du 1 Million Kill Points machst. Je kleiner, desto billiger kämpfst du. Gut, um Märsche oder KvKs zu vergleichen."], apbud: ["AP-Budget", "So viele AP bekommst du an einem Tag von allein: Regeneration, Gratis-AP und die Quellen, die du unter „Passive Income“ eingeschaltet hast. Was du für Rüstungen brauchst, ist abgezogen, wenn „ohne Rüstungen“ dabeisteht."], apused: ["AP verbraucht", "Barbaren: 50 AP für den ersten, jeder weitere in derselben Kette 2 weniger, mindestens 40. Forts: 150 AP. Kahar: 150 AP je Angriff. Eigene Werte kannst du unten bei „AP-Einstellungen“ eintragen."], apeff: ["Genutzt", "Verbrauchte AP geteilt durch die AP, die du in der Zeit bekommen hast (ohne Rüstungen). 100 % = nichts verschenkt."], apmiss: ["Verpasste AP", "AP, die du bekommen, aber nicht für Barbaren oder Forts benutzt hast. Ist die Leiste voll, kommen keine neuen dazu – die sind weg."], apbal: ["AP-Trade", "Oben, was du ausgibst. Unten, was dafür als AP wieder zurückkommt: AP-Tränke aus Fort-Belohnungen (50 AP), aus Baulurs (100 AP) und die Allianz-Truhe (7.500 AP pro Woche, nur in Wochen mit Forts). 40 % heißt: von 100 AP kommen 40 zurück. Die Regeneration zählt hier nicht mit, die bekommst du auch ohne zu spielen."], ap1k: ["Was bringen 1.000 AP?", "Deine echte Beute geteilt durch die AP, die du dafür ausgegeben hast. So siehst du, was sich mehr lohnt. Bei Forts zählen nur die, deren Belohnungs-Mail angekommen ist."], fback: ["AP zurück aus Forts", "AP-Tränke (je 50 AP) aus den Belohnungs-Mails der Forts. Fehlt eine Mail, fehlt auch der Trank – der echte Wert ist dann etwas höher."], fchest: ["AP Allianz-Truhe", "Die wöchentliche Truhe der Allianz für Forts: 7.500 AP. Sie zählt nur in Wochen, in denen du Forts gemacht hast."], fret: ["Zurückbekommen", "AP aus Tränken und Truhe geteilt durch die AP, die du für Forts ausgegeben hast. Über 100 % heißt: Forts bringen dir mehr AP, als sie kosten."] };
  var KB_INFO_L = {"AP-Budget": "apbud", "AP verbraucht": "apused", "Genutzt": "apeff", "Verpasste AP": "apmiss", "AP zurück (Forts)": "fback", "AP Allianz-Truhe": "fchest", "Zurückbekommen": "fret", "Trade": "trade", "KP-Trade": "kpt"};   // Kachel-Name → Erklärung
  function kbI(k) { return KB_INFO[k] ? `<button type="button" class="kbi" data-kbinfo="${k}" aria-label="Erklärung" title="Erklärung">!</button>` : ''; }
  try {
    const css = document.createElement('style'); css.textContent = '.kbi{display:inline-grid;place-items:center;width:15px;height:15px;margin-left:5px;border-radius:99px;border:1px solid rgba(245,197,66,.6);color:#f5c542;background:rgba(245,197,66,.08);font:700 10px/1 system-ui,sans-serif;vertical-align:1px;cursor:pointer;position:relative;flex:none}.kbi::after{content:"";position:absolute;inset:-11px}.kbi:hover,.kbi[aria-expanded=true]{background:#f5c542;color:#07090f}.kbi-pop{position:fixed;z-index:9999;max-width:min(320px,calc(100vw - 24px));padding:12px 14px;border-radius:12px;border:1px solid rgba(245,197,66,.55);background:#0f1422;color:#cbd5e1;font-size:13px;line-height:1.5;box-shadow:0 14px 40px rgba(0,0,0,.6)}.kbi-pop b{display:block;color:#f5c542;margin-bottom:3px}'; document.head.appendChild(css);
    let pop = null, own = null; const zu = () => { pop?.remove(); own?.setAttribute('aria-expanded', 'false'); pop = own = null; };
    document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-kbinfo]'); if (!b) { if (pop && !pop.contains(e.target)) zu(); return; }
      e.preventDefault(); e.stopPropagation(); const same = b === own; zu(); const I = KB_INFO[b.dataset.kbinfo]; if (same || !I) return;
      own = b; b.setAttribute('aria-expanded', 'true'); pop = document.createElement('div'); pop.className = 'kbi-pop'; pop.setAttribute('role', 'note'); pop.innerHTML = `<b>${I[0]}</b><span>${I[1]}</span>`; document.body.appendChild(pop);
      const r = b.getBoundingClientRect(); requestAnimationFrame(() => { if (!pop) return; const w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px'; pop.style.top = (r.bottom + 10 + h < innerHeight ? r.bottom + 10 : Math.max(12, r.top - h - 10)) + 'px'; }); }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') zu(); }); addEventListener('scroll', (e) => { if (pop && !pop.contains(e.target)) zu(); }, true);
  } catch {}
  function kbPveTile(i, l, v, sub, c) { return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5"><div class="text-[11px] text-slate-400">${i} <span>${l}</span>${kbI(KB_INFO_L[l])}</div><div class="text-xl font-bold tabular-nums" style="color:${c || '#e2e8f0'}">${v}</div>${sub ? `<div class="text-[10px] text-slate-500 mt-0.5">${sub}</div>` : ''}</div>`; }
  function kbKvkLast() { const s = kbKvkPlanShown(); return s[s.length - 1] || kbKvkPlan()[0] || null; }   // laufendes oder gewähltes KvK, sonst das letzte
  function kbKvkCry(rows, loot) {   // Kristalle im KvK nach Herkunft – dieselbe Rechnung für alle Kacheln (jeder Kahar = 45.000)
    const o = { barb: 0, fort: 0, kahar: kbTargets(rows, 'kahar') * KB_KAHAR_CRY, tot: 0 }; loot.forEach(r => { const c = kxLootCat(r); if (c === 'barb' || c === 'ckaruak') o.barb += kbCrystal(r); else if (c === 'fort') o.fort += kbCrystal(r); }); o.tot = o.barb + o.fort + o.kahar; return o; }
  // 🔗 Für die Seite 🔬 Crystal Tech: Kristalle im laufenden KvK deines Mains (dieselbe Rechnung wie KvK-PvE) – lädt fehlende Daten selbst nach
  window.RokKvkCrystals = async function () {
    const acc = kbProfileId(); if (!acc) return { err: 'noid' };
    const db = RokAuth.db?.(); if (!db) return { err: 'offline' };
    const warte = async (f) => { for (let i = 0; i < 240 && f(); i++) await new Promise(r => setTimeout(r, 250)); }, st = kbSt(), alt = st.acc;   // läuft schon ein Laden, erst darauf warten – sonst fehlen Kristalle
    await warte(() => kxLoading || kbLoading);
    try {
      if (alt && String(alt) !== acc) { st.acc = acc; kbCurKey = null; kxLoot = null; }   // gerade ein anderer Account gewählt → für die Rechnung kurz auf den Main
      if (!kxLootBy.has(acc)) { try { await kxLoadLoot(db, acc); } catch (e) { kxLootBy.set(acc, []); } }
      if (!kxBase) { try { await loadKampfExtra(); } catch (e) { /* egal */ } }   // Barbaren-Tagessummen (alte, verkleinerte Kämpfe)
      if (alt && String(alt) !== acc || !(kbRows || []).some(r => String(r.player_id) === acc)) { try { await loadBattles(); } catch (e) { /* egal */ } }
      await warte(() => kxLoading || kbLoading);
      if (!kxLoot) kxBau();   // sonst fehlen Kahar aus den Belohnungs-Mails, und PvE bliebe danach bei „Lädt …“ stehen
      return kvkCryRechnen(acc);
    } finally { if (alt && String(alt) !== acc) { st.acc = alt; kbCurKey = null; kxLoot = null; kxBau(); if (kbRows) kbApply(); if (R.view === 'battles') renderKampf(); } }
  };
  function kvkCryRechnen(acc) {
    const A = kbAccKvks(acc), P = kbKvkPlan(), k = A.find(x => x.live) || P.find(x => x.live) || A[0] || P[0] || null;
    if (!k) return { err: 'nokvk' };
    const now = Date.now(), a = Date.parse(k.from + 'T00:00:00'), b = Math.min(now, Date.parse(k.to + 'T23:59:59')), days = Math.max(1, Math.ceil((b - a) / 864e5));
    const inR = (ts) => { const t = Date.parse(ts || ''); return t >= a && t <= b; };
    const rows = (kbRows || []).filter(r => !r.is_pvp && String(r.player_id) === acc && inR(r.battle_start));
    const loot = (kxLootBy.get(acc) || []).concat(kbBarbLoot()).filter(r => String(r.player_id) === acc && inR(r.got_at) && ['barb', 'ckaruak', 'kahar', 'fort', 'raid', 'maraud'].includes(kxLootCat(r)));
    const CR = kbKvkCry(rows, loot), D = new Map(), day = (ts) => new Date(ts).toLocaleDateString('sv-SE'), get = (d) => D.get(d) || D.set(d, { d, cry: 0 }).get(d);
    rows.forEach(r => { if (kbCatOf(r.npc_btype, r.group_size) === 'kahar' && kbDefeated(r)) get(day(r.battle_start)).cry += KB_KAHAR_CRY; });
    loot.forEach(r => { const c = kxLootCat(r); if (c !== 'barb' && c !== 'ckaruak' && c !== 'fort') return; const v = kbCrystal(r); if (v) get(day(r.got_at)).cry += v; });
    return { c: k.c, n: k.n, from: k.from, to: k.to, live: !!k.live, days, day: Math.floor((now - a) / 864e5) + 1,
      tot: CR.tot, barb: CR.barb, fort: CR.fort, kahar: CR.kahar, perDay: Math.round(CR.tot / days),
      cnt: { barb: kbTargets(rows, 'barb'), ckaruak: kbTargets(rows, 'ckaruak'), kahar: kbTargets(rows, 'kahar'), fort: kbTargets(rows, 'fort') },   // besiegte Ziele je Art
      byDay: [...D.values()].sort((x, y) => x.d.localeCompare(y.d)) };
  };
  function kbKvkPveHtml(st) {
    if (kxNeed()) loadKampfExtra();
    const acc = String(st.acc || kbProfileId() || ''), k = kbKvkLast(), now = Date.now();
    const a = k ? Date.parse(k.from + 'T00:00:00') : now - 30 * 864e5, b = k ? Math.min(now, Date.parse(k.to + 'T23:59:59')) : now, days = Math.max(1, Math.ceil((b - a) / 864e5));
    const inR = (ts) => { const t = Date.parse(ts || ''); return t >= a && t <= b; };
    const rows = (kbRows || []).filter(r => !r.is_pvp && String(r.player_id) === acc && inR(r.battle_start));
    const loot = (kxLoot || []).filter(r => String(r.player_id) === acc && inR(r.got_at) && ['barb', 'ckaruak', 'kahar', 'fort', 'raid', 'maraud'].includes(kxLootCat(r)));   // Baulurs gibt es nur zu Hause
    const CR = kbKvkCry(rows, loot), C = [['barb', '🪓', 'Barbaren', '#34d399'], ['kahar', '👹', 'Kahar', '#c084fc']].map(([c, i, l, col]) => { const n = kbTargets(rows, c); return { c, i, l, col, n, cry: CR[c] }; });   // Kahar: immer 45.000 Kristalle je Kahar (Mails sind oft schon weg)
    const tot = CR.tot, D = new Map(), day = (ts) => new Date(ts).toLocaleDateString('sv-SE');
    rows.forEach(r => { const c = kbCatOf(r.npc_btype, r.group_size); if (c !== 'barb' && c !== 'ckaruak' && c !== 'kahar') return; if (!kbDefeated(r)) return; const d = day(r.battle_start), o = D.get(d) || D.set(d, { d, barb: 0, ckaruak: 0, kahar: 0, cry: 0 }).get(d); o[c]++; if (c === 'kahar') o.cry += KB_KAHAR_CRY; });
    loot.forEach(r => { const c = kxLootCat(r); if (c !== 'barb' && c !== 'ckaruak' && c !== 'fort') return; const v = kbCrystal(r); if (!v) return; const d = day(r.got_at), o = D.get(d) || D.set(d, { d, barb: 0, ckaruak: 0, kahar: 0, cry: 0 }).get(d); o.cry += v; });   // Kahar-Kristalle oben fest mit 45.000 je Kahar
    const L = [...D.values()].sort((x, y) => y.d.localeCompare(x.d)), mx = Math.max(1, ...L.map(x => x.cry));
    const chart = L.length ? `<div class="mt-4 rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">📊 <span>Verlauf im KvK</span> <span class="text-[11px] text-slate-500 font-normal">– ${fmt(Math.min(60, days))} <span>Tage</span></span></div>${pvDayChart({ n: Math.max(7, Math.min(60, days)), map: new Map(L.map(x => [x.d, x])), sets: [['barb', '#34d399', 'Barbaren'], ['kahar', '#c084fc', 'Kahar']], line: ['cry', '#f5c542', 'Kristalle'], end: Math.min(b, Date.now()) })}</div>` : '';
    const best = L.reduce((a, x) => x.cry > (a?.cry || 0) ? x : a, null), grp = (g) => loot.filter(r => kxGroupOf(+r.item_type, +r.item_id) === g).reduce((a, r) => a + (g === 'gem' ? pvGem(r) : +r.amount || 0), 0);
    const SPk = {}; loot.forEach(r => { if (kxGroupOf(+r.item_type, +r.item_id) !== 'speed') return; const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x) SPk[x.t] = (SPk[x.t] || 0) + x.min * (+r.amount || 0); });
    const spAll = Object.values(SPk).reduce((x, y) => x + y, 0), dd2 = (m) => pvZeit(m), legK = loot.reduce((x, r) => { const mi = pvMatInfo(+r.item_type, +r.item_id); return mi ? x + (+r.amount || 0) * Math.pow(4, mi.g) / 256 : x; }, 0);
    const extra = `<div class="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">${kbPveTile('🏅', 'Bester Kristall-Tag', best ? fmt(best.cry) : '–', best ? best.d.slice(8, 10) + '.' + best.d.slice(5, 7) + '.' : '', '#f5c542')}${kbPveTile('💠', 'Edelsteine', fmt(grp('gem')), '', '#f472b6')}${kbPveTile('⏩', 'Beschleuniger', dd2(spAll), `Ø ${pvZeit(spAll / days)} <span>pro Tag</span>`, '#a78bfa')}${kbPveTile('🧱', 'Materialien', dec(legK, 2), '<span>legendär hochgerechnet</span>', '#f5c542')}</div>
      <div class="kbeng grid grid-cols-3 gap-2 mt-2">${PV_SPT.slice(0, 3).map(([t2, i2, l2, c2]) => kbPveTile(i2, l2, dd2(SPk[t2] || 0), `Ø ${pvZeit((SPk[t2] || 0) / days)} <span>pro Tag</span>`, c2)).join('')}</div>`;
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">💎 <span>KvK-PvE</span></h2>
        <span class="text-xs text-slate-400" translate="no">${k ? `🏁 ${esc(k.n || k.c)} · ${k.from.slice(8, 10)}.${k.from.slice(5, 7)}. – ${k.live ? kbTr('läuft') : k.to.slice(8, 10) + '.' + k.to.slice(5, 7) + '. · ' + kbTr('letztes KvK')}` : '<span>Kein laufendes KvK – letzte 30 Tage</span>'}</span></div>
      <p class="text-xs text-slate-400 mb-3">Barbaren und Kahar im KvK und wie viele Kristalle sie gebracht haben (Barbaren aus der Beute, jeder Kahar = 45.000 Kristalle).</p>
      ${!kxLoot ? `<div class="text-xs text-slate-500">Lädt …</div>` : `<div class="grid grid-cols-2 lg:grid-cols-4 gap-2">
        ${kbPveTile('💎', 'Kristalle gesamt', fmt(tot), `Ø ${fmt(Math.round(tot / days))} <span>pro Tag</span>`, '#38bdf8')}
        ${C.map(x => kbPveTile(x.i, x.l, fmt(x.n), `${fmt(x.cry)} <span>Kristalle</span>${x.n ? ` · Ø ${fmt(Math.round(x.cry / x.n))} <span>je Kill</span>` : ''}`, x.col)).join('')}
        ${kbPveTile('📅', k ? 'KvK-Tage' : 'Tage', fmt(days), `Ø ${fmt(Math.round(C[0].n / days))} <span>Barbaren pro Tag</span>`)}</div>${extra}${pvKvkPlusHtml(st, acc, k, a, b, days, rows, loot)}${chart}
      ${L.length ? `<div class="mt-4 overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-[11px] text-slate-400"><th class="py-1.5 pr-3 text-left font-medium">Tag</th><th class="py-1.5 pr-3 text-right font-medium">🪓 <span>Barbaren</span></th><th class="py-1.5 pr-3 text-right font-medium">👹 <span>Kahar</span></th><th class="py-1.5 pr-3 text-right font-medium">💎 <span>Kristalle</span></th><th class="py-1.5 w-1/3"></th></tr></thead><tbody>
        ${L.map(x => `<tr class="border-t border-ink-800/60"><td class="py-1.5 pr-3 tabular-nums">${x.d.slice(8, 10)}.${x.d.slice(5, 7)}.</td><td class="py-1.5 pr-3 text-right tabular-nums">${fmt(x.barb)}</td><td class="py-1.5 pr-3 text-right tabular-nums">${fmt(x.kahar)}</td><td class="py-1.5 pr-3 text-right tabular-nums text-sky-200 font-semibold">${fmt(x.cry)}</td><td class="py-1.5"><div class="h-2 rounded-full bg-ink-800"><div class="h-2 rounded-full bg-sky-400" style="width:${x.cry / mx * 100}%"></div></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="text-sm text-slate-500 mt-3">Noch keine Barbaren, Kahar oder Karuak im KvK.</div>'}`}</section>`;
  }
  // ================= ➕ PvE-Plus: Ziele, AP, Vergleiche, Rechner, Forts, Baulurs, Kahar, Rückblick, eigene Diagramme =================
  // Alle Werte aus den Kampfberichten (kbRows), Gruppenkämpfen (kxRally) und der Beute (kxLoot) – nichts wird extra gespeichert
  var PV_DAY = 864e5, pvMemo = { k: '', ev: null };
  function pvDk(t) { return new Date(t).toLocaleDateString('sv-SE'); }
  function pvAcc(st) { return String(st.acc || kbProfileId() || ''); }
  function pvEv(acc) {   // besiegte Ziele (ein Fort = einmal pro Bericht) – alle Zeiten, nach Zeit sortiert
    const k = acc + '|' + (kbRows || []).length + '|' + (kxRally || []).length + '|' + (kbRows?.[0]?.battle_start || '');
    if (pvMemo.k === k && pvMemo.ev) return pvMemo.ev;
    const out = pvEvOf(kbRows || [], acc); pvMemo = { k, ev: out }; return out;
  }
  function pvEvOf(rows, acc) {
    const out = [], seen = new Set();
    rows.filter(r => !r.is_pvp && String(r.player_id) === acc).concat(kxRallyRows(false, true).filter(r => String(r.player_id) === acc)).forEach(r => {
      kbNpcFix(r); const c = kbCatOf(r.npc_btype, r.group_size); if (!KB_CATS.some(x => x[0] === c)) return;
      const key = c === 'fort' ? 'f|' + r.mail_id : r.mail_id + '|' + r.opponent_id; if (seen.has(key) || (c !== 'fort' && r.enemy_troops_start != null && !kbDefeated(r))) return; seen.add(key);
      const t = Date.parse(r.battle_start); if (!t) return;
      const lv = c === 'fort' ? (+r.npc_type >= 101 && +r.npc_type <= 110 ? +r.npc_type - 100 : (+r.npc_level >= 1 && +r.npc_level <= 10 ? +r.npc_level : 0)) : (+r.npc_level || 0);   // Forts gibt es nur Lv 1–10
      out.push({ c, t, lv, bt: +r.npc_btype || 0, mk: kbMarchOf(r) || (r.my_hero1 ? [r.my_hero1, r.my_hero2].filter(Boolean).join(' / ') : ''), own: !(+r.group_size > 1) && !r.leader_name && !r._gem, x: +r.pos_x || null, y: +r.pos_y || null, cx: +r.city_x || null, cy: +r.city_y || null, r });
    });
    return out.sort((a, b) => a.t - b.t);
  }
  function pvLoot(acc) { return (kxLoot || []).filter(r => String(r.player_id) === acc && kxLootCat(r) !== 'skip'); }
  function pvGem(r) { return kxGroupOf(+r.item_type, +r.item_id) !== 'gem' ? 0 : (+r.item_type === 2 && KX_GEM[+r.item_id] || 1) * (+r.amount || 0); }
  function pvCry(r) { return kbCrystal(r); }
  // ---------- ⚡ AP: Einstellungen pro Account (bis zu 7 Märsche) ----------
  function pvApCfg(st, acc) { const all = (st.pveAp = st.pveAp || {}), c = (all[acc] = all[acc] || {}); if (!Array.isArray(c.m)) c.m = []; return c; }
  function pvApOf(st, acc, mk) { const c = pvApCfg(st, acc), m = c.m.find(x => x.mk === mk) || {}; const n = (v, d) => +v > 0 ? +v : d;
    return { base: n(m.base, n(c.base, 50)), step: +m.step >= 0 && m.step !== '' && m.step != null ? +m.step : (+c.step >= 0 && c.step != null && c.step !== '' ? +c.step : 2), min: n(m.min, n(c.min, 40)), fort: n(c.fort, 150) }; }
  function pvChains(ev) {   // Ketten: derselbe Marsch, höchstens 5 min Abstand – ein Kahar/Fort/anderer NPC desselben Marsches dazwischen bricht die Kette
    const C = [], last = new Map();
    ev.forEach(e => { if (!e.own) return; if (e.c !== 'barb') { if (e.mk) last.delete(e.mk); return; }
      const c = last.get(e.mk); if (c && e.t - c.end <= 5 * 6e4) { c.n++; c.end = e.t; c.lv.push(e.lv); } else { const n = { mk: e.mk, n: 1, a: e.t, end: e.t, lv: [e.lv] }; C.push(n); last.set(e.mk, n); } });
    return C;
  }
  function pvApStats(st, acc, ev) {   // verbraucht / gespart (durch Ketten) / verschwendet (= neuer Anlauf, wenn derselbe Marsch am selben Tag eine Kette neu beginnt)
    const o = { used: 0, saved: 0, waste: 0, barb: 0, fort: 0, kahar: 0, nB: 0, nF: 0, nK: 0, restarts: 0, byMk: new Map() }, first = new Set();
    pvChains(ev).forEach(c => { const a = pvApOf(st, acc, c.mk); let u = 0, w = 0; for (let j = 0; j < c.n; j++) { const cost = Math.max(a.min, a.base - a.step * j); u += cost; w += cost - a.min; }
      const key = c.mk + '|' + pvDk(c.a), restart = first.has(key); first.add(key); if (!restart) w = 0; else o.restarts++;
      const s = a.base * c.n - u; o.used += u; o.barb += u; o.saved += s; o.waste += w; o.nB += c.n; const m = o.byMk.get(c.mk) || { used: 0, saved: 0, waste: 0 }; m.used += u; m.saved += s; m.waste += w; o.byMk.set(c.mk, m); });
    ev.filter(e => e.c === 'fort').forEach(e => { const f = pvApOf(st, acc, '').fort; o.used += f; o.fort += f; o.nF++; });
    const kh = new Set(ev.filter(e => e.c === 'kahar').map(e => e.r?.mail_id || e.t)); o.nK = kh.size; o.kahar = kh.size * 150; o.used += o.kahar;   // Kahar: 150 AP je Angriff (wie in der App)
    return o;
  }
  function pvPassive() { try { return JSON.parse(R.LS?.get?.('rok_scanner_passive', '{}') || '{}') || {}; } catch { return {}; } }
  function pvBudget(st) {   // AP pro Tag – aus „Passive Income“ (AP-Regeneration + aktive Quellen) + eigene Flaschen
    const p = pvPassive(), d = p.apDay || { sec: 23, arm: true }, src = p.apSrc || {}, on = (k) => !!(src[k] && src[k].on), g = st.pveApG || {};
    const regen = 86400 / (+d.sec > 0 ? +d.sec : 23), free = d.free !== false ? 500 : 0;
    const L = [['⏱️ Regeneration', regen], ['🎁 Gratis', free]];
    if (on('daily')) L.push(['📅 Daily', 100]); if (on('monday')) L.push(['🗓️ Montag/Shop', 3000 / 7]); if (on('afort')) L.push(['🏰 Allianz-Forts', 7500 * (+src.afort.pct || 100) / 100 / 7]);
    if (on('forts')) L.push(['🏯 Eigene Forts', (+src.forts.w || 0) * 30.5 / 7]); if (on('barbs')) L.push(['🐗 Baulurs', (src.barbs.n ?? 108) * 13.07]); if (on('bundle')) L.push(['🛒 Daily Bundle', (src.bundle.n ?? 1) * 500]);
    if (+g.flask > 0) L.push(['🧪 Flaschen', +g.flask]);
    const arm = g.arm != null && g.arm !== '' ? +g.arm || 0 : (d.arm ? 400 : 0);
    return { L, tot: L.reduce((s, x) => s + x[1], 0), arm };
  }
  // ---------- 📊 kleine SVG-Diagramme ----------
  function pvChart(o) {   // { labels, sets:[{n, col, v:[], type:'bar'|'line'}], goal, h, fmtV }
    const W = 760, H = o.h || 160, P = 26, n = o.labels.length; if (!n) return '<div class="text-xs text-slate-500">Keine Daten.</div>';
    const bars = o.sets.filter(s => s.type !== 'line'), lines = o.sets.filter(s => s.type === 'line');
    const mB = Math.max(1, o.goal || 0, ...o.labels.map((_, i) => bars.reduce((a, s) => a + (+s.v[i] || 0), 0)), ...(bars.length ? [] : lines.filter(s => !s.own).flatMap(s => s.v.map(v => +v || 0)))), bw = (W - P) / n, ff = o.fmtV || fmt;
    const y = (v, m) => H - 18 - v / m * (H - 34);
    const B = o.labels.map((l, i) => { let yy = H - 18; const ww = Math.min(34, Math.max(2, bw - 3)); return bars.map(s => { const v = +s.v[i] || 0; if (!v) return ''; const hh = v / mB * (H - 34); yy -= hh; return `<rect x="${P + i * bw + (bw - ww) / 2}" y="${yy}" width="${ww}" height="${hh}" rx="2" fill="${s.col}" opacity=".85"><title>${esc(l)} · ${esc(s.n)}: ${ff(v)}</title></rect>`; }).join(''); }).join('');
    const Ls = lines.map(s => { const m = s.own ? Math.max(1, ...s.v.map(v => +v || 0)) : mB; return `<polyline fill="none" stroke="${s.col}" stroke-width="2.2" points="${s.v.map((v, i) => `${P + i * bw + bw / 2},${y(+v || 0, m)}`).join(' ')}"/>` + s.v.map((v, i) => `<circle cx="${P + i * bw + bw / 2}" cy="${y(+v || 0, m)}" r="2.6" fill="${s.col}"><title>${esc(o.labels[i])} · ${esc(s.n)}: ${ff(+v || 0)}</title></circle>`).join(''); }).join('');
    const G = o.goal ? `<line x1="${P}" x2="${W}" y1="${y(o.goal, mB)}" y2="${y(o.goal, mB)}" stroke="#f5c542" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - 2}" y="${y(o.goal, mB) - 3}" font-size="10" fill="#f5c542" text-anchor="end">🎯 ${ff(o.goal)}</text>` : '';
    const lab = o.labels.map((l, i) => i % Math.ceil(n / 12) ? '' : `<text x="${P + i * bw + bw / 2}" y="${H - 4}" font-size="10" fill="#8796ab" text-anchor="middle">${esc(l)}</text>`).join('');
    const yl = `<text x="2" y="14" font-size="10" fill="#8796ab">${short(mB)}</text>`;
    const leg = o.sets.length > 1 ? `<div class="flex flex-wrap gap-3 text-[11px] text-slate-400 mb-1">${o.sets.map(s => `<span class="inline-flex items-center gap-1"><span class="inline-block ${s.type === 'line' ? 'w-4 h-0.5' : 'w-2.5 h-2.5 rounded-sm'}" style="background:${s.col}"></span>${esc(s.n)}</span>`).join('')}</div>` : '';
    return `${leg}<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">${B}${G}${Ls}${lab}${yl}</svg>`;
  }
  function pvSec(id, title, body, sub) { const st = kbSt(); if ((st.pveHide || []).includes(id)) return ''; const op = (st.pvOpen || {})[id] ?? !kbPhone(); return `<section id="pv_${id}" class="panel rounded-2xl p-4 sm:p-5 mt-3"><details data-pvsec="${id}" ${op ? 'open' : ''}><summary class="cursor-pointer select-none font-display text-lg text-gold-300 mb-1">${title}</summary>${sub ? `<p class="text-xs text-slate-400 mb-3">${sub}</p>` : '<div class="mb-2"></div>'}${body}</details></section>`; }
  function kbPhone() { return window.innerWidth < 640; }
  function pvNum(attr, val, ph, w) { return `<input ${attr} inputmode="numeric" value="${val == null ? '' : esc(String(val))}" placeholder="${esc(ph || '')}" class="${w || 'w-24'} bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-gold-500">`; }
  function pvPct(a, b) { if (!b) return a ? '<span class="text-emerald-300">neu</span>' : '<span class="text-slate-500">–</span>'; const p = (a - b) / b * 100; return `<span class="${p >= 0 ? 'text-emerald-300' : 'text-red-300'}">${p >= 0 ? '+' : ''}${dec(p, 0)} %</span>`; }
  var PV_MP = [['barb', '🪓 Barbaren', '#34d399'], ['fort', '🏯 Forts', '#facc15'], ['baulur', '🐗 Baulurs', '#f97316'], ['gem', '💠 Edelsteine', '#f472b6']];
  function pvSum(ev, loot, a, b, noKvk) {   // Kennzahlen zwischen a und b (ms); noKvk = KvK-Barbaren (ab Lv 41) nicht mitzählen
    const E = ev.filter(e => e.t >= a && e.t < b && !(noKvk && e.c === 'barb' && e.lv >= 41)), L = loot.filter(r => { const t = Date.parse(r.got_at); return t >= a && t < b; }), n = (c) => E.filter(e => e.c === c).length;
    const kah = n('kahar'); return { barb: n('barb'), fort: n('fort'), baulur: n('baulur'), kahar: kah, gem: L.reduce((s, r) => s + pvGem(r), 0), cry: L.filter(r => kxLootCat(r) !== 'kahar').reduce((s, r) => s + pvCry(r), 0) + kah * KB_KAHAR_CRY };
  }
  // 📅 Pro-Tag-Diagramm: immer n Tage (Standard 30), Zahl über jedem Balken, darunter Klammern mit der Summe je 7 Tage
  var PV_MET = [['barb', '🪓 Barbaren', '#34d399'], ['fort', '🏯 Forts', '#facc15'], ['baulur', '🐗 Baulurs', '#f97316'], ['kahar', '👹 Kahar', '#c084fc'], ['gem', '💠 Edelsteine', '#f472b6'], ['cry', '💎 Kristalle', '#38bdf8']];
  function pvSpeed(name) { const m = /(\d+)-(Min|Std)\./.exec(name || ''); if (!m) return null; const min = +m[1] * (m[2] === 'Std' ? 60 : 1), t = /Bau/.test(name) ? 'Bau' : /Training/.test(name) ? 'Training' : /Forschung/.test(name) ? 'Forschung' : /Heil/.test(name) ? 'Heilung' : 'Universal'; return { min, t }; }
  function pvGemVal(r) {   // Schätzwert in Edelsteinen
    const t = +r.item_type, id = +r.item_id, a = +r.amount || 0, g = kxGroupOf(t, id); if (g === 'gem') return pvGem(r);
    if (g === 'speed') { const s = pvSpeed(kxItemName(t, id)); return s ? s.min * a : 0; }
    if (g === 'res') return a * (t === 2 && id >= 1 && id <= 24 ? [10, 50, 150, 500, 1500, 5000][(id - 1) % 6] : 1); return 0;   // Pakete im Verhältnis zum kleinen 1.000er-Paket
  }
  function pvMatInfo(t, id) { if (t === 2 && id >= 7051 && id <= 7054) return { mat: 'Truhe', g: id - 7051 }; /* Material-Truhe = 1 Material nach Wahl */ if (t !== 2 || id < 412 || id > 446) return null; const o = id - 412, g = Math.floor(o / 7), k = o % 7, mat = { 0: 'Leder', 1: 'Eisenerz', 2: 'Tierknochen', 5: 'Ebenholz' }[k]; return mat && g <= 4 ? { mat, g } : null; }
  var PV_GRADE = [['grau', '#94a3b8'], ['grün', '#4ade80'], ['blau', '#60a5fa'], ['lila', '#c084fc'], ['gold', '#f5c542']];
  // ================= Bereiche der PvE-Übersicht =================
  function pvGoalsHtml(st, acc, ev) {
    const G = (st.pveGoal = st.pveGoal || {}), today = new Date(); today.setHours(0, 0, 0, 0);
    const box = (c, l, col) => { const g = G[c] || {}, per = g.per === 'week' ? 'week' : 'day', n = +g.n || 0;
      const a = per === 'day' ? today.getTime() : (() => { const d = new Date(today); d.setDate(d.getDate() - d.getDay()); return d.getTime(); })(), have = ev.filter(e => e.c === c && e.t >= a).length;
      // Serie: Tage/Wochen am Stück mit erreichtem Ziel
      let cur = 0, best = 0, run = 0; if (n) { const cnt = new Map(); ev.filter(e => e.c === c).forEach(e => { const d = new Date(e.t); d.setHours(0, 0, 0, 0); if (per === 'week') d.setDate(d.getDate() - d.getDay()); cnt.set(d.getTime(), (cnt.get(d.getTime()) || 0) + 1); });
        const step = per === 'week' ? 7 : 1, first = ev.find(e => e.c === c); if (first) { const s = new Date(first.t); s.setHours(0, 0, 0, 0); if (per === 'week') s.setDate(s.getDate() - s.getDay());
          for (let d = new Date(s); d <= today; d.setDate(d.getDate() + step)) { if ((cnt.get(d.getTime()) || 0) >= n) { run++; best = Math.max(best, run); } else if (d.getTime() !== a) run = 0; } cur = run; } }
      const pct = n ? Math.min(100, have / n * 100) : 0;
      return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="flex items-center justify-between gap-2"><b style="color:${col}">${l}</b><span class="text-[11px] text-slate-400">🎯 ${pvNum(`data-pvgoal="${c}"`, g.n, 'Ziel', 'w-20')} <select data-pvgoalper="${c}" class="bg-ink-950 border border-ink-600 rounded-lg px-1 py-1 text-xs"><option value="day" ${per === 'day' ? 'selected' : ''}>pro Tag</option><option value="week" ${per === 'week' ? 'selected' : ''}>pro Woche</option></select></span></div>
        <div class="mt-2 flex items-end justify-between"><span class="text-2xl font-bold tabular-nums text-slate-100">${fmt(have)}<span class="text-sm text-slate-500"> / ${n ? fmt(n) : '–'}</span></span>${n ? `<span class="text-xs ${have >= n ? 'text-emerald-300' : 'text-slate-400'}">${have >= n ? '✔ <span>geschafft</span>' : `<span>noch</span> ${fmt(n - have)}`}</span>` : ''}</div>
        <div class="h-2 rounded-full bg-ink-800 mt-1.5"><div class="h-2 rounded-full" style="width:${pct}%;background:${col}"></div></div>
        ${n ? `<div class="mt-2 text-[11px] text-slate-400">🔥 <span>Serie</span> <b class="text-amber-200">${fmt(cur)}</b> ${per === 'week' ? '<span>Wochen</span>' : '<span>Tage</span>'} · 🏆 <span>Rekord</span> ${fmt(best)}</div>` : '<div class="mt-2 text-[11px] text-slate-500">Ziel eintragen, dann zählt die Serie mit.</div>'}</div>`; };
    // 🏅 Rang-Leiter je Ziel (zählt alles, was du je gemacht hast)
    const RKS = { barb: [[0, '🪵 Lehrling'], [250, '🪓 Holzfäller'], [1000, '🏹 Jäger'], [2500, '⚔️ Barbarenjäger'], [5000, '⛓️ Kettenmeister'], [10000, '🛡️ Veteran'], [20000, '🔥 Schlächter'], [40000, '👑 Kriegsherr'], [75000, '🌟 Legende'], [150000, '🐉 Mythos']],
      fort: [[0, '🪵 Rekrut'], [25, '🏹 Belagerer'], [100, '🏯 Fortjäger'], [250, '⚔️ Fortstürmer'], [500, '⛓️ Torbrecher'], [1000, '🛡️ Veteran'], [2000, '🔥 Festungsbrecher'], [4000, '👑 Kriegsherr'], [8000, '🌟 Legende'], [15000, '🐉 Mythos']],
      baulur: [[0, '🪵 Lehrling'], [25, '🐾 Spurenleser'], [100, '🐗 Baulurjäger'], [250, '⚔️ Keilerschreck'], [500, '💪 Eisenfaust'], [1000, '🛡️ Veteran'], [2000, '🔥 Schlächter'], [4000, '👑 Kriegsherr'], [8000, '🌟 Legende'], [15000, '🐉 Mythos']] };
    const ladder = (c, col) => { const RK = RKS[c], pts = ev.filter(e => e.c === c).length, ri = RK.reduce((a, x, i) => pts >= x[0] ? i : a, 0), nx = RK[ri + 1];
      return `<div class="mt-2 rounded-lg border border-gold-500/30 bg-gold-500/5 p-2"><div class="flex items-center justify-between gap-2"><span class="text-[11px] text-slate-400">🏅 <span>Rang</span></span><b class="text-sm text-gold-200">${RK[ri][1]}</b></div>
        <div class="text-[10px] text-slate-400 tabular-nums">${fmt(pts)} <span>gesamt</span>${nx ? ` · <span>nächster Rang</span> ${nx[1]} <span>bei</span> ${fmt(nx[0])}` : ''}</div>${nx ? `<div class="h-1.5 rounded-full bg-ink-800 mt-1"><div class="h-1.5 rounded-full" style="width:${(pts - RK[ri][0]) / (nx[0] - RK[ri][0]) * 100}%;background:${col}"></div></div>` : ''}
        <div class="mt-1 flex gap-0.5">${RK.map((x, i) => `<span class="flex-1 h-1 rounded-full ${i <= ri ? 'bg-gold-400' : 'bg-ink-800'}"></span>`).join('')}</div></div>`; };
    const goalCol = (c, l, col) => `<div>${box(c, l, col)}${ladder(c, col)}</div>`;
    return pvSec('goals', '🎯 <span>Ziele & Serie</span>', `<div class="grid sm:grid-cols-3 gap-2">${goalCol('barb', '🪓 Barbaren', '#34d399')}${goalCol('fort', '🏯 Forts', '#facc15')}${goalCol('baulur', '🐗 Baulurs', '#f97316')}</div>`, 'Tages- oder Wochenziel setzen – die Woche beginnt am Sonntag. Die Serie zählt, wie oft du es am Stück geschafft hast.');
  }
  function pvWk(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); }   // Woche beginnt Sonntag
  function pvN() { const st = kbSt(), d = +st.days; if (st.days === 'custom') { const a = Date.parse((st.from || '') + 'T00:00:00'), b = st.to ? Date.parse(st.to + 'T00:00:00') : Date.now(); return a ? Math.max(1, Math.min(120, Math.round((b - a) / 864e5) + 1)) : 30; } return d === 1 ? 2 : d > 0 ? Math.min(120, d) : 90; }   // Tage im gewählten Zeitraum („Alles“ = die letzten 90)
  function pvEnd() { const st = kbSt(); return st.days === 'custom' && st.to ? Math.min(Date.now(), Date.parse(st.to + 'T23:59:59')) : Date.now(); }
  function pvNTxt() { const n = pvN(); return n === 1 ? '<span>1 Tag</span>' : `${fmt(n)} <span>Tage</span>`; }
  function pvDayChart(o) {
    const n = o.n || pvN(), end = new Date(o.end || Date.now()); end.setHours(0, 0, 0, 0); const keys = [];
    for (let i = n - 1; i >= 0; i--) { const d = new Date(end); d.setDate(d.getDate() - i); keys.push(pvDk(d.getTime())); }
    const val = (k, s) => +((o.map.get(k) || {})[s] || 0), tot = keys.map(k => o.sets.reduce((a, [s]) => a + val(k, s), 0)), mx = Math.max(1, ...tot);
    const W = 760, H = 200, P = 6, bw = (W - P * 2) / n, base = H - 52, top = 16, hh = base - top, ff = o.fmtV || ((v) => v >= 1e4 ? short(v) : fmt(v));
    const bars = keys.map((k, i) => { let y = base; const ww = Math.min(26, Math.max(3, bw - 4)), x = P + i * bw + (bw - ww) / 2;
      const r = o.sets.map(([s, col, l]) => { const v = val(k, s); if (!v) return ''; const h = v / mx * hh; y -= h; return `<rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="2" fill="${col}" opacity=".85"><title>${k.slice(8, 10)}.${k.slice(5, 7)}. · ${esc(l)}: ${fmt(v)}</title></rect>`; }).join('');
      return r + (tot[i] && n <= 62 ? `<text x="${P + i * bw + bw / 2}" y="${y - 3}" font-size="${n > 40 ? 6.5 : 9}" fill="#cbd5e1" text-anchor="middle">${ff(tot[i])}</text>` : ''); }).join('');
    const ln = o.line ? (() => { const [s, col, l] = o.line, v = keys.map(k => val(k, s)), m = Math.max(1, ...v); return `<polyline fill="none" stroke="${col}" stroke-width="2" points="${v.map((x, i) => `${P + i * bw + bw / 2},${base - x / m * hh}`).join(' ')}"/>` + v.map((x, i) => x ? `<circle cx="${P + i * bw + bw / 2}" cy="${base - x / m * hh}" r="2.5" fill="${col}"><title>${keys[i].slice(8, 10)}.${keys[i].slice(5, 7)}. · ${esc(l)}: ${fmt(x)}</title></circle>` : '').join(''); })() : '';
    const lstep = Math.max(1, Math.ceil(n / 11)), lab = keys.map((k, i) => (n - 1 - i) % lstep ? '' : `<text x="${P + i * bw + bw / 2}" y="${base + 11}" font-size="9" fill="#8796ab" text-anchor="middle">${k.slice(8, 10)}.${k.slice(5, 7)}.</text>`).join('');
    let br = ''; for (let e = n - 1; e >= 0; e -= 7) { const s0 = Math.max(0, e - 6), x0 = P + s0 * bw + 2, x1 = P + (e + 1) * bw - 2, sum = tot.slice(s0, e + 1).reduce((a, b) => a + b, 0), y = base + 18;
      br += `<path d="M${x0},${y} L${x0},${y + 5} L${x1},${y + 5} L${x1},${y}" fill="none" stroke="#475569" stroke-width="1"/><text x="${(x0 + x1) / 2}" y="${y + 17}" font-size="10" fill="#94a3b8" text-anchor="middle">${e - s0 + 1 < 7 ? '' : 'Σ '}${ff(sum)}</text>`; }
    const leg = (o.sets.length > 1 || o.line) ? `<div class="flex flex-wrap gap-3 text-[11px] text-slate-400 mb-1">${o.sets.map(([, c, l]) => `<span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-sm" style="background:${c}"></span>${esc(l)}</span>`).join('')}${o.line ? `<span class="inline-flex items-center gap-1"><span class="inline-block w-4 h-0.5" style="background:${o.line[1]}"></span>${esc(o.line[2])}</span>` : ''}</div>` : '';
    return `${leg}<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">${bars}${ln}${lab}${br}</svg><div class="text-[10px] text-slate-500 -mt-1">Σ = <span>Summe der 7 Tage darüber</span></div>`;
  }
  function pvHome(e) { const g = +(e.r && e.r.server_id); return !(g >= 10000); }   // Heimatkönigreich (KvK-Karten haben Server-IDs ab 10000)
  function pvCmpHtml(st, acc, ev, loot) {
    const noK = st.pveCmpKvk === false, d0 = new Date(); d0.setHours(0, 0, 0, 0); const T = d0.getTime() + PV_DAY;
    const w = [pvSum(ev, loot, T - 7 * PV_DAY, T, noK), pvSum(ev, loot, T - 14 * PV_DAY, T - 7 * PV_DAY, noK)];
    const mA = new Date(d0.getFullYear(), d0.getMonth(), 1).getTime(), dm = Math.round((T - mA) / PV_DAY), pmA = new Date(d0.getFullYear(), d0.getMonth() - 1, 1).getTime();
    const m = [pvSum(ev, loot, mA, T, noK), pvSum(ev, loot, pmA, Math.min(mA, pmA + dm * PV_DAY), noK)];
    const yA = new Date(d0.getFullYear(), 0, 1).getTime(), lyA = new Date(d0.getFullYear() - 1, 0, 1).getTime(), lyT = new Date(d0.getFullYear() - 1, d0.getMonth(), d0.getDate() + 1).getTime();
    const y = [pvSum(ev, loot, yA, T, noK), pvSum(ev, loot, lyA, lyT, noK)], MT = PV_MP.slice(0, 3);
    const col = (l, p) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-2">${l}</div><table class="w-full text-xs"><tbody>${MT.map(([k, lb]) => `<tr class="border-t border-ink-800/60"><td class="py-1">${lb}</td><td class="text-right tabular-nums text-slate-100 font-semibold">${fmt(p[0][k])}</td><td class="text-right tabular-nums text-slate-500 pl-2">${fmt(p[1][k])}</td><td class="text-right pl-2 w-16">${pvPct(p[0][k], p[1][k])}</td></tr>`).join('')}</tbody></table></div>`;
    const tg = `<div class="flex items-center gap-1 text-xs mb-2"><span class="text-slate-400">🪓 <span>KvK-Barbaren (ab Lv 41)</span>:</span><button type="button" data-pvcmpkvk="1" aria-pressed="${!noK}" class="seg-btn rounded-lg px-2 py-0.5 text-xs font-semibold">✔ <span>mitzählen</span></button><button type="button" data-pvcmpkvk="0" aria-pressed="${noK}" class="seg-btn rounded-lg px-2 py-0.5 text-xs font-semibold">✕ <span>weglassen</span></button></div>`;
    return pvSec('cmp', '📈 <span>Vergleich</span>', tg + `<div class="grid lg:grid-cols-3 gap-2">${col('📅 <span>Letzte 7 Tage</span> <span class="text-[11px] text-slate-500 font-normal">vs. 7 Tage davor</span>', w)}${col(`🗓️ <span>Dieser Monat</span> <span class="text-[11px] text-slate-500 font-normal">vs. Vormonat (gleiche Tage)</span>`, m)}${col(`📆 <span>Jahr</span> ${d0.getFullYear()} <span class="text-[11px] text-slate-500 font-normal">vs. ${d0.getFullYear() - 1} bis heute</span>`, y)}</div>`, 'Grau = Vergleichszeitraum.');
  }
  var KB_RES_UNIT = (() => { const o = { 141: 1000, 142: 1000, 143: 750, 144: 500 }; [[1, 1], [7, 1], [13, .75]].forEach(([s, f]) => [1e4, 5e4, 15e4, 5e5, 15e5, 5e6].forEach((v, i) => o[s + i] = v * f)); [3e3, 15e3, 5e4, 2e5, 6e5, 2e6].forEach((v, i) => o[19 + i] = v); return o; })();
  var KB_AP_ITEM = { 124: 100, 182: 50 };   // AP-Tränke: 182 aus Forts, 124 aus Baulurs
  function pvApTradeHtml(st, acc, E, S, loot, a, b) {   // ⚖️ AP-Trade: was gebe ich aus, was kommt zurück, was bringen 1.000 AP
    if (!S.used) return '';
    const L = (loot || []).filter(r => { const t = Date.parse(r.got_at); return t >= a && t <= b; }), of = (c) => L.filter(r => kxLootCat(r) === c), apI = (X) => X.reduce((s, r) => s + (+r.item_type === 2 ? (KB_AP_ITEM[+r.item_id] || 0) * (+r.amount || 0) : 0), 0);
    const lF = of('fort'), lB = of('barb'), lK = of('kahar'), bF = apI(lF), bO = apI(L) - bF, F = E.filter(e => e.c === 'fort'), wk = new Set(F.map(e => pvWk(e.t))).size, src = (pvPassive().apSrc || {}).afort, chest = wk * 7500 * (src && +src.pct ? +src.pct : 100) / 100;
    const back = bF + bO + chest, pc = back / S.used * 100, col = pc >= 100 ? '#34d399' : pc >= 40 ? '#facc15' : '#f87171', mx = Math.max(S.used, back, 1), nM = new Set(lF.map(r => r.mail_id)).size;
    const seg = (P, l, sum) => `<div class="mt-3"><div class="flex items-baseline justify-between text-xs"><span class="text-slate-300">${l}</span><b class="tabular-nums text-slate-100">${fmt(Math.round(sum))} AP</b></div><div class="mt-1 h-3 rounded-full bg-ink-800 overflow-hidden flex" style="gap:2px">${P.filter(p => p[1] > 0).map(p => `<div class="h-full" style="width:${p[1] / mx * 100}%;background:${p[2]}"></div>`).join('')}</div>
      <div class="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-400">${P.filter(p => p[1] > 0).map(p => `<span class="inline-flex items-center gap-1"><span class="inline-block w-2 h-2 rounded-sm" style="background:${p[2]}"></span><span>${p[0]}</span> <span class="tabular-nums text-slate-200">${short(p[1])}</span>${p[3] ? ` <span class="text-slate-500">(${p[3]})</span>` : ''}</span>`).join('')}</div></div>`;
    const spd = (X) => X.reduce((s, r) => { if (kxGroupOf(+r.item_type, +r.item_id) !== 'speed') return s; const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); return x ? s + x.min * (+r.amount || 0) : s; }, 0), res = (X) => X.reduce((s, r) => s + (+r.item_type === 2 ? (KB_RES_UNIT[+r.item_id] || 0) * (+r.amount || 0) : 0), 0);
    const row = (i, l, X, ap, apB, cr) => { const k = (v, d) => ap > 0 && v > 0 ? (d ? dec(v / ap * 1000, d) : short(Math.round(v / ap * 1000))) : '–'; return { h: X.length && ap > 0, cry: cr != null ? cr : X.reduce((s, r) => s + pvCry(r), 0), c: (cry) => `<tr class="border-t border-ink-800/60"><td class="py-1.5 whitespace-nowrap">${i} <span>${l}</span></td><td class="text-right tabular-nums text-pink-200">${k(X.reduce((s, r) => s + pvGem(r), 0))}</td><td class="text-right tabular-nums text-violet-200">${k(spd(X) / 60, 1)}</td><td class="text-right tabular-nums text-amber-100">${k(res(X))}</td>${cry ? `<td class="text-right tabular-nums text-sky-200">${k(cr != null ? cr : X.reduce((s, r) => s + pvCry(r), 0))}</td>` : ''}<td class="text-right tabular-nums text-emerald-200">${k(apB)}</td></tr>` }; };
    const fAp = pvApOf(st, acc, '').fort, R1 = [row('🪓', 'Barbaren', lB, S.barb, apI(lB)), row('🏯', 'Forts', lF, nM * fAp, bF), row('👹', 'Kahar', lK, S.kahar, apI(lK), S.nK ? E.filter(e => e.c === 'kahar').length * KB_KAHAR_CRY : null)].filter(x => x.h), cry = R1.some(x => x.cry > 0);
    return `<div class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3 sm:p-4"><div class="text-sm font-semibold text-slate-200">⚖️ <span>AP-Trade: Was gebe ich aus, was kommt zurück?</span>${kbI('apbal')}</div>
      <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1"><div class="text-3xl font-bold tabular-nums" style="color:${col}">${dec(pc, 0)} %</div><div class="flex-1 text-sm text-slate-300" style="min-width:14rem"><span>Von 100 ausgegebenen AP kommen</span> <b class="tabular-nums text-slate-100">${dec(pc, 0)}</b> <span>wieder zurück.</span></div></div>
      ${seg([['Barbaren', S.barb, '#34d399', fmt(S.nB)], ['Forts', S.fort, '#facc15', fmt(S.nF)], ['Kahar', S.kahar, '#c084fc', fmt(S.nK)]], '<span>Ausgegeben</span>', S.used)}
      ${seg([['Tränke aus Forts', bF, '#facc15', nM ? `Ø ${dec(bF / nM, 0)} <span>je Fort</span>` : ''], ['Tränke aus Baulurs', bO, '#f97316', ''], ['Allianz-Truhe', chest, '#38bdf8', wk ? `${fmt(wk)} × ${fmt(chest / wk)}` : '']], '<span>Zurückbekommen</span>', back)}
      ${F.length > nM ? `<div class="mt-2 text-[11px] text-slate-500"><span>Belohnungs-Mail angekommen:</span> ${fmt(nM)} <span>von</span> ${fmt(F.length)} <span>Forts</span></div>` : ''}</div>
      ${R1.length ? `<div class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3 sm:p-4"><div class="text-sm font-semibold text-slate-200 mb-1">🎁 <span>Was bringen mir 1.000 AP?</span>${kbI('ap1k')}</div><div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"></th><th class="text-right pl-3">💠 <span>Edelsteine</span></th><th class="text-right pl-3 whitespace-nowrap">⏱️ <span>Speed (Std.)</span></th><th class="text-right pl-3">🌾 <span>Ressourcen</span></th>${cry ? '<th class="text-right pl-3">💎 <span>Kristalle</span></th>' : ''}<th class="text-right pl-3 whitespace-nowrap">↩️ <span>AP zurück</span></th></tr></thead><tbody>${R1.map(x => x.c(cry)).join('')}</tbody></table></div></div>` : ''}`;
  }
  function pvApHtml(st, acc, ev, days, a, b, loot) {
    const E = ev.filter(e => e.t >= a && e.t <= b), S = pvApStats(st, acc, E), B = pvBudget(st), cfg = pvApCfg(st, acc), g = (st.pveApG = st.pveApG || {});
    const f0 = E.length ? Math.max(a, E[0].t) : a; days = Math.max(1, Math.ceil((Math.min(b, Date.now()) - f0) / PV_DAY)); const budget = B.tot * days, free = Math.max(0, budget - B.arm * days), miss = Math.max(0, free - S.used), eff = free > 0 ? Math.min(100, S.used / free * 100) : 0;
    const a0 = pvApOf(st, acc, ''), barbMiss = Math.floor(miss / Math.max(1, a0.min));
    // 📈 AP-Effizienz pro Woche
    const W = new Map(); E.forEach(e => { const d = new Date(e.t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = d.getTime(); (W.get(k) || W.set(k, []).get(k)).push(e); });
    const WL = [...W.entries()].sort((x, y) => x[0] - y[0]).slice(-16).map(([k, L]) => { const s = pvApStats(st, acc, L), dd = Math.min(7, Math.max(1, Math.ceil((Math.min(Date.now(), k + 7 * PV_DAY) - k) / PV_DAY))); return { l: new Date(k).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }), u: s.used, p: Math.min(100, s.used / Math.max(1, (B.tot - B.arm) * dd) * 100) }; });
    const marches = [...new Set(E.filter(e => e.c === 'barb' && e.own).map(e => e.mk))];
    const set = `<details class="mt-3 rounded-xl border border-ink-700 bg-ink-950/40 p-3" ${st.pveApOpen ? 'open' : ''} data-pvapdet><summary class="cursor-pointer text-sm font-semibold text-slate-200">⚙️ <span>AP-Einstellungen</span> <span class="text-[11px] text-slate-500 font-normal">– für diesen Account</span></summary>
      <div class="mt-3 flex flex-wrap items-end gap-3 text-xs">
        <label class="flex flex-col gap-1"><span class="text-slate-400">🪓 <span>1. Barbar</span></span>${pvNum('data-pvap="base"', cfg.base, '50', 'w-20')}</label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">⛓️ <span>pro Folgeangriff −</span></span>${pvNum('data-pvap="step"', cfg.step, '2', 'w-20')}</label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">⬇️ <span>Minimum</span></span>${pvNum('data-pvap="min"', cfg.min, '40', 'w-20')}</label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">🏯 <span>Fort</span></span><select data-pvap="fort" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs">${[150, 140].map(v => `<option value="${v}" ${a0.fort === v ? 'selected' : ''}>${v} AP</option>`).join('')}</select></label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">🛡️ <span>Rüstungen (AP / Tag)</span></span>${pvNum('data-pvapg="arm"', g.arm, String(B.arm), 'w-24')}</label>
        <label class="flex flex-col gap-1"><span class="text-slate-400">🧪 <span>Flaschen (AP / Tag)</span></span>${pvNum('data-pvapg="flask"', g.flask, '0', 'w-24')}</label></div>
      <div class="mt-3 text-[11px] text-slate-400">🛡️ <span>Märsche mit eigenen Werten (bis zu 7)</span> – <span>leer = Werte von oben</span></div>
      <div class="mt-1 space-y-1">${cfg.m.map((m, i) => `<div class="flex flex-wrap items-center gap-2 text-xs"><span class="flex gap-0.5 [&_img]:w-5 [&_img]:h-5">${hmHeroes(m.mk)}</span><span class="min-w-[10rem] truncate" translate="no">${esc(m.mk)}</span>
        ${pvNum(`data-pvapm="${i}" data-k="base"`, m.base, '1. Barbar', 'w-20')}${pvNum(`data-pvapm="${i}" data-k="step"`, m.step, '−/Folge', 'w-16')}${pvNum(`data-pvapm="${i}" data-k="min"`, m.min, 'Min.', 'w-16')}<button type="button" data-pvapmdel="${i}" class="text-slate-500 hover:text-red-300">✕</button></div>`).join('')}
        ${cfg.m.length < 7 ? `<div class="flex items-center gap-2 text-xs"><select data-pvapmadd class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs min-w-[12rem]"><option value="">+ <span>Marsch hinzufügen</span></option>${marches.filter(m => !cfg.m.some(x => x.mk === m)).map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join('')}</select></div>` : ''}</div>
      <div class="mt-2 text-[10px] text-slate-500">Standard im Spiel: 50 AP, jeder Folgeangriff in der Kette −2 bis 40. Budget kommt aus Passive Income (Regeneration + aktive Quellen).</div></details>`;
    const tiles = `<div class="grid grid-cols-2 lg:grid-cols-4 gap-2">
      ${kbPveTile('⚡', 'AP-Budget', short(B.tot), `<span>pro Tag</span> · −${fmt(B.arm)} <span>Rüstungen</span>`, '#facc15')}
      ${kbPveTile('🔥', 'AP verbraucht', short(S.used), `Ø ${short(S.used / days)} <span>pro Tag</span>`, '#fb923c')}
      ${kbPveTile('📊', 'Genutzt', dec(eff, 0) + ' %', `<span>vom Budget ohne Rüstungen</span>`, eff >= 85 ? '#34d399' : eff >= 60 ? '#facc15' : '#f87171')}
      ${kbPveTile('😴', 'Verpasste AP', short(miss), `≈ ${fmt(barbMiss)} <span>Barbaren</span>`, '#f87171')}</div>`;
    const bl = `<div class="mt-3 grid lg:grid-cols-2 gap-3"><div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">⚡ <span>AP pro Tag</span></div>${B.L.map(([l, v]) => `<div class="flex justify-between text-xs py-0.5"><span class="text-slate-400">${l}</span><span class="tabular-nums text-emerald-300">+${fmt(Math.round(v))}</span></div>`).join('')}
        <div class="flex justify-between text-xs py-0.5"><span class="text-slate-400">🛡️ <span>Rüstungen</span></span><span class="tabular-nums text-red-300">−${fmt(B.arm)}</span></div>
        <div class="flex justify-between text-sm border-t border-ink-700 mt-1 pt-1"><b><span>Frei für PvE</span></b><b class="tabular-nums text-gold-200">${fmt(Math.round(B.tot - B.arm))}</b></div>
        <div class="text-[11px] text-slate-500 mt-1">= ${fmt(Math.floor((B.tot - B.arm) / Math.max(1, a0.min)))} <span>Barbaren (volle Ketten)</span> <span>oder</span> ${fmt(Math.floor((B.tot - B.arm) / a0.fort))} <span>Forts pro Tag</span></div></div>
      <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">📈 <span>AP-Nutzung pro Woche</span></div>${pvChart({ labels: WL.map(x => x.l), sets: [{ n: 'Genutzt %', col: '#34d399', v: WL.map(x => Math.round(x.p)) }], goal: 100, h: 140, fmtV: (v) => fmt(v) + ' %' })}</div></div>`;
    return pvSec('ap', '⚡ <span>AP</span>', tiles + pvApTradeHtml(st, acc, E, S, loot, a, b) + bl + set, 'Was dir an AP zur Verfügung steht, was du davon für Barbaren und Forts nutzt – und was übergelaufen ist.');
  }
  function pvLootHtml(st, acc, ev, loot, days) {   // 🎁 Beute auf einen Blick: Edelsteine, Beschleuniger, Materialien – groß, jeweils mit Herkunft
    const nB = ev.filter(e => e.c === 'barb' && !e.r._gem).length, gB = loot.filter(r => kxLootCat(r) === 'barb').reduce((s, r) => s + pvGem(r), 0);
    const SRC = [['barb', '🪓', 'Barbaren'], ['fort', '🏯', 'Forts'], ['baulur', '🐗', 'Baulurs'], ['kahar', '👹', 'Kahar'], ['x', '📦', 'Sonstiges']], sk = (r) => { const c = kxLootCat(r); return c === 'barb' || c === 'fort' || c === 'baulur' || c === 'kahar' ? c : 'x'; };
    const SP = {}, SPs = {}; loot.forEach(r => { if (kxGroupOf(+r.item_type, +r.item_id) !== 'speed') return; const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (!x) return; const m = x.min * (+r.amount || 0); SP[x.t] = (SP[x.t] || 0) + m; const o = (SPs[x.t] = SPs[x.t] || {}); o[sk(r)] = (o[sk(r)] || 0) + m; });
    const spT = Object.values(SP).reduce((a, b) => a + b, 0), hd = pvZeit;
    const src = SRC.slice(0, 4).map(([c, i, l]) => [i + ' ' + l, loot.filter(r => kxLootCat(r) === c).reduce((s, r) => s + pvGem(r), 0)]);
    const gath = (rsRows || []).filter(r => String(r.pid) === acc && +r.type === 5 && kxInRange(r.t)).reduce((s, r) => s + (+r.val || 0), 0); src.push(['⛏️ Sammeln', gath]);
    const oth = loot.filter(r => sk(r) === 'x').reduce((s, r) => s + pvGem(r), 0); if (oth) src.push(['📦 Sonstiges', oth]);
    const gT = src.reduce((s, x) => s + x[1], 0);
    const MC = [0, 0, 0, 0, 0], MS = {}; let jk = 0; loot.forEach(r => { const m = pvMatInfo(+r.item_type, +r.item_id); if (m) { const a = +r.amount || 0; MC[m.g] += a; const o = (MS[sk(r)] = MS[sk(r)] || [0, 0, 0, 0, 0]); o[m.g] += a; } if (+r.item_type === 2 && [7051, 7052, 7053].includes(+r.item_id)) jk += +r.amount || 0; });
    const leg = MC.reduce((s, v, g) => s + v * Math.pow(4, g), 0) / 256;
    const bar = (l, v, mx, col, t, sub) => `<div class="py-0.5"><div class="flex items-center gap-2 text-xs"><span class="w-24 text-slate-400">${l}</span><div class="flex-1 h-2 rounded bg-ink-800"><div class="h-2 rounded" style="width:${v / Math.max(1, mx) * 100}%;background:${col}"></div></div><span class="w-20 text-right tabular-nums">${t}</span></div>${sub ? `<div class="pl-[6.5rem] text-[10px] text-slate-500 tabular-nums">${sub}</div>` : ''}</div>`;
    const big = (i, l, v, sub, col, body) => `<div class="rounded-2xl border border-ink-700 bg-ink-950/60 p-4"><div class="text-xs text-slate-400">${i} <span>${l}</span></div><div class="font-display text-3xl tabular-nums" style="color:${col}">${v}</div><div class="text-[11px] text-slate-500 mb-2">${sub}</div>${body}</div>`;
    const spSub = (t) => SRC.filter(([c]) => (SPs[t] || {})[c]).map(([c, i]) => `${i} ${hd(SPs[t][c])}`).join(' · ');
    const matTbl = Object.keys(MS).length ? `<table class="w-full text-[11px] mt-2 tabular-nums"><tbody>${SRC.filter(([c]) => MS[c]).map(([c, i, l]) => `<tr class="border-t border-ink-800/60"><td class="py-0.5 text-slate-400">${i} <span>${l}</span></td>${MS[c].map((v, g) => `<td class="text-right" style="color:${v ? PV_GRADE[g][1] : '#475569'}">${fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
    const cards = `<div class="grid lg:grid-cols-3 gap-3">
      ${big('💠', 'Edelsteine', fmt(gT), `Ø ${fmt(Math.round(gT / days))} <span>pro Tag</span> · ${nB ? dec(gB / nB * 100, 0) : '–'} <span>je 100 Barbaren</span>`, '#f472b6', src.filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([l, v]) => bar(l, v, gT, '#f472b6', fmt(v))).join('') || '<div class="text-xs text-slate-500">Keine.</div>')}
      ${big('⏩', 'Beschleuniger', hd(spT), `Ø ${pvZeit(spT / days)} <span>pro Tag</span>`, '#a78bfa', PV_SPT.filter(t => SP[t[0]]).map(([k, i, l, c]) => bar(i + ' ' + l, SP[k], spT, c, hd(SP[k]), spSub(k))).join('') || '<div class="text-xs text-slate-500">Keine.</div>')}
      ${big('🧱', 'Materialien', dec(leg, 2), `= <span>legendär</span> · ${dec(leg / days * 7, 2)} <span>pro Woche</span>`, '#f5c542', `<div class="grid grid-cols-5 gap-1 text-center text-xs">${PV_GRADE.map(([l, c], g) => `<div class="rounded-lg bg-ink-900/60 py-1"><div class="text-[10px]" style="color:${c}">${l}</div><b class="tabular-nums" style="color:${MC[g] ? c : '#475569'}">${fmt(MC[g])}</b></div>`).join('')}</div>${matTbl}${jk ? `<div class="text-[11px] text-slate-400 mt-1">🎁 <span>davon</span> ${fmt(jk)} <span>Material-Truhen</span></div>` : ''}`)}</div>`;
    return pvSec('loot', '🎁 <span>Beute auf einen Blick</span>', cards, 'Edelsteine, Beschleuniger und Materialien im gewählten Zeitraum – jeweils mit Herkunft.');
  }
  function pvFutureHtml(st, acc, ev, loot, days, a, b) {
    const s = pvSum(ev, loot, a, b + 1), g = (st.pveFut = st.pveFut || {}), per = (k) => s[k] / days;
    const mats = loot.filter(r => kxInRange(r.got_at)).reduce((x, r) => { const m = pvMatInfo(+r.item_type, +r.item_id); return m ? x + (+r.amount || 0) * Math.pow(4, m.g) / 256 : x; }, 0) / days;
    const rows = [...PV_MP.map(([k, l]) => [l, per(k)]), ['🧱 Materialien (legendär)', mats]];
    const tbl = `<table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"></th><th class="text-right">Ø <span>pro Tag</span></th><th class="text-right">30 <span>Tage</span></th><th class="text-right">90 <span>Tage</span></th><th class="text-right">365 <span>Tage</span></th></tr></thead><tbody>${rows.map(([l, v]) => `<tr class="border-t border-ink-800/60"><td class="py-1">${l}</td><td class="text-right tabular-nums">${v < 10 ? dec(v, 1) : fmt(Math.round(v))}</td>${[30, 90, 365].map(d => `<td class="text-right tabular-nums text-slate-100 font-semibold">${short(v * d)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const gk = PV_MP.some(x => x[0] === g.k) ? g.k : 'barb', tot = (k) => k === 'gem' ? pvSum(ev, loot, 0, Date.now() + 1)[k] : ev.filter(e => e.c === k).length, gn = +g.n || 0, have = tot(gk), need = Math.max(0, gn - have), dd = per(gk) > 0 ? Math.ceil(need / per(gk)) : null;
    const goal = `<div class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3 text-xs"><div class="flex flex-wrap items-center gap-2"><b class="text-slate-200">🎯 <span>Wann erreiche ich …</span></b><select data-pvfut="k" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs">${PV_MP.map(([k, l]) => `<option value="${k}" ${gk === k ? 'selected' : ''}>${l}</option>`).join('')}</select>${pvNum('data-pvfut="n"', g.n, 'z. B. 10000', 'w-28')}<span class="text-slate-400"><span>gesamt</span> – <span>jetzt</span> ${fmt(have)}</span></div>
      ${gn ? `<div class="mt-2 text-sm">${need === 0 ? '✔ <span>Schon geschafft!</span>' : dd == null ? '<span>Im Zeitraum noch nichts gemacht.</span>' : `<span>Noch</span> <b>${fmt(need)}</b> → <span>bei deinem Tempo am</span> <b class="text-gold-200">${new Date(Date.now() + dd * PV_DAY).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}</b> <span class="text-slate-500">(${fmt(dd)} <span>Tage</span>)</span>`}</div>` : ''}</div>`;
    const gm = (st.pveGemGoal = st.pveGemGoal || {}), gath = (rsRows || []).filter(r => String(r.pid) === acc && +r.type === 5 && kxInRange(r.t)).reduce((x, r) => x + (+r.val || 0), 0) / days, gpd = per('gem') + gath + (+gm.extra || 0);
    const now = +gm.now || 0, tgt = +gm.n || 0, dG = tgt > now && gpd > 0 ? Math.ceil((tgt - now) / gpd) : null, byDate = gm.date ? Math.ceil((Date.parse(gm.date + 'T00:00:00') - Date.now()) / PV_DAY) : null;
    const gemBox = `<div class="mt-3 rounded-xl border border-pink-500/30 bg-pink-500/5 p-3 text-xs"><div class="flex flex-wrap items-end gap-2"><b class="text-pink-200 basis-full">💠 <span>Edelstein-Ziel</span></b>
      <label class="flex flex-col gap-1"><span class="text-slate-400">Edelsteine jetzt</span>${pvNum('data-pvgem="now"', gm.now, '0', 'w-28')}</label><label class="flex flex-col gap-1"><span class="text-slate-400">Ziel</span>${pvNum('data-pvgem="n"', gm.n, 'z. B. 50000', 'w-28')}</label>
      <label class="flex flex-col gap-1"><span class="text-slate-400">bis (optional)</span><input type="date" data-pvgem="date" value="${esc(gm.date || '')}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs"></label><label class="flex flex-col gap-1"><span class="text-slate-400">+ sonst pro Tag (Daily, VIP …)</span>${pvNum('data-pvgem="extra"', gm.extra, '0', 'w-24')}</label></div>
      <div class="mt-2 grid sm:grid-cols-3 gap-2"><div class="rounded-lg bg-ink-900/60 p-2"><div class="text-slate-400">Ø <span>pro Tag</span></div><b class="text-lg tabular-nums">${fmt(Math.round(gpd))}</b></div>
        <div class="rounded-lg bg-ink-900/60 p-2"><div class="text-slate-400"><span>Kontostand in 30 Tagen</span></div><b class="text-lg tabular-nums text-pink-200">${fmt(Math.round(now + gpd * 30))}</b></div>
        <div class="rounded-lg bg-ink-900/60 p-2"><div class="text-slate-400"><span>Ziel erreicht</span></div><b class="text-lg">${!tgt ? '–' : now >= tgt ? '✔' : dG == null ? '–' : new Date(Date.now() + dG * PV_DAY).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' })}</b>${byDate != null && tgt > now ? `<div class="${dG != null && dG <= byDate ? 'text-emerald-300' : 'text-red-300'}">${dG != null && dG <= byDate ? '✔ <span>klappt bis zum Datum</span>' : `<span>bis zum Datum fehlen</span> ${fmt(Math.max(0, Math.round(tgt - now - gpd * Math.max(0, byDate))))}`}</div>` : ''}</div></div></div>`;
    return pvSec('future', '🔮 <span>Zukunftsrechner</span>', tbl + goal + gemBox, `<span>Dein Ø im gewählten Zeitraum</span> (${fmt(days)} <span>Tage</span>) – <span>so viel kommt zusammen, wenn du so weitermachst.</span>`);
  }
  function pvFortHtml(st, acc, ev, loot, a, b) {
    const F = ev.filter(e => e.c === 'fort' && e.t >= a && e.t <= b); if (!F.length) return '';
    const g = (st.pveGoal || {}).fort || {}, wg = +g.n ? (g.per === 'week' ? +g.n : +g.n * 7) : 0, fAp = pvApOf(st, acc, '').fort;
    const W = new Map(); F.forEach(e => { const k = pvWk(e.t); W.set(k, (W.get(k) || 0) + 1); });
    const WL = [...W.entries()].sort((x, y) => x[0] - y[0]).slice(-16);
    const LV = new Map(); F.forEach(e => LV.set(e.lv || 0, (LV.get(e.lv || 0) || 0) + 1)); const lvMax = Math.max(1, ...LV.values());
    const FL = loot.filter(r => kxLootCat(r) === 'fort'), BL = new Map(); FL.forEach(r => { const t = Date.parse(r.got_at); let best = null; F.forEach(e => { if (e.t <= t + 6e4 && t - e.t <= 15 * 6e4 && (!best || e.t > best.t)) best = e; }); const k = best ? best.lv || 0 : '?'; const o = BL.get(k) || BL.set(k, { v: 0, gem: 0 }).get(k); o.v += pvGemVal(r); o.gem += pvGem(r); });
    const lvRows = [...LV.entries()].sort((x, y) => y[0] - x[0]).map(([lv, n]) => { const o = BL.get(lv) || { v: 0, gem: 0 }; return `<tr class="border-t border-ink-800/60"><td class="py-1">Lv ${lv || '?'}</td><td class="w-1/3"><div class="h-2 rounded bg-ink-800"><div class="h-2 rounded bg-amber-400/80" style="width:${n / lvMax * 100}%"></div></div></td><td class="text-right tabular-nums">${fmt(n)}</td><td class="text-right tabular-nums text-pink-200">${o.gem ? dec(o.gem / n, 0) : '–'}</td></tr>`; }).join('');
    const avgLv = F.filter(e => e.lv).reduce((s, e) => s + e.lv, 0) / Math.max(1, F.filter(e => e.lv).length);
    // Wochen-Rechnung (So–Sa): Truhe 7.500 AP nur in Wochen mit Forts, AP-Items aus der Fort-Beute derselben Woche
    const AP_IT = { 124: 100, 182: 50 }, pSrc = (pvPassive().apSrc || {}).afort, chestW = 7500 * (pSrc && +pSrc.pct ? +pSrc.pct : 100) / 100;
    const WK = new Map(); F.forEach(e => { const k = pvWk(e.t), o = WK.get(k) || WK.set(k, { n: 0, back: 0 }).get(k); o.n++; });
    FL.forEach(r => { const t = Date.parse(r.got_at); if (!t || !(+r.item_type === 2 && AP_IT[+r.item_id])) return; const o = WK.get(pvWk(t)); if (o) o.back += AP_IT[+r.item_id] * (+r.amount || 0); });
    const WKL = [...WK.entries()].sort((x, y) => y[0] - x[0]).map(([k, o]) => ({ k, n: o.n, used: o.n * fAp, back: o.back, chest: chestW }));
    const used = WKL.reduce((s2, w) => s2 + w.used, 0), back = WKL.reduce((s2, w) => s2 + w.back, 0), chest = WKL.length * chestW, ret = back + chest;
    const tiles = `<div class="grid grid-cols-2 lg:grid-cols-5 gap-2 mb-3">${kbPveTile('🏯', 'Forts', fmt(F.length), avgLv ? 'Ø Lv ' + dec(avgLv, 1) : '', '#facc15')}${kbPveTile('🔥', 'AP verbraucht', short(used), `${fAp} AP <span>je Fort</span>`, '#fb923c')}${kbPveTile('↩️', 'AP zurück (Forts)', short(back), '<span>AP-Items aus der Fort-Beute</span>', '#34d399')}${kbPveTile('🎁', 'AP Allianz-Truhe', short(chest), `${fmt(WKL.length)} × ${short(chestW)} AP · <span>nur Wochen mit Forts</span>`, '#38bdf8')}${kbPveTile('⚖️', 'Zurückbekommen', used ? dec(ret / used * 100, 0) + ' %' : '–', `${short(ret)} <span>von</span> ${short(used)} AP`, ret >= used ? '#34d399' : '#facc15')}</div>`;
    const wd = (k) => { const e = new Date(k); e.setDate(e.getDate() + 6); return new Date(k).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ' – ' + e.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); };
    const wkTbl = `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 mb-3"><div class="text-sm font-semibold text-slate-200 mb-1">🗓️ <span>Wochen-Übersicht</span> <span class="text-[11px] text-slate-500 font-normal">(So–Sa)</span></div><div class="overflow-x-auto max-h-80 overflow-y-auto"><table class="w-full text-xs"><thead class="sticky top-0 bg-ink-950"><tr class="text-slate-500"><th class="text-left py-1"><span>Woche</span></th><th class="text-right"><span>Forts</span></th><th class="text-right"><span>AP verbraucht</span></th><th class="text-right"><span>AP zurück</span></th><th class="text-right"><span>Truhe</span></th><th class="text-right"><span>Zurück</span> %</th></tr></thead><tbody>${WKL.map(w => { const r2 = w.back + w.chest, pc = w.used ? r2 / w.used * 100 : 0; return `<tr class="border-t border-ink-800/60"><td class="py-1 whitespace-nowrap tabular-nums">${wd(w.k)}${w.k === pvWk(Date.now()) ? ' <span class="text-emerald-300">· <span>läuft</span></span>' : ''}</td><td class="text-right tabular-nums">${fmt(w.n)}</td><td class="text-right tabular-nums text-orange-300">${fmt(w.used)}</td><td class="text-right tabular-nums text-emerald-300">${fmt(w.back)}</td><td class="text-right tabular-nums text-sky-300">${fmt(w.chest)}</td><td class="text-right tabular-nums font-semibold ${pc >= 100 ? 'text-emerald-300' : 'text-amber-300'}">${w.used ? dec(pc, 0) + ' %' : '–'}</td></tr>`; }).join('')}</tbody></table></div><div class="text-[10px] text-slate-500 mt-1"><span>Die Allianz-Truhe (7.500 AP) zählt nur in Wochen, in denen du Forts gemacht hast.</span></div></div>`;
    const FD = new Map(); F.forEach(e => { const k = pvDk(e.t), o = FD.get(k) || FD.set(k, { n: 0 }).get(k); o.n++; });
    const perDay = `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 mb-3"><div class="text-sm font-semibold text-slate-200 mb-1">📅 <span>Pro Tag</span> <span class="text-[11px] text-slate-500 font-normal">– ${pvNTxt()}</span></div>${pvDayChart({ map: FD, sets: [['n', '#facc15', 'Forts']], end: pvEnd() })}</div>`;
    return pvSec('fort', '🏯 <span>Forts</span>', tiles + wkTbl + perDay + `<div class="grid lg:grid-cols-2 gap-3"><div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">📅 <span>Forts pro Woche</span> <span class="text-[11px] text-slate-500 font-normal">(So–Sa)</span></div>${pvChart({ labels: WL.map(([k]) => new Date(k).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })), sets: [{ n: 'Forts', col: '#facc15', v: WL.map(x => x[1]) }], goal: wg, h: 150 })}</div>
      <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">🎚️ <span>Level & Beute pro Fort</span></div><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1">Level</th><th></th><th class="text-right"><span>Forts</span></th><th class="text-right">💠 / Fort</th></tr></thead><tbody>${lvRows}</tbody></table></div></div>`, 'Im gewählten Zeitraum. Die gestrichelte Linie ist dein Wochenziel.');
  }
  function pvBaulurHtml(st, acc, ev, loot, a, b) {
    const Er = ev.filter(e => e.c === 'baulur' && pvHome(e) && e.t >= a && e.t <= b); if (!Er.length) return '';
    const iron = Er.filter(e => e.bt === 30).length, kh = Er.filter(e => e.bt === 28).length, tot = Er.length, norm = tot - iron - kh;
    const bGem = loot.filter(r => kxLootCat(r) === 'baulur').reduce((s2, r) => { const t = Date.parse(r.got_at); return t >= a && t <= b ? s2 + pvGem(r) : s2; }, 0);
    const att = (kbRows || []).filter(r => !r.is_pvp && String(r.player_id) === acc && [28, 29, 30, 47].includes(+r.npc_btype) && !(+r.server_id >= 10000) && (() => { const t = Date.parse(r.battle_start); return t >= a && t <= b; })()).length;
    const tiles = `<div class="grid grid-cols-2 lg:grid-cols-5 gap-2">${kbPveTile('🐗', 'Baulurs gesamt', fmt(tot), `<span>Kills</span> · ${fmt(att)} <span>Angriffe</span>`, '#f97316')}${kbPveTile('💠', 'Edelsteine gesamt', fmt(bGem), `Ø ${dec(bGem / tot, 1)} <span>pro Kill</span>`, '#f472b6')}${kbPveTile('💪', 'Ironhand Baulur', fmt(iron), dec(iron / tot * 100, 1) + ' %', '#f87171')}${kbPveTile('💰', 'Miser Khaolak', fmt(kh), dec(kh / tot * 100, 1) + ' %', '#facc15')}${kbPveTile('🎲', 'Khaolak-Chance', dec(kh / tot * 100, 1) + ' %', kh ? `<span>etwa jeder</span> ${fmt(Math.round(tot / kh))}. Baulur` : '<span>noch keiner</span>', '#facc15')}</div>`;
    const lootCmp = (() => { const BL = loot.filter(r => kxLootCat(r) === 'baulur'); const by = { iron: { sp: 0, gem: 0, n: iron }, kh: { sp: 0, gem: 0, n: kh } };
      const EB = Er.filter(e => e.bt === 30 || e.bt === 28), nah = (t) => {   // nächster Kill (höchstens 10 min entfernt) – die Liste ist nach Zeit sortiert, also halbieren statt alles durchgehen
        let lo = 0, hi = EB.length; while (lo < hi) { const m = (lo + hi) >> 1; if (EB[m].t < t) lo = m + 1; else hi = m; } let v = lo - 1; while (v > 0 && EB[v - 1].t === EB[v].t) v--;
        const A = v >= 0 ? EB[v] : null, B = EB[lo] || null, b = A && B ? (t - A.t <= B.t - t ? A : B) : A || B; return b && Math.abs(b.t - t) <= 10 * 6e4 ? b : null; };
      BL.forEach(r => { const t = Date.parse(r.got_at), best = nah(t); if (!best) return; const o = by[best.bt === 30 ? 'iron' : 'kh']; o.gem += pvGem(r); if (kxGroupOf(+r.item_type, +r.item_id) === 'speed') { const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x) o.sp += x.min * (+r.amount || 0); } });
      return `<div class="mt-3 grid sm:grid-cols-2 gap-2">${[['iron', '💪 Ironhand Baulur', '#f87171'], ['kh', '💰 Miser Khaolak', '#facc15']].map(([k, l, c]) => { const o = by[k]; return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 text-xs"><b style="color:${c}">${l}</b><div class="mt-1 flex justify-between"><span class="text-slate-400">💠 <span>pro Kill</span></span><b class="tabular-nums">${o.n ? dec(o.gem / o.n, 1) : '–'}</b></div><div class="flex justify-between"><span class="text-slate-400">⏩ <span>Beschleuniger pro Kill</span></span><b class="tabular-nums">${o.n ? pvZeit(o.sp / o.n) : '–'}</b></div></div>`; }).join('')}</div>`; })();
    const BD = new Map();
    Er.forEach(e => { const k = pvDk(e.t), o = BD.get(k) || BD.set(k, { n: 0, gem: 0, sp: 0 }).get(k); o.n++; });
    loot.filter(r => kxLootCat(r) === 'baulur').forEach(r => { const t = Date.parse(r.got_at); if (!t || t < a || t > b) return; const k = pvDk(t), o = BD.get(k) || BD.set(k, { n: 0, gem: 0, sp: 0 }).get(k); o.gem += pvGem(r); if (kxGroupOf(+r.item_type, +r.item_id) === 'speed') { const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x) o.sp += x.min * (+r.amount || 0) / 60; } });
    const BDr = new Map([...BD.entries()].map(([k, o]) => [k, { ...o, sp: Math.round(o.sp * 10) / 10 }])), endB = pvEnd();
    const perDay = `<div class="mt-3 grid gap-3"><div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">📅 <span>Baulurs pro Tag</span> <span class="text-[11px] text-slate-500 font-normal">– <span>mit Edelsteinen</span></span></div>${pvDayChart({ map: BDr, sets: [['n', '#f97316', 'Baulurs']], line: ['gem', '#f472b6', 'Edelsteine'], end: endB })}</div>
      <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">⏩ <span>Beschleuniger pro Tag</span> <span class="text-[11px] text-slate-500 font-normal">(<span>Stunden</span>)</span></div>${pvDayChart({ map: BDr, sets: [['sp', '#a78bfa', 'Beschleuniger (Std.)']], end: endB, fmtV: (v) => dec(v, 1) })}</div></div>`;
    return pvSec('baulur', '🐗 <span>Baulurs</span>', tiles + perDay + lootCmp + pvBaulurMap(st, acc, Er), 'Nur Baulurs im Heimatkönigreich (nicht auf der KvK-Karte). Eine Belohnungs-Mail = ein Kill.');
  }
  function pvBaulurMap(st, acc, E) {   // 🗺️ nur die Koordinaten + beste Route für deine Märsche (Start = deine Stadt)
    let P = E.filter(e => e.x != null && e.y != null); if (P.length < 2) return '';
    const city = (() => { const c = P.slice().reverse().find(e => e.cx != null && e.cy != null); return c ? { x: c.cx, y: c.cy } : { x: P.reduce((s, e) => s + e.x, 0) / P.length, y: P.reduce((s, e) => s + e.y, 0) / P.length }; })();
    const U = new Map(); P.slice().reverse().forEach(e => { const k = Math.round(e.x / 3) + '|' + Math.round(e.y / 3); if (!U.has(k)) U.set(k, { x: e.x, y: e.y, bt: e.bt, t: e.t }); });
    let pts = [...U.values()].slice(0, 120);   // die neuesten 120 Orte
    const nmDef = pvApCfg(st, acc).m.length || 5, nm = Math.max(1, Math.min(7, +st.pveRoutes || nmDef, pts.length)), d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    // k-means: Orte in nm Gruppen, dann je Gruppe nächster-Nachbar-Weg ab der Stadt + 2-opt
    let C = pts.slice().sort((p, q) => Math.atan2(p.y - city.y, p.x - city.x) - Math.atan2(q.y - city.y, q.x - city.x)).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / nm)) === 0).slice(0, nm).map(p => ({ x: p.x, y: p.y }));
    let G = [];
    for (let it = 0; it < 12; it++) { G = C.map(() => []); pts.forEach(p => { let bi = 0; C.forEach((c, i) => { if (d(p, c) < d(p, C[bi])) bi = i; }); G[bi].push(p); }); C = G.map((g, i) => g.length ? { x: g.reduce((s, p) => s + p.x, 0) / g.length, y: g.reduce((s, p) => s + p.y, 0) / g.length } : C[i]); }
    const routes = G.filter(g => g.length).map(g => { const R0 = [], left = g.slice(); let cur = city; while (left.length) { left.sort((a, b) => d(cur, a) - d(cur, b)); cur = left.shift(); R0.push(cur); }
      for (let imp = true, k = 0; imp && k < 30; k++) { imp = false; for (let i = 0; i < R0.length - 1; i++) for (let j = i + 1; j < R0.length; j++) { const a0 = i ? R0[i - 1] : city, a1 = R0[i], b0 = R0[j], b1 = R0[j + 1]; const before = d(a0, a1) + (b1 ? d(b0, b1) : 0), after = d(a0, b0) + (b1 ? d(a1, b1) : 0); if (after < before - 1e-6) { R0.splice(i, j - i + 1, ...R0.slice(i, j + 1).reverse()); imp = true; } } }
      return R0; });
    const xs = pts.map(e => e.x).concat(city.x), ys = pts.map(e => e.y).concat(city.y), x0 = Math.min(...xs) - 15, x1 = Math.max(...xs) + 15, y0 = Math.min(...ys) - 15, y1 = Math.max(...ys) + 15, sp = Math.max(x1 - x0, y1 - y0, 40);
    const W = 520, sx = (x) => (x - x0) / sp * W, sy = (y) => W - (y - y0) / sp * W, COL = ['#22d3ee', '#f472b6', '#facc15', '#a3e635', '#c084fc', '#fb7185', '#60a5fa'];
    const len = (R0) => R0.reduce((s, p, j) => s + d(j ? R0[j - 1] : city, p), 0);
    const rt = routes.map((R0, i) => `<polyline fill="none" stroke="${COL[i]}" stroke-width="1.6" stroke-opacity=".8" points="${[city].concat(R0).map(p => `${sx(p.x)},${sy(p.y)}`).join(' ')}"/>`).join('');
    const dots = routes.map((R0, i) => R0.map((p, j) => `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="${R0.length <= 20 ? 6 : 3.5}" fill="${COL[i]}" stroke="${p.bt === 28 ? '#facc15' : p.bt === 30 ? '#f87171' : '#0b1020'}" stroke-width="1.5"><title>X ${Math.round(p.x)} Y ${Math.round(p.y)}</title></circle>${R0.length <= 20 ? `<text x="${sx(p.x)}" y="${sy(p.y) + 3}" font-size="7" font-weight="700" fill="#0b1020" text-anchor="middle">${j + 1}</text>` : ''}`).join('')).join('');
    const list = routes.map((R0, i) => `<div class="text-xs py-1 border-t border-ink-800/60"><b style="color:${COL[i]}">🛡️ <span>Marsch</span> ${i + 1}</b> <span class="text-slate-500">· ${fmt(R0.length)} <span>Orte</span> · ${fmt(Math.round(len(R0)))} <span>Felder</span></span><div class="text-[11px] text-slate-400 tabular-nums" translate="no">${R0.slice(0, 12).map((p, j) => `${j + 1}: X ${Math.round(p.x)} Y ${Math.round(p.y)}`).join(' → ')}${R0.length > 12 ? ' → …' : ''}</div></div>`).join('');
    return `<div class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="flex flex-wrap items-center gap-2 mb-2"><b class="text-sm text-slate-200">🗺️ <span>Baulur-Karte & beste Route</span></b><span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px] font-bold">TEST</span><span class="text-[11px] text-slate-500">${fmt(pts.length)} <span>Orte</span></span>
      <span class="ml-auto flex gap-1">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-pvroutes="${n}" aria-pressed="${nm === n}" class="seg-btn rounded-lg px-2 py-0.5 text-xs font-semibold">${n}</button>`).join('')}</span><span class="text-[11px] text-slate-500">Märsche</span></div>
      <div class="flex flex-wrap gap-3"><svg viewBox="0 0 ${W} ${W}" style="width:min(100%,32rem)" class="rounded-lg bg-ink-900 border border-ink-700">${rt}${dots}<g><rect x="${sx(city.x) - 7}" y="${sy(city.y) - 7}" width="14" height="14" rx="3" fill="#f5c542"/><text x="${sx(city.x)}" y="${sy(city.y) - 10}" font-size="10" fill="#f5c542" text-anchor="middle">🏰</text></g></svg>
      <div class="flex-1 min-w-[14rem] text-[11px] text-slate-400"><span>Jede Farbe = ein Marsch. Er startet an deiner Stadt und läuft seine Orte in der kürzesten Reihenfolge ab.</span> <span>Rand rot = Ironhand, gelb = Khaolak.</span><div class="mt-2 space-y-1">${routes.map((R0, i) => `<div><b style="color:${COL[i]}">🛡️ <span>Marsch</span> ${i + 1}</b> · ${fmt(R0.length)} <span>Orte</span> · ${fmt(Math.round(len(R0)))} <span>Felder</span></div>`).join('')}</div></div></div>
      <details class="mt-2"><summary class="cursor-pointer text-xs text-slate-300">📍 <span>Koordinaten anzeigen</span></summary>${list}</details></div>`;
  }
  function pvKaharHtml(st, acc, ev, a, b, k) {   // nur bei KvK-PvE · aufgeteilt nach Kampfzone (Pass 4, Altar, Pass 7, Königsland)
    const E = ev.filter(e => e.c === 'kahar' && e.t >= a && e.t <= b); if (!E.length) return '';
    let hh = null, mm = null, tKl = null; try { hh = { ...hmCfg(st) }; if (k && k.c) hh.map = kbKvkMap(k.c) || hh.map; mm = hmMap(hh); const phK = k && k.c ? ((((st.kvkEdit || {})[k.c] || {}).ph || {}).kl) : null; tKl = phK ? Date.parse(phK) : null; } catch { }
    const Z = { z4: 0, alt: 0, p7: 0, kl: 0, other: 0 }; E.forEach(e => { let g = null; try { g = tKl && e.t >= tKl ? 'kl' : kbZoneGrp2(kbZoneOf(e.r, hh, mm)); } catch { } if (g === 'z5' || g === 'z6' || !g || !(g in Z)) g = g === 'z4' ? 'z4' : (g in Z ? g : 'other'); Z[g]++; });
    const D = new Map(); E.forEach(e => { const k2 = pvDk(e.t), o = D.get(k2) || D.set(k2, { n: 0, cry: 0 }).get(k2); o.n++; o.cry += KB_KAHAR_CRY; });
    const ZL = [['z4', 'Pass 4', '#34d399'], ['alt', 'Altar', '#c084fc'], ['p7', 'Pass 7', '#f97316'], ['kl', 'Königsland', '#f5c542'], ['other', 'Sonstige', '#94a3b8']].filter(([z]) => z !== 'other' || Z.other);
    return `<div class="mt-4 rounded-xl border border-purple-500/30 bg-purple-500/5 p-3"><div class="text-sm font-semibold text-purple-200 mb-2">👹 <span>Kahar</span></div><div class="grid grid-cols-2 lg:grid-cols-3 gap-2 mb-2">${kbPveTile('👹', 'Kahar', fmt(E.length), '', '#c084fc')}${kbPveTile('💎', 'Kahar-Kristalle', short(E.length * KB_KAHAR_CRY), '45.000 <span>je Kahar</span>', '#38bdf8')}${kbPveTile('🏆', 'Meiste an einem Tag', fmt(Math.max(...[...D.values()].map(o => o.n))), '', '#c084fc')}</div>
      <div class="grid grid-cols-2 sm:grid-cols-${ZL.length} gap-2 mb-3">${ZL.map(([z, l, c]) => `<div class="rounded-xl border px-3 py-2" style="border-color:${c}55;background:${c}10"><div class="text-[11px]" style="color:${c}">⚔️ <span>${l}</span></div><div class="text-xl font-bold tabular-nums text-slate-100">${fmt(Z[z])}</div><div class="text-[10px] text-slate-500">${short(Z[z] * KB_KAHAR_CRY)} <span>Kristalle</span></div></div>`).join('')}</div>
      ${pvDayChart({ map: D, sets: [['n', '#c084fc', 'Kahar']], line: ['cry', '#38bdf8', 'Kristalle'], end: Math.min(b, Date.now()) })}</div>`;
  }
  function pvReviewHtml(st, acc, ev, loot) {
    const M = new Map(); const add = (t, k, v) => { const d = new Date(t), key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), o = M.get(key) || M.set(key, { barb: 0, fort: 0, baulur: 0, gem: 0, Heilung: 0, Training: 0, Universal: 0, days: new Map() }).get(key); if (o[k] == null) return; o[k] += v; if (PV_MP.some(x => x[0] === k) && k !== 'gem') o.days.set(pvDk(t), (o.days.get(pvDk(t)) || 0) + v); };
    ev.forEach(e => add(e.t, e.c, 1)); loot.forEach(r => { const t = Date.parse(r.got_at); if (!t) return; const g = pvGem(r); if (g) add(t, 'gem', g); if (kxGroupOf(+r.item_type, +r.item_id) === 'speed') { const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x && ['Heilung', 'Training', 'Universal'].includes(x.t)) add(t, x.t, x.min * (+r.amount || 0)); } });
    const SPC = [['Heilung', '❤️ Heilen'], ['Training', '⚔️ Training'], ['Universal', '⏩ Universal']], dd2 = pvZeit;
    const L = [...M.entries()].sort((x, y) => y[0].localeCompare(x[0])).slice(0, 12); if (!L.length) return '';
    const MN = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const tbl = `<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"><span>Monat</span></th>${PV_MP.map(([, l]) => `<th class="text-right">${l}</th>`).join('')}${SPC.map(([, l]) => `<th class="text-right whitespace-nowrap">${l}</th>`).join('')}</tr></thead><tbody>${L.map(([k, o]) => { const best = [...o.days.entries()].sort((x, y) => y[1] - x[1])[0]; return `<tr class="border-t border-ink-800/60"><td class="py-1">${MN[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}</td>${PV_MP.map(([m]) => `<td class="text-right tabular-nums">${short(o[m])}</td>`).join('')}${SPC.map(([m]) => `<td class="text-right tabular-nums text-violet-300">${dd2(o[m])}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
    return pvSec('review', '🗓️ <span>Rückblick</span>', tbl, 'Monat für Monat – unabhängig vom gewählten Zeitraum. Beschleuniger ohne Bau und Forschung. Die Jahres-Summen stehen oben im Vergleich.');
  }
  var PV_CM = [['barb', '🪓 Barbaren', '#34d399'], ['fort', '🏯 Forts', '#facc15'], ['baulur', '🐗 Baulurs', '#f97316'], ['gem', '💠 Edelsteine', '#f472b6'], ['ap', '⚡ AP verbraucht', '#facc15']];
  function pvSeries(st, acc, ev, loot, metric, gran, n) {
    const key = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); if (gran === 'week') return pvWk(t); if (gran === 'month') d.setDate(1); return d.getTime(); };
    const m = new Map(), add = (t, v) => { const k = key(t); m.set(k, (m.get(k) || 0) + v); };
    if (['barb', 'fort', 'baulur'].includes(metric)) ev.filter(e => e.c === metric).forEach(e => add(e.t, 1));
    else if (metric === 'ap') { pvChains(ev).forEach(c => { const a = pvApOf(st, acc, c.mk); let u = 0; for (let j = 0; j < c.n; j++) u += Math.max(a.min, a.base - a.step * j); add(c.a, u); }); ev.filter(e => e.c === 'fort').forEach(e => add(e.t, pvApOf(st, acc, '').fort)); }
    else loot.forEach(r => { const t = Date.parse(r.got_at); if (!t) return; const v = metric === 'gem' ? pvGem(r) : pvGemVal(r); if (v) add(t, v); });
    const ks = [...m.keys()].sort((a, b) => a - b).slice(-(n || 30)), f = gran === 'month' ? { month: 'short', year: '2-digit' } : { day: '2-digit', month: '2-digit' };
    return { labels: ks.map(k => new Date(k).toLocaleDateString('de-DE', f)), v: ks.map(k => m.get(k)) };
  }
  function pvCustomHtml(st, acc, ev, loot) {   // steckt im Kampfverlauf
    const C = (st.pveCharts = (st.pveCharts || []).filter(c => PV_CM.some(x => x[0] === c.m))), LY = (st.pveLayouts = st.pveLayouts || []);
    const ch = C.map((c, i) => { const S = pvSeries(st, acc, ev, loot, c.m, c.g, +c.n || 30), M = PV_CM.find(x => x[0] === c.m) || PV_CM[0];
      const M2 = c.m2 ? PV_CM.find(x => x[0] === c.m2) : null, S2 = M2 ? pvSeries(st, acc, ev, loot, c.m2, c.g, +c.n || 30) : null;
      const labels = S2 ? [...new Set(S.labels.concat(S2.labels))] : S.labels, map = (s) => labels.map(l => { const j = s.labels.indexOf(l); return j < 0 ? 0 : s.v[j]; });
      return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="flex items-center gap-2 mb-1"><b class="text-sm text-slate-200">${M[1]}${M2 ? ' + ' + M2[1] : ''}</b><span class="text-[11px] text-slate-500">${{ day: 'pro Tag', week: 'pro Woche', month: 'pro Monat' }[c.g] || ''}</span><button type="button" data-pvchdel="${i}" class="ml-auto text-slate-500 hover:text-red-300">✕</button></div>
        ${pvChart({ labels, sets: [{ n: M[1], col: M[2], v: map(S), type: c.t === 'line' ? 'line' : 'bar' }].concat(M2 ? [{ n: M2[1], col: M2[2], v: map(S2), type: 'line', own: true }] : []), h: 150, fmtV: short })}</div>`; }).join('');
    const sel = (a, opts, v) => `<select ${a} class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs">${opts.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const nw = st._pvNew || { m: 'barb', g: 'day', t: 'bar', m2: '' };
    const add = `<div class="flex flex-wrap items-center gap-2 text-xs"><b class="text-slate-300">➕ <span>Neues Diagramm</span>:</b>${sel('data-pvnew="m"', PV_CM.map(x => [x[0], x[1]]), nw.m)}${sel('data-pvnew="m2"', [['', '– kein zweiter Wert']].concat(PV_CM.map(x => [x[0], '+ ' + x[1]])), nw.m2)}${sel('data-pvnew="g"', [['day', 'pro Tag'], ['week', 'pro Woche'], ['month', 'pro Monat']], nw.g)}${sel('data-pvnew="t"', [['bar', '📊 Balken'], ['line', '📈 Linie']], nw.t)}<button type="button" data-pvnewgo class="rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 font-bold px-3 py-1">✔ <span>Hinzufügen</span></button></div>`;
    return `<div class="mt-4 border-t border-ink-800 pt-3"><div class="text-sm font-semibold text-slate-200 mb-2">🧪 <span>Eigene Diagramme</span></div>${add}${ch ? `<div class="grid lg:grid-cols-2 gap-3 mt-3">${ch}</div>` : ''}</div>`;
  }
  function pvPeriodHtml(st, acc, ev, loot) {
    const P = (st.pvePer = st.pvePer || {}), d = (k) => P[k] || '', ok = P.af && P.at && P.bf && P.bt;
    const inp = (k) => `<input type="date" data-pvper="${k}" value="${esc(d(k))}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs">`;
    const kv = kbAccKvks(acc).slice(0, 4), quick = kv.length ? `<span class="text-[11px] text-slate-500">KvK:</span>${kv.map((k, i) => `<button type="button" data-pvperkvk="${i}" class="rounded-lg border border-ink-600 px-2 py-0.5 text-[11px]" translate="no">🏁 ${esc(k.n || k.c)}</button>`).join('')}` : '';
    let body = '<div class="text-xs text-slate-500 mt-2">Zwei Zeiträume eintragen – oder bei A/B ein KvK antippen.</div>';
    if (ok) { const ra = (f, t) => [Date.parse(f + 'T00:00:00'), Date.parse(t + 'T23:59:59') + 1], A = ra(P.af, P.at), B = ra(P.bf, P.bt), sA = pvSum(ev, loot, ...A), sB = pvSum(ev, loot, ...B), dA = Math.max(1, Math.round((A[1] - A[0]) / PV_DAY)), dB = Math.max(1, Math.round((B[1] - B[0]) / PV_DAY));
      body = `<table class="w-full text-xs mt-3"><thead><tr class="text-slate-500"><th class="text-left py-1"></th><th class="text-right">A (${dA} <span>Tage</span>)</th><th class="text-right">B (${dB} <span>Tage</span>)</th><th class="text-right">A Ø/<span>Tag</span></th><th class="text-right">B Ø/<span>Tag</span></th><th class="text-right">Ø A↔B</th></tr></thead><tbody>${PV_MP.map(([k, l]) => `<tr class="border-t border-ink-800/60"><td class="py-1">${l}</td><td class="text-right tabular-nums font-semibold">${short(sA[k])}</td><td class="text-right tabular-nums">${short(sB[k])}</td><td class="text-right tabular-nums">${short(sA[k] / dA)}</td><td class="text-right tabular-nums">${short(sB[k] / dB)}</td><td class="text-right">${pvPct(sA[k] / dA, sB[k] / dB)}</td></tr>`).join('')}</tbody></table>`; }
    return pvSec('period', '⚖️ <span>Zwei Zeiträume vergleichen</span>', `<div class="flex flex-wrap items-center gap-2 text-xs"><b class="text-sky-200">A</b>${inp('af')}<span>–</span>${inp('at')}<b class="text-pink-200 ml-3">B</b>${inp('bf')}<span>–</span>${inp('bt')}<select data-pvperk class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs"><option value="a">KvK → A</option><option value="b" ${st._pvPerK === 'b' ? 'selected' : ''}>KvK → B</option></select>${quick}</div>${body}`, 'Ø pro Tag macht unterschiedlich lange Zeiträume vergleichbar.');
  }
  var PV_SECS = [['loot', '🎁 Beute'], ['goals', '🎯 Ziele'], ['cmp', '📈 Vergleich'], ['ap', '⚡ AP'], ['future', '🔮 Zukunft'], ['fort', '🏯 Forts'], ['baulur', '🐗 Baulurs'], ['trend', '📊 Kampfverlauf'], ['review', '🗓️ Rückblick'], ['period', '⚖️ Zeiträume']];
  function pvOrder(st) { const o = (Array.isArray(st.pveOrder) ? st.pveOrder : []).filter(k => PV_SECS.some(x => x[0] === k)); PV_SECS.forEach(([k]) => { if (!o.includes(k)) o.push(k); }); return o; }
  function pvViewBar(st) {   // ⚙️ ganz oben: welche Bereiche du sehen willst und in welcher Reihenfolge (+ Layouts speichern)
    const O = pvOrder(st), hide = new Set(st.pveHide || []), LY = (st.pveLayouts = st.pveLayouts || []), nm = (k) => (PV_SECS.find(x => x[0] === k) || [k, k])[1];
    const row = (k, i) => `<div class="flex items-center gap-1 rounded-lg border ${hide.has(k) ? 'border-ink-700 opacity-50' : 'border-ink-600 bg-ink-900/60'} px-1.5 py-1"><button type="button" data-pvhide="${k}" class="px-1" title="ein/aus">${hide.has(k) ? '🚫' : '👁'}</button><span class="text-xs flex-1 min-w-[6.5rem]">${nm(k)}</span>
      <button type="button" data-pvmv="${k}" data-d="top" class="px-1 text-slate-400 hover:text-gold-200" title="ganz oben">⤒</button><button type="button" data-pvmv="${k}" data-d="-1" class="px-1 text-slate-400 hover:text-gold-200 ${i ? '' : 'opacity-30'}" title="hoch">▲</button><button type="button" data-pvmv="${k}" data-d="1" class="px-1 text-slate-400 hover:text-gold-200 ${i < O.length - 1 ? '' : 'opacity-30'}" title="runter">▼</button><button type="button" data-pvmv="${k}" data-d="bottom" class="px-1 text-slate-400 hover:text-gold-200" title="ganz unten">⤓</button></div>`;
    const lay = `<div class="flex flex-wrap items-center gap-2 text-xs mt-3"><b class="text-slate-300">💾 <span>Layouts</span>:</b>${LY.map((l, i) => `<span class="inline-flex items-center rounded-lg border border-ink-600"><button type="button" data-pvlay="${i}" class="pl-2 pr-1 py-0.5">${esc(l.n)}</button><button type="button" data-pvlaydel="${i}" class="px-1.5 text-slate-500 hover:text-red-300">✕</button></span>`).join('')}<input data-pvlayname maxlength="20" placeholder="z. B. KvK-Modus" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-0.5 text-xs w-32"><button type="button" data-pvlaysave class="rounded-lg border border-gold-500/60 text-gold-200 px-2 py-0.5">💾 <span>Speichern</span></button></div>`;
    return `<details class="panel rounded-2xl px-4 py-3 mt-2" ${st.pveViewOpen ? 'open' : ''} data-pvviewdet><summary class="cursor-pointer text-sm font-semibold text-gold-200">⚙️ <span>Ansicht</span> <span class="text-[11px] text-slate-500 font-normal">– <span>welche Bereiche du siehst und an welcher Stelle</span> · ${O.filter(k => !hide.has(k)).length}/${O.length}</span></summary>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5 mt-3">${O.map(row).join('')}</div>${lay}</details>`;
  }
  function pvTrendHtml(st, acc, ev, loot) {   // Kampfverlauf + eigene Auswertung (Diagramme, Bereiche, Layouts) in einem Bereich
    if ((st.pveHide || []).includes('trend')) return '';
    const segBtn = (k, l, on) => `<button type="button" data-kbcum="${k}" aria-pressed="${on}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${l}</button>`;
    return `<section id="kbTrendBox" class="panel rounded-2xl p-4 sm:p-5 mt-3"><div class="flex flex-wrap items-center justify-between gap-2 mb-2"><h2 class="font-display text-lg text-gold-300">📊 <span>Kampfverlauf</span></h2><div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${segBtn('0', 'Pro Tag', !st.cum)}${segBtn('1', 'Kumuliert', !!st.cum)}</div></div><div class="h-64"><canvas id="kbChartPve"></canvas></div>${pvCustomHtml(st, acc, ev, loot)}</section>`;
  }
  function pvBind(el, st) {
    el.querySelectorAll('[data-pvsec]').forEach(d => d.ontoggle = () => { const o = (st.pvOpen = st.pvOpen || {}), k = d.dataset.pvsec; if ((o[k] ?? !kbPhone()) === d.open) return; o[k] = d.open; savePassive(); });
    const re = () => { savePassive(); renderKampf(); }, acc = pvAcc(st), cfg = pvApCfg(st, acc), num = (v) => v === '' ? '' : Math.max(0, +String(v).replace(/[^\d.]/g, '') || 0);
    const onCh = (sel, f) => el.querySelectorAll(sel).forEach(i => i.onchange = () => f(i));
    onCh('[data-pvgoal]', i => { const g = (st.pveGoal = st.pveGoal || {}), c = (g[i.dataset.pvgoal] = g[i.dataset.pvgoal] || {}); c.n = num(i.value); re(); });
    onCh('[data-pvgoalper]', i => { const g = (st.pveGoal = st.pveGoal || {}), c = (g[i.dataset.pvgoalper] = g[i.dataset.pvgoalper] || {}); c.per = i.value; re(); });
    onCh('[data-pvap]', i => { cfg[i.dataset.pvap] = i.tagName === 'SELECT' ? +i.value : num(i.value); st.pveApOpen = true; re(); });
    onCh('[data-pvapg]', i => { const g = (st.pveApG = st.pveApG || {}); g[i.dataset.pvapg] = num(i.value); st.pveApOpen = true; re(); });
    onCh('[data-pvapm]', i => { const m = cfg.m[+i.dataset.pvapm]; if (m) m[i.dataset.k] = num(i.value); st.pveApOpen = true; re(); });
    onCh('[data-pvapmadd]', i => { if (i.value && cfg.m.length < 7) cfg.m.push({ mk: i.value }); st.pveApOpen = true; re(); });
    el.querySelectorAll('[data-pvapmdel]').forEach(b => b.onclick = () => { cfg.m.splice(+b.dataset.pvapmdel, 1); st.pveApOpen = true; re(); });
    el.querySelectorAll('[data-pvapdet]').forEach(d => d.ontoggle = () => { st.pveApOpen = d.open; });
    onCh('[data-pvfut]', i => { const g = (st.pveFut = st.pveFut || {}); g[i.dataset.pvfut] = i.dataset.pvfut === 'k' ? i.value : num(i.value); re(); });
    onCh('[data-pvgem]', i => { const g = (st.pveGemGoal = st.pveGemGoal || {}); g[i.dataset.pvgem] = i.type === 'date' ? i.value : num(i.value); re(); });
    el.querySelectorAll('[data-pvroutes]').forEach(b => b.onclick = () => { st.pveRoutes = +b.dataset.pvroutes; re(); });
    onCh('[data-pvnew]', i => { st._pvNew = { ...(st._pvNew || { m: 'barb', g: 'day', t: 'bar', m2: '' }), [i.dataset.pvnew]: i.value }; });
    el.querySelectorAll('[data-pvnewgo]').forEach(b => b.onclick = () => { (st.pveCharts = st.pveCharts || []).push({ ...(st._pvNew || { m: 'barb', g: 'day', t: 'bar', m2: '' }), n: 30 }); re(); });
    el.querySelectorAll('[data-pvchdel]').forEach(b => b.onclick = () => { st.pveCharts.splice(+b.dataset.pvchdel, 1); re(); });
    el.querySelectorAll('[data-pvhide]').forEach(b => b.onclick = () => { const h = new Set(st.pveHide || []), k = b.dataset.pvhide; h.has(k) ? h.delete(k) : h.add(k); st.pveHide = [...h]; st.pveViewOpen = true; re(); });
    el.querySelectorAll('[data-pvlaysave]').forEach(b => b.onclick = () => { const n = (el.querySelector('[data-pvlayname]')?.value || '').trim() || 'Layout ' + ((st.pveLayouts || []).length + 1); (st.pveLayouts = st.pveLayouts || []).push({ n, hide: [...(st.pveHide || [])], order: pvOrder(st), charts: JSON.parse(JSON.stringify(st.pveCharts || [])) }); st.pveViewOpen = true; re(); });
    el.querySelectorAll('[data-pvlay]').forEach(b => b.onclick = () => { const l = st.pveLayouts[+b.dataset.pvlay]; if (!l) return; st.pveHide = [...(l.hide || [])]; if (Array.isArray(l.order)) st.pveOrder = [...l.order]; st.pveCharts = JSON.parse(JSON.stringify(l.charts || [])); re(); });
    el.querySelectorAll('[data-pvmv]').forEach(b => b.onclick = () => { const O = pvOrder(st), k = b.dataset.pvmv, i = O.indexOf(k), d = b.dataset.d; O.splice(i, 1); const j = d === 'top' ? 0 : d === 'bottom' ? O.length : Math.max(0, Math.min(O.length, i + +d)); O.splice(j, 0, k); st.pveOrder = O; st.pveViewOpen = true; re(); });
    el.querySelectorAll('[data-pvviewdet]').forEach(d => d.ontoggle = () => { st.pveViewOpen = d.open; });
    el.querySelectorAll('[data-pvlaydel]').forEach(b => b.onclick = () => { st.pveLayouts.splice(+b.dataset.pvlaydel, 1); re(); });
    onCh('[data-pvper]', i => { (st.pvePer = st.pvePer || {})[i.dataset.pvper] = i.value; re(); });
    onCh('[data-pvperk]', i => { st._pvPerK = i.value; });
    el.querySelectorAll('[data-pvperkvk]').forEach(b => b.onclick = () => { const k = kbAccKvks()[+b.dataset.pvperkvk]; if (!k) return; const P = (st.pvePer = st.pvePer || {}), s = st._pvPerK === 'b' ? 'b' : 'a'; P[s + 'f'] = k.from; P[s + 't'] = k.live ? new Date().toLocaleDateString('sv-SE') : k.to; re(); });
    // KvK-PvE + Ressourcen
    onCh('[data-pvcry]', i => { st.pveCryGoal = num(i.value.replace(/[.,\s](?=\d{3})/g, '')) || ''; re(); });
    el.querySelectorAll('[data-pvcmpkvk]').forEach(b => b.onclick = () => { st.pveCmpKvk = b.dataset.pvcmpkvk === '1'; re(); });
    el.querySelectorAll('[data-pvbmk]').forEach(b => b.onclick = () => { st.barbMk = st.barbMk === b.dataset.pvbmk ? '' : b.dataset.pvbmk; re(); });
    onCh('[data-pvtax]', i => { const t = (st.rsTax = st.rsTax || {}); t[i.dataset.pvtax] = i.tagName === 'SELECT' ? i.value : num(i.value); re(); });
  }
  // ================= 💎 KvK-PvE: Kristall-Ziel, Quellen, Prognose, KvK-Barbaren gegen Forts, Saisonvergleich =================
  function pvKvkPlusHtml(st, acc, k, a, b, days, rows, loot) {
    const evA = pvEv(acc), ev = evA.filter(e => e.t >= a && e.t <= b), CR = kbKvkCry(rows, loot);
    const src = [['🪓 Barbaren', CR.barb, '#34d399'], ['👹 Kahar', CR.kahar, '#c084fc'], ['🏯 Forts', CR.fort, '#facc15']];
    const tot = src.reduce((s, x) => s + x[1], 0), goal = +st.pveCryGoal || 100e6, pct = Math.min(100, tot / goal * 100);
    let ang = -Math.PI / 2; const pie = tot ? src.filter(x => x[1] > 0).map(([l, v, c]) => { const a1 = ang, a2 = ang + v / tot * Math.PI * 2; ang = a2; const lg = a2 - a1 > Math.PI ? 1 : 0, p = (q) => `${60 + 52 * Math.cos(q)},${60 + 52 * Math.sin(q)}`; return v / tot > 0.9999 ? `<circle cx="60" cy="60" r="52" fill="${c}"><title>${l}</title></circle>` : `<path d="M60,60 L${p(a1)} A52,52 0 ${lg} 1 ${p(a2)} Z" fill="${c}"><title>${l}: ${fmt(v)}</title></path>`; }).join('') : '';
    const seg = src.filter(x => x[1] > 0).map(([l, v, c]) => `<div class="h-3" style="width:${Math.min(100, v / goal * 100)}%;background:${c}" title="${esc(l)}: ${fmt(v)}"></div>`).join('');
    const goalBox = `<div class="rounded-xl border border-sky-500/40 bg-sky-500/5 p-3"><div class="flex flex-wrap items-center gap-2"><b class="text-sky-200">🎯 <span>Kristall-Ziel</span></b>${pvNum('data-pvcry', st.pveCryGoal ? fmt(st.pveCryGoal) : '', '100,000,000', 'w-32')}</div>
      <div class="mt-2 text-2xl font-bold tabular-nums text-slate-100">${short(tot)} <span class="text-sm text-slate-500">/ ${short(goal)} · ${dec(pct, 1)} %</span></div><div class="h-3 rounded-full bg-ink-800 mt-1 flex overflow-hidden">${seg}</div>
      <div class="flex flex-wrap gap-3 text-xs mt-2">${src.filter(x => x[1] > 0 || x[0] !== '🏯 Forts').map(([l, v, c]) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-middle" style="background:${c}"></span> ${l} <b class="tabular-nums" style="color:${c}">${tot ? dec(v / tot * 100, 0) : 0} %</b></span>`).join('')}</div></div>`;
    const pieBox = `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 flex flex-wrap items-center gap-3"><svg viewBox="0 0 120 120" class="w-32 h-32">${pie || '<circle cx="60" cy="60" r="52" fill="#1e293b"/>'}<circle cx="60" cy="60" r="26" fill="#0b1020"/></svg><div class="flex-1 min-w-[10rem] text-xs space-y-0.5">${src.map(([l, v, c]) => `<div class="flex justify-between gap-2"><span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-sm" style="background:${c}"></span>${l}</span><span class="tabular-nums">${short(v)} <span class="text-slate-500">${tot ? dec(v / tot * 100, 0) : 0} %</span></span></div>`).join('')}</div></div>`;
    // ⚔️ KvK-Barbaren (ab Lv 41) gegen Forts – Beschleuniger zuerst (Forts geben keine Materialien)
    const kb = ev.filter(e => e.c === 'barb' && e.lv >= 41), fo = ev.filter(e => e.c === 'fort'), apF = fo.length * pvApOf(st, acc, '').fort;
    const lB = loot.filter(r => kxLootCat(r) === 'barb' && ((+r.npc_level || 0) >= 41)), lF = loot.filter(r => kxLootCat(r) === 'fort');
    const spd = (L) => L.reduce((s, r) => { if (kxGroupOf(+r.item_type, +r.item_id) !== 'speed') return s; const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); return x ? s + x.min * (+r.amount || 0) : s; }, 0);
    const cmp = (l, n, ap, L, c) => { const cry = L.reduce((s, r) => s + pvCry(r), 0), gem = L.reduce((s, r) => s + pvGem(r), 0), val = L.reduce((s, r) => s + pvGemVal(r), 0), sp = spd(L), k1 = (v) => ap > 0 ? short(v / ap * 1000) : '–';
      return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 text-xs"><div class="text-sm font-semibold mb-1" style="color:${c}">${l} <span class="text-slate-400 font-normal">· ${fmt(n)} · ${short(ap)} AP</span></div>${[['⏩ Beschleuniger', ap > 0 ? pvZeit(sp / ap * 1000) : '–'], ['💎 Kristalle', k1(cry)], ['💠 Edelsteine', k1(gem)]].map(([a1, b1]) => `<div class="flex justify-between py-0.5"><span class="text-slate-400">${a1} <span>pro 1.000 AP</span></span><b class="tabular-nums">${b1}</b></div>`).join('')}</div>`; };
    const vs = `<div class="mt-3"><div class="text-sm font-semibold text-slate-200 mb-1">⚔️ <span>KvK-Barbaren (ab Lv 41) gegen Forts</span></div><div class="grid sm:grid-cols-2 gap-2">${cmp('🪓 KvK-Barbaren', kb.length, pvApStats(st, acc, kb).used, lB, '#34d399')}${cmp('🏯 Forts', fo.length, apF, lF, '#facc15')}</div></div>`;
    return `<div class="grid lg:grid-cols-2 gap-3 mt-4">${goalBox}${pieBox}</div>${vs}${pvKaharHtml(st, acc, evA, a, b, k)}${pvSeasonHtml(st, acc, k)}`;
  }
  var PV_SEASON_FROM = '2026-12-04';   // Saisonvergleich zählt erst ab hier (vorher gab es noch kein „nächstes“ KvK)
  function pvSeasonHtml(st, acc, k) {   // 🏆 dieses KvK gegen das letzte – erst, wenn es nach dem Start zwei KvKs gibt
    const L = kbAccKvks(acc).filter(x => (x.from || '') >= PV_SEASON_FROM); if (!k || L.length < 2) return ''; const i = L.findIndex(x => x.c === k.c && x.from === k.from), p = i >= 0 ? L[i + 1] : null; if (!p) return '';
    const rng = (x) => [Date.parse(x.from + 'T00:00:00'), x.live ? Date.now() : Date.parse(x.to + 'T23:59:59')], ev = pvEv(acc), loot = pvLoot(acc);
    const one = (x) => { const [a, b] = rng(x), s = pvSum(ev, loot, a, b + 1), P = (kbRows || []).filter(r => kbIsPvp(r) && String(r.player_id) === acc && (() => { const t = Date.parse(r.battle_start); return t >= a && t <= b; })()), d = Math.max(1, Math.round((b - a) / PV_DAY));
      return { ...s, kp: P.reduce((q, r) => q + kbN(r.kill_points), 0), dead: P.reduce((q, r) => q + kbN(r.self_dead), 0), d }; };
    const A = one(k), B = one(p), M = PV_MET.concat([['kp', '⚔️ Kill Points', '#f5c542'], ['dead', '💀 Tote', '#f87171']]);
    return `<div class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">🏆 <span>Saisonvergleich</span> <span class="text-[11px] text-slate-500 font-normal" translate="no">${esc(k.n || k.c)} (${A.d} <span>Tage</span>) vs. ${esc(p.n || p.c)} (${B.d} <span>Tage</span>)</span></div>
      <table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"></th><th class="text-right"><span>Jetzt</span></th><th class="text-right"><span>Letztes</span></th><th class="text-right">Ø/<span>Tag</span></th></tr></thead><tbody>${M.map(([m, l]) => `<tr class="border-t border-ink-800/60"><td class="py-1">${l}</td><td class="text-right tabular-nums font-semibold">${short(A[m])}</td><td class="text-right tabular-nums text-slate-400">${short(B[m])}</td><td class="text-right">${m === 'dead' ? pvPct(B[m] / B.d, A[m] / A.d) : pvPct(A[m] / A.d, B[m] / B.d)}</td></tr>`).join('')}</tbody></table><div class="text-[10px] text-slate-500 mt-1">Ø pro Tag gleicht unterschiedlich lange KvKs aus. Bei Toten ist weniger besser.</div></div>`;
  }
  function pvBestWorstHtml(st) {
    const acc = pvAcc(st), k = kbKvkLast(); if (!k) return '';
    const a = Date.parse(k.from + 'T00:00:00'), b = k.live ? Date.now() : Date.parse(k.to + 'T23:59:59');
    const P = (kbRows || []).filter(r => kbIsPvp(r) && String(r.player_id) === acc && (() => { const t = Date.parse(r.battle_start); return t >= a && t <= b; })()); if (P.length < 3) return '';
    const G = new Map(); P.forEach(r => { const key = String(r.parent_id || r.mail_id); (G.get(key) || G.set(key, []).get(key)).push(r); });
    const L = [...G.values()].map(rs => { const A = kbAgg(rs); return { rs, A, t: Math.min(...rs.map(r => Date.parse(r.battle_start))), mk: kbMarchOf(rs[0]), en: [...new Set(rs.map(r => (r.enemy_alliance ? '[' + r.enemy_alliance + '] ' : '') + (r.enemy_name || '')).filter(x => x.trim()))], loss: A.sDead + A.sSev }; });
    const best = L.slice().sort((x, y) => y.A.kp - x.A.kp)[0], worst = L.slice().sort((x, y) => y.loss - x.loss)[0];
    const card = (o, good) => `<div class="min-w-0 rounded-xl border ${good ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-red-500/50 bg-red-500/5'} p-3"><div class="flex items-center gap-2"><span class="text-2xl">${good ? '🏆' : '💀'}</span><div><div class="font-semibold ${good ? 'text-emerald-200' : 'text-red-200'}">${good ? '<span>Bester Kampf des KvK</span>' : '<span>Schlimmster Kampf des KvK</span>'}</div><div class="text-[11px] text-slate-400">${hmWhen(o.t)} · <span class="inline-flex gap-0.5 align-middle [&_img]:w-4 [&_img]:h-4">${hmHeroes(o.mk)}</span> <span translate="no">${esc(o.mk)}</span></div></div></div>
      <div class="grid grid-cols-3 gap-2 mt-2 text-xs">${[['⚔️ KP', short(o.A.kp), 'text-gold-300'], ['💀 Tote', short(o.A.sDead), 'text-red-300'], ['🩸 Schwer verw.', short(o.A.sSev), 'text-orange-300'], ['☠️ Geg. Tote', short(o.A.eDead), 'text-emerald-300'], ['🩹 Geg. SV', short(o.A.eSev), 'text-emerald-300'], ['⚖️ Trade', (() => { const t = kbTrade(o.A); return t == null ? '–' : t === Infinity ? '∞' : dec(t * 100, 0) + ' %'; })(), 'text-slate-100']].map(([l, v, c]) => `<div><div class="text-slate-400">${l}</div><b class="tabular-nums ${c}">${v}</b></div>`).join('')}</div>
      ${o.en.length ? `<div class="text-[11px] text-slate-400 mt-2 truncate" translate="no">🎯 ${esc(o.en.slice(0, 4).join(', '))}${o.en.length > 4 ? ' +' + (o.en.length - 4) : ''}</div>` : ''}</div>`;
    // 🚩 beste Rally / 🏯 beste Garnison (eigene Gruppenberichte + Rallys als Teilnehmer, KP der ganzen Gruppe)
    const isGar = (r) => /"ct":(5|7)[,}]/.test(r.self_gear || '');
    const GR = []; G.forEach(rs => { if (!rs.some(r => +r.group_size > 1 || r.joined)) return; const A = kbAgg(rs); GR.push({ gar: rs.some(isGar), kp: A.kp, A, t: Math.min(...rs.map(r => Date.parse(r.battle_start))), mk: kbMarchOf(rs[0]), r: rs[0], n: new Set(rs.map(r => String(r.enemy_player_id || r.enemy_name))).size }); });
    (kxRally || []).filter(r => r.is_pvp && String(r.player_id) === acc && (() => { const t = Date.parse(r.battle_start); return t >= a && t <= b; })()).forEach(r => GR.push({ gar: isGar(r), kp: +r.group_kill_points || 0, A: null, t: Date.parse(r.battle_start), mk: kbMarchOf(r), r, n: +r.members || 0, part: true }));
    const bR = GR.filter(o => !o.gar).sort((x, y) => y.kp - x.kp)[0], bG = GR.filter(o => o.gar).sort((x, y) => y.kp - x.kp)[0];
    const gcard = (o, gar) => !o ? '' : `<div class="min-w-0 rounded-xl border ${gar ? 'border-sky-500/50 bg-sky-500/5' : 'border-gold-500/50 bg-gold-500/5'} p-3"><div class="flex items-center gap-2"><span class="text-2xl">${gar ? '🏯' : '🚩'}</span><div><div class="font-semibold ${gar ? 'text-sky-200' : 'text-gold-200'}">${gar ? '<span>Beste Garnison</span>' : '<span>Beste Rally</span>'}${o.part ? ' <span class="text-[10px] text-slate-400 font-normal">(<span>Teilnehmer</span>)</span>' : ''}</div><div class="text-[11px] text-slate-400">${hmWhen(o.t)} · <span class="inline-flex gap-0.5 align-middle [&_img]:w-4 [&_img]:h-4">${hmHeroes(o.mk)}</span> <span translate="no">${esc(o.mk)}</span>${o.r.pos_x != null ? ` · ${Math.round(+o.r.pos_x / 6)}:${Math.round(+o.r.pos_y / 6)}` : ''}</div></div></div>
      <div class="grid grid-cols-3 gap-2 mt-2 text-xs">${[['⚔️ KP', short(o.kp), 'text-gold-300'], [o.part ? '👥 <span>Teilnehmer</span>' : '🎯 <span>Gegner</span>', o.n ? fmt(o.n) : '–', 'text-slate-100'], ...(o.A ? [['⚖️ Trade', (() => { const t = kbTrade(o.A); return t == null ? '–' : t === Infinity ? '∞' : dec(t * 100, 0) + ' %'; })(), 'text-slate-100']] : [['', '', '']])].map(([l, v, c]) => `<div><div class="text-slate-400">${l}</div><b class="tabular-nums ${c}">${v}</b></div>`).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-1"><span>KP der ganzen Gruppe</span></div></div>`;
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-3">🏁 <span translate="no">${esc(k.n || k.c)}</span> – <span>Highlights</span></h2><div class="grid md:grid-cols-2 gap-3">${card(best, true)}${worst && worst !== best ? card(worst, false) : ''}${gcard(bR, false)}${gcard(bG, true)}</div></section>`;
  }
  // ================= 🧱 Materialrechnung (Beute-Seite) =================
  function kbHealHtml(st, rows, days) {   // 💰 Heilkosten: wofür, wie viel pro Ziel und pro Woche
    const ty = st.healType || 'auto', H = kbHealCost(rows, ty), sum = (h) => (h.food || 0) + (h.wood || 0) + (h.stone || 0) + (h.gold || 0), sev = (R) => R.reduce((a, r) => a + (+r.self_severe || 0), 0), tot = sum(H);
    const L = [['barb', '🪓', 'Barbaren'], ['fort', '🏯', 'Forts'], ['baulur', '🐗', 'Baulurs'], ['kahar', '👹', 'Kahar']].map(([c, i, l]) => { const R = rows.filter(r => kbCatOf(r.npc_btype, r.group_size) === c), h = kbHealCost(R, ty); return { i, l, h, s: sev(R), n: kbTargets(R, c), t: sum(h) }; }).filter(x => x.s);
    const td = 'text-right tabular-nums', row = (l, h, s, t, n, cls) => `<tr class="border-t border-ink-800/60 ${cls || ''}"><td class="py-1.5">${l}</td><td class="${td} text-orange-300">${short(s)}</td>${['food', 'wood', 'stone', 'gold'].map(k => `<td class="${td} text-slate-300">${short(h[k] || 0)}</td>`).join('')}<td class="${td} font-bold text-gold-200">${short(t)}</td><td class="${td} text-slate-400">${n ? short(t / n) : '–'}</td><td class="${td} text-slate-400">${short(t / days * 7)}</td></tr>`;
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-1">💰 <span>Heilkosten</span></h2><p class="text-xs text-slate-400 mb-3">Was dich deine schwer Verwundeten im Zeitraum kosten – geschätzt ohne Heil-Boni.</p>
      <div class="flex flex-wrap gap-1 mb-3">${[['auto', 'Automatisch'], ['mix', 'Gemischt'], ['inf', 'Infanterie'], ['cav', 'Kavallerie'], ['arch', 'Bogen']].map(([k, l]) => `<button type="button" data-kbheal="${k}" aria-pressed="${ty === k}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${l}</button>`).join('')}</div>
      <div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"><span>Herkunft</span></th><th class="text-right">🩸 <span>Schwer verw.</span></th><th class="text-right">🌽 <span>Nahrung</span></th><th class="text-right">🪵 <span>Holz</span></th><th class="text-right">🪨 <span>Stein</span></th><th class="text-right">🪙 <span>Gold</span></th><th class="text-right text-gold-300"><span>Gesamt</span></th><th class="text-right"><span>pro Ziel</span></th><th class="text-right"><span>pro Woche</span></th></tr></thead><tbody>${L.map(x => row(`${x.i} <span>${x.l}</span>`, x.h, x.s, x.t, x.n)).join('')}${row('<b>Gesamt</b>', H, sev(rows), tot, L.reduce((a, x) => a + x.n, 0), 'border-t-2 border-ink-700')}</tbody></table></div></section>`; }
  var PV_SPT = [['Universal', '⏩', 'Universal', '#38bdf8', 'SpeedUniversal'], ['Heilung', '❤️', 'Heilen', '#f87171', 'SpeedHealing'], ['Training', '⚔️', 'Training', '#facc15', 'SpeedTraining'], ['Bau', '🔨', 'Bauen', '#fb923c', 'SpeedBuilding'], ['Forschung', '🔬', 'Forschung', '#a78bfa', 'SpeedResearch']];
  function pvZeit(m) { m = Math.round(m || 0); if (!m) return '–'; const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), r = m % 60, T = kbRepLoc() === 'de-DE' ? 'T' : 'd'; return d ? `${fmt(d)} ${T}${h ? ` ${h} h` : ''}` : h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min`; }   // überall gleich: 46 T 10 h
  function pvSpdSum(loot) {   // Beschleuniger zusammengezählt: je Art, je Größe, je Herkunft (Minuten)
    const T = {}, N = {}, S = {}, G = new Set(); let tot = 0; loot.forEach(r => { if (kxGroupOf(+r.item_type, +r.item_id) !== 'speed') return; const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (!x) return; const a = +r.amount || 0, m = a * x.min, c = kxLootCat(r);
      T[x.t] = (T[x.t] || 0) + m; (N[x.t] = N[x.t] || {})[x.min] = (N[x.t][x.min] || 0) + a; (S[c] = S[c] || {})[x.t] = (S[c][x.t] || 0) + m; G.add(x.min); tot += m; }); return { T, N, S, G: [...G].sort((a, b) => a - b), tot }; }
  function pvSpdHtml(st, loot, days) {   // ⏩ Speed-up-Rechnung, aufgebaut wie die Materialrechnung
    const X = pvSpdSum(loot); if (!X.tot) return ''; const td = 'text-right tabular-nums whitespace-nowrap', TY = PV_SPT.filter(t => X.T[t[0]]), gl = (m) => m < 180 ? m + '-<span>Min.</span>' : m / 60 + '-<span>Std.</span>', wo = (m) => pvZeit(m / days * 7), U = X.T.Universal || 0;
    const SR = [['barb', '🪓', 'Barbaren'], ['fort', '🏯', 'Forts'], ['baulur', '🐗', 'Baulurs'], ['kahar', '👹', 'Kahar']], bek = new Set(SR.map(x => x[0])), rest = {}; Object.entries(X.S).forEach(([c, o]) => { if (!bek.has(c)) Object.entries(o).forEach(([k, v]) => { rest[k] = (rest[k] || 0) + v; }); });
    const src = SR.map(([c, i, l]) => [i, l, X.S[c] || {}]).concat([['📦', 'Sonstiges', rest]]).map(([i, l, o]) => [i, l, o, Object.values(o).reduce((a, b) => a + b, 0)]).filter(x => x[3]);
    const tile = ([k, i, l, c, ic]) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-slate-400"><img src="icons/sonstiges/${ic}.png" alt="" class="w-5 h-5 object-contain"><span>${l}</span></div><div class="text-xl font-bold tabular-nums" style="color:${c}">${pvZeit(X.T[k])}</div><div class="mt-1 h-1.5 rounded-full bg-ink-800"><div class="h-1.5 rounded-full" style="width:${(X.T[k] / X.tot * 100).toFixed(1)}%;background:${c}"></div></div></div>`;
    const use = [['❤️', 'Zum Heilen', 'Heilung'], ['⚔️', 'Zum Trainieren', 'Training'], ['🔨', 'Zum Bauen', 'Bau'], ['🔬', 'Zum Forschen', 'Forschung']].map(([i, l, k]) => `<span class="inline-flex items-baseline gap-1 rounded-lg border border-ink-700 bg-ink-950/80 px-2 py-0.5 text-[11px]">${i} <span class="text-slate-400">${l}</span> <b class="tabular-nums text-slate-100">${pvZeit(U + (X.T[k] || 0))}</b></span>`).join('');
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><div class="flex flex-wrap items-baseline gap-x-3"><h2 class="font-display text-lg text-gold-300 mb-1">⏩ <span>Beschleuniger-Rechnung</span></h2><b class="text-2xl tabular-nums text-gold-200">${pvZeit(X.tot)}</b><span class="text-xs text-slate-400">≈ ${wo(X.tot)} <span>pro Woche</span></span></div><p class="text-xs text-slate-400 mb-3">Alle Beschleuniger im Zeitraum zusammengerechnet – nach Art, Größe und Herkunft.</p>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-3">${TY.map(tile).join('')}</div>${U ? `<div class="flex flex-wrap items-center gap-1.5 mb-4"><span class="text-[11px] text-slate-500">Mit Universal zusammen nutzbar:</span>${use}</div>` : ''}
      <div class="grid gap-4"><div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"><span>Art</span></th>${X.G.map(g => `<th class="text-right pl-2 whitespace-nowrap">${gl(g)}</th>`).join('')}<th class="text-right pl-3 text-gold-300">= <span>Zeit</span></th><th class="text-right pl-3"><span>pro Woche</span></th></tr></thead><tbody>${TY.map(([k, i, l, c]) => `<tr class="border-t border-ink-800/60"><td class="py-1.5 whitespace-nowrap" style="color:${c}">${i} <span>${l}</span></td>${X.G.map(g => { const v = X.N[k][g] || 0; return `<td class="${td} pl-2 ${v ? 'text-slate-200' : 'text-slate-600'}">${fmt(v)}</td>`; }).join('')}<td class="${td} pl-3 font-bold text-gold-200">${pvZeit(X.T[k])}</td><td class="${td} pl-3 text-slate-400">${wo(X.T[k])}</td></tr>`).join('')}<tr class="border-t-2 border-ink-700 font-bold"><td class="py-1.5"><span>Gesamt</span></td>${X.G.map(g => `<td class="${td} pl-2">${fmt(TY.reduce((a, t) => a + (X.N[t[0]][g] || 0), 0))}</td>`).join('')}<td class="${td} pl-3 text-gold-300">${pvZeit(X.tot)}</td><td class="${td} pl-3 text-slate-300">${wo(X.tot)}</td></tr></tbody></table></div>
      <div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"><span>Herkunft</span></th>${TY.map(([, i, l, c]) => `<th class="text-right pl-3 whitespace-nowrap" style="color:${c}">${i} <span>${l}</span></th>`).join('')}<th class="text-right pl-3 text-gold-300"><span>Gesamt</span></th><th class="text-right pl-3"><span>pro Woche</span></th></tr></thead><tbody>${src.map(([i, l, o, t]) => `<tr class="border-t border-ink-800/60"><td class="py-1.5 whitespace-nowrap">${i} <span>${l}</span></td>${TY.map(([k]) => `<td class="${td} pl-3 ${o[k] ? 'text-slate-200' : 'text-slate-600'}">${pvZeit(o[k])}</td>`).join('')}<td class="${td} pl-3 font-bold text-gold-200">${pvZeit(t)}</td><td class="${td} pl-3 text-slate-400">${wo(t)}</td></tr>`).join('')}</tbody></table></div></div></section>`; }
  function pvMatHtml(st, loot, days) {   // 🧱 alle Quellen gleich gerechnet, Material-Truhen zählen als 1 Material ihrer Farbe mit
    const M = {}, SR = [['barb', '🪓', 'Barbaren'], ['fort', '🏯', 'Forts'], ['baulur', '🐗', 'Baulurs'], ['kahar', '👹', 'Kahar']], S = {}; loot.forEach(r => { const m = pvMatInfo(+r.item_type, +r.item_id); if (!m) return; const a = +r.amount || 0, o = (M[m.mat] = M[m.mat] || [0, 0, 0, 0, 0]), c = kxLootCat(r), q = (S[c] = S[c] || [0, 0, 0, 0, 0]); o[m.g] += a; q[m.g] += a; });
    const mats = ['Leder', 'Eisenerz', 'Tierknochen', 'Ebenholz', 'Truhe'].filter(m => M[m]); if (!mats.length) return '';
    const leg = (o) => o.reduce((s, v, g) => s + v * Math.pow(4, g), 0) / 256, row = (l, o) => { const L = leg(o); return `<tr class="border-t border-ink-800/60"><td class="py-1.5">${l}</td>${o.map((v, g) => `<td class="text-right tabular-nums" style="color:${v ? PV_GRADE[g][1] : '#475569'}">${fmt(v)}</td>`).join('')}<td class="text-right tabular-nums font-bold text-gold-200">${dec(L, 2)}</td><td class="text-right tabular-nums text-slate-400">${dec(L / days * 7, 2)}</td></tr>`; };
    const tot = mats.reduce((s, m) => s + leg(M[m]), 0), head = (l) => `<thead><tr class="text-slate-500"><th class="text-left py-1"><span>${l}</span></th>${PV_GRADE.map(([x, c]) => `<th class="text-right" style="color:${c}">${x}</th>`).join('')}<th class="text-right text-gold-300">= <span>legendär</span></th><th class="text-right"><span>pro Woche</span></th></tr></thead>`;
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-1">🧱 <span>Materialrechnung</span></h2><p class="text-xs text-slate-400 mb-3">Alle Farben im Zeitraum – umgerechnet in legendär (4 einer Stufe = 1 der nächsten, also 256 grau = 1 gold). Eine Material-Truhe zählt als 1 Material ihrer Farbe.</p>
      <div class="grid lg:grid-cols-2 gap-x-6 gap-y-4"><div class="overflow-x-auto"><table class="w-full text-xs">${head('Material')}<tbody>${mats.map(m => row(m === 'Truhe' ? '🎁 <span>Material-Truhen (frei wählbar)</span>' : `<span>${m}</span>`, M[m])).join('')}
      <tr class="border-t-2 border-ink-600"><td class="py-1.5 font-semibold"><span>Gesamt</span></td><td colspan="5"></td><td class="text-right tabular-nums font-bold text-gold-200">${dec(tot, 2)}</td><td class="text-right tabular-nums text-slate-400">${dec(tot / days * 7, 2)}</td></tr></tbody></table></div>
      <div class="overflow-x-auto"><table class="w-full text-xs">${head('Herkunft')}<tbody>${SR.filter(([c]) => S[c]).map(([c, i2, l]) => row(`${i2} <span>${l}</span>`, S[c])).join('')}</tbody></table></div></div></section>`;
  }
  // ================= 🌾 Ressourcen: Sammel-Effizienz + Transport/Steuer =================
  function pvRsPlusHtml(st, rows, part) {
    const by = new Map(); rows.forEach(r => { const o = by.get(String(r.pid)) || by.set(String(r.pid), { pid: r.pid, acc: r.acc, v: 0, n: 0, a: Infinity, b: 0 }).get(String(r.pid)); o.v += +r.val || 0; o.n += r.cnt || 1; const t = Date.parse(r.t); if (t) { o.a = Math.min(o.a, t); o.b = Math.max(o.b, t); } });
    const R0 = kbRange([]), hrs = R0.n * 24, L = [...by.values()].sort((x, y) => y.v - x.v), mx = Math.max(1, ...L.map(o => o.v));
    // Ø gleichzeitige Märsche: Mails einer Farm, die innerhalb von 2 Std. zurückkommen, = eine Runde
    const RN = new Map(); rows.filter(r => !r.agg && r.t).sort((x, y) => Date.parse(x.t) - Date.parse(y.t)).forEach(r => { const k = String(r.pid), t = Date.parse(r.t), o = RN.get(k) || RN.set(k, { runs: 0, mails: 0, start: -1e15 }).get(k); if (t - o.start > 2 * 36e5) { o.runs++; o.start = t; } o.mails++; });
    const avgM = (pid) => { const o = RN.get(String(pid)); return o && o.runs ? o.mails / o.runs : null; }, mCol = (v) => v == null ? 'text-slate-500' : v >= 4.5 ? 'text-emerald-300' : v >= 3.5 ? 'text-sky-300' : 'text-amber-300';
    const effT = (X) => `<table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left py-1"><span>Farm</span></th><th></th><th class="text-right"><span>pro Stunde</span></th><th class="text-right"><span>pro Zug</span></th><th class="text-right">Ø <span>Märsche</span></th></tr></thead><tbody>${X.map(o => `<tr class="border-t border-ink-800/60"><td class="py-1 truncate max-w-[9rem]" translate="no">${esc(rsNameOf(o.pid, o.acc))}</td><td class="w-1/3"><div class="h-2 rounded bg-ink-800"><div class="h-2 rounded bg-emerald-400/80" style="width:${o.v / mx * 100}%"></div></div></td><td class="text-right tabular-nums font-semibold">${short(o.v / hrs)}</td><td class="text-right tabular-nums text-slate-400">${short(o.v / Math.max(1, o.n))}</td><td class="text-right tabular-nums font-semibold ${mCol(avgM(o.pid))}">${avgM(o.pid) == null ? '–' : dec(avgM(o.pid), 1) + ' / 5'}</td></tr>`).join('')}</tbody></table>`, effH = Math.ceil(L.length / 2);
    const eff = L.length ? `<div><div class="grid lg:grid-cols-2 gap-x-6">${L.length > 3 ? effT(L.slice(0, effH)) + effT(L.slice(effH)) : effT(L)}</div><div class="text-[10px] text-slate-500 mt-1">Ø über ${fmt(R0.n)} <span>Tage</span> × 24 h <span>im gewählten Zeitraum</span>. <span>Ø Märsche = wie viele Märsche gleichzeitig draußen waren (Mails innerhalb von 2 Std.) – deutlich unter 5 heißt: Farm neu positionieren.</span></div></div>` : '';
    const T = (st.rsTax = st.rsTax || {}), tax = T.pct === '' || T.pct == null ? 8 : +T.pct, want = +T.want || 0, cap = +T.cap || 0, send = want > 0 ? want / (1 - tax / 100) : 0, lost = send - want, trips = cap > 0 ? Math.ceil(send / cap) : null;
    const calc = `<div class="rounded-xl border border-gold-500/40 bg-gold-500/5 p-3 text-xs"><div class="text-sm font-semibold text-gold-200 mb-2">🚚 <span>Transport- & Steuer-Rechner</span></div>
      <div class="flex flex-wrap items-end gap-2"><label class="flex flex-col gap-1"><span class="text-slate-400"><span>Beim Main ankommen</span></span>${pvNum('data-pvtax="want"', T.want, 'z. B. 5000000', 'w-32')}</label>
        <label class="flex flex-col gap-1"><span class="text-slate-400"><span>Steuer %</span></span>${pvNum('data-pvtax="pct"', T.pct, '8', 'w-16')}</label>
        <label class="flex flex-col gap-1"><span class="text-slate-400"><span>Kapazität pro Transport</span></span>${pvNum('data-pvtax="cap"', T.cap, 'z. B. 1000000', 'w-32')}</label></div>
      <div class="grid grid-cols-3 gap-2 mt-2">${[['📤 Farm schickt', short(send), 'text-slate-100'], ['💸 Steuer weg', short(lost), 'text-red-300'], ['🚚 Transporte', trips == null ? '–' : fmt(trips), 'text-sky-200']].map(([l, v, c]) => `<div class="rounded-lg bg-ink-900/60 p-2"><div class="text-slate-400">${l}</div><b class="text-lg tabular-nums ${c}">${want ? v : '–'}</b></div>`).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-1">Der Steuersatz hängt vom Level deines Handelspostens ab – im Spiel beim Transport ablesen und hier eintragen (Standard 8 %).</div></div>`;
    return part === 'eff' ? eff || '<div class="text-sm text-slate-500">Keine Sammel-Mails in diesen Tagen.</div>' : `<section class="panel rounded-2xl p-4 sm:p-5">${calc}</section>`;
  }
  // ================= 📈 PvE-Übersicht: Barbaren, Forts, Baulurs … + Dashboard „wie viel du machst“ =================
  // Übersicht merken: erst wieder rechnen, wenn neue Kämpfe da sind oder Account, Zeitraum oder eine Einstellung geändert wurde
  var kbPvMemo = { k: '', L: [], h: '' };
  var KB_PV_EGAL = new Set(['page', 'per', 'cat', 'type', 'march', 'enemy', 'lootTab', 'scTab', 'rsOpen', 'rsAcc', 'rsCarry', 'rsGroup', 'accV2', 'weekSeen', 'monSeen', 'repMode', 'repM', 'weekOff', 'monOff', 'farmOpen', 'wAccOpen', 'admOpen', 'seeOpen', 'recEver', 'heat', 'anaTab', 'sort', 'idAuto', 'planEdit', 'newKvkOpen']);
  function kbPveoHtml(st, bar) {
    const L = [kbRows, kbRows?.length, kbRows?.[0]?.battle_start, kxLoot, kxLoot?.length, kxRally, rsRows, kbPlay.rows, kbSiteNames?.size, kbKvkPlanShown().map(k => k.c + k.from + k.to).join()], k = kbAccNow() + '|' + Math.floor(Date.now() / 6e5) + '|' + kbPhone() + '|' + (window.I18N?.lang?.() || '') + '|' + JSON.stringify(st, (n, v) => KB_PV_EGAL.has(n) || n[0] === '_' ? undefined : v), da = kxLoot && rsRows && kbRows && !kxNeed();
    if (da && kbPvMemo.k === k && kbPvMemo.L.every((x, i) => x === L[i])) return kbPvMemo.h.replace('<!--bar-->', () => bar);
    const h = kbPveoHtml0(st, '<!--bar-->'); kbPvMemo = da ? { k, L, h } : { k: '', L: [], h: '' }; return h.replace('<!--bar-->', () => bar); }
  function kbPveoHtml0(st, timeRowHtml) {
    if (kxNeed()) loadKampfExtra(); if (!rsRows && !rsLoading) loadRes();
    const acc = String(st.acc || kbProfileId() || '');
    const rows = (kbRows || []).filter(r => !r.is_pvp && String(r.player_id) === acc && kxInRange(r.battle_start)).concat(kxRallyRows(false).filter(r => String(r.player_id) === acc));
    const loot = (kxLoot || []).filter(r => String(r.player_id) === acc && kxInRange(r.got_at) && kxLootCat(r) !== 'skip');
    const ts = rows.map(r => Date.parse(r.battle_start)).concat(loot.map(r => Date.parse(r.got_at))).filter(Boolean);
    const days = (() => { if (st.days === 'custom') return pvN(); if (+st.days > 0) return +st.days; let lo = Infinity; ts.forEach(t => { if (t < lo) lo = t; }); return lo < Infinity ? Math.max(1, Math.ceil((Date.now() - lo) / 864e5)) : 1; })();
    const gsum = (L, g) => L.filter(r => kxGroupOf(+r.item_type, +r.item_id) === g).reduce((s, r) => s + (g === 'gem' ? pvGem(r) : +r.amount || 0), 0);
    const cats = KB_CATS.map(([c, l]) => { const n = kbTargets(rows, c), Lc = loot.filter(r => kxLootCat(r) === c); return { c, l, n, cry: c === 'kahar' ? Math.max(gsum(Lc, 'crystal'), n * KB_KAHAR_CRY) : gsum(Lc, 'crystal'), gem: gsum(Lc, 'gem'), spd: gsum(Lc, 'speed'), col: KB_CAT_COL[c] }; }).filter(x => x.n || x.cry || x.gem);
    const gem = gsum(loot, 'gem'), cry = cats.reduce((s, x) => s + x.cry, 0) + gsum(loot.filter(r => !KB_CATS.some(([c]) => c === kxLootCat(r))), 'crystal'), spd = gsum(loot, 'speed'), kills = cats.reduce((s, x) => s + x.n, 0);
    const rs = (rsRows || []).filter(r => String(r.pid) === acc && kxInRange(r.t)), rsv = rs.reduce((s, r) => s + (+r.val || 0), 0);
    const per = (v) => v / days, proj = (v) => `${short(per(v) * 7)} / <span>Woche</span> · ${short(per(v) * 30)} / <span>Monat</span>`;
    // 📊 Verlauf pro Tag: Kills je Kategorie (gestapelt) + Edelsteine / Kristalle
    const DY = new Map(), dk = (ts) => new Date(ts).toLocaleDateString('sv-SE'), dget = (d) => DY.get(d) || DY.set(d, { d, n: {}, gem: 0, cry: 0 }).get(d), seenT = new Set();
    rows.forEach(r => { const c = kbCatOf(r.npc_btype, r.group_size); if (!KB_CATS.some(x => x[0] === c)) return; const key = c === 'fort' ? 'f|' + r.mail_id : r.mail_id + '|' + r.opponent_id; if (seenT.has(key) || (c !== 'fort' && !kbDefeated(r))) return; seenT.add(key);
      const o = dget(dk(r.battle_start)); o.n[c] = (o.n[c] || 0) + 1; if (c === 'kahar') o.cry += KB_KAHAR_CRY; });
    loot.forEach(r => { const c = kxLootCat(r), g = kxGroupOf(+r.item_type, +r.item_id), o = dget(dk(r.got_at)); if (g === 'gem') o.gem += pvGem(r); if (g === 'crystal' && c !== 'kahar') o.cry += +r.amount || 0; });
    const DL = [...DY.values()].sort((a, b) => a.d.localeCompare(b.d)).slice(-30);
    const chart = DL.length < 2 ? '' : (() => { const W = 760, H = 160, P = 24, bw = (W - P) / DL.length, mx = Math.max(1, ...DL.map(o => Object.values(o.n).reduce((a, b) => a + b, 0))), mg = Math.max(1, ...DL.map(o => o.gem)), mc = Math.max(1, ...DL.map(o => o.cry));
      const bars = DL.map((o, i) => { let y = H - 18; return KB_CATS.map(([c]) => { const v = o.n[c] || 0; if (!v) return ''; const h = v / mx * (H - 40); y -= h; const ww = Math.min(36, Math.max(2, bw - 4)); return `<rect x="${P + i * bw + (bw - ww) / 2}" y="${y}" width="${ww}" height="${h}" fill="${KB_CAT_COL[c]}" opacity=".85"><title>${o.d.slice(8, 10)}.${o.d.slice(5, 7)}. · ${esc(kbCatLabel(c))}: ${fmt(v)}</title></rect>`; }).join(''); }).join('');
      const line = (k, m, col) => `<polyline fill="none" stroke="${col}" stroke-width="2" points="${DL.map((o, i) => `${P + i * bw + bw / 2},${H - 18 - o[k] / m * (H - 40)}`).join(' ')}"/>`;
      const lab = DL.map((o, i) => i % Math.ceil(DL.length / 10) ? '' : `<text x="${P + i * bw + bw / 2}" y="${H - 4}" font-size="10" fill="#8796ab" text-anchor="middle">${o.d.slice(8, 10)}.${o.d.slice(5, 7)}.</text>`).join('');
      return `<div class="mt-4"><div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mb-1"><b class="text-slate-200">📊 <span>Verlauf pro Tag</span></b>${KB_CATS.filter(([c]) => DL.some(o => o.n[c])).map(([c, l]) => `<span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-sm" style="background:${KB_CAT_COL[c]}"></span>${esc(l)}</span>`).join('')}<span class="inline-flex items-center gap-1"><span class="inline-block w-4 h-0.5" style="background:#f472b6"></span><span>Edelsteine</span></span><span class="inline-flex items-center gap-1"><span class="inline-block w-4 h-0.5" style="background:#38bdf8"></span><span>Kristalle</span></span></div>
        <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">${bars}${line('gem', mg, '#f472b6')}${line('cry', mc, '#38bdf8')}${lab}</svg></div>`; })();
    const ev = pvEv(acc), lootAll = pvLoot(acc), rg = kbRange(rows), pa = rg.from.getTime(), pb = pa + rg.n * PV_DAY - 1, pd = days, evR = ev.filter(e => e.t >= pa && e.t <= pb);
    const nC = (c) => evR.filter(e => e.c === c).length, val = loot.reduce((s, r) => s + pvGemVal(r), 0);
    const qt = (c, i, l, n, col) => `<button type="button" data-kbpveocat="${c}" class="text-left rounded-xl border border-ink-700 bg-ink-950/60 hover:border-gold-500/60 px-3 py-2.5"><div class="text-[11px] text-slate-400">${i} <span>${l}</span></div><div class="text-2xl font-bold tabular-nums" style="color:${col}">${fmt(n)}</div><div class="text-[10px] text-slate-500">Ø ${fmt(Math.round(n / pd))} <span>pro Tag</span> · ${short(n / pd * 7)} / <span>Woche</span></div></button>`;
    const bGemR = loot.filter(r => kxLootCat(r) === 'baulur').reduce((s, r) => s + pvGem(r), 0);
    const pill = (i, l, v, col) => `<span class="inline-flex items-baseline gap-1 rounded-lg border border-ink-700 bg-ink-950/80 px-2 py-0.5 text-[11px]"><span>${i}</span><b class="tabular-nums" style="color:${col}">${v}</b><span class="text-slate-400">${l}</span></span>`;
    const strip = kxLoot ? `<div class="flex flex-wrap items-center gap-1.5">${pill('🪓', '<span>Barbaren</span>', fmt(nC('barb')), '#34d399')}${pill('🏯', '<span>Forts</span>', fmt(nC('fort')), '#facc15')}${pill('🐗', '<span>Baulurs</span>', fmt(nC('baulur')), '#fb923c')}${pill('💠', `<span>Edelsteine</span> <span class="text-slate-500">(${fmt(bGemR)} <span>von Baulurs</span>)</span>`, fmt(gem), '#f472b6')}</div>` : '';
    const stickyTop = kbStk(st, timeRowHtml, strip);
    return `${stickyTop}${kxLoot ? pvViewBar(st) : ''}<section class="panel rounded-2xl p-4 sm:p-5 mt-2"><h2 class="font-display text-lg text-gold-300 mb-1">⚡ <span>Schnellüberblick</span></h2>
      <p class="text-xs text-slate-400 mb-3"><span>Im gewählten Zeitraum</span> (${fmt(days)} <span>Tage</span>) – <span>Ø pro Tag und hochgerechnet. Kachel antippen → Details auf der Beute-Seite.</span></p>
      ${!kxLoot ? '<div class="text-xs text-slate-500">Lädt …</div>' : `<div class="grid grid-cols-3 gap-2">${qt('barb', '🪓', 'Barbaren', nC('barb'), '#34d399')}${qt('fort', '🏯', 'Forts', nC('fort'), '#facc15')}${qt('baulur', '🐗', 'Baulurs', nC('baulur'), '#f97316')}</div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">
        ${kbPveTile('💠', 'Edelsteine', fmt(gem), `Ø ${fmt(Math.round(per(gem)))} <span>pro Tag</span> · ${proj(gem)}`, '#f472b6')}
        ${(() => { let sp = 0, lg = 0; loot.forEach(r => { if (kxGroupOf(+r.item_type, +r.item_id) === 'speed') { const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x) sp += x.min * (+r.amount || 0); } const mi = pvMatInfo(+r.item_type, +r.item_id); if (mi) lg += (+r.amount || 0) * Math.pow(4, mi.g) / 256; });
          return kbPveTile('⏩', 'Beschleuniger', pvZeit(sp), `Ø ${pvZeit(sp / pd)} <span>pro Tag</span>`, '#a78bfa') + kbPveTile('🧱', 'Materialien', dec(lg, 2), `<span>legendär</span> · ${dec(lg / pd * 7, 2)} <span>pro Woche</span>`, '#f5c542'); })()}
        ${kbPveTile('🌾', 'Ressourcen gesammelt', rsRows ? short(rsv) : '…', rsRows ? `Ø ${short(per(rsv))} <span>pro Tag</span> · ${proj(rsv)}` : '<span>lädt …</span>', '#f5c542')}</div>`}</section>
      ${kxLoot ? (() => { const B = { loot: () => pvLootHtml(st, acc, evR, loot, pd), goals: () => pvGoalsHtml(st, acc, ev), cmp: () => pvCmpHtml(st, acc, ev, lootAll), ap: () => pvApHtml(st, acc, ev, pd, pa, pb, lootAll), future: () => pvFutureHtml(st, acc, ev, lootAll, pd, pa, pb), fort: () => pvFortHtml(st, acc, ev, lootAll, pa, pb), baulur: () => pvBaulurHtml(st, acc, ev, lootAll, pa, pb), trend: () => pvTrendHtml(st, acc, ev, lootAll), review: () => pvReviewHtml(st, acc, ev, lootAll), period: () => pvPeriodHtml(st, acc, ev, lootAll) };
        return pvOrder(st).map(k => { try { return B[k] ? B[k]() : ''; } catch (e) { console.warn('PvE-Bereich', k, e); return ''; } }).join(''); })() : ''}`;
  }
  // ===== 🗺️ Admin: Karten & Camps – Camps pro Karte fest benennen und einfärben (gilt für alle, Tabelle rok_map_camps) =====
  function kbMapsAdmHtml(st) {
    if (!kbIsAdm) return '<section class="panel rounded-2xl p-5 mt-4 text-sm text-slate-400">Nur für Admins.</section>'; kbMapCampsLoad();
    const sel = HM_MAPS.find(m => m.k === st.mapsSel) || HM_MAPS[0], hA = (st._mapsAdm = st._mapsAdm || {}); hA.campEd = true; hA.zn2 = (st.heat || {}).zn2;
    const card = (m) => { const d = kbCampDefs(m.k), on = m.k === sel.k; return `<button type="button" data-kbmapsel="${esc(m.k)}" class="text-left rounded-xl border ${on ? 'border-fuchsia-400 bg-fuchsia-500/10' : 'border-ink-700 bg-ink-950/60 hover:border-fuchsia-400/60'} p-2"><img data-kbmapth="${esc(m.k)}" alt="" class="w-full aspect-square rounded-lg bg-ink-800 object-cover"><div class="mt-1 text-sm font-semibold text-slate-100" translate="no">${esc(m.n)}</div>
      <div class="flex flex-wrap gap-1 mt-1">${d ? d.camps.map(c => `<span class="inline-flex items-center gap-1 text-[10px] text-slate-300"><span class="inline-block w-2.5 h-2.5 rounded-full" style="background:${c.c}"></span>${esc(c.n)}</span>`).join('') : '<span class="text-[10px] text-slate-500">Standard (noch nicht festgelegt)</span>'}</div></button>`; };
    return `<section class="panel rounded-2xl p-5 mt-4"><div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">🗺️ <span>Karten & Camps</span></h2><span class="text-[11px] text-fuchsia-200 rounded-md border border-fuchsia-500/50 px-1.5">👑 Admin</span></div>
      <p class="text-xs text-slate-400 mb-3">Für jede Karte die Camps mit Namen und Farbe festlegen und welche Zonen zu welchem Camp gehören. Das gilt für alle Spieler und bleibt gleich, auch wenn die Camps im nächsten KvK woanders liegen – dann hier einfach neu zuordnen.</p>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${HM_MAPS.map(card).join('')}</div>
      <div class="flex flex-wrap items-start gap-4 mt-4"><div style="width:min(100%,26rem)"><div class="relative" data-kbmapwrap><img data-kbmapbig alt="" class="block w-full aspect-square rounded-xl border border-ink-700 bg-ink-900 cursor-pointer">${hA.pick != null && sel.zones.c[hA.pick] ? `<span class="absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-fuchsia-300 pointer-events-none animate-ping" style="left:${sel.zones.c[hA.pick][0] * 100}%;top:${sel.zones.c[hA.pick][1] * 100}%"></span>` : ''}</div>${kbMapPickHtml(hA, sel)}</div><div class="flex-1" style="min-width:min(100%,24rem)">${kbCampEditHtml(hA, sel)}</div></div></section>`;
  }
  function kbMapPickHtml(h, m) {   // unter der Karte: Camp für die angetippte Zone
    const D = h.campDraft && h.campDraft.k === m.k ? h.campDraft.d : kbCampDefs(m.k), z = h.pick; if (!D) return ''; const cur = z != null ? +(D.z || {})[z] || 0 : 0, btn = (i, l, c) => `<button type="button" data-kbmapset="${i}" class="rounded-lg border px-2.5 py-1 text-xs font-semibold ${cur === i ? 'ring-2 ring-fuchsia-300' : ''}" style="border-color:${c};color:${c}">${l}</button>`;
    return z == null || !m.zones.n[z] ? '<div class="mt-2 text-xs text-slate-400">👆 <span>Zone auf der Karte antippen und das Camp wählen.</span></div>'
      : `<div class="mt-2 rounded-xl border border-fuchsia-500/50 bg-fuchsia-500/5 p-2.5"><div class="text-sm font-semibold text-slate-100 mb-1.5" translate="no">📍 ${esc(hmDir(m.zones.n[z]))}</div><div class="flex flex-wrap gap-1.5" translate="no">${D.camps.map((c, i) => btn(i + 1, esc(c.n || '?'), c.c)).join('')}${btn(0, kdLang() ? 'kein Camp' : 'no camp', '#94a3b8')}</div></div>`; }
  function kbMapsAdmBind(el, st) { const hA = st._mapsAdm || {}, m = HM_MAPS.find(x => x.k === st.mapsSel) || HM_MAPS[0], re = () => { hA.campEd = true; renderKampf(); };
    el.querySelectorAll('[data-kbmapsel]').forEach(b => b.onclick = () => { st.mapsSel = b.dataset.kbmapsel; hA.campDraft = null; hA.pick = null; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-hmcampx]').forEach(b => b.onclick = () => { hA.campDraft = null; re(); });
    kbCampBind(el, hA, m, re);
    el.querySelector('[data-kbmapwrap]')?.addEventListener('click', (e) => { const b = e.currentTarget.getBoundingClientRect(), z = hmZoneAt((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, m, true); if (z >= 0) { hA.pick = z; re(); } });
    el.querySelectorAll('[data-kbmapset]').forEach(b => b.onclick = () => { const D = hA.campDraft?.d; if (!D || hA.pick == null) return; D.z = D.z || {}; const c = +b.dataset.kbmapset; if (c) D.z[hA.pick] = c; else delete D.z[hA.pick]; hA.dirty = true; re(); });
    const flat = HM_STYLES.find(x => x.k === 'flat'), draw = async (mm, img, S, h) => { try { const c = await hmStyleCanvas(mm, flat, S, null, S > 300, h); if (img.isConnected) img.src = c.toDataURL('image/png'); } catch {} };
    el.querySelectorAll('[data-kbmapth]').forEach(img => { const mm = HM_MAPS.find(x => x.k === img.dataset.kbmapth); if (mm) draw(mm, img, 220, { zn2: hA.zn2, full: 1 }); });
    const big = el.querySelector('[data-kbmapbig]'); if (big) { const D = hA.campDraft?.d, h2 = { zn2: hA.zn2, full: 1 }; if (D) { kbMapCamps = kbMapCamps || new Map(); const k0 = kbMapCamps.get(m.k); kbMapCamps.set(m.k, D); draw(m, big, 700, h2).then(() => { if (k0) kbMapCamps.set(m.k, k0); else kbMapCamps.delete(m.k); }); } else draw(m, big, 700, h2); }
  }
  function kbMoreAccHtml(st) {   // 🔗 weitere eigene Accounts (Zweitaccount, Farm, gepilotet) – geladen wird erst beim Anklicken
    const pidP = kbProfileId(), ids = [...kbMyIds()].filter(i => i !== pidP && !kbAdmOnly(i)), names = new Map(Object.entries(st.idAuto || {})); if (!kbSiteNames) kbLoadSiteNames();
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><div class="flex flex-wrap items-center gap-2 mb-2"><h2 class="font-display text-lg text-gold-300">🔗 <span>Deine weiteren Accounts</span></h2><span class="text-[11px] text-slate-500">Anklicken lädt nur diesen Account – My Data startet immer mit deinem Main.</span></div>
      <div class="flex flex-wrap items-center gap-2">${ids.map(id => { const n = kbIdName(id, names), pl = kbPilotLinks.has(id), on = String(st.acc || '') === id;
        return `<span class="inline-flex items-center rounded-xl border ${on ? 'border-gold-400 bg-gold-500/20 text-gold-100' : 'border-ink-600 bg-ink-950/60 text-slate-300 hover:border-gold-500/60'}" translate="no"><button type="button" data-kbaccgo="${esc(id)}" class="px-3 py-1.5 text-sm font-semibold whitespace-nowrap">${pl ? '🕹️' : '🔗'} ${n ? esc(n) : '<span class="text-slate-500">?</span>'} <span class="text-[10px] tabular-nums text-slate-500">${esc(id)}</span></button>${kbSiteNames?.get(id) ? '' : `<button type="button" data-hmidname="${esc(id)}" class="pr-1 text-slate-500 hover:text-gold-300" title="Namen eintragen">✏️</button>`}${pl ? '' : `<button type="button" data-kbunlink="${esc(id)}" class="pr-2 text-slate-500 hover:text-red-300" title="Verknüpfung lösen">✕</button>`}</span>`; }).join('') || '<span class="text-xs text-slate-500">Noch keine – füge eine ID hinzu.</span>'}
        <input data-kblinkid inputmode="numeric" placeholder="+ ID" maxlength="12" class="bg-ink-950 border border-ink-600 rounded-xl px-2.5 py-1.5 text-xs w-24 text-slate-100 focus:outline-none focus:border-gold-500"></div></section>`; }
  function kbPilotHtml(st) {
    const psum = (rows) => { const o = anaSum(rows); o.n = rows.reduce((a, r) => a + (r._n || 1), 0); return o; };   // Sitzungs-Summen zählen mit Gewicht
    kbPilotLoad(); if (kbPilot.loading && !kbPilot.mine) return `<section class="panel rounded-2xl p-8 mt-4 text-center">${kbLoaderHtml('Lade Pilot-Daten')}</section>`;
    const miss = /pilot_gov|pilot_name|column/i.test(kbPilot.err || '');
    const sess = (rows) => { const S = [], last = new Map(); rows.map(r => [Date.parse(r.battle_start), r]).sort((a, b) => a[0] - b[0]).forEach(([t, r]) => { const k = String(r.player_id) + '|' + (r.pilot_gov || ''), c = last.get(k); if (c && t - c.b <= 45 * 6e4) { c.b = Math.max(c.b, r._b || t); c.rows.push(r); } else { const n = { k, a: t, b: r._b || t, rows: [r], r }; S.push(n); last.set(k, n); } }); return S.sort((a, b) => b.a - a.a); };
    const grp = (rows, keyF, nameF) => { const M = new Map(); rows.forEach(r => { const k = keyF(r), o = M.get(k) || { k, name: nameF(r), rows: [] }; o.rows.push(r); M.set(k, o); }); return [...M.values()].map(o => ({ ...o, w: psum(o.rows.filter(r => r.is_pvp)), pve: o.rows.filter(r => !r.is_pvp).reduce((a, r) => a + (r._n || 1), 0), acc: o.rows.reduce((a, r) => a + (+r.acclaim || 0), 0), first: o.rows.reduce((m, r) => Math.min(m, Date.parse(r.battle_start)), Infinity), last: o.rows.reduce((m, r) => Math.max(m, r._b || Date.parse(r.battle_start)), 0), ses: sess(o.rows).length })).sort((a, b) => b.last - a.last); };
    const th = 'py-1.5 pr-3 font-medium text-slate-400 whitespace-nowrap', td = 'py-2 pr-3 tabular-nums whitespace-nowrap';
    const tbl = (L, who) => L.length ? `<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-[11px]"><th class="${th} text-left">${who}</th><th class="${th} text-right">PvP</th><th class="${th} text-right">KP</th><th class="${th} text-right">KP-Trade</th><th class="${th} text-right">Verdienst</th><th class="${th} text-right">PvE</th><th class="${th} text-right">Sitzungen</th><th class="${th} text-right">Zeitraum</th></tr></thead><tbody>
      ${L.map(o => `<tr class="border-t border-ink-800/60"><td class="py-2 pr-3"><b class="text-slate-100" translate="no">${esc(o.name)}</b> <span class="text-[10px] text-slate-500">${esc(o.k)}</span></td><td class="${td} text-right">${fmt(o.w.n)}</td><td class="${td} text-right text-gold-200 font-semibold">${short(o.w.kp)}</td><td class="${td} text-right ${o.w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmKptTxt(o.w.kpt)}</td><td class="${td} text-right text-sky-200">${o.acc ? short(o.acc) : '–'}</td><td class="${td} text-right">${fmt(o.pve)}</td><td class="${td} text-right">${fmt(o.ses)}</td><td class="${td} text-right text-[11px] text-slate-400">${hmWhen(o.first)} – ${hmWhen(o.last)}</td></tr>`).join('')}</tbody></table></div>` : '';
    const zoneOf = (rows) => { try { const h = hmCfg(st), m = hmMap(h), Z = new Map(); rows.forEach(r => { if (!r.is_pvp) return; (r._pos ? r._pos.map(p => ({ ...r, pos_x: p[0], pos_y: p[1] })) : [r]).forEach(r => { if (r.pos_x == null || !hmIn(r.pos_x, r.pos_y, r.map_role)) return; const [u, v] = hmXY(+r.pos_x, +r.pos_y, h, m), z = hmZoneAt(u, v, m, false, Date.parse(r.battle_start)); if (z < 0) return; const n = hmZName(h, m, z); Z.set(n, (Z.get(n) || 0) + 1); }); }); return [...Z.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3); } catch { return []; } };
    const kvkOf = (r) => { const g = +r.server_id; return r.map_role === 'dungeon' ? '🏛️ Osiris' : g >= 10000 ? '🏁 ' + kbCOf(g) : g ? '🏠 #' + (g < 1000 ? g + 1000 : g) : ''; };
    const sesList = (rows, lab) => { const S0 = sess(rows), S = []; S0.slice().sort((a, b) => a.a - b.a).forEach(x => { const l = S[S.length - 1]; if (l && l.k === x.k && new Date(l.a).toDateString() === new Date(x.a).toDateString()) { l.b = Math.max(l.b, x.b); l.rows = l.rows.concat(x.rows); } else S.push({ ...x, rows: x.rows.slice() }); }); S.reverse(); S.splice(20); /* pro Tag und Account zusammengefasst */ return S.length ? `<h3 class="text-sm font-semibold text-slate-200 mt-4 mb-1">🕒 <span>Sitzungen</span> <span class="text-[11px] text-slate-500 font-normal">– <span>antippen = Heatmap genau dieser Sitzung</span></span></h3><div class="space-y-1">${S.map(x => { const w = psum(x.rows.filter(r => r.is_pvp)), zs = zoneOf(x.rows), d0 = new Date(x.a), hh = (t) => new Date(t).toTimeString().slice(0, 5), acc = x.rows.reduce((a, r) => a + (+r.acclaim || 0), 0), pve = x.rows.filter(r => !r.is_pvp).reduce((a, r) => a + (r._n || 1), 0);
      return `<button type="button" data-kbpses="${esc(x.r.player_id)}|${new Date(x.a).toISOString().slice(0, 10)}|${hh(x.a)}|${hh(x.b + 6e4)}" class="w-full text-left flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-lg bg-ink-950/60 border border-ink-800 hover:border-fuchsia-400/60 px-2.5 py-1.5 text-xs"><span class="text-slate-300 tabular-nums font-semibold">📅 ${d0.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })} ${hh(x.a)}–${hh(x.b)}</span><b translate="no">${esc(lab(x.r))}</b><span class="text-sky-300" translate="no">${kvkOf(x.r)}</span>${zs.slice(0, 2).map(([n]) => `<span class="rounded bg-ink-800 px-1.5 text-slate-300" translate="no">📍 ${esc(n)}</span>`).join('')}<span class="ml-auto flex gap-3"><span>⚔️ ${fmt(w.n)}${pve ? ` <span class="text-slate-500">+${pve} PvE</span>` : ''}</span><span class="text-gold-200">🏆 ${short(w.kp)}</span><span class="text-sky-200">🎖️ ${short(acc)}</span><span class="${w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">🔁 ${hmKptTxt(w.kpt)}</span></span></button>`; }).join('')}</div>` : ''; };
    const A = grp(kbPilot.mine || [], r => String(r.player_id), r => r.self_name || String(r.player_id)), B = grp(kbPilot.forMe || [], r => String(r.pilot_gov), r => r.pilot_name || String(r.pilot_gov));
    const tot = psum((kbPilot.mine || []).filter(r => r.is_pvp)), sel = st.pilotSel || '';
    const P = sel ? (sel[0] === 'a' ? A : B).find(o => o.k === sel.slice(2)) : null;
    const chipP = (k, o, ic) => `<button type="button" data-kbpilotsel="${k}" class="inline-flex items-center gap-1.5 rounded-xl border ${sel === k ? 'border-fuchsia-400 bg-fuchsia-500/15 text-fuchsia-100' : 'border-ink-600 bg-ink-950/60 text-slate-300 hover:border-fuchsia-400/60'} px-2.5 py-1 text-xs" translate="no">${ic} <b>${esc(o.name)}</b> <span class="text-gold-200 tabular-nums">${short(o.w.kp)}</span> <span class="text-slate-500 tabular-nums">· ${fmt(o.w.n)}</span></button>`;
    const pick = (A.length || B.length) ? `<div class="flex flex-wrap items-center gap-1.5 mb-4"><button type="button" data-kbpilotsel="" class="rounded-xl border ${!sel ? 'border-fuchsia-400 bg-fuchsia-500/15 text-fuchsia-100' : 'border-ink-600 text-slate-300'} px-2.5 py-1 text-xs font-semibold">👥 <span>Alle</span></button>${A.map(o => chipP('a:' + o.k, o, '🕹️')).join('')}${B.map(o => chipP('b:' + o.k, o, '🤝')).join('')}</div>` : '';
    const detail = !P && sel && sel[0] === 'a' ? `<div class="rounded-2xl border border-fuchsia-500/40 p-3 mb-4 text-xs text-slate-300">🕹️ <b class="text-fuchsia-100" translate="no">${esc(kbIdName(sel.slice(2)) || sel.slice(2))}</b> – <span>Für diesen Account gibt es noch keine Kämpfe, die du gesteuert hast. Neue kommen automatisch mit der App ab v1.7.1.</span></div>` : P ? (() => { const pv = P.rows.filter(r => r.is_pvp), w = psum(pv), ft = kbFightTime(pv), dd = pv.reduce((a, r) => a + (+r.self_dead || 0), 0), sv = pv.reduce((a, r) => a + (+r.self_severe || 0), 0);
      const it = (i, l, v, c) => `<div class="rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/5 p-3"><div class="text-[11px] text-slate-400">${i} <span>${l}</span></div><div class="text-xl font-bold tabular-nums ${c || 'text-slate-100'}">${v}</div></div>`;
      return `<div class="rounded-2xl border border-fuchsia-500/40 p-3 mb-4"><div class="font-semibold text-fuchsia-100 mb-2" translate="no">${sel[0] === 'a' ? '🕹️ <span>Du für</span>' : '🤝 <span>Für dich:</span>'} ${esc(P.name)}</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${it('🏆', 'KP', short(w.kp), 'text-gold-200')}${it('🎖️', 'Verdienst', short(P.acc), 'text-sky-200')}${it('💀', 'Deads', short(dd), 'text-red-300')}${it('🔁', 'Trade', hmKptTxt(w.kpt), w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300')}</div></div>`; })() : '';
    // 12/2026: nur noch die Kurzfassung – pro Freund KP, Acclaim, Trade (bisher insgesamt)
    // welches KvK: jede Karte hat eine eigene Nummer im Bericht → pro KvK eine Zeile (Ark of Osiris und Heimat-Königreich getrennt)
    const kvkSplit = (o) => { const M = new Map(); o.rows.forEach(r => { const g = +r.server_id, k = r.map_role === 'dungeon' ? 'ark' : g >= 10000 ? 'k' + g : 'home', x = M.get(k) || { k, g, rows: [], a: Infinity, b: 0 }, t = Date.parse(r.battle_start); x.rows.push(r); x.a = Math.min(x.a, t); x.b = Math.max(x.b, r._b || t); M.set(k, x); });
      return [...M.values()].map(x => ({ ...x, w: psum(x.rows.filter(r => r.is_pvp)), acc: x.rows.reduce((s, r) => s + (+r.acclaim || 0), 0) })).filter(x => x.k[0] === 'k' || x.w.kp || x.w.ekp).sort((x, y) => (y.k[0] === 'k') - (x.k[0] === 'k') || y.b - x.b); };
    const kvkLine = (x, pid) => { const mp = x.k[0] === 'k' ? kbKvkMapName(pid, x.g, x.b) : '', dd = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }), kpt = x.w.kpt;
      return `<div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border ${x.k[0] === 'k' ? 'border-gold-500/40 bg-gold-500/5' : 'border-ink-700 bg-ink-950/50'} px-2 py-1.5"><span class="text-xs font-bold ${x.k[0] === 'k' ? 'text-gold-200' : 'text-slate-300'}" title="${x.g >= 10000 ? 'Karten-Nummer ' + x.g : ''}">${x.k === 'ark' ? '🏛️ Ark of Osiris' : x.k === 'home' ? '🏠 <span>Königreich</span>' : `🏁 KvK <span translate="no">${kbCOf(x.g)}</span>`}</span>${mp ? `<span class="text-[10px] text-slate-400" translate="no">${esc(mp)}</span>` : ''}<span class="ml-auto text-[10px] text-slate-500 tabular-nums">${dd(x.a)}${dd(x.a) === dd(x.b) ? '' : ' – ' + dd(x.b)}</span>
        <span class="basis-full flex flex-wrap gap-x-3 text-[11px] tabular-nums"><span class="text-gold-200">🏆 ${short(x.w.kp)}</span><span class="text-sky-200">🎖️ ${x.acc ? short(x.acc) : '–'}</span><span class="${kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">🔁 ${hmKptTxt(kpt)}</span></span></div>`; };
    const card = (o, ic) => `<div class="rounded-xl border border-fuchsia-500/30 bg-ink-950/60 p-3"><div class="flex items-baseline gap-2"><b class="text-slate-100 truncate" translate="no">${ic} ${esc(o.name)}</b><span class="text-[10px] text-slate-500 tabular-nums">${esc(o.k)}</span></div>
      <div class="grid grid-cols-3 gap-2 mt-2"><div><div class="text-[10px] text-slate-400">🏆 KP</div><div class="text-lg font-bold tabular-nums text-gold-200">${short(o.w.kp)}</div></div><div><div class="text-[10px] text-slate-400">🎖️ <span>Verdienst</span></div><div class="text-lg font-bold tabular-nums text-sky-200">${o.acc ? short(o.acc) : '–'}</div></div><div><div class="text-[10px] text-slate-400">🔁 Trade</div><div class="text-lg font-bold tabular-nums ${o.w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmKptTxt(o.w.kpt)}</div></div></div>
      <div class="text-[10px] text-slate-500 mt-1 tabular-nums">${new Date(o.first).toLocaleDateString('de-DE')} – ${new Date(o.last).toLocaleDateString('de-DE')} · ${fmt(o.ses)} <span>Sitzungen</span></div>
      <div class="mt-2 grid gap-1.5">${kvkSplit(o).map(x => kvkLine(x, ic === '🤝' ? o.rows[0]?.player_id : o.k)).join('')}</div></div>`;
    const totA = psum((kbPilot.mine || []).filter(r => r.is_pvp)), accA = A.reduce((a, o) => a + o.acc, 0);
    return `<section class="panel rounded-2xl p-5 mt-4"><div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">🕹️ <span>Pilot</span></h2><button type="button" data-kbpilotre class="ml-auto px-2.5 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">↻ <span>Neu laden</span></button></div>
      <p class="text-xs text-slate-400 mb-3">Was du bisher für deine Freunde gesteuert hast – und wer für dich. Jeder Account, den du an deinem PC spielst und der nicht dein Main oder Zweitaccount ist, zählt automatisch.</p>
      ${miss ? `<div class="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-xs text-amber-100 mb-3">⚠️ <span>Die Pilot-Spalten fehlen noch in Supabase – SQL v29 aus dem Chat ausführen.</span></div>` : kbPilot.err ? `<div class="text-xs text-red-300 mb-2">${esc(kbPilot.err)}</div>` : ''}
      ${!kbProfileId() ? '<div class="text-xs text-amber-200 mb-3">Trag im Profil deine Governor-ID ein – daran erkennt die Seite deine Pilot-Kämpfe.</div>' : ''}
      <h3 class="font-semibold text-slate-100 mb-2">🕹️ <span>Ich habe gesteuert</span>${A.length ? ` <span class="text-xs font-normal text-slate-400">· <span>gesamt</span> <b class="text-gold-200 tabular-nums">${short(totA.kp)}</b> KP · <b class="text-sky-200 tabular-nums">${short(accA)}</b> <span>Verdienst</span> · Trade <b class="tabular-nums ${totA.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmKptTxt(totA.kpt)}</b></span>` : ''}</h3>
      ${A.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${A.map(o => card(o, '🕹️')).join('')}</div>` : '<div class="text-xs text-slate-500 py-2">Noch keine gepilotierten Kämpfe.</div>'}
      <h3 class="font-semibold text-slate-100 mt-6 mb-2">🤝 <span>Wurde für mich gesteuert</span></h3>
      ${B.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${B.map(o => card(o, '🤝')).join('')}</div>` : '<div class="text-xs text-slate-500 py-2">Niemand hat deine Accounts gesteuert.</div>'}
      <details class="mt-5 text-xs"><summary class="cursor-pointer text-slate-400">🕹️ <span>Pilot-Account per ID hinzufügen</span></summary><div class="flex flex-wrap items-center gap-2 mt-2"><input data-kbpiladd placeholder="Governor-ID" inputmode="numeric" class="w-32 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-slate-100"><input data-kbpiladdn placeholder="Name (optional)" class="w-36 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-slate-100"><button type="button" data-kbpiladdgo class="rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-ink-950 font-bold px-3 py-1">+ <span>Hinzufügen</span></button><span data-kbpiladdmsg></span></div></details></section>`;
  }
  // ===== 📚 KvK-History: wenn ein KvK vorbei ist, wird es mit seiner C-Nummer zusammengefasst gespeichert (Tabelle rok_kvk_history) =====
  var kbHist = { rows: null, loading: false, err: '', saving: false, msg: '' };
  function kbHistLoad(force) { if (kbHist.loading || (kbHist.rows && !force)) return; kbHist.loading = true;
    (async () => { try { const db = RokAuth.db?.(), uid = RokAuth.userId?.(); if (!db || !uid) throw new Error('Bitte einloggen.'); const r = await db.from('rok_kvk_history').select('*').eq('user_id', uid).order('date_from', { ascending: false }); if (r.error) throw r.error; kbHist.rows = r.data || []; kbHist.err = ''; }
      catch (e) { kbHist.rows = []; kbHist.err = e?.message || String(e); } kbHist.loading = false; if (R.view === 'battles' && kbSt().page === 'hist') { kbHistAuto(); renderKampf(); } })(); }
  function kbHistBuild(acc, k) {
    const rows = kbKvkRows(kbCache.get(String(acc)), k);   // ganzer KvK-Zeitraum wie eingetragen (eure C-Nummer muss nicht zur Server-Nummer passen)
    const pvp = rows.filter(r => r.is_pvp), w = anaSum(pvp); if (pvp.length < 20) return null;
    const acc2 = rows.reduce((s, r) => s + (+r.acclaim || 0), 0), D = new Map(), KD = new Map(), EN = new Map(), HG = new Map();
    pvp.forEach(r => { const d = r.battle_start.slice(0, 10), o = D.get(d) || { d, n: 0, kp: 0 }; o.n++; o.kp += +r.kill_points || 0; D.set(d, o);
      const kd = kbKdNum(r.enemy_kingdom); if (kd) { const q = KD.get(kd) || { kd, n: 0, kp: 0 }; q.n++; q.kp += +r.kill_points || 0; KD.set(kd, q); }
      const en = String(r.enemy_player_id || r.enemy_name || ''); if (en) { const q = EN.get(en) || { name: r.enemy_name || en, kd, n: 0, kp: 0 }; q.n++; q.kp += +r.kill_points || 0; EN.set(en, q); }
      if (r.pos_x != null && r.pos_y != null) { const x = Math.floor(+r.pos_x / 6 / 10), y = Math.floor(+r.pos_y / 6 / 10), hk = x + ',' + y; HG.set(hk, (HG.get(hk) || 0) + 1); } });
    const pve = rows.filter(r => !r.is_pvp);
    const own = pvp.filter(r => !kbPilotRow(r)), BG = kbBadges(own.filter(r => !(+r.group_size > 1)).sort((x, y) => Date.parse(x.battle_start) - Date.parse(y.battle_start)), own, rows).filter(b => b.lv > 0).map(b => ({ k: b.k, ic: b.ic, t: b.title, tier: b.one ? 0 : b.lv, v: String(b.f(b.v)).replace(/<[^>]+>/g, ''), d: b.d })), ft = kbFightTime(pvp), sum = (k) => pvp.reduce((x, r) => x + (+r[k] || 0), 0), dl = [...D.values()].sort((x, y) => y.kp - x.kp)[0];
    // v4: Heilkosten, KP je Zone, Kahar, Gegner-Königreiche mit Camp, volle Heatmap-Punkte auf der Karte
    const hh = { ...hmCfg(kbSt()) }; hh.map = kbKvkMap(k.c) || hh.map; const mm = hmMap(hh), ZK = { z4: 0, z5: 0, z6: 0, alt: 0, p7: 0, kl: 0, other: 0 }, PT = new Map();
    const phK = (((kbSt().kvkEdit || {})[k.c] || {}).ph || {}).kl, tKl = phK ? Date.parse(phK) : null;
    pvp.forEach(r => { const g = tKl && Date.parse(r.battle_start) >= tKl ? 'kl' : kbZoneGrp2(kbZoneOf(r, hh, mm)); if (g) ZK[g] += +r.kill_points || 0;
      if (r.pos_x != null && mm.zones) { const [u, v] = hmXY(+r.pos_x, +r.pos_y, hh, mm), key = Math.round(u * 400) + ',' + Math.round(v * 400), o = PT.get(key) || [Math.round(u * 400), Math.round(v * 400), 0, 0]; o[2]++; o[3] += +r.kill_points || 0; PT.set(key, o); } });
    const hc = kbHealCost(pvp.filter(r => !kbPilotRow(r))), kahar = new Set(pve.filter(r => kbCatOf(r.npc_btype, r.group_size) === 'kahar' && kbDefeated(r)).map(r => r.mail_id + '|' + r.opponent_id)).size;
    let CX = null; try { CX = k.srv ? kbCampCalc(kbCache.get(String(acc)) || [], String(acc), k.srv) : null; } catch {} const kdsC = [...KD.values()].filter(q => !CX || CX.K.get(q.kd)?.real).sort((x, y) => y.n - x.n).slice(0, 12).map(q => ({ ...q, camp: CX ? CX.K.get(q.kd)?.c || 0 : 0 }));
    const hi = {}; { const G2 = new Map(); own.forEach(r => { const key = String(r.parent_id || r.mail_id); (G2.get(key) || G2.set(key, []).get(key)).push(r); }); let bf = null, br = null; const S = (rs, f) => rs.reduce((x, r) => x + (+r[f] || 0), 0);
      G2.forEach(rs => { const kp = S(rs, 'kill_points'), o = { kp, t: rs.reduce((x, r) => r.battle_start < x ? r.battle_start : x, rs[0].battle_start), mk: kbMarchOf(rs[0]), own: S(rs, 'self_severe') + S(rs, 'self_dead'), en: S(rs, 'enemy_severe') + S(rs, 'enemy_dead'), foes: [...new Set(rs.map(r => r.enemy_name).filter(Boolean))].slice(0, 3), nf: new Set(rs.map(r => String(r.enemy_player_id || r.enemy_name))).size };
        if (!bf || kp > bf.kp) bf = o; if (rs.some(r => +r.group_size > 1 || r.joined) && (!br || kp > br.kp)) br = o; });
      const ta = Date.parse(k.from + 'T00:00:00'), tb = Date.parse(k.to + 'T23:59:59'); (kxRally || []).forEach(r => { const t = Date.parse(r.battle_start), kp = +r.group_kill_points || 0; if (r.is_pvp && String(r.player_id) === String(acc) && t >= ta && t <= tb && (!br || kp > br.kp)) br = { kp, t: r.battle_start, mk: kbMarchOf(r), part: 1, mem: +r.members || 0 }; });
      if (bf && bf.kp > 0) hi.best = bf; if (br && br.kp > 0) hi.rally = br; }
    const MB = new Map(); own.forEach(r => { const q = kbMarchOf(r); if (q && q !== '–') MB.set(q, (MB.get(q) || 0) + (+r.kill_points || 0)); }); const mbest = [...MB.entries()].sort((x, y) => y[1] - x[1])[0];
    return { acc: String(acc), name: (rows.find(r => r.self_name) || {}).self_name || String(acc), my: CX ? CX.my : 0, campN: CX ? anaCampsFor(CX.m.k).map(c => ({ n: c.n, c: c.c })) : null, best: mbest ? mbest[0] : '', hi, map: mm.k, zk: ZK, heal: { f: hc.f, w: hc.w, s: hc.s, g: hc.g, tot: hc.tot, n: hc.n }, kahar, kdsC, pts: [...PT.values()].sort((a, b) => b[3] - a[3]).slice(0, 4000), tot: { n: w.n, kp: w.kp, ekp: w.ekp, my: w.my, en: w.en, dead: w.dead, acclaim: acc2, pve: pve.length, barb: kbTargets(pve, 'barb'), fort: kbTargets(pve, 'fort'),
        sDead: sum('self_dead'), sSev: sum('self_severe'), eDead: sum('enemy_dead'), eSev: sum('enemy_severe'), ftMs: ft.ms, ftN: ft.n, daysOn: D.size, bestDay: dl ? [dl.d, dl.kp] : null, foes: EN.size, pilotN: pvp.length - own.length },
      days: [...D.values()].sort((x, y) => x.d.localeCompare(y.d)), kds: [...KD.values()].sort((x, y) => y.n - x.n).slice(0, 6), enemies: [...EN.values()].sort((x, y) => y.kp - x.kp).slice(0, 5), heat: [...HG.entries()].map(([k, n]) => [...k.split(',').map(Number), n]), badges: BG, v: 4 };
  }
  function kbHistApplyMan(d, man) {   // ✏️ von Hand verbesserte Werte bleiben auch nach erneutem Sichern erhalten
    if (!man || !Object.keys(man).length) return d; d.man = man; d.tot = { ...(d.tot || {}) }; ['kp', 'acclaim', 'sDead', 'barb'].forEach(k => { if (man[k] != null) d.tot[k] = man[k]; }); if (man.kahar != null) d.kahar = man.kahar; if (man.zk) d.zk = { ...(d.zk || {}), ...man.zk }; return d; }
  async function kbHistSave(list) { const db = RokAuth.db?.(), uid = RokAuth.userId?.(); if (!db || !uid || !list.length) return 0;
    list.forEach(x => { const same = (kbHist.rows || []).filter(h => String(h.governor_id) === String(x.acc)), ex = same.find(h => kbCNorm(h.c_code) === x.c && h.data?.man) || same.find(h => h.data?.man && h.date_from < x.to && h.date_to > x.from), man = ex?.data?.man; if (man) { x.data = kbHistApplyMan(x.data, man); if (man.n) x.n = man.n; if (man.from) x.from = man.from; if (man.to) x.to = man.to; } });
    const r = await db.from('rok_kvk_history').upsert(list.map(x => ({ user_id: uid, governor_id: +x.acc, c_code: x.c, name: x.n, date_from: x.from, date_to: x.to, data: x.data, updated_at: new Date().toISOString() })), { onConflict: 'user_id,governor_id,c_code' }); if (r.error) throw r.error; return list.length; }
  function kbHistTodo(onlyEnded) { const out = [];   // pro Account und Karte ein KvK – nur wenn die Kämpfe des ganzen KvK geladen sind
    [...kbMyIds()].forEach(acc => { if (!kbCache.has(String(acc))) return; kbAccKvks(acc).forEach(k => { if (onlyEnded && k.live) return; if (onlyEnded && !kbHistFull(acc, k)) return;
      const ex = kbHistFind(acc, k.c); if (onlyEnded && ex && (ex.data?.srv === k.srv && +(ex.data?.tot?.n || 0) >= k.nf * .98 || +(ex.data?.tot?.n || 0) > k.nf * 1.02)) return;   // schon vollständig gespeichert – oder gespeicherter Stand hat mehr Kämpfe als jetzt geladen sind
      const data = kbHistBuild(acc, k); if (data && onlyEnded && ex && data.tot.n < +(ex.data?.tot?.n || 0)) return;   // nie einen größeren gespeicherten Stand durch einen kleineren ersetzen
      if (data) { data.srv = k.srv; data.v = 6; out.push({ acc, c: k.c, n: k.n, from: k.from, to: k.to, data }); } }); }); return out; }
  function kbHistFull(acc, k) { const c = kbCache.get(String(acc)); if (!c || kbPart.size || kbLoading) return false; const need = kbNeedFrom(); return need == null || need.slice(0, 10) <= k.from; }   // geladener Zeitraum deckt das KvK ab
  function kbHistFind(acc, c) { return kbHistShow().find(h => !h.dup && String(h.governor_id) === String(acc) && h.code === c); }
  var kbHistShowM = { ref: null, sig: '', v: [] };
  function kbHistShow() {   // gespeicherte KvKs mit richtiger C-Nummer; doppelte oder falsch zugeordnete werden nur ausgeblendet, nie gelöscht
    const rows = kbHist.rows || [], ak = kbSt().accKvk || {}, ids = [...new Set(rows.map(h => String(h.governor_id)))], sig = ids.map(i => i + ':' + kbAccKvks(i).map(k => k.c).join() + ':' + (ak[i]?.gs || '')).join('|'); if (kbHistShowM.ref === kbHist.rows && kbHistShowM.sig === sig) return kbHistShowM.v;
    const L = rows.map(h => { const id = String(h.governor_id), srv = h.data?.srv, real = new Set(kbAccKvks(id).map(k => k.c).concat(ak[id]?.gs ? [kbCOf(ak[id].gs)] : [])), code = srv ? kbCOf(srv) : kbCNorm(h.c_code); return { ...h, code, ok: srv ? 3 : real.has(code) ? 2 : real.size ? 0 : 1, dup: false }; });
    const ov = (a, b) => { const x = Math.max(Date.parse(a.date_from), Date.parse(b.date_from)), y = Math.min(Date.parse(a.date_to), Date.parse(b.date_to)), s = Math.min(Date.parse(a.date_to) - Date.parse(a.date_from), Date.parse(b.date_to) - Date.parse(b.date_from)) || 1; return y > x && (y - x) / s > .5; };
    L.sort((a, b) => b.ok - a.ok || (b.data?.v || 1) - (a.data?.v || 1) || String(b.updated_at || '').localeCompare(a.updated_at || '')); const keep = []; L.forEach(h => { if (keep.some(k => String(k.governor_id) === String(h.governor_id) && (k.code === h.code || ov(k, h)))) h.dup = true; else keep.push(h); });
    L.sort((a, b) => String(b.date_from).localeCompare(String(a.date_from)) || String(a.data?.name || '').localeCompare(b.data?.name || '')); kbHistShowM = { ref: kbHist.rows, sig, v: L }; return L; }
  function kbHistAuto() { if (kbHist.saving || kbHist.autoDone || !kbHist.rows || kbHist.err) return; kbHist.autoDone = true; /* einmal pro Besuch */ const todo = kbHistTodo(true); if (!todo.length) return; kbHist.saving = true;
    kbHistSave(todo).then(n => { kbHist.msg = n + ' KvK gespeichert'; kbHist.rows = null; }).catch(e => { kbHist.err = e?.message || String(e); }).finally(() => { kbHist.saving = false; kbHistLoad(true); }); }
  // 🔄 Ein gespeichertes KvK neu aufbauen: lädt die Kämpfe des ganzen KvK (auch klein gemachte Tage) und speichert Zeitraum, Zonen, Heilkosten und Karte neu
  function kbHistWant(h) { const st = kbSt(), acc = String(h.governor_id); if (!kbMyIds().has(acc)) { kbHist.msg = ''; kbHist.err = kbTr('Dieser Account gehört nicht zu deinen Accounts.'); return; }
    const d = new Date(Date.parse(h.date_from + 'T00:00:00Z') - 3 * 864e5).toISOString().slice(0, 10); kbHist.want = { id: h.id, acc, code: h.code, a: h.date_from, b: h.date_to, n: +(h.data?.tot?.n || 0) }; kbHist.err = ''; kbHist.msg = '';
    st.acc = acc; st.accV2 = 1; st.days = 'custom'; st.from = d; st.to = new Date().toISOString().slice(0, 10); savePassive(); }
  function kbHistWantRun() { const w = kbHist.want; if (!w || kbHist.saving || kbLoading || !kbHist.rows || !kbCache.has(w.acc) || kbPart.size) return; kbHist.want = null;
    const ov = (k) => k.from <= w.b && k.to >= w.a, L = kbAccKvks(w.acc), k = L.find(x => x.c === w.code && ov(x)) || L.find(x => x.c === w.code) || L.find(ov), data = k ? kbHistBuild(w.acc, k) : null;
    if (!data) { kbHist.err = kbTr('Für dieses KvK sind keine Kämpfe mehr gespeichert – der Eintrag bleibt, wie er ist.'); return; }
    if (data.tot.n < w.n * .98) { kbHist.err = kbTr('Gespeichert sind mehr Kämpfe, als jetzt geladen wurden – nichts geändert.') + ' (' + fmt(data.tot.n) + ' / ' + fmt(w.n) + ')'; return; }
    data.srv = k.srv; data.v = 6; kbHist.saving = true; kbHistSave([{ acc: w.acc, c: k.c, n: k.n, from: k.from, to: k.to, data }]).then(() => { kbHist.msg = kbTr('Neu aufgebaut') + ': ' + k.c + ' · ' + kbOvD(k.from) + ' – ' + kbOvD(k.to) + ' · ' + fmt(data.tot.n) + ' ' + kbTr('Kämpfe'); kbHist.open1 = w.acc + '|' + k.c; })
      .catch(e => { kbHist.err = e?.message || String(e); }).finally(() => { kbHist.saving = false; kbHist.rows = null; kbHistLoad(true); if (R.view === 'battles') renderKampf(); }); }
  function kbHistKvkHtml(st) {
    kbHistLoad(); kbHistWantRun(); if (kbHist.open1 && kbHist.rows) { const h = kbHistShow().find(x => !x.dup && x.governor_id + '|' + x.code === kbHist.open1); if (h) st.histOpen = h.id; kbHist.open1 = ''; } const miss = /rok_kvk_history|relation|does not exist|schema cache/i.test(kbHist.err || '');
    const LA = kbHistShow().filter(h => !st.acc || String(h.governor_id) === st.acc), nDup = LA.filter(h => h.dup).length, L = LA.filter(h => st.histDup || !h.dup), open = st.histOpen || '';
    const card = (h) => { const d = h.data || {}, t = d.tot || {}, kpt = t.ekp ? t.kp / t.ekp : null, on = open === h.id;
      return `<div class="rounded-2xl border ${on ? 'border-gold-400' : 'border-ink-700'} bg-ink-950/60"><button type="button" data-kbhist="${esc(h.id)}" class="w-full text-left p-3 flex flex-wrap items-center gap-x-4 gap-y-1"><span class="font-display text-lg text-gold-200" translate="no">🏁 ${esc(h.name && !/^C\d+$/i.test(h.name) ? h.name : h.code)}</span>${h.name && !/^C\d+$/i.test(h.name) ? `<span class="text-xs text-slate-500">${esc(h.code)}</span>` : ''}${h.dup ? '<span class="text-[10px] rounded border border-ink-600 px-1 text-slate-400">doppelt</span>' : h.ok === 0 ? '<span class="text-[10px] rounded border border-amber-500/50 px-1 text-amber-200" title="Der Account hat laut seinen Kämpfen auf einer anderen Karte gespielt. Account oben anklicken – dann wird es neu und richtig gespeichert.">❔ <span>Zuordnung unsicher</span></span>' : ''}<span class="text-xs text-slate-400">${esc(kbOvD(h.date_from))} – ${esc(kbOvD(h.date_to))}</span><b class="text-sm" translate="no">${esc(d.name || h.governor_id)}</b>
        <span class="ml-auto flex flex-wrap gap-3 text-xs"><span>⚔️ ${fmt(t.n)}</span><span class="text-gold-200">🏆 ${short(t.kp)}</span><span class="${kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">🔁 ${hmKptTxt(kpt)}</span><span class="text-sky-200">🎖️ ${short(t.acclaim || 0)}</span>${t.ftMs != null ? `<span class="text-amber-200">⏱️ ${kbDurTxt(t.ftMs)}</span>` : ''}</span></button>
        ${on ? `<div class="px-3 pt-2 flex flex-wrap gap-2"><button type="button" data-kvkcard="${esc(h.id)}" class="px-2.5 py-1 rounded-lg border border-gold-500/60 bg-gold-500/10 text-gold-200 text-xs font-semibold">🃏 <span>KvK-Karte</span></button><button type="button" data-kbhisted="${esc(h.id)}" class="px-2.5 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">✏️ <span>Werte verbessern</span></button><button type="button" data-kbhistre="${esc(h.id)}" ${kbHist.saving || kbHist.want ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs" title="Lädt alle Kämpfe dieses KvK und speichert es neu – mit richtigem Zeitraum, Zonen, Heilkosten und Karte.">🔄 <span>Aus den Kämpfen neu aufbauen</span></button>${(h.data || {}).man ? '<span class="text-[11px] text-amber-200 self-center">✏️ <span>von Hand verbessert</span></span>' : ''}</div>${st.histEdit === String(h.id) ? kbHistForm(h) : ''}` + kbHistDetail(h) : ''}</div>`; };
    return `<section class="panel rounded-2xl p-5 mt-3"><div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">📚 <span>KvK-History</span></h2><button type="button" data-kbhistsave class="ml-auto px-2.5 py-1 rounded-lg border border-gold-500/60 bg-gold-500/10 text-gold-200 text-xs">💾 <span>Laufendes KvK jetzt sichern</span></button></div>
      <p class="text-xs text-slate-400 mb-3">Ist ein KvK vorbei, wird es automatisch gespeichert – jeder Account mit seiner eigenen Karte und C-Nummer. „Laufendes KvK jetzt sichern“ speichert einen Zwischenstand, ohne etwas zurückzusetzen. Fehlt etwas, kannst du es per ✏️ verbessern.</p>
      ${miss ? `<div class="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-xs text-amber-100 mb-3">⚠️ <span>Die Tabelle rok_kvk_history fehlt noch – SQL v29 aus dem Chat ausführen.</span></div>` : kbHist.err ? `<div class="text-xs text-red-300 mb-2">${esc(kbHist.err)}</div>` : ''}${kbHist.msg ? `<div class="text-xs text-emerald-300 mb-2">✔ ${esc(kbHist.msg)}</div>` : ''}${kbHist.want || kbHist.saving ? `<div class="text-xs text-gold-200 mb-2">🔄 <span>KvK wird neu aufgebaut …</span></div>` : ''}
      ${kbHist.loading && !kbHist.rows ? '<div class="text-xs text-slate-500">Lädt …</div>' : L.length ? `<div class="space-y-2">${L.map(card).join('')}</div>` : '<div class="text-sm text-slate-500 py-4 text-center">Noch kein KvK gespeichert.</div>'}${nDup ? `<button type="button" data-kbhistdup class="mt-3 text-[11px] text-slate-500 hover:text-slate-300 underline">${st.histDup ? '<span>Doppelte Einträge ausblenden</span>' : `${fmt(nDup)} <span>doppelte Einträge ausgeblendet – anzeigen</span>`}</button>` : ''}</section>`;
  }
  function kbHistForm(h) { const d = h.data || {}, t = d.tot || {}, zk = d.zk || {}, man = d.man || {};
    const f = (k, l, v, ty) => `<label class="flex flex-col gap-1"><span class="text-[11px] text-slate-400">${l}</span><input data-he="${k}" ${ty === 'date' ? 'type="date"' : 'inputmode="numeric"'} value="${esc(v ?? '')}" class="w-36 bg-ink-950 border ${man[k.replace('zk_', '')] != null ? 'border-amber-500/70' : 'border-ink-600'} rounded-lg px-2 py-1 text-slate-100 text-xs"></label>`;
    return `<div data-kbhistform class="m-3 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3"><div class="text-xs text-amber-100 mb-2">✏️ <span>Nur ändern, was nicht stimmt (z. B. 100 KP fehlen). Bleibt auch beim nächsten automatischen Sichern erhalten.</span></div>
      <div class="flex flex-wrap gap-2"><label class="flex flex-col gap-1"><span class="text-[11px] text-slate-400">Name</span><input data-he="n" value="${esc(h.name || '')}" class="w-48 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-slate-100 text-xs"></label>${f('from', 'Start', h.date_from, 'date')}${f('to', 'Ende', h.date_to, 'date')}
        ${f('kp', '🏆 Kill Points', t.kp)}${f('acclaim', '🎖️ Verdienst', t.acclaim)}${f('sDead', '💀 Eigene Tote', t.sDead)}${f('barb', '🪓 Barbaren', t.barb)}${f('kahar', '👹 Kahar', d.kahar)}
        ${[['z4', 'Zone 4'], ['z5', 'Zone 5'], ['z6', 'Zone 6'], ['alt', 'Altar'], ['p7', 'Pass 7'], ['kl', 'Kingsland']].map(([k, l]) => f('zk_' + k, '🗺️ KP ' + l, zk[k])).join('')}</div>
      <div class="flex flex-wrap gap-2 mt-3"><button type="button" data-kbhistedsave="${esc(h.id)}" class="rounded-lg bg-amber-400 hover:bg-amber-300 text-ink-950 font-bold px-4 py-1.5 text-xs">💾 <span>Speichern</span></button><button type="button" data-kbhisted="${esc(h.id)}" class="rounded-lg border border-ink-600 px-3 py-1.5 text-xs text-slate-300">✕</button><button type="button" data-kbhistdel="${esc(h.id)}" class="ml-auto rounded-lg border border-red-500/50 text-red-300 hover:bg-red-500/10 px-3 py-1.5 text-xs">🗑️ <span>Aus History löschen</span></button></div></div>`; }
  // ===== 📚 KvK-History, aufgeklappte Karte: das Wichtigste oben, rechts die echte KvK-Karte mit leuchtenden Kampfpunkten (wie im Jahresrückblick) =====
  var kbHistMapM = new Map(), kbHistSeen = new Set();
  function kbHistDetail(h) {
    const d = h.data || {}, t = d.tot || {}, st = kbSt(), alt = (d.v || 1) < 4, kpt = t.ekp ? t.kp / t.ekp : null, trd = t.my > 0 ? t.en / t.my : null, hc = d.heal || null, zk = d.zk || {}, mk = st.histMk !== false, nn = (v, f) => v == null ? '–' : (f || short)(v);
    const it = (i, l, v, sub, c, gr) => `<div class="kbhc${gr ? ' gr' : ''}"><div class="l">${i} <span>${l}</span></div><div class="v" style="color:${c || '#f1f5f9'}">${v}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
    const dm = (s) => s ? s.slice(8, 10) + '.' + s.slice(5, 7) + '.' : '';
    // Karte: neue Einträge haben genaue Punkte, alte ein grobes Raster – beides kommt auf die echte Karte
    const m = HM_MAPS.find(x => x.k === d.map) || HM_MAPS[0], pad = (m.pad || 0) / 100;
    const P = (d.pts || []).length ? d.pts.map(p => [p[0] / 400, p[1] / 400, +p[3] || +p[2] || 1, +p[2] || 1]) : (d.heat || []).map(([x, y, n]) => { const u = (x + .5) * 10 / m.size, v = (y + .5) * 10 / m.size; return [pad + u * (1 - 2 * pad), pad + (1 - v) * (1 - 2 * pad), n, n]; });
    const nP = P.reduce((a, p) => a + p[3], 0); kbHistMapM.set(String(h.id), P);
    const karte = `<div><div class="flex items-center gap-2 text-xs text-slate-400 mb-1.5">🔥 <span>Hier hast du gekämpft</span> <span class="text-slate-500" translate="no">${esc(m.n)} · ${esc(h.code)}</span>${m.zones?.c ? `<button type="button" data-kbhistmk class="ml-auto px-2 py-0.5 rounded-lg border ${mk ? 'border-gold-500/60 text-gold-200' : 'border-ink-600 text-slate-400'}">🏷️ <span>Zonen-Namen</span> ${mk ? '✔' : '✕'}</button>` : ''}</div>
      <div class="kbhmap"><img src="${esc(m.img)}" onerror="this.onerror=null;this.src='${esc(m.full || m.img)}'" alt="">${P.length ? `<canvas data-histheat="${esc(h.id)}"></canvas>` : ''}
        ${mk && m.zones?.c ? `<svg viewBox="0 0 400 400">${m.zones.c.map((c, i) => `<text x="${(c[0] * 400).toFixed(1)}" y="${(c[1] * 400).toFixed(1)}" text-anchor="middle" font-size="9" fill="#fde68a" fill-opacity=".85" stroke="#000" stroke-width="2" paint-order="stroke">${esc(String(m.zones.n[i] || '').replace(/^Pass 7.*/, 'Pass 7').replace(/\s+(N|NO|NE|O|E|SO|SE|S|SW|W|NW)$/, ''))}</text>`).join('')}</svg>` : ''}</div>
      <div class="text-center text-sm mt-2">${P.length ? `<b class="text-slate-100 tabular-nums">${fmt(nP)}</b> <span class="text-slate-400">Kampfpunkte auf der Karte</span>` : '<span class="text-slate-500">Keine Orte gespeichert.</span>'}</div></div>`;
    // KP je Zone: nur Zonen mit Wert, als Balken – antippen wählt für die Summe aus
    const ZL = [['z4', 'Zone 4', '#34d399'], ['z5', 'Zone 5', '#60a5fa'], ['z6', 'Zone 6', '#22d3ee'], ['alt', 'Altar', '#c084fc'], ['p7', 'Pass 7', '#f97316'], ['kl', 'Kingsland', '#f5c542'], ['other', 'Sonstige', '#94a3b8']].filter(([k]) => zk[k] > 0), zmx = Math.max(1, ...ZL.map(([k]) => zk[k])), zsel = new Set(st.histZones || ['z4', 'alt', 'p7', 'kl']), zsum = ZL.filter(([k]) => zsel.has(k)).reduce((a, [k]) => a + zk[k], 0);
    const zonen = ZL.length ? `<div class="mt-4"><div class="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1.5">🗺️ <span>KP je Zone</span> <span class="text-[11px] text-slate-500">– antippen zum Auswählen</span><span class="ml-auto text-slate-300"><span>Auswahl</span>: <b class="text-gold-200 tabular-nums">${short(zsum)}</b></span></div>
      <div class="kbhz">${ZL.map(([k, l, c]) => `<button type="button" data-kbhistz="${k}" aria-pressed="${zsel.has(k)}" style="--c:${c};--w:${(zk[k] / zmx * 100).toFixed(1)}%"><span class="n"><span>${l}</span></span><span class="b"><i></i></span><b class="tabular-nums">${short(zk[k])}</b></button>`).join('')}</div></div>` : '';
    // Verlauf: jeder Tag des KvK ein Balken
    const days = d.days || [], dmx = Math.max(1, ...days.map(x => x.kp)), D = new Map(days.map(x => [x.d, x])), all = []; if (days.length) { const a = Date.parse((h.date_from < days[0].d ? h.date_from : days[0].d) + 'T00:00:00Z'), b = Date.parse((h.date_to > days[days.length - 1].d ? h.date_to : days[days.length - 1].d) + 'T00:00:00Z'); for (let x = a; x <= b && all.length < 120; x += 864e5) { const k = new Date(x).toISOString().slice(0, 10); all.push(D.get(k) || { d: k, kp: 0, n: 0 }); } }
    const verlauf = all.length > 1 ? `<div class="mt-4"><div class="flex flex-wrap items-baseline gap-2 text-xs text-slate-400 mb-1.5">📈 <span>KP pro Tag</span>${t.daysOn ? `<span class="text-[11px] text-slate-500">${fmt(t.daysOn)} <span>Kampftage</span></span>` : ''}</div>
      <div class="kbhd">${all.map(x => `<i class="${t.bestDay && x.d === t.bestDay[0] ? 'b' : ''}" style="height:${x.kp ? Math.max(3, x.kp / dmx * 100).toFixed(1) : 0}%" title="${dm(x.d)} · ${short(x.kp)} KP · ${fmt(x.n)}"></i>`).join('')}</div>
      <div class="flex justify-between text-[10px] text-slate-500 tabular-nums mt-1"><span>${dm(all[0].d)}</span><span>${dm(all[all.length - 1].d)}</span></div></div>` : '';
    // Highlights (ab neu aufgebauten Einträgen)
    const hi = d.hi || {}, hcard = (o, ic, l, c, sub) => !o ? '' : `<div class="kbhc" style="border-color:${c}66;background:${c}0d"><div class="flex items-center gap-2"><span class="text-2xl">${ic}</span><div class="min-w-0"><div class="text-sm font-semibold" style="color:${c}"><span>${l}</span>${o.part ? ' <span class="text-[11px] text-slate-400 font-normal">(<span>Teilnehmer</span>)</span>' : ''}</div><div class="text-[11px] text-slate-400 truncate">${hmWhen(Date.parse(o.t))}${o.mk && o.mk !== '–' ? ` · <span translate="no">${esc(o.mk)}</span>` : ''}</div></div><b class="ml-auto text-lg tabular-nums text-gold-200">${short(o.kp)}</b></div>${sub ? `<div class="s mt-1 truncate">${sub}</div>` : ''}</div>`;
    const high = hi.best || hi.rally ? `<div class="grid md:grid-cols-2 gap-2 mt-4">${hcard(hi.best, '🏆', 'Bester Kampf', '#34d399', hi.best ? `⚖️ Trade ${kbPctTxt(hi.best.own > 0 ? hi.best.en / hi.best.own : null)}${(hi.best.foes || []).length ? ` · 🎯 <span translate="no">${esc(hi.best.foes.join(', '))}</span>${hi.best.nf > hi.best.foes.length ? ' +' + (hi.best.nf - hi.best.foes.length) : ''}` : ''}` : '')}${hcard(hi.rally, '🚩', 'Beste Rally', '#f5c542', hi.rally ? (hi.rally.part ? (hi.rally.mem ? `👥 ${fmt(hi.rally.mem)} <span>Teilnehmer</span> · ` : '') + '<span>KP der ganzen Gruppe</span>' : `⚖️ Trade ${kbPctTxt(hi.rally.own > 0 ? hi.rally.en / hi.rally.own : null)}`) : '')}</div>` : '';
    try { ANA_CAMPS = anaCampsFor(m.k); } catch {}
    const camps = alt ? [] : [...ANA_CAMPS.map((_, i) => i + 1), 0].map(c => ({ c, L: (d.kdsC || []).filter(k => (k.camp || 0) === c) })).filter(x => x.L.length);
    const zeile = (a, b2) => `<div class="flex justify-between gap-2 text-xs border-t border-ink-800/60 py-1"><span class="truncate" translate="no">${a}</span><span class="tabular-nums text-slate-400 shrink-0">${b2}</span></div>`;
    const listen = `<div class="grid sm:grid-cols-2 gap-4 mt-4">${camps.length ? `<div><div class="text-xs text-slate-400 mb-1">🏕️ <span>Gegner-Königreiche nach Camp</span></div><div class="grid sm:grid-cols-2 gap-2">${camps.map(({ c, L }) => `<div class="kbhc"><div class="text-xs font-semibold mb-1" style="color:${c ? anaCampC(c).c : '#94a3b8'}">${c ? anaCampName(c) : '❔ <span>ohne Camp</span>'}</div>${L.map(k => `<div class="flex justify-between text-[11px] py-0.5"><span>#${k.kd}</span><span class="tabular-nums text-slate-400">${fmt(k.n)} · <span class="text-gold-200">${short(k.kp)}</span></span></div>`).join('')}</div>`).join('')}</div></div>`
        : `<div><div class="text-xs text-slate-400 mb-1">👑 <span>Königreiche</span></div>${(d.kds || []).slice(0, 6).map(k => zeile('#' + k.kd, `${fmt(k.n)} · <span class="text-gold-200">${short(k.kp)}</span>`)).join('')}</div>`}
      <div><div class="text-xs text-slate-400 mb-1">🎯 <span>Top-Gegner</span></div>${(d.enemies || []).slice(0, 5).map(e => zeile(esc(e.name) + (e.kd ? ` <span class="text-slate-500">#${e.kd}</span>` : ''), `<span class="text-gold-200">${short(e.kp)}</span>`)).join('')}</div></div>`;
    const BG = (d.badges || []).filter(b => ['meta', 'metad'].includes(b.k) || /^(Sammler|Diamant-Sammler)$/.test(b.t));
    return `<div class="border-t border-ink-800 p-3"><div class="kbhg"><div class="min-w-0">
        <div class="kbht">${it('🏆', 'Kill Points', short(t.kp), fmt(t.n) + ' <span>Kämpfe</span>', '#fde68a', 1)}${it('⚖️', 'Trade', trd == null ? '–' : kbPctTxt(trd), trd == null ? '' : `${short(t.en)} <span>Gegner</span> · ${short(t.my)} <span>eigene</span>`, trd == null ? '' : trd >= 1 ? '#6ee7b7' : '#fca5a5', 1)}${it('🔁', 'KP-Trade', hmKptTxt(kpt), short(t.ekp) + ' <span>Gegner-KP</span>', kpt >= 1 ? '#6ee7b7' : '#fca5a5', 1)}${it('🎖️', 'Verdienst', short(t.acclaim || 0), '', '#bae6fd', 1)}</div>
        <div class="kbht mt-2">${it('☠️', 'Kills', nn(t.eDead != null ? t.eDead + t.eSev : null), t.eDead != null ? short(t.eDead) + ' <span>tot</span> · ' + short(t.eSev) + ' SV' : '', '#6ee7b7')}${it('💀', 'Eigene Tote', nn(t.sDead), t.sSev != null ? short(t.sSev) + ' <span>schwer verwundet</span>' : '', '#fca5a5')}${it('🩹', 'Heilkosten', hc ? short(hc.tot || 0) : '–', hc ? [['🌽', hc.f], ['🪵', hc.w], ['🪨', hc.s], ['🪙', hc.g]].map(([i2, v]) => i2 + ' ' + short(v || 0)).join(' ') : '<span>neu aufbauen</span>', '#fda4af')}${it('⏱️', 'Kampfzeit', t.ftMs != null ? kbDurTxt(t.ftMs) : '–', t.ftN != null ? fmt(t.ftN) + ' <span>Schlachten</span>' : '', '#fcd34d')}
          ${it('📅', 'Bester Tag', t.bestDay ? short(t.bestDay[1]) : '–', t.bestDay ? dm(t.bestDay[0]) : '')}${it('🎯', 'Gegner', nn(t.foes, fmt), t.pilotN ? '🕹️ ' + fmt(t.pilotN) + ' <span>gepilotet</span>' : '<span>verschiedene Spieler</span>')}${it('🪓', 'Barbaren', fmt(t.barb || 0), t.fort != null ? '🏯 ' + fmt(t.fort) + ' <span>Forts</span>' : '', '#34d399')}${it('👹', 'Kahar', d.kahar != null ? fmt(d.kahar) : '–', d.best ? `⭐ <span translate="no">${esc(d.best)}</span>` : '', '#c084fc')}</div>
        ${zonen}${verlauf}</div>${karte}</div>
      ${high}${listen}
      ${alt ? `<div class="mt-3 rounded-xl border border-gold-500/40 bg-gold-500/5 px-3 py-2 text-xs text-slate-300">ℹ️ <span>Dieser Eintrag ist ein alter Stand. Mit „Aus den Kämpfen neu aufbauen“ kommen Zonen, Heilkosten, Highlights und die genaue Karte dazu.</span></div>` : ''}
      ${BG.length ? `<div class="mt-4"><div class="text-xs text-slate-400 mb-1.5">🎖️ <span>In diesem KvK geschafft</span></div><div class="flex flex-wrap gap-1.5">${BG.map(b => { const q = !b.tier ? KB_ONE : KB_TIER5[b.tier - 1]; return `<span class="inline-flex items-center gap-1.5 rounded-xl border px-2 py-1 text-xs" style="border-color:${q[2]}88;background:${q[2]}14" title="${esc(b.d)}: ${esc(b.v)}"><span class="text-base">${b.ic}</span><b style="color:${q[2]}">${esc(b.t)}</b><span class="text-slate-400">${q[0]} ${esc(b.v)}</span></span>`; }).join('')}</div></div>` : ''}</div>`; }
  function kbHistDraw() {   // leuchtende Kampfpunkte: beim ersten Aufklappen bauen sie sich auf, danach stehen sie sofort
    document.querySelectorAll('#battlesView canvas[data-histheat]').forEach(cv => { const id = cv.dataset.histheat, P0 = kbHistMapM.get(id); if (!P0 || !P0.length) return;
      const W = cv.parentElement.clientWidth || 360, dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = W * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
      const P = P0.map(p => [p[0] * W, p[1] * W, p[2]]).sort((a, b) => a[2] - b[2]), mx = Math.max(...P.map(q => q[2]), 1), ruhig = kbHistSeen.has(id) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, t0 = performance.now() + 150, dur = 1500, gr = W / 360; kbHistSeen.add(id);
      const draw = (now) => { if (!cv.isConnected) return; const k = ruhig ? 1 : Math.max(0, Math.min(1, (now - t0) / dur)), n = Math.floor(P.length * k); x.clearRect(0, 0, W, W); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < n; i++) { const [px, py, c] = P[i], s = Math.sqrt(c / mx), r = (4 + s * 16) * gr, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,${Math.round(220 - s * 170)},60,${(.35 + s * .6).toFixed(2)})`); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
        if (k < 1) requestAnimationFrame(draw); };
      if (ruhig) draw(0); else requestAnimationFrame(draw); }); }
  // ===== 📊 Gesamt-Statistik und 🎆 Jahresrückblick: die Summen kommen fertig aus der Datenbank (rok_overall), neue Berichte zählen automatisch dazu =====
  var kbOv = new Map(), kbOvH = new Map(), kbPveAll = new Map(), kbPveEvM = { k: '', ev: [] };
  const kbOvRe = () => { if (R.view === 'battles' && kbSt().page === 'hist') renderKampf(); };
  function kbOvLoad(acc, yr) {
    const key = acc + '|' + yr, c = kbOv.get(key); if (c && (c.loading || Date.now() - c.t < 5 * 6e4)) return c;
    const o = { loading: true, t: Date.now(), d: c?.d || null, err: '' }; kbOv.set(key, o);
    (async () => { try { const r = await RokAuth.db().rpc('rok_overall', { p_player: +acc, p_a: yr === 'all' ? null : yr + '-01-01', p_b: yr === 'all' ? null : yr + '-12-31' }); if (r.error) throw r.error; if (!r.data || !Array.isArray(r.data.d)) throw new Error('rok_overall fehlt'); o.d = kbOvParse(r.data); }
      catch (e) { o.err = e?.message || String(e); } o.loading = false; kbOvRe(); })();
    return o; }
  function kbOvParse(j) {
    const K = ['day', 'srv', 'role', 'pil', 'n', 'kp', 'ekp', 'ac', 'sd', 'ss', 'sw', 'ed', 'es', 'ew', 'rn', 'rkp', 'rekp', 'reps', 'sec', 'ses', 'bk', 'bt', 't1', 't2'], rows = j.d.map(a => { const o = {}; K.forEach((k, i) => { o[k] = i === 0 || i === 2 ? a[i] : +a[i] || 0; }); return o; }), M = new Map();
    Object.entries(j.m || {}).forEach(([k, v]) => { const n = k.split(' / ').map(kbHeroN).join(' / '), o = M.get(n) || M.set(n, { k: n, n: 0, kp: 0, ekp: 0, my: 0, en: 0, ss: 0 }).get(n); ['n', 'kp', 'ekp', 'my', 'en', 'ss'].forEach((f, i) => { o[f] += +v[i] || 0; }); });
    const P = (a) => ({ id: a[0], nm: a[1] || a[0], kd: kbKdNum(a[2]), n: +a[3], kp: +a[4], ekp: +a[5] });
    return { rows, nm: j.nm || '', m: [...M.values()].map(o => ({ ...o, trade: o.my > 0 ? o.en / o.my : o.en ? Infinity : null })).sort((a, b) => b.kp - a.kp), k: Object.entries(j.k || {}).map(([k, v]) => ({ kd: kbKdNum(k), n: +v[0], kp: +v[1], ekp: +v[2] })).filter(x => x.kd).sort((a, b) => b.kp - a.kp),
      h: j.h || {}, f: (j.f || []).map(P), fe: (j.fe || []).map(P), fn: +j.fn || 0, hp: (j.hp || []).map(a => ({ srv: +a[0], pv: +a[1], n: +a[2], a: a[3], b: a[4] })), y0: j.y0 || '' }; }
  function kbOvSum(L) {
    const o = { n: 0, kp: 0, ekp: 0, ac: 0, sd: 0, ss: 0, ed: 0, es: 0, rn: 0, rkp: 0, sec: 0, ses: 0, bk: 0, bt: 0, a: '', b: '' }, D = new Map();
    L.forEach(r => { ['n', 'kp', 'ekp', 'ac', 'sd', 'ss', 'ed', 'es', 'rn', 'rkp', 'sec', 'ses'].forEach(k => { o[k] += r[k]; }); if (r.bk > o.bk) { o.bk = r.bk; o.bt = r.bt * 1000; } if (!o.a || r.day < o.a) o.a = r.day; if (!o.b || r.day > o.b) o.b = r.day; D.set(r.day, (D.get(r.day) || 0) + r.kp); });
    o.D = D; o.days = D.size; o.best = [...D.entries()].sort((a, b) => b[1] - a[1])[0] || null; o.trade = o.sd + o.ss > 0 ? (o.ed + o.es) / (o.sd + o.ss) : o.ed + o.es ? Infinity : null; o.kpt = o.ekp > 0 ? o.kp / o.ekp : o.kp ? Infinity : null; return o; }
  const kbOvD = (s, y) => s ? s.slice(8, 10) + '.' + s.slice(5, 7) + '.' + (y === false ? '' : s.slice(2, 4)) : '–';
  function kbOvMapOf(acc, c) { const m = kbKvkMap(c); if (m) return m; for (const [k, v] of kbKvkMaps || []) if (kbCNorm(k) === c && v) return v; const a = (kbSt().accKvk || {})[acc]; return a && a.map && kbCNorm(a.kvk) === c ? a.map : ''; }   // Karte auch über alte Einträge mit Karten-Nummer (C16144 = C13340)
  function kbOvKvks(acc, d) {   // ein KvK = eine Karten-Nummer; liegt mehr als 45 Tage Pause dazwischen, ist es ein neues KvK. Alte KvKs, von denen nur noch Heatmap-Punkte da sind, stehen mit dabei
    const G = new Map(), out = []; d.rows.filter(r => r.srv >= 10000 && r.role !== 'dungeon' && !r.pil).forEach(r => (G.get(r.srv) || G.set(r.srv, []).get(r.srv)).push(r));
    G.forEach((L, srv) => { L.sort((a, b) => a.day < b.day ? -1 : 1); let cur = []; const S = [cur]; L.forEach(r => { const l = cur[cur.length - 1]; if (l && Date.parse(r.day) - Date.parse(l.day) > 45 * 864e5) { cur = []; S.push(cur); } cur.push(r); }); S.forEach(x => out.push({ srv, w: kbOvSum(x) })); });
    d.hp.filter(h => h.srv >= 10000 && h.pv && !G.has(h.srv)).forEach(h => out.push({ srv: h.srv, w: null, a: h.a, b: h.b }));
    const H = kbHistShow(), KV = kbAccKvks(acc); out.forEach(o => { o.c = kbCOf(o.srv); const k = KV.find(x => x.srv === o.srv), h = H.find(x => !x.dup && String(x.governor_id) === acc && x.code === o.c), n = k?.n || h?.name || ''; o.n = n && !/^C\d+$/i.test(n) ? n : ''; o.map = kbOvMapOf(acc, o.c) || h?.data?.map || ''; o.pts = d.hp.filter(x => x.srv === o.srv).reduce((s, x) => s + x.n, 0); o.a = o.w ? o.w.a : o.a; o.b = o.w ? o.w.b : o.b; });
    return out.sort((a, b) => a.a < b.a ? 1 : -1); }
  // PvE über alle Zeiten (die normalen Seiten laden nur den gewählten Zeitraum)
  function kbPveAllLoad(acc) {
    const c = kbPveAll.get(acc); if (c && (c.loading || Date.now() - c.t < 10 * 6e4)) return c; const o = { loading: true, t: Date.now(), rows: c?.rows || null }; kbPveAll.set(acc, o);
    (async () => { try { const db = RokAuth.db(); let P = []; try { P = await kbPages(() => db.from('rok_packs').select('player_id,day,pve,part,n,data').eq('player_id', acc).eq('pve', true).order('day').order('part'), 20000); } catch {}
        const last = P.length ? P[P.length - 1].day : '', L = P.flatMap(kbUnpack), raw = await kbPages(() => { let q = db.from('rok_battles').select(kbSel()).eq('player_id', acc).eq('is_pvp', false); if (last) q = q.gte('battle_start', new Date(Date.parse(last + 'T00:00:00Z')).toISOString()); return q.order('battle_start', { ascending: false }).order('mail_id').order('opponent_id'); }, 200000);
        o.rows = kbPveEcht(kbUniq(raw.concat(L), kbKey)).sort(kbByNew); kbHeroNorm(o.rows); } catch (e) { console.warn('PvE gesamt', e?.message || e); o.rows = o.rows || []; } o.loading = false; kbOvRe(); })();
    return o; }
  function kbPveEvAll(acc) { const p = kbPveAll.get(acc); if (!p?.rows || !kxLoot) return null; const k = [acc, p.rows.length, p.t, kbBarbV, kbRwV, (kxRally || []).length, kxLoot.length].join('|'); if (kbPveEvM.k === k) return kbPveEvM.ev; const ev = pvEvOf(kbWithReward(kbWithBarb(p.rows, [acc]), [acc]), acc); kbPveEvM = { k, ev }; return ev; }
  function kbOvPve(st, acc, a, b) {
    const ev = kbPveEvAll(acc); if (!ev) return null; const inR = (t) => t >= a && t < b, E = ev.filter(e => inR(e.t)), L = pvLoot(acc).filter(r => inR(Date.parse(r.got_at))), s = pvSum(ev, L, a, b), ap = pvApStats(st, acc, E), RS = (rsRows || []).filter(r => String(r.pid) === acc && inR(Date.parse(r.t)));
    let sp = 0, mt = 0; L.forEach(r => { if (kxGroupOf(+r.item_type, +r.item_id) === 'speed') { const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x) sp += x.min * (+r.amount || 0); } const m = pvMatInfo(+r.item_type, +r.item_id); if (m) mt += (+r.amount || 0) * Math.pow(4, m.g) / 256; });
    return { ...s, sp, mt, ap: ap.used, sv: ap.saved, res: RS.filter(r => +r.type !== 5).reduce((x, r) => x + (+r.val || 0), 0), rgem: RS.filter(r => +r.type === 5).reduce((x, r) => x + (+r.val || 0), 0), on: (kbPlay.rows || []).filter(r => String(r.player_id) === acc && inR(Date.parse(r.start_at))).reduce((x, r) => x + (+r.minutes || 0), 0) }; }
  function kbOvYears(d) { const now = new Date().getFullYear(); let y = d?.y0 ? +d.y0.slice(0, 4) : now; const acc = kbAccNow(); (rsRows || []).forEach(r => { if (String(r.pid) === acc && r.t) { const x = +String(r.t).slice(0, 4); if (x > 2015 && x < y) y = x; } }); const L = []; for (let i = now; i >= y; i--) L.push(i); return L; }
  const kbOvRange = (yr) => yr === 'all' ? [0, 9e15] : [new Date(+yr, 0, 1).getTime(), new Date(+yr + 1, 0, 1).getTime()];
  function kbOvNeed(st, acc) { if (!rsRows && !rsLoading) loadRes().then(kbOvRe); kbPlayLoad([acc]); return kbPveAllLoad(acc); }
  const kbOvSec = (s) => s >= 36e5 ? fmt(s / 36e5) + ' h' : fmt(s / 6e4) + ' min';
  function kbOvMiss(o) { return /rok_overall|schema cache|could not find|does not exist/i.test(o.err || '') ? '<div class="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-sm text-amber-100">⚠️ <span>Dafür fehlt noch das neue SQL aus dem Chat (Teil 1).</span></div>' : o.err ? `<div class="text-sm text-red-300">${esc(o.err)}</div>` : '<div class="text-sm text-slate-400 py-8 text-center animate-pulse">Lädt …</div>'; }
  function kbOvPveTiles(P) { if (!P) return '<div class="text-xs text-slate-500 py-3">Lädt …</div>';
    const T = [['🪓', 'Barbaren', P.barb, fmt, '#34d399'], ['🏯', 'Forts', P.fort, fmt, '#facc15'], ['🐗', 'Baulurs', P.baulur, fmt, '#f97316'], ['👹', 'Kahar', P.kahar, fmt, '#c084fc'], ['💠', 'Edelsteine (Beute)', P.gem, fmt, '#f472b6'], ['💎', 'Kristalle', P.cry, short, '#38bdf8'], ['⏩', 'Beschleuniger', P.sp, pvZeit, '#a78bfa'], ['🧱', 'Materialien (legendär)', P.mt, (v) => dec(v, 1), '#f5c542'], ['⚡', 'AP ausgegeben', P.ap, short, '#facc15', P.sv ? `${short(P.sv)} <span>durch Ketten gespart</span>` : ''], ['🌾', 'Ressourcen gesammelt', P.res, short, '#4ade80'], ['💠', 'Edelsteine gesammelt', P.rgem, fmt, '#f472b6'], ['🖥️', 'Online-Zeit (PC)', P.on * 6e4, kbOvSec, '#93c5fd']].filter(x => x[2] > 0);
    return T.length ? `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">${T.map(([i, l, v, f, c, s]) => kbPveTile(i, l, f(v), s || '', c)).join('')}</div>` : '<div class="text-xs text-slate-500 py-2">In diesem Zeitraum nichts gespeichert.</div>'; }
  function kbOvChart(own) {   // KP pro Tag (kurze Zeit) oder pro Monat
    const D = new Map(); own.forEach(r => D.set(r.day, (D.get(r.day) || 0) + r.kp)); const K = [...D.keys()].sort(); if (!K.length) return ''; const span = (Date.parse(K[K.length - 1]) - Date.parse(K[0])) / 864e5, lab = [], v = [];
    if (span <= 62) for (let t = Date.parse(K[0]); t <= Date.parse(K[K.length - 1]); t += 864e5) { const k = new Date(t).toISOString().slice(0, 10); lab.push(kbOvD(k, false)); v.push(D.get(k) || 0); }
    else { const M = new Map(); D.forEach((x, k) => M.set(k.slice(0, 7), (M.get(k.slice(0, 7)) || 0) + x)); let [y, m] = K[0].split('-').map(Number); const e = K[K.length - 1].slice(0, 7); for (;;) { const k = y + '-' + String(m).padStart(2, '0'); lab.push(String(m).padStart(2, '0') + '/' + String(y).slice(2)); v.push(M.get(k) || 0); if (k >= e) break; if (++m > 12) { m = 1; y++; } } }
    return `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">📈 <span>${span <= 62 ? 'Kill Points pro Tag' : 'Kill Points pro Monat'}</span></h4><div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3">${pvChart({ labels: lab, sets: [{ n: 'KP', col: '#f5c542', v }], h: 150, fmtV: short })}</div>`; }
  function kbOvHours(h) { const off = Math.round(-new Date().getTimezoneOffset() / 60), H = new Array(24).fill(0); Object.entries(h).forEach(([k, v]) => { H[(+k + off + 24) % 24] += +v; }); return H; }
  function kbOvLists(d) {
    const hx = kbOvHours(d.h), mx = Math.max(1, ...hx), row = (l, r, s) => `<div class="flex items-center gap-2 py-1 border-t border-ink-800/60 text-xs">${l}<span class="text-slate-500 tabular-nums ml-auto shrink-0">${s}</span><b class="tabular-nums text-gold-200 w-16 text-right shrink-0">${r}</b></div>`;
    return `<div class="grid md:grid-cols-3 gap-4 mt-5"><div><div class="text-sm font-semibold text-slate-200 mb-1">⭐ <span>Stärkste Märsche</span></div>${d.m.filter(x => x.k !== '–').slice(0, 8).map(o => row(`<span class="flex gap-0.5 shrink-0">${hmHeroes(o.k)}</span><span class="truncate" translate="no">${esc(o.k)}</span>`, short(o.kp), `<span style="color:${kbTrCol(o.trade)}">${kbPctTxt(o.trade)}</span>`)).join('') || '–'}</div>
      <div><div class="text-sm font-semibold text-slate-200 mb-1">🎯 <span>Gegner mit den meisten KP für dich</span></div>${d.f.slice(0, 8).map(o => row(`<span class="truncate" translate="no">${esc(o.nm)}</span>${o.kd ? `<span class="text-[10px] text-slate-500 shrink-0">#${o.kd}</span>` : ''}`, short(o.kp), fmt(o.n) + '×')).join('') || '–'}</div>
      <div><div class="text-sm font-semibold text-slate-200 mb-1">👑 <span>Königreiche</span></div>${d.k.slice(0, 8).map(o => row(`<span translate="no">#${o.kd}</span>`, short(o.kp), fmt(o.n) + '×')).join('') || '–'}</div></div>
      ${Math.max(...hx) > 0 ? `<div class="mt-4"><div class="text-sm font-semibold text-slate-200 mb-1">🕐 <span>Wann du deine KP machst</span></div><div class="flex gap-px">${hx.map((v, i) => `<span class="flex-1 h-8 rounded-sm" title="${i}–${i + 1}: ${short(v)}" style="background:${v ? `rgba(245,197,66,${(.12 + v / mx * .88).toFixed(2)})` : '#151b26'}"></span>`).join('')}</div><div class="flex justify-between text-[9px] text-slate-600 mt-0.5"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>` : ''}`; }
  // 🔥 Heatmap-Archiv: jeder je gesicherte Punkt, pro KvK
  function kbOvHeatHtml(st, acc, d, yr) {
    const G = new Map(); d.hp.filter(h => h.srv >= 10000).forEach(h => { const o = G.get(h.srv) || G.set(h.srv, { srv: h.srv, n: 0, f: 0, b: h.b, a: h.a }).get(h.srv); o.n += h.n; if (h.pv) o.f += h.n; if (h.b > o.b) o.b = h.b; if (h.a < o.a) o.a = h.a; }); const L = [...G.values()].sort((a, b) => a.b < b.b ? 1 : -1), all = d.hp.reduce((s, h) => s + h.n, 0); if (!L.length) return '';
    const cur = L.find(x => x.srv === +st.ovHeat) || L[0], c = kbOvKvks(acc, d).find(x => x.srv === cur.srv), mk = (st.ovMap || {})[cur.srv] ?? c?.map ?? '', m = HM_MAPS.find(x => x.k === mk), key = [acc, cur.srv, yr].join('|'), src = st.ovSrc || (cur.f ? 'f' : 'b'); let H = kbOvH.get(key);
    if (!H) { H = { rows: null, err: '' }; kbOvH.set(key, H); (async () => { try { const r = await RokAuth.db().rpc('rok_heat_kvk', { p_player: +acc, p_srv: cur.srv, p_a: yr === 'all' ? null : yr + '-01-01', p_b: yr === 'all' ? null : yr + '-12-31' }); if (r.error) throw r.error; H.rows = r.data || []; } catch (e) { H.err = e?.message || String(e); } kbOvRe(); })(); }
    return `<h4 class="font-semibold text-slate-100 mt-6 mb-1 text-base">🔥 <span>Heatmap-Archiv</span> <span class="text-[11px] text-slate-500 font-normal">– <span>jeder gesicherte Punkt bleibt für immer</span> · ${fmt(all)} <span>Punkte</span></span></h4>
      <div class="tabs mb-2">${L.map(x => `<button type="button" data-ovheat="${x.srv}" aria-pressed="${x.srv === cur.srv}" class="seg-btn px-3 py-1.5 text-xs font-semibold"><span translate="no">${esc(kbCOf(x.srv))}</span> <span class="text-slate-500 tabular-nums">${kbOvD(x.a)} · ${short(x.n)}</span></button>`).join('')}</div>
      <div class="flex flex-wrap items-center gap-2 mb-2 text-xs"><div class="tabs">${[['f', '⚔️', 'Kämpfe'], ['b', '🪓', 'PvE'], ['a', '📍', 'Alles']].map(([k, i, l]) => `<button type="button" data-ovsrc="${k}" aria-pressed="${src === k}" class="seg-btn px-3 py-1 text-xs font-semibold">${i} <span>${l}</span></button>`).join('')}</div>
        <label class="flex items-center gap-1.5 text-slate-400"><span>Karte</span><select data-ovmap="${cur.srv}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-slate-100"><option value="">– unbekannt –</option>${HM_MAPS.map(x => `<option value="${x.k}" ${x.k === mk ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>
      ${H.err ? `<div class="text-xs text-red-300">${esc(H.err)}</div>` : `<div class="relative w-full max-w-2xl aspect-square rounded-xl overflow-hidden border border-ink-700 bg-ink-950" ${m ? '' : 'style="background-image:linear-gradient(#1b2436 1px,transparent 1px),linear-gradient(90deg,#1b2436 1px,transparent 1px);background-size:10% 10%"'}>${m ? `<img src="${esc(m.img)}" onerror="this.onerror=null;this.src='${esc(m.full)}'" class="absolute inset-0 w-full h-full object-cover opacity-80" alt="">` : ''}<canvas width="900" height="900" data-ovcanvas="${esc(key)}" data-ovm="${esc(mk)}" data-ovs="${src}" class="absolute inset-0 w-full h-full"></canvas>${H.rows ? '' : '<div class="absolute inset-0 grid place-items-center text-sm text-slate-400">Lädt …</div>'}</div>`}`; }
  function kbOvDraw(el) { el.querySelectorAll('canvas[data-ovcanvas]').forEach(c => { const H = kbOvH.get(c.dataset.ovcanvas); if (!H?.rows) return; const g = c.getContext('2d'), W = c.width, st = kbSt(), h = { ...hmCfg(st), map: c.dataset.ovm || HM_MAPS[0].k }, m = hmMap(h), P = H.rows.filter(r => c.dataset.ovs === 'a' || (c.dataset.ovs === 'f') === !!r[2]); if (!P.length) return;
      const S = P.map(r => r[3]).sort((a, b) => a - b), mx = Math.max(1, S[Math.floor(S.length * .98)]), rad = 11, sp = document.createElement('canvas'); sp.width = sp.height = rad * 2; const s = sp.getContext('2d'), q = s.createRadialGradient(rad, rad, 0, rad, rad, rad); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = q; s.fillRect(0, 0, rad * 2, rad * 2);
      P.forEach(([gx, gy, , n]) => { const [u, v] = hmXY(gx * 18 + 9, gy * 18 + 9, h, m); g.globalAlpha = Math.min(1, .22 + .78 * Math.sqrt(n / mx)); g.drawImage(sp, u * W - rad, v * W - rad); }); g.globalAlpha = 1;
      const D = g.getImageData(0, 0, W, W), A = D.data, C = [[56, 189, 248], [52, 211, 153], [250, 204, 21], [249, 115, 22], [239, 68, 68]]; for (let i = 0; i < A.length; i += 4) { const a = A[i + 3]; if (!a) continue; const t = a / 255 * 4, k = Math.min(3, Math.floor(t)), f = t - k; for (let j = 0; j < 3; j++) A[i + j] = C[k][j] + (C[k + 1][j] - C[k][j]) * f; A[i + 3] = Math.min(235, 70 + a); } g.putImageData(D, 0, 0); }); }
  function kbOvYearTabs(st, acc, d, noAll) { const Y = kbOvYears(d), cur = String(noAll ? st.ovYr2 || kbYearDef() : st.ovYr || 'all'); return `<div class="tabs">${(noAll ? [] : [['all', '♾️ <span>Alles</span>']]).concat(Y.map(y => [String(y), String(y)])).map(([k, l]) => `<button type="button" data-ovyr="${k}" data-ovn="${noAll ? 1 : 0}" aria-pressed="${cur === k}" class="seg-btn px-3.5 py-1.5 text-sm font-semibold">${l}</button>`).join('')}</div>`; }
  function kbOvAllHtml(st) {
    const acc = kbAccNow(); if (!acc) return ''; const A = kbOvLoad(acc, 'all'), yr = st.ovYr || 'all', O = yr === 'all' ? A : kbOvLoad(acc, yr), d = O.d, pve = kbOvNeed(st, acc); if (!d) return `<section class="panel rounded-2xl p-5 mt-3">${kbOvMiss(O)}</section>`;
    const own = d.rows.filter(r => !r.pil), W = kbOvSum(own), PI = kbOvSum(d.rows.filter(r => r.pil)), [a, b] = kbOvRange(yr), P = pve.rows ? kbOvPve(st, acc, a, b) : null, KV = kbOvKvks(acc, d), ark = kbOvSum(own.filter(r => r.role === 'dungeon')), home = kbOvSum(own.filter(r => r.srv < 10000 && r.role !== 'dungeon')), hc = kbHealCost(d.m.map(x => ({ self_severe: x.ss, self_hero1: x.k.split(' / ')[0] })), 'auto');
    const T = [['🏆', 'Kill Points', short(W.kp), W.a ? `${kbOvD(W.a)} – ${kbOvD(W.b)}` : '', '#fde68a'], ['⚖️', 'Trade', kbPctTxt(W.trade), '🔁 ' + hmKptTxt(W.kpt), kbTrCol(W.trade)], ['☠️', 'Kills', short(W.ed + W.es), `${short(W.ed)} <span>tot</span> · ${short(W.es)} <span>schwer verwundet</span>`, '#6ee7b7'], ['💀', 'Eigene Tote', short(W.sd), `${short(W.ss)} <span>schwer verwundet</span>`, '#fca5a5'], ['🎖️', 'Verdienst', short(W.ac), '', '#7dd3fc'], ['⚔️', 'Kämpfe', fmt(W.n), W.rn ? `${fmt(W.rn)} <span>Rally/Garnison</span>` : '', ''],
      ['⏱️', 'Kampfzeit', kbOvSec(W.sec * 1000), `${fmt(W.days)} <span>Kampftage</span>`, '#fcd34d'], ['📅', 'Bester Tag', W.best ? short(W.best[1]) : '–', W.best ? kbOvD(W.best[0]) : '', ''], ['💥', 'Bester Kampf', short(W.bk), W.bt ? kbOvD(new Date(W.bt).toISOString()) : '', ''], ['🎯', 'Verschiedene Gegner', fmt(d.fn), '', ''], ['🩹', 'Heilkosten (geschätzt)', short(hc.tot), `🌽 ${short(hc.f)} · 🪵 ${short(hc.w)} · 🪨 ${short(hc.s)} · 🪙 ${short(hc.g)}`, '#fda4af'], ['🏁', 'KvKs', fmt(KV.length), KV.some(k => !k.w) ? `${fmt(KV.filter(k => !k.w).length)} <span>nur mit Heatmap</span>` : '', '']];
    const td = 'py-1.5 px-2 text-right tabular-nums whitespace-nowrap', line = (l, sub, w, pts) => `<tr class="border-t border-ink-800/60"><td class="py-1.5 pr-2"><b class="text-gold-200">${l}</b>${sub ? `<div class="text-[10px] text-slate-500 whitespace-nowrap">${sub}</div>` : ''}</td>${w ? `<td class="${td} text-gold-200 font-semibold">${short(w.kp)}</td><td class="${td}" style="color:${kbTrCol(w.trade)}">${kbPctTxt(w.trade)}</td><td class="${td} text-red-300">${short(w.sd)}</td><td class="${td} text-sky-200">${short(w.ac)}</td><td class="${td}">${fmt(w.n)}</td><td class="${td} text-slate-400">${kbOvSec(w.sec * 1000)}</td>` : `<td colspan="6" class="py-1.5 px-2 text-center text-[11px] text-slate-500">Keine Kampfberichte mehr da – nur die Heatmap-Punkte</td>`}<td class="${td} text-orange-300">${pts ? short(pts) : '–'}</td></tr>`;
    return `<section class="panel rounded-2xl p-5 mt-3"><div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">📊 <span>Gesamt-Statistik</span></h2><b class="text-sm text-slate-300" translate="no">${esc(d.nm || kbIdName(acc) || acc)}</b><span class="ml-auto">${kbOvYearTabs(st, acc, A.d)}</span></div>
      <p class="text-xs text-slate-400 mb-3">Alles zusammengerechnet, was je hochgeladen wurde. Kommt später noch ein alter Bericht dazu, zählt er automatisch mit.</p>
      ${W.n ? `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">${T.map(([i, l, v, s, c]) => kbPveTile(i, l, v, s, c)).join('')}</div>` : '<div class="text-sm text-slate-500 py-3">In diesem Zeitraum gibt es keine Kampfberichte.</div>'}
      ${PI.n ? `<div class="mt-2 rounded-xl border border-purple-500/40 bg-purple-500/5 px-3 py-2 text-xs text-purple-100">🕹️ <span>Zusätzlich haben andere auf diesem Account gespielt</span>: 🏆 <b>${short(PI.kp)}</b> · ⚖️ <b>${kbPctTxt(PI.trade)}</b> · 🎖️ <b>${short(PI.ac)}</b> · ⚔️ ${fmt(PI.n)}</div>` : ''}
      ${KV.length || ark.n || home.n ? `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">🏁 <span>Jedes KvK</span></h4><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-[11px] text-slate-400"><th class="text-left font-medium py-1"></th>${['KP', 'Trade', 'Tote', 'Verdienst', 'Kämpfe', 'Zeit', 'Punkte'].map(x => `<th class="text-right font-medium px-2">${x}</th>`).join('')}</tr></thead><tbody>${KV.map(k => line(`<span translate="no">${esc(k.n || k.c)}</span>`, `${k.n ? `<span translate="no">${esc(k.c)}</span> · ` : ''}${kbOvD(k.a)} – ${kbOvD(k.b)}`, k.w, k.pts)).join('')}${ark.n ? line('🏛️ Ark of Osiris', `${kbOvD(ark.a)} – ${kbOvD(ark.b)}`, ark, 0) : ''}${home.n ? line('🏠 <span>Heimat</span>', `${kbOvD(home.a)} – ${kbOvD(home.b)}`, home, 0) : ''}</tbody></table></div>` : ''}
      ${kbOvChart(own)}${W.n ? kbOvLists(d) : ''}
      <h4 class="font-semibold text-slate-100 mt-6 mb-2 text-base">🌾 <span>PvE und Sammeln</span></h4>${kbOvPveTiles(P)}
      ${kbOvHeatHtml(st, acc, d, yr)}</section>`; }
  // 🎆 Jahresrückblick
  function kbYearDef() { const d = new Date(); return String(d.getMonth() < 2 ? d.getFullYear() - 1 : d.getFullYear()); }   // Januar und Februar: das alte Jahr
  const KB_MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  function kbYearData(st, acc) {
    const yr = String(st.ovYr2 || kbYearDef()), O = kbOvLoad(acc, yr), d = O.d; if (!d) return { yr, O }; const own = d.rows.filter(r => !r.pil), W = kbOvSum(own), [a, b] = kbOvRange(yr), P = kbPveAll.get(acc)?.rows ? kbOvPve(st, acc, a, b) : null, A = kbOvLoad(acc, 'all').d, V = A ? kbOvSum(A.rows.filter(r => !r.pil && r.day.slice(0, 4) === String(yr - 1))) : null, M = new Map(); W.D.forEach((v, k) => M.set(k.slice(5, 7), (M.get(k.slice(5, 7)) || 0) + v));
    return { yr, O, d, W, P, V, mon: [...M.entries()].sort((x, y) => y[1] - x[1])[0], KV: kbOvKvks(acc, d), PI: kbOvSum(d.rows.filter(r => r.pil)), pts: d.hp.reduce((s, h) => s + h.n, 0), H: kbOvHours(d.h) }; }
  function kbYearHtml(st) {
    const acc = kbAccNow(); if (!acc) return ''; const all = kbOvLoad(acc, 'all'); kbOvNeed(st, acc); const Y = kbYearData(st, acc), { yr, d, W, P, V, mon, KV, H } = Y; if (!d) return `<section class="panel rounded-2xl p-5 mt-3">${kbOvMiss(Y.O)}</section>`; if (st.yrSeen !== yr && yr === kbYearDef()) { st.yrSeen = yr; setTimeout(savePassive, 0); }
    const df = (x, y) => y > 0 && x > 0 ? `<span class="${x >= y ? 'text-emerald-300' : 'text-red-300'}">${x >= y ? '▲ +' : '▼ '}${fmt((x / y - 1) * 100)} %</span> <span>zum Vorjahr</span>` : '', big = (i, l, v, s, c) => `<div class="rounded-2xl border border-gold-500/25 bg-ink-950/60 p-4"><div class="text-xs text-slate-400">${i} <span>${l}</span></div><div class="text-3xl font-extrabold tabular-nums mt-0.5" style="color:${c || '#fde68a'}">${v}</div><div class="text-[11px] text-slate-500 min-h-[1rem]">${s || ''}</div></div>`;
    const hi = (i, l, v, s) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5 flex items-center gap-3"><span class="text-2xl">${i}</span><div class="min-w-0"><div class="text-[11px] text-slate-400"><span>${l}</span></div><div class="font-bold text-slate-100 truncate">${v}</div><div class="text-[11px] text-slate-500">${s || ''}</div></div></div>`, now = new Date(), left = +yr === now.getFullYear() ? Math.ceil((new Date(+yr + 1, 0, 1) - now) / 864e5) : 0, pk = H.indexOf(Math.max(...H)), F = d.f[0], E = d.fe[0], M = d.m.find(x => x.k !== '–'), bK = KV.filter(k => k.w).sort((x, y) => y.w.kp - x.w.kp)[0], nix = !W.n && !(P && (P.barb || P.fort || P.res));
    const HI = [mon && hi('🗓️', 'Dein stärkster Monat', `<span>${KB_MON[+mon[0] - 1]}</span>`, short(mon[1]) + ' KP'), W.best && hi('📅', 'Dein bester Tag', kbOvD(W.best[0]), short(W.best[1]) + ' KP'), W.bk > 0 && hi('💥', 'Dein bester Kampf', short(W.bk) + ' KP', kbOvD(new Date(W.bt).toISOString())), M && hi('⭐', 'Marsch des Jahres', `<span class="flex items-center gap-1.5"><span class="flex gap-0.5 shrink-0">${hmHeroes(M.k)}</span><span class="truncate" translate="no">${esc(M.k)}</span></span>`, short(M.kp) + ' KP · ' + kbPctTxt(M.trade)), F && hi('🎯', 'Lieblingsgegner', `<span translate="no">${esc(F.nm)}</span>`, short(F.kp) + ' KP <span>für dich</span> · ' + fmt(F.n) + '×'), E && E.ekp > 0 && hi('😈', 'Erzfeind', `<span translate="no">${esc(E.nm)}</span>`, short(E.ekp) + ' KP <span>an dir</span>'),
      d.k[0] && hi('👑', 'Königreich, das am meisten abbekommen hat', `<span translate="no">#${d.k[0].kd}</span>`, short(d.k[0].kp) + ' KP'), W.n && hi('🕐', 'Deine stärkste Stunde', `${pk}:00 – ${pk + 1}:00`, short(H[pk]) + ' KP'), bK && hi('🏁', 'Dein bestes KvK', `<span translate="no">${esc(bK.n || bK.c)}</span>`, `${short(bK.w.kp)} KP · ${fmt(KV.filter(k => k.w).length)} <span>KvKs im Jahr</span>`), Y.pts > 0 && hi('🔥', 'Punkte auf der Heatmap', fmt(Y.pts), ''), Y.PI.n && hi('🕹️', 'Von Piloten gespielt', short(Y.PI.kp) + ' KP', fmt(Y.PI.n) + ' <span>Kämpfe</span>'), P && P.ap > 0 && hi('⚡', 'AP ausgegeben', short(P.ap), P.sv ? short(P.sv) + ' <span>durch Ketten gespart</span>' : '')].filter(Boolean);
    return `<section class="panel rounded-2xl p-5 mt-3"><div class="flex flex-wrap items-center gap-2 mb-3"><h2 class="font-display text-lg text-gold-300">🎆 <span>Jahresrückblick</span></h2>${kbOvYearTabs(st, acc, all.d, true)}${nix ? '' : '<button type="button" data-yrpng class="ml-auto rounded-xl bg-gold-500 hover:bg-gold-400 text-ink-950 font-bold px-4 py-2 text-sm">📷 <span>Als Bild</span></button>'}</div>
      <div class="rounded-2xl border border-gold-500/50 p-5 sm:p-6 text-center" style="background:radial-gradient(120% 140% at 50% 0%,rgba(245,197,66,.20),rgba(7,9,15,0) 60%)"><div class="font-display text-5xl sm:text-6xl text-gold-300 tabular-nums">${yr}</div><div class="text-lg font-bold text-white mt-1" translate="no">${esc(d.nm || kbIdName(acc) || acc)}</div><div class="text-xs text-slate-400 mt-1">${left ? `<span>Stand heute – das Jahr läuft noch</span> ${fmt(left)} <span>Tage</span>` : '<span>Dein ganzes Jahr in Rise of Kingdoms</span>'}${W.a ? ` · <span>Kampfberichte ab</span> ${kbOvD(W.a)}` : ''}</div></div>
      ${nix ? '<div class="text-sm text-slate-500 py-6 text-center">Für dieses Jahr sind keine Kampfberichte gespeichert.</div>' : `${W.n ? `<div class="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-3">${big('🏆', 'Kill Points', short(W.kp), df(W.kp, V?.kp))}${big('⚖️', 'Trade', kbPctTxt(W.trade), '🔁 ' + hmKptTxt(W.kpt), kbTrCol(W.trade))}${big('☠️', 'Kills', short(W.ed + W.es), df(W.ed + W.es, V && V.ed + V.es), '#6ee7b7')}${big('⏱️', 'Kampfzeit', kbOvSec(W.sec * 1000), `${fmt(W.days)} <span>Kampftage</span>`, '#fcd34d')}${big('⚔️', 'Kämpfe', fmt(W.n), df(W.n, V?.n), '#e2e8f0')}${big('🎖️', 'Verdienst', short(W.ac), df(W.ac, V?.ac), '#7dd3fc')}${big('💀', 'Eigene Tote', short(W.sd), `${short(W.ss)} <span>schwer verwundet</span>`, '#fca5a5')}${big('🎯', 'Verschiedene Gegner', fmt(d.fn), '', '#e2e8f0')}</div>` : ''}
      ${HI.length ? `<h4 class="font-semibold text-slate-100 mt-5 mb-2 text-base">✨ <span>Deine Höhepunkte</span></h4><div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${HI.join('')}</div>` : ''}
      <h4 class="font-semibold text-slate-100 mt-5 mb-2 text-base">🌾 <span>PvE und Sammeln</span></h4>${kbOvPveTiles(P)}${W.n ? kbOvChart(d.rows.filter(r => !r.pil)) : ''}`}</section>`; }
  function kbYearPng(st) { const acc = kbAccNow(), Y = kbYearData(st, acc), { yr, d, W, P } = Y; if (!d) return; const M = d.m.find(x => x.k !== '–'), pl = (x) => String(x).replace(/<span>(.*?)<\/span>/g, (_, t) => kbTr(t)).replace(/<[^>]+>/g, '');
    const T = [['🏆', 'Kill Points', W.kp && short(W.kp)], ['⚖️', 'Trade', W.n && kbPctTxt(W.trade)], ['☠️', 'Kills', W.n && short(W.ed + W.es)], ['🎖️', 'Verdienst', W.ac && short(W.ac)], ['⚔️', 'Kämpfe', W.n && fmt(W.n)], ['⏱️', 'Kampfzeit', W.sec && pl(kbOvSec(W.sec * 1000))], ['📅', 'Bester Tag', W.best && short(W.best[1])], ['🪓', 'Barbaren', P?.barb && fmt(P.barb)], ['🏯', 'Forts', P?.fort && fmt(P.fort)], ['💠', 'Edelsteine (Beute)', P?.gem && fmt(P.gem)], ['🌾', 'Gesammelt', P?.res && short(P.res)], ['🔥', 'Punkte auf der Heatmap', Y.pts && fmt(Y.pts)]].filter(x => x[2]).slice(0, 10);
    return kbCardPng({ top: kbTr('Jahresrückblick'), title: yr, name: d.nm || kbIdName(acc) || acc, sub: 'Rise of Kingdoms', tiles: T.map(([i, l, v]) => [i, kbTr(l), v, '']), foot: M ? '⭐ ' + M.k : '', file: 'Jahresrueckblick_' + yr }); }
  function kbYearHint(st) { const d = new Date(), ok = (d.getMonth() === 11 && d.getDate() >= 20) || d.getMonth() === 0; return ok && st.page !== 'hist' && st.yrSeen !== kbYearDef() && kbAccNow() ? `<button type="button" data-kbyear title="Dein Jahresrückblick ist da" class="rounded-xl border border-gold-500/60 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 px-3 py-1.5 text-sm font-semibold">🎆 <span>Jahresrückblick</span> <span class="kbnurpc">→</span></button>` : ''; }
  function kbHistHtml(st) { const t = ['all', 'year'].includes(st.histTab) ? st.histTab : 'kvk'; kbHistLoad();
    return `<div class="tabs mt-4 justify-center">${[['kvk', '🏁', 'KvKs'], ['all', '📊', 'Gesamt'], ['year', '🎆', 'Jahresrückblick']].map(([k, i, l]) => `<button type="button" data-histtab="${k}" aria-pressed="${t === k}" class="seg-btn px-4 py-2 text-sm font-semibold">${i} <span>${l}</span></button>`).join('')}</div>${t === 'all' ? kbOvAllHtml(st) : t === 'year' ? kbYearHtml(st) : kbHistKvkHtml(st)}`; }
  function kbOvBind(el, st) { const re = () => { savePassive(); renderKampf(); };
    el.querySelectorAll('[data-histtab]').forEach(b => b.onclick = () => { st.histTab = b.dataset.histtab; re(); });
    el.querySelectorAll('[data-ovyr]').forEach(b => b.onclick = () => { if (b.dataset.ovn === '1') st.ovYr2 = b.dataset.ovyr; else { st.ovYr = b.dataset.ovyr; st.ovHeat = 0; } re(); });
    el.querySelectorAll('[data-ovheat]').forEach(b => b.onclick = () => { st.ovHeat = +b.dataset.ovheat; re(); }); el.querySelectorAll('[data-ovsrc]').forEach(b => b.onclick = () => { st.ovSrc = b.dataset.ovsrc; re(); });
    el.querySelectorAll('[data-ovmap]').forEach(s => s.onchange = () => { (st.ovMap = st.ovMap || {})[s.dataset.ovmap] = s.value; re(); }); el.querySelectorAll('[data-yrpng]').forEach(b => b.onclick = () => kbYearPng(st)); kbOvDraw(el); }
  // ===== 👑 Admin: Statistiken aller Spieler ansehen =====
  var kbIsAdm = false, kbAdmIds = new Set(), kbAdmList = null;
  try { Promise.resolve(window.RokAuth?.isAdmin?.()).then(v => { kbIsAdm = !!v; if (kbIsAdm && R.view === 'battles') renderKampf(); }).catch(() => {}); } catch {}
  function kbAdmLoad() { if (kbAdmList) return; kbAdmList = [];
    (async () => { try { const db = RokAuth.db?.(); const r = await db.from('leaderboard').select('username,governor_id').not('governor_id', 'is', null).limit(2000); kbAdmList = (r.data || []).map(x => ({ n: x.username || '', id: String(x.governor_id || '').replace(/\D/g, '') })).filter(x => x.id); } catch { kbAdmList = []; } if (R.view === 'battles') renderKampf(); })(); }
  function kbAdmHtml(st) { if (!kbIsAdm) return ''; if (st.admOpen) kbAdmLoad();
    return `<span class="relative inline-block"><button type="button" data-kbadm class="inline-flex items-center gap-1.5 rounded-xl border ${st.admOpen ? 'border-fuchsia-400 text-fuchsia-100' : 'border-fuchsia-500/50 text-fuchsia-200'} bg-fuchsia-500/10 px-3 py-1.5 text-sm font-semibold">👑 <span>Admin</span> ▾</button>
      ${st.admOpen ? `<div class="absolute z-40 left-1/2 -translate-x-1/2 mt-2 w-[min(92vw,560px)] rounded-2xl border border-fuchsia-500/50 bg-ink-900 shadow-2xl p-3"><div class="text-[11px] text-slate-400 mb-1.5">Statistiken jedes Spielers ansehen (Name oder ID) – nur für dich als Admin sichtbar.</div>
        <input data-kbadmq placeholder="🔍 Name oder ID … (ID + Enter)" class="w-full mb-2 bg-ink-950 border border-ink-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-fuchsia-400">
        <div class="max-h-72 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">${(kbAdmList || []).map(x => `<button type="button" data-kbadmpick="${esc(x.id)}" class="text-left rounded-lg border border-ink-700 bg-ink-950/60 hover:border-fuchsia-400 px-2 py-1 text-xs" translate="no"><div class="font-semibold truncate">${esc(x.n || x.id)}</div><div class="text-[10px] text-slate-500 tabular-nums">${esc(x.id)}</div></button>`).join('') || '<div class="text-xs text-slate-500">Lädt …</div>'}</div></div>` : ''}</span>`; }
  // ===== 📲 App-Download mit Erklär-Fenster =====
  function kbAppModal() { document.getElementById('kbAppDlg')?.remove();
    const APP = /-git-/.test(location.hostname) ? 'test' : 'main', d = document.createElement('div'); d.id = 'kbAppDlg';
    d.className = 'fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm grid place-items-center p-4';
    const en = (() => { try { return window.I18N?.lang?.() === 'en'; } catch { return false; } })(), T = en ? {
        sub: 'Windows · free · does not change anything in the game', l: [['⚔️', 'Upload battle reports automatically', 'the app reads your reports from the game folder and sends them to the website. No typing, no screenshots.'], ['📊', 'Live overlay on top of the game', 'see KP, trade, losses and battles of your session right in the game.'], ['🕹️', 'Pilot mode', 'if you play someone else’s account, link it as “Pilot”. The battles count for that account, and the Pilot tab shows what you played.'], ['🔔', 'Notifications', 'buffs, pass captures and milestones also in Discord if you want.'], ['🔒', 'Safe', 'the app is bound to your website account and only uploads battles of your own or approved IDs.']],
        dl: 'Download now', set: 'Set up & connect', warn: 'Windows warns on first start (“Unknown publisher”)? → “More info” → “Run anyway”.' } : {
        sub: 'Windows · kostenlos · verändert nichts am Spiel', l: [['⚔️', 'Kampfberichte automatisch hochladen', 'die App liest deine Berichte aus dem Spielordner und schickt sie an die Website. Kein Abtippen, kein Screenshot.'], ['📊', 'Live-Overlay über dem Spiel', 'KP, Trade, Verluste und Kämpfe der Sitzung direkt im Spiel sehen.'], ['🕹️', 'Pilot-Modus', 'steuerst du einen fremden Account, bindest du ihn als „Pilot“. Die Kämpfe zählen beim Account, und im Reiter „Pilot“ siehst du, was du gesteuert hast.'], ['🔔', 'Meldungen', 'Buffs, Pass-Eroberungen und Meilensteine auf Wunsch auch in Discord.'], ['🔒', 'Sicher', 'die App ist an deinen Website-Account gebunden und lädt nur Kämpfe deiner eigenen oder freigegebenen IDs hoch.']],
        dl: 'Jetzt herunterladen', set: 'Einrichten & verbinden', warn: 'Windows warnt beim ersten Start („Unbekannter Herausgeber“)? → „Weitere Informationen“ → „Trotzdem ausführen“.' };
    d.innerHTML = `<div class="panel rounded-2xl max-w-lg w-full p-5 border border-gold-500/50 max-h-[90vh] overflow-y-auto" translate="no"><div class="flex items-start gap-3 mb-3"><span class="text-4xl">📲</span><div><h2 class="font-display text-xl text-gold-200">Wiz fan Club App</h2><div class="text-xs text-slate-400">${T.sub}</div></div><button type="button" data-kbappx class="ml-auto text-slate-400 hover:text-white text-xl leading-none">✕</button></div>
      <ul class="space-y-2 text-sm text-slate-200 mb-4">${T.l.map(([i, b, t]) => `<li>${i} <b>${b}</b> – ${t}</li>`).join('')}</ul>
      <div class="flex flex-wrap gap-2"><a href="/api/repo?app=${APP}" class="flex-1 text-center rounded-xl bg-gold-500 hover:bg-gold-400 text-ink-950 font-bold px-4 py-2.5">⬇️ ${T.dl}</a><a href="/uploader.html" class="flex-1 text-center rounded-xl border border-gold-500/60 text-gold-200 px-4 py-2.5 font-semibold">🔗 ${esc(T.set)}</a></div>
      <div class="text-[11px] text-slate-500 mt-3">${T.warn}</div></div>`;
    d.onclick = (e) => { if (e.target === d || e.target.closest('[data-kbappx]')) d.remove(); }; document.body.appendChild(d); try { window.RokI18n?.apply?.(d); } catch {} }
  var KB_EQ = {"1":["Sacred Dominion","sacred_dominion.webp"],"2":["Hammer of the Sun and Moon","hammer_of_the_sun_and_moon.webp"],"3":["The Hydra's Blast","the_hydras_blast.webp"],"4":["Pride of the Khan","pride_of_the_khan.webp"],"5":["Helm of the Conqueror","helm_of_the_conqueror.webp"],"6":["Ancestral Mask of Night","ancestral_mask_of_night.webp"],"7":["Lance of the Hellish Wasteland","lance_of_the_hellish_wasteland.webp"],"8":["War Helm of the Hellish Wasteland","war_helm_of_the_hellish_wasteland.webp"],"9":["Heavy Armor of the Hellish Wasteland","heavy_armor_of_the_hellish_wasteland.webp"],"10":["Armband of the Hellish Wasteland","armband_of_the_hellish_wasteland.webp"],"11":["Tassets of the Hellish Wasteland","tassets_of_the_hellish_wasteland.webp"],"12":["Boots of the Hellish Wasteland","boots_of_the_hellish_wasteland.webp"],"13":["Shield of the Eternal Empire","shield_of_the_eternal_empire.webp"],"14":["Gold Helm of the Eternal Empire","gold_helm_of_the_eternal_empire.webp"],"15":["Plate of the Eternal Empire","plate_of_the_eternal_empire.webp"],"16":["Vambraces of the Eternal Empire","vambraces_of_the_eternal_empire.webp"],"17":["Greaves of the Eternal Empire","greaves_of_the_eternal_empire.webp"],"18":["Sturdy Boots of the Eternal Empire","sturdy_boots_of_the_eternal_empire.webp"],"19":["Dragon's Breath Bow","dragons_breath_bow.webp"],"20":["Dragon's Breath Helm","dragons_breath_helm.webp"],"21":["Dragon's Breath Plate","dragons_breath_plate.webp"],"22":["Dragon's Breath Vambraces","dragons_breath_vambraces.webp"],"23":["Dragon's Breath Tassets","dragons_breath_tassets.webp"],"24":["Dragon's Breath Boots","dragons_breath_boots.webp"],"25":["Shadow Legion's Retribution","shadow_legions_retribution.webp"],"26":["Hope Cloak","hope_cloak.webp"],"27":["The Milky Way","the_milky_way.webp"],"28":["Navar's Control","navars_control.webp"],"29":["Sacred Grips","sacred_grips.webp"],"30":["Ian's Choice","ians_choice.webp"],"31":["Tassets of the War God","tassets_of_the_war_god.webp"],"32":["Eternal Night","eternal_night.webp"],"33":["Ash of the Dawn","ash_of_the_dawn.webp"],"34":["Shio's Return","shios_return.webp"],"35":["Mountain Crushers","mountain_crushers.webp"],"36":["Commander's Boots","commanders_boots.webp"],"37":["Ring of Doom","ring_of_doom.webp"],"38":["Greatest Glory","greatest_glory.webp"],"39":["Pendant of Eternal Night","pendant_of_eternal_night.webp"],"40":["Horn of Fury","horn_of_fury.webp"],"41":["Concealed Dagger","concealed_dagger.webp"],"42":["Mora's Web","moras_web.webp"],"43":["Scolas' Lucky Coin","scolas_lucky_coin.webp"],"44":["Vengeance","vengeance.webp"],"51":["Revival Helm","revival_helm_purple.webp"],"52":["Revival Plate","revival_plate_purple.webp"],"53":["Revival Gauntlets","revival_gauntlets_purple.webp"],"55":["Scepter of the Forest Guardian","scepter_of_the_forest_guardian_purple.webp"],"56":["Mask of the Forest Guardian","mask_of_the_forest_guardian_purple.webp"],"57":["Robe of the Forest Guardian","robe_of_the_forest_guardian_purple.webp"],"58":["Claws of the Forest Guardian","claws_of_the_forest_guardian_purple.webp"],"59":["Sakura Fubuki","sakura_fubuki_purple.webp"],"60":["Golden Age","golden_age_purple.webp"],"61":["Heart of the Saint","heart_of_the_saint_purple.webp"],"62":["Abyssal Visage","abyssal_visage_purple.webp"],"63":["Witch's Lineage","witchs_lineage_purple.webp"],"64":["Dark Lord's Blessing","dark_lords_blessing_purple.webp"],"65":["Quinn's Soul","quinns_soul_purple.webp"],"66":["Iset's Sufferance","isets_sufferance_purple.webp"],"67":["Seth's Brutality","seths_brutality_purple.webp"],"68":["Karuak's Humility","karuaks_humility_purple.webp"],"69":["Fanatic's Tassets","fanatics_tassets_purple.webp"],"70":["Gladiator","gladiator_purple.webp"],"71":["Cloud Racers","cloud_racers_purple.webp"],"72":["Frost Treads","frost_treads_purple.webp"],"73":["Flame Treads","flame_treads_purple.webp"],"74":["The Bard's Pendant","the_bards_pendant_purple.webp"],"75":["Silent Trial","silent_trial_purple.webp"],"76":["Delane's Amulet","delanes_amulet_purple.webp"],"77":["Peter's Sickle","peters_sickle_purple.webp"],"78":["Crimson Ring","crimson_ring_purple.webp"],"79":["Harvester's Headscarf","harvesters_headscarf_blue.webp"],"80":["Harvester Robes","harvester_robes_blue.webp"],"81":["Harvester Breeches","harvester_breeches_blue.webp"],"82":["Harvester Boots","harvester_boots_blue.webp"],"97":["Call of the Loyal","call_of_the_loyal_blue.webp"],"98":["Lohar's Bone Necklace","lohars_bone_necklace_blue.webp"],"99":["Savage Totem","savage_totem_blue.webp"],"112":["Sharp Longsword","sharp_longsword_grey.webp"],"116":["Cloth Gloves","cloth_gloves_grey.webp"],"118":["Karuak's War Drums","karuaks_war_drums.webp"],"119":["Seth's Call","seths_call.webp"],"120":["Wind Scars","wind_scars_purple.webp"],"121":["Ancient Stratagems","ancient_stratagems_purple.webp"],"122":["Fierce Wolf's Helmet","fierce_wolfs_helmet.webp"],"123":["Vigilant Wolf's Leather Armor","vigilant_wolfs_leather_armor.webp"],"124":["Twilight Epiphany","twilight_epiphany.webp"],"125":["Wailing Wolf's Gauntlets","wailing_wolfs_gauntlets.webp"],"126":["Lone Wolf's Leather Tassets","lone_wolfs_leather_tassets.webp"],"128":["Knight's Battleworn Gauntlets","knights_battleworn_gauntlets_purple.webp"],"127":["Roaring Wolf's Claws","roaring_wolfs_claws.webp"],"129":["Knight's Triumphant Tassets","knights_triumphant_tassets_purple.webp"],"130":["Knight's Winter Sabatons","knights_winter_sabatons_purple.webp"],"131":["Knight's Steel Diadem","knights_steel_diadem_purple.webp"],"132":["Knight's Valorous Cloak","knights_valorous_cloak_purple.webp"],"133":["Knight's Oathsworn Bow","knights_oathsworn_bow_purple.webp"],"140":["Scepter of the Glorious Goddess","scepter_of_the_glorious_goddess.webp"],"141":["Diadem of the Glorious Goddess","diadem_of_the_glorious_goddess.webp"],"142":["Plate of the Glorious Goddess","plate_of_the_glorious_goddess.webp"],"143":["Gauntlets of the Glorious Goddess","gauntlets_of_the_glorious_goddess.webp"],"144":["Chausses of the Glorious Goddess","chausses_of_the_glorious_goddess.webp"],"145":["Greaves of the Glorious Goddess","greaves_of_the_glorious_goddess.webp"],"164":["Immolating Plume","immolating_plume.webp"],"166":["Hero's Hilt","heros_hilt.webp"],"167":["Saddle of a Thousand Blessings","saddle_of_a_thousand_blessings.webp"],"168":["Timeless Amber","timeless_amber.webp"]};
  var KB_AFX = {"1101":"Destructive","1201":"Straight to the Point","1301":"Invincible","1401":"Fearless","2101":"Hunter","2201":"Unstoppable","2301":"Balanced","2401":"Intrepid","3101":"Sharpshooter","3201":"Drilled","3301":"Merciless","3401":"Astute","4101":"Influential Leader","4201":"Loaded","4301":"Civilized","4401":"Fixed","5101":"Cocoon","5201":"Inviolable","5301":"Crowned","5401":"Rounded","6101":"Rich","6201":"Battlements","6301":"Moneyed","6401":"Transporter","7101":"Enmeshed","7201":"Logistical","7301":"Unassailed","7401":"Winged","101":"Warcry","201":"Brutal","301":"Spiked","401":"Infamy","102":"Fearless","202":"Rugged","302":"Duelist","402":"Secure","103":"Well Clad","203":"Armored","303":"Metallics","403":"Shielded","104":"Robust","204":"Fit","304":"Vitality","404":"Hardy","105":"Swift","205":"Fine Horse","305":"Galloping","405":"Haste","106":"Payback","206":"Annexer","306":"Cleanser","406":"Pacifier","107":"Onslaught","207":"Warhunger","307":"Striker","407":"Militant","108":"Retaliatory","208":"Alert","308":"Rebuff","408":"Resistant","109":"Enraged","209":"Devious","309":"Brawler","409":"Daring","110":"Valiant","210":"Fearsome","310":"Warflames","410":"Elite","111":"Iron Wall","211":"Evasive","311":"Eclipsed","411":"Evasive","112":"Bellicose","212":"Requital","312":"Brave","412":"Smite","113":"Pulverize","213":"Respite","313":"Strategic","413":"Enduring","114":"Breaker","214":"Guarded","314":"Desperado","414":"Artisan","115":"Furious","215":"Embattled","315":"Cohesive","415":"Rapacious","116":"Ward","216":"Vengeful","316":"Pursuer","416":"Guardians","117":"Phalanx","217":"Patronage","317":"Assertive","417":"Counterer","118":"Hurried","218":"Primed","318":"Wary","418":"Deflecter","119":"Tremors","219":"Uplifting","319":"Siegework","419":"Watchmen","120":"Calm","220":"Spirited","320":"Sentries","420":"Lineshot","121":"Loosed","221":"Bluster","321":"Ballistics","421":"Riftmaker","122":"Warcry","222":"Brutal","322":"Spiked","422":"Infamy","124":"Well Clad","224":"Armored","324":"Metallics","424":"Shielded","125":"Robust","225":"Fit","325":"Vitality","425":"Hardy","126":"Swift","226":"Fine Horse","326":"Galloping","426":"Haste","127":"Payback","227":"Annexer","327":"Cleanser","427":"Pacifier","128":"Onslaught","228":"Warhunger","328":"Striker","428":"Militant","129":"Retaliatory","229":"Alert","329":"Rebuff","429":"Resistant","130":"Enraged","230":"Devious","330":"Brawler","430":"Daring","131":"Valiant","231":"Fearsome","331":"Warflames","431":"Elite","132":"Iron Wall","232":"Evasive","332":"Eclipsed","432":"Evasive","133":"Bellicose","233":"Respite","333":"Strategic","433":"Guardians","134":"Breaker","234":"Guarded","334":"Cohesive","434":"Counterer","135":"Ward","235":"Primed","335":"Assertive","435":"Deflecter","136":"Loosed","236":"Spirited","336":"Ballistics","436":"Lineshot","137":"Enrichment","237":"Brisk","337":"Harvester","437":"Bountiful","5102":"Self-Defense","5202":"Aegis","5302":"Reinforced","5402":"Tenacious","8101":"Irreproachable","8201":"Cautious","8301":"Shield Bash","8401":"Rock Solid","9101":"Avenger","9201":"Guarding Light","9301":"Turn the Corner","9401":"Panacea","8102":"Ironclad","8202":"Strike & Parry","8302":"Unshakeable","8402":"Convalescing","9102":"Back In Action","9202":"Medic","9302":"Rise Up","9402":"Refreshing","1102":"Battle-Ready","1202":"Even-Keeled","1302":"Unswerving","1402":"Forceful","2102":"Crazed","2202":"Boiling Blood","2302":"Defiant","2402":"Focus Fire","3102":"Full Draw","3202":"Bloody Bolt","3302":"Tempered","3402":"Sharp Arrows","4102":"Drums of War","4202":"Nullify","4302":"Counter-Parry","4402":"Persevering","6102":"Gold Panner","6202":"Safeguard","6302":"Plentitude","6402":"Sturdy Back","7102":"Entangling","7202":"Arms Race","7302":"Sprinter","7402":"Strider","10101":"Hasty Retreat","10102":"Fall Back","10201":"Blast Shield","10202":"Spread Out","10301":"Full Force","10302":"Shock Troops","10401":"United Front","10402":"Mutual Defense","13101":"Thrasher","13102":"Pummeler","13201":"Butterfly Effect","13202":"Causative","13301":"Steelskin","13302":"Determined","13401":"Flurry","13402":"Relentless","14101":"Battle Ready","14102":"Vigilant","14201":"Fortified","14202":"Resolute","14301":"Chokepoint","14302":"Precautions","14401":"Steelheart","14402":"Ironsides","17101":"Toppler","17102":"Imploder","17201":"Demolisher","17202":"Raider","17301":"Airtight","17302":"Hardheaded","17401":"Thundering","17402":"Rattling","16101":"Vanquisher","16102":"Overwhelm","16201":"Self Heal","16202":"Self Tend","16301":"Brilliant","16302":"Astute","16401":"Mountain","16402":"Stone","19101":"Advantage Advanced","19102":"Fury","19201":"Indomitable","19202":"Soar","19301":"Maneuver at Ease","19302":"Ballista","19401":"Horseback Action","19402":"Divine Staff","20101":"Dominate","20102":"Bludgeon","20201":"Cleaver","20202":"Charge","20301":"Bulwark","20302":"Bolstered","20401":"Tidebreaker","20402":"Vigor","21101":"Rapid Advance","21102":"Driven","21201":"Bold Ambitions","21202":"Burst","21301":"Impervious","21302":"Steady","21401":"Raging Tide","21402":"Surge"};
  // ===== 🛡️ Gegner-Gear: nur bei Garnison (Pass/Heiligtum, Allianz-Flagge) und Rallys – nur der Hauptkommandant (Spalte enemy_gear, Uploader v29) =====
  var kbGearCols = true, kbSelfGear = true, kbGearIdx = [];
  var kbGear = { key: '', rows: null, loading: false, err: '' };
  function kbGearLoad(ids) { if (!ids.length) { kbGear.rows = []; return; } const key = ids.slice().sort().join(',') + '|' + (kbNeedFrom() || 'all'); if (!kbGearCols || kbGear.loading || kbGear.key === key) return; kbGear.loading = true; kbGear.key = key;
    (async () => { try { const db = RokAuth.db?.(), nf = kbNeedFrom(), q0 = () => { let q = db.from('rok_battles').select('player_id,self_name,self_hero1,battle_start,enemy_player_id,enemy_name,enemy_alliance,enemy_kingdom,enemy_hero1,enemy_hero2,enemy_gear,kill_points,group_size,pos_x,pos_y' + (kbSelfGear ? ',self_gear' : '')).not('enemy_gear', 'is', null);
        if (ids.length) q = q.in('player_id', ids); if (nf) q = q.gte('battle_start', nf); return q; };
        kbGear.rows = await kbPages(() => q0().order('battle_start', { ascending: false }).order('mail_id').order('opponent_id'), 20000); kbGear.err = ''; }
      catch (e) { kbGear.rows = []; kbGear.err = e?.message || String(e); if (/self_gear/.test(kbGear.err)) { kbSelfGear = false; kbGear.key = ''; kbGear.loading = false; return kbGearLoad(ids); } if (/enemy_gear/.test(kbGear.err)) kbGearCols = false; }
      kbGear.loading = false; if (R.view === 'battles' && (kbSt().page || 'battles') === 'battles') renderKampf(); })(); }
  function kbGearCard(g, r) {
    const ROM = ['', 'I', 'II', 'III', 'IV', 'V'], TT = { 1: ['infantry.webp', 'Infanterie'], 2: ['archer (1).webp', 'Bogen'], 3: ['cavalry (1).webp', 'Kavallerie'] };
    const items = [...String(g.eq || '').matchAll(/(\d+):(\d+)_\d+:(\d+)/g)].map(m => { const id = +m[2] - 20000, v = +m[3], tt = Math.floor(v / 10), ic = v % 10, e = KB_EQ[id];
      return `<div class="text-center" title="${esc(e ? e[0] : '#' + id)}${TT[tt] ? ' · ' + TT[tt][1] : ''}"><div class="relative aspect-square rounded-md bg-ink-900 border border-ink-700 overflow-hidden">${e ? `<img src="/icons/gear/${encodeURIComponent(e[1])}" class="w-full h-full object-contain" loading="lazy" alt="">` : '<span class="text-[9px] text-slate-500">?</span>'}${TT[tt] ? `<img src="/icons/gear/${encodeURIComponent(TT[tt][0])}" class="absolute right-0 bottom-0 w-3 h-3" alt="">` : ''}</div><div class="text-[9px] font-extrabold text-amber-200 leading-tight h-3">${ic >= 1 && ic <= 5 ? ROM[ic] : ''}</div></div>`; }).join('');
    const ord = { 3: 0, 4: 1, 1: 2, 2: 3 }, ins = Object.values(g.wb || {}).sort((a, b) => (ord[String(a[0])[2]] ?? 9) - (ord[String(b[0])[2]] ?? 9)).flatMap(w => String(w[1] || '').split(';').filter(Boolean)).map(a => { const n = KB_AFX[+a] || a, c = a.length >= 5 ? (a.endsWith('01') ? 'text-orange-400' : 'text-sky-400') : 'text-stone-400'; return `<span class="${c}">${esc(n)}</span>`; }).join('');
    const pos = r.pos_x != null ? ` · ${Math.round(+r.pos_x / 6)}:${Math.round(+r.pos_y / 6)}` : '', where = (g.ct === 5 ? '🏯 Pass' : g.ct === 7 ? '🚩 Flagge' : g.r ? '⚔️ Rally' : '') + pos, gi = kbGearIdx.push(r) - 1;
    return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-2 cursor-pointer hover:border-gold-500/60" data-kbgearcmp="${gi}" title="Klicken: dein Gear gegen seins"><div class="flex items-center gap-2 mb-1.5">${hmHeroImg(r.enemy_hero1, 'w-8 h-8 rounded-lg' + (g.aw ? ' ring-2 ring-gold-400' : ''))}<div class="min-w-0 flex-1"><div class="text-xs font-bold truncate" translate="no">${r.enemy_alliance ? `<span class="text-slate-500">[${esc(r.enemy_alliance)}]</span> ` : ''}${esc(r.enemy_name || '?')}</div>
      <div class="text-[10px] text-slate-400 truncate" translate="no">${esc(r.enemy_hero1 || '')} · Lv${g.lv || '?'} · ★${g.st || 0} · ${esc(g.sk || '')} · ${g.aw ? '<span class="text-gold-300">✦ Awk</span>' : '<span class="text-red-300">✗ Awk</span>'}</div></div><div class="text-right text-[10px] text-slate-500 shrink-0">${where}<br>${hmWhen(Date.parse(r.battle_start))}</div></div>
      <div class="grid grid-cols-8 gap-1">${items}</div><div class="flex flex-wrap gap-x-2 text-[11px] font-bold mt-1">${ins}</div></div>`;
  }
  // ⚔️ Gear-Vergleich: dein Hauptkommandant gegen den des Gegners (gleicher Kampf)
  var KB_SLOT = ['Waffe', 'Helm', 'Brust', 'Hände', 'Beine', 'Füße', 'Zubehör', 'Zubehör'];
  function kbGearParse(js) { let g = null; try { g = JSON.parse(js || 'null'); } catch {} if (!g) return null; const it = {}; [...String(g.eq || '').matchAll(/(\d+):(\d+)_\d+:(\d+)/g)].forEach(m => { it[+m[1]] = { id: +m[2] - 20000, ic: +m[3] % 10, tt: Math.floor(+m[3] / 10) }; });
    const bf = {}; Object.values(g.wb || {}).forEach(w => String(w[2] || '').split(';').forEach(x => { const [k, v] = x.split('_'); if (k) bf[k] = (bf[k] || 0) + (+v || 0); }));
    const ins = Object.values(g.wb || {}).flatMap(w => String(w[1] || '').split(';').filter(Boolean)); return { ...g, it, bf, ins }; }
  function kbBuffLab(k) { if (k === '10002') return 'Zusatzwert'; const a = { 3: 'Angriff', 4: 'Verteidigung', 5: 'Leben' }[k[0]], t = { 1: 'Infanterie', 2: 'Kavallerie', 3: 'Bogen', 4: 'Belagerung' }[k[k.length - 1]]; return a ? a + (t ? ' ' + t : '') : 'Wert ' + k; }
  function kbGearCompare(r) { document.getElementById('kbGearDlg')?.remove(); const A = kbGearParse(r.self_gear), B = kbGearParse(r.enemy_gear), ROM = ['', 'I', 'II', 'III', 'IV', 'V'], TT = { 1: 'infantry.webp', 2: 'archer (1).webp', 3: 'cavalry (1).webp' };
    const cell = (x) => { if (!x) return '<div class="h-12 grid place-items-center text-slate-600 text-xs">–</div>'; const e = KB_EQ[x.id]; return `<div class="flex items-center gap-1.5"><div class="relative w-11 h-11 rounded-md bg-ink-900 border border-ink-700 overflow-hidden shrink-0">${e ? `<img src="/icons/gear/${encodeURIComponent(e[1])}" class="w-full h-full object-contain">` : ''}${TT[x.tt] ? `<img src="/icons/gear/${encodeURIComponent(TT[x.tt])}" class="absolute right-0 bottom-0 w-3.5 h-3.5">` : ''}</div><div class="min-w-0"><div class="text-[11px] truncate">${esc(e ? e[0] : '#' + x.id)}</div><div class="text-[11px] font-bold text-amber-200">${x.ic ? 'Iconic ' + ROM[x.ic] : '<span class="text-slate-600 font-normal">kein Iconic</span>'}</div></div></div>`; };
    const head = (g, hero, nm) => g ? `<div class="flex items-center gap-2">${hmHeroImg(hero, 'w-10 h-10 rounded-lg' + (g.aw ? ' ring-2 ring-gold-400' : ''))}<div class="min-w-0"><div class="font-bold text-sm truncate" translate="no">${esc(nm || '?')}</div><div class="text-[11px] text-slate-400" translate="no">${esc(hero || '')} · Lv${g.lv || '?'} · ★${g.st || 0} · ${esc(g.sk || '')} · ${g.aw ? '✦ Awk' : '✗ Awk'}</div></div></div>` : '<div class="text-xs text-slate-500">Dein Gear fehlt in diesem Bericht (erst ab Uploader v30).</div>';
    const iconSum = (g) => g ? Object.values(g.it).reduce((a, x) => a + x.ic, 0) : 0, specN = (g) => g ? Object.values(g.it).filter(x => x.tt >= 1 && x.tt <= 3).length : 0;
    const keys = [...new Set([...Object.keys(A?.bf || {}), ...Object.keys(B?.bf || {})])].sort();
    const cmp = (a, b, f) => { const c = a > b ? 'text-emerald-300' : a < b ? 'text-red-300' : 'text-slate-300'; return `<td class="py-1 text-right tabular-nums font-semibold ${c}">${f(a)}</td>`; };
    const insH = (g) => (g?.ins || []).map(a => { const n = KB_AFX[+a] || a, c = a.length >= 5 ? (a.endsWith('01') ? 'text-orange-400' : 'text-sky-400') : 'text-stone-400'; return `<span class="${c}">${esc(n)}</span>`; }).join(' ');
    const d = document.createElement('div'); d.id = 'kbGearDlg'; d.className = 'fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm grid place-items-center p-3';
    d.innerHTML = `<div class="panel rounded-2xl w-full max-w-3xl p-4 border border-gold-500/40 max-h-[92vh] overflow-y-auto"><div class="flex items-center gap-2 mb-3"><h2 class="font-display text-lg text-gold-200">⚔️ <span>Gear-Vergleich</span></h2><span class="text-xs text-slate-400">${hmWhen(Date.parse(r.battle_start))}${r.pos_x != null ? ' · ' + Math.round(+r.pos_x / 6) + ':' + Math.round(+r.pos_y / 6) : ''}</span><button type="button" data-x class="ml-auto text-xl text-slate-400 hover:text-white">✕</button></div>
      <div class="grid grid-cols-[1fr_auto_1fr] gap-x-3 gap-y-2 items-center"><div class="text-xs text-emerald-300 font-semibold">🙋 <span>Du</span></div><div></div><div class="text-xs text-red-300 font-semibold text-right">🎯 <span>Gegner</span></div>
        <div>${head(A, r.self_hero1, r.self_name)}</div><div class="text-slate-500 text-xs">vs</div><div>${head(B, r.enemy_hero1, r.enemy_name)}</div>
        ${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<div>${cell(A?.it[i])}</div><div class="text-[10px] text-slate-500 text-center w-14">${KB_SLOT[i - 1]}</div><div>${cell(B?.it[i])}</div>`).join('')}</div>
      <table class="w-full text-xs mt-4"><thead><tr class="text-slate-500"><th class="text-left font-medium py-1"><span>Wert</span></th><th class="text-right font-medium"><span>Du</span></th><th class="text-right font-medium"><span>Gegner</span></th></tr></thead><tbody>
        <tr class="border-t border-ink-800/60"><td class="py-1"><span>Iconic-Stufen gesamt</span></td>${cmp(iconSum(A), iconSum(B), fmt)}${cmp(iconSum(B), iconSum(A), fmt)}</tr>
        <tr class="border-t border-ink-800/60"><td class="py-1"><span>Teile mit Spezialisierung</span></td>${cmp(specN(A), specN(B), fmt)}${cmp(specN(B), specN(A), fmt)}</tr>
        ${keys.map(k => { const a = A?.bf[k] || 0, b = B?.bf[k] || 0, f = v => '+' + dec(v * 100, 1) + ' %'; return `<tr class="border-t border-ink-800/60"><td class="py-1">⚔️ <span>${kbBuffLab(k)}</span> <span class="text-slate-500">(Armaments)</span></td>${cmp(a, b, f)}${cmp(b, a, f)}</tr>`; }).join('')}</tbody></table>
      <div class="grid sm:grid-cols-2 gap-3 mt-3 text-xs font-bold"><div><div class="text-[10px] text-slate-500 font-normal mb-0.5"><span>Deine Inschriften</span></div>${insH(A) || '–'}</div><div><div class="text-[10px] text-slate-500 font-normal mb-0.5"><span>Inschriften Gegner</span></div>${insH(B) || '–'}</div></div>
      <div class="text-[10px] text-slate-500 mt-3">Grün = besser, rot = schlechter. Gear-Werte selbst stehen nicht im Kampfbericht – verglichen werden Teile, Iconic-Stufe, Spezialisierung und die Armament-Werte.</div></div>`;
    d.onclick = (e) => { if (e.target === d || e.target.closest('[data-x]')) d.remove(); }; document.body.appendChild(d); try { window.RokI18n?.apply?.(d); } catch {} }
  function kbGearHtml(st) {
    if (!kbGearCols) return ''; const ids = st.acc ? [st.acc] : [...kbMyIds()]; if (st.gearOpen) kbGearLoad(ids);   // wird erst geladen, wenn du den Bereich aufklappst
    if (!st.gearOpen || !kbGear.rows || !kbGear.rows.length) return `<section class="panel rounded-2xl p-4 mt-4"><details ${st.gearOpen ? 'open' : ''} data-kbgeardet><summary class="cursor-pointer flex flex-wrap items-center gap-2"><h2 class="font-display text-lg text-gold-300 inline">🛡️ <span>Gegner-Gear</span></h2><span class="text-[11px] text-slate-400"><span>nur Garnisonen (Pässe, Flaggen) und Rallys · nur Hauptkommandant</span></span></summary><div class="text-xs text-slate-500 mt-2">${kbGear.loading ? '<span>Lädt …</span>' : kbGear.err ? `<span class="text-red-300">${esc(kbGear.err)}</span>` : '<span>Im Zeitraum gibt es keine Berichte mit Ausrüstung.</span>'}</div></details></section>`;
    const P = new Map(); kbGear.rows.forEach(r => { let g; try { g = JSON.parse(r.enemy_gear); } catch { return; } if (!g || !g.h) return; const k = (r.enemy_player_id || r.enemy_name) + '|' + g.h; if (!P.has(k)) P.set(k, { g, r, n: 0 }); P.get(k).n++; });
    const q = (st.gearQ || '').toLowerCase(), L = [...P.values()].filter(x => !q || ((x.r.enemy_name || '') + ' ' + (x.r.enemy_alliance || '') + ' ' + (x.r.enemy_hero1 || '')).toLowerCase().includes(q));
    return `<section class="panel rounded-2xl p-4 mt-4"><details ${st.gearOpen ? 'open' : ''} data-kbgeardet><summary class="cursor-pointer flex flex-wrap items-center gap-2"><h2 class="font-display text-lg text-gold-300 inline">🛡️ <span>Gegner-Gear</span></h2><span class="text-[11px] text-slate-400">${fmt(P.size)} <span>Märsche</span> · <span>nur Garnisonen (Pässe, Flaggen) und Rallys · nur Hauptkommandant</span></span></summary>
      <input data-kbgearq value="${esc(st.gearQ || '')}" placeholder="🔍 Name, Allianz oder Kommandant …" class="mt-2 mb-2 w-full sm:w-72 bg-ink-950 border border-ink-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-gold-500">
      <div class="text-[10px] text-slate-500 mb-2">Römische Zahl = Iconic-Stufe · kleines Symbol = Truppen-Spezialisierung · Inschriften: <span class="text-orange-400 font-bold">Spezial</span> <span class="text-sky-400 font-bold">Selten</span> <span class="text-stone-400 font-bold">Normal</span></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${(kbGearIdx = [], L.slice(0, 60).map(x => kbGearCard(x.g, x.r)).join(''))}</div></details></section>`;
  }
  // ===== 🪓 Barbaren & Ketten (Loot-Seite): Kette = besiegte Barbaren in EINEM Angriff (ein Kampfbericht), wie in der App =====
  function kbBarbHtml(st) {
    const cat = st.cat || 'barb', isB = cat === 'barb', lab = isB ? '🪓 Barbaren &amp; Ketten' : kbCatLabel(cat);   // Ketten gibt es nur bei Barbaren (Baulurs/Forts haben keine)
    const R0 = (kbRows || []).filter(r => !r.is_pvp && kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.battle_start) && kbCatOf(r.npc_btype, r.group_size) === cat && (!isB || (!(+r.group_size > 1) && !r._gem && kbDefeated(r)))).concat(isB ? [] : kxRallyRows(false).filter(r => kbCatOf(r.npc_btype, r.group_size) === cat))   // Forts: mitgelaufene Rallys zählen mit
      .map(r => ({ r, t: Date.parse(r.battle_start), mk: kbMarchOf(r) })).filter(x => x.t).sort((a, b) => a.t - b.t);
    if (!R0.length) return '';
    if (!isB) {   // Baulurs / Forts / Kahar …: nur wie viele (+ Beute darunter) – keine Ketten, Märsche, Level
      const sub = cat === 'baulur' ? [[30, '💪 Ironhand Baulur'], [28, '💰 Miser Khaolak'], [47, '🐗 Baulur (Event)'], [29, '🐗 Baulur']] : [];
      const n = kbTargets(R0.map(x => x.r), cat), days = new Set(R0.filter(x => cat === 'fort' || kbDefeated(x.r)).map(x => new Date(x.t).toDateString())).size;
      const tile = (i, l, v, sb) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5 h-full"><div class="text-[11px] text-slate-400">${i} <span>${l}</span></div><div class="text-2xl font-bold tabular-nums text-slate-100">${v}</div>${sb ? `<div class="text-[10px] text-slate-500">${sb}</div>` : ''}</div>`;
      const subT = sub.map(([bt, l]) => { const k = kbTargets(R0.filter(x => +x.r.npc_btype === bt).map(x => x.r), cat); return k ? tile('', l, fmt(k), dec(k / Math.max(1, n) * 100, 1) + ' %') : ''; }).filter(Boolean);
      const T = [tile('🎯', 'Anzahl', fmt(n), `<span>im gewählten Zeitraum</span>`), tile('📅', 'Aktive Tage', fmt(days), `<span>Tage mit mindestens einem Kill</span>`), tile('⌀', 'Ø pro aktivem Tag', dec(n / Math.max(1, days), 1), `≈ ${dec(n / Math.max(1, days) * 7, 0)} <span>pro Woche</span>`)].concat(subT);
      const gc = T.length <= 3 ? 'grid-cols-1 sm:grid-cols-3' : T.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : T.length <= 6 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-4';
      return `<section class="panel rounded-2xl p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-3">${lab}</h2><div class="grid ${gc} gap-2 items-stretch">${T.join('')}</div>
        <div class="mt-4 rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-sm font-semibold text-slate-200 mb-1">📅 <span>Pro Tag</span> <span class="text-[11px] text-slate-500 font-normal">– ${pvNTxt()}</span></div>${pvDayChart({ map: (() => { const m = new Map(), s = new Set(); R0.forEach(x => { const k = cat === 'fort' ? x.r.mail_id : x.r.mail_id + '|' + x.r.opponent_id; if (s.has(k) || (cat !== 'fort' && !kbDefeated(x.r))) return; s.add(k); const d = pvDk(x.t), o = m.get(d) || m.set(d, { n: 0 }).get(d); o.n++; }); return m; })(), sets: [['n', KB_CAT_COL[cat] || '#94a3b8', kbCatLabel(cat).split(' ').slice(1).join(' ')]], end: pvEnd() })}</div></section>`;
    }
    const acc = String(st.acc || kbProfileId() || ''), C = [], G = new Map(), MX = new Set();
    const OT = new Map(); (kbRows || []).forEach(r => { if (r.is_pvp || !r.npc_btype || +r.npc_btype === 1 || +r.group_size > 1 || !kbMine(r.player_id) || (kbAccNow() && String(r.player_id) !== kbAccNow())) return; MX.add(r.mail_id); kbNpcFix(r); const oc = kbCatOf(r.npc_btype, r.group_size); if (!KB_CATS.some(x => x[0] === oc)) return; const t = Date.parse(r.battle_start), mk = kbMarchOf(r); if (t && mk) (OT.get(mk) || OT.set(mk, []).get(mk)).push(t); });   // Fort, Baulur und Kahar brechen die Kette – Karuaks und andere Event-Gegner zählen gar nicht mit (wie in pvChains)
    R0.forEach(x => { const k = x.r.mail_id + '|' + x.mk, c = G.get(k); if (c) { c.n++; c.end = x.t; c.lv.push(+x.r.npc_level || 0); } else { const n = { mk: x.mk, n: 1, a: x.t, end: x.t, lv: [+x.r.npc_level || 0], ok: !x.r._syn && !MX.has(x.r.mail_id) }; C.push(n); G.set(k, n); } });
    const CA = C.filter(c => c.ok), alt = R0.some(x => x.r._syn);   // für den Schnitt: nur reine Barbaren-Angriffe (kein Karuak, Baulur … im selben Bericht) und nur Tage mit einzelnen Kämpfen
    const nAll = kbTargets((kbRows || []).filter(r => !r.is_pvp && kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.battle_start)).concat(kxRallyRows(false)), 'barb');
    const GM = (kbRows || []).filter(r => r._gem && kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.battle_start));   // von mehreren eigenen Märschen zusammen besiegt
    const avg = CA.reduce((a, c) => a + c.n, 0) / Math.max(1, CA.length), best = CA.reduce((a, c) => !a || c.n > a.n ? c : a, null);
    const days = new Set(R0.map(x => new Date(x.t).toDateString())).size;
    const ap = pvApStats(st, acc, R0.map(x => ({ c: 'barb', own: true, t: x.t, mk: x.mk, lv: +x.r.npc_level || 0 })).concat([...OT.entries()].flatMap(([mk, L]) => L.map(t => ({ c: 'other', own: true, t, mk })))).sort((a, b) => a.t - b.t));
    // 🛡️ Pro Marsch: nur die besten 5 (nach Barbaren) – mit Ketten-Rekord und AP
    const M = new Map(); C.forEach(c => { const o = M.get(c.mk) || { mk: c.mk, n: 0, ch: 0, na: 0, best: 0, bestT: 0 }; o.n += c.n; if (c.ok) { o.ch++; o.na += c.n; } if (c.ok && c.n > o.best) { o.best = c.n; o.bestT = c.a; } M.set(c.mk, o); });
    const ML = [...M.values()].sort((a, b) => b.n - a.n).slice(0, 5), mMax = Math.max(1, ...ML.map(o => o.n));
    // 📅 Pro Tag (ganze Breite)
    const selMk = st.barbMk && C.some(c => c.mk === st.barbMk) ? st.barbMk : '', D = new Map(); C.filter(c => !selMk || c.mk === selMk).forEach(c => { const k = pvDk(c.a), o = D.get(k) || D.set(k, { n: 0 }).get(k); o.n += c.n; }); if (!selMk) GM.forEach(r => { const k = pvDk(Date.parse(r.battle_start)), o = D.get(k) || D.set(k, { n: 0 }).get(k); o.n++; });
    // ⛓️ Ketten-Verteilung 1 … 10+
    const CD = Array.from({ length: 10 }, (_, i) => CA.filter(c => i === 9 ? c.n >= 10 : c.n === i + 1).length), cdMax = Math.max(1, ...CD);
    // 🎚️ Level-Kurve pro Woche (Ø und höchstes Level)
    const W = new Map(); R0.forEach(x => { const l = +x.r.npc_level || 0; if (!l) return; const d = new Date(x.t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const o = W.get(d.getTime()) || W.set(d.getTime(), { s: 0, n: 0, mx: 0 }).get(d.getTime()); o.s += l; o.n++; o.mx = Math.max(o.mx, l); });
    const WL = [...W.entries()].sort((a, b) => a[0] - b[0]).slice(-16);
    const tile = (i, l, v, sub, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-[11px] text-slate-400">${i} <span>${l}</span></div><div class="text-2xl font-bold tabular-nums ${c || 'text-slate-100'}">${v}</div>${sub ? `<div class="text-[10px] text-slate-500">${sub}</div>` : ''}</div>`;
    return `<section class="panel rounded-2xl p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-1"><span>${lab}</span></h2>
      <div class="text-[11px] text-slate-500 mb-3"><span>Zeitraum und Account oben · Kette = besiegte Barbaren in einem Angriff (ein Kampfbericht), wie in der App · nur eigene Märsche, ohne Karuaks, Baulurs und Forts</span>${alt ? '<br><span>Ältere Tage sind nur als Tages-Summe gespeichert: Sie zählen bei den Barbaren mit, aber nicht bei der Kette.</span>' : ''}</div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-4">
        ${tile('🪓', 'Alle Barbaren', fmt(nAll), (nAll !== R0.length ? fmt(R0.length) + ' <span>mit eigenem Marsch (Ketten)</span>' + (GM.length ? ` · ${fmt(GM.length)} <span>zusammen besiegt</span>` : '') : fmt(days) + ' <span>Tage</span> · Ø ' + fmt(Math.round(nAll / Math.max(1, days))) + ' <span>pro Tag</span>'), 'text-gold-200')}
        ${tile('⛓️', 'Ø Kette', CA.length ? dec(avg, 1) : '–', fmt(CA.length) + ' <span>Angriffe</span>', 'text-sky-200')}
        ${tile('🏆', 'Längste Kette', best ? fmt(best.n) : '–', best ? hmWhen(best.a) : '')}
        ${tile('🔥', 'AP verbraucht', short(ap.barb), '<span>für Barbaren</span>')}
        ${tile('💚', 'AP gespart', short(ap.saved), '<span>durch Ketten</span>', 'text-emerald-300')}
        ${tile('🗑️', 'AP verschwendet', short(ap.waste), fmt(ap.restarts) + ' <span>neue Anläufe am selben Tag</span>', 'text-red-300')}</div>
      <div><h3 class="text-sm font-semibold text-slate-200 mb-1">📅 <span>Pro Tag</span> <span class="text-[11px] text-slate-500 font-normal">– ${pvNTxt()}${selMk ? ` · <span class="text-orange-300" translate="no">${esc(selMk)}</span>` : ''}</span></h3>
        ${pvDayChart({ map: D, sets: [['n', selMk ? '#6ee7b7' : '#34d399', 'Barbaren']], end: pvEnd() })}</div>
      <div class="mt-5"><h3 class="text-sm font-semibold text-slate-200 mb-2">🛡️ <span>Pro Marsch</span> <span class="text-[11px] text-slate-500 font-normal">– <span>die besten 5 · antippen zeigt „Pro Tag“ nur für diesen Marsch</span></span></h3>
        <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">${ML.map((o, i) => { const a = ap.byMk.get(o.mk) || { saved: 0, waste: 0, used: 0 }, on = selMk === o.mk; return `<button type="button" data-pvbmk="${esc(o.mk)}" class="text-left rounded-xl border p-3 transition ${on ? 'border-orange-400 bg-orange-500/15 ring-1 ring-orange-400' : 'border-ink-700 bg-ink-950/60 hover:border-orange-400/60'}">
          <div class="flex items-center gap-2"><span class="w-5 h-5 rounded-full grid place-items-center text-[10px] font-bold ${on ? 'bg-orange-400 text-ink-950' : 'bg-ink-700 text-slate-200'}">${i + 1}</span><span class="flex gap-0.5 [&_img]:w-7 [&_img]:h-7 [&_img]:rounded-lg">${hmHeroes(o.mk)}</span></div>
          <div class="text-[11px] text-slate-300 truncate mt-1" translate="no" title="${esc(o.mk)}">${esc(o.mk)}</div>
          <div class="flex items-end justify-between mt-1"><span class="text-xl font-bold tabular-nums text-slate-100">${fmt(o.n)}</span><span class="text-[11px] text-slate-400">${o.ch ? fmt(o.ch) + ' <span>Angriffe</span>' : ''}</span></div>
          <div class="h-1.5 rounded bg-ink-800 mt-1"><div class="h-1.5 rounded ${on ? 'bg-orange-400' : 'bg-slate-500/70'}" style="width:${o.n / mMax * 100}%"></div></div>
          <div class="grid grid-cols-2 gap-x-2 mt-2 text-[11px] tabular-nums"><span class="text-slate-400">⛓️ Ø</span><b class="text-right text-sky-200">${o.ch ? dec(o.na / o.ch, 1) : '–'}</b><span class="text-slate-400">🏆 <span>Rekord</span></span><b class="text-right">${o.best ? fmt(o.best) : '–'}</b><span class="text-slate-400">💚 <span>gespart</span></span><b class="text-right text-emerald-300">${short(a.saved)}</b><span class="text-slate-400">🔥 <span>verbraucht</span></span><b class="text-right text-orange-300">${short(a.used)}</b></div>
          <div class="text-[10px] text-slate-500 mt-1">${o.best ? '🏆 ' + hmWhen(o.bestT) : ''}</div></button>`; }).join('')}</div></div>
      <div class="mt-5"><h3 class="text-sm font-semibold text-slate-200 mb-1">⛓️ <span>Ketten-Verteilung</span></h3><div class="flex items-end gap-1 h-28">${CD.map((n, i) => `<div class="flex-1 flex flex-col items-center justify-end h-full" title="${i === 9 ? '10+' : i + 1}er: ${n}"><span class="text-[9px] text-slate-300 tabular-nums">${n ? fmt(n) : ''}</span><div class="w-full rounded-t bg-sky-400/70" style="height:${n ? Math.max(3, n / cdMax * 100) : 0}%"></div></div>`).join('')}</div>
          <div class="flex gap-1 mt-0.5">${CD.map((_, i) => `<span class="flex-1 text-center text-[9px] text-slate-500">${i === 9 ? '10+' : i + 1}</span>`).join('')}</div><div class="text-[10px] text-slate-500 mt-1"><span>Wie viele Barbaren du mit einem Angriff besiegt hast.</span> <span>„AP verschwendet“ = Mehrkosten, wenn derselbe Marsch am selben Tag nach mehr als 5 min Pause neu anfangen muss (dann wieder ab 50 AP).</span></div></div></section>`;
  }
  // ===== 🚩 Gebiet & Flaggen: aus den Allianz-Mails (Territory Report, Crusader Flag Planning/Under Attack) =====
  var kbFlags = { key: '', ev: null, loading: false, err: '' };
  const KB_FLT = ['Territory Report', 'Crusader Flag Under Attack', 'Crusader Flag Planning', 'Gebietsbericht', 'Kreuzritter-Flagge wurde Angegriffen', 'Kreuzritter-Flagge planen'];
  function kbFlagsLoad(pid, since) {
    const key = pid + '|' + since; if (kbFlags.loading || (kbFlags.key === key && kbFlags.ev && Date.now() - kbFlags.t < 120e3)) return; kbFlags.loading = true;
    (async () => { try { const db = RokAuth.db?.(); if (!db) throw new Error('offline');
        // nur die Gebiets-Mails holen (dt. + engl.) – die vielen Marker-Mails haben sonst die Abfrage gefüllt und neue Flaggen fehlten
        const L = await kbPages(() => db.from('rok_mails').select('mail_id,player_id,sent_at,mail_type,content').eq('player_id', pid).in('mail_type', ['AllianceBuilding', 'Alliance']).in('content->>title', KB_FLT).gte('sent_at', since).order('sent_at', { ascending: true }).order('mail_id'), 20000);
        const ev = [], seen = new Set();
        L.forEach(r => { const c = r.content || {}, k = c.kvs || {}, ti = String(c.title || ''), su = String(c.subTitle || ''), pos = k.pos; if (!pos || pos.X == null) return;
          if (!KB_FLT.includes(ti)) return;
          const kind = /Under Attack|Angegriffen/.test(ti) ? 'attack' : /Failed To Complete/.test(su) ? 'fail' : /Completed|abgeschlossen/.test(su) ? 'built' : /Destroyed|zerstört/.test(su) ? 'lost' : /Demolished|abgerissen/.test(su) ? 'demol' : /Started Construction|hat begonnen/.test(su) ? 'start' : /Planned$|Flagge geplant/.test(su) ? 'plan' : /Canceled|abgebrochen/.test(su) ? 'cancel' : /Can't Be Built/.test(su) ? 'fail' : null; if (!kind) return;
          const bt = /Fortress|festung/i.test(su) ? 'fort' : /Mother Lode|Hauptader|Granary|Kornspeicher/.test(su) ? 'lode' : 'flag', t = Date.parse(r.sent_at), x = +pos.X, y = +pos.Y, id = kind + '|' + Math.round(x / 6) + '|' + Math.round(y / 6) + '|' + Math.round(t / 6e4); if (seen.has(id)) return; seen.add(id);
          const cost = (+k.cost_Fund || 0) + (+k.cost_food || 0) + (+k.cost_wood || 0) + (+k.cost_stone || 0) + (+k.cost_coin || 0);
          ev.push({ kind, bt, t, x, y, who: k.creator_name || k.oper_name || '', atk: k.atker_num ? Array.from({ length: +k.atker_num }, (_, i) => (k['atker_abbr_' + i] ? '[' + k['atker_abbr_' + i] + '] ' : '') + (k['atker_name_' + i] || '')).filter(Boolean) : [], cost, fund: +k.cost_Fund || 0 }); });
        kbFlags = { key, ev, t: Date.now(), loading: false, err: '' }; }
      catch (e) { kbFlags = { key, ev: kbFlags.ev || [], t: Date.now(), loading: false, err: e?.message || String(e) }; }
      if (R.view === 'battles' && kbSt().page === 'heat') renderKampf(); })();
  }
  function hmFlagModel(h) {   // Gebäude mit Lebenszeit [a, b): gebaut → zerstört/abgerissen
    const ev = kbFlags.ev || [], B = new Map(), L = [];
    ev.forEach(e => { const k = e.bt + '|' + Math.round(e.x / 6) + '|' + Math.round(e.y / 6);
      if (e.kind === 'built') { const o = { k, bt: e.bt, x: e.x, y: e.y, a: e.t, b: Infinity, who: e.who, end: '' }; B.set(k, o); L.push(o); }
      else if (e.kind === 'lost' || e.kind === 'demol') {   // Position in der Zerstört-Mail weicht ein paar Felder ab → nächste stehende Flagge (max. 6 Felder)
        let best = null, bd = 6 * 6; L.forEach(o => { if (o.b !== Infinity || o.bt !== e.bt || o.a > e.t) return; const d = Math.hypot(o.x - e.x, o.y - e.y); if (d <= bd) { bd = d; best = o; } });
        if (best) { best.b = e.t; best.end = e.kind; } } });
    const r = Math.max(1, +h.flR || 6), u = hmUnit(h, 'x');
    const half = (o) => (o.bt === 'fort' ? r * 1.5 : r) * u;
    const activeAt = (t) => L.filter(o => o.a <= t && t < o.b && o.bt !== 'lode');
    const inOwn = (x, y, t) => activeAt(t).some(o => Math.abs(x - o.x) <= half(o) && Math.abs(y - o.y) <= half(o));
    return { L, ev, activeAt, inOwn, half };
  }
  function hmFlagsHtml(st, h, S) {
    if (hmSpect()) return '';
    const acc = hmAcc(h), start = hmStart(h), since = start ? new Date(start + 'T00:00').toISOString() : new Date(Date.now() - 50 * 864e5).toISOString();
    if (acc && (h.flags || h.flOpen)) kbFlagsLoad(acc, since);
    const FM = hmFlagModel(h), [a0, b0] = [S.t0 || 0, S.t1 || Date.now()], inR = (t) => t >= a0 - 6e4 && t <= b0 + 6e4;
    const ev = FM.ev.filter(e => inR(e.t)), now = S.cur ?? Math.min(Date.now(), b0), act = FM.activeAt(now);
    const cnt = (k, bt) => ev.filter(e => e.kind === k && (!bt || e.bt === bt)).length;
    const fund = ev.filter(e => e.kind === 'built').reduce((x, e) => x + e.fund, 0), res = ev.filter(e => e.kind === 'built').reduce((x, e) => x + e.cost, 0);
    const mine = (S.all || []).filter(p => p.mine && p.k === 'pvp' && p.r.pos_x != null), own = [], out = [];
    if (FM.L.length) mine.forEach(p => (FM.inOwn(+p.r.pos_x, +p.r.pos_y, p.t) ? own : out).push(p));
    const so = hmSum(own), sx = hmSum(out), kc = (t) => t >= 1 ? 'text-emerald-300' : 'text-red-300';
    const top = (arr) => { const c = new Map(); arr.forEach(n => n && c.set(n, (c.get(n) || 0) + 1)); return [...c.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6); };
    const builders = top(ev.filter(e => e.kind === 'built').map(e => e.who)), attackers = top(ev.filter(e => e.kind === 'attack').flatMap(e => e.atk));
    const tile = (i, l, v, c) => `<div class="rounded-lg border border-ink-700 p-2"><div class="text-[10px] text-slate-400">${i} <span>${l}</span></div><div class="text-lg font-bold tabular-nums ${c || 'text-slate-100'}">${v}</div></div>`;
    const cmp = (l, w, c) => `<div class="rounded-lg border ${c} p-2"><div class="text-xs font-semibold text-slate-200">${l}</div><div class="text-[11px] text-slate-400">${fmt(w.n)} <span>Kämpfe</span> · 🏆 ${short(w.kp)}</div><div class="text-sm"><span class="${kc(w.kpt)}">🔁 ${w.n ? hmKptTxt(w.kpt) : '–'}</span> · <span class="${kc(w.trade)}">⚖️ ${w.n ? hmTradeTxt(w.trade) : '–'}</span></div></div>`;
    const KN = { built: ['🚩', 'gebaut', 'text-emerald-300'], lost: ['💥', 'zerstört', 'text-red-300'], demol: ['🪓', 'abgerissen', 'text-slate-400'], attack: ['⚠️', 'angegriffen', 'text-amber-300'], plan: ['📝', 'geplant', 'text-sky-300'], start: ['🔨', 'Bau gestartet', 'text-sky-200'], cancel: ['✕', 'Plan abgebrochen', 'text-slate-500'], fail: ['⛔', 'nicht baubar', 'text-slate-500'] };
    const BN = { flag: 'Flagge', fort: 'Festung', lode: 'Mutterader' };
    const body = !h.flOpen ? '' : !kbFlags.ev ? '<div class="text-xs text-slate-500 py-2">Lädt …</div>' : kbFlags.err ? `<div class="text-xs text-red-300 py-2">${esc(kbFlags.err)}</div>` : !FM.ev.length ? '<div class="text-xs text-slate-500 py-2">Keine Gebäude-Mails für diesen Account seit KvK-Start.</div>' : `
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-3">${tile('🚩', 'Stehen (geschätzt)', fmt(act.length), 'text-sky-200')}${tile('✅', 'Gebaut', fmt(cnt('built')), 'text-emerald-300')}${tile('💥', 'Zerstört', fmt(cnt('lost')), 'text-red-300')}${tile('🪓', 'Abgerissen', fmt(cnt('demol')))}${tile('⚠️', 'Angriffe', fmt(cnt('attack')), 'text-amber-300')}${tile('💰', 'Kosten', short(res), 'text-gold-200')}</div>
      <div class="text-xs font-semibold text-slate-200 mb-1">⚔️ <span>Kämpfe im eigenen Gebiet</span> <span class="text-[10px] text-slate-500 font-normal">– geschätzt: Kampf liegt im Bereich einer Flagge, die zu dem Zeitpunkt stand</span></div>
      <div class="grid sm:grid-cols-2 gap-2 mb-3">${cmp('🏠 <span>Eigenes Gebiet</span>', so, 'border-sky-500/50 bg-sky-500/5')}${cmp('🌍 <span>Außerhalb</span>', sx, 'border-ink-700')}</div>
      <label class="flex items-center gap-2 text-[11px] text-slate-400 mb-3"><span>Gebiet pro Flagge</span> <input type="range" min="2" max="12" value="${+h.flR || 6}" data-hmflr class="accent-sky-400 w-28"> <b class="text-slate-200">±${+h.flR || 6} <span>Felder</span></b> <span class="text-slate-500">(Festung ×1,5 – an einer Flagge im Spiel abgleichen)</span></label>
      <div class="grid md:grid-cols-2 gap-3 mb-3"><div><div class="text-xs font-semibold text-slate-200 mb-1">👷 <span>Meiste Flaggen gebaut</span></div>${builders.map(([n, c]) => `<div class="flex justify-between text-xs border-t border-ink-800/60 py-1"><span translate="no">${esc(n)}</span><b class="tabular-nums">${c}</b></div>`).join('') || '<div class="text-xs text-slate-500">–</div>'}</div>
        <div><div class="text-xs font-semibold text-slate-200 mb-1">🗡️ <span>Wer greift eure Flaggen an</span></div>${attackers.map(([n, c]) => `<div class="flex justify-between text-xs border-t border-ink-800/60 py-1"><span class="text-red-200" translate="no">${esc(n)}</span><b class="tabular-nums">${c}×</b></div>`).join('') || '<div class="text-xs text-slate-500">–</div>'}</div></div>
      <div class="text-xs font-semibold text-slate-200 mb-1">📜 <span>Ereignisse</span> <span class="text-[10px] text-slate-500 font-normal">${fmt(ev.length)}</span></div>
      <div class="max-h-72 overflow-y-auto"><table class="w-full text-xs"><tbody>${ev.slice().reverse().slice(0, 200).map(e => { const k = KN[e.kind]; return `<tr class="border-t border-ink-800/60"><td class="py-1 pr-2 whitespace-nowrap text-slate-400">${hmWhen(e.t)}</td><td class="pr-2 whitespace-nowrap ${k[2]}">${k[0]} <span>${k[1]}</span></td><td class="pr-2 text-slate-300"><span>${BN[e.bt]}</span></td><td class="pr-2 tabular-nums text-slate-400">X ${Math.round(e.x / 6)} · Y ${Math.round(e.y / 6)}</td><td class="text-slate-300 truncate max-w-[14rem]" translate="no">${esc(e.atk.length ? e.atk.join(', ') : e.who)}</td></tr>`; }).join('')}</tbody></table></div>`;
    return `<details data-hmflags ${h.flOpen ? 'open' : ''} class="mt-3 rounded-xl border border-sky-500/50 bg-sky-500/5"><summary class="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-sky-200">🚩 <span>Gebiet &amp; Flaggen</span> ${kbFlags.ev && FM.L.length ? `<span class="rounded-full bg-sky-500/25 border border-sky-400/60 px-2 text-xs tabular-nums">${act.length}</span>` : ''} <span class="text-[11px] text-slate-500 font-normal">– aus den Allianz-Mails: gebaut, zerstört, angegriffen</span></summary><div class="px-3 pb-3">${body}</div></details>`;
  }
  // ===== 🔥 Gegner-Märsche auf dem Feld: wie viele zu welcher Uhrzeit, die letzten 7 Tage (du + alle aus deinem KvK, die den Uploader nutzen) =====
  // Gezählt wird in der Datenbank (Funktion rok_field_hours) – es kommen nur 168 Stundenwerte statt zehntausender Kämpfe.
  var kbField = { key: '', H: null, t: 0, loading: false, err: '' };
  function kbFieldLoad(ids, force) {
    if (!ids || !ids.length) return; const key = ids.slice().sort().join(','); if (kbField.loading || (!force && kbField.key === key && Date.now() - kbField.t < 5 * 6e4)) return;
    kbField.loading = true; const d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() - 6); const since = d0.getTime();
    (async () => { let H = new Map(), err = '', own = false; try { const db = RokAuth.db?.(); if (!db) throw new Error('offline'); const r = await db.rpc('rok_field_hours', { p_ids: ids, p_since: new Date(since).toISOString() }); if (r.error) throw r.error;
        if (!Array.isArray(r.data)) throw new Error('rok_field_hours'); r.data.forEach(x => H.set(Date.parse(x.h), { m: +x.m || 0, p: +x.p || 0, n: +x.n || 0 })); }
      catch (e) { own = true; if (!/rok_field_hours|function|schema cache/i.test(e?.message || '')) err = e?.message || String(e);   // SQL fehlt noch → wenigstens aus den schon geladenen eigenen Kämpfen zählen
        const T = new Map(); (kbRows || []).forEach(r => { if (!r.is_pvp || !(+r.enemy_player_id > 0) || !ids.includes(String(r.player_id))) return; const t = Date.parse(r.battle_start); if (!(t >= since)) return; const k = Math.floor(t / 36e5) * 36e5, o = T.get(k) || { M: new Set(), P: new Set(), n: 0 }; o.M.add(r.enemy_player_id + '|' + r.enemy_hero1 + '|' + r.enemy_hero2); o.P.add(r.enemy_player_id); o.n++; T.set(k, o); });
        T.forEach((o, k) => H.set(k, { m: o.M.size, p: o.P.size, n: o.n })); }
      kbField = { key, H, own, t: Date.now(), loading: false, err }; hmPanelsMemo.sig = ''; if (R.view === 'battles' && kbSt().page === 'ana') renderKampf(); })();
  }
  function hmFieldHtml(st, h, m) {
    const acc = hmAcc(h), code = hmKvkCode(h), ids = new Set();   // nur IDs mit derselben C-Nummer wie der gewählte Account
    if (acc) ids.add(String(acc));
    let kvkN = 0; if (code) { const i = hmWInfo[code]; if (!i) hmLoadWInfo(code); else if (!i.loading && i.ids) { i.ids.forEach(x => ids.add(String(x))); kvkN = i.ids.size; } }
    if (ids.size) kbFieldLoad([...ids]);
    const H = kbField.H, now = new Date(), nowH = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours()).getTime(), cur = H?.get(nowH), days = [];
    for (let i = 0; i < 7; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); days.push({ d, c: Array.from({ length: 24 }, (_, j) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), j).getTime(); return { t, o: H?.get(t) || null }; }) }); }
    const all = days.flatMap(x => x.c).filter(x => x.o), mx = Math.max(1, ...all.map(x => x.o.m)), top = all.slice().sort((a, b) => b.o.m - a.o.m)[0], wd = (d) => d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
    const kach = (l, v, s, c) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2"><div class="text-[11px] text-slate-400">${l}</div><div class="text-2xl font-bold tabular-nums leading-tight ${c}">${v}</div><div class="text-[10px] text-slate-500">${s}</div></div>`;
    const cell = (x) => { const n = x.o?.m || 0, a = n ? .18 + .72 * Math.sqrt(n / mx) : 0, fut = x.t > nowH; return `<td class="p-0.5"><div class="h-7 min-w-[1.6rem] rounded grid place-items-center text-[11px] font-semibold tabular-nums ${fut ? 'opacity-25' : ''} ${x.t === nowH ? 'ring-1 ring-gold-400' : ''} ${n ? 'text-white' : 'text-slate-700'}" style="background:${n ? `rgba(220,38,38,${a.toFixed(2)})` : 'rgba(33,43,64,.35)'}" title="${esc(wd(new Date(x.t)))} ${String(new Date(x.t).getHours()).padStart(2, '0')}–${String((new Date(x.t).getHours() + 1) % 24).padStart(2, '0')} Uhr${n ? `: ${n} Märsche · ${x.o.p} Spieler · ${x.o.n} Kämpfe` : ''}">${n || '·'}</div></td>`; };
    const body = !H ? '<div class="text-xs text-slate-500 py-2">Lädt …</div>' : kbField.err ? `<div class="text-xs text-red-300 py-2">${esc(kbField.err)}</div>` : !all.length ? '<div class="text-xs text-slate-500 py-2">In den letzten 7 Tagen keine Kämpfe gegen Spieler.</div>' : `
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">${kach('⏱️ <span>Diese Stunde</span>', fmt(cur?.m || 0), `${fmt(cur?.p || 0)} <span>Spieler</span>`, 'text-red-300')}${kach('📈 <span>Meiste in einer Stunde</span>', fmt(top.o.m), `${wd(new Date(top.t))} · ${new Date(top.t).getHours()} <span>Uhr</span>`, 'text-gold-200')}${kach('👀 <span>Gezählt von</span>', fmt(kbField.own ? 1 : ids.size), code ? `KvK <span translate="no">${esc(code)}</span>` : '<span>nur dein Account</span>', 'text-sky-200')}</div>
      <div class="overflow-x-auto"><table class="w-full border-collapse table-fixed min-w-[44rem]"><thead><tr><th class="w-20 text-left text-[10px] text-slate-500 font-normal pr-2"><span>Uhrzeit</span></th>${Array.from({ length: 24 }, (_, j) => `<th class="text-[10px] text-slate-500 font-normal tabular-nums">${j}</th>`).join('')}</tr></thead><tbody>${days.map((x, i) => `<tr><td class="pr-2 text-[11px] whitespace-nowrap ${i ? 'text-slate-400' : 'text-gold-200 font-semibold'}">${i ? wd(x.d) : '<span>Heute</span>'}</td>${x.c.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `<div class="mt-3 rounded-xl border border-red-500/50 bg-red-500/5"><div class="px-3 py-2 text-sm font-semibold text-red-200 flex items-center gap-2">🔥 <span>Gegner-Märsche auf dem Feld</span><button type="button" data-hmfrel class="ml-auto text-xs text-slate-400 hover:text-gold-300" title="Neu laden">↻</button></div>
      <div class="px-3 pb-3"><div class="text-[10px] text-slate-500 mb-2">Wie viele verschiedene Gegner-Märsche (Spieler + Kommandanten-Paar) pro Stunde gesehen wurden – die letzten 7 Tage, deine Uhrzeit.</div>${body}</div></div>`;
  }
  // Main oder Farm? KP pro schwer verletzter/toter Einheit: T4 = 10, T5 = 20 (gemessen über alle Kämpfe gegen den Spieler)
  var KB_TIER = { main: ['🐋', 'Main', 'wahrscheinlich Main-Account'], mix: ['❔', 'Unklar', 'nicht eindeutig'], farm: ['🐟', 'Farm', 'wahrscheinlich Farm / Filler'] };
  var anaTierCache = { src: null, f: null };
  // Main oder Farm? Punkte aus mehreren Hinweisen (über alle Kämpfe gegen den Spieler):
  //  Name (Farm, Filler, TP …) · Truppen-Stufe (KP pro Einheit: T4 = 10, T5 = 20) · Skill-Level der Kommandanten · alte Kommandanten · Marschgröße
  var KB_FARM_RX = /farm|f[i1]ll|\btp\b|tele|bank|feeder|reinf|garri|storage|\brss\b|lager|\balt\b|^alt|\bacc\s?\d|^\d{5,}$/i;
  var KB_OLD_HERO = new Set(['richard', 'sun', 'sunepic', 'mina', 'cc', 'cid', 'hermann', 'hermannepic', 'kuso', 'scipioepic', 'eulji', 'boudica', 'boudicaepic', 'pelagius', 'fred', 'caesar', 'joanepic', 'baibars', 'osman', 'mulan', 'lohar', 'const', 'beliepic', 'tomy', 'centurion', 'markswoman', 'citykeeper', 'dragonlancer', 'ysg']);   // Charles Martel & Co. gelten wieder als Standard
  function anaSkillSum(x) { const a = String(x || '').split('/')[0].replace(/\D/g, '').slice(0, 4); return a.length === 4 ? [...a].reduce((s, c) => s + +c, 0) : null; }
  function anaTierOf() {
    if (anaTierCache.src === kbRows && anaTierCache.f) return anaTierCache.f;
    const P = new Map(); (kbRows || []).forEach(r => { if (!kbIsPvp(r)) return; const k = String(r.enemy_player_id || r.enemy_name || ''); if (!k) return;
      const o = P.get(k) || { kp: 0, n: 0, name: r.enemy_name || '', sk: null, sk2: null, h: new Map(), troops: 0, rows: 0 }; o.rows++;
      const n = (+r.enemy_severe || 0) + (+r.enemy_dead || 0), kp = +r.kill_points || 0; if (n >= 20 && kp) { o.kp += kp; o.n += n; }
      const ss = anaSkillSum(r.enemy_skills); if (ss != null) o.sk = Math.max(o.sk ?? 0, ss); const s2 = String(r.enemy_skills || '').split('/')[1]; if (s2) { const v = anaSkillSum(s2); if (v != null) o.sk2 = Math.max(o.sk2 ?? 0, v); }
      const hid = hmIconId(r.enemy_hero1); if (hid) o.h.set(hid, (o.h.get(hid) || 0) + 1); o.troops = Math.max(o.troops, +r.enemy_troops_start || 0); P.set(k, o); });
    const T = new Map(); P.forEach((o, k) => { let sc = 0; const why = [];
      if (KB_FARM_RX.test(o.name)) { sc += 3; why.push('Name'); }
      const v = o.n >= 100 ? o.kp / o.n : null; if (v != null) { if (v <= 12.5) { sc += 2; why.push('T4-Truppen'); } else if (v >= 17) { sc -= 1; why.push('T5-Truppen'); } }
      if (o.sk != null) { if (o.sk <= 12) { sc += 2; why.push('Skills ' + o.sk + '/20'); } else if (o.sk >= 16) { sc -= 1; why.push('Skills ' + o.sk + '/20'); } if (o.sk2 != null && o.sk2 <= 6) { sc += 1; why.push('2. Kommandant kaum geskillt'); } }
      const hs = [...o.h.entries()], tot = hs.reduce((a, x) => a + x[1], 0), old = hs.filter(([h]) => KB_OLD_HERO.has(h)).reduce((a, x) => a + x[1], 0);
      if (tot >= 2 && old / tot >= .75) { sc += 2; why.push('alte Kommandanten'); } else if (tot && old / tot >= .4) { sc += 1; why.push('teils alte Kommandanten'); }
      if (o.troops && o.troops < 250000) { sc += 1; why.push('kleiner Marsch'); }
      const known = v != null || o.sk != null || why.length; if (!known) return;
      T.set(k, { t: sc >= 3 ? 'farm' : sc <= 0 ? 'main' : 'mix', v: v ?? 0, sc, why }); });
    const f = (r) => T.get(String(r.enemy_player_id || r.enemy_name || '')) || null;
    anaTierCache = { src: kbRows, f }; return f;
  }
  function anaTierChip(x) { if (!x) return ''; const t = KB_TIER[x.t]; return `<span class="inline-flex items-center gap-0.5 rounded border border-ink-600 px-1 text-[10px] text-slate-300" title="${esc(t[2])} · ${esc(x.why.join(' · ') || '–')}${x.v ? ' · ' + dec(x.v, 1) + ' KP pro Einheit' : ''}">${t[0]} <span>${t[1]}</span></span>`; }
  // Online-Zeit aus dem Spiel-Log (Tabelle rok_play, Uploader v24) – nur PC-Client
  var kbPlay = { key: null, rows: null, loading: false, err: '' };
  function kbPlayLoad(ids) {
    const key = (ids || []).slice().sort().join(','); if (kbPlay.key === key && (kbPlay.rows || kbPlay.loading)) return;
    kbPlay = { key, rows: null, loading: true, err: '' };
    (async () => { try { const db = RokAuth.db?.(); if (!db) throw new Error('offline'); kbPlay.rows = await kbPages(() => { let q = db.from('rok_play').select('player_id,start_at,end_at,minutes,marches'); if (ids && ids.length) q = q.in('player_id', ids); return q.order('start_at', { ascending: false }).order('player_id'); }, 20000); }
      catch (e) { kbPlay.rows = []; kbPlay.err = /rok_play|relation|schema cache/i.test(e?.message || '') ? 'missing' : (e?.message || String(e)); }
      kbPlay.loading = false; if (R.view === 'battles') renderKampf(); })();
  }
  function anaOnline(st, mineAll) {
    const ids = st.acc ? [String(st.acc)] : [...kbMyIds()]; kbPlayLoad(ids);
    const box = (inner) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 mt-5"><h4 class="font-semibold text-slate-100">🖥️ <span>Online-Zeit</span> <span class="text-[11px] text-slate-500 font-normal">– aus dem Spiel-Log, nur PC-Client (nicht MuMu)</span></h4>${inner}</div>`;
    if (kbPlay.loading || !kbPlay.rows) return box('<div class="text-xs text-slate-500 py-2">Lädt …</div>');
    if (kbPlay.err === 'missing') return box('<div class="text-xs text-amber-300 py-2">Tabelle rok_play fehlt – SQL v24 ausführen und Uploader v24 laufen lassen.</div>');
    const S = kbPlay.rows.filter(r => r.start_at && kxInRange(r.start_at));
    if (!S.length) return box('<div class="text-xs text-slate-500 py-2">Noch keine Sitzungen im Zeitraum. Der Uploader v24 liest das Spiel-Log alle 10 Minuten.</div>');
    const day = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const D = new Map(); S.forEach(r => { const k = day(r.start_at), o = D.get(k) || { m: 0, n: 0, s: 0, kp: 0 }; o.m += +r.minutes || 0; o.n += +r.marches || 0; o.s++; D.set(k, o); });
    mineAll.forEach(r => { if (!kbIsPvp(r) || kbIsAoo(r)) return; const o = D.get(day(r.battle_start)); if (o) o.kp += +r.kill_points || 0; });
    const L = [...D.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-21), mx = Math.max(1, ...L.map(x => x[1].m));
    const totM = S.reduce((a, r) => a + (+r.minutes || 0), 0), totN = S.reduce((a, r) => a + (+r.marches || 0), 0), kpOn = L.reduce((a, x) => a + x[1].kp, 0), mOn = L.reduce((a, x) => a + x[1].m, 0);
    const hm = (m) => m >= 60 ? Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0') : Math.round(m) + ' min';
    const tile = (i, l, v, sub) => `<div class="rounded-lg border border-ink-700 p-2"><div class="text-[11px] text-slate-400">${i} <span>${l}</span></div><div class="text-lg font-bold text-slate-100 tabular-nums">${v}</div>${sub ? `<div class="text-[10px] text-slate-500">${sub}</div>` : ''}</div>`;
    return box(`<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 my-2">${tile('⏱️', 'Online gesamt', hm(totM), fmt(S.length) + ' <span>Sitzungen</span>')}${tile('📅', 'Pro Tag', hm(totM / Math.max(1, D.size)), fmt(D.size) + ' <span>Tage</span>')}
        ${tile('🏆', 'KP pro Online-Stunde', mOn ? short(kpOn / (mOn / 60)) : '–')}${tile('🏹', 'Märsche gesendet', fmt(totN), '<span>laut Spiel-Log</span>')}</div>
      <div class="flex items-end gap-px sm:gap-1 h-28 mt-3">${L.map(([k, o]) => `<div class="flex-1 min-w-0 flex flex-col items-center justify-end h-full" title="${k}: ${hm(o.m)} online · ${o.s} Sitzungen · ${o.n} Märsche · ${short(o.kp)} KP"><span class="text-[9px] text-slate-400 tabular-nums ${L.length > 14 ? 'max-sm:hidden' : ''}">${(o.m / 60).toFixed(1)}</span><div class="w-full rounded-t bg-sky-400/70" style="height:${Math.max(3, o.m / mx * 100)}%"></div></div>`).join('')}</div>
      <div class="flex gap-px sm:gap-1 mt-0.5">${L.map(([k], i) => `<span class="flex-1 min-w-0 overflow-visible whitespace-nowrap text-center text-[9px] text-slate-600 ${L.length > 10 && i % Math.ceil(L.length / 6) ? 'max-sm:invisible' : ''}">${k.slice(8)}.${k.slice(5, 7)}</span>`).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-1">Balken = Stunden online pro Tag · Mauszeiger = Details (KP, Märsche)</div>`);
  }
  function anaHours(list, col, label, sub) {   // 24 Balken (0–23 Uhr) + Hauptzeit (beste 3 Stunden)
    const hr = new Array(24).fill(0); list.forEach(r => { const t = Date.parse(r.battle_start); if (t) hr[new Date(t).getHours()]++; }); const mx = Math.max(1, ...hr);
    let best = -1, bi = 0; for (let i = 0; i < 24; i++) { const v = hr[i] + hr[(i + 1) % 24] + hr[(i + 2) % 24]; if (v > best) { best = v; bi = i; } }
    return `<div class="flex items-center gap-3 py-1.5 border-t border-ink-800/60 first:border-0"><div class="w-36 shrink-0"><div class="text-xs font-semibold text-slate-200 truncate" translate="no">${label}</div><div class="text-[10px] text-slate-500">${sub || ''}${list.length ? ` · <span>Hauptzeit</span> <b class="text-slate-300">${bi}–${(bi + 3) % 24} <span>Uhr</span></b>` : ''}</div></div>
      <div class="flex-1"><div class="flex items-end gap-0.5 h-10">${hr.map((v, i) => `<span title="${i}–${i + 1} Uhr: ${v}" class="flex-1 rounded-sm" style="height:${v ? Math.max(8, v / mx * 100) : 4}%;background:${v ? col : '#1e2533'}"></span>`).join('')}</div>
      <div class="flex text-[9px] text-slate-600 mt-0.5">${hr.map((_, i) => `<span class="flex-1 text-center">${i % 3 ? '' : i}</span>`).join('')}</div></div></div>`;
  }
  function anaEnemyPair(r) { return [r.enemy_hero1, r.enemy_hero2].filter(Boolean).join(' / ') || '–'; }
  function kbFoeBox(st, base) {   // 🎯 Meister Gewinn / Meister Verlust (aus Battles nach Analyse → Gegner verschoben)
      const m = new Map(); base.forEach(r => { const k = kbEnemyOf(r); if (!k) return; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
      const all = [...m.entries()].map(([k, rs]) => { const a = kbAgg(rs); return { k, n: new Set(rs.map(r => r.mail_id)).size, ...a, ekp: rs.reduce((x, r) => x + kbN(r.enemy_kill_points), 0), t: kbTrade(a), net: (a.eDead + a.eSev) - (a.sDead + a.sSev), last: Math.max(0, ...rs.map(r => Date.parse(r.battle_start || 0) || 0)) }; }).filter(o => o.t != null);
      const tv = (o) => o.t === Infinity ? 1e9 : o.t;
      // Meister Gewinn = von wem du insgesamt die meisten KP bekommen hast · Meister Verlust = wer insgesamt die meisten KP an dir gemacht hat
      const best = all.slice().sort((a, b) => b.kp - a.kp).slice(0, 6), worst = all.slice().sort((a, b) => b.ekp - a.ekp).filter(o => o.ekp > 0).slice(0, 6);
      const card = (o, i, good) => `<button type="button" data-kbenemygo="${esc(o.k)}" aria-pressed="${st.enemy === o.k}" class="w-full text-left rounded-xl border ${st.enemy === o.k ? 'border-gold-500/70 bg-gold-500/10' : 'border-ink-700 bg-ink-950/60'} hover:border-gold-500/50 p-3 transition">
            <div class="flex items-center gap-2"><span class="w-6 h-6 rounded-full grid place-items-center text-[11px] font-bold ${good ? 'bg-emerald-500/80' : 'bg-red-500/80'} text-ink-950">${i + 1}</span><span class="font-semibold text-slate-100 truncate" translate="no">${esc(o.k)}</span>${kbFoeIdOf(o.k) ? `<span role="button" tabindex="0" data-foe="${esc(kbFoeIdOf(o.k))}" title="Steckbrief öffnen" class="shrink-0 rounded-md border border-ink-600 hover:border-gold-500/60 px-1.5 text-xs">🔎</span>` : ''}<span class="ml-auto font-display text-lg tabular-nums ${tv(o) >= 1 ? 'text-emerald-300' : 'text-red-300'}">${o.t === Infinity ? '∞' : dec(o.t * 100, 0) + ' %'}</span></div>
            <div class="mt-1.5 flex gap-3 text-[11px] tabular-nums text-slate-400"><span>${fmt(o.n)}×</span>${good ? `<span class="text-gold-300">${short(o.kp)} KP</span>` : `<span class="text-red-300">−${short(o.ekp)} KP</span>`}<span class="${o.net >= 0 ? 'text-emerald-300' : 'text-red-300'}">${o.net >= 0 ? '+' : '−'}${short(Math.abs(o.net))} <span>Truppen</span></span><span>${o.last ? new Date(o.last).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : ''}</span></div></button>`;
      const col = (title, sub, list, good) => `<div><div class="text-sm font-semibold ${good ? 'text-emerald-300' : 'text-red-300'}">${title}</div><div class="text-[11px] text-slate-500 mb-2">${sub}</div>
          <div class="space-y-2">${list.length ? list.map((o, i) => card(o, i, good)).join('') : '<div class="rounded-xl border border-dashed border-ink-700 p-4 text-center text-xs text-slate-500">Noch keine Daten</div>'}</div></div>`;
      return `<section id="kbFoeBox" class="rounded-xl border border-ink-700 bg-ink-950/40 p-4 mb-3"><h2 class="font-display text-lg text-gold-300">🎯 Am häufigsten bekämpft</h2>
        <p class="text-xs text-slate-400 mb-3">Trade = Gegner (Tote + schwer verwundet) ÷ deine eigenen. „Truppen“ = was du mehr (+) oder weniger (−) ausgeteilt als eingesteckt hast. Antippen öffnet Battles mit nur den Kämpfen gegen diesen Spieler.</p>
        <div class="grid md:grid-cols-2 gap-4">${col('💚 Meister Gewinn', 'Von wem du insgesamt die meisten KP bekommen hast', best, true)}${col('💔 Meister Verlust', 'Wer insgesamt die meisten KP an dir gemacht hat', worst, false)}</div></section>`;
  }
  function anaHtml(st, top, mode, extra) {
    extra = extra || {};
    try { ANA_CAMPS = anaCampsFor(hmMap(hmCfg(st)).k); } catch { ANA_CAMPS = ANA_CAMPS_DEF; }
    const CX = kbCampNow();
    const ACH = mode === 'ach', tierOf = anaTierOf(), rows0 = anaRows(st), tf = ACH ? '' : st.anaTier || '', rows = tf ? rows0.filter(r => (tierOf(r)?.t || 'unk') === tf) : rows0, tab = ACH ? 'perf' : (st.anaTab === 'perf' ? 'rec' : st.anaTab === 'farm' ? 'nem' : st.anaTab) || 'nem', th = 'py-1.5 pr-3 text-[11px] font-medium text-slate-500', td = 'py-1.5 pr-3 tabular-nums';
    const kptC = (v) => v == null ? 'text-slate-400' : v >= 1 ? 'text-emerald-300' : 'text-red-300';
    const tabs = [['nem', '🎯', 'Gegner'], ['march', '🛡️', 'Märsche'], ['day', '📅', 'Pro Tag'], ['ally', '👑', 'Königreiche'], ['time', '🕒', 'Aktive Zeiten'], ['match', '⚔️', 'Matchups'], ['troop', '🪖', 'Truppen'], ['rec', '📈', 'Rekorde']];   // Märsche + Pro Tag kommen aus Battles (12/2026)
    let body = '';
    if (tab === 'march' || tab === 'day') body = (tab === 'march' ? kbMarchCheckHtml(rows.filter(r => !kbPilotRow(r))) : '') + (extra[tab] || '') || '<div class="text-sm text-slate-500 py-6 text-center">Keine PvP-Kämpfe im Zeitraum.</div>';
    else if (!rows.length && tab !== 'farm') body = '<div class="text-sm text-slate-500 py-6 text-center">Keine PvP-Kämpfe im Zeitraum.</div>';
    else if (tab === 'nem') {   // Nemesis, leichte Ziele, Finger weg
      const M = new Map(); rows.forEach(r => { const k = String(r.enemy_player_id || r.enemy_name); const o = M.get(k) || { id: r.enemy_player_id, name: r.enemy_name, ally: r.enemy_alliance, kd: anaKdOf()(r), tier: tierOf(r), rows: [] }; o.rows.push(r); M.set(k, o); });
      const mn = +st.anaMin || 5, L = [...M.values()].map(o => ({ ...o, w: anaSum(o.rows) })).filter(o => o.name && o.w.n >= mn);
      const minSel = `<div class="flex flex-wrap items-center gap-1.5 mb-3 text-xs"><span class="text-slate-400">📏 <span>Gegner erst ab</span></span><div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${[1, 3, 5, 10, 20, 50].map(v => `<button type="button" data-anamin="${v}" aria-pressed="${v === mn}" class="seg-btn rounded-lg px-2 py-0.5 font-semibold">${v}</button>`).join('')}</div><span class="text-slate-400"><span>Kämpfen</span> · ${fmt(L.length)} <span>Gegner</span> · <span>weniger Kämpfe sagen wenig aus</span></span></div>`;
      const tbl = (title, sub, list, col) => `<div class="rounded-xl border ${col} bg-ink-950/60 p-3"><div class="font-semibold text-slate-100">${title}</div><div class="text-[11px] text-slate-500 mb-2">${sub}</div>
        <table class="w-full text-xs"><thead><tr><th class="${th} text-left">Gegner</th><th class="${th} text-right">Kämpfe</th><th class="${th} text-right">🏆 KP</th><th class="${th} text-right">🗡️ Gegner-KP</th><th class="${th} text-right">🔁 KP-Trade</th></tr></thead><tbody>
        ${list.slice(0, 10).map(o => `<tr class="border-t border-ink-800/60"><td class="py-1.5 pr-3"><button type="button" ${o.id ? `data-foe="${esc(o.id)}"` : ''} title="Steckbrief öffnen" class="text-left text-red-200 hover:text-gold-200 underline decoration-dotted underline-offset-2" translate="no">${o.ally ? '[' + esc(o.ally) + '] ' : ''}${esc(o.name)}</button>${o.kd ? ` <span class="text-[10px] text-slate-500">${anaKd(o.kd)}</span>` : ''} ${anaTierChip(o.tier)}</td><td class="${td} text-right">${fmt(o.w.n)}</td><td class="${td} text-right text-gold-200">${short(o.w.kp)}</td><td class="${td} text-right text-red-200">${short(o.w.ekp)}</td><td class="${td} text-right ${kptC(o.w.kpt)}">${hmKptTxt(o.w.kpt)}</td></tr>`).join('') || '<tr><td class="py-2 text-slate-500" colspan="5">–</td></tr>'}</tbody></table></div>`;
      const min = () => true;
      body = kbFoeBox(st, rows) + minSel + `<div class="grid lg:grid-cols-3 gap-3">
        ${tbl('😈 Nemesis', 'Wer dir die meisten KP abgenommen hat', [...L].sort((a, b) => b.w.ekp - a.w.ekp), 'border-red-500/40')}
        ${tbl('🍗 Leichte Ziele', 'Bester KP-Trade', L.filter(min).sort((a, b) => (b.w.kpt === Infinity ? 1e9 : b.w.kpt || 0) - (a.w.kpt === Infinity ? 1e9 : a.w.kpt || 0)), 'border-emerald-500/40')}
        ${tbl('⛔ Finger weg', 'Schlechtester KP-Trade', L.filter(min).sort((a, b) => (a.w.kpt ?? 0) - (b.w.kpt ?? 0)), 'border-amber-500/40')}</div>`;
      body += extra.enemy || '';
    } else if (tab === 'ally' || tab === 'time') {   // Königreiche (ohne unbekannte) · Aktive Zeiten gegenüber den Königreichen
      const kdOf = anaKdOf(), M = new Map(); rows.forEach(r => { const k = kdOf(r); if (!k) return; const o = M.get(k) || { kd: k, rows: [], pl: new Set(), pt: new Map() }; o.rows.push(r); const pk = r.enemy_player_id || r.enemy_name; o.pl.add(pk); o.pt.set(pk, tierOf(r)?.t || 'unk'); M.set(k, o); });
      const cf = +st.anaCampF || 0, LA = [...M.values()].map(o => ({ ...o, w: anaSum(o.rows), camp: anaCampOf(o.kd, CX), mains: [...o.pt.values()].filter(x => x === 'main').length })).sort((a, b) => b.w.n - a.w.n), L0 = LA.filter(o => o.camp.real || !CX), L = cf ? L0.filter(o => o.camp.c === cf) : L0, mx = Math.max(1, ...L.map(o => o.w.n));
      const campsUsed = ANA_CAMPS.map((_, i) => i + 1).filter(i => L0.some(o => o.camp.c === i)), cc = CX ? { my: CX.my, m: CX.K } : null;
      const campBar = `<div class="flex flex-wrap items-center gap-1.5 mb-3 text-xs"><span class="text-slate-400">🏕️ Camp</span><div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700"><button type="button" data-anacampf="0" aria-pressed="${!cf}" class="seg-btn rounded-lg px-2 py-0.5 font-semibold"><span>Alle</span></button>${ANA_CAMPS.map((_, j) => j + 1).map(i => `<button type="button" data-anacampf="${i}" aria-pressed="${cf === i}" class="seg-btn rounded-lg px-2 py-0.5 font-semibold ${campsUsed.includes(i) ? '' : 'opacity-40'}" translate="no">${anaCampName(i)}</button>`).join('')}</div>
        <span class="text-[11px] text-slate-500"><span>Automatisch erkannt (gemeinsame Allianzen + Ort der Kämpfe), gilt nur für dieses KvK</span></span>${CX ? `<label class="inline-flex items-center gap-1 ml-auto text-[11px] text-slate-400">🏠 <span>Dein Camp</span><select data-campme class="bg-ink-950 border border-ink-700 rounded-lg px-1 py-0.5 text-slate-200"><option value="auto">${CX.myAuto && CX.my ? '↺ ' + anaCampName(CX.my) : '↺ –'}</option>${ANA_CAMPS.slice(0, CX.nC).map((_, i) => `<option value="${i + 1}" ${!CX.myAuto && CX.my === i + 1 ? 'selected' : ''}>${anaCampName(i + 1)}</option>`).join('')}</select></label>` : ''}</div>${kbCampAsk(CX)}`;
      const campSel = (o) => `<select data-anacamp="${o.kd}" class="bg-ink-950 border ${o.camp.auto ? 'border-ink-700' : 'border-gold-500/50'} rounded-lg px-1 py-0.5 text-[11px] text-slate-200" title="${o.camp.auto ? (o.camp.guess ? 'vermutet – Ort der Kämpfe nicht ganz eindeutig' : 'automatisch erkannt') : 'von Hand'}"><option value="auto">${o.camp.auto && o.camp.c ? '↺ ' + anaCampName(o.camp.c) + (o.camp.guess ? ' ?' : '') : '–'}</option>${[0, ...ANA_CAMPS.map((_, i) => i + 1)].map(i => `<option value="${i}" ${!o.camp.auto && o.camp.c === i ? 'selected' : ''}>${i ? anaCampName(i) : '✕ kein Camp'}</option>`).join('')}</select>`;
      if (!L.length) body = (L0.length ? campBar : '') + '<div class="text-sm text-slate-500 py-6 text-center">Keine Kämpfe mit bekanntem Königreich im Zeitraum.</div>';
      else if (tab === 'ally') {
        const campSum = campsUsed.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-3">${campsUsed.map(i => { const K = L0.filter(o => o.camp.c === i), w = anaSum(K.flatMap(o => o.rows)), C = anaCampC(i);
          return `<button type="button" data-anacampf="${cf === i ? 0 : i}" class="text-left rounded-xl border p-2.5" style="border-color:${C.c}66;background:${C.c}12"><div class="font-semibold text-sm" style="color:${C.c}" translate="no">${anaCampName(i)} ${cc && cc.my === i ? '<span class="text-[10px] text-gold-300">(<span>dein Camp</span>)</span>' : ''}</div><div class="text-[11px] text-slate-400">${fmt(K.length)} <span>Königreiche</span> · ${fmt(K.reduce((a, o) => a + o.pl.size, 0))} <span>Spieler</span> · ${fmt(w.n)} <span>Kämpfe</span></div><div class="text-xs mt-0.5"><span class="text-gold-200">🏆 ${short(w.kp)}</span> · <span class="text-sky-200">🎖️ ${short(w.acc)}</span> · <span class="${kptC(w.kpt)}">🔁 ${hmKptTxt(w.kpt)}</span></div></button>`; }).join('')}</div>` : '';
        body = campBar + campSum + `<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr><th class="${th} text-left">Königreich</th><th class="${th} text-left">Camp</th><th class="${th} text-right">Spieler</th><th class="${th} text-right" title="wahrscheinlich Main-Accounts (Name, T5, Skills, Kommandanten)">🐋 <span>davon Main</span></th><th class="${th} text-right">Kämpfe</th><th class="${th} text-right">🏆 KP</th><th class="${th} text-right">🎖️ <span>Verdienst</span></th><th class="${th} text-right">🗡️ Gegner-KP</th><th class="${th} text-right">🔁 KP-Trade</th><th class="${th} text-right">⚖️ Trade</th></tr></thead><tbody>
        ${L.map(o => `<tr class="border-t border-ink-800/60"><td class="py-2 pr-3"><div class="font-bold text-red-200" translate="no">👑 #${o.kd}</div><div class="h-1 rounded bg-ink-800 mt-1 w-32"><div class="h-1 rounded bg-red-400/70" style="width:${o.w.n / mx * 100}%"></div></div></td>
          <td class="py-2 pr-2">${campSel(o)}</td><td class="${td} text-right">${fmt(o.pl.size)}</td><td class="${td} text-right text-sky-200 whitespace-nowrap">${fmt(o.mains)} <span class="text-[10px] text-slate-500">(${Math.round(o.mains / Math.max(1, o.pl.size) * 100)} %)</span></td><td class="${td} text-right">${fmt(o.w.n)}</td><td class="${td} text-right text-gold-200">${short(o.w.kp)}</td><td class="${td} text-right text-sky-200">${short(o.w.acc)}</td><td class="${td} text-right text-red-200">${short(o.w.ekp)}</td><td class="${td} text-right font-semibold ${kptC(o.w.kpt)}">${hmKptTxt(o.w.kpt)}</td><td class="${td} text-right ${kptC(o.w.trade)}">${hmTradeTxt(o.w.trade)}</td></tr>`).join('')}</tbody></table></div>${kbCampAccHtml(CX)}`;
      } else {
        const mineAll = (kbRows || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.battle_start));
        const hrOf = (r) => r._h ?? (r._h = r.battle_start ? new Date(Date.parse(r.battle_start)).getHours() : -1), hrs = (list) => { const h = new Array(24).fill(0); list.forEach(r => { const x = hrOf(r); if (x >= 0) h[x]++; }); return h; };   // Stunde je Kampf nur einmal ausrechnen
        const peak = (h) => { let best = -1, bi = 0; for (let i = 0; i < 24; i++) { const v = h[i] + h[(i + 1) % 24] + h[(i + 2) % 24]; if (v > best) { best = v; bi = i; } } return best > 0 ? `${bi}–${(bi + 3) % 24}` : '–'; };
        const BL = [[0, 6, '🌙', 'Nacht', '0–6'], [6, 12, '🌅', 'Morgen', '6–12'], [12, 18, '☀️', 'Mittag', '12–18'], [18, 24, '🌆', 'Abend', '18–24']];
        const strip = (h, rgb) => { const m = Math.max(1, ...h); return `<div class="flex gap-px">${h.map((v, i) => `<span title="${i}–${i + 1} Uhr: ${v}" class="w-3.5 h-6 rounded-sm" style="background:${v ? `rgba(${rgb},${.15 + v / m * .85})` : '#151b26'}"></span>`).join('')}</div>`; };
        const myH = hrs(mineAll);
        const by = st.anaBy === 'kd' || !campsUsed.length ? 'kd' : 'camp', n0 = mineAll.length;
        const groups = by === 'camp' ? campsUsed.map(i => ({ l: anaCampName(i), rows: L0.filter(o => o.camp.c === i).flatMap(o => o.rows), rgb: anaCampC(i).rgb, c: anaCampC(i).c, sub: L0.filter(o => o.camp.c === i).map(o => '#' + o.kd).join(' ') }))
          : L.slice(0, 15).map(o => ({ l: '👑 #' + o.kd, rows: o.rows, rgb: o.camp.c ? anaCampC(o.camp.c).rgb : '248,113,113', c: o.camp.c ? anaCampC(o.camp.c).c : '#f87171', sub: o.camp.c ? anaCampName(o.camp.c) : '' }));
        const row = (g, isMe) => { const h = hrs(g.rows), n = g.rows.length;
          return `<tr class="border-t border-ink-800/60 ${isMe ? 'bg-gold-500/5' : ''}"><td class="py-2 pr-3 whitespace-nowrap"><div class="font-bold" style="color:${isMe ? '#fde68a' : g.c}" translate="no">${g.l}</div>${g.sub ? `<div class="text-[10px] text-slate-500 max-w-[11rem] truncate" translate="no">${esc(g.sub)}</div>` : ''}</td><td class="py-2 pr-3">${strip(h, isMe ? '245,197,66' : g.rgb)}</td><td class="${td} text-right whitespace-nowrap"><b>${peak(h)}</b> <span class="text-[10px] text-slate-500">Uhr</span></td>
            ${BL.map(([a, b]) => { const c = g.rows.filter(r => { const x = hrOf(r); return x >= a && x < b; }).length, pct = n ? Math.round(c / n * 100) : 0;
              return `<td class="py-2 px-1.5 text-center tabular-nums"><div class="text-xs ${pct >= 35 ? 'text-slate-100 font-bold' : 'text-slate-400'}">${pct} %</div></td>`; }).join('')}<td class="${td} text-right text-slate-400">${fmt(n)}</td></tr>`; };
        // 📅 Verlauf: Kämpfe pro Tag, gestapelt nach Camp/Königreich – darunter du
        const dayK = (r) => (r.battle_start || '').slice(0, 10), DS = [...new Set([...mineAll, ...groups.flatMap(g => g.rows)].map(dayK).filter(Boolean))].sort().slice(-31);
        const per = groups.map(g => { const m = new Map(); g.rows.forEach(r => { const d = dayK(r); m.set(d, (m.get(d) || 0) + 1); }); return m; }), myD = new Map(); mineAll.forEach(r => { const d = dayK(r); myD.set(d, (myD.get(d) || 0) + 1); });
        const dMax = Math.max(1, ...DS.map(d => per.reduce((a, m) => a + (m.get(d) || 0), 0))), mMax = Math.max(1, ...DS.map(d => myD.get(d) || 0));
        const tl = DS.length ? `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">📅 <span>Verlauf</span> <span class="text-[11px] text-slate-500 font-normal">– <span>Kämpfe pro Tag gegen</span> ${by === 'camp' ? '<span>die Camps</span>' : '<span>die Königreiche</span>'} · <span>gelb = deine Kämpfe</span></span></h4>
          <div class="flex items-end gap-1 h-36 border-b border-ink-700">${DS.map(d => `<div class="flex-1 flex flex-col justify-end h-full" title="${d}: ${groups.map((g, i) => g.l.replace(/<[^>]+>/g, '') + ' ' + (per[i].get(d) || 0)).join(' · ')}">${groups.map((g, i) => { const v = per[i].get(d) || 0; return v ? `<div style="height:${v / dMax * 100}%;background:${g.c};opacity:.75"></div>` : ''; }).join('')}</div>`).join('')}</div>
          <div class="flex items-start gap-1 h-8 mt-0.5">${DS.map(d => `<div class="flex-1"><div class="rounded-b bg-gold-400/80" style="height:${(myD.get(d) || 0) / mMax * 28}px"></div></div>`).join('')}</div>
          <div class="flex gap-1">${DS.map((d, i) => `<span class="flex-1 text-center text-[9px] text-slate-600">${i % Math.ceil(DS.length / 12) ? '' : d.slice(8, 10) + '.' + d.slice(5, 7)}</span>`).join('')}</div>
          <div class="flex flex-wrap gap-3 mt-1 text-[11px]">${groups.map(g => `<span class="inline-flex items-center gap-1" translate="no"><span class="w-2.5 h-2.5 rounded-sm" style="background:${g.c}"></span>${g.l}</span>`).join('')}</div>` : '';
        body = `${campBar}<div class="flex flex-wrap items-center gap-2 mb-2 text-xs"><div class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700"><button type="button" data-anaby="camp" aria-pressed="${by === 'camp'}" class="seg-btn rounded-lg px-2 py-0.5 font-semibold ${campsUsed.length ? '' : 'opacity-40'}">🏕️ <span>Nach Camp</span></button><button type="button" data-anaby="kd" aria-pressed="${by === 'kd'}" class="seg-btn rounded-lg px-2 py-0.5 font-semibold">👑 <span>Nach Königreich</span></button></div>
          <span class="text-[11px] text-slate-500">Wann gekämpft wird – deine Zeit (0–23 Uhr). Je heller das Kästchen, desto mehr Kämpfe in der Stunde.</span></div>
          <div class="overflow-x-auto"><table class="text-sm"><thead><tr><th class="${th} text-left">${by === 'camp' ? 'Camp' : 'Königreich'}</th><th class="${th} text-left"><div class="flex gap-px">${myH.map((_, i) => `<span class="w-3.5 text-center text-[9px]">${i % 3 ? '' : i}</span>`).join('')}</div></th><th class="${th} text-right">Hauptzeit</th>${BL.map(x => `<th class="px-1.5 text-center text-[11px] font-medium text-slate-500 whitespace-nowrap">${x[2]} <span>${x[3]}</span><div class="text-[9px] text-slate-600">${x[4]}</div></th>`).join('')}<th class="${th} text-right">Kämpfe</th></tr></thead>
          <tbody>${row({ l: '🙋 Du', rows: mineAll }, true)}${groups.map(g => row(g)).join('')}</tbody></table></div>${tl}${anaOnline(st, mineAll)}${(() => { const HP = hmPanelsGet(st); return `<div class="mt-5"><h4 class="font-semibold text-slate-100 mb-1 text-base">🪟 <span>Gegner-Märsche, Buff-Rechner &amp; Trade-Verlauf</span> <span class="text-[11px] text-slate-500 font-normal">– <span>Zeitraum wie in der Heatmap</span></span></h4>${HP.field}${HP.tc}</div>`; })()}`;
      }
    } else if (tab === 'match') {   // dein Marsch gegen ihre Paare + Gegner-Meta
      const mine = [...new Set(rows.map(kbMarchOf))].map(k => [k, rows.filter(r => kbMarchOf(r) === k).length]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
      const ep = new Map(); rows.forEach(r => { const k = anaEnemyPair(r); const o = ep.get(k) || []; o.push(r); ep.set(k, o); });
      const meta = [...ep.entries()].map(([k, v]) => { const c = {}; v.forEach(r => { const t = kbTT(r, 'enemy'); if (t) c[t] = (c[t] || 0) + 1; }); return { k, w: anaSum(v), t: Object.keys(c).sort((a, b) => c[b] - c[a])[0] }; }).sort((a, b) => b.w.n - a.w.n);
      const cols = meta.slice(0, 8).map(x => x.k), ttOf = (k, side) => { const c = {}; rows.filter(r => (side === 'self' ? kbMarchOf(r) : anaEnemyPair(r)) === k).forEach(r => { const t = kbTT(r, side); if (t) c[t] = (c[t] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; };
      const bg = (w) => { const v = w.kpt === Infinity ? 9 : w.kpt || 0; return v >= 1 ? `rgba(16,185,129,${Math.min(.6, .15 + (v - 1) * .2)})` : `rgba(239,68,68,${Math.min(.6, .15 + (1 - v) * .5)})`; };
      const cell = (a, b) => { const w = anaSum(rows.filter(r => kbMarchOf(r) === a && anaEnemyPair(r) === b)); if (!w.n) return '<td class="py-1 px-1 text-center text-slate-700">·</td>';
        return `<td class="py-1.5 px-1 text-center tabular-nums rounded-md" style="background:${bg(w)}" title="${esc(a)} gegen ${esc(b)}: ${w.n} Kämpfe · deine KP ${short(w.kp)} · ihre KP an dir ${short(w.ekp)}"><b class="text-sm">${hmKptTxt(w.kpt)}</b><div class="text-[9px] text-slate-200/70">${w.n} <span>Kämpfe</span></div></td>`; };
      const head = (k, side) => `<div class="flex flex-col items-center gap-0.5 w-24"><span class="flex gap-0.5">${hmHeroes(k)}</span><span class="text-[10px] leading-tight text-slate-300 text-center" translate="no">${esc(k).replace(' / ', '<br>')}</span>${kbTTChip(ttOf(k, side))}</div>`;
      // Beste Konter: gegen jedes häufige Gegner-Paar dein bester Marsch (ab 3 Kämpfen)
      const tips = meta.slice(0, 8).map(x => { const best = mine.map(a => ({ a, w: anaSum(rows.filter(r => kbMarchOf(r) === a && anaEnemyPair(r) === x.k)) })).filter(o => o.w.n >= 3).sort((p, q) => (q.w.kpt === Infinity ? 1e9 : q.w.kpt || 0) - (p.w.kpt === Infinity ? 1e9 : p.w.kpt || 0))[0]; return best ? { e: x.k, ...best } : null; }).filter(Boolean);
      body = `<div class="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3 mb-3 text-xs text-slate-300 grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div>🙋 <b>Zeilen</b> = <span>deine Märsche</span></div><div>😈 <b>Spalten</b> = <span>Gegner-Paare (die häufigsten)</span></div>
          <div>🔁 <b>Zahl</b> = <span>KP-Trade: deine KP für 1 KP, die der Gegner an dir macht</span></div>
          <div class="flex items-center gap-1.5"><span class="inline-block w-4 h-4 rounded" style="background:rgba(16,185,129,.5)"></span><span>du gewinnst</span> <span class="inline-block w-4 h-4 rounded ml-2" style="background:rgba(239,68,68,.5)"></span><span>du verlierst</span> · ∞ = <span>keine KP an dir</span></div></div>
        <div class="overflow-x-auto"><table class="text-xs border-separate border-spacing-1"><thead><tr><th class="text-left align-bottom p-1"><div class="text-[11px] text-slate-400 leading-tight">🙋 <span>Dein Marsch</span> ↓<br>😈 <span>Gegner</span> →</div></th>${cols.map(c => `<th class="p-1 align-bottom">${head(c, 'enemy')}</th>`).join('')}</tr></thead>
        <tbody>${mine.map(a => `<tr><th class="pr-2 text-left" style="min-width:8.5rem"><div class="flex max-sm:flex-col items-center max-sm:items-start gap-1.5"><span class="flex gap-0.5 shrink-0">${hmHeroes(a)}</span><div><div class="text-[11px] leading-tight text-slate-200" translate="no">${esc(a).replace(' / ', '<br>')}</div>${kbTTChip(ttOf(a, 'self'))}</div></div></th>${cols.map(b => cell(a, b)).join('')}</tr>`).join('')}</tbody></table></div>
        ${tips.length ? `<h4 class="font-semibold text-slate-200 mt-5 mb-1">💡 <span>Bester Konter</span> <span class="text-[11px] text-slate-500 font-normal">– dein Marsch mit dem besten KP-Trade gegen jedes Paar (ab 3 Kämpfen)</span></h4>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">${tips.map(t => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-2.5"><div class="flex items-center gap-1.5"><span class="flex gap-0.5">${hmHeroes(t.e)}</span><span class="text-[10px] text-red-200 truncate" translate="no">${esc(t.e)}</span></div>
          <div class="text-[10px] text-slate-500 my-1">↓ <span>nimm</span></div><div class="flex items-center gap-1.5"><span class="flex gap-0.5">${hmHeroes(t.a)}</span><span class="text-[10px] text-gold-200 truncate" translate="no">${esc(t.a)}</span></div>
          <div class="text-[11px] mt-1"><b class="${kptC(t.w.kpt)}">🔁 ${hmKptTxt(t.w.kpt)}</b> <span class="text-slate-500">· ${fmt(t.w.n)} <span>Kämpfe</span></span></div></div>`).join('')}</div>` : ''}
        <h4 class="font-semibold text-slate-200 mt-5 mb-1">👁️ Gegner-Meta <span class="text-[11px] text-slate-500 font-normal">– welche Paare am häufigsten gegen dich laufen</span></h4>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${meta.slice(0, 12).map(x => `<div class="flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-950/60 p-2"><span class="flex gap-0.5">${hmHeroes(x.k)}</span><div class="min-w-0 flex-1"><div class="text-xs text-slate-200 truncate"><span translate="no">${esc(x.k)}</span> ${kbTTChip(x.t)}</div><div class="text-[11px] text-slate-400">${fmt(x.w.n)}× · 🗡️ ${short(x.w.ekp)} · <span class="${kptC(x.w.kpt)}">🔁 ${hmKptTxt(x.w.kpt)}</span></div></div></div>`).join('')}</div>`;
    } else if (tab === 'troop') {   // Truppentyp gegen Truppentyp (geschätzt)
      const T4 = ['inf', 'cav', 'arch', 'siege'], known = rows.filter(r => kbTT(r, 'self') && kbTT(r, 'enemy'));
      const cell = (a, b) => { const w = anaSum(known.filter(r => kbTT(r, 'self') === a && kbTT(r, 'enemy') === b)); if (!w.n) return '<td class="py-2 px-2 text-center text-slate-700">·</td>';
        const v = w.kpt === Infinity ? 9 : w.kpt || 0, bg = v >= 1 ? `rgba(16,185,129,${Math.min(.6, .15 + (v - 1) * .2)})` : `rgba(239,68,68,${Math.min(.6, .15 + (1 - v) * .5)})`;
        return `<td class="py-2 px-2 text-center tabular-nums" style="background:${bg}" title="${w.n} Kämpfe · ${short(w.kp)} KP gegen ${short(w.ekp)} · Trade ${hmTradeTxt(w.trade)}"><b>${hmKptTxt(w.kpt).replace(' : 1', '')}</b><div class="text-[10px] text-slate-300/70">${w.n}× · ${hmTradeTxt(w.trade)}</div></td>`; };
      const card = (side, title) => `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="font-semibold text-slate-100 mb-2">${title}</div><div class="grid grid-cols-2 gap-2">${T4.map(t => { const L = rows.filter(r => kbTT(r, side) === t), w = anaSum(L);
        return `<div class="rounded-lg border border-ink-700 p-2"><div class="text-sm">${KB_TT[t][0]} <span>${KB_TT[t][1]}</span></div><div class="text-[11px] text-slate-400">${fmt(w.n)} <span>Kämpfe</span> · ${rows.length ? Math.round(w.n / rows.length * 100) : 0} %</div><div class="text-[11px]"><span class="text-gold-200">🏆 ${short(w.kp)}</span> · <span class="${kptC(w.kpt)}">🔁 ${w.n ? hmKptTxt(w.kpt) : '–'}</span></div></div>`; }).join('')}</div>
        <div class="text-[10px] text-slate-500 mt-1">${fmt(rows.filter(r => !kbTT(r, side)).length)} <span>Kämpfe ohne erkennbaren Typ</span></div></div>`;
      body = `<div class="text-[11px] text-slate-500 mb-2">Truppentyp geschätzt: Rüstung Pincer = Infanterie, Wedge = Bogen, Delta = Kavallerie, V-Formation = Belagerung – sonst nach Hauptkommandant.${kbFmCols ? '' : ' <span class="text-amber-300">Formation noch nicht in der Datenbank (SQL v20 + Uploader v20) – nur nach Kommandant.</span>'}</div>
        <div class="grid lg:grid-cols-2 gap-3 mb-4">${card('self', '🙋 Deine Truppen')}${card('enemy', '😈 Gegner-Truppen')}</div>
        <h4 class="font-semibold text-slate-200 mb-1">⚔️ Typ gegen Typ <span class="text-[11px] text-slate-500 font-normal">– Zeile = du, Spalte = Gegner · Zahl = KP-Trade</span></h4>
        <div class="overflow-x-auto"><table class="text-xs border-separate border-spacing-1"><thead><tr><th></th>${T4.map(t => `<th class="px-2 text-slate-300 font-medium">${KB_TT[t][0]} <span>${KB_TT[t][1]}</span></th>`).join('')}</tr></thead>
        <tbody>${T4.map(a => `<tr><th class="pr-2 text-left text-slate-300 font-medium whitespace-nowrap">${KB_TT[a][0]} <span>${KB_TT[a][1]}</span></th>${T4.map(b => cell(a, b)).join('')}</tr>`).join('')}</tbody></table></div>`;
    } else if (tab === 'perf' || tab === 'rec') {   // rec = Überblick + Rekorde (Analyse) · perf = Ziele + Abzeichen (eigener Reiter Achievements)
      const R = rows.filter(r => !kbPilotRow(r)).sort((a, b) => Date.parse(a.battle_start) - Date.parse(b.battle_start)), T = R.map(r => Date.parse(r.battle_start));   // ohne Pilot-Kämpfe
      const B = [[0, 15, '0–15 min'], [15, 30, '15–30 min'], [30, 60, '30–60 min'], [60, 120, '1–2 h'], [120, 1e9, '> 2 h']].map(b => ({ b, rows: [] }));
      let s0 = null, last = -1e15; R.forEach((r, i) => { const t = T[i]; if (t - last > 45 * 6e4) s0 = t; last = t; const m = (t - s0) / 6e4; B.find(x => m >= x.b[0] && m < x.b[1]).rows.push(r); });
      const fat = B.map(x => ({ l: x.b[2], w: anaSum(x.rows) }));
      // Rekorde
      let best10 = 0, bi = 0, fast = null; for (let i = 0, j = 0, sum = 0; i < R.length; i++) { sum += +R[i].kill_points || 0; while (T[i] - T[j] > 10 * 6e4) { sum -= +R[j].kill_points || 0; j++; } if (sum > best10) { best10 = sum; bi = T[i]; } }
      for (let i = 0, j = 0, sum = 0; i < R.length; i++) { sum += +R[i].kill_points || 0; while (sum - (+R[j].kill_points || 0) >= 1e7 && j < i) { sum -= +R[j].kill_points || 0; j++; } if (sum >= 1e7) { const d = T[i] - T[j]; if (fast == null || d < fast.d) fast = { d, t: T[j] }; } }
      const S = new Map(); R.forEach(r => { const k = String(r.parent_id || r.mail_id); S.set(k, (S.get(k) || 0) + (+r.kill_points || 0)); }); const bigS = [...S.values()].reduce((a, b) => Math.max(a, b), 0);
      let run = 0, bestRun = 0; R.forEach(r => { if (+r.self_dead > 0) run = 0; else { run++; bestRun = Math.max(bestRun, run); } });
      const days = new Map(); R.forEach((r, i) => { const d = new Date(T[i]).toLocaleDateString('de-DE'); days.set(d, (days.get(d) || 0) + (+r.kill_points || 0)); }); const bestDay = [...days.entries()].sort((a, b) => b[1] - a[1])[0];
      const accD = new Map(); rows.forEach(r => { const d = new Date(Date.parse(r.battle_start)).toLocaleDateString('de-DE'); accD.set(d, (accD.get(d) || 0) + (+r.acclaim || 0)); }); const bestAcc = [...accD.entries()].sort((a, b) => b[1] - a[1])[0], totAcc = rows.reduce((a, r) => a + (+r.acclaim || 0), 0), bigAcc = rows.reduce((a, r) => Math.max(a, +r.acclaim || 0), 0);   // 🎖️ Verdienst (inkl. Pilot/Rally)
      const tot = anaSum(R);
      // 5.2–5.4 neue Rekorde: größter Rally-Bericht · längste aktive Kampfzeit · Bericht mit den meisten Spielern
      const RL = (kxRally || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && r.is_pvp && kxInRange(r.battle_start)), bigRally = RL.reduce((a, r) => (+r.group_kill_points || 0) > (+a?.group_kill_points || 0) ? r : a, null);
      let ses = null; { let a0 = null, l0 = -1e15; T.forEach(t => { if (t - l0 > 45 * 6e4) a0 = t; l0 = t; if (a0 != null && (!ses || t - a0 > ses.d)) ses = { d: t - a0, a: a0 }; }); }
      const PL = new Map(); R.forEach(r => { const k = String(r.parent_id || r.mail_id), o = PL.get(k) || PL.set(k, { s: new Set(), t: Date.parse(r.battle_start) }).get(k); o.s.add(String(r.enemy_player_id || r.enemy_name || r.opponent_id)); });
      const bigRep = [...PL.values()].sort((a, b) => b.s.size - a.s.size)[0];
      const hcfg = hmCfg(st), ks = hmStart(hcfg), kA = ks ? Date.parse(ks + 'T00:00:00Z') : null, dEl = kA ? Math.max(1, (Date.now() - kA) / 864e5) : null, kvkKp = kA ? R.filter((r, i) => T[i] >= kA).reduce((a, r) => a + (+r.kill_points || 0), 0) : 0, proj = dEl && dEl < 50 ? kvkKp / dEl * 50 : null;
      const rec = (i, l, v, sub) => `<div class="rounded-xl border border-gold-500/30 bg-ink-950/60 p-3"><div class="text-[11px] text-slate-400">${i} ${l}</div><div class="text-xl font-bold text-gold-200 tabular-nums">${v}</div><div class="text-[10px] text-slate-500">${sub || ''}</div></div>`;
      const MR = (kbRows || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kbIsPvp(r) && !kbIsAoo(r) && !kbPilotRow(r) && kxInRange(r.battle_start));   // inkl. Rally/Garnison, ohne Pilot
      const mKp = MR.reduce((a, r) => a + (+r.kill_points || 0), 0), mAc = MR.reduce((a, r) => a + (+r.acclaim || 0), 0), mN = MR.length;
      const accSteps = [1e6, 5e6, 1e7, 2e7, 3e7, 5e7, 1e8];
      const kpSteps = [4e8, 6e8, 8e8, 1e9, 2e9, 3e9, 5e9];
      const ALLr = (kbRows || []).filter(r => kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kxInRange(r.battle_start)), BADGES = kbBadges(R, MR, ALLr);
      const badgeHtml = BADGES.map(b => { const { ic, d, v, steps, f, lv, t } = b, nx = steps[lv], top = steps[steps.length - 1];
        const pinned = st.acc && ((st.badgePick || {})[st.acc] === b.k);
        return [b.cat, `<div class="relative rounded-xl border p-3 min-w-0 overflow-hidden break-words ${t ? '' : 'border-ink-700 opacity-70'}" style="${t ? `border-color:${t[2]}99;background:${t[2]}14` : ''}">${t && st.acc && kbMyIds().has(st.acc) ? `<button type="button" data-kbpin="${b.k}" class="absolute top-1 right-1 text-xs px-1 rounded ${pinned ? 'bg-gold-500/30' : 'opacity-40 hover:opacity-100'}" title="Neben deinem Namen zeigen">📌</button>` : ''}<div class="flex items-center gap-2"><span class="text-2xl ${t ? '' : 'grayscale'}">${ic}</span><div class="min-w-0"><div class="font-semibold text-sm text-slate-100"><span>${b.title}</span> ${t ? `<span class="text-xs" style="color:${t[2]}">${t[0]} <span>${t[1]}</span></span>` : ''}</div><div class="text-[10px] text-slate-500"><span>${d}</span></div></div><div class="ml-auto text-right text-sm font-bold tabular-nums" style="color:${t ? t[2] : '#64748b'}">${f(v)}</div></div>
          ${b.one ? '' : `<div class="grid grid-cols-5 gap-1 mt-2">${steps.map((x, i) => `<span class="min-w-0 truncate rounded-md border px-0.5 py-0.5 text-center text-[10px] leading-tight tabular-nums" title="${KB_TIER5[i][1]}: ${String(f(x)).replace(/<[^>]+>/g, '')}" style="${i < lv ? `border-color:${KB_TIER5[i][2]};color:${KB_TIER5[i][2]};background:${KB_TIER5[i][2]}1f` : 'border-color:#334155;color:#8796ab'}">${KB_TIER5[i][0]} ${f(x)}</span>`).join('')}</div>`}
          ${b.one ? '' : nx != null ? `<div class="mt-1.5 h-1.5 rounded-full bg-ink-800 overflow-hidden"><div class="h-1.5 rounded-full" style="width:${Math.min(100, Math.max(2, (v - (steps[lv - 1] || 0)) / (nx - (steps[lv - 1] || 0)) * 100))}%;background:${KB_TIER5[lv][2]}"></div></div><div class="text-[10px] text-slate-500 mt-1"><span>Nächste Stufe</span>: ${f(nx)} · <span>noch</span> ${f(Math.max(0, nx - v)).replace('<span>Felder</span>', '')}</div>` : `<div class="text-[10px] text-cyan-300 mt-1">💎 <span>Höchste Stufe!</span> <span class="text-slate-400">· <span>Zähler läuft weiter</span>: +${f(v - top).replace('<span>Felder</span>', '')} <span>darüber</span></span></div>`}</div>`]; });
      const track = (icon, title, sub, val, steps, f, col) => { const done = steps.filter(x => x <= val), nx = steps.find(x => x > val), prev = done.length ? done[done.length - 1] : 0, pct = nx ? Math.max(2, (val - prev) / (nx - prev) * 100) : 100;
        const lo = Math.max(0, done.length - 3), win = steps.slice(lo, lo + 7);
        return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="flex items-start justify-between gap-2"><div><div class="font-semibold text-slate-100">${icon} <span>${title}</span></div><div class="text-[10px] text-slate-500">${sub}</div></div>
          <div class="text-right"><div class="text-xl font-bold tabular-nums" style="color:${col}">${f(val)}</div><div class="text-[10px] text-slate-400">${done.length} / ${steps.length > 30 ? '∞' : steps.length} <span>erreicht</span></div></div></div>
          <div class="mt-2 h-2.5 rounded-full bg-ink-800 overflow-hidden"><div class="h-2.5 rounded-full" style="width:${pct}%;background:${col}"></div></div>
          <div class="text-[10px] text-slate-400 mt-1">${nx ? `<span>Nächstes Ziel</span> <b class="text-slate-200">${f(nx)}</b> · <span>noch</span> ${f(nx - val)}` : '🏆 <span>Alle geschafft!</span>'}</div>
          <div class="flex flex-wrap gap-1 mt-2">${win.map(x => { const ok = x <= val, nxt = x === nx; return `<span class="rounded-md border px-1.5 py-0.5 text-[10px] tabular-nums ${ok ? 'border-gold-400/70 bg-gold-500/15 text-gold-100' : nxt ? 'border-sky-400/70 text-sky-200' : 'border-ink-700 text-slate-600'}">${ok ? '✓ ' : nxt ? '▶ ' : ''}${f(x)}</span>`; }).join('')}</div></div>`; };
      const sec = (t, sub) => `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">${t} <span class="text-[11px] text-slate-500 font-normal">${sub || ''}</span></h4>`;
      body = ACH ? `        ${sec('🏁 <span>Meilensteine</span>', '– alle PvP-Kämpfe im Zeitraum oben inkl. Rally/Garnison (für alles: Zeitraum „Alles“)')}
        <div class="grid lg:grid-cols-3 gap-2">${track('🏆', 'Kill Points', '400 M · 600 M · 800 M · 1 B · 2 B · 3 B · 5 B', mKp, kpSteps, short, '#f5c542')}
          ${track('🎖️', 'Verdienst', '1 M · 5 M · 10 M · 20 M · 30 M · 50 M · 100 M', mAc, accSteps, short, '#7dd3fc')}
          ${track('⚔️', 'Kämpfe', '1 K · 10 K · 50 K · 100 K …', mN, [1e3, 1e4, 5e4, 1e5, 2.5e5, 5e5], short, '#f87171')}</div>
        ${sec('🎖️ <span>Abzeichen &amp; Ziele</span>', '– 🥉 Bronze · 🥈 Silber · 🥇 Gold · 🏅 Platin · 💎 Diamant · ✅ Einzel-Erfolge · ohne Pilot-Kämpfe')}
        ${(() => { const part = (c, l) => { const H = c === 'cmd' ? kbCmdGrid(BADGES) : badgeHtml.filter(x => x[0] === c).map(x => x[1]).join(''); return H ? `<div class="text-xs font-semibold text-slate-300 mt-3 mb-1.5">${l}</div>${c === 'cmd' ? H : `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${H}</div>`}` : ''; },
            box = (ic, l, inner) => inner ? `<div class="rounded-2xl border border-ink-700 bg-ink-950/40 p-3 mt-4"><div class="font-display text-base text-gold-200">${ic} <span>${l}</span></div>${inner}</div>` : '';
          return part('meta', '🏆 Meta') + box('⚔️', 'PvP', part('fight', '⚔️ Kampf') + part('one', '⭐ Einzel-Erfolge') + part('cmd', '🎯 Kommandanten')) + box('🌾', 'PvE', part('pve', '🪓 Barbaren, Forts &amp; Stadt') + part('res', '🌾 Ressourcen &amp; Heilen')); })()}
` : `${sec('📊 <span>Überblick</span>', '– Zeitraum oben')}
        <div class="grid sm:grid-cols-3 gap-2">${rec('🏆', 'KP im Zeitraum', short(tot.kp), fmt(tot.n) + ' <span>Kämpfe</span>')}${rec('🔁', 'KP-Trade im Zeitraum', hmKptTxt(tot.kpt))}${rec('🎖️', 'Verdienst im Zeitraum', short(totAcc), fmt(totAcc))}</div>
        ${kbHourPlayHtml(R)}${kbEverHtml(kbAccNow())}
        ${sec('🏅 <span>Rekorde</span>', '– <span>Zeitraum oben</span>')}
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">${rec('💥', 'Größter Battle Streak', short(bigS) + ' KP')}${rec('⚡', 'Meiste KP in 10 min', short(best10), bi ? hmWhen(bi) : '')}
          ${rec('🏁', 'Schnellste 10 Mio.', fast ? Math.round(fast.d / 6e4) + ' min' : '–', fast ? hmWhen(fast.t) : '')}${rec('📅', 'Bester Tag', bestDay ? short(bestDay[1]) : '–', bestDay ? bestDay[0] : '')}</div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-2">${rec('🛡️', 'Größter Rally-Bericht', bigRally ? short(bigRally.group_kill_points) + ' KP' : '–', bigRally ? `${fmt(bigRally.members || 0)} <span>Teilnehmer</span> · ${hmWhen(Date.parse(bigRally.battle_start))}` : '')}${rec('⏱️', 'Längste aktive Kampfzeit', ses ? (ses.d >= 36e5 ? dec(ses.d / 36e5, 1) + ' h' : Math.round(ses.d / 6e4) + ' min') : '–', ses ? hmWhen(ses.a) + ' · <span>Pausen bis 45 min</span>' : '')}${rec('👥', 'Meiste Spieler in einem Bericht', bigRep ? fmt(bigRep.s.size) : '–', bigRep ? hmWhen(bigRep.t) : '')}${rec('🌟', 'Bester Verdienst-Tag', bestAcc && bestAcc[1] ? short(bestAcc[1]) : '–', bestAcc && bestAcc[1] ? bestAcc[0] : '')}${rec('✨', 'Höchster Verdienst in einem Bericht', bigAcc ? short(bigAcc) : '–')}</div>
        ${(() => { let b60 = 0, b60t = 0; for (let i = 0, j = 0, sum = 0; i < R.length; i++) { sum += +R[i].kill_points || 0; while (T[i] - T[j] > 60 * 6e4) { sum -= +R[j].kill_points || 0; j++; } if (sum > b60) { b60 = sum; b60t = T[i]; } }
          const one = R.reduce((x, r) => (+r.kill_points || 0) > (+x?.kill_points || 0) ? r : x, null), DD = new Map(); R.forEach((r, i) => { const d = new Date(T[i]).toLocaleDateString('de-DE'), o = DD.get(d) || DD.set(d, { n: 0, k: 0, kp: 0, ek: 0 }).get(d); o.n++; o.k += (+r.enemy_dead || 0) + (+r.enemy_severe || 0); o.kp += +r.kill_points || 0; o.ek += +r.enemy_kill_points || 0; });
          const DL = [...DD.entries()], mk = (f) => DL.slice().sort((x, y) => f(y[1]) - f(x[1]))[0], dK = mk(o => o.k), dN = mk(o => o.n), dT = DL.filter(x => x[1].n >= 20).sort((x, y) => (y[1].ek ? y[1].kp / y[1].ek : 1e9) - (x[1].ek ? x[1].kp / x[1].ek : 1e9))[0];
          const SV = new Map(); R.forEach((r, i) => { const k = String(r.parent_id || r.mail_id), o = SV.get(k) || SV.set(k, { v: 0, t: T[i] }).get(k); o.v += +r.enemy_severe || 0; }); const bSV = [...SV.values()].sort((x, y) => y.v - x.v)[0];
          const MK = new Map(); R.forEach(r => { const k = kbMarchOf(r); MK.set(k, (MK.get(k) || 0) + (+r.kill_points || 0)); }); const bM = [...MK.entries()].sort((x, y) => y[1] - x[1])[0];
          return `<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-2">${rec('🕐', 'Meiste KP in 1 Stunde', short(b60), b60t ? hmWhen(b60t) : '')}${rec('🎯', 'Höchste KP in einem Kampf', one ? short(one.kill_points) : '–', one ? hmWhen(Date.parse(one.battle_start)) : '')}${rec('🩸', 'Meiste SV in einem Battle Streak', bSV ? short(bSV.v) : '–', bSV ? hmWhen(bSV.t) : '')}${rec('☠️', 'Meiste Kills an einem Tag', dK ? short(dK[1].k) : '–', dK ? dK[0] + ' · <span>Tote + SV</span>' : '')}
            ${rec('⚔️', 'Meiste Kämpfe an einem Tag', dN ? fmt(dN[1].n) : '–', dN ? dN[0] : '')}${rec('🔁', 'Bester KP-Trade an einem Tag', dT ? (dT[1].ek ? dec(dT[1].kp / dT[1].ek, 2) + ' : 1' : '∞') : '–', dT ? dT[0] + ' · <span>ab 20 Kämpfen</span>' : '<span>ab 20 Kämpfen</span>')}${rec('🛡️', 'Kämpfe ohne Tote am Stück', fmt(bestRun))}${rec('👑', 'Stärkster Marsch', bM ? short(bM[1]) + ' KP' : '–', bM ? `<span translate="no">${esc(bM[0])}</span>` : '')}</div>`; })()}
`;
    } else if (tab === 'farm') {   // Barbaren-Effizienz
      const B = (kbRows || []).filter(r => !r.is_pvp && kbMine(r.player_id) && (!kbAccNow() || String(r.player_id) === kbAccNow()) && kbCatOf(r.npc_btype, r.group_size) === 'barb' && kxInRange(r.battle_start));
      if (!B.length) body = '<div class="text-sm text-slate-500 py-6 text-center">Keine Barbaren im Zeitraum.</div>';
      else { const T = B.map(r => Date.parse(r.battle_start)), hrs = new Set(T.map(t => Math.floor(t / 36e5))).size, days = new Set(T.map(t => new Date(t).toDateString())).size, lv = new Map();
        B.forEach(r => { const k = +r.npc_level || 0; lv.set(k, (lv.get(k) || 0) + 1); });
        const L = [...lv.entries()].sort((a, b) => b[0] - a[0]), mx = Math.max(...L.map(x => x[1]));
        const hr = new Array(24).fill(0); T.forEach(t => hr[new Date(t).getHours()]++); const hmx = Math.max(1, ...hr);
        const loot = (kxLoot || []).filter(l => B.some(r => r.mail_id === l.mail_id)).length;
        body = `<div class="grid sm:grid-cols-4 gap-2 mb-4">
            ${[['🪓', 'Barbaren', fmt(B.length)], ['⏱️', 'pro Farm-Stunde', (B.length / Math.max(1, hrs)).toFixed(1)], ['📅', 'pro Tag', (B.length / Math.max(1, days)).toFixed(1)], ['🎁', 'Beute pro Barbar', loot ? (loot / B.length).toFixed(2) : '–']].map(([i, l, v]) => `<div class="rounded-xl border border-sky-500/30 bg-ink-950/60 p-3"><div class="text-[11px] text-slate-400">${i} ${l}</div><div class="text-xl font-bold text-sky-200 tabular-nums">${v}</div></div>`).join('')}</div>
          <div class="grid lg:grid-cols-2 gap-4"><div><h4 class="font-semibold text-slate-200 mb-1">📊 <span>Nach Stufe</span></h4>${L.map(([k, n]) => `<div class="flex items-center gap-2 text-xs mb-1"><span class="w-12 text-slate-400">Lv ${k || '?'}</span><div class="flex-1 h-3 rounded bg-ink-800"><div class="h-3 rounded bg-sky-500" style="width:${n / mx * 100}%"></div></div><span class="w-10 text-right tabular-nums">${fmt(n)}</span></div>`).join('')}</div>
            <div><h4 class="font-semibold text-slate-200 mb-1">🕒 <span>Wann du farmst</span></h4><div class="flex items-end gap-1 h-28">${hr.map((v, i) => `<div class="flex-1 flex flex-col items-center justify-end h-full" title="${i}–${i + 1} Uhr: ${v}"><div class="w-full rounded-t ${v ? 'bg-sky-500' : 'bg-ink-800'}" style="height:${Math.max(3, v / hmx * 100)}%"></div><span class="text-[9px] text-slate-500">${i % 3 ? '' : i}</span></div>`).join('')}</div></div></div>`; }
    }
    if (ACH) return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-2">🏆 <span>Achievements</span></h2>${top}${body}</section>`;
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-4"><h2 class="font-display text-lg text-gold-300 mb-2">📊 <span>Analyse</span></h2>${top}
      <div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 my-3">${tabs.map(([k, i, l]) => `<button type="button" data-anatab="${k}" aria-pressed="${tab === k}" class="seg-btn rounded-lg px-3 py-1.5 text-sm font-semibold">${i} <span>${l}</span></button>`).join('')}</div>
      ${tab !== 'farm' ? `<div class="flex flex-wrap items-center gap-1.5 mb-3"><span class="text-[11px] text-slate-500">Gegner:</span>${[['', '🌍', 'Alle'], ['main', '🐋', 'Mains'], ['mix', '❔', 'Unklar'], ['farm', '🐟', 'Farms']].map(([k, i, l]) => { const n = k ? rows0.filter(r => (tierOf(r)?.t || 'unk') === k).length : rows0.length;
        return `<button type="button" data-anatier="${k}" aria-pressed="${tf === k}" class="seg-btn rounded-lg px-2.5 py-1 text-xs font-semibold">${i} <span>${l}</span> <span class="text-slate-500 tabular-nums">${fmt(n)}</span></button>`; }).join('')}
        <span class="text-[10px] text-slate-500">🐋 Main / 🐟 Farm aus: Name (Farm, Filler, TP …) · T4/T5 · Skill-Level · alte Kommandanten · Marschgröße – Maus auf das Symbol zeigt die Gründe</span></div>` : ''}${body}</section>`;
  }
  // ================= Heatmap: wo du kämpfst (Testversion) =================
  // Kampfort aus dem Bericht (Attacks[].Pos) – unabhängig davon, wo deine Stadt gerade steht. Nur die KvK-Weltkarte (Role „gsmp“),
  // das KvK erkennt man an der Server-Nummer im Bericht (z. B. 16144 → „C16144“). Bericht rechnet ~6 Einheiten pro Feld, X0/Y0 unten links.
  var HM_MAPS = [{ k: 'heroic_anthem', n: 'Heroic Anthem', lay: 'lk1', img: 'icons/map_heroic_anthem.jpg', size: 1200, unit: 6, pad: 1.1, zones: {"w":240,"r":"a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a87b72c81a90b1a2b60c3b3c81a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a93b60c87a96b57c87a99b50c91a99b48c93a99b48c93a99b48c93a99b48c93a101b46c93a103b4a4b36c93a111b36c93a111b36c93a111b36c93a111b36c93a111b36c93a111b14d22c93a111b12d24c93a111b12d24c93a111b12d24c93a111b12d24c93a111b12d24c93a101e10b2e1u1b2u2d28c93a99e15u6d27c93a99e15u6d27c93a99e15u6d27c93a99e15u6d27c93a99e15u6d30c90a70e3a4e37u6d33c87a69e6a1e38u6d33c87a69e45u6d33c87a69e45u10d29c87a69e45u11d28c87a69e45u12d27c87a65e2a2e46u11d27c87a63e53u10d27c87a63e56u7d27c87a63e57u6d27c87a63e57u6d27c87a63e56u7d30c6d3c75a63e56u7d39c75a63e57u6d39c75a63e57u6d39c75a63e57u6d39c75a63e57u6d39c75a63e57u6d41c73a63e57u6d51c63a63e57u6d51c63a63e57u6d51c63a63e57u6d51c63a63e57u6d51c63a57e3a3e54f3u6d51c63a57e60f6u2f4d48c49g14a57e60f12d48c48g15a57e60f12d48c48g15a57e60f12d48c48g15a57e60f12d48c48g15a57e60f12d48c48g15h21a36e60f12d48c48g15h21a36e60f12d48c48g15h21a36e60f12d48c48g15h21a36e60f12d48c48g15h21a36e60f13d47c48g15h24a18h3a12e60f12d50c46g15h45a12e49i3e4i4f2i10d52c4d4c20g31h45a12e48i6e1i17d54c1d5c18g33h45a12e48i24d60c18g33h45a12e48i24d60c18g33h45a13e47i24d60c18g33h47a10e48i24d60c12g3c3g33h57e44i2e2i25d1i4d54c12g39h57e42i36d54c12g39h57e42i36d54c12g39h57e42i36d54c12g39h57e42i36d54c12g39h57e42i39d1i2d51c9g39h57e37i47d52c2g45h57e36i48d54g45h57e36i48d11s5d38g45h57e2t5e29i48d10s13d31g45h57t8e29i47d9s16d29g45h57t9e15j3e9i48d9s17d28g45h53l1t12e15j12i48d9s15m12d18g45h51l3t12e15j12i48d9s15m12d18g45h51l4t11e15j12i48d9s15m12d18g45h51l5t25j12i48d3s12k6s3m12s18g45h51l9t21j12i48s15k9m12s18g45h51l9t21j12i48s15k9m12s18g45h51l9t21j12i44k1s18k9m12s18g45h51l9t21j12i42k3s17k10m12s18g45h51l10t20j12i42k4s15k11m12s18g45h51l30j12i42k5s3k22m12k18g45h51l30j12i42k30m12k18g45h51l30j12i42k32m10k18g45h46l36j1l10i2l4i36k34m4k2m2k18g45h45l54i36k60g45h45l54i36k60g45h45l54i36k60g45h45l54i36k60g45h45l54i36k63g42h45l54i36k66g39h45l54i36k66g39h45l54i36k66g39h45l54i36k66g39h45l54i36k66g39h45l57i33k66g39h45l60i25k71g39h45l60i24k72g39h45l60i24k72g39h45l60i24k72g39h45l60i24k72g39h45l60i24k72g39h45l69r1i2r2k71g50h45l69r6k69g51h45l69r6k69g51h45l69r6k69g51h45l69r6k70g50h45l69r6k57n3k9g51h45l69r6k57n12g51h45l69r6k57n12g51h45l69r6k57n12g51h45l69r6k57n12g51h45l69r6k57n12g51h15o3h27l69r6k57n14g49h15o22h4o4l2o4l63r6k46n29g26n2g3n14h15o24h1o11l63r6k45n30g24n21h15o36l63r6k45n30g24n21h15o36l63r6k45n30g24n21h15o36l63r6k45n30g24n21h15o39l60r6k45n32g22n21o57l56p4r2p4k42n36g13n26o57l54p12k42n36g12n27o57l54p12k42n36g12n27o57l54p12k42n36g12n27o57l54p12k42n36g12n27o57l54p12k42n39g9n27o69l42p12k38n79o69l42p12k36n81o69l42p12k36n81o69l42p12k36n81o69l42p12k36n81o69l44p10k36n81o69l45r1p2r2k35n86o69l45r6k33n87o69l45r6k33n87o69l45r6k33n87o69l45r6k33n87o69l45r6k33n87o75l39r6k33n87o75l39r6k33n87o75l39r6k33n87o75l39r6k33n87o75l39r6k33n87o78l36r6k33n87o91l4o8l2q12r2q14k2n10k4n91o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o105q30n105o101q2o2q30n105o99q36n105o99q36n105o99q36n105o99q36n105o99q36n105o89q46n105o87q48n105o87q48n105o87q48n105o87q48n105o87q51n102o82q59n99o81q60n99o81q60n99o81q60n99o81q60n99o81q60n99o81q60n99o81q60n99o81q60n99o81q60n99o81q60n99o83q60n97o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o87q60n93o82q66n1q4n87o81q72n87o81q72n87o81q72n87o81q72n87o81q72n87o81q72n87o81q72n87o81q72n87o80q72n88o80q72n88o80q72n88o80q72n88o81q72n87o81q72n87","n":["Zone 4 NW","Zone 5 N","Zone 4 NO","Zone 6 NO","Zone 6 NW","Altar N","Zone 5 O","Zone 5 W","Kingsland","Altar W","Zone 6 SO","Zone 6 SW","Altar O","Zone 4 SO","Zone 4 SW","Altar S","Zone 5 S","Pass 7 S","Pass 7 O","Pass 7 W","Pass 7 N"],"c":[[0.1831,0.1632],[0.5136,0.0747],[0.8225,0.1737],[0.633,0.326],[0.3652,0.3191],[0.5111,0.3376],[0.9088,0.4937],[0.0978,0.4815],[0.4857,0.4611],[0.3618,0.4618],[0.6377,0.5833],[0.3364,0.5964],[0.7123,0.4626],[0.8036,0.813],[0.1756,0.8175],[0.4872,0.6628],[0.4808,0.8891],[0.4867,0.6458],[0.686,0.4545],[0.2805,0.4548],[0.5023,0.249]]} },
    { k: 'mighty_assembly', n: 'Mighty Assembly', lay: 'lk2', img: 'icons/map_mighty_assembly.jpg', size: 1200, unit: 6, pad: 1.1, zones: {"w":240,"r":"a69b106c65a69b106c65a69b107c64a69b107c64a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a69b108c63a74b37d11b49c4b2c63a75b36d12b48c69a75b36d12b48c69a75b36d12b48c69a75b36d12b48c69a75b35d13b48c69a75d22b4d38b3d29c69a75d24b1d71c69a75d96c69a75d96c69a75d96c69a75d96c69a75d96c69a75d96c69a75d96c69a75d96c69a75d96c69e6a69d96c24f2c43e13a4e20a4e5a24d101c24f10c4f20c4f7e15a1e23a1e6a23d102c24f12c1f23c1f8e45a24d102c24f45e45a24r1d94s7c24f45e45a24r2d92s8c24f45e45a4e2a18r3d90s9c24f45e51g4a4g7r6d90s12h1c4h4f11c1f45e51g15r6d90s12h9f57e51g15r10d86s11h10f57e51g15r11d85s7h14f57e51g15r12d85s6h14f57e51g15r12d85s6h14f57e51g15r9i12d66j5d1j6s4h14f57e51g15r9i12d66j12s3h15f57e51g16r7g1i12d66j12s2h16f57e51g24i12d66j12h18f57e51g24i12d66j12h18f57e51g24i12d66j12h18f57e51g24i12d66j12h18f57e51g24i12d66j12h18f57e51g24i12d66j12h18f57e51g24i12r6d58s2j12h18f57e51g24i12r7d56s3j12h18f57e51g25i11r8d54s4j12h19f56e51g34r10d54s6h34f51e51g34r10d54s6h34f51e51g35r10d53s7h33f51e51g39r6d49s11h33f51e51g39r6d49s11h33f51e51g39r7d47s12h33f51e47g43r7d47s12h39f45e45g45r6d48s11h40f45e45g45r6d48s6h45f45e45g45r6d48s6h45f45e45g45r6d48s6h45f45e45g45r6d48s6h45f45e45g45r6d48s6h45f45e45g45r6d48s6h45f45e45g45r6d48s6h45f45e45g45r16d34s10h45f45e45g46r16d32s11h45f45e45g46r17d30s12h45f45e45g46r14k11d2k11d1k11s9h45f45e45g47r13k36s8h46f45e45g48r12k36s7h47f45e45g53r2g5k36h54f45e45g60k36h54f45e46g59k36h54f45e50g55k36h49f50e50g55k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h48f51e51g54k36h49f50e51g54k36h49f50e51g54k36h53f46e51g54k36h53f46e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e51g54k36h54f45e45g60k36h54f45e45g60k36h54f45e45g60k36h54f45e45g47t13k36u1h53f45e45g46t14k36u2h52f45e45g45t15k36u2h52f45e45g45t18l9k1l11k1l8u6h51f45e45g45t17l31u6h51f45e45g45t15l33u6h51f45e45g45t6l42u6h51f45e46g44t6l42u6h51f45e46g44t6l42u6h51f45e51g39t6l42u6h56f40e51g39t6l42u6h56f40e51g39t6l42u6h57f39e51g29t16l42u22h41f39e51g28t17l42u23h40f39e51g27t18l42u24h39f39e51g27t18l42u24h39f39e51g27t18l42u24h39f39e51g27t17l44u23h39f39e51g27t7l1t2l3t2l48u3l2u2l4u2l2u6h39f39e51g28t6l71u6h39f39e51g28t6l71u6h39f39e51g19m11t4l71u3n11h31f39e51g18m12t3l73u2n11h31f39e51g18m12t2l75u1n12h30f39e51g18m12l78n12h30f39e51g18m12l78n12h30f39e51g18m12l78n12h30f39e51g18m12l78n12h12o4h4o10f39e51g18m12l78n12h12o18f39e51g18m12l78n12h12o18f39e51g11t7m12l78n12h12o18f39e51g10t8m12l78n12h12o18f39e51g9t1p2t6m10l80n5o2n5h12o18f39p7e4p20e3p17g2p2g3p5t9l93o6h3o27f39p63t9l93o36f39p63t8l94o36f39p63l102o36f39p63l102o36f39p63l102o36f39p63l102o40f4o20f4o1f6p63l102o75p63l102o75p63l102o75p63l102o75p63l102o75p63l106o71p63l108o69p63l108o69p63l108o69p63l108o69p63l108o69p63l30q4l4q28l14q2l4q4l18o69p63l30q36l12q12l18o69p63l30q36l12q12l18o69p63l30q36l12q12l18o69p63l30q36l12q12l18o69p63l30q36l12q12l18o69p62q115o63p62q115o63p63q114o63p63q114o63p63q114o63p63q114o63p62q115o63p63q114o63p63q114o63p63q114o63p63q114o63p64q113o63p75q102o63p75q102o63p75q102o63p75q102o63p75q102o63p75q100o65p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p75q96o69p63q3p8q97o69p63q114o63p63q114o63p63q114o63p63q114o63p63q114o63p63q114o63p63q114o63p63q114o63p63q114o63p62q115o63p62q115o63p61q116o63p61q116o63p61q116o63p61q116o63","n":["Zone 5 NW","Zone 4 N","Zone 5 NO","Zone 6 N","Zone 4 W","Zone 4 O","Zone 6 W","Zone 6 O","Altar NW","Altar NO","Kingsland","Zone 6 S","Altar SW","Altar SO","Zone 5 SO","Zone 5 SW","Zone 4 S","Pass 7 NW","Pass 7 NO","Pass 7 SW","Pass 7 SO"],"c":[[0.1498,0.1377],[0.5119,0.1036],[0.8607,0.1381],[0.5023,0.3081],[0.1019,0.489],[0.9015,0.4862],[0.2994,0.5009],[0.71,0.5128],[0.3376,0.3369],[0.6623,0.3376],[0.5121,0.5125],[0.4868,0.7106],[0.3122,0.6875],[0.6866,0.6871],[0.8542,0.8553],[0.1378,0.858],[0.5044,0.9003],[0.3661,0.3776],[0.6414,0.3687],[0.3641,0.633],[0.6178,0.6307]]} }];
  HM_MAPS.push({ k: 'siege_of_orleans', n: 'Siege of Orleans', lay: 'lk1', img: 'icons/map_siege_of_orleans.jpg', size: 1200, unit: 6, pad: 1.4, zones: {"w":240,"r":"c94b126f20c94b125f21c94b125f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c93b126f21c81d12b1d9b110f27c81d24b108f27c81d28b104f27c80d29b104f27c80d29b104f27c79d31b103f27c63d48b102f27c62d49b102f27c62d49b102f27c61d50b102f27c60d51b102f27c58d53b102f27c57d54b102f27c57d54b101f28c57d54b100f29c57d54b100f29c57d54b100f29c57d56b96f31c57d58b3d5b31e7b22e17f40c57d66b30e10b20e18f39c57d66b20e20b20e18f39c57d66b19e21b19e19f39c57d66b19e21b19e19f39c57d67b17e30b10e20f39c57d67b4e73f39c57d67b3e74f39c57d69e75f39c57d70e74f39c57d70e74f39c57d71e73f39c57d72e72f39c57d72e72f39c57d72e72f39c57d72e72f39c57d72e72f39c57d72e72f39c45h4c3h5d1h5d66e72f39c45h18d66e72f39c45h18d66e72f39c45h18d66e72f39c45h18d66e72f39c45h18d66e73f38c39h24d66e73f38c39h24d66e74f37c39h24d66e76f35c39h24d66e76f35c39h24d66e76f35c39h24d66e77f34c34h29d66e78f33c33h30d66e78f33c29h34d66e78f33c28h35d67e77f33c27h36d67e77f33c27h36d67i4e73f33c4g23h36d31i21d3i16j5e3j5e60f33c2g25h36d30i42j12e60f33g27h36d26i46j12e60f33g27h36d25i47j12e60f33g27h36d24i48j12e60f33g27h39d21i48j15e57f33g27h56d3i49j24e48f33g27h58i50j24e48f33g27h58i50j24e48f33g27h58i50j24e48f33g27h59i49j24e48f33g27h59i49j24e48f33g27h60i48j30e42f33g27h60i48j30e42f33g27h60i48j30e42f33g27h60i48j30e42f33g27h60i48j30e42f33g28h59i48j30e42f33g28h53i53j31k20e22f33g29h52i51j33k22e19f34g30h51i49j35k22e18f35g31h50i49j35k22e18f35g31h50i48j36k23e14f38g32h49i48j36k27e9f39g33h48i30a18j36k33e2f40g33h48i30a18j36k35f40g33h48i30a18j36k35f40g33h48i29a19j36k35f40g33h48i30a18j36k35f40g33h48i29a21j34k35f40g33h48i24a28j32k36f39g33h48i24a30j30k36f39g34h47i24a33j27k36f39g34h47i24a34j26k36f39g33h48i24a34j26k36f39g33h48i24a35j25k36f39g33h42i29a37j24k36f39g33h42i29a37j24k36f39g33h42i23a43j24k36f39g33h42i23a43j24k36f39g33h42i23a43j24k36f39g34h41i23a43j24k36f39g34h41i24a42j24k36f39g35h40i24a42j24k36f39g37h38i24a42j24k36f39g37h38i24a42j25k35f39g37h38i24a42j29k31f39g38h37i24a42j30k33f36g39h36i24a42j30k36f33g39h36i24a42j30k36f33g39h36i25a41j30k36f33g39h36i25a41j30k36f33g39h36i25a41j30k36f33g39h36i26a40j30k36f33g39h36i27a33j36k36f33g39h36i27a33j36k36f33g39h36i28a32j36k36f33g39h36i28a32j36k36f33g39h36i29a31j36k36f33g40h35i29a31j36k36f33g40h29i36a30j36k36f33g42h27i36a30j35k37f33g43h26i37a29j34k38f33g43h26i37a28j28k2j5k38f33g43h26i38j3a24j26k47f33g44h25i37j5a23j25k48f33g45h24i36j18a7j29k48f33g45h24i36j20a4j30k48f33g45h24i36j54k48f33g45h24i36j54k48f33g45h24i36j54k48f33g45h24i36j54k48f33g45h24i36j54k48f33g45h23i37j54k50f31g45h22i38j54k54f2k1f24g45h22i38j54k58f23g45h22i38j54k58f23g45h22i38j54k59f22g39l6h1l23i1l3i3l5i24j54k60f21g38l43i24j54k60f21g38l43i24j55k59f21g37l44i24j55k59f21g37l44i24j54k60f21g38l46i21j54k60f21g39l52i3l11j1l5j24m10j3m5j5k61f21g39l72j24m20j2k62f21g39l72j24m21k63f21g39l72j24m21k63f21g39l72j24m22k62f16n3f2g39l72j24m27k57f14n7g39l72m16j3m43k40n6f1n20g39l72m64k38n27g39l72m64k38n27g39l72m64k38n27g39l72m64k38n27g39l72m65k37n27g39l72m66k36n27g39l72m66k36n27g39l72m66k36n27g39l72m66k36n27g39l72m66k36n27g39l72m66k36n27g33l78m66k18n45g33l78m66k18n45g33l78m66k18n45g33l78m66k18n45g33l78m66k18n45g33l78m66k18n45g33l72m72k18n45g33l72m72k18n45g33l72m72k18n45g33l72m72k18n45g33l72m72k18n45g33l72m72k18n45g33l72m72n63g33l72m72n63g33l72m72n63g33l72m72n63g33l72m72n63g33l72m72n63g33l72m72n63g32l73m72n63g31l74m72n63g31l74m72n63g31l74m72n63g31l74m72n63g30l7o14l30o4l3o17m66n69g30l6o15l30o24m66n69g30o2l3o16l30o24m66n69g29o22l30o24m66n69g29o22l30o24m66n69g28o24l20o3l6o27m63n69g27o25l12o57m3o5m42n69g26o27l10o66m41n70g24o105m40n71g22o107m40n71g19o110m33n78o3g14o115m28n80o141m18n81o141m18n81o141m18n81o141m18n81o141m18n81o143m16n81o145m3o11n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o159n81o158n82o158n82o158n82o157n83o157n83o157n83","n":["Kingsland","Zone NO 1","Zone NW","Zone N","Zone NO 2","Zone NO 3","Zone W 1","Zone W 2","Zone M 1","Zone M 2","Zone O","Zone SW 1","Zone S","Zone SO","Zone SW 2"],"c":[[0.4992,0.5014],[0.6553,0.0801],[0.1471,0.1261],[0.3786,0.2145],[0.7118,0.2734],[0.9288,0.3484],[0.0721,0.6004],[0.2262,0.4294],[0.4036,0.4697],[0.5943,0.5223],[0.7759,0.5876],[0.2913,0.7472],[0.592,0.7812],[0.8554,0.8684],[0.3185,0.9294]]} });   // Ursprung unten links, 1200 × 1200
  HM_MAPS.forEach(m => { m.full = m.img; m.img = m.img.replace(/\.jpg$/, '.webp'); });   // Anzeige: kleine .webp (rund 350 KB) · m.full = Original, erst beim Hineinzoomen
  HM_MAPS.forEach(m => { const z = m.zones; if (z.d) return; let d = ''; z.r.replace(/([a-z])(\d+)/g, (_, c, n) => { d += c.repeat(+n); return ''; }); z.d = d; });   // Zonen-Raster entpacken
  var HM_ICON = {"Achilleus":"achilles","Iwan IV.":"ivan","Julius Caesar":"caesar","Sun Tzu":"sun","Frederick I":"fred","Minamoto no Yoshitsune":"mina","Yi Seong-Gye":"ysg","Cao Cao":"cc","Richard I":"richard","El Cid":"cid","Hermann":"hermann","Kusunoki Masashige":"kuso","Scipio Africanus":"scipio","Eulji Mundeok":"eulji","Boudica":"boudica","Pelagius":"pelagius","Centurion":"centurion","Hannibal Barca":"barca","Cleopatra VII":"cleo","Constance":"constance","Gaius Marius":"gaius","Tomoe Gozen":"tomoe","Lancelot":"lancelot","Lohar":"lohar","Šárka":"sarka","Belisarius":"beli","Baibars":"baibars","Osman I":"osman","Saladin":"saladin","Mehmed II":"mehmed","Genghis Khan":"khan","Mulan":"mulan","Wu Zetian":"wu","Charlemagne":"charlemagne","Alexander the Great":"alex","Æthelflæd":"aethel","Aethelflaed":"aethel","Æthelflaed":"aethel","Aethelflæd":"aethel","Ethelfleda":"aethel","Ethelflaed":"aethel","Æthelflæd von Mercia":"aethel","Aethelflaed of Mercia":"aethel","Choe Yeong":"choe","Choi Young":"choe","Choe Young":"choe","Ch'oe Yŏng":"choe","Choe":"choe","Tomyris":"tomy","Seondeok":"seondeok","Keira":"keira","Keira's Secondary Commander":"keira","Keira's Guard":"keira","Keira's Elite Guard":"keira","Attila":"attila","Takeda Shingen":"takeda","Ishida Mitsunari":"ishida","Theodora":"theo","Guan Yu":"guan","Leonidas I":"leo","Artemisia I":"art","Yi Sun-sin":"yss","Chandragupta Maurya":"chandra","William I":"william","Matilda of Flanders":"matilda","Zenobia":"zeno","Lu Bu":"lubu","Diaochan":"diaochan","Cyrus the Great":"cyrus","Nebuchadnezzar II":"nebu","Moctezuma I":"mocte","Trajan":"trajan","Jadwiga":"jad","Xiang Yu":"xy","Ragnar Lodbrok":"ragnar","Cheok Jun-gyeong":"cj","Gilgamesh":"gilga","Amanitore":"amani","Honda Tadakatsu":"honda","Bertrand du Guesclin":"bert","Alexander Nevsky":"nevsky","Flavius Aetius":"flav","Thutmose III":"thutmose","Imhotep":"imhotep","Henry V":"henry","Lohar's Guard":"lohar","Lohar's Elite Guard":"lohar","Jan Žižka":"jan","Tariq ibn Ziyad":"tariq","Babur":"babur","Heraclius":"hera","Dido":"dido","Zhuge Liang":"zl","Pyrrhus":"pyrrhus","Pericles":"pericles","Huo Qubing":"huo","Justinian I":"justinian","Liu Che":"liu","Ashurbanipal":"ash","Lapulapu":"lapu","Gorgo":"gorgo","Gonzalo de Córdoba":"gonzalo","Gajah Mada":"gajah","Eleanor of Aquitaine":"eleanor","William Wallace":"wallace","Shajar al-Durr":"shajar","Philip II":"philip","Stephen III":"stephen","John Hunyadi":"john","Narses":"narses","Subutai":"subutai","Arthur Pendragon":"arthur","Bai Qi":"bq","Tokugawa Ieyasu":"toku","Shapur I":"shapur","Qin Shi Huang":"qin","Archimedes":"archimedes","Achilles":"achilles","Hector":"hector","Casimir III":"casimir","David IV":"david","Gang Gamchan":"gamchan","Ivar":"ivar","Alp Arslan":"alp","Hayam Wuruk":"hayam","Vercingetorix":"verci","Elizabeth I":"elizabeth","William Marshal":"marshal","Charles Martel":"cm","Constantine the Great":"const","Joan of Arc":"joan","Pakal the Great":"pakal","Ramesses II":"ramesses","Sargon the Great":"sargon","Suleiman I":"suleiman","Edward of Woodstock":"edward","Harald Sigurdsson":"harald","Björn Ironside":"bjorn","Afonso I":"afonso","Pepin the Short":"pepin","Mary I":"mary","Matthias Corvinus":"matthias","Margaret I":"margaret","Tamar":"tamar","Catherine I":"catherine","Ivan IV":"ivan","Afonso I.":"afonso","Alexander der Große":"alex","Alexander Newski":"nevsky","Artemisia I.":"art","Assurbanipal":"ash","Björn Eisenseite":"bjorn","Cy":"cy","Choe Yeong":"cy","David IV.":"david","Dschingis Khan":"khan","Edward von Woodstock":"edward","Eleonore von Aquitanien":"eleanor","Elisabeth I.":"elizabeth","Friedrich I.":"fred","Gang Gam-chan":"gamchan","Gilgamesch":"gilga","Harald Hardrada":"harald","Heinrich V.":"henry","Hektor":"hector","Herakleios":"hera","Iwan III.":"ivan","Jeanne d’Arc":"joan","Johann Hunyadi":"john","Justinian I.":"justinian","Karl der Große":"charlemagne","Karl Martell":"cm","Kasimir III.":"casimir","Kleopatra VII.":"cleo","Konstantin der Große":"const","Kyros der Große":"cyrus","Lapu-Lapu":"lapu","Leonidas":"leo","Lü Bu":"lubu","Margarete I.":"margaret","Maria I.":"mary","Mehmed II.":"mehmed","Moctezuma I.":"mocte","Nebukadnezar II.":"nebu","Osman I.":"osman","Pakal der Große":"pakal","Philipp II.":"philip","Pippin der Jüngere":"pepin","Ragnar (alt)":"ragnarold","Ramses II.":"ramesses","Richard I.":"richard","Sargon der Große":"sargon","Sa":"sa","Shapur I.":"shapur","Siyaj Chan":"siyaj","Stephan I.":"stephen","Süleyman I.":"suleiman","Thutmosis III.":"thutmose","Wilhelm I.":"william","Yi Seong-gye":"ysg","Belisarius (Episch)":"beliepic","Boudica (Episch)":"boudicaepic","Hermann (Episch)":"hermannepic","Jeanne d’Arc (Episch)":"joanepic","Katharina":"catherine","Lady Six Sky":"wak","Mathilde von Flandern":"matilda","Perikles":"pericles","Scipio (Episch)":"scipioepic","Sun Tzu (Episch)":"sunepic","Drachenlanzer":"dragonlancer","Schützin":"markswoman","Stadtwächter":"citykeeper","Zenturio":"centurion","Selim I":"selim","Selim I.":"selim","Yi Do":"yido","Yi To":"yido","YiTo":"yido","Queen Tamar of Georgia":"tamar","Kʼinich Janaabʼ Pakal":"pakal","Artus Pendragon":"arthur"};   // Kommandanten-Name (Bericht, englisch) → Bild in icons/comander
  var HM_ICONN = null;
  window.hmImgErr = (el) => { const id = el.dataset.id, t = +(el.dataset.t || 0), L = el.dataset.x ? ['comanderexpertise/' + id, 'comander/' + id, 'comander/' + id + '_1'] : ['comander/' + id, 'comanderexpertise/' + id, 'comander/' + id + '_1'];
    if (t + 1 < L.length) { el.dataset.t = t + 1; el.src = '/icons/' + L[t + 1] + '.webp'; return; }
    const sp = document.createElement('span'); sp.className = el.className + ' grid place-items-center bg-ink-800 text-[10px] text-slate-300'; sp.textContent = String(el.title || id || '?').slice(0, 2); el.replaceWith(sp); };
  function hmHeroImg(n, cls, exp) { const id = hmIconId(n); if (!id) return `<span class="${cls} grid place-items-center bg-ink-800 border border-ink-600 text-[10px] text-slate-300" title="${esc(n)}">${esc(String(n || '?').slice(0, 2))}</span>`;
    return `<img src="/icons/${exp ? 'comanderexpertise' : 'comander'}/${id}.webp" data-id="${id}" ${exp ? 'data-x="1"' : ''} alt="" title="${esc(n)}" class="${cls} object-cover border ${exp ? 'border-gold-400' : 'border-ink-600'} bg-ink-900" loading="lazy" onerror="hmImgErr(this)">`; }
  function hmIconId(n) { n = String(n || '').trim(); if (HM_ICON[n]) return HM_ICON[n];
    const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
    if (!HM_ICONN) { HM_ICONN = new Map(); Object.entries(HM_ICON).forEach(([k, v]) => { HM_ICONN.set(norm(k), v); HM_ICONN.set(norm(k.split(/[ .]/)[0]), HM_ICONN.get(norm(k.split(/[ .]/)[0])) || v); }); }
    const k = norm(n); return HM_ICONN.get(k) || HM_ICONN.get(norm(n.split(/[ .]/)[0])) || HM_ICONN.get(k.replace(/w/g, 'v')) || (k.length >= 5 ? [...HM_ICONN].find(([x]) => x.length >= 5 && (x.startsWith(k.slice(0, 6)) || k.startsWith(x.slice(0, 6))))?.[1] : null) || null; }
  var HM_SRC = [['all', '📅 Ganzes KvK', '#f5c542'], ['pvp', '⚔️ Kämpfe', '#ef4444'], ['barb', '🪓 Barbaren', '#3b82f6'], ['fort', '👹 Kahar', '#c084fc'], ['rally', '🛡️ Rally+Garnison', '#38bdf8']];
  var HM_T = [['kvk', '🏁 KvK-Zeitraum'], ['d1', '24 h'], ['d3', '3 Tage'], ['d7', '7 Tage'], ['custom', 'Zeitraum']];
  var HM_TRAIL = [[3600e3, '1 h'], [6 * 3600e3, '6 h'], [86400e3, '24 h'], [0, 'alles bis dahin']];
  var HM_COL = ['#22d3ee', '#f472b6', '#facc15', '#a3e635', '#fb923c', '#c084fc', '#2dd4bf', '#f87171', '#60a5fa', '#e879f9'];
  var hmFitK = '', hmTC = null, hmTCc = null, hmSubOpen = new Set(), hmMates = null, hmMatesLoading = false, hmPlay = null, hmView = { s: 1, x: 0, y: 0 }, hmCalMode = false, hmShare = null, hmShareCol = true, hmLiveT = null, hmMaskC = null, hmLast = null;
  function hmCfg(st) { hmQc = null; const h = (st.heat = st.heat || {});
    if (h.v !== 4) { h.rot = 0; h.mir = false; h.zn2 = {}; h.iso = null; h.pop = null; h.v = 4; }   // neue Zonen (Zone 4/5/6, Pass 7, Altar, Kingsland)
    if (!['pvp', 'barb', 'fort', 'all', 'rally'].includes(h.src) || hmSpect()) h.src = 'pvp';   // Barbaren/Forts bleiben privat
    if (!h.map) h.map = hmCalc()?.layout === 'lk2' ? 'mighty_assembly' : 'heroic_anthem';
    h.t = h.t || 'kvk'; h.rad = +h.rad || 3; h.zn2 = h.zn2 || {}; h.fn = h.fn || {}; h.ak = h.ak || {}; if (h.tlOpen == null) h.tlOpen = true; if (h.liveV !== 1) { h.live = true; h.liveV = 1; } h.speed = +h.speed || 4;
    if (h.zm == null) h.zm = true; if (h.fr == null) h.fr = false; { const ak = hmAk(h), sp = hmSpect(), wi = sp ? hmWInfoCur(h) : null, pk = h.mapPick, code = String((sp ? h.wkvk : ak.kvk) || '').toUpperCase();   // von Hand gewählte Karte gewinnt (für dieses KvK)
      if (pk && pk.c === code && HM_MAPS.some(x => x.k === pk.m)) { h.map = pk.m; if (!sp) ak.map = pk.m; } else if (wi?.map && HM_MAPS.some(x => x.k === wi.map)) h.map = wi.map; else if (kbKvkMap(ak.kvk)) h.map = kbKvkMap(ak.kvk); else if (ak.map && HM_MAPS.some(x => x.k === ak.map)) h.map = ak.map; else ak.map = h.map; } if (h.trail == null) h.trail = 6 * 3600e3; if (h.pngMk == null) h.pngMk = true; return h; }
  function hmMap(h) { return HM_MAPS.find(m => m.k === h.map) || HM_MAPS[0]; }
  function hmCalc() { try { const s = window.KvKCalc?.getState?.(); return s ? { start: s.startDate || '', end: s.endDate || '', days: +s.mid?.days || 0, layout: s.mid?.layout || '', passAt: s.passAt || {} } : null; } catch { return null; } }
  // ---------- Account + KvK (C-Nummer) – jede ID hat ihr eigenes KvK ----------
  function hmAcc(h) { if (hmSpect()) return ''; const st = kbSt(), ids = [...kbMyIds()], p = kbProfileId(); return String(st.acc || p || ids[0] || ''); }   // Account kommt aus der Leiste oben
  function hmAccRows(gid) { return (kbRows || []).filter(r => String(r.player_id) === gid && r.map_role === 'gsmp'); }
  var hmGsM = { ref: null, n: 0, m: new Map() };
  function hmGsAuto(gid) { const n = (kbRows || []).length; if (hmGsM.ref !== kbRows || hmGsM.n !== n) hmGsM = { ref: kbRows, n, m: new Map() }; if (hmGsM.m.has(gid)) return hmGsM.m.get(gid); const v = hmGsAuto0(gid); hmGsM.m.set(gid, v); return v; }
  function hmGsAuto0(gid) { let b = null; hmAccRows(gid).forEach(r => { if (+r.server_id >= 10000 && (!b || (r.battle_start || '') > b.t)) b = { id: +r.server_id, t: r.battle_start || '' }; }); return b ? b.id : null; }   // interne Karten-Nummer aus dem Bericht (GsId) – nicht die C-Nummer
  // C-Nummer = interne Karten-Nummer aus dem Bericht − 2804 (passt zu allen selbst eingetragenen: 16144 → C13340, 16152 → C13348, 16191 → C13387)
  function kbCOf(g) { g = +g; return g >= 10000 ? 'C' + (g - 2804) : ''; }
  function kbKvkMapName(pid, g, t) {   // Karte dieses KvK: eigene Auswahl für den Account (wenn der Zeitraum passt), sonst Karte der C-Nummer
    const a = (kbSt().accKvk || {})[String(pid)] || {}, s = a.start ? Date.parse(a.start) : null, k = a.map && s && t >= s - 3 * 864e5 && t <= s + 60 * 864e5 ? a.map : kbKvkMap(kbCOf(g));
    return HM_MAPS.find(x => x.k === k)?.n || ''; }
  function hmAk(h) { if (hmSpect()) return (h.wAk = h.wAk || {}); const st = kbSt(), g = hmAcc(h); if (!st.accKvk) st.accKvk = { ...(h.ak || {}) }; st.accKvk[g] = st.accKvk[g] || {}; return st.accKvk[g]; }   // pro ID: C-Nummer, Start, Karte (auf jedem Gerät gleich)
  function hmKvkCode(h) { return hmAk(h).kvk || ''; }
  // C-Nummer, Start, Pass 7 / Kingsland bleiben pro Account fest: fehlt etwas lokal, kommt es aus rok_kvk_ids (z. B. auf anderem Gerät oder in der App eingetragen)
  var kbKvkFill = null;
  function kbKvkFillLoad() {
    if (hmSpect()) return; const ids = [...kbMyIds()], key = ids.slice().sort().join(','); if (!ids.length || kbKvkFill === key || kbKvkFill === 'loading') return; kbKvkFill = 'loading';
    (async () => { try { const db = RokAuth.db?.(); if (!db) throw 0; const q = await db.from('rok_kvk_ids').select('governor_id,kvk,map,kvk_start,p7_at,kl_at').in('governor_id', ids); if (q.error) throw q.error;
        const st = kbSt(); st.accKvk = st.accKvk || {}; let ch = false; const loc = (t) => { if (!t) return ''; const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
        (q.data || []).forEach(x => { const a = (st.accKvk[String(x.governor_id)] = st.accKvk[String(x.governor_id)] || {});
          if (!a.kvk && x.kvk) { a.kvk = x.kvk; ch = true; } if (!a.map && x.map) { a.map = x.map; ch = true; } if (!a.start && x.kvk_start) { a.start = String(x.kvk_start).slice(0, 10); ch = true; }
          if (!a.p7 && x.p7_at) { a.p7 = loc(x.p7_at); ch = true; } if (!a.kl && x.kl_at) { a.kl = loc(x.kl_at); ch = true; } });
        kbKvkFill = key; if (ch) { savePassive(); if (R.view === 'battles') renderKampf(); } } catch { kbKvkFill = key; } })();
  }   // C-Nummer gibst du selbst ein, sie steht nicht in den Berichten
  function hmSid(h) { return null; }   // nicht mehr nach Karten-Nummer filtern – die wird von mehreren KvKs benutzt; Zeitraum kommt vom KvK-Start   // gefiltert wird über die Karten-Nummer, die beim Eintragen der C-Nummer aktuell war
  function hmIsProf(h) { return hmAcc(h) === kbProfileId(); }
  function hmStart(h) { const sp = hmSpect(), a = hmAk(h), wi = sp ? hmWInfoCur(h) : null; if (!sp && a.start) return a.start; if (wi?.start) return String(wi.start).slice(0, 10);
    const pk = !sp && a.kvk ? kbKvkOf(a.kvk) : null; if (pk) return pk.from;
    const c = hmCalc(); if (c?.start) return c.start;   // sonst KvK-Rechner im Profil
    const lim = new Date(Date.now() - 50 * 864e5).toISOString(); let t = ''; hmAccRows(hmAcc(h)).forEach(r => { if (r.battle_start && r.battle_start >= lim && (!t || r.battle_start < t)) t = r.battle_start; }); return t ? t.slice(0, 10) : ''; }
  function hmEnd(h) { const a = hmSpect() ? null : hmAk(h), pk = a?.kvk ? kbKvkOf(a.kvk) : null; if (pk && !pk.live) return Date.parse(pk.to + 'T23:59:59'); const s = hmStart(h); return s ? Date.parse(s + 'T00:00:00Z') + 50 * 864e5 : null; }   // KvK = 50 Tage
  function hmUnit(h, ax) { const m = hmMap(h), v = ax === 'x' ? +h.ux : +h.uy; return v > 0 ? v : (m.unit || 1); }
  var hmQc = null;   // Karte/Einheit nur einmal pro Durchlauf bestimmen (hmIn läuft für jeden Kampf – vorher jedes Mal komplette Einstellungen = Ruckeln)
  function hmQ() { if (hmQc) return hmQc; const h = hmCfg(kbSt()), q = { ux: hmUnit(h, 'x'), uy: hmUnit(h, 'y'), z: hmMap(h).size }; hmQc = q; queueMicrotask(() => { if (hmQc === q) hmQc = null; }); return q; }
  function hmTile(v, ax) { return v == null ? null : +v / (ax === 'y' ? hmQ().uy : hmQ().ux); }
  function hmIn(x, y, role) { if (role && role !== 'gsmp') return false; const z = hmQ().z, a = hmTile(x, 'x'), b = hmTile(y, 'y'); return a != null && b != null && a >= 0 && b >= 0 && a <= z && b <= z; }
  function hmXY(x, y, h, m) { const u = x / hmUnit(h, 'x') / m.size, v = y / hmUnit(h, 'y') / m.size, p = (m.pad || 0) / 100; return [p + u * (1 - 2 * p), p + (1 - v) * (1 - 2 * p)]; }
  function hmNearPass(m) {   // für jedes Feld: nächster Pass-7-Bereich (einmal pro Karte berechnet)
    if (m._np) return m._np; const z = m.zones, W = z.w, N = W * W, out = new Int16Array(N).fill(-1), q = new Int32Array(N); let qh = 0, qt = 0;
    for (let i = 0; i < N; i++) { const k = z.d.charCodeAt(i) - 97; if (/^Pass/.test(z.n[k] || '')) { out[i] = k; q[qt++] = i; } }
    while (qh < qt) { const i = q[qh++], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= W) continue; const j = yy * W + xx; if (out[j] < 0) { out[j] = out[i]; q[qt++] = j; } } }
    return (m._np = out); }
  var hmPT = { p7: null, kl: null };
  function hmPhaseTimes(h) {   // ab wann gilt alles als Pass 7 / Kingsland: eigene Eingabe → Zuschauer-Daten → KvK-Rechner
    const a = hmSpect() ? (hmWInfoCur(h) || {}) : hmAk(h), ev = hmSched(h), pt = (v) => v ? Date.parse(String(v).length <= 16 ? v + (String(v).includes('T') ? '' : 'T00:00') : v) : null;
    const s7 = ev.find(e => e.kind === 'pass' && e.n === 7)?.ts ?? null, s8 = ev.find(e => e.kind === 'pass' && e.n === 8)?.ts ?? null;
    const cc = String((hmSpect() ? h.wkvk : a.kvk) || '').toUpperCase(), ph = kbKvkPhOf(cc) || (kbSt().kvkEdit || {})[cc]?.ph || {};   // Zeitplan für alle (Ersteller/Admin), sonst eigene Eingabe
    return { p7: pt(a.p7) ?? pt(ph.p7) ?? s7, kl: pt(a.kl) ?? pt(ph.kl) ?? s8, z5: pt(ph.z5), alt: pt(ph.alt), alt2: pt(ph.alt2) };
  }
  function hmIdxOf(m, re) { m._ix = m._ix || {}; if (m._ix[re] == null) m._ix[re] = m.zones.n.findIndex(n => new RegExp(re).test(n || '')); return m._ix[re]; }
  function hmZF(m) { return m._zf || (m._zf = m.zones.n.map(n => /^Altar/.test(n || '') ? 1 : /^Zone 6|^Pass/.test(n || '') ? 2 : 0)); }   // Zonen-Art vorberechnet (läuft für jeden Kampf)
  function hmZoneAt(u, v, m, noPass, t) { const z = m.zones, x = Math.floor(u * z.w), y = Math.floor(v * z.w); if (x < 0 || y < 0 || x >= z.w || y >= z.w) return -1; const k = z.d.charCodeAt(y * z.w + x) - 97;
    if (!noPass) {   // Kämpfe: Altar nur innen (+ 1 Rasterfeld Rand) · alle Pass-7-Bereiche = ein „Pass 7“ · ab Kingsland-Start alles Kingsland
      const p7 = hmIdxOf(m, '^Pass'), kl = hmIdxOf(m, '^Kingsland');
      if (t != null && hmPT.kl && t >= hmPT.kl && kl >= 0) return kl;
      const ZF = hmZF(m); if (ZF[k] === 1) return k;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= z.w || yy >= z.w) continue; const j = z.d.charCodeAt(yy * z.w + xx) - 97; if (ZF[j] === 1) return j; }
      if (t != null && hmPT.p7 && t >= hmPT.p7 && p7 >= 0) return p7;   // ab Pass-7-Start: alles Pass 7
      if (ZF[k] === 2 && p7 >= 0) return p7;   // in Zone 6 wird nicht gekämpft → Pass 7
      return k; }
    if (!/^Pass/.test(z.n[k] || '')) return k;
    for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= z.w || yy >= z.w) continue;
      const j = z.d.charCodeAt(yy * z.w + xx) - 97; if (!/^Pass/.test(z.n[j] || '')) return j; }   // nächste echte Zone
    return k; }
  function hmTCDraw(tcv) {   // 📈 Trade-Verlauf: einzelne Ausreißer werden oben abgeschnitten (Tooltip zeigt den echten Wert)
    const cap = (a, min) => { const v = a.filter(x => x != null).sort((x, y) => x - y); return v.length ? Math.max(min, Math.ceil(v[Math.floor((v.length - 1) * .92)] * 1.25)) : min; }, cT = cap(hmTC.trade, 150), cK = cap(hmTC.kpt, 2), cut = (a, c) => a.map(x => x == null ? null : Math.min(x, c)), raw = [hmTC.kp, hmTC.trade, hmTC.kpt];
    hmTCc = new Chart(tcv, { data: { labels: hmTC.labels, datasets: [
      { type: 'bar', label: 'KP', data: hmTC.kp, yAxisID: 'kp', backgroundColor: hmTC.buff.map(b => b ? 'rgba(245,158,11,.45)' : 'rgba(148,163,184,.18)'), borderWidth: 0 },
      { type: 'line', label: 'Trade %', data: cut(hmTC.trade, cT), yAxisID: 'tr', borderColor: '#34d399', backgroundColor: '#34d399', tension: .3, spanGaps: false, pointRadius: hmTC.trade.map(v => v != null && v > cT ? 4 : 2), pointStyle: hmTC.trade.map(v => v != null && v > cT ? 'triangle' : 'circle') },
      { type: 'line', label: 'KP-Trade', data: cut(hmTC.kpt, cK), yAxisID: 'kt', borderColor: '#60a5fa', backgroundColor: '#60a5fa', tension: .3, spanGaps: false, pointRadius: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { labels: { color: '#cbd5e1', boxWidth: 10 } }, tooltip: { filter: (x) => raw[x.datasetIndex][x.dataIndex] != null, callbacks: { label: (x) => `${x.dataset.label}: ${x.datasetIndex ? dec(raw[x.datasetIndex][x.dataIndex], x.datasetIndex === 1 ? 0 : 2) : short(raw[0][x.dataIndex])}` } } },
        scales: { x: { ticks: { color: '#8796ab', maxTicksLimit: 12 }, grid: { display: false } }, kp: { position: 'right', ticks: { color: '#8796ab', callback: (v) => short(v) }, grid: { display: false } },
          tr: { position: 'left', min: 0, max: cT, ticks: { color: '#34d399', callback: (v) => v + ' %' }, grid: { color: 'rgba(148,163,184,.08)' } }, kt: { display: false, min: 0, max: cK } } } }); }
  function hmDir(n) { return kdLang() ? n : String(n).replace(/\b(NO|SO|O)\b/g, (x) => ({ NO: 'NE', SO: 'SE', O: 'E' })[x]); }   // Himmelsrichtungen auf Englisch
  function hmZCampN(m, z) { const d = kbCampDefs(m.k), c = d && +(d.z || {})[z]; return c ? d.camps[c - 1]?.n || '' : ''; }   // Start-Zone eines Camps → Camp-Name
  function hmZName(h, m, z) { const n = m.zones.n[z] || '–', own = ((h.zn2 || {})[m.k] || {})[z]; if (own) return own; const c = hmZCampN(m, z); if (c) return c; if (/^Pass 7/.test(n)) return 'Pass 7'; const s = n.replace(/\s+(N|NO|NE|O|E|SO|SE|S|SW|W|NW)$/, ''); return hmDir(s === 'Zone' ? n : s); }   // „Zone 5 SO“ → „Zone 5“, Start-Zonen heißen wie ihr Camp
  function hmZBase(h, m, z) { if (!(z >= 0)) return ''; const own = ((h.zn2 || {})[m.k] || {})[z]; if (own) return hmBaseName(own); const r = hmBaseName(m.zones.n[z] || ''); return /^(Zone \d|Pass \d|Altar$|Kingsland)/.test(r) ? r : hmZName(h, m, z); }   // Bereich im Filter („Zone 4 (alle)“)
  function hmKind(r) { if (r.is_pvp) return (r._heat || kbIsPvp(r)) && !kbIsAoo(r) ? 'pvp' : null; const c = kbCatOf(r.npc_btype, r.group_size); return c === 'barb' ? 'barb' : c === 'kahar' ? 'fort' : null; }   // Heatmap-Quelle „fort“ = 👹 Kahar
  function hmKP(r) { return +r.kill_points || +r.group_kill_points || 0; }
  // Lost-Kingdom-Kill-Punkte: T4 = 1, T5 = 5 je schwer verwundeter/getöteter Gegner-Einheit – aus Profil-KP (T4 = 10, T5 = 20) zurückgerechnet
  function hmLK(r) { const n = (+r.enemy_severe || 0) + (+r.enemy_dead || 0), kp = +r.kill_points || 0; if (!n) return 0; const t5 = Math.min(n, Math.max(0, (kp - 10 * n) / 10)); return Math.round((n - t5) + 5 * t5); }
  // eigene Verluste: T5-Anteil aus den KP, die der Gegner an dir gemacht hat (T4 = 10, T5 = 20 KP je Einheit)
  function hmOwnT5(r) { const n = (+r.self_severe || 0) + (+r.self_dead || 0), ekp = +r.enemy_kill_points || 0; if (!n || !ekp) return 0; return Math.min(1, Math.max(0, (ekp - 10 * n) / (10 * n))); }
  function hmSum(pts) { const o = { n: 0, ekp: 0, kp: 0, lk: 0, lkD: 0, lkH: 0, dead: 0, sev: 0, eLoss: 0, acc: 0, heal: 0, first: null, kpS: 0, ekpS: 0, rkp: 0, rekp: 0, rn: 0 };
    pts.forEach(p => { const r = p.r; if (r._heat && r.is_pvp) return; o.n++; o.kp += hmKP(r); o.lk += hmLK(r); o.dead += +r.self_dead || 0; o.sev += +r.self_severe || 0; o.eLoss += (+r.enemy_dead || 0) + (+r.enemy_severe || 0); o.acc += +r.acclaim || 0; o.ekp += +r.enemy_kill_points || 0;
      { const f = hmOwnT5(r); o.lkD += (+r.self_dead || 0) * (1 + 4 * f); o.lkH += (+r.self_severe || 0) * (1 + 4 * f); }   // LK Deads (Tote) / LK Heal (schwer Verwundete): T4 = 1, T5 = 5
      if (p.grp || p.joined || +r.group_size > 1) { o.rkp += hmKP(r); o.rekp += +r.enemy_kill_points || 0; o.rn++; } else { o.kpS += hmKP(r); o.ekpS += +r.enemy_kill_points || 0; } o.heal += +r.self_healing || 0; if (o.first == null || p.t < o.first) o.first = p.t; });
    o.lkD = Math.round(o.lkD); o.lkH = Math.round(o.lkH);
    o.kpt = o.ekpS > 0 ? o.kpS / o.ekpS : (o.kpS ? Infinity : null);   // KP-Trade: deine KP ÷ KP des Gegners – ohne Rally/Garnison
    o.rkpt = o.rekp > 0 ? o.rkp / o.rekp : (o.rkp ? Infinity : null);   // eigener Wert für Rally/Garnison
    o.trade = o.dead + o.sev > 0 ? o.eLoss / (o.dead + o.sev) : (o.eLoss ? Infinity : null); return o; }
  function hmKptTxt(t) { return t == null ? '–' : t === Infinity ? '∞' : (t >= 10 ? Math.round(t) : t.toFixed(2)) + ' : 1'; }
  function hmTradeTxt(t) { return t == null ? '–' : t === Infinity ? '∞' : Math.round(t * 100) + ' %'; }
  function hmWhen(t) { return t == null ? '' : new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  function hmRange(h, fights) { const f = h.fight && (fights || []).find(x => x.id === h.fight); if (f) return [f.a - 10 * 6e4, f.b + 10 * 6e4];
    const now = Math.floor(Date.now() / 6e4) * 6e4, s = hmStart(h), ks = s ? Date.parse(s + 'T00:00:00Z') : null;
    if (h.t === 'd1' || h.t === 'd3' || h.t === 'd7') return [now - (+h.t.slice(1)) * 864e5, null];
    if (h.t === 'day' && h.day) { const a = Date.parse(h.day + 'T00:00:00Z'); return [a, a + 864e5 - 1]; }
    if (h.t === 'custom') return [h.from ? new Date(h.from).getTime() : ks, h.to ? new Date(h.to).getTime() : null];
    return [ks, hmEnd(h)];
  }
  var hmPtsMemo = { ref: null, rx: null, m: new Map() };
  function hmIdx(L, t, incl) { let a = 0, b = L.length; while (a < b) { const c = (a + b) >> 1; if (incl ? L[c].t <= t : L[c].t < t) a = c + 1; else b = c; } return a; }   // erste Stelle mit Zeit ≥ t (incl: > t) in einer nach Zeit sortierten Liste
  function hmPoints(st, src, range, withMates, pend) {   // Punkte des gewählten KvK: einmal komplett rechnen, jeder Zeitraum ist danach nur noch ein Ausschnitt davon
    const h0 = hmCfg(st), key = JSON.stringify([kbHeatV, src, pend ? (kbPend.get(hmAcc(h0)) || []).length : -1, !!withMates, withMates && hmMates ? hmMates.map(f => f.gid) : 0, h0.hf, h0.ht, h0.map, h0.ux, h0.uy, hmAcc(h0), h0.watch, h0.wkvk, hmSpect(), hmPhaseTimes(h0)]), n = (kbRows || []).length + (kxRally || []).length;
    if (hmPtsMemo.ref !== kbRows || hmPtsMemo.rx !== kxRally || hmPtsMemo.n !== n) hmPtsMemo = { ref: kbRows, rx: kxRally, n, m: new Map() };
    let c = hmPtsMemo.m.get(key); if (!c) { if (hmPtsMemo.m.size > 8) hmPtsMemo.m.clear(); c = { all: hmPoints0(st, src, withMates, pend), cut: new Map() }; hmPtsMemo.m.set(key, c); } else hmPT = hmPhaseTimes(h0);
    const [from, to] = range; if (from == null && to == null) return c.all;
    const rk = from + '|' + to; let v = c.cut.get(rk); if (!v) { if (c.cut.size > 20) c.cut.clear(); v = c.all.slice(from == null ? 0 : hmIdx(c.all, from), to == null ? c.all.length : hmIdx(c.all, to, true)); c.cut.set(rk, v); }
    return v;
  }
  function hmPoints0(st, src, withMates, pend) {
    const h = hmCfg(st), m = hmMap(h), sid = hmSid(h), acc = hmAcc(h), mates = withMates && hmMates ? new Map(hmMates.map((f, i) => [f.gid, i])) : new Map();
    const tm = (x) => { const q = /^(\d{1,2}):(\d{2})$/.exec(x || ''); return q ? +q[1] * 60 + +q[2] : null; }, hf = tm(h.hf) ?? (h.ht ? 0 : null), ht = tm(h.ht) ?? 1439; hmPT = hmPhaseTimes(h);
    const sp = hmSpect(), ws = sp ? hmWatchSet(h) : null, out = [], own = (pid) => acc ? String(pid) === acc : sp ? ((!ws || ws.has(String(pid))) && (!h.watch || String(pid) === h.watch)) : kbMine(pid);
    const add = (r, joined, pe) => { const kd = hmKind(r); if (!kd) return; const city = !joined && kd === 'pvp' && +r.group_size > 1 && r.city_x != null && r.pos_x != null && Math.hypot(+r.pos_x - +r.city_x, +r.pos_y - +r.city_y) <= 30;   // City-Rally nur bei Gruppenkampf (Garnison) – normale Kämpfe neben der Stadt zählen normal
      const grp = joined || city || (+r.group_size > 1 && kd === 'pvp');
      if (src === 'rally' ? !(grp && kd === 'pvp') : ((src !== 'all' && kd !== src) || (grp && kd === 'pvp'))) return;   // Rally/Garnison/City-Rally zählen nicht zu den normalen Kämpfen
      if (!joined && sid && r.server_id != null && +r.server_id !== sid) return;
      const mine = own(r.player_id), fi = mates.get(String(r.player_id)); if (!mine && fi == null) return; if (!mine && kd !== 'pvp') return;   // Barbaren anderer bleiben privat
      if (!hmIn(r.pos_x, r.pos_y, r.map_role)) return;
      const t = r.battle_start ? Date.parse(r.battle_start) : NaN; if (!(t > 0)) return;
      if (hf != null) { const d = new Date(t), mm = d.getHours() * 60 + d.getMinutes(); if (hf <= ht ? (mm < hf || mm > ht) : (mm < hf && mm > ht)) return; }   // Uhrzeit-Fenster (z. B. 15–18 Uhr)
      const [u, v] = hmXY(+r.pos_x, +r.pos_y, h, m); out.push({ r, k: kd, u, v, t, mine, fi: mine ? -1 : fi, z: hmZoneAt(u, v, m, kd !== 'pvp', t), joined, grp, city, pil: mine && kd === 'pvp' && !joined && kbPilotRow(r), pend: !!pe }); };   // Pass 7 nur für Kämpfe
    const have = new Set(); (kbRows || []).forEach(r => { if (r._syn) return; have.add(r.mail_id + '|' + r.opponent_id); add(r, false); });
    (kbHeat || []).forEach(p => { if (have.has(p.mail_id + '|' + p.opp)) return; add({ mail_id: p.mail_id, opponent_id: p.opp, player_id: p.player_id, battle_start: p.t, server_id: p.server_id, map_role: p.map_role, pos_x: p.x, pos_y: p.y, city_x: p.cx, city_y: p.cy, npc_btype: p.kind, npc_level: p.lv, group_size: p.grp, is_pvp: !!p.pvp, kill_points: 0, enemy_troops_start: 1, enemy_dead: 1, _heat: true }, false); });   // gesicherte Punkte, die nicht mehr als Einzelzeile da sind
    (kxRally || []).forEach(r => { if (r.pos_x != null) add({ ...r, kill_points: r.group_kill_points }, true); });
    if (pend && !sp && kbOwnIds().has(acc)) (kbPend.get(acc) || []).forEach(r => add(r, false, true));
    return out.sort((a, b) => a.t - b.t);
  }
  // Kalender (KvK-Rechner): Pass-/Altar-Zeiten – Ersatz, wenn der Ort nichts Eindeutiges sagt
  function hmSched(h) {
    const s = hmStart(h), c = hmCalc(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s), ak = hmSpect() ? null : hmAk(h), sh = kbKvkPhOf(hmSpect() ? h.wkvk : ak?.kvk) || {}, lp = (v) => v ? Date.parse(v) : null;
    if (!m) { const ev0 = []; [[4, 'z5'], [4, 'p4'], [7, 'p7'], [8, 'kl']].forEach(([n, k]) => { if (lp(sh[k])) ev0.push({ kind: 'pass', n, ts: lp(sh[k]) }); }); ['alt', 'alt2'].forEach(k => { if (lp(sh[k])) ev0.push({ kind: 'altar', ts: lp(sh[k]) }); }); return ev0.sort((a, b) => a.ts - b.ts); }
    const HR = 36e5, DY = 864e5, MN = 6e4, base = Date.UTC(+m[1], +m[2] - 1, +m[3]), lay = c?.layout || hmMap(h).lay;
    const S = lay === 'lk1' ? { p4: 5 * DY + 21 * HR + 46 * MN, rel: { 5: [4, 8 * DY], 6: [4, 10 * DY + 9 * HR + 31 * MN], 7: [6, 9 * DY], 8: [6, 12 * DY] }, altar: { from: 6, off: 48 * HR, every: 86, count: 8 } }
      : { p4: 7 * DY, rel: { 5: [4, 7 * DY], 6: [4, 8 * DY], 7: [4, 17 * DY], 8: [4, 21 * DY] } };
    const pu = (v) => { const x = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v || ''); return x ? Date.UTC(+x[1], +x[2] - 1, +x[3], +x[4], +x[5]) : null; }, pa = c?.passAt || {}, at = {};
    const shN = { 4: lp(sh.z5) ?? lp(sh.p4), 7: lp(sh.p7), 8: lp(sh.kl) };   // Zone 5 = Pass 4   // vom Ersteller gesetzte Zeiten gehen vor
    at[4] = shN[4] ?? pu(pa[4]) ?? base + S.p4; [5, 6, 7, 8].forEach(n => { const r = S.rel[n]; at[n] = shN[n] ?? pu(pa[n]) ?? at[r[0]] + r[1]; });
    const ev = [4, 5, 6, 7, 8].map(n => ({ kind: 'pass', n, ts: at[n] }));
    if (lp(sh.alt)) { ev.push({ kind: 'altar', ts: lp(sh.alt) }); if (lp(sh.alt2)) ev.push({ kind: 'altar', ts: lp(sh.alt2) }); }
    else if (S.altar) for (let i = 0; i < S.altar.count; i++) ev.push({ kind: 'altar', ts: at[S.altar.from] + S.altar.off + i * S.altar.every * HR });
    return ev;
  }
  function hmBaseName(n) { n = n || ''; const m = /^(Zone \d|Pass \d)/.exec(n); return m ? m[1] : /^Altar/.test(n) ? 'Altar' : /^Kingsland/.test(n) ? 'Kingsland' : n; }
  function hmFightName(h, m, zs, a, b) {   // Ort: Altar-Kästchen, Kingsland, Pass 7 (Grenze Zone 6/Zone 6), Zone 4/5/6 – sonst Kalender
    const zb = (z) => String(m.zones.n[z] || '').replace(/^Pass 7.*/, 'Pass 7').replace(/\s+(N|NO|NE|O|E|SO|SE|S|SW|W|NW)$/, ''), n1 = zs[0] ? zb(zs[0][0]) : '', n2 = zs[1] && zs[1][1] >= zs[0][1] * .3 ? zb(zs[1][0]) : '';
    if (/^Zone 6/.test(n1) && /^Zone 6/.test(n2)) return 'Pass 7'; if (n1) return hmBaseName(n1);
    const ev = hmSched(h); if (ev.some(e => e.kind === 'altar' && a <= e.ts + 3 * 36e5 && b >= e.ts - 30 * 6e4)) return 'Altar';
    const p = ev.filter(e => e.kind === 'pass' && e.ts <= b + 30 * 6e4 && a - e.ts <= 72 * 36e5).sort((x, y) => y.ts - x.ts)[0];
    return p ? (({ 4: 'Zone 4', 7: 'Pass 7', 8: 'Kingsland' })[p.n] || 'Pass ' + p.n) : 'Kampf';
  }
  var hmFM = { pts: null, sig: '', v: null };
  function hmFights(st) {   // Schlachten: deine PvP-Kämpfe im KvK, Pause > 45 min = neue Schlacht
    const h = hmCfg(st), m = hmMap(h), s = hmStart(h), pts = hmPoints(st, 'pvp', [s ? Date.parse(s + 'T00:00:00Z') : null, null], false), sig = [m.k, Math.floor(Date.now() / 6e4), JSON.stringify([h.fn, h.zn2[m.k]])].join('|'), out = []; let cur = null;
    if (hmFM.pts === pts && hmFM.sig === sig) return hmFM.v;
    pts.forEach(p => { if (!p.mine) return; if (!cur || p.t - cur.b > 45 * 6e4 || Math.floor(p.t / 864e5) !== Math.floor(cur.a / 864e5)) { cur = { a: p.t, b: p.t, kp: 0, n: 0, zk: new Map(), u0: 1, v0: 1, u1: 0, v1: 0, pts: [] }; out.push(cur); }
      const kp = hmKP(p.r); cur.b = p.t; cur.kp += kp; cur.n++; cur.pts.push(p); cur.zk.set(p.z, (cur.zk.get(p.z) || 0) + kp);
      cur.u0 = Math.min(cur.u0, p.u); cur.v0 = Math.min(cur.v0, p.v); cur.u1 = Math.max(cur.u1, p.u); cur.v1 = Math.max(cur.v1, p.v); });
    const big = Math.max(0, ...out.map(f => f.kp));
    const L = out.filter((f, i) => (f.n >= 3 && f.kp >= Math.max(500000, big * .05)) || (i === out.length - 1 && Date.now() - f.b < 45 * 6e4)).map(f => {
      const zs = [...f.zk.entries()].filter(([z]) => z >= 0).sort((a, b) => b[1] - a[1]), id = String(f.a), auto = hmFightName(h, m, zs, f.a, f.b);
      return { ...f, id, z: zs[0] ? zs[0][0] : -1, auto, live: Date.now() - f.b < 45 * 6e4 };
    });
    const cnt = {}, idx = {}; L.forEach(f => cnt[f.auto] = (cnt[f.auto] || 0) + 1);
    L.forEach(f => { f.base = f.auto; if (cnt[f.auto] > 1) { idx[f.auto] = (idx[f.auto] || 0) + 1; f.auto += ' ' + idx[f.auto]; } f.name = h.fn[f.id] || f.auto; });   // Altar 1, Altar 2 …
    hmFM = { pts, sig, v: L.reverse() }; return hmFM.v;
  }
  // ---------- Freunde, Königreich, Sichtbarkeit ----------
  async function hmLoadMates() {
    if (hmMatesLoading || hmMates) return; hmMatesLoading = true; const out = new Map();
    try { const db = RokAuth?.db?.(), me = RokAuth?.userId?.(); if (!db || !me) throw 0; const ids = new Map();
      try { const rel = await db.from('friendships').select('a,b,status').or(`a.eq.${me},b.eq.${me}`); (rel.data || []).filter(x => x.status === 'accepted').forEach(x => ids.set(x.a === me ? x.b : x.a, 'f')); } catch {}
      try { const my = await db.from('kingdom_members').select('kingdom_id,status').eq('user_id', me); const kid = (my.data || []).find(x => x.status === 'member')?.kingdom_id;
        if (kid) { const mem = await db.from('kingdom_members').select('user_id,status').eq('kingdom_id', kid); (mem.data || []).filter(x => x.status === 'member' && x.user_id !== me && !ids.has(x.user_id)).forEach(x => ids.set(x.user_id, 'k')); } } catch {}
      if (ids.size) { let lb = await db.from('leaderboard').select('user_id,username,governor_id,heat_share').in('user_id', [...ids.keys()]);
        if (lb.error) { hmShareCol = false; lb = await db.from('leaderboard').select('user_id,username,governor_id').in('user_id', [...ids.keys()]); }
        (lb.data || []).filter(x => !hmShareCol || x.heat_share === true).forEach(x => { const g = String(x.governor_id || '').replace(/\D/g, ''); if (g && !kbMine(g)) out.set(g, { gid: g, name: x.username || 'Spieler', kind: ids.get(x.user_id) }); }); }
    } catch {}
    hmMates = [...out.values()].sort((a, b) => (a.kind > b.kind ? 1 : -1) || a.name.localeCompare(b.name)); hmMatesLoading = false; if (R.view === 'battles' && kbSt().page === 'heat') renderKampf();
  }
  async function hmLoadShare() { if (hmShare != null) return; hmShare = false; let was = false;
    try { const db = RokAuth?.db?.(), me = RokAuth?.userId?.(); if (!db || !me) return; const q = await db.from('leaderboard').select('heat_share').eq('user_id', me).maybeSingle(); if (q.error) { hmShareCol = false; return; } hmShare = !!q.data?.heat_share; } catch {}
    finally { if (hmShare !== was && R.view === 'battles' && kbSt().page === 'heat') renderKampf(); else { const b = document.querySelector('[data-hmshare]'); if (b) b.innerHTML = hmShare ? '👁️ <span>Für Freunde &amp; Königreich sichtbar</span>' : '🔒 <span>Privat</span>'; } } }
  async function hmSetShare(v) { try { const db = RokAuth?.db?.(), me = RokAuth?.userId?.(); if (!db || !me) return; const q = await db.from('leaderboard').update({ heat_share: v }).eq('user_id', me);
      if (q.error) { hmAsk('Sichtbarkeit', '', null, 'Konnte nicht gespeichert werden – fehlt das neue SQL (heat_share)?'); return; } hmShare = v; } catch {} renderKampf(); }
  function hmCity(gid) { const h = hmCfg(kbSt()), sid = gid ? null : hmSid(h), me = hmAcc(h);
    return (kbRows || []).find(r => (gid ? String(r.player_id) === gid : (me ? String(r.player_id) === me : kbMine(r.player_id))) && (!sid || +r.server_id === sid) && hmIn(r.city_x, r.city_y, r.map_role)); }
  // ---------- schönes Eingabefenster (statt Browser-Prompt) ----------
  function hmAsk(title, value, onOk, msg, ph) {
    document.getElementById('hmAsk')?.remove(); const d = document.createElement('div'); d.id = 'hmAsk'; d.className = 'fixed inset-0 z-[90] grid place-items-center bg-black/60 backdrop-blur-sm p-4';
    d.innerHTML = `<div class="panel rounded-2xl p-5 w-full max-w-sm border border-gold-500/40"><h3 class="font-display text-lg text-gold-300 mb-1">${esc(title)}</h3>${msg ? `<p class="text-xs text-slate-400 mb-3">${esc(msg)}</p>` : ''}
      ${onOk ? `<input id="hmAskIn" value="${esc(value || '')}" placeholder="${esc(ph || '')}" maxlength="40" class="w-full bg-ink-950 border border-ink-600 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500">` : ''}
      <div class="flex justify-end gap-2 mt-4">${onOk ? '<button type="button" data-x class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-sm">Abbrechen</button><button type="button" data-ok class="px-4 py-1.5 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm hover:bg-gold-400">Speichern</button>' : '<button type="button" data-x class="px-4 py-1.5 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm">OK</button>'}</div></div>`;
    document.body.appendChild(d); const inp = d.querySelector('#hmAskIn'); inp?.focus(); inp?.select();
    const close = () => d.remove(), ok = () => { const v = inp ? inp.value.trim() : ''; close(); onOk && onOk(v); };
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) close(); else if (e.target.closest('[data-ok]')) ok(); });
    inp?.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); });
  }
  // ---------- Darstellung ----------
  function hmHeroes(march) { return String(march || '').split(' / ').slice(0, 2).map(n => hmHeroImg(n, 'w-7 h-7 rounded-lg')).join(''); }
  function hmMarches(pts, src) {   // jeder Marsch: KP, Verdienst, Trade (Kämpfe) bzw. Anzahl (Barbaren/Forts)
    const M = new Map(); pts.forEach(p => { const k = p.joined ? 'Rally (Teilnehmer)' : kbMarchOf(p.r); (M.get(k) || M.set(k, []).get(k)).push(p); });
    return [...M.entries()].map(([k, v]) => { const c = {}; v.forEach(p => { const t = p.r && !p.joined ? kbTT(p.r, 'self') : null; if (t) c[t] = (c[t] || 0) + 1; }); return [k, hmSum(v), Object.keys(c).sort((a, b) => c[b] - c[a])[0]]; }).sort((a, b) => src === 'pvp' ? b[1].kp - a[1].kp : b[1].n - a[1].n);
  }
  function hmMarchTable(list, src, small) {
    return `<table class="w-full ${small ? 'text-[11px]' : 'text-xs'}"><tbody>${list.map(([k, w]) => `<tr class="border-t border-ink-800/60"><td class="py-1 pr-1"><div class="flex items-center gap-1.5 min-w-0">${k.startsWith('Rally') ? '<span class="w-7 h-7 rounded-lg grid place-items-center bg-sky-500/15 border border-sky-500/40">🛡️</span>' : `<span class="flex gap-0.5 shrink-0">${hmHeroes(k)}</span>`}${small ? '' : `<span class="truncate text-slate-300" translate="no" title="${esc(k)}">${esc(k)}</span>`}</div></td>
      ${src === 'pvp' ? `<td class="py-1 text-right tabular-nums text-gold-200 whitespace-nowrap">🏆 ${short(w.kp)}</td><td class="py-1 pl-2 text-right tabular-nums text-sky-200 whitespace-nowrap">🎖️ ${w.acc ? short(w.acc) : '–'}</td><td class="py-1 pl-2 text-right tabular-nums whitespace-nowrap ${w.trade >= 1 ? 'text-emerald-300' : 'text-red-300'}">⚖️ ${hmTradeTxt(w.trade)}</td>` : `<td class="py-1 text-right tabular-nums">${src === 'barb' ? '🪓' : '🏰'} ${fmt(w.n)}</td>`}</tr>`).join('')}</tbody></table>`;
  }
  var hmSM = null;   // Grundlage für den eingestellten Filter (Punkte, Zonen-Werte) – Klicks, Zoom und Zeitleiste rechnen nur noch das Nötigste
  function hmState(st, lite) {   // lite = Zeitleiste läuft: Zonen-Werte nur alle paar Bilder neu
    const h = hmCfg(st), m = hmMap(h), fights = h.src === 'pvp' || h.src === 'all' ? hmFights(st) : [];
    if (h.fight && !fights.some(f => f.id === h.fight)) h.fight = null;
    const range = hmRange(h, fights), raw = hmPoints(st, h.src, range, h.fr, true), kk = () => [m.k, h.pil || '', h.src, h.march, h.campF || 0, h.campF ? kbCampNow()?.sig : 0, h.zb, h.iso, h.cut, JSON.stringify(h.zn2[m.k] || 0)].join('|');
    let B = hmSM && hmSM.raw === raw && hmSM.kk === kk() ? hmSM : null;
    if (!B) {
      const PC = { own: 0, pil: 0, pend: 0 }; raw.forEach(p => { if (!p.mine || p.k !== 'pvp' || p.joined || p.r._heat) return; if (p.pil) { PC.pil++; if (p.pend) PC.pend++; } else PC.own++; });
      const full = h.pil === 'off' && PC.pil ? raw.filter(p => !p.pil) : raw, np = PC.pend && h.pil !== 'off' ? (L) => L.filter(p => !p.pend) : (L) => L, allA = np(full);   // np: ohne die noch nicht freigegebenen (die sind nur Punkte auf der Karte)
      const mk = (p) => p.joined ? 'Rally (Teilnehmer)' : kbMarchOf(p.r), marches = [...new Set(allA.filter(p => p.mine).map(mk))].sort(); if (h.march && !marches.includes(h.march)) h.march = '';
      const cf = +h.campF || 0, CX = cf ? kbCampNow() : null, kf = cf ? anaKdOf() : null, allM0 = h.march ? full.filter(p => !p.mine || mk(p) === h.march) : full, allM = CX ? allM0.filter(p => p.k === 'pvp' && (p.joined ? false : (CX.K.get(kf(p.r))?.c || 0) === cf)) : allM0, zbOf = (z) => hmZBase(h, m, z);
      if (h.zb && !allM.some(p => p.mine && zbOf(p.z) === h.zb)) h.zb = '';   // Zonen-Filter ohne Kämpfe im Zeitraum (z. B. „Pass 7“ nach Kingsland-Start) → aufheben, sonst bleibt die Karte leer
      const all0 = h.zb ? allM.filter(p => zbOf(p.z) === h.zb) : allM;
      if (h.iso != null && !all0.some(p => p.z === h.iso)) h.iso = null;   // „Nur diese Zone“ ohne Kämpfe (andere Karte / anderer Account / anderer Zeitraum) → aufheben
      const cutS = hmCutSet(h, m), a1 = h.iso != null ? all0.filter(p => p.z === h.iso) : all0, all = cutS ? a1.filter(p => hmInCut(p, m, cutS)) : a1;   // ✂️ Ausschnitt: nur Kämpfe darin
      const M = new Map(), L = []; all.forEach(p => { if (p.k !== 'pvp') { L.push(p); return; } const k = (p.mine ? 'm' : 'f' + p.fi) + '|' + p.r.mail_id, o = M.get(k);   // ein Bericht = ein Punkt
        if (o) { o.kp += hmKP(p.r); o.n++; } else { const q = { ...p, kp: hmKP(p.r), n: 1 }; M.set(k, q); L.push(q); } });
      const lastP = new Map(); allA.forEach(p => { if (p.k !== 'pvp' || (!p.mine && p.fi < 0)) return; const k = String(p.r.player_id), o = lastP.get(k); if (!o || p.t > o.t) lastP.set(k, p); });
      const zb = new Map(), zc = []; allM.forEach(p => { if (!p.mine || p.z < 0 || p.pend) return; const b = zc[p.z] || (zc[p.z] = zbOf(p.z)), o = zb.get(b) || { b, kp: 0, n: 0 }; o.kp += hmKP(p.r); o.n++; zb.set(b, o); });
      const zsF = (X) => hmZoneStats(h.src === 'all' ? X.filter(p => p.k === 'pvp') : X), a0n = np(all0), an = a0n === all0 && all === all0 ? a0n : np(all), zs = zsF(an);
      B = hmSM = { raw, PC, allA, kk: kk(), marches, all0: a0n, all: an, merged: L, lastP, zs, zsAll: all0 === all ? zs : zsF(a0n), zsF, zbList: [...zb.values()].sort((a, b) => b.kp - a.kp || b.n - a.n), t0: all.length ? all[0].t : Date.now(), t1: all.length ? all[all.length - 1].t : Date.now() };
    }
    const { all, all0, allA, t0, t1 } = B, cur = h.tl == null ? null : Math.min(t1, Math.max(t0, h.tl)), win = (L) => cur == null ? L : L.slice(h.trail ? hmIdx(L, cur - h.trail) : 0, hmIdx(L, cur, true));
    const upto = cur == null ? all : all.slice(0, hmIdx(all, cur, true)), live = [];
    B.lastP.forEach((p, k) => { if (Date.now() - p.t < 15 * 6e4) live.push({ k, p, name: p.mine ? hmPName(k, p.r.self_name) : (hmMates?.[p.fi]?.name || hmPName(k, p.r.self_name)) }); });   // live = Kampf in den letzten 15 min
    let zs = B.zs; if (cur != null) { if (lite && B.zsC && performance.now() - B.zsT < 450) zs = B.zsC; else { zs = B.zsC = B.zsF(upto); B.zsT = performance.now(); } }
    return { B, PC: B.PC, h, m, fights, marches: B.marches, live, zbList: B.zbList, allA, all0, all, upto, dots: win(all), dotsM: win(B.merged), t0, t1, cur, zs, zsAll: B.zsAll };
  }
  function hmPName(pid, nm) { return kbIdName(pid) || nm || String(pid); }
  function hmZoneStats(pts) {
    const Z = new Map();
    pts.forEach(p => { if (p.z < 0) return; const o = Z.get(p.z) || { z: p.z, mine: [], who: new Map(), pn: new Map(), ally: new Map(), su: 0, sv: 0, sc: 0 };
      const key = p.mine ? 'p' + p.r.player_id : 'm' + p.fi; (o.who.get(key) || o.who.set(key, []).get(key)).push(p); if (p.mine) o.pn.set(String(p.r.player_id), p.r.self_name);
      if (p.mine) { o.mine.push(p); o.su += p.u; o.sv += p.v; o.sc++; if (p.r.enemy_alliance) o.ally.set(p.r.enemy_alliance, (o.ally.get(p.r.enemy_alliance) || 0) + 1); }
      Z.set(p.z, o); });
    return [...Z.values()].filter(o => o.sc).map(o => { const me = hmSum(o.mine); return { ...o, ...me, whoSum: new Map([...o.who].map(([k, v]) => [k, hmSum(v)])), mu: o.su / o.sc, mv: o.sv / o.sc }; })
      .sort((a, b) => b.kp - a.kp || b.n - a.n);
  }
  function hmWho(o) {   // Spieler in einer Zone, bester zuerst
    return [...o.whoSum.entries()].map(([k, w]) => { const mate = k[0] === 'm' ? hmMates?.[+k.slice(1)] : null, pid = k[0] === 'p' ? k.slice(1) : '';
      return { k, w, name: mate ? mate.name : hmPName(pid, o.pn.get(pid)), tag: mate ? (mate.kind === 'k' ? '👑' : '🤝') : '', col: mate ? HM_COL[+k.slice(1) % HM_COL.length] : '#f5c542' }; })
      .sort((a, b) => b.w.kp - a.w.kp || b.w.n - a.w.n);
  }
  function hmMarkCard(S, o) {   // Marker auf der Karte: nur Zone, Name, KP und Trade – alles Weitere rechts
    const { h, m } = S, pvp = h.src === 'pvp' || h.src === 'all' || h.src === 'rally', sel = h.pop === o.z, ppl = hmWho(o);
    const names = ppl.slice(0, 2).map(x => esc(x.name)).join(', ') + (ppl.length > 2 ? ` +${ppl.length - 2}` : '');
    return `<div class="rounded-xl border ${sel ? 'border-white ring-2 ring-amber-400' : 'border-amber-400/70'} bg-ink-950/90 px-2 py-1 shadow-xl text-[11px] text-slate-200 max-w-[16rem]">
      <div class="flex items-center gap-1.5 whitespace-nowrap"><b class="text-gold-300" translate="no">📍 ${esc(hmZName(h, m, o.z))}</b><span class="text-cyan-200 truncate" translate="no">· ${names}</span></div>
      <div class="whitespace-nowrap">${pvp ? `🏆 <b class="text-gold-200">${short(o.kp)}</b> · ⚖️ <b class="${o.trade >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmTradeTxt(o.trade)}</b> · 🔁 <b class="${o.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmKptTxt(o.kpt).replace(' : ', ':')}</b>` : `${h.src === 'barb' ? '🪓' : '👹'} <b class="text-gold-200">${fmt(o.n)}</b>`}</div></div>`;
  }
  function hmLivePanel(S) {   // rechts: gewählte Zone (Marker anklicken oder Auswahl) – sonst die aktuelle Schlacht
    const { h, m, fights, zs } = S, pvp = h.src === 'pvp' || h.src === 'all' || h.src === 'rally', zo = h.pop != null ? zs.find(o => o.z === h.pop) : null, spect = hmSpect();
    const f = !zo && pvp ? ((h.fight && fights.find(x => x.id === h.fight)) || fights[0]) : null;
    const pts = zo ? zo.mine : f ? (S.cur != null ? f.pts.filter(p => p.t <= S.cur) : f.pts) : [], o = hmSum(pts);
    const big = (l, v, c) => `<div class="rounded-xl bg-ink-900/80 border border-ink-700 p-2"><div class="text-[10px] text-slate-400">${l}</div><div class="text-lg font-bold tabular-nums ${c}">${v}</div></div>`;
    const sel = `<select data-hmpanel class="w-full bg-ink-950 border border-gold-500/40 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-gold-500 mb-2">${pvp ? '<option value="">⚔️ Aktuelle Schlacht</option>' : '<option value="">📍 Zone wählen …</option>'}${zs.map(z => `<option value="${z.z}" ${h.pop === z.z ? 'selected' : ''}>📍 ${esc(hmZName(h, m, z.z))} – ${pvp ? short(z.kp) : fmt(z.n)}</option>`).join('')}</select>`;
    const ppl = zo ? hmWho(zo) : (() => { const W = new Map(); pts.forEach(p => { const k = String(p.r.player_id); (W.get(k) || W.set(k, { name: hmPName(k, p.r.self_name), pts: [] }).get(k)).pts.push(p); });
      return [...W.values()].map(x => ({ name: x.name, w: hmSum(x.pts), col: '#f5c542', tag: '' })).sort((a, b) => b.w.kp - a.w.kp); })();
    const rank = ppl.length > 1 || spect ? `<div class="mt-2 text-[10px] uppercase tracking-wider text-slate-500">Spieler</div><table class="w-full text-xs"><tbody>${ppl.map((r, i) => `<tr class="border-t border-ink-800/60"><td class="py-1 pr-1 text-slate-500 tabular-nums">${i + 1}.</td><td class="truncate"><span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${r.col}"></span><span translate="no">${esc(r.name)}</span> ${r.tag}</td><td class="text-right tabular-nums text-gold-200">${pvp ? short(r.w.kp) : fmt(r.w.n)}</td>${pvp ? `<td class="pl-2 text-right tabular-nums ${r.w.trade >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmTradeTxt(r.w.trade)}</td>` : ''}</tr>`).join('')}</tbody></table>` : '';
    const ally = zo && zo.ally.size ? `<div class="mt-2 text-[11px] text-red-200"><span class="text-slate-500">Gegner:</span> <span translate="no">${[...zo.ally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([a, n]) => `[${esc(a)}] ${n}`).join(' · ')}</span></div>` : '';
    const title = zo ? `📍 <span translate="no">${esc(hmZName(h, m, zo.z))}</span>` : f ? `⚔️ <span translate="no">${esc(f.name)}</span>` : '';
    const when = zo ? `<span>erste KP</span> ${hmWhen(o.first)}` : f ? `${hmWhen(f.a)} – ${new Date(S.cur != null ? Math.min(S.cur, f.b) : f.b).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}` : '';
    const tiles = pvp ? `${big('🏆 Kill Points', short(o.kp), 'text-gold-200')}${big('🏟️ LK Kills', short(o.lk), 'text-amber-200')}${big('🪦 LK Deads', short(o.lkD), 'text-red-200')}${big('💉 LK Heal', short(o.lkH), 'text-emerald-200')}${big('💀 Deads', short(o.dead), 'text-red-300')}${big('⚖️ Trade', hmTradeTxt(o.trade), o.trade >= 1 ? 'text-emerald-300' : 'text-red-300')}${big('🔁 KP-Trade', hmKptTxt(o.kpt), o.kpt >= 1 ? 'text-emerald-300' : 'text-red-300')}${o.rn ? big('🛡️ Rally/Garnison KP-Trade', hmKptTxt(o.rkpt), o.rkpt >= 1 ? 'text-emerald-300' : 'text-red-300') : ''}${big('🗡️ Gegner-KP', short(o.ekp), 'text-red-200')}${big('🎖️ Verdienst', o.acc ? short(o.acc) : '–', 'text-sky-200')}${big('💚 Heilung', short(o.heal), 'text-emerald-200')}`
      : big(h.src === 'barb' ? '🪓 Barbaren' : '👹 Kahar', fmt(o.n), 'text-gold-200');
    return `<div>
      <div class="flex items-center justify-between gap-2 mb-2"><h3 class="font-display text-base text-gold-300">${f?.live ? '<span class="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse mr-1"></span><span>Kampf läuft</span>' : '📊 <span>Werte</span>'}</h3>
        <label class="flex items-center gap-1 text-[11px] text-slate-400" title="Lädt jede Minute neue Kampfberichte nach"><input type="checkbox" data-hmlive ${h.live ? 'checked' : ''} class="accent-red-500"> <span>🔴 Live</span></label></div>
      ${sel}
      ${!pts.length ? '<div class="text-xs text-slate-500">Noch keine Kämpfe.</div>' : `
      <div class="text-sm text-slate-100 font-semibold">${title}</div>
      <div class="text-[10px] text-slate-500 mb-2">${when} · ${fmt(o.n)} <span>Kämpfe</span></div>
      ${zo ? `<div class="flex gap-1 mb-2"><button type="button" data-hmiso2="${zo.z}" class="px-2 py-0.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-[11px]">${h.iso === zo.z ? '✕ <span>Alle Zonen</span>' : '🔍 <span>Nur diese Zone</span>'}</button><button type="button" data-hmzren2="${zo.z}" class="px-2 py-0.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-[11px]">✏️ <span>Umbenennen</span></button></div>` : ''}
      <div class="grid grid-cols-2 gap-1.5">${tiles}</div>${rank}
      <div class="mt-2 text-[10px] uppercase tracking-wider text-slate-500">Märsche</div>${hmMarchTable(hmMarches(pts, pvp ? 'pvp' : h.src), pvp ? 'pvp' : h.src, true)}${ally}`}
      ${spect ? '' : `<div class="mt-2 pt-2 border-t border-ink-700 flex items-center justify-between gap-2 text-[11px]"><span class="text-slate-400">Sichtbarkeit</span>
        <button type="button" data-hmshare class="px-2 py-1 rounded-lg border ${hmShare ? 'border-emerald-500/60 text-emerald-300' : 'border-ink-600 text-slate-300'}">${hmShare == null ? '…' : hmShare ? '👁️ <span>Für Freunde &amp; Königreich sichtbar</span>' : '🔒 <span>Privat</span>'}</button></div>`}
    </div>`;
  }
  function hmIdBar(st, h) {   // Account wählen (Profil-ID + verknüpfte IDs) – jede ID hat ihr eigenes KvK
    if (hmSpect()) return hmWatchBar(h);
    const pidP = kbProfileId(), ids = [...kbMyIds()], acc = hmAcc(h), names = new Map((kbRows || []).map(r => [String(r.player_id), r.self_name])); if (!kbSiteNames) kbLoadSiteNames();
    const chip = (id) => { const on = id === acc, own = id === pidP; return `<span class="inline-flex items-center rounded-xl border ${on ? 'border-gold-500 bg-gold-500/15 text-gold-200' : 'border-ink-600 text-slate-300 hover:border-gold-500/60'}" translate="no">
      <button type="button" data-hmacc="${esc(id)}" class="px-2.5 py-1 text-xs font-semibold">${own ? '👤' : '🔗'} ${esc(kbIdName(id, names)) || '<span class="text-slate-500">?</span>'} <span class="tabular-nums ${on ? 'text-gold-300/80' : 'text-slate-500'}">${esc(id)}</span></button>${kbSiteNames?.get(id) ? '' : `<button type="button" data-hmidname="${esc(id)}" class="pr-1 text-slate-500 hover:text-gold-300" title="Namen eintragen">✏️</button>`}${own ? '' : `<button type="button" data-kbunlink="${esc(id)}" class="pr-2 text-slate-500 hover:text-red-300" title="Verknüpfung lösen">✕</button>`}</span>`; };
    const ak = hmAk(h), start = hmStart(h);
    if (kbPhone() && !h.idOpen && ak.kvk) return `<button type="button" data-hmidopen class="w-full rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2 mb-2 flex items-center gap-2 text-xs text-slate-300" translate="no"><span>🏁 <b class="text-gold-200">${esc(ak.kvk)}</b></span><span class="text-slate-500">${start ? '📅 ' + start.slice(8, 10) + '.' + start.slice(5, 7) + '.' : ''}</span><span class="ml-auto text-slate-400">✏️</span></button>`;
    return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-2.5 mb-3 flex flex-wrap items-center gap-2">
      <span class="text-xs text-slate-400">🆔 <b class="text-gold-200" translate="no">${esc(kbIdName(acc, names) || acc)}</b></span>
      <span class="w-px h-6 bg-ink-700 mx-1"></span>
      <span class="text-xs text-slate-400">🏁 KvK</span>
      <input data-hmkvkcode value="${esc(ak.kvk || '')}" placeholder="C•••••" maxlength="6" spellcheck="false" class="bg-ink-950 border border-gold-500/50 rounded-xl px-3 py-1 text-sm font-bold tracking-widest text-gold-200 w-28 uppercase focus:outline-none focus:border-gold-400" translate="no">
      ${(() => { const c = kbCOf(hmGsAuto(acc)); return c && c !== ak.kvk ? `<button type="button" data-hmkvkauto="${c}" title="Aus den Kampfberichten gelesen – anklicken zum Übernehmen" class="px-2 py-1 rounded-lg border border-amber-400/60 text-amber-200 text-[11px] hover:bg-amber-500/10"><span>laut Berichten</span> <b translate="no">${c}</b></button>` : ''; })()}
      <span class="text-xs text-slate-400">📅</span>
      <input type="date" data-hmkvkstart value="${esc(start)}" class="bg-ink-950 border border-ink-600 rounded-xl px-2.5 py-1 text-xs text-slate-100 focus:outline-none focus:border-gold-500">
      ${(() => { const pt = hmPhaseTimes(h), loc = (t) => { if (!t) return ''; const d = new Date(t - new Date(t).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); }, inp = 'bg-ink-950 border border-ink-600 rounded-xl px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-gold-500';
        return `<span class="text-xs text-slate-400" title="Ab hier zählt jeder Kampf als Pass 7">⚔️ <span>Pass 7 ab</span></span><input type="datetime-local" data-hmp7 value="${esc(ak.p7 || loc(pt.p7))}" class="${inp} ${ak.p7 ? 'border-gold-500/60' : ''}">
          <span class="text-xs text-slate-400" title="Ab hier zählt jeder Kampf als Kingsland">👑 <span>Kingsland ab</span></span><input type="datetime-local" data-hmkl value="${esc(ak.kl || loc(pt.kl))}" class="${inp} ${ak.kl ? 'border-gold-500/60' : ''}">`; })()}
    </div>`;
  }
  // Aktive Filter auf einen Blick – jeder mit ✕, dazu „Alles zurücksetzen“
  function hmPilHtml(h, S) {   // 🕹️ Farb-Erklärung und Schalter in einem: rot = selbst gespielt, gelb = Pilot
    const C = S.PC; if (!C || !C.pil || h.src !== 'pvp' && h.src !== 'all') return ''; const off = h.pil === 'off', d = (c) => `<span class="inline-block w-2.5 h-2.5 rounded-full border border-black/60" style="background:${c}"></span>`;
    return `<button type="button" data-hmpil title="Pilot-Kämpfe ein- oder ausblenden" class="absolute bottom-2 left-2 pointer-events-auto max-w-[85%] text-left rounded-xl border ${off ? 'border-ink-600 text-slate-400' : 'border-yellow-400/60 text-slate-100'} bg-ink-950/90 hover:border-gold-400 px-2.5 py-1.5 text-xs shadow-lg"><span class="flex flex-wrap items-center gap-x-2 gap-y-0.5">${C.own ? `<span class="inline-flex items-center gap-1">${d('#ef4444')} <span>Selbst</span> <b class="tabular-nums">${fmt(C.own)}</b></span>` : ''}<span class="inline-flex items-center gap-1 ${off ? 'line-through opacity-60' : ''}">${d(HM_PIL)} <span>Pilot</span> <b class="tabular-nums">${fmt(C.pil)}</b></span><span class="rounded-lg border ${off ? 'border-emerald-500/60 text-emerald-200' : 'border-ink-600 text-slate-300'} px-1.5 py-0.5 text-[11px]">${off ? '👁️ <span>einblenden</span>' : '🚫 <span>ausblenden</span>'}</span></span>${C.pend && !off ? `<span class="block mt-0.5 text-[10px] text-yellow-200/80">${fmt(C.pend)} <span>noch nicht freigegeben – zählen erst danach mit</span></span>` : ''}</button>`; }
  function hmActiveFilters(h, S) {
    const m = S.m, L = [];
    if (h.fight) { const f = S.fights.find(x => x.id === h.fight); L.push(['fight', '⚔️ ' + (f ? esc(f.name) : 'Schlacht')]); }
    else if (h.t === 'day' && h.day) L.push(['t', '📅 <span>KvK-Tag</span> ' + esc(h.day)]);
    else if (h.t && h.t !== 'kvk') L.push(['t', '🗓️ ' + (HM_T.find(x => x[0] === h.t)?.[1] || h.t)]);
    if (h.hf || h.ht) L.push(['hour', '🕒 ' + esc(h.hf || '00:00') + '–' + esc(h.ht || '24:00')]);
    if (h.zb) L.push(['zb', '📍 ' + esc(h.zb)]);
    if (h.iso != null) L.push(['iso', '🔍 ' + esc(hmZName(h, m, h.iso))]);
    if (h.campF) { kbCampNow(); L.push(['campF', '🏕️ ' + esc(anaCampName(+h.campF))]); }
    if (h.pil === 'off' && S.PC?.pil) L.push(['pil', '🕹️ <span>ohne Pilot-Kämpfe</span>']);
    if (h.march) L.push(['march', '🛡️ ' + esc(h.march)]);
    if (h.tl != null) L.push(['tl', '🎞️ <span>bis</span> ' + hmWhen(S.cur)]);
    if (!L.length) return '';
    return `<div class="flex flex-wrap items-center gap-1.5 mb-2 text-xs"><span class="text-[11px] text-amber-300 font-semibold">⚠️ <span>Aktive Filter</span>:</span>${L.map(([k, l]) => `<button type="button" data-hmclr="${k}" class="inline-flex items-center gap-1 rounded-lg border border-amber-400/60 bg-amber-500/10 text-amber-100 px-2 py-0.5 hover:bg-amber-500/25">${l} <span class="text-amber-300">✕</span></button>`).join('')}
      ${L.length > 1 ? '<button type="button" data-hmclr="all" class="rounded-lg border border-ink-600 px-2 py-0.5 text-slate-300 hover:border-gold-500/60">↺ <span>Alles zurücksetzen</span></button>' : ''}</div>`;
  }
  // Rally/Garnison-Bericht, Buff-Rechner und Trade-Verlauf für Battles und Analyse – ohne die ganze Heatmap-Seite mitzubauen
  function hmPanelsBuild(st) {
    const h = hmCfg(st), src0 = h.src; if (src0 !== 'pvp' && src0 !== 'all') h.src = 'pvp';   // auch wenn auf der Heatmap gerade Barbaren gewählt sind
    try {
    const S = hmState(st), { m, fights } = S, mine = S.upto.filter(p => p.mine && (h.src !== 'all' || p.k === 'pvp'));
    // 📜 Battlereport: Rally, Garnison und City-Rally einzeln – zählen nicht in die normalen Werte
    let brHtml = '', brCat = {}, brN = {};
    if (h.src === 'pvp' || h.src === 'all') {
      const G = hmPoints(st, 'rally', hmRange(h, fights), false).filter(p => p.mine), B = new Map(); G.forEach(p => { const k = String(p.r.mail_id) + '|' + p.r.player_id; (B.get(k) || B.set(k, []).get(k)).push(p); });
      const L = [...B.values()].map(pts => ({ pts, p: pts[0], w: hmSum(pts) })).sort((a, b) => b.p.t - a.p.t);
      const typ = (p) => p.city ? '🏯 City-Rally' : p.joined ? '🛡️ Rally/Garnison (dabei)' : '🚩 Rally/Garnison (Anführer)';
      const bCat = (p) => p.city ? 'city' : (() => { try { return kbZoneGrp(hmBaseName(m.zones.n[p.z] || '')) === 'p7' ? 'p7' : 'flag'; } catch { return 'flag'; } })();
      const rowB = (x) => { const r = x.p.r, mk = x.p.joined ? [r.my_hero1, r.my_hero2].filter(Boolean).join(' / ') : kbMarchOf(r), kp = x.w.rkp, ekp = x.w.rekp, kpt = ekp > 0 ? kp / ekp : (kp ? Infinity : null);
        return `<tr class="border-t border-ink-800/70"><td class="py-2 pr-3 tabular-nums text-slate-400 whitespace-nowrap">${hmWhen(x.p.t)}</td><td class="pr-3 whitespace-nowrap text-sky-200">${typ(x.p)}</td><td class="pr-3 whitespace-nowrap" translate="no">${esc(hmZName(h, m, x.p.z))}</td>
          <td class="pr-3"><span class="flex gap-0.5" title="${esc(mk)}">${hmHeroes(mk)}</span></td><td class="pr-3 text-red-200 truncate max-w-[12rem]" translate="no">${esc(r.enemy_names || ((r.enemy_alliance ? '[' + r.enemy_alliance + '] ' : '') + (r.enemy_name || '')))}</td>
          <td class="pr-3 text-right tabular-nums text-gold-200 font-semibold">🏆 ${short(kp)}</td><td class="pr-3 text-right tabular-nums text-red-200">🗡️ ${short(ekp)}</td><td class="pr-3 text-right tabular-nums ${kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">🔁 ${hmKptTxt(kpt)}</td>
          <td class="text-right">${x.p.joined ? '' : `<button type="button" data-kbdetail="${esc(r.mail_id)}|${esc(r.opponent_id)}" class="px-2 py-0.5 rounded-lg border border-gold-500/40 text-gold-200 hover:bg-gold-500/10">🔍</button>`}</td></tr>`; }, rowsB = L.slice(0, 200).map(rowB).join('');
      const tot = hmSum(G), tkpt = tot.rekp > 0 ? tot.rkp / tot.rekp : null;
      [['flag', '🚩 <span>Rally &amp; Garnison (Flagge)</span>'], ['p7', '🏯 <span>Pass 7</span>'], ['city', '🏰 <span>City-Rally</span>']].forEach(([c, l]) => { const LC = L.filter(x => bCat(x.p) === c); brN[c] = LC.length; const tc = hmSum(LC.flatMap(x => x.pts)), kc = tc.rekp > 0 ? tc.rkp / tc.rekp : null;
        brCat[c] = `<div class="mt-4 rounded-xl border border-sky-500/40 bg-ink-950/60"><div class="px-3 py-2 text-sm font-semibold text-sky-200">${l} <span class="text-slate-400 font-normal">· <span>Gruppen-Berichte</span></span> <span class="tabular-nums text-gold-300">(${fmt(LC.length)})</span>${LC.length ? ` <span class="ml-2 text-xs text-slate-300">🏆 ${short(tc.rkp)} · 🔁 ${hmKptTxt(kc)}</span>` : ''}</div>
          <div class="overflow-x-auto px-3 pb-3"><table class="w-full text-xs"><tbody>${LC.slice(0, 200).map(rowB).join('') || '<tr><td class="py-2 text-slate-500">Nichts im Zeitraum.</td></tr>'}</tbody></table></div></div>`; });
      brHtml = `<details data-hmbr ${h.brOpen ? 'open' : ''} class="mt-3 rounded-xl border border-sky-500/40 bg-ink-950/60"><summary class="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-sky-200">📜 Battlereport <span class="text-slate-400 font-normal">· Rally · Garnison · City-Rally</span> <span class="tabular-nums text-gold-300">(${fmt(L.length)})</span>${L.length ? ` <span class="ml-2 text-xs text-slate-300">🏆 ${short(tot.rkp)} · 🔁 ${hmKptTxt(tkpt)}</span>` : ''}</summary>
        <div class="overflow-x-auto px-3 pb-3"><table class="w-full text-xs"><tbody>${rowsB || '<tr><td class="py-2 text-slate-500">Keine Rally, Garnison oder City-Rally im Zeitraum.</td></tr>'}</tbody></table></div></details>`;
    }
    // 📈 Trade-Verlauf (eigene Auswahl: Zeitraum + Zone) und ⚡ Buff-Rechner
    let tcHtml = '';
    if (h.src === 'pvp' || h.src === 'all') {
      const bk = [30, 60, 240, 1440].includes(+h.tcB) ? +h.tcB : 60, BM = bk * 6e4, sc = h.tcR || 'top', ks0 = hmStart(h), kvA = ks0 ? Date.parse(ks0 + 'T00:00:00Z') : null, d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const base0 = sc === 'top' ? mine : hmPoints(st, 'pvp', sc === 'kvk' ? [kvA, hmEnd(h)] : sc === 'today' ? [d0.getTime(), null] : [Math.floor(Date.now() / 6e4) * 6e4 - 864e5, null], false).filter(p => p.mine);
      const P0 = base0.filter(p => p.k === 'pvp' && !p.grp), zbOf = (z) => hmZBase(h, m, z);
      const zopts = [...new Set(P0.map(p => zbOf(p.z)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
      if (h.tcZ && !zopts.includes(h.tcZ)) h.tcZ = '';
      const P = h.tcZ ? P0.filter(p => zbOf(p.z) === h.tcZ) : P0, bucket = new Map();
      P.forEach(p => { const k = Math.floor(p.t / BM) * BM; (bucket.get(k) || bucket.set(k, []).get(k)).push(p); });
      const accB = String(hmAcc(h) || ''), hideB = st.buffHide || {};
      const autoB = (kbBuffs || []).filter(b => b.kind === 'exp' && b.pid === accB && !hideB[b.id]).map(b => ({ a: kbLocalIso(b.t - 4 * 36e5), d: 4, s: b.t - 4 * 36e5, e: b.t, auto: b.id }));   // 🪖 Army Expansion abgelaufen → die 4 h davor
      const buffs = (h.buffs || []).map(b => typeof b === 'string' ? { a: b, d: 4 } : b).filter(b => b && !isNaN(Date.parse(b.a))).map(b => ({ ...b, s: Date.parse(b.a), e: Date.parse(b.a) + (+b.d || 4) * 36e5 })).concat(autoB);
      // Ergebnis jedes automatischen Buffs speichern (bleibt, auch wenn die Kämpfe später nicht mehr geladen sind)
      const BR = (st.buffRes = st.buffRes || {}); let brCh = false;
      autoB.forEach(b => { if (Date.now() < b.e) return; const pts = hmPoints(st, 'pvp', [b.s - 4 * 36e5, b.e], false).filter(p => p.mine && p.k === 'pvp' && !p.grp);
        const pi = pts.filter(p => p.t >= b.s), wi = hmSum(pi), wb = hmSum(pts.filter(p => p.t < b.s)), old = BR[b.auto], accI = pi.reduce((a, p) => a + (+p.r?.acclaim || 0), 0);
        if (!old || old.acc == null || (old.dd == null && wi.n >= (old.n || 0) && wi.n) || (wi.n > (old.n || 0)) || (wb.n > (old.bn || 0))) { BR[b.auto] = { pid: accB, s: b.s, e: b.e, acc: accI, kp: wi.kp, ekp: wi.ekp, n: wi.n, kpt: wi.kpt === Infinity ? 999 : wi.kpt, trade: wi.trade === Infinity ? 999 : wi.trade, dead: wi.sev + wi.dead, dd: wi.dead, sv: wi.sev, bkp: wb.kp, bn: wb.n, bkpt: wb.kpt === Infinity ? 999 : wb.kpt }; brCh = true; } });
      if (brCh) setTimeout(savePassive, 0);
      const brList = Object.entries(BR).filter(([, r]) => r.pid === accB).sort((x, y) => y[1].e - x[1].e).slice(0, 15);
      const brHtml = brList.length ? `<div class="mt-3"><div class="text-xs font-semibold text-amber-200 mb-1">📜 <span>Army-Expansion-Verlauf</span> <span class="text-[10px] text-slate-500 font-normal">– automatisch aus der Mail „Buff Ended“: jeweils die 4 h davor, gespeichert</span></div>
        <div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th class="text-left pr-2"><span>Datum</span></th><th class="text-right pr-2">🏆 KP</th><th class="text-right pr-2">🎖️ <span>Verdienst</span></th><th class="text-right pr-2">💀 <span>Tote</span></th><th class="text-right pr-2">🩸 <span>Schwer verwundet</span></th><th class="text-right pr-2">🔁 <span>Trade</span></th><th class="text-right pr-2">⚔️</th><th class="text-right"><span>vs. 4 h davor</span></th></tr></thead><tbody>
        ${brList.map(([id, r]) => { const dif = r.kp - (r.bkp || 0); return `<tr class="border-t border-ink-800/60"><td class="py-1 pr-2 whitespace-nowrap text-amber-100">🪖 ${new Date(r.s).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} ${new Date(r.s).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}–${new Date(r.e).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</td><td class="pr-2 text-right tabular-nums text-gold-200 font-semibold">${short(r.kp)}</td><td class="pr-2 text-right tabular-nums text-sky-200">${r.acc != null ? short(r.acc) : '–'}</td>${r.dd != null ? `<td class="pr-2 text-right tabular-nums text-red-200">${short(r.dd)}</td><td class="pr-2 text-right tabular-nums text-orange-200">${short(r.sv || 0)}</td>` : `<td class="pr-2 text-right tabular-nums text-slate-500" colspan="2" title="Älterer Eintrag: nur zusammen gespeichert">Σ ${short(r.dead || 0)}</td>`}<td class="pr-2 text-right tabular-nums ${r.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${r.n ? hmKptTxt(r.kpt >= 999 ? Infinity : r.kpt) : '–'}</td><td class="pr-2 text-right tabular-nums text-slate-400">${fmt(r.n)}</td>${r.bn ? `<td class="text-right tabular-nums font-semibold ${dif >= 0 ? 'text-emerald-300' : 'text-red-300'}">${dif >= 0 ? '+' : '−'}${short(Math.abs(dif))}</td>` : '<td class="text-right text-slate-500"><span>kein Kampf davor</span></td>'}</tr>`; }).join('')}</tbody></table></div></div>` : '';
      const inBuff = (t) => buffs.some(b => t >= b.s && t < b.e);
      const ks = [...bucket.keys()].sort((a, b) => a - b), rowsT = []; ks.forEach((k, i) => { if (i && k - ks[i - 1] > BM * 1.5) rowsT.push({ gap: k - ks[i - 1] - BM, k }); rowsT.push({ k, w: hmSum(bucket.get(k)) }); });   // Lücke = Pause ohne Kampf
      const tNum = (v) => v === Infinity || v == null ? null : v, gapT = (g) => g >= 864e5 ? dec(g / 864e5, 1) + ' d' : dec(g / 36e5, g % 36e5 ? 1 : 0) + ' h';
      hmTC = { labels: rowsT.map(x => x.gap ? '⏸ ' + gapT(x.gap) : new Date(x.k).toLocaleString('de-DE', bk >= 1440 ? { day: '2-digit', month: '2-digit' } : { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })), trade: rowsT.map(x => x.gap ? null : (v => v == null ? null : Math.round(v * 100))(tNum(x.w.trade))), kpt: rowsT.map(x => x.gap ? null : (v => v == null ? null : +v.toFixed(2))(tNum(x.w.kpt))), kp: rowsT.map(x => x.gap ? null : x.w.kp), buff: rowsT.map(x => !x.gap && buffs.some(b => x.k + BM > b.s && x.k < b.e)) };
      const segB = (attr, v, l, on) => `<button type="button" ${attr}="${v}" aria-pressed="${on}" class="seg-btn rounded-md px-2 py-0.5 text-[11px] font-semibold">${l}</button>`;
      // Buff-Auswertung
      const pin = P.filter(p => inBuff(p.t)), pout = P.filter(p => !inBuff(p.t)), wi = hmSum(pin), wo = hmSum(pout), hrs = (L) => new Set(L.map(p => Math.floor(p.t / 36e5))).size || 1;
      const rIn = wi.kp / hrs(pin), rOut = wo.kp / hrs(pout), gain = pin.length && pout.length ? (rIn - rOut) * hrs(pin) : null;
      const cell = (l, a, b, f) => `<tr class="border-t border-ink-800/60"><td class="py-1 pr-3 text-slate-400">${l}</td><td class="pr-3 text-right tabular-nums text-amber-200 font-semibold">${f(a)}</td><td class="text-right tabular-nums text-slate-300">${f(b)}</td></tr>`;
      const now = Date.now(), act = buffs.find(b => now >= b.s && now < b.e), left = act ? act.e - now : 0;
      const buffHtml = `<details data-hmbuff ${h.buffOpen !== false ? 'open' : ''} class="mt-3 rounded-xl border border-amber-500/50 bg-amber-500/5"><summary class="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-amber-200 flex flex-wrap items-center gap-1">⚡ <span>Buff-Rechner</span><span class="ml-auto order-last text-xs font-normal text-amber-100/80" title="Army Expansion, automatisch aus den Mails gezählt">🪖 <b class="tabular-nums">${fmt(Object.values(BR).filter(r => r.pid === accB).length)}</b> <span>Buffs genutzt</span></span>${act ? ` <span class="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/60 px-2 py-0.5 text-xs"><span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span><span>läuft noch</span> ${Math.floor(left / 36e5)} h ${Math.floor(left % 36e5 / 6e4)} min</span>` : ''}</summary>
        <div class="px-3 pb-3">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" data-hmbuffnow class="px-3 py-1.5 rounded-xl bg-amber-500 text-ink-950 font-bold hover:bg-amber-400">⚡ <span>Buff jetzt starten</span></button>
            <span class="text-slate-400"><span>Dauer</span></span><input type="number" data-hmbuffd min="0.5" max="24" step="0.5" value="${esc(h.buffD || 4)}" class="w-16 bg-ink-950 border border-amber-500/50 rounded-lg px-2 py-1 text-xs text-slate-100"> <span class="text-slate-400">h</span>
            <span class="text-slate-500 mx-1">·</span><span class="text-slate-400"><span>oder Start</span></span><input type="datetime-local" data-hmbuffin class="bg-ink-950 border border-amber-500/50 rounded-lg px-2 py-1 text-xs text-slate-100"><button type="button" data-hmbuffadd class="px-2.5 py-1 rounded-lg border border-amber-500/50 text-amber-200 hover:bg-amber-500/10">+ <span>Buff</span></button>
          </div>
          ${buffs.length ? `<div class="flex flex-wrap gap-1.5 mt-2">${buffs.map((b, i) => `<span class="inline-flex items-center gap-1 rounded-lg border ${now >= b.s && now < b.e ? 'border-amber-300 bg-amber-500/25' : 'border-amber-500/40 bg-amber-500/10'} px-2 py-0.5 text-xs text-amber-100" ${b.auto ? 'title="Automatisch aus der Mail „Army Expansion abgelaufen“"' : ''}>${b.auto ? '🪖' : '⚡'} ${hmWhen(b.s)} – ${new Date(b.e).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} <span class="text-slate-400">(${+b.d || 4} h${b.auto ? ' · auto' : ''})</span>${b.auto ? `<button type="button" data-hmbuffhide="${esc(b.auto)}" class="text-slate-400 hover:text-red-300">✕</button>` : `<button type="button" data-hmbuffx="${i}" class="text-slate-400 hover:text-red-300">✕</button>`}</span>`).join('')}</div>
          <div class="mt-3 grid sm:grid-cols-[minmax(0,1fr)_15rem] gap-3 items-start"><table class="w-full text-xs"><thead><tr class="text-slate-500"><th></th><th class="text-right pr-3">⚡ <span>mit Buff</span></th><th class="text-right"><span>ohne</span></th></tr></thead><tbody>
            ${cell('🏆 KP pro Kampfstunde', rIn, rOut, short)}${cell('🏆 KP gesamt', wi.kp, wo.kp, short)}${cell('⚖️ Trade', wi.trade, wo.trade, hmTradeTxt)}${cell('🔁 KP-Trade', wi.kpt, wo.kpt, hmKptTxt)}${cell('💀 Verluste (schwer + tot)', wi.sev + wi.dead, wo.sev + wo.dead, short)}${cell('⚔️ Kämpfe', wi.n, wo.n, fmt)}</tbody></table>
            <div class="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3"><div class="text-[11px] text-slate-400"><span>Der Buff hat gebracht</span></div><div class="text-2xl font-bold tabular-nums ${gain == null ? 'text-slate-400' : gain >= 0 ? 'text-emerald-300' : 'text-red-300'}">${gain == null ? '–' : (gain >= 0 ? '+' : '−') + short(Math.abs(gain)) + ' KP'}</div>
              <div class="text-[11px] text-slate-400">${!pin.length ? '<span>Keine Kämpfe im Buff-Zeitraum.</span>' : !pout.length ? '<span>Zum Vergleich fehlen Kämpfe ohne Buff im Zeitraum.</span>' : rOut > 0 ? `${rIn >= rOut ? '+' : ''}${Math.round((rIn / rOut - 1) * 100)} % <span>KP pro Stunde</span>` : ''}</div>
              <div class="text-[10px] text-slate-500 mt-1"><span>Gerechnet mit</span>: ${sc === 'kvk' ? '<span>Ganzes KvK</span>' : sc === 'today' ? '<span>Heute</span>' : sc === 'h24' ? '24 h' : '<span>Zeitraum oben</span>'}${h.tcZ ? ' · ' + esc(h.tcZ) : ''}</div></div></div>` : '<div class="text-xs text-slate-500 mt-2">Noch kein Buff eingetragen.</div>'}
          ${brHtml}
        </div></details>`;
      tcHtml = buffHtml + `<details data-hmtc ${h.tcOpen !== false ? 'open' : ''} class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60"><summary class="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-slate-200">📈 <span>Trade-Verlauf</span></summary>
        <div class="px-3 pb-3"><div class="flex flex-wrap items-center gap-2 mb-2 text-xs">
          <span class="flex gap-0.5 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${[['kvk', 'Ganzes KvK'], ['top', 'Zeitraum oben'], ['today', 'Heute'], ['h24', '24 h']].map(([v, l]) => segB('data-hmtcr', v, `<span>${l}</span>`, sc === v)).join('')}</span>
          <span class="flex gap-0.5 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${segB('data-hmtcz', '', '🗺️ <span>Alle</span>', !h.tcZ)}${zopts.map(z => segB('data-hmtcz', esc(z), esc(z), h.tcZ === z)).join('')}</span>
          <span class="flex gap-0.5 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${[[30, '30 min'], [60, '1 h'], [240, '4 h'], [1440, '1 Tag']].map(([v, l]) => segB('data-hmtcb', v, l, bk === v)).join('')}</span>
        </div>
        ${rowsT.length ? '<div class="h-60"><canvas id="hmTradeChart"></canvas></div>' : '<div class="text-xs text-slate-500">Keine Kämpfe in dieser Auswahl.</div>'}</div></details>`;
    }
    return { field: hmSpect() || st.page !== 'ana' ? '' : hmFieldHtml(st, h, m), tc: tcHtml, br: brHtml, brCat, brN };
    } finally { h.src = src0; }
  }
  const HM_SIDE = [['val', '📊', 'Werte'], ['zone', '📍', 'Zonen'], ['march', '⚔️', 'Märsche'], ['show', '⚙️', 'Anzeige']];
  function hmListHtml(S, st) {   // 📋 Liste aller Kämpfe – wird erst gebaut, wenn der Reiter offen ist
    const { h, m } = S, pvp = h.src === 'rally', mine = S.upto.filter(p => p.mine);
    // Alle Kämpfe: ein Bericht = eine Zeile (weitere Gegner aufklappbar) · Barbaren: alle aus einem Angriff zusammengefasst
    const mkOf = (p) => p.joined ? 'Rally (Teilnehmer)' : kbMarchOf(p.r), marchCell = (mk, joined) => `<div class="flex items-center gap-1.5 min-w-0">${joined ? '🛡️' : `<span class="flex gap-0.5 shrink-0">${hmHeroes(mk)}</span>`}<span class="truncate max-w-[10rem]" translate="no">${esc(mk)}</span></div>`;
    const tog = (key, n) => `<button type="button" data-hmsub="${esc(key)}" class="ml-1 px-1.5 rounded-md border border-ink-600 text-[10px] text-slate-300 hover:border-gold-500/60">${hmSubOpen.has(key) ? '▴' : '▾'} ${n}</button>`;
    const subCls = (key) => `data-subof="${esc(key)}" class="${hmSubOpen.has(key) ? '' : 'hidden '}bg-ink-900/40 border-t border-ink-800/40 text-slate-300"`;
    let groups = [];
    if (pvp) { const B = new Map(); mine.forEach(p => { const k = String(p.r.mail_id || p.t); (B.get(k) || B.set(k, []).get(k)).push(p); });
      groups = [...B.entries()].map(([k, pts]) => ({ k, pts: pts.sort((a, b) => hmKP(b.r) - hmKP(a.r)), t: Math.min(...pts.map(p => p.t)) })); }
    else { const B = new Map(); mine.slice().sort((a, b) => a.t - b.t).forEach(p => { const mk = mkOf(p), k = 'c' + (p.r.mail_id || p.t) + '|' + mk, g = B.get(k);   // Kette: alles aus einem Angriff (ein Kampfbericht)
        if (g) { g.pts.push(p); g.last = p.t; } else B.set(k, { k, mk, pts: [p], t: p.t, last: p.t }); }); groups = [...B.values()]; }
    groups.sort((a, b) => b.t - a.t); const bl = groups, blShow = bl.slice(0, 300);
    const enemy = (r) => (r.enemy_alliance ? `[${r.enemy_alliance}] ` : '') + (r.enemy_name || '');
    const pvpCells = (w, r, joined) => `<td class="pr-2 text-right tabular-nums text-gold-200">${short(w.kp)}</td><td class="pr-2 text-right tabular-nums text-sky-200">${w.acc ? short(w.acc) : '–'}</td><td class="pr-2 text-right tabular-nums ${w.trade >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmTradeTxt(w.trade)}</td><td class="pr-2 text-right tabular-nums whitespace-nowrap ${w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">${hmKptTxt(w.kpt)}</td><td class="pr-2 text-right tabular-nums text-red-300">${short(w.dead)}</td>
      <td class="text-right">${joined || !r ? '' : `<button type="button" data-kbdetail="${esc(r.mail_id)}|${esc(r.opponent_id)}" class="px-2 py-0.5 rounded-lg border border-gold-500/40 text-gold-200 hover:bg-gold-500/10">🔍</button>`}</td>`;
    const blRows = blShow.map(g => { const p0 = g.pts[0], r = p0.r, mk = mkOf(p0), w = hmSum(g.pts), n = g.pts.length;
      if (pvp) { const main = `<tr ${p0.joined ? '' : 'data-kbrow'} class="border-t border-ink-800/70 hover:bg-ink-900/60 ${p0.joined ? '' : 'cursor-pointer'}"><td class="py-1.5 pr-2 tabular-nums text-slate-400 whitespace-nowrap">${hmWhen(g.t)}</td><td class="pr-2 whitespace-nowrap" translate="no">${esc(hmZName(h, m, p0.z))}</td><td class="pr-2">${marchCell(mk, p0.joined)}</td>
          <td class="pr-2 text-red-200 whitespace-nowrap"><span class="inline-block truncate max-w-[12rem] align-middle" translate="no">${esc(enemy(r))}</span>${n > 1 ? tog(g.k, '+' + (n - 1)) : ''}</td>${pvpCells(w, r, p0.joined)}</tr>`;
        return main + (n > 1 ? g.pts.map(p => `<tr ${subCls(g.k)}><td class="py-1 pr-2 pl-3 text-slate-500">↳</td><td></td><td></td><td class="pr-2 text-red-200 truncate max-w-[12rem]" translate="no">${esc(enemy(p.r))}</td>${pvpCells(hmSum([p]), p.r, p.joined)}</tr>`).join('') : ''); }
      const lv = [...new Set(g.pts.map(p => +p.r.npc_level).filter(Boolean))].sort((a, b) => a - b), lvTxt = lv.length ? 'Lv ' + (lv.length > 1 ? lv[0] + '–' + lv[lv.length - 1] : lv[0]) : '';
      const main = `<tr ${n > 1 ? `data-hmsubrow="${esc(g.k)}"` : ''} class="border-t border-ink-800/70 hover:bg-ink-900/60 ${n > 1 ? 'cursor-pointer' : ''}"><td class="py-1.5 pr-2 tabular-nums text-slate-400 whitespace-nowrap">${hmWhen(g.t)}</td><td class="pr-2 whitespace-nowrap" translate="no">${esc(hmZName(h, m, p0.z))}</td><td class="pr-2">${marchCell(mk, p0.joined)}</td>
        <td class="pr-2 text-right whitespace-nowrap">${n > 1 ? `<span class="rounded-md bg-sky-500/15 border border-sky-500/40 text-sky-200 px-1.5 py-0.5 text-[11px] font-semibold">⛓️ Chain ×${n}</span>${tog(g.k, '')}` : ''}</td><td class="pr-2 text-right tabular-nums whitespace-nowrap">${lvTxt}</td></tr>`;
      return main + (n > 1 ? g.pts.map(p => `<tr ${subCls(g.k)}><td class="py-1 pr-2 pl-3 tabular-nums text-slate-500">↳ ${new Date(p.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td><td class="pr-2" translate="no">${esc(hmZName(h, m, p.z))}</td><td></td><td></td><td class="pr-2 text-right tabular-nums">${p.r.npc_level ? 'Lv ' + esc(p.r.npc_level) : ''}</td></tr>`).join('') : ''); }).join('');
    const th = (l, r) => `<th class="py-1 pr-2 font-medium ${r ? 'text-right' : 'text-left'}">${l}</th>`;
    const blHead = `<tr class="text-[11px] text-slate-500">${th('Zeit')}${th('Zone')}${th('Marsch')}${pvp ? th('Gegner') + th('🏆 KP', 1) + th('🎖️ Acclaim', 1) + th('⚖️ Trade', 1) + th('🔁 KP-Trade', 1) + th('💀 Deads', 1) + th('') : th('Kette', 1) + th('Stufe', 1)}</tr>`;
    return `<div class="overflow-x-auto"><table class="w-full text-xs"><thead>${blHead}</thead><tbody>${blRows}</tbody></table>${bl.length > blShow.length ? `<div class="text-[11px] text-slate-500 mt-1">${fmt(blShow.length)} / ${fmt(bl.length)}</div>` : ''}</div>`;
  }
  function hmUnfold(html) { return !html ? '' : html.replace(/^\s*<details[^>]*class="mt-3 ([^"]*)"[^>]*>/, '<div class="$1">').replace(/<summary[^>]*class="cursor-pointer select-none ([^"]*)"[^>]*>/, '<div class="$1">').replace('</summary>', '</div>').replace(/<\/details>\s*$/, '</div>'); }   // aufklappbarer Kasten → fester Kasten im Reiter
  function hmBattlesLine(h, fights) {   // dieselbe Rechnung wie unter Battles und Pilot: alle Kämpfe gegen Spieler, auch Rally und Garnison
    if (hmSpect() || h.src === 'barb' || h.src === 'fort') return ''; const acc = hmAcc(h), [a, b] = hmRange(h, fights), sig = [acc, a, b, (kbRows || []).length].join('|');
    if (hmBL.ref !== kbRows || hmBL.sig !== sig) { const L = (kbRows || []).filter(r => { if (String(r.player_id) !== acc || !kbIsPvp(r) || kbIsAoo(r)) return false; const t = Date.parse(r.battle_start); return (a == null || t >= a) && (b == null || t <= b); }); hmBL = { ref: kbRows, sig, w: anaSum(L) }; }
    const w = hmBL.w; return w.n ? `<div class="mt-2 rounded-xl border border-ink-700 bg-ink-900/60 px-2.5 py-2 text-[11px]"><div class="text-slate-400 mb-0.5">🧮 <span>Zeitraum gesamt mit Rally und Garnison</span> <span class="text-slate-500">– <span>gleiche Zahl wie unter Battles</span></span></div><div class="flex flex-wrap gap-x-3 tabular-nums"><b class="text-gold-200">🏆 ${short(w.kp)}</b><b class="${w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">🔁 ${hmKptTxt(w.kpt)}</b><b class="${w.trade >= 1 ? 'text-emerald-300' : 'text-red-300'}">⚖️ ${hmTradeTxt(w.trade)}</b><span class="text-slate-400">${fmt(w.n)} <span>Kämpfe</span></span></div></div>` : ''; }
  var hmBL = { ref: null, sig: '', w: null };
  function hmSideHtml(S, st) {   // rechtes Feld: nur der offene Reiter wird gebaut
    const { h, m, zs } = S, tab = HM_SIDE.some(x => x[0] === h.side) ? h.side : 'val', pvp = h.src === 'pvp' || h.src === 'all' || h.src === 'rally', ic = h.src === 'barb' ? '🪓' : h.src === 'fort' ? '👹' : '🏆';
    const kc = (t) => t >= 1 ? 'text-emerald-300' : 'text-red-300', row = (l, t, x) => `<label class="flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-ink-900/70 cursor-pointer">${x}<span><span class="block text-xs text-slate-200">${l}</span><span class="block text-[10px] text-slate-500">${t}</span></span></label>`, cb = (a, on, c) => `<input type="checkbox" ${a} ${on ? 'checked' : ''} class="mt-0.5 ${c}">`;
    let body = '';
    if (tab === 'val') body = hmLivePanel(S) + hmBattlesLine(h, S.fights) + hmQuickHtml(st, h);
    else if (tab === 'zone') { const mx = Math.max(1, ...zs.map(z => pvp ? z.kp : z.n));
      body = `${S.zbList.length > 1 || h.zb ? `<div class="flex flex-wrap gap-1 mb-2">${[{ b: '', kp: S.zbList.reduce((a, x) => a + x.kp, 0), n: S.zbList.reduce((a, x) => a + x.n, 0) }, ...S.zbList].map(x => `<button type="button" data-hmzb="${esc(x.b)}" aria-pressed="${(h.zb || '') === x.b}" class="seg-btn rounded-lg border border-ink-700 px-2 py-1 text-left leading-tight"><span class="block text-xs font-bold" translate="no">${x.b ? esc(x.b) : '🗺️ <span>Alle</span>'}</span><span class="block text-[11px] tabular-nums opacity-80">${ic} ${pvp ? short(x.kp) : fmt(x.n)}</span></button>`).join('')}</div>` : ''}
        ${zs.map(z => `<div class="rounded-xl border ${h.pop === z.z ? 'border-gold-400 bg-gold-500/10' : 'border-ink-700 bg-ink-900/60 hover:border-gold-500/60'} mb-1.5"><button type="button" data-hmzone="${z.z}" title="Auf der Karte zeigen" class="w-full text-left px-2.5 pt-2 pb-1.5"><span class="flex items-baseline gap-2"><b class="text-sm text-slate-100 truncate" translate="no">📍 ${esc(hmZName(h, m, z.z))}</b><b class="ml-auto text-sm tabular-nums text-gold-200">${ic} ${pvp ? short(z.kp) : fmt(z.n)}</b></span>
          <span class="block h-1.5 mt-1 rounded-full bg-ink-800 overflow-hidden"><span class="block h-1.5 rounded-full bg-gradient-to-r from-gold-500 to-red-400" style="width:${((pvp ? z.kp : z.n) / mx * 100).toFixed(1)}%"></span></span>
          ${pvp ? `<span class="flex gap-3 mt-1 text-[11px] tabular-nums"><span class="${kc(z.trade)}">⚖️ ${hmTradeTxt(z.trade)}</span><span class="${kc(z.kpt)}">🔁 ${hmKptTxt(z.kpt)}</span><span class="ml-auto text-slate-500">${fmt(z.n)} <span>Kämpfe</span></span></span>` : ''}</button>
          ${h.pop === z.z ? `<div class="flex gap-1 px-2.5 pb-2"><button type="button" data-hmiso2="${z.z}" class="px-2 py-0.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-[11px]">${h.iso === z.z ? '✕ <span>Alle Zonen</span>' : '🔍 <span>Nur diese Zone</span>'}</button><button type="button" data-hmzren2="${z.z}" class="px-2 py-0.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-[11px]">✏️ <span>Umbenennen</span></button></div>` : ''}</div>`).join('') || '<div class="text-xs text-slate-500 p-2">Keine Kämpfe im Filter.</div>'}`; }
    else if (tab === 'march') { const mine = S.upto.filter(p => p.mine && (h.src !== 'all' || p.k === 'pvp')), c3 = (l, v, c) => `<span><span class="block text-[10px] text-slate-500">${l}</span><b class="text-xs tabular-nums ${c}">${v}</b></span>`;
      body = hmMarches(mine, pvp ? 'pvp' : h.src).map(([k, w, tt]) => `<button type="button" data-hmmarchgo="${esc(k)}" title="Nur diesen Marsch auf der Karte zeigen" class="w-full text-left rounded-xl border ${h.march === k ? 'border-gold-400 bg-gold-500/10' : 'border-ink-700 bg-ink-900/60 hover:border-gold-500/60'} p-2 mb-1.5 flex items-center gap-2.5"><span class="flex gap-0.5 shrink-0">${k.startsWith('Rally') ? '<span class="w-10 h-10 rounded-xl grid place-items-center bg-sky-500/15 border border-sky-500/40 text-lg">🛡️</span>' : String(k).split(' / ').slice(0, 2).map(n => hmHeroImg(n, 'w-10 h-10 rounded-xl')).join('')}</span>
          <span class="min-w-0 flex-1"><span class="flex items-center gap-1.5"><b class="text-xs text-slate-100 truncate" translate="no">${esc(k)}</b><span class="ml-auto shrink-0">${kbTTChip(tt)}</span></span><span class="grid grid-cols-3 gap-2 mt-1">${pvp ? c3('🏆 KP', short(w.kp), 'text-gold-200') + c3('⚖️ Trade', hmTradeTxt(w.trade), kc(w.trade)) + c3('🔁 KP-Trade', hmKptTxt(w.kpt), kc(w.kpt)) : c3(ic, fmt(w.n), 'text-gold-200')}</span></span></button>`).join('') || '<div class="text-xs text-slate-500 p-2">Keine Kämpfe im Filter.</div>'; }
    else { const inp = 'bg-ink-950 border border-ink-600 rounded-lg px-1.5 py-1 text-xs text-slate-100';
      body = `<div class="-mx-1">${row('📍 <span>Zonen-Marker</span>', '<span>Kästchen mit KP und Trade auf der Karte</span>', cb('data-hmzm', h.zm, 'accent-amber-400'))}${S.PC?.pil ? row('🕹️ <span>Pilot-Kämpfe</span>', '<span>Gelb = von einem Piloten gespielt</span>', cb('data-hmpilx', h.pil !== 'off', 'accent-yellow-400')) : ''}${row('🚩 <span>Garnisonen</span>', '<span>Blau = deine, Rot = angegriffene</span>', cb('data-hmgfl', h.gflags !== false, 'accent-sky-400'))}${row('🚩 <span>Flaggen</span>', '<span>eigenes Gebiet aus den Allianz-Mails</span>', cb('data-hmflagsx', h.flags, 'accent-sky-400'))}${row('🏙️ <span>Stadt-Weg</span>', '<span>alle Teleports deiner Stadt</span>', cb('data-hmcpath', h.cpath, 'accent-emerald-400'))}
        ${h.cpath ? `<div class="ml-8 mb-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400"><label class="flex items-center gap-1"><input type="checkbox" data-hmtpl ${h.tpLines !== false ? 'checked' : ''} class="accent-emerald-400"> <span>Linien</span></label><label class="flex items-center gap-1" title="Kleine Teleports (nur Stadt verschoben) zusammenfassen"><span>TP ab</span><select data-hmtpmin class="${inp}">${[2, 10, 25, 50, 100].map(v => `<option value="${v}" ${(+h.tpMin || 10) === v ? 'selected' : ''}>${v} Felder</option>`).join('')}</select></label>${(h.tpHide || []).length ? `<button type="button" data-hmtpreset class="hover:text-gold-300">↺ ${h.tpHide.length} <span>ausgeblendete TPs zeigen</span></button>` : ''}</div>` : ''}
        ${row('👥 <span>Freunde &amp; Königreich</span>', '<span>alle, die ihre Heatmap freigegeben haben</span>', cb('data-hmfr', h.fr, 'accent-amber-400'))}${h.fr ? `<div class="ml-8 mb-1 flex flex-wrap gap-1 text-[11px]">${hmMatesLoading ? '<span class="text-slate-500">…</span>' : !hmMates?.length ? '<span class="text-slate-500">Niemand sichtbar</span>' : hmMates.map((f, i) => `<span class="inline-flex items-center gap-1 rounded-md border border-ink-600 px-1.5 py-0.5"><span class="w-2 h-2 rounded-full" style="background:${HM_COL[i % HM_COL.length]}"></span><span translate="no">${esc(f.name)}</span> ${f.kind === 'k' ? '👑' : '🤝'}</span>`).join('')}</div>` : ''}</div>
        <label class="flex items-center gap-2 px-1 py-1.5 text-xs text-slate-300"><span class="w-16">🔥 <span>Glühen</span></span><input type="range" min="1" max="8" value="${h.rad}" data-hmrad class="accent-amber-400 flex-1"></label>
        <div class="mt-2 pt-2 border-t border-ink-700"><div class="text-[11px] font-semibold text-slate-400 mb-1">🗺️ <span>Karte</span></div><div class="grid gap-1">${HM_MAPS.map(x => `<button type="button" data-hmmap="${x.k}" aria-pressed="${h.map === x.k}" class="seg-btn rounded-lg border border-ink-700 px-2 py-1.5 text-left text-xs font-semibold" translate="no">${esc(x.n)}</button>`).join('')}</div></div>
        <div class="mt-2 pt-2 border-t border-ink-700">${hmDsHtml(h, m)}</div>
        <div class="mt-2 pt-2 border-t border-ink-700 flex flex-wrap gap-1 text-xs"><button type="button" data-hmcal class="px-2 py-1 rounded-lg border ${hmCalMode ? 'border-emerald-400 text-emerald-300' : 'border-ink-600'} hover:border-gold-500/60" title="Auf die Stelle klicken, an der deine Stadt im Spiel wirklich steht">📍 <span>${hmCalMode ? 'Jetzt auf deine Stadt klicken …' : 'Stadt kalibrieren'}</span></button>${h.ux ? '<button type="button" data-hmcalx class="px-2 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60" title="Kalibrierung zurücksetzen">↺</button>' : ''}${kbIsAdm ? `<button type="button" data-hmcamped title="Camps der Karte festlegen (Admin)" class="px-2 py-1 rounded-lg ${h.campEd ? 'bg-fuchsia-500/25 border-fuchsia-400' : 'border-ink-600'} border hover:border-fuchsia-400">🏕️ <span>Camps</span></button>` : ''}</div>`; }
    return `<aside class="rounded-xl border border-ink-700 bg-ink-950/70 lg:sticky lg:top-2 self-start overflow-hidden"><div class="grid grid-cols-4 gap-1 p-1 border-b border-ink-700 bg-ink-950" role="tablist">${HM_SIDE.map(([k, i, l]) => `<button type="button" data-hmside="${k}" role="tab" aria-pressed="${tab === k}" class="seg-btn rounded-lg px-1 py-1.5 text-[11px] font-semibold leading-tight"><span class="block text-base leading-none mb-0.5">${i}</span><span>${l}</span></button>`).join('')}</div>
      <div id="hmSideBody" class="p-2.5 lg:overflow-y-auto lg:max-h-[calc(100vh-6rem)]">${body}</div></aside>`;
  }
  function hmCampHtml(st, h, S) {   // 🏕️ welche Königreiche in welchem Camp sind und wie viel gegen sie gekämpft wurde (Zeitraum der Heatmap)
    const X = kbCampNow(); if (!X) return '<div class="text-xs text-slate-500 p-2">Keine Kämpfe im Filter.</div>'; const kf = anaKdOf(), C = new Map(), KD = new Map(), P0 = S.allA.filter(p => p.mine && p.k === 'pvp' && !p.joined && +p.r.server_id === X.srv);
    P0.forEach(p => { const kd = kf(p.r), o = kd && X.K.get(kd); if (!o || !o.real) return; const c = o.c || 0; (C.get(c) || C.set(c, []).get(c)).push(p); const q = KD.get(kd) || KD.set(kd, { kd, c, n: 0, kp: 0 }).get(kd); q.n++; q.kp += hmKP(p.r); });
    const L = [...C.entries()].sort((a, b) => b[1].length - a[1].length);
    return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3">${kbCampAsk(X)}<div class="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">🏠 <span>Dein Camp</span> <b translate="no" style="color:${X.my ? anaCampC(X.my).c : '#94a3b8'}">${X.my ? anaCampName(X.my) : '–'}</b><span class="text-[11px] text-slate-500">– <span>Camp antippen = nur diese Kämpfe auf der Karte</span></span></div>
      ${L.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${L.map(([c, ps]) => { const w = hmSum(ps), col = c ? anaCampC(c).c : '#94a3b8', K = [...KD.values()].filter(k => k.c === c).sort((a, b) => b.n - a.n); return `<button type="button" ${c ? `data-hmcampf="${c}"` : ''} class="text-left rounded-xl border p-2.5 ${+h.campF === c && c ? 'ring-2 ring-gold-400' : ''}" style="border-color:${col}88;background:${col}14"><div class="flex items-baseline gap-2"><b style="color:${col}" translate="no">${c ? anaCampName(c) : '❔ <span>ohne Camp</span>'}</b><span class="ml-auto text-xs text-slate-300 tabular-nums">${fmt(ps.length)} <span>Kämpfe</span></span></div><div class="text-xs mt-0.5"><span class="text-gold-200">🏆 ${short(w.kp)}</span> · <span class="${w.kpt >= 1 ? 'text-emerald-300' : 'text-red-300'}">🔁 ${hmKptTxt(w.kpt)}</span></div><div class="mt-1.5 space-y-0.5" translate="no">${K.slice(0, 8).map(k => `<div class="flex justify-between text-[11px]"><span class="text-slate-200">#${k.kd}</span><span class="tabular-nums text-slate-400">${fmt(k.n)} · <span class="text-gold-200">${short(k.kp)}</span></span></div>`).join('')}</div></button>`; }).join('')}</div>` : '<div class="text-xs text-slate-500">Keine Kämpfe im Filter.</div>'}${kbCampAccHtml(X)}</div>`; }
  // ================= ✨ Neu 12/2026: Marsch-Check, Spielstunden, Steckbrief, Vorrat, AP-Planer, ewige Rekorde, Woche, KvK-Karte, Datencheck =================
  function kbOverlay(html, cls) {   // Fenster über der Seite – schließt mit ✕, Klick daneben oder Esc
    document.getElementById('kbOvl')?.remove(); const d = document.createElement('div'); d.id = 'kbOvl'; d.className = 'fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm overflow-y-auto p-3 sm:p-6';
    d.innerHTML = `<div class="panel rounded-2xl p-4 sm:p-5 mx-auto w-full ${cls || 'max-w-3xl'} relative"><button type="button" data-ovx class="absolute top-3 right-3 w-8 h-8 rounded-lg border border-ink-600 hover:border-gold-500/60 text-slate-300">✕</button>${html}</div>`;
    const x = () => { d.remove(); document.removeEventListener('keydown', k); }, k = (e) => { if (e.key === 'Escape') x(); }; d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-ovx]')) x(); }); document.addEventListener('keydown', k); document.body.append(d); return d; }
  function kbPctTxt(t) { return t == null ? '–' : t === Infinity ? '∞' : dec(t * 100, 0) + ' %'; }
  function kbTrCol(t) { return t == null ? '#94a3b8' : t >= 1.3 ? '#34d399' : t >= 1 ? '#facc15' : '#f87171'; }
  // 🚦 Marsch-Check: jeder Marsch mit Ampel und dem Trade, den du ohne ihn hättest
  function kbMarchCheckHtml(rows) {
    const G = new Map(); rows.forEach(r => { const k = kbMarchOf(r); if (k && k !== '–') (G.get(k) || G.set(k, []).get(k)).push(r); }); const tot = anaSum(rows), min = Math.max(30, rows.length * .01);
    const L = [...G.entries()].filter(([, R]) => R.length >= min).map(([k, R]) => { const w = anaSum(R), oMy = tot.my - w.my, oEn = tot.en - w.en, wo = oMy > 0 ? oEn / oMy : null, S = R.slice().sort((a, b) => (a.battle_start || '').localeCompare(b.battle_start || '')), q = Math.max(20, Math.floor(S.length / 4)), late = S.length >= 60 ? anaSum(S.slice(-q)).trade : null, ft = kbFightTime(R).ms / 36e5; return { k, w, wo, late, kph: ft > .05 ? w.kp / ft : null }; }).sort((a, b) => b.w.n - a.w.n);
    if (L.length < 2) return ''; const D = (o) => o.wo != null && tot.trade != null && tot.trade !== Infinity ? Math.round((o.wo - tot.trade) * 100) : 0;
    const bad = L.filter(o => o.w.trade < 1 || D(o) >= 5).sort((a, b) => D(b) - D(a))[0];
    return `<div class="rounded-2xl border border-ink-700 bg-ink-950/40 p-4 mb-4"><h4 class="font-semibold text-slate-100 text-base">🚦 <span>Marsch-Check</span> <span class="text-[11px] text-slate-500 font-normal">– <span>dein Trade gesamt</span> <b style="color:${kbTrCol(tot.trade)}">${kbPctTxt(tot.trade)}</b></span></h4>
      ${bad ? `<div class="text-xs text-amber-100 mt-1">💡 <b translate="no">${esc(bad.k)}</b> <span>zieht dich am meisten runter – ohne diesen Marsch hättest du</span> <b>${kbPctTxt(bad.wo)}</b>.</div>` : ''}
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-3">${L.map(o => { const c = kbTrCol(o.w.trade), d = D(o), up = o.late != null && o.late !== Infinity && o.w.trade !== Infinity ? Math.round((o.late - o.w.trade) * 100) : null; return `<div class="rounded-xl border bg-ink-950/60 p-2.5 flex items-center gap-2.5" style="border-color:${c}66"><span class="w-3.5 h-3.5 rounded-full shrink-0" style="background:${c};box-shadow:0 0 10px ${c}"></span><span class="flex gap-0.5 shrink-0">${hmHeroes(o.k)}</span><div class="min-w-0 flex-1"><div class="text-[11px] text-slate-300 truncate" translate="no">${esc(o.k)}</div><div class="flex items-baseline gap-2"><b class="text-lg tabular-nums" style="color:${c}">${kbPctTxt(o.w.trade)}</b>${up != null && Math.abs(up) >= 5 ? `<span class="text-[11px] ${up > 0 ? 'text-emerald-300' : 'text-red-300'}">${up > 0 ? '▲' : '▼'} <span>zuletzt</span> ${kbPctTxt(o.late)}</span>` : ''}</div><div class="text-[10px] text-slate-500 tabular-nums">${fmt(o.w.n)} <span>Kämpfe</span> · 🏆 ${short(o.w.kp)}${o.kph ? ` · ${short(o.kph)} / h` : ''}</div><div class="text-[10px] tabular-nums ${d >= 3 ? 'text-red-300' : d <= -3 ? 'text-emerald-300' : 'text-slate-500'}"><span>ohne ihn</span> ${kbPctTxt(o.wo)}</div></div></div>`; }).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-2">🟢 <span>ab 130 %</span> · 🟡 <span>100–130 %</span> · 🔴 <span>unter 100 %</span> · <span>▲▼ = letztes Viertel seiner Kämpfe</span></div></div>`; }
  // ⏳ Trade nach Spielstunde: 45 min Pause = neue Sitzung
  function kbHourPlayHtml(R) {
    const S = R.filter(r => r.battle_start).slice().sort((a, b) => Date.parse(a.battle_start) - Date.parse(b.battle_start)), B = []; let s0 = 0, last = -1e15;
    S.forEach(r => { const t = Date.parse(r.battle_start); if (t - last > 45 * 6e4) s0 = t; last = t; const h = Math.min(7, Math.floor((t - s0) / 36e5)); (B[h] = B[h] || []).push(r); });
    const L = B.map((rs, h) => rs && rs.length >= 100 ? { h, w: anaSum(rs) } : null).filter(Boolean); if (L.length < 3) return ''; const F = L.filter(x => x.w.trade != null && x.w.trade !== Infinity), mx = Math.max(1, ...F.map(x => x.w.trade)), hi = F.slice().sort((a, b) => b.w.trade - a.w.trade)[0], lo = F.slice().sort((a, b) => a.w.trade - b.w.trade)[0];
    return `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">⏳ <span>Trade nach Spielstunde</span> <span class="text-[11px] text-slate-500 font-normal">– <span>wie gut du tradest, je länger du am Stück kämpfst (45 min Pause = neu)</span></span></h4>
      <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="flex items-end gap-2 h-36">${L.map(x => `<div class="flex-1 min-w-0 flex flex-col items-center justify-end h-full" title="${fmt(x.w.n)}"><b class="text-xs tabular-nums" style="color:${kbTrCol(x.w.trade)}">${kbPctTxt(x.w.trade)}</b><div class="w-full max-w-[4rem] rounded-t" style="height:${Math.max(4, Math.min(1, x.w.trade / mx) * 100)}%;background:${kbTrCol(x.w.trade)}"></div></div>`).join('')}</div>
      <div class="flex gap-2 mt-1">${L.map(x => `<span class="flex-1 text-center text-[10px] text-slate-400"><span>Std.</span> ${x.h + 1}${x.h === 7 ? '+' : ''}<span class="block text-slate-600 tabular-nums">${short(x.w.n)}</span></span>`).join('')}</div>
      ${hi && lo && hi !== lo ? `<div class="text-xs text-slate-300 mt-2">💡 <span>Beste Zeit</span>: <b>${hi.h + 1}. <span>Stunde</span></b> (${kbPctTxt(hi.w.trade)}) · <span>schwächste</span>: <b>${lo.h + 1}. <span>Stunde</span></b> (${kbPctTxt(lo.w.trade)})</div>` : ''}</div>`; }
  // 🔎 Gegner-Steckbrief: alles über einen Spieler (alle geladenen Kämpfe, auch mit alten Namen)
  function kbFoeIdOf(key) { const k = String(key || ''); if (/^\d{4,}$/.test(k)) return k; for (const [id, n] of kbFoeL) if (n === k) return id; return ''; }
  function kbFoeOpen(id) {
    const R = (kbRows || []).filter(r => r.is_pvp && String(r.enemy_player_id) === String(id)); if (!R.length) return; const w = anaSum(R), X = kbCampNow(), kd = anaKdOf()(R[0]), camp = kd && X ? X.K.get(kd) : null, N = new Map(), M = new Map(), OM = new Map(), H = new Array(24).fill(0);
    R.forEach(r => { const n = (r.enemy_alliance ? `[${r.enemy_alliance}] ` : '') + (r.enemy_name || '?'), o = N.get(n) || N.set(n, { n: 0, a: r.battle_start, b: r.battle_start }).get(n); o.n++; if (r.battle_start < o.a) o.a = r.battle_start; const e = anaEnemyPair(r); if (e && e !== '–') (M.get(e) || M.set(e, []).get(e)).push(r); const m = kbMarchOf(r); if (m && m !== '–') (OM.get(m) || OM.set(m, []).get(m)).push(r); H[new Date(r.battle_start).getHours()]++; });
    const hx = Math.max(1, ...H), own = [...OM.entries()].map(([k, L]) => ({ k, w: anaSum(L) })).filter(o => o.w.n >= 3).sort((a, b) => (b.w.trade === Infinity ? 99 : b.w.trade || 0) - (a.w.trade === Infinity ? 99 : a.w.trade || 0)), d2 = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    const row = (k, w2, red) => `<div class="flex items-center gap-2 py-1 border-t border-ink-800/60"><span class="flex gap-0.5 shrink-0">${hmHeroes(k)}</span><span class="text-xs flex-1 min-w-0 truncate ${red ? 'text-red-200' : 'text-gold-200'}" translate="no">${esc(k)}</span><span class="text-[11px] text-slate-500 tabular-nums">${fmt(w2.n)}×</span><b class="text-xs tabular-nums w-14 text-right" style="color:${kbTrCol(w2.trade)}">${kbPctTxt(w2.trade)}</b></div>`;
    const names = [...N.entries()].sort((a, b) => (b[1].a || '').localeCompare(a[1].a || ''));
    kbOverlay(`<div class="flex flex-wrap items-center gap-2 pr-10"><h3 class="font-display text-xl text-red-200" translate="no">🎯 ${esc(names[0][0])}</h3>${kd ? `<span class="rounded-lg border border-ink-600 px-2 py-0.5 text-xs" translate="no">👑 #${kd}</span>` : ''}${camp?.c ? `<span class="rounded-lg border px-2 py-0.5 text-xs font-semibold" style="border-color:${anaCampC(camp.c).c};color:${anaCampC(camp.c).c}" translate="no">${anaCampName(camp.c)}</span>` : ''} ${anaTierChip(anaTierOf()(R[0]))}<span class="text-[11px] text-slate-500 tabular-nums" translate="no">ID ${esc(id)}</span></div>
      ${names.length > 1 ? `<div class="text-[11px] text-slate-400 mt-1"><span>Früher</span>: <span translate="no">${names.slice(1, 8).map(([n]) => esc(n)).join(' · ')}</span></div>` : ''}
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">${kbPveTile('⚔️', 'Kämpfe', fmt(w.n), `${d2(R[R.length - 1].battle_start)} – ${d2(R[0].battle_start)}`)}${kbPveTile('🏆', 'Deine KP', short(w.kp), '', '#fde68a')}${kbPveTile('🗡️', 'Seine KP an dir', short(w.ekp), '', '#fca5a5')}${kbPveTile('⚖️', 'Trade', kbPctTxt(w.trade), '🔁 ' + hmKptTxt(w.kpt), kbTrCol(w.trade))}</div>
      <div class="mt-4"><div class="text-xs font-semibold text-slate-300 mb-1">🕒 <span>Wann er kämpft</span></div><div class="flex gap-px">${H.map((v, i) => `<span class="flex-1 h-7 rounded-sm" title="${i}–${i + 1}: ${v}" style="background:${v ? `rgba(248,113,113,${.15 + v / hx * .85})` : '#151b26'}"></span>`).join('')}</div><div class="flex justify-between text-[9px] text-slate-600 mt-0.5"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>
      <div class="grid sm:grid-cols-2 gap-4 mt-4"><div><div class="text-xs font-semibold text-slate-300 mb-1">😈 <span>Seine Märsche</span> <span class="text-slate-500 font-normal">– <span>dein Trade dagegen</span></span></div>${[...M.entries()].map(([k, L]) => [k, anaSum(L)]).sort((a, b) => b[1].n - a[1].n).slice(0, 6).map(([k, x]) => row(k, x, 1)).join('') || '–'}</div>
        <div><div class="text-xs font-semibold text-slate-300 mb-1">💡 <span>Deine besten Märsche gegen ihn</span></div>${own.slice(0, 6).map(o => row(o.k, o.w)).join('') || '<div class="text-xs text-slate-500 py-1">Noch zu wenig Kämpfe (mind. 3 pro Marsch).</div>'}</div></div>`); }
  // 🎒 KvK-Vorrat: gescannte Ressourcen gegen die Heilkosten deines letzten KvK
  function kbStockHtml(acc, V) {
    const k = kbAccKvks(acc)[0]; if (!k) return ''; const P = kbKvkRows((kbRows || []).filter(r => String(r.player_id) === acc && kbIsPvp(r) && !kbPilotRow(r)), k), D = new Map(); P.forEach(r => { const d = (r.battle_start || '').slice(0, 10); D.set(d, (D.get(d) || 0) + 1); }); const days = [...D.values()].filter(n => n >= 50).length; if (!days) return '';
    const H = kbHealCost(P, 'auto'), R = [['food', '🌾', 'Nahrung', H.food], ['wood', '🪵', 'Holz', H.wood], ['stone', '🪨', 'Stein', H.stone], ['gold', '🪙', 'Gold', H.gold]].map(([x, i, l, c]) => { const have = (+V['city_' + x] || 0) + (+V['item_' + x] || 0), per = c / days; return { i, l, have, per, d: per > 0 ? have / per : null }; }).filter(x => x.have || x.per); if (!R.some(x => x.have)) return '';
    const lim = R.filter(x => x.d != null).sort((a, b) => a.d - b.d)[0], mx = Math.max(1, ...R.map(x => Math.min(60, x.d || 0)));
    return `<section class="panel rounded-2xl p-5"><h3 class="font-display text-base text-gold-300">🎒 <span>KvK-Vorrat</span> <span class="text-xs text-slate-500 font-sans">– <span>reicht deine Heilung?</span></span></h3><p class="text-[11px] text-slate-400 mb-3"><span>Gescannte Ressourcen geteilt durch deine Heilkosten pro Kampftag im letzten KvK</span> (<span translate="no">${esc(k.n)}</span>, ${fmt(days)} <span>Kampftage</span>). <span>Schätzung ohne Heil-Boni.</span></p>
      ${lim ? `<div class="rounded-xl border ${lim.d >= 20 ? 'border-emerald-500/50 bg-emerald-500/10' : lim.d >= 8 ? 'border-amber-500/50 bg-amber-500/10' : 'border-red-500/50 bg-red-500/10'} px-3 py-2 mb-3 text-sm">⏳ <span>Reicht für etwa</span> <b class="text-lg tabular-nums">${fmt(Math.floor(lim.d))}</b> <span>Kampftage</span> · <span>zuerst leer</span>: <b>${lim.i} <span>${lim.l}</span></b></div>` : ''}
      <div class="space-y-1.5">${R.map(x => `<div class="grid grid-cols-[6rem_1fr_auto] items-center gap-2 text-xs"><span>${x.i} <span>${x.l}</span></span><div class="h-2.5 rounded-full bg-ink-800"><div class="h-2.5 rounded-full" style="width:${Math.min(100, (x.d || 0) / mx * 100)}%;background:${(x.d || 0) >= 20 ? '#34d399' : (x.d || 0) >= 8 ? '#facc15' : '#f87171'}"></div></div><span class="tabular-nums text-slate-300 text-right">${x.d == null ? '–' : fmt(Math.floor(x.d)) + ' <span>Tage</span>'} <span class="text-slate-500">· ${short(x.have)} · −${short(x.per)} / <span>Tag</span></span></span></div>`).join('')}</div></section>`; }
  // 🧪 AP-Planer: was dein gescannter AP-Stand bringt – aus deinen eigenen Mails der letzten 30 Tage
  function kbApPlanHtml(st, acc, ap) {
    if (!(ap > 0)) return ''; const t0 = Date.now() - 30 * 864e5, E = pvEv(acc).filter(e => e.t >= t0), LO = pvLoot(acc).filter(r => Date.parse(r.got_at) >= t0), c = pvApOf(st, acc, ''), BE = E.filter(e => e.c === 'barb' && e.own), used = BE.length >= 20 ? pvApStats(st, acc, BE).used / BE.length : c.base;
    const T = [['fort', '🏯', 'Forts', c.fort, '#facc15'], ['barb', '🪓', 'Barbaren', used, '#34d399']].map(([k, i, l, a, col]) => { const n = E.filter(e => e.c === k && !e.r._gem).length, L = LO.filter(r => kxLootCat(r) === k), per = (f) => n ? L.reduce((s, r) => s + f(r), 0) / n : 0, q = Math.floor(ap / Math.max(1, a)), sp = (r) => { if (kxGroupOf(+r.item_type, +r.item_id) !== 'speed') return 0; const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); return x ? x.min * (+r.amount || 0) : 0; }, mt = (r) => { const m = pvMatInfo(+r.item_type, +r.item_id); return m ? (+r.amount || 0) * Math.pow(4, m.g) / 256 : 0; }; return { i, l, a, col, q, n, gem: per(pvGem) * q, sp: per(sp) * q, cry: per(pvCry) * q, mat: per(mt) * q }; });
    const D = (m) => '≈ ' + pvZeit(m);
    return `<section class="panel rounded-2xl p-5"><h3 class="font-display text-base text-gold-300">🧮 <span>AP-Planer</span> <span class="text-xs text-slate-500 font-sans">– ${fmt(ap)} AP</span></h3><p class="text-[11px] text-slate-400 mb-3">Was du dafür bekommst, wenn du alles in ein Ziel steckst – gerechnet mit deiner eigenen Beute der letzten 30 Tage.</p>
      <div class="grid sm:grid-cols-2 gap-2">${T.map(x => `<div class="rounded-xl border bg-ink-950/60 p-3" style="border-color:${x.col}66"><div class="flex items-baseline gap-2"><b style="color:${x.col}">${x.i} <span>${x.l}</span></b><b class="ml-auto text-2xl tabular-nums" style="color:${x.col}">${fmt(x.q)}</b></div><div class="text-[10px] text-slate-500 text-right">Ø ${dec(x.a, 0)} AP <span>pro Stück</span></div>
        ${x.n >= 5 ? `<div class="mt-2 space-y-0.5 text-xs">${[['⏩', 'Beschleuniger', x.sp ? D(x.sp) : ''], ['💠', 'Edelsteine', x.gem ? '≈ ' + fmt(x.gem) : ''], ['💎', 'Kristalle', x.cry ? '≈ ' + short(x.cry) : ''], ['🧱', 'Materialien (legendär)', x.mat >= .05 ? '≈ ' + dec(x.mat, 1) : '']].filter(r => r[2]).map(([i, l, v]) => `<div class="flex justify-between"><span class="text-slate-400">${i} <span>${l}</span></span><b class="tabular-nums">${v}</b></div>`).join('') || '<span class="text-slate-500">Keine Beute-Mails</span>'}</div>` : '<div class="text-xs text-slate-500 mt-2">Zu wenig eigene Beute in den letzten 30 Tagen.</div>'}</div>`).join('')}</div></section>`; }
  // 👑 Ewige Rekorde: unabhängig vom Zeitraum, pro Account gespeichert – neue Bestmarke meldet sich
  var kbEverSeen = '';
  function kbEverCalc(acc) {
    const O = {}, up = (k, v, t) => { if (v > (O[k]?.v || 0)) O[k] = { v, t }; }, L = (kbRows || []).filter(r => String(r.player_id) === acc && r.battle_start), P = L.filter(r => kbIsPvp(r) && !kbIsAoo(r) && !kbPilotRow(r)).sort((a, b) => a.battle_start < b.battle_start ? -1 : 1), T = P.map(r => Date.parse(r.battle_start)), G = new Map(), D = new Map(), dk = (t) => new Date(t).toLocaleDateString('sv-SE');
    P.forEach((r, i) => { const k = String(r.parent_id || r.mail_id), o = G.get(k) || G.set(k, { v: 0, t: T[i] }).get(k); o.v += +r.kill_points || 0; const d = D.get(dk(T[i])) || D.set(dk(T[i]), { kp: 0, ac: 0, n: 0, t: T[i] }).get(dk(T[i])); d.kp += +r.kill_points || 0; d.ac += +r.acclaim || 0; d.n++; }); G.forEach(o => up('one', o.v, o.t)); D.forEach(o => { up('day', o.kp, o.t); up('ac', o.ac, o.t); up('nd', o.n, o.t); });
    [['m10', 10], ['h1', 60]].forEach(([k, m]) => { let j = 0, s = 0; for (let i = 0; i < P.length; i++) { s += +P[i].kill_points || 0; while (T[i] - T[j] > m * 6e4) { s -= +P[j].kill_points || 0; j++; } up(k, s, T[j]); } });
    const W = new Map(); pvEv(acc).forEach(e => { if (!['barb', 'fort', 'baulur', 'kahar'].includes(e.c)) return; const k = e.c + dk(e.t), o = W.get(k) || W.set(k, { c: e.c, n: 0, t: e.t }).get(k); o.n++; }); W.forEach(o => up(o.c, o.n, o.t)); return O; }
  var KB_EVER = [['one', '💥', 'Meiste KP in einem Kampf', short], ['m10', '⚡', 'Meiste KP in 10 Minuten', short], ['h1', '🕐', 'Meiste KP in 1 Stunde', short], ['day', '📅', 'Meiste KP an einem Tag', short], ['ac', '🎖️', 'Höchster Verdienst an einem Tag', short], ['nd', '⚔️', 'Meiste Kämpfe an einem Tag', fmt], ['barb', '🪓', 'Meiste Barbaren an einem Tag', fmt], ['fort', '🏯', 'Meiste Forts an einem Tag', fmt], ['baulur', '🐗', 'Meiste Baulurs an einem Tag', fmt], ['kahar', '👹', 'Meiste Kahar an einem Tag', fmt]];
  function kbEverRun(acc) {   // vergleicht mit dem gespeicherten Rekord; gespeicherte Werte werden nie kleiner
    if (!acc || !kbRows || kbLoading || !kbMyIds().has(acc)) return null; const st = kbSt(), all = (st.recEver = st.recEver || {}), old = all[acc], S = old || (all[acc] = {}), sig = acc + '|' + kbRows.length + '|' + (kbRows[0]?.battle_start || ''); if (kbEverSeen === sig && old) return S; kbEverSeen = sig; const O = kbEverCalc(acc), neu = [];
    KB_EVER.forEach(([k, i, l, f]) => { const n = O[k], o = S[k]; if (!n || o && n.v <= o.v) return; S[k] = { v: n.v, t: n.t, at: old && o ? Date.now() : 0, p: o ? o.v : 0 }; if (old && o) neu.push(`${i} ${l}: ${f(n.v)}`); });
    if (neu.length || !old) { savePassive(); if (neu.length) try { R.toast?.('👑 ' + (window.I18N?.tr?.('Neuer Rekord!') || 'Neuer Rekord!') + ' ' + (window.I18N?.tr?.(neu[0]) || neu[0])); } catch {} } return S; }
  function kbEverHtml(acc) { const S = kbEverRun(acc); if (!S) return ''; const L = KB_EVER.filter(([k]) => S[k]); if (!L.length) return ''; const now = Date.now();
    return `<h4 class="font-semibold text-slate-100 mt-5 mb-1 text-base">👑 <span>Ewige Rekorde</span> <span class="text-[11px] text-slate-500 font-normal">– <span>egal welcher Zeitraum oben gewählt ist</span></span></h4><div class="grid grid-cols-2 lg:grid-cols-5 gap-2">${L.map(([k, i, l, f]) => { const o = S[k], n = o.at && now - o.at < 3 * 864e5; return `<div class="relative rounded-xl border ${n ? 'border-gold-400 bg-gold-500/10' : 'border-ink-700 bg-ink-950/60'} p-3">${n ? '<span class="absolute top-1.5 right-1.5 rounded-md bg-gold-400 text-ink-950 text-[9px] font-bold px-1">NEU</span>' : ''}<div class="text-[11px] text-slate-400">${i} <span>${l}</span></div><div class="text-xl font-bold text-gold-200 tabular-nums">${f(o.v)}</div><div class="text-[10px] text-slate-500">${new Date(o.t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' })}${n && o.p ? ` · <span>vorher</span> ${f(o.p)}` : ''}</div></div>`; }).join('')}</div>`; }
  // ===== 📰 Berichte: Woche und Monat – Kennzahlen, Verlauf, Vergleich mit gleich vielen Tagen, Farm-Kiste, Bild zum Teilen =====
  function kbWeekStart(off) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * (off || 0)); return d.getTime(); }
  function kbWeekDef() { const wd = new Date().getDay(); return wd === 0 || wd >= 5 ? 0 : 1; }   // Fr–So die laufende, sonst die letzte volle Woche
  function kbMonDef() { return new Date().getDate() <= 5 ? 1 : 0; }   // die ersten 5 Tage noch der letzte Monat
  function kbRepLoc() { return window.I18N?.lang?.() === 'en' ? 'en-GB' : 'de-DE'; }
  function kbRepKey(t) { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); }
  var KB_REP_ADD = ['kp', 'ac', 'n', 'my', 'en', 'barb', 'fort', 'baulur', 'kahar', 'gemL', 'gemR', 'cry', 'spd', 'mat', 'r1', 'r2', 'r3', 'r4', 'on', 's_Universal', 's_Heilung', 's_Training', 's_Bau', 's_Forschung'];
  var kbRepMemo = { L: [], D: null };
  function kbRepDays(acc) {   // alle Tage dieses Accounts einmal zusammenzählen, danach ist jede Woche und jeder Monat sofort da
    const L = [acc, kbRows, kbRows.length, kbRows[0]?.battle_start, kxLoot, kxRally, rsRows, kbPlay.rows]; if (kbRepMemo.D && kbRepMemo.L.every((x, i) => x === L[i])) return kbRepMemo.D;
    const D = new Map(), g = (t) => { const k = kbRepKey(t); return D.get(k) || D.set(k, { M: new Map(), B: new Map() }).get(k); }, add = (o, k, v) => { if (v) o[k] = (o[k] || 0) + v; };
    kbRows.forEach(r => { if (String(r.player_id) !== acc || !r.battle_start || !kbIsPvp(r) || kbPilotRow(r)) return; const o = g(Date.parse(r.battle_start)), kp = +r.kill_points || 0; add(o, 'n', 1); add(o, 'kp', kp); add(o, 'ac', +r.acclaim || 0); add(o, 'my', (+r.self_severe || 0) + (+r.self_dead || 0)); add(o, 'en', (+r.enemy_severe || 0) + (+r.enemy_dead || 0)); const m = kbMarchOf(r); if (m && m !== '–') o.M.set(m, (o.M.get(m) || 0) + kp); });
    pvEv(acc).forEach(e => { const o = g(e.t); add(o, e.c, 1); if (e.c === 'kahar') add(o, 'cry', KB_KAHAR_CRY); if (e.c === 'barb' && e.own && e.mk && e.mk !== '–') o.B.set(e.mk, (o.B.get(e.mk) || 0) + 1); });
    pvLoot(acc).forEach(r => { const t = Date.parse(r.got_at); if (!t) return; const o = g(t), a = +r.amount || 0, gr = kxGroupOf(+r.item_type, +r.item_id); add(o, 'gemL', pvGem(r)); if (kxLootCat(r) !== 'kahar') add(o, 'cry', pvCry(r)); if (gr === 'speed') { const x = pvSpeed(kxItemName(+r.item_type, +r.item_id)); if (x) { add(o, 'spd', x.min * a); add(o, 's_' + x.t, x.min * a); } } const m = pvMatInfo(+r.item_type, +r.item_id); if (m) add(o, 'mat', a * Math.pow(4, m.g) / 256); });
    (rsRows || []).forEach(r => { if (String(r.pid) !== acc) return; const t = Date.parse(r.t); if (t) add(g(t), +r.type === 5 ? 'gemR' : +r.type >= 1 && +r.type <= 4 ? 'r' + r.type : 'rx', +r.val || 0); });
    (kbPlay.rows || []).forEach(r => { if (String(r.player_id) === acc && r.start_at) add(g(Date.parse(r.start_at)), 'on', +r.minutes || 0); });
    kbRepMemo = { L, D }; return D; }
  function kbRepFix(o) { o.gem = (o.gemL || 0) + (o.gemR || 0); o.res = (o.r1 || 0) + (o.r2 || 0) + (o.r3 || 0) + (o.r4 || 0); o.ziele = (o.barb || 0) + (o.fort || 0) + (o.baulur || 0) + (o.kahar || 0); o.trade = o.my > 0 ? (o.en || 0) / o.my : o.en ? Infinity : null; return o; }
  function kbRepSum(D, a, nd) {   // nd Tage ab a
    const S = { days: [], M: new Map(), B: new Map() }, d = new Date(a); for (let i = 0; i < nd; i++) { const o = D.get(kbRepKey(d)) || {}, x = { t: d.getTime() }; KB_REP_ADD.forEach(k => { const v = o[k] || 0; x[k] = v; S[k] = (S[k] || 0) + v; }); ['M', 'B'].forEach(k => o[k]?.forEach((v, m) => S[k].set(m, (S[k].get(m) || 0) + v))); S.days.push(kbRepFix(x)); d.setDate(d.getDate() + 1); }
    return kbRepFix(S); }
  function kbRepPer(mon, off) { let a, b; if (mon) { const n = new Date(); a = new Date(n.getFullYear(), n.getMonth() - off, 1); b = new Date(n.getFullYear(), n.getMonth() - off + 1, 1); } else { a = new Date(kbWeekStart(off)); b = new Date(a); b.setDate(b.getDate() + 7); } return { a: a.getTime(), b: b.getTime(), nd: Math.round((b - a) / 864e5) }; }
  function kbKw(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w = new Date(d.getFullYear(), 0, 4, 12); return 1 + Math.round(((d - w) / 864e5 - 3 + (w.getDay() + 6) % 7) / 7); }
  // [Wert, Symbol, Name, Schreibweise, Bereich, Farbe]
  var KB_REP = [['kp', '🏆', 'Kill Points', short, 'k', '#f5c542'], ['trade', '⚖️', 'Trade', kbPctTxt, 'k', '#34d399'], ['ac', '🎖️', 'Verdienst', short, 'k', '#7dd3fc'], ['n', '⚔️', 'Kämpfe', fmt, 'k', '#f87171'],
    ['ziele', '🎯', 'Besiegte Ziele', fmt, 'p', '#34d399'], ['barb', '🪓', 'Barbaren', fmt, 'p', '#34d399'], ['fort', '🏯', 'Forts', fmt, 'p', '#facc15'], ['baulur', '🐗', 'Baulurs', fmt, 'p', '#f97316'], ['kahar', '👹', 'Kahar', fmt, 'p', '#c084fc'], ['gem', '💠', 'Edelsteine', fmt, 'p', '#f472b6'], ['res', '🌾', 'Gesammelt', short, 'p', '#4ade80'], ['spd', '⏩', 'Beschleuniger', pvZeit, 'p', '#38bdf8'], ['mat', '🧱', 'Materialien (legendär)', (v) => dec(v, 2), 'p', '#fbbf24'], ['cry', '💎', 'Kristalle', short, 'p', '#22d3ee'], ['on', '⏱️', 'Online', (v) => dec(v / 60, 1) + ' h', 'p', '#94a3b8']];
  function kbRepDf(v, o) { return v != null && v !== Infinity && o > 0 && o !== Infinity ? Math.round((v / o - 1) * 100) : null; }
  function kbRepData(st, acc) {   // alles für den gewählten Bericht: aktueller Zeitraum A, Vergleich B
    const mon = st.repMode === 'm', off = mon ? st.monOff ?? kbMonDef() : st.weekOff ?? kbWeekDef(), P = kbRepPer(mon, off), Q = kbRepPer(mon, off + 1), D = kbRepDays(acc), now = Date.now(), lauf = now >= P.a && now < P.b, bis = lauf ? Math.min(P.nd, Math.floor((now - P.a) / 864e5 + 1e-6) + 1) : P.nd, A = kbRepSum(D, P.a, P.nd), B = kbRepSum(D, Q.a, lauf ? Math.min(Q.nd, bis) : Q.nd);
    let min = Infinity; D.forEach((o, k) => { if (k < min && k > 2020e4) min = k; }); const top = (M) => [...M.entries()].sort((x, y) => y[1] - x[1])[0] || null;
    return { mon, off, P, Q, D, A, B, lauf, bis, alt: kbRepKey(P.a) > min, best: top(A.M), bestB: top(A.B), name: (kbRows || []).find(r => String(r.player_id) === acc && r.self_name)?.self_name || kbIdName(acc) || acc }; }
  function kbRepWhen(X, kurz) { const l = kbRepLoc(), a = new Date(X.P.a), e = new Date(X.P.b - 1); return X.mon ? a.toLocaleDateString(l, { month: 'long', year: 'numeric' }) : a.toLocaleDateString(l, kurz ? { day: '2-digit', month: '2-digit' } : { day: 'numeric', month: 'long' }) + ' – ' + e.toLocaleDateString(l, kurz ? { day: '2-digit', month: '2-digit' } : { day: 'numeric', month: 'long', year: 'numeric' }); }
  function kbRepMet(st, X) { const ok = KB_REP.find(m => m[0] === st.repM && (X.A[m[0]] || X.B[m[0]])); return ok || KB_REP.find(m => m[0] === (X.A.kp > 0 ? 'kp' : 'ziele')); }
  function kbRepDelta(X, k) { const d = kbRepDf(X.A[k], X.B[k]); return d == null ? '' : `<span class="${d >= 0 ? 'text-emerald-300' : 'text-red-300'}">${d >= 0 ? '▲ ' + (d > 999 ? '&gt; +999' : '+' + fmt(d)) : '▼ ' + fmt(d)} %</span>`; }
  function kbRepCss() {
    if ($('kbRepCss')) return; const e = document.createElement('style'); e.id = 'kbRepCss'; e.textContent = `
      .rephd{position:relative;overflow:hidden;border-radius:20px;border:1px solid rgba(245,197,66,.45);padding:20px;margin-top:12px;background:radial-gradient(120% 160% at 0 0,rgba(245,197,66,.20),transparent 55%),radial-gradient(90% 140% at 100% 100%,rgba(56,189,248,.14),transparent 60%),#0c1019}
      .rephd .gr{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 28px}.rephd .ti{font-family:Cinzel,serif;font-weight:800;color:#fde68a;font-size:clamp(20px,3.2vw,32px);line-height:1.15}
      .rephd .za{font-size:clamp(34px,6vw,58px);font-weight:800;line-height:1;color:#fff;font-variant-numeric:tabular-nums}
      .repk{position:relative;text-align:left;border-radius:14px;border:1px solid #212b40;background:rgba(7,9,15,.65);padding:10px 12px;cursor:pointer;transition:border-color .15s,transform .15s}.repk:hover{border-color:rgba(245,197,66,.6)}.repk[aria-pressed=true]{border-color:#f5c542;background:rgba(245,197,66,.09)}
      .repk b{display:block;font-size:20px;line-height:1.25;font-variant-numeric:tabular-nums}.repk i{position:absolute;left:0;top:12px;bottom:12px;width:3px;border-radius:3px}
      .repbar{display:grid;gap:8px;align-items:end;height:190px}.repbar>div{display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-width:0;text-align:center}.repbar .st{display:flex;flex-direction:column-reverse;border-radius:8px 8px 3px 3px;overflow:hidden;min-height:2px}.repbar .hu{opacity:.35}
      .repcal{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.repcal .d{position:relative;border-radius:9px;min-height:50px;padding:4px 6px;border:1px solid #161e2f;background:rgba(7,9,15,.6);overflow:hidden}.repcal .d em{position:absolute;inset:0;border-radius:8px}.repcal .d span,.repcal .d b{position:relative;display:block}.repcal .d span{font-size:11px;color:#94a3b8}.repcal .d b{font-size:12px;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}.repcal .top{border-color:#f5c542}
      .repbox{position:relative;border-radius:16px;border:2px solid rgba(180,120,50,.75);border-top-style:dashed;border-top-color:rgba(180,120,50,.35);background:linear-gradient(180deg,rgba(7,9,15,.25),rgba(120,72,24,.22)),#0a0d15;overflow:hidden}.repbox canvas{display:block;width:100%}
      .repsor{display:flex;align-items:center;gap:8px;border-radius:12px;border:1px solid #212b40;background:rgba(7,9,15,.65);padding:6px 10px;text-align:left;cursor:pointer}.repsor:hover{border-color:rgba(245,197,66,.6)}.repsor[aria-pressed=true]{border-color:#f5c542;background:rgba(245,197,66,.12)}.repsor img{width:26px;height:26px;object-fit:contain}
      @media (max-width:639px){.rephd{padding:14px}.rephd .gr>div:last-child{text-align:left!important}.repcal .d{min-height:42px;padding:3px 4px}.repcal .d b{font-size:11px;letter-spacing:-.03em}.repbar{gap:5px;height:160px}}`; document.head.append(e); }
  function kbRepHtml(st) {
    kbRepCss(); kbStkCss(); const acc = kbAccNow(); if (kxNeed()) loadKampfExtra(); if (!rsRows && !rsLoading) loadRes(); kbPlayLoad([acc]);
    if (!acc || !kbRows || !kxLoot || !rsRows) return kbStk(st) + '<section class="panel rounded-2xl p-6 mt-3 text-center text-sm text-slate-400">Lädt …</section>';
    const X = kbRepData(st, acc), { A, B, P, mon, off, lauf } = X, M = kbRepMet(st, X), l = kbRepLoc(), was = mon ? 'zum Vormonat' : 'zur Vorwoche', gl = lauf ? ' <span class="text-slate-500">(<span>gleich viele Tage</span>)</span>' : '';
    if (mon) st.monSeen = kbRepPer(true, kbMonDef()).a; else st.weekSeen = kbWeekStart(kbWeekDef());
    const nav = `<span class="tabs" style="flex-wrap:nowrap">${[['w', '📅', 'Woche'], ['m', '🗓️', 'Monat']].map(([k, i, t]) => `<button type="button" data-repmode="${k}" aria-pressed="${(k === 'm') === mon}" class="seg-btn rounded-xl px-3 py-1.5 text-xs font-semibold">${i} <span>${t}</span></button>`).join('')}</span>
      <span class="inline-flex items-center gap-1"><button type="button" data-repoff="${off + 1}" ${X.alt ? '' : 'disabled'} class="rounded-lg border border-ink-600 px-2.5 py-1 text-xs ${X.alt ? 'hover:border-gold-500/60' : 'opacity-30'}">◀</button><b class="px-1 text-xs text-slate-200 tabular-nums whitespace-nowrap" translate="no">${esc(kbRepWhen(X, true))}</b><button type="button" data-repoff="${Math.max(0, off - 1)}" ${off ? '' : 'disabled'} class="rounded-lg border border-ink-600 px-2.5 py-1 text-xs ${off ? 'hover:border-gold-500/60' : 'opacity-30'}">▶</button></span>
      <button type="button" data-reppng class="ml-auto rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 font-bold px-3 py-1.5 text-xs whitespace-nowrap">📷 <span>Als Bild</span></button>`;
    const hero = KB_REP.find(m => m[0] === (A.kp > 0 ? 'kp' : 'ziele')), etwas = KB_REP.some(m => A[m[0]]);
    const kopf = `<section class="rephd"><div class="gr"><div style="min-width:0"><div class="text-xs font-semibold text-slate-400">📰 <span>${mon ? 'Monatsbericht' : 'Wochenbericht'}</span>${mon ? '' : ` · <span translate="no">${l === 'de-DE' ? 'KW' : 'Week'} ${kbKw(P.a)}</span>`}${lauf ? ' · <span class="text-emerald-300">läuft noch</span>' : ''}</div><div class="ti" translate="no">${esc(kbRepWhen(X))}</div><div class="mt-1 text-sm text-slate-300" translate="no">👤 ${esc(X.name)}</div></div>
      <div style="text-align:right"><div class="text-xs text-slate-400">${hero[1]} <span>${hero[2]}</span></div><div class="za text-4xl">${A[hero[0]] ? hero[3](A[hero[0]]) : '0'}</div><div class="mt-1 text-xs">${kbRepDelta(X, hero[0])} ${kbRepDelta(X, hero[0]) ? `<span class="text-slate-400">${was}</span>${gl}` : ''}</div></div></div></section>`;
    if (!etwas) return kbStk(st, nav, '', 1) + kopf + `<section class="panel rounded-2xl p-6 mt-3 text-center text-sm text-slate-500">${mon ? 'In diesem Monat ist noch nichts passiert.' : 'In dieser Woche ist noch nichts passiert.'}</section>`;
    const sub = { gem: A.gemR ? `<span>Beute</span> ${short(A.gemL)} · <span>gesammelt</span> ${short(A.gemR)}` : '' };
    const kach = (sec) => KB_REP.filter(m => m[4] === sec && (A[m[0]] || B[m[0]]) && !(m[0] === 'ziele' && [A.barb, A.fort, A.baulur, A.kahar].filter(Boolean).length < 2)).map(m => { const v = A[m[0]], d = kbRepDelta(X, m[0]); return `<button type="button" class="repk" data-repm="${m[0]}" aria-pressed="${M[0] === m[0]}"><i style="background:${m[5]}"></i><span class="text-[11px] text-slate-400">${m[1]} <span>${m[2]}</span></span><b class="text-xl" style="color:${m[5]}">${v ? m[3](v) : '–'}</b><span class="text-[10px]">${d || '<span class="text-slate-600">–</span>'}</span>${sub[m[0]] ? `<span class="block text-[10px] text-slate-500">${sub[m[0]]}</span>` : ''}</button>`; }).join('');
    const ber = (t, sec) => { const h = KB_REP.some(m => m[4] === sec && A[m[0]]) ? kach(sec) : ''; return h ? `<section class="panel rounded-2xl p-4 sm:p-5 mt-3"><h2 class="font-display text-lg text-gold-300 mb-2">${t}</h2><div class="kbfuell" style="--c:${((n) => n < 7 ? n : Math.ceil(n / 2))((h.match(/data-repm=/g) || []).length)}">${h}</div></section>` : ''; };
    // Verlauf der angetippten Zahl
    const val = (o) => { const v = o[M[0]]; return v === Infinity || v == null ? 0 : v; }, wd = (t, w) => new Date(t).toLocaleDateString(l, { weekday: w || 'short' }), mx = Math.max(...A.days.map(val), 1e-9), bt = A.days.reduce((a, o) => val(o) > (a ? val(a) : 0) ? o : a, null), TE = M[0] === 'ziele' ? [['barb', '#34d399'], ['fort', '#facc15'], ['baulur', '#f97316'], ['kahar', '#c084fc']] : null, kz = (v) => !v ? '' : M[0] === 'spd' ? pvZeit(v) : M[0] === 'on' ? dec(v / 60, 1) + ' h' : M[0] === 'trade' ? kbPctTxt(v) : M[0] === 'mat' ? dec(v, 2) : v < 10000 ? fmt(v) : short(v);
    const saeule = (o, i) => { const v = val(o), zu = lauf && i >= X.bis; return `<div class="${zu ? 'hu' : ''}" title="${esc(new Date(o.t).toLocaleDateString(l, { day: '2-digit', month: '2-digit' }))}"><div class="text-[11px] font-semibold tabular-nums text-slate-200 whitespace-nowrap" translate="no">${o === bt && v ? '⭐ ' : ''}${kz(v)}</div><div class="st" style="height:${(v / mx * 74).toFixed(1)}%;background:${TE ? 'transparent' : M[5]}">${TE && v ? TE.map(([k, c]) => o[k] ? `<div style="flex:${o[k]} 0 0;background:${c}"></div>` : '').join('') : ''}</div><div class="mt-1 text-[11px] text-slate-400" translate="no">${esc(wd(o.t))}</div></div>`; };
    const woche = () => `<div class="repbar" style="grid-template-columns:repeat(7,1fr)">${A.days.map(saeule).join('')}</div>`;
    const monat = () => { const lead = (new Date(P.a).getDay() + 6) % 7, W = []; A.days.forEach((o, i) => { const k = Math.floor((i + lead) / 7); (W[k] = W[k] || []).push(o); }); const wv = W.map(L => M[0] === 'trade' ? val(kbRepFix({ my: L.reduce((a, o) => a + o.my, 0), en: L.reduce((a, o) => a + o.en, 0) })) : L.reduce((a, o) => a + val(o), 0)), wm = Math.max(...wv, 1e-9), bw = wv.indexOf(Math.max(...wv));
      return `<div class="grid lg:grid-cols-2 gap-4"><div><div class="repcal mb-1">${[0, 1, 2, 3, 4, 5, 6].map(i => `<div class="text-center text-[10px] text-slate-500" translate="no">${esc(wd(new Date(2024, 0, 1 + i).getTime()))}</div>`).join('')}</div><div class="repcal">${'<div></div>'.repeat(lead)}${A.days.map((o, i) => { const v = val(o), zu = lauf && i >= X.bis; return `<div class="d ${o === bt && v ? 'top' : ''}" style="${zu ? 'opacity:.35' : ''}"><em style="background:${M[5]};opacity:${v ? (.14 + .56 * v / mx).toFixed(2) : 0}"></em><span translate="no">${i + 1}${o === bt && v ? ' ⭐' : ''}</span><b translate="no">${kz(v)}</b></div>`; }).join('')}</div></div>
        <div><div class="text-sm font-semibold text-slate-200 mb-2">📊 <span>Wochen im Vergleich</span></div><div class="space-y-2">${W.map((L, i) => `<div class="grid grid-cols-[6rem_1fr_auto] items-center gap-2 text-xs"><span class="text-slate-400 tabular-nums" translate="no">${new Date(L[0].t).getDate()}.–${new Date(L[L.length - 1].t).getDate()}.</span><div class="h-2.5 rounded-full bg-ink-800"><div class="h-2.5 rounded-full" style="width:${(wv[i] / wm * 100).toFixed(1)}%;background:${M[5]}"></div></div><b class="tabular-nums text-slate-100" translate="no">${i === bw && wv[i] ? '⭐ ' : ''}${kz(wv[i]) || '–'}</b></div>`).join('')}</div></div></div>`; };
    const verlauf = `<section class="panel rounded-2xl p-4 sm:p-5 mt-3"><div class="flex flex-wrap items-baseline gap-x-3 mb-3"><h2 class="font-display text-lg text-gold-300">${M[1]} <span>${M[2]}</span></h2><span class="text-[11px] text-slate-500">${mon ? 'Tag für Tag – oben eine andere Zahl antippen' : 'Montag bis Sonntag – oben eine andere Zahl antippen'}</span>${bt && val(bt) ? `<span class="ml-auto text-xs text-slate-300">⭐ <span>Bester Tag</span>: <b class="text-gold-200" translate="no">${esc(new Date(bt.t).toLocaleDateString(l, { weekday: 'long', day: '2-digit', month: '2-digit' }))}</b></span>` : ''}</div>${mon ? monat() : woche()}
      ${TE ? `<div class="flex flex-wrap gap-3 mt-3 text-[11px] text-slate-400">${[['barb', 'Barbaren'], ['fort', 'Forts'], ['baulur', 'Baulurs'], ['kahar', 'Kahar']].filter(([k]) => A[k]).map(([k, t]) => `<span class="inline-flex items-center gap-1"><span class="inline-block w-2.5 h-2.5 rounded-sm" style="background:${TE.find(x => x[0] === k)[1]}"></span><span>${t}</span></span>`).join('')}</div>` : ''}</section>`;
    // Beste Märsche, Rekorde, Beute
    const S = (() => { try { return kbEverRun(acc) || {}; } catch { return {}; } })(), RK = KB_EVER.filter(([k]) => S[k] && S[k].t >= P.a && S[k].t < P.b), mz = (t, m, v) => m ? `<div class="flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2"><span class="flex gap-0.5">${hmHeroes(m[0])}</span><div style="min-width:0"><div class="text-[11px] text-slate-400">⭐ <span>${t}</span></div><b class="block text-sm text-gold-200 truncate" translate="no">${esc(m[0])}</b></div><b class="ml-auto pl-2 text-sm tabular-nums text-slate-100 whitespace-nowrap">${v(m[1])}</b></div>` : '';
    const mh = mz('Bester Marsch im KvK', X.best && X.best[1] ? X.best : null, (v) => short(v) + ' KP') + mz('Bester Barbaren-Marsch', X.bestB, (v) => fmt(v) + ' 🪓'), sp = PV_SPT.filter(t => A['s_' + t[0]]);
    const beute = sp.length || A.mat >= .005 || A.gemL ? `<section class="panel rounded-2xl p-4 sm:p-5"><h2 class="font-display text-lg text-gold-300 mb-2">🎁 <span>Beute</span></h2><div class="space-y-1.5 text-sm">${sp.map(([k, i, t, c]) => `<div class="flex justify-between gap-3"><span class="text-slate-400">${i} <span>${t}</span></span><b class="tabular-nums" style="color:${c}">${pvZeit(A['s_' + k])}</b></div>`).join('')}${A.mat >= .005 ? `<div class="flex justify-between gap-3"><span class="text-slate-400">🧱 <span>Materialien (legendär)</span></span><b class="tabular-nums text-gold-200">${dec(A.mat, 2)}</b></div>` : ''}${A.gemL ? `<div class="flex justify-between gap-3"><span class="text-slate-400">💠 <span>Edelsteine</span></span><b class="tabular-nums" style="color:#f472b6">${fmt(A.gemL)}</b></div>` : ''}</div></section>` : '';
    const ruhm = mh || RK.length ? `<section class="panel rounded-2xl p-4 sm:p-5"><h2 class="font-display text-lg text-gold-300 mb-2">🏅 <span>Bestes</span></h2><div class="space-y-2">${mh}${RK.length ? `<div class="flex flex-wrap gap-1.5 pt-1">${RK.map(([k, i, t, f]) => `<span class="inline-flex items-baseline gap-1 rounded-lg border border-gold-500/60 bg-gold-500/10 px-2 py-1 text-[11px]">👑 <span class="text-slate-300">${t}</span> <b class="text-gold-200 tabular-nums">${f(S[k].v)}</b></span>`).join('')}</div>` : ''}</div></section>` : '';
    return kbStk(st, nav, '', 1) + kopf + kbKisteHtml(st, X) + ber('⚔️ <span>KvK</span>', 'k') + ber('🌾 <span>PvE</span>', 'p') + verlauf + (ruhm && beute ? `<div class="grid lg:grid-cols-2 gap-3 mt-3 items-start">${ruhm}${beute}</div>` : `<div class="mt-3">${ruhm || beute}</div>`); }
  // ===== 📦 Farm-Kiste: was du gefarmt hast, fällt als Icons in den Kasten =====
  // [Wert, Name, Bild, Schreibweise der Menge]
  var KB_KIS = [['r1', 'Nahrung', 'ressourcen/corn.png', short], ['r2', 'Holz', 'ressourcen/wood.png', short], ['r3', 'Stein', 'ressourcen/stone.png', short], ['r4', 'Gold', 'ressourcen/gold.png', short], ['gem', 'Edelsteine', 'ressourcen/gems.png', fmt], ['spd', 'Beschleuniger', 'sonstiges/SpeedUniversal.png', pvZeit], ['mat', 'Materialien (legendär)', 'mats/choicematchest.png', (v) => dec(v, v < 1 ? 2 : 1)], ['cry', 'Kristalle', 'ressourcen/crystal.webp', short]];
  var kbKis = { raf: 0, seen: new Set(), an: '', T: null, img: new Map() };
  function kbKisUnit(k, v) {   // „ein Icon = …“: immer eine glatte Menge
    if (!(v > 0)) return 1; if (k === 'spd') return [5, 10, 15, 30, 60, 120, 180, 240, 360, 480, 720, 1440].find(x => x >= v) || Math.ceil(v / 1440) * 1440;
    const e = Math.pow(10, Math.floor(Math.log10(v))), n = v / e; return +((n <= 1 ? 1 : n <= 1.5 ? 1.5 : n <= 2 ? 2 : n <= 3 ? 3 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 6 ? 6 : n <= 8 ? 8 : 10) * e).toPrecision(3); }
  function kbKisPlan(X, N) {   // Menge je Icon: so gewählt, dass der bessere der beiden verglichenen Zeiträume den Kasten gut füllt (und mindestens halb so viel wie dein bester der letzten 12)
    const best = {}; for (let i = 0; i < 12; i++) { const P = kbRepPer(X.mon, i), S = kbRepSum(X.D, P.a, P.nd); KB_KIS.forEach(([k]) => { if (S[k] > (best[k] || 0)) best[k] = S[k]; }); }
    KB_KIS.forEach(([k]) => { best[k] = Math.max((best[k] || 0) * .5, X.A[k] || 0, X.B[k] || 0); });
    const K = KB_KIS.filter(([k]) => X.A[k] || X.B[k]), cap = N / Math.max(3, K.length); return K.map(([k, l, img, f]) => { const u = kbKisUnit(k, best[k] / cap), n = (v) => v ? Math.max(1, Math.round(v / u)) : 0; return { k, l, img, f, u, v: X.A[k] || 0, n: n(X.A[k]), nb: n(X.B[k]) }; }); }
  function kbKisteHtml(st, X) {
    const PL = kbKisPlan(X, kbPhone() ? 90 : 150); if (!PL.some(p => p.n)) return '';
    return `<section class="panel rounded-2xl p-4 sm:p-5 mt-3"><div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2"><h2 class="font-display text-lg text-gold-300">📦 <span>Farm-Kiste</span></h2><span class="text-[11px] text-slate-500">Was du gefarmt hast – eine Sorte antippen, dann leuchtet nur sie.</span><button type="button" data-repfall class="ml-auto rounded-lg border border-ink-600 hover:border-gold-500/60 px-2.5 py-1 text-xs">↻ <span>Nochmal fallen lassen</span></button></div>
      <div class="repbox" id="repBox"><canvas id="repCv"></canvas></div>
      <div class="flex flex-wrap gap-2 mt-3">${PL.filter(p => p.n).map(p => `<button type="button" class="repsor" data-repkind="${p.k}" aria-pressed="${kbKis.an === p.k}"><img src="icons/${p.img}" alt=""><span><span class="block text-[11px] text-slate-400">${p.l}</span><b class="block text-sm tabular-nums text-slate-100">${p.f(p.v)}</b><span class="block text-[10px] text-slate-500">1 <span>Icon</span> = ${p.f(p.u)}</span></span></button>`).join('')}</div></section>`; }
  function kbKisRng(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function kbKisPack(n, W, r, rnd) {   // Kreise stapeln: jeder rutscht an die tiefste freie Stelle in seiner Nähe
    const O = [], d = 2 * r * .8; for (let i = 0; i < n; i++) { const x0 = r + rnd() * (W - 2 * r); let b = null; for (let j = 0; j < 26; j++) { const x = Math.max(r, Math.min(W - r, x0 + (rnd() - .5) * W * .5)); let y = r; for (const o of O) { const q = Math.abs(o.x - x); if (q < d) y = Math.max(y, o.y + Math.sqrt(d * d - q * q)); } if (!b || y < b.y) b = { x, y }; } O.push(b); } return O; }
  function kbKisTop(O, W, r) { if (!O.length) return 0; let s = 0; for (let i = 0; i < 40; i++) { const x = (i + .5) / 40 * W; let y = 0; for (const o of O) if (Math.abs(o.x - x) < r) y = Math.max(y, o.y + r * .8); s += y; } return s / 40; }
  function kbKisList(X, PL, W, H, seed) {   // fertiger Haufen: Orte, Reihenfolge (Monat: Woche für Woche) und Höhe vom letzten Mal
    const N = kbPhone() ? 90 : 150, r = Math.sqrt(W * H * 1.55 / N) / 2, rnd = kbKisRng(seed), L = [], lead = (new Date(X.P.a).getDay() + 6) % 7;
    PL.forEach(p => { if (!p.n) return; const cum = []; let s = 0; X.A.days.forEach((o, i) => { s += o[p.k] || 0; cum.push([s, X.mon ? Math.floor((i + lead) / 7) : 0]); }); for (let i = 0; i < p.n; i++) { const z = (i + .5) / p.n * s, w = (cum.find(c => c[0] >= z) || [0, 0])[1]; L.push({ p, w, q: rnd() }); } });
    L.sort((a, b) => a.w - b.w || a.q - b.q); const O = kbKisPack(L.length, W, r, rnd); L.forEach((o, i) => { o.x = O[i].x; o.y = O[i].y; o.dr = (rnd() - .5) * .9; o.sp = (rnd() - .5) * 5; });
    const nb = PL.reduce((a, p) => a + p.nb, 0); return { L, r, alt: nb ? kbKisTop(kbKisPack(nb, W, r, kbKisRng(seed + 'b')), W, r) : 0 }; }
  async function kbKisImgs(PL) { await Promise.all(PL.map(async p => { if (!kbKis.img.has(p.k)) kbKis.img.set(p.k, await kbImgL('icons/' + p.img)); })); }
  function kbKisMal(g, W, H, K, t, an, lab) {   // ein Bild zeichnen; t = Sekunden seit dem Start (Infinity = fertig)
    const S = K.r * 2.05; g.clearRect(0, 0, W, H); let offen = false, wo = -1;
    for (const o of K.L) { const T = t - o.t0; if (T < 0) { offen = true; continue; } wo = Math.max(wo, o.w); const zy = H - o.y, y0 = -S; let y = zy, a = o.dr; if (T < 1.6) { const g2 = 2600, tf = Math.sqrt(2 * (zy - y0) / g2); if (T < tf) { y = y0 + g2 * T * T / 2; a = o.dr + o.sp * (tf - T); offen = true; } else { const b = T - tf, h = K.r * .55; if (b < .22) { y = zy - h * Math.sin(b / .22 * Math.PI); offen = true; } } }
      const im = kbKis.img.get(o.p.k); g.globalAlpha = an && an !== o.p.k ? .13 : 1; g.save(); g.translate(o.x, y); g.rotate(a); if (im) { const q = Math.min(S / im.width, S / im.height); g.drawImage(im, -im.width * q / 2, -im.height * q / 2, im.width * q, im.height * q); } else { g.fillStyle = '#f5c542'; g.beginPath(); g.arc(0, 0, K.r * .8, 0, 7); g.fill(); } g.restore(); }
    g.globalAlpha = 1; if (K.alt > 0 && lab) { const y = Math.min(H - 3, Math.max(16, H - K.alt)), ty = Math.min(y, H - (lab.px || 11)); g.strokeStyle = 'rgba(56,189,248,.85)'; g.lineWidth = lab.lw || 1.5; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]); g.font = `600 ${lab.px || 11}px Inter, system-ui, sans-serif`; const w = g.measureText(lab.t).width + 12, hh = (lab.px || 11) + 7; g.fillStyle = 'rgba(7,9,15,.85)'; g.fillRect(W - w - 6, ty - hh / 2, w, hh); g.fillStyle = '#7dd3fc'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(lab.t, W - w, ty + 1); g.textBaseline = 'alphabetic'; }
    if (offen && K.mon && wo >= 0) { g.font = '700 13px Inter, system-ui, sans-serif'; g.fillStyle = 'rgba(253,230,138,.9)'; g.textAlign = 'left'; g.fillText(kbTr('Woche') + ' ' + (wo + 1), 12, 22); }
    return offen; }
  function kbKisLab(X) { return kbTr(X.mon ? 'Vormonat' : 'Vorwoche') + (X.lauf ? ' (' + kbTr('gleich viele Tage') + ')' : ''); }
  async function kbKisDraw(st, neu) {
    const cv = $('repCv'), box = $('repBox'); if (kbKis.raf) { cancelAnimationFrame(kbKis.raf); kbKis.raf = 0; } if (!cv || !box || !kbRows || !kxLoot || !rsRows) return;
    const acc = kbAccNow(), X = kbRepData(st, acc), PL = kbKisPlan(X, kbPhone() ? 90 : 150), W = Math.max(200, box.clientWidth), H = kbPhone() ? 200 : 230, dpr = Math.min(2, window.devicePixelRatio || 1), key = [acc, X.mon, X.P.a].join('|'); cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr;
    await kbKisImgs(PL); if (!cv.isConnected) return; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const K = kbKisList(X, PL, W, H, key); K.mon = X.mon; const fall = !KB_FX_OFF && (neu || !kbKis.seen.has(key)), dau = X.mon ? 2.6 : 1.7; let w0 = 0; K.L.forEach((o, i) => { if (X.mon && i && o.w !== K.L[i - 1].w) w0 += .35; o.t0 = i / Math.max(1, K.L.length) * dau + w0; });
    kbKis.seen.add(key); kbKis.T = { K, g, W, H, lab: { t: kbKisLab(X) } }; if (!fall) { kbKisMal(g, W, H, K, Infinity, kbKis.an, kbKis.T.lab); return; }
    const s0 = performance.now(), tick = () => { kbKis.raf = 0; if (!cv.isConnected) return; if (kbKisMal(g, W, H, K, (performance.now() - s0) / 1000, kbKis.an, kbKis.T.lab)) kbKis.raf = requestAnimationFrame(tick); }; tick(); }
  function kbRepBind(el, st) {
    el.querySelectorAll('[data-repmode]').forEach(b => b.onclick = () => { st.repMode = b.dataset.repmode; kbKis.an = ''; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-repoff]').forEach(b => b.onclick = () => { st[st.repMode === 'm' ? 'monOff' : 'weekOff'] = +b.dataset.repoff; kbKis.an = ''; renderKampf(); });
    el.querySelectorAll('[data-repm]').forEach(b => b.onclick = () => { st.repM = b.dataset.repm; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-reppng]').forEach(b => b.onclick = async () => { b.disabled = true; try { await kbRepPng(st); } finally { b.disabled = false; } });
    el.querySelectorAll('[data-repfall]').forEach(b => b.onclick = () => kbKisDraw(st, true));
    const an = (k) => { kbKis.an = kbKis.an === k ? '' : k; el.querySelectorAll('[data-repkind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.repkind === kbKis.an))); const T = kbKis.T; if (T && !kbKis.raf) kbKisMal(T.g, T.W, T.H, T.K, Infinity, kbKis.an, T.lab); };
    el.querySelectorAll('[data-repkind]').forEach(b => b.onclick = () => an(b.dataset.repkind));
    const cv = $('repCv'); if (cv) cv.onclick = (e) => { const T = kbKis.T; if (!T) return; const q = cv.getBoundingClientRect(), x = e.clientX - q.left, y = T.H - (e.clientY - q.top), o = T.K.L.map(o => [Math.hypot(o.x - x, o.y - y), o]).sort((a, b) => a[0] - b[0])[0]; if (o && o[0] < T.K.r * 1.6) an(o[1].p.k); else if (kbKis.an) an(kbKis.an); };
    if (cv) kbKisDraw(st); }
  function kbWeekHint(st) {
    if (st.page === 'week' || !kbAccNow()) return ''; const n = new Date(), w = n.getDay(), knopf = (m, t) => `<div class="max-w-6xl mx-auto mt-2 text-center"><button type="button" data-rephint="${m}" class="rounded-full border border-gold-500/60 bg-gold-500/10 text-gold-200 px-4 py-1.5 text-sm font-semibold">📰 <span>${t}</span> →</button></div>`;
    if (n.getDate() <= 5 && st.monSeen !== kbRepPer(true, 1).a) return knopf('m', 'Dein Monatsbericht ist da');
    return (w === 0 || w === 1) && st.weekSeen !== kbWeekStart(kbWeekDef()) ? knopf('w', 'Dein Wochenbericht ist da') : ''; }
  // ---------- Bilder zum Teilen (Wochenbericht, KvK-Karte) ----------
  function kbTr(s) { try { return window.I18N?.tr?.(s) || s; } catch { return s; } }
  function kbImgL(src) { return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
  function kbRR(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
  function kbFitTxt(g, t, w, font, px) { let p = px; do { g.font = font.replace('$', p); p -= 2; } while (g.measureText(t).width > w && p > 14); }
  async function kbCardPng(o) {   // o: { bg, col, top, title, sub, name, tiles: [[icon, label, value, note]], foot, file }
    try { await document.fonts?.load?.('800 40px Cinzel'); } catch {} const W = 1080, H = o.H || 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), gold = o.col || '#f5c542';
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#161e2f'); bg.addColorStop(1, '#07090f'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (o.bg) { const im = await kbImgL(o.bg); if (im) { g.save(); g.globalAlpha = .28; g.drawImage(im, 0, 0, im.width, im.height, 0, 0, W, W); g.restore(); const f = g.createLinearGradient(0, 300, 0, W); f.addColorStop(0, 'rgba(7,9,15,.35)'); f.addColorStop(1, 'rgba(7,9,15,1)'); g.fillStyle = f; g.fillRect(0, 0, W, W); } }
    g.strokeStyle = gold; g.lineWidth = 6; kbRR(g, 22, 22, W - 44, H - 44, 44); g.stroke(); g.globalAlpha = .35; g.lineWidth = 2; kbRR(g, 38, 38, W - 76, H - 76, 34); g.stroke(); g.globalAlpha = 1;
    g.textAlign = 'center'; g.fillStyle = '#cbd5e1'; g.font = '600 34px Inter, system-ui, sans-serif'; g.fillText(o.top || '', W / 2, 112); g.fillStyle = gold; kbFitTxt(g, o.title, W - 160, '800 $px Cinzel, serif', 92); g.fillText(o.title, W / 2, 215); g.fillStyle = '#fff'; kbFitTxt(g, o.name, W - 200, '700 $px Inter, system-ui, sans-serif', 54); g.fillText(o.name, W / 2, 296); g.fillStyle = '#94a3b8'; g.font = '500 32px Inter, system-ui, sans-serif'; g.fillText(o.sub || '', W / 2, 348);
    if (o.hero) { g.fillStyle = '#94a3b8'; g.font = '600 32px Inter, system-ui, sans-serif'; g.fillText(o.hero[0], W / 2, 372); g.fillStyle = '#fff'; kbFitTxt(g, o.hero[1], W - 200, '800 $px Inter, system-ui, sans-serif', 132); g.fillText(o.hero[1], W / 2, 496); if (o.hero[2]) { g.fillStyle = /^▼/.test(o.hero[2]) ? '#f87171' : '#34d399'; g.font = '700 34px Inter, system-ui, sans-serif'; g.fillText(o.hero[2], W / 2, 552); } }
    const T = o.tiles.slice(0, 10), rows = Math.ceil(T.length / 2), y0 = o.hero ? 590 : 400, bh = o.box ? o.box.h + 30 : 0, hh = Math.min(200, (H - y0 - 130 - bh) / rows - 20), w2 = (W - 160 - 24) / 2;
    T.forEach(([i, l, v, n], k) => { const x = 80 + (k % 2) * (w2 + 24), y = y0 + Math.floor(k / 2) * (hh + 20); g.fillStyle = 'rgba(7,9,15,.72)'; kbRR(g, x, y, w2, hh, 26); g.fill(); g.strokeStyle = 'rgba(245,197,66,.25)'; g.lineWidth = 2; g.stroke(); g.textAlign = 'left'; g.fillStyle = '#94a3b8'; g.font = '500 28px Inter, system-ui, sans-serif'; g.fillText(`${i}  ${l}`, x + 28, y + 46); g.fillStyle = '#fde68a'; kbFitTxt(g, v, w2 - 56 - (n ? 130 : 0), '800 $px Inter, system-ui, sans-serif', Math.min(64, hh * .42)); g.fillText(v, x + 28, y + hh - 30); if (n) { g.textAlign = 'right'; g.fillStyle = /^▼|^−/.test(n) ? '#f87171' : '#34d399'; g.font = '700 28px Inter, system-ui, sans-serif'; g.fillText(n, x + w2 - 26, y + hh - 34); } });
    if (o.box) o.box.d(g, 80, H - 150 - o.box.h);
    g.textAlign = 'center'; g.fillStyle = '#e2e8f0'; if (o.foot) { kbFitTxt(g, o.foot, W - 200, '600 $px Inter, system-ui, sans-serif', 32); g.fillText(o.foot, W / 2, H - 100); } g.fillStyle = gold; g.font = '800 30px Cinzel, serif'; g.fillText('WIZ FAN CLUB', W / 2, H - 54);
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), url = URL.createObjectURL(blob), d = kbOverlay(`<img src="${url}" alt="" class="w-full rounded-xl"><div class="flex flex-wrap gap-2 mt-3"><a href="${url}" download="${esc(o.file)}.png" class="rounded-xl bg-gold-500 hover:bg-gold-400 text-ink-950 font-bold px-4 py-2 text-sm">💾 <span>Speichern</span></a><button type="button" data-cpimg class="rounded-xl border border-ink-600 hover:border-gold-500/60 px-4 py-2 text-sm">📋 <span>Kopieren (Discord)</span></button></div>`, 'max-w-md');
    d.querySelector('[data-cpimg]').onclick = async (e) => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); e.currentTarget.textContent = '✔'; } catch { e.currentTarget.textContent = '✕'; } }; return c; }
  async function kbRepPng(st) {   // 📷 Bericht als Bild: große Zahl, Kacheln und der volle Kasten
    const acc = kbAccNow(), X = kbRepData(st, acc), { A, mon } = X, ohne = (h) => String(h).replace(/<span>(.*?)<\/span>/g, (_, t) => kbTr(t)).replace(/<[^>]+>/g, ''), hero = KB_REP.find(m => m[0] === (A.kp > 0 ? 'kp' : 'ziele')), df = (k) => { const d = kbRepDf(A[k], X.B[k]); return d == null ? '' : (d >= 0 ? '▲ ' : '▼ ') + (d > 999 ? '> 999' : Math.abs(d)) + ' %'; };
    const T = KB_REP.filter(m => m[0] !== hero[0] && A[m[0]] && !(m[0] === 'ziele' && A.kp > 0)).map(m => [m[1], kbTr(m[2]), ohne(m[3](A[m[0]])), df(m[0])]).slice(0, 8), PL = kbKisPlan(X, 150), BW = 920, BH = 330; await kbKisImgs(PL); const K = kbKisList(X, PL, BW, BH, [acc, X.mon, X.P.a].join('|')); K.L.forEach(o => { o.t0 = 0; });
    const f = X.best && X.best[1] ? X.best[0] : X.bestB ? X.bestB[0] : '';
    return kbCardPng({ H: 1720, hero: [hero[1] + '  ' + kbTr(hero[2]), ohne(hero[3](A[hero[0]] || 0)), df(hero[0]) ? df(hero[0]) + ' ' + kbTr(mon ? 'zum Vormonat' : 'zur Vorwoche') : ''], top: kbTr(mon ? 'Monatsbericht' : 'Wochenbericht') + (mon ? '' : ' · ' + (kbRepLoc() === 'de-DE' ? 'KW ' : 'Week ') + kbKw(X.P.a)), title: kbRepWhen(X), name: X.name, sub: '', tiles: T, foot: f ? '⭐ ' + f : '', file: (mon ? 'Monatsbericht_' : 'Wochenbericht_') + new Date(X.P.a).toLocaleDateString('sv-SE'),
      box: K.L.length ? { h: BH, d: (g, x, y) => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; kbKisMal(c.getContext('2d'), BW, BH, K, Infinity, '', { t: kbKisLab(X), px: 22, lw: 3 }); g.fillStyle = 'rgba(120,72,24,.18)'; kbRR(g, x, y, BW, BH, 28); g.fill(); g.save(); kbRR(g, x, y, BW, BH, 28); g.clip(); g.drawImage(c, x, y); g.restore(); g.strokeStyle = 'rgba(180,120,50,.8)'; g.lineWidth = 5; kbRR(g, x, y, BW, BH, 28); g.stroke(); } } : null }); }
  function kbKvkCard(h) {   // 🃏 KvK-Karte: Sammelkarte zu einem gespeicherten KvK
    const d = h.data || {}, t = d.tot || {}, m = HM_MAPS.find(x => x.k === d.map), kpt = t.ekp ? t.kp / t.ekp : null, my = d.my && d.campN ? d.campN[d.my - 1] : null, B = (d.badges || []).slice().sort((a, b) => (b.tier || 0) - (a.tier || 0)).slice(0, 6).map(b => b.ic).join('  '), dt = (x) => String(x).split('-').reverse().join('.');
    const T = [['🏆', kbTr('Kill Points'), short(t.kp || 0)], ['🔁', kbTr('KP-Trade'), hmKptTxt(kpt)], ['🎖️', kbTr('Verdienst'), short(t.acclaim || 0)], ['⚔️', kbTr('Kämpfe'), fmt(t.n || 0)], ['☠️', kbTr('Kills'), t.eDead != null ? short(t.eDead + t.eSev) : '–'], ['⏱️', kbTr('Kampfzeit'), t.ftMs != null ? kbDurTxt(t.ftMs) : '–'], ['📅', kbTr('Bester Tag'), t.bestDay ? short(t.bestDay[1]) : '–'], ['🎯', kbTr('Gegner'), t.foes != null ? fmt(t.foes) : '–']].filter(x => x[2] !== '–');
    return kbCardPng({ bg: m ? m.full : '', col: my ? my.c : '#f5c542', top: (m ? m.n : 'KvK') + (my ? ' · ' + my.n : ''), title: h.name && !/^C\d+$/i.test(h.name) ? h.name : h.code || h.c_code, name: d.name || String(h.governor_id), sub: `${dt(h.date_from)} – ${dt(h.date_to)}`, tiles: T, foot: (d.best ? '⭐ ' + d.best : '') + (d.best && B ? '   ' : '') + B, file: 'KvK_' + (h.code || h.c_code) }); }
  // 🩺 Datencheck (Admin): letzter Upload, Anzahl je Account, Speicher – warnt, wenn etwas weniger wird · Sicherung herunterladen
  var kbDC = { d: null, err: '', loading: false, bak: '' };
  function kbDcLoad() { if (kbDC.loading) return; kbDC.loading = true; (async () => { try { const r = await RokAuth.db().rpc('rok_datacheck'); if (r.error) throw r.error; if (!r.data || typeof r.data !== 'object') throw new Error('rok_datacheck'); kbDC.d = r.data; kbDC.err = ''; } catch (e) { kbDC.err = e?.message || String(e); } kbDC.loading = false; if (R.view === 'battles' && kbSt().page === 'check') renderKampf(); })(); }
  function kbAgoTxt(t) { const m = (Date.now() - t) / 6e4; return m < 60 ? Math.max(0, Math.round(m)) + ' min' : m < 2880 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' <span>Tage</span>'; }
  function kbCheckHtml(st) {
    if (!kbIsAdm) return '<section class="panel rounded-2xl p-5 mt-4 text-sm text-slate-400">Nur für Admins.</section>'; if (!kbDC.d && !kbDC.err) kbDcLoad(); const D = kbDC.d, snap = st.dcSnap || {}, head = `<div class="flex flex-wrap items-center gap-2 mb-1"><h2 class="font-display text-lg text-gold-300">🩺 <span>Datencheck</span></h2><button type="button" data-dcre class="ml-auto px-3 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 text-xs">↻ Neu laden</button></div>`;
    const bak = `<section class="panel rounded-2xl p-5 mt-3"><h3 class="font-display text-base text-gold-300">💾 <span>Sicherung auf deinen PC</span></h3><p class="text-xs text-slate-400 mt-1 mb-3">Lädt alle Kämpfe, Heatmap-Punkte, Beute, Rallys, Tages-Summen, KvK-History und Einstellungen als eine Datei herunter. Dauert ein paar Minuten – Seite offen lassen.</p><button type="button" data-dcbak ${kbDC.bakRun ? 'disabled' : ''} class="rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-50 text-ink-950 font-bold px-4 py-2 text-sm">⬇️ <span>Sicherung herunterladen</span></button> <span data-dcbakmsg class="text-xs text-slate-300 ml-2">${kbDC.bak}</span></section>`;
    if (kbDC.err) return `<section class="panel rounded-2xl p-5 mt-4">${head}<div class="text-sm text-amber-200">⚠️ ${/rok_datacheck|schema cache|could not find/i.test(kbDC.err) ? '<span>Dafür fehlt noch das neue SQL aus dem Chat (Teil 1).</span>' : esc(kbDC.err)}</div></section>${bak}`;
    if (!D) return `<section class="panel rounded-2xl p-5 mt-4">${head}<div class="text-sm text-slate-400">Lädt …</div></section>`;
    const mb = D.db / 1048576, pct = mb / 500 * 100, col = pct >= 90 ? '#f87171' : pct >= 75 ? '#facc15' : '#34d399', C = [['f', '⚔️', 'Kämpfe'], ['h', '🔥', 'Heatmap'], ['l', '🎁', 'Beute']], A = (D.acc || []).slice().sort((a, b) => b.f - a.f), warn = [];
    A.forEach(a => { const o = snap[a.id]; if (!o) return; C.forEach(([k, i, l]) => { if (o[k] != null && a[k] < o[k]) warn.push([a, i, l, a[k] - o[k], o.t]); }); });
    if (!warn.length) { const n = {}; A.forEach(a => { n[a.id] = { f: a.f, h: a.h, l: a.l, t: Date.now() }; }); if (JSON.stringify(Object.values(n).map(x => [x.f, x.h, x.l])) !== JSON.stringify(Object.values(snap).map(x => [x.f, x.h, x.l]))) { st.dcSnap = n; setTimeout(savePassive, 0); } }
    const nm = (a) => esc(kbIdName(String(a.id), new Map()) || a.name || a.id);
    return `<section class="panel rounded-2xl p-5 mt-4">${head}${warn.length ? `<div class="rounded-xl border border-red-500/60 bg-red-500/10 p-3 mb-3 text-sm text-red-100"><b>⚠️ <span>Achtung: Es sind weniger Daten da als beim letzten Mal</span></b>${warn.map(([a, i, l, d, t]) => `<div class="tabular-nums text-xs mt-1"><b translate="no">${nm(a)}</b> · ${i} <span>${l}</span> ${fmt(d)} <span class="text-slate-400">(<span>seit</span> ${new Date(t).toLocaleDateString('de-DE')})</span></div>`).join('')}<button type="button" data-dcok class="mt-2 rounded-lg border border-red-400/60 px-3 py-1 text-xs">✔ <span>Ist so gewollt</span></button></div>` : '<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 mb-3 text-sm text-emerald-100">✔ <span>Alles da – nirgends sind Daten weniger geworden.</span></div>'}
      <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 mb-3"><div class="flex justify-between text-xs"><span class="text-slate-300">🗄️ <span>Datenbank</span></span><b class="tabular-nums" style="color:${col}">${fmt(mb)} / 500 MB · ${fmt(pct)} %</b></div><div class="h-2.5 rounded-full bg-ink-800 mt-1.5"><div class="h-2.5 rounded-full" style="width:${Math.min(100, pct)}%;background:${col}"></div></div><div class="flex flex-wrap gap-x-4 gap-y-0.5 mt-2 text-[11px] text-slate-500 tabular-nums" translate="no">${(D.tab || []).map(t => `<span>${esc(t.n)} ${fmt(t.b / 1048576)} MB</span>`).join('')}</div>${D.heat ? kbDcHeat(D) : ''}${pct >= 75 ? '<div class="text-xs text-amber-200 mt-2">⚠️ <span>Wird voll. Ab 500 MB sperrt Supabase im Gratis-Tarif – vorher das Aufräum-SQL (Teil 2) ausführen.</span></div>' : ''}</div>
      <div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-[11px] text-slate-400"><th class="text-left font-medium py-1.5">Account</th><th class="text-right font-medium">⬆️ <span>Letzter Upload</span></th><th class="text-right font-medium">⚔️ <span>Kämpfe</span></th><th class="text-right font-medium">🔥 <span>Heatmap</span></th><th class="text-right font-medium">🎁 <span>Beute</span></th><th class="text-right font-medium">💾 <span>gesichert</span></th></tr></thead><tbody>${A.map(a => { const u = a.up ? Date.parse(a.up) : 0, h = (Date.now() - u) / 36e5; return `<tr class="border-t border-ink-800/60"><td class="py-1.5 pr-2"><b translate="no">${nm(a)}</b> <span class="text-[10px] text-slate-500 tabular-nums">${esc(a.id)}</span></td><td class="text-right tabular-nums ${h < 24 ? 'text-emerald-300' : h < 96 ? 'text-amber-200' : 'text-slate-500'}">${u ? kbAgoTxt(u) : '–'}</td>${C.map(([k]) => `<td class="text-right tabular-nums">${fmt(a[k])}</td>`).join('')}<td class="text-right tabular-nums ${a.p >= a.f * .97 ? 'text-emerald-300' : 'text-amber-200'}">${a.f ? fmt(Math.min(100, a.p / a.f * 100)) : 0} %</td></tr>`; }).join('')}</tbody></table></div></section>${bak}`; }
  function kbDcHeat(D) { const h = D.heat, ok = +h.n > 0 && +h.k >= +h.n - 3000, k = D.klein || {};   // der laufende Tag kommt alle 2 Stunden dazu
    return `<div class="flex flex-wrap gap-2 mt-3 text-xs"><span class="rounded-lg border ${ok ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/50 bg-amber-500/10 text-amber-100'} px-3 py-1.5">🔥 <span>Heatmap-Punkte</span>: <b class="tabular-nums">${fmt(h.n)}</b> · ${ok ? '✔ <span>doppelt gesichert</span>' : `⏳ <span>doppelt gesichert</span> ${fmt(h.k)}`}</span><span class="rounded-lg border border-ink-600 px-3 py-1.5 text-slate-300">📦 <span>Einzelkämpfe klein gemacht</span>: <b class="tabular-nums">${fmt(k.n || 0)}</b> · ${k.an ? '<span class="text-emerald-300">läuft automatisch</span>' : '<span class="text-slate-500">noch aus (SQL Teil 2)</span>'}</span></div>`; }
  async function kbBackup(say) {   // alles, was dein Login lesen darf, in eine gepackte JSON-Datei
    const db = RokAuth.db(), T = [['rok_packs', 'player_id,day,pve,part', 8], ['rok_battles', 'mail_id,opponent_id', 1000, (q) => q.or('group_size.gt.1,battle_start.gte.' + new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10))], ['rok_heat_pack', 'player_id,day', 20], ['rok_day_stats', 'player_id,day,srv,role,pilot,echt', 200], ['rok_heat_points', 'mail_id,opp', 1000], ['rok_loot', 'account,mail_id,idx', 1000], ['rok_rallies', 'account,mail_id', 1000], ['rok_barb_daily', 'player_id,day', 1000], ['rok_res_daily', 'player_id,account,day,res_type', 1000], ['rok_kvk_history', 'id', 50], ['rok_mydata_settings', 'user_id', 50], ['rok_map_camps', 'map', 100], ['rok_kvk_maps', 'c_code', 100], ['rok_kvk_ids', 'governor_id', 100], ['rok_scans', 'id', 200], ['rok_play', 'player_id,start_at', 1000], ['rok_feed', 'id', 1000], ['rok_pilot_sess', 'player_id', 1000]], parts = ['{"stand":"' + new Date().toISOString() + '"'], miss = [];
    for (const [t, ord, n, flt] of T) { const ff = flt || ((q) => q); let p = 0, tot = 0, first = true; const buf = []; try { const c = await ff(db.from(t).select('*', { count: 'exact', head: true })); tot = c.count || 0; for (;;) { let q = ff(db.from(t).select('*')); ord.split(',').forEach(o => { q = q.order(o); }); const r = await q.range(p, p + n - 1); if (r.error) throw r.error; const s = JSON.stringify(r.data || []); if (s.length > 2) { buf.push((first ? '' : ',') + s.slice(1, -1)); first = false; } p += (r.data || []).length; say(`${t} · ${fmt(p)}${tot ? ' / ' + fmt(tot) : ''}`); if ((r.data || []).length < n) break; } if (tot && p < tot) throw new Error(p + '/' + tot); parts.push(`,"${t}":[`, ...buf, ']'); } catch (e) { miss.push(t); } }
    parts.push('}'); let blob = new Blob(parts, { type: 'application/json' }), name = 'WizFanClub_Sicherung_' + new Date().toISOString().slice(0, 10) + '.json'; if (window.CompressionStream) { blob = await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob(); name += '.gz'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); return { mb: blob.size / 1048576, miss }; }
  function kbNeuBind(el, st) {
    el.querySelectorAll('[data-foe]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); kbFoeOpen(b.dataset.foe); }));
    el.querySelectorAll('[data-rephint]').forEach(b => b.onclick = () => { st.repMode = b.dataset.rephint; if (st.repMode === 'm') st.monOff = 1; else delete st.weekOff; st.page = 'week'; savePassive(); renderKampf(); window.scrollTo({ top: 0 }); });
    el.querySelectorAll('[data-kbyear]').forEach(b => b.onclick = () => { st.page = 'hist'; st.histTab = 'year'; st.ovYr2 = kbYearDef(); savePassive(); renderKampf(); window.scrollTo({ top: 0 }); });
    el.querySelectorAll('[data-kvkcard]').forEach(b => b.onclick = () => { const h = kbHistShow().find(x => String(x.id) === b.dataset.kvkcard); if (h) kbKvkCard(h); });
    el.querySelectorAll('[data-dcre]').forEach(b => b.onclick = () => { kbDC.d = null; kbDC.err = ''; renderKampf(); });
    el.querySelectorAll('[data-dcok]').forEach(b => b.onclick = () => { st.dcSnap = {}; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-dcbak]').forEach(b => b.onclick = async () => { b.disabled = true; kbDC.bakRun = true; const say = (t) => { kbDC.bak = esc(t); const m = document.querySelector('[data-dcbakmsg]'); if (m) m.textContent = t; }; try { const r = await kbBackup(say); say(`✔ ${dec(r.mb, 1)} MB${r.miss.length ? ' · ' + kbTr('nicht dabei:') + ' ' + r.miss.join(', ') : ''}`); } catch (e) { say('⚠️ ' + (e?.message || e)); } kbDC.bakRun = false; b.disabled = false; }); }
  function hmHtml(st, reload) {   // Aufteilung: oben Filter · links Karte + Zeitleiste · rechts Reiter · unten Reiter für die großen Listen
    const S = hmState(st), { h, m, fights, marches, all, t0, t1, cur, zsAll } = S; hmPageS = S;
    if (h.fr && !hmMates && !hmMatesLoading) hmLoadMates();
    const seg = (attr, k, l, on) => `<button type="button" ${attr}="${k}" aria-pressed="${on}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold transition">${l}</button>`;
    const sel = 'bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-gold-500', pvp = h.src === 'pvp' || h.src === 'all' || h.src === 'rally', start = hmStart(h);
    const fightSel = pvp ? `<select data-hmfight class="${sel} max-w-[22rem]"><option value="">🎞️ Komplette Timeline</option>${fights.map(f => `<option value="${f.id}" ${h.fight === f.id ? 'selected' : ''}>⚔️ ${esc(f.name)} · ${hmWhen(f.a)}–${new Date(f.b).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} · ${short(f.kp)} KP</option>`).join('')}</select>
      ${h.fight ? '<button type="button" data-hmfren title="Schlacht umbenennen" class="px-2 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60">✏️</button>' : ''}` : '';
    const zOpt = zsAll.slice().sort((a, b) => hmZName(h, m, a.z).localeCompare(hmZName(h, m, b.z), 'de', { numeric: true }));
    const zoneSel = (big) => `<select data-hmzsel class="${sel} ${big ? 'text-sm py-1.5' : ''}"><option value="">🗺️ Alle Zonen</option>${S.zbList.length > 1 ? `<optgroup label="Bereiche">${S.zbList.map(x => `<option value="b:${esc(x.b)}" ${h.iso == null && h.zb === x.b ? 'selected' : ''}>📍 ${esc(x.b)} (alle) – ${pvp ? '🏆 ' + short(x.kp) : fmt(x.n)}</option>`).join('')}</optgroup><optgroup label="Einzelne Zonen">` : ''}${zOpt.map(o => `<option value="${o.z}" ${h.iso === o.z ? 'selected' : ''}>${esc(hmZName(h, m, o.z))} – ${pvp ? '🏆 ' + short(o.kp) : (h.src === 'barb' ? '🪓 ' : '👹 ') + fmt(o.n)}</option>`).join('')}${S.zbList.length > 1 ? '</optgroup>' : ''}</select>`;
    const marchSel = `<select data-hmmarch class="${sel} text-sm py-1.5"><option value="">⚔️ Alle Märsche</option>${marches.map(x => `<option value="${esc(x)}" ${h.march === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
    const zb = 'w-8 h-8 sm:w-9 sm:h-9 grid place-items-center rounded-lg border bg-ink-950/85 hover:border-gold-500/60 text-base shadow-lg', over = `<div id="hmOver" class="absolute inset-0 z-40 pointer-events-none"><div class="absolute top-2 right-2 flex sm:flex-col gap-1 pointer-events-auto">${[['in', '＋', 'Hineinzoomen'], ['out', '－', 'Herauszoomen'], ['fit', '🎯', 'Auf Kämpfe zoomen'], ['reset', '⤢', 'Ganze Karte'], ['full', '⛶', 'Vollbild'], ['png', '📷', 'Als Bild speichern'], ['vid', '🎬', 'Replay als Video speichern']].map(([k, i, t]) => `<button type="button" data-hmz="${k}" title="${t}" class="${zb} border-ink-600">${i}</button>`).join('')}<button type="button" data-hmlock title="${h.lock ? 'Karte entsperren' : 'Karte sperren (kein Zoomen/Verschieben)'}" class="${zb} ${h.lock ? '!bg-gold-500/40 border-gold-400' : 'border-ink-600'}">${h.lock ? '🔒' : '🔓'}</button></div>
          ${hmCutSet(h, m) ? `<div data-hmcutbar class="absolute top-12 sm:top-2 left-2 pointer-events-auto flex items-center gap-1 rounded-xl border border-gold-500/60 bg-ink-950/90 px-2 py-1 text-xs text-gold-100" translate="no">✂️ <b>${esc(hmCutName(h, m))}</b> · <span>${fmt(S.all.length)}</span> <span>Kämpfe</span><button type="button" data-hmcutx class="ml-1 px-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-slate-200">✕ <span>Ganze Karte</span></button></div>` : ''}${hmPilHtml(h, S)}</div>`;
    const LOW = [...(!hmSpect() && pvp ? [['camp', '🏕️', 'Gegner-Camps']] : []), ...(hmSpect() ? [] : [['flags', '🚩', 'Gebiet &amp; Flaggen']]), ...(pvp ? [['cmp', '⚖️', 'Vergleich']] : []), ...(h.src === 'pvp' || h.src === 'all' ? [] : [['list', '📋', h.src === 'rally' ? 'Rally &amp; Garnison' : h.src === 'barb' ? 'Alle Barbaren' : 'Alle Kahar']])], low = LOW.some(x => x[0] === h.low) ? h.low : ''; h.flOpen = low === 'flags'; h.cmpOpen = low === 'cmp';
    return `<style>#hmFrame{max-width:max(20rem,calc(100vh - 9rem));margin-left:auto;margin-right:auto}#battlesView:fullscreen{overflow-y:auto;padding:12px;background:#07090f}#battlesView:fullscreen #hmFrame{max-width:max(20rem,calc(100vh - 7rem))}#hmFrame:fullscreen{display:grid;place-items:center;background:#07090f;padding:0!important;max-width:none}#hmFrame:fullscreen #hmBox{width:min(100vw,100vh);height:min(100vw,100vh);border:0;border-radius:0}</style>
      <section class="panel rounded-2xl p-4 sm:p-5 mt-4"><div class="flex flex-wrap items-center gap-2 mb-3"><h2 class="font-display text-lg text-gold-300">🔥 <span>Heatmap</span></h2><span class="flex gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 ml-2"><button type="button" data-hmmode="my" aria-pressed="${!hmSpect()}" ${kbMyIds().size ? '' : 'disabled'} class="seg-btn rounded-lg px-3 py-1 text-xs font-semibold disabled:opacity-40">🏠 My KvK</button><button type="button" data-hmmode="watch" aria-pressed="${hmSpect()}" class="seg-btn rounded-lg px-3 py-1 text-xs font-semibold">👁️ Watch</button></span><button type="button" data-hmlink class="ml-2 px-3 py-1 rounded-xl border border-gold-500/50 text-gold-200 hover:bg-gold-500/10 text-xs font-semibold">🔗 <span>Link teilen</span></button><span class="ml-auto">${reload || ''}</span></div>
      ${S.live.length ? `<div class="flex flex-wrap items-center gap-1.5 mb-3">${S.live.map(x => `<span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-200"><span class="relative flex w-2.5 h-2.5"><span class="absolute inset-0 rounded-full bg-emerald-400 animate-ping"></span><span class="relative w-2.5 h-2.5 rounded-full bg-emerald-400"></span></span><b translate="no">${esc(x.name)}</b> <span>fightet</span></span>`).join('')}</div>` : ''}
      ${hmIdBar(st, h)}
      <details data-hmwww ${(h.wwwOpen ?? !kbPhone()) ? 'open' : ''} class="rounded-xl border border-ink-700 bg-ink-950/50 mb-2 text-xs"><summary class="cursor-pointer select-none px-3 py-2 text-[11px] font-semibold text-slate-300">📂 <span>Was</span> · 🗓️ <span>Wann</span> · 📍 <span>Wo</span> <span class="text-slate-500 font-normal">– <span>antippen zum Auf- und Zuklappen</span></span></summary><div class="px-3 pb-1.5">
        <div class="flex flex-wrap items-center gap-2 py-1.5 border-t border-ink-800/70 first:border-0"><span class="w-20 shrink-0 text-[11px] font-semibold text-slate-400">📂 <span>Was</span></span><div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${HM_SRC.filter(x => !hmSpect() || x[0] === 'pvp').map(([k, l, c]) => seg('data-hmsrc', k, `<span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${c}"></span>${l}`, h.src === k)).join('')}</div></div>
        <div class="flex flex-wrap items-center gap-2 py-1.5 border-t border-ink-800/70 first:border-0"><span class="w-20 shrink-0 text-[11px] font-semibold text-slate-400">🗓️ <span>Wann</span></span><div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${HM_T.map(([k, l]) => seg('data-hmt', k, l, !h.fight && h.t === k)).join('')}</div>${pvp && fights.length ? fightSel : ""}<span class="flex items-center gap-1 p-1 rounded-xl bg-ink-950 border ${h.hf || h.ht ? 'border-gold-500/60' : 'border-ink-700'}" title="Nur Kämpfe in dieser Uhrzeit (jeden Tag)"><span class="px-1">🕒</span><input type="time" data-hmhf value="${esc(h.hf || '')}" class="bg-transparent text-xs text-slate-100 focus:outline-none w-[5.5rem]"><span class="text-slate-500">–</span><input type="time" data-hmht value="${esc(h.ht || '')}" class="bg-transparent text-xs text-slate-100 focus:outline-none w-[5.5rem]">${h.hf || h.ht ? '<button type="button" data-hmhx class="px-1.5 text-slate-400 hover:text-red-300">✕</button>' : ''}</span></div>
        ${!h.fight && h.t === 'custom' ? `<div class="flex flex-wrap items-center gap-2 mb-2 text-xs"><span class="text-slate-400">Von</span><input type="datetime-local" data-hmfrom value="${esc(h.from || (start ? start + 'T00:00' : ''))}" class="${sel}"><span class="text-slate-400">bis</span><input type="datetime-local" data-hmto value="${esc(h.to || '')}" class="${sel}"></div>` : ''}
        <div class="pl-20">${hmDays(h, S)}</div>
        <div class="flex flex-wrap items-center gap-2 py-1.5 border-t border-ink-800/70 first:border-0"><span class="w-20 shrink-0 text-[11px] font-semibold text-slate-400">📍 <span>Wo</span></span>${zoneSel(false)}${marches.length > 1 ? marchSel.replace("text-sm py-1.5", "") : ""}</div>
      </div></details>
      ${hmActiveFilters(h, S)}
      ${(() => { const ph = kbKvkPhOf(hmSpect() ? h.wkvk : hmAk(h).kvk); const t = ph ? kbTimelineHtml(ph) : ''; return t ? `<div class="mb-1.5">${t}</div>` : ''; })()}
      <div class="grid lg:grid-cols-[minmax(0,1fr)_22rem] gap-3 items-start mt-2"><div id="hmWrap" class="min-w-0">
        <div id="hmFrame" class="rounded-xl" style="padding:${hmStyleOf(h).frame ? 3 : 0}px;background:${hmStyleOf(h).frame || 'transparent'}">
        <div id="hmBox" data-kk="${m.k}" class="relative w-full aspect-square rounded-xl overflow-hidden border border-ink-700 bg-ink-950 ${hmCalMode ? 'cursor-crosshair' : 'cursor-grab'} touch-none select-none">
          <div id="hmStage" class="absolute inset-0 origin-top-left">
            <img src="${esc(hmStyleUrlNow(m, h))}" alt="" style="${hmImgPos(h, m)}" class="absolute select-none pointer-events-none" draggable="false" decoding="async" data-full="${esc(m.full)}" onerror="if(this.src.startsWith('blob:'))return;if(!this.dataset.fb){this.dataset.fb=1;this.src=this.dataset.full;return}this.style.display='none';document.getElementById('hmNoImg')?.classList.remove('hidden')">
            <canvas id="hmCanvas" width="1000" height="1000" class="absolute inset-0 w-full h-full pointer-events-none"></canvas>
          </div>
          <canvas id="hmDots" class="absolute inset-0 w-full h-full pointer-events-none"></canvas>
          <div id="hmMarks" class="absolute inset-0 pointer-events-none overflow-hidden"></div>
          <div id="hmNoImg" class="hidden absolute inset-0 grid place-items-center text-sm text-slate-500 p-6 text-center">${esc(m.img)}</div>
          ${over}
          <div id="hmTip" class="hidden absolute z-50 pointer-events-none rounded-lg border border-ink-600 bg-ink-950/95 px-2 py-1 text-[11px] text-slate-200 whitespace-nowrap"></div>
        </div>
        </div>
        <div class="mt-2 rounded-xl border border-ink-700 bg-ink-950/70 p-2">
          <div class="flex flex-wrap items-center gap-2 text-xs"><button type="button" data-hmtlopen class="px-2.5 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 font-semibold text-slate-200">🎞️ <span>Timeline</span> ${h.tlOpen ? '▴' : '▾'}</button><span class="text-[11px] text-slate-500">Abspielen und Zeitpunkt wählen</span></div>
          ${h.tlOpen ? `<div class="flex flex-wrap items-center gap-2 text-xs mt-2">
            <button type="button" data-hmplay class="px-3 py-1 rounded-lg border border-gold-500/50 text-gold-200 hover:bg-gold-500/10 font-semibold">${hmPlay ? '⏸ Pause' : '▶ Abspielen'}</button>
            <span class="flex gap-0.5">${[1, 4, 16].map(x => seg('data-hmspeed', x, '×' + x, h.speed === x)).join('')}</span>
            <span class="font-semibold text-slate-200 tabular-nums" id="hmTlLabel">${cur == null ? '<span>Alles</span>' : hmWhen(cur)}</span>
            <span class="text-slate-500">· <span>Spur</span>:</span>${HM_TRAIL.map(([k, l]) => seg('data-hmtrail', k, l, +h.trail === k)).join('')}
            <label class="ml-auto flex items-center gap-1 text-slate-400"><input type="checkbox" data-hmpngmk ${h.pngMk ? 'checked' : ''} class="accent-amber-400"> <span>📷 Marker ins Bild</span></label>
            ${cur != null ? '<button type="button" data-hmtlx class="px-2 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60">✕</button>' : ''}
          </div>
          <input type="range" data-hmtl min="${t0}" max="${t1}" step="60000" value="${cur == null ? t1 : cur}" class="w-full accent-amber-400 mt-1" ${all.length < 2 ? 'disabled' : ''}>
          <div class="flex justify-between text-[10px] text-slate-500 tabular-nums"><span>${all.length ? hmWhen(t0) : ''}</span><span>${all.length ? hmWhen(t1) : ''}</span></div>` : ''}
        </div>
      </div>${hmSideHtml(S, st)}</div>
      ${!kbPosCols ? '<div class="mt-2 text-xs text-amber-300">SQL für die Heatmap fehlt noch in Supabase.</div>' : ''}
      ${kbCampEditHtml(h, m)}
      ${LOW.length ? `<div class="mt-4 flex flex-wrap gap-1.5">${LOW.map(([k, i, l]) => `<button type="button" data-hmlow="${k}" aria-pressed="${low === k}" class="seg-btn rounded-xl border border-ink-700 bg-ink-950/60 px-3.5 py-2 text-sm font-semibold">${i} <span>${l}</span></button>`).join('')}</div>
      ${low ? `<div class="mt-2">${low === 'camp' ? hmCampHtml(st, h, S) : low === 'flags' ? hmUnfold(hmFlagsHtml(st, h, S)) : low === 'cmp' ? hmUnfold(hmCompare(h, S)) || '<div class="text-xs text-slate-500 p-2">Keine Kämpfe im Filter.</div>' : `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3">${hmListHtml(S, st)}</div>`}</div>` : ''}` : ''}
      </section>`;
  }
  var hmPageS = null;
  // ---------- My KvK / Watch (Zuschauer) ----------
  var hmWInfo = {};
  function hmSpect() { const h = kbSt().heat || {}; return h.mode === 'watch' || kbMyIds().size === 0; }
  function hmWInfoCur(h) { const c = h.wkvk; if (!c) return null; const i = hmWInfo[c]; if (!i) hmLoadWInfo(c); return i && !i.loading ? i : null; }
  async function hmLoadWInfo(c) {   // wer ist in diesem KvK (C-Nummer), welche Karte, welcher Start – vom Besitzer der ID gesetzt
    hmWInfo[c] = { loading: true }; const o = { ids: new Set(), map: null, start: null, err: false };
    try { const db = RokAuth?.db?.(); if (!db) throw 0; let q = await db.from('rok_kvk_ids').select('governor_id,map,kvk_start,p7_at,kl_at').eq('kvk', c); if (q.error) q = await db.from('rok_kvk_ids').select('governor_id,map,kvk_start').eq('kvk', c); if (q.error) throw q.error;
      const mc = {}, sc = {}, p7 = {}, kl = {}; (q.data || []).forEach(x => { o.ids.add(String(x.governor_id)); if (x.map) mc[x.map] = (mc[x.map] || 0) + 1; if (x.kvk_start) sc[x.kvk_start] = (sc[x.kvk_start] || 0) + 1; if (x.p7_at) p7[x.p7_at] = (p7[x.p7_at] || 0) + 1; if (x.kl_at) kl[x.kl_at] = (kl[x.kl_at] || 0) + 1; });
      const top = (m) => Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0] || null; o.map = top(mc); o.start = top(sc); o.p7 = top(p7); o.kl = top(kl); } catch { o.err = true; }
    hmWInfo[c] = o; if (R.view === 'battles' && kbSt().page === 'heat') renderKampf();
  }
  function hmWatchSet(h) { if (!h.wkvk) return null; const i = hmWInfoCur(h); return i ? i.ids : new Set(); }
  async function hmSyncKvk(h) {   // deine ID → KvK, Karte, Start für Zuschauer veröffentlichen
    if (hmSpect()) return; const acc = hmAcc(h), a = hmAk(h); if (!acc || !a.kvk) return; const sig = [a.kvk, a.map || h.map, a.start || hmStart(h) || '', a.p7 || '', a.kl || ''].join('|'); if (a.sync === sig) return;
    try { const db = RokAuth?.db?.(), uid = RokAuth?.userId?.(); if (!db || !uid) return;
      const row = { governor_id: acc, kvk: a.kvk, map: a.map || h.map, kvk_start: a.start || hmStart(h) || null, user_id: uid, updated_at: new Date().toISOString(), p7_at: a.p7 ? new Date(a.p7).toISOString() : null, kl_at: a.kl ? new Date(a.kl).toISOString() : null };
      let q = await db.from('rok_kvk_ids').upsert(row); if (q.error && /p7_at|kl_at/i.test(q.error.message || '')) { delete row.p7_at; delete row.kl_at; q = await db.from('rok_kvk_ids').upsert(row); }
      if (!q.error) { a.sync = sig; savePassive(); } } catch {}
  }
  function hmWatchBar(h) {
    const ws = hmWatchSet(h), wi = hmWInfoCur(h), P = new Map();
    (kbRows || []).forEach(r => { if (!r.is_pvp || r.map_role !== 'gsmp') return; const k = String(r.player_id); if (ws && !ws.has(k)) return; const o = P.get(k) || P.set(k, { n: r.self_name, kp: 0 }).get(k); o.kp += hmKP(r); });
    return `<div class="rounded-xl border border-sky-500/40 bg-sky-500/5 p-2.5 mb-3 flex flex-wrap items-center gap-2">
      <span class="text-xs text-sky-200 font-semibold">👁️ Watch</span><span class="text-xs text-slate-400">🏁 KvK</span>
      <input data-hmwkvk value="${esc(h.wkvk || '')}" placeholder="C•••••" maxlength="6" spellcheck="false" class="bg-ink-950 border border-gold-500/50 rounded-xl px-3 py-1 text-sm font-bold tracking-widest text-gold-200 w-28 uppercase focus:outline-none focus:border-gold-400" translate="no">
      ${h.wkvk ? (wi ? (wi.err ? '<span class="text-xs text-amber-300">SQL für rok_kvk_ids fehlt</span>' : `<span class="text-xs text-slate-400">${fmt(ws.size)} <span>Spieler</span></span>`) : '<span class="text-xs text-slate-500">…</span>') : ''}
      <select data-hmwatch class="bg-ink-950 border border-ink-600 rounded-xl px-2.5 py-1 text-xs text-slate-100 focus:outline-none focus:border-gold-400"><option value="">👥 Alle Spieler</option>${[...P.entries()].sort((a, b) => b[1].kp - a[1].kp).map(([k, o]) => `<option value="${esc(k)}" ${h.watch === k ? 'selected' : ''}>${esc(hmPName(k, o.n))} · ${short(o.kp)}</option>`).join('')}</select>
    </div>`;
  }
  function hmCompare(h, S) {   // Vergleich: deine Werte gegen andere Spieler im gleichen Zeitraum
    const [from, to] = hmRange(h, S.fights), ws = hmSpect() ? hmWatchSet(h) : null, P = new Map(), mp = hmMap(h), cz = h.cmpZ || '', zSeen = new Map();
    (kbRows || []).forEach(r => { if (!kbIsPvp(r) || kbIsAoo(r) || r.map_role !== 'gsmp' || !r.battle_start) return; const t = Date.parse(r.battle_start); if (from != null && t < from) return; if (to != null && t > to) return;
      const k = String(r.player_id); if (ws && !ws.has(k)) return;
      let z = -1; if (hmIn(r.pos_x, r.pos_y, r.map_role)) { const [u, v] = hmXY(+r.pos_x, +r.pos_y, h, mp); z = hmZoneAt(u, v, mp, false, Date.parse(r.battle_start)); if (z >= 0) zSeen.set(z, (zSeen.get(z) || 0) + hmKP(r)); }
      if (cz) { if (z < 0) return; const n = mp.zones.n[z] || ''; if (cz.startsWith('z:') ? +cz.slice(2) !== z : hmBaseName(n) !== cz.slice(2)) return; } (P.get(k) || P.set(k, { n: r.self_name, pts: [] }).get(k)).pts.push({ r, t }); });
    const all = [...P.entries()].map(([k, o]) => ({ k, name: hmPName(k, o.n), w: hmSum(o.pts), pts: o.pts })).sort((a, b) => b.w.kp - a.w.kp);
    if (!all.length && !cz) return '';
    const me = hmAcc(h); let ids = (h.cmp || []).filter(k => P.has(k)); if (!ids.length) ids = [...(me && P.has(me) ? [me] : []), ...all.map(x => x.k).filter(k => k !== me)].slice(0, 4);
    const sel = ids.map(k => all.find(x => x.k === k));
    const chips = all.slice(0, 20).map(x => `<button type="button" data-hmcmpp="${esc(x.k)}" aria-pressed="${ids.includes(x.k)}" class="seg-btn rounded-lg px-2 py-1 text-xs font-semibold"><span translate="no">${esc(x.name)}</span> <span class="text-gold-300 tabular-nums">${short(x.w.kp)}</span></button>`).join('');
    const bm = (x) => hmMarches(x.pts, 'pvp')[0]?.[0] || '–';
    const R0 = [['🏆 Kill Points', x => x.w.kp, short, 1], ['🏟️ LK Kills', x => x.w.lk, short, 1], ['🪦 LK Deads', x => x.w.lkD, short, 0], ['💉 LK Heal', x => x.w.lkH, short, 0], ['🎖️ Acclaim', x => x.w.acc, v => v ? short(v) : '–', 1], ['⚖️ Trade', x => x.w.trade === Infinity ? 1e9 : (x.w.trade ?? 0), (v, x) => hmTradeTxt(x.w.trade), 1],
      ['🔁 KP-Trade', x => x.w.kpt === Infinity ? 1e9 : (x.w.kpt ?? 0), (v, x) => hmKptTxt(x.w.kpt), 1], ['🗡️ Gegner-KP', x => x.w.ekp, short, 0], ['🛡️ Rally/Garnison KP-Trade', x => x.w.rkpt === Infinity ? 1e9 : (x.w.rkpt ?? 0), (v, x) => x.w.rn ? hmKptTxt(x.w.rkpt) : '–', 1], ['☠️ Gegner-Verluste', x => x.w.eLoss, short, 1], ['💀 Deads', x => x.w.dead, short, 0], ['🩸 Schwer verw.', x => x.w.sev, short, 0], ['💚 Heilung', x => x.w.heal, short, 1],
      ['⚔️ Kämpfe', x => x.w.n, fmt, 1], ['📈 KP pro Kampf', x => x.w.n ? x.w.kp / x.w.n : 0, short, 1]];
    const body = R0.map(([l, f, fm, good]) => { const vals = sel.map(f), best = good ? Math.max(...vals) : null;
      return `<tr class="border-t border-ink-800/60"><td class="py-1.5 pr-3 text-slate-400 whitespace-nowrap">${l}</td>${sel.map((x, i) => `<td class="py-1.5 px-2 text-right tabular-nums ${good && vals[i] === best && sel.length > 1 && best > 0 ? 'text-emerald-300 font-bold' : 'text-slate-100'}">${fm(vals[i], x)}</td>`).join('')}</tr>`; }).join('')
      + `<tr class="border-t border-ink-800/60"><td class="py-1.5 pr-3 text-slate-400">🥇 <span>Bester Marsch</span></td>${sel.map(x => `<td class="py-1.5 px-2"><div class="flex justify-end items-center gap-1">${String(bm(x)).split(' / ').length > 1 ? `<span class="flex gap-0.5">${hmHeroes(bm(x))}</span>` : ''}<span class="text-[11px] text-slate-300 truncate max-w-[8rem]" translate="no">${esc(bm(x))}</span></div></td>`).join('')}</tr>`;
    return `<details data-hmcmp ${h.cmpOpen !== false ? 'open' : ''} class="mt-3 rounded-xl border border-ink-700 bg-ink-950/60"><summary class="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-slate-200">⚖️ <span>Vergleich</span></summary>
      <div class="px-3 pb-3"><div class="flex flex-wrap items-center gap-2 mb-2"><select data-hmcmpz class="bg-ink-950 border border-gold-500/40 rounded-lg px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-gold-500"><option value="">🗺️ Alles gesamt</option>
        ${[...new Set([...zSeen.keys()].map(z => hmBaseName(mp.zones.n[z])))].sort((a, b) => a.localeCompare(b, 'de', { numeric: true })).map(b => `<option value="b:${esc(b)}" ${cz === 'b:' + b ? 'selected' : ''}>📍 ${esc(b)} (alle)</option>`).join('')}
        ${[...zSeen.keys()].sort((a, b) => hmZName(h, mp, a).localeCompare(hmZName(h, mp, b), 'de', { numeric: true })).map(z => `<option value="z:${z}" ${cz === 'z:' + z ? 'selected' : ''}>· ${esc(hmZName(h, mp, z))}</option>`).join('')}</select></div><div class="flex flex-wrap gap-1 mb-2">${chips}</div><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-xs"><th></th>${sel.map(x => `<th class="px-2 py-1 text-right font-semibold ${x.k === me ? 'text-gold-300' : 'text-slate-200'}" translate="no">${esc(x.name)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div></details>`;
  }
  var hmDM = { ref: null, sig: '' };
  function hmDays(h, S) {   // KvK-Tage (50 Tage ab Start): rot = Kämpfe, blau = Barbaren, beides = diagonal geteilt
    const kv = hmStart(h); if (!kv) return ''; const a = Date.parse(kv + 'T00:00:00Z'), N = 50, today = Math.floor((Date.now() - a) / 864e5), sp = hmSpect(), acc = hmAcc(h), ws = sp ? hmWatchSet(h) : null;
    const mp = hmMap(h), dsig = [kv, acc, sp, h.watch, h.wkvk, h.src === 'fort', mp.k, h.ux, h.uy, hmPT.p7, hmPT.kl, (kbRows || []).length].join('|'), hit = hmDM.ref === kbRows && hmDM.sig === dsig, kp = hit ? hmDM.kp : new Array(N).fill(0), bb = hit ? hmDM.bb : new Array(N).fill(0), zk = hit ? hmDM.zk : {};
    if (!hit) hmDM = { ref: kbRows, sig: dsig, kp, bb, zk };
    if (!hit) (kbRows || []).forEach(r => { const k = String(r.player_id); if (acc ? k !== acc : sp ? ((ws && !ws.has(k)) || (h.watch && k !== h.watch)) : !kbMine(k)) return;
      if (r.map_role !== 'gsmp' || !r.battle_start) return; const i = Math.floor((Date.parse(r.battle_start) - a) / 864e5); if (i < 0 || i >= N) return;
      if (r.is_pvp) { if (kbIsPvp(r) && !kbIsAoo(r)) { kp[i] += hmKP(r); if (hmIn(r.pos_x, r.pos_y, r.map_role)) { const [u, v] = hmXY(+r.pos_x, +r.pos_y, h, mp), z = hmZoneAt(u, v, mp, false, Date.parse(r.battle_start)), n = z >= 0 ? hmBaseName(mp.zones.n[z]) : ''; if (n) (zk[i] = zk[i] || {})[n] = (zk[i][n] || 0) + hmKP(r); } } }
      else if (!sp && (h.src === 'fort' ? kbCatOf(r.npc_btype, r.group_size) === 'kahar' : kbCatOf(r.npc_btype, r.group_size) === 'barb')) bb[i]++; });
    const mk = Math.max(1, ...kp), mb = Math.max(1, ...bb), pvpM = h.src === 'pvp', dm = pvpM ? 'fight' : 'all', mode = h.src === 'all' ? 'both' : pvpM ? 'r' : 'b';
    const btn = (i) => { const onlyRed = mode === 'r', onlyBlue = mode === 'b'; const d = new Date(a + i * 864e5), k = d.toISOString().slice(0, 10), on = !h.fight && h.t === 'day' && h.day === k, fut = i > today;
      const ar = !onlyBlue && kp[i] ? (.35 + .6 * Math.sqrt(kp[i] / mk)).toFixed(2) : 0, ab = !onlyRed && bb[i] ? (.35 + .6 * Math.sqrt(bb[i] / mb)).toFixed(2) : 0, bl = h.src === 'fort' ? '147,51,234' : '37,99,235';
      const bg = ar && ab ? `background:linear-gradient(135deg,rgba(220,38,38,${ar}) 0 50%,rgba(${bl},${ab}) 50% 100%)` : ar ? `background:rgba(220,38,38,${ar})` : ab ? `background:rgba(${bl},${ab})` : '';
      return `<button type="button" data-hmday="${k}" ${fut ? 'disabled' : ''} title="${d.toLocaleDateString('de-DE')}${kp[i] ? ' · 🏆 ' + short(kp[i]) : ''}${bb[i] && !onlyRed ? (h.src === 'fort' ? ' · 👹 ' : ' · 🪓 ') + bb[i] : ''}" style="${bg}" class="min-w-[1.75rem] rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums border ${fut ? 'opacity-30 border-ink-800 text-slate-500' : on ? 'border-gold-400 text-white ring-1 ring-gold-400' : 'border-ink-700 text-slate-100 hover:border-gold-500/60'}">${i + 1}</button>`; };
    let rowHtml;
    if (dm === 'fight') {   // nur Kampftage, gruppiert nach Schlacht: „Zone 4 · 7 8 9“, „Kingsland · 20“
      const nm = {}; (S.fights || []).forEach(f => { const i = Math.floor((f.a - a) / 864e5); if (i < 0 || i >= N) return; const n = h.fn[f.id] || f.base || f.auto; (nm[i] = nm[i] || {})[n] = (nm[i][n] || 0) + f.kp; });
      const G = []; for (let i = 0; i < N; i++) { if (!kp[i]) continue; const top = (o) => o ? Object.entries(o).sort((x, y) => y[1] - x[1])[0]?.[0] : null, n = top(nm[i]) || top(zk[i]) || 'Kampf', last = G[G.length - 1]; if (last && last.n === n) last.d.push(i); else G.push({ n, d: [i] }); }
      rowHtml = G.length ? G.map(g => `<span class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/5 pl-2 pr-1 py-0.5"><button type="button" data-hmdgrp="${esc(g.n)}" title="Alle Kämpfe in ${esc(g.n)} über das ganze KvK" class="text-[11px] font-semibold mr-0.5 rounded px-1 ${h.t === 'kvk' && !h.fight && h.zb === g.n ? 'bg-gold-500/25 text-gold-100 ring-1 ring-gold-400' : 'text-red-200 hover:bg-red-500/20 hover:text-white'}" translate="no">${esc(g.n)}</button>${g.d.map(i => btn(i)).join('')}</span>`).join('') : '<span class="text-[11px] text-slate-500">Noch keine Kampftage</span>';
    } else { const out = []; for (let i = 0; i < N; i++) out.push(btn(i)); rowHtml = out.join(''); }
    return `<div class="flex flex-wrap items-center gap-1 mb-2"><span class="text-[11px] text-slate-500 mr-1">KvK-Tag:</span>${rowHtml}</div>`;
  }
  // ---------- Zeichnen ----------
  var hmHeatC = { sig: '', c: null };
  function hmHeat(S) {
    if (hmLast && hmLast.S === S && hmLast.heat) return hmLast.heat;
    const { h, dotsM } = S, mine = dotsM.filter(p => p.mine && (h.src !== 'all' || p.k === 'pvp')), N = 300, grid = new Float32Array(N * N), nPil = mine.reduce((a, p) => a + (p.pil ? 1 : 0), 0), gridP = nPil ? new Float32Array(N * N) : null;
    const hsig = [h.src, h.rad, nPil, mine.length, mine[0]?.t, mine[mine.length - 1]?.t, mine.reduce((a, p) => a + p.u + p.v, 0).toFixed(4)].join('|'); if (hmHeatC.sig === hsig) return hmHeatC.c;
    mine.forEach(p => { const gx = Math.floor(p.u * N), gy = Math.floor(p.v * N); if (gx >= 0 && gy >= 0 && gx < N && gy < N) (p.pil ? gridP : grid)[gy * N + gx] += h.src === 'pvp' ? Math.max(1, (p.kp ?? hmKP(p.r)) / 1e4) : 1; });
    const sig = h.rad * 1.2, Rr = Math.ceil(sig * 3), ker = []; for (let i = -Rr; i <= Rr; i++) ker.push(Math.exp(-(i * i) / (2 * sig * sig)));
    const blur = (g) => { const tmp = new Float32Array(N * N), o = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0; for (let k = -Rr; k <= Rr; k++) { const xx = x + k; if (xx >= 0 && xx < N) a += g[y * N + xx] * ker[k + Rr]; } tmp[y * N + x] = a; }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0; for (let k = -Rr; k <= Rr; k++) { const yy = y + k; if (yy >= 0 && yy < N) a += tmp[yy * N + x] * ker[k + Rr]; } o[y * N + x] = a; } return o; };
    const out = blur(grid), outP = gridP ? blur(gridP) : null; let max = 0; for (let i = 0; i < N * N; i++) { const v = out[i] + (outP ? outP[i] : 0); if (v > max) max = v; }
    if (!max) { hmHeatC = { sig: hsig, c: null }; return null; }
    const pal = h.src === 'barb' ? [[0, [147, 197, 253]], [.5, [59, 130, 246]], [1, [30, 64, 175]]] : h.src === 'fort' ? [[0, [233, 213, 255]], [.5, [168, 85, 247]], [1, [107, 33, 168]]] : nPil ? [[0, [251, 146, 60]], [.35, [249, 115, 22]], [.7, [239, 68, 68]], [1, [185, 28, 28]]] : [[0, [253, 224, 71]], [.35, [251, 146, 60]], [.7, [239, 68, 68]], [1, [185, 28, 28]]], palP = [[0, [254, 240, 138]], [.5, [250, 204, 21]], [1, [202, 138, 4]]];
    const img = new ImageData(N, N), pick = (P, t) => { let j = 1; while (j < P.length - 1 && t > P[j][0]) j++; const [a0, c0] = P[j - 1], [a1, c1] = P[j], f = Math.min(1, Math.max(0, (t - a0) / (a1 - a0))); return [0, 1, 2].map(k => c0[k] + (c1[k] - c0[k]) * f); };
    for (let i = 0; i < N * N; i++) { const vp = outP ? outP[i] : 0, v = out[i] + vp, t = Math.pow(v / max, .45); if (t < .05) continue; const q = v ? vp / v : 0, c = q <= 0 ? pick(pal, t) : q >= 1 ? pick(palP, t) : pick(pal, t).map((x, k) => x + (pick(palP, t)[k] - x) * q);
      img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = Math.min(215, t * 260); }
    const off = document.createElement('canvas'); off.width = off.height = N; off.getContext('2d').putImageData(img, 0, 0); hmHeatC = { sig: hsig, c: off }; return off;
  }
  function hmMask(h, m) { if (h.iso == null) return null; const key = m.k + ':' + h.iso; if (hmMaskC && hmMaskC.key === key) return hmMaskC.c;
    const d = m.zones, c = document.createElement('canvas'); c.width = c.height = d.w; const g = c.getContext('2d'), im = g.createImageData(d.w, d.w);
    for (let i = 0; i < d.w * d.w; i++) if (d.d.charCodeAt(i) - 97 !== h.iso) { im.data[i * 4] = 7; im.data[i * 4 + 1] = 9; im.data[i * 4 + 2] = 15; im.data[i * 4 + 3] = 242; }
    g.putImageData(im, 0, 0); hmMaskC = { key, c }; return c; }
  // Punkte + Städte: scharf, in Bildschirm-Auflösung (nicht mitvergrößert)
  var hmTpPts = [];
  const HM_PIL = '#facc15';   // 🕹️ Pilot-Kämpfe gelb
  function hmPaintDots(ctx, W, S, map) {   // map(u, v) → [x, y] in Pixeln
    const { h, m, dotsM: dots } = S, B = S.B || S, col = HM_SRC.find(x => x[0] === h.src)[2], dpr = W / 1000 * 1.6;
    if (h.cpath) {   // Stadt-Weg: jede neue Stadt-Position (Teleport) als Station
      const pts = [], own = B._cp || (B._cp = (S.allA || S.all || []).filter(p => p.mine && p.r.city_x != null && hmIn(p.r.city_x, p.r.city_y, p.r.map_role)).sort((a, b) => a.t - b.t));
      const tpMin = (+h.tpMin || 10) * 6, hid = new Set(h.tpHide || []);   // TP erst ab x Feldern · von Hand ausgeblendete Stationen
      own.forEach(p => { const l = pts[pts.length - 1], k = Math.round(+p.r.city_x / 6) + ':' + Math.round(+p.r.city_y / 6); if (hid.has(k)) return; if (!l || Math.hypot(+p.r.city_x - l.x, +p.r.city_y - l.y) > tpMin) pts.push({ x: +p.r.city_x, y: +p.r.city_y, t: p.t, k }); });
      hmTpPts = pts.map(q => { const [u, v] = hmXY(q.x, q.y, h, m); return { ...q, u, v }; });
      if (pts.length > 1) { ctx.save(); if (h.tpLines !== false) { ctx.setLineDash([6 * dpr, 4 * dpr]); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = 'rgba(52,211,153,.85)'; ctx.beginPath();
        pts.forEach((q, i) => { const [u, v] = hmXY(q.x, q.y, h, m), [x, y] = map(u, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]); }
        ctx.font = `bold ${Math.round(9 * dpr)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        pts.forEach((q, i) => { const [u, v] = hmXY(q.x, q.y, h, m), [x, y] = map(u, v); ctx.beginPath(); ctx.arc(x, y, 7 * dpr, 0, 7); ctx.fillStyle = '#064e3b'; ctx.fill(); ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = '#34d399'; ctx.stroke(); ctx.fillStyle = '#d1fae5'; ctx.fillText(String(i + 1), x, y + .5); });
        ctx.restore(); }
    }
    const dot = (c, color, r) => { if (!c) return; const [u, v] = hmXY(+c.city_x, +c.city_y, h, m), [x, y] = map(u, v); ctx.beginPath(); ctx.arc(x, y, (r + 5) * dpr, 0, 7); ctx.fillStyle = color + '44'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r * dpr, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#052e16'; ctx.stroke(); };
    if (h.flags && kbFlags.ev) { const FM = hmFlagModel(h), t = S.cur ?? Math.min(Date.now(), S.t1 || Date.now());   // 🚩 eigene Flaggen + Gebiet, zerstörte als ✕
      ctx.save(); FM.activeAt(t).forEach(o => { const d = FM.half(o), [u1, v1] = hmXY(o.x - d, o.y + d, h, m), [u2, v2] = hmXY(o.x + d, o.y - d, h, m), [x1, y1] = map(u1, v1), [x2, y2] = map(u2, v2);
          ctx.fillStyle = 'rgba(59,130,246,.22)'; ctx.fillRect(x1, y1, x2 - x1, y2 - y1); ctx.strokeStyle = 'rgba(147,197,253,.9)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
          const [u, v] = hmXY(o.x, o.y, h, m), [x, y] = map(u, v); ctx.fillStyle = o.bt === 'fort' ? '#1d4ed8' : '#3b82f6'; ctx.fillRect(x - 4 * dpr, y - 4 * dpr, 8 * dpr, 8 * dpr); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x - 4 * dpr, y - 4 * dpr, 8 * dpr, 8 * dpr); });
        FM.L.filter(o => o.end === 'lost' && o.b <= t && o.b >= (S.t0 || 0)).forEach(o => { const [u, v] = hmXY(o.x, o.y, h, m), [x, y] = map(u, v), q = 4 * dpr; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke(); });
      ctx.restore(); }
    if (h.gflags !== false) {   // 🚩 Garnisonen: blau = deine (Flagge/Pass verteidigt), rot = gegnerische, die du angegriffen hast
      let F = B._gf; if (!F) { F = B._gf = new Map(); (S.allA || S.all || []).forEach(p => { if (!p.mine) return; const r = p.r, sg = /"ct":(5|7)[,}]/.exec(r.self_gear || ''), eg = /"ct":(5|7)[,}]/.exec(r.enemy_gear || ''); if (!sg && !eg) return;
        const k = Math.round(p.u * 400) + ',' + Math.round(p.v * 400) + (sg ? 'b' : 'r'); const o = F.get(k); if (o) o.n++; else F.set(k, { u: p.u, v: p.v, own: !!sg, pass: (sg || eg)[1] === '5', n: 1 }); }); }   // einmal pro Datenstand berechnen, nicht bei jedem Zoom/Pan
      ctx.save(); F.forEach(f => { const [x, y] = map(f.u, f.v), sz = (f.pass ? 8 : 6.5) * dpr, c = f.own ? '#3b82f6' : '#ef4444';
        ctx.strokeStyle = '#0b0f17'; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - sz * 1.9); ctx.stroke(); ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1.2 * dpr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - sz * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - sz * 1.9); ctx.lineTo(x + sz * 1.4, y - sz * 1.45); ctx.lineTo(x, y - sz); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 1 * dpr; ctx.strokeStyle = '#0b0f17'; ctx.stroke(); }); ctx.restore(); }
    if (h.src === 'barb' || h.src === 'fort') { dot(hmCity(), '#22c55e', 6); if (h.fr && hmMates) hmMates.forEach((f, i) => dot(hmCity(f.gid), HM_COL[i % HM_COL.length], 4.5)); }
    (S.live || []).forEach(({ p }) => { if (p.r.city_x != null && hmIn(p.r.city_x, p.r.city_y, p.r.map_role)) dot(p.r, p.mine ? '#22c55e' : HM_COL[p.fi % HM_COL.length], p.mine ? 6 : 4.5); });   // Stadt zuerst zeichnen – Kämpfe direkt an der Stadt liegen darüber und bleiben sichtbar
    const MX = [], mix = !!S.PC?.pil && h.pil !== 'off', selZ = h.pop, seen = new Set(), G = new Map(), kc = {};   // schnell: Punkte am selben Pixel nur einmal, gleiche Farbe in einem Rutsch zeichnen
    const clu = h.src !== 'rally' && dots.length > 1500, fr0 = S.cur != null ? S.cur - 5 * 6e4 : Infinity;   // viele Punkte → nahe Kämpfe zu einem Punkt bündeln (Größe = Anzahl)
    const put = (x, y, r, fill, fresh) => { const gk = fill + '|' + (fresh ? 1 : 0) + '|' + r.toFixed(1); let g = G.get(gk); if (!g) G.set(gk, g = { fill, fresh, path: new Path2D() }); g.path.moveTo(x + r, y); g.path.arc(x, y, r, 0, 7); };
    const fillOf = (p) => selZ != null && p.k === 'pvp' && p.z !== selZ ? '#f97316' : p.pil ? HM_PIL : p.mine ? (kc[p.k] = kc[p.k] || HM_SRC.find(x => x[0] === p.k)?.[2] || col) : HM_COL[p.fi % HM_COL.length];   // Zone ausgewählt → andere Kampfpunkte orange
    if (clu) {   // das Raster hängt an der Karte (nicht am Bildschirm): beim Verschieben ändert sich nichts, gerechnet wird nur beim Zoomen
      const sc = map(1, 0)[0] - map(0, 0)[0], cu = (dots.length > 6000 ? 9 : 6) * dpr / sc, ck = Math.round(sc) + '|' + selZ; let C = B._clu; if (!C || C.k !== ck || C.d !== dots) {
        const M = new Map(); for (const p of dots) { if (p.t > fr0) break; const oth = selZ != null && p.k === 'pvp' && p.z !== selZ, q = (Math.floor(p.u / cu) * 20011 + Math.floor(p.v / cu)) * 64 + (oth ? 1 : 0) + (p.mine ? 0 : 2 + 2 * (p.fi % 30)), c = M.get(q); if (c) { c.n++; c.u += p.u; c.v += p.v; if (p.pil) c.np++; } else M.set(q, { n: 1, np: p.pil ? 1 : 0, u: p.u, v: p.v, p }); }
        C = B._clu = { k: ck, d: dots, L: [...M.values()].map(c => ({ u: c.u / c.n, v: c.v / c.n, r: Math.min(10, (c.p.mine ? 3 : 2.6) + Math.sqrt(c.n - 1) * .55), q: c.np / c.n, f: fillOf(c.np ? { ...c.p, pil: false } : c.p) })) }; }
      for (const c of C.L) { const [x, y] = map(c.u, c.v); if (x < -20 || y < -20 || x > W + 20 || y > W + 20) continue; if (c.q) MX.push({ x, y, r: c.r * dpr, q: c.q, base: c.f }); else if (mix) MX.push({ x, y, r: c.r * dpr, q: 0, base: c.f }); else put(x, y, c.r * dpr, c.f, false); }
    }
    if (h.src === 'rally') { ctx.font = `${Math.round(13 * dpr)}px system-ui,"Segoe UI Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; }
    for (let i = dots.length - 1; i >= 0; i--) { const p = dots[i], fresh = p.t > fr0; if (clu && !fresh) break; const [x, y] = map(p.u, p.v); if (x < -10 || y < -10 || x > W + 10 || y > W + 10) continue;
      if (h.src === 'rally') { ctx.fillText(p.city ? '🏯' : p.joined ? '🛡️' : '🚩', x, y); continue; }   // Rally/Garnison als Symbol
      const fill = fillOf(p); if (!fresh) { const key = Math.round(x * 2) + ',' + Math.round(y * 2) + fill; if (seen.has(key)) continue; seen.add(key); }
      if (mix && !fresh && p.mine) MX.push({ x, y, r: 3.2 * dpr, q: p.pil ? 1 : 0, base: fill }); else put(x, y, (p.mine ? 3.2 : 2.8) * dpr, fill, fresh); }
    // 🕹️ selbst und Pilot am selben Fleck: ein Punkt, rot und gelb geteilt nach Anzahl – so verdeckt keiner den anderen
    MX.forEach(({ x, y, r, q, base }) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = q >= 1 ? HM_PIL : base; ctx.fill(); if (q > 0 && q < 1) { const a = Math.min(.8, Math.max(.2, q)) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); ctx.fillStyle = HM_PIL; ctx.fill(); } ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = dpr; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.stroke(); });
    [...G.values()].sort((a, b) => a.fresh - b.fresh).forEach(g => { ctx.fillStyle = g.fill; ctx.fill(g.path); ctx.lineWidth = (g.fresh ? 2 : 1) * dpr; ctx.strokeStyle = g.fresh ? '#fde047' : 'rgba(0,0,0,.7)'; ctx.stroke(g.path); });
  }
  var hmAvR = 0;
  function hmClampView(W) { hmView.s = Math.min(hmView.cap || 10, Math.max(1, hmView.s)); const max = W * (hmView.s - 1); hmView.x = Math.min(0, Math.max(-max, hmView.x)); hmView.y = Math.min(0, Math.max(-max, hmView.y)); }
  function hmApplyView() { const box = $('hmBox'); if (!box) return; hmClampView(box.clientWidth); if (!hmAvR) hmAvR = requestAnimationFrame(() => { hmAvR = 0; hmApplyView0(); }); }   // Maus und Touch feuern viel öfter als der Bildschirm zeigt → nur einmal pro Bild malen
  function hmApplyView0() {
    const st = $('hmStage'), box = $('hmBox'); if (!st || !box) return; const W = box.clientWidth; if (!W) return; hmClampView(W);
    const E = [...document.querySelectorAll('#hmMarks [data-hmmark]')]; E.forEach(e => { if (!e._w) { e._w = e.offsetWidth; e._h = e.offsetHeight; } });   // Größen einmal messen, danach nur noch verschieben
    st.style.transform = `translate(${hmView.x}px,${hmView.y}px) scale(${hmView.s})`;
    if (hmView.s * W * (window.devicePixelRatio || 1) > 2300) { const im = st.querySelector('img[data-full]'), s = im?.getAttribute('src') || ''; if (im && /map_.*\.webp$/.test(s) && !im.dataset.big) { im.dataset.big = 1; const n = new Image(); n.onload = () => { if (im.isConnected && im.getAttribute('src') === s) im.src = im.dataset.full; }; n.src = im.dataset.full; } }   // stark hineingezoomt → scharfes Original nachladen
    const map = (u, v) => [hmView.x + u * W * hmView.s, hmView.y + v * W * hmView.s];
    document.querySelectorAll('#hmMarks [data-hmcity]').forEach(e => { const [x, y] = map(+e.dataset.u, +e.dataset.v); e.style.transform = `translate(${x}px,${y}px)`; });
    const hC = hmLast?.S ? hmCutSet(hmLast.S.h, hmLast.S.m) : null;
    E.forEach(e => { const [x, y] = map(+e.dataset.u, +e.dataset.v); if (x < 0 || y < 0 || x > W || y > W || (hC && !hC.has(+e.dataset.hmzone))) { e.style.visibility = 'hidden'; return; } e.style.visibility = '';
      const w = e._w, hh = e._h, left = x + 14 + w > W - (W > 560 ? 52 : 4) && x - 14 - w >= 0, L = left ? x - 14 - w : Math.max(4, Math.min(W - w - 4, x + 14)), T = Math.max(4, Math.min(W - hh - 4, y - hh / 2)), ar = e.firstElementChild;   // Karte bleibt immer im Bild
      e.style.transform = `translate(${L.toFixed(1)}px,${T.toFixed(1)}px)`; if (ar) { ar.style.top = Math.max(4, Math.min(hh - 12, y - T - 4)) + 'px'; ar.style.left = left ? (w - 2) + 'px' : '-6px'; } });
    const dc = $('hmDots'); if (dc && hmLast?.S) { const dpr = window.devicePixelRatio || 1, px = Math.round(W * dpr); if (dc.width !== px) { dc.width = dc.height = px; }
      const ctx = dc.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W); try { hmPaintDots(ctx, W, hmLast.S, map); } catch (e) { console.error(e); const b = $('hmBox'); if (b && !b.querySelector('#hmErr')) { const x = document.createElement('div'); x.id = 'hmErr'; x.className = 'absolute bottom-2 left-2 z-50 max-w-[90%] rounded-lg bg-red-900/90 border border-red-400 px-2 py-1 text-[11px] text-red-100'; x.textContent = '⚠️ Punkte: ' + (e?.message || e); b.appendChild(x); } } }
  }
  function hmZoomTo(u0, v0, u1, v1) { const box = $('hmBox'); if (!box) return; const W = box.clientWidth, span = Math.max(.04, u1 - u0, v1 - v0) * 1.3;
    hmView.s = Math.min(10, Math.max(1, 1 / span)); hmView.x = -((u0 + u1) / 2 * hmView.s - .5) * W; hmView.y = -((v0 + v1) / 2 * hmView.s - .5) * W; hmApplyView(); }
  function hmZoneBox(m, z) { const d = m.zones, W = d.w; let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
    for (let i = 0; i < d.d.length; i++) if (d.d.charCodeAt(i) - 97 === z) { const x = (i % W) / W, y = Math.floor(i / W) / W; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1 / W); y1 = Math.max(y1, y + 1 / W); }
    return [x0, y0, x1, y1]; }
  // ================= Karten-Designs (wie im KvK-Rechner) + Ausschnitt (nur eine Zone / Zonengruppe) =================
  // Hintergrund wird aus dem Zonen-Raster gemalt (glatte Ränder) – optional mit dem echten Kartenfoto darunter
  var HM_STYLES = [
    { k: 'orig', n: 'Original', photo: 1 },
    { k: 'battle', n: 'Schlachtfeld', photo: .9, pf: 'saturate(1.2) contrast(1.1) brightness(.8)', fa: .38, pal: ['#7a2a18', '#7a5a22', '#1d4f6b', '#4a2f6b'], acc: '#f5c542', kl: '#f5c542', line: '#d9b45a', lw: 2.2, glow: '#000', txt: '#fde68a', ts: '#120e0a', vig: ['#000', .55], grain: .08, font: 'Inter,system-ui,sans-serif', frame: 'linear-gradient(135deg,#7a5508,#e0a91b 30%,#7a5508 55%,#e0a91b 80%,#7a5508)' },
    { k: 'parchment', n: 'Pergament', base: '#eadcbc', photo: .35, pf: 'grayscale(1) contrast(1.3)', pm: 'multiply', fa: .22, pal: ['#c98a6a', '#b9a36a', '#7fa3b0', '#a08ab0'], acc: '#8a5a1a', kl: '#b7830f', line: '#5a4630', lw: 1.6, dash: [6, 3, 1, 3], txt: '#3b2b18', ts: '#f1e2c0', vig: ['#3b2410', .45], grain: .12, font: 'Cinzel,Georgia,serif', frame: 'linear-gradient(135deg,#4a3218,#7a5a32 35%,#4a3218 60%,#7a5a32)' },
    { k: 'night', n: 'Nacht', base: '#0a0e17', photo: .45, pf: 'grayscale(1) brightness(.55) contrast(1.2)', pm: 'screen', fa: .5, pal: ['#2a1a2e', '#1e2433', '#10263a', '#1d1a38'], acc: '#f5c542', kl: '#f5c542', line: '#f5c542', lw: 1.4, la: .55, glow: '#f5c542', txt: '#fde68a', ts: '#07090f', font: 'Inter,system-ui,sans-serif', frame: '#212b40' },
    { k: 'flat', n: 'Flach', base: '#f8fafc', fa: 1, pal: ['#fecaca', '#fde68a', '#bae6fd', '#ddd6fe'], acc: '#0f172a', kl: '#0f172a', line: '#ffffff', lw: 3, txt: '#0f172a', ts: '#ffffff', font: 'Inter,system-ui,sans-serif', frame: '#cbd5e1' },
    { k: 'holo', n: 'Hologramm', base: '#061018', photo: .5, pf: 'grayscale(1) brightness(.6) contrast(1.4)', pm: 'screen', fa: .35, pal: ['#06303d', '#073a45', '#062a3a', '#0a2a40'], acc: '#a3e635', kl: '#22d3ee', line: '#22d3ee', lw: 1.3, glow: '#22d3ee', grid: ['#22d3ee', .14, 24], txt: '#a5f3fc', ts: '#061018', font: 'ui-monospace,Menlo,Consolas,monospace', frame: '#0e3340' },
    { k: 'frost', n: 'Frost', base: '#dde9f1', photo: .5, pf: 'grayscale(1) brightness(1.25) contrast(1.1)', pm: 'multiply', fa: .3, pal: ['#e8b7a8', '#cfd8e8', '#9cc9e3', '#c7bde6'], acc: '#d97706', kl: '#7fb3d5', line: '#ffffff', lw: 2.2, glow: '#7fb3d5', txt: '#1e3a5f', ts: '#ffffff', vig: ['#5b7d99', .25], grain: .06, font: 'Inter,system-ui,sans-serif', frame: 'linear-gradient(135deg,#9fc3dc,#e8f4fb 40%,#9fc3dc)' },
    { k: 'lava', n: 'Lava', base: '#120605', photo: .6, pf: 'grayscale(1) brightness(.5) contrast(1.4)', pm: 'screen', fa: .42, pal: ['#5a140a', '#3c240e', '#2a1418', '#3a1628'], acc: '#ffd166', kl: '#ff6a00', line: '#ff6a00', lw: 2, glow: '#ff6a00', txt: '#ffb27a', ts: '#120605', vig: ['#000', .6], grain: .1, font: 'Inter,system-ui,sans-serif', frame: 'linear-gradient(135deg,#3a0e08,#ff6a00 35%,#3a0e08 60%,#ff6a00)' },
    { k: 'royal', n: 'Königlich', base: '#0b0b0f', photo: .4, pf: 'grayscale(1) brightness(.6)', pm: 'screen', fa: .45, pal: ['#2a1420', '#2a2412', '#121c2a', '#20142a'], acc: '#fde68a', kl: '#d4af37', line: '#d4af37', lw: 1.6, glow: '#d4af37', txt: '#f5deb0', ts: '#0b0b0f', font: 'Cinzel,Georgia,serif', frame: 'linear-gradient(135deg,#1a1206,#d4af37 30%,#1a1206 55%,#d4af37 80%,#1a1206)' },
    { k: 'pixel', n: 'Pixel', base: '#333333', fa: 1, pal: ['#c0392b', '#a0703c', '#2e86de', '#8e44ad'], acc: '#ffe600', kl: '#ffe600', line: '#111111', lw: 4, px: 1, txt: '#ffffff', ts: '#111111', font: 'ui-monospace,Menlo,Consolas,monospace', frame: 'repeating-linear-gradient(45deg,#111 0 6px,#3a3a3a 6px 12px)' },
    { k: 'sand', n: 'Wüste', base: '#dcbf86', photo: .4, pf: 'grayscale(1) contrast(1.2)', pm: 'multiply', fa: .3, pal: ['#c9774a', '#c9a46a', '#7fa8b8', '#a88a9a'], acc: '#b45309', kl: '#b45309', line: '#6b4a1e', lw: 1.8, txt: '#3b2a12', ts: '#f1e2c0', vig: ['#5a3a12', .35], grain: .12, font: 'Inter,system-ui,sans-serif', frame: 'linear-gradient(135deg,#6b4a1e,#c9a46a 40%,#6b4a1e)' },
    { k: 'ingame', n: 'Wie im Spiel', base: '#6a9f3a', photo: .45, pf: 'grayscale(1) contrast(1.2)', pm: 'multiply', fa: .5, pal: ['#d9412b', '#d9952a', '#1fa6a0', '#6b4fb3'], acc: '#fde68a', kl: '#fde68a', line: '#eef7d2', lw: 2.4, glow: '#1e3d10', txt: '#eef7d2', ts: '#1e3d10', vig: ['#1e3d10', .35], grain: .06, font: 'Inter,system-ui,sans-serif', frame: 'linear-gradient(135deg,#3d6b2a,#8fc24d 40%,#3d6b2a)' },
    { k: 'blueprint', n: 'Bauplan', base: '#1e3a8a', photo: .25, pf: 'grayscale(1) invert(1) brightness(1.2)', pm: 'screen', fa: .15, pal: ['#2548a8', '#2a4fb0', '#2244a0', '#2a4aa8'], acc: '#fde68a', kl: '#fde68a', line: '#dbeafe', lw: 1.3, dash: [7, 4], grid: ['#dbeafe', .18, 30], txt: '#eff6ff', ts: '#1e3a8a', font: 'ui-monospace,Menlo,Consolas,monospace', frame: '#172554' },
    { k: 'marble', n: 'Marmor', base: '#e7e2d8', photo: .3, pf: 'grayscale(1) contrast(1.1) brightness(1.1)', pm: 'multiply', fa: .25, pal: ['#d8b4a8', '#d9d2c3', '#b8c8d2', '#cbbfd6'], acc: '#b8860b', kl: '#b8860b', line: '#b8860b', lw: 1.8, txt: '#3b2b18', ts: '#f6f1e6', vig: ['#6b5a3a', .3], grain: .05, font: 'Cinzel,Georgia,serif', frame: 'linear-gradient(135deg,#8a6a1e,#e8d9a0 40%,#8a6a1e)' },
    { k: 'jungle', n: 'Dschungel', base: '#1f4d2b', photo: .75, pf: 'saturate(1.3) hue-rotate(-12deg) brightness(.8)', fa: .32, pal: ['#4a5a1a', '#2f6b3a', '#1f5a4a', '#3a4a2a'], acc: '#f5c542', kl: '#f5c542', line: '#9ad28a', lw: 2, glow: '#000', txt: '#fde68a', ts: '#102a16', vig: ['#000', .5], grain: .1, font: 'Inter,system-ui,sans-serif', frame: 'linear-gradient(135deg,#1f4d2b,#6fbf5a 40%,#1f4d2b)' }
  ];
  var hmStyleC = new Map(), hmStyleR = new Map(), hmPhotoC = new Map(), hmLblC = new Map();
  function hmStyleOf(h) { return HM_STYLES.find(s => s.k === h.style) || HM_STYLES[0]; }
  function hmMix(a, b, t) { const p = (x) => { x = parseInt(x.slice(1), 16); return [(x >> 16) & 255, (x >> 8) & 255, x & 255]; }, A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  // Art jeder Zone: z4 außen / z5 Mitte / z6 innen, alt, p7, kl + Viertel (0 NW, 1 NO, 2 SW, 3 SO)
  function hmZKind(m, i) { const n = m.zones.n[i] || '', c = (m.zones.c || [])[i] || [.5, .5], q = (c[0] >= .5 ? 1 : 0) + (c[1] >= .5 ? 2 : 0);
    if (/^Altar/.test(n)) return { k: 'alt', q }; if (/^Pass/.test(n)) return { k: 'p7', q }; if (/^Kingsland/.test(n)) return { k: 'kl', q };
    const m4 = /^Zone ([456])\b/.exec(n); if (m4) return { k: 'z' + m4[1], q };
    const d = Math.hypot(c[0] - .5, c[1] - .5); return { k: d > .36 ? 'z4' : d > .2 ? 'z5' : 'z6', q }; }
  function hmGrpOf(m, i) { const n = m.zones.n[i] || ''; return /^Altar/.test(n) ? 'Altar' : /^Pass 7/.test(n) ? 'Pass 7' : /^Kingsland/.test(n) ? 'Kingsland' : (/^Zone ([456])\b/.exec(n) || [])[0] || ''; }
  function hmCutGroups(m) { const g = new Map(); m.zones.n.forEach((n, i) => { const k = hmGrpOf(m, i); if (k) g.set(k, [...(g.get(k) || []), i]); }); return [...g].filter(([, v]) => v.length > 1).sort((a, b) => a[0].localeCompare(b[0], 'de', { numeric: true })); }
  function hmCutSet(h, m) { const c = String(h.cut || ''); if (!c) return null; if (c.startsWith('z:')) { const i = +c.slice(2); return i >= 0 && i < m.zones.n.length ? new Set([i]) : null; }
    if (c.startsWith('g:')) { const g = c.slice(2), L = m.zones.n.map((_, i) => i).filter(i => hmGrpOf(m, i) === g); return L.length ? new Set(L) : null; } return null; }
  function hmRawZ(m, u, v) { const z = m.zones, x = Math.floor(u * z.w), y = Math.floor(v * z.w); if (x < 0 || y < 0 || x >= z.w || y >= z.w) return -1; return z.d.charCodeAt(y * z.w + x) - 97; }
  function hmInCut(p, m, cs) { return cs.has(hmRawZ(m, p.u, p.v)) || (cs.has(p.z) && /^Altar/.test(m.zones.n[p.z] || '')); }   // Altar: auch die Kämpfe direkt davor
  function hmCutName(h, m) { const c = String(h.cut || ''); return c.startsWith('g:') ? (c.slice(2) === 'Altar' ? 'Alle Altäre' : 'Alle ' + c.slice(2)) : c.startsWith('z:') ? m.zones.n[+c.slice(2)] || '' : ''; }
  // Zonen-Raster glatt hochrechnen (gewichtete Nachbarn → glatte Ränder statt Treppen)
  function hmLabels(m, S, bx) { bx = bx || [0, 0, 1, 1]; const key = m.k + ':' + S + ':' + bx.join(','); if (hmLblC.has(key)) return hmLblC.get(key);
    const z = m.zones, W = z.w, N = z.n.length, L = new Uint8Array(S * S), acc = new Float32Array(N), bw = bx[2] - bx[0];
    for (let y = 0; y < S; y++) { const fy = (bx[1] + (y + .5) / S * bw) * W - .5, y0 = Math.floor(fy);
      for (let x = 0; x < S; x++) { const fx = (bx[0] + (x + .5) / S * bw) * W - .5, x0 = Math.floor(fx); acc.fill(0); let best = 0, bv = -1;
        for (let dy = -1; dy <= 2; dy++) { const yy = Math.min(W - 1, Math.max(0, y0 + dy)), wy = fy - (y0 + dy);
          for (let dx = -1; dx <= 2; dx++) { const xx = Math.min(W - 1, Math.max(0, x0 + dx)), wx = fx - (x0 + dx), w = Math.exp(-(wx * wx + wy * wy) / .9), k = z.d.charCodeAt(yy * W + xx) - 97; if (k >= 0 && k < N) { acc[k] += w; if (acc[k] > bv) { bv = acc[k]; best = k; } } } }
        L[y * S + x] = best; } }
    hmLblC.set(key, L); return L; }
  function hmPhoto(m) { if (hmPhotoC.has(m.img)) return hmPhotoC.get(m.img); const p = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { if (i.dataset.f) return res(null); i.dataset.f = 1; i.src = m.full; }; i.src = m.img; }); hmPhotoC.set(m.img, p); return p; }
  // malt das Design (S = Pixelgröße); cut = Set der Zonen, die sichtbar bleiben (Rest durchsichtig)
  async function hmStyleCanvas(m, s, S, cut, names, h, bx) {
    bx = bx || [0, 0, 1, 1]; const V = S / (bx[2] - bx[0]), ox = bx[0] * V, oy = bx[1] * V;   // V = Größe der ganzen Karte, (ox, oy) = Versatz des Ausschnitts
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), photo = s.photo ? await hmPhoto(m) : null;
    if (s.k === 'orig') { if (photo) g.drawImage(photo, -ox, -oy, V, V); else { g.fillStyle = '#0b0f19'; g.fillRect(0, 0, S, S); } }
    else {
      const R = Math.min(600, S), L = hmLabels(m, R, bx), N = m.zones.n.length, kinds = m.zones.n.map((_, i) => hmZKind(m, i)), defs = h ? kbCampDefs(m.k) : null;
      const col = kinds.map((o, i) => { const cv = defs && +(defs.z || {})[i] ? defs.camps[+(defs.z || {})[i] - 1]?.c : null, t = cv ? hmMix(s.pal[o.q], cv, .55) : defs && Object.keys(defs.z || {}).length && o.k === 'z4' ? '#475569' : s.pal[o.q], b = s.base || '#000000';
        return o.k === 'z4' ? t : o.k === 'z5' ? hmMix(t, b, .3) : o.k === 'z6' ? hmMix(t, b, .55) : o.k === 'alt' ? s.acc : o.k === 'p7' ? hmMix(s.acc, b, .45) : s.kl; });
      g.fillStyle = s.base || '#0b0f19'; g.fillRect(0, 0, S, S);
      if (photo) { g.save(); g.globalAlpha = s.photo; g.filter = s.pf || 'none'; g.globalCompositeOperation = s.pm || 'source-over'; g.drawImage(photo, -ox, -oy, V, V); g.restore(); }
      const lc = document.createElement('canvas'); lc.width = lc.height = R; const lg = lc.getContext('2d'), im = lg.createImageData(R, R), rgb = col.map(x => { const v = parseInt(x.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; });
      const bc = document.createElement('canvas'); bc.width = bc.height = R; const bg = bc.getContext('2d'), bi = bg.createImageData(R, R), lrgb = (() => { const v = parseInt(s.line.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; })();
      for (let i = 0; i < R * R; i++) { const k = L[i], x = i % R, y = (i / R) | 0, o = i * 4, cc = rgb[k] || [0, 0, 0];
        im.data[o] = cc[0]; im.data[o + 1] = cc[1]; im.data[o + 2] = cc[2]; im.data[o + 3] = 255;
        const e = (x + 1 < R && L[i + 1] !== k) || (y + 1 < R && L[i + R] !== k); if (e) { bi.data[o] = lrgb[0]; bi.data[o + 1] = lrgb[1]; bi.data[o + 2] = lrgb[2]; bi.data[o + 3] = 255; } }
      lg.putImageData(im, 0, 0); bg.putImageData(bi, 0, 0);
      g.save(); g.imageSmoothingEnabled = !s.px; g.globalAlpha = s.fa; g.drawImage(lc, 0, 0, S, S); g.restore();
      if (s.grid) { g.save(); g.strokeStyle = s.grid[0]; g.globalAlpha = s.grid[1]; g.lineWidth = 1; const st = S / s.grid[2]; g.beginPath(); for (let i = 1; i < s.grid[2]; i++) { g.moveTo(i * st, 0); g.lineTo(i * st, S); g.moveTo(0, i * st); g.lineTo(S, i * st); } g.stroke(); g.restore(); }
      if (s.grain) { const n = document.createElement('canvas'); n.width = n.height = 256; const ng = n.getContext('2d'), ni = ng.createImageData(256, 256); let sd = 9; for (let i = 0; i < 256 * 256; i++) { sd = (sd * 16807) % 2147483647; const v = sd & 255; ni.data[i * 4] = ni.data[i * 4 + 1] = ni.data[i * 4 + 2] = v; ni.data[i * 4 + 3] = 255; } ng.putImageData(ni, 0, 0);
        g.save(); g.globalAlpha = s.grain; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, S, S); g.restore(); }
      // Grenzen: Rand-Pixel weich hochskalieren, dann als Linie einfärben (+ Leuchten)
      const sc = S / R, lw = Math.max(1, s.lw * Math.min(S, 1600) / 1000);
      const bl = document.createElement('canvas'); bl.width = bl.height = S; const bg2 = bl.getContext('2d'); bg2.imageSmoothingEnabled = !s.px; bg2.filter = s.px ? 'none' : `blur(${Math.max(.6, lw * .45)}px)`; bg2.drawImage(bc, 0, 0, S, S);
      if (!s.px) { const d = bg2.getImageData(0, 0, S, S), dd = d.data; for (let i = 3; i < dd.length; i += 4) dd[i] = dd[i] > 18 ? Math.min(255, (dd[i] - 18) * 6) : 0; bg2.putImageData(d, 0, 0); }
      if (s.dash) { bg2.save(); bg2.globalCompositeOperation = 'destination-out'; const step = (s.dash[0] + s.dash[1]) * sc * 1.4; bg2.lineWidth = s.dash[1] * sc * .9; bg2.strokeStyle = '#000'; bg2.beginPath(); for (let i = -S; i < S * 2; i += step) { bg2.moveTo(i, 0); bg2.lineTo(i + S, S); } bg2.stroke(); bg2.restore(); }
      g.save(); g.globalAlpha = s.la || 1; if (s.glow) { g.shadowColor = s.glow; g.shadowBlur = lw * 4; } g.drawImage(bl, 0, 0); g.restore();
      if (s.vig) { const vg = g.createRadialGradient(S / 2, S / 2, S * .35, S / 2, S / 2, S * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, s.vig[0]); g.save(); g.globalAlpha = s.vig[1]; g.fillStyle = vg; g.fillRect(0, 0, S, S); g.restore(); }
      if (names) { const fs = Math.max(9, S / 62) * (cut && bx[2] - bx[0] < .5 ? 1.8 : 1); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${fs}px ${s.font || 'system-ui'}`; g.lineJoin = 'round';
        m.zones.n.forEach((n, i) => { if (cut && !cut.has(i)) return; const c = (m.zones.c || [])[i]; if (!c) return; const k = kinds[i].k; if (k === 'p7' && !cut) return; const t = h && h.full ? hmDir(n) : h ? hmZName(h, m, i) : n, t2 = h && h.full ? hmZCampN(m, i) : '';
          g.font = `${k === 'kl' || k === 'alt' ? 800 : 700} ${k === 'z4' ? fs * 1.15 : fs * .9}px ${s.font || 'system-ui'}`; g.lineWidth = fs * .32; g.strokeStyle = s.ts || '#000'; g.strokeText(t, c[0] * V - ox, c[1] * V - oy); g.fillStyle = s.txt || '#fff'; g.fillText(t, c[0] * V - ox, c[1] * V - oy); if (t2) { g.font = `800 ${fs}px ${s.font || 'system-ui'}`; g.strokeText(t2, c[0] * V - ox, c[1] * V - oy + fs * 1.3); g.fillStyle = '#9a3412'; g.fillText(t2, c[0] * V - ox, c[1] * V - oy + fs * 1.3); } }); g.restore(); }
    }
    if (cut) { const R = 600, L = hmLabels(m, R, bx), mc = document.createElement('canvas'); mc.width = mc.height = R; const mg = mc.getContext('2d'), mi = mg.createImageData(R, R);
      for (let i = 0; i < R * R; i++) if (cut.has(L[i])) mi.data[i * 4 + 3] = 255; mg.putImageData(mi, 0, 0);
      g.save(); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(mc, 0, 0, S, S); g.restore(); }
    return c;
  }
  // Bild-URL für das gewählte Design (gecacht) – Original ohne Ausschnitt = einfach das Foto
  async function hmStyleUrl(m, h) { const s = hmStyleOf(h), cut = hmCutSet(h, m), names = s.k !== 'orig' && h.dsNames !== false; if (s.k === 'orig' && !cut) return m.img;
    const key = hmStyleKey(m, h);
    if (hmStyleC.has(key)) return hmStyleC.get(key);
    const p = hmStyleCanvas(m, s, 1600, cut, names, h, hmCutBox(h, m)).then(c => new Promise(r => c.toBlob(b => r(b ? URL.createObjectURL(b) : m.img), 'image/png'))).then(u => { hmStyleR.set(key, u); return u; }); hmStyleC.set(key, p); return p; }
  function hmStyleKey(m, h) { const s = hmStyleOf(h), names = s.k !== 'orig' && h.dsNames !== false, defs = kbCampDefs(m.k); return [m.k, s.k, h.cut || '', names ? 1 : 0, JSON.stringify(h.zn2?.[m.k] || {}), defs ? JSON.stringify(defs.z || {}) + JSON.stringify(defs.camps) : '', kdLang()].join('|'); }
  function hmStyleUrlNow(m, h) { if (hmStyleOf(h).k === 'orig' && !hmCutSet(h, m)) return m.img; return hmStyleR.get(hmStyleKey(m, h)) || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; }
  var hmThumbC = new Map();
  async function hmThumbs(m) { const box = $('hmDsGrid'); if (!box) return;
    for (const s of HM_STYLES) { const im = box.querySelector(`[data-hmdsimg="${s.k}"]`); if (!im) continue; const key = m.k + ':' + s.k; let u = hmThumbC.get(key);
      if (!u) { const c = await hmStyleCanvas(m, s, 160, null, false, null); u = c.toDataURL('image/jpeg', .8); hmThumbC.set(key, u); } im.src = u; } }
  function hmApplyStyle(st) { const h = hmCfg(st), m = hmMap(h), s = hmStyleOf(h), box = $('hmBox'), img = box?.querySelector('img'); if (!img) return;
    box.style.background = s.k === 'orig' ? '' : (hmStyleCut(h, m) ? '#07090f' : s.base || ''); const fr = $('hmFrame'); if (fr) fr.style.background = s.frame || 'transparent';
    hmStyleUrl(m, h).then(u => { if (img.isConnected && img.getAttribute('src') !== u) { img.style.display = ''; $('hmNoImg')?.classList.add('hidden'); img.src = u; } img.setAttribute('style', hmImgPos(h, m)); }); }
  function hmStyleCut(h, m) { return !!hmCutSet(h, m); }
  function hmCutBox(h, m) { const cut = hmCutSet(h, m); if (!cut) return null; let b = null; cut.forEach(z => { const q = hmZoneBox(m, z); b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q; });
    const w = Math.min(1, Math.max(b[2] - b[0], b[3] - b[1]) * 1.12), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, cl = (v) => Math.min(1 - w, Math.max(0, v - w / 2)), x0 = cl(cx), y0 = cl(cy); return [x0, y0, x0 + w, y0 + w]; }   // quadratisch + Rand
  function hmImgPos(h, m) { const b = hmCutBox(h, m); return b ? `left:${b[0] * 100}%;top:${b[1] * 100}%;width:${(b[2] - b[0]) * 100}%;height:${(b[3] - b[1]) * 100}%` : 'left:0;top:0;width:100%;height:100%'; }
  function hmCutView(h, m) { const b = hmCutBox(h, m), box = $('hmBox'); if (!box || !b) return false; const W = box.clientWidth, span = Math.max(.03, b[2] - b[0]);
    hmView.cap = 30; hmView.s = Math.min(30, Math.max(1, 1 / span)); hmView.x = -((b[0] + b[2]) / 2 * hmView.s - .5) * W; hmView.y = -((b[1] + b[3]) / 2 * hmView.s - .5) * W; hmApplyView(); return true; }
  function hmDsHtml(h, m) { const s = hmStyleOf(h), cut = String(h.cut || ''), groups = hmCutGroups(m), zl = m.zones.n.map((n, i) => [i, hmZName(h, m, i) === n ? n : hmZName(h, m, i) + ' (' + n + ')']).sort((a, b) => a[1].localeCompare(b[1], 'de', { numeric: true }));
    return `<div class="flex flex-wrap items-center gap-1.5 mb-1.5 text-xs">
        <button type="button" data-hmdsopen class="px-2.5 py-1 rounded-lg border ${h.dsOpen ? 'border-gold-500/70 text-gold-200' : 'border-ink-600 text-slate-200'} hover:border-gold-500/60 font-semibold">🎨 <span>Design</span>: <span translate="no">${esc(s.n)}</span> ${h.dsOpen ? '▴' : '▾'}</button>
        <select data-hmcut class="bg-ink-950 border ${cut ? 'border-gold-500/70 text-gold-200' : 'border-ink-600 text-slate-100'} rounded-lg px-2 py-1 text-xs"><option value="">✂️ Ganze Karte</option>
          ${groups.length ? `<optgroup label="Gruppen">${groups.map(([g, L]) => `<option value="g:${esc(g)}" ${cut === 'g:' + g ? 'selected' : ''}>${g === 'Altar' ? 'Alle Altäre' : 'Alle ' + esc(g)} (${L.length})</option>`).join('')}</optgroup>` : ''}
          <optgroup label="Einzeln">${zl.map(([i, n]) => `<option value="z:${i}" ${cut === 'z:' + i ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup></select>
        ${cut ? `<button type="button" data-hmcutfull class="px-2.5 py-1 rounded-lg border border-gold-500/60 text-gold-200 hover:bg-gold-500/10 font-semibold">⛶ <span>Ausschnitt im Vollbild</span></button><button type="button" data-hmcutx class="px-2 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60" title="Ausschnitt aufheben">✕</button>` : ''}
      </div>
      ${h.dsOpen ? `<div class="rounded-xl border border-ink-700 bg-ink-950/70 p-2 mb-2"><div id="hmDsGrid" class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Design der Karte">${HM_STYLES.map(x => `<button type="button" data-hmds="${x.k}" role="radio" aria-checked="${x.k === s.k}" class="rounded-lg border ${x.k === s.k ? 'border-gold-400 ring-2 ring-gold-400/40' : 'border-ink-600 hover:border-gold-500/60'} bg-ink-900 p-1 text-[11px] text-slate-200"><img data-hmdsimg="${x.k}" alt="" class="w-full aspect-square rounded-md bg-ink-800 object-cover"><span class="block mt-0.5 truncate">${esc(x.n)}</span></button>`).join('')}</div>
        <label class="flex items-center gap-1 mt-2 text-[11px] text-slate-400"><input type="checkbox" data-hmdsnames ${h.dsNames !== false ? 'checked' : ''} class="accent-amber-400"> <span>Zonen-Namen auf der Karte</span></label></div>` : ''}`; }
  var hmCutMC = null;
  function hmCutMask(h, m) { const cut = hmCutSet(h, m); if (!cut) return null; const key = m.k + ':' + h.cut; if (hmCutMC && hmCutMC.key === key) return hmCutMC.c;
    const R = 600, L = hmLabels(m, R), c = document.createElement('canvas'); c.width = c.height = R; const g = c.getContext('2d'), im = g.createImageData(R, R);
    for (let i = 0; i < R * R; i++) if (cut.has(L[i])) { im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); hmCutMC = { key, c }; return c; }
  var hmDrR = 0;
  function hmDrawSoon(st, lite) { if (!hmDrR) hmDrR = requestAnimationFrame(() => { hmDrR = 0; hmDraw(st, null, lite); }); }   // höchstens einmal pro Bild zeichnen
  function hmDraw(st, S, lite) {   // Fehler beim Zeichnen sichtbar machen statt leerer Karte
    try { hmDraw0(st, S, lite); } catch (e) { console.error(e); const b = $('hmBox'); if (b) { let x = b.querySelector('#hmErr'); if (!x) { x = document.createElement('div'); x.id = 'hmErr'; x.className = 'absolute bottom-2 left-2 z-50 max-w-[90%] rounded-lg bg-red-900/90 border border-red-400 px-2 py-1 text-[11px] text-red-100'; b.appendChild(x); } x.textContent = '⚠️ Karte: ' + (e?.message || e) + ' · ' + String(e?.stack || '').split('\n')[1]?.trim(); } }
  }
  function hmDraw0(st, S, lite) {
    const cv = $('hmCanvas'); if (!cv) return; S = S || hmState(st, lite); const { h, m, zs } = S, ctx = cv.getContext('2d'), W = cv.width;
    const heat = hmHeat(S); hmLast = { S, heat };
    const mk = hmMask(h, m), cm = hmCutMask(h, m), was = cv._was; if (!was || was[0] !== heat || was[1] !== mk || was[2] !== cm) { cv._was = [heat, mk, cm];   // Glühen nur neu malen, wenn sich wirklich etwas geändert hat
    ctx.clearRect(0, 0, W, W); if (mk) { ctx.imageSmoothingEnabled = true; ctx.drawImage(mk, 0, 0, W, W); }
    if (heat) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(heat, 0, 0, W, W); }
    if (cm) { ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.imageSmoothingEnabled = true; ctx.drawImage(cm, 0, 0, W, W); ctx.restore(); } }
    const box = $('hmMarks'); if (box) {
      const pulse = (S.live || []).filter(({ p }) => p.r.city_x != null && hmIn(p.r.city_x, p.r.city_y, p.r.map_role)).map(({ p }) => { const [u, v] = hmXY(+p.r.city_x, +p.r.city_y, h, m);
        return `<div data-hmcity data-u="${u}" data-v="${v}" class="absolute pointer-events-none z-0" style="left:0;top:0"><span class="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-emerald-400/50 animate-ping"></span><span class="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-emerald-400/15 blur-md animate-pulse"></span></div>`; }).join('');
      const mh = pulse + (!h.zm ? '' : zs.map(o => `<div data-hmmark data-hmzone="${o.z}" data-u="${o.mu}" data-v="${o.mv}" class="absolute pointer-events-auto cursor-pointer ${h.pop === o.z ? 'z-30' : 'z-10'}" style="left:0;top:0">
          <span data-ar class="absolute w-2 h-2 rotate-45 bg-amber-400"></span>${hmMarkCard(S, o)}</div>`).join(''));
      if (box._mh !== mh) { box._mh = mh; box.innerHTML = mh;
      box.querySelectorAll('[data-hmmark]').forEach(e => e.onclick = (ev) => { ev.stopPropagation(); hmCfg(st).side = 'val'; hmPickZone(st, +e.dataset.hmzone, false); }); }
    }
    hmApplyView0();
  }
  async function hmRecord(st) {   // Timeline als Video (WebM): Karte, Glühen, Punkte, Uhrzeit – Ausschnitt wie gerade gezoomt
    const h = hmCfg(st), box = $('hmBox'), img = box?.querySelector('img'); if (!img?.complete || !window.MediaRecorder) { hmAsk('🎬 Replay', '', null, 'Dein Browser kann hier kein Video aufnehmen.'); return; }
    const S0 = hmState(st); if (S0.all.length < 2) { hmAsk('🎬 Replay', '', null, 'Zu wenig Kämpfe im Zeitraum.'); return; }
    const P = 1080, c = document.createElement('canvas'); c.width = c.height = P; const ctx = c.getContext('2d'), Wb = box.clientWidth, sx = -hmView.x / (Wb * hmView.s), sy = -hmView.y / (Wb * hmView.s), sw = 1 / hmView.s;
    const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '', rec = new MediaRecorder(c.captureStream(30), mime ? { mimeType: mime, videoBitsPerSecond: 6e6 } : undefined), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data); rec.start();
    const keep = h.tl, N = 180, tmp = document.createElement('canvas'); tmp.width = tmp.height = 1600; const tc = tmp.getContext('2d');
    for (let i = 0; i <= N; i++) { h.tl = S0.t0 + (S0.t1 - S0.t0) * i / N; const S = hmState(st);
      ctx.drawImage(img, sx * img.naturalWidth, sy * img.naturalHeight, sw * img.naturalWidth, sw * img.naturalHeight, 0, 0, P, P);
      tc.clearRect(0, 0, 1600, 1600); const ht = hmHeat(S); if (ht) { tc.imageSmoothingEnabled = true; tc.drawImage(ht, 0, 0, 1600, 1600); } { const cm = hmCutMask(S.h, S.m); if (cm) { tc.globalCompositeOperation = 'destination-in'; tc.drawImage(cm, 0, 0, 1600, 1600); tc.globalCompositeOperation = 'source-over'; } } ctx.drawImage(tmp, sx * 1600, sy * 1600, sw * 1600, sw * 1600, 0, 0, P, P);
      hmPaintDots(ctx, P, S, (u, v) => [(u - sx) / sw * P, (v - sy) / sw * P]);
      ctx.fillStyle = 'rgba(7,9,15,.8)'; ctx.fillRect(16, P - 64, 330, 48); ctx.fillStyle = '#fcd34d'; ctx.font = 'bold 28px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('⏱ ' + hmWhen(h.tl), 28, P - 40);
      await new Promise(r => setTimeout(r, 50)); }
    await new Promise(r => setTimeout(r, 600)); rec.stop(); await new Promise(r => { rec.onstop = r; }); h.tl = keep; hmLast = null; hmDraw(st);
    const a = document.createElement('a'); a.download = 'heatmap-replay.webm'; a.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function hmIso(st, z) { const h = hmCfg(st), m = hmMap(h); h.iso = h.iso === z || z == null || isNaN(z) ? null : z; if (h.iso != null) h.zb = ''; h.tl = null; savePassive(); renderKampf();
    if (h.iso != null) hmZoomTo(...hmZoneBox(m, h.iso)); else { hmView = { s: 1, x: 0, y: 0 }; hmApplyView(); } }
  function hmRename(st, z) { const h = hmCfg(st), m = hmMap(h), cur = (h.zn2[m.k] || {})[z] || '';
    hmAsk('Zone umbenennen', cur, (v) => { h.zn2[m.k] = h.zn2[m.k] || {}; if (v) h.zn2[m.k][z] = v.slice(0, 30); else delete h.zn2[m.k][z]; savePassive(); renderKampf(); }, '', m.zones.n[z]); }
  function hmPickZone(st, z, zoom) { const h = hmCfg(st), m = hmMap(h); h.pop = h.pop === z ? null : z; savePassive(); renderKampf(); if (zoom && h.pop != null) hmZoomTo(...hmZoneBox(m, z)); }
  function hmBind(el, st) {
    const h = hmCfg(st), m = hmMap(h), re = () => { savePassive(); renderKampf(); };
    const cutGo = () => { h.iso = null; h.pop = null; h.tl = null; savePassive(); renderKampf(); requestAnimationFrame(() => setTimeout(() => { if (!hmCutView(h, hmMap(h))) { hmView = { s: 1, x: 0, y: 0 }; hmApplyView(); } }, 30)); };
    el.querySelectorAll('[data-hmsrc]').forEach(b => b.onclick = () => { h.src = b.dataset.hmsrc; h.pop = null; h.fight = null; re(); });
    el.querySelectorAll('[data-hmt]').forEach(b => b.onclick = () => { h.t = b.dataset.hmt; h.tl = null; h.fight = null; re(); });
    el.querySelectorAll('[data-hmday]').forEach(b => b.onclick = () => { if (!h.fight && h.t === 'day' && h.day === b.dataset.hmday) h.t = 'kvk'; else { h.t = 'day'; h.day = b.dataset.hmday; } h.tl = null; h.fight = null; re(); });
    el.querySelectorAll('[data-hmacc]').forEach(b => b.onclick = () => { st.heatAcc = b.dataset.hmacc; h.fight = null; h.tl = null; h.pop = null; h.iso = null; h.march = ''; const mp = hmAk(h).map; if (mp) h.map = mp; hmView = { s: 1, x: 0, y: 0 }; re(); });
    el.querySelector('[data-hmwatch]')?.addEventListener('change', (ev) => { h.watch = ev.target.value; h.fight = null; h.tl = null; h.pop = null; re(); });
    el.querySelector('[data-hmpanel]')?.addEventListener('change', (ev) => { const v = ev.target.value; h.pop = v === '' ? null : +v; re(); if (h.pop != null) hmZoomTo(...hmZoneBox(m, h.pop)); });
    el.querySelectorAll('[data-hmiso2]').forEach(b => b.onclick = () => hmIso(st, +b.dataset.hmiso2));
    el.querySelectorAll('[data-hmzren2]').forEach(b => b.onclick = () => hmRename(st, +b.dataset.hmzren2));
    el.querySelector('[data-hmlink]')?.addEventListener('click', async () => {   // Link: öffnet direkt die Heatmap (Watch) mit KvK und Spieler
      const sp = hmSpect(), kvk = sp ? h.wkvk : hmKvkCode(h), pid = sp ? h.watch : hmAcc(h), u = new URL(location.origin + location.pathname);
      u.searchParams.set('heat', kvk || '1'); if (pid) u.searchParams.set('p', pid); const url = u.toString();
      let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch {}
      hmAsk('🔗 Link zur Heatmap', url, () => {}, (ok ? 'In die Zwischenablage kopiert. ' : '') + (kvk ? 'Öffnet die Heatmap für ' + kvk + (pid ? ' mit diesem Spieler' : '') + '.' : 'Tipp: zuerst die C-Nummer eintragen, dann sehen andere das ganze KvK.'));
      setTimeout(() => { const i = document.getElementById('hmAskIn'); if (i) { i.readOnly = true; i.select(); } const b = document.querySelector('#hmAsk [data-ok]'); if (b) b.textContent = 'OK'; }, 30); });
    el.querySelector('[data-hmp7]')?.addEventListener('change', (ev) => { const a = hmAk(h); if (ev.target.value) a.p7 = ev.target.value; else delete a.p7; re(); });
    el.querySelector('[data-hmkl]')?.addEventListener('change', (ev) => { const a = hmAk(h); if (ev.target.value) a.kl = ev.target.value; else delete a.kl; re(); });
    el.querySelector('[data-hmhf]')?.addEventListener('change', (ev) => { h.hf = ev.target.value || ''; h.tl = null; re(); });
    el.querySelector('[data-hmht]')?.addEventListener('change', (ev) => { h.ht = ev.target.value || ''; h.tl = null; re(); });
    el.querySelector('[data-hmhx]')?.addEventListener('click', () => { h.hf = ''; h.ht = ''; re(); });
    el.querySelector('[data-hmflexmin]')?.addEventListener('change', (ev) => { h.flexMin = +ev.target.value; re(); });
    el.querySelector('[data-hmflex]')?.addEventListener('toggle', (ev) => { h.flexOpen = ev.target.open; savePassive(); });
    el.querySelector('[data-hmidopen]')?.addEventListener('click', () => { h.idOpen = true; renderKampf(); });
    el.querySelector('[data-hmwww]')?.addEventListener('toggle', (ev) => { h.wwwOpen = ev.target.open; savePassive(); });
    el.querySelectorAll('[data-hmdgrp]').forEach(b => b.onclick = () => { const n = b.dataset.hmdgrp; if (h.t === 'kvk' && !h.fight && h.zb === n) h.zb = ''; else { h.t = 'kvk'; h.zb = n; h.iso = null; } h.tl = null; h.fight = null; h.pop = null; re(); });   // Gruppen-Name (z. B. Pass 7) = ganzes KvK, nur diese Zone
    el.querySelectorAll('[data-hmclr]').forEach(b => b.onclick = () => { const k = b.dataset.hmclr, all = k === 'all';
      if (all || k === 'fight') h.fight = null; if (all || k === 't') { h.t = 'kvk'; h.day = null; } if (all || k === 'hour') { h.hf = ''; h.ht = ''; }
      if (all || k === 'zb') h.zb = ''; if (all || k === 'iso') h.iso = null; if (all || k === 'march') h.march = ''; if (all || k === 'campF') h.campF = 0; if (all || k === 'pil') h.pil = ''; h.tl = null; h.pop = null; if (hmPlay) { clearInterval(hmPlay); hmPlay = null; } re(); });
    el.querySelectorAll('[data-hmzb]').forEach(b => b.onclick = () => { h.zb = b.dataset.hmzb || ''; h.iso = null; h.pop = null; h.tl = null; re(); });
    el.querySelectorAll('[data-hmtcb]').forEach(b => b.onclick = () => { h.tcB = +b.dataset.hmtcb; re(); });
    const bDur = () => Math.min(24, Math.max(0.5, +(el.querySelector('[data-hmbuffd]')?.value) || 4));
    el.querySelector('[data-hmbuffd]')?.addEventListener('change', () => { h.buffD = bDur(); savePassive(); });
    const addBuff = (a) => { const B = (h.buffs || []).map(b => typeof b === 'string' ? { a: b, d: 4 } : b); B.push({ a, d: bDur() }); h.buffs = B.sort((x, y) => Date.parse(x.a) - Date.parse(y.a)); h.buffD = bDur(); h.buffOpen = true; re(); };
    el.querySelector('[data-hmbuffadd]')?.addEventListener('click', () => { const v = el.querySelector('[data-hmbuffin]')?.value; if (v) addBuff(v); });
    el.querySelector('[data-hmbuffnow]')?.addEventListener('click', () => { const d = new Date(); d.setSeconds(0, 0); addBuff(new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)); });
    el.querySelectorAll('[data-hmtcr]').forEach(b => b.onclick = () => { h.tcR = b.dataset.hmtcr; if (h.tcR === 'kvk' && (+h.tcB || 60) < 240) h.tcB = 1440; re(); });
    el.querySelectorAll('[data-hmtcz]').forEach(b => b.onclick = () => { h.tcZ = b.dataset.hmtcz; re(); });
    el.querySelector('[data-hmbuff]')?.addEventListener('toggle', (ev) => { h.buffOpen = ev.target.open; savePassive(); });
    el.querySelectorAll('[data-hmbuffx]').forEach(b => b.onclick = () => { h.buffs = (h.buffs || []).filter((_, i) => i !== +b.dataset.hmbuffx); re(); });
    el.querySelectorAll('[data-hmfw]').forEach(b => b.onclick = (e) => { e.preventDefault(); h.fw = +b.dataset.hmfw; re(); });
    el.querySelectorAll('[data-hmfrel]').forEach(b => b.onclick = (e) => { e.preventDefault(); kbFieldLoad(kbField.key ? kbField.key.split(',') : [], true); });
    el.querySelectorAll('[data-hmflags]').forEach(d => d.ontoggle = () => { if (!!h.flOpen !== d.open) { h.flOpen = d.open; savePassive(); renderKampf(); } });
    el.querySelector('[data-hmflagsx]')?.addEventListener('change', (ev) => { h.flags = ev.target.checked; re(); });
    el.querySelector('[data-hmflr]')?.addEventListener('change', (ev) => { h.flR = +ev.target.value; re(); });
    el.querySelectorAll('[data-hmfield]').forEach(d => d.ontoggle = () => { if (h.fieldOpen !== d.open) { h.fieldOpen = d.open; savePassive(); if (d.open) renderKampf(); } });
    el.querySelectorAll('[data-hmbuffhide]').forEach(b => b.onclick = () => { st.buffHide = { ...(st.buffHide || {}), [b.dataset.hmbuffhide]: 1 }; re(); });
    el.querySelector('[data-hmtc]')?.addEventListener('toggle', (ev) => { h.tcOpen = ev.target.open; savePassive(); });
    el.querySelector('[data-hmbr]')?.addEventListener('toggle', (ev) => { h.brOpen = ev.target.open; savePassive(); });
    try { hmTCc?.destroy(); } catch {} hmTCc = null;
    const tcv = document.getElementById('hmTradeChart'); if (tcv && window.Chart && hmTC) {
      hmTCDraw(tcv);
    }
    el.querySelector('[data-hmcpath]')?.addEventListener('change', (ev) => { h.cpath = ev.target.checked; savePassive(); renderKampf(); });
    el.querySelector('[data-hmgfl]')?.addEventListener('change', (ev) => { h.gflags = ev.target.checked; savePassive(); hmDraw(st); });
    el.querySelector('[data-hmtpl]')?.addEventListener('change', (ev) => { h.tpLines = ev.target.checked; savePassive(); hmDraw(st); });
    el.querySelector('[data-hmtpmin]')?.addEventListener('change', (ev) => { h.tpMin = +ev.target.value; savePassive(); hmDraw(st); });
    el.querySelector('[data-hmtpreset]')?.addEventListener('click', () => { h.tpHide = []; savePassive(); renderKampf(); });
    el.querySelectorAll('[data-hmmode]').forEach(b => b.onclick = () => { h.mode = b.dataset.hmmode; h.fight = null; h.tl = null; h.pop = null; h.iso = null; h.march = ''; hmView = { s: 1, x: 0, y: 0 }; re(); });
    el.querySelector('[data-hmwkvk]')?.addEventListener('change', (ev) => { const v = ev.target.value.trim().toUpperCase().replace(/\s/g, '');
      if (v && !/^C\d{5}$/.test(v)) { hmAsk('KvK', '', null, 'Format: C + 5 Ziffern, z. B. C13340'); ev.target.value = h.wkvk || ''; return; } h.wkvk = v || ''; h.watch = ''; h.fight = null; h.tl = null; h.pop = null; delete hmWInfo[v]; re(); });
    el.querySelectorAll('[data-hmdmode]').forEach(b => b.onclick = () => { h.dmode = b.dataset.hmdmode; re(); });
    el.querySelectorAll('[data-hmcmpp]').forEach(b => b.onclick = () => { const k = b.dataset.hmcmpp, cur = [...el.querySelectorAll('[data-hmcmpp][aria-pressed="true"]')].map(x => x.dataset.hmcmpp);
      h.cmp = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k].slice(-6); re(); });
    el.querySelector('[data-hmcmpz]')?.addEventListener('change', (ev) => { h.cmpZ = ev.target.value; re(); });
    el.querySelector('[data-hmcmp]')?.addEventListener('toggle', (ev) => { h.cmpOpen = ev.target.open; savePassive(); });
    el.querySelector('[data-hmkvkauto]')?.addEventListener('click', (ev) => { const a = hmAk(h); a.kvk = ev.currentTarget.dataset.hmkvkauto; a.gs = hmGsAuto(hmAcc(h)) || undefined; h.fight = null; h.tl = null; re(); });
    hmSyncKvk(h);
    el.querySelector('[data-hmkvkcode]')?.addEventListener('change', (ev) => { const v = ev.target.value.trim().toUpperCase().replace(/\s/g, ''), a = hmAk(h);
      if (!v) { delete a.kvk; delete a.gs; re(); return; } if (!/^C\d{5}$/.test(v)) { hmAsk('KvK', '', null, 'Format: C + 5 Ziffern, z. B. C16144'); ev.target.value = hmKvkCode(h); return; } if (a.kvk !== v) a.gs = hmGsAuto(hmAcc(h)) || undefined; a.kvk = v; h.fight = null; h.tl = null; re(); });
    el.querySelector('[data-hmkvkstart]')?.addEventListener('change', (ev) => { const a = hmAk(h); if (ev.target.value) a.start = ev.target.value; else delete a.start; h.fight = null; h.tl = null; re(); });
    el.querySelectorAll('[data-hmmarch]').forEach(x => x.addEventListener('change', (ev) => { h.march = ev.target.value; h.tl = null; re(); }));
    el.querySelector('[data-hmtlopen]')?.addEventListener('click', () => { h.tlOpen = !h.tlOpen; if (!h.tlOpen && hmPlay) { clearInterval(hmPlay); hmPlay = null; } re(); });
    el.querySelectorAll('[data-hmzf]').forEach(b => b.onclick = () => { const z = b.dataset.hmzf === '' ? null : +b.dataset.hmzf; if (z == null) hmIso(st, null); else if (h.iso !== z) hmIso(st, z); });
    el.querySelectorAll('[data-hmsub],[data-hmsubrow]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); const k = b.dataset.hmsub || b.dataset.hmsubrow, on = !hmSubOpen.has(k); on ? hmSubOpen.add(k) : hmSubOpen.delete(k);
      el.querySelectorAll(`[data-subof="${CSS.escape(k)}"]`).forEach(r => r.classList.toggle('hidden', !on)); el.querySelectorAll(`[data-hmsub="${CSS.escape(k)}"]`).forEach(x => x.textContent = x.textContent.replace(/^[▴▾]/, on ? '▴' : '▾')); });
    el.querySelector('[data-hmbl]')?.addEventListener('toggle', (ev) => { h.blOpen = ev.target.open; savePassive(); });
    el.querySelector('[data-hmfrom]')?.addEventListener('change', (ev) => { h.from = ev.target.value; re(); });
    el.querySelector('[data-hmto]')?.addEventListener('change', (ev) => { h.to = ev.target.value; re(); });
    el.querySelector('[data-hmrad]')?.addEventListener('input', (ev) => { h.rad = +ev.target.value; hmLast = null; hmDraw(st); });
    el.querySelector('[data-hmrad]')?.addEventListener('change', () => savePassive());
    el.querySelector('[data-hmzm]')?.addEventListener('change', (ev) => { h.zm = ev.target.checked; savePassive(); hmDraw(st); });
    el.querySelectorAll('[data-hmpil],[data-hmpilx]').forEach(b => { const go = () => { h.pil = h.pil === 'off' ? '' : 'off'; savePassive(); re(); }; if (b.matches('input')) b.onchange = go; else b.onclick = go; });
    el.querySelector('[data-hmfr]')?.addEventListener('change', (ev) => { h.fr = ev.target.checked; re(); });
    el.querySelectorAll('[data-hmzsel]').forEach(x => x.addEventListener('change', (ev) => { const v = ev.target.value; if (v.startsWith('b:')) { h.zb = v.slice(2); h.iso = null; h.tl = null; h.pop = null; re(); } else { h.zb = ''; hmIso(st, v === '' ? null : +v); } }));   // ein Zonen-Filter: Bereich ODER einzelne Zone
    el.querySelector('[data-hmpngmk]')?.addEventListener('change', (ev) => { h.pngMk = ev.target.checked; savePassive(); });
    el.querySelectorAll('[data-hmmap]').forEach(b => b.onclick = () => { h.map = b.dataset.hmmap; h.mapPick = { c: String((hmSpect() ? h.wkvk : hmAk(h).kvk) || '').toUpperCase(), m: h.map }; if (!hmSpect()) { hmAk(h).map = h.map; kbKvkMapSave(hmAk(h).kvk, h.map); } h.pop = null; h.iso = null; h.fight = null; hmView = { s: 1, x: 0, y: 0 }; re(); });
    el.querySelectorAll('#hmWrap > div > [data-hmiso]').forEach(b => b.onclick = () => hmIso(st, null));
    el.querySelectorAll('[data-hmzone]:not([data-hmmark])').forEach(b => b.onclick = () => hmPickZone(st, +b.dataset.hmzone, true));
    el.querySelector('[data-hmshare]')?.addEventListener('click', () => { if (hmShare != null) hmSetShare(!hmShare); });
    if (hmShare == null) hmLoadShare();
    const liveTick = async () => { const s2 = kbSt(), h2 = hmCfg(s2); if (R.view !== 'battles' || s2.page !== 'heat' || !h2.live) { clearInterval(hmLiveT); hmLiveT = null; return; } if (document.hidden) return;
      const n = await kbLoadNew(); h2.lastLive = Date.now(); if (n) renderKampf(); };
    el.querySelector('[data-hmlive]')?.addEventListener('change', (ev) => { h.live = ev.target.checked; savePassive(); if (h.live) liveTick(); else { clearInterval(hmLiveT); hmLiveT = null; } renderKampf(); });
    if (h.live && !hmLiveT) hmLiveT = setInterval(liveTick, 60000);
    el.querySelector('[data-hmfight]')?.addEventListener('change', (ev) => { h.fight = ev.target.value || null; h.tl = null; h.pop = null; re();
      const f = h.fight && hmFights(st).find(x => x.id === h.fight); if (f) hmZoomTo(f.u0, f.v0, f.u1, f.v1); else { hmView = { s: 1, x: 0, y: 0 }; hmApplyView(); } });
    el.querySelector('[data-hmfren]')?.addEventListener('click', () => { const f = hmFights(st).find(x => x.id === h.fight); if (!f) return; hmAsk('Schlacht benennen', h.fn[f.id] || '', (v) => { if (v) h.fn[f.id] = v.slice(0, 40); else delete h.fn[f.id]; re(); }, '', f.auto); });
    // Timeline
    const tlIn = el.querySelector('[data-hmtl]'), lab = $('hmTlLabel');
    tlIn?.addEventListener('input', () => { h.tl = +tlIn.value; if (lab) lab.textContent = hmWhen(h.tl); hmDrawSoon(st, true); });
    tlIn?.addEventListener('change', () => re());
    el.querySelectorAll('[data-hmtrail]').forEach(b => b.onclick = () => { h.trail = +b.dataset.hmtrail; if (h.tl == null && tlIn) h.tl = +tlIn.max; re(); });
    el.querySelectorAll('[data-hmspeed]').forEach(b => b.onclick = () => { h.speed = +b.dataset.hmspeed; savePassive(); el.querySelectorAll('[data-hmspeed]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.hmspeed === h.speed))); });
    el.querySelector('[data-hmtlx]')?.addEventListener('click', () => { h.tl = null; if (hmPlay) { clearInterval(hmPlay); hmPlay = null; } re(); });
    el.querySelector('[data-hmplay]')?.addEventListener('click', () => {
      if (hmPlay) { clearInterval(hmPlay); hmPlay = null; re(); return; }
      if (!tlIn || tlIn.disabled) return; const a = +tlIn.min, b = +tlIn.max; if (h.tl == null || h.tl >= b) h.tl = a;
      hmPlay = setInterval(() => { const box = $('hmTlLabel'), inp = document.querySelector('[data-hmtl]'); if (!box || !inp) { clearInterval(hmPlay); hmPlay = null; return; }
        h.tl = Math.min(b, h.tl + Math.max(6e4, (b - a) / 160) * h.speed); inp.value = h.tl; box.textContent = hmWhen(h.tl); hmDrawSoon(st, true);
        if (h.tl >= b) { clearInterval(hmPlay); hmPlay = null; re(); } }, 50);
      re();
    });
    el.querySelector('[data-hmcal]')?.addEventListener('click', () => { hmCalMode = !hmCalMode; renderKampf(); });
    el.querySelector('[data-hmcalx]')?.addEventListener('click', () => { delete h.ux; delete h.uy; re(); });
    // Zoom / Verschieben
    const box = $('hmBox'); if (!box) return; const first = !box._bound; box._bound = true;   // die Karte bleibt beim Neuzeichnen stehen → ihre Maus-Handler nur einmal anhängen
    el.querySelectorAll('[data-hmside]').forEach(b => b.onclick = () => { h.side = b.dataset.hmside; re(); });
    kbCampBarBind(el); el.querySelectorAll('[data-hmcampf]').forEach(b => b.onclick = () => { const c = +b.dataset.hmcampf; h.campF = +h.campF === c ? 0 : c; h.tl = null; h.pop = null; re(); });
    el.querySelectorAll('[data-hmlow]').forEach(b => b.onclick = () => { h.low = h.low === b.dataset.hmlow ? '' : b.dataset.hmlow; re(); });
    el.querySelectorAll('[data-hmmarchgo]').forEach(b => b.onclick = () => { const k = b.dataset.hmmarchgo; h.march = h.march === k ? '' : k; h.tl = null; re(); });
    el.querySelectorAll('[data-hmlock]').forEach(b => b.onclick = () => { h.lock = !h.lock; re(); });
    el.querySelectorAll('[data-hmcamped]').forEach(b => b.onclick = () => { h.campEd = !h.campEd; h.campDraft = null; kbMapCampsLoad(true); re(); });
    el.querySelectorAll('[data-hmcampx]').forEach(b => b.onclick = () => { h.campEd = false; h.campDraft = null; re(); });
    kbCampBind(el, h, m, re);
    if (first) box.addEventListener('wheel', (ev) => { if (h.lock) return; ev.preventDefault(); const bb = box.getBoundingClientRect(), mx = ev.clientX - bb.left, my = ev.clientY - bb.top, s0 = hmView.s, s1 = Math.min(10, Math.max(1, s0 * (ev.deltaY < 0 ? 1.25 : .8)));
      hmView.x = mx - (mx - hmView.x) * s1 / s0; hmView.y = my - (my - hmView.y) * s1 / s0; hmView.s = s1; hmApplyView(); }, { passive: false });
    let drag = null; if (first) {
    box.addEventListener('pointerdown', (ev) => { if (ev.target.closest('button,[data-hmmark]') || h.lock) return; drag = { x: ev.clientX, y: ev.clientY, vx: hmView.x, vy: hmView.y, moved: false }; box.setPointerCapture(ev.pointerId); box.style.cursor = 'grabbing'; });
    box.addEventListener('pointermove', (ev) => { if (drag) { if (Math.abs(ev.clientX - drag.x) + Math.abs(ev.clientY - drag.y) > 4) drag.moved = true; hmView.x = drag.vx + ev.clientX - drag.x; hmView.y = drag.vy + ev.clientY - drag.y; hmApplyView(); } });
    box.addEventListener('pointerup', (ev) => { const d = drag; drag = null; box.style.cursor = '';
      if (d && !d.moved && hmCalMode) { const c = hmCity(), bb = box.getBoundingClientRect(), u = (ev.clientX - bb.left - hmView.x) / (bb.width * hmView.s), v = (ev.clientY - bb.top - hmView.y) / (bb.height * hmView.s), p = (m.pad || 0) / 100;
        const tx = (u - p) / (1 - 2 * p) * m.size, ty = (1 - (v - p) / (1 - 2 * p)) * m.size; if (c && tx > 5 && ty > 5) { h.ux = +(+c.city_x / tx).toFixed(4); h.uy = +(+c.city_y / ty).toFixed(4); }
        hmCalMode = false; re(); }
      else if (d && !d.moved && h.cpath && hmTpPts.length) { const bb = box.getBoundingClientRect(), u = (ev.clientX - bb.left - hmView.x) / (bb.width * hmView.s), v = (ev.clientY - bb.top - hmView.y) / (bb.height * hmView.s);   // TP-Station antippen → ausblenden
        const q = hmTpPts.map((p, i) => ({ p, i, d: Math.hypot(p.u - u, p.v - v) })).sort((a, b) => a.d - b.d)[0];
        if (q && q.d < .012 / hmView.s) UI.confirm(UI.t('Er verschwindet von der Karte, die Kämpfe bleiben.', 'It disappears from the map, the battles stay.'), { title: UI.t(`Teleport ${q.i + 1} (${q.p.k}) ausblenden?`, `Hide teleport ${q.i + 1} (${q.p.k})?`), ok: UI.t('Ausblenden', 'Hide'), cancel: UI.t('Abbrechen', 'Cancel'), danger: false }).then(ok => { if (!ok) return; h.tpHide = [...new Set([...(h.tpHide || []), q.p.k])]; savePassive(); renderKampf(); }); }
      else if (d && !d.moved && !hmCalMode && ev.target.closest('#hmBox') && !ev.target.closest('button,[data-hmmark],[data-hmcutbar]')) { const bb = box.getBoundingClientRect(), u = (ev.clientX - bb.left - hmView.x) / (bb.width * hmView.s), v = (ev.clientY - bb.top - hmView.y) / (bb.height * hmView.s), z = hmRawZ(m, u, v);   // Zone antippen → nur diese Zone
        const cs = hmCutSet(h, m); if (z < 0 || (cs && cs.has(z))) return; h.cut = 'z:' + z; cutGo(); } });
    }
    { const fk = [hmAcc(h), h.map, h.mode, h.src].join('|'); if (hmFitK !== fk && !h.lock && h.iso == null && !h.cut && !h.fight) { const P = hmState(st).all.filter(q => q.mine); if (P.length) { hmFitK = fk; const pc = (k, f) => { const L = P.map(q => q[k]).sort((x, y) => x - y); return L[Math.floor((L.length - 1) * f)]; }, bx = (a, b) => { const c = (a + b) / 2, w = Math.max(.5, (b - a) * 1.25) / 2; return [Math.max(0, c - w), Math.min(1, c + w)]; }; const [a, c] = bx(pc('u', .01), pc('u', .99)), [b, d] = bx(pc('v', .01), pc('v', .99)); if (c - a < .9 || d - b < .9) hmZoomTo(a, b, c, d); } } }
    el.querySelectorAll('[data-hmz]').forEach(b => b.onclick = async () => { const k = b.dataset.hmz, W = box.clientWidth; if (h.lock && ['in', 'out', 'fit', 'reset'].includes(k)) return;
      if (k === 'in' || k === 'out') { const s0 = hmView.s, s1 = Math.min(10, Math.max(1, s0 * (k === 'in' ? 1.5 : 1 / 1.5))); hmView.x = W / 2 - (W / 2 - hmView.x) * s1 / s0; hmView.y = W / 2 - (W / 2 - hmView.y) * s1 / s0; hmView.s = s1; hmApplyView(); }
      else if (k === 'reset') { hmView = { s: 1, x: 0, y: 0 }; hmApplyView(); }
      else if (k === 'fit') { let a = 1, b = 1, c = 0, d = 0, n = 0; for (const q of hmState(st).dotsM) if (q.mine) { n++; a = Math.min(a, q.u); b = Math.min(b, q.v); c = Math.max(c, q.u); d = Math.max(d, q.v); } if (n) hmZoomTo(a, b, c, d); }
      else if (k === 'full') { const w = $('battlesView'); try { if (document.fullscreenElement) await document.exitFullscreen(); else { await w.requestFullscreen(); setTimeout(() => $('hmWrap')?.scrollIntoView({ block: 'start' }), 150); } } catch {} setTimeout(hmApplyView, 250); }
      else if (k === 'vid') { if (b.dataset.busy) return; b.dataset.busy = 1; b.textContent = '⏺'; try { await hmRecord(st); } catch (e) { console.warn(e); } delete b.dataset.busy; b.textContent = '🎬'; }
      else if (k === 'png') { try { const S = hmState(st), img = box.querySelector('img'), Wb = box.clientWidth, P = 2048, o = document.createElement('canvas'); o.width = o.height = P; const c = o.getContext('2d');
          const sx = -hmView.x / (Wb * hmView.s), sy = -hmView.y / (Wb * hmView.s), sw = 1 / hmView.s;   // Ausschnitt wie gerade gezoomt
          c.fillStyle = '#07090f'; c.fillRect(0, 0, P, P);
          if (img?.complete && img.naturalWidth) { const b = hmCutBox(S.h, S.m) || [0, 0, 1, 1]; c.drawImage(img, (b[0] - sx) / sw * P, (b[1] - sy) / sw * P, (b[2] - b[0]) / sw * P, (b[3] - b[1]) / sw * P); }
          const tmp = document.createElement('canvas'); tmp.width = tmp.height = 1600; const tc = tmp.getContext('2d'), mk = hmMask(S.h, S.m), ht = hmHeat(S); if (mk) tc.drawImage(mk, 0, 0, 1600, 1600); if (ht) { tc.imageSmoothingEnabled = true; tc.drawImage(ht, 0, 0, 1600, 1600); }
          c.drawImage(tmp, sx * 1600, sy * 1600, sw * 1600, sw * 1600, 0, 0, P, P);
          const map = (u, v) => [(u - sx) / sw * P, (v - sy) / sw * P]; hmPaintDots(c, P, S, map);
          if (h.zm && h.pngMk) S.zs.forEach(z => { const [x, y] = map(z.mu, z.mv), title = hmZName(h, m, z.z), l2 = h.src === 'barb' || h.src === 'fort' ? `${h.src === 'barb' ? 'Barbaren' : 'Forts'} ${fmt(z.n)}` : `KP ${short(z.kp)} · Trade ${hmTradeTxt(z.trade)} · Deads ${short(z.dead)}`, l3 = 'ab ' + hmWhen(z.first);
            c.font = 'bold 26px system-ui,sans-serif'; const w1 = c.measureText(title).width; c.font = '20px system-ui,sans-serif'; const w = Math.max(w1, c.measureText(l2).width, c.measureText(l3).width) + 24;
            c.fillStyle = 'rgba(7,9,15,.9)'; c.strokeStyle = '#facc15'; c.lineWidth = 2; c.beginPath(); c.roundRect(x + 14, y - 44, w, 88, 12); c.fill(); c.stroke();
            c.fillStyle = '#fcd34d'; c.font = 'bold 26px system-ui,sans-serif'; c.fillText(title, x + 26, y - 14); c.fillStyle = '#e2e8f0'; c.font = '20px system-ui,sans-serif'; c.fillText(l2, x + 26, y + 12); c.fillStyle = '#94a3b8'; c.fillText(l3, x + 26, y + 34); });
          const a = document.createElement('a'); a.download = 'heatmap.png'; a.href = o.toDataURL('image/png'); a.click(); } catch (e) { console.warn(e); } }
    });
    const tip = $('hmTip'); if (first) {
    let mv = null; const tipGo = () => { const ev = mv; mv = null; if (!ev || !box.isConnected) return; if (drag || hmCalMode || ev.target.closest('[data-hmmark],button')) { tip.classList.add('hidden'); return; } const bb = box.getBoundingClientRect(), u = (ev.clientX - bb.left - hmView.x) / (bb.width * hmView.s), v = (ev.clientY - bb.top - hmView.y) / (bb.height * hmView.s);
      const TS = hmLast?.S || hmState(st), L = TS.dotsM, B = TS.B, R = .012 / Math.sqrt(hmView.s), N = 80; if (B._tgL !== L) { const M = new Map(); for (const p of L) { const q = Math.floor(p.u * N) * 1000 + Math.floor(p.v * N); (M.get(q) || M.set(q, []).get(q)).push(p); } B._tg = M; B._tgL = L; }   // Punkte in Kacheln einsortiert → nur die Nachbarschaft der Maus prüfen
      const near = [], cu = Math.floor(u * N), cv = Math.floor(v * N); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of B._tg.get((cu + a) * 1000 + cv + b) || []) if (Math.hypot(p.u - u, p.v - v) < R) near.push(p); near.sort((a, b) => a.t - b.t);
      if (!near.length) { tip.classList.add('hidden'); return; }
      const kp = near.reduce((s, p) => s + (p.kp ?? hmKP(p.r)), 0), en = [...new Set(near.map(p => p.r.enemy_name).filter(Boolean))].slice(0, 3), who = [...new Set(near.map(p => p.mine ? (kbIdName(p.r.player_id) || p.r.self_name || 'Du') + ' · ' + p.r.player_id : hmMates?.[p.fi]?.name).filter(Boolean))];
      tip.innerHTML = `${h.src !== 'barb' && h.src !== 'fort' ? `⚔️ ${near.length} · 🏆 ${short(kp)}` : (h.src === 'barb' ? '🪓 ' : '👹 ') + near.length}<br><span class="text-slate-400">X ${Math.round(hmTile(near[0].r.pos_x, 'x'))} · Y ${Math.round(hmTile(near[0].r.pos_y, 'y'))} · ${hmWhen(near[near.length - 1].t)}</span>${en.length ? `<br><span class="text-red-200" translate="no">${en.map(esc).join(', ')}</span>` : ''}${who.length ? `<br><span class="text-cyan-200" translate="no">${who.map(esc).join(', ')}</span>` : ''}${(() => { const P = [...new Set(near.filter(p => p.pil).map(p => kbIdName(p.r.pilot_gov) || p.r.pilot_name || String(p.r.pilot_gov)))].slice(0, 2); return P.length ? `<br><span class="text-yellow-200">🕹️ <span translate="no">${P.map(esc).join(', ')}</span></span>` : ''; })()}`;
      tip.style.left = Math.min(bb.width - 190, ev.clientX - bb.left + 12) + 'px'; tip.style.top = (ev.clientY - bb.top + 12) + 'px'; tip.classList.remove('hidden'); };
    box.addEventListener('mousemove', (ev) => { const go = !mv; mv = ev; if (go) requestAnimationFrame(tipGo); });
    box.addEventListener('mouseleave', () => tip.classList.add('hidden'));
    }
    if (!window._hmRs) { window._hmRs = true; window.addEventListener('resize', () => hmApplyView()); }
    // Design + Ausschnitt
    el.querySelectorAll('[data-hmdsopen]').forEach(b => b.onclick = () => { h.dsOpen = !h.dsOpen; savePassive(); re(); });
    el.querySelectorAll('[data-hmds]').forEach(b => b.onclick = () => { h.style = b.dataset.hmds; savePassive(); re(); });
    el.querySelectorAll('[data-hmdsnames]').forEach(x => x.onchange = () => { h.dsNames = x.checked; savePassive(); re(); });
    el.querySelectorAll('[data-hmcut]').forEach(x => x.onchange = () => { h.cut = x.value || ''; cutGo(); });
    el.querySelectorAll('[data-hmcutx]').forEach(b => b.onclick = () => { h.cut = ''; cutGo(); });
    el.querySelectorAll('[data-hmcutfull]').forEach(b => b.onclick = async () => { const f = $('hmFrame'); try { if (document.fullscreenElement) await document.exitFullscreen(); else await f.requestFullscreen(); } catch {} });
    if (!window._hmFs2) { window._hmFs2 = true; document.addEventListener('fullscreenchange', () => setTimeout(() => { const s2 = kbSt(), h2 = s2.heat; if (h2 && $('hmBox') && hmCutView(h2, hmMap(h2))) return; hmApplyView(); }, 120)); }
    hmApplyStyle(st); if (h.dsOpen) hmThumbs(hmMap(h));
  }

  // ================= Detailansicht eines Kampfes (Ausrüstung, Skills, Rüstung – du und Gegner) =================
  var kdCache = {}, kdCur = null, kdChart = null;
  var KD_SLOTS = ['', 'Waffe', 'Helm', 'Brust', 'Handschuhe', 'Beine', 'Stiefel', 'Zubehör', 'Zubehör'];
  var KD_SLOT_ICON = ['', '⚔️', '⛑️', '🛡️', '🧤', '👖', '👢', '💍', '💍'];
  function kdLang() { try { return window.I18N?.lang?.() === 'en' ? 0 : 1; } catch { return 1; } }
  function kdNm(en, de, fb) { const l = kdLang(); const v = (l ? de : en) || en || de; return v ? esc(v) : esc(fb); }
  // Klick auf einen Kampf → darunter klappen Ausrüstung, Skills, Rüstung und alle Werte auf
  async function kdToggle(btn, mail, opp) {
    const tr = btn.closest('tr'), key = mail + '|' + opp; if (!tr) { kdOpen(mail, opp); return; }
    const nx = tr.nextElementSibling; if (nx && nx.dataset.kdexp === key) { try { nx.querySelector('canvas')?._ch?.destroy(); } catch {} nx.remove(); btn.setAttribute('aria-pressed', 'false'); return; }
    const row = (kbRows || []).find(r => String(r.mail_id) === mail && String(r.opponent_id) === opp) || {}, exp = document.createElement('tr'), cid = 'kdc' + Math.random().toString(36).slice(2, 8);
    exp.dataset.kdexp = key; exp.innerHTML = `<td colspan="99" class="p-0"><div class="m-2 rounded-xl border border-gold-500/30 bg-ink-950/80 p-3 sm:p-4 text-left whitespace-normal"></div></td>`; tr.after(exp); btn.setAttribute('aria-pressed', 'true');
    const box = exp.querySelector('div'), paint = () => { box.innerHTML = kdBody(row, kdCache[key], kdCache[key] === undefined, cid); kdChartOn($(cid), kdCache[key]); };
    paint(); if (kdCache[key] !== undefined) return;
    try { const db = RokAuth?.db?.(); if (!db) throw new Error('offline'); const { data, error } = await db.from('rok_battles').select('detail').eq('mail_id', mail).eq('opponent_id', opp).maybeSingle(); if (error) throw error; kdCache[key] = data?.detail || null; }
    catch (e) { kdCache[key] = { err: /detail/i.test(e?.message || '') ? 'col' : (e?.message || String(e)) }; }
    if (exp.isConnected) paint();
  }
  async function kdOpen(mail, opp) {   // ganzer Bericht: angeklickter Kampf oben, die anderen Gegner darunter
    kdCur = { mail, opp };
    const rows = (kbRows || []).filter(r => String(r.mail_id) === mail).sort((a, b) => (String(b.opponent_id) === opp) - (String(a.opponent_id) === opp) || (+b.kill_points || 0) - (+a.kill_points || 0));
    if (!rows.length) rows.push({ mail_id: mail, opponent_id: opp });
    const need = rows.filter(r => kdCache[mail + '|' + r.opponent_id] === undefined);
    kdRender(rows, !!need.length);
    if (!need.length) return;
    try { const db = RokAuth?.db?.(); if (!db) throw new Error('offline'); const { data, error } = await db.from('rok_battles').select('opponent_id,detail').eq('mail_id', mail); if (error) throw error;
      rows.forEach(r => { kdCache[mail + '|' + r.opponent_id] = (data || []).find(x => String(x.opponent_id) === String(r.opponent_id))?.detail || null; }); }
    catch (e) { const err = { err: /detail/i.test(e?.message || '') ? 'col' : (e?.message || String(e)) }; rows.forEach(r => { kdCache[mail + '|' + r.opponent_id] = err; }); }
    if (kdCur && kdCur.mail === mail) kdRender(rows, false);
  }

  function kdClose() { kdCur = null; (kdChart || []).forEach(c => { try { c?.destroy(); } catch {} }); kdChart = null; $('kdModal')?.remove(); document.body.style.overflow = ''; }
  window.addEventListener('langchange', () => { if (kdCur) kdOpen(kdCur.mail, kdCur.opp); });
  function kdBuffSum(arm) {   // alle Rüstungswerte zusammengezählt
    const m = new Map();
    (arm || []).forEach(a => (a[5] || []).forEach(b => { const o = m.get(b[0]) || { v: 0, en: b[2], de: b[3] }; o.v += +b[1] || 0; m.set(b[0], o); }));
    return [...m.entries()].sort((a, b) => b[1].v - a[1].v);
  }
  function kdExpIdx(h) { const L = h?.sk || []; if (L.length < 5) return -1; let k = -1; L.forEach((s, i) => { if (k < 0 || +s[1] < +L[k][1]) k = i; }); return +L[k][1] <= 1 ? k : -1; }   // 5. Skill mit Stufe 1 = Expertise
  function kdExp(h) { return kdExpIdx(h) >= 0; }
  function kdSkills(h) { const k = kdExpIdx(h); return (h?.sk || []).filter((_, i) => i !== k); }
  function kdHero(h, main) {
    if (!h) return '';
    const sk = kdSkills(h).map(s => `<span class="w-10 h-10 grid place-items-center rounded-lg border-2 ${+s[1] >= 5 ? 'border-gold-500/70 bg-gold-500/10 text-gold-200' : 'border-ink-600 bg-ink-900 text-slate-300'} text-lg font-bold tabular-nums" title="${esc(s[2] || s[3] || 'Skill ' + s[0])}">${esc(s[1] ?? '–')}</span>`).join('');
    const ic = hmIconId(h.n?.[0]), expd = kdExp(h), expDir = expd ? 'comanderexpertise' : 'comander';
    return `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 mb-2 flex gap-3"><div class="shrink-0">${hmHeroImg(h.n?.[0], 'w-16 h-16 rounded-xl', expd)}</div><div class="min-w-0 flex-1">
      <div class="flex items-center justify-between gap-2"><div class="font-semibold text-slate-100"><span>${main ? 'Hauptkommandant' : 'Nebenkommandant'}</span>: <span translate="no" class="text-gold-200">${kdNm(h.n?.[0], h.n?.[1], '#' + h.id)}</span></div>
      <div class="text-[11px] text-slate-400 whitespace-nowrap"><span>Lv</span> ${esc(h.lv ?? '–')} · ${'★'.repeat(Math.min(+h.st || 0, 6))}${h.aw ? ' · <span class="text-sky-300">erweckt</span>' : ''}</div></div>
      <div class="mt-2 flex flex-wrap gap-1.5">${sk}</div></div></div>`;
  }
  function kdGearImg(en, fb) { const slug = String(en || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    if (!slug) return `<span class="w-9 text-center">${fb}</span>`;
    return `<img src="/icons/gear/${slug}.webp" data-alt="${slug}" data-try="0" alt="" class="w-9 h-9 rounded-lg object-contain bg-ink-900 border border-ink-700 shrink-0" loading="lazy" onerror="const t=+this.dataset.try,s=['_purple','_blue','_grey'];if(t<3){this.dataset.try=t+1;this.src='/icons/gear/'+this.dataset.alt+s[t]+'.webp'}else{this.replaceWith(Object.assign(document.createElement('span'),{className:'w-9 text-center',textContent:'${fb}'}))}">`; }
  function kdSide(sd, title, col, tt) {
    if (!sd) return `<div class="text-sm text-slate-500">Keine Daten.</div>`;
    const gear = (sd.gear || []).map(g => `<div class="flex items-center gap-2 py-1 border-b border-ink-800/60 last:border-0">${kdGearImg(g[3], KD_SLOT_ICON[g[0]] || '•')}<span class="text-[10px] text-slate-500 w-20 shrink-0">${esc(KD_SLOTS[g[0]] || g[0])}</span><span translate="no" class="text-slate-100 flex-1">${kdNm(g[3], g[4], '#' + g[1])}</span>${g[2] ? `<span class="text-[10px] tabular-nums rounded px-1 border border-ink-600 text-slate-400" title="Zusatzwert aus dem Bericht (vermutlich kritische Werte / Erweckung)">${esc(g[2])}</span>` : ''}</div>`).join('');
    const arm = (sd.arm || []).map(a => `<div class="py-1.5 border-b border-ink-800/60 last:border-0"><div class="flex flex-wrap items-center gap-1"><span translate="no" class="text-slate-100 font-medium">${kdNm(a[2], a[3], '#' + a[1])}</span>${(a[4] || []).map(x => `<span translate="no" class="rounded-md bg-violet-500/15 border border-violet-500/40 text-violet-200 px-1.5 py-0.5 text-[10px]">${kdNm(x[1], x[2], '#' + x[0])}</span>`).join('')}</div>
      <div class="text-[11px] text-slate-400 mt-0.5">${(a[5] || []).map(b => `<span translate="no">${kdNm(b[2], b[3], '#' + b[0])}</span> <b class="text-emerald-300 tabular-nums">+${dec((+b[1] || 0) * 100, 1)} %</b>`).join(' · ')}</div></div>`).join('');
    const sum = kdBuffSum(sd.arm).map(([id, o]) => `<span class="inline-flex gap-1 rounded-md border border-ink-600 px-1.5 py-0.5 text-[10px]"><span translate="no">${kdNm(o.en, o.de, '#' + id)}</span> <b class="text-emerald-300 tabular-nums">+${dec(o.v * 100, 1)} %</b></span>`).join(' ');
    return `<div class="min-w-0">
      <div class="flex items-baseline gap-2 mb-2"><h3 class="font-display text-lg" style="color:${col}">${title}</h3>${kbTTChip(tt, true)}<span class="text-sm text-slate-200" translate="no">${sd.abbr ? `[${esc(sd.abbr)}] ` : ''}${esc(sd.name || '–')}</span>${sd.city ? `<span class="text-[11px] text-slate-500"><span>Rathaus</span> ${esc(sd.city)}</span>` : ''}</div>
      ${kdHero(sd.h1, true)}${kdHero(sd.h2, false)}
      ${sd.gear || sd.arm ? `<div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3 mb-2"><div class="text-[11px] uppercase tracking-wider text-slate-400 mb-1">Ausrüstung</div>${gear || '<div class="text-[11px] text-slate-500">Keine Ausrüstung im Bericht.</div>'}</div>
      <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-[11px] uppercase tracking-wider text-slate-400 mb-1">Rüstung &amp; Inschriften</div>${arm || '<div class="text-[11px] text-slate-500">Keine Rüstung im Bericht.</div>'}
        ${sum ? `<div class="mt-2 pt-2 border-t border-ink-700"><div class="text-[10px] text-slate-500 mb-1">Rüstung gesamt</div><div class="flex flex-wrap gap-1">${sum}</div></div>` : ''}</div>` : ''}</div>`;   // ohne gespeichertes Gear: Kästen weglassen
  }
  function kdStats(d, row) {
    const o = d.own || {}, p = d.opp || {}, ab = v => Math.abs(+v || 0);
    const line = (l, a, b, good, fmtf) => { const f = fmtf || fmt; const x = +a || 0, y = +b || 0;
      const wa = x === y ? null : good === 1 ? x > y : good === -1 ? x < y : null;
      return `<tr class="border-b border-ink-800/60"><td class="py-1.5 px-2 text-slate-300">${l}</td><td class="py-1.5 px-2 text-right tabular-nums ${wa === true ? 'text-emerald-300' : wa === false ? 'text-red-300' : 'text-slate-200'}">${a == null ? '–' : f(a)}</td><td class="py-1.5 px-2 text-right tabular-nums ${wa === false ? 'text-emerald-300' : wa === true ? 'text-red-300' : 'text-slate-200'}">${b == null ? '–' : f(b)}</td></tr>`; };
    const pct = (a, t) => t ? dec(a / t * 100, 0) + ' %' : '–';
    // Schaden, den eine Seite verursacht hat = Machtverlust der anderen Seite (aufgeteilt in Skills und Normalangriff)
    const dealtMe = ab(p.Power), dealtEn = ab(o.Power);
    const bar = (sk, at, tot, c) => tot ? `<div class="flex h-2 rounded overflow-hidden bg-ink-800 mt-1"><div style="width:${sk / tot * 100}%;background:${c}"></div><div style="width:${at / tot * 100}%;background:#64748b"></div></div>` : '';
    return `<div class="overflow-x-auto rounded-lg border border-ink-700"><table class="w-full text-xs"><thead class="text-[10px] uppercase tracking-wider text-slate-400"><tr class="border-b border-ink-700"><th class="py-2 px-2 text-left font-medium">Wert</th><th class="py-2 px-2 text-right font-medium text-gold-300">Du</th><th class="py-2 px-2 text-right font-medium text-red-300">Gegner</th></tr></thead><tbody>
      ${line('Truppen zu Beginn', o.InitMax, p.InitMax, 0)}
      ${line('Übrig am Ende', o.Cnt, p.Cnt, 0)}
      ${line('Verwundet', o.Hurt, p.Hurt, -1)}
      ${line('Schwer verwundet', o.BadHurt, p.BadHurt, -1)}
      ${line('Tote', o.Death, p.Death, -1)}
      ${line('Heilung', o.Healing, p.Healing, 1)}
      ${line('Kill Points', o.KillScore, p.KillScore, 1)}
      ${line('Power verloren', ab(o.Power), ab(p.Power), -1)}
      ${line('… durch Skills', ab(o.SkillPower), ab(p.SkillPower), -1)}
      ${line('… durch Normalangriffe', ab(o.AtkPower), ab(p.AtkPower), -1)}
      </tbody></table></div>
      <div class="grid sm:grid-cols-2 gap-2 mt-3">
        <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-[11px] text-slate-400">Dein Schaden (Power beim Gegner)</div><div class="text-lg font-semibold text-gold-300 tabular-nums">${short(dealtMe)}</div>
          <div class="text-[11px] text-slate-400"><span>Skills</span> <b class="text-gold-200">${pct(ab(p.SkillPower), dealtMe)}</b> · <span>Normalangriff</span> <b>${pct(ab(p.AtkPower), dealtMe)}</b></div>${bar(ab(p.SkillPower), ab(p.AtkPower), dealtMe, '#f5c542')}</div>
        <div class="rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div class="text-[11px] text-slate-400">Schaden des Gegners (deine Power)</div><div class="text-lg font-semibold text-red-300 tabular-nums">${short(dealtEn)}</div>
          <div class="text-[11px] text-slate-400"><span>Skills</span> <b class="text-red-200">${pct(ab(o.SkillPower), dealtEn)}</b> · <span>Normalangriff</span> <b>${pct(ab(o.AtkPower), dealtEn)}</b></div>${bar(ab(o.SkillPower), ab(o.AtkPower), dealtEn, '#f87171')}</div>
      </div>`;
  }
  function kdRender(rows, loading) {
    let m = $('kdModal');
    if (!m) { m = document.createElement('div'); m.id = 'kdModal'; m.className = 'fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6'; document.body.appendChild(m); document.body.style.overflow = 'hidden';
      m.addEventListener('click', (ev) => { if (ev.target === m || ev.target.closest('[data-kdclose]')) kdClose(); });
      document.addEventListener('keydown', function esc_(ev) { if (ev.key === 'Escape') { kdClose(); document.removeEventListener('keydown', esc_); } }); }
    const r0 = rows[0], t = r0.battle_start ? new Date(r0.battle_start).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '', en = (r) => `${r.enemy_alliance ? `[${esc(r.enemy_alliance)}] ` : ''}${esc(r.enemy_name || '')}`;
    const tot = rows.reduce((a, r) => a + (+r.kill_points || 0), 0);
    const parts = rows.map((r, i) => { const d = kdCache[r.mail_id + '|' + r.opponent_id];
      return `<section class="${i ? 'mt-6 pt-5 border-t-2 border-gold-500/30' : ''}">
        ${rows.length > 1 ? `<div class="flex flex-wrap items-baseline gap-2 mb-3"><span class="rounded-lg bg-gold-500/15 border border-gold-500/40 text-gold-200 px-2 py-0.5 text-xs font-bold tabular-nums">${i + 1} / ${rows.length}</span><span class="text-sm text-slate-300"><span>gegen</span> <b translate="no" class="text-red-200">${en(r)}</b></span><span class="text-xs text-gold-300 tabular-nums">🏆 ${short(+r.kill_points || 0)}</span></div>` : ''}
        ${kdBody(r, d, loading && d === undefined, 'kdChart' + i)}</section>`; }).join('');
    m.innerHTML = `<div class="panel rounded-2xl p-4 sm:p-6 max-w-6xl mx-auto">
      <div class="flex items-start justify-between gap-3 mb-4"><div><h2 class="font-display text-xl text-gold-300">⚔️ Kampfdetails</h2>
        <div class="text-xs text-slate-400 mt-0.5"><span translate="no">${esc(r0.self_name || '')}</span> <span>gegen</span> <span translate="no" class="text-red-200">${en(r0)}</span>${rows.length > 1 ? ` <span>und</span> ${rows.length - 1} <span>weitere</span> · 🏆 ${short(tot)}` : ''}${t ? ' · ' + esc(t) : ''}</div></div>
        <button type="button" data-kdclose class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-sm">✕ <span>Schließen</span></button></div>${parts}</div>`;
    (kdChart || []).forEach(c => { try { c?.destroy(); } catch {} }); kdChart = rows.map((r, i) => kdChartOn($('kdChart' + i), kdCache[r.mail_id + '|' + r.opponent_id]));
  }
  function kdBody(row, d, loading, cid) {
    if (loading) return '<div class="py-10 text-center text-sm text-slate-400">Lade Details …</div>';
    if (d && d.err === 'col') return '<div class="py-8 text-center text-sm text-amber-200">Die Spalte „detail“ fehlt noch in Supabase. Bitte zuerst das neue SQL ausführen.</div>';
    if (d && d.err) return `<div class="py-8 text-center text-sm text-red-300">${esc(d.err)}</div>`;
    if (!d) return '<div class="py-8 text-center text-sm text-slate-400">Für diesen Kampf gibt es noch keine Details. Der neue Uploader liest alle Berichte auf dem PC einmal neu ein – danach sind sie da.</div>';
    return `<div class="grid lg:grid-cols-2 gap-4 mb-4">${kdSide(d.self, 'Du', '#f5c542', kbTT(row, 'self'))}${kdSide(d.enemy, 'Gegner', '#f87171', kbTT(row, 'enemy'))}</div>
      <h3 class="font-display text-lg text-gold-300 mb-2">📊 Kampfwerte</h3>${kdStats(d, row)}
      ${(d.samples || []).length > 2 ? `<h3 class="font-display text-lg text-gold-300 mt-4 mb-1">📉 Deine Truppen im Kampfverlauf</h3><div class="text-[11px] text-slate-500 mb-2">${d.fights > 1 ? `<span>Ganzer Bericht mit</span> ${fmt(d.fights)} <span>Gegnern</span> · ` : ''}<span>Rote Punkte = Zeit gegen diesen Gegner.</span></div><div class="h-48"><canvas id="${cid}"></canvas></div>` : ''}`;
  }
  function kdChartOn(c, d) {
    if (!c || !window.Chart || !d?.samples) return null;
    const t0 = d.t0, t1 = d.t0 != null && d.ticks != null ? d.t0 + d.ticks : null;
    const ch = new Chart(c, { type: 'line', data: { labels: d.samples.map(s => s[0] - d.samples[0][0] + ' s'), datasets: [
      { label: 'Truppen', data: d.samples.map(s => s[1]), borderColor: '#f5c542', backgroundColor: '#f5c54222', fill: true, tension: .25, pointRadius: d.samples.map(s => t0 != null && s[0] >= t0 && s[0] <= t1 ? 3 : 0), pointBackgroundColor: '#f87171', borderWidth: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (x) => fmt(x.raw) } } },
        scales: { y: { ticks: { callback: (v) => short(v), color: '#8796ab' }, grid: { color: 'rgba(148,163,184,.08)' } }, x: { ticks: { maxTicksLimit: 10, color: '#8796ab' }, grid: { display: false } } } } });
    c._ch = ch; return ch;
  }
  R.viewHooks.battles = () => renderKampf();
  if (R.view === 'battles') renderKampf();
};
