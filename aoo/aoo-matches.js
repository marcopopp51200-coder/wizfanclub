// Wiz fan Club – AOO Teil „Matches“: Kingdom Ark & Other Games: Auswertungen, Hochladen, Testmodus
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

  // =====================================================================
  //  ⚔️ Matches: Lolis Berichte + Replay-Auswertungen (aoo-matches.json) + Aufnahmen
  // =====================================================================
  let mLay = { bld: true, ff: true, bf: false, st: false, city: false, ark: true, gath: false, rss: false }, mT = [0, 60], mRoute = '';
  const mTmax = (M) => { let mx = 1; ['ff', 'bf'].forEach((k) => Object.values(M[k] || {}).forEach((L) => L.forEach((r) => { if (r[2] > mx) mx = r[2]; }))); return mx + 1; };
  let mList = null, mErr = false, mLoading = false, selM = '', mTab = 'over', mSort = 'pts', mAl = '', mPl = '', mQ = '';
  let mDb = [], mNoTable = false, mUp = null, EQN = null;
  const HNEW = { 623: 'Prime Julius Caesar', 624: 'Prime Cleopatra VII' };
  function fixNames(M) {
    const h = (v) => (HNEW[v] ? HNEW[v] : v), pr = (s) => (/\b62[34]\b/.test(String(s || '')) ? String(s).replace(/(^|; | \+ )(62[34])(?= \+|$| \(| \d+x|;)/g, (a, p, n) => p + HNEW[n]) : s);
    try {
      if (M.x) { if (M.x.cn) M.x.cn = M.x.cn.map(h); (M.x.speed || []).forEach((r) => { r[1] = h(r[1]); r[2] = h(r[2]); }); ((M.x.mid || {}).fights || []).forEach((f) => (f.aoe || []).forEach((r) => { r[1] = h(r[1]); }));
        Object.keys(M.x.roles || {}).forEach((k) => { const q = k.split('|'); if (HNEW[q[1]]) { M.x.roles[q[0] + '|' + HNEW[q[1]]] = M.x.roles[k]; delete M.x.roles[k]; } }); }
      const dr = (M.ev || []).filter((e) => isDrop(e[2])).map((e) => String(e[0])); if (dr.length) M.ev = M.ev.filter((e) => !(isAppear(e[2]) && dr.includes(String(e[0]))));
      (M.rep || []).forEach((r) => { r[5] = h(r[5]); r[7] = h(r[7]); }); (M.mar || []).forEach((r) => { r[3] = h(r[3]); r[5] = h(r[5]); }); (M.bev || []).forEach((r) => { r[7] = pr(r[7]); });
      (M.cmd || []).forEach((c) => { c[2] = pr(c[2]); if (typeof c[4] === 'string') c[4] = c[4].replace(/^(62[34])(?=:)/gm, (a) => HNEW[a]); (c[7] || []).forEach((q) => { q[0] = pr(q[0]); }); });
    } catch (e) { /* egal */ }
    return M;
  }
  function loadMatches() {
    if (mLoading) return; mLoading = true; mErr = false;
    const a = kdFile('matches').then((d) => (d && d.matches) || []).catch(() => []);
    const b = (async () => { const sb = db(); if (!sb || !KD) return []; try { const r = await sb.from('aoo_matches').select('id,kind,title,data,created_by,created_at').eq('kingdom', +KD).order('created_at', { ascending: false }); if (r.error) { if (/aoo_matches|42P01|does not exist|schema cache/i.test(r.error.message || '')) mNoTable = true; return []; } return r.data || []; } catch (e) { return []; } })();
    Promise.all([a, b]).then(([st0, rows]) => {
      mDb = rows; const L = rows.map((r) => { const o = Object.assign({}, r.data, { id: r.id, kind: r.kind || 'watched', dbBy: r.created_by }); if (o.x && !(o.x.v >= 2)) { delete o.x; o.xOld = true; } return o; });
      st0.forEach((m) => { if (!L.some((x) => x.id === m.id)) L.push(Object.assign({ kind: 'watched' }, m, { stat: true })); });
      const dk = (M) => { const a = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(String(M.date || '')), b = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(M.date || '')); return (a ? a[3] + a[2].padStart(2, '0') + a[1].padStart(2, '0') : b ? b[1] + b[2] + b[3] : '0') + '|' + String(M.from || ''); };
      mList = L.map(fixNames).sort((a, b) => dk(b).localeCompare(dk(a)));
    }).catch(() => { mErr = true; mList = []; }).finally(() => { mLoading = false; if (sub === 'matches') render(); });
    if (!EQN) fetch('/equipment.json').then((r) => r.json()).then((d) => { EQN = {}; (d.equipment || []).forEach((e) => { EQN[e.name_de] = e.name_en; EQN[e.name_en] = e.name_en; EQS[e.name_de] = EQS[e.name_en] = e.slot_id; }); if (sub === 'matches') render(); }).catch(() => { EQN = {}; });
  }
  const gearSlug = (n) => { const en = (EQN && EQN[n]) || n; return String(en || '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); };
  const gearDia = (n) => `<div class="aoo-dia" title="${esc(n)}"><img src="/icons/gear/${esc(gearSlug(n))}.webp" alt="" loading="lazy" data-n="${esc(n)}" onerror="aooGearErr(this)"></div>`;
  // Fehlt ein Bild: erst andere Farben versuchen (_purple/_blue/_green), sonst ein Zeichen für den Ausrüstungs-Platz
  let EQS = {}; const SLOTI = { 1: '⚔️', 2: '🪖', 3: '🦺', 4: '🧤', 5: '👖', 6: '👢', 7: '💍' };
  window.aooGearErr = (im) => { const T_ = ['_purple', '_blue', '_green'], k = +(im.dataset.f || 0); if (k < T_.length) { im.dataset.f = k + 1; im.src = im.src.replace(/(_purple|_blue|_green)?\.webp.*$/, T_[k] + '.webp'); return; } const b = document.createElement('span'); b.textContent = SLOTI[EQS[im.dataset.n]] || '•'; b.style.fontSize = '16px'; im.replaceWith(b); };
  // Excel hochladen: SheetJS + Umwandler laden, umrechnen, in Supabase speichern
  const LIVE_JS = '/aoo/aoo-live.js?v=47';   // Versionsnummer bei jedem Update erhöhen (gegen den Browser-Zwischenspeicher)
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
      const rid = KD + '_' + M.id; M.cat = wCat;
      const r = await sb.from('aoo_matches').upsert({ id: rid, kind: 'watched', title: M.title, data: M, kingdom: +KD });
      if (r.error) throw new Error(/aoo_matches|42P01|does not exist|schema cache/i.test(r.error.message || '') ? X.upNoTable : r.error.message);
      mUp = { ok: X.upOk(M.al.map((a) => a.tag).join(' vs ')) }; mList = null; selM = rid; loadMatches();
    } catch (e) { mUp = { err: (e && e.message) || String(e) }; render(); }
  }
  // Ein Match aus den Replay-Dateien lesen und auswerten (ohne zu speichern)
  async function readM(files, id, say) {
    const X = MX(); await loadScript('/aoo/aoo-import.js'); await loadScript('/aoo/aoo-replay.js'); if (!window.AooReplay) throw new Error(X.rpMiss);
    const r = await window.AooReplay.read(files, say); say(X.upCalc); await new Promise((z) => setTimeout(z, 20));
    const M = window.AooImport.convert((n) => (r && r.sheets && r.sheets[n]) || null);
    if (!M.al || M.al.length < 2 || !M.pl.length) throw new Error(X.rpBad);
    M.kind = 'watched'; M.src = 'replay'; if (!M.folder) M.folder = id;
    try { await loadScript('/aoo/aoo-analyze.js'); if (window.AooAnalyze && r.trk) { say(X.upCalc); await new Promise((z) => setTimeout(z, 20)); M.x = window.AooAnalyze.run(M, r.trk, null, { box: st && st.box }) || undefined; if (M.x) delete M.rt;
      if (M.x) (M.cmd || []).forEach((c) => { const pi = M.x.pl.findIndex((p) => p[0] === c[0]); c[5] = []; c[7] = (c[7] || []).filter((pq) => { const rr = M.x.roles[pi + '|' + String(pq[0]).split(' + ')[0]]; return rr === 'r' || rr === 'g'; }); }); } } catch (e) { console.warn('AoO-Analyse', e); }
    return M;
  }
  // 🎬 Einlesen im Replay-Bereich: Replay und Match-Auswertung in einem Schritt speichern. Eigenes Team dabei = Kingdom Ark, sonst Other Games.
  async function rpFull(files, id, say) {
    const sb = db(); if (!sb) throw new Error(MX().upLogin); const M = await readM(files, id, say), row = await window.AooLive.importFiles(files, { db: sb, kd: KD, say });
    const own = ((row.meta && row.meta.al) || []).some((a) => +a.kd === +KD || +a.kd + 1000 === +KD), old = (mList || []).find((m) => String(m.folder) === String(id)); say(MX().upSave);
    const nid = await saveMatch(M, (old && old.cat) || (own ? 'kark' : 'other')); if (!nid) throw new Error((mUp && mUp.err) || MX().upNoTable); mUp = null; RPM.delete(String(id)); mList = null; return row;
  }
  // 🎯 Brücke zum Replay: Werte der Mitte aus der gespeicherten Match-Auswertung, dieselbe Rechnung wie im Reiter „Mitte“
  const RPM = new Map();
  function rpMid(mid) { const k = KD + '|' + mid; const h = RPM.get(String(mid)); if (!h || h.k !== k || Date.now() - h.t > 12e4) RPM.set(String(mid), { k, t: Date.now(), p: rpMid0(mid).catch((e) => { RPM.delete(String(mid)); throw e; }) }); return RPM.get(String(mid)).p; }
  async function rpMid0(mid) {
    let M = (mList || []).find((m) => String(m.folder) === String(mid)); const sb = db();
    if (!M && sb) { const q = await sb.from('aoo_matches').select('id,kind,data').eq('kingdom', +KD).eq('data->>folder', String(mid)).limit(1), r = q.data && q.data[0]; if (r) M = fixNames(Object.assign({}, r.data, { id: r.id, kind: r.kind || 'watched' })); }
    if (!M) { const d = await kdFile('matches').catch(() => null); M = ((d && d.matches) || []).find((m) => String(m.folder) === String(mid)); }
    if (!M || !M.x || !(M.x.v >= 2) || !M.x.mid) return null; const o = [wFi, selM]; selM = M.id;
    try {
      const F_ = M.x.mid.fights || [], SP = arkSpawns(M), near = (f) => { let b = -1; SP.forEach((s, i) => { if (b < 0 || Math.abs(s - f.a) < Math.abs(SP[b] - f.a)) b = i; }); return b; }, agg = (i) => { wFi = i; const A = midAgg(M); return { teams: A.teams, rows: A.rows.map((r) => ({ n: r.n, tag: r.tag, v: r.v })) }; }, AE = SP.length ? arkEng(M) : null, L_ = lives(M), eng = {};
      if (AE) M.al.forEach((a) => { eng[a.tag] = [teamArkSc(AE, a.tag), ...AE.map((_, i) => teamArkSc(AE, a.tag, i))]; }); const inT = (T_) => { const z = {}; Object.keys(T_ || {}).forEach((k) => { z[k] = [T_[k].m, T_[k].p.size, T_[k].tr]; }); return z; };
      return { F: F_.map((f) => [f.a, f.b, near(f)]), all: F_.length ? agg(-1) : null, per: F_.map((_, i) => agg(i)), SP, eng, tr: M.x.mid.tr,
        AE: AE ? AE.map((a) => ({ sp: a.sp, dl: a.dl, call: a.call, min: a.cf.min, spIn: inT(a.spIn), rows: a.rows.map((r) => [r.n, r.tag, r.arr, r.d, r.st, r.sc]) })) : null,
        who: SP.map((sp, i) => { const n = arkCfg(i).snap, a = sp - n * 60, T_ = {}; L_.forEach((l) => { if (l.b < a || l.a > sp) return; for (let t = Math.max(a, l.a); t <= Math.min(sp, l.b); t += 10) { const q = lifeAt(l, t); if (q && inBoxUI(q[0], q[1])) { (T_[l.tag] = T_[l.tag] || new Set()).add(l.n); break; } } }); const z = {}; Object.keys(T_).forEach((k) => { z[k] = [...T_[k]]; }); return { a, b: sp, n, T: z }; }) };
    } finally { [wFi, selM] = o; }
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
    const ids = Object.keys(G), have = new Set();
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
        const M = await readM(G[id], id, (t) => { mUp = { st: pre + t }; render(); });
        mPend.push({ M, id });
        // 🎬 Replay (Karte/Märsche/Ticker) mitspeichern – nur Admin / Ark-Leader; Fehler bremsen den Import nicht
        if (isLead) { try { await loadScript(LIVE_JS); if (window.AooLive) await window.AooLive.importFiles(G[id], { db: sb, kd: KD, say: (t) => { mUp = { st: pre + t }; render(); } }); } catch (e) { bad.push('🎬 Replay: ' + ((e && e.message) || e)); } }
        ok.push(M.al.map((a) => a.tag).join(' vs ') + (M.miss && M.miss.length ? ` ⚠️ ${WX4().miss}: ${M.miss.map((r) => `${r[2]}–${r[3]}`).join(', ')}` : '')); lastId = KD + '_' + M.id; have.add(id);
      } catch (e) { bad.push(`${id}: ${(e && e.message) || e}`); }
    }
    const msg = [ok.length ? X.upOk(ok.join(', ')) : '', skip.length ? X.rpSkip(skip.length) : '', bad.length ? X.rpErr + ' ' + bad.join(' · ') : ''].filter(Boolean).join(' — ');
    mUp = ok.length || skip.length ? { ok: msg, warn: bad.length > 0 } : { err: msg || X.rpBad };
    if (ok.length) mUp = { ok: (lang() === 'de' ? 'Gelesen: ' : 'Read: ') + ok.join(', ') + ' — ' + WX5().prev, warn: bad.length > 0 }; void lastId; render();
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
    layers: 'Ebenen', lBld: 'Gebäude', lFF: 'Feldkämpfe', lBF: 'Gebäudekämpfe', lSt: 'Marsch-Startpunkte', lCity: 'TP-Spots (Start & Obelisk)', lRt: 'Weg', pickPl: 'Spieler für Weg & Startpunkte …', toMap: '🗺️ Weg auf der Karte', joins: 'Wer kam dazu (Kampf-Ereignisse)', pairsEq: 'Ausrüstung je Paar',
    loli: 'Aus Lolis Kampfberichten', replay: 'Aus Replay-Daten', rec: 'Aufnahme (abrecords)', open: 'öffnen', back: '← alle Matches', win: 'Sieg', lose: 'Niederlage',
    tOver: 'Überblick', tPl: 'Spieler', tMap: 'Karte', tCmd: 'Kommandanten', tRep: 'Berichte', score: 'Punkte', players: 'Spieler', kw: 'Kampf-Punkte', top: 'oben (Iset)', bot: 'unten (Seth)',
    chart: 'Punkteverlauf', mvp: 'Bestwerte', troops: 'Truppenarten (Märsche)', pairs: 'Häufigste Kommandanten-Paare', skills: 'Map-Skills', pts: 'Besatzungs-Punkte', ptot: 'Persönliche Punkte', kp: 'Kill-Punkte', enSev: 'Gegner schwer verw.', ownSev: 'Eigene schwer verw.', heal: 'Heilung', fights: 'Kämpfe', marches: 'Märsche', loss: 'Truppenverlust', power: 'Machtverlust',
    all: 'Alle', search: 'Spieler suchen …', formation: 'Formation', heroes: 'Kommandanten', gear: 'Ausrüstung', insc: 'Rüstungswerte', used: 'Genutzte Paare', mList: 'Märsche', rList: 'Kampfberichte', none: 'Keine Einträge.',
    events: 'Ereignisse', caps: 'Gebäude erobert / übernommen', bld: 'Gebäude', own: 'gehört', time: 'Zeit', vs: 'gegen', start: 'Start', end: 'Ende', min: 'Min.', lead: 'Führung', gap: 'Abstand', note: 'Persönliche Punkte = Besatzungs-Punkte (fast gleich für alle im Team) + Kampf-Punkte (aus Kills, rund 23 Kills = 1 Punkt); Ark- und Sammel-Punkte kommen im Spiel noch dazu. Kill-Punkte, Verwundete und Heilung stammen aus Kampfberichten – die gibt es im Replay nur für Kämpfe an Gebäuden.' } : {
    title: 'Matches', info: 'Tap a match to see all data.', ownM: 'Own matches', ownInfo: 'From our players’ battle reports – will come automatically via the app later.', watched: 'Watched matches', watchedInfo: 'From replay data (abrecords), uploaded by you.',
    up: '📄 or Excel', rpUp: '📁 Upload replay folder', rpDrop: 'or drag the folder here', upInfo: 'Choose a folder from save\\abrecords – one match subfolder or the whole abrecords folder (then every match is read separately, existing ones are skipped). Everything is decoded in the browser, only the result is saved for everyone.', rpNone: 'No replay files found (names like “1578_578602611405257_0_d”). Please choose a folder from save\\abrecords.', rpMiss: 'aoo/aoo-replay.js is missing on the website.', rpBad: 'Not a complete AoO replay.', rpMatch: 'Match', rpSkip: (n) => `${n} already there, skipped`, rpErr: 'Errors:', upRead: 'Reading file …', upCalc: 'Converting … (big files take 10–30 s)', upSave: 'Saving …', upOk: (n) => `Saved: ${n}`, upBad: 'This does not look like an AoO replay Excel.', upLogin: 'Please log in.', upNoTable: 'The table aoo_matches is still missing in Supabase – please run the SQL.', upPc: 'Upload on a PC.', del: 'delete', delQ: 'Delete this match for everyone?',
    layers: 'Layers', lBld: 'Buildings', lFF: 'Field fights', lBF: 'Building fights', lSt: 'March start points', lCity: 'TP spots (start & obelisk)', lRt: 'Route', pickPl: 'Player for route & start points …', toMap: '🗺️ Route on the map', joins: 'Who joined (battle events)', pairsEq: 'Equipment per pair',
    loli: 'From Loli’s battle reports', replay: 'From replay data', rec: 'Recording (abrecords)', open: 'open', back: '← all matches', win: 'Win', lose: 'Loss',
    tOver: 'Overview', tPl: 'Players', tMap: 'Map', tCmd: 'Commanders', tRep: 'Reports', score: 'Score', players: 'Players', kw: 'Combat points', top: 'top (Iset)', bot: 'bottom (Seth)',
    chart: 'Score over time', mvp: 'Best values', troops: 'Troop types (marches)', pairs: 'Most used commander pairs', skills: 'Map skills', pts: 'Occupation points', ptot: 'Personal points', kp: 'Kill points', enSev: 'Enemy sev. wounded', ownSev: 'Own sev. wounded', heal: 'Healing', fights: 'Fights', marches: 'Marches', loss: 'Troop loss', power: 'Power loss',
    all: 'All', search: 'Search player …', formation: 'Formation', heroes: 'Commanders', gear: 'Equipment', insc: 'Armament values', used: 'Pairs used', mList: 'Marches', rList: 'Battle reports', none: 'No entries.',
    events: 'Events', caps: 'Buildings captured / taken', bld: 'Building', own: 'owned by', time: 'Time', vs: 'vs', start: 'Start', end: 'End', min: 'min', lead: 'Lead', gap: 'Gap', note: 'Personal points = occupation points (almost the same for everyone in the team) + combat points (from kills, about 23 kills = 1 point); the game adds Ark and gathering points on top. Kill points, wounded and healing come from battle reports, which the replay only has for fights at buildings.' };
  const EVT = { 'Phase 1 Start': ['🏁', 'Phase 1 start'], 'Phase 2 Start': ['🏁', 'Phase 2 start'], 'Gebäude zuerst angegriffen (First Blood)': ['🩸', 'First blood on building'], 'Gebäude erobert': ['🏳️', 'Building captured'], 'Gebäude übernommen (vom Gegner)': ['🔄', 'Building taken from enemy'],
    'Boss-Meldung': ['🐺', 'Boss message'], 'Flaggen erscheinen bald': ['🚩', 'Flags appear soon'], 'Flaggen erschienen': ['🚩', 'Flags appeared'], 'Rune aufgenommen': ['🔷', 'Rune picked up'], 'Rune abgegeben': ['🔷', 'Rune delivered'] };
  const ALC = ['#60a5fa', '#f87171'];
  const isDrop = (s) => /rune_drop|dropped|fallen gelassen/i.test(String(s || ''));
  const EVR = [[/rune_drop|dropped|fallen gelassen/i, '💥', 'Ark fallen gelassen', 'Ark dropped'], [/ark appears soon|flag.*(soon|bald)|flag_refresh_prepare/i, '🏺', 'Ark erscheint bald', 'Ark appears soon'], [/ark appeared|flags appeared|flaggen erschienen|flag_refresh/i, '🏺', 'Ark erschienen', 'Ark appeared'], [/(ark|rune).*(picked|aufgenommen|aufgehoben)/i, '🏺', 'Ark aufgehoben', 'Ark picked up'], [/(ark|rune).*(deliver|abgegeben|abgeliefert)/i, '🏁', 'Ark abgeliefert', 'Ark delivered'], [/anubis appears|anubis erscheint|boss/i, '🐍', 'Anubis erscheint', 'Anubis appears'],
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
    const rp = (mList || []).filter((M) => M.kind !== 'own' && catOf(M) === wCat).map((M) => card(`data-aoo-msel="${esc(M.id)}"`, '⚔️', M.al.map((a) => `<span style="color:${alCol(M, a.tag)}">${esc(a.tag)}</span>`).join(' vs '), `${esc(M.date)} · ${esc(M.from)}–${esc(M.to)} · ${M.x ? W.viaFolder : W.viaExcel}`,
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
    void upBox; const R5 = WX5();
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="flex flex-wrap items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">${wCat === 'kark' ? '🏺 ' + R5.aK : '🌍 ' + R5.aO}</div><div class="text-[11px] text-slate-400">${wCat === 'kark' ? R5.aKD : R5.aOD} · ${X.watchedInfo}</div>${isLead ? `<button type="button" data-aoo-area="lead" class="text-[11px] text-gold-300 mt-0.5 hover:underline">👑 ${lang() === 'de' ? 'Hochladen & Einstellungen: Leadership' : 'Upload & settings: Leadership'}</button>` : ''}</div>
        <button type="button" data-aoo-wcmp aria-pressed="${wCmp}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${W.cmpBtn}</button></div></div>
      ${wCmp ? wCmpHtml(W, X) : ''}
      ${mList ? rp || `<div class="py-6 text-center text-sm text-slate-400">${W.none}</div>` : `<div class="py-6 text-center text-sm text-slate-400">${t.loading}</div>`}`;
  }
  function mPlayers(M) {   // alle Werte je Spieler zusammenführen
    const P = {}; const g = (n, tag) => (P[n] = P[n] || { n, tag, pts: 0, kw: 0, tot: 0, kp: 0, enSev: 0, ownSev: 0, heal: 0, fights: 0, power: 0, marches: 0, loss: 0, pid: '' });
    M.pl.forEach((r) => { const p = g(r[0], r[1]); p.pts = r[2]; p.kw = r[3]; p.tot = (r[2] || 0) + (r[3] || 0); p.pid = r[4]; });
    if ((M.rep || []).length) M.rep.forEach((r) => { const p = g(r[3], r[4]); p.fights++; p.kp += r[24] || 0; p.enSev += r[12] || 0; p.ownSev += r[21] || 0; p.heal += r[23] || 0; });
    else M.sum.forEach((r) => { const p = g(r[0], r[1]); p.fights = r[2]; p.enSev = r[6]; p.ownSev = r[4]; });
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
    try { body = mTab === 'bld' ? (M.x ? mBldHtml(M, W) : noX(W)) : mTab === 'gath' ? mGathHtml(M, W) : mTab === 'pl' ? mCardHtml(M, W, X) : mTab === 'map' ? mMapHtml(M, X, t) : mTab === 'cmd' ? mCmdHtml(M, X) : mTab === 'rep' ? mRepHtml(M, X) : mTab === 'mid' ? mMidHtml(M, W) : mTab === 'tl' ? mTlHtml(M, W) : mTab === 'lanes' ? mLanesHtml(M, W) : mTab === 'march' ? mReplayLink(M) + mExtra(M, W) : mTab === 'fill' ? mFillHtml(M, W) : mTab === 'ana' ? mAnaHtml(M, W) : mTab === 'note' ? mNoteHtml(M, W) : mTab === 'my' ? mMyHtml(M, W) : arkB + mOverHtml(M, X); } catch (er) { console.error('AoO', er); body = `<div class="panel rounded-2xl p-4 text-sm text-red-300">⚠️ ${esc((er && er.message) || er)}</div>`; };
    const A = window.RokAuth, me = A && A.myId ? A.myId() : null, canDel = M.dbBy && (M.dbBy === me || isLead);
    return `<div class="flex flex-wrap items-center justify-between gap-2"><button type="button" data-aoo-msel="" class="px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${X.back}</button>
        <div class="text-[11px] text-slate-400">${esc(M.date)} · ${esc(M.from)}–${esc(M.to)} · ${M.x ? W.viaFolder : W.viaExcel}${canDel ? ` · <button type="button" data-aoo-mdel="${esc(M.id)}" class="text-red-300 hover:underline">${X.del}</button>` : ''}${M.stat && isLead ? ` · <button type="button" data-aoo-sdel="${esc(M.id)}" class="text-red-300 hover:underline">${X.del}</button>` : ''}${isLead && (canDel || M.stat) ? ` · ${WX5().move} <button type="button" data-aoo-mcat="${catOf(M) === 'kark' ? 'other' : 'kark'}" class="text-gold-300 hover:underline">${catOf(M) === 'kark' ? WX5().toO : WX5().toK}</button>` : ''}</div></div>
      ${head}${M.miss && M.miss.length ? `<div class="rounded-xl border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">⚠️ <b>${WX4().miss}: ${M.miss.map((r) => `${esc(r[2])}–${esc(r[3])} (${fmt(Math.round((r[1] - r[0]) / 60 * 10) / 10)} ${WX().min})`).join(', ')}</b><div class="text-amber-100/80">${WX4().missD}</div></div>` : ''}<div class="flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700">${isLead ? tb('note', '📝 ' + W.tNote) : ''}${tb('my', '⭐ ' + W.tMy)}${tb('over', '📊 ' + X.tOver)}${tb('mid', '🎯 ' + W.tMid)}${tb('march', '🎬 ' + W.tMarch)}${tb('map', '🗺️ ' + X.tMap)}${tb('bld', '🏛️ ' + WXI().bld)}${tb('tl', '⏱️ ' + W.tTl)}${tb('lanes', '🛣️ ' + W.tLanes)}${tb('gath', '🌾 Gather')}${tb('ana', '🧠 ' + W.tAna)}${tb('fill', '🧱 ' + W.tFill)}${tb('pl', '👥 ' + W.tCard)}${accInfo().admin ? tb('cmd', '🧠 ' + X.tCmd) : ''}${tb('rep', '📜 ' + X.tRep)}</div><div ${mTab !== 'my' && mTab !== 'note' ? `data-aoo-body="m:${mTab}"` : ''} class="space-y-4">${body}</div>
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
  // 🌍 Land (Zivilisation) an den Spezial-Einheiten erkennen
  const CIVU = [[/legionary/i, '🇮🇹', 'Rom', 'Rome'], [/longbowman/i, '🇬🇧', 'Britannien', 'Britain'], [/throwing axeman/i, '🇫🇷', 'Frankreich', 'France'], [/teutonic/i, '🇩🇪', 'Deutschland', 'Germany'], [/conquistador/i, '🇪🇸', 'Spanien', 'Spain'], [/chu-ko-nu/i, '🇨🇳', 'China', 'China'], [/samurai/i, '🇯🇵', 'Japan', 'Japan'], [/hwarang/i, '🇰🇷', 'Korea', 'Korea'], [/cataphract/i, '🏛️', 'Byzanz', 'Byzantium'], [/mamluk/i, '🇸🇦', 'Arabien', 'Arabia'], [/janissary/i, '🇹🇷', 'Osmanen', 'Ottomans'], [/berserker/i, '🇳🇴', 'Wikinger', 'Vikings'], [/maryannu/i, '🇪🇬', 'Ägypten', 'Egypt'], [/argyraspide/i, '🇬🇷', 'Griechenland', 'Greece'], [/spear-thrower/i, '🇲🇽', 'Maya', 'Maya']];
  const civU = (u) => CIVU.find((c) => c[0].test(String(u || '')));
  const civLbl = (c) => (c ? `${c[1]} ${lang() === 'de' ? c[2] : c[3]}` : '');
  function civOf(M, name) { if (!M._civ) { const P = {}; (M.mar || []).forEach((r) => String(r[7] || '').split(',').forEach((u) => { const c = civU(u); if (!c) return; const o = (P[r[1]] = P[r[1]] || {}); o[c[2]] = (o[c[2]] || 0) + 1; })); M._civ = {}; Object.entries(P).forEach(([n, o]) => { const k = Object.entries(o).sort((a, b) => b[1] - a[1])[0][0]; M._civ[n] = CIVU.find((c) => c[2] === k); }); } return M._civ[name] || null; }
  function secCiv(M) {
    const de = lang() === 'de'; const T_ = M.al.map((a) => { const C = {}; mPlayers(M).filter((p) => p.tag === a.tag).forEach((p) => { const c = civOf(M, p.n); const k = c ? c[2] : '?'; (C[k] = C[k] || []).push(p.n); }); return Object.entries(C).sort((x, y) => y[1].length - x[1].length); });
    if (!T_.some((L) => L.some(([k]) => k !== '?'))) return '';
    return panel('🌍 ' + (de ? 'Länder (an den Spezial-Einheiten erkannt)' : 'Civilizations (detected from unique units)'), `<div class="grid sm:grid-cols-2 gap-3">${M.al.map((a, i) => `<div><div class="text-xs font-bold mb-1" style="color:${ALC[i]}">${esc(a.tag)}</div>${T_[i].map(([k, L]) => { const c = CIVU.find((q) => q[2] === k); return `<div class="text-[11px] rounded bg-ink-950/60 px-2 py-1 mb-0.5"><b class="text-white">${c ? civLbl(c) : (de ? '? unbekannt' : '? unknown')} · ${L.length}×</b> <span class="text-slate-400" translate="no">${L.map(esc).join(', ')}</span></div>`; }).join('')}</div>`).join('')}</div>`);
  }
  function mOverHtml(M, X) {
    const P = mPlayers(M), best = (k, ic, l) => { const p = P.slice().sort((a, b) => b[k] - a[k])[0]; return p && p[k] ? `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-400">${ic} ${l}</div><div class="text-sm font-bold truncate" style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</div><div class="font-display text-lg text-white tabular-nums">${short(p[k])}</div></div>` : ''; };
    const tt = {}; M.mar.forEach((r) => { const k = String(r[7] || '?').split(',')[0].trim(); (tt[k] = tt[k] || [0, 0])[M.al[0].tag === r[2] ? 0 : 1]++; });
    const ttl = Object.entries(tt).sort((a, b) => (b[1][0] + b[1][1]) - (a[1][0] + a[1][1])).slice(0, 10), ttm = Math.max(1, ...ttl.map(([, v]) => Math.max(v[0], v[1])));
    const pairs = M.al.map((a) => { const c = {}; M.mar.filter((r) => r[2] === a.tag).forEach((r) => { const k = [r[3], r[5]].filter(Boolean).join(' + '); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 6); });
    return `${M.x ? secSummary(M) : ''}${secResult(M)}<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-1">📈 ${X.chart}</div>${scoreCore(M, WX())}</div>
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏅 ${X.mvp}</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${best('tot', '⭐', X.ptot)}${best('kw', '⚔️', X.kw)}${best('kp', '💀', X.kp)}${best('enSev', '🩸', X.enSev)}${best('fights', '🥊', X.fights)}${best('heal', '💚', X.heal)}${best('loss', '📉', X.loss)}${best('marches', '🐎', X.marches)}</div></div>
      ${secCiv(M)}${M.mar && M.mar.length ? secTier(M, true) : ''}
      <div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🪖 ${X.troops}</div><div class="space-y-1">${ttl.map(([k, v]) => `<div class="grid grid-cols-[9rem_1fr] gap-2 items-center text-[11px]"><span class="text-slate-200 truncate">${esc(k)}${civU(k) ? ' ' + civU(k)[1] : ''}</span>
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
        <div><div class="text-[10px] uppercase tracking-wider text-slate-500">📜 ${X.rList} (${rs.length})</div><div class="max-h-56 overflow-y-auto space-y-0.5 mt-1">${rs.map((r) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-1.5 text-[11px] rounded bg-ink-900/70 px-1.5 py-0.5"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate">${esc(r[1] || '')}${r[2] ? ` <span class="text-slate-500">(${esc(r[2])})</span>` : ''}</span><span class="tabular-nums">${r[24] ? '💀 ' + short(r[24]) : ''}${r[21] ? ` <span class="text-red-300">🩸${short(r[21])}</span>` : ''}</span></div>`).join('') || X.none}</div></div></div></div>`;
  }
  function mMapHtml(M, X, t) {
    const caps = M.ev.filter((e) => e[7] && isCap(e[2]) && e[1] <= mT[1]), byB = {};
    caps.forEach((e) => { const o = (byB[e[7]] = byB[e[7]] || { n: {}, last: '' }); o.n[e[3]] = (o.n[e[3]] || 0) + 1; o.last = e[3]; });
    const has = { ff: M.ff && Object.keys(M.ff).length, bf: M.bf && Object.keys(M.bf).length, st: M.st && Object.keys(M.st).length, city: (M.city && M.city.length) || (M.x && (M.x.cty || []).length) };
    const lay = (k, l, on) => `<button type="button" data-aoo-mlay="${k}" aria-pressed="${on}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap">${l}</button>`;
    const plNames = [...new Set([...Object.keys(M.rt || {}), ...Object.keys(M.st || {}), ...(M.x ? M.x.pl.map((p) => p[0]) : [])])].filter(Boolean).sort();
    const tool = `<div class="flex flex-wrap items-center gap-1.5"><span class="text-xs text-slate-300">${X.layers}:</span>${lay('bld', X.lBld, mLay.bld)}${has.ff ? lay('ff', '⚔️ ' + X.lFF, mLay.ff) : ''}${has.bf ? lay('bf', '🏛️ ' + X.lBF, mLay.bf) : ''}${has.st ? lay('st', '📍 ' + X.lSt, mLay.st) : ''}${has.city ? lay('city', '🏠 ' + X.lCity, mLay.city) : ''}${M.x && arkCarry(M).length ? lay('ark', '🏺 ' + WX4().carry, mLay.ark) : ''}${lay('rss', '🌾 ' + (lang() === 'de' ? 'Ressourcen-Punkte' : 'Resource points'), mLay.rss)}${M.x || (M.gat || []).length ? lay('gath', WXG().gm, mLay.gath) : ''}${mLay.ark && M.x && arkCarry(M).length ? arkSelChips(M) : ''}</div>
      ${has.ff || has.bf ? `<div class="flex flex-wrap items-center gap-2 text-xs text-slate-300">⏱️ <b class="tabular-nums text-white">${mT[0]}–${mT[1]} ${X.min}</b><input type="range" min="0" max="${mTmax(M)}" value="${mT[0]}" data-aoo-mt0 aria-label="${EN() ? 'from minute' : 'von Minute'}" class="w-24 accent-amber-400"><input type="range" min="0" max="${mTmax(M)}" value="${mT[1]}" data-aoo-mt1 aria-label="${EN() ? 'to minute' : 'bis Minute'}" class="w-24 accent-amber-400"></div>` : ''}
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
    const cityL = mLay.city && M.x && (M.x.cty || []).length ? tpLayer(M, (P) => !mAl || P[1] === mAl, (mT[1] + 1) * 60) : mLay.city ? (M.city || []).map(([n, tag, x, y]) => { const [ix, iy] = g2i([x, y]); return `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="9" fill="${alCol(M, tag)}" stroke="#fff" stroke-width="2"><title>${esc(n)}</title></circle>`; }).join('') : '';
    const svg = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="block w-full h-auto"><defs><marker id="mArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#fff"/></marker></defs><image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>
      ${mLay.ff ? heatL(M.ff, 0.35) : ''}${mLay.bf ? heatL(M.bf, 0.25) : ''}${cityL}${stL}${mLay.rss ? ((M.rsp || []).length ? matchRssLayer(M, [mT[0] * 60, (mT[1] + 1) * 60]) : rssLayer({ heat: true })) : ''}${mLay.gath ? gatherLayer(M, [mT[0] * 60, (mT[1] + 1) * 60]) : ''}${mLay.ark && M.x ? carryLayer(M, [mT[0] * 60, (mT[1] + 1) * 60], wArkSel) : ''}
      ${M.al.map((a, i) => a.side ? (() => { const B = BASES[a.side]; return `<circle cx="${B.x}" cy="${B.y}" r="${B.r}" fill="${ALC[i]}" fill-opacity=".15" stroke="${ALC[i]}" stroke-width="6" stroke-dasharray="22 12"/><text x="${B.x}" y="${B.y + 12}" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke">${esc(a.tag)}</text>`; })() : '').join('')}
      ${mLay.bld ? BLD.map((b) => { const o = byB[b.id], c = o ? alCol(M, o.last) : '#94a3b8';
        return `<g data-aoo-mbld="${b.id}" style="cursor:pointer"><circle cx="${b.x}" cy="${b.y - 22}" r="44" fill="${c}" fill-opacity="${o ? .35 : .1}" stroke="${wBld === b.id ? '#fff' : c}" stroke-width="${wBld === b.id ? 10 : 5}"/>${o ? `<g transform="translate(${b.x},${b.y + 30})"><rect x="-60" y="-20" width="120" height="34" rx="12" fill="#0b0d12" fill-opacity=".85"/><text y="6" text-anchor="middle" font-size="22" font-weight="800">${M.al.map((a, i) => o.n[a.tag] ? `<tspan fill="${ALC[i]}">🏳️${o.n[a.tag]} </tspan>` : '').join('')}</text></g>` : ''}</g>`; }).join('') : ''}${routeL}</svg>`;
    const inRng = (m) => m >= mT[0] && m <= mT[1];
    const skL = (M.sk || []).filter((r) => inRng(r[1])).map((r) => `<div class="flex flex-wrap items-center gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400 w-12">${esc(String(r[0]).slice(0, 5))}</b><span>✨</span><span class="text-slate-200">${esc(r[4])}</span><b style="color:${alCol(M, r[3])}" translate="no">${esc(r[2])}</b></div>`);
    const evL = M.ev.filter((e) => inRng(e[1])).map((e) => { const T_ = evInfo(e[2]), b = e[7] && bById(e[7]);
      return `<div class="flex flex-wrap items-center gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400 w-12">${esc(String(e[0]).slice(0, 5))}</b><span>${T_[0]}</span><span class="text-slate-200">${esc(T_[1])}</span>${e[3] ? `<b style="color:${alCol(M, e[3])}">${esc(e[3])}</b>` : ''}${b ? `<span class="text-slate-400">· ${esc(bName(b, t))}</span>` : e[4] ? `<span class="text-slate-400">· ${esc(e[4])}</span>` : ''}</div>`; }).join('');
    return `${tool}<div class="panel rounded-2xl p-1.5 overflow-hidden">${svg}</div>${bldCard(M, t)}${mLay.gath ? secGatherM(M, [mT[0] * 60, (mT[1] + 1) * 60]) : ''}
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
    const byT = {}; M.rep.forEach((r) => { const k = r[1] || '?'; const o = (byT[k] = byT[k] || {}); const a = (o[r[4]] = o[r[4]] || { n: 0, kp: 0, sev: 0 }); a.n++; a.kp += r[24] || 0; a.sev += r[21] || 0; });
    const chip = (v, l) => `<button type="button" data-aoo-mal="${esc(v)}" aria-pressed="${mAl === v}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">${l}</button>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏛️ ${X.bld}</div><div class="space-y-1">${Object.entries(byT).map(([k, o]) => `<div class="grid grid-cols-[8rem_1fr] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="text-slate-200">${esc(k)}</span><span>${M.al.map((a, i) => o[a.tag] ? `<span style="color:${ALC[i]}"><b>${esc(a.tag)}</b> ${o[a.tag].n}× · 💀 ${short(o[a.tag].kp)} · 🩸 ${short(o[a.tag].sev)}</span>` : '').filter(Boolean).join(' &nbsp; ')}</span></div>`).join('')}</div></div>
      ${(M.bev || []).length ? `<details class="panel rounded-2xl p-3 sm:p-4"><summary class="cursor-pointer font-display text-lg text-gold-300">➕ ${X.joins} (${M.bev.length})</summary><div class="mt-2 space-y-0.5 max-h-[50vh] overflow-y-auto">${M.bev.filter((r) => (!mAl || r[6] === mAl) && (!q || String(r[5]).toLowerCase().includes(q))).map((r) => `<div class="grid grid-cols-[3.4rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</span><span class="truncate"><span class="text-slate-500">${esc(r[1] || '')}</span> · <b style="color:${alCol(M, r[6])}" translate="no">${esc(r[5])}</b> <span class="text-slate-400" translate="no">${esc(r[7] || '')}</span></span><span class="tabular-nums">+${r[4]}s · ${short(r[8])}</span></div>`).join('')}</div></details>` : ''}
      <div class="flex flex-wrap items-center gap-2"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${chip('', X.all)}${M.al.map((a, i) => chip(a.tag, `<span style="color:${ALC[i]}">${esc(a.tag)}</span>`)).join('')}</div>
        <input data-aoo-mq value="${esc(mQ)}" placeholder="${X.search}" class="flex-1 min-w-[9rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"></div>
      <div class="panel rounded-2xl p-2 overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1">${X.time}</th><th class="px-1.5">${X.bld}</th><th class="px-1.5">${X.players}</th><th class="px-1.5">${X.heroes}</th><th class="px-1.5 text-right">${X.start}</th><th class="px-1.5 text-right">💀 KP</th><th class="px-1.5 text-right">🩸 ${X.ownSev}</th><th class="px-1.5 text-right">${X.enSev}</th></tr></thead>
        <tbody>${R_.map((r) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1 tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</td><td class="px-1.5">${esc(r[1] || '')}${r[2] ? ` <span class="text-slate-500">(${esc(r[2])})</span>` : ''}</td><td class="px-1.5 whitespace-nowrap" style="color:${alCol(M, r[4])}" translate="no">${esc(r[3])}</td><td class="px-1.5 text-slate-400 whitespace-nowrap" translate="no">${esc([r[5], r[7]].filter(Boolean).join(' + '))}</td>
          <td class="px-1.5 text-right tabular-nums">${r[18] ? short(r[18]) : '–'}</td><td class="px-1.5 text-right tabular-nums">${r[24] ? short(r[24]) : '–'}</td><td class="px-1.5 text-right tabular-nums text-red-300">${r[21] ? short(r[21]) : '–'}</td><td class="px-1.5 text-right tabular-nums text-emerald-300">${r[12] ? short(r[12]) : '–'}</td></tr>`).join('')}</tbody></table></div>`;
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
    how: 'So wird gerechnet', howTxt: 'Mitte = nur der Kasten am Ark-Turm zwischen den zwei Wänden (siehe Karte). Mittelkämpfe = Zeiträume mit vielen Treffern im Kasten (Ark 1, Ark 2 …). Engagement = Pünktlichkeit je Spieler und Ark: rechtzeitig zum Midcall (oder X Min. vor dem Ark-Spawn) im Kasten = 100, danach alle 1,8 s ein Punkt weniger, nicht da = 0. AFK = Sekunden mit Gegner in Reichweite (≈14 Felder), in denen der Marsch weder angreift noch sich bewegt. Wutkontrolle = Anteil der angreifenden Märsche OHNE Todesstoß (eigener Treffer war der letzte, Gegner fiel auf 0 → eigene Wut weg). Gut ist: anhitten und Ziel wechseln. AoE = Ø getroffene Gegner pro Flächenskill geteilt durch die Ziele des Kommandanten aus der Kommandanten-Liste (gemessen 3 oder 5, unbekannt = 5). Gesamt = Mittelwert der vier Werte. Die Wut je Marsch und die genauen Skill-Treffer stehen im 🎬 Replay.',
    // Zeitleisten
    skills: 'Map-Skills', bldTl: 'Gebäude-Besitz', score: 'Punkteverlauf', tlInfo: 'Punkte antippen bzw. darüberfahren für Details.', held: 'gehalten', changes: 'Wechsel', retake: 'Ø zurückerobert in', longest: 'längste Lücke', laneSum: 'Besitz je Lane',
    // Lanes
    lanes: 'Märsche pro Lane', lanesD: 'Märsche, die in der Zone gekämpft haben · Spieler', roleBtn: '🎭 nach Rolle', roles: { g: 'Garnison', r: 'Rally', f: 'Filler', x: 'Feld', ga: 'Sammler' }, marches: 'Märsche', players: 'Spieler',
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
    cardPick: 'Spielername eingeben …', cardThis: 'Dieses Match', cardAll: 'Alle Matches', cardNone: 'Spieler wählen, dann kommt hier alles zu ihm.', toLines: '🎬 Im Replay ansehen', gearRG: 'Gear (Rally / Garnison)', midRows: 'Mitte', reports: 'Kampfberichte', lateN: 'zu spät', idleN: 'Leerlauf',
    // Notiz
    noteT: 'Notiz zum Match', notePl: 'Notiz zu Spieler', notePick: 'Spieler eingeben …', save: '💾 Zwischenspeichern', copy: '📋 Kopieren', copied: 'Kopiert ✓', saved: (t) => `gespeichert ${t}`, unsaved: '⚠️ nicht gespeichert', saving: 'speichere …', noteTable: 'Tabelle „aoo_notes“ fehlt – SQL ausführen.', noteOnly: 'Nur für die Leitung sichtbar.',
    // My Overview
    myEdit: '✏️ Bearbeiten', myDone: '✓ Fertig', mySave: '💾 Speichern', myDef: '⭐ Als Standard für alle', myAdd: '➕ Baustein hinzufügen …', myEmpty: 'Noch leer – „Bearbeiten“ antippen und Bausteine auswählen.', half: '½', full: '▭', mySaved: 'gespeichert ✓',
    // Kommandanten-Liste
    cmdT: '⚙️ Kommandanten-Liste (AoE & Rolle)', cmdD: 'Gilt für alle Matches. AoE = wie viele Ziele der Flächenskill trifft („auto“ = aus den Replays gemessen). Rolle = geht vor; „–“ = automatisch aus den Berichten. Nur die Leitung kann ändern.', cmdQ: 'Kommandant suchen …', unk: '❓',
    // Vergleich
    cmpBtn: '🆚 Vergleich', cmpT: 'Vergleich', cmpPick: 'Match wählen …', cmpTeam: 'Team', cmpCats: 'Was vergleichen', cmpPl: 'Spieler in beiden Matches', cmpNo: 'Zwei Matches wählen.',
    cats: { score: 'Punkte & Kampf-Punkte', mid: 'Mitte-Scores', afk: 'AFK', fill: 'Filling', bld: 'Gebäude', lanes: 'Lanes', sad: 'Traurig / frisch', speed: 'Tempo', idle: 'Leerlauf & zu spät' },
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
    how: 'How it is calculated', howTxt: 'Mid = only the box at the Ark tower between the two walls (see map). Mid fights = periods with many hits in the box (Ark 1, Ark 2 …). Engagement = punctuality per player and ark: in the box in time for the mid call (or X min before the ark spawn) = 100, after that one point less every 1.8 s, not there = 0. AFK = seconds with an enemy in range (≈14 tiles) where the march neither attacks nor moves. Rage control = share of attacking marches WITHOUT a killing blow (own hit was the last one and the enemy dropped to 0 → own rage lost). Good: hit low and switch targets. AoE = Ø enemies hit per AoE skill divided by the commander\'s targets from the commander list (measured 3 or 5, unknown = 5). Overall = average of the four. Rage per march and the exact skill hits are in the 🎬 replay.',
    skills: 'Map skills', bldTl: 'Building ownership', score: 'Score over time', tlInfo: 'Tap or hover the dots for details.', held: 'held', changes: 'changes', retake: 'Ø retaken in', longest: 'longest gap', laneSum: 'Ownership per lane',
    lanes: 'Marches per lane', lanesD: 'Marches that fought in the zone · players', roleBtn: '🎭 by role', roles: { g: 'Garrison', r: 'Rally', f: 'Filler', x: 'Field', ga: 'Gatherer' }, marches: 'Marches', players: 'Players',
    sad: 'Fresh & sad marches', sadD: 'top first team, bottom second · blue = fresh out · red = sad (0 troops)', fresh: 'fresh', sadL: 'sad', perPl: 'Per player', speed: 'March speed', spMed: 'Ø speed', spMax: 'max', spN: 'Marches', pair: 'Pair', pairsTop: 'Most used march groups',
    pick: 'Choose player …', allRoutes: '🔥 All routes', startBtn: '🚩 Start', startT: 'Starting setup (first 5 min)', play: '▶ Play', pause: '⏸ Pause', onlyPl: '👤 Player only', range: 'Time range', lives: 'Marches of this player', start: 'Start', end: 'End', dur: 'Duration', dist: 'Distance', fightT: 'Fight time', fights: 'Fights', troops: 'Troops', wiped: 'wiped 💀', alive: 'survived', tiles: 'tiles', speedU: 'Speed',
    legend: 'Line: green = many troops → yellow → red = few · dashed = TP/jump · ⚔️ fight · 💀 wiped', pbInfo: 'Play shows the marches in fast motion (size = troops); buildings change colour too.',
    fillTot: 'Filling total', fills: 'Fills', fillLane: 'Troops filled per lane', fillSum: 'Filler ranking', fillB: 'By building', fillD: 'From the battle events at buildings (who joined, with how many troops).', times: '×',
    omT: 'Outnumbered moments', omD: 'Where a team faced at least twice as many enemies (≥2 own, ≥5 enemies).', rotT: 'Rotation', rotD: 'Bigger moves (≥3 marches of a team within 1 min from A to B)', midIO: 'Rotated in / out of the middle',
    idleT: 'Idle & lost time', idleD: 'Standing phases ≥30 s without walking or attacking. "waited" = own marches stood next to it, "alone" = stood alone.', idleW: 'waited', idleA: 'alone', idleTop: 'Longest standing phases', idleZ: 'Where most time was spent standing alone',
    lateT: 'Arrived late', lateD: 'Fights with ≥8 players. Late = more than 30 s after most of the own team.', lateRank: 'Most often late', lateF: 'Fights',
    cardPick: 'Enter player name …', cardThis: 'This match', cardAll: 'All matches', cardNone: 'Choose a player and everything about them shows up here.', toLines: '🎬 Watch in the replay', gearRG: 'Gear (rally / garrison)', midRows: 'Mid', reports: 'Battle reports', lateN: 'late', idleN: 'idle',
    noteT: 'Match notes', notePl: 'Player note', notePick: 'Enter player …', save: '💾 Save now', copy: '📋 Copy', copied: 'Copied ✓', saved: (t) => `saved ${t}`, unsaved: '⚠️ not saved', saving: 'saving …', noteTable: 'Table "aoo_notes" missing – run the SQL.', noteOnly: 'Only visible to leadership.',
    myEdit: '✏️ Edit', myDone: '✓ Done', mySave: '💾 Save', myDef: '⭐ Set as default for everyone', myAdd: '➕ Add block …', myEmpty: 'Still empty – tap "Edit" and choose blocks.', half: '½', full: '▭', mySaved: 'saved ✓',
    cmdT: '⚙️ Commander list (AoE & role)', cmdD: 'Applies to all matches. AoE = how many targets the AoE skill hits (“auto” = measured from the replays). Role = takes priority; “–” = automatic from the reports. Only leadership can change it.', cmdQ: 'Search commander …', unk: '❓',
    cmpBtn: '🆚 Compare', cmpT: 'Compare', cmpPick: 'Choose match …', cmpTeam: 'Team', cmpCats: 'What to compare', cmpPl: 'Players in both matches', cmpNo: 'Choose two matches.',
    cats: { score: 'Score & combat points', mid: 'Mid scores', afk: 'AFK', fill: 'Filling', bld: 'Buildings', lanes: 'Lanes', sad: 'Sad / fresh', speed: 'Speed', idle: 'Idle & late' },
    del: '🗑️', delT: 'Delete match'
  };
  let wPl = '', wPairs = null, wAll = false, wStart = false, wT = null, wLife = -1, pbT = null, pbTimer = null, wMs = 9, wFi = -1, wPbOnly = false, wPbSpd = 1, wArk = false, wRole = false;
  let wCard = '', wCardAll = false, wNoteP = '', wCmp = false, wCmpA = '', wCmpB = '', wCmpTa = 0, wCmpTb = 0, wCmpCats = ['score', 'mid', 'afk', 'fill', 'bld', 'sad'], wCmdQ = '', wCmdOpen = false;
  let myEdit = false, myLay = null, myMsg = '';
  const NOTES = {}; let noteNoTable = false, noteTimer = null;
  const ZNAME = { 0: 'Mitte', 1: 'TD', 2: 'TC', 3: 'M', 4: 'TB', 5: 'TA' };
  const zn = (z) => (z === 0 || z === 3 ? 'Mid' : ZNAME[z] || '?');   // es gibt nur eine Mitte (mittlere Lane + Mitte-Kasten)
  const zm = (z) => (z === 0 ? 3 : z);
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
  const wMapSvg = (inner, vb, pad) => `<svg viewBox="${vb || (pad ? `${-pad} ${-pad} ${MAP_W + 2 * pad} ${MAP_H + 2 * pad}` : `0 0 ${MAP_W} ${MAP_H}`)}" class="block w-full h-auto">${pad ? `<rect x="${-pad}" y="${-pad}" width="${MAP_W + 2 * pad}" height="${MAP_H + 2 * pad}" fill="#c9a97c"/>` : ''}<image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>${inner}</svg>`;   // pad = Rand um die Karte (z. B. für Start-TPs außerhalb)
  const BOXG = { s0: 2065, s1: 2220, d0: -100, d1: 115 };
  const boxPoly = () => { const B = (st && st.box) || BOXG; return [[B.s0, B.d0], [B.s1, B.d0], [B.s1, B.d1], [B.s0, B.d1]].map(([s, d]) => g2i([(s + d) / 2, (s - d) / 2])).map((p) => p[0].toFixed(0) + ',' + p[1].toFixed(0)).join(' '); };
  const inMap = (p) => p[0] > -20 && p[1] > -20 && p[0] < MAP_W + 20 && p[1] < MAP_H + 20;
  // Kommandanten-Liste (in aoo_state, gilt für alle Matches)
  const cmdT = () => (st && st.cmdT) || {};
  // 🛡 Garnisons-Leader fürs Replay: Die Rolle aus der Kommandanten-Liste geht vor; ohne Eintrag zählen alle mit der Spezialisierung „Garnison“ und die üblichen Garnisons-Paare
  const GAREN = new Set(['Artemisia I', 'Charles Martel', 'Choe Yeong', 'Constantine I', 'David IV', 'Eleanor of Aquitaine', 'Eulji Mundeok', 'Flavius Aetius', 'Gorgo', 'Hayam Wuruk', 'Heraclius', 'Hermann', 'Jadwiga', 'Jan Žižka', 'Kusunoki Masashige', 'Lapulapu', 'Matthias I', 'Pelagius', 'Pericles', 'Richard I', 'Sun Tzu', 'Theodora', 'Tokugawa Ieyasu', 'Wu Zetian', 'Yi Seong-Gye', 'Yi Sun-sin', 'Zenobia']);
  const GAR2 = new Set(['Charles Martel', 'Choe Yeong', 'David IV', 'Eleanor of Aquitaine', 'Gorgo', 'Hayam Wuruk', 'Heraclius', 'Tokugawa Ieyasu', 'Zenobia']);   // reine Garnisons-Kommandanten zählen auch als Zweiter (z. B. Attila + David IV)
  const garIs = (n, n2) => { const T_ = cmdT(), r = (T_[n] || T_[String(n).replace(/ \(Prime\)$/, '')] || {}).r; return r ? r === 'g' : GAREN.has(n) || GAR2.has(n2); };
  const garSet = (n, on) => { if (!isLead || !st) return; st.cmdT = st.cmdT || {}; const o = Object.assign({}, st.cmdT[n] || {}); delete o.r; st.cmdT[n] = o; if (garIs(n) !== on) st.cmdT[n] = Object.assign(o, { r: on ? 'g' : 'x' }); if (!Object.keys(st.cmdT[n]).length) delete st.cmdT[n]; changed(); };
  // Wertung der Buffs je Kommandant (Replay, Reiter „Buffs & Debuffs“): 0 = zählt nicht, 0.5 = schwach, 1 = mittel (Standard), 3 = stark
  const bufW = (n) => { const b = (cmdT()[n] || cmdT()[String(n).replace(/ \(Prime\)$/, '')] || {}).b; return b == null ? 1 : b; };
  const bufSet = (n, v) => { if (!isLead || !st) return; st.cmdT = st.cmdT || {}; const o = Object.assign({}, st.cmdT[n] || {}); if (v === 1) delete o.b; else o.b = v; if (Object.keys(o).length) st.cmdT[n] = o; else delete st.cmdT[n]; changed(); };
  const garCtx = () => ({ is: garIs, set: garSet, bw: bufW, bset: bufSet, can: !!(isLead && st), key: st ? JSON.stringify(Object.entries(cmdT()).filter((x) => x[1].r || x[1].b != null).map((x) => [x[0], x[1].r, x[1].b])) : '' });
  const AOEN = { 'Yi Seong-Gye': 5, 'William I': 3, 'Honda Tadakatsu': 3, 'Scipio Africanus': 3, 'Joan of Arc': 3, Heraclius: 5, 'Zhuge Liang': 5, 'Liu Che': 5, Ashurbanipal: 5, Hermann: 3, 'Gonzalo de Córdoba': 3, 'Arthur Pendragon': 3, 'Bai Qi': 5, Achilles: 5, 'David IV': 3, Ivar: 3, 'Ivan IV': 3, 'William Marshal': 3, 'Yi Do': 3, 'Prime Cleopatra VII': 5 };   // Ziele je Flächenskill, aus den Replays gemessen
  const aoeRef = (c1) => { const v = (cmdT()[c1] || {}).a; return v === 1 || v === 3 || v === 5 ? v : AOEN[c1] || 5; };
  const roleOf = (M, pl, c1) => { const own = (cmdT()[c1] || {}).r; if (own) return own; const x = M.x; const r = x && x.roles && x.roles[pl + '|' + c1]; return r || 'x'; };   // Admin-Einstellung geht vor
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
      return `<rect x="${(25 + m * bw).toFixed(1)}" y="${(CH - h).toFixed(1)}" width="${Math.max(1, bw - 1.5).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${on ? '#f5c542' : fi >= 0 ? '#a16207' : '#475569'}"><title>${minClk(M, m)} · ${v}</title></rect>${m % 5 === 0 ? `<text x="${(25 + m * bw + bw / 2).toFixed(1)}" y="${CH + 13}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m).slice(0, 5)}</text>` : ''}`; }).join('')}</svg>`;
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
    const tx = (m) => 50 + (m / n) * (TW - 66), ty = (v) => TH - 8 - (v / tmx) * (TH - 20);
    const sh = (D.fights || []).map((f, i) => `<rect x="${tx(f.a / 60).toFixed(1)}" y="4" width="${Math.max(2, tx(f.b / 60) - tx(f.a / 60)).toFixed(1)}" height="${TH - 12}" fill="#f5c542" fill-opacity="${wFi < 0 || wFi === i ? .15 : .05}"/>`).join('');
    const SPs = arkSpawns(M), de = lang() === 'de';
    const arkL = SPs.map((sp, i) => { const sn = arkCfg(i).snap, x0 = tx(Math.max(0, sp - sn * 60) / 60), x1 = tx(sp / 60); return `<rect x="${x0.toFixed(1)}" y="4" width="${Math.max(1, x1 - x0).toFixed(1)}" height="${TH - 12}" fill="#a78bfa" fill-opacity=".14"/><line x1="${x1.toFixed(1)}" x2="${x1.toFixed(1)}" y1="4" y2="${TH - 8}" stroke="#facc15" stroke-width="2.5"/><text x="${(x1 + 4).toFixed(1)}" y="${16 + (i % 2) * 15}" font-size="12" font-weight="700" fill="#facc15" stroke="#0b1220" stroke-width="3" paint-order="stroke">🏺 ${i + 1} · ${clk(M, sp).slice(0, 5)}</text>`; }).join('');
    const L_ = SPs.length ? lives(M) : [];
    const cols = SPs.map((sp, i) => { const sn = arkCfg(i).snap, a = sp - sn * 60, P = {}; L_.forEach((l) => { if (l.b < a || l.a > sp) return; for (let t = Math.max(a, l.a); t <= Math.min(sp, l.b); t += 10) { const q = lifeAt(l, t); if (q && inBoxUI(q[0], q[1])) { (P[l.tag] = P[l.tag] || new Set()).add(l.n); break; } } });
      return `<div class="rounded-xl bg-ink-950/60 p-2"><div class="text-xs font-bold text-gold-200">🏺 ${i + 1} · ${clk(M, a).slice(0, 5)}–${clk(M, sp).slice(0, 5)} <span class="text-slate-400 font-normal">(${sn} ${de ? 'Min. vor Spawn' : 'min before spawn'})</span></div>${M.al.filter((t) => !mAl || t.tag === mAl).map((t) => `<div class="text-[11px] mt-1"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)} (${(P[t.tag] || new Set()).size})</b> <span class="text-slate-300" translate="no">${[...(P[t.tag] || [])].map(esc).join(', ') || '–'}</span></div>`).join('')}</div>`; }).join('');
    return panel('🪖 ' + W.midTr, `<svg viewBox="0 0 ${TW} ${TH + 16}" class="w-full h-auto">${sh}${arkL}
      ${[0, .5, 1].map((f) => `<text x="45" y="${(ty(tmx * f) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#64748b">${short(tmx * f)}</text>`).join('')}
      ${[1, 2].map((k) => `<polyline points="${tr.map((r) => tx(r[0]).toFixed(1) + ',' + ty(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[k - 1]}" stroke-width="2.5"/>`).join('')}
      ${tr.filter((r) => r[0] % 5 === 0).map((r) => `<text x="${tx(r[0]).toFixed(1)}" y="${TH + 11}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, r[0]).slice(0, 5)}</text>`).join('')}</svg>${cols ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-2">${cols}</div>` : ''}`);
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
    if (!(x.mid.fights || []).length) return `${secMidBox(M, W)}<div class="panel rounded-2xl p-4 text-sm text-slate-300">${W.midNone}</div>`;
    if (wFi >= x.mid.fights.length) wFi = -1;
    return `${fightChips(M, W)}${secMidHits(M, W)}${secMidCards(M, W)}${secArkEng(M, W)}${secMidTroops(M, W)}${secMidPlayers(M, W)}${secMidBox(M, W)}
      <details class="panel rounded-2xl p-3 text-[11px] text-slate-400"><summary class="cursor-pointer text-sky-300">ℹ️ ${W.how}</summary><p class="mt-1">${W.howTxt}</p></details>`;
  }

  // ---------- 🏺 Ark & Anubis (Überblick) ----------
  function secArk(M, W) {
    const ev = M.ev.filter((e) => /rune|ark|flag/i.test(String(e[2])) && !/boss|anubis|soon|prepare|bald/i.test(String(e[2])));
    const rows = ev.map((e) => ({ t: String(e[0]).slice(0, 5), ic: evInfo(e[2])[0], tx: (evInfo(e[2])[1] || e[2]) + (mdGet(e, 'player_name') ? ' · ' + mdGet(e, 'player_name') : ''), tag: e[3] }));
    const x = M.x; if (x) bossKills(M).forEach((k) => rows.push({ t: clk(M, k.t), ic: '🐍', tx: `${W.anubis} ${k.i + 1}${k.wave ? ` (${lang() === 'de' ? 'Welle' : 'wave'} ${k.wave})` : ''}: ${k.open ? (lang() === 'de' ? 'letzter Treffer ' : 'last hit ') + (k.tag || '?') + (k.pl ? ' · ' + k.pl : '') : W.anTaken(k.tag || (lang() === 'de' ? 'unbekannt' : 'unknown'), k.pl)}`, tag: k.tag }));
    (x && x.mid.fights || []).forEach((f, i) => rows.push({ t: clk(M, f.a), ic: '⚔️', tx: `${W.midF} ${W.ark} ${i + 1} (${clk(M, f.a)}–${clk(M, f.b)})`, tag: '' }));
    rows.sort((a, b) => String(a.t || '').localeCompare(String(b.t || '')));
    return panel('🏺 ' + W.arkT, rows.length ? `<div class="space-y-0.5">${rows.map((r) => `<div class="flex flex-wrap gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400 w-11">${esc(r.t)}</b><span>${r.ic}</span><span class="text-slate-200">${esc(r.tx)}</span>${r.tag ? `<b style="color:${alCol(M, r.tag)}">${esc(r.tag)}</b>` : ''}</div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${W.arkNone}</div>`);
  }

  // ---------- v3: Zusätze (Ergebnis, Anordnen/Einklappen, Midcall, Kasten, Start-Statistik, Gebäude-Karte) ----------
  const WX3 = () => lang() === 'de' ? {
    res: 'Ergebnis', occ: 'Besatzung', ark: 'Ark of Osiris', prov: 'Versorgung', tot: 'Gesamt', tp: 'Teleports', kills: 'Total Kills', sev: 'Schwer verwundet', resG: 'Geheilte Truppen',
    arr: '✏️ Anordnen', arrDone: '✓ Fertig', reset: '↺ Standard', marks: 'Markierungen',
    mc: 'Midcall', mcSet: 'Midcall-Zeit (Uhrzeit, z. B. 21:30:05)', mcPick: 'Wähle oben einen Mittelkampf (Ark 1, Ark 2 …), um den Midcall einzutragen.', mcNone: 'Noch kein Midcall eingetragen.', mcList: 'Ankunft in der Mitte nach dem Midcall', mcLate: 'spät', mcOnly: 'Nur die Leitung kann den Midcall eintragen.',
    box: '📐 Mitte-Kasten anpassen', boxD: 'Gilt für dieses Kingdom ab dem nächsten Upload (vorhandene Matches bitte neu hochladen).', boxW: 'Breite (Wand zu Wand)', boxL: 'Länge (entlang der Wände)', boxS: 'Verschieben', boxReset: 'Standard',
    pairsAll: 'alle', pairsHint: 'Märsche antippen, um sie anzuzeigen.', names: '🏷️ Namen', tps: '📍 TPs', rngPl: '⏱️ nur seine Märsche', rngAll: '⏱️ ganzes Spiel', startMin: 'Start-Zeitraum',
    info: 'Info', at: 'um', sStat: 'Start-Statistik', disp: 'erster Marsch', afkS: 'AFK beim Start (kein Marsch in 30 s)', firstRally: 'Erste Rally', firstHit: 'Erster Kampf', ball: 'Ball', ballSet: '⚽ Ball setzen', ballHint: 'Lane wählen und dann auf die Karte tippen, wo der Ball war.', ballAll: 'alle am Ball nach', ballMed: 'Ø am Ball', lane: 'Lane', noData: '–', sec: 's',
    bCard: 'Gebäude', bRally: 'Rallys', bGarn: 'Garnison', bFill: 'Filling', bOwn: 'Besitz', bClose: '✖', bHint: 'Gebäude auf der Karte antippen für Rallys, Garnison und Filling.', top: 'Obere Hälfte (Iset)', bot: 'Untere Hälfte (Seth)',
    bars: 'Balken', lines: 'Linien', sum: 'Summe', delSt: 'Match aus den übernommenen Dateien löschen?'
  } : {
    res: 'Result', occ: 'Occupation', ark: 'Ark of Osiris', prov: 'Provisions', tot: 'Total', tp: 'Teleports', kills: 'Total kills', sev: 'Severely wounded', resG: 'Healed troops',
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
    const R = WX3(), R5 = WX5(); if (!M.al.some((a) => a.sd) && !M.x) return '';
    const de = lang() === 'de', fill = M.al.map((a) => fillData(M).filter((r) => r[6] === a.tag).reduce((s, r) => s + (r[8] || 0), 0)), sadS = M.x && M.x.sad ? M.al.map((a, ti) => [M.x.sad.reduce((s, r) => s + (r[3 + ti] || 0), 0), M.x.sad.reduce((s, r) => s + (r[1 + ti] || 0), 0)]) : null;
    const val = (a, k) => (a.sd && a.sd[k] != null ? (k === 'kills' || k === 'sev' || k === 'res' ? short(a.sd[k]) : fmt(a.sd[k])) : '–');
    const rows = [['occ', R.occ], ['ark', R.ark], ['prov', R.prov], ['tp', R.tp], ['kills', R.kills], ['sev', R.sev], ['res', R.resG]].map(([k, l]) => [l, M.al.map((a) => val(a, k))]);
    rows.unshift([R5.players, M.al.map((a) => fmt(a.n || 0))]); rows.push([de ? '🧱 Filling (Truppen)' : '🧱 Filling (troops)', fill.map((v) => short(v))]); if (sadS) { rows.push([de ? '🌱 Frische Märsche' : '🌱 Fresh marches', sadS.map((v) => fmt(v[0]))]); rows.push([de ? '😢 Traurige Märsche' : '😢 Sad marches', sadS.map((v) => fmt(v[1]))]); }
    const A = M.al[0] || {}, B = M.al[1] || {};
    const line = (l, v, big) => `<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-ink-800 py-1"><span class="text-left tabular-nums ${big ? 'font-display text-2xl' : 'text-sm'}" style="color:${ALC[0]}">${v[0]}</span><span class="text-center text-[11px] ${big ? 'font-bold text-white' : 'text-slate-300'}">${l}</span><span class="text-right tabular-nums ${big ? 'font-display text-2xl' : 'text-sm'}" style="color:${ALC[1]}">${v[1]}</span></div>`;
    return panel('🏆 ' + R.res, `<div class="grid grid-cols-[1fr_auto_1fr] gap-3 text-xs font-bold"><span style="color:${ALC[0]}">${esc(A.tag || '')}</span><span></span><span class="text-right" style="color:${ALC[1]}">${esc(B.tag || '')}</span></div>
      ${line(R.tot, M.al.map((a) => fmt((a.sd || {}).tot || a.score || 0)), true)}${rows.map(([l, v]) => line(l, v)).join('')}`);
  }
  // ---- Einklappen + Anordnen für jede Seite (nach dem Zeichnen) ----
  const PREF = { ord: {}, col: {}, open: {} };
  try { const p = JSON.parse(LS.get('aoo_pref3', 'null')); if (p) Object.assign(PREF, p); } catch (e) { /* egal */ }
  let prefTimer = null;
  function savePref() {
    LS.set('aoo_pref3', JSON.stringify(PREF)); clearTimeout(prefTimer);
    prefTimer = setTimeout(async () => { const sb = db(), me = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null; if (!sb || !me) return;
      try { const r = await sb.from('aoo_prefs').select('data').eq('user_id', me).maybeSingle(); if (r.error) return; const d = Object.assign({}, (r.data && r.data.data) || {}, { pref: PREF }); await sb.from('aoo_prefs').upsert({ user_id: me, data: d }); } catch (e) { /* egal */ } }, 1500);
  }
  let prefLoaded = false;
  async function loadPref() { if (prefLoaded) return; prefLoaded = true; const sb = db(), me = window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null; if (!sb || !me) return;
    try { const r = await sb.from('aoo_prefs').select('data').eq('user_id', me).maybeSingle(); const p = r.data && r.data.data && r.data.data.pref; if (p && typeof p === 'object') { Object.assign(PREF, p); LS.set('aoo_pref3', JSON.stringify(PREF)); render(); } } catch (e) { /* egal */ } }
  const ckeyOf = (el, i) => { const h = el.querySelector('.font-display'); const t = h ? h.textContent.replace(/[▾▸⏫⏬⬆⬇✏️↺✖]/g, '').replace(/[\d().,:·–+%]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) : ''; return t || ('#' + i); };
  // ℹ️ kurze Erklärungen zu schwer verständlichen Feldern (Treffer über den Titel)
  const INFO = [
    [/gesamt-score mitte|overall mid score/i, 'Durchschnitt aus Engagement, Aktivität, Wutkontrolle und Flächenschaden in den Mittelkämpfen (0–100). Höher = besser.', 'Average of engagement, activity, rage control and AoE in the mid fights (0–100). Higher = better.'],
    [/ark-engagement|ark engagement/i, 'Wer war rechtzeitig vor dem Ark-Spawn (oder Midcall) im Mitte-Kasten? Pünktlich = 100, zu spät = Abzug je Sekunde, nicht da = 0.', 'Who was in the mid box in time before the ark spawn (or mid call)? On time = 100, late = minus per second, missing = 0.'],
    [/punkte durch gebäudeverlust|points lost/i, 'Geschätzt: so viele Besatzungspunkte hätte das Team zusätzlich, wenn es das Gebäude bis zum Rückerobern bzw. Ende gehalten hätte.', 'Estimated: occupation points the team would have gained if it had kept the building until retaking it or the end.'],
    [/punkte-aufteilung|score breakdown/i, 'Gesamtscore aufgeteilt: Besatzung (Gebäude halten), Ark (Abliefern) und Versorgung (Sammeln).', 'Total score split into occupation (holding buildings), ark (delivering) and provisions (gathering).'],
    [/punkteverlauf|score over time/i, 'Gesamtscore beider Teams über die Zeit. Mit Maus/Finger drüberfahren zeigt die Werte.', 'Total score of both teams over time. Hover/tap for the values.'],
    [/truppen im mitte-kasten|troops in the mid box/i, 'Summe der Truppen beider Teams, die gerade im Mitte-Kasten stehen. Gelbe Linie = Ark-Spawn, Feld davor = Momentaufnahme.', 'Sum of troops of both teams standing in the mid box. Yellow line = ark spawn, area before = snapshot.'],
    [/märsche pro lane|marches per lane/i, 'Wie viele Märsche in welcher Lane gekämpft haben.', 'How many marches fought in which lane.'],
    [/frische & traurige|fresh & sad/i, 'Frisch = neuer Marsch kommt raus. Traurig = Marsch hat 0 Truppen (zurück in die Stadt). Oben erstes, unten zweites Team.', 'Fresh = new march comes out. Sad = march has 0 troops (back to city). Top first, bottom second team.'],
    [/übermacht|outnumbered/i, 'Momente, in denen ein Team mindestens doppelt so viele Gegner gegen sich hatte.', 'Moments when a team faced at least twice as many enemies.'],
    [/^\W*rotation/i, 'Wechsel von Märschen zwischen Lanes. Viele Wechsel = viel Umherlaufen.', 'Moves of marches between lanes. Many moves = a lot of walking around.'],
    [/leerlauf|idle/i, 'Zeiten, in denen Märsche standen, ohne zu laufen oder anzugreifen.', 'Times when marches stood without walking or attacking.'],
    [/stillstand ohne kampf|standing still/i, 'Märsche, die mindestens die eingestellten Sekunden stillstanden, ohne zu kämpfen (Garnison ausgenommen).', 'Marches standing still for at least the set seconds without fighting (garrison excluded).'],
    [/start-statistik|start statistics/i, 'Erste Minuten: wann jeder losgelaufen ist, wer AFK war, erste Rally und erster Kampf, pro Lane.', 'First minutes: when everyone left, who was AFK, first rally and first fight, per lane.'],
    [/ark-träger|ark carrier/i, 'Wer die Ark wann getragen hat. ▲ aufgenommen, ▼ fallen gelassen, 🏁 abgeliefert.', 'Who carried the ark when. ▲ picked up, ▼ dropped, 🏁 delivered.'],
    [/gebäude-besitz|building ownership/i, 'Wer welches Gebäude wann gehalten hat. Balken antippen für Dauer.', 'Who held which building when. Tap a bar for the duration.'],
    [/füller-rangliste|filler ranking/i, 'Wer wie viele Truppen in Gebäude gefüllt hat, pro Team.', 'Who filled how many troops into buildings, per team.'],
    [/^\W*tps\b/i, 'Start-Aufstellung und Obelisk-Teleports mit Reihenfolge und Zeit, verglichen mit dem Plan.', 'Start formation and obelisk teleports with order and time, compared with the plan.'],
    [/bälle|balls/i, 'Lila Ziele, die die Leitung setzt: wer ist wann angekommen.', 'Purple targets set by leadership: who arrived when.'],
    [/kampf-punkte|combat points/i, 'Kampf-Punkte = persönliche Punkte aus Kills (rund 23 Kills = 1 Punkt).', 'Combat points = personal points from kills (about 23 kills = 1 point).']
  ];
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
        if (h && !h.querySelector('[data-aoo-info]')) { const tt = h.textContent || ''; const inf = INFO.find((r) => r[0].test(tt.replace(/^[^A-Za-zÄÖÜäöü]+/, ''))) || INFO.find((r) => r[0].test(tt)); if (inf) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-aoo-info', lang() === 'de' ? inf[1] : inf[2]); b.className = 'ml-2 align-middle text-[11px] px-1.5 py-0.5 rounded-md border border-sky-500/50 text-sky-300 hover:bg-sky-500/10 font-sans'; b.textContent = 'ℹ️ Info'; h.appendChild(b); } }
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
      const q = lifeAt(l, Math.min(l.b, s1)); if (q && l.a <= s1) { const p = g2i([q[0], q[1]]); const z = zm(inBoxUI(q[0], q[1]) ? 0 : imgZone(p[0], p[1])); o.zc[z] = (o.zc[z] || 0) + 1; } });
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
      <div class="mt-1 space-y-1">${[5, 4, 3, 2, 1].filter((z) => T_.lanes[z]).map((z) => { const L_ = T_.lanes[z].slice().sort((p, q) => (p.d || 0) - (q.d || 0));
        return `<div class="rounded bg-ink-900/60 px-2 py-1 text-[11px]"><b class="text-gold-200">${zn(z)} (${L_.length})</b>
          <div class="text-slate-300" translate="no">${L_.map((o) => `${esc(o.n)} <span class="text-slate-500">+${o.d}${R.sec}${rl(o)}</span>`).join(' · ')}</div></div>`; }).join('')}</div></div>`).join('')}</div>`);
  }
  const inBoxUI = (x, y) => { const B = boxCur(); const s = x + y, d = x - y; return s >= B.s0 && s <= B.s1 && d >= B.d0 && d <= B.d1; };
  // ---- Gebäude-Karte (Karte & Ereignisse) ----
  const BPOS = { oi_3: [987.7, 1167.8], oi_1: [987.7, 1262.8], oi_2: [892.7, 1167.8], os_1: [1167.7, 987.8], os_2: [1262.7, 987.8], os_3: [1167.7, 892.8], sow_w: [962.7, 1082.8], sol_s: [962.7, 892.8], sky_e: [1252.7, 1172.8], sky_w: [902.7, 982.8], da_n: [1132.7, 1162.8], da_s: [1022.7, 992.8], ob_w: [872.7, 1082.8], ob_n: [1102.7, 1262.8], sow_e: [1192.2, 1072.9], sol_n: [1192.7, 1262.8], ob_e: [1282.7, 1072.8], ob_s: [1052.7, 892.8] };   // echte Spiel-Koordinaten
  const bNear = (gx, gy, r) => { let b = null, d = 1e9; BLD.forEach((q) => { const g = BPOS[q.id], e = Math.hypot(g[0] - gx, g[1] - gy); if (e < d) { d = e; b = q; } }); return d < r ? b : null; };
  const bAt = (gx, gy) => (typeof gx !== 'number' ? null : bNear(gx, gy, 15));
  const halfOf = (b) => { const [x1, y1] = ANUBIS.A1, [x2, y2] = ANUBIS.A2; return (x2 - x1) * (b.y - y1) - (y2 - y1) * (b.x - x1) < 0 ? 0 : 1; };
  function bldCard(M, t) {
    const R = WX3(); if (!wBld) return `<div class="text-[11px] text-slate-500">🏛️ ${R.bHint}</div>`;
    const b = bById(wBld); if (!b) return ''; const inR = (m) => m >= mT[0] && m <= mT[1] + 1;
    const secM = (tm) => { const s = M.x ? clkToSec(M, String(tm).slice(0, 8)) : null; return s != null ? s / 60 : null; };
    const reps = (M.rep || []).filter((r) => { const bb = bAt(r[25], r[26]); return bb && bb.id === b.id; }).filter((r) => { const m = secM(r[0]); return m == null || inR(m); });
    const ral = reps.filter((r) => (r[18] || 0) > 450000); const garn = {}; reps.forEach((r) => { const g = String(r[1] || '').split(' / ')[0].trim(); if (g && String(r[1]).includes(' / ')) garn[g + '|' + r[2]] = (garn[g + '|' + r[2]] || 0) + 1; });
    const fills = fillData(M).filter((r) => r[2] === b.id).filter((r) => { const m = secM(r[0]); return m == null || inR(m); });
    const own = (owners(M).O[b.id] || []).filter((g) => g[1] / 60 >= mT[0] && g[0] / 60 <= mT[1] + 1);
    const fs = M.al.map((a) => fills.filter((r) => r[6] === a.tag).reduce((p, r) => p + (r[8] || 0), 0));
    const line = (a, b_, c, col) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${a}</span><span class="truncate" ${col ? `style="color:${col}"` : ''} translate="no">${b_}</span><span class="tabular-nums">${c}</span></div>`;
    return panel(`🏛️ ${esc(bName(b, t))} <button type="button" data-aoo-mbld="" class="ml-2 text-xs text-slate-400 hover:text-red-300">${R.bClose}</button>`, `<div class="grid lg:grid-cols-2 gap-3">
      <div><div class="text-[10px] uppercase tracking-wider text-slate-500">⚔️ ${R.bRally} (${ral.length})</div>${ral.map((r) => line(esc(String(r[0]).slice(0, 5)), `${esc(r[3])} <span class="text-slate-400">${esc([r[5], r[7]].filter(Boolean).join(' + '))}</span>`, short(r[18]), alCol(M, r[4]))).join('') || `<div class="text-xs text-slate-500">–</div>`}
        <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">🛡️ ${R.bGarn}</div>${Object.entries(garn).map(([k, n]) => { const [g, tag] = k.split('|'); return line('', esc(g), n + '×', alCol(M, tag)); }).join('') || `<div class="text-xs text-slate-500">–</div>`}</div>
      <div><div class="text-[10px] uppercase tracking-wider text-slate-500">🧱 ${R.bFill} (${fills.length}) · ${M.al.map((a, i) => `<span style="color:${ALC[i]}">${esc(a.tag)} ${short(fs[i])}</span>`).join(' · ')}</div>${fills.map((r) => line(esc(bevT(r)), `${esc(r[5])} <span class="text-slate-400">${esc(r[7] || '')}</span>`, short(r[8]), alCol(M, r[6]))).join('') || `<div class="text-xs text-slate-500">–</div>`}
        <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">🏳️ ${R.bOwn}</div>${own.map((g) => line('', `<b style="color:${alCol(M, g[2])}">${esc(g[2])}</b>`, `${clk(M, g[0])}–${clk(M, g[1])} · ${Math.round((g[1] - g[0]) / 60)} ${WX().min}`)).join('') || `<div class="text-xs text-slate-500">–</div>`}</div></div>`);
  }

  // ---------- v4: Ark-Spawn & Engagement, Ark-Träger, Punkte-Aufteilung, Gebäudeverlust, AFK, TPs, Bälle ----------
  const WX4 = () => lang() === 'de' ? {
    arkE: 'Ark-Engagement', arkAll: 'Gesamt', arkSp: 'Ark-Spawn', arkWin: 'Märsche sollen so viele Minuten vor dem Ark-Spawn in der Mitte sein', arkCall: 'Eigener Midcall für diese Ark (Uhrzeit)', arkCallD: 'leer = Regel oben', dl: 'Soll-Zeit',
    ok: 'pünktlich', late: 'zu spät', no: 'nicht da', score: 'Score', onTime: 'pünktlich', tot: 'Gesamt über alle Arks', arkN: 'Ark', none: 'Keine Ark-Spawns im Replay (Ordner neu hochladen).', only: 'Nur die Leitung kann die Zeiten einstellen.',
    carry: 'Ark-Träger', carryT: 'getragen', pts: 'Punkte', deliv: 'abgeliefert', drop: 'nicht abgeliefert', parts: 'Punkte-Aufteilung', occ: 'Besatzung', ark: 'Ark', prov: 'Versorgung', partsNone: 'Keine Aufteilung vorhanden (Ordner neu hochladen).',
    loss: 'Punkte durch Gebäudeverlust', lossD: 'So viele Punkte hätte das Team mehr, wenn es das Gebäude nicht verloren hätte (bis zur Rückeroberung oder bis Spielende).', rate: 'Punkte/Min. je Gebäude', bonus: '1. Eroberung', wait: 'Punkte zählen erst, wenn die Eroberung fertig ist: 3 Min. beim ersten Mal, 2 Min. bei einer Übernahme, 1 Min. beim Zurückholen vor Ablauf. Mehr Punkte aus Gebäuden gibt es durch Nomarch (+30 %, 5 Min.) und nach einem besiegten Anubis (+15 %, 4 Min.; sind beide innerhalb von 4 Min. besiegt, +25 %).', missed: 'verpasst', lostTo: 'verloren an', back: 'zurück', never: 'nicht zurückgeholt', est: '≈ geschätzt',
    afk: '💤 AFK', afkS: 'ab Sekunden', afkG: 'mit Garnison', afkL: 'Stillstand ohne Kampf', afkNone: 'Kein Stillstand in diesem Zeitraum.', where: 'wo', dur: 'Dauer',
    showAll: '👥 alle zeigen', tpE: 'Entry-TP (Start-Aufstellung)', tpO: 'Obelisk-TPs', tpNone: 'Keine TP-Daten (Ordner neu hochladen).', toMid: 'Richtung Mitte', plan: 'Plan', notPlan: 'nicht im Plan', missP: 'fehlt laut Plan', early: 'zu früh', other: 'andere Stelle',
    balls: 'Bälle', ballNew: '🟣 Ball setzen', ballDone: '✓ Fertig', ballHint: 'Auf die Karte tippen, wohin die Märsche laufen sollen (Team oben wählen). Mehrere Bälle möglich.', arrived: 'angekommen', notArr: 'nicht angekommen', first: 'erster', last: 'letzter', ballNone: 'Noch keine Bälle gesetzt.',
    rallyL: 'Rally', joined: 'in Rally', miss: 'Im Replay fehlen Stücke', missD: 'In diesem Zeitraum fehlen Märsche und Kämpfe. Im Replay dorthin springen, warten bis es geladen ist, und den Ordner neu hochladen.', dup: (a, d) => `Das Match ${a} vom ${d} gibt es schon. Altes ersetzen (löschen)?`,
    clear: '✖', pickPl: 'Spieler wählen …'
  } : {
    arkE: 'Ark engagement', arkAll: 'Total', arkSp: 'Ark spawn', arkWin: 'Marches should be in the middle this many minutes before the ark spawns', arkCall: 'Own mid call for this ark (clock)', arkCallD: 'empty = rule above', dl: 'Target time',
    ok: 'on time', late: 'late', no: 'missing', score: 'Score', onTime: 'on time', tot: 'Total over all arks', arkN: 'Ark', none: 'No ark spawns in the replay (re-upload the folder).', only: 'Only leadership can set the times.',
    carry: 'Ark carrier', carryT: 'carried', pts: 'points', deliv: 'delivered', drop: 'not delivered', parts: 'Score breakdown', occ: 'Occupation', ark: 'Ark', prov: 'Provisions', partsNone: 'No breakdown available (re-upload the folder).',
    loss: 'Points lost by losing buildings', lossD: 'The team would have this many more points if it had not lost the building (until it was retaken or the match ended).', rate: 'Points/min per building', bonus: '1st capture', wait: 'Points only count once the capture is finished: 3 min the first time, 2 min for a takeover, 1 min when retaking before it completes. Buildings give more points with Nomarch (+30%, 5 min) and after killing an Anubis (+15%, 4 min; +25% if both die within 4 min).', missed: 'missed', lostTo: 'lost to', back: 'back', never: 'not retaken', est: '≈ estimated',
    afk: '💤 AFK', afkS: 'from seconds', afkG: 'incl. garrison', afkL: 'Standing still without fighting', afkNone: 'No standing still in this period.', where: 'where', dur: 'duration',
    showAll: '👥 show all', tpE: 'Entry TP (start formation)', tpO: 'Obelisk TPs', tpNone: 'No TP data (re-upload the folder).', toMid: 'towards the middle', plan: 'Plan', notPlan: 'not in plan', missP: 'missing per plan', early: 'too early', other: 'other spot',
    balls: 'Balls', ballNew: '🟣 Set ball', ballDone: '✓ Done', ballHint: 'Tap the map where the marches should go (choose the team above). Several balls possible.', arrived: 'arrived', notArr: 'not arrived', first: 'first', last: 'last', ballNone: 'No balls set yet.',
    rallyL: 'Rally', joined: 'in rally', miss: 'Parts of the replay are missing', missD: 'Marches and fights are missing in this period. Jump there in the replay, wait until it has loaded and upload the folder again.', dup: (a, d) => `The match ${a} from ${d} already exists. Replace (delete) the old one?`,
    clear: '✖', pickPl: 'Choose player …'
  };
  let wRally = true, wErr = false, wEff = false, wGath = false, wArkI = -1, wArkL = false, wAfk = false, wAfkS = 20, wAfkG = false;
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
  // ---- Ark-Spawns (nur echte: eine neue Ark erst nach dem Abliefern der vorigen), Träger, Punkte ----
  const isAppear = (t) => /ark appeared|flags appeared|flaggen erschienen|flag_refresh\d*$/i.test(String(t)) && !/soon|prepare|bald/i.test(String(t));
  const isPick = (t) => /(ark|rune).*(picked|aufgenommen|aufgehoben)/i.test(String(t));
  const isDeliv = (t) => /(ark|rune).*(deliver|abgegeben|abgeliefert)/i.test(String(t));
  function arkSpawns(M) {
    if (M._sp) return M._sp; const E = M.ev.map((e) => ({ s: evSec(M, e), k: isAppear(e[2]) ? 'a' : isDeliv(e[2]) ? 'd' : '' })).filter((e) => e.k).sort((a, b) => a.s - b.s);
    const SP = []; let open = false; E.forEach((e) => { if (e.k === 'a' && !open) { SP.push(e.s); open = true; } else if (e.k === 'd') open = false; });
    M._sp = SP; return SP;
  }
  const partAt = (M, tag, m, k) => { const R = (M.tlp || {})[tag] || []; let v = 0; for (const r of R) { if (r[0] <= m) v = r[k]; else break; } return v; };
  function arkCarry(M) {   // jede Aufnahme ist ein Abschnitt; Ark-Nummer = Anzahl Ablieferungen davor
    if (M._ac) return M._ac;
    const E = M.ev.filter((e) => isPick(e[2]) || isDeliv(e[2]) || isDrop(e[2])).map((e, i) => ({ s: evSec(M, e), dr: isDrop(e[2]), up: isPick(e[2]), tag: e[3], n: mdGet(e, 'player_name'), i })).sort((a, b) => a.s - b.s || (a.up ? 0 : 1) - (b.up ? 0 : 1) || a.i - b.i);
    const R = []; let ark = 0, cur = null;
    E.forEach((e) => { if (e.dr) { const c = R.slice().reverse().find((q) => q.n === e.n && q.b == null && q.dr == null); if (c) { c.dr = e.s; if (cur === c) cur = null; } return; } if (e.up) { if (cur) cur.nx = e.s; cur = { ark, a: e.s, n: e.n, tag: e.tag, b: null, nx: null, re: R.some((q) => q.ark === ark) }; R.push(cur); } else { if (cur && (!e.n || cur.n === e.n || cur.tag === e.tag)) { cur.b = e.s; } ark++; cur = null; } });
    R.forEach((r) => { r.pts = r.b != null && M.tlp ? partAt(M, r.tag, Math.floor(r.b / 60) + 1, 2) - partAt(M, r.tag, Math.floor(r.a / 60) - 1, 2) : null; });
    M._ac = R; return R;
  }
  function carryLife(M, c) {   // der Marsch, der die Ark trägt: beim Aufheben am nächsten an der Mitte bzw. an der Stelle, wo sie zuletzt lag
    if (c.l !== undefined) return c.l; const C = arkCarry(M), i = C.indexOf(c), pv = C[i - 1]; let at_ = [1077.1, 1077.1];
    if (pv && pv.ark === c.ark) { const l = carryLife(M, pv), q = l && lifeAt(l, Math.max(l.a, Math.min(l.b, pv.dr != null ? pv.dr : c.a))); if (q) at_ = q; }
    let b = null, d = 1e9; lives(M).forEach((l) => { if (l.n !== c.n || l.a > c.a + 5 || l.b < c.a) return; const q = lifeAt(l, Math.max(l.a, c.a)); if (!q) return; const en = c.b != null ? c.b : c.dr != null ? c.dr : c.a, e = Math.hypot(q[0] - at_[0], q[1] - at_[1]) + (l.b < en - 5 ? 500 : 0) - (c.b != null && Math.abs(l.b - en) <= 3 ? 40 : 0); if (e < d) { d = e; b = l; } });
    Object.defineProperty(c, 'l', { value: b, enumerable: false, configurable: true }); return b;
  }
  const carryEnd = (M, c) => { if (c.b != null) return c.b; if (c.dr != null) return c.dr; const L = M.x ? lives(M).filter((l) => l.n === c.n && l.a <= c.a + 5 && l.b >= c.a) : []; const lb = L.length ? Math.max(...L.map((l) => l.b)) : null; const nx = c.nx != null ? c.nx : c.a + 600; return lb != null ? Math.min(lb, nx) : nx; };
  const tri = (x, y, up, col, tt, tm) => `<g><path d="${up ? `M${x - 11},${y + 9} L${x + 11},${y + 9} L${x},${y - 11} Z` : `M${x - 11},${y - 9} L${x + 11},${y - 9} L${x},${y + 11} Z`}" fill="${col}" stroke="#000" stroke-width="2"><title>${esc(tt)}</title></path><text x="${x}" y="${y + 26}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">${esc(tm)}</text></g>`;
  function carryLayer(M, R, only) {
    if (!M.x) return ''; let h = '';
    arkCarry(M).forEach((c) => { if (only != null && only >= 0 && c.ark !== only) return; const end = carryEnd(M, c); if (R && (end < R[0] || c.a > R[1])) return;
      const cl = carryLife(M, c); if (cl) h += lifeLine(M, cl, [c.a, end], true, false, '#facc15');
      const at = (s) => { const l = cl; const q = l && lifeAt(l, Math.max(l.a, Math.min(l.b, s))); return q ? g2i([q[0], q[1]]) : null; };
      const p0 = at(c.a); if (p0) h += tri(p0[0], p0[1], true, '#22c55e', `${WX4().arkN} ${c.ark + 1} · ${c.n} ${lang() === 'de' ? 'aufgenommen' : 'picked up'} ${clk(M, c.a)}`, clk(M, c.a).slice(0, 5)) + `<text x="${(p0[0] + 16).toFixed(1)}" y="${(p0[1] - 12).toFixed(1)}" font-size="17" font-weight="800" fill="#facc15" stroke="#000" stroke-width="5" paint-order="stroke">${WX4().arkN} ${c.ark + 1} · ${esc(c.n)}</text>`;
      if (c.b != null) { const p1 = at(c.b); if (p1) h += `<text x="${p1[0].toFixed(1)}" y="${(p1[1] + 8).toFixed(1)}" text-anchor="middle" font-size="26">🏁<title>${esc(c.n)} · ${clk(M, c.b)}</title></text><text x="${p1[0].toFixed(1)}" y="${(p1[1] + 30).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">${clk(M, c.b).slice(0, 5)}</text>`; }
      else { const p1 = at(end); if (p1) h += tri(p1[0], p1[1], false, '#ef4444', `${c.n} ${lang() === 'de' ? 'fallen gelassen' : 'dropped'} ~${clk(M, end)}`, clk(M, end).slice(0, 5)); } });
    return h;
  }
  let wArkSel = -1;
  const arkSelChips = (M) => { const n = Math.max(arkSpawns(M).length, ...arkCarry(M).map((c) => c.ark + 1), 0); if (!n) return ''; const ch = (i, l) => `<button type="button" data-aoo-warksel="${i}" aria-pressed="${wArkSel === i}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${l}</button>`;
    return `<span class="inline-flex flex-wrap gap-1">${ch(-1, lang() === 'de' ? 'alle Arks' : 'all arks')}${Array.from({ length: n }, (_, i) => ch(i, `🏺 ${i + 1}`)).join('')}</span>`; };
  function secCarry(M) {
    const R4 = WX4(), C = arkCarry(M); if (!C.length) return ''; const SP = arkSpawns(M); const n = Math.max(SP.length, ...C.map((c) => c.ark + 1));
    return panel('🏺 ' + R4.carry, `<div class="space-y-2">${Array.from({ length: n }, (_, i) => { const L = C.filter((c) => c.ark === i), d = L.find((c) => c.b != null);
      return `<div class="rounded-xl bg-ink-950/60 p-2"><div class="flex flex-wrap justify-between gap-2 text-xs"><b class="text-gold-200">🏺 ${R4.arkN} ${i + 1}${SP[i] != null ? ` · ${lang() === 'de' ? 'Spawn' : 'spawn'} ${clk(M, SP[i])}` : ''}</b>${d ? `<span class="text-emerald-300">🏁 ${clk(M, d.b)} · <b style="color:${alCol(M, d.tag)}">${esc(d.tag)}</b> ${esc(d.n)}${d.pts ? ' · +' + fmt(d.pts) + ' ' + R4.pts : ''}</span>` : `<span class="text-red-300">${R4.drop}</span>`}</div>
        <div class="mt-1 space-y-0.5">${L.map((c) => { const end = carryEnd(M, c); return `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-900/60 px-2 py-0.5"><span translate="no"><span class="text-emerald-400">▲</span> <b style="color:${alCol(M, c.tag)}">${esc(c.n || '?')}</b> <span class="text-slate-400">${esc(c.tag || '')} · ${clk(M, c.a)} → ${clk(M, end)}</span></span><span class="tabular-nums ${c.b != null ? 'text-emerald-300' : 'text-red-300'}">${c.b != null ? '🏁 ' + mmss(c.b - c.a) : '<span class="text-red-400">▼</span> ' + mmss(end - c.a)}</span></div>`; }).join('')}</div></div>`; }).join('')}</div>`);
  }
  // ---- Ark-Engagement (pro Ark eigene Regel: X Min. vor Spawn oder eigener Midcall) ----
  const arkCfg = (i) => { const c = Object.assign({}, ((st && st.arkCfg && st.arkCfg[selM]) || {})[i] || {}); const lc = st && st.arkCall && st.arkCall[selM] && st.arkCall[selM][i], mc = st && st.midCall && st.midCall[selM] && st.midCall[selM][i]; if (c.call == null && lc != null) c.call = lc; if (c.call == null && mc != null) c.call = mc; const D = DEF(); return { min: c.min != null ? +c.min : D.arkWin, call: c.call != null ? +c.call : null, soll: c.soll != null ? +c.soll : D.soll, snap: c.snap != null ? +c.snap : D.snap }; };
  const arkWinM = () => DEF().arkWin;
  function arkEng(M) {
    if (!M.x) return null; const SP = arkSpawns(M); if (!SP.length) return null;
    const key = selM + '|' + JSON.stringify(SP.map((_, i) => arkCfg(i))) + '|' + JSON.stringify(boxCur());
    if (M._ae && M._ae.k === key) return M._ae.v;
    const L = lives(M), byPl = {}; L.forEach((l) => { (byPl[l.pl] = byPl[l.pl] || []).push(l); });
    const A = SP.map((sp, i) => { const cf = arkCfg(i), dl = cf.call != null ? cf.call : sp - cf.min * 60, w0 = Math.min(dl, sp) - 1800, w1 = sp + 300;
      const rows = M.x.pl.map((p, pi) => { let arr = null;
        (byPl[pi] || []).forEach((l) => { if (l.b < w0 || l.a > w1) return; for (let t = Math.max(w0, l.a); t <= Math.min(w1, l.b); t += 4) { if (arr != null && t >= arr) break; const q = lifeAt(l, t); if (q && inBoxUI(q[0], q[1])) { arr = t; break; } } });
        const d = arr == null ? null : Math.round(arr - dl), stt = arr == null ? 'no' : d <= 0 ? 'ok' : 'late';
        return { pi, n: p[0], tag: p[1], arr, d, st: stt, sc: stt === 'ok' ? 100 : stt === 'late' ? Math.max(0, Math.round(100 - d / 1.8)) : 0 }; });
      const inAt = (t) => { const T_ = {}; L.forEach((l) => { if (l.a > t || l.b < t) return; const q = lifeAt(l, t); if (!q || !inBoxUI(q[0], q[1])) return; const o = (T_[l.tag] = T_[l.tag] || { m: 0, p: new Set(), tr: 0 }); o.m++; o.p.add(l.n); o.tr += q[2] || 0; }); return T_; };
      return { i, sp, dl, call: cf.call != null, cf, rows, snapT: sp - cf.snap * 60, snapIn: inAt(sp - cf.snap * 60), spIn: inAt(sp) }; });
    M._ae = { k: key, v: A }; return A;
  }
  const teamArkSc = (A, tag, idx) => { const R = (idx == null ? A : [A[idx]]).filter(Boolean).flatMap((a) => a.rows.filter((r) => r.tag === tag)); return R.length ? Math.round(R.reduce((p, r) => p + r.sc, 0) / R.length) : null; };
  function secArkEng(M, W) {
    const R4 = WX4(), A = arkEng(M); if (!A) return panel('🏺 ' + R4.arkE, `<div class="text-xs text-slate-400">${R4.none}</div>`);
    if (wArkI >= A.length) wArkI = -1;
    const de = lang() === 'de';
    const chip = (i, l) => `<button type="button" data-aoo-warki="${i}" aria-pressed="${wArkI === i}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    const chips = `<div class="flex flex-wrap gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700 w-max max-w-full">${chip(-1, R4.arkAll)}${A.map((a, i) => chip(i, `🏺 ${R4.arkN} ${i + 1} · ${clk(M, a.sp)}`)).join('')}</div>`;
    const teams = M.al.filter((a) => !mAl || a.tag === mAl);
    const stC = { ok: 'text-emerald-300', late: 'text-amber-300', no: 'text-red-300' };
    let body = '';
    if (wArkI >= 0 && A[wArkI]) { const a = A[wArkI], cf = a.cf;
      const inp = (k, v, mx, l) => `<label class="flex items-center gap-2 text-[11px] text-slate-300"><span>${l}</span><input type="number" min="0" max="${mx}" step="${k === 'min' || k === 'snap' ? 0.5 : 1}" value="${v}" data-aoo-warkcfg="${k}" class="w-20 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm tabular-nums"></label>`;
      const set = isLead ? `<div class="mt-2 grid sm:grid-cols-2 gap-1">${inp('min', cf.min, 30, de ? `Minuten vor Spawn in der Mitte (Ark ${wArkI + 1})` : `Minutes before spawn in the middle (ark ${wArkI + 1})`)}${inp('snap', cf.snap, 30, de ? 'Momentaufnahme: Min. vor Spawn' : 'Snapshot: min before spawn')}${inp('soll', cf.soll, 999, de ? 'Soll-Märsche zum Spawn (je Team)' : 'Target marches at spawn (per team)')}
          <form data-aoo-warkcf class="flex flex-wrap items-center gap-2 text-[11px] text-slate-300"><span>${R4.arkCall}</span><input name="mc" value="${a.call ? secToClk(M, a.dl) : ''}" placeholder="${secToClk(M, a.sp - cf.min * 60)}" class="w-24 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm tabular-nums"><button class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">OK</button><span class="text-slate-500">${R4.arkCallD}</span></form></div>` : `<div class="text-[10px] text-slate-500 mt-1">${R4.only}</div>`;
      const sollC = (t) => { const o = a.spIn[t.tag] || { m: 0, p: new Set(), tr: 0 }, ok = !cf.soll || o.m >= cf.soll; return `<div class="rounded-lg px-2 py-1 border ${cf.soll ? (ok ? 'border-emerald-500/60 bg-emerald-500/10' : 'border-red-500/60 bg-red-500/10') : 'border-ink-700'} text-[11px]"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)}</b> ${de ? 'beim Spawn' : 'at spawn'}: <b class="text-white">${o.m}${cf.soll ? ' / ' + cf.soll : ''}</b> ${de ? 'Märsche' : 'marches'} · ${o.p.size} ${de ? 'Spieler' : 'players'} · ${short(o.tr)}</div>`; };
      const snapC = (t) => { const o = a.snapIn[t.tag] || { m: 0, p: new Set(), tr: 0 }; return `<div class="rounded-lg px-2 py-1 border border-ink-700 text-[11px]"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)}</b> ${cf.snap} ${de ? 'Min. vor Spawn' : 'min before spawn'} (${clk(M, a.snapT)}): <b class="text-white">${o.m}</b> ${de ? 'Märsche' : 'marches'} · ${o.p.size} ${de ? 'Spieler' : 'players'} · ${short(o.tr)}<div class="text-slate-400" translate="no">${[...o.p].map(esc).join(', ') || '–'}</div></div>`; };
      body = `${set}<div class="text-[11px] text-slate-400 mt-2">${R4.arkSp} ${clk(M, a.sp)} · ${R4.dl} <b class="text-white">${clk(M, a.dl)}</b>${a.call ? ' (Midcall)' : ` (${cf.min} ${de ? 'Min. vorher' : 'min before'})`}</div>
        <div class="grid ${teams.length > 1 ? 'sm:grid-cols-2' : ''} gap-2 mt-1">${teams.map(sollC).join('')}${teams.map(snapC).join('')}</div>
        <div class="grid ${teams.length > 1 ? 'lg:grid-cols-2' : ''} gap-3 mt-2">${teams.map((t) => { const R = a.rows.filter((r) => r.tag === t.tag).sort((p, q) => (p.arr == null) - (q.arr == null) || (p.d || 0) - (q.d || 0)); const c = (k) => R.filter((r) => r.st === k).length;
        return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, t.tag)}"><div class="flex justify-between text-xs"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)}</b><span>${R4.score} <b class="text-white">${teamArkSc(A, t.tag, wArkI)}</b></span></div>
          <div class="text-[11px] text-slate-300"><span class="text-emerald-300">${c('ok')} ${R4.ok}</span> · <span class="text-amber-300">${c('late')} ${R4.late}</span> · <span class="text-red-300">${c('no')} ${R4.no}</span></div>
          <div class="mt-1 space-y-0.5">${R.map((r) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] rounded bg-ink-900/60 px-2 py-0.5"><span class="truncate" translate="no">${esc(r.n)}</span><span class="tabular-nums text-slate-400">${r.arr != null ? clk(M, r.arr) : '–'}</span><b class="tabular-nums ${stC[r.st]}">${r.st === 'no' ? R4.no : (r.d > 0 ? '+' : '') + r.d + ' s'}</b></div>`).join('')}</div></div>`; }).join('')}</div>`;
    } else {
      body = `<div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${R4.tot}</div><div class="grid ${teams.length > 1 ? 'lg:grid-cols-2' : ''} gap-3 mt-1">${teams.map((t) => { const P = {}; A.forEach((a) => a.rows.filter((r) => r.tag === t.tag).forEach((r) => { const o = (P[r.n] = P[r.n] || { n: r.n, ok: 0, late: 0, no: 0, ls: [], sc: 0 }); o[r.st]++; if (r.st === 'late') o.ls.push(r.d); o.sc += r.sc / A.length; }));
        const R = Object.values(P).sort((p, q) => p.sc - q.sc);
        return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, t.tag)}"><div class="flex flex-wrap justify-between gap-1 text-xs"><b style="color:${alCol(M, t.tag)}">${esc(t.tag)}</b><span>${R4.score} <b class="text-white">${teamArkSc(A, t.tag)}</b> · ${A.map((a, i) => `${R4.arkN} ${i + 1}: ${teamArkSc(A, t.tag, i)}`).join(' · ')}</span></div>
          <div class="mt-1 space-y-0.5">${R.map((o) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] rounded bg-ink-900/60 px-2 py-0.5"><span class="truncate" translate="no">${esc(o.n)}</span><span class="tabular-nums"><span class="text-emerald-300">${o.ok}✓</span> <span class="text-amber-300">${o.late}⏱${o.ls.length ? ' Ø+' + Math.round(o.ls.reduce((p, q) => p + q, 0) / o.ls.length) + 's' : ''}</span> <span class="text-red-300">${o.no}✗</span></span><b class="tabular-nums text-white">${Math.round(o.sc)}</b></div>`).join('')}</div></div>`; }).join('')}</div>`;
    }
    return panel('🏺 ' + R4.arkE, `${chips}${body}`);
  }
  // ---- Punkte-Aufteilung (Besatzung / Ark / Versorgung) ----
  function secScoreParts(M) {
    const R4 = WX4(); if (!M.tlp) return panel('📊 ' + R4.parts, `<div class="text-xs text-slate-400">${R4.partsNone}</div>`);
    const S = M.al.map((a) => (M.tlp[a.tag] || [])); const m1 = Math.max(1, ...S.flatMap((R) => R.map((r) => r[0] + 1))), mx = Math.max(1, ...S.flatMap((R) => R.map((r) => Math.max(r[1], r[2], r[3]))));
    const CW = 900, CH = 220, X_ = (m) => 50 + (m / m1) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);   // r[0] = Minute, der Wert gilt am Ende dieser Minute
    const DS = ['', '10 6', '2 5'];
    let g = [0, .5, 1].map((f) => `<line x1="50" x2="${CW - 20}" y1="${Y_(mx * f)}" y2="${Y_(mx * f)}" stroke="#2e3a55" stroke-dasharray="3 5"/><text x="44" y="${Y_(mx * f) + 4}" text-anchor="end" font-size="11" fill="#64748b">${short(mx * f)}</text>`).join('');
    S.forEach((R, ti) => [1, 2, 3].forEach((k) => { if (!R.length) return; g += `<polyline points="${[[Math.max(-1, R[0][0] - 1), 0, 0, 0]].concat(R).map((r) => X_(r[0] + 1).toFixed(1) + ',' + Y_(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[ti]}" stroke-width="${k === 1 ? 3 : 2.5}" ${DS[k - 1] ? `stroke-dasharray="${DS[k - 1]}"` : ''}/>`; }));
    arkSpawns(M).forEach((s, i) => { g += `<line x1="${X_(s / 60)}" x2="${X_(s / 60)}" y1="10" y2="${CH - 20}" stroke="#facc15" stroke-opacity=".6" stroke-dasharray="4 4"/><text x="${X_(s / 60)}" y="12" text-anchor="middle" font-size="13">🏺<title>${R4.arkN} ${i + 1} · ${clk(M, s)}</title></text>`; });
    for (let m = 0; m <= m1; m += 5) g += `<text x="${X_(m)}" y="${CH - 4}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m).slice(0, 5)}</text>`;
    const leg = `<div class="flex flex-wrap gap-3 text-[11px] text-slate-300"><span>━ ${R4.occ}</span><span>╍ ${R4.ark}</span><span>┈ ${R4.prov}</span>${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)}: ${fmt(partAt(M, a.tag, 1e9, 1))} / ${fmt(partAt(M, a.tag, 1e9, 2))} / ${fmt(partAt(M, a.tag, 1e9, 3))}</b>`).join('')}</div>`;
    return panel('📊 ' + R4.parts, `${leg}<div class="text-[11px] text-slate-300 min-h-[1.2rem]" data-aoo-scinfo>${lang() === 'de' ? '👆 Maus/Finger über den Verlauf für die Werte' : '👆 Hover/tap the chart for values'}</div><svg viewBox="0 0 ${CW} ${CH}" class="w-full h-auto touch-pan-y" data-aoo-sp data-m1="${m1}" data-mx="${mx}" style="cursor:crosshair">${g}<g data-aoo-sch pointer-events="none"></g></svg>`);
  }
  function spHover(sv, clientX) {   // Punkte-Aufteilung: Fadenkreuz wie im Depot
    const M = mList && mList.find((m) => m.id === selM); if (!M || !M.tlp) return; const R4 = WX4();
    const pt = sv.createSVGPoint(); pt.x = clientX; pt.y = 0; const cm = sv.getScreenCTM(); if (!cm) return; const vx = pt.matrixTransform(cm.inverse()).x;
    const CW = 900, CH = 220, m1 = +sv.dataset.m1 || 1, mx = +sv.dataset.mx || 1, m = Math.max(0, Math.min(m1, Math.round(((vx - 50) / (CW - 70)) * m1)));
    const X_ = 50 + (m / m1) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);
    const g = sv.querySelector('[data-aoo-sch]'); if (g) g.innerHTML = `<line x1="${X_}" x2="${X_}" y1="10" y2="${CH - 20}" stroke="#e2e8f0" stroke-width="1.5"/>${M.al.map((a, i) => [1, 2, 3].map((k) => `<circle cx="${X_}" cy="${Y_(partAt(M, a.tag, m - 1, k))}" r="4.5" fill="${ALC[i]}" stroke="#fff" stroke-width="1.5"/>`).join('')).join('')}`;
    const box = sv.parentElement && sv.parentElement.querySelector('[data-aoo-scinfo]');
    if (box) { const v = M.al.map((a) => [1, 2, 3].map((k) => partAt(M, a.tag, m - 1, k))), tot = v.map((r) => r[0] + r[1] + r[2]), d = tot[0] - (tot[1] || 0), lead = d >= 0 ? M.al[0] : M.al[1];
      box.innerHTML = `<b class="tabular-nums text-white">${minClk(M, m)}</b> · ${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)} ${fmt(tot[i])}</b> <span class="text-slate-400">(${R4.occ} ${fmt(v[i][0])} · ${R4.ark} ${fmt(v[i][1])} · ${R4.prov} ${fmt(v[i][2])})</span>`).join(' · ')}${lead ? ` · <b style="color:${alCol(M, lead.tag)}">${esc(lead.tag)} +${fmt(Math.abs(d))}</b>` : ''}`; }
  }
  // ---- Gebäude-Punkte: feste Raten (aus den Replay-Daten gemessen) ----
  // Punkte/Min. je Gebäude, Bonus nur bei der allerersten Eroberung; gezählt wird erst ab voller Eroberung („captured“) bis zur Übernahme durch den Gegner
  const BKK = (b) => (b.k === 'oi' || b.k === 'os' ? 'op' : b.k);
  const BRATE = { op: 30, ob: 20, sow: 80, sol: 80, sky: 150, da: 150 }, BFIRST = { op: 80, ob: 100, sow: 400, sol: 400, sky: 750, da: 750 };
  const isFull = (s) => /erobert|captured/i.test(String(s || ''));
  function bldPts(M) {
    if (M._bp) return M._bp; if (!M.tlp || !M.ev) return null;
    const end = Math.min(owners(M).end, 60 * (1 + Math.max(0, ...M.al.map((a) => { const R = M.tlp[a.tag] || []; return R.length ? R[R.length - 1][0] : 0; })))), H = {}, first = [], tix = {}; M.al.forEach((a, i) => { tix[a.tag] = i; });
    const E = M.ev.filter((e) => e[7] && isCap(e[2]) && e[3]).map((e) => ({ s: evSec(M, e), b: e[7], tag: e[3], full: isFull(e[2]) })).sort((a, b) => a.s - b.s);
    if (!E.some((e) => e.full)) return null;
    E.forEach((e) => { const L = (H[e.b] = H[e.b] || []), l = L[L.length - 1];
      if (l && l[1] == null && l[2] !== e.tag) l[1] = e.s;   // Übernahme beendet die Punkte des alten Besitzers
      if (e.full && !(l && l[1] == null && l[2] === e.tag)) { if (!L.length) first.push([e.s, e.b, e.tag]); L.push([e.s, null, e.tag]); } });
    Object.values(H).forEach((L) => L.forEach((g) => { if (g[1] == null) g[1] = end; }));
    // echter Zuwachs je Minute (Zeile m = Stand am Ende der Minute m) geteilt durch die Grundrate = Verstärkung (Nomarch, Anubis-Bonus …)
    const nm = Math.ceil(end / 60) + 1, base = M.al.map(() => Array(nm).fill(0)), bon = M.al.map(() => Array(nm).fill(0)), F = M.al.map(() => Array(nm).fill(1));
    const seg = (s, e, f) => { for (let k = Math.max(0, Math.floor(s / 60)); k < nm && k * 60 < e; k++) { const o = Math.min(e, (k + 1) * 60) - Math.max(s, k * 60); if (o > 0) f(k, o / 60); } };
    BLD.forEach((b) => (H[b.id] || []).forEach((g) => { const t = tix[g[2]]; if (t != null) seg(g[0], g[1], (k, o) => { base[t][k] += BRATE[BKK(b)] * o; }); }));
    first.forEach(([s, bid, tag]) => { const b = bById(bid), t = tix[tag]; if (b && t != null) bon[t][Math.min(nm - 1, Math.floor(s / 60))] += BFIRST[BKK(b)]; });
    M.al.forEach((a, t) => { const R = M.tlp[a.tag] || []; let pv = 0, k0 = 0; R.forEach((r) => { let B_ = 0, N_ = 0; for (let k = k0; k <= r[0] && k < nm; k++) { B_ += base[t][k]; N_ += bon[t][k]; } if (B_ > 5) for (let k = k0; k <= r[0] && k < nm; k++) F[t][k] = Math.max(0, (r[1] - pv - N_) / B_); pv = r[1]; k0 = r[0] + 1; }); });
    const pts = {}; BLD.forEach((b) => { const o = (pts[b.id] = {}); M.al.forEach((a) => { o[a.tag] = 0; }); (H[b.id] || []).forEach((g) => { const t = tix[g[2]]; if (t != null) seg(g[0], g[1], (k, q) => { o[g[2]] += BRATE[BKK(b)] * q * F[t][k]; }); }); });
    first.forEach(([, bid, tag]) => { const b = bById(bid); if (b && pts[bid] && pts[bid][tag] != null) pts[bid][tag] += BFIRST[BKK(b)]; });
    M._bp = { H, pts, F, seg, tix, end, first }; return M._bp;
  }
  // Anubis-Kills: 12 Minuten nach einem Kill erscheint der nächste; wer ihn hatte, zeigt der letzte Treffer oder der Punkte-Bonus danach (+15 % / +25 % für 4 Min.)
  function bossKills(M) {
    if (M._bk) return M._bk; const G = {}, out = [], P = bldPts(M), end = (M.x && M.x.end) || 3600;
    (M.ev || []).filter((e) => /boss|anubis/i.test(e[2]) && typeof e[5] === 'number').forEach((e) => { const k = Math.round(e[5]) + '|' + Math.round(e[6]); (G[k] = G[k] || { x: e[5], y: e[6], A: [] }).A.push([evSec(M, e), +mdGet(e, 'wave') || 0]); });
    const nom = (tag, t) => (M.sk || []).some((s) => s[3] === tag && s[4] === 'Nomarch' && M.x && (() => { const q = clkToSec(M, String(s[0]).slice(0, 8)); return q != null && t >= q && t < q + 300; })());
    const boost = (tag, s) => { if (!P) return null; const f = P.F[P.tix[tag]], v = []; for (let k = Math.ceil(s / 60); k * 60 + 60 <= Math.min(end, s + 240); k++) if (f[k] != null) v.push(f[k] - (nom(tag, k * 60 + 30) ? 0.3 : 0)); return v.length ? v.sort((a, b) => a - b)[Math.floor(v.length / 2)] - 1 : null; };
    const who = (s) => { const b = M.al.map((a) => boost(a.tag, s)); if (b[0] == null || b[1] == null) return null; const k = b[0] >= b[1] ? 0 : 1; return b[k] > 0.08 && b[k] - b[1 - k] > 0.07 ? M.al[k].tag : null; };
    Object.values(G).forEach((g, gi) => { g.A.sort((a, b) => a[0] - b[0]); const last = (M.x && M.x.anubis || []).find((a) => Math.hypot(a[1] - g.x, a[2] - g.y) < 20), lt = last && M.al[last[5]] ? M.al[last[5]].tag : null; let hit = false;
      g.A.slice(1).forEach(([s, w]) => { const t = s - 721, own = last && Math.abs(last[4] - t) <= 8; if (own) hit = true; out.push({ i: gi, wave: w ? w - 1 : 0, t, tag: own ? lt : who(t), pl: own && M.x.pl[last[8]] ? M.x.pl[last[8]][0] : '' }); });
      if (last && !hit && last[4] > g.A[g.A.length - 1][0]) out.push({ i: gi, wave: g.A[g.A.length - 1][1], t: last[4], tag: lt, pl: M.x.pl[last[8]] ? M.x.pl[last[8]][0] : '', open: who(last[4]) !== lt }); });
    out.sort((a, b) => a.t - b.t); M._bk = out; return out;
  }
  function bldLoss(M) {
    if (M._bl) return M._bl; const P = bldPts(M); if (!P) return null;
    const L = [], tot = {}; M.al.forEach((a) => { tot[a.tag] = 0; });
    BLD.forEach((b) => { const H = P.H[b.id] || []; H.forEach((g, i) => { if (g[1] >= P.end) return; const back = H.slice(i + 1).find((h) => h[2] === g[2]), until = back ? back[0] : P.end, t = P.tix[g[2]]; if (t == null) return;
      let pts = 0; P.seg(g[1], until, (k, o) => { pts += BRATE[BKK(b)] * o * Math.max(1, Math.min(1.6, P.F[t][k])); }); pts = Math.round(pts); if (pts <= 0) return;
      const to = M.al.find((a) => a.tag !== g[2]); tot[g[2]] += pts; L.push({ b, tag: g[2], to: to ? to.tag : '', t: g[1], back: back ? back[0] : null, pts }); }); });
    L.sort((p, q) => q.pts - p.pts);
    M._bl = { rate: BRATE, first: BFIRST, pts: P.pts, L, tot }; return M._bl;
  }
  function secBldLoss(M) {
    const R4 = WX4(), B = bldLoss(M); if (!B) return M.tlp ? '' : panel('💸 ' + R4.loss, `<div class="text-xs text-slate-400">${R4.partsNone}</div>`);
    const kn = (k) => { const b = BLD.find((q) => q.k === (k === 'op' ? 'oi' : k)); return b ? bName(b, T()).replace(/\s+\S+$/, '') : k; };
    return panel('💸 ' + R4.loss, `<div class="flex flex-wrap items-center justify-between gap-2"><div class="text-[11px] text-slate-400">${R4.lossD}</div>${teamChips(M, WX())}</div>
      <div class="grid ${mAl ? '' : 'grid-cols-2'} gap-2 mt-2">${M.al.filter((a) => !mAl || a.tag === mAl).map((a) => { const i = tIdx(M, a.tag); return a; }).map((a) => { const i = tIdx(M, a.tag); return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${ALC[i]}"><b style="color:${ALC[i]}">${esc(a.tag)}</b><div class="font-display text-2xl tabular-nums text-white">−${fmt(B.tot[a.tag] || 0)}</div><div class="text-[11px] text-slate-400">${R4.missed} ${R4.est}</div></div>`; }).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${R4.rate}</div><div class="flex flex-wrap gap-1 mt-1">${Object.entries(B.rate).map(([k, v]) => `<span class="text-[11px] rounded bg-ink-950/60 px-2 py-0.5">${esc(kn(k))} <b class="tabular-nums text-white">${v}</b> <span class="text-slate-400">· ${R4.bonus} +${B.first[k]}</span></span>`).join('')}</div><div class="text-[11px] text-slate-400 mt-1">${R4.wait}</div>
      <div class="mt-2 space-y-0.5 max-h-72 overflow-y-auto">${B.L.filter((r) => !mAl || r.tag === mAl).map((r) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span><b style="color:${alCol(M, r.tag)}">${esc(r.tag)}</b> · ${esc(bName(r.b, T()))} · ${R4.lostTo} <b style="color:${alCol(M, r.to)}">${esc(r.to)}</b> ${clk(M, r.t)} · ${r.back != null ? R4.back + ' ' + clk(M, r.back) : R4.never}</span><b class="tabular-nums text-red-300">−${fmt(r.pts)}</b></div>`).join('')}</div>`);
  }
  // ---- AFK: Stillstand ohne Kampf ----
  const nearB4 = (x, y) => bNear(x, y, 30) || undefined;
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
  const nmEq = (a, b) => { const x = nmN(a), y = nmN(b); return !!x && !!y && (x === y || (x.length >= 3 && y.length >= 3 && (x.includes(y) || y.includes(x)))); };   // „Simi x Nausea“ passt zu „Simi“
  function planNo(name) { if (!st || !st.etp) return ''; if (!nmN(name)) return ''; const f = st.etp.f.findIndex((x) => x.p && nmEq(x.p, name)); if (f >= 0) return 'F' + (f + 1); const g = st.etp.g.findIndex((x) => x.p && nmEq(x.p, name)); return g >= 0 ? String(g + 1) : ''; }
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
      const cx = T_.reduce((s, q) => s + q.p[0], 0) / T_.length, cy = T_.reduce((s, q) => s + q.p[1], 0) / T_.length;
      // Hauptachse der Aufstellung waagrecht legen (Start-TPs stehen normal in Linien), Mitte nach oben
      let sxx = 0, syy = 0, sxy = 0; T_.forEach((q) => { const dx = q.p[0] - cx, dy = q.p[1] - cy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
      let th = -0.5 * Math.atan2(2 * sxy, sxx - syy); let co = Math.cos(th), si = Math.sin(th);
      const my = (MI[0] - cx) * si + (MI[1] - cy) * co; if (my > 0) { th += Math.PI; co = Math.cos(th); si = Math.sin(th); }
      const Q = T_.map((q, i) => { const dx = q.p[0] - cx, dy = q.p[1] - cy; return Object.assign(q, { o: i + 1, rx: dx * co - dy * si, ry: dx * si + dy * co }); });
      const W_ = 820, H_ = Math.max(260, Math.min(520, 70 + Q.length * 18)), mxX = Math.max(1, ...Q.map((q) => Math.abs(q.rx))), mxY = Math.max(1, ...Q.map((q) => Math.abs(q.ry))), k = Math.min((W_ / 2 - 60) / mxX, (H_ / 2 - 40) / mxY, 14);
      const col = alCol(M, a.tag); Q.forEach((q) => { q.X = W_ / 2 + q.rx * k; q.Y = H_ / 2 + q.ry * k + 8; }); relax(Q, W_, H_);
      return `<div class="rounded-xl bg-[#d2b48c]/90 p-1 mt-2"><div class="text-xs font-bold px-2 pt-1" style="color:#0f172a">${esc(a.tag)} · ${R4.tpE} · ⬆ ${R4.toMid}</div><svg viewBox="0 0 ${W_} ${H_}" class="w-full h-auto">${Q.map((q) => { const pn = planNo(q.c.n); return pill(q.X, q.Y, String(q.o), q.c.n, `${mmss(q.s)}${pn ? ' · ' + R4.plan + ' ' + pn : ''}`, col, pn && /^\d+$/.test(pn) && Math.abs(+pn - q.o) > 3); }).join('')}</svg></div>`; }).join('');
    // Obelisk-TPs
    const G = {}; C.forEach((c) => c.L.slice(1).forEach((q) => { const p = g2i([q[1], q[2]]); let b = null, d = 1e9; BLD.forEach((bb) => { const e = Math.hypot(bb.x - p[0], bb.y - 22 - p[1]); if (e < d) { d = e; b = bb; } }); const key = b && d < 170 ? b.id : '_'; (G[key] = G[key] || []).push({ c, s: q[0], p, b: key === '_' ? null : b }); }));
    const obs = Object.entries(G).sort((p, q) => Math.min(...p[1].map((r) => r.s)) - Math.min(...q[1].map((r) => r.s))).map(([bid, R]) => { R.sort((p, q) => p.s - q.s); const b = bById(bid);
      const plan = ((st && st.otp && st.otp[bid]) || []).filter((z, i, A) => z.p && A.findIndex((y) => nmN(y.p) === nmN(z.p)) === i);
      const W_ = 480, H_ = 460, c0 = b ? [b.x, b.y - 22] : [R[0].p[0], R[0].p[1]], k = Math.min(4, (W_ / 2 - 60) / Math.max(1, ...R.map((r) => Math.hypot(r.p[0] - c0[0], r.p[1] - c0[1]))));
      R.forEach((r) => { r.X = W_ / 2 + (r.p[0] - c0[0]) * k; r.Y = H_ / 2 + (r.p[1] - c0[1]) * k; }); relax(R.concat([{ X: W_ / 2, Y: H_ / 2, fix: 1 }]), W_, H_);
      const svg = `<svg viewBox="0 0 ${W_} ${H_}" class="w-full h-auto"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="26" fill="#f59e0b"/><text x="${W_ / 2}" y="${H_ / 2 + 8}" text-anchor="middle" font-size="24">🗼</text>${R.map((r, i) => { const pl = plan.find((z) => nmEq(z.p, r.c.n)); const early = pl && parseClock(pl.t) && r.s / 60 < parseClock(pl.t) - 1.5;
        return pill(r.X, r.Y, String(i + 1), r.c.n, `${mmss(r.s)} · ${clk(M, r.s)}${pl ? (early ? ' · ' + R4.early : ' ✓') : plan.length ? ' · ✗' : ''}`, alCol(M, r.c.tag), plan.length && (!pl || early)); }).join('')}</svg>`;
      const missing = plan.filter((z) => !R.some((r) => nmEq(z.p, r.c.n)));
      return `<div class="rounded-xl bg-[#d2b48c]/90 p-1"><div class="text-xs font-bold px-2 pt-1 text-slate-900">${b ? esc(bName(b, T())) : R4.other} (${R.length})</div>${svg}${plan.length ? `<div class="text-[10px] px-2 pb-1 text-slate-900">${R4.plan}: ${plan.length}${missing.length ? ` · <b class="text-red-700">${R4.missP}: ${missing.map((z) => esc(z.p)).join(', ')}</b>` : ''}${plan.length && R.filter((r) => !plan.some((z) => nmEq(z.p, r.c.n))).length ? ` · ${R4.notPlan}: ${R.filter((r) => !plan.some((z) => nmEq(z.p, r.c.n))).map((r) => esc(r.c.n)).join(', ')}` : ''}</div>` : ''}</div>`; }).join('');
    return panel('📍 TPs', `${entry}<div class="font-display text-gold-300 mt-3">🗼 ${R4.tpO}</div><div class="grid sm:grid-cols-2 gap-2 mt-1">${obs || `<div class="text-xs text-slate-400">–</div>`}</div>`);
  }
  let wTpW = false, wTpHi = '';
  const TP_PAD = 170;
  const inPad = (p) => p[0] > -TP_PAD && p[1] > -TP_PAD && p[0] < MAP_W + TP_PAD && p[1] < MAP_H + TP_PAD;
  // TP-Gruppen: Start (je Team) und je Obelisk; an der Nadel nur die Nummer, Namen sortiert im Kasten daneben
  function tpGroups(M, names_, s) {
    const x = M.x, G = {};
    (x.cty || []).forEach(([pi, L]) => { const P = x.pl[pi]; if (!P || !names_(P)) return;
      L.forEach((q, k) => { if (s != null && q[0] > s) return; const p = g2i([q[1], q[2]]); let key;
        if (k === 0) key = 'E|' + P[1]; else { let b = null, d = 1e9; BLD.forEach((bb) => { const e = Math.hypot(bb.x - p[0], bb.y - 22 - p[1]); if (e < d) { d = e; b = bb; } }); key = b && d < 170 ? 'B|' + b.id : 'O|' + pi + '|' + k; }
        (G[key] = G[key] || []).push({ n: P[0], tag: P[1], s: q[0], p, k, prev: k ? g2i([L[k - 1][1], L[k - 1][2]]) : null }); }); });
    return Object.entries(G).map(([key, R]) => { R.sort((a, b) => a.s - b.s); R.forEach((r, i) => { r.o = i + 1; }); return { key, R }; });
  }
  function tpLayer(M, names_, s, simple) {   // simple = beim Abspielen: nur Nadeln, Namen nur bei frischen TPs
    const G = tpGroups(M, names_, s); let h = '', lab = '';
    const boxes = [];
    G.forEach(({ key, R }) => {
      const cx = R.reduce((a, r) => a + r.p[0], 0) / R.length, cy = R.reduce((a, r) => a + r.p[1], 0) / R.length;
      const lh = 19, bw = 190, bh = R.length * lh + 8, left = cx > MAP_W / 2;
      let bx = left ? Math.min(...R.map((r) => r.p[0])) - bw - 40 : Math.max(...R.map((r) => r.p[0])) + 40, by = cy - bh / 2;
      bx = Math.max(-TP_PAD + 4, Math.min(MAP_W + TP_PAD - bw - 4, bx)); by = Math.max(-TP_PAD + 4, Math.min(MAP_H + TP_PAD - bh - 4, by));
      for (let it = 0; it < 30; it++) { const hit = boxes.find((b) => bx < b[0] + b[2] + 6 && bx + bw + 6 > b[0] && by < b[1] + b[3] + 6 && by + bh + 6 > b[1]); if (!hit) break; by = hit[1] + hit[3] + 8; if (by + bh > MAP_H + TP_PAD) { by = -TP_PAD + 4; bx += left ? -bw - 10 : bw + 10; } }
      if (!simple) boxes.push([bx, by, bw, bh]);
      R.forEach((r, i) => { const hi = wTpHi && r.n === wTpHi, fresh = s != null && s - r.s < 15, col = alCol(M, r.tag);
        if (wTpW && r.prev) h += `<line x1="${r.prev[0].toFixed(1)}" y1="${r.prev[1].toFixed(1)}" x2="${r.p[0].toFixed(1)}" y2="${r.p[1].toFixed(1)}" stroke="${col}" stroke-width="3" stroke-dasharray="8 8" stroke-opacity=".6"/>`;
        const ly = by + 4 + i * lh + lh / 2, lx = left ? bx + bw : bx;
        if (simple) { if (fresh) h += `<text x="${(r.p[0] + 16).toFixed(1)}" y="${(r.p[1] - 10).toFixed(1)}" font-size="18" font-weight="800" fill="#fff" stroke="#000" stroke-width="5" paint-order="stroke">${esc(r.n)}</text>`; } else
        lab += `<line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${r.p[0].toFixed(1)}" y2="${r.p[1].toFixed(1)}" stroke="${hi ? '#fff' : col}" stroke-opacity="${hi ? .9 : .35}" stroke-width="${hi ? 2.5 : 1.2}"/>`;
        h += `<g data-aoo-wtph="${esc(r.n)}" style="cursor:pointer"><circle cx="${r.p[0].toFixed(1)}" cy="${r.p[1].toFixed(1)}" r="${hi || fresh ? 15 : 11}" fill="${col}" stroke="${hi ? '#fff' : '#000'}" stroke-width="${hi ? 4 : 2}"/><text x="${r.p[0].toFixed(1)}" y="${(r.p[1] + 5).toFixed(1)}" text-anchor="middle" font-size="${hi || fresh ? 15 : 12}" font-weight="800" fill="#fff">${r.o}</text><title>${esc(r.n)} · ${clk(M, r.s)}${r.k ? ' · TP' : ' · Start'}</title></g>`; });
      if (!simple) lab += `<g><rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw}" height="${bh}" rx="8" fill="#0b1220" fill-opacity=".82" stroke="#334155"/>${R.map((r, i) => `<text data-aoo-wtph="${esc(r.n)}" x="${(bx + 8).toFixed(1)}" y="${(by + 4 + i * lh + 14).toFixed(1)}" font-size="13" font-weight="${wTpHi === r.n ? 800 : 600}" fill="${wTpHi === r.n ? '#fff' : alCol(M, r.tag)}" style="cursor:pointer">${r.o} ${esc(String(r.n).slice(0, 15))} <tspan fill="#94a3b8" font-weight="500">${mmss(r.s)}</tspan></text>`).join('')}</g>`;
    });
    return h + lab;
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
    const tl = M.tl, CW = 900, CH = 220, m0 = tl[0][0], m1 = tl[tl.length - 1][0] + 1, mx = Math.max(1, ...tl.map((r) => Math.max(r[2], r[3])));
    const m = m0 + ((vx - 50) / (CW - 70)) * Math.max(1, m1 - m0); let r = tl[0]; tl.forEach((q) => { if (Math.abs(q[0] + 1 - m) < Math.abs(r[0] + 1 - m)) r = q; });
    const X_ = 50 + ((r[0] + 1 - m0) / Math.max(1, m1 - m0)) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);
    const g = sv.querySelector('[data-aoo-sch]'); if (g) g.innerHTML = `<line x1="${X_}" x2="${X_}" y1="10" y2="${CH - 20}" stroke="#e2e8f0" stroke-width="1.5"/>${[2, 3].map((k) => `<circle cx="${X_}" cy="${Y_(r[k])}" r="6" fill="${ALC[k - 2]}" stroke="#fff" stroke-width="2"/>`).join('')}`;
    const R4 = WX4(), d = (r[2] || 0) - (r[3] || 0), lead = d >= 0 ? M.al[0] : M.al[1];
    const box = sv.parentElement && sv.parentElement.querySelector('[data-aoo-scinfo]');
    if (box) box.innerHTML = `<b class="tabular-nums text-white">${esc(M.x && M.x.c0 ? minClk(M, r[0] + 1).slice(0, 5) : r[1] || '')}</b> · ${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)} ${fmt(r[2 + i] || 0)}</b>${M.tlp ? ` <span class="text-slate-400">(${fmt(partAt(M, a.tag, r[0], 1))} / ${fmt(partAt(M, a.tag, r[0], 2))} / ${fmt(partAt(M, a.tag, r[0], 3))})</span>` : ''}`).join(' · ')} · <b style="color:${alCol(M, lead && lead.tag)}">${esc(lead ? lead.tag : '')} +${fmt(Math.abs(d))}</b>${M.tlp ? ` <span class="text-slate-500">(${R4.occ} / ${R4.ark} / ${R4.prov})</span>` : ''}`;
  }

  // ---------- v5: Bereiche, Einstellungen, Admin, Hochladen mit Vorschau ----------
  const WX5 = () => lang() === 'de' ? {
    aPlan: 'Plan', aPlanD: 'Von der Leitung erstellt – für alle im Kingdom sichtbar', aStats: 'My Stats', aStatsD: 'Profil, Filling, Analyse & Spiele aus unseren Berichten', aK: 'Kingdom Ark', aKD: 'Eigene Matches des Kingdoms', aO: 'Other Games', aOD: 'Fremde Matches, z. B. Olympic Games', aAdmD: 'Kommandanten-Liste & Rollen', aLeadD: 'KD-Einstellungen, Mitte-Kasten & Hochladen', setRet: 'Rückkehr mit Truppen zählen ab (Truppen)',
    set: '⚙️ KD-Einstellungen (Standard für jedes Match)', setD: 'Gilt für alle Matches dieses Kingdoms. Pro Match/Ark kann man trotzdem abweichen.', setWin: 'Minuten vor Ark-Spawn in der Mitte', setSnap: 'Momentaufnahme X Min. vor Spawn', setSoll: 'Soll-Märsche in der Mitte zum Spawn (je Team)', setAfk: 'AFK ab Sekunden', setBox: 'Mitte-Kasten', setBoxE: 'unter Mitte → Mitte-Kasten anpassen',
    up: '📤 Hochladen', prev: 'Vorschau – wohin soll das Match?', toK: '🏺 Kingdom Ark', toO: '🌍 Other Games', drop: '✖ verwerfen', saved: 'gespeichert', move: 'verschieben nach', inK: 'in Kingdom Ark', inO: 'in Other Games',
    adm: '🛡️ Admin – Kommandanten', admD: 'Für jeden Kommandanten (erster Kommandant eines Marschs) festlegen, was er ist und wie seine Fläche ist. Das ersetzt die automatische Schätzung in allen Auswertungen.',
    gather: 'Sammler', field: 'Feld-Märsche', players: 'Spieler', civ: 'Land'
  } : {
    aPlan: 'Plan', aPlanD: 'Made by leadership – visible to everyone in the kingdom', aStats: 'My Stats', aStatsD: 'Profile, filling, analysis & games from our reports', aK: 'Kingdom Ark', aKD: 'Our own kingdom matches', aO: 'Other Games', aOD: 'Other matches, e.g. Olympic Games', aAdmD: 'Commander list & roles', aLeadD: 'KD settings, mid box & upload', setRet: 'Count returns with troops from (troops)',
    set: '⚙️ KD settings (default for every match)', setD: 'Applies to all matches of this kingdom. You can still override per match/ark.', setWin: 'Minutes before ark spawn in the middle', setSnap: 'Snapshot X min before spawn', setSoll: 'Target marches in the middle at spawn (per team)', setAfk: 'AFK from seconds', setBox: 'Mid box', setBoxE: 'under Mid → adjust mid box',
    up: '📤 Upload', prev: 'Preview – where should the match go?', toK: '🏺 Kingdom Ark', toO: '🌍 Other Games', drop: '✖ discard', saved: 'saved', move: 'move to', inK: 'in Kingdom Ark', inO: 'in Other Games',
    adm: '🛡️ Admin – Commanders', admD: 'Set for every commander (first commander of a march) what it is and its area of effect. This replaces the automatic estimate in all analyses.',
    gather: 'Gatherer', field: 'Field marches', players: 'Players', civ: 'Civilization'
  };
  const DEF = () => Object.assign({ arkWin: 1, snap: 5, soll: 0, afkS: 20, ret: 100000 }, (st && st.def) || {});
  let mPend = [];   // hochgeladene Matches, die noch auf die Auswahl Kingdom Ark / Other Games warten
  // Status + Vorschau der eingelesenen Matches (Auswahl Kingdom Ark / Other Games) – im Testmodus und beim Import aus der App
  function pendBox(busy) {
    const R5 = WX5();
    return `${mUp ? `<div class="mt-1 text-xs ${mUp.err ? 'text-red-300' : mUp.warn ? 'text-amber-300' : mUp.ok ? 'text-emerald-300' : 'text-sky-300'}">${busy ? '⏳ ' : ''}${esc(mUp.err || mUp.ok || mUp.st)}</div>` : ''}
        ${mPend.length ? `<div class="mt-2 text-[10px] uppercase tracking-wider text-slate-500">${R5.prev}</div>${mPend.map((P, i) => { const M = P.M; return `<div class="mt-1 rounded-xl bg-ink-950/70 p-2 border border-ink-700"><div class="flex flex-wrap items-center justify-between gap-2"><b class="text-sm">${M.al.map((a, k) => `<span style="color:${ALC[k]}">${esc(a.tag)}</span>`).join(' vs ')}</b><span class="font-display tabular-nums">${M.al.map((a, k) => `<span style="color:${ALC[k]}">${fmt((a.sd || {}).tot || a.score || 0)}</span>`).join(' : ')}</span></div>
          <div class="text-[11px] text-slate-400">${esc(M.date)} · ${esc(M.from)}–${esc(M.to)} · ${M.al.map((a) => a.n + ' ' + R5.players).join(' / ')}${M.miss && M.miss.length ? ` · <span class="text-amber-300">⚠️ ${WX4().miss}: ${M.miss.map((r) => `${r[2]}–${r[3]}`).join(', ')}</span>` : ''}</div>
          ${(() => { const tg = M.al.map((a) => a.tag).sort().join('|'); const ex = (mList || []).find((o) => o.id === KD + '_' + M.id || (o.date === M.date && (o.al || []).map((a) => a.tag).sort().join('|') === tg));
            return ex ? `<div class="mt-1 text-xs text-amber-300">⚠️ ${lang() === 'de' ? 'Dieses Match gibt es schon' : 'This match already exists'} (${(ex.cat || 'kark') === 'other' ? R5.inO : R5.inK}) – ${lang() === 'de' ? 'Speichern überschreibt es.' : 'saving replaces it.'}</div>` : ''; })()}
          <div class="flex flex-wrap gap-1 mt-1"><button type="button" data-aoo-pend="${i}|kark" class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">${R5.toK}</button><button type="button" data-aoo-pend="${i}|other" class="px-2.5 py-1 rounded-md border border-gold-500/60 text-gold-200 text-xs font-semibold">${R5.toO}</button><button type="button" data-aoo-pend="${i}|x" class="px-2.5 py-1 rounded-md border border-ink-600 text-slate-400 text-xs">${R5.drop}</button></div></div>`; }).join('')}` : ''}`;
  }
  // v1.8.6: Import aus der WizFanClub-App – die App gibt die Replay-Dateien über 127.0.0.1 an diese Seite (Link mit ?aoo_app=Port&k=Schlüssel&m=Match-IDs)
  let mApp = false, mAppList = null, mAppBase = '';
  // v1.8.9: Link aus der App sofort merken (bevor Login/Weiterleitung die Adresse ändert)
  const APP_Q = (() => { try { const q = location.search; if (/[?&]aoo_app=/.test(q)) { sessionStorage.setItem('aoo_app_q', q); return q; } return sessionStorage.getItem('aoo_app_q') || ''; } catch (e) { return ''; } })();
  const APP_PORTS = [47911, 47912, 47913, 47914, 47915];
  // 🖥 Aus der App holen: die laufende WizFanClub-App zeigt ihre Replays (nur für diese Website freigegeben)
  async function appList() {
    const de = lang() === 'de'; mApp = true; mAppList = null; mUp = { st: de ? 'Suche die WizFanClub-App …' : 'Looking for the WizFanClub app …' }; render();
    for (const p of APP_PORTS) {
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
        const r = await fetch(`http://127.0.0.1:${p}/matches`, { signal: ctl.signal }); clearTimeout(t);
        if (!r.ok) continue; const L = await r.json(); if (!Array.isArray(L)) continue;
        mAppBase = `http://127.0.0.1:${p}`; mAppList = L; mUp = null; render(); return;
      } catch (e) { /* nächster Port */ }
    }
    mUp = { err: de ? 'Die App ist nicht erreichbar. Läuft die WizFanClub-App (ab v1.8.9)? Fragt der Browser nach „Zugriff auf Geräte im lokalen Netzwerk“: erlauben und nochmal drücken.' : 'The app cannot be reached. Is the WizFanClub app (v1.8.9+) running? If the browser asks for “access to devices on your local network”: allow it and press again.' };
    render();
  }
  async function appGet(id) {
    const de = lang() === 'de', enc = encodeURIComponent;
    try {
      mUp = { st: de ? 'Hole die Replay-Dateien aus der App …' : 'Getting the replay files from the app …' }; render();
      const r = await fetch(`${mAppBase}/list?m=${enc(id)}`); if (!r.ok) throw new Error('HTTP ' + r.status);
      const L = await r.json(); if (!L.length) throw new Error(de ? 'Keine Dateien.' : 'No files.');
      const files = []; let mb = 0;
      for (let i = 0; i < L.length; i++) {
        if (i % 4 === 0) { mUp = { st: (de ? 'Hole Datei ' : 'Getting file ') + (i + 1) + '/' + L.length + ' · ' + mb.toFixed(0) + ' MB' }; render(); }
        const f = await fetch(`${mAppBase}/f?p=${enc(L[i])}`); if (!f.ok) throw new Error('HTTP ' + f.status + ' · ' + L[i]);
        const b = await f.blob(); mb += b.size / 1e6; files.push(new File([b], L[i].split('/').pop()));
      }
      await uploadReplay(files);
    } catch (e) { mUp = { err: (de ? 'Fehler beim Holen: ' : 'Error: ') + ((e && e.message) || e) }; render(); }
  }
  // 📂 Match-Ordner: die Liste mit allen Matches steht im Replay-Bereich
  function pickDir() { rpOpen = { dir: 1 }; selM = ''; sub = 'replay'; LS.set('aoo_sub', sub); loadState(false); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function appListHtml() {
    if (!mAppList) return '';
    const de = lang() === 'de', fm = (t) => t ? new Date(t).toLocaleString(loc(), { dateStyle: 'short', timeStyle: 'short' }) : '–';
    if (!mAppList.length) return `<div class="mt-2 text-xs text-slate-400">${de ? 'Die App hat keine Replays gefunden (save\\abrecords).' : 'The app found no replays (save\\abrecords).'}</div>`;
    return `<div class="mt-2 space-y-1">${mAppList.map((m) => `<div class="flex flex-wrap items-center gap-2 rounded-lg bg-ink-950/70 border border-ink-700 px-2 py-1.5 text-sm">
      <span class="text-slate-400 tabular-nums">${esc(fm(m.t0))}</span><b class="flex-1 min-w-[10rem]">${esc(m.vs || ('#' + m.id))}</b>
      <span class="text-xs ${m.done ? 'text-emerald-300' : 'text-amber-300'}">${m.done ? '✔ ' + (de ? 'komplett' : 'complete') : `${Math.round(m.mins || 0)}/${m.tot || 60} min`}</span>
      ${m.have ? `<span class="text-xs text-emerald-300">✅ ${de ? 'auf der Website' : 'on the website'}</span>` : ''}
      <button type="button" data-aoo-appone="${esc(m.id)}" class="px-2.5 py-1 rounded-md ${m.have ? 'border border-ink-600 text-slate-300' : 'bg-gold-500/90 text-ink-950'} text-xs font-semibold">${m.have ? (de ? '↻ nochmal' : '↻ again') : (de ? '⬆ Einlesen' : '⬆ Read')}</button></div>`).join('')}</div>`;
  }
  function appBox() {
    const busy = mUp && mUp.st, de = lang() === 'de';
    return `<div class="mt-3 panel rounded-2xl p-3 border-2 border-sky-400/40"><div class="flex items-center justify-between gap-2"><div class="font-display text-lg text-gold-300">🖥 ${de ? 'Replay aus der App' : 'Replay from the app'}</div><button type="button" data-aoo-appx class="px-2 text-sm text-slate-400 hover:text-gold-300">✕</button></div>
      <div class="text-[11px] text-slate-400">${de ? 'Die WizFanClub-App hat die Replay-Dateien direkt an diese Seite gegeben. Nach dem Einlesen „Kingdom Ark“ oder „Other Games“ wählen – erst dann wird gespeichert.' : 'The WizFanClub app handed the replay files straight to this page. After reading, choose “Kingdom Ark” or “Other Games” – only then it is saved.'}</div>
      ${isLead ? '' : `<div class="mt-1 text-xs text-amber-300">${de ? 'Speichern können nur Ark-Leader und Admins.' : 'Only ark leaders and admins can save.'}</div>`}${appListHtml()}${pendBox(busy)}</div>`;
  }
  async function appBridge() {
    let q; try { q = new URLSearchParams(APP_Q || location.search); sessionStorage.removeItem('aoo_app_q'); } catch (e) { return; }
    const port = parseInt(q.get('aoo_app'), 10), k = q.get('k') || '', m = q.get('m') || '';
    if (!port || !k || !m) return;
    try { const u = new URL(location.href); ['aoo_app', 'k', 'm'].forEach((x) => u.searchParams.delete(x)); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* egal */ }
    const de = lang() === 'de';
    mApp = true; sub = 'matches'; LS.set('aoo_sub', 'matches'); selM = '';
    mUp = { st: de ? 'Hole die Replay-Dateien aus der App …' : 'Getting the replay files from the app …' }; render();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* egal */ }
    const base = 'http://127.0.0.1:' + port, enc = encodeURIComponent;
    try {
      const r = await fetch(`${base}/list?k=${enc(k)}&m=${enc(m)}`);
      if (!r.ok) throw new Error(r.status === 403 ? (de ? 'Link abgelaufen – in der App nochmal auf Hochladen drücken.' : 'Link expired – press Upload in the app again.') : 'HTTP ' + r.status);
      const L = await r.json(); if (!L.length) throw new Error(de ? 'Die App hat keine Dateien gefunden.' : 'The app found no files.');
      const files = []; let mb = 0;
      for (let i = 0; i < L.length; i++) {
        if (i % 4 === 0) { mUp = { st: (de ? 'Hole Datei ' : 'Getting file ') + (i + 1) + '/' + L.length + ' · ' + mb.toFixed(0) + ' MB' }; render(); }
        const f = await fetch(`${base}/f?k=${enc(k)}&p=${enc(L[i])}`); if (!f.ok) throw new Error('HTTP ' + f.status + ' · ' + L[i]);
        const b = await f.blob(); mb += b.size / 1e6; files.push(new File([b], L[i].split('/').pop()));
      }
      await uploadReplay(files);
    } catch (e) {
      const msg = (e && e.message) || String(e);
      mUp = { err: (/fetch|network|load failed/i.test(msg) ? (de ? 'Die App ist nicht erreichbar. Läuft die WizFanClub-App? Fragt der Browser nach „Zugriff auf lokales Netzwerk“: bitte erlauben und in der App nochmal auf Hochladen drücken. ' : 'The app cannot be reached. Is the WizFanClub app running? If the browser asks for “local network access”: allow it and press Upload in the app again. ') : '') + '(' + msg + ')' };
      render();
    }
  }
  function testPanel() {
    if (!isLead) return ''; const R5 = WX5(), D = DEF(), X = MX(), busy = mUp && mUp.st;
    const num = (k, v, mx) => `<label class="flex items-center gap-2 text-[11px] text-slate-300"><span class="flex-1">${k[1]}</span><input type="number" min="0" max="${mx}" step="${k[0] === 'arkWin' ? 0.5 : 1}" value="${v}" data-aoo-def="${k[0]}" class="w-28 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm tabular-nums"></label>`;
    return `<div class="grid lg:grid-cols-2 gap-2">
      <div data-aoo-drop class="panel rounded-2xl p-3 border-2 border-dashed border-gold-500/40"><div class="font-display text-lg text-gold-300">${R5.up}</div>
        <div class="flex flex-wrap items-center gap-2 mt-1"><label class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-sm font-semibold ${busy ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}">${X.rpUp}<input type="file" webkitdirectory directory multiple data-aoo-rpup class="hidden"></label>
          ${window.showDirectoryPicker ? `<button type="button" data-aoo-rpdir class="px-2 py-1 rounded-lg border border-gold-500/60 text-xs text-gold-200 ${busy ? 'opacity-50 pointer-events-none' : ''}">📂 ${lang() === 'de' ? 'Matches aus meinem Ordner' : 'Matches from my folder'}</button>` : ''}
          <button type="button" data-aoo-appget class="px-2 py-1 rounded-lg border border-sky-400/60 text-xs text-sky-200">🖥 ${lang() === 'de' ? 'Aus der App holen' : 'Get from the app'}</button>
          <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-ink-600 text-xs text-slate-300 ${busy ? 'opacity-50 pointer-events-none' : 'cursor-pointer hover:border-gold-500/60'}">${X.up}<input type="file" accept=".xlsx" data-aoo-mup class="hidden"></label>
          <button type="button" data-aoo-import class="px-2 py-1 rounded-lg border border-ink-600 text-xs text-slate-300 hover:text-gold-300">📥 ${lang() === 'de' ? 'Alte aoo/-Dateien übernehmen' : 'Take over old aoo/ files'}</button></div>
        <div class="mt-1 text-[11px] text-slate-400">${X.rpDrop}</div>
        ${pendBox(busy)}</div>
      <div class="panel rounded-2xl p-3"><div class="font-display text-lg text-gold-300">${R5.set}</div><div class="text-[11px] text-slate-400">${R5.setD}</div>
        <div class="mt-2 space-y-1">${num(['arkWin', R5.setWin], D.arkWin, 30)}${num(['snap', R5.setSnap], D.snap, 30)}${num(['soll', R5.setSoll], D.soll, 999)}${num(['afkS', R5.setAfk], D.afkS, 600)}${num(['ret', R5.setRet], D.ret, 5000000)}
</div></div></div>`;
  }
  async function saveMatch(M, cat) {
    const sb = db(), X = MX(); if (!sb) return false; M.cat = cat;
    const nid = KD + '_' + M.id, tg = M.al.map((a) => a.tag).sort().join('|');
    const dup = (mList || []).filter((o) => o.id !== nid && o.date === M.date && (o.al || []).map((a) => a.tag).sort().join('|') === tg);
    if (dup.length && await UI.confirm(WX4().dup(M.al.map((a) => a.tag).join(' vs '), M.date), { title: UI.t('Match ersetzen?', 'Replace match?'), ok: UI.t('Altes ersetzen', 'Replace old one'), cancel: UI.t('Beide behalten', 'Keep both'), danger: true })) { for (const o of dup) { try { if (o.dbBy) await sb.from('aoo_matches').delete().eq('id', o.id); else if (o.stat && isLead) { const d = (await kdFile('matches')) || {}; await sb.from('aoo_files').upsert({ kingdom: +KD, name: 'matches', data: Object.assign({}, d, { matches: (d.matches || []).filter((m) => m.id !== o.id) }), updated_at: new Date().toISOString() }); } } catch (er) { /* egal */ } } }
    const q = await sb.from('aoo_matches').upsert({ id: nid, kind: 'watched', title: M.title, data: M, kingdom: +KD });
    if (q.error) { mUp = { err: /aoo_matches|42P01|does not exist|schema cache/i.test(q.error.message || '') ? X.upNoTable : q.error.message }; return false; }
    return nid;
  }
  async function moveCat(M, cat) {   // Match zwischen Kingdom Ark und Other Games verschieben
    const sb = db(); if (!sb || !M) return; const data = Object.assign({}, M); ['id', 'kind', 'dbBy', 'stat', 'xOld'].concat(Object.keys(data).filter((k) => k[0] === '_')).forEach((k) => delete data[k]); data.cat = cat;
    if (M.stat) { if (!isLead) return; const d = (await kdFile('matches')) || {}; const L = (d.matches || []).map((m) => (m.id === M.id ? Object.assign({}, m, { cat }) : m)); await sb.from('aoo_files').upsert({ kingdom: +KD, name: 'matches', data: Object.assign({}, d, { matches: L }), updated_at: new Date().toISOString() }); }
    else { const q = await sb.from('aoo_matches').upsert({ id: M.id, kind: 'watched', title: M.title, data, kingdom: +KD }); if (q.error) { UI.alert(q.error.message, { title: UI.t('Nicht verschoben', 'Not moved') }); return; } }
    M.cat = cat; wCat = cat; LS.set('aoo_cat', cat); render();
  }
  // ---------- ⏱️ Zeitleisten ----------
  function secScore(M, W) { return panel('📈 ' + W.score, scoreCore(M, W)); }
  function scoreCore(M, W) {
    const tl = M.tl || []; if (!tl.length) return `<div class="text-xs text-slate-500">${W.none}</div>`;
    const CW = 900, CH = 220, m0 = tl[0][0], m1 = tl[tl.length - 1][0] + 1, mx = Math.max(1, ...tl.map((r) => Math.max(r[2], r[3])));   // Wert einer Zeile = Ende der Minute
    const X_ = (m) => 50 + ((m - m0) / Math.max(1, m1 - m0)) * (CW - 70), Y_ = (v) => CH - 20 - (v / mx) * (CH - 40);
    let g = [0, .5, 1].map((f) => `<line x1="50" x2="${CW - 20}" y1="${Y_(mx * f)}" y2="${Y_(mx * f)}" stroke="#2e3a55" stroke-dasharray="3 5"/><text x="44" y="${Y_(mx * f) + 4}" text-anchor="end" font-size="11" fill="#64748b">${short(mx * f)}</text>`).join('');
    const marks = [], R4m = WX4(); arkSpawns(M).forEach((sp, i) => marks.push([sp / 60, '🏺', `${R4m.arkN} ${i + 1} ${lang() === 'de' ? 'erscheint' : 'appears'}`, clk(M, sp)]));
    arkCarry(M).forEach((c) => { if (c.b != null) marks.push([c.b / 60, '🏁', `${lang() === 'de' ? 'Ark abgeliefert' : 'Ark delivered'} · ${c.tag || ''} · ${c.n || ''}${c.pts ? ' +' + fmt(c.pts) : ''}`, clk(M, c.b)]); });
    if (M.x) bossKills(M).forEach((k) => marks.push([k.t / 60, '🐍', W.anubis + ' ' + (k.i + 1) + (k.open ? (lang() === 'de' ? ' letzter Treffer' : ' last hit') : (lang() === 'de' ? ' besiegt' : ' killed')) + ' · ' + (k.tag || (lang() === 'de' ? 'Team unbekannt' : 'team unknown')), clk(M, k.t)]));
    (M.x && M.x.mid.fights || []).forEach((f, i) => marks.push([f.a / 60, '⚔️', W.midF + ' ' + W.ark + ' ' + (i + 1), clk(M, f.a)]));
    marks.sort((a, b) => a[0] - b[0]);
    marks.forEach(([m, ic, t, tt]) => { if (m < m0 || m > m1) return; g += `<line x1="${X_(m)}" x2="${X_(m)}" y1="14" y2="${CH - 20}" stroke="#f5c542" stroke-opacity=".5" stroke-dasharray="4 4"/><text x="${X_(m)}" y="14" text-anchor="middle" font-size="16">${ic}<title>${esc(t)}</title></text>`; });
    [2, 3].forEach((k) => { g += `<polyline points="${tl.map((r) => X_(r[0] + 1).toFixed(1) + ',' + Y_(r[k]).toFixed(1)).join(' ')}" fill="none" stroke="${ALC[k - 2]}" stroke-width="3"/>`; });
    let last = -1e9; tl.forEach((r) => { if (r[0] - last >= Math.max(1, (m1 - m0) / 8)) { last = r[0]; g += `<text x="${X_(r[0])}" y="${CH - 4}" text-anchor="middle" font-size="11" fill="#64748b">${esc(r[1])}</text>`; } });
    const R3 = WX3();
    return `<div class="text-[11px] text-slate-300 min-h-[1.2rem]" data-aoo-scinfo>${lang() === 'de' ? '👆 Maus/Finger über den Verlauf für die Werte' : '👆 Hover/tap the chart for values'}</div><svg viewBox="0 0 ${CW} ${CH}" class="w-full h-auto touch-pan-y" data-aoo-sc style="cursor:crosshair">${g}<g data-aoo-sch pointer-events="none"></g></svg>${marks.length ? `<div class="mt-1 text-[10px] uppercase tracking-wider text-slate-500">${R3.marks}</div><div class="flex flex-wrap gap-1 mt-0.5">${marks.map(([, ic, t, tt]) => `<span class="text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><b class="tabular-nums text-slate-400">${esc(tt || '')}</b> ${ic} ${esc(t)}</span>`).join('')}</div>` : ''}`;
  }
  function secSkillTl(M, W) {
    const sk = M.sk || []; const end = Math.max(1, ...(M.tl || []).map((r) => r[0]), ...sk.map((r) => r[1]));
    const TW = 900, L_ = 90, R_ = 26, RH = 30, TH = 2 * RH + 26, skM = (r) => { const s = M.x ? clkToSec(M, String(r[0]).slice(0, 8)) : null; return s != null ? s / 60 : r[1]; }; const xx = (m) => L_ + (m / end) * (TW - L_ - R_); let g = '';
    for (let m = 0; m <= end; m += 5) g += `<line x1="${xx(m)}" x2="${xx(m)}" y1="4" y2="${TH - 18}" stroke="#2e3a55" stroke-dasharray="2 4"/><text x="${xx(m)}" y="${TH - 6}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m).slice(0, 5)}</text>`;
    M.al.forEach((a, ti) => { const y = 8 + ti * RH + RH / 2; g += `<text x="4" y="${y + 4}" font-size="12" fill="${ALC[ti]}">${esc(a.tag)}</text><line x1="${L_}" x2="${TW - R_}" y1="${y}" y2="${y}" stroke="#334155"/>`;
      sk.filter((r) => r[3] === a.tag).forEach((r) => { const tt = `${String(r[0]).slice(0, 8)} · ${r[2]} · ${r[4]}`; g += `<circle data-aoo-wtli="${esc('✨ ' + tt)}" cx="${xx(skM(r)).toFixed(1)}" cy="${y}" r="8" fill="${ALC[ti]}" stroke="#fff" stroke-width="1.5" style="cursor:pointer"><title>${esc(tt)}</title></circle>`; }); });
    return panel('✨ ' + W.skills, `<div class="text-[11px] text-slate-400">${W.tlInfo}</div>${wTlInfo && wTlInfo.startsWith('✨') ? `<div class="mt-1 rounded bg-sky-500/10 border border-sky-500/40 px-2 py-1 text-[11px] text-sky-200" translate="no">${esc(wTlInfo)}</div>` : ''}<div class="overflow-x-auto"><svg viewBox="0 0 ${TW} ${TH}" class="w-full min-w-[560px] h-auto">${g}</svg></div>
      <details class="mt-1"><summary class="cursor-pointer text-xs text-sky-300">${sk.length}×</summary><div class="grid ${sk.length > 12 ? 'sm:grid-cols-2' : ''} gap-0.5 max-h-80 overflow-y-auto mt-1">${sk.map((r) => `<div class="flex gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><b class="tabular-nums text-slate-400">${esc(String(r[0]).slice(0, 5))}</b><span style="color:${alCol(M, r[3])}" translate="no">${esc(r[2])}</span><span class="text-slate-200">${esc(r[4])}</span></div>`).join('')}</div></details>`);
  }
  function bldStats(M) {
    const { O, end } = owners(M); const out = [];
    BLD.forEach((b) => { const L = O[b.id]; if (!L) return; const tm = {}; M.al.forEach((a) => { tm[a.tag] = 0; }); L.forEach((g) => { tm[g[2]] = (tm[g[2]] || 0) + (g[1] - g[0]); });
      const lost = {}; M.al.forEach((a) => { lost[a.tag] = []; }); L.forEach((g, i) => { if (i === 0) return; const prev = L[i - 1][2]; const back = L.slice(i).find((h) => h[2] === prev); lost[prev] = lost[prev] || []; lost[prev].push(back ? back[0] - g[0] : end - g[0]); });
      out.push({ b, L, tm, ch: L.length - 1, lost, first: L[0][0], end, lane: b.lane || imgZone(b.x, b.y) }); });
    return out;
  }
  function secBldTl(M, W) {
    const S0 = bldStats(M); if (!S0.length) return panel('🏛️ ' + W.bldTl, `<div class="text-xs text-slate-500">${W.none}</div>`); const R3 = WX3();
    S0.forEach((o) => { o.h = halfOf(o.b); }); const S = S0.filter((o) => o.h === 0).concat(S0.filter((o) => o.h === 1)); const nTop = S0.filter((o) => o.h === 0).length;
    const end = S[0].end, TW = 900, L_ = 150, RH = 18, GAP = 14, TH = S.length * RH + 24 + GAP, xx = (s) => L_ + (s / end) * (TW - L_ - 10);
    let g = ''; for (let m = 0; m <= end / 60; m += 5) g += `<line x1="${xx(m * 60)}" x2="${xx(m * 60)}" y1="2" y2="${TH - 18}" stroke="#2e3a55" stroke-dasharray="2 4"/><text x="${xx(m * 60)}" y="${TH - 5}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m).slice(0, 5)}</text>`;
    if (nTop && nTop < S.length) { const yd = 4 + nTop * RH + GAP / 2; g += `<line x1="0" x2="${TW}" y1="${yd}" y2="${yd}" stroke="#f5c542" stroke-width="2"/>`; }
    S.forEach((o, i) => { const y = 4 + i * RH + (i >= nTop ? GAP : 0); g += `<text x="4" y="${y + 12}" font-size="11" fill="#cbd5e1">${esc(bName(o.b, T()))}</text><rect x="${L_}" y="${y + 2}" width="${TW - L_ - 10}" height="${RH - 5}" fill="#1e293b"/>`;
      o.L.forEach((h) => { const tt = `🏛️ ${bName(o.b, T())} · ${h[2]} · ${clk(M, h[0])}–${clk(M, h[1])} · ${fmt(Math.round((h[1] - h[0]) / 6) / 10)} ${W.min}`; g += `<rect data-aoo-wtli="${esc(tt)}" x="${xx(h[0]).toFixed(1)}" y="${y + 2}" width="${Math.max(1, xx(h[1]) - xx(h[0])).toFixed(1)}" height="${RH - 5}" fill="${alCol(M, h[2])}" style="cursor:pointer"><title>${esc(tt)}</title></rect>`; }); });
    const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length / 6) / 10 : null);
    const tbl = `<div class="overflow-x-auto mt-2"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1"></th>${M.al.map((a, i) => `<th class="px-1.5 text-right" style="color:${ALC[i]}">${esc(a.tag)} ${W.held}</th>`).join('')}<th class="px-1.5 text-right">${W.changes}</th>${M.al.map((a, i) => `<th class="px-1.5 text-right" style="color:${ALC[i]}">${W.retake}</th>`).join('')}</tr></thead>
      <tbody>${S.map((o, i) => `${i === 0 || i === nTop ? `<tr><td colspan="${2 * M.al.length + 2}" class="px-1.5 pt-2 text-[10px] uppercase tracking-wider text-gold-300 ${i ? 'border-t-2 border-gold-500/60' : ''}">${o.h ? R3.bot : R3.top}</td></tr>` : ''}<tr class="border-t border-ink-800"><td class="px-1.5 py-1 whitespace-nowrap text-slate-200">${esc(bName(o.b, T()))} <span class="text-slate-500">${zn(o.lane)}</span></td>${M.al.map((a) => `<td class="px-1.5 text-right tabular-nums">${Math.round((o.tm[a.tag] || 0) / 60)} ${W.min} <span class="text-slate-500">${Math.round(((o.tm[a.tag] || 0) / Math.max(1, o.end - o.first)) * 100)}%</span></td>`).join('')}<td class="px-1.5 text-right tabular-nums">${o.ch}</td>${M.al.map((a) => { const v = avg(o.lost[a.tag] || []); return `<td class="px-1.5 text-right tabular-nums text-slate-300">${v == null ? '–' : fmt(v) + ' ' + W.min}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    const lane = {}; S.forEach((o) => { const r = (lane[o.lane] = lane[o.lane] || {}); M.al.forEach((a) => { r[a.tag] = (r[a.tag] || 0) + (o.tm[a.tag] || 0); }); });
    const lsum = `<div class="mt-2 grid sm:grid-cols-5 gap-1">${[5, 4, 3, 2, 1].filter((z) => lane[z]).map((z) => { const r = lane[z], tot = Object.values(r).reduce((a, b) => a + b, 0) || 1; return `<div class="rounded bg-ink-950/60 px-2 py-1 text-[11px]"><b class="text-gold-200">${zn(z)}</b> ${M.al.map((a, i) => `<span style="color:${ALC[i]}">${esc(a.tag)} ${Math.round((r[a.tag] || 0) / tot * 100)}%</span>`).join(' · ')}</div>`; }).join('')}</div>`;
    return panel('🏛️ ' + W.bldTl, `${wTlInfo && wTlInfo.startsWith('🏛️') ? `<div class="mb-1 rounded bg-sky-500/10 border border-sky-500/40 px-2 py-1 text-[11px] text-sky-200" translate="no">${esc(wTlInfo)}</div>` : ''}<div class="overflow-x-auto"><svg viewBox="0 0 ${TW} ${TH}" class="w-full min-w-[620px] h-auto">${g}</svg></div><div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.laneSum}</div>${lsum}${tbl}`);
  }
  function mTlHtml(M, W) { return `${secScore(M, W)}${secScoreParts(M)}${M.x ? secCtrl(M) : ''}${secCarry(M)}${secSkillTl(M, W)}`; }

  // ---------- 🛣️ Lanes & Märsche ----------
  function secLanes(M, W) {
    const x = M.x; const order = [5, 4, 3, 2, 1], LN = order.map((z) => x.lanes.find((r) => r[0] === z) || [z, 0, 0, 0, 0, {}]), lm = Math.max(1, ...LN.map((r) => Math.max(r[1], r[2])));
    const RC = { g: '#a78bfa', r: '#f97316', f: '#22d3ee', x: '#64748b' };
    const roleRow = (r, i) => { const ro = r[5] || {}; return `<div class="flex flex-wrap gap-1.5 text-[10px] ml-1">${['g', 'r', 'f', 'x'].map((k) => (ro[k] && ro[k][i] ? `<span class="rounded px-1.5" style="background:${RC[k]}33;color:${RC[k]}">${W.roles[k]} ${ro[k][i]}</span>` : '')).join('')}</div>`; };
    const body = `<div class="flex justify-end -mt-7 mb-2"><button type="button" data-aoo-wrole aria-pressed="${wRole}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${W.roleBtn}</button></div><div class="space-y-1.5">${LN.map((r) => `<div class="grid grid-cols-[2.6rem_1fr] gap-2 items-center"><b class="font-display text-gold-200">${zn(r[0])}</b><div class="space-y-0.5">${[0, 1].map((i) => `<div class="flex flex-wrap items-center gap-2 text-[11px]"><div class="h-3 rounded" style="width:${Math.round((r[1 + i] / lm) * 60)}%;min-width:${r[1 + i] ? 3 : 0}px;background:${ALC[i]}"></div><span class="tabular-nums text-slate-300 whitespace-nowrap">${r[1 + i]} ${W.marches} · ${r[3 + i]} ${W.players}</span>${wRole ? roleRow(r, i) : ''}</div>`).join('')}</div></div>`).join('')}</div>`;
    return panel('🛣️ ' + W.lanes, `<div class="text-[11px] text-slate-400 mb-2">${W.lanesD}</div>${body}`);
  }
  function secSadChart(M, W) {
    const x = M.x, S = x.sad, sm = Math.max(1, ...S.map((r) => Math.max(r[1], r[2], r[3], r[4]))), SW = 900, SH = 220, mid = SH / 2, bw = (SW - 40) / Math.max(1, S.length);
    const R3 = WX3(); let sg = `<text x="4" y="16" font-size="12" fill="${ALC[0]}">${esc(M.al[0].tag)}</text><text x="4" y="${SH - 4}" font-size="12" fill="${ALC[1]}">${esc((M.al[1] || {}).tag || '')}</text>`;
    if (wSadLine) { [0, 1].forEach((t) => { const up = t === 0; [[3, '#3b82f6'], [1, '#ef4444']].forEach(([k, c]) => { sg += `<polyline points="${S.map((r, m) => { const hv = (r[k + t] / sm) * (mid - 10); return (35 + m * bw + bw / 2).toFixed(1) + ',' + (up ? mid - hv : mid + hv).toFixed(1); }).join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>`; }); }); }
    S.forEach((r, m) => { const x0 = 35 + m * bw, w = Math.max(1, (bw - 2) / 2);
      if (!wSadLine) [0, 1].forEach((t) => { const hf = (r[3 + t] / sm) * (mid - 10), hs = (r[1 + t] / sm) * (mid - 10); const up = t === 0;
        if (hf) sg += `<rect x="${x0.toFixed(1)}" y="${(up ? mid - hf : mid).toFixed(1)}" width="${w.toFixed(1)}" height="${hf.toFixed(1)}" fill="#3b82f6"><title>${minClk(M, m)} · ${esc(M.al[t].tag)} · ${r[3 + t]} ${W.fresh}</title></rect>`;
        if (hs) sg += `<rect x="${(x0 + w).toFixed(1)}" y="${(up ? mid - hs : mid).toFixed(1)}" width="${w.toFixed(1)}" height="${hs.toFixed(1)}" fill="#ef4444"><title>${minClk(M, m)} · ${esc(M.al[t].tag)} · ${r[1 + t]} ${W.sadL}</title></rect>`; });
      if (m % 5 === 0) sg += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${SH + 12}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m).slice(0, 5)}</text>`; });
    sg += `<line x1="30" x2="${SW}" y1="${mid}" y2="${mid}" stroke="#000" stroke-width="1.6"/>`;   // Mittellinie vorne, dünn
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
      <tbody>${sp.map((r) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1 whitespace-nowrap" style="color:${alCol(M, x.pl[r[0]][1])}" translate="no">${esc(x.pl[r[0]][0])}</td><td class="px-1.5 text-slate-300" translate="no">${esc([r[1], r[2]].filter(Boolean).join(' + '))}</td><td class="px-1.5 text-right tabular-nums text-white">${fmt(r[3])}</td><td class="px-1.5 text-right tabular-nums text-slate-400">${fmt(r[4])}</td><td class="px-1.5 text-right tabular-nums text-slate-400">${r[5]}</td></tr>`).join('')}</tbody></table></div>`, false);
  }
  function secPairs(M, W) {
    const L = lives(M); const T_ = M.al.map((a, ti) => { const c = {}; L.filter((l) => l.t === ti && l.c1).forEach((l) => { const k = [l.c1, l.c2].filter(Boolean).join(' + '); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((p, q) => q[1] - p[1]).slice(0, 10); });
    return fold('🧭 ' + W.pairsTop, `<div class="grid sm:grid-cols-2 gap-3">${T_.map((Lp, i) => `<div><div class="text-xs font-bold mb-1" style="color:${ALC[i]}">${esc(M.al[i].tag)}</div>${Lp.map(([k, n]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5 mb-0.5"><span class="truncate" translate="no">${esc(k)}</span><b class="tabular-nums">${n}×</b></div>`).join('')}</div>`).join('')}</div>`, false);
  }
  function mLanesHtml(M, W) { if (!M.x) return noX(W); return `${secLanePress(M)}<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}</div>${secLanes(M, W)}${secSadChart(M, W)}${secSadList(M, W)}${secPairs(M, W)}${secSpeed(M, W)}`; }

  // ---------- 🧠 Analyse: Übermacht, Rotation, Leerlauf, zu spät ----------
  const pName = (M, p) => (M.x.pl[p] || ['?'])[0], pTag = (M, p) => (M.x.pl[p] || ['', ''])[1];
  function secOM(M, W) {
    const R = (M.x.om || []).filter((e) => !mAl || M.al[e[3]].tag === mAl);
    return fold('⚖️ ' + W.omT, `<div class="text-[11px] text-slate-400 mb-1">${W.omD}</div>${R.length ? `<div class="space-y-0.5 max-h-80 overflow-y-auto">${R.map((e) => `<div class="grid grid-cols-[6.5rem_4.5rem_1fr] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="tabular-nums text-slate-400">${clk(M, e[0])}–${clk(M, e[1])}</span><b class="text-gold-200">${zn(e[2])}</b><span><b style="color:${ALC[e[3]]}">${esc(M.al[e[3]].tag)}</b> ${e[4]} vs ${e[5]} <span class="text-slate-500">(${short(e[6])} vs ${short(e[7])})</span></span></div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${W.none}</div>`}`, true);
  }
  function secRot(M, W) {
    const x = M.x, R = (x.rot || []).map((r) => [r[0], r[1], zm(r[2]), zm(r[3]), r[4]]).filter((r) => r[2] !== r[3] && (!mAl || M.al[r[4]].tag === mAl));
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
    const Z = {}; (x.idle || []).forEach((e) => { if (e[5] || (mAl && pTag(M, e[2]) !== mAl)) return; Z[zm(e[6])] = (Z[zm(e[6])] || 0) + (e[1] - e[0]); });
    return fold('💤 ' + W.idleT, `<div class="text-[11px] text-slate-400 mb-1">${W.idleD}</div>
      <div class="flex flex-wrap gap-1.5 text-[11px] mb-2"><span class="text-slate-400">${W.idleZ}:</span>${Object.entries(Z).sort((a, b) => b[1] - a[1]).map(([z, s]) => `<span class="rounded bg-ink-950/60 px-2 py-0.5"><b class="text-gold-200">${zn(+z)}</b> ${Math.round(s / 60)} ${W.min}</span>`).join('')}</div>
      <div class="grid sm:grid-cols-2 gap-1">${R.map(([p, t, w, a]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" style="color:${alCol(M, pTag(M, p))}" translate="no">${esc(pName(M, p))}</span><span class="tabular-nums">${fmt(Math.round(t / 6) / 10)} ${W.min} · <span class="text-slate-400">${W.idleW} ${Math.round(w / 60)}</span> · <span class="text-red-300">${W.idleA} ${Math.round(a / 60)}</span></span></div>`).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.idleTop}</div><div class="space-y-0.5 max-h-64 overflow-y-auto mt-1">${E.map((e) => `<div class="grid grid-cols-[6.5rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="tabular-nums text-slate-400">${clk(M, e[0])}–${clk(M, e[1])}</span><span class="truncate"><b style="color:${alCol(M, pTag(M, e[2]))}" translate="no">${esc(pName(M, e[2]))}</b> · ${zn(e[6])}</span><span class="${e[5] ? 'text-slate-400' : 'text-red-300'}">${e[5] ? W.idleW : W.idleA}</span></div>`).join('')}</div>`, false);
  }
  function secLate(M, W) {
    const x = M.x; const F = (x.fa || []).map((f) => [f, f[5].filter((r) => r[2] && (!mAl || pTag(M, r[0]) === mAl))]).filter(([, l]) => l.length);
    const R = x.pl.map((p, i) => [i, x.lateP[i] || 0]).filter((r) => r[1] && (!mAl || x.pl[r[0]][1] === mAl)).sort((a, b) => b[1] - a[1]).slice(0, 30);
    return fold('⏰ ' + W.lateT, `<div class="text-[11px] text-slate-400 mb-1">${W.lateD}</div><div class="text-[10px] uppercase tracking-wider text-slate-500">${W.lateRank}</div><div class="grid sm:grid-cols-3 gap-1 mt-1">${R.map(([p, n]) => `<div class="flex justify-between gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" style="color:${alCol(M, pTag(M, p))}" translate="no">${esc(pName(M, p))}</span><b class="tabular-nums">${n}×</b></div>`).join('') || `<div class="text-xs text-slate-500">${W.none}</div>`}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.lateF}</div><div class="space-y-1 max-h-80 overflow-y-auto mt-1">${F.map(([f, l]) => `<div class="rounded bg-ink-950/60 px-2 py-1 text-[11px]"><b class="tabular-nums text-slate-400">${clk(M, f[0])}–${clk(M, f[1])}</b> · <b class="text-gold-200">${zn(f[2])}</b> · ${f[5].length} ${W.players}<div class="mt-0.5">${l.map((r) => `<span class="inline-block mr-2" style="color:${alCol(M, pTag(M, r[0]))}" translate="no">${esc(pName(M, r[0]))} <span class="text-red-300">+${Math.round(r[1] - f[0])}s</span></span>`).join('')}</div></div>`).join('')}</div>`, true);
  }
  function mAnaHtml(M, W) { if (!M.x) return noX(W); return `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}</div>${secMistakes(M)}${secTier(M)}${secLate(M, W)}${secOM(M, W)}${secRot(M, W)}${secIdle(M, W)}`; }

  // ---------- 🧭 Marsch-Linien + Abspielen + Start ----------
  function pbLayer(M, s) {
    const L = lives(M); let h = '';
    BLD.forEach((b) => { const o = ownerAt(M, b.id, s); if (o) h += `<circle cx="${b.x}" cy="${b.y - 22}" r="40" fill="${alCol(M, o)}" fill-opacity=".3" stroke="${alCol(M, o)}" stroke-width="5"/>`; });
    L.forEach((l) => { if (wPbOnly && wPl && l.n !== wPl) return; if (mAl && l.tag !== mAl && !(wPl && l.n === wPl)) return; const q = lifeAt(l, s); if (!q) return; const p = g2i([q[0], q[1]]); if (!inMap(p)) return; const f = q[2] != null && l.mx ? q[2] / l.mx : 0.5;
      const sl = wPl && l.n === wPl;
      h += `<circle data-aoo-wdot="${l.i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(q[2] === 0 ? 6 : 8 + 12 * Math.sqrt(Math.max(0, f))).toFixed(1)}" fill="${q[2] === 0 ? '#64748b' : ALC[l.t]}" fill-opacity="${q[2] === 0 ? .6 : .85}" stroke="${sl ? '#fff' : '#000'}" stroke-width="${sl ? 5 : 1.5}" style="cursor:pointer"><title>${esc(l.n)} · ${esc([l.c1, l.c2].filter(Boolean).join(' + '))}${q[2] != null ? ' · ' + short(q[2]) : ''}</title></circle>`;
      if (wNames || sl) h += `<text x="${(p[0] + 14).toFixed(1)}" y="${(p[1] - 10).toFixed(1)}" font-size="20" font-weight="700" fill="#fff" stroke="#000" stroke-width="5" paint-order="stroke" pointer-events="none">${esc(l.n)}</text>`;
      if (wAfk) { const sg = idleCache(l).find((g) => g.a <= s && s <= g.b && s - g.a >= wAfkS && (!g.g || wAfkG)); if (sg) h += `<text x="${(p[0] - 18).toFixed(1)}" y="${(p[1] - 16).toFixed(1)}" font-size="26" pointer-events="none">💤</text><text x="${(p[0] + 12).toFixed(1)}" y="${(p[1] + 30).toFixed(1)}" font-size="16" font-weight="700" fill="#c4b5fd" stroke="#000" stroke-width="4" paint-order="stroke" pointer-events="none">${Math.round(s - sg.a)}s</text>`; } });
    if ((wStart || wTp) && M.x) h += tpLayer(M, (P) => (wPl && wPbOnly ? P[0] === wPl : !mAl || P[1] === mAl), s, true);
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
  // 🎬 Die alten Marsch-Linien sind durch das Replay ersetzt (Auswertungen wie Watched/Mitte/Lanes rechnen weiter wie bisher)
  let rpIds = null, rpLoad = false, rpKd = '';   // Match-Nummern, für die schon ein Replay hochgeladen ist (null = noch nicht geladen)
  function loadRp() {
    if (rpKd !== KD) { rpKd = KD; rpIds = null; }
    if (rpLoad || rpIds || !canReplay() || !KD) return; const sb = db(); if (!sb) return; rpLoad = true; const k = KD;
    sb.from('aoo_replays').select('match_id').eq('kingdom', +KD).then((q) => { if (k === KD && !q.error) { rpIds = new Set((q.data || []).map((r) => String(r.match_id))); if (sub === 'matches' && selM) render(); } }, () => {}).then(() => { rpLoad = false; });
  }
  const hasRp = (M) => !!(M && M.folder && canReplay() && (!rpIds || rpKd !== KD || rpIds.has(String(M.folder))));
  function mReplayLink(M) {
    const de = lang() === 'de', ok = canReplay(), mid = M.folder || ''; loadRp();
    if (ok && mid && !hasRp(M)) return `<div class="panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"><div><div class="font-display text-lg text-gold-300">🎬 ${de ? 'Noch kein Replay' : 'No replay yet'}</div><div class="text-[11px] text-slate-400">${isLead ? (de ? 'Für dieses Match ist noch kein Replay hochgeladen. Lade den Match-Ordner im Bereich „Replay“ hoch. Bis dahin gibt es hier die Marsch-Linien.' : 'No replay has been uploaded for this match. Upload the match folder in the “Replay” area. Until then you get the march lines here.') : (de ? 'Der Ark-Leader hat für dieses Match noch kein Replay hochgeladen. Bis dahin gibt es hier die Marsch-Linien.' : 'The Ark leader has not uploaded a replay for this match yet. Until then you get the march lines here.')}</div></div>${isLead ? `<button type="button" data-aoo-area="replay" class="px-3 py-2 rounded-lg border border-gold-500/60 text-gold-200 text-sm font-semibold">🎬 ${de ? 'Zum Replay-Bereich' : 'Go to replays'}</button>` : ''}</div>`;
    return `<div class="panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"><div><div class="font-display text-lg text-gold-300">🎬 ${de ? 'Märsche jetzt im Replay' : 'Marches now in the replay'}</div>
      <div class="text-[11px] text-slate-400">${de ? 'Die alten Marsch-Linien sind durch das Replay ersetzt: eigene Karte, ruckelfreie Märsche, Live-Ticker, Teleports, Ressourcen und Statistik.' : 'The old march lines were replaced by the replay: own map, smooth marches, live ticker, teleports, resources and stats.'}</div></div>
      ${ok && mid ? `<button type="button" data-aoo-toreplay="${esc(mid)}" class="px-3 py-2 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold">🎬 ${de ? 'Im Replay öffnen' : 'Open in replay'}</button>` : `<span class="text-xs text-slate-400">${!ok ? (de ? '🔒 Dafür fehlt dir das Häkchen „AoO-Replay“.' : '🔒 You need the “AoO Replay” tick.') : (de ? 'Für dieses Match gibt es keinen Replay-Ordner (nur Excel-Import).' : 'No replay folder for this match (Excel import only).')}</span>`}</div>`;
  }
  // 🚀 Start-Auswertung (Bälle, Start-Aufstellung) und 💤 AFK-Liste – gibt es im Replay so nicht, darum hier weiter verfügbar
  let wExtra = '';
  function setExtra(k) { wExtra = wExtra === k ? '' : k; stopPb(); pbT = null; wBallEdit = false; wInfo = null; wLife = -1; wPl = ''; wPairs = null; wStart = wExtra === 'start'; wAll = wExtra === 'afk'; wAfk = wExtra === 'afk'; wT = null; if (wAfk) wAfkS = DEF().afkS || 20; }
  function mExtra(M, W) {
    if (!M.x) return ''; const de = lang() === 'de', b = (k, l) => `<button type="button" data-aoo-wextra="${k}" aria-pressed="${wExtra === k}" class="seg-btn rounded-lg border border-ink-600 px-3 py-1.5 text-xs font-semibold">${l}</button>`;
    return `<div class="flex flex-wrap gap-1.5">${b('start', de ? '🚀 Start & Bälle auswerten' : '🚀 Start & ball analysis')}${b('afk', de ? '💤 AFK-Liste' : '💤 AFK list')}${hasRp(M) ? '' : b('lines', de ? '🧭 Marsch-Linien' : '🧭 March lines')}</div>${wExtra ? mMarchHtml(M, W) : ''}`;
  }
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
    if (wGath) lay += matchRssLayer(M, R) + gatherLayer(M, R);
    if (wEff) lay += effLayer(M, R);
    if (wRally && (wAll || wStart || !wPl)) lay += rallyLayer(M, R);
    if (wErr) lay += isoLayer(M, R) + retLayer(M, R);
    if (wArkL) lay += carryLayer(M, R, wArkSel);
    if (wTp && !wStart && pbT == null) lay += tpLayer(M, (P) => (wPl && !wAll ? P[0] === wPl : !mAl || P[1] === mAl));
    let afkA = null; if (wAfk) { afkA = afkList(M, wAll || wStart || !wPl ? L.filter((l) => (wPl && !wAll ? l.n === wPl : teamOk(l))) : vis, R); lay += afkLayer(M, afkA); }
    const pb = pbT != null ? `<g data-aoo-pbl>${pbLayer(M, pbT)}</g>` : '<g data-aoo-pbl></g>';
    const em = Math.ceil(end / 60);
    const spdSel = `<select data-aoo-wpbspd class="rounded-md bg-ink-950 border border-ink-700 px-1.5 py-1 text-xs">${[0.1, 0.5, 1, 2, 5].map((v) => `<option value="${v}" ${wPbSpd === v ? 'selected' : ''}>×${String(v).replace('.', ',')}</option>`).join('')}</select>`;
    const tg = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${l}</button>`;
    const ctl = `<div class="flex flex-wrap items-center gap-2">
        ${wExtra ? '' : tg('data-aoo-wstart', wStart, W.startBtn) + tg('data-aoo-wall', wAll, W.allRoutes)}${teamChips(M, W)}
        ${wAll ? '' : plSelect('data-aoo-wpl', M, wPl, W.pick, 'data-aoo-wplclr')}</div>
      <div class="flex flex-wrap items-center gap-1.5">${tg('data-aoo-wnames', wNames, R3.names)}${tg('data-aoo-wtp', wTp, R3.tps)}${wTp || wStart ? tg('data-aoo-wtpw', wTpW, lang() === 'de' ? '〰️ TP-Wege' : '〰️ TP paths') : ''}${tg('data-aoo-wrally', wRally, WXI().rally)}${tg('data-aoo-weff', wEff, WXI().effM)}${tg('data-aoo-werr', wErr, WXI().isoM + ' / ' + WXI().retM)}${tg('data-aoo-wgath', wGath, WXG().gm)}${tg('data-aoo-warkl', wArkL, '🏺 ' + R4.carry)}${wArkL ? arkSelChips(M) : ''}${tg('data-aoo-wafk', wAfk, R4.afk)}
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
          <div><span class="text-slate-400">${W.start}–${W.end}</span><div class="text-white tabular-nums">${clk(M, one.a)}–${clk(M, one.b)}</div></div><div><span class="text-slate-400">${W.dur}</span><div class="text-white tabular-nums">${fmt(Math.round((one.b - one.a) / 60 * 10) / 10)} ${W.min}</div></div>
          <div><span class="text-slate-400">${W.dist}</span><div class="text-white tabular-nums">${fmt(d.d)} ${W.tiles}</div></div><div><span class="text-slate-400">${W.speedU}</span><div class="text-white tabular-nums">${one.sp || '–'}</div></div>
          <div><span class="text-slate-400">${W.fightT}</span><div class="text-white tabular-nums">${fmt(Math.round(d.ft / 6) / 10)} ${W.min} · ${one.F.length} ${W.fights}</div></div><div><span class="text-slate-400">${W.troops}</span><div class="text-white tabular-nums">${d.tr0 != null ? short(d.tr0) : '–'} → ${d.tr1 != null ? short(d.tr1) : '–'}</div></div>
          <div class="col-span-2"><span class="text-slate-400">Status</span><div class="${one.wiped ? 'text-red-300' : 'text-emerald-300'}">${one.wiped ? W.wiped : W.alive}</div></div>
          ${one.n !== wPl ? `<div class="col-span-2 sm:col-span-4"><button type="button" data-aoo-wcardlines="${esc(one.n)}" class="px-2 py-1 rounded-md border border-ink-600 hover:text-gold-300">🧭 ${esc(one.n)}</button></div>` : ''}</div>`; }
    if (!wAll && !wStart && wPl) {
      const ls = mine.slice().sort((a, b) => a.a - b.a);
      info += `<div class="panel rounded-2xl p-2"><div class="text-[10px] uppercase tracking-wider text-slate-500 px-1">${W.lives} (${ls.length})</div><div class="max-h-64 overflow-y-auto space-y-0.5 mt-1">${ls.map((l) => { const tr0 = (l.P.find((q) => q[3] != null) || [])[3], tr1 = l.P[l.P.length - 1][3];
        return `<button type="button" data-aoo-wlife="${l.i}" class="w-full grid grid-cols-[6.5rem_1fr_auto] gap-2 text-left text-[11px] rounded px-2 py-1 ${wLife === l.i ? 'bg-gold-500/15 border border-gold-500/50' : 'bg-ink-950/60 hover:bg-ink-800'}"><span class="tabular-nums text-slate-400">${clk(M, l.a)}–${clk(M, l.b)}</span><span class="truncate" translate="no">${pOn(l.c1 + '|' + l.c2) ? '👁 ' : ''}${esc([l.c1, l.c2].filter(Boolean).join(' + '))}</span><span class="tabular-nums ${l.wiped ? 'text-red-300' : 'text-slate-300'}">${tr0 != null ? short(tr0) : '–'} → ${tr1 != null ? short(tr1) : '–'}${l.wiped ? ' 💀' : ''} · ⚔️${l.F.length}</span></button>`; }).join('')}</div></div>`;
    }
    return `${ctl}<div class="panel rounded-2xl p-1.5 overflow-hidden" data-aoo-wsvg>${wMapSvg(lay + pb, null, wTp || wStart ? TP_PAD : 0)}</div><div class="text-[10px] text-slate-500">${W.legend} · ${W.pbInfo}</div>${info}${afkA ? secAfk(M, afkA) : ''}${wEff ? secEff(M, R) : ''}${wGath ? secGatherM(M, R) : ''}${wArkL ? secCarry(M) : ''}${below}${wTp || wStart ? secTp(M) : ''}`;
  }

  // ---------- 🧱 Filling ----------
  function bevAll(M) {
    if (M._bv) return M._bv; const I = {}; (M.rep || []).forEach((r) => { const k = r[0] + '|' + r[1]; if (!(k in I)) { const b = bAt(r[25], r[26]); I[k] = b ? b.id : null; } });
    M._bv = (M.bev || []).map((r) => { const k = r[0] + '|' + r[1]; if (!(k in I) || I[k] === r[2]) return r; const q = r.slice(); q[2] = I[k]; return q; }); return M._bv;
  }
  function fillData(M) { return bevAll(M).filter((r) => /18|join/i.test(String(r[3]))); }
  const bevT = (r) => { const q = /^(\d+):(\d+):(\d+)/.exec(String(r[0])); if (!q) return String(r[0]).slice(0, 5); let s = +q[1] * 3600 + +q[2] * 60 + +q[3] + (+r[4] || 0); s = ((s % 86400) + 86400) % 86400; return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0'); };   // Kampfbeginn + Sekunden = wirklicher Zeitpunkt
  const bLane = (bid) => { const b = bid && bById(bid); return b ? (b.lane || imgZone(b.x, b.y)) : null; };
  function secFillTot(M, W) {
    const B = fillData(M); const T_ = M.al.map((a) => { const R = B.filter((r) => r[6] === a.tag); return [R.length, R.reduce((s, r) => s + (r[8] || 0), 0)]; });
    const lane = {}; B.forEach((r) => { const z = bLane(r[2]); if (z == null) return; const o = (lane[z] = lane[z] || [0, 0]); o[tIdx(M, r[6])] += r[8] || 0; });
    const lm = Math.max(1, ...Object.values(lane).map((v) => Math.max(v[0], v[1])));
    return panel('🧱 ' + W.fillTot, `<div class="grid grid-cols-2 gap-2">${M.al.map((a, i) => `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${ALC[i]}"><b style="color:${ALC[i]}">${esc(a.tag)}</b><div class="font-display text-2xl tabular-nums text-white">${short(T_[i][1])}</div><div class="text-[11px] text-slate-400">${T_[i][0]} ${W.fills}</div></div>`).join('')}</div>
      <div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${W.fillLane}</div><div class="space-y-1 mt-1">${[5, 4, 3, 2, 1].map((z) => { const v = lane[z] || [0, 0]; return `<div class="grid grid-cols-[2.6rem_1fr] gap-2 items-center"><b class="font-display text-gold-200">${zn(z)}</b><div class="space-y-0.5">${[0, 1].map((i) => `<div class="flex items-center gap-2 text-[11px]"><div class="h-2.5 rounded" style="width:${Math.round((v[i] / lm) * 60)}%;min-width:${v[i] ? 3 : 0}px;background:${ALC[i]}"></div><span class="tabular-nums text-slate-300">${short(v[i])}${T_[i][1] ? ` <span class="text-slate-500">${Math.round((v[i] / T_[i][1]) * 100)}%</span>` : ''}</span></div>`).join('')}</div></div>`; }).join('')}
        <div class="grid grid-cols-[2.6rem_1fr] gap-2 items-center border-t border-ink-700 pt-1"><b class="font-display text-white">Σ</b><div class="flex flex-wrap gap-3 text-[11px]">${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)} ${short(T_[i][1])}</b>`).join('')}</div></div></div>`);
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
      return `<div class="rounded-xl bg-ink-950/60 p-2"><div class="flex justify-between text-[11px]"><b class="text-slate-100">${b ? esc(bName(b, T())) : esc(g.nm)}${b ? ` <span class="text-slate-500">${zn(b.lane || imgZone(b.x, b.y))}</span>` : ''}</b><span class="tabular-nums text-slate-400">${g.c}${W.times} · ${short(g.tr)}</span></div>
        ${(() => { const cols = M.al.filter((a) => !mAl || a.tag === mAl); const R1 = (p) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px]"><span class="truncate"><b style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</b> <span class="text-slate-400" translate="no">${Object.entries(p.pr).sort((a, b) => b[1] - a[1]).map(([k, n]) => esc(k) + (n > 1 ? ` ×${n}` : '')).join(' · ')}</span></span><span class="tabular-nums text-slate-300">${p.c}${W.times} · ${short(p.tr)}</span></div>`; return `<div class="mt-1 grid ${cols.length > 1 ? 'sm:grid-cols-2' : ''} gap-2">${cols.map((a) => { const Ps = Object.values(g.P).filter((p) => p.tag === a.tag).sort((x1, x2) => x2.tr - x1.tr); return `<div><div class="flex justify-between text-[10px] font-bold" style="color:${alCol(M, a.tag)}"><span>${esc(a.tag)}</span><span class="tabular-nums">${WX3().sum} ${short(Ps.reduce((q1, p) => q1 + p.tr, 0))}</span></div><div class="space-y-0.5">${Ps.map(R1).join('') || '<div class="text-[11px] text-slate-500">–</div>'}</div></div>`; }).join('')}</div>`; })()}</div>`; }).join('') || `<div class="text-xs text-slate-500">${W.none}</div>`}</div>`, false);
  }
  function mFillHtml(M, W) {
    return `<div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}<input data-aoo-mq value="${esc(mQ)}" placeholder="${MX().search}" class="flex-1 min-w-[9rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"></div>${secFillTot(M, W)}${secFillRank(M, W)}${secFillB(M, W)}`;
  }

  // ---------- 👥 Spieler-Karte ----------
  function pSum(M, n) {
    const x = M.x, P = mPlayers(M).find((p) => p.n === n); if (!P) return null;
    const o = { n, tag: P.tag, pts: P.pts, kw: P.kw, tot: P.tot, fills: 0, fillTr: 0, sad: null, fresh: null, late: null, idle: null, mid: null, afk: null };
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
      const cv = (mList || []).map((m) => civOf(m, wCard)).find(Boolean);
      const tsP = (mList || []).map((m) => ((m.mar || []).length ? tierStats(m)[wCard] : null)).filter(Boolean), tc = tsP.reduce((s, o) => s + o.c, 0), tsOut = tsP.filter((o) => o.out4 || o.outL).length;
      return `${head}${panel(`👤 <span translate="no">${esc(wCard)}</span>${cv ? ` <span class="text-sm text-slate-300">${civLbl(cv)}</span>` : ''}${tc ? ` <span class="text-sm text-slate-300">· T5 ${Math.round((tsP.reduce((s, o) => s + o.t5, 0) / tc) * 100)}%${tsOut ? ` · <span class="text-amber-300">🪫 ${tsOut}× ${WXI().out.toLowerCase()}</span>` : ''}</span>` : ''}`, `<div class="overflow-x-auto"><table class="text-[11px] w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500 text-left"><th class="px-1.5 py-1">Match</th><th class="px-1.5 text-right">${X.ptot}</th><th class="px-1.5 text-right">${W.cScore} ${W.tMid}</th><th class="px-1.5 text-right">${W.cAfk}</th><th class="px-1.5 text-right">${W.fills}</th><th class="px-1.5 text-right">${W.sadL}</th><th class="px-1.5 text-right">${W.lateN}</th><th class="px-1.5 text-right">${W.idleN}</th></tr></thead>
        <tbody>${R.map(([m, s]) => `<tr class="border-t border-ink-800"><td class="px-1.5 py-1"><button type="button" data-aoo-msel="${esc(m.id)}" class="hover:text-gold-300">${esc(m.date)} · ${m.al.map((a) => esc(a.tag)).join(' vs ')}</button></td><td class="px-1.5 text-right tabular-nums">${fmt(s.tot || 0)}</td><td class="px-1.5 text-right tabular-nums">${s.mid != null ? `<b style="color:${scCol(s.mid)}">${s.mid}</b>` : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.afk != null ? s.afk + '%' : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.fills} · ${short(s.fillTr)}</td><td class="px-1.5 text-right tabular-nums">${s.sad != null ? s.sad : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.late != null ? s.late : '–'}</td><td class="px-1.5 text-right tabular-nums">${s.idle != null ? Math.round(s.idle / 60) + ' ' + W.min : '–'}</td></tr>`).join('')}</tbody></table></div>`)}`;
    }
    const s = pSum(M, wCard), x = M.x, P = mPlayers(M).find((p) => p.n === wCard);
    const tile = (l, v) => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-400">${l}</div><div class="text-sm font-bold text-white tabular-nums">${v}</div></div>`;
    const L = lives(M).filter((l) => l.n === wCard); const pr = {}; L.forEach((l) => { const k = [l.c1, l.c2].filter(Boolean).join(' + '); const o = (pr[k] = pr[k] || { n: 0, w: 0, sp: l.sp, r: roleOf(M, l.pl, l.c1) }); o.n++; if (l.wiped) o.w++; });
    const c = M.cmd.find((r) => r[0] === wCard); const rgPairs = c && x ? (c[7] || []).filter((pq) => { const c1 = String(pq[0]).split(' + ')[0]; const r = roleOf(M, s.pi, c1); return r === 'r' || r === 'g'; }) : [];
    const fills = fillData(M).filter((r) => r[5] === wCard); const reps = M.rep.filter((r) => r[3] === wCard);
    const midR = s.midRow; const nt = isLead && NOTES[M.id] && NOTES[M.id].p && NOTES[M.id].p[wCard];
    return `${head}${panel(`👤 <span translate="no" style="color:${alCol(M, s.tag)}">${esc(wCard)}</span> <span class="text-xs text-slate-400">${esc(s.tag)}</span>`, `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${tile(X.ptot, fmt(s.tot || 0))}${tile(X.kw, fmt(s.kw || 0))}${tile(W.cScore + ' ' + W.tMid, s.mid != null ? s.mid : '–')}${tile(W.cAfk, s.afk != null ? s.afk + '%' : '–')}${tile(W.fills, `${s.fills} · ${short(s.fillTr)}`)}${tile(W.fresh + ' / ' + W.sadL, `${s.fresh != null ? s.fresh : '–'} / ${s.sad != null ? s.sad : '–'}`)}${tile(W.lateN, s.late != null ? s.late + '×' : '–')}${tile(W.idleN, s.idle != null ? Math.round(s.idle / 60) + ' ' + W.min : '–')}</div>
      ${x ? `<div class="mt-2"><button type="button" data-aoo-wcardlines="${esc(wCard)}" class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${W.toLines}</button></div>` : ''}
      ${nt ? `<div class="mt-2 rounded-lg bg-amber-500/10 border border-amber-500/30 p-2 text-[11px] whitespace-pre-wrap">📝 ${esc(nt)}</div>` : ''}`)}
      ${Object.keys(pr).length ? panel('🐎 ' + W.marches, `<div class="space-y-0.5">${Object.entries(pr).sort((a, b) => b[1].n - a[1].n).map(([k, o]) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1"><span translate="no">${esc(k)} <span class="text-slate-500">${W.roles[o.r] || ''}</span></span><span class="tabular-nums text-slate-300">${o.n}× · 💀${o.w} · ${W.speedU} ${o.sp ? fmt(o.sp) : '–'}</span></div>`).join('')}</div>`) : ''}
      ${midR ? panel('🎯 ' + W.midRows, `<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">${tile(W.cArr, midR.v[1] != null ? clk(M, midR.v[1]) : '–')}${tile(W.cDiff, midR.v[2] != null ? (midR.v[2] > 0 ? '+' : '') + midR.v[2] + 's' : '–')}${tile(W.cKills, midR.v[5])}${tile(W.cSw, midR.v[6])}${tile(W.cAoe, midR.v[7] != null ? midR.v[7] + '%' : '–')}</div>`) : ''}
      ${rgPairs.length ? panel('🛡️ ' + W.gearRG, rgPairs.map((pq) => `<div class="mb-1"><div class="text-[11px] text-slate-300" translate="no">${esc(pq[0])}</div><div class="flex flex-wrap gap-1">${(pq[1] || []).map(gearDia).join('')}</div></div>`).join('')) : ''}
      ${fills.length ? fold(`🧱 ${W.tFill} (${fills.length})`, `<div class="space-y-0.5">${fills.map((r) => { const b = r[2] && bById(r[2]); return `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${esc(bevT(r))}</span><span class="truncate">${b ? esc(bName(b, T())) : esc(String(r[1]).split(' / ').pop())} <span class="text-slate-500" translate="no">${esc(r[7] || '')}</span></span><span class="tabular-nums">${short(r[8])}</span></div>`; }).join('')}</div>`, false) : ''}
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
      <textarea data-aoo-wnote aria-label="${EN() ? 'Notes on this match' : 'Notizen zu diesem Match'}" rows="10" class="w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-2 text-sm">${esc(N.t || '')}</textarea>
      <div class="font-display text-gold-300 pt-1">👤 ${W.notePl}</div>
      <div>${plSelect('data-aoo-wnp', M, wNoteP, W.notePick, 'data-aoo-wnpclr')}</div>
      ${wNoteP ? `<textarea data-aoo-wnpt rows="3" class="w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-2 text-sm">${esc((N.p || {})[wNoteP] || '')}</textarea>` : ''}
      ${withNote.length ? `<div class="space-y-0.5">${withNote.map(([k, v]) => `<button type="button" data-aoo-wnpgo="${esc(k)}" class="w-full text-left text-[11px] rounded bg-ink-950/60 px-2 py-1 hover:bg-ink-800"><b translate="no">${esc(k)}</b>: <span class="text-slate-300">${esc(String(v).slice(0, 120))}</span></button>`).join('')}</div>` : ''}</div>`;
  }

  function secMvp(M) {
    const X = MX(), P = mPlayers(M); const best = (k, ic, l) => { const p = P.slice().sort((a, b) => b[k] - a[k])[0]; return p && p[k] ? `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-400">${ic} ${l}</div><div class="text-sm font-bold truncate" style="color:${alCol(M, p.tag)}" translate="no">${esc(p.n)}</div><div class="text-[11px] text-slate-300 tabular-nums">${short(p[k])}</div></div>` : ''; };
    return panel('🏅 ' + X.mvp, `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${best('tot', '⭐', X.ptot)}${best('kw', '⚔️', X.kw)}${best('kp', '💀', X.kp)}${best('fights', '🥊', X.fights)}${best('heal', '💚', X.heal)}${best('marches', '🐎', X.marches)}</div>`);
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
    if (sb && me) { try { const r0 = await sb.from('aoo_prefs').select('data').eq('user_id', me).maybeSingle(); if (r0.error) throw r0.error;   // vorhandene Einstellungen (Anordnung der Felder) behalten
      const r = await sb.from('aoo_prefs').upsert({ user_id: me, data: Object.assign({}, (r0.data && r0.data.data) || {}, { my: myLay }) }); myMsg = r.error ? '⚠️ ' + r.error.message : W.mySaved; } catch (e) { myMsg = '⚠️ ' + e.message; } } else myMsg = W.mySaved;
    render();
  }
  function mMyHtml(M, W) {
    loadMy(); const R = MYW(), lay = myLay || MY_DEF;
    const tool = `<div class="flex flex-wrap items-center gap-2"><button type="button" data-aoo-myedit class="px-2.5 py-1 rounded-md border border-gold-500/60 text-gold-200 text-xs font-semibold">${myEdit ? W.myDone : W.myEdit}</button>
      ${myEdit ? `<select data-aoo-myadd class="max-w-full rounded-md bg-ink-950 border border-ink-700 px-1.5 py-1 text-xs"><option value="">${W.myAdd}</option>${R.filter(([k]) => !lay.some((q) => q[0] === k)).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select>
        <button type="button" data-aoo-mysave class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">${W.mySave}</button>${isLead ? `<button type="button" data-aoo-mydef class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${W.myDef}</button>` : ''}` : ''}<span class="text-xs text-slate-400">${esc(myMsg)}</span></div>`;
    if (!lay.length) return `${tool}<div class="panel rounded-2xl p-4 text-sm text-slate-400">${W.myEmpty}</div>`;
    return `${tool}<div class="grid gap-3 lg:grid-cols-2">${lay.map(([k, w], i) => { const d = R.find((q) => q[0] === k); if (!d) return ''; let html = ''; try { html = d[2](M); } catch (e) { html = `<div class="text-xs text-red-300">${esc(e.message)}</div>`; }
      return `<div class="${w === 'f' ? 'lg:col-span-2' : ''} space-y-2 min-w-0">${myEdit ? `<div class="flex items-center gap-1 text-xs"><b class="text-gold-200 flex-1 truncate">${esc(d[1])}</b><button type="button" data-aoo-mymv="${i}|-99" class="px-1.5 rounded border border-ink-600">⏫</button><button type="button" data-aoo-mymv="${i}|-1" class="px-1.5 rounded border border-ink-600">⬆️</button><button type="button" data-aoo-mymv="${i}|1" class="px-1.5 rounded border border-ink-600">⬇️</button><button type="button" data-aoo-mymv="${i}|99" class="px-1.5 rounded border border-ink-600">⏬</button><button type="button" data-aoo-mywd="${i}" class="px-1.5 rounded border border-ink-600">${w === 'f' ? W.half : W.full}</button><button type="button" data-aoo-myrm="${i}" class="px-1.5 rounded border border-ink-600 text-red-300">✖</button></div>` : ''}${html}</div>`; }).join('')}</div>`;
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
      const MET = { score: [['score', lang() === 'de' ? 'Punkte' : 'Score', 1], ['kw', MX().kw, 1]], mid: [['midAll', W.overall, 1], ['eng', W.eng, 1], ['rage', W.rage, 1], ['aoe', W.aoe, 1]], afk: [['afkS', W.afk, 1], ['afkMin', 'AFK ' + W.min, -1]],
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

