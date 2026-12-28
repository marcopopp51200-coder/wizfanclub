// aoo-live.js – Wiz fan Club: AoO-Replay als „Video“ (eigene Karte, Märsche, Live-Ticker, Statistik)
// Wird bei Bedarf geladen (loadScript('/aoo/aoo-live.js')). Stellt window.AooLive bereit:
//   AooLive.build(files, say)          → kompaktes Replay aus den Dateien von save\abrecords\<Match> (nur *_d)
//   AooLive.importFiles(files, ctx)    → bauen + in Supabase speichern (Bucket aoo-replays, Tabelle aoo_replays)
//   AooLive.panel(placeholder, ctx)    → Replay-Liste + Viewer in die AoO-Seite einhängen (Häkchen „AoO-Replay“)
// Keine Spielgrafiken: Karte, Gebäude und Märsche werden selbst gezeichnet.
(function (root) {
  'use strict';
  const VERSION = 8;

  // ======================================================================
  //  Namen
  // ======================================================================
  const HN = {"1":["Julius Cäsar","Julius Caesar"],"2":["Calvin"],"3":["Sun Tzu"],"4":["Friedrich I.","Frederick I"],"5":["Konstantin I.","Constantine I"],"6":["Yi Seong-Gye"],"7":["Cao Cao"],"8":["Richard I.","Richard I"],"9":["Minamoto no Yoshitsune"],"10":["Charles Martel"],"11":["El Cid"],"12":["Hermann"],"13":["Kusunoki Masashige"],"14":["Scipio Africanus"],"15":["Johanna von Orléans","Joan of Arc"],"16":["Eulji Mundeok"],"17":["Boudicca","Boudica"],"18":["Pelayo","Pelagius"],"19":["Spartakus","Spartacus"],"20":["Superkommandanten testen","Test Super Commander"],"22":["Stadthüter","City Keeper"],"23":["Scharfschützin","Markswoman"],"24":["Zenturio","Centurion"],"25":["Drachenulan","Dragon Lancer"],"30":["Hannibal Barca"],"32":["Kleopatra VII.","Cleopatra VII"],"33":["Constance"],"34":["Gaius Marius"],"35":["Tomoe Gozen"],"36":["Lancelot"],"37":["Lohar"],"38":["Sarka","Šárka"],"61":["Belisarius"],"62":["Baibars"],"63":["Osman I.","Osman I"],"64":["Saladin"],"65":["Mehmed II.","Mehmed II"],"66":["Mulan"],"95":["Wu Zetian"],"96":["Dschingis Khan","Genghis Khan"],"97":["Karl der Große","Charlemagne"],"98":["Alexander der Große","Alexander the Great"],"99":["Ethelfleda","Æthelflæd"],"100":["Tomyris"],"101":["Eduard of Woodstock","Edward of Woodstock"],"102":["Seondeok"],"103":["Attila"],"104":["Takeda Shingen"],"105":["Ishida Mitsunari"],"106":["Theodora"],"108":["Guan Yu"],"109":["Leonidas I.","Leonidas I"],"110":["Ramesses II.","Ramesses II"],"111":["Artemisia I.","Artemisia I"],"112":["Keira"],"113":["Yi Sun-sin"],"114":["Chandragupta Maurya"],"115":["Wilhelm I.","William I"],"116":["Mathilde von Flandern","Matilda of Flanders"],"117":["Harald III.","Harald Sigurdsson"],"118":["Zenobia"],"119":["Lü Bu","Lu Bu"],"120":["Diaochan"],"121":["Kyros der Große","Cyrus the Great"],"122":["Nebukadnezar II.","Nebuchadnezzar II"],"124":["Moctezuma I.","Moctezuma I"],"125":["Trajan"],"126":["Hedwig","Jadwiga"],"127":["Xiang Yu"],"128":["Björn Ironside"],"129":["Ragnar Lodbrok"],"130":["Cheok Jun-gyeong"],"131":["K’inich Janaab Pakal","Kʼinich Janaabʼ Pakal"],"132":["Gilgamesch","Gilgamesh"],"133":["Amanitore"],"134":["Tamar die Große","Tamar the Great"],"135":["Honda Tadakatsu"],"136":["Süleiman I.","Suleiman I"],"137":["Bertrand du Guesclin"],"138":["Alexander Newski","Alexander Nevsky"],"139":["Flavius Aëtius","Flavius Aetius"],"140":["Scipio Africanus (Prime)"],"141":["Thutmosis III.","Thutmose III"],"142":["Imhotep"],"143":["Torgny"],"144":["Wafura"],"145":["Heinrich V.","Henry V"],"146":["Boudicca (Prime)","Boudica (Prime)"],"147":["Jan Žižka"],"148":["Johanna von Orléans (Prime)","Joan of Arc (Prime)"],"161":["Tariq ibn Ziyad"],"162":["Sargon von Akkad","Sargon the Great"],"175":["Margarethe I.","Margaret I"],"176":["Babur"],"177":["Herakleios","Heraclius"],"178":["Dido"],"179":["Zhuge Liang"],"180":["Pyrrhos","Pyrrhus"],"181":["Perikles","Pericles"],"182":["Huo Qubing"],"183":["Justinian I.","Justinian I"],"184":["Gorgo"],"185":["Liu Che"],"186":["Assurbanipal","Ashurbanipal"],"187":["Hermann (Prime)"],"188":["Lapu-Lapu","Lapulapu"],"189":["Gonzalo de Córdoba"],"190":["Gajah Mada"],"191":["Eleonore von Aquitanien","Eleanor of Aquitaine"],"192":["Belisarius (Prime)"],"194":["William Wallace"],"195":["Shajar al-Durr"],"196":["Choe Yeong"],"197":["Scipio Aemilianus"],"198":["Ragnar Lodbrok (Prime)"],"459":["Philipp II.","Philip II"],"460":["Stephan III.","Stephen III"],"461":["Johann Hunyadi","John Hunyadi"],"462":["Siyaj K’ak’","Siyaj K'ak'"],"463":["Wak Chanil Ajaw"],"503":["Tokugawa Ieyasu"],"506":["Shapur I"],"509":["Qin Shi Huang"],"510":["Matthias I.","Matthias I"],"536":["Caterina de’ Medici","Catherine de' Medici"],"537":["Narses"],"539":["Subutai"],"540":["Artus Pendragon","Arthur Pendragon"],"545":["Bai Qi"],"546":["Afonso de Albuquerque"],"564":["Archimedes"],"565":["Mary I.","Mary I"],"572":["Kasimir III.","Casimir III"],"573":["Pippin III.","Pepin III"],"575":["Achilleus","Achilles"],"576":["Hektor","Hector"],"578":["David IV.","David IV"],"579":["Gang Gam-chan","Gang Gamchan"],"595":["Sun Tzu (Prime)"],"596":["Ivar"],"611":["Alp Arslan"],"612":["Hayam Wuruk"],"616":["Vercingetorix"],"617":["Elisabeth I.","Elizabeth I"],"618":["Pelayo","Pelagius"],"619":["Iwan IV.","Ivan IV"],"620":["William Marshal"],"621":["Yi Do"],"622":["Selim I"],"623":["Prime Julius Caesar"],"624":["Prime Cleopatra VII"],"627":["Yahyā ibn Chālid","Yahya ibn Khalid"],"625":["nur Sprüche"],"626":["nur Sprüche"]};
  const RSPOTS = [[1067.2,1391.1,1],[1046.6,1391,2],[1020.1,1389,1],[1094.1,1385.7,2],[1076.9,1381,2],[1033.1,1380,3],[1111.7,1379.3,1],[1035.6,1367.3,1],[1122.1,1364.1,3],[1076.3,1362.3,3],[1146.8,1360,1],[1051.1,1357.9,1],[1091.5,1355.3,1],[1011,1351.2,3],[1117.2,1343.3,1],[1154.2,1341.1,2],[1028.9,1340.2,1],[986.9,1331.1,1],[1008.3,1330.5,1],[1104.3,1329.9,3],[1136.7,1329.2,2],[1045.8,1328.9,3],[954.1,1326.1,1],[1171.3,1325.3,1],[971.8,1320.7,3],[1023.2,1318.8,2],[1153.6,1314.6,3],[960.4,1311.1,2],[1090.2,1310.1,1],[1063.9,1309.8,1],[1132.5,1307.8,1],[975.8,1305.1,2],[1194.8,1303.4,2],[988,1291.9,1],[1154.1,1290.3,1],[961.8,1285.1,2],[1179.9,1277.7,3],[1213,1275.9,1],[944.7,1264.7,1],[1246.9,1245.3,1],[954.1,1235.6,1],[1188.1,1228.4,3],[1025.7,1226.3,2],[978.3,1218,3],[1062.3,1214.2,3],[1216.1,1212.7,2],[1111.3,1205,2],[880.2,1201.3,3],[998,1190.3,1],[773.1,1187.9,1],[874.6,1187.8,1],[962.8,1186.4,2],[832.2,1185.5,1],[1152.3,1182.2,3],[1113.2,1179.6,3],[857.8,1179.2,1],[930.4,1168.7,2],[740.2,1164.7,1],[1029.3,1164.1,2],[1094.9,1159.8,1],[1234.5,1153.6,3],[856.3,1151,1],[741.8,1145.7,2],[877.4,1139.2,3],[1025.7,1138,2],[935.5,1137.8,1],[975.3,1133.9,3],[1197.7,1127.2,2],[844.8,1117.9,1],[1157.2,1115.4,3],[1242.9,1110.2,1],[836.4,1108.3,1],[836,1113.1,2],[803.9,1105.6,1],[1033.6,1103.2,2],[1204.1,1100.8,3],[1345.1,1095.6,3],[828.4,1083.9,3],[803,1083.5,2],[1356.7,1071.3,1],[965.5,1065,3],[1371.4,1055.6,1],[807.3,1055.4,2],[912.6,1053.4,1],[1327.9,1049.8,1],[1359.1,1046.8,2],[1108.2,1041.8,2],[859.1,1040.4,2],[1250.6,1039.1,2],[992.9,1037,2],[918.2,1034.3,3],[968,1031.7,1],[1310.4,1022.5,2],[1422,1018.5,1],[1144,1017.5,2],[1199.5,1012,1],[1283.4,1012,1],[1001.2,1011.3,3],[1454,1009.3,2],[1238.8,1007.5,3],[922.3,1004.9,2],[1097.4,1004.5,1],[1300.9,994.1,3],[1124.1,990.7,3],[1345.9,984.7,1],[1324.3,975.1,2],[1422.8,974.9,2],[1202.5,971.1,2],[1300.3,967.5,1],[1029.6,967,2],[1256.5,965.3,1],[1396.3,958.9,3],[1352.3,956.9,1],[1136.2,956.3,1],[1279.3,949.7,3],[1381.5,948.9,1],[1328.7,947.4,3],[1164.7,945.9,2],[930.3,938.2,1],[1090.2,937.7,2],[1028.5,936.1,1],[991.1,933.4,3],[959.9,925.5,1],[1200.6,922.5,3],[1160.8,908.9,2],[935.2,908.8,2],[1222.2,902.6,1],[892.9,897.6,1],[986.6,894.8,2],[1191,892.3,1],[1214.7,879.6,3],[921,879,1],[1004.3,876.2,3],[982.5,868.5,3],[1168.7,867.7,3],[1231.7,863.8,2],[1021.2,861.6,1],[1141,858.6,1],[1202.1,858.1,1],[949.1,858,1],[1105.8,850.7,2],[1050.8,850.5,2],[992.3,849.6,1],[1166.2,842.5,1],[1077.6,841.8,1],[969,837.5,3],[1195.8,836.4,1],[1124.5,832.9,1],[1006.3,830.8,1],[1095.3,826,1],[1158,822.7,1],[1042,819.2,2],[1134,810.9,3],[1068,804.6,1],[998,804,2],[1035.6,788.2,3],[1215,786,1],[1118,775.6,1],[1086.5,774.6,3],[1128.3,752.5,2],[1193.9,813.8,3],[998.3,1311.5,3],[1055.1,945.1,3],[809.2,1176.4,3],[763.7,1119.2,3],[929.1,967.8,3],[1224.7,828.1,3]];   // feste Ressourcen-Punkte [x, y, Stufe] (aus der Ressourcen-Tabelle)
  const BLD = {   // Gebäude-Art → [Name DE, Name EN, Punkte/Min, Symbol]
    26: ['Outpost of Iset', 'Outpost of Iset', 30, 'out'], 27: ['Outpost of Seth', 'Outpost of Seth', 30, 'out'],
    28: ['Obelisk', 'Obelisk', 20, 'obe'], 109: ['Obelisk', 'Obelisk', 20, 'obe'],
    22: ['Shrine of War', 'Shrine of War', 80, 'war'], 49: ['Shrine of War', 'Shrine of War', 80, 'war'],
    23: ['Shrine of Life', 'Shrine of Life', 80, 'life'], 50: ['Shrine of Life', 'Shrine of Life', 80, 'life'],
    24: ['Sky Altar', 'Sky Altar', 150, 'sky'], 25: ['Desert Altar', 'Desert Altar', 150, 'des'],
    48: ['Arche (Mitte)', 'Ark (centre)', 0, 'ark'], 128: ['Altar of Anubis', 'Altar of Anubis', 0, 'anu']
  };
  // Ark-Skills: [Nummer in den Dateien (0 = kam noch nicht vor), Name im Spiel, Art, Energie, Dauer Sek., Abklingzeit Sek., Wirkung DE, Wirkung EN]
  const SKL = [
    [0, 'Running Charge', 'buff', 40, 60, 600, 'Eigene Märsche im Gebiet (bis 30) laufen doppelt so schnell.', 'Own marches in the area (up to 30) move twice as fast.'],
    [0, 'Swift Stride', 'buff', 60, 60, 720, 'Alle eigenen Märsche laufen 50 % schneller.', 'All own marches move 50% faster.'],
    [0, 'Hard Push', 'buff', 40, 480, 480, 'Eigene Rallys laufen 50 % schneller und machen 30 % mehr Schaden.', 'Own rallies move 50% faster and deal 30% more damage.'],
    [0, 'War Drums', 'buff', 60, 180, 480, 'Bis zu 30 eigene Märsche bekommen 80 % mehr Angriff.', 'Up to 30 own marches get 80% more attack.'],
    [56, 'Total Vision', 'buff', 80, 180, 720, '60 Sekunden lang weite Sicht, dazu machen alle eigenen Märsche 3 Minuten lang 10 % mehr Schaden.', 'Wide vision for 60 seconds, and all own marches deal 10% more damage for 3 minutes.'],
    [0, 'Fire Arrows', 'buff', 40, 180, 600, 'Bis zu 30 eigene Märsche: Schaden aus der Ferne +40 %, Reichweite +20 %.', 'Up to 30 own marches: ranged damage +40%, range +20%.'],
    [0, 'Tear Down', 'buff', 20, 180, 360, '40 % mehr Angriff gegen ein gewähltes Gebäude.', '40% more attack against one chosen building.'],
    [0, 'Mystical Formation', 'buff', 60, 180, 480, 'Bis zu 30 eigene Märsche bekommen 50 % mehr Verteidigung.', 'Up to 30 own marches get 50% more defense.'],
    [0, 'Valiant Stand', 'buff', 20, 180, 360, '25 % mehr Verteidigung in einem gewählten Gebäude.', '25% more defense inside one chosen building.'],
    [52, 'To The Death!', 'buff', 120, 60, 3600, 'Bis zu 30 eigene Märsche: doppelter Schaden und 30 % weniger kassierter Schaden, dafür keine Heilung.', 'Up to 30 own marches: double damage and 30% less damage taken, but no healing.'],
    [109, 'Nomarch', 'buff', 120, 300, 3600, 'Gebäude werden 60 Sekunden schneller eingenommen und geben 30 % mehr Punkte. 20 % mehr Schaden gegen Gebäude, 20 % weniger kassierter Schaden in Garnisonen.', 'Buildings are captured 60 seconds faster and give 30% more points. 20% more damage against buildings, 20% less damage taken in garrisons.'],
    [55, 'Dust Up', 'debuff', 40, 180, 600, 'Alle Gegner sehen nur noch halb so weit und machen 10 % weniger Schaden.', 'All enemies see only half as far and deal 10% less damage.'],
    [0, 'Bog Down', 'debuff', 80, 60, 720, 'Gegner im Gebiet: 50 % langsamer, 30 % weniger Verteidigung, 50 % weniger Heilung.', 'Enemies in the area: 50% slower, 30% less defense, 50% less healing.'],
    [54, 'Master Strategy', 'neutral', 120, 180, 3600, 'Nach 20 Sekunden springen bis zu 30 eigene Märsche an den gewählten Ort, danach 3 Minuten lang 50 % mehr Angriff.', 'After 20 seconds up to 30 own marches jump to the chosen place, then 50% more attack for 3 minutes.'],
    [50, 'Sneaky Tactics', 'neutral', 60, 120, 900, 'Bis zu 30 eigene Märsche sind unsichtbar und 50 % schneller. Wer angreift, macht 60 Sekunden lang 30 % mehr Schaden.', 'Up to 30 own marches are invisible and 50% faster. Attacking gives 30% more damage for 60 seconds.'],
    [0, 'Sunsailer', 'neutral', 100, 600, 1800, 'Zwei Barken, nach 60 Sekunden bereit. Beide Teams können damit springen und sind danach 10 Sekunden lang 50 % schneller. Hält 10 Minuten oder 50 Märsche.', 'Two barques, ready after 60 seconds. Both teams can jump with them and are 50% faster for 10 seconds. Lasts 10 minutes or 50 marches.'],
    [49, 'Desert Storm', 'dmg', 60, 10, 600, 'Schaden an bis zu 30 Gegnern im Gebiet, sie verlieren dazu 2 % ihrer Truppen und sind 10 Sekunden lang sichtbar. Wirkt nicht auf Gebäude.', 'Damages up to 30 enemies in the area; they also lose 2% of their troops and stay visible for 10 seconds. No effect on buildings.'],
    [0, 'Inferno', 'dmg', 120, 18, 1800, 'Nach 30 Sekunden brennt das Gebiet 18 Sekunden lang: alle 3 Sekunden verliert die Hälfte der Märsche dort 20 % ihrer Truppen. Trifft beide Teams.', 'After 30 seconds the area burns for 18 seconds: every 3 seconds half of the marches there lose 20% of their troops. Hits both teams.'],
    [0, 'Heaven\u2019s Grace', 'heal', 80, 20, 1200, 'Heilt 20 Sekunden lang jede Sekunde leicht Verwundete.', 'Heals slightly wounded troops every second for 20 seconds.'],
    [0, 'Timely Support', 'heal', 60, 180, 720, 'Das War Camp heilt mit 300 % Tempo.', 'The War Camp heals at 300% speed.'],
    [86, 'Energetic', 'en', 40, 300, 1200, 'Energie lädt 150 % schneller, andere Skills bringen 50 % mehr Energie.', 'Energy charges 150% faster, other skills give 50% more energy.'],
    [84, 'Stocking Up', 'en', 40, 600, 900, 'Je 3 abgelieferte Proviant (höchstens 1.500) gibt es 0,15 % der Energie-Leiste.', 'Every 3 delivered provisions (max 1,500) give 0.15% of the energy bar.'],
    [108, 'Time Warp', 'en', 120, 0, 3600, 'Setzt alle Abklingzeiten zurück und der nächste Skill ist gratis.', 'Resets all cooldowns and makes the next skill free.'],
    [0, 'Insatiable Desire', 'en', 40, 300, 600, 'Karawanen sammeln 50 % schneller.', 'Caravans gather 50% faster.'],
  ];
  const SKX = new Map(SKL.filter((x) => x[0]).map((x) => [x[0], x])), SKILL = { 53: 'Hidden Sentry' };
  // Manche Matches benutzen andere Nummern für dieselben Skills (erkannt an Kosten, Abklingzeit und Reihenfolge)
  const SKA = { 70: 52, 73: 55, 167: 49, 171: 53, 204: 84, 206: 108, 207: 109 }, ska = (x) => SKA[x] || x;
  function normSk(d) {   // gleiche Nummern für alle Matches; Skills ohne Ort (0/0 oder −1/−1) haben keine Koordinaten
    if (d._ska) return d; Object.defineProperty(d, '_ska', { value: 1, enumerable: false });
    for (const u of d.as || []) { const o = u[2]; u[2] = ska(o); if (u[6] === '?' && SKI[u[2]] && ['team', 'next', 'spot'].includes(SKI[u[2]][4])) u[6] = SKI[u[2]][4]; if (u[4] != null && u[4] <= 0 && u[5] <= 0) { u[4] = null; u[5] = null; } }
    for (const e of d.ev || []) if (e[1] === 'sk') { e[3] = ska(e[3]); if (e[6] != null && e[6] <= 0 && e[7] <= 0) { e[6] = null; e[7] = null; } }
    for (const c of d.cds || []) c[2] = ska(c[2]); for (const b of d.bf || []) if (b[1] === 0) b[2] = ska(b[2]); return d;
  }
  // Map-Skills: [Energie-Kosten, Abklingzeit Sek., Wirkung (Skill-Nr. in der Effektliste), Dauer Sek., Art]
  //   Art: own = eigene Märsche (höchstens 30), foe = gegnerische Märsche, near = Gegner im Umkreis (geschätzt), team = ganzes Team, next = nächster Skill
  const SKI = { 86: [40, 1200, 0, 300, 'team'], 55: [40, 600, 18037, 180, 'foe'], 49: [60, 600, 0, 10, 'near'], 109: [120, 0, 0, 300, 'team'], 53: [0, 150, 0, 0, 'spot'], 52: [120, 0, 522, 60, 'own'], 108: [120, 0, 0, 0, 'next'], 84: [40, 900, 0, 0, 'team'], 54: [120, 0, 649, 180, 'own'], 50: [60, 900, 575, 120, 'any'], 56: [80, 720, 0, 0, 'team'] };
  // Aktiver Skill je Kommandant (aus den Kampfberichten) und wie viele Gegner ein Flächen-Skill höchstens trifft
  const ACT = {7:25,1:61,135:193,138:196,575:411,619:437,579:417,187:254,611:426,540:389,148:209,103:143,578:415,595:420,545:393,576:412,509:362,179:243,129:184,194:258,185:251,620:438,195:364,596:423,182:246,6:63,177:241,113:155,459:377,191:316,197:309,98:129,506:359,186:306,539:388,616:429,184:252,131:187,183:247,192:315,623:461,99:135,140:198,621:449,624:464,503:356,622:1842,612:427,146:206,190:311,189:314,198:373,108:1275,175:239,196:1688,147:208,145:1427,115:158,64:90,8:1014,4:62,572:413,116:161,125:178,127:180,102:1249,573:414,15:66};
  const AOE_MAX = { 6: 5, 115: 3, 135: 3, 140: 3, 148: 3, 177: 5, 179: 5, 185: 5, 186: 5, 187: 3, 189: 3, 540: 3, 545: 5, 575: 5, 578: 3, 596: 3, 619: 3, 620: 3, 621: 3, 624: 5 };
  // Truppen: 1–20 = Stufe 1–5 × (Infanterie, Kavallerie, Bogen, Belagerung); 100er = Zivilisations-Einheiten
  // Schwächungen (Debuffs): Nummer im Spiel → [Name DE, Name EN, Zeichen, Art des Werts: p = Prozent, z = Zahl]. 1 und 2 sind eigene Nummern.
  const DBN = {
    3050: ['Angriff', 'Attack', 'sword', 'p'], 3052: ['Kavallerie-Angriff', 'Cavalry attack', 'sword', 'p'], 4050: ['Verteidigung', 'Defense', 'shield', 'p'], 5020: ['Gesundheit', 'Health', 'heart', 'p'], 6050: ['Marschtempo', 'March speed', 'slow', 'p'],
    10003: ['macht weniger Schaden', 'deals less damage', 'sword', 'p'], 10009: ['macht weniger normalen Schaden', 'deals less normal damage', 'sword', 'p'], 10105: ['weniger Heilung', 'less healing', 'heal', 'p'],
    10102: ['kassiert mehr Schaden', 'takes more damage', 'boom', '+'], 10106: ['kassiert mehr normalen Schaden', 'takes more normal damage', 'boom', '+'], 10107: ['kassiert mehr Skill-Schaden', 'takes more skill damage', 'boom', '+'], 15102: ['kassiert mehr Schmetterschaden', 'takes more smite damage', 'boom', '+'], 17402: ['kassiert mehr Kombo-Schaden', 'takes more combo damage', 'boom', '+'],
    1: ['Zerrissen (mehr Schaden durch Achilleus)', 'Sundered (more damage from Achilles)', 'boom', ''], 2: ['Brennen', 'Burn', 'drop', ''], 10014: ['Zusatzschaden', 'Extra damage', 'drop', ''],
    12007: ['Wut', 'Rage', 'bolt', 'z'], 12036: ['bekommt Wut langsamer', 'gains rage slower', 'bolt', 'p'], 9001: ['Schweigen (kein Skill)', 'Silenced (no skill)', 'mute', '']
  };
  // Rohwert → [Nummer, Wert]; Nummern, die keine Schwächung sind, ergeben null
  function dbCode(ty, v) {
    if (ty === 15004) { const c = Math.round(v); return c === 4050 || c === 5020 || c === 6050 ? [c, 0] : null; }   // stapelbar, ohne Prozentwert
    if (ty === 90000) return v === 4233 ? [1, 0] : v === 3952 || v === 3953 ? [2, 0] : null; if (ty === 90001) return v === 100 ? [2, 0] : null; if (ty === 90003) return v === 4656 ? [15102, 0] : null;
    if (ty === 10014 || ty === 9001) return [ty, 0]; return DBN[ty] && ty > 2 ? [ty, Math.round(v * 1000) / 1000] : null;
  }
  // Für Replays vor Version 7 (dort steht nur der Kommandant): was sein Skill beim Gegner auslöst
  const HDB = { 100: [3052], 103: [3050], 108: [9001], 110: [10014, 4050], 113: [6050], 129: [10105], 135: [10014, 6050], 138: [4050], 140: [5020, 10014], 146: [10107, 6050], 179: [10003], 182: [6050], 184: [3050, 10106], 185: [6050, 10003], 187: [4050, 6050], 190: [4050, 6050], 195: [6050], 197: [10102, 3050, 4050, 9001], 198: [10014], 503: [4050], 506: [10009, 10014], 509: [12007], 539: [10106, 2], 540: [12007, 10014], 575: [6050, 1], 576: [10106, 10003, 12007], 578: [17402], 579: [4050], 595: [4050], 611: [4050], 612: [3050], 619: [3050, 6050], 620: [10105, 6050, 4050], 621: [6050], 622: [3050, 10106], 624: [10014] };
  const TROOP_U = { 105: ['Axtwerfer', 'Throwing Axeman', 0], 106: ['Elite-Axtwerfer', 'Elite Throwing Axeman', 0], 107: ['Teutonenritter', 'Teutonic Knight', 1], 108: ['Elite-Teutonenritter', 'Elite Teutonic Knight', 1],
    109: ['Konquistador', 'Conquistador', 1], 110: ['Elite-Konquistador', 'Elite Conquistador', 1], 111: ['Zhugenu', 'Chu-Ko-Nu', 2], 112: ['Elite-Zhugenu', 'Elite Chu-Ko-Nu', 2],
    117: ['Kataphrakt', 'Cataphract', 1], 118: ['Elite-Kataphrakt', 'Elite Cataphract', 1], 119: ['Mamluk', 'Mamluke', 1], 120: ['Elite-Mamluk', 'Elite Mamluke', 1],
    121: ['Janitschar', 'Janissary', 2], 122: ['Elite-Janitschar', 'Elite Janissary', 2], 127: ['Argyraspiden', 'Argyraspides', 0], 128: ['Elite-Argyraspiden', 'Elite Argyraspides', 0] };
  const TCAT = [['Infanterie', 'Infantry'], ['Kavallerie', 'Cavalry'], ['Bogen', 'Archers'], ['Belagerung', 'Siege']];
  const EN = () => { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } };
  const L = (de, en) => (EN() ? en : de);
  // Fenster der Seite (ui.js); ohne ui.js, etwa im App-Overlay, passiert nichts
  const DLG = { confirm: (m, o) => (root.UI ? root.UI.confirm(m, o) : Promise.resolve(false)), alert: (m, o) => (root.UI ? root.UI.alert(m, o) : Promise.resolve()), prompt: (m, d, o) => (root.UI ? root.UI.prompt(m, d, o) : Promise.resolve(null)), form: (m, f, o) => (root.UI && root.UI.form ? root.UI.form(m, f, o) : root.UI ? root.UI.prompt(m, f[0].v, o).then((x) => (x == null ? null : Object.assign(Object.fromEntries(f.map((q) => [q.k, q.v])), { [f[0].k]: x }))) : Promise.resolve(null)) };
  const heroName = (id) => { const h = HN[id]; return h ? (EN() && h[1] ? h[1] : h[0]) : (id ? '#' + id : ''); };
  const troopCat = (id) => (TROOP_U[id] ? TROOP_U[id][2] : id >= 1 && id <= 20 ? (id - 1) % 4 : -1);
  const troopName = (id) => { if (TROOP_U[id]) return L(TROOP_U[id][0], TROOP_U[id][1]); const c = troopCat(id); return c < 0 ? (id ? '#' + id : '–') : `${L('Stufe', 'T')}${Math.floor((id - 1) / 4) + 1} ${L(TCAT[c][0], TCAT[c][1])}`; };
  const BLDK = { 26: ['Iset', 'Iset'], 27: ['Seth', 'Seth'], 28: ['Obelisk', 'Obelisk'], 109: ['Obelisk', 'Obelisk'], 22: ['Krieg', 'War'], 49: ['Krieg', 'War'], 23: ['Leben', 'Life'], 50: ['Leben', 'Life'], 24: ['Himmel', 'Sky'], 25: ['Wüste', 'Desert'] };      // kurze Namen für die Gebäude-Leiste
  const bldKurz = (cfg) => (BLDK[cfg] ? L(BLDK[cfg][0], BLDK[cfg][1]) : bldName(cfg));
  const bldName = (cfg) => (BLD[cfg] ? L(BLD[cfg][0], BLD[cfg][1]) : L('Gebäude ', 'Building ') + cfg);
  const skillName = (id) => (SKX.has(id) ? SKX.get(id)[1] : SKILL[id] || 'Map-Skill ' + id);
  const skillTxt = (id) => (SKX.has(id) ? L(SKX.get(id)[6], SKX.get(id)[7]) : id === 53 ? L('Ein versteckter Wachposten, der Gegner sichtbar macht. Kostet keine Energie.', 'A hidden sentry that reveals enemies. Costs no energy.') : '');
  // Art des Skills als farbiges Schild
  const SKK = { buff: ['Buff', 'Buff', '#4ade80'], debuff: ['Debuff', 'Debuff', '#f87171'], neutral: ['Neutral', 'Neutral', '#93c5fd'], dmg: ['Schaden', 'Damage', '#fb923c'], heal: ['Heilung', 'Healing', '#5eead4'], en: ['Energie & Sammeln', 'Energy & gathering', '#fde047'] };
  const skTag = (id) => { const x = typeof id === 'string' ? id : (SKX.get(id) || [])[2], q = SKK[x]; return q ? `<span class="alv-skt" style="color:${q[2]};border-color:${q[2]}66">${L(q[0], q[1])}</span>` : ''; };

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
  const r1 = (v) => Math.round(v * 10) / 10, r3 = (v) => Math.round(v * 1000) / 1000;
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
    const BUF = new Map();              // Team-Buffs (924): Team|Quelle|Ende → [Team, Quelle, Wirkung, Wert, von, bis]
    const BOS = [], GBR = [];           // Anubis-Bosse (9980/9982/9903) · Kampfberichte an Gebäuden (7019)
    const BM = new Map(), bmOut = [];    // wer greift wen an: Angreifer → Map(Ziel → [von, bis])
    const SKD = new Map();               // Skill-Wirkung je Team|Kommandant: [Einsätze, Treffer, Schaden, max. Ziele]
    const HOME = new Map();              // Start-Platz jeder Stadt (Zurücksetzen dorthin zählt nicht als Teleport)
    const DT = new Map();                // Schaden nach Art je Spieler: [Normal, Konter, aktiver Skill, andere Skills] ausgeteilt, dann kassiert
    const HB2 = new Map();               // Treffer je Ziel-Marsch und Angreifer: Ziel → Map(Angreifer → [Schaden, letzter Treffer])
    const BU = new Map();                // Buffs/Debuffs von anderen: Ziel → Map(Verursacher|Kommandant → [von, bis, Anzahl, …])
    const DB = new Map();                // Schwächungen durch Gegner mit Art und Wert: Ziel → Map(Verursacher|Kommandant|Nummer|Wert|Rüstung → [von, bis, Anzahl, …])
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
    const bossOf = (oid) => { for (const b of BOS) if (b.oid === oid) return b; return null; };
    function hit(a, tg, v, k, tt) {   // ein Treffer: a → tg
      if (BOS.length && v) { const b_ = bossOf(tg); if (b_) { const m_ = M.get(a), id_ = m_ && m_.pid; if (id_) b_.d.set(id_, (b_.d.get(id_) || 0) + v); } }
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
                let Q = BU.get(tg); if (!Q) { Q = new Map(); BU.set(tg, Q); } const k = a + '|' + hero; let L_ = Q.get(k); if (!L_) { L_ = []; Q.set(k, L_); } const n = L_.length, e_ = tt + Math.max(10, Math.min(600, du * 10)); if (n && tt <= L_[n - 2] + 50) { L_[n - 2] = Math.max(L_[n - 2], e_); L_[n - 1]++; } else L_.push(tt, e_, 1);
                const dc = dbCode(one(q, 2) || 0, one(q, 3) || 0); if (dc && OAL.get(tg) !== OAL.get(a)) { let D_ = DB.get(tg); if (!D_) { D_ = new Map(); DB.set(tg, D_); } const kk = a + '|' + hero + '|' + dc[0] + '|' + dc[1] + '|' + (h.some((x) => x[0] === 6) || sk >= 20000 ? 1 : 0); let G_ = D_.get(kk); if (!G_) { G_ = []; D_.set(kk, G_); } const z = G_.length, e2 = tt + (du ? Math.max(10, Math.min(600, du * 10)) : dc[0] === 12007 ? 20 : 50); if (z && tt <= G_[z - 2] + 10) { G_[z - 2] = Math.max(G_[z - 2], e2); G_[z - 1]++; } else G_.push(tt, e2, 1); } }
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
          case 924: {   // Team-Buffs mit Ablaufzeit: Ark-Skills, Allianz-Skills, Anubis, Start-Tempo
            const E = pb(raw), Q = E && sub(E, 2); if (!Q) break; const al = one(E, 3) || 0, tt = T(ts);
            for (const v of all(Q, 1)) { if (!(v instanceof Uint8Array)) continue; const q = pb(v); if (!q) continue; const en = one(q, 6) || 0; if (!en) continue; const key = str(one(q, 1)); if (!/^(mapskill|alliance_skill|egypt_boss|dungeon)\./.test(key)) continue; const k = al + '|' + key + '|' + en; if (BUF.has(k)) continue; const st_ = one(q, 7) || 0; BUF.set(k, [al, key, one(q, 3) || 0, one(q, 5) || 0, st_ ? T(st_ * 1000) : tt, T(en * 1000)]); }
            break;
          }
          case 9980: {   // Anubis-Altäre: 3 = Boss lebt
            const E = pb(raw); if (!E) break;
            for (const v of all(E, 1)) { const q = pb(v); if (!q || one(q, 3) !== 3) continue; const z = sub(q, 6), o = sub(z, 3), oid = o ? one(o, 1) : 0, p = xy(sub(q, 2)); if (!oid || bossOf(oid)) continue; BOS.push({ oid, a: one(q, 1) || 0, w: one(q, 4) || 0, x: p ? r1(p[0]) : 0, y: p ? r1(p[1]) : 0, t: T(ts), k: null, al: 0, pid: 0, h: new Map(), d: new Map() }); }
            break;
          }
          case 9982: {   // Anubis besiegt: Team und Spieler mit dem letzten Schlag
            const E = pb(raw), z = E && sub(E, 3); if (!z) break; const a = one(z, 5) || 0, w = one(z, 4) || 0; const b = [...BOS].reverse().find((x) => x.a === a && x.w === w && x.k == null); if (b) { b.k = T(ts); b.al = one(E, 1) || 0; b.pid = one(E, 4) || 0; }
            break;
          }
          case 9903: {   // Angriff des Bosses: wer getroffen wurde
            const E = pb(raw), p = E && xy(sub(E, 10)), tg = E ? one(E, 9) : 0; if (!p || !M.has(tg)) break; let b = bossOf(one(E, 5)); if (!b) for (const x of BOS) if (x.k == null && Math.hypot(x.x - p[0], x.y - p[1]) < 30) b = x; if (b) b.h.set(tg, (b.h.get(tg) || 0) + 1);
            break;
          }
          case 7019: {   // Kampfbericht an einem Gebäude (nur Kampfwerte, Gerätekennungen bleiben liegen)
            const E = pb(raw), o = E ? one(E, 1) : 0; if (!o || !B.has(o)) break; let A_ = null; try { A_ = JSON.parse(str(one(E, 2))); } catch (e) { break; }
            for (const r of Array.isArray(A_) ? A_ : []) if (r && r.SelfChar && r.SelfChar.HId) GBR.push([B.get(o).i, r]);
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
          case 3606: { const E = pb(raw); if (E && one(E, 1)) USE.push([T(ts), one(E, 8) || 0, ska(one(E, 1)), one(E, 5) || 0, xy(sub(E, 4))]); break; }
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
    //   Das Spiel meldet Wut nur im Kampf. Rund 5 Sek. nach dem letzten Treffer verfällt sie – dafür kommt keine Meldung, also hier selbst auf 0 setzen.
    function rage(oid, tE_) {
      const Q = RGE.get(oid); if (!Q || Q.length < 6) return null; const rg = []; let pr = 0, st = null, lc = null, first = -1, c = 0, gain = 0, lost = 0, ds = 0, dn = 0, cap = 1000, lp = null;
      const push = (t, v) => { const n = rg.length; if (n && rg[n - 2] >= t) rg[n - 1] = v; else rg.push(t, v); };
      const out = (n) => { push(lp[0], lp[1]); if (lp[1] > 0) { push(lp[0] + RAGE_OUT - 5, lp[1]); push(lp[0] + RAGE_OUT, 0); } if (n != null && n > lp[0] + RAGE_OUT) push(n - 1, 0); lost += pr; pr = 0; lc = null; st = null; };
      for (let i = 0; i < Q.length; i += 3) {
        const t = Q[i], r = Q[i + 1], x = Q[i + 2], p = Math.min(100, Math.round(100 * r / x)); cap = x;
        if (lp && t - lp[0] > RAGE_GAP) { out(t); lp = [t - 1, 0]; }
        const cast = r < pr * 0.6 && pr >= x && t - lp[0] <= 20;
        if (st == null) st = t;
        if (r > pr) gain += r - pr; else if (r < pr && !cast) lost += pr - r;
        if (cast) { c++; if (first < 0 && t - st <= 600) first = Math.round((t - st) / 10); if (lc != null && t - lc <= 300) { ds += (t - lc) / 10; dn++; } lc = t; }
        else if (r < pr * 0.6) { st = t; lc = null; }
        const n = rg.length; if (!n) push(t, p); else if (Math.abs(p - rg[n - 1]) >= 9 || cast) { if (lp && (cast || lp[0] - rg[n - 2] > 15)) push(lp[0], lp[1]); push(t, p); }
        pr = r; lp = [t, p];
      }
      if (lp) { if (tE_ != null && tE_ - lp[0] > RAGE_GAP) out(null); else push(lp[0], lp[1]); }
      return c || gain ? { rg, rw: [c, 0, Math.round(gain), Math.round(lost), Math.round(pr), first, Math.round(ds), dn, cap] } : null;
    }
    // Aktivität: Sekunden mit einem Gegner in Reichweite (14 Felder) und davon untätig (kein Angriff in ±30 s, keine Bewegung)
    const act_ = new Map();
    function activity() {
      const L_ = [...M.values()].filter((m) => m.pid && m.pid < 1e13 && m.o.length); const bd_ = [...B.values()];
      for (let t = 1900; t < T(tLast); t += 20) {
        const P_ = []; for (const m of L_) { if ((m.s == null ? m.o[0][0] : m.s) > t || (m.e != null && m.e <= t)) continue; let k = 0; for (let i = 0; i < m.o.length && m.o[i][0] <= t; i++) k = i; const o = m.o[k], p = posAt(o, t), q = posAt(o, t + 10); P_.push([m, p[0], p[1], Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.05]); }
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
      if (m.wv.size) row.w = [...m.wv.values()].map((x) => { x[5] = Math.round(x[5]); return x; }); row.dt = m.dt.map(Math.round); const ra = rage(m.oid, e); if (ra) { row.rg = ra.rg; row.rw = ra.rw; }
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
      const V_ = DB.get(oid); if (V_) { const o = []; for (const [k, L_] of V_) { const [a, h, c, v, g] = k.split('|').map(Number); if (mi.has(a)) o.push([mi.get(a), h, c, v, g, ...L_]); } if (o.length) m.dbf = o; }   // [Marsch, Kommandant, Nummer, Wert, Rüstung, von, bis, Anzahl, …]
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
    // Team-Buffs, Anubis und Kampfberichte an Gebäuden (ab Format 8)
    //   bf = [Team (−1 = beide), Quelle (0 Ark-Skill, 1 Allianz-Skill, 2 Anubis, 3 Start), Skill, Wirkung, Wert, von, bis]
    const bf = [...BUF.values()].map(([a, k, ef, v, f, t]) => { const p = k.split('.'), q = ['mapskill', 'alliance_skill', 'egypt_boss', 'dungeon'].indexOf(p[0]); return [a ? ai(a) : -1, q, q === 2 ? 0 : +p[1] || 0, ef, r3(v), f, Math.min(t, T(tLast))]; }).filter((x) => x[6] > x[5]).sort((a, b) => a[5] - b[5]);
    //   bos = [Altar, Welle, x, y, erscheint, besiegt (−1), Team, Spieler, [[Spieler, Treffer durch den Boss, Schaden am Boss], …]]
    const bos = BOS.map((b) => { const Q = new Map(), g = (p) => { let q = Q.get(p); if (!q) { q = [p, 0, 0]; Q.set(p, q); } return q; }; for (const [o, n] of b.h) { const m = M.get(o); if (m && pi.has(m.pid)) g(pi.get(m.pid))[1] += n; } for (const [p, v] of b.d) if (pi.has(p)) g(pi.get(p))[2] += Math.round(v); return [b.a, b.w, b.x, b.y, b.t, b.k == null ? -1 : b.k, b.al ? ai(b.al) : -1, pi.has(b.pid) ? pi.get(b.pid) : -1, [...Q.values()]]; });
    //   ge = Ausrüstung der Garnisons- und Rally-Leader: [Spieler, H1, H2, Formation, [[Platz, Teil, Zusatz, Stufe], …], [[Platz, Stück, Zusatz, Wirkung, Wert, …], …]]
    //   gb = [Gebäude, von, bis, Team, Leader-Ausrüstung, [t, Truppen, …], [[t, +1 kommt/−1 geht, Spieler, H1, H2, Truppen], …], [[Spieler, H1, H2], …], [[Spieler, H1, H2, Team, von, bis, Rally-Mitglieder|0, Ausrüstung, Schwerverw. Garnison, Schwerverw. Angreifer, Leichtverw. Garnison, Leichtverw. Angreifer, Truppen Angreifer], …]]
    const ge = [], gKey = new Map(); const gear = (c) => {
      const eq = []; for (const m of String(c.HEq || '').matchAll(/(\d+):(\d+)_(\d+):(\d+)/g)) eq.push([+m[1], +m[2], +m[3], +m[4]]); const ar = Object.entries(c.HWBs || {}).filter(([, w]) => w && w.Id).map(([k, w]) => [+k, parseInt(w.Id, 10) || 0, String(w.Affix || ''), ...[].concat(...String(w.Buffs || '').split(';').filter(Boolean).map((b) => { const q = b.split('_'); return [+q[0], r3(+q[1])]; }))]);
      if (!eq.length && !ar.length) return -1; const x = [pi.get(c.PId), c.HId || 0, c.HId2 || 0, c.HFMs || 0, eq, ar], k = JSON.stringify(x); if (!gKey.has(k)) { gKey.set(k, ge.length); ge.push(x); } return gKey.get(k); };
    const gb = GBR.map(([bi, r]) => {
      const S = r.SelfChar, t_ = (x) => T(r.Bts * 1000) + (x - r.Btk) * 10; if (!pi.has(S.PId)) return null; const u = (q) => [pi.has(q.PId) ? pi.get(q.PId) : -1, q.HId || 0, q.HId2 || 0];
      const at = Object.values(r.Attacks || {}).filter((a) => a && a.CIdt && pi.has(a.CIdt.PId) && a.Damage && a.Kill).map((a) => { const O_ = Object.values(a.OTs || {}), D = a.Damage, K = a.Kill; return [...u(a.CIdt), ai(a.CIdt.AId), t_(a.Bts), t_(a.Ets), O_.length > 1 ? O_.map(u) : 0, O_.length > 1 ? gear(a.CIdt) : -1, D.BadHurt || 0, K.BadHurt || 0, D.Hurt || 0, K.Hurt || 0, K.InitMax || 0]; });
      const sm = []; let l = -1; for (const x of r.Samples || []) { if (x.Cnt === l) continue; l = x.Cnt; sm.push(t_(x.T), x.Cnt || 0); }
      return [bi, T(r.Bts * 1000), T(r.Ets * 1000), ai(S.AId), gear(S), sm, (r.Events || []).filter((e) => e && e.AssistUnits && (e.Et === 18 || e.Et === 26)).map((e) => [t_(e.T), e.Et === 18 ? 1 : -1, ...u(e.AssistUnits), e.AssistUnits.Cnt || 0]), Object.values(r.STs || {}).map(u), at];
    }).filter((x) => x && x[8].length).sort((a, b) => a[1] - b[1]);
    return { v: VERSION, id: matchId, t0, start: mStart || t0, end: mEnd || (t0 + 3600000), dur: tEnd, al, pl, bd: bl, bo: boo, ct: cto, m: marches, sc: sco, kl: klo, ev: evo, ht, fin, n: nMsg, rs: rso, gat, gr, dmg: dmo, scs: scso, scout: sco_, sko, lan, ry, kf, prof, bm, skd, gd, en, cds, as, dtp, bf, bos, ge, gb };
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
  // Wut verfällt etwa 5 Sek. nach dem letzten Treffer (Zehntelsekunden); ab dieser Pause zwischen zwei Meldungen war der Marsch sicher aus dem Kampf
  const RAGE_OUT = 50, RAGE_GAP = 72;
  // Ältere Replays (vor Version 6): derselbe Verfall nachträglich im gespeicherten Verlauf, Skills nur bei voller Leiste
  function rageFix(m) {
    const g = m.rg, w = m.rw; if (!g || !w || g.length < 4) return; const cap = w[8] || 1000, o = [g[0], g[1]]; let c = 0, bad = 0, gain = g[1], lost = 0, st = g[0], lc = null, first = -1, ds = 0, dn = 0, lt = g[0], lv = g[1]; const push = (t, v) => { if (t > o[o.length - 2]) o.push(t, v); else o[o.length - 1] = v; };
    for (let i = 2; i < g.length; i += 2) {
      const t = g[i]; let v = g[i + 1]; const gap = t - lt, same = Math.abs(v - lv) < 9, more = i + 2 < g.length; if (v < lv * 0.6 && lv >= 85 && (gap > 20 || lv < 99)) bad++;
      if (gap > RAGE_GAP && (!same || gap > 150)) { if (lv > 0) { push(lt + RAGE_OUT - 5, lv); push(lt + RAGE_OUT, 0); } push(t - 1, 0); lost += lv; gain += v; lc = null; st = t; if (same && more && g[i + 2] - t > 3) v = Math.min(v, lv); }
      else if (v < lv * 0.6 && lv >= 99 && gap <= 20) { c++; if (first < 0 && t - st <= 600) first = Math.round((t - st) / 10); if (lc != null && t - lc <= 300) { ds += (t - lc) / 10; dn++; } lc = t; gain += v; }
      else if (v < lv) { lost += lv - v; if (v < lv * 0.6) { st = t; lc = null; } } else gain += v - lv;
      push(t, v); lt = t; lv = v;
    }
    let rest = lv; if (m.e - lt > RAGE_GAP) { if (lv > 0) { push(lt + RAGE_OUT - 5, lv); push(lt + RAGE_OUT, 0); } lost += lv; rest = 0; }
    m.rg = o; const q = cap / 100; m.rw = [Math.max(c, w[0] - bad), w[1], Math.round(gain * q), Math.round(lost * q), Math.round(rest * q), first, Math.round(ds), dn, cap];
  }
  // ======================================================================
  //  Wut-Tempo: Zeit von 0 bis zum ersten Skill und Zyklus im Dauerkampf
  // ======================================================================
  // Je Marsch: f = Sekunden von 0 bis zum ersten Skill (jeder Kampf, der bei 0 anfängt), c = Sekunden von Skill zu Skill ohne Kampfpause, k = Zeitpunkte aller Skills
  function tempoOf(m) {
    if (m._tm) return m._tm; const g = m.rg, o = m._tm = { f: [], c: [], k: [] }; if (!g || g.length < 4) return o;
    let zero = g[1] === 0, st = g[1] <= 35 ? g[0] : null, lc = null, stall = false, lt = g[0], lv = g[1];
    for (let i = 2; i < g.length; i += 2) {
      const t = g[i], v = g[i + 1], gap = t - lt;
      if (v === 0 && (zero || gap <= 5)) { zero = true; st = null; lc = null; }                                  // Kampf vorbei, Wut verfallen
      else if (zero) { zero = false; stall = false; lc = null; st = v <= 35 ? lt : null; }                        // neuer Kampf beginnt bei 0
      else if (lv >= 99 && v < lv * 0.6 && gap <= 20) { o.k.push(t); if (st != null && t - st <= 600) o.f.push((t - st) / 10); st = null; if (lc != null && !stall && t - lc <= 300) o.c.push((t - lc) / 10); lc = t; stall = false; }
      else { if (v < lv * 0.6) { st = null; lc = null; } if (gap > 25 && v - lv < 9 && lv < 99) stall = true; }    // Kampfpause: dieser Abstand zählt nicht als Dauerkampf
      lt = t; lv = v;
    }
    return o;
  }
  // Mitte ohne Ausreißer: Durchschnitt der mittleren 60 %, bei wenigen Werten der Median
  const midOf = (a) => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), n = b.length; if (n < 5) return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; const u = Math.floor(n * 0.2), z = b.slice(u, n - u); return z.reduce((x, y) => x + y, 0) / z.length; };
  const per60 = (f, c) => (f == null || c == null || !(c > 0) ? null : f > 60 ? 0 : 1 + Math.floor((60 - f) / c + 1e-9));   // Skills in 60 Sekunden Dauerkampf
  // Kurzwerte für „Alle Matches“: [Spieler-ID, Name, Team, Kommandant 1, Kommandant 2, 0→Skill, Anzahl, Zyklus, Anzahl]
  function rtOf(d) {
    const M_ = new Map(); let any = false;
    for (const m of d.m) { if (!m.rg) continue; any = true; if (m.rb || m.mem || !m.h[0] || !d.pl[m.p]) continue; const T = tempoOf(m); if (!T.f.length && !T.c.length) continue; const k = m.p + '|' + m.h[0] + '|' + (m.h[1] || 0); let q = M_.get(k); if (!q) { q = [m, [], []]; M_.set(k, q); } q[1].push(...T.f); q[2].push(...T.c); }
    if (!any) return null; const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
    return [...M_.values()].filter((q) => q[1].length + q[2].length >= 3).map(([m, f, c]) => [d.pl[m.p][0], d.pl[m.p][1], d.pl[m.p][2], m.h[0], m.h[1] || 0, r1(midOf(f)), f.length, r1(midOf(c)), c.length]);
  }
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
  // ---- Sammler, Fahrten, Märsche draußen und Pausen: reine Rechnung aus dem Replay (Ansicht und „Alle Matches“ nutzen dasselbe)
  const busyOf = (R) => { const B_ = R.rs.map(() => []), open = new Map(); for (const g of R.gat) { if (g[4] === 2) open.set(g[1], [g[0], null, g[2]]); else if (g[4] === 0 && open.has(g[1])) { const x = open.get(g[1]); x[1] = g[0]; B_[g[1]].push(x); open.delete(g[1]); } } for (const [i, x] of open) { x[1] = R.rs[i][4]; B_[i].push(x); } return B_; };
  const cityOf = (R) => { const I_ = R.pl.map(() => []); for (const c of R.ct) if (I_[c[0]]) I_[c[0]].push([c[1], c[2], c[3]]); return (p, t) => { const L_ = I_[p]; if (!L_ || !L_.length) return null; const k = lastIdx(L_, t); return k < 0 ? null : [L_[k][1], L_[k][2]]; }; };
  const pairK = (h) => h[0] + '|' + (h[1] || 0), posA = (m, t) => mPos(m, t) || null, near2 = (p, q, d) => !!(p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) < d);
  // ab wann gezählt wird: das erste Losschicken im Match
  const outA = (R) => { if (R._oa == null) { const L_ = R.m.filter((m) => !m.rb && (m.a === 0 || m.a === 1)).map((m) => m.s).sort((a, b) => a - b); Object.defineProperty(R, '_oa', { value: L_.length ? L_[Math.floor(L_.length * 0.01)] : 0, enumerable: false }); } return R._oa; };
  // Ankunft eines Rally-Mitglieds am Sammelpunkt (r[10]/r[11]); unbekannt = Aufruf (streng: null)
  const memInOf = (R, r, q, strict) => { let M_ = R._mi; if (!M_) { M_ = new Map(); R.m.forEach((m) => { if (m.rb || m.mem) return; let L_ = M_.get(m.p); if (!L_) { L_ = []; M_.set(m.p, L_); } L_.push(m); }); Object.defineProperty(R, '_mi', { value: M_, enumerable: false }); } const z = r[1] >= 0 ? r[1] : r[7]; let b = null; for (const m of M_.get(q[0]) || []) if (m.h[0] === q[1] && (m.h[1] || 0) === (q[2] || 0) && m.e >= r[0] - 20 && m.e <= z + 30 && near2(posA(m, m.e), [r[10], r[11]], 9) && (!b || m.e > b.e)) b = m; return b ? b.e : strict ? null : r[0]; };
  const medOf = (L_) => { if (!L_.length) return null; const a = L_.slice().sort((x, y) => x - y); return a[Math.floor((a.length - 1) / 2)]; };
  function gapStat(P, t1) {   // Kennzahlen der Pausen bis t1 (Sekunden)
    const G = P.gap.filter((g) => g[1] >= 0 && g[1] <= t1), s = (L_) => L_.map((g) => (g[1] - g[0]) / 10); const A = s(G), D_ = s(G.filter((g) => g[2])), H_ = s(G.filter((g) => !g[2])); const lo = P.gap.filter((g) => g[1] < 0 && g[0] < t1 - 600);
    return { n: A.length, m: medOf(A), d: medOf(D_), nd: D_.length, h: medOf(H_), nh: H_.length, lo: A.length ? Math.min(...A) : null, hi: A.length ? Math.max(...A) : null, x: A.filter((v) => v > 60).length, av: A.length ? A.reduce((a, b) => a + b, 0) / A.length : null, off: lo.length };
  }
  function sesOf(R) {
    const GS = R.pl.map(() => []); const open = new Map();
    for (const g of R.gat) { const [t, ri, pi, amt, k] = g; if (k === 2) { open.set(ri, { ri, pi, t0: t, t1: null, amt: 0 }); } else if (k === 1) { const x = open.get(ri); if (x && x.pi === pi) x.amt += amt; else GS[pi] && GS[pi].push({ ri, t0: t, t1: t, amt }); } else if (k === 0) { const x = open.get(ri); if (x) { x.t1 = t; GS[x.pi].push(x); open.delete(ri); } } }
    for (const x of open.values()) { x.t1 = R.rs[x.ri][4]; GS[x.pi].push(x); }
    GS.forEach((L_) => L_.sort((a, b) => a.t0 - b.t0));
    return GS;
  }
  function tripsOf(R, tEndM) {
    const TR_ = [], plTeam = (i) => (R.pl[i] ? R.pl[i][2] : -1), BUSY = busyOf(R), gathererAt = (i, t) => { for (const x of BUSY[i]) if (x[0] <= t && t <= x[1]) return x[2]; return -1; }; const by = new Map(), rbs = new Map(); R.m.forEach((m, i) => { const M_ = m.rb ? rbs : by; let L_ = M_.get(m.p); if (!L_) { L_ = []; M_.set(m.p, L_); } L_.push(i); });
    const same = (m, h) => m.h[0] === h[0] && m.h[1] === h[1], find = (p, t, k, h, z) => {   // Marsch, der zu dieser Zeit an diesem Feld ankam (e) oder losging (s): Zeit und Ort zählen, sonst geraten gleichzeitige Sammler durcheinander
      let b = -1, bd = 1e9; for (const i of by.get(p) || []) { const m = R.m[i], d = Math.abs(m[k] - t); if (d >= 25 || (h && !same(m, h))) continue; const q = z ? posA(m, m[k]) : null, w = z && q ? Math.hypot(q[0] - z[0], q[1] - z[1]) : 0; if (w > 14) continue; if (d + w * 2 < bd) { bd = d + w * 2; b = i; } } return b; };
    const J0 = [0, 0], J = [0, 1].map((a) => { const o = []; let l = null; for (const x of R.scs) if (x[1] === a) { if (l == null) J0[a] = x[4]; else if (x[4] !== l) o.push([x[0], x[4] - l]); l = x[4]; } return o; });
    const N_ = []; sesOf(R).forEach((L_, p) => L_.forEach((x) => { let a, b; const z = R.rs[x.ri] ? [R.rs[x.ri][1], R.rs[x.ri][2]] : null; if (x.t1 > x.t0) { a = find(p, x.t0, 'e', null, z); const h = a >= 0 ? R.m[a].h : null; b = h ? find(p, x.t1, 's', h, z) : -1; if (b < 0 && !h) b = find(p, x.t1, 's', null, z); } else { if (!x.amt) return; b = find(p, x.t1, 's', null, z); a = -1; if (b >= 0) for (const i of by.get(p) || []) { const m = R.m[i]; if (same(m, R.m[b].h) && m.e <= x.t1 && m.e > x.t1 - 2000 && (a < 0 || m.e > R.m[a].e)) a = i; } if (a >= 0) x.t0 = R.m[a].e; else x.t0 = x.t1 - 1; }   // Beginn fehlt in der Aufnahme: aus dem Marsch ergänzen
      N_.push({ x, p, a, b }); }));
    N_.sort((a, b) => a.x.t0 - b.x.t0); const after = new Set(), before = new Map(); for (const n of N_) { if (n.b >= 0) after.add(n.b); if (n.a >= 0 && !before.has(n.a)) before.set(n.a, n); }
    const seen = new Set();
    for (const n of N_) { if (seen.has(n) || n.a >= 0 && after.has(n.a)) continue; const L_ = [], ms = []; let q = n, last = -1; while (q && !seen.has(q)) { seen.add(q); L_.push(q.x); last = q.b; if (last >= 0) ms.push(last); q = last >= 0 ? before.get(last) : null; }
      const amt = L_.reduce((z, x) => z + x.amt, 0); if (amt <= 0) continue; const m = last >= 0 ? R.m[last] : null, tl = L_[L_.length - 1].t1; let te = null, dead = false, rb = null;
      if (m) { te = m.e; if (m.d) { dead = true; let b = null; for (const i of rbs.get(n.p) || []) { const z = R.m[i]; if (same(z, m.h) && z.s >= m.e - 20 && z.s <= m.e + 400 && (!b || z.s < b.s)) b = z; } if (!b) for (const i of by.get(n.p) || []) { const z = R.m[i]; if (same(z, m.h) && Math.abs(z.s - m.e) <= 6) { b = z; break; } } rb = b; te = b ? b.e : m.e + 300; } }
      const T_ = { p: n.p, a: plTeam(n.p), h: m ? m.h : n.a >= 0 ? R.m[n.a].h : [0, 0], L: L_, amt, t0: L_[0].t0, tl, te, dead, ms, rb, pts: null }; if (T_.a !== 0 && T_.a !== 1) continue;
      T_.lost = !!m && !m.d && m.s >= tl - 20 && m.mx > 0 && Array.isArray(m.tr) && !(m.tr[1] > 0);
      if (te != null && !T_.lost) { const c = J[T_.a].filter((x) => Math.abs(x[0] - te) <= 10); if (c.length === 1 && c[0][1] >= amt * 0.55 && c[0][1] <= amt * 1.06 + 1) { T_.pts = c[0][1]; T_.te = c[0][0]; } }
      T_.late = !T_.lost && T_.pts == null && (te == null ? tl > tEndM - 1500 : te >= tEndM - 12) && amt > 0; TR_.push(T_); }
    // Punkte je Proviant: gemessen, sonst der übliche Wert dieses Paars/Spielers, sonst 0,66 (ohne Sammel-Kommandant)
    const med = (L_) => { L_.sort((a, b) => a - b); return L_[L_.length >> 1]; }, fp = new Map(), fh = new Map(); for (const x of TR_) if (x.pts != null && x.amt >= 40) { const k = x.p + '|' + x.h[0] + '|' + x.h[1]; for (const [M_, q] of [[fp, k], [fh, x.h[0] + '|' + x.h[1]]]) { if (!M_.has(q)) M_.set(q, []); M_.get(q).push(x.pts / x.amt); } }
    for (const x of TR_) { const a = fp.get(x.p + '|' + x.h[0] + '|' + x.h[1]), b = fh.get(x.h[0] + '|' + x.h[1]); x.f = x.pts != null ? x.pts / x.amt : a ? med(a) : b ? med(b) : 0.66; x.est = x.lost ? 0 : x.pts != null ? x.pts : Math.round(x.amt * x.f); }
    // Schätzung am echten Endstand ausrichten: was nach den gemessenen Lieferungen noch fehlt, verteilt sich auf die geschätzten
    for (const a of [0, 1]) { const Q = TR_.filter((x) => x.a === a && !x.lost && !x.late && x.pts == null), e = Q.reduce((z, x) => z + x.est, 0), w = J[a].reduce((z, x) => z + x[1], 0) + (J0[a] || 0) - TR_.reduce((z, x) => z + (x.a === a && x.pts != null ? x.pts : 0), 0); if (e > 0 && w > 0) { const k = Math.max(0.6, Math.min(1.5, w / e)); for (const x of Q) { x.f *= k; x.est = Math.round(x.amt * x.f); } } }
    // Wege bewerten: gab es beim Weiterlaufen ein näheres freies Feld derselben oder einer höheren Stufe?
    const spP = new Map(); for (const x of TR_) { if (!spP.has(x.p)) { const v = R.m.filter((m) => m.p === x.p && !m.rb && m.v).map((m) => m.v).sort((a, b) => a - b); spP.set(x.p, v.length ? v[v.length >> 1] : 1.6); }
      for (let k = 1; k < x.L.length; k++) { const u = x.L[k - 1], v = x.L[k], A = R.rs[u.ri], B = R.rs[v.ri], dAB = Math.hypot(A[1] - B[1], A[2] - B[2]); let dMin = dAB, best = v.ri; if (u.ri !== v.ri) R.rs.forEach((q, i) => { if (i === u.ri || q[0] < B[0] || q[3] > u.t1 || q[4] <= u.t1 || gathererAt(i, u.t1) >= 0) return; const d = Math.hypot(A[1] - q[1], A[2] - q[2]); if (d < dMin) { dMin = d; best = i; } });
        v.gap = Math.max(0, v.t0 - u.t1); v.det = Math.max(0, (dAB - dMin) / spP.get(x.p)); v.better = best !== v.ri && v.det > 15 ? best : -1; } }
    TR_.sort((a, b) => a.t0 - b.t0); return TR_;
  }
  // Ein Marsch-Platz gehört zu einem Kommandanten-Paar. Draußen zählt alles: Feld, Rückweg, Sammeln, Garnison und Rally.
  // Ergebnis je Spieler: seg = Zeiten draußen je Paar, sl = dieselben Zeiten auf die 5 Plätze verteilt,
  // t0/t1 = so lange war der Spieler dabei (von der ersten Stadt bis zur letzten Regung), left = danach bis zum Ende nichts mehr
  // gap = Pausen [von, bis (−1 = bis Matchende), besiegt, H1, H2, Marsch danach, Marsch davor, Platz, H1 danach, H2 danach], n = Verlauf der Anzahl, c = Zeit mit 0–5 Märschen
  function outsOf(R, tEndM, TR) {
    const dur = R.dur, cityAt = cityOf(R), P_ = R.pl.map((p, i) => ({ p: i, a: p[2], by: new Map(), seg: [], sl: [[], [], [], [], []], gap: [], n: [], c: [0, 0, 0, 0, 0, 0], t0: 0, t1: 0, left: false })), MK = { m: 1, tot: 1, rb: 1, ry: 1 };
    const add = (p, h, s, e, k, hs, he, x, z) => { if (!P_[p] || !h[0] || !(e >= s)) return; const M_ = P_[p].by, q = pairK(h); let L_ = M_.get(q); if (!L_) { L_ = []; L_.h = h; M_.set(q, L_); } L_.push({ s, e, k, hs, he, x, z }); };
    const home = (p, t, q, d) => near2(cityAt(p, t), q, d || 9), t0_ = outA(R), t1_ = Math.min(dur, tEndM);
    // „daheim“ auch dann, wenn der Marsch auf dem Weg zur Stadt verschwindet: das Ziel zählt
    const ends = (p, m, z) => { const o = m.o[m.o.length - 1]; return home(p, m.e, z, 14) || home(p, m.e, [o[o.length - 2], o[o.length - 1]], 10); };
    R.m.forEach((m, i) => {
      if (!m.o || !m.o.length || m.p == null || m.p < 0) return; const o0 = m.o[0], a = [o0[2], o0[3]], z = posA(m, m.e);
      if (m.mem) { m.mem.forEach((q) => add(q[0], [q[1], q[2]], m.s, m.e, 'ry', false, home(q[0], m.e, z), i, z)); return; }
      const hs = !m.rb && home(m.p, m.s, a); if (m.rb || m.d) { add(m.p, m.h, m.s, m.e, m.rb ? 'rb' : 'tot', hs, !!m.rb, i, z); return; }
      const he = ends(m.p, m, z), lo = m.o[m.o.length - 1], hw = he && m.o.length > 1 && lo[0] > m.s && lo[0] < m.e ? lo[0] : null;   // letzter Befehl ging nach Hause
      add(m.p, m.h, m.s, m.e, 'm', hs, he, i, z); if (hw != null) { const L_ = P_[m.p].by.get(pairK(m.h)); L_[L_.length - 1].hw = hw; }
    });
    R.ry.forEach((r) => { const M_ = r[5] >= 0 ? R.m[r[5]] : null, z = r[1] >= 0 ? r[1] : r[7]; if (!M_ || !M_.mem) return; M_.mem.forEach((q, i) => add(q[0], [q[1], q[2]], i ? Math.min(z, memInOf(R, r, q)) : r[0], z, 'rw', !i, false, r[5], [r[10], r[11]])); });
    R.gd.forEach((G, bi) => { const op = new Map(), z = R.bd[bi] ? [R.bd[bi][1], R.bd[bi][2]] : null; (G || []).forEach(([t, L_]) => { const now_ = new Set(); for (const x of L_) { const k = x[0] + '|' + x[1] + '|' + x[2]; now_.add(k); if (!op.has(k)) op.set(k, t); } for (const [k, s] of op) if (!now_.has(k)) { const [p, a, b] = k.split('|').map(Number); add(p, [a, b], s, t, 'gar', false, false, bi, z); op.delete(k); } }); for (const [k, s] of op) { const [p, a, b] = k.split('|').map(Number); add(p, [a, b], s, t1_, 'gar', false, false, bi, z); } });
    for (const x of TR) for (const q of x.L) add(x.p, x.h, q.t0, q.t1, 'gat', false, false, q.ri, R.rs[q.ri] ? [R.rs[q.ri][1], R.rs[q.ri][2]] : null);
    const hid = (z) => { if (!z) return 'm'; let b = -1; R.bd.forEach((q, i) => { if (b < 0 && Math.hypot(q[1] - z[0], q[2] - z[1]) < 16) b = i; }); if (b >= 0) return 'gar'; return R.rs.some((q) => Math.hypot(q[1] - z[0], q[2] - z[1]) < 9) ? 'gat' : 'm'; };
    for (const P of P_) {
      const D_ = []; for (const L_ of P.by.values()) {
        L_.sort((a, b) => a.s - b.s || a.e - b.e); const O_ = []; let c = null;
        for (const x of L_) {
          // die Garnisonsliste hinkt nach: wer schon wieder läuft, ist nicht mehr drin
          if (c && MK[x.k]) { let tr = false; for (const y of c.q) if (y.k === 'gar' && y.s < x.s && y.e > x.s) { y.e = x.s; tr = true; } if (tr) c.e = Math.max(...c.q.map((y) => y.e)); }
          const on = c && x.s <= c.e + 30 && !(c.he && x.hs && x.s >= c.e - 5), un = c && !on && !x.hs && !c.he && !c.dead && x.s - c.e <= 4500;   // un = beginnt draußen, war dazwischen also nie daheim (z. B. ohne Bild in einem Gebäude)
          if (on || un) { if (un) c.q.push({ s: c.e, e: x.s, k: hid(c.z), u: 1, x: -1 }); if (x.e >= c.e) { c.e = x.e; c.he = x.he; c.z = x.z; c.dead = x.k === 'rb' || x.k === 'tot'; } else if (!c.he && x.k === 'rb') c.dead = true; }
          else { c = { s: x.s, e: x.e, he: x.he, hs: x.hs, z: x.z, dead: x.k === 'rb' || x.k === 'tot', h: L_.h, q: [], x: -1, x1: -1 }; O_.push(c); }
          c.q.push(x); if (MK[x.k]) { if (c.x < 0) c.x = x.x; c.x1 = x.x; } if (x.k === 'tot' && x.e >= c.e) c.tot = x; else if (x.k === 'rb') c.tot = null;
        }
        // besiegt ohne Rückweg in den Daten: Heimweg mit dem üblichen Tempo (6 Felder je Sekunde), höchstens bis zum nächsten Losschicken
        O_.forEach((c, i) => { if (!c.tot) return; const h = cityAt(P.p, c.e), w_ = h && c.z ? Math.hypot(h[0] - c.z[0], h[1] - c.z[1]) / 6 * 10 : 200, e = Math.min(t1_, c.e + Math.min(400, w_), i + 1 < O_.length ? O_[i + 1].s : 1e9); if (e > c.e) { c.q.push({ s: c.e, e, k: 'rb', x: -1, u: 1 }); c.e = e; } });
        L_.seg = O_; D_.push(...O_);
      }
      D_.sort((a, b) => a.s - b.s || a.e - b.e); P.seg = D_;
      { const C_ = R.ct.filter((q) => q[0] === P.p).map((q) => q[1]), l = Math.max(0, ...C_, ...D_.map((x) => x.e)), f = Math.min(...C_, ...D_.slice(0, 1).map((x) => x.s), t1_); P.t0 = Math.max(t0_, f); P.left = D_.length > 0 && t1_ - l > 3000; P.t1 = P.left ? l : t1_; if (P.t1 < P.t0) P.t1 = P.t0; }
      // auf 5 Plätze verteilen: zuerst der Platz desselben Paars, dann ein noch nie benutzter, sonst der zuletzt frei gewordene
      const S_ = P.sl, last = (L_) => L_[L_.length - 1];
      for (const x of D_) {
        let k = -1; const fr = [0, 1, 2, 3, 4].filter((i) => !S_[i].length || last(S_[i]).e <= x.s + 2); if (fr.length) { k = fr.find((i) => S_[i].length && pairK(last(S_[i]).c.h) === pairK(x.h)); if (k == null) k = fr.find((i) => !S_[i].length); if (k == null) k = fr.reduce((a, b) => (last(S_[b]).e > last(S_[a]).e ? b : a)); }
        else { k = [0, 1, 2, 3, 4].reduce((a, b) => (last(S_[b]).e < last(S_[a]).e ? b : a)); if (last(S_[k]).e >= x.e) continue; last(S_[k]).e = Math.max(last(S_[k]).s, x.s); }   // kurz 6 gleichzeitig: Ungenauigkeit der Aufnahme
        S_[k].push({ s: x.s, e: x.e, c: x });
      }
      const E_ = []; S_.forEach((L_, k) => { for (const x of L_) E_.push([x.s, 1], [x.e, -1]); L_.forEach((x, i) => { const y = L_[i + 1]; if (y) { if (y.s >= t0_ && y.s > x.e) P.gap.push([x.e, y.s, x.c.dead ? 1 : 0, x.c.h[0], x.c.h[1], y.c.x, x.c.x1, k, y.c.h[0], y.c.h[1]]); } else if (x.e < t1_ - 100) P.gap.push([x.e, -1, x.c.dead ? 1 : 0, x.c.h[0], x.c.h[1], -1, x.c.x1, k, 0, 0]); }); });
      E_.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, l = P.t0; for (const [t, d] of E_) { const z = Math.max(P.t0, Math.min(P.t1, t)); if (z > l) { P.c[Math.max(0, Math.min(5, n))] += z - l; l = z; } n += d; P.n.push([t, n]); } if (P.t1 > l) P.c[Math.max(0, Math.min(5, n))] += P.t1 - l;
      P.gap.sort((a, b) => a[0] - b[0]);
    }
    return P_;
  }
  // Kurzwerte für „Alle Matches“: [Spieler-ID, Name, Team, Pause (Mitte), Anzahl, nach Niederlage, Anzahl, normal heim, Anzahl, über 1 Min., Sekunden mit 5 / 4 / weniger Märschen]
  function moOf(d) {
    const R = Object.assign({}, d, { rs: d.rs || [], gat: d.gat || [], gd: d.gd || [], ry: d.ry || [], scs: d.scs || [], ct: d.ct || [] }), end = Math.min(R.dur, (R.end - R.t0) / 100); let O_; try { O_ = outsOf(R, end, tripsOf(R, end)); } catch (e) { return []; }
    return O_.filter((P) => P.a === 0 || P.a === 1).map((P) => { const g = gapStat(P, end), s = (v) => Math.round(v / 10), r = (v) => (v == null ? null : Math.round(v * 10) / 10); return [d.pl[P.p][0], d.pl[P.p][1], P.a, r(g.m), g.n, r(g.d), g.nd, r(g.h), g.nh, g.x, s(P.c[5]), s(P.c[4]), s(P.c[0] + P.c[1] + P.c[2] + P.c[3])]; }).filter((x) => x[4] > 0 || x[10] > 0);
  }
  // Kurzwerte für die gespeicherte Liste (Spieler-Effektivität, Leadership-Treffer, Team-Energie, Marsch-Pausen)
  function mx6(d) {
    normSk(d);
    const X_ = effOf(d), mo = moOf(d); if (!X_) return { rt: null, mo, mv: 2 }; const r3 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);
    return { fx: X_.map((x, i) => [d.pl[i][0], d.pl[i][1], d.pl[i][2], x.c, r3(x.aoe), r3(x.use), r3(x.act), r3(x.tr), r3(x.all), x.wv]).filter((x) => x[3] > 0), ld: (d.as || []).filter((u) => u[3] >= 0 && u[2] !== 53).map((u) => [d.pl[u[3]][0], d.pl[u[3]][1], u[1], u[2], u[7].length]), em: energyOf(d).map((x) => (x ? [x.waste, x.bon, x.n, x.sp, x.full] : null)), rt: rtOf(d), mo, mv: 2 };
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
  // ----------------------------------------------------------------------
  //  Hindernisse der Ark-Karte – aus 465.000 Marschbefehlen in 5 Replays ermittelt:
  //  Die Wege knicken genau an den Felsen-Ecken, und in den Flächen steht oder läuft nie jemand.
  //  ROCKS = Felsen (geschlossen), GATE = Startbereich je Team (Ring mit Tor) und die Wände des Gangs dahinter
  // ----------------------------------------------------------------------
  const ROCKS = [[[1050.7,1137.8],[1057.4,1144.5],[1070,1148.6],[1110.8,1129.3],[1132.2,1114],[1136.6,1099.4],[1152.7,1082.9],[1157.4,1075],[1158,1063.9],[1143.4,1051],[1102.6,1087.3],[1080.6,1106.1],[1063.6,1122.5]],[[997,1105.8],[1009.6,1099.4],[1023.7,1088.8],[1053,1058.6],[1075,1033.9],[1084.7,1021],[1084.1,1013.4],[1078.5,1007],[1057.1,1011.7],[1036.6,1023.4],[1018.7,1038.3],[998.2,1063.6],[985.3,1085.9]],[[937.7,989.9],[953.3,1000.2],[972.6,1005.8],[991.1,990.8],[961.2,966.8]],[[1170.3,1165.7],[1173.9,1172.1],[1187.9,1179.4],[1192.9,1179.4],[1202.3,1171.8],[1203.5,1165.1],[1187.4,1150.1]],[[1041.9,1189.7],[1052.1,1202.3],[1058.9,1205.3],[1068.3,1200],[1069.4,1196.2],[1064.5,1183.5],[1054.8,1178.3],[1046.9,1182.4]],[[1081.8,970],[1085,975],[1112.3,975.9],[1118.1,970.6],[1117.3,962.7],[1109.6,953.6],[1102,952.1],[1085.6,956.5]],[[1244.9,1288.3],[1257.5,1293.5],[1263,1291.5],[1279.5,1266.3],[1269.2,1253.9],[1264.8,1256],[1247.8,1281.8]],[[1022.8,1238.7],[998.5,1247.5],[999.3,1266.3],[1004.9,1280.3],[1043.3,1288.9],[1061.5,1273.6],[1053.6,1256.3],[1038.1,1244.3]],[[1098.8,897.5],[1119.3,918.4],[1132.8,919],[1143.7,913.1],[1144.8,899.6],[1136.9,875.8],[1131.9,870.6],[1115.2,870.6],[1098.8,873.5]],[[915.7,1214.1],[923.1,1222.9],[931.9,1222.9],[945.1,1212],[948,1202.3],[939.8,1192.6]],[[1223.1,921.9],[1241,938.6],[1219.6,957.7],[1208.5,953],[1208.2,939.8]],[[870.4,880.1],[869.6,874.6],[877.2,863.1],[890,853.6],[899.5,864.1],[905,872],[901,882],[890,887.5],[879,888]]];
  const GATE = [
    { c: [808, 1327], r: 75, ring: [[870.5,1285.5],[875.9,1295.2],[879.9,1305.7],[882.3,1316.6],[883,1327.8],[882,1338.9],[879.5,1349.8],[875.3,1360.2],[869.6,1369.8],[862.5,1378.5],[854.3,1386],[845,1392.2],[834.9,1397],[824.2,1400.2],[813.1,1401.8],[801.9,1401.8],[790.9,1400],[780.2,1396.7],[770.2,1391.8],[761,1385.4],[752.8,1377.8],[745.9,1369],[740.3,1359.3],[736.3,1348.9],[733.8,1338],[733,1326.8],[733.9,1315.7],[736.4,1304.8],[740.5,1294.4],[746.1,1284.7],[753,1276],[761.2,1268.4],[770.5,1262.1],[780.6,1257.2],[791.2,1253.9],[802.3,1252.2],[813.5,1252.2],[824.5,1253.8],[835.2,1257.1],[845.3,1261.9],[854.6,1268.2]],
      way: [[[854.3,1268.5],[888.2,1234.6]], [[871.1,1285],[908.4,1250.5]]] },
    { c: [1347.5, 829], r: 74.5, ring: [[1289.1,875.3],[1282.9,866.1],[1278.1,856],[1274.8,845.4],[1273.2,834.3],[1273.2,823.2],[1274.9,812.2],[1278.2,801.6],[1283.1,791.6],[1289.4,782.4],[1297,774.2],[1305.7,767.3],[1315.4,761.8],[1325.7,757.7],[1336.6,755.3],[1347.7,754.5],[1358.8,755.4],[1369.7,757.9],[1380,762],[1389.6,767.6],[1398.3,774.5],[1405.9,782.7],[1412.1,791.9],[1416.9,802],[1420.2,812.6],[1421.8,823.6],[1421.8,834.8],[1420.1,845.8],[1416.8,856.4],[1411.9,866.4],[1405.6,875.6],[1398,883.7],[1389.3,890.7],[1379.7,896.2],[1369.3,900.2],[1358.4,902.7],[1347.3,903.5],[1336.2,902.6],[1325.4,900.1],[1315,896],[1305.4,890.5]],
      way: [[[1305.2,890.6],[1291.4,902.5],[1272.5,928.6]], [[1289.3,875.1],[1277.1,888.5],[1250,907.1]]] }];
  // Wege um die Felsen: Marsch-Bahnen, die in den Daten als gerade Linie durch eine Wand gehen (Rückruf, Befehl ohne Wegpunkte), werden außen herum gelegt
  const WALLNAV = (() => {
    const obs = []; const mk = (P, closed) => { const S_ = []; for (let i = 1; i < P.length; i++) S_.push([P[i - 1], P[i]]); if (closed) S_.push([P[P.length - 1], P[0]]); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } obs.push({ S: S_, b: [a, b, c, d] }); };
    ROCKS.forEach((P) => mk(P, true)); GATE.forEach((g) => { mk(g.ring); g.way.forEach((w) => mk(w)); });
    const sd = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const hits = (ax, ay, bx, by) => { const l = Math.min(ax, bx), r = Math.max(ax, bx), u = Math.min(ay, by), o = Math.max(ay, by); let A = null, B = null; for (const q of obs) { if (r < q.b[0] || l > q.b[2] || o < q.b[1] || u > q.b[3]) continue; if (!A) { A = [ax, ay]; B = [bx, by]; } for (const s of q.S) if (sd(A, B, s[0]) * sd(A, B, s[1]) < 0 && sd(s[0], s[1], A) * sd(s[0], s[1], B) < 0) return true; } return false; };
    const inRock = (x, y) => ROCKS.some((P, k) => { const b = obs[k].b; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; });
    // Knoten: Felsen-Ecken 2,2 Felder nach außen, Tor-Ecken und Gang-Enden
    let N = null, V = null; const nodes = () => { if (N) return; N = [];
      for (const P of ROCKS) { let cx = 0, cy = 0; for (const p of P) { cx += p[0] / P.length; cy += p[1] / P.length; } P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; let nx = 0, ny = 0; for (const [u, v] of [[a, p], [p, b]]) { const dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1; let ex = dy / L, ey = -dx / L; if (ex * ((u[0] + v[0]) / 2 - cx) + ey * ((u[1] + v[1]) / 2 - cy) < 0) { ex = -ex; ey = -ey; } nx += ex; ny += ey; } const L = Math.hypot(nx, ny) || 1; N.push([p[0] + nx / L * 2.4, p[1] + ny / L * 2.4]); }); }
      N.push([857.7, 1271.9], [867.8, 1281.5], [891.6, 1238], [905.1, 1247], [893, 1232.6], [910.6, 1245], [1302, 887], [1292.8, 878.4], [1287.8, 899.4], [1280.1, 892.2], [1268.6, 925.8], [1252.7, 911.1], [1267.8, 931.4], [1246.8, 911.6]);
      N = N.filter((p) => !inRock(p[0], p[1])); V = N.map(() => []); for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (!hits(N[i][0], N[i][1], N[j][0], N[j][1])) { const d = Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]); V[i].push([j, d]); V[j].push([i, d]); } };
    const cache = new Map();
    function route(ax, ay, bx, by) {   // kürzester Weg außen herum: [Zwischenpunkte] oder null
      const key = [ax, ay, bx, by].map(Math.round).join(); if (cache.has(key)) return cache.get(key); nodes(); const n = N.length, D = new Float64Array(n).fill(1e9), P = new Int32Array(n).fill(-1), E = new Float64Array(n).fill(-1), done = new Uint8Array(n);
      for (let i = 0; i < n; i++) { if (!hits(ax, ay, N[i][0], N[i][1])) D[i] = Math.hypot(ax - N[i][0], ay - N[i][1]); if (!hits(bx, by, N[i][0], N[i][1])) E[i] = Math.hypot(bx - N[i][0], by - N[i][1]); }
      let best = 1e9, bi = -1; for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || D[u] >= best) break; done[u] = 1; if (E[u] >= 0 && D[u] + E[u] < best) { best = D[u] + E[u]; bi = u; } for (const [j, d] of V[u]) if (D[u] + d < D[j]) { D[j] = D[u] + d; P[j] = u; } }
      let out = null; if (bi >= 0) { out = []; for (let u = bi; u >= 0; u = P[u]) out.unshift(N[u]); } if (cache.size > 4000) cache.clear(); cache.set(key, out); return out;
    }
    // Bahn säubern (a, b = Abtastwerte alle 0,3 s): 1. Hin-und-zurück-Zucker raus, 2. Teleports springen statt zu gleiten, 3. Stücke durch Wände außen herum legen
    //   tp = Abtast-Stellen, an denen der Massen-Teleport wirkt
    function clean(a, b, n, tp) {
      for (let i = 1; i < n; i++) { if (Math.hypot(a[i] - a[i - 1], b[i] - b[i - 1]) <= 4) continue;
        const x = a[i - 1], y = b[i - 1]; let k = -1; for (let j = i + 1; j < Math.min(n, i + 40); j++) if (Math.hypot(a[j] - x, b[j] - y) < 1.2 + (j - i) * 0.5 && Math.hypot(a[j] - x, b[j] - y) < 0.6 * Math.hypot(a[i] - x, b[i] - y)) { k = j; break; }
        if (k > 0) { for (let j = i; j < k; j++) { const f = (j - i + 1) / (k - i + 1); a[j] = x + (a[k] - x) * f; b[j] = y + (b[k] - y) * f; } i = k; } }
      for (let i = 1; i < n; i++) { let d = Math.hypot(a[i] - a[i - 1], b[i] - b[i - 1]); if (d < 3.9) continue;   // schneller als 13 Felder/s über 25 Felder: kein Marsch läuft so, das ist ein Teleport oder eine Korrektur
        const s = i - 1, ux = (a[i] - a[s]) / d, uy = (b[i] - b[s]) / d; let e = i, L = d; while (e + 1 < n) { const dx = a[e + 1] - a[e], dy = b[e + 1] - b[e]; d = Math.hypot(dx, dy); if (d < 3 || (dx * ux + dy * uy) / d < 0.97) break; e++; L += d; }
        if (L > 25 && L / (e - s) > 3.9) { const q = (tp || []).find((k) => k > s && k <= e), at = q == null ? e : q; for (let j = s + 1; j < e; j++) { const z = j < at ? s : e; a[j] = a[z]; b[j] = b[z]; } } i = e; }
      for (let i = 1; i < n; i++) { const d = Math.hypot(a[i] - a[i - 1], b[i] - b[i - 1]); if (d < 0.02 || d > 25 || !hits(a[i - 1], b[i - 1], a[i], b[i])) continue;
        let s = i - 1, e = i; const ux = (a[i] - a[i - 1]) / d, uy = (b[i] - b[i - 1]) / d; const same = (j) => { const dx = a[j] - a[j - 1], dy = b[j] - b[j - 1], L = Math.hypot(dx, dy); return L > 0.02 && L < 25 && (dx * ux + dy * uy) / L > 0.995; };
        while (s > 0 && same(s)) s--; while (e < n - 1 && (same(e + 1) || inRock(a[e], b[e]))) e++; while (s > 0 && inRock(a[s], b[s])) s--;
        const R_ = route(a[s], b[s], a[e], b[e]); if (!R_) { i = e; continue; }
        const Q = [[a[s], b[s]], ...R_, [a[e], b[e]]], C = [0]; for (let j = 1; j < Q.length; j++) C.push(C[j - 1] + Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1])); const T_ = C[C.length - 1]; let z = 1;
        // zu kurzes Stück für den Umweg: Zeit davor und danach mitnehmen, damit der Marsch nicht rast
        for (let j = s + 1; j < e; j++) { const w = T_ * (j - s) / (e - s); while (z < C.length - 1 && C[z] < w) z++; const f = C[z] > C[z - 1] ? (w - C[z - 1]) / (C[z] - C[z - 1]) : 1; a[j] = Q[z - 1][0] + (Q[z][0] - Q[z - 1][0]) * f; b[j] = Q[z - 1][1] + (Q[z][1] - Q[z - 1][1]) * f; }
        i = e; }
    }
    return { hits, inRock, route, clean };
  })();

  // ======================================================================
  //  Hilfen
  // ======================================================================
  const COL = [{ c: '#2563eb', d: '#1e3a8a', l: '#93c5fd', t: '#1d4ed8', bg: 'rgba(59,130,246,.40)' }, { c: '#dc2626', d: '#7f1d1d', l: '#fca5a5', t: '#b91c1c', bg: 'rgba(220,38,38,.24)' }];
  // ----------------------------------------------------------------------
  //  Eigene Zeichen (24er-Raster): f = gefüllt, s = Linie. SKG = je Map-Skill ein eigenes Symbol, GLY = Zeichen der Anzeigen
  // ----------------------------------------------------------------------
  const SKG = {
    86: ['f', 'M13.6 1.4 4 14h6.3L8.9 22.6 19.8 9.4h-6.7z', '#facc15'],
    55: ['s', 'M3 8.5h11.5a3 3 0 1 0-3-3M3 12.5h15.5a3 3 0 1 1-3 3M3 16.5h6.5a2.6 2.6 0 1 1-2.6 2.6', '#c084fc'],
    49: ['s', 'M3 4h18M5 8h14.5M8 12h10M10.5 16h6M12.5 20h2.2', '#fb923c'],
    109: ['f', 'M3.4 17.2h17.2L22 6.6l-5.4 4.3L12 3.2l-4.6 7.7L2 6.6zM3.6 18.9h16.8v2.3H3.6z', '#fde68a'],
    53: ['f', 'M12 4.8C6.4 4.8 2.6 8.9 1 12c1.6 3.1 5.4 7.2 11 7.2s9.4-4.1 11-7.2c-1.6-3.1-5.4-7.2-11-7.2zm0 2.9a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6zm0 2.3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', '#67e8f9'],
    52: ['s', 'M4 3.5 15.5 15M20 3.5 8.5 15M13 17.5l5-5M6 12.5l5 5M17.5 17l3 3.5M6.5 17l-3 3.5', '#fbbf24'],
    108: ['s', 'M4.2 7.2A9 9 0 1 1 3 12M3.6 2.8v4.8h4.8M12 7.2V12l3.6 2.2', '#a5b4fc'],
    84: ['s', 'M3 7.8 12 3l9 4.8v8.4L12 21l-9-4.8zM3 7.8l9 4.8 9-4.8M12 12.6V21', '#a3e635'],
    54: ['s', 'M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4zM12 17V7.6M8 11.4l4-4 4 4', '#22d3ee'],
    50: ['f', 'M12 1.8l3 6.4 7 .9-5.1 4.8 1.3 6.9L12 17.4l-6.2 3.4 1.3-6.9L2 9.1l7-.9z', '#86efac'],
    56: ['f', 'M12 1.8l8.6 3.1v6.4c0 5.2-3.6 9.2-8.6 11-5-1.8-8.6-5.8-8.6-11V4.9zM11 7v3.6H7.6v2.4H11V17h2.4v-4h3.4v-2.4h-3.4V7z', '#f472b6'],
    0: ['f', 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z', '#fde68a']
  };
  const GLY = {
    kill: ['f', 'M12 2C6.6 2 3 5.7 3 10.4c0 2.9 1.4 5.1 3.6 6.4V20h2.3v-2.1h1.9V20h2.4v-2.1h1.9V20h2.3v-3.2c2.2-1.3 3.6-3.5 3.6-6.4C21 5.7 17.4 2 12 2zM8.4 8.6a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zm7.2 0a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z'],
    bld: ['f', 'M12 2 2 7.6V10h20V7.6zM4 11.5h3V18H4zm6.5 0h3V18h-3zm6.5 0h3V18h-3zM2.5 19.5h19V22h-19z'],
    sword: ['s', 'M4 3.5 15.5 15M20 3.5 8.5 15M13 17.5l5-5M6 12.5l5 5M17.5 17l3 3.5M6.5 17l-3 3.5'],
    ral: ['f', 'M12 2.5 22.5 21h-21z'],
    ark: ['f', 'M8 2h8v2.4h-1.6c.1 1.5.8 2.5 2.2 3.6 1.8 1.4 2.9 3.2 2.9 5.5 0 3-1.8 5.4-4.5 6.7V22H9v-1.8c-2.7-1.3-4.5-3.7-4.5-6.7 0-2.3 1.1-4.1 2.9-5.5C8.8 6.9 9.5 5.9 9.6 4.4H8zM7 11.6v2.2h10v-2.2z'],
    zzz: ['s', 'M3 5h6.5L3 13h6.5M12.5 9h5L12.5 15.5h5M16 17.5h4.5L16 22h4.5'],
    home: ['f', 'M12 2.5 1.5 11.5H5V21h5.5v-6h3v6H19v-9.5h3.5z'],
    shield: ['f', 'M12 1.8l8.6 3.1v6.4c0 5.2-3.6 9.2-8.6 11-5-1.8-8.6-5.8-8.6-11V4.9z'],
    bolt: ['f', 'M13.6 1.4 4 14h6.3L8.9 22.6 19.8 9.4h-6.7z'],
    flag: ['f', 'M5 2h2.2v1.2H20l-3.4 4.9L20 13H7.2v9H5z'],
    swap: ['s', 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4'],
    boom: ['f', 'M12 1l2.4 5.9 5.4-3.3-1.5 6.2 5.7 1-4.9 3.5 3.7 5.3-6.3-1.1L15.4 23 12 18.2 8.6 23l-1.1-4.5-6.3 1.1 3.7-5.3L0 10.8l5.7-1L4.2 3.6l5.4 3.3z'],
    pin: ['f', 'M12 1.8a7.6 7.6 0 0 0-7.6 7.6c0 5.4 7.6 12.8 7.6 12.8s7.6-7.4 7.6-12.8A7.6 7.6 0 0 0 12 1.8zm0 4.6a3 3 0 1 1 0 6 3 3 0 0 1 0-6z'],
    ppl: ['f', 'M8.5 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM1 20c0-4 3.3-6.5 7.5-6.5S16 16 16 20zM16.5 5.5a3.2 3.2 0 1 1 0 6.4c-.5 0-1-.1-1.4-.3.9-1.6.9-3.9 0-5.6.4-.3.9-.5 1.4-.5zM17.8 20c0-2.4-.9-4.4-2.4-5.9 4-.4 7.6 1.7 7.6 5.9z'],
    chev: ['s', 'M9 5l7 7-7 7'],
    leaf: ['f', 'M12 1.800c4.800 3 7 6.800 7 10.700 0 3.700-2.400 6.200-6 6.900V11.500h-2v7.900c-3.600-.7-6-3.200-6-6.900 0-3.900 2.200-7.700 7-10.700zM11 20.200h2V23h-2z'],
    heart: ['f', 'M12 21C5 15.8 2 12.4 2 8.500A5.300 5.300 0 0 1 12 6a5.300 5.300 0 0 1 10 2.500c0 3.900-3 7.300-10 12.500z'],
    slow: ['s', 'M12.500 5l-7 7 7 7M20 5l-7 7 7 7'],
    heal: ['s', 'M12 5v14M5 12h14M3 21 21 3'],
    drop: ['f', 'M12 1.500c4.500 5 7.500 9 7.500 13a7.500 7.500 0 0 1-15 0c0-4 3-8 7.500-13z'],
    mute: ['s', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.700 5.700l12.600 12.600']
  };
  const svgOf = (q, px, c) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24" style="display:inline-block;vertical-align:-3px;flex:none" aria-hidden="true">${q[0] === 'f' ? `<path fill-rule="evenodd" fill="${c || q[2] || 'currentColor'}" d="${q[1]}"/>` : `<path fill="none" stroke="${c || q[2] || 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="${q[1]}"/>`}</svg>`;
  const skSvg = (id, px) => svgOf(SKG[id] || SKG[0], px || 16);
  // Rallys: dunkle Teamfarbe mit lila Rand
  const RCOL = [{ c: '#14307f', d: '#0d1f55' }, { c: '#7a1010', d: '#4c0909' }], LILA = '#b14cff';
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
  const OPT0 = { ln: 'all', mar: true, nm: false, tp: true, rs: true, heat: true, hm: false, arr: true, tr: false, plan: false, mid: true, idle: false, wall: true, focus: false, kf: true, beam: true, ral: true, pin: true, mini: true, race: false, ob: false, ban: true, skb: true, bl: false, ryl: false, arkb: false, flip: false, ah: false, osz: 1, oal: 0.84, msz: 1, q: 'auto', enb: true, asm: true, rgb: true, sbar: false, hpb: false, dbf: true, bfc: true, gth: false, wpre: true, b_wav: true, b_prv: true, b_bld: true, b_ark: true, b_ral: true, b_big: true, b_afk: true, b_home: true, b_en: true, b_gar: true, b_own: true, b_53: true, hmin: 1e5, afkm: 1 };
  const OPTF_KEY = 'aoo_live_optfs';
  const loadFs = () => { let x = {}; try { x = JSON.parse(localStorage.getItem(OPTF_KEY) || '{}'); } catch (e) { /* egal */ } const sm = window.innerWidth < 700; return Object.assign({}, OPT0, { ob: true, race: !sm, bl: !sm, arkb: true, ryl: !sm, sbar: !sm, gth: !sm }, x); };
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
      .alv-kino .alv-side>[data-alv-sel]{flex:0 1 auto;min-height:3rem;overflow-y:auto}.alv-kino .alv-side>[data-alv-tick]{flex:1 1 8rem;min-height:7rem;max-height:none}
      @media (min-width:1024px){.aoo-live:not(.alv-kino) .alv-side{contain:size;min-height:36rem;max-height:none}.alv-side>[data-alv-sel]{flex:0 1 auto;min-height:3rem;overflow-y:auto}.alv-side>[data-alv-tick]{flex:1 1 8rem;min-height:7rem}}
      .alv-editbar.hidden{display:none}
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
      .alv-menu{position:absolute;left:8px;bottom:8px;z-index:22;width:min(27rem,calc(100% - 16px));max-height:calc(100% - 16px);overflow:auto;padding:10px;border-radius:12px;background:rgba(7,9,15,.95);border:1px solid #2e3a55;font-size:11px;color:#e2e8f0;overscroll-behavior:contain}
      @media (max-width:900px){.aoo-live.alv-kino.alv-dr>.alv-main{grid-template-columns:minmax(0,1fr) minmax(0,46%)}}
      @media (max-width:640px){.aoo-live.alv-kino [data-alv-spd="0.5"],.aoo-live.alv-kino [data-alv-spd="8"],.aoo-live.alv-kino [data-alv-spd="16"],.aoo-live.alv-kino [data-alv-hl]{display:none}}
      .alv-fold{display:inline-flex;align-items:center;gap:7px;padding:.42rem .75rem;border-radius:.6rem;border:1px solid #2e3a55;background:#0c1019;color:#e2e8f0;font-weight:600;font-size:12.5px}.alv-fold:hover{border-color:#f5c542}
      .alv-fold>i{font-style:normal;font-weight:500;font-size:11.5px;color:#9fb0c8}.alv-fold::after{content:"";width:7px;height:7px;border:solid #9fb0c8;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}
      .alv-fold[aria-expanded="true"]{border-color:#f5c542;color:#fde68a;background:rgba(245,197,66,.1)}.alv-fold[aria-expanded="true"]::after{transform:translateY(2px) rotate(225deg);border-color:#fde68a}
      .alv-lines{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:.6rem 1.1rem;padding:.65rem .75rem;border-radius:.75rem;border:1px solid #2e3a55;background:#0a0d16;font-size:11.5px}.alv-lines.hidden{display:none}
      .alv-lines b.alv-lh{display:block;margin-bottom:.3rem;font-size:11px;font-weight:600;color:#fde68a}.alv-lines .alv-chip{padding:.22rem .55rem}
      .aoo-live:not(.alv-kino) .alv-menu{position:static;width:auto;max-height:min(62vh,36rem);border-radius:.75rem;background:#0a0d16}.aoo-live:not(.alv-kino) .alv-menu .alv-g2{grid-template-columns:repeat(auto-fill,minmax(min(100%,13.5rem),1fr))}
      .aoo-live.alv-kino>.alv-spw{order:1}.aoo-live.alv-kino>.alv-ctl{order:2}.aoo-live.alv-kino>[data-alv-stats]{order:3}
      .alv-body,.alv-body .grid>*{min-width:0}.alv-body .overflow-x-auto{max-width:100%}
      .alv-side [data-alv-dbody]{display:none}.alv-det>[data-alv-cnt],.alv-det>[data-alv-cats],.alv-det>[data-alv-tick]{display:none}.alv-det:not(.alv-dsel)>[data-alv-sel],.alv-dsel>.alv-flt{display:none}.alv-det:not(.alv-dsel)>[data-alv-dbody]{display:block;flex:1 1 12rem;min-height:12rem}
      @media (max-width:1023px){.alv-side [data-alv-dbody]{max-height:26rem}}@media (min-width:1024px){.alv-side.alv-dsel>[data-alv-sel]{flex:1 1 auto}}
      .alv-dbx{overflow-y:auto;overscroll-behavior:contain;padding:4px;font-size:11.5px;line-height:1.35;color:#e2e8f0}.alv-dbx .alv-dc{margin-bottom:4px;border:1px solid #1e293b;border-radius:.5rem;background:rgba(12,16,25,.85);overflow:hidden}.alv-dbx .alv-dc.alv-on{border-color:#f5c542}
      .alv-dbx .alv-dh{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:4px 8px;text-align:left;font-size:12px}.alv-dbx button.alv-dh:hover{background:rgba(245,197,66,.09)}
      .alv-dbx .alv-dl{display:flex;align-items:flex-start;gap:6px;padding:1.5px 8px}.alv-dbx .alv-dl:last-child{padding-bottom:5px}.alv-dbx .alv-dsu{padding:2px 6px 6px}.alv-dbx .alv-mx{margin:0 8px 4px}.alv-dbx .alv-dt1{white-space:nowrap;padding:0 6px;border-radius:5px;background:rgba(248,113,113,.13);color:#fecaca;font-size:11px;font-weight:600}
      .alv-win{position:absolute;z-index:20;display:flex;flex-direction:column;border-radius:12px;border:1px solid #2e3a55;background:rgba(7,9,15,.9);box-shadow:0 8px 28px rgba(0,0,0,.45);overflow:hidden;font-size:12px;color:#e2e8f0}.alv-win.hidden{display:none}
      .alv-wh{display:flex;align-items:center;gap:6px;padding:6px 8px;cursor:move;touch-action:none;background:#0c1019;border-bottom:1px solid #1e293b}.alv-win select{min-width:0;flex:1;background:#07090f;border:1px solid #2e3a55;border-radius:.5rem;padding:.22rem .4rem;font-size:12px;color:#e2e8f0}
      .alv-wrs{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 52%,#f5c542 52% 58%,transparent 58% 68%,#f5c542 68% 74%,transparent 74% 84%,#f5c542 84% 90%,transparent 90%)}
      .alv-go{background:linear-gradient(135deg,#f5c542,#c8941c);color:#07090f;border-color:#f5c542;font-weight:700}
      .alv-tg{display:flex;align-items:center;gap:7px;width:100%;padding:5px 7px;border-radius:8px;border:1px solid transparent;text-align:left;color:#cbd5e1;background:rgba(148,163,184,.06)}
      .alv-tg:hover{border-color:#2e3a55}.alv-tg>span:nth-child(2){flex:1;min-width:0;line-height:1.2}
      .alv-tg::after{content:"";flex:none;width:26px;height:14px;border-radius:9px;background:radial-gradient(circle at 7px 7px,#94a3b8 4.6px,transparent 5.2px),#1b2438;transition:background .12s}
      .alv-tg[aria-pressed="true"]{color:#fff;background:rgba(245,197,66,.11);border-color:rgba(245,197,66,.35)}
      .alv-tg[aria-pressed="true"]::after{background:radial-gradient(circle at 19px 7px,#07090f 4.6px,transparent 5.2px),#f5c542}
      .alv-grp{padding:.45rem .5rem;border-radius:.6rem;border:1px solid #2e3a55;font-weight:600;font-size:12.5px;color:#cbd5e1;background:#0c1019}
      .alv-grp[aria-pressed="true"]{background:linear-gradient(180deg,rgba(245,197,66,.2),rgba(245,197,66,.07));border-color:#f5c542;color:#fde68a}
      .alv-sub{padding:.3rem .65rem;border-radius:999px;border:1px solid transparent;font-size:12px;color:#a9b8cd;white-space:nowrap}
      .alv-sub:hover{color:#fff;border-color:#2e3a55}.alv-sub[aria-pressed="true"]{background:#f5c542;color:#07090f;font-weight:700}
      .alv-subs{display:flex;flex-wrap:wrap;gap:2px}@media (max-width:640px){.alv-subs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.alv-subs::-webkit-scrollbar{display:none}}
      .alv-body table{border-collapse:collapse}.alv-body td,.alv-body th{padding-top:4px;padding-bottom:4px}.alv-body tbody tr:nth-child(even)>td{background:rgba(148,163,184,.04)}
      .alv-body thead th{font-weight:600;font-size:11px;color:#8fa0b8;border-bottom:1px solid #24304a}.alv-body .overflow-y-auto thead th{position:sticky;top:0;background:#0c1019;z-index:1}
      .alv-note{margin-top:.6rem;font-size:11px;color:#94a3b8;line-height:1.5}.alv-note>summary{cursor:pointer;color:#8fa0b8;width:fit-content}.alv-note>summary:hover{color:#fde68a}
      .alv-seg{display:inline-flex;border:1px solid #2e3a55;border-radius:.5rem;overflow:hidden}.alv-seg>button{padding:.38rem .5rem;font-size:12px;border-right:1px solid #1e293b}.alv-seg>button:last-child{border-right:0}
      .alv-editbar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:21;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;max-width:calc(100% - 16px);padding:9px 12px;border-radius:12px;background:rgba(7,9,15,.95);border:1px solid #f5c542;font-size:12px;color:#e2e8f0;box-shadow:0 8px 30px rgba(0,0,0,.5)}
      @media (max-width:640px){.alv-editbar{top:auto;bottom:8px;transform:translateX(-50%);width:calc(100% - 16px);font-size:11px;padding:7px}}
      .alv-kg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,7.6rem),1fr));gap:6px}.alv-kpi{border:1px solid #1e293b;border-radius:.6rem;background:rgba(7,9,15,.6);padding:6px 9px;text-align:left;min-width:0}
      .alv-kl{font-size:10.5px;line-height:1.25;color:#8fa0b8}.alv-kv{font-size:15px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums;line-height:1.35}.alv-kv small{font-size:11px;font-weight:500;color:#94a3b8}.alv-ks{font-size:10.5px;color:#7f90a8;font-variant-numeric:tabular-nums;line-height:1.3}
      button.alv-kb{border-color:rgba(245,197,66,.4);cursor:pointer}button.alv-kb:hover,.alv-kon{border-color:#f5c542!important;background:rgba(245,197,66,.09)}
      .alv-tb{border:1px solid #24304a;border-radius:.8rem;background:rgba(7,9,15,.45);padding:8px 10px;min-width:0}.alv-tbh{font-weight:700;font-size:14px;margin-bottom:6px}
      .alv-pl{display:inline-block;padding:0 6px;border:1px solid #2e3a55;border-radius:6px;font-size:10.5px;line-height:1.6;color:#cbd5e1;background:rgba(148,163,184,.08)}
      .alv-skt{display:inline-block;padding:0 5px;border:1px solid;border-radius:5px;font-size:10px;line-height:1.5;font-weight:600;vertical-align:1px}
      .alv-more{display:block;margin:6px auto 0;padding:.28rem .9rem;border-radius:999px;border:1px solid #2e3a55;font-size:11.5px;color:#cbd5e1}.alv-more:hover{border-color:#f5c542;color:#fde68a}
      .alv-sbx{margin:2px 0 6px;padding:8px 10px;border-left:2px solid #f5c542;background:rgba(7,9,15,.6);border-radius:0 .5rem .5rem 0;font-size:12px}.alv-opn>td{background:rgba(245,197,66,.08)!important}
      .alv-fo>summary{cursor:pointer;width:fit-content;font-weight:600;font-size:13px;color:#e2e8f0;padding:.3rem .7rem;border:1px solid #2e3a55;border-radius:.6rem;background:#0c1019}.alv-fo>summary:hover{border-color:#f5c542}
      .alv-gear{margin-top:6px;padding:6px 8px;border:1px dashed #2e3a55;border-radius:.5rem;font-size:11px;line-height:1.7}.alv-dot{display:inline-block;width:8px;height:8px;border-radius:3px;margin-right:5px}
      .alv-bl{display:grid;grid-template-columns:8.5rem minmax(0,1fr);align-items:center;gap:8px;padding:2px 0;font-size:11.5px}.alv-bt{position:relative;height:16px;border-radius:4px;background:rgba(148,163,184,.1)}.alv-bt>button{position:absolute;top:1px;bottom:1px;border-radius:3px}.alv-bt>button:hover{outline:2px solid #fff}.alv-bt>i{position:absolute;top:-2px;bottom:-2px;width:2px;background:#fde68a;pointer-events:none}
      .alv-side.alv-pick>*{display:none!important}.alv-side.alv-pick>[data-alv-sel]{display:block!important;flex:1 1 auto!important;min-height:12rem;overflow-y:auto;color:#cbd5e1;font-size:12px}
      .alv-win.alv-pick>div:not([data-alv-wmv]):not([data-alv-wbody]){display:none}
      .alv-ph{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:-2px 0 8px;padding-bottom:6px;border-bottom:1px solid #24304a}.alv-ph>b{color:#fde68a;font-size:13px}.alv-ph>button{padding:.25rem .65rem;border-radius:.5rem;border:1px solid #2e3a55;font-size:11.5px;color:#e2e8f0;background:#0c1019;white-space:nowrap}.alv-ph>button:hover{border-color:#f5c542;color:#fde68a}
      .alv-back{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;border-radius:999px;border:1px solid #f5c542;background:rgba(7,9,15,.93);box-shadow:0 6px 22px rgba(0,0,0,.5);font-size:12.5px;color:#e2e8f0;white-space:nowrap}.alv-back.hidden{display:none}.alv-back>b{font-size:15px;color:#fde68a;font-variant-numeric:tabular-nums}.alv-back>button{padding:.28rem .7rem;border-radius:999px;border:1px solid #2e3a55;font-variant-numeric:tabular-nums}.alv-back>button:hover{border-color:#f5c542;color:#fde68a}
      @media (min-width:1280px){.alv-2c{grid-template-columns:minmax(0,1fr) 22rem}}
      .alv-hsm{display:block}@media (max-width:640px){.alv-hsm{display:none}}
      .alv-tw{display:flex;gap:4px;min-width:0}.alv-tw>.alv-tg{flex:1;min-width:0}.alv-on1{flex:none;padding:0 8px;border-radius:8px;border:1px solid #2e3a55;font-size:10.5px;color:#94a3b8}.alv-on1:hover{border-color:#f5c542;color:#fde68a}.alv-on1[aria-pressed="true"]{background:#f5c542;color:#07090f;border-color:#f5c542;font-weight:700}
      .alv-rgc{position:relative;cursor:pointer;margin-top:4px}.alv-rgc>svg{display:block;width:100%;height:96px;border-radius:.5rem;background:#07090f}
      @media (max-width:1023px){.alv-wbt{display:none}}
      @media (min-width:1024px){.aoo-live.alv-wide:not(.alv-kino){width:calc(var(--alvw) - 20px);margin-left:calc(50% - var(--alvw) / 2 + 10px)!important;max-width:none}.aoo-live.alv-wide:not(.alv-kino) .alv-mapwrap{aspect-ratio:auto!important;height:max(27rem,calc(100vh - 158px))}.aoo-live.alv-wide:not(.alv-kino)>.alv-main{grid-template-columns:minmax(0,1fr) 24rem}.aoo-live.alv-wide .alv-mapwrap>.alv-nokino{display:none}.aoo-live.alv-wide:not(.alv-kino)>.alv-ctl{padding-left:50px;padding-right:62px}.aoo-live.alv-wide.alv-lpo:not(.alv-kino)>.alv-main{grid-template-columns:var(--alvlp,22rem) minmax(0,1fr) 24rem}}
      @media (max-width:1750px) and (min-width:900px){.aoo-live.alv-kino>.alv-ctl{gap:4px}.aoo-live.alv-kino>.alv-ctl>[data-alv-dir]{display:none}}
      .alv-lp{contain:size;overflow-y:auto;overscroll-behavior:contain;border:1px solid #2e3a55;border-radius:.75rem;background:#0a0d16}.alv-lp.hidden{display:none}
      .alv-lp>.alv-lines{grid-template-columns:minmax(0,1fr);border:0;border-radius:0;background:none}.aoo-live:not(.alv-kino) .alv-lp>.alv-menu{max-height:none;overflow:visible;border:0;border-radius:0}.alv-lp>.alv-lines:not(.hidden)+.alv-menu:not(.hidden){border-top:1px solid #2e3a55}
      .alv-lph{display:none}.alv-lp .alv-lph{display:flex;justify-content:space-between;align-items:center;grid-column:1/-1;font-size:14px;color:#f5c542}.alv-lph button{padding:.25rem .5rem;border:1px solid #2e3a55;border-radius:.4rem;color:#e2e8f0;font-size:11px}
      .alv-hpb{display:inline-flex;align-items:center;gap:6px;padding:.42rem .7rem;border-radius:.6rem;border:1px solid #2e3a55;background:#0c1019;color:#cbd5e1;font-weight:600;font-size:12.5px}.alv-hpb:hover{border-color:#f5c542}.alv-hpb[aria-pressed="false"]{border-color:#f5c542;color:#fde68a;background:rgba(245,197,66,.1)}
      .alv-hpi{display:grid;place-items:center;width:2rem;height:2rem;border-radius:.5rem;background:rgba(7,9,15,.72);color:#fde68a;border:1px solid rgba(253,230,138,.35)}.alv-hpi[aria-pressed="false"]{background:#f5c542;color:#07090f}
      .alv-rw>button{display:inline-flex;align-items:center;gap:4px;font-variant-numeric:tabular-nums}.alv-rwl{display:inline-flex;align-items:center;gap:4px}@media (max-width:640px){.alv-rw>button{padding:.4rem .34rem;gap:3px}.alv-rwl{display:flex;flex-wrap:wrap;width:100%;justify-content:center}.alv-rwl>[data-alv-hl]{order:5}.alv-body .overflow-x-auto .alv-sbx{position:sticky;left:0;width:calc(100vw - 48px);overflow-x:auto}}`;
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
    injectCss(); CTX = CTX || {}; normSk(R); if ((R.v || 0) < 6 && !R._rf) { R._rf = 1; R.m.forEach(rageFix); }
    const de = !EN();
    R.rs = R.rs || []; R.gat = R.gat || []; R.gr = R.gr || []; R.dmg = R.dmg || []; R.scs = R.scs || []; R.scout = R.scout || []; R.sko = R.sko || []; R.kl = R.kl || []; R.ry = R.ry || []; R.kf = R.kf || []; R.prof = R.prof || {}; R.bm = R.bm || []; R.skd = R.skd || []; R.gd = R.gd || [];
    const dur = R.dur, clockEnd = (R.end - R.t0) / 100;
    const OV = CTX.ov || null;   // Overlay der App: nur die Anzeigen, durchsichtig, ohne Karte (CTX.ov = { canvas, o, part, save })
    const O = OV ? Object.assign({}, OPT0, { bfc: false }, OV.o) : loadOpt(); let OX = loadFs();   // O = gerade aktive Auswahl, OX = die der anderen Ansicht (Vollbild ↔ normal)
    const rest = (t) => (OV ? mmss(Math.ceil((clockEnd - t) / 10 - 0.001)) : mmss((clockEnd - t) / 10));      // Restzeit; über dem Spiel aufgerundet, genau wie die Uhr im Spiel
    const saveO = () => { if (OV) { if (OV.save) OV.save(O); return; } if (S.kino) { try { localStorage.setItem(OPTF_KEY, JSON.stringify(O)); } catch (e) { /* egal */ } } else saveOpt(O); };
    const DZ = de ? ',' : '.'; let hudAt = 0;
    const S = { t: 0, play: false, spd: 4, sel: null, team: -1, pl: -1, cat: 'all', view: { k: 1, x: 0, y: 0 }, flash: null, lastEvN: -1, lastSel: '', tabStat: 'end', rec: null, marks: Object.assign({ tp: {} }, CTX.marks || {}), lastT: null, lastNow: 0 };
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
    const tps = evOf('tp'), tpsBy = R.pl.map(() => []); for (const e of tps) if (tpsBy[e[2]]) tpsBy[e[2]].push(e);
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
    // fehlt die Meldung „voll erobert“ in der Aufnahme: nach 3 Min. (erste Eroberung) bzw. 2 Min. (Übernahme) gilt das Gebäude trotzdem als voll
    R.bd.forEach((b, i) => { if (!BLD[b[0]] || !BLD[b[0]][2]) return; const O_ = bOwn[i], F_ = bFull[i]; let add = 0; O_.forEach((x, k) => { if (x[1] !== 0 && x[1] !== 1) return; const e = k + 1 < O_.length ? O_[k + 1][0] : dur, f = x[0] + (F_.some((y) => y[1] >= 0 && y[0] < x[0]) ? 1200 : 1800); if (f + 100 < e && !F_.some((y) => y[1] === x[1] && y[0] >= x[0] - 20 && y[0] < e)) { F_.push([f, x[1]]); if (e < dur) F_.push([e, -1]); add++; } }); if (add) F_.sort((x, y) => x[0] - y[0] || x[1] - y[1]); });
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
    //      Jeder Marsch wird einmal fein abgetastet (0,3 s), von Zuckern befreit, um Felsen herum gelegt und über ±1,5 s geglättet – danach nur noch Nachschlagen.
    const TS = 3, TR = 5;
    function track(m) {
      if (m._tk !== undefined) return m._tk; const n = Math.max(2, Math.ceil((m.e - m.s) / TS) + 1), a = new Float32Array(n), b = new Float32Array(n);
      for (let i = 0; i < n; i++) { const p = mPos(m, Math.min(m.e, m.s + i * TS)); if (!p) { m._tk = null; return null; } a[i] = p[0]; b[i] = p[1]; }
      WALLNAV.clean(a, b, n, (m._fx || []).filter((f) => f[2] === 54).map((f) => Math.round((f[0] - m.s) / TS)));
      const J = []; for (let i = 1; i < n; i++) if (Math.hypot(a[i] - a[i - 1], b[i] - b[i - 1]) > 25) J.push(i);   // echte Sprünge bleiben Sprünge
      const lo = new Int32Array(n), hi = new Int32Array(n); for (let i = 0, k = 0; i < n; i++) { while (k < J.length && J[k] <= i) k++; lo[i] = k ? J[k - 1] : 0; hi[i] = k < J.length ? J[k] - 1 : n - 1; }
      const box = (v) => { const c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + v[i]; const o = new Float32Array(n); for (let i = 0; i < n; i++) { const r = Math.min(TR, i - lo[i], hi[i] - i); o[i] = (c[i + r + 1] - c[i - r]) / (2 * r + 1); } return o; };
      const A = box(box(a)), B = box(box(b));
      // Glättung darf keine Ecke durch den Fels abschneiden: dort zurück auf die genaue Bahn
      for (let i = 1; i < n; i++) if (Math.abs(A[i] - A[i - 1]) + Math.abs(B[i] - B[i - 1]) > 0.03 && WALLNAV.hits(A[i - 1], B[i - 1], A[i], B[i]) && !WALLNAV.hits(a[i - 1], b[i - 1], a[i], b[i])) { for (let j = Math.max(0, i - 8); j < Math.min(n, i + 8); j++) { const w = Math.min(1, 2 - Math.abs(j - i + 0.5) / 4); A[j] += (a[j] - A[j]) * w; B[j] += (b[j] - B[j]) * w; } i += 7; }
      m._tk = [A, B, n]; return m._tk;
    }
    function sPos(m, t) { const k = track(m); if (!k) return mPos(m, t); const f = Math.max(0, Math.min(k[2] - 1, (t - m.s) / TS)), i = Math.min(k[2] - 2, Math.floor(f)), g = f - i; if (Math.abs(k[0][i + 1] - k[0][i]) + Math.abs(k[1][i + 1] - k[1][i]) > 20) { const j = g < 0.5 ? i : i + 1; return [k[0][j], k[1][j]]; } return [k[0][i] + (k[0][i + 1] - k[0][i]) * g, k[1][i] + (k[1][i + 1] - k[1][i]) * g]; }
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
    const rsBusy = busyOf(R);
    const gathererAt = (i, t) => { for (const x of rsBusy[i]) if (x[0] <= t && t <= x[1]) return x[2]; return -1; };
    // Kartengrenzen
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const grow = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    R.bd.forEach((b) => grow(b[1], b[2])); R.ct.forEach((c) => grow(c[2], c[3]));
    if (x0 > x1) { x0 = 800; x1 = 1350; y0 = 800; y1 = 1350; }
    x0 -= 30; x1 += 30; y0 -= 30; y1 += 30;
    const W0 = x1 - x0, H0 = y1 - y0;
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
    // Karten-Schalter nach Gruppen; die Anzeigen am Rand stehen nur im Overlay-Menü
    const LGRP = [[de ? 'Märsche' : 'Marches', [['mar', de ? 'Märsche' : 'Marches'], ['nm', de ? 'Namen' : 'Names'], ['arr', de ? 'Pfeile am Ziel' : 'Target arrows'], ['tr', de ? 'Spur 30 s' : 'Trail 30 s'], ['ral', de ? 'Rallys hervorheben' : 'Highlight rallies'], ['rgb', de ? 'Wut-Balken' : 'Rage bars'], ['hpb', de ? 'Truppen-Balken' : 'Troop bars'], ['idle', de ? 'Untätig 💤' : 'Idle 💤'], ['focus', de ? 'Spieler-Fokus' : 'Player focus']], `<span class="text-slate-400">${de ? 'Laufwege' : 'Paths'}</span><span class="inline-flex rounded-md border border-ink-600 overflow-hidden mr-1">${[['all', de ? 'Alle' : 'All'], ['0', esc(R.al[0] ? R.al[0].tag : 'A')], ['1', esc(R.al[1] ? R.al[1].tag : 'B')], ['off', de ? 'Aus' : 'Off']].map(([k, l]) => `<button type="button" data-alv-ln="${k}" class="alv-chip px-2 py-0.5">${l}</button>`).join('')}</span>`],
      [de ? 'Kampf' : 'Fighting', [['heat', de ? 'Kämpfe' : 'Fights'], ['bfc', de ? 'Kampf-Zähler' : 'Fight counter'], ['beam', de ? 'Angriffs-Linien' : 'Attack lines'], ['pin', de ? 'Eingekesselt' : 'Surrounded'], ['asm', de ? 'Skill-Treffer' : 'Skill hits'], ['dbf', de ? 'Debuffs (bei Zoom)' : 'Debuffs (when zoomed)'], ['hm', 'Heatmap']]],
      [de ? 'Karte' : 'Map', [['mid', de ? 'Mitte-Kasten' : 'Middle box'], ['wall', de ? 'Felsen und Startbereiche' : 'Rocks and start areas']].concat(plan ? [['plan', de ? 'Plan-Lanes' : 'Plan lanes']] : [])],
      [de ? 'Sammeln' : 'Gathering', [['rs', de ? 'Ressourcen' : 'Resources'], ['wpre', de ? 'Nächste Welle vorher zeigen' : 'Preview the next wave'], ['groute', de ? 'Sammel-Routen' : 'Gather routes']]]];
    const LKEY = [].concat(...LGRP.map((x) => x[1].map((q) => q[0]))), OKEY = ['ob', 'enb', 'sbar', 'bl', 'ryl', 'arkb', 'kf', 'race', 'mini', 'gth', 'skb', 'ban'];
    const DK = de ? [['tick', '📋 Live-Ticker'], ['sel', '👆 Angeklickter Marsch oder Gebäude'], ['db', '▼ Debuffs'], ['bu', '▲ Buffs'], ['rg', '🔥 Wut'], ['dm', '⚔ Schaden'], ['ry', '🔺 Rallys'], ['ga', '🏛 Garnisonen'], ['ak', '✨ Ark-Skills und Energie'], ['gt', '🌾 Sammeln']] : [['tick', '📋 Live ticker'], ['sel', '👆 Clicked march or building'], ['db', '▼ Debuffs'], ['bu', '▲ Buffs'], ['rg', '🔥 Rage'], ['dm', '⚔ Damage'], ['ry', '🔺 Rallies'], ['ga', '🏛 Garrisons'], ['ak', '✨ Ark skills and energy'], ['gt', '🌾 Gathering']];
    const dkSel = `<select data-alv-dk aria-label="${de ? 'Was soll hier stehen?' : 'What to show here?'}" class="flex-1 min-w-0 bg-ink-950 border border-gold-500/60 rounded-lg px-2 py-1 text-gold-200 font-semibold">${DK.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>`;
    const tmOpt = `<option value="-1">${de ? 'Beide Teams' : 'Both teams'}</option>${R.al.map((a, i) => `<option value="${i}">${esc(a.tag)}</option>`).join('')}`, plOpt = `<option value="-1">${de ? 'Alle Spieler' : 'All players'}</option>${R.al.map((a, ti) => `<optgroup label="${esc(a.tag)}">${R.pl.map((p, i) => [p, i]).filter(([p]) => p[2] === ti).sort((a_, b_) => a_[0][1].localeCompare(b_[0][1])).map(([p, i]) => `<option value="${i}">${esc(p[1])}</option>`).join('')}</optgroup>`).join('')}`;
    // Spulen: ein Pfeil = 3 s, zwei = 5 s, drei = 10 s; v > 0 = zurück, v < 0 = vor
    const rwB = (v) => { const n = { 3: 1, 5: 2, 10: 3 }[Math.abs(v)], t = `${Math.abs(v)} ${v > 0 ? (de ? 'Sekunden zurück' : 'seconds back') : (de ? 'Sekunden vor' : 'seconds forward')}`, ar = `<svg width="${n * 6 + 1}" height="10" viewBox="0 0 ${n * 6 + 1} 10" aria-hidden="true">${[...Array(n)].map((_, i) => `<path d="${v > 0 ? `M${i * 6 + 6} .5v9L${i * 6 + 0.5} 5z` : `M${i * 6 + 0.5} .5v9L${i * 6 + 6} 5z`}" fill="currentColor"/>`).join('')}</svg>`, nu = `<span>${Math.abs(v)}</span>`; return `<button type="button" data-alv-bk="${v}" title="${t}" aria-label="${t}">${v > 0 ? ar + nu : nu + ar}</button>`; };
    host.innerHTML = `
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1">${tm(0)}
        <div class="text-center"><div data-alv-clock class="font-display text-2xl sm:text-3xl text-gold-300 tabular-nums">60:00</div><div data-alv-phase class="text-[11px] text-slate-400">&nbsp;</div></div>${tm(1)}</div>
      <div class="flex flex-wrap items-center gap-1.5 text-[11px]" translate="no">
        <button type="button" data-alv-lbtn aria-expanded="false" class="alv-fold">🗺 ${de ? 'Linien & Karte' : 'Lines & map'} <i data-alv-lcnt></i></button><button type="button" data-alv-menubtn aria-expanded="false" class="alv-fold">🖥 Overlay <i data-alv-ocnt></i></button><button type="button" data-alv-hp class="alv-hpb" title="${de ? 'Punkte, Energie, Banner und alle anderen Anzeigen auf der Karte ein- oder ausblenden (Taste H)' : 'Show or hide score, energy, banners and all other panels on the map (key H)'}"></button>
        <button type="button" data-alv-unfocus class="hidden px-2 py-0.5 rounded-md border border-amber-400 text-amber-200 bg-amber-500/10"></button>
        <button type="button" data-alv-unfollow class="hidden px-2 py-0.5 rounded-md border border-sky-400 text-sky-200 bg-sky-500/10">✕ ${de ? 'Folgen beenden' : 'Stop following'}</button>
        <span class="sm:ml-auto flex flex-wrap items-center gap-1"><button type="button" data-alv-wide class="alv-wbt alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950" title="${de ? 'Den ganzen Bildschirm nutzen: große Karte mit den Anzeigen darauf, Details rechts. Die Menüs klappen links auf.' : 'Use the whole screen: big map with the panels on it, details right. The menus open on the left.'}">↔ ${de ? 'Ganze Breite' : 'Full width'}</button><button type="button" data-alv-follow-ark class="px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">🎥 ${de ? 'Arche folgen' : 'Follow Ark'}</button>
        <button type="button" data-alv-dir class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">🎬 ${de ? 'Regie-Kamera' : 'Director camera'}</button>
        <button type="button" data-alv-voice class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">🔊 ${de ? 'Kommentator' : 'Commentator'}</button>
        <button type="button" data-alv-film class="alv-go px-2.5 py-0.5 rounded-md border">🎞 ${de ? 'Highlight-Film' : 'Highlight film'}</button>
        <button type="button" data-alv-kino class="alv-go px-2.5 py-0.5 rounded-md border">🍿 ${de ? 'Kino' : 'Cinema'}</button></span>
      </div>
      <div data-alv-lines class="alv-lines hidden" translate="no"><div class="alv-lph"><b>🗺 ${de ? 'Linien & Karte' : 'Lines & map'}</b><button type="button" data-alv-lbtn2 aria-label="${de ? 'Menü schließen' : 'Close menu'}">✕</button></div>${LGRP.map(([l, L_, x]) => `<div><b class="alv-lh">${l}</b><div class="flex flex-wrap items-center gap-1">${x || ''}${L_.map(([k, n]) => sw(k, n)).join('')}</div></div>`).join('')}</div>
      <div data-alv-mslot><div data-alv-menu class="alv-menu hidden" translate="no"></div></div>
      <div class="alv-main grid gap-2 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div data-alv-lp class="alv-lp hidden" translate="no"></div>
        <div class="alv-mapwrap relative rounded-xl overflow-hidden border border-ink-700" style="aspect-ratio:${W0}/${H0};min-height:280px;background:#d8c39a">
          <canvas data-alv-map class="absolute inset-0 w-full h-full cursor-crosshair" role="img" aria-label="${de ? 'Karte des Replays' : 'Replay map'}"></canvas>
          <div data-alv-tip class="alv-tip hidden"></div>
          <div data-alv-win class="alv-win hidden" translate="no"><div data-alv-wmv class="alv-wh"><span class="text-slate-500" aria-hidden="true">⠿</span>${dkSel}<button type="button" data-alv-wbtn class="px-2 py-0.5 rounded-md border border-ink-600" aria-label="${de ? 'Fenster schließen' : 'Close window'}">✕</button></div>
            <div class="flex flex-wrap gap-1 px-2 py-1.5"><select data-alv-team aria-label="Team">${tmOpt}</select><select data-alv-pl aria-label="${de ? 'Spieler' : 'Player'}">${plOpt}</select></div><div data-alv-dctl class="hidden flex flex-wrap items-center gap-1 px-2 pb-1.5 text-[11px]"></div><div data-alv-wbody class="alv-dbx flex-1 min-h-0"></div><span data-alv-wrs class="alv-wrs" title="${de ? 'Größe ändern' : 'Resize'}"></span></div>
          <div data-alv-editbar class="alv-editbar hidden"><span>${de ? '<b>Ziehen</b> = verschieben · <b class="text-gold-300">⤡</b> = Größe · <b class="text-red-300">✕</b> = ausblenden' : '<b>Drag</b> = move · <b class="text-gold-300">⤡</b> = size · <b class="text-red-300">✕</b> = hide'}</span><button type="button" data-alv-posreset class="px-2 py-1 rounded-md border border-ink-600">↺ ${de ? 'Alles zurück' : 'Reset all'}</button><button type="button" data-alv-menubtn class="px-2 py-1 rounded-md border border-ink-600">⚙ ${de ? 'Was anzeigen?' : 'What to show?'}</button><button type="button" data-alv-edit class="alv-go px-3 py-1 rounded-md border">✓ ${de ? 'Fertig' : 'Done'}</button></div>
          <div data-alv-pop class="alv-tip hidden" style="pointer-events:auto;max-width:18rem"></div>
          <div data-alv-back class="alv-back hidden" translate="no"></div>
          <div class="absolute bottom-1 left-1.5 text-[10px] text-stone-700/80 pointer-events-none alv-nokino">${de ? 'Mausrad / zwei Finger = Zoom · Ziehen = Verschieben · Doppelklick = zurück' : 'Wheel / two fingers = zoom · drag = pan · double-click = reset'}</div>
          <div class="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1"><button type="button" data-alv-hp="i" class="alv-hpi mb-2"></button>${[['1', '+', de ? 'näher' : 'zoom in'], ['-1', '−', de ? 'weiter weg' : 'zoom out'], ['0', '⟲', de ? 'ganze Karte' : 'whole map']].map(([k, l, a]) => `<button type="button" data-alv-zoom="${k}" aria-label="${a}" title="${a}" class="w-8 h-8 rounded-lg text-base font-bold" style="background:rgba(7,9,15,.72);color:#fde68a;border:1px solid rgba(253,230,138,.35)">${l}</button>`).join('')}</div>
        </div>
        <div class="alv-side flex flex-col gap-2 min-h-0" translate="no">
          <div class="alv-nokino flex items-center gap-1.5 text-xs">${dkSel}</div>
          <div class="grid grid-cols-3 gap-1.5" data-alv-cnt></div>
          <div data-alv-sel class="rounded-xl border border-ink-700 bg-ink-900/60 p-2 text-xs text-slate-400"></div>
          <div class="flex flex-wrap gap-1 text-[11px]" data-alv-cats></div>
          <div class="alv-flt flex gap-1.5 text-xs">
            <select data-alv-team aria-label="Team" class="flex-1 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1">${tmOpt}</select>
            <select data-alv-pl aria-label="${de ? 'Spieler' : 'Player'}" class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1">${plOpt}</select>
          </div>
          <div data-alv-dctl class="hidden flex flex-wrap items-center gap-1 text-[11px]"></div>
          <div data-alv-dbody class="alv-dbx rounded-xl border border-ink-700 bg-ink-900/40"></div>
          <div data-alv-tick class="flex-1 min-h-[8rem] max-h-[20rem] lg:max-h-none overflow-y-auto rounded-xl border border-ink-700 bg-ink-900/40 text-xs divide-y divide-ink-800" aria-label="Live-Ticker"></div>
        </div>
      </div>
      <div class="alv-ctl flex flex-wrap items-center gap-2">
        <span class="alv-rwl"><button type="button" data-alv-hl="-1" class="px-2 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300" title="${de ? 'vorheriges Highlight' : 'previous highlight'}">◀ ⭐</button><span class="alv-seg alv-rw">${[10, 5, 3].map((v) => rwB(v)).join('')}</span><button type="button" data-alv-play class="px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm min-w-[5.5rem]">▶ Play</button><span class="alv-seg alv-rw">${[-3, -5, -10].map((v) => rwB(v)).join('')}</span><button type="button" data-alv-hl="1" class="px-2 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300" title="${de ? 'nächstes Highlight' : 'next highlight'}">⭐ ▶</button></span>
        <span class="alv-seg" role="group" aria-label="${de ? 'Tempo' : 'Speed'}">${[0.5, 1, 2, 4, 8, 16].map((v) => `<button type="button" data-alv-spd="${v}" class="alv-chip">${v === 0.5 ? '½' : v}×</button>`).join('')}</span>
        <input type="range" data-alv-rng min="0" max="${dur}" step="1" value="0" class="flex-1 min-w-[8rem] accent-amber-400" aria-label="${de ? 'Zeitleiste' : 'Timeline'}">
        <span data-alv-rt class="text-xs text-slate-400 tabular-nums w-24 text-right"></span>
        <button type="button" data-alv-menubtn class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-gold-500/60 text-gold-300 text-xs font-semibold">⚙ Overlay</button>
        <button type="button" data-alv-edit class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-gold-500/60 text-gold-300 text-xs">✥</button>
        <button type="button" data-alv-wbtn class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-gold-500/60 text-gold-300 text-xs">🔎 ${de ? 'Detail' : 'Detail'}</button>
        <button type="button" data-alv-dw="dr" class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">📋 ${de ? 'Ticker' : 'Ticker'}</button>
        <button type="button" data-alv-dw="ds" class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">📊 ${de ? 'Statistik' : 'Stats'}</button>
        <button type="button" data-alv-dw="dt" class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">📈 ${de ? 'Zeitleiste' : 'Timeline'}</button>
        <button type="button" data-alv-dir class="alv-onlykino alv-chip px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs">🎬 ${de ? 'Regie' : 'Director'}</button>
        <button type="button" data-alv-kino class="alv-onlykino px-2.5 py-1.5 rounded-lg border border-red-400/60 text-xs text-red-200">✕ ${de ? 'Vollbild aus' : 'Exit fullscreen'}</button>
      </div>
      <div class="alv-spw relative"><canvas data-alv-spark class="w-full rounded-lg border border-ink-700 bg-ink-900/40 cursor-pointer" style="height:212px" role="img" aria-label="${de ? 'Zeitleiste mit Punkten, Phasen, Ark-Skills und Markierungen – klicken zum Springen' : 'Timeline with score, phases, Ark skills and markers – click to jump'}"></canvas><div data-alv-tip2 class="alv-tip hidden"></div></div>
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        ${CTX.canMark ? `<button type="button" data-alv-addhl="all" class="px-2 py-1 rounded-lg border border-gold-500/60 text-gold-300 hover:bg-gold-500/10" title="${de ? 'Highlight für alle setzen (Ark-Leader)' : 'Set highlight for everyone (Ark leader)'}">⭐ Highlight</button>` : ''}
        <button type="button" data-alv-addhl="fav" class="px-2 py-1 rounded-lg border border-pink-400/60 text-pink-200 hover:bg-pink-500/10" title="${de ? 'Favorit nur für dich' : 'Favourite just for you'}">★ ${de ? 'Favorit' : 'Favourite'}</button>
        ${CTX.id ? `<button type="button" data-alv-link class="px-2 py-1 rounded-lg border border-ink-600 hover:text-gold-300">🔗 Link</button>` : ''}
        <button type="button" data-alv-clipbtn class="px-2 py-1 rounded-lg border border-ink-600 hover:text-gold-300">⏺ Clip</button>
        <button type="button" data-alv-fs class="px-2 py-1 rounded-lg border border-ink-600 hover:text-gold-300">⛶ ${de ? 'Vollbild' : 'Fullscreen'}</button>
        <details class="sm:ml-auto text-[11px] text-slate-400"><summary class="cursor-pointer hover:text-gold-300">⌨ ${de ? 'Tasten und Zeichen' : 'Keys and symbols'}</summary><div class="mt-1 max-w-3xl">${de ? 'Leertaste = Play/Pause · ←/→ = 1 s · Shift+←/→ = 10 s · +/− = Tempo · F = Vollbild · N/B = nächstes/voriges Highlight · K = Kino · R = Regie · O = Overlay-Menü · H = Anzeigen aus/an · D = Detail-Fenster im Vollbild' : 'Space = play/pause · ←/→ = 1 s · shift+←/→ = 10 s · +/− = speed · F = fullscreen · N/B = next/previous highlight · K = cinema · R = director · O = overlay menu · H = hide/show panels · D = detail window in fullscreen'}<br>${de ? 'Marsch: Zeichen = Truppenart · Flagge = Garnison · dunkles Dreieck mit lila Rand = Rally · ☠ = Rückmarsch nach Niederlage · grüner Ring = gewählter Spieler · gelber Balken = Wut (rot = voll)' : 'March: icon = troop type · flag = garrison · dark triangle with purple edge = rally · ☠ = return after defeat · green ring = selected player · yellow bar = rage (red = full)'} · ${skSvg(53, 14)} = ${esc(skillName(53))}<br>${de ? 'Karte: kleiner brauner Ring = Platz, an dem später eine Ressource erscheint · farbiger Kreis mit 1/2/3 = Ressource dieser Stufe ist da · kleines Quadrat = Stadt · Raute mit 👁 = Späher · heller Punkt, der über eine Linie läuft = Angriff · 12 ⚔ 9 = so viele Märsche kämpfen dort gerade · rote Zeichen unter dem Marsch = Debuffs' : 'Map: small brown ring = spot where a resource appears later · coloured circle with 1/2/3 = resource of that level is there · small square = city · diamond with 👁 = scout · bright dot running along a line = attack · 12 ⚔ 9 = marches fighting there right now · red icons below a march = debuffs'}</div></details>
      </div>
      <div data-alv-clip class="hidden rounded-xl border border-ink-700 bg-ink-900/60 p-2 text-xs flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-0.5">${de ? 'Start (Replay-Uhr)' : 'Start (replay clock)'}<input data-alv-cs class="w-20 bg-ink-950 border border-ink-600 rounded px-2 py-1 tabular-nums" placeholder="41:20"></label>
        <label class="flex flex-col gap-0.5">${de ? 'Länge (Sek.)' : 'Length (s)'}<input data-alv-cl type="number" min="5" max="900" value="90" class="w-20 bg-ink-950 border border-ink-600 rounded px-2 py-1"></label>
        <label class="flex flex-col gap-0.5">${de ? 'Tempo' : 'Speed'}<select data-alv-cv class="bg-ink-950 border border-ink-600 rounded px-2 py-1">${[1, 2, 4, 8].map((v) => `<option value="${v}" ${v === 2 ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>
        <button type="button" data-alv-crec class="px-3 py-1.5 rounded-lg bg-red-500/90 text-white font-semibold">⏺ ${de ? 'Aufnehmen' : 'Record'}</button>
        <button type="button" data-alv-filmrec class="px-3 py-1.5 rounded-lg border border-red-400/60 text-red-200 font-semibold">🎞 ${de ? 'Highlight-Film als Video speichern' : 'Save highlight film as video'}</button>
        <span data-alv-cst class="text-slate-400"></span>
      </div>
      <div data-alv-stats></div>`;
    const $ = (s) => host.querySelector(s);
    // Zugeklappt oder offen und die Detail-Auswahl merkt sich die Seite
    const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* egal */ } };
    const UI = Object.assign({ l: 0, m: 0 }, OV ? {} : lsGet('aoo_live_ui')), D = Object.assign({ k: 'tick', f: 'db', v: 'in', only: false, open: false, w: null }, OV ? {} : lsGet('aoo_live_det')), saveD = () => { if (!OV) lsSet('aoo_live_det', D); };
    for (const q of ['k', 'f']) if (!DK.some((x) => x[0] === D[q])) D[q] = q === 'k' ? 'tick' : 'db'; if (!Array.isArray(D.w) || D.w.length !== 4 || !D.w.every(Number.isFinite)) D.w = null;
    // Handy: Play-Leiste und Zeitleiste direkt unter die Karte, vor den Kasten rechts
    let inn = null; const place = () => { const z = !S.kino && window.innerWidth < 1024; if (z === inn) return; inn = z; (z ? $('.alv-mapwrap') : $('.alv-main')).after($('.alv-ctl'), $('.alv-spw')); };
    if (!OV) place();
    const cv = OV ? OV.canvas : $('[data-alv-map]'); let ctx = cv.getContext('2d'); const sp = $('[data-alv-spark]'), sctx = sp.getContext('2d');
    const CATS = [['all', de ? 'Alle' : 'All', null], ['tp', 'Teleports', ['tp', 'tph']], ['ral', 'Rallys', ['ry', 'ryr']], ['bld', de ? 'Gebäude' : 'Buildings', ['fb', 'occ', 'chg']], ['ark', de ? 'Arche' : 'Ark', ['ark1', 'ark2', 'flag1']], ['fight', de ? 'Kämpfe' : 'Fights', ['fight']], ['sk', de ? 'Skills & Bosse' : 'Skills & bosses', ['sk', 'boss', 'bossk']]];
    $('[data-alv-cats]').innerHTML = CATS.map(([k, l]) => `<button type="button" data-alv-cat="${k}" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600">${l}</button>`).join('');

    // ---- Highlights & Marken für die Zeitleiste
    const bldN = (i) => (R.bd[i] ? bldName(R.bd[i][0]) : '');
    // Führungswechsel: die neue Führung muss 30 Sekunden halten (die Punkte beider Teams kommen versetzt an); der letzte Wechsel zählt immer
    const LEADS = (() => { const o = []; let lead = 0, c = null; for (const s of R.sc) { if (s[1] < 200 || s[2] < 200) continue; const l = Math.sign(s[1] - s[2]); if (!l) continue; if (!lead || l === lead) { lead = l; c = null; continue; } if (!c) c = [s[0], l]; else if (s[0] - c[0] >= 300) { o.push(c); lead = l; c = null; } } if (c) o.push(c); return o; })();
    const HL = (() => {
      const C = [];
      for (const e of R.ev) {
        if (e[1] === 'fight') C.push({ t: e[0], w: e[3] + e[4], ic: '💥', tx: `${de ? 'Großer Kampf' : 'Big fight'} ${e[2] >= 0 ? (de ? 'bei ' : 'at ') + bldN(e[2]) : ''} (${e[3]}:${e[4]})`, x: e[5], y: e[6] });
        else if (e[1] === 'ark1' || e[1] === 'ark2') C.push({ t: e[0], w: 100, ic: '🏺', tx: `${e[3]} ${e[1] === 'ark1' ? (de ? 'nimmt die Arche' : 'takes the Ark') : (de ? 'liefert die Arche ab' : 'delivers the Ark')}` });
        else if (e[1] === 'bossk') C.push({ t: e[0], w: 60, ic: '☠', tx: `${de ? 'Boss Welle' : 'Boss wave'} ${e[3]} ${de ? 'besiegt' : 'defeated'}` });
        else if (e[1] === 'chg' && R.bd[e[3]] && BLD[R.bd[e[3]][0]] && BLD[R.bd[e[3]][0]][2] >= 80) C.push({ t: e[0], w: BLD[R.bd[e[3]][0]][2] / 3, ic: '⚔️', tx: `${R.al[e[2]] ? R.al[e[2]].tag : ''} ${de ? 'nimmt' : 'takes'} ${bldN(e[3])}`, x: R.bd[e[3]][1], y: R.bd[e[3]][2] });
      }
      // Führungswechsel und größter Punkte-Umschwung je Minute
      for (const [t, l] of LEADS) C.push({ t, w: 80, ic: '🔄', tx: (de ? 'Führungswechsel: ' : 'Lead change: ') + (R.al[l > 0 ? 0 : 1] || {}).tag });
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
    for (const u of R.as || []) if (u[2] !== 53) MARKS.push({ t: u[0], sk: u[2], a: u[1], ic: skSvg(u[2], 14), row: u[1] === 1 ? 5 : 4, x: u[4], y: u[5], tx: `${skillName(u[2])} · ${u[3] >= 0 ? plName(u[3]) : (R.al[u[1]] || {}).tag}${u[7].length ? ' · ' + u[7].length + (u[6] === 'own' ? '/30' : '') + (de ? ' Märsche' : ' marches') : ''}` });
    waves.forEach((t) => MARKS.push({ t, ic: '🌾', tx: de ? 'Ressourcen-Welle' : 'Resource wave', row: 1 }));
    HL.forEach((h) => MARKS.push(Object.assign({ row: 2 }, h)));
    ownHL().forEach((h, i) => MARKS.push({ t: h.t, ic: '⭐', tx: h.ti || (de ? 'Highlight' : 'Highlight'), row: 2, own: i }));
    FAV.forEach((h, i) => MARKS.push({ t: h.t, ic: '★', tx: h.ti || (de ? 'Favorit' : 'Favourite'), row: 3, fav: i }));
    marksVer++;
    }
    buildMarks();
    const allHL = () => MARKS.filter((m) => m.row === 2 || m.row === 3).sort((a, b) => a.t - b.t);

    // ---- Zeichnen
    let cw = 0, chh = 0, scl = 1, ox = 0, oy = 0, dpr = 1;
    const wideOn = () => !OV && !!UI.w && window.innerWidth >= 1024, cxM = () => cw / 2;
    function fit() {
      const r = cv.getBoundingClientRect(); dpr = OV ? window.devicePixelRatio || 1 : Math.min(O.q === 'lo' ? 0.8 : O.q === 'hi' ? 2 : [1.5, 1, 0.75][S.ql || 0], window.devicePixelRatio || 1); SPR.clear();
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
    // Felsen: Schatten, dunkler Fuß, helles Plateau und Risse (Form aus den Laufwegen ermittelt)
    function rock(P, k) {
      const n = P.length; let cx = 0, cy = 0; for (const p of P) { cx += p[0] / n; cy += p[1] / n; } const s = Math.max(0.6, scl);
      const path = (f, dx, dy) => { ctx.beginPath(); P.forEach((p, i) => { const x = X(cx + (p[0] - cx) * f) + dx, y = Y(cy + (p[1] - cy) * f) + dy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
      ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(60,42,24,.30)'; path(1, 2.6 * s, 3.4 * s); ctx.fill();
      ctx.fillStyle = '#86643d'; ctx.strokeStyle = '#6b4d2c'; ctx.lineWidth = 1.6 * s; path(1, 0, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a27c4e'; path(0.86, -0.6 * s, -1.1 * s); ctx.fill(); ctx.fillStyle = '#bb9562'; path(0.68, -1.1 * s, -2 * s); ctx.fill(); ctx.fillStyle = '#caa673'; path(0.42, -1.4 * s, -2.6 * s); ctx.fill();
      ctx.strokeStyle = 'rgba(92,64,36,.55)'; ctx.lineWidth = Math.max(0.8, 0.9 * s); let q = 11 + k * 37; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < n; i++) { const a = P[i], f1 = 0.96, f2 = 0.55 + rnd() * 0.2, jx = (rnd() - 0.5) * 5, jy = (rnd() - 0.5) * 5; ctx.beginPath(); ctx.moveTo(X(cx + (a[0] - cx) * f1), Y(cy + (a[1] - cy) * f1)); ctx.lineTo(X(cx + (a[0] - cx) * 0.8 + jx * 0.5), Y(cy + (a[1] - cy) * 0.8 + jy * 0.5)); ctx.lineTo(X(cx + (a[0] - cx) * f2 + jx), Y(cy + (a[1] - cy) * f2 + jy)); ctx.stroke(); }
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
      // steht mit Absicht da: am eigenen Gebäude, an einem noch nie besetzten Gebäude (wartet auf die Öffnung), an der Arche, am Anubis-Altar oder auf einem Ressourcen-Platz (wartet auf die Welle)
      const nearOwn = (x, y, a, t) => R.bd.some((b, i) => { if (Math.hypot(b[1] - x, b[2] - y) >= 22) return false; if (!BLD[b[0]] || !BLD[b[0]][2]) return true; const o = ownerAt(i, t); return o === a || (o < 0 && !bOwn[i].some((c) => c[1] >= 0 && c[0] <= t)); }) || RSPOTS.some((q) => Math.hypot(q[0] - x, q[1] - y) < 5);
      const gathering = (m, x, y, t) => R.rs.some((r, i) => r[3] <= t && t <= r[4] && Math.hypot(r[1] - x, r[2] - y) < 6 && gathererAt(i, t) === m.p);
      idleSeg = new Map();
      // AFK = steht mindestens 1 Minute auf der Stelle und macht nichts. Wer läuft, auch ganz langsam, zählt nie.
      for (const m of R.m) {
        if (m.rb || m.e - m.s < 600) continue; let st = null, p0 = null, pr = null; const segs = [], end = (t) => { if (st != null && t - st >= 600) segs.push([st, t]); st = null; };
        for (let t = m.s; t <= m.e; t += 20) {
          const p = mPos(m, t); if (!p) continue;
          if (!p0 || Math.hypot(p[0] - p0[0], p[1] - p0[1]) > 1 || Math.hypot(p[0] - pr[0], p[1] - pr[1]) > 0.15) { end(t); p0 = p; } pr = p;
          if (fightNear(p[0], p[1], t) || nearOwn(p[0], p[1], m.a, t) || gathering(m, p[0], p[1], t)) end(t); else if (st == null) { st = t; p0 = p; }
        }
        end(m.e); if (segs.length) idleSeg.set(m, segs);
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
      if (O.wall) { ROCKS.forEach((P, k) => rock(P, k)); const w = Math.max(3, 4.2 * scl); for (const g of GATE) { wall(g.ring, w); g.way.forEach((q) => wall(q, w)); } }

      if (O.rs) { ctx.strokeStyle = 'rgba(87,70,45,.45)'; ctx.lineWidth = 1; for (const s of RSPOTS) { ctx.beginPath(); ctx.arc(X(s[0]), Y(s[1]), Math.max(1.8, 2.4 * Math.min(1.6, scl)), 0, Math.PI * 2); ctx.stroke(); } }
      ctx = main;
    }
    const nowMs = () => performance.now();
    let gatNow = [];
    function drawOv(dt) {   // nur die Anzeigen, Rest bleibt durchsichtig
      const t = S.t; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, chh); if (OV.off) { S._pan = []; return; }
      const alive = []; for (const m of R.m) { if (m.s > t) break; if (m.e >= t) { m._p = sPos(m, t); m._pt = t; alive.push(m); } } S._alive = alive; ovTop(t, alive, dt || 0);
    }
    function draw(realDt) {
      if (OV) { drawOv(realDt); return; }
      if (!host.isConnected) return;
      const t = S.t; S.lastT = t;
      if (S.dir) camera(t, realDt); else if (S.follow) { let tp = null; if (S.follow === 'ark') { const a = ark.find((x) => x[0] <= t && t <= x[1] && x[5]); tp = a ? sPos(a[5], Math.min(t, a[5].e)) : arkLie(t); } else { const m = S.follow.m; if (t >= m.s && t <= m.e) tp = sPos(m, t); }
        if (tp) { if (S.view.k < 2) S.view.k = 2.2; fitView(); S.view.x += cxM() - X(tp[0]); S.view.y += chh / 2 - Y(tp[1]); fitView(); } }
      goStep(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, chh);
      // feste Ebene (Boden, Heatmap, Lanes, Mitte, Mauern, Ressourcen-Plätze) – nur neu zeichnen, wenn sich Ansicht/Schalter ändern
      const sk = [cw, chh, dpr, scl.toFixed(4), ox.toFixed(1), oy.toFixed(1), O.hm, O.plan, O.mid, O.wall, O.rs].join('|');
      if (sk !== statKey2) { statKey2 = sk; drawStatic(); }
      ctx.drawImage(statC, 0, 0, cw, chh);
      // Gebäude-Zonen
      R.bd.forEach((b, i) => { const o = ownerAt(i, t), k = BLD[b[0]] ? BLD[b[0]][3] : ''; if (k === 'anu' || k === 'ark') return; ctx.fillStyle = col(o).bg; ctx.beginPath(); ctx.arc(X(b[1]), Y(b[2]), 22 * scl, 0, Math.PI * 2); ctx.fill(); });
      // Ressourcen
      if (O.rs) {
        R.rs.forEach((r, i) => { if (r[3] > t || r[4] <= t) return; const rr = Math.max(5.2, (3 + r[0] * 0.9) * Math.max(1, Math.min(1.7, scl))), x = X(r[1]), y = Y(r[2]);
          stamp(sprite(`s|${r[0]}|${half_(rr)}`, rr + 4, () => {
          ctx.fillStyle = RSC[r[0]] || RSC[1]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#292524'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, rr + 1.4, 0, Math.PI * 2); ctx.stroke();
          if (rr >= 5) { ctx.fillStyle = '#1c1917'; ctx.font = `bold ${Math.round(rr * 1.1)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(r[0]), 0, 0.5); ctx.textBaseline = 'alphabetic'; }
          }), x, y);
          const g = gathererAt(i, t); if (g >= 0) { const pu = 0.5 + 0.5 * Math.sin(nowMs() / 220); ctx.strokeStyle = col(plTeam(g)).c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, rr + 3 + 3 * pu, 0, Math.PI * 2); ctx.stroke(); } });
      }
      if (O.rs && WAV.length) {
        const nw_ = nextWave(t); if (O.wpre && nw_ && nw_.t - t <= 300 && nw_.t > 200) { const pu = 0.5 + 0.5 * Math.sin(nowMs() / 160); ctx.save(); ctx.setLineDash([3, 3]); ctx.lineWidth = 2; for (const i of nw_.L) { const q = R.rs[i]; ctx.strokeStyle = RSC[q[0]] || RSC[1]; ctx.globalAlpha = 0.45 + 0.5 * pu; ctx.beginPath(); ctx.arc(X(q[1]), Y(q[2]), 7 + 2.5 * pu, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); }
        for (const w of WAV) { if (w.t > t + 100) break; if (t > w.t + 300) continue; for (const [i] of w.blk) { const q = RSPOTS[i], x = X(q[0]), y = Y(q[1]); ctx.save(); ctx.lineCap = 'round'; for (const [c, l] of [['rgba(28,25,23,.9)', 5], ['#ef4444', 2.6]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.moveTo(x - 4.5, y - 4.5); ctx.lineTo(x + 4.5, y + 4.5); ctx.moveTo(x + 4.5, y - 4.5); ctx.lineTo(x - 4.5, y + 4.5); ctx.stroke(); } ctx.restore(); } }
      }
      if (O.groute) drawRoutes(t);
      // Kampf-Hitze jetzt
      if (O.heat) { const a0 = Math.max(0, lastIdx(R.ht, t - 30)); for (let i = a0; i < R.ht.length && R.ht[i][0] <= t; i++) { const h = R.ht[i]; if (h[0] < t - 30) continue; const age = (t - h[0]) / 30, rr = Math.min(18, 4 + Math.sqrt(h[3]) * 1.6) * Math.max(0.6, scl); ctx.fillStyle = `rgba(234,88,12,${(0.5 * (1 - age)).toFixed(3)})`; ctx.beginPath(); ctx.arc(X(h[1]), Y(h[2]), rr, 0, Math.PI * 2); ctx.fill(); } }
      // Map-Skills (Wirkbereich)
      for (const s of R.sko) { if (s[0] > t || s[1] < t) continue; ctx.strokeStyle = col(s[4]).c; ctx.fillStyle = col(s[4]).bg; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(X(s[2]), Y(s[3]), 16 * scl, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); }
      for (const e of skEv) { if (e[6] == null || e[0] > t || e[0] < t - 100) continue; ctx.strokeStyle = col(e[2]).c; ctx.globalAlpha = 1 - (t - e[0]) / 100; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(e[6]), Y(e[7]), 12 * scl, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
      // Städte
      for (let pi = 0; pi < R.pl.length; pi++) { const c = cityAt(pi, t); if (!c) continue; const a = plTeam(pi), on = isOn(a, pi); ctx.globalAlpha = on ? 0.95 : 0.3; ctx.fillStyle = col(a).c; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 1; const s = Math.max(3, 4 * Math.min(1.6, scl)); ctx.fillRect(X(c[0]) - s, Y(c[1]) - s, s * 2, s * 2); if (pi === S.pl) { ctx.globalAlpha = 1; ctx.strokeStyle = '#22e06a'; ctx.lineWidth = 3; ctx.strokeRect(X(c[0]) - s - 2, Y(c[1]) - s - 2, s * 2 + 4, s * 2 + 4); } else ctx.strokeRect(X(c[0]) - s, Y(c[1]) - s, s * 2, s * 2); }
      ctx.globalAlpha = 1;
      // Verborgener Wachposten (eigenes Auge-Symbol)
      for (const l of R.lan || []) { if (l[0] > t || l[1] < t) continue; const lx = X(l[2]), ly = Y(l[3]), lr = Math.max(6, 7 * Math.min(1.6, scl)); ctx.fillStyle = 'rgba(103,232,249,.22)'; ctx.beginPath(); ctx.arc(lx, ly, lr * 1.7, 0, Math.PI * 2); ctx.fill(); medal(53, lx, ly, lr, l[4]); }
      // Arche-Statue in der Mitte, bis sie aufgehoben wird
      const aL = arkLie(t); if (aL) { const im = icon('ark'), h = Math.max(26, 30 * Math.min(1.6, scl)), pu = 0.5 + 0.5 * Math.sin(nowMs() / 200); ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 16; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(aL[0]), Y(aL[1]), h * 0.55 + 3 * pu, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); if (im) ctx.drawImage(im, X(aL[0]) - h * 0.43, Y(aL[1]) - h * 0.75, h * 0.86, h); }
      // Teleports: nur beim Drüberfahren über die Stadt oder nach einem Klick
      { const L_ = []; if (S.sel && S.sel.tp) L_.push(S.sel.tp); if (S.hovC != null) { const Q = tpsBy[S.hovC].filter((x) => x[0] <= t); if (Q.length && !L_.includes(Q[Q.length - 1])) L_.push(Q[Q.length - 1]); }
        for (const e of L_) { const a = plTeam(e[2]), mk = S.marks.tp[e[2] + '_' + e[0]]; ctx.strokeStyle = col(a).c; ctx.setLineDash([3, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(e[3]), Y(e[4])); ctx.lineTo(X(e[5]), Y(e[6])); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 2.5; ctx.strokeStyle = mk === 1 ? '#16a34a' : mk === 0 ? '#dc2626' : col(a).c; ctx.beginPath(); ctx.arc(X(e[5]), Y(e[6]), 8, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#1c1917'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${mk === 1 ? '✅' : mk === 0 ? '❌' : '🌀'} ${plName(e[2])} ${ck(e[0])}`, X(e[5]), Y(e[6]) - 13); } }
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
      if (S.sel && S.sel.ry != null) { const m = (ryInfo()[S.sel.ry] || {}).m; if (m && m.s <= t && t <= m.e) { S.sel = { m }; S.lastSel = '#'; } }
      const carriers = ark.filter((a) => a[0] <= t && t <= a[1] && a[5]);
      for (const m of alive) { m._p = sPos(m, t); m._pt = t; }
      gatNow = []; if (O.rs) R.rs.forEach((r, i) => { if (r[3] <= t && t < r[4]) { const g = gathererAt(i, t); if (g >= 0) gatNow.push([g, r[1], r[2]]); } });
      // Arche-Weg
      for (const a of carriers) { const m = a[5]; ctx.strokeStyle = 'rgba(202,138,4,.95)'; ctx.lineWidth = 3; ctx.beginPath(); let f = true; for (let tt = a[0]; tt <= t; tt += 20) { const q = sPos(m, Math.min(tt, m.e)); if (!q) continue; if (f) { ctx.moveTo(X(q[0]), Y(q[1])); f = false; } else ctx.lineTo(X(q[0]), Y(q[1])); } ctx.stroke(); }
      ovUnder(t);
      // Spieler-Fokus: alle Wege des Spielers im ganzen Match
      if (O.focus && S.pl >= 0) { ctx.save(); ctx.strokeStyle = col(plTeam(S.pl)).c; ctx.globalAlpha = 0.35; ctx.transform(scl, 0, 0, -scl, ox - x0 * scl, oy + y1 * scl); ctx.lineWidth = 2 / scl; ctx.lineJoin = 'round'; ctx.stroke(wayOf(S.pl)); ctx.restore(); }
      if (O.mar) {
        for (const m of alive) {
          const on = isOnM(m), p = m._p; if (!p || !on) continue; const c = col(m.a);
          if (O.tr) { ctx.strokeStyle = c.c; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 30; k >= 0; k -= 3) { const q = sPos(m, Math.max(m.s, t - k * 10)); if (q) (k === 30 ? ctx.moveTo(X(q[0]), Y(q[1])) : ctx.lineTo(X(q[0]), Y(q[1]))); } ctx.stroke(); ctx.globalAlpha = 1; }
          if (lineOn(m.a)) { const rt = navRoute(p, mRoute(m, t)); if (rt) { ctx.strokeStyle = c.c; ctx.globalAlpha = 0.55; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); for (const q of rt) ctx.lineTo(X(q[0]), Y(q[1])); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
            if (O.arr) arrowAt(m, rt, p, t); } }
        }
        for (const m of alive) {
          const p = m._p; if (!p) continue; const on = isOnM(m), c = col(m.a);
          const tr = trAt(m.tr, t), rr = (4.6 + 2.6 * Math.sqrt(Math.min(1, (tr || 0) / 400000))) * Math.max(0.9, Math.min(1.7, scl)) * (O.msz || 1);
          if (m._kt == null || t < m._kt || t - m._kt > 8) { m._kt = t; m._gar = !mRoute(m, t) && R.bd.some((b, i) => Math.abs(b[1] - p[0]) < 14 && Math.abs(b[2] - p[1]) < 14 && ownerAt(i, t) === m.a); }
          const kind = m.rb ? 'rb' : m._gar ? 'gar' : m.mix ? 'mix' : (KIND_ICON[troopCat(m.tt)] || 'inf');
          const isR = O.ral && (m.ry || m.mem) && !m.rb; if (S.pl >= 0 && on) greenRing(X(p[0]), Y(p[1]), isR ? Math.min(rr, 9 * (O.msz || 1)) : rr, isR); if (S.hi && S.hi.u > nowMs() && S.hi.s.has(m)) { ctx.strokeStyle = '#22e06a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 7 + 3 * Math.sin(nowMs() / 110), 0, Math.PI * 2); ctx.stroke(); } if (isR) rallyBadge(kind === 'gar' ? (m.mix ? 'mix' : KIND_ICON[troopCat(m.tt)] || 'inf') : kind, X(p[0]), Y(p[1]), Math.min(rr, 9 * (O.msz || 1)), c, on, m.mem ? m.mem.length : 1); else badge(kind, X(p[0]), Y(p[1]), rr, c, on);
          if (on && O.pin && m.pn) pinRing(m, X(p[0]), Y(p[1]), isR ? rr * 1.6 : rr, t);
          if (on && O.rgb && m.rg && !m.rb && (scl > 0.95 || S.pl >= 0 || (S.sel && S.sel.m === m))) rageBar(m, X(p[0]), Y(p[1]), isR ? rr * 1.6 : rr, t); if (on && O.hpb && m.mx && !m.rb && (scl > 0.95 || S.pl >= 0)) hpBar(m, X(p[0]), Y(p[1]), isR ? rr * 1.6 : rr, t);
          if (on && O.dbf && !m.rb && (S.view.k > 1.6 || S.pl >= 0 || (S.sel && S.sel.m === m))) dbIcons(m, X(p[0]), Y(p[1]), isR ? rr * 1.6 : rr, t);
          if (on) {
            if (carriers.some((a) => a[5] === m)) { const pu = 0.5 + 0.5 * Math.sin(nowMs() / 180); ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 14; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 6 + 3 * pu, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); const im = icon('ark'); if (im) ctx.drawImage(im, X(p[0]) - 11, Y(p[1]) - rr - 34, 22, 26); else { ctx.font = '18px system-ui'; ctx.fillText('🏺', X(p[0]), Y(p[1]) - rr - 10); } }
            if (S.sel && S.sel.m === m) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), rr + 7, 0, Math.PI * 2); ctx.stroke(); }
            if (O.rs && t > tEndM - 3000 && LATE.has(m)) { ctx.font = '13px system-ui'; ctx.fillText('⏰', X(p[0]) + rr + 6, Y(p[1]) + rr + 6); }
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
      { const a0 = Math.max(0, lastIdx(defeated, t - 100, 'e')); ctx.font = `${Math.round(Math.max(12, 14 * Math.min(1.5, scl)))}px system-ui`; ctx.textAlign = 'center'; for (let i = a0; i < defeated.length && defeated[i].e <= t; i++) { const m = defeated[i]; if (m.e < t - 100 || !isOn(m.a, m.p)) continue; const p = mPos(m, m.e); if (!p) continue; ctx.globalAlpha = 1 - (t - m.e) / 100; ctx.fillText('☠', X(p[0]), Y(p[1]) + 5); }
        ctx.font = `${Math.round(Math.max(17, 20 * Math.min(1.5, scl)))}px system-ui`; for (const m of ryDead) { if (m.e > t || m.e < t - 150 || !isOn(m.a, m.p)) continue; const p = mPos(m, m.e); if (!p) continue; ctx.globalAlpha = 1 - (t - m.e) / 150; ctx.fillText('☠', X(p[0]), Y(p[1]) + 7); } ctx.globalAlpha = 1; }
      // Markierung nach Klick (5 s echte Zeit)
      if (S.flash && nowMs() < S.flash[2]) { const fm = S.flash[3], q = fm && fm._pt === t && fm._p ? fm._p : S.flash, w = nowMs(), pr = 18 + 5 * Math.sin(w / 140); ctx.save(); ctx.strokeStyle = 'rgba(6,30,14,.75)'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), pr, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#22e06a'; ctx.lineWidth = 3.6; ctx.stroke(); const f = ((S.flash[2] - w) % 1000) / 1000; ctx.globalAlpha = f * 0.8; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), pr + 24 * (1 - f), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      ovArk(t, alive); ovTop(t, alive, realDt);
      S._alive = alive;
      const nw = nowMs(); if (S.play && realDt > 0 && nw - hudAt < 130) return; hudAt = nw;   // Texte und Listen reichen ~8× pro Sekunde
      if (!S.kino || S.dt) drawSpark();
      if (!S.kino || S.dr) hud(alive); else { if (S.ds) statsLive(); const rg = $('[data-alv-rng]'); if (document.activeElement !== rg) rg.value = Math.round(t); $('[data-alv-rt]').textContent = mmss(t / 10) + ' / ' + mmss(dur / 10); }
      det(); backBar();
    }
    // geplanter Weg: Stücke, die als gerade Linie durch einen Felsen gehen, außen herum zeichnen
    function navRoute(p, rt) { if (!rt) return rt; let o = null, a = p; for (let i = 0; i < rt.length; i++) { const q = rt[i]; if (WALLNAV.hits(a[0], a[1], q[0], q[1])) { const z = WALLNAV.route(a[0], a[1], q[0], q[1]); if (z) { if (!o) o = rt.slice(0, i); o.push(...z); } } if (o) o.push(q); a = q; } return o || rt; }
    // alle Wege eines Spielers im ganzen Match, einmal in Kartenfeldern vorbereitet
    const PWAY = new Map(); const wayOf = (pi) => { let P_ = PWAY.get(pi); if (!P_) { P_ = new Path2D(); for (const m of R.m) { if (m.p !== pi) continue; const k = track(m); if (!k) continue; P_.moveTo(k[0][0], k[1][0]); for (let i = 3; i < k[2]; i += 3) (Math.hypot(k[0][i] - k[0][i - 3], k[1][i] - k[1][i - 3]) > 14 ? P_.moveTo : P_.lineTo).call(P_, k[0][i], k[1][i]); } PWAY.set(pi, P_); } return P_; };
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
    // ---- Zeitleiste: Punkte beider Teams, Phasen und alle Marken mit Achsen
    const TL0 = 84, C2 = ['#3b82f6', '#ef4444'];
    const TLX = (t, w) => TL0 + (t / dur) * (w - TL0 - 10);
    const niceStep = (v) => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))), q = v / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; };
    // Zeit-Achse mit der Spieluhr (60:00 → 00:00), senkrechte Hilfslinien alle 10 Minuten
    function axisT(g, X_, y0_, y1_, yT, w) { g.font = '10px Inter, system-ui'; g.textBaseline = 'middle'; const st = w < 420 ? 12000 : 6000; for (let q = Math.ceil(clockEnd / 6000) * 6000; q >= 0; q -= st) { const t = clockEnd - q; if (t < 0 || t > dur) continue; const x = X_(t); g.fillStyle = 'rgba(148,163,184,.13)'; g.fillRect(Math.round(x), y0_, 1, y1_ - y0_); g.fillStyle = '#8fa0b8'; g.textAlign = x > w - 22 ? 'right' : 'center'; g.fillText(mmss(q / 10), x > w - 22 ? w - 2 : x, yT); } }
    const sparkC = document.createElement('canvas'); let sparkKey = '';
    const ROWS = [['Skills ' + String((R.al[0] || {}).tag || '').slice(0, 5), 4], ['Skills ' + String((R.al[1] || {}).tag || '').slice(0, 5), 5], [de ? 'Arche' : 'Ark', 0], [de ? 'Boss · Ernte' : 'Boss · gather', 1], ['Highlights', 2], [de ? 'Favoriten' : 'Favourites', 3]], RH = 17, ROWI = { 4: 0, 5: 1, 0: 2, 1: 3, 2: 4, 3: 5 };
    const rowY = (r, h) => h - 17 - (ROWS.length - ROWI[r]) * RH + RH / 2;
    function drawSpark() {
      const w = sp.width / dpr, h = sp.height / dpr; if (w < 50) return;
      const key = [sp.width, sp.height, marksVer].join('|');
      if (key !== sparkKey) {
        sparkKey = key; sparkC.width = sp.width; sparkC.height = sp.height; const g = sparkC.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textBaseline = 'middle';
        const top = 20, bot = h - 17 - ROWS.length * RH - 7, X_ = (t) => TLX(t, w), mx = R.sc.length ? Math.max(1, ...R.sc[R.sc.length - 1].slice(1)) : 1, stp = niceStep(mx / 2.6), Yv = (v) => bot - v / mx * (bot - top);
        [[0, ph1, de ? 'Vorbereitung' : 'Preparation'], [ph1, ph2 || dur, 'Phase 1'], [ph2 || dur, dur, 'Phase 2']].forEach(([a, b, l], i) => { if (b <= a) return; g.fillStyle = i % 2 ? 'rgba(148,163,184,.055)' : 'rgba(148,163,184,.02)'; g.fillRect(X_(a), 0, X_(b) - X_(a), h - 17); g.fillStyle = '#8fa0b8'; g.font = '600 10px Inter, system-ui'; g.textAlign = 'left'; if (X_(b) - X_(a) > g.measureText(l).width + 8) g.fillText(l, X_(a) + 5, 9); });
        axisT(g, X_, 16, h - 17, h - 8, w); g.textAlign = 'right'; g.font = '10px Inter, system-ui';
        for (let v = 0; v <= mx; v += stp) { g.fillStyle = 'rgba(148,163,184,.13)'; g.fillRect(TL0, Math.round(Yv(v)), w - TL0 - 10, 1); g.fillStyle = '#8fa0b8'; g.fillText(fmtS(v), TL0 - 6, Yv(v)); }
        g.textAlign = 'left'; g.fillStyle = '#cbd5e1'; g.font = '600 10.5px Inter, system-ui'; g.fillText(de ? 'Punkte' : 'Score', 6, top + 2);
        if (R.sc.length > 1) {   // Fläche zwischen den Linien = Vorsprung, in der Farbe des Führenden
          const Q = R.sc, ld = (s) => Math.sign(s[1] - s[2]); for (let k = 0; k < Q.length - 1;) { const z = ld(Q[k]) || ld(Q[k + 1]); let e = k + 1; while (e < Q.length - 1 && (ld(Q[e]) || z) === z) e++; if (z) { g.fillStyle = C2[z > 0 ? 0 : 1] + '30'; g.beginPath(); for (let q = k; q <= e; q++) g.lineTo(X_(Q[q][0]), Yv(Q[q][1])); for (let q = e; q >= k; q--) g.lineTo(X_(Q[q][0]), Yv(Q[q][2])); g.closePath(); g.fill(); } k = e; }
          [0, 1].forEach((i) => { g.strokeStyle = C2[i]; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); R.sc.forEach((sv, k) => { const xx = X_(sv[0]), yy = Yv(sv[1 + i]); k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }); g.stroke(); });
        }
        ROWS.forEach(([l, r], i) => { const yy = rowY(r, h); g.fillStyle = i % 2 ? 'rgba(148,163,184,.04)' : 'rgba(148,163,184,.10)'; g.fillRect(TL0, yy - RH / 2, w - TL0 - 10, RH - 1); if (r > 3) { g.fillStyle = C2[r - 4]; g.fillRect(TL0 - 3, yy - RH / 2, 3, RH - 1); } g.fillStyle = '#cbd5e1'; g.font = '10.5px Inter, system-ui'; g.textAlign = 'left'; g.fillText(l, 6, yy); });
        g.textAlign = 'center'; const main = ctx; ctx = g;
        for (const m of MARKS) { const xx = X_(m.t), yy = rowY(m.row, h); m._x = xx; m._y = yy; if (m.sk != null) { gly(m.sk, xx, yy, 13); } else { g.font = '12px system-ui'; g.fillStyle = m.row === 3 ? '#f472b6' : m.own != null ? '#facc15' : '#fff'; g.fillText(m.ic, xx, yy + 0.5); } }
        ctx = main;
      }
      sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, sp.width, sp.height); sctx.drawImage(sparkC, 0, 0);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0); const xn = TLX(S.t, w); sctx.fillStyle = 'rgba(253,230,138,.045)'; sctx.fillRect(TL0, 16, xn - TL0, h - 33); sctx.fillStyle = '#fde68a'; sctx.fillRect(xn - 1, 14, 2, h - 31); sctx.beginPath(); sctx.moveTo(xn - 5, 12); sctx.lineTo(xn + 5, 12); sctx.lineTo(xn, 18); sctx.closePath(); sctx.fill();
      if (S.hx != null) { sctx.fillStyle = 'rgba(255,255,255,.55)'; sctx.fillRect(S.hx, 16, 1, h - 33); }
    }
    const GORD = R.bd.map((b, i) => i).sort((a, b) => (BLD[R.bd[a][0]] ? BLD[R.bd[a][0]][2] : 0) - (BLD[R.bd[b][0]] ? BLD[R.bd[b][0]][2] : 0) || a - b).reverse();
    // Zeichenfläche eines Diagramms vorbereiten
    const cvs = (s) => { const c = host.querySelector(s); if (!c) return null; const r = c.getBoundingClientRect(); if (r.width < 50) return null; const q = Math.max(1, window.devicePixelRatio || 1); c.width = Math.round(r.width * q); c.height = Math.round(r.height * q); const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.textBaseline = 'middle'; return { c, g, w: r.width, h: r.height }; };
    const clk_ = (t) => mmss((clockEnd - t) / 10);
    const GRH = 19, GHH = 20;
    // Gebäude je Team-Seite: Bot und Top (jeweils Obelisk, Shrine, Altar), danach die drei Outposts. Bot = untere Lane auf der Karte, Top = obere.
    let GSDv = null; const gsd = () => GSDv || (GSDv = (() => { const v = (i) => BLD[R.bd[i][0]][2], o = [0, 1].map(() => ({ bot: [], top: [], out: [] })); R.bd.forEach((b, i) => { if (!BLD[b[0]] || !BLD[b[0]][2]) return; const q = o[halfT(b[1], b[2])]; (v(i) === 30 ? q.out : b[1] + b[2] > 2154 ? q.top : q.bot).push(i); }); for (const q of o) { q.bot.sort((x, y) => v(x) - v(y)); q.top.sort((x, y) => v(x) - v(y)); q.out.sort((x, y) => R.bd[x][1] + R.bd[x][2] - R.bd[y][1] - R.bd[y][2]); } return o; })());
    const LNN = { bot: 'Bot', top: 'Top', out: 'Outposts' }, bOrd = (a) => { const q = gsd()[a]; return q.bot.concat(q.top, q.out); };
    const grw = () => { const o = []; gsd().forEach((q, a) => { if (!bOrd(a).length) return; o.push({ h: GHH, a }); for (const k of ['bot', 'top', 'out']) if (q[k].length) { o.push({ h: 15, l: LNN[k] }); for (const i of q[k]) o.push({ h: GRH, b: i }); } }); return o; };
    // voll erobert = bringt Punkte: [Team, von, bis]
    const fullSeg = (i) => { const L_ = bFull[i], o = []; L_.forEach((x, k) => { if (x[1] === 0 || x[1] === 1) o.push([x[1], x[0], k + 1 < L_.length ? L_[k + 1][0] : dur]); }); return o; };
    // Punkte eines Gebäudes bis t: Minuten × Wert mit Nomarch/Anubis, dazu der einmalige Bonus für die allererste Eroberung
    const FIRSTB = { 30: 80, 20: 100, 80: 400, 150: 750 }; let BST_ = null; const bst = () => BST_ || (BST_ = [0, 1].map((a) => { const o = [0]; for (let t = 0, z = 0; t < dur; t += 10) { z += (1 + boostAt(a, t)) / 60; o.push(z); } return o; }));
    const bPts = (i, a, t) => { const v = BLD[R.bd[i][0]][2], S_ = fullSeg(i), at = (x) => bst()[a][Math.max(0, Math.min(bst()[a].length - 1, Math.round(x / 10)))]; let z = 0; for (const [q, x, y] of S_) if (q === a && x < t) z += v * (at(Math.min(y, t)) - at(x)); if (S_.length && S_[0][0] === a && S_[0][1] <= t) z += FIRSTB[v] || 0; return z; };
    function drawGantt() {
      const q = cvs('[data-alv-gantt]'); if (!q) return; const { c, g, w, h } = q, LW = w < 480 ? 104 : 150, X2 = (t) => LW + (t / dur) * (w - LW - 8), Q = grw(), top = []; let y0_ = 2; for (const q_ of Q) { top.push(y0_); y0_ += q_.h; }
      axisT(g, X2, 2, h - 17, h - 8, w);
      Q.forEach((q_, row) => {
        const yy = top[row] + 2, bi = q_.b; g.textAlign = 'left';
        if (q_.a != null) { g.font = 'bold 11px Inter, system-ui'; g.fillStyle = COL[q_.a].l; g.fillText((de ? 'Seite ' : 'Side of ') + ((R.al[q_.a] || {}).tag || ''), 2, yy + 9); g.fillStyle = 'rgba(148,163,184,.25)'; g.fillRect(LW, yy + 9, w - LW - 8, 1); return; }
        if (q_.l) { g.font = '600 10px Inter, system-ui'; g.fillStyle = '#fde68a'; g.fillText(q_.l, 2, yy + 7); return; }
        const L_ = bOwn[bi], o = ownerAt(bi, S.t), v = BLD[R.bd[bi][0]][2]; g.textAlign = 'left'; g.font = '11px Inter, system-ui'; g.fillStyle = '#dbe4f0'; g.fillText(cut(bldName(R.bd[bi][0]), w < 480 ? 11 : 16), 14, yy + 7); g.fillStyle = o >= 0 ? C2[o] : '#64748b'; g.beginPath(); g.arc(6, yy + 7, 3.5, 0, Math.PI * 2); g.fill(); g.textAlign = 'right'; g.fillStyle = '#8fa0b8'; g.font = '10px Inter, system-ui'; g.fillText('+' + v, LW - 7, yy + 7);
        g.fillStyle = 'rgba(148,163,184,.09)'; g.fillRect(LW, yy, w - LW - 8, 15); g.textAlign = 'center'; g.font = '600 10px Inter, system-ui';
        for (let k = 0; k < L_.length; k++) { const a = L_[k][1]; if (a !== 0 && a !== 1) continue; const ta = L_[k][0], tb = k + 1 < L_.length ? L_[k + 1][0] : dur, xa = X2(ta), bw = Math.max(1.5, X2(tb) - xa - 1.5); g.fillStyle = C2[a]; rrect(g, xa, yy, bw, 15, 2.5); g.globalAlpha = 0.38; g.fill(); g.globalAlpha = 1; for (const [q2, x, y] of fullSeg(bi)) if (q2 === a && y > ta && x < tb) { const x0_ = Math.max(xa, X2(Math.max(x, ta))), x1_ = Math.min(xa + bw, X2(Math.min(y, tb)) - 1.5); if (x1_ > x0_) { rrect(g, x0_, yy, x1_ - x0_, 15, 2.5); g.fill(); } } const mi = mmss((tb - ta) / 10), tx = bw >= 30 ? mi : bw >= 15 && tb - ta >= 600 ? String(Math.round((tb - ta) / 600)) + '′' : ''; if (tx) { g.fillStyle = '#fff'; g.fillText(tx, xa + bw / 2, yy + 8); } }
      });
      g.fillStyle = '#fde68a'; g.fillRect(X2(S.t) - 1, 0, 2, h - 17);
      c._tip = (px, py) => { let row = -1; for (let i_ = 0; i_ < Q.length; i_++) if (py >= top[i_]) row = i_; const bi = Q[row] ? Q[row].b : null; if (bi == null || px < LW || py > top[row] + GRH) return ''; const t = (px - LW) / (w - LW - 8) * dur, L_ = bOwn[bi], k = lastIdx(L_, t), a = k < 0 ? -1 : L_[k][1], tb = k >= 0 && k + 1 < L_.length ? L_[k + 1][0] : dur, fs = a >= 0 ? fullSeg(bi).filter((x) => x[0] === a && x[2] > L_[k][0] && x[1] < tb) : [], fm = fs.reduce((z, x) => z + Math.min(x[2], tb) - Math.max(x[1], L_[k][0]), 0); return `<b>${esc(bldName(R.bd[bi][0]))}</b> · ${clk_(t)}<br>${a >= 0 ? `<span style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</span> ${de ? 'von' : 'from'} ${clk_(L_[k][0])} ${de ? 'bis' : 'to'} ${clk_(tb)} (${mmss((tb - L_[k][0]) / 10)})<br>${fs.length ? `${de ? 'Punkte ab' : 'points from'} ${clk_(Math.max(fs[0][1], L_[k][0]))} · ${mmss(fm / 10)}` : (de ? 'nie voll erobert, keine Punkte' : 'never fully captured, no points')}` : (de ? 'niemand' : 'nobody')}`; };
    }
    // ---- Zähler, Uhr, Ticker, Banner
    const scoreAt = (t) => { const k = lastIdx(R.sc, t); return k < 0 ? [0, 0] : [R.sc[k][1], R.sc[k][2]]; };
    const killsAt = (t) => { const k = lastIdx(R.kl, t); return k < 0 ? [0, 0] : [R.kl[k][1], R.kl[k][2]]; };
    const srcAt = (t) => { const out = [[0, 0, 0], [0, 0, 0]]; for (const a of [0, 1]) { let k = -1; for (let i = lastIdx(R.scs, t); i >= 0; i--) if (R.scs[i][1] === a) { k = i; break; } if (k >= 0) out[a] = R.scs[k].slice(2, 5); } return out; };
    const nTeam = [0, 1].map((a) => R.pl.filter((p) => p[2] === a).length);
    let hudKey = '';
    const lvN = (n, sep) => [[3, n[2]], [2, n[1]], [1, n[0]]].filter((x) => x[1]).map(([l, v]) => `<span class="whitespace-nowrap"><span class="inline-block rounded-full text-center font-bold align-middle" style="width:14px;height:14px;background:${RSC[l]};color:#1c1917;font-size:9px;line-height:14px">${l}</span> +${v}</span>`).join(sep || ' ') || (de ? 'nichts, alle Plätze voll' : 'nothing, all spots taken');
    function gatRow(t) {   // Proviant und nächste Welle
      if (!R.rs.length) return ''; const pv = srcAt(t).map((x) => x[2]), c = carryAt(t), w = nextWave(t);
      return `<div class="col-span-3 rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1 text-[11px] tabular-nums flex flex-wrap justify-between gap-x-3 gap-y-0.5"><span title="${de ? 'Punkte aus Proviant, die schon zählen. In Klammern: gesammelt, aber noch nicht in der Stadt.' : 'Points from provisions that already count. In brackets: gathered, but not home yet.'}">🌾 ${[0, 1].map((a) => `<span style="color:${COL[a].l}">${fmtN(pv[a])}${c[a][1] ? ` <span class="opacity-80">(+${fmtN(c[a][1])})</span>` : ''}</span>`).join(' <span class="text-slate-600">·</span> ')}</span><span class="text-slate-300">${w ? `${de ? 'Welle in' : 'Wave in'} <b class="text-gold-300">${mmss((w.t - t) / 10)}</b> · ${lvN(w.n)}` : (de ? 'keine Welle mehr' : 'no more waves')}</span></div>`;
    }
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
      const key = [carryAt(t), nextWave(t) ? Math.ceil((nextWave(t).t - t) / 10) : 0, srcAt(t).map((x) => x[2]), rr_, fc_, ryN, nm, Math.round(tr[0] / 1e4), Math.round(tr[1] / 1e4), nb, kl, nd, ntp, gt, fights, cat, lane].join('|');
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
          + (fc_ ? box(de ? 'Hochrechnung' : 'Forecast', '≈' + fmtS(fc_[0]), fmtS(fc_[1])) : box(de ? 'Hochrechnung' : 'Forecast', '–', '–')) + box(de ? 'Rallys erobert/ges.' : 'Rallies won/all', `${ryN[0][0]}/${ryN[0][1]}`, `${ryN[1][0]}/${ryN[1][1]}`) + gatRow(t) + catRow + laneBars;
      }
      ticker(); selInfo(); if (LIVE.includes(S.tabStat)) statsLive();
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
        case 'sk': { const u_ = asOf(e); return [skSvg(e[3], 15), `${e[4] >= 0 ? pn(e[4]) : tg(e[2])}: ${esc(skillName(e[3]))}${u_ && u_[7].length ? ` <b class="text-gold-300">${hitTxt(u_)}</b>` : ''}`]; }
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
    const heroSk = (pi, h) => { const x = (R.prof[pi] || []).find((q) => q[0] === h); return x && x[2].length && x[2].some((v) => v < 5) ? ` <span class="text-[10px] text-slate-500 tabular-nums" title="${de ? 'Skill-Stufen, nicht voll ausgebaut' : 'Skill levels, not maxed'}">${x[2].join('')}</span>` : ''; };
    const heroLine = (pi, a, b) => `${esc(heroName(a))}${heroSk(pi, a)}${b ? ' + ' + esc(heroName(b)) + heroSk(pi, b) : ''}`;
    function garList(bi, t) {
      const G = R.gd[bi]; if (!G || !G.length) return ''; const k = lastIdx(G, t); const L_ = k < 0 ? [] : G[k][1]; if (!L_.length) return `<div class="mt-1 text-slate-500">${de ? 'Niemand in der Garnison.' : 'Garrison is empty.'}</div>`;
      const sum = L_.reduce((z, x) => z + x[3], 0); return `<div class="mt-1.5 text-gold-300">🏛 ${de ? 'Garnison jetzt' : 'Garrison now'}: ${fmtN(sum)}</div>${L_.map((x, i) => `<div class="mt-0.5"><div class="flex justify-between gap-2"><span class="truncate">${i === 0 ? '👑 ' : ''}<b style="color:${col(plTeam(x[0])).l}">${esc(plName(x[0]))}</b> <span class="text-slate-500">${heroLine(x[0], x[1], x[2])}</span></span><span class="tabular-nums text-slate-300">${fmtK(x[3])}</span></div><div class="h-1 rounded bg-ink-800 overflow-hidden"><div class="h-full" style="width:${x[4] ? Math.round(100 * x[3] / x[4]) : 0}%;background:${col(plTeam(x[0])).c}"></div></div></div>`).join('')}`;
    }
    // Rally: wie lange noch, unterwegs, am Ziel oder Ergebnis
    const ryWait = (y, t) => { const pl_ = y.r[0] + 600, sm = y.go == null ? t < y.end : t < y.go; if (sm) return t < pl_ ? `⏳ ${de ? 'startet in' : 'starts in'} <b>${Math.max(1, Math.ceil((pl_ - t) / 10))} s</b>` : `⏳ ${de ? 'wartet' : 'waiting'}${y.who >= 0 ? ` ${de ? 'auf' : 'for'} <b>${esc(plName(y.who))}</b>` : ''}`; if (t > y.end) return `<span class="${RES[y.res][1]}">${RES[y.res][0]}</span>`; if (y.ta != null && t < y.ta) return `🚶 ${de ? 'unterwegs, da in' : 'on the way, there in'} <b>${Math.ceil((y.ta - t) / 10)} s</b>`; return y.ta != null ? `⚔️ ${de ? 'am Ziel' : 'at the target'}` : `🚶 ${de ? 'unterwegs' : 'on the way'}`; };
    function ryBox(y, t) {
      const inn = y.mem.filter((q) => q.t == null || q.t <= t), out = y.mem.filter((q) => q.t != null && q.t > t), m = y.m, on = m && t >= m.s && t <= m.e, now_ = on ? trAt(m.tr, t) || 0 : inn.reduce((z, q) => z + (q.n || 0), 0), li = (q, i) => `<div class="flex justify-between gap-2 py-0.5 border-t border-ink-800"><span class="min-w-0"><span class="block truncate">${i === 0 ? '👑 ' : ''}${dName(q.p)}</span><span class="block truncate text-[11px] text-slate-400">${prN(q.h)}</span></span><span class="shrink-0 text-right tabular-nums">${q.n ? fmtK(q.n) : ''}${i && q.t != null ? `<span class="block text-[10px] ${q.late ? 'text-red-300' : 'text-slate-500'}">${q.t > t ? (de ? 'kommt in ' : 'in in ') + Math.ceil((q.t - t) / 10) + ' s' : (de ? 'da nach ' : 'in after ') + Math.round(q.s) + ' s'}</span>` : ''}</span></div>`;
      const gi = gearOf(y.p, y.ta || y.go || y.r[0], y.mem[0] && y.mem[0].h);
      return `<div class="flex items-center justify-between gap-2"><span class="text-gold-200 font-semibold">🎯 ${esc(ryGoal(y.r))}</span><span class="tabular-nums text-slate-400">${ck(y.r[0])}</span></div><div class="my-1 text-[13px]">${ryWait(y, t)}</div>${y.wait && y.go != null && t >= y.go ? `<div class="text-amber-200 text-[11px]">⏳ ${de ? `Start ${y.wait} s später` : `Left ${y.wait} s late`}${y.who >= 0 ? `, ${de ? 'auf' : 'because of'} ${dName(y.who)} ${de ? 'gewartet' : ''}` : ''}</div>` : ''}
        <div class="flex justify-between mt-1.5 mb-0.5"><b>${de ? 'In der Rally' : 'In the rally'} (${inn.length})</b><b class="tabular-nums text-white">${fmtN(now_)}</b></div>${inn.map(li).join('')}${out.length && t < (y.go == null ? y.end : y.go) ? `<div class="text-slate-400 mt-1.5">${de ? 'Noch auf dem Weg dorthin' : 'Still on the way'}</div>${out.map((q) => li(q, 9)).join('')}` : ''}${gi >= 0 ? gearHtml(gi) : ''}`;
    }
    let RYM = null; const ryOf = (m) => { if (!RYM) RYM = new Map(ryInfo().filter((y) => y.m).map((y) => [y.m, y])); return RYM.get(m); };
    // Übernimmt der angeklickte Marsch das ganze rechte Feld? Nicht, wenn ein Thema nur den angeklickten Marsch zeigen soll.
    const pickOn = () => !!S.sel && !(D.only && ['db', 'bu', 'rg', 'dm', 'ry', 'gt'].includes(S.kino ? D.f : D.k));
    const selT = (s) => (s.m ? (s.m.mem ? (de ? '🔺 Angeklickte Rally' : '🔺 Clicked rally') : (de ? '👆 Angeklickter Marsch' : '👆 Clicked march')) : s.ry != null ? (de ? '🔺 Angeklickte Rally' : '🔺 Clicked rally') : s.b != null ? (de ? '🏛 Angeklicktes Gebäude' : '🏛 Clicked building') : (de ? '🌀 Teleport' : '🌀 Teleport'));
    function selInfo() {
      const el = $('[data-alv-sel]'), s = S.sel, t = S.t; let html = ''; const sd = $('.alv-side'), pk = !!s && pickOn() && !S.kino; if (sd && sd.classList.contains('alv-pick') !== pk) { sd.classList.toggle('alv-pick', pk); el.scrollTop = 0; }
      if (!s) html = `<span class="text-slate-400">${de ? 'Tipp: Marsch, Rally, Gebäude oder Stadt anklicken – Ticker-Meldungen auch.' : 'Tip: click a march, rally, building or city – ticker entries too.'}</span>`;
      else if (s.ry != null) html = ryBox(ryInfo()[s.ry], t);
      else if (s.m) {
        const m = s.m, tr = trAt(m.tr, t), st = t < m.s ? (de ? 'noch nicht da' : 'not yet') : t > m.e ? (m.d || m.rd ? (de ? '☠ besiegt' : '☠ defeated') : (de ? 'zurück / aufgelöst' : 'returned')) : mRoute(m, t) ? (de ? '🚶 marschiert' : '🚶 marching') : (de ? '⏸ steht' : '⏸ standing');
        const loss = m.mx ? Math.max(0, 1 - (tr || 0) / m.mx) : 0, idl = idleNow(m, t), ry = m.mem ? ryOf(m) : null;
        html = `<div class="flex flex-wrap items-center justify-between gap-2"><b class="text-[14px]" style="color:${col(m.a).l}">${esc(plName(m.p))}</b><span class="flex gap-1"><button type="button" data-alv-only="${m.p}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${de ? 'nur er' : 'only him'}</button><button type="button" data-alv-fokus="${m.p}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${de ? 'Fokus' : 'Focus'}</button><button type="button" data-alv-cardp="${m.p}" title="${de ? 'Spieler-Karte' : 'Player card'}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">🃏</button><button type="button" data-alv-follow title="${de ? 'folgen' : 'follow'}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-sky-300">🎥</button></span></div>
          ${ry ? ryBox(ry, t) : m.mem ? `<div class="mt-0.5 text-gold-300">🔺 Rally · ${m.mem.length} ${de ? 'Spieler' : 'players'}</div>${m.mem.map((q, i) => `<div class="flex justify-between gap-2 text-slate-300"><span class="truncate">${i ? '' : '👑 '}${dName(q[0])} <span class="text-slate-500">${prN([q[1], q[2]])}</span></span><span class="tabular-nums">${fmtK(q[3])}</span></div>`).join('')}` : `<div class="text-slate-200 mt-0.5">${heroLine(m.p, m.h[0], m.h[1])}</div>`}
          <div class="text-slate-400 mt-0.5">${TICON[troopCat(m.tt)] || ''} ${esc(troopName(m.tt))} · ${st}${idl ? ` · 💤 ${mmss(idl / 10)}` : ''} · <span class="tabular-nums">${ck(m.s)} – ${ck(m.e)}</span></div>
          <div class="mt-1 tabular-nums">${de ? 'Truppen' : 'Troops'} <b class="text-white">${fmtN(tr)}</b> / ${fmtN(m.mx)} ${loss > 0.005 ? `<span class="text-red-300">(−${Math.round(loss * 100)} %)</span>` : ''}</div>
          <div class="h-1.5 rounded bg-ink-800 mt-1 overflow-hidden"><div class="h-full" style="width:${Math.round((1 - loss) * 100)}%;background:${col(m.a).c}"></div></div>${m.dg ? `<div class="mt-1 tabular-nums text-slate-300">Kills ≈ <b class="text-white">${fmtK(mKS(m)[0])}</b> · Trade <b class="${tradeCls(mKS(m))}">${tradeTxt(mKS(m))}</b></div>` : ''}
          ${selMore(m, t)}<div class="mt-1.5 text-[11px] text-slate-400 tabular-nums">${de ? 'Tempo' : 'Speed'} ${m.v ? m.v.toFixed(2).replace('.', DZ) : '–'} ${de ? 'Felder/s' : 'tiles/s'}${mSpeed(m) ? ` · ${de ? 'gemessen' : 'measured'} ${mSpeed(m).toFixed(2).replace('.', DZ)}` : ''}</div>`;
      } else if (s.b != null) {
        const b = R.bd[s.b], o = ownerAt(s.b, t), L_ = bOwn[s.b] || [], held = [0, 0];
        for (let i = 0; i < L_.length; i++) { const a = L_[i][1], ts = L_[i][0], te = i + 1 < L_.length ? L_[i + 1][0] : dur; if ((a === 0 || a === 1) && ts < t) held[a] += Math.min(te, t) - ts; }
        const Y = ryInfo().filter((y) => y.r[4] === s.b && y.r[0] <= t && t < (y.ta != null ? y.ta : y.end)), gb = (R.gb || []).find((g) => g[0] === s.b && g[1] - 20 <= t && t <= g[2] + 100), ls = losses().filter((l) => l.bi === s.b && l.t <= t).pop();
        html = `<div class="flex items-center justify-between"><b class="text-gold-300 text-[14px]">${esc(bldName(b[0]))}</b><span class="text-slate-400">${BLD[b[0]] && BLD[b[0]][2] ? '+' + BLD[b[0]][2] + '/m' : ''}</span></div>
          <div class="mt-0.5">${de ? 'Besitzer' : 'Owner'}: ${o >= 0 ? `<b style="color:${col(o).l}">${esc(R.al[o].tag)}</b>` : (de ? 'niemand' : 'nobody')} · ${de ? 'Garnison' : 'Garrison'} ${garAt(s.b, t)} · ${de ? 'Wechsel' : 'changes'} ${L_.filter((x) => x[0] <= t && x[1] >= 0).length}</div>
          <div class="tabular-nums text-slate-400">${de ? 'Gehalten' : 'Held'}: <span style="color:${COL[0].l}">${mmss(held[0] / 10)}</span> · <span style="color:${COL[1].l}">${mmss(held[1] / 10)}</span></div>
          ${Y.map((y) => `<div class="alv-tb mt-2" style="border-color:${col(y.a).c}88"><div class="text-[12px] mb-1">🔺 <b>Rally</b> ${dName(y.p)}</div>${ryBox(y, t)}</div>`).join('')}${garList(s.b, t)}
          ${gb ? `<div class="mt-2 pt-1.5 border-t border-ink-700"><b>📜 ${de ? 'Kampf' : 'Fight'} ${ck(gb[1])}</b>${spark(gb[5], gb[1], gb[2], col(gb[3]).c, 320, 46)}${gearHtml(gb[4])}</div>` : ''}${ls ? `<div class="mt-2 pt-1.5 border-t border-ink-700 text-[11px]">💔 ${de ? 'Zuletzt verloren' : 'Last lost'} ${ck(ls.t)} ${de ? 'von' : 'by'} <b style="color:${COL[ls.a].l}">${tgN(ls.a)}</b>: ${ls.why.map((w) => WHY[w]).join(', ')}</div>` : ''}`;
      } else if (s.tp) {
        const e = s.tp, key = e[2] + '_' + e[0], mk = S.marks.tp[key], pl = planOf.get(e[2]);
        html = `<div class="flex items-center justify-between"><b style="color:${col(plTeam(e[2])).l}">🌀 ${esc(plName(e[2]))}</b><span class="text-slate-400 tabular-nums">${mmss((clockEnd - e[0]) / 10)}</span></div>
          <div class="text-slate-400 tabular-nums">${de ? 'von' : 'from'} ${Math.round(e[3])}|${Math.round(e[4])} → ${Math.round(e[5])}|${Math.round(e[6])}${pl && pl.slot ? ` · ${de ? 'Plan' : 'Plan'}: <b class="text-slate-200">${esc(pl.slot)}</b>` : ''}</div>
          <div class="mt-1 flex items-center gap-1.5">${mk === 1 ? `<span class="text-emerald-300 font-semibold">✅ ${de ? 'richtig' : 'correct'}</span>` : mk === 0 ? `<span class="text-red-300 font-semibold">❌ ${de ? 'falsch' : 'wrong'}</span>` : `<span class="text-slate-500">${de ? 'nicht bewertet' : 'not rated'}</span>`}
          ${CTX.canMark ? `<span class="ml-auto flex gap-1"><button type="button" data-alv-mk="1" data-alv-mkk="${key}" class="px-1.5 py-0.5 rounded border border-emerald-500/60 text-emerald-300">✅</button><button type="button" data-alv-mk="0" data-alv-mkk="${key}" class="px-1.5 py-0.5 rounded border border-red-500/60 text-red-300">❌</button><button type="button" data-alv-mk="x" data-alv-mkk="${key}" class="px-1.5 py-0.5 rounded border border-ink-600 text-slate-400" title="${de ? 'zurücksetzen' : 'reset'}">↺</button></span>` : ''}</div>`;
      }
      if (s) html = `<div class="alv-ph"><b>${selT(s)}</b><button type="button" data-alv-unsel>— ${de ? 'minimieren' : 'minimize'}</button></div>` + html;
      if (html !== S.lastSel) { const y = el.scrollTop; el.innerHTML = html; S.lastSel = html; el.scrollTop = y; }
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
    const gatherSessions = () => GS || (GS = sesOf(R));
    // ---- Ressourcen-Wellen: alle 10 Min. (manchmal alle 5), höchstens 40/20/10 neue Felder auf freie Plätze. Ein Marsch auf einem freien Platz blockiert ihn.
    const HOME = [0, 1].map((a) => { let b = 0, r = 0; for (let i = 0; i < R.pl.length; i++) if (plTeam(i) === a && cityIdx[i] && cityIdx[i].length) { const c = cityIdx[i][0]; if (Math.hypot(c[1] - 808, c[2] - 1327) < Math.hypot(c[1] - 1347.5, c[2] - 829)) b++; else r++; } return b >= r ? 0 : 1; });
    if (HOME[0] === HOME[1]) { HOME[0] = 0; HOME[1] = 1; }
    const halfT = (x, y) => (Math.hypot(x - 808, y - 1327) < Math.hypot(x - 1347.5, y - 829) ? 0 : 1) === HOME[0] ? 0 : 1;   // auf welcher Hälfte (Team) liegt der Punkt
    const spotOf = (x, y) => { let b = -1, bd = 4; RSPOTS.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; b = i; } }); return b; };
    const RSI = R.rs.map((r) => spotOf(r[1], r[2]));
    const WAV = (() => {
      const G = new Map(); R.rs.forEach((r, i) => { const k = Math.round(r[3] / 3000); if (Math.abs(r[3] - k * 3000) > 160) return; let g = G.get(k); if (!g) { g = []; G.set(k, g); } g.push(i); });
      const first = R.rs.length ? Math.min(...R.rs.map((r) => r[3])) : 1e9, out = [];
      for (let k = 0; k * 3000 < clockEnd - 100; k++) { const g = G.get(k) || []; if (k % 2 ? g.length < 3 : !g.length && (k * 3000 + 200 < first)) continue; const t = g.length ? Math.min(...g.map((i) => R.rs[i][3])) : k * 3000 + 20; if (t > dur) break;
        const w = { t, L: g, n: [0, 0, 0], s: [[0, 0, 0], [0, 0, 0]], occ: [0, 0, 0], blk: [] }; for (const i of g) { const r = R.rs[i]; w.n[r[0] - 1]++; w.s[halfT(r[1], r[2])][r[0] - 1]++; }
        const busy = new Set(); R.rs.forEach((r, i) => { if (r[3] < t - 100 && r[4] >= t) { w.occ[r[0] - 1]++; busy.add(RSI[i]); } }); for (const i of g) busy.add(RSI[i]);
        if (k > 0 && first < 200) { const P_ = []; for (const m of R.m) { if (m.s > t - 5) break; if (m.e < t - 5) continue; const p = mPos(m, t - 5); if (p) P_.push([p[0], p[1], m]); }
          RSPOTS.forEach((q, i) => { if (busy.has(i)) return; for (const j of busy) if (j >= 0 && Math.hypot(RSPOTS[j][0] - q[0], RSPOTS[j][1] - q[1]) < 8) return; let b = null, bd = 3.2; for (const p of P_) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; b = p[2]; } } if (b) w.blk.push([i, b]); }); }
        out.push(w); }
      return out;
    })();
    const nextWave = (t) => WAV.find((w) => w.t > t) || null;
    // ---- Sammel-Fahrten: Marsch → Felder → Heimweg → Gutschrift. Punkte gibt es erst, wenn der Marsch wieder in der Stadt ist – auch nach einer Niederlage.
    let TR_ = null;
    function trips() { if (TR_) return TR_; TR_ = tripsOf(R, tEndM); LATE = new Set(); for (const x of TR_) if (x.late) { for (const i of x.ms) LATE.add(R.m[i]); if (x.rb) LATE.add(x.rb); } return TR_; }
    let LATE = new Set();
    const gotAt = (x, t) => { let z = 0; for (const q of x.L) z += t >= q.t1 ? q.amt : t > q.t0 ? q.amt * (t - q.t0) / (q.t1 - q.t0) : 0; return z; };
    let cryK = -1, cryV = null;
    function carryAt(t) {   // je Team: [Proviant unterwegs, daraus etwa so viele Punkte, Märsche]
      const k = Math.floor(t / 5); if (k === cryK) return cryV; cryK = k; const o = [[0, 0, 0], [0, 0, 0]]; for (const x of trips()) { if (x.t0 > t) break; if (t >= (x.te == null ? x.tl + 900 : x.te) || (x.lost && t >= x.tl)) continue; const g = gotAt(x, t); if (g < 1) continue; o[x.a][0] += g; o[x.a][1] += g * x.f; o[x.a][2]++; } cryV = o.map((x) => x.map(Math.round)); return cryV;
    }
    const loadOf = (m, t) => { const i = R.m.indexOf(m); for (const x of trips()) { if (x.t0 > t) break; if ((x.ms.includes(i) || x.rb === m) && t < (x.te == null ? x.tl + 900 : x.te) && !(x.lost && t >= x.tl)) { const g = gotAt(x, t); return g >= 1 ? [Math.round(g), Math.round(g * x.f), x] : null; } } return null; };
    function drawRoutes(t) {   // je Marsch eine eigene Linie: Felder in Reihenfolge, am Ende nach Hause
      for (const x of trips()) { if (x.t0 > t) break; if (S.pl >= 0 && x.p !== S.pl || S.team >= 0 && x.a !== S.team) continue; const sel = S.pl === x.p; if (!sel && x.te != null && t > x.te + 600) continue; const c = col(x.a), L_ = x.L.filter((q) => q.t0 <= t); if (!L_.length) continue;
        ctx.save(); ctx.strokeStyle = c.c; ctx.globalAlpha = sel ? 0.9 : 0.4; ctx.lineWidth = sel ? 2.5 : 1.2; ctx.setLineDash(sel ? [] : [2, 3]); ctx.beginPath(); const h = cityAt(x.p, x.t0); if (h) ctx.moveTo(X(h[0]), Y(h[1]));
        L_.forEach((q, k) => { const r = R.rs[q.ri]; k || h ? ctx.lineTo(X(r[1]), Y(r[2])) : ctx.moveTo(X(r[1]), Y(r[2])); }); if (x.te != null && t >= x.te) { const e = cityAt(x.p, x.te); if (e) ctx.lineTo(X(e[0]), Y(e[1])); } ctx.stroke(); ctx.setLineDash([]);
        if (sel) L_.forEach((q, k) => { const r = R.rs[q.ri], xx = X(r[1]), yy = Y(r[2]) - 12; ctx.globalAlpha = 1; ctx.fillStyle = q.better >= 0 ? '#b91c1c' : c.d; ctx.beginPath(); ctx.arc(xx, yy, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(k + 1), xx, yy + 3);
          if (q.better >= 0) { const b = R.rs[q.better]; ctx.strokeStyle = '#16a34a'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; const pr = R.rs[L_[k - 1].ri]; ctx.beginPath(); ctx.moveTo(X(pr[1]), Y(pr[2])); ctx.lineTo(X(b[1]), Y(b[2])); ctx.stroke(); ctx.setLineDash([]); } });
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
    const winC = R.pl.map(() => [[0, 0]]), losC = R.pl.map(() => [[0, 0]]), bestStk = R.pl.map(() => 0);
    { const w = R.pl.map(() => 0), l = R.pl.map(() => 0), cur = R.pl.map(() => 0); for (const k of R.kf) { for (const p of k[4]) { w[p]++; winC[p].push([k[0], w[p]]); cur[p]++; if (cur[p] > bestStk[p]) bestStk[p] = cur[p]; } l[k[1]]++; losC[k[1]].push([k[0], l[k[1]]]); cur[k[1]] = 0; } }
    const say_ = (n) => { const s = String(n || '').normalize('NFKC').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(); return s.length >= 2 ? s : (de ? 'ein Spieler' : 'a player'); };
    // Große Momente (Banner + Kommentator)
    const BIG = (() => {
      const C = [], tg = (a) => (R.al[a] || {}).tag || '?';
      for (const e of R.ev) {
        if (e[1] === 'chg' && R.bd[e[3]] && BLD[R.bd[e[3]][0]] && BLD[R.bd[e[3]][0]][2] >= 80) { const r = R.ry.find((x) => x[6] === 'erobert' && x[4] === e[3] && x[3] === e[2] && Math.abs(x[7] - e[0]) < 80); const b = R.bd[e[3]];
          C.push({ t: e[0], a: e[2], ty: 'bld', gi: r ? 'ral' : 'flag', su: `+${BLD[b[0]][2]} ${de ? 'Punkte/Min.' : 'points/min'}`, w: 60 + BLD[b[0]][2] / 5, ic: r ? '🔺' : '⚔️', tx: r ? `${de ? 'Rally von' : 'Rally by'} ${plName(r[2])} ${de ? 'erobert' : 'captures'} ${bldN(e[3])}` : `${tg(e[2])} ${de ? 'nimmt' : 'takes'} ${bldN(e[3])}`, say: r ? `${de ? 'Rally von' : 'Rally by'} ${say_(plName(r[2]))} ${de ? 'erobert den' : 'captures the'} ${bldN(e[3])}` : `${tg(e[2])} ${de ? 'nimmt den' : 'takes the'} ${bldN(e[3])}`, x: b[1], y: b[2] }); }
        else if (e[1] === 'ark1') C.push({ t: e[0], a: e[2], ty: 'ark', gi: 'ark', w: 100, ic: '🏺', tx: `${e[3]} ${de ? 'hat die Arche!' : 'has the Ark!'}`, say: `${say_(e[3])} ${de ? 'hat die Arche' : 'has the Ark'}`, x: arkPos[0], y: arkPos[1] });
        else if (e[1] === 'ark2') { const c = ark.find((a) => a[1] === e[0] && a[5]), p = c ? mPos(c[5], Math.min(e[0], c[5].e)) : null; C.push({ t: e[0], a: e[2], ty: 'ark', gi: 'ark', w: 110, ic: '🏆', tx: `${tg(e[2])} ${de ? 'bringt die Arche heim!' : 'brings the Ark home!'}`, say: `${tg(e[2])} ${de ? 'bringt die Arche heim! Stark gemacht von' : 'brings the Ark home! Great work by'} ${say_(e[3])}`, x: p ? p[0] : null, y: p ? p[1] : null }); }
        else if (e[1] === 'bossk') C.push({ t: e[0], a: e[2], ty: 'big', gi: 'kill', w: 55, ic: '👹', tx: `${tg(e[2])} ${de ? 'besiegt Boss Welle' : 'defeats boss wave'} ${e[3]}`, say: `${tg(e[2])} ${de ? 'besiegt den Boss' : 'defeats the boss'}` });
        else if (e[1] === 'ph') C.push({ t: e[0], a: -1, ty: 'big', gi: 'flag', w: 50, ic: '📯', tx: `Phase ${e[2]} ${de ? 'beginnt' : 'starts'}`, say: `Phase ${e[2]} ${de ? 'beginnt' : 'starts'}` });
      }
      let lead = 0; for (const s of R.sc) { if (s[1] < 200 || s[2] < 200) continue; const l = Math.sign(s[1] - s[2]); if (l && lead && l !== lead) { const a = l > 0 ? 0 : 1; C.push({ t: s[0], a, ty: 'big', gi: 'swap', w: 80, ic: '🔄', tx: `${tg(a)} ${de ? 'geht in Führung!' : 'takes the lead!'}`, say: `${tg(a)} ${de ? 'geht in Führung' : 'takes the lead'}` }); } if (l) lead = l; }
      { const K = R.kf; let last = -999; for (let i = 0, j = 0; i < K.length; i++) { while (K[i][0] - K[j][0] > 80) j++; const c = [0, 0]; for (let k = j; k <= i; k++) c[plTeam(K[k][1])]++; const v = c[0] >= c[1] ? 0 : 1; if (c[v] >= 6 && K[i][0] - last > 900) { last = K[i][0]; C.push({ t: K[i][0], a: 1 - v, ty: 'big', gi: 'boom', w: 75, ic: '💥', tx: `${tg(1 - v)} ${de ? 'besiegt' : 'defeats'} ${c[v]} ${de ? 'Märsche in 8 Sekunden!' : 'marches in 8 seconds!'}`, say: `${de ? 'Großer Kampf!' : 'Big fight!'} ${tg(1 - v)} ${de ? 'besiegt' : 'defeats'} ${c[v]} ${de ? 'Märsche auf einmal' : 'marches at once'}`, x: K[i][2], y: K[i][3] }); } } }
      return C.sort((a, b) => a.t - b.t);
    })();
    // Hochrechnung: Stand + Restzeit × Durchschnitt des ganzen Matches (früh zur Hälfte gemischt mit dem Besetzungs-Tempo der letzten 10 Min.)
    const tEndM = OV && OV.part ? clockEnd : Math.min(dur, clockEnd);   // Overlay: Match lädt noch, dann zählt die Uhr
    const realRate = (t, w) => { const b = Math.max(0, t - (w || 600)), n = (t - b) / 600, x = scoreAt(t), y = scoreAt(b); return n > 0.2 ? [(x[0] - y[0]) / n, (x[1] - y[1]) / n] : [0, 0]; };
    const forecast = (t) => { if (t < 9000 || !R.scs.length) return null; const s = scoreAt(t), a = srcAt(t), b = srcAt(t - 6000), m = Math.max(0, tEndM - t) / 600, g = Math.min(1, 0.5 + (t - 9000) / 18000); const cy = carryAt(t); return [0, 1].map((i) => Math.round((s[i] + cy[i][1] * Math.max(0, 1 - m / 12) + ((a[i][1] - b[i][1]) / 10 * (1 - g) + s[i] / ((t - 3000) / 600) * g) * m) / 100) * 100); };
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
        const c = col(r[3]), rc = RCOL[r[3]] || RCOL[0], tx = X(r[8]), ty = Y(r[9]), pu = 0.5 + 0.5 * Math.sin(nowMs() / 170);
        ctx.save(); ctx.lineCap = 'round';
        // Zielkreuz
        ctx.globalAlpha = 0.95; const R_ = 15 * Math.max(0.8, Math.min(1.5, scl)) + 3 * pu, ring = () => { ctx.beginPath(); ctx.arc(tx, ty, R_, 0, Math.PI * 2); for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(tx + ux * (R_ - 4), ty + uy * (R_ - 4)); ctx.lineTo(tx + ux * (R_ + 5), ty + uy * (R_ + 5)); } ctx.stroke(); }; ctx.strokeStyle = LILA; ctx.lineWidth = 4.6; ring(); ctx.strokeStyle = rc.c; ctx.lineWidth = 2.2; ring();
        if (t < end) {   // sammelt noch: Ring mit Restzeit um die Stadt des Leaders
          const cc = cityAt(r[2], t) || [r[10], r[11]], x = X(cc[0]), y = Y(cc[1]), rr = 15; const te = r[0] + 600, left = Math.max(0, te - t), f = 1 - Math.min(1, left / 600);
          ctx.setLineDash([8, 7]); ctx.lineDashOffset = -nowMs() / 45; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.strokeStyle = LILA; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = rc.c; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
          ctx.globalAlpha = 1; ctx.fillStyle = rc.d; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = LILA; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, rr + 2.4, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = c.l; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(left > 0 ? String(Math.ceil(left / 10)) : '▲', x, y + 4); ctx.font = '600 10px system-ui'; const nm = '▲ ' + cut(plName(r[2]), 14); const w = ctx.measureText(nm).width + 10; ctx.fillStyle = rc.c; rrect(ctx, x - w / 2, y + rr + 4, w, 15, 4); ctx.fill(); ctx.strokeStyle = LILA; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(nm, x, y + rr + 15);
        }
        ctx.restore();
      }
    }
    // Rally-Abzeichen: Dreieck mit Zahl der Teilnehmer
    function rallyBadge(kind, x, y, r, c, on, n) {
      r = half_(r); if (!icon(kind)) { rallyBadge0(kind, x, y, r, c, on, n); return; } const sp_ = sprite(`r|${kind}|${c.c}|${r}|${n}`, r * 1.8 + 15, () => rallyBadge0(kind, 0, 0, r, c, true, n)); if (!on) ctx.globalAlpha = 0.18; stamp(sp_, x, y); ctx.globalAlpha = 1;
    }
    const triPath = (x, y, q) => { ctx.beginPath(); ctx.moveTo(x, y - q); ctx.lineTo(x + q * 0.95, y + q * 0.72); ctx.lineTo(x - q * 0.95, y + q * 0.72); ctx.closePath(); ctx.lineJoin = 'round'; };
    function rallyBadge0(kind, x, y, r, c, on, n) {   // dunkle Teamfarbe, lila Rand außen herum
      const a = c === COL[1] ? 1 : 0, q = r * 1.8; ctx.save(); ctx.globalAlpha = on ? 1 : 0.18; triPath(x, y, q); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 5; ctx.strokeStyle = LILA; ctx.lineWidth = 6; ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = RCOL[a].c; ctx.fill(); ctx.strokeStyle = RCOL[a].d; ctx.lineWidth = 1.6; ctx.stroke();
      const im = icon(kind); if (im) ctx.drawImage(im, x - r * 0.62, y - r * 0.46, r * 1.24, r * 1.24);
      if (n > 1) { ctx.fillStyle = '#0c0a09'; ctx.strokeStyle = LILA; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x + q * 0.9, y - q * 0.55, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fde68a'; ctx.font = 'bold 9.5px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(String(n), x + q * 0.9, y - q * 0.55 + 3.3); }
      ctx.restore();
    }
    // Gewählter Spieler: grüner Umriss um seine Märsche (auch Rallys, in denen er mitläuft)
    const mine = (m) => m.p === S.pl || (m.mem && m.mem.some((q) => q[0] === S.pl));
    const isOnM = (m) => (S.pl >= 0 ? mine(m) : isOn(m.a, m.p));
    function greenRing(x, y, r, tri) { ctx.save(); for (const [c, w] of [['rgba(3,30,14,.85)', 7], ['#1ff06c', 4.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; if (tri) triPath(x, y, r * 1.8 + 6); else { ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); } ctx.stroke(); } ctx.restore(); }
    function pinRing(m, x, y, r, t) { const n = pinAt(m, t); if (n < 3) return; const pu = 0.5 + 0.5 * Math.sin(nowMs() / 130); ctx.save(); ctx.strokeStyle = n >= 6 ? '#dc2626' : n >= 4 ? '#ea580c' : '#f59e0b'; ctx.lineWidth = 2; ctx.setLineDash([3, 2.5]); ctx.globalAlpha = 0.65 + 0.35 * pu; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke(); if (n >= 5) { ctx.setLineDash([]); ctx.fillStyle = '#7f1d1d'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('×' + n, x, y + r + 14); } ctx.restore(); }

    // ======================================================================
    //  Overlay-Baukasten (v8): Karten mit einheitlichem Aussehen, eigene Zeichen, frei verschiebbar und in der Größe änderbar
    // ======================================================================
    const F_ = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`, INK = '#f1f5f9', MUT = '#9fb0c8', GOLD = '#fde68a';
    function gly(k, x, y, s, c, lw) {
      const q = typeof k === 'number' ? SKG[k] || SKG[0] : GLY[k]; if (!q) return; const p = q.p || (q.p = new Path2D(q[1])); ctx.save(); ctx.translate(x - s / 2, y - s / 2); ctx.scale(s / 24, s / 24);
      if (q[0] === 'f') { ctx.fillStyle = c || q[2]; ctx.fill(p, 'evenodd'); } else { ctx.strokeStyle = c || q[2]; ctx.lineWidth = lw || 2.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(p); } ctx.restore();
    }
    // Skill-Medaillon: dunkle Scheibe, Rand in Teamfarbe, eigenes Symbol
    function medal0(id, x, y, r, a) {
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#33415f'); g.addColorStop(1, '#0a0e18'); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = Math.max(1.4, r * 0.17); ctx.strokeStyle = a === 0 || a === 1 ? COL[a].c : '#a16207'; ctx.stroke(); ctx.lineWidth = Math.max(0.6, r * 0.06); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, Math.PI * 2); ctx.stroke(); gly(id, x, y, r * 1.18);
    }
    function medal(id, x, y, r, a) { r = half_(r); stamp(sprite(`k|${id}|${a}|${r}`, r + 3, () => medal0(id, 0, 0, r, a)), x, y); }
    const card = (w, h, r) => { const al = O.oal || 0.84, g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(25,33,54,${al})`); g.addColorStop(1, `rgba(8,11,19,${al})`); rrect(ctx, 0.5, 0.5, w - 1, h - 1, r); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(148,163,184,${(0.32 * al).toFixed(3)})`; ctx.stroke(); };
    const txt = (s, x, y, f, c, al, mw) => { ctx.font = f; ctx.fillStyle = c; ctx.textAlign = al || 'left'; if (mw) ctx.fillText(s, x, y, mw); else ctx.fillText(s, x, y); };
    const fitT = (s, f, w) => { ctx.font = f; s = String(s); if (ctx.measureText(s).width <= w) return s; while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
    // Jede Anzeige wird in ein eigenes Bild gezeichnet und nur neu gemalt, wenn sich ihr Inhalt ändert
    const PANE = new Map(), POS = () => O.pos || {};
    function pane(id, key, w, h, k, x, y, paint) {
      const s = k * dpr, W = Math.max(1, Math.ceil(w * s)), H = Math.max(1, Math.ceil(h * s)), kk = key + '|' + W + '|' + H + '|' + O.oal; let c = PANE.get(id); if (!c) { c = { cv: document.createElement('canvas'), key: '' }; PANE.set(id, c); }
      if (c.key !== kk) { c.key = kk; if (c.cv.width !== W || c.cv.height !== H) { c.cv.width = W; c.cv.height = H; } const main = ctx; ctx = c.cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.setTransform(s, 0, 0, s, 0, 0); ctx.textBaseline = 'middle'; ctx.globalAlpha = 1; paint(); ctx = main; }
      ctx.drawImage(c.cv, x, y, W / dpr, H / dpr);
    }
    const PNL = { ob: de ? 'Anzeigetafel' : 'Scoreboard', enb: de ? 'Energie' : 'Energy', sbar: de ? 'Skill-Leiste' : 'Skill bar', bl: de ? 'Gebäude' : 'Buildings', ban: de ? 'Skill- und Ereignis-Banner' : 'Skill and event banners', race: de ? 'Kill-Rennen' : 'Kill race', arkb: de ? 'Arche-Status' : 'Ark status', ryl: de ? 'Laufende Rallys' : 'Running rallies', kf: de ? 'Kill-Feed' : 'Kill feed', mini: de ? 'Mini-Karte' : 'Mini map', gth: de ? 'Sammeln: Welle & Proviant' : 'Gathering: wave & provisions' };
    Object.assign(PNL, { cmp: de ? 'Team-Vergleich' : 'Team comparison', pls: de ? 'Spieler live' : 'Players live', tick: de ? 'Ereignisse' : 'Events', src: de ? 'Punkte-Quellen' : 'Score sources', lane: de ? 'Lanes und Truppen' : 'Lanes and troops', vlf: de ? 'Punkteverlauf' : 'Score over time', fgt: de ? 'Kämpfe jetzt' : 'Fights now' });
    let FL = { t: 8, l: 8, r: 8, b: 8 };
    // App-Overlay: Platz für die Anzeigen des Spiels frei lassen (Anteile der Bildhöhe: oben Mitte, links, rechts, unten Mitte, Ecke unten rechts)
    const SF = () => (OV && O.sf ? O.sf.map((v) => v * chh) : null);
    const atO = () => (OV && O.at && O.at !== 't' ? O.at : '');   // App-Overlay: Spielstand unten, links oder rechts statt oben
    // Platz einer Anzeige: gemerkte Stelle (Anteil der freien Fläche, dazu eigene Größe) oder der nächste freie Platz im Stapel
    // App-Overlay: anderen Overlay-Fenstern ausweichen (O.umg = Rechtecke als Anteile). d = 1: nach unten, -1: nach oben; passt es nirgends, bleibt der alte Platz
    const weich = (x, y, W, H, d) => {
      if (!OV || !O.umg || !O.umg.length) return y; let z = y;
      for (let n = 0; n < 8; n++) { const q = O.umg.find((r) => x < r[2] * cw && x + W > r[0] * cw && z < r[3] * chh + 4 && z + H > r[1] * chh - 4); if (!q) return z >= 4 && z + H <= chh * (d > 0 && O.sf ? 1 - O.sf[4] : 1) ? z : y; z = d > 0 ? q[3] * chh + 6 : q[1] * chh - H - 6; }
      return y;
    };
    // App-Overlay: freien Platz suchen, der weder ein anderes Feld noch eine Anzeige des Spiels (O.zo) noch ein anderes Fenster trifft. Reicht der Platz nicht, werden alle Seitenfelder zusammen etwas kleiner (S._ks), erst danach fällt das letzte weg.
    const belegt = () => { const g = chh / 900, m = cw - 1600 * g, L_ = S._pan.concat((S._pv || []).filter((p) => (O.pos || {})[p.id] && !S._pan.some((z) => z.id === p.id))).map((p) => [p.x, p.y, p.x + p.w, p.y + p.h]); for (const [a, b, c, d, s] of O.zo || []) { const q = s ? (s > 0 ? m : 0) : m / 2; L_.push([a * g + q, b * g, c * g + q, d * g]); } for (const u of O.umg || []) L_.push([u[0] * cw, u[1] * chh, u[2] * cw, u[3] * chh]); return L_; };
    const such = (q, W, H, auf) => {
      const B_ = belegt(), sf = SF(), li = q === 'l', hit = (x, y) => B_.some((b) => x < b[2] + 3 && x + W > b[0] - 3 && y < b[3] + 3 && y + H > b[1] - 3);
      for (const [oben, weit] of [[li ? sf[1] : sf[2], 0.36], [8, 0.36], [8, 0.42]]) {
        const X_ = [li ? 8 : cw - W - 8], Y_ = [auf ? chh - H - sf[4] : oben]; for (const b of B_) { X_.push(li ? b[2] + 6 : b[0] - 6 - W); Y_.push(auf ? b[1] - 6 - H : b[3] + 6); }
        const X2 = X_.filter((x) => (li ? x >= 8 && x + W <= Math.max(cw * weit, W + 8) : x + W <= cw - 8 && x >= Math.min(cw * (1 - weit), cw - W - 8))).sort((a, b) => (li ? a - b : b - a)), Y2 = Y_.filter((y) => y >= oben - 0.5 && y + H <= chh - 6).sort((a, b) => (auf ? b - a : a - b));
        for (const x of X2) for (const y of Y2) if (!hit(x, y)) return [x, y];
      }
      return null;
    };
    function put(id, w, h, side, key, paint) {
      const p = POS()[id], frei = !p && OV && O.sf && O.zo && (side === 'l' || side === 'r' || side === 'b'); let k = (O.osz || 1) * (p ? p[2] || 1 : 1) * (frei ? S._ks || 1 : 1); k = Math.min(k, (cw - 12) / w, Math.max(0.4, (chh - 12) / h)); const W = w * k, H = h * k; let x, y;
      if (frei) {
        const q = side === 'b' ? 'r' : O.flip ? (side === 'l' ? 'r' : 'l') : side, z = such(q, W, H, side === 'b');
        if (z) [x, y] = z; else { S._eng = true; if (!S.edit || (S._ks || 1) > 0.62) return { x: -9999, y: -9999, k, w: W, h: H, left: q === 'l' }; x = q === 'l' ? 8 : cw - W - 8; y = Math.max(8, chh - H - SF()[4]); }
      }
      else if (p) { x = 5 + p[0] * Math.max(0, cw - 10 - W); y = 5 + p[1] * Math.max(0, chh - 10 - H); if (side === 't' && y < FL.t + 14) FL.t = Math.max(FL.t, y + H + 5); }
      else if (side === 't' && id !== 'ban' && atO() === 'b') { x = (cw - W) / 2; y = weich(x, chh - FL.b - H, W, H, -1); FL.b = chh - y + 5; }
      else if (side === 't' && id !== 'ban' && atO()) { const q = atO(); x = q === 'l' ? 8 : cw - W - 8; y = weich(x, FL[q], W, H, 1); FL[q] = y + H + 6; if (q === 'r') FL.rw = Math.max(FL.rw || 0, W); }
      else if (side === 'u' && atO() === 'b') { x = (cw - W) / 2; y = weich(x, FL.t, W, H, 1); FL.t = y + H + 5; }
      else if (side === 't') { x = (cw - W) / 2; y = weich(x, FL.t, W, H, 1); FL.t = y + H + 5; }
      else if (side === 'b') { x = cw - W - 8; y = chh - H - (SF() ? SF()[4] : 24); if (SF() && y < FL.r) x -= (FL.rw || 0) + 6; y = weich(x, y, W, H, -1); } else if (side === 'u') { x = (cw - W) / 2; y = weich(x, chh - H - (SF() ? SF()[3] : 8), W, H, -1); }
      else {
        const q = O.flip ? (side === 'l' ? 'r' : 'l') : side, sf = SF(), v = q + 'v', b = q + 'b';      // v = Einzug der laufenden Spalte, b = ihre Breite
        const an = () => { x = q === 'l' ? 8 + (FL[v] || 0) : cw - W - 8 - (FL[v] || 0); y = weich(x, FL[q], W, H, 1); };
        an();
        if (sf && y + H > chh - sf[4] && FL[b] && (FL[v] || 0) + FL[b] + W < cw * 0.36) { FL[v] = (FL[v] || 0) + FL[b] + 6; FL[b] = 0; FL[q] = q === 'l' ? sf[1] : sf[2]; an(); }      // Seite voll -> daneben weiter
        FL[q] = y + H + 6; FL[b] = Math.max(FL[b] || 0, W); if (q === 'r') FL.rw = (FL[v] || 0) + FL[b];
      }
      if (paint) { if (key == null) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.textBaseline = 'middle'; paint(); ctx.restore(); } else pane(id, key, w, h, k, x, y, paint); }
      S._pan.push({ id, x, y, w: W, h: H, k }); return { x, y, k, w: W, h: H, left: p ? p[0] < 0.5 : (side === 'l') !== !!O.flip };
    }
    const ghost = (id, w, h, side) => { if (S.edit) put(id, w, h, side, 'ghost', () => { card(w, h, 9); txt(PNL[id], w / 2, h / 2, F_(600, 12), MUT, 'center', w - 16); }); };
    const hitBox = (x, y, w, h, f, tip_) => S._hit.push({ x, y, w, h, f, tip: tip_ });
    const nBld = (t) => { const n = [0, 0]; R.bd.forEach((b, i) => { const o = ownerAt(i, t), v = BLD[b[0]] ? BLD[b[0]][2] : 0; if ((o === 0 || o === 1) && v) n[o]++; }); return [n, ptsRate(t)]; };
    const barW = () => (cw / (O.osz || 1) < 560 || (atO() && atO() !== 'b') ? (OV ? 420 : 376) : 540);
    // ---- Anzeigetafel
    function ovScore(t) {
      const w = barW(), nar = w < 500, h = 68, sc = scoreAt(t), kl = killsAt(t), [nb, rt] = nBld(t), fc = t < tEndM - 300 ? forecast(t) : null, clk = rest(t), ph = t < ph1 ? (de ? 'VORBEREITUNG' : 'PREPARATION') : ph2 && t >= ph2 ? 'PHASE 2' : 'PHASE 1', bo = [boostAt(0, t), boostAt(1, t)], cy = carryAt(t), d = sc[0] - sc[1];
      put('ob', w, h, 't', [sc, kl, nb, rt, fc, clk, ph, bo, cy].join(), () => {
        card(w, h, 12); ctx.save(); rrect(ctx, 1, 1, w - 2, h - 2, 11); ctx.clip();
        [0, 1].forEach((a) => { const g = ctx.createLinearGradient(a ? w : 0, 0, a ? w * 0.56 : w * 0.44, 0); g.addColorStop(0, COL[a].c + 'b0'); g.addColorStop(1, COL[a].c + '00'); ctx.fillStyle = g; ctx.fillRect(a ? w / 2 : 0, 0, w / 2, h); });
        ctx.fillStyle = 'rgba(5,8,15,.55)'; ctx.beginPath(); ctx.moveTo(w / 2 - 74, 0); ctx.lineTo(w / 2 + 74, 0); ctx.lineTo(w / 2 + 58, h); ctx.lineTo(w / 2 - 58, h); ctx.closePath(); ctx.fill();
        const s = sc[0] + sc[1], f = s ? sc[0] / s : 0.5; ctx.fillStyle = COL[1].c; ctx.fillRect(0, h - 5, w, 5); ctx.fillStyle = COL[0].c; ctx.fillRect(0, h - 5, w * f, 5); ctx.fillStyle = '#05080f'; ctx.fillRect(w * f - 1, h - 5, 2, 5); ctx.restore();
        [0, 1].forEach((a) => { const q = a ? -1 : 1, bx = a ? w - 13 : 13, al = a ? 'right' : 'left'; txt((R.al[a] || {}).tag || '?', bx, 14, F_(800, 13), COL[a].l, al, 90); txt(fmtN(sc[a]), bx, 34, F_(800, 23), '#fff', al);
          if ((a ? -d : d) > 0) { ctx.font = F_(800, 23); const sw_ = ctx.measureText(fmtN(sc[a])).width; ctx.font = F_(700, 10.5); const s_ = '+' + fmtN(Math.abs(d)), cw_ = ctx.measureText(s_).width + 10, x_ = a ? bx - sw_ - 7 - cw_ : bx + sw_ + 7; if (sw_ + cw_ < w / 2 - 92) { ctx.fillStyle = 'rgba(34,197,94,.22)'; rrect(ctx, x_, 27, cw_, 15, 7); ctx.fill(); txt(s_, x_ + cw_ / 2, 35, F_(700, 10.5), '#86efac', 'center'); } }
          let x = bx; const part = (g_, s_, c_) => { gly(g_, x + q * 5.5, 53, 11, c_ || MUT); x += q * 14; txt(s_, x, 53.5, F_(600, 10.5), INK, al); x += q * (ctx.measureText(s_).width + 9); }; part('bld', String(nb[a])); part('kill', fmtS(kl[a])); if (!nar || !bo[a]) part('flag', `+${rt[a]}/m`); if (bo[a]) part('bolt', `+${Math.round(bo[a] * 100)} %`, '#facc15'); if (!nar && cy[a][1] >= 50) part('leaf', '+' + fmtN(cy[a][1]), '#86efac'); });
        txt(clk, w / 2, 24, F_(800, 25), GOLD, 'center'); txt(ph, w / 2, 42, F_(700, 9), MUT, 'center'); if (fc) txt(`${OV && nar ? '≈' : de ? 'Prognose' : 'Forecast'} ${fmtS(fc[0])} : ${fmtS(fc[1])}`, w / 2, 54, F_(500, 9.5), MUT, 'center', OV && nar ? 92 : 112);
      });
    }
    // ---- Energie beider Teams
    function ovEnergy(t) {
      if (!hasEn) return; const w = barW(), h = 36, hw = w / 2, E_ = [0, 1].map((a) => { const e = enAt(a, t); return e ? { v: e[0], fr: e[1], bo: bonusAt(a, t), el: eneticLeft(a, t) } : null; });
      put('enb', w, h, 't', E_.map((e) => e && [Math.floor(e.v * 2), e.fr, e.bo, Math.ceil(e.el)].join()).join('/'), () => { card(w, h, 9);
        E_.forEach((e, a) => { if (!e) return; const q = a ? -1 : 1, bx = a ? w - 10 : 10, al = a ? 'right' : 'left', full = e.v >= 199.9; gly('bolt', bx + q * 6, 12.5, 14, '#facc15'); txt(String(Math.floor(e.v + 0.05)), bx + q * 16, 13, F_(800, 14), '#fff', al); let x = bx + q * (22 + ctx.measureText(String(Math.floor(e.v + 0.05))).width);
          const ex = []; if (full) ex.push([de ? 'VOLL – verfällt' : 'FULL – wasting', '#fecaca', '#991b1b']); if (e.fr) ex.push([de ? 'nächster gratis' : 'next one free', '#bbf7d0', '#14532d']); if (e.el) ex.push(['Energetic ' + mmss(e.el), '#fef08a', '#713f12']); if (e.bo > 1) ex.push([(de ? 'Aufholen ×' : 'catch-up ×') + e.bo.toFixed(1).replace('.', DZ), '#fed7aa', '#7c2d12']);
          for (const [s_, c1, c2] of ex) { ctx.font = F_(700, 9.5); const W_ = ctx.measureText(s_).width + 10; if (Math.abs(x + q * W_ - bx) > hw - 14) break; ctx.fillStyle = c2; rrect(ctx, a ? x - W_ : x, 5.5, W_, 14, 7); ctx.fill(); txt(s_, x + q * W_ / 2, 13, F_(700, 9.5), c1, 'center'); x += q * (W_ + 4); }
          const bw = hw - 18, x0_ = a ? w - 10 - bw : 10; ctx.fillStyle = 'rgba(148,163,184,.22)'; rrect(ctx, x0_, 24, bw, 6, 3); ctx.fill(); const fw = Math.max(3, bw * e.v / EMAX), g = ctx.createLinearGradient(x0_, 0, x0_ + bw, 0); const c1 = full ? '#f87171' : e.el ? '#facc15' : COL[a].l, c2 = full ? '#dc2626' : e.el ? '#d97706' : COL[a].c; g.addColorStop(a ? 1 : 0, c2); g.addColorStop(a ? 0 : 1, c1); ctx.fillStyle = g; rrect(ctx, a ? x0_ + bw - fw : x0_, 24, fw, 6, 3); ctx.fill(); ctx.fillStyle = 'rgba(8,11,19,.85)'; for (const v of [40, 80, 120, 160]) ctx.fillRect(a ? x0_ + bw - bw * v / EMAX : x0_ + bw * v / EMAX, 24, 1.2, 6); });
      });
    }
    // ---- Skill-Leiste: welche Map-Skills sind bereit?
    const SORD = [86, 109, 52, 108, 54, 49, 55, 84, 56, 50, 53];
    function ovSbar(t) {
      if (!R.cds.length) return; const w = barW(), h = 44, L_ = [0, 1].map((a) => { const M_ = readyAt(a, t), e = enAt(a, t) || [0, 0]; return SORD.filter((s) => M_.has(s)).map((s) => { const c = M_.get(s), I = SKI[s] || [0, 0], wait = c[3] > 0 ? 0 : Math.max(0, (c[4] - t) / 10), miss = c[3] > 0 && !e[1] && I[0] ? Math.max(0, Math.ceil(I[0] - e[0])) : 0; return [s, c[3] > 0 ? (miss ? 1 : 2) : wait > 0 && c[4] <= clockEnd ? 0 : -1, wait, miss, c[3], I[1] ? Math.min(1, wait / I[1]) : 0]; }); });
      if (!L_[0].length && !L_[1].length) return; put('sbar', w, h, 't', L_.map((q) => q.map((x) => [x[0], x[1], Math.ceil(x[2]), x[3], x[4]].join()).join(';')).join('/'), () => { card(w, h, 9);
        L_.forEach((Q, a) => { const st_ = Math.min(36, (w / 2 - 12) / Math.max(1, Q.length)); Q.forEach(([s, z, wait, miss, n, f], i) => { const x = a ? w - 8 - st_ * (i + 0.5) : 8 + st_ * (i + 0.5), r = Math.min(11.5, st_ / 2 - 1.2); ctx.globalAlpha = z === 2 ? 1 : z === 1 ? 0.75 : z === 0 ? 0.55 : 0.22; medal0(s, x, 14.5, r, a); ctx.globalAlpha = 1;
          if (z === 0 && f > 0) { ctx.fillStyle = 'rgba(4,7,14,.72)'; ctx.beginPath(); ctx.moveTo(x, 14.5); ctx.arc(x, 14.5, r, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.closePath(); ctx.fill(); }
          if (z === 2) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, 14.5, r + 1.1, 0, Math.PI * 2); ctx.stroke(); }
          if (z === 1) { txt(de ? 'fehlt' : 'needs', x, 31.5, F_(600, 7), '#fdba74', 'center', st_ - 1); ctx.font = F_(800, 8.5); const mw = ctx.measureText(String(miss)).width; txt(String(miss), x + 4, 39, F_(800, 8.5), '#fed7aa', 'center'); gly('bolt', x - mw / 2 - 1, 38.7, 7.5, '#facc15'); }
          else txt(z === 2 ? (n > 1 ? '×' + n : de ? 'bereit' : 'ready') : z === 0 ? mmss(wait) : '–', x, 35, F_(700, st_ < 22 ? 7 : 8.5), z === 2 ? '#86efac' : MUT, 'center', st_ - 1); }); });
      });
    }
    // ---- Gebäude-Leiste
    function ovBuild(t) {
      const L_ = bOrd(0).concat(bOrd(1)); if (!L_.length) return;   // links die Seite von Team 0, rechts die von Team 1: Bot, Top, Outposts
      const nz = (barW() - 12) / L_.length < 27 ? 2 : 1, je = Math.ceil(L_.length / nz), st_ = Math.min(38, (barW() - 12) / je), zh = 34, w = st_ * je + 12, h = 6 + zh * nz;      // zu schmal für die Namen → zwei Zeilen
      const Q = L_.map((i) => { const o = ownerAt(i, t), k = lastIdx(bOwn[i], t); return [i, o, garAt(i, t), k >= 0 && t - bOwn[i][k][0] < 60 && t > 1900 ? 1 : 0]; });
      const p = put('bl', w, h, cw / (O.osz || 1) >= 1100 ? 'u' : 't', Q.map((x) => x.slice(1).join()).join(';'), () => { card(w, h, 9); const n0 = bOrd(0).length, G3 = [[0, 3], [3, 6], [6, 9]]; if (n0 === 9 && L_.length === 18) for (const z of [0, 9]) for (const [f] of G3) { const n = z + f; if (n % je === 0) continue; ctx.fillStyle = z && !f ? 'rgba(253,230,138,.75)' : 'rgba(148,163,184,.35)'; ctx.fillRect(6 + st_ * (n % je) - (z && !f ? 1 : 0.5), 5 + zh * Math.floor(n / je), z && !f ? 2 : 1, zh - 4); } Q.forEach(([i, o, g, fr], n) => {
        const cx = 6 + st_ * (n % je + 0.5), y = 3 + zh * Math.floor(n / je), an = o === 0 || o === 1; if (an) { ctx.fillStyle = COL[o].c + (fr ? '90' : '38'); rrect(ctx, cx - st_ / 2 + 1, y + 1, st_ - 2, zh - 2, 5); ctx.fill(); if (fr) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.stroke(); } }
        bldSym0(R.bd[i][0], g > 0 ? cx - 6 : cx, y + 12.5, Math.min(6, st_ / 4.4), o); if (g > 0) txt(String(g), cx + 7, y + 13, F_(800, 10.5), '#fff', 'center'); txt(bldKurz(R.bd[i][0]), cx, y + 26, F_(600, 8), an ? COL[o].l : MUT, 'center', st_ - 3); }); });
      Q.forEach(([i, o, g], n) => hitBox(p.x + (6 + st_ * (n % je)) * p.k, p.y + (3 + zh * Math.floor(n / je)) * p.k, st_ * p.k, zh * p.k, () => { S.sel = { b: i }; S.lastSel = '#'; glide(R.bd[i][1], R.bd[i][2]); }, `<b>${esc(bldName(R.bd[i][0]))}</b> · ${de ? 'Seite' : 'side of'} ${esc((R.al[n < bOrd(0).length ? 0 : 1] || {}).tag)}, ${LNN[['bot', 'top', 'out'].find((k) => gsd().some((q) => q[k].includes(i)))]}<br>${o >= 0 ? esc((R.al[o] || {}).tag) : 'neutral'} · ${de ? 'Garnison' : 'garrison'} ${g} · +${BLD[R.bd[i][0]][2]}/m`));
    }
    // ---- Kill-Rennen
    const raceY = new Map(); let raceT = -1, raceL = [];
    function ovRace(t, dt) {
      if (Math.floor(t / 10) !== raceT) { raceT = Math.floor(t / 10); raceL = R.pl.map((p, i) => [i, (OV ? ksT(i, t) : ksAt(i, t))[0]]).filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, cw < 520 ? 3 : 7); }
      const nar = cw < 520, w = nar ? 146 : 204, rh = 21, h = 27 + raceL.length * rh; if (!raceL.length) { ghost('race', w, 110, 'l'); return; }
      const Y_ = raceL.map(([i], k) => { const ty = 24 + k * rh, py = raceY.has(i) && dt > 0 ? raceY.get(i) + (ty - raceY.get(i)) * Math.min(1, dt * 7) : ty; const v = Math.abs(py - ty) < 0.4 ? ty : py; if (v !== ty) S._leb = true; raceY.set(i, v); return v; }), mx = raceL[0][1];
      const p = put('race', w, h, 'l', raceL.map((r, k) => r[0] + ':' + Math.round(r[1] / 1000) + ':' + Y_[k].toFixed(1)).join(), () => { card(w, h, 10); gly('kill', 14, 13, 13, GOLD); txt(de ? 'Kill-Rennen' : 'Kill race', 25, 13.5, F_(700, 11.5), GOLD);
        raceL.forEach(([i, v], k) => { const y = Y_[k], c = COL[plTeam(i)] || NEU; ctx.fillStyle = 'rgba(148,163,184,.08)'; rrect(ctx, 6, y, w - 12, rh - 3, 4); ctx.fill(); const g = ctx.createLinearGradient(6, 0, w - 6, 0); g.addColorStop(0, c.c + 'e0'); g.addColorStop(1, c.c + '60'); ctx.fillStyle = g; rrect(ctx, 6, y, Math.max(6, (w - 12) * v / mx), rh - 3, 4); ctx.fill(); txt(String(k + 1), 16, y + 9.5, F_(800, 10), 'rgba(255,255,255,.75)', 'center'); txt(fitT(plName(i), F_(600, 11), w - 78), 26, y + 9.5, F_(600, 11), '#fff'); txt(fmtS(v), w - 11, y + 9.5, F_(700, 11), '#fff', 'right'); }); });
      raceL.forEach(([i], k) => hitBox(p.x, p.y + (24 + k * rh) * p.k, p.w, (rh - 2) * p.k, () => { S.pl = S.pl === i ? -1 : i; press(); draw(0); }, `${esc(plName(i))}<br><span style="color:#94a3b8">${de ? 'Klick: nur ihn zeigen' : 'Click: show only them'}</span>`));
    }
    // ---- Sammeln: nächste Welle und Proviant unterwegs
    function ovGath(t) {
      const w = 204, h = 74, nw_ = nextWave(t), c = carryAt(t), pv = srcAt(t).map((x) => x[2]); if (!WAV.length) { ghost('gth', w, h, 'l'); return; }
      const p = put('gth', w, h, 'l', [nw_ ? Math.ceil((nw_.t - t) / 10) : -1, nw_ && nw_.t, c, pv].join(), () => { card(w, h, 10); gly('leaf', 14, 14, 14, '#86efac'); txt(nw_ ? (de ? 'Nächste Welle' : 'Next wave') : (de ? 'Keine Welle mehr' : 'No more waves'), 25, 14.5, F_(700, 11.5), INK); if (nw_) { txt(mmss((nw_.t - t) / 10), w - 10, 14.5, F_(800, 13), GOLD, 'right');
          let x = 11; for (const l of [3, 2, 1]) { ctx.fillStyle = RSC[l]; ctx.beginPath(); ctx.arc(x + 6, 33.5, 6.5, 0, Math.PI * 2); ctx.fill(); txt(String(l), x + 6, 34, F_(800, 9), '#1c1917', 'center'); txt('+' + nw_.n[l - 1], x + 16, 34, F_(700, 11), nw_.n[l - 1] ? INK : MUT); x += 45; } if (nw_.n[2]) { txt(`${nw_.s[0][2]}`, w - 26, 34, F_(800, 11), COL[0].l, 'right'); txt(':', w - 22, 33.5, F_(700, 11), MUT, 'center'); txt(`${nw_.s[1][2]}`, w - 18, 34, F_(800, 11), COL[1].l); } }
        ctx.fillStyle = 'rgba(148,163,184,.18)'; ctx.fillRect(9, 45.5, w - 18, 1); txt(de ? 'Unterwegs' : 'On the way', 11, 59, F_(500, 10.5), MUT); txt('+' + fmtN(c[0][1]), w - 62, 59, F_(800, 11.5), COL[0].l, 'right'); txt('·', w - 56, 59, F_(700, 11), MUT, 'center'); txt('+' + fmtN(c[1][1]), w - 10, 59, F_(800, 11.5), COL[1].l, 'right'); });
      hitBox(p.x, p.y, p.w, p.h, () => { S.tabStat = 'gat'; statKey = ''; if (S.kino) { if (!S.ds) drawer('ds'); } else $('[data-alv-stats]').scrollIntoView({ behavior: 'smooth', block: 'start' }); stats(); press(); }, `${de ? 'Farbige Zahlen: neue Felder je Stufe. Rechts: Stufe 3 je Hälfte.' : 'Coloured numbers: new fields per level. Right: level 3 per half.'}<br>${[0, 1].map((a) => `<span style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</span>: ${fmtN(pv[a])} ${de ? 'Punkte daheim' : 'points home'}, ${c[a][2]} ${de ? 'Märsche mit' : 'marches carrying'} ${fmtN(c[a][0])} ${de ? 'Proviant unterwegs' : 'provisions'}`).join('<br>')}`);
    }
    // ---- Arche-Status und laufende Rallys
    function ovArkB(t) {
      const a = ark.find((q) => q[0] <= t && t <= q[1] && q[5]), lie = a ? null : arkLie(t), w = 204, h = 30; if (!a && !lie) { ghost('arkb', w, h, 'l'); return; } const gr = !a && arkGround.some((g) => g[0] <= t && t < g[1]), s1 = a ? a[2] : gr ? (de ? 'Arche liegt am Boden' : 'Ark on the ground') : (de ? 'Arche wartet in der Mitte' : 'Ark waits in the middle'), s2 = a ? mmss((t - a[0]) / 10) : '', tm = a ? a[3] : -1;
      const p = put('arkb', w, h, 'l', [s1, s2, tm].join(), () => { card(w, h, 9); ctx.fillStyle = tm === 0 || tm === 1 ? COL[tm].c : '#facc15'; rrect(ctx, 1, 1, 4, h - 2, 2); ctx.fill(); gly('ark', 18, h / 2, 18, '#facc15'); txt(fitT(s1, F_(700, 11.5), w - 42 - (s2 ? 38 : 0)), 32, h / 2 + 0.5, F_(700, 11.5), tm === 0 || tm === 1 ? COL[tm].l : INK); if (s2) txt(s2, w - 10, h / 2 + 0.5, F_(700, 11.5), GOLD, 'right'); });
      hitBox(p.x, p.y, p.w, p.h, () => { S.follow = 'ark'; S.dir = false; press(); kick(); draw(0); }, de ? 'Klick: der Arche folgen' : 'Click: follow the Ark');
    }
    const rallyNow = (t) => { const L_ = []; for (const r of R.ry) { if (r[0] > t) break; if (t > r[7]) continue; L_.push(r); } return L_; };
    function ovRal(t) {
      const L_ = rallyNow(t).slice(0, OV && O.nr ? O.nr : cw < 520 ? 4 : 7), nar = cw < 520, w = nar ? 196 : 252, rh = 26, h = 26 + L_.length * rh; if (!L_.length) { ghost('ryl', w, 80, 'l'); return; }
      const Q = L_.map((r) => { const m = r[5] >= 0 ? R.m[r[5]] : null, wt = r[1] < 0 || t < r[1]; return [r, wt, wt ? Math.max(0, Math.ceil((r[0] + 600 - t) / 10)) : (m && m.mem ? m.mem.length : 1), m]; });
      const p = put('ryl', w, h, 'l', Q.map((q) => R.ry.indexOf(q[0]) + ':' + q[1] + ':' + q[2]).join(), () => { card(w, h, 10); triPath(14, 13.5, 6); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.strokeStyle = LILA; ctx.lineWidth = 1.8; ctx.stroke(); txt('Rallys', 25, 13.5, F_(700, 11.5), GOLD);
        Q.forEach(([r, wt, n], i) => { const y = 24 + i * rh, c = RCOL[r[3]] || RCOL[0]; ctx.fillStyle = c.c; rrect(ctx, 6, y, w - 12, rh - 3, 5); ctx.fill(); ctx.strokeStyle = LILA; ctx.lineWidth = 1.1; ctx.stroke(); txt(fitT(plName(r[2]), F_(700, 11), w * 0.4), 13, y + 8, F_(700, 10.5), '#fff'); txt(fitT('→ ' + ryGoal(r), F_(500, 9.5), w - 66), 13, y + 17.5, F_(500, 9), '#cbd5e1');
          if (wt) { const x = w - 21, yy = y + 11.5; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, yy, 8.5, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.arc(x, yy, 8.5, -Math.PI / 2, -Math.PI / 2 + Math.min(1, n / 60) * Math.PI * 2); ctx.stroke(); txt(String(n), x, yy + 0.5, F_(800, 8.5), '#fff', 'center'); } else { gly('ppl', w - 36, y + 11.5, 12, '#cbd5e1'); txt(String(n), w - 13, y + 12, F_(800, 12), '#fff', 'right'); } }); });
      Q.forEach(([r, , , m], i) => hitBox(p.x, p.y + (24 + i * rh) * p.k, p.w, (rh - 3) * p.k, () => { if (m && live(m, S.t)) { S.sel = { m }; S.lastSel = '#'; glide(m._p[0], m._p[1]); } else glide(r[8], r[9]); }, de ? 'Klick: zur Rally springen' : 'Click: jump to the rally'));
    }
    // ---- Kill-Feed
    function ovFeed(t) {
      const win = 90 * Math.max(1, S.spd / 2) * (OV && O.nf > 6 ? O.nf / 6 : 1), i1 = lastIdx(R.kf, t), nar = cw < 520, max = OV && O.nf ? O.nf : nar ? 3 : 6, L_ = [], w = nar ? 190 : 268, rh = 24;
      for (let i = i1; i >= 0 && L_.length < max; i--) { const k = R.kf[i]; if (k[0] < t - win) break; if (!allOn() && !(isOn(plTeam(k[1]), k[1]) || k[4].some((p) => isOn(plTeam(p), p)))) continue; L_.push(k); }
      if (!L_.length) { ghost('kf', w, 100, 'r'); return; } const h = L_.length * rh; let A_ = false; { const p = (O.pos || {}).kf; A_ = p ? p[0] < 0.5 : !!O.flip; }
      const p = put('kf', w, h, 'r', A_ + '|' + S.pl + '|' + L_.map((k) => k[0] + ':' + k[1] + ':' + Math.round(Math.min(4, (1 - (t - k[0]) / win) * 8))).join(), () => { L_.forEach((k, i) => { const age = (t - k[0]) / win, a = S.pl >= 0 && k[4].includes(S.pl) ? S.pl : k[4][0], more = k[4].length > 1 ? ' +' + (k[4].length - 1) : '', mw = nar ? 66 : 96, s1 = fitT(plName(a), F_(700, 11), mw), s2 = fitT(plName(k[1]), F_(600, 11), mw); ctx.font = F_(700, 11); const w1 = ctx.measureText(s1).width; ctx.font = F_(700, 9.5); const wm = more ? ctx.measureText(more).width : 0; ctx.font = F_(600, 11); const w2 = ctx.measureText(s2).width, W_ = w1 + wm + w2 + 40, x = A_ ? 0 : w - W_, y = i * rh; ctx.save(); ctx.globalAlpha = age > 0.75 ? Math.max(0.05, (1 - age) * 4) : 1; ctx.translate(x, y); card(W_, rh - 3, 6); const me = S.pl >= 0 && (a === S.pl || k[1] === S.pl); if (me) { ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1.5; ctx.stroke(); }
          const c = COL[plTeam(a)] || NEU; ctx.fillStyle = c.c; rrect(ctx, 1, 1, 3, rh - 5, 1.5); ctx.fill(); txt(s1, 9, 11, F_(700, 11), c.l); if (more) txt(more, 9 + w1, 11, F_(700, 9.5), MUT); gly('kill', 9 + w1 + wm + 11, 10.5, 12, '#e2e8f0'); txt(s2, 9 + w1 + wm + 22, 11, F_(600, 11), (COL[plTeam(k[1])] || NEU).l); ctx.restore(); }); });
      L_.forEach((k, i) => hitBox(p.x, p.y + i * rh * p.k, p.w, (rh - 3) * p.k, () => glide(k[2], k[3]), `${de ? 'Beteiligt' : 'Involved'}: ${k[4].slice(0, 8).map((q) => esc(plName(q))).join(', ')}`));
    }
    // ---- v2.2 (App-Overlay): die Zahlen und Tabellen unter dem Replay als Anzeigen über dem Spiel
    const sek = (t) => Math.floor(t / 10);
    const kopf = (g_, s_, w) => { gly(g_, 14, 13, 12.5, GOLD); txt(fitT(s_, F_(700, 11.5), w - 34), 25, 13.5, F_(700, 11.5), GOLD); };
    // Kills und Verwundete je Spieler sind aus dem Kampfverlauf geschätzt, die Kills je Team zählt das Spiel selbst mit. Hier werden die Schätzungen so gestreckt, dass die Summe zur Zahl des Spiels passt.
    const ksF = new Map();
    const ksRast = (k) => { let f = ksF.get(k); if (!f) { const q = k * 300, su = [0, 0]; R.pl.forEach((p, i) => { if (p[2] === 0 || p[2] === 1) su[p[2]] += ksAt(i, q)[0]; }); const kl = killsAt(q); f = [0, 1].map((a) => (su[a] > 0 && kl[a] > 0 ? Math.max(0.25, Math.min(4, kl[a] / su[a])) : 0)); ksF.set(k, f); } return f; };
    const ksFak = (t) => { const k = Math.floor(t / 300), a = ksRast(k), b = ksRast(k + 1), u = t / 300 - k; return [0, 1].map((i) => (a[i] && b[i] ? a[i] + (b[i] - a[i]) * u : a[i] || b[i] || 1)); };      // alle 30 s bestimmt, dazwischen weich
    const ksT = (i, t) => { const d = ksAt(i, t), a = R.pl[i][2]; if (a !== 0 && a !== 1) return d; const f = ksFak(t); return [d[0] * f[a], d[1] * f[1 - a]]; };
    let cmpK = -1, cmpV = null;
    function cmpAt(t, alive) {   // einmal je Sekunde rechnen
      if (sek(t) === cmpK) return cmpV; cmpK = sek(t);
      const nm = [0, 0], tr = [0, 0], cat = [[0, 0, 0, 0], [0, 0, 0, 0]], lane = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], nd = [0, 0], ntp = [0, 0], gt = [0, 0], ks = [[0, 0], [0, 0]], ry = [[0, 0], [0, 0]];
      for (const m of alive) { if (m.a !== 0 && m.a !== 1) continue; nm[m.a]++; tr[m.a] += trAt(m.tr, t) || 0; const c = troopCat(m.tt); if (c >= 0) cat[m.a][c]++; const p = m._p; if (p) lane[m.a][zoneAt(p[0], p[1])]++; }
      for (const m of defeated) { if (m.e > t) break; if (m.a === 0 || m.a === 1) nd[m.a]++; }
      for (const e of tps) { if (e[0] > t) break; const a = plTeam(e[2]); if (a === 0 || a === 1) ntp[a]++; }
      R.pl.forEach((p, i) => { if (p[2] !== 0 && p[2] !== 1) return; gt[p[2]] += cAt(gatC[i], t); ks[p[2]][1] += ksT(i, t)[1]; }); { const kl = killsAt(t); ks[0][0] = kl[0]; ks[1][0] = kl[1]; }
      for (const r of R.ry) { if (r[0] > t) break; if (!ry[r[3]]) continue; ry[r[3]][1]++; if (r[6] === 'erobert' && r[7] <= t) ry[r[3]][0]++; }
      return (cmpV = { nm, tr, cat, lane, nd, ntp, gt, ks, ry, kl: killsAt(t), rr: realRate(t).map((v) => Math.max(0, Math.round(v))) });
    }
    function ovCmp(t, alive) {
      const v = cmpAt(t, alive), L_ = [['Kills', fmtS(v.kl[0]), fmtS(v.kl[1]), v.kl], [de ? 'Schwer verwundet' : 'Severely wounded', fmtS(v.ks[0][1]), fmtS(v.ks[1][1]), [v.ks[1][1], v.ks[0][1]]], ['Trade', tradeTxt(v.ks[0]), tradeTxt(v.ks[1]), [tradeR(v.ks[0]) || 0, tradeR(v.ks[1]) || 0]],
        [de ? 'Märsche im Feld' : 'Marches out', v.nm[0], v.nm[1], v.nm], [de ? 'Truppen im Feld' : 'Troops out', fmtS(v.tr[0]), fmtS(v.tr[1]), v.tr], [de ? 'Märsche verloren' : 'Marches lost', v.nd[0], v.nd[1], [v.nd[1], v.nd[0]]], [de ? 'Punkte letzte Min.' : 'Points last min', '+' + fmtN(v.rr[0]), '+' + fmtN(v.rr[1]), v.rr],
        [de ? 'Rallys erobert' : 'Rallies won', v.ry[0].join('/'), v.ry[1].join('/'), [v.ry[0][0], v.ry[1][0]]], [de ? 'Gesammelt' : 'Gathered', fmtS(v.gt[0]), fmtS(v.gt[1]), v.gt], ['Teleports', `${v.ntp[0]}/${nTeam[0]}`, `${v.ntp[1]}/${nTeam[1]}`, [0, 0]]];
      const w = 236, rh = 17.5, h = 27 + L_.length * rh + 4;
      put('cmp', w, h, 'l', L_.map((x) => x[1] + '|' + x[2]).join(), () => { card(w, h, 10); kopf('kill', PNL.cmp, w);
        L_.forEach(([l, a, b, q], i) => { const y = 34 + i * rh; if (i % 2) { ctx.fillStyle = 'rgba(148,163,184,.07)'; ctx.fillRect(5, y - rh / 2, w - 10, rh); } txt(l, w / 2, y, F_(500, 10), MUT, 'center'); const st = q[0] === q[1] ? -1 : q[0] > q[1] ? 0 : 1; txt(String(a), 11, y, F_(st === 0 ? 800 : 600, 11.5), COL[0].l); txt(String(b), w - 11, y, F_(st === 1 ? 800 : 600, 11.5), COL[1].l, 'right'); }); });
    }
    let plsK = -1, plsV = [];
    function ovPls(t) {
      const n = O.np || 8; if (sek(t) + n * 1e6 !== plsK) { plsK = sek(t) + n * 1e6; const d = R.pl.map(() => 0); for (const m of defeated) { if (m.e > t) break; d[m.p]++; } plsV = R.pl.map((p, i) => [i, ...ksT(i, t), d[i]]).filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n); }
      const w = 288, rh = 18, h = 42 + plsV.length * rh; if (!plsV.length) { ghost('pls', w, 120, 'r'); return; }
      put('pls', w, h, 'r', plsV.map((r) => r[0] + ':' + Math.round(r[1] / 1000) + ':' + Math.round(r[2] / 1000) + ':' + r[3]).join(), () => { card(w, h, 10); kopf('ppl', PNL.pls, w); const X_ = [158, 206, 246, w - 10];
        ['Kills', de ? 'Verw.' : 'Wound.', 'Trade', de ? 'Tot' : 'Lost'].forEach((s_, i) => txt(s_, X_[i], 31, F_(500, 9.5), MUT, 'right'));
        plsV.forEach(([i, k, s_, d], r) => { const y = 46 + r * rh, c = COL[plTeam(i)] || NEU, tr = tradeR([k, s_]); if (r % 2) { ctx.fillStyle = 'rgba(148,163,184,.07)'; ctx.fillRect(5, y - rh / 2, w - 10, rh); } ctx.fillStyle = c.c; rrect(ctx, 7, y - 6, 3, 12, 1.5); ctx.fill(); txt(fitT(plName(i), F_(600, 11), 100), 15, y, F_(600, 11), c.l); txt(fmtS(k), X_[0], y, F_(700, 11), '#fff', 'right'); txt(fmtS(s_), X_[1], y, F_(500, 11), INK, 'right'); txt(tradeTxt([k, s_]), X_[2], y, F_(700, 11), tr == null ? MUT : tr >= 1 ? '#6ee7b7' : '#fca5a5', 'right'); txt(String(d), X_[3], y, F_(500, 11), INK, 'right'); }); });
    }
    const evPlain = new Map(), evTx = (e) => { let r = evPlain.get(e); if (!r) { const [ic, h_] = evText(e), d = document.createElement('i'); d.innerHTML = h_; r = [/</.test(ic) ? '✨' : ic, d.textContent.replace(/\s+/g, ' ').trim()]; evPlain.set(e, r); } return r; };
    let EVO = EVT.filter((e) => !['tph', 'ry'].includes(e[1])), evoF = null;
    const evoNeu = () => { if (evoF === (O.fe || null)) return; evoF = O.fe || null; EVO = EVT.filter((e) => !['tph', 'ry'].includes(e[1]) && !(O.fe && e[1] === 'fight')); if (O.fe) { EVO = EVO.concat(O.fe.map((q) => [q[0], 'fight', q[1], q[2], q[3]])).sort((a, b) => a[0] - b[0]); } };      // App: große Kämpfe zählt der Kern, damit Live-Feed und Overlay dasselbe zeigen
    function ovTick(t) {
      evoNeu(); const n = O.ne || 8, k = lastIdx(EVO, t), L_ = []; for (let i = k; i >= 0 && L_.length < n; i--) { const e = EVO[i]; if (e[1] === 'tp' && O.notp) continue; L_.push(e); }
      const w = 288, rh = 17, h = 27 + L_.length * rh + 3; if (!L_.length) { ghost('tick', w, 120, 'r'); return; }
      put('tick', w, h, 'r', k + '|' + L_.length, () => { card(w, h, 10); kopf('flag', PNL.tick, w); L_.forEach((e, i) => { const y = 34 + i * rh, a = evTeam(e), [ic, s_] = evTx(e); ctx.save(); ctx.globalAlpha = 1 - i / L_.length * 0.45; txt(rest(e[0]), 41, y, F_(500, 10), MUT, 'right'); txt(ic, 54, y, F_(500, 10), INK, 'center'); txt(fitT(s_, F_(600, 10.5), w - 76), 65, y, F_(600, 10.5), a === 0 || a === 1 ? COL[a].l : INK); ctx.restore(); }); });
    }
    function ovSrc(t) {
      const v = srcAt(t), sum = v.map((x) => x[0] + x[1] + x[2]), mx = Math.max(1, ...sum), w = 236, h = 88; if (!sum[0] && !sum[1]) { ghost('src', w, h, 'l'); return; }
      put('src', w, h, 'l', v.join('|'), () => { card(w, h, 10); kopf('flag', PNL.src, w);
        [0, 1].forEach((a) => { const y = 27 + a * 19; txt(fitT((R.al[a] || {}).tag || '?', F_(700, 10.5), 38), 10, y + 7.5, F_(700, 10.5), COL[a].l); let x = 50; v[a].forEach((q, i) => { const b = (w - 60) * q / mx; if (b < 0.5) return; ctx.fillStyle = SRCC[i]; ctx.fillRect(x, y, Math.max(1, b - 1), 14); if (b > 30) txt(fmtS(q), x + b / 2, y + 7.5, F_(700, 9), '#fff', 'center'); x += b; }); });
        let x = 10; SRCN.forEach((s_, i) => { ctx.fillStyle = SRCC[i]; rrect(ctx, x, 70, 8, 8, 2); ctx.fill(); const q = fitT(s_, F_(500, 9.5), 62); txt(q, x + 11, 74.5, F_(500, 9.5), MUT); x += 17 + ctx.measureText(q).width + 6; }); });
    }
    function ovLane(t, alive) {
      const v = cmpAt(t, alive), w = 236, h = 88, N_ = [de ? 'Mitte' : 'Mid', 'TD', 'TC', 'M', 'TB', 'TA'];
      put('lane', w, h, 'l', [v.lane, v.cat].join(), () => { card(w, h, 10); kopf('ppl', PNL.lane, w); const st = (w - 16) / 6;
        N_.forEach((s_, z) => { const x = 8 + z * st, a = v.lane[0][z], b = v.lane[1][z], g = Math.max(1, a + b), bw = st - 6; txt(s_, x + st / 2, 29, F_(500, 9), MUT, 'center'); ctx.fillStyle = 'rgba(148,163,184,.2)'; ctx.fillRect(x + 3, 35, bw, 5); ctx.fillStyle = COL[0].c; ctx.fillRect(x + 3, 35, bw * a / g, 5); ctx.fillStyle = COL[1].c; ctx.fillRect(x + 3 + bw * (1 - b / g), 35, bw * b / g, 5); txt(String(a), x + st / 2 - 4, 49, F_(700, 10.5), COL[0].l, 'right'); txt(':', x + st / 2, 48.5, F_(500, 10), MUT, 'center'); txt(String(b), x + st / 2 + 4, 49, F_(700, 10.5), COL[1].l); });
        ctx.fillStyle = 'rgba(148,163,184,.18)'; ctx.fillRect(9, 60, w - 18, 1); [0, 1].forEach((a) => TICON.slice(0, 4).forEach((ic, i) => { const x = a ? w - 11 - (3 - i) * 27 : 11 + i * 27; txt(ic + v.cat[a][i], x, 75, F_(700, 10.5), COL[a].l, a ? 'right' : 'left'); })); });
    }
    function ovVlf(t) {
      const w = 236, h = 96, k = lastIdx(R.sc, t), sp_ = Math.min(clockEnd, Math.max(3000, t)), X_ = (q) => 9 + (w - 18) * q / sp_, mx = Math.max(500, k >= 0 ? R.sc[k][1] : 0, k >= 0 ? R.sc[k][2] : 0), Y_ = (q) => h - 14 - (h - 42) * q / mx; if (k < 1) { ghost('vlf', w, h, 'l'); return; }
      put('vlf', w, h, 'l', Math.floor(t / 50), () => { card(w, h, 10); kopf('flag', PNL.vlf, w); txt(fmtS(mx), w - 9, 13.5, F_(500, 9.5), MUT, 'right'); ctx.fillStyle = 'rgba(148,163,184,.18)'; ctx.fillRect(9, h - 14, w - 18, 1); if (ph2 && ph2 < sp_) { ctx.fillRect(X_(ph2), 26, 1, h - 40); if (X_(ph2) < w - 74) txt('Phase 2', X_(ph2) + 3, h - 6.5, F_(500, 8.5), MUT); } txt(rest(t), w - 9, h - 6.5, F_(600, 8.5), MUT, 'right');
        for (const a of [1, 0]) { ctx.strokeStyle = COL[a].l; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(X_(0), Y_(0)); const st = Math.max(1, Math.floor(k / 160)); for (let i = 0; i <= k; i += st) ctx.lineTo(X_(R.sc[i][0]), Y_(R.sc[i][1 + a])); ctx.lineTo(X_(t), Y_(R.sc[k][1 + a])); ctx.stroke(); ctx.fillStyle = COL[a].l; ctx.beginPath(); ctx.arc(X_(t), Y_(R.sc[k][1 + a]), 3, 0, Math.PI * 2); ctx.fill(); } });
    }
    function ovFgt(t) {
      const L_ = O.fz ? O.fz.map((q) => [q[0] >= 0 && R.bd[q[0]] ? bldN(q[0]) : de ? 'Im Feld' : 'In the field', q[1], q[2]]) : (R.bm.length ? fightsNow(t) : []).slice(0, 4).map((g) => { let x = 0, y = 0, c = 0; for (const m of g.m) if (m._p) { x += m._p[0]; y += m._p[1]; c++; } return c ? [placeTx(x / c, y / c), g.n[0], g.n[1]] : null; }).filter(Boolean), w = 236, rh = 19, h = 27 + L_.length * rh + 3; if (!L_.length) { ghost('fgt', w, 80, 'r'); return; }
      put('fgt', w, h, 'r', L_.join('|'), () => { card(w, h, 10); kopf('sword', PNL.fgt, w); L_.forEach(([s_, a, b], i) => { const y = 35 + i * rh, g = a + b, bw = w - 18; ctx.fillStyle = COL[0].c + '66'; ctx.fillRect(9, y - 8, bw * a / g, 16); ctx.fillStyle = COL[1].c + '66'; ctx.fillRect(9 + bw * a / g, y - 8, bw * b / g, 16); txt(String(a), 15, y, F_(800, 12), '#fff'); txt(fitT(s_, F_(600, 10.5), w - 80), w / 2, y, F_(600, 10.5), '#fff', 'center'); txt(String(b), w - 15, y, F_(800, 12), '#fff', 'right'); }); });
    }
    // ---- Mini-Karte
    function ovMini(t, alive) {
      S._mini = null; if (!O.mini || cw < 420 || (S.view.k < 1.35 && !S.edit && !OV)) return; const w = 156, h = w * H0 / W0, mx = (gx) => (gx - x0) / W0 * w, my = (gy) => (y1 - gy) / H0 * h;
      const q = put('mini', w, h, 'b', null, () => { ctx.save(); rrect(ctx, 0, 0, w, h, 8); ctx.fillStyle = '#d6c29b'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#9a7748'; for (const P of ROCKS) { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(mx(p[0]), my(p[1])) : ctx.moveTo(mx(p[0]), my(p[1])))); ctx.closePath(); ctx.fill(); }
        for (const m of alive) { if (!m._p || m.rb) continue; ctx.fillStyle = col(m.a).c; ctx.fillRect(mx(m._p[0]) - 1, my(m._p[1]) - 1, 2, 2); } R.bd.forEach((b, i) => { ctx.fillStyle = col(ownerAt(i, t)).c; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(mx(b[1]), my(b[2]), 2.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        if (OV) { ctx.restore(); rrect(ctx, 0, 0, w, h, 8); ctx.strokeStyle = 'rgba(8,11,19,.9)'; ctx.lineWidth = 2; ctx.stroke(); return; }   // kein Ausschnitt-Rahmen: im Spiel gibt es eine eigene Kamera
        const ax = mx(WX_(0)), ay = my(WY_(0)), bx = mx(WX_(cw)), by = my(WY_(chh)); ctx.fillStyle = 'rgba(5,8,15,.28)'; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.rect(ax, ay, bx - ax, by - ay); ctx.fill('evenodd'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(ax, ay, bx - ax, by - ay); ctx.restore(); rrect(ctx, 0, 0, w, h, 8); ctx.strokeStyle = 'rgba(8,11,19,.9)'; ctx.lineWidth = 2; ctx.stroke(); });
      S._mini = [q.x, q.y, q.w, q.h];
    }
    // ---- Banner: gezündete Map-Skills und nützliche Ereignisse (3 Sek. sichtbar, anklicken = hinspringen)
    const placeTx = (x, y) => { if (x == null) return ''; let b = -1, bd = 26; R.bd.forEach((q, i) => { const d = Math.hypot(q[1] - x, q[2] - y); if (d < bd) { bd = d; b = i; } }); if (b >= 0) return bldN(b); if (inBox(x, y)) return de ? 'Mitte' : 'middle'; return 'Lane ' + ZN[laneOf(x, y)]; };
    const medPos = (L_) => { if (!L_.length) return null; const sx = L_.map((p) => p[0]).sort((a, b) => a - b), sy = L_.map((p) => p[1]).sort((a, b) => a - b); return [sx[sx.length >> 1], sy[sy.length >> 1]]; };
    function buildNotes() {
      const N = [], tg = (a) => (R.al[a] || {}).tag || '?', sc_ = (t) => { const s = scoreAt(t); return fmtN(s[0]) + ' : ' + fmtN(s[1]); };
      for (const u of R.as) { const own = u[6] === 'own', hits = u[7].length, P_ = u[7].map((i) => mPos(R.m[i], u[0])).filter(Boolean), q = u[4] != null ? [u[4], u[5]] : medPos(P_), city = u[3] >= 0 ? cityAt(u[3], u[0]) : null, pt = u[2] === 53 ? placeTx(u[4], u[5]) : u[2] === 54 || u[2] === 49 || u[6] === 'own' || u[6] === 'foe' || u[6] === 'any' ? (q ? placeTx(q[0], q[1]) : '') : ''; const at = q || city;
        N.push({ t: u[0], a: u[1], ty: 'sk', sk: u[2], w: u[2] === 53 ? 22 : 74, ti: skillName(u[2]), su: [u[3] >= 0 ? plName(u[3]) : tg(u[1]), pt].filter(Boolean).join(' · '), hit: hits ? (own ? hits + '/30' : (u[6] === 'near' ? '≈' : '') + hits) : u[6] === 'team' ? (de ? 'Team' : 'team') : '', hl: hits ? (own || u[6] === 'any' ? (de ? 'Märsche' : 'marches') : (de ? 'Gegner' : 'enemies')) : '', x: at && u[4] != null ? at[0] : null, y: at && u[4] != null ? at[1] : null, ms: u[7], u }); }
      for (const b of BIG) N.push({ t: b.t, a: b.a, ty: b.ty, gi: b.gi, w: b.w, ti: b.tx, su: b.su || (b.ty === 'big' ? sc_(b.t) : b.x != null ? placeTx(b.x, b.y) : ''), x: b.x, y: b.y });
      for (const r of R.ry) if (r[4] >= 0 && BLD[R.bd[r[4]][0]] && BLD[R.bd[r[4]][0]][2] >= 80) N.push({ t: r[0], a: r[3], ty: 'ral', gi: 'ral', w: 46, ti: `Rally ${de ? 'auf' : 'on'} ${bldN(r[4])}`, su: `${plName(r[2])} · ${de ? 'startet in 60 Sek.' : 'starts in 60 s'}`, x: r[8], y: r[9] });
      // Energie-Leiste voll
      [0, 1].forEach((a) => { const e = R.en[a]; let last = -9999; for (let i = 0; i < e.length; i += 3) if (e[i + 1] >= 199.9 && e[i] - last > 600 && e[i] < tEndM - 300) { last = e[i]; N.push({ t: e[i], a, ty: 'en', gi: 'bolt', w: 40, ti: `${tg(a)}: ${de ? 'Energie ist voll' : 'energy is full'}`, su: de ? 'Ohne Skill verfällt sie ab jetzt' : 'It is wasted until a skill is used', x: null, y: null }); } });
      // Garnison eines wichtigen Gebäudes fast leer
      R.gd.forEach((G, bi) => { const v = BLD[R.bd[bi][0]] ? BLD[R.bd[bi][0]][2] : 0; if (v < 80) return; let hi = 0, ow = -2, last = -9999; for (const g of G) { const o = ownerAt(bi, g[0]), s = g[1].reduce((z, x) => z + x[3], 0); if (o !== ow) { ow = o; hi = 0; } hi = Math.max(hi, s); if (o >= 0 && hi >= 3e5 && s > 0 && s < 1e5 && g[0] - last > 1800) { last = g[0]; hi = 0; N.push({ t: g[0], a: o, ty: 'gar', gi: 'shield', w: 52, ti: `${bldN(bi)}: ${de ? 'Garnison fast leer' : 'garrison almost empty'}`, su: `${tg(o)} · ${de ? 'nur noch' : 'only'} ${fmtS(s)} ${de ? 'Truppen' : 'troops'}`, x: R.bd[bi][1], y: R.bd[bi][2] }); } } });
      // Marsch läuft mit vielen Truppen nach Hause, obwohl er gekämpft hat
      { const L_ = [], mn = O.hmin || 1e5; for (const m of R.m) { if (m.d || m.rb || m.mem || !m.o || !m.o.length || m.e > tEndM - 600 || !m.dg || m.dg[0] + m.dg[1] < 1e5) continue; const c = cityAt(m.p, m.e); if (!c) continue; const toC = (o) => o.length > 6 && Math.hypot(o[o.length - 2] - c[0], o[o.length - 1] - c[1]) < 9; let k = m.o.length - 1; if (!toC(m.o[k])) continue; while (k > 0 && toC(m.o[k - 1])) k--; const o = m.o[k], tr = trAt(m.tr, o[0]); if (tr < mn || tr > m.mx * 0.97 || Math.hypot(o[2] - c[0], o[3] - c[1]) < 14) continue; L_.push([o[0], m, tr, o[2], o[3]]); }
        L_.sort((a, b) => a[0] - b[0]); const last = new Map(); for (const [t, m, tr, x, y] of L_) { const p = last.get(m.p); if (p && t - p.t < 80) { p.n++; p.tr = Math.max(p.tr, tr); p.ti = `${plName(m.p)}: ${p.n} ${de ? 'Märsche laufen nach Hause' : 'marches walk home'}`; p.su = `${de ? 'noch bis' : 'up to'} ${fmtS(p.tr)} ${de ? 'Truppen' : 'troops'} · ${placeTx(x, y)}`; continue; }
          const q = { t, a: m.a, pl: m.p, ty: 'home', gi: 'home', w: 30, n: 1, tr, m, ti: `${plName(m.p)} ${de ? 'läuft nach Hause' : 'walks home'}`, su: `${de ? 'noch' : 'still'} ${fmtS(tr)} ${de ? 'Truppen' : 'troops'} (${Math.round(100 * tr / m.mx)} %) · ${placeTx(x, y)}`, x, y }; last.set(m.p, q); N.push(q); } }
      // Marsch steht herum (erst wenn die Auswertung fertig ist)
      if (idleSeg) { const L_ = [], mn = (O.afkm || 1) * 600; for (const [m, segs] of idleSeg) for (const [a, b] of segs) { if (b - a < mn || a + mn > tEndM - 300 || m.rb) continue; const p = mPos(m, a + mn), tr = trAt(m.tr, a + mn); if (!p || tr < 5e4 || GATE.some((g) => Math.hypot(p[0] - g.c[0], p[1] - g.c[1]) < g.r)) continue; L_.push([a + mn, m, tr, p]); }
        L_.sort((a, b) => a[0] - b[0]); const last = new Map(), mi = O.afkm || 1; for (const [t, m, tr, p] of L_) { const q0 = last.get(m.p); if (q0 && t - q0.t < 80) { q0.n++; q0.ti = `${plName(m.p)}: ${q0.n} ${de ? `Märsche stehen seit ${mi} Min. AFK` : `marches AFK for ${mi} min`}`; continue; } const q = { t, a: m.a, pl: m.p, ty: 'afk', gi: 'zzz', w: 28, n: 1, m, ti: `${plName(m.p)}: ${de ? `Marsch steht seit ${mi} Min. AFK` : `march AFK for ${mi} min`}`, su: `${fmtS(tr)} ${de ? 'Truppen' : 'troops'} · ${placeTx(p[0], p[1])}`, x: p[0], y: p[1] }; last.set(m.p, q); N.push(q); } }
      // Neue Welle, große Lieferungen, zu spät daheim
      for (const w of WAV) if (w.n[0] + w.n[1] + w.n[2]) N.push({ t: w.t, a: -1, ty: 'wav', gi: 'leaf', w: 34, ti: `${de ? 'Neue Welle' : 'New wave'}: ${[3, 2, 1].filter((l) => w.n[l - 1]).map((l) => `${w.n[l - 1]}× ${de ? 'Stufe' : 'level'} ${l}`).join(' · ')}`, su: [w.n[2] ? `${de ? 'Stufe 3' : 'Level 3'}: ${w.s[0][2]} ${de ? 'bei' : 'near'} ${tg(0)}, ${w.s[1][2]} ${de ? 'bei' : 'near'} ${tg(1)}` : '', w.blk.length ? `${w.blk.length} ${de ? (w.blk.length > 1 ? 'Plätze' : 'Platz') + ' durch Märsche blockiert' : (w.blk.length > 1 ? 'spots' : 'spot') + ' blocked by marches'}` : ''].filter(Boolean).join(' · '), x: null, y: null });
      for (const x of trips()) if (x.te != null && !x.late && x.est >= 250) { const c = cityAt(x.p, x.te); N.push({ t: x.te, a: x.a, ty: 'prv', gi: 'leaf', w: 36, ti: `${plName(x.p)} ${de ? 'liefert' : 'delivers'} +${fmtN(x.est)} ${de ? 'Punkte' : 'points'}`, su: `${fmtN(x.amt)} ${de ? 'Proviant aus' : 'provisions from'} ${x.L.length} ${de ? (x.L.length > 1 ? 'Feldern' : 'Feld') : (x.L.length > 1 ? 'fields' : 'field')}${x.dead ? (de ? ' · trotz Niederlage' : ' · despite defeat') : ''}`, x: c ? c[0] : null, y: c ? c[1] : null }); }
      [0, 1].forEach((a) => { const L_ = trips().filter((x) => x.a === a && x.late); if (!L_.length || tEndM < 34000) return; const p = L_.reduce((z, x) => z + x.est, 0); if (p < 20) return; N.push({ t: tEndM - 900, a, ty: 'prv', gi: 'leaf', w: 50, ti: `${tg(a)}: ${L_.length} ${de ? (L_.length > 1 ? 'Sammler kommen' : 'Sammler kommt') + ' zu spät heim' : (L_.length > 1 ? 'gatherers get' : 'gatherer gets') + ' home too late'}`, su: `${de ? 'etwa' : 'about'} ${fmtN(p)} ${de ? 'Punkte verfallen' : 'points are lost'} · ${[...new Set(L_.map((x) => plName(x.p)))].slice(0, 3).join(', ')}`, x: null, y: null }); });
      return N.sort((a, b) => a.t - b.t);
    }
    let NOTES = [];
    const nWin = () => 32 * (S.spd || 1);   // 3 echte Sekunden, egal wie schnell das Replay läuft
    const noteOn = (n) => { if (n.ty === 'sk') return O.skb && !(n.sk === 53 && !O.b_53) && (S.team < 0 || n.a === S.team); if (!O.ban || O['b_' + n.ty] === false) return false; if (S.team >= 0 && n.a >= 0 && n.a !== S.team) return false; if (n.ty === 'afk' || n.ty === 'home') { if (S.pl >= 0) return n.pl === S.pl; return !(O.b_own && ourAi >= 0 && n.a !== ourAi); } return true; };
    let SLOT = [];
    function ovBanner(t) {
      const max = OV && O.nb ? O.nb : cw < 760 || chh < 420 ? 2 : 3, w = Math.min(430, (cw - 16) / (O.osz || 1)), rh = 50, win = nWin();
      SLOT = SLOT.slice(0, max); for (let i = 0; i < SLOT.length; i++) { const s = SLOT[i]; if (s && ((s.t > t || t - s.t >= win) && S.hov !== s || !noteOn(s) || s.t > t + 1 || t - s.t > win + 600)) SLOT[i] = null; }
      for (let i = lastIdx(NOTES, t, 't'); i >= 0 && t - NOTES[i].t < win; i--) { const n = NOTES[i]; if (SLOT.includes(n) || !noteOn(n)) continue; let k = -1; for (let j = 0; j < max; j++) if (!SLOT[j]) { k = j; break; } if (k < 0) { for (let j = 0; j < max; j++) if (SLOT[j] !== S.hov && n.w > SLOT[j].w + 8 && (k < 0 || SLOT[j].w < SLOT[k].w)) k = j; } if (k >= 0) { SLOT[k] = n; } }
      const any = SLOT.some(Boolean); if (!any) { if (S.edit) { ghost('ban', w, rh - 6, 't'); } return; }
      const p = put('ban', w, max * rh, 't', null, null);
      SLOT.forEach((n, i) => { if (!n) return; const age = (t - n.t) / win; if (age < 0.12 || age > 0.84) S._leb = true; const a = S.hov === n ? 1 : Math.max(0.05, Math.min(1, age * 9 + 0.15, (1 - age) * 7)), up = POS().ban && POS().ban[1] > 0.6, y = p.y + (up ? max - 1 - i : i) * rh * p.k; ctx.font = F_(800, 14); const tw = ctx.measureText(n.ti).width; ctx.font = F_(500, 11.5); const sw_ = ctx.measureText(n.su || '').width; let hw = 0; if (n.hit) { ctx.font = F_(800, 17); hw = Math.max(ctx.measureText(n.hit).width, 34) + 20; } const W_ = Math.min(w, Math.max(210, Math.max(tw, sw_) + 62 + hw + (n.x != null ? 16 : 6))), x = p.x + (w - W_) / 2 * p.k; ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - Math.min(1, age * 9 + 0.15)) * -10);
        pane('ban' + i, [n.t, n.ti, n.su, n.hit, S.hov === n].join('|'), W_, rh - 6, p.k, x, y, () => { const h = rh - 6, c = n.a === 0 || n.a === 1 ? COL[n.a] : { c: '#a16207', d: '#451a03', l: '#fde68a' }; card(W_, h, 11); ctx.save(); rrect(ctx, 1, 1, W_ - 2, h - 2, 10); ctx.clip(); const g = ctx.createLinearGradient(0, 0, W_, 0); g.addColorStop(0, c.c + 'd0'); g.addColorStop(0.55, c.d + '90'); g.addColorStop(1, c.d + '20'); ctx.fillStyle = g; ctx.fillRect(0, 0, W_, h); ctx.restore(); rrect(ctx, 0.8, 0.8, W_ - 1.6, h - 1.6, 11); ctx.strokeStyle = S.hov === n ? '#fff' : n.ty === 'sk' ? (SKG[n.sk] || SKG[0])[2] : c.l + 'a0'; ctx.lineWidth = S.hov === n ? 2 : 1.4; ctx.stroke();
          if (n.ty === 'sk') medal0(n.sk, 25, h / 2, 16, n.a); else { ctx.fillStyle = 'rgba(5,8,15,.6)'; ctx.beginPath(); ctx.arc(25, h / 2, 15, 0, Math.PI * 2); ctx.fill(); if (n.ty === 'ral' || n.gi === 'ral') { triPath(25, h / 2 + 1, 9); ctx.fillStyle = (RCOL[n.a] || RCOL[0]).c; ctx.fill(); ctx.strokeStyle = LILA; ctx.lineWidth = 2.4; ctx.stroke(); } else gly(n.gi || 'flag', 25, h / 2, 18, n.ty === 'afk' ? '#fbbf24' : n.ty === 'home' ? '#fdba74' : n.ty === 'gar' ? '#fca5a5' : '#fff'); }
          const mw = W_ - 54 - hw - (n.x != null ? 16 : 6); txt(fitT(n.ti, F_(800, 14), mw), 48, n.su ? 15.5 : h / 2 + 0.5, F_(800, 14), '#fff'); if (n.su) txt(fitT(n.su, F_(500, 11.5), mw), 48, 31, F_(500, 11.5), '#dbe4f0');
          if (n.hit) { const x_ = W_ - (n.x != null ? 18 : 8) - hw / 2; txt(n.hit, x_, n.hl ? 17 : h / 2 + 0.5, F_(800, n.hl ? 17 : 12), GOLD, 'center'); if (n.hl) txt(n.hl, x_, 33, F_(600, 9.5), '#e2e8f0', 'center'); } if (n.x != null) gly('chev', W_ - 12, h / 2, 12, 'rgba(255,255,255,.8)'); });
        ctx.restore(); hitBox(x, y, W_ * p.k, (rh - 6) * p.k, () => jumpTo(n), n.x != null ? (de ? 'Klick: hinspringen' : 'Click: jump there') : n.u ? (de ? 'Klick: betroffene Märsche zeigen' : 'Click: show the affected marches') : ''); S._hit[S._hit.length - 1].n = n; });
    }
    // Weiche Kamerafahrt zu einem Punkt
    function glide(x, y, k) { S.dir = false; S.follow = null; S.go = { x0: WX_(cxM()), y0: WY_(chh / 2), k0: S.view.k, x, y, k: Math.max(S.view.k, k || 2.6), t: nowMs() }; press(); flashAt(x, y); draw(0); }
    function goStep() { const g = S.go; if (!g) return; const f = Math.min(1, (nowMs() - g.t) / 480), e = f < 0.5 ? 2 * f * f : 1 - (2 - 2 * f) * (2 - 2 * f) / 2; S.view.k = g.k0 + (g.k - g.k0) * e; const cx = g.x0 + (g.x - g.x0) * e, cy = g.y0 + (g.y - g.y0) * e; fitView(); S.view.x += cxM() - X(cx); S.view.y += chh / 2 - Y(cy); fitView(); if (f >= 1) { S.go = null; cv.style.touchAction = 'none'; } }
    function jumpTo(n) {
      if (n.u && n.u[4] == null) { hiSk(n.u); return; }
      let p = n.x != null ? [n.x, n.y] : null; if (n.ms && n.ms.length && n.sk !== 49) { const q = medPos(n.ms.map((i) => R.m[i]).filter((m) => live(m, S.t)).map((m) => m._p)); if (q) p = q; } if (n.m) { S.sel = { m: n.m }; S.lastSel = '#'; if (live(n.m, S.t)) p = n.m._p; } if (!p) return;
      if (n.ms && n.ms.length) S.hi = { s: new Set(n.ms.map((i) => R.m[i])), u: nowMs() + 5000 }; glide(p[0], p[1], n.ms && n.ms.length > 8 ? 2 : 2.8);
    }
    const hitOv = (px, py) => { const L_ = S._hit || []; for (let i = L_.length - 1; i >= 0; i--) { const h = L_[i]; if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h; } return null; };
    // ---- Anzeigen verschieben: Rahmen, Griff unten rechts = Größe, ✕ = ausblenden
    const PKEY = { ban: ['ban', 'skb'] };
    function drawEdit() {
      ctx.save(); ctx.textBaseline = 'middle'; for (const p of S._pan) { ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6; ctx.strokeStyle = GOLD; ctx.strokeRect(p.x - 1, p.y - 1, p.w + 2, p.h + 2); ctx.setLineDash([]); const s = PNL[p.id] || p.id; ctx.font = F_(700, 10.5); const w = ctx.measureText(s).width + 12, y = p.y < 18 ? p.y : p.y - 16; ctx.fillStyle = '#f5c542'; rrect(ctx, p.x - 1, y, w, 15, 3); ctx.fill(); txt(s, p.x + 5, y + 8, F_(700, 10.5), '#07090f');
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(p.x + p.w, p.y, 9, 0, Math.PI * 2); ctx.fill(); txt('✕', p.x + p.w, p.y + 0.5, F_(800, 11), '#fff', 'center'); ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(p.x + p.w, p.y + p.h, 9, 0, Math.PI * 2); ctx.fill(); txt('⤡', p.x + p.w, p.y + p.h + 0.5, F_(800, 11), '#07090f', 'center'); } ctx.restore();
    }
    const panAt = (px, py) => { const L_ = S._pan || []; for (let i = L_.length - 1; i >= 0; i--) { const p = L_[i]; if (Math.hypot(px - p.x - p.w, py - p.y) < 13) return [p, 'x']; if (Math.hypot(px - p.x - p.w, py - p.y - p.h) < 13) return [p, 'sz']; } for (let i = L_.length - 1; i >= 0; i--) { const p = L_[i]; if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) return [p, 'mv']; } return null; };
    const setPos = (id, x, y, s, W, H) => { const c = (v) => Math.max(0, Math.min(1, v)), w_ = cw; O.pos = Object.assign({}, POS(), { [id]: [+c((x - 5) / Math.max(1, w_ - 10 - W)).toFixed(4), +c((y - 5) / Math.max(1, chh - 10 - H)).toFixed(4), +Math.max(0.5, Math.min(2.5, s)).toFixed(3)] }); };
    function editMode(on) { S.edit = !!on; if (on) menu(false); const b = $('[data-alv-editbar]'); b.classList.toggle('hidden', !on); cv.style.touchAction = on ? 'none' : S.view.k > 1.01 || S.kino ? 'none' : 'pan-y'; cv.style.cursor = ''; if (!on) saveO(); press(); draw(0); }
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
    const PRE = {
      kino: { l: '🍿 Kino', o: { gth: false, dbf: false, bfc: true, enb: true, sbar: false, hpb: false, asm: true, rgb: false, ob: true, kf: true, race: true, beam: true, ral: true, pin: true, mini: true, ban: true, skb: true, bl: false, ryl: false, arkb: false, nm: false, arr: true, rs: true, heat: true, hm: false, tr: false, ln: 'all', mar: true, tp: true } },
      ana: { l: de ? '🔎 Analyse' : '🔎 Analysis', o: { gth: true, wpre: true, dbf: true, bfc: true, enb: true, sbar: true, hpb: true, asm: true, rgb: true, ob: true, kf: true, race: false, beam: true, ral: true, pin: true, mini: true, ban: true, skb: true, bl: true, ryl: true, arkb: true, nm: true, arr: true, rs: true, heat: true, hm: false, tr: false, ln: 'all', mar: true, tp: true, idle: true } },
      bld: { l: de ? '🏛 Gebäude & Rallys' : '🏛 Buildings & rallies', o: { gth: false, dbf: false, bfc: false, enb: false, sbar: false, hpb: false, asm: false, rgb: false, ob: true, kf: false, race: false, beam: false, ral: true, pin: false, mini: false, ban: true, skb: false, bl: true, ryl: true, arkb: true, nm: false, arr: true, rs: false, heat: false, hm: false, tr: false, ln: 'off', mar: true, tp: false } },
      clean: { l: de ? '🧹 Aufgeräumt' : '🧹 Clean', o: { gth: false, wpre: false, dbf: false, bfc: false, enb: false, sbar: false, hpb: false, asm: false, rgb: false, ob: true, kf: false, race: false, beam: false, ral: true, pin: false, mini: false, ban: false, skb: false, bl: false, ryl: false, arkb: false, nm: false, arr: false, rs: false, heat: true, hm: false, tr: false, ln: 'off', mar: true, tp: false, idle: false } },
      ark: { l: de ? '✨ Ark-Skills' : '✨ Ark skills', o: { gth: false, dbf: false, bfc: true, enb: true, sbar: true, hpb: false, asm: true, rgb: false, ob: true, kf: false, race: false, beam: false, ral: true, pin: false, mini: true, ban: false, skb: true, b_53: true, bl: false, ryl: false, arkb: true, nm: false, arr: false, rs: false, heat: true, hm: false, tr: false, ln: 'off', mar: true, tp: true, idle: false } },
      gat: { l: de ? '🌾 Sammeln' : '🌾 Gathering', o: { dbf: false, bfc: false, gth: true, wpre: true, b_wav: true, b_prv: true, enb: false, sbar: false, hpb: false, asm: false, rgb: false, ob: true, kf: false, race: false, beam: false, ral: false, pin: false, mini: false, ban: true, skb: false, bl: false, ryl: false, arkb: false, nm: true, arr: true, rs: true, heat: false, hm: false, tr: false, ln: 'all', mar: true, tp: false, idle: false } },
      all: { l: de ? '🌟 Alles an' : '🌟 Everything', o: { gth: true, wpre: true, b_wav: true, b_prv: true, dbf: true, bfc: true, b_bld: true, b_ark: true, b_ral: true, b_big: true, b_afk: true, b_home: true, b_en: true, b_gar: true, b_53: true, enb: true, sbar: true, hpb: true, asm: true, rgb: true, ob: true, kf: true, race: true, beam: true, ral: true, pin: true, mini: true, ban: true, skb: true, bl: true, ryl: true, arkb: true, nm: true, arr: true, rs: true, heat: true, tr: true, ln: 'all', mar: true, tp: true, idle: true } },
    };
    const PSK = 'aoo_live_presets', loadPs = () => { try { const x = JSON.parse(localStorage.getItem(PSK) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }, savePs = (L_) => { try { localStorage.setItem(PSK, JSON.stringify(L_)); } catch (e) { /* egal */ } };
    function menuHtml() {
      const h = (x) => `<div class="text-[10px] uppercase tracking-wide text-gold-300/80 mt-3 mb-1">${x}</div>`, s_ = (k, L_) => `<span class="alv-seg flex-wrap">${L_.map(([v, l]) => `<button type="button" data-alv-set="${k}:${v}" class="alv-chip">${l}</button>`).join('')}</span>`, w = (x) => `<div class="flex flex-wrap items-center gap-1.5">${x}</div>`, g2 = (x) => `<div class="alv-g2 grid grid-cols-1 sm:grid-cols-2 gap-1">${x}</div>`, ko = (x) => `<div class="alv-onlykino">${x}</div>`;
      const ic = (k, c) => (typeof k === 'number' ? skSvg(k, 15) : GLY[k] ? svgOf(GLY[k], 15, c || '#9fb0c8') : `<span style="width:15px;text-align:center;flex:none">${k}</span>`), t_ = (k, i, l, c) => `<button type="button" data-alv-o="${k}" class="alv-tg">${ic(i, c)}<span>${l}</span></button>`, tri = `<svg width="15" height="15" viewBox="0 0 24 24" style="flex:none"><path d="M12 3 22 20.500H2z" fill="${RCOL[0].c}" stroke="${LILA}" stroke-width="3" stroke-linejoin="round"/></svg>`, tR = (k, l) => `<button type="button" data-alv-o="${k}" class="alv-tg">${tri}<span>${l}</span></button>`;
      const o1 = (k, x) => `<div class="alv-tw">${x}<button type="button" data-alv-only1="${k}" aria-pressed="false" class="alv-on1" title="${de ? 'Nur das anzeigen. Nochmal klicken holt die alte Auswahl zurück.' : 'Show only this. Click again for the old selection.'}">${de ? 'nur' : 'only'}</button></div>`, tO = (k, i, l, c) => o1(k, t_(k, i, l, c)), tQ = (k, l) => o1(k, tR(k, l));
      const own = loadPs();
      return `<div class="flex items-center justify-between gap-2 sticky top-0 -mt-[10px] pt-[10px] pb-1.5 z-10" style="background:#07090f"><b class="text-gold-300 text-sm">${de ? 'Ich will sehen …' : 'Show me …'}</b><span class="flex gap-1"><button type="button" data-alv-edit class="alv-go px-2 py-1 rounded-md border">✥ ${de ? 'Verschieben & Größe' : 'Move & resize'}</button><button type="button" data-alv-menubtn class="px-2 py-1 rounded-md border border-ink-600" aria-label="${de ? 'Menü schließen' : 'Close menu'}">✕</button></span></div>
        ${h(de ? 'Fertige Auswahl' : 'Presets')}${w(Object.keys(PRE).map((k) => `<button type="button" data-alv-pre="${k}" class="px-2 py-1 rounded-md border border-gold-500/60 text-gold-300 hover:bg-gold-500/10">${PRE[k].l}</button>`).join(''))}
        <div class="mt-1.5">${w(own.map((p, i) => `<span class="alv-seg"><button type="button" data-alv-prel="${i}">💾 ${esc(p.n)}</button><button type="button" data-alv-predel="${i}" aria-label="${de ? 'löschen' : 'delete'}">✕</button></span>`).join('') + `<button type="button" data-alv-presave class="px-2 py-1 rounded-md border border-ink-600">+ ${de ? 'Diese Auswahl speichern' : 'Save this selection'}</button>`)}</div>
        ${h(de ? 'Anzeigen am Rand' : 'Panels')}${g2(tO('ob', 'flag', PNL.ob) + tO('enb', 'bolt', PNL.enb, '#facc15') + tO('sbar', 109, de ? 'Skill-Leiste (was ist bereit?)' : 'Skill bar (what is ready?)') + tO('bl', 'bld', de ? 'Gebäude-Leiste' : 'Building bar') + tQ('ryl', PNL.ryl) + tO('arkb', 'ark', PNL.arkb, '#facc15') + tO('kf', 'kill', PNL.kf) + tO('race', 'swap', PNL.race) + tO('mini', 'pin', PNL.mini) + tO('gth', 'leaf', PNL.gth, '#86efac'))}
        ${h(de ? 'Banner oben (anklicken = hinspringen)' : 'Banners on top (click = jump there)')}${g2(tO('skb', 52, de ? 'Gezündete Map-Skills' : 'Map skills used') + tO('b_53', 53, de ? '… auch Verborgener Wachposten' : '… Hidden Sentry too') + tO('ban', 'flag', de ? 'Ereignisse (alle an/aus)' : 'Events (all on/off)') + tO('b_bld', 'bld', de ? 'Gebäude erobert' : 'Building captured') + tO('b_ark', 'ark', de ? 'Arche geholt / abgeliefert' : 'Ark taken / delivered', '#facc15') + tQ('b_ral', de ? 'Rally auf wichtiges Gebäude' : 'Rally on key building') + tO('b_gar', 'shield', de ? 'Garnison fast leer' : 'Garrison almost empty', '#fca5a5') + tO('b_en', 'bolt', de ? 'Energie ist voll' : 'Energy is full', '#facc15') + tO('b_afk', 'zzz', de ? 'Marsch steht AFK' : 'March is AFK', '#fbbf24') + tO('b_home', 'home', de ? 'Mit vielen Truppen nach Hause' : 'Walks home with many troops', '#fdba74') + tO('b_big', 'boom', de ? 'Führungswechsel, große Kämpfe' : 'Lead changes, big fights') + tO('b_wav', 'leaf', de ? 'Neue Ressourcen-Welle' : 'New resource wave', '#86efac') + tO('b_prv', 'leaf', de ? 'Große Lieferung, zu spät daheim' : 'Big delivery, home too late', '#fde68a') + (ourAi >= 0 ? tO('b_own', 'ppl', de ? 'AFK und nach Hause nur von uns' : 'AFK and home: our team only') : ''))}
        <div class="mt-1.5 space-y-1.5">${w(`<span class="text-slate-400 w-28">${de ? 'AFK ab' : 'AFK after'}</span>` + s_('afkm', [[1, '1 Min.'], [2, '2 Min.'], [3, '3 Min.']]))}${w(`<span class="text-slate-400 w-28">${de ? 'Nach Hause ab' : 'Walks home from'}</span>` + s_('hmin', [[50000, '50k'], [100000, '100k'], [150000, '150k'], [200000, '200k']]))}</div>
        <div class="alv-nokino text-slate-400 mt-3">${de ? 'Märsche, Kämpfe, Karte und Sammeln stellst du unter „🗺 Linien & Karte“ ein.' : 'Marches, fights, map and gathering are set under “🗺 Lines & map”.'}</div>
        ${ko(`${h(de ? 'An den Märschen' : 'On the marches')}${g2(t_('mar', 'sword', de ? 'Märsche' : 'Marches') + t_('nm', 'ppl', de ? 'Namen' : 'Names') + tR('ral', de ? 'Rallys hervorheben' : 'Highlight rallies') + t_('rgb', 'bolt', de ? 'Wut-Balken (Skill lädt)' : 'Rage bars (skill charging)', '#facc15') + t_('hpb', 'shield', de ? 'Truppen-Balken' : 'Troop bars', '#4ade80') + t_('asm', 54, de ? 'Skill-Treffer' : 'Skill hits') + t_('dbf', 'slow', de ? 'Debuffs (bei Zoom)' : 'Debuffs (when zoomed)', '#fca5a5') + t_('beam', 'sword', de ? 'Angriffs-Linien' : 'Attack lines') + t_('pin', 'swap', de ? 'Eingekesselt' : 'Surrounded') + t_('idle', 'zzz', de ? 'Untätig' : 'Idle') + t_('arr', 'chev', de ? 'Pfeile am Ziel' : 'Target arrows') + t_('tr', 'swap', de ? 'Spur 30 s' : 'Trail 30 s'))}
        <div class="mt-1.5">${w(`<span class="text-slate-400 w-28">${de ? 'Laufwege' : 'Paths'}</span>` + s_('ln', [['all', de ? 'Alle' : 'All'], ['0', esc((R.al[0] || {}).tag || 'A')], ['1', esc((R.al[1] || {}).tag || 'B')], ['off', de ? 'Aus' : 'Off']]))}</div>`)}
        ${ko(`${h(de ? 'Karte' : 'Map')}${g2(t_('wall', 'shield', de ? 'Felsen und Startbereiche' : 'Rocks and start areas') + t_('mid', 'pin', de ? 'Mitte-Kasten' : 'Middle box') + t_('rs', 'leaf', de ? 'Ressourcen' : 'Resources', '#86efac') + t_('wpre', 'leaf', de ? 'Nächste Welle vorher zeigen' : 'Preview the next wave', '#86efac') + t_('tp', 54, 'Teleports') + t_('heat', 'boom', de ? 'Kämpfe' : 'Fights') + t_('bfc', 'sword', de ? 'Zähler: Märsche im großen Kampf' : 'Counter: marches in big fights', '#fde68a') + t_('hm', 'boom', 'Heatmap') + (plan ? t_('plan', 'flag', de ? 'Plan-Lanes' : 'Plan lanes') : ''))}`)}
        ${ko(`${h(de ? 'Nur zeigen' : 'Show only')}<div class="flex gap-1"><select data-alv-team class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1">${tmOpt}</select><select data-alv-pl class="flex-1 min-w-0 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1">${plOpt}</select></div>`)}
        ${h(de ? 'Aussehen' : 'Look')}<div class="space-y-1.5">${w(`<span class="text-slate-400 w-28">${de ? 'Alle Anzeigen' : 'All panels'}</span>` + s_('osz', [[0.8, de ? 'klein' : 'small'], [1, 'normal'], [1.25, de ? 'groß' : 'large'], [1.6, de ? 'riesig' : 'huge']]))}${w(`<span class="text-slate-400 w-28">${de ? 'Hintergrund' : 'Background'}</span>` + s_('oal', [[0.45, de ? 'durchsichtig' : 'see-through'], [0.84, 'normal'], [1, de ? 'deckend' : 'solid']]))}${w(`<span class="text-slate-400 w-28">${de ? 'Märsche' : 'Marches'}</span>` + s_('msz', [[0.75, de ? 'klein' : 'small'], [1, 'normal'], [1.35, de ? 'groß' : 'large'], [1.7, de ? 'riesig' : 'huge']]))}${w(`<span class="text-slate-400 w-28">${de ? 'Bildqualität' : 'Quality'}</span>` + s_('q', [['auto', 'Auto'], ['hi', de ? 'scharf' : 'sharp'], ['lo', de ? 'schnell' : 'fast']]))}</div>
        <div class="mt-1.5">${g2(t_('flip', 'swap', de ? 'Seiten tauschen' : 'Swap sides') + t_('ah', 'chev', de ? 'Leiste unten ausblenden' : 'Auto-hide bottom bar'))}</div>
        <div class="mt-2">${w(`<button type="button" data-alv-dir class="alv-onlykino alv-chip px-2 py-1 rounded-md border border-ink-600">🎬 ${de ? 'Regie-Kamera' : 'Director'}</button><button type="button" data-alv-voice class="alv-onlykino alv-chip px-2 py-1 rounded-md border border-ink-600">🔊 ${de ? 'Kommentator' : 'Commentator'}</button><button type="button" data-alv-posreset class="px-2 py-1 rounded-md border border-ink-600">↺ ${de ? 'Plätze zurücksetzen' : 'Reset positions'}</button>`)}</div>
        <div class="text-[10px] text-slate-500 mt-2">${de ? 'Vollbild und normale Ansicht merken sich ihre Auswahl getrennt.' : 'Fullscreen and normal view remember their own selection.'}</div>`;
    }
    let menuDone = false; const menuNew = () => { const m = $('[data-alv-menu]'), y = m.scrollTop; m.innerHTML = menuHtml(); m.scrollTop = y; press(); };
    function menu(on) { const m = $('[data-alv-menu]'); if (!menuDone) { menuDone = true; m.innerHTML = menuHtml(); } const sl = $(S.kino ? '.alv-mapwrap' : '[data-alv-mslot]'); if (m.parentNode !== sl && !(wideOn() && !S.kino)) sl.appendChild(m); S.menu = on == null ? !S.menu : on; m.classList.toggle('hidden', !S.menu); if (!S.kino && !OV) { UI.m = S.menu ? 1 : 0; lsSet('aoo_live_ui', UI); } press(); slotM(); }
    // Ganze Breite: „Linien & Karte“ und „Overlay“ klappen links neben der Karte auf, sonst stehen sie wie gewohnt darüber
    function slotM() {
      if (OV) return; const w = wideOn() && !S.kino, lp = $('[data-alv-lp]'), ln = $('[data-alv-lines]'), mn = $('[data-alv-menu]'), ms = $('[data-alv-mslot]'), op = w && !!(UI.l || S.menu);
      if (w) { if (ln.parentNode !== lp) lp.append(ln); if (mn.parentNode !== lp) lp.append(mn); } else { if (ln.parentNode === lp) ms.before(ln); if (mn.parentNode === lp) (S.kino ? $('.alv-mapwrap') : ms).append(mn); }
      if (op) { const H = $('.alv-mapwrap').getBoundingClientRect().height || window.innerHeight - 158, fr = document.documentElement.clientWidth - 20 - 384 - 40 - H * W0 / H0; host.style.setProperty('--alvlp', Math.round(Math.max(window.innerWidth < 1400 ? 270 : 330, Math.min(560, fr))) + 'px'); }
      lp.classList.toggle('hidden', !op); host.classList.toggle('alv-lpo', op); fit(); draw(0);
    }
    // Alle Anzeigen auf der Karte mit einem Klick aus- und wieder einblenden
    const hpOff = () => !!O.hp && !OV && !S.edit && !S.film && !S.rec;
    function togHp() { O.hp = !O.hp; saveO(); press(); draw(0); }
    function drawer(k) { S[k] = !S[k]; const DC = { dr: 'alv-dr', ds: 'alv-ds', dt: 'alv-dt' }; if (S[k] && window.innerWidth < 900) for (const q in DC) if (q !== k) S[q] = false; for (const q in DC) host.classList.toggle(DC[q], !!S[q]); press(); statKey = ''; hudAt = 0; if (S.ds) stats(); fit(); draw(0); setTimeout(() => { fit(); draw(0); }, 60); }
    let hideT = 0; const wake = () => { host.classList.remove('alv-hide'); clearTimeout(hideT); if (S.kino && O.ah) hideT = setTimeout(() => { if (S.kino && O.ah && S.play && !S.menu) { host.classList.add('alv-hide'); fit(); } }, 2500); };
    host.addEventListener('pointermove', () => { const h = host.classList.contains('alv-hide'); wake(); if (h) { fit(); draw(0); } });
    // Garnison-Zeiten je Spieler (aus den Garnisonslisten der Gebäude)
    const garTime = (t) => { const M_ = new Map(); R.gd.forEach((G, bi) => { for (let k = 0; k < G.length; k++) { const a = G[k][0], b = Math.min(t, k + 1 < G.length ? G[k + 1][0] : dur); if (b <= a) continue; for (const x of G[k][1]) { let q = M_.get(x[0]); if (!q) { q = { s: 0, b: new Set(), tr: 0 }; M_.set(x[0], q); } q.s += b - a; q.b.add(bi); q.tr += x[3] * (b - a); } } }); return [...M_.entries()].sort((x, y) => y[1].s - x[1].s); };
    const pinTime = (t) => { const L_ = R.pl.map((p, i) => [i, 0, 0, 0]); for (const m of R.m) { if (!m.pn || m.s > t || !L_[m.p]) continue; const x = L_[m.p]; for (let k = 0; k + 2 < m.pn.length; k += 3) { if (m.pn[k] > t) break; const d = Math.min(t, m.pn[k + 1]) - m.pn[k] + 10; x[1] += d; if (m.pn[k + 2] >= 5) x[2] += d; if (m.pn[k + 2] > x[3]) x[3] = m.pn[k + 2]; } } return L_.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]); };
    function ovTop(t, alive, dt) {
      if (OV && O.zo) { const kk = [cw, chh, O.osz, O.at, O.flip, JSON.stringify(O.pos || 0), JSON.stringify(O.umg || 0), S.edit].concat(Object.keys(PNL).map((q) => +!!O[q])).join(); if (kk !== S._kk) { S._kk = kk; S._ks = 1; } S._pv = S._pan || []; S._eng = false; }
      S._pan = []; S._hit = []; S._leb = false; const sf = SF(); FL = sf ? { t: sf[0], l: sf[1], r: sf[2], b: sf[3] } : { t: 8, l: 8, r: 8, b: 8 }; ctx.save(); ctx.globalAlpha = 1; ctx.textBaseline = 'middle'; if (O.bfc && R.bm.length) ovFights(t); if (hpOff()) { ctx.restore(); return; }
      if (O.ob || S.film || S.rec) ovScore(t); if (O.enb) ovEnergy(t); if (O.sbar) ovSbar(t); if (O.bl) ovBuild(t);
      const bt = FL.t, sd = { l: FL.l, r: FL.r }; FL.l = FL.r = cw < 760 ? bt + (O.ban || O.skb ? 50 * (O.osz || 1) : 0) : cw < 960 * (O.osz || 1) && bt > 8 ? bt : 8;   // schmal: Platz für ein Banner lassen
      if (sf) { FL.l = Math.max(FL.l, sf[1]); FL.r = Math.max(FL.r, sf[2]); }
      if (atO() === 'l' || atO() === 'r') FL[atO()] = sd[atO()];   // die Seitenspalte beginnt unter dem Spielstand
      if (OV) ovMini(t, alive);      // zuerst, damit die Spalten um die Karte herum gehen
      if (O.race) ovRace(t, dt); if (O.arkb) ovArkB(t); if (O.gth) ovGath(t); if (O.ryl) ovRal(t); if (O.kf) ovFeed(t); if (OV) { if (O.cmp) ovCmp(t, alive); if (O.src) ovSrc(t); if (O.vlf) ovVlf(t); if (O.lane) ovLane(t, alive); if (O.fgt) ovFgt(t); if (O.pls) ovPls(t); if (O.tick) ovTick(t); } else ovMini(t, alive); if (S._eng && (S._ks || 1) > 0.62) { S._ks = Math.max(0.6, (S._ks || 1) - 0.08); ctx.restore(); ctx.clearRect(0, 0, cw, chh); ovTop(t, alive, 0); return; } if (O.skb || O.ban) ovBanner(t); if (S.edit) drawEdit();
      ctx.restore();
      if (S.film && S.film.card > 0) { const f = S.film, g = f.segs[f.i], a = Math.min(1, f.card * 2.2, (f.len - f.card) * 5 + 0.35); ctx.save(); ctx.fillStyle = `rgba(7,9,15,${(0.82 * a).toFixed(3)})`; ctx.fillRect(0, 0, cw, chh); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = `700 ${Math.max(12, cw / 60)}px system-ui`; ctx.fillText(`${f.i + 1} / ${f.segs.length}  ·  ${mmss((clockEnd - g.t) / 10)}`, cw / 2, chh / 2 - Math.max(18, cw / 34)); ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.max(17, cw / 32)}px system-ui`; ctx.fillText(`${g.ic} ${cut(g.tx, 48)}`, cw / 2, chh / 2 + 10, cw - 30); ctx.restore(); }
      if (!OV && t >= dur - 1 && (S.kino || S.film || O.ob)) ovEnd();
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
      const tx = q ? q.x : (x0 + x1) / 2, ty = q ? q.y : (y0 + y1) / 2, tz = q ? q.z : 1; if (!S.cam || !(dt > 0)) { if (!S.cam) { const c0 = [WX_(cxM()), WY_(chh / 2)]; S.cam = { x: c0[0], y: c0[1], z: S.view.k }; } if (!(dt > 0)) S.cam = { x: tx, y: ty, z: tz }; }
      else { const far = Math.hypot(S.cam.x - tx, S.cam.y - ty) > 190, e = 1 - Math.exp(-dt * (far ? 2.6 : 1.9)); S.cam.x += (tx - S.cam.x) * e; S.cam.y += (ty - S.cam.y) * e; const wantZ = far ? Math.min(tz, 1.35) : tz; S.cam.z += (wantZ - S.cam.z) * (1 - Math.exp(-dt * 1.8)); }
      S.view.k = S.cam.z; fitView(); S.view.x += cxM() - X(S.cam.x); S.view.y += chh / 2 - Y(S.cam.y); fitView();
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
    const DMGA = de ? ['Normaler Angriff', 'Konter', 'Aktive Skills', 'Andere Skills'] : ['Normal attack', 'Counter', 'Active skills', 'Other skills'], DMGC = ['#7c8aa0', '#d97706', '#8b5cf6', '#0d9488'];
    const dmgBar = (v, h) => { const s = v.reduce((a, b) => a + b, 0) || 1; return `<div class="flex rounded overflow-hidden bg-ink-800" style="height:${h || 8}px">${v.map((x, i) => `<div style="width:${100 * x / s}%;background:${DMGC[i]}" title="${DMGA[i]}: ${fmtK(x)} (${Math.round(100 * x / s)} %)"></div>`).join('')}</div>`; };
    const FXN = { 52: ['#fbbf24', 'TTD'], 54: ['#22d3ee', 'TP'], 55: ['#c084fc', 'Dust'], 50: ['#86efac', '50'] };
    const noV6 = `<div class="text-xs text-slate-400">${de ? 'Dafür muss dieses Replay einmal neu hochgeladen werden (gespeichert mit einer älteren Version).' : 'This replay has to be uploaded once more (saved with an older version).'}</div>`;
    // Karte: Ring um betroffene Märsche und Beschriftung am Ort
    function ovArk(t, alive) {
      S._lab = []; if (!O.asm || !has6) return; ctx.save(); const pu = 0.5 + 0.5 * Math.sin(nowMs() / 160);
      for (const m of alive) { if (!m._fx || !m._p || !isOnM(m)) continue; let k = 0; for (const f of m._fx) { if (f[0] > t || t > f[1]) continue; const q = FXN[f[2]]; if (!q) continue; const x = X(m._p[0]), y = Y(m._p[1]); ctx.strokeStyle = q[0]; ctx.globalAlpha = f[2] === 52 ? 0.95 : 0.6; ctx.lineWidth = f[2] === 52 ? 2.6 : 1.5; ctx.beginPath(); ctx.arc(x, y, (f[2] === 52 ? 11 + 2 * pu : 9) * Math.max(0.9, Math.min(1.7, scl)) + k * 3, 0, Math.PI * 2); ctx.stroke(); k++; } }
      ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const used = [];
      for (const u of R.as) { if (u[0] > t) break; const I = SKI[u[2]]; if (!I || u[2] === 53 || !hitN(u)) continue; const near = u[6] === 'near', len = near ? 100 * Math.max(1, S.spd / 2) : u[2] === 52 ? 600 : 200 * Math.max(1, S.spd / 4); if (t > u[0] + len) continue;
        let x = u[4], y = u[5]; if (!near) { const P_ = u[7].map((i) => R.m[i]).filter((m) => live(m, t)); if (P_.length) { const sx = P_.map((m) => m._p[0]).sort((a, b) => a - b), sy = P_.map((m) => m._p[1]).sort((a, b) => a - b); x = sx[sx.length >> 1]; y = sy[sy.length >> 1]; } } if (x == null || X(x) < -20 || X(x) > cw + 20 || Y(y) < -20 || Y(y) > chh + 40) continue;
        if (near) { ctx.strokeStyle = col(u[1]).c; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(x), Y(y), 8 * scl, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
        const cx_ = Math.max(20, Math.min(cw - 20, X(x))), cy0 = Math.max(20, Math.min(chh - 20, Y(y) - 26)), cy_ = (() => { let v = cy0; while (used.some((q) => Math.abs(q[0] - cx_) < 60 && Math.abs(q[1] - v) < 28)) v -= 29; if (v < 16) v = cy0; used.push([cx_, v]); S._lab.push([cx_ - 14, v - 14, 124, 28]); return v; })(), left = u[2] === 52 && u[0] + 600 > t ? Math.ceil((u[0] + 600 - t) / 10) + ' s' : ''; medal(u[2], cx_, cy_, 13, u[1]); const tx = (hitN(u) ? hitTxt(u) : '') + (left ? ' · ' + left : ''); if (tx) { ctx.font = F_(800, 11); const w = ctx.measureText(tx).width + 12; ctx.fillStyle = 'rgba(8,11,19,.86)'; rrect(ctx, cx_ + 11, cy_ - 8.5, w, 17, 5); ctx.fill(); medal(u[2], cx_, cy_, 13, u[1]); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(tx, cx_ + 16, cy_ + 0.5); ctx.textAlign = 'center'; } }
      ctx.restore();
    }
    const barAt = (x, y, w, f, c) => { ctx.fillStyle = 'rgba(8,11,19,.88)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 5); ctx.fillStyle = 'rgba(148,163,184,.35)'; ctx.fillRect(x - w / 2, y, w, 3); ctx.fillStyle = c; ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, f)), 3); };
    function rageBar(m, x, y, r, t) { const v = rageAt(m, t); if (v == null) return; const w = Math.max(14, r * 2.1); barAt(x, y + r + 3, w, v / 100, v >= 97 ? '#ff4d4d' : '#facc15'); if (v >= 97) { ctx.strokeStyle = 'rgba(255,77,77,.8)'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 - 1.5, y + r + 1.5, w + 3, 6); } }
    function hpBar(m, x, y, r, t) { const f = (trAt(m.tr, t) || 0) / m.mx, w = Math.max(14, r * 2.1); barAt(x, y + r + (O.rgb && m.rg ? 9 : 3), w, f, f > 0.6 ? '#4ade80' : f > 0.3 ? '#fbbf24' : '#f87171'); }
    // ---- Schwächungen: was wirkt gerade auf einen Marsch, durch wen und wie lange noch
    const dbLbl = (c, v) => { const q = DBN[c]; if (!q) return '#' + c; const n = de ? q[0] : q[1], x = v ? (q[3] === 'z' ? String(Math.round(v)) : (v * 100).toFixed(v * 1000 % 10 ? 1 : 0).replace('.', DZ) + ' %') : ''; return q[3] === '+' ? n + (x ? ' (+' + x + ')' : '') : c === 10003 || c === 10009 || c === 10105 || c === 12036 ? n + (x ? ' (−' + x + ')' : '') : q[3] ? n + ' −' + x : n; };
    const DBR = new Map([9001, 4050, 3050, 3052, 5020, 6050, 10003, 10009, 10102, 10105, 10107, 10106, 15102, 17402, 12007, 12036, 10014, 1, 2].map((c, i) => [c, i]));
    const pinPct = (n) => (n >= 5 ? 15 : n === 4 ? 10 : 5);
    function dbAt(m, t) {   // [[Nummer, Wert, bis, Marsch, Kommandant, Rüstung], …]
      const k = Math.floor(t / 2); if (m._dk === k) return m._dl; const o = [];
      for (const x of m.dbf || []) for (let i = 5; i + 2 < x.length; i += 3) { if (x[i] > t) break; if (t <= x[i + 1]) { o.push([x[2], x[3], x[i + 1], R.m[x[0]], x[1], x[4]]); break; } }
      if (!m.dbf && (R.v || 0) < 7) for (const x of m.bu || []) { const c = R.m[x[0]]; if (!c || c.a === m.a) continue; for (let i = 2; i + 2 < x.length; i += 3) if (x[i] <= t && t <= x[i + 1]) { for (const z of HDB[x[1]] || []) o.push([z, 0, x[i + 1], c, x[1], 0]); break; } }
      o.sort((a, b) => DBR.get(a[0]) - DBR.get(b[0]) || b[1] - a[1]); m._dk = k; m._dl = o; return o;
    }
    const dbSum = (m) => { if (m._ds) return m._ds; const M_ = new Map(); for (const x of m.dbf || []) { let q = M_.get(x[2]); if (!q) { q = { s: 0, h: new Map() }; M_.set(x[2], q); } let s_ = 0; for (let i = 5; i + 2 < x.length; i += 3) s_ += (x[i + 1] - x[i]) / 10; q.s += s_; q.h.set(x[1], (q.h.get(x[1]) || 0) + s_); } m._ds = [...M_.entries()].sort((a, b) => b[1].s - a[1].s); return m._ds; };
    const dbIc = (c, px) => svgOf(GLY[DBN[c] ? DBN[c][2] : 'boom'], px || 13, '#fca5a5');
    function dbHtml(m, t) {   // Liste für den angeklickten Marsch
      const L_ = dbAt(m, t), pn = pinAt(m, t), G = new Map(); for (const x of L_) { const k = x[0] + '|' + x[1] + '|' + x[4] + '|' + x[3].p; const q = G.get(k); if (q) q[2] = Math.max(q[2], x[2]); else G.set(k, x.slice()); }
      const rows = [...G.values()], row = (ic, a, b, c) => `<div class="flex items-start gap-1.5 py-0.5"><span class="shrink-0" style="padding-top:1px">${ic}</span><span class="min-w-0 flex-1 leading-tight"><b class="text-red-200">${a}</b><br><span class="text-slate-400">${b}</span></span><span class="tabular-nums text-slate-400 shrink-0">${c}</span></div>`;
      let o = pn >= 3 ? row(dbIc(10102), dbLbl(10102, pinPct(pn) / 100), `${de ? 'eingekesselt von' : 'surrounded by'} ${pn}`, '') : '';
      o += rows.slice(0, 7).map((x) => row(dbIc(x[0]), esc(dbLbl(x[0], x[1])), `<span style="color:${col(x[3].a).l}">${esc(plName(x[3].p))}</span> · ${esc(heroName(x[4]))}${x[5] ? ` <span class="text-slate-500">(${de ? 'Rüstung/Ausrüstung' : 'armament/equipment'})</span>` : ''}`, Math.max(1, Math.ceil((x[2] - t) / 10)) + ' s')).join('') + (rows.length > 7 ? `<div class="text-slate-500">+${rows.length - 7}</div>` : '');
      const S_ = dbSum(m).slice(0, 5), sm = S_.length ? `<div class="mt-1 text-[10px] text-slate-400">${de ? 'Ganzer Marsch, Wirkzeit' : 'Whole march, active time'}: ${S_.map(([c, q]) => `<span class="whitespace-nowrap">${dbIc(c, 10)} ${esc(dbLbl(c, 0))} ${mmss(q.s)} <span class="text-slate-500">(${esc(heroName([...q.h.entries()].sort((a, b) => b[1] - a[1])[0][0]))})</span></span>`).join(' · ')}</div>` : '';
      return `<div class="mt-1.5 text-[11px]"><div class="text-red-300">▼ ${de ? 'Gerade gedebufft durch' : 'Debuffed right now by'}</div>${o || `<div class="text-slate-500">${de ? 'nichts' : 'nothing'}</div>`}${(R.v || 0) < 7 && rows.length ? `<div class="text-[10px] text-slate-500">${de ? 'Altes Replay: laut Skill des Kommandanten, ohne Prozentwerte. Genau wird es, wenn du es einmal neu hochlädst.' : 'Old replay: taken from the commander skill, without values. Upload it again for exact data.'}</div>` : ''}${sm}</div>`;
    }
    // kleine Zeichen unter dem Marsch
    function dbIcons(m, x, y, r, t) {
      const C = []; for (const q of dbAt(m, t)) { const g = DBN[q[0]][2]; if (!C.includes(g)) C.push(g); } if (!C.length) return; const n = Math.min(5, C.length), s = 6.5, w = s * 2 + 1; let px = x - (n - 1) * w / 2; const py = y + r + 5 + s + (O.rgb && m.rg ? 6 : 0) + (O.hpb ? 6 : 0);
      for (let i = 0; i < n; i++, px += w) stamp(sprite('d|' + C[i], s + 2, () => { ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,8,8,.92)'; ctx.fill(); ctx.strokeStyle = '#f87171'; ctx.lineWidth = 1.2; ctx.stroke(); gly(C[i], 0, 0, s * 1.35, '#fecaca', 3); }), px, py);
    }
    // ---- Großer Kampf: wie viele Märsche kämpfen hier gerade? (gezählt wird, wer angreift oder angegriffen wird)
    let bfK = -1, bfL = [], bfP = [];
    function fightsNow(t) {
      const k = Math.floor(t / 5); if (k === bfK) return bfL; bfK = k; const S_ = new Set();
      for (const i of BMI.get(b10(t)) || []) { if (R.bm[i + 2] > t || R.bm[i + 3] + 10 < t) continue; for (const a of [R.bm[i], R.bm[i + 1]]) if (a >= 0 && live(R.m[a], t) && !R.m[a].rb) S_.add(R.m[a]); }
      const Q = [...S_], id = Q.map((_, i) => i), root = (i) => { while (id[i] !== i) i = id[i] = id[id[i]]; return i; };
      for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) if (Math.abs(Q[i]._p[0] - Q[j]._p[0]) < 24 && Math.abs(Q[i]._p[1] - Q[j]._p[1]) < 24) id[root(i)] = root(j);
      const G = new Map(); Q.forEach((m, i) => { const z = root(i); let g = G.get(z); if (!g) { g = { n: [0, 0], m: [] }; G.set(z, g); } if (m.a === 0 || m.a === 1) g.n[m.a]++; g.m.push(m); });
      bfL = [...G.values()].filter((g) => g.n[0] && g.n[1] && g.n[0] + g.n[1] >= 8).sort((a, b) => b.m.length - a.m.length).slice(0, 6); return bfL;
    }
    function ovFights(t) {
      const N = [], used = [];
      for (const g of fightsNow(t)) {
        let sx = 0, y1_ = -1e9, y0_ = 1e9, c = 0; for (const m of g.m) { if (!live(m, t)) continue; sx += m._p[0]; if (m._p[1] > y1_) y1_ = m._p[1]; if (m._p[1] < y0_) y0_ = m._p[1]; c++; } if (!c) continue; let wx = sx / c, wy = y1_;
        const old = bfP.find((q) => Math.hypot(q[0] - wx, q[1] - wy) < 40); if (old && S.play) { wx = old[0] + (wx - old[0]) * 0.12; wy = old[1] + (wy - old[1]) * 0.12; } N.push([wx, wy]);
        const big = g.n[0] + g.n[1] >= 20, h = big ? 28 : 24, w = big ? 104 : 90, x = Math.max(w / 2 + 4, Math.min(cw - w / 2 - 4, X(wx))); let y = Y(wy) - 24 - h; if (X(wx) < -w || X(wx) > cw + w || Y(y0_) < -10 || Y(wy) > chh + 10) continue; if (y < 6) y = Math.min(chh - h - 6, Y(y0_) + 22); const y0 = y;
        const frei = (v) => v > 4 && v < chh - h - 4 && !used.some((q) => Math.abs(q[0] - x) < 106 && Math.abs(q[1] - v) < h + 2) && !(S._lab || []).some((q) => x - w / 2 < q[0] + q[2] && x + w / 2 > q[0] && v < q[1] + q[3] && v + h > q[1]); for (let k = 0; k < 14 && !frei(y); k++) { const v = y0 + (k % 2 ? 1 : -1) * (Math.floor(k / 2) + 1) * 15; if (frei(v)) { y = v; break; } } used.push([x, y]);
        stamp(sprite(`f|${g.n}|${big}`, w / 2 + 6, () => {
          const l = -w / 2, tp_ = -h / 2; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 6; rrect(ctx, l, tp_, w, h, h / 2); ctx.fillStyle = '#0a0e18'; ctx.fill(); ctx.shadowBlur = 0; ctx.save(); ctx.clip(); ctx.fillStyle = COL[0].c; ctx.fillRect(l, tp_, w / 2, h); ctx.fillStyle = COL[1].c; ctx.fillRect(0, tp_, w / 2, h); ctx.restore();
          rrect(ctx, l, tp_, w, h, h / 2); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, h / 2 + 1, 0, Math.PI * 2); ctx.fillStyle = '#0a0e18'; ctx.fill(); ctx.stroke(); gly('sword', 0, 0, h * 0.62, '#fde68a', 2.4);
          ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = F_(800, big ? 17 : 15); ctx.fillText(String(g.n[0]), l / 2 - h / 4, 1); ctx.fillText(String(g.n[1]), -l / 2 + h / 4, 1); ctx.restore();
        }), x, y + h / 2);
        const gx = wx, gy = wy - 8; hitBox(x - w / 2, y, w, h, () => glide(gx, gy), `<b>${de ? 'Großer Kampf' : 'Big fight'}</b><br><span style="color:${COL[0].l}">${esc((R.al[0] || {}).tag)} ${g.n[0]}</span> : <span style="color:${COL[1].l}">${g.n[1]} ${esc((R.al[1] || {}).tag)}</span><br>${de ? 'Märsche, die gerade kämpfen' : 'marches fighting right now'}`);
      }
      bfP = N;
    }
    // Marsch-Infos: Wut, Buffs, Schadensarten, Besieger
    function selMore(m, t) {
      if (!m.dt && !m.rg) return ''; let o = '';
      if (m.rg) { const v = rageAt(m, Math.min(t, m.e)), w = Math.max(1, m.e - m.s), rw = m.rw || [], X_ = (x) => ((Math.min(m.e, Math.max(m.s, x)) - m.s) / w * 300).toFixed(1), Y_ = (x) => (92 - x * 0.86).toFixed(1), P_ = []; for (let i = 0; i < m.rg.length; i += 2) P_.push(X_(m.rg[i]) + ',' + Y_(m.rg[i + 1])); const K = m.mem || m.rb ? [] : tempoOf(m).k;
        o += `<div class="mt-2 flex justify-between"><span>🔥 ${de ? 'Wut' : 'Rage'} <b class="text-amber-300 tabular-nums">${Math.round(v)} %</b></span><span class="text-slate-400 tabular-nums">${rw[0] || 0}× ${de ? 'Skill gezündet' : 'skill fired'}</span></div><div class="alv-rgc" data-alv-rgc="${m.s}|${m.e}" title="${de ? 'Klick springt an diese Stelle' : 'Click jumps to this moment'}"><svg viewBox="0 0 300 96" preserveAspectRatio="none" role="img" aria-label="${de ? 'Wut-Verlauf dieses Marsches' : 'Rage over time'}">${[25, 50, 75].map((x) => `<line x1="0" x2="300" y1="${Y_(x)}" y2="${Y_(x)}" stroke="#1e293b" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}${K.map((x) => `<line x1="${X_(x)}" x2="${X_(x)}" y1="4" y2="92" stroke="#ef4444" stroke-width="1" stroke-dasharray="3 3" opacity=".75" vector-effect="non-scaling-stroke"/>`).join('')}<polygon points="0,92 ${P_.join(' ')} 300,92" fill="#facc15" opacity=".12"/><polyline points="${P_.join(' ')}" fill="none" stroke="#facc15" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><line x1="${X_(t)}" x2="${X_(t)}" y1="0" y2="96" stroke="#fff" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><div class="flex justify-between text-[10px] text-slate-500 tabular-nums"><span>${ck(m.s)}</span>${K.length ? `<span><span style="color:#ef4444">┆</span> Skill</span>` : ''}<span>${ck(m.e)}</span></div></div>`;
        if (!m.mem && !m.rb && m.h[0]) { const q = tStat([{ m, p: m.p, h: m.h, f: tempoOf(m).f, c: tempoOf(m).c, k: rw[0] || 0, g: 0, l: 0, e: 0 }]), P2 = pairT(m.h); if (q.f != null || q.c != null) o += `<div class="mt-1 text-[11px] text-slate-300 tabular-nums">0 → ${de ? '1. Skill' : '1st skill'} <b class="text-white">${nS(q.f)}</b> · ${de ? 'danach alle' : 'then every'} <b class="text-white">${nS(q.c)}</b>${q.s != null ? ` · ${q.s} ${de ? 'Skills in 60 s' : 'skills in 60 s'}` : ''}</div>${P2 && P2.np > 1 ? `<div class="text-[11px] text-slate-400 tabular-nums">${de ? 'Schnitt dieses Paars' : 'Average of this pair'}: ${nS(P2.f)} · ${nS(P2.c)}${q.d != null ? ` (${tDiff(q.d)})` : ''}</div>` : ''}`; } }
      const fx = (m._fx || []).filter((f) => f[0] <= t && t <= f[1]), G = []; for (const x of m.bu || []) { for (let k = 2; k + 2 < x.length; k += 3) if (x[k] <= t && t <= x[k + 1]) { const c = R.m[x[0]]; if (c.a === m.a) G.push([c, x[1]]); break; } }
      const li = (L_) => L_.slice(0, 5).map(([c, h]) => `<div class="truncate"><span style="color:${col(c.a).l}">${esc(plName(c.p))}</span> <span class="text-slate-400">· ${esc(heroName(h))}</span></div>`).join('') + (L_.length > 5 ? `<div class="text-slate-500">+${L_.length - 5}</div>` : '');
      if (fx.length) o += `<div class="mt-1">${fx.map((f) => `<span class="px-1.5 rounded border text-[10px]" style="border-color:${(FXN[f[2]] || ['#fde68a'])[0]};color:${(FXN[f[2]] || ['#fde68a'])[0]}">${esc(skillName(f[2]))} ${Math.ceil((f[1] - t) / 10)} s</span>`).join(' ')}</div>`;
      { const q = t <= m.e && t >= m.s ? loadOf(m, t) : null; if (q) o += `<div class="mt-1 text-[11px] text-emerald-200">🌾 ${de ? 'Ladung' : 'Load'}: <b>${fmtN(q[0])}</b> ≈ ${fmtN(q[1])} ${de ? 'Punkte, zählen erst in der Stadt' : 'points, count once home'}${q[2].late ? ` <span class="text-red-300">· ⏰ ${de ? 'kommt zu spät' : 'too late'}</span>` : ''}</div>`; } if (t <= m.e && t >= m.s || m.dbf) o += dbHtml(m, Math.min(t, m.e)); if (G.length) o += `<div class="mt-1.5 text-[11px]"><div class="text-emerald-300">▲ ${de ? 'Buffs von' : 'Buffs from'}</div>${li(G)}</div>`;
      if (m.dt && m.dt.some((v) => v)) o += `<div class="mt-1.5 text-[10px] text-slate-400">${de ? 'Schaden gemacht (ganzer Marsch)' : 'Damage dealt (whole march)'} ${fmtK(m.dt.slice(0, 4).reduce((a, b) => a + b, 0))}</div>${dmgBar(m.dt.slice(0, 4), 6)}<div class="mt-1 text-[10px] text-slate-400">${de ? 'Schaden kassiert' : 'Damage taken'} ${fmtK(m.dt.slice(4).reduce((a, b) => a + b, 0))}</div>${dmgBar(m.dt.slice(4), 6)}<div class="flex flex-wrap gap-x-2 text-[10px] text-slate-400 mt-0.5">${DMGA.map((n, i) => `<span><span style="color:${DMGC[i]}">■</span> ${n}</span>`).join('')}</div>`;
      if (m.d && m.by) { const sum = m.by.reduce((z, x) => z + x[1], 0) || 1, lt = Math.max(...m.by.map((x) => x[2])); o += `<div class="mt-1.5 text-[11px]"><div class="text-red-300">☠ ${de ? 'Wer hat ihn besiegt?' : 'Who defeated it?'} <span class="text-slate-500">${mmss((clockEnd - m.e) / 10)}</span></div>${m.by.slice(0, 6).map((x) => `<div class="flex justify-between gap-2"><span class="truncate" style="color:${col(plTeam(x[0])).l}">${esc(plName(x[0]))}${x[2] === lt ? ` <span class="text-amber-300">${de ? '(letzter Treffer)' : '(last hit)'}</span>` : ''}</span><span class="tabular-nums text-slate-300 shrink-0">${fmtK(x[1])} · ${Math.round(100 * x[1] / sum)} %</span></div>`).join('')}</div>`; }
      return o;
    }
    // ---- Energie-Diagramm und Rechner
    function drawEn() {
      const q = cvs('[data-alv-en]'); if (!q) return; const { c, g, w, h } = q, x0_ = 34, X3 = (t) => x0_ + t / dur * (w - x0_ - 8), RW = 24, bot = h - 20 - RW * 2 - 8, top = 10, Y3 = (v) => bot - v / EMAX * (bot - top);
      axisT(g, X3, top, h - 17, h - 8, w); g.font = '10px Inter, system-ui'; g.textAlign = 'right'; for (const v of [0, 50, 100, 150, 200]) { g.fillStyle = v === 200 ? 'rgba(248,113,113,.35)' : 'rgba(148,163,184,.13)'; g.fillRect(x0_, Math.round(Y3(v)), w - x0_ - 8, 1); g.fillStyle = '#8fa0b8'; g.fillText(v, x0_ - 5, Y3(v)); }
      const main = ctx; ctx = g;
      [0, 1].forEach((a) => { const yy = h - 20 - RW * (2 - a) + RW / 2 - 1; g.fillStyle = 'rgba(148,163,184,.09)'; g.fillRect(x0_, yy - RW / 2 + 1, w - x0_ - 8, RW - 2); g.fillStyle = C2[a]; g.fillRect(x0_ - 4, yy - RW / 2 + 1, 3, RW - 2);
        g.fillStyle = 'rgba(251,146,60,.55)'; for (let t = 1800; t < dur; t += 100) if (bonusAt(a, t) > 1) g.fillRect(X3(t), yy + RW / 2 - 4, X3(100) - X3(0) + 0.5, 3); g.fillStyle = 'rgba(250,204,21,.6)'; for (const u of enetic[a]) g.fillRect(X3(u), yy - RW / 2 + 1, X3(Math.min(dur, u + 3000)) - X3(u), 3);
        g.strokeStyle = C2[a]; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); let f = true; const pt = (t, v) => { if (f) g.moveTo(X3(t), Y3(v)); else g.lineTo(X3(t), Y3(v)); f = false; }; const e = R.en[a]; for (let i = 0; i < e.length; i += 3) { if (i && e[i + 1] < e[i - 2]) pt(e[i], (enAt(a, e[i] - 1) || [0])[0]); pt(e[i], e[i + 1]); } if (e.length) pt(dur, (enAt(a, dur) || [0])[0]); g.stroke();
        let lx = -99; for (const u of R.as) { if (u[1] !== a || u[2] === 53 || !SKG[u[2]]) continue; const x = X3(u[0]); if (x - lx < 11) { g.fillStyle = (SKG[u[2]] || SKG[0])[2]; g.fillRect(x - 1, yy - 5, 2, 10); continue; } lx = x; gly(u[2], x, yy, 14); } });
      ctx = main; g.fillStyle = '#fde68a'; g.fillRect(X3(S.t) - 1, top, 2, h - 17 - top); c._x = [x0_, w - 8];
      c._tip = (px) => { const t = (px - x0_) / (w - x0_ - 8) * dur; if (t < 0 || t > dur) return ''; const near = R.as.filter((u) => u[2] !== 53 && Math.abs(X3(u[0]) - px) < 8).slice(0, 4); return `<b>${clk_(t)}</b> · ${[0, 1].map((a) => `<span style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</span> <b>${Math.round((enAt(a, t) || [0])[0])}</b>`).join(' · ')}${near.map((u) => `<br>${skSvg(u[2], 14)} ${esc(skillName(u[2]))} <span style="color:${col(u[1]).l}">${esc(u[3] >= 0 ? plName(u[3]) : '')}</span>${hitN(u) ? ' · ' + hitTxt(u) : ''}`).join('')}`; };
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
      if (!!on !== !!S.kino) { saveO(); S.kino = !!on; $('[data-alv-stats]').style.minHeight = ''; const cur = Object.assign({}, O); Object.keys(O).forEach((k) => { delete O[k]; }); Object.assign(O, OX); OX = cur; if (O.idle) setTimeout(calcIdle, 30); }
      if (S.edit) editMode(false); S.hov = null; if (!S.kino) host.classList.remove('alv-hide'); host.classList.toggle('alv-kino', S.kino); place(); menu(S.kino ? false : !!UI.m); hudAt = 0; document.documentElement.style.overflow = S.kino ? 'hidden' : '';
      if (S.kino) { host.focus({ preventScroll: true }); if (host.requestFullscreen && !document.fullscreenElement) host.requestFullscreen().catch(() => {}); } else if (document.fullscreenElement === host) document.exitFullscreen().catch(() => {});
      press(); detCtl(); setTimeout(() => { fit(); draw(0); if (S.kino && (D.open || pickOn())) winPos(); }, 60); setTimeout(() => { fit(); draw(0); if (S.kino && (D.open || pickOn())) winPos(); }, 400);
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
    // ---- Märsche draußen und Pausen (Rechnung in outsOf), Rallys, Gebäude-Verluste, Skill-Wirkung
    let OUT_ = null; const outs = () => OUT_ || (OUT_ = outsOf(R, tEndM, trips())), memIn = (r, q, x) => memInOf(R, r, q, x);
    const OUTA = () => outA(R);
    // ---- Rallys: wann war sie am Ziel, wer war dabei, auf wen wurde gewartet
    let RYI = null;
    const ryInfo = () => RYI || (RYI = R.ry.map((r, i) => {
      const m = r[5] >= 0 ? R.m[r[5]] : null, go = r[1] >= 0 ? r[1] : null, o = { i, r, m, a: r[3], p: r[2], go, ta: null, mem: [], wait: 0, who: -1, n: 0, res: r[6], end: r[7] };
      if (m && go != null) {
        for (let t = Math.max(go, m.s); t <= m.e; t += 5) if (near2(posA(m, t), [r[8], r[9]], 9)) { o.ta = t; break; }
        if (o.ta == null && (r[6] === 'erobert' || r[6] === 'hilfe')) o.ta = m.e;
      }
      o.mem = ryMem(r); o.n = o.mem.length; o.tr = o.mem.reduce((z, q) => z + (q.n || 0), 0);
      if (go != null) { const w = Math.round((go - r[0] - 600) / 10); if (w >= 3) { o.wait = w; const l = o.mem.filter((q) => q.late).sort((x, y) => y.t - x.t)[0]; if (l) o.who = l.p; } }
      return o;
    }));
    // Mitglieder: aus der Rally selbst; bei abgebrochenen aus den Märschen, die am Sammelpunkt angekommen sind. t = Ankunft, s = Sekunden nach dem Aufruf
    function ryMem(r) {
      const m = r[5] >= 0 ? R.m[r[5]] : null, z = r[1] >= 0 ? r[1] : r[7], mk = (p, h, n, t) => ({ p, h, n, t, s: t == null ? null : Math.max(0, (t - r[0]) / 10), late: t != null && t > r[0] + 620 });
      if (m && m.mem) return m.mem.map((q, k) => mk(q[0], [q[1], q[2]], q[3], k ? memIn(r, q, 1) : r[0]));
      const L_ = [mk(r[2], [0, 0], 0, r[0])]; for (const q of R.m) if (!q.rb && !q.mem && q.a === r[3] && q.p !== r[2] && q.e >= r[0] - 20 && q.e <= z + 30 && near2(posA(q, q.e), [r[10], r[11]], 9)) L_.push(mk(q.p, q.h, trAt(q.tr, q.e) || q.mx, q.e)); return L_;
    }
    // „erobert“ nur, wenn das Gebäude erst mit der Rally den Besitzer wechselt; war es schon vorher eigenes, ist es Verstärkung
    for (const r of R.ry) { if (r[6] !== 'erobert' || r[4] < 0 || r[5] < 0) continue; const m = R.m[r[5]], c = bOwn[r[4]].filter((x) => x[1] === r[3] && x[0] >= r[1] && x[0] <= r[7] + 60).pop(); if (!c || !m) continue; let ta = null; for (let t = Math.max(r[1], m.s); t <= m.e; t += 5) if (near2(posA(m, t), [r[8], r[9]], 9)) { ta = t; break; } if (c[0] < (ta == null ? m.e : ta) - 30) r[6] = 'hilfe'; else m._cap = c[0]; }
    // besiegte Rallys (Totenkopf, ohne andere Zahlen zu verändern)
    const ryDead = []; R.ry.forEach((r) => { const m = r[5] >= 0 ? R.m[r[5]] : null; if (m && !m.d && r[6] === 'verl') { m.rd = 1; ryDead.push(m); } });
    // ---- Zuwachs eines Werts über eine Spanne; Kills eines Teams
    const TPL = [0, 1].map((a) => R.pl.map((p, i) => i).filter((i) => plTeam(i) === a)), tKills = (a, t) => TPL[a].reduce((z, i) => z + ksAt(i, t)[0], 0);
    // ---- Wirkung von To The Death! (60 s) und Nomarch (5 Min.): dieselbe Spanne davor daneben
    let SFX = null;
    const skFx = () => SFX || (SFX = R.as.filter((u) => u[2] === 52 || u[2] === 109).map((u) => {
      const D_ = u[2] === 52 ? 600 : 3000, t = u[0], b = Math.max(0, t - D_), e = Math.min(tEndM, t + D_), a = u[1], pb = (t - b) || 1, pd = (e - t) || 1, o = { u, a, s: u[2], t, k: [], oc: null, cap: 0 };
      for (const q of [a, 1 - a]) o.k.push([(tKills(q, t) - tKills(q, b)) * 600 / pb, (tKills(q, e) - tKills(q, t)) * 600 / pd]);   // je Minute
      if (u[2] === 109) { const S0 = srcAt(b)[a][1], S1 = srcAt(t)[a][1], S2 = srcAt(e)[a][1]; o.oc = [(S1 - S0) * 600 / pb, (S2 - S1) * 600 / pd]; } const cp = (x, y) => bOwn.reduce((z, L_, i) => z + (BLD[R.bd[i][0]] && BLD[R.bd[i][0]][2] ? L_.filter((c) => c[1] === a && c[0] >= x && c[0] < y).length : 0), 0); o.cap = [cp(b, t), cp(t, e)];
      return o;
    }));
    // ---- AFK je Spieler: [von, bis, Marsch]
    let AFK_ = null; const afkOf = () => { if (AFK_) return AFK_; AFK_ = R.pl.map(() => []); for (const [m, L_] of calcIdle()) if (AFK_[m.p]) for (const [a, b] of L_) AFK_[m.p].push([a, b, m]); AFK_.forEach((L_) => L_.sort((x, y) => x[0] - y[0])); return AFK_; };
    // ---- Warum ging ein Gebäude verloren? Angreifer am Gebäude gegen das, was in der Garnison stand
    const WHY = de ? { new: 'gerade erst genommen, noch niemand drin', empty: 'Garnison war leer', few: 'zu wenig Truppen drin', rally: 'starke Rally', rein: 'keine Verstärkung', out: 'Überzahl', fight: 'im Kampf besiegt' } : { new: 'just taken, nobody inside yet', empty: 'garrison was empty', few: 'too few troops inside', rally: 'strong rally', rein: 'no reinforcement', out: 'outnumbered', fight: 'defeated in battle' };
    let LOSS_ = null;
    function losses() {
      if (LOSS_) return LOSS_; LOSS_ = []; const gb = R.gb || [];
      R.bd.forEach((b, bi) => {
        if (!BLD[b[0]] || !BLD[b[0]][2]) return; const L_ = bOwn[bi], G = R.gd[bi] || [], gAt = (t) => { const k = lastIdx(G, t); return k < 0 ? [] : G[k][1]; }, sm = (g) => g.reduce((z, x) => z + x[3], 0);
        for (let k = 1; k < L_.length; k++) {
          const a = L_[k - 1][1], n = L_[k][1], t = L_[k][0]; if ((a !== 0 && a !== 1) || n === a || t > tEndM) continue; const w = n === 0 || n === 1 ? n : 1 - a;
          // Angreifer: Märsche des Gegners am Gebäude in den letzten Sekunden, seit wann sie dort sind
          const A = []; let t0 = t; for (const m of R.m) { if (m.a !== w || m.rb || m.e < t - 20 || m.s > t) continue; const z = Math.min(m.e, t); if (!near2(posA(m, z), [b[1], b[2]], 10)) continue; let s = z; while (s - 10 >= m.s && z - s < 6000 && near2(posA(m, s - 10), [b[1], b[2]], 10)) s -= 10; const n0 = trAt(m.tr, s) || m.mx || 0; A.push({ p: m.p, h: m.h, n: n0, l: trAt(m.tr, z) || 0, mem: m.mem || null, s, m }); if (s < t0) t0 = s; }
          const rp = gb.find((g) => g[0] === bi && g[3] === a && Math.abs(g[2] - t) <= 60), st = Math.max(L_[k - 1][0], Math.min(t0, rp ? rp[1] : t0));
          let g0 = gAt(st), ls = null; if (!g0.length) { for (const x of G) { if (x[0] < L_[k - 1][0] - 20 || x[0] > t) continue; if (x[1].length) ls = null; else if (ls == null) ls = x[0]; } }
          const seen = new Map(); for (const x of G) if (x[0] > st && x[0] <= t) for (const q of x[1]) { const kk = q[0] + '|' + q[1] + '|' + q[2]; if (!g0.some((y) => y[0] + '|' + y[1] + '|' + y[2] === kk)) seen.set(kk, Math.max(seen.get(kk) || 0, q[3])); }
          const re = [...seen.values()].reduce((x, y) => x + y, 0), d0 = sm(g0), an = A.reduce((z, x) => z + x.n, 0), ry = A.filter((x) => x.mem).sort((x, y) => y.n - x.n)[0], du = (t - st) / 10, y_ = [];
          if (!d0 && !re) y_.push(t - L_[k - 1][0] < 200 ? 'new' : 'empty'); else { if (d0 + re < 5e5 && an > (d0 + re) * 1.2) y_.push('few'); if (ry && ry.n >= (d0 + re) * 0.8) y_.push('rally'); if (an > (d0 + re) * 1.7) y_.push('out'); if (!re && du >= 30) y_.push('rein'); if (!y_.length) y_.push('fight'); }
          LOSS_.push({ bi, a, w, t, st, du, why: y_, A: A.sort((x, y) => y.n - x.n), an, g0, d0, re, rn: seen.size, ls, rp, hold: t - L_[k - 1][0], n });
        }
      });
      LOSS_.sort((x, y) => x.t - y.t); return LOSS_;
    }
    // ---- Im Feld besiegte Sammler: die ganze Ladung ist weg
    const provLost = () => trips().filter((x) => x.lost && x.amt > 0).map((x) => ({ p: x.p, a: x.a, t: x.tl, n: Math.round(x.amt), pt: Math.round(x.amt * x.f), h: x.h, i: x.ms[x.ms.length - 1] }));
    // ---- Wut-Tempo: je Marsch, Spieler und Kommandanten-Paar (Rallys und Rückmärsche zählen nicht, dort laden mehrere zusammen)
    let TPO = null, TPP = null; const hk = (h) => h[0] + '|' + (h[1] || 0), nS = (v) => (v == null ? '–' : v.toFixed(1).replace('.', DZ) + ' s');
    function tempo() {
      if (TPO) return TPO; TPO = []; R.m.forEach((m, i) => { const a = plTeam(m.p), w = m.rw; if (!m.rg || !w || m.rb || m.mem || !m.h[0] || (a !== 0 && a !== 1)) return; const T = tempoOf(m); if (!w[0] && !T.k.length) return; TPO.push({ i, m, p: m.p, a, h: m.h, f: T.f, c: T.c, k: w[0], g: w[2], l: w[3] + w[4], e: m.d ? w[4] : 0 }); }); return TPO;
    }
    function pairT(h) {   // Schnitt dieses Paars in diesem Match, beide Teams
      if (!TPP) { TPP = new Map(); for (const x of tempo()) { const k = hk(x.h); let q = TPP.get(k); if (!q) { q = { F: [], C: [], P: new Set() }; TPP.set(k, q); } q.F.push(...x.f); q.C.push(...x.c); q.P.add(x.p); } for (const q of TPP.values()) { q.f = midOf(q.F); q.c = midOf(q.C); q.nf = q.F.length; q.nc = q.C.length; q.np = q.P.size; } } return TPP.get(hk(h)) || null;
    }
    function tStat(L_) {   // Werte einer Gruppe von Märschen; d/df = Unterschied zum Schnitt desselben Paars in Sekunden (minus = schneller)
      const all = (k) => [].concat(...L_.map((x) => x[k])), sm = (k) => L_.reduce((z, x) => z + x[k], 0), f = all('f'), c = all('c'), g = sm('g'), o = { L: L_, n: L_.length, f: midOf(f), nf: f.length, c: midOf(c), nc: c.length, k: sm('k'), u: g ? Math.max(0, 1 - sm('l') / g) : null, e: g ? sm('e') / g : null, np: new Set(L_.map((x) => x.p)).size }; o.s = per60(o.f, o.c);
      const G = new Map(); for (const x of L_) { const k = hk(x.h); let q = G.get(k); if (!q) { q = { h: x.h, f: [], c: [] }; G.set(k, q); } q.f.push(...x.f); q.c.push(...x.c); } let a = 0, b = 0, a2 = 0, b2 = 0; for (const q of G.values()) { const P_ = pairT(q.h); if (!P_ || P_.np < 2) continue; if (q.c.length && P_.c != null) { a += (midOf(q.c) - P_.c) * q.c.length; b += q.c.length; } if (q.f.length && P_.f != null) { a2 += (midOf(q.f) - P_.f) * q.f.length; b2 += q.f.length; } } o.d = b ? a / b : null; o.df = b2 ? a2 / b2 : null; return o;
    }
    const tDiff = (d) => (d == null ? '–' : Math.abs(d) < 0.05 ? (de ? 'gleich' : 'equal') : `<span class="${d < 0 ? 'text-emerald-300' : 'text-red-300'}">${Math.abs(d).toFixed(1).replace('.', DZ)} s ${d < 0 ? (de ? 'schneller' : 'faster') : (de ? 'langsamer' : 'slower')}</span>`);
    function rageTab() {
      const A = tempo(); if (!A.length) return noV6; const V = S.tv || 'pl', T_ = A.filter((x) => okT(x.a)), cc = (n) => ' ' + gN(n + '×');
      const cF = ['f', L01, (r) => nS(r.f) + (r.nf ? cc(r.nf) : ''), 1], cC = ['c', de ? 'danach alle' : 'then every', (r) => (r.c == null ? '–' : `<b class="text-white">${nS(r.c)}</b>${cc(r.nc)}`), 1], cS = ['s', de ? 'Skills in 60 s' : 'Skills in 60 s', (r) => (r.s == null ? '–' : r.s), -1], cK = ['k', 'Skills', (r) => fmtN(r.k), -1], cU = ['u', de ? 'Wut genutzt' : 'Rage used', (r) => cV(r.u, 0.8, 0.65), -1], cD = ['d', de ? 'gegen gleiches Paar' : 'vs same pair', (r) => tDiff(r.d), 1];
      const by = (k) => { const G = new Map(); for (const x of T_) { const q = k(x); if (!G.has(q)) G.set(q, []); G.get(q).push(x); } return [...G.values()].map(tStat); }, one_ = (x) => Object.assign(tStat([x]), { p: x.p, a: x.a, h: x.h, i: x.i, t: x.m.s, nm: plName(x.p), hn: heroName(x.h[0]) + ' ' + heroName(x.h[1]) }), cT = ['t', de ? 'Uhr' : 'Clock', (q) => `<span class="text-gold-300">▶ ${ck(fight1(R.m[q.i]))}</span>`, 1], cH = ['hn', de ? 'Kommandanten' : 'Commanders', (q) => prN(q.h), 1];
      const T1 = V === 'pl' ? tbl('rg_pl', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], cF, cC, cS, cD, cK, cU, ['e', de ? 'verloren beim Besiegtwerden' : 'lost when defeated', (r) => pct(r.e), 1]], by((x) => x.p).map((r) => Object.assign(r, { p: r.L[0].p, nm: plName(r.L[0].p), low: r.nc < 20 })), { so: ['c', 1], n: 15, key: (r) => r.p, sub: (r) => tbl('rgx' + r.p, [cT, cH, cF, cC, cS, cD, cK, cU], r.L.map(one_), { so: ['t', 1], n: 20, at: (q) => `data-alv-mj="${q.i}"` }) + `<div class="mt-1.5"><button type="button" data-alv-cardp="${r.p}" class="px-2 py-0.5 rounded-md border border-ink-600 hover:text-gold-300">🃏 ${de ? 'Spieler-Karte' : 'Player card'}</button></div>` })
        : V === 'pair' ? tbl('rg_pair', [['nm', de ? 'Kommandanten' : 'Commanders', (r) => prN(r.h), 1], ['np', de ? 'Spieler' : 'Players', (r) => r.np, -1], ['n', de ? 'Märsche' : 'Marches', (r) => r.n, -1], cF, cC, cS, cK, cU], by((x) => hk(x.h)).map((r) => Object.assign(r, { h: r.L[0].h, nm: heroName(r.L[0].h[0]) + ' ' + heroName(r.L[0].h[1]), low: r.nc < 20 || r.np < 3 })), { so: ['c', 1], n: 15 })
          : tbl('rg_mar', [cT, ['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], cH, cF, cC, cS, cD, cK, cU], T_.map(one_).map((r) => Object.assign(r, { low: r.nc < 5 })).sort((a, b) => (a.c == null ? 99 : a.c) - (b.c == null ? 99 : b.c)).slice(0, 200), { so: ['c', 1], n: 20, at: (q) => `data-alv-mj="${q.i}"` });
      return `<div class="grid ${tmL().length > 1 ? 'sm:grid-cols-2' : ''} gap-3 mb-3">${tmL().map((a) => { const q = tStat(A.filter((x) => x.a === a)); return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="alv-kg">${kpi(L01, nS(q.f))}${kpi(de ? 'danach alle' : 'then every', nS(q.c))}${kpi(de ? 'Wut genutzt' : 'rage used', pct(q.u))}${kpi(de ? 'Skills gezündet' : 'skills fired', fmtN(q.k))}</div></div>`; }).join('')}</div>
        <div class="mb-2">${segB('data-alv-tv', [['pl', de ? 'Spieler' : 'Players'], ['mar', de ? 'Märsche' : 'Marches'], ['pair', de ? 'Kommandanten-Paare' : 'Commander pairs']], V)}</div>${T1}`
        + note(de ? '„0 → 1. Skill“ = Sekunden vom Kampfbeginn bei 0 % Wut bis zum ersten Skill, aus jedem Kampf, der bei 0 anfängt. „Danach alle“ = Zeit von Skill zu Skill, solange der Marsch ohne Pause kämpft. Beide Werte ohne Ausreißer, dahinter klein die Zahl der Messungen. „Skills in 60 s“ = so viele Skills passen in eine Minute Dauerkampf. „Gegen gleiches Paar“ vergleicht mit allen Märschen derselben zwei Kommandanten in diesem Match. Blasse Zeilen = wenig Daten, sie stehen deshalb unten. Rallys zählen nicht mit. Spieler anklicken = seine Märsche, Marsch anklicken = zum ersten Kampf springen.' : '“0 → 1st skill” = seconds from the start of a fight at 0% rage to the first skill, from every fight that starts at 0. “Then every” = time from skill to skill while the march fights without a break. Both without outliers, the small number is the count of measurements. “Skills in 60 s” = skills that fit into one minute of non-stop fighting. “Vs same pair” compares with all marches of the same two commanders in this match. Pale rows = little data, therefore listed last. Rallies are left out. Click a player for the marches, click a march to jump to its first fight.');
    }
    // ---- Detail-Ansicht rechts neben der Karte (im Vollbild ein eigenes Fenster): genau ein Thema, ausführlich und live
    const MIX = new Map(R.m.map((m, i) => [m, i])), dOn = (m) => isOnM(m) && (!D.only || !!(S.sel && S.sel.m === m)), dSel = (m) => !!(S.sel && S.sel.m === m);
    const dName = (p) => `<b style="color:${col(plTeam(p)).l}">${esc(plName(p))}</b>`, dPair = (h) => esc(heroName(h[0])) + (h[1] ? ' + ' + esc(heroName(h[1])) : ''), dSec = (d) => Math.max(1, Math.ceil(d / 10)) + ' s';
    const dHead = (m, r) => `<button type="button" data-alv-dj="${MIX.get(m)}" class="alv-dh" title="${de ? 'auf der Karte zeigen' : 'show on the map'}"><span class="min-w-0"><span class="block truncate">${dName(m.p)}${m.mem ? ' 🔺' : ''}</span><span class="block truncate text-[10px] text-slate-400">${dPair(m.h)}</span></span><span class="shrink-0 text-right tabular-nums text-slate-300">${r}</span></button>`;
    const dBox = (x, on) => `<div class="alv-dc${on ? ' alv-on' : ''}">${x}</div>`, dNone = (x) => `<div class="px-2 py-3 text-slate-500">${x}</div>`, dSum = (x) => `<div class="alv-dsu">${x}</div>`, dLine = (ic, a, b, c) => `<div class="alv-dl"><span class="shrink-0">${ic}</span><span class="min-w-0 flex-1">${a}${b ? ` <span class="text-slate-400">${b}</span>` : ''}</span><span class="shrink-0 tabular-nums text-slate-300">${c || ''}</span></div>`;
    const dTeams = (l, a, b) => dSum(`<span class="text-slate-400">${l}</span> <b style="color:${COL[0].l}">${esc((R.al[0] || {}).tag || 'A')} ${a}</b> <span class="text-slate-600">·</span> <b style="color:${COL[1].l}">${esc((R.al[1] || {}).tag || 'B')} ${b}</b>`);
    const dField = () => (S._alive || []).filter((m) => (m.a === 0 || m.a === 1) && !m.rb), dTop = (A) => A.sort((x, y) => (dSel(y.m) ? 1 : 0) - (dSel(x.m) ? 1 : 0) || y.n - x.n || plName(x.m.p).localeCompare(plName(y.m.p)) || MIX.get(x.m) - MIX.get(y.m));
    const dNoSel = () => (D.only && !(S.sel && S.sel.m) ? dNone(de ? '👆 Klicke einen Marsch auf der Karte an.' : '👆 Click a march on the map.') : '');
    const dUniq = (L_) => { const G = new Map(); for (const x of L_) { const k = x[0] + '|' + x[1] + '|' + x[4] + '|' + x[3].p, q = G.get(k); if (q) q[2] = Math.max(q[2], x[2]); else G.set(k, x.slice()); } return [...G.values()]; };
    function dbSums(L_, pn) {   // Summe je Wirkung; derselbe Kommandant zählt einmal, auch wenn ihn zwei Spieler nutzen (Wut-Abzug zählt jedes Mal)
      const G = new Map(), add = (c, k, v) => { let q = G.get(c); if (!q) { q = { n: 0, m: new Map() }; G.set(c, q); } q.n++; q.m.set(k, Math.max(q.m.get(k) || 0, v)); }; L_.forEach((x, i) => add(x[0], DBN[x[0]] && DBN[x[0]][3] === 'z' ? i : x[4] + '|' + x[5], x[1])); if (pn >= 3) add(10102, 'pin', pinPct(pn) / 100);
      return [...G.entries()].map(([c, q]) => `<span class="alv-dt1">${dbIc(c, 11)} ${esc(dbLbl(c, [...q.m.values()].reduce((x, y) => x + y, 0)))}${q.n > 1 ? ` <span class="text-slate-400">×${q.n}</span>` : ''}</span>`).join('');
    }
    function detDb(t) {
      const A = dField(), n = [0, 0], all = []; for (const m of A) { const L_ = dUniq(dbAt(m, t)), pn = pinAt(m, t); if (!L_.length && pn < 3) continue; n[m.a]++; all.push([m, L_, pn]); }
      let o = dTeams(de ? 'Märsche mit Debuffs:' : 'Marches with debuffs:', n[0], n[1]);
      if ((R.v || 0) < 7) o += dSum(`<span class="text-amber-200">${de ? 'Altes Replay: ohne Prozentwerte. Lade es einmal neu hoch, dann stimmen auch die Stärken.' : 'Old replay: no values. Upload it once more to get the strengths too.'}</span>`);
      if (D.v === 'out') {
        const G = new Map(); for (const [m, L_] of all) for (const x of L_) { const c = x[3]; if (!dOn(c)) continue; let q = G.get(c); if (!q) { q = { m: c, t: new Map(), n: 0 }; G.set(c, q); } let z = q.t.get(x[0]); if (!z) { z = { v: 0, s: new Set() }; q.t.set(x[0], z); } z.v = Math.max(z.v, x[1]); z.s.add(m); }
        const L2 = dTop([...G.values()].map((q) => { const s_ = new Set(); for (const z of q.t.values()) for (const m of z.s) s_.add(m); q.n = s_.size; return q; }));
        return o + (dNoSel() || (L2.length ? L2.slice(0, 40).map((q) => dBox(dHead(q.m, `<b class="text-red-200">${q.n}</b> ${de ? (q.n === 1 ? 'Marsch' : 'Märsche') : q.n === 1 ? 'march' : 'marches'}`) + [...q.t.entries()].sort((a, b) => b[1].s.size - a[1].s.size).map(([c, z]) => { const N_ = [...new Set([...z.s].map((m) => m.p))]; return dLine(dbIc(c), `<span class="text-red-200">${esc(dbLbl(c, z.v))}</span>`, N_.slice(0, 4).map((p) => esc(plName(p))).join(', ') + (N_.length > 4 ? ` +${N_.length - 4}` : ''), z.s.size + '×'); }).join(''), dSel(q.m))).join('') : dNone(de ? 'Gerade verursacht niemand Debuffs.' : 'Nobody is causing debuffs right now.')));
      }
      const L_ = dTop(all.filter(([m]) => dOn(m)).map(([m, l, pn]) => ({ m, l, pn, n: l.length + (pn >= 3 ? 1 : 0) })));
      return o + (dNoSel() || (L_.length ? L_.slice(0, 60).map((q) => dBox(dHead(q.m, `<b class="text-red-200">${q.n}</b> ${de ? (q.n === 1 ? 'Debuff' : 'Debuffs') : q.n === 1 ? 'debuff' : 'debuffs'}`) + (q.n > 1 ? `<div class="flex flex-wrap gap-1 px-2 pb-1" title="${de ? 'Alles zusammengezählt. Derselbe Kommandant zählt dabei nur einmal.' : 'Everything added up. The same commander counts only once.'}"><span class="text-[10px] text-slate-500">${de ? 'Summe' : 'Sum'}</span>${dbSums(q.l, q.pn)}</div>` : '')
        + (q.pn >= 3 ? dLine(dbIc(10102), `<span class="text-red-200">${esc(dbLbl(10102, pinPct(q.pn) / 100))}</span>`, `${de ? 'eingekesselt von' : 'surrounded by'} ${q.pn}`, '') : '')
        + q.l.map((x) => dLine(dbIc(x[0]), `<span class="text-red-200">${esc(dbLbl(x[0], x[1]))}</span>`, `<span style="color:${col(x[3].a).l}">${esc(plName(x[3].p))}</span> · ${esc(heroName(x[4]))}${x[5] ? (de ? ' (Rüstung)' : ' (armament)') : ''}`, dSec(x[2] - t))).join(''), dSel(q.m))).join('') : dNone(de ? 'Gerade hat niemand Debuffs.' : 'Nobody has debuffs right now.')));
    }
    const buAt = (m, t) => { const G = new Map(); for (const x of m.bu || []) { const c = R.m[x[0]]; if (!c || c.a !== m.a) continue; for (let k = 2; k + 2 < x.length; k += 3) if (x[k] <= t && t <= x[k + 1]) { const q = G.get(c.p + '|' + x[1]); if (q) q[2] = Math.max(q[2], x[k + 1]); else G.set(c.p + '|' + x[1], [c, x[1], x[k + 1]]); break; } } return [...G.values()]; };
    function detBu(t) {
      if (!has6) return noV6; const n = [0, 0], all = []; for (const m of dField()) { const L_ = buAt(m, t), F = (m._fx || []).filter((f) => f[0] <= t && t <= f[1]); if (!L_.length && !F.length) continue; n[m.a]++; all.push([m, L_, F]); }
      const o = dTeams(de ? 'Märsche mit Buffs:' : 'Marches with buffs:', n[0], n[1]);
      if (D.v === 'out') {
        const G = new Map(); for (const [m, L_] of all) for (const x of L_) { const c = x[0]; if (!dOn(c)) continue; const q = G.get(c) || { m: c, h: new Map(), s: new Set(), n: 0 }; G.set(c, q); q.s.add(m); q.n = q.s.size; let z = q.h.get(x[1]); if (!z) { z = new Set(); q.h.set(x[1], z); } z.add(m.p); }
        const L2 = dTop([...G.values()]); return o + (dNoSel() || (L2.length ? L2.slice(0, 40).map((q) => dBox(dHead(q.m, `<b class="text-emerald-200">${q.n}</b> ${de ? (q.n === 1 ? 'Marsch' : 'Märsche') : q.n === 1 ? 'march' : 'marches'}`) + [...q.h.entries()].map(([h, s_]) => dLine('▲', `<span class="text-emerald-200">${esc(heroName(h))}</span>`, [...s_].slice(0, 5).map((p) => esc(plName(p))).join(', ') + (s_.size > 5 ? ` +${s_.size - 5}` : ''), s_.size + '×')).join(''), dSel(q.m))).join('') : dNone(de ? 'Gerade bufft niemand andere.' : 'Nobody is buffing others right now.')));
      }
      const L_ = dTop(all.filter(([m]) => dOn(m)).map(([m, l, f]) => ({ m, l, f, n: l.length + f.length })));
      return o + (dNoSel() || (L_.length ? L_.slice(0, 60).map((q) => dBox(dHead(q.m, `<b class="text-emerald-200">${q.n}</b> Buff${q.n === 1 ? '' : 's'}`) + q.f.map((f) => dLine(skSvg(f[2], 13), `<span class="text-gold-200">${esc(skillName(f[2]))}</span>`, 'Ark-Skill', dSec(f[1] - t))).join('') + q.l.map((x) => dLine('▲', `<span class="text-emerald-200">${esc(heroName(x[1]))}</span>`, (de ? 'von ' : 'from ') + `<span style="color:${col(x[0].a).l}">${esc(plName(x[0].p))}</span>`, dSec(x[2] - t))).join(''), dSel(q.m))).join('') : dNone(de ? 'Gerade hat niemand Buffs von anderen.' : 'Nobody has buffs from others right now.')));
    }
    let CAST = null; const castIn = (a, t0, t1) => { if (!CAST) { CAST = [[], []]; for (const m of R.m) if (m.rg && !m.rb && CAST[m.a]) CAST[m.a].push(...tempoOf(m).k); CAST.forEach((x) => x.sort((p, q) => p - q)); } let n = 0; for (const x of CAST[a] || []) { if (x > t1) break; if (x > t0) n++; } return n; };
    function detRg(t) {
      if (!has6) return noV6; const L_ = []; for (const m of dField()) { if (!m.rg || !dOn(m)) continue; const v = rageAt(m, t); if (!(v > 0)) continue; const T = tempoOf(m), c = midOf(T.c) || (pairT(m.h) || {}).c || 7; L_.push({ m, v, c, w: v >= 97 ? 0 : (100 - v) / 100 * c, k: T.k.filter((x) => x <= t).length, f: midOf(T.f), cc: midOf(T.c) }); }
      L_.sort((a, b) => (dSel(b.m) ? 1 : 0) - (dSel(a.m) ? 1 : 0) || b.v - a.v || MIX.get(a.m) - MIX.get(b.m)); const n1 = (v) => v.toFixed(1).replace('.', DZ);
      return dTeams(de ? 'Skills in den letzten 30 s:' : 'Skills in the last 30 s:', castIn(0, t - 300, t), castIn(1, t - 300, t)) + (dNoSel() || (L_.length ? L_.slice(0, 60).map((q) => dBox(dHead(q.m, `<b class="${q.v >= 97 ? 'text-red-300' : 'text-amber-300'}">${Math.round(q.v)} %</b><span class="block text-[10px] text-slate-400">${q.v >= 97 ? (de ? 'Skill bereit' : 'skill ready') : (de ? 'Skill in ≈ ' : 'skill in ≈ ') + n1(q.w) + ' s'}</span>`)
        + `<div class="alv-mx h-1.5 rounded bg-ink-800 overflow-hidden"><div class="h-full" style="width:${Math.round(q.v)}%;background:${q.v >= 97 ? '#ff4d4d' : '#facc15'}"></div></div><div class="px-2 pb-1.5 text-[10px] text-slate-400">${q.k}× ${de ? 'gezündet' : 'fired'}${q.f != null ? ` · 0 → ${de ? '1. Skill' : '1st skill'} ${n1(q.f)} s` : ''}${q.cc != null ? ` · ${de ? 'danach alle' : 'then every'} ${n1(q.cc)} s` : ''}</div>`, dSel(q.m))).join('') : dNone(de ? 'Gerade sammelt niemand Wut.' : 'Nobody is building rage right now.')));
    }
    function detDm(t) {
      if (!R.dmg.length) return noV6; const sm = D.only && S.sel && S.sel.m, L_ = []; const t0 = Math.max(0, t - 600), tm = [0, 0];
      R.pl.forEach((p, i) => { if (p[2] !== 0 && p[2] !== 1) return; const a = ksAt(i, t), b = ksAt(i, t0), k = a[0] - b[0], s_ = a[1] - b[1]; tm[p[2]] += k; if (sm ? sm.p !== i : S.pl >= 0 ? S.pl !== i : S.team >= 0 && S.team !== p[2]) return; if (a[0] + a[1] < 1) return; L_.push([i, k, s_, a]); });
      L_.sort((x, y) => y[1] - x[1] || y[3][0] - x[3][0]); const mx = Math.max(1, ...L_.map((x) => Math.max(x[1], x[2]))), bar = (v, c) => `<div class="h-1.5 rounded bg-ink-800 overflow-hidden"><div class="h-full" style="width:${Math.round(100 * v / mx)}%;background:${c}"></div></div>`;
      const s0 = S.sel && S.sel.m && S.sel.m.dt ? S.sel.m : null; let o = dTeams(de ? 'Kills ≈ letzte Minute:' : 'Kills ≈ last minute:', fmtK(tm[0]), fmtK(tm[1])) + dNoSel();
      if (s0) o += dBox(dHead(s0, `<span class="text-[10px] text-slate-400">${de ? 'ganzer Marsch' : 'whole march'}</span>`) + `<div class="px-2 pb-1.5 text-[10px] text-slate-400">${de ? 'gemacht' : 'dealt'} ${fmtK(s0.dt.slice(0, 4).reduce((a, b) => a + b, 0))}${dmgBar(s0.dt.slice(0, 4), 6)}<div class="mt-1">${de ? 'kassiert' : 'taken'} ${fmtK(s0.dt.slice(4).reduce((a, b) => a + b, 0))}</div>${dmgBar(s0.dt.slice(4), 6)}<div class="flex flex-wrap gap-x-2 mt-0.5">${DMGA.map((n, i) => `<span><span style="color:${DMGC[i]}">■</span> ${n}</span>`).join('')}</div></div>`, true);
      return o + (L_.length ? L_.slice(0, 60).map(([i, k, s_, a]) => dBox(`<button type="button" data-alv-only="${i}" class="alv-dh"><span class="min-w-0 truncate">${dName(i)}</span><span class="shrink-0 text-right tabular-nums text-[10px] text-slate-400">${de ? 'gesamt' : 'total'} ${fmtK(a[0])} : ${fmtK(a[1])} · <b class="${tradeCls(a)}">${tradeTxt(a)}</b></span></button><div class="grid grid-cols-2 gap-2 px-2 pb-1.5 text-[10px] text-slate-400"><div>${de ? 'Kills' : 'kills'} <b class="text-slate-100">+${fmtK(k)}</b>${bar(k, '#34d399')}</div><div>${de ? 'eigene Schwerverw.' : 'own wounded'} <b class="text-slate-100">+${fmtK(s_)}</b>${bar(s_, '#f87171')}</div></div>`, sm && sm.p === i)).join('') : sm || !D.only ? dNone(de ? 'Noch kein Schaden.' : 'No damage yet.') : '');
    }
    function detRy(t) {
      if (!R.ry.length) return dNone(de ? 'Keine Rally-Daten in diesem Replay.' : 'No rally data in this replay.'); const inR = (r) => { const m = r[5] >= 0 ? R.m[r[5]] : null; if (D.only) return !!(m && dSel(m)); if (S.pl >= 0) return r[2] === S.pl || !!(m && m.mem && m.mem.some((q) => q[0] === S.pl)); return S.team < 0 || r[3] === S.team; }, now_ = rallyNow(t).filter(inR), old = R.ry.filter((r) => r[7] <= t && inR(r)).slice(-6).reverse(), won = [0, 0], tot = [0, 0]; for (const r of R.ry) { if (r[0] > t) break; tot[r[3]]++; if (r[6] === 'erobert' && r[7] <= t) won[r[3]]++; }
      const jb = (r, m, x) => (m && live(m, t) ? dHead(m, x) : `<button type="button" data-alv-dxy="${r[8]}|${r[9]}" class="alv-dh"><span class="min-w-0"><span class="block truncate">${dName(r[2])} 🔺</span></span><span class="shrink-0 text-right tabular-nums text-slate-300">${x}</span></button>`);
      return dTeams(de ? 'Rallys erobert / gestartet:' : 'Rallies won / started:', `${won[0]}/${tot[0]}`, `${won[1]}/${tot[1]}`) + dNoSel() + (now_.length ? now_.map((r) => { const m = r[5] >= 0 ? R.m[r[5]] : null, wt = r[1] < 0 || t < r[1]; return dBox(jb(r, m, wt ? (de ? 'Start in ' : 'starts in ') + Math.max(0, Math.ceil((r[0] + 600 - t) / 10)) + ' s' : m ? fmtN(trAt(m.tr, t) || 0) : (de ? 'unterwegs' : 'on the way')) + dLine('🎯', `<b>${esc(ryGoal(r))}</b>`, m && m.mem ? `${m.mem.length} ${de ? 'Spieler' : 'players'}` : '', '') + (() => { const y = ryInfo()[R.ry.indexOf(r)]; return (y.wait && t >= r[0] + 600 ? dLine('⏳', `<span class="text-amber-200">${de ? 'wartet' : 'waited'}${y.who >= 0 ? ` ${de ? 'auf' : 'for'} ${esc(plName(y.who))}` : ''}</span>`, '', y.wait + ' s') : '') + y.mem.filter((q) => q.t == null || q.t <= t).map((q, i) => dLine(i ? '·' : '👑', `<span style="color:${col(plTeam(q.p)).l}">${esc(plName(q.p))}</span>`, dPair(q.h), q.n ? fmtK(q.n) : '')).join(''); })(), m && dSel(m)); }).join('') : D.only && !(S.sel && S.sel.m) ? '' : dNone(de ? 'Gerade läuft keine Rally.' : 'No rally right now.'))
        + (old.length ? dSum(`<span class="text-slate-400">${de ? 'Zuletzt' : 'Recently'}</span>`) + old.map((r) => dLine('🔺', dName(r[2]), '→ ' + esc(ryGoal(r)) + ` <span class="${RES[r[6]][1]}">${RES[r[6]][0]}</span>`, mmss((clockEnd - r[7]) / 10))).join('') : '');
    }
    function detGa(t) {
      const n = [0, 0], L_ = []; for (const bi of GORD) { const o = ownerAt(bi, t); if (o !== 0 && o !== 1) continue; const G = R.gd[bi], k = G && G.length ? lastIdx(G, t) : -1, M_ = k < 0 ? [] : G[k][1], tr = M_.reduce((z, x) => z + x[3], 0); n[o] += tr; if (S.pl >= 0 ? !M_.some((x) => x[0] === S.pl) : S.team >= 0 && S.team !== o) continue; if (!M_.length && !garAt(bi, t)) continue; L_.push([bi, o, tr]); }
      return dTeams(de ? 'Truppen in Garnisonen:' : 'Troops in garrisons:', fmtS(n[0]), fmtS(n[1])) + (L_.length ? L_.map(([bi, o, tr]) => dBox(`<button type="button" data-alv-dbj="${bi}" class="alv-dh"><span class="min-w-0 truncate"><b class="text-gold-200">${esc(bldN(bi))}</b> <span style="color:${col(o).l}">${esc((R.al[o] || {}).tag)}</span></span><span class="shrink-0 tabular-nums text-slate-300">${tr ? fmtN(tr) : garAt(bi, t) + '×'}</span></button><div class="px-2 pb-1.5 text-[11px]">${garList(bi, t).replace(/^<div class="mt-1.5 text-gold-300">.*?<\/div>/, '')}</div>`, S.sel && S.sel.b === bi)).join('') : dNone(de ? 'Gerade steht niemand in einer Garnison.' : 'No garrisons right now.'));
    }
    function detAk(t) {
      if (!has6) return noV6; let o = ''; for (const a of [0, 1]) { if (S.team >= 0 && S.team !== a) continue; const e = enAt(a, t), M_ = readyAt(a, t), el = eneticLeft(a, t), bo = bonusAt(a, t);
        o += dBox(`<div class="alv-dh"><b style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</b><span class="tabular-nums">${e ? `⚡ <b class="${e[0] >= 199.9 ? 'text-red-300' : 'text-amber-300'}">${Math.floor(e[0] + 0.05)}</b> / ${EMAX}` : ''}</span></div>${e ? `<div class="alv-mx h-1.5 rounded bg-ink-800 overflow-hidden"><div class="h-full" style="width:${Math.round(100 * e[0] / EMAX)}%;background:#facc15"></div></div>` : ''}${el || bo > 1 || (e && e[1]) ? `<div class="px-2 pb-1 text-[10px] text-amber-200">${[el ? 'Energetic ' + mmss(el) : '', bo > 1 ? (de ? 'Aufhol-Bonus ×' : 'catch-up ×') + bo.toFixed(1).replace('.', DZ) : '', e && e[1] ? (de ? 'nächster Skill gratis' : 'next skill free') : ''].filter(Boolean).join(' · ')}</div>` : ''}`
          + SORD.filter((s) => M_.has(s)).map((s) => { const c = M_.get(s), I = SKI[s] || [0, 0], wait = c[3] > 0 ? 0 : Math.max(0, (c[4] - t) / 10), miss = c[3] > 0 && e && !e[1] && I[0] ? Math.max(0, Math.ceil(I[0] - e[0])) : 0; return dLine(skSvg(s, 14), esc(skillName(s)), I[0] ? `⚡${I[0]}` : '', wait > 0 ? (c[4] <= clockEnd ? mmss(wait) : '–') : miss ? `<span class="text-amber-300">${de ? 'fehlt' : 'needs'} ${miss}</span>` : `<b class="text-emerald-300">${c[3] > 1 ? '×' + c[3] + ' ' : ''}${de ? 'bereit' : 'ready'}</b>`); }).join('')); }
      const U = R.as.filter((u) => u[0] <= t && u[2] !== 53 && (S.team < 0 || u[1] === S.team) && (S.pl < 0 || u[3] === S.pl)).slice(-12).reverse();
      return o + dSum(`<span class="text-slate-400">${de ? 'Zuletzt gezündet' : 'Last used'}</span>`) + (U.length ? U.map((u) => { const I = SKI[u[2]], left = I && I[3] ? u[0] + I[3] * 10 - t : 0; return dBox(`<button type="button" data-alv-sku="${R.as.indexOf(u)}" class="alv-dh" title="${u[4] != null ? (de ? 'auf der Karte zeigen' : 'show on the map') : (de ? 'betroffene Märsche aufleuchten lassen' : 'highlight the affected marches')}"><span class="min-w-0 flex items-center gap-1.5">${skSvg(u[2], 15)}<span class="min-w-0"><span class="block truncate">${esc(skillName(u[2]))} ${skTag(u[2])}</span><span class="block truncate text-[10px] text-slate-400">${u[3] >= 0 ? dName(u[3]) : esc((R.al[u[1]] || {}).tag)}</span></span></span><span class="shrink-0 text-right tabular-nums">${hitN(u) || u[6] === 'team' ? `<b class="text-gold-200">${hitTxt(u)}</b>` : ''}<span class="block text-[10px] text-slate-400">${left > 0 ? (de ? 'wirkt noch ' : 'active ') + dSec(left) : mmss((clockEnd - u[0]) / 10)}</span></span></button><div class="px-2 pb-1.5 text-[11px] text-slate-400">${esc(skillTxt(u[2]))}</div>`, left > 0); }).join('') : dNone(de ? 'Noch kein Ark-Skill.' : 'No Ark skill yet.'));
    }
    function detGt(t) {
      const c = carryAt(t), nx = nextWave(t), L_ = []; for (const x of trips()) { if (x.t0 > t) break; if (t >= (x.te == null ? x.tl + 900 : x.te) || (x.lost && t >= x.tl)) continue; if (gotAt(x, t) < 1 && !x.L.some((z) => z.amt > 0 && z.t0 <= t && t < z.t1)) continue; const M_ = x.ms.map((i) => R.m[i]).concat(x.rb || []), m = M_.find((q) => q.s <= t && t <= q.e) || null; if (D.only ? !(S.sel && S.sel.m && (M_.includes(S.sel.m) || S.sel.m.p === x.p)) : S.pl >= 0 ? S.pl !== x.p : S.team >= 0 && S.team !== x.a) continue; const g = gotAt(x, t), q = x.L.find((z) => z.t0 <= t && t < z.t1); L_.push({ x, m, g, q }); }
      L_.sort((a, b) => (b.x.late ? 1 : 0) - (a.x.late ? 1 : 0) || b.g - a.g);
      return dTeams(de ? 'Proviant unterwegs:' : 'Provisions on the way:', fmtN(c[0][0]), fmtN(c[1][0])) + (nx ? dSum(`🌊 ${de ? 'Nächste Welle in' : 'Next wave in'} <b class="text-gold-200 tabular-nums">${mmss((nx.t - t) / 10)}</b> <span class="text-slate-400">· ${lvN(nx.n, ' · ')}</span>`) : '') + provLost().filter((q) => q.t <= t && t - q.t < 3000 && (S.team < 0 || q.a === S.team)).map((q) => dLine('💀', dName(q.p), de ? 'im Feld besiegt, Ladung weg' : 'defeated in the field, load gone', `<b class="text-red-300">−${fmtN(q.n)}</b> ${ck(q.t)}`)).join('') + dNoSel() + (L_.length ? L_.slice(0, 60).map(({ x, m, g, q }) => { const r = q ? R.rs[q.ri] : null, w = r ? `${de ? 'sammelt Stufe' : 'gathers level'} ${r[0]} · ${Math.round(q.amt * (t - q.t0) / Math.max(1, q.t1 - q.t0))}/${Math.round(q.amt)}` : t >= x.tl ? (x.dead && t >= (x.rb ? x.rb.s : x.tl) ? '☠ ' : '') + (de ? 'auf dem Heimweg' : 'on the way home') + (x.te != null ? `, ${de ? 'da um' : 'home at'} ${mmss(Math.max(0, clockEnd - x.te) / 10)}` : '') : (de ? 'läuft zum nächsten Platz' : 'walks to the next spot'), rt_ = `<b class="text-emerald-200">${fmtN(Math.round(g))}</b><span class="block text-[10px] text-slate-400">≈ ${fmtN(Math.round(g * x.f))} ${de ? 'Punkte' : 'points'}</span>`;
        return dBox((m ? dHead(m, rt_) : `<button type="button" ${r ? `data-alv-dxy="${r[1]}|${r[2]}"` : ''} class="alv-dh"><span class="min-w-0"><span class="block truncate">${dName(x.p)}</span><span class="block truncate text-[10px] text-slate-400">${dPair(x.h)}</span></span><span class="shrink-0 text-right tabular-nums">${rt_}</span></button>`) + dLine('🌾', w, '', x.late ? `<span class="text-red-300">⏰ ${de ? 'zu spät' : 'too late'}</span>` : ''), m && dSel(m)); }).join('') : D.only && !(S.sel && S.sel.m) ? '' : dNone(de ? 'Gerade sammelt niemand.' : 'Nobody is gathering right now.'));
    }
    const DFN = { db: detDb, bu: detBu, rg: detRg, dm: detDm, ry: detRy, ga: detGa, ak: detAk, gt: detGt };
    let detAt = 0;
    function det(force) {
      if (OV) return; const pk = pickOn(), k = S.kino ? (pk ? 'sel' : D.f) : D.k; if (!S.kino && pk) return; const el = S.kino ? (D.open || pk ? $('[data-alv-wbody]') : null) : DFN[k] ? $('[data-alv-dbody]') : null; if (!el || (S._hold && !force) || !S._alive) return; const nw = nowMs(); if (!force && S.play && nw - detAt < 350) return; detAt = nw;
      let h; if (k === 'tick') { ticker(); h = $('[data-alv-tick]').innerHTML; } else if (k === 'sel') { selInfo(); h = `<div class="p-1.5 text-xs text-slate-400">${S.lastSel}</div>`; } else h = DFN[k](S.t); if (h !== el._h) { const y = el.scrollTop; el.innerHTML = h; el._h = h; el.scrollTop = y; }
    }
    function detCtl() {   // feste Knöpfe über der Liste, Auswahl und Sichtbarkeit
      const k = S.kino ? D.f : D.k, html = (['db', 'bu', 'rg', 'dm', 'ry', 'gt'].includes(k) ? `<button type="button" data-alv-donly aria-pressed="${!!D.only}" class="alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">👆 ${de ? 'nur angeklickter Marsch' : 'clicked march only'}</button>` : '') + (k === 'db' || k === 'bu' ? `<span class="alv-seg">${[['in', de ? 'wer sie hat' : 'who has them'], ['out', de ? 'von wem' : 'who causes them']].map(([v, l]) => `<button type="button" data-alv-dv="${v}" aria-pressed="${(D.v === 'out') === (v === 'out')}" class="alv-chip" style="padding:.12rem .5rem">${l}</button>`).join('')}</span>` : '');
      const sd = $('.alv-side'), on = !S.kino && k !== 'tick'; sd.classList.toggle('alv-det', on); sd.classList.toggle('alv-dsel', on && k === 'sel'); host.querySelectorAll('[data-alv-dctl]').forEach((x) => { const z = !!S.kino === !!x.closest('.alv-side') ? '' : html; x.innerHTML = z; x.classList.toggle('hidden', !z); }); host.querySelectorAll('[data-alv-dk]').forEach((x) => { x.value = x.closest('.alv-side') ? D.k : D.f; });
      const w = $('[data-alv-win]'), sh = !!(S.kino && (D.open || pickOn())); w.classList.toggle('hidden', !sh); w.classList.toggle('alv-pick', sh && pickOn()); host.querySelectorAll('.alv-ctl [data-alv-wbtn]').forEach((x) => x.setAttribute('aria-pressed', String(!!D.open))); if (sh) winPos(); saveD(); S.lastSel = '#'; if (!S.kino) hudAt = 0; if (S._alive) { selInfo(); det(true); }
    }
    function winPos() {   // Fenster im Vollbild: Platz und Größe merken, immer ganz im Bild halten
      const q = $('.alv-mapwrap').getBoundingClientRect(), W = q.width, H = q.height; if (!(W > 50)) return; const d = D.w || (W < 640 ? [8, H * 0.42, W - 60, H * 0.5] : [W - 350 - 58, Math.min(165, H * 0.2), 350, Math.min(440, H * 0.52)]); const w = Math.max(220, Math.min(W - 8, d[2])), h = Math.max(150, Math.min(H - 8, d[3])), x = Math.max(4, Math.min(W - w - 4, d[0])), y = Math.max(4, Math.min(H - h - 4, d[1])); const s = $('[data-alv-win]').style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px'; return [x, y, w, h];
    }
    { const w = $('[data-alv-win]'); let g = null;
      w.addEventListener('pointerdown', (e) => { e.stopPropagation(); const rs = e.target.closest('[data-alv-wrs]'), mv = e.target.closest('[data-alv-wmv]'); if (!rs && (!mv || e.target.closest('select,button'))) return; e.preventDefault(); g = { rs, x: e.clientX, y: e.clientY, p: winPos() }; w.setPointerCapture(e.pointerId); });
      w.addEventListener('pointermove', (e) => { if (!g || !g.p) return; const dx = e.clientX - g.x, dy = e.clientY - g.y, p = g.p; D.w = g.rs ? [p[0], p[1], p[2] + dx, p[3] + dy] : [p[0] + dx, p[1] + dy, p[2], p[3]]; D.w = winPos(); });
      const up = () => { if (g) { g = null; saveD(); } }; w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up); ['wheel', 'dblclick'].forEach((n) => w.addEventListener(n, (e) => e.stopPropagation(), { passive: true }));
      host.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('[data-alv-dbody],[data-alv-wbody]')) { S._hold = true; const off = () => { window.removeEventListener('pointerup', off); window.removeEventListener('pointercancel', off); setTimeout(() => { S._hold = false; }, 80); }; window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off); } }, true); }
    // ---- Statistik
    // ======================================================================
    //  Statistik unter der Karte: ein Bauplan für alle Tabellen, eine Team-Auswahl für alle Reiter
    // ======================================================================
    const TDE = de ? { end: 'Endstand, woher die Punkte kommen und die Auszeichnungen', bld: 'Wer hielt was wie lange, warum ging es verloren und jeder Kampf an einem Gebäude', rally: 'Start, Ankunft, wer dabei war, auf wen gewartet wurde und ob sie geklappt hat', gat: 'Punkte aus Proviant, Wellen, Reste auf der Karte und verlorene Ladungen', hl: 'Gespeicherte und automatisch gefundene Szenen zum Anspringen', en: 'Energie beider Teams, alle gezündeten Skills und der Rechner', as: 'Jeder Einsatz, wen er getroffen und was er gebracht hat', tb: 'Welche Team-Verstärkung wann lief, und jeder Kampf gegen Anubis', pl: 'Alle Spieler in einer Tabelle, mit Trade', eff: 'Gesamtnote; Spieler anklicken zeigt seine Hauptmärsche', card: 'Alles zu einem Spieler, verglichen mit seinem Team', mar: 'Wie schnell der nächste Marsch losgeht, wie viele draußen sind, wer AFK war', cmp: 'Zwei Spieler nebeneinander', duel: 'Wer gegen wen gewinnt und wer eingekesselt wurde', plan: 'Euer Plan gegen das, was wirklich passiert ist', rg: 'Wie schnell der erste Skill kommt und wie oft danach gezündet wird', hit: 'Wie viele Gegner die Flächen-Skills treffen', cmd: 'Welche Kommandanten-Paare am meisten gebracht haben, mit Trade', best: 'Die stärksten einzelnen Märsche', dt: 'Normaler Angriff, Konter und Skills im Vergleich', buf: 'Wer anderen mit Buffs und Debuffs geholfen hat' }
      : { end: 'Final result, where the points come from and the awards', bld: 'Who held what for how long, why it was lost and every fight at a building', rally: 'Start, arrival, who joined, who it waited for and whether it worked', gat: 'Points from provisions, waves, leftovers on the map and lost loads', hl: 'Saved and automatically found scenes to jump to', en: 'Energy of both teams, every skill used and the calculator', as: 'Every use, whom it hit and what it achieved', tb: 'Which team boost ran when, and every fight against Anubis', pl: 'All players in one table, with trade', eff: 'Overall grade; click a player for the main marches', card: 'Everything about one player, compared with the team', mar: 'How fast the next march leaves, how many are out, who was AFK', cmp: 'Two players side by side', duel: 'Who wins against whom and who got surrounded', plan: 'Your plan compared with what really happened', rg: 'How fast the first skill comes and how often it fires after that', hit: 'How many enemies area skills hit', cmd: 'Which commander pairs achieved most, with trade', best: 'The strongest single marches', dt: 'Normal attack, counter and skills compared', buf: 'Who helped others with buffs and debuffs' };
    const TOLD = { src: 'end', trade: 'pl', idle: 'mar', speed: 'mar', pin: 'duel', aoe: 'hit' };   // frühere Reiter → wo es jetzt steht
    const sT = () => (S.tt === 0 || S.tt === 1 ? S.tt : -1), okT = (a) => (a === 0 || a === 1) && (sT() < 0 || sT() === a), tmL = () => [0, 1].filter(okT), tgN = (a) => esc((R.al[a] || {}).tag || (a ? 'B' : 'A'));
    const pN = (p) => (p >= 0 && R.pl[p] ? `<span style="color:${col(plTeam(p)).l}">${esc(plName(p))}</span>` : '–'), prN = (h) => (h && h[0] ? esc(heroName(h[0])) + (h[1] ? ' <span class="text-slate-500">+</span> ' + esc(heroName(h[1])) : '') : '–'), gN = (v) => `<span class="text-slate-500">${v}</span>`, ck = (t) => mmss(Math.max(0, clockEnd - t) / 10), sS = (v) => (v == null ? '–' : v >= 60 ? mmss(v) : Math.round(v) + ' s'), d1 = (v) => (v == null ? '–' : v.toFixed(1).replace('.', DZ));
    const jB = (t, x, mi, cl) => `<button type="button" data-alv-jt="${Math.round(t)}|${mi == null ? -1 : mi}" class="tabular-nums whitespace-nowrap hover:text-gold-300 ${cl || ''}">▶ ${x == null ? ck(t) : x}</button>`;
    const segB = (at, L_, cur) => `<span class="alv-seg">${L_.map(([v, l]) => `<button type="button" ${at}="${v}" aria-pressed="${String(v) === String(cur)}" class="alv-chip">${l}</button>`).join('')}</span>`;
    const sec = (ti, x, r, c) => `<section class="${c || 'mt-4'}"><div class="flex flex-wrap items-center justify-between gap-2 mb-1"><h4 class="font-semibold text-sm text-slate-100">${ti}</h4>${r || ''}</div>${x}</section>`;
    const fold = (id, ti, x) => `<details class="alv-fo mt-3" data-alv-fo="${id}" ${(S.fo || {})[id] ? 'open' : ''}><summary>${ti}</summary><div class="pt-2">${x()}</div></details>`;
    const foldL = (id, ti, f) => ((S.fo || {})[id] ? fold(id, ti, f) : `<details class="alv-fo mt-3" data-alv-fo="${id}"><summary>${ti}</summary></details>`);   // Inhalt wird erst beim Öffnen gerechnet
    const none = (x) => `<div class="text-xs text-slate-400 py-1">${x}</div>`, note = (x) => `<div class="text-[10px] text-slate-500 mt-1">${x}</div>`;
    const kpi = (l, v, s, c) => `<div class="alv-kpi"><div class="alv-kl">${l}</div><div class="alv-kv" ${c ? `style="color:${c}"` : ''}>${v}</div>${s ? `<div class="alv-ks">${s}</div>` : ''}</div>`;
    // Tabelle: Spalten [Schlüssel, Titel, Anzeige(Zeile), Richtung (−1 = groß zuerst), Erklärung]. Kopf anklicken sortiert, lange Listen zeigen erst die wichtigsten Zeilen.
    //   o: n = Zeilen am Anfang, so = [Schlüssel, Richtung], at(r) = Attribut der Zeile, key(r) + sub(r) = aufklappbares Feld, no = nicht sortierbar
    function tbl(id, cols, rows, o) {
      o = o || {}; const all = rows.length, so = (S.ts || {})[id] || o.so || [cols[0][0], cols[0][3] || 1], [k, d] = so; (S.so_ = S.so_ || {})[id] = so; if (!all) return none(o.none || (de ? 'Noch nichts.' : 'Nothing yet.'));
      if (!o.no) rows = rows.slice().sort((a, b) => (a.low ? 1 : 0) - (b.low ? 1 : 0) || (a[k] == null ? 1 : 0) - (b[k] == null ? 1 : 0) || (typeof a[k] === 'string' && typeof b[k] === 'string' ? a[k].localeCompare(b[k]) : (a[k] || 0) - (b[k] || 0)) * d);
      const n = o.n || 12, op = !!(S.more || {})[id], long = all > n + 3; if (long && !op) rows = rows.slice(0, n); const cur = (S.op || {})[id];
      const tr = (r) => { const ky = o.key ? String(o.key(r)) : null, open = ky != null && o.sub && cur === ky, at = ky != null && o.sub ? `data-alv-op="${id}|${esc(ky)}" aria-expanded="${open}"` : o.at ? o.at(r) : '';
        return `<tr class="border-t border-ink-800 ${at ? 'cursor-pointer hover:bg-ink-900/60' : ''} ${open ? 'alv-opn' : ''}" ${at} ${r.low ? `style="opacity:.6" title="${de ? 'wenig Daten' : 'little data'}"` : ''}>${cols.map(([, , f], j) => `<td class="px-1.5 py-1 whitespace-nowrap ${j ? 'tabular-nums' : ''}">${!j && o.sub ? `<span class="text-slate-500 inline-block w-3">${open ? '▾' : '▸'}</span>` : ''}${f(r)}</td>`).join('')}</tr>${open ? `<tr><td colspan="${cols.length}" class="p-0"><div class="alv-sbx">${o.sub(r)}</div></td></tr>` : ''}`; };
      return `<div class="overflow-x-auto ${op && all > 25 ? 'max-h-[34rem] overflow-y-auto' : ''}"><table class="w-full text-xs"><thead><tr class="text-slate-400">${cols.map(([c, l, , dd, ti]) => (o.no ? `<th class="text-left px-1.5 py-1 whitespace-nowrap font-medium" ${ti ? `title="${esc(ti)}"` : ''}>${l}</th>` : `<th class="alv-th text-left px-1.5 py-1 whitespace-nowrap font-medium" data-alv-ts="${c}|${dd || -1}|${id}" ${ti ? `title="${esc(ti)}"` : ''} aria-sort="${k === c ? (d > 0 ? 'ascending' : 'descending') : 'none'}">${l}${k === c ? (d > 0 ? ' ▲' : ' ▼') : ''}</th>`)).join('')}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>${long ? `<button type="button" data-alv-more="${id}" class="alv-more">${op ? (de ? 'Weniger zeigen' : 'Show less') : (de ? `Alle ${all} zeigen` : `Show all ${all}`)}</button>` : ''}`;
    }
    // ---- Ausrüstung eines Leaders (ab Format 8). Für die Teile gibt es in den Dateien nur Nummern.
    const EQN = {}, ARE = { 3: de ? 'Angriff' : 'attack', 4: de ? 'Verteidigung' : 'defense', 5: de ? 'Leben' : 'health', 6: de ? 'Marschtempo' : 'march speed' }, ARX = { 10002: de ? 'aller Schaden' : 'all damage', 8000: de ? 'Wut' : 'rage' };
    const arN = (id) => ARX[id] || (ARE[Math.floor(id / 1000)] ? ARE[Math.floor(id / 1000)] : (de ? 'Wirkung ' : 'effect ') + id);
    function gearHtml(i) {
      const g = i >= 0 ? (R.ge || [])[i] : null; if (!g) return ''; const A = new Map(); for (const w of g[5]) for (let k = 3; k + 1 < w.length; k += 2) A.set(arN(w[k]), (A.get(arN(w[k])) || 0) + w[k + 1]);
      return `<div class="alv-gear"><div>🛡 <b>${pN(g[0])}</b> ${prN([g[1], g[2]])}${g[3] ? ` · ${de ? 'Formation' : 'formation'} ${g[3]}` : ''}</div>${A.size ? `<div class="mt-0.5"><span class="text-slate-400">Armaments (${g[5].length}):</span> ${[...A.entries()].map(([n, v]) => `<span class="alv-pl">+${d1(v * 100)} % ${esc(n)}</span>`).join(' ')}</div>` : ''}${g[4].length ? `<div class="mt-0.5"><span class="text-slate-400">${de ? 'Ausrüstung' : 'Equipment'}:</span> ${g[4].map((e) => `<span class="alv-pl">${esc(EQN[e[1]] || (de ? 'Teil ' : 'Item ') + e[1])}${e[3] ? ` +${e[3]}` : ''}</span>`).join(' ')}</div>` : ''}</div>`;
    }
    const gearOf = (p, t, h) => { let b = -1, bd = 1e9; for (const g of R.gb || []) { const c = [[g[4], g[1]], ...g[8].map((a) => [a[7], a[4]])]; for (const [i, x] of c) { const q = i >= 0 ? R.ge[i] : null; if (!q || q[0] !== p || (h && h[0] && q[1] !== h[0])) continue; const d = Math.abs(x - t); if (d < bd) { bd = d; b = i; } } } return bd < 1800 ? b : -1; };
    // kleine Linie: Truppen einer Garnison im Verlauf
    const spark = (L_, t0, t1, c, w, h) => { const q = []; for (let i = 0; i < L_.length; i += 2) q.push([L_[i], L_[i + 1]]); if (!q.length) return ''; const mx = Math.max(1, ...q.map((x) => x[1])), X_ = (t) => Math.max(0, Math.min(w, (t - t0) / Math.max(1, t1 - t0) * w)), Y_ = (v) => h - 2 - v / mx * (h - 6); let d = `M${X_(q[0][0]).toFixed(1)} ${Y_(q[0][1]).toFixed(1)}`; for (let i = 1; i < q.length; i++) d += `L${X_(q[i][0]).toFixed(1)} ${Y_(q[i][1]).toFixed(1)}`; return `<svg viewBox="0 0 ${w} ${h}" class="block w-full" style="height:${h}px" preserveAspectRatio="none" role="img" aria-label="${de ? 'Truppen im Verlauf' : 'Troops over time'}"><path d="${d}L${X_(q[q.length - 1][0]).toFixed(1)} ${h}L${X_(q[0][0]).toFixed(1)} ${h}Z" fill="${c}" opacity=".18"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
    // ein Kampfbericht an einem Gebäude (R.gb): Truppen, Verstärkung, Angreifer mit Kosten, Heilung, Ergebnis
    const gbLost = (g) => { const o = (bOwn[g[0]] || []).find((x) => x[0] >= g[2] - 60 && x[0] <= g[2] + 60 && x[1] !== g[3]); return o ? o[1] : null; };
    function gbDet(g) {
      const c = COL[g[3]] || COL[0], s = g[5], first = s.length ? s[1] : 0, mx = Math.max(0, ...s.filter((_, i) => i % 2)), end = s.length ? s[s.length - 1] : 0, w = g[8].reduce((z, a) => [z[0] + a[8], z[1] + a[9], z[2] + a[10], z[3] + a[11]], [0, 0, 0, 0]);
      return `<div class="grid md:grid-cols-2 gap-3"><div><div class="flex flex-wrap gap-x-3 mb-1"><span class="text-slate-400">${de ? 'Truppen in der Garnison' : 'Troops in the garrison'}</span><span class="tabular-nums">${fmtK(first)} → ${fmtK(end)}${mx > first * 1.05 ? ` (${de ? 'höchstens' : 'peak'} ${fmtK(mx)})` : ''}</span></div>${spark(s, g[1], g[2], c.c, 320, 54)}
          <div class="mt-1.5"><span class="text-slate-400">${de ? 'In der Garnison' : 'In the garrison'}:</span> ${g[7].map((q) => `${pN(q[0])} ${gN(prN([q[1], q[2]]))}`).join(', ') || '–'}</div>
          ${g[6].length ? `<div class="mt-1"><span class="text-slate-400">${de ? 'Kommen und Gehen' : 'Coming and going'}:</span>${g[6].map((e) => `<div>${jB(e[0])} ${e[1] > 0 ? `<span class="text-emerald-300">＋ ${de ? 'verstärkt' : 'reinforces'}</span>` : `<span class="text-red-300">− ${de ? 'raus' : 'out'}</span>`} ${pN(e[2])} ${gN(prN([e[3], e[4]]))}${e[5] ? ` ${fmtK(e[5])}` : ''}</div>`).join('')}</div>` : ''}${gearHtml(g[4])}</div>
        <div><div class="text-slate-400 mb-1">${de ? 'Angreifer: was sie gekostet haben und was sie verloren' : 'Attackers: damage done and own losses'}</div>${tbl('gbx' + g[0] + '_' + g[1], [['p', de ? 'Angreifer' : 'Attacker', (a) => `${a.m ? '🔺 ' : ''}${pN(a.p)} ${gN(prN(a.h))}${a.m ? ` <span title="${esc(a.m.map((q) => plName(q[0])).join(', '))}">(${a.m.length})</span>` : ''}`, 1], ['k', de ? 'schwer verw. Garnison' : 'garrison sev. wounded', (a) => fmtK(a.k), -1], ['l', de ? 'eigene schwer verw.' : 'own sev. wounded', (a) => fmtK(a.l), -1], ['d', de ? 'Dauer' : 'Time', (a) => sS(a.d), -1]], g[8].map((a) => ({ p: a[0], h: [a[1], a[2]], m: a[6] || null, k: a[8], l: a[9], d: (a[5] - a[4]) / 10 })), { so: ['k', -1], n: 8 })}
          <div class="mt-1 text-slate-400">${de ? 'Zusammen' : 'Total'}: ${de ? 'Garnison' : 'garrison'} ${fmtK(w[0])} ${de ? 'schwer' : 'severely'} · ${fmtK(w[2])} ${de ? 'leicht verwundet' : 'slightly wounded'} — ${de ? 'Angreifer' : 'attackers'} ${fmtK(w[1])} · ${fmtK(w[3])}</div>${g[8].filter((a) => a[7] >= 0).map((a) => gearHtml(a[7])).join('')}</div></div>`;
    }
    const TAB = {};
    TAB.end = (t) => {
      const F = R.fin; let o = '';
      if (F && F.al.length === 2) {
        const A = [0, 1].map((i) => F.al.find((a) => a.i === i) || {}), win = A[0].tot === A[1].tot ? -1 : A[0].tot > A[1].tot ? 0 : 1, row = (l, k) => (k === 'heal' && !A[0][k] && !A[1][k] ? '' : duoRow(l, A[0][k], A[1][k], fmtN));
        o += `<div class="text-center text-sm mb-1">${win >= 0 ? `🏆 <b style="color:${COL[win].l}">${esc(R.al[win].tag)}</b> ${de ? 'gewinnt' : 'wins'}` : ''}${F.mvp >= 0 ? ` · ⭐ MVP <b style="color:${col(plTeam(F.mvp)).l}">${esc(plName(F.mvp))}</b>` : ''}</div><div class="max-w-3xl mx-auto text-sm">${duoHead()}${row(de ? 'Gesamtpunkte' : 'Total score', 'tot')}${row('Ark of Osiris', 'ark')}${row(de ? 'Besetzung' : 'Occupation', 'occ')}${row(de ? 'Proviant' : 'Provisions', 'prov')}${row('Kills', 'kills')}${row(de ? 'Schwer verwundet' : 'Severely wounded', 'sev')}${row(de ? 'Geheilt' : 'Healed', 'heal')}${row('Teleports', 'tp')}</div>`;
      } else o += none(de ? 'Kein Endstand im Replay (Match nicht bis zum Ende geladen).' : 'No final result in the replay.');
      const v = srcAt(t), sum = v.map((x) => x.reduce((p, q) => p + q, 0)), mxs = Math.max(1, ...sum);
      o += sec(`📈 ${de ? 'Woher die Punkte kommen' : 'Where the points come from'} <span class="text-slate-400 font-normal text-xs">${t >= dur ? (de ? 'ganzes Match' : 'whole match') : (de ? 'bis ' : 'until ') + ck(t)}</span>`, `<div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300 mb-1.5">${SRCN.map((n, k) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${SRCC[k]}"></span>${n}</span>`).join('')}</div>
          <div class="space-y-1.5 mb-4 text-xs">${[0, 1].map((a) => `<div class="grid grid-cols-[4rem_1fr_4rem] items-center gap-2"><b class="truncate" style="color:${COL[a].l}">${tgN(a)}</b><div class="flex gap-[2px] h-5" style="width:${Math.max(4, 100 * sum[a] / mxs)}%">${v[a].map((x, k) => (x ? `<div class="h-full rounded-sm flex items-center justify-center overflow-hidden text-[10px] font-semibold text-white" style="width:${100 * x / Math.max(1, sum[a])}%;background:${SRCC[k]}" title="${SRCN[k]}: ${fmtN(x)}">${x / mxs > 0.09 ? fmtN(x) : ''}</div>` : '')).join('')}</div><b class="tabular-nums text-right text-white">${fmtN(sum[a])}</b></div>`).join('')}</div>
          <div class="grid md:grid-cols-3 gap-3">${SRCN.map((n, k) => `<div><div class="flex items-baseline justify-between gap-2 text-xs mb-0.5"><span class="font-semibold text-slate-200">${n}</span><span class="tabular-nums"><span style="color:${COL[0].l}">${fmtN(v[0][k])}</span> <span class="text-slate-600">:</span> <span style="color:${COL[1].l}">${fmtN(v[1][k])}</span></span></div><canvas data-alv-ch data-alv-src="${k}" class="w-full h-40 cursor-pointer" role="img" aria-label="${n}: ${fmtN(v[0][k])} : ${fmtN(v[1][k])}"></canvas></div>`).join('')}</div>`);
      const aw = AWARDS.filter((x) => okT(plTeam(x[2]))); if (F && aw.length) o += sec(`🏅 ${de ? 'Auszeichnungen' : 'Awards'}`, `<div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2">${aw.map((x) => `<button type="button" data-alv-cardp="${x[2]}" class="text-left rounded-xl border border-ink-700 bg-ink-950/60 px-2.5 py-2 hover:border-gold-500/60 flex gap-2 items-center"><span class="text-2xl">${x[0]}</span><span class="min-w-0"><span class="block text-[10px] text-slate-400">${esc(x[1])}</span><span class="block font-semibold text-sm truncate" style="color:${col(plTeam(x[2])).l}">${esc(plName(x[2]))}</span><span class="block text-[10px] text-slate-300 truncate">${esc(x[3])}</span></span></button>`).join('')}</div>`);
      return o;
    };
    TAB.bld = (t) => {
      let o = `<canvas data-alv-ch data-alv-gantt class="w-full cursor-pointer" role="img" aria-label="${de ? 'Wer hielt welches Gebäude wann' : 'Who held which building when'}" style="height:${grw().reduce((z, q) => z + q.h, 0) + 24}px"></canvas><div class="flex flex-wrap gap-x-3 text-[11px] text-slate-400 mt-1"><span><span class="inline-block w-4 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${C2[0]}"></span>${de ? 'voll erobert, bringt Punkte' : 'fully captured, gives points'}</span><span><span class="inline-block w-4 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${C2[0]};opacity:.38"></span>${de ? 'wird gerade erobert, noch keine Punkte' : 'being captured, no points yet'}</span></div>`;
      const heldOf = (a) => { const m = new Map(); R.bd.forEach((b, i) => { const v = BLD[b[0]] ? BLD[b[0]][2] : 0; if (!v) return; const L_ = bOwn[i]; let s_ = 0; for (let k = 0; k < L_.length; k++) if (L_[k][1] === a) s_ += Math.max(0, Math.min(t, k + 1 < L_.length ? L_[k + 1][0] : dur) - L_[k][0]); const F_ = fullSeg(i).filter((x) => x[0] === a && x[1] < t), nm = bldName(b[0]), q = m.get(nm) || { nm, s: 0, f: 0, n: 0, p: 0, v }; q.s += s_; q.f += F_.reduce((z, x) => z + Math.min(x[2], t) - x[1], 0); q.n += F_.length; q.p += bPts(i, a, t); m.set(nm, q); }); return [...m.values()].filter((q) => q.s > 0); };
      const gt = garTime(t);
      o += `<div class="grid ${tmL().length > 1 ? 'lg:grid-cols-2' : ''} gap-4 mt-4">${tmL().map((a) => `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div>
        ${sec('🏛 ' + (de ? 'So lange gehalten' : 'Held for'), tbl('held' + a, [['nm', de ? 'Gebäude' : 'Building', (r) => esc(r.nm), 1], ['f', de ? 'mit Punkten' : 'with points', (r) => `<b>${mmss(r.f / 10)}</b>`, -1, de ? 'voll erobert, alle Gebäude dieser Art zusammen' : 'fully captured, all buildings of this kind together'], ['s', de ? 'mit Eroberung' : 'with capturing', (r) => mmss(r.s / 10), -1, de ? 'dazu die Zeit, in der das Gebäude noch erobert wurde' : 'plus the time while it was still being captured'], ['n', de ? 'erobert' : 'captured', (r) => r.n + '×', -1], ['p', de ? 'Punkte ≈' : 'Points ≈', (r) => fmtN(Math.round(r.p)), -1, de ? 'gerechnet: Minuten × Punkte je Minute, mit Nomarch, Anubis und dem Bonus für die erste Eroberung' : 'calculated: minutes × points per minute, with Nomarch, Anubis and the bonus for the first capture'], ['v', de ? 'je Min.' : 'per min', (r) => '+' + r.v, -1]], heldOf(a), { so: ['p', -1], n: 10 }), '', 'mt-1')}
        ${sec('🛡 ' + (de ? 'Am längsten in Garnison' : 'Longest in garrison'), tbl('gar' + a, [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'Zeit' : 'Time', (r) => mmss(r.s / 10), -1], ['b', de ? 'Gebäude' : 'Buildings', (r) => r.b, -1], ['tr', de ? 'Ø Truppen' : 'Avg troops', (r) => fmtK(r.tr), -1]], gt.filter(([p]) => plTeam(p) === a).map(([p, x]) => ({ p, nm: plName(p), s: x.s, b: x.b.size, tr: x.tr / Math.max(1, x.s) })), { so: ['s', -1], n: 6, at: (r) => `data-alv-cardp="${r.p}"`, none: de ? 'Keine Daten (Replay neu hochladen).' : 'No data (upload again).' }))}</div>`).join('')}</div>`;
      const L_ = losses().filter((l) => l.t <= t && okT(l.a)), sumW = (a) => { const Q = L_.filter((l) => l.a === a), C = new Map(); for (const l of Q) C.set(l.why[0], (C.get(l.why[0]) || 0) + 1); return `<div class="rounded-lg border border-ink-800 bg-ink-950/60 px-2.5 py-2 text-xs"><b style="color:${COL[a].l}">${tgN(a)}</b> ${de ? 'verlor' : 'lost'} <b class="text-white">${Q.length}×</b> ${de ? 'ein Gebäude' : 'a building'}<div class="flex flex-wrap gap-1 mt-1">${[...C.entries()].sort((x, y) => y[1] - x[1]).map(([w, n]) => `<span class="alv-pl"><b>${n}×</b> ${WHY[w]}</span>`).join('')}</div></div>`; };
      const lossD = (l) => (l.rp ? gbDet(l.rp) : `<div class="grid md:grid-cols-2 gap-3"><div><div class="text-slate-400">${de ? 'In der Garnison beim Angriff' : 'In the garrison when attacked'}</div>${l.g0.map((x) => `<div>${pN(x[0])} ${gN(prN([x[1], x[2]]))} ${fmtK(x[3])}</div>`).join('') || (l.ls != null ? `${de ? 'niemand seit' : 'nobody since'} ${ck(l.ls)}` : de ? 'niemand' : 'nobody')}${l.rn ? `<div class="text-emerald-300">＋ ${l.rn} ${de ? 'Verstärkungen' : 'reinforcements'}, ${fmtK(l.re)}</div>` : ''}</div><div><div class="text-slate-400">${de ? 'Gegner am Gebäude' : 'Enemies at the building'}</div>${l.A.slice(0, 14).map((x) => `<div>${x.mem ? '🔺 ' : ''}${pN(x.p)} ${gN(prN(x.h))} ${fmtK(x.n)}</div>`).join('') || '–'}${l.A.length > 14 ? `<div class="text-slate-500">+ ${l.A.length - 14}</div>` : ''}</div></div>`) + `<div class="mt-1.5">${jB(l.st, de ? 'Kampf ansehen' : 'Watch the fight')}</div>`;
      o += sec('💔 ' + (de ? 'Warum gingen Gebäude verloren?' : 'Why were buildings lost?'), `<div class="grid sm:grid-cols-2 gap-2 mb-2">${tmL().map(sumW).join('')}</div>` + tbl('loss', [['t', de ? 'Uhr' : 'Clock', (l) => ck(l.t), 1], ['nm', de ? 'Gebäude' : 'Building', (l) => esc(l.nm), 1], ['a', de ? 'verloren von' : 'lost by', (l) => `<b style="color:${COL[l.a].l}">${tgN(l.a)}</b>`, 1], ['w0', de ? 'Grund' : 'Reason', (l) => `<b class="text-white">${WHY[l.why[0]]}</b>${l.why.slice(1).map((x) => ` <span class="alv-pl">${WHY[x]}</span>`).join('')}`, 1], ['d0', de ? 'Garnison' : 'Garrison', (l) => (l.g0.length ? `${fmtK(l.d0)} (${l.g0.length})` : '–'), -1, de ? 'Truppen und Märsche beim Angriff' : 'troops and marches when attacked'], ['re', de ? 'Verstärkung' : 'Reinforcement', (l) => (l.rn ? `+${fmtK(l.re)} (${l.rn})` : '–'), -1], ['an', de ? 'Gegner' : 'Enemies', (l) => `${fmtK(l.an)} (${l.A.length})`, -1], ['du', de ? 'Kampf' : 'Fight', (l) => sS(l.du), -1], ['hold', de ? 'vorher gehalten' : 'held before', (l) => mmss(l.hold / 10), -1]], L_.map((l) => Object.assign({ nm: bldN(l.bi), w0: WHY[l.why[0]] }, l)), { so: ['t', 1], n: 10, key: (l) => l.bi + '_' + l.t, sub: lossD, none: de ? 'Noch kein Verlust.' : 'No loss yet.' }));
      const G = (R.gb || []).filter((g) => g[1] <= t && okT(g[3])).map((g) => { const w = gbLost(g), s = g[5]; return { g, t: g[1], a: g[3], nm: bldN(g[0]), d: (g[2] - g[1]) / 10, n: g[8].length, res: w == null ? 1 : 0, tr: s.length ? s[1] : 0, en: s.length ? s[s.length - 1] : 0, rf: g[6].filter((e) => e[1] > 0).length, k: g[8].reduce((z, a) => z + a[9], 0), l: g[8].reduce((z, a) => z + a[8], 0) }; });
      o += sec('📜 ' + (de ? 'Kampfberichte an Gebäuden' : 'Battle reports at buildings'), (R.v || 0) < 8 ? none(de ? 'Dafür muss dieses Replay einmal neu aus dem Match-Ordner hochgeladen werden.' : 'This replay has to be uploaded once more from the match folder.') : tbl('gb', [['t', de ? 'Uhr' : 'Clock', (r) => ck(r.t), 1], ['nm', de ? 'Gebäude' : 'Building', (r) => esc(r.nm), 1], ['a', de ? 'Garnison' : 'Garrison', (r) => `<b style="color:${COL[r.a].l}">${tgN(r.a)}</b>`, 1], ['res', de ? 'Ergebnis' : 'Result', (r) => (r.res ? `<span class="text-emerald-300">✅ ${de ? 'gehalten' : 'held'}</span>` : `<span class="text-red-300">❌ ${de ? 'verloren' : 'lost'}</span>`), 1], ['tr', de ? 'Truppen' : 'Troops', (r) => `${fmtK(r.tr)} → ${fmtK(r.en)}`, -1], ['rf', de ? 'verstärkt' : 'reinforced', (r) => (r.rf ? r.rf + '×' : '–'), -1], ['n', de ? 'Angreifer' : 'Attackers', (r) => r.n, -1], ['l', de ? 'schwer verw. innen' : 'sev. wounded inside', (r) => fmtK(r.l), -1], ['k', de ? 'schwer verw. außen' : 'sev. wounded outside', (r) => fmtK(r.k), -1], ['d', de ? 'Dauer' : 'Time', (r) => sS(r.d), -1]], G, { so: ['t', 1], n: 10, key: (r) => r.g[0] + '_' + r.g[1], sub: (r) => gbDet(r.g) + `<div class="mt-1.5">${jB(r.t, de ? 'Kampf ansehen' : 'Watch the fight')}</div>` }));
      return o + note(de ? 'Sortiert nach Team-Seite: Bot = untere Lane, Top = obere Lane auf der Karte, darunter die Outposts. Zahl im Balken = Minuten:Sekunden, der blasse Teil ist die Eroberung. Punkte zählen erst ab voller Eroberung (3 Min. beim ersten Mal, 2 Min. bei Übernahme). Nomarch gibt 5 Min. lang +30 %, ein besiegter Anubis 4 Min. lang +15 % (zwei innerhalb von 4 Min.: +25 %). „Zu wenig Truppen“ = unter 500.000 in der Garnison und die Gegner hatten mehr. „Überzahl“ = die Gegner am Gebäude hatten über 1,7-mal so viele Truppen.' : 'Sorted by team side: Bot = lower lane, Top = upper lane on the map, then the outposts. Number in the bar = minutes:seconds; the pale part is the capture. Points only count after the full capture (3 min the first time, 2 min for a takeover). Nomarch gives +30% for 5 min, a defeated Anubis +15% for 4 min (two within 4 min: +25%). “Too few troops” = under 500,000 in the garrison while the enemies had more. “Outnumbered” = the enemies at the building had over 1.7 times the troops.');
    };
    const ryS = (y) => (y.res === 'erobert' || y.res === 'hilfe' ? 1 : y.res === 'verl' ? 0 : null);
    function ryDet(y, live_) {   // eine Rally ausführlich: Mitglieder mit Ankunft, Warten, Ausrüstung des Leaders
      const t = live_ == null ? 1e9 : live_, M_ = y.mem.filter((q) => q.t == null || q.t <= t), gi = gearOf(y.p, y.ta || y.go || y.r[0], y.mem[0] && y.mem[0].h);
      return `<div class="space-y-0.5">${M_.map((q, i) => `<div class="flex flex-wrap justify-between gap-x-3"><span>${i ? '' : '👑 '}${pN(q.p)} ${gN(prN(q.h))}</span><span class="tabular-nums text-slate-300">${q.n ? fmtK(q.n) : ''}${i ? ` <span class="${q.late ? 'text-red-300' : 'text-slate-500'}">${q.t == null ? '' : `${de ? 'da nach' : 'in after'} ${Math.round(q.s)} s`}</span>` : ''}</span></div>`).join('') || none(de ? 'Mitglieder unbekannt.' : 'Members unknown.')}</div>${y.wait && (live_ == null || live_ > y.go) ? `<div class="mt-1 text-amber-200">⏳ ${de ? `Musste ${y.wait} s warten` : `Had to wait ${y.wait} s`}${y.who >= 0 ? `, ${de ? 'auf' : 'for'} ${pN(y.who)}` : ''}</div>` : ''}${gi >= 0 ? gearHtml(gi) : ''}`;
    }
    TAB.rally = (t) => {
      if (!R.ry.length) return none(de ? 'Keine Rally-Daten (Replay einmal neu hochladen).' : 'No rally data (upload the replay again).');
      const Y = ryInfo().filter((y) => y.r[0] <= t && okT(y.a)), fin = (y) => y.end <= t;
      const team = (a) => { const Q = Y.filter((y) => y.a === a), F_ = Q.filter(fin), n = (k) => F_.filter((y) => y.res === k).length, ok = n('erobert') + n('hilfe'), rn = ok + n('verl'), go = Q.filter((y) => y.go != null), w = go.filter((y) => y.wait); return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="alv-kg">${kpi(de ? 'gestartet' : 'called', Q.length)}${kpi(de ? 'erfolgreich' : 'successful', rn ? pct(ok / rn) : '–', `${ok} ${de ? 'von' : 'of'} ${rn}`, '#6ee7b7')}${kpi(de ? 'gescheitert' : 'failed', n('verl'), '', '#fca5a5')}${kpi(de ? 'abgebrochen' : 'cancelled', n('abbr'), n('weg') ? `${n('weg')} ${de ? 'umgekehrt' : 'turned back'}` : '')}${kpi(de ? 'Ø dabei' : 'Avg joined', d1(go.length ? go.reduce((z, y) => z + y.n, 0) / go.length : null), de ? 'Spieler' : 'players')}${kpi(de ? 'musste warten' : 'had to wait', w.length + '×', w.length ? `${w.reduce((z, y) => z + y.wait, 0)} s ${de ? 'zusammen' : 'total'}` : '')}</div></div>`; };
      const LD = new Map(); for (const y of Y) { let x = LD.get(y.p); if (!x) { x = { p: y.p, nm: plName(y.p), n: 0, ok: 0, v: 0, ab: 0, m: 0, g: 0, w: 0 }; LD.set(y.p, x); } x.n++; if (y.go != null) { x.g++; x.m += y.n; x.w += y.wait; } if (fin(y)) { const s = ryS(y); if (s === 1) x.ok++; else if (s === 0) x.v++; else if (y.res === 'abbr') x.ab++; } }
      const JN = new Map(); for (const y of Y) y.mem.forEach((q, i) => { if (!i) return; let x = JN.get(q.p); if (!x) { x = { p: q.p, nm: plName(q.p), n: 0, S: [], late: 0, w: 0 }; JN.set(q.p, x); } x.n++; if (q.s != null) x.S.push(q.s); if (q.late) x.late++; if (y.who === q.p) x.w += y.wait; }); const jr = [...JN.values()].map((x) => Object.assign(x, { m: medOf(x.S) }));
      return `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${tmL().map(team).join('')}</div>`
        + sec('🔺 ' + (de ? 'Alle Rallys' : 'All rallies'), tbl('ry', [['t', de ? 'Start' : 'Start', (y) => ck(y.t), 1], ['ta', de ? 'Ankunft' : 'Arrival', (y) => (y.ta != null && y.ta <= t ? `${ck(y.ta)} ${gN(`+${mmss((y.ta - y.t) / 10)}`)}` : '–'), 1], ['nm', 'Leader', (y) => `👑 ${pN(y.p)}`, 1], ['g', de ? 'Ziel' : 'Target', (y) => esc(y.g), 1], ['n', de ? 'Dabei' : 'Joined', (y) => y.n, -1], ['tr', de ? 'Truppen' : 'Troops', (y) => (y.tr ? fmtK(y.tr) : '–'), -1], ['wait', de ? 'gewartet' : 'waited', (y) => (y.wait ? `<span class="text-amber-200">${y.wait} s${y.who >= 0 ? ` ${de ? 'auf' : 'for'} ${pN(y.who)}` : ''}</span>` : '–'), -1], ['rs', de ? 'Ergebnis' : 'Result', (y) => (y.end <= t ? `<span class="${RES[y.res][1]}">${RES[y.res][0]}</span>` : `<span class="text-amber-300">${de ? '⏳ läuft' : '⏳ running'}</span>`), 1]], Y.map((y) => Object.assign({}, y, { t: y.r[0], nm: plName(y.p), g: ryGoal(y.r), rs: y.res })), { so: ['t', 1], n: 12, key: (y) => y.i, sub: (y) => ryDet(y) + `<div class="mt-1.5"><button type="button" data-alv-ryj="${y.i}" class="hover:text-gold-300">▶ ${de ? 'Rally ansehen' : 'Watch the rally'}</button></div>` }))
        + `<div class="grid lg:grid-cols-2 gap-4">${sec('👑 Leader', tbl('ryl', [['nm', 'Leader', (x) => pN(x.p), 1], ['n', de ? 'gestartet' : 'called', (x) => x.n, -1], ['ok', de ? 'erfolgreich' : 'successful', (x) => `<span class="text-emerald-300">${x.ok}</span>`, -1], ['v', de ? 'gescheitert' : 'failed', (x) => `<span class="text-red-300">${x.v}</span>`, -1], ['ab', de ? 'abgebrochen' : 'cancelled', (x) => x.ab, -1], ['md', de ? 'Ø dabei' : 'avg joined', (x) => d1(x.md), -1], ['w', de ? 'gewartet' : 'waited', (x) => (x.w ? x.w + ' s' : '–'), -1]], [...LD.values()].map((x) => Object.assign(x, { md: x.g ? x.m / x.g : null })), { so: ['ok', -1], n: 8, at: (x) => `data-alv-cardp="${x.p}"` }))}${sec('🙋 ' + (de ? 'Mitglieder' : 'Members'), tbl('ryj', [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['n', de ? 'mitgemacht' : 'joined', (x) => x.n, -1], ['m', de ? 'da nach (Mitte)' : 'in after (middle)', (x) => (x.m == null ? '–' : Math.round(x.m) + ' s'), 1], ['late', de ? 'zu spät' : 'late', (x) => (x.late ? `<span class="text-red-300">${x.late}×</span>` : '–'), -1, de ? 'nach dem normalen Abmarsch (60 s) angekommen' : 'arrived after the normal departure (60 s)'], ['w', de ? 'Rally wartete' : 'rally waited', (x) => (x.w ? x.w + ' s' : '–'), -1]], jr, { so: ['n', -1], n: 8, at: (x) => `data-alv-cardp="${x.p}"` }))}</div>`
        + note(de ? 'Rally anklicken zeigt, wer drin war. „Ankunft“ = am Ziel. Eine Rally läuft normal 60 Sekunden nach dem Aufruf los; dauert es länger, steht dort, auf wen sie gewartet hat. „Erfolgreich“ = Gebäude erobert oder verstärkt. „Gescheitert“ = kam fast leer zurück oder wurde besiegt.' : 'Click a rally to see who was in. “Arrival” = at the target. A rally normally leaves 60 seconds after the call; if it takes longer, you see for whom it waited. “Successful” = building captured or reinforced. “Failed” = came back almost empty or was defeated.');
    };
    TAB.gat = (t) => {
      trips(); const G = gatherSessions();
      const rows = G.map((L_, pi) => { if (!okT(plTeam(pi))) return null; L_ = L_.filter((x) => x.t0 <= t && (x.t1 <= t || t >= tEndM)); if (!L_.length) return null; const amt = L_.reduce((s_, x) => s_ + x.amt, 0); if (!(amt > 0)) return null; const act = L_.filter((x) => x.amt > 0).reduce((s_, x) => s_ + (x.t1 - x.t0), 0), tr = L_.filter((x) => x.gap != null && x.amt > 0), T_ = trips().filter((x) => x.p === pi && ((x.te == null || x.late ? x.tl : x.te) <= t || t >= tEndM)), M_ = new Map(); let p = 0, d = 0, v = 0, l = 0; for (const x of T_) { if (x.lost) l += x.amt; else if (!x.late) p += x.est; else v += x.est; if (x.dead) d++; const k = x.h[0] + '|' + x.h[1]; M_.set(k, (M_.get(k) || 0) + x.amt); } const b = [...M_.entries()].sort((x, y) => y[1] - x[1])[0], am = T_.reduce((z, x) => z + x.amt, 0) - l;
        return { p: pi, nm: plName(pi), n: L_.filter((x) => x.amt > 0).length, amt, pm: act ? amt / (act / 600) : 0, gap: tr.length ? tr.reduce((s_, x) => s_ + x.gap, 0) / tr.length : null, det: tr.reduce((s_, x) => s_ + x.det, 0), opt: tr.length ? tr.filter((x) => x.better < 0).length / tr.length : null, pt: p, d, h: b ? b[0].split('|').map(Number) : [0, 0], late: v, lost: Math.round(l), per: am >= 40 ? (p + v) / am : null }; }).filter(Boolean);
      const weg = new Map(); for (const g of R.gat) if (g[4] === 1 && g[0] <= t) weg.set(g[1], (weg.get(g[1]) || 0) + g[3]); const T_ = trips().filter((x) => x.t0 <= t), pv = srcAt(t).map((x) => x[2]), cy = carryAt(t);
      const team = tmL().map((a) => { const L_ = T_.filter((x) => x.a === a), amt = L_.reduce((z, x) => z + gotAt(x, t), 0), nF = L_.reduce((z, x) => z + x.L.filter((q) => q.t0 <= t && q.amt > 0).length, 0), dn = L_.filter((x) => x.dead && x.te <= t).length, ok = L_.filter((x) => x.pts != null && x.te <= t), oa = ok.reduce((z, x) => z + x.amt, 0), f = oa ? ok.reduce((z, x) => z + x.pts, 0) / oa : null, late = t >= tEndM - 900 ? L_.filter((x) => x.late).reduce((z, x) => z + x.est, 0) : 0, lo = L_.filter((x) => x.lost && x.tl <= t).reduce((z, x) => z + x.amt, 0);
        const lie = [0, 0, 0]; let lv_ = 0; R.rs.forEach((r, i) => { if (r[3] <= t && r[4] > t && halfT(r[1], r[2]) === a) { lie[r[0] - 1]++; lv_ += Math.max(0, r[5] - (weg.get(i) || 0)); } });
        return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh flex justify-between" style="color:${COL[a].l}"><span>${tgN(a)}</span><span class="tabular-nums">${fmtN(pv[a])} ${de ? 'Punkte' : 'points'}</span></div><div class="alv-kg">${kpi(de ? 'gesammelt' : 'gathered', fmtN(amt), `${nF} ${de ? 'Felder' : 'fields'} · ${L_.length} ${de ? 'Fahrten' : 'trips'}`)}${kpi(de ? 'noch unterwegs' : 'on the way', cy[a][1] ? '+' + fmtN(cy[a][1]) : '–', cy[a][2] ? `${cy[a][2]} ${de ? 'Märsche' : 'marches'}` : '')}${kpi(de ? 'Punkte je 100' : 'points per 100', f ? Math.round(f * 100) : '–', de ? 'ohne Sammel-Kommandant 66' : '66 without gathering commander')}${kpi(de ? 'auf dem Heimweg besiegt' : 'defeated on the way home', dn, de ? 'zählt trotzdem' : 'still counts')}${kpi(de ? 'im Feld verloren' : 'lost in the field', lo ? fmtN(lo) : '0', de ? 'Ladung komplett weg' : 'load completely gone', lo ? '#fca5a5' : '')}${late ? kpi(de ? 'zu spät daheim' : 'home too late', fmtN(late), de ? 'verfallen' : 'expired', '#fca5a5') : ''}${kpi(de ? 'liegt auf eurer Hälfte' : 'lying on own half', `≈ ${fmtN(lv_ * (f || 0.66))}`, `${lie[2]}×3 · ${lie[1]}×2 · ${lie[0]}×1`)}</div></div>`; }).join('');
      const left = (() => { const n = [0, 0, 0, 0], v = [0, 0, 0, 0], g_ = [0, 0, 0, 0], u = [0, 0, 0, 0], tou = new Set(); R.rs.forEach((r) => { if (r[3] <= t) { n[r[0]]++; v[r[0]] += r[5]; } }); for (const g of R.gat) if (g[4] === 1 && g[0] <= t) { g_[R.rs[g[1]][0]] += g[3]; tou.add(g[1]); } R.rs.forEach((r, i) => { if (r[3] <= t && !tou.has(i)) u[r[0]]++; }); const V = v[1] + v[2] + v[3], G_ = g_[1] + g_[2] + g_[3]; if (!V) return ''; const ro = [3, 2, 1].map((k) => ({ k, n: n[k], v: v[k], g: g_[k], l: v[k] - g_[k], u: u[k] })).concat([{ k: 0, n: n[1] + n[2] + n[3], v: V, g: G_, l: V - G_, u: u[1] + u[2] + u[3] }]);
        return sec('🌾 ' + (de ? 'Liegen geblieben' : 'Left on the map'), tbl('left', [['k', de ? 'Stufe' : 'Level', (r) => (r.k ? `${de ? 'Stufe' : 'Level'} ${r.k}` : `<b>${de ? 'Zusammen' : 'Total'}</b>`), -1], ['n', de ? 'erschienen' : 'spawned', (r) => `${r.n} ${gN(fmtN(r.v))}`, -1], ['u', de ? 'nie angefasst' : 'never touched', (r) => r.u, -1], ['g', de ? 'gesammelt' : 'gathered', (r) => `${fmtN(r.g)} ${gN(Math.round(100 * r.g / Math.max(1, r.v)) + ' %')}`, -1], ['l', de ? 'liegen geblieben' : 'left', (r) => `<b class="text-amber-200">${fmtN(r.l)}</b>`, -1], ['pt', de ? 'das wären Punkte' : 'worth points', (r) => `≈ ${fmtN(r.l * 0.66)}–${fmtN(r.l * 0.95)}`, -1]], ro, { no: 1 })); })();
      const LO = provLost().filter((x) => x.t <= t && okT(x.a)), lost = sec('💀 ' + (de ? 'Ladung im Feld verloren' : 'Loads lost in the field'), tbl('plost', [['t', de ? 'Uhr' : 'Clock', (r) => jB(r.t - 50, ck(r.t), r.i), 1], ['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['h', de ? 'Kommandanten' : 'Commanders', (r) => prN(r.h), 1], ['n', de ? 'Proviant weg' : 'provisions lost', (r) => `<b class="text-red-300">−${fmtN(r.n)}</b>`, -1], ['pt', de ? 'Punkte' : 'points', (r) => `≈ −${fmtN(r.pt)}`, -1]], LO.map((x) => Object.assign({ nm: plName(x.p) }, x)), { so: ['t', 1], none: de ? 'Niemand hat eine Ladung im Feld verloren.' : 'Nobody lost a load in the field.' }));
      const nw_ = nextWave(t), wt = WAV.length ? fold('wav', `🌾 ${de ? 'Ressourcen-Wellen' : 'Resource waves'} (${WAV.length}) · ${nw_ ? `${de ? 'nächste um' : 'next at'} ${ck(nw_.t)}` : (de ? 'keine mehr' : 'none left')}`, () => tbl('wav', [['t', de ? 'Uhr' : 'Clock', (w) => ck(w.t)], ['n', de ? 'Neu 3 / 2 / 1' : 'New 3 / 2 / 1', (w) => `${w.n[2]} / ${w.n[1]} / ${w.n[0]}`], ['s', de ? 'Stufe 3 je Hälfte' : 'Level 3 per half', (w) => `<span style="color:${COL[0].l}">${w.s[0][2]}</span> : <span style="color:${COL[1].l}">${w.s[1][2]}</span>`], ['o', de ? 'lag vorher 3 / 2 / 1' : 'lying before 3 / 2 / 1', (w) => `${w.occ[2]} / ${w.occ[1]} / ${w.occ[0]}`], ['b', de ? 'blockiert' : 'blocked', (w) => (w.blk.length ? `${w.blk.length} ${gN(`(${[...new Set(w.blk.map((x) => esc(plName(x[1].p))))].join(', ')})`)}` : '–')]], WAV, { no: 1, n: 14, at: (w) => `data-alv-seek="${Math.max(0, w.t - 100)}"` })) : '';
      const c3 = (v, a, b, x) => `<span class="${v == null ? 'text-slate-500' : v >= a ? 'text-emerald-300' : v >= b ? 'text-amber-300' : 'text-red-300'}">${v == null ? '–' : x}</span>`;
      return `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${team}</div>` + sec('👤 ' + (de ? 'Sammler' : 'Gatherers'), tbl('gat', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['pt', de ? 'Punkte' : 'Points', (r) => `<b class="text-white">${fmtN(r.pt)}</b>${r.late ? ` <span class="text-red-300" title="${de ? 'zu spät daheim' : 'home too late'}">−${fmtN(r.late)}</span>` : ''}`, -1], ['amt', de ? 'Proviant' : 'Provisions', (r) => `${fmtN(r.amt)}${r.lost ? ` <span class="text-red-300" title="${de ? 'im Feld verloren' : 'lost in the field'}">💀${fmtN(r.lost)}</span>` : ''}`, -1], ['per', de ? 'je 100' : 'per 100', (r) => c3(r.per, 0.8, 0.7, Math.round(100 * r.per)), -1, de ? 'Punkte je 100 Proviant. Ohne Sammel-Kommandant 66.' : 'Points per 100 provisions. 66 without a gathering commander.'], ['n', de ? 'Felder' : 'Fields', (r) => r.n, -1], ['h', de ? 'Haupt-Paar' : 'Main pair', (r) => prN(r.h) + (r.d ? ` ${gN('☠' + r.d)}` : ''), 1], ['pm', de ? 'pro Min.' : 'per min', (r) => d1(r.pm), -1, de ? 'Proviant je Minute Sammeln' : 'provisions per gathering minute'], ['gap', de ? 'Ø Weg' : 'Avg travel', (r) => (r.gap == null ? '–' : mmss(r.gap / 10)), 1, de ? 'Laufzeit zum nächsten Feld' : 'travel time to the next field'], ['det', de ? 'Umweg' : 'Detour', (r) => `<span class="${r.det > 300 ? 'text-red-300' : ''}">${mmss(r.det / 10)}</span>`, -1], ['opt', de ? 'beste Wahl' : 'best choice', (r) => c3(r.opt, 0.8, 0.5, pct(r.opt)), -1]], rows, { so: ['pt', -1], n: 10, at: (r) => `data-alv-groute="${r.p}"`, none: de ? 'Keine Sammel-Daten (Replay neu hochladen).' : 'No gathering data.' }))
        + left + lost + wt + note(de ? 'Sammler anklicken = seine Route auf der Karte (nummeriert). Rote Nummer = es gab ein näheres freies Feld mit gleicher oder höherer Stufe (grün gestrichelt). 1 Proviant = 0,66 Punkte, mit Sammel-Kommandanten bis etwa 1. Er zählt erst, wenn der Marsch wieder in der Stadt ist, auch nach einer Niederlage auf dem Heimweg. Wird der Marsch dagegen im Feld besiegt, ist die ganze Ladung weg.' : 'Click a gatherer = route on the map (numbered). Red number = a closer free field of the same or a higher level existed (green dashed). 1 provision = 0.66 points, up to about 1 with gathering commanders. It counts once the march is back in the city, even after a defeat on the way home. If the march is defeated in the field, the whole load is gone.');
    };
    TAB.hl = () => {
      const row = (h, kind, i, ic) => `<tr class="border-t border-ink-800"><td class="py-1 px-1.5 tabular-nums"><button type="button" data-alv-hlj="${h.t}" class="hover:text-gold-300 whitespace-nowrap">${ic} ${ck(h.t)}</button></td><td class="py-1 px-1.5">${esc(h.ti || h.tx || '')}</td><td class="py-1 px-1.5 text-right whitespace-nowrap">${kind ? `<button type="button" data-alv-hle="${kind}|${i}|e" class="px-1.5 rounded border border-ink-600 text-[10px]" title="${de ? 'Titel und Uhrzeit ändern' : 'Change title and time'}">✏️</button> <button type="button" data-alv-hle="${kind}|${i}|d" class="px-1.5 rounded border border-ink-600 text-[10px]" title="${de ? 'löschen' : 'delete'}">🗑</button>` : ''}</td></tr>`;
      const b = (ti, c, x, n) => `<div><div class="font-semibold ${c} mb-1">${ti}</div>${x ? `<table class="w-full"><tbody>${x}</tbody></table>` : none(n)}</div>`;
      return `<div class="grid md:grid-cols-3 gap-4 text-xs">${b('⭐ ' + (de ? 'Highlights (für alle)' : 'Highlights (everyone)'), 'text-gold-300', ownHL().map((h, i) => row(h, CTX.canMark ? 'all' : '', i, '⭐')).join(''), de ? 'Noch keine. Ark-Leader setzen sie mit „⭐ Highlight“.' : 'None yet.')}${b('★ ' + (de ? 'Meine Favoriten (nur ich)' : 'My favourites (only me)'), 'text-pink-200', FAV.map((h, i) => row(h, 'fav', i, '★')).join(''), de ? 'Noch keine. Mit „★ Favorit“ setzen.' : 'None yet.')}${b('🤖 ' + (de ? 'Automatisch' : 'Automatic'), 'text-slate-200', HL.map((h) => row(h, '', 0, h.ic)).join(''), '–')}</div>`;
    };
    // ---- Team-Buffs mit Uhrzeit: Ark-Skills, Anubis-Bonus, Allianz-Skills. deb = Schwächung durch den Gegner
    const EFN = { 6000: ['Marschtempo', 'march speed'], 12079: ['Punkte aus Gebäuden', 'building points'] };
    let TBF = null;
    function teamBuffs() {
      if (TBF) return TBF; TBF = [];
      for (const u of R.as) { const x = SKX.get(u[2]); if (!x || !x[4] || u[2] === 49) continue; const f = u[0] + (u[2] === 54 ? 200 : 0), de_ = x[2] === 'debuff'; TBF.push({ a: de_ ? 1 - u[1] : u[1], k: 'sk', s: u[2], n: x[1], f, e: Math.min(dur, f + x[4] * 10), tx: skillTxt(u[2]), deb: de_, by: u[3], h: hitTxt(u) }); }
      const B_ = (R.bf || []).filter((b) => b[1] === 2 && EFN[b[3]]);
      if (B_.length) { const G = new Map(); for (const b of B_) { const k = b[0] + '|' + b[5]; let q = G.get(k); if (!q) { q = { a: b[0], k: 'bo', n: 'Anubis', f: b[5], e: b[6], L: [] }; G.set(k, q); } q.e = Math.max(q.e, b[6]); q.L.push(`+${Math.round(b[4] * 100)} % ${L(...EFN[b[3]])}`); } for (const q of G.values()) TBF.push(Object.assign(q, { tx: q.L.join(', ') })); }
      else for (const a of [0, 1]) for (const k of BKs[a]) TBF.push({ a, k: 'bo', n: 'Anubis', f: k, e: Math.min(dur, k + 2400), tx: `+${Math.round(bossAt(a, k + 1) * 100)} % ${L(...EFN[12079])}` });
      const A_ = new Map(); for (const b of R.bf || []) if (b[1] === 1) { const k = b[0] + '|' + b[2]; let q = A_.get(k); if (!q) { q = { a: b[0], k: 'al', n: de ? 'Allianz-Skill' : 'Alliance skill', f: b[5], e: b[6], L: [] }; A_.set(k, q); } q.f = Math.min(q.f, b[5]); q.e = Math.max(q.e, b[6]); q.L.push(`+${Math.round(b[4] * 100)} % ${EFN[b[3]] ? L(...EFN[b[3]]) : L('(Wirkung ' + b[3] + ')', '(effect ' + b[3] + ')')}`); } for (const q of A_.values()) TBF.push(Object.assign(q, { tx: q.L.join(', ') }));
      return (TBF = TBF.filter((x) => x.e > x.f && (x.a === 0 || x.a === 1)).sort((x, y) => x.f - y.f));
    }
    const TBC = { sk: '#38bdf8', bo: '#f59e0b', al: '#94a3b8' }, bosL = () => (R.bos && R.bos.length ? R.bos.map((b) => ({ al: b[0], w: b[1], x: b[2], y: b[3], t: b[4], k: b[5] < 0 ? null : b[5], a: b[6], p: b[7], L: b[8] })) : R.ev.filter((e) => e[1] === 'boss').map((e) => ({ w: e[3], x: e[4], y: e[5], t: e[0], k: null, a: -1, p: -1, L: null })).concat(R.ev.filter((e) => e[1] === 'bossk').map((e) => ({ w: e[3], t: null, k: e[0], a: e[2], p: e[4], L: null }))));
    TAB.tb = (t) => {
      const B_ = teamBuffs().filter((b) => b.f <= t && okT(b.a)), pc = (v) => (100 * v / dur).toFixed(2) + '%';
      const lane = (a) => { const Q = B_.filter((b) => b.a === a), G = new Map(); for (const b of Q) { const k = (b.deb ? '1' : '0') + b.n; if (!G.has(k)) G.set(k, []); G.get(k).push(b); }
        return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div>${[...G.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([, L_]) => `<div class="alv-bl"><span class="truncate" title="${esc(L_[0].tx)}">${L_[0].k === 'sk' ? skSvg(L_[0].s, 14) : L_[0].k === 'bo' ? '☠' : '🏳️'} ${esc(L_[0].n)}${L_[0].deb ? ' <span class="text-red-300">▼</span>' : ''}</span><div class="alv-bt">${L_.map((b) => `<button type="button" data-alv-jt="${b.f}|-1" style="left:${pc(b.f)};width:max(3px,${pc(Math.min(b.e, t) - b.f)});background:${b.deb ? '#ef4444' : TBC[b.k]}" title="${ck(b.f)} – ${ck(b.e)} · ${esc(b.tx)}" aria-label="${esc(b.n)} ${ck(b.f)}"></button>`).join('')}<i style="left:${pc(S.t)}"></i></div></div>`).join('') || none(de ? 'Noch kein Buff.' : 'No boost yet.')}<div class="alv-bl"><span></span><div class="flex justify-between text-[10px] text-slate-500 tabular-nums">${[0, 0.25, 0.5, 0.75, 1].map((f) => `<span>${ck(dur * f)}</span>`).join('')}</div></div></div>`; };
      const BO = bosL().filter((b) => (b.t == null ? b.k : b.t) <= t).map((b) => Object.assign({ d: b.t != null && b.k != null ? (b.k - b.t) / 10 : null, nm: b.p >= 0 ? plName(b.p) : '', hs: b.L ? b.L.reduce((z, q) => z + q[1], 0) : null, ti: b.t == null ? b.k : b.t }, b));
      return `<div class="grid ${tmL().length > 1 ? 'xl:grid-cols-2' : ''} gap-3 text-xs">${tmL().map(lane).join('')}</div>`
        + sec('📋 ' + (de ? 'Alle mit Uhrzeit' : 'All with times'), tbl('tb', [['f', de ? 'von' : 'from', (b) => jB(b.f), 1], ['e', de ? 'bis' : 'to', (b) => ck(b.e), 1], ['a', 'Team', (b) => `<b style="color:${COL[b.a].l}">${tgN(b.a)}</b>`, 1], ['n', de ? 'Was' : 'What', (b) => `${b.k === 'sk' ? skSvg(b.s, 14) + ' ' + esc(b.n) + ' ' + skTag(b.s) : (b.k === 'bo' ? '☠ ' : '🏳️ ') + esc(b.n)}`, 1], ['tx', de ? 'Wirkung' : 'Effect', (b) => `<span class="whitespace-normal text-slate-300">${esc(b.tx)}</span>`, 1], ['h', de ? 'Märsche' : 'Marches', (b) => b.h || '–', 1]], B_, { so: ['f', 1], n: 10 }))
        + sec('☠ Anubis', tbl('bos', [['ti', de ? 'erschienen' : 'appeared', (b) => (b.t == null ? '–' : jB(b.t)), 1], ['k', de ? 'besiegt' : 'defeated', (b) => (b.k == null || b.k > t ? '–' : jB(b.k - 30, ck(b.k))), 1], ['d', de ? 'hat gelebt' : 'lived', (b) => (b.d == null ? '–' : mmss(b.d)), 1], ['w', de ? 'Welle' : 'Wave', (b) => b.w, 1], ['nm', de ? 'besiegt von' : 'defeated by', (b) => (b.k == null || b.k > t ? '–' : `${pN(b.p)} ${b.a >= 0 ? gN(tgN(b.a)) : ''}`), 1], ['hs', de ? 'Treffer vom Boss' : 'Hits by the boss', (b) => (b.hs == null ? '–' : b.hs), -1]], BO, Object.assign({ so: ['ti', 1] }, (R.v || 0) >= 8 ? { key: (b) => b.al + '_' + b.w, sub: (b) => tbl('bosx' + b.al + b.w, [['p', de ? 'Spieler' : 'Player', (q) => pN(q.p), 1], ['d', de ? 'Schaden am Boss' : 'Damage to the boss', (q) => fmtK(q.d), -1], ['s', de ? 'Anteil' : 'Share', (q) => pct(q.s), -1], ['h', de ? 'vom Boss getroffen' : 'hit by the boss', (q) => (q.h ? q.h + '×' : '–'), -1]], b.L.map((q) => ({ p: q[0], h: q[1], d: q[2], s: q[2] / Math.max(1, b.L.reduce((z, y) => z + y[2], 0)) })), { so: ['d', -1] }) } : {})))
        + ((R.v || 0) < 8 ? none(de ? 'Allianz-Skills und wen der Boss getroffen hat, erscheinen, sobald dieses Replay einmal neu aus dem Match-Ordner hochgeladen ist.' : 'Alliance skills and whom the boss hit appear once this replay is uploaded again from the match folder.') : '')
        + note(de ? 'Balken anklicken springt hin. ▼ rot = Schwächung durch den Gegner. Ein besiegter Anubis bringt 4 Minuten lang mehr Punkte aus Gebäuden (15 %, beim zweiten innerhalb von 4 Minuten 25 %), ab der zweiten Welle dazu Marschtempo.' : 'Click a bar to jump. ▼ red = weakened by the enemy. A defeated Anubis gives more points from buildings for 4 minutes (15%, 25% for the second within 4 minutes), from the second wave on also march speed.');
    };
    TAB.pl = (t) => {
      const F = R.fin, af = afkOf(), fp = new Map(((F && F.pl) || []).map((r) => [r[0], r]));
      const rows = R.pl.map((p, i) => { const d = ksAt(i, t), f = fp.get(i) || []; return { p: i, a: p[2], nm: p[1], k: d[0], s: d[1], tr: tradeR(d) || 0, d, w: cAt(winC[i], t), l: cAt(losC[i], t), g: cAt(gatC[i], t), i: af[i].filter((x) => x[0] + 600 <= t).reduce((z, x) => z + Math.min(x[1], t) - x[0], 0), pt: f[2] || 0 }; }).filter((r) => okT(r.a));
      const best = tmL().map((a) => { const L_ = rows.filter((r) => r.a === a && r.k + r.s > 1e5).sort((x, y) => y.tr - x.tr); return L_.length ? `<div class="rounded-lg border border-ink-800 bg-ink-950/60 px-2.5 py-1.5 text-xs"><b style="color:${COL[a].l}">${tgN(a)}</b> · ${de ? 'bester Trade' : 'best trade'} ${esc(plName(L_[0].p))} <b class="${tradeCls(L_[0].d)}">${tradeTxt(L_[0].d)}</b> · ${de ? 'schlechtester' : 'worst'} ${esc(plName(L_[L_.length - 1].p))} <b class="${tradeCls(L_[L_.length - 1].d)}">${tradeTxt(L_[L_.length - 1].d)}</b></div>` : ''; }).join('');
      return `<div class="grid sm:grid-cols-2 gap-2 mb-2">${best}</div>` + tbl('pl', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p) + (F && F.mvp === r.p ? ' ⭐' : ''), 1], ['k', 'Kills', (r) => fmtK(r.k), -1], ['s', de ? 'Schwer verwundet' : 'Sev. wounded', (r) => fmtK(r.s), -1], ['tr', 'Trade', (r) => `<b class="${tradeCls(r.d)}">${tradeTxt(r.d)}</b>`, -1, de ? 'Kills geteilt durch eigene Schwerverwundete' : 'kills divided by own severely wounded'], ['w', de ? 'Siege (beteiligt)' : 'Wins (involved)', (r) => fmtN(r.w), -1], ['l', de ? 'Verlorene Märsche' : 'Marches lost', (r) => fmtN(r.l), -1], ['g', de ? 'Gesammelt' : 'Gathered', (r) => fmtN(r.g), -1], ['i', 'AFK', (r) => (r.i ? mmss(r.i / 10) : '–'), -1], ['pt', de ? 'Punkte (Ende)' : 'Points (end)', (r) => fmtN(r.pt), -1]], rows, { so: ['k', -1], n: 20, at: (r) => `data-alv-cardp="${r.p}"` })
        + note(de ? 'Kills und Verwundete laufen live mit und enden genau beim Endstand des Spiels. Trade = Kills ÷ eigene Schwerverwundete, über 1 ist gut; bester und schlechtester ab 100.000 zusammen. AFK = ein Marsch steht mindestens 1 Minute und macht nichts. Spieler anklicken = seine Karte.' : 'Kills and wounded run live and end exactly at the game’s final numbers. Trade = kills ÷ own severely wounded, above 1 is good; best and worst from 100,000 combined. AFK = a march stands for at least 1 minute and does nothing. Click a player = player card.');
    };
    const L01 = de ? '0 → 1. Skill' : '0 → 1st skill', skLow = (p, h) => { const o = h.map((x) => heroSk(p, x)).filter(Boolean); return o.length ? ' ' + o.join(' ') : ''; };
    const cV = (v, a, b) => `<span class="${v == null ? 'text-slate-500' : v >= a ? 'text-emerald-300' : v >= b ? 'text-amber-300' : 'text-red-300'}">${pct(v)}</span>`;
    // je Haupt-Paar eines Spielers: Flächen-Treffer, Wut, Tempo, Aktivität, Tausch
    function pairsOf(p) {
      const G = new Map(), tp = tempo().filter((x) => x.p === p); for (const m of R.m) { if (m.p !== p || m.rb || !m.h[0]) continue; const k = pairK(m.h) + (m.mem ? '|r' : ''); let q = G.get(k); if (!q) { q = { h: m.h, ry: !!m.mem, n: 0, hit: 0, mx: 0, wv: 0, full: 0, sk: 0, gain: 0, lost: 0, near: 0, idle: 0, k: 0, s: 0, d: 0, dur: 0, M: [] }; G.set(k, q); }
        q.n++; q.M.push(m); if (m.d) q.d++; q.dur += m.e - m.s; const z = mKS(m); q.k += z[0]; q.s += z[1]; if (m.rw) { q.sk += m.rw[0]; q.gain += m.rw[2]; q.lost += m.rw[3] + m.rw[4]; } if (m.na) { q.near += m.na[0]; q.idle += m.na[1]; } for (const w of m.w || []) { const a = AOE_MAX[w[0]]; if (!a) continue; q.hit += w[3]; q.mx += w[2] * a; q.wv += w[2]; q.full += w[4]; } }
      return [...G.values()].map((q) => { const T_ = q.ry ? { f: null, c: null } : tStat(tp.filter((x) => pairK(x.h) === pairK(q.h))); return Object.assign(q, { nm: heroName(q.h[0]) + heroName(q.h[1]), aoe: q.wv >= 5 ? q.hit / q.mx : null, avg: q.wv ? q.hit / q.wv : null, fu: q.wv >= 5 ? q.full / q.wv : null, use: q.gain > 0 ? Math.max(0, 1 - q.lost / q.gain) : null, act: q.near >= 30 ? 1 - q.idle / q.near : null, tr: tradeR([q.k, q.s]) || 0, f: T_.f, c: T_.c, sh: q.sk }); }).sort((a, b) => b.k - a.k || b.n - a.n);
    }
    const pairTb = (id, p, n) => tbl(id, [['nm', de ? 'Marsch' : 'March', (q) => `${q.ry ? '🔺 ' : ''}${prN(q.h)}${skLow(p, q.h)}`, 1], ['n', de ? 'Mal' : 'Times', (q) => q.n + '×', -1], ['k', 'Kills', (q) => fmtK(q.k), -1], ['tr', 'Trade', (q) => `<b class="${tradeCls([q.k, q.s])}">${tradeTxt([q.k, q.s])}</b>`, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', (q) => (q.aoe == null ? '–' : `${cV(q.aoe, 0.65, 0.5)} ${gN('Ø ' + d1(q.avg))}`), -1, de ? 'getroffene von möglichen Gegnern' : 'hit of possible enemies'], ['fu', de ? 'voll' : 'full', (q) => pct(q.fu), -1, de ? 'Skills, die so viele Gegner trafen wie möglich' : 'skills that hit as many enemies as possible'], ['use', de ? 'Wut genutzt' : 'Rage used', (q) => cV(q.use, 0.8, 0.65), -1], ['f', L01, (q) => nS(q.f), 1], ['c', de ? 'danach alle' : 'then every', (q) => nS(q.c), 1], ['sh', 'Skills', (q) => fmtN(q.sk), -1], ['act', de ? 'Aktivität' : 'Activity', (q) => cV(q.act, 0.95, 0.88), -1], ['d', de ? 'besiegt' : 'defeated', (q) => `${q.d} ${gN(Math.round(100 * q.d / q.n) + ' %')}`, -1]], pairsOf(p), { so: ['k', -1], n: n || 6 });
    TAB.eff = () => {
      const E_ = eff(); if (!E_) return noV6; let rk = 0; const rows = E_.map((x, i) => Object.assign({ p: i, nm: plName(i), low: x.all == null }, x)).filter((x) => x.c > 0 && okT(plTeam(x.p))); rows.slice().sort((a, b) => (b.all == null ? -1 : b.all) - (a.all == null ? -1 : a.all)).forEach((x) => { x.rk = x.all == null ? null : ++rk; });
      return tbl('eff', [['rk', '#', (x) => (x.rk == null ? '–' : x.rk), 1], ['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['all', de ? 'Effektivität' : 'Effectiveness', (x) => `<div class="flex items-center gap-1.5"><b class="tabular-nums w-10 text-white">${pct(x.all)}</b><span class="alv-hsm h-1.5 rounded bg-ink-800 w-24 overflow-hidden"><span class="block h-full" style="width:${(x.all || 0) * 100}%;background:${col(plTeam(x.p)).c}"></span></span></div>`, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', (x) => cV(x.aoe, 0.65, 0.5), -1], ['use', de ? 'Wut-Nutzung' : 'Rage use', (x) => cV(x.use, 0.8, 0.65), -1], ['act', de ? 'Aktivität' : 'Activity', (x) => cV(x.act, 0.95, 0.88), -1], ['tr', de ? 'Kampf-Tausch' : 'Exchange', (x) => cV(x.tr, 0.5, 0.4), -1], ['c', 'Skills', (x) => x.c, -1]], rows, { so: ['rk', 1], n: 15, key: (x) => x.p, sub: (x) => pairTb('effx' + x.p, x.p, 8) + `<div class="mt-1.5"><button type="button" data-alv-cardp="${x.p}" class="px-2 py-0.5 rounded-md border border-ink-600 hover:text-gold-300">🃏 ${de ? 'Spieler-Karte' : 'Player card'}</button></div>` })
        + note(de ? 'Spieler anklicken klappt seine Märsche auf. Effektivität = Durchschnitt der vier Werte, ab 30 Skills. AoE-Treffer: getroffene von möglichen Gegnern. Aktivität: Zeit mit Gegner in Reichweite, in der der Marsch kämpft oder läuft. Kampf-Tausch: Kills ÷ (Kills + eigene Schwerverwundete).' : 'Click a player to open the marches. Effectiveness = average of the four values, from 30 skills. AoE hits: hit of possible enemies. Activity: time with an enemy in range in which the march fights or moves. Exchange: kills ÷ (kills + own severely wounded).');
    };
    // ---- Märsche: Pausen, 5/4 Märsche draußen, AFK, Tempo
    const outC = (P, t1) => { const c = [0, 0, 0, 0, 0, 0], t0 = P.t0; t1 = Math.min(t1, P.t1); if (t1 >= P.t1) return P.c; if (t1 <= t0) return c; let n = 0, l = t0; for (const [t, k] of P.n) { const z = Math.max(t0, Math.min(t1, t)); if (z > l) { c[Math.max(0, Math.min(5, n))] += z - l; l = z; } n = k; if (t >= t1) break; } if (t1 > l) c[Math.max(0, Math.min(5, n))] += t1 - l; return c; };
    const gapL = (p, t) => outs()[p].gap.filter((g) => g[0] <= t && (g[1] < 0 || g[1] <= t)).map((g) => ({ f: g[0], e: g[1], d: ((g[1] < 0 ? Math.min(t, tEndM) : g[1]) - g[0]) / 10, dead: g[2], h: [g[3], g[4]], i: g[5], hi: g[6], k: g[7], nh: [g[8], g[9]], nk: g[8] ? pairK([g[8], g[9]]) : '', hk: pairK([g[3], g[4]]) }));
    // Sprung zum Heimkommen (der Marsch, der heimkam) und zum Losschicken (der Marsch, der danach losging)
    const atHome = (g) => (g.hi >= 0 ? Math.max(R.m[g.hi].s, Math.min(g.f, R.m[g.hi].e) - 20) : g.f - 20), jHome = (g) => jB(atHome(g), ck(g.f), g.hi), jNext = (g) => (g.e < 0 ? (de ? 'nicht mehr' : 'not again') : jB(g.e + 10, ck(g.e), g.i));
    const gapT = (g) => `${g.dead ? '☠' : '↩'} ${prN(g.h)}${g.e < 0 ? '' : g.nk === g.hk ? '' : ` → ${prN(g.nh)}`}`;
    // Warum waren keine 5 draußen? Jede Lücke auf einem der 5 Plätze mit Grund
    const PK = { m: [de ? 'Im Feld' : 'In the field', '#38bdf8'], gar: [de ? 'Im Gebäude' : 'In a building', '#22c55e'], ry: ['Rally', '#a855f7'], gat: [de ? 'Sammelt' : 'Gathering', '#eab308'], rb: [de ? 'Heimweg' : 'Way home', '#64748b'] }, PKO = { rw: 'ry', tot: 'm' };
    const idleL = (P, t1) => { const L_ = [], e_ = Math.min(t1, P.t1); P.sl.forEach((Q, k) => { const f = Q.length ? Q[0].s : 1e9; if (f > P.t0 + 100) L_.push({ k, f: P.t0, e: f < 1e9 ? f : -1, w: 'new', nh: Q.length ? Q[0].c.h : null, i: Q.length ? Q[0].c.x : -1, hi: -1 }); }); for (const g of gapL(P.p, 1e9)) if (g.f < e_ && !(P.left && g.e < 0 && g.f >= P.t1 - 1)) L_.push(Object.assign({}, g, { w: g.dead ? 'dead' : 'home' })); return L_.filter((g) => g.f < e_).map((g) => Object.assign(g, { d: ((g.e < 0 ? e_ : Math.min(g.e, e_)) - g.f) / 10, op: g.e < 0 || g.e > e_, mv: R.ct.some((q) => q[0] === P.p && q[1] > Math.max(g.f, 200) && q[1] < (g.e < 0 ? e_ : g.e)) })); };
    const whyT = (g) => `${g.w === 'new' ? (de ? 'noch kein Marsch auf diesem Platz' : 'no march on this slot yet') : g.w === 'dead' ? `☠ ${prN(g.h)} ${de ? 'besiegt' : 'defeated'}` : `↩ ${prN(g.h)} ${de ? 'nach Hause geholt' : 'brought home'}`}${g.mv ? ` <span class="text-slate-400">· ${de ? 'in der Zeit umgezogen' : 'moved the city meanwhile'}</span>` : ''}`;
    const slotW = (P, t1) => { const I_ = idleL(P, t1).filter((g) => g.d >= 10); return `<div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-300 mb-1">${Object.values(PK).map(([l, c]) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${c}"></span>${l}</span>`).join('')}<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:rgba(239,68,68,.45)"></span>${de ? 'zu Hause' : 'at home'}</span></div><canvas data-alv-ch data-alv-slc="${P.p}" class="w-full cursor-pointer block" role="img" aria-label="${de ? 'Die 5 Marsch-Plätze im Verlauf' : 'The 5 march slots over time'}" style="height:122px"></canvas>
      <div class="mt-2 mb-0.5 font-semibold text-slate-200">${de ? 'Warum waren keine 5 draußen?' : 'Why were there not 5 out?'}</div>${tbl('slw' + P.p, [['d', de ? 'Dauer' : 'Length', (g) => `<b class="${g.d > 60 ? 'text-red-300' : 'text-white'}">${sS(g.d)}</b>`, -1], ['f', de ? 'von' : 'from', (g) => (g.w === 'new' ? ck(g.f) : jHome(g)), 1], ['e', de ? 'bis' : 'to', (g) => (g.op ? (g.e < 0 ? (de ? 'nicht mehr los' : 'not sent again') : '…') : jNext(g)), 1], ['w', de ? 'Grund' : 'Reason', whyT, 1], ['nk', de ? 'danach los' : 'sent next', (g) => (g.op || !g.nh ? '–' : prN(g.nh)), 1]], I_, { so: ['d', -1], n: 10, none: de ? 'Keine Lücke über 10 Sekunden.' : 'No gap over 10 seconds.' })}`; };
    function drawSl() {
      host.querySelectorAll('[data-alv-slc]').forEach((el) => { const p = +el.dataset.alvSlc, q = cvs(`[data-alv-slc="${p}"]`), P = outs()[p]; if (!q || !P) return; const { c, g, w, h } = q, L0 = 14, RH = 20, X_ = (t) => L0 + t / dur * (w - L0 - 6), t1 = Math.min(S._st || S.t, tEndM), top = 1, bot = top + 5 * RH; axisT(g, X_, top, bot, h - 8, w);
        for (let k = 0; k < 5; k++) { const y = top + k * RH; g.fillStyle = '#8fa0b8'; g.textAlign = 'left'; g.font = '10px Inter, system-ui'; g.fillText(String(k + 1), 2, y + RH / 2); const a = X_(Math.min(P.t0, t1)), b = X_(Math.min(P.t1, t1)); g.fillStyle = 'rgba(239,68,68,.32)'; g.fillRect(a, y + 3, Math.max(0, b - a), RH - 6);
          for (const x of P.sl[k]) for (const y_ of x.c.q) { const pr = (s, e, kd) => { s = Math.max(s, x.s); e = Math.min(e, x.e, t1); if (e <= s) return; const x0_ = X_(s); g.fillStyle = PK[kd][1]; g.fillRect(x0_, y + 2, Math.max(1, X_(e) - x0_), RH - 4); }; const kd = PKO[y_.k] || y_.k; if (y_.hw) { pr(y_.s, y_.hw, kd); pr(y_.hw, y_.e, 'rb'); } else pr(y_.s, y_.e, kd); }
          for (const x of P.sl[k]) if (x.s < t1) { g.fillStyle = '#07090f'; g.fillRect(X_(x.s) - 0.5, y + 2, 1, RH - 4); } }
        g.fillStyle = '#fde68a'; g.fillRect(X_(S.t) - 1, top, 2, bot - top); c._x = [L0, w - 6];
        c._at = (px, py) => { const k = Math.floor((py - top) / RH), t = (px - L0) / (w - L0 - 6) * dur; if (k < 0 || k > 4 || t < 0 || t > t1) return null; const x = P.sl[k].find((z) => z.s <= t && z.e >= t); if (!x) return { t, k, gap: t >= P.t0 && t <= P.t1 ? idleL(P, 1e9).find((z) => z.k === k && z.f <= t && (z.e < 0 || z.e >= t)) : null }; const Q = x.c.q.filter((z) => z.s <= t && z.e >= t), y_ = Q[Q.length - 1] || x.c.q[0]; return { t, k, x, y: y_ }; };
        c._tip = (px, py) => { const z = c._at(px, py); if (!z) return ''; if (!z.x) return z.gap ? `<b>${ck(z.t)}</b> · ${de ? 'zu Hause' : 'at home'} ${sS(z.gap.d)}<br>${whyT(z.gap)}${z.gap.e >= 0 && z.gap.nh ? `<br>${de ? 'danach' : 'then'}: ${prN(z.gap.nh)}` : ''}` : ''; const y = z.y, hw = y.hw && z.t >= y.hw, kd = hw ? 'rb' : PKO[y.k] || y.k; return `<b>${ck(z.t)}</b> · ${PK[kd][0]}${y.k === 'gar' && y.x >= 0 ? ` · ${esc(bldN(y.x))}` : ''}<br>${prN(z.x.c.h)}<br><span class="text-slate-400">${ck(z.x.s)} – ${ck(z.x.e)} ${de ? 'draußen' : 'out'}${y.u && y.k !== 'rb' ? ` · ${de ? 'in der Aufnahme nicht zu sehen' : 'not visible in the recording'}` : ''}</span>`; }; });
    }
    function clickSl(c, px, py) { const z = c._at && c._at(px, py); if (!z) return; if (!z.x) { if (z.gap && z.gap.hi >= 0) goTo(atHome(z.gap), R.m[z.gap.hi]); else goTo(z.t, null); return; } const y = z.y; if (y.k === 'gar' && y.x >= 0) goTo(z.t, null, { sel: { b: y.x }, xy: [R.bd[y.x][1], R.bd[y.x][2]] }); else if ((y.k === 'gat' || y.x < 0) && y.z) goTo(z.t, null, { xy: y.z }); else goTo(z.t, y.x >= 0 && y.k !== 'gat' ? R.m[y.x] : null); }
    TAB.mar = (t) => {
      const V = S.mv || 'gap', O_ = outs().filter((P) => okT(P.a)), t1 = Math.min(t, tEndM); let o = `<div class="mb-2">${segB('data-alv-mv', [['gap', de ? '⏱ Bis zum nächsten Marsch' : '⏱ Until the next march'], ['out', de ? '🚩 5 / 4 Märsche draußen' : '🚩 5 / 4 marches out'], ['afk', '💤 AFK'], ['spd', de ? '🏃 Tempo' : '🏃 Speed']], V)}</div>`;
      if (V === 'gap') {
        const rows = O_.map((P) => Object.assign({ p: P.p, nm: plName(P.p) }, gapStat(P, t1))).filter((r) => r.n > 0).map((r) => Object.assign(r, { low: r.n < 5 })), T_ = tmL().map((a) => { const G = [].concat(...O_.filter((P) => P.a === a).map((P) => P.gap.filter((g) => g[1] >= 0 && g[1] <= t1))), m = (L_) => medOf(L_.map((g) => (g[1] - g[0]) / 10)); return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="alv-kg">${kpi(de ? 'typische Pause' : 'typical break', sS(m(G)))}${kpi(de ? 'nach Niederlage' : 'after a defeat', sS(m(G.filter((g) => g[2]))), `${G.filter((g) => g[2]).length}×`)}${kpi(de ? 'normal heim' : 'normal return', sS(m(G.filter((g) => !g[2]))), `${G.filter((g) => !g[2]).length}×`)}${kpi(de ? 'über 1 Minute' : 'over 1 minute', G.filter((g) => g[1] - g[0] > 600).length + '×')}</div></div>`; }).join('');
        o += `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3 mb-3">${T_}</div>` + tbl('gap', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['m', de ? 'typisch' : 'typical', (r) => `<b class="text-white">${sS(r.m)}</b>`, 1, de ? 'die mittlere Pause: die Hälfte war kürzer, die Hälfte länger' : 'the middle break: half were shorter, half longer'], ['d', de ? 'nach Niederlage' : 'after defeat', (r) => `${sS(r.d)} ${gN(r.nd + '×')}`, 1], ['h', de ? 'normal heim' : 'normal return', (r) => `${sS(r.h)} ${gN(r.nh + '×')}`, 1], ['lo', de ? 'schnellste' : 'fastest', (r) => sS(r.lo), 1], ['hi', de ? 'längste' : 'longest', (r) => `<span class="${r.hi > 120 ? 'text-red-300' : ''}">${sS(r.hi)}</span>`, -1], ['x', de ? 'über 1 Min.' : 'over 1 min', (r) => (r.x ? `<span class="text-amber-200">${r.x}×</span>` : '–'), -1], ['n', de ? 'Pausen' : 'Breaks', (r) => r.n, -1]], rows, { so: ['m', 1], n: 15, key: (r) => r.p, sub: (r) => tbl('gapx' + r.p, [['d', de ? 'Pause' : 'Break', (g) => `<b class="${g.d > 60 ? 'text-red-300' : 'text-white'}">${sS(g.d)}</b>`, -1], ['f', de ? 'daheim um' : 'home at', jHome, 1], ['hk', de ? 'wer kam heim' : 'which came home', (g) => `${g.dead ? '☠' : '↩'} ${prN(g.h)}`, 1], ['e', de ? 'wieder los' : 'sent again', jNext, 1], ['nk', de ? 'wer ging danach los' : 'which was sent next', (g) => (g.e < 0 ? '–' : g.nk === g.hk ? `<span class="text-slate-400">${de ? 'derselbe' : 'the same'}</span>` : prN(g.nh)), 1]], gapL(r.p, t1).filter((g) => g.e >= 0 || !outs()[r.p].left), { so: ['d', -1], n: 12 }) });
        o += note(de ? 'Jeder hat 5 Marsch-Plätze. Gezählt wird, wie lange ein Platz zu Hause frei ist: vom Heimkommen bis zum nächsten Losschicken. Geht ein anderes Paar los, belegt es den Platz. Der Heimweg selbst zählt nicht. Spieler anklicken zeigt jede einzelne Pause, ein Klick auf die Uhrzeit springt zu genau diesem Marsch (☠ = besiegt, ↩ = normal heim).' : 'Everyone has 5 march slots. It counts how long a slot stays free at home: from coming home until the next march is sent. If another pair leaves, it takes the slot. The way home does not count. Click a player to see every single break; clicking a time jumps to exactly that march (☠ = defeated, ↩ = came home normally).');
      } else if (V === 'out') {
        const rows = O_.map((P) => { const c = outC(P, t1), all = Math.max(1, c.reduce((z, v) => z + v, 0)), l = c[0] + c[1] + c[2] + c[3]; return { p: P.p, nm: plName(P.p), c5: c[5], c4: c[4], c3: c[3], c2: l - c[3], c, all, av: c.reduce((z, v, i) => z + v * i, 0) / Math.max(1, c.reduce((z, v) => z + v, 0)), P }; }).filter((r) => r.av > 0.05), z = (v, r) => `<b>${mmss(v / 10)}</b> ${gN(Math.round(100 * v / r.all) + ' %')}`, da = (P) => (P.t0 > OUTA() + 600 ? gN(`${de ? 'ab' : 'from'} ${ck(P.t0)}`) : '') + (P.left && P.t1 <= t1 ? gN(` ${de ? 'bis' : 'until'} ${ck(P.t1)}`) : ''), K = ['#334155', '#475569', '#64748b', '#94a3b8', '#38bdf8', '#22c55e'];
        o += `<div class="flex flex-wrap gap-x-3 text-[11px] text-slate-300 mb-1.5">${[[5, '5'], [4, '4'], [3, '3'], [1, de ? 'weniger' : 'fewer']].map(([k, l]) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${K[k]}"></span>${l} ${de ? 'Märsche' : 'marches'}</span>`).join('')}</div>` + tbl('out', [['nm', de ? 'Spieler' : 'Player', (r) => `${pN(r.p)} ${da(r.P)}`, 1], ['av', de ? 'Verteilung' : 'Split', (r) => `<div class="flex h-2.5 w-28 sm:w-40 rounded overflow-hidden">${[5, 4, 3, 2, 1, 0].map((i) => (r.c[i] ? `<div style="width:${100 * r.c[i] / r.all}%;background:${K[i]}"></div>` : '')).join('')}</div>`, -1], ['c5', de ? '5 Märsche' : '5 marches', (r) => z(r.c5, r), -1], ['c4', de ? '4 Märsche' : '4 marches', (r) => z(r.c4, r), -1], ['c3', de ? '3 Märsche' : '3 marches', (r) => z(r.c3, r), -1], ['c2', de ? 'weniger' : 'fewer', (r) => z(r.c2, r), -1], ['av', de ? 'Ø draußen' : 'Avg out', (r) => d1(r.av), -1]], rows, { so: ['c5', -1], n: 15, key: (r) => r.p, sub: (r) => slotW(r.P, t1) });
        o += note(de ? 'Jeder Marsch, der nicht zu Hause ist, zählt: im Feld, auf dem Rückweg, beim Sammeln, in einer Garnison oder in einer Rally. 4 im Feld und 1 beim Sammeln sind also 5. Gezählt ab dem ersten Losschicken im Match, bei Nachrückern ab ihrer Ankunft, und nur solange jemand dabei war. Spieler anklicken zeigt die 5 Plätze im Verlauf mit dem Grund für jede Lücke; ein Klick ins Diagramm springt dorthin.' : 'Every march that is not at home counts: in the field, on the way back, gathering, in a garrison or in a rally. 4 in the field and 1 gathering make 5. Counted from the first march sent in the match, for substitutes from their arrival, and only while someone was present. Click a player to see the 5 slots over time with the reason for every gap; clicking the chart jumps there.');
      } else if (V === 'afk') {
        const rows = afkOf().map((L_, p) => { const Q = L_.filter((x) => x[0] + 600 <= t1).map((x) => [x[0], Math.min(x[1], t1), x[2]]); return { p, nm: plName(p), Q, n: Q.length, s: Q.reduce((z, x) => z + x[1] - x[0], 0) / 10, mx: Math.max(0, ...Q.map((x) => x[1] - x[0])) / 10 }; }).filter((r) => r.n && okT(plTeam(r.p)));
        o += tbl('afk', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'zusammen' : 'total', (r) => mmss(r.s), -1], ['n', de ? 'wie oft' : 'how often', (r) => r.n + '×', -1], ['mx', de ? 'am längsten' : 'longest', (r) => mmss(r.mx), -1]], rows, { so: ['s', -1], n: 15, key: (r) => r.p, sub: (r) => r.Q.map((x) => `<div>${jB(x[0], ck(x[0]) + ' – ' + ck(x[1]), MIX.get(x[2]))} <b>${mmss((x[1] - x[0]) / 10)}</b> ${gN(prN(x[2].h))}</div>`).join(''), none: de ? 'Bis jetzt war niemand AFK.' : 'Nobody was AFK so far.' }) + note(de ? 'AFK = ein Marsch steht mindestens 60 Sekunden auf der Stelle, ohne zu kämpfen oder zu sammeln. Nicht als AFK zählt, wer läuft oder mit Absicht wartet: am eigenen Gebäude, vor der Öffnung an einem noch freien Gebäude, an der Arche, am Anubis-Altar oder auf einem Ressourcen-Platz.' : 'AFK = a march stands still for at least 60 seconds without fighting or gathering. Not AFK: marches that move or wait on purpose – at an own building, before the opening at a building nobody held yet, at the Ark, at the Altar of Anubis or on a resource spot.');
      } else {
        const rows = R.pl.map((p, i) => { const ms = R.m.filter((m) => m.p === i && !m.rb && m.v); if (!ms.length || !okT(p[2])) return null; const pv = ms.map((m) => m.v).sort((a, b) => a - b), me = ms.map(mSpeed).filter((v) => v > 0).sort((a, b) => a - b); return { p: i, nm: p[1], n: ms.length, v: pv[Math.floor(pv.length / 2)], g: me.length ? me[Math.floor(me.length / 2)] : null, lo: pv[0], hi: pv[pv.length - 1] }; }).filter(Boolean), al_ = rows.map((r) => r.v).sort((a, b) => a - b), mid = al_.length ? al_[Math.floor(al_.length / 2)] : 0, d2 = (v) => (v == null ? '–' : v.toFixed(2).replace('.', DZ));
        o += tbl('spd', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['v', de ? 'Tempo' : 'Speed', (r) => `<span class="${r.v < mid * 0.92 ? 'text-red-300' : 'text-white'}">${d2(r.v)}</span>`, 1], ['g', de ? 'gemessen' : 'measured', (r) => d2(r.g), 1], ['lo', de ? 'langsamster' : 'slowest', (r) => d2(r.lo), 1], ['hi', de ? 'schnellster' : 'fastest', (r) => d2(r.hi), -1], ['n', de ? 'Märsche' : 'Marches', (r) => r.n, -1]], rows, { so: ['v', 1], n: 15, at: (r) => `data-alv-cardp="${r.p}"` }) + note(de ? `Felder pro Sekunde im ganzen Match, Rückmärsche nach einer Niederlage zählen nicht. Rot = über 8 % langsamer als die Mitte (${d2(mid)}). „Gemessen“ = wirklich gelaufen, mit Stehen im Weg.` : `Tiles per second in the whole match, returns after a defeat do not count. Red = over 8% slower than the middle (${d2(mid)}). “Measured” = really walked, including standing in the way.`);
      }
      return o;
    };
    // ---- Player card: alle Werte eines Spielers mit Team-Schnitt und Platz im Team
    let PMK = -1, PMV = null; const heim = (m) => { if (m.d || m.rb || m.mem || !m.dg || !(m.dg[0] + m.dg[1] > 0) || !m.mx) return false; const tr = trAt(m.tr, m.e) || 0; return tr >= m.mx * 0.7 && near2(posA(m, m.e), cityAt(m.p, m.e), 9); }, umz = (m) => { const q = m.pn; if (!m.d || !q) return 0; let b = 0; for (let k = 0; k + 2 < q.length; k += 3) if (q[k + 1] >= m.e - 60 && q[k] <= m.e) b = Math.max(b, q[k + 2]); return b >= 3 ? b : 0; };
    const garJ = (p, t) => { const o = []; R.gd.forEach((G, bi) => { let on = null; for (const [a, L_] of G || []) { if (a > t) break; const x = L_.find((q) => q[0] === p); if (x && !on) on = { bi, f: a, n: x[3], h: [x[1], x[2]], first: L_[0][0] === p && L_.length === 1 }; else if (!x && on) { on.e = a; o.push(on); on = null; } } if (on) { on.e = Math.min(t, tEndM); o.push(on); } }); return o.sort((a, b) => a.f - b.f); };
    function pmet(t) {
      const k = Math.floor(t / 50); if (k === PMK) return PMV; PMK = k; const E_ = eff(), Y = ryInfo().filter((y) => y.r[0] <= t), GT = new Map(garTime(t)), A_ = afkOf(), TP = tempo(), by = R.pl.map(() => []); for (const m of R.m) if (by[m.p] && m.s <= t) by[m.p].push(m); const tr_ = trips();
      return (PMV = R.pl.map((_, p) => {
        const ks = ksAt(p, t), e = (E_ && E_[p]) || {}, P = outs()[p], g = gapStat(P, t), c = outC(P, Math.min(t, tEndM)), q = tStat(TP.filter((x) => x.p === p)), gt = GT.get(p), ld = Y.filter((y) => y.p === p), ldF = ld.filter((y) => y.end <= t && ryS(y) != null), jo = [], af = A_[p].filter((x) => x[0] + 600 <= t).map((x) => Math.min(t, x[1]) - x[0]); for (const y of Y) { const z = y.mem.findIndex((w, i) => i && w.p === p); if (z > 0) jo.push([y, y.mem[z]]); }
        const T_ = tr_.filter((x) => x.p === p && x.t0 <= t), M_ = by[p], on = M_.filter((m) => !m.rb).length > 2 || !!gt, gj = garJ(p, t), oT = c.reduce((a, b) => a + b, 0) || 1;
        return { on, k: ks[0], s: ks[1], tr: ks[0] + ks[1] > 2e4 ? tradeR(ks) : null, w: cAt(winC[p], t), l: cAt(losC[p], t), all: e.all, aoe: e.aoe, use: e.use, act: e.act, sk: e.c || 0, f: q.f, c: q.c, gd: g.d, gh: g.h, gx: g.x, gn: g.n, o5: c[5] / oT, o4: c[4] / oT, o3: (c[0] + c[1] + c[2] + c[3]) / oT, o5s: c[5], o4s: c[4], o3s: c[0] + c[1] + c[2] + c[3], an: af.length, as: af.reduce((a, b) => a + b, 0), am: Math.max(0, ...af), rl: ld.length, rk: ldF.length ? ldF.filter((y) => ryS(y) === 1).length / ldF.length : null, rj: jo.length, rs: medOf(jo.map((x) => x[1].s).filter((v) => v != null)), rt: jo.filter((x) => x[1].late).length, rw: Y.reduce((z, y) => z + (y.who === p ? y.wait : 0), 0), gs: gt ? gt.s : 0, ga: gt ? gt.tr / Math.max(1, gt.s) : null, gv: gj.filter((x) => !x.first).length, pp: T_.filter((x) => !x.lost && !x.late && x.te != null && x.te <= t).reduce((z, x) => z + x.est, 0), pl: T_.filter((x) => x.lost && x.tl <= t).reduce((z, x) => z + x.amt, 0), pd: T_.filter((x) => x.late).reduce((z, x) => z + x.est, 0), xu: M_.filter((m) => m.e <= t && umz(m)).length, xh: M_.filter((m) => m.e <= t && heim(m)).length, ld, jo, gj, T_ };
      }));
    }
    const MIXo = (m) => MIX.get(m);
    // [Schlüssel, Titel, Anzeige, besser: 1 = weniger, −1 = mehr, 0 = ohne Wertung, Liste der Zeitpunkte]
    const CMET = () => { const tm_ = (v) => mmss(v / 10); return [
      ['⚔️ ' + (de ? 'Kampf' : 'Fighting'), [['k', 'Kills', fmtK, -1], ['s', de ? 'Schwer verwundet' : 'Sev. wounded', fmtK, 0], ['tr', 'Trade', (v) => (v === Infinity ? '∞' : v.toFixed(2).replace('.', DZ)), -1], ['w', de ? 'Siege (beteiligt)' : 'Wins (involved)', fmtN, -1], ['l', de ? 'Verlorene Märsche' : 'Marches lost', fmtN, 1, (p, t) => R.kf.filter((k) => k[1] === p && k[0] <= t).map((k) => { const m = R.m.find((x) => x.p === p && (x.d || x.rd) && Math.abs(x.e - k[0]) <= 30), b = m ? -1 : R.bd.findIndex((q) => Math.hypot(q[1] - k[2], q[2] - k[3]) < 22); return [k[0] - 50, `☠ ${m ? (m.mem ? '🔺 ' : '') + prN(m.h) : b >= 0 ? `${de ? 'in der Garnison' : 'in the garrison'} ${esc(bldN(b))}` : ''} ${gN(`${de ? 'gegen' : 'vs'} ${k[4].length}`)}`, m ? MIXo(m) : -1]; })], ['all', de ? 'Effektivität' : 'Effectiveness', pct, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', pct, -1], ['use', de ? 'Wut genutzt' : 'Rage used', pct, -1], ['f', L01, nS, 1], ['c', de ? 'danach Skill alle' : 'then a skill every', nS, 1], ['sk', de ? 'Skills gezündet' : 'Skills fired', fmtN, -1], ['act', de ? 'Aktivität' : 'Activity', pct, -1]]],
      ['🚩 ' + (de ? 'Märsche' : 'Marches'), [['gd', de ? 'wieder draußen nach Niederlage' : 'out again after a defeat', sS, 1, (p, t) => gapL(p, t).filter((g) => g.dead && g.e >= 0).sort((a, b) => b.d - a.d).slice(0, 20).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ['gh', de ? 'wieder draußen nach normalem Heimweg' : 'out again after a normal return', sS, 1, (p, t) => gapL(p, t).filter((g) => !g.dead && g.e >= 0).sort((a, b) => b.d - a.d).slice(0, 20).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ['gx', de ? 'Pausen über 1 Minute' : 'breaks over 1 minute', (v) => v + '×', 1, (p, t) => gapL(p, t).filter((g) => g.d > 60 && g.e >= 0).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ['o5', de ? '5 Märsche draußen' : '5 marches out', (v, x) => `${tm_(x.o5s)} <small>${pct(v)}</small>`, -1], ['o4', de ? '4 Märsche draußen' : '4 marches out', (v, x) => `${tm_(x.o4s)} <small>${pct(v)}</small>`, 0], ['o3', de ? 'weniger draußen' : 'fewer out', (v, x) => `${tm_(x.o3s)} <small>${pct(v)}</small>`, 1]]],
      ['💤 AFK', [['an', de ? 'wie oft' : 'how often', (v) => v + '×', 1, (p, t) => afkOf()[p].filter((x) => x[0] + 600 <= t).map((x) => [x[0], `<b>${tm_(x[1] - x[0])}</b> ${gN(prN(x[2].h))}`, MIXo(x[2])])], ['as', de ? 'zusammen' : 'total', tm_, 1], ['am', de ? 'am längsten' : 'longest', tm_, 1]]],
      ['🔺 Rallys', [['rl', de ? 'gestartet' : 'called', fmtN, 0, (p, t) => pmet(t)[p].ld.map((y) => [y.r[0], `${esc(ryGoal(y.r))} · <span class="${RES[y.res][1]}">${RES[y.res][0]}</span> · ${y.n} ${de ? 'dabei' : 'joined'}`, y.r[5]])], ['rk', de ? 'davon erfolgreich' : 'of them successful', pct, -1], ['rj', de ? 'mitgemacht' : 'joined', fmtN, -1, (p, t) => pmet(t)[p].jo.map(([y, q]) => [y.r[0], `${pN(y.p)} → ${esc(ryGoal(y.r))}${q.s == null ? '' : ` · ${de ? 'da nach' : 'in after'} ${Math.round(q.s)} s`}`, y.r[5]])], ['rs', de ? 'da nach dem Aufruf in' : 'in after the call within', sS, 1], ['rt', de ? 'zu spät' : 'late', (v) => v + '×', 1, (p, t) => pmet(t)[p].jo.filter((x) => x[1].late).map(([y, q]) => [y.r[0] + 550, `${pN(y.p)} → ${esc(ryGoal(y.r))} · ${de ? 'da nach' : 'in after'} ${Math.round(q.s)} s`, y.r[5]])], ['rw', de ? 'Rally wartete auf ihn' : 'rally waited for him', (v) => String(Math.round(v * 10) / 10).replace('.', DZ) + ' s', 1, (p, t) => ryInfo().filter((y) => y.who === p && y.r[0] <= t).map((y) => [y.r[0] + 600, `<b>${y.wait} s</b> · ${pN(y.p)} → ${esc(ryGoal(y.r))}`, y.r[5]])]]],
      ['🏛 ' + (de ? 'Gebäude' : 'Buildings'), [['gs', de ? 'Zeit in Garnisonen' : 'time in garrisons', tm_, -1, (p, t) => garJ(p, t).map((x) => [x.f, `${esc(bldN(x.bi))} · <b>${tm_(x.e - x.f)}</b> · ${fmtK(x.n)}`, -1])], ['ga', de ? 'Ø Truppen darin' : 'avg troops inside', fmtK, -1], ['gv', de ? 'andere verstärkt' : 'reinforced others', (v) => v + '×', -1, (p, t) => garJ(p, t).filter((x) => !x.first).map((x) => [x.f, `${esc(bldN(x.bi))} · ${fmtK(x.n)}`, -1])]]],
      ['🌾 ' + (de ? 'Sammeln' : 'Gathering'), [['pp', de ? 'Punkte' : 'points', (v) => fmtN(v), -1, (p, t) => pmet(t)[p].T_.filter((x) => x.te != null && x.te <= t && !x.lost).map((x) => [x.t0, `${fmtN(x.amt)} ${de ? 'Proviant' : 'provisions'} ≈ ${fmtN(x.est)} ${de ? 'Punkte' : 'points'}${x.dead ? ' ☠' : ''}`, x.ms.length ? x.ms[x.ms.length - 1] : -1])], ['pl', de ? 'Proviant im Feld verloren' : 'provisions lost in the field', (v) => fmtN(v), 1, (p, t) => pmet(t)[p].T_.filter((x) => x.lost && x.tl <= t).map((x) => [x.tl - 50, `<b class="text-red-300">−${fmtN(x.amt)}</b>`, x.ms[x.ms.length - 1]])], ['pd', de ? 'zu spät daheim' : 'home too late', (v) => fmtN(v), 1]]],
      ['🗑 ' + (de ? 'Verschenkt' : 'Wasted'), [['xu', de ? 'eingekesselt gestorben' : 'died surrounded', (v) => v + '×', 1, (p, t) => R.m.filter((m) => m.p === p && m.e <= t && umz(m)).map((m) => [m.e - 80, `${umz(m)} ${de ? 'Gegner' : 'enemies'} ${gN(prN(m.h))}`, MIXo(m)])], ['xh', de ? 'mit vielen Truppen heim' : 'went home with many troops', (v) => v + '×', 1, (p, t) => R.m.filter((m) => m.p === p && m.e <= t && heim(m)).map((m) => [m.e - 80, `${fmtK(trAt(m.tr, m.e))} / ${fmtK(m.mx)} ${gN(prN(m.h))}`, MIXo(m)])], ['nu', de ? 'Wut nicht genutzt' : 'rage not used', pct, 1]]]]; };
    TAB.card = (t) => {
      const F = R.fin; let p = S.cardP != null ? S.cardP : S.pl; if (p == null || p < 0) p = F && F.mvp >= 0 ? F.mvp : 0; S.cardP = p; const a = plTeam(p), c = col(a), f = fpl.get(p) || [], V = {}, N = {}; for (const k of R.kf) { if (k[0] > t) break; if (k[4].includes(p)) V[k[1]] = (V[k[1]] || 0) + 1; if (k[1] === p) for (const q of k[4]) N[q] = (N[q] || 0) + 1; }
      const top = (o) => Object.keys(o).map((k) => [+k, o[k]]).sort((x, y) => y[1] - x[1]).slice(0, 5), aw = AWARDS.filter((x) => x[2] === p), PM = pmet(t), me = PM[p], tmP = TPL[a] ? TPL[a].filter((i) => PM[i].on) : []; for (const x of PM) x.nu = x.use == null ? null : 1 - x.use;
      const tile = ([k, l, fm, bt, ev]) => { const v = me[k], L_ = tmP.map((i) => PM[i][k]).filter((x) => x != null && Number.isFinite(x)), av = L_.length ? L_.reduce((x, y) => x + y, 0) / L_.length : null, rk = v == null ? null : 1 + L_.filter((x) => (bt === 1 ? x < v : x > v)).length, flat = !L_.length || L_.every((x) => x === L_[0]) || (bt === -1 && !v), g = bt && rk != null && L_.length > 5 && !flat ? (rk <= L_.length / 3 ? '#6ee7b7' : rk > L_.length * 2 / 3 ? '#fca5a5' : '') : '', on = S.cx === k; const avT = av == null ? '' : ['o5', 'o4', 'o3'].includes(k) ? pct(av) : fm(k === 'k' || k === 's' || k === 'ga' ? av : ['tr', 'f', 'c', 'all', 'aoe', 'use', 'act', 'rk', 'nu'].includes(k) ? av : Math.round(av * 10) / 10, me);
        const x = `<div class="alv-kl">${l}</div><div class="alv-kv" ${g ? `style="color:${g}"` : ''}>${v == null ? '–' : fm(v, me)}</div><div class="alv-ks">${av == null ? '' : `Ø ${String(avT).replace(/(\d+)[.,]\d×/, '$1×')}${bt && rk != null && !flat ? ` · ${de ? 'Platz' : 'rank'} ${rk}/${L_.length}` : ''}`}</div>`; return ev && v ? `<button type="button" data-alv-cx="${k}" aria-expanded="${on}" class="alv-kpi alv-kb ${on ? 'alv-kon' : ''}">${x}</button>` : `<div class="alv-kpi">${x}</div>`; };
      const grp = ([ti, L_]) => { const o = L_.find((x) => x[0] === S.cx && x[4]); let l = ''; if (o && me[o[0]]) { const Q = o[4](p, t); l = `<div class="alv-sbx mt-1.5"><div class="font-semibold mb-1">${o[1]} <span class="text-slate-500 font-normal">(${Q.length})</span></div><div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-4 max-h-56 overflow-y-auto">${Q.map(([q, x, mi]) => `<div class="py-0.5">${jB(q, ck(q), mi)} ${x}</div>`).join('') || '–'}</div></div>`; } return sec(ti, `<div class="alv-kg">${L_.map(tile).join('')}</div>${l}`, '', 'mt-3'); };
      const li = (L_) => L_.map(([i, v]) => `<div class="flex justify-between gap-2"><button type="button" data-alv-cardp="${i}" class="truncate hover:underline" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</button><span class="tabular-nums text-slate-400">${v}×</span></div>`).join('') || '<span class="text-slate-500">–</span>', q = R.dtp.find((r) => r[0] === p);
      return `<div class="rounded-2xl p-3" style="background:linear-gradient(135deg,${c.d}66,rgba(7,9,15,.5) 60%);border:1px solid ${c.c}88">
          <div class="flex flex-wrap items-center gap-2"><div class="min-w-0"><div class="font-display text-2xl truncate" style="color:${c.l}" translate="no">${esc(plName(p))}</div><div class="text-[11px] text-slate-400">${tgN(a)}${f[2] ? ` · ${fmtN(f[2])} ${de ? 'Punkte am Ende' : 'points at the end'}` : ''} · 🔥 ${de ? 'beste Serie' : 'best streak'} ${bestStk[p]}${aw.length ? ' · ' + aw.map((x) => `${x[0]} ${esc(x[1])}`).join(' · ') : ''}</div></div>
            <select data-alv-cards class="ml-auto bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs" aria-label="${de ? 'Spieler wählen' : 'Choose a player'}">${R.al.map((al_, ti) => `<optgroup label="${esc(al_.tag)}">${R.pl.map((z, i) => [z, i]).filter(([z]) => z[2] === ti).sort((x, y) => x[0][1].localeCompare(y[0][1])).map(([z, i]) => `<option value="${i}" ${i === p ? 'selected' : ''}>${esc(z[1])}</option>`).join('')}</optgroup>`).join('')}</select>
            <button type="button" data-alv-fokus="${p}" class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">🎯 ${de ? 'auf der Karte' : 'on the map'}</button></div>
          ${(() => { const [a_, ...b_] = CMET().map(grp); return `${a_}<div class="grid lg:grid-cols-2 gap-x-5">${b_.join('')}</div>`; })()}
          ${sec('🚩 ' + (de ? 'Seine Märsche' : 'The marches') + (t < tEndM ? ` <span class="text-xs font-normal text-slate-400">(${de ? 'ganzes Match' : 'whole match'})</span>` : ''), pairTb('cardp', p, 6))}
          <div class="grid md:grid-cols-3 gap-4 text-xs mt-3"><div>${q ? `<div class="font-semibold text-slate-200 mb-1">💥 ${de ? 'Schaden gemacht' : 'Damage dealt'}</div>${dmgBar(q.slice(1, 5), 10)}<div class="flex flex-wrap gap-x-2 text-[11px] text-slate-400 mt-1">${DMGA.map((n, i) => `<span><span style="color:${DMGC[i]}">■</span> ${n}</span>`).join('')}</div>` : ''}</div><div><div class="font-semibold text-slate-200 mb-1">😈 ${de ? 'Besiegt am meisten' : 'Defeats most'}</div>${li(top(V))}</div><div><div class="font-semibold text-slate-200 mb-1">😱 ${de ? 'Verliert gegen' : 'Loses to'}</div>${li(top(N))}</div></div></div>`
        + note(de ? 'Unter jedem Wert steht der Schnitt seines Teams und sein Platz im Team. Grün = bestes Drittel, rot = letztes Drittel. Umrandete Werte anklicken zeigt die Zeitpunkte. „Mit vielen Truppen heim“ = nach einem Kampf mit mindestens 70 % der Truppen zurück in die Stadt. „Eingekesselt gestorben“ = am Ende griffen mindestens 3 Gegner an. Effektivität, Wut und Skill-Zeiten gelten für das ganze Match.' : 'Below every value you see the team average and the rank in the team. Green = best third, red = last third. Click outlined values for the moments. “Went home with many troops” = back to the city after a fight with at least 70% of the troops. “Died surrounded” = at least 3 enemies attacked at the end. Effectiveness, rage and skill times cover the whole match.');
    };
    TAB.en = (t) => {
      let body = '';
        if (!hasEn) body = has6 ? `<div class="text-xs text-slate-400">${de ? 'In diesem Replay ist kein Energie-Stand gespeichert.' : 'This replay contains no energy data.'}</div>` : noV6;
        else {
          const E_ = energyOf(R), legE = (c_, s_) => `<span><span class="inline-block w-3 h-1 rounded-sm align-middle mr-1" style="background:${c_}"></span>${s_}</span>`, row = (l, f) => `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums" style="color:${COL[0].l}">${E_[0] ? f(E_[0], 0) : '–'}</td><td class="py-1 text-center text-slate-400">${l}</td><td class="py-1 pl-2 tabular-nums" style="color:${COL[1].l}">${E_[1] ? f(E_[1], 1) : '–'}</td></tr>`;
          const rd = [0, 1].map((a) => [...readyAt(a, S.t).values()].filter((c) => SKI[c[2]]).map((c) => { const n = SKI[c[2]], e = enAt(a, S.t) || [0, 0], wait = c[3] > 0 ? 0 : (c[4] - S.t) / 10, ok = c[3] > 0 && (e[1] || !n[0] || e[0] >= n[0]), gone = c[3] <= 0 && (wait <= 0 || c[4] > clockEnd); return `<div class="flex justify-between gap-2 border-t border-ink-800 py-0.5"><span>${skSvg(c[2], 14)} ${esc(skillName(c[2]))} <span class="text-slate-500">${n[0] ? '⚡' + n[0] : ''}</span></span><span class="tabular-nums ${ok ? 'text-emerald-300' : 'text-slate-400'}">${ok ? (de ? 'bereit' : 'ready') + (c[2] === 53 ? ' ×' + c[3] : '') : c[3] > 0 ? (de ? 'fehlen ' : 'missing ') + Math.ceil(n[0] - e[0]) + ' ⚡' : gone ? (de ? 'nur noch mit Time Warp' : 'only with Time Warp') : (de ? 'in ' : 'in ') + mmss(wait)}</span></div>`; }).join(''));
          if (!S.calcOwn) S.calc = calcFrom(S.t);
          const c = S.calc, inp = (k, l, st) => `<label class="flex flex-col gap-0.5 text-[10px] text-slate-400">${l}<input type="number" data-alv-calc="${k}" value="${c[k]}" step="${st || 1}" class="w-24 bg-ink-950 border border-ink-600 rounded px-2 py-1 text-xs text-slate-100 tabular-nums"></label>`;
          body = `<canvas data-alv-ch data-alv-en class="w-full h-64 cursor-pointer" role="img" aria-label="${de ? 'Energie-Verlauf beider Teams mit allen Map-Skills' : 'Energy of both teams with all map skills'}"></canvas><div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300 mt-1">${legE(C2[0], esc((R.al[0] || {}).tag))}${legE(C2[1], esc((R.al[1] || {}).tag))}${legE('#facc15', de ? 'Energetic läuft' : 'Energetic active')}${legE('#fb923c', de ? 'Aufhol-Bonus' : 'Catch-up bonus')}</div><div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400 mt-1">${[...new Set(R.as.map((u) => u[2]))].filter((s) => s !== 53 && SKG[s]).map((s) => `<span>${skSvg(s, 14)} ${esc(skillName(s))}</span>`).join('')}</div>
            <div class="grid lg:grid-cols-3 gap-3 text-xs mt-3"><div><div class="font-semibold text-gold-300 mb-1">${de ? 'Ganzes Match' : 'Whole match'}</div><table class="w-full"><tbody>${row(de ? 'Energie ausgegeben' : 'Energy spent', (e) => fmtN(e.sp))}${row(de ? 'verschenkt (Leiste voll)' : 'wasted (bar full)', (e) => `<b class="${e.waste >= 40 ? 'text-red-300' : ''}">≈ ${fmtN(e.waste)}</b>`)}${row(de ? 'Leiste voll' : 'Bar full for', (e) => mmss(e.full))}${row('Energetic', (e) => e.n + '×')}${row(de ? 'Aufhol-Bonus aktiv' : 'Catch-up bonus active', (e) => mmss(e.bon))}</tbody></table></div>
            ${[0, 1].map((a) => `<div><div class="font-semibold mb-1" style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)} · ${de ? 'Skills um' : 'skills at'} ${mmss((clockEnd - S.t) / 10)}</div>${rd[a] || '–'}</div>`).join('')}</div>
            <div class="rounded-xl border border-ink-700 bg-ink-950/50 p-2.5 mt-3 text-xs"><div class="flex flex-wrap items-center justify-between gap-2"><div class="font-semibold text-gold-300">🧮 ${de ? 'Energie-Rechner' : 'Energy calculator'}</div><div class="flex gap-1">${[0, 1].map((a) => `<button type="button" data-alv-calcteam="${a}" class="px-2 py-0.5 rounded-md border border-ink-600 hover:border-gold-500" style="color:${COL[a].l}">${de ? 'Werte übernehmen' : 'Take values'}: ${esc((R.al[a] || {}).tag)}</button>`).join('')}</div></div>
            <div class="flex flex-wrap gap-2 mt-2">${inp('own', de ? 'Unsere Punkte' : 'Our points', 100)}${inp('opp', de ? 'Ihre Punkte' : 'Their points', 100)}${inp('ro', de ? 'Unsere Punkte/Min.' : 'Our points/min', 10)}${inp('rp', de ? 'Ihre Punkte/Min.' : 'Their points/min', 10)}${inp('e', de ? 'Unsere Energie' : 'Our energy')}${inp('left', de ? 'Spielzeit übrig (Min.)' : 'Time left (min)')}${inp('ark', de ? 'Punkte je Arche' : 'Points per Ark', 100)}${inp('wait', de ? 'Arche später (Min.)' : 'Ark later (min)')}</div><div data-alv-calcout class="mt-2">${calcOut()}</div></div>
            <details class="mt-2 text-[11px] text-slate-400"><summary class="cursor-pointer text-slate-300">ℹ️ ${de ? 'So funktioniert die Energie (gemessen in 5 Matches)' : 'How energy works (measured in 5 matches)'}</summary><ul class="list-disc pl-5 mt-1 space-y-0.5">${(de ? ['Start mit 60, höchstens 200. Ab etwa 57:00 kommen 9 pro Minute dazu.', 'Energetic: 40 Kosten, 5 Minuten lang +150 %. Das sind 67,5 Energie extra, also 27,5 Gewinn. Die Kosten sind nach rund 3 Minuten wieder drin.', 'Aufhol-Bonus: ab etwa 5.000 Punkten Rückstand lädt das hintere Team schneller. Faktor = Punkte vorne ÷ Punkte hinten, höchstens doppelt.', 'Time Warp: Der nächste Skill ist gratis und andere Skills sind sofort wieder bereit. Achtung: Auch ein Hidden Sentry verbraucht den Gratis-Skill.', 'Kosten: Energetic, Dust Up und Stocking Up 40, Desert Storm und Sneaky Tactics 60, Total Vision 80, Nomarch, To The Death!, Time Warp und Master Strategy 120, Hidden Sentry 0.'] : ['Starts at 60, max 200. From about 57:00 on you gain 9 per minute.', 'Energetic: costs 40, +150 % for 5 minutes. That is 67.5 extra, a net gain of 27.5. It pays off after about 3 minutes.', 'Catch-up bonus: from about 5,000 points behind, the losing team charges faster. Factor = leader ÷ own points, max double.', 'Time Warp: the next skill is free and other skills are ready again at once. Careful: a Hidden Sentry also uses up the free skill.', 'Costs: Energetic, Dust Up and Stocking Up 40, Desert Storm and Sneaky Tactics 60, Total Vision 80, Nomarch, To The Death!, Time Warp and Master Strategy 120, Hidden Sentry 0.']).map((x) => `<li>${x}</li>`).join('')}</ul></details>`;
        }
      return body;
    };
    TAB.cmp = (t) => {
      let body = '';
        const L_ = R.pl.map((p, i) => i).sort((a, b) => ksAt(b, dur)[0] - ksAt(a, dur)[0]); if (S.c1 == null) S.c1 = L_.find((i) => plTeam(i) === 0); if (S.c2 == null) S.c2 = L_.find((i) => plTeam(i) === 1);
        const A = S.c1, B_ = S.c2, ka = ksAt(A, t), kb = ksAt(B_, t), gt = new Map(garTime(t)), pn_ = new Map(pinTime(t).map((x) => [x[0], x])), fa = fpl.get(A) || [], fb = fpl.get(B_) || [];
        const nM = (p) => R.m.filter((m) => m.p === p && !m.rb && m.s <= t).length, duel_ = [0, 0]; for (const k of R.kf) { if (k[0] > t) break; if (k[1] === B_ && k[4].includes(A)) duel_[0]++; if (k[1] === A && k[4].includes(B_)) duel_[1]++; }
        const row = (l, a, b, f, low) => { const s = Math.max(1e-9, a + b), wa = low ? a < b : a > b, wb = low ? b < a : b > a; return `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums ${wa ? 'font-bold text-white' : 'text-slate-400'}">${f(a)}</td><td class="py-1 w-1/3"><div class="text-center text-[10px] text-slate-400">${l}</div><div class="h-1.5 rounded overflow-hidden flex bg-ink-800"><div style="width:${100 * a / s}%;background:${col(plTeam(A)).c}"></div><div class="ml-auto" style="width:${100 * b / s}%;background:${col(plTeam(B_)).c}"></div></div></td><td class="py-1 pl-2 tabular-nums ${wb ? 'font-bold text-white' : 'text-slate-400'}">${f(b)}</td></tr>`; };
        const sel = (k, v) => `<select data-alv-cmp="${k}" class="min-w-0 max-w-[14rem] bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-sm" style="color:${col(plTeam(v)).l}">${R.al.map((al_, ti) => `<optgroup label="${esc(al_.tag)}">${L_.filter((i) => plTeam(i) === ti).map((i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${esc(plName(i))}</option>`).join('')}</optgroup>`).join('')}</select>`;
        const tm_ = (v) => mmss(v / 10), dz = (v) => v.toFixed(2).replace('.', DZ);
        body = `<div class="max-w-2xl mx-auto text-xs"><div class="flex justify-between items-center gap-2 mb-1">${sel('c1', A)}<span class="font-display text-gold-300">VS</span>${sel('c2', B_)}</div><table class="w-full"><tbody>${row('Kills', ka[0], kb[0], fmtK)}${row(de ? 'Schwer verwundet' : 'Sev. wounded', ka[1], kb[1], fmtK, true)}${row('Trade', ka[1] ? ka[0] / ka[1] : 0, kb[1] ? kb[0] / kb[1] : 0, dz)}${row(de ? 'Siege (beteiligt)' : 'Wins (involved)', cAt(winC[A], t), cAt(winC[B_], t), fmtN)}${row(de ? 'Verlorene Märsche' : 'Marches lost', cAt(losC[A], t), cAt(losC[B_], t), fmtN, true)}${row(de ? 'Direktes Duell' : 'Head to head', duel_[0], duel_[1], fmtN)}${row(de ? 'Beste Serie' : 'Best streak', bestStk[A], bestStk[B_], fmtN)}${row(de ? 'Märsche geschickt' : 'Marches sent', nM(A), nM(B_), fmtN)}${row(de ? 'Rallys gestartet' : 'Rallies called', R.ry.filter((r) => r[2] === A && r[0] <= t).length, R.ry.filter((r) => r[2] === B_ && r[0] <= t).length, fmtN)}${row(de ? 'Zeit in Garnisonen' : 'Garrison time', (gt.get(A) || { s: 0 }).s, (gt.get(B_) || { s: 0 }).s, tm_)}${row(de ? 'Eingekesselt' : 'Surrounded', (pn_.get(A) || [0, 0])[1], (pn_.get(B_) || [0, 0])[1], tm_, true)}${row(de ? 'Gesammelt' : 'Gathered', cAt(gatC[A], t), cAt(gatC[B_], t), fmtN)}${row(de ? 'Punkte (Ende)' : 'Points (end)', fa[2] || 0, fb[2] || 0, fmtN)}</tbody></table></div>`;
      return body;
    };
    TAB.plan = (t) => {
      let body = '';
        const rows = [];
        for (const [pi, P] of planOf) {
          let inP = 0, tot = 0; const cnt = [0, 0, 0, 0, 0, 0];
          for (const m of R.m) { if (m.p !== pi || m.s > t) continue; for (let tt = Math.max(m.s, ph1); tt <= Math.min(m.e, t); tt += 100) { const p = mPos(m, tt); if (!p) continue; const z = zoneAt(p[0], p[1]); cnt[z]++; tot++; if (P.lanes.includes(z === 0 ? 3 : z)) inP++; } }
          const main = cnt.indexOf(Math.max(...cnt)); rows.push([pi, P, tot ? inP / tot : null, tot ? (main === 0 ? (de ? 'Mitte' : 'Mid') : ZN[main]) : '–']);
        }
        rows.sort((a, b) => (a[2] == null ? 2 : a[2]) - (b[2] == null ? 2 : b[2]));
        body = rows.length ? `<table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left py-1 px-1.5">${de ? 'Spieler' : 'Player'}</th><th class="text-left py-1 px-1.5">Team</th><th class="text-left py-1 px-1.5">${de ? 'Plan-Lane' : 'Plan lane'}</th><th class="text-left py-1 px-1.5">${de ? 'meist in' : 'mostly in'}</th><th class="text-left py-1 px-1.5">${de ? 'Zeit in Plan-Lane' : 'Time in plan lane'}</th><th class="text-left py-1 px-1.5">TP</th></tr></thead><tbody>${rows.map(([pi, P, q, main]) => `<tr class="border-t border-ink-800 hover:bg-ink-900/60 cursor-pointer" data-alv-only="${pi}"><td class="py-1 px-1.5" style="color:${col(plTeam(pi)).l}">${esc(plName(pi))}</td><td class="py-1 px-1.5">${esc(P.team || '–')}</td><td class="py-1 px-1.5">${P.lanes.map((z) => ZN[z]).join(', ') || '–'}</td><td class="py-1 px-1.5">${esc(main)}</td><td class="py-1 px-1.5 tabular-nums ${q == null ? 'text-slate-500' : q >= 0.7 ? 'text-emerald-300' : q >= 0.4 ? 'text-amber-300' : 'text-red-300'}">${q == null ? '–' : Math.round(q * 100) + ' %'}</td><td class="py-1 px-1.5">${esc(P.slot || '–')}</td></tr>`).join('')}</tbody></table><div class="text-[10px] text-slate-500 mt-1">${de ? 'Aus deinem Plan (Teams → Lanes). Gezählt ab Phase 1 bis zur aktuellen Replay-Zeit, alle 10 s je Marsch. Mitte-Kasten zählt als Lane M.' : 'From your plan (teams → lanes). Counted from phase 1 to the current replay time.'}</div>` : `<div class="text-xs text-slate-400">${de ? 'Hier entstehen keine Daten, weil dein Plan für dieses Kingdom leer ist (oder die Namen nicht passen). Trage Spieler, Teams und Lanes unter „Plan“ ein, dann vergleicht dieser Reiter Plan und Wirklichkeit.' : 'No plan players matched.'}</div>`;
      return body;
    };
    TAB.dt = (t) => {
      let body = '';
        if (!R.dtp.length) body = noV6; else { const k0 = S.dtIn ? 5 : 1, V = R.dtp.map((r) => [r[0], r.slice(k0, k0 + 4)]).map((r) => [...r, r[1].reduce((a, b) => a + b, 0)]).filter((r) => r[2] > 0).sort((a, b) => b[2] - a[2]), T_ = [0, 1].map((a) => [0, 1, 2, 3].map((i) => V.filter((r) => plTeam(r[0]) === a).reduce((z, r) => z + r[1][i], 0)));
          body = `<div class="flex flex-wrap items-center gap-2 text-[11px] mb-2"><span class="inline-flex rounded-md border border-ink-600 overflow-hidden"><button type="button" data-alv-dtin="0" aria-pressed="${!S.dtIn}" class="alv-chip px-2 py-0.5">${de ? 'gemacht' : 'dealt'}</button><button type="button" data-alv-dtin="1" aria-pressed="${!!S.dtIn}" class="alv-chip px-2 py-0.5">${de ? 'kassiert' : 'taken'}</button></span>${DMGA.map((n, i) => `<span><span style="color:${DMGC[i]}">■</span> ${n}</span>`).join('')}</div>
            <div class="grid md:grid-cols-2 gap-3 text-xs mb-3">${[0, 1].map((a) => { const s = T_[a].reduce((x, y) => x + y, 0) || 1; return `<div><b style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</b> <span class="text-slate-400">${fmtK(s)}</span>${dmgBar(T_[a], 14)}<div class="flex flex-wrap gap-x-3 text-slate-300 tabular-nums mt-0.5">${T_[a].map((v, i) => `<span><span style="color:${DMGC[i]}">■</span> ${Math.round(100 * v / s)} %</span>`).join('')}</div></div>`; }).join('')}</div>
            ${tbl('dt', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'Aufteilung' : 'Split', (r) => `<div class="w-40">${dmgBar(r.v)}</div>`, -1], ...DMGA.map((n, i) => ['v' + i, n, (r) => `${fmtK(r.v[i])} ${gN(Math.round(100 * r.v[i] / r.s) + ' %')}`, -1]), ['s', de ? 'Gesamt' : 'Total', (r) => `<b>${fmtK(r.s)}</b>`, -1]], V.filter((r) => okT(plTeam(r[0]))).map(([p, v, q]) => ({ p, nm: plName(p), v, s: q, v0: v[0], v1: v[1], v2: v[2], v3: v[3] })), { so: ['s', -1], n: 12, at: (r) => `data-alv-cardp="${r.p}"` })}<div class="text-[10px] text-slate-500 mt-1">${de ? 'Schaden = Truppen, die der Treffer kostet (auch leicht Verwundete), deshalb höher als die Kills. Normaler Angriff geht nur auf dein Ziel, der Konter auf jeden, der dich angreift. In Rallys und Garnisonen nach Truppen aufgeteilt.' : 'Damage = troops lost to the hit (including slightly wounded), so it is higher than kills. The normal attack only hits your target, the counter hits everyone attacking you. Split by troops in rallies and garrisons.'}</div>`; }
      return body;
    };
    TAB.buf = (t) => {
      let body = '';
        if (!R.dtp.length) body = noV6; else { const B_ = buffs().map((x, i) => [i, x]).filter(([i]) => okT(plTeam(i))), tb = (k, n, ti, cl) => sec(`<span class="${cl}">${ti}</span>`, tbl('buf' + k, [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'Zeit' : 'Time', (r) => `${Math.round(r.s / 60)} ${de ? 'Min.' : 'min'}`, -1], ['n', de ? 'Märsche' : 'Marches', (r) => r.n, -1], ['h', de ? 'vor allem mit' : 'mostly with', (r) => esc(r.h), 1]], B_.filter(([, x]) => x[k] > 0).map(([i, x]) => { const q = k === 'b' ? 0 : 1, h = [...x.h.entries()].sort((a, c) => c[1][q] - a[1][q])[0]; return { p: i, nm: plName(i), s: x[k], n: x[n].size, h: h ? heroName(h[0]) : '–' }; }), { so: ['s', -1], n: 10, at: (r) => `data-alv-cardp="${r.p}"` }), '', 'mt-1');
          body = `<div class="grid md:grid-cols-2 gap-3 text-xs">${tb('b', 'bn', '🤝 ' + (de ? 'Beste Buffer (eigene Märsche gestärkt)' : 'Best buffers (own marches)'), 'text-emerald-300')}${tb('d', 'dn', '🕸 ' + (de ? 'Beste Debuffer (Gegner geschwächt)' : 'Best debuffers (enemies)'), 'text-red-300')}</div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Zeit = Wirkdauer über alle betroffenen Märsche zusammen (5 Märsche je 10 Sekunden = 50 Sekunden). Effekte auf den eigenen Marsch zählen nicht. Welche Buffs ein Marsch gerade hat: Marsch auf der Karte anklicken.' : 'Time = effect duration added up over all affected marches. Effects on the own march do not count. To see a march’s current buffs, click it on the map.'}</div>`;
          if ((R.v || 0) >= 7) { const W_ = [0, 1].map(() => new Map()); for (const m of R.m) for (const x of m.dbf || []) { if (m.a !== 0 && m.a !== 1) continue; let q = W_[m.a].get(x[2]); if (!q) { q = { s: 0, h: new Map() }; W_[m.a].set(x[2], q); } let s_ = 0; for (let k = 5; k + 2 < x.length; k += 3) s_ += (x[k + 1] - x[k]) / 10; q.s += s_; const c = R.m[x[0]], kk = (c ? c.p : -1) + '|' + x[1]; q.h.set(kk, (q.h.get(kk) || 0) + s_); }
            body += `<div class="grid md:grid-cols-2 gap-3 text-xs mt-3">${tmL().map((a) => `<div class="overflow-x-auto"><div class="font-semibold mb-1" style="color:${COL[a].l}">▼ ${esc((R.al[a] || {}).tag)}: ${de ? 'womit wurde es gedebufft?' : 'what was it debuffed with?'}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">Debuff</th><th class="text-left px-1">${de ? 'Zeit' : 'Time'}</th><th class="text-left px-1">${de ? 'vor allem durch' : 'mostly by'}</th></tr></thead><tbody>${[...W_[a].entries()].sort((x, y) => y[1].s - x[1].s).slice(0, 14).map(([c, q]) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5 whitespace-nowrap">${dbIc(c)} ${esc(dbLbl(c, 0))}</td><td class="px-1 tabular-nums whitespace-nowrap">${q.s >= 60 ? Math.round(q.s / 60) + (de ? ' Min.' : ' min') : Math.round(q.s) + ' s'}</td><td class="px-1">${[...q.h.entries()].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([k]) => { const [p, h] = k.split('|').map(Number); return `${esc(plName(p))} <span class="text-slate-500">(${esc(heroName(h))})</span>`; }).join(', ')}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`; } }
      return body;
    };
    TAB.rg = () => rageTab();
    TAB.duel = (t) => {
      const tb = (a) => { const L_ = pinTime(t).filter((x) => plTeam(x[0]) === a).map((x) => ({ p: x[0], nm: plName(x[0]), s: x[1], s5: x[2], mx: x[3] })), sum = L_.reduce((z, x) => z + x.s, 0); return `<div>${sec(`<span style="color:${COL[a].l}">${tgN(a)}</span> <span class="text-slate-500 font-normal text-xs">${de ? 'zusammen' : 'total'} ${mmss(sum / 10)}</span>`, tbl('pin' + a, [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['s', de ? '3+ Gegner' : '3+ enemies', (x) => mmss(x.s / 10), -1], ['s5', de ? '5+ Gegner' : '5+ enemies', (x) => (x.s5 ? `<span class="${x.s5 > 600 ? 'text-red-300' : ''}">${mmss(x.s5 / 10)}</span>` : '–'), -1], ['mx', de ? 'höchstens' : 'max', (x) => '×' + x.mx, -1]], L_, { so: ['s', -1], n: 8, at: (x) => `data-alv-cardp="${x.p}"`, none: de ? 'Noch niemand.' : 'Nobody yet.' }), '', 'mt-1')}</div>`; };
      let o = '';
      if (!R.kf.length) o = none(de ? 'Keine Duell-Daten (Replay einmal neu hochladen).' : 'No duel data (upload the replay again).'); else {
        const D = new Map(), vic = R.pl.map(() => ({})), nem = R.pl.map(() => ({})); for (const k of R.kf) { if (k[0] > t) break; for (const p of k[4]) { const q = p * 1000 + k[1]; D.set(q, (D.get(q) || 0) + 1); vic[p][k[1]] = (vic[p][k[1]] || 0) + 1; nem[k[1]][p] = (nem[k[1]][p] || 0) + 1; } }
        const mx = (o_) => { let b = -1, v = 0; for (const k of Object.keys(o_)) if (o_[k] > v) { v = o_[k]; b = +k; } return b < 0 ? '–' : `${pN(b)} ${gN(v + '×')}`; };
        o = `<div class="grid alv-2c gap-4">${sec('👤 ' + (de ? 'Je Spieler' : 'Per player'), tbl('duel', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['w', de ? 'Siege (beteiligt)' : 'Wins (involved)', (r) => r.w, -1], ['l', de ? 'Niederlagen' : 'Defeats', (r) => r.l, -1], ['s', '🔥 ' + (de ? 'beste Serie' : 'best streak'), (r) => r.s, -1], ['v', de ? 'Lieblingsopfer' : 'Favourite victim', (r) => mx(vic[r.p]), 1], ['n', de ? 'Angstgegner' : 'Nemesis', (r) => mx(nem[r.p]), 1]], R.pl.map((p, i) => ({ p: i, nm: p[1], a: p[2], w: cAt(winC[i], t), l: cAt(losC[i], t), s: bestStk[i] })).filter((r) => (r.w || r.l) && okT(r.a)), { so: ['w', -1], n: 12, at: (r) => `data-alv-cardp="${r.p}"` }), '', 'mt-1')}${sec('☠ ' + (de ? 'Häufigste Duelle' : 'Most common duels'), tbl('dul', [['a', de ? 'Sieger' : 'Winner', (r) => pN(r.a), 1], ['b', de ? 'besiegt' : 'defeats', (r) => pN(r.b), 1], ['v', de ? 'Mal' : 'Times', (r) => r.v + '×', -1]], [...D.entries()].map(([k, v]) => ({ a: Math.floor(k / 1000), b: k % 1000, v })).filter((r) => okT(plTeam(r.a))).sort((x, y) => y.v - x.v).slice(0, 40), { so: ['v', -1], n: 12 }), '', 'mt-1')}</div>`;
      }
      return o + sec('🗜 ' + (de ? 'Eingekesselt: von mehreren gleichzeitig angegriffen' : 'Surrounded: attacked by several at once'), `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-4">${tmL().map(tb).join('')}</div>`)
        + note(de ? 'Das Spiel meldet bei jedem besiegten Marsch alle beteiligten Gegner. „Siege“ zählt also Beteiligungen, nicht nur den letzten Treffer (Serie: ganzes Match). Eingekesselt: alle Märsche eines Spielers zusammengezählt. Je mehr Gegner, desto mehr Zusatzschaden bekommt der Marsch.' : 'For every defeated march the game lists all enemies involved, so “wins” counts involvement, not only the last hit (streak: whole match). Surrounded: all marches of a player added up. More enemies = more extra damage taken.');
    };
    TAB.hit = () => {
      const E_ = eff(); if (!E_) return noV6; const H_ = new Map(); for (const m of R.m) for (const w of m.w || []) { if (!AOE_MAX[w[0]] || !okT(m.a)) continue; const k = w[0] + '|' + m.a, x = H_.get(k) || { h: w[0], a: m.a, n: 0, s: 0, f: 0 }; x.n += w[2]; x.s += w[3]; x.f += w[4]; H_.set(k, x); }
      const hr = [...H_.values()].filter((x) => x.n >= 10).map((x) => Object.assign(x, { nm: heroName(x.h), av: x.s / x.n, q: x.s / x.n / AOE_MAX[x.h], fu: x.f / x.n }));
      const pr = E_.map((x, i) => Object.assign({ p: i, nm: plName(i) }, x, { fq: x.wv ? x.full / x.wv : null })).filter((x) => x.aoe != null && okT(plTeam(x.p)));
      const tick = () => { const H = new Map(), P_ = new Map(); for (const m of R.m) { if (!m.ae || !m.ae[0] || !okT(m.a)) continue; for (const [M_, k] of [[H, m.h[0]], [P_, m.p]]) { const x = M_.get(k) || { k, n: 0, hits: 0, aoe: 0, sum: 0, max: 0, a: m.a }; x.n++; x.hits += m.ae[0]; x.aoe += m.ae[1]; x.sum += m.ae[2]; x.max = Math.max(x.max, m.ae[3]); M_.set(k, x); } }
        const T_ = (id, M_, f, l) => tbl(id, [['nm', l, (x) => f(x), 1], ['av', de ? 'Ø Ziele' : 'Avg targets', (x) => x.av.toFixed(2).replace('.', DZ), -1], ['q', de ? '3+ Ziele' : '3+ targets', (x) => pct(x.q), -1], ['max', de ? 'höchstens' : 'max', (x) => x.max, -1], ['hits', de ? 'Treffer' : 'Hits', (x) => fmtN(x.hits), -1]], [...M_.values()].filter((x) => x.hits >= 40).map((x) => Object.assign(x, { av: x.sum / x.hits, q: x.aoe / x.hits, nm: id === 'aeh' ? heroName(x.k) : plName(x.k) })), { so: ['av', -1], n: 10 });
        return `<div class="grid md:grid-cols-2 gap-4">${T_('aeh', H, (x) => esc(heroName(x.k)), de ? 'Haupt-Kommandant' : 'Main commander')}${T_('aep', P_, (x) => pN(x.k), de ? 'Spieler' : 'Player')}</div>` + (R.skd.length ? sec('✨ ' + (de ? 'Anteil am Schaden je Kommandant' : 'Share of damage per commander'), `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-4">${tmL().map((a) => { const L_ = R.skd.filter((x) => x[0] === a && x[2] >= 15), sum = L_.reduce((z, x) => z + x[4], 0) || 1; return `<div>${tbl('skd' + a, [['nm', `<span style="color:${COL[a].l}">${tgN(a)}</span>`, (x) => esc(x.nm), 1], ['s', de ? 'Anteil' : 'Share', (x) => pct(x.s), -1], ['av', de ? 'Ø Ziele' : 'Avg targets', (x) => `<span class="${x.av >= 1.8 ? 'text-emerald-300 font-semibold' : ''}">${x.av.toFixed(2).replace('.', DZ)}</span>`, -1], ['mx', de ? 'höchstens' : 'max', (x) => x.mx, -1], ['n', de ? 'Treffer' : 'Hits', (x) => fmtN(x.n), -1]], L_.map((x) => ({ nm: heroName(x[1]), n: x[2], av: x[3] / x[2], mx: x[5], s: x[4] / sum })), { so: ['s', -1], n: 8 })}</div>`; }).join('')}</div>`) : '') + none(de ? 'Hier zählt jeder Schadens-Treffer: Wie viele Gegner trifft ein Marsch gleichzeitig? „3+ Ziele“ = Anteil der Treffer mit mindestens 3 Zielen.' : 'Here every damage hit counts: how many enemies does a march hit at once? “3+ targets” = share of hits with at least 3 targets.'); };
      return `<div class="grid lg:grid-cols-2 gap-4">${sec('🦸 ' + (de ? 'Je Kommandant' : 'Per commander'), tbl('hith', [['nm', de ? 'Kommandant' : 'Commander', (x) => `${esc(x.nm)}${sT() < 0 ? ` <span style="color:${COL[x.a].l}">${tgN(x.a)}</span>` : ''}`, 1], ['q', de ? 'Ø getroffen' : 'Avg hit', (x) => `<b>${x.av.toFixed(2).replace('.', DZ)}</b>${gN('/' + AOE_MAX[x.h])}`, -1], ['fu', de ? 'voll getroffen' : 'full hits', (x) => pct(x.fu), -1], ['n', 'Skills', (x) => fmtN(x.n), -1]], hr, { so: ['n', -1], n: 12 }), '', 'mt-1')}${sec('👤 ' + (de ? 'Je Spieler' : 'Per player'), tbl('hitp', [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['aoe', de ? 'Trefferquote' : 'Hit rate', (x) => `<b>${pct(x.aoe)}</b>`, -1], ['fq', de ? 'voll getroffen' : 'full hits', (x) => pct(x.fq), -1], ['plus', de ? 'gegen üblich' : 'vs usual', (x) => `<span class="${x.plus >= 0 ? 'text-emerald-300' : 'text-red-300'}">${x.plus >= 0 ? '+' : '−'}${Math.abs(x.plus * 100).toFixed(1).replace('.', DZ)}</span>`, -1], ['wv', 'Skills', (x) => x.wv, -1]], pr, { so: ['aoe', -1], n: 12, at: (x) => `data-alv-cardp="${x.p}"` }), '', 'mt-1')}</div>`
        + foldL('tick', '💥 ' + (de ? 'Alle Schadens-Treffer und Anteil am Schaden' : 'All damage hits and share of damage'), tick)
        + note(de ? 'Nur aktive Flächen-Skills. „Voll“ = so viele Gegner getroffen, wie der Skill höchstens trifft. „Gegen üblich“ vergleicht mit demselben Kommandanten am selben Ort (Mitte oder außen) in diesem Match, in Prozentpunkten. Spieler ab 10 Flächen-Skills.' : 'Active area skills only. “Full” = hit as many enemies as the skill can hit. “Vs usual” compares with the same commander in the same place (middle or outside) in this match, in percentage points. Players from 10 area skills.');
    };
    TAB.cmd = () => {
      const Q = new Map(); for (const m of R.m) { if (m.rb || !m.h[0] || !okT(m.a)) continue; const k = m.a + '|' + pairK(m.h), x = Q.get(k) || { a: m.a, h: m.h, n: 0, d: 0, k: 0, s: 0, l: 0, P: new Set() }, z = mKS(m); x.n++; x.P.add(m.p); if (m.d) x.d++; x.k += z[0]; x.s += z[1]; x.l += m.e - m.s; Q.set(k, x); }
      return tbl('cmd', [['nm', de ? 'Paar' : 'Pair', (p) => prN(p.h), 1], ['a', 'Team', (p) => `<b style="color:${COL[p.a].l}">${tgN(p.a)}</b>`, 1], ['np', de ? 'Spieler' : 'Players', (p) => p.np, -1], ['n', de ? 'Märsche' : 'Marches', (p) => p.n, -1], ['k', 'Kills ≈', (p) => fmtK(p.k), -1], ['pm', de ? 'je Marsch' : 'per march', (p) => fmtK(p.pm), -1], ['tr', 'Trade', (p) => `<b class="${tradeCls([p.k, p.s])}">${tradeTxt([p.k, p.s])}</b>`, -1], ['dq', de ? 'besiegt' : 'defeated', (p) => pct(p.dq), 1], ['du', de ? 'Ø draußen' : 'Avg time', (p) => mmss(p.du / 10), -1], ['c', de ? 'Skill alle' : 'Skill every', (p) => nS(p.c), 1]], [...Q.values()].filter((p) => p.n >= 3).map((p) => Object.assign(p, { nm: heroName(p.h[0]) + ' ' + heroName(p.h[1]), np: p.P.size, pm: p.k / p.n, tr: tradeR([p.k, p.s]) || 0, dq: p.d / p.n, du: p.l / p.n, c: (pairT(p.h) || {}).c, low: p.k + p.s < 1.5e5 })), { so: ['k', -1], n: 15 })
        + note(de ? 'Ohne Rückmärsche, ab 3 Märschen. Bei Rallys zählt das Paar des Leaders. „Skill alle“ = wie oft das Paar zündet, beide Teams zusammen; mehr dazu unter „Wut“.' : 'Without returns, from 3 marches. Rallies count for the leader’s pair. “Skill every” = how often the pair fires, both teams together; more under “Rage”.');
    };
    TAB.best = () => {
      const L_ = R.m.map((m, i) => ({ m, i })).filter(({ m }) => m.dg && m.dg[0] > 0 && okT(m.a)).map((x) => { const z = mKS(x.m); return Object.assign(x, { k: z[0], s: z[1], tr: tradeR(z) || 0, nm: plName(x.m.p), t: x.m.s, d: x.m.e - x.m.s, hn: heroName(x.m.h[0]) + heroName(x.m.h[1]), mx: x.m.mx }); }).sort((a, b) => b.k - a.k).slice(0, 100);
      return tbl('best', [['t', de ? 'Uhr' : 'Clock', (x) => `▶ ${ck(fight1(x.m))}`, 1], ['nm', de ? 'Spieler' : 'Player', (x) => `${x.m.mem ? '🔺 ' : ''}${pN(x.m.p)}${x.m.mem ? ` +${x.m.mem.length - 1}` : ''}`, 1], ['hn', de ? 'Kommandanten' : 'Commanders', (x) => prN(x.m.h), 1], ['mx', de ? 'Truppen' : 'Troops', (x) => `${TICON[troopCat(x.m.tt)] || ''} ${fmtK(x.mx)}`, -1], ['k', 'Kills ≈', (x) => `<b class="text-white">${fmtK(x.k)}</b>`, -1], ['s', de ? 'Verwundete ≈' : 'Wounded ≈', (x) => fmtK(x.s), -1], ['tr', 'Trade', (x) => `<b class="${tradeCls([x.k, x.s])}">${tradeTxt([x.k, x.s])}</b>`, -1], ['d', de ? 'Dauer' : 'Time', (x) => mmss(x.d / 10), -1], ['e', de ? 'Ende' : 'End', (x) => (x.m.d || x.m.rd ? '☠' : '↩'), 1]], L_, { so: ['k', -1], n: 15, at: (x) => `data-alv-mj="${x.i}"` })
        + note(de ? 'Die 100 Märsche mit den meisten Kills (aus dem Schaden berechnet, 🔺 = Rally). Anklicken springt zum ersten Kampf dieses Marsches.' : 'The 100 marches with the most kills (computed from damage, 🔺 = rally). Click to jump to the first fight of this march.');
    };
    // erster Kampf eines Marsches: die ersten Verluste, sonst der erste Wut-Zuwachs, sonst kurz nach dem Start
    const fight1 = (m) => { if (m._f1 != null) return m._f1; let t = null; const tr = m.tr || []; for (let i = 3; i < tr.length; i += 2) if (tr[i] < tr[i - 2]) { t = tr[i - 1]; break; } if (t == null && m.rg) { const r = m.rg; for (let i = 3; i < r.length; i += 2) if (r[i] > r[i - 2] + 1) { t = r[i - 1]; break; } } m._f1 = Math.max(m.s, Math.min(m.e, t == null ? m.s + 30 : t)); return m._f1; };
    const skList = () => `<div class="grid md:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">${['buff', 'debuff', 'neutral', 'dmg', 'heal', 'en'].map((k) => SKL.filter((x) => x[2] === k).map((x) => `<div class="border-t border-ink-800 pt-1.5"><div class="flex flex-wrap items-center gap-1.5">${x[0] ? skSvg(x[0], 15) : ''}<b class="text-slate-100">${esc(x[1])}</b>${skTag(k)}<span class="text-slate-400 tabular-nums">⚡ ${x[3]} · ${x[4] ? `${de ? 'wirkt' : 'lasts'} ${x[4] >= 60 ? mmss(x[4]) : x[4] + ' s'} · ` : ''}${de ? 'Abklingzeit' : 'cooldown'} ${mmss(x[5])}</span></div><div class="text-slate-300">${esc(L(x[6], x[7]))}</div></div>`).join('')).join('')}</div>`;
    TAB.as = (t) => {
      const list = foldL('skl', '📖 ' + (de ? 'Alle 24 Ark-Skills erklärt' : 'All 24 Ark skills explained'), skList); if (!has6) return noV6 + list;
      const U = R.as.filter((u) => u[0] <= t && u[2] !== 53 && okT(u[1])), se = [0, 1].map((a) => R.as.filter((u) => u[0] <= t && u[2] === 53 && u[1] === a).length), LD = new Map(); for (const u of R.as) { if (u[0] > t || u[3] < 0 || !okT(u[1]) || !['own', 'foe', 'near', 'any'].includes(u[6])) continue; const k = u[3] + '|' + u[2], x = LD.get(k) || { p: u[3], nm: plName(u[3]), s: u[2], sn: skillName(u[2]), k: u[6], n: 0, h: 0, b: 0 }; x.n++; x.h += hitN(u); x.b = Math.max(x.b, hitN(u)); LD.set(k, x); }
      const who = (u) => u[7].map((i) => { const m = R.m[i]; return `<button type="button" data-alv-jt="${u[0]}|${i}" class="alv-pl hover:text-gold-300" style="color:${col(m.a).l}">${esc(plName(m.p))} <span class="text-slate-500">${esc(heroName(m.h[0]))}</span></button>`; }).join(' ');
      const fx = skFx().filter((x) => x.t <= t && okT(x.a)), mi = (v) => fmtK(v) + (de ? '/Min.' : '/min'), ch = (b, d) => (b > 0 ? `<span class="${d >= b ? 'text-emerald-300' : 'text-red-300'}">${d >= b ? '+' : '−'}${Math.abs(Math.round(100 * (d / b - 1)))} %</span>` : '');
      const ttd = U.filter((u) => u[8] && u[8].length === 5);
      return `<div class="grid alv-2c gap-4">${sec('✨ ' + (de ? 'Jeder Einsatz' : 'Every use') + ` <span class="text-slate-500 font-normal">(${U.length})</span>`, tbl('as', [['t', de ? 'Uhr' : 'Clock', (r) => ck(r.t), 1], ['sn', 'Skill', (r) => `${skSvg(r.u[2], 14)} ${esc(r.sn)} ${skTag(r.u[2])}`, 1], ['nm', 'Leadership', (r) => `<span style="color:${col(r.u[1]).l}">${esc(r.nm)}</span>`, 1], ['h', de ? 'Getroffen' : 'Hit', (r) => `<span class="${r.u[6] === 'own' ? (r.h >= 27 ? 'text-emerald-300' : r.h >= 20 ? 'text-amber-300' : 'text-red-300') : ''}">${hitTxt(r.u) || '–'}</span>`, -1], ['en', '⚡', (r) => (!hasEn ? r.en || '–' : isFree(r.u) ? `<span class="text-emerald-300">${de ? 'gratis' : 'free'}</span>` : r.en || '–'), -1], ['ea', de ? 'Energie danach' : 'Energy after', (r) => (r.ea == null ? '–' : Math.round(r.ea)), -1]], U.map((u) => { const e = hasEn ? enAt(u[1], u[0] + 6) : null; return { u, t: u[0], sn: skillName(u[2]), nm: u[3] >= 0 ? plName(u[3]) : (R.al[u[1]] || {}).tag || '', h: hitN(u), en: (SKI[u[2]] || [])[0], ea: e ? e[0] : null }; }), { so: ['t', 1], n: 14, key: (r) => r.t + '_' + r.u[1], sub: (r) => `<div class="mb-1 whitespace-normal">${esc(skillTxt(r.u[2]))}</div>${r.u[7].length ? `<div class="flex flex-wrap gap-1 whitespace-normal">${who(r.u)}</div>` : ''}<div class="mt-1.5">${jB(r.t - 20, de ? 'ansehen' : 'watch')}</div>`, none: de ? 'Noch kein Skill.' : 'No skill yet.' }) + `<div class="text-xs text-slate-400 mt-1">Hidden Sentry: ${tmL().map((a) => `<span style="color:${COL[a].l}">${tgN(a)} ${se[a]}×</span>`).join(' · ')}</div>`, '', 'mt-1')}
          ${sec('🎖 ' + (de ? 'Rangliste Leadership' : 'Leadership ranking'), tbl('asl', [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['sn', 'Skill', (x) => esc(x.sn), 1], ['n', de ? 'Mal' : 'Uses', (x) => x.n, -1], ['av', 'Ø', (x) => `<b>${d1(x.av)}</b>${x.k === 'own' ? '/30' : ''}`, -1], ['b', de ? 'beste' : 'best', (x) => x.b, -1]], [...LD.values()].map((x) => Object.assign(x, { av: x.h / x.n })), { so: ['sn', 1], n: 12 }), '', 'mt-1')}</div>`
        + (fx.length ? sec('📈 ' + (de ? 'Was To The Death! und Nomarch gebracht haben' : 'What To The Death! and Nomarch achieved'), tbl('sfx', [['t', de ? 'Uhr' : 'Clock', (x) => jB(x.t), 1], ['s', 'Skill', (x) => `${skSvg(x.s, 14)} ${esc(skillName(x.s))}`, 1], ['a', 'Team', (x) => `<b style="color:${COL[x.a].l}">${tgN(x.a)}</b>`, 1], ['b', de ? 'Kills davor' : 'kills before', (x) => mi(x.k[0][0]), -1, de ? 'gleich lange Zeit direkt davor' : 'same length of time right before'], ['d', de ? 'Kills während' : 'kills during', (x) => `<b class="text-white">${mi(x.k[0][1])}</b> ${ch(x.k[0][0], x.k[0][1])}`, -1], ['o', de ? 'Gegner davor → während' : 'enemy before → during', (x) => `${fmtK(x.k[1][0])} → ${fmtK(x.k[1][1])} ${ch(x.k[1][0], x.k[1][1])}`, -1], ['oc', de ? 'Gebäude-Punkte' : 'building points', (x) => (x.oc ? `${fmtN(x.oc[0])} → <b>${fmtN(x.oc[1])}</b>${de ? '/Min.' : '/min'}` : '–'), -1], ['cp', de ? 'Gebäude genommen' : 'buildings taken', (x) => `${x.cap[0]} → <b>${x.cap[1]}</b>`, -1]], fx.map((x) => Object.assign({ b: x.k[0][0], d: x.k[0][1], o: x.k[1][1], cp: x.cap[1] }, x, { b_: 0 })), { so: ['t', 1] })) : '')
        + (ttd.length ? foldL('ttd', '⚔️ ' + (de ? 'To The Death! im Detail: die Märsche mit dem Skill' : 'To The Death! in detail: the marches with the skill'), () => tbl('ttd', [['t', de ? 'Uhr' : 'Clock', (x) => ck(x.t), 1], ['nm', 'Leadership', (x) => `<span style="color:${col(x.u[1]).l}">${esc(x.nm)}</span>`, 1], ['h', de ? 'Märsche' : 'Marches', (x) => hitTxt(x.u), -1], ['w', de ? 'Schaden je Marsch' : 'Damage per march', (x) => fmtK(x.w), -1], ['o', de ? 'ohne den Skill' : 'without the skill', (x) => (x.o ? fmtK(x.o) : '–'), -1], ['df', de ? 'Unterschied' : 'Difference', (x) => (x.o ? ch(x.o, x.w) : '–'), -1], ['ex', de ? 'Tausch' : 'Exchange', (x) => `<span class="${tradeCls([x.u[8][0], x.u[8][1]])}">${tradeTxt([x.u[8][0], x.u[8][1]])}</span>`, -1], ['l', de ? 'dabei besiegt' : 'defeated meanwhile', (x) => x.u[8][2], 1]], ttd.map((u) => { const x = u[8], w = x[0] / Math.max(1, hitN(u)), o = x[3] >= 5 ? x[4] / x[3] : 0; return { u, t: u[0], nm: u[3] >= 0 ? plName(u[3]) : '', h: hitN(u), w, o, df: o ? w / o : null, ex: tradeR([x[0], x[1]]) || 0, l: x[2] }; }), { so: ['t', 1] })) : '') + list
        + note(de ? 'Einsatz anklicken = was der Skill macht und welche Märsche er getroffen hat. To The Death! und Master Strategy: höchstens 30 eigene Märsche. Dust Up: getroffene Gegner in 3 Minuten. Desert Storm „≈“: Gegner im Umkreis von 8 Feldern beim Einschlag, das Spiel speichert keine Treffer. „Kills davor“ und „während“ sind auf eine Minute gerechnet und zeigen auch, wie viel gerade los war. „ohne den Skill“ = kämpfende Märsche des eigenen Teams zur selben Zeit.' : 'Click a use = what the skill does and which marches it hit. To The Death! and Master Strategy: max 30 own marches. Dust Up: enemies hit within 3 minutes. Desert Storm “≈”: enemies within 8 tiles at impact, the game stores no hits. “Kills before” and “during” are per minute and also reflect how much was going on. “Without the skill” = fighting marches of the same team at the same time.');
    };
    let statKey = '';
    let statAt = 0;
    function statsLive() { const k = S.tabStat + '|' + Math.floor(S.t / 20); if (k === statKey) return; const a = document.activeElement; { const q = $('[data-alv-stats]').getBoundingClientRect(); if (S.play && (q.top > window.innerHeight || q.bottom < 0)) return; } if (S.full && S.play && k.split('|')[0] === statKey.split('|')[0]) return; if (S.play && (nowMs() - statAt < 1500 || (a && (a.tagName === 'SELECT' || a.matches('[data-alv-calc]')) && host.contains(a)))) return; statAt = nowMs(); keepSt(); statKey = k; }
    // Scroll-Stand der Listen beim Neuzeichnen behalten
    function keepSt() { const Q = () => [...host.querySelectorAll('[data-alv-stats] .overflow-y-auto, [data-alv-stats] .overflow-x-auto')], y = Q().map((x) => [x.scrollTop, x.scrollLeft]); stats(); Q().forEach((x, i) => { if (y[i]) { x.scrollTop = y[i][0]; x.scrollLeft = y[i][1]; } }); }
    const LIVE = ['end', 'bld', 'rally', 'gat', 'en', 'as', 'tb', 'pl', 'card', 'mar', 'cmp', 'duel', 'plan'], NOTM = ['hl', 'en', 'card', 'cmp', 'plan'];
    const GRP = [[de ? 'Match' : 'Match', [['end', de ? '🏁 Ergebnis & Punkte' : '🏁 Result & points'], ['bld', de ? '🏛 Gebäude' : '🏛 Buildings'], ['rally', '🔺 Rallys'], ['gat', de ? '🌾 Sammeln' : '🌾 Gathering'], ['hl', '⭐ Highlights']]],
      ['Ark-Skills', [['as', de ? '✨ Einsätze & Wirkung' : '✨ Uses & effect'], ['en', de ? '🔋 Energie & Rechner' : '🔋 Energy & calculator'], ['tb', de ? '🛡 Team-Buffs & Anubis' : '🛡 Team boosts & Anubis']]],
      [de ? 'Spieler' : 'Players', [['pl', de ? '👥 Alle Spieler' : '👥 All players'], ['card', de ? '🃏 Spieler-Karte' : '🃏 Player card'], ['mar', de ? '⏱ Märsche & AFK' : '⏱ Marches & AFK'], ['eff', de ? '🏆 Effektivität' : '🏆 Effectiveness'], ['cmp', de ? '🆚 Vergleich' : '🆚 Compare'], ['duel', de ? '☠ Duelle & eingekesselt' : '☠ Duels & surrounded']].concat(plan ? [['plan', de ? '🧭 Plan vs. Wirklichkeit' : '🧭 Plan vs reality']] : [])],
      [de ? 'Kampf' : 'Fighting', [['rg', de ? '🔥 Wut' : '🔥 Rage'], ['hit', de ? '🎯 Flächen-Treffer' : '🎯 Area hits'], ['cmd', de ? '⚔️ Kommandanten-Paare' : '⚔️ Commander pairs'], ['best', de ? '🏅 Beste Märsche' : '🏅 Best marches'], ['dt', de ? '💥 Schadensarten' : '💥 Damage types'], ['buf', '🤝 Buffs & Debuffs']]]];
    function stats() {
      if (TOLD[S.tabStat]) S.tabStat = TOLD[S.tabStat]; if (!TAB[S.tabStat]) S.tabStat = 'end';
      const k = S.tabStat, early = S.t < Math.max(ph1 + 300, R.kf.length ? R.kf[0][0] + 50 : 0), el = $('[data-alv-stats]'), t = S.full || early ? dur : S.t; S._st = t; statKey = k + '|' + Math.floor(S.t / 20);
      let body = TAB[k](t), hint = ''; const cg = Math.max(0, GRP.findIndex((x) => x[1].some((q) => q[0] === k))), ti = (GRP[cg][1].find((q) => q[0] === k) || ['', ''])[1], live_ = LIVE.includes(k); S.grp = S.grp || {}; S.grp[cg] = k;
      body = body.replace(/<div class="text-\[10px\] text-slate-500 mt-1">([\s\S]*?)<\/div>/g, (m_, x) => { hint += (hint ? '<br>' : '') + x; return ''; });
      // Seite soll beim Wechseln stehen bleiben: der Bereich reicht immer mindestens bis zum unteren Bildrand
      const y0 = el.getBoundingClientRect().top, st0 = el.scrollTop, same = S._lk === k, ae = document.activeElement, fa = ae && el.contains(ae) && ae.tagName === 'BUTTON' ? [...ae.attributes].find((q) => q.name.startsWith('data-alv-')) : null; S._lk = k;
      el.style.minHeight = S.kino || OV ? '' : Math.max(0, Math.ceil(window.innerHeight - y0)) + 'px';
      el.innerHTML = `<div class="rounded-xl border border-ink-700 bg-ink-900/40 p-2 sm:p-3">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2">${GRP.map(([gn, tabs], i) => `<button type="button" data-alv-grp="${i}" data-alv-g0="${(S.grp[i] || tabs[0][0])}" aria-pressed="${i === cg}" class="alv-grp">${gn}</button>`).join('')}</div>
        <div class="alv-subs mb-2">${GRP[cg][1].map(([q, l]) => `<button type="button" data-alv-st="${q}" aria-pressed="${k === q}" class="alv-sub">${l}</button>`).join('')}</div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-ink-700 pt-2 mb-2.5"><div class="min-w-0 flex-1" style="min-width:12rem"><div class="font-semibold text-gold-300 text-[15px] leading-tight">${ti}</div><div class="text-[11px] text-slate-400">${TDE[k] || ''}</div></div>
          ${NOTM.includes(k) ? '' : `<span title="${de ? 'Gilt nur für die Statistik, nicht für die Karte' : 'Only for the statistics, not for the map'}">${segB('data-alv-tt', [[-1, de ? 'Beide' : 'Both'], [0, `<span class="alv-dot" style="background:${COL[0].c}"></span>${tgN(0)}`], [1, `<span class="alv-dot" style="background:${COL[1].c}"></span>${tgN(1)}`]], sT())}</span>`}
          ${live_ ? `<span class="alv-seg"><button type="button" data-alv-full="0" aria-pressed="${!S.full}" class="alv-chip">⏱ ${de ? 'Bis jetzt' : 'So far'} <span class="tabular-nums opacity-80">${ck(S.t)}</span></button><button type="button" data-alv-full="1" aria-pressed="${!!S.full}" class="alv-chip">🏁 ${de ? 'Ganzes Match' : 'Whole match'}</button></span>` : `<span class="text-[11px] text-slate-400 border border-ink-700 rounded-lg px-2 py-1">🏁 ${de ? 'Ganzes Match' : 'Whole match'}</span>`}</div>
        ${live_ && !S.full && early ? `<div class="text-[11px] text-amber-200 mb-2">${de ? 'Noch kein Kampf – hier steht solange das ganze Match.' : 'No fighting yet – showing the whole match until then.'}</div>` : ''}<div class="alv-body">${body}</div>${hint ? `<details class="alv-note" ${S.note ? 'open' : ''}><summary>ℹ️ ${de ? 'Was bedeutet das?' : 'What does this mean?'}</summary>${hint}</details>` : ''}</div>`;
      host.querySelectorAll('.alv-note').forEach((d) => d.addEventListener('toggle', () => { S.note = d.open; })); el.querySelectorAll('[data-alv-fo]').forEach((d) => d.addEventListener('toggle', () => { const id = d.dataset.alvFo, was = !!(S.fo || {})[id]; (S.fo = S.fo || {})[id] = d.open; if (d.open !== was) keepSt(); }));
      { const q = el.querySelector('.alv-sub[aria-pressed="true"]'), p = q && q.parentElement; if (p && p.scrollWidth > p.clientWidth) p.scrollLeft = q.offsetLeft - p.clientWidth / 2 + q.offsetWidth / 2; }
      if (k === 'end') drawSrc(); if (k === 'en') drawEn(); if (k === 'bld') drawGantt(); if (k === 'mar') drawSl();
      if (S.kino) el.scrollTop = same ? st0 : 0; else { const d = el.getBoundingClientRect().top - y0; if (Math.abs(d) > 1) window.scrollBy(0, d); }
      if (fa) { const q = [...el.querySelectorAll(`button[${fa.name}]`)].find((x) => x.getAttribute(fa.name) === fa.value); if (q) q.focus({ preventScroll: true }); }
    }
    const SRCN = ['Ark of Osiris', de ? 'Besetzung' : 'Occupation', de ? 'Proviant' : 'Provisions'], SRCC = ['#d97706', '#0d9488', '#8b5cf6'];
    function drawSrc() {   // je Quelle ein eigenes Diagramm, Blau und Rot = Teams
      for (const k of [0, 1, 2]) { const q = cvs(`[data-alv-src="${k}"]`); if (!q || !R.scs.length) continue; const { c, g, w, h } = q; let mx = 1; for (const s of R.scs) mx = Math.max(mx, s[2 + k]); const L0 = 38, X_ = (t) => L0 + t / dur * (w - L0 - 8), top = 8, bot = h - 20, Y_ = (v) => bot - v / mx * (bot - top), st = niceStep(mx / 2.6);
        axisT(g, X_, top, bot, h - 8, w); g.font = '10px Inter, system-ui'; g.textAlign = 'right'; for (let v = 0; v <= mx; v += st) { g.fillStyle = 'rgba(148,163,184,.13)'; g.fillRect(L0, Math.round(Y_(v)), w - L0 - 8, 1); g.fillStyle = '#8fa0b8'; g.fillText(fmtS(v), L0 - 5, Y_(v)); }
        for (const a of [0, 1]) { g.strokeStyle = C2[a]; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); let f = true, lv = 0; for (const s of R.scs) { if (s[1] !== a) continue; const x = X_(s[0]); if (f) { g.moveTo(x, Y_(s[2 + k])); f = false; } else { g.lineTo(x, Y_(k === 1 ? s[2 + k] : lv)); g.lineTo(x, Y_(s[2 + k])); } lv = s[2 + k]; } if (!f) g.lineTo(X_(dur), Y_(lv)); g.stroke(); }
        g.fillStyle = '#fde68a'; g.fillRect(X_(S.t) - 1, top, 2, bot - top); c._x = [L0, w - 8]; c._tip = (px) => { const t = (px - L0) / (w - L0 - 8) * dur; if (t < 0 || t > dur) return ''; const v = srcAt(t); return `<b>${SRCN[k]}</b> · ${clk_(t)}<br>${[0, 1].map((a) => `<span style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</span> <b>${fmtN(v[a][k])}</b>`).join(' · ')}`; }; }
    }
    // Vergleichszeile: Blau links, Rot rechts, dazwischen zwei Balken aus der Mitte heraus
    const duoRow = (l, a, b, f, mx) => { const m = Math.max(1e-9, mx || Math.max(a || 0, b || 0)); return `<div class="grid grid-cols-[4.7rem_1fr_5.6rem_1fr_4.7rem] sm:grid-cols-[6rem_1fr_9rem_1fr_6rem] items-center gap-1.5 sm:gap-2 py-1 border-t border-ink-800/70 text-xs sm:text-sm"><div class="text-right tabular-nums ${a > b ? 'font-bold text-white' : 'text-slate-300'}">${f(a)}</div><div class="h-2.5 rounded-l bg-ink-800/60 flex justify-end overflow-hidden"><div class="rounded-l" style="width:${100 * (a || 0) / m}%;background:${C2[0]}"></div></div><div class="text-center text-[11px] text-slate-400 leading-tight">${l}</div><div class="h-2.5 rounded-r bg-ink-800/60 overflow-hidden"><div class="h-full rounded-r" style="width:${100 * (b || 0) / m}%;background:${C2[1]}"></div></div><div class="tabular-nums ${b > a ? 'font-bold text-white' : 'text-slate-300'}">${f(b)}</div></div>`; };
    const duoHead = () => `<div class="grid grid-cols-[1fr_5.6rem_1fr] sm:grid-cols-[1fr_9rem_1fr] items-center pb-1"><div class="text-right font-semibold pr-1" style="color:${COL[0].l}">${esc((R.al[0] || {}).tag)}</div><div></div><div class="font-semibold pl-1" style="color:${COL[1].l}">${esc((R.al[1] || {}).tag)}</div></div>`;
    // ---- Bedienung
    // „Nur“: eine Anzeige oder ein Banner allein zeigen, nochmal klicken holt die alte Auswahl zurück
    const BKEY = ['b_53', 'b_bld', 'b_ark', 'b_ral', 'b_gar', 'b_en', 'b_afk', 'b_home', 'b_big', 'b_wav', 'b_prv'];
    function only1(k) {
      const K = OKEY.concat(BKEY), on = O._on; if (on && on.k === k) { Object.assign(O, on.p); delete O._on; } else { const p = on ? on.p : Object.fromEntries(K.map((x) => [x, !!O[x]])); for (const x of K) O[x] = false; O[k] = true; if (k === 'ban') for (const x of BKEY) if (x !== 'b_53') O[x] = p[x] || !BKEY.some((y) => p[y]); if (k === 'b_53') O.skb = true; else if (k.startsWith('b_')) O.ban = true; O._on = { k, p }; }
      saveO(); press(); fit(); draw(0);
    }
    const eyeS = (on) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${on ? '' : '<path d="M4 20 20 4"/>'}</svg>`;
    const wideCss = () => { if (OV) return; host.classList.toggle('alv-wide', !!UI.w); host.style.setProperty('--alvw', document.documentElement.clientWidth + 'px'); };
    const press = () => {
      host.querySelectorAll('[data-alv-only1]').forEach((b) => b.setAttribute('aria-pressed', String(!!(O._on && O._on.k === b.dataset.alvOnly1)))); host.querySelectorAll('[data-alv-wide]').forEach((b) => b.setAttribute('aria-pressed', String(!!UI.w)));
      if (S.pl >= 0 && S.pl !== S._lp) S.cardP = S.pl; S._lp = S.pl;
      host.querySelectorAll('[data-alv-o]').forEach((b) => b.setAttribute('aria-pressed', String(!!O[b.dataset.alvO])));
      host.querySelectorAll('[data-alv-set]').forEach((b) => { const [k, v] = b.dataset.alvSet.split(':'); b.setAttribute('aria-pressed', String(String(O[k]) === v)); }); host.querySelectorAll('[data-alv-dw]').forEach((b) => b.setAttribute('aria-pressed', String(!!S[b.dataset.alvDw]))); host.querySelectorAll('[data-alv-menubtn]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.menu))); host.querySelectorAll('[data-alv-edit]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.edit)));
      host.querySelectorAll('[data-alv-ln]').forEach((b) => b.setAttribute('aria-pressed', String(O.ln === b.dataset.alvLn)));
      host.querySelectorAll('[data-alv-spd]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.alvSpd === S.spd)));
      host.querySelectorAll('[data-alv-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alvCat === S.cat)));
      host.querySelectorAll('[data-alv-dir]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.dir))); host.querySelectorAll('[data-alv-voice]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.voice))); cv.style.touchAction = S.view.k > 1.01 || S.kino ? 'none' : 'pan-y';
      { const n = LKEY.filter((k) => O[k]).length + (O.ln !== 'off' ? 1 : 0), q = OKEY.filter((k) => O[k]).length, an = (v) => (v ? `(${v} ${de ? 'an' : 'on'})` : de ? '(alles aus)' : '(all off)'); $('[data-alv-lcnt]').textContent = an(n); $('[data-alv-ocnt]').textContent = O.hp ? (de ? '(ausgeblendet)' : '(hidden)') : an(q); host.querySelectorAll('[data-alv-hp]').forEach((b) => { const i = b.dataset.alvHp === 'i', l = O.hp ? (de ? 'Anzeigen einblenden' : 'Show panels') : (de ? 'Anzeigen ausblenden' : 'Hide panels'); b.innerHTML = `${eyeS(!O.hp)}${i ? '' : `<span>${l}</span>`}`; b.setAttribute('aria-pressed', String(!O.hp)); if (i) { b.title = l + ' (H)'; b.setAttribute('aria-label', l); } }); const lb = $('[data-alv-lbtn]'); lb.setAttribute('aria-expanded', String(!!UI.l)); $('[data-alv-lines]').classList.toggle('hidden', !UI.l); $('.alv-fold[data-alv-menubtn]').setAttribute('aria-expanded', String(!!S.menu)); }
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
      if (S.play || S.film || (S.flash && nowMs() < S.flash[2]) || (S.hi && nowMs() < S.hi.u)) raf = requestAnimationFrame(loop); else S.lastNow = 0;
    }
    const toggleDir = () => { S.dir = !S.dir; S.follow = null; S.cam = null; dirT = null; if (!S.dir) { S.view = { k: 1, x: 0, y: 0 }; fitView(); } press(); draw(0); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const flashAt = (x, y, m) => { S.flash = [x, y, nowMs() + 5000, m || null]; kick(); };
    // Sprung aus einer Liste: große Uhrzeit auf der Karte und ein Knopf zurück an die alte Stelle
    const pickM = (m) => { S.dir = false; S.sel = { m }; S.lastSel = '#'; };
    function goTo(t, m, o) {
      o = o || {}; const from = S.t; S.dir = false; if (m) { pickM(m); if (m.mem || !m.rb) S.follow = { m }; } else if (o.sel) { S.sel = o.sel; S.lastSel = '#'; S.follow = null; } else if (S.sel && S.sel.m) { S.sel = null; S.follow = null; S.lastSel = '#'; } press(); seek(t);
      if (Math.abs(S.t - from) > 15) S.back = { t: S.back && Math.abs(from - S.back.at) < 900 ? S.back.t : from, at: S.t }; if (o.xy) flashAt(o.xy[0], o.xy[1]); else if (m) { const p = mPos(m, Math.max(m.s, Math.min(m.e, S.t))); if (p) flashAt(p[0], p[1], m); }
      $('[data-alv-tip]').classList.add('hidden'); backBar(); detCtl(); cv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    function backBar() { const b = $('[data-alv-back]'); if (!b || OV) return; if (S.back && Math.abs(S.t - S.back.at) > 1800) S.back = null; const h = S.back ? `<span>${de ? 'Jetzt' : 'Now'}</span><b>${ck(S.t)}</b><button type="button" data-alv-goback>↩ ${de ? 'zurück zu' : 'back to'} ${ck(S.back.t)}</button><button type="button" data-alv-backx aria-label="${de ? 'Schließen' : 'Close'}">✕</button>` : ''; b.classList.toggle('hidden', !h); if (b._h !== h) { b.innerHTML = h; b._h = h; } }
    // Ark-Skill ohne Ort: nicht springen, sondern die betroffenen Märsche aufleuchten lassen
    function hiSk(u) { const I = SKI[u[2]] || [], a = I[4] === 'foe' ? 1 - u[1] : u[1], L_ = u[7].map((i) => R.m[i]).filter((m) => live(m, S.t)); S.hi = { s: new Set(L_.length ? L_ : (S._alive || []).filter((m) => m.a === a && !m.rb)), u: nowMs() + 5000 }; S.go = null; S.follow = null; S.dir = false; if (S.view.k > 1.05) { S.view = { k: 1, x: 0, y: 0 }; fitView(); } press(); draw(0); kick(); }
    const jumpHL = (dir) => { const L_ = allHL(); const h = dir > 0 ? L_.find((x) => x.t - 30 > S.t + 1) : [...L_].reverse().find((x) => x.t - 30 < S.t - 1); if (!h) return; seek(Math.max(0, h.t - 30)); if (h.x != null) flashAt(h.x, h.y); };
    // Titel und Uhrzeit eines Highlights in einem Fenster der Seite
    async function hlForm(kind, h, edit) {
      const all = kind === 'all', v = await DLG.form(all ? (de ? 'Alle, die das Replay sehen dürfen, finden es unter „⭐ Highlights“ und auf der Zeitleiste.' : 'Everyone who may watch the replay finds it under “⭐ Highlights” and on the timeline.') : (de ? 'Nur du siehst diesen Favoriten.' : 'Only you see this favourite.'), [{ k: 'ti', l: de ? 'Titel' : 'Title', v: h.ti || '', max: 80, ph: de ? 'z. B. Rally auf den Sky Altar' : 'e.g. rally on the Sky Altar' }, { k: 'c', l: de ? 'Uhrzeit im Match' : 'Match clock', v: ck(h.t), max: 5, ph: '43:12', w: 1, re: /^\d{1,2}:[0-5]\d$/, er: de ? 'Bitte als Minuten:Sekunden, z. B. 43:12' : 'Please as minutes:seconds, e.g. 43:12' }], { title: edit ? (all ? (de ? 'Highlight ändern' : 'Edit highlight') : (de ? 'Favorit ändern' : 'Edit favourite')) : all ? (de ? 'Neues Highlight' : 'New highlight') : (de ? 'Neuer Favorit' : 'New favourite'), ok: all ? (de ? 'Highlight speichern' : 'Save highlight') : (de ? 'Favorit speichern' : 'Save favourite'), cancel: de ? 'Abbrechen' : 'Cancel', icon: all ? '⭐' : '★' });
      if (!v) return null; const q = v.c.split(':').map(Number), t = v.c === ck(h.t) ? Math.round(h.t) : Math.max(0, Math.min(dur, Math.round(clockEnd - (q[0] * 60 + q[1]) * 10))); return { t, ti: String(v.ti).trim().slice(0, 80) || v.c };
    }
    async function addHL(kind) {
      const v = await hlForm(kind, { t: S.t, ti: '' }); if (!v) return; const h = v;
      if (kind === 'all') { S.marks.hl = ownHL().concat([h]).sort((a, b) => a.t - b.t); buildMarks(); statKey = ''; if (CTX.saveMarks) { const err = await CTX.saveMarks(S.marks); if (err) DLG.alert(err, { title: de ? 'Nicht gespeichert' : 'Not saved' }); } }
      else { FAV = FAV.concat([h]).sort((a, b) => a.t - b.t); try { localStorage.setItem(favKey, JSON.stringify(FAV)); } catch (e) { /* egal */ } buildMarks(); statKey = ''; }
      draw(0); if (S.tabStat === 'hl') stats();
    }
    async function editHL(kind, i, del) {
      const L_ = kind === 'all' ? ownHL().slice() : FAV.slice(); if (!L_[i]) return;
      if (del) { if (!await DLG.confirm(`${de ? 'Soll' : 'Delete'} „${L_[i].ti || ck(L_[i].t)}“${de ? ' gelöscht werden?' : '?'}`, { title: kind === 'all' ? (de ? 'Highlight löschen' : 'Delete highlight') : (de ? 'Favorit löschen' : 'Delete favourite'), ok: de ? 'Löschen' : 'Delete', cancel: de ? 'Behalten' : 'Keep', danger: true })) return; L_.splice(i, 1); } else { const v = await hlForm(kind, L_[i], true); if (!v) return; L_[i] = Object.assign({}, L_[i], v); L_.sort((a, b) => a.t - b.t); }
      if (kind === 'all') { S.marks.hl = L_; buildMarks(); if (CTX.saveMarks) { const err = await CTX.saveMarks(S.marks); if (err) DLG.alert(err, { title: de ? 'Nicht gespeichert' : 'Not saved' }); } }
      else { FAV = L_; try { localStorage.setItem(favKey, JSON.stringify(FAV)); } catch (e) { /* egal */ } buildMarks(); }
      statKey = ''; stats(); draw(0);
    }
    async function saveMark(key, v) {
      if (v === 'x') delete S.marks.tp[key]; else S.marks.tp[key] = +v;
      { const pop = $('[data-alv-pop]'); if (!pop.classList.contains('hidden')) { const [pp, tt] = key.split('_').map(Number); pop.innerHTML = popHtml(pp, tps.find((x) => x[2] === pp && x[0] === tt)); } }
      S.lastSel = '#'; ticker(true); draw(0);
      if (CTX.saveMarks) { const err = await CTX.saveMarks(S.marks); if (err) DLG.alert(err, { title: de ? 'Nicht gespeichert' : 'Not saved' }); }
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
      if ((b = g('[data-alv-menubtn]'))) { menu(); if (S.menu && !S.kino && !b.classList.contains('alv-fold')) $('[data-alv-mslot]').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      if (g('[data-alv-lbtn],[data-alv-lbtn2]')) { UI.l = UI.l ? 0 : 1; lsSet('aoo_live_ui', UI); press(); slotM(); return; }
      if (g('[data-alv-hp]')) { togHp(); return; }
      if ((b = g('[data-alv-wbtn]'))) { if (b.closest('.alv-win') && !D.open) { S.sel = null; S.lastSel = '#'; draw(0); } else D.open = !D.open; detCtl(); return; }
      if (g('[data-alv-donly]')) { D.only = !D.only; selInfo(); detCtl(); return; }
      if ((b = g('[data-alv-dv]'))) { D.v = b.dataset.alvDv; detCtl(); return; }
      if ((b = g('[data-alv-dj]'))) { const m = R.m[+b.dataset.alvDj]; if (m) { S.sel = { m }; S.lastSel = '#'; host.querySelectorAll('.alv-dbx').forEach((x) => { x.scrollTop = 0; }); if (live(m, S.t)) { glide(m._p[0], m._p[1]); flashAt(m._p[0], m._p[1], m); } else draw(0); detCtl(); } return; }
      if ((b = g('[data-alv-dbj]'))) { const i = +b.dataset.alvDbj; S.sel = { b: i }; S.lastSel = '#'; glide(R.bd[i][1], R.bd[i][2]); detCtl(); return; }
      if ((b = g('[data-alv-dxy]'))) { const [x, y] = b.dataset.alvDxy.split('|').map(Number); glide(x, y); return; }
      if ((b = g('[data-alv-tv]'))) { S.tv = b.dataset.alvTv; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-tt]'))) { S.tt = +b.dataset.alvTt; keepSt(); return; }
      if ((b = g('[data-alv-ts]'))) { const [k, d, u] = b.dataset.alvTs.split('|'), q = (S.so_ || {})[u] || [null, 1]; (S.ts = S.ts || {})[u] = q[0] === k ? [k, -q[1]] : [k, +d]; keepSt(); return; }
      if ((b = g('[data-alv-more]'))) { const k = b.dataset.alvMore; (S.more = S.more || {})[k] = !S.more[k]; keepSt(); return; }
      if ((b = g('[data-alv-mv]'))) { S.mv = b.dataset.alvMv; keepSt(); return; }
      if ((b = g('[data-alv-cx]'))) { S.cx = S.cx === b.dataset.alvCx ? null : b.dataset.alvCx; keepSt(); return; }
      if ((b = g('[data-alv-jt]'))) { const [t_, i] = b.dataset.alvJt.split('|').map(Number); goTo(t_, i >= 0 ? R.m[i] : null); return; }
      if ((b = g('[data-alv-edit]'))) { editMode(!S.edit); if (S.edit && !S.kino) $('.alv-mapwrap').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if ((b = g('[data-alv-posreset]'))) { O.pos = {}; O.osz = 1; saveO(); press(); draw(0); return; }
      if ((b = g('[data-alv-presave]'))) { DLG.prompt(de ? 'Unter diesem Namen steht deine Auswahl danach oben im Menü.' : 'Your selection appears under this name at the top of the menu.', de ? 'Meine Ansicht' : 'My view', { title: de ? 'Auswahl speichern' : 'Save selection', ok: de ? 'Speichern' : 'Save', cancel: de ? 'Abbrechen' : 'Cancel', max: 24 }).then((n) => { if (!n) return; const L_ = loadPs().filter((x) => x.n !== n).slice(-7); L_.push({ n: String(n).slice(0, 24), o: Object.assign({}, O) }); savePs(L_); menuNew(); }); return; }
      if ((b = g('[data-alv-prel]'))) { const x = loadPs()[+b.dataset.alvPrel]; if (x) { delete O._on; Object.assign(O, x.o); saveO(); if (O.idle) calcIdle(); NOTES = buildNotes(); press(); fit(); draw(0); } return; }
      if ((b = g('[data-alv-predel]'))) { const L_ = loadPs(); L_.splice(+b.dataset.alvPredel, 1); savePs(L_); menuNew(); return; }
      if ((b = g('[data-alv-grp]'))) { S.tabStat = b.dataset.alvG0; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-dw]'))) { drawer(b.dataset.alvDw); return; }
      if ((b = g('[data-alv-pre]'))) { delete O._on; Object.assign(O, PRE[b.dataset.alvPre].o, { hp: false }); saveO(); if (O.idle) calcIdle(); press(); fit(); draw(0); return; }
      if ((b = g('[data-alv-set]'))) { const [k, v] = b.dataset.alvSet.split(':'); O[k] = k === 'ln' || k === 'q' ? v : +v; saveO(); if (k === 'q') S.ql = 0; if (k === 'hmin' || k === 'afkm') NOTES = buildNotes(); press(); fit(); draw(0); return; }
      if ((b = g('[data-alv-dtin]'))) { S.dtIn = b.dataset.alvDtin === '1'; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-calcteam]'))) { S.calc = calcFrom(S.t, +b.dataset.alvCalcteam); S.calcOwn = true; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-mjt]'))) { const [i, t_] = b.dataset.alvMjt.split('|').map(Number), m = R.m[i]; if (m) goTo(Math.max(m.s, t_), m); return; }
      if (g('[data-alv-goback]')) { const t = S.back && S.back.t; S.back = null; S.follow = null; if (t != null) { S.sel = null; S.lastSel = '#'; press(); seek(t); } backBar(); detCtl(); return; }
      if (g('[data-alv-backx]')) { S.back = null; backBar(); return; }
      if (g('[data-alv-unsel]')) { S.sel = null; S.lastSel = '#'; S.follow = null; press(); draw(0); detCtl(); return; }
      if ((b = g('[data-alv-bk]'))) { seek(S.t - +b.dataset.alvBk * 10); return; }
      if (g('[data-alv-wide]')) { UI.w = UI.w ? 0 : 1; lsSet('aoo_live_ui', UI); wideCss(); press(); slotM(); setTimeout(() => { fit(); draw(0); $('.alv-mapwrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30); return; }
      if ((b = g('[data-alv-only1]'))) { O.hp = false; only1(b.dataset.alvOnly1); return; }
      if ((b = g('[data-alv-sku]'))) { const u = R.as[+b.dataset.alvSku]; if (u) { if (u[4] != null) glide(u[4], u[5]); else hiSk(u); } return; }
      if ((b = g('[data-alv-rgc]'))) { const r = b.getBoundingClientRect(), [a, z] = b.dataset.alvRgc.split('|').map(Number); seek(a + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (z - a)); return; }
      if ((b = g('[data-alv-full]'))) { S.full = b.dataset.alvFull === '1'; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-film]'))) { startFilm(false); return; }
      if ((b = g('[data-alv-filmrec]'))) { if (!S.rec) startFilm(true); return; }
      if ((b = g('[data-alv-kino]'))) { const on = !S.kino; if (!on) endFilm(); kino(on); if (on) { S.dir = true; S.cam = null; dirT = null; S.play = true; press(); kick(); wake(); } return; }
      if ((b = g('[data-alv-dir]'))) { toggleDir(); return; }
      if ((b = g('[data-alv-voice]'))) { S.voice = !S.voice; voiceT = null; if (!S.voice) hush(); else if (!window.speechSynthesis) { S.voice = false; DLG.alert(de ? 'Dieser Browser hat keine Sprachausgabe.' : 'This browser has no speech output.', { title: de ? 'Kommentator' : 'Commentator' }); } press(); return; }
      if ((b = g('[data-alv-zoom]'))) { const z = +b.dataset.alvZoom; S.dir = false; if (!z) { S.view = { k: 1, x: 0, y: 0 }; S.follow = null; } else zoomAt(cxM(), chh / 2, S.view.k * (z > 0 ? 1.5 : 1 / 1.5)); fitView(); press(); draw(0); return; }
      if ((b = g('[data-alv-ryj]'))) { const i = +b.dataset.alvRyj, r = R.ry[i], m = r[5] >= 0 ? R.m[r[5]] : null; goTo(Math.max(0, (r[1] >= 0 ? r[1] : r[0]) + 5), m, { xy: [r[8], r[9]], sel: { ry: i } }); return; }
      if ((b = g('[data-alv-cardp]'))) { S.cardP = +b.dataset.alvCardp; S.tabStat = 'card'; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-play]'))) { if (S.film) { endFilm(); return; } if (S.t >= dur) S.t = 0; S.play = !S.play; S.lastT = null; press(); kick(); return; }
      if ((b = g('[data-alv-spd]'))) { S.spd = +b.dataset.alvSpd; press(); return; }
      if ((b = g('[data-alv-hl]'))) { jumpHL(+b.dataset.alvHl); return; }
      if ((b = g('[data-alv-o]'))) { const k = b.dataset.alvO; if (O.hp && (OKEY.includes(k) || k.startsWith('b_'))) { O.hp = false; O[k] = true; } else O[k] = !O[k]; delete O._on; if (k === 'focus' && O.focus && S.pl < 0 && S.sel && S.sel.m) S.pl = S.sel.m.p; if (k === 'focus' && !O.focus) S.pl = -1; saveO(); press(); if (k === 'idle' && O.idle) calcIdle(); if (wideOn()) fit(); draw(0); return; }
      if ((b = g('[data-alv-unfocus]'))) { S.pl = -1; O.focus = false; saveO(); press(); statKey = ''; draw(0); return; }
      if ((b = g('[data-alv-addhl]'))) { addHL(b.dataset.alvAddhl); return; }
      if ((b = g('[data-alv-hle]'))) { const [k, i, x] = b.dataset.alvHle.split('|'); editHL(k, +i, x === 'd'); return; }
      if ((b = g('[data-alv-hlj]'))) { seek(Math.max(0, +b.dataset.alvHlj - 30)); return; }
      if ((b = g('[data-alv-follow]'))) { const m = S.sel && S.sel.m; if (m) { S.follow = { m }; press(); kick(); draw(0); } return; }
      if ((b = g('[data-alv-follow-ark]'))) { S.follow = 'ark'; press(); kick(); draw(0); return; }
      if ((b = g('[data-alv-unfollow]'))) { S.follow = null; press(); return; }
      if ((b = g('[data-alv-seek]'))) { seek(+b.dataset.alvSeek); return; }
      if ((b = g('[data-alv-groute]'))) { S.pl = +b.dataset.alvGroute; O.groute = true; O.rs = true; saveO(); press(); draw(0); host.querySelector('[data-alv-map]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if ((b = g('[data-alv-popx]'))) { $('[data-alv-pop]').classList.add('hidden'); return; }
      if ((b = g('[data-alv-mj]'))) { const m = R.m[+b.dataset.alvMj]; if (m) goTo(Math.max(m.s, fight1(m) - 20), m); return; }
      if ((b = g('[data-alv-ln]'))) { O.ln = b.dataset.alvLn; saveO(); press(); draw(0); return; }
      if ((b = g('[data-alv-cat]'))) { S.cat = b.dataset.alvCat; press(); draw(0); return; }
      if ((b = g('[data-alv-st]'))) { S.tabStat = b.dataset.alvSt; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-mk]'))) { saveMark(b.dataset.alvMkk, b.dataset.alvMk); return; }
      if ((b = g('[data-alv-fokus]'))) { S.pl = +b.dataset.alvFokus; O.focus = true; saveO(); press(); draw(0); return; }
      if ((b = g('[data-alv-only]'))) { const p = +b.dataset.alvOnly; S.pl = S.pl === p ? -1 : p; press(); draw(0); return; }
      if ((b = g('[data-alv-ev]'))) { const t = +b.dataset.alvEv; if (b.dataset.alvEk === 'tp') { const ev = tps.find((x) => x[0] === t && String(x[2]) === b.dataset.alvEp); if (ev) { S.sel = { tp: ev }; S.lastSel = '#'; } } seek(Math.max(0, t - 30)); if (b.dataset.alvEx != null) flashAt(+b.dataset.alvEx, +b.dataset.alvEy); else if (b.dataset.alvEk === 'sk') { const u = R.as.find((x) => Math.abs(x[0] - t) <= 25 && x[4] == null); if (u) hiSk(u); } detCtl(); return; }
      if ((b = g('[data-alv-link]'))) { const u = `${location.origin}${location.pathname}?aoo_rp=${encodeURIComponent(CTX.id)}&t=${Math.round(S.t / 10)}`; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { b.textContent = '✓ ' + (de ? 'kopiert' : 'copied'); setTimeout(() => { b.textContent = '🔗 Link'; }, 1800); }).catch(() => DLG.prompt(de ? 'Markieren und kopieren:' : 'Select and copy:', u, { title: 'Link', ok: 'OK', cancel: '', max: 400 })); return; }
      if ((b = g('[data-alv-clipbtn]'))) { const p = $('[data-alv-clip]'); p.classList.toggle('hidden'); const i = $('[data-alv-cs]'); if (!i.value) i.value = mmss((clockEnd - S.t) / 10); return; }
      if ((b = g('[data-alv-crec]'))) { if (S.rec) stopRec(); else startRec(); return; }
      if ((b = g('[data-alv-fs]'))) { kino(!S.kino); wake(); return; }
      if ((b = g('[data-alv-op]'))) { const x = b.dataset.alvOp, i = x.indexOf('|'), id = x.slice(0, i), k = x.slice(i + 1); (S.op = S.op || {})[id] = S.op[id] === k ? null : k; keepSt(); return; }
    });
    const ctip = document.createElement('div'); ctip.className = 'alv-tip hidden'; ctip.style.position = 'fixed'; ctip.style.zIndex = '10000'; host.appendChild(ctip); const chx = document.createElement('div'); chx.className = 'hidden'; chx.style.cssText = 'position:fixed;width:1px;background:rgba(255,255,255,.55);pointer-events:none;z-index:9999'; host.appendChild(chx);
    const ctOff = () => { ctip.classList.add('hidden'); chx.classList.add('hidden'); };
    host.addEventListener('pointermove', (e) => { const c = e.target.closest && e.target.closest('canvas[data-alv-ch]'); if (!c || !c._tip) { ctOff(); return; } const r = c.getBoundingClientRect(), px = e.clientX - r.left, s = c._tip(px, e.clientY - r.top); if (!s) { ctOff(); return; } ctip.innerHTML = s; ctip.classList.remove('hidden'); ctip.style.left = (e.clientX > window.innerWidth - 270 ? Math.max(4, e.clientX - 250) : e.clientX + 14) + 'px'; ctip.style.top = Math.max(4, e.clientY - 14) + 'px'; if (c._x && px >= c._x[0] && px <= c._x[1]) { chx.classList.remove('hidden'); chx.style.left = e.clientX + 'px'; chx.style.top = r.top + 'px'; chx.style.height = r.height + 'px'; } else chx.classList.add('hidden'); });
    host.addEventListener('pointerleave', ctOff); window.addEventListener('scroll', ctOff, { passive: true }); const onRs = () => { if (OV) return; place(); wideCss(); slotM(); if (S.kino && (D.open || pickOn())) winPos(); }; window.addEventListener('resize', onRs); S.off = () => { window.removeEventListener('scroll', ctOff); window.removeEventListener('resize', onRs); };
    host.addEventListener('pointerdown', (e) => { const c = e.target.closest && e.target.closest('[data-alv-en],[data-alv-src]'); if (!c || !c._x) return; const r = c.getBoundingClientRect(); seek(Math.max(0, (e.clientX - r.left - c._x[0]) / (c._x[1] - c._x[0]) * dur)); statKey = ''; stats(); });
    host.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('[data-alv-slc]'); if (!c) return; const r = c.getBoundingClientRect(); clickSl(c, e.clientX - r.left, e.clientY - r.top); });
    host.addEventListener('pointerdown', (e) => { const c = e.target.closest && e.target.closest('[data-alv-gantt]'); if (!c) return; const r = c.getBoundingClientRect(); const LW = r.width < 480 ? 104 : 150; if (e.clientX - r.left < LW) return; seek(Math.max(0, ((e.clientX - r.left - LW) / (r.width - LW - 8)) * dur)); statKey = ''; stats(); });
    host.addEventListener('change', (e) => { if (e.target.matches('[data-alv-cards]')) { S.cardP = +e.target.value; statKey = ''; stats(); return; }
      if (e.target.matches('[data-alv-dk]')) { D[S.kino ? 'f' : 'k'] = e.target.value; detCtl(); return; }
      if (e.target.matches('[data-alv-cmp]')) { S[e.target.dataset.alvCmp] = +e.target.value; statKey = ''; stats(); return; }
      if (e.target.matches('[data-alv-team]')) { S.team = +e.target.value; S.pl = -1; press(); draw(0); }
      if (e.target.matches('[data-alv-pl]')) { S.pl = +e.target.value; if (S.pl < 0) O.focus = false; saveO(); press(); draw(0); }
    });
    host.addEventListener('input', (e) => { if (e.target.matches('[data-alv-calc]')) { S.calcOwn = true; S.calc[e.target.dataset.alvCalc] = Math.max(0, +e.target.value || 0); $('[data-alv-calcout]').innerHTML = calcOut(); return; } if (e.target.matches('[data-alv-rng]')) seek(+e.target.value); });
    host.addEventListener('keydown', (e) => {
      if (e.target.closest('.ui-fade') || e.target.matches('textarea,input:not([type=range])') || (e.target.matches('input,select') && e.key !== ' ')) return;
      if (e.key === 'Escape') { if (S.edit) { editMode(false); return; } if (S.menu) { menu(false); return; } if (S.kino) { endFilm(); kino(false); return; } S.pl = -1; S.sel = null; S.follow = null; O.focus = false; saveO(); $('[data-alv-pop]').classList.add('hidden'); S.lastSel = '#'; press(); draw(0); return; }
      if (e.key === ' ') { e.preventDefault(); if (S.t >= dur) S.t = 0; S.play = !S.play; S.lastT = null; press(); kick(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(S.t + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 100 : 10)); }
      else if (e.key === '+' || e.key === '=') { const L_ = [0.5, 1, 2, 4, 8, 16]; S.spd = L_[Math.min(5, L_.indexOf(S.spd) + 1)]; press(); }
      else if (e.key === '-') { const L_ = [0.5, 1, 2, 4, 8, 16]; S.spd = L_[Math.max(0, L_.indexOf(S.spd) - 1)]; press(); }
      else if (e.key === 'k' || e.key === 'K') $('[data-alv-kino]').click(); else if (e.key === 'r' || e.key === 'R') toggleDir();
      else if (e.key === 'n' || e.key === 'N') jumpHL(1); else if (e.key === 'h' || e.key === 'H') togHp();
      else if (e.key === 'b' || e.key === 'B') jumpHL(-1);
      else if (e.key === 'f' || e.key === 'F') { if (S.kino) endFilm(); kino(!S.kino); wake(); } else if (e.key === 'o' || e.key === 'O') menu(); else if ((e.key === 'd' || e.key === 'D') && S.kino) { D.open = !D.open; detCtl(); }
    });
    // Karte: Klick, Ziehen, Zoom, Infos beim Drüberfahren
    function hitAt(px, py) {
      const t = S.t; let best = null, bd = 12;
      for (let pi = 0; pi < R.pl.length; pi++) { const c = cityAt(pi, t); if (!c) continue; const d = Math.hypot(X(c[0]) - px, Y(c[1]) - py); if (d < 9 && d < bd) { bd = d; best = { city: pi }; } }
      for (const r of rallyNow(t)) { if (!isOn(r[3], r[2]) || (r[1] >= 0 && t >= r[1])) continue; const c = cityAt(r[2], t) || [r[10], r[11]], d = Math.hypot(X(c[0]) - px, Y(c[1]) - py); if (d < 19 && d < Math.max(bd, 19)) { bd = d; best = { ry: R.ry.indexOf(r) }; } }
      if (O.mar) for (const m of S._alive || []) { if (!m._p || !isOnM(m)) continue; const d = Math.hypot(X(m._p[0]) - px, Y(m._p[1]) - py); if (d < bd) { bd = d; best = { m }; } }
      if (!best) R.bd.forEach((b, i) => { const d = Math.hypot(X(b[1]) - px, Y(b[2]) - py); if (d < Math.max(bd, 16)) { bd = d; best = { b: i }; } });
      if (!best && O.rs) R.rs.forEach((r, i) => { if (r[3] > t || r[4] <= t) return; const d = Math.hypot(X(r[1]) - px, Y(r[2]) - py); if (d < 8 && d < bd) { bd = d; best = { r: i }; } });
      if (!best && O.rs) RSPOTS.forEach((r, i) => { const d = Math.hypot(X(r[0]) - px, Y(r[1]) - py); if (d < 7 && d < bd) { bd = d; best = { rs: i }; } });
      return best;
    }
    function tipText(h) {
      const t = S.t;
      if (h.m) { const m = h.m; return `<b style="color:${col(m.a).l}">${esc(plName(m.p))}</b>${m.mem ? ` <span style="color:#fde68a">🔺 +${m.mem.length - 1}</span>` : ''}<br>${heroLine(m.p, m.h[0], m.h[1])}${pinAt(m, t) >= 3 ? `<br><span style="color:#fb923c">🗜 ${de ? 'eingekesselt' : 'surrounded'} ×${pinAt(m, t)}</span>` : ''}<br>${TICON[troopCat(m.tt)] || ''} ${fmtN(trAt(m.tr, t))} / ${fmtN(m.mx)}${m.rg ? ` · 🔥 ${Math.round(rageAt(m, t))} %` : ''}${(() => { const D_ = [...new Set(dbAt(m, t).map((x) => dbLbl(x[0], x[1])))]; return D_.length ? `<br><span style="color:#fca5a5">▼ ${D_.slice(0, 4).map(esc).join('<br>▼ ')}${D_.length > 4 ? ' +' + (D_.length - 4) : ''}</span>` : ''; })()}`; }
      if (h.ry != null) { const y = ryInfo()[h.ry]; return `<b style="color:${col(y.a).l}">🔺 ${esc(plName(y.p))}</b> → ${esc(ryGoal(y.r))}<br>${ryWait(y, t)} · ${y.mem.filter((q) => q.t == null || q.t <= t).length} ${de ? 'dabei' : 'in'}`; }
      if (h.b != null) { const b = R.bd[h.b], o = ownerAt(h.b, t); return `<b>${esc(bldName(b[0]))}</b>${BLD[b[0]] && BLD[b[0]][2] ? ' +' + BLD[b[0]][2] + '/m' : ''}<br>${o >= 0 ? esc(R.al[o].tag) : (de ? 'neutral' : 'neutral')} · ${de ? 'Garnison' : 'garrison'} ${garAt(h.b, t)}`; }
      if (h.tp) { const e = h.tp, mk = S.marks.tp[e[2] + '_' + e[0]]; return `🌀 <b>${esc(plName(e[2]))}</b> ${mmss((clockEnd - e[0]) / 10)}${mk === 1 ? ' ✅' : mk === 0 ? ' ❌' : ''}`; }
      if (h.city != null) { const L_ = tpsBy[h.city].filter((e) => e[0] <= t), e = L_[L_.length - 1]; return `🏠 <b style="color:${col(plTeam(h.city)).l}">${esc(plName(h.city))}</b>${e ? `<br>🌀 ${de ? 'teleportiert' : 'teleported'} ${mmss((clockEnd - e[0]) / 10)} <span style="color:#94a3b8">(${de ? 'Spielzeit' : 'time'} ${mmss(e[0] / 10)})</span>` : `<br><span style="color:#94a3b8">${de ? 'noch nicht teleportiert' : 'not teleported yet'}</span>`}`; }
      if (h.rs != null) { const w = WAV.filter((q) => q.t <= S.t + 100 && S.t <= q.t + 600).map((q) => q.blk.find((z) => z[0] === h.rs)).find(Boolean), nx = R.rs.findIndex((q, i) => RSI[i] === h.rs && q[3] > S.t); return `🌾 ${de ? 'Platz für Ressource Stufe' : 'Spot for resource level'} ${RSPOTS[h.rs][2]}<br><span style="color:#94a3b8">${nx >= 0 ? `${de ? 'gerade leer, kommt um' : 'empty now, spawns at'} ${mmss((clockEnd - R.rs[nx][3]) / 10)}` : (de ? 'gerade leer, kommt in diesem Match nicht mehr' : 'empty now, does not spawn again in this match')}</span>${w ? `<br><span style="color:#fca5a5">✕ ${de ? 'blockiert durch' : 'blocked by'} ${esc(plName(w[1].p))}</span>` : ''}`; }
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
    const miniGo = (px, py) => { const gx = x0 + (px - S._mini[0]) / S._mini[2] * W0, gy = y1 - (py - S._mini[1]) / S._mini[3] * H0; S.dir = false; S.follow = null; S.view.x += cxM() - X(gx); S.view.y += chh / 2 - Y(gy); fitView(); press(); draw(0); };
    ['touchstart', 'touchmove'].forEach((n) => cv.addEventListener(n, (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }));
    cv.addEventListener('pointerdown', (e) => {
      const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      S.go = null;
      if (S.edit) { const q = panAt(px, py); if (q) { const [p, z] = q; if (z === 'x') { for (const k of PKEY[p.id] || [p.id]) O[k] = false; saveO(); press(); draw(0); return; } drag = { pan: p.id, z, x: px, y: py, px: p.x, py: p.y, w: p.w, h: p.h, s: (POS()[p.id] || [0, 0, 1])[2] || 1, moved: true }; return; } }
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
      if (drag && drag.pan) { const d = drag; if (d.z === 'mv') setPos(d.pan, d.px + px - d.x, d.py + py - d.y, d.s, d.w, d.h); else { const f = Math.max(0.3, Math.max((d.w + px - d.x) / d.w, (d.h + py - d.y) / d.h)), s = Math.max(0.5, Math.min(2.5, d.s * f)), q = s / d.s; setPos(d.pan, d.px, d.py, s, Math.min(cw - 12, d.w * q), Math.min(chh - 12, d.h * q)); } draw(0); return; }
      if (drag && drag.mini) { if (S._mini) miniGo(px, py); return; }
      if (drag && e.pointerType === 'touch' && S.view.k <= 1.01 && !S.kino) return;   // Handy ohne Zoom: Seite normal scrollen
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; if (drag.moved) { if (S.follow || S.dir) { S.follow = null; S.dir = false; press(); } S.view.x = drag.vx + dx; S.view.y = drag.vy + dy; fitView(); draw(0); tip.classList.add('hidden'); return; } }
      if (S.edit) { const q = panAt(px, py); cv.style.cursor = q ? (q[1] === 'x' ? 'pointer' : q[1] === 'sz' ? 'nwse-resize' : 'move') : ''; tip.classList.add('hidden'); return; }
      const ho = e.pointerType === 'touch' ? null : hitOv(px, py), hn = ho && ho.n || null; if (hn !== (S.hov || null)) { S.hov = hn; if (!S.play) draw(0); } cv.style.cursor = ho ? 'pointer' : '';
      const h = ho ? null : hitAt(px, py), hc = h && h.city != null ? h.city : null; if (hc !== (S.hovC == null ? null : S.hovC)) { S.hovC = hc; if (!S.play) draw(0); } const tx = ho ? ho.tip : h ? tipText(h) : ''; if (!tx) { tip.classList.add('hidden'); return; }
      tip.innerHTML = tx; tip.classList.remove('hidden'); tip.style.left = Math.min(r.width - 180, px + 14) + 'px'; tip.style.top = Math.max(4, py - 10) + 'px';
    });
    cv.addEventListener('pointerleave', () => { tip.classList.add('hidden'); S.hov = null; if (S.hovC != null) { S.hovC = null; if (!S.play) draw(0); } });
    cv.addEventListener('pointerup', (e) => {
      ptEnd(e); const d = drag; drag = null; if (d && d.pan) { saveO(); draw(0); return; } if (!d || d.moved || S.edit) return;
      { const r0 = cv.getBoundingClientRect(), ho = hitOv(e.clientX - r0.left, e.clientY - r0.top); if (ho) { $('[data-alv-pop]').classList.add('hidden'); tip.classList.add('hidden'); ho.f(); return; } }
      const r = cv.getBoundingClientRect(), h = hitAt(e.clientX - r.left, e.clientY - r.top);
      const pop = $('[data-alv-pop]'); pop.classList.add('hidden');
      if (h && h.city != null) { const L_ = tpsBy[h.city].filter((x) => x[0] <= S.t), ev = L_[L_.length - 1]; S.sel = ev ? { tp: ev } : null; pop.innerHTML = popHtml(h.city, ev); pop.classList.remove('hidden'); pop.style.left = Math.min(r.width - 250, e.clientX - r.left + 12) + 'px'; pop.style.top = Math.max(4, Math.min(r.height - 140, e.clientY - r.top - 20)) + 'px'; S.lastSel = '#'; if (ev) flashAt(ev[5], ev[6]); draw(0); detCtl(); return; }
      const o_ = S.sel, same = h && o_ && (h.m ? h.m === o_.m : h.b != null ? h.b === o_.b : h.ry != null ? h.ry === o_.ry : false);
      S.sel = h && !same && !(h.r != null) && !(h.rs != null) ? h : null; S.lastSel = '#'; if (same && S.follow && S.follow !== 'ark') { S.follow = null; press(); }
      draw(0); detCtl();
    });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault(); S.go = null; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (S.edit) { const q = panAt(px, py); if (q) { const p = q[0], s0 = (POS()[p.id] || [0, 0, 1])[2] || 1, s = Math.max(0.5, Math.min(2.5, s0 * (e.deltaY < 0 ? 1.08 : 1 / 1.08))), f = s / s0; setPos(p.id, p.x, p.y, s, p.w * f, p.h * f); saveO(); draw(0); return; } }
      if (S.dir) { S.dir = false; press(); } zoomAt(px, py, S.view.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); draw(0);
    }, { passive: false });
    cv.addEventListener('dblclick', () => { S.follow = null; S.dir = false; press(); S.view = { k: 1, x: 0, y: 0 }; fit(); draw(0); });
    // Zeitleiste: Klick auf Marke springt dorthin, sonst an die Stelle; Info beim Drüberfahren
    const tip2 = $('[data-alv-tip2]');
    const markAt = (px, py) => { let best = null, bd = 9; for (const m of MARKS) { if (m._x == null) continue; const d = Math.hypot(m._x - px, m._y - py); if (d < bd) { bd = d; best = m; } } return best; };
    sp.addEventListener('pointerdown', (e) => { const r = sp.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; const m = markAt(px, py); if (m) { seek(Math.max(0, m.t - (m.sk != null ? 0 : 30))); if (m.x != null) flashAt(m.x, m.y); } else seek(((px - TL0) / (r.width - TL0 - 10)) * dur); });
    sp.addEventListener('pointermove', (e) => { const r = sp.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, m = markAt(px, py), tt = (px - TL0) / (r.width - TL0 - 10) * dur; if (tt < 0 || tt > dur) { tip2.classList.add('hidden'); S.hx = null; drawSpark(); return; } const s = scoreAt(m ? m.t : tt), d = s[0] - s[1]; S.hx = px; drawSpark();
      tip2.innerHTML = `${m ? `${m.ic} <b>${esc(m.tx)}</b><br>` : ''}<b>${mmss((clockEnd - (m ? m.t : tt)) / 10)}</b> · <span style="color:${COL[0].l}">${esc((R.al[0] || {}).tag)} ${fmtN(s[0])}</span> · <span style="color:${COL[1].l}">${esc((R.al[1] || {}).tag)} ${fmtN(s[1])}</span>${d ? `<br><span style="color:#94a3b8">${de ? 'Vorsprung' : 'Lead'} ${esc((R.al[d > 0 ? 0 : 1] || {}).tag)} +${fmtN(Math.abs(d))}</span>` : ''}`; tip2.classList.remove('hidden'); tip2.style.left = (px > r.width - 250 ? Math.max(0, px - 230) : px + 12) + 'px'; tip2.style.top = '20px'; });
    sp.addEventListener('pointerleave', () => { tip2.classList.add('hidden'); S.hx = null; drawSpark(); });

    wideCss(); const ro = new ResizeObserver(() => { fit(); draw(0); }); ro.observe(cv); if (!OV) ro.observe(sp);
    if (!OV) document.addEventListener('fullscreenchange', () => { if (S.kino && !document.fullscreenElement && S.fsOn) { endFilm(); kino(false); } S.fsOn = document.fullscreenElement === host; setTimeout(() => { fit(); draw(0); }, 60); });
    // Start
    S.t = Math.max(0, Math.min(dur, (R.m.length ? R.m[0].s : 0) - 50));
    NOTES = buildNotes(); if (OV) fit(); else { if (UI.m) menu(true); press(); slotM(); stats(); detCtl(); setTimeout(() => { fit(); draw(0); det(true); }, 0); }
    setTimeout(() => { if (!OV && !host.isConnected && !O.idle) return; calcIdle(); NOTES = buildNotes(); }, 700);
    if (OV) return { R, dur, clockEnd, panes: () => S._pan || [], free: () => ro.disconnect(), edit: (on) => { S.edit = !!on; cv.style.touchAction = on ? 'none' : ''; draw(0); }, griff: (x, y) => { const q = panAt(x, y); return q ? [q[0].id, q[1]] : null; },
      set: (t, spd) => { S.t = Math.max(0, Math.min(dur, t)); S.spd = spd || 1; }, draw: drawOv, lebhaft: () => !!S._leb, opts: (o) => { Object.assign(O, o); PANE.clear(); draw(0); }, clock: rest };
    return { id: CTX.id || '', sec: () => Math.round(S.t / 10), clock: () => mmss((clockEnd - S.t) / 10), secOf: (c) => { const q = /^(\d{1,2}):(\d{2})$/.exec(c); return q ? Math.round(clockEnd / 10) - (+q[1] * 60 + +q[2]) : null; }, title: () => `${(R.al[0] || {}).tag || '?'} vs ${(R.al[1] || {}).tag || '?'}`, glideTo: (x, y) => glide(x, y), center: () => [Math.round(WX_(cxM())), Math.round(WY_(chh / 2))], el: host, stop: () => { if (S.off) S.off(); if (S.film) S.film = null; stopRec(); hush(); S.play = false; if (S.kino) kino(false); press(); }, focusPlayer: (n) => { const i = nameIdx.has(n) ? nameIdx.get(n) : R.pl.findIndex((p) => norm(p[1]) && norm(p[1]) === norm(n)); if (i < 0) return false; S.pl = i; S.cardP = i; O.focus = true; S.tabStat = 'card'; statKey = ''; press(); stats(); draw(0); return true; }, redraw: () => { fit(); draw(0); }, seekSec: (s) => { seek(Math.max(0, Math.min(dur, s * 10))); }, setMarks: (m) => { S.marks = Object.assign({ tp: {} }, m || {}); ticker(true); draw(0); } };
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
      if (P.ctx.lead && data.fin && !(r.meta && r.meta.fp && 'rt' in r.meta && r.meta.mv === 2)) { const mt = Object.assign({}, r.meta, metaOf(data)); sb.from(TABLE).update({ meta: mt }).eq('id', r.id).then((q) => { if (!q.error) r.meta = mt; }); }
      P.busy = '';
      if (data.v < 7 && data.v >= 5) P.err = L('Tipp: Lade dieses Replay einmal neu hoch, dann siehst du die Debuffs mit genauen Prozentwerten.', 'Tip: upload this replay once more to see debuffs with exact values.'); if (data.v < 5) P.err = L('Hinweis: Dieses Replay wurde mit einer älteren Version gespeichert – für Energie, Skill-Treffer, Wut, Buffs, Schadensarten und Effektivität einmal neu hochladen.', 'Note: this replay was saved with an older version – upload it again for energy, skill hits, rage, buffs, damage types and effectiveness.');
      if (tSec != null) setTimeout(() => P.view && P.view.seekSec(+tSec), 50);
      if (plName_) setTimeout(() => P.view && P.view.focusPlayer(plName_), 80);
    } catch (e) { if (P.open !== id) return; P.busy = ''; P.err = (e && e.message) || String(e); P.open = ''; }
    paint();
  }
  async function delReplay(id) {
    const r = (P.list || []).find((x) => x.id === id); if (!r) return;
    if (!await DLG.confirm(L('Auch Highlights und Markierungen dieses Replays sind danach weg.', 'Highlights and marks of this replay are gone too.'), { title: L(`Replay „${r.title}“ löschen?`, `Delete replay “${r.title}”?`), ok: L('Löschen', 'Delete'), cancel: L('Behalten', 'Keep'), danger: true })) return;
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
    const b = e.target.closest('[data-alp-open],[data-alp-del],[data-alp-back],[data-alp-up],[data-alp-reload],[data-alp-ts],[data-alp-more],[data-alp-rtv],[data-alp-rtfill]'); if (!b) return;
    if (b.dataset.alpRtv) { P.rtV = b.dataset.alpRtv; paint(); return; }
    if (b.dataset.alpTs) { const [id, k, d] = b.dataset.alpTs.split('|'), q = (P.so_ || {})[id] || [null, 1]; (P.ts = P.ts || {})[id] = q[0] === k ? [k, -q[1]] : [k, +d]; paint(); return; }
    if (b.dataset.alpMore) { (P.more = P.more || {})[b.dataset.alpMore] = !P.more[b.dataset.alpMore]; paint(); return; }
    if (b.hasAttribute('data-alp-rtfill')) { fillRt(); return; }
    if (b.dataset.alpOpen) openReplay(b.dataset.alpOpen);
    else if (b.dataset.alpDel) delReplay(b.dataset.alpDel);
    else if (b.hasAttribute('data-alp-back')) { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; P.err = ''; P.busy = ''; paint(); }
    else if (b.hasAttribute('data-alp-up')) pickDir();
    else if (b.hasAttribute('data-alp-reload')) loadList();
  }
  function onChange(e) { if (e.target.matches('[data-alp-file]')) uploadFiles(e.target.files); }
  // ---- Über alle Matches: nur eigene Spieler. Eigenes Team = Kingdom der Seite; Replays ohne eigenes Team zählen hier nicht.
  function ownAi(r) {
    const is = (a) => +a.kd + 1000 === +P.kd || +a.kd === +P.kd, al = (r.meta && r.meta.al) || [], i = al.findIndex(is); if (i >= 0) return i;
    if (P.ownL !== P.list) { P.ownL = P.list; P.ownT = new Set(); for (const x of P.list || []) for (const a of (x.meta && x.meta.al) || []) if (is(a)) P.ownT.add(a.tag); } return al.findIndex((a) => P.ownT.has(a.tag));
  }
  const ownL = (k) => (P.list || []).filter((r) => r.meta && Array.isArray(r.meta[k]) && r.meta[k].length && (k !== 'mo' || r.meta.mv === 2) && ownAi(r) >= 0);
  // sortierbare Tabelle der Übersicht: Spalten [Schlüssel, Titel, Anzeige, Richtung, Erklärung]; erst die ersten Zeilen, Rest per Knopf
  function ptbl(id, cols, rows, so) {
    const de = !EN(), [k, d] = (P.ts || {})[id] || so, n = 15, op = !!(P.more || {})[id], all = rows.length; (P.so_ = P.so_ || {})[id] = [k, d];
    rows = rows.slice().sort((a, b) => (a.low ? 1 : 0) - (b.low ? 1 : 0) || (a[k] == null ? 1 : 0) - (b[k] == null ? 1 : 0) || (typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : (a[k] || 0) - (b[k] || 0)) * d); if (all > n + 3 && !op) rows = rows.slice(0, n);
    return `<div class="overflow-x-auto mt-2 ${op && all > 25 ? 'max-h-[28rem] overflow-y-auto' : ''}"><table class="w-full text-xs"><thead><tr class="text-slate-400">${cols.map(([c, l, , s, ti]) => `<th class="text-left px-1.5 py-1 whitespace-nowrap font-medium" ${ti ? `title="${esc(ti)}"` : ''}><button type="button" data-alp-ts="${id}|${c}|${s || -1}" class="${k === c ? 'text-gold-300' : 'hover:text-gold-300'}">${l}${k === c ? (d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>${rows.map((q) => `<tr class="border-t border-ink-800" ${q.low ? `style="opacity:.55" title="${de ? 'wenig Daten' : 'little data'}"` : ''}>${cols.map(([, , f], j) => `<td class="px-1.5 py-1 whitespace-nowrap ${j ? 'tabular-nums' : 'font-semibold'}" translate="no">${f(q)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${all > n + 3 ? `<button type="button" data-alp-more="${id}" class="alv-more">${op ? (de ? 'Weniger zeigen' : 'Show less') : (de ? `Alle ${all} zeigen` : `Show all ${all}`)}</button>` : ''}`;
  }
  const pbox = (id, ti, n, b, info) => { const de = !EN(); return `<details class="panel rounded-2xl p-3" data-alp-sec="${id}" ${(P.sec && id in P.sec ? P.sec[id] : id === 'all') ? 'open' : ''}><summary class="cursor-pointer font-display text-lg text-gold-300">${ti} <span class="text-xs text-slate-400 font-sans">(${n} ${de ? 'eigene Matches' : 'own matches'})</span></summary>${b}${info ? `<div class="text-[11px] text-slate-500 mt-1.5">${info}</div>` : ''}</details>`; };
  const n1_ = (v) => (v == null ? '–' : v.toFixed(1).replace('.', EN() ? '.' : ',')), pc_ = (v) => (v == null ? '–' : Math.round(v * 100) + ' %'), sS_ = (v) => (v == null ? '–' : v >= 60 ? mmss(v) : Math.round(v) + ' s');
  // 📊 Alle Matches: Werte je Spieler
  function season(de) {
    const L_ = ownL('fp'); if (!L_.length) return (P.list || []).length ? `<div class="text-[11px] text-slate-500 px-1">${de ? 'Ranglisten über alle Matches erscheinen, sobald ein Match mit eurem eigenen Team gespeichert ist.' : 'Rankings across matches appear once a match with your own team is stored.'}</div>` : ''; const M_ = new Map();
    for (const r of L_) { const own = ownAi(r); for (const x of r.meta.fp) { if (x[1] !== own) continue; const k = x[8] || x[0], q = M_.get(k) || { n: 0, nm: x[0], P: 0, K: 0, S: 0, T: 0, g: 0, a: 0 }; q.n++; q.nm = x[0]; q.P += x[2]; q.K += x[3]; q.S += x[4]; q.T += x[5]; q.g += x[6]; q.a += x[7]; M_.set(k, q); } }
    const rows = [...M_.values()].map((q) => Object.assign(q, { p: q.P / q.n, k: q.K / q.n, s: q.S / q.n, t: q.S ? q.K / q.S : 0, tp: q.T / q.n }));
    return pbox('all', '📊 ' + (de ? 'Alle Matches zusammen' : 'All matches combined'), L_.length, ptbl('all', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['n', 'Matches', (q) => q.n, -1], ['p', de ? 'Ø Punkte' : 'Avg points', (q) => fmtN(q.p), -1], ['k', de ? 'Ø Kills' : 'Avg kills', (q) => fmtK(q.k), -1], ['s', de ? 'Ø Schwerverw.' : 'Avg wounded', (q) => fmtK(q.s), -1], ['t', 'Trade', (q) => `<span class="${q.t >= 1 ? 'text-emerald-300' : 'text-red-300'}">${q.t.toFixed(2).replace('.', de ? ',' : '.')}</span>`, -1], ['tp', 'Ø TP', (q) => n1_(q.tp), -1], ['g', de ? 'Gesammelt' : 'Gathered', (q) => fmtN(q.g), -1], ['a', de ? 'Arche' : 'Ark', (q) => q.a || '–', -1]], rows, ['k', -1]), de ? 'Echte Endwerte aus dem Spiel, nur Spieler aus eurem Kingdom. Fehlt ein Match? Als Ark-Leader einmal öffnen, dann wird es ergänzt.' : 'Final numbers from the game, only players of your kingdom. Match missing? Open it once as Ark leader to add it.');
  }
  const noRt = () => (P.list || []).filter((r) => !(r.meta && 'rt' in r.meta && r.meta.mv === 2));
  const fillB = (de) => { const miss = noRt(); return !miss.length ? '' : P.ctx.lead ? `<button type="button" data-alp-rtfill ${P.busy ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border border-gold-500/60 text-gold-300 hover:bg-gold-500/10 text-xs">${de ? `Fehlende Replays einrechnen (${miss.length})` : `Add missing replays (${miss.length})`}</button>` : `<span class="text-xs text-slate-400">${de ? `${miss.length} Replays fehlen noch, der Ark-Leader kann sie hier einrechnen.` : `${miss.length} replays are missing, the Ark leader can add them here.`}</span>`; };
  // ⏱ Marsch-Pausen und 5 / 4 Märsche draußen
  function seasonMo(de) {
    const L_ = ownL('mo'), fb = fillB(de); if (!L_.length && !fb) return ''; const M_ = new Map();
    for (const r of L_) { const own = ownAi(r); for (const x of r.meta.mo) { if (x[2] !== own) continue; const q = M_.get(x[0]) || { nr: 0, n: 0, S: [0, 0, 0], N: [0, 0, 0], X: 0, c: [0, 0, 0] }; q.nm = x[1]; q.nr++; q.n += x[4]; [[3, 4], [5, 6], [7, 8]].forEach(([a, b], i) => { if (x[a] != null) { q.S[i] += x[a] * x[b]; q.N[i] += x[b]; } }); q.X += x[9]; q.c[0] += x[10]; q.c[1] += x[11]; q.c[2] += x[12]; M_.set(x[0], q); } }
    const rows = [...M_.values()].map((q) => { const s = q.c[0] + q.c[1] + q.c[2] || 1, a = (i) => (q.N[i] ? q.S[i] / q.N[i] : null); return Object.assign(q, { m: a(0), d: a(1), h: a(2), x: q.X / q.nr, c5: q.c[0] / s, c4: q.c[1] / s, c3: q.c[2] / s, t5: q.c[0] / q.nr, t4: q.c[1] / q.nr, low: q.n < 10 }); });
    return pbox('mo', '⏱ ' + (de ? 'Marsch-Pausen und Märsche draußen' : 'March breaks and marches out'), L_.length, (fb ? `<div class="mt-2">${fb}</div>` : '') + (rows.length ? ptbl('mo', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['nr', 'Matches', (q) => q.nr, -1], ['m', de ? 'typische Pause' : 'typical break', (q) => `<b class="text-white">${sS_(q.m)}</b>`, 1], ['d', de ? 'nach Niederlage' : 'after defeat', (q) => sS_(q.d), 1], ['h', de ? 'normal heim' : 'normal return', (q) => sS_(q.h), 1], ['x', de ? 'über 1 Min. je Match' : 'over 1 min per match', (q) => n1_(q.x), 1], ['c5', de ? '5 Märsche draußen' : '5 marches out', (q) => `<b>${pc_(q.c5)}</b> <span class="text-slate-500">${mmss(q.t5)}</span>`, -1, de ? 'Anteil am Match und Zeit je Match' : 'share of the match and time per match'], ['c4', de ? '4 Märsche' : '4 marches', (q) => `${pc_(q.c4)} <span class="text-slate-500">${mmss(q.t4)}</span>`, -1], ['c3', de ? 'weniger' : 'fewer', (q) => pc_(q.c3), 1]], rows, ['m', 1]) : `<div class="text-xs text-slate-400 mt-2">${de ? 'Noch keine Werte gespeichert.' : 'No values stored yet.'}</div>`), de ? 'Pause = wie lange ein Marsch-Platz zu Hause frei bleibt, bis der nächste losgeht. Als „draußen“ zählt alles: Feld, Rückweg, Sammeln, Garnison und Rally.' : 'Break = how long a march slot stays free at home until the next one leaves. Everything counts as “out”: field, way back, gathering, garrison and rally.');
  }
  // 🔥 Wut-Tempo: je Kommandanten-Paar oder je Spieler
  function seasonRt(de) {
    const L_ = ownL('rt'); if (!L_.length) return ''; const V = P.rtV || 'pl', M_ = new Map(), nS = (v) => (v == null ? '–' : n1_(v) + ' s');
    for (const r of L_) { const own = ownAi(r); for (const x of r.meta.rt) { if (x[2] !== own) continue; const k = V === 'pl' ? x[0] : x[3] + '|' + x[4]; let q = M_.get(k); if (!q) { q = { nm: V === 'pl' ? x[1] : heroName(x[3]) + (x[4] ? ' + ' + heroName(x[4]) : ''), F: 0, nf: 0, C: 0, nc: 0, P: new Set(), R: new Set(), H: new Map() }; M_.set(k, q); } if (V === 'pl') q.nm = x[1]; if (x[5] != null) { q.F += x[5] * x[6]; q.nf += x[6]; } if (x[7] != null) { q.C += x[7] * x[8]; q.nc += x[8]; } q.P.add(x[0]); q.R.add(r.id); q.H.set(x[3] + '|' + x[4], (q.H.get(x[3] + '|' + x[4]) || 0) + x[8]); } }
    const rows = [...M_.values()].map((q) => { q.f = q.nf ? q.F / q.nf : null; q.c = q.nc ? q.C / q.nc : null; q.s = per60(q.f, q.c); q.np = q.P.size; q.nr = q.R.size; const h = [...q.H.entries()].sort((a, b) => b[1] - a[1])[0][0].split('|').map(Number); q.hx = heroName(h[0]) + (h[1] ? ' + ' + heroName(h[1]) : ''); q.low = q.nc < 40; return q; });
    return pbox('rt', '🔥 ' + (de ? 'Wut-Tempo' : 'Rage speed'), L_.length, `<div class="mt-2 text-xs"><span class="inline-flex rounded-lg border border-ink-600 overflow-hidden">${[['pl', de ? 'Spieler' : 'Players'], ['pair', de ? 'Kommandanten-Paare' : 'Commander pairs']].map(([v, l]) => `<button type="button" data-alp-rtv="${v}" aria-pressed="${v === V}" class="px-2.5 py-1 ${v === V ? 'bg-gold-500 text-ink-950 font-semibold' : 'text-slate-300'}">${l}</button>`).join('')}</span></div>${ptbl('rt' + V, [['nm', V === 'pl' ? (de ? 'Spieler' : 'Player') : (de ? 'Kommandanten' : 'Commanders'), (q) => esc(q.nm), 1], ['f', de ? '0 → 1. Skill' : '0 → 1st skill', (q) => nS(q.f), 1], ['c', de ? 'danach alle' : 'then every', (q) => `<b class="text-white">${nS(q.c)}</b>`, 1], ['s', 'Skills in 60 s', (q) => (q.s == null ? '–' : q.s), -1], ['nc', de ? 'Messungen' : 'Measured', (q) => fmtN(q.nc), -1], V === 'pl' ? ['hx', de ? 'vor allem mit' : 'mostly with', (q) => esc(q.hx), 1] : ['np', de ? 'Spieler' : 'Players', (q) => q.np, -1], ['nr', 'Matches', (q) => q.nr, -1]], rows, ['c', 1])}`, de ? '„Danach alle“ = Zeit von Skill zu Skill im Dauerkampf. Blasse Zeilen = unter 40 Messungen, sie stehen deshalb unten. Rallys zählen nicht mit.' : '“Then every” = time from skill to skill in non-stop fighting. Pale rows = under 40 measurements, therefore listed last. Rallies are left out.');
  }
  async function fillRt() {   // ältere Replays nachrechnen: laden, Werte bilden, nur die Übersicht speichern
    const L_ = noRt(), sb = P.ctx.db, kd = P.kd; let n = 0, bad = 0; if (!L_.length || P.busy) return; P.sec = Object.assign({}, P.sec, { rt: true });
    for (const r of L_) { P.busy = L(`⏳ Rechne Replay ${++n} von ${L_.length} …`, `⏳ Working on replay ${n} of ${L_.length} …`); if (n === 1) paint(); else paintBusy(); if (P.kd !== kd || P.open) break;
      try { const d = await sb.storage.from(BUCKET).download(pathOf(kd, r.match_id)); if (d.error) throw d.error; const data = await gunzip(d.data); const mt = Object.assign({}, r.meta, metaOf(data)); const q = await sb.from(TABLE).update({ meta: mt }).eq('id', r.id).select('id'); if (q.error) throw q.error; if (!q.data || !q.data.length) throw new Error('rls'); r.meta = mt; } catch (e) { bad++; } await new Promise((f) => setTimeout(f, 20)); }
    P.busy = ''; if (P.kd !== kd || P.open) return; if (bad) P.err = L(`${bad} Replays konnten nicht eingerechnet werden. Bitte noch einmal versuchen.`, `${bad} replays could not be added. Please try again.`); paint();
  }
  // Übersichts-Werte eines geladenen Replays; ältere Wut-Kurven werden dafür einmal bereinigt
  const metaOf = (d) => { if ((d.v || 0) < 6 && !d._rf) { d._rf = 1; d.m.forEach(rageFix); } return Object.assign(d.fin ? { fp: fpOf(d) } : {}, mx6(d)); };
  // 🏆 Effektivität, 🎖 Leadership (alle Matches je Spieler zusammengefasst) und 🔋 Energie
  function season6(de) {
    const L_ = ownL('fx'); if (!L_.length) return ''; const PF = new Map(), LD = new Map(), SK = new Map();
    for (const r of L_) { const own = ownAi(r);
      for (const x of r.meta.fx) { if (x[2] !== own) continue; const q = PF.get(x[0]) || { m: 0, c: 0, v: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0] }; q.nm = x[1]; q.m++; q.c += x[3]; [4, 5, 6, 7, 8].forEach((i, j) => { if (x[i] != null) { q.v[j] += x[i] * x[3]; q.n[j] += x[3]; } }); PF.set(x[0], q); }
      for (const x of r.meta.ld || []) { if (x[2] !== own) continue; const s = ska(x[3]), I = SKI[s]; if (!I || s === 53) continue; const q = LD.get(x[0]) || { n: 0, R: new Set(), S: new Map() }; q.nm = x[1]; q.n++; q.R.add(r.id); const z = q.S.get(s) || { n: 0, h: 0, b: 0 }; z.n++; z.h += x[4]; z.b = Math.max(z.b, x[4]); q.S.set(s, z); LD.set(x[0], q); if (['own', 'foe', 'near', 'any'].includes(I[4])) SK.set(s, (SK.get(s) || 0) + 1); } }
    const av = (q, j) => (q.n[j] ? q.v[j] / q.n[j] : null), pf = [...PF.values()].filter((q) => q.c >= 30 && av(q, 4) != null).map((q) => Object.assign(q, { all: av(q, 4), aoe: av(q, 0), use: av(q, 1), act: av(q, 2), tr: av(q, 3) }));
    const sk = [...SK.keys()].sort((a, b) => SK.get(b) - SK.get(a)), ld = [...LD.values()].map((q) => { const o = { nm: q.nm, n: q.n, nr: q.R.size, S: q.S, q: null }; let a = 0, b = 0; for (const [s, z] of q.S) { o['s' + s] = z.h / z.n; if (SKI[s][4] === 'own') { a += z.h; b += z.n * 30; } } o.q = b ? a / b : null; o.team = [...q.S.entries()].filter(([s]) => !SK.has(s)).reduce((z, x) => z + x[1].n, 0); return o; });
    const en = L_.filter((r) => (r.meta.em || []).some(Boolean)), sum = [0, 1].map(() => ({ n: 0, v: [0, 0, 0, 0, 0], sc: 0 })); for (const r of en) { const o = ownAi(r); [o, 1 - o].forEach((a, i) => { const x = r.meta.em[a]; if (!x) return; sum[i].n++; sum[i].sc += (r.meta.score || [])[a] || 0; x.forEach((v, j) => { sum[i].v[j] += v; }); }); }
    const enR = (l, c, sc, x, top) => `<tr class="${top ? 'border-t border-ink-700' : ''}"><td class="px-1.5 py-1 text-slate-400 whitespace-nowrap">${l[0]}</td><td class="px-1.5 font-semibold" style="color:${c}">${l[1]}</td><td class="px-1.5 tabular-nums">${fmtN(sc)}</td>${x ? [fmtN(x[3]), `<span class="${x[0] >= 40 ? 'text-red-300' : ''}">≈ ${fmtN(x[0])}</span>`, mmss(x[4]), d1_(x[2]) + '×', mmss(x[1])].map((v) => `<td class="px-1.5 tabular-nums whitespace-nowrap">${v}</td>`).join('') : '<td colspan="5" class="px-1.5 text-slate-500">–</td>'}</tr>`, d1_ = (v) => (Number.isInteger(v) ? v : n1_(v));
    return pbox('pf', '🏆 ' + (de ? 'Effektivität' : 'Effectiveness'), L_.length, ptbl('pf', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['all', de ? 'Effektivität' : 'Effectiveness', (q) => `<b class="text-gold-300">${pc_(q.all)}</b>`, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', (q) => pc_(q.aoe), -1], ['use', de ? 'Wut-Nutzung' : 'Rage use', (q) => pc_(q.use), -1], ['act', de ? 'Aktivität' : 'Activity', (q) => pc_(q.act), -1], ['tr', de ? 'Kampf-Tausch' : 'Exchange', (q) => pc_(q.tr), -1], ['c', 'Skills', (q) => fmtN(q.c), -1], ['m', 'Matches', (q) => q.m, -1]], pf, ['all', -1]))
      + (ld.length ? pbox('ld', '🎖 ' + (de ? 'Leadership-Rangliste' : 'Leadership ranking'), L_.length, ptbl('ld', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['q', de ? 'Trefferquote' : 'Hit rate', (q) => `<b class="text-gold-300">${pc_(q.q)}</b>`, -1, de ? 'eigene Märsche in To The Death!, Master Strategy von höchstens 30' : 'own marches in To The Death!, Master Strategy out of 30'], ['n', de ? 'Einsätze' : 'Uses', (q) => q.n, -1], ['nr', 'Matches', (q) => q.nr, -1], ...sk.map((s) => ['s' + s, esc(skillName(s)), (q) => { const z = q.S.get(s); return z ? `<b>${n1_(z.h / z.n)}</b>${SKI[s][4] === 'own' ? '/30' : ''} <span class="text-slate-500">${z.n}× · ${de ? 'beste' : 'best'} ${z.b}</span>` : '–'; }, -1]), ['team', de ? 'Team-Skills' : 'Team skills', (q) => (q.team ? q.team + '×' : '–'), -1, de ? 'Energetic, Nomarch, Time Warp, Stocking Up, Total Vision' : 'Energetic, Nomarch, Time Warp, Stocking Up, Total Vision']], ld, ['n', -1]), de ? 'Alle Matches je Spieler zusammengefasst. Je Skill: Ø getroffene Märsche, wie oft eingesetzt und der beste Einsatz.' : 'All matches combined per player. Per skill: average marches hit, number of uses and the best use.') : '')
      + (en.length ? pbox('en', '🔋 ' + (de ? 'Energie' : 'Energy'), en.length, `<div class="overflow-x-auto mt-2"><table class="w-full text-xs"><thead><tr class="text-slate-400">${(de ? ['Match', 'Team', 'Punkte', 'ausgegeben', 'verschenkt', 'Leiste voll', 'Energetic', 'Aufhol-Bonus'] : ['Match', 'Team', 'Score', 'spent', 'wasted', 'bar full', 'Energetic', 'catch-up bonus']).map((x) => `<th class="text-left px-1.5 py-1 font-medium">${x}</th>`).join('')}</tr></thead><tbody>${[0, 1].map((i) => (sum[i].n ? enR([i ? '' : `<b class="text-slate-200">${de ? 'Schnitt aller Matches' : 'Average of all matches'}</b>`, i ? (de ? 'Gegner' : 'Enemies') : (de ? 'Wir' : 'Us')], i ? '#94a3b8' : '#fde68a', sum[i].sc / sum[i].n, sum[i].v.map((v) => v / sum[i].n), !i) : '')).join('')}${en.map((r) => { const o = ownAi(r); return [o, 1 - o].map((a, i) => enR([i ? '' : esc(r.title), esc(((r.meta.al || [])[a] || {}).tag || '')], i ? '#94a3b8' : '#fde68a', (r.meta.score || [])[a], r.meta.em[a], !i)).join(''); }).join('')}</tbody></table></div>`) : '');
  }
  function paintBusy() { const b = P.host.querySelector('[data-alp-busy]'); if (b) b.textContent = P.busy; else paint(); }
  function paint() {
    injectCss();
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
          <div class="flex gap-1.5"><button type="button" data-alp-open="${esc(r.id)}" class="flex-1 px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold">▶ ${de ? 'Ansehen' : 'Watch'}</button>${lead ? `<button type="button" data-alp-del="${esc(r.id)}" class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-400 hover:text-red-300" aria-label="${de ? 'Löschen' : 'Delete'}">🗑</button>` : ''}</div></div>`; }).join('')}</div>` + season(de) + seasonMo(de) + season6(de) + seasonRt(de);
    }
    const keep = P.view && P.view.el;
    if (keep && keep.parentNode === P.host) keep.remove();
    P.host.innerHTML = [head, busy, err, list].join('');
    if (P.open && P.view) { P.host.appendChild(P.view.el); setTimeout(() => P.view && P.view.redraw && P.view.redraw(), 0); }
  }

  root.AooLive = { current: () => (P && P.view && P.open && P.host.isConnected ? P.view : null), build, importFiles, panel, viewer, version: VERSION, _tempo: tempoOf, _mid: midOf, _mx: mx6, _fp: fpOf, _names: { heroName, troopName, bldName, skillName } };
})(typeof window !== 'undefined' ? window : globalThis);
