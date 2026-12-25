// aoo-live.js – Wiz fan Club: AoO-Replay als „Video“ (eigene Karte, Märsche, Live-Ticker, Statistik)
// Wird bei Bedarf geladen (loadScript('/aoo/aoo-live.js')). Stellt window.AooLive bereit:
//   AooLive.build(files, say)          → kompaktes Replay aus den Dateien von save\abrecords\<Match> (nur *_d)
//   AooLive.importFiles(files, ctx)    → bauen + in Supabase speichern (Bucket aoo-replays, Tabelle aoo_replays)
//   AooLive.panel(placeholder, ctx)    → Replay-Liste + Viewer in die AoO-Seite einhängen (Häkchen „AoO-Replay“)
// Keine Spielgrafiken: Karte, Gebäude und Märsche werden selbst gezeichnet.
(function (root) {
  'use strict';
  const VERSION = 5;

  // ======================================================================
  //  Namen
  // ======================================================================
  const HN = {"1":["Julius Cäsar","Julius Caesar"],"2":["Calvin"],"3":["Sun Tzu"],"4":["Friedrich I.","Frederick I"],"5":["Konstantin I.","Constantine I"],"6":["Yi Seong-Gye"],"7":["Cao Cao"],"8":["Richard I.","Richard I"],"9":["Minamoto no Yoshitsune"],"10":["Charles Martel"],"11":["El Cid"],"12":["Hermann"],"13":["Kusunoki Masashige"],"14":["Scipio Africanus"],"15":["Johanna von Orléans","Joan of Arc"],"16":["Eulji Mundeok"],"17":["Boudicca","Boudica"],"18":["Pelayo","Pelagius"],"19":["Spartakus","Spartacus"],"20":["Superkommandanten testen","Test Super Commander"],"22":["Stadthüter","City Keeper"],"23":["Scharfschützin","Markswoman"],"24":["Zenturio","Centurion"],"25":["Drachenulan","Dragon Lancer"],"30":["Hannibal Barca"],"32":["Kleopatra VII.","Cleopatra VII"],"33":["Constance"],"34":["Gaius Marius"],"35":["Tomoe Gozen"],"36":["Lancelot"],"37":["Lohar"],"38":["Sarka","Šárka"],"61":["Belisarius"],"62":["Baibars"],"63":["Osman I.","Osman I"],"64":["Saladin"],"65":["Mehmed II.","Mehmed II"],"66":["Mulan"],"95":["Wu Zetian"],"96":["Dschingis Khan","Genghis Khan"],"97":["Karl der Große","Charlemagne"],"98":["Alexander der Große","Alexander the Great"],"99":["Ethelfleda","Æthelflæd"],"100":["Tomyris"],"101":["Eduard of Woodstock","Edward of Woodstock"],"102":["Seondeok"],"103":["Attila"],"104":["Takeda Shingen"],"105":["Ishida Mitsunari"],"106":["Theodora"],"108":["Guan Yu"],"109":["Leonidas I.","Leonidas I"],"110":["Ramesses II.","Ramesses II"],"111":["Artemisia I.","Artemisia I"],"112":["Keira"],"113":["Yi Sun-sin"],"114":["Chandragupta Maurya"],"115":["Wilhelm I.","William I"],"116":["Mathilde von Flandern","Matilda of Flanders"],"117":["Harald III.","Harald Sigurdsson"],"118":["Zenobia"],"119":["Lü Bu","Lu Bu"],"120":["Diaochan"],"121":["Kyros der Große","Cyrus the Great"],"122":["Nebukadnezar II.","Nebuchadnezzar II"],"124":["Moctezuma I.","Moctezuma I"],"125":["Trajan"],"126":["Hedwig","Jadwiga"],"127":["Xiang Yu"],"128":["Björn Ironside"],"129":["Ragnar Lodbrok"],"130":["Cheok Jun-gyeong"],"131":["K’inich Janaab Pakal","Kʼinich Janaabʼ Pakal"],"132":["Gilgamesch","Gilgamesh"],"133":["Amanitore"],"134":["Tamar die Große","Tamar the Great"],"135":["Honda Tadakatsu"],"136":["Süleiman I.","Suleiman I"],"137":["Bertrand du Guesclin"],"138":["Alexander Newski","Alexander Nevsky"],"139":["Flavius Aëtius","Flavius Aetius"],"140":["Scipio Africanus (Prime)"],"141":["Thutmosis III.","Thutmose III"],"142":["Imhotep"],"143":["Torgny"],"144":["Wafura"],"145":["Heinrich V.","Henry V"],"146":["Boudicca (Prime)","Boudica (Prime)"],"147":["Jan Žižka"],"148":["Johanna von Orléans (Prime)","Joan of Arc (Prime)"],"161":["Tariq ibn Ziyad"],"162":["Sargon von Akkad","Sargon the Great"],"175":["Margarethe I.","Margaret I"],"176":["Babur"],"177":["Herakleios","Heraclius"],"178":["Dido"],"179":["Zhuge Liang"],"180":["Pyrrhos","Pyrrhus"],"181":["Perikles","Pericles"],"182":["Huo Qubing"],"183":["Justinian I.","Justinian I"],"184":["Gorgo"],"185":["Liu Che"],"186":["Assurbanipal","Ashurbanipal"],"187":["Hermann (Prime)"],"188":["Lapu-Lapu","Lapulapu"],"189":["Gonzalo de Córdoba"],"190":["Gajah Mada"],"191":["Eleonore von Aquitanien","Eleanor of Aquitaine"],"192":["Belisarius (Prime)"],"194":["William Wallace"],"195":["Shajar al-Durr"],"196":["Choe Yeong"],"197":["Scipio Aemilianus"],"198":["Ragnar Lodbrok (Prime)"],"459":["Philipp II.","Philip II"],"460":["Stephan III.","Stephen III"],"461":["Johann Hunyadi","John Hunyadi"],"462":["Siyaj K’ak’","Siyaj K'ak'"],"463":["Wak Chanil Ajaw"],"503":["Tokugawa Ieyasu"],"506":["Shapur I"],"509":["Qin Shi Huang"],"510":["Matthias I.","Matthias I"],"536":["Caterina de’ Medici","Catherine de' Medici"],"537":["Narses"],"539":["Subutai"],"540":["Artus Pendragon","Arthur Pendragon"],"545":["Bai Qi"],"546":["Afonso de Albuquerque"],"564":["Archimedes"],"565":["Mary I.","Mary I"],"572":["Kasimir III.","Casimir III"],"573":["Pippin III.","Pepin III"],"575":["Achilleus","Achilles"],"576":["Hektor","Hector"],"578":["David IV.","David IV"],"579":["Gang Gam-chan","Gang Gamchan"],"595":["Sun Tzu (Prime)"],"596":["Ivar"],"611":["Alp Arslan"],"612":["Hayam Wuruk"],"616":["Vercingetorix"],"617":["Elisabeth I.","Elizabeth I"],"618":["Pelayo","Pelagius"],"619":["Iwan IV.","Ivan IV"],"620":["William Marshal"],"621":["Yi Do"],"622":["Selim I"],"623":["Prime Julius Caesar"],"624":["Prime Cleopatra VII"],"627":["Yahyā ibn Chālid","Yahya ibn Khalid"],"625":["nur Sprüche"],"626":["nur Sprüche"]};
  const RSPOTS = [[1067.2,1391.1,1],[1046.6,1391,2],[1020.1,1389,1],[1094.1,1385.7,2],[1076.9,1381,2],[1033.1,1380,3],[1111.7,1379.3,1],[1035.6,1367.3,1],[1122.1,1364.1,3],[1076.3,1362.3,3],[1146.8,1360,1],[1051.1,1357.9,1],[1091.5,1355.3,1],[1011,1351.2,3],[1117.2,1343.3,1],[1154.2,1341.1,2],[1028.9,1340.2,1],[986.9,1331.1,1],[1008.3,1330.5,1],[1104.3,1329.9,3],[1136.7,1329.2,2],[1045.8,1328.9,3],[954.1,1326.1,1],[1171.3,1325.3,1],[971.8,1320.7,3],[1023.2,1318.8,2],[1153.6,1314.6,3],[960.4,1311.1,2],[1090.2,1310.1,1],[1063.9,1309.8,1],[1132.5,1307.8,1],[975.8,1305.1,2],[1194.8,1303.4,2],[988,1291.9,1],[1154.1,1290.3,1],[961.8,1285.1,2],[1179.9,1277.7,3],[1213,1275.9,1],[944.7,1264.7,1],[1246.9,1245.3,1],[954.1,1235.6,1],[1188.1,1228.4,3],[1025.7,1226.3,2],[978.3,1218,3],[1062.3,1214.2,3],[1216.1,1212.7,2],[1111.3,1205,2],[880.2,1201.3,3],[998,1190.3,1],[773.1,1187.9,1],[874.6,1187.8,1],[962.8,1186.4,2],[832.2,1185.5,1],[1152.3,1182.2,3],[1113.2,1179.6,3],[857.8,1179.2,1],[930.4,1168.7,2],[740.2,1164.7,1],[1029.3,1164.1,2],[1094.9,1159.8,1],[1234.5,1153.6,3],[856.3,1151,1],[741.8,1145.7,2],[877.4,1139.2,3],[1025.7,1138,2],[935.5,1137.8,1],[975.3,1133.9,3],[1197.7,1127.2,2],[844.8,1117.9,1],[1157.2,1115.4,3],[1242.9,1110.2,1],[836.4,1108.3,1],[803.9,1105.6,1],[1033.6,1103.2,2],[1204.1,1100.8,3],[1345.1,1095.6,3],[828.4,1083.9,3],[803,1083.5,2],[1356.7,1071.3,1],[965.5,1065,3],[1371.4,1055.6,1],[807.3,1055.4,2],[912.6,1053.4,1],[1327.9,1049.8,1],[1359.1,1046.8,2],[1108.2,1041.8,2],[859.1,1040.4,2],[1250.6,1039.1,2],[992.9,1037,2],[918.2,1034.3,3],[968,1031.7,1],[1310.4,1022.5,2],[1422,1018.5,1],[1144,1017.5,2],[1199.5,1012,1],[1283.4,1012,1],[1001.2,1011.3,3],[1454,1009.3,2],[1238.8,1007.5,3],[922.3,1004.9,2],[1097.4,1004.5,1],[1300.9,994.1,3],[1124.1,990.7,3],[1345.9,984.7,1],[1324.3,975.1,2],[1422.8,974.9,2],[1202.5,971.1,2],[1300.3,967.5,1],[1029.6,967,2],[1256.5,965.3,1],[1396.3,958.9,3],[1352.3,956.9,1],[1136.2,956.3,1],[1279.3,949.7,3],[1381.5,948.9,1],[1328.7,947.4,3],[1164.7,945.9,2],[930.3,938.2,1],[1090.2,937.7,2],[1028.5,936.1,1],[991.1,933.4,3],[959.9,925.5,1],[1200.6,922.5,3],[1160.8,908.9,2],[935.2,908.8,2],[1222.2,902.6,1],[892.9,897.6,1],[986.6,894.8,2],[1191,892.3,1],[1214.7,879.6,3],[921,879,1],[1004.3,876.2,3],[982.5,868.5,3],[1168.7,867.7,3],[1231.7,863.8,2],[1021.2,861.6,1],[1141,858.6,1],[1202.1,858.1,1],[949.1,858,1],[1105.8,850.7,2],[1050.8,850.5,2],[992.3,849.6,1],[1166.2,842.5,1],[1077.6,841.8,1],[969,837.5,3],[1195.8,836.4,1],[1124.5,832.9,1],[1006.3,830.8,1],[1095.3,826,1],[1158,822.7,1],[1042,819.2,2],[1134,810.9,3],[1068,804.6,1],[998,804,2],[1035.6,788.2,3],[1215,786,1],[1118,775.6,1],[1086.5,774.6,3],[1128.3,752.5,2]];   // feste Ressourcen-Punkte [x, y, Stufe] (aus der Ressourcen-Tabelle)
  const BLD = {   // Gebäude-Art → [Name DE, Name EN, Punkte/Min, Symbol]
    26: ['Outpost of Iset', 'Outpost of Iset', 30, 'out'], 27: ['Outpost of Seth', 'Outpost of Seth', 30, 'out'],
    28: ['Obelisk', 'Obelisk', 20, 'obe'], 109: ['Obelisk', 'Obelisk', 20, 'obe'],
    22: ['Shrine of War', 'Shrine of War', 80, 'war'], 49: ['Shrine of War', 'Shrine of War', 80, 'war'],
    23: ['Shrine of Life', 'Shrine of Life', 80, 'life'], 50: ['Shrine of Life', 'Shrine of Life', 80, 'life'],
    24: ['Sky Altar', 'Sky Altar', 150, 'sky'], 25: ['Desert Altar', 'Desert Altar', 150, 'des'],
    48: ['Arche (Mitte)', 'Ark (centre)', 0, 'ark'], 128: ['Altar of Anubis', 'Altar of Anubis', 0, 'anu']
  };
  const SKILL = { 86: ['Energisch', 'Energetic'], 55: ['Staub aufwirbeln', 'Dust Up'], 49: ['Wüstensturm', 'Desert Storm'], 109: ['Nomarch', 'Nomarch'], 53: ['Verborgener Wachposten', 'Hidden Sentry'], 52: ['To The Death!', 'To The Death!'], 108: ['Time Warp', 'Time Warp'], 84: ['Stocking Up', 'Stocking Up'], 54: ['Massen-Teleport', 'Mass teleport'], 50: ['Map-Skill 50', 'Map skill 50'], 56: ['Map-Skill 56', 'Map skill 56'] };
  // Map-Skills: [Energie-Kosten, Abklingzeit Sek., Wirkung (Skill-Nr. in der Effektliste), Dauer Sek., Art]
  //   Art: own = eigene Märsche (höchstens 30), foe = gegnerische Märsche, near = Gegner im Umkreis (geschätzt), team = ganzes Team, next = nächster Skill
  const SKI = { 86: [40, 1200, 0, 300, 'team'], 55: [40, 600, 18037, 180, 'foe'], 49: [60, 600, 0, 10, 'near'], 109: [120, 0, 0, 300, 'team'], 53: [0, 150, 0, 0, 'spot'], 52: [120, 0, 522, 60, 'own'], 108: [120, 0, 0, 0, 'next'], 84: [40, 900, 0, 0, 'team'], 54: [120, 0, 649, 180, 'own'], 50: [null, 0, 575, 120, 'any'], 56: [80, 720, 0, 0, 'team'] };
  // Aktiver Skill je Kommandant (aus den Kampfberichten) und wie viele Gegner ein Flächen-Skill höchstens trifft
  const ACT = {7:25,1:61,135:193,138:196,575:411,619:437,579:417,187:254,611:426,540:389,148:209,103:143,578:415,595:420,545:393,576:412,509:362,179:243,129:184,194:258,185:251,620:438,195:364,596:423,182:246,6:63,177:241,113:155,459:377,191:316,197:309,98:129,506:359,186:306,539:388,616:429,184:252,131:187,183:247,192:315,623:461,99:135,140:198,621:449,624:464,503:356,622:1842,612:427,146:206,190:311,189:314,198:373,108:1275,175:239,196:1688,147:208,145:1427,115:158,64:90,8:1014,4:62,572:413,116:161,125:178,127:180,102:1249,573:414,15:66};
  const AOE_MAX = { 6: 5, 115: 3, 135: 3, 140: 3, 148: 3, 177: 5, 179: 5, 185: 5, 186: 5, 187: 3, 189: 3, 540: 3, 545: 5, 575: 5, 578: 3, 596: 3, 619: 3, 620: 3, 621: 3, 624: 5 };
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
  const troopName = (id) => { if (TROOP_U[id]) return L(TROOP_U[id][0], TROOP_U[id][1]); const c = troopCat(id); return c < 0 ? (id ? '#' + id : '–') : `${L('Stufe', 'T')}${Math.floor((id - 1) / 4) + 1} ${L(TCAT[c][0], TCAT[c][1])}`; };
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
  const sub = (E, f) => { const v = E ? one(E, f) : undefined; return v instanceof Uint8Array ? pb(v) : null; };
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
    const RS = new Map();                // Ressourcen
    const GR = new Map(), gr = [];       // Garnison je Gebäude
    const DMG = new Map();               // Schaden je Spieler: pid → Map(Zeitfenster → [raus, rein])
    const SRC = new Map(), scs = [];     // Punkte nach Quelle
    const SCO = new Map();               // Späher
    const SKO = new Map();               // Map-Skill-Objekte (Typ 17)
    const RY = new Map(), ryOpen = new Map();   // Rallys (7015): Leader|Start → Daten
    const KF = [];                       // Kill-Feed (1170): wer hat welchen Marsch besiegt
    const PROF = new Map();              // Kommandanten-Profile (398): pid → Map(Kommandant → [Stufe, Skills, Meisterschaft, Rüstungen])
    const BM = new Map(), bmOut = [];    // wer greift wen an: Angreifer → Map(Ziel → [von, bis])
    const SKD = new Map();               // Skill-Wirkung je Team|Kommandant: [Einsätze, Treffer, Schaden, max. Ziele]
    const HOME = new Map();              // Start-Platz jeder Stadt (Zurücksetzen dorthin zählt nicht als Teleport)
    const DT = new Map();                // Schaden nach Art je Spieler: [Normal, Konter, aktiver Skill, andere Skills] ausgeteilt, dann kassiert
    const HB2 = new Map();               // Treffer je Ziel-Marsch und Angreifer: Ziel → Map(Angreifer → [Schaden, letzter Treffer])
    const BU = new Map();                // Buffs/Debuffs von anderen: Ziel → Map(Verursacher|Kommandant → [von, bis, Anzahl, …])
    const WV = new Map();                // laufende Welle eines aktiven Skills: Marsch|Kommandant → [Zeit, Ziele, Schaden, Position]
    const RGE = new Map(), AT = new Map(), SEC = new Map();   // Wut-Verlauf, Angriffs-Sekunden, Schaden je Sekunde (nur für To The Death!)
    const ENG = [], CDS = [], USE = [], MS = [], DSI = []; const cdLast = new Map();   // Energie, Skill-Plätze, Einsätze, Wirkung der Map-Skills je Marsch, Wüstensturm-Einschläge
    const T = (ts) => Math.max(0, Math.round((ts - t0) / 100));   // Zehntelsekunden ab Dateistart

    const alIdx = (id) => { const i = alOrder.indexOf(id); return i; };
    const ensureAl = (id, tag, name, kd) => { if (!id) return; if (!AL.has(id)) { AL.set(id, { id, tag: tag || '', name: name || '', kd: kd || 0 }); alOrder.push(id); } else { const a = AL.get(id); if (tag) a.tag = tag; if (name) a.name = name; if (kd) a.kd = kd; } };
    const ensurePl = (pid, name, al) => { if (!pid) return; const p = PL.get(pid) || { name: '', al: 0 }; if (name) p.name = name; if (al) p.al = al; PL.set(pid, p); };

    function march(oid) { let m = M.get(oid); if (!m) { m = { oid, pid: 0, al: 0, h1: 0, h2: 0, tt: 0, mx: 0, s: null, e: null, d: 0, o: [], tr: [], smp: [], anc: [], dg: [0, 0], ae: [0, 0, 0, 0], v: 0, mix: 0, mem: null, pn: [], dt: [0, 0, 0, 0, 0, 0, 0, 0], wv: new Map() }; M.set(oid, m); } return m; }
    function addDmg(pid, bk, k, v) { let D = DMG.get(pid); if (!D) { D = new Map(); DMG.set(pid, D); } let x = D.get(bk); if (!x) { x = [0, 0]; D.set(bk, x); } x[k] += v; }
    // Schaden auf die Spieler verteilen: Rally/Garnison anteilig nach Truppen, sonst alles auf den Besitzer
    function share(oid, bk, k, v) {
      const m = M.get(oid);
      if (m) { if (m.mem) { for (const q of m.mem) addDmg(q[0], bk, k, v * q[4]); } else if (m.pid) addDmg(m.pid, bk, k, v); return; }
      const b = B.get(oid); if (!b || !b.gl || !b.gl.length) return;
      let sum = 0; for (const q of b.gl) sum += q[3] || 1; for (const q of b.gl) addDmg(q[0], bk, k, v * (q[3] || 1) / sum);
    }
    // Schaden nach Art: k 0 Normal, 1 Konter, 2 aktiver Skill, 3 andere Skills (Rally/Garnison anteilig)
    function addT(pid, k, v) { let x = DT.get(pid); if (!x) { x = [0, 0, 0, 0, 0, 0, 0, 0]; DT.set(pid, x); } x[k] += v; }
    function shareT(oid, k, v) {
      const m = M.get(oid);
      if (m) { m.dt[k] += v; if (m.mem) { for (const q of m.mem) addT(q[0], k, v * q[4]); } else if (m.pid) addT(m.pid, k, v); return; }
      const b = B.get(oid); if (!b || !b.gl || !b.gl.length) return;
      let sum = 0; for (const q of b.gl) sum += q[3] || 1; for (const q of b.gl) addT(q[0], k, v * (q[3] || 1) / sum);
    }
    function hit(a, tg, v, k, tt) {   // ein Treffer: a → tg
      if (!v) return; shareT(a, k, v); shareT(tg, 4 + k, v);
      if (M.has(tg)) { let Q = HB2.get(tg); if (!Q) { Q = new Map(); HB2.set(tg, Q); } const x = Q.get(a); if (x) { x[0] += v; x[1] = tt; } else Q.set(a, [v, tt]); }
      const s_ = Math.floor(tt / 10); for (const [o, i] of [[a, 0], [tg, 1]]) { if (!M.has(o)) continue; let S_ = SEC.get(o); if (!S_) { S_ = new Map(); SEC.set(o, S_); } let y = S_.get(s_); if (!y) { y = [0, 0]; S_.set(s_, y); } y[i] += v; }
    }
    function endWave(a, hero, w) { const m = M.get(a); if (!m) return; const p = w[3], mid = p && p[0] + p[1] >= 2065 && p[0] + p[1] <= 2220 && p[0] - p[1] >= -100 && p[0] - p[1] <= 115 ? 1 : 0, mx = AOE_MAX[hero] || 0, k = hero + '|' + mid; let x = m.wv.get(k); if (!x) { x = [hero, mid, 0, 0, 0, 0]; m.wv.set(k, x); } x[2]++; x[3] += mx ? Math.min(mx, w[1].size) : w[1].size; if (mx && w[1].size >= mx) x[4]++; x[5] += w[2]; }
    const troopsOf = (e) => { let c = 0, x = 0; for (const y of all(e, 14)) { const q = pb(y); if (!q) continue; c += one(q, 2) || 0; x += one(q, 3) || 0; } return [c, x]; };
    const herosOf = (e) => { const hs = all(e, 4).map((x) => pb(x)).filter(Boolean).sort((a, b) => (one(a, 2) || 0) - (one(b, 2) || 0)); return [hs[0] ? one(hs[0], 1) || 0 : 0, hs[1] ? one(hs[1], 1) || 0 : 0]; };
    function addProf(v) {   // Spieler mit Kommandanten: Stufe, Skill-Stufen, Meisterschaft, Zahl der Rüstungen
      const q = v instanceof Uint8Array ? pb(v) : null; if (!q) return; const pid = one(q, 1); if (!pid || typeof pid !== 'number') return;
      for (const w of all(q, 5)) { const c = w instanceof Uint8Array ? pb(w) : null; if (!c) continue; const hero = one(c, 1); if (!hero || !one(c, 2)) continue;
        const sk = all(c, 4).map((x) => (x instanceof Uint8Array ? pb(x) : null)).filter(Boolean).map((x) => [one(x, 2) || 0, one(x, 3) || 0]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (!sk.length) continue;
        let ex = 0; if (sk.length >= 5) { ex = sk.pop() ? 1 : 0; } const arm = sub(c, 10) ? all(sub(c, 10), 2).length : 0;
        let P_ = PROF.get(pid); if (!P_) { P_ = new Map(); PROF.set(pid, P_); } P_.set(hero, [one(c, 2) || 0, sk, ex, arm]); }
    }
    function beam(a, tg, t) {
      let Q = BM.get(a); if (!Q) { Q = new Map(); BM.set(a, Q); }
      const x = Q.get(tg); if (x && t - x[1] <= 40) x[1] = t; else { if (x && x[1] - x[0] >= 10) bmOut.push([a, tg, x[0], x[1]]); Q.set(tg, [t, t]); }
    }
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
      if (!m.v) m.v = Math.round(spd * 1000) / 1000;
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
            // Schaden: Feld 4 = Treffer {3: {1 Ziel, 2 Schaden}}
            { let A_ = AT.get(a); if (!A_) { A_ = new Set(); AT.set(a, A_); } A_.add(Math.floor(tt / 10)); }
            const ma = M.get(a), bk = Math.floor(tt / 100); const tgs = new Set(), byS = new Map();
            for (const hv of all(E, 4)) { const h = pb(hv); if (!h) continue; const sk = one(h, 1) || 0, hero = one(h, 2) || 0;
              for (const qv of all(h, 3)) { const q = pb(qv); if (!q) continue; const tg = one(q, 1), dm = one(q, 2) || 0; if (!dm) continue; tgs.add(tg); hit(a, tg, dm, hero && ACT[hero] === sk ? 2 : 3, tt);
                share(a, bk, 0, dm); if (ma) ma.dg[0] += dm; const mt = M.get(tg); if (mt) mt.dg[1] += dm; share(tg, bk, 1, dm);
                if (hero) { const kk = sk + '|' + hero; let y = byS.get(kk); if (!y) { y = [hero, new Set(), 0]; byS.set(kk, y); } y[1].add(tg); y[2] += dm; } }
              if (hero) for (const qv of all(h, 5)) { const q = qv instanceof Uint8Array ? pb(qv) : null; if (!q) continue; const tg = one(q, 1); if (!tg || tg === a || !M.has(tg)) continue; const du = one(q, 4) || 0;
                let Q = BU.get(tg); if (!Q) { Q = new Map(); BU.set(tg, Q); } const k = a + '|' + hero; let L_ = Q.get(k); if (!L_) { L_ = []; Q.set(k, L_); } const n = L_.length, e_ = tt + Math.max(10, Math.min(600, du * 10)); if (n && tt <= L_[n - 2] + 50) { L_[n - 2] = Math.max(L_[n - 2], e_); L_[n - 1]++; } else L_.push(tt, e_, 1); }
              if (hero && ACT[hero] === sk && ma) { const T_ = byS.get(sk + '|' + hero); if (T_ && !T_[3]) T_[3] = 1; } }
            for (const y of byS) { if (!y[1][3]) continue; const hero = y[1][0], k = a + '|' + hero; let w = WV.get(k); if (w && tt - w[0] < 9.5) { for (const o of y[1][1]) w[1].add(o); w[2] += y[1][2]; } else { if (w) endWave(a, hero, w); const pp = xy(sub(E, 6)) || p; w = [tt, new Set(y[1][1]), y[1][2], pp]; WV.set(k, w); } }
            if (byS.size) { const al_ = OAL.get(a); for (const y of byS.values()) { const kk = al_ + '|' + y[0]; let z = SKD.get(kk); if (!z) { z = [0, 0, 0, 0]; SKD.set(kk, z); } z[0]++; z[1] += y[1].size; z[2] += y[2]; if (y[1].size > z[3]) z[3] = y[1].size; } }
            if (b2 && b2 !== a) beam(a, b2, tt); else if (tgs.size) for (const tg of tgs) if (tg !== a) { beam(a, tg, tt); break; }
            if (ma && tgs.size) { ma.ae[0]++; if (tgs.size >= 3) ma.ae[1]++; ma.ae[2] += tgs.size; if (tgs.size > ma.ae[3]) ma.ae[3] = tgs.size; }
            break;
          }
          case 1016: {   // Grundangriff: 1 Angreifer, 2 Ziel, 4 normaler Schaden, 5 Konter des Ziels
            const E = pb(raw); if (!E) break; const a = one(E, 1), b = one(E, 2), x = one(E, 4) || 0, y = one(E, 5) || 0; if (!a || !b) break; const tt = T(ts);
            { let A_ = AT.get(a); if (!A_) { A_ = new Set(); AT.set(a, A_); } A_.add(Math.floor(tt / 10)); }
            hit(a, b, x, 0, tt); hit(b, a, y, 1, tt); { const bk = Math.floor(tt / 100), ma = M.get(a), mb = M.get(b); if (x) { share(a, bk, 0, x); share(b, bk, 1, x); if (ma) ma.dg[0] += x; if (mb) mb.dg[1] += x; } if (y) { share(b, bk, 0, y); share(a, bk, 1, y); if (mb) mb.dg[0] += y; if (ma) ma.dg[1] += y; } }
            break;
          }
          case 3604: {   // Energie der Map-Skills je Team
            const E = pb(raw); if (!E) break; const al = one(E, 4); if (!al) break; const tt = T(ts); ENG.push([tt, al, Math.round((one(E, 2) || 0) / 100) / 10, one(E, 6) ? 1 : 0]);
            for (const e of E) { if (e[0] !== 1 && e[0] !== 5 || !(e[2] instanceof Uint8Array)) continue; const q = pb(e[2]); if (!q) continue; const id = one(q, 1), n = one(q, 4) || 0, rd = one(q, 3) ? T(one(q, 3) * 1000) : 0, k = al + '|' + id, v = n + '|' + rd; if (id && cdLast.get(k) !== v) { cdLast.set(k, v); CDS.push([tt, al, id, n, rd]); } }
            break;
          }
          case 1199: {   // Wüstensturm schlägt ein
            const E = pb(raw); if (!E || one(E, 2) !== 5002) break; const p = xy(sub(E, 3)); if (p) DSI.push([T(ts), p[0], p[1]]);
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
            const m = M.get(oid), pp = xy(sub(E, 4)); if (pp) m.anc.push(T(ts), r1(pp[0]), r1(pp[1]));
            { const q = sub(sub(E, 2), 1); if (q) { let r = RGE.get(oid); if (!r) { r = []; RGE.set(oid, r); } r.push(T(ts), one(q, 1) || 0, one(q, 2) || 1000); } }
            let cur = 0, mx = 0, any = false;   // alle Teilnehmer und alle Truppensorten zusammenzählen (vorher nur die erste)
            for (const v7 of all(E, 7)) for (const v2 of all(pb(v7), 2)) { const q = pb(v2); if (!q) continue; any = true; cur += one(q, 2) || 0; mx += one(q, 3) || 0; }
            if (!any) break;
            { const L_ = m.tr; if (!L_.length || L_[L_.length - 1] !== cur) L_.push(T(ts), cur); if (mx > m.mx) m.mx = mx; }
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
              for (const x of all(e, 11)) addProf(x);
              const parts = all(e, 8).map((x) => pb(x)).filter(Boolean);
              if (parts.length > 1 && !m.mem) {   // Rally: mehrere Spieler in einem Marsch
                const Q = parts.map((x) => { const tr = troopsOf(x), h_ = herosOf(x), id = one(x, 2); if (id) ensurePl(id, str(one(x, 7)), al); return [id, h_[0], h_[1], tr[1] || tr[0], 0]; }).filter((x) => x[0]);
                const sum = Q.reduce((z, x) => z + x[3], 0) || 1; Q.forEach((x) => { x[4] = x[3] / sum; }); Q.sort((x, y) => (y[0] === pid ? 1 : 0) - (x[0] === pid ? 1 : 0)); m.mem = Q;
                const tot = parts.reduce((z, x) => z + troopsOf(x)[0], 0), mxs = parts.reduce((z, x) => z + troopsOf(x)[1], 0); if (mxs > m.mx) m.mx = mxs; if (!m.tr.length && tot) m.tr.push(T(ts), tot);
              }
              if (inf) {
                const hs = all(inf, 4).map((x) => pb(x)).filter(Boolean).sort((a, b) => (one(a, 2) || 0) - (one(b, 2) || 0));
                if (hs[0]) m.h1 = one(hs[0], 1) || 0; if (hs[1]) m.h2 = one(hs[1], 1) || 0;
                let best = 0;
                for (const x of all(inf, 14)) { const q = pb(x); if (!q) continue; const c = one(q, 3) || one(q, 2) || 0; if (c > best) { best = c; m.tt = one(q, 1) || 0; } }
                const tot = all(inf, 14).map((x) => pb(x)).filter(Boolean).reduce((s, q) => s + (one(q, 2) || 0), 0), mxs = all(inf, 14).map((x) => pb(x)).filter(Boolean).reduce((s, q) => s + (one(q, 3) || 0), 0);
                if (mxs > m.mx) m.mx = mxs; if (!m.tr.length && tot) m.tr.push(T(ts), tot);
                const cats = {}; for (const x of all(inf, 14)) { const q = pb(x); if (!q) continue; const id = one(q, 1) || 0, c = TROOP_U[id] ? TROOP_U[id][2] : id >= 1 && id <= 20 ? (id - 1) % 4 : -1; cats[c] = (cats[c] || 0) + (one(q, 3) || one(q, 2) || 0); }
                const cv = Object.values(cats).sort((a, b) => b - a); if (cv.length > 1 && cv[1] >= 0.15 * (cv[0] + cv[1])) m.mix = 1;
              }
              const p = xy(sub(h, 3)); if (p && !m.o.length) m.smp.push(T(ts), r1(p[0]), r1(p[1]));
              addOrder(m, ts, sub(e, 4));
            }
            break;
          }
          case 1237: {   // Positions-Schnappschuss (alle ~5 s)
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) { const e = pb(v); if (!e || one(e, 2) !== 1) continue; const oid = one(e, 1); if (!M.has(oid)) continue; const m = M.get(oid); const p = xy(sub(e, 3)); if (!p) continue; m.anc.push(T(ts), r1(p[0]), r1(p[1])); if (!m.o.length) m.smp.push(T(ts), r1(p[0]), r1(p[1])); }
            break;
          }
          case 1022: {   // Marsch verschwindet (8 = besiegt)
            const E = pb(raw); if (!E) break;
            const oid = one(E, 1);
            if (RS.has(oid)) { const r = RS.get(oid); if (r.t1 == null) r.t1 = T(ts); break; }
            if (SKO.has(oid)) { SKO.get(oid).t1 = T(ts); break; }
            if (SCO.has(oid)) { SCO.get(oid).t1 = T(ts); break; }
            if (!M.has(oid)) break;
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
              OAL.set(oid, own); for (const x of all(e, 11)) addProf(x);
              const gl = all(e, 7).map((x) => pb(x)).filter(Boolean).map((x) => { const tr = troopsOf(x), h_ = herosOf(x); return [one(x, 2) || 0, h_[0], h_[1], tr[0], tr[1]]; }).filter((x) => x[0]);
              b.gl = gl; const ng = gl.length, tt = T(ts), tot = gl.reduce((z, x) => z + x[3], 0), key = gl.map((x) => x[0] + ':' + x[1]).join(',');
              if (GR.get(b.i) !== ng) { GR.set(b.i, ng); gr.push([tt, b.i, ng]); }
              if (key !== b.gk || (ng && (tt - b.gt >= 50 && Math.abs(tot - b.gs) > 0.04 * (b.gs || 1)))) { b.gk = key; b.gt = tt; b.gs = tot; (b.gd = b.gd || []).push([tt, gl.map((x) => x.slice())]); }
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
              if (!c) { CT.set(pid, p); HOME.set(pid, p); ct.push([pid, tt, r1(p[0]), r1(p[1])]); }
              else if (Math.hypot(c[0] - p[0], c[1] - p[1]) > 3) { const hm = HOME.get(pid), back = hm && Math.hypot(hm[0] - p[0], hm[1] - p[1]) < 25; ev.push([tt, back ? 'tph' : 'tp', pid, r1(c[0]), r1(c[1]), r1(p[0]), r1(p[1])]); CT.set(pid, p); ct.push([pid, tt, r1(p[0]), r1(p[1])]); }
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
            if (ch) scs.push([T(ts), al, F[0], F[1], F[2]]);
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
          case 3606: { const E = pb(raw); if (E && one(E, 1)) USE.push([T(ts), one(E, 8) || 0, one(E, 1), one(E, 5) || 0, xy(sub(E, 4))]); break; }
          case 7533: {   // Verborgener Wachposten
            const E = pb(raw); if (!E) break; USE.push([T(ts), one(E, 8) || 0, one(E, 1) || 0, one(E, 5) || 0, xy(sub(E, 4))]);
            const p = xy(sub(E, 4)); ev.push([T(ts), 'sk', one(E, 8) || 0, one(E, 1) || 0, one(E, 5) || 0, str(one(E, 6)), p ? r1(p[0]) : null, p ? r1(p[1]) : null]);
            break;
          }
          case 7015: {   // Rally: Aufruf, Sammelzeit (60 s), Ziel, Start
            const E = pb(raw); if (!E) break;
            const pid = one(E, 1), st = one(E, 10); if (!pid || !st) break; const k = pid + '|' + st; let r = RY.get(k);
            if (!r) { r = { pid, al: one(E, 4) || 0, t: T(ts), te: T(one(E, 11) || ts), go: null, oid: 0, tb: 0, p: null, c: null, x: null }; RY.set(k, r); ryOpen.set(pid, r); ensurePl(pid, str(one(E, 2)), one(E, 4)); }
            const tp = xy(sub(E, 7)), cp = xy(sub(E, 3)); if (tp) r.p = [r1(tp[0]), r1(tp[1])]; if (cp && !r.c) r.c = [r1(cp[0]), r1(cp[1])];
            const s17 = sub(E, 17), s16 = sub(E, 16); if (s17 && one(s17, 2)) r.tb = one(s17, 2);
            if (s16 && one(s16, 1) && !r.oid) { r.oid = one(s16, 1); r.go = T(ts); }
            break;
          }
          case 7016: {   // Rally zu Ende
            const E = pb(raw); if (!E) break; const r = ryOpen.get(one(E, 1)); if (r && r.x == null) r.x = T(ts);
            break;
          }
          case 1170: {   // besiegt: Rückmarsch-Objekt + Liste der Gegner, die beteiligt waren
            const E = pb(raw); if (!E) break; KF.push([T(ts), one(E, 1), all(E, 2).filter((x) => typeof x === 'number')]);
            break;
          }
          case 1081: {   // Buffs: „system.pincer“ = von mehreren Gegnern eingekesselt (Zahl der Gegner)
            const E = pb(raw); if (!E) break; const m = M.get(one(E, 1)); if (!m) break; let n = 0;
            for (const v of all(E, 3)) { const q = pb(v); if (!q) continue; const src = str(one(q, 1)); if (src === 'system.pincer') n = Math.max(n, one(q, 2) || 0); else if (src.startsWith('mapskill')) MS.push([T(ts), one(E, 1), one(q, 2) || 0, (one(q, 10) || 0) * 10]); }
            if (n >= 3) { const L_ = m.pn, k = L_.length, tt = T(ts); if (k && L_[k - 1] === n && tt - L_[k - 2] <= 30) L_[k - 2] = tt; else L_.push(tt, tt, n); }
            break;
          }
          case 398: {   // Kommandanten-Profil: Stufe, Skill-Stufen, Meisterschaft, Rüstungen
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 2)) addProf(v);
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
          case 1027: {   // Ressourcen: 3 Stufe, 5 Rest, 8 Sammel-Marsch, 9 Sammler
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) {
              const e = pb(v); if (!e) continue; const h = sub(e, 1); if (!h) continue;
              const oid = one(h, 1), p = xy(sub(h, 3)); if (!oid) continue;
              let r = RS.get(oid); const tt = T(ts);
              if (!r) { if (!p) continue; r = { x: r1(p[0]), y: r1(p[1]), lvl: one(e, 3) || 0, mx: one(e, 4) || 0, amt: one(e, 5), t0: tt, t1: null, g: [], gp: 0, gt: 0 }; RS.set(oid, r); }
              const amt = one(e, 5), who = one(e, 9), busy = !!sub(e, 8);
              if (typeof amt === 'number' && typeof r.amt === 'number' && amt < r.amt) { const pid = r.gp || who; if (pid) r.g.push([tt, pid, r1(r.amt - amt), 1]); }
              if (typeof amt === 'number') r.amt = amt;
              if (busy && who) { if (r.gp !== who) { if (r.gp) r.g.push([tt, r.gp, 0, 0]); r.gp = who; r.gt = tt; r.g.push([tt, who, 0, 2]); } }
              else if (r.gp) { r.g.push([tt, r.gp, 0, 0]); r.gp = 0; }
              if (typeof amt === 'number' && amt <= 0 && r.t1 == null) r.t1 = tt;
            }
            break;
          }
          case 1038: {   // Späher (Typ 8)
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) {
              const e = pb(v); if (!e) continue; const h = sub(e, 1); if (!h) continue;
              const oid = one(h, 1), p = xy(sub(h, 3)); if (!oid || !p) continue;
              let s = SCO.get(oid); if (!s) { s = { al: one(h, 6) || 0, pid: one(e, 3) || 0, k: [], t1: null }; SCO.set(oid, s); }
              s.k.push(T(ts), r1(p[0]), r1(p[1]));
            }
            break;
          }
          case 3609: {   // Map-Skill-Objekte (Typ 17)
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) {
              const e = pb(v); if (!e) continue; const h = sub(e, 1); if (!h) continue;
              const oid = one(h, 1), p = xy(sub(h, 3)); if (!oid || !p || SKO.has(oid)) continue;
              SKO.set(oid, { t0: T(ts), t1: null, x: r1(p[0]), y: r1(p[1]), al: one(h, 6) || 0 });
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


    // Befehle neu takten: Marsch läuft entlang seines Weges, aber exakt durch die echten Positionen (1082/1237)
    // und kommt dort an, wo der nächste Befehl beginnt → keine Sprünge, Stehen im Kampf wird sichtbar.
    function retime(m) {
      const A = m.anc; const na = A.length / 3; let ai = 0;
      for (let k = 0; k < m.o.length; k++) {
        const o = m.o[k], tS = o[0], tE = o[1], nx = m.o[k + 1];
        const P = [[o[2], o[3]]]; const T0 = [tS]; for (let i = 4; i + 2 < o.length; i += 3) { P.push([o[i + 1], o[i + 2]]); T0.push(o[i]); }
        if (P.length < 2) continue;
        const C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        const tot = C[C.length - 1]; if (tot < 0.5) continue;
        const v = tot / Math.max(1, T0[T0.length - 1] - tS);   // Einheiten je Zehntelsekunde (geplant)
        const proj = (x, y) => { let best = null; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0], ay = P[i - 1][1], dx = P[i][0] - ax, dy = P[i][1] - ay, L2 = dx * dx + dy * dy || 1e-9; let f = ((x - ax) * dx + (y - ay) * dy) / L2; f = Math.max(0, Math.min(1, f)); const px = ax + dx * f, py = ay + dy * f, d = Math.hypot(x - px, y - py); if (!best || d < best[1]) best = [C[i - 1] + (C[i] - C[i - 1]) * f, d]; } return best; };
        const map = [[tS, 0]]; let lastS = 0;
        while (ai < na && A[ai * 3] <= tS) ai++;
        let j = ai;
        for (; j < na && A[j * 3] < tE; j++) { const q = proj(A[j * 3 + 1], A[j * 3 + 2]); if (!q || q[1] > 6) continue; const sv = Math.max(lastS, q[0]); const tl = map[map.length - 1]; if (Math.abs(sv - tl[1]) < 0.2 && map.length > 1 && j + 1 < na && A[(j + 1) * 3] < tE) { const nq = proj(A[(j + 1) * 3 + 1], A[(j + 1) * 3 + 2]); if (nq && Math.abs(Math.max(lastS, nq[0]) - sv) < 0.2) continue; } map.push([A[j * 3], sv]); lastS = sv; }
        if (nx && tE > tS) { const q = proj(nx[2], nx[3]); if (q && q[1] < 15) { const sv = Math.max(lastS, q[0]); map.push([tE, sv]); lastS = sv; } }
        if (map.length < 2) continue;
        const tl = map[map.length - 1];
        const tAt = (sv) => { for (let i = 1; i < map.length; i++) { const a = map[i - 1], b = map[i]; if (sv <= b[1] && b[1] > a[1]) return sv <= a[1] ? a[0] : a[0] + (sv - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); } return tl[0] + (sv - tl[1]) / (v || 1e-6); };
        const at = (sv) => { for (let i = 1; i < P.length; i++) if (sv <= C[i] || i === P.length - 1) { const f = C[i] > C[i - 1] ? Math.min(1, Math.max(0, (sv - C[i - 1]) / (C[i] - C[i - 1]))) : 1; return [r1(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f), r1(P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f)]; } return [P[P.length - 1][0], P[P.length - 1][1]]; };
        const K = []; for (const [t, sv] of map.slice(1)) K.push([sv, t]); for (let i = 1; i < P.length; i++) if (C[i] > tl[1] + 0.05 || !map.some((x) => Math.abs(x[1] - C[i]) < 0.05)) K.push([C[i], tAt(C[i])]);
        K.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const out = [tS, tE, o[2], o[3]]; let lt = tS;
        for (const [sv, t] of K) { const tt = Math.max(lt, Math.round(t)); const q = at(sv); out.push(tt, q[0], q[1]); lt = tt; }
        m.o[k] = out;
      }
      // Ende jedes Befehls exakt auf den Start des nächsten legen (gleiten statt springen)
      for (let k = 0; k + 1 < m.o.length; k++) {
        const o = m.o[k], nx = m.o[k + 1], tE = nx[0];
        let at = o.length; for (let i = 4; i + 2 < o.length; i += 3) if (o[i] >= tE) { at = i; break; }
        const prev = at === 4 ? [o[2], o[3]] : [o[at - 2], o[at - 1]];
        if (Math.hypot(prev[0] - nx[2], prev[1] - nx[3]) < 0.3) continue;
        const tPrev = at === 4 ? o[0] : o[at - 3];
        o.splice(at, 0, Math.max(tPrev, tE), nx[2], nx[3]);
      }
    }
    for (const [k, w] of WV) { const [a, h] = k.split('|').map(Number); endWave(a, h, w); }
    // Wut je Marsch: Verlauf in % (nur Stützpunkte) und Kennzahlen
    //   rw = [Skills gezündet, davon in der Mitte, Wut gewonnen, Wut verloren, Rest beim Ende, Sek. bis zum 1. Skill (−1 = nie), Summe Abstände, Zahl Abstände, Grenze]
    function rage(oid) {
      const Q = RGE.get(oid); if (!Q || Q.length < 6) return null; const rg = []; let pr = 0, st = null, lc = null, first = -1, c = 0, gain = 0, lost = 0, ds = 0, dn = 0, cap = 1000, lp = null;
      const push = (t, v) => { const n = rg.length; if (n && rg[n - 2] === t) rg[n - 1] = v; else rg.push(t, v); };
      for (let i = 0; i < Q.length; i += 3) {
        const t = Q[i], r = Q[i + 1], x = Q[i + 2], p = Math.min(100, Math.round(100 * r / x)); cap = x;
        const cast = r < pr * 0.6 && pr >= 0.85 * x;
        if (r > pr) gain += r - pr; else if (r < pr && !cast) lost += pr - r;
        if (cast) { c++; if (first < 0 && st != null && t - st <= 600) first = Math.round((t - st) / 10); if (lc != null && t - lc <= 300) { ds += (t - lc) / 10; dn++; } lc = t; } else if (pr === 0 && r > 0) st = t;
        const n = rg.length; if (!n) push(t, p); else if (Math.abs(p - rg[n - 1]) >= 9 || cast) { if (lp && (cast || lp[0] - rg[n - 2] > 15)) push(lp[0], lp[1]); push(t, p); }
        pr = r; lp = [t, p];
      }
      if (lp) push(lp[0], lp[1]);
      return c || gain ? { rg, rw: [c, 0, Math.round(gain), Math.round(lost), Math.round(pr), first, Math.round(ds), dn, cap] } : null;
    }
    // Aktivität: Sekunden mit einem Gegner in Reichweite (14 Felder) und davon untätig (kein Angriff in ±30 s, keine Bewegung)
    const act_ = new Map();
    function activity() {
      const L_ = [...M.values()].filter((m) => m.pid && m.pid < 1e13 && m.o.length); const bd_ = [...B.values()];
      for (let t = 1900; t < T(tLast); t += 20) {
        const P_ = []; for (const m of L_) { if ((m.s == null ? m.o[0][0] : m.s) > t || (m.e != null && m.e <= t)) continue; let k = 0; for (let i = 0; i < m.o.length && m.o[i][0] <= t; i++) k = i; const o = m.o[k], p = posAt(o, t), q = posAt(o, t + 10); P_.push([m, p[0], p[1], Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.3]); }
        P_.sort((a, b) => a[1] - b[1]);
        for (let i = 0; i < P_.length; i++) {
          const [m, x, y, mv] = P_[i]; let near = false;
          for (let j = i + 1; !near && j < P_.length && P_[j][1] - x < 14; j++) if (P_[j][0].al !== m.al && Math.hypot(P_[j][1] - x, P_[j][2] - y) < 14) near = true;
          for (let j = i - 1; !near && j >= 0 && x - P_[j][1] < 14; j--) if (P_[j][0].al !== m.al && Math.hypot(P_[j][1] - x, P_[j][2] - y) < 14) near = true;
          if (!near || bd_.some((b) => Math.hypot(b.x - x, b.y - y) < 3)) continue;
          let n = act_.get(m.oid); if (!n) { n = [0, 0]; act_.set(m.oid, n); } n[0] += 2;
          if (!mv) { const A_ = AT.get(m.oid), s_ = Math.floor(t / 10); let hit_ = false; if (A_) for (let z = -3; z <= 3; z++) if (A_.has(s_ + z)) { hit_ = true; break; } if (!hit_) n[1] += 2; }
        }
      }
    }
    // Reihenfolge der Allianzen wie im Spiel (3115), Blau = erste
    const al = alOrder.map((id) => AL.get(id)).filter((a) => a.tag).slice(0, 2);
    const ai = (id) => al.findIndex((a) => a.id === id);
    const pl = [...PL.entries()].filter(([pid, p]) => ai(p.al) >= 0 && pid > 0 && pid < 1e13).map(([pid, p]) => [pid, p.name || String(pid), ai(p.al)]);
    const pi = new Map(pl.map((p, i) => [p[0], i]));
    const tEnd = T(tLast);
    activity(); const marches = [], lan = [];
    for (const m of M.values()) {   // Laternen (Verborgener Wachposten): Objekte mit riesiger „Spieler“-ID
      if (m.pid >= 1e13) { const p = m.o.length ? [m.o[0][2], m.o[0][3]] : m.smp.length ? [m.smp[1], m.smp[2]] : null; if (p) lan.push([m.s == null ? 0 : m.s, m.e == null ? tEnd : m.e, p[0], p[1], ai(m.al)]); }
    }
    for (const m of M.values()) {
      if (!pi.has(m.pid)) continue;
      if (!m.o.length && m.smp.length < 3) continue;
      const s = m.s == null ? (m.o.length ? m.o[0][0] : m.smp[0]) : m.s, e = m.e == null ? tEnd : m.e;
      if (m.o.length) { m.o[m.o.length - 1][1] = e; if (m.ep) m.anc.push(e, m.ep[0], m.ep[1]); const A = m.anc, idx = []; for (let i = 0; i < A.length; i += 3) idx.push(i); idx.sort((a, b) => A[a] - A[b]); m.anc = idx.flatMap((i) => [A[i], A[i + 1], A[i + 2]]); try { retime(m); } catch (er) { /* Weg bleibt wie geplant */ } }
      const row = { p: pi.get(m.pid), a: ai(m.al) >= 0 ? ai(m.al) : pl[pi.get(m.pid)][2], h: [m.h1, m.h2], tt: m.tt, mx: m.mx, s, e, d: m.d, o: m.o, tr: m.tr, dg: [Math.round(m.dg[0]), Math.round(m.dg[1])], ae: m.ae, v: m.v };
      if (m.mix) row.mix = 1; if (m.pn.length) row.pn = m.pn; if (m.mem) row.mem = m.mem.filter((x) => pi.has(x[0])).map((x) => [pi.get(x[0]), x[1], x[2], x[3]]); row._oid = m.oid;
      if (!m.o.length) row.k = m.smp;
      if (m.wv.size) row.w = [...m.wv.values()].map((x) => { x[5] = Math.round(x[5]); return x; }); row.dt = m.dt.map(Math.round); const ra = rage(m.oid); if (ra) { row.rg = ra.rg; row.rw = ra.rw; }
      if (!m.rb) { const na = act_.get(m.oid); if (na) row.na = na; }
      marches.push(row);
    }
    marches.sort((a, b) => a.s - b.s);
    // Rückmarsch nach Niederlage: neuer Marsch gleicher Spieler/Kommandant am Ort der Niederlage
    { const byP = new Map(); marches.forEach((m) => { if (!byP.has(m.p)) byP.set(m.p, []); byP.get(m.p).push(m); });
      for (const m of marches) { if (!m.d || !m.o.length) continue; const lo = m.o[m.o.length - 1], ep = [lo[lo.length - 2], lo[lo.length - 1]];
        const nx = (byP.get(m.p) || []).find((q) => q !== m && q.s >= m.e - 5 && q.s <= m.e + 50 && q.h[0] === m.h[0] && q.o.length && Math.hypot(q.o[0][2] - ep[0], q.o[0][3] - ep[1]) < 15);
        if (nx) nx.rb = 1; } }
    const mi = new Map(marches.map((m, i) => [m._oid, i])); marches.forEach((m) => { delete m._oid; });
    // Wer hat den Marsch besiegt? [[Spieler, Schaden, letzter Treffer], …] – Buffs/Debuffs von anderen: [Verursacher-Marsch, Kommandant, von, bis, Anzahl, …]
    for (const [oid, i] of mi) {
      const m = marches[i], Q = HB2.get(oid);
      if (m.d && Q) { const P_ = new Map(); for (const [a, x] of Q) { const q = M.get(a); if (!q || !pi.has(q.pid)) continue; const p = pi.get(q.pid), y = P_.get(p); if (y) { y[0] += x[0]; y[1] = Math.max(y[1], x[1]); } else P_.set(p, [x[0], x[1]]); } if (P_.size) m.by = [...P_.entries()].sort((a, b) => b[1][0] - a[1][0]).slice(0, 8).map(([p, x]) => [p, Math.round(x[0]), x[1]]); }
      const W = BU.get(oid); if (W) { const o = []; for (const [k, L_] of W) { const [a, h] = k.split('|').map(Number); if (!mi.has(a)) continue; o.push([mi.get(a), h, ...L_]); } if (o.length) m.bu = o; }
    }
    // Map-Skills: [Zeit, Team, Skill, Spieler, x, y, Art, getroffene Märsche, Zusatz]
    const alOfM = (o) => { const m = M.get(o); return m ? m.al : 0; };
    USE.sort((a, b) => a[0] - b[0]);
    const as = USE.filter((u) => ai(u[1]) >= 0).map((u) => {
      const [t, al_, sk, pid, p] = u, I = SKI[sk], kind = I ? I[4] : '?', H_ = new Set(); let xt = null, q = p;
      if (I && I[2]) { const end = t + I[3] * 10 + 30, nx = USE.find((v) => v !== u && v[1] === al_ && v[2] === sk && v[0] > t); for (const x of MS) { if (x[2] !== I[2] || x[0] < t - 5 || x[0] > end || (nx && x[0] > nx[0]) || !mi.has(x[1])) continue; if (x[3] && x[3] < t - 30) continue; const own = alOfM(x[1]) === al_; if (kind === 'own' ? own : kind === 'foe' ? !own : true) H_.add(mi.get(x[1])); } }
      if (sk === 49) { const d = DSI.find((x) => x[0] >= t && x[0] - t <= 60); if (d) { q = [d[1], d[2]]; for (const [o, i] of mi) { const m = marches[i]; if (m.s > d[0] || m.e < d[0] || m.rb || !m.o.length || alOfM(o) === al_) continue; let k = 0; for (let z = 0; z < m.o.length && m.o[z][0] <= d[0]; z++) k = z; const w = posAt(m.o[k], d[0]); if (Math.hypot(w[0] - d[1], w[1] - d[2]) <= 8) H_.add(i); } } }
      if (sk === 52 && H_.size) {   // 60 s Wirkung: [Schaden mit Skill, kassiert, besiegt, Märsche ohne Skill im Kampf, deren Schaden]
        const s0 = Math.floor(t / 10); xt = [0, 0, 0, 0, 0]; for (const [o, i] of mi) { if (alOfM(o) !== al_) continue; const S_ = SEC.get(o), h_ = H_.has(i); let q0 = 0, q1 = 0; if (S_) for (let z = 0; z < 60; z++) { const v = S_.get(s0 + z); if (v) { q0 += v[0]; q1 += v[1]; } } if (h_) { xt[0] += q0; xt[1] += q1; if (marches[i].d && marches[i].e >= t && marches[i].e <= t + 600) xt[2]++; } else if (q0) { xt[3]++; xt[4] += q0; } } xt = xt.map(Math.round);
      }
      return [t, ai(al_), sk, pi.has(pid) ? pi.get(pid) : -1, q ? r1(q[0]) : null, q ? r1(q[1]) : null, kind, [...H_].sort((a, b) => a - b), xt];
    });
    // Energie je Team: [Zeit, Energie, nächster Skill gratis]; Plätze: [Zeit, Team, Skill, Ladungen, bereit um]
    const en = [0, 1].map((i) => { const o = []; let l = null; for (const e of ENG) { if (ai(e[1]) !== i) continue; if (l && l[0] === e[0]) { o.length -= 3; } o.push(e[0], e[2], e[3]); l = e; } return o; });
    const cds = CDS.filter((c) => ai(c[1]) >= 0).map((c) => [c[0], ai(c[1]), c[2], c[3], c[4]]);
    const dtp = [...DT.entries()].filter(([p]) => pi.has(p)).map(([p, x]) => [pi.get(p), ...x.map(Math.round)]);
    // Rallys: [Aufruf, Start (−1 = abgebrochen), Leader, Team, Gebäude (−1 = freies Feld), Marsch, Ergebnis, Ende, Ziel-x, Ziel-y, Stadt-x, Stadt-y]
    const bIdx = new Map([...B.entries()].map(([o, b]) => [o, b.i])), ownAt = (i, t) => { let a = -1; for (const x of bo) if (x[1] === i && x[0] <= t) a = x[2]; return a; };
    const ry = [...RY.values()].filter((r) => pi.has(r.pid) && r.p).sort((a, b) => a.t - b.t).map((r) => {
      let b = bIdx.has(r.tb) ? bIdx.get(r.tb) : -1; if (b < 0) for (const q of B.values()) if (Math.hypot(q.x - r.p[0], q.y - r.p[1]) < 8) b = q.i;
      const k = r.oid && mi.has(r.oid) ? mi.get(r.oid) : -1, m = k >= 0 ? marches[k] : null; let res = 'weg', end = r.x == null ? r.te : r.x;
      if (r.go == null) res = 'abbr';
      else if (b >= 0) { const o0 = ownAt(b, r.go); const chg = bo.find((x) => x[1] === b && x[0] >= r.go && x[0] <= end + 60 && x[2] === r.al); res = o0 === r.al ? 'hilfe' : chg ? 'erobert' : m && m.d ? 'verl' : 'weg'; if (chg) end = Math.max(end, chg[0]); }
      else if (m && m.d) res = 'verl';
      if (res === 'weg' && m && m.tr.length >= 4 && m.tr[m.tr.length - 1] < 0.15 * m.tr[1]) res = 'verl';   // kam fast leer zurück = gescheitert
      if (m) m.ry = 1;
      return [r.t, r.go == null ? -1 : r.go, pi.get(r.pid), ai(r.al), b, k, res, end, r.p[0], r.p[1], r.c ? r.c[0] : 0, r.c ? r.c[1] : 0];
    });
    // Kill-Feed: [Zeit, Opfer, x, y, [Beteiligte]] – Rückmarsch startet am Ort der Niederlage
    const kf = []; for (const [t, oid, L_] of KF) { const m = M.get(oid); if (!m || !pi.has(m.pid)) continue; const va = pi.get(m.pid), K = [...new Set(L_)].filter((x) => pi.has(x)).map((x) => pi.get(x)).filter((x) => pl[x][2] !== pl[va][2]); if (!K.length) continue; const q = m.o.length ? [m.o[0][2], m.o[0][3]] : m.smp.length ? [m.smp[1], m.smp[2]] : [0, 0]; kf.push([t, va, q[0], q[1], K]); }
    kf.sort((a, b) => a[0] - b[0]);
    const prof = {}; for (const [pid, Q] of PROF) if (pi.has(pid)) prof[pi.get(pid)] = [...Q.entries()].map(([h, x]) => [h, ...x]);
    for (const [a, Q] of BM) for (const [tg, x] of Q) if (x[1] - x[0] >= 10) bmOut.push([a, tg, x[0], x[1]]);
    const oi = (o) => (mi.has(o) ? mi.get(o) : bIdx.has(o) ? -1 - bIdx.get(o) : null);
    const bm = []; for (const [a, tg, s, e] of bmOut.sort((x, y) => x[2] - y[2])) { const i = oi(a), j = oi(tg); if (i == null || j == null) continue; bm.push(i, j, s, e); }
    const skd = [...SKD.entries()].map(([k, z]) => { const [a, h] = k.split('|').map(Number); return [ai(a), h, z[0], z[1], Math.round(z[2]), z[3]]; }).filter((x) => x[0] >= 0);
    const gd = [...B.values()].sort((a, b) => a.i - b.i).map((b) => (b.gd || []).map(([t, L_]) => [t, L_.filter((x) => pi.has(x[0])).map((x) => [pi.get(x[0]), x[1], x[2], x[3], x[4]])]));
    const bl = [...B.values()].sort((a, b) => a.i - b.i).map((b) => [b.cfg, b.x, b.y]);
    const boo = bo.map(([t, i, own]) => [t, i, own ? ai(own) : -1]);
    const ht = [...HT.entries()].map(([k, n]) => { const [tb, gx, gy] = k.split('|').map(Number); return [tb * 20, gx * 8, gy * 8, n]; }).sort((a, b) => a[0] - b[0]);
    const evo = ev.map((e) => { const x = e.slice(); const tp_ = x[1] === 'tp' || x[1] === 'tph'; if (tp_ || x[1] === 'sk' && x[4]) { const id = tp_ ? x[2] : x[4]; x[tp_ ? 2 : 4] = pi.has(id) ? pi.get(id) : -1; } if (['fb', 'occ', 'chg', 'ark1', 'ark2', 'sk', 'bossk'].includes(x[1])) x[2] = ai(x[2]); if (x[1] === 'bossk') x[4] = pi.has(x[4]) ? pi.get(x[4]) : -1; return x; }).sort((a, b) => a[0] - b[0]);
    const sco = []; const cur = [0, 0]; for (const [t, id, s] of sc) { const i = ai(id); if (i < 0) continue; cur[i] = s; sco.push([t, cur[0], cur[1]]); }
    const klo = []; const ck = [0, 0]; let lt = -99; for (const [t, id, v] of kl) { const i = ai(id); if (i < 0) continue; ck[i] = v; if (klo.length && t - lt < 10) klo[klo.length - 1] = [lt, ck[0], ck[1]]; else { klo.push([t, ck[0], ck[1]]); lt = t; } }
    const cto = ct.filter((c) => pi.has(c[0])).map((c) => [pi.get(c[0]), c[1], c[2], c[3]]);
    if (fin) { fin.al = fin.al.map((a) => Object.assign(a, { i: ai(a.id) })).filter((a) => a.i >= 0); fin.pl = fin.pl.map((r) => [pi.has(r[0]) ? pi.get(r[0]) : -1, ai(r[1]), ...r.slice(2)]).filter((r) => r[0] >= 0); fin.mvp = pi.has(fin.mvp) ? pi.get(fin.mvp) : -1; }
    // Ressourcen, Sammeln, Garnison, Schaden, Quellen, Späher, Skill-Objekte
    const rso = []; const gat = [];
    for (const r of RS.values()) { const i = rso.length; rso.push([r.lvl, r.x, r.y, r.t0, r.t1 == null ? tEnd : r.t1, r.mx || 0]); for (const g of r.g) { if (!pi.has(g[1])) continue; gat.push([g[0], i, pi.get(g[1]), g[2], g[3]]); } }
    gat.sort((a, b) => a[0] - b[0]);
    const dmo = []; for (const [pid, D] of DMG) { if (!pi.has(pid)) continue; const L_ = [...D.entries()].sort((a, b) => a[0] - b[0]); let o = 0, i_ = 0; const row = [pi.get(pid)]; for (const [bk, [a, b]] of L_) { o += a; i_ += b; row.push(bk * 100, Math.round(o), Math.round(i_)); } dmo.push(row); }
    const scso = scs.map(([t, id, a, b, c]) => [t, ai(id), a, b, c]).filter((x) => x[1] >= 0);
    const sco_ = [...SCO.values()].map((s) => ({ a: ai(s.al), p: pi.has(s.pid) ? pi.get(s.pid) : -1, k: s.k, e: s.t1 == null ? s.k[s.k.length - 3] + 50 : s.t1 }));
    const sko = [...SKO.values()].map((s) => [s.t0, s.t1 == null ? s.t0 + 70 : s.t1, s.x, s.y, ai(s.al)]);
    say(L(`🎬 Replay fertig: ${marches.length} Märsche, ${evo.length} Ereignisse`, `🎬 Replay ready: ${marches.length} marches, ${evo.length} events`));
    return { v: VERSION, id: matchId, t0, start: mStart || t0, end: mEnd || (t0 + 3600000), dur: tEnd, al, pl, bd: bl, bo: boo, ct: cto, m: marches, sc: sco, kl: klo, ev: evo, ht, fin, n: nMsg, rs: rso, gat, gr, dmg: dmo, scs: scso, scout: sco_, sko, lan, ry, kf, prof, bm, skd, gd, en, cds, as, dtp };
  }

  // ======================================================================
  //  Speichern / Laden (Supabase: Bucket „aoo-replays“, Tabelle „aoo_replays“)
  // ======================================================================
  const BUCKET = 'aoo-replays', TABLE = 'aoo_replays';
  async function gzip(obj) { return new Response(new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('gzip'))).blob(); }
  async function gunzip(blob) { return JSON.parse(await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()); }
  const pathOf = (kd, mid) => `${kd}/${mid}.json.gz`;
  // Kurzwerte je Spieler für „Alle Matches“: Name, Team, Punkte, Kills, Schwerverwundete, Teleports, Gesammelt, Arche
  function fpOf(d) { const F = d.fin; if (!F || !F.pl) return []; const g = new Map(); for (const x of d.gat || []) if (x[4] === 1) g.set(x[2], (g.get(x[2]) || 0) + x[3]); return F.pl.filter((r) => d.pl[r[0]]).map((r) => [d.pl[r[0]][1], d.pl[r[0]][2], r[2] || 0, r[3] || 0, r[4] || 0, r[7] || 0, Math.round(g.get(r[0]) || 0), r[6] || 0, d.pl[r[0]][0]]); }
  // ======================================================================
  //  Auswertungen aus den Rohdaten (auch für „Alle Matches“): Effektivität, Energie, Leadership
  // ======================================================================
  // Je Spieler: Skills, Wut-Nutzung, Flächen-Treffer, Aktivität, Kampf-Tausch, Gesamt (Durchschnitt der vorhandenen Werte)
  function effOf(d) {
    const X_ = d.pl.map(() => ({ c: 0, gain: 0, lost: 0, rest: 0, near: 0, idle: 0, h: 0, mx: 0, wv: 0, full: 0, ex: 0, fs: 0, fn: 0, ds: 0, dn: 0, n: 0, end: 0 })), E = new Map(); let any = false;
    for (const m of d.m) for (const w of m.w || []) { const q = AOE_MAX[w[0]]; if (!q) continue; const k = w[0] + '|' + w[1]; let e = E.get(k); if (!e) { e = [0, 0]; E.set(k, e); } e[0] += w[3]; e[1] += w[2] * q; }
    for (const m of d.m) { const x = X_[m.p]; if (!x) continue;
      if (m.rw) { any = true; const r = m.rw; x.n++; x.c += r[0]; x.gain += r[2]; x.lost += r[3]; x.rest += r[4]; if (r[5] >= 0) { x.fs += r[5]; x.fn++; } x.ds += r[6]; x.dn += r[7]; if (m.d) x.end += r[4]; }
      if (m.na) { x.near += m.na[0]; x.idle += m.na[1]; }
      for (const w of m.w || []) { const q = AOE_MAX[w[0]]; if (!q) continue; const e = E.get(w[0] + '|' + w[1]); x.h += w[3]; x.mx += w[2] * q; x.wv += w[2]; x.full += w[4]; x.ex += w[2] * q * e[0] / Math.max(1, e[1]); } }
    if (!any) return null; const F = new Map(((d.fin && d.fin.pl) || []).map((r) => [r[0], r]));
    return X_.map((x, i) => { const f = F.get(i) || []; x.aoe = x.wv >= 10 ? x.h / x.mx : null; x.plus = x.wv >= 10 ? (x.h - x.ex) / x.mx : null; x.use = x.gain > 0 ? Math.max(0, 1 - (x.lost + x.rest) / x.gain) : null; x.act = x.near >= 60 ? 1 - x.idle / x.near : null; x.tr = f[3] + f[4] > 0 ? f[3] / (f[3] + f[4]) : null; const V = [x.aoe, x.use, x.act, x.tr].filter((v) => v != null); x.all = V.length >= 3 && x.c >= 30 ? V.reduce((a, b) => a + b, 0) / V.length : null; return x; });
  }
  // Aufhol-Bonus: ab 5.000 Punkten Rückstand lädt die Energie schneller (Punkte Führender ÷ eigene, auf 0,1 abgerundet, höchstens ×2)
  const bonusOf = (own, opp) => (opp - own >= 5000 ? Math.max(1, Math.min(2, Math.floor(opp / Math.max(1, own) * 10 + 1e-9) / 10)) : 1);
  const EMAX = 200, ERATE = 0.15;
  function energyOf(d) {   // je Team: gewonnen, verschenkt (Leiste voll), Sekunden mit Aufhol-Bonus, Zahl Energetic, ausgegeben
    const sc = d.sc || []; let k = 0; const sAt = (t) => { while (k + 1 < sc.length && sc[k + 1][0] <= t) k++; return sc.length && sc[k][0] <= t ? [sc[k][1], sc[k][2]] : [0, 0]; };
    return [0, 1].map((a) => { const e = (d.en || [])[a] || []; if (e.length < 6) return null; k = 0; const U = (d.as || []).filter((u) => u[1] === a && u[2] === 86).map((u) => u[0]); let waste = 0, bon = 0; const end = d.dur;
      const full = []; for (let i = 0; i < e.length; i += 3) if (e[i + 1] >= 199.9) full.push([e[i], i + 3 < e.length ? e[i + 3] : end]);
      let fi = 0; for (let t = 1800; t < end; t += 10) { const s = sAt(t), b = bonusOf(s[a], s[1 - a]); if (b > 1) bon++; while (fi < full.length && full[fi][1] <= t) fi++; if (fi < full.length && full[fi][0] <= t) waste += ERATE * b * (U.some((u) => u <= t && t < u + 3000) ? 2.5 : 1); }
      const L_ = (d.as || []).filter((u) => u[1] === a); let sp_ = 0; for (const u of L_) { const I = SKI[u[2]]; if (I && I[0] && !(freeAt(e, u[0]))) sp_ += I[0]; }
      return { waste: Math.round(waste), bon, n: U.length, sp: sp_, full: Math.round(full.reduce((z, x) => z + x[1] - x[0], 0) / 10) }; });
  }
  const freeAt = (e, t) => { let f = 0; for (let i = 0; i < e.length && e[i] < t - 5; i += 3) f = e[i + 2]; return f; };
  // Kurzwerte für die gespeicherte Liste (Spieler-Effektivität, Leadership-Treffer, Team-Energie)
  function mx6(d) {
    const X_ = effOf(d); if (!X_) return {}; const r3 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);
    return { fx: X_.map((x, i) => [d.pl[i][0], d.pl[i][1], d.pl[i][2], x.c, r3(x.aoe), r3(x.use), r3(x.act), r3(x.tr), r3(x.all), x.wv]).filter((x) => x[3] > 0), ld: (d.as || []).filter((u) => u[3] >= 0 && u[2] !== 53).map((u) => [d.pl[u[3]][0], d.pl[u[3]][1], u[1], u[2], u[7].length]), em: energyOf(d).map((x) => (x ? [x.waste, x.bon, x.n, x.sp, x.full] : null)) };
  }
  async function importFiles(files, ctx) {
    const sb = ctx.db, kd = +ctx.kd, say = ctx.say || (() => {});
    if (!sb || !kd) throw new Error(L('Nicht angemeldet oder kein Kingdom.', 'Not signed in or no kingdom.'));
    const data = await build(files, say);
    say(L('🎬 Replay wird gespeichert …', '🎬 Saving replay …'));
    const blob = await gzip(data);
    const up = await sb.storage.from(BUCKET).upload(pathOf(kd, data.id), blob, { upsert: true, contentType: 'application/gzip' });
    if (up.error) throw new Error(storeErr(up.error));
    const fa = (data.fin && data.fin.al) || [];
    const meta = { al: data.al.map((a) => ({ tag: a.tag, name: a.name, kd: a.kd })), score: data.al.map((a, i) => { const f = fa.find((x) => x.i === i); return f ? f.tot : (data.sc.length ? data.sc[data.sc.length - 1][1 + i] : 0); }), dur: data.dur, nm: data.m.length, v: data.v, fp: fpOf(data), ...mx6(data) };
    let me = null; try { me = (await sb.auth.getUser()).data.user.id; } catch (e) { /* egal */ }
    const row = { id: kd + '_' + data.id, kingdom: kd, match_id: String(data.id), title: data.al.map((a) => a.tag).join(' vs '), played_at: new Date(data.start).toISOString(), size: blob.size, meta, created_by: me };
    const q = await sb.from(TABLE).upsert(row);
    if (q.error) throw new Error(storeErr(q.error));
    say(L('🎬 Replay gespeichert: ', '🎬 Replay saved: ') + row.title);
    return row;
  }
  function storeErr(e) {
    const m = String((e && e.message) || e);
    if (/marks/i.test(m) && /column/i.test(m)) return L('Für die TP-Markierungen fehlt noch die Spalte „marks“ – bitte das neue SQL aus dem Chat ausführen.', 'The column “marks” is missing – please run the new SQL from the chat.');
    if (/aoo_replays|42P01|does not exist|schema cache|Bucket not found|bucket/i.test(m)) return L('Der Replay-Speicher fehlt noch in Supabase – bitte das SQL aus dem Chat ausführen.', 'The replay storage is missing in Supabase – please run the SQL from the chat.');
    if (/row-level security|policy|permission|Unauthorized|403/i.test(m)) return L('Keine Berechtigung (nur Admin / Ark-Leader dieses Kingdoms dürfen das).', 'No permission (only admin / Ark leader of this kingdom).');
    return m;
  }

  // ======================================================================
  //  Kartengeometrie (gleich wie aoo-analyze.js: Spiel ↔ Kartenbild, Lanes, Mitte)
  // ======================================================================
  const HG = [[4.205054439062464, 0.5506444935402602, -3999.361903333898], [-0.06000485239527815, -2.732351029163673, 3803.179075887351], [1.4878937072193362e-05, 0.00042552450758287703, 1.0]];
  const g2i = (x, y) => { const w = HG[2][0] * x + HG[2][1] * y + HG[2][2]; return [(HG[0][0] * x + HG[0][1] * y + HG[0][2]) / w, (HG[1][0] * x + HG[1][1] * y + HG[1][2]) / w]; };
  const IHG = (() => { const m = HG, a = m[0][0], b = m[0][1], c = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2], g = m[2][0], h = m[2][1], i = m[2][2];
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]]; })();
  const i2g = (x, y) => { const m = IHG, w = m[2][0] * x + m[2][1] * y + m[2][2]; return [(m[0][0] * x + m[0][1] * y + m[0][2]) / w, (m[1][0] * x + m[1][1] * y + m[1][2]) / w]; };
  const LSEG = [[[850, 143], [1370, 523]], [[550, 183], [1262, 696]], [[284, 323], [997, 883]], [[174, 483], [663, 938]]];
  const LINES = LSEG.map(([a, b]) => ({ x: a[0], y: a[1], k: (b[1] - a[1]) / (b[0] - a[0]) }));
  const ZN = ['', 'TD', 'TC', 'M', 'TB', 'TA'];
  const laneOf = (x, y) => { const [ix, iy] = g2i(x, y); return 1 + LINES.filter((Ln) => iy > Ln.y + Ln.k * (ix - Ln.x)).length; };
  const BOX0 = { s0: 2065, s1: 2220, d0: -100, d1: 115 };
  const WALLS = [[[1002.2, 1074.6], [1088.3, 998.8]], [[1075.0, 1118.2], [1158.3, 1049.3]]];   // die 2 Mauern in der Mitte

  // ======================================================================
  //  Hilfen
  // ======================================================================
  const COL = [{ c: '#2563eb', d: '#1e3a8a', l: '#93c5fd', t: '#1d4ed8', bg: 'rgba(59,130,246,.40)' }, { c: '#dc2626', d: '#7f1d1d', l: '#fca5a5', t: '#b91c1c', bg: 'rgba(220,38,38,.24)' }];
  const NEU = { c: '#78716c', d: '#44403c', l: '#cbd5e1', t: '#57534e', bg: 'rgba(87,83,78,.10)' };
  const col = (i) => (i === 0 || i === 1 ? COL[i] : NEU);
  const RSC = ['#65a30d', '#65a30d', '#eab308', '#ea580c'];   // Ressourcen-Stufe 1/2/3
  const TICON = ['🛡️', '🐎', '🏹', '🪨'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtN = (n) => (n == null ? '–' : Math.round(n).toLocaleString(EN() ? 'en-US' : 'de-DE'));
  const fmtK = (n) => { n = n || 0; return n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', EN() ? '.' : ',') + (EN() ? 'M' : ' Mio.') : n >= 1e4 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); };
  const mmss = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  function lastIdx(arr, t, key) { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const md = (lo + hi) >> 1; if ((key ? arr[md][key] : arr[md][0]) <= t) { r = md; lo = md + 1; } else hi = md - 1; } return r; }
  function flatAt(a, step, t, off) { let lo = 0, hi = Math.floor((a.length - off) / step) - 1, r = -1; while (lo <= hi) { const md = (lo + hi) >> 1; if (a[off + md * step] <= t) { r = md; lo = md + 1; } else hi = md - 1; } return r; }
  function trAt(tr, t) { if (!tr || !tr.length) return 0; const k = flatAt(tr, 2, t, 0); return tr[Math.max(0, k) * 2 + 1]; }
  function oPos(o, t) {
    if (t <= o[0] || o.length < 5) return [o[2], o[3]];
    for (let i = 4; i + 2 < o.length; i += 3) { const tp = i === 4 ? o[0] : o[i - 3], xp = o[i - 2], yp = o[i - 1]; if (t <= o[i]) { const f = o[i] > tp ? (t - tp) / (o[i] - tp) : 1; return [xp + (o[i + 1] - xp) * f, yp + (o[i + 2] - yp) * f]; } }
    return [o[o.length - 2], o[o.length - 1]];
  }
  function mPos(m, t) {
    if (m.o && m.o.length) return oPos(m.o[Math.max(0, lastIdx(m.o, t))], t);
    const k = m.k || []; if (k.length < 3) return null;
    if (t <= k[0]) return [k[1], k[2]];
    for (let i = 3; i + 2 < k.length; i += 3) if (t <= k[i]) { const f = (t - k[i - 3]) / ((k[i] - k[i - 3]) || 1); return [k[i - 2] + (k[i + 1] - k[i - 2]) * f, k[i - 1] + (k[i + 2] - k[i - 1]) * f]; }
    return [k[k.length - 2], k[k.length - 1]];
  }
  function mRoute(m, t) { if (!m.o || !m.o.length) return null; const o = m.o[Math.max(0, lastIdx(m.o, t))], out = []; for (let i = 4; i + 2 < o.length; i += 3) if (o[i] > t) out.push([o[i + 1], o[i + 2]]); return out.length ? out : null; }
  const OPT_KEY = 'aoo_live_opt2';
  const OPT0 = { ln: 'all', mar: true, nm: false, tp: true, rs: true, heat: true, hm: false, arr: true, tr: false, plan: false, mid: true, idle: false, wall: true, focus: false, kf: true, beam: true, ral: true, pin: true, mini: true, race: false, ob: false, ban: true, skb: true, bl: false, ryl: false, arkb: false, flip: false, ah: false, osz: 1, oal: 0.84, msz: 1, q: 'auto', enb: true, asm: true, rgb: true };
  const OPTF_KEY = 'aoo_live_optfs';
  const loadFs = () => { let x = {}; try { x = JSON.parse(localStorage.getItem(OPTF_KEY) || '{}'); } catch (e) { /* egal */ } return Object.assign({}, OPT0, { ob: true, race: true, bl: true, arkb: true, ryl: true }, x); };
  const loadOpt = () => { try { return Object.assign({}, OPT0, JSON.parse(localStorage.getItem(OPT_KEY) || '{}')); } catch (e) { return Object.assign({}, OPT0); } };
  const saveOpt = (o) => { try { localStorage.setItem(OPT_KEY, JSON.stringify(o)); } catch (e) { /* egal */ } };
  let cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    const s = document.createElement('style');
    s.textContent = `.alv-chip[aria-pressed="true"]{background:#f5c542;color:#07090f;border-color:#f5c542}
      .alv-tick:hover{background:rgba(245,197,66,.08)}
      .alv-th{cursor:pointer;user-select:none}.alv-th:hover{color:#fde68a}
      .alv-tip{position:absolute;pointer-events:none;z-index:5;max-width:16rem;background:rgba(7,9,15,.92);border:1px solid #2e3a55;border-radius:.5rem;padding:.3rem .5rem;font-size:11px;color:#e2e8f0;line-height:1.35}
      .aoo-live.alv-kino{position:fixed;inset:0;z-index:9999;width:100vw;height:100vh;height:100dvh;overflow:hidden;padding:0;border:0;border-radius:0;background:#07090f;display:flex;flex-direction:column}
      .aoo-live.alv-kino>*{display:none;margin:0!important}
      .aoo-live.alv-kino>.alv-main{display:block;flex:1 1 auto;min-height:0;height:auto}
      .aoo-live.alv-kino .alv-side{display:none}
      .aoo-live.alv-kino .alv-mapwrap{height:100%!important;aspect-ratio:auto!important;min-height:0!important;border:0;border-radius:0}
      .aoo-live.alv-kino>.alv-ctl{display:flex;padding:6px 10px;background:#0b0f1a;border-top:1px solid #1e293b}
      .aoo-live.alv-kino .alv-nokino{display:none}
      .aoo-live:not(.alv-kino) .alv-onlykino{display:none}
      .aoo-live.alv-kino.alv-dr>.alv-main{display:grid;grid-template-columns:minmax(0,1fr) 22rem;gap:0}
      .aoo-live.alv-kino.alv-dr .alv-side{display:flex;max-height:none;height:100%;overflow:hidden;padding:8px;background:#0b0f1a;border-left:1px solid #1e293b}
      .aoo-live.alv-kino.alv-ds>[data-alv-stats]{display:block;flex:0 0 auto;max-height:42vh;overflow:auto;background:#0b0f1a;border-top:1px solid #1e293b}
      .aoo-live.alv-kino.alv-dt>.alv-spw{display:block;flex:0 0 auto;background:#0b0f1a}
      .aoo-live.alv-kino.alv-hide>.alv-ctl{display:none}.aoo-live.alv-kino.alv-hide{cursor:none}
      .alv-menu{position:absolute;left:8px;bottom:8px;z-index:20;width:min(23rem,calc(100% - 16px));max-height:calc(100% - 16px);overflow:auto;padding:10px;border-radius:12px;background:rgba(7,9,15,.95);border:1px solid #2e3a55;font-size:11px;color:#e2e8f0;overscroll-behavior:contain}
      @media (max-width:900px){.aoo-live.alv-kino.alv-dr>.alv-main{grid-template-columns:minmax(0,1fr) minmax(0,46%)}}
      @media (max-width:640px){.aoo-live.alv-kino [data-alv-spd="0.5"],.aoo-live.alv-kino [data-alv-spd="8"],.aoo-live.alv-kino [data-alv-spd="16"],.aoo-live.alv-kino [data-alv-hl]{display:none}}
      .alv-go{background:linear-gradient(135deg,#f5c542,#c8941c);color:#07090f;border-color:#f5c542;font-weight:700}`;
    document.head.appendChild(s);
  }
  // Symbole (icons/aoo/*.png) – fehlt eins, wird ein eigenes Ersatz-Symbol gezeichnet
  const ICON = {}; let iconBase = '/icons/aoo/';
  function icon(k) { let im = ICON[k]; if (!im) { im = new Image(); im.decoding = 'async'; im.src = iconBase + k + '.png'; ICON[k] = im; } return im.complete && im.naturalWidth ? im : null; }
  ['inf', 'cav', 'arc', 'sie', 'mix', 'gar', 'ark'].forEach((k) => { try { icon(k); } catch (e) { /* egal */ } });
  const BG = '#d6c29b';
  let SAND = null;
  function sandTile() {
    if (SAND) return SAND;
    const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d');
    g.fillStyle = '#d8c39a'; g.fillRect(0, 0, 220, 220);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '190,165,120' : '232,214,175'},${(0.18 + rnd() * 0.22).toFixed(2)})`; g.beginPath(); g.ellipse(rnd() * 220, rnd() * 220, 18 + rnd() * 40, 8 + rnd() * 18, rnd() * 3, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '120,95,60' : '250,240,215'},${(0.12 + rnd() * 0.25).toFixed(2)})`; g.fillRect(rnd() * 220, rnd() * 220, 1 + rnd(), 1 + rnd()); }
    SAND = c; return c;
  }

  // ======================================================================
  //  Viewer
  // ======================================================================
  function viewer(R, CTX) {
    injectCss(); CTX = CTX || {};
    const de = !EN();
    R.rs = R.rs || []; R.gat = R.gat || []; R.gr = R.gr || []; R.dmg = R.dmg || []; R.scs = R.scs || []; R.scout = R.scout || []; R.sko = R.sko || []; R.kl = R.kl || []; R.ry = R.ry || []; R.kf = R.kf || []; R.prof = R.prof || {}; R.bm = R.bm || []; R.skd = R.skd || []; R.gd = R.gd || [];
    const dur = R.dur, clockEnd = (R.end - R.t0) / 100;
    const O = loadOpt(); let OX = loadFs();   // O = gerade aktive Auswahl, OX = die der anderen Ansicht (Vollbild ↔ normal)
    const saveO = () => { if (S.kino) { try { localStorage.setItem(OPTF_KEY, JSON.stringify(O)); } catch (e) { /* egal */ } } else saveOpt(O); };
    const DZ = de ? ',' : '.'; let hudAt = 0;
    const S = { t: 0, play: false, spd: 4, sel: null, team: -1, pl: -1, cat: 'all', view: { k: 1, x: 0, y: 0 }, flash: null, sort: [2, -1], lastEvN: -1, lastSel: '', tabStat: 'end', rec: null, marks: Object.assign({ tp: {} }, CTX.marks || {}), lastT: null, lastNow: 0 };
    if (!S.marks.tp) S.marks.tp = {};
    // ---- Vorbereitung
    const bOwn = R.bd.map(() => []); for (const [t, i, a] of R.bo) if (bOwn[i]) bOwn[i].push([t, a]);
    const ownerAt = (i, t) => { const L_ = bOwn[i]; const k = lastIdx(L_, t); return k < 0 ? -1 : L_[k][1]; };
    const bGar = R.bd.map(() => []); for (const [t, i, n] of R.gr) if (bGar[i]) bGar[i].push([t, n]);
    const garAt = (i, t) => { const L_ = bGar[i]; const k = lastIdx(L_, t); return k < 0 ? 0 : L_[k][1]; };
    const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/, plName = (i) => (R.pl[i] ? (RTL.test(R.pl[i][1]) ? '\u2068' + R.pl[i][1] + '\u2069' : R.pl[i][1]) : '?'), plTeam = (i) => (R.pl[i] ? R.pl[i][2] : -1);
    const nameIdx = new Map(R.pl.map((p, i) => [p[1], i]));
    const evOf = (k) => R.ev.filter((e) => e[1] === k);
    const ph1 = (evOf('ph').find((e) => e[2] === 1) || [1800])[0], ph2 = (evOf('ph').find((e) => e[2] === 2) || [null])[0];
    const tps = evOf('tp');
    const skEv = R.ev.filter((e) => e[1] === 'sk');
    const defeated = R.m.filter((m) => m.d).sort((a, b) => a.e - b.e);
    // Arche: Träger-Marsch je Aufnahme
    const ark = [], arkDrop = new Map(); { let cur = null; const stop_ = (t, dl) => { if (cur) { const a = [cur[0], t, cur[3], cur[2]]; a.dl = !!dl; ark.push(a); } cur = null; }; for (const e of R.ev) { if (e[1] === 'ark1') { stop_(e[0]); cur = e; } else if (e[1] === 'ark2') stop_(e[0], true); else if (e[1] === 'flag1' && cur) { arkDrop.set(e, cur); stop_(e[0]); } } stop_(dur); }
    for (const a of ark) { const pi = nameIdx.has(a[2]) ? nameIdx.get(a[2]) : -1; a.push(pi); let best = null, bd = 1e9, at_ = [1077, 1077]; const pv = ark[ark.indexOf(a) - 1]; if (pv && !pv.dl && pv[5]) at_ = mPos(pv[5], Math.min(pv[1], pv[5].e)) || at_; for (const m of R.m) { if (m.p !== pi || m.s > a[0] + 20 || m.e < a[0]) continue; const p = mPos(m, Math.max(m.s, a[0])); if (!p) continue; const d = Math.hypot(p[0] - at_[0], p[1] - at_[1]) + (m.e < a[1] - 50 ? 500 : 0) - (a.dl && Math.abs(m.e - a[1]) <= 30 ? 40 : 0); if (d < bd) { bd = d; best = m; } } a.push(best); }
    const arkB = R.bd.findIndex((b) => b[0] === 48), arkPos = arkB >= 0 ? [R.bd[arkB][1], R.bd[arkB][2]] : [1077.1, 1077.1];
    const arkSpawn = R.ev.filter((e) => e[1] === 'flag1' && !arkDrop.has(e)).map((e) => e[0]);
    const arkAtCenter = (t) => arkSpawn.some((f) => { if (t < f) return false; const pk = ark.find((a) => a[0] >= f - 5); return !pk || t < pk[0]; });
    // Arche liegt am Boden (nach dem Fallenlassen): dort, wo der letzte Träger war
    const arkGround = []; for (const [e] of arkDrop) { const a = ark.find((x) => x[1] === e[0] && x[5]), nx = R.ev.find((x) => x[0] >= e[0] && (x[1] === 'ark1' || x[1] === 'flag1' && x !== e)), p = a && mPos(a[5], Math.min(e[0], a[5].e)); if (p) arkGround.push([e[0], nx ? nx[0] : dur, p[0], p[1]]); }
    const arkLie = (t) => { if (arkAtCenter(t)) return arkPos; const g = arkGround.find((x) => x[0] <= t && t < x[1]); return g ? [g[2], g[3]] : null; };
    // Punkte/Min. aus Gebäuden: zählt erst ab voller Eroberung; Nomarch +30 % (5 Min.), besiegter Anubis +15 % (4 Min.), zweiter innerhalb von 4 Min. +25 %
    const bFull = R.bd.map(() => []); for (const e of R.ev) if ((e[1] === 'occ' || e[1] === 'chg') && bFull[e[3]]) { const L_ = bFull[e[3]], l = L_[L_.length - 1]; if (e[1] === 'occ') { if (!l || l[1] !== e[2]) L_.push([e[0], e[2]]); } else if (l && l[1] !== e[2] && l[1] >= 0) L_.push([e[0], -1]); }
    const fullAt = (i, t) => { const L_ = bFull[i]; let o = -1; for (const x of L_) { if (x[0] > t) break; o = x[1]; } return o; };
    const nomAt = (a, t) => (R.as || []).some((u) => u[2] === 109 && u[1] === a && u[0] <= t && t < u[0] + 3000);
    const BKs = [0, 1].map((a) => R.ev.filter((e) => e[1] === 'bossk' && e[2] === a).map((e) => e[0]));
    const bossAt = (a, t) => { const K = BKs[a] || [], l = K.filter((x) => x <= t).pop(); if (l == null || t >= l + 2400) return 0; return K.some((x) => x < l && l - x <= 2400) ? 0.25 : 0.15; };
    const boostAt = (a, t) => (nomAt(a, t) ? 0.3 : 0) + bossAt(a, t);
    const baseRate = (t) => { const r = [0, 0]; R.bd.forEach((b, i) => { const o = fullAt(i, t); if (o === 0 || o === 1) r[o] += BLD[b[0]] ? BLD[b[0]][2] : 0; }); return r; };
    const ptsRate = (t) => baseRate(t).map((v, a) => Math.round(v * (1 + boostAt(a, t))));
    const pairs = (() => { const P = new Map(); for (const m of R.m) { if (!m.h[0]) continue; const k = m.a + '|' + m.h[0] + '|' + m.h[1]; const x = P.get(k) || { a: m.a, h: m.h, n: 0, d: 0 }; x.n++; if (m.d) x.d++; P.set(k, x); } return [...P.values()].sort((a, b) => b.n - a.n); })();
    // Verluste je Spieler (aus Truppen-Abnahme) und Sammeln je Spieler
    const lossEv = []; for (const m of R.m) { const tr = m.tr || []; for (let i = 3; i < tr.length; i += 2) { const d = tr[i - 2] - tr[i]; if (d > 0) lossEv.push([tr[i - 1], m.p, d]); } } lossEv.sort((a, b) => a[0] - b[0]);
    const lossC = R.pl.map(() => [[0, 0]]); { const s = R.pl.map(() => 0); for (const [t, p, d] of lossEv) { s[p] += d; lossC[p].push([t, s[p]]); } }
    const gatC = R.pl.map(() => [[0, 0]]); { const s = R.pl.map(() => 0); for (const g of R.gat) { if (g[4] !== 1) continue; s[g[2]] += g[3]; gatC[g[2]].push([g[0], s[g[2]]]); } }
    const cAt = (C, t) => { const k = lastIdx(C, t); return k < 0 ? 0 : C[k][1]; };
    const dmgBy = new Map(R.dmg.map((r) => [r[0], r]));
    const dmgAt = (pi, t) => { const r = dmgBy.get(pi); if (!r) return [0, 0]; const k = flatAt(r, 3, t, 1); return k < 0 ? [0, 0] : [r[1 + k * 3 + 1], r[1 + k * 3 + 2]]; };
    // ---- Fließende Bahn: die Rohdaten zucken bei jedem neuen Befehl kurz zurück und dann vor.
    //      Jeder Marsch wird einmal fein abgetastet (0,3 s) und über ±1,5 s geglättet – danach nur noch Nachschlagen.
    const TS = 3, TR = 5;
    function track(m) {
      if (m._tk !== undefined) return m._tk; const n = Math.max(2, Math.ceil((m.e - m.s) / TS) + 1), a = new Float32Array(n), b = new Float32Array(n);
      for (let i = 0; i < n; i++) { const p = mPos(m, Math.min(m.e, m.s + i * TS)); if (!p) { m._tk = null; return null; } a[i] = p[0]; b[i] = p[1]; }
      const J = []; for (let i = 1; i < n; i++) if (Math.hypot(a[i] - a[i - 1], b[i] - b[i - 1]) > 6) J.push(i);   // echte Sprünge bleiben Sprünge
      const lo = new Int32Array(n), hi = new Int32Array(n); for (let i = 0, k = 0; i < n; i++) { while (k < J.length && J[k] <= i) k++; lo[i] = k ? J[k - 1] : 0; hi[i] = k < J.length ? J[k] - 1 : n - 1; }
      const box = (v) => { const c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + v[i]; const o = new Float32Array(n); for (let i = 0; i < n; i++) { const r = Math.min(TR, i - lo[i], hi[i] - i); o[i] = (c[i + r + 1] - c[i - r]) / (2 * r + 1); } return o; };
      m._tk = [box(box(a)), box(box(b)), n]; return m._tk;
    }
    function sPos(m, t) { const k = track(m); if (!k) return mPos(m, t); const f = Math.max(0, Math.min(k[2] - 1, (t - m.s) / TS)), i = Math.min(k[2] - 2, Math.floor(f)), g = f - i; if (Math.abs(k[0][i + 1] - k[0][i]) + Math.abs(k[1][i + 1] - k[1][i]) > 8) { const j = g < 0.5 ? i : i + 1; return [k[0][j], k[1][j]]; } return [k[0][i] + (k[0][i + 1] - k[0][i]) * g, k[1][i] + (k[1][i + 1] - k[1][i]) * g]; }
    // ---- Vorgezeichnete Symbole (statt jedes Bild neu zu malen)
    const SPR = new Map();
    function sprite(key, half, paint) {
      let c = SPR.get(key); if (!c) { if (SPR.size > 700) SPR.clear(); c = document.createElement('canvas'); const q = Math.ceil(half * 2 * dpr); c.width = q; c.height = q; const main = ctx; ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, half * dpr, half * dpr); paint(); ctx = main; c._h = q / dpr; SPR.set(key, c); } return c;
    }
    const stamp = (c, x, y) => ctx.drawImage(c, x - c._h / 2, y - c._h / 2, c._h, c._h);
    const half_ = (r) => Math.round(r * 2) / 2;
    // Kills / Verwundete live: Schaden, geeicht auf den echten Endstand des Spiels (am Ende stimmt die Zahl genau)
    const fpl = new Map(((R.fin && R.fin.pl) || []).map((r) => [r[0], r]));
    const dEnd = R.pl.map((p, i) => dmgAt(i, dur));
    const rK = R.pl.map((p, i) => { const f = fpl.get(i); return f && dEnd[i][0] > 0 ? f[3] / dEnd[i][0] : 1 / 4.4; }), rS = R.pl.map((p, i) => { const f = fpl.get(i); return f && dEnd[i][1] > 0 ? f[4] / dEnd[i][1] : 1 / 4.4; });
    const ksAt = (i, t) => { const d = dmgAt(i, t); return [d[0] * rK[i], d[1] * rS[i]]; };
    const mKS = (m) => (m.dg ? [m.dg[0] * rK[m.p], m.dg[1] * rS[m.p]] : [0, 0]);
    // Sammler je Ressource (Zeitspannen)
    const rsBusy = R.rs.map(() => []); { const open = new Map(); for (const g of R.gat) { if (g[4] === 2) open.set(g[1], [g[0], null, g[2]]); else if (g[4] === 0 && open.has(g[1])) { const x = open.get(g[1]); x[1] = g[0]; rsBusy[g[1]].push(x); open.delete(g[1]); } } for (const [i, x] of open) { x[1] = R.rs[i][4]; rsBusy[i].push(x); } }
    const gathererAt = (i, t) => { for (const x of rsBusy[i]) if (x[0] <= t && t <= x[1]) return x[2]; return -1; };
    // Kartengrenzen
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const grow = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    R.bd.forEach((b) => grow(b[1], b[2])); R.ct.forEach((c) => grow(c[2], c[3]));
    if (x0 > x1) { x0 = 800; x1 = 1350; y0 = 800; y1 = 1350; }
    x0 -= 30; x1 += 30; y0 -= 30; y1 += 30;
    const W0 = x1 - x0, H0 = y1 - y0;
    // Start-Ringe: um die Start-Städte jedes Teams (vor dem Teleport)
    const rings = [0, 1].map((a) => { const P = []; const seen = new Set(); for (const c of R.ct) { if (seen.has(c[0])) continue; seen.add(c[0]); if (plTeam(c[0]) === a) P.push([c[2], c[3]]); } if (P.length < 3) return null; const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; const ds = P.map((p) => Math.hypot(p[0] - cx, p[1] - cy)).sort((a_, b_) => a_ - b_); const r = Math.min(110, Math.max(40, ds[Math.floor(ds.length * 0.9)] + 10)); return { x: cx, y: cy, r, g: Math.atan2(1077 - cy, 1077 - cx) }; });
    // Mitte-Kasten + Plan (Lanes) aus den Kingdom-Einstellungen
    const BOX = CTX.box && CTX.box.s1 > CTX.box.s0 && CTX.box.d1 > CTX.box.d0 ? CTX.box : BOX0;
    const inBox = (x, y) => { const s = x + y, d = x - y; return s >= BOX.s0 && s <= BOX.s1 && d >= BOX.d0 && d <= BOX.d1; };
    const zoneAt = (x, y) => (inBox(x, y) ? 0 : laneOf(x, y));
    const ourAi = (() => { const kd = +CTX.kd || 0; return R.al.findIndex((a) => a.kd && (a.kd + 1000 === kd || a.kd === kd)); })();
    const plan = CTX.plan && ourAi >= 0 ? CTX.plan : null;
    const planOf = (() => { const M_ = new Map(); if (!plan) return M_; const lanes = plan.lanes || {}, mid = plan.mid || [];
      for (const p of plan.players || []) { const n = norm(p.name); if (n.length < 3) continue; let pi = -1; R.pl.forEach((q, i) => { if (pi >= 0 || q[2] !== ourAi) return; const m = norm(q[1]); if (m && (m === n || (m.length >= 3 && (m.includes(n) || n.includes(m))))) pi = i; }); if (pi < 0) continue;
        const L_ = []; for (let z = 1; z <= 5; z++) if (lanes[z] && lanes[z] === p.team) L_.push(z); if (p.mid || mid.includes(p.team)) L_.push(3);
        let slot = ''; const E = plan.etp || {}; (E.f || []).forEach((x, i) => { if (x && norm(x.p) === n) slot = (de ? 'Vorne ' : 'Front ') + (i + 1); }); (E.g || []).forEach((x, i) => { if (x && norm(x.p) === n) slot = (de ? 'Raster ' : 'Grid ') + (i + 1); });
        M_.set(pi, { team: p.team, lanes: [...new Set(L_)], slot, name: p.name }); }
      return M_; })();

    const host = document.createElement('div');
    host.className = 'aoo-live rounded-2xl border border-ink-700 bg-ink-950/80 p-2 sm:p-3 space-y-2 outline-none';
    host.tabIndex = 0;
    const tm = (i) => `<div class="flex items-center gap-2 ${i ? 'justify-end text-right' : ''} min-w-0">
        ${i ? '' : `<span class="w-3 h-3 rounded-sm shrink-0" style="background:${COL[0].c}"></span>`}
        <div class="min-w-0"><div class="font-display text-lg sm:text-xl truncate" style="color:${COL[i].l}" translate="no">${esc(R.al[i] ? R.al[i].tag : '?')} <span class="text-slate-500 text-xs font-sans">${R.al[i] && R.al[i].kd ? '#' + (R.al[i].kd + 1000) : ''}</span></div>
        <div class="text-xs text-slate-400"><b data-alv-sc="${i}" class="text-base text-white tabular-nums">0</b> · <span data-alv-rate="${i}" class="tabular-nums">+0/m</span></div></div>
        ${i ? `<span class="w-3 h-3 rounded-sm shrink-0" style="background:${COL[1].c}"></span>` : ''}</div>`;
    const sw = (k, l) => `<button type="button" data-alv-o="${k}" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">${l}</button>`;
    host.innerHTML = `
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1">${tm(0)}
        <div class="text-center"><div data-alv-clock class="font-display text-2xl sm:text-3xl text-gold-300 tabular-nums">60:00</div><div data-alv-phase class="text-[11px] text-slate-400">&nbsp;</div></div>${tm(1)}</div>
      <div class="flex flex-wrap items-center gap-1 text-[11px]">
        <span class="text-slate-500 mr-0.5">${de ? 'Linien' : 'Lines'}:</span>
        <span class="inline-flex rounded-md border border-ink-600 overflow-hidden">${[['all', de ? 'Alle' : 'All'], ['0', esc(R.al[0] ? R.al[0].tag : 'A')], ['1', esc(R.al[1] ? R.al[1].tag : 'B')], ['off', de ? 'Aus' : 'Off']].map(([k, l]) => `<button type="button" data-alv-ln="${k}" class="alv-chip px-2 py-0.5">${l}</button>`).join('')}</span>
        ${sw('mar', de ? 'Märsche' : 'Marches')}${sw('nm', de ? 'Namen' : 'Names')}${sw('tp', 'Teleports')}${sw('arr', de ? 'Pfeile' : 'Arrows')}${sw('rs', de ? 'Ressourcen' : 'Resources')}${sw('heat', de ? 'Kämpfe' : 'Fights')}${sw('hm', 'Heatmap')}${sw('tr', de ? 'Spur 30 s' : 'Trail 30 s')}${sw('idle', de ? '💤 Untätig' : '💤 Idle')}${sw('mid', de ? 'Mitte' : 'Middle')}${sw('wall', de ? 'Mauern' : 'Walls')}${plan ? sw('plan', de ? 'Plan-Lanes' : 'Plan lanes') : ''}${sw('focus', de ? 'Spieler-Fokus' : 'Player focus')}${sw('groute', de ? 'Sammel-Routen' : 'Gather routes')}
        <button type="button" data-alv-unfocus class="hidden px-2 py-0.5 rounded-md border border-amber-400 text-amber-200 bg-amber-500/10"></button>
        <button type="button" data-alv-follow-ark class="px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">🎥 ${de ? 'Arche folgen' : 'Follow Ark'}</button>
        <button type="button" data-alv-unfollow class="hidden px-2 py-0.5 rounded-md border border-sky-400 text-sky-200 bg-sky-500/10">✕ ${de ? 'Folgen beenden' : 'Stop following'}</button>
      </div>
      <div class="flex flex-wrap items-center gap-1 text-[11px]">
        <span class="text-slate-500 mr-0.5">Overlay:</span>
        ${sw('ob', de ? '📺 Anzeigetafel' : '📺 Scoreboard')}${sw('kf', de ? '☠ Kill-Feed' : '☠ Kill feed')}${sw('race', de ? '🏁 Kill-Rennen' : '🏁 Kill race')}${sw('beam', de ? '⚡ Angriffe' : '⚡ Attacks')}${sw('ral', '🔺 Rallys')}${sw('pin', de ? '🗜 Eingekesselt' : '🗜 Surrounded')}${sw('enb', de ? '🔋 Energie' : '🔋 Energy')}${sw('asm', de ? '✨ Skill-Treffer' : '✨ Skill hits')}${sw('rgb', de ? '🔥 Wut' : '🔥 Rage')}${sw('mini', de ? '🗺 Mini-Karte' : '🗺 Mini map')}
        <span class="w-px h-4 bg-ink-600 mx-1"></span>
        <button type="button" data-alv-film class="alv-go px-2.5 py-0.5 rounded-md border">🎞 ${de ? 'Highlight-Film' : 'Highlight film'}</button>
        <button type="button" data-alv-kino class="alv-go px-2.5 py-0.5 rounded-md border">🍿 ${de ? 'Kino' : 'Cinema'}</button>
        <button type="button" data-alv-dir class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">🎬 ${de ? 'Regie-Kamera' : 'Director camera'}</button>
        <button type="button" data-alv-voice class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">🔊 ${de ? 'Kommentator' : 'Commentator'}</button>
        <button type="button" data-alv-menubtn class="alv-chip px-2 py-0.5 rounded-md border border-gold-500/60 text-gold-300 bg-ink-950">⚙ ${de ? 'Alle Einstellungen' : 'All settings'}</button>
      </div>
      <div class="alv-main grid gap-2 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="alv-mapwrap relative rounded-xl overflow-hidden border border-ink-700" style="aspect-ratio:${W0}/${H0};min-height:280px;background:#d8c39a">
          <canvas data-alv-map class="absolute inset-0 w-full h-full cursor-crosshair" role="img" aria-label="${de ? 'Karte des Replays' : 'Replay map'}"></canvas>
          <div data-alv-tip class="alv-tip hidden"></div>
          <div data-alv-menu class="alv-menu hidden"></div>
          <div data-alv-pop class="alv-tip hidden" style="pointer-events:auto;max-width:18rem"></div>
          <div class="absolute bottom-1 left-1.5 text-[10px] text-stone-700/80 pointer-events-none alv-nokino">${de ? 'Mausrad / zwei Finger = Zoom · Ziehen = Verschieben · Doppelklick = zurück' : 'Wheel / two fingers = zoom · drag = pan · double-click = reset'}</div>
          <div class="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1">${[['1', '+', de ? 'näher' : 'zoom in'], ['-1', '−', de ? 'weiter weg' : 'zoom out'], ['0', '⟲', de ? 'ganze Karte' : 'whole map']].map(([k, l, a]) => `<button type="button" data-alv-zoom="${k}" aria-label="${a}" title="${a}" class="w-8 h-8 rounded-lg text-base font-bold" style="background:rgba(7,9,15,.72);color:#fde68a;border:1px solid rgba(253,230,138,.35)">${l}</button>`).join('')}</div>
        </div>
        <div class="alv-side flex flex-col gap-2 min-h-0 lg:max-h-[46rem]">
          <div class="grid grid-cols-3 gap-1.5" data-alv-cnt></div>
          <div data-alv-sel class="rounded-xl border border-ink-700 bg-ink-900/60 p-2 text-xs text-slate-400"></div>
          <div class="flex flex-wrap gap-1 text-[11px]" data-alv-cats></div>
          <div class="flex gap-1.5 text-xs">
            <select data-alv-team class="flex-1 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1"><option value="-1">${de ? 'Beide Teams' : 'Both teams'}</option>${R.al.map((a, i) => `<option value="${i}">${esc(a.tag)}</option>`).join('')}</select>
            <select data-alv-pl class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1"><option value="-1">${de ? 'Alle Spieler' : 'All players'}</option>${R.al.map((a, ti) => `<optgroup label="${esc(a.tag)}">${R.pl.map((p, i) => [p, i]).filter(([p]) => p[2] === ti).sort((a_, b_) => a_[0][1].localeCompare(b_[0][1])).map(([p, i]) => `<option value="${i}">${esc(p[1])}</option>`).join('')}</optgroup>`).join('')}</select>
          </div>
          <div data-alv-tick class="flex-1 min-h-[8rem] max-h-[20rem] lg:max-h-none overflow-y-auto rounded-xl border border-ink-700 bg-ink-900/40 text-xs divide-y divide-ink-800" aria-label="Live-Ticker"></div>
        </div>
      </div>
      <div class="alv-spw relative"><canvas data-alv-spark class="w-full h-36 rounded-lg border border-ink-700 bg-ink-900/40 cursor-pointer" role="img" aria-label="${de ? 'Zeitleiste mit Punkten, Phasen und Markierungen – klicken zum Springen' : 'Timeline with score, phases and markers – click to jump'}"></canvas><div data-alv-tip2 class="alv-tip hidden"></div></div>
      <div class="alv-ctl flex flex-wrap items-center gap-1.5">
        <button type="button" data-alv-hl="-1" class="px-2 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300" title="${de ? 'vorheriges Highlight' : 'previous highlight'}">◀ ⭐</button>
        <button type="button" data-alv-play class="px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm min-w-[5.5rem]">▶ Play</button>
        <button type="button" data-alv-hl="1" class="px-2 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300" title="${de ? 'nächstes Highlight' : 'next highlight'}">⭐ ▶</button>
        ${CTX.canMark ? `<button type="button" data-alv-addhl="all" class="alv-nokino px-2 py-1.5 rounded-lg border border-gold-500/60 text-xs text-gold-300 hover:bg-gold-500/10" title="${de ? 'Highlight für alle setzen (Ark-Leader)' : 'Set highlight for everyone (Ark leader)'}">⭐ ${de ? 'Highlight' : 'Highlight'}</button>` : ''}
        <button type="button" data-alv-addhl="fav" class="alv-nokino px-2 py-1.5 rounded-lg border border-pink-400/60 text-xs text-pink-200 hover:bg-pink-500/10" title="${de ? 'Favorit nur für dich' : 'Favourite just for you'}">★ ${de ? 'Favorit' : 'Favourite'}</button>
        <button type="button" data-alv-step="-10" class="alv-nokino px-2 py-1 rounded-md border border-ink-600 text-xs" title="−1 s">−1s</button><button type="button" data-alv-step="10" class="alv-nokino px-2 py-1 rounded-md border border-ink-600 text-xs" title="+1 s">+1s</button>
        ${[0.5, 1, 2, 4, 8, 16].map((v) => `<button type="button" data-alv-spd="${v}" class="alv-chip px-2 py-1 rounded-md border border-ink-600 text-xs">${v === 0.5 ? '½' : v}×</button>`).join('')}
        <input type="range" data-alv-rng min="0" max="${dur}" step="1" value="0" class="flex-1 min-w-[8rem] accent-amber-400" aria-label="${de ? 'Zeitleiste' : 'Timeline'}">
        <span data-alv-rt class="text-xs text-slate-400 tabular-nums w-24 text-right"></span>
        ${CTX.id ? `<button type="button" data-alv-link class="alv-nokino px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">🔗 Link</button>` : ''}
        <button type="button" data-alv-clipbtn class="alv-nokino px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">⏺ Clip</button>
        <button type="button" data-alv-fs class="alv-nokino px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">⛶ ${de ? 'Vollbild' : 'Fullscreen'}</button>
        <button type="button" data-alv-menubtn class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-gold-500/60 text-gold-300 text-xs font-semibold">⚙ Overlay</button>
        <button type="button" data-alv-dw="dr" class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">📋 ${de ? 'Ticker' : 'Ticker'}</button>
        <button type="button" data-alv-dw="ds" class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">📊 ${de ? 'Statistik' : 'Stats'}</button>
        <button type="button" data-alv-dw="dt" class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">📈 ${de ? 'Zeitleiste' : 'Timeline'}</button>
        <button type="button" data-alv-dir class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">🎬 ${de ? 'Regie' : 'Director'}</button>
        <button type="button" data-alv-kino class="alv-onlykino px-2.5 py-1.5 rounded-lg border border-red-400/60 text-xs text-red-200">✕ ${de ? 'Vollbild aus' : 'Exit fullscreen'}</button>
      </div>
      <div data-alv-clip class="hidden rounded-xl border border-ink-700 bg-ink-900/60 p-2 text-xs flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-0.5">${de ? 'Start (Replay-Uhr)' : 'Start (replay clock)'}<input data-alv-cs class="w-20 bg-ink-950 border border-ink-600 rounded px-2 py-1 tabular-nums" placeholder="41:20"></label>
        <label class="flex flex-col gap-0.5">${de ? 'Länge (Sek.)' : 'Length (s)'}<input data-alv-cl type="number" min="5" max="900" value="90" class="w-20 bg-ink-950 border border-ink-600 rounded px-2 py-1"></label>
        <label class="flex flex-col gap-0.5">${de ? 'Tempo' : 'Speed'}<select data-alv-cv class="bg-ink-950 border border-ink-600 rounded px-2 py-1">${[1, 2, 4, 8].map((v) => `<option value="${v}" ${v === 2 ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>
        <button type="button" data-alv-crec class="px-3 py-1.5 rounded-lg bg-red-500/90 text-white font-semibold">⏺ ${de ? 'Aufnehmen' : 'Record'}</button>
        <button type="button" data-alv-filmrec class="px-3 py-1.5 rounded-lg border border-red-400/60 text-red-200 font-semibold">🎞 ${de ? 'Highlight-Film als Video speichern' : 'Save highlight film as video'}</button>
        <span data-alv-cst class="text-slate-400"></span>
      </div>
      <div class="text-[10px] text-slate-500">${de ? 'Tasten: Leertaste = Play/Pause · ←/→ = 1 s · Shift+←/→ = 10 s · +/− = Tempo · F = Vollbild · N/B = nächstes/voriges Highlight · K = Kino · R = Regie · O = Overlay-Menü · Marsch: Symbol = Truppenart, Flagge = Garnison, ▲ = Rally, ☠ = Rückmarsch nach Niederlage, 🏮 = Laterne' : 'Keys: space = play/pause · ←/→ = 1 s · shift+←/→ = 10 s · +/− = speed · F = fullscreen · N/B = next/previous highlight · K = cinema · R = director · O = overlay menu · March: icon = troop type, flag = garrison, ▲ = rally, ☠ = return after defeat, 🏮 = lantern'}</div>
      <div data-alv-stats></div>`;
    const $ = (s) => host.querySelector(s);
    const cv = $('[data-alv-map]'); let ctx = cv.getContext('2d'); const sp = $('[data-alv-spark]'), sctx = sp.getContext('2d');
    const CATS = [['all', de ? 'Alle' : 'All', null], ['tp', 'Teleports', ['tp', 'tph']], ['ral', 'Rallys', ['ry', 'ryr']], ['bld', de ? 'Gebäude' : 'Buildings', ['fb', 'occ', 'chg']], ['ark', de ? 'Arche' : 'Ark', ['ark1', 'ark2', 'flag1']], ['fight', de ? 'Kämpfe' : 'Fights', ['fight']], ['sk', de ? 'Skills & Bosse' : 'Skills & bosses', ['sk', 'boss', 'bossk']]];
    $('[data-alv-cats]').innerHTML = CATS.map(([k, l]) => `<button type="button" data-alv-cat="${k}" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600">${l}</button>`).join('');

    // ---- Highlights & Marken für die Zeitleiste
    const bldN = (i) => (R.bd[i] ? bldName(R.bd[i][0]) : '');
    const HL = (() => {
      const C = [];
      for (const e of R.ev) {
        if (e[1] === 'fight') C.push({ t: e[0], w: e[3] + e[4], ic: '💥', tx: `${de ? 'Großer Kampf' : 'Big fight'} ${e[2] >= 0 ? (de ? 'bei ' : 'at ') + bldN(e[2]) : ''} (${e[3]}:${e[4]})`, x: e[5], y: e[6] });
        else if (e[1] === 'ark1' || e[1] === 'ark2') C.push({ t: e[0], w: 100, ic: '🏺', tx: `${e[3]} ${e[1] === 'ark1' ? (de ? 'nimmt die Arche' : 'takes the Ark') : (de ? 'liefert die Arche ab' : 'delivers the Ark')}` });
        else if (e[1] === 'bossk') C.push({ t: e[0], w: 60, ic: '☠', tx: `${de ? 'Boss Welle' : 'Boss wave'} ${e[3]} ${de ? 'besiegt' : 'defeated'}` });
        else if (e[1] === 'chg' && R.bd[e[3]] && BLD[R.bd[e[3]][0]] && BLD[R.bd[e[3]][0]][2] >= 80) C.push({ t: e[0], w: BLD[R.bd[e[3]][0]][2] / 3, ic: '⚔️', tx: `${R.al[e[2]] ? R.al[e[2]].tag : ''} ${de ? 'nimmt' : 'takes'} ${bldN(e[3])}`, x: R.bd[e[3]][1], y: R.bd[e[3]][2] });
      }
      // Führungswechsel und größter Punkte-Umschwung je Minute
      let lead = 0; for (const s of R.sc) { if (s[1] < 200 || s[2] < 200) continue; const l = Math.sign(s[1] - s[2]); if (l && lead && l !== lead) C.push({ t: s[0], w: 80, ic: '🔄', tx: (de ? 'Führungswechsel: ' : 'Lead change: ') + (R.al[l > 0 ? 0 : 1] || {}).tag }); if (l) lead = l; }
      const sw_ = []; for (let t = 600; t <= dur; t += 600) { const a = R.sc[lastIdx(R.sc, t - 600)], b = R.sc[lastIdx(R.sc, t)]; if (!a || !b) continue; const d = (b[1] - b[2]) - (a[1] - a[2]); sw_.push({ t, d }); }
      sw_.sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3).forEach((x) => { if (Math.abs(x.d) > 300) C.push({ t: x.t - 300, w: 70, ic: '📈', tx: `${de ? 'Größter Umschwung' : 'Biggest swing'}: ${(R.al[x.d > 0 ? 0 : 1] || {}).tag} +${fmtN(Math.abs(x.d))} ${de ? 'in 1 Min.' : 'in 1 min'}` }); });
      C.sort((a, b) => b.w - a.w); const out = [];
      for (const c of C) { if (out.length >= 16) break; if (out.some((o) => Math.abs(o.t - c.t) < 300)) continue; out.push(c); }
      return out.sort((a, b) => a.t - b.t);
    })();
    const waves = (() => { const T_ = R.rs.map((r) => r[3]).sort((a, b) => a - b), out = []; for (let i = 0; i < T_.length; i++) { let j = i; while (j < T_.length && T_[j] - T_[i] < 100) j++; if (j - i >= 8) { out.push(T_[i]); i = j - 1; } } return out; })();
    let MARKS = [], marksVer = 0;
    const favKey = 'aoo_fav_' + (CTX.id || R.id);
    const loadFav = () => { try { return JSON.parse(localStorage.getItem(favKey) || '[]'); } catch (e) { return []; } };
    let FAV = loadFav();
    const ownHL = () => (Array.isArray(S.marks.hl) ? S.marks.hl : []);
    function buildMarks() {
    MARKS = [];
    for (const e of R.ev) {
      if (e[1] === 'ark1') MARKS.push({ t: e[0], ic: '🏺', tx: `${e[3]} (${(R.al[e[2]] || {}).tag || ''}) ${de ? 'nimmt die Arche' : 'takes the Ark'}`, row: 0 });
      if (e[1] === 'ark2') MARKS.push({ t: e[0], ic: '✅', tx: `${e[3]} (${(R.al[e[2]] || {}).tag || ''}) ${de ? 'liefert die Arche ab' : 'delivers the Ark'}`, row: 0 });
      if (e[1] === 'boss') MARKS.push({ t: e[0], ic: '👹', tx: `${de ? 'Boss Welle' : 'Boss wave'} ${e[3]} ${de ? 'erscheint (Altar of Anubis)' : 'appears (Altar of Anubis)'}`, row: 1, x: e[4], y: e[5] });
      if (e[1] === 'bossk') MARKS.push({ t: e[0], ic: '☠', tx: `${e[4] >= 0 ? plName(e[4]) : ''} (${(R.al[e[2]] || {}).tag || ''}) ${de ? 'besiegt Boss Welle' : 'defeats boss wave'} ${e[3]}`, row: 1 });
      if (e[1] === 'flag1') MARKS.push(arkDrop.has(e) ? { t: e[0], ic: '💥', tx: `${arkDrop.get(e)[3]} (${(R.al[arkDrop.get(e)[2]] || {}).tag || ''}) ${de ? 'lässt die Arche fallen' : 'drops the Ark'}`, row: 0 } : { t: e[0], ic: '🏺', tx: de ? 'Arche erscheint in der Mitte' : 'Ark appears in the middle', row: 1 });
    }
    waves.forEach((t) => MARKS.push({ t, ic: '🌾', tx: de ? 'Ressourcen-Welle' : 'Resource wave', row: 1 }));
    HL.forEach((h) => MARKS.push(Object.assign({ row: 2 }, h)));
    ownHL().forEach((h, i) => MARKS.push({ t: h.t, ic: '⭐', tx: h.ti || (de ? 'Highlight' : 'Highlight'), row: 2, own: i }));
    FAV.forEach((h, i) => MARKS.push({ t: h.t, ic: '★', tx: h.ti || (de ? 'Favorit' : 'Favourite'), row: 3, fav: i }));
    marksVer++;
    }
    buildMarks();
    const allHL = () => MARKS.filter((m) => m.row >= 2).sort((a, b) => a.t - b.t);

    // ---- Zeichnen
    let cw = 0, chh = 0, scl = 1, ox = 0, oy = 0, dpr = 1;
    function fit() {
      const r = cv.getBoundingClientRect(); dpr = Math.min(O.q === 'lo' ? 0.8 : O.q === 'hi' ? 2 : [1.5, 1, 0.75][S.ql || 0], window.devicePixelRatio || 1); SPR.clear();
      cw = Math.max(50, r.width); chh = Math.max(50, r.height);
      cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr);
      fitView();
      { const rr = sp.getBoundingClientRect(); sp.width = Math.round(rr.width * dpr); sp.height = Math.round(rr.height * dpr); }
      hmCache = null;
    }
    function fitView() { const s0 = Math.min(cw / W0, chh / H0); scl = s0 * S.view.k; ox = (cw - W0 * s0) / 2 + S.view.x; oy = (chh - H0 * s0) / 2 + S.view.y; }
    const X = (x) => ox + (x - x0) * scl, Y = (y) => oy + (y1 - y) * scl;
    const WX_ = (px) => (px - ox) / scl + x0, WY_ = (py) => y1 - (py - oy) / scl;
    function bldSym(cfg, x, y, r, o) { r = half_(r); stamp(sprite(`b|${cfg}|${o}|${r}`, r * 2 + 4, () => bldSym0(cfg, 0, 0, r, o)), x, y); }
    function bldSym0(cfg, x, y, r, o) {
      const k = BLD[cfg] ? BLD[cfg][3] : 'x', c = col(o), g = ctx;
      g.save(); g.lineWidth = Math.max(1.4, r * 0.18); g.strokeStyle = '#1c1917'; g.fillStyle = c.c;
      const poly = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(x + p[0] * r, y + p[1] * r) : g.moveTo(x + p[0] * r, y + p[1] * r))); g.closePath(); g.fill(); g.stroke(); };
      if (k === 'out') { poly([[-1, -0.55], [0, -1.15], [1, -0.55], [1, 0.9], [-1, 0.9]]); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - r * 0.3, y - r * 0.05, r * 0.6, r * 0.95); }
      else if (k === 'obe') { poly([[0, -1.9], [0.45, -1.35], [0.45, 1], [-0.45, 1], [-0.45, -1.35]]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(x, y - r * 1.2); g.lineTo(x, y + r * 0.7); g.stroke(); }
      else if (k === 'war') { g.beginPath(); g.arc(x, y, r * 1.05, 0, Math.PI * 2); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = r * 0.22; g.beginPath(); g.moveTo(x - r * 0.55, y + r * 0.55); g.lineTo(x + r * 0.55, y - r * 0.55); g.moveTo(x + r * 0.55, y + r * 0.55); g.lineTo(x - r * 0.55, y - r * 0.55); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.75, y + r * 0.35); g.lineTo(x - r * 0.35, y + r * 0.75); g.moveTo(x + r * 0.75, y + r * 0.35); g.lineTo(x + r * 0.35, y + r * 0.75); g.stroke(); }
      else if (k === 'life') { g.beginPath(); g.arc(x, y, r * 1.05, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(x, y + r * 0.65); g.bezierCurveTo(x - r * 1.1, y - r * 0.1, x - r * 0.45, y - r * 0.85, x, y - r * 0.3); g.bezierCurveTo(x + r * 0.45, y - r * 0.85, x + r * 1.1, y - r * 0.1, x, y + r * 0.65); g.fill(); }
      else if (k === 'des') { poly([[0, -1.3], [1.3, 0], [0, 1.3], [-1.3, 0]]); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y + r * 0.15, r * 0.5, Math.PI, 0); g.fill(); g.fillRect(x - r * 0.65, y + r * 0.15, r * 1.3, r * 0.18); }
      else if (k === 'sky') { poly([[0, -1.3], [1.3, 0], [0, 1.3], [-1.3, 0]]); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.25 : r * 0.62; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
      else if (k === 'ark') { g.strokeStyle = 'rgba(161,98,7,.8)'; g.setLineDash([3, 3]); g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * 1.4, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      else if (k === 'anu') { g.strokeStyle = 'rgba(68,64,60,.85)'; g.lineWidth = r * 0.3; g.beginPath(); g.arc(x, y, r * 1.6, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#44403c'; poly([[-0.55, 0.9], [-0.55, -0.3], [-0.2, -1.1], [0.05, -0.55], [0.55, -0.55], [0.55, 0.9]]); }
      else { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    }
    function marchSym(cat, x, y, r) {
      ctx.beginPath();
      if (cat === 0) ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
      else if (cat === 1) { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); }
      else if (cat === 2) { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.05, y); ctx.lineTo(x, y + r * 1.15); ctx.lineTo(x - r * 1.05, y); ctx.closePath(); }
      else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    function wall(pts, w) {   // Steinmauer: Schatten, Mauerkörper, helle Oberkante, Fugen, Türme an den Enden
      if (pts.length < 2) return;
      const P = pts.map((p) => [X(p[0]), Y(p[1])]);
      const path = (dx, dy) => { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0] + dx, p[1] + dy) : ctx.moveTo(p[0] + dx, p[1] + dy))); };
      ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(60,45,28,.35)'; ctx.lineWidth = w * 1.15; path(w * 0.35, w * 0.45); ctx.stroke();
      ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = w; path(0, 0); ctx.stroke();
      ctx.strokeStyle = '#b8935f'; ctx.lineWidth = w * 0.55; path(-w * 0.12, -w * 0.14); ctx.stroke();
      ctx.strokeStyle = 'rgba(70,50,30,.75)'; ctx.lineWidth = Math.max(1, w * 0.12);
      const step = Math.max(5, w * 1.6);
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L_ = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L_ < 1) continue; const ux = (b[0] - a[0]) / L_, uy = (b[1] - a[1]) / L_, nx = -uy, ny = ux;
        for (let d = step / 2; d < L_; d += step) { const cx = a[0] + ux * d, cy = a[1] + uy * d; ctx.beginPath(); ctx.moveTo(cx + nx * w * 0.5, cy + ny * w * 0.5); ctx.lineTo(cx - nx * w * 0.5, cy - ny * w * 0.5); ctx.stroke(); } }
      for (const p of [P[0], P[P.length - 1]]) { ctx.fillStyle = 'rgba(60,45,28,.35)'; ctx.beginPath(); ctx.arc(p[0] + w * 0.35, p[1] + w * 0.45, w * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#7a5a36'; ctx.beginPath(); ctx.arc(p[0], p[1], w * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c2a06b'; ctx.beginPath(); ctx.arc(p[0] - w * 0.12, p[1] - w * 0.14, w * 0.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // Marsch-Abzeichen: Kreis (Rally: Dreieck) in Teamfarbe mit weißem Symbol
    const KIND_ICON = ['inf', 'cav', 'arc', 'sie'];
    function badge(kind, x, y, r, c, on) {
      r = half_(r); if (kind !== 'rb' && !icon(kind)) { badge0(kind, x, y, r, c, on); return; }
      const sp_ = sprite(`m|${kind}|${c.c}|${r}`, r + 3, () => badge0(kind, 0, 0, r, c, true)); if (!on) ctx.globalAlpha = 0.18; stamp(sp_, x, y); ctx.globalAlpha = 1;
    }
    function badge0(kind, x, y, r, c, on) {
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.18;
      ctx.fillStyle = kind === 'rb' ? '#292524' : c.c; ctx.strokeStyle = kind === 'rb' ? c.c : '#0c0a09'; ctx.lineWidth = kind === 'rb' ? 2 : 1.2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (kind === 'rb') { ctx.fillStyle = '#f5f5f4'; ctx.font = `${Math.round(r * 1.5)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('☠', x, y + r * 0.08); }
      else { const im = icon(kind); if (im && r >= 3.5) ctx.drawImage(im, x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44);
        else { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, Math.PI * 2); ctx.fill(); } }
      ctx.restore();
    }
    function lantern(x, y, r, c) {
      ctx.save(); ctx.fillStyle = 'rgba(250,204,21,.35)'; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.c; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x - r * 0.7, y - r * 0.6); ctx.lineTo(x + r * 0.7, y - r * 0.6); ctx.lineTo(x + r * 0.55, y + r * 0.9); ctx.lineTo(x - r * 0.55, y + r * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.fillRect(x - r * 0.3, y - r * 0.35, r * 0.6, r * 0.95);
      ctx.strokeStyle = '#0c0a09'; ctx.beginPath(); ctx.arc(x, y - r * 0.85, r * 0.35, Math.PI, 0); ctx.stroke(); ctx.restore();
    }
    let hmCache = null;
    function heatmap() {
      if (!hmCache) { const G = new Map(); for (const h of R.ht) { const k = Math.round(h[1] / 12) + '|' + Math.round(h[2] / 12); G.set(k, (G.get(k) || 0) + h[3]); } const mx = Math.max(1, ...G.values()); hmCache = [...G.entries()].map(([k, n]) => { const [a, b] = k.split('|').map(Number); return [a * 12, b * 12, Math.log(1 + n) / Math.log(1 + mx)]; }); }
      for (const [x, y, v] of hmCache) { ctx.fillStyle = `rgba(${Math.round(200 + 55 * v)},${Math.round(120 - 100 * v)},20,${(0.12 + 0.5 * v).toFixed(3)})`; const s = 12 * scl; ctx.fillRect(X(x) - s / 2, Y(y) - s / 2, s, s); }
    }
    const isOn = (a, pi) => (S.pl >= 0 ? pi === S.pl : S.team < 0 || a === S.team);
    const lineOn = (a) => O.ln === 'all' || O.ln === String(a);
    let idleSeg = null;
    function calcIdle() {
      if (idleSeg) return idleSeg;
      const HB = new Map(); for (const h of R.ht) { const k = Math.floor(h[0] / 20); let L_ = HB.get(k); if (!L_) { L_ = []; HB.set(k, L_); } L_.push(h); }
      const fightNear = (x, y, t) => { for (let k = Math.floor((t - 30) / 20); k <= Math.floor(t / 20); k++) { const L_ = HB.get(k); if (!L_) continue; for (const h of L_) if (Math.abs(h[1] - x) < 14 && Math.abs(h[2] - y) < 14) return true; } return false; };
      const nearOwn = (x, y, a, t) => R.bd.some((b, i) => Math.hypot(b[1] - x, b[2] - y) < 16 && ownerAt(i, t) === a);
      const gathering = (m, x, y, t) => R.rs.some((r, i) => r[3] <= t && t <= r[4] && Math.hypot(r[1] - x, r[2] - y) < 6 && gathererAt(i, t) === m.p);
      idleSeg = new Map();
      for (const m of R.m) {
        if (m.e - m.s < 600) continue; let prev = null, st = null; const segs = [];
        for (let t = m.s; t <= m.e; t += 30) {
          const p = mPos(m, t); if (!p) continue;
          const moving = prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 1.0; prev = p;
          const busy = moving || fightNear(p[0], p[1], t) || nearOwn(p[0], p[1], m.a, t) || gathering(m, p[0], p[1], t);
          if (!busy) { if (st == null) st = t; } else { if (st != null && t - st >= 600) segs.push([st, t]); st = null; }
        }
        if (st != null && m.e - st >= 600) segs.push([st, m.e]);
        if (segs.length) idleSeg.set(m, segs);
      }
      return idleSeg;
    }
    const idleNow = (m, t) => { if (!idleSeg) return 0; const L_ = idleSeg.get(m); if (!L_) return 0; for (const [a, b] of L_) if (t >= a + 600 && t <= b) return t - a; return 0; };

    // ---- feste Ebene
    const statC = document.createElement('canvas'); let statKey2 = '';
    function drawStatic() {
      if (statC.width !== cv.width || statC.height !== cv.height) { statC.width = cv.width; statC.height = cv.height; } const main = ctx; ctx = statC.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = BG; ctx.fillRect(0, 0, cw, chh);
      if (O.hm) heatmap();
      if (O.plan && plan) { ctx.save(); ctx.strokeStyle = 'rgba(68,64,60,.55)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; for (const Ln of LINES) { ctx.beginPath(); let f = true; for (let ix = -200; ix <= 1800; ix += 40) { const g = i2g(ix, Ln.y + Ln.k * (ix - Ln.x)); if (f) { ctx.moveTo(X(g[0]), Y(g[1])); f = false; } else ctx.lineTo(X(g[0]), Y(g[1])); } ctx.stroke(); } ctx.setLineDash([]);
        const lab = { 1: [1450, 330], 2: [1490, 700], 3: [760, 560], 4: [70, 270], 5: [90, 1060] }; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
        for (let z = 1; z <= 5; z++) { const g = i2g(...lab[z]); const tms = [plan.lanes && plan.lanes[z], z === 3 ? (plan.mid || []).join('+') : ''].filter(Boolean).join(' '); ctx.fillStyle = 'rgba(28,25,23,.8)'; ctx.fillText(ZN[z] + (tms ? ' · ' + tms : ''), Math.min(cw - 40, Math.max(40, X(g[0]))), Math.min(chh - 10, Math.max(14, Y(g[1])))); } ctx.restore(); }
      // Mitte
      if (O.mid) { const c = [[BOX.s0, BOX.d0], [BOX.s0, BOX.d1], [BOX.s1, BOX.d1], [BOX.s1, BOX.d0]].map(([s, d]) => [(s + d) / 2, (s - d) / 2]); ctx.save(); ctx.fillStyle = 'rgba(250,204,21,.10)'; ctx.strokeStyle = 'rgba(161,98,7,.85)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.beginPath(); c.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      // Mauern
      if (O.wall) { const w = Math.max(3, 4.5 * scl); WALLS.forEach((W) => wall(W, w)); rings.forEach((rg) => { if (!rg) return; const P = []; for (let a = 0; a <= 360; a += 6) { const r_ = a * Math.PI / 180, dd = Math.abs(((r_ - rg.g + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (dd < 0.42) { if (P.length > 1) wall(P.splice(0), w); P.length = 0; continue; } P.push([rg.x + Math.cos(r_) * rg.r, rg.y + Math.sin(r_) * rg.r]); } if (P.length > 1) wall(P, w); }); }

      if (O.rs) { ctx.strokeStyle = 'rgba(87,70,45,.45)'; ctx.lineWidth = 1; for (const s of RSPOTS) { ctx.beginPath(); ctx.arc(X(s[0]), Y(s[1]), Math.max(1.8, 2.4 * Math.min(1.6, scl)), 0, Math.PI * 2); ctx.stroke(); } }
      ctx = main;
    }
    const nowMs = () => performance.now();
    let gatNow = [];
    function draw(realDt) {
      if (!host.isConnected) return;
      const t = S.t; S.lastT = t;
      if (S.dir) camera(t, realDt); else if (S.follow) { let tp = null; if (S.follow === 'ark') { const a = ark.find((x) => x[0] <= t && t <= x[1] && x[5]); tp = a ? sPos(a[5], Math.min(t, a[5].e)) : arkLie(t); } else { const m = S.follow.m; if (t >= m.s && t <= m.e) tp = sPos(m, t); }
        if (tp) { if (S.view.k < 2) S.view.k = 2.2; fitView(); S.view.x += cw / 2 - X(tp[0]); S.view.y += chh / 2 - Y(tp[1]); fitView(); } }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, chh);
      // feste Ebene (Boden, Heatmap, Lanes, Mitte, Mauern, Ressourcen-Plätze) – nur neu zeichnen, wenn sich Ansicht/Schalter ändern
      const sk = [cw, chh, dpr, scl.toFixed(4), ox.toFixed(1), oy.toFixed(1), O.hm, O.plan, O.mid, O.wall, O.rs].join('|');
      if (sk !== statKey2) { statKey2 = sk; drawStatic(); }
      ctx.drawImage(statC, 0, 0, cw, chh);
      // Gebäude-Zonen
      R.bd.forEach((b, i) => { const o = ownerAt(i, t), k = BLD[b[0]] ? BLD[b[0]][3] : ''; if (k === 'anu' || k === 'ark') return; ctx.fillStyle = col(o).bg; ctx.beginPath(); ctx.arc(X(b[1]), Y(b[2]), 22 * scl, 0, Math.PI * 2); ctx.fill(); });
      // Ressourcen
      if (O.rs) {
        R.rs.forEach((r, i) => { if (r[3] > t || r[4] <= t) return; const rr = (3 + r[0] * 0.9) * Math.max(1, Math.min(1.7, scl)), x = X(r[1]), y = Y(r[2]);
          stamp(sprite(`s|${r[0]}|${half_(rr)}`, rr + 4, () => {
          ctx.fillStyle = RSC[r[0]] || RSC[1]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#292524'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, rr + 1.4, 0, Math.PI * 2); ctx.stroke();
          if (rr >= 5) { ctx.fillStyle = '#1c1917'; ctx.font = `bold ${Math.round(rr * 1.1)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(r[0]), 0, 0.5); ctx.textBaseline = 'alphabetic'; }
          }), x, y);
          const g = gathererAt(i, t); if (g >= 0) { const pu = 0.5 + 0.5 * Math.sin(nowMs() / 220); ctx.strokeStyle = col(plTeam(g)).c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, rr + 3 + 3 * pu, 0, Math.PI * 2); ctx.stroke(); } });
      }
      if (O.groute) drawRoutes(t);
      // Kampf-Hitze jetzt
      if (O.heat) { const a0 = Math.max(0, lastIdx(R.ht, t - 30)); for (let i = a0; i < R.ht.length && R.ht[i][0] <= t; i++) { const h = R.ht[i]; if (h[0] < t - 30) continue; const age = (t - h[0]) / 30, rr = Math.min(18, 4 + Math.sqrt(h[3]) * 1.6) * Math.max(0.6, scl); ctx.fillStyle = `rgba(234,88,12,${(0.5 * (1 - age)).toFixed(3)})`; ctx.beginPath(); ctx.arc(X(h[1]), Y(h[2]), rr, 0, Math.PI * 2); ctx.fill(); } }
      // Map-Skills (Wirkbereich)
      for (const s of R.sko) { if (s[0] > t || s[1] < t) continue; ctx.strokeStyle = col(s[4]).c; ctx.fillStyle = col(s[4]).bg; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(X(s[2]), Y(s[3]), 16 * scl, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); }
      for (const e of skEv) { if (e[6] == null || e[0] > t || e[0] < t - 100) continue; ctx.strokeStyle = col(e[2]).c; ctx.globalAlpha = 1 - (t - e[0]) / 100; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(e[6]), Y(e[7]), 12 * scl, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
      // Städte
      for (let pi = 0; pi < R.pl.length; pi++) { const c = cityAt(pi, t); if (!c) continue; const a = plTeam(pi), on = isOn(a, pi); ctx.globalAlpha = on ? 0.95 : 0.3; ctx.fillStyle = col(a).c; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 1; const s = Math.max(3, 4 * Math.min(1.6, scl)); ctx.fillRect(X(c[0]) - s, Y(c[1]) - s, s * 2, s * 2); ctx.strokeRect(X(c[0]) - s, Y(c[1]) - s, s * 2, s * 2); }
      ctx.globalAlpha = 1;
      // Laternen (Verborgener Wachposten)
      for (const l of R.lan || []) { if (l[0] > t || l[1] < t) continue; lantern(X(l[2]), Y(l[3]), Math.max(4, 5 * Math.min(1.6, scl)), col(l[4])); }
      // Arche-Statue in der Mitte, bis sie aufgehoben wird
      const aL = arkLie(t); if (aL) { const im = icon('ark'), h = Math.max(26, 30 * Math.min(1.6, scl)), pu = 0.5 + 0.5 * Math.sin(nowMs() / 200); ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 16; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(aL[0]), Y(aL[1]), h * 0.55 + 3 * pu, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); if (im) ctx.drawImage(im, X(aL[0]) - h * 0.43, Y(aL[1]) - h * 0.75, h * 0.86, h); }
      // Teleports
      if (O.tp) for (const e of tps) { if (e[0] > t || e[0] < t - 100) continue; const a = plTeam(e[2]), mk = S.marks.tp[e[2] + '_' + e[0]], age = (t - e[0]) / 100; ctx.strokeStyle = col(a).c; ctx.globalAlpha = 1 - age * 0.8; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(e[3]), Y(e[4])); ctx.lineTo(X(e[5]), Y(e[6])); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 2.5; ctx.strokeStyle = mk === 1 ? '#16a34a' : mk === 0 ? '#dc2626' : col(a).c; ctx.beginPath(); ctx.arc(X(e[5]), Y(e[6]), 7, 0, Math.PI * 2); ctx.stroke(); if (O.nm || mk != null) { ctx.fillStyle = '#1c1917'; ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText((mk === 1 ? '✅ ' : mk === 0 ? '❌ ' : '🌀 ') + plName(e[2]), X(e[5]), Y(e[6]) - 11); } ctx.globalAlpha = 1; }
      // Gebäude
      ctx.textAlign = 'center';
      R.bd.forEach((b, i) => {
        const o = ownerAt(i, t), info = BLD[b[0]] || ['?', '?', 0, 'x'], px = X(b[1]), py = Y(b[2]), r = Math.max(5, 7 * Math.min(1.8, scl));
        bldSym(b[0], px, py, r, o);
        const gn = garAt(i, t); if (gn > 0 && info[3] !== 'anu' && info[3] !== 'ark') { ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.arc(px + r * 1.15, py - r * 1.15, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fde68a'; ctx.font = 'bold 9px system-ui, sans-serif'; ctx.fillText(String(gn), px + r * 1.15, py - r * 1.15 + 3); }
        if (S.sel && S.sel.b === i) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, py, r * 2.2, 0, Math.PI * 2); ctx.stroke(); }
        if (scl > 0.55) { ctx.font = `600 ${Math.max(9, Math.min(12, 10 * scl))}px system-ui, sans-serif`; ctx.fillStyle = 'rgba(28,25,23,.9)'; ctx.fillText(bldName(b[0]), px, py + r * 1.6 + 10); if (info[2]) { ctx.fillStyle = col(o).t; ctx.fillText('+' + info[2] + '/m', px, py + r * 1.6 + 22); } }
      });
      // Märsche
      const alive = []; for (const m of R.m) { if (m.s > t) break; if (m.e < t) continue; alive.push(m); }
      const carriers = ark.filter((a) => a[0] <= t && t <= a[1] && a[5]);
      for (const m of alive) { m._p = sPos(m, t); m._pt = t; }
      gatNow = []; if (O.rs) R.rs.forEach((r, i) => { if (r[3] <= t && t < r[4]) { const g = gathererAt(i, t); if (g >= 0) gatNow.push([g, r[1], r[2]]); } });
      // Arche-Weg
      for (const a of carriers) { const m = a[5]; ctx.strokeStyle = 'rgba(202,138,4,.95)'; ctx.lineWidth = 3; ctx.beginPath(); let f = true; for (let tt = a[0]; tt <= t; tt += 20) { const q = mPos(m, Math.min(tt, m.e)); if (!q) continue; if (f) { ctx.moveTo(X(q[0]), Y(q[1])); f = false; } else ctx.lineTo(X(q[0]), Y(q[1])); } ctx.stroke(); }
      ovUnder(t);
      // Spieler-Fokus: alle Wege des Spielers im ganzen Match
      if (O.focus && S.pl >= 0) { ctx.strokeStyle = col(plTeam(S.pl)).c; ctx.globalAlpha = 0.35; ctx.lineWidth = 2; for (const m of R.m) { if (m.p !== S.pl || !m.o) continue; for (const o of m.o) { ctx.beginPath(); ctx.moveTo(X(o[2]), Y(o[3])); for (let i = 4; i + 2 < o.length; i += 3) { if (o[i] > o[1] + 1) break; ctx.lineTo(X(o[i + 1]), Y(o[i + 2])); } ctx.stroke(); } } ctx.globalAlpha = 1; }
      if (O.mar) {
        for (const m of alive) {
          const on = isOn(m.a, m.p), p = m._p; if (!p || !on) continue; const c = col(m.a);
          if (O.tr) { ctx.strokeStyle = c.c; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 30; k >= 0; k -= 3) { const q = mPos(m, Math.max(m.s, t - k * 10)); if (q) (k === 30 ? ctx.moveTo(X(q[0]), Y(q[1])) : ctx.lineTo(X(q[0]), Y(q[1]))); } ctx.stroke(); ctx.globalAlpha = 1; }
          if (lineOn(m.a)) { const rt = mRoute(m, t); if (rt) { ctx.strokeStyle = c.c; ctx.globalAlpha = 0.55; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); for (const q of rt) ctx.lineTo(X(q[0]), Y(q[1])); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
            if (O.arr) arrowAt(m, rt, p, t); } }
        }
        for (const m of alive) {
          const p = m._p; if (!p) continue; const on = isOn(m.a, m.p), c = col(m.a);
          const tr = trAt(m.tr, t), rr = (4.6 + 2.6 * Math.sqrt(Math.min(1, (tr || 0) / 400000))) * Math.max(0.9, Math.min(1.7, scl)) * (O.msz || 1);
          if (m._kt == null || t < m._kt || t - m._kt > 8) { m._kt = t; m._gar = !mRoute(m, t) && R.bd.some((b, i) => Math.abs(b[1] - p[0]) < 14 && Math.abs(b[2] - p[1]) < 14 && ownerAt(i, t) === m.a); }
          const kind = m.rb ? 'rb' : m._gar ? 'gar' : m.mix ? 'mix' : (KIND_ICON[troopCat(m.tt)] || 'inf');
          const isR = O.ral && (m.ry || m.mem) && !m.rb; if (isR) rallyBadge(kind === 'gar' ? (m.mix ? 'mix' : KIND_ICON[troopCat(m.tt)] || 'inf') : kind, X(p[0]), Y(p[1]), Math.min(rr, 9 * (O.msz || 1)), c, on, m.mem ? m.mem.length : 1); else badge(kind, X(p[0]), Y(p[1]), rr, c, on);
          if (on && O.pin && m.pn) pinRing(m, X(p[0]), Y(p[1]), isR ? rr * 1.6 : rr, t);
          if (on && O.rgb && m.rg && !m.rb && (scl > 0.95 || S.pl >= 0 || (S.sel && S.sel.m === m))) rageBar(m, X(p[0]), Y(p[1]), isR ? rr * 1.6 : rr, t);
          if (on) {
            if (carriers.some((a) => a[5] === m)) { const pu = 0.5 + 0.5 * Math.sin(nowMs() / 180); ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 14; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 6 + 3 * pu, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); const im = icon('ark'); if (im) ctx.drawImage(im, X(p[0]) - 11, Y(p[1]) - rr - 34, 22, 26); else { ctx.font = '18px system-ui'; ctx.fillText('🏺', X(p[0]), Y(p[1]) - rr - 10); } }
            if (S.sel && S.sel.m === m) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 7, 0, Math.PI * 2); ctx.stroke(); }
            if (O.idle && idleNow(m, t)) { ctx.font = '13px system-ui'; ctx.fillText('💤', X(p[0]) + rr + 6, Y(p[1]) - rr - 2); }
            if (O.rs && gatNow.length) { for (const g of gatNow) if (g[0] === m.p && Math.abs(g[1] - p[0]) < 4 && Math.abs(g[2] - p[1]) < 4) { ctx.font = '11px system-ui'; ctx.fillText('🌾', X(p[0]) - rr - 7, Y(p[1]) - rr); break; } }
            if (O.nm && scl > 0.7) { ctx.fillStyle = '#1c1917'; ctx.font = '600 10px system-ui, sans-serif'; ctx.fillText(plName(m.p), X(p[0]), Y(p[1]) - rr - 4); }
          }
        }
        ctx.globalAlpha = 1;
      }
      // Späher
      for (const s of R.scout) { if (!s.k.length || s.k[0] > t || s.e < t) continue; let q = null; for (let i = 0; i + 2 < s.k.length; i += 3) if (s.k[i] <= t) q = [s.k[i + 1], s.k[i + 2]]; if (!q) continue; ctx.fillStyle = col(s.a).c; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(q[0]), Y(q[1]) - 4); ctx.lineTo(X(q[0]) + 3, Y(q[1])); ctx.lineTo(X(q[0]), Y(q[1]) + 4); ctx.lineTo(X(q[0]) - 3, Y(q[1])); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.font = '10px system-ui'; ctx.fillText('👁', X(q[0]) + 8, Y(q[1]) + 3); }
      // besiegte Märsche: Totenkopf (10 s)
      { const a0 = Math.max(0, lastIdx(defeated, t - 100, 'e')); ctx.font = `${Math.round(Math.max(12, 14 * Math.min(1.5, scl)))}px system-ui`; ctx.textAlign = 'center'; for (let i = a0; i < defeated.length && defeated[i].e <= t; i++) { const m = defeated[i]; if (m.e < t - 100 || !isOn(m.a, m.p)) continue; const p = mPos(m, m.e); if (!p) continue; ctx.globalAlpha = 1 - (t - m.e) / 100; ctx.fillText('☠', X(p[0]), Y(p[1]) + 5); } ctx.globalAlpha = 1; }
      // Markierung nach Klick (5 s echte Zeit)
      if (S.flash && nowMs() < S.flash[2]) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; const pr = 16 + 5 * Math.sin(nowMs() / 140); ctx.beginPath(); ctx.arc(X(S.flash[0]), Y(S.flash[1]), pr, 0, Math.PI * 2); ctx.stroke(); }
      ovArk(t, alive); ovTop(t, alive, realDt);
      S._alive = alive;
      const nw = nowMs(); if (S.play && realDt > 0 && nw - hudAt < 130) return; hudAt = nw;   // Texte und Listen reichen ~8× pro Sekunde
      if (!S.kino || S.dt) drawSpark();
      if (!S.kino || S.dr) hud(alive); else { if (S.ds) statsLive(); const rg = $('[data-alv-rng]'); if (document.activeElement !== rg) rg.value = Math.round(t); $('[data-alv-rt]').textContent = mmss(t / 10) + ' / ' + mmss(dur / 10); }
    }
    function arrowAt(m, rt, p, t) {
      const end = rt[rt.length - 1], prev = rt.length > 1 ? rt[rt.length - 2] : p; let kind = 0, bi = -1;
      R.bd.forEach((b, i) => { if (bi < 0 && Math.hypot(b[1] - end[0], b[2] - end[1]) < 14) bi = i; });
      if (bi >= 0) { const o = ownerAt(bi, t); kind = o === m.a ? 2 : 1; } else if (R.rs.some((r) => r[3] <= t && t < r[4] && Math.hypot(r[1] - end[0], r[2] - end[1]) < 5)) kind = 3;
      if (!kind) return;
      const ex = X(end[0]), ey = Y(end[1]), a = Math.atan2(ey - Y(prev[1]), ex - X(prev[0])), L_ = 9;
      ctx.fillStyle = kind === 1 ? '#b91c1c' : kind === 2 ? '#15803d' : '#a16207'; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - L_ * Math.cos(a - 0.45), ey - L_ * Math.sin(a - 0.45)); ctx.lineTo(ex - L_ * Math.cos(a + 0.45), ey - L_ * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
      if (scl > 0.9) { ctx.font = '10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(kind === 1 ? '⚔' : kind === 2 ? '🛡' : '🌾', ex - 14 * Math.cos(a), ey - 14 * Math.sin(a) - 4); }
    }
    const cityIdx = R.pl.map(() => []); for (const c of R.ct) if (cityIdx[c[0]]) cityIdx[c[0]].push([c[1], c[2], c[3]]);
    function cityAt(pi, t) { const L_ = cityIdx[pi]; if (!L_ || !L_.length) return null; const k = lastIdx(L_, t); return k < 0 ? null : [L_[k][1], L_[k][2]]; }
    // ---- Zeitleiste (Phasen, Punkte, Marken) und Gebäude-Balken
    const TL0 = 78;
    const TLX = (t, w) => TL0 + (t / dur) * (w - TL0 - 8);
    const sparkC = document.createElement('canvas'); let sparkKey = '';
    const ROWS = [[de ? 'Arche' : 'Ark', 0], [de ? 'Anubis · 🚩 · 🌾' : 'Anubis · 🚩 · 🌾', 1], ['Highlights', 2], [de ? 'Favoriten' : 'Favourites', 3]];
    const rowY = (r, h) => h - 54 + r * 14;
    function drawSpark() {
      const w = sp.width / dpr, h = sp.height / dpr; if (w < 50) return;
      const key = [sp.width, sp.height, marksVer].join('|');
      if (key !== sparkKey) {
        sparkKey = key; sparkC.width = sp.width; sparkC.height = sp.height; const g = sparkC.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const bands = [[0, ph1, 'rgba(148,163,184,.10)', de ? 'Vorbereitung' : 'Preparation'], [ph1, ph2 || dur, 'rgba(59,130,246,.08)', 'Phase 1'], [ph2 || dur, dur, 'rgba(234,179,8,.08)', 'Phase 2']];
        g.font = '10px system-ui'; g.textAlign = 'left';
        for (const [a, b, c, l] of bands) { if (b <= a) continue; g.fillStyle = c; g.fillRect(TLX(a, w), 0, TLX(b, w) - TLX(a, w), h); g.fillStyle = 'rgba(148,163,184,.8)'; g.fillText(l, TLX(a, w) + 4, 11); }
        const top = 16, bot = h - 64;
        g.fillStyle = 'rgba(148,163,184,.75)'; g.fillText(de ? 'Punkte' : 'Score', 6, (top + bot) / 2 + 3);
        if (R.sc.length) { const mx = Math.max(1, ...R.sc[R.sc.length - 1].slice(1)); [0, 1].forEach((i) => { g.strokeStyle = i ? '#ef4444' : '#3b82f6'; g.lineWidth = 1.8; g.beginPath(); R.sc.forEach((sv, k) => { const xx = TLX(sv[0], w), yy = bot - (sv[1 + i] / mx) * (bot - top); k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }); g.stroke(); }); }
        ROWS.forEach(([l, r]) => { const yy = rowY(r, h); g.fillStyle = 'rgba(148,163,184,.10)'; g.fillRect(TL0, yy - 7, w - TL0 - 8, 13); g.fillStyle = 'rgba(203,213,225,.85)'; g.font = '10px system-ui'; g.textAlign = 'left'; g.fillText(l, 6, yy + 3); });
        g.font = '12px system-ui'; g.textAlign = 'center';
        for (const m of MARKS) { const xx = TLX(m.t, w), yy = rowY(m.row, h); m._x = xx; m._y = yy; g.fillStyle = m.row === 3 ? '#f472b6' : m.own != null ? '#facc15' : '#fff'; g.fillText(m.ic, xx, yy + 4); }
      }
      sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, sp.width, sp.height); sctx.drawImage(sparkC, 0, 0);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0); sctx.fillStyle = '#fde68a'; sctx.fillRect(TLX(S.t, w) - 1, 0, 2, h);
    }
    const GORD = R.bd.map((b, i) => i).sort((a, b) => (BLD[R.bd[a][0]] ? BLD[R.bd[a][0]][2] : 0) - (BLD[R.bd[b][0]] ? BLD[R.bd[b][0]][2] : 0) || a - b).reverse();
    function drawGantt() {
      const c = host.querySelector('[data-alv-gantt]'); if (!c) return; const r = c.getBoundingClientRect(); if (r.width < 50) return;
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width, LW = 120, X2 = (t) => LW + (t / dur) * (w - LW - 6);
      g.font = '10px system-ui'; g.textAlign = 'left';
      GORD.forEach((bi, row) => { const L_ = bOwn[bi]; const yy = 4 + row * 14; const o = ownerAt(bi, S.t); g.fillStyle = o >= 0 ? col(o).l : '#94a3b8'; g.fillText(bldName(R.bd[bi][0]), 4, yy + 9);
        g.fillStyle = 'rgba(148,163,184,.12)'; g.fillRect(LW, yy, w - LW - 6, 10);
        for (let k = 0; k < L_.length; k++) { const a = L_[k][1]; if (a !== 0 && a !== 1) continue; const ta = L_[k][0], tb = k + 1 < L_.length ? L_[k + 1][0] : dur; g.fillStyle = a ? 'rgba(239,68,68,.85)' : 'rgba(59,130,246,.85)'; g.fillRect(X2(ta), yy, Math.max(1, X2(tb) - X2(ta)), 10); } });
      g.fillStyle = '#fde68a'; g.fillRect(X2(S.t) - 1, 0, 2, r.height);
    }
    // ---- Zähler, Uhr, Ticker, Banner
    const scoreAt = (t) => { const k = lastIdx(R.sc, t); return k < 0 ? [0, 0] : [R.sc[k][1], R.sc[k][2]]; };
    const killsAt = (t) => { const k = lastIdx(R.kl, t); return k < 0 ? [0, 0] : [R.kl[k][1], R.kl[k][2]]; };
    const srcAt = (t) => { const out = [[0, 0, 0], [0, 0, 0]]; for (const a of [0, 1]) { let k = -1; for (let i = lastIdx(R.scs, t); i >= 0; i--) if (R.scs[i][1] === a) { k = i; break; } if (k >= 0) out[a] = R.scs[k].slice(2, 5); } return out; };
    const nTeam = [0, 1].map((a) => R.pl.filter((p) => p[2] === a).length);
    let hudKey = '';
    function hud(alive) {
      const t = S.t, sc = scoreAt(t), rate = [0, 0], nb = [0, 0];
      R.bd.forEach((b, i) => { const o = ownerAt(i, t); if (o === 0 || o === 1) nb[o]++; }); ptsRate(t).forEach((v, a) => { rate[a] = v; });
      [0, 1].forEach((i) => { const a = host.querySelector(`[data-alv-sc="${i}"]`); if (a) a.textContent = fmtN(sc[i]); const r = host.querySelector(`[data-alv-rate="${i}"]`); if (r) { const bo = boostAt(i, t); r.textContent = '+' + rate[i] + '/m' + (bo ? ` (▲${Math.round(bo * 100)} %)` : ''); r.title = bo ? [nomAt(i, t) ? 'Nomarch +30 %' : '', bossAt(i, t) ? `Anubis +${Math.round(bossAt(i, t) * 100)} %` : ''].filter(Boolean).join(' · ') : ''; } });
      $('[data-alv-clock]').textContent = mmss((clockEnd - t) / 10);
      $('[data-alv-rt]').textContent = (de ? 'Spielzeit ' : 'Time ') + mmss(t / 10);
      $('[data-alv-phase]').textContent = t < ph1 ? (de ? 'Vorbereitung' : 'Preparation') : ph2 && t >= ph2 ? 'Phase 2' : 'Phase 1';
      const rg = $('[data-alv-rng]'); if (document.activeElement !== rg) rg.value = Math.round(t);
      const nm = [0, 0], tr = [0, 0], cat = [[0, 0, 0, 0], [0, 0, 0, 0]], lane = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
      for (const m of alive) { if (m.a !== 0 && m.a !== 1) continue; nm[m.a]++; tr[m.a] += trAt(m.tr, t) || 0; const c = troopCat(m.tt); if (c >= 0) cat[m.a][c]++; const p = m._p; if (p) lane[m.a][zoneAt(p[0], p[1])]++; }
      const nd = [0, 0]; for (const m of defeated) { if (m.e > t) break; if (m.a === 0 || m.a === 1) nd[m.a]++; }
      const ntp = [0, 0]; for (const e of tps) { if (e[0] > t) break; const a = plTeam(e[2]); if (a === 0 || a === 1) ntp[a]++; }
      const gt = [0, 0]; R.pl.forEach((p, i) => { if (p[2] === 0 || p[2] === 1) gt[p[2]] += cAt(gatC[i], t); });
      const kl = killsAt(t); let fights = 0; { const a0 = Math.max(0, lastIdx(R.ht, t - 30)); for (let i = a0; i < R.ht.length && R.ht[i][0] <= t; i++) if (R.ht[i][0] > t - 30) fights++; }
      const rr_ = realRate(t).map((v) => Math.max(0, Math.round(v))), fc_ = forecast(t), ryN = [[0, 0], [0, 0]]; for (const r of R.ry) { if (r[0] > t) break; ryN[r[3]][1]++; if (r[6] === 'erobert' && r[7] <= t) ryN[r[3]][0]++; }
      const key = [rr_, fc_, ryN, nm, Math.round(tr[0] / 1e4), Math.round(tr[1] / 1e4), nb, kl, nd, ntp, gt, fights, cat, lane].join('|');
      if (key !== hudKey) {
        hudKey = key;
        const box = (l, a, b, f) => `<div class="rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1"><div class="text-[10px] text-slate-500 truncate">${l}</div><div class="text-sm font-semibold tabular-nums whitespace-nowrap"><span style="color:${COL[0].l}">${f ? f(a) : a}</span> <span class="text-slate-600">·</span> <span style="color:${COL[1].l}">${f ? f(b) : b}</span></div></div>`;
        const lz = ['Mitte', 'TD', 'TC', 'M', 'TB', 'TA'];
        const laneBars = `<div class="col-span-3 rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1"><div class="text-[10px] text-slate-500 mb-0.5">${de ? 'Lane-Druck (Märsche)' : 'Lane pressure (marches)'}</div><div class="grid grid-cols-6 gap-1 text-[10px] tabular-nums">${[0, 1, 2, 3, 4, 5].map((z) => { const a = lane[0][z], b = lane[1][z], s = Math.max(1, a + b); return `<div><div class="text-slate-400 text-center">${z === 0 ? (de ? 'Mitte' : 'Mid') : lz[z]}</div><div class="h-1.5 rounded overflow-hidden flex bg-ink-800"><div style="width:${(a / s) * 100}%;background:${COL[0].c}"></div><div style="width:${(b / s) * 100}%;background:${COL[1].c}"></div></div><div class="text-center"><span style="color:${COL[0].l}">${a}</span>:<span style="color:${COL[1].l}">${b}</span></div></div>`; }).join('')}</div></div>`;
        const catRow = `<div class="col-span-3 rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1 text-[11px] tabular-nums flex justify-between gap-2"><span style="color:${COL[0].l}">${TICON.map((ic, i) => ic + cat[0][i]).join(' ')}</span><span class="text-slate-600">${de ? 'Truppenart' : 'Troops'}</span><span style="color:${COL[1].l}">${TICON.map((ic, i) => ic + cat[1][i]).join(' ')}</span></div>`;
        $('[data-alv-cnt]').innerHTML = box(de ? 'Märsche Feld' : 'Marches', nm[0], nm[1]) + box(de ? 'Truppen Feld' : 'Troops', tr[0], tr[1], fmtS) + box(de ? 'Gebäude' : 'Buildings', nb[0], nb[1])
          + box('Kills', kl[0], kl[1], fmtS) + box(de ? 'Besiegt (verloren)' : 'Defeated (lost)', nd[0], nd[1]) + box('Teleports', `${ntp[0]}/${nTeam[0]}`, `${ntp[1]}/${nTeam[1]}`)
          + box(de ? 'Gesammelt' : 'Gathered', gt[0], gt[1], fmtN) + `<div class="rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1"><div class="text-[10px] text-slate-500 truncate">${de ? 'Kampf-Orte jetzt' : 'Fight spots now'}</div><div class="text-sm font-semibold tabular-nums text-orange-300">${fights}</div></div>`
          + box(de ? 'Punkte/Min' : 'Points/min', rate[0], rate[1]) + box(de ? 'echt (letzte Min.)' : 'real (last min)', rr_[0], rr_[1], fmtN)
          + (fc_ ? box(de ? 'Hochrechnung' : 'Forecast', '≈' + fmtS(fc_[0]), fmtS(fc_[1])) : box(de ? 'Hochrechnung' : 'Forecast', '–', '–')) + box(de ? 'Rallys erobert/ges.' : 'Rallies won/all', `${ryN[0][0]}/${ryN[0][1]}`, `${ryN[1][0]}/${ryN[1][1]}`) + catRow + laneBars;
      }
      ticker(); selInfo(); if (['pl', 'trade', 'src', 'idle', 'plan', 'bld', 'rally', 'duel', 'card', 'cmp', 'pin', 'gat', 'en', 'as'].includes(S.tabStat)) statsLive();
    }
    function evText(e) {
      const tg = (a) => (R.al[a] ? `<b style="color:${col(a).l}">${esc(R.al[a].tag)}</b>` : '?');
      const pn = (i) => (i >= 0 ? `<b style="color:${col(plTeam(i)).l}">${esc(plName(i))}</b>` : '?');
      const bn = (i) => (R.bd[i] ? esc(bldName(R.bd[i][0])) : (de ? 'Gebäude' : 'building'));
      switch (e[1]) {
        case 'tp': { const mk = S.marks.tp[e[2] + '_' + e[0]]; return [mk === 1 ? '✅' : mk === 0 ? '❌' : '🌀', `${pn(e[2])} ${de ? 'teleportiert' : 'teleports'}`]; }
        case 'tph': return ['↩️', `${pn(e[2])} ${de ? 'ist zurück auf dem Startplatz (zählt nicht als Teleport)' : 'is back at the start position (not counted as teleport)'}`];
        case 'ry': return ['🔺', `${pn(e[3])} ${de ? 'ruft eine Rally auf:' : 'calls a rally on'} ${esc(ryGoal(R.ry[e[4]]))}`];
        case 'ryr': { const r = R.ry[e[4]], m = r[5] >= 0 ? R.m[r[5]] : null; return ['🔺', `${de ? 'Rally von' : 'Rally by'} ${pn(e[3])} → ${esc(ryGoal(r))}: <span class="${RES[r[6]][1]}">${RES[r[6]][0]}</span>${m && m.mem ? ` <span class="text-slate-500">(${m.mem.length} ${de ? 'Spieler' : 'players'})</span>` : ''}`]; }
        case 'fb': return ['🩸', `${tg(e[2])} ${de ? 'greift zuerst an:' : 'first attack on'} ${bn(e[3])}`];
        case 'occ': return ['🏳️', `${tg(e[2])} ${de ? 'hat besetzt:' : 'has occupied'} ${bn(e[3])}`];
        case 'chg': return ['⚔️', `${tg(e[2])} ${de ? 'nimmt ein:' : 'takes'} ${bn(e[3])} <span class="text-slate-500">(${de ? 'Besetzung läuft' : 'occupying'})</span>`];
        case 'ark1': return ['🏺', `${esc(e[3])} (${tg(e[2])}) ${de ? 'nimmt die Arche' : 'picks up the Ark'}`];
        case 'ark2': return ['🏺', `${esc(e[3])} (${tg(e[2])}) ${de ? 'liefert die Arche ab ✅' : 'delivers the Ark ✅'}`];
        case 'boss': return ['👹', `${de ? 'Boss Welle' : 'Boss wave'} ${e[3]} ${de ? 'erscheint am' : 'appears at'} Altar of Anubis`];
        case 'bossk': return ['☠', `${pn(e[4])} (${tg(e[2])}) ${de ? 'besiegt Boss Welle' : 'defeats boss wave'} ${e[3]}`];
        case 'sk': { const u_ = asOf(e); return ['✨', `${e[4] >= 0 ? pn(e[4]) : tg(e[2])}: ${esc(skillName(e[3]))}${u_ && u_[7].length ? ` <b class="text-gold-300">${hitTxt(u_)}</b>` : ''}`]; }
        case 'ph': return ['📯', `Phase ${e[2]} ${de ? 'beginnt' : 'starts'}`];
        case 'flag0': return ['🏺', de ? 'Arche erscheint in 15 Sekunden' : 'Ark appears in 15 seconds'];
        case 'flag1': return arkDrop.has(e) ? ['💥', `${esc(arkDrop.get(e)[3])} (${tg(arkDrop.get(e)[2])}) ${de ? 'lässt die Arche fallen' : 'drops the Ark'}`] : ['🏺', de ? 'Arche ist in der Mitte erschienen' : 'Ark has appeared in the middle'];
        case 'fight': return ['💥', `${de ? 'Großer Kampf' : 'Big fight'} ${e[2] >= 0 ? (de ? 'bei ' : 'at ') + bn(e[2]) : (de ? 'im Feld' : 'in the field')}: <span style="color:${COL[0].l}">${e[3]}</span> ${de ? 'gegen' : 'vs'} <span style="color:${COL[1].l}">${e[4]}</span> ${de ? 'Märsche' : 'marches'}`];
        default: return ['•', esc(e[1])];
      }
    }
    const evTeam = (e) => (['fb', 'occ', 'chg', 'ark1', 'ark2', 'bossk', 'sk', 'ry', 'ryr'].includes(e[1]) ? e[2] : e[1] === 'tp' || e[1] === 'tph' ? plTeam(e[2]) : -1);
    const evPl = (e) => (e[1] === 'tp' || e[1] === 'tph' ? e[2] : e[1] === 'ry' || e[1] === 'ryr' ? e[3] : e[1] === 'sk' || e[1] === 'bossk' ? e[4] : e[1] === 'ark1' || e[1] === 'ark2' ? (nameIdx.has(e[3]) ? nameIdx.get(e[3]) : -1) : -2);
    const evPos = (e) => { switch (e[1]) { case 'ry': case 'ryr': return [R.ry[e[4]][8], R.ry[e[4]][9]]; case 'tp': case 'tph': return [e[5], e[6]]; case 'fb': case 'occ': case 'chg': return R.bd[e[3]] ? [R.bd[e[3]][1], R.bd[e[3]][2]] : null; case 'boss': return [e[4], e[5]]; case 'sk': return e[6] != null ? [e[6], e[7]] : null; case 'fight': return [e[5], e[6]]; default: return null; } };
    const EVT = R.ev.concat(...R.ry.map((r, i) => [[r[0], 'ry', r[3], r[2], i], [Math.max(r[7], r[0] + 1), 'ryr', r[3], r[2], i]])).sort((a, b) => a[0] - b[0]);
    let evCache = null, evKey = '';
    function ticker(force) {
      const key = S.cat + '|' + S.team + '|' + S.pl;
      if (key !== evKey || force) { const cat = CATS.find((c) => c[0] === S.cat), types = cat && cat[2]; evCache = EVT.filter((e) => (!types || types.includes(e[1])) && (S.team < 0 || evTeam(e) < 0 || evTeam(e) === S.team) && (S.pl < 0 || evPl(e) === S.pl)); evKey = key; S.lastEvN = -1; }
      const n = lastIdx(evCache, S.t) + 1; if (n === S.lastEvN && !force) return; S.lastEvN = n;
      const L_ = evCache.slice(Math.max(0, n - 120), n).reverse();
      $('[data-alv-tick]').innerHTML = L_.length ? L_.map((e) => { const [ic, tx] = evText(e), p = evPos(e); return `<button type="button" data-alv-ev="${e[0]}" data-alv-ek="${esc(e[1])}" data-alv-ep="${e[1] === 'tp' ? e[2] : ''}" ${p ? `data-alv-ex="${p[0]}" data-alv-ey="${p[1]}"` : ''} class="alv-tick w-full text-left flex gap-2 px-2 py-1.5"><span class="tabular-nums text-slate-500 shrink-0 w-10">${mmss((clockEnd - e[0]) / 10)}</span><span class="shrink-0">${ic}</span><span class="text-slate-200 min-w-0">${tx}</span></button>`; }).join('')
        : `<div class="px-2 py-3 text-slate-500">${de ? 'Noch keine Ereignisse.' : 'No events yet.'}</div>`;
    }
    const heroSk = (pi, h) => { const x = (R.prof[pi] || []).find((q) => q[0] === h); return x ? ` <span class="text-amber-300/80 tabular-nums" title="${de ? 'Skill-Stufen' : 'Skill levels'}">${x[2].join('')}${x[3] ? '★' : ''}</span>` : ''; };
    const heroLine = (pi, a, b) => `${esc(heroName(a))}${heroSk(pi, a)}${b ? ' + ' + esc(heroName(b)) + heroSk(pi, b) : ''}`;
    function garList(bi, t) {
      const G = R.gd[bi]; if (!G || !G.length) return ''; const k = lastIdx(G, t); const L_ = k < 0 ? [] : G[k][1]; if (!L_.length) return `<div class="mt-1 text-slate-500">${de ? 'Niemand in der Garnison.' : 'Garrison is empty.'}</div>`;
      const sum = L_.reduce((z, x) => z + x[3], 0); return `<div class="mt-1.5 text-gold-300">🏛 ${de ? 'Garnison jetzt' : 'Garrison now'}: ${fmtN(sum)}</div>${L_.map((x, i) => `<div class="mt-0.5"><div class="flex justify-between gap-2"><span class="truncate">${i === 0 ? '👑 ' : ''}<b style="color:${col(plTeam(x[0])).l}">${esc(plName(x[0]))}</b> <span class="text-slate-500">${heroLine(x[0], x[1], x[2])}</span></span><span class="tabular-nums text-slate-300">${fmtK(x[3])}</span></div><div class="h-1 rounded bg-ink-800 overflow-hidden"><div class="h-full" style="width:${x[4] ? Math.round(100 * x[3] / x[4]) : 0}%;background:${col(plTeam(x[0])).c}"></div></div></div>`).join('')}`;
    }
    function selInfo() {
      const el = $('[data-alv-sel]'), s = S.sel, t = S.t; let html = '';
      if (!s) html = `<span class="text-slate-400">${de ? 'Tipp: Marsch, Gebäude oder Teleport anklicken – Ticker-Meldungen auch.' : 'Tip: click a march, building or teleport – ticker entries too.'}</span>`;
      else if (s.m) {
        const m = s.m, tr = trAt(m.tr, t), st = t < m.s ? (de ? 'noch nicht da' : 'not yet') : t > m.e ? (m.d ? (de ? '☠ besiegt' : '☠ defeated') : (de ? 'zurück / aufgelöst' : 'returned')) : mRoute(m, t) ? (de ? '🚶 marschiert' : '🚶 marching') : (de ? '⏸ steht' : '⏸ standing');
        const loss = m.mx ? Math.max(0, 1 - (tr || 0) / m.mx) : 0, idl = idleNow(m, t);
        html = `<div class="flex items-center justify-between gap-2"><b style="color:${col(m.a).l}">${esc(plName(m.p))}</b><span class="flex gap-1"><button type="button" data-alv-only="${m.p}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${de ? 'nur er' : 'only him'}</button><button type="button" data-alv-fokus="${m.p}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${de ? 'Fokus' : 'Focus'}</button><button type="button" data-alv-follow class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-sky-300">🎥</button></span></div>
          ${m.mem ? `<div class="mt-0.5 text-gold-300">🔺 Rally · ${m.mem.length} ${de ? 'Spieler' : 'players'}</div>${m.mem.map((q) => `<div class="text-slate-300">${esc(plName(q[0]))} <span class="text-slate-500">· ${heroLine(q[0], q[1], q[2])} · ${fmtK(q[3])}</span></div>`).join('')}` : `<div class="text-slate-300 mt-0.5">${heroLine(m.p, m.h[0], m.h[1])}</div>`}
          <div class="text-slate-400">${TICON[troopCat(m.tt)] || ''} ${esc(troopName(m.tt))} · ${st}${idl ? ` · 💤 ${mmss(idl / 10)}` : ''}</div>
          <div class="mt-1 tabular-nums">${de ? 'Truppen' : 'Troops'} <b class="text-white">${fmtN(tr)}</b> / ${fmtN(m.mx)} ${loss > 0.005 ? `<span class="text-red-300">(−${Math.round(loss * 100)} %)</span>` : ''}</div>
          <div class="h-1.5 rounded bg-ink-800 mt-1 overflow-hidden"><div class="h-full" style="width:${Math.round((1 - loss) * 100)}%;background:${col(m.a).c}"></div></div>
          <div class="mt-1 text-slate-400 tabular-nums">${de ? 'Tempo' : 'Speed'} ${m.v ? m.v.toFixed(2) : '–'} ${de ? 'Felder/s' : 'tiles/s'}${mSpeed(m) ? ` · ${de ? 'gemessen' : 'measured'} ${mSpeed(m).toFixed(2)}` : ''}${m.dg ? ` · Trade <b class="${tradeCls(mKS(m))}">${tradeTxt(mKS(m))}</b>` : ''}</div>${selMore(m, t)}`;
      } else if (s.b != null) {
        const b = R.bd[s.b], o = ownerAt(s.b, t), L_ = bOwn[s.b] || [], held = [0, 0];
        for (let i = 0; i < L_.length; i++) { const a = L_[i][1], ts = L_[i][0], te = i + 1 < L_.length ? L_[i + 1][0] : dur; if ((a === 0 || a === 1) && ts < t) held[a] += Math.min(te, t) - ts; }
        html = `<div class="flex items-center justify-between"><b class="text-gold-300">${esc(bldName(b[0]))}</b><span class="text-slate-400">${BLD[b[0]] && BLD[b[0]][2] ? '+' + BLD[b[0]][2] + '/m' : ''}</span></div>
          <div class="mt-0.5">${de ? 'Besitzer' : 'Owner'}: ${o >= 0 ? `<b style="color:${col(o).l}">${esc(R.al[o].tag)}</b>` : (de ? 'niemand' : 'nobody')} · ${de ? 'Garnison' : 'Garrison'} ${garAt(s.b, t)} · ${de ? 'Wechsel' : 'changes'} ${L_.filter((x) => x[0] <= t && x[1] >= 0).length}</div>
          <div class="tabular-nums text-slate-400">${de ? 'Gehalten' : 'Held'}: <span style="color:${COL[0].l}">${mmss(held[0] / 10)}</span> · <span style="color:${COL[1].l}">${mmss(held[1] / 10)}</span></div>${garList(s.b, t)}`;
      } else if (s.tp) {
        const e = s.tp, key = e[2] + '_' + e[0], mk = S.marks.tp[key], pl = planOf.get(e[2]);
        html = `<div class="flex items-center justify-between"><b style="color:${col(plTeam(e[2])).l}">🌀 ${esc(plName(e[2]))}</b><span class="text-slate-400 tabular-nums">${mmss((clockEnd - e[0]) / 10)}</span></div>
          <div class="text-slate-400 tabular-nums">${de ? 'von' : 'from'} ${Math.round(e[3])}|${Math.round(e[4])} → ${Math.round(e[5])}|${Math.round(e[6])}${pl && pl.slot ? ` · ${de ? 'Plan' : 'Plan'}: <b class="text-slate-200">${esc(pl.slot)}</b>` : ''}</div>
          <div class="mt-1 flex items-center gap-1.5">${mk === 1 ? `<span class="text-emerald-300 font-semibold">✅ ${de ? 'richtig' : 'correct'}</span>` : mk === 0 ? `<span class="text-red-300 font-semibold">❌ ${de ? 'falsch' : 'wrong'}</span>` : `<span class="text-slate-500">${de ? 'nicht bewertet' : 'not rated'}</span>`}
          ${CTX.canMark ? `<span class="ml-auto flex gap-1"><button type="button" data-alv-mk="1" data-alv-mkk="${key}" class="px-1.5 py-0.5 rounded border border-emerald-500/60 text-emerald-300">✅</button><button type="button" data-alv-mk="0" data-alv-mkk="${key}" class="px-1.5 py-0.5 rounded border border-red-500/60 text-red-300">❌</button><button type="button" data-alv-mk="x" data-alv-mkk="${key}" class="px-1.5 py-0.5 rounded border border-ink-600 text-slate-400" title="${de ? 'zurücksetzen' : 'reset'}">↺</button></span>` : ''}</div>`;
      }
      if (html !== S.lastSel) { el.innerHTML = html; S.lastSel = html; }
    }
    // ---- Auswertungen (Trade, Tempo, Sammeln)
    const tradeR = (dg) => (dg[1] > 0 ? dg[0] / dg[1] : dg[0] > 0 ? Infinity : null);
    const tradeTxt = (dg) => { const r = tradeR(dg); return r == null ? '–' : r === Infinity ? '∞' : r.toFixed(2).replace('.', de ? ',' : '.'); };
    const tradeCls = (dg) => { const r = tradeR(dg); return r == null ? 'text-slate-500' : r >= 1 ? 'text-emerald-300' : 'text-red-300'; };
    function mSpeed(m) {
      if (m._ms !== undefined) return m._ms; const v = [];   // Median über längere Laufstücke (kurze Gleit-Stücke zählen nicht)
      for (const o of m.o || []) { let pt = o[0], px = o[2], py = o[3]; for (let i = 4; i + 2 < o.length; i += 3) { if (o[i] > o[1]) break; const dd = Math.hypot(o[i + 1] - px, o[i + 2] - py), tt = o[i] - pt; if (dd > 2 && tt >= 20) v.push((dd / tt) * 10); pt = o[i]; px = o[i + 1]; py = o[i + 2]; } }
      v.sort((a_, b_) => a_ - b_); m._ms = v.length ? v[Math.floor(v.length / 2)] : 0; return m._ms;
    }
    let GS = null;   // Sammel-Sitzungen je Spieler: {ri, t0, t1, amt}
    function gatherSessions() {
      if (GS) return GS; GS = R.pl.map(() => []); const open = new Map();
      for (const g of R.gat) { const [t, ri, pi, amt, k] = g; if (k === 2) { open.set(ri, { ri, pi, t0: t, t1: null, amt: 0 }); } else if (k === 1) { const x = open.get(ri); if (x && x.pi === pi) x.amt += amt; else GS[pi] && GS[pi].push({ ri, t0: t, t1: t, amt }); } else if (k === 0) { const x = open.get(ri); if (x) { x.t1 = t; GS[x.pi].push(x); open.delete(ri); } } }
      for (const x of open.values()) { x.t1 = R.rs[x.ri][4]; GS[x.pi].push(x); }
      GS.forEach((L_) => L_.sort((a, b) => a.t0 - b.t0));
      // Wege bewerten: gab es beim Verlassen einen näheren freien Punkt?
      GS.forEach((L_, pi) => { const sp_ = (() => { const v = R.m.filter((m) => m.p === pi && !m.rb && m.v).map((m) => m.v).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : 1.6; })();
        for (let k = 1; k < L_.length; k++) { const A = R.rs[L_[k - 1].ri], B = R.rs[L_[k].ri], tA = L_[k - 1].t1; const dAB = Math.hypot(A[1] - B[1], A[2] - B[2]); let dMin = dAB, best = L_[k].ri;
          R.rs.forEach((r, i) => { if (i === L_[k - 1].ri || r[3] > tA || r[4] <= tA || gathererAt(i, tA) >= 0) return; const d = Math.hypot(A[1] - r[1], A[2] - r[2]); if (d < dMin) { dMin = d; best = i; } });
          L_[k].gap = L_[k].t0 - tA; L_[k].det = Math.max(0, (dAB - dMin) / sp_); L_[k].better = best !== L_[k].ri && L_[k].det > 15 ? best : -1; } });
      return GS;
    }
    function drawRoutes(t) {
      const G = gatherSessions(), only = S.pl >= 0 ? [S.pl] : R.pl.map((p, i) => i);
      for (const pi of only) { const L_ = (G[pi] || []).filter((x) => x.t0 <= t); if (!L_.length) continue; const c = col(plTeam(pi)), sel = S.pl === pi;
        ctx.save(); ctx.strokeStyle = c.c; ctx.globalAlpha = sel ? 0.9 : 0.35; ctx.lineWidth = sel ? 2.5 : 1.2; ctx.setLineDash(sel ? [] : [2, 3]); ctx.beginPath();
        L_.forEach((x, k) => { const r = R.rs[x.ri]; k ? ctx.lineTo(X(r[1]), Y(r[2])) : ctx.moveTo(X(r[1]), Y(r[2])); }); ctx.stroke(); ctx.setLineDash([]);
        if (sel) L_.forEach((x, k) => { const r = R.rs[x.ri], xx = X(r[1]), yy = Y(r[2]) - 12; ctx.globalAlpha = 1; ctx.fillStyle = x.better >= 0 ? '#b91c1c' : c.d; ctx.beginPath(); ctx.arc(xx, yy, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(k + 1), xx, yy + 3);
          if (x.better >= 0) { const b = R.rs[x.better]; ctx.strokeStyle = '#16a34a'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; const pr = R.rs[L_[k - 1].ri]; ctx.beginPath(); ctx.moveTo(X(pr[1]), Y(pr[2])); ctx.lineTo(X(b[1]), Y(b[2])); ctx.stroke(); ctx.setLineDash([]); } });
        ctx.restore(); }
    }
    // ======================================================================
    //  Overlays (v4): Angriffs-Linien, Rallys, Kill-Feed, Anzeigetafel, Rennen, Mini-Karte, Regie, Film, Kino, Kommentator
    // ======================================================================
    const b10 = (t) => Math.floor(t / 100);
    const BMI = new Map(); for (let i = 0; i + 3 < R.bm.length; i += 4) for (let k = b10(R.bm[i + 2]); k <= b10(R.bm[i + 3] + 10); k++) { let L_ = BMI.get(k); if (!L_) { L_ = []; BMI.set(k, L_); } L_.push(i); }
    const cityName = (x, y, a, t) => { let b = -1, bd = 14; for (let i = 0; i < R.pl.length; i++) { if (plTeam(i) === a) continue; const c = cityAt(i, t); if (!c) continue; const d = Math.hypot(c[0] - x, c[1] - y); if (d < bd) { bd = d; b = i; } } return b; };
    const ryGoal = (r) => { if (r[4] >= 0) return bldN(r[4]); const c = cityName(r[8], r[9], r[3], r[0]); return c >= 0 ? (de ? 'Stadt von ' : 'city of ') + plName(c) : (de ? 'Marsch im Feld' : 'march in the field'); };
    const RES = { erobert: [de ? '✅ erobert' : '✅ captured', 'text-emerald-300'], verl: [de ? '❌ gescheitert' : '❌ failed', 'text-red-300'], hilfe: [de ? '🛡 verstärkt' : '🛡 reinforced', 'text-sky-300'], abbr: [de ? '✖ abgebrochen' : '✖ cancelled', 'text-slate-400'], weg: [de ? '↩ zurück' : '↩ returned', 'text-slate-300'] };
    // Siege (Beteiligung), Serien
    const winC = R.pl.map(() => [[0, 0]]), losC = R.pl.map(() => [[0, 0]]), STK = [], bestStk = R.pl.map(() => 0);
    { const w = R.pl.map(() => 0), l = R.pl.map(() => 0), cur = R.pl.map(() => 0); for (const k of R.kf) { for (const p of k[4]) { w[p]++; winC[p].push([k[0], w[p]]); cur[p]++; if (cur[p] > bestStk[p]) bestStk[p] = cur[p]; if (cur[p] >= 10 && cur[p] % 5 === 0) STK.push([k[0], p, cur[p]]); } l[k[1]]++; losC[k[1]].push([k[0], l[k[1]]]); cur[k[1]] = 0; } }
    const say_ = (n) => { const s = String(n || '').normalize('NFKC').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(); return s.length >= 2 ? s : (de ? 'ein Spieler' : 'a player'); };
    // Große Momente (Banner + Kommentator)
    const BIG = (() => {
      const C = [], tg = (a) => (R.al[a] || {}).tag || '?';
      for (const e of R.ev) {
        if (e[1] === 'chg' && R.bd[e[3]] && BLD[R.bd[e[3]][0]] && BLD[R.bd[e[3]][0]][2] >= 80) { const r = R.ry.find((x) => x[6] === 'erobert' && x[4] === e[3] && x[3] === e[2] && Math.abs(x[7] - e[0]) < 80); const b = R.bd[e[3]];
          C.push({ t: e[0], a: e[2], w: 60 + BLD[b[0]][2] / 5, ic: r ? '🔺' : '⚔️', tx: r ? `${de ? 'Rally von' : 'Rally by'} ${plName(r[2])} ${de ? 'erobert' : 'captures'} ${bldN(e[3])}` : `${tg(e[2])} ${de ? 'nimmt' : 'takes'} ${bldN(e[3])}`, say: r ? `${de ? 'Rally von' : 'Rally by'} ${say_(plName(r[2]))} ${de ? 'erobert den' : 'captures the'} ${bldN(e[3])}` : `${tg(e[2])} ${de ? 'nimmt den' : 'takes the'} ${bldN(e[3])}`, x: b[1], y: b[2] }); }
        else if (e[1] === 'ark1') C.push({ t: e[0], a: e[2], w: 100, ic: '🏺', tx: `${e[3]} ${de ? 'hat die Arche!' : 'has the Ark!'}`, say: `${say_(e[3])} ${de ? 'hat die Arche' : 'has the Ark'}`, x: arkPos[0], y: arkPos[1] });
        else if (e[1] === 'ark2') { const c = ark.find((a) => a[1] === e[0] && a[5]), p = c ? mPos(c[5], Math.min(e[0], c[5].e)) : null; C.push({ t: e[0], a: e[2], w: 110, ic: '🏆', tx: `${tg(e[2])} ${de ? 'bringt die Arche heim!' : 'brings the Ark home!'}`, say: `${tg(e[2])} ${de ? 'bringt die Arche heim! Stark gemacht von' : 'brings the Ark home! Great work by'} ${say_(e[3])}`, x: p ? p[0] : null, y: p ? p[1] : null }); }
        else if (e[1] === 'bossk') C.push({ t: e[0], a: e[2], w: 55, ic: '👹', tx: `${tg(e[2])} ${de ? 'besiegt Boss Welle' : 'defeats boss wave'} ${e[3]}`, say: `${tg(e[2])} ${de ? 'besiegt den Boss' : 'defeats the boss'}` });
        else if (e[1] === 'ph') C.push({ t: e[0], a: -1, w: 50, ic: '📯', tx: `Phase ${e[2]} ${de ? 'beginnt' : 'starts'}`, say: `Phase ${e[2]} ${de ? 'beginnt' : 'starts'}` });
      }
      for (const s of STK) C.push({ t: s[0], a: plTeam(s[1]), w: 30 + s[2], ic: '🔥', tx: `${plName(s[1])}: ${s[2]} ${de ? 'Siege in Folge' : 'wins in a row'}`, say: `${say_(plName(s[1]))}, ${s[2]} ${de ? 'Siege in Folge' : 'wins in a row'}` });
      let lead = 0; for (const s of R.sc) { if (s[1] < 200 || s[2] < 200) continue; const l = Math.sign(s[1] - s[2]); if (l && lead && l !== lead) { const a = l > 0 ? 0 : 1; C.push({ t: s[0], a, w: 80, ic: '🔄', tx: `${tg(a)} ${de ? 'geht in Führung!' : 'takes the lead!'}`, say: `${tg(a)} ${de ? 'geht in Führung' : 'takes the lead'}` }); } if (l) lead = l; }
      { const K = R.kf; let last = -999; for (let i = 0, j = 0; i < K.length; i++) { while (K[i][0] - K[j][0] > 80) j++; const c = [0, 0]; for (let k = j; k <= i; k++) c[plTeam(K[k][1])]++; const v = c[0] >= c[1] ? 0 : 1; if (c[v] >= 6 && K[i][0] - last > 900) { last = K[i][0]; C.push({ t: K[i][0], a: 1 - v, w: 75, ic: '💥', tx: `${tg(1 - v)} ${de ? 'besiegt' : 'defeats'} ${c[v]} ${de ? 'Märsche in 8 Sekunden!' : 'marches in 8 seconds!'}`, say: `${de ? 'Großer Kampf!' : 'Big fight!'} ${tg(1 - v)} ${de ? 'besiegt' : 'defeats'} ${c[v]} ${de ? 'Märsche auf einmal' : 'marches at once'}`, x: K[i][2], y: K[i][3] }); } } }
      return C.sort((a, b) => a.t - b.t);
    })();
    // Hochrechnung: Stand + Restzeit × Durchschnitt des ganzen Matches (früh zur Hälfte gemischt mit dem Besetzungs-Tempo der letzten 10 Min.)
    const tEndM = Math.min(dur, clockEnd);
    const realRate = (t, w) => { const b = Math.max(0, t - (w || 600)), n = (t - b) / 600, x = scoreAt(t), y = scoreAt(b); return n > 0.2 ? [(x[0] - y[0]) / n, (x[1] - y[1]) / n] : [0, 0]; };
    const forecast = (t) => { if (t < 9000 || !R.scs.length) return null; const s = scoreAt(t), a = srcAt(t), b = srcAt(t - 6000), m = Math.max(0, tEndM - t) / 600, g = Math.min(1, 0.5 + (t - 9000) / 18000); return [0, 1].map((i) => Math.round((s[i] + ((a[i][1] - b[i][1]) / 10 * (1 - g) + s[i] / ((t - 3000) / 600) * g) * m) / 100) * 100); };
    const rrect = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
    const fmtS = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', de ? ',' : '.') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : String(Math.round(n || 0)));
    const cut = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
    const live = (m, t) => m && m._p && m._pt === t && m.s <= t && t <= m.e;
    const pinAt = (m, t) => { const L_ = m.pn; if (!L_) return 0; for (let i = 0; i + 2 < L_.length; i += 3) { if (L_[i] > t) break; if (t <= L_[i + 1] + 15) return L_[i + 2]; } return 0; };
    const allOn = () => S.pl < 0 && S.team < 0;
    function ovUnder(t) {
      if (O.beam && R.bm.length) {
        const L_ = BMI.get(b10(t)) || [], ph = nowMs() / 420;
        ctx.save(); ctx.lineWidth = 1.3;
        for (const i of L_) {
          const a = R.bm[i], b = R.bm[i + 1]; if (R.bm[i + 2] > t || R.bm[i + 3] + 10 < t) continue;
          const ma = a >= 0 ? R.m[a] : null, mb = b >= 0 ? R.m[b] : null; if ((ma && !live(ma, t)) || (mb && !live(mb, t))) continue;
          if (!allOn() && !((ma && isOn(ma.a, ma.p)) || (mb && isOn(mb.a, mb.p)))) continue;
          const pa = ma ? ma._p : [R.bd[-a - 1][1], R.bd[-a - 1][2]], pb_ = mb ? mb._p : [R.bd[-b - 1][1], R.bd[-b - 1][2]], tm_ = ma ? ma.a : ownerAt(-a - 1, t);
          let xa = X(pa[0]), ya = Y(pa[1]), xb = X(pb_[0]), yb = Y(pb_[1]); const d = Math.hypot(xb - xa, yb - ya); if (d < 5 || d > 260 * scl) continue;
          const nx = -(yb - ya) / d * 2, ny = (xb - xa) / d * 2; xa += nx; xb += nx; ya += ny; yb += ny;
          ctx.strokeStyle = col(tm_).c; ctx.globalAlpha = 0.38; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke();
          const f = (ph + i * 0.137) % 1; ctx.globalAlpha = 0.95; ctx.fillStyle = tm_ ? '#fecaca' : '#dbeafe'; ctx.beginPath(); ctx.arc(xa + (xb - xa) * f, ya + (yb - ya) * f, 1.9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (O.ral) for (const r of R.ry) {
        if (r[0] > t) break; const end = r[1] >= 0 ? r[1] : r[7]; if (t > (r[1] >= 0 ? r[7] : end)) continue; if (!isOn(r[3], r[2])) continue;
        const c = col(r[3]), tx = X(r[8]), ty = Y(r[9]), pu = 0.5 + 0.5 * Math.sin(nowMs() / 170);
        ctx.save(); ctx.strokeStyle = c.c; ctx.fillStyle = c.c;
        // Zielkreuz
        ctx.lineWidth = 2; ctx.globalAlpha = 0.85; const R_ = 15 * Math.max(0.8, Math.min(1.5, scl)) + 3 * pu; ctx.beginPath(); ctx.arc(tx, ty, R_, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(tx + ux * (R_ - 4), ty + uy * (R_ - 4)); ctx.lineTo(tx + ux * (R_ + 5), ty + uy * (R_ + 5)); } ctx.stroke();
        if (t < end) {   // sammelt noch: Ring mit Restzeit um die Stadt des Leaders
          const cc = cityAt(r[2], t) || [r[10], r[11]], x = X(cc[0]), y = Y(cc[1]), rr = 15; const te = r[0] + 600, left = Math.max(0, te - t), f = 1 - Math.min(1, left / 600);
          ctx.setLineDash([7, 6]); ctx.lineDashOffset = -nowMs() / 45; ctx.globalAlpha = 0.6; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
          ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(12,10,9,.75)'; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = c.l; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(left > 0 ? String(Math.ceil(left / 10)) : '▲', x, y + 4); ctx.font = '600 10px system-ui'; const nm = '▲ ' + cut(plName(r[2]), 14); const w = ctx.measureText(nm).width + 8; ctx.fillStyle = c.d; rrect(ctx, x - w / 2, y + rr + 3, w, 14, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(nm, x, y + rr + 13);
        }
        ctx.restore();
      }
    }
    // Rally-Abzeichen: Dreieck mit Zahl der Teilnehmer
    function rallyBadge(kind, x, y, r, c, on, n) {
      r = half_(r); if (!icon(kind)) { rallyBadge0(kind, x, y, r, c, on, n); return; } const sp_ = sprite(`r|${kind}|${c.c}|${r}|${n}`, r * 1.8 + 12, () => rallyBadge0(kind, 0, 0, r, c, true, n)); if (!on) ctx.globalAlpha = 0.18; stamp(sp_, x, y); ctx.globalAlpha = 1;
    }
    function rallyBadge0(kind, x, y, r, c, on, n) {
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.18; const q = r * 1.75; ctx.fillStyle = c.c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - q); ctx.lineTo(x + q * 0.95, y + q * 0.72); ctx.lineTo(x - q * 0.95, y + q * 0.72); ctx.closePath(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 5; ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
      const im = icon(kind); if (im) ctx.drawImage(im, x - r * 0.65, y - r * 0.5, r * 1.3, r * 1.3);
      if (n > 1) { ctx.fillStyle = '#0c0a09'; ctx.beginPath(); ctx.arc(x + q * 0.85, y - q * 0.55, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fde68a'; ctx.font = 'bold 9.5px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(n), x + q * 0.85, y - q * 0.55 + 3.3); }
      ctx.restore();
    }
    function pinRing(m, x, y, r, t) { const n = pinAt(m, t); if (n < 3) return; const pu = 0.5 + 0.5 * Math.sin(nowMs() / 130); ctx.save(); ctx.strokeStyle = n >= 6 ? '#dc2626' : n >= 4 ? '#ea580c' : '#f59e0b'; ctx.lineWidth = 2; ctx.setLineDash([3, 2.5]); ctx.globalAlpha = 0.65 + 0.35 * pu; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke(); if (n >= 5) { ctx.setLineDash([]); ctx.fillStyle = '#7f1d1d'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('×' + n, x, y + r + 14); } ctx.restore(); }

    let panelBg = 'rgba(7,9,15,.84)';
    const nBld = (t) => { const n = [0, 0]; R.bd.forEach((b, i) => { const o = ownerAt(i, t), v = BLD[b[0]] ? BLD[b[0]][2] : 0; if ((o === 0 || o === 1) && v) n[o]++; }); return [n, ptsRate(t)]; };
    function ovScore(t) {
      const k = Math.min(1, cw / 620), w = 500 * k, x = (cw - w) / 2, y = 8, h = 66 * k, sc = scoreAt(t), kl = killsAt(t), [nb, rt] = nBld(t), fc = forecast(t);
      ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.fillStyle = panelBg; rrect(ctx, x, y, w, h, 10 * k); ctx.fill();
      [0, 1].forEach((a) => { const dir = a ? -1 : 1, bx = a ? x + w : x; ctx.fillStyle = COL[a].c; rrect(ctx, a ? bx - 6 * k : bx, y, 6 * k, h, 3); ctx.fill(); ctx.textAlign = a ? 'right' : 'left';
        ctx.fillStyle = COL[a].l; ctx.font = `800 ${15 * k}px system-ui`; ctx.fillText((R.al[a] || {}).tag || '?', bx + dir * 14 * k, y + 20 * k);
        ctx.fillStyle = '#fff'; ctx.font = `800 ${21 * k}px system-ui`; ctx.fillText(fmtN(sc[a]), bx + dir * 14 * k, y + 43 * k);
        ctx.fillStyle = 'rgba(203,213,225,.85)'; ctx.font = `600 ${10.5 * k}px system-ui`; ctx.fillText(`🏛 ${nb[a]} · +${rt[a]}/m${boostAt(a, t) ? ' ▲' : ''} · ☠ ${fmtS(kl[a])}`, bx + dir * 14 * k, y + 58 * k); });
      ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = `800 ${22 * k}px system-ui`; ctx.fillText(mmss((clockEnd - t) / 10), cw / 2, y + 35 * k);
      if (fc && t < tEndM - 300) { ctx.font = `600 ${9.5 * k}px system-ui`; ctx.fillStyle = 'rgba(203,213,225,.75)'; ctx.fillText(`${de ? 'Prognose' : 'Forecast'} ${fmtN(fc[0])} : ${fmtN(fc[1])}`, cw / 2, y + 56 * k); }
      const s = sc[0] + sc[1], f = s ? sc[0] / s : 0.5, by = y + h - 3 * k; ctx.fillStyle = COL[1].c; ctx.fillRect(x + 6 * k, by, w - 12 * k, 3 * k); ctx.fillStyle = COL[0].c; ctx.fillRect(x + 6 * k, by, (w - 12 * k) * f, 3 * k);
      ctx.restore(); return y + h;
    }
    function ovFeed(t, y0_) {
      const win = 90 * Math.max(1, S.spd / 2), i1 = lastIdx(R.kf, t); if (i1 < 0) return; const max = cw < 520 ? 3 : 6, L_ = [];
      for (let i = i1; i >= 0 && L_.length < max; i--) { const k = R.kf[i]; if (k[0] < t - win) break; if (!allOn() && !(isOn(plTeam(k[1]), k[1]) || k[4].some((p) => isOn(plTeam(p), p)))) continue; L_.push(k); }
      ctx.save(); ctx.font = '600 11px system-ui'; ctx.textBaseline = 'middle'; const n1 = cw < 520 ? 11 : 16;
      L_.forEach((k, i) => { const age = (t - k[0]) / win, a = S.pl >= 0 && k[4].includes(S.pl) ? S.pl : k[4][0], more = k[4].length > 1 ? ' +' + (k[4].length - 1) : ''; const s1 = cut(plName(a), n1) + more, s2 = cut(plName(k[1]), n1); const w1 = ctx.measureText(s1).width, w2 = ctx.measureText(s2).width, w = w1 + w2 + 38, x = O.flip ? 8 : cw - w - 8, y = y0_ + i * 21;
        ctx.globalAlpha = age > 0.75 ? Math.max(0, (1 - age) * 4) : 1; ctx.fillStyle = panelBg; rrect(ctx, x, y, w, 18, 5); ctx.fill(); if (S.pl >= 0 && (a === S.pl || k[1] === S.pl)) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.2; ctx.stroke(); }
        ctx.textAlign = 'left'; ctx.fillStyle = COL[plTeam(a)].l; ctx.fillText(s1, x + 7, y + 9.5); ctx.fillStyle = '#e2e8f0'; ctx.fillText('☠', x + w1 + 14, y + 9.5); ctx.fillStyle = COL[plTeam(k[1])].l; ctx.fillText(s2, x + w1 + 30, y + 9.5); });
      ctx.restore();
    }
    const raceY = new Map(); let raceT = -1, raceL = [];
    function ovRace(t, dt, y0_) {
      if (Math.floor(t / 10) !== raceT) { raceT = Math.floor(t / 10); raceL = R.pl.map((p, i) => [i, ksAt(i, t)[0]]).filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, cw < 520 ? 3 : 7); }
      if (!raceL.length) return; const w = cw < 520 ? 128 : 178, x = O.flip ? cw - w - 8 : 8, mx = raceL[0][1];
      ctx.save(); ctx.textBaseline = 'middle'; ctx.fillStyle = panelBg; rrect(ctx, x, y0_, w, 22 + raceL.length * 19, 8); ctx.fill(); ctx.font = '700 11px system-ui'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'left'; ctx.fillText(de ? '🏁 Kill-Rennen' : '🏁 Kill race', x + 8, y0_ + 11);
      raceL.forEach(([i, v], k) => { const ty = y0_ + 22 + k * 19, py = raceY.has(i) && dt > 0 ? raceY.get(i) + (ty - raceY.get(i)) * Math.min(1, dt * 7) : ty; raceY.set(i, py); ctx.fillStyle = COL[plTeam(i)].c; ctx.globalAlpha = 0.75; rrect(ctx, x + 5, py, Math.max(4, (w - 10) * v / mx), 16, 4); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.font = '600 10.5px system-ui'; ctx.textAlign = 'left'; ctx.fillText(`${k + 1}. ${cut(plName(i), cw < 520 ? 9 : 14)}`, x + 9, py + 8.5); ctx.textAlign = 'right'; ctx.fillText(fmtK(v), x + w - 8, py + 8.5); });
      ctx.restore();
    }
    function ovBanner(t, y) {
      const i = lastIdx(BIG, t, 't'); if (i < 0) return; const win = 36 * Math.max(1, S.spd); let b = BIG[i]; for (let k = i - 1; k >= 0 && t - BIG[k].t < win * 0.7; k--) if (BIG[k].w > b.w) b = BIG[k];
      const age = (t - b.t) / win; if (age >= 1) return; const a = Math.min(1, age * 8, (1 - age) * 4), fs = Math.max(13, Math.min(20, cw / 42)); const tx = `${b.ic} ${cut(b.tx, 60)}`;
      ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${fs}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = Math.min(cw - 16, ctx.measureText(tx).width + 36), h = fs * 2, yy = y + 8 - (1 - Math.min(1, age * 8)) * 14, x = (cw - w) / 2, c = b.a === 0 || b.a === 1 ? COL[b.a] : { c: '#a16207', d: '#451a03', l: '#fde68a' };
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, c.d); g.addColorStop(0.5, c.c); g.addColorStop(1, c.d); ctx.fillStyle = g; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10; rrect(ctx, x, yy, w, h, 8); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = c.l; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(tx, cw / 2, yy + h / 2 + 1, w - 16); ctx.restore();
    }
    function ovSkills(t, miniH) {
      [0, 1].forEach((a) => { const L_ = skEv.filter((e) => e[2] === a && e[0] <= t && e[0] >= t - 50).slice(-3); ctx.save(); ctx.font = '600 11px system-ui'; ctx.textBaseline = 'middle';
        L_.reverse().forEach((e, i) => { const u_ = asOf(e), s = `✨ ${skillName(e[3])} · ${cut(e[4] >= 0 ? plName(e[4]) : (R.al[a] || {}).tag, 16)}${u_ && u_[7].length ? ' · ' + hitTxt(u_) : ''}`, w = ctx.measureText(s).width + 16, x = a ? cw - w - 8 : 8, y = chh - 46 - i * 25 - (a ? miniH : 0); ctx.fillStyle = COL[a].d; ctx.globalAlpha = 0.92; rrect(ctx, x, y, w, 21, 6); ctx.fill(); ctx.strokeStyle = COL[a].l; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(s, x + 8, y + 11); }); ctx.restore(); });
    }
    function ovMini(t, alive) {
      S._mini = null; if (!O.mini || S.view.k < 1.35 || cw < 420) return 0;
      const w = Math.min(150, cw * 0.2), h = w * H0 / W0, x = cw - w - 8, y = chh - h - 24, mx = (gx) => x + (gx - x0) / W0 * w, my = (gy) => y + (y1 - gy) / H0 * h;
      ctx.save(); ctx.fillStyle = 'rgba(214,194,155,.95)'; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 2; rrect(ctx, x, y, w, h, 6); ctx.fill(); ctx.stroke(); ctx.clip();
      for (const m of alive) { if (!m._p || m.rb) continue; ctx.fillStyle = col(m.a).c; ctx.fillRect(mx(m._p[0]) - 1, my(m._p[1]) - 1, 2, 2); }
      R.bd.forEach((b, i) => { ctx.fillStyle = col(ownerAt(i, t)).c; ctx.beginPath(); ctx.arc(mx(b[1]), my(b[2]), 2.8, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 1.6; const ax = mx(WX_(0)), ay = my(WY_(0)), bx = mx(WX_(cw)), by = my(WY_(chh)); ctx.strokeRect(ax, ay, bx - ax, by - ay); ctx.restore(); S._mini = [x, y, w, h]; return h + 6;
    }
    // Auszeichnungen
    const AWARDS = (() => {
      const A = [], top = (L_) => L_.filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1])[0], P = R.pl.map((p, i) => i), F = R.fin; const add = (ic, ti, r, tx) => { if (r) A.push([ic, ti, r[0], tx(r[1])]); };
      if (F && F.mvp >= 0) A.push(['⭐', 'MVP', F.mvp, (fpl.get(F.mvp) || [])[2] ? fmtN(fpl.get(F.mvp)[2]) + (de ? ' Punkte' : ' points') : '']);
      if (F) { add('⚔️', de ? 'Kill-König' : 'Kill king', top(P.map((i) => [i, (fpl.get(i) || [])[3] || 0])), (v) => fmtK(v) + ' Kills'); add('⚖️', de ? 'Bester Trade' : 'Best trade', top(P.map((i) => { const f = fpl.get(i) || []; return [i, f[3] > 8e5 && f[4] ? f[3] / f[4] : 0]; })), (v) => v.toFixed(2).replace('.', de ? ',' : '.')); }
      add('🔥', de ? 'Längste Serie' : 'Longest streak', top(P.map((i) => [i, bestStk[i]])), (v) => v + (de ? ' Siege in Folge' : ' wins in a row'));
      add('🎯', de ? 'Jäger' : 'Hunter', top(P.map((i) => [i, winC[i].length - 1])), (v) => v + (de ? ' Märsche mit besiegt' : ' marches helped defeat'));
      add('🔺', de ? 'Rally-Boss' : 'Rally boss', top(P.map((i) => [i, R.ry.filter((r) => r[2] === i && r[6] === 'erobert').length])), (v) => v + (de ? ' Gebäude erobert' : ' buildings captured'));
      add('🤝', de ? 'Rally-Füller Nr. 1' : 'Best rally joiner', top(P.map((i) => [i, R.m.filter((m) => m.mem && m.mem.some((q, k) => k > 0 && q[0] === i)).length])), (v) => v + (de ? ' Rallys gefüllt' : ' rallies joined'));
      if (F) add('🏺', de ? 'Arche-Held' : 'Ark hero', top(P.map((i) => [i, (fpl.get(i) || [])[6] || 0])), (v) => v + (de ? '× abgeliefert' : '× delivered'));
      add('🌾', de ? 'Bauer des Tages' : 'Farmer of the day', top(P.map((i) => [i, cAt(gatC[i], dur)])), (v) => fmtN(v) + (de ? ' gesammelt' : ' gathered'));
      add('🧱', de ? 'Fels in der Brandung' : 'The rock', top(P.map((i) => [i, R.m.reduce((s, m) => { if (m.p !== i || !m.pn) return s; for (let k = 0; k + 2 < m.pn.length; k += 3) if (m.pn[k + 2] >= 5) s += m.pn[k + 1] - m.pn[k] + 10; return s; }, 0)])), (v) => mmss(v / 10) + (de ? ' von 5+ eingekesselt' : ' surrounded by 5+'));
      return A;
    })();
    function ovEnd() {
      const F = R.fin; const s = F && F.al.length === 2 ? [0, 1].map((i) => (F.al.find((a) => a.i === i) || {}).tot || 0) : scoreAt(dur), win = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1, k = Math.min(1, cw / 640, chh / 470), w = 560 * k, rows = AWARDS.slice(0, 8), h = (150 + Math.ceil(rows.length / 2) * 44) * k, x = (cw - w) / 2, y = Math.max(6, (chh - h) / 2);
      ctx.save(); ctx.fillStyle = 'rgba(7,9,15,.55)'; ctx.fillRect(0, 0, cw, chh); ctx.fillStyle = 'rgba(7,9,15,.95)'; rrect(ctx, x, y, w, h, 16 * k); ctx.fill(); ctx.strokeStyle = win >= 0 ? COL[win].l : '#fde68a'; ctx.lineWidth = 2; ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = win >= 0 ? COL[win].l : '#fde68a'; ctx.font = `800 ${26 * k}px system-ui`; ctx.fillText(win >= 0 ? `🏆 ${(R.al[win] || {}).tag} ${de ? 'gewinnt' : 'wins'}` : (de ? 'Unentschieden' : 'Draw'), cw / 2, y + 42 * k);
      ctx.font = `800 ${36 * k}px system-ui`; ctx.textAlign = 'right'; ctx.fillStyle = COL[0].l; ctx.fillText(fmtN(s[0]), cw / 2 - 18 * k, y + 88 * k); ctx.textAlign = 'center'; ctx.fillStyle = '#64748b'; ctx.fillText(':', cw / 2, y + 86 * k); ctx.textAlign = 'left'; ctx.fillStyle = COL[1].l; ctx.fillText(fmtN(s[1]), cw / 2 + 18 * k, y + 88 * k);
      ctx.font = `600 ${12 * k}px system-ui`; ctx.fillStyle = '#94a3b8'; ctx.textAlign = 'center'; ctx.fillText(`${(R.al[0] || {}).tag}  vs  ${(R.al[1] || {}).tag}`, cw / 2, y + 112 * k);
      rows.forEach((r, i) => { const cx = x + 16 * k + (i % 2) * (w / 2 - 6 * k), cy = y + (128 + Math.floor(i / 2) * 44) * k; ctx.fillStyle = 'rgba(148,163,184,.12)'; rrect(ctx, cx, cy, w / 2 - 22 * k, 38 * k, 8 * k); ctx.fill(); ctx.textAlign = 'left'; ctx.font = `${19 * k}px system-ui`; ctx.fillStyle = '#fff'; ctx.fillText(r[0], cx + 7 * k, cy + 26 * k); ctx.font = `600 ${9.5 * k}px system-ui`; ctx.fillStyle = '#94a3b8'; ctx.fillText(`${r[1]} · ${r[3]}`, cx + 38 * k, cy + 14 * k, w / 2 - 66 * k); ctx.font = `700 ${13 * k}px system-ui`; ctx.fillStyle = col(plTeam(r[2])).l; ctx.fillText(cut(plName(r[2]), 20), cx + 38 * k, cy + 30 * k, w / 2 - 66 * k); });
      ctx.restore();
    }
    // ---- v5: Gebäude-Leiste, Arche-Status, laufende Rallys, Einstellungs-Menü
    function ovBuild(t, y) {
      const L_ = GORD.filter((i) => BLD[R.bd[i][0]] && BLD[R.bd[i][0]][2]); if (!L_.length) return y; const st_ = Math.min(27, (cw - 24) / L_.length), w = st_ * L_.length + 10, x = (cw - w) / 2;
      ctx.save(); ctx.fillStyle = panelBg; rrect(ctx, x, y, w, 36, 8); ctx.fill(); ctx.textAlign = 'center'; ctx.font = '700 9px system-ui';
      L_.forEach((i, k) => { const o = ownerAt(i, t), cx = x + 5 + st_ * (k + 0.5), fresh = bOwn[i].length && (() => { const q = lastIdx(bOwn[i], t); return q >= 0 && t - bOwn[i][q][0] < 60 && t > 1900; })(); if (fresh) { ctx.fillStyle = 'rgba(250,204,21,.35)'; rrect(ctx, cx - st_ / 2 + 1, y + 2, st_ - 2, 32, 5); ctx.fill(); } bldSym(R.bd[i][0], cx, y + 14, 5.2, o); const g = garAt(i, t); ctx.fillStyle = o === 0 || o === 1 ? COL[o].l : '#94a3b8'; ctx.fillText(g > 0 ? String(g) : '·', cx, y + 32); });
      ctx.restore(); return y + 40;
    }
    function ovList(t, y) {   // linke Spalte: Arche + laufende Rallys
      const L_ = []; if (O.arkb) { const a = ark.find((q) => q[0] <= t && t <= q[1] && q[5]); if (a) L_.push(['🏺 ' + cut(a[2], 16), mmss((t - a[0]) / 10), a[3]]); else if (arkLie(t)) L_.push(['🏺 ' + (arkGround.some((g) => g[0] <= t && t < g[1]) ? (de ? 'liegt am Boden' : 'on the ground') : de ? 'liegt in der Mitte' : 'waiting in the middle'), '', -1]); }
      if (O.ryl) for (const r of R.ry) { if (r[0] > t) break; if (t > r[7]) continue; const m = r[5] >= 0 ? R.m[r[5]] : null, col_ = r[1] < 0 || t < r[1]; L_.push(['🔺 ' + cut(plName(r[2]), cw < 520 ? 8 : 11) + ' → ' + cut(ryGoal(r), 14), col_ ? Math.max(0, Math.ceil((r[0] + 600 - t) / 10)) + ' s' : (m && m.mem ? m.mem.length + '👤' : '➜'), r[3]]); if (L_.length > 6) break; }
      if (!L_.length) return y; ctx.save(); ctx.font = '600 11px system-ui'; ctx.textBaseline = 'middle'; const w = Math.min(cw - 16, Math.max(...L_.map((q) => ctx.measureText(q[0]).width + ctx.measureText(q[1]).width)) + 30), x = O.flip ? cw - w - 8 : 8;
      L_.forEach((q, i) => { const yy = y + i * 21; ctx.fillStyle = panelBg; rrect(ctx, x, yy, w, 18, 5); ctx.fill(); ctx.fillStyle = q[2] === 0 || q[2] === 1 ? COL[q[2]].c : '#facc15'; ctx.fillRect(x, yy + 2, 3, 14); ctx.fillStyle = '#f1f5f9'; ctx.textAlign = 'left'; ctx.fillText(q[0], x + 9, yy + 9.5); ctx.textAlign = 'right'; ctx.fillStyle = '#fde68a'; ctx.fillText(q[1], x + w - 7, yy + 9.5); });
      ctx.restore(); return y + L_.length * 21;
    }
    const PRE = {
      kino: { l: '🍿 Kino', o: { enb: true, asm: true, rgb: false, ob: true, kf: true, race: true, beam: true, ral: true, pin: true, mini: true, ban: true, skb: true, bl: false, ryl: false, arkb: false, nm: false, arr: true, rs: true, heat: true, hm: false, tr: false, ln: 'all', mar: true, tp: true } },
      ana: { l: de ? '🔎 Analyse' : '🔎 Analysis', o: { enb: true, asm: true, rgb: true, ob: true, kf: true, race: false, beam: true, ral: true, pin: true, mini: true, ban: true, skb: true, bl: true, ryl: true, arkb: true, nm: true, arr: true, rs: true, heat: true, hm: false, tr: false, ln: 'all', mar: true, tp: true, idle: true } },
      bld: { l: de ? '🏛 Gebäude & Rallys' : '🏛 Buildings & rallies', o: { enb: false, asm: false, rgb: false, ob: true, kf: false, race: false, beam: false, ral: true, pin: false, mini: false, ban: true, skb: false, bl: true, ryl: true, arkb: true, nm: false, arr: true, rs: false, heat: false, hm: false, tr: false, ln: 'off', mar: true, tp: false } },
      clean: { l: de ? '🧹 Aufgeräumt' : '🧹 Clean', o: { enb: false, asm: false, rgb: false, ob: true, kf: false, race: false, beam: false, ral: true, pin: false, mini: false, ban: false, skb: false, bl: false, ryl: false, arkb: false, nm: false, arr: false, rs: false, heat: true, hm: false, tr: false, ln: 'off', mar: true, tp: false, idle: false } },
      all: { l: de ? '🌟 Alles an' : '🌟 Everything', o: { enb: true, asm: true, rgb: true, ob: true, kf: true, race: true, beam: true, ral: true, pin: true, mini: true, ban: true, skb: true, bl: true, ryl: true, arkb: true, nm: true, arr: true, rs: true, heat: true, tr: true, ln: 'all', mar: true, tp: true, idle: true } },
    };
    function menuHtml() {
      const h = (x) => `<div class="text-[10px] uppercase tracking-wide text-slate-400 mt-2 mb-1">${x}</div>`, t_ = (k, l) => `<button type="button" data-alv-o="${k}" class="alv-chip px-2 py-1 rounded-md border border-ink-600">${l}</button>`, s_ = (k, L_) => L_.map(([v, l]) => `<button type="button" data-alv-set="${k}:${v}" class="alv-chip px-2 py-1 rounded-md border border-ink-600">${l}</button>`).join(''), w = (x) => `<div class="flex flex-wrap gap-1">${x}</div>`;
      return `<div class="flex items-center justify-between gap-2"><b class="text-gold-300 text-sm">⚙ ${de ? 'Overlay einstellen' : 'Overlay settings'}</b><button type="button" data-alv-menubtn class="px-2 py-0.5 rounded-md border border-ink-600" aria-label="${de ? 'Menü schließen' : 'Close menu'}">✕</button></div>
        ${h(de ? 'Fertige Vorlagen' : 'Presets')}${w(Object.keys(PRE).map((k) => `<button type="button" data-alv-pre="${k}" class="px-2 py-1 rounded-md border border-gold-500/60 text-gold-300 hover:bg-gold-500/10">${PRE[k].l}</button>`).join(''))}
        ${h(de ? 'Anzeigen' : 'Panels')}${w(t_('ob', de ? '📺 Anzeigetafel' : '📺 Scoreboard') + t_('bl', de ? '🏛 Gebäude-Leiste' : '🏛 Building bar') + t_('kf', de ? '☠ Kill-Feed' : '☠ Kill feed') + t_('race', de ? '🏁 Kill-Rennen' : '🏁 Kill race') + t_('ryl', de ? '🔺 Rally-Liste' : '🔺 Rally list') + t_('arkb', de ? '🏺 Arche-Status' : '🏺 Ark status') + t_('ban', de ? '📣 Ereignis-Banner' : '📣 Event banner') + t_('skb', '✨ Map-Skills') + t_('enb', de ? '🔋 Energie-Leiste' : '🔋 Energy bar') + t_('mini', de ? '🗺 Mini-Karte' : '🗺 Mini map'))}
        ${h(de ? 'Auf der Karte' : 'On the map')}${w(t_('mar', de ? 'Märsche' : 'Marches') + t_('nm', de ? 'Namen' : 'Names') + t_('beam', de ? '⚡ Angriffe' : '⚡ Attacks') + t_('ral', '🔺 Rallys') + t_('pin', de ? '🗜 Eingekesselt' : '🗜 Surrounded') + t_('asm', de ? '✨ Skill-Treffer' : '✨ Skill hits') + t_('rgb', de ? '🔥 Wut-Balken' : '🔥 Rage bars') + t_('arr', de ? 'Pfeile' : 'Arrows') + t_('tp', 'Teleports') + t_('rs', de ? 'Ressourcen' : 'Resources') + t_('heat', de ? 'Kämpfe' : 'Fights') + t_('hm', 'Heatmap') + t_('tr', de ? 'Spur 30 s' : 'Trail 30 s') + t_('idle', de ? '💤 Untätig' : '💤 Idle') + t_('mid', de ? 'Mitte' : 'Middle') + t_('wall', de ? 'Mauern' : 'Walls') + (plan ? t_('plan', de ? 'Plan-Lanes' : 'Plan lanes') : ''))}
        ${h(de ? 'Laufwege' : 'Paths')}${w(s_('ln', [['all', de ? 'Alle' : 'All'], ['0', esc((R.al[0] || {}).tag || 'A')], ['1', esc((R.al[1] || {}).tag || 'B')], ['off', de ? 'Aus' : 'Off']]))}
        ${h(de ? 'Nur zeigen' : 'Show only')}<div class="flex gap-1"><select data-alv-team class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1">${$('[data-alv-team]').innerHTML}</select><select data-alv-pl class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1">${$('[data-alv-pl]').innerHTML}</select></div>
        ${h(de ? 'Größe der Anzeigen' : 'Panel size')}${w(s_('osz', [[0.8, de ? 'klein' : 'small'], [1, 'normal'], [1.25, de ? 'groß' : 'large'], [1.6, de ? 'sehr groß' : 'huge']]))}
        ${h(de ? 'Hintergrund der Anzeigen' : 'Panel background')}${w(s_('oal', [[0.45, de ? 'durchsichtig' : 'see-through'], [0.84, 'normal'], [1, de ? 'deckend' : 'solid']]))}
        ${h(de ? 'Größe der Märsche' : 'March size')}${w(s_('msz', [[0.75, de ? 'klein' : 'small'], [1, 'normal'], [1.35, de ? 'groß' : 'large'], [1.7, de ? 'sehr groß' : 'huge']]))}
        ${h(de ? 'Sonstiges' : 'More')}${w(t_('flip', de ? '⇄ Seiten tauschen' : '⇄ Swap sides') + t_('ah', de ? 'Leiste unten ausblenden' : 'Auto-hide bottom bar') + `<button type="button" data-alv-dir class="alv-chip px-2 py-1 rounded-md border border-ink-600">🎬 ${de ? 'Regie-Kamera' : 'Director'}</button><button type="button" data-alv-voice class="alv-chip px-2 py-1 rounded-md border border-ink-600">🔊 ${de ? 'Kommentator' : 'Commentator'}</button>`)}
        ${h(de ? 'Bildqualität' : 'Quality')}${w(s_('q', [['auto', 'Auto'], ['hi', de ? 'scharf' : 'sharp'], ['lo', de ? 'schnell' : 'fast']]))}
        <div class="text-[10px] text-slate-500 mt-2">${de ? 'Vollbild und normale Ansicht merken sich ihre Auswahl getrennt.' : 'Fullscreen and normal view remember their own selection.'}</div>`;
    }
    let menuDone = false;
    function menu(on) { const m = $('[data-alv-menu]'); if (!menuDone) { menuDone = true; m.innerHTML = menuHtml(); } S.menu = on == null ? !S.menu : on; m.classList.toggle('hidden', !S.menu); press(); }
    function drawer(k) { S[k] = !S[k]; const DC = { dr: 'alv-dr', ds: 'alv-ds', dt: 'alv-dt' }; if (S[k] && window.innerWidth < 900) for (const q in DC) if (q !== k) S[q] = false; for (const q in DC) host.classList.toggle(DC[q], !!S[q]); press(); statKey = ''; hudAt = 0; if (S.ds) stats(); fit(); draw(0); setTimeout(() => { fit(); draw(0); }, 60); }
    let hideT = 0; const wake = () => { host.classList.remove('alv-hide'); clearTimeout(hideT); if (S.kino && O.ah) hideT = setTimeout(() => { if (S.kino && O.ah && S.play && !S.menu) { host.classList.add('alv-hide'); fit(); } }, 2500); };
    host.addEventListener('pointermove', () => { const h = host.classList.contains('alv-hide'); wake(); if (h) { fit(); draw(0); } });
    // Garnison-Zeiten je Spieler (aus den Garnisonslisten der Gebäude)
    const garTime = (t) => { const M_ = new Map(); R.gd.forEach((G, bi) => { for (let k = 0; k < G.length; k++) { const a = G[k][0], b = Math.min(t, k + 1 < G.length ? G[k + 1][0] : dur); if (b <= a) continue; for (const x of G[k][1]) { let q = M_.get(x[0]); if (!q) { q = { s: 0, b: new Set(), tr: 0 }; M_.set(x[0], q); } q.s += b - a; q.b.add(bi); q.tr += x[3] * (b - a); } } }); return [...M_.entries()].sort((x, y) => y[1].s - x[1].s); };
    const pinTime = (t) => { const L_ = R.pl.map((p, i) => [i, 0, 0, 0]); for (const m of R.m) { if (!m.pn || m.s > t || !L_[m.p]) continue; const x = L_[m.p]; for (let k = 0; k + 2 < m.pn.length; k += 3) { if (m.pn[k] > t) break; const d = Math.min(t, m.pn[k + 1]) - m.pn[k] + 10; x[1] += d; if (m.pn[k + 2] >= 5) x[2] += d; if (m.pn[k + 2] > x[3]) x[3] = m.pn[k + 2]; } } return L_.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]); };
    function ovTop(t, alive, dt) {
      panelBg = `rgba(7,9,15,${O.oal || 0.84})`; const mini = ovMini(t, alive), z = Math.min(O.osz || 1, Math.max(1, cw / 420)), w0 = cw, h0 = chh, sb_ = O.ob || S.film || S.rec; ctx.save(); ctx.scale(z, z); cw = w0 / z; chh = h0 / z;
      let y = 8; if (sb_) y = ovScore(t) + 4; if (O.enb) y = ovEnergy(t, y); if (O.bl) y = ovBuild(t, y);
      const nar = cw < 760, bh = 12 + Math.max(13, cw / 42) * 2, yy = nar ? y + (O.ban ? bh : 4) : cw < 960 && (sb_ || O.bl || (O.enb && hasEn)) ? y + 4 : 8;   // schmal: Platz für das Banner lassen
      let yl = yy; if (O.race) { ovRace(t, dt, yy); if (raceL.length) yl += 28 + raceL.length * 19; } if (O.arkb || O.ryl) ovList(t, yl);
      if (O.kf && R.kf.length) ovFeed(t, yy);
      if (O.skb) ovSkills(t, mini / z); if (O.ban) ovBanner(t, y);
      cw = w0; chh = h0; ctx.restore();
      if (S.film && S.film.card > 0) { const f = S.film, g = f.segs[f.i], a = Math.min(1, f.card * 2.2, (f.len - f.card) * 5 + 0.35); ctx.save(); ctx.fillStyle = `rgba(7,9,15,${(0.82 * a).toFixed(3)})`; ctx.fillRect(0, 0, cw, chh); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = `700 ${Math.max(12, cw / 60)}px system-ui`; ctx.fillText(`${f.i + 1} / ${f.segs.length}  ·  ${mmss((clockEnd - g.t) / 10)}`, cw / 2, chh / 2 - Math.max(18, cw / 34)); ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.max(17, cw / 32)}px system-ui`; ctx.fillText(`${g.ic} ${cut(g.tx, 48)}`, cw / 2, chh / 2 + 10, cw - 30); ctx.restore(); }
      if (t >= dur - 1 && (S.kino || S.film || O.ob)) ovEnd();
    }
    // ---- Regie: Kamera sucht sich selbst die spannendste Stelle
    let dirT = null, dirSince = 0;
    function dirPick(t) {
      const C = []; const a = ark.find((x) => x[0] <= t && t <= x[1] && x[5]); if (a) { const p = mPos(a[5], Math.min(t, a[5].e)); if (p) C.push({ k: 'ark', x: p[0], y: p[1], w: 58 + (t - a[0] < 150 ? 40 : 0) + (a[1] - t < 200 ? 45 : 0), z: 2.5 }); }
      for (let i = Math.max(0, lastIdx(BIG, t - 60, 't')); i < BIG.length && BIG[i].t < t + 90; i++) { const b = BIG[i]; if (b.x == null || b.t < t - 60) continue; C.push({ k: 'b' + i, x: b.x, y: b.y, w: b.w, z: 2.4 }); }
      for (const r of R.ry) { if (r[0] > t) break; if (r[1] < 0 || t < r[1] + 100 || t > r[7] || r[4] < 0) continue; const v = BLD[R.bd[r[4]][0]] ? BLD[R.bd[r[4]][0]][2] : 0; C.push({ k: 'r' + r[0], x: r[8], y: r[9], w: 34 + v / 8, z: 2.3 }); }
      const G = new Map(); for (let i = Math.max(0, lastIdx(R.ht, t - 20)); i < R.ht.length && R.ht[i][0] <= t + 40; i++) { const h = R.ht[i], k = Math.round(h[1] / 45) + '|' + Math.round(h[2] / 45); let g = G.get(k); if (!g) { g = [0, 0, 0]; G.set(k, g); } g[0] += h[3]; g[1] += h[1] * h[3]; g[2] += h[2] * h[3]; }
      let bg = null, bk = ''; for (const [k, g] of G) if (!bg || g[0] > bg[0]) { bg = g; bk = k; } if (bg) C.push({ k: 'h' + bk, x: bg[1] / bg[0], y: bg[2] / bg[0], w: Math.min(52, 8 + Math.sqrt(bg[0]) * 1.5), z: 2 });
      C.sort((x, y) => y.w - x.w); return C[0] || null;
    }
    function camera(t, dt) {
      const f = S.film, seg = f && f.segs[f.i]; let q = null;
      if (seg && seg.x != null && Math.abs(t - seg.t) < 130) q = { k: 'f' + f.i, x: seg.x, y: seg.y, w: 999, z: 2.5 };
      if (!q) { const n = dirPick(t), cur = dirT && n && dirT.k[0] !== 'h' && dirT.k === n.k ? n : null; const old = nowMs() - dirSince; if (cur) dirT = cur; else if (n && (!dirT || old > 5500 || n.w > dirT.w * 1.6 && old > 1800)) { if (!dirT || Math.hypot(dirT.x - n.x, dirT.y - n.y) > 25 || dirT.k[0] !== n.k[0]) dirSince = nowMs(); dirT = n; } q = dirT; }
      const tx = q ? q.x : (x0 + x1) / 2, ty = q ? q.y : (y0 + y1) / 2, tz = q ? q.z : 1; if (!S.cam || !(dt > 0)) { if (!S.cam) { const c0 = [WX_(cw / 2), WY_(chh / 2)]; S.cam = { x: c0[0], y: c0[1], z: S.view.k }; } if (!(dt > 0)) S.cam = { x: tx, y: ty, z: tz }; }
      else { const far = Math.hypot(S.cam.x - tx, S.cam.y - ty) > 190, e = 1 - Math.exp(-dt * (far ? 2.6 : 1.9)); S.cam.x += (tx - S.cam.x) * e; S.cam.y += (ty - S.cam.y) * e; const wantZ = far ? Math.min(tz, 1.35) : tz; S.cam.z += (wantZ - S.cam.z) * (1 - Math.exp(-dt * 1.8)); }
      S.view.k = S.cam.z; fitView(); S.view.x += cw / 2 - X(S.cam.x); S.view.y += chh / 2 - Y(S.cam.y); fitView();
    }
    // ---- Kommentator (Sprachausgabe des Browsers)
    let voiceT = null;
    function voice(t) {
      if (!S.voice || !window.speechSynthesis) return; if (voiceT == null || t < voiceT || t - voiceT > 200) { voiceT = t; return; }
      for (let i = Math.max(0, lastIdx(BIG, voiceT, 't')); i < BIG.length && BIG[i].t <= t; i++) { const b = BIG[i]; if (b.t <= voiceT) continue; const sy = window.speechSynthesis; if (sy.speaking || sy.pending) { if (b.w < 80) continue; sy.cancel(); } const u = new SpeechSynthesisUtterance(b.say || b.tx); u.lang = de ? 'de-DE' : 'en-US'; u.rate = 1.15; sy.speak(u); }
      voiceT = t;
    }
    // ---- v6: Energie, Map-Skill-Wirkung, Wut, Buffs, Schadensarten
    R.en = R.en || [[], []]; R.as = R.as || []; R.cds = R.cds || []; R.dtp = R.dtp || [];
    const has6 = R.as.length > 0, hasEn = R.en.some((e) => e.length >= 6), pct = (v, n) => (v == null ? '–' : (v * 100).toFixed(n || 0).replace('.', DZ) + ' %');
    const enetic = [0, 1].map((a) => R.as.filter((u) => u[1] === a && u[2] === 86).map((u) => u[0]));
    const eneticLeft = (a, t) => { for (const u of enetic[a]) if (u <= t && t < u + 3000) return (u + 3000 - t) / 10; return 0; };
    const bonusAt = (a, t) => { const s = scoreAt(t); return bonusOf(s[a], s[1 - a]); };
    const enAt = (a, t) => {   // [Energie, nächster Skill gratis]
      const e = R.en[a]; if (!e || e.length < 6) return null; const k = flatAt(e, 3, t, 0); if (k < 0) return [e[1], 0];
      const t0_ = e[k * 3], v = e[k * 3 + 1], f = e[k * 3 + 2], n = k * 3 + 3; let x = v;
      if (n < e.length && e[n + 1] >= v) x = v + (e[n + 1] - v) * (t - t0_) / Math.max(1, e[n] - t0_); else if (t > 1800) x = v + (t - Math.max(1800, t0_)) / 10 * ERATE * bonusAt(a, t) * (eneticLeft(a, t) ? 2.5 : 1);
      return [Math.min(EMAX, x), f];
    };
    const readyAt = (a, t) => { const M_ = new Map(); for (const c of R.cds) { if (c[0] > t) break; if (c[1] === a) M_.set(c[2], c); } return M_; };   // Skill → [Zeit, Team, Skill, Ladungen, bereit um]
    const isFree = (u) => freeAt(R.en[u[1]] || [], u[0]) > 0;
    const hitN = (u) => u[7].length;
    const hitTxt = (u) => (u[6] === 'own' ? `${hitN(u)}/30` : u[6] === 'foe' ? `${hitN(u)} ${de ? 'Gegner' : 'enemies'}` : u[6] === 'near' ? `≈ ${hitN(u)} ${de ? 'Gegner' : 'enemies'}` : u[6] === 'any' ? `${hitN(u)} ${de ? 'Märsche' : 'marches'}` : u[6] === 'team' ? (de ? 'ganzes Team' : 'whole team') : u[6] === 'next' ? (de ? 'nächster Skill gratis' : 'next skill free') : '');
    const asOf = (e) => R.as.find((u) => u[2] === e[3] && u[1] === e[2] && Math.abs(u[0] - e[0]) <= 25);
    // Wirkung der Map-Skills je Marsch: [von, bis, Skill]
    for (const u of R.as) { if (u[6] === 'near') continue; const I = SKI[u[2]]; if (!I) continue; const a_ = u[0] + (u[2] === 54 ? 200 : 0); for (const i of u[7]) { const m = R.m[i]; if (m) (m._fx = m._fx || []).push([a_, u[0] + I[3] * 10, u[2]]); } }
    const rageAt = (m, t) => { const r = m.rg; if (!r) return null; const k = flatAt(r, 2, t, 0); if (k < 0) return r[1]; const n = k * 2 + 2; if (n >= r.length) return r[k * 2 + 1]; return r[k * 2 + 1] + (r[n + 1] - r[k * 2 + 1]) * (t - r[n - 2]) / Math.max(1, r[n] - r[n - 2]); };
    let EFF; const eff = () => (EFF === undefined ? (EFF = effOf(R)) : EFF);
    // Buffs und Debuffs von anderen Spielern: je Verursacher Sekunden × Märsche
    let BF; const buffs = () => {
      if (BF) return BF; const P_ = R.pl.map(() => ({ b: 0, bn: new Set(), d: 0, dn: new Set(), h: new Map() }));
      R.m.forEach((m, i) => { for (const x of m.bu || []) { const c = R.m[x[0]]; if (!c || !P_[c.p]) continue; const good = c.a === m.a, q = P_[c.p]; let s_ = 0; for (let k = 2; k + 2 < x.length; k += 3) s_ += (x[k + 1] - x[k]) / 10; if (good) { q.b += s_; q.bn.add(i); } else { q.d += s_; q.dn.add(i); } const h = q.h.get(x[1]) || [0, 0]; h[good ? 0 : 1] += s_; q.h.set(x[1], h); } });
      return (BF = P_);
    };
    const DMGA = de ? ['Normaler Angriff', 'Konter', 'Aktive Skills', 'Andere Skills'] : ['Normal attack', 'Counter', 'Active skills', 'Other skills'], DMGC = ['#94a3b8', '#f59e0b', '#a78bfa', '#2dd4bf'];
    const dmgBar = (v, h) => { const s = v.reduce((a, b) => a + b, 0) || 1; return `<div class="flex rounded overflow-hidden bg-ink-800" style="height:${h || 8}px">${v.map((x, i) => `<div style="width:${100 * x / s}%;background:${DMGC[i]}" title="${DMGA[i]}: ${fmtK(x)} (${Math.round(100 * x / s)} %)"></div>`).join('')}</div>`; };
    const FXN = { 52: ['#fbbf24', 'TTD'], 54: ['#22d3ee', 'TP'], 55: ['#c084fc', 'Dust'], 50: ['#86efac', '50'] };
    const noV6 = `<div class="text-xs text-slate-400">${de ? 'Dafür muss dieses Replay einmal neu hochgeladen werden (gespeichert mit einer älteren Version).' : 'This replay has to be uploaded once more (saved with an older version).'}</div>`;
    // Karte: Ring um betroffene Märsche und Beschriftung am Ort
    function ovArk(t, alive) {
      if (!O.asm || !has6) return; ctx.save(); const pu = 0.5 + 0.5 * Math.sin(nowMs() / 160);
      for (const m of alive) { if (!m._fx || !m._p || !isOn(m.a, m.p)) continue; let k = 0; for (const f of m._fx) { if (f[0] > t || t > f[1]) continue; const q = FXN[f[2]]; if (!q) continue; const x = X(m._p[0]), y = Y(m._p[1]); ctx.strokeStyle = q[0]; ctx.globalAlpha = f[2] === 52 ? 0.95 : 0.6; ctx.lineWidth = f[2] === 52 ? 2.6 : 1.5; ctx.beginPath(); ctx.arc(x, y, (f[2] === 52 ? 11 + 2 * pu : 9) * Math.max(0.9, Math.min(1.7, scl)) + k * 3, 0, Math.PI * 2); ctx.stroke(); k++; } }
      ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const u of R.as) { if (u[0] > t) break; const I = SKI[u[2]]; if (!I || u[2] === 53 || !hitN(u)) continue; const near = u[6] === 'near', len = near ? 100 * Math.max(1, S.spd / 2) : u[2] === 52 ? 600 : 200 * Math.max(1, S.spd / 4); if (t > u[0] + len) continue;
        let x = u[4], y = u[5]; if (!near) { const P_ = u[7].map((i) => R.m[i]).filter((m) => live(m, t)); if (P_.length) { const sx = P_.map((m) => m._p[0]).sort((a, b) => a - b), sy = P_.map((m) => m._p[1]).sort((a, b) => a - b); x = sx[sx.length >> 1]; y = sy[sy.length >> 1]; } } if (x == null) continue;
        if (near) { ctx.strokeStyle = col(u[1]).c; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(x), Y(y), 8 * scl, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
        const tx = `${skillName(u[2])} · ${hitTxt(u)}`; ctx.font = '800 12px system-ui'; const w = ctx.measureText(tx).width + 14, cx_ = Math.max(w / 2 + 4, Math.min(cw - w / 2 - 4, X(x))), cy_ = Math.max(14, Math.min(chh - 14, Y(y) - 30)); ctx.fillStyle = col(u[1]).d; ctx.globalAlpha = 0.92; rrect(ctx, cx_ - w / 2, cy_ - 11, w, 21, 6); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = (FXN[u[2]] || ['#fde68a'])[0]; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(tx, cx_, cy_ + 0.5); }
      ctx.restore();
    }
    function rageBar(m, x, y, r, t) { const v = rageAt(m, t); if (v == null) return; const w = Math.max(12, r * 2); ctx.fillStyle = 'rgba(12,10,9,.75)'; ctx.fillRect(x - w / 2 - 1, y + r + 2, w + 2, 4); ctx.fillStyle = v >= 97 ? '#ef4444' : '#facc15'; ctx.fillRect(x - w / 2, y + r + 3, w * v / 100, 2); }
    // Overlay: Energie beider Teams
    function ovEnergy(t, y) {
      if (!hasEn) return y; const k = Math.min(1, cw / 620), w = 500 * k, x = (cw - w) / 2, h = 24, hw = w / 2 - 4; ctx.save(); ctx.textBaseline = 'middle';
      [0, 1].forEach((a) => { const e = enAt(a, t); if (!e) return; const bx = a ? x + w - hw : x, f = e[0] / EMAX, bo_ = bonusAt(a, t), el = eneticLeft(a, t); ctx.fillStyle = panelBg; rrect(ctx, bx, y, hw, h, 6); ctx.fill();
        ctx.fillStyle = 'rgba(148,163,184,.25)'; ctx.fillRect(bx + 6, y + h - 6, hw - 12, 3); ctx.fillStyle = el ? '#facc15' : COL[a].c; const fw = (hw - 12) * f; ctx.fillRect(a ? bx + hw - 6 - fw : bx + 6, y + h - 6, fw, 3);
        ctx.font = `800 ${k < 0.7 ? 11 : 12.5}px system-ui`; ctx.fillStyle = COL[a].l; ctx.textAlign = a ? 'right' : 'left'; const px = a ? bx + hw - 7 : bx + 7, tx = '⚡ ' + Math.floor(e[0] + 0.05); ctx.fillText(tx, px, y + 10);
        const wT = ctx.measureText(tx).width + 8, ex = []; if (e[0] >= 199.9) ex.push([de ? 'VOLL' : 'FULL', '#f87171']); if (e[1]) ex.push([de ? 'gratis' : 'free', '#86efac']); if (bo_ > 1) ex.push(['×' + bo_.toFixed(1).replace('.', DZ), '#fdba74']); if (el) ex.push(['Energetic ' + mmss(el), '#fde68a']); ctx.font = `600 ${k < 0.7 ? 9 : 10.5}px system-ui`; let q = px + (a ? -wT : wT); for (const [s_, c] of ex) { const ws = ctx.measureText(s_).width; if (Math.abs(q - px) + ws > hw - 12) break; ctx.fillStyle = c; ctx.fillText(s_, q, y + 10); q += (a ? -1 : 1) * (ws + 7); } });
      ctx.restore(); return y + h + 4;
    }
    // Marsch-Infos: Wut, Buffs, Schadensarten, Besieger
    function selMore(m, t) {
      if (!m.dt && !m.rg) return ''; let o = '';
      if (m.rg) { const v = rageAt(m, Math.min(t, m.e)), w = Math.max(1, m.e - m.s), P_ = []; for (let i = 0; i < m.rg.length; i += 2) P_.push(((m.rg[i] - m.s) / w * 200).toFixed(1) + ',' + (24 - m.rg[i + 1] * 0.22).toFixed(1)); const rw = m.rw || [];
        o += `<div class="mt-1.5 flex justify-between"><span>🔥 ${de ? 'Wut' : 'Rage'} <b class="text-amber-300 tabular-nums">${Math.round(v)} %</b></span><span class="text-slate-400 tabular-nums">${rw[0] || 0}× ${de ? 'Skill gezündet (ganzer Marsch)' : 'skill fired (whole march)'}</span></div><svg viewBox="0 0 200 26" preserveAspectRatio="none" class="w-full rounded bg-ink-950" style="height:30px" role="img" aria-label="${de ? 'Wut-Verlauf dieses Marsches' : 'Rage over time'}"><polyline points="${P_.join(' ')}" fill="none" stroke="#facc15" stroke-width="1.2" vector-effect="non-scaling-stroke"/><line x1="${((Math.min(m.e, Math.max(m.s, t)) - m.s) / w * 200).toFixed(1)}" x2="${((Math.min(m.e, Math.max(m.s, t)) - m.s) / w * 200).toFixed(1)}" y1="0" y2="26" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`; }
      const fx = (m._fx || []).filter((f) => f[0] <= t && t <= f[1]), G = [], B_ = []; for (const x of m.bu || []) { for (let k = 2; k + 2 < x.length; k += 3) if (x[k] <= t && t <= x[k + 1]) { const c = R.m[x[0]]; (c.a === m.a ? G : B_).push([c, x[1]]); break; } }
      const li = (L_) => L_.slice(0, 5).map(([c, h]) => `<div class="truncate"><span style="color:${col(c.a).l}">${esc(plName(c.p))}</span> <span class="text-slate-400">· ${esc(heroName(h))}</span></div>`).join('') + (L_.length > 5 ? `<div class="text-slate-500">+${L_.length - 5}</div>` : '');
      if (fx.length) o += `<div class="mt-1">${fx.map((f) => `<span class="px-1.5 rounded border text-[10px]" style="border-color:${(FXN[f[2]] || ['#fde68a'])[0]};color:${(FXN[f[2]] || ['#fde68a'])[0]}">${esc(skillName(f[2]))} ${Math.ceil((f[1] - t) / 10)} s</span>`).join(' ')}</div>`;
      if (G.length || B_.length) o += `<div class="grid grid-cols-2 gap-2 mt-1.5 text-[11px]"><div class="min-w-0"><div class="text-emerald-300">▲ ${de ? 'Buffs von' : 'Buffs from'}</div>${li(G) || '–'}</div><div class="min-w-0"><div class="text-red-300">▼ ${de ? 'Debuffs von' : 'Debuffs from'}</div>${li(B_) || '–'}</div></div>`;
      if (m.dt && m.dt.some((v) => v)) o += `<div class="mt-1.5 text-[10px] text-slate-400">${de ? 'Schaden gemacht (ganzer Marsch)' : 'Damage dealt (whole march)'} ${fmtK(m.dt.slice(0, 4).reduce((a, b) => a + b, 0))}</div>${dmgBar(m.dt.slice(0, 4), 6)}<div class="mt-1 text-[10px] text-slate-400">${de ? 'Schaden kassiert' : 'Damage taken'} ${fmtK(m.dt.slice(4).reduce((a, b) => a + b, 0))}</div>${dmgBar(m.dt.slice(4), 6)}<div class="flex flex-wrap gap-x-2 text-[10px] text-slate-400 mt-0.5">${DMGA.map((n, i) => `<span><span style="color:${DMGC[i]}">■</span> ${n}</span>`).join('')}</div>`;
      if (m.d && m.by) { const sum = m.by.reduce((z, x) => z + x[1], 0) || 1, lt = Math.max(...m.by.map((x) => x[2])); o += `<div class="mt-1.5 text-[11px]"><div class="text-red-300">☠ ${de ? 'Wer hat ihn besiegt?' : 'Who defeated it?'} <span class="text-slate-500">${mmss((clockEnd - m.e) / 10)}</span></div>${m.by.slice(0, 6).map((x) => `<div class="flex justify-between gap-2"><span class="truncate" style="color:${col(plTeam(x[0])).l}">${esc(plName(x[0]))}${x[2] === lt ? ` <span class="text-amber-300">${de ? '(letzter Treffer)' : '(last hit)'}</span>` : ''}</span><span class="tabular-nums text-slate-300 shrink-0">${fmtK(x[1])} · ${Math.round(100 * x[1] / sum)} %</span></div>`).join('')}</div>`; }
      return o;
    }
    // ---- Energie-Diagramm und Rechner
    const SAB = { 86: 'EN', 55: 'DU', 49: 'DS', 109: 'NO', 52: 'TTD', 108: 'TW', 84: 'SU', 54: 'TP', 50: '50', 56: '56' };
    function drawEn() {
      const c = host.querySelector('[data-alv-en]'); if (!c) return; const r = c.getBoundingClientRect(); if (r.width < 50) return; const q = Math.max(1, window.devicePixelRatio || 1); c.width = Math.round(r.width * q); c.height = Math.round(r.height * q);
      const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); const w = r.width, h = r.height, x0_ = 30, X3 = (t) => x0_ + t / dur * (w - x0_ - 6), bot = h - 46, Y3 = (v) => bot - v / EMAX * (bot - 10);
      g.font = '10px system-ui'; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const v of [0, 50, 100, 150, 200]) { g.fillStyle = 'rgba(148,163,184,.15)'; g.fillRect(x0_, Y3(v), w - x0_ - 6, 1); g.fillStyle = '#94a3b8'; g.fillText(v, x0_ - 4, Y3(v)); }
      [0, 1].forEach((a) => { const yy = h - 34 + a * 18; g.fillStyle = 'rgba(148,163,184,.10)'; g.fillRect(x0_, yy - 7, w - x0_ - 6, 15);
        g.fillStyle = 'rgba(253,186,116,.45)'; for (let t = 1800; t < dur; t += 100) if (bonusAt(a, t) > 1) g.fillRect(X3(t), yy + 5, X3(100) - X3(0) + 0.5, 3); g.fillStyle = 'rgba(250,204,21,.45)'; for (const u of enetic[a]) g.fillRect(X3(u), yy - 7, X3(Math.min(dur, u + 3000)) - X3(u), 3);
        g.strokeStyle = COL[a].c; g.lineWidth = 2; g.beginPath(); let f = true; const pt = (t, v) => { if (f) g.moveTo(X3(t), Y3(v)); else g.lineTo(X3(t), Y3(v)); f = false; }; const e = R.en[a]; for (let i = 0; i < e.length; i += 3) { if (i && e[i + 1] < e[i - 2]) pt(e[i], (enAt(a, e[i] - 1) || [0])[0]); pt(e[i], e[i + 1]); } if (e.length) pt(dur, (enAt(a, dur) || [0])[0]); g.stroke();
        g.textAlign = 'center'; g.font = '700 9px system-ui'; let lx = -99; for (const u of R.as) { if (u[1] !== a || !SAB[u[2]]) continue; const x = X3(u[0]); g.fillStyle = COL[a].c; g.fillRect(x - 0.5, yy - 7, 1.5, 15); if (x - lx < 20) continue; lx = x; g.fillStyle = COL[a].l; g.fillText(SAB[u[2]], x + 1, yy); } g.textAlign = 'right'; g.fillStyle = COL[a].l; g.fillText(cut((R.al[a] || {}).tag, 5), x0_ - 3, yy); });
      g.fillStyle = '#fde68a'; g.fillRect(X3(S.t) - 1, 0, 2, h);
    }
    const arkVal = 4000;
    function calcFrom(t, a) { a = a == null ? (ourAi >= 0 ? ourAi : 0) : a; const s = scoreAt(t), r = baseRate(t), e = enAt(a, t); return { own: s[a], opp: s[1 - a], ro: r[a], rp: r[1 - a], e: e ? Math.round(e[0]) : 100, left: Math.max(1, Math.round((clockEnd - t) / 600)), ark: arkVal, wait: 1, a }; }
    // Energie über T Sekunden: o = {en: Energetic zünden, arkAt: Sekunde der Abgabe durch uns (−1 = nie)}
    function simE(c, T_, o) {
      let e = c.e - (o.en ? 40 : 0), own = c.own, opp = c.opp, waste = 0, bon = 0, oe = 0, x = 0; for (let s = 0; s < T_; s++) { if (s === o.arkAt) own += c.ark; const b = bonusOf(own, opp), g = ERATE * b * (o.en && s < 300 ? 2.5 : 1); if (b > 1) bon++; x += g; const n = e + g; if (n > EMAX) waste += n - EMAX; e = Math.min(EMAX, n); oe += ERATE * bonusOf(opp, own); own += c.ro / 60; opp += c.rp / 60; } return { e, waste, bon, oe, x, own, opp };
    }
    function calcOut() {
      const c = S.calc, T_ = Math.max(60, Math.min(3600, c.left * 60)), n1 = (v) => (Math.round(v * 10) / 10).toLocaleString(de ? 'de-DE' : 'en-US'), b0 = bonusOf(c.own, c.opp), W5 = Math.min(300, T_); let be = -1; for (let s = 1, d = -40, o = c.own, p = c.opp; s <= W5; s++) { d += ERATE * 1.5 * bonusOf(o, p); o += c.ro / 60; p += c.rp / 60; if (d >= 0) { be = s; break; } }
      const A = simE(c, W5, { en: true, arkAt: -1 }), N = simE(c, W5, { en: false, arkAt: -1 }), gain = A.e - N.e; const wt = Math.max(0, Math.round(c.wait * 60)), H = Math.min(T_, wt + 300), K = simE(c, H, { arkAt: 0 }), J = simE(c, H, { arkAt: wt });
      const box = (t_, x, y) => `<div class="rounded-lg border border-ink-800 bg-ink-900/60 p-2"><div class="font-semibold text-slate-100">${t_}</div><div class="mt-0.5 text-sm font-semibold ${y}">${x[0]}</div><div class="text-slate-400 mt-0.5">${x[1]}</div></div>`;
      const en_ = c.e < 40 ? [de ? 'Noch nicht möglich: 40 Energie nötig.' : 'Not possible yet: 40 energy needed.', de ? `In ${mmss((40 - c.e) / (ERATE * b0))} reicht es.` : `Ready in ${mmss((40 - c.e) / (ERATE * b0))}.`] : [gain > 0.5 ? (de ? `Ja: nach ${W5 / 60 | 0} Min. ${n1(gain)} Energie mehr` : `Yes: ${n1(gain)} more energy after ${W5 / 60 | 0} min`) : (de ? `Nein: nach ${W5 / 60 | 0} Min. ${n1(Math.abs(gain))} Energie weniger` : `No: ${n1(Math.abs(gain))} less energy after ${W5 / 60 | 0} min`), be > 0 ? (de ? `Kosten wieder drin nach ${mmss(be)}. ` : `Pays off after ${mmss(be)}. `) + (A.waste > 1 ? (de ? `Davon verfallen ${n1(A.waste)}, wenn ihr in der Zeit nichts zündet.` : `${n1(A.waste)} of it is wasted if you use no skill meanwhile.`) : '') : (de ? 'Die Kosten kommen in der Restzeit nicht mehr herein.' : 'The cost will not be recovered in the time left.')];
      const dif = J.x - K.x, ar = [Math.abs(dif) < 0.5 ? (de ? 'Sofort abgeben: Warten bringt keine Energie' : 'Deliver now: waiting gives no energy') : (de ? `${n1(c.wait)} Min. warten bringt ${n1(dif)} Energie mehr` : `Waiting ${n1(c.wait)} min gives ${n1(dif)} more energy`), (de ? `Bonus jetzt ${b0 > 1 ? '×' + n1(b0) : 'keiner'}, nach der Abgabe ${bonusOf(c.own + c.ark, c.opp) > 1 ? '×' + n1(bonusOf(c.own + c.ark, c.opp)) : 'keiner'}. ` : `Bonus now ${b0 > 1 ? '×' + n1(b0) : 'none'}, after delivery ${bonusOf(c.own + c.ark, c.opp) > 1 ? '×' + n1(bonusOf(c.own + c.ark, c.opp)) : 'none'}. `) + (K.oe - J.oe > 0.5 ? (de ? `Durch Warten bekommt der Gegner ${n1(K.oe - J.oe)} weniger Aufhol-Energie. ` : `Waiting denies the enemy ${n1(K.oe - J.oe)} catch-up energy. `) : '') + (de ? 'Beim Warten könnt ihr die Arche verlieren.' : 'While waiting you may lose the Ark.')];
      return `<div class="grid md:grid-cols-2 gap-2">${box(de ? 'Lohnt sich Energetic jetzt?' : 'Is Energetic worth it now?', en_, c.e < 40 || gain <= 0.5 ? 'text-red-300' : 'text-emerald-300')}${box(de ? 'Arche jetzt oder später abgeben?' : 'Deliver the Ark now or later?', ar, Math.abs(dif) < 0.5 ? 'text-emerald-300' : 'text-amber-300')}</div>`;
    }
    const hush = () => { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* egal */ } };
    // ---- Kino-Modus und Highlight-Film
    function kino(on) {
      if (!!on !== !!S.kino) { saveO(); S.kino = !!on; const cur = Object.assign({}, O); Object.keys(O).forEach((k) => { delete O[k]; }); Object.assign(O, OX); OX = cur; if (O.idle) setTimeout(calcIdle, 30); }
      if (!S.kino) { S.menu = false; $('[data-alv-menu]').classList.add('hidden'); host.classList.remove('alv-hide'); } host.classList.toggle('alv-kino', S.kino); hudAt = 0; document.documentElement.style.overflow = S.kino ? 'hidden' : '';
      if (S.kino) { host.focus({ preventScroll: true }); if (host.requestFullscreen && !document.fullscreenElement) host.requestFullscreen().catch(() => {}); } else if (document.fullscreenElement === host) document.exitFullscreen().catch(() => {});
      press(); setTimeout(() => { fit(); draw(0); }, 60); setTimeout(() => { fit(); draw(0); }, 400);
    }
    function filmSegs() {
      const own = ownHL().map((h) => ({ t: h.t, ic: '⭐', tx: h.ti || 'Highlight' })), auto = [...HL].sort((a, b) => b.w - a.w).slice(0, Math.max(4, 10 - own.length)).map((h) => { const b = BIG.find((x) => Math.abs(x.t - h.t) < 25 && x.x != null); return { t: h.t, ic: h.ic, tx: h.tx, x: h.x != null ? h.x : b ? b.x : null, y: h.y != null ? h.y : b ? b.y : null }; });
      const L_ = []; for (const s of own.concat(auto.filter((a) => !own.some((o) => Math.abs(o.t - a.t) < 150))).sort((a, b) => a.t - b.t)) { const p = L_[L_.length - 1]; if (p && s.t - p.t < 100) continue; L_.push(Object.assign({ a: Math.max(0, s.t - 60), b: Math.min(dur, s.t + 90) }, s)); }
      return L_;
    }
    function startFilm(rec) {
      const segs = filmSegs(); if (!segs.length) return; S.film = { segs, i: 0, card: 1.7, len: 1.7, end: 0 }; S.follow = null; S.cam = null; dirT = null; S.dir = true; S.pl = -1; S.team = -1; S.spd = 2; S.t = segs[0].a; S.lastT = null; S.play = true; if (!rec) kino(true); else recOpen(`AoO_Highlights_${R.al.map((x) => x.tag).join('_vs_')}.webm`, Infinity); press(); kick();
    }
    function endFilm() { if (!S.film) return; S.film = null; S.play = false; if (S.rec) stopRec(); press(); }
    function stepFilm(dt) {
      const f = S.film; if (f.end > 0) { f.end -= dt; if (f.end <= 0) endFilm(); return; }
      if (f.card > 0) { f.card -= dt; return; }
      const g = f.segs[f.i]; S.t += dt * 20; if (S.t < g.b) return;
      f.i++; if (f.i >= f.segs.length) { f.i = f.segs.length - 1; S.t = dur; f.end = 7; return; } f.card = f.len = 1.4; S.t = f.segs[f.i].a; S.lastT = null; S.cam = null; dirT = null;
    }
    // ---- Statistik
    let statKey = '';
    let statAt = 0;
    function statsLive() { const k = S.tabStat + '|' + Math.floor(S.t / 20) + '|' + S.sort.join(','); if (k === statKey) return; const a = document.activeElement; { const q = $('[data-alv-stats]').getBoundingClientRect(); if (S.play && (q.top > window.innerHeight || q.bottom < 0)) return; } if (S.full && S.play && k.split('|')[0] === statKey.split('|')[0]) return; if (S.play && (nowMs() - statAt < 900 || (a && (a.tagName === 'SELECT' || a.matches('[data-alv-calc]') || a.closest('details')) && host.contains(a)))) return; statAt = nowMs(); statKey = k; const sc = [...host.querySelectorAll('[data-alv-stats] .overflow-y-auto')].map((x) => x.scrollTop); stats(); host.querySelectorAll('[data-alv-stats] .overflow-y-auto').forEach((x, i) => { x.scrollTop = sc[i] || 0; }); }
    function stats() {
      const LIVE = ['en', 'as', 'pl', 'trade', 'rally', 'duel', 'card', 'cmp', 'pin', 'gat', 'src', 'bld', 'idle', 'plan'], early = S.t < Math.max(ph1 + 300, R.kf.length ? R.kf[0][0] + 50 : 0), F = R.fin, el = $('[data-alv-stats]'), t = S.full || early ? dur : S.t;
      const GRP = [[de ? 'Match' : 'Match', [['end', de ? '🏁 Endstand' : '🏁 Final'], ['bld', de ? '🏛 Gebäude-Zeiten' : '🏛 Building times'], ['src', de ? '📈 Punkte-Quellen' : '📈 Score sources'], ['rally', '🔺 Rallys'], ['gat', de ? '🌾 Sammeln & Routen' : '🌾 Gathering & routes'], ['hl', '⭐ Highlights']]],
        ['Ark-Skills', [['en', de ? '🔋 Energie & Rechner' : '🔋 Energy & calculator'], ['as', de ? '✨ Treffer der Ark-Skills' : '✨ Ark skill hits']]],
        [de ? 'Spieler' : 'Players', [['pl', de ? '👥 Spieler live' : '👥 Players live'], ['eff', de ? '🏆 Effektivität' : '🏆 Effectiveness'], ['card', de ? '🃏 Spieler-Karte' : '🃏 Player card'], ['cmp', de ? '🆚 Vergleich' : '🆚 Compare'], ['duel', de ? '☠ Wer besiegt wen' : '☠ Who beats whom'], ['pin', de ? '🗜 Eingekesselt' : '🗜 Surrounded'], ['idle', de ? '💤 Untätige' : '💤 Idle']].concat(plan ? [['plan', de ? '🧭 Plan vs. Wirklichkeit' : '🧭 Plan vs reality']] : [])],
        [de ? 'Kampf' : 'Fighting', [['trade', '⚖️ Trade'], ['rg', de ? '🔥 Wut' : '🔥 Rage'], ['hit', de ? '🎯 Skill-Treffer' : '🎯 Skill hits'], ['dt', de ? '⚔️ Schadensarten' : '⚔️ Damage types'], ['buf', de ? '🤝 Buffs' : '🤝 Buffs'], ['best', de ? '🏅 Beste Märsche' : '🏅 Best marches'], ['aoe', '💥 AoE'], ['cmd', de ? '⚔️ Kommandanten-Paare' : '⚔️ Commander pairs'], ['speed', de ? '🏃 Tempo' : '🏃 Speed']]]];
      let body = '';
      if (S.tabStat === 'end') {
        if (F && F.al.length === 2) {
          const A = [0, 1].map((i) => F.al.find((a) => a.i === i) || {}), win = A[0].tot === A[1].tot ? -1 : A[0].tot > A[1].tot ? 0 : 1;
          const row = (l, k) => `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums" style="color:${COL[0].l}">${fmtN(A[0][k])}</td><td class="py-1 text-center text-slate-400">${l}</td><td class="py-1 pl-2 tabular-nums" style="color:${COL[1].l}">${fmtN(A[1][k])}</td></tr>`;
          body = `<div class="text-center text-sm mb-1">${win >= 0 ? `🏆 <b style="color:${COL[win].l}">${esc(R.al[win].tag)}</b> ${de ? 'gewinnt' : 'wins'}` : ''}${F.mvp >= 0 ? ` · ⭐ MVP <b style="color:${col(plTeam(F.mvp)).l}">${esc(plName(F.mvp))}</b>` : ''}</div>
            <table class="w-full max-w-xl mx-auto text-sm"><tbody>${row(de ? 'Gesamtpunkte' : 'Total score', 'tot')}${row('Ark of Osiris', 'ark')}${row(de ? 'Besetzung' : 'Occupation', 'occ')}${row(de ? 'Proviant' : 'Provisions', 'prov')}${row('Kills', 'kills')}${row(de ? 'Schwer verwundet' : 'Severely wounded', 'sev')}${row(de ? 'Geheilt' : 'Healed', 'heal')}${row('Teleports', 'tp')}</tbody></table>
            <div class="font-semibold text-gold-300 text-sm mt-3 mb-1 text-center">🏅 ${de ? 'Auszeichnungen' : 'Awards'}</div><div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2">${AWARDS.map((x) => `<button type="button" data-alv-cardp="${x[2]}" class="text-left rounded-xl border border-ink-700 bg-ink-950/60 px-2.5 py-2 hover:border-gold-500/60 flex gap-2 items-center"><span class="text-2xl">${x[0]}</span><span class="min-w-0"><span class="block text-[10px] text-slate-400">${esc(x[1])}</span><span class="block font-semibold text-sm truncate" style="color:${col(plTeam(x[2])).l}">${esc(plName(x[2]))}</span><span class="block text-[10px] text-slate-300 truncate">${esc(x[3])}</span></span></button>`).join('')}</div>`;
        } else body = `<div class="text-xs text-slate-400">${de ? 'Kein Endstand im Replay (Match nicht bis zum Ende geladen).' : 'No final result in the replay.'}</div>`;
      } else if (S.tabStat === 'pl') {
        const dCnt = R.pl.map(() => 0); for (const m of defeated) { if (m.e > t) break; dCnt[m.p]++; }
        if (O.idle) calcIdle();
        const idleT = R.pl.map(() => 0); if (idleSeg) for (const [m, L_] of idleSeg) for (const [a, b] of L_) if (a + 600 <= t) idleT[m.p] += Math.min(b, t) - a;
        const fp = F ? new Map(F.pl.map((r) => [r[0], r])) : new Map();
        const rows = R.pl.map((p, i) => { const d = ksAt(i, t), f = fp.get(i) || []; return [i, p[2], d[0], d[1], tradeR(d) || 0, cAt(winC[i], t), dCnt[i], cAt(gatC[i], t), idleT[i], f[2] || 0]; });
        const cols = [[de ? 'Spieler' : 'Player', 0], ['Kills', 2], [de ? 'Schwer verwundet' : 'Sev. wounded', 3], ['Trade', 4], [de ? 'Siege (beteiligt)' : 'Wins (involved)', 5], [de ? 'Verlorene Märsche' : 'Marches lost', 6], [de ? 'Gesammelt' : 'Gathered', 7], [de ? 'Untätig' : 'Idle', 8], [de ? 'Punkte (Ende)' : 'Points (end)', 9]];
        const [sc_, dir] = S.sort; rows.sort((a, b) => (sc_ === 0 ? plName(a[0]).localeCompare(plName(b[0])) * (dir < 0 ? 1 : -1) : (a[sc_] - b[sc_]) * dir));
        const fmtC = (k, v, r) => (k === 8 ? (v ? mmss(v / 10) : '–') : k === 4 ? `<b class="${tradeCls([r[2], r[3]])}">${tradeTxt([r[2], r[3]])}</b>` : k >= 5 ? fmtN(v) : fmtK(v));
        body = `<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400">${cols.map(([l, k]) => `<th class="alv-th text-left py-1 px-1.5 whitespace-nowrap" data-alv-sort="${k}">${l}${S.sort[0] === k ? (S.sort[1] < 0 ? ' ▼' : ' ▲') : ''}</th>`).join('')}</tr></thead><tbody>
          ${rows.map((r) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-only="${r[0]}"><td class="py-1 px-1.5 whitespace-nowrap"><span style="color:${col(r[1]).l}">${esc(plName(r[0]))}</span>${F && F.mvp === r[0] ? ' ⭐' : ''}</td>${[2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<td class="py-1 px-1.5 tabular-nums">${fmtC(k, r[k], r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <div class="text-[10px] text-slate-500 mt-1">${de ? 'Kills und Verwundete laufen live mit und enden genau beim Endstand des Spiels. „Untätig“ erst mit Schalter „💤 Untätig“. Klick auf einen Spieler = nur ihn zeigen.' : 'Kills and wounded run live and end exactly at the game’s final numbers. “Idle” needs the “💤 Idle” switch. Click a player = show only them.'}</div>`;
      } else if (S.tabStat === 'src') {
        const v = srcAt(t), names = ['Ark of Osiris', de ? 'Besetzung' : 'Occupation', de ? 'Proviant' : 'Provisions'];
        body = `<div class="grid md:grid-cols-[16rem_1fr] gap-3 items-center"><table class="text-sm"><tbody>${names.map((n, k) => `<tr class="border-t border-ink-800"><td class="py-1 pr-3 text-right tabular-nums" style="color:${COL[0].l}">${fmtN(v[0][k])}</td><td class="py-1 text-slate-400 text-center">${n}</td><td class="py-1 pl-3 tabular-nums" style="color:${COL[1].l}">${fmtN(v[1][k])}</td></tr>`).join('')}</tbody></table><canvas data-alv-src class="w-full h-32 rounded-lg border border-ink-800 bg-ink-950/50"></canvas></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Linien: durchgezogen = Besetzung, gestrichelt = Arche, gepunktet = Proviant.' : 'Lines: solid = occupation, dashed = Ark, dotted = provisions.'}</div>`;
      } else if (S.tabStat === 'bld') {
        body = `<canvas data-alv-gantt class="w-full cursor-pointer" style="height:${GORD.length * 14 + 8}px"></canvas><div class="text-[10px] text-slate-500 mt-1">${de ? 'Blau/Rot = wer das Gebäude hielt. Klick springt an die Stelle. Punkte zählen erst ab voller Eroberung (3 Min. beim ersten Mal, 2 Min. bei Übernahme). Mehr Punkte aus Gebäuden: Nomarch +30 % für 5 Min., besiegter Anubis +15 % für 4 Min. (beide innerhalb von 4 Min.: +25 %).' : 'Blue/red = who held the building. Click to jump. Points only count after the full capture (3 min the first time, 2 min for a takeover). More building points: Nomarch +30% for 5 min, Anubis killed +15% for 4 min (both within 4 min: +25%).'}</div>`;
        const held_ = [0, 1].map((a) => { const m = new Map(); R.bd.forEach((b, i) => { const v = BLD[b[0]] ? BLD[b[0]][2] : 0; if (!v) return; const L_ = bOwn[i]; let s_ = 0; for (let k = 0; k < L_.length; k++) if (L_[k][1] === a) s_ += Math.max(0, Math.min(t, k + 1 < L_.length ? L_[k + 1][0] : dur) - L_[k][0]); const nm = bldName(b[0]); m.set(nm, (m.get(nm) || 0) + s_); }); return m; }), gt_ = garTime(t);
        body += `<div class="grid md:grid-cols-2 gap-3 text-xs mt-3"><div><div class="font-semibold mb-1">${de ? 'Gehalten (alle Gebäude der Art zusammen)' : 'Held (all buildings of a kind)'}</div><table class="w-full"><tbody>${[...new Set([...held_[0].keys(), ...held_[1].keys()])].map((n) => `<tr class="border-t border-ink-800"><td class="py-0.5 pr-2 text-right tabular-nums" style="color:${COL[0].l}">${mmss((held_[0].get(n) || 0) / 10)}</td><td class="text-center text-slate-400">${esc(n)}</td><td class="pl-2 tabular-nums" style="color:${COL[1].l}">${mmss((held_[1].get(n) || 0) / 10)}</td></tr>`).join('')}</tbody></table></div>
          <div><div class="font-semibold mb-1">🛡 ${de ? 'Wer hat am längsten Garnison gehalten?' : 'Who garrisoned the longest?'}</div>${gt_.length ? `<div class="max-h-72 overflow-y-auto"><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">${de ? 'Zeit' : 'Time'}</th><th class="text-left px-1">${de ? 'Gebäude' : 'Buildings'}</th><th class="text-left px-1">${de ? 'Ø Truppen' : 'Avg troops'}</th></tr></thead><tbody>${gt_.map(([p, x]) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${p}"><td class="px-1 py-0.5" style="color:${col(plTeam(p)).l}">${esc(plName(p))}</td><td class="px-1 tabular-nums">${mmss(x.s / 10)}</td><td class="px-1 tabular-nums">${x.b.size}</td><td class="px-1 tabular-nums">${fmtK(x.tr / Math.max(1, x.s))}</td></tr>`).join('')}</tbody></table></div>` : `<span class="text-slate-500">${de ? 'Keine Daten (Replay neu hochladen).' : 'No data (upload again).'}</span>`}</div></div>`;
      } else if (S.tabStat === 'hl') {
        const row = (h, kind, i, ic) => `<tr class="border-t border-ink-800"><td class="py-1 px-1.5 tabular-nums"><button type="button" data-alv-hlj="${h.t}" class="hover:text-gold-300">${ic} ${mmss((clockEnd - h.t) / 10)}</button></td><td class="py-1 px-1.5">${esc(h.ti || h.tx || '')}</td><td class="py-1 px-1.5 text-right whitespace-nowrap">${kind ? `<button type="button" data-alv-hle="${kind}|${i}|e" class="px-1.5 rounded border border-ink-600 text-[10px]">✏️</button> <button type="button" data-alv-hle="${kind}|${i}|d" class="px-1.5 rounded border border-ink-600 text-[10px]">🗑</button>` : ''}</td></tr>`;
        body = `<div class="grid md:grid-cols-3 gap-3 text-xs">
          <div><div class="font-semibold text-gold-300 mb-1">⭐ ${de ? 'Highlights (für alle)' : 'Highlights (everyone)'}</div><table class="w-full"><tbody>${ownHL().map((h, i) => row(h, CTX.canMark ? 'all' : '', i, '⭐')).join('') || `<tr><td class="text-slate-500 py-1">${de ? 'Noch keine. Ark-Leader setzen sie mit „⭐ Highlight“.' : 'None yet.'}</td></tr>`}</tbody></table></div>
          <div><div class="font-semibold text-pink-200 mb-1">★ ${de ? 'Meine Favoriten (nur ich)' : 'My favourites (only me)'}</div><table class="w-full"><tbody>${FAV.map((h, i) => row(h, 'fav', i, '★')).join('') || `<tr><td class="text-slate-500 py-1">${de ? 'Noch keine. Mit „★ Favorit“ setzen.' : 'None yet.'}</td></tr>`}</tbody></table></div>
          <div><div class="font-semibold text-slate-200 mb-1">🤖 ${de ? 'Automatisch' : 'Automatic'}</div><table class="w-full"><tbody>${HL.map((h) => row(h, '', 0, h.ic)).join('')}</tbody></table></div></div>`;
      } else if (S.tabStat === 'trade') {
        const rows = R.pl.map((p, i) => { const d = ksAt(i, t); return [i, p[2], d[0], d[1]]; }).filter((r) => r[2] || r[3]).sort((a, b) => (tradeR([b[2], b[3]]) || 0) - (tradeR([a[2], a[3]]) || 0));
        const best = [0, 1].map((a) => rows.filter((r) => r[1] === a && r[2] + r[3] > 1e5));
        const pr = pairs.map((p) => { const ms = R.m.filter((m) => m.a === p.a && m.h[0] === p.h[0] && m.h[1] === p.h[1]); const dg = ms.reduce((s_, m) => [s_[0] + mKS(m)[0], s_[1] + mKS(m)[1]], [0, 0]); return Object.assign({ dg }, p); }).filter((p) => p.dg[0] + p.dg[1] > 1.5e5).sort((a, b) => (tradeR(b.dg) || 0) - (tradeR(a.dg) || 0));
        body = `<div class="grid md:grid-cols-2 gap-3 text-xs"><div><div class="font-semibold mb-1">${de ? 'Spieler (live bis jetzt)' : 'Players (live)'}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">Kills</th><th class="text-left px-1">${de ? 'Schwer verw.' : 'Sev. wounded'}</th><th class="text-left px-1">Trade</th></tr></thead><tbody>${rows.map((r) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-only="${r[0]}"><td class="px-1 py-0.5" style="color:${col(r[1]).l}">${esc(plName(r[0]))}</td><td class="px-1 tabular-nums">${fmtK(r[2])}</td><td class="px-1 tabular-nums">${fmtK(r[3])}</td><td class="px-1 tabular-nums font-semibold ${tradeCls([r[2], r[3]])}">${tradeTxt([r[2], r[3]])}</td></tr>`).join('')}</tbody></table></div>
          <div><div class="font-semibold mb-1">${de ? 'Bester / schlechtester Trade je Team (ab 100k)' : 'Best / worst trade per team'}</div>${[0, 1].map((a) => { const L_ = best[a]; return L_.length ? `<div class="mb-1"><span style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</span>: 🟢 ${esc(plName(L_[0][0]))} ${tradeTxt([L_[0][2], L_[0][3]])} · 🔴 ${esc(plName(L_[L_.length - 1][0]))} ${tradeTxt([L_[L_.length - 1][2], L_[L_.length - 1][3]])}</div>` : ''; }).join('')}
          <div class="font-semibold mt-2 mb-1">${de ? 'Kommandanten-Paare (ganzes Match)' : 'Commander pairs (whole match)'}</div><table class="w-full"><tbody>${pr.slice(0, 14).map((p) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5" style="color:${COL[p.a].l}">${esc(heroName(p.h[0]))}${p.h[1] ? ' + ' + esc(heroName(p.h[1])) : ''}</td><td class="px-1 tabular-nums">${p.n}×</td><td class="px-1 tabular-nums font-semibold ${tradeCls(p.dg)}">${tradeTxt(p.dg)}</td></tr>`).join('')}</tbody></table></div></div>
          <div class="text-[10px] text-slate-500 mt-1">${de ? 'Trade = Kills ÷ eigene Schwerverwundete. Am Ende des Matches sind es genau die Zahlen des Spiels, davor nach dem Kampfverlauf verteilt. Über 1 = gut getradet.' : 'Trade = kills ÷ own severely wounded. At the end these are exactly the game’s numbers; before that they follow the fights. Above 1 = good trade.'}</div>`;
      } else if (S.tabStat === 'rally') {
        const T_ = R.ry.filter((r) => r[0] <= t); const L_ = new Map(); for (const r of T_) { const x = L_.get(r[2]) || { n: 0, e: 0, v: 0, a: 0 }; x.n++; if (r[7] <= t) { if (r[6] === 'erobert') x.e++; else if (r[6] === 'verl') x.v++; else if (r[6] === 'abbr') x.a++; } L_.set(r[2], x); }
        body = !R.ry.length ? `<div class="text-xs text-slate-400">${de ? 'Keine Rally-Daten (Replay einmal neu hochladen).' : 'No rally data (upload the replay again).'}</div>` : `<div class="grid lg:grid-cols-[18rem_1fr] gap-3 text-xs"><div><div class="font-semibold mb-1">${de ? 'Rally-Leader (live)' : 'Rally leaders (live)'}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Leader' : 'Leader'}</th><th class="text-left px-1">🔺</th><th class="text-left px-1" title="${de ? 'erobert' : 'captured'}">✅</th><th class="text-left px-1" title="${de ? 'gescheitert' : 'failed'}">❌</th><th class="text-left px-1" title="${de ? 'abgebrochen' : 'cancelled'}">✖</th></tr></thead><tbody>${[...L_.entries()].sort((a, b) => b[1].e - a[1].e || b[1].n - a[1].n).map(([p, x]) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-only="${p}"><td class="px-1 py-0.5" style="color:${col(plTeam(p)).l}">${esc(plName(p))}</td><td class="px-1 tabular-nums">${x.n}</td><td class="px-1 tabular-nums text-emerald-300">${x.e || ''}</td><td class="px-1 tabular-nums text-red-300">${x.v || ''}</td><td class="px-1 tabular-nums text-slate-400">${x.a || ''}</td></tr>`).join('') || `<tr><td class="text-slate-500 py-1">${de ? 'Noch keine Rally.' : 'No rally yet.'}</td></tr>`}</tbody></table></div>
          <div class="overflow-x-auto"><div class="font-semibold mb-1">${de ? 'Alle Rallys' : 'All rallies'} (${T_.length}/${R.ry.length})</div><div class="max-h-96 overflow-y-auto"><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Uhr' : 'Clock'}</th><th class="text-left px-1">Leader</th><th class="text-left px-1">${de ? 'Ziel' : 'Target'}</th><th class="text-left px-1">${de ? 'Dabei' : 'Joined'}</th><th class="text-left px-1">${de ? 'Truppen' : 'Troops'}</th><th class="text-left px-1">${de ? 'Ergebnis' : 'Result'}</th></tr></thead><tbody>${T_.slice().reverse().map((r) => { const m = r[5] >= 0 ? R.m[r[5]] : null, i = R.ry.indexOf(r), done = r[7] <= t; return `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-ryj="${i}"><td class="px-1 py-0.5 tabular-nums">${mmss((clockEnd - r[0]) / 10)}</td><td class="px-1 whitespace-nowrap" style="color:${col(r[3]).l}">${esc(plName(r[2]))}</td><td class="px-1">${esc(ryGoal(r))}</td><td class="px-1 text-slate-400">${m && m.mem ? m.mem.slice(1).map((q) => esc(plName(q[0]))).join(', ') : '–'}</td><td class="px-1 tabular-nums">${m ? fmtK(m.mx) : '–'}</td><td class="px-1 whitespace-nowrap ${done ? RES[r[6]][1] : 'text-amber-300'}">${done ? RES[r[6]][0] : (de ? '⏳ läuft' : '⏳ running')}</td></tr>`; }).join('')}</tbody></table></div></div></div>
          <div class="text-[10px] text-slate-500 mt-1">${de ? 'Zählt bis zur aktuellen Replay-Zeit. „Gescheitert“ = kam fast leer zurück oder wurde besiegt. Klick auf eine Rally = hinspringen und mitlaufen.' : 'Counts up to the current replay time. “Failed” = came back almost empty or was defeated. Click a rally = jump and follow.'}</div>`;
      } else if (S.tabStat === 'duel') {
        if (!R.kf.length) body = `<div class="text-xs text-slate-400">${de ? 'Keine Daten (Replay einmal neu hochladen).' : 'No data (upload the replay again).'}</div>`;
        else {
          const D = new Map(), n = R.pl.length, vic = R.pl.map(() => ({})), nem = R.pl.map(() => ({})); for (const k of R.kf) { if (k[0] > t) break; for (const p of k[4]) { const q = p * 1000 + k[1]; D.set(q, (D.get(q) || 0) + 1); vic[p][k[1]] = (vic[p][k[1]] || 0) + 1; nem[k[1]][p] = (nem[k[1]][p] || 0) + 1; } }
          const mx = (o) => { let b = -1, v = 0; for (const k of Object.keys(o)) if (o[k] > v) { v = o[k]; b = +k; } return b < 0 ? '–' : `<span style="color:${col(plTeam(b)).l}">${esc(plName(b))}</span> <span class="text-slate-500">${v}×</span>`; };
          const rows = Array.from({ length: n }, (_, i) => [i, cAt(winC[i], t), cAt(losC[i], t)]).filter((r) => r[1] || r[2]).sort((a, b) => b[1] - a[1]);
          body = `<div class="grid lg:grid-cols-[20rem_1fr] gap-3 text-xs"><div><div class="font-semibold mb-1">${de ? 'Häufigste Duelle' : 'Most common duels'}</div><table class="w-full"><tbody>${[...D.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => { const a = Math.floor(k / 1000), b = k % 1000; return `<tr class="border-t border-ink-800"><td class="px-1 py-0.5" style="color:${col(plTeam(a)).l}">${esc(plName(a))}</td><td class="px-1">☠</td><td class="px-1" style="color:${col(plTeam(b)).l}">${esc(plName(b))}</td><td class="px-1 tabular-nums text-right">${v}×</td></tr>`; }).join('')}</tbody></table></div>
            <div class="overflow-x-auto"><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">${de ? 'Siege (beteiligt)' : 'Wins (involved)'}</th><th class="text-left px-1">${de ? 'Niederlagen' : 'Defeats'}</th><th class="text-left px-1">🔥 ${de ? 'beste Serie' : 'best streak'}</th><th class="text-left px-1">${de ? 'Lieblingsopfer' : 'Favourite victim'}</th><th class="text-left px-1">${de ? 'Angstgegner' : 'Nemesis'}</th></tr></thead><tbody>${rows.map((r) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${r[0]}"><td class="px-1 py-0.5 whitespace-nowrap" style="color:${col(plTeam(r[0])).l}">${esc(plName(r[0]))}</td><td class="px-1 tabular-nums">${r[1]}</td><td class="px-1 tabular-nums">${r[2]}</td><td class="px-1 tabular-nums">${bestStk[r[0]]}</td><td class="px-1 whitespace-nowrap">${mx(vic[r[0]])}</td><td class="px-1 whitespace-nowrap">${mx(nem[r[0]])}</td></tr>`).join('')}</tbody></table></div></div>
            <div class="text-[10px] text-slate-500 mt-1">${de ? 'Das Spiel meldet bei jedem besiegten Marsch alle beteiligten Gegner. „Siege“ zählt also Beteiligungen, nicht nur den letzten Treffer. Live bis zur aktuellen Zeit (Serie: ganzes Match). Klick = Spieler-Karte.' : 'For every defeated march the game lists all enemies involved, so “wins” counts involvement. Live up to now (streak: whole match). Click = player card.'}</div>`;
        }
      } else if (S.tabStat === 'card') {
        let p = S.cardP != null ? S.cardP : S.pl; if (p == null || p < 0) p = F && F.mvp >= 0 ? F.mvp : 0; S.cardP = p; const a = plTeam(p), c = col(a), ks = ksAt(p, t), f = fpl.get(p) || [], V = {}, N = {}; for (const k of R.kf) { if (k[0] > t) break; if (k[4].includes(p)) V[k[1]] = (V[k[1]] || 0) + 1; if (k[1] === p) for (const q of k[4]) N[q] = (N[q] || 0) + 1; }
        const top = (o) => Object.keys(o).map((k) => [+k, o[k]]).sort((x, y) => y[1] - x[1]).slice(0, 5), rk = R.pl.map((_, i) => ksAt(i, t)[0]), rank = 1 + rk.filter((v) => v > rk[p]).length, aw = AWARDS.filter((x) => x[2] === p), pf = R.prof[p] || [];
        const st_ = (l, v, cl) => `<div class="rounded-lg bg-ink-950/70 border border-ink-800 px-2 py-1.5"><div class="text-[10px] text-slate-500">${l}</div><div class="text-base font-bold tabular-nums ${cl || 'text-white'}">${v}</div></div>`;
        const cm = new Map(); for (const m of R.m) { const q = m.mem ? m.mem.find((x) => x[0] === p) : m.p === p ? [p, m.h[0], m.h[1]] : null; if (!q || m.s > t || m.rb) continue; const k = q[1] + '|' + q[2], x = cm.get(k) || [q[1], q[2], 0, 0, 0]; x[2]++; if (m.p === p) { const z = mKS(m); x[3] += z[0]; x[4] += z[1]; } cm.set(k, x); }
        const li = (L_) => L_.map(([i, v]) => `<div class="flex justify-between gap-2"><button type="button" data-alv-cardp="${i}" class="truncate hover:underline" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</button><span class="tabular-nums text-slate-400">${v}×</span></div>`).join('') || '<span class="text-slate-500">–</span>';
        body = `<div class="rounded-2xl p-3" style="background:linear-gradient(135deg,${c.d}66,rgba(7,9,15,.5) 60%);border:1px solid ${c.c}88">
          <div class="flex flex-wrap items-center gap-2 mb-2"><div class="w-11 h-11 rounded-full flex items-center justify-center font-display text-xl text-white" style="background:${c.c}">#${rank}</div><div class="min-w-0"><div class="font-display text-2xl truncate" style="color:${c.l}" translate="no">${esc(plName(p))}</div><div class="text-[11px] text-slate-400">${esc((R.al[a] || {}).tag)} · ${de ? 'Platz nach Kills' : 'rank by kills'} ${rank} / ${R.pl.length}${aw.length ? ' · ' + aw.map((x) => `<span title="${esc(x[1])}">${x[0]} ${esc(x[1])}</span>`).join(' · ') : ''}</div></div>
            <select data-alv-cards class="ml-auto bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs">${R.al.map((al_, ti) => `<optgroup label="${esc(al_.tag)}">${R.pl.map((q, i) => [q, i]).filter(([q]) => q[2] === ti).sort((x, y) => x[0][1].localeCompare(y[0][1])).map(([q, i]) => `<option value="${i}" ${i === p ? 'selected' : ''}>${esc(q[1])}</option>`).join('')}</optgroup>`).join('')}</select>
            <button type="button" data-alv-fokus="${p}" class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">🎯 ${de ? 'auf der Karte' : 'on the map'}</button></div>
          <div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-xs">${st_('Kills', fmtK(ks[0]))}${st_(de ? 'Schwer verw.' : 'Sev. wounded', fmtK(ks[1]))}${st_('Trade', tradeTxt(ks), tradeCls(ks))}${st_(de ? 'Siege / Niederl.' : 'Wins / losses', cAt(winC[p], t) + ' / ' + cAt(losC[p], t))}${st_('🔥 ' + (de ? 'Serie' : 'Streak'), bestStk[p])}${st_(de ? 'Punkte (Ende)' : 'Points (end)', fmtN(f[2]))}</div>
          ${(() => { const x = eff() && eff()[p]; if (!x || !x.c) return ''; const q = R.dtp.find((r) => r[0] === p); return `<div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-xs mt-1.5">${st_('🏆 ' + (de ? 'Effektivität' : 'Effectiveness'), pct(x.all))}${st_('🎯 ' + (de ? 'AoE-Treffer' : 'AoE hits'), pct(x.aoe))}${st_('🔥 ' + (de ? 'Wut genutzt' : 'Rage used'), pct(x.use))}${st_(de ? 'Aktivität' : 'Activity', pct(x.act))}${st_(de ? 'Skills gezündet' : 'Skills fired', fmtN(x.c))}${st_(de ? 'Erster Skill nach' : 'First skill after', x.fn ? (x.fs / x.fn).toFixed(1).replace('.', DZ) + ' s' : '–')}</div>${q ? `<div class="text-[10px] text-slate-400 mt-1.5 mb-0.5">${de ? 'Schaden gemacht: ' : 'Damage dealt: '}${DMGA.map((n, i) => `<span style="color:${DMGC[i]}">■</span> ${n}`).join(' ')}</div>${dmgBar(q.slice(1, 5))}` : ''}`; })()}
          <div class="grid md:grid-cols-3 gap-3 text-xs mt-3"><div><div class="font-semibold text-slate-200 mb-1">${de ? 'Marsch-Paare bis jetzt' : 'March pairs so far'}</div>${[...cm.values()].sort((x, y) => y[3] - x[3] || y[2] - x[2]).slice(0, 7).map((x) => `<div class="flex justify-between gap-2 border-t border-ink-800 py-0.5"><span>${heroLine(p, x[0], x[1])}</span><span class="tabular-nums whitespace-nowrap text-slate-400">${x[2]}× · ${x[3] + x[4] > 0 ? `${fmtK(x[3])} · <b class="${tradeCls([x[3], x[4]])}">${tradeTxt([x[3], x[4]])}</b>` : (de ? 'in Rallys' : 'in rallies')}</span></div>`).join('') || '–'}</div>
            <div><div class="font-semibold text-slate-200 mb-1">🧠 ${de ? 'Kommandanten & Skills' : 'Commanders & skills'}</div>${pf.slice().sort((x, y) => y[3] - x[3] || y[1] - x[1]).map((x) => `<div class="flex justify-between gap-2 border-t border-ink-800 py-0.5"><span>${esc(heroName(x[0]))}</span><span class="tabular-nums whitespace-nowrap text-amber-300">${x[2].join(' ')}${x[3] ? ' ★' : ''} <span class="text-slate-500">Lv ${x[1]}${x[4] ? ` · 🛡${x[4]}` : ''}</span></span></div>`).join('') || `<span class="text-slate-500">${de ? 'keine Daten' : 'no data'}</span>`}</div>
            <div class="grid grid-cols-2 gap-3 content-start"><div><div class="font-semibold text-slate-200 mb-1">😈 ${de ? 'Besiegt am meisten' : 'Defeats most'}</div>${li(top(V))}</div><div><div class="font-semibold text-slate-200 mb-1">😱 ${de ? 'Verliert gegen' : 'Loses to'}</div>${li(top(N))}</div></div></div></div>
          <div class="text-[10px] text-slate-500 mt-1">${de ? 'Zahlen bis zur aktuellen Replay-Zeit. Skills: Stufe je Skill, ★ = Meisterschaft, 🛡 = Zahl der Rüstungen.' : 'Numbers up to the current replay time. Skills: level per skill, ★ = expertise, 🛡 = armaments.'}</div>`;
      } else if (S.tabStat === 'cmp') {
        const L_ = R.pl.map((p, i) => i).sort((a, b) => ksAt(b, dur)[0] - ksAt(a, dur)[0]); if (S.c1 == null) S.c1 = L_.find((i) => plTeam(i) === 0); if (S.c2 == null) S.c2 = L_.find((i) => plTeam(i) === 1);
        const A = S.c1, B_ = S.c2, ka = ksAt(A, t), kb = ksAt(B_, t), gt = new Map(garTime(t)), pn_ = new Map(pinTime(t).map((x) => [x[0], x])), fa = fpl.get(A) || [], fb = fpl.get(B_) || [];
        const nM = (p) => R.m.filter((m) => m.p === p && !m.rb && m.s <= t).length, duel_ = [0, 0]; for (const k of R.kf) { if (k[0] > t) break; if (k[1] === B_ && k[4].includes(A)) duel_[0]++; if (k[1] === A && k[4].includes(B_)) duel_[1]++; }
        const row = (l, a, b, f, low) => { const s = Math.max(1e-9, a + b), wa = low ? a < b : a > b, wb = low ? b < a : b > a; return `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums ${wa ? 'font-bold text-white' : 'text-slate-400'}">${f(a)}</td><td class="py-1 w-1/3"><div class="text-center text-[10px] text-slate-400">${l}</div><div class="h-1.5 rounded overflow-hidden flex bg-ink-800"><div style="width:${100 * a / s}%;background:${col(plTeam(A)).c}"></div><div class="ml-auto" style="width:${100 * b / s}%;background:${col(plTeam(B_)).c}"></div></div></td><td class="py-1 pl-2 tabular-nums ${wb ? 'font-bold text-white' : 'text-slate-400'}">${f(b)}</td></tr>`; };
        const sel = (k, v) => `<select data-alv-cmp="${k}" class="min-w-0 max-w-[14rem] bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-sm" style="color:${col(plTeam(v)).l}">${R.al.map((al_, ti) => `<optgroup label="${esc(al_.tag)}">${L_.filter((i) => plTeam(i) === ti).map((i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${esc(plName(i))}</option>`).join('')}</optgroup>`).join('')}</select>`;
        const tm_ = (v) => mmss(v / 10), dz = (v) => v.toFixed(2).replace('.', DZ);
        body = `<div class="max-w-2xl mx-auto text-xs"><div class="flex justify-between items-center gap-2 mb-1">${sel('c1', A)}<span class="font-display text-gold-300">VS</span>${sel('c2', B_)}</div><table class="w-full"><tbody>${row('Kills', ka[0], kb[0], fmtK)}${row(de ? 'Schwer verwundet' : 'Sev. wounded', ka[1], kb[1], fmtK, true)}${row('Trade', ka[1] ? ka[0] / ka[1] : 0, kb[1] ? kb[0] / kb[1] : 0, dz)}${row(de ? 'Siege (beteiligt)' : 'Wins (involved)', cAt(winC[A], t), cAt(winC[B_], t), fmtN)}${row(de ? 'Verlorene Märsche' : 'Marches lost', cAt(losC[A], t), cAt(losC[B_], t), fmtN, true)}${row(de ? 'Direktes Duell' : 'Head to head', duel_[0], duel_[1], fmtN)}${row(de ? 'Beste Serie' : 'Best streak', bestStk[A], bestStk[B_], fmtN)}${row(de ? 'Märsche geschickt' : 'Marches sent', nM(A), nM(B_), fmtN)}${row(de ? 'Rallys gestartet' : 'Rallies called', R.ry.filter((r) => r[2] === A && r[0] <= t).length, R.ry.filter((r) => r[2] === B_ && r[0] <= t).length, fmtN)}${row(de ? 'Zeit in Garnisonen' : 'Garrison time', (gt.get(A) || { s: 0 }).s, (gt.get(B_) || { s: 0 }).s, tm_)}${row(de ? 'Eingekesselt' : 'Surrounded', (pn_.get(A) || [0, 0])[1], (pn_.get(B_) || [0, 0])[1], tm_, true)}${row(de ? 'Gesammelt' : 'Gathered', cAt(gatC[A], t), cAt(gatC[B_], t), fmtN)}${row(de ? 'Punkte (Ende)' : 'Points (end)', fa[2] || 0, fb[2] || 0, fmtN)}</tbody></table></div>`;
      } else if (S.tabStat === 'pin') {
        const L_ = pinTime(t), tb = (a) => { const Q = L_.filter((x) => plTeam(x[0]) === a), sum = Q.reduce((z, x) => z + x[1], 0); return `<div><div class="font-semibold mb-1" style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)} <span class="text-slate-500 font-normal">· ${de ? 'zusammen' : 'total'} ${mmss(sum / 10)}</span></div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">3+ ${de ? 'Gegner' : 'enemies'}</th><th class="text-left px-1">5+ ${de ? 'Gegner' : 'enemies'}</th><th class="text-left px-1">Max</th></tr></thead><tbody>${Q.map((x) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${x[0]}"><td class="px-1 py-0.5">${esc(plName(x[0]))}</td><td class="px-1 tabular-nums">${mmss(x[1] / 10)}</td><td class="px-1 tabular-nums ${x[2] > 600 ? 'text-red-300' : ''}">${x[2] ? mmss(x[2] / 10) : '–'}</td><td class="px-1 tabular-nums">×${x[3]}</td></tr>`).join('') || `<tr><td class="text-slate-500 py-1">${de ? 'Noch niemand.' : 'Nobody yet.'}</td></tr>`}</tbody></table></div>`; };
        body = `<div class="grid md:grid-cols-2 gap-3 text-xs">${tb(0)}${tb(1)}</div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Wie lange Märsche eines Spielers von mehreren Gegnern gleichzeitig angegriffen wurden (alle Märsche zusammengezählt). Je mehr Gegner, desto mehr Zusatzschaden bekommt der Marsch.' : 'How long a player’s marches were attacked by several enemies at once (all marches added up). More enemies = more extra damage taken.'}</div>`;
      } else if (S.tabStat === 'en') {
        if (!hasEn) body = has6 ? `<div class="text-xs text-slate-400">${de ? 'In diesem Replay ist kein Energie-Stand gespeichert.' : 'This replay contains no energy data.'}</div>` : noV6;
        else {
          const E_ = energyOf(R), row = (l, f) => `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums" style="color:${COL[0].l}">${E_[0] ? f(E_[0], 0) : '–'}</td><td class="py-1 text-center text-slate-400">${l}</td><td class="py-1 pl-2 tabular-nums" style="color:${COL[1].l}">${E_[1] ? f(E_[1], 1) : '–'}</td></tr>`;
          const rd = [0, 1].map((a) => [...readyAt(a, S.t).values()].filter((c) => SKI[c[2]]).map((c) => { const n = SKI[c[2]], e = enAt(a, S.t) || [0, 0], wait = c[3] > 0 ? 0 : (c[4] - S.t) / 10, ok = c[3] > 0 && (e[1] || !n[0] || e[0] >= n[0]), gone = c[3] <= 0 && (wait <= 0 || c[4] > clockEnd); return `<div class="flex justify-between gap-2 border-t border-ink-800 py-0.5"><span>${esc(skillName(c[2]))} <span class="text-slate-500">${n[0] ? '⚡' + n[0] : ''}</span></span><span class="tabular-nums ${ok ? 'text-emerald-300' : 'text-slate-400'}">${ok ? (de ? 'bereit' : 'ready') + (c[2] === 53 ? ' ×' + c[3] : '') : c[3] > 0 ? (de ? 'fehlen ' : 'missing ') + Math.ceil(n[0] - e[0]) + ' ⚡' : gone ? (de ? 'nur noch mit Time Warp' : 'only with Time Warp') : (de ? 'in ' : 'in ') + mmss(wait)}</span></div>`; }).join(''));
          if (!S.calcOwn) S.calc = calcFrom(S.t);
          const c = S.calc, inp = (k, l, st) => `<label class="flex flex-col gap-0.5 text-[10px] text-slate-400">${l}<input type="number" data-alv-calc="${k}" value="${c[k]}" step="${st || 1}" class="w-24 bg-ink-950 border border-ink-600 rounded px-2 py-1 text-xs text-slate-100 tabular-nums"></label>`;
          body = `<canvas data-alv-en class="w-full h-52 rounded-lg border border-ink-800 bg-ink-950/50 cursor-pointer" role="img" aria-label="${de ? 'Energie-Verlauf beider Teams mit allen Map-Skills' : 'Energy of both teams with all map skills'}"></canvas><div class="text-[10px] text-slate-500 mt-0.5">${de ? 'Linie = Energie (höchstens 200). Gelb hinterlegt = Energetic läuft, orange = Aufhol-Bonus. Unten jeder gezündete Skill. Klick springt an die Stelle.' : 'Line = energy (max 200). Yellow = Energetic active, orange = catch-up bonus. Below: every skill used. Click to jump.'}</div>
            <div class="grid lg:grid-cols-3 gap-3 text-xs mt-3"><div><div class="font-semibold text-gold-300 mb-1">${de ? 'Ganzes Match' : 'Whole match'}</div><table class="w-full"><tbody>${row(de ? 'Energie ausgegeben' : 'Energy spent', (e) => fmtN(e.sp))}${row(de ? 'verschenkt (Leiste voll)' : 'wasted (bar full)', (e) => `<b class="${e.waste >= 40 ? 'text-red-300' : ''}">≈ ${fmtN(e.waste)}</b>`)}${row(de ? 'Leiste voll' : 'Bar full for', (e) => mmss(e.full))}${row('Energetic', (e) => e.n + '×')}${row(de ? 'Aufhol-Bonus aktiv' : 'Catch-up bonus active', (e) => mmss(e.bon))}</tbody></table></div>
            ${[0, 1].map((a) => `<div><div class="font-semibold mb-1" style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)} · ${de ? 'Skills um' : 'skills at'} ${mmss((clockEnd - S.t) / 10)}</div>${rd[a] || '–'}</div>`).join('')}</div>
            <div class="rounded-xl border border-ink-700 bg-ink-950/50 p-2.5 mt-3 text-xs"><div class="flex flex-wrap items-center justify-between gap-2"><div class="font-semibold text-gold-300">🧮 ${de ? 'Energie-Rechner' : 'Energy calculator'}</div><div class="flex gap-1">${[0, 1].map((a) => `<button type="button" data-alv-calcteam="${a}" class="px-2 py-0.5 rounded-md border border-ink-600 hover:border-gold-500" style="color:${COL[a].l}">${de ? 'Werte übernehmen' : 'Take values'}: ${esc((R.al[a] || {}).tag)}</button>`).join('')}</div></div>
            <div class="flex flex-wrap gap-2 mt-2">${inp('own', de ? 'Unsere Punkte' : 'Our points', 100)}${inp('opp', de ? 'Ihre Punkte' : 'Their points', 100)}${inp('ro', de ? 'Unsere Punkte/Min.' : 'Our points/min', 10)}${inp('rp', de ? 'Ihre Punkte/Min.' : 'Their points/min', 10)}${inp('e', de ? 'Unsere Energie' : 'Our energy')}${inp('left', de ? 'Spielzeit übrig (Min.)' : 'Time left (min)')}${inp('ark', de ? 'Punkte je Arche' : 'Points per Ark', 100)}${inp('wait', de ? 'Arche später (Min.)' : 'Ark later (min)')}</div><div data-alv-calcout class="mt-2">${calcOut()}</div></div>
            <details class="mt-2 text-[11px] text-slate-400"><summary class="cursor-pointer text-slate-300">ℹ️ ${de ? 'So funktioniert die Energie (gemessen in 5 Matches)' : 'How energy works (measured in 5 matches)'}</summary><ul class="list-disc pl-5 mt-1 space-y-0.5">${(de ? ['Start mit 60, höchstens 200. Ab etwa 57:00 kommen 9 pro Minute dazu.', 'Energetic: 40 Kosten, 5 Minuten lang +150 %. Das sind 67,5 Energie extra, also 27,5 Gewinn. Die Kosten sind nach rund 3 Minuten wieder drin.', 'Aufhol-Bonus: ab etwa 5.000 Punkten Rückstand lädt das hintere Team schneller. Faktor = Punkte vorne ÷ Punkte hinten, höchstens doppelt.', 'Time Warp: Der nächste Skill ist gratis und andere Skills sind sofort wieder bereit. Achtung: Auch ein Hidden Sentry verbraucht den Gratis-Skill.', 'Kosten: Energetic, Dust Up und Stocking Up 40, Desert Storm 60, Skill 56 80, Nomarch, To The Death!, Time Warp und Massen-Teleport 120, Hidden Sentry 0.'] : ['Starts at 60, max 200. From about 57:00 on you gain 9 per minute.', 'Energetic: costs 40, +150 % for 5 minutes. That is 67.5 extra, a net gain of 27.5. It pays off after about 3 minutes.', 'Catch-up bonus: from about 5,000 points behind, the losing team charges faster. Factor = leader ÷ own points, max double.', 'Time Warp: the next skill is free and other skills are ready again at once. Careful: a Hidden Sentry also uses up the free skill.', 'Costs: Energetic, Dust Up and Stocking Up 40, Desert Storm 60, skill 56 80, Nomarch, To The Death!, Time Warp and mass teleport 120, Hidden Sentry 0.']).map((x) => `<li>${x}</li>`).join('')}</ul></details>`;
        }
      } else if (S.tabStat === 'as') {
        if (!has6) body = noV6; else {
          const U = R.as.filter((u) => u[0] <= t && u[2] !== 53), se = [0, 1].map((a) => R.as.filter((u) => u[0] <= t && u[2] === 53 && u[1] === a).length), LD = new Map(); for (const u of R.as) { if (u[0] > t || u[3] < 0 || !['own', 'foe', 'near', 'any'].includes(u[6])) continue; const k = u[3] + '|' + u[2], x = LD.get(k) || { p: u[3], s: u[2], k: u[6], n: 0, h: 0, b: 0 }; x.n++; x.h += hitN(u); x.b = Math.max(x.b, hitN(u)); LD.set(k, x); }
          const nm = (u) => (u[7].length ? `<details><summary class="cursor-pointer ${u[6] === 'own' ? (hitN(u) >= 27 ? 'text-emerald-300' : hitN(u) >= 20 ? 'text-amber-300' : 'text-red-300') : 'text-slate-100'} font-semibold tabular-nums">${hitTxt(u)}</summary><div class="flex flex-wrap gap-1 mt-1">${u[7].map((i) => { const m = R.m[i]; return `<button type="button" data-alv-mjt="${i}|${u[0]}" class="px-1.5 rounded border border-ink-700 hover:border-gold-500 text-[10px]" style="color:${col(m.a).l}">${esc(plName(m.p))} <span class="text-slate-500">${esc(heroName(m.h[0]))}</span></button>`; }).join('')}</div></details>` : `<span class="text-slate-400">${hitTxt(u) || '–'}</span>`);
          const ttd = U.filter((u) => u[8] && u[8].length === 5);
          body = `<div class="grid xl:grid-cols-[1fr_20rem] gap-3 text-xs"><div class="overflow-x-auto"><div class="font-semibold mb-1">${de ? 'Jeder Einsatz' : 'Every use'} (${U.length})</div><div class="max-h-[30rem] overflow-y-auto"><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Uhr' : 'Clock'}</th><th class="text-left px-1">Leadership</th><th class="text-left px-1">Skill</th><th class="text-left px-1">⚡</th><th class="hidden sm:table-cell text-left px-1">${de ? 'Energie danach' : 'Energy after'}</th><th class="text-left px-1">${de ? 'Getroffen' : 'Hit'}</th></tr></thead><tbody>${U.map((u) => { const I = SKI[u[2]], e = hasEn ? enAt(u[1], u[0] + 6) : null; return `<tr class="border-t border-ink-800 align-top"><td class="px-1 py-1 tabular-nums"><button type="button" data-alv-hlj="${u[0]}" class="whitespace-nowrap hover:text-gold-300">▶ ${mmss((clockEnd - u[0]) / 10)}</button></td><td class="px-1 py-1 whitespace-nowrap" style="color:${col(u[1]).l}">${esc(u[3] >= 0 ? plName(u[3]) : (R.al[u[1]] || {}).tag)}</td><td class="px-1 py-1 whitespace-nowrap">${esc(skillName(u[2]))}</td><td class="px-1 py-1 tabular-nums">${!hasEn ? (I && I[0]) || '–' : isFree(u) ? `<span class="text-emerald-300">${de ? 'gratis' : 'free'}</span>` : I && I[0] ? I[0] : '–'}</td><td class="hidden sm:table-cell px-1 py-1 tabular-nums">${e ? Math.round(e[0]) : '–'}</td><td class="px-1 py-1">${nm(u)}</td></tr>`; }).join('') || `<tr><td class="text-slate-500 py-1">${de ? 'Noch kein Skill.' : 'No skill yet.'}</td></tr>`}</tbody></table></div><div class="text-slate-400 mt-1">Hidden Sentry: <span style="color:${COL[0].l}">${se[0]}×</span> · <span style="color:${COL[1].l}">${se[1]}×</span></div></div>
            <div><div class="font-semibold mb-1">🎖 ${de ? 'Rangliste Leadership' : 'Leadership ranking'}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">Skill</th><th class="text-left px-1">${de ? 'Mal' : 'Uses'}</th><th class="text-left px-1">Ø</th><th class="text-left px-1">${de ? 'beste' : 'best'}</th></tr></thead><tbody>${[...LD.values()].sort((x, y) => x.s - y.s || y.h / y.n - x.h / x.n).map((x) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5" style="color:${col(plTeam(x.p)).l}">${esc(plName(x.p))}</td><td class="px-1">${esc(skillName(x.s))}</td><td class="px-1 tabular-nums">${x.n}</td><td class="px-1 tabular-nums font-semibold">${(x.h / x.n).toFixed(1).replace('.', DZ)}${x.k === 'own' ? '/30' : ''}</td><td class="px-1 tabular-nums">${x.b}</td></tr>`).join('')}</tbody></table></div></div>
            ${ttd.length ? `<div class="font-semibold mt-3 mb-1 text-xs">⚔️ ${de ? 'To The Death! im Detail (60 Sekunden)' : 'To The Death! in detail (60 seconds)'}</div><div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400">${(de ? ['Uhr', 'Leadership', 'Märsche', 'Schaden je Marsch', 'ohne den Skill', 'Unterschied', 'Tausch', 'dabei besiegt'] : ['Clock', 'Leadership', 'Marches', 'Damage per march', 'without the skill', 'Difference', 'Exchange', 'defeated meanwhile']).map((x) => `<th class="text-left px-1">${x}</th>`).join('')}</tr></thead><tbody>${ttd.map((u) => { const x = u[8], w = x[0] / Math.max(1, hitN(u)), o = x[3] >= 5 ? x[4] / x[3] : 0; return `<tr class="border-t border-ink-800"><td class="px-1 py-0.5 tabular-nums">${mmss((clockEnd - u[0]) / 10)}</td><td class="px-1" style="color:${col(u[1]).l}">${esc(u[3] >= 0 ? plName(u[3]) : '')}</td><td class="px-1 tabular-nums">${hitTxt(u)}</td><td class="px-1 tabular-nums">${fmtK(w)}</td><td class="px-1 tabular-nums">${o ? fmtK(o) : '–'}</td><td class="px-1 tabular-nums font-semibold ${o && w >= o ? 'text-emerald-300' : 'text-red-300'}">${o ? (w >= o ? '+' : '−') + Math.abs(Math.round(100 * (w / o - 1))) + ' %' : '–'}</td><td class="px-1 tabular-nums ${tradeCls([x[0], x[1]])}">${tradeTxt([x[0], x[1]])}</td><td class="px-1 tabular-nums">${x[2]}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
            <div class="text-[10px] text-slate-500 mt-1">${de ? 'Zahl antippen = welche Märsche. To The Death! und Massen-Teleport: höchstens 30 eigene Märsche. Dust Up: getroffene Gegner in 3 Minuten. Wüstensturm „≈“: Gegner im Umkreis von 8 Feldern beim Einschlag, das Spiel speichert keine Treffer. „ohne den Skill“ = kämpfende Märsche des eigenen Teams zur selben Zeit; das zeigt nicht nur den Skill, sondern auch, wo die Märsche standen.' : 'Tap a number = which marches. To The Death! and mass teleport: max 30 own marches. Dust Up: enemies hit within 3 minutes. Desert Storm “≈”: enemies within 8 tiles at impact, the game stores no hits. “without the skill” = fighting marches of the same team at the same time; this also reflects where the marches stood.'}</div>`;
        }
      } else if (S.tabStat === 'rg') {
        const E_ = eff(); if (!E_) body = noV6; else { const rows = E_.map((x, i) => [i, x]).filter(([, x]) => x.c > 0).sort((a, b) => b[1].c - a[1].c), sum = [0, 1].map((a) => { const Q = rows.filter(([i]) => plTeam(i) === a).map((x) => x[1]), s = (k) => Q.reduce((z, x) => z + x[k], 0); return [s('c'), s('gain') ? 1 - (s('lost') + s('rest')) / s('gain') : null, s('fn') ? s('fs') / s('fn') : null, s('dn') ? s('ds') / s('dn') : null]; }), nf = (v) => (v == null ? '–' : v.toFixed(1).replace('.', DZ) + ' s');
          body = `<div class="grid grid-cols-2 gap-2 text-xs mb-2">${[0, 1].map((a) => `<div class="rounded-lg border border-ink-800 bg-ink-950/60 px-2.5 py-2"><b style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</b> · ${fmtN(sum[a][0])} ${de ? 'Skills gezündet' : 'skills fired'}<div class="text-slate-400">${de ? 'Wut genutzt' : 'Rage used'} ${pct(sum[a][1])} · ${de ? 'erster Skill nach' : 'first skill after'} ${nf(sum[a][2])} · ${de ? 'danach alle' : 'then every'} ${nf(sum[a][3])}</div></div>`).join('')}</div><div class="overflow-x-auto max-h-[30rem] overflow-y-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400">${(de ? ['Spieler', 'Skills', 'je Marsch', 'Erster Skill nach', 'Abstand', 'Wut genutzt', 'verloren beim Besiegtwerden'] : ['Player', 'Skills', 'per march', 'First skill after', 'Interval', 'Rage used', 'lost when defeated']).map((x) => `<th class="text-left px-1 py-1">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([i, x]) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${i}"><td class="px-1 py-0.5 whitespace-nowrap" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</td><td class="px-1 tabular-nums">${x.c}</td><td class="px-1 tabular-nums">${(x.c / Math.max(1, x.n)).toFixed(1).replace('.', DZ)}</td><td class="px-1 tabular-nums">${nf(x.fn ? x.fs / x.fn : null)}</td><td class="px-1 tabular-nums">${nf(x.dn ? x.ds / x.dn : null)}</td><td class="px-1 tabular-nums font-semibold ${x.use >= 0.8 ? 'text-emerald-300' : x.use >= 0.65 ? 'text-amber-300' : 'text-red-300'}">${pct(x.use)}</td><td class="px-1 tabular-nums">${pct(x.gain ? x.end / x.gain : null)}</td></tr>`).join('')}</tbody></table></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Echte Wut-Werte aus den Spieldaten. „Erster Skill nach“ = Zeit von der ersten Wut bis zum ersten Skill (nur wenn unter 60 s). „Wut genutzt“ = Anteil der gesammelten Wut, der in einen Skill ging. Rest: verfallen oder noch übrig, als der Marsch endete.' : 'Real rage values from the game data. “First skill after” = time from first rage to first skill (only if under 60 s). “Rage used” = share of the gained rage that went into a skill; the rest expired or was left when the march ended.'}</div>`; }
      } else if (S.tabStat === 'hit') {
        const E_ = eff(); if (!E_) body = noV6; else { const H_ = [new Map(), new Map()]; for (const m of R.m) for (const w of m.w || []) { if (!AOE_MAX[w[0]] || (m.a !== 0 && m.a !== 1)) continue; const x = H_[m.a].get(w[0]) || [0, 0, 0, 0]; x[0] += w[2]; x[1] += w[3]; x[2] += w[4]; x[3] += w[5]; H_[m.a].set(w[0], x); }
          const keys = [...new Set([...H_[0].keys(), ...H_[1].keys()])].filter((h) => ((H_[0].get(h) || [0])[0] + (H_[1].get(h) || [0])[0]) >= 20).sort((a, b) => ((H_[0].get(b) || [0])[0] + (H_[1].get(b) || [0])[0]) - ((H_[0].get(a) || [0])[0] + (H_[1].get(a) || [0])[0])), c_ = (x, h) => (x && x[0] ? `<b>${(x[1] / x[0]).toFixed(2).replace('.', DZ)}</b><span class="text-slate-500">/${AOE_MAX[h]}</span> <span class="text-slate-400">· ${pct(x[2] / x[0])} ${de ? 'voll' : 'full'} · ${x[0]}×</span>` : '–');
          const rows = E_.map((x, i) => [i, x]).filter(([, x]) => x.aoe != null).sort((a, b) => b[1].aoe - a[1].aoe);
          body = `<div class="grid lg:grid-cols-2 gap-3 text-xs"><div class="overflow-x-auto"><div class="font-semibold mb-1">${de ? 'Je Kommandant: Ø getroffene Gegner' : 'Per commander: avg enemies hit'}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Kommandant' : 'Commander'}</th>${[0, 1].map((a) => `<th class="text-left px-1" style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</th>`).join('')}</tr></thead><tbody>${keys.map((h) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5 whitespace-nowrap">${esc(heroName(h))}</td><td class="px-1 tabular-nums whitespace-nowrap">${c_(H_[0].get(h), h)}</td><td class="px-1 tabular-nums whitespace-nowrap">${c_(H_[1].get(h), h)}</td></tr>`).join('')}</tbody></table></div>
            <div class="overflow-x-auto"><div class="font-semibold mb-1">${de ? 'Je Spieler' : 'Per player'}</div><div class="max-h-[30rem] overflow-y-auto"><table class="w-full"><thead><tr class="text-slate-400">${(de ? ['Spieler', 'Trefferquote', 'voll getroffen', 'gegen üblich', 'Skills'] : ['Player', 'Hit rate', 'full hits', 'vs usual', 'Skills']).map((x) => `<th class="text-left px-1">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([i, x]) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${i}"><td class="px-1 py-0.5 whitespace-nowrap" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</td><td class="px-1 tabular-nums font-semibold">${pct(x.aoe)}</td><td class="px-1 tabular-nums">${pct(x.full / x.wv)}</td><td class="px-1 tabular-nums ${x.plus >= 0 ? 'text-emerald-300' : 'text-red-300'}">${x.plus >= 0 ? '+' : '−'}${Math.abs(x.plus * 100).toFixed(1).replace('.', DZ)}</td><td class="px-1 tabular-nums">${x.wv}</td></tr>`).join('')}</tbody></table></div></div></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Nur aktive Flächen-Skills. „Voll“ = so viele Gegner getroffen, wie der Skill höchstens trifft. „Gegen üblich“ vergleicht mit demselben Kommandanten am selben Ort (Mitte oder außen) in diesem Match, in Prozentpunkten. Spieler ab 10 Flächen-Skills.' : 'Active area skills only. “Full” = hit as many enemies as the skill can hit. “vs usual” compares with the same commander in the same place (middle or outside) in this match, in percentage points. Players from 10 area skills.'}</div>`; }
      } else if (S.tabStat === 'eff') {
        const E_ = eff(); if (!E_) body = noV6; else { const rows = E_.map((x, i) => [i, x]).filter(([, x]) => x.c > 0).sort((a, b) => (b[1].all == null ? -1 : b[1].all) - (a[1].all == null ? -1 : a[1].all)), c_ = (v, a, b) => `<td class="px-1 tabular-nums ${v == null ? 'text-slate-500' : v >= a ? 'text-emerald-300' : v >= b ? 'text-amber-300' : 'text-red-300'}">${pct(v)}</td>`; let rk = 0;
          body = `<div class="overflow-x-auto max-h-[34rem] overflow-y-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400">${(de ? ['#', 'Spieler', 'Effektivität', 'AoE-Treffer', 'Wut-Nutzung', 'Aktivität', 'Kampf-Tausch', 'Skills'] : ['#', 'Player', 'Effectiveness', 'AoE hits', 'Rage use', 'Activity', 'Exchange', 'Skills']).map((x) => `<th class="text-left px-1 py-1">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([i, x]) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${i}"><td class="px-1 tabular-nums text-slate-500">${x.all == null ? '–' : ++rk}</td><td class="px-1 py-0.5 whitespace-nowrap" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</td><td class="px-1"><div class="flex items-center gap-1.5"><b class="tabular-nums w-10">${pct(x.all)}</b><span class="hidden sm:block h-1.5 rounded bg-ink-800 w-24 overflow-hidden"><span class="block h-full" style="width:${(x.all || 0) * 100}%;background:${col(plTeam(i)).c}"></span></span></div></td>${c_(x.aoe, 0.65, 0.5)}${c_(x.use, 0.8, 0.65)}${c_(x.act, 0.95, 0.88)}${c_(x.tr, 0.5, 0.4)}<td class="px-1 tabular-nums">${x.c}</td></tr>`).join('')}</tbody></table></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Effektivität = Durchschnitt der vier Werte, ab 30 Skills. AoE-Treffer: getroffene von möglichen Gegnern. Aktivität: Zeit mit Gegner in Reichweite, in der der Marsch kämpft oder läuft. Kampf-Tausch: Kills ÷ (Kills + eigene Schwerverwundete).' : 'Effectiveness = average of the four values, from 30 skills. AoE hits: hit of possible enemies. Activity: time with an enemy in range in which the march fights or moves. Exchange: kills ÷ (kills + own severely wounded).'}</div>`; }
      } else if (S.tabStat === 'dt') {
        if (!R.dtp.length) body = noV6; else { const k0 = S.dtIn ? 5 : 1, V = R.dtp.map((r) => [r[0], r.slice(k0, k0 + 4)]).map((r) => [...r, r[1].reduce((a, b) => a + b, 0)]).filter((r) => r[2] > 0).sort((a, b) => b[2] - a[2]), T_ = [0, 1].map((a) => [0, 1, 2, 3].map((i) => V.filter((r) => plTeam(r[0]) === a).reduce((z, r) => z + r[1][i], 0)));
          body = `<div class="flex flex-wrap items-center gap-2 text-[11px] mb-2"><span class="inline-flex rounded-md border border-ink-600 overflow-hidden"><button type="button" data-alv-dtin="0" aria-pressed="${!S.dtIn}" class="alv-chip px-2 py-0.5">${de ? 'gemacht' : 'dealt'}</button><button type="button" data-alv-dtin="1" aria-pressed="${!!S.dtIn}" class="alv-chip px-2 py-0.5">${de ? 'kassiert' : 'taken'}</button></span>${DMGA.map((n, i) => `<span><span style="color:${DMGC[i]}">■</span> ${n}</span>`).join('')}</div>
            <div class="grid md:grid-cols-2 gap-3 text-xs mb-3">${[0, 1].map((a) => { const s = T_[a].reduce((x, y) => x + y, 0) || 1; return `<div><b style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</b> <span class="text-slate-400">${fmtK(s)}</span>${dmgBar(T_[a], 14)}<div class="flex flex-wrap gap-x-3 text-slate-300 tabular-nums mt-0.5">${T_[a].map((v, i) => `<span><span style="color:${DMGC[i]}">■</span> ${Math.round(100 * v / s)} %</span>`).join('')}</div></div>`; }).join('')}</div>
            <div class="overflow-x-auto max-h-[30rem] overflow-y-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1 w-1/4">${de ? 'Aufteilung' : 'Split'}</th>${DMGA.map((n) => `<th class="text-left px-1">${n}</th>`).join('')}<th class="text-left px-1">${de ? 'Gesamt' : 'Total'}</th></tr></thead><tbody>${V.map(([i, v, s]) => `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${i}"><td class="px-1 py-0.5 whitespace-nowrap" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</td><td class="px-1">${dmgBar(v)}</td>${v.map((x) => `<td class="px-1 tabular-nums whitespace-nowrap">${fmtK(x)} <span class="text-slate-500">${Math.round(100 * x / s)} %</span></td>`).join('')}<td class="px-1 tabular-nums font-semibold">${fmtK(s)}</td></tr>`).join('')}</tbody></table></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Schaden = Truppen, die der Treffer kostet (auch leicht Verwundete), deshalb höher als die Kills. Normaler Angriff geht nur auf dein Ziel, der Konter auf jeden, der dich angreift. In Rallys und Garnisonen nach Truppen aufgeteilt.' : 'Damage = troops lost to the hit (including slightly wounded), so it is higher than kills. The normal attack only hits your target, the counter hits everyone attacking you. Split by troops in rallies and garrisons.'}</div>`; }
      } else if (S.tabStat === 'buf') {
        if (!R.dtp.length) body = noV6; else { const B_ = buffs().map((x, i) => [i, x]), tb = (k, n, ti, cl) => { const L_ = B_.filter(([, x]) => x[k] > 0).sort((a, b) => b[1][k] - a[1][k]).slice(0, 25); return `<div class="overflow-x-auto"><div class="font-semibold mb-1 ${cl}">${ti}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">${de ? 'Zeit' : 'Time'}</th><th class="text-left px-1">${de ? 'Märsche' : 'Marches'}</th><th class="text-left px-1">${de ? 'vor allem mit' : 'mostly with'}</th></tr></thead><tbody>${L_.map(([i, x]) => { const j = k === 'b' ? 0 : 1, h = [...x.h.entries()].sort((a, b) => b[1][j] - a[1][j])[0]; return `<tr class="border-t border-ink-800 cursor-pointer hover:bg-ink-900/60" data-alv-cardp="${i}"><td class="px-1 py-0.5 whitespace-nowrap" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</td><td class="px-1 tabular-nums">${Math.round(x[k] / 60)} ${de ? 'Min.' : 'min'}</td><td class="px-1 tabular-nums">${x[n].size}</td><td class="px-1 whitespace-nowrap">${h ? esc(heroName(h[0])) : '–'}</td></tr>`; }).join('')}</tbody></table></div>`; };
          body = `<div class="grid md:grid-cols-2 gap-3 text-xs">${tb('b', 'bn', '🤝 ' + (de ? 'Beste Buffer (eigene Märsche gestärkt)' : 'Best buffers (own marches)'), 'text-emerald-300')}${tb('d', 'dn', '🕸 ' + (de ? 'Beste Debuffer (Gegner geschwächt)' : 'Best debuffers (enemies)'), 'text-red-300')}</div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Zeit = Wirkdauer über alle betroffenen Märsche zusammen (5 Märsche je 10 Sekunden = 50 Sekunden). Effekte auf den eigenen Marsch zählen nicht. Welche Buffs ein Marsch gerade hat: Marsch auf der Karte anklicken.' : 'Time = effect duration added up over all affected marches. Effects on the own march do not count. To see a march’s current buffs, click it on the map.'}</div>`; }
      } else if (S.tabStat === 'best') {
        const L_ = R.m.map((m, i) => [m, i]).filter(([m]) => m.dg && m.dg[0] > 0).sort((a, b) => mKS(b[0])[0] - mKS(a[0])[0]).slice(0, 25);
        body = `<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left px-1">#</th><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">${de ? 'Kommandanten' : 'Commanders'}</th><th class="text-left px-1">${de ? 'Truppen' : 'Troops'}</th><th class="text-left px-1">Kills ≈</th><th class="text-left px-1">${de ? 'Verwundete ≈' : 'Wounded ≈'}</th><th class="text-left px-1">Trade</th><th class="text-left px-1">${de ? 'Dauer' : 'Time'}</th><th class="text-left px-1">${de ? 'Ende' : 'End'}</th></tr></thead><tbody>
          ${L_.map(([m, i], k) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-mj="${i}"><td class="px-1 py-0.5 text-slate-500">${k + 1}</td><td class="px-1" style="color:${col(m.a).l}">${m.mem ? '🔺 ' : ''}${esc(plName(m.p))}${m.mem ? ` +${m.mem.length - 1}` : ''}</td><td class="px-1">${esc(heroName(m.h[0]))}${m.h[1] ? ' + ' + esc(heroName(m.h[1])) : ''}</td><td class="px-1">${TICON[troopCat(m.tt)] || ''} ${fmtK(m.mx)}</td><td class="px-1 tabular-nums">${fmtK(mKS(m)[0])}</td><td class="px-1 tabular-nums">${fmtK(mKS(m)[1])}</td><td class="px-1 tabular-nums font-semibold ${tradeCls(mKS(m))}">${tradeTxt(mKS(m))}</td><td class="px-1 tabular-nums">${mmss((m.e - m.s) / 10)}</td><td class="px-1">${m.d ? '☠' : '↩'}</td></tr>`).join('')}</tbody></table></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Die 25 Märsche mit den meisten Kills (aus dem Schaden berechnet, 🔺 = Rally). Klick = hinspringen und dem Marsch folgen.' : 'Top 25 marches by damage dealt. Click = jump and follow.'}</div>`;
      } else if (S.tabStat === 'aoe') {
        const H = new Map(), P_ = new Map();
        for (const m of R.m) { if (!m.ae || !m.ae[0]) continue; for (const [M_, k] of [[H, m.h[0]], [P_, m.p]]) { const x = M_.get(k) || { n: 0, hits: 0, aoe: 0, sum: 0, max: 0, a: m.a }; x.n++; x.hits += m.ae[0]; x.aoe += m.ae[1]; x.sum += m.ae[2]; x.max = Math.max(x.max, m.ae[3]); M_.set(k, x); } }
        const tb = (M_, nm, min) => [...M_.entries()].filter(([, x]) => x.hits >= min).sort((a, b) => b[1].sum / b[1].hits - a[1].sum / a[1].hits).slice(0, 15).map(([k, x]) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5" style="color:${col(x.a).l}">${esc(nm(k))}</td><td class="px-1 tabular-nums">${(x.sum / x.hits).toFixed(2).replace('.', DZ)}</td><td class="px-1 tabular-nums">${Math.round((x.aoe / x.hits) * 100)} %</td><td class="px-1 tabular-nums">${x.max}</td><td class="px-1 tabular-nums text-slate-500">${x.hits}</td></tr>`).join('');
        const th = `<thead><tr class="text-slate-400"><th class="text-left px-1"></th><th class="text-left px-1">${de ? 'Ø Ziele' : 'Ø targets'}</th><th class="text-left px-1">${de ? '3+ Ziele' : '3+ targets'}</th><th class="text-left px-1">Max</th><th class="text-left px-1">${de ? 'Treffer' : 'Hits'}</th></tr></thead>`;
        body = `<div class="grid md:grid-cols-2 gap-3 text-xs"><div><div class="font-semibold mb-1">${de ? 'Je Haupt-Kommandant' : 'Per main commander'}</div><table class="w-full">${th}<tbody>${tb(H, heroName, 40)}</tbody></table></div><div><div class="font-semibold mb-1">${de ? 'Je Spieler' : 'Per player'}</div><table class="w-full">${th}<tbody>${tb(P_, plName, 40)}</tbody></table></div></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Gezählt werden Schadens-Ticks: Wie viele Gegner trifft ein Marsch gleichzeitig? „3+ Ziele“ = Anteil der Treffer mit mindestens 3 Zielen (gute AoE-Nutzung).' : 'Damage ticks: how many enemies a march hits at once.'}</div>`;
        if (R.skd.length) body += `<div class="font-semibold text-xs mt-3 mb-1">✨ ${de ? 'Skill-Wirkung je Kommandant (ganzes Match)' : 'Skill impact per commander (whole match)'}</div><div class="grid md:grid-cols-2 gap-3 text-xs">${[0, 1].map((a) => { const L_ = R.skd.filter((x) => x[0] === a && x[2] >= 15).sort((x, y) => y[4] - x[4]), sum = L_.reduce((z, x) => z + x[4], 0) || 1; return `<table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1" style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</th><th class="text-left px-1">${de ? 'Skill-Treffer' : 'Skill hits'}</th><th class="text-left px-1">${de ? 'Ø Ziele' : 'Ø targets'}</th><th class="text-left px-1">Max</th><th class="text-left px-1">${de ? 'Anteil am Schaden' : 'Share of damage'}</th></tr></thead><tbody>${L_.slice(0, 14).map((x) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5">${esc(heroName(x[1]))}</td><td class="px-1 tabular-nums">${fmtN(x[2])}</td><td class="px-1 tabular-nums ${x[3] / x[2] >= 1.8 ? 'text-emerald-300 font-semibold' : ''}">${(x[3] / x[2]).toFixed(2).replace('.', DZ)}</td><td class="px-1 tabular-nums">${x[5]}</td><td class="px-1 tabular-nums">${Math.round(100 * x[4] / sum)} %</td></tr>`).join('')}</tbody></table>`; }).join('')}</div>`;
      } else if (S.tabStat === 'gat') {
        const G = gatherSessions();
        const rows = G.map((L_, pi) => { if (!L_.length) return null; const amt = L_.reduce((s_, x) => s_ + x.amt, 0), act = L_.reduce((s_, x) => s_ + (x.t1 - x.t0), 0), tr = L_.slice(1), gap = tr.length ? tr.reduce((s_, x) => s_ + x.gap, 0) / tr.length : 0, det = tr.reduce((s_, x) => s_ + x.det, 0), opt = tr.length ? tr.filter((x) => x.better < 0).length / tr.length : 1; return [pi, L_.length, amt, act ? amt / (act / 600) : 0, gap, det, opt]; }).filter(Boolean).sort((a, b) => b[2] - a[2]);
        const left = (() => { const n = [0, 0, 0, 0], v = [0, 0, 0, 0], g_ = [0, 0, 0, 0]; R.rs.forEach((r) => { if (r[3] <= t) { n[r[0]]++; v[r[0]] += r[5]; } }); for (const g of R.gat) if (g[4] === 1 && g[0] <= t) g_[R.rs[g[1]][0]] += g[3]; const V = v[1] + v[2] + v[3], G_ = g_[1] + g_[2] + g_[3]; if (!V) return ''; return `<div class="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs mb-2"><b class="text-amber-200">🌾 ${de ? 'Liegengelassen' : 'Left on the map'}: ${fmtN(V - G_)} ${de ? 'Punkte' : 'points'}</b> <span class="text-slate-300">(${de ? 'erschienen' : 'spawned'} ${fmtN(V)}, ${de ? 'gesammelt' : 'gathered'} ${fmtN(G_)} = ${Math.round(100 * G_ / V)} %)</span><div class="text-slate-400 mt-0.5">${[1, 2, 3].map((k) => `${de ? 'Stufe' : 'Level'} ${k}: ${n[k]} ${de ? 'Felder' : 'spots'}, ${fmtN(g_[k])} / ${fmtN(v[k])}`).join(' · ')} · ${de ? '1 Proviant = 1 Siegpunkt, wenn er abgegeben wird. Die Tabelle unten zeigt das ganze Match.' : '1 provision = 1 point once delivered. The table below covers the whole match.'}</div></div>`; })();
        body = left + (rows.length ? `<table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Sammler' : 'Gatherer'}</th><th class="text-left px-1">${de ? 'Punkte' : 'Spots'}</th><th class="text-left px-1">${de ? 'Gesammelt' : 'Gathered'}</th><th class="text-left px-1">${de ? 'pro Min. sammeln' : 'per gather min'}</th><th class="text-left px-1">${de ? 'Ø Laufzeit dazwischen' : 'Ø travel between'}</th><th class="text-left px-1">${de ? 'Umweg gesamt' : 'Total detour'}</th><th class="text-left px-1">${de ? 'beste Wahl' : 'best choice'}</th></tr></thead><tbody>
          ${rows.map((r) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-groute="${r[0]}"><td class="px-1 py-0.5" style="color:${col(plTeam(r[0])).l}">${esc(plName(r[0]))}</td><td class="px-1 tabular-nums">${r[1]}</td><td class="px-1 tabular-nums">${fmtN(r[2])}</td><td class="px-1 tabular-nums">${r[3].toFixed(1).replace('.', DZ)}</td><td class="px-1 tabular-nums">${mmss(r[4] / 10)}</td><td class="px-1 tabular-nums ${r[5] > 300 ? 'text-red-300' : ''}">${mmss(r[5] / 10)}</td><td class="px-1 tabular-nums ${r[6] >= 0.8 ? 'text-emerald-300' : r[6] >= 0.5 ? 'text-amber-300' : 'text-red-300'}">${Math.round(r[6] * 100)} %</td></tr>`).join('')}</tbody></table>
          <div class="text-[10px] text-slate-500 mt-1">${de ? 'Klick auf einen Sammler = seine Route auf der Karte (nummeriert). Rote Nummer = es gab einen näheren freien Punkt (grün gestrichelt). Umweg = zusätzliche Laufzeit gegenüber dem nächsten freien Punkt (mit seinem Marsch-Tempo).' : 'Click a gatherer = route on the map. Red number = a closer free spot existed (green dashed).'}</div>` : `<div class="text-xs text-slate-400">${de ? 'Keine Sammel-Daten (Replay neu hochladen).' : 'No gathering data.'}</div>`);
      } else if (S.tabStat === 'speed') {
        const rows = R.pl.map((p, i) => { const ms = R.m.filter((m) => m.p === i && !m.rb && m.v); if (!ms.length) return null; const pv = ms.map((m) => m.v).sort((a, b) => a - b), med = pv[Math.floor(pv.length / 2)]; const meas = ms.map(mSpeed).filter((v) => v > 0).sort((a, b) => a - b); return [i, p[2], ms.length, med, meas.length ? meas[Math.floor(meas.length / 2)] : 0, pv[0], pv[pv.length - 1]]; }).filter(Boolean).sort((a, b) => a[3] - b[3]);
        const all_ = rows.map((r) => r[3]).sort((a, b) => a - b), mid = all_.length ? all_[Math.floor(all_.length / 2)] : 0;
        body = `<table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th><th class="text-left px-1">${de ? 'Märsche' : 'Marches'}</th><th class="text-left px-1">${de ? 'Tempo (Median)' : 'Speed (median)'}</th><th class="text-left px-1">${de ? 'gemessen' : 'measured'}</th><th class="text-left px-1">${de ? 'langsamster / schnellster' : 'slowest / fastest'}</th></tr></thead><tbody>
          ${rows.map((r) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-only="${r[0]}"><td class="px-1 py-0.5" style="color:${col(r[1]).l}">${esc(plName(r[0]))}</td><td class="px-1 tabular-nums">${r[2]}</td><td class="px-1 tabular-nums ${r[3] < mid * 0.92 ? 'text-red-300' : ''}">${r[3].toFixed(2).replace('.', DZ)}</td><td class="px-1 tabular-nums">${r[4] ? r[4].toFixed(2) : '–'}</td><td class="px-1 tabular-nums text-slate-400">${r[5].toFixed(2).replace('.', DZ)} / ${r[6].toFixed(2).replace('.', DZ)}</td></tr>`).join('')}</tbody></table>
          <div class="text-[10px] text-slate-500 mt-1">${de ? `Felder pro Sekunde (Rückmärsche nach Niederlage nicht gezählt). Rot = über 8 % langsamer als der Durchschnitt (${mid.toFixed(2).replace('.', DZ)}). „gemessen“ = wirklich gelaufenes Tempo inkl. Stehen im Weg. Die Zahl im Spiel kann ich umrechnen, sobald ich eine Tempo-Anzeige aus dem Spiel habe.` : 'Tiles per second (returns after defeat excluded). Red = over 8 % slower than average.'}</div>`;
      } else if (S.tabStat === 'cmd') {
        const Q = new Map(); for (const m of R.m) { if (m.rb || !m.h[0]) continue; const k = m.a + '|' + m.h[0] + '|' + m.h[1], x = Q.get(k) || { a: m.a, h: m.h, n: 0, d: 0, k: 0, s: 0, l: 0 }, z = mKS(m); x.n++; if (m.d) x.d++; x.k += z[0]; x.s += z[1]; x.l += m.e - m.s; Q.set(k, x); }
        const top = (a) => [...Q.values()].filter((p) => p.a === a && p.n >= 3).sort((x, y) => y.k - x.k).slice(0, 15);
        body = `<div class="grid lg:grid-cols-2 gap-3 text-xs">${[0, 1].map((a) => `<div class="overflow-x-auto"><div class="font-semibold mb-1" style="color:${COL[a].l}">${esc(R.al[a] ? R.al[a].tag : '')}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Paar' : 'Pair'}</th><th class="text-left px-1">${de ? 'Märsche' : 'Marches'}</th><th class="text-left px-1">Kills ≈</th><th class="text-left px-1">${de ? 'je Marsch' : 'per march'}</th><th class="text-left px-1">Trade</th><th class="text-left px-1">${de ? 'verloren' : 'lost'}</th><th class="text-left px-1">${de ? 'Ø Dauer' : 'Avg time'}</th></tr></thead><tbody>${top(a).map((p) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5">${esc(heroName(p.h[0]))}${p.h[1] ? ' + ' + esc(heroName(p.h[1])) : ''}</td><td class="px-1 tabular-nums">${p.n}</td><td class="px-1 tabular-nums">${fmtK(p.k)}</td><td class="px-1 tabular-nums">${fmtK(p.k / p.n)}</td><td class="px-1 tabular-nums font-semibold ${tradeCls([p.k, p.s])}">${tradeTxt([p.k, p.s])}</td><td class="px-1 tabular-nums">${Math.round(100 * p.d / p.n)} %</td><td class="px-1 tabular-nums">${mmss(p.l / p.n / 10)}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Ohne Rückmärsche, ab 3 Märschen. Bei Rallys zählt das Paar des Leaders.' : 'Without returns, from 3 marches. Rallies count for the leader’s pair.'}</div>`;
      } else if (S.tabStat === 'idle') {
        calcIdle(); const L_ = []; for (const [m, segs] of idleSeg) for (const [a, b] of segs) if (a + 600 <= t) L_.push([m, a, Math.min(b, t)]);
        const per = new Map(); for (const [m, a, b] of L_) { const x = per.get(m.p) || { n: 0, s: 0 }; x.n++; x.s += b - a; per.set(m.p, x); }
        const rows = [...per.entries()].sort((a, b) => b[1].s - a[1].s);
        body = rows.length ? `<table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left py-1 px-1.5">${de ? 'Spieler' : 'Player'}</th><th class="text-left py-1 px-1.5">${de ? 'Zeit untätig' : 'Idle time'}</th><th class="text-left py-1 px-1.5">${de ? 'Phasen ≥ 60 s' : 'Spells ≥ 60 s'}</th></tr></thead><tbody>${rows.map(([p, x]) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-only="${p}"><td class="py-1 px-1.5" style="color:${col(plTeam(p)).l}">${esc(plName(p))}</td><td class="py-1 px-1.5 tabular-nums">${mmss(x.s / 10)}</td><td class="py-1 px-1.5 tabular-nums">${x.n}</td></tr>`).join('')}</tbody></table><div class="text-[10px] text-slate-500 mt-1">${de ? 'Untätig = Marsch steht ≥ 60 s und kämpft nicht, sammelt nicht und steht nicht an einem eigenen Gebäude (Garnison). Bis zur aktuellen Replay-Zeit.' : 'Idle = march stands ≥ 60 s without fighting, gathering or garrisoning. Up to the current replay time.'}</div>` : `<div class="text-xs text-slate-400">${de ? 'Bis jetzt niemand untätig.' : 'Nobody idle so far.'}</div>`;
      } else if (S.tabStat === 'plan') {
        const rows = [];
        for (const [pi, P] of planOf) {
          let inP = 0, tot = 0; const cnt = [0, 0, 0, 0, 0, 0];
          for (const m of R.m) { if (m.p !== pi || m.s > t) continue; for (let tt = Math.max(m.s, ph1); tt <= Math.min(m.e, t); tt += 100) { const p = mPos(m, tt); if (!p) continue; const z = zoneAt(p[0], p[1]); cnt[z]++; tot++; if (P.lanes.includes(z === 0 ? 3 : z)) inP++; } }
          const main = cnt.indexOf(Math.max(...cnt)); rows.push([pi, P, tot ? inP / tot : null, tot ? (main === 0 ? (de ? 'Mitte' : 'Mid') : ZN[main]) : '–']);
        }
        rows.sort((a, b) => (a[2] == null ? 2 : a[2]) - (b[2] == null ? 2 : b[2]));
        body = rows.length ? `<table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left py-1 px-1.5">${de ? 'Spieler' : 'Player'}</th><th class="text-left py-1 px-1.5">Team</th><th class="text-left py-1 px-1.5">${de ? 'Plan-Lane' : 'Plan lane'}</th><th class="text-left py-1 px-1.5">${de ? 'meist in' : 'mostly in'}</th><th class="text-left py-1 px-1.5">${de ? 'Zeit in Plan-Lane' : 'Time in plan lane'}</th><th class="text-left py-1 px-1.5">TP</th></tr></thead><tbody>${rows.map(([pi, P, q, main]) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-only="${pi}"><td class="py-1 px-1.5" style="color:${col(plTeam(pi)).l}">${esc(plName(pi))}</td><td class="py-1 px-1.5">${esc(P.team || '–')}</td><td class="py-1 px-1.5">${P.lanes.map((z) => ZN[z]).join(', ') || '–'}</td><td class="py-1 px-1.5">${esc(main)}</td><td class="py-1 px-1.5 tabular-nums ${q == null ? 'text-slate-500' : q >= 0.7 ? 'text-emerald-300' : q >= 0.4 ? 'text-amber-300' : 'text-red-300'}">${q == null ? '–' : Math.round(q * 100) + ' %'}</td><td class="py-1 px-1.5">${esc(P.slot || '–')}</td></tr>`).join('')}</tbody></table><div class="text-[10px] text-slate-500 mt-1">${de ? 'Aus deinem Plan (Teams → Lanes). Gezählt ab Phase 1 bis zur aktuellen Replay-Zeit, alle 10 s je Marsch. Mitte-Kasten zählt als Lane M.' : 'From your plan (teams → lanes). Counted from phase 1 to the current replay time.'}</div>` : `<div class="text-xs text-slate-400">${de ? 'Hier entstehen keine Daten, weil dein Plan für dieses Kingdom leer ist (oder die Namen nicht passen). Trage Spieler, Teams und Lanes unter „Plan“ ein, dann vergleicht dieser Reiter Plan und Wirklichkeit.' : 'No plan players matched.'}</div>`;
      }
      el.innerHTML = `<div class="rounded-xl border border-ink-700 bg-ink-900/40 p-2 sm:p-3"><div class="mb-2 space-y-1">${GRP.map(([gn, tabs]) => `<div class="flex flex-wrap items-center gap-1"><span class="text-[10px] uppercase tracking-wide text-slate-500 w-16 shrink-0">${gn}</span>${tabs.map(([k, l]) => `<button type="button" data-alv-st="${k}" aria-pressed="${S.tabStat === k}" class="alv-chip px-2.5 py-1 rounded-md border border-ink-600 text-xs">${l}</button>`).join('')}</div>`).join('')}</div>
        ${LIVE.includes(S.tabStat) ? `<div class="flex flex-wrap items-center gap-1.5 mb-2 text-[11px]"><span class="inline-flex rounded-md border border-ink-600 overflow-hidden"><button type="button" data-alv-full="0" aria-pressed="${!S.full}" class="alv-chip px-2 py-0.5">⏱ ${de ? 'Live bis jetzt' : 'Live so far'}</button><button type="button" data-alv-full="1" aria-pressed="${!!S.full}" class="alv-chip px-2 py-0.5">🏁 ${de ? 'Ganzes Match' : 'Whole match'}</button></span>${!S.full && early ? `<span class="text-amber-200">${de ? 'Noch kein Kampf – hier steht solange das ganze Match.' : 'No fighting yet – showing the whole match until then.'}</span>` : !S.full ? `<span class="text-slate-500">${de ? 'Stand' : 'At'} ${mmss((clockEnd - S.t) / 10)}</span>` : ''}</div>` : `<div class="text-[11px] text-slate-500 mb-2">🏁 ${de ? 'Zeigt das ganze Match' : 'Shows the whole match'}</div>`}<div class="overflow-x-auto">${body}</div></div>`;
      if (S.tabStat === 'src') drawSrc(); if (S.tabStat === 'en') drawEn();
      if (S.tabStat === 'bld') drawGantt();
    }
    function drawSrc() {
      const c = host.querySelector('[data-alv-src]'); if (!c || !R.scs.length) return; const r = c.getBoundingClientRect(); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const w = r.width, h = r.height; let mx = 1; for (const s of R.scs) mx = Math.max(mx, s[2], s[3], s[4]);
      const dash = [[], [6, 4], [2, 3]];
      for (const a of [0, 1]) for (const k of [0, 1, 2]) { g.strokeStyle = a ? '#ef4444' : '#3b82f6'; g.setLineDash(dash[[1, 0, 2][k]]); g.lineWidth = 1.5; g.beginPath(); let f = true; for (const s of R.scs) { if (s[1] !== a) continue; const xx = 4 + (s[0] / dur) * (w - 8), yy = h - 4 - (s[2 + k] / mx) * (h - 10); if (f) { g.moveTo(xx, yy); f = false; } else g.lineTo(xx, yy); } g.stroke(); }
      g.setLineDash([]); g.fillStyle = '#fde68a'; g.fillRect(4 + (S.t / dur) * (w - 8) - 1, 0, 2, h);
    }
    // ---- Bedienung
    const press = () => {
      if (S.pl >= 0 && S.pl !== S._lp) S.cardP = S.pl; S._lp = S.pl;
      host.querySelectorAll('[data-alv-o]').forEach((b) => b.setAttribute('aria-pressed', String(!!O[b.dataset.alvO])));
      host.querySelectorAll('[data-alv-set]').forEach((b) => { const [k, v] = b.dataset.alvSet.split(':'); b.setAttribute('aria-pressed', String(String(O[k]) === v)); }); host.querySelectorAll('[data-alv-dw]').forEach((b) => b.setAttribute('aria-pressed', String(!!S[b.dataset.alvDw]))); host.querySelectorAll('[data-alv-menubtn]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.menu)));
      host.querySelectorAll('[data-alv-ln]').forEach((b) => b.setAttribute('aria-pressed', String(O.ln === b.dataset.alvLn)));
      host.querySelectorAll('[data-alv-spd]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.alvSpd === S.spd)));
      host.querySelectorAll('[data-alv-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alvCat === S.cat)));
      host.querySelectorAll('[data-alv-dir]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.dir))); host.querySelectorAll('[data-alv-voice]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.voice))); cv.style.touchAction = S.view.k > 1.01 || S.kino ? 'none' : 'pan-y';
      $('[data-alv-play]').textContent = S.play ? '⏸ Pause' : '▶ Play';
      host.querySelectorAll('[data-alv-team]').forEach((x) => { x.value = String(S.team); }); host.querySelectorAll('[data-alv-pl]').forEach((x) => { x.value = String(S.pl); });
      const uf = $('[data-alv-unfocus]'); uf.classList.toggle('hidden', S.pl < 0); if (S.pl >= 0) uf.textContent = '✕ ' + (de ? 'Fokus: ' : 'Focus: ') + plName(S.pl);
      $('[data-alv-unfollow]').classList.toggle('hidden', !S.follow); $('[data-alv-follow-ark]').classList.toggle('hidden', !!S.follow || !ark.length);
    };
    const seek = (t) => { if (S.film) { S.film = null; S.play = false; if (S.rec) stopRec(); press(); } if (S.dir) { S.cam = null; dirT = null; } S.t = Math.max(0, Math.min(dur, t)); S.lastT = null; draw(0); };
    let raf = 0;
    function loop(now) {
      raf = 0; if (!host.isConnected) { if (!S.rec) { S.play = false; press(); } return; }
      const dt = S.lastNow ? Math.min(0.25, (now - S.lastNow) / 1000) : 0; S.lastNow = now;
      if (S.film) stepFilm(dt); else if (S.play) { S.t += dt * 10 * S.spd; if (S.t >= dur) { S.t = dur; S.play = false; press(); } if (S.rec && S.t >= S.rec.end) stopRec(); }
      if (O.q === 'auto' && S.play && dt > 0 && dt < 0.2) { S.ema = (S.ema || 0.017) * 0.97 + dt * 0.03; if (S.ema > 0.03 && (S.ql || 0) < 2 && now - (S.qlAt || 0) > 4000) { if (S.qlAt) { S.ql = (S.ql || 0) + 1; S.ema = 0.017; fit(); } S.qlAt = now; } }
      voice(S.t); draw(dt);
      if (S.play || S.film || (S.flash && nowMs() < S.flash[2])) raf = requestAnimationFrame(loop); else S.lastNow = 0;
    }
    const toggleDir = () => { S.dir = !S.dir; S.follow = null; S.cam = null; dirT = null; if (!S.dir) { S.view = { k: 1, x: 0, y: 0 }; fitView(); } press(); draw(0); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const flashAt = (x, y) => { S.flash = [x, y, nowMs() + 5000]; kick(); };
    const jumpHL = (dir) => { const L_ = allHL(); const h = dir > 0 ? L_.find((x) => x.t - 30 > S.t + 1) : [...L_].reverse().find((x) => x.t - 30 < S.t - 1); if (!h) return; seek(Math.max(0, h.t - 30)); if (h.x != null) flashAt(h.x, h.y); };
    async function addHL(kind) {
      const ti = prompt(kind === 'all' ? (de ? 'Titel für das Highlight (für alle sichtbar):' : 'Highlight title (visible to everyone):') : (de ? 'Titel für deinen Favoriten:' : 'Title for your favourite:'), mmss((clockEnd - S.t) / 10));
      if (ti == null) return; const h = { t: Math.round(S.t), ti: String(ti).slice(0, 80) };
      if (kind === 'all') { S.marks.hl = ownHL().concat([h]).sort((a, b) => a.t - b.t); buildMarks(); statKey = ''; if (CTX.saveMarks) { const err = await CTX.saveMarks(S.marks); if (err) alert(err); } }
      else { FAV = FAV.concat([h]).sort((a, b) => a.t - b.t); try { localStorage.setItem(favKey, JSON.stringify(FAV)); } catch (e) { /* egal */ } buildMarks(); statKey = ''; }
      draw(0); if (S.tabStat === 'hl') stats();
    }
    async function editHL(kind, i, del) {
      const L_ = kind === 'all' ? ownHL().slice() : FAV.slice(); if (!L_[i]) return;
      if (del) { if (!confirm(de ? 'Löschen?' : 'Delete?')) return; L_.splice(i, 1); } else { const ti = prompt(de ? 'Neuer Titel:' : 'New title:', L_[i].ti || ''); if (ti == null) return; L_[i] = Object.assign({}, L_[i], { ti: String(ti).slice(0, 80) }); }
      if (kind === 'all') { S.marks.hl = L_; buildMarks(); if (CTX.saveMarks) { const err = await CTX.saveMarks(S.marks); if (err) alert(err); } }
      else { FAV = L_; try { localStorage.setItem(favKey, JSON.stringify(FAV)); } catch (e) { /* egal */ } buildMarks(); }
      statKey = ''; stats(); draw(0);
    }
    async function saveMark(key, v) {
      if (v === 'x') delete S.marks.tp[key]; else S.marks.tp[key] = +v;
      { const pop = $('[data-alv-pop]'); if (!pop.classList.contains('hidden')) { const [pp, tt] = key.split('_').map(Number); pop.innerHTML = popHtml(pp, tps.find((x) => x[2] === pp && x[0] === tt)); } }
      S.lastSel = '#'; ticker(true); draw(0);
      if (CTX.saveMarks) { const err = await CTX.saveMarks(S.marks); if (err) alert(err); }
    }
    // Clip-Aufnahme
    function recOpen(name, end) {
      const st = $('[data-alv-cst]'); if (!window.MediaRecorder || !cv.captureStream) { st.textContent = de ? 'Dieser Browser kann keine Videos aufnehmen (Chrome/Edge nutzen).' : 'This browser cannot record video (use Chrome/Edge).'; return false; }
      const stream = cv.captureStream(30); const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x)) || '';
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8e6 } : undefined), chunks = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => { const b = new Blob(chunks, { type: 'video/webm' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); st.textContent = de ? '✓ Video gespeichert (Downloads).' : '✓ Video saved (downloads).'; };
      S.rec = { rec, end }; rec.start(250); st.textContent = de ? '⏺ Nehme auf … (Tab offen lassen)' : '⏺ Recording … (keep this tab open)'; return true;
    }
    function startRec() {
      const st = $('[data-alv-cst]'); const s0 = String($('[data-alv-cs]').value || '').trim(), len = Math.max(5, Math.min(900, +$('[data-alv-cl]').value || 90)), v = +$('[data-alv-cv]').value || 2;
      const mm = /^(\d{1,2}):(\d{2})$/.exec(s0); const tS = mm ? Math.max(0, clockEnd - (+mm[1] * 60 + +mm[2]) * 10) : S.t;
      if (!window.MediaRecorder || !cv.captureStream) { st.textContent = de ? 'Dieser Browser kann keine Videos aufnehmen (Chrome/Edge nutzen).' : 'This browser cannot record video (use Chrome/Edge).'; return; }
      recOpen(`AoO_${R.al.map((x) => x.tag).join('_vs_')}_${mmss((clockEnd - tS) / 10).replace(':', '-')}.webm`, Math.min(dur, tS + len * 10));
      S.t = tS; S.spd = v; S.play = true; press(); st.textContent = (de ? '⏺ Nehme auf … ' : '⏺ Recording … ') + Math.round((len / v)) + ' s'; kick();
    }
    function stopRec() { if (!S.rec) return; const r = S.rec; S.rec = null; S.play = false; press(); try { r.rec.stop(); } catch (e) { /* egal */ } }
    host.addEventListener('click', (e) => {
      const g = (s) => e.target.closest(s); let b;
      if ((b = g('[data-alv-menubtn]'))) { menu(); if (S.menu && !S.kino) $('.alv-mapwrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if ((b = g('[data-alv-dw]'))) { drawer(b.dataset.alvDw); return; }
      if ((b = g('[data-alv-pre]'))) { Object.assign(O, PRE[b.dataset.alvPre].o); saveO(); if (O.idle) calcIdle(); press(); draw(0); return; }
      if ((b = g('[data-alv-set]'))) { const [k, v] = b.dataset.alvSet.split(':'); O[k] = k === 'ln' || k === 'q' ? v : +v; saveO(); if (k === 'q') S.ql = 0; press(); fit(); draw(0); return; }
      if ((b = g('[data-alv-dtin]'))) { S.dtIn = b.dataset.alvDtin === '1'; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-calcteam]'))) { S.calc = calcFrom(S.t, +b.dataset.alvCalcteam); S.calcOwn = true; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-mjt]'))) { const [i, t_] = b.dataset.alvMjt.split('|').map(Number), m = R.m[i]; if (m) { S.dir = false; S.sel = { m }; S.lastSel = '#'; S.follow = { m }; press(); seek(Math.max(m.s, t_ + 30)); cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
      if ((b = g('[data-alv-full]'))) { S.full = b.dataset.alvFull === '1'; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-film]'))) { startFilm(false); return; }
      if ((b = g('[data-alv-filmrec]'))) { if (!S.rec) startFilm(true); return; }
      if ((b = g('[data-alv-kino]'))) { const on = !S.kino; if (!on) endFilm(); kino(on); if (on) { S.dir = true; S.cam = null; dirT = null; S.play = true; press(); kick(); wake(); } return; }
      if ((b = g('[data-alv-dir]'))) { toggleDir(); return; }
      if ((b = g('[data-alv-voice]'))) { S.voice = !S.voice; voiceT = null; if (!S.voice) hush(); else if (!window.speechSynthesis) { S.voice = false; alert(de ? 'Dieser Browser hat keine Sprachausgabe.' : 'This browser has no speech output.'); } press(); return; }
      if ((b = g('[data-alv-zoom]'))) { const z = +b.dataset.alvZoom; S.dir = false; if (!z) { S.view = { k: 1, x: 0, y: 0 }; S.follow = null; } else zoomAt(cw / 2, chh / 2, S.view.k * (z > 0 ? 1.5 : 1 / 1.5)); fitView(); press(); draw(0); return; }
      if ((b = g('[data-alv-ryj]'))) { const r = R.ry[+b.dataset.alvRyj], m = r[5] >= 0 ? R.m[r[5]] : null; S.dir = false; if (m) { S.sel = { m }; S.lastSel = '#'; S.follow = { m }; } press(); seek(Math.max(0, (r[1] >= 0 ? r[1] : r[0]) - 20)); flashAt(r[8], r[9]); cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if ((b = g('[data-alv-cardp]'))) { S.cardP = +b.dataset.alvCardp; S.tabStat = 'card'; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-play]'))) { if (S.film) { endFilm(); return; } if (S.t >= dur) S.t = 0; S.play = !S.play; S.lastT = null; press(); kick(); return; }
      if ((b = g('[data-alv-spd]'))) { S.spd = +b.dataset.alvSpd; press(); return; }
      if ((b = g('[data-alv-step]'))) { S.play = false; press(); seek(S.t + +b.dataset.alvStep); return; }
      if ((b = g('[data-alv-hl]'))) { jumpHL(+b.dataset.alvHl); return; }
      if ((b = g('[data-alv-o]'))) { const k = b.dataset.alvO; O[k] = !O[k]; if (k === 'focus' && O.focus && S.pl < 0 && S.sel && S.sel.m) S.pl = S.sel.m.p; if (k === 'focus' && !O.focus) S.pl = -1; saveO(); press(); if (k === 'idle' && O.idle) calcIdle(); statKey = ''; draw(0); return; }
      if ((b = g('[data-alv-unfocus]'))) { S.pl = -1; O.focus = false; saveO(); press(); statKey = ''; draw(0); return; }
      if ((b = g('[data-alv-addhl]'))) { addHL(b.dataset.alvAddhl); return; }
      if ((b = g('[data-alv-hle]'))) { const [k, i, x] = b.dataset.alvHle.split('|'); editHL(k, +i, x === 'd'); return; }
      if ((b = g('[data-alv-hlj]'))) { seek(Math.max(0, +b.dataset.alvHlj - 30)); return; }
      if ((b = g('[data-alv-follow]'))) { const m = S.sel && S.sel.m; if (m) { S.follow = { m }; press(); kick(); draw(0); } return; }
      if ((b = g('[data-alv-follow-ark]'))) { S.follow = 'ark'; press(); kick(); draw(0); return; }
      if ((b = g('[data-alv-unfollow]'))) { S.follow = null; press(); return; }
      if ((b = g('[data-alv-groute]'))) { S.pl = +b.dataset.alvGroute; O.groute = true; O.rs = true; saveO(); press(); draw(0); host.querySelector('[data-alv-map]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if ((b = g('[data-alv-popx]'))) { $('[data-alv-pop]').classList.add('hidden'); return; }
      if ((b = g('[data-alv-mj]'))) { const m = R.m[+b.dataset.alvMj]; if (m) { S.sel = { m }; S.lastSel = '#'; S.follow = { m }; press(); seek(Math.max(0, m.s - 20)); } return; }
      if ((b = g('[data-alv-ln]'))) { O.ln = b.dataset.alvLn; saveO(); press(); draw(0); return; }
      if ((b = g('[data-alv-cat]'))) { S.cat = b.dataset.alvCat; press(); draw(0); return; }
      if ((b = g('[data-alv-st]'))) { S.tabStat = b.dataset.alvSt; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-sort]'))) { const k = +b.dataset.alvSort; S.sort = S.sort[0] === k ? [k, -S.sort[1]] : [k, -1]; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-mk]'))) { saveMark(b.dataset.alvMkk, b.dataset.alvMk); return; }
      if ((b = g('[data-alv-fokus]'))) { S.pl = +b.dataset.alvFokus; O.focus = true; saveO(); press(); draw(0); return; }
      if ((b = g('[data-alv-only]'))) { const p = +b.dataset.alvOnly; S.pl = S.pl === p ? -1 : p; press(); draw(0); return; }
      if ((b = g('[data-alv-ev]'))) { const t = +b.dataset.alvEv; if (b.dataset.alvEk === 'tp') { const ev = tps.find((x) => x[0] === t && String(x[2]) === b.dataset.alvEp); if (ev) { S.sel = { tp: ev }; S.lastSel = '#'; } } seek(Math.max(0, t - 30)); if (b.dataset.alvEx != null) flashAt(+b.dataset.alvEx, +b.dataset.alvEy); return; }
      if ((b = g('[data-alv-link]'))) { const u = `${location.origin}${location.pathname}?aoo_rp=${encodeURIComponent(CTX.id)}&t=${Math.round(S.t / 10)}`; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { b.textContent = '✓ ' + (de ? 'kopiert' : 'copied'); setTimeout(() => { b.textContent = '🔗 Link'; }, 1800); }).catch(() => prompt(de ? 'Link kopieren:' : 'Copy link:', u)); return; }
      if ((b = g('[data-alv-clipbtn]'))) { const p = $('[data-alv-clip]'); p.classList.toggle('hidden'); const i = $('[data-alv-cs]'); if (!i.value) i.value = mmss((clockEnd - S.t) / 10); return; }
      if ((b = g('[data-alv-crec]'))) { if (S.rec) stopRec(); else startRec(); return; }
      if ((b = g('[data-alv-fs]'))) { kino(!S.kino); wake(); return; }
    });
    host.addEventListener('pointerdown', (e) => { const c = e.target.closest && e.target.closest('[data-alv-en]'); if (!c) return; const r = c.getBoundingClientRect(); seek(Math.max(0, (e.clientX - r.left - 30) / (r.width - 36) * dur)); statKey = ''; stats(); });
    host.addEventListener('pointerdown', (e) => { const c = e.target.closest && e.target.closest('[data-alv-gantt]'); if (!c) return; const r = c.getBoundingClientRect(); const LW = 120; seek(Math.max(0, ((e.clientX - r.left - LW) / (r.width - LW - 6)) * dur)); stats(); });
    host.addEventListener('change', (e) => { if (e.target.matches('[data-alv-cards]')) { S.cardP = +e.target.value; statKey = ''; stats(); return; }
      if (e.target.matches('[data-alv-cmp]')) { S[e.target.dataset.alvCmp] = +e.target.value; statKey = ''; stats(); return; }
      if (e.target.matches('[data-alv-team]')) { S.team = +e.target.value; S.pl = -1; press(); draw(0); }
      if (e.target.matches('[data-alv-pl]')) { S.pl = +e.target.value; if (S.pl < 0) O.focus = false; saveO(); press(); draw(0); }
    });
    host.addEventListener('input', (e) => { if (e.target.matches('[data-alv-calc]')) { S.calcOwn = true; S.calc[e.target.dataset.alvCalc] = Math.max(0, +e.target.value || 0); $('[data-alv-calcout]').innerHTML = calcOut(); return; } if (e.target.matches('[data-alv-rng]')) seek(+e.target.value); });
    host.addEventListener('keydown', (e) => {
      if (e.target.matches('input,select,textarea') && e.key !== ' ') return;
      if (e.key === 'Escape') { if (S.menu) { menu(false); return; } if (S.kino) { endFilm(); kino(false); return; } S.pl = -1; S.sel = null; S.follow = null; O.focus = false; saveO(); $('[data-alv-pop]').classList.add('hidden'); S.lastSel = '#'; press(); draw(0); return; }
      if (e.key === ' ') { e.preventDefault(); if (S.t >= dur) S.t = 0; S.play = !S.play; S.lastT = null; press(); kick(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(S.t + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 100 : 10)); }
      else if (e.key === '+' || e.key === '=') { const L_ = [0.5, 1, 2, 4, 8, 16]; S.spd = L_[Math.min(5, L_.indexOf(S.spd) + 1)]; press(); }
      else if (e.key === '-') { const L_ = [0.5, 1, 2, 4, 8, 16]; S.spd = L_[Math.max(0, L_.indexOf(S.spd) - 1)]; press(); }
      else if (e.key === 'k' || e.key === 'K') $('[data-alv-kino]').click(); else if (e.key === 'r' || e.key === 'R') toggleDir();
      else if (e.key === 'n' || e.key === 'N') jumpHL(1);
      else if (e.key === 'b' || e.key === 'B') jumpHL(-1);
      else if (e.key === 'f' || e.key === 'F') { if (S.kino) endFilm(); kino(!S.kino); wake(); } else if (e.key === 'o' || e.key === 'O') menu();
    });
    // Karte: Klick, Ziehen, Zoom, Infos beim Drüberfahren
    const tpsBy = R.pl.map(() => []); for (const e of tps) if (tpsBy[e[2]]) tpsBy[e[2]].push(e);
    function hitAt(px, py) {
      const t = S.t; let best = null, bd = 12;
      for (let pi = 0; pi < R.pl.length; pi++) { const c = cityAt(pi, t); if (!c) continue; const d = Math.hypot(X(c[0]) - px, Y(c[1]) - py); if (d < 9 && d < bd) { bd = d; best = { city: pi }; } }
      if (O.tp) for (const e of tps) { if (e[0] > t || e[0] < t - 100) continue; const d = Math.hypot(X(e[5]) - px, Y(e[6]) - py); if (d < bd) { bd = d; best = { tp: e }; } }
      if (O.mar) for (const m of S._alive || []) { if (!m._p || !isOn(m.a, m.p)) continue; const d = Math.hypot(X(m._p[0]) - px, Y(m._p[1]) - py); if (d < bd) { bd = d; best = { m }; } }
      if (!best) R.bd.forEach((b, i) => { const d = Math.hypot(X(b[1]) - px, Y(b[2]) - py); if (d < Math.max(bd, 16)) { bd = d; best = { b: i }; } });
      if (!best && O.rs) R.rs.forEach((r, i) => { if (r[3] > t || r[4] <= t) return; const d = Math.hypot(X(r[1]) - px, Y(r[2]) - py); if (d < 8 && d < bd) { bd = d; best = { r: i }; } });
      return best;
    }
    function tipText(h) {
      const t = S.t;
      if (h.m) { const m = h.m; return `<b style="color:${col(m.a).l}">${esc(plName(m.p))}</b>${m.mem ? ` <span style="color:#fde68a">🔺 +${m.mem.length - 1}</span>` : ''}<br>${heroLine(m.p, m.h[0], m.h[1])}${pinAt(m, t) >= 3 ? `<br><span style="color:#fb923c">🗜 ${de ? 'eingekesselt' : 'surrounded'} ×${pinAt(m, t)}</span>` : ''}<br>${TICON[troopCat(m.tt)] || ''} ${fmtN(trAt(m.tr, t))} / ${fmtN(m.mx)}${m.rg ? ` · 🔥 ${Math.round(rageAt(m, t))} %` : ''}`; }
      if (h.b != null) { const b = R.bd[h.b], o = ownerAt(h.b, t); return `<b>${esc(bldName(b[0]))}</b>${BLD[b[0]] && BLD[b[0]][2] ? ' +' + BLD[b[0]][2] + '/m' : ''}<br>${o >= 0 ? esc(R.al[o].tag) : (de ? 'neutral' : 'neutral')} · ${de ? 'Garnison' : 'garrison'} ${garAt(h.b, t)}`; }
      if (h.tp) { const e = h.tp, mk = S.marks.tp[e[2] + '_' + e[0]]; return `🌀 <b>${esc(plName(e[2]))}</b> ${mmss((clockEnd - e[0]) / 10)}${mk === 1 ? ' ✅' : mk === 0 ? ' ❌' : ''}`; }
      if (h.city != null) { const L_ = tpsBy[h.city].filter((e) => e[0] <= t), e = L_[L_.length - 1]; return `🏠 <b style="color:${col(plTeam(h.city)).l}">${esc(plName(h.city))}</b>${e ? `<br>🌀 ${de ? 'teleportiert' : 'teleported'} ${mmss((clockEnd - e[0]) / 10)} <span style="color:#94a3b8">(${de ? 'Spielzeit' : 'time'} ${mmss(e[0] / 10)})</span>` : `<br><span style="color:#94a3b8">${de ? 'noch nicht teleportiert' : 'not teleported yet'}</span>`}`; }
      if (h.r != null) { const r = R.rs[h.r], g = gathererAt(h.r, t); return `🌾 ${de ? 'Ressource Stufe' : 'Resource level'} ${r[0]} (${r[5] || '?'})${g >= 0 ? '<br>' + (de ? 'sammelt: ' : 'gathering: ') + esc(plName(g)) : ''}`; }
      return '';
    }
    function popHtml(pi, e) {
      const key = e ? e[2] + '_' + e[0] : '', mk = e ? S.marks.tp[key] : undefined, pl = planOf.get(pi);
      return `<div class="flex items-start justify-between gap-2"><b style="color:${col(plTeam(pi)).l}">🏠 ${esc(plName(pi))}</b><button type="button" data-alv-popx class="text-slate-400 hover:text-white px-1" aria-label="${de ? 'Schließen' : 'Close'}">✕</button></div>`
        + (e ? `<div>🌀 ${de ? 'teleportiert um' : 'teleported at'} <b>${mmss((clockEnd - e[0]) / 10)}</b> <span class="text-slate-400">(${de ? 'Spielzeit' : 'time'} ${mmss(e[0] / 10)})</span></div><div class="text-slate-400 tabular-nums">${de ? 'von' : 'from'} ${Math.round(e[3])}|${Math.round(e[4])} → ${Math.round(e[5])}|${Math.round(e[6])}</div>` : `<div class="text-slate-400">${de ? 'Noch nicht teleportiert.' : 'Not teleported yet.'}</div>`)
        + (pl && pl.slot ? `<div>${de ? 'Plan-Platz' : 'Plan slot'}: <b>${esc(pl.slot)}</b></div>` : '')
        + (e ? `<div class="mt-1 flex items-center gap-1">${mk === 1 ? `<span class="text-emerald-300 font-semibold">✅ ${de ? 'richtig' : 'correct'}</span>` : mk === 0 ? `<span class="text-red-300 font-semibold">❌ ${de ? 'falsch' : 'wrong'}</span>` : `<span class="text-slate-500">${de ? 'nicht bewertet' : 'not rated'}</span>`}${CTX.canMark ? `<span class="ml-auto flex gap-1"><button type="button" data-alv-mk="1" data-alv-mkk="${key}" class="px-1.5 rounded border border-emerald-500/60">✅</button><button type="button" data-alv-mk="0" data-alv-mkk="${key}" class="px-1.5 rounded border border-red-500/60">❌</button><button type="button" data-alv-mk="x" data-alv-mkk="${key}" class="px-1.5 rounded border border-ink-600">↺</button></span>` : ''}</div>` : '');
    }
    let drag = null, pinch = null; const PT = new Map(); const tip = $('[data-alv-tip]');
    function zoomAt(px, py, k) { const wx = WX_(px), wy = WY_(py); S.view.k = Math.max(1, Math.min(8, k)); fitView(); S.view.x += px - X(wx); S.view.y += py - Y(wy); if (S.view.k <= 1) { S.view.x = 0; S.view.y = 0; } fitView(); cv.style.touchAction = S.view.k > 1.01 || S.kino ? 'none' : 'pan-y'; }
    const inMini = (px, py) => S._mini && px >= S._mini[0] && px <= S._mini[0] + S._mini[2] && py >= S._mini[1] && py <= S._mini[1] + S._mini[3];
    const miniGo = (px, py) => { const gx = x0 + (px - S._mini[0]) / S._mini[2] * W0, gy = y1 - (py - S._mini[1]) / S._mini[3] * H0; S.dir = false; S.follow = null; S.view.x += cw / 2 - X(gx); S.view.y += chh / 2 - Y(gy); fitView(); press(); draw(0); };
    ['touchstart', 'touchmove'].forEach((n) => cv.addEventListener(n, (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }));
    cv.addEventListener('pointerdown', (e) => {
      const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      if (inMini(px, py)) { drag = { mini: true, moved: true }; miniGo(px, py); return; }
      if (e.pointerType === 'touch') PT.set(e.pointerId, [px, py]);
      if (PT.size === 2) { const [a, b] = [...PT.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: S.view.k }; drag = null; S.dir = false; S.follow = null; press(); return; }
      drag = { x: e.clientX, y: e.clientY, vx: S.view.x, vy: S.view.y, moved: false };
    });
    const ptEnd = (e) => { PT.delete(e.pointerId); if (PT.size < 2) pinch = null; };
    cv.addEventListener('pointercancel', (e) => { ptEnd(e); drag = null; });
    cv.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (PT.has(e.pointerId)) { const old = PT.size === 2 ? [...PT.values()].reduce((z, p) => [z[0] + p[0] / 2, z[1] + p[1] / 2], [0, 0]) : null; PT.set(e.pointerId, [px, py]);
        if (pinch && PT.size === 2) { const [a, b] = [...PT.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; S.view.x += mx - old[0]; S.view.y += my - old[1]; fitView(); zoomAt(mx, my, pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d); tip.classList.add('hidden'); draw(0); return; } }
      if (drag && drag.mini) { if (S._mini) miniGo(px, py); return; }
      if (drag && e.pointerType === 'touch' && S.view.k <= 1.01 && !S.kino) return;   // Handy ohne Zoom: Seite normal scrollen
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; if (drag.moved) { if (S.follow || S.dir) { S.follow = null; S.dir = false; press(); } S.view.x = drag.vx + dx; S.view.y = drag.vy + dy; fitView(); draw(0); tip.classList.add('hidden'); return; } }
      const h = hitAt(px, py), tx = h ? tipText(h) : ''; if (!tx) { tip.classList.add('hidden'); return; }
      tip.innerHTML = tx; tip.classList.remove('hidden'); tip.style.left = Math.min(r.width - 180, px + 14) + 'px'; tip.style.top = Math.max(4, py - 10) + 'px';
    });
    cv.addEventListener('pointerleave', () => tip.classList.add('hidden'));
    cv.addEventListener('pointerup', (e) => {
      ptEnd(e); const d = drag; drag = null; if (!d || d.moved) return;
      const r = cv.getBoundingClientRect(), h = hitAt(e.clientX - r.left, e.clientY - r.top);
      const pop = $('[data-alv-pop]'); pop.classList.add('hidden');
      if (h && h.city != null) { const L_ = tpsBy[h.city].filter((x) => x[0] <= S.t), ev = L_[L_.length - 1]; S.sel = ev ? { tp: ev } : null; pop.innerHTML = popHtml(h.city, ev); pop.classList.remove('hidden'); pop.style.left = Math.min(r.width - 250, e.clientX - r.left + 12) + 'px'; pop.style.top = Math.max(4, Math.min(r.height - 140, e.clientY - r.top - 20)) + 'px'; S.lastSel = '#'; if (ev) flashAt(ev[5], ev[6]); draw(0); return; }
      S.sel = h && !(h.r != null) ? h : null; S.lastSel = '#';
      if (h && h.tp) flashAt(h.tp[5], h.tp[6]);
      draw(0);
    });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault(); const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (S.dir) { S.dir = false; press(); } zoomAt(px, py, S.view.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); draw(0);
    }, { passive: false });
    cv.addEventListener('dblclick', () => { S.follow = null; S.dir = false; press(); S.view = { k: 1, x: 0, y: 0 }; fit(); draw(0); });
    // Zeitleiste: Klick auf Marke springt dorthin, sonst an die Stelle; Info beim Drüberfahren
    const tip2 = $('[data-alv-tip2]');
    const markAt = (px, py) => { let best = null, bd = 9; for (const m of MARKS) { if (m._x == null) continue; const d = Math.hypot(m._x - px, m._y - py); if (d < bd) { bd = d; best = m; } } return best; };
    sp.addEventListener('pointerdown', (e) => { const r = sp.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; const m = markAt(px, py); if (m) { seek(Math.max(0, m.t - 30)); if (m.x != null) flashAt(m.x, m.y); } else seek(((px - TL0) / (r.width - TL0 - 8)) * dur); });
    sp.addEventListener('pointermove', (e) => { const r = sp.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, m = markAt(px, py); if (!m) { tip2.classList.add('hidden'); return; } tip2.innerHTML = `${m.ic} <b>${mmss((clockEnd - m.t) / 10)}</b> · ${esc(m.tx)}`; tip2.classList.remove('hidden'); tip2.style.left = Math.min(r.width - 200, px + 10) + 'px'; tip2.style.top = '-6px'; });
    sp.addEventListener('pointerleave', () => tip2.classList.add('hidden'));

    const ro = new ResizeObserver(() => { fit(); draw(0); }); ro.observe(cv); ro.observe(sp);
    document.addEventListener('fullscreenchange', () => { if (S.kino && !document.fullscreenElement && S.fsOn) { endFilm(); kino(false); } S.fsOn = document.fullscreenElement === host; setTimeout(() => { fit(); draw(0); }, 60); });
    // Start
    S.t = Math.max(0, Math.min(dur, (R.m.length ? R.m[0].s : 0) - 50));
    press(); stats(); setTimeout(() => { fit(); draw(0); }, 0);
    if (O.idle) setTimeout(calcIdle, 50);
    return { el: host, stop: () => { if (S.film) S.film = null; stopRec(); hush(); S.play = false; if (S.kino) kino(false); press(); }, focusPlayer: (n) => { const i = nameIdx.has(n) ? nameIdx.get(n) : R.pl.findIndex((p) => norm(p[1]) && norm(p[1]) === norm(n)); if (i < 0) return false; S.pl = i; S.cardP = i; O.focus = true; S.tabStat = 'card'; statKey = ''; press(); stats(); draw(0); return true; }, redraw: () => { fit(); draw(0); }, seekSec: (s) => { seek(Math.max(0, Math.min(dur, s * 10))); }, setMarks: (m) => { S.marks = Object.assign({ tp: {} }, m || {}); ticker(true); draw(0); } };
  }

  // ======================================================================
  //  Liste + Viewer in der AoO-Seite
  // ======================================================================
  let P = null;   // dauerhafter Bereich (bleibt erhalten, wenn die AoO-Seite neu zeichnet)
  function panel(ph, ctx) {
    if (!ph) return;
    if (!P) { P = { host: document.createElement('div'), kd: null, list: null, err: '', busy: '', view: null, open: '', pending: null }; P.host.className = 'space-y-3'; P.host.addEventListener('click', onClick); P.host.addEventListener('change', onChange); P.host.addEventListener('toggle', (e) => { const k = e.target.dataset && e.target.dataset.alpSec; if (k) { P.sec = P.sec || {}; P.sec[k] = e.target.open; } }, true); }
    P.ctx = ctx;
    if (ctx.open) { P.pending = ctx.open; ctx.open = null; }
    ph.replaceWith(P.host);
    if (P.kd !== String(ctx.kd)) { P.kd = String(ctx.kd); P.list = null; if (P.view && P.view.stop) P.view.stop(); P.view = null; P.open = ''; loadList(); }
    else if (P.pending && P.list) tryPending();
    paint();
  }
  async function loadList() {
    const sb = P.ctx.db; P.err = ''; P.list = null; paint();
    if (!sb) { P.err = L('Nicht angemeldet.', 'Not signed in.'); paint(); return; }
    const q = await sb.from(TABLE).select('*').eq('kingdom', +P.kd).order('played_at', { ascending: false });
    if (q.error) P.err = storeErr(q.error); else P.list = q.data || [];
    paint(); tryPending();
  }
  function tryPending() {
    const pd = P.pending; if (!pd || !P.list) return; P.pending = null;
    const r = P.list.find((x) => x.id === pd.id || String(x.match_id) === String(pd.mid || pd.id));
    if (r) openReplay(r.id, pd.t, pd.pl); else { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; P.busy = ''; P.err = (P.ctx.lead ? L('Für dieses Match gibt es noch kein Replay. Lade den Match-Ordner oben mit „📂 Match-Ordner hochladen“ hoch.', 'There is no replay for this match yet. Upload the match folder above.') : L('Für dieses Match gibt es noch kein Replay – der Ark-Leader muss es hochladen.', 'There is no replay for this match yet – the Ark leader has to upload it.')); paint(); }
  }
  async function openReplay(id, tSec, plName_) {
    const r = (P.list || []).find((x) => x.id === id); if (!r) return;
    if (P.view && P.view.stop) P.view.stop();
    P.open = id; P.err = ''; P.busy = L('⏳ Replay wird geladen …', '⏳ Loading replay …'); P.view = null; paint();
    try {
      const d = await P.ctx.db.storage.from(BUCKET).download(pathOf(P.kd, r.match_id));
      if (P.open !== id) return;   // inzwischen zurück oder ein anderes Replay geöffnet
      if (d.error) throw new Error(storeErr(d.error));
      const data = await gunzip(d.data); if (P.open !== id) return;
      if (!data || !(data.v >= 1)) throw new Error(L('Dieses Replay ist in einem unbekannten Format – bitte neu hochladen.', 'Unknown replay format – please upload it again.'));
      const sb = P.ctx.db;
      P.view = viewer(data, { id: r.id, kd: P.kd, plan: P.ctx.plan || null, box: P.ctx.box || null, marks: r.marks || {}, canMark: !!P.ctx.lead,
        saveMarks: async (m) => { const q = await sb.from(TABLE).update({ marks: m }).eq('id', r.id); if (q.error) return storeErr(q.error); r.marks = m; return null; } });
      if (P.ctx.lead && data.fin && !(r.meta && r.meta.fp)) { const mt = Object.assign({}, r.meta, { fp: fpOf(data), ...mx6(data) }); sb.from(TABLE).update({ meta: mt }).eq('id', r.id).then((q) => { if (!q.error) r.meta = mt; }); }
      P.busy = '';
      if (data.v < VERSION) P.err = L('Hinweis: Dieses Replay wurde mit einer älteren Version gespeichert – für Energie, Skill-Treffer, Wut, Buffs, Schadensarten und Effektivität einmal neu hochladen.', 'Note: this replay was saved with an older version – upload it again for energy, skill hits, rage, buffs, damage types and effectiveness.');
      if (tSec != null) setTimeout(() => P.view && P.view.seekSec(+tSec), 50);
      if (plName_) setTimeout(() => P.view && P.view.focusPlayer(plName_), 80);
    } catch (e) { if (P.open !== id) return; P.busy = ''; P.err = (e && e.message) || String(e); P.open = ''; }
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
    const b = e.target.closest('[data-alp-open],[data-alp-del],[data-alp-back],[data-alp-up],[data-alp-reload],[data-alp-sort]'); if (!b) return;
    if (b.dataset.alpSort) { P.sort = b.dataset.alpSort; paint(); return; }
    if (b.dataset.alpOpen) openReplay(b.dataset.alpOpen);
    else if (b.dataset.alpDel) delReplay(b.dataset.alpDel);
    else if (b.hasAttribute('data-alp-back')) { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; P.err = ''; P.busy = ''; paint(); }
    else if (b.hasAttribute('data-alp-up')) pickDir();
    else if (b.hasAttribute('data-alp-reload')) loadList();
  }
  function onChange(e) { if (e.target.matches('[data-alp-file]')) uploadFiles(e.target.files); }
  // 📊 Alle Matches: Werte je Spieler über alle gespeicherten Replays (nur eigenes Kingdom, sonst alle)
  function season(de) {
    const L_ = (P.list || []).filter((r) => r.meta && Array.isArray(r.meta.fp) && r.meta.fp.length); if (!L_.length) return ''; const M_ = new Map(); const tg = {}; L_.forEach((r) => (r.meta.al || []).forEach((a) => { tg[a.tag] = (tg[a.tag] || 0) + 1; })); const tagN = Object.entries(tg).sort((x, y) => y[1] - x[1]);
    for (const r of L_) { const al = r.meta.al || []; let own = al.findIndex((a) => +a.kd + 1000 === +P.kd || +a.kd === +P.kd); if (own < 0 && tagN[0] && tagN[0][1] > 1) own = al.findIndex((a) => a.tag === tagN[0][0]); for (const x of r.meta.fp) { if (own >= 0 && x[1] !== own) continue; const k = x[8] || x[0], q = M_.get(k) || { n: 0, nm: x[0], p: 0, k: 0, s: 0, tp: 0, g: 0, a: 0 }; q.n++; q.nm = x[0]; q.p += x[2]; q.k += x[3]; q.s += x[4]; q.tp += x[5]; q.g += x[6]; q.a += x[7]; M_.set(k, q); } }
    const C = [['n', 'Matches', (q) => q.n, (v) => v], ['p', de ? 'Ø Punkte' : 'Avg points', (q) => q.p / q.n, fmtN], ['k', de ? 'Ø Kills' : 'Avg kills', (q) => q.k / q.n, fmtK], ['s', de ? 'Ø Schwerverw.' : 'Avg wounded', (q) => q.s / q.n, fmtK], ['t', 'Trade', (q) => (q.s ? q.k / q.s : 0), (v) => v.toFixed(2).replace('.', de ? ',' : '.')], ['tp', 'Ø TP', (q) => q.tp / q.n, (v) => v.toFixed(1).replace('.', de ? ',' : '.')], ['g', de ? 'Gesammelt' : 'Gathered', (q) => q.g, fmtN], ['a', de ? 'Arche' : 'Ark', (q) => q.a, (v) => v || '–']];
    const c = C.find((x) => x[0] === (P.sort || 'k')) || C[2], rows = [...M_.values()].sort((a, b) => c[2](b) - c[2](a));
    return `<details class="panel rounded-2xl p-3" ${P.sort || L_.length > 1 ? 'open' : ''}><summary class="cursor-pointer font-display text-lg text-gold-300">📊 ${de ? 'Alle Matches zusammen' : 'All matches combined'} <span class="text-xs text-slate-400 font-sans">(${L_.length} ${de ? 'Replays' : 'replays'}, ${rows.length} ${de ? 'Spieler' : 'players'})</span></summary><div class="overflow-x-auto mt-2 max-h-[28rem] overflow-y-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Spieler' : 'Player'}</th>${C.map((x) => `<th class="text-left px-1"><button type="button" data-alp-sort="${x[0]}" class="${x === c ? 'text-gold-300' : 'hover:text-gold-300'}">${x[1]}${x === c ? ' ▼' : ''}</button></th>`).join('')}</tr></thead><tbody>${rows.map((q) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5" translate="no">${esc(q.nm)}</td>${C.map((x) => `<td class="px-1 tabular-nums ${x[0] === 't' ? (x[2](q) >= 1 ? 'text-emerald-300' : 'text-red-300') : ''}">${x[3](x[2](q))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Echte Endwerte aus dem Spiel. Fehlt ein Match? Als Ark-Leader einmal öffnen, dann wird es ergänzt.' : 'Final numbers from the game. Match missing? Open it once as Ark leader to add it.'}</div></details>`;
  }
  // 🎖 Leadership, 🏆 Effektivität und 🔋 Energie über alle Matches
  function season6(de) {
    const L_ = (P.list || []).filter((r) => r.meta && Array.isArray(r.meta.fx)); if (!L_.length) return (P.list || []).length ? `<div class="text-[11px] text-slate-500 px-1">${de ? 'Leadership-Rangliste, Effektivität und Energie über alle Matches erscheinen, sobald Replays mit der neuen Version hochgeladen sind.' : 'Leadership ranking, effectiveness and energy across matches appear once replays are uploaded with the new version.'}</div>` : '';
    const Z = de ? ',' : '.', n1 = (v) => v.toFixed(1).replace('.', Z), pc = (v) => (v == null ? '–' : Math.round(v * 100) + ' %'), LD = new Map(), PF = new Map(), ownOf = (r) => (r.meta.al || []).findIndex((a) => +a.kd + 1000 === +P.kd || +a.kd === +P.kd);
    for (const r of L_) { const own = ownOf(r);
      for (const x of r.meta.ld || []) { const I = SKI[x[3]]; if (!I || !['own', 'foe', 'near', 'any'].includes(I[4])) continue; const k = x[0] + '|' + x[3], q = LD.get(k) || { nm: x[1], tag: ((r.meta.al || [])[x[2]] || {}).tag, s: x[3], k: I[4], n: 0, h: 0, b: 0, own: x[2] === own }; q.n++; q.h += x[4]; q.b = Math.max(q.b, x[4]); q.nm = x[1]; LD.set(k, q); }
      for (const x of r.meta.fx) { if (own >= 0 && x[2] !== own) continue; const q = PF.get(x[0]) || { nm: x[1], tag: ((r.meta.al || [])[x[2]] || {}).tag, m: 0, c: 0, v: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0] }; q.nm = x[1]; q.m++; q.c += x[3]; [4, 5, 6, 7, 8].forEach((i, j) => { if (x[i] != null) { q.v[j] += x[i] * x[3]; q.n[j] += x[3]; } }); PF.set(x[0], q); } }
    const av = (q, j) => (q.n[j] ? q.v[j] / q.n[j] : null), th = (A) => `<thead><tr class="text-slate-400">${A.map((x) => `<th class="text-left px-1">${x}</th>`).join('')}</tr></thead>`, td = (x, c) => `<td class="px-1 py-0.5 tabular-nums whitespace-nowrap ${c || ''}">${x}</td>`, box = (id, ti, b) => `<details class="panel rounded-2xl p-3" data-alp-sec="${id}" ${P.sec && P.sec[id] ? 'open' : ''}><summary class="cursor-pointer font-display text-lg text-gold-300">${ti} <span class="text-xs text-slate-400 font-sans">(${L_.length} ${de ? 'Replays' : 'replays'})</span></summary><div class="overflow-x-auto mt-2 max-h-[28rem] overflow-y-auto">${b}</div></details>`;
    const ld = [...LD.values()].sort((a, b) => a.s - b.s || b.h / b.n - a.h / a.n), pf = [...PF.values()].filter((q) => q.c >= 30 && av(q, 4) != null).sort((a, b) => av(b, 4) - av(a, 4)), en = L_.filter((r) => (r.meta.em || []).some(Boolean));
    return box('ld', '🎖 ' + (de ? 'Leadership-Rangliste' : 'Leadership ranking'), `<table class="w-full text-xs">${th(de ? ['Skill', 'Spieler', 'Team', 'Mal', 'Ø getroffen', 'beste'] : ['Skill', 'Player', 'Team', 'Uses', 'Avg hit', 'best'])}<tbody>${ld.map((q) => `<tr class="border-t border-ink-800 ${q.own ? 'bg-gold-500/5' : ''}">${td(esc(skillName(q.s)))}${td(esc(q.nm), 'font-semibold')}${td(esc(q.tag || ''), 'text-slate-400')}${td(q.n)}${td(n1(q.h / q.n) + (q.k === 'own' ? '/30' : q.k === 'near' ? ' ≈' : ''), 'font-semibold')}${td(q.b)}</tr>`).join('')}</tbody></table>`)
      + box('pf', '🏆 ' + (de ? 'Effektivität über alle Matches' : 'Effectiveness across matches'), `<table class="w-full text-xs">${th(de ? ['#', 'Spieler', 'Matches', 'Effektivität', 'AoE-Treffer', 'Wut-Nutzung', 'Aktivität', 'Kampf-Tausch', 'Skills'] : ['#', 'Player', 'Matches', 'Effectiveness', 'AoE hits', 'Rage use', 'Activity', 'Exchange', 'Skills'])}<tbody>${pf.map((q, i) => `<tr class="border-t border-ink-800">${td(i + 1, 'text-slate-500')}${td(esc(q.nm), 'font-semibold')}${td(q.m)}${td(pc(av(q, 4)), 'font-semibold text-gold-300')}${[0, 1, 2, 3].map((j) => td(pc(av(q, j)))).join('')}${td(fmtN(q.c))}</tr>`).join('')}</tbody></table>`)
      + (en.length ? box('en', '🔋 ' + (de ? 'Energie im Vergleich' : 'Energy compared'), `<table class="w-full text-xs">${th(de ? ['Match', 'Team', 'Punkte', 'ausgegeben', 'verschenkt', 'Leiste voll', 'Energetic', 'Aufhol-Bonus'] : ['Match', 'Team', 'Score', 'spent', 'wasted', 'bar full', 'Energetic', 'catch-up bonus'])}<tbody>${en.map((r) => [0, 1].map((a) => { const x = r.meta.em[a], al = (r.meta.al || [])[a] || {}; return `<tr class="${a ? '' : 'border-t border-ink-700'}">${td(a ? '' : esc(r.title), 'text-slate-400')}<td class="px-1" style="color:${COL[a].l}">${esc(al.tag)}</td>${td(fmtN((r.meta.score || [])[a]))}${x ? td(fmtN(x[3])) + td('≈ ' + fmtN(x[0]), x[0] >= 40 ? 'text-red-300' : '') + td(mmss(x[4])) + td(x[2] + '×') + td(mmss(x[1])) : '<td colspan="5" class="px-1 text-slate-500">–</td>'}</tr>`; }).join('')).join('')}</tbody></table>`) : '');
  }
  function paintBusy() { const b = P.host.querySelector('[data-alp-busy]'); if (b) b.textContent = P.busy; else paint(); }
  function paint() {
    const de = !EN(), lead = !!P.ctx.lead;
    const fd = (d) => (d ? new Date(d).toLocaleString(de ? 'de-DE' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '–');
    const head = `<div class="panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-start justify-between gap-2">
        <div><div class="font-display text-xl text-gold-300">🎬 Replay</div>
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
          <div class="text-sm tabular-nums"><span style="color:${COL[0].l}">${fmtN(s[0])}</span> : <span style="color:${COL[1].l}">${fmtN(s[1])}</span> <span class="text-[11px] text-slate-500">· ${m.nm || '?'} ${de ? 'Märsche' : 'marches'} · ${(r.size / 1e6).toFixed(1)} MB${(m.v || 1) < VERSION ? ' · ⚠️ ' + (de ? 'alt' : 'old') : ''}</span></div>
          <div class="flex gap-1.5"><button type="button" data-alp-open="${esc(r.id)}" class="flex-1 px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold">▶ ${de ? 'Ansehen' : 'Watch'}</button>${lead ? `<button type="button" data-alp-del="${esc(r.id)}" class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-400 hover:text-red-300" aria-label="${de ? 'Löschen' : 'Delete'}">🗑</button>` : ''}</div></div>`; }).join('')}</div>` + season(de) + season6(de);
    }
    const keep = P.view && P.view.el;
    if (keep && keep.parentNode === P.host) keep.remove();
    P.host.innerHTML = [head, busy, err, list].join('');
    if (P.open && P.view) { P.host.appendChild(P.view.el); setTimeout(() => P.view && P.view.redraw && P.view.redraw(), 0); }
  }

  root.AooLive = { build, importFiles, panel, viewer, version: VERSION, _mx: mx6, _fp: fpOf, _names: { heroName, troopName, bldName, skillName } };
})(typeof window !== 'undefined' ? window : globalThis);
