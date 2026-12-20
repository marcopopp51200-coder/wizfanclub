// aoo-live.js – Wiz fan Club: AoO-Replay als „Video“ (eigene Karte, Märsche, Live-Ticker, Statistik)
// Wird bei Bedarf geladen (loadScript('/aoo/aoo-live.js')). Stellt window.AooLive bereit:
//   AooLive.build(files, say)          → kompaktes Replay aus den Dateien von save\abrecords\<Match> (nur *_d)
//   AooLive.importFiles(files, ctx)    → bauen + in Supabase speichern (Bucket aoo-replays, Tabelle aoo_replays)
//   AooLive.panel(placeholder, ctx)    → Replay-Liste + Viewer in die AoO-Seite einhängen (Häkchen „AoO-Replay“)
// Keine Spielgrafiken: Karte, Gebäude und Märsche werden selbst gezeichnet.
(function (root) {
  'use strict';
  const VERSION = 1;

  // ======================================================================
  //  Namen
  // ======================================================================
  const HN = {"1":["Julius Cäsar","Julius Caesar"],"2":["Calvin"],"3":["Sun Tzu"],"4":["Friedrich I.","Frederick I"],"5":["Konstantin I.","Constantine I"],"6":["Yi Seong-Gye"],"7":["Cao Cao"],"8":["Richard I.","Richard I"],"9":["Minamoto no Yoshitsune"],"10":["Charles Martel"],"11":["El Cid"],"12":["Hermann"],"13":["Kusunoki Masashige"],"14":["Scipio Africanus"],"15":["Johanna von Orléans","Joan of Arc"],"16":["Eulji Mundeok"],"17":["Boudicca","Boudica"],"18":["Pelayo","Pelagius"],"19":["Spartakus","Spartacus"],"20":["Superkommandanten testen","Test Super Commander"],"22":["Stadthüter","City Keeper"],"23":["Scharfschützin","Markswoman"],"24":["Zenturio","Centurion"],"25":["Drachenulan","Dragon Lancer"],"30":["Hannibal Barca"],"32":["Kleopatra VII.","Cleopatra VII"],"33":["Constance"],"34":["Gaius Marius"],"35":["Tomoe Gozen"],"36":["Lancelot"],"37":["Lohar"],"38":["Sarka","Šárka"],"61":["Belisarius"],"62":["Baibars"],"63":["Osman I.","Osman I"],"64":["Saladin"],"65":["Mehmed II.","Mehmed II"],"66":["Mulan"],"95":["Wu Zetian"],"96":["Dschingis Khan","Genghis Khan"],"97":["Karl der Große","Charlemagne"],"98":["Alexander der Große","Alexander the Great"],"99":["Ethelfleda","Æthelflæd"],"100":["Tomyris"],"101":["Eduard of Woodstock","Edward of Woodstock"],"102":["Seondeok"],"103":["Attila"],"104":["Takeda Shingen"],"105":["Ishida Mitsunari"],"106":["Theodora"],"108":["Guan Yu"],"109":["Leonidas I.","Leonidas I"],"110":["Ramesses II.","Ramesses II"],"111":["Artemisia I.","Artemisia I"],"112":["Keira"],"113":["Yi Sun-sin"],"114":["Chandragupta Maurya"],"115":["Wilhelm I.","William I"],"116":["Mathilde von Flandern","Matilda of Flanders"],"117":["Harald III.","Harald Sigurdsson"],"118":["Zenobia"],"119":["Lü Bu","Lu Bu"],"120":["Diaochan"],"121":["Kyros der Große","Cyrus the Great"],"122":["Nebukadnezar II.","Nebuchadnezzar II"],"124":["Moctezuma I.","Moctezuma I"],"125":["Trajan"],"126":["Hedwig","Jadwiga"],"127":["Xiang Yu"],"128":["Björn Ironside"],"129":["Ragnar Lodbrok"],"130":["Cheok Jun-gyeong"],"131":["K’inich Janaab Pakal","Kʼinich Janaabʼ Pakal"],"132":["Gilgamesch","Gilgamesh"],"133":["Amanitore"],"134":["Tamar die Große","Tamar the Great"],"135":["Honda Tadakatsu"],"136":["Süleiman I.","Suleiman I"],"137":["Bertrand du Guesclin"],"138":["Alexander Newski","Alexander Nevsky"],"139":["Flavius Aëtius","Flavius Aetius"],"140":["Scipio Africanus (Prime)"],"141":["Thutmosis III.","Thutmose III"],"142":["Imhotep"],"143":["Torgny"],"144":["Wafura"],"145":["Heinrich V.","Henry V"],"146":["Boudicca (Prime)","Boudica (Prime)"],"147":["Jan Žižka"],"148":["Johanna von Orléans (Prime)","Joan of Arc (Prime)"],"161":["Tariq ibn Ziyad"],"162":["Sargon von Akkad","Sargon the Great"],"175":["Margarethe I.","Margaret I"],"176":["Babur"],"177":["Herakleios","Heraclius"],"178":["Dido"],"179":["Zhuge Liang"],"180":["Pyrrhos","Pyrrhus"],"181":["Perikles","Pericles"],"182":["Huo Qubing"],"183":["Justinian I.","Justinian I"],"184":["Gorgo"],"185":["Liu Che"],"186":["Assurbanipal","Ashurbanipal"],"187":["Hermann (Prime)"],"188":["Lapu-Lapu","Lapulapu"],"189":["Gonzalo de Córdoba"],"190":["Gajah Mada"],"191":["Eleonore von Aquitanien","Eleanor of Aquitaine"],"192":["Belisarius (Prime)"],"194":["William Wallace"],"195":["Shajar al-Durr"],"196":["Choe Yeong"],"197":["Scipio Aemilianus"],"198":["Ragnar Lodbrok (Prime)"],"459":["Philipp II.","Philip II"],"460":["Stephan III.","Stephen III"],"461":["Johann Hunyadi","John Hunyadi"],"462":["Siyaj K’ak’","Siyaj K'ak'"],"463":["Wak Chanil Ajaw"],"503":["Tokugawa Ieyasu"],"506":["Shapur I"],"509":["Qin Shi Huang"],"510":["Matthias I.","Matthias I"],"536":["Caterina de’ Medici","Catherine de' Medici"],"537":["Narses"],"539":["Subutai"],"540":["Artus Pendragon","Arthur Pendragon"],"545":["Bai Qi"],"546":["Afonso de Albuquerque"],"564":["Archimedes"],"565":["Mary I.","Mary I"],"572":["Kasimir III.","Casimir III"],"573":["Pippin III.","Pepin III"],"575":["Achilleus","Achilles"],"576":["Hektor","Hector"],"578":["David IV.","David IV"],"579":["Gang Gam-chan","Gang Gamchan"],"595":["Sun Tzu (Prime)"],"596":["Ivar"],"611":["Alp Arslan"],"612":["Hayam Wuruk"],"616":["Vercingetorix"],"617":["Elisabeth I.","Elizabeth I"],"618":["Pelayo","Pelagius"],"619":["Iwan IV.","Ivan IV"],"620":["William Marshal"],"621":["Yi Do"],"622":["Selim I"],"623":["Prime Julius Caesar"],"624":["Prime Cleopatra VII"],"627":["Yahyā ibn Chālid","Yahya ibn Khalid"],"625":["nur Sprüche"],"626":["nur Sprüche"]};
  const BLD = {   // Gebäude-Art → [Name DE, Name EN, Punkte/Min, Symbol]
    26: ['Outpost of Iset', 'Outpost of Iset', 30, 'out'], 27: ['Outpost of Seth', 'Outpost of Seth', 30, 'out'],
    28: ['Obelisk', 'Obelisk', 20, 'obe'], 109: ['Obelisk', 'Obelisk', 20, 'obe'],
    22: ['Shrine of War', 'Shrine of War', 80, 'war'], 49: ['Shrine of War', 'Shrine of War', 80, 'war'],
    23: ['Shrine of Life', 'Shrine of Life', 80, 'life'], 50: ['Shrine of Life', 'Shrine of Life', 80, 'life'],
    24: ['Sky Altar', 'Sky Altar', 150, 'sky'], 25: ['Desert Altar', 'Desert Altar', 150, 'des'],
    48: ['Arche (Mitte)', 'Ark (centre)', 0, 'ark'], 128: ['Altar of Anubis', 'Altar of Anubis', 0, 'anu']
  };
  const SKILL = { 86: ['Energisch', 'Energetic'], 55: ['Staub aufwirbeln', 'Raise Dust'], 49: ['Wüstensturm', 'Desert Storm'], 109: ['Nomarch', 'Nomarch'], 53: ['Verborgener Wachposten', 'Hidden Sentry'] };
  // Truppen: 1–20 = Stufe 1–5 × (Infanterie, Kavallerie, Bogen, Belagerung); 100er = Zivilisations-Einheiten
  const TROOP_U = { 105: ['Axtwerfer', 'Throwing Axeman', 0], 106: ['Elite-Axtwerfer', 'Elite Throwing Axeman', 0], 107: ['Teutonenritter', 'Teutonic Knight', 1], 108: ['Elite-Teutonenritter', 'Elite Teutonic Knight', 1],
    109: ['Konquistador', 'Conquistador', 1], 110: ['Elite-Konquistador', 'Elite Conquistador', 1], 111: ['Zhugenu', 'Chu-Ko-Nu', 2], 112: ['Elite-Zhugenu', 'Elite Chu-Ko-Nu', 2],
    117: ['Kataphrakt', 'Cataphract', 1], 118: ['Elite-Kataphrakt', 'Elite Cataphract', 1], 119: ['Mamluk', 'Mamluke', 1], 120: ['Elite-Mamluk', 'Elite Mamluke', 1],
    121: ['Janitschar', 'Janissary', 2], 122: ['Elite-Janitschar', 'Elite Janissary', 2], 127: ['Argyraspiden', 'Argyraspides', 0], 128: ['Elite-Argyraspiden', 'Elite Argyraspides', 0] };
  const TCAT = [['Infanterie', 'Infantry'], ['Kavallerie', 'Cavalry'], ['Bogen', 'Archers'], ['Belagerung', 'Siege']];
  const EN = () => { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } };
  const L = (de, en) => (EN() ? en : de);
  const heroName = (id) => { const h = HN[id]; return h ? (EN() && h[1] ? h[1] : h[0]) : (id ? '#' + id : ''); };
  const troopCat = (id) => (TROOP_U[id] ? TROOP_U[id][2] : id >= 1 && id <= 20 ? (id - 1) % 4 : -1);
  const troopName = (id) => { if (TROOP_U[id]) return L(TROOP_U[id][0], TROOP_U[id][1]); const c = troopCat(id); return c < 0 ? (id ? '#' + id : '–') : `${L('Stufe ', 'T')}${Math.floor((id - 1) / 4) + 1} ${L(TCAT[c][0], TCAT[c][1])}`; };
  const bldName = (cfg) => (BLD[cfg] ? L(BLD[cfg][0], BLD[cfg][1]) : L('Gebäude ', 'Building ') + cfg);
  const skillName = (id) => (SKILL[id] ? L(SKILL[id][0], SKILL[id][1]) : 'Map-Skill ' + id);

  // ======================================================================
  //  Dateien lesen: zlib → Frames (uint16/uint32 Länge inkl. 8-Byte-Zeit) → Protobuf
  // ======================================================================
  async function inflate(u8) {
    if (!(u8.length > 2 && u8[0] === 0x78)) return u8;
    const ds = new DecompressionStream('deflate');
    const buf = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
    return new Uint8Array(buf);
  }
  function* frames(b) {
    let i = 0;
    while (i + 10 <= b.length) {
      let n = (b[i] << 8) | b[i + 1], h = 2;
      if (n === 0xffff) { n = ((b[i + 2] << 24) >>> 0) + (b[i + 3] << 16) + (b[i + 4] << 8) + b[i + 5]; h = 6; }
      const hi = ((b[i + h] << 24) >>> 0) + (b[i + h + 1] << 16) + (b[i + h + 2] << 8) + b[i + h + 3];
      const lo = ((b[i + h + 4] << 24) >>> 0) + (b[i + h + 5] << 16) + (b[i + h + 6] << 8) + b[i + h + 7];
      const end = i + h + n; if (end > b.length) return;
      yield [hi * 4294967296 + lo, b.subarray(i + h + 8, end)];
      i = end;
    }
  }
  // Protobuf ohne Schema: [[feld, typ, wert], …] – Wert ist Zahl oder Uint8Array (Typ 2)
  function pb(b) {
    const out = []; let i = 0; const n = b.length;
    while (i < n) {
      let k = 0, s = 1, c;
      do { if (i >= n) return null; c = b[i++]; k += (c & 0x7f) * s; s *= 128; } while (c & 0x80);
      const f = Math.floor(k / 8), wt = k % 8; if (f === 0) return null;
      if (wt === 0) { let v = 0, m = 1; do { if (i >= n) return null; c = b[i++]; v += (c & 0x7f) * m; m *= 128; } while (c & 0x80); out.push([f, 0, v]); }
      else if (wt === 2) { let l = 0, m = 1; do { if (i >= n) return null; c = b[i++]; l += (c & 0x7f) * m; m *= 128; } while (c & 0x80); if (i + l > n) return null; out.push([f, 2, b.subarray(i, i + l)]); i += l; }
      else if (wt === 5) { if (i + 4 > n) return null; out.push([f, 5, new DataView(b.buffer, b.byteOffset + i, 4).getFloat32(0, true)]); i += 4; }
      else if (wt === 1) { if (i + 8 > n) return null; out.push([f, 1, new DataView(b.buffer, b.byteOffset + i, 8).getFloat64(0, true)]); i += 8; }
      else return null;
    }
    return out;
  }
  const one = (E, f) => { if (!E) return undefined; for (const e of E) if (e[0] === f) return e[2]; return undefined; };
  const all = (E, f) => (E ? E.filter((e) => e[0] === f).map((e) => e[2]) : []);
  const sub = (E, f) => { const v = one(E, f); return v instanceof Uint8Array ? pb(v) : null; };
  const td = new TextDecoder();
  const str = (v) => (v instanceof Uint8Array ? td.decode(v) : v == null ? '' : String(v));
  const xy = (E) => { const x = one(E, 1), y = one(E, 2); return typeof x === 'number' && typeof y === 'number' ? [x, y] : null; };
  const r1 = (v) => Math.round(v * 10) / 10;
  const fileInfo = (f) => { const m = /(\d+)_(\d+)_(\d+)_([ds])$/.exec(String(f.name || '')); return m ? { id: m[2], part: +m[3], kind: m[4] } : null; };
  const tick = () => new Promise((z) => setTimeout(z, 0));

  // ======================================================================
  //  Replay bauen
  // ======================================================================
  async function build(files, say) {
    say = say || (() => {});
    files = Array.from(files || []).filter((f) => { const i = fileInfo(f); return i && i.kind === 'd'; });
    if (!files.length) throw new Error(L('Keine Replay-Dateien (*_d) gefunden.', 'No replay files (*_d) found.'));
    const ids = [...new Set(files.map((f) => fileInfo(f).id))];
    if (ids.length > 1) throw new Error(L('Mehrere Matches gleichzeitig: ', 'Several matches at once: ') + ids.join(', '));
    files.sort((a, b) => fileInfo(a).part - fileInfo(b).part);

    let t0 = null, tLast = 0, mStart = 0, mEnd = 0, matchId = ids[0];
    const AL = new Map(), alOrder = [], PL = new Map();
    const M = new Map();                 // Marsch-Objekt → Daten
    const B = new Map();                 // Gebäude-Objekt → {cfg,x,y,own}
    const bo = [];                       // Besitzwechsel
    const CT = new Map(), ct = [];       // Städte (Teleports)
    const SC = new Map(), SF = new Map(), sc = [], KL = new Map(), kl = [];       // Punkte
    const ev = [];                       // Ticker
    const HT = new Map();                // Kampf-Hitze (2 s × 8 Einheiten)
    const OAL = new Map();               // Objekt → Allianz (für Kämpfe)
    let fin = null, fW = null, lastFight = new Map();
    const T = (ts) => Math.max(0, Math.round((ts - t0) / 100));   // Zehntelsekunden ab Dateistart

    const alIdx = (id) => { const i = alOrder.indexOf(id); return i; };
    const ensureAl = (id, tag, name, kd) => { if (!id) return; if (!AL.has(id)) { AL.set(id, { id, tag: tag || '', name: name || '', kd: kd || 0 }); alOrder.push(id); } else { const a = AL.get(id); if (tag) a.tag = tag; if (name) a.name = name; if (kd) a.kd = kd; } };
    const ensurePl = (pid, name, al) => { if (!pid) return; const p = PL.get(pid) || { name: '', al: 0 }; if (name) p.name = name; if (al) p.al = al; PL.set(pid, p); };

    function march(oid) { let m = M.get(oid); if (!m) { m = { oid, pid: 0, al: 0, h1: 0, h2: 0, tt: 0, mx: 0, s: null, e: null, d: 0, o: [], tr: [], smp: [] }; M.set(oid, m); } return m; }
    function posAt(o, t) {   // o = [ts, te, x0, y0, t1, x1, y1, …]
      if (t <= o[0] || o.length < 5) return [o[2], o[3]];
      for (let i = 4; i + 2 < o.length + 0; i += 3) {
        const tp = i === 4 ? o[0] : o[i - 3], xp = o[i - 2], yp = o[i - 1];
        if (t <= o[i]) { const f = o[i] > tp ? (t - tp) / (o[i] - tp) : 1; return [xp + (o[i + 1] - xp) * f, yp + (o[i + 2] - yp) * f]; }
      }
      return [o[o.length - 2], o[o.length - 1]];
    }
    function addOrder(m, ts, P) {
      if (!P) return;
      const p0 = xy(sub(P, 2)), spd = one(P, 4), st = one(P, 5);
      if (!p0 || !(spd > 0)) return;
      const t = T(Math.max(ts, typeof st === 'number' && st > 1e11 ? st : ts));
      const o = [t, 0, r1(p0[0]), r1(p0[1])];
      let cx = p0[0], cy = p0[1], ct_ = t;
      for (const w of all(P, 3)) {
        const q = xy(pb(w)); if (!q) continue;
        const d = Math.hypot(q[0] - cx, q[1] - cy); if (d < 0.3) continue;
        ct_ += (d / spd) * 10; o.push(Math.round(ct_), r1(q[0]), r1(q[1])); cx = q[0]; cy = q[1];
      }
      const prev = m.o[m.o.length - 1];
      if (prev) {
        const pe = [prev[prev.length - 2], prev[prev.length - 1]], ne = [o[o.length - 2], o[o.length - 1]];
        const pp = posAt(prev, t);
        if (Math.hypot(pe[0] - ne[0], pe[1] - ne[1]) < 0.6 && Math.hypot(pp[0] - o[2], pp[1] - o[3]) < 2) return;   // gleicher Weg nochmal geschickt
        if (t < prev[0]) return;
        prev[1] = t;
      }
      m.o.push(o);
    }

    let fi = 0, nMsg = 0;
    for (const f of files) {
      fi++; say(L(`🎬 Replay: Datei ${fi}/${files.length} …`, `🎬 Replay: file ${fi}/${files.length} …`)); await tick();
      const d = await inflate(new Uint8Array(await f.arrayBuffer()));
      let k = 0;
      for (const [ts, body] of frames(d)) {
        if (++k % 5000 === 0) await tick();
        if (t0 === null) t0 = ts;
        if (ts > tLast) tLast = ts;
        nMsg++;
        const top = pb(body); if (!top) continue;
        const mid = one(top, 1), raw = one(top, 2);
        if (!(raw instanceof Uint8Array)) continue;
        switch (mid) {
          case 1098: {   // Kampf-Tick: Angreifer, Ziel, Position
            const E = pb(raw); if (!E) break;
            const a = one(E, 1), p = xy(sub(E, 3)); if (!p) break;
            const tt = T(ts), key = Math.floor(tt / 20) + '|' + Math.round(p[0] / 8) + '|' + Math.round(p[1] / 8);
            HT.set(key, (HT.get(key) || 0) + 1);
            // große Kämpfe: 10-s-Fenster je Ort
            const win = Math.floor(tt / 100);
            if (!fW || fW.win !== win) { flushFights(); fW = { win, z: new Map() }; }
            const zk = zoneOf(p[0], p[1]); let z = fW.z.get(zk.k); if (!z) { z = { b: zk.b, x: 0, y: 0, n: 0, a: [new Set(), new Set()] }; fW.z.set(zk.k, z); }
            z.x += p[0]; z.y += p[1]; z.n++;
            const ai = alIdx(OAL.get(a)); if (ai >= 0 && a) z.a[ai].add(a);
            const b2 = one(E, 2), bi = alIdx(OAL.get(b2)); if (bi >= 0 && b2) z.a[bi].add(b2);
            break;
          }
          case 1083: {   // Weg-Änderungen
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) { const e = pb(v); if (!e) continue; const oid = one(e, 1); if (!M.has(oid)) continue; addOrder(M.get(oid), ts, sub(e, 2)); }
            break;
          }
          case 1082: {   // Truppenstand
            const E = pb(raw); if (!E) break;
            const oid = one(E, 1); if (!M.has(oid)) break;
            const m = M.get(oid), q = sub(sub(E, 7), 2); if (!q) break;
            const cur = one(q, 2), mx = one(q, 3);
            if (typeof cur === 'number') { const L_ = m.tr; if (!L_.length || L_[L_.length - 1] !== cur) L_.push(T(ts), cur); if (mx > m.mx) m.mx = mx; }
            break;
          }
          case 1023: {   // Marsch erscheint
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) {
              const e = pb(v); if (!e) continue; const h = sub(e, 1); if (!h) continue;
              const oid = one(h, 1); if (!oid) continue;
              const m = march(oid), al = one(h, 6), pid = one(e, 2), inf = sub(e, 8);
              if (al) { m.al = al; OAL.set(oid, al); }
              if (pid) { m.pid = pid; ensurePl(pid, str(one(e, 3)), al); }
              if (m.s === null) m.s = T(ts);
              if (inf) {
                const hs = all(inf, 4).map((x) => pb(x)).filter(Boolean).sort((a, b) => (one(a, 2) || 0) - (one(b, 2) || 0));
                if (hs[0]) m.h1 = one(hs[0], 1) || 0; if (hs[1]) m.h2 = one(hs[1], 1) || 0;
                let best = 0;
                for (const x of all(inf, 14)) { const q = pb(x); if (!q) continue; const c = one(q, 3) || one(q, 2) || 0; if (c > best) { best = c; m.tt = one(q, 1) || 0; } }
                const tot = all(inf, 14).map((x) => pb(x)).filter(Boolean).reduce((s, q) => s + (one(q, 2) || 0), 0), mxs = all(inf, 14).map((x) => pb(x)).filter(Boolean).reduce((s, q) => s + (one(q, 3) || 0), 0);
                if (mxs > m.mx) m.mx = mxs; if (!m.tr.length && tot) m.tr.push(T(ts), tot);
              }
              const p = xy(sub(h, 3)); if (p && !m.o.length) m.smp.push(T(ts), r1(p[0]), r1(p[1]));
              addOrder(m, ts, sub(e, 4));
            }
            break;
          }
          case 1237: {   // Positions-Schnappschuss (alle ~5 s)
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) { const e = pb(v); if (!e || one(e, 2) !== 1) continue; const oid = one(e, 1); if (!M.has(oid)) continue; const m = M.get(oid); if (m.o.length) continue; const p = xy(sub(e, 3)); if (p) m.smp.push(T(ts), r1(p[0]), r1(p[1])); }
            break;
          }
          case 1022: {   // Marsch verschwindet (8 = besiegt)
            const E = pb(raw); if (!E) break;
            const oid = one(E, 1); if (!M.has(oid)) break;
            const m = M.get(oid); m.e = T(ts); m.d = one(E, 8) ? 1 : 0;
            const p = xy(sub(E, 6)); if (p) m.ep = [r1(p[0]), r1(p[1])];
            break;
          }
          case 1026: {   // Gebäude + Besitzer
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) {
              const e = pb(v); if (!e) continue; const h = sub(e, 1); if (!h) continue;
              const oid = one(h, 1), p = xy(sub(h, 3)), own = one(h, 6) || 0;
              let b = B.get(oid);
              if (!b) { if (!p) continue; b = { cfg: one(e, 2) || 0, x: r1(p[0]), y: r1(p[1]), own: -2, i: B.size }; B.set(oid, b); }
              if (own !== b.own) { if (own) ensureAl(own); b.own = own; bo.push([T(ts), b.i, own]); }
            }
            break;
          }
          case 1024: case 1036: {   // Städte → Teleports
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) {
              const e = pb(v); if (!e) continue; const h = sub(e, 1); if (!h || one(h, 2) !== 3) continue;
              const pid = one(e, 2), p = xy(sub(h, 3)); if (!pid || !p) continue;
              const al = one(h, 6); ensurePl(pid, str(one(e, 3)), al); if (al) ensureAl(al);
              const c = CT.get(pid), tt = T(ts);
              if (!c) { CT.set(pid, p); ct.push([pid, tt, r1(p[0]), r1(p[1])]); }
              else if (Math.hypot(c[0] - p[0], c[1] - p[1]) > 3) { ev.push([tt, 'tp', pid, r1(c[0]), r1(c[1]), r1(p[0]), r1(p[1])]); CT.set(pid, p); ct.push([pid, tt, r1(p[0]), r1(p[1])]); }
            }
            break;
          }
          case 7013: {   // Spielerliste
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) { const e = pb(v); if (!e) continue; const al = one(e, 3); ensurePl(one(e, 1), str(one(e, 2)), al); if (al) ensureAl(al); }
            break;
          }
          case 7014: {   // Punkte
            const E = pb(raw); if (!E) break;
            const al = one(E, 1); if (!al) break;
            const F = SF.get(al) || [0, 0, 0]; let ch = false;   // Teil-Updates: nur geänderte Felder kommen
            [5, 6, 7].forEach((f, i) => { const v = one(E, f); if (typeof v === 'number' && v !== F[i]) { F[i] = v; ch = true; } });
            const kv = one(E, 8); if (typeof kv === 'number' && KL.get(al) !== kv) { KL.set(al, kv); kl.push([T(ts), al, kv]); }
            SF.set(al, F); const s = F[0] + F[1] + F[2];
            if (ch && SC.get(al) !== s) { SC.set(al, s); ensureAl(al); sc.push([T(ts), al, s]); }
            break;
          }
          case 3115: case 3134: {   // Match-Info
            const E = pb(raw); if (!E || mStart) break;
            const x = sub(E, 2) || E; const i5 = sub(x, 5) || sub(E, 5) || x;
            for (const a of all(i5, 1)) { const q = pb(a); if (q && one(q, 2)) ensureAl(one(q, 2), str(one(q, 3)), str(one(q, 4)), one(q, 7)); }
            mStart = one(i5, 5) || one(x, 2) || 0; mEnd = one(i5, 6) || one(x, 3) || 0; const mi = one(i5, 14); if (mi) matchId = String(mi);
            break;
          }
          case 8016: {   // Spiel-Meldungen
            const E = pb(raw); if (!E) break;
            const key = str(one(E, 1)), par = all(E, 4).map(str), P = {}; for (let i = 0; i + 1 < par.length; i += 2) P[par[i]] = par[i + 1];
            const tt = T(ts), al = +P.as_id || 0;
            if (/^stronghold\.(firstblood|occupy|changealliance)$/.test(key)) {
              const x = +P.pos_x, y = +P.pos_y; let bi = -1, bd = 1e9; for (const b of B.values()) { const dd = Math.hypot(b.x - x, b.y - y); if (dd < bd) { bd = dd; bi = b.i; } }
              ev.push([tt, key.split('.')[1] === 'firstblood' ? 'fb' : key.endsWith('occupy') ? 'occ' : 'chg', al, bi, +P.stronghold_type || 0]);
            } else if (key === 'alliance_battle.pick_rune') ev.push([tt, 'ark1', al, P.player_name || '']);
            else if (key === 'alliance_battle.rune_complete_ok') ev.push([tt, 'ark2', al, P.player_name || '']);
            else if (key === 'asbattleboss.notify') ev.push([tt, 'boss', +P.area_id || 0, +P.wave || 0, r1(+P.pos_x || 0), r1(+P.pos_y || 0)]);
            else if (/battle1_start/.test(key)) ev.push([tt, 'ph', 1]);
            else if (/battle2_start/.test(key)) ev.push([tt, 'ph', 2]);
            else if (/flag_refresh_prepare/.test(key)) ev.push([tt, 'flag0']);
            else if (/flag_refresh\d/.test(key)) ev.push([tt, 'flag1']);
            break;
          }
          case 7022: {   // Map-Skills + Boss besiegt
            const E = pb(raw); if (!E) break;
            const al = one(E, 1), s2 = sub(E, 2), s3 = sub(E, 3);
            if (s2) ev.push([T(ts), 'sk', al, one(s2, 1) || 0, one(s2, 3) || 0, str(one(s2, 5))]);
            if (s3) ev.push([T(ts), 'bossk', al, one(s3, 2) || 0, one(s3, 5) || 0, str(one(s3, 6)), one(s3, 1) || 0]);
            break;
          }
          case 7533: {   // Verborgener Wachposten
            const E = pb(raw); if (!E) break;
            const p = xy(sub(E, 4)); ev.push([T(ts), 'sk', one(E, 8) || 0, one(E, 1) || 0, one(E, 5) || 0, str(one(E, 6)), p ? r1(p[0]) : null, p ? r1(p[1]) : null]);
            break;
          }
          case 3119: {   // Endstand
            const E = pb(raw); if (!E) break;
            fin = { al: [], pl: [] };
            for (const v of all(E, 2)) {
              const q = pb(v); if (!q) continue;
              if (one(q, 3)) fin.mvp = one(q, 3);
              for (const av of [...all(q, 1), ...all(q, 2)]) {
                if (!(av instanceof Uint8Array)) continue;
                const a = pb(av); if (!a) continue;
                fin.al.push({ id: one(a, 1), res: one(a, 2) || 0, tp: one(a, 3) || 0, ark: one(a, 5) || 0, occ: one(a, 6) || 0, prov: one(a, 7) || 0, tot: one(a, 9) || 0, kills: one(a, 11) || 0, sev: one(a, 12) || 0, heal: one(a, 13) || 0 });
                for (const pv of all(a, 8)) { const p = pb(pv); if (!p) continue; fin.pl.push([one(p, 9) || 0, one(a, 1), one(p, 10) || 0, one(p, 11) || 0, one(p, 12) || 0, one(p, 5) || 0, one(p, 13) || 0, one(p, 15) || 0]); }
              }
            }
            break;
          }
          default: break;
        }
      }
    }
    flushFights();
    if (t0 === null) throw new Error(L('Die Dateien enthalten keine Daten.', 'The files contain no data.'));

    function zoneOf(x, y) {
      let best = null, bd = 70;
      for (const b of B.values()) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } }
      return best ? { k: 'b' + best.i, b: best.i } : { k: 'g' + Math.round(x / 60) + '_' + Math.round(y / 60), b: -1 };
    }
    function flushFights() {
      if (!fW) return;
      for (const [k, z] of fW.z) {
        const n0 = z.a[0].size, n1 = z.a[1].size;
        if (n0 + n1 < 8 || !n0 || !n1) continue;
        const t = fW.win * 100, last = lastFight.get(k);
        if (last != null && t - last < 600) continue;
        lastFight.set(k, t); ev.push([t, 'fight', z.b, n0, n1, r1(z.x / z.n), r1(z.y / z.n)]);
      }
      fW = null;
    }

    // Reihenfolge der Allianzen wie im Spiel (3115), Blau = erste
    const al = alOrder.map((id) => AL.get(id)).filter((a) => a.tag).slice(0, 2);
    const ai = (id) => al.findIndex((a) => a.id === id);
    const pl = [...PL.entries()].filter(([, p]) => ai(p.al) >= 0).map(([pid, p]) => [pid, p.name || String(pid), ai(p.al)]);
    const pi = new Map(pl.map((p, i) => [p[0], i]));
    const tEnd = T(tLast);
    const marches = [];
    for (const m of M.values()) {
      if (!pi.has(m.pid)) continue;
      if (!m.o.length && m.smp.length < 3) continue;
      const s = m.s == null ? (m.o.length ? m.o[0][0] : m.smp[0]) : m.s, e = m.e == null ? tEnd : m.e;
      if (m.o.length) m.o[m.o.length - 1][1] = e;
      const row = { p: pi.get(m.pid), a: ai(m.al) >= 0 ? ai(m.al) : pl[pi.get(m.pid)][2], h: [m.h1, m.h2], tt: m.tt, mx: m.mx, s, e, d: m.d, o: m.o, tr: m.tr };
      if (!m.o.length) row.k = m.smp;
      marches.push(row);
    }
    marches.sort((a, b) => a.s - b.s);
    const bl = [...B.values()].sort((a, b) => a.i - b.i).map((b) => [b.cfg, b.x, b.y]);
    const boo = bo.map(([t, i, own]) => [t, i, own ? ai(own) : -1]);
    const ht = [...HT.entries()].map(([k, n]) => { const [tb, gx, gy] = k.split('|').map(Number); return [tb * 20, gx * 8, gy * 8, n]; }).sort((a, b) => a[0] - b[0]);
    const evo = ev.map((e) => { const x = e.slice(); if (x[1] === 'tp' || x[1] === 'sk' && x[4]) { const id = x[1] === 'tp' ? x[2] : x[4]; x[x[1] === 'tp' ? 2 : 4] = pi.has(id) ? pi.get(id) : -1; } if (['fb', 'occ', 'chg', 'ark1', 'ark2', 'sk', 'bossk'].includes(x[1])) x[2] = ai(x[2]); if (x[1] === 'bossk') x[4] = pi.has(x[4]) ? pi.get(x[4]) : -1; return x; }).sort((a, b) => a[0] - b[0]);
    const sco = []; const cur = [0, 0]; for (const [t, id, s] of sc) { const i = ai(id); if (i < 0) continue; cur[i] = s; sco.push([t, cur[0], cur[1]]); }
    const klo = []; const ck = [0, 0]; let lt = -99; for (const [t, id, v] of kl) { const i = ai(id); if (i < 0) continue; ck[i] = v; if (klo.length && t - lt < 10) klo[klo.length - 1] = [lt, ck[0], ck[1]]; else { klo.push([t, ck[0], ck[1]]); lt = t; } }
    const cto = ct.filter((c) => pi.has(c[0])).map((c) => [pi.get(c[0]), c[1], c[2], c[3]]);
    if (fin) { fin.al = fin.al.map((a) => Object.assign(a, { i: ai(a.id) })).filter((a) => a.i >= 0); fin.pl = fin.pl.map((r) => [pi.has(r[0]) ? pi.get(r[0]) : -1, ai(r[1]), ...r.slice(2)]).filter((r) => r[0] >= 0); fin.mvp = pi.has(fin.mvp) ? pi.get(fin.mvp) : -1; }
    say(L(`🎬 Replay fertig: ${marches.length} Märsche, ${evo.length} Ereignisse`, `🎬 Replay ready: ${marches.length} marches, ${evo.length} events`));
    return { v: VERSION, id: matchId, t0, start: mStart || t0, end: mEnd || (t0 + 3600000), dur: tEnd, al, pl, bd: bl, bo: boo, ct: cto, m: marches, sc: sco, kl: klo, ev: evo, ht, fin, n: nMsg };
  }

  // ======================================================================
  //  Speichern / Laden (Supabase: Bucket „aoo-replays“, Tabelle „aoo_replays“)
  // ======================================================================
  const BUCKET = 'aoo-replays', TABLE = 'aoo_replays';
  async function gzip(obj) {
    const s = new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(s).blob();
  }
  async function gunzip(blob) {
    const s = blob.stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(s).text());
  }
  const pathOf = (kd, mid) => `${kd}/${mid}.json.gz`;
  async function importFiles(files, ctx) {
    const sb = ctx.db, kd = +ctx.kd, say = ctx.say || (() => {});
    if (!sb || !kd) throw new Error(L('Nicht angemeldet oder kein Kingdom.', 'Not signed in or no kingdom.'));
    const data = await build(files, say);
    say(L('🎬 Replay wird gespeichert …', '🎬 Saving replay …'));
    const blob = await gzip(data);
    const up = await sb.storage.from(BUCKET).upload(pathOf(kd, data.id), blob, { upsert: true, contentType: 'application/gzip' });
    if (up.error) throw new Error(storeErr(up.error));
    const fa = data.fin && data.fin.al || [];
    const meta = { al: data.al.map((a) => ({ tag: a.tag, name: a.name, kd: a.kd })), score: data.al.map((a, i) => { const f = fa.find((x) => x.i === i); return f ? f.tot : (data.sc.length ? data.sc[data.sc.length - 1][1 + i] : 0); }), dur: data.dur, nm: data.m.length };
    let me = null; try { me = (await sb.auth.getUser()).data.user.id; } catch (e) { /* egal */ }
    const row = { id: kd + '_' + data.id, kingdom: kd, match_id: String(data.id), title: data.al.map((a) => a.tag).join(' vs '), played_at: new Date(data.start).toISOString(), size: blob.size, meta, created_by: me };
    const q = await sb.from(TABLE).upsert(row);
    if (q.error) throw new Error(storeErr(q.error));
    say(L('🎬 Replay gespeichert: ', '🎬 Replay saved: ') + row.title);
    return row;
  }
  function storeErr(e) {
    const m = String((e && e.message) || e);
    if (/aoo_replays|42P01|does not exist|schema cache|Bucket not found|bucket/i.test(m)) return L('Der Replay-Speicher fehlt noch in Supabase – bitte das SQL aus dem Chat ausführen.', 'The replay storage is missing in Supabase – please run the SQL from the chat.');
    if (/row-level security|policy|permission|Unauthorized|403/i.test(m)) return L('Keine Berechtigung (nur Admin / Ark-Leader dieses Kingdoms dürfen hochladen).', 'No permission (only admin / Ark leader of this kingdom may upload).');
    return m;
  }

  // ======================================================================
  //  Hilfen für den Viewer
  // ======================================================================
  const COL = [{ c: '#3b82f6', d: '#1d4ed8', l: '#93c5fd', bg: 'rgba(59,130,246,.16)' }, { c: '#ef4444', d: '#b91c1c', l: '#fca5a5', bg: 'rgba(239,68,68,.16)' }];
  const NEU = { c: '#94a3b8', d: '#475569', l: '#cbd5e1', bg: 'rgba(148,163,184,.10)' };
  const col = (i) => (i === 0 || i === 1 ? COL[i] : NEU);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtN = (n) => (n == null ? '–' : Math.round(n).toLocaleString(EN() ? 'en-US' : 'de-DE'));
  const fmtK = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', EN() ? '.' : ',') + (EN() ? 'M' : ' Mio.') : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n || 0)));
  const mmss = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; };
  function lastIdx(arr, t, key) { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const md = (lo + hi) >> 1; if ((key ? arr[md][key] : arr[md][0]) <= t) { r = md; lo = md + 1; } else hi = md - 1; } return r; }
  function trAt(tr, t) { if (!tr || !tr.length) return 0; let lo = 0, hi = tr.length / 2 - 1, r = 0; while (lo <= hi) { const md = (lo + hi) >> 1; if (tr[md * 2] <= t) { r = md; lo = md + 1; } else hi = md - 1; } return tr[r * 2 + 1]; }
  function oPos(o, t) {
    if (t <= o[0] || o.length < 5) return [o[2], o[3]];
    for (let i = 4; i + 2 < o.length; i += 3) {
      const tp = i === 4 ? o[0] : o[i - 3], xp = o[i - 2], yp = o[i - 1];
      if (t <= o[i]) { const f = o[i] > tp ? (t - tp) / (o[i] - tp) : 1; return [xp + (o[i + 1] - xp) * f, yp + (o[i + 2] - yp) * f]; }
    }
    return [o[o.length - 2], o[o.length - 1]];
  }
  function mPos(m, t) {
    if (m.o && m.o.length) { const i = Math.max(0, lastIdx(m.o, t)); return oPos(m.o[i], t); }
    const k = m.k || []; if (k.length < 3) return null;
    if (t <= k[0]) return [k[1], k[2]];
    for (let i = 3; i + 2 < k.length; i += 3) if (t <= k[i]) { const f = (t - k[i - 3]) / ((k[i] - k[i - 3]) || 1); return [k[i - 2] + (k[i + 1] - k[i - 2]) * f, k[i - 1] + (k[i + 2] - k[i - 1]) * f]; }
    return [k[k.length - 2], k[k.length - 1]];
  }
  function mRoute(m, t) {   // restlicher Weg ab jetzt
    if (!m.o || !m.o.length) return null;
    const o = m.o[Math.max(0, lastIdx(m.o, t))], out = [];
    for (let i = 4; i + 2 < o.length; i += 3) if (o[i] > t) out.push([o[i + 1], o[i + 2]]);
    return out.length ? out : null;
  }
  let cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    const s = document.createElement('style');
    s.textContent = `.aoo-live:fullscreen{width:100vw;height:100vh;overflow:auto;padding:10px;background:#07090f}
      .aoo-live:fullscreen .alv-main{height:calc(100vh - 190px)}
      .aoo-live:fullscreen .alv-mapwrap{height:100%;aspect-ratio:auto!important}
      .aoo-live:fullscreen .alv-side{max-height:100%}
      .alv-chip[aria-pressed="true"]{background:#f5c542;color:#07090f;border-color:#f5c542}
      .alv-tick:hover{background:rgba(245,197,66,.08)}
      .alv-th{cursor:pointer;user-select:none}.alv-th:hover{color:#fde68a}`;
    document.head.appendChild(s);
  }

  // ======================================================================
  //  Viewer
  // ======================================================================
  function viewer(R) {
    injectCss();
    const de = !EN();
    const dur = R.dur, clockEnd = (R.end - R.t0) / 100;   // Replay-Uhr zählt rückwärts bis Match-Ende
    const S = { t: 0, play: false, spd: 4, sel: null, team: -1, pl: -1, lines: true, trail: false, heat: true, names: false, cat: 'all', view: { k: 1, x: 0, y: 0 }, flash: null, sort: [2, -1], lastEvN: -1, lastSel: '', tabStat: 'live' };
    // Vorbereitung
    const bOwn = R.bd.map(() => []); for (const [t, i, a] of R.bo) if (bOwn[i]) bOwn[i].push([t, a]);
    const ownerAt = (i, t) => { const L_ = bOwn[i]; const k = lastIdx(L_, t); return k < 0 ? -1 : L_[k][1]; };
    const plName = (i) => (R.pl[i] ? R.pl[i][1] : '?'), plTeam = (i) => (R.pl[i] ? R.pl[i][2] : -1);
    const nameIdx = new Map(R.pl.map((p, i) => [p[1], i]));
    const ark = []; { const open = new Map(); for (const e of R.ev) { if (e[1] === 'ark1') open.set(e[3], e[0]); if (e[1] === 'ark2' && open.has(e[3])) { ark.push([open.get(e[3]), e[0], nameIdx.has(e[3]) ? nameIdx.get(e[3]) : -1, e[2]]); open.delete(e[3]); } } for (const [n, t] of open) ark.push([t, dur, nameIdx.has(n) ? nameIdx.get(n) : -1, -1]); }
    const defeated = R.m.filter((m) => m.d).sort((a, b) => a.e - b.e);
    const pairs = (() => { const P = new Map(); for (const m of R.m) { if (!m.h[0]) continue; const k = m.a + '|' + m.h[0] + '|' + m.h[1]; const x = P.get(k) || { a: m.a, h: m.h, n: 0, d: 0 }; x.n++; if (m.d) x.d++; P.set(k, x); } return [...P.values()].sort((a, b) => b.n - a.n); })();
    // Kartengrenzen
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const grow = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    R.bd.forEach((b) => grow(b[1], b[2])); R.ct.forEach((c) => grow(c[2], c[3]));
    if (x0 > x1) { x0 = 800; x1 = 1350; y0 = 800; y1 = 1350; }
    x0 -= 30; x1 += 30; y0 -= 30; y1 += 30;
    const W0 = x1 - x0, H0 = y1 - y0;

    const host = document.createElement('div');
    host.className = 'aoo-live rounded-2xl border border-ink-700 bg-ink-950/80 p-2 sm:p-3 space-y-2 outline-none';
    host.tabIndex = 0;
    const tm = (i) => `<div class="flex items-center gap-2 ${i ? 'justify-end text-right' : ''} min-w-0">
        ${i ? '' : `<span class="w-3 h-3 rounded-sm shrink-0" style="background:${COL[0].c}"></span>`}
        <div class="min-w-0"><div class="font-display text-lg sm:text-xl truncate" style="color:${COL[i].l}" translate="no">${esc(R.al[i] ? R.al[i].tag : '?')} <span class="text-slate-500 text-xs font-sans">${R.al[i] && R.al[i].kd ? '#' + (R.al[i].kd + 1000) : ''}</span></div>
        <div class="text-xs text-slate-400"><b data-alv-sc="${i}" class="text-base text-white tabular-nums">0</b> · <span data-alv-rate="${i}" class="tabular-nums">+0/m</span></div></div>
        ${i ? `<span class="w-3 h-3 rounded-sm shrink-0" style="background:${COL[1].c}"></span>` : ''}</div>`;
    host.innerHTML = `
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1">${tm(0)}
        <div class="text-center"><div data-alv-clock class="font-display text-2xl sm:text-3xl text-gold-300 tabular-nums">60:00</div><div data-alv-phase class="text-[11px] text-slate-400">&nbsp;</div></div>${tm(1)}</div>
      <div class="alv-main grid gap-2 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div class="alv-mapwrap relative rounded-xl overflow-hidden border border-ink-700 bg-[#14120c]" style="aspect-ratio:${W0}/${H0};min-height:260px">
          <canvas data-alv-map class="absolute inset-0 w-full h-full cursor-crosshair" role="img" aria-label="${de ? 'Karte des Replays' : 'Replay map'}"></canvas>
          <div class="absolute top-1.5 left-1.5 flex flex-wrap gap-1 text-[11px]">
            <button type="button" data-alv-tg="lines" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950/80">${de ? 'Linien' : 'Lines'}</button>
            <button type="button" data-alv-tg="trail" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950/80">${de ? 'Spur 30 s' : 'Trail 30 s'}</button>
            <button type="button" data-alv-tg="heat" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950/80">${de ? 'Kämpfe' : 'Fights'}</button>
            <button type="button" data-alv-tg="names" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950/80">${de ? 'Namen' : 'Names'}</button>
          </div>
          <div class="absolute bottom-1.5 left-1.5 text-[10px] text-slate-500 pointer-events-none">${de ? 'Mausrad = Zoom · Ziehen = Verschieben · Doppelklick = zurück' : 'Wheel = zoom · drag = pan · double-click = reset'}</div>
        </div>
        <div class="alv-side flex flex-col gap-2 min-h-0 lg:max-h-[42rem]">
          <div class="grid grid-cols-3 gap-1.5" data-alv-cnt></div>
          <div data-alv-sel class="rounded-xl border border-ink-700 bg-ink-900/60 p-2 text-xs text-slate-400">${de ? 'Tipp: Marsch oder Gebäude auf der Karte anklicken.' : 'Tip: click a march or building on the map.'}</div>
          <div class="flex flex-wrap gap-1 text-[11px]" data-alv-cats></div>
          <div class="flex gap-1.5 text-xs">
            <select data-alv-team class="flex-1 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1"><option value="-1">${de ? 'Beide Teams' : 'Both teams'}</option>${R.al.map((a, i) => `<option value="${i}">${esc(a.tag)}</option>`).join('')}</select>
            <select data-alv-pl class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1"><option value="-1">${de ? 'Alle Spieler' : 'All players'}</option>${R.al.map((a, ti) => `<optgroup label="${esc(a.tag)}">${R.pl.map((p, i) => [p, i]).filter(([p]) => p[2] === ti).sort((a_, b_) => a_[0][1].localeCompare(b_[0][1])).map(([p, i]) => `<option value="${i}">${esc(p[1])}</option>`).join('')}</optgroup>`).join('')}</select>
          </div>
          <div data-alv-tick class="flex-1 min-h-[8rem] max-h-[22rem] lg:max-h-none overflow-y-auto rounded-xl border border-ink-700 bg-ink-900/40 text-xs divide-y divide-ink-800" aria-label="Live-Ticker"></div>
        </div>
      </div>
      <canvas data-alv-spark class="w-full h-14 rounded-lg border border-ink-700 bg-ink-900/40 cursor-pointer" role="img" aria-label="${de ? 'Punkteverlauf – klicken zum Springen' : 'Score history – click to jump'}"></canvas>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-alv-play class="px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm min-w-[5.5rem]">▶ Play</button>
        ${[1, 2, 4, 8, 16].map((v) => `<button type="button" data-alv-spd="${v}" class="alv-chip px-2 py-1 rounded-md border border-ink-600 text-xs">${v}×</button>`).join('')}
        <input type="range" data-alv-rng min="0" max="${dur}" step="1" value="0" class="flex-1 min-w-[8rem] accent-amber-400" aria-label="${de ? 'Zeitleiste' : 'Timeline'}">
        <span data-alv-rt class="text-xs text-slate-400 tabular-nums w-24 text-right"></span>
        <button type="button" data-alv-fs class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">⛶ ${de ? 'Vollbild' : 'Fullscreen'}</button>
      </div>
      <div class="text-[10px] text-slate-500">${de ? 'Tasten: Leertaste = Play/Pause · ←/→ = 10 s · Shift+←/→ = 1 Min · +/− = Tempo · F = Vollbild' : 'Keys: space = play/pause · ←/→ = 10 s · shift+←/→ = 1 min · +/− = speed · F = fullscreen'}</div>
      <div data-alv-stats></div>`;
    const $ = (s) => host.querySelector(s);
    const cv = $('[data-alv-map]'), ctx = cv.getContext('2d'), sp = $('[data-alv-spark]'), sctx = sp.getContext('2d');
    const CATS = [['all', de ? 'Alle' : 'All', null], ['tp', 'Teleports', ['tp']], ['bld', de ? 'Gebäude' : 'Buildings', ['fb', 'occ', 'chg']], ['ark', de ? 'Arche' : 'Ark', ['ark1', 'ark2']], ['fight', de ? 'Kämpfe' : 'Fights', ['fight']], ['sk', de ? 'Skills & Bosse' : 'Skills & bosses', ['sk', 'boss', 'bossk']]];
    $('[data-alv-cats]').innerHTML = CATS.map(([k, l]) => `<button type="button" data-alv-cat="${k}" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600">${l}</button>`).join('');

    // ---------- Zeichnen ----------
    let cw = 0, chh = 0, scl = 1, ox = 0, oy = 0, dpr = 1;
    function fit() {
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = Math.max(50, r.width); chh = Math.max(50, r.height);
      cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr);
      const s0 = Math.min(cw / W0, chh / H0); scl = s0 * S.view.k;
      ox = (cw - W0 * s0) / 2 + S.view.x; oy = (chh - H0 * s0) / 2 + S.view.y;
      const sr = sp.getBoundingClientRect(); sp.width = Math.round(sr.width * dpr); sp.height = Math.round(sr.height * dpr);
    }
    const X = (x) => ox + (x - x0) * scl, Y = (y) => oy + (y1 - y) * scl;
    const WX_ = (px) => (px - ox) / scl + x0, WY_ = (py) => y1 - (py - oy) / scl;
    function sym(kind, x, y, r, fill, stroke) {
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.beginPath();
      if (kind === 'obe') { ctx.moveTo(x, y - r * 1.5); ctx.lineTo(x + r * 0.6, y + r); ctx.lineTo(x - r * 0.6, y + r); ctx.closePath(); }
      else if (kind === 'out') { ctx.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); }
      else if (kind === 'des' || kind === 'sky') { ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r * 1.1, y); ctx.lineTo(x, y + r * 1.1); ctx.lineTo(x - r * 1.1, y); ctx.closePath(); }
      else if (kind === 'ark') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r * 1.2; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
      else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(7,9,15,.85)'; ctx.lineWidth = Math.max(1.2, r * 0.22); ctx.beginPath();
      if (kind === 'war') { ctx.moveTo(x - r * 0.5, y - r * 0.5); ctx.lineTo(x + r * 0.5, y + r * 0.5); ctx.moveTo(x + r * 0.5, y - r * 0.5); ctx.lineTo(x - r * 0.5, y + r * 0.5); ctx.stroke(); }
      else if (kind === 'life') { ctx.moveTo(x, y - r * 0.55); ctx.lineTo(x, y + r * 0.55); ctx.moveTo(x - r * 0.55, y); ctx.lineTo(x + r * 0.55, y); ctx.stroke(); }
      else if (kind === 'sky') { ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(7,9,15,.85)'; ctx.fill(); }
    }
    function draw() {
      if (!host.isConnected) return;
      const t = S.t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, chh);
      // Boden
      ctx.fillStyle = '#17140d'; ctx.fillRect(0, 0, cw, chh);
      ctx.strokeStyle = 'rgba(245,197,66,.05)'; ctx.lineWidth = 1;
      for (let gx = Math.ceil(x0 / 50) * 50; gx < x1; gx += 50) { ctx.beginPath(); ctx.moveTo(X(gx), Y(y0)); ctx.lineTo(X(gx), Y(y1)); ctx.stroke(); }
      for (let gy = Math.ceil(y0 / 50) * 50; gy < y1; gy += 50) { ctx.beginPath(); ctx.moveTo(X(x0), Y(gy)); ctx.lineTo(X(x1), Y(gy)); ctx.stroke(); }
      const fade = (ai, pi) => (S.pl >= 0 ? pi === S.pl : S.team < 0 || ai === S.team);
      // Gebäude-Zonen
      R.bd.forEach((b, i) => { const o = ownerAt(i, t), k = BLD[b[0]] ? BLD[b[0]][3] : ''; const rad = (k === 'anu' ? 34 : k === 'ark' ? 18 : 24) * scl; ctx.fillStyle = col(o).bg; ctx.beginPath(); ctx.arc(X(b[1]), Y(b[2]), rad, 0, Math.PI * 2); ctx.fill(); if (k === 'anu') { ctx.strokeStyle = 'rgba(203,213,225,.25)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]); } });
      // Kampf-Hitze (letzte 3 s)
      if (S.heat) { const a0 = Math.max(0, lastIdx(R.ht, t - 30)); for (let i = a0; i < R.ht.length && R.ht[i][0] <= t; i++) { const h = R.ht[i]; if (h[0] < t - 30) continue; const age = (t - h[0]) / 30, rr = Math.min(18, 4 + Math.sqrt(h[3]) * 1.6) * Math.max(0.6, scl); ctx.fillStyle = `rgba(251,146,60,${(0.55 * (1 - age)).toFixed(3)})`; ctx.beginPath(); ctx.arc(X(h[1]), Y(h[2]), rr, 0, Math.PI * 2); ctx.fill(); } }
      // Städte
      for (let pi = 0; pi < R.pl.length; pi++) { const c = cityAt(pi, t); if (!c) continue; const a = plTeam(pi), on = fade(a, pi); ctx.globalAlpha = on ? 0.9 : 0.25; ctx.fillStyle = col(a).d; ctx.strokeStyle = col(a).l; ctx.lineWidth = 1; const s = Math.max(3, 4 * Math.min(1.6, scl)); ctx.fillRect(X(c[0]) - s, Y(c[1]) - s, s * 2, s * 2); ctx.strokeRect(X(c[0]) - s, Y(c[1]) - s, s * 2, s * 2); }
      ctx.globalAlpha = 1;
      // Teleports (5 s sichtbar)
      for (const e of R.ev) { if (e[1] !== 'tp' || e[0] > t || e[0] < t - 50) continue; const a = plTeam(e[2]); ctx.strokeStyle = col(a).l; ctx.globalAlpha = 1 - (t - e[0]) / 50; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(e[3]), Y(e[4])); ctx.lineTo(X(e[5]), Y(e[6])); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(X(e[5]), Y(e[6]), 8 + 10 * (t - e[0]) / 50, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // Gebäude
      ctx.textAlign = 'center'; ctx.font = `${Math.max(9, Math.min(12, 10 * scl))}px system-ui, sans-serif`;
      R.bd.forEach((b, i) => {
        const o = ownerAt(i, t), info = BLD[b[0]] || ['?', '?', 0, 'x'], k = info[3], px = X(b[1]), py = Y(b[2]), r = Math.max(5, 7 * Math.min(1.8, scl));
        if (k === 'anu') { ctx.strokeStyle = 'rgba(203,213,225,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, r * 1.4, 0, Math.PI * 2); ctx.stroke(); }
        else sym(k, px, py, r, k === 'ark' ? '#f5c542' : col(o).c, k === 'ark' ? '#fde68a' : col(o).l);
        if (S.sel && S.sel.b === i) { ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, r * 2, 0, Math.PI * 2); ctx.stroke(); }
        if (scl > 0.55) { ctx.fillStyle = 'rgba(226,232,240,.85)'; ctx.fillText(bldName(b[0]), px, py + r + 12); if (info[2]) { ctx.fillStyle = col(o).l; ctx.fillText('+' + info[2] + '/m', px, py + r + 24); } }
      });
      // Märsche
      const alive = []; for (const m of R.m) { if (m.s > t) break; if (m.e < t) continue; alive.push(m); }
      const carrier = ark.filter((a) => a[0] <= t && t <= a[1]).map((a) => a[2]);
      for (const m of alive) {
        const on = fade(m.a, m.p); const p = mPos(m, t); if (!p) continue; m._p = p;
        const c = col(m.a);
        if (S.trail && on) { ctx.strokeStyle = c.l; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 30; k >= 0; k -= 3) { const tt = Math.max(m.s, t - k * 10); const q = mPos(m, tt); if (q) (k === 30 ? ctx.moveTo(X(q[0]), Y(q[1])) : ctx.lineTo(X(q[0]), Y(q[1]))); } ctx.stroke(); ctx.globalAlpha = 1; }
        if (S.lines && on) { const rt = mRoute(m, t); if (rt) { ctx.strokeStyle = c.c; ctx.globalAlpha = 0.45; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); for (const q of rt) ctx.lineTo(X(q[0]), Y(q[1])); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } }
      }
      for (const m of alive) {
        const p = m._p; if (!p) continue; const on = fade(m.a, m.p), c = col(m.a);
        const tr = trAt(m.tr, t), rr = (2.4 + 3.2 * Math.sqrt(Math.min(1, (tr || 0) / 400000))) * Math.max(0.85, Math.min(1.8, scl));
        ctx.globalAlpha = on ? 1 : 0.18; ctx.fillStyle = c.c; ctx.strokeStyle = c.d; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (carrier.includes(m.p)) { ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 4, 0, Math.PI * 2); ctx.stroke(); }
        if (S.sel && S.sel.m === m) { ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 6, 0, Math.PI * 2); ctx.stroke(); }
        if (S.names && on && scl > 0.8) { ctx.fillStyle = 'rgba(226,232,240,.8)'; ctx.font = '10px system-ui, sans-serif'; ctx.fillText(plName(m.p), X(p[0]), Y(p[1]) - rr - 3); }
      }
      ctx.globalAlpha = 1;
      // besiegte Märsche (2 s)
      { const a0 = Math.max(0, lastIdx(defeated, t - 20, 'e')); for (let i = a0; i < defeated.length && defeated[i].e <= t; i++) { const m = defeated[i]; if (m.e < t - 20 || !m.o || !m.o.length) continue; const p = mPos(m, m.e); if (!p) continue; ctx.strokeStyle = col(m.a).l; ctx.globalAlpha = 1 - (t - m.e) / 20; ctx.lineWidth = 2; const s = 5; ctx.beginPath(); ctx.moveTo(X(p[0]) - s, Y(p[1]) - s); ctx.lineTo(X(p[0]) + s, Y(p[1]) + s); ctx.moveTo(X(p[0]) + s, Y(p[1]) - s); ctx.lineTo(X(p[0]) - s, Y(p[1]) + s); ctx.stroke(); } ctx.globalAlpha = 1; }
      // Ereignis-Markierung
      if (S.flash && Math.abs(t - S.flash[2]) < 60) { ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2.5; const pr = 14 + 6 * Math.sin(performance.now() / 150); ctx.beginPath(); ctx.arc(X(S.flash[0]), Y(S.flash[1]), pr, 0, Math.PI * 2); ctx.stroke(); }
      S._alive = alive;
      drawSpark(); hud(alive);
    }
    const cityIdx = R.pl.map(() => []); for (const c of R.ct) if (cityIdx[c[0]]) cityIdx[c[0]].push([c[1], c[2], c[3]]);
    function cityAt(pi, t) { const L_ = cityIdx[pi]; if (!L_ || !L_.length) return null; const k = lastIdx(L_, t); return k < 0 ? null : [L_[k][1], L_[k][2]]; }
    function drawSpark() {
      const w = sp.width / dpr, h = sp.height / dpr; sctx.setTransform(dpr, 0, 0, dpr, 0, 0); sctx.clearRect(0, 0, w, h);
      if (!R.sc.length) return;
      const mx = Math.max(1, ...R.sc[R.sc.length - 1].slice(1)), X2 = (tt) => (tt / dur) * w, Y2 = (v) => h - 4 - (v / mx) * (h - 10);
      // Phasen / Arche
      for (const e of R.ev) { if (e[1] === 'ark1' || e[1] === 'ark2' || e[1] === 'ph') { sctx.fillStyle = e[1] === 'ph' ? 'rgba(148,163,184,.35)' : 'rgba(245,197,66,.55)'; sctx.fillRect(X2(e[0]), 0, 1.5, h); } }
      [0, 1].forEach((i) => { sctx.strokeStyle = COL[i].c; sctx.lineWidth = 1.6; sctx.beginPath(); R.sc.forEach((s, k) => (k ? sctx.lineTo(X2(s[0]), Y2(s[1 + i])) : sctx.moveTo(X2(s[0]), Y2(s[1 + i])))); sctx.stroke(); });
      sctx.fillStyle = '#fde68a'; sctx.fillRect(X2(S.t) - 1, 0, 2, h);
    }
    // ---------- Zähler, Uhr, Ticker ----------
    const scoreAt = (t) => { const k = lastIdx(R.sc, t); return k < 0 ? [0, 0] : [R.sc[k][1], R.sc[k][2]]; };
    const killsAt = (t) => { const k = lastIdx(R.kl || [], t); return k < 0 ? [0, 0] : [R.kl[k][1], R.kl[k][2]]; };
    function hud(alive) {
      const t = S.t, sc = scoreAt(t), rate = [0, 0], nb = [0, 0];
      R.bd.forEach((b, i) => { const o = ownerAt(i, t); if (o === 0 || o === 1) { nb[o]++; rate[o] += BLD[b[0]] ? BLD[b[0]][2] : 0; } });
      [0, 1].forEach((i) => { const a = host.querySelector(`[data-alv-sc="${i}"]`); if (a) a.textContent = fmtN(sc[i]); const r = host.querySelector(`[data-alv-rate="${i}"]`); if (r) r.textContent = '+' + rate[i] + '/m'; });
      $('[data-alv-clock]').textContent = mmss((clockEnd - t) / 10);
      $('[data-alv-rt]').textContent = (de ? 'Spielzeit ' : 'Time ') + mmss(t / 10);
      const ph = [...R.ev].reverse().find((e) => e[1] === 'ph' && e[0] <= t);
      $('[data-alv-phase]').textContent = ph ? (de ? 'Phase ' : 'Phase ') + ph[2] : (t < 1800 ? (de ? 'Vorbereitung' : 'Preparation') : '');
      const rg = $('[data-alv-rng]'); if (document.activeElement !== rg) rg.value = Math.round(t);
      const nm = [0, 0], tr = [0, 0]; for (const m of alive) { if (m.a !== 0 && m.a !== 1) continue; nm[m.a]++; tr[m.a] += trAt(m.tr, t) || 0; }
      const nd = [0, 0]; for (const m of defeated) { if (m.e > t) break; if (m.a === 0 || m.a === 1) nd[m.a]++; }
      const kl = killsAt(t); let fights = 0; { const a0 = Math.max(0, lastIdx(R.ht, t - 30)); for (let i = a0; i < R.ht.length && R.ht[i][0] <= t; i++) if (R.ht[i][0] > t - 30) fights++; }
      const box = (l, a, b, f) => `<div class="rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1"><div class="text-[10px] text-slate-500 truncate">${l}</div><div class="text-sm font-semibold tabular-nums whitespace-nowrap"><span style="color:${COL[0].l}">${f ? f(a) : a}</span> <span class="text-slate-600">·</span> <span style="color:${COL[1].l}">${f ? f(b) : b}</span></div></div>`;
      const one_ = (l, v) => `<div class="rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1"><div class="text-[10px] text-slate-500 truncate">${l}</div><div class="text-sm font-semibold tabular-nums text-orange-300">${v}</div></div>`;
      $('[data-alv-cnt]').innerHTML = box(de ? 'Märsche Feld' : 'Marches', nm[0], nm[1]) + box(de ? 'Truppen Feld' : 'Troops', tr[0], tr[1], fmtK) + box(de ? 'Gebäude' : 'Buildings', nb[0], nb[1])
        + box('Kills', kl[0], kl[1], fmtK) + box(de ? 'Besiegt (verloren)' : 'Defeated (lost)', nd[0], nd[1]) + one_(de ? 'Kampf-Orte jetzt' : 'Fight spots now', fights);
      ticker(); selInfo();
    }
    function evText(e) {
      const tg = (a) => (R.al[a] ? `<b style="color:${col(a).l}">${esc(R.al[a].tag)}</b>` : '?');
      const pn = (i) => (i >= 0 ? `<b style="color:${col(plTeam(i)).l}">${esc(plName(i))}</b>` : '?');
      const bn = (i) => (R.bd[i] ? esc(bldName(R.bd[i][0])) : (de ? 'Gebäude' : 'building'));
      switch (e[1]) {
        case 'tp': return ['🌀', `${pn(e[2])} ${de ? 'teleportiert' : 'teleports'}`];
        case 'fb': return ['🩸', `${tg(e[2])} ${de ? 'greift zuerst an:' : 'first attack on'} ${bn(e[3])}`];
        case 'occ': return ['🏳️', `${tg(e[2])} ${de ? 'hat besetzt:' : 'has occupied'} ${bn(e[3])}`];
        case 'chg': return ['⚔️', `${tg(e[2])} ${de ? 'nimmt ein:' : 'takes'} ${bn(e[3])} <span class="text-slate-500">(${de ? 'Besetzung läuft' : 'occupying'})</span>`];
        case 'ark1': return ['🏺', `${esc(e[3])} (${tg(e[2])}) ${de ? 'nimmt die Arche' : 'picks up the Ark'}`];
        case 'ark2': return ['🏺', `${esc(e[3])} (${tg(e[2])}) ${de ? 'liefert die Arche ab ✅' : 'delivers the Ark ✅'}`];
        case 'boss': return ['👹', `${de ? 'Boss Welle' : 'Boss wave'} ${e[3]} ${de ? 'erscheint am' : 'appears at'} Altar of Anubis`];
        case 'bossk': return ['👹', `${pn(e[4])} (${tg(e[2])}) ${de ? 'besiegt Boss Welle' : 'defeats boss wave'} ${e[3]}`];
        case 'sk': return ['✨', `${e[4] >= 0 ? pn(e[4]) : tg(e[2])}: ${esc(skillName(e[3]))}`];
        case 'ph': return ['📯', `${de ? 'Phase' : 'Phase'} ${e[2]} ${de ? 'beginnt' : 'starts'}`];
        case 'flag0': return ['🚩', de ? 'Flaggen erscheinen gleich' : 'Flags appear soon'];
        case 'flag1': return ['🚩', de ? 'Flaggen sind da' : 'Flags have appeared'];
        case 'fight': return ['💥', `${de ? 'Großer Kampf' : 'Big fight'} ${e[2] >= 0 ? (de ? 'bei ' : 'at ') + bn(e[2]) : (de ? 'im Feld' : 'in the field')}: <span style="color:${COL[0].l}">${e[3]}</span> ${de ? 'gegen' : 'vs'} <span style="color:${COL[1].l}">${e[4]}</span> ${de ? 'Märsche' : 'marches'}`];
        default: return ['•', esc(e[1])];
      }
    }
    const evTeam = (e) => (['fb', 'occ', 'chg', 'ark1', 'ark2', 'bossk', 'sk'].includes(e[1]) ? e[2] : e[1] === 'tp' ? plTeam(e[2]) : -1);
    const evPl = (e) => (e[1] === 'tp' ? e[2] : e[1] === 'sk' || e[1] === 'bossk' ? e[4] : e[1] === 'ark1' || e[1] === 'ark2' ? (nameIdx.has(e[3]) ? nameIdx.get(e[3]) : -1) : -2);
    const evPos = (e) => { switch (e[1]) { case 'tp': return [e[5], e[6]]; case 'fb': case 'occ': case 'chg': return R.bd[e[3]] ? [R.bd[e[3]][1], R.bd[e[3]][2]] : null; case 'boss': return [e[4], e[5]]; case 'sk': return e[6] != null ? [e[6], e[7]] : null; case 'fight': return [e[5], e[6]]; default: return null; } };
    function evList() {
      const cat = CATS.find((c) => c[0] === S.cat), types = cat && cat[2];
      return R.ev.filter((e) => (!types || types.includes(e[1])) && (S.team < 0 || evTeam(e) < 0 || evTeam(e) === S.team) && (S.pl < 0 || evPl(e) === S.pl || (evPl(e) === -2 && S.cat !== 'all')));
    }
    let evCache = null, evKey = '';
    function ticker() {
      const key = S.cat + '|' + S.team + '|' + S.pl;
      if (key !== evKey) { evCache = evList(); evKey = key; S.lastEvN = -1; }
      const n = lastIdx(evCache, S.t) + 1; if (n === S.lastEvN) return; S.lastEvN = n;
      const L_ = evCache.slice(Math.max(0, n - 120), n).reverse();
      $('[data-alv-tick]').innerHTML = L_.length ? L_.map((e) => { const [ic, tx] = evText(e); return `<button type="button" data-alv-ev="${e[0]}" ${evPos(e) ? `data-alv-ex="${evPos(e)[0]}" data-alv-ey="${evPos(e)[1]}"` : ''} class="alv-tick w-full text-left flex gap-2 px-2 py-1.5"><span class="tabular-nums text-slate-500 shrink-0 w-10">${mmss((clockEnd - e[0]) / 10)}</span><span class="shrink-0">${ic}</span><span class="text-slate-200 min-w-0">${tx}</span></button>`; }).join('')
        : `<div class="px-2 py-3 text-slate-500">${de ? 'Noch keine Ereignisse.' : 'No events yet.'}</div>`;
    }
    function selInfo() {
      const el = $('[data-alv-sel]'), s = S.sel; if (!s) { if (S.lastSel !== '') { el.innerHTML = `<span class="text-slate-400">${de ? 'Tipp: Marsch oder Gebäude auf der Karte anklicken.' : 'Tip: click a march or building on the map.'}</span>`; S.lastSel = ''; } return; }
      const t = S.t; let html = '';
      if (s.m) {
        const m = s.m, tr = trAt(m.tr, t), st = t < m.s ? (de ? 'noch nicht da' : 'not yet') : t > m.e ? (m.d ? (de ? '❌ besiegt' : '❌ defeated') : (de ? 'zurück / aufgelöst' : 'returned')) : mRoute(m, t) ? (de ? '🚶 marschiert' : '🚶 marching') : (de ? '⏸ steht' : '⏸ standing');
        const loss = m.mx ? Math.max(0, 1 - (tr || 0) / m.mx) : 0;
        html = `<div class="flex items-center justify-between gap-2"><b style="color:${col(m.a).l}">${esc(plName(m.p))}</b><button type="button" data-alv-only="${m.p}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${de ? 'nur diesen Spieler' : 'only this player'}</button></div>
          <div class="text-slate-300 mt-0.5">${esc(heroName(m.h[0]))}${m.h[1] ? ' + ' + esc(heroName(m.h[1])) : ''}</div>
          <div class="text-slate-400">${esc(troopName(m.tt))} · ${st}</div>
          <div class="mt-1 tabular-nums">${de ? 'Truppen' : 'Troops'} <b class="text-white">${fmtN(tr)}</b> / ${fmtN(m.mx)} ${loss > 0.005 ? `<span class="text-red-300">(−${Math.round(loss * 100)} %)</span>` : ''}</div>
          <div class="h-1.5 rounded bg-ink-800 mt-1 overflow-hidden"><div class="h-full" style="width:${Math.round((1 - loss) * 100)}%;background:${col(m.a).c}"></div></div>`;
      } else if (s.b != null) {
        const b = R.bd[s.b], o = ownerAt(s.b, t), L_ = bOwn[s.b] || [], held = [0, 0];
        for (let i = 0; i < L_.length; i++) { const a = L_[i][1], ts = L_[i][0], te = i + 1 < L_.length ? L_[i + 1][0] : dur; if ((a === 0 || a === 1) && ts < t) held[a] += Math.min(te, t) - ts; }
        const ch = L_.filter((x) => x[0] <= t && x[1] >= 0).length;
        html = `<div class="flex items-center justify-between"><b class="text-gold-200">${esc(bldName(b[0]))}</b><span class="text-slate-400">${BLD[b[0]] && BLD[b[0]][2] ? '+' + BLD[b[0]][2] + '/m' : ''}</span></div>
          <div class="mt-0.5">${de ? 'Besitzer' : 'Owner'}: ${o >= 0 ? `<b style="color:${col(o).l}">${esc(R.al[o].tag)}</b>` : (de ? 'niemand' : 'nobody')} · ${de ? 'Wechsel' : 'changes'} ${ch}</div>
          <div class="tabular-nums text-slate-400">${de ? 'Gehalten' : 'Held'}: <span style="color:${COL[0].l}">${mmss(held[0] / 10)}</span> · <span style="color:${COL[1].l}">${mmss(held[1] / 10)}</span></div>`;
      }
      const k = html; if (k !== S.lastSel) { el.innerHTML = k; S.lastSel = k; }
    }
    // ---------- Statistik ----------
    function stats() {
      const F = R.fin, el = $('[data-alv-stats]');
      const tabs = [['live', de ? '📊 Statistik' : '📊 Stats'], ['pl', de ? '👥 Spieler' : '👥 Players'], ['cmd', de ? '⚔️ Kommandanten-Paare' : '⚔️ Commander pairs']];
      let body = '';
      if (S.tabStat === 'live') {
        if (F && F.al.length === 2) {
          const A = [0, 1].map((i) => F.al.find((a) => a.i === i) || {}), win = A[0].tot === A[1].tot ? -1 : A[0].tot > A[1].tot ? 0 : 1;
          const row = (l, k) => `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums" style="color:${COL[0].l}">${fmtN(A[0][k])}</td><td class="py-1 text-center text-slate-400">${l}</td><td class="py-1 pl-2 tabular-nums" style="color:${COL[1].l}">${fmtN(A[1][k])}</td></tr>`;
          body = `<div class="text-center text-sm mb-1">${win >= 0 ? `🏆 <b style="color:${COL[win].l}">${esc(R.al[win].tag)}</b> ${de ? 'gewinnt' : 'wins'}` : ''}${F.mvp >= 0 ? ` · ⭐ MVP <b style="color:${col(plTeam(F.mvp)).l}">${esc(plName(F.mvp))}</b>` : ''}</div>
            <table class="w-full max-w-xl mx-auto text-sm"><tbody>${row(de ? 'Gesamtpunkte' : 'Total score', 'tot')}${row('Ark of Osiris', 'ark')}${row(de ? 'Besetzung' : 'Occupation', 'occ')}${row(de ? 'Proviant' : 'Provisions', 'prov')}${row('Kills', 'kills')}${row(de ? 'Schwer verwundet' : 'Severely wounded', 'sev')}${row(de ? 'Geheilt' : 'Healed', 'heal')}${row('Teleports', 'tp')}</tbody></table>`;
        } else body = `<div class="text-xs text-slate-400">${de ? 'Kein Endstand im Replay (Match nicht bis zum Ende geladen).' : 'No final result in the replay (match not loaded to the end).'}</div>`;
      } else if (S.tabStat === 'pl') {
        const cols = [[de ? 'Spieler' : 'Player', 0], [de ? 'Punkte' : 'Points', 2], ['Kills', 3], [de ? 'Schwer verw.' : 'Sev. wounded', 4], [de ? 'Geheilt' : 'Healed', 5], [de ? 'Arche' : 'Ark', 6], [de ? 'Besiegt' : 'Defeated', 8]];
        const dCnt = R.pl.map(() => 0); for (const m of defeated) dCnt[m.p]++;
        const rows = (F ? F.pl : R.pl.map((p, i) => [i, p[2], 0, 0, 0, 0, 0, 0])).map((r) => r.slice(0, 8).concat([dCnt[r[0]] || 0]));
        const [sc_, dir] = S.sort; rows.sort((a, b) => (sc_ === 0 ? plName(a[0]).localeCompare(plName(b[0])) * (dir < 0 ? 1 : -1) : (a[sc_] - b[sc_]) * dir));
        body = `<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400">${cols.map(([l, k]) => `<th class="alv-th text-left py-1 px-1.5 whitespace-nowrap" data-alv-sort="${k}">${l}${S.sort[0] === k ? (S.sort[1] < 0 ? ' ▼' : ' ▲') : ''}</th>`).join('')}</tr></thead><tbody>
          ${rows.map((r) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-only="${r[0]}"><td class="py-1 px-1.5 whitespace-nowrap"><span style="color:${col(r[1]).l}">${esc(plName(r[0]))}</span>${F && F.mvp === r[0] ? ' ⭐' : ''}</td>${[2, 3, 4, 5, 6, 8].map((k) => `<td class="py-1 px-1.5 tabular-nums">${k === 3 || k === 4 || k === 5 ? fmtK(r[k]) : fmtN(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <div class="text-[10px] text-slate-500 mt-1">${de ? '„Besiegt“ = eigene Märsche, die besiegt wurden. Klick auf einen Spieler = nur ihn zeigen.' : '“Defeated” = own marches that were defeated. Click a player = show only them.'}</div>`;
      } else {
        const top = (a) => pairs.filter((p) => p.a === a).slice(0, 10);
        body = `<div class="grid md:grid-cols-2 gap-3">${[0, 1].map((a) => `<div><div class="font-semibold mb-1" style="color:${COL[a].l}">${esc(R.al[a] ? R.al[a].tag : '')}</div><table class="w-full text-xs"><tbody>${top(a).map((p) => `<tr class="border-t border-ink-800"><td class="py-1 pr-2">${esc(heroName(p.h[0]))}${p.h[1] ? ' + ' + esc(heroName(p.h[1])) : ''}</td><td class="py-1 tabular-nums text-right whitespace-nowrap">${p.n}× <span class="text-slate-500">· ${de ? 'besiegt' : 'defeated'} ${p.d}</span></td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`;
      }
      el.innerHTML = `<div class="rounded-xl border border-ink-700 bg-ink-900/40 p-2 sm:p-3"><div class="flex flex-wrap gap-1 mb-2">${tabs.map(([k, l]) => `<button type="button" data-alv-st="${k}" aria-pressed="${S.tabStat === k}" class="alv-chip px-2.5 py-1 rounded-md border border-ink-600 text-xs">${l}</button>`).join('')}</div>${body}</div>`;
    }
    // ---------- Bedienung ----------
    const press = () => {
      host.querySelectorAll('[data-alv-tg]').forEach((b) => b.setAttribute('aria-pressed', String(!!S[b.dataset.alvTg])));
      host.querySelectorAll('[data-alv-spd]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.alvSpd === S.spd)));
      host.querySelectorAll('[data-alv-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alvCat === S.cat)));
      $('[data-alv-play]').textContent = S.play ? '⏸ Pause' : '▶ Play';
      $('[data-alv-team]').value = String(S.team); $('[data-alv-pl]').value = String(S.pl);
    };
    const seek = (t) => { S.t = Math.max(0, Math.min(dur, t)); draw(); };
    let lastNow = 0, raf = 0;
    function loop(now) {
      raf = 0; if (!host.isConnected) { S.play = false; press(); return; }
      if (S.play) { const dt = lastNow ? Math.min(0.25, (now - lastNow) / 1000) : 0; S.t += dt * 10 * S.spd; if (S.t >= dur) { S.t = dur; S.play = false; press(); } }
      lastNow = now; draw();
      if (S.play || (S.flash && Math.abs(S.t - S.flash[2]) < 60)) raf = requestAnimationFrame(loop); else lastNow = 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    host.addEventListener('click', (e) => {
      const g = (s) => e.target.closest(s);
      let b;
      if ((b = g('[data-alv-play]'))) { if (S.t >= dur) S.t = 0; S.play = !S.play; press(); kick(); return; }
      if ((b = g('[data-alv-spd]'))) { S.spd = +b.dataset.alvSpd; press(); return; }
      if ((b = g('[data-alv-tg]'))) { const k = b.dataset.alvTg; S[k] = !S[k]; press(); draw(); return; }
      if ((b = g('[data-alv-cat]'))) { S.cat = b.dataset.alvCat; press(); draw(); return; }
      if ((b = g('[data-alv-st]'))) { S.tabStat = b.dataset.alvSt; stats(); return; }
      if ((b = g('[data-alv-sort]'))) { const k = +b.dataset.alvSort; S.sort = S.sort[0] === k ? [k, -S.sort[1]] : [k, -1]; stats(); return; }
      if ((b = g('[data-alv-only]'))) { const p = +b.dataset.alvOnly; S.pl = S.pl === p ? -1 : p; press(); draw(); return; }
      if ((b = g('[data-alv-ev]'))) { const t = +b.dataset.alvEv; S.flash = b.dataset.alvEx != null ? [+b.dataset.alvEx, +b.dataset.alvEy, t] : null; seek(Math.max(0, t - 30)); kick(); return; }
      if ((b = g('[data-alv-fs]'))) { if (document.fullscreenElement) document.exitFullscreen(); else if (host.requestFullscreen) host.requestFullscreen().catch(() => {}); return; }
    });
    host.addEventListener('change', (e) => {
      if (e.target.matches('[data-alv-team]')) { S.team = +e.target.value; S.pl = -1; press(); draw(); }
      if (e.target.matches('[data-alv-pl]')) { S.pl = +e.target.value; press(); draw(); }
    });
    host.addEventListener('input', (e) => { if (e.target.matches('[data-alv-rng]')) seek(+e.target.value); });
    host.addEventListener('keydown', (e) => {
      if (e.target.matches('input,select,textarea') && e.key !== ' ') return;
      if (e.key === ' ') { e.preventDefault(); if (S.t >= dur) S.t = 0; S.play = !S.play; press(); kick(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(S.t + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 600 : 100)); }
      else if (e.key === '+' || e.key === '=') { const L_ = [1, 2, 4, 8, 16]; S.spd = L_[Math.min(4, L_.indexOf(S.spd) + 1)]; press(); }
      else if (e.key === '-') { const L_ = [1, 2, 4, 8, 16]; S.spd = L_[Math.max(0, L_.indexOf(S.spd) - 1)]; press(); }
      else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else host.requestFullscreen && host.requestFullscreen().catch(() => {}); }
    });
    // Karte: Klick wählt, Ziehen verschiebt, Rad zoomt
    let drag = null;
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vx: S.view.x, vy: S.view.y, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; if (drag.moved) { S.view.x = drag.vx + dx; S.view.y = drag.vy + dy; fit(); draw(); } });
    cv.addEventListener('pointerup', (e) => {
      const d = drag; drag = null; if (!d || d.moved) return;
      const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      let best = null, bd = 14;
      for (const m of S._alive || []) { if (!m._p) continue; const dd = Math.hypot(X(m._p[0]) - px, Y(m._p[1]) - py); if (dd < bd) { bd = dd; best = { m }; } }
      if (!best) R.bd.forEach((b, i) => { const dd = Math.hypot(X(b[1]) - px, Y(b[2]) - py); if (dd < Math.max(bd, 16)) { bd = dd; best = { b: i }; } });
      S.sel = best; S.lastSel = '#'; draw();
    });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault(); const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      const wx = WX_(px), wy = WY_(py), k = Math.max(1, Math.min(6, S.view.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      S.view.k = k; fit(); S.view.x += px - X(wx); S.view.y += py - Y(wy); if (k === 1) { S.view.x = 0; S.view.y = 0; } fit(); draw();
    }, { passive: false });
    cv.addEventListener('dblclick', () => { S.view = { k: 1, x: 0, y: 0 }; fit(); draw(); });
    sp.addEventListener('pointerdown', (e) => { const r = sp.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * dur); });
    const ro = new ResizeObserver(() => { fit(); draw(); }); ro.observe(cv); ro.observe(sp);
    document.addEventListener('fullscreenchange', () => setTimeout(() => { fit(); draw(); }, 50));
    // Start: kurz vor der ersten Bewegung
    S.t = Math.max(0, Math.min(dur, (R.m.length ? R.m[0].s : 0) - 50));
    press(); stats(); setTimeout(() => { fit(); draw(); }, 0);
    return { el: host, stop: () => { S.play = false; press(); }, redraw: () => { fit(); draw(); } };
  }

  // ======================================================================
  //  Liste + Viewer in der AoO-Seite
  // ======================================================================
  let P = null;   // dauerhafter Bereich (bleibt erhalten, wenn die AoO-Seite neu zeichnet)
  function panel(ph, ctx) {
    if (!ph) return;
    if (!P) { P = { host: document.createElement('div'), kd: null, list: null, err: '', busy: '', view: null, open: '' }; P.host.className = 'space-y-3'; P.host.addEventListener('click', onClick); P.host.addEventListener('change', onChange); }
    P.ctx = ctx;
    ph.replaceWith(P.host);
    if (P.kd !== String(ctx.kd)) { P.kd = String(ctx.kd); P.list = null; P.view = null; P.open = ''; loadList(); }
    paint();
  }
  async function loadList() {
    const sb = P.ctx.db; P.err = ''; P.list = null; paint();
    if (!sb) { P.err = L('Nicht angemeldet.', 'Not signed in.'); paint(); return; }
    const q = await sb.from(TABLE).select('id,match_id,title,played_at,size,meta,created_at').eq('kingdom', +P.kd).order('played_at', { ascending: false });
    if (q.error) P.err = storeErr(q.error); else P.list = q.data || [];
    paint();
  }
  async function openReplay(id) {
    const r = (P.list || []).find((x) => x.id === id); if (!r) return;
    if (P.view && P.view.stop) P.view.stop();
    P.open = id; P.busy = L('⏳ Replay wird geladen …', '⏳ Loading replay …'); P.view = null; paint();
    try {
      const d = await P.ctx.db.storage.from(BUCKET).download(pathOf(P.kd, r.match_id));
      if (d.error) throw new Error(storeErr(d.error));
      const data = await gunzip(d.data);
      if (!data || data.v !== VERSION) throw new Error(L('Dieses Replay ist in einem alten Format – bitte neu hochladen.', 'This replay uses an old format – please upload it again.'));
      P.view = viewer(data); P.busy = '';
    } catch (e) { P.busy = ''; P.err = (e && e.message) || String(e); P.open = ''; }
    paint();
  }
  async function delReplay(id) {
    const r = (P.list || []).find((x) => x.id === id); if (!r) return;
    if (!confirm(L(`Replay „${r.title}“ löschen?`, `Delete replay “${r.title}”?`))) return;
    const sb = P.ctx.db;
    await sb.storage.from(BUCKET).remove([pathOf(P.kd, r.match_id)]);
    const q = await sb.from(TABLE).delete().eq('id', id);
    if (q.error) { P.err = storeErr(q.error); paint(); return; }
    if (P.open === id) { P.open = ''; P.view = null; }
    loadList();
  }
  async function uploadFiles(files) {
    P.err = ''; P.busy = L('⏳ Lese Dateien …', '⏳ Reading files …'); paint();
    try {
      const G = {}; Array.from(files).forEach((f) => { const i = fileInfo(f); if (i && i.kind === 'd') (G[i.id] = G[i.id] || []).push(f); });
      const ids = Object.keys(G); if (!ids.length) throw new Error(L('Keine Replay-Dateien (*_d) gefunden.', 'No replay files (*_d) found.'));
      for (const id of ids) await importFiles(G[id], { db: P.ctx.db, kd: P.kd, say: (t) => { P.busy = t; paintBusy(); } });
      P.busy = ''; await loadList();
    } catch (e) { P.busy = ''; P.err = (e && e.message) || String(e); paint(); }
  }
  async function pickDir() {
    if (!window.showDirectoryPicker) { P.host.querySelector('[data-alp-file]').click(); return; }
    let dh; try { dh = await window.showDirectoryPicker({ id: 'aoo-abrecords', mode: 'read' }); } catch (e) { return; }
    const out = [];
    async function walk(h, depth) { for await (const e of h.values()) { if (e.kind === 'file' && /_\d+_d$/.test(e.name)) out.push(await e.getFile()); else if (e.kind === 'directory' && depth < 2) await walk(e, depth + 1); } }
    try { await walk(dh, 0); } catch (e) { P.err = String((e && e.message) || e); paint(); return; }
    uploadFiles(out);
  }
  function onClick(e) {
    const b = e.target.closest('[data-alp-open],[data-alp-del],[data-alp-back],[data-alp-up],[data-alp-reload]'); if (!b) return;
    if (b.dataset.alpOpen) openReplay(b.dataset.alpOpen);
    else if (b.dataset.alpDel) delReplay(b.dataset.alpDel);
    else if (b.hasAttribute('data-alp-back')) { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; paint(); }
    else if (b.hasAttribute('data-alp-up')) pickDir();
    else if (b.hasAttribute('data-alp-reload')) loadList();
  }
  function onChange(e) { if (e.target.matches('[data-alp-file]')) uploadFiles(e.target.files); }
  function paintBusy() { const b = P.host.querySelector('[data-alp-busy]'); if (b) b.textContent = P.busy; else paint(); }
  function paint() {
    const de = !EN(), lead = !!P.ctx.lead;
    const fd = (d) => (d ? new Date(d).toLocaleString(de ? 'de-DE' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '–');
    const head = `<div class="panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-start justify-between gap-2">
        <div><div class="font-display text-xl text-gold-300">🎬 ${de ? 'Replay' : 'Replay'}</div>
          <div class="text-[11px] text-slate-400">${de ? 'Matches wie ein Video ansehen: eigene Karte, Märsche, Live-Ticker, Statistik. Nur mit Häkchen „AoO-Replay“ (🔑 Freigaben).' : 'Watch matches like a video: own map, marches, live ticker, stats. Needs the “AoO Replay” tick (🔑 Approvals).'}</div>
          ${lead ? `<div class="text-[11px] text-sky-300 mt-0.5">${de ? 'Hochladen: „🖥 Replays aus der App holen“ speichert das Replay automatisch mit – oder hier den Match-Ordner wählen.' : 'Upload: “🖥 Get replays from the app” stores the replay too – or pick the match folder here.'}</div>` : ''}</div>
        <div class="flex flex-wrap gap-1.5">${P.open ? `<button type="button" data-alp-back class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">← ${de ? 'Liste' : 'List'}</button>` : `<button type="button" data-alp-reload class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">↻</button>`}
          ${lead ? `<button type="button" data-alp-up class="px-2.5 py-1.5 rounded-lg border border-gold-500/60 bg-gold-500/10 text-xs font-semibold text-gold-200 hover:bg-gold-500/20">📂 ${de ? 'Match-Ordner hochladen' : 'Upload match folder'}</button><input type="file" data-alp-file multiple class="hidden">` : ''}</div></div>`;
    const busy = P.busy ? `<div data-alp-busy class="rounded-xl border border-sky-400/40 bg-sky-500/10 text-sky-200 text-xs px-3 py-2">${esc(P.busy)}</div>` : '';
    const err = P.err ? `<div class="rounded-xl border border-amber-400/50 bg-amber-500/10 text-amber-200 text-xs px-3 py-2">⚠️ ${esc(P.err)}</div>` : '';
    let list = '';
    if (!P.open) {
      if (!P.list && !P.err) list = `<div class="text-sm text-slate-500 text-center py-6">⏳ ${de ? 'Lade Replays …' : 'Loading replays …'}</div>`;
      else if (P.list && !P.list.length) list = `<div class="panel rounded-2xl p-5 text-sm text-slate-400">${de ? 'Noch keine Replays für dieses Kingdom – oder dir fehlt das Häkchen „AoO-Replay“.' : 'No replays for this kingdom yet – or you are missing the “AoO Replay” tick.'}</div>`;
      else if (P.list) list = `<div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">${P.list.map((r) => { const m = r.meta || {}, al = m.al || [], s = m.score || [];
        return `<div class="rounded-2xl border border-ink-700 bg-ink-950/60 p-3 flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2"><div class="font-display text-lg" translate="no"><span style="color:${COL[0].l}">${esc(al[0] ? al[0].tag : '?')}</span> <span class="text-slate-500 text-sm">vs</span> <span style="color:${COL[1].l}">${esc(al[1] ? al[1].tag : '?')}</span></div><span class="text-xs text-slate-400">${fd(r.played_at)}</span></div>
          <div class="text-sm tabular-nums"><span style="color:${COL[0].l}">${fmtN(s[0])}</span> : <span style="color:${COL[1].l}">${fmtN(s[1])}</span> <span class="text-[11px] text-slate-500">· ${m.nm || '?'} ${de ? 'Märsche' : 'marches'} · ${(r.size / 1e6).toFixed(1)} MB</span></div>
          <div class="flex gap-1.5"><button type="button" data-alp-open="${esc(r.id)}" class="flex-1 px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold">▶ ${de ? 'Ansehen' : 'Watch'}</button>${lead ? `<button type="button" data-alp-del="${esc(r.id)}" class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-400 hover:text-red-300" aria-label="${de ? 'Löschen' : 'Delete'}">🗑</button>` : ''}</div></div>`; }).join('')}</div>`;
    }
    const kids = [head, busy, err, list].join('');
    const keep = P.view && P.view.el;
    if (keep && keep.parentNode === P.host) keep.remove();
    P.host.innerHTML = kids;
    if (P.open && P.view) { P.host.appendChild(P.view.el); setTimeout(() => P.view && P.view.redraw && P.view.redraw(), 0); }
  }

  root.AooLive = { build, importFiles, panel, viewer, version: VERSION, _names: { heroName, troopName, bldName, skillName } };
})(typeof window !== 'undefined' ? window : globalThis);
