// aoo-live.js – Wiz fan Club: AoO-Replay als „Video“ (eigene Karte, Märsche, Live-Ticker, Statistik)
// Wird bei Bedarf geladen (loadScript('/aoo/aoo-live.js')). Stellt window.AooLive bereit:
//   AooLive.build(files, say)          → kompaktes Replay aus den Dateien von save\abrecords\<Match> (nur *_d)
//   AooLive.importFiles(files, ctx)    → bauen + in Supabase speichern (Bucket aoo-replays, Tabelle aoo_replays)
//   AooLive.panel(placeholder, ctx)    → Replay-Liste + Viewer in die AoO-Seite einhängen (Häkchen „AoO-Replay“)
// Keine Spielgrafiken: Karte, Gebäude und Märsche werden selbst gezeichnet.
(function (root) {
  'use strict';
  const VERSION = 10;   // 10 = Ziel-Gebäude je Marsch (m.tb: [Zeit, Gebäude oder -1, …]) · 9 = Garnisonen mit dem Leader zuerst (gd: [Spieler, H1, H2, Truppen, voll, 1 = führt])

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
    const tgSet = (m, ts, v) => { const g = Number(v) || 0, L_ = m._tg || (m._tg = []); if (L_.length ? L_[L_.length - 1] !== g : g) L_.push(T(ts), g); };   // Ziel des Befehls (Objekt-Nummer), nur Wechsel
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
            for (const v of all(E, 1)) { const e = pb(v); if (!e) continue; const oid = one(e, 1); if (!M.has(oid)) continue; tgSet(M.get(oid), ts, one(e, 8)); addOrder(M.get(oid), ts, sub(e, 2)); }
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
              tgSet(m, ts, one(e, 24)); addOrder(m, ts, sub(e, 4));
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
              const gl = all(e, 7).map((x) => pb(x)).filter(Boolean).map((x) => { const tr = troopsOf(x), h_ = herosOf(x); return [one(x, 2) || 0, h_[0], h_[1], tr[0], tr[1], one(x, 37) === 1 ? 1 : 0]; }).filter((x) => x[0]).sort((x, y) => y[5] - x[5]);
              b.gl = gl; const ng = gl.length, tt = T(ts), tot = gl.reduce((z, x) => z + x[3], 0), key = gl.map((x) => x[0] + ':' + x[1] + (x[5] ? '*' : '')).join(',');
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
      if (m.mix) row.mix = 1; if (m.pn.length) row.pn = m.pn; if (m.mem) row.mem = m.mem.filter((x) => pi.has(x[0])).map((x) => [pi.get(x[0]), x[1], x[2], x[3]]); row._oid = m.oid; if (m._tg) row._tg = m._tg;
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
    // Ziel-Gebäude je Marsch: [Zeit, Gebäude-Index oder -1, …] – nur Wechsel
    { const bI_ = new Map([...B.entries()].map(([o, b]) => [o, b.i])); for (const m of marches) { const G = m._tg; delete m._tg; if (!G) continue; const o = []; for (let i = 0; i < G.length; i += 2) { const b = bI_.has(G[i + 1]) ? bI_.get(G[i + 1]) : -1; if (o.length ? o[o.length - 1] !== b : b >= 0) o.push(G[i], b); } if (o.length) m.tb = o; } }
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
    const gd = [...B.values()].sort((a, b) => a.i - b.i).map((b) => (b.gd || []).map(([t, L_]) => [t, L_.filter((x) => pi.has(x[0])).map((x) => (x[5] ? [pi.get(x[0]), x[1], x[2], x[3], x[4], 1] : [pi.get(x[0]), x[1], x[2], x[3], x[4]]))]));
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
  // Geöffnete Replays bleiben im Browser (die letzten 10), beim nächsten Mal sind sie sofort da. Neu hochgeladen = andere Größe oder anderer Stand = neu laden.
  const RPC = 'aoo-replays-1', rpcOf = (kd, r) => `/__aoo_replay/${kd}/${r.match_id}?s=${r.size || 0}&n=${(r.meta && r.meta.nm) || 0}&v=${(r.meta && r.meta.v) || 0}`;
  async function getBlob(sb, kd, r) {
    let C = null; const u = rpcOf(kd, r); try { C = window.caches ? await window.caches.open(RPC) : null; const h = C && await C.match(u); if (h) { const b = await h.blob(); if (b.size > 1000) return b; } } catch (e) { C = null; }
    const d = await sb.storage.from(BUCKET).download(pathOf(kd, r.match_id)); if (d.error) throw new Error(storeErr(d.error));
    if (C) (async () => { try { for (const q of await C.keys()) if (q.url.includes(`/${kd}/${r.match_id}?`)) await C.delete(q); await C.put(u, new Response(d.data)); const K = await C.keys(); for (const q of K.slice(0, Math.max(0, K.length - 10))) await C.delete(q); } catch (e) { /* kein Platz: dann ohne */ } })();
    return d.data;
  }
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
  // Was hat der Marsch gemacht, bevor er heimkam? 0 = Feld, 1 = Rally, 2 = Garnison, 3 = Sammeln (die längste Tätigkeit zählt, bei einer Rally reichen 40 %)
  function segKind(c) { const z = [0, 0, 0, 0]; for (const y of c.q) { const d = Math.max(0, (y.hw || y.e) - y.s), k = y.k === 'ry' || y.k === 'rw' ? 1 : y.k === 'gar' ? 2 : y.k === 'gat' ? 3 : y.k === 'rb' ? -1 : 0; if (k >= 0) z[k] += d; } const all = z[0] + z[1] + z[2] + z[3]; if (!all) return 0; if (z[1] >= all * 0.4) return 1; return z.indexOf(Math.max(...z)); }
  function gapStat(P, t1, kd, t0) {   // Kennzahlen der Pausen bis t1 (Sekunden); kd = nur diese Marsch-Art, t0 = erst ab hier
    const G = P.gap.filter((g) => g[1] >= 0 && g[1] <= t1 && (kd == null || g[10] === kd) && (!t0 || g[0] >= t0)), s = (L_) => L_.map((g) => (g[1] - g[0]) / 10); const A = s(G), D_ = s(G.filter((g) => g[2])), H_ = s(G.filter((g) => !g[2])); const lo = P.gap.filter((g) => g[1] < 0 && g[0] < t1 - 600 && (kd == null || g[10] === kd));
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
  // gap = Pausen [von, bis (−1 = bis Matchende), besiegt, H1, H2, Marsch danach, Marsch davor, Platz, H1 danach, H2 danach, Art: 0 Feld, 1 Rally, 2 Garnison, 3 Sammeln], n = Verlauf der Anzahl, c = Zeit mit 0–5 Märschen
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
      for (const x of D_) x.kd = segKind(x); const gk = (x, y) => x.c.kd || (y ? y.c.kd : 0) || 0;
      const E_ = []; S_.forEach((L_, k) => { for (const x of L_) E_.push([x.s, 1], [x.e, -1]); L_.forEach((x, i) => { const y = L_[i + 1]; if (y) { if (y.s >= t0_ && y.s > x.e) P.gap.push([x.e, y.s, x.c.dead ? 1 : 0, x.c.h[0], x.c.h[1], y.c.x, x.c.x1, k, y.c.h[0], y.c.h[1], gk(x, y)]); } else if (x.e < t1_ - 100) P.gap.push([x.e, -1, x.c.dead ? 1 : 0, x.c.h[0], x.c.h[1], -1, x.c.x1, k, 0, 0, gk(x, null)]); }); });
      E_.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, l = P.t0; for (const [t, d] of E_) { const z = Math.max(P.t0, Math.min(P.t1, t)); if (z > l) { P.c[Math.max(0, Math.min(5, n))] += z - l; l = z; } n += d; P.n.push([t, n]); } if (P.t1 > l) P.c[Math.max(0, Math.min(5, n))] += P.t1 - l;
      P.gap.sort((a, b) => a[0] - b[0]);
    }
    return P_;
  }
  // Kurzwerte für „Alle Matches“: [Spieler-ID, Name, Team, Feld-Pause (Mitte), Anzahl, nach Niederlage, Anzahl, normal heim, Anzahl, über 1 Min., Sekunden mit 5 / 4 / weniger Märschen, Rally-Pause, Anzahl, Garnison-Pause, Anzahl]
  function moOf(d) {
    const R = Object.assign({}, d, { rs: d.rs || [], gat: d.gat || [], gd: d.gd || [], ry: d.ry || [], scs: d.scs || [], ct: d.ct || [] }), end = Math.min(R.dur, (R.end - R.t0) / 100); let O_; try { O_ = outsOf(R, end, tripsOf(R, end)); } catch (e) { return []; }
    return O_.filter((P) => P.a === 0 || P.a === 1).map((P) => { const g = gapStat(P, end, 0), g1 = gapStat(P, end, 1), g2_ = gapStat(P, end, 2), s = (v) => Math.round(v / 10), r = (v) => (v == null ? null : Math.round(v * 10) / 10); return [d.pl[P.p][0], d.pl[P.p][1], P.a, r(g.m), g.n, r(g.d), g.nd, r(g.h), g.nh, g.x, s(P.c[5]), s(P.c[4]), s(P.c[0] + P.c[1] + P.c[2] + P.c[3]), r(g1.m), g1.n, r(g2_.m), g2_.n]; }).filter((x) => x[4] > 0 || x[10] > 0);
  }
  // Wer hat wen verstärkt? Jeder Marsch, der in eine Garnison dazukommt, in der schon eigene Truppen stehen: [Zeit, Gebäude, Spieler, H1, H2, Truppen, schon drin, Märsche drin, Spieler der Garnison]
  function fillsOf(R) {
    const o = [], team = (p) => (R.pl[p] ? R.pl[p][2] : -1);
    (R.gd || []).forEach((G, bi) => { if (!G) return; let pv = []; const seen = new Map();
      for (const [t, L_] of G) { const had = pv.length ? team(pv[0][0]) : -1;
        for (const x of L_) { const k = x[0] + '|' + x[1] + '|' + x[2], l = seen.get(k); if (!pv.some((y) => y[0] === x[0] && y[1] === x[1] && y[2] === x[2]) && (l == null || t - l > 100) && had === team(x[0]) && had >= 0) o.push([t, bi, x[0], x[1], x[2], x[3] || 0, pv.reduce((z, y) => z + (y[3] || 0), 0), pv.length, pv[0][0]]); }
        for (const x of pv) seen.set(x[0] + '|' + x[1] + '|' + x[2], t); for (const x of L_) seen.set(x[0] + '|' + x[1] + '|' + x[2], t); pv = L_; } });
    return o.sort((a, b) => a[0] - b[0]);
  }
  // Kurzwerte für die Aufstellungs-Hilfe: [ID, Name, Team, Rallys gestartet, davon erfolgreich, davon gescheitert, mitgemacht, davon zu spät, Sekunden in Garnison, Ø Truppen, verstärkt, Punkte aus Sammeln, da ab (Sek. nach dem Start), weg um (Sek., −1 = bis zum Ende)]
  function roOf(d) {
    const R = Object.assign({}, d, { rs: d.rs || [], gat: d.gat || [], gd: d.gd || [], ry: d.ry || [], scs: d.scs || [], ct: d.ct || [] }), end = Math.min(R.dur, (R.end - R.t0) / 100); let O_, T_; try { T_ = tripsOf(R, end); O_ = outsOf(R, end, T_); } catch (e) { return []; }
    const X = R.pl.map(() => ({ l: 0, ok: 0, ve: 0, j: 0, la: 0, g: 0, tr: 0, f: 0, pt: 0 }));
    for (const r of R.ry) { const m = r[5] >= 0 ? R.m[r[5]] : null, x = X[r[2]]; if (x) { x.l++; if (r[6] === 'erobert' || r[6] === 'hilfe') x.ok++; else if (r[6] === 'verl') x.ve++; } if (m && m.mem) m.mem.forEach((q, i) => { const y = X[q[0]]; if (!i || !y) return; y.j++; const t = memInOf(R, r, q, 1); if (t != null && t > r[0] + 620) y.la++; }); }
    R.gd.forEach((G) => { (G || []).forEach(([t, L_], k) => { const e = Math.min(end, k + 1 < G.length ? G[k + 1][0] : end); if (e <= t) return; for (const q of L_) if (X[q[0]]) { X[q[0]].g += e - t; X[q[0]].tr += (q[3] || 0) * (e - t); } }); });
    for (const q of fillsOf(R)) if (X[q[2]]) X[q[2]].f++; for (const t of T_) if (X[t.p] && !t.lost && !t.late) X[t.p].pt += t.est;
    const t0 = outA(R); return O_.filter((P) => P.a === 0 || P.a === 1).map((P) => { const x = X[P.p]; return [d.pl[P.p][0], d.pl[P.p][1], P.a, x.l, x.ok, x.ve, x.j, x.la, Math.round(x.g / 10), x.g ? Math.round(x.tr / x.g) : 0, x.f, Math.round(x.pt), P.seg.length ? Math.max(0, Math.round((P.t0 - t0) / 10)) : -1, P.left ? Math.round(P.t1 / 10) : -1]; }).filter((x) => x[12] >= 0);
  }
  const MV = 4, MVO = 3;   // Stand der gespeicherten Kurzwerte: 3 = Pausen nach Marsch-Art und Werte für die Aufstellungs-Hilfe, 4 = dazu die Werte für den Match-Vergleich (cp). MVO = ab hier sind Pausen und Aufstellungs-Hilfe brauchbar
  // Kurzwerte für die gespeicherte Liste (Spieler-Effektivität, Leadership-Treffer, Team-Energie, Marsch-Pausen)
  function mx6(d) {
    normSk(d);
    const X_ = effOf(d), mo = moOf(d), ro = roOf(d); if (!X_) return { rt: null, mo, ro, mv: MV }; const r3 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);
    return { fx: X_.map((x, i) => [d.pl[i][0], d.pl[i][1], d.pl[i][2], x.c, r3(x.aoe), r3(x.use), r3(x.act), r3(x.tr), r3(x.all), x.wv]).filter((x) => x[3] > 0), ld: (d.as || []).filter((u) => u[3] >= 0 && u[2] !== 53).map((u) => [d.pl[u[3]][0], d.pl[u[3]][1], u[1], u[2], u[7].length]), em: energyOf(d).map((x) => (x ? [x.waste, x.bon, x.n, x.sp, x.full] : null)), rt: rtOf(d), mo, ro, mv: MV };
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
    say(L('🎬 Replay gespeichert: ', '🎬 Replay saved: ') + row.title); Object.defineProperty(row, '_d', { value: data, enumerable: false });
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
  const OPT0 = { ln: 'all', emp: true, empa: 'own', mar: true, nm: false, tp: true, rs: true, heat: true, hm: false, arr: true, tr: false, plan: false, mid: true, idle: false, wall: true, focus: false, kf: true, beam: true, ral: true, pin: true, mini: true, race: false, ob: false, ban: true, skb: true, bl: false, ryl: false, arkb: false, flip: false, ah: false, osz: 1, oal: 0.84, msz: 1, q: 'auto', enb: true, asm: true, rgb: true, sbar: false, hpb: false, dbf: true, bfc: true, gth: false, wpre: true, b_wav: true, b_prv: true, b_bld: true, b_ark: true, b_ral: true, b_big: true, b_afk: true, b_home: true, b_en: true, b_gar: true, b_own: true, b_53: true, hmin: 1e5, afkm: 1 };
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
      .alv-menu{position:absolute;left:8px;bottom:8px;z-index:22;width:min(27rem,calc(100% - 16px));max-height:calc(100% - 16px);overflow:auto;padding:10px;border-radius:12px;background:rgba(7,9,15,.95);border:1px solid #2e3a55;font-size:11px;color:#e2e8f0}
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
      .alv-kino .alv-dbx,.alv-kino .alv-menu,.alv-kino [data-alv-stats],.alv-kino [data-alv-tick]{overscroll-behavior:contain}.alv-whi{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;padding:8px 14px;border-radius:10px;background:rgba(7,9,15,.88);border:1px solid rgba(253,230,138,.45);color:#fde68a;font-size:13px;font-weight:600;pointer-events:none;opacity:0;transition:opacity .25s;white-space:nowrap}.alv-whi.on{opacity:1}.alv-whb{display:grid;place-items:center;width:2rem;height:2rem;border-radius:.5rem;background:rgba(7,9,15,.72);color:#fde68a;border:1px solid rgba(253,230,138,.35)}.alv-whb[aria-pressed="true"]{background:#f5c542;color:#07090f}.alv-nav{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 7px;padding:3px;border-radius:9px;background:#0b1120;border:1px solid #24304a;color:#cbd5e1;font-size:12px}.alv-nav button{width:2.4rem;height:1.75rem;border-radius:7px;background:#162036;border:1px solid #2e3a55;color:#fde68a;font-size:12px}.alv-nav button:hover{border-color:#f5c542}.alv-nav b{color:#fff}.alv-nvl{margin-top:9px;padding-top:7px;border-top:1px solid #24304a}.alv-nv{display:flex;align-items:center;gap:7px;width:100%;text-align:left;padding:3px 6px;border-radius:7px;border:1px solid transparent;margin-bottom:2px;min-height:2.1rem}.alv-nv i{width:8px;height:8px;border-radius:3px;flex:none}.alv-nv span{min-width:0;flex:1;overflow:hidden}.alv-nv b,.alv-nv small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.alv-nv b{color:#e2e8f0;font-weight:600;font-size:11.5px}.alv-nv small{color:#94a3b8;font-size:10.5px}button.alv-nv:hover{border-color:#475569}.alv-nv[aria-pressed="true"]{border-color:#f5c542;background:rgba(245,197,66,.1)}.alv-nvo{color:#64748b;min-height:1.6rem;font-size:11px}.alc-n{display:inline-grid;place-items:center;width:1.15rem;height:1.15rem;border-radius:999px;color:#fff;font-size:10.5px;font-weight:700;line-height:1;flex:none;vertical-align:middle}.alc-m{display:inline-flex;align-items:center;gap:5px;padding:.35rem .6rem;border-radius:.6rem;border:1px solid #2e3a55;background:#0b1120;color:#cbd5e1;font-size:12px}.alc-m:hover{border-color:#64748b}.alc-m[aria-pressed="true"]{border-width:2px;color:#fff;background:#121b30}.alc-t{min-width:max-content;width:100%}.alc-r{display:grid;align-items:stretch;border-top:1px solid #1a2438;font-size:12.5px}.alc-l{padding:.35rem .4rem;color:#cbd5e1;display:flex;align-items:center;gap:.3rem;flex-wrap:wrap;position:sticky;left:0;background:#0c1322;z-index:1}.alc-c{padding:.35rem .5rem;text-align:right;font-variant-numeric:tabular-nums;color:#e2e8f0}.alc-c small{font-size:10.5px;font-weight:400}.alc-h{border-top:0;font-size:11px}.alc-h .alc-l,.alc-h .alc-c{color:#94a3b8;font-weight:600}.alc-h .alc-c{display:flex;align-items:center;justify-content:flex-end;gap:.3rem}.alc-g{background:rgba(16,185,129,.16)}.alc-b{background:rgba(239,68,68,.14)}.alc-s{padding:.6rem .4rem .25rem;color:#fde68a;font-size:12px;font-weight:600;border-top:1px solid #1a2438}.alv-att td,.alv-att th{text-align:left}.alv-ak small{font-size:9.5px;opacity:.85}.alv-tn{display:inline-grid;place-items:center;width:1.25rem;height:1.25rem;border-radius:999px;border:2px solid #fde68a;color:#fff;font-size:11px;font-weight:700;line-height:1}.alv-sbg{border-color:#22c55e!important;color:#bbf7d0!important}
      .alv-dbx{overflow-y:auto;padding:4px;font-size:11.5px;line-height:1.35;color:#e2e8f0}.alv-dbx .alv-dc{margin-bottom:4px;border:1px solid #1e293b;border-radius:.5rem;background:rgba(12,16,25,.85);overflow:hidden}.alv-dbx .alv-dc.alv-on{border-color:#f5c542}
      .alv-dbx .alv-dh{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:4px 8px;text-align:left;font-size:12px}.alv-dbx button.alv-dh:hover{background:rgba(245,197,66,.09)}
      .alv-dbx .alv-dl{display:flex;align-items:flex-start;gap:6px;padding:1.5px 8px}.alv-dbx .alv-dl:last-child{padding-bottom:5px}.alv-dbx .alv-dsu{padding:2px 6px 6px}.alv-dbx .alv-mx{margin:0 8px 4px}.alv-dbx .alv-dt1{white-space:nowrap;padding:0 6px;border-radius:5px;background:rgba(248,113,113,.13);color:#fecaca;font-size:11px;font-weight:600}
      .alv-win{position:absolute;z-index:20;display:flex;flex-direction:column;border-radius:12px;border:1px solid #2e3a55;background:rgba(7,9,15,.9);box-shadow:0 8px 28px rgba(0,0,0,.45);overflow:hidden;font-size:12px;color:#e2e8f0}.alv-win.hidden{display:none}
      .alv-wh{display:flex;align-items:center;gap:6px;padding:6px 8px;cursor:move;touch-action:none;background:#0c1019;border-bottom:1px solid #1e293b}.alv-win select{min-width:0;flex:1;background:#07090f;border:1px solid #2e3a55;border-radius:.5rem;padding:.22rem .4rem;font-size:12px;color:#e2e8f0}
      .alv-wrs{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 52%,#f5c542 52% 58%,transparent 58% 68%,#f5c542 68% 74%,transparent 74% 84%,#f5c542 84% 90%,transparent 90%)}
      .alv-go{background:linear-gradient(135deg,#f5c542,#c8941c);color:#07090f;border-color:#f5c542;font-weight:700}
      .aoo-live .text-slate-500{color:#8492a6}.aoo-live .text-slate-600{color:#7b8aa0}.aoo-live .text-\\[10px\\]{font-size:11px}
      @media (max-width:640px){.aoo-live .text-\\[10px\\],.aoo-live .text-\\[11px\\],.aoo-live .alv-kl,.aoo-live .alv-ks{font-size:12px}.aoo-live .alv-chip,.aoo-live [data-alv-follow-ark],.aoo-live .alv-sb,.aoo-live .alv-sub,.aoo-live .alv-xmb{min-height:36px;padding-top:.45rem;padding-bottom:.45rem}}
      .alv-xmw{position:relative;display:inline-flex}.alv-xm{position:absolute;right:0;top:calc(100% + 4px);z-index:30;display:flex;flex-direction:column;gap:4px;padding:6px;min-width:11.5rem;border-radius:10px;background:#0a0d16;border:1px solid #2e3a55;box-shadow:0 12px 30px rgba(0,0,0,.6)}.alv-xm.hidden{display:none}.alv-xm>button{text-align:left;white-space:nowrap}
      @media (max-width:640px){.alv-xm{position:fixed;left:8px;right:8px;top:auto;bottom:8px;z-index:70;padding:10px;gap:6px}}
      html.alv-open [data-aoo-tiles="replay"],html.alv-open .alv-intro{display:none}html.alv-open.alv-nav [data-aoo-tiles="replay"]{display:grid}
      .alv-bfcols,.alv-bfrl{display:grid;grid-template-columns:minmax(9rem,1.5fr) minmax(7rem,1fr) minmax(11rem,1.6fr) minmax(6rem,1fr) auto;gap:.6rem;align-items:baseline}
      .alv-bfcols{font-size:11px;font-weight:700;letter-spacing:.05em;color:#fde68a;padding:0 .9rem .25rem 1.15rem}.alv-bfcols span:last-child{grid-column:4 / 6}
      .alv-bfs{position:relative;border:1.5px solid;border-radius:14px;background:rgba(13,18,32,.6);padding:.7rem .9rem .8rem 1.15rem;margin-bottom:.9rem;overflow:hidden}.alv-bfsl{position:absolute;left:0;top:0;bottom:0;width:7px}.alv-bfst{font-size:22px;font-weight:800;line-height:1.1}
      .alv-bfw{position:relative}.alv-bfgl{font-size:11px;font-weight:700;color:#fde68a;margin:.45rem 0 .1rem}.alv-bfr{padding:.2rem 0 .3rem}.alv-bfop{background:rgba(245,197,66,.05);border-radius:10px;padding:.35rem .4rem .6rem;margin:0 -.4rem}
      .alv-bfrl{font-size:13px;color:#e2e8f0;position:relative;z-index:2}.alv-bfrl small{font-size:11.5px;color:#8492a6}.alv-bfrl b{font-variant-numeric:tabular-nums}
      .alv-bfnm{display:inline-flex;align-items:center;gap:.4rem;font-weight:600;font-size:14px;color:#e2e8f0;text-decoration:underline;text-decoration-color:#475569;text-underline-offset:3px;text-align:left}.alv-bfnm:hover{color:#fde68a;text-decoration-color:#f5c542}
      .alv-bftg{font-size:11.5px;color:#8492a6;white-space:nowrap;text-align:right}.alv-bftg:hover{color:#fde68a}
      .alv-bfbar{position:relative;height:20px;border-radius:5px;background:#161b27;margin-top:3px;cursor:pointer}.alv-bfbar>i{position:absolute;top:0;bottom:0;border-radius:3px}.alv-bfbar:hover{outline:1px solid #f5c54288}.alv-bfgar{height:18px;cursor:default}.alv-bfgar>i:hover{filter:brightness(1.25)}
      .alv-bfn{position:absolute;top:50%;width:19px;height:19px;margin:-9.5px 0 0 -9.5px;border-radius:50%;border:2px solid #fff;color:#fff;font-size:11px;font-weight:800;line-height:15px;text-align:center;z-index:3;padding:0}.alv-bfn:hover{transform:scale(1.25)}.alv-bfns{position:static;margin:0;flex:none;display:inline-block}.alv-bfnb{top:auto;bottom:-4px;margin-top:0}
      .alv-bfcur{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:#fde047;opacity:.75;pointer-events:none;z-index:1}
      .alv-bfx{padding-top:.5rem}.alv-bfh{font-size:11px;font-weight:700;letter-spacing:.05em;color:#fde68a}
      .alv-bfch{position:relative;margin-top:4px;border:1px solid #1c2436;border-radius:8px;background:rgba(8,11,19,.6);cursor:crosshair}.alv-bfe{position:absolute;bottom:0;width:1.5px;opacity:.8;pointer-events:none}.alv-bfel{position:absolute;margin-left:4px;font-size:11px;line-height:1.15;white-space:nowrap;pointer-events:none;text-shadow:0 0 3px #080b13,0 0 3px #080b13}
      .alv-bfy{position:absolute;left:4px;font-size:10.5px;color:#8492a6;pointer-events:none;transform:translateY(-100%)}.alv-bflt{position:absolute;bottom:14px;height:0;border-top:2.5px dotted #4ade80;pointer-events:auto}
      .alv-bfax,.alv-bfal{position:relative;height:16px;font-size:11px;color:#8492a6}.alv-bfax span{position:absolute;top:2px;transform:translateX(-50%)}.alv-bfal{font-weight:700}.alv-bfal span{position:absolute;transform:translateX(-50%);white-space:nowrap}
      .alv-bfcard{display:flex;gap:.55rem;align-items:flex-start;text-align:left;border:1.5px solid;border-left-width:6px;border-radius:10px;background:#0b101b;padding:.5rem .65rem}.alv-bfcard:hover,.alv-bfon{background:#131a2a}
      .alv-bfd{margin-top:.7rem;border:1.5px solid;border-left-width:7px;border-radius:12px;background:#0b101b;padding:.75rem .85rem}
      .alv-bfvs{position:relative;display:flex;align-items:center;height:30px;border-radius:8px;background:#7f1d1d;margin-top:4px;padding:0 .6rem;font-size:13px;color:#fff;overflow:hidden}.alv-bfvs>i{position:absolute;left:0;top:0;bottom:0;border-radius:8px}.alv-bfvs>b{position:relative;text-shadow:0 0 4px #000}
      .alv-bflr{display:flex;flex-wrap:wrap;gap:.3rem .9rem;align-items:baseline;border:1px solid #4ade8055;border-radius:8px;background:#0d1220;padding:.35rem .6rem;font-size:12.5px;color:#cbd5e1}
      .alv-bftip{position:fixed;z-index:10001;pointer-events:none;max-width:22rem;border:1.5px solid #f5c542;border-radius:9px;background:#111827;padding:.45rem .6rem;font-size:12px;color:#cbd5e1;box-shadow:0 10px 28px rgba(0,0,0,.6)}.alv-bftip table{border-collapse:collapse}.alv-bftip td{padding:1px .7rem 1px 0;white-space:nowrap}.alv-bfhx{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed #fff;pointer-events:none;z-index:4}
      @media (max-width:640px){.alv-bfcols{display:none}.alv-bfrl{grid-template-columns:1fr auto;gap:.1rem .6rem}.alv-bfrl>span:nth-child(1){grid-column:1 / 3}.alv-bfrl>span:nth-child(4){text-align:right}.alv-bftg{grid-column:1 / 3;text-align:left}.alv-bfst{font-size:18px}.alv-bfs{padding:.6rem .55rem .7rem .9rem}.alv-bfel{font-size:10px}}
      .alv-submore{padding:.3rem .65rem;border-radius:999px;border:1px dashed #33415f;font-size:12px;color:#a9b8cd;white-space:nowrap}.alv-submore:hover{border-color:#f5c542;color:#fde68a}
      canvas[data-alv-map]:focus-visible{outline:2px solid #f5c542;outline-offset:-2px}
      .alv-tg{display:flex;align-items:center;gap:7px;width:100%;padding:5px 7px;border-radius:8px;border:1px solid transparent;text-align:left;color:#cbd5e1;background:rgba(148,163,184,.06)}
      .alv-tg:hover{border-color:#2e3a55}.alv-tg>span:nth-child(2){flex:1;min-width:0;line-height:1.2}
      .alv-tg::after{content:"";flex:none;width:26px;height:14px;border-radius:9px;background:radial-gradient(circle at 7px 7px,#94a3b8 4.6px,transparent 5.2px),#1b2438;transition:background .12s}
      .alv-tg[aria-pressed="true"]{color:#fff;background:rgba(245,197,66,.11);border-color:rgba(245,197,66,.35)}
      .alv-tg[aria-pressed="true"]::after{background:radial-gradient(circle at 19px 7px,#07090f 4.6px,transparent 5.2px),#f5c542}
      .alv-dg{outline:2px dashed #f5c542;outline-offset:4px;border-radius:1rem}
      .alv-grpg{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.6rem,1fr));gap:6px}@media (max-width:640px){.alv-grpg{grid-template-columns:repeat(2,minmax(0,1fr))}.alv-grpg>:first-child{grid-column:1/-1}}
      .alv-find{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.alv-find input{width:100%;background:#0a0d16;border:1px solid #2e3a55;border-radius:.7rem;padding:.5rem .8rem;font-size:13px;color:#e2e8f0}.alv-find input:focus{outline:2px solid #f5c542;outline-offset:1px}.alv-fl{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:60;max-height:22rem;overflow-y:auto;border:1px solid #f5c54288;border-radius:.7rem;background:#0c1019;box-shadow:0 12px 32px rgba(0,0,0,.6)}.alv-fl.hidden{display:none}
      .alv-fo1{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:.45rem .75rem;font-size:13px;color:#e2e8f0;border-bottom:1px solid #1e293b}.alv-fo1 small{font-size:11px;color:#94a3b8;max-width:55%}.alv-fo1:hover,.alv-fo1[aria-selected="true"]{background:rgba(245,197,66,.13)}
      .alv-fch{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;font-weight:600;border:1px solid #f5c54277;border-radius:.7rem;padding:.3rem .55rem;background:rgba(245,197,66,.07)}.alv-fch button{font-weight:500;color:#cbd5e1;border:1px solid #2e3a55;border-radius:.45rem;padding:.1rem .4rem}.alv-fch button:hover{color:#fde68a}
      .alv-me>td{background:rgba(245,197,66,.13)!important}.alv-me>td:first-child{box-shadow:inset 3px 0 0 #f5c542}.alv-mep{background:rgba(245,197,66,.22);border-radius:4px;box-shadow:0 0 0 2px rgba(245,197,66,.22)}
      .alv-star{margin-left:.45rem;font-size:15px;line-height:1;color:#94a3b8;vertical-align:-1px}.alv-star:hover,.alv-star[aria-pressed="true"]{color:#f5c542}
.alv-heart{margin-left:.3rem;font-size:14px;font-variant-numeric:tabular-nums}.alv-heart:hover,.alv-heart[aria-pressed="true"]{color:#fb7185}
      .alv-sb{border:1px solid #2e3a55;border-radius:.55rem;padding:.25rem .6rem;font-size:12px;color:#cbd5e1;background:#0c1019}.alv-sb:hover,.alv-sbon{border-color:#f5c542;color:#fde68a}.alv-sb:disabled{opacity:.5}
      .alv-ln{display:flex;align-items:flex-start;gap:9px;width:100%;text-align:left;padding:.42rem .5rem;border-radius:.55rem;font-size:13px;line-height:1.4;color:#e2e8f0}.alv-ln:hover{background:rgba(148,163,184,.1)}.alv-ln+.alv-ln{border-top:1px solid #1e293b;border-radius:0 0 .55rem .55rem}.alv-li{flex:none;min-width:1.5rem;text-align:center;font-weight:700;color:#fde68a}
      .alv-res{max-width:44rem;margin:0 auto}.alv-rt{font-weight:700;font-size:15px}.alv-rn{font-size:clamp(1.5rem,6vw,2.2rem);line-height:1.1;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
      .alv-my{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}@media (min-width:1100px){.alv-my{grid-template-columns:repeat(2,minmax(0,1fr))}.alv-mf{grid-column:1/-1}}.alv-mc{border:1px solid #1e293b;border-radius:.8rem;background:rgba(12,16,25,.55);padding:10px 12px;min-width:0}.alv-mc>section{margin-top:0}.alv-eb{display:flex;align-items:center;gap:4px;margin:-2px 0 8px;padding:5px 6px;border-radius:.5rem;background:rgba(245,197,66,.1);font-size:12px;color:#fde68a}.alv-mb{min-width:1.9rem;height:1.7rem;border:1px solid #2e3a55;border-radius:.4rem;background:#0a0d16;color:#e2e8f0;font-size:12px}.alv-mb:hover{border-color:#f5c542}
      .alv-rg{border:1px solid #f5c54255;border-radius:.7rem;background:rgba(245,197,66,.04);padding:8px;margin-bottom:10px}.alv-ri{width:3.9rem;background:#0a0d16;border:1px solid #2e3a55;border-radius:.45rem;padding:.2rem .4rem;font-variant-numeric:tabular-nums}
      .alv-tr{display:flex;align-items:flex-end;gap:2px;height:22px}.alv-tr>i{width:5px;border-radius:1px;background:#475569}.alv-tr>i.on{background:#f5c542}
      @keyframes alvfnd{0%,60%{box-shadow:0 0 0 2px #f5c542}100%{box-shadow:0 0 0 2px transparent}}.alv-fnd{animation:alvfnd 2.4s ease-out;border-radius:.6rem;scroll-margin-top:90px}.alv-body>section{scroll-margin-top:90px}
      .alv-cs{display:none}@media (max-width:640px){.alv-cs{display:flex;align-items:center;gap:6px;font-size:11px;color:#94a3b8;margin-bottom:6px}.alv-cs select{background:#0a0d16;border:1px solid #2e3a55;border-radius:.45rem;padding:.25rem .4rem;color:#e2e8f0;min-width:0;flex:1}
        .alv-ct,.alv-ct>tbody{display:block}.alv-ct>thead{display:none}.alv-ct>tbody>tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px 6px;border:1px solid #1e293b!important;border-radius:.7rem;background:rgba(12,16,25,.7);padding:8px 9px;margin-bottom:6px}.alv-ct>tbody>tr>td{display:block;padding:2px 4px;white-space:normal;overflow-wrap:anywhere;border-radius:.35rem;min-width:0}.alv-ct>tbody>tr>td:first-child{grid-column:1/-1;font-size:13px;font-weight:600}.alv-ct>tbody>tr>td[data-l]::before{content:attr(data-l);display:block;font-size:10px;line-height:1.25;color:#94a3b8;font-weight:400}.alv-ct>tbody>tr.alv-sr{display:block;border:0!important;padding:0;background:none;margin-top:-4px}.alv-ct>tbody>tr.alv-sr>td{padding:0}.alv-ct>tbody>tr.alv-opn{border-color:#f5c542!important}.alv-ct .alv-hsm{display:none}.alv-body .alv-ct .alv-sbx{position:static;width:auto}}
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
      .alv-lp{contain:size;overflow-y:auto;border:1px solid #2e3a55;border-radius:.75rem;background:#0a0d16}.alv-lp.hidden{display:none}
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
    let T0 = 0;   // Beginn des gewählten Zeitraums in der Statistik (0 = von Anfang an)
    const S = { t: 0, play: false, spd: 4, sel: null, team: -1, pl: -1, cat: 'all', view: { k: 1, x: 0, y: 0 }, flash: null, lastEvN: -1, lastSel: '', tabStat: 'my', rec: null, marks: Object.assign({ tp: {} }, CTX.marks || {}), lastT: null, lastNow: 0 };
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
      [de ? 'Karte' : 'Map', [['mid', de ? 'Mitte-Kasten' : 'Middle box'], ['wall', de ? 'Felsen und Startbereiche' : 'Rocks and start areas']].concat(plan ? [['plan', de ? 'Plan-Lanes' : 'Plan lanes']] : [], [['emp', de ? '🕳 Leere Gebäude mit Dauer' : '🕳 Empty buildings with time']]), ourAi >= 0 ? `<span class="text-slate-400">${de ? 'Leere Gebäude' : 'Empty buildings'}</span><span class="inline-flex rounded-md border border-ink-600 overflow-hidden mr-1">${[['own', de ? 'nur eigene' : 'own only'], ['all', de ? 'beide Teams' : 'both teams']].map(([k, l]) => `<button type="button" data-alv-set="empa:${k}" class="alv-chip px-2 py-0.5">${l}</button>`).join('')}</span>` : ''],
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
        <span class="alv-xmw"><button type="button" data-alv-xmb aria-expanded="false" aria-haspopup="true" class="alv-xmb alv-chip px-2 py-0.5 rounded-md border border-ink-600 bg-ink-950">⋯ ${de ? 'Mehr' : 'More'}</button><span data-alv-xm class="alv-xm hidden">
        <button type="button" data-alv-voice class="alv-chip px-2 py-1 rounded-md border border-ink-600 bg-ink-950">🔊 ${de ? 'Kommentator' : 'Commentator'}</button>
        <button type="button" data-alv-film class="alv-chip px-2 py-1 rounded-md border border-ink-600 bg-ink-950">🎞 ${de ? 'Highlight-Film' : 'Highlight film'}</button>
        <button type="button" data-alv-kino class="alv-chip px-2 py-1 rounded-md border border-ink-600 bg-ink-950">🍿 ${de ? 'Kino (Vollbild)' : 'Cinema (fullscreen)'}</button></span></span></span>
      </div>
      <div data-alv-lines class="alv-lines hidden" translate="no"><div class="alv-lph"><b>🗺 ${de ? 'Linien & Karte' : 'Lines & map'}</b><button type="button" data-alv-lbtn2 aria-label="${de ? 'Menü schließen' : 'Close menu'}">✕</button></div>${LGRP.map(([l, L_, x]) => `<div><b class="alv-lh">${l}</b><div class="flex flex-wrap items-center gap-1">${x || ''}${L_.map(([k, n]) => sw(k, n)).join('')}</div></div>`).join('')}</div>
      <div data-alv-mslot><div data-alv-menu class="alv-menu hidden" translate="no"></div></div>
      <div class="alv-main grid gap-2 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div data-alv-lp class="alv-lp hidden" translate="no"></div>
        <div class="alv-mapwrap relative rounded-xl overflow-hidden border border-ink-700" style="aspect-ratio:${W0}/${H0};min-height:280px;background:#d8c39a">
          <canvas data-alv-map tabindex="0" class="absolute inset-0 w-full h-full cursor-crosshair" role="img" aria-label="${de ? 'Karte des Replays. Mit Pfeiltasten verschieben, mit Plus und Minus zoomen, mit 0 zurücksetzen.' : 'Replay map. Move with the arrow keys, zoom with plus and minus, reset with 0.'}"></canvas>
          <div data-alv-tip class="alv-tip hidden"></div>
          <div data-alv-win class="alv-win hidden" translate="no"><div data-alv-wmv class="alv-wh"><span class="text-slate-500" aria-hidden="true">⠿</span>${dkSel}<button type="button" data-alv-wbtn class="px-2 py-0.5 rounded-md border border-ink-600" aria-label="${de ? 'Fenster schließen' : 'Close window'}">✕</button></div>
            <div class="flex flex-wrap gap-1 px-2 py-1.5"><select data-alv-team aria-label="Team">${tmOpt}</select><select data-alv-pl aria-label="${de ? 'Spieler' : 'Player'}">${plOpt}</select></div><div data-alv-dctl class="hidden flex flex-wrap items-center gap-1 px-2 pb-1.5 text-[11px]"></div><div data-alv-wbody class="alv-dbx flex-1 min-h-0"></div><span data-alv-wrs class="alv-wrs" title="${de ? 'Größe ändern' : 'Resize'}"></span></div>
          <div data-alv-editbar class="alv-editbar hidden"><span>${de ? '<b>Ziehen</b> = verschieben · <b class="text-gold-300">⤡</b> = Größe · <b class="text-red-300">✕</b> = ausblenden' : '<b>Drag</b> = move · <b class="text-gold-300">⤡</b> = size · <b class="text-red-300">✕</b> = hide'}</span><button type="button" data-alv-posreset class="px-2 py-1 rounded-md border border-ink-600">↺ ${de ? 'Alles zurück' : 'Reset all'}</button><button type="button" data-alv-menubtn class="px-2 py-1 rounded-md border border-ink-600">⚙ ${de ? 'Was anzeigen?' : 'What to show?'}</button><button type="button" data-alv-edit class="alv-go px-3 py-1 rounded-md border">✓ ${de ? 'Fertig' : 'Done'}</button></div>
          <div data-alv-pop class="alv-tip hidden" style="pointer-events:auto;max-width:18rem"></div>
          <div data-alv-back class="alv-back hidden" translate="no"></div>
          <div class="absolute bottom-1 left-1.5 text-[10px] text-stone-700/80 pointer-events-none alv-nokino" data-alv-whx></div>
          <div class="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1"><button type="button" data-alv-hp="i" class="alv-hpi"></button><button type="button" data-alv-whl class="alv-whb alv-nokino mb-2"></button>${[['1', '+', de ? 'näher' : 'zoom in'], ['-1', '−', de ? 'weiter weg' : 'zoom out'], ['0', '⟲', de ? 'ganze Karte' : 'whole map']].map(([k, l, a]) => `<button type="button" data-alv-zoom="${k}" aria-label="${a}" title="${a}" class="w-8 h-8 rounded-lg text-base font-bold" style="background:rgba(7,9,15,.72);color:#fde68a;border:1px solid rgba(253,230,138,.35)">${l}</button>`).join('')}</div>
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
      <div class="alv-find"><div class="relative flex-1 min-w-0" style="max-width:28rem"><input data-alv-fq type="search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" placeholder="🔎 ${de ? 'Spieler oder Statistik suchen, z. B. Filling, AFK, gesammelt' : 'Search players or statistics, e.g. filling, AFK, gathered'}" aria-label="${de ? 'Spieler oder Statistik suchen' : 'Search players or statistics'}"><div data-alv-fl role="listbox" class="alv-fl hidden"></div></div><div data-alv-fs1></div></div>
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
    let MARKS = [], TMK = [], marksVer = 0;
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
    // Gebäude ohne Garnison: „leer 2:35“, erst gelb, ab 1 Minute rot, ab 3 Minuten pulsierend
    function emptyTag(x, y, r, s) {
      const c = s >= 60 ? '#f87171' : '#fde047', pu = s >= 180 ? 0.5 + 0.5 * Math.sin(nowMs() / 200) : 0, k = Math.max(0.85, Math.min(1.25, scl)), tx = `${de ? 'leer' : 'empty'} ${mmss(s)}`; ctx.save(); ctx.strokeStyle = 'rgba(12,10,9,.8)'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(x, y, r * 1.75 + 2 * pu, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = `bold ${Math.round(10 * k)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(tx).width + 9 * k, h = 14 * k, yy = y - r * 1.75 - 5 - h / 2; rrect(ctx, x - w / 2, yy - h / 2, w, h, 4); ctx.fillStyle = 'rgba(12,10,9,.88)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = c; ctx.fillText(tx, x, yy + 0.5); ctx.restore(); ctx.textBaseline = 'alphabetic';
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
        if (S.pl >= 0 && inGar(i, t, S.pl)) greenRing(px, py, r * 1.35);   // „Nur er“: hier sitzt einer seiner Märsche drin
        if (O.emp && (o === 0 || o === 1) && info[2] && (O.empa === 'all' || ourAi < 0 || o === ourAi)) { const s = emptyAt(i, t), d = s ? t - s.f : 0; if (d >= 50) emptyTag(px, py, r, d / 10); }
        if (scl > 0.55) { ctx.font = `600 ${Math.max(9, Math.min(12, 10 * scl))}px system-ui, sans-serif`; ctx.fillStyle = 'rgba(28,25,23,.9)'; ctx.fillText(bldName(b[0]), px, py + r * 1.6 + 10); if (info[2]) { ctx.fillStyle = col(o).t; ctx.fillText('+' + info[2] + '/m', px, py + r * 1.6 + 22); } }
      });
      // Märsche
      const alive = []; for (const m of R.m) { if (m.s > t) break; if (m.e < t) continue; alive.push(m); }
      if (S.sel && S.sel.ry != null) { const m = (ryInfo()[S.sel.ry] || {}).m; if (m && m.s <= t && t <= m.e) { S.sel = { m, np: S.sel.np, nk: S.sel.nk }; S.lastSel = '#'; } }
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
        TMK = turns().map((q) => { const s = scoreAt(q.t), x = X_(q.t), y = Math.max(top + 8, Yv(Math.max(s[0], s[1])) - 13); turnDot(g, x, y, q, 7); return { t: q.t, ic: '🔀', _x: x, _y: y, tq: q, get tx() { return `${turnT(q)}: ${turnWhy(q).map((z) => z.tx).join(' · ')}`; } }; });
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
    const gLW = (w) => (w < 480 ? 152 : 236), gNW = (w) => (w < 480 ? 98 : 152);   // Breite links: Name + Hold
    const hB = (i, a, t) => { let z = 0; for (const [q, x, y] of fullSeg(i)) if (q === a) z += Math.max(0, Math.min(y, t) - Math.max(x, T0)); return z / 600; };   // Minuten mit Punkten
    const sideSum = (a, t) => { const B_ = bOrd(a), all = Math.max(1, B_.length * (t - T0) / 600), h = B_.reduce((z, i) => z + hB(i, a, t), 0), l = B_.reduce((z, i) => z + hB(i, 1 - a, t), 0); return { h, l, all, hp: h / all, lp: l / all }; };
    // Zeile und Zeit unter dem Zeiger: {bi} = Name, {bi, t} = Balken, {t} = Überschrift
    const rowAt = (Q, top, LW, w) => (px, py) => { let row = -1; for (let i = 0; i < Q.length; i++) if (py >= top[i]) row = i; const q = Q[row], bi = q && py <= top[row] + q.h ? q.b : null, t = px < LW ? null : Math.max(0, Math.min(dur, (px - LW) / (w - LW - 8) * dur)); return bi != null ? { bi, t } : t != null ? { t } : null; };
    // Gebäude auf der Karte zeigen: hinfahren und aufleuchten lassen; mit t auch zu dieser Zeit springen
    function showB(bi, t) { const b = R.bd[bi]; if (!b) return; if (t != null) goTo(t, null, { sel: { b: bi }, xy: [b[1], b[2]] }); else { S.sel = { b: bi }; S.lastSel = '#'; } glide(b[1], b[2], 3); detCtl(); if (t == null && !S.kino) $('.alv-mapwrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    function drawGantt() {
      const q = cvs('[data-alv-gantt]'); if (!q) return; const { c, g, w, h } = q, LW = gLW(w), NW = gNW(w), T_ = S._st || S.t, EM = Math.round((T_ - T0) / 600), X2 = (t) => LW + (t / dur) * (w - LW - 8), Q = grw(), top = []; let y0_ = 2; for (const q_ of Q) { top.push(y0_); y0_ += q_.h; }
      axisT(g, X2, 2, h - 17, h - 8, w);
      Q.forEach((q_, row) => {
        const yy = top[row] + 2, bi = q_.b; g.textAlign = 'left';
        if (q_.a != null) { g.font = 'bold 11px Inter, system-ui'; g.fillStyle = COL[q_.a].l; g.fillText((de ? 'Seite ' : 'Side of ') + ((R.al[q_.a] || {}).tag || ''), 2, yy + 9);
          g.textAlign = 'right'; g.fillStyle = '#fde68a'; g.fillText('Hold', LW - 7, yy + 9); const z = sideSum(q_.a, T_), r0 = Math.round, ma = r0(z.all); g.textAlign = 'left'; g.font = '600 11px Inter, system-ui';
          const V_ = [[`${de ? 'gehalten' : 'held'} ${r0(z.h)}/${ma} min (${r0(z.hp * 100)} %)`, `${de ? 'verloren' : 'lost'} ${r0(z.l)} min (${r0(z.lp * 100)} %)`, `${de ? 'frei' : 'nobody'} ${r0(Math.max(0, z.all - z.h - z.l))} min`], [`${de ? 'gehalten' : 'held'} ${r0(z.h)}/${ma} min (${r0(z.hp * 100)} %)`, `${de ? 'verloren' : 'lost'} ${r0(z.l)} min (${r0(z.lp * 100)} %)`], [`${r0(z.h)}/${ma} min (${r0(z.hp * 100)} %)`, `−${r0(z.l)} min (${r0(z.lp * 100)} %)`], [`${r0(z.hp * 100)} % ${de ? 'gehalten' : 'held'}`, `${r0(z.lp * 100)} % ${de ? 'verloren' : 'lost'}`], [`${r0(z.hp * 100)} %`, `−${r0(z.lp * 100)} %`]], F_ = V_.find((v) => g.measureText(v.join('  ·  ')).width < w - LW - 14) || V_[4]; let x = LW + 2; F_.forEach((s, k) => { g.fillStyle = k === 0 ? '#6ee7b7' : k === 1 ? '#fca5a5' : '#94a3b8'; g.fillText(s, x, yy + 9); x += g.measureText(s).width; if (k < F_.length - 1) { g.fillStyle = '#64748b'; g.fillText('  ·  ', x, yy + 9); x += g.measureText('  ·  ').width; } }); g.fillStyle = 'rgba(148,163,184,.25)'; if (x + 8 < w - 8) g.fillRect(x + 8, yy + 9, w - x - 16, 1); return; }
        if (q_.l) { g.font = '600 10px Inter, system-ui'; g.fillStyle = '#fde68a'; g.fillText(q_.l, 2, yy + 7); return; }
        const L_ = bOwn[bi], o = ownerAt(bi, S.t), v = BLD[R.bd[bi][0]][2]; g.textAlign = 'left'; g.font = '11px Inter, system-ui'; g.fillStyle = '#dbe4f0'; g.fillText(cut(w < 480 ? bldName(R.bd[bi][0]).replace(/ of /, ' ') : bldName(R.bd[bi][0]), w < 480 ? 12 : 16), 14, yy + 7); g.fillStyle = o >= 0 ? C2[o] : '#64748b'; g.beginPath(); g.arc(6, yy + 7, 3.5, 0, Math.PI * 2); g.fill(); g.textAlign = 'right'; g.fillStyle = '#8fa0b8'; g.font = '10px Inter, system-ui'; g.fillText('+' + v, NW - 4, yy + 7); { const sd = gsd()[0].bot.concat(gsd()[0].top, gsd()[0].out).includes(bi) ? 0 : 1, m_ = hB(bi, sd, T_), f_ = m_ / Math.max(1, EM); g.fillStyle = f_ >= 0.7 ? '#6ee7b7' : f_ >= 0.4 ? '#fde68a' : '#fca5a5'; g.font = '600 11px Inter, system-ui'; g.fillText(`${Math.round(m_)}/${EM}${w < 480 ? '' : ' min'}`, LW - 7, yy + 7); }
        g.fillStyle = 'rgba(148,163,184,.09)'; g.fillRect(LW, yy, w - LW - 8, 15); g.textAlign = 'center'; g.font = '600 10px Inter, system-ui';
        for (let k = 0; k < L_.length; k++) { const a = L_[k][1]; if (a !== 0 && a !== 1) continue; const ta = L_[k][0], tb = k + 1 < L_.length ? L_[k + 1][0] : dur, xa = X2(ta), bw = Math.max(1.5, X2(tb) - xa - 1.5); g.fillStyle = C2[a]; rrect(g, xa, yy, bw, 15, 2.5); g.globalAlpha = 0.38; g.fill(); g.globalAlpha = 1; for (const [q2, x, y] of fullSeg(bi)) if (q2 === a && y > ta && x < tb) { const x0_ = Math.max(xa, X2(Math.max(x, ta))), x1_ = Math.min(xa + bw, X2(Math.min(y, tb)) - 1.5); if (x1_ > x0_) { rrect(g, x0_, yy, x1_ - x0_, 15, 2.5); g.fill(); } } }
      });
      if (T0) { g.fillStyle = 'rgba(7,9,15,.6)'; g.fillRect(LW, 2, X2(T0) - LW, h - 19); g.fillRect(X2(T_), 2, w - 8 - X2(T_), h - 19); } g.fillStyle = '#fde68a'; g.fillRect(X2(S.t) - 1, 0, 2, h - 17); c._at = rowAt(Q, top, LW, w);
      c._tip = (px, py) => { let row = -1; for (let i_ = 0; i_ < Q.length; i_++) if (py >= top[i_]) row = i_; const bi = Q[row] ? Q[row].b : null; if (bi == null || py > top[row] + GRH) return ''; if (px < LW) { const ln = (a) => { const L_ = fullSeg(bi).filter((x) => x[0] === a && x[2] > T0 && x[1] < T_); return L_.length ? `<br><span style="color:${COL[a].l}">${tgN(a)}</span> ${Math.round(hB(bi, a, T_))} min: ${L_.map((x) => `${clk_(Math.max(T0, x[1]))}–${clk_(Math.min(T_, x[2]))}`).join(', ')}` : ''; }; return `<b>${esc(bldName(R.bd[bi][0]))}</b> · ${de ? 'voll erobert' : 'fully captured'}${ln(0)}${ln(1) || ''}${!ln(0) && !ln(1) ? '<br>–' : ''}<br><span class="text-gold-300">📍 ${de ? 'Klick: auf der Karte zeigen' : 'Click: show on the map'}</span>`; } const t = (px - LW) / (w - LW - 8) * dur, L_ = bOwn[bi], k = lastIdx(L_, t), a = k < 0 ? -1 : L_[k][1], tb = k >= 0 && k + 1 < L_.length ? L_[k + 1][0] : dur, fs = a >= 0 ? fullSeg(bi).filter((x) => x[0] === a && x[2] > L_[k][0] && x[1] < tb) : [], fm = fs.reduce((z, x) => z + Math.min(x[2], tb) - Math.max(x[1], L_[k][0]), 0); return `<b>${esc(bldName(R.bd[bi][0]))}</b> · ${clk_(t)}<br>${a >= 0 ? `<span style="color:${COL[a].l}">${esc((R.al[a] || {}).tag)}</span> ${de ? 'von' : 'from'} ${clk_(L_[k][0])} ${de ? 'bis' : 'to'} ${clk_(tb)} (${mmss((tb - L_[k][0]) / 10)})<br>${fs.length ? `${de ? 'Punkte ab' : 'points from'} ${clk_(Math.max(fs[0][1], L_[k][0]))} · ${mmss(fm / 10)}` : (de ? 'nie voll erobert, keine Punkte' : 'never fully captured, no points')}` : (de ? 'niemand' : 'nobody')}`; };
    }
    // ---- Zähler, Uhr, Ticker, Banner
    const scoreAt = (t) => { const k = lastIdx(R.sc, t); return k < 0 ? [0, 0] : [R.sc[k][1], R.sc[k][2]]; };
    const killsAt = (t) => { const k = lastIdx(R.kl, t); return k < 0 ? [0, 0] : [R.kl[k][1], R.kl[k][2]]; };
    const srcAt = (t) => { const out = [[0, 0, 0], [0, 0, 0]]; for (const a of [0, 1]) { let k = -1; for (let i = lastIdx(R.scs, t); i >= 0; i--) if (R.scs[i][1] === a) { k = i; break; } if (k >= 0) out[a] = R.scs[k].slice(2, 5); const F_ = t >= Math.min(dur, clockEnd) - 50 && R.fin && R.fin.al && R.fin.al.find((x) => x.i === a), rest = F_ && F_.tot != null ? F_.tot - out[a][0] - out[a][1] - out[a][2] : 0; if (rest > 0 && rest <= 400) out[a][1] += rest; } return out; };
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
        const box = (l, a, b, f) => `<div class="rounded-lg bg-ink-900/70 border border-ink-800 px-2 py-1"><div class="text-[10px] text-slate-500 truncate">${l}</div><div class="text-sm font-semibold tabular-nums whitespace-nowrap"><span style="color:#60a5fa">${f ? f(a) : a}</span> <span class="text-slate-600">·</span> <span style="color:#f87171">${f ? f(b) : b}</span></div></div>`;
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
      const G = R.gd[bi]; if (!G || !G.length) return ''; const k = lastIdx(G, t); const L_ = k < 0 ? [] : G[k][1]; if (!L_.length) { const s = emptyAt(bi, t), q = s && gapsB().find((x) => x.bi === bi && x.f === s.f); return `<div class="mt-1 text-slate-400">${de ? 'Niemand in der Garnison' : 'Nobody in the garrison'}${s ? `, ${de ? 'leer seit' : 'empty for'} <b class="text-amber-200">${mmss((t - s.f) / 10)}</b>` : ''}.${q && q.L.length ? `<div class="mt-0.5 text-[11px]">${de ? 'Zuletzt drin' : 'Last inside'}: ${lastT(q)}</div>` : ''}</div>`; }
      const sum = L_.reduce((z, x) => z + x[3], 0), cp_ = capOf(bi, L_, t); return `<div class="mt-1.5 text-gold-300">🏛 ${de ? 'Garnison jetzt' : 'Garrison now'}: ${fmtN(sum)}</div>${L_.map((x, i) => `<div class="mt-0.5"><div class="flex justify-between gap-2"><span class="truncate">${i === cp_ ? '👑 ' : ''}<b style="color:${col(plTeam(x[0])).l}">${esc(plName(x[0]))}</b> <span class="text-slate-500">${heroLine(x[0], x[1], x[2])}</span></span><span class="tabular-nums text-slate-300">${fmtK(x[3])}</span></div><div class="h-1 rounded bg-ink-800 overflow-hidden"><div class="h-full" style="width:${x[4] ? Math.round(100 * x[3] / x[4]) : 0}%;background:${col(plTeam(x[0])).c}"></div></div></div>`).join('')}`;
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
    // ---- Die 5 Marsch-Plätze eines Spielers in diesem Moment: Art, Ort und (wenn zu sehen) der Marsch auf der Karte
    function slotsAt(p, t) {
      const P = outs()[p]; if (!P) return [];
      return P.sl.map((Q, k) => {
        const x = Q.find((z) => z.s <= t && t <= z.e); if (!x) { let l = null; for (const z of Q) if (z.e < t) l = z.e; return { k, off: 1, l }; }
        const L_ = x.c.q.filter((y) => y.s <= t && t <= y.e), y = L_.find((z) => z.k === 'gar') || L_.find((z) => z.k === 'gat') || L_[L_.length - 1] || x.c.q[x.c.q.length - 1], v = L_.find((z) => z.k !== 'gar' && z.k !== 'gat' && z.x >= 0 && live(R.m[z.x], t));
        return { k, h: x.c.h, y, mi: v ? v.x : -1, kd: y.hw && t >= y.hw ? 'rb' : PKO[y.k] || y.k };
      });
    }
    const nearB = (x, y) => { let b = -1, bd = 26; R.bd.forEach((q, i) => { const d = Math.hypot(q[1] - x, q[2] - y); if (d < bd) { bd = d; b = i; } }); return b; };
    function whereT(z, p, t) {   // wo steckt der Marsch gerade?
      const y = z.y; if (z.kd === 'gar') return `${de ? 'Garnison' : 'Garrison'} · ${y.x >= 0 ? esc(bLb(y.x)) : '?'}`;
      if (z.kd === 'gat') return `${de ? 'Sammeln' : 'Gathering'}${R.rs[y.x] ? ` · ${de ? 'Stufe' : 'level'} ${R.rs[y.x][0]}` : ''}`;
      if (z.kd === 'rb') return de ? 'Rückweg' : 'Way home';
      if (z.kd === 'ry') { const r = R.ry.find((q) => q[5] === y.x && q[0] <= t + 5 && t <= q[7] + 5); return `Rally${r ? ` · ${y.k === 'rw' ? (de ? 'wartet, ' : 'waiting, ') : ''}→ ${esc(ryGoal(r))}` : ''}`; }
      const m = z.mi >= 0 ? R.m[z.mi] : null, q = m && m._p, b = q ? nearB(q[0], q[1]) : -1, zn = q ? zoneAt(q[0], q[1]) : 0; return `${de ? 'Feld' : 'Field'}${m ? ` · ${mRoute(m, t) ? (de ? 'läuft' : 'moving') : (de ? 'steht' : 'standing')}${b >= 0 ? ` ${de ? 'bei' : 'at'} ${esc(bLb(b))}` : ` · ${zn ? 'Lane ' + ZN[zn] : (de ? 'Mitte' : 'mid')}`}` : ''}`;
    }
    // welcher Platz ist gerade ausgewählt? −1 = der angeklickte Marsch ist nicht mehr draußen
    function curSlot(L_, s) { if (s.m) { const i = MIX.get(s.m), k = L_.findIndex((z) => !z.off && z.mi === i); return k; } return s.nk != null && L_[s.nk] && !L_[s.nk].off ? s.nk : -1; }
    function navHtml(p, s, t) {
      const L_ = slotsAt(p, t); if (!L_.length) return ['', '']; const out = L_.filter((z) => !z.off), c = curSlot(L_, s), i = out.findIndex((z) => z.k === c), b = (d, l, x) => `<button type="button" data-alv-nav="${d}" ${out.length ? '' : 'disabled'} title="${l}" aria-label="${l}">${x}</button>`;
      return [`<div class="alv-nav">${b(-1, de ? 'voriger Marsch' : 'previous march', '◀')}<span>${de ? 'Marsch' : 'March'} <b>${i >= 0 ? i + 1 : '–'}</b>/${out.length}${s.m && plTeam(p) >= 0 && p !== s.m.p ? ` · ${esc(plName(p))}` : ''}</span>${b(1, de ? 'nächster Marsch' : 'next march', '▶')}</div>`,
        `<div class="alv-nvl"><b class="block text-slate-200 mb-1">🚩 ${de ? 'Alle Märsche von' : 'All marches of'} <span style="color:${col(plTeam(p)).l}">${esc(plName(p))}</span></b>${L_.map((z) => (z.off ? `<div class="alv-nv alv-nvo"><i style="background:rgba(239,68,68,.45)"></i><span>${de ? 'zu Hause' : 'at home'}${z.l != null ? ` ${de ? 'seit' : 'for'} ${sS((t - z.l) / 10)}` : ''}</span></div>` : `<button type="button" data-alv-nvs="${p}|${z.k}" aria-pressed="${z.k === c}" class="alv-nv"><i style="background:${PK[z.kd][1]}"></i><span><b>${prN(z.h)}</b><small>${KIC[z.kd]} ${whereT(z, p, t)}</small></span></button>`)).join('')}</div>`];
    }
    const KIC = { m: '⚔️', gar: '🏛', ry: '🔺', gat: '🌾', rb: '↩' };
    function navTo(p, k) {
      const z = slotsAt(p, S.t)[k]; if (!z || z.off) return; const fo = !!(S.follow && S.follow.m); let q = null, m = null;
      if (z.mi >= 0) { m = R.m[z.mi]; S.sel = { m, np: p, nk: k }; q = m._p; } else if (z.kd === 'gar' && R.bd[z.y.x]) { S.sel = { b: z.y.x, np: p, nk: k }; q = [R.bd[z.y.x][1], R.bd[z.y.x][2]]; }
      else { const ri = z.y.k === 'rw' ? R.ry.findIndex((r) => r[5] === z.y.x && r[0] <= S.t && S.t <= r[7]) : -1; S.sel = ri >= 0 ? { ry: ri, np: p, nk: k } : { pt: 1, np: p, nk: k }; q = z.y.z; }
      S.lastSel = '#'; if (S.pl >= 0 && S.pl !== p) S.pl = p; if (q) { glide(q[0], q[1]); if (m) flashAt(q[0], q[1], m); } if (fo && m) S.follow = { m }; press(); draw(0); detCtl();
    }
    function navStep(d) { const s = S.sel; if (!s) return; const p = s.np != null ? s.np : s.m ? (S.pl >= 0 && mine(s.m) ? S.pl : s.m.p) : -1; if (p < 0) return; const L_ = slotsAt(p, S.t), out = L_.filter((z) => !z.off); if (!out.length) return; const i = out.findIndex((z) => z.k === curSlot(L_, s)); navTo(p, out[i < 0 ? (d > 0 ? 0 : out.length - 1) : (i + d + out.length) % out.length].k); }
    // Übernimmt der angeklickte Marsch das ganze rechte Feld? Nicht, wenn ein Thema nur den angeklickten Marsch zeigen soll.
    const pickOn = () => !!S.sel && !(D.only && ['db', 'bu', 'rg', 'dm', 'ry', 'gt'].includes(S.kino ? D.f : D.k));
    const selT = (s) => (s.pt ? (de ? '👆 Angeklickter Marsch' : '👆 Clicked march') : s.m ? (s.m.mem ? (de ? '🔺 Angeklickte Rally' : '🔺 Clicked rally') : (de ? '👆 Angeklickter Marsch' : '👆 Clicked march')) : s.ry != null ? (de ? '🔺 Angeklickte Rally' : '🔺 Clicked rally') : s.b != null ? (de ? '🏛 Angeklicktes Gebäude' : '🏛 Clicked building') : (de ? '🌀 Teleport' : '🌀 Teleport'));
    function selInfo() {
      const el = $('[data-alv-sel]'), s = S.sel, t = S.t; let html = ''; const sd = $('.alv-side'), pk = !!s && pickOn() && !S.kino; if (sd && sd.classList.contains('alv-pick') !== pk) { sd.classList.toggle('alv-pick', pk); el.scrollTop = 0; }
      if (!s) html = `<span class="text-slate-400">${de ? 'Tipp: Marsch, Rally, Gebäude oder Stadt anklicken – Ticker-Meldungen auch.' : 'Tip: click a march, rally, building or city – ticker entries too.'}</span>`;
      else if (s.ry != null) html = ryBox(ryInfo()[s.ry], t);
      else if (s.m) {
        const m = s.m, tr = trAt(m.tr, t), st = t < m.s ? (de ? 'noch nicht da' : 'not yet') : t > m.e ? (m.d || m.rd ? (de ? '☠ besiegt' : '☠ defeated') : (de ? 'zurück / aufgelöst' : 'returned')) : mRoute(m, t) ? (de ? '🚶 marschiert' : '🚶 marching') : (de ? '⏸ steht' : '⏸ standing');
        const loss = m.mx ? Math.max(0, 1 - (tr || 0) / m.mx) : 0, idl = idleNow(m, t), ry = m.mem ? ryOf(m) : null;
        html = `<div class="flex flex-wrap items-center justify-between gap-2"><b class="text-[14px]" style="color:${col(m.a).l}">${esc(plName(m.p))}</b><span class="flex gap-1"><button type="button" data-alv-only="${m.p}" aria-pressed="${S.pl === m.p}" class="alv-chip text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${S.pl === m.p ? '✓ ' : ''}${de ? 'nur er' : 'only him'}</button><button type="button" data-alv-fokus="${m.p}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">${de ? 'Fokus' : 'Focus'}</button><button type="button" data-alv-cardp="${m.p}" title="${de ? 'Spieler-Karte' : 'Player card'}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-gold-300">🃏</button><button type="button" data-alv-follow title="${de ? 'folgen' : 'follow'}" class="text-[10px] px-1.5 py-0.5 rounded border border-ink-600 hover:text-sky-300">🎥</button></span></div>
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
      else if (s.pt) { const z = slotsAt(s.np, t)[s.nk]; html = `<b class="text-[14px]" style="color:${col(plTeam(s.np)).l}">${esc(plName(s.np))}</b><div class="text-slate-200 mt-0.5">${z && !z.off ? prN(z.h) : '–'}</div><div class="text-slate-400 mt-0.5">${z && !z.off ? whereT(z, s.np, t) : (de ? 'gerade nicht draußen' : 'not out right now')}</div>`; }
      if (s) { const np = s.np != null ? s.np : s.m ? (S.pl >= 0 && mine(s.m) ? S.pl : s.m.p) : -1; if (np >= 0) { const q = navHtml(np, s, t); html = q[0] + html + q[1]; } }
      if (s) html = `<div class="alv-ph"><b>${selT(s)}</b><button type="button" data-alv-unsel>— ${de ? 'minimieren' : 'minimize'}</button></div>` + html;
      if (html !== S.lastSel && !(S._hold && S.lastSel !== '#')) { const y = el.scrollTop; el.innerHTML = html; S.lastSel = html; el.scrollTop = y; }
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
      let p = n.x != null ? [n.x, n.y] : null; if (n.ms && n.ms.length && n.sk !== 49) { const q = medPos(n.ms.map((i) => R.m[i]).filter((m) => live(m, S.t)).map((m) => m._p)); if (q) p = q; } if (n.m) { S.sel = { m: n.m }; S.lastSel = '#'; swPl(n.m); if (live(n.m, S.t)) p = n.m._p; } if (!p) return;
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
      clean: { l: de ? '🧹 Aufgeräumt' : '🧹 Clean', o: { emp: false, gth: false, wpre: false, dbf: false, bfc: false, enb: false, sbar: false, hpb: false, asm: false, rgb: false, ob: true, kf: false, race: false, beam: false, ral: true, pin: false, mini: false, ban: false, skb: false, bl: false, ryl: false, arkb: false, nm: false, arr: false, rs: false, heat: true, hm: false, tr: false, ln: 'off', mar: true, tp: false, idle: false } },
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
    const garTime = (t) => { const M_ = new Map(); R.gd.forEach((G, bi) => { for (let k = 0; k < G.length; k++) { const a = Math.max(T0, G[k][0]), b = Math.min(t, k + 1 < G.length ? G[k + 1][0] : dur); if (b <= a) continue; for (const x of G[k][1]) { let q = M_.get(x[0]); if (!q) { q = { s: 0, b: new Set(), tr: 0 }; M_.set(x[0], q); } q.s += b - a; q.b.add(bi); q.tr += x[3] * (b - a); } } }); return [...M_.entries()].sort((x, y) => y[1].s - x[1].s); };
    const pinTime = (t) => { const L_ = R.pl.map((p, i) => [i, 0, 0, 0]); for (const m of R.m) { if (!m.pn || m.s > t || !L_[m.p]) continue; const x = L_[m.p]; for (let k = 0; k + 2 < m.pn.length; k += 3) { if (m.pn[k] > t) break; if (m.pn[k + 1] < T0) continue; const d = Math.min(t, m.pn[k + 1]) - Math.max(T0, m.pn[k]) + 10; x[1] += d; if (m.pn[k + 2] >= 5) x[2] += d; if (m.pn[k + 2] > x[3]) x[3] = m.pn[k + 2]; } } return L_.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]); };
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
    // ---- Wirkung von Debuffs und Buffs: was haben sie gebracht, nicht nur wie lange liefen sie
    // Kampf = Sekunden, in denen der betroffene Marsch Truppen verliert. Zusatz-Verluste = Verluste des Ziels in dieser Zeit × Anteil, den der Debuff ausmacht.
    // DEFM: Angriff, Verteidigung und Gesundheit liegen mit allen Boni grob beim Dreifachen des Grundwerts, −40 % Verteidigung sind also etwa 13 % mehr Schaden (Schätzung).
    let FXW = null; const DEFM = 3, BWL = [[0, de ? 'zählt nicht' : 'not counted'], [0.5, de ? 'schwach' : 'weak'], [1, de ? 'mittel' : 'medium'], [3, de ? 'stark' : 'strong']];
    const cbOf = (m) => { if (m._cb) return m._cb; const T = m.tr || [], L_ = []; let s = 0; for (let i = 0; i + 3 < T.length; i += 2) { const d = T[i + 1] - T[i + 3], g = T[i + 2] - T[i]; if (d > 0 && g > 0 && g <= 60) { L_.push([T[i], T[i + 2], d]); s += g; } } return (m._cb = { L: L_, s: s / 10 }); };
    const cbIn = (m, f, e) => { const L_ = cbOf(m).L; let lo = 0, hi = L_.length; while (lo < hi) { const md = (lo + hi) >> 1; if (L_[md][1] <= f) lo = md + 1; else hi = md; } let s = 0, l = 0; for (let i = lo; i < L_.length && L_[i][0] < e; i++) { const o = Math.min(e, L_[i][1]) - Math.max(f, L_[i][0]); if (o > 0) { s += o; l += L_[i][2] * o / (L_[i][1] - L_[i][0]); } } return [s / 10, l]; };
    const bufWt = (h) => (CTX.gar && CTX.gar.bw ? CTX.gar.bw(enH(h)) : 1);
    function fxAll() {
      if (FXW) return FXW; const D = new Map(), B = new Map(), P_ = R.pl.map(() => ({ ex: 0, pv: 0, rg: 0, si: 0, s: 0, cs: 0, bs: 0, bc: 0, bp: 0 }));
      const row = (M, p, h) => { const k = p + '|' + h; let q = M.get(k); if (!q) { q = { p, h, nm: plName(p), hn: heroName(h), ex: 0, pv: 0, rg: 0, si: 0, s: 0, cs: 0, n: new Set(), T: new Map() }; M.set(k, q); } return q; };
      R.m.forEach((m, mi) => {
        if (m.a !== 0 && m.a !== 1) return; const dt = m.dt || [], g_ = (i) => dt[i] || 0, tk = g_(4) + g_(5) + g_(6) + g_(7), dl = g_(0) + g_(1) + g_(2) + g_(3), nT = tk ? (g_(4) + g_(5)) / tk : 0.5, nD = dl ? (g_(0) + g_(1)) / dl : 0.5, cb = cbOf(m), rate = cb.s > 0 && m.dg ? (m.dg[0] || 0) / cb.s : 0;
        for (const x of m.dbf || []) {
          const c = R.m[x[0]]; if (!c || c.a === m.a || !R.pl[c.p]) continue; const ty = x[2], v = x[3] || 0; let s = 0, cs = 0, ls = 0, n = 0; for (let k = 5; k + 2 < x.length; k += 3) { s += (x[k + 1] - x[k]) / 10; const z = cbIn(m, x[k], x[k + 1]); cs += z[0]; ls += z[1]; n += x[k + 2]; }
          let ex = 0, pv = 0, rg = 0, si = 0; const u = Math.min(0.9, v), f = Math.min(0.5, v / DEFM);
          if (ty === 10102) ex = ls * v / (1 + v); else if (ty === 10106) ex = ls * nT * v / (1 + v); else if (ty === 10107) ex = ls * (1 - nT) * v / (1 + v); else if (ty === 15102 || ty === 17402) ex = ls * 0.25 * v / (1 + v); else if (ty === 4050 || ty === 5020) ex = ls * f;
          else if (ty === 3050) pv = rate * cs * f / (1 - f); else if (ty === 3052) pv = rate * cs * 0.5 * f / (1 - f); else if (ty === 10003) pv = rate * cs * u / (1 - u); else if (ty === 10009) pv = rate * cs * nD * u / (1 - u);
          else if (ty === 12007) rg = n * v; else if (ty === 9001) si = cs;
          const q = row(D, c.p, x[1]), z = P_[c.p]; for (const o of [q, z]) { o.ex += ex; o.pv += pv; o.rg += rg; o.si += si; o.s += s; o.cs += cs; } q.n.add(mi); const tk_ = ty + '|' + v, w = q.T.get(tk_) || [0, 0, 0, 0]; w[0] += s; w[1] += ex + pv; w[2] += rg; w[3] += cs; q.T.set(tk_, w);
        }
        for (const x of m.bu || []) { const c = R.m[x[0]]; if (!c || c.a !== m.a || !R.pl[c.p]) continue; let s = 0, cs = 0; for (let k = 2; k + 2 < x.length; k += 3) { s += (x[k + 1] - x[k]) / 10; cs += cbIn(m, x[k], x[k + 1])[0]; } const q = row(B, c.p, x[1]), z = P_[c.p]; q.s += s; q.cs += cs; q.n.add(mi); z.bs += s; z.bc += cs; z.bp += cs * bufWt(x[1]) / 60; }
      });
      return (FXW = { D: [...D.values()], B: [...B.values()], P: P_ });
    }
    const fxMin = (s) => (s >= 90 ? Math.round(s / 60) + (de ? ' Min.' : ' min') : Math.round(s) + ' s'), fxSk = (rg) => (rg >= 50 ? (rg / 1000).toLocaleString(de ? 'de-DE' : 'en-US', { maximumFractionDigits: rg >= 1e5 ? 0 : 1 }) : '–');
    function fxHtml() {
      const X = fxAll(), hasD = (R.v || 0) >= 7 && X.D.length; let o = '';
      if (hasD) {
        const kp = tmL().map((a) => { const L_ = X.D.filter((q) => plTeam(q.p) === a), sum = (k) => L_.reduce((z, q) => z + q[k], 0), s = sum('s') || 1; return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="alv-kg">${kpi(de ? 'Zusatz-Verluste beim Gegner' : 'extra enemy losses', '≈ ' + fmtK(sum('ex')), de ? 'durch Verteidigung runter und „kassiert mehr“' : 'from defense down and “takes more”', '#86efac')}${kpi(de ? 'verhinderte eigene Verluste' : 'own losses prevented', '≈ ' + fmtK(sum('pv')), de ? 'durch Angriff runter und „macht weniger“' : 'from attack down and “deals less”', '#93c5fd')}${kpi(de ? 'gestohlene Skills' : 'skills stolen', fxSk(sum('rg')), de ? 'abgezogene Wut ÷ 1.000' : 'rage removed ÷ 1,000', '#fde68a')}${kpi(de ? 'davon im Kampf' : 'while fighting', Math.round(100 * sum('cs') / s) + ' %', de ? 'der Debuff-Zeit traf einen kämpfenden Marsch' : 'of the debuff time hit a fighting march')}</div></div>`; }).join('');
        const top = (q) => { const L_ = [...q.T.entries()].sort((x, y) => y[1][1] - x[1][1] || y[1][2] - x[1][2] || y[1][0] - x[1][0]).slice(0, 2); return L_.map(([k]) => { const [c, v] = k.split('|').map(Number); return `<span class="whitespace-nowrap">${dbIc(c)} ${esc(dbLbl(c, v))}</span>`; }).join(', '); };
        const rows = X.D.filter((q) => okT(plTeam(q.p)) && q.s >= 30).map((q) => Object.assign(q, { w: q.ex + q.pv, sk: q.rg / 1000, cp: q.s ? q.cs / q.s : 0 }));
        o += `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3 mb-3">${kp}</div>` + sec('🕸 ' + (de ? 'Debuffs: was haben sie gebracht?' : 'Debuffs: what did they achieve?'), tbl('fxd', [['nm', de ? 'Spieler' : 'Player', (q) => pN(q.p), 1], ['hn', de ? 'Kommandant' : 'Commander', (q) => esc(q.hn), 1], ['w', de ? 'Wirkung' : 'Effect', (q) => (q.w >= 500 ? `<b class="text-white">≈ ${fmtK(q.w)}</b>` : gN('–')), -1, de ? 'Zusatz-Verluste + verhinderte Verluste, in Truppen (Schätzung)' : 'extra losses + prevented losses, in troops (estimate)'], ['ex', de ? 'Zusatz-Verluste' : 'Extra losses', (q) => (q.ex >= 500 ? `<span class="text-emerald-300">${fmtK(q.ex)}</span>` : gN('–')), -1, de ? 'Truppen, die der Gegner nur wegen des Debuffs zusätzlich verloren hat' : 'troops the enemy lost only because of the debuff'], ['pv', de ? 'verhindert' : 'Prevented', (q) => (q.pv >= 500 ? `<span class="text-sky-300">${fmtK(q.pv)}</span>` : gN('–')), -1, de ? 'eigene Verluste, die der Debuff verhindert hat' : 'own losses the debuff prevented'], ['sk', de ? 'Skills gestohlen' : 'Skills stolen', (q) => (q.rg >= 50 ? `<span class="text-amber-200">${fxSk(q.rg)}</span>` : gN('–')), -1, de ? 'abgezogene Wut ÷ 1.000 (ein Skill braucht 1.000 Wut)' : 'rage removed ÷ 1,000 (a skill needs 1,000 rage)'], ['cp', de ? 'im Kampf' : 'In fights', (q) => `${cV(q.cp, 0.5, 0.25)} ${gN((de ? 'von ' : 'of ') + fxMin(q.s))}`, -1, de ? 'So viel der Wirkdauer lag auf einem Marsch, der gerade gekämpft hat. Der Rest ging ins Leere.' : 'Share of the duration that sat on a march that was fighting. The rest was wasted.'], ['tp', de ? 'vor allem' : 'mostly', top, 1]], rows, { so: ['w', -1], n: 12, at: (q) => `data-alv-cardp="${q.p}"`, none: de ? 'Keine Debuffs gefunden.' : 'No debuffs found.' }), '', 'mt-1', 'fxd');
      }
      const BR = X.B.filter((q) => okT(plTeam(q.p)) && q.s >= 30).map((q) => Object.assign(q, { wt: bufWt(q.h), pt: q.cs * bufWt(q.h) / 60, cp: q.s ? q.cs / q.s : 0, nn: q.n.size })), wN = (v) => (BWL.find((x) => x[0] === v) || [v, '×' + v])[1], set = CTX.gar && CTX.gar.can && CTX.gar.can() && CTX.gar.bset;
      if (X.B.length) {
        o += sec('🤝 ' + (de ? 'Buffs auf eigene Märsche' : 'Buffs on own marches'), tbl('fxb', [['nm', de ? 'Spieler' : 'Player', (q) => pN(q.p), 1], ['hn', de ? 'Kommandant' : 'Commander', (q) => esc(q.hn), 1], ['pt', de ? 'Buff-Punkte' : 'Buff points', (q) => `<b class="text-white">${d1(q.pt)}</b>`, -1, de ? 'Minuten auf kämpfenden Märschen × Wertung des Kommandanten' : 'minutes on fighting marches × rating of the commander'], ['wt', de ? 'Wertung' : 'Rating', (q) => `<span class="${q.wt >= 3 ? 'text-emerald-300' : q.wt <= 0 ? 'text-slate-500' : q.wt < 1 ? 'text-amber-200' : ''}">${wN(q.wt)}</span>`, -1], ['cp', de ? 'im Kampf' : 'In fights', (q) => `${cV(q.cp, 0.5, 0.25)} ${gN((de ? 'von ' : 'of ') + fxMin(q.s))}`, -1], ['nn', de ? 'Märsche' : 'Marches', (q) => q.nn, -1]], BR, { so: ['pt', -1], n: 10, at: (q) => `data-alv-cardp="${q.p}"`, none: de ? 'Keine Buffs gefunden.' : 'No buffs found.' }), '', '', 'fxb');
        const H_ = new Map(); for (const q of X.B) H_.set(q.h, (H_.get(q.h) || 0) + q.cs); const HL = [...H_.entries()].filter((x) => x[1] >= 20).sort((x, y) => y[1] - x[1]);
        if (HL.length) o += foldL('bufw', '⚙️ ' + (de ? 'Wie stark ist der Buff welches Kommandanten?' : 'How strong is each commander’s buff?'), () => `<div class="text-[11px] text-slate-400 mb-1.5">${de ? 'Das Spiel schickt bei Buffs nicht mit, was sie bewirken. Deshalb startet jeder Kommandant mit „mittel“.' : 'The game does not send what a buff does, so every commander starts at “medium”.'} ${set ? (de ? 'Anklicken stellt um und gilt für euer ganzes Kingdom, in jedem Replay.' : 'Click to change; applies to your whole kingdom in every replay.') : (de ? 'Festgelegt von eurem Ark-Leader.' : 'Set by your Ark leader.')}</div><div class="space-y-1">${HL.map(([h, s]) => `<div class="flex flex-wrap items-center gap-2 text-xs"><span class="w-44 truncate">${esc(heroName(h))} <span class="text-slate-500">${fxMin(s)}</span></span>${set ? segB(`data-alv-bufw="${h}" data-alv-bufv`, BWL, bufWt(h)) : `<span class="alv-sb">${wN(bufWt(h))}</span>`}</div>`).join('')}</div>`);
      }
      if (hasD || X.B.length) o += note(de ? 'So wird gerechnet: Es zählt nur die Zeit, in der der betroffene Marsch gerade Truppen verliert (Kampf). „Kassiert mehr Schaden +X %“ und „macht weniger Schaden −X %“ gehen mit ihrem Wert ein. Bei Angriff, Verteidigung und Gesundheit ist angenommen, dass ein Marsch mit allen Boni beim Dreifachen des Grundwerts liegt (−40 % Verteidigung sind dann etwa 13 % mehr Schaden). Die Zahlen sind deshalb Schätzungen zum Vergleichen, keine Werte aus dem Spiel. Tempo, weniger Heilung, Brennen und „Zerrissen“ haben keinen sicheren Wert und zählen nur bei „im Kampf“.' : 'How it is calculated: only the time counts in which the affected march is losing troops (fighting). “Takes more damage +X%” and “deals less damage −X%” count with their value. For attack, defense and health a march is assumed to be at three times the base value with all bonuses (−40% defense is then about 13% more damage). So these are estimates for comparing, not values from the game. Speed, less healing, burn and “sundered” have no reliable value and only count for “in fights”.');
      return o;
    }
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
      const T1 = V === 'pl' ? tbl('rg_pl', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], cF, cC, cS, cD, cK, cU, ['e', de ? 'verloren beim Besiegtwerden' : 'lost when defeated', (r) => pct(r.e), 1]], by((x) => x.p).map((r) => Object.assign(r, { p: r.L[0].p, nm: plName(r.L[0].p), low: r.nc < 20 })), { so: ['c', 1], n: 15, hc: { f: 1, c: 1, s: -1, u: -1, e: 1 }, key: (r) => r.p, sub: (r) => tbl('rgx' + r.p, [cT, cH, cF, cC, cS, cD, cK, cU], r.L.map(one_), { so: ['t', 1], n: 20, at: (q) => `data-alv-mj="${q.i}"` }) + `<div class="mt-1.5"><button type="button" data-alv-cardp="${r.p}" class="px-2 py-0.5 rounded-md border border-ink-600 hover:text-gold-300">🃏 ${de ? 'Spieler-Karte' : 'Player card'}</button></div>` })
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
      host.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('[data-alv-dbody],[data-alv-wbody],[data-alv-sel]')) { S._hold = true; const off = () => { window.removeEventListener('pointerup', off); window.removeEventListener('pointercancel', off); setTimeout(() => { S._hold = false; }, 80); }; window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off); } }, true); }
    // ---- Statistik
    // ======================================================================
    //  Statistik unter der Karte: ein Bauplan für alle Tabellen, eine Team-Auswahl für alle Reiter
    // ======================================================================
    const TDE = de ? { my: 'Deine Auswahl, gespeichert in deinem Konto und in jedem Replay gleich', sum: 'Das Wichtigste zuerst: warum es so ausging, die größten Probleme und die Besten', mid: 'Score, Ark-Engagement und Truppen in der Mitte', fill: 'Wer Garnisonen und Rallys gefüllt hat, wie viel und ob rechtzeitig', end: 'Endstand, woher die Punkte kommen und die Auszeichnungen', bld: 'Wer hielt was wie lange, warum ging es verloren und jeder Kampf an einem Gebäude', sit: 'Wer saß wann in welchem Gebäude, war es ein richtiger Garnisons-Leader, und wer ist rausgegangen', rally: 'Start, Ankunft, wer dabei war, auf wen gewartet wurde und ob sie geklappt hat', gat: 'Punkte aus Proviant, Wellen, Reste auf der Karte und verlorene Ladungen', hl: 'Gespeicherte und automatisch gefundene Szenen zum Anspringen', en: 'Energie beider Teams, alle gezündeten Skills und der Rechner', as: 'Jeder Einsatz, wen er getroffen und was er gebracht hat', tb: 'Welche Team-Verstärkung wann lief, und jeder Kampf gegen Anubis', pl: 'Alle Spieler in einer Tabelle, mit Trade', eff: 'Gesamtnote; Spieler anklicken zeigt seine Hauptmärsche', card: 'Alles zu einem Spieler, verglichen mit seinem Team', mar: 'Wie schnell der nächste Marsch losgeht, wie viele draußen sind, wer AFK war', cmp: 'Zwei Spieler nebeneinander', duel: 'Wer gegen wen gewinnt und wer eingekesselt wurde', plan: 'Euer Plan gegen das, was wirklich passiert ist', rg: 'Wie schnell der erste Skill kommt und wie oft danach gezündet wird', hit: 'Wie viele Gegner die Flächen-Skills treffen', cmd: 'Welche Kommandanten-Paare am meisten gebracht haben, mit Trade', best: 'Die stärksten einzelnen Märsche', dt: 'Normaler Angriff, Konter und Skills im Vergleich', buf: 'Wer anderen mit Buffs und Debuffs geholfen hat' }
      : { my: 'Your selection, saved in your account and the same in every replay', sum: 'The most important first: why it ended like this, the biggest problems and the best players', mid: 'Score, Ark engagement and troops in the middle', fill: 'Who filled garrisons and rallies, how much and whether in time', end: 'Final result, where the points come from and the awards', bld: 'Who held what for how long, why it was lost and every fight at a building', sit: 'Who sat in which building when, was it a real garrison leader, and who left', rally: 'Start, arrival, who joined, who it waited for and whether it worked', gat: 'Points from provisions, waves, leftovers on the map and lost loads', hl: 'Saved and automatically found scenes to jump to', en: 'Energy of both teams, every skill used and the calculator', as: 'Every use, whom it hit and what it achieved', tb: 'Which team boost ran when, and every fight against Anubis', pl: 'All players in one table, with trade', eff: 'Overall grade; click a player for the main marches', card: 'Everything about one player, compared with the team', mar: 'How fast the next march leaves, how many are out, who was AFK', cmp: 'Two players side by side', duel: 'Who wins against whom and who got surrounded', plan: 'Your plan compared with what really happened', rg: 'How fast the first skill comes and how often it fires after that', hit: 'How many enemies area skills hit', cmd: 'Which commander pairs achieved most, with trade', best: 'The strongest single marches', dt: 'Normal attack, counter and skills compared', buf: 'Who helped others with buffs and debuffs' };
    const TOLD = { src: 'end', trade: 'pl', idle: 'mar', speed: 'mar', pin: 'duel', aoe: 'hit' };   // frühere Reiter → wo es jetzt steht
    const sT = () => (S.tt === 0 || S.tt === 1 ? S.tt : -1), okT = (a) => (a === 0 || a === 1) && (sT() < 0 || sT() === a), tmL = () => [0, 1].filter(okT), tgN = (a) => esc((R.al[a] || {}).tag || (a ? 'B' : 'A'));
    const pN = (p) => (p >= 0 && R.pl[p] ? `<span ${p === S.pl ? 'class="alv-mep"' : ''} style="color:${col(plTeam(p)).l}">${esc(plName(p))}</span>` : '–'), prN = (h) => (h && h[0] ? esc(heroName(h[0])) + (h[1] ? ' <span class="text-slate-500">+</span> ' + esc(heroName(h[1])) : '') : '–'), gN = (v) => `<span class="text-slate-500">${v}</span>`, ck = (t) => mmss(Math.max(0, clockEnd - t) / 10), sS = (v) => (v == null ? '–' : v >= 60 ? mmss(v) : Math.round(v) + ' s'), d1 = (v) => (v == null ? '–' : v.toFixed(1).replace('.', DZ));
    const jB = (t, x, mi, cl) => `<button type="button" data-alv-jt="${Math.round(t)}|${mi == null ? -1 : mi}" class="tabular-nums whitespace-nowrap hover:text-gold-300 ${cl || ''}">▶ ${x == null ? ck(t) : x}</button>`;
    const segB = (at, L_, cur) => `<span class="alv-seg">${L_.map(([v, l]) => `<button type="button" ${at}="${v}" aria-pressed="${String(v) === String(cur)}" class="alv-chip">${l}</button>`).join('')}</span>`;
    const sec = (ti, x, r, c, id) => `<section class="${c || 'mt-4'}" ${id ? `data-sk="${id}"` : ''}><div class="flex flex-wrap items-center justify-between gap-2 mb-1"><h4 class="font-semibold text-sm text-slate-100">${ti}</h4>${r || ''}</div>${x}</section>`;
    const fold = (id, ti, x) => `<details class="alv-fo mt-3" data-alv-fo="${id}" ${(S.fo || {})[id] ? 'open' : ''}><summary>${ti}</summary><div class="pt-2">${x()}</div></details>`;
    const foldL = (id, ti, f) => ((S.fo || {})[id] ? fold(id, ti, f) : `<details class="alv-fo mt-3" data-alv-fo="${id}"><summary>${ti}</summary></details>`);   // Inhalt wird erst beim Öffnen gerechnet
    const none = (x) => `<div class="text-xs text-slate-400 py-1">${x}</div>`, note = (x) => `<div class="text-[10px] text-slate-500 mt-1">${x}</div>`;
    const kpi = (l, v, s, c) => `<div class="alv-kpi"><div class="alv-kl">${l}</div><div class="alv-kv" ${c ? `style="color:${c}"` : ''}>${v}</div>${s ? `<div class="alv-ks">${s}</div>` : ''}</div>`;
    // Tabelle: Spalten [Schlüssel, Titel, Anzeige(Zeile), Richtung (−1 = groß zuerst), Erklärung]. Kopf anklicken sortiert, lange Listen zeigen erst die wichtigsten Zeilen.
    //   o: n = Zeilen am Anfang, so = [Schlüssel, Richtung], at(r) = Attribut der Zeile, key(r) + sub(r) = aufklappbares Feld, no = nicht sortierbar
    function tbl(id, cols, rows, o) {
      o = o || {}; const all = rows.length, so = (S.ts || {})[id] || o.so || [cols[0][0], cols[0][3] || 1], [k, d] = so; (S.so_ = S.so_ || {})[id] = so; if (!all) return none(o.none || (de ? 'Noch nichts.' : 'Nothing yet.'));
      if (!o.no) rows = rows.slice().sort((a, b) => (a.low ? 1 : 0) - (b.low ? 1 : 0) || (a[k] == null ? 1 : 0) - (b[k] == null ? 1 : 0) || (typeof a[k] === 'string' && typeof b[k] === 'string' ? a[k].localeCompare(b[k]) : (a[k] || 0) - (b[k] || 0)) * d);
      const n = o.n || 12, op = !!(S.more || {})[id], long = all > n + 3, HC = o.hc ? heatOf(rows, o.hc) : null, me = S.pl >= 0 ? rows.find((r) => r.p === S.pl) : null; if (long && !op) { rows = rows.slice(0, n); if (me && !rows.includes(me)) rows.push(me); } const cur = (S.op || {})[id], card = cols.length > 4 && !o.no, pt_ = (x) => esc(String(x).replace(/<[^>]*>/g, ''));
      const tr = (r) => { const ky = o.key ? String(o.key(r)) : null, open = ky != null && o.sub && cur === ky, at = ky != null && o.sub ? `data-alv-op="${id}|${esc(ky)}" aria-expanded="${open}"` : o.at ? o.at(r) : '';
        return `<tr class="border-t border-ink-800 ${at ? 'cursor-pointer hover:bg-ink-900/60' : ''} ${open ? 'alv-opn' : ''} ${me === r ? 'alv-me' : ''}" ${at} ${r.low ? `style="opacity:.6" title="${de ? 'wenig Daten' : 'little data'}"` : ''}>${cols.map(([ck_, l_, f], j) => `<td class="px-1.5 py-1 whitespace-nowrap ${j ? 'tabular-nums' : ''}" ${card && j ? `data-l="${pt_(l_)}"` : ''} ${HC && HC[ck_] ? HC[ck_](r) : ''}>${!j && o.sub ? `<span class="text-slate-500 inline-block w-3">${open ? '▾' : '▸'}</span>` : ''}${f(r)}</td>`).join('')}</tr>${open ? `<tr class="alv-sr"><td colspan="${cols.length}" class="p-0"><div class="alv-sbx">${o.sub(r)}</div></td></tr>` : ''}`; };
      const srt = card ? `<label class="alv-cs">${de ? 'Sortieren nach' : 'Sort by'} <select data-alv-sos="${id}">${cols.map(([c, l, , dd], j) => (l === '#' || cols.findIndex((q) => q[0] === c) !== j ? '' : `<option value="${c}|${dd || -1}" ${c === k ? 'selected' : ''}>${pt_(l)}</option>`)).join('')}</select></label>` : '';
      return `${srt}<div class="overflow-x-auto ${op && all > 25 ? 'max-h-[34rem] overflow-y-auto' : ''}"><table class="w-full text-xs ${card ? 'alv-ct' : ''}"><thead><tr class="text-slate-400">${cols.map(([c, l, , dd, ti]) => (o.no ? `<th class="text-left px-1.5 py-1 whitespace-nowrap font-medium" ${ti ? `title="${esc(ti)}"` : ''}>${l}</th>` : `<th class="alv-th text-left px-1.5 py-1 whitespace-nowrap font-medium" data-alv-ts="${c}|${dd || -1}|${id}" ${ti ? `title="${esc(ti)}"` : ''} aria-sort="${k === c ? (d > 0 ? 'ascending' : 'descending') : 'none'}">${l}${k === c ? (d > 0 ? ' ▲' : ' ▼') : ''}</th>`)).join('')}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>${long ? `<button type="button" data-alv-more="${id}" class="alv-more">${op ? (de ? 'Weniger zeigen' : 'Show less') : (de ? `Alle ${all} zeigen` : `Show all ${all}`)}</button>` : ''}`;
    }
    // Farben in Tabellen: bestes Drittel grün, letztes Drittel rot (je weiter vorn oder hinten, desto kräftiger). hc: Schlüssel → −1 mehr ist besser, 1 weniger ist besser. Null bei „mehr ist besser“ bleibt ohne Farbe.
    function heatOf(rows, hc) {
      const o = {}; for (const k of Object.keys(hc)) { const b = hc[k], V = rows.filter((r) => !r.low && Number.isFinite(r[k]) && !(b < 0 && !r[k])).map((r) => r[k]).sort((x, y) => (x - y) * -b), n = V.length; if (n < 6 || V[0] === V[n - 1]) continue;
        o[k] = (r) => { const v = r[k]; if (r.low || !Number.isFinite(v) || (b < 0 && !v)) return ''; const i = V.indexOf(v), j = V.lastIndexOf(v), q = (i + j) / 2 / (n - 1); return q >= 0.667 ? `style="background:rgba(16,185,129,${(0.07 + (q - 0.667) * 0.5).toFixed(2)})"` : q <= 0.333 ? `style="background:rgba(239,68,68,${(0.07 + (0.333 - q) * 0.45).toFixed(2)})"` : ''; }; }
      return o;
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
    const cR = (C, t) => cAt(C, t) - (T0 ? cAt(C, T0) : 0), ksR = (i, t) => { const a = ksAt(i, t); if (!T0) return a; const b = ksAt(i, T0); return [Math.max(0, a[0] - b[0]), Math.max(0, a[1] - b[1])]; }, srcR = (t) => { const a = srcAt(t); if (!T0) return a; const b = srcAt(T0); return a.map((x, i) => x.map((v, k) => Math.max(0, v - b[i][k]))); };
    const TAB = {};
    // ======================================================================
    //  🛡 Wer saß wo drin? Garnisonen je Gebäude: wer, wie lange, richtiger Leader oder nicht, und wann und warum es leer war
    // ======================================================================
    const enH = (id) => { const h = HN[id]; return h ? h[1] || h[0] : ''; }, isG = (a, b) => !!(CTX.gar && CTX.gar.is(enH(a), enH(b))), sitK = (x) => x[0] + '|' + x[1] + '|' + x[2];
    // Name eines Gebäudes, eindeutig: in Klammern steht, auf wessen Seite der Karte es liegt; Outposts bekommen Nummern wie im Diagramm. sh = kurz, ohne Seite
    let BLB = null; const bLb = (bi, sh) => { if (!BLB) { BLB = R.bd.map((b) => [bldName(b[0]), bldName(b[0])]); gsd().forEach((q, a) => { for (const k of ['bot', 'top', 'out']) q[k].forEach((i, n) => { const b = BLB[i], tg = (R.al[a] || {}).tag || ''; if (k === 'out') { if (q.out.length > 1) b[0] = b[1] = b[0] + ' ' + ('①②③④⑤⑥'[n] || n + 1); } else if (BLD[R.bd[i][0]][2] === 20) b[0] += ` ${LNN[k]} (${tg})`; else b[0] += ` (${tg})`; }); }); } return BLB[bi] ? BLB[bi][sh ? 1 : 0] : '?'; };
    const bBt = (bi, t) => `<button type="button" data-alv-bmap="${bi}${t == null ? '' : '|' + Math.round(t)}" class="hover:text-gold-300 whitespace-nowrap" title="${de ? 'auf der Karte zeigen' : 'show on the map'}">📍 ${esc(bLb(bi))}</button>`;
    // Wer führt die Garnison? Ab Format 9 steht der Leader fest vorn; davor nur, wenn jemand allein drin ist oder ein Kampfbericht ihn nennt. −1 = nicht bekannt
    function capOf(bi, M, t) {
      if (M.length < 2) return M.length - 1; const k = M.findIndex((x) => x[5]); if (k >= 0) return k;
      let b = -1, bd = 3000; for (const g of R.gb || []) { if (g[0] !== bi || !(g[4] >= 0)) continue; const q = R.ge[g[4]], d = t < g[1] ? g[1] - t : t > g[2] ? t - g[2] : 0; if (!q || d >= bd) continue; const i = M.findIndex((x) => x[0] === q[0] && x[1] === q[1]); if (i >= 0) { b = i; bd = d; } } return b;
    }
    // je Gebäude: Abschnitte { f, e, a = Team, M = Leute am Anfang, M1 = am Ende, c = wer führt, z = Zustand }
    //   z: e = leer, g = richtiger Leader führt, u = richtiger Leader drin (wer führt, ist nicht bekannt), y = richtiger Leader drin, es führt aber ein anderer, r = kein Garnisons-Leader drin
    let SITB = null, STAY = null, GAPB = null;
    const sitAll = () => SITB || (SITB = R.bd.map((b, bi) => {
      if (!BLD[b[0]] || !BLD[b[0]][2]) return []; const G = R.gd[bi] || [], T_ = [...new Set([...G.map((x) => x[0]), ...bOwn[bi].map((x) => x[0])])].filter((t) => t < tEndM).sort((x, y) => x - y), o = [];
      T_.forEach((t, i) => { const a = ownerAt(bi, t), e = i + 1 < T_.length ? T_[i + 1] : tEndM; if (a !== 0 && a !== 1) return; const k = lastIdx(G, t), M = (k < 0 ? [] : G[k][1]).filter((x) => plTeam(x[0]) === a), ms = M.map(sitK).sort().join(','); let c = capOf(bi, M, t); const p = o[o.length - 1];
        if (p && p.e === t && p.a === a && p.ms === ms && (c < 0 || p.c < 0 || sitK(M[c]) === p.ck)) { p.e = e; p.M1 = M; if (p.c < 0 && c >= 0) { p.c = p.M.findIndex((x) => sitK(x) === sitK(M[c])); p.ck = sitK(M[c]); } return; }
        o.push({ bi, f: t, e, a, M, M1: M, c, ck: c >= 0 ? sitK(M[c]) : '', ms }); });
      for (const s of o) { const g = s.M.map((x) => isG(x[1], x[2])); s.z = !s.M.length ? 'e' : s.c >= 0 && (g[s.c] || isG(s.M[s.c][1], s.M[s.c][2])) ? 'g' : !g.some(Boolean) ? 'r' : s.c < 0 ? 'u' : 'y'; } return o;
    }));
    const sitAt = (bi, t) => { const L_ = sitAll()[bi] || []; for (const s of L_) if (s.f <= t && t < s.e) return s; return null; }, emptyAt = (bi, t) => { const s = sitAt(bi, t); return s && s.z === 'e' ? s : null; };
    const inGar = (bi, t, p) => { const G = R.gd[bi]; if (!G || !G.length) return false; const k = lastIdx(G, t); return k >= 0 && G[k][1].some((x) => x[0] === p); };
    // Warum ist dieser Marsch nicht mehr drin? Nimmt den nächsten Abschnitt desselben Marsches
    const LEFT = de ? { dead: '☠ besiegt', lost: '☠ mit dem Gebäude verloren', home: '↩ heimgelaufen', move: '➜ umgezogen', field: '⚔️ ins Feld gegangen', gat: '🌾 zum Sammeln', ry: '🔺 in eine Rally', end: 'bis zum Ende drin' } : { dead: '☠ defeated', lost: '☠ lost with the building', home: '↩ went home', move: '➜ moved', field: '⚔️ into the field', gat: '🌾 to gather', ry: '🔺 into a rally', end: 'inside until the end' };
    function whyOut(p, h1, h2, bi, t) {
      const P = outs()[p], sg = P && P.by.get(pairK([h1, h2])), c = sg && (sg.seg || []).find((x) => x.s <= t + 5 && x.e >= t - 80 && x.q.some((y) => y.k === 'gar' && y.x === bi && y.s < t)); if (!c) return ['home'];
      const A = c.q.filter((y) => y.e > t + 5 && y.s >= t - 60 && !(y.k === 'gar' && y.x === bi && y.s <= t)).sort((a, b) => a.s - b.s); if (!A.length) return [c.dead ? 'dead' : 'home']; const f = A[0], g = A.find((y) => y.k === 'gar' && y.s - t < 2400);
      if (f.k === 'rb' || (f.k === 'tot' && f.e - f.s < 60)) return ['dead']; if (g && g.x !== bi && g.x >= 0) return ['move', g.x]; if (A.some((y) => y.k === 'gat' && y.s - t < 1800)) return ['gat']; if (f.k === 'ry' || f.k === 'rw') return ['ry']; if (f.k === 'm' && f.hw && f.hw - f.s < 80) return ['home']; return ['field'];
    }
    const leftT = (w) => `<span class="whitespace-nowrap ${w[0] === 'dead' || w[0] === 'lost' ? 'text-red-300' : 'text-slate-300'}">${LEFT[w[0]]}${w[0] === 'move' ? ` ${de ? 'zu' : 'to'} ${esc(bLb(w[1]))}` : ''}</span>`;
    // jeder einzelne Aufenthalt: wer, wo, von, bis, Truppen, wie lange geführt, warum raus
    const stays = () => STAY || (STAY = (() => {
      const o = []; sitAll().forEach((L_, bi) => { const op = new Map(); let pe = -1, pa = -1;
        const cl = (k, t, lost) => { const s = op.get(k); op.delete(k); s.e = t; s.d = (t - s.f) / 10; s.w = t >= tEndM - 10 ? ['end'] : lost ? ['lost'] : whyOut(s.p, s.h[0], s.h[1], bi, t); if (s.d >= 1) o.push(s); };
        for (const s of L_) { if (pe >= 0 && (s.f > pe || s.a !== pa)) for (const k of [...op.keys()]) cl(k, pe, true); const now_ = new Set(s.M.map(sitK)); for (const k of [...op.keys()]) if (!now_.has(k)) cl(k, s.f, false);
          s.M.forEach((x) => { const k = sitK(x), y = s.M1.find((z) => sitK(z) === k) || x; let q = op.get(k); if (!q) { q = { bi, nm: bLb(bi), p: x[0], pn: plName(x[0]), h: [x[1], x[2]], a: s.a, f: s.f, n0: x[3], n1: x[3], ld: 0, un: 0, g: isG(x[1], x[2]) ? 1 : 0, L: [] }; op.set(k, q); } q.n1 = y[3]; const d = (s.e - s.f) / 10; if (s.c < 0) q.un += d; else if (s.ck === k) { q.ld += d; q.L.push([s.f, s.e]); } });
          pe = s.e; pa = s.a; }
        for (const k of [...op.keys()]) cl(k, pe, pe < tEndM - 10); }); return o; })());
    // Zeiten ohne Garnison: wer war zuletzt drin, warum ist er weg, was kam danach
    const gapsB = () => GAPB || (GAPB = (() => {
      const o = []; sitAll().forEach((L_, bi) => L_.forEach((s, i) => { if (s.z !== 'e') return; const pv = L_[i - 1], nx = L_[i + 1], q = { bi, nm: bLb(bi), a: s.a, f: s.f, e: s.e, d: (s.e - s.f) / 10, L: [], nx: ['end'] };
        if (pv && pv.a === s.a && pv.e === s.f) q.L = pv.M1.map((x) => ({ p: x[0], h: [x[1], x[2]], w: whyOut(x[0], x[1], x[2], bi, s.f) }));
        if (nx && nx.f === s.e && nx.a === s.a) q.nx = ['in', nx.M]; else if (s.e < tEndM - 10) { const l = losses().find((x) => x.bi === bi && Math.abs(x.t - s.e) <= 40); q.nx = ['lost', l || null]; } o.push(q); })); return o; })());
    const oneM = (q) => q.nx[0] === 'lost' && q.nx[1] && q.nx[1].A.length === 1 && !q.nx[1].A[0].mem;   // ein einzelner Marsch hat gereicht
    const lastT = (q) => (q.L.length ? q.L.map((x) => `<div>${pN(x.p)} ${gN(prN(x.h))} · ${leftT(x.w)}</div>`).join('') : `<span class="text-slate-400">${de ? 'seit der Eroberung niemand' : 'nobody since the capture'}</span>`);
    const nextT = (q) => { const n = q.nx; if (n[0] === 'end') return `<span class="text-slate-400">${de ? 'leer bis zum Ende' : 'empty until the end'}</span>`; if (n[0] === 'in') return `${de ? 'wieder besetzt' : 'manned again'}: ${n[1].slice(0, 2).map((x) => pN(x[0])).join(', ')}${n[1].length > 2 ? ' +' + (n[1].length - 2) : ''}`; const l = n[1], tg = `<b style="color:${COL[1 - q.a].l}">${tgN(1 - q.a)}</b>`; return `<span class="text-red-300">💔 ${de ? 'verloren an' : 'lost to'}</span> ${oneM(q) ? `${pN(l.A[0].p)} <span class="alv-pl">${de ? 'ein einzelner Marsch' : 'a single march'}</span>` : `${tg}${l && l.A.length ? ` ${gN(l.A.length + ' ' + (l.A.length === 1 ? (l.A[0].mem ? 'Rally' : de ? 'Marsch' : 'march') : (de ? 'Märsche' : 'marches')))}` : ''}`}`; };
    const SITC = { g: '#22c55e', u: '#22c55e', y: '#eab308', r: '#ef4444', e: '#64748b' }, SITN = de ? { g: '✅ Garnisons-Leader führt', u: '✅ Garnisons-Leader drin (wer führt, ist nicht bekannt)', y: '⚠️ Garnisons-Leader drin, aber ein anderer führt', r: '❌ kein Garnisons-Leader', e: 'leer' } : { g: '✅ garrison leader leads', u: '✅ garrison leader inside (who leads is unknown)', y: '⚠️ garrison leader inside, but someone else leads', r: '❌ no garrison leader', e: 'empty' };
    const sitS = (a, t) => { const o = { g: 0, u: 0, y: 0, r: 0, e: 0 }; for (const L_ of sitAll()) for (const s of L_) if (s.a === a) { const d = Math.min(s.e, t) - Math.max(s.f, T0); if (d > 0) o[s.z] += d; } return o; };
    TAB.sit = (t) => {
      if (!R.gd.some((G) => G && G.length)) return none(de ? 'Dieses Replay enthält keine Garnisonen. Bitte einmal neu einlesen.' : 'This replay has no garrisons. Please read it in once more.');
      const kp = tmL().map((a) => { const q = sitS(a, t), all = q.g + q.u + q.y + q.r + q.e || 1, in_ = q.g + q.u + q.y + q.r || 1, Gp = gapsB().filter((x) => x.a === a && x.f <= t && x.e >= T0 && (Math.min(x.e, t) - Math.max(x.f, T0)) >= 600); const W_ = new Map(); sitAll().forEach((L_, bi) => { for (const s of L_) if (s.a === a && (s.z === 'r' || s.z === 'y')) { const d = Math.min(s.e, t) - Math.max(s.f, T0); if (d > 0) W_.set(bi, (W_.get(bi) || 0) + d); } }); const wb = [...W_.entries()].sort((x, y) => y[1] - x[1])[0], wp = Math.round(100 * (q.r + q.y) / in_), o1 = Gp.filter(oneM).length;
        const say = (wp >= 1 ? (de ? `In <b class="${wp >= 20 ? 'text-red-300' : 'text-white'}">${wp} %</b> der besetzten Zeit führte ein falscher Kommandant${wb ? `, am längsten in ${bBt(wb[0], null)} (${mmss(wb[1] / 10)})` : ''}.` : `For <b class="${wp >= 20 ? 'text-red-300' : 'text-white'}">${wp}%</b> of the manned time a wrong commander was leading${wb ? `, longest in ${bBt(wb[0], null)} (${mmss(wb[1] / 10)})` : ''}.`) : (de ? 'Es führte immer ein richtiger Garnisons-Leader.' : 'A right garrison leader was always leading.'))
          + ' ' + (Gp.length ? (de ? `<b class="text-white">${Gp.length}×</b> stand ein Gebäude über 1 Minute leer${o1 ? `, <b class="text-red-300">${o1}×</b> davon reichte dem Gegner ein einzelner Marsch` : ''}.` : `<b class="text-white">${Gp.length}×</b> a building stood empty for over 1 minute${o1 ? `, in <b class="text-red-300">${o1}</b> of them a single enemy march was enough` : ''}.`) : (de ? 'Kein Gebäude stand über 1 Minute leer.' : 'No building stood empty for over 1 minute.'));
        return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="text-xs text-slate-200 leading-snug mb-2">${say}</div><div class="alv-kg">${kpi(de ? 'richtiger Leader' : 'right leader', Math.round(100 * (q.g + q.u) / in_) + ' %', de ? 'der besetzten Zeit' : 'of the manned time', '#86efac')}${kpi(de ? 'falscher Kommandant' : 'wrong commander', mmss((q.r + q.y) / 10), Math.round(100 * (q.r + q.y) / in_) + ' %', q.r + q.y > in_ * 0.2 ? '#fca5a5' : '')}${kpi(de ? 'leer gestanden' : 'stood empty', mmss(q.e / 10), `${Math.round(100 * q.e / all)} % ${de ? 'der gehaltenen Zeit' : 'of the held time'}`)}${kpi(de ? 'über 1 min leer' : 'empty over 1 min', Gp.length + '×', `${Gp.filter(oneM).length}× ${de ? 'an einen Marsch verloren' : 'lost to one march'}`)}</div></div>`; }).join('');
      const lg = [['g', de ? 'Garnisons-Leader' : 'garrison leader'], ['y', de ? 'richtiger Kommandant sitzt drin, aber ein anderer führt' : 'right commander inside, but someone else leads'], ['r', de ? 'falscher Kommandant' : 'wrong commander'], ['e', de ? 'leer' : 'empty']].map(([k, l]) => `<span><span class="inline-block w-4 h-2.5 rounded-sm align-[-1px] mr-1" style="${k === 'e' ? 'border:1px dashed #94a3b8' : `background:${SITC[k]}`}"></span>${l}</span>`).join('');
      let o = `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3 mb-3">${kp}</div>` + sec('🛡 ' + (de ? 'Wer saß wo drin?' : 'Who sat where?'), `<canvas data-alv-ch data-alv-sit class="w-full cursor-pointer" role="img" aria-label="${de ? 'Wer saß wann in welchem Gebäude' : 'Who sat in which building when'}" style="height:${grw().reduce((z, q) => z + q.h, 0) + 24}px"></canvas><div class="flex flex-wrap gap-x-3 text-[11px] text-slate-400 mt-1">${lg}<span><span class="inline-block w-4 h-1 rounded-sm align-[2px] mr-1" style="background:linear-gradient(90deg,${C2[0]} 50%,${C2[1]} 50%)"></span>${de ? 'Strich unten = Team' : 'line below = team'}</span></div>`, '', 'mt-1', 'sit');
      // wer zählt als Garnisons-Leader? Für Ark-Leader direkt umschaltbar
      { const M_ = new Map(); for (const s of stays()) if (s.ld > 0 && s.f <= t && s.e >= T0) { const q = M_.get(s.h[0]) || { d: 0, x: 0 }; q.d += s.ld; if (!isG(s.h[0], 0) && s.g) q.x = s.h[1]; M_.set(s.h[0], q); } const L_ = [...M_.entries()].filter((x) => x[1].d >= 20).sort((x, y) => y[1].d - x[1].d), set = CTX.gar && CTX.gar.can && CTX.gar.can();
        if (L_.length) o += foldL('sitc', '⚙️ ' + (de ? 'Welche Kommandanten zählen als Garnisons-Leader?' : 'Which commanders count as garrison leaders?'), () => `<div class="text-[11px] text-slate-400 mb-1.5">${set ? (de ? 'Anklicken schaltet um und gilt für euer ganzes Kingdom, in jedem Replay. Dieselbe Liste steht im Admin unter „Kommandanten-Liste“ (Rolle Garnison).' : 'Click to switch; applies to your whole kingdom in every replay. The same list is in Admin under “Commander list” (role Garrison).') : (de ? 'Festgelegt von eurem Ark-Leader.' : 'Set by your Ark leader.')}</div><div class="flex flex-wrap gap-1.5">${L_.map(([h, q]) => { const on = isG(h, 0), tx = `${on ? '✅' : '❌'} ${esc(heroName(h))} <span class="opacity-70 tabular-nums">${mmss(q.d)}</span>${q.x ? ` <span class="opacity-70">(✅ ${de ? 'mit' : 'with'} ${esc(heroName(q.x))})</span>` : ''}`; return set ? `<button type="button" data-alv-garh="${h}" aria-pressed="${on}" class="alv-sb ${on ? 'alv-sbg' : ''}">${tx}</button>` : `<span class="alv-sb ${on ? 'alv-sbg' : ''}">${tx}</span>`; }).join('')}</div>`); }
      const fp = S.sitP == null ? -1 : S.sitP, fb = S.sitB == null ? -1 : S.sitB, fk = S.sitK || 'all', A = stays().filter((s) => s.f <= t && s.e >= T0 && okT(s.a)), pl = [...new Set(A.map((s) => s.p))].sort((a, b) => plTeam(a) - plTeam(b) || plName(a).localeCompare(plName(b))), sl = (k, v, all, L_) => `<select data-alv-sitf="${k}" class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs min-w-0 max-w-full"><option value="-1">${all}</option>${L_.map(([i, l]) => `<option value="${i}" ${i === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      const B_ = [...bOrd(0), ...bOrd(1)], rows0 = A.filter((s) => (fp < 0 || s.p === fp) && (fb < 0 || s.bi === fb) && (fk === 'all' || (fk === 'bad' ? s.ld >= 5 && !s.g : s.ld > 0)) && s.d >= 10), rows = S.sitAll ? rows0.map((s) => Object.assign(s, { sn: s.w[0] })) : rows0.filter((s) => s.d >= 30 && Math.max(s.n0, s.n1) >= 20000).map((s) => Object.assign(s, { sn: s.w[0] })), hid = rows0.length - rows.length, hC = [['f', de ? 'rein' : 'in', (s) => jB(s.f, ck(s.f)), 1], ['e', de ? 'raus' : 'out', (s) => ck(s.e), 1], ['d', de ? 'Dauer' : 'Time', (s) => `<b class="text-white">${mmss(s.d)}</b>`, -1]];
      const cap = (s) => (s.ld > 0 ? `<span class="${s.g ? 'text-emerald-300' : 'text-red-300'}">👑 ${mmss(s.ld)}</span>` : s.un > 0 ? gN(de ? 'nicht bekannt' : 'unknown') : gN(de ? 'nein' : 'no')), gC = ['g', de ? 'Garnisons-Leader' : 'Garrison leader', (s) => (s.g ? '✅' : `<span class="${s.ld > 0 ? '' : 'opacity-50'}">❌</span>`), -1], cC = ['ld', de ? 'hat geführt' : 'led for', cap, -1], tC = ['n0', de ? 'Truppen' : 'Troops', (s) => `${fmtK(s.n0)} → ${fmtK(s.n1)}`, -1], wC = ['sn', de ? 'raus, weil' : 'left because', (s) => leftT(s.w), 1];
      o += sec('👥 ' + (de ? 'Jeder Aufenthalt' : 'Every stay'), `<div class="flex flex-wrap items-center gap-1.5 mb-2">${sl('P', fp, de ? 'Alle Spieler' : 'All players', pl.map((p) => [p, `${plName(p)} (${(R.al[plTeam(p)] || {}).tag || ''})`]))}${sl('B', fb, de ? 'Alle Gebäude' : 'All buildings', B_.map((i) => [i, bLb(i)]))}${segB('data-alv-sitk', [['all', de ? 'Alle' : 'All'], ['cap', '👑 ' + (de ? 'nur wer geführt hat' : 'only who led')], ['bad', '❌ ' + (de ? 'nur falsche' : 'only wrong')]], fk)}${hid || S.sitAll ? `<button type="button" data-alv-sitall class="alv-sb ${S.sitAll ? 'alv-sbon' : ''}" aria-pressed="${!!S.sitAll}">${S.sitAll ? (de ? '✓ alle gezeigt' : '✓ showing all') : (de ? `+ ${hid} kurze oder winzige zeigen` : `+ show ${hid} short or tiny ones`)}</button>` : ''}</div>${S.sitAll ? '' : `<div class="text-[10px] text-slate-500 mb-1">${de ? 'Ohne Aufenthalte unter 30 Sekunden und ohne Märsche unter 20.000 Truppen.' : 'Without stays under 30 seconds and marches under 20,000 troops.'}</div>`}` + tbl('sit', [...hC, ['nm', de ? 'Gebäude' : 'Building', (s) => bBt(s.bi, s.f), 1], ['pn', de ? 'Spieler' : 'Player', (s) => pN(s.p), 1], ['h', de ? 'Marsch' : 'March', (s) => prN(s.h), 1], gC, cC, tC, wC], rows, { so: ['f', 1], n: 12, none: de ? 'Nichts gefunden.' : 'Nothing found.' }), '', '', 'sitl');
      const G_ = gapsB().filter((q) => q.f <= t && q.e >= T0 && okT(q.a) && q.d >= 10 && (fb < 0 || q.bi === fb) && (fp < 0 || q.L.some((x) => x.p === fp))).map((q) => Object.assign(q, { ls: q.L.length ? plName(q.L[0].p) : '', nn: q.nx[0] === 'lost' ? (oneM(q) ? 0 : 1) : q.nx[0] === 'in' ? 2 : 3 }));
      o += sec('🕳 ' + (de ? 'Leere Gebäude: wer ist rausgegangen?' : 'Empty buildings: who left?'), tbl('sitg', [['f', de ? 'leer ab' : 'empty from', (q) => jB(q.f, ck(q.f)), 1], ['d', de ? 'wie lange' : 'how long', (q) => `<b class="${q.d >= 180 ? 'text-red-300' : q.d >= 60 ? 'text-amber-200' : 'text-white'}">${mmss(q.d)}</b>`, -1], ['nm', de ? 'Gebäude' : 'Building', (q) => bBt(q.bi, q.f), 1], ['a', 'Team', (q) => `<b style="color:${COL[q.a].l}">${tgN(q.a)}</b>`, 1], ['ls', de ? 'zuletzt drin' : 'last inside', lastT, 1], ['nn', de ? 'danach' : 'then', nextT, 1]], G_, { so: ['d', -1], n: 10, none: de ? 'Kein Gebäude stand länger als 10 Sekunden leer.' : 'No building stood empty for more than 10 seconds.' }), '', '', 'sitg');
      const P_ = new Map(); for (const s of A) { let q = P_.get(s.p); if (!q) { q = { p: s.p, nm: plName(s.p), s: 0, ok: 0, bad: 0, n: 0, L: [] }; P_.set(s.p, q); } q.s += s.d; q.n++; if (s.g) q.ok += s.ld; else q.bad += s.ld; q.L.push(s); }
      o += sec('👤 ' + (de ? 'Je Spieler' : 'Per player'), tbl('sitp', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'in Garnison' : 'in garrison', (r) => `<b class="text-white">${mmss(r.s)}</b>`, -1, de ? 'alle seine Märsche zusammen' : 'all marches added up'], ['ok', de ? '✅ richtig geführt' : '✅ led correctly', (r) => (r.ok ? `<span class="text-emerald-300">${mmss(r.ok)}</span>` : '–'), -1, de ? 'geführt mit einem Garnisons-Leader' : 'led with a garrison leader'], ['bad', de ? '❌ falsch geführt' : '❌ led wrongly', (r) => (r.bad ? `<span class="text-red-300">${mmss(r.bad)}</span>` : '–'), -1, de ? 'geführt mit einem anderen Kommandanten' : 'led with another commander'], ['n', de ? 'wie oft' : 'how often', (r) => r.n + '×', -1]], [...P_.values()], { so: ['s', -1], n: 10, key: (r) => r.p, sub: (r) => tbl('sitx' + r.p, [...hC, ['nm', de ? 'Gebäude' : 'Building', (s) => bBt(s.bi, s.f), 1], ['h', de ? 'Marsch' : 'March', (s) => prN(s.h), 1], cC, wC], r.L.filter((s) => s.d >= 10), { so: ['f', 1], n: 12 }) }), '', '', 'sitp');
      return o + note(de ? `Grün = der Marsch, der die Garnison führt, hat einen Garnisons-Leader als Hauptkommandant. Wer nur auffüllt, darf jeden Kommandanten haben. „Leer“ heißt: Das Gebäude gehört dem Team, aber niemand steht drin. Aufenthalte unter 10 Sekunden stehen nicht in den Listen.${(R.v || 0) < 9 ? ' Dieses Replay ist noch im alten Format: Sind mehrere Leute drin, ist der Leader nur aus Kampfberichten bekannt. Lies es einmal neu ein („📂 Matches“), dann stimmt es überall.' : ''}` : `Green = the march leading the garrison has a garrison leader as primary commander. Fillers may use any commander. “Empty” means the team owns the building but nobody is inside. Stays under 10 seconds are not listed.${(R.v || 0) < 9 ? ' This replay is still in the old format: with several people inside, the leader is only known from battle reports. Read it in once more (“📂 Matches”) to get it right everywhere.' : ''}`);
    };
    const garNew = () => { SITB = STAY = GAPB = null; FXW = null; BFL.clear(); if (['sit', 'my', 'buf', 'card', 'bld'].includes(S.tabStat)) { statKey = ''; keepSt(); } draw(0); };   // Liste der Garnisons-Leader hat sich geändert
    function drawSit() {
      const q = cvs('[data-alv-sit]'); if (!q) return; const { c, g, w, h } = q, LW = gLW(w), T_ = S._st || S.t, X2 = (t) => LW + (t / dur) * (w - LW - 8), Q = grw(), top = [], A = sitAll(); let y0_ = 2; for (const q_ of Q) { top.push(y0_); y0_ += q_.h; } axisT(g, X2, 2, h - 17, h - 8, w);
      Q.forEach((q_, row) => {
        const yy = top[row] + 2, bi = q_.b; g.textAlign = 'left'; if (q_.a != null) { g.font = 'bold 11px Inter, system-ui'; g.fillStyle = COL[q_.a].l; g.fillText((de ? 'Seite ' : 'Side of ') + ((R.al[q_.a] || {}).tag || ''), 2, yy + 9); g.textAlign = 'right'; g.fillStyle = '#94a3b8'; g.font = '600 10px Inter, system-ui'; g.fillText(de ? 'leer' : 'empty', LW - 7, yy + 9); return; }
        if (q_.l) { g.font = '600 10px Inter, system-ui'; g.fillStyle = '#fde68a'; g.fillText(q_.l, 2, yy + 7); return; }
        g.font = '11px Inter, system-ui'; g.fillStyle = '#dbe4f0'; const nm = bLb(bi, 1); g.fillText(w < 480 ? cut(nm.replace(/ of /, ' '), 15) : nm, 2, yy + 7); const em = A[bi].reduce((z, s) => z + (s.z === 'e' && okT(s.a) ? Math.max(0, Math.min(s.e, T_) - Math.max(s.f, T0)) : 0), 0) / 10; g.textAlign = 'right'; g.font = '600 11px Inter, system-ui'; g.fillStyle = em >= 180 ? '#fca5a5' : em >= 60 ? '#fde68a' : '#64748b'; g.fillText(em >= 1 ? mmss(em) : '–', LW - 7, yy + 7);
        g.fillStyle = 'rgba(148,163,184,.07)'; g.fillRect(LW, yy, w - LW - 8, 15);
        for (const s of A[bi]) { const xa = X2(s.f), bw = X2(s.e) - xa; if (bw < 0.2) continue; const b1 = Math.max(0.8, bw - (bw > 3 ? 1 : 0)); g.globalAlpha = okT(s.a) ? 1 : 0.18;
          if (s.z === 'e') { if (bw > 2) { g.strokeStyle = 'rgba(148,163,184,.75)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(xa + 0.5, yy + 0.5, Math.max(1, b1 - 1), 11); g.setLineDash([]); if (bw > 30) { g.textAlign = 'center'; g.font = '10px Inter, system-ui'; g.fillStyle = '#94a3b8'; g.fillText(de ? 'leer' : 'empty', xa + bw / 2, yy + 6.5); } } }
          else { g.fillStyle = SITC[s.z]; const al = g.globalAlpha; g.globalAlpha = al * (s.z === 'u' ? 0.5 : 0.78); g.fillRect(xa, yy, b1, 12); g.globalAlpha = al; const L_ = s.c >= 0 ? s.M[s.c] : s.M[0], n = plName(L_[0]); if (bw > 26) { g.font = '600 10px Inter, system-ui'; g.textAlign = 'left'; const V_ = [`${n} · ${heroName(L_[1])}${s.M.length > 1 ? ' +' + (s.M.length - 1) : ''}`, `${n}${s.M.length > 1 ? ' +' + (s.M.length - 1) : ''}`, n], tx = V_.find((x) => g.measureText(x).width < bw - 8); if (tx) { g.lineWidth = 3; g.strokeStyle = 'rgba(7,9,15,.8)'; g.lineJoin = 'round'; g.strokeText(tx, xa + 4, yy + 6.5); g.fillStyle = '#fff'; g.fillText(tx, xa + 4, yy + 6.5); } } }
          g.fillStyle = C2[s.a]; g.fillRect(xa, yy + 12.5, b1, 2.5); g.globalAlpha = 1; } });
      if (T0) { g.fillStyle = 'rgba(7,9,15,.6)'; g.fillRect(LW, 2, X2(T0) - LW, h - 19); g.fillRect(X2(T_), 2, w - 8 - X2(T_), h - 19); } g.fillStyle = '#fde68a'; g.fillRect(X2(S.t) - 1, 0, 2, h - 17); c._at = rowAt(Q, top, LW, w);
      c._tip = (px, py) => { const z = c._at(px, py); if (!z || z.bi == null) return ''; const nm = `<b>${esc(bLb(z.bi))}</b>`, go = `<br><span class="text-gold-300">📍 ${de ? 'Klick: auf der Karte zeigen' : 'Click: show on the map'}</span>`; if (z.t == null) return nm + go; const s = sitAt(z.bi, z.t); if (!s) return `${nm} · ${clk_(z.t)}<br>${de ? 'gehört niemandem' : 'owned by nobody'}${go}`; const hd = `${nm} · ${clk_(z.t)}<br><span style="color:${COL[s.a].l}">${tgN(s.a)}</span> · ${SITN[s.z]}<br><span class="text-slate-400">${clk_(s.f)} – ${clk_(s.e)} (${mmss((s.e - s.f) / 10)})</span>`;
        if (s.z === 'e') { const q_ = gapsB().find((x) => x.bi === z.bi && x.f === s.f); return hd + (q_ ? `<br>${de ? 'zuletzt drin' : 'last inside'}: ${lastT(q_)}${nextT(q_)}` : '') + go; } return hd + s.M.slice(0, 7).map((x, i) => `<br>${i === s.c ? '👑 ' : ''}${pN(x[0])} ${gN(prN([x[1], x[2]]))} ${fmtK(x[3])}${isG(x[1], x[2]) ? ' ✅' : ''}`).join('') + (s.M.length > 7 ? `<br>+${s.M.length - 7}` : '') + go; };
    }
    TAB.end = (t) => {
      const F = R.fin; let o = '';
      if (T0) { const K = [0, 1].map((a) => tKills(a, t) - tKills(a, T0)), P_ = srcR(t); o += `<div class="max-w-3xl mx-auto text-sm">${duoHead()}${duoRow(de ? 'Punkte in diesem Zeitraum' : 'Points in this period', P_[0].reduce((x, y) => x + y, 0), P_[1].reduce((x, y) => x + y, 0), fmtN)}${SRCN.map((n, k) => duoRow(n, P_[0][k], P_[1][k], fmtN)).join('')}${duoRow('Kills', K[0], K[1], fmtN)}</div>`; }
      else if (F && F.al.length === 2) {
        const A = [0, 1].map((i) => F.al.find((a) => a.i === i) || {}), win = A[0].tot === A[1].tot ? -1 : A[0].tot > A[1].tot ? 0 : 1, row = (l, k) => (k === 'heal' && !A[0][k] && !A[1][k] ? '' : duoRow(l, A[0][k], A[1][k], fmtN));
        o += `<div class="text-center text-sm mb-1">${win >= 0 ? `🏆 <b style="color:${COL[win].l}">${esc(R.al[win].tag)}</b> ${de ? 'gewinnt' : 'wins'}` : ''}${F.mvp >= 0 ? ` · ⭐ MVP <b style="color:${col(plTeam(F.mvp)).l}">${esc(plName(F.mvp))}</b>` : ''}</div><div class="max-w-3xl mx-auto text-sm">${duoHead()}${row(de ? 'Gesamtpunkte' : 'Total score', 'tot')}${row('Ark of Osiris', 'ark')}${row(de ? 'Besetzung' : 'Occupation', 'occ')}${row(de ? 'Proviant' : 'Provisions', 'prov')}${row('Kills', 'kills')}${row(de ? 'Schwer verwundet' : 'Severely wounded', 'sev')}${row(de ? 'Geheilt' : 'Healed', 'heal')}${row('Teleports', 'tp')}</div>`;
      } else o += none(de ? 'Kein Endstand im Replay (Match nicht bis zum Ende geladen).' : 'No final result in the replay.');
      const v = srcR(t), sum = v.map((x) => x.reduce((p, q) => p + q, 0)), mxs = Math.max(1, ...sum);
      o += sec(`📈 ${de ? 'Woher die Punkte kommen' : 'Where the points come from'} <span class="text-slate-400 font-normal text-xs">${T0 ? `${ck(T0)} – ${ck(t)}` : t >= dur ? (de ? 'ganzes Match' : 'whole match') : (de ? 'bis ' : 'until ') + ck(t)}</span>`, `<div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300 mb-1.5">${SRCN.map((n, k) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${SRCC[k]}"></span>${n}</span>`).join('')}</div>
          <div class="space-y-1.5 mb-4 text-xs">${[0, 1].map((a) => `<div class="grid grid-cols-[4rem_1fr_4rem] items-center gap-2"><b class="truncate" style="color:${COL[a].l}">${tgN(a)}</b><div class="flex gap-[2px] h-5" style="width:${Math.max(4, 100 * sum[a] / mxs)}%">${v[a].map((x, k) => (x ? `<div class="h-full rounded-sm flex items-center justify-center overflow-hidden text-[10px] font-semibold text-white" style="width:${100 * x / Math.max(1, sum[a])}%;background:${SRCC[k]}" title="${SRCN[k]}: ${fmtN(x)}">${x / mxs > 0.09 ? fmtN(x) : ''}</div>` : '')).join('')}</div><b class="tabular-nums text-right text-white">${fmtN(sum[a])}</b></div>`).join('')}</div>
          <div class="grid md:grid-cols-3 gap-3">${SRCN.map((n, k) => `<div><div class="flex items-baseline justify-between gap-2 text-xs mb-0.5"><span class="font-semibold text-slate-200">${n}</span><span class="tabular-nums"><span style="color:${COL[0].l}">${fmtN(v[0][k])}</span> <span class="text-slate-600">:</span> <span style="color:${COL[1].l}">${fmtN(v[1][k])}</span></span></div><canvas data-alv-ch data-alv-src="${k}" class="w-full h-40 cursor-pointer" role="img" aria-label="${n}: ${fmtN(v[0][k])} : ${fmtN(v[1][k])}"></canvas></div>`).join('')}</div>`);
      if (R.sc.length > 5) o += turnHtml(t);
      const aw = AWARDS.filter((x) => okT(plTeam(x[2]))); if (F && aw.length && !T0) o += sec(`🏅 ${de ? 'Auszeichnungen' : 'Awards'}`, `<div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2">${aw.map((x) => `<button type="button" data-alv-cardp="${x[2]}" class="text-left rounded-xl border border-ink-700 bg-ink-950/60 px-2.5 py-2 hover:border-gold-500/60 flex gap-2 items-center"><span class="text-2xl">${x[0]}</span><span class="min-w-0"><span class="block text-[10px] text-slate-400">${esc(x[1])}</span><span class="block font-semibold text-sm truncate" style="color:${col(plTeam(x[2])).l}">${esc(plName(x[2]))}</span><span class="block text-[10px] text-slate-300 truncate">${esc(x[3])}</span></span></button>`).join('')}</div>`);
      return o;
    };
    // ======================================================================
    //  🔀 Wendepunkte: wo der Vorsprung in die andere Richtung lief, und warum
    // ======================================================================
    let TURNV = null;
    function turns() {   // [{ t, w = Team, das ab hier Boden gutmacht, a / b = Vorsprung-Gewinn je Minute davor / danach (aus Sicht von w), ld = Führungswechsel }]
      if (TURNV) return TURNV; const st = 100, w = 30, n = Math.floor(tEndM / st), D = [], C = []; for (let i = 0; i <= n; i++) { const s = scoreAt(i * st); D.push(s[0] - s[1]); } if (n < 60 || !R.sc.length) return (TURNV = []);
      const all = scoreAt(tEndM), per = (all[0] + all[1]) / Math.max(1, (tEndM - ph1) / 600), min_ = Math.max(40, per * 0.09);
      for (let i = Math.ceil((ph1 + 3000) / st); i <= n - 20; i++) { const j = Math.min(n, i + w), k = Math.max(0, i - w), a = (D[i] - D[k]) / ((i - k) / 6), b = (D[j] - D[i]) / ((j - i) / 6), s = Math.sign(b); if (!s || a * s > Math.abs(b) * 0.2 || Math.abs(b) < min_ || Math.abs(b - a) < min_ * 2) continue; C.push({ i, v: Math.abs(b - a), w: s > 0 ? 0 : 1, a: a * s, b: b * s }); }
      C.sort((x, y) => y.v - x.v); const o = []; for (const c of C) { if (o.length >= 5) break; if (o.some((x) => Math.abs(x.i - c.i) < 36)) continue; o.push(c); }
      let l = 0; const LD = []; for (let i = 0; i <= n; i++) { const s = Math.sign(D[i]); if (s && l && s !== l && Math.max(...scoreAt(i * st)) > all[0] * 0.03) LD.push([i, s > 0 ? 0 : 1]); if (s) l = s; }
      for (const c of o) { const q = LD.find((x) => x[1] === c.w && x[0] >= c.i - 6 && x[0] <= c.i + 60); if (q) c.ld = q[0] * st; }
      return (TURNV = o.sort((x, y) => x.i - y.i).map((c, k) => ({ k: k + 1, t: c.i * st, w: c.w, a: c.a, b: c.b, ld: c.ld || 0, d: D[c.i] })));
    }
    // Gründe: Gebäude, die in dieser Zeit voll übernommen wurden, abgelieferte Arche, Ark-Skills und das Kill-Verhältnis
    function turnWhy(q) {
      if (q.why) return q.why; const a = q.w, f = q.t - 1200, e = Math.min(tEndM, q.t + 3000), o = [], tg = (x) => (R.al[x] || {}).tag || '?', B_ = [], F_ = (i, x, t) => fullSeg(i).some((z) => z[0] === x && z[1] <= t && t < z[2]);
      R.bd.forEach((b, i) => { const v = BLD[b[0]] ? BLD[b[0]][2] : 0; if (!v) return; const s = fullSeg(i).find((z) => z[0] === a && z[1] >= f && z[1] <= q.t + 1800); if (s && !F_(i, a, f) && s[2] - s[1] > 600) B_.push({ i, v, t: s[1], hard: F_(i, 1 - a, f) || fullSeg(i).some((z) => z[0] === 1 - a && z[2] >= f && z[2] <= s[1]) }); }); B_.sort((x, y) => y.v * (y.hard ? 2 : 1) - x.v * (x.hard ? 2 : 1));
      if (B_.length) o.push({ ic: '🏛', tx: `${B_.slice(0, 3).map((x) => `${bLb(x.i)} (+${x.v}, ${ck(x.t)})`).join(', ')}${B_.length > 3 ? ` +${B_.length - 3}` : ''} ${de ? 'übernommen' : 'captured'}`, bi: B_[0].i, t: B_[0].t });
      else { const L_ = R.bd.map((b, i) => ({ i, v: BLD[b[0]] ? BLD[b[0]][2] : 0 })).filter((x) => x.v && F_(x.i, 1 - a, f) && !F_(x.i, 1 - a, Math.min(tEndM - 10, q.t + 900))).sort((x, y) => y.v - x.v); if (L_.length) o.push({ ic: '💔', tx: `${tg(1 - a)} ${de ? 'verliert' : 'loses'} ${L_.slice(0, 3).map((x) => `${bLb(x.i)} (+${x.v})`).join(', ')}` }); }
      for (const x of R.ev) if (x[1] === 'ark2' && x[2] === a && x[0] >= q.t - 200 && x[0] <= e) { o.push({ ic: '🏺', tx: `${de ? 'Arche abgeliefert' : 'Ark delivered'} (${ck(x[0])})`, t: x[0] }); break; }
      const S_ = (R.as || []).filter((u) => u[1] === a && u[0] >= q.t - 1200 && u[0] <= q.t + 1200 && SKI[u[2]] && SKI[u[2]][4] === 'own' && u[7].length >= 8); if (S_.length) o.push({ ic: '✨', tx: S_.slice(0, 2).map((u) => `${skillName(u[2])} (${ck(u[0])}, ${u[7].length} ${de ? 'Märsche' : 'marches'})`).join(', '), t: S_[0][0] });
      const K = [a, 1 - a].map((x) => tKills(x, Math.min(tEndM, q.t + 1800)) - tKills(x, Math.max(0, q.t - 900))), r = (K[0] + 1) / (K[1] + 1); if (K[0] > 2e5 && r > 1.2) o.push({ ic: '⚔️', tx: `Kills ${fmtK(K[0])} : ${fmtK(K[1])}` });
      const em = losses().filter((l) => l.a === 1 - a && l.t >= f && l.t <= q.t + 1200 && l.why[0] === 'empty').length; if (em >= 2) o.push({ ic: '🕳', tx: de ? `${tg(1 - a)} verlor ${em} Gebäude mit leerer Garnison` : `${tg(1 - a)} lost ${em} buildings with an empty garrison` });
      return (q.why = o);
    }
    const sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '±') + fmtN(Math.abs(Math.round(v))), turnT = (q) => (R.al[q.w] || {}).tag + (q.ld ? (de ? ' dreht das Match' : ' turns the match around') : (de ? ' macht Boden gut' : ' gains ground'));
    const turnHtml = (t) => {
      const L_ = turns().filter((q) => q.t >= T0 && q.t <= t); if (!turns().length) { const s = scoreAt(tEndM), a = s[0] >= s[1] ? 0 : 1; return sec('🔀 ' + (de ? 'Wendepunkte' : 'Turning points'), none(de ? `Kein Wendepunkt: <b style="color:${COL[a].l}">${tgN(a)}</b> hat den Vorsprung durchgehend ausgebaut.` : `No turning point: <b style="color:${COL[a].l}">${tgN(a)}</b> kept extending the lead.`), '', '', 'turn'); }
      return sec('🔀 ' + (de ? 'Wendepunkte' : 'Turning points'), `<canvas data-alv-ch data-alv-turn class="w-full cursor-pointer block" style="height:170px" role="img" aria-label="${de ? 'Vorsprung im Verlauf mit Wendepunkten' : 'Lead over time with turning points'}"></canvas>` + (L_.length ? `<div class="grid md:grid-cols-2 gap-2 mt-2">${L_.map((q) => `<div class="alv-tb" style="border-color:${COL[q.w].c}88"><button type="button" data-alv-jt="${Math.max(0, Math.round(q.t - 100))}|-1" class="block w-full text-left hover:text-gold-300"><span class="alv-tn" style="background:${C2[q.w]}">${q.k}</span> <b class="tabular-nums">▶ ${ck(q.t)}</b> <b style="color:${COL[q.w].l}">${esc(turnT(q))}</b>${q.ld ? ` <span class="alv-pl">🔄 ${de ? 'Führung um' : 'lead at'} ${ck(q.ld)}</span>` : ''}</button><div class="text-[11px] text-slate-300 mt-0.5">${de ? `${esc(tgN(q.w))} holte ab hier <b class="text-emerald-300">${fmtN(Math.round(q.b))} Punkte je Minute</b> auf${q.a < -1 ? `, davor verlor es <b class="text-red-300">${fmtN(Math.round(-q.a))}</b> je Minute` : q.a > 1 ? `, davor nur ${fmtN(Math.round(q.a))}` : ''}.` : `From here ${esc(tgN(q.w))} gained <b class="text-emerald-300">${fmtN(Math.round(q.b))} points per minute</b>${q.a < -1 ? `, before that it was losing <b class="text-red-300">${fmtN(Math.round(-q.a))}</b> per minute` : q.a > 1 ? `, before that only ${fmtN(Math.round(q.a))}` : ''}.`}</div>${turnWhy(q).map((x) => `<div class="text-xs text-slate-200 mt-0.5">${x.ic} ${esc(x.tx)}</div>`).join('') || `<div class="text-xs text-slate-400 mt-0.5">${de ? 'Kein einzelner Grund erkennbar.' : 'No single reason visible.'}</div>`}</div>`).join('')}</div>` : none(de ? 'In diesem Zeitraum gibt es keinen Wendepunkt.' : 'No turning point in this period.')) + note(de ? 'Wendepunkt = ab hier lief der Vorsprung mindestens 5 Minuten lang in die andere Richtung. Punkte je Minute = auf den Gegner gutgemacht, Schnitt über 5 Minuten. Gezeigt werden die bis zu 5 stärksten. Die Gründe stehen im Zeitraum von 2 Minuten davor bis 5 Minuten danach.' : 'Turning point = from here the lead ran the other way for at least 5 minutes. Points per minute = gained on the opponent, averaged over 5 minutes. The strongest ones (up to 5) are shown. Reasons are taken from 2 minutes before to 5 minutes after.'), '', '', 'turn');
    };
    function drawTurn() {
      const q = cvs('[data-alv-turn]'); if (!q) return; const { c, g, w, h } = q, L0 = 46, X_ = (t) => L0 + t / dur * (w - L0 - 8), top = 10, bot = h - 20, V = []; for (let t = 0; t <= dur; t += 100) { const s = scoreAt(t); V.push([t, s[0] - s[1]]); } const mx = Math.max(100, ...V.map((x) => Math.abs(x[1]))), up = Math.max(mx * 0.12, ...V.map((x) => x[1])), dn = Math.max(mx * 0.12, ...V.map((x) => -x[1])), Y_ = (v) => top + (up - v) / (up + dn) * (bot - top), z0 = Y_(0), st = niceStep((up + dn) / 4);
      axisT(g, X_, top, bot, h - 8, w); g.font = '10px Inter, system-ui'; g.textAlign = 'right'; for (let v = -Math.floor(dn / st) * st; v <= up; v += st) { g.fillStyle = v ? 'rgba(148,163,184,.13)' : 'rgba(203,213,225,.55)'; g.fillRect(L0, Math.round(Y_(v)), w - L0 - 8, 1); g.fillStyle = v > 0 ? COL[0].l : v < 0 ? COL[1].l : '#8fa0b8'; g.fillText(v ? '+' + fmtS(Math.abs(v)) : '0', L0 - 5, Y_(v)); }
      [0, 1].forEach((a) => { g.save(); g.beginPath(); if (a) g.rect(L0, z0, w, bot - z0 + 1); else g.rect(L0, top - 2, w, z0 - top + 2); g.clip(); g.beginPath(); V.forEach(([t, v], i) => (i ? g.lineTo(X_(t), Y_(v)) : g.moveTo(X_(t), Y_(v)))); g.strokeStyle = C2[a]; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.lineTo(X_(dur), z0); g.lineTo(X_(0), z0); g.closePath(); g.globalAlpha = 0.2; g.fillStyle = C2[a]; g.fill(); g.restore(); });
      g.textAlign = 'left'; g.font = 'bold 11px Inter, system-ui'; g.fillStyle = COL[0].l; g.fillText(`${(R.al[0] || {}).tag} ${de ? 'vorn' : 'ahead'}`, L0 + 5, top + 5); g.fillStyle = COL[1].l; g.fillText(`${(R.al[1] || {}).tag} ${de ? 'vorn' : 'ahead'}`, L0 + 5, bot - 6);
      const P_ = turns().map((x) => ({ x, px: X_(x.t), py: Math.max(top + 10, Math.min(bot - 10, Y_(x.d))) })); for (const p of P_) { g.strokeStyle = 'rgba(253,230,138,.45)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(p.px, top); g.lineTo(p.px, bot); g.stroke(); g.setLineDash([]); turnDot(g, p.px, p.py, p.x, 9); }
      if (T0) { g.fillStyle = 'rgba(7,9,15,.6)'; g.fillRect(L0, top, X_(T0) - L0, bot - top); g.fillRect(X_(S._st), top, w - 8 - X_(S._st), bot - top); } g.fillStyle = '#fde68a'; g.fillRect(X_(S.t) - 1, top, 2, bot - top); c._x = [L0, w - 8];
      c._hit = (px, py) => { const p = P_.find((q_) => Math.hypot(q_.px - px, q_.py - py) < 14); return p ? p.x : null; }; c._t = (px) => Math.max(0, Math.min(dur, (px - L0) / (w - L0 - 8) * dur));
      c._tip = (px, py) => { const p = c._hit(px, py); if (p) return turnTip(p); if (px < L0) return ''; const t = c._t(px), s = scoreAt(t), d = s[0] - s[1]; return `<b>${clk_(t)}</b><br>${d ? `<span style="color:${COL[d > 0 ? 0 : 1].l}">${tgN(d > 0 ? 0 : 1)}</span> +${fmtN(Math.abs(d))}` : (de ? 'Gleichstand' : 'level')}`; };
    }
    const turnTip = (p) => `<b>🔀 ${ck(p.t)} · <span style="color:${COL[p.w].l}">${esc(turnT(p))}</span></b>${turnWhy(p).map((x) => `<br>${x.ic} ${esc(x.tx)}`).join('')}`;
    function turnDot(g, x, y, p, r) { g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = C2[p.w]; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fde68a'; g.stroke(); g.fillStyle = '#fff'; g.font = `bold ${r + 2}px Inter, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(p.k), x, y + 0.5); g.restore(); }
    // ---- Kurzwerte dieses Matches für den Match-Vergleich
    function cmpVals() {
      const te = tEndM, r0 = Math.round, r1_ = (v) => (v == null ? null : r0(v * 10) / 10), o = { v: 1, ce: r0(clockEnd), ph: r0(ph1), s: [[], []], q: [[], []], b: [], x: [] }, z0 = T0; T0 = 0;
      for (let t = 0; t <= te + 300; t += 600) { const s = scoreAt(Math.min(t, te)); o.s[0].push(r0(s[0])); o.s[1].push(r0(s[1])); } for (let t = 0; t <= Math.min(te, 9600); t += 200) { const s = scoreAt(t); o.q[0].push(r0(s[0])); o.q[1].push(r0(s[1])); }
      gsd().forEach((q, side) => ['bot', 'top', 'out'].forEach((ln) => q[ln].forEach((bi, i) => { const F_ = fullSeg(bi), f = (a) => { const z = F_.find((x) => x[0] === a); return z ? r0(z[1]) : -1; }; o.b.push([side, ln, i, R.bd[bi][0], f(0), f(1), r1_(hB(bi, 0, te)), r1_(hB(bi, 1, te))]); })));
      const L_ = losses(), FL = fills(), RI = ryInfo(), sr = srcAt(te), G_ = gapsB();
      o.x = [0, 1].map((a) => {
        const PL_ = R.pl.map((x, p) => p).filter((p) => plTeam(p) === a), ks = PL_.map((p) => ksAt(p, te)), k = ks.reduce((z, x) => z + x[0], 0), s = ks.reduce((z, x) => z + x[1], 0), O_ = outs().filter((P) => P.a === a), gs = [], C = [0, 0, 0, 0, 0, 0]; for (const P of O_) { P.c.forEach((v, i) => { C[i] += v; }); for (const g of P.gap) if (g[10] === 0 && g[1] >= 0) gs.push((g[1] - g[0]) / 10); }
        const cs = C.reduce((x, y) => x + y, 0) || 1, Y = RI.filter((y) => y.a === a), ok = Y.filter((y) => ryS(y) === 1).length, ve = Y.filter((y) => ryS(y) === 0).length, f = FL.filter((x) => x.a === a), l = L_.filter((x) => x.a === a), rt = []; for (const x of l) for (let t = x.t + 10; t < Math.min(te, x.t + 3000); t += 10) if (ownerAt(x.bi, t) === a) { rt.push((t - x.t) / 10); break; }
        const all = R.bd.map((b, i) => i).filter((i) => BLD[R.bd[i][0]] && BLD[R.bd[i][0]][2]), F_ = R.fin && R.fin.al && R.fin.al.find((x) => x.i === a);
        return { tot: r0(F_ && F_.tot != null ? F_.tot : scoreAt(te)[a]), k: r0(k), s: r0(s), h: r1_(all.reduce((z, i) => z + hB(i, a, te), 0)), n: O_.filter((P) => P.seg.length).length, av: r0(100 * C.reduce((z, v, i) => z + v * i, 0) / cs) / 100, gp: r1_(medOf(gs)), ok, ve, f: r0(f.reduce((z, x) => z + x.n, 0)), fl: f.filter((x) => x.late).length, src: sr[a].map(r0), lo: l.length, le: l.filter((x) => x.why[0] === 'empty').length, rt: r1_(medOf(rt)), em: r0(G_.filter((x) => x.a === a).reduce((z, x) => z + x.d, 0)), ak: R.ev.filter((e) => e[1] === 'ark2' && e[2] === a).length };
      });
      T0 = z0; return o;
    }
    // ---- 🏛 Gebäude-Feld: je Seite ein Kasten, Balken über die ganze Breite, aufklappbar mit Garnison, Truppen-Diagramm und allen Verlusten
    let BFA = null; const BFL = new Map(), BFC = { g: '#16a34a', y: '#ca8a04', r: '#dc2626', u: '#64748b' }, BFK = { r: '#a855f7', rs: '#a855f7', s: '#f97316', f: '#f97316', e: '#64748b', n: '#64748b' };
    const bfAtk = () => BFA || (BFA = (() => { const o = R.bd.map(() => []); for (let i = 0; i + 3 < R.bm.length; i += 4) { const j = R.bm[i + 1]; if (j < 0 && o[-1 - j] && R.m[R.bm[i]]) o[-1 - j].push([R.bm[i], R.bm[i + 2], R.bm[i + 3]]); } return o; })());
    const bfCat = (m) => { const id = (m && m.tt) || 0; return TROOP_U[id] ? TROOP_U[id][2] : id >= 1 && id <= 20 ? (id - 1) % 4 : -1; }, bfIc = (m) => (!m ? '' : m.mix ? '🔀' : TICON[bfCat(m)] || '');
    const bfSide = (bi) => (bOrd(0).includes(bi) ? 0 : 1), bfX = (t) => Math.max(0, Math.min(100, (t / dur) * 100));
    // eigene Truppen im Gebäude über die Zeit (Stufen), aus den Garnisons-Meldungen
    const bfTr = (bi, a) => { const o = []; for (const [t, L_] of R.gd[bi] || []) { const v = L_.reduce((z, x) => z + (plTeam(x[0]) === a ? x[3] || 0 : 0), 0); if (!o.length || o[o.length - 1][1] !== v) o.push([t, v]); } return o; }, bfAt = (L_, t) => { let v = 0; for (const x of L_) { if (x[0] <= t) v = x[1]; else break; } return v; };
    // alle Verluste eines Gebäudes der eigenen Seite: Angriff (Rally/Swarm), Garnison davor, wer raus ist, wer zu spät kam
    const BFR = 30; const bfTg = () => (R.v || 0) >= 10, tbAt = (tb, t) => { let r = -1; for (let i = 0; i < tb.length && tb[i] <= t; i += 2) r = tb[i + 1]; return r; };   // BFR = Umkreis für „standen drumherum“
    function bfLoss(bi) {
      if (BFL.has(bi)) return BFL.get(bi); const a = bfSide(bi), L_ = bOwn[bi], A = bfAtk()[bi] || [], TR = bfTr(bi, a), SG = (sitAll()[bi] || []).filter((s) => s.a === a), ST = stays().filter((s) => s.bi === bi && s.a === a), out = [], b = R.bd[bi];
      for (let k = 1; k < L_.length; k++) {
        const pa = L_[k - 1][1], na = L_[k][1], t = L_[k][0]; if (pa !== a || na === a || t >= tEndM || t - L_[k - 1][0] < 100) continue;
        const M_ = new Map(); for (const x of A) { const m = R.m[x[0]]; if (m.a === a || x[1] > t + 20 || x[2] < t - 900) continue; const q = M_.get(x[0]) || { m, mi: x[0], f: x[1], tr: 0 }; q.f = Math.min(q.f, x[1]); q.tr = Math.max(q.tr, trAt(m.tr, Math.max(x[1], t - 900)) || 0); M_.set(x[0], q); }
        const rl = [...M_.values()].filter((q) => q.m.mem).sort((x, y) => y.tr - x.tr), sg = [...M_.values()].filter((q) => !q.m.mem).sort((x, y) => y.tr - x.tr), atk = [...M_.values()].reduce((z, q) => z + q.tr, 0), t0 = M_.size ? Math.max(t - 900, Math.min(...[...M_.values()].map((q) => q.f))) : t - 50;
        const bef = SG.filter((s) => s.f < t), last = bef[bef.length - 1], emptyFor = last && last.z === 'e' ? (t - last.f) / 10 : !last ? 999 : 0, sN = bef.filter((s) => s.z !== 'e').pop() || null, inL = last && last.z !== 'e' ? last.M1.reduce((z, x) => z + (x[3] || 0), 0) : 0, in0 = bfAt(TR, t0);
        let peak = 0; for (const x of TR) if (x[0] >= t - 1800 && x[0] <= t) peak = Math.max(peak, x[1]); peak = Math.max(peak, bfAt(TR, t - 1800));
        const left = ST.filter((s) => s.e > t - 1800 && s.e <= t + 5 && s.d >= 5).sort((x, y) => x.e - y.e);
        // wollte rein: Befehl zeigte beim Verlust auf dieses Gebäude (m.tb). Je Spieler passt nur ein Marsch hinein, wer schon drin ist, zählt nicht.
        const inP = new Set((sN && last === sN ? (last.M1 && last.M1.length ? last.M1 : last.M) : []).map((x) => x[0])), arOf = (m) => { let o = null; for (const q of m.o || []) if (q[0] <= t) o = q; return o; };
        const cand = R.m.filter((m) => m.a === a && !m.rb && !m.mem && m.s < t && m.e > t && !inP.has(m.p)).map((m) => { const o = arOf(m); if (!m.tb || tbAt(m.tb, t - 5) !== bi) return null; return { m, f: o ? o[0] : m.s, ar: o && o.length >= 7 ? Math.max(t, o[o.length - 3]) : t, tr: trAt(m.tr, t) || 0 }; }).filter((x) => x && x.tr >= 1000).sort((x, y) => x.ar - y.ar || y.tr - x.tr);
        const late = [], lp = new Set(); for (const x of cand) if (!lp.has(x.m.p)) { lp.add(x.m.p); late.push(x); }
        // standen drumherum: Märsche im Umkreis, die nicht hinein wollten (eigene) bzw. das Gebäude nicht angriffen (Gegner)
        const lm = new Set(late.map((x) => x.m)), near = [[], []]; R.m.forEach((m, i) => { if (m.rb || m.s >= t || m.e <= t) return; const p = mPos(m, t); if (!p || Math.hypot(p[0] - b[1], p[1] - b[2]) > BFR) return; if (m.a === a ? lm.has(m) : M_.has(i)) return; if (m.a !== 0 && m.a !== 1) return; near[m.a === a ? 0 : 1].push({ m, tr: trAt(m.tr, t) || 0 }); }); near.forEach((L2) => L2.sort((x, y) => y.tr - x.tr));
        const kind = emptyFor >= 10 ? 'e' : rl.length && sg.length >= 3 ? 'rs' : rl.length ? 'r' : sg.length >= 3 ? 's' : sg.length ? 'f' : 'n';
        out.push({ n: out.length + 1, bi, a, t, t0, kind, rl, sg, atk, in0, inL, peak, emptyFor, sN, left, late, near, by: na });
      }
      BFL.set(bi, out); return out;
    }
    const bfWhy = (q) => { const wrong = q.sN && (q.sN.z === 'r' || q.sN.z === 'y') && q.kind !== 'e', n = q.sg.length; let s = q.kind === 'e' ? (de ? 'Leer gelassen' : 'Left empty') : q.kind === 'r' ? (q.atk > 3 * Math.max(1, q.in0) ? (de ? 'Rally auf dünne Garnison' : 'Rally hit a thin garrison') : (de ? 'Von einer Rally genommen' : 'Taken by a rally')) : q.kind === 'rs' ? (de ? 'Rally und Swarm zusammen' : 'Rally and swarm together') : q.kind === 's' ? (de ? 'Geswarmt' : 'Swarmed') : q.kind === 'f' ? (de ? `Von ${n} ${n === 1 ? 'Marsch' : 'Märschen'} genommen` : `Taken by ${n} ${n === 1 ? 'march' : 'marches'}`) : (de ? 'Verloren, Angriff nicht aufgezeichnet' : 'Lost, attack not recorded'); if (wrong) s += de ? ', falscher Kommandant führte' : ', wrong commander led'; return s; };
    const bfAtkT = (q) => { const r = q.rl.reduce((z, x) => z + x.tr, 0), s = q.sg.reduce((z, x) => z + x.tr, 0), rm = q.rl.reduce((z, x) => z + x.m.mem.length, 0), P_ = []; if (q.rl.length) P_.push(`🔺 Rally ${fmtS(r)} · ${rm} ${de ? 'Märsche' : 'marches'}`); if (q.sg.length) P_.push(q.sg.length >= 3 ? `🐝 Swarm ${fmtS(s)} · ${q.sg.length} ${de ? 'Einzelmärsche' : 'single marches'}` : `${q.sg.length} ${q.sg.length === 1 ? (de ? 'Marsch' : 'march') : (de ? 'Märsche' : 'marches')} ${fmtS(s)}`); return P_.join(' + '); };
    const bfDot = (q, cls) => `<button type="button" data-alv-bfl="${q.bi}|${q.n}" class="alv-bfn ${cls || ''}" style="left:${bfX(q.t)}%;background:${BFK[q.kind]}${q.kind === 'rs' ? ';box-shadow:0 0 0 2px #f97316' : ''}" title="${ck(q.t)} · ${esc(bfWhy(q))}" aria-label="${de ? 'Verlust' : 'Loss'} ${q.n}: ${ck(q.t)} ${esc(bfWhy(q))}">${q.n}</button>`;
    // Punkte eines Gebäudes für seine Seite: geholt, verloren gesamt (zählte nicht für uns, seit es das erste Mal zählte), davon an den Gegner
    const bfPts = (bi, a, t) => { const v = BLD[R.bd[bi][0]][2], F_ = fullSeg(bi).filter((x) => x[0] === a), f0 = F_.length ? F_[0][1] : null, got = bPts(bi, a, t), toE = bPts(bi, 1 - a, t); let miss = 0; if (f0 != null && f0 < t) { const own = F_.reduce((z, x) => z + Math.max(0, Math.min(x[2], t) - Math.max(x[1], f0)), 0); miss = v * Math.max(0, t - f0 - own) / 600; } return { v, got, toE, lost: Math.max(miss, f0 != null && f0 < t ? toE : 0), cap: f0 != null && f0 < t }; };
    function bfBar(bi, t, T_) {
      const L_ = bOwn[bi]; let o = ''; L_.forEach((x, k) => { const e = Math.min(t, k + 1 < L_.length ? L_[k + 1][0] : dur); if ((x[1] !== 0 && x[1] !== 1) || x[0] >= t) return; o += `<i style="left:${bfX(x[0])}%;width:${Math.max(0.15, bfX(e) - bfX(x[0]))}%;background:${C2[x[1]]};opacity:.38"></i>`; });
      for (const [q, x, y] of fullSeg(bi)) if (x < t) o += `<i style="left:${bfX(x)}%;width:${Math.max(0.15, bfX(Math.min(y, t)) - bfX(x))}%;background:${C2[q]}"></i>`;
      return o + bfLoss(bi).filter((q) => q.t <= t).map((q) => bfDot(q)).join('');
    }
    // aufgeklappt: Garnisons-Balken, Truppen-Diagramm, Verluste
    function bfOpen(bi, t, T_) {
      const a = bfSide(bi), SG = (sitAll()[bi] || []).filter((s) => s.a === a && s.f < t), TR = bfTr(bi, a), LS = bfLoss(bi).filter((q) => q.t <= t), A = (bfAtk()[bi] || []).filter((x) => R.m[x[0]].a !== a && x[1] < t);
      if (!(R.gd[bi] || []).length) return `<div class="text-xs text-slate-400 py-2">${de ? 'Für dieses Gebäude sind in diesem Replay keine Garnisons-Daten gespeichert.' : 'No garrison data is stored for this building in this replay.'}</div>`;
      let g = ''; SG.forEach((s, i) => { if (s.z !== 'e') g += `<i data-alv-bfg="${bi}|${(sitAll()[bi] || []).indexOf(s)}" style="left:${bfX(s.f)}%;width:${Math.max(0.15, bfX(Math.min(s.e, t)) - bfX(s.f))}%;background:${BFC[s.z] || BFC.u}"></i>`; });
      // Angreifer: alle 5 s summiert, Rally und Einzelmärsche getrennt
      const N = Math.ceil(dur / 50) + 1, RY_ = new Float64Array(N), SI = new Float64Array(N); for (const [mi, s, e] of A) { const m = R.m[mi], Z = m.mem ? RY_ : SI; for (let k = Math.max(0, Math.ceil(s / 50)); k <= Math.min(N - 1, Math.floor(Math.min(e, t) / 50)); k++) Z[k] += trAt(m.tr, k * 50) || 0; }
      let mx = 1; for (const x of TR) if (x[0] < t) mx = Math.max(mx, x[1]); for (let k = 0; k < N; k++) mx = Math.max(mx, RY_[k] + SI[k]); const H = 290, Y = (v) => H - 4 - (H * 0.5) * v / mx, X = (tt) => (tt / dur) * 1000;
      let own = `0,${H - 4}`, pv = 0; for (const [tt, v] of TR) { if (tt >= t) break; own += ` ${X(tt).toFixed(1)},${Y(pv).toFixed(1)} ${X(tt).toFixed(1)},${Y(v).toFixed(1)}`; pv = v; } own += ` ${X(t).toFixed(1)},${Y(pv).toFixed(1)} ${X(t).toFixed(1)},${H - 4}`;
      const run = (Z, add) => { const P_ = []; let cur = null; for (let k = 0; k < N; k++) { const v = Z[k] + (add ? add[k] : 0), on = Z[k] > 0; if (on) { if (!cur) { cur = [`${X(Math.max(0, k * 50 - 50)).toFixed(1)},${H - 4}`]; } cur.push(`${X(k * 50).toFixed(1)},${Y(v).toFixed(1)}`); } else if (cur) { cur.push(`${X(k * 50).toFixed(1)},${H - 4}`); P_.push(cur.join(' ')); cur = null; } } if (cur) { cur.push(`${X(t).toFixed(1)},${H - 4}`); P_.push(cur.join(' ')); } return P_; };
      const svg = `<svg viewBox="0 0 1000 ${H}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><polygon points="${own}" fill="${C2[a]}" fill-opacity=".22" stroke="${a ? '#f87171' : '#60a5fa'}" stroke-width="2" vector-effect="non-scaling-stroke"/>${run(RY_).map((p) => `<polygon points="${p}" fill="#a855f7" fill-opacity=".12" stroke="#c084fc" stroke-width="2" stroke-dasharray="7 4" vector-effect="non-scaling-stroke"/>`).join('')}${run(SI, RY_).map((p) => `<polyline points="${p}" fill="none" stroke="#fb923c" stroke-width="2" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
      // rein und raus: Name und Truppen am Strich; läuft ein Name in den Strich rechts daneben, wandert der linke eine Stufe höher
      const BW_ = Math.max(280, ((($('[data-alv-stats]') || {}).clientWidth) || 900) - 34); let EV = []; for (const s of stays()) { if (s.bi !== bi || s.a !== a || s.f >= t || s.d < 20) continue; EV.push({ t: s.f, k: '+', n: s.pn, v: s.n0 }); if (s.e < t && s.w[0] !== 'end') EV.push({ t: s.e, k: '-', n: s.pn, v: Math.max(s.n1, 0), v0: s.n0, w: s.w }); }
      const NL = Math.max(4, Math.floor(BW_ / 62)), big = new Set(EV.slice().sort((x, y) => (y.v0 || y.v) - (x.v0 || x.v)).slice(0, NL)), FA = EV.filter((x) => !big.has(x)); EV = EV.filter((x) => big.has(x)).sort((x, y) => x.t - y.t); const lv = EV.map(() => 0);
      for (let i = EV.length - 2; i >= 0; i--) { const wi = Math.max(cut(EV[i].n, 14).length + 2, fmtS(EV[i].v).length + 1) * 6.8 + 10; for (let j = i + 1; j < EV.length && (EV[j].t - EV[i].t) / dur * BW_ < wi; j++) lv[i] = Math.max(lv[i], lv[j] + 1); }
      const top = (l) => 4 + (5 - Math.min(5, l % 6)) * 22, ev = EV.map((x, i) => { const c = x.k === '+' ? '#4ade80' : '#f87171'; return `<i class="alv-bfe" style="left:${bfX(x.t)}%;top:${top(lv[i])}px;background:${c}"></i><span class="alv-bfel" style="left:${bfX(x.t)}%;top:${top(lv[i]) - 2}px;color:${c}"><b>${x.k === '+' ? '+' : '−'} ${esc(cut(x.n, 14))}</b><br>${x.k === '+' ? '+' : '−'}${fmtS(x.v)}</span>`; }).join('') + FA.map((x) => `<i class="alv-bfe" style="left:${bfX(x.t)}%;top:${H * 0.5}px;background:${x.k === '+' ? '#4ade80' : '#f87171'};opacity:.3"></i>`).join('');
      const late = LS.flatMap((q) => q.late.map((x) => `<i class="alv-bflt" style="left:${bfX(x.f)}%;width:${Math.max(0.3, bfX(Math.min(x.ar, q.t + 600)) - bfX(x.f))}%" title="${esc(plName(x.m.p))} ${fmtS(x.tr)} ${de ? 'unterwegs' : 'on the way'}"></i>`)).join('');
      const ax = []; for (let c = Math.floor(clockEnd / 6000) * 6000; c >= 0; c -= 6000) { const tt = clockEnd - c; if (tt >= 0 && tt <= dur) ax.push(`<span style="left:${bfX(tt)}%">${mmss(c / 10)}</span>`); }
      const al = []; { const prev = [-1e9, -1e9, -1e9]; for (const q of LS) { const tx = bfAtkT(q); if (!tx) continue; const w = tx.length * 6.6, x = Math.max(w / 2, Math.min(BW_ - w / 2, q.t / dur * BW_)); let r = prev.findIndex((z) => x - w / 2 > z + 8); if (r < 0) r = prev.indexOf(Math.min(...prev)); prev[r] = x + w / 2; al.push(`<span style="left:${(x / BW_ * 100).toFixed(2)}%;top:${r * 17}px;color:${q.rl.length ? '#c084fc' : '#fb923c'}">${esc(tx)}</span>`); } }
      const leg = `<div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-400"><span style="color:${a ? '#f87171' : '#60a5fa'}">▬ ${de ? 'eigene Truppen im Gebäude' : 'own troops in the building'}</span><span style="color:#c084fc">┅ 🔺 ${de ? 'Rally des Gegners' : 'enemy rally'}</span><span style="color:#fb923c">┈ 🐝 ${de ? 'Einzelmärsche (auch auf eine Rally obendrauf)' : 'single marches (also on top of a rally)'}</span><span style="color:#4ade80">│ ${de ? 'rein' : 'joined'}</span><span style="color:#f87171">│ ${de ? 'raus' : 'left'}</span><span style="color:#4ade80">··➜ ${de ? 'Verstärkung unterwegs' : 'reinforcements on the way'}</span>${FA.length ? `<span>${de ? 'blasse Striche ohne Namen = kleinere Märsche, die rein oder raus gingen – Maus auf den Strich zeigt Name und Truppen' : 'faint lines without a name = smaller marches that joined or left – hover the line for name and troops'}</span>` : ''}</div>`;
      const cards = LS.length ? `<div class="alv-bfh mt-3">${de ? 'WARUM VERLOREN' : 'WHY IT WAS LOST'} <span class="font-normal normal-case tracking-normal text-slate-400">${de ? 'der Reihe nach · Klick öffnet alle Details' : 'in order of time · click opens all details'}</span></div><div class="grid sm:grid-cols-2 gap-2 mt-1.5">${LS.map((q) => `<button type="button" data-alv-bfl="${bi}|${q.n}" class="alv-bfcard ${S.bfl && S.bfl[0] === bi && S.bfl[1] === q.n ? 'alv-bfon' : ''}" style="border-color:${BFK[q.kind]}"><span class="alv-bfn alv-bfns" style="background:${BFK[q.kind]}">${q.n}</span><span class="min-w-0"><b class="text-white text-sm">${ck(q.t)} · ${esc(bfWhy(q))}</b><span class="block text-xs text-slate-300 mt-0.5">${q.kind === 'e' ? (de ? `leer seit ${mmss(q.emptyFor)}` : `empty for ${mmss(q.emptyFor)}`) + (q.atk ? ` · ${esc(bfAtkT(q))}` : '') : `${esc(bfAtkT(q) || (de ? 'kein Angreifer aufgezeichnet' : 'no attacker recorded'))} ${de ? 'gegen' : 'vs'} <b>${fmtS(q.in0)}</b> ${de ? 'drin' : 'inside'}`}</span></span></button>`).join('')}</div>` : `<div class="text-xs text-emerald-300 mt-2">✓ ${de ? 'Dieses Gebäude wurde nie an den Gegner verloren.' : 'This building was never lost to the enemy.'}</div>`;
      const dq = S.bfl && S.bfl[0] === bi ? LS.find((q) => q.n === S.bfl[1]) : null;
      return `<div class="alv-bfx"><div class="alv-bfh">${de ? 'GARNISON – wer führte' : 'GARRISON – who led'} <span class="font-normal normal-case tracking-normal text-slate-400">${de ? 'grün = Garnisons-Leader · rot = falscher Kommandant · gelb = Leader drin, führt aber nicht · grau = Leader unbekannt · Lücke = leer · Maus = wer drin ist' : 'green = garrison leader · red = wrong commander · yellow = leader inside but not leading · grey = leader unknown · gap = empty · hover = who is inside'}</span></div>
        <div class="alv-bfbar alv-bfgar">${g}</div>
        <div class="alv-bfh mt-2">${de ? 'TRUPPEN IM GEBÄUDE' : 'TROOPS INSIDE'}</div>${leg}
        <div class="alv-bfch" data-alv-bfc="${bi}" style="height:${H}px">${svg}${late}${ev}<span class="alv-bfy" style="top:${Y(mx).toFixed(0)}px">${fmtS(mx)}</span><span class="alv-bfy" style="top:${Y(mx / 2).toFixed(0)}px">${fmtS(mx / 2)}</span>${LS.map((q) => bfDot(q, 'alv-bfnb')).join('')}<i class="alv-bfcur" style="left:${bfX(T_)}%"></i></div>
        <div class="alv-bfax">${ax.join('')}</div>${al.length ? `<div class="alv-bfal" style="height:${al.some((x) => x.includes('top:34px')) ? 53 : al.some((x) => x.includes('top:17px')) ? 36 : 19}px">${al.join('')}</div>` : ''}
        ${cards}${dq ? bfDetail(dq) : ''}</div>`;
    }
    // Detail-Feld zu einem Verlust: Kräftevergleich, Garnison, Angriff, wer zu spät kam
    function bfDetail(q) {
      const bi = q.bi, a = q.a, tot = Math.max(1, q.in0 + q.atk), rows = stays().filter((s) => s.bi === bi && s.a === a && s.e > q.t - 1800 && s.f < q.t), ledBy = q.sN && q.sN.c >= 0 ? q.sN.M[q.sN.c] : null, mOf = (s) => R.m.find((m) => m.p === s.p && !m.rb && m.h && m.h[0] === s.h[0] && Math.abs(m.e - s.f) < 200);
      const th = (L_) => `<tr class="text-[11px] text-slate-400">${L_.map((x, i) => `<th class="font-semibold ${i >= 2 && i <= 3 ? 'text-right' : 'text-left'} px-1.5 py-1">${x}</th>`).join('')}</tr>`, td = (L_) => `<tr class="border-t border-ink-800">${L_.map((x, i) => `<td class="px-1.5 py-1 ${i >= 2 && i <= 3 ? 'text-right tabular-nums' : ''} ${i === 0 ? 'font-semibold text-white' : ''}">${x}</td>`).join('')}</tr>`;
      const gar = rows.length ? rows.sort((x, y) => x.f - y.f).map((s) => { const led = ledBy && ledBy[0] === s.p && ledBy[1] === s.h[0], gone = s.e <= q.t + 5, dead = gone && (s.w[0] === 'lost' || s.w[0] === 'dead' || s.e >= q.t - 5); return td([`${esc(s.pn)}${led ? ' 👑' : ''}`, `${prN(s.h)}${s.g ? ' <span class="text-emerald-300">✓</span>' : ''}`, `${bfIc(mOf(s))} ${fmtS(s.n0)}`, gone && !dead ? '–' : fmtS(s.n1), !gone ? (de ? 'noch drin' : 'still inside') : dead ? `<span class="text-red-300">☠ ${de ? 'besiegt' : 'defeated'} ${ck(s.e)}</span>` : `<span class="text-amber-200">${de ? 'raus' : 'left'} ${ck(s.e)}</span> ${leftT(s.w)}`]); }).join('') : `<tr><td colspan="5" class="px-1.5 py-2 text-slate-400">${de ? 'In den 3 Minuten davor war niemand drin.' : 'Nobody was inside in the 3 minutes before.'}</td></tr>`;
      const ar = (x) => ck(x.f), rl = q.rl.map((x) => { const y = ryInfo().find((r) => r.r[5] === x.mi), mem = x.m.mem || []; return `<tr><td colspan="5" class="px-1.5 pt-2 pb-0.5 text-[11px] font-bold" style="color:#c084fc">🔺 RALLY · ${fmtS(x.tr)} · ${mem.length} ${de ? 'Märsche' : 'marches'}</td></tr>` + mem.slice(0, 8).map((w, i) => td([`${esc(plName(w[0]))}`, prN([w[1], w[2]]), fmtS(w[3]), i === 0 ? ar(x) : '', `<span style="color:#c084fc">${i === 0 ? (de ? 'Rally-Leader' : 'rally leader') : 'Filler'}</span>`])).join(''); }).join('');
      const sgl = q.sg.length ? `<tr><td colspan="5" class="px-1.5 pt-2 pb-0.5 text-[11px] font-bold" style="color:#fb923c">${q.sg.length >= 3 ? '🐝 SWARM' : (de ? 'EINZELMÄRSCHE' : 'SINGLE MARCHES')} · ${fmtS(q.sg.reduce((z, x) => z + x.tr, 0))} · ${q.sg.length} ${de ? 'Einzelmärsche' : 'single marches'}</td></tr>` + q.sg.slice(0, 10).map((x) => td([esc(plName(x.m.p)), prN(x.m.h), `${bfIc(x.m)} ${fmtS(x.tr)}`, ar(x), `<span style="color:#fb923c">${de ? 'Einzelmarsch' : 'single march'}</span>`])).join('') + (q.sg.length > 10 ? `<tr><td colspan="5" class="px-1.5 py-1 text-slate-400">+ ${q.sg.length - 10} ${de ? 'weitere' : 'more'}</td></tr>` : '') : '';
      const kindT = { e: de ? 'ohne Kampf genommen' : 'taken without a fight', r: 'Rally', rs: de ? 'Rally + Swarm' : 'rally + swarm', s: de ? 'Swarm (3 oder mehr Einzelmärsche, keine Rally)' : 'swarm (3 or more single marches, no rally)', f: de ? 'wenige Einzelmärsche' : 'a few single marches', n: de ? 'kein Angreifer aufgezeichnet' : 'no attacker recorded' }[q.kind];
      const lt = q.late.length ? q.late.slice().sort((x, y) => y.tr - x.tr).slice(0, 6).map((x) => `<div class="alv-bflr"><b class="text-white">➜ ${esc(plName(x.m.p))}</b><span>${prN(x.m.h)}</span><span class="tabular-nums">${bfIc(x.m)} ${fmtS(x.tr)}</span><span class="text-slate-400">${de ? 'los um' : 'set off'} ${ck(x.f)}</span><b class="ml-auto text-amber-200 tabular-nums">${x.ar - q.t < 20 ? (de ? 'stand beim Verlust schon davor' : 'already at the building at the loss') : (de ? `beim Verlust noch ${mmss((x.ar - q.t) / 10)} entfernt` : `${mmss((x.ar - q.t) / 10)} away at the loss`)}</b></div>`).join('') + (q.late.length > 6 ? `<div class="text-xs text-slate-400">+ ${q.late.length - 6} ${de ? 'weitere kleinere Märsche' : 'more smaller marches'}</div>` : '') : `<div class="text-xs ${bfTg() ? 'text-slate-400' : 'text-amber-200'}">${!bfTg() ? (de ? 'Dieses Replay ist noch im alten Format: das Ziel der Märsche ist nicht gespeichert. Einmal neu einlesen (Match-Ordner → „alt“), dann steht hier, wer hinein wollte.' : 'This replay is still in the old format: the target of the marches is not stored. Read it in again once (match folder → “old”), then this shows who wanted in.') : de ? 'Kein eigener Marsch war auf dem Weg in dieses Gebäude.' : 'No own march was on its way into this building.'}</div>`, ls = q.late.reduce((z, x) => z + x.tr, 0);
      const nb = (L2, c, ti) => { const P_ = new Map(); for (const x of L2) { const y = P_.get(x.m.p) || { p: x.m.p, n: 0, tr: 0 }; y.n += x.m.mem ? Math.max(1, x.m.mem.length) : 1; y.tr += x.tr; P_.set(x.m.p, y); } const pl_ = [...P_.values()].sort((x, y) => y.tr - x.tr), nM = pl_.reduce((z, x) => z + x.n, 0); return `<div class="alv-tb" style="border-color:${c}66"><div class="flex flex-wrap items-baseline gap-x-2"><b style="color:${c}">${ti}</b>${nM ? `<b class="text-white text-sm tabular-nums">${nM} ${nM === 1 ? (de ? 'Marsch' : 'march') : (de ? 'Märsche' : 'marches')}</b><span class="text-xs text-slate-300 tabular-nums">${fmtS(L2.reduce((z, x) => z + x.tr, 0))} ${de ? 'Truppen' : 'troops'} · ${pl_.length} ${de ? 'Spieler' : 'players'}</span>` : `<span class="text-xs text-slate-400">${de ? 'kein Marsch' : 'no march'}</span>`}</div>${pl_.length ? `<div class="text-xs text-slate-300 mt-1 leading-relaxed">${pl_.slice(0, 8).map((x) => `<span class="whitespace-nowrap"><b class="text-slate-100">${esc(plName(x.p))}</b> ${x.n > 1 ? x.n + '× · ' : ''}${fmtS(x.tr)}</span>`).join(' <span class="text-slate-500">·</span> ')}${pl_.length > 8 ? ` <span class="text-slate-400">+ ${pl_.length - 8} ${de ? 'weitere' : 'more'}</span>` : ''}</div>` : ''}</div>`; }, nr = q.near || [[], []];
      return `<div class="alv-bfd" data-alv-bfdet style="border-color:${BFK[q.kind]}"><div class="flex flex-wrap items-center gap-x-3 gap-y-1.5"><span class="alv-bfn alv-bfns" style="background:${BFK[q.kind]};width:30px;height:30px;font-size:15px">${q.n}</span><b class="text-white text-lg leading-tight">${ck(q.t)} · ${esc(bLb(bi))} ${de ? 'verloren' : 'lost'}</b><span class="text-sm font-semibold text-red-300">${esc(bfWhy(q))}</span><button type="button" data-alv-bfj="${bi}|${Math.max(0, q.t - 300)}" class="ml-auto px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 text-xs font-bold">▶ ${de ? 'auf der Karte zeigen, 30 s vorher' : 'show on map, 30 s before'}</button><button type="button" data-alv-bfl="${bi}|0" class="px-2 py-1 text-slate-400 hover:text-gold-300" aria-label="${de ? 'Schließen' : 'Close'}">✕</button></div>
        <div class="alv-bfh mt-3">${de ? 'KRÄFTE BEIM ANGRIFF' : 'STRENGTH AT THE ATTACK'}</div><div class="alv-bfvs"><i style="width:${Math.max(q.in0 ? 2 : 0, 100 * q.in0 / tot)}%;background:${C2[a]}"></i><b>${fmtS(q.in0)} ${de ? 'drin' : 'inside'}</b><b class="ml-auto">${fmtS(q.atk)} ${de ? 'Angreifer' : 'attacking'}${q.in0 > 0 && q.atk > 0 ? ` · ${(q.atk / q.in0 >= 10 ? Math.round(q.atk / q.in0) : (q.atk / q.in0).toFixed(1).replace('.', DZ))} : 1` : ''}</b></div>
        ${q.peak > q.in0 * 1.3 && q.peak > 50000 ? `<div class="text-xs text-slate-300 mt-1">${de ? `In den 3 Minuten davor waren noch bis zu <b class="text-white">${fmtS(q.peak)}</b> drin.` : `In the 3 minutes before up to <b class="text-white">${fmtS(q.peak)}</b> were inside.`}</div>` : ''}${q.kind === 'e' ? `<div class="text-xs text-slate-300 mt-1">${de ? `Das Gebäude stand <b class="text-white">${mmss(q.emptyFor)}</b> leer, bevor es genommen wurde.` : `The building stood empty for <b class="text-white">${mmss(q.emptyFor)}</b> before it was taken.`}</div>` : ''}
        <div class="grid lg:grid-cols-2 gap-3 mt-3"><div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">🛡 ${de ? 'Garnison von' : 'Garrison of'} ${tgN(a)}</div><div class="overflow-x-auto"><table class="w-full text-xs">${th([de ? 'Spieler' : 'Player', de ? 'Kommandanten' : 'Commanders', de ? 'Truppen' : 'Troops', de ? 'beim Verlust' : 'at loss', de ? 'was passiert ist' : 'what happened'])}${gar}</table></div><div class="text-[11px] text-slate-400 mt-1">👑 ${de ? 'führte die Garnison' : 'led the garrison'} · ✓ ${de ? 'Garnisons-Kommandant' : 'garrison commander'}</div></div>
        <div class="alv-tb" style="border-color:${COL[1 - a].c}66"><div class="alv-tbh" style="color:${COL[1 - a].l}">⚔ ${de ? 'Angriff von' : 'Attack of'} ${tgN(1 - a)}</div><div class="overflow-x-auto"><table class="w-full text-xs">${th([de ? 'Spieler' : 'Player', de ? 'Kommandanten' : 'Commanders', de ? 'Truppen' : 'Troops', de ? 'da ab' : 'arrived', de ? 'Art' : 'Kind'])}${rl}${sgl}${!q.rl.length && !q.sg.length ? `<tr><td colspan="5" class="px-1.5 py-2 text-slate-400">${de ? 'Kein Angreifer aufgezeichnet.' : 'No attacker recorded.'}</td></tr>` : ''}</table></div><div class="text-[11px] text-slate-400 mt-1">${de ? 'Art des Angriffs' : 'Kind of attack'}: <b class="text-slate-200">${kindT}</b></div></div></div>
        <div class="alv-bfh mt-3">${de ? 'WOLLTE REIN, KAM ZU SPÄT' : 'WANTED IN, CAME TOO LATE'} <span class="font-normal normal-case tracking-normal text-slate-400">${de ? 'Befehl „in dieses Gebäude“ aus den Dateien · je Spieler ein Marsch · wer schon drin war, zählt nicht' : 'order “into this building” from the files · one march per player · players already inside do not count'}</span></div><div class="space-y-1 mt-1">${lt}</div>
        ${ls > 0 && q.atk > 0 ? `<div class="text-sm font-semibold text-white mt-2">${de ? `Mit dieser Verstärkung wären es ${fmtS(q.inL + ls)} gegen ${fmtS(q.atk)} gewesen statt ${fmtS(q.inL)} gegen ${fmtS(q.atk)}.` : `With these reinforcements it would have been ${fmtS(q.inL + ls)} vs ${fmtS(q.atk)} instead of ${fmtS(q.inL)} vs ${fmtS(q.atk)}.`}</div>` : ''}
        <div class="alv-bfh mt-3">${de ? 'STANDEN DRUMHERUM' : 'STOOD AROUND IT'} <span class="font-normal normal-case tracking-normal text-slate-400">${de ? 'Märsche beim Verlust direkt am Gebäude, die nicht hinein wollten und es nicht angriffen' : 'marches right at the building at the loss that neither wanted in nor attacked it'}</span></div><div class="grid sm:grid-cols-2 gap-3 mt-1">${nb(nr[0], COL[a].l, de ? 'Eigene' : 'Own')}${nb(nr[1], COL[1 - a].l, de ? 'Gegner' : 'Enemy')}</div></div>`;
    }
    function bfHtml(t) {
      const T_ = S._st || S.t, EM = Math.max(1, Math.round((t - T0) / 600)), r0 = Math.round;
      const head = `<div class="alv-bfcols"><span>${de ? 'GEBÄUDE' : 'BUILDING'}</span><span>${de ? 'PUNKTE GEHOLT' : 'POINTS GAINED'}</span><span>${de ? 'VERLOREN GESAMT · DAVON AN GEGNER' : 'LOST IN TOTAL · OF THAT TO ENEMY'}</span><span>${de ? 'ZEIT MIT PUNKTEN' : 'TIME WITH POINTS'}</span></div><div class="flex flex-wrap gap-x-3 text-[11px] text-slate-400 mb-1.5"><span>${de ? 'Verlust-Nummern' : 'loss markers'}:</span><span style="color:#c084fc">● Rally</span><span style="color:#fb923c">● Swarm / ${de ? 'Einzelmärsche' : 'single marches'}</span><span>● ${de ? 'leer gelassen' : 'left empty'}</span><span class="ml-auto">${de ? 'Klick auf den Namen = Karte · Klick auf den Balken = aufklappen · Klick auf eine Nummer = Details' : 'click the name = map · click the bar = open · click a number = details'}</span></div>`;
      return head + gsd().map((q, a) => { if (!bOrd(a).length || !okT(a)) return ''; const z = sideSum(a, t), P_ = bOrd(a).map((bi) => bfPts(bi, a, t)), got = P_.reduce((x, y) => x + y.got, 0), lost = P_.reduce((x, y) => x + y.lost, 0), toE = P_.reduce((x, y) => x + y.toE, 0);
        const rows = ['bot', 'top', 'out'].map((k) => (q[k].length ? `<div class="alv-bfgl">${LNN[k]}</div>` + q[k].map((bi) => { const p = bfPts(bi, a, t), o = ownerAt(bi, T_), op = S.bfo === bi; return `<div class="alv-bfr ${op ? 'alv-bfop' : ''}"><div class="alv-bfrl"><span><button type="button" data-alv-bfb="${bi}" class="alv-bfnm" title="${de ? 'Auf der Karte zeigen' : 'Show on the map'}"><i class="alv-dot" style="background:${o >= 0 ? C2[o] : '#64748b'}"></i>${esc(bLb(bi))}</button></span><span><b style="color:#4ade80">+${fmtN(r0(p.got))}</b> <small>(+${p.v}/min)</small></span><span>${p.lost >= 1 ? `<b style="color:#f87171">−${fmtN(r0(p.lost))}</b> <small>· ${fmtN(r0(p.toE))} ${de ? 'an Gegner' : 'to enemy'}</small>` : `<small>${p.cap ? '0' : (de ? 'nie gehalten' : 'never held')}</small>`}</span><span><b>${r0(hB(bi, a, t))}</b><small> / ${EM} min</small></span><button type="button" data-alv-bfo="${bi}" class="alv-bftg" aria-expanded="${op}">${op ? '▾ ' + (de ? 'zuklappen' : 'close') : '▸ ' + (de ? 'Garnison & Truppen' : 'garrison & troops')}</button></div><div class="alv-bfbar" data-alv-bfo="${bi}">${bfBar(bi, t, T_)}</div>${op ? bfOpen(bi, t, T_) : ''}</div>`; }).join('') : '')).join('');
        return `<div class="alv-bfs" style="border-color:${COL[a].c}aa"><i class="alv-bfsl" style="background:${C2[a]}"></i><div class="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-1"><span class="alv-bfst" style="color:${COL[a].l}">${de ? 'Seite ' : 'Side of '}${esc((R.al[a] || {}).tag || '')}</span><span class="text-xs sm:text-sm"><b style="color:#6ee7b7">${de ? 'gehalten' : 'held'} ${r0(z.h)}/${r0(z.all)} min (${r0(z.hp * 100)} %)</b> <span class="text-slate-500">·</span> <span style="color:#fca5a5">${de ? 'Gegner hielt' : 'enemy held'} ${r0(z.l)} min</span> <span class="text-slate-500">·</span> <b style="color:#4ade80">+${fmtN(r0(got))} ${de ? 'Punkte' : 'points'}</b> <span class="text-slate-500">·</span> <b style="color:#f87171">−${fmtN(r0(lost))} ${de ? 'verloren' : 'lost'}</b> <span class="text-slate-400">(${fmtN(r0(toE))} ${de ? 'an Gegner' : 'to enemy'})</span></span></div><div class="alv-bfw">${rows}<i class="alv-bfcur" style="left:${bfX(T_)}%"></i></div></div>`; }).join('')
        + note(de ? 'Heller Balken = voll erobert, bringt Punkte. Dunkler Balken = wird gerade erobert, noch keine Punkte. „Punkte geholt“ = Minuten × Punkte je Minute, mit Nomarch, Anubis und dem Bonus für die erste Eroberung. „Verloren gesamt“ = alle Minuten, in denen das Gebäude nicht für diese Seite gezählt hat, seit es das erste Mal gezählt hat, × Punkte je Minute. „An Gegner“ = was der Gegner in der Zeit selbst damit geholt hat. Der Rest ist Leerlauf beim Einnehmen und Zurückerobern. Angreifer = Märsche, die in den 90 Sekunden vor dem Verlust das Gebäude angegriffen haben, mit ihren Truppen beim Eintreffen. Swarm = 3 oder mehr Einzelmärsche. „Wollte rein, kam zu spät“ = eigene Märsche, deren Befehl beim Verlust auf dieses Gebäude zeigte. Je Spieler passt nur ein Marsch hinein, darum zählt je Spieler einer. „Standen drumherum“ = Märsche direkt am Gebäude, die nicht hinein wollten. Ob jemand aus der Garnison geworfen wurde oder selbst ging, steht nicht in den Dateien. Zu sehen ist nur, wohin der Marsch danach ging.' : 'Bright bar = fully captured, gives points. Dark bar = being captured, no points yet. “Points gained” = minutes × points per minute, with Nomarch, Anubis and the bonus for the first capture. “Lost in total” = all minutes in which the building did not count for this side since it first counted, × points per minute. “To enemy” = what the enemy gained with it in that time. The rest is idle time while capturing and retaking. Attackers = marches that attacked the building in the 90 seconds before the loss, with their troops on arrival. Swarm = 3 or more single marches. “Wanted in, came too late” = own marches whose order pointed at this building at the loss. Only one march per player fits inside, so one per player counts. “Stood around it” = marches right at the building that did not want in. Whether someone was kicked from the garrison or left on their own is not in the files. Only where the march went afterwards is visible.');
    }
    TAB.bld = (t) => {
      let o = sec('🕒 ' + (de ? 'Wer hielt was wann' : 'Who held what when'), bfHtml(t), '', 'mt-1', 'own');
      const heldOf = (a) => { const m = new Map(); R.bd.forEach((b, i) => { const v = BLD[b[0]] ? BLD[b[0]][2] : 0; if (!v) return; const L_ = bOwn[i]; let s_ = 0; for (let k = 0; k < L_.length; k++) if (L_[k][1] === a) s_ += Math.max(0, Math.min(t, k + 1 < L_.length ? L_[k + 1][0] : dur) - Math.max(T0, L_[k][0])); const F_ = fullSeg(i).filter((x) => x[0] === a && x[1] < t && x[2] > T0), nm = bldName(b[0]), q = m.get(nm) || { nm, s: 0, f: 0, n: 0, p: 0, v }; q.s += s_; q.f += F_.reduce((z, x) => z + Math.min(x[2], t) - Math.max(T0, x[1]), 0); q.n += F_.filter((x) => x[1] >= T0).length; q.p += bPts(i, a, t) - (T0 ? bPts(i, a, T0) : 0); m.set(nm, q); }); return [...m.values()].filter((q) => q.s > 0); };
      const gt = garTime(t);
      o += sec('🏛 ' + (de ? 'Gehalten und Garnison' : 'Held and garrison'), `<div class="grid ${tmL().length > 1 ? 'lg:grid-cols-2' : ''} gap-4">${tmL().map((a) => `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div>
        ${sec('🏛 ' + (de ? 'So lange gehalten' : 'Held for'), tbl('held' + a, [['nm', de ? 'Gebäude' : 'Building', (r) => esc(r.nm), 1], ['f', de ? 'mit Punkten' : 'with points', (r) => `<b>${mmss(r.f / 10)}</b>`, -1, de ? 'voll erobert, alle Gebäude dieser Art zusammen' : 'fully captured, all buildings of this kind together'], ['s', de ? 'mit Eroberung' : 'with capturing', (r) => mmss(r.s / 10), -1, de ? 'dazu die Zeit, in der das Gebäude noch erobert wurde' : 'plus the time while it was still being captured'], ['n', de ? 'erobert' : 'captured', (r) => r.n + '×', -1], ['p', de ? 'Punkte ≈' : 'Points ≈', (r) => fmtN(Math.round(r.p)), -1, de ? 'gerechnet: Minuten × Punkte je Minute, mit Nomarch, Anubis und dem Bonus für die erste Eroberung' : 'calculated: minutes × points per minute, with Nomarch, Anubis and the bonus for the first capture'], ['v', de ? 'je Min.' : 'per min', (r) => '+' + r.v, -1]], heldOf(a), { so: ['p', -1], n: 10 }), '', 'mt-1')}
        ${sec('🛡 ' + (de ? 'Am längsten in Garnison' : 'Longest in garrison'), tbl('gar' + a, [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'Zeit' : 'Time', (r) => mmss(r.s / 10), -1], ['b', de ? 'Gebäude' : 'Buildings', (r) => r.b, -1], ['tr', de ? 'Ø Truppen' : 'Avg troops', (r) => fmtK(r.tr), -1]], gt.filter(([p]) => plTeam(p) === a).map(([p, x]) => ({ p, nm: plName(p), s: x.s, b: x.b.size, tr: x.tr / Math.max(1, x.s) })), { so: ['s', -1], n: 6, at: (r) => `data-alv-cardp="${r.p}"`, none: de ? 'Keine Daten (Replay neu hochladen).' : 'No data (upload again).' }))}</div>`).join('')}</div>`, '', '', 'held');
      const L_ = losses().filter((l) => l.t <= t && l.t >= T0 && okT(l.a)), sumW = (a) => { const Q = L_.filter((l) => l.a === a), C = new Map(); for (const l of Q) C.set(l.why[0], (C.get(l.why[0]) || 0) + 1); return `<div class="rounded-lg border border-ink-800 bg-ink-950/60 px-2.5 py-2 text-xs"><b style="color:${COL[a].l}">${tgN(a)}</b> ${de ? 'verlor' : 'lost'} <b class="text-white">${Q.length}×</b> ${de ? 'ein Gebäude' : 'a building'}<div class="flex flex-wrap gap-1 mt-1">${[...C.entries()].sort((x, y) => y[1] - x[1]).map(([w, n]) => `<span class="alv-pl"><b>${n}×</b> ${WHY[w]}</span>`).join('')}</div></div>`; };
      const lossD = (l) => (l.rp ? gbDet(l.rp) : `<div class="grid md:grid-cols-2 gap-3"><div><div class="text-slate-400">${de ? 'In der Garnison beim Angriff' : 'In the garrison when attacked'}</div>${l.g0.map((x) => `<div>${pN(x[0])} ${gN(prN([x[1], x[2]]))} ${fmtK(x[3])}</div>`).join('') || (l.ls != null ? `${de ? 'niemand seit' : 'nobody since'} ${ck(l.ls)}` : de ? 'niemand' : 'nobody')}${l.rn ? `<div class="text-emerald-300">＋ ${l.rn} ${de ? 'Verstärkungen' : 'reinforcements'}, ${fmtK(l.re)}</div>` : ''}</div><div><div class="text-slate-400">${de ? 'Gegner am Gebäude' : 'Enemies at the building'}</div>${l.A.slice(0, 14).map((x) => `<div>${x.mem ? '🔺 ' : ''}${pN(x.p)} ${gN(prN(x.h))} ${fmtK(x.n)}</div>`).join('') || '–'}${l.A.length > 14 ? `<div class="text-slate-500">+ ${l.A.length - 14}</div>` : ''}</div></div>`) + `<div class="mt-1.5">${jB(l.st, de ? 'Kampf ansehen' : 'Watch the fight')}</div>`;
      o += sec('💔 ' + (de ? 'Warum gingen Gebäude verloren?' : 'Why were buildings lost?'), `<div class="grid sm:grid-cols-2 gap-2 mb-2">${tmL().map(sumW).join('')}</div>` + tbl('loss', [['t', de ? 'Uhr' : 'Clock', (l) => ck(l.t), 1], ['nm', de ? 'Gebäude' : 'Building', (l) => esc(l.nm), 1], ['a', de ? 'verloren von' : 'lost by', (l) => `<b style="color:${COL[l.a].l}">${tgN(l.a)}</b>`, 1], ['w0', de ? 'Grund' : 'Reason', (l) => `<b class="text-white">${WHY[l.why[0]]}</b>${l.why.slice(1).map((x) => ` <span class="alv-pl">${WHY[x]}</span>`).join('')}`, 1], ['d0', de ? 'Garnison' : 'Garrison', (l) => (l.g0.length ? `${fmtK(l.d0)} (${l.g0.length})` : '–'), -1, de ? 'Truppen und Märsche beim Angriff' : 'troops and marches when attacked'], ['re', de ? 'Verstärkung' : 'Reinforcement', (l) => (l.rn ? `+${fmtK(l.re)} (${l.rn})` : '–'), -1], ['an', de ? 'Gegner' : 'Enemies', (l) => `${fmtK(l.an)} (${l.A.length})`, -1], ['du', de ? 'Kampf' : 'Fight', (l) => sS(l.du), -1], ['hold', de ? 'vorher gehalten' : 'held before', (l) => mmss(l.hold / 10), -1]], L_.map((l) => Object.assign({ nm: bldN(l.bi), w0: WHY[l.why[0]] }, l)), { so: ['t', 1], n: 10, key: (l) => l.bi + '_' + l.t, sub: lossD, none: de ? 'Noch kein Verlust.' : 'No loss yet.' }));
      const G = (R.gb || []).filter((g) => g[1] <= t && g[2] >= T0 && okT(g[3])).map((g) => { const w = gbLost(g), s = g[5]; return { g, t: g[1], a: g[3], nm: bldN(g[0]), d: (g[2] - g[1]) / 10, n: g[8].length, res: w == null ? 1 : 0, tr: s.length ? s[1] : 0, en: s.length ? s[s.length - 1] : 0, rf: g[6].filter((e) => e[1] > 0).length, k: g[8].reduce((z, a) => z + a[9], 0), l: g[8].reduce((z, a) => z + a[8], 0) }; });
      o += sec('📜 ' + (de ? 'Kampfberichte an Gebäuden' : 'Battle reports at buildings'), (R.v || 0) < 8 ? none(de ? 'Dafür muss dieses Replay einmal neu aus dem Match-Ordner hochgeladen werden.' : 'This replay has to be uploaded once more from the match folder.') : tbl('gb', [['t', de ? 'Uhr' : 'Clock', (r) => ck(r.t), 1], ['nm', de ? 'Gebäude' : 'Building', (r) => esc(r.nm), 1], ['a', de ? 'Garnison' : 'Garrison', (r) => `<b style="color:${COL[r.a].l}">${tgN(r.a)}</b>`, 1], ['res', de ? 'Ergebnis' : 'Result', (r) => (r.res ? `<span class="text-emerald-300">✅ ${de ? 'gehalten' : 'held'}</span>` : `<span class="text-red-300">❌ ${de ? 'verloren' : 'lost'}</span>`), 1], ['tr', de ? 'Truppen' : 'Troops', (r) => `${fmtK(r.tr)} → ${fmtK(r.en)}`, -1], ['rf', de ? 'verstärkt' : 'reinforced', (r) => (r.rf ? r.rf + '×' : '–'), -1], ['n', de ? 'Angreifer' : 'Attackers', (r) => r.n, -1], ['l', de ? 'schwer verw. innen' : 'sev. wounded inside', (r) => fmtK(r.l), -1], ['k', de ? 'schwer verw. außen' : 'sev. wounded outside', (r) => fmtK(r.k), -1], ['d', de ? 'Dauer' : 'Time', (r) => sS(r.d), -1]], G, { so: ['t', 1], n: 10, key: (r) => r.g[0] + '_' + r.g[1], sub: (r) => gbDet(r.g) + `<div class="mt-1.5">${jB(r.t, de ? 'Kampf ansehen' : 'Watch the fight')}</div>` }));
      return o + note(de ? 'Sortiert nach Team-Seite: Bot = untere Lane, Top = obere Lane auf der Karte, darunter die Outposts. „Hold“ = so viele Minuten hatte das Team dieser Seite das Gebäude voll erobert, von allen Minuten. „Verloren“ in der Kopfzeile = so lange hatte es der Gegner, „frei“ = niemand oder noch in der Eroberung. Der blasse Teil im Balken ist die Eroberung. Einzelne Zeiten stehen beim Drüberfahren oder Antippen. Punkte zählen erst ab voller Eroberung (3 Min. beim ersten Mal, 2 Min. bei Übernahme). Nomarch gibt 5 Min. lang +30 %, ein besiegter Anubis 4 Min. lang +15 % (zwei innerhalb von 4 Min.: +25 %). „Zu wenig Truppen“ = unter 500.000 in der Garnison und die Gegner hatten mehr. „Überzahl“ = die Gegner am Gebäude hatten über 1,7-mal so viele Truppen.' : 'Sorted by team side: Bot = lower lane, Top = upper lane on the map, then the outposts. “Hold” = minutes the team of this side had the building fully captured, out of all minutes. “Lost” in the header line = how long the enemy had it, “nobody” = nobody or still being captured. The pale part of a bar is the capture. Hover or tap for the single times. Points only count after the full capture (3 min the first time, 2 min for a takeover). Nomarch gives +30% for 5 min, a defeated Anubis +15% for 4 min (two within 4 min: +25%). “Too few troops” = under 500,000 in the garrison while the enemies had more. “Outnumbered” = the enemies at the building had over 1.7 times the troops.');
    };
    const ryS = (y) => (y.res === 'erobert' || y.res === 'hilfe' ? 1 : y.res === 'verl' ? 0 : null);
    function ryDet(y, live_) {   // eine Rally ausführlich: Mitglieder mit Ankunft, Warten, Ausrüstung des Leaders
      const t = live_ == null ? 1e9 : live_, M_ = y.mem.filter((q) => q.t == null || q.t <= t), gi = gearOf(y.p, y.ta || y.go || y.r[0], y.mem[0] && y.mem[0].h);
      return `<div class="space-y-0.5">${M_.map((q, i) => `<div class="flex flex-wrap justify-between gap-x-3"><span>${i ? '' : '👑 '}${pN(q.p)} ${gN(prN(q.h))}</span><span class="tabular-nums text-slate-300">${q.n ? fmtK(q.n) : ''}${i ? ` <span class="${q.late ? 'text-red-300' : 'text-slate-500'}">${q.t == null ? '' : `${de ? 'da nach' : 'in after'} ${Math.round(q.s)} s`}</span>` : ''}</span></div>`).join('') || none(de ? 'Mitglieder unbekannt.' : 'Members unknown.')}</div>${y.wait && (live_ == null || live_ > y.go) ? `<div class="mt-1 text-amber-200">⏳ ${de ? `Musste ${y.wait} s warten` : `Had to wait ${y.wait} s`}${y.who >= 0 ? `, ${de ? 'auf' : 'for'} ${pN(y.who)}` : ''}</div>` : ''}${gi >= 0 ? gearHtml(gi) : ''}`;
    }
    TAB.rally = (t) => {
      if (!R.ry.length) return none(de ? 'Keine Rally-Daten (Replay einmal neu hochladen).' : 'No rally data (upload the replay again).');
      const Y = ryInfo().filter((y) => y.r[0] <= t && y.r[0] >= T0 && okT(y.a)), fin = (y) => y.end <= t;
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
      const rows = G.map((L_, pi) => { if (!okT(plTeam(pi))) return null; L_ = L_.filter((x) => x.t0 <= t && x.t0 >= T0 && (x.t1 <= t || t >= tEndM)); if (!L_.length) return null; const amt = L_.reduce((s_, x) => s_ + x.amt, 0); if (!(amt > 0)) return null; const act = L_.filter((x) => x.amt > 0).reduce((s_, x) => s_ + (x.t1 - x.t0), 0), tr = L_.filter((x) => x.gap != null && x.amt > 0), T_ = trips().filter((x) => x.p === pi && (!T0 || (x.te == null ? x.tl : x.te) >= T0) && ((x.te == null || x.late ? x.tl : x.te) <= t || t >= tEndM)), M_ = new Map(); let p = 0, d = 0, v = 0, l = 0; for (const x of T_) { if (x.lost) l += x.amt; else if (!x.late) p += x.est; else v += x.est; if (x.dead) d++; const k = x.h[0] + '|' + x.h[1]; M_.set(k, (M_.get(k) || 0) + x.amt); } const b = [...M_.entries()].sort((x, y) => y[1] - x[1])[0], am = T_.reduce((z, x) => z + x.amt, 0) - l;
        return { p: pi, nm: plName(pi), n: L_.filter((x) => x.amt > 0).length, amt, pm: act ? amt / (act / 600) : 0, gap: tr.length ? tr.reduce((s_, x) => s_ + x.gap, 0) / tr.length : null, det: tr.reduce((s_, x) => s_ + x.det, 0), opt: tr.length ? tr.filter((x) => x.better < 0).length / tr.length : null, pt: p, d, h: b ? b[0].split('|').map(Number) : [0, 0], late: v, lost: Math.round(l), per: am >= 40 ? (p + v) / am : null }; }).filter(Boolean);
      const weg = new Map(); for (const g of R.gat) if (g[4] === 1 && g[0] <= t) weg.set(g[1], (weg.get(g[1]) || 0) + g[3]); const T_ = trips().filter((x) => x.t0 <= t && (!T0 || (x.te == null ? x.tl : x.te) >= T0)), pv = srcR(t).map((x) => x[2]), cy = carryAt(t);
      const team = tmL().map((a) => { const L_ = T_.filter((x) => x.a === a), amt = L_.reduce((z, x) => z + gotAt(x, t) - (T0 ? gotAt(x, T0) : 0), 0), nF = L_.reduce((z, x) => z + x.L.filter((q) => q.t0 <= t && q.t1 >= T0 && q.amt > 0).length, 0), dn = L_.filter((x) => x.dead && x.te <= t).length, ok = L_.filter((x) => x.pts != null && x.te <= t), oa = ok.reduce((z, x) => z + x.amt, 0), f = oa ? ok.reduce((z, x) => z + x.pts, 0) / oa : null, late = t >= tEndM - 900 ? L_.filter((x) => x.late).reduce((z, x) => z + x.est, 0) : 0, lo = L_.filter((x) => x.lost && x.tl <= t).reduce((z, x) => z + x.amt, 0);
        const lie = [0, 0, 0]; let lv_ = 0; R.rs.forEach((r, i) => { if (r[3] <= t && r[4] > t && halfT(r[1], r[2]) === a) { lie[r[0] - 1]++; lv_ += Math.max(0, r[5] - (weg.get(i) || 0)); } });
        return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh flex justify-between" style="color:${COL[a].l}"><span>${tgN(a)}</span><span class="tabular-nums">${fmtN(pv[a])} ${de ? 'Punkte' : 'points'}</span></div><div class="alv-kg">${kpi(de ? 'gesammelt' : 'gathered', fmtN(amt), `${nF} ${de ? 'Felder' : 'fields'} · ${L_.length} ${de ? 'Fahrten' : 'trips'}`)}${kpi(de ? 'noch unterwegs' : 'on the way', cy[a][1] ? '+' + fmtN(cy[a][1]) : '–', cy[a][2] ? `${cy[a][2]} ${de ? 'Märsche' : 'marches'}` : '')}${kpi(de ? 'Punkte je 100' : 'points per 100', f ? Math.round(f * 100) : '–', de ? 'ohne Sammel-Kommandant 66' : '66 without gathering commander')}${kpi(de ? 'auf dem Heimweg besiegt' : 'defeated on the way home', dn, de ? 'zählt trotzdem' : 'still counts')}${kpi(de ? 'im Feld verloren' : 'lost in the field', lo ? fmtN(lo) : '0', de ? 'Ladung komplett weg' : 'load completely gone', lo ? '#fca5a5' : '')}${late ? kpi(de ? 'zu spät daheim' : 'home too late', fmtN(late), de ? 'verfallen' : 'expired', '#fca5a5') : ''}${kpi(de ? 'liegt auf eurer Hälfte' : 'lying on own half', `≈ ${fmtN(lv_ * (f || 0.66))}`, `${lie[2]}×3 · ${lie[1]}×2 · ${lie[0]}×1`)}</div></div>`; }).join('');
      const left = (() => { if (T0) return ''; const n = [0, 0, 0, 0], v = [0, 0, 0, 0], g_ = [0, 0, 0, 0], u = [0, 0, 0, 0], tou = new Set(); R.rs.forEach((r) => { if (r[3] <= t) { n[r[0]]++; v[r[0]] += r[5]; } }); for (const g of R.gat) if (g[4] === 1 && g[0] <= t) { g_[R.rs[g[1]][0]] += g[3]; tou.add(g[1]); } R.rs.forEach((r, i) => { if (r[3] <= t && !tou.has(i)) u[r[0]]++; }); const V = v[1] + v[2] + v[3], G_ = g_[1] + g_[2] + g_[3]; if (!V) return ''; const ro = [3, 2, 1].map((k) => ({ k, n: n[k], v: v[k], g: g_[k], l: v[k] - g_[k], u: u[k] })).concat([{ k: 0, n: n[1] + n[2] + n[3], v: V, g: G_, l: V - G_, u: u[1] + u[2] + u[3] }]);
        return sec('🌾 ' + (de ? 'Liegen geblieben' : 'Left on the map'), tbl('left', [['k', de ? 'Stufe' : 'Level', (r) => (r.k ? `${de ? 'Stufe' : 'Level'} ${r.k}` : `<b>${de ? 'Zusammen' : 'Total'}</b>`), -1], ['n', de ? 'erschienen' : 'spawned', (r) => `${r.n} ${gN(fmtN(r.v))}`, -1], ['u', de ? 'nie angefasst' : 'never touched', (r) => r.u, -1], ['g', de ? 'gesammelt' : 'gathered', (r) => `${fmtN(r.g)} ${gN(Math.round(100 * r.g / Math.max(1, r.v)) + ' %')}`, -1], ['l', de ? 'liegen geblieben' : 'left', (r) => `<b class="text-amber-200">${fmtN(r.l)}</b>`, -1], ['pt', de ? 'das wären Punkte' : 'worth points', (r) => `≈ ${fmtN(r.l * 0.66)}–${fmtN(r.l * 0.95)}`, -1]], ro, { no: 1 })); })();
      const LO = provLost().filter((x) => x.t <= t && x.t >= T0 && okT(x.a)), lost = sec('💀 ' + (de ? 'Ladung im Feld verloren' : 'Loads lost in the field'), tbl('plost', [['t', de ? 'Uhr' : 'Clock', (r) => jB(r.t - 50, ck(r.t), r.i), 1], ['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['h', de ? 'Kommandanten' : 'Commanders', (r) => prN(r.h), 1], ['n', de ? 'Proviant weg' : 'provisions lost', (r) => `<b class="text-red-300">−${fmtN(r.n)}</b>`, -1], ['pt', de ? 'Punkte' : 'points', (r) => `≈ −${fmtN(r.pt)}`, -1]], LO.map((x) => Object.assign({ nm: plName(x.p) }, x)), { so: ['t', 1], none: de ? 'Niemand hat eine Ladung im Feld verloren.' : 'Nobody lost a load in the field.' }));
      const nw_ = nextWave(t), wt = WAV.length ? fold('wav', `🌾 ${de ? 'Ressourcen-Wellen' : 'Resource waves'} (${WAV.length}) · ${nw_ ? `${de ? 'nächste um' : 'next at'} ${ck(nw_.t)}` : (de ? 'keine mehr' : 'none left')}`, () => tbl('wav', [['t', de ? 'Uhr' : 'Clock', (w) => ck(w.t)], ['n', de ? 'Neu 3 / 2 / 1' : 'New 3 / 2 / 1', (w) => `${w.n[2]} / ${w.n[1]} / ${w.n[0]}`], ['s', de ? 'Stufe 3 je Hälfte' : 'Level 3 per half', (w) => `<span style="color:${COL[0].l}">${w.s[0][2]}</span> : <span style="color:${COL[1].l}">${w.s[1][2]}</span>`], ['o', de ? 'lag vorher 3 / 2 / 1' : 'lying before 3 / 2 / 1', (w) => `${w.occ[2]} / ${w.occ[1]} / ${w.occ[0]}`], ['b', de ? 'blockiert' : 'blocked', (w) => (w.blk.length ? `${w.blk.length} ${gN(`(${[...new Set(w.blk.map((x) => esc(plName(x[1].p))))].join(', ')})`)}` : '–')]], WAV, { no: 1, n: 14, at: (w) => `data-alv-seek="${Math.max(0, w.t - 100)}"` })) : '';
      const c3 = (v, a, b, x) => `<span class="${v == null ? 'text-slate-500' : v >= a ? 'text-emerald-300' : v >= b ? 'text-amber-300' : 'text-red-300'}">${v == null ? '–' : x}</span>`;
      return `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${team}</div>` + sec('👤 ' + (de ? 'Sammler' : 'Gatherers'), tbl('gat', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['pt', de ? 'Punkte' : 'Points', (r) => `<b class="text-white">${fmtN(r.pt)}</b>${r.late ? ` <span class="text-red-300" title="${de ? 'zu spät daheim' : 'home too late'}">−${fmtN(r.late)}</span>` : ''}`, -1], ['amt', de ? 'Proviant' : 'Provisions', (r) => `${fmtN(r.amt)}${r.lost ? ` <span class="text-red-300" title="${de ? 'im Feld verloren' : 'lost in the field'}">💀${fmtN(r.lost)}</span>` : ''}`, -1], ['per', de ? 'je 100' : 'per 100', (r) => c3(r.per, 0.8, 0.7, Math.round(100 * r.per)), -1, de ? 'Punkte je 100 Proviant. Ohne Sammel-Kommandant 66.' : 'Points per 100 provisions. 66 without a gathering commander.'], ['n', de ? 'Felder' : 'Fields', (r) => r.n, -1], ['h', de ? 'Haupt-Paar' : 'Main pair', (r) => prN(r.h) + (r.d ? ` ${gN('☠' + r.d)}` : ''), 1], ['pm', de ? 'pro Min.' : 'per min', (r) => d1(r.pm), -1, de ? 'Proviant je Minute Sammeln' : 'provisions per gathering minute'], ['gap', de ? 'Ø Weg' : 'Avg travel', (r) => (r.gap == null ? '–' : mmss(r.gap / 10)), 1, de ? 'Laufzeit zum nächsten Feld' : 'travel time to the next field'], ['det', de ? 'Umweg' : 'Detour', (r) => `<span class="${r.det > 300 ? 'text-red-300' : ''}">${mmss(r.det / 10)}</span>`, -1], ['opt', de ? 'beste Wahl' : 'best choice', (r) => c3(r.opt, 0.8, 0.5, pct(r.opt)), -1]], rows, { so: ['pt', -1], n: 10, hc: { pt: -1, per: -1, pm: -1, gap: 1, det: 1, opt: -1 }, at: (r) => `data-alv-groute="${r.p}"`, none: de ? 'Keine Sammel-Daten (Replay neu hochladen).' : 'No gathering data.' }))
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
      const B_ = teamBuffs().filter((b) => b.f <= t && b.e >= T0 && okT(b.a)), pc = (v) => (100 * v / dur).toFixed(2) + '%';
      const lane = (a) => { const Q = B_.filter((b) => b.a === a), G = new Map(); for (const b of Q) { const k = (b.deb ? '1' : '0') + b.n; if (!G.has(k)) G.set(k, []); G.get(k).push(b); }
        return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div>${[...G.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([, L_]) => `<div class="alv-bl"><span class="truncate" title="${esc(L_[0].tx)}">${L_[0].k === 'sk' ? skSvg(L_[0].s, 14) : L_[0].k === 'bo' ? '☠' : '🏳️'} ${esc(L_[0].n)}${L_[0].deb ? ' <span class="text-red-300">▼</span>' : ''}</span><div class="alv-bt">${L_.map((b) => `<button type="button" data-alv-jt="${b.f}|-1" style="left:${pc(b.f)};width:max(3px,${pc(Math.min(b.e, t) - b.f)});background:${b.deb ? '#ef4444' : TBC[b.k]}" title="${ck(b.f)} – ${ck(b.e)} · ${esc(b.tx)}" aria-label="${esc(b.n)} ${ck(b.f)}"></button>`).join('')}<i style="left:${pc(S.t)}"></i></div></div>`).join('') || none(de ? 'Noch kein Buff.' : 'No boost yet.')}<div class="alv-bl"><span></span><div class="flex justify-between text-[10px] text-slate-500 tabular-nums">${[0, 0.25, 0.5, 0.75, 1].map((f) => `<span>${ck(dur * f)}</span>`).join('')}</div></div></div>`; };
      const BO = bosL().filter((b) => (b.t == null ? b.k : b.t) <= t && (b.t == null ? b.k : b.t) >= T0).map((b) => Object.assign({ d: b.t != null && b.k != null ? (b.k - b.t) / 10 : null, nm: b.p >= 0 ? plName(b.p) : '', hs: b.L ? b.L.reduce((z, q) => z + q[1], 0) : null, ti: b.t == null ? b.k : b.t }, b));
      return `<div class="grid ${tmL().length > 1 ? 'xl:grid-cols-2' : ''} gap-3 text-xs">${tmL().map(lane).join('')}</div>`
        + sec('📋 ' + (de ? 'Alle mit Uhrzeit' : 'All with times'), tbl('tb', [['f', de ? 'von' : 'from', (b) => jB(b.f), 1], ['e', de ? 'bis' : 'to', (b) => ck(b.e), 1], ['a', 'Team', (b) => `<b style="color:${COL[b.a].l}">${tgN(b.a)}</b>`, 1], ['n', de ? 'Was' : 'What', (b) => `${b.k === 'sk' ? skSvg(b.s, 14) + ' ' + esc(b.n) + ' ' + skTag(b.s) : (b.k === 'bo' ? '☠ ' : '🏳️ ') + esc(b.n)}`, 1], ['tx', de ? 'Wirkung' : 'Effect', (b) => `<span class="whitespace-normal text-slate-300">${esc(b.tx)}</span>`, 1], ['h', de ? 'Märsche' : 'Marches', (b) => b.h || '–', 1]], B_, { so: ['f', 1], n: 10 }))
        + sec('☠ Anubis', tbl('bos', [['ti', de ? 'erschienen' : 'appeared', (b) => (b.t == null ? '–' : jB(b.t)), 1], ['k', de ? 'besiegt' : 'defeated', (b) => (b.k == null || b.k > t ? '–' : jB(b.k - 30, ck(b.k))), 1], ['d', de ? 'hat gelebt' : 'lived', (b) => (b.d == null ? '–' : mmss(b.d)), 1], ['w', de ? 'Welle' : 'Wave', (b) => b.w, 1], ['nm', de ? 'besiegt von' : 'defeated by', (b) => (b.k == null || b.k > t ? '–' : `${pN(b.p)} ${b.a >= 0 ? gN(tgN(b.a)) : ''}`), 1], ['hs', de ? 'Treffer vom Boss' : 'Hits by the boss', (b) => (b.hs == null ? '–' : b.hs), -1]], BO, Object.assign({ so: ['ti', 1] }, (R.v || 0) >= 8 ? { key: (b) => b.al + '_' + b.w, sub: (b) => tbl('bosx' + b.al + b.w, [['p', de ? 'Spieler' : 'Player', (q) => pN(q.p), 1], ['d', de ? 'Schaden am Boss' : 'Damage to the boss', (q) => fmtK(q.d), -1], ['s', de ? 'Anteil' : 'Share', (q) => pct(q.s), -1], ['h', de ? 'vom Boss getroffen' : 'hit by the boss', (q) => (q.h ? q.h + '×' : '–'), -1]], b.L.map((q) => ({ p: q[0], h: q[1], d: q[2], s: q[2] / Math.max(1, b.L.reduce((z, y) => z + y[2], 0)) })), { so: ['d', -1] }) } : {})))
        + ((R.v || 0) < 8 ? none(de ? 'Allianz-Skills und wen der Boss getroffen hat, erscheinen, sobald dieses Replay einmal neu aus dem Match-Ordner hochgeladen ist.' : 'Alliance skills and whom the boss hit appear once this replay is uploaded again from the match folder.') : '')
        + note(de ? 'Balken anklicken springt hin. ▼ rot = Schwächung durch den Gegner. Ein besiegter Anubis bringt 4 Minuten lang mehr Punkte aus Gebäuden (15 %, beim zweiten innerhalb von 4 Minuten 25 %), ab der zweiten Welle dazu Marschtempo.' : 'Click a bar to jump. ▼ red = weakened by the enemy. A defeated Anubis gives more points from buildings for 4 minutes (15%, 25% for the second within 4 minutes), from the second wave on also march speed.');
    };
    TAB.pl = (t) => {
      const F = R.fin, af = afkOf(), fp = new Map(((F && F.pl) || []).map((r) => [r[0], r]));
      const rows = R.pl.map((p, i) => { const d = ksR(i, t), f = fp.get(i) || []; return { p: i, a: p[2], nm: p[1], k: d[0], s: d[1], tr: tradeR(d) || 0, d, w: cR(winC[i], t), l: cR(losC[i], t), g: cR(gatC[i], t), i: af[i].filter((x) => x[0] + 600 <= t && x[1] > T0).reduce((z, x) => z + Math.min(x[1], t) - Math.max(T0, x[0]), 0), pt: f[2] || 0 }; }).filter((r) => okT(r.a));
      const best = tmL().map((a) => { const L_ = rows.filter((r) => r.a === a && r.k + r.s > 1e5).sort((x, y) => y.tr - x.tr); return L_.length ? `<div class="rounded-lg border border-ink-800 bg-ink-950/60 px-2.5 py-1.5 text-xs"><b style="color:${COL[a].l}">${tgN(a)}</b> · ${de ? 'bester Trade' : 'best trade'} ${esc(plName(L_[0].p))} <b class="${tradeCls(L_[0].d)}">${tradeTxt(L_[0].d)}</b> · ${de ? 'schlechtester' : 'worst'} ${esc(plName(L_[L_.length - 1].p))} <b class="${tradeCls(L_[L_.length - 1].d)}">${tradeTxt(L_[L_.length - 1].d)}</b></div>` : ''; }).join('');
      return `<div class="grid sm:grid-cols-2 gap-2 mb-2">${best}</div>` + tbl('pl', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p) + (F && F.mvp === r.p ? ' ⭐' : ''), 1], ['k', 'Kills', (r) => fmtK(r.k), -1], ['s', de ? 'Schwer verwundet' : 'Sev. wounded', (r) => fmtK(r.s), -1], ['tr', 'Trade', (r) => `<b class="${tradeCls(r.d)}">${tradeTxt(r.d)}</b>`, -1, de ? 'Kills geteilt durch eigene Schwerverwundete' : 'kills divided by own severely wounded'], ['w', de ? 'Siege (beteiligt)' : 'Wins (involved)', (r) => fmtN(r.w), -1], ['l', de ? 'Verlorene Märsche' : 'Marches lost', (r) => fmtN(r.l), -1], ['g', de ? 'Gesammelt' : 'Gathered', (r) => fmtN(r.g), -1], ['i', 'AFK', (r) => (r.i ? mmss(r.i / 10) : '–'), -1], ['pt', de ? 'Punkte (Ende)' : 'Points (end)', (r) => fmtN(r.pt), -1]], rows, { so: ['k', -1], n: 20, at: (r) => `data-alv-cardp="${r.p}"`, hc: { k: -1, tr: -1, w: -1, l: 1, g: -1, i: 1, pt: -1 } })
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
      return tbl('eff', [['rk', '#', (x) => (x.rk == null ? '–' : x.rk), 1], ['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['all', de ? 'Effektivität' : 'Effectiveness', (x) => `<div class="flex items-center gap-1.5"><b class="tabular-nums w-10 text-white">${pct(x.all)}</b><span class="alv-hsm h-1.5 rounded bg-ink-800 w-24 overflow-hidden"><span class="block h-full" style="width:${(x.all || 0) * 100}%;background:${col(plTeam(x.p)).c}"></span></span></div>`, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', (x) => cV(x.aoe, 0.65, 0.5), -1], ['use', de ? 'Wut-Nutzung' : 'Rage use', (x) => cV(x.use, 0.8, 0.65), -1], ['act', de ? 'Aktivität' : 'Activity', (x) => cV(x.act, 0.95, 0.88), -1], ['tr', de ? 'Kampf-Tausch' : 'Exchange', (x) => cV(x.tr, 0.5, 0.4), -1], ['c', 'Skills', (x) => x.c, -1]], rows, { so: ['rk', 1], n: 15, hc: { all: -1, aoe: -1, use: -1, act: -1, tr: -1, c: -1 }, key: (x) => x.p, sub: (x) => pairTb('effx' + x.p, x.p, 8) + `<div class="mt-1.5"><button type="button" data-alv-cardp="${x.p}" class="px-2 py-0.5 rounded-md border border-ink-600 hover:text-gold-300">🃏 ${de ? 'Spieler-Karte' : 'Player card'}</button></div>` })
        + note(de ? 'Spieler anklicken klappt seine Märsche auf. Effektivität = Durchschnitt der vier Werte, ab 30 Skills. AoE-Treffer: getroffene von möglichen Gegnern. Aktivität: Zeit mit Gegner in Reichweite, in der der Marsch kämpft oder läuft. Kampf-Tausch: Kills ÷ (Kills + eigene Schwerverwundete).' : 'Click a player to open the marches. Effectiveness = average of the four values, from 30 skills. AoE hits: hit of possible enemies. Activity: time with an enemy in range in which the march fights or moves. Exchange: kills ÷ (kills + own severely wounded).');
    };
    // ---- Märsche: Pausen, 5/4 Märsche draußen, AFK, Tempo
    const outC = (P, t1) => { const c = [0, 0, 0, 0, 0, 0], t0 = P.t0; t1 = Math.min(t1, P.t1); if (t1 >= P.t1) return P.c; if (t1 <= t0) return c; let n = 0, l = t0; for (const [t, k] of P.n) { const z = Math.max(t0, Math.min(t1, t)); if (z > l) { c[Math.max(0, Math.min(5, n))] += z - l; l = z; } n = k; if (t >= t1) break; } if (t1 > l) c[Math.max(0, Math.min(5, n))] += t1 - l; return c; };
    const outR = (P, t1) => { const a = outC(P, t1); if (!T0) return a; const b = outC(P, T0); return a.map((v, i) => Math.max(0, v - b[i])); };
    const gapL = (p, t) => outs()[p].gap.filter((g) => g[0] <= t && g[0] >= T0 && (g[1] < 0 || g[1] <= t)).map((g) => ({ kd: g[10] || 0, f: g[0], e: g[1], d: ((g[1] < 0 ? Math.min(t, tEndM) : g[1]) - g[0]) / 10, dead: g[2], h: [g[3], g[4]], i: g[5], hi: g[6], k: g[7], nh: [g[8], g[9]], nk: g[8] ? pairK([g[8], g[9]]) : '', hk: pairK([g[3], g[4]]) }));
    // Sprung zum Heimkommen (der Marsch, der heimkam) und zum Losschicken (der Marsch, der danach losging)
    const atHome = (g) => (g.hi >= 0 ? Math.max(R.m[g.hi].s, Math.min(g.f, R.m[g.hi].e) - 20) : g.f - 20), jHome = (g) => jB(atHome(g), ck(g.f), g.hi), jNext = (g) => (g.e < 0 ? (de ? 'nicht mehr' : 'not again') : jB(g.e + 10, ck(g.e), g.i));
    const gapT = (g) => `${g.dead ? '☠' : '↩'} ${prN(g.h)}${g.e < 0 ? '' : g.nk === g.hk ? '' : ` → ${prN(g.nh)}`}`;
    // Warum waren keine 5 draußen? Jede Lücke auf einem der 5 Plätze mit Grund
    const PK = { m: [de ? 'Im Feld' : 'In the field', '#38bdf8'], gar: [de ? 'Im Gebäude' : 'In a building', '#22c55e'], ry: ['Rally', '#a855f7'], gat: [de ? 'Sammelt' : 'Gathering', '#eab308'], rb: [de ? 'Heimweg' : 'Way home', '#64748b'] }, PKO = { rw: 'ry', tot: 'm' };
    const idleL = (P, t1) => { const L_ = [], e_ = Math.min(t1, P.t1); P.sl.forEach((Q, k) => { const f = Q.length ? Q[0].s : 1e9; if (f > P.t0 + 100) L_.push({ k, f: P.t0, e: f < 1e9 ? f : -1, w: 'new', nh: Q.length ? Q[0].c.h : null, i: Q.length ? Q[0].c.x : -1, hi: -1 }); }); for (const g of gapL(P.p, 1e9)) if (g.f < e_ && !(P.left && g.e < 0 && g.f >= P.t1 - 1)) L_.push(Object.assign({}, g, { w: g.dead ? 'dead' : 'home' })); return L_.filter((g) => g.f < e_ && (g.e < 0 || g.e > T0)).map((g) => Object.assign(g, { d: ((g.e < 0 ? e_ : Math.min(g.e, e_)) - g.f) / 10, op: g.e < 0 || g.e > e_, mv: R.ct.some((q) => q[0] === P.p && q[1] > Math.max(g.f, 200) && q[1] < (g.e < 0 ? e_ : g.e)) })); };
    const KN = [['⚔️', 'Field Marches', 'Field March', 'field marches', 'field march'], ['🔺', 'Rally-Märsche', 'Rally-Marsch', 'rally marches', 'rally march'], ['🏛', 'Garnison', 'Garnison-Marsch', 'garrison', 'garrison march'], ['🌾', 'Sammeln', 'Sammel-Marsch', 'gathering', 'gathering march']], kN = (k) => KN[k || 0][de ? 2 : 4], kM = (k) => KN[k || 0][de ? 1 : 3];
    // andere Märsche, die während dieser Pause losgeschickt wurden
    const othS = (p, g, t) => { const e = g.e < 0 ? t : g.e; return outs()[p].seg.filter((x) => x.s > g.f + 5 && x.s < e - 5 && x.s <= t); }, othT = (p, g, t) => { const L_ = othS(p, g, t); return L_.length ? `<span class="text-slate-300">${L_.length} ${L_.length === 1 ? (de ? 'anderer' : 'other') : (de ? 'andere' : 'others')}</span> ${L_.slice(0, 4).map((x) => jB(x.s + 10, ck(x.s), x.x)).join(' ')}${L_.length > 4 ? ` <span class="text-slate-500">+${L_.length - 4}</span>` : ''}` : '<span class="text-slate-500">–</span>'; };
    const whyT = (g) => `${g.w === 'new' ? (de ? 'noch kein Marsch auf diesem Platz' : 'no march on this slot yet') : g.w === 'dead' ? `☠ ${prN(g.h)} ${de ? 'besiegt' : 'defeated'}` : `↩ ${prN(g.h)} ${de ? 'nach Hause geholt' : 'brought home'}`}${g.kd ? ` <span class="alv-pl">${KN[g.kd][0]} ${kN(g.kd)}</span>` : ''}${g.mv ? ` <span class="text-slate-400">· ${de ? 'in der Zeit umgezogen' : 'moved the city meanwhile'}</span>` : ''}`;
    const slotW = (P, t1) => { const I_ = idleL(P, t1).filter((g) => g.d >= 10), PU = new Map(); for (const x of P.seg) if (x.s <= t1 && x.e >= T0) { const k = pairK(x.h); PU.set(k, (PU.get(k) || 0) + 1); } const PL_ = [...PU.entries()].sort((a, b) => b[1] - a[1]); return `<div class="text-xs text-slate-200 mb-1.5"><b class="text-white">${PL_.length} ${PL_.length === 1 ? (de ? 'Paar' : 'pair') : (de ? 'verschiedene Paare' : 'different pairs')}</b> ${de ? 'benutzt' : 'used'}: ${PL_.map(([k, n]) => `${prN(k.split('|').map(Number))} ${gN(n + '×')}`).join(' · ')}</div><div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-300 mb-1">${Object.values(PK).map(([l, c]) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${c}"></span>${l}</span>`).join('')}<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:rgba(239,68,68,.45)"></span>${de ? 'zu Hause' : 'at home'}</span></div><canvas data-alv-ch data-alv-slc="${P.p}" class="w-full cursor-pointer block" role="img" aria-label="${de ? 'Die 5 Marsch-Plätze im Verlauf' : 'The 5 march slots over time'}" style="height:134px"></canvas>
      <div class="mt-2 mb-0.5 font-semibold text-slate-200">${de ? 'Warum waren keine 5 draußen?' : 'Why were there not 5 out?'}</div>${tbl('slw' + P.p, [['d', de ? 'Dauer' : 'Length', (g) => `<b class="${g.d > 60 ? 'text-red-300' : 'text-white'}">${sS(g.d)}</b>`, -1], ['f', de ? 'von' : 'from', (g) => (g.w === 'new' ? ck(g.f) : jHome(g)), 1], ['e', de ? 'bis' : 'to', (g) => (g.op ? (g.e < 0 ? (de ? 'nicht mehr los' : 'not sent again') : '…') : jNext(g)), 1], ['w', de ? 'Grund' : 'Reason', whyT, 1], ['nk', de ? 'danach los' : 'sent next', (g) => (g.op || !g.nh ? '–' : prN(g.nh)), 1]], I_, { so: ['d', -1], n: 10, none: de ? 'Keine Lücke über 10 Sekunden.' : 'No gap over 10 seconds.' })}`; };
    function drawSl() {
      host.querySelectorAll('[data-alv-slc]').forEach((el) => { const p = +el.dataset.alvSlc, q = cvs(`[data-alv-slc="${p}"]`), P = outs()[p]; if (!q || !P) return; const { c, g, w, h } = q, L0 = 14, RH = 22, X_ = (t) => L0 + t / dur * (w - L0 - 6), t1 = Math.min(S._st || S.t, tEndM), top = 1, bot = top + 5 * RH; axisT(g, X_, top, bot, h - 8, w);
        for (let k = 0; k < 5; k++) { const y = top + k * RH; g.fillStyle = '#8fa0b8'; g.textAlign = 'left'; g.font = '10px Inter, system-ui'; g.fillText(String(k + 1), 2, y + RH / 2); const a = X_(Math.min(P.t0, t1)), b = X_(Math.min(P.t1, t1)); g.fillStyle = 'rgba(239,68,68,.32)'; g.fillRect(a, y + 3, Math.max(0, b - a), RH - 6);
          for (const x of P.sl[k]) for (const y_ of x.c.q) { const pr = (s, e, kd) => { s = Math.max(s, x.s); e = Math.min(e, x.e, t1); if (e <= s) return; const x0_ = X_(s); g.fillStyle = PK[kd][1]; g.fillRect(x0_, y + 2, Math.max(1, X_(e) - x0_), RH - 4); }; const kd = PKO[y_.k] || y_.k; if (y_.hw) { pr(y_.s, y_.hw, kd); pr(y_.hw, y_.e, 'rb'); } else pr(y_.s, y_.e, kd); }
          let lk = ''; for (const x of P.sl[k]) if (x.s < t1) { const xa = X_(x.s), bw = X_(Math.min(x.e, t1)) - xa, pk = pairK(x.c.h), a_ = heroName(x.c.h[0]), b_ = x.c.h[1] ? heroName(x.c.h[1]) : '', nw = lk && lk !== pk; g.fillStyle = nw ? '#fde68a' : '#07090f'; g.fillRect(xa - (nw ? 1 : 0.5), y + 2, nw ? 2 : 1, RH - 4); lk = pk;
            if (bw > 26) { g.font = '600 10px Inter, system-ui'; const sh = (n) => { const w_ = n.replace(/\s*\(.*\)/, '').split(' '); return w_[0].length <= 3 && w_[1] ? w_[0] + ' ' + w_[1] : w_[0]; }, V_ = [b_ ? a_ + ' + ' + b_ : a_, b_ ? sh(a_) + ' + ' + sh(b_) : sh(a_), a_, sh(a_)], tx = V_.find((s) => g.measureText(s).width < bw - 8); if (tx) { g.lineWidth = 3; g.strokeStyle = 'rgba(7,9,15,.75)'; g.lineJoin = 'round'; g.textAlign = 'left'; g.strokeText(tx, xa + 5, y + RH / 2 + 0.5); g.fillStyle = '#fff'; g.fillText(tx, xa + 5, y + RH / 2 + 0.5); } } } }
        g.fillStyle = '#fde68a'; g.fillRect(X_(S.t) - 1, top, 2, bot - top); c._x = [L0, w - 6];
        c._at = (px, py) => { const k = Math.floor((py - top) / RH), t = (px - L0) / (w - L0 - 6) * dur; if (k < 0 || k > 4 || t < 0 || t > t1) return null; const x = P.sl[k].find((z) => z.s <= t && z.e >= t); if (!x) return { t, k, gap: t >= P.t0 && t <= P.t1 ? idleL(P, 1e9).find((z) => z.k === k && z.f <= t && (z.e < 0 || z.e >= t)) : null }; const Q = x.c.q.filter((z) => z.s <= t && z.e >= t), y_ = Q[Q.length - 1] || x.c.q[0]; return { t, k, x, y: y_ }; };
        c._tip = (px, py) => { const z = c._at(px, py); if (!z) return ''; if (!z.x) return z.gap ? `<b>${ck(z.t)}</b> · ${de ? 'zu Hause' : 'at home'} ${sS(z.gap.d)}<br>${whyT(z.gap)}${z.gap.e >= 0 && z.gap.nh ? `<br>${de ? 'danach' : 'then'}: ${prN(z.gap.nh)}` : ''}` : ''; const y = z.y, hw = y.hw && z.t >= y.hw, kd = hw ? 'rb' : PKO[y.k] || y.k; return `<b>${ck(z.t)}</b> · ${PK[kd][0]}${y.k === 'gar' && y.x >= 0 ? ` · ${esc(bldN(y.x))}` : ''}<br>${prN(z.x.c.h)}<br><span class="text-slate-400">${ck(z.x.s)} – ${ck(z.x.e)} ${de ? 'draußen' : 'out'}${y.u && y.k !== 'rb' ? ` · ${de ? 'in der Aufnahme nicht zu sehen' : 'not visible in the recording'}` : ''}</span>`; }; });
    }
    function clickSl(c, px, py) { const z = c._at && c._at(px, py); if (!z) return; if (!z.x) { if (z.gap && z.gap.hi >= 0) goTo(atHome(z.gap), R.m[z.gap.hi]); else goTo(z.t, null); return; } const y = z.y; if (y.k === 'gar' && y.x >= 0) goTo(z.t, null, { sel: { b: y.x }, xy: [R.bd[y.x][1], R.bd[y.x][2]] }); else if ((y.k === 'gat' || y.x < 0) && y.z) goTo(z.t, null, { xy: y.z }); else goTo(z.t, y.x >= 0 && y.k !== 'gat' ? R.m[y.x] : null); }
    // ---- Marschtempo: je Team nach Art (Feld, Filler, Sammeln), je Spieler als Diagramm, dazu das gemessene Tempo in vier Situationen
    let SPDV = null, SPDC = null; const SPC = { f: ['#e2e8f0', de ? 'Feld' : 'Field', '⚔️'], j: ['#fbbf24', 'Filler', '🧱'], g: ['#4ade80', de ? 'Sammeln' : 'Gathering', '🌾'], x: ['#64748b', de ? 'Rally- oder Garnisons-Leader' : 'rally or garrison leader', '👑'] };
    const midV = (L_) => { if (!L_.length) return null; const a = L_.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; }, n2s = (v) => (v == null ? '–' : v.toFixed(2).replace('.', DZ));
    function spdAll() {
      if (SPDV) return SPDV; const S_ = [], RY = new Map(ryInfo().map((y) => [y.r[5], y])), ST = stays();
      outs().forEach((P) => { if (!P || !P.sl || (P.a !== 0 && P.a !== 1)) return; P.sl.forEach((Q) => Q.forEach((z) => { const q = z.c.q, gat = q.some((y) => y.k === 'gat'), wk = (y) => y.k === 'm' || y.k === 'tot';
        q.forEach((y, i) => { if (!wk(y) || !(y.x >= 0)) return; const m = R.m[y.x]; if (!m || !m.v || m.rb) return; let nb = null; for (let j = i + 1; j < q.length && !nb; j++) if (!wk(q[j]) && q[j].k !== 'rb') nb = q[j]; for (let j = i - 1; j >= 0 && !nb; j--) if (!wk(q[j]) && q[j].k !== 'rb') nb = q[j];
          let c = 'f'; if (gat) c = 'g'; else if (nb && (nb.k === 'rw' || nb.k === 'ry')) { const r = RY.get(nb.x); c = r && r.p === P.p ? 'x' : 'j'; } else if (nb && nb.k === 'gar') { const s = ST.find((x) => x.p === P.p && x.bi === nb.x && x.h[0] === z.c.h[0] && x.f <= nb.e && x.e >= nb.s); c = s && s.ld >= s.d * 0.5 ? 'x' : 'j'; }
          const pv = i > 0 ? q[i - 1] : null; S_.push({ p: P.p, a: P.a, m, h: z.c.h, c, v: m.v, ex: pv && (pv.k === 'gar' || pv.k === 'gat') ? y.s : -1 }); }); })); });
      return (SPDV = S_);
    }
    const spdLegs = (m) => { const v = []; for (const o of m.o || []) { let pt = o[0], px = o[2], py = o[3]; for (let i = 4; i + 2 < o.length; i += 3) { if (o[i] > o[1]) break; const dd = Math.hypot(o[i + 1] - px, o[i + 2] - py), tt = o[i] - pt; if (dd > 2 && tt >= 20) v.push([pt, o[i], (dd / tt) * 10]); pt = o[i]; px = o[i + 1]; py = o[i + 2]; } } return v; };
    // Bedingtes Tempo: Laufstücke in einer Situation gegen die Laufstücke desselben Marsches ohne jede Situation
    function spdCond() {
      if (SPDC) return SPDC; const AT = new Map(); for (let i = 0; i + 3 < R.bm.length; i += 4) { let L_ = AT.get(R.bm[i + 1]); if (!L_) { L_ = []; AT.set(R.bm[i + 1], L_); } L_.push([R.bm[i + 2], R.bm[i + 3]]); }
      const MI = new Map(R.m.map((m, i) => [m, i])), T_ = [0, 1].map(() => ({ n: [], c: [[], [], [], []], mm: [0, 0, 0, 0], mn: [0, 0, 0, 0] })), PR = new Map(), inI = (L_, t) => !!L_ && L_.some((x) => x[0] <= t && t <= x[1]);
      for (const s of spdAll()) { const m = s.m, L_ = spdLegs(m); if (L_.length < 4) continue; const at = AT.get(MI.get(m)), slow = []; for (const x of m.dbf || []) if (x[2] === 6050) for (let k = 5; k + 2 < x.length; k += 3) slow.push([x[k], x[k + 1]]);
        const sk = [], g = m.rg || []; let gm = 0; for (let i = 1; i < g.length; i += 2) gm = Math.max(gm, g[i]); for (let i = 3; i < g.length; i += 2) if (g[i - 2] - g[i] >= gm * 0.4 && gm > 0) sk.push(g[i - 1]);
        const N = [], C = [[], [], [], []]; for (const [a, b, v] of L_) { const t = (a + b) / 2; if (inI(slow, t)) continue; const f = [inI(at, t), sk.some((x) => x <= t && t <= x + 60), s.ex >= 0 && t >= s.ex && t <= s.ex + 100, m.mx > 0 && trAt(m.tr, t) > 0 && trAt(m.tr, t) < m.mx * 0.5]; if (!f.some(Boolean)) N.push(v); f.forEach((on, k) => { if (on) C[k].push(v); }); }
        if (N.length < 2) continue; const base = midV(N), T = T_[s.a], pk = s.a + '|' + pairK(s.h); let q = PR.get(pk); if (!q) { q = { a: s.a, h: s.h, c: [[], [], [], []], nb: [], n: 0 }; PR.set(pk, q); } q.n++; N.forEach((v) => { T.n.push(v / base); q.nb.push(v / base); });
        C.forEach((L2, k) => { if (!L2.length) return; const r = midV(L2) / base; L2.forEach((v) => { T.c[k].push(v / base); q.c[k].push(v / base); }); T.mn[k]++; if (r >= 1.1) T.mm[k]++; }); }
      return (SPDC = { T: T_, P: [...PR.values()] });
    }
    // Ein Bonus zeigt sich als Laufstück, das deutlich schneller ist als das normale Tempo desselben Marsches: Anteil solcher Stücke und wie viel schneller sie sind
    const spdSh = (L_, min) => (L_.length >= (min || 8) ? L_.filter((r) => r >= 1.1).length / L_.length : null), spdBo = (L_) => { const F_ = L_.filter((r) => r >= 1.1); return F_.length >= 3 ? midV(F_) - 1 : null; }, spdCl = (s, b) => (s == null ? '' : b != null && s >= b + 0.12 ? 'text-emerald-300' : 'text-slate-300');
    const SPN = de ? ['wird angegriffen', 'macht gerade Skill-Schaden', 'verlässt Gebäude oder Ressourcen-Platz', 'unter 50 % Truppen'] : ['is being attacked', 'is dealing skill damage', 'leaves a building or resource spot', 'below 50% troops'], SPI = ['🛡', '✨', '🚪', '💔'];
    function spdHtml(mid) {
      const A = spdAll().filter((s) => okT(s.a)), all = A.map((s) => s.v).sort((x, y) => x - y); if (!all.length) return none(de ? 'Keine Tempo-Werte in diesem Replay.' : 'No speed values in this replay.');
      const lo = Math.floor(all[0] * 10) / 10, hi = Math.max(lo + 0.5, Math.ceil(all[Math.floor(all.length / 2)] * 20) / 10), X = (v) => 100 * Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
      const hist = (V, col, md) => { const n = 30, B = new Array(n).fill(0); for (const v of V) B[Math.max(0, Math.min(n - 1, Math.floor((v - lo) / (hi - lo) * n)))]++; const mx = Math.max(1, ...B); return `<div style="position:relative;display:flex;align-items:flex-end;gap:1px;height:34px;background:rgba(7,9,15,.6);border-radius:6px;overflow:hidden">${B.map((b) => `<div style="flex:1;height:${b ? Math.max(8, 100 * b / mx) : 0}%;background:${col};opacity:.85"></div>`).join('')}${md != null ? `<div style="position:absolute;top:0;bottom:0;width:2px;background:#fff;left:${X(md)}%"></div>` : ''}</div>`; };
      const say = [], cards = ['f', 'j', 'g'].map((c) => { const V = tmL().map((a) => A.filter((s) => s.a === a && s.c === c).map((s) => s.v)), M = V.map(midV), ok = M.filter((x) => x != null).length === 2 && V.every((x) => x.length >= 5), w = ok ? (M[0] === M[1] ? -1 : M[0] > M[1] ? 0 : 1) : -1, df = ok && w >= 0 ? Math.round(100 * (Math.max(M[0], M[1]) / Math.min(M[0], M[1]) - 1)) : 0;
        if (ok && w >= 0 && df >= 1) say.push(`<b style="color:${COL[tmL()[w]].l}">${tgN(tmL()[w])}</b> ${de ? `ist bei <b>${SPC[c][1]}</b> ${df} % schneller` : `is ${df}% faster on <b>${SPC[c][1]}</b>`}`);
        return `<div class="alv-tb"><div class="alv-tbh">${SPC[c][2]} ${SPC[c][1]}</div>${tmL().map((a, i) => `<div class="mt-1.5"><div class="flex justify-between text-[11px]"><b style="color:${COL[a].l}">${tgN(a)}${ok && w === i && df >= 1 ? ' ✓' : ''}</b><span class="tabular-nums text-slate-300">${V[i].length ? `${de ? 'Mitte' : 'median'} <b class="text-white">${n2s(M[i])}</b> · Ø ${n2s(V[i].reduce((x, y) => x + y, 0) / V[i].length)} · ${V[i].length} ${de ? 'Märsche' : 'marches'}` : (de ? 'keine' : 'none')}</span></div>${hist(V[i], C2[a], M[i])}</div>`).join('')}<div class="flex justify-between text-[10px] text-slate-500 mt-0.5"><span>${n2s(lo)}</span><span>${de ? 'Tempo →' : 'speed →'}</span><span>${n2s(hi)}+</span></div></div>`; }).join('');
      let o = sec('🏃 ' + (de ? 'Tempo je Team: Feld, Filler, Sammeln' : 'Speed per team: field, filler, gathering'), (say.length ? `<div class="text-xs text-slate-200 mb-2">${say.join(' · ')}.</div>` : '') + `<div class="grid md:grid-cols-3 gap-3">${cards}</div>` + note(de ? 'Weißer Strich = Mitte (die Hälfte der Märsche ist schneller, die Hälfte langsamer). Je weiter rechts die Balken, desto schneller.' : 'White line = median (half of the marches are faster, half slower). The further right the bars, the faster.'), '', 'mt-1', 'spdt');
      const P_ = new Map(); for (const s of A) { let q = P_.get(s.p); if (!q) { q = { p: s.p, nm: plName(s.p), L: [], H: new Map() }; P_.set(s.p, q); } q.L.push(s); const k = pairK(s.h) + '|' + s.c, h = q.H.get(k) || { h: s.h, c: s.c, V: [] }; h.V.push(s.v); q.H.set(k, h); }
      const rows = [...P_.values()].map((q) => { const md = (c) => midV(q.L.filter((s) => s.c === c).map((s) => s.v)); return Object.assign(q, { f: md('f'), j: md('j'), g: md('g'), n: q.L.length, so: md('f') || md('j') || md('g') || 0 }); });
      const strip = (q) => `<div style="position:relative;height:16px;min-width:150px;background:rgba(7,9,15,.6);border-radius:8px">${q.L.slice(0, 80).map((s) => `<i style="position:absolute;top:5px;width:6px;height:6px;border-radius:50%;margin-left:-3px;left:${X(s.v)}%;background:${SPC[s.c][0]};opacity:.75"></i>`).join('')}${q.f != null ? `<i style="position:absolute;top:1px;bottom:1px;width:2px;background:#fff;left:${X(q.f)}%"></i>` : ''}</div>`, cc = (k) => [k, `${SPC[k][2]} ${SPC[k][1]}`, (q) => (q[k] == null ? gN('–') : `<span class="${k === 'f' && q.f < mid * 0.92 ? 'text-red-300' : 'text-white'}">${n2s(q[k])}</span>`), -1];
      o += sec('👤 ' + (de ? 'Tempo je Spieler' : 'Speed per player'), `<div class="flex flex-wrap gap-x-3 text-[11px] text-slate-400 mb-1">${['f', 'j', 'g', 'x'].map((k) => `<span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${SPC[k][0]};margin-right:4px"></i>${SPC[k][1]}</span>`).join('')}<span>${de ? 'weißer Strich = Mitte im Feld' : 'white line = field median'}</span></div>` + tbl('spd', [['nm', de ? 'Spieler' : 'Player', (q) => pN(q.p), 1], ['so', `${n2s(lo)} – ${n2s(hi)}`, strip, -1], cc('f'), cc('j'), cc('g'), ['n', de ? 'Märsche' : 'Marches', (q) => q.n, -1]], rows, { so: ['so', -1], n: 15, key: (q) => q.p, sub: (q) => [...q.H.values()].sort((x, y) => y.V.length - x.V.length).slice(0, 12).map((h) => `<div>${SPC[h.c][2]} ${prN(h.h)} <b>${n2s(midV(h.V))}</b> ${gN(h.V.length + '×')}</div>`).join(''), none: '–' }), '', '', 'spdp');
      o += foldL('spdc', '🧪 ' + (de ? 'Bedingtes Tempo: schneller in bestimmten Situationen?' : 'Conditional speed: faster in certain situations?'), () => { const D = spdCond(), tb = `<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-slate-400"><th class="text-left px-1">${de ? 'Situation' : 'Situation'}</th>${tmL().map((a) => `<th class="text-left px-1" style="color:${COL[a].l}">${tgN(a)}</th>`).join('')}</tr></thead><tbody>${SPN.map((n, k) => `<tr class="border-t border-ink-800"><td class="px-1 py-1">${SPI[k]} ${n}</td>${tmL().map((a) => { const T = D.T[a], b = spdSh(T.n, 20), s = spdSh(T.c[k], 20), bo = spdBo(T.c[k]); return `<td class="px-1 py-1">${s == null ? gN(de ? 'zu wenig Daten' : 'not enough data') : `<b class="${spdCl(s, b)}">${Math.round(s * 100)} %</b> ${de ? 'der Laufstücke schneller' : 'of the pieces faster'}${bo != null ? `, ${de ? 'dann' : 'then'} <b class="text-white">+${Math.round(bo * 100)} %</b>` : ''} ${gN(`${de ? 'sonst' : 'otherwise'} ${b == null ? '–' : Math.round(b * 100) + ' %'} · ${T.mm[k]}/${T.mn[k]} ${de ? 'Märsche' : 'marches'}`)}`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
        const PRr = D.P.filter((q) => okT(q.a) && q.c.some((L_) => L_.length >= 8)).map((q) => Object.assign(q, { nm: heroName(q.h[0]), b: spdSh(q.nb, 8), d0: spdSh(q.c[0]), d1: spdSh(q.c[1]), d2: spdSh(q.c[2]), d3: spdSh(q.c[3]) })).map((q) => Object.assign(q, { mx: Math.max(...[q.d0, q.d1, q.d2, q.d3].map((s) => (s == null ? -9 : s - (q.b || 0)))) })), dc = (k) => ['d' + k, SPI[k], (q) => { const s = q['d' + k], bo = spdBo(q.c[k]); return s == null ? gN('–') : `<b class="${spdCl(s, q.b)}">${Math.round(s * 100)} %</b>${bo != null ? gN(' +' + Math.round(bo * 100) + ' %') : ''}`; }, -1, SPN[k] + (de ? ': Anteil der Laufstücke, die über 10 % schneller sind als sonst, dahinter wie viel schneller' : ': share of path pieces more than 10% faster than usual, then by how much')];
        return tb + `<div class="mt-3">${tbl('spdq', [['nm', de ? 'Kommandanten' : 'Commanders', (q) => `${prN(q.h)}${sT() < 0 ? ` <span style="color:${COL[q.a].l}">${tgN(q.a)}</span>` : ''}`, 1], dc(0), dc(1), dc(2), dc(3), ['b', de ? 'sonst' : 'otherwise', (q) => (q.b == null ? '–' : Math.round(q.b * 100) + ' %'), -1, de ? 'Anteil schneller Laufstücke ohne jede dieser Situationen (Grundrauschen)' : 'share of fast pieces outside all of these situations (noise level)'], ['n', de ? 'Märsche' : 'Marches', (q) => q.n, -1]], PRr, { so: ['mx', -1], n: 12, none: de ? 'Zu wenig Laufstücke für eine Aussage.' : 'Too few path pieces to tell.' })}</div>` + note(de ? 'Gemessen, nicht aus dem Spiel gelesen: Das Spiel schickt nicht mit, welcher Bonus aktiv ist. Ein Bonus zeigt sich als Laufstück, das über 10 % schneller ist als das normale Tempo desselben Marsches. Gezeigt wird, wie oft das in der Situation vorkommt, wie oft sonst („sonst“) und um wie viel schneller diese Stücke sind. Grün = klar öfter als sonst. Im Kampf laufen Märsche oft langsamer, deshalb zählt nicht der Schnitt, sondern der Anteil schneller Stücke. Laufstücke mit einem Tempo-Debuff vom Gegner zählen nicht. Ark-Skills und andere Buffs können die Werte trotzdem verschieben. „Skill-Schaden“ = bis 6 Sekunden nach einem eigenen Skill, „verlässt“ = bis 10 Sekunden nach dem Rausgehen. Werte ab 8 Laufstücken.' : 'Measured, not read from the game: the game does not send which bonus is active. A bonus shows as a path piece more than 10% faster than the normal speed of the same march. Shown is how often that happens in the situation, how often otherwise, and by how much these pieces are faster. Green = clearly more often than otherwise. Marches often walk slower in fights, so the share of fast pieces counts, not the average. Pieces under an enemy speed debuff do not count. Ark skills and other buffs can still shift the values. “Skill damage” = up to 6 seconds after an own skill, “leaves” = up to 10 seconds after going out. Values from 8 path pieces.'); });
      return o;
    }
    TAB.mar = (t) => {
      const V = S.mv || 'gap', O_ = outs().filter((P) => okT(P.a)), t1 = Math.min(t, tEndM); let o = `<div class="mb-2">${segB('data-alv-mv', [['gap', de ? '⏱ Bis zum nächsten Marsch' : '⏱ Until the next march'], ['out', de ? '🚩 5 / 4 Märsche draußen' : '🚩 5 / 4 marches out'], ['afk', '💤 AFK'], ['spd', de ? '🏃 Tempo' : '🏃 Speed']], V)}</div>`;
      if (V === 'gap') {
        const K = S.gk == null ? 0 : S.gk, kq = K < 0 ? null : K, inK = (g, k) => g[1] >= 0 && g[1] <= t1 && g[0] >= T0 && (k == null || g[10] === k); o += `<div class="mb-2">${segB('data-alv-gk', [...KN.map((x, i) => [i, `${x[0]} ${kM(i)}`]), [-1, de ? 'Alle zusammen' : 'All together']], K)}</div>`;
        const rows = O_.map((P) => Object.assign({ p: P.p, nm: plName(P.p), m1: gapStat(P, t1, 1, T0).m, n1: gapStat(P, t1, 1, T0).n, m2: gapStat(P, t1, 2, T0).m, n2: gapStat(P, t1, 2, T0).n }, gapStat(P, t1, kq, T0))).filter((r) => r.n > 0).map((r) => Object.assign(r, { low: r.n < 5 })), T_ = tmL().map((a) => { const Q = O_.filter((P) => P.a === a), all_ = (k) => [].concat(...Q.map((P) => P.gap.filter((g) => inK(g, k)))), G = all_(kq), m = (L_) => medOf(L_.map((g) => (g[1] - g[0]) / 10)); return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="alv-kg">${kpi(de ? 'typische Pause' : 'typical break', sS(m(G)))}${kpi(de ? 'nach Niederlage' : 'after a defeat', sS(m(G.filter((g) => g[2]))), `${G.filter((g) => g[2]).length}×`)}${kpi(de ? 'normal heim' : 'normal return', sS(m(G.filter((g) => !g[2]))), `${G.filter((g) => !g[2]).length}×`)}${kpi(de ? 'über 1 Minute' : 'over 1 minute', G.filter((g) => g[1] - g[0] > 600).length + '×', G.length ? pct(G.filter((g) => g[1] - g[0] > 600).length / G.length) : '')}</div>${K === 0 ? `<div class="text-[11px] text-slate-400 mt-1.5">${[1, 2, 3].map((k) => [k, all_(k)]).filter((x) => x[1].length).map(([k, L_]) => `${KN[k][0]} ${kM(k)} <b class="text-slate-200">${sS(m(L_))}</b>`).join(' · ')}</div>` : ''}</div>`; }).join('');
        o += `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3 mb-3">${T_}</div>` + tbl('gap', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['m', de ? 'typisch' : 'typical', (r) => `<b class="text-white">${sS(r.m)}</b>`, 1, de ? 'die mittlere Pause: die Hälfte war kürzer, die Hälfte länger' : 'the middle break: half were shorter, half longer'], ['d', de ? 'nach Niederlage' : 'after defeat', (r) => `${sS(r.d)} ${gN(r.nd + '×')}`, 1], ['h', de ? 'normal heim' : 'normal return', (r) => `${sS(r.h)} ${gN(r.nh + '×')}`, 1], ['lo', de ? 'schnellste' : 'fastest', (r) => sS(r.lo), 1], ['hi', de ? 'längste' : 'longest', (r) => `<span class="${r.hi > 120 ? 'text-red-300' : ''}">${sS(r.hi)}</span>`, -1], ['x', de ? 'über 1 Min.' : 'over 1 min', (r) => (r.x ? `<span class="text-amber-200">${r.x}×</span>` : '–'), -1], ['n', de ? 'Pausen' : 'Breaks', (r) => r.n, -1], ...(K === 0 ? [['m1', '🔺 Rally', (r) => (r.n1 ? `${sS(r.m1)} ${gN(r.n1 + '×')}` : '–'), 1], ['m2', '🏛 ' + (de ? 'Garnison' : 'Garrison'), (r) => (r.n2 ? `${sS(r.m2)} ${gN(r.n2 + '×')}` : '–'), 1]] : [])], rows, { so: ['m', 1], n: 15, hc: { m: 1, d: 1, h: 1, hi: 1, x: 1 }, key: (r) => r.p, sub: (r) => tbl('gapx' + r.p, [['d', de ? 'Pause' : 'Break', (g) => `<b class="${g.d > 60 ? 'text-red-300' : 'text-white'}">${sS(g.d)}</b>`, -1], ...(K < 0 ? [['kd', de ? 'Art' : 'Type', (g) => `${KN[g.kd][0]} ${kN(g.kd)}`, 1]] : []), ['f', de ? 'daheim um' : 'home at', jHome, 1], ['hk', de ? 'wer kam heim' : 'which came home', (g) => `${g.dead ? '☠' : '↩'} ${prN(g.h)}`, 1], ['e', de ? 'wieder los' : 'sent again', jNext, 1], ['nk', de ? 'wer ging danach los' : 'which was sent next', (g) => (g.e < 0 ? '–' : g.nk === g.hk ? `<span class="text-slate-400">${de ? 'derselbe' : 'the same'}</span>` : prN(g.nh)), 1], ['ot', de ? 'in der Zeit losgeschickt' : 'sent in the meantime', (g) => othT(r.p, g, t1), -1, de ? 'andere Märsche, die er während dieser Pause losgeschickt hat' : 'other marches sent during this break']], gapL(r.p, t1).filter((g) => (kq == null || g.kd === kq) && (g.e >= 0 || !outs()[r.p].left)).map((g) => Object.assign(g, { ot: othS(r.p, g, t1).length })), { so: ['d', -1], n: 12 }) });
        o += note(de ? 'Jeder hat 5 Marsch-Plätze. Gezählt wird, wie lange ein Platz zu Hause frei ist: vom Heimkommen bis zum nächsten Losschicken. Geht ein anderes Paar los, belegt es den Platz. Der Heimweg selbst zählt nicht. Field Marches, Rally, Garnison und Sammeln sind getrennt: Es zählt, was der Marsch vor dem Heimkommen gemacht hat; war das normales Kämpfen und geht der nächste als Rally oder in eine Garnison, zählt die Pause dort mit. Spieler anklicken zeigt jede einzelne Pause, ein Klick auf die Uhrzeit springt zu genau diesem Marsch (☠ = besiegt, ↩ = normal heim).' : 'Everyone has 5 march slots. It counts how long a slot stays free at home: from coming home until the next march is sent. If another pair leaves, it takes the slot. The way home does not count. Field marches, rallies, garrisons and gathering are separate: what the march did before coming home counts; if that was normal fighting and the next one leaves as a rally or into a garrison, the break belongs there. Click a player to see every single break; clicking a time jumps to exactly that march (☠ = defeated, ↩ = came home normally).');
      } else if (V === 'out') {
        const rows = O_.map((P) => { const c = outR(P, t1), all = Math.max(1, c.reduce((z, v) => z + v, 0)), l = c[0] + c[1] + c[2] + c[3]; return { p: P.p, nm: plName(P.p), c5: c[5], c4: c[4], c3: c[3], c2: l - c[3], c, all, av: c.reduce((z, v, i) => z + v * i, 0) / Math.max(1, c.reduce((z, v) => z + v, 0)), P }; }).map((r) => Object.assign(r, { sp: r.av })).filter((r) => r.av > 0.05), z = (v, r) => `<b>${mmss(v / 10)}</b> ${gN(Math.round(100 * v / r.all) + ' %')}`, da = (P) => (P.t0 > OUTA() + 600 ? gN(`${de ? 'ab' : 'from'} ${ck(P.t0)}`) : '') + (P.left && P.t1 <= t1 ? gN(` ${de ? 'bis' : 'until'} ${ck(P.t1)}`) : ''), K = ['#334155', '#475569', '#64748b', '#94a3b8', '#38bdf8', '#22c55e'];
        o += `<div class="flex flex-wrap gap-x-3 text-[11px] text-slate-300 mb-1.5">${[[5, '5'], [4, '4'], [3, '3'], [1, de ? 'weniger' : 'fewer']].map(([k, l]) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-[-1px] mr-1" style="background:${K[k]}"></span>${l} ${de ? 'Märsche' : 'marches'}</span>`).join('')}</div>` + tbl('out', [['nm', de ? 'Spieler' : 'Player', (r) => `${pN(r.p)} ${da(r.P)}`, 1], ['sp', de ? 'Verteilung' : 'Split', (r) => `<div class="flex h-2.5 w-28 sm:w-40 rounded overflow-hidden">${[5, 4, 3, 2, 1, 0].map((i) => (r.c[i] ? `<div style="width:${100 * r.c[i] / r.all}%;background:${K[i]}"></div>` : '')).join('')}</div>`, -1], ['c5', de ? '5 Märsche' : '5 marches', (r) => z(r.c5, r), -1], ['c4', de ? '4 Märsche' : '4 marches', (r) => z(r.c4, r), -1], ['c3', de ? '3 Märsche' : '3 marches', (r) => z(r.c3, r), -1], ['c2', de ? 'weniger' : 'fewer', (r) => z(r.c2, r), -1], ['av', de ? 'Ø draußen' : 'Avg out', (r) => d1(r.av), -1]], rows, { so: ['c5', -1], n: 15, hc: { c5: -1, av: -1, c2: 1 }, key: (r) => r.p, sub: (r) => slotW(r.P, t1) });
        o += note(de ? 'Jeder Marsch, der nicht zu Hause ist, zählt: im Feld, auf dem Rückweg, beim Sammeln, in einer Garnison oder in einer Rally. 4 im Feld und 1 beim Sammeln sind also 5. Gezählt ab dem ersten Losschicken im Match, bei Nachrückern ab ihrer Ankunft, und nur solange jemand dabei war. Spieler anklicken zeigt die 5 Plätze im Verlauf mit dem Grund für jede Lücke; ein Klick ins Diagramm springt dorthin. Die Zeilen sind Plätze, keine festen Märsche: Schickt jemand ein 6. Paar, nimmt es den nächsten freien Platz, ein goldener Strich zeigt den Wechsel.' : 'Every march that is not at home counts: in the field, on the way back, gathering, in a garrison or in a rally. 4 in the field and 1 gathering make 5. Counted from the first march sent in the match, for substitutes from their arrival, and only while someone was present. Click a player to see the 5 slots over time with the reason for every gap; clicking the chart jumps there. The rows are slots, not fixed marches: if someone sends a 6th pair it takes the next free slot, a golden line marks the change.');
      } else if (V === 'afk') {
        const rows = afkOf().map((L_, p) => { const Q = L_.filter((x) => x[0] + 600 <= t1 && x[0] >= T0).map((x) => [x[0], Math.min(x[1], t1), x[2]]); const s_ = Q.reduce((z, x) => z + x[1] - x[0], 0) / 10, ms = R.m.reduce((z, m) => (m.p === p && !m.rb ? z + Math.max(0, Math.min(m.e, t1) - Math.max(m.s, T0)) / 10 : z), 0), kr = ms > 60 ? ksR(p, t1)[0] / ms : 0; return { p, nm: plName(p), Q, n: Q.length, s: s_, c: kr * s_, kr: kr * 60, mx: Math.max(0, ...Q.map((x) => x[1] - x[0])) / 10 }; }).filter((r) => r.n && okT(plTeam(r.p)));
        o += tbl('afk', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['s', de ? 'zusammen' : 'total', (r) => mmss(r.s), -1], ['n', de ? 'wie oft' : 'how often', (r) => r.n + '×', -1], ['mx', de ? 'am längsten' : 'longest', (r) => mmss(r.mx), -1], ['c', de ? 'hat gekostet' : 'cost', (r) => (r.c >= 1000 ? `<span class="text-red-300">≈ ${fmtK(r.c)} Kills</span>` : gN('–')), -1, de ? 'So viele Kills macht dieser Spieler sonst in derselben Zeit mit einem Marsch (seine Kills ÷ seine Marsch-Zeit × AFK-Zeit)' : 'Kills this player usually makes with one march in the same time (their kills ÷ their march time × AFK time)']], rows, { so: ['s', -1], n: 15, key: (r) => r.p, sub: (r) => r.Q.map((x) => `<div>${jB(x[0], ck(x[0]) + ' – ' + ck(x[1]), MIX.get(x[2]))} <b>${mmss((x[1] - x[0]) / 10)}</b> ${gN(prN(x[2].h))}</div>`).join(''), none: de ? 'Bis jetzt war niemand AFK.' : 'Nobody was AFK so far.' }) + note(de ? 'AFK = ein Marsch steht mindestens 60 Sekunden auf der Stelle, ohne zu kämpfen oder zu sammeln. „Hat gekostet“ = so viele Kills macht der Spieler sonst in derselben Zeit mit einem Marsch (Schätzung). Nicht als AFK zählt, wer läuft oder mit Absicht wartet: am eigenen Gebäude, vor der Öffnung an einem noch freien Gebäude, an der Arche, am Anubis-Altar oder auf einem Ressourcen-Platz.' : 'AFK = a march stands still for at least 60 seconds without fighting or gathering. “Cost” = kills the player usually makes with one march in the same time (estimate). Not AFK: marches that move or wait on purpose – at an own building, before the opening at a building nobody held yet, at the Ark, at the Altar of Anubis or on a resource spot.');
      } else {
        const rows = R.pl.map((p, i) => { const ms = R.m.filter((m) => m.p === i && !m.rb && m.v); if (!ms.length || !okT(p[2])) return null; const pv = ms.map((m) => m.v).sort((a, b) => a - b), me = ms.map(mSpeed).filter((v) => v > 0).sort((a, b) => a - b); return { p: i, nm: p[1], n: ms.length, v: pv[Math.floor(pv.length / 2)], g: me.length ? me[Math.floor(me.length / 2)] : null, lo: pv[0], hi: pv[pv.length - 1] }; }).filter(Boolean), al_ = rows.map((r) => r.v).sort((a, b) => a - b), mid = al_.length ? al_[Math.floor(al_.length / 2)] : 0, d2 = (v) => (v == null ? '–' : v.toFixed(2).replace('.', DZ));
        o += spdHtml(mid) + note(de ? `Felder pro Sekunde im ganzen Match, Rückmärsche nach einer Niederlage zählen nicht. Rot = über 8 % langsamer als die Mitte (${d2(mid)}). Der Tempo-Wert kommt aus dem Spiel und gilt für den Start des Marsches. Filler = läuft zu einer Rally oder in eine Garnison, ohne sie zu führen. Rally-Leader und Garnisons-Leader zählen in den Team-Werten nicht mit.` : `Tiles per second in the whole match, returns after a defeat do not count. Red = over 8% slower than the middle (${d2(mid)}). The speed value comes from the game and applies to the start of the march. Filler = walks to a rally or into a garrison without leading it. Rally leaders and garrison leaders do not count in the team values.`);
      }
      return o;
    };
    // ---- Player card: alle Werte eines Spielers mit Team-Schnitt und Platz im Team
    let PMK = -1, PMV = null; const heim = (m) => { if (m.d || m.rb || m.mem || !m.dg || !(m.dg[0] + m.dg[1] > 0) || !m.mx) return false; const tr = trAt(m.tr, m.e) || 0; return tr >= m.mx * 0.7 && near2(posA(m, m.e), cityAt(m.p, m.e), 9); }, umz = (m) => { const q = m.pn; if (!m.d || !q) return 0; let b = 0; for (let k = 0; k + 2 < q.length; k += 3) if (q[k + 1] >= m.e - 60 && q[k] <= m.e) b = Math.max(b, q[k + 2]); return b >= 3 ? b : 0; };
    const garJ = (p, t) => { const o = []; R.gd.forEach((G, bi) => { let on = null; for (const [a, L_] of G || []) { if (a > t) break; const x = L_.find((q) => q[0] === p); if (x && !on) on = { bi, f: a, n: x[3], h: [x[1], x[2]], first: L_[0][0] === p && L_.length === 1 }; else if (!x && on) { on.e = a; o.push(on); on = null; } } if (on) { on.e = Math.min(t, tEndM); o.push(on); } }); return o.sort((a, b) => a.f - b.f); };
    function pmet(t) {
      const k = Math.floor(t / 50) + '|' + T0; if (k === PMK) return PMV; PMK = k; const E_ = eff(), Y = ryInfo().filter((y) => y.r[0] <= t && y.r[0] >= T0), GT = new Map(garTime(t)), A_ = afkOf(), TP = tempo(), by = R.pl.map(() => []); for (const m of R.m) if (by[m.p] && m.s <= t && m.e >= T0) by[m.p].push(m); const tr_ = trips();
      return (PMV = R.pl.map((_, p) => {
        const ks = ksR(p, t), e = (E_ && E_[p]) || {}, P = outs()[p], g = gapStat(P, t, 0, T0), g1 = gapStat(P, t, 1, T0), g2_ = gapStat(P, t, 2, T0), c = outR(P, Math.min(t, tEndM)), q = tStat(TP.filter((x) => x.p === p)), gt = GT.get(p), ld = Y.filter((y) => y.p === p), ldF = ld.filter((y) => y.end <= t && ryS(y) != null), jo = [], af = A_[p].filter((x) => x[0] + 600 <= t && x[0] >= T0).map((x) => Math.min(t, x[1]) - x[0]); for (const y of Y) { const z = y.mem.findIndex((w, i) => i && w.p === p); if (z > 0) jo.push([y, y.mem[z]]); }
        const T_ = tr_.filter((x) => x.p === p && x.t0 <= t && (!T0 || (x.te == null ? x.tl : x.te) >= T0)), M_ = by[p], on = M_.filter((m) => !m.rb).length > 2 || !!gt, gj = garJ(p, t), oT = c.reduce((a, b) => a + b, 0) || 1;
        return { on, k: ks[0], s: ks[1], tr: ks[0] + ks[1] > 2e4 ? tradeR(ks) : null, w: cR(winC[p], t), l: cR(losC[p], t), all: e.all, aoe: e.aoe, use: e.use, act: e.act, sk: e.c || 0, f: q.f, c: q.c, gm: g.m, gd: g.d, gh: g.h, gx: g.x, gn: g.n, gr: g1.m, gg: g2_.m, gy: g1.n, gz: g2_.n, o5: c[5] / oT, o4: c[4] / oT, o3: (c[0] + c[1] + c[2] + c[3]) / oT, o5s: c[5], o4s: c[4], o3s: c[0] + c[1] + c[2] + c[3], an: af.length, as: af.reduce((a, b) => a + b, 0), am: Math.max(0, ...af), rl: ld.length, rk: ldF.length ? ldF.filter((y) => ryS(y) === 1).length / ldF.length : null, rj: jo.length, rs: medOf(jo.map((x) => x[1].s).filter((v) => v != null)), rt: jo.filter((x) => x[1].late).length, rw: Y.reduce((z, y) => z + (y.who === p ? y.wait : 0), 0), gs: gt ? gt.s : 0, ga: gt ? gt.tr / Math.max(1, gt.s) : null, gv: gj.filter((x) => !x.first).length, pp: T_.filter((x) => !x.lost && !x.late && x.te != null && x.te <= t).reduce((z, x) => z + x.est, 0), pl: T_.filter((x) => x.lost && x.tl <= t).reduce((z, x) => z + x.amt, 0), pd: T_.filter((x) => x.late).reduce((z, x) => z + x.est, 0), xu: M_.filter((m) => m.e <= t && umz(m)).length, xh: M_.filter((m) => m.e <= t && heim(m)).length, ld, jo, gj, T_ };
      }));
    }
    const MIXo = (m) => MIX.get(m);
    // [Schlüssel, Titel, Anzeige, besser: 1 = weniger, −1 = mehr, 0 = ohne Wertung, Liste der Zeitpunkte]
    const CMET = () => { const tm_ = (v) => mmss(v / 10); return [
      ['⚔️ ' + (de ? 'Kampf' : 'Fighting'), [['k', 'Kills', fmtK, -1], ['s', de ? 'Schwer verwundet' : 'Sev. wounded', fmtK, 0], ['tr', 'Trade', (v) => (v === Infinity ? '∞' : v.toFixed(2).replace('.', DZ)), -1], ['w', de ? 'Siege (beteiligt)' : 'Wins (involved)', fmtN, -1], ['l', de ? 'Verlorene Märsche' : 'Marches lost', fmtN, 1, (p, t) => R.kf.filter((k) => k[1] === p && k[0] <= t).map((k) => { const m = R.m.find((x) => x.p === p && (x.d || x.rd) && Math.abs(x.e - k[0]) <= 30), b = m ? -1 : R.bd.findIndex((q) => Math.hypot(q[1] - k[2], q[2] - k[3]) < 22); return [k[0] - 50, `☠ ${m ? (m.mem ? '🔺 ' : '') + prN(m.h) : b >= 0 ? `${de ? 'in der Garnison' : 'in the garrison'} ${esc(bldN(b))}` : ''} ${gN(`${de ? 'gegen' : 'vs'} ${k[4].length}`)}`, m ? MIXo(m) : -1]; })], ['all', de ? 'Effektivität' : 'Effectiveness', pct, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', pct, -1], ['use', de ? 'Wut genutzt' : 'Rage used', pct, -1], ['f', L01, nS, 1], ['c', de ? 'danach Skill alle' : 'then a skill every', nS, 1], ['sk', de ? 'Skills gezündet' : 'Skills fired', fmtN, -1], ['act', de ? 'Aktivität' : 'Activity', pct, -1]]],
      ['🚩 ' + (de ? 'Märsche' : 'Marches'), [['gm', de ? 'typische Pause (Field)' : 'typical break (field)', sS, 1, (p, t) => gapL(p, t).filter((g) => !g.kd && g.e >= 0).sort((a, b) => b.d - a.d).slice(0, 20).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ['gd', de ? 'Field: nach Niederlage' : 'field: after a defeat', sS, 1, (p, t) => gapL(p, t).filter((g) => g.dead && !g.kd && g.e >= 0).sort((a, b) => b.d - a.d).slice(0, 20).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ['gh', de ? 'Field: nach normalem Heimweg' : 'field: after a normal return', sS, 1, (p, t) => gapL(p, t).filter((g) => !g.dead && !g.kd && g.e >= 0).sort((a, b) => b.d - a.d).slice(0, 20).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ['gx', de ? 'Field: über 1 Minute' : 'field: over 1 minute', (v) => v + '×', 1, (p, t) => gapL(p, t).filter((g) => g.d > 60 && !g.kd && g.e >= 0).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}`, g.hi])], ...[['gr', 1], ['gg', 2]].map(([k, q]) => [k, `${KN[q][0]} ${de ? 'Pause' : 'break'} ${kM(q)}`, sS, 1, (p, t) => gapL(p, t).filter((g) => g.kd === q && g.e >= 0).sort((a, b) => b.d - a.d).slice(0, 20).map((g) => [atHome(g), `<b>${sS(g.d)}</b> ${gN(gapT(g))}${othS(p, g, t).length ? ` ${gN(`· ${de ? 'in der Zeit' : 'meanwhile'} ${othS(p, g, t).length} ${de ? 'andere los' : 'others sent'}`)}` : ''}`, g.hi])]), ['o5', de ? '5 Märsche draußen' : '5 marches out', (v, x) => `${tm_(x.o5s)} <small>${pct(v)}</small>`, -1], ['o4', de ? '4 Märsche draußen' : '4 marches out', (v, x) => `${tm_(x.o4s)} <small>${pct(v)}</small>`, 0], ['o3', de ? 'weniger draußen' : 'fewer out', (v, x) => `${tm_(x.o3s)} <small>${pct(v)}</small>`, 1]]],
      ['💤 AFK', [['an', de ? 'wie oft' : 'how often', (v) => v + '×', 1, (p, t) => afkOf()[p].filter((x) => x[0] + 600 <= t).map((x) => [x[0], `<b>${tm_(x[1] - x[0])}</b> ${gN(prN(x[2].h))}`, MIXo(x[2])])], ['as', de ? 'zusammen' : 'total', tm_, 1], ['am', de ? 'am längsten' : 'longest', tm_, 1]]],
      ['🔺 Rallys', [['rl', de ? 'gestartet' : 'called', fmtN, 0, (p, t) => pmet(t)[p].ld.map((y) => [y.r[0], `${esc(ryGoal(y.r))} · <span class="${RES[y.res][1]}">${RES[y.res][0]}</span> · ${y.n} ${de ? 'dabei' : 'joined'}`, y.r[5]])], ['rk', de ? 'davon erfolgreich' : 'of them successful', pct, -1], ['rj', de ? 'mitgemacht' : 'joined', fmtN, -1, (p, t) => pmet(t)[p].jo.map(([y, q]) => [y.r[0], `${pN(y.p)} → ${esc(ryGoal(y.r))}${q.s == null ? '' : ` · ${de ? 'da nach' : 'in after'} ${Math.round(q.s)} s`}`, y.r[5]])], ['rs', de ? 'da nach dem Aufruf in' : 'in after the call within', sS, 1], ['rt', de ? 'zu spät' : 'late', (v) => v + '×', 1, (p, t) => pmet(t)[p].jo.filter((x) => x[1].late).map(([y, q]) => [y.r[0] + 550, `${pN(y.p)} → ${esc(ryGoal(y.r))} · ${de ? 'da nach' : 'in after'} ${Math.round(q.s)} s`, y.r[5]])], ['rw', de ? 'Rally wartete auf ihn' : 'rally waited for him', (v) => String(Math.round(v * 10) / 10).replace('.', DZ) + ' s', 1, (p, t) => ryInfo().filter((y) => y.who === p && y.r[0] <= t).map((y) => [y.r[0] + 600, `<b>${y.wait} s</b> · ${pN(y.p)} → ${esc(ryGoal(y.r))}`, y.r[5]])]]],
      ['🏛 ' + (de ? 'Gebäude' : 'Buildings'), [['gs', de ? 'Zeit in Garnisonen' : 'time in garrisons', tm_, -1, (p, t) => garJ(p, t).map((x) => [x.f, `${esc(bldN(x.bi))} · <b>${tm_(x.e - x.f)}</b> · ${fmtK(x.n)}`, -1])], ['ga', de ? 'Ø Truppen darin' : 'avg troops inside', fmtK, -1], ['gv', de ? 'andere verstärkt' : 'reinforced others', (v) => v + '×', -1, (p, t) => garJ(p, t).filter((x) => !x.first).map((x) => [x.f, `${esc(bldN(x.bi))} · ${fmtK(x.n)}`, -1])]]],
      ['🌾 ' + (de ? 'Sammeln' : 'Gathering'), [['pp', de ? 'Punkte' : 'points', (v) => fmtN(v), -1, (p, t) => pmet(t)[p].T_.filter((x) => x.te != null && x.te <= t && !x.lost).map((x) => [x.t0, `${fmtN(x.amt)} ${de ? 'Proviant' : 'provisions'} ≈ ${fmtN(x.est)} ${de ? 'Punkte' : 'points'}${x.dead ? ' ☠' : ''}`, x.ms.length ? x.ms[x.ms.length - 1] : -1])], ['pl', de ? 'Proviant im Feld verloren' : 'provisions lost in the field', (v) => fmtN(v), 1, (p, t) => pmet(t)[p].T_.filter((x) => x.lost && x.tl <= t).map((x) => [x.tl - 50, `<b class="text-red-300">−${fmtN(x.amt)}</b>`, x.ms[x.ms.length - 1]])], ['pd', de ? 'zu spät daheim' : 'home too late', (v) => fmtN(v), 1]]],
      ['🗑 ' + (de ? 'Verschenkt' : 'Wasted'), [['xu', de ? 'eingekesselt gestorben' : 'died surrounded', (v) => v + '×', 1, (p, t) => R.m.filter((m) => m.p === p && m.e <= t && umz(m)).map((m) => [m.e - 80, `${umz(m)} ${de ? 'Gegner' : 'enemies'} ${gN(prN(m.h))}`, MIXo(m)])], ['xh', de ? 'mit vielen Truppen heim' : 'went home with many troops', (v) => v + '×', 1, (p, t) => R.m.filter((m) => m.p === p && m.e <= t && heim(m)).map((m) => [m.e - 80, `${fmtK(trAt(m.tr, m.e))} / ${fmtK(m.mx)} ${gN(prN(m.h))}`, MIXo(m)])], ['nu', de ? 'Wut nicht genutzt' : 'rage not used', pct, 1]]]]; };
    // 📈 Trend: dieses Match gegen den Schnitt seiner früheren Matches (gespeicherte Kurzwerte, höchstens 5)
    function trendH(p, me, f) {
      const H = CTX.hist ? CTX.hist(R.pl[p][0], R.pl[p][1]) : []; if (!H.length) return ''; const av = (fn) => { const L_ = H.map(fn).filter((v) => v != null && Number.isFinite(v)); return L_.length ? [L_.reduce((a, b) => a + b, 0) / L_.length, L_.slice().reverse()] : null; }, dz = (v) => v.toFixed(2).replace('.', DZ);
      const M_ = [[de ? 'Punkte' : 'Points', f[2] || null, (x) => x.fp && x.fp[2], fmtN, -1], ['Kills', f[3] || null, (x) => x.fp && x.fp[3], fmtK, -1], ['Trade', f[4] ? f[3] / f[4] : null, (x) => (x.fp && x.fp[4] ? x.fp[3] / x.fp[4] : null), dz, -1], [de ? 'Effektivität' : 'Effectiveness', me.all, (x) => x.fx && x.fx[8], pct, -1], [de ? 'Pause (Field)' : 'Break (field)', me.gm, (x) => x.mo && x.mo[3], sS, 1], [de ? '5 Märsche draußen' : '5 marches out', me.o5, (x) => (x.mo ? x.mo[10] / Math.max(1, x.mo[10] + x.mo[11] + x.mo[12]) : null), pct, -1]];
      const k = M_.map(([l, v, fn, fm, bt]) => { const a = av(fn); if (v == null || !a) return ''; const q = [...a[1], v], mx = Math.max(...q) || 1; return `<div class="alv-kpi"><div class="alv-kl">${l}</div><div class="flex items-end justify-between gap-2"><div class="alv-kv">${fm(v)}</div><div class="alv-tr" aria-hidden="true">${q.map((x, i) => `<i style="height:${Math.max(8, 100 * x / mx)}%" class="${i === q.length - 1 ? 'on' : ''}"></i>`).join('')}</div></div><div class="alv-ks">${trnd(v, a[0], bt) || '＝'} Ø ${fm(a[0])}</div></div>`; }).join('');
      return k ? sec(`📈 Trend <span class="text-slate-400 font-normal text-xs">${de ? `gegen den Schnitt seiner letzten ${H.length === 1 ? 'Partie' : H.length + ' Matches'} davor` : `vs the average of the last ${H.length === 1 ? 'match' : H.length + ' matches'} before`}</span>`, `<div class="alv-kg">${k}</div>`, '', 'mt-3', 'trend') : '';
    }
    // Größte Stärke und größte Baustelle eines Spielers im Vergleich zum eigenen Team
    function cardSay(p, PM, tmP) {
      const X = (R.v || 0) >= 7 ? fxAll().P : null, fx = (i) => (X && X[i] ? X[i].ex + X[i].pv : null), n2 = (v) => v.toFixed(2).replace('.', DZ);
      const M = [['k', 'Kills', 1, fmtK, 1], ['tr', 'Trade', 1, n2, 0], ['aoe', de ? 'Flächen-Treffer' : 'area hits', 1, pct, 0], ['use', de ? 'Wut-Nutzung' : 'rage use', 1, pct, 0], ['act', de ? 'Aktivität im Kampf' : 'activity in fights', 1, pct, 0], ['gm', de ? 'Pause bis zum nächsten Marsch' : 'break until the next march', -1, (v) => Math.round(v) + ' s', 0], ['as', 'AFK', -1, (v) => mmss(v / 10), -1], ['fx', de ? 'Debuff-Wirkung' : 'debuff effect', 1, (v) => '≈ ' + fmtK(v), 1], ['bp', de ? 'Buffs für das Team' : 'buffs for the team', 1, (v) => d1(v) + (de ? ' Punkte' : ' points'), 1]];
      const val = (i, k) => (k === 'fx' ? fx(i) : k === 'bp' ? (X && X[i] ? X[i].bp : null) : PM[i][k]), R_ = [];
      for (const [k, l, hb, fm, only] of M) { const v = val(p, k); if (v == null || !Number.isFinite(v)) continue; const L_ = tmP.map((i) => val(i, k)).filter((x) => x != null && Number.isFinite(x)); if (L_.length < 6 || L_.every((x) => x === L_[0])) continue; if ((k === 'fx' && v < 1e5) || (k === 'bp' && v < 3) || (k === 'as' && v < 600)) continue; const rk = 1 + L_.filter((x) => (hb === 1 ? x > v : x < v)).length, av = L_.reduce((x, y) => x + y, 0) / L_.length, rel = av ? (v - av) / Math.abs(av) * hb : 0; R_.push({ k, l, tx: fm(v), rk, n: L_.length, q: (rk - 1) / (L_.length - 1), only, rel }); }
      const st = R_.filter((x) => x.only >= 0 && x.q <= 0.34 && x.rel >= 0.08).sort((a, b) => a.q - b.q || b.only - a.only)[0], wk = R_.filter((x) => x.only <= 0 && x.q >= 0.66 && x.rel <= -0.08 && (!st || x.k !== st.k)).sort((a, b) => b.q - a.q || a.only - b.only)[0]; if (!st && !wk) return '';
      const one = (x) => `<b class="text-white">${x.l}</b> ${x.tx} <span class="text-slate-400">(${de ? 'Platz' : 'rank'} ${x.rk}/${x.n})</span>`;
      return `<div class="text-xs text-slate-200 mt-1.5 leading-snug">${st ? `💪 ${de ? 'Größte Stärke' : 'Biggest strength'}: ${one(st)}` : ''}${st && wk ? ' · ' : ''}${wk ? `🔧 ${de ? 'Größte Baustelle' : 'Biggest thing to work on'}: ${one(wk)}` : ''}</div>`;
    }
    TAB.card = (t) => {
      const F = R.fin; let p = S.cardP != null ? S.cardP : S.pl; if (p == null || p < 0) p = F && F.mvp >= 0 ? F.mvp : 0; S.cardP = p; const a = plTeam(p), c = col(a), f = fpl.get(p) || [], V = {}, N = {}; for (const k of R.kf) { if (k[0] > t) break; if (k[0] < T0) continue; if (k[4].includes(p)) V[k[1]] = (V[k[1]] || 0) + 1; if (k[1] === p) for (const q of k[4]) N[q] = (N[q] || 0) + 1; }
      const top = (o) => Object.keys(o).map((k) => [+k, o[k]]).sort((x, y) => y[1] - x[1]).slice(0, 5), aw = AWARDS.filter((x) => x[2] === p), PM = pmet(t), me = PM[p], tmP = TPL[a] ? TPL[a].filter((i) => PM[i].on) : []; for (const x of PM) x.nu = x.use == null ? null : 1 - x.use;
      const tile = ([k, l, fm, bt, ev]) => { const v = me[k], L_ = tmP.map((i) => PM[i][k]).filter((x) => x != null && Number.isFinite(x)), av = L_.length ? L_.reduce((x, y) => x + y, 0) / L_.length : null, rk = v == null ? null : 1 + L_.filter((x) => (bt === 1 ? x < v : x > v)).length, flat = !L_.length || L_.every((x) => x === L_[0]) || (bt === -1 && !v), g = bt && rk != null && L_.length > 5 && !flat ? (rk <= L_.length / 3 ? '#6ee7b7' : rk > L_.length * 2 / 3 ? '#fca5a5' : '') : '', on = S.cx === k; const avT = av == null ? '' : ['o5', 'o4', 'o3'].includes(k) ? pct(av) : fm(k === 'k' || k === 's' || k === 'ga' ? av : ['tr', 'f', 'c', 'all', 'aoe', 'use', 'act', 'rk', 'nu'].includes(k) ? av : Math.round(av * 10) / 10, me);
        const x = `<div class="alv-kl">${l}</div><div class="alv-kv" ${g ? `style="color:${g}"` : ''}>${v == null ? '–' : fm(v, me)}</div><div class="alv-ks">${av == null ? '' : `Ø ${String(avT).replace(/(\d+)[.,]\d×/, '$1×')}${bt && rk != null && !flat ? ` · ${de ? 'Platz' : 'rank'} ${rk}/${L_.length}` : ''}`}</div>`; return ev && v ? `<button type="button" data-alv-cx="${k}" aria-expanded="${on}" class="alv-kpi alv-kb ${on ? 'alv-kon' : ''}">${x}</button>` : `<div class="alv-kpi">${x}</div>`; };
      const grp = ([ti, L_]) => { const o = L_.find((x) => x[0] === S.cx && x[4]); let l = ''; if (o && me[o[0]]) { const Q = o[4](p, t).filter((q) => q[0] >= T0 - 100); l = `<div class="alv-sbx mt-1.5"><div class="font-semibold mb-1">${o[1]} <span class="text-slate-500 font-normal">(${Q.length})</span></div><div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-4 max-h-56 overflow-y-auto">${Q.map(([q, x, mi]) => `<div class="py-0.5">${jB(q, ck(q), mi)} ${x}</div>`).join('') || '–'}</div></div>`; } return sec(ti, `<div class="alv-kg">${L_.map(tile).join('')}</div>${l}`, '', 'mt-3'); };
      const li = (L_) => L_.map(([i, v]) => `<div class="flex justify-between gap-2"><button type="button" data-alv-cardp="${i}" class="truncate hover:underline" style="color:${col(plTeam(i)).l}">${esc(plName(i))}</button><span class="tabular-nums text-slate-400">${v}×</span></div>`).join('') || '<span class="text-slate-500">–</span>', q = R.dtp.find((r) => r[0] === p);
      return `<div class="rounded-2xl p-3" style="background:linear-gradient(135deg,${c.d}66,rgba(7,9,15,.5) 60%);border:1px solid ${c.c}88">
          <div class="flex flex-wrap items-center gap-2"><div class="min-w-0"><div class="font-display text-2xl truncate" style="color:${c.l}" translate="no">${esc(plName(p))}</div><div class="text-[11px] text-slate-400">${tgN(a)}${f[2] ? ` · ${fmtN(f[2])} ${de ? 'Punkte am Ende' : 'points at the end'}` : ''} · 🔥 ${de ? 'beste Serie' : 'best streak'} ${bestStk[p]}${aw.length ? ' · ' + aw.map((x) => `${x[0]} ${esc(x[1])}`).join(' · ') : ''}</div>${cardSay(p, PM, tmP)}</div>
            <select data-alv-cards class="ml-auto bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs" aria-label="${de ? 'Spieler wählen' : 'Choose a player'}">${R.al.map((al_, ti) => `<optgroup label="${esc(al_.tag)}">${R.pl.map((z, i) => [z, i]).filter(([z]) => z[2] === ti).sort((x, y) => x[0][1].localeCompare(y[0][1])).map(([z, i]) => `<option value="${i}" ${i === p ? 'selected' : ''}>${esc(z[1])}</option>`).join('')}</optgroup>`).join('')}</select>
            <button type="button" data-alv-fokus="${p}" class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">🎯 ${de ? 'auf der Karte' : 'on the map'}</button></div>
          ${!T0 && t >= tEndM - 1 ? trendH(p, me, f) : ''}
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
        const A = S.c1, B_ = S.c2, ka = ksR(A, t), kb = ksR(B_, t), gt = new Map(garTime(t)), pn_ = new Map(pinTime(t).map((x) => [x[0], x])), fa = fpl.get(A) || [], fb = fpl.get(B_) || [];
        const nM = (p) => R.m.filter((m) => m.p === p && !m.rb && m.s <= t && m.s >= T0).length, duel_ = [0, 0]; for (const k of R.kf) { if (k[0] > t) break; if (k[0] < T0) continue; if (k[1] === B_ && k[4].includes(A)) duel_[0]++; if (k[1] === A && k[4].includes(B_)) duel_[1]++; }
        const row = (l, a, b, f, low) => { const s = Math.max(1e-9, a + b), wa = low ? a < b : a > b, wb = low ? b < a : b > a; return `<tr class="border-t border-ink-800"><td class="py-1 pr-2 text-right tabular-nums ${wa ? 'font-bold text-white' : 'text-slate-400'}">${f(a)}</td><td class="py-1 w-1/3"><div class="text-center text-[10px] text-slate-400">${l}</div><div class="h-1.5 rounded overflow-hidden flex bg-ink-800"><div style="width:${100 * a / s}%;background:${col(plTeam(A)).c}"></div><div class="ml-auto" style="width:${100 * b / s}%;background:${col(plTeam(B_)).c}"></div></div></td><td class="py-1 pl-2 tabular-nums ${wb ? 'font-bold text-white' : 'text-slate-400'}">${f(b)}</td></tr>`; };
        const sel = (k, v) => `<select data-alv-cmp="${k}" class="min-w-0 max-w-[14rem] bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-sm" style="color:${col(plTeam(v)).l}">${R.al.map((al_, ti) => `<optgroup label="${esc(al_.tag)}">${L_.filter((i) => plTeam(i) === ti).map((i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${esc(plName(i))}</option>`).join('')}</optgroup>`).join('')}</select>`;
        const tm_ = (v) => mmss(v / 10), dz = (v) => v.toFixed(2).replace('.', DZ);
        body = `<div class="max-w-2xl mx-auto text-xs"><div class="flex justify-between items-center gap-2 mb-1">${sel('c1', A)}<span class="font-display text-gold-300">VS</span>${sel('c2', B_)}</div><table class="w-full"><tbody>${row('Kills', ka[0], kb[0], fmtK)}${row(de ? 'Schwer verwundet' : 'Sev. wounded', ka[1], kb[1], fmtK, true)}${row('Trade', ka[1] ? ka[0] / ka[1] : 0, kb[1] ? kb[0] / kb[1] : 0, dz)}${row(de ? 'Siege (beteiligt)' : 'Wins (involved)', cR(winC[A], t), cR(winC[B_], t), fmtN)}${row(de ? 'Verlorene Märsche' : 'Marches lost', cR(losC[A], t), cR(losC[B_], t), fmtN, true)}${row(de ? 'Direktes Duell' : 'Head to head', duel_[0], duel_[1], fmtN)}${row(de ? 'Beste Serie' : 'Best streak', bestStk[A], bestStk[B_], fmtN)}${row(de ? 'Märsche geschickt' : 'Marches sent', nM(A), nM(B_), fmtN)}${row(de ? 'Rallys gestartet' : 'Rallies called', R.ry.filter((r) => r[2] === A && r[0] <= t && r[0] >= T0).length, R.ry.filter((r) => r[2] === B_ && r[0] <= t && r[0] >= T0).length, fmtN)}${row(de ? 'Zeit in Garnisonen' : 'Garrison time', (gt.get(A) || { s: 0 }).s, (gt.get(B_) || { s: 0 }).s, tm_)}${row(de ? 'Eingekesselt' : 'Surrounded', (pn_.get(A) || [0, 0])[1], (pn_.get(B_) || [0, 0])[1], tm_, true)}${row(de ? 'Gesammelt' : 'Gathered', cR(gatC[A], t), cR(gatC[B_], t), fmtN)}${row(de ? 'Punkte (Ende)' : 'Points (end)', fa[2] || 0, fb[2] || 0, fmtN)}</tbody></table></div>`;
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
          body = fxHtml() + foldL('bufold', '⏱ ' + (de ? 'Nur die reine Wirkdauer (alte Ansicht)' : 'Plain duration only (old view)'), () => `<div class="grid md:grid-cols-2 gap-3 text-xs">${tb('b', 'bn', '🤝 ' + (de ? 'Beste Buffer (eigene Märsche gestärkt)' : 'Best buffers (own marches)'), 'text-emerald-300')}${tb('d', 'dn', '🕸 ' + (de ? 'Beste Debuffer (Gegner geschwächt)' : 'Best debuffers (enemies)'), 'text-red-300')}</div><div class="text-[10px] text-slate-500 mt-1">${de ? 'Zeit = Wirkdauer über alle betroffenen Märsche zusammen (5 Märsche je 10 Sekunden = 50 Sekunden). Effekte auf den eigenen Marsch zählen nicht. Welche Buffs ein Marsch gerade hat: Marsch auf der Karte anklicken.' : 'Time = effect duration added up over all affected marches. Effects on the own march do not count. To see a march’s current buffs, click it on the map.'}</div>`);
          if ((R.v || 0) >= 7) { const W_ = [0, 1].map(() => new Map()); for (const m of R.m) for (const x of m.dbf || []) { if (m.a !== 0 && m.a !== 1) continue; let q = W_[m.a].get(x[2]); if (!q) { q = { s: 0, h: new Map() }; W_[m.a].set(x[2], q); } let s_ = 0; for (let k = 5; k + 2 < x.length; k += 3) s_ += (x[k + 1] - x[k]) / 10; q.s += s_; const c = R.m[x[0]], kk = (c ? c.p : -1) + '|' + x[1]; q.h.set(kk, (q.h.get(kk) || 0) + s_); }
            body += `<div class="grid md:grid-cols-2 gap-3 text-xs mt-3">${tmL().map((a) => `<div class="overflow-x-auto"><div class="font-semibold mb-1" style="color:${COL[a].l}">▼ ${esc((R.al[a] || {}).tag)}: ${de ? 'womit wurde es gedebufft?' : 'what was it debuffed with?'}</div><table class="w-full"><thead><tr class="text-slate-400"><th class="text-left px-1">Debuff</th><th class="text-left px-1">${de ? 'Zeit' : 'Time'}</th><th class="text-left px-1">${de ? 'vor allem durch' : 'mostly by'}</th></tr></thead><tbody>${[...W_[a].entries()].sort((x, y) => y[1].s - x[1].s).slice(0, 14).map(([c, q]) => `<tr class="border-t border-ink-800"><td class="px-1 py-0.5 whitespace-nowrap">${dbIc(c)} ${esc(dbLbl(c, 0))}</td><td class="px-1 tabular-nums whitespace-nowrap">${q.s >= 60 ? Math.round(q.s / 60) + (de ? ' Min.' : ' min') : Math.round(q.s) + ' s'}</td><td class="px-1">${[...q.h.entries()].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([k]) => { const [p, h] = k.split('|').map(Number); return `${esc(plName(p))} <span class="text-slate-500">(${esc(heroName(h))})</span>`; }).join(', ')}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`; } }
      return body;
    };
    TAB.rg = () => rageTab();
    TAB.duel = (t) => {
      const tb = (a) => { const L_ = pinTime(t).filter((x) => plTeam(x[0]) === a).map((x) => ({ p: x[0], nm: plName(x[0]), s: x[1], s5: x[2], mx: x[3] })), sum = L_.reduce((z, x) => z + x.s, 0); return `<div>${sec(`<span style="color:${COL[a].l}">${tgN(a)}</span> <span class="text-slate-500 font-normal text-xs">${de ? 'zusammen' : 'total'} ${mmss(sum / 10)}</span>`, tbl('pin' + a, [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['s', de ? '3+ Gegner' : '3+ enemies', (x) => mmss(x.s / 10), -1], ['s5', de ? '5+ Gegner' : '5+ enemies', (x) => (x.s5 ? `<span class="${x.s5 > 600 ? 'text-red-300' : ''}">${mmss(x.s5 / 10)}</span>` : '–'), -1], ['mx', de ? 'höchstens' : 'max', (x) => '×' + x.mx, -1]], L_, { so: ['s', -1], n: 8, at: (x) => `data-alv-cardp="${x.p}"`, none: de ? 'Noch niemand.' : 'Nobody yet.' }), '', 'mt-1')}</div>`; };
      let o = '';
      if (!R.kf.length) o = none(de ? 'Keine Duell-Daten (Replay einmal neu hochladen).' : 'No duel data (upload the replay again).'); else {
        const D = new Map(), vic = R.pl.map(() => ({})), nem = R.pl.map(() => ({})); for (const k of R.kf) { if (k[0] > t) break; if (k[0] < T0) continue; for (const p of k[4]) { const q = p * 1000 + k[1]; D.set(q, (D.get(q) || 0) + 1); vic[p][k[1]] = (vic[p][k[1]] || 0) + 1; nem[k[1]][p] = (nem[k[1]][p] || 0) + 1; } }
        const mx = (o_) => { let b = -1, v = 0; for (const k of Object.keys(o_)) if (o_[k] > v) { v = o_[k]; b = +k; } return b < 0 ? '–' : `${pN(b)} ${gN(v + '×')}`; };
        o = `<div class="grid alv-2c gap-4">${sec('👤 ' + (de ? 'Je Spieler' : 'Per player'), tbl('duel', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['w', de ? 'Siege (beteiligt)' : 'Wins (involved)', (r) => r.w, -1], ['l', de ? 'Niederlagen' : 'Defeats', (r) => r.l, -1], ['s', '🔥 ' + (de ? 'beste Serie' : 'best streak'), (r) => r.s, -1], ['v', de ? 'Lieblingsopfer' : 'Favourite victim', (r) => mx(vic[r.p]), 1], ['n', de ? 'Angstgegner' : 'Nemesis', (r) => mx(nem[r.p]), 1]], R.pl.map((p, i) => ({ p: i, nm: p[1], a: p[2], w: cR(winC[i], t), l: cR(losC[i], t), s: bestStk[i] })).filter((r) => (r.w || r.l) && okT(r.a)), { so: ['w', -1], n: 12, hc: { w: -1, l: 1, s: -1 }, at: (r) => `data-alv-cardp="${r.p}"` }), '', 'mt-1')}${sec('☠ ' + (de ? 'Häufigste Duelle' : 'Most common duels'), tbl('dul', [['a', de ? 'Sieger' : 'Winner', (r) => pN(r.a), 1], ['b', de ? 'besiegt' : 'defeats', (r) => pN(r.b), 1], ['v', de ? 'Mal' : 'Times', (r) => r.v + '×', -1]], [...D.entries()].map(([k, v]) => ({ a: Math.floor(k / 1000), b: k % 1000, v })).filter((r) => okT(plTeam(r.a))).sort((x, y) => y.v - x.v).slice(0, 40), { so: ['v', -1], n: 12 }), '', 'mt-1')}</div>`;
      }
      return o + sec('🗜 ' + (de ? 'Eingekesselt: von mehreren gleichzeitig angegriffen' : 'Surrounded: attacked by several at once'), `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-4">${tmL().map(tb).join('')}</div>`)
        + note(de ? 'Das Spiel meldet bei jedem besiegten Marsch alle beteiligten Gegner. „Siege“ zählt also Beteiligungen, nicht nur den letzten Treffer (Serie: ganzes Match). Eingekesselt: alle Märsche eines Spielers zusammengezählt. Je mehr Gegner, desto mehr Zusatzschaden bekommt der Marsch.' : 'For every defeated march the game lists all enemies involved, so “wins” counts involvement, not only the last hit (streak: whole match). Surrounded: all marches of a player added up. More enemies = more extra damage taken.');
    };
    TAB.hit = () => {
      const E_ = eff(); if (!E_) return noV6; const H_ = new Map(); for (const m of R.m) for (const w of m.w || []) { if (!AOE_MAX[w[0]] || !okT(m.a)) continue; const k = w[0] + '|' + m.a, x = H_.get(k) || { h: w[0], a: m.a, n: 0, s: 0, f: 0 }; x.n += w[2]; x.s += w[3]; x.f += w[4]; H_.set(k, x); }
      const hr = [...H_.values()].filter((x) => x.n >= 10).map((x) => Object.assign(x, { nm: heroName(x.h), av: x.s / x.n, q: x.s / x.n / AOE_MAX[x.h], fu: x.f / x.n }));
      const pr = E_.map((x, i) => { const d = R.dtp.find((r) => r[0] === i), A = d ? d[3] || 0 : 0; return Object.assign({ p: i, nm: plName(i) }, x, { fq: x.wv ? x.full / x.wv : null, xd: x.h > 0 ? A * Math.max(0, x.h - x.wv) / x.h : null, pd: x.h > 0 ? A * (x.h - x.ex) / x.h : null }); }).filter((x) => x.aoe != null && okT(plTeam(x.p)));
      const tick = () => { const H = new Map(), P_ = new Map(); for (const m of R.m) { if (!m.ae || !m.ae[0] || !okT(m.a)) continue; for (const [M_, k] of [[H, m.h[0]], [P_, m.p]]) { const x = M_.get(k) || { k, n: 0, hits: 0, aoe: 0, sum: 0, max: 0, a: m.a }; x.n++; x.hits += m.ae[0]; x.aoe += m.ae[1]; x.sum += m.ae[2]; x.max = Math.max(x.max, m.ae[3]); M_.set(k, x); } }
        const T_ = (id, M_, f, l) => tbl(id, [['nm', l, (x) => f(x), 1], ['av', de ? 'Ø Ziele' : 'Avg targets', (x) => x.av.toFixed(2).replace('.', DZ), -1], ['q', de ? '3+ Ziele' : '3+ targets', (x) => pct(x.q), -1], ['max', de ? 'höchstens' : 'max', (x) => x.max, -1], ['hits', de ? 'Treffer' : 'Hits', (x) => fmtN(x.hits), -1]], [...M_.values()].filter((x) => x.hits >= 40).map((x) => Object.assign(x, { av: x.sum / x.hits, q: x.aoe / x.hits, nm: id === 'aeh' ? heroName(x.k) : plName(x.k) })), { so: ['av', -1], n: 10 });
        return `<div class="grid md:grid-cols-2 gap-4">${T_('aeh', H, (x) => esc(heroName(x.k)), de ? 'Haupt-Kommandant' : 'Main commander')}${T_('aep', P_, (x) => pN(x.k), de ? 'Spieler' : 'Player')}</div>` + (R.skd.length ? sec('✨ ' + (de ? 'Anteil am Schaden je Kommandant' : 'Share of damage per commander'), `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-4">${tmL().map((a) => { const L_ = R.skd.filter((x) => x[0] === a && x[2] >= 15), sum = L_.reduce((z, x) => z + x[4], 0) || 1; return `<div>${tbl('skd' + a, [['nm', `<span style="color:${COL[a].l}">${tgN(a)}</span>`, (x) => esc(x.nm), 1], ['s', de ? 'Anteil' : 'Share', (x) => pct(x.s), -1], ['av', de ? 'Ø Ziele' : 'Avg targets', (x) => `<span class="${x.av >= 1.8 ? 'text-emerald-300 font-semibold' : ''}">${x.av.toFixed(2).replace('.', DZ)}</span>`, -1], ['mx', de ? 'höchstens' : 'max', (x) => x.mx, -1], ['n', de ? 'Treffer' : 'Hits', (x) => fmtN(x.n), -1]], L_.map((x) => ({ nm: heroName(x[1]), n: x[2], av: x[3] / x[2], mx: x[5], s: x[4] / sum })), { so: ['s', -1], n: 8 })}</div>`; }).join('')}</div>`) : '') + none(de ? 'Hier zählt jeder Schadens-Treffer: Wie viele Gegner trifft ein Marsch gleichzeitig? „3+ Ziele“ = Anteil der Treffer mit mindestens 3 Zielen.' : 'Here every damage hit counts: how many enemies does a march hit at once? “3+ targets” = share of hits with at least 3 targets.'); };
      return `<div class="grid lg:grid-cols-2 gap-4">${sec('🦸 ' + (de ? 'Je Kommandant' : 'Per commander'), tbl('hith', [['nm', de ? 'Kommandant' : 'Commander', (x) => `${esc(x.nm)}${sT() < 0 ? ` <span style="color:${COL[x.a].l}">${tgN(x.a)}</span>` : ''}`, 1], ['q', de ? 'Ø getroffen' : 'Avg hit', (x) => `<b>${x.av.toFixed(2).replace('.', DZ)}</b>${gN('/' + AOE_MAX[x.h])}`, -1], ['fu', de ? 'voll getroffen' : 'full hits', (x) => pct(x.fu), -1], ['n', 'Skills', (x) => fmtN(x.n), -1]], hr, { so: ['n', -1], n: 12 }), '', 'mt-1')}${sec('👤 ' + (de ? 'Je Spieler' : 'Per player'), tbl('hitp', [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['aoe', de ? 'Trefferquote' : 'Hit rate', (x) => `<b>${pct(x.aoe)}</b>`, -1], ['fq', de ? 'voll getroffen' : 'full hits', (x) => pct(x.fq), -1], ['plus', de ? 'gegen üblich' : 'vs usual', (x) => `<span class="${x.plus >= 0 ? 'text-emerald-300' : 'text-red-300'}">${x.plus >= 0 ? '+' : '−'}${Math.abs(x.plus * 100).toFixed(1).replace('.', DZ)}</span>`, -1], ['xd', de ? 'durch Zusatz-Ziele' : 'from extra targets', (x) => (x.xd == null ? '–' : '≈ ' + fmtK(x.xd)), -1, de ? 'Schaden der aktiven Skills, der auf das 2., 3., … Ziel ging. Mit nur einem Ziel je Skill wäre er weg.' : 'Active-skill damage that went to the 2nd, 3rd, … target. With one target per skill it would be gone.'], ['pd', de ? 'gegen üblich in Schaden' : 'vs usual in damage', (x) => (x.pd == null ? '–' : `<span class="${x.pd >= 0 ? 'text-emerald-300' : 'text-red-300'}">${x.pd >= 0 ? '+' : '−'}${fmtK(Math.abs(x.pd))}</span>`), -1, de ? 'So viel Skill-Schaden mehr (grün) oder weniger (rot) als üblich mit denselben Kommandanten am selben Ort' : 'Skill damage more (green) or less (red) than usual with the same commanders in the same place'], ['wv', 'Skills', (x) => x.wv, -1]], pr, { so: ['aoe', -1], n: 12, at: (x) => `data-alv-cardp="${x.p}"` }), '', 'mt-1')}</div>`
        + foldL('tick', '💥 ' + (de ? 'Alle Schadens-Treffer und Anteil am Schaden' : 'All damage hits and share of damage'), tick)
        + note(de ? 'Nur aktive Flächen-Skills. „Voll“ = so viele Gegner getroffen, wie der Skill höchstens trifft. „Gegen üblich“ vergleicht mit demselben Kommandanten am selben Ort (Mitte oder außen) in diesem Match, in Prozentpunkten. „Durch Zusatz-Ziele“ und „gegen üblich in Schaden“ rechnen die Trefferquote in Schaden um (Schaden der aktiven Skills, gleichmäßig auf alle Treffer verteilt, Schätzung). Spieler ab 10 Flächen-Skills.' : 'Active area skills only. “Full” = hit as many enemies as the skill can hit. “Vs usual” compares with the same commander in the same place (middle or outside) in this match, in percentage points. “From extra targets” and “vs usual in damage” turn the hit rate into damage (active-skill damage spread evenly over all hits, estimate). Players from 10 area skills.');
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
      const U = R.as.filter((u) => u[0] <= t && u[0] >= T0 && u[2] !== 53 && okT(u[1])), se = [0, 1].map((a) => R.as.filter((u) => u[0] <= t && u[2] === 53 && u[1] === a).length), LD = new Map(); for (const u of R.as) { if (u[0] > t || u[0] < T0 || u[3] < 0 || !okT(u[1]) || !['own', 'foe', 'near', 'any'].includes(u[6])) continue; const k = u[3] + '|' + u[2], x = LD.get(k) || { p: u[3], nm: plName(u[3]), s: u[2], sn: skillName(u[2]), k: u[6], n: 0, h: 0, b: 0 }; x.n++; x.h += hitN(u); x.b = Math.max(x.b, hitN(u)); LD.set(k, x); }
      const who = (u) => u[7].map((i) => { const m = R.m[i]; return `<button type="button" data-alv-jt="${u[0]}|${i}" class="alv-pl hover:text-gold-300" style="color:${col(m.a).l}">${esc(plName(m.p))} <span class="text-slate-500">${esc(heroName(m.h[0]))}</span></button>`; }).join(' ');
      const fx = skFx().filter((x) => x.t <= t && x.t >= T0 && okT(x.a)), mi = (v) => fmtK(v) + (de ? '/Min.' : '/min'), ch = (b, d) => (b > 0 ? `<span class="${d >= b ? 'text-emerald-300' : 'text-red-300'}">${d >= b ? '+' : '−'}${Math.abs(Math.round(100 * (d / b - 1)))} %</span>` : '');
      const ttd = U.filter((u) => u[8] && u[8].length === 5);
      return `<div class="grid alv-2c gap-4">${sec('✨ ' + (de ? 'Jeder Einsatz' : 'Every use') + ` <span class="text-slate-500 font-normal">(${U.length})</span>`, tbl('as', [['t', de ? 'Uhr' : 'Clock', (r) => ck(r.t), 1], ['sn', 'Skill', (r) => `${skSvg(r.u[2], 14)} ${esc(r.sn)} ${skTag(r.u[2])}`, 1], ['nm', 'Leadership', (r) => `<span style="color:${col(r.u[1]).l}">${esc(r.nm)}</span>`, 1], ['h', de ? 'Getroffen' : 'Hit', (r) => `<span class="${r.u[6] === 'own' ? (r.h >= 27 ? 'text-emerald-300' : r.h >= 20 ? 'text-amber-300' : 'text-red-300') : ''}">${hitTxt(r.u) || '–'}</span>`, -1], ['en', '⚡', (r) => (!hasEn ? r.en || '–' : isFree(r.u) ? `<span class="text-emerald-300">${de ? 'gratis' : 'free'}</span>` : r.en || '–'), -1], ['ea', de ? 'Energie danach' : 'Energy after', (r) => (r.ea == null ? '–' : Math.round(r.ea)), -1]], U.map((u) => { const e = hasEn ? enAt(u[1], u[0] + 6) : null; return { u, t: u[0], sn: skillName(u[2]), nm: u[3] >= 0 ? plName(u[3]) : (R.al[u[1]] || {}).tag || '', h: hitN(u), en: (SKI[u[2]] || [])[0], ea: e ? e[0] : null }; }), { so: ['t', 1], n: 14, key: (r) => r.t + '_' + r.u[1], sub: (r) => `<div class="mb-1 whitespace-normal">${esc(skillTxt(r.u[2]))}</div>${r.u[7].length ? `<div class="flex flex-wrap gap-1 whitespace-normal">${who(r.u)}</div>` : ''}<div class="mt-1.5">${jB(r.t - 20, de ? 'ansehen' : 'watch')}</div>`, none: de ? 'Noch kein Skill.' : 'No skill yet.' }) + `<div class="text-xs text-slate-400 mt-1">Hidden Sentry: ${tmL().map((a) => `<span style="color:${COL[a].l}">${tgN(a)} ${se[a]}×</span>`).join(' · ')}</div>`, '', 'mt-1')}
          ${sec('🎖 ' + (de ? 'Rangliste Leadership' : 'Leadership ranking'), tbl('asl', [['nm', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['sn', 'Skill', (x) => esc(x.sn), 1], ['n', de ? 'Mal' : 'Uses', (x) => x.n, -1], ['av', 'Ø', (x) => `<b>${d1(x.av)}</b>${x.k === 'own' ? '/30' : ''}`, -1], ['b', de ? 'beste' : 'best', (x) => x.b, -1]], [...LD.values()].map((x) => Object.assign(x, { av: x.h / x.n })), { so: ['sn', 1], n: 12 }), '', 'mt-1')}</div>`
        + (fx.length ? sec('📈 ' + (de ? 'Was To The Death! und Nomarch gebracht haben' : 'What To The Death! and Nomarch achieved'), tbl('sfx', [['t', de ? 'Uhr' : 'Clock', (x) => jB(x.t), 1], ['s', 'Skill', (x) => `${skSvg(x.s, 14)} ${esc(skillName(x.s))}`, 1], ['a', 'Team', (x) => `<b style="color:${COL[x.a].l}">${tgN(x.a)}</b>`, 1], ['b', de ? 'Kills davor' : 'kills before', (x) => mi(x.k[0][0]), -1, de ? 'gleich lange Zeit direkt davor' : 'same length of time right before'], ['d', de ? 'Kills während' : 'kills during', (x) => `<b class="text-white">${mi(x.k[0][1])}</b> ${ch(x.k[0][0], x.k[0][1])}`, -1], ['o', de ? 'Gegner davor → während' : 'enemy before → during', (x) => `${fmtK(x.k[1][0])} → ${fmtK(x.k[1][1])} ${ch(x.k[1][0], x.k[1][1])}`, -1], ['oc', de ? 'Gebäude-Punkte' : 'building points', (x) => (x.oc ? `${fmtN(x.oc[0])} → <b>${fmtN(x.oc[1])}</b>${de ? '/Min.' : '/min'}` : '–'), -1], ['cp', de ? 'Gebäude genommen' : 'buildings taken', (x) => `${x.cap[0]} → <b>${x.cap[1]}</b>`, -1]], fx.map((x) => Object.assign({ b: x.k[0][0], d: x.k[0][1], o: x.k[1][1], cp: x.cap[1] }, x, { b_: 0 })), { so: ['t', 1] })) : '')
        + (ttd.length ? foldL('ttd', '⚔️ ' + (de ? 'To The Death! im Detail: die Märsche mit dem Skill' : 'To The Death! in detail: the marches with the skill'), () => tbl('ttd', [['t', de ? 'Uhr' : 'Clock', (x) => ck(x.t), 1], ['nm', 'Leadership', (x) => `<span style="color:${col(x.u[1]).l}">${esc(x.nm)}</span>`, 1], ['h', de ? 'Märsche' : 'Marches', (x) => hitTxt(x.u), -1], ['w', de ? 'Schaden je Marsch' : 'Damage per march', (x) => fmtK(x.w), -1], ['o', de ? 'ohne den Skill' : 'without the skill', (x) => (x.o ? fmtK(x.o) : '–'), -1], ['df', de ? 'Unterschied' : 'Difference', (x) => (x.o ? ch(x.o, x.w) : '–'), -1], ['ex', de ? 'Tausch' : 'Exchange', (x) => `<span class="${tradeCls([x.u[8][0], x.u[8][1]])}">${tradeTxt([x.u[8][0], x.u[8][1]])}</span>`, -1], ['l', de ? 'dabei besiegt' : 'defeated meanwhile', (x) => x.u[8][2], 1]], ttd.map((u) => { const x = u[8], w = x[0] / Math.max(1, hitN(u)), o = x[3] >= 5 ? x[4] / x[3] : 0; return { u, t: u[0], nm: u[3] >= 0 ? plName(u[3]) : '', h: hitN(u), w, o, df: o ? w / o : null, ex: tradeR([x[0], x[1]]) || 0, l: x[2] }; }), { so: ['t', 1] })) : '') + list
        + note(de ? 'Einsatz anklicken = was der Skill macht und welche Märsche er getroffen hat. To The Death! und Master Strategy: höchstens 30 eigene Märsche. Dust Up: getroffene Gegner in 3 Minuten. Desert Storm „≈“: Gegner im Umkreis von 8 Feldern beim Einschlag, das Spiel speichert keine Treffer. „Kills davor“ und „während“ sind auf eine Minute gerechnet und zeigen auch, wie viel gerade los war. „ohne den Skill“ = kämpfende Märsche des eigenen Teams zur selben Zeit.' : 'Click a use = what the skill does and which marches it hit. To The Death! and Master Strategy: max 30 own marches. Dust Up: enemies hit within 3 minutes. Desert Storm “≈”: enemies within 8 tiles at impact, the game stores no hits. “Kills before” and “during” are per minute and also reflect how much was going on. “Without the skill” = fighting marches of the same team at the same time.');
    };
    // ---- Auf einen Blick: Gründe, beste Spieler und größte Probleme, gerechnet aus denselben Zahlen wie in den Reitern
    const zU = (n, a, b) => `${fmtN(n)} ${n === 1 ? a : b}`, n1 = (v) => (v == null ? '–' : (Math.round(v * 10) / 10).toFixed(1).replace('.', DZ));
    let FXV = null, FXK = '';
    function facts(t) {
      const key = T0 + '|' + Math.floor(t / 20); if (FXK === key) return FXV; FXK = key;
      const whole = !T0 && t >= dur - 1, sp = Math.max(600, t - T0), te = Math.min(t, tEndM), src = srcR(t), F = whole && R.fin && R.fin.al.length === 2 ? [0, 1].map((i) => R.fin.al.find((x) => x.i === i) || {}) : null, E_ = eff(), EN_ = whole && hasEn ? energyOf(R) : null, In = (x) => x >= T0 && x <= t;
      const RY_ = ryInfo().filter((y) => In(y.r[0]) && y.end <= t), LO_ = losses().filter((l) => In(l.t)), PV = provLost().filter((x) => In(x.t)), AF = afkOf(), top = (M_, n) => [...M_.entries()].sort((x, y) => y[1] - x[1]).slice(0, n || 3).map((x) => x[0]);
      const A = [0, 1].map((a) => {
        const PL_ = TPL[a], ks = PL_.map((p) => ksR(p, t)), k = ks.reduce((z, x) => z + x[0], 0), s = ks.reduce((z, x) => z + x[1], 0), O_ = outs().filter((P) => P.a === a), C = O_.map((P) => outR(P, te)).reduce((z, c) => z.map((v, i) => v + c[i]), [0, 0, 0, 0, 0, 0]), cs = C.reduce((x, y) => x + y, 0) || 1;
        const B_ = R.bd.map((b, i) => (BLD[b[0]] && BLD[b[0]][2] ? { nm: bldName(b[0]), m: hB(i, a, t), p: bPts(i, a, t) - (T0 ? bPts(i, a, T0) : 0) } : null)).filter(Boolean), bt = new Map(); for (const b of B_) bt.set(b.nm, (bt.get(b.nm) || 0) + b.p);
        const gp = new Map(), gn = [], gs = []; for (const P of O_) for (const g of P.gap) if (g[10] === 0 && g[1] >= 0 && In(g[0]) && g[1] <= t) { const d = (g[1] - g[0]) / 10; gs.push(d); if (d > 60) { gn.push(d); gp.set(P.p, (gp.get(P.p) || 0) + 1); } }
        const ap = new Map(); let as = 0, an = 0; for (const p of PL_) for (const x of AF[p]) if (In(x[0]) && x[0] + 600 <= t) { const d = (Math.min(x[1], t) - x[0]) / 10; as += d; an++; ap.set(p, (ap.get(p) || 0) + d); }
        const Y = RY_.filter((y) => y.a === a), ok = Y.filter((y) => ryS(y) === 1).length, ve = Y.filter((y) => ryS(y) === 0).length, wp = new Map(); let w = 0, wn = 0; for (const y of Y) if (y.wait) { w += y.wait; wn++; if (y.who >= 0) wp.set(y.who, (wp.get(y.who) || 0) + y.wait); }
        const L_ = LO_.filter((l) => l.a === a), em = L_.filter((l) => l.why[0] === 'empty'), fw = L_.filter((l) => l.why[0] === 'few'), pp = new Map(); let pv = 0; for (const x of PV) if (x.a === a) { pv += x.n; pp.set(x.p, (pp.get(x.p) || 0) + x.n); }
        const lt = whole ? trips().filter((x) => x.a === a && x.late).reduce((z, x) => z + x.est, 0) : 0, xm = R.m.filter((m) => m.a === a && In(m.e) && umz(m)), xp = new Map(); for (const m of xm) xp.set(m.p, (xp.get(m.p) || 0) + 1);
        const ao = whole && E_ ? PL_.map((p) => E_[p]).filter((x) => x && x.mx > 0) : [], dl = ark.filter((x) => x[3] === a && x.dl && In(x[1])).length;
        const best = PL_.map((p, i) => ({ p, k: ks[i][0], s: ks[i][1], pt: whole ? (fpl.get(p) || [])[2] || 0 : 0 })).filter((x) => x.k + x.s > 0 || x.pt).sort((x, y) => y.pt - x.pt || y.k - x.k).slice(0, 5);
        return { a, src: src[a], tot: F && F[a].tot != null ? F[a].tot : src[a].reduce((x, y) => x + y, 0), k, s, n: O_.filter((P) => P.seg.length).length, av: C.reduce((z, v, i) => z + v * i, 0) / cs, bh: B_.reduce((z, b) => z + b.m, 0) / (sp / 600), bn: B_.length, bt, gm: medOf(gs), gn: gn.length, gs: gn.reduce((x, y) => x + y, 0), gp: top(gp), as, an, ap: top(ap), ok, ve, w, wn, wp: top(wp), L: L_.length, em, fw, pv, pp: top(pp), lt, xn: xm.length, xq: xm.length / Math.max(1, R.m.filter((m) => m.a === a && m.d && In(m.e)).length), xp: top(xp), aoe: ao.length ? ao.reduce((z, x) => z + x.h, 0) / ao.reduce((z, x) => z + x.mx, 0) : null, dl, waste: EN_ && EN_[a] ? EN_[a].waste : 0, best };
      });
      const RS = [], add = (a, w, ic, tx, tab) => RS.push({ a, w, ic, tx, tab }), D_ = Math.max(1, Math.abs(A[0].tot - A[1].tot)), tg = (a) => (R.al[a] || {}).tag || '?', c2 = (d) => (d > 0 ? 0 : 1), wP = (d) => (Math.abs(d) >= D_ * 0.08 ? 2 : 0.05) + Math.min(3, Math.abs(d) / D_);   // Punkte zuerst, danach die weichen Gründe
      { const d = src[0][1] - src[1][1], a = c2(d), X = A[a], Y = A[1 - a]; if (Math.abs(d) >= 100) { const q = [...new Set([...X.bt.keys(), ...Y.bt.keys()])].map((n) => [n, (X.bt.get(n) || 0) - (Y.bt.get(n) || 0)]).sort((x, y) => y[1] - x[1])[0]; add(a, wP(d), '🏛', de ? `Gebäude: +${fmtN(Math.abs(d))} Punkte. Im Schnitt ${n1(X.bh)} von ${X.bn} gehalten, ${tg(1 - a)} ${n1(Y.bh)}.${q && q[1] > 50 ? ` Am meisten brachte: ${q[0]} (+${fmtN(q[1])}).` : ''}` : `Buildings: +${fmtN(Math.abs(d))} points. Held ${n1(X.bh)} of ${X.bn} on average, ${tg(1 - a)} ${n1(Y.bh)}.${q && q[1] > 50 ? ` Biggest gain: ${q[0]} (+${fmtN(q[1])}).` : ''}`, 'bld'); } }
      { const d = src[0][0] - src[1][0], a = c2(d); if (Math.abs(d) >= 100) add(a, wP(d), '🏺', de ? `Arche: +${fmtN(Math.abs(d))} Punkte (${A[a].dl}× abgeliefert, ${tg(1 - a)} ${A[1 - a].dl}×).` : `Ark: +${fmtN(Math.abs(d))} points (delivered ${A[a].dl}×, ${tg(1 - a)} ${A[1 - a].dl}×).`, 'mid'); }
      { const d = src[0][2] - src[1][2], a = c2(d); if (Math.abs(d) >= 100) add(a, wP(d), '🌾', de ? `Sammeln: +${fmtN(Math.abs(d))} Punkte aus Proviant (${fmtN(src[a][2])} gegen ${fmtN(src[1 - a][2])}).` : `Gathering: +${fmtN(Math.abs(d))} points from provisions (${fmtN(src[a][2])} vs ${fmtN(src[1 - a][2])}).`, 'gat'); }
      { const r = (A[0].k + 1) / (A[1].k + 1), a = r > 1 ? 0 : 1, q = r > 1 ? r : 1 / r; if (q > 1.04) add(a, Math.min(1.5, Math.log(q) * 2.2), '⚔️', de ? `Kampf: ${fmtK(A[a].k)} Kills gegen ${fmtK(A[1 - a].k)}, Trade ${q.toFixed(2).replace('.', DZ)}.` : `Fighting: ${fmtK(A[a].k)} kills vs ${fmtK(A[1 - a].k)}, trade ${q.toFixed(2)}.`, 'pl'); }
      { const d = A[0].av - A[1].av, a = c2(d); if (Math.abs(d) > 0.08) add(a, Math.min(1.2, Math.abs(d) * 1.8), '🚩', de ? `Mehr Märsche draußen: im Schnitt ${n1(A[a].av)} je Spieler, ${tg(1 - a)} ${n1(A[1 - a].av)}.` : `More marches out: ${n1(A[a].av)} per player on average, ${tg(1 - a)} ${n1(A[1 - a].av)}.`, 'mar'); }
      { const q = A.map((x) => (x.ok + x.ve >= 4 ? x.ok / (x.ok + x.ve) : null)); if (q[0] != null && q[1] != null && Math.abs(q[0] - q[1]) > 0.1) { const a = c2(q[0] - q[1]), X = A[a], Y = A[1 - a]; add(a, Math.abs(q[0] - q[1]) * 1.1, '🔺', de ? `Rallys: ${X.ok} von ${X.ok + X.ve} erfolgreich, ${tg(1 - a)} ${Y.ok} von ${Y.ok + Y.ve}.` : `Rallies: ${X.ok} of ${X.ok + X.ve} successful, ${tg(1 - a)} ${Y.ok} of ${Y.ok + Y.ve}.`, 'rally'); } }
      { const d = A[1].em.length - A[0].em.length, a = c2(d); if (Math.abs(d) >= 2) add(a, Math.min(1.2, Math.abs(d) * 0.14), '🕳', de ? `${tg(1 - a)} verlor ${zU(A[1 - a].em.length, 'Gebäude', 'Gebäude')} mit leerer Garnison, ${tg(a)} ${A[a].em.length}.` : `${tg(1 - a)} lost ${zU(A[1 - a].em.length, 'building', 'buildings')} with an empty garrison, ${tg(a)} ${A[a].em.length}.`, 'bld'); }
      if (A[0].aoe != null && A[1].aoe != null && Math.abs(A[0].aoe - A[1].aoe) > 0.02) { const a = c2(A[0].aoe - A[1].aoe); add(a, Math.abs(A[0].aoe - A[1].aoe) * 5, '🎯', de ? `Flächen-Skills trafen besser: ${pct(A[a].aoe)} der möglichen Gegner, ${tg(1 - a)} ${pct(A[1 - a].aoe)}.` : `Area skills hit better: ${pct(A[a].aoe)} of possible enemies, ${tg(1 - a)} ${pct(A[1 - a].aoe)}.`, 'hit'); }
      if (A[0].gm && A[1].gm) { const q = A[0].gm / A[1].gm, a = q < 1 ? 0 : 1, r = q < 1 ? 1 / q : q; if (r > 1.15) add(a, Math.min(0.9, Math.log(r) * 0.7), '⏱', de ? `Schneller wieder los: ${sS(A[a].gm)} Pause je Field March, ${tg(1 - a)} ${sS(A[1 - a].gm)}.` : `Back out faster: ${sS(A[a].gm)} break per field march, ${tg(1 - a)} ${sS(A[1 - a].gm)}.`, 'mar'); }
      RS.sort((x, y) => y.w - x.w);
      const PR = A.map((X, ai) => { const o = [], q = (w, ic, tx, tab, who, mv) => { if (w >= 0.34) o.push({ w, ic, tx, tab, who: who || [], mv }); }, np = Math.max(1, X.n), f = sp / dur;
        q(X.em.length / 3 / f, '🕳', de ? `${zU(X.em.length, 'Gebäude', 'Gebäude')} mit leerer Garnison verloren` : `${zU(X.em.length, 'building', 'buildings')} lost with an empty garrison`, 'bld');
        q(X.fw.length / 5 / f, '🛡', de ? `${zU(X.fw.length, 'Gebäude', 'Gebäude')} verloren, weil zu wenig Truppen drin waren` : `${zU(X.fw.length, 'building', 'buildings')} lost with too few troops inside`, 'bld');
        q(X.gn / np / 5 / f, '⏱', de ? `${zU(X.gn, 'Field March stand', 'Field Marches standen')} über 1 Minute zu Hause, zusammen ${Math.round(X.gs / 60)} min` : `${zU(X.gn, 'field march', 'field marches')} stayed home for over 1 minute, ${Math.round(X.gs / 60)} min in total`, 'mar', X.gp, 'gap');
        q(X.as / 60 / np / 1.2 / f, '💤', de ? `AFK: Märsche standen zusammen ${Math.round(X.as / 60)} min herum` : `AFK: marches stood around for ${Math.round(X.as / 60)} min in total`, 'mar', X.ap, 'afk');
        q(X.w / 90 / f, '⏳', de ? `${zU(X.wn, 'Rally musste', 'Rallys mussten')} auf Nachzügler warten, zusammen ${mmss(X.w)}` : `${zU(X.wn, 'rally', 'rallies')} had to wait for latecomers, ${mmss(X.w)} in total`, 'rally', X.wp);
        if (X.ok + X.ve >= 4) q((X.ve / (X.ok + X.ve) - 0.3) * 1.6, '🔺', de ? `${X.ve} von ${X.ok + X.ve} Rallys gescheitert` : `${X.ve} of ${X.ok + X.ve} rallies failed`, 'rally');
        q(X.pv / 900 / f, '💀', de ? `${fmtN(X.pv)} Proviant im Feld verloren` : `${fmtN(X.pv)} provisions lost in the field`, 'gat', X.pp);
        q(X.lt / 500, '🌾', de ? `${fmtN(X.lt)} Punkte aus Proviant kamen zu spät heim` : `${fmtN(X.lt)} points from provisions came home too late`, 'gat');
        q(X.waste / 70, '🔋', de ? `≈ ${fmtN(X.waste)} Energie verschenkt, weil die Leiste voll war` : `≈ ${fmtN(X.waste)} energy wasted because the bar was full`, 'en');
        if (X.xn >= 10) q((X.xq - A[1 - ai].xq) * 6, '🗜', de ? `${pct(X.xq)} der besiegten Märsche starben eingekesselt (3+ Gegner), beim Gegner ${pct(A[1 - ai].xq)}` : `${pct(X.xq)} of the defeated marches died surrounded (3+ enemies), enemy ${pct(A[1 - ai].xq)}`, 'duel', X.xp);
        return o.sort((x, y) => y.w - x.w).slice(0, 5); });
      return (FXV = { whole, A, RS, PR, F, win: A[0].tot === A[1].tot ? -1 : A[0].tot > A[1].tot ? 0 : 1, t });
    }
    const whoN = (L_) => (L_.length ? `<span class="block text-[11px] text-slate-400">${de ? 'vor allem' : 'mostly'} ${L_.map(pN).join(', ')}</span>` : '');
    TAB.sum = (t) => {
      const X = facts(t), [a0, a1] = X.A, w = X.win, sm = Math.max(1, a0.tot + a1.tot), tT = (a) => `<b style="color:${COL[a].l}">${tgN(a)}</b>`, rs = X.RS.filter((r) => r.a === w).slice(0, 4), ct = X.RS.filter((r) => r.a !== w && r.w >= 0.15).slice(0, 2);
      const li = (r, i) => `<button type="button" data-alv-st="${r.tab}" class="alv-ln"><span class="alv-li">${i != null ? i + 1 : r.ic}</span><span class="min-w-0 flex-1">${i != null ? r.ic + ' ' : ''}${esc(r.tx)}</span><span class="text-slate-500">›</span></button>`;
      const prob = (a) => `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div>${X.PR[a].map((p) => `<button type="button" data-alv-st="${p.tab}" ${p.mv ? `data-alv-stm="${p.mv}"` : ''} class="alv-ln"><span class="alv-li">${p.ic}</span><span class="min-w-0 flex-1">${esc(p.tx)}${whoN(p.who)}</span><span class="text-slate-500">›</span></button>`).join('') || none(de ? 'Nichts Auffälliges.' : 'Nothing notable.')}</div>`;
      const best = (a) => `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div>${X.A[a].best.map((x, i) => `<button type="button" data-alv-cardp="${x.p}" class="alv-ln"><span class="alv-li">${['🥇', '🥈', '🥉', '4', '5'][i]}</span><span class="min-w-0 flex-1 truncate font-semibold">${pN(x.p)}</span><span class="tabular-nums text-[11px] text-slate-300 text-right">${X.whole ? `<b class="text-white">${fmtN(x.pt)}</b> · ` : ''}${fmtK(x.k)} Kills · <span class="${tradeCls([x.k, x.s])}">${tradeTxt([x.k, x.s])}</span></span></button>`).join('') || none('–')}</div>`;
      return `<div class="alv-res"><div class="flex items-end justify-between gap-3"><div><div class="alv-rt" style="color:${COL[0].l}">${tgN(0)}</div><div class="alv-rn">${fmtN(a0.tot)}</div></div><div class="text-center text-xs text-slate-300 pb-1">${w >= 0 ? `${X.whole ? '🏆' : '▲'} ${tT(w)} ${X.whole ? (de ? 'gewinnt' : 'wins') : T0 ? (de ? 'macht mehr Punkte' : 'scores more') : (de ? 'führt' : 'leads')}<br><b class="text-white tabular-nums">+${fmtN(Math.abs(a0.tot - a1.tot))}</b>` : (de ? 'Gleichstand' : 'draw')}${X.whole ? '' : `<br><span class="text-slate-400">${T0 ? `${ck(T0)} – ${ck(t)}` : (de ? 'bis ' : 'until ') + ck(t)}</span>`}</div><div class="text-right"><div class="alv-rt" style="color:${COL[1].l}">${tgN(1)}</div><div class="alv-rn">${fmtN(a1.tot)}</div></div></div><div class="flex h-2.5 rounded overflow-hidden gap-[2px] mt-1.5"><div style="width:${100 * a0.tot / sm}%;background:${C2[0]}"></div><div class="flex-1" style="background:${C2[1]}"></div></div></div>`
        + sec(`🏆 ${w < 0 ? (de ? 'Was den Unterschied machte' : 'What made the difference') : X.whole ? (de ? `Warum hat ${tgN(w)} gewonnen?` : `Why did ${tgN(w)} win?`) : (de ? `Warum liegt ${tgN(w)} vorn?` : `Why is ${tgN(w)} ahead?`)}`, rs.map(li).join('') || none('–'), '', '', 'why')
        + (ct.length && w >= 0 ? sec(`↔️ ${de ? `Was ${tgN(1 - w)} besser gemacht hat` : `What ${tgN(1 - w)} did better`}`, ct.map((r) => li(r)).join(''), '', '', 'ct') : '')
        + sec(`⚠️ ${de ? 'Größte Probleme' : 'Biggest problems'}`, `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${tmL().map(prob).join('')}</div>`, '', '', 'prob')
        + sec(`⭐ ${de ? 'Beste 5' : 'Top 5'}`, `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${tmL().map(best).join('')}</div>`, X.whole ? `<span class="flex flex-wrap gap-1.5"><button type="button" data-alv-rep class="alv-sb">📋 ${de ? 'Bericht für Discord kopieren' : 'Copy report for Discord'}</button>${CTX.post ? `<button type="button" data-alv-post class="alv-sb">📣 ${de ? 'In Discord posten' : 'Post to Discord'}</button>` : ''}</span>` : '', '', 'best')
        + note(de ? 'Zeile anklicken = zum passenden Reiter. Die Gründe sind nach ihrer Wirkung sortiert: Punkte zählen direkt, Kampf, Märsche und Rallys nach dem Abstand beider Teams. Beste 5 nach den Punkten im Spiel, vor dem Matchende nach Kills.' : 'Click a line = jump to the tab. Reasons are sorted by effect: points count directly, fighting, marches and rallies by the gap between the teams. Top 5 by the points in the game, before the end of the match by kills.');
    };
    // Bericht als Text für Discord (höchstens 2.000 Zeichen)
    function repTxt() {
      const o0 = T0; T0 = 0; let X; try { X = facts(dur); } finally { T0 = o0; } const w = X.win, own = ourAi >= 0 ? ourAi : w >= 0 ? w : 0, md = (s) => String(s == null ? '' : s).replace(/([\\*_~`|>])/g, '\\$1'), tg = (a) => md((R.al[a] || {}).tag), d = new Date(R.start).toLocaleDateString(de ? 'de-DE' : 'en-GB');
      const L_ = [`**🏺 ${tg(0)} ${fmtN(X.A[0].tot)} : ${fmtN(X.A[1].tot)} ${tg(1)}** · ${d}`, w >= 0 ? `🏆 **${tg(w)}** ${de ? 'gewinnt mit' : 'wins by'} ${fmtN(Math.abs(X.A[0].tot - X.A[1].tot))} ${de ? 'Punkten Vorsprung' : 'points'}` : (de ? 'Unentschieden' : 'Draw'), '', `**${de ? 'Warum' : 'Why'}**`, ...X.RS.filter((r) => r.a === w).slice(0, 4).map((r) => `${r.ic} ${md(r.tx)}`), '', `**⭐ ${de ? 'Beste 5' : 'Top 5'} · ${tg(own)}**`, ...X.A[own].best.map((x, i) => `${i + 1}. ${md(plName(x.p))} · ${fmtN(x.pt)} ${de ? 'Punkte' : 'points'} · ${fmtK(x.k)} Kills · Trade ${tradeTxt([x.k, x.s])}`)];
      const P_ = X.PR[own].slice(0, 4); if (P_.length) L_.push('', `**⚠️ ${de ? 'Das können wir besser' : 'What we can do better'}**`, ...P_.map((p) => `${p.ic} ${md(p.tx)}${p.who.length ? ` (${p.who.map((q) => md(plName(q))).join(', ')})` : ''}`));
      if (CTX.id && typeof location !== 'undefined') L_.push('', `🎬 Replay: <${location.origin}${location.pathname}?aoo_rp=${encodeURIComponent(CTX.id)}>`); let s = L_.join('\n'); while (s.length > 1950 && L_.length > 6) { L_.splice(L_.length - 3, 1); s = L_.join('\n'); } return s;
    }
    // ---- 🎯 Mitte: Werte der Match-Ansicht (dieselbe Rechnung, kommt über CTX.mid), hier mit der Uhr des Replays und zum Anspringen
    let MD, MDP = null; const plIx = (() => { let M_ = null; return (n, tag) => { if (!M_) { M_ = new Map(); R.pl.forEach((p, i) => M_.set(p[1] + '|' + ((R.al[p[2]] || {}).tag || ''), i)); } const k = M_.get(n + '|' + tag); return k != null ? k : nameIdx.has(n) ? nameIdx.get(n) : -1; }; })();
    function midLoad() { if (MD !== undefined || MDP) return; if (!CTX.mid) { MD = null; return; } MDP = Promise.resolve().then(() => CTX.mid()).then((x) => { MD = x || null; }).catch(() => { MD = null; }).then(() => { MDP = null; if (S._dead) return; statKey = ''; keepSt(); }); }
    const scC = (v) => (v >= 75 ? '#34d399' : v >= 50 ? '#facc15' : '#f87171'), tiOf = (tag) => (((R.al[0] || {}).tag === tag) ? 0 : 1);
    TAB.mid = () => {
      if (MD === undefined) { midLoad(); return none('⏳ ' + (de ? 'Werte der Mitte werden geladen …' : 'Loading the mid values …')); }
      if (!MD) return none(de ? 'Zu diesem Match fehlt die Match-Auswertung. Lies den Match-Ordner hier im Replay einmal neu ein („📂 Matches“), dann stehen die Werte der Mitte auch hier.' : 'The match analysis is missing. Read the match folder once more here in the replay (“📂 Matches”), then the mid values show up here too.');
      const X = MD, nA = X.SP.length, k = S.ak != null && S.ak >= 0 && S.ak < nA ? S.ak : -1, at = (s) => s * 10, fi = k < 0 ? -1 : X.F.findIndex((f) => f[2] === k), G = k < 0 ? X.all : fi >= 0 ? X.per[fi] : null;
      const pick = `<div class="mb-2">${segB('data-alv-ak', [[-1, de ? 'Alle Archen' : 'All arks'], ...X.SP.map((s, i) => [i, `🏺 ${de ? 'Arche' : 'Ark'} ${i + 1} <span class="tabular-nums opacity-80">${ck(at(s))}</span>`])], k)}</div>`;
      const bar = (ic, l, v, d) => `<div class="mt-2"><div class="flex justify-between text-xs"><span class="text-slate-200">${ic} ${l}</span><b class="tabular-nums" style="color:${scC(v)}">${v}</b></div><div class="h-2 rounded bg-ink-800 overflow-hidden mt-0.5"><div class="h-full rounded" style="width:${Math.max(1, Math.min(100, v))}%;background:${scC(v)}"></div></div><div class="text-[11px] text-slate-400 mt-0.5">${d}</div></div>`;
      const card = (T_) => { const a = tiOf(T_.tag); if (!okT(a)) return ''; return `<div class="alv-tb" style="border-color:${COL[a].c}88"><div class="flex items-baseline justify-between"><span class="alv-tbh" style="color:${COL[a].l};margin:0">${tgN(a)}</span><span class="text-[11px] text-slate-400">${T_.n} ${de ? 'Spieler' : 'players'}</span></div><div class="flex items-center gap-3"><div class="font-display tabular-nums" style="font-size:2.4rem;line-height:1.1;color:${scC(T_.all)}">${T_.all}</div><div class="text-xs text-slate-400">${de ? 'Gesamt-Score Mitte' : 'Overall mid score'}</div></div>
        ${bar('⏱️', 'Engagement', T_.eng, de ? 'pünktlich zum Erscheinen der Arche oder zum Midcall in der Mitte' : 'in the middle on time for the ark spawn or the mid call')}${bar('💤', de ? 'Aktivität (Anti-AFK)' : 'Activity (anti-AFK)', T_.afk, de ? `${100 - T_.afk} % der Zeit mit Gegner in Reichweite ohne Angriff und ohne Bewegung (${Math.round(T_.afkSec / 60)} / ${Math.round(T_.nearSec / 60)} min)` : `${100 - T_.afk}% of the time with an enemy in range without attacking or moving (${Math.round(T_.afkSec / 60)} / ${Math.round(T_.nearSec / 60)} min)`)}${bar('🔥', de ? 'Wut-Kontrolle' : 'Rage control', T_.rage, de ? `${T_.kl} von ${T_.atkL} angreifenden Märschen machten den Todesstoß (Wut weg) · ${fmtN(T_.sw)} Zielwechsel` : `${T_.kl} of ${T_.atkL} attacking marches landed a killing blow (rage lost) · ${fmtN(T_.sw)} target switches`)}${bar('💥', de ? 'Flächenschaden (AoE)' : 'AoE effectiveness', T_.aoe, de ? `${T_.aoe} % der möglichen Ziele getroffen · ${fmtN(T_.casts)} Flächen-Skills` : `${T_.aoe}% of possible targets hit · ${fmtN(T_.casts)} AoE skills`)}</div>`; };
      let o = pick + sec('🎯 ' + (de ? 'Mid score' : 'Mid score'), G ? `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${G.teams.map(card).join('')}</div>` : none(X.F.length ? (de ? 'Bei dieser Arche gab es keinen größeren Kampf in der Mitte.' : 'There was no bigger fight in the middle at this ark.') : (de ? 'In diesem Match gab es keinen größeren Kampf in der Mitte.' : 'There was no bigger fight in the middle in this match.')), '', 'mt-1', 'cards');
      // Engagement: wer war pünktlich zur Arche da
      if (X.AE && X.AE.length) {
        const AE = X.AE, st = (r) => (r[4] === 'ok' ? `<span class="text-emerald-300">✓</span>` : r[4] === 'late' ? `<span class="text-amber-300 tabular-nums">+${r[3]} s</span>` : '<span class="text-red-300">✗</span>'), by = new Map();
        AE.forEach((A_, i) => A_.rows.forEach((r) => { const p = plIx(r[0], r[1]), key = r[0] + '|' + r[1]; let q = by.get(key); if (!q) { q = { p, nm: r[0], a: tiOf(r[1]), R: [], sc: 0, ok: 0, late: 0, no: 0 }; by.set(key, q); } q.R[i] = r; q['r' + i] = r[4] === 'no' ? 9999 : r[3]; q.sc += r[5] / AE.length; q[r[4]]++; }));
        const tms = tmL().map((a) => { const E_ = X.eng[tgR(a)] || []; return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="flex flex-wrap items-baseline justify-between gap-x-3"><span class="alv-tbh" style="color:${COL[a].l};margin:0">${tgN(a)}</span><span class="text-xs text-slate-300">${de ? 'Score' : 'Score'} <b class="text-white">${E_[0] == null ? '–' : E_[0]}</b> · ${AE.map((_, i) => `${de ? 'Arche' : 'Ark'} ${i + 1}: ${E_[i + 1] == null ? '–' : E_[i + 1]}`).join(' · ')}</span></div>${k >= 0 ? `<div class="text-[11px] text-slate-300 mt-1">${de ? 'beim Erscheinen in der Mitte' : 'in the middle at the spawn'}: <b class="text-white">${((AE[k].spIn[tgR(a)] || [0])[0])}</b> ${de ? 'Märsche' : 'marches'} · ${((AE[k].spIn[tgR(a)] || [0, 0])[1])} ${de ? 'Spieler' : 'players'} · ${fmtK((AE[k].spIn[tgR(a)] || [0, 0, 0])[2])}</div>` : ''}</div>`; }).join('');
        const rows = [...by.values()].filter((q) => okT(q.a)), nmC = ['nm', de ? 'Spieler' : 'Player', (q) => (q.p >= 0 ? pN(q.p) : `<span style="color:${COL[q.a].l}">${esc(q.nm)}</span>`), 1];
        const cols = k < 0 ? [nmC, ['sc', 'Score', (q) => `<b class="text-white">${Math.round(q.sc)}</b>`, -1], ['ok', de ? 'pünktlich' : 'on time', (q) => q.ok, -1], ['late', de ? 'zu spät' : 'late', (q) => q.late || '–', -1], ['no', de ? 'nicht da' : 'missing', (q) => q.no || '–', -1], ...AE.map((A_, i) => ['r' + i, `${de ? 'Arche' : 'Ark'} ${i + 1}`, (q) => (q.R[i] ? st(q.R[i]) : '–'), 1])]
          : [nmC, ['r' + k, de ? 'Ankunft gegen Vorgabe' : 'arrival vs target', (q) => (q.R[k] ? st(q.R[k]) : '–'), 1], ['ar', de ? 'in der Mitte um' : 'in the middle at', (q) => (q.R[k] && q.R[k][2] != null ? jB(at(q.R[k][2]), ck(at(q.R[k][2]))) : '–'), 1], ['s1', 'Score', (q) => `<b class="text-white">${q.R[k] ? q.R[k][5] : '–'}</b>`, -1]];
        if (k >= 0) rows.forEach((q) => { q.ar = q.R[k] ? q.R[k][2] : null; q.s1 = q.R[k] ? q.R[k][5] : null; });
        o += sec('🏺 ' + (de ? 'Ark-Engagement' : 'Ark engagement'), `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3 mb-2">${tms}</div>${tbl(k < 0 ? 'midE' : 'midE1', cols, rows, { so: k < 0 ? ['sc', -1] : ['r' + k, 1], n: 12, hc: { sc: -1, late: 1, no: 1, s1: -1 }, at: (q) => (q.p >= 0 ? `data-alv-cardp="${q.p}"` : '') })}`, k >= 0 ? `<span class="text-[11px] text-slate-400">${de ? 'Vorgabe' : 'target'} ${ck(at(AE[k].dl))}${AE[k].call ? ' (Midcall)' : ` (${n1(AE[k].min).replace(/[.,]0$/, '')} min ${de ? 'vorher' : 'before'})`}</span>` : '', '', 'eng');
      }
      o += sec('🪖 ' + (de ? 'Truppen in der Mitte (je Minute)' : 'Troops in the middle (per minute)'), `<canvas data-alv-ch data-alv-midt class="w-full cursor-pointer" style="height:210px" role="img" aria-label="${de ? 'Truppen beider Teams in der Mitte im Verlauf' : 'Troops of both teams in the middle over time'}"></canvas><div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-2 mt-2">${X.who.map((w, i) => (k >= 0 && k !== i ? '' : `<div class="alv-tb"><div class="text-xs font-semibold text-gold-300">🏺 ${i + 1} · ${jB(at(w.a), ck(at(w.a)) + ' – ' + ck(at(w.b)))} <span class="text-slate-400 font-normal">(${n1(w.n).replace(/[.,]0$/, '')} ${de ? 'min vor dem Erscheinen' : 'min before the spawn'})</span></div>${tmL().map((a) => { const L_ = w.T[tgR(a)] || []; return `<div class="text-xs mt-1"><b style="color:${COL[a].l}">${tgN(a)} (${L_.length})</b> <span class="text-slate-200">${L_.map((n) => { const p = plIx(n, tgR(a)); return p >= 0 ? `<button type="button" data-alv-cardp="${p}" class="hover:underline ${p === S.pl ? 'alv-mep' : ''}">${esc(n)}</button>` : esc(n); }).join(', ') || '–'}</span></div>`; }).join('')}</div>`)).join('')}</div>`, '', '', 'troops');
      if (G) { const rows = G.rows.map((r) => { const p = plIx(r.n, r.tag), v = r.v; return { p, nm: r.n, a: tiOf(r.tag), arr: v[1], d: v[2] == null ? null : Math.abs(v[2]), dv: v[2], afk: v[3], lv: v[4], ki: v[5], sw: v[6], aoe: v[7], hi: v[8], sc: v[9], mi: v[10] }; }).filter((r) => okT(r.a));
        o += sec('👥 ' + (de ? 'Spieler in der Mitte' : 'Players in the middle'), tbl('midP', [['nm', de ? 'Spieler' : 'Player', (r) => (r.p >= 0 ? pN(r.p) : esc(r.nm)), 1], ['sc', 'Score', (r) => `<b class="text-white">${r.sc}</b>`, -1], ['arr', de ? 'zuerst da' : 'first there', (r) => (r.arr == null ? '–' : ck(at(r.arr))), 1], ['d', de ? 'gegen das Team' : 'vs the team', (r) => (r.dv == null ? '–' : `${r.dv > 0 ? '+' : ''}${r.dv} s`), 1, de ? 'Ankunft im Vergleich zur Mitte des eigenen Teams' : 'arrival compared with the middle of the own team'], ['afk', 'AFK', (r) => r.afk + ' %', 1], ['mi', de ? 'Minuten' : 'Minutes', (r) => r.mi, -1], ['lv', de ? 'Märsche' : 'Marches', (r) => r.lv, -1], ['ki', de ? 'Todesstöße' : 'Killing blows', (r) => r.ki, 1, de ? 'der letzte Treffer kostet die Wut' : 'the last hit costs the rage'], ['sw', de ? 'Zielwechsel' : 'Target switches', (r) => r.sw, 1], ['aoe', 'AoE', (r) => (r.aoe == null ? '–' : r.aoe + ' %'), -1]], rows, { so: ['sc', -1], n: 12, hc: { sc: -1, afk: 1, aoe: -1, d: 1, ki: 1 }, at: (r) => (r.p >= 0 ? `data-alv-cardp="${r.p}"` : '') }), '', '', 'players'); }
      return o + note(de ? 'Dieselben Werte wie im Bereich „Kingdom Ark“, Reiter „Mitte“, nur mit der Uhr des Replays. Gezählt werden die großen Kämpfe im Mitte-Kasten. Vorgabe und Kasten stellt der Ark-Leader dort ein.' : 'The same values as in “Kingdom Ark”, tab “Mid”, only with the replay clock. Counted are the big fights inside the mid box. The Ark leader sets target time and box there.');
    };
    const tgR = (a) => (R.al[a] || {}).tag || '';
    function drawMid() {
      const q = cvs('[data-alv-midt]'); if (!q || !MD) return; const { c, g, w, h } = q, X = MD, TR_ = X.tr, k = S.ak != null && S.ak >= 0 ? S.ak : -1, L0 = 44, X_ = (t) => L0 + t / dur * (w - L0 - 8), top = 20, bot = h - 20, mx = Math.max(1, ...TR_.map((r) => Math.max(r[1], r[2]))), st = niceStep(mx / 2.6), Y_ = (v) => bot - v / mx * (bot - top);
      axisT(g, X_, top, bot, h - 8, w); g.font = '10px Inter, system-ui'; g.textAlign = 'right'; for (let v = 0; v <= mx; v += st) { g.fillStyle = 'rgba(148,163,184,.13)'; g.fillRect(L0, Math.round(Y_(v)), w - L0 - 8, 1); g.fillStyle = '#8fa0b8'; g.fillText(fmtS(v), L0 - 5, Y_(v)); }
      X.F.forEach((f) => { g.fillStyle = k < 0 || f[2] === k ? 'rgba(245,197,66,.16)' : 'rgba(245,197,66,.05)'; g.fillRect(X_(f[0] * 10), top, Math.max(2, X_(f[1] * 10) - X_(f[0] * 10)), bot - top); }); X.who.forEach((z, i) => { g.fillStyle = k < 0 || i === k ? 'rgba(167,139,250,.16)' : 'rgba(167,139,250,.05)'; g.fillRect(X_(z.a * 10), top, Math.max(1, X_(z.b * 10) - X_(z.a * 10)), bot - top); });
      [1, 2].forEach((n) => { if (!okT(n - 1)) return; g.strokeStyle = C2[n - 1]; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); TR_.forEach((r, i) => { const x = X_(Math.min(dur, r[0] * 600 + 300)), y = Y_(r[n]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); });
      X.SP.forEach((s, i) => { const x = X_(s * 10); g.fillStyle = '#facc15'; g.fillRect(x - 1, top, 2, bot - top); g.font = '600 11px Inter, system-ui'; const tx = `${i + 1} · ${ck(s * 10)}`, tw = g.measureText(tx).width; g.textAlign = 'left'; g.fillText(tx, Math.min(w - tw - 2, x + 4), 9 + (w < 520 && i % 2 ? 11 : 0)); });
      g.fillStyle = '#fde68a'; g.fillRect(X_(S.t) - 1, top, 2, bot - top); c._x = [L0, w - 8]; c._tip = (px) => { const t = (px - L0) / (w - L0 - 8) * dur; if (t < 0 || t > dur) return ''; const r = TR_[Math.min(TR_.length - 1, Math.floor(t / 600))] || [0, 0, 0]; return `<b>${ck(t)}</b><br>${[0, 1].map((a) => `<span style="color:${COL[a].l}">${tgN(a)}</span> <b>${fmtK(r[a + 1])}</b>`).join(' · ')}`; };
    }
    // ---- 🧱 Filling: wer hat Garnisonen und Rallys gefüllt, wie viel und wie rechtzeitig
    const FLATE = 1e5; let FIL = null;   // unter 100.000 Truppen drin = zu spät
    const fills = () => FIL || (FIL = (() => {
      // mit einer Rally angekommen zählt nur einmal, nämlich bei der Rally
      const viaR = (q) => ryInfo().some((y) => y.go != null && y.r[4] === q[1] && q[0] >= (y.ta || y.go) - 40 && q[0] <= (y.end || y.go) + 80 && y.mem.some((z) => z.p === q[2] && z.h[0] === q[3] && (z.h[1] || 0) === (q[4] || 0)));
      const o = fillsOf(R).filter((q) => !viaR(q)).map((q) => { const L_ = bOwn[q[1]] || [], a = plTeam(q[2]), lost = L_.find((x) => x[0] > q[0] && x[0] <= q[0] + 1200 && x[1] !== a); return { k: 0, t: q[0], bi: q[1], p: q[2], h: [q[3], q[4]], n: q[5], inn: q[6], m: q[7], a, late: q[6] < FLATE, lost: lost ? lost[0] : null, w: q[8] }; });
      ryInfo().forEach((y, i) => { if (y.go == null) return; y.mem.forEach((q, j) => { if (!j || !(q.n > 0)) return; o.push({ k: 1, t: q.t == null ? y.go : q.t, bi: y.r[4], p: q.p, h: q.h, n: q.n, a: y.a, late: !!q.late, s: q.s, w: y.p, y, i }); }); });
      return o.sort((x, y) => x.t - y.t);
    })());
    TAB.fill = (t) => {
      const Q = fills().filter((x) => x.t >= T0 && x.t <= t && okT(x.a)); if (!Q.length) return none(de ? 'In diesem Zeitraum hat niemand gefüllt.' : 'Nobody filled in this period.'); const sm = (L_) => L_.reduce((z, x) => z + x.n, 0), G_ = (L_) => L_.filter((x) => !x.k), Y_ = (L_) => L_.filter((x) => x.k), pcn = (a, b) => (b ? ` ${gN(Math.round(100 * a / b) + ' %')}` : '');
      const team = tmL().map((a) => { const L_ = Q.filter((x) => x.a === a), g = G_(L_), y = Y_(L_), lg = g.filter((x) => x.late).length, ly = y.filter((x) => x.late).length, gl = g.filter((x) => x.late && x.lost).length; return `<div class="alv-tb" style="border-color:${COL[a].c}66"><div class="alv-tbh" style="color:${COL[a].l}">${tgN(a)}</div><div class="alv-kg">${kpi(de ? 'gefüllt gesamt' : 'filled in total', fmtK(sm(L_)), `${fmtN(L_.length)}× · Ø ${fmtK(L_.length ? sm(L_) / L_.length : 0)}`)}${kpi('🏛 ' + (de ? 'Garnisonen' : 'garrisons'), fmtK(sm(g)), `${g.length}×`)}${kpi('🔺 Rallys', fmtK(sm(y)), `${y.length}×`)}${kpi(de ? 'zu spät gefüllt' : 'filled too late', lg + '×', de ? 'unter 100k noch drin' : 'under 100k still inside', lg ? '#fca5a5' : '')}${kpi(de ? 'danach verloren' : 'lost afterwards', gl + '×', de ? 'in 2 Minuten, trotz Füllen' : 'within 2 minutes, despite filling')}${kpi(de ? 'zu spät zur Rally' : 'late to the rally', ly + '×', pct(y.length ? ly / y.length : 0))}</div></div>`; }).join('');
      const P_ = new Map(); for (const x of Q) { let q = P_.get(x.p); if (!q) { q = { p: x.p, nm: plName(x.p), a: x.a, L: [], g: 0, gn: 0, y: 0, yn: 0, la: 0, B: new Set(), H: new Map() }; P_.set(x.p, q); } q.L.push(x); if (x.k) { q.y += x.n; q.yn++; } else { q.g += x.n; q.gn++; q.B.add(x.bi); } if (x.late) q.la++; const k = pairK(x.h); q.H.set(k, (q.H.get(k) || 0) + 1); }
      const rows = [...P_.values()].map((q) => Object.assign(q, { sum: q.g + q.y, c: q.gn + q.yn, b: q.B.size, h: [...q.H.entries()].sort((x, y) => y[1] - x[1])[0][0].split('|').map(Number) })), mx = Math.max(1, ...rows.map((r) => r.sum));
      const each = (r) => tbl('fx' + r.p, [['t', de ? 'Uhr' : 'Clock', (x) => jB(x.t, ck(x.t)), 1], ['w', de ? 'Wohin' : 'Where', (x) => (x.k ? `🔺 ${pN(x.w)} → ${esc(ryGoal(x.y.r))}` : `🏛 ${esc(bldN(x.bi))} ${gN(de ? 'zu ' + esc(plName(x.w)) : 'joining ' + esc(plName(x.w)))}`), 1], ['h', de ? 'Marsch' : 'March', (x) => prN(x.h), 1], ['n', de ? 'Truppen' : 'Troops', (x) => fmtK(x.n), -1], ['inn', de ? 'schon drin' : 'already inside', (x) => (x.k ? '–' : `<span class="${x.late ? 'text-red-300' : ''}">${fmtK(x.inn)}</span>`), 1], ['late', '', (x) => (x.late ? `<span class="text-red-300">${x.k ? (de ? `zu spät (${Math.round(x.s)} s)` : `late (${Math.round(x.s)} s)`) : (de ? 'zu spät' : 'too late')}</span>` : ''), -1]], r.L, { so: ['t', 1], n: 14, no: 0 });
      const rank = tbl('fill', [['nm', de ? 'Spieler' : 'Player', (r) => pN(r.p), 1], ['sum', de ? 'gefüllt' : 'filled', (r) => `<div class="flex items-center gap-1.5"><b class="tabular-nums text-white w-14">${fmtK(r.sum)}</b><span class="alv-hsm h-1.5 rounded bg-ink-800 w-20 overflow-hidden"><span class="block h-full" style="width:${100 * r.sum / mx}%;background:${COL[r.a].c}"></span></span></div>`, -1], ['c', de ? 'wie oft' : 'how often', (r) => r.c + '×', -1], ['g', '🏛 ' + (de ? 'Garnison' : 'Garrison'), (r) => (r.gn ? `${fmtK(r.g)} ${gN(r.gn + '×')}` : '–'), -1], ['y', '🔺 Rally', (r) => (r.yn ? `${fmtK(r.y)} ${gN(r.yn + '×')}` : '–'), -1], ['la', de ? 'zu spät' : 'too late', (r) => (r.la ? `<span class="text-amber-200">${r.la}×</span>` : '–'), -1], ['b', de ? 'Gebäude' : 'Buildings', (r) => r.b || '–', -1], ['h', de ? 'meistens mit' : 'mostly with', (r) => prN(r.h), 1]], rows, { so: ['sum', -1], n: 15, hc: { sum: -1, c: -1, la: 1 }, key: (r) => r.p, sub: each });
      const B_ = new Map(); for (const x of G_(Q)) { const k = x.bi + '|' + x.a; let q = B_.get(k); if (!q) { q = { bi: x.bi, a: x.a, nm: bldN(x.bi), L: [], n: 0, la: 0, P: new Map() }; B_.set(k, q); } q.L.push(x); q.n += x.n; if (x.late) q.la++; q.P.set(x.p, (q.P.get(x.p) || 0) + x.n); }
      const side = (bi) => { const q = gsd(); for (const a of [0, 1]) for (const k of ['bot', 'top', 'out']) if (q[a][k].includes(bi)) return `${LNN[k]} ${tgN(a)}`; return ''; };
      const bld = tbl('fillb', [['nm', de ? 'Gebäude' : 'Building', (r) => `${esc(r.nm)} ${gN(side(r.bi))}`, 1], ['a', de ? 'gefüllt von' : 'filled by', (r) => `<b style="color:${COL[r.a].l}">${tgN(r.a)}</b>`, 1], ['n', de ? 'Truppen' : 'Troops', (r) => `<b class="text-white">${fmtK(r.n)}</b>`, -1], ['c', de ? 'wie oft' : 'how often', (r) => r.c + '×', -1], ['la', de ? 'zu spät' : 'too late', (r) => (r.la ? `<span class="text-amber-200">${r.la}×</span>` : '–'), -1], ['top', de ? 'am meisten' : 'top fillers', (r) => [...r.P.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([p, n]) => `${pN(p)} ${gN(fmtK(n))}`).join(', '), 1]], [...B_.values()].map((r) => Object.assign(r, { c: r.L.length, top: '' })), { so: ['n', -1], n: 12, key: (r) => r.bi + '_' + r.a, sub: (r) => tbl('fbx' + r.bi + r.a, [['t', de ? 'Uhr' : 'Clock', (x) => jB(x.t, ck(x.t)), 1], ['p', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['h', de ? 'Marsch' : 'March', (x) => prN(x.h), 1], ['n', de ? 'Truppen' : 'Troops', (x) => fmtK(x.n), -1], ['inn', de ? 'schon drin' : 'already inside', (x) => `<span class="${x.late ? 'text-red-300' : ''}">${fmtK(x.inn)} ${gN('(' + x.m + ')')}</span>`, 1], ['lost', '', (x) => (x.lost ? `<span class="text-red-300">${de ? 'verloren um' : 'lost at'} ${ck(x.lost)}</span>` : ''), 1]], r.L, { so: ['t', 1], n: 14 }) });
      const L2 = new Map(); for (const x of Y_(Q)) { let q = L2.get(x.w); if (!q) { q = { p: x.w, nm: plName(x.w), a: x.a, R: new Set(), n: 0, c: 0, la: 0, P: new Map() }; L2.set(x.w, q); } q.R.add(x.i); q.n += x.n; q.c++; if (x.late) q.la++; q.P.set(x.p, (q.P.get(x.p) || 0) + 1); }
      const ral = tbl('fillr', [['nm', de ? 'Rally-Leader' : 'Rally leader', (r) => pN(r.p), 1], ['r', 'Rallys', (r) => r.r, -1], ['av', de ? 'Ø gefüllt je Rally' : 'avg filled per rally', (r) => `<b class="text-white">${fmtK(r.av)}</b>`, -1], ['j', de ? 'Ø Mitglieder' : 'avg members', (r) => d1(r.j), -1], ['la', de ? 'zu spät' : 'late', (r) => (r.la ? `<span class="text-amber-200">${r.la}×</span>` : '–'), -1], ['top', de ? 'füllen am häufigsten' : 'fill most often', (r) => [...r.P.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4).map(([p, n]) => `${pN(p)} ${gN(n + '×')}`).join(', '), 1]], [...L2.values()].map((r) => Object.assign(r, { r: r.R.size, av: r.n / r.R.size, j: r.c / r.R.size, top: '' })), { so: ['r', -1], n: 12, at: (r) => `data-alv-cardp="${r.p}"`, none: de ? 'Noch keine Rally.' : 'No rally yet.' });
      const LT = G_(Q).filter((x) => x.late), late = tbl('filll', [['t', de ? 'Uhr' : 'Clock', (x) => jB(x.t, ck(x.t)), 1], ['nm', de ? 'Gebäude' : 'Building', (x) => esc(bldN(x.bi)), 1], ['p', de ? 'Spieler' : 'Player', (x) => pN(x.p), 1], ['n', de ? 'bringt' : 'brings', (x) => fmtK(x.n), -1], ['inn', de ? 'war noch drin' : 'was still inside', (x) => `<span class="text-red-300">${fmtK(x.inn)}</span>`, 1], ['lost', de ? 'danach' : 'afterwards', (x) => (x.lost ? `<span class="text-red-300">${de ? 'verloren nach' : 'lost after'} ${sS((x.lost - x.t) / 10)}</span>` : `<span class="text-emerald-300">${de ? 'gehalten' : 'held'}</span>`), 1]], LT.map((x) => Object.assign({ nm: bldN(x.bi) }, x)), { so: ['t', 1], n: 10, none: de ? 'Niemand hat zu spät gefüllt.' : 'Nobody filled too late.' });
      return `<div class="grid ${tmL().length > 1 ? 'md:grid-cols-2' : ''} gap-3">${team}</div>` + sec('🏅 ' + (de ? 'Wer füllt am meisten?' : 'Who fills most?'), rank, '', '', 'rank') + sec('🏛 ' + (de ? 'Nach Gebäude' : 'By building'), bld, '', '', 'bld') + sec('🔺 ' + (de ? 'Rallys: wer wird wie gut gefüllt?' : 'Rallies: who gets filled how well?'), ral, '', '', 'ral') + sec('⏳ ' + (de ? 'Garnison zu spät gefüllt' : 'Garrison filled too late'), late, '', '', 'late')
        + note(de ? 'Gezählt wird jeder Marsch, der in eine Garnison mit eigenen Truppen dazukommt, und jedes Mitglied einer losgelaufenen Rally (ohne den Leader). Wer ein leeres Gebäude nimmt, füllt nicht. „Zu spät“ heißt bei einer Garnison: Es waren keine 100.000 Truppen mehr drin. Bei einer Rally: erst nach Ablauf der Minute angekommen. Der Bereich „Kingdom Ark“ zählt nur Füllungen während eines Kampfs, deshalb ist die Zahl hier höher.' : 'Counted is every march that joins a garrison with own troops inside and every member of a rally that left (without the leader). Taking an empty building is not filling. “Too late” means for a garrison: fewer than 100,000 troops were still inside. For a rally: arrived after the minute was over. “Kingdom Ark” only counts fills during a fight, so the number here is higher.');
    };
    let statKey = '';
    let statAt = 0;
    function statsLive() { const k = S.tabStat + '|' + Math.floor(S.t / 20); if (S.myEd && S.tabStat === 'my') return; if (k === statKey) return; const a = document.activeElement; { const q = $('[data-alv-stats]').getBoundingClientRect(); if (S.play && (q.top > window.innerHeight || q.bottom < 0)) return; } if (S.full && S.play && k.split('|')[0] === statKey.split('|')[0]) return; if (S.play && (nowMs() - statAt < (S.tabStat === 'my' || S.tabStat === 'fill' ? 3500 : 1500) || (a && (a.tagName === 'SELECT' || a.matches('[data-alv-calc]')) && host.contains(a)))) return; statAt = nowMs(); keepSt(); statKey = k; }
    // Scroll-Stand der Listen beim Neuzeichnen behalten
    function keepSt() { const Q = () => [...host.querySelectorAll('[data-alv-stats] .overflow-y-auto, [data-alv-stats] .overflow-x-auto')], y = Q().map((x) => [x.scrollTop, x.scrollLeft]); stats(); Q().forEach((x, i) => { if (y[i]) { x.scrollTop = y[i][0]; x.scrollLeft = y[i][1]; } }); }
    const LIVE = ['my', 'sum', 'fill', 'end', 'bld', 'sit', 'rally', 'gat', 'en', 'as', 'tb', 'pl', 'card', 'mar', 'cmp', 'duel', 'plan'], NOTM = ['hl', 'en', 'card', 'cmp', 'plan'];   // LIVE = läuft mit der Uhr mit
    const GRP = [[de ? '⭐ Mein Überblick' : '⭐ My overview', [['my', de ? '⭐ Mein Überblick' : '⭐ My overview']]], [de ? 'Match' : 'Match', [['sum', de ? '👁 Auf einen Blick' : '👁 At a glance'], ['end', de ? '🏁 Ergebnis & Punkte' : '🏁 Result & points'], ['bld', de ? '🏛 Gebäude' : '🏛 Buildings'], ['sit', de ? '🛡 Garnisonen' : '🛡 Garrisons'], ['mid', de ? '🎯 Mitte' : '🎯 Mid'], ['rally', '🔺 Rallys'], ['fill', '🧱 Filling'], ['gat', de ? '🌾 Sammeln' : '🌾 Gathering'], ['hl', '⭐ Highlights']]],
      ['Ark-Skills', [['as', de ? '✨ Einsätze & Wirkung' : '✨ Uses & effect'], ['en', de ? '🔋 Energie & Rechner' : '🔋 Energy & calculator'], ['tb', de ? '🛡 Team-Buffs & Anubis' : '🛡 Team boosts & Anubis']]],
      [de ? 'Spieler' : 'Players', [['pl', de ? '👥 Alle Spieler' : '👥 All players'], ['card', de ? '🃏 Spieler-Karte' : '🃏 Player card'], ['mar', de ? '⏱ Märsche & AFK' : '⏱ Marches & AFK'], ['eff', de ? '🏆 Effektivität' : '🏆 Effectiveness'], ['cmp', de ? '🆚 Spieler vergleichen' : '🆚 Compare players'], ['duel', de ? '☠ Duelle & eingekesselt' : '☠ Duels & surrounded']].concat(plan ? [['plan', de ? '🧭 Plan vs. Wirklichkeit' : '🧭 Plan vs reality']] : [])],
      [de ? 'Kampf' : 'Fighting', [['rg', de ? '🔥 Wut' : '🔥 Rage'], ['hit', de ? '🎯 Flächen-Treffer' : '🎯 Area hits'], ['cmd', de ? '⚔️ Kommandanten-Paare' : '⚔️ Commander pairs'], ['best', de ? '🏅 Beste Märsche' : '🏅 Best marches'], ['dt', de ? '💥 Schadensarten' : '💥 Damage types'], ['buf', '🤝 Buffs & Debuffs']]]];
    // ---- ⭐ Mein Überblick: selbst zusammengestellte Blöcke aus allen Reitern, gespeichert im eigenen Konto und damit in jedem Replay gleich
    const MYD = [['sum:0', 'f'], ['sum:why', 'h'], ['sum:prob', 'h'], ['mid:cards', 'f'], ['sum:best', 'f'], ['bld:own', 'f']], NOSK = ['my'];
    const skOf = (q) => q.dataset.sk || String((q.querySelector('h4') || {}).textContent || '').trim().split(/\s/)[0].replace(/\uFE0F/g, '');
    // Zerlegt den Inhalt eines Reiters in Blöcke: Abschnitte mit Überschrift einzeln, alles davor ist Block „0“
    function parts(root_, k) {
      const o = [], one = (key, el, ti) => { let q = key, n = 2; while (o.some((x) => x.key === q)) q = key + n++; o.push({ key: q, ti, L: [el] }); }; let z = null;
      const go = (el) => { if (el.tagName === 'SECTION' && el.querySelector(':scope>div>h4')) one(k + ':' + skOf(el), el, el.querySelector(':scope>div>h4')); else if (el.tagName === 'DETAILS' && el.dataset.alvFo) one(k + ':' + el.dataset.alvFo, el, el.querySelector('summary')); else if (el.tagName === 'DIV' && el.children.length && [...el.children].every((x) => x.tagName === 'SECTION')) [...el.children].forEach(go); else if (el.tagName === 'DIV' && /text-\[10px\] text-slate-500 mt-1/.test(el.className)) { /* Erklärung */ } else { if (!z) { z = { key: k + ':0', ti: null, L: [] }; o.unshift(z); } z.L.push(el); } };
      [...root_.children].forEach(go); return o;
    }
    const tabN = (k) => { for (const g of GRP) for (const q of g[1]) if (q[0] === k) return q[1]; return ''; }, plainT = (el) => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('.alv-star,span.text-slate-400,span.text-slate-500').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
    const layN = () => { const l = CTX.prefs && CTX.prefs.get(); return Array.isArray(l) ? l : MYD; };
    const myOth = () => { const L_ = CTX.prefs && CTX.prefs.others && CTX.prefs.others(); return S.myU && L_ ? L_.find((x) => x.id === S.myU) || null : null; }, layV = () => { const o = myOth(); return o ? o.l || MYD : layN(); };
    let BLKS = null;   // Verzeichnis aller Blöcke (für „Block hinzufügen“ und die Suche), wird einmal gebaut
    function blocks() {
      if (BLKS) return BLKS; BLKS = []; const t0_ = T0, fo = S.fo; T0 = 0;
      for (const [, L_] of GRP) for (const [k, l] of L_) { if (NOSK.includes(k)) continue; const d = document.createElement('div'); try { d.innerHTML = TAB[k](dur); } catch (e) { continue; } for (const p of parts(d, k)) BLKS.push({ key: p.key, k, tab: l, ti: p.ti ? plainT(p.ti) : l.replace(/^\S+\s/, ''), w: [...new Set(p.L.flatMap((el) => [...el.querySelectorAll('th,.alv-kl,h4')].map(plainT)))].filter((x) => x && x.length < 60) }); }
      T0 = t0_; S.fo = fo; if (CTX.mid && MD === undefined) { const B = BLKS; BLKS = null; return B; } return BLKS;
    }
    TAB.my = (t) => {
      const oth = myOth(), L_ = layV(), ed = !!S.myEd && !oth, C = new Map(), OL = (CTX.prefs && CTX.prefs.admin && CTX.prefs.admin() && CTX.prefs.others && CTX.prefs.others()) || [], get = (k) => { if (!C.has(k)) { const d = document.createElement('div'), z = T0; if (!RNGT.includes(k)) T0 = 0; try { d.innerHTML = TAB[k] ? TAB[k](LIVE.includes(k) ? t : dur) : ''; } catch (e) { d.innerHTML = ''; } T0 = z; C.set(k, parts(d, k)); } return C.get(k); };
      const who = OL.length ? `<label class="inline-flex items-center gap-1 text-[11px] text-slate-300">👤 ${de ? 'Überblick von' : 'Overview of'} <select data-alv-myu class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1 text-xs max-w-[14rem]"><option value="">${de ? 'mir' : 'me'}</option>${OL.map((x) => `<option value="${esc(x.id)}" ${oth && oth.id === x.id ? 'selected' : ''}>${esc(x.nm)}${x.l ? '' : (de ? ' (Standard)' : ' (default)')}</option>`).join('')}</select></label>` : '';
      if (oth) { const head = `<div class="flex flex-wrap items-center gap-1.5 mb-2">${who}<span class="text-[11px] text-amber-200">👁 ${oth.l ? (de ? `So hat ${esc(oth.nm)} den Überblick eingerichtet. Nur ansehen, ändern kann das nur ${esc(oth.nm)} selbst.` : `This is how ${esc(oth.nm)} set up the overview. View only, just ${esc(oth.nm)} can change it.`) : (de ? `${esc(oth.nm)} hat noch nichts geändert und sieht den Standard-Überblick.` : `${esc(oth.nm)} has not changed anything yet and sees the default overview.`)}</span></div>`; if (!L_.length) return head + none(de ? 'Dieser Überblick ist leer.' : 'This overview is empty.'); var toolO = head; }
      const HX = CTX.prefs && CTX.prefs.hearts && CTX.prefs.admin && CTX.prefs.admin() ? CTX.prefs.hearts() : null, HL = HX && HX.all ? [...HX.all.entries()].map(([key, w]) => { const bl = blocks().find((x) => x.key === key); return bl ? { key, k: bl.k, ti: bl.ti, tab: bl.tab, w } : null; }).filter(Boolean).sort((x, y) => y.w.length - x.w.length || x.ti.localeCompare(y.ti)) : [];
      const hearts = HL.length ? `<details class="alv-fo mb-2" data-alv-fo="lkall" ${(S.fo || {}).lkall === false ? '' : 'open'}><summary>♥ ${de ? 'Was den anderen wichtig ist' : 'What matters to the others'} <span class="text-slate-500 font-normal">(${HL.length})</span></summary><div class="pt-2 grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">${HL.map((x) => `<div class="flex items-baseline gap-2"><b class="tabular-nums" style="color:#fb7185">♥ ${x.w.length}</b><span class="min-w-0"><button type="button" data-alv-st="${x.k}" class="text-left text-slate-100 hover:text-gold-300">${esc(x.ti)}</button> <span class="text-slate-500">${esc(x.tab)}</span><span class="block text-[11px] text-slate-400">${esc(x.w.join(', '))}</span></span></div>`).join('')}</div></details>` : '';
      const tool = toolO || `${hearts}<div class="flex flex-wrap items-center gap-1.5 mb-2">${who}<button type="button" data-alv-my="ed" class="alv-sb ${ed ? 'alv-sbon' : ''}">${ed ? `✓ ${de ? 'Fertig' : 'Done'}` : `✏️ ${de ? 'Bearbeiten' : 'Edit'}`}</button>${ed ? `<select data-alv-myadd class="bg-ink-950 border border-gold-500/60 rounded-lg px-2 py-1 text-xs min-w-0 max-w-full" aria-label="${de ? 'Block hinzufügen' : 'Add a block'}"><option value="">＋ ${de ? 'Block hinzufügen …' : 'Add a block …'}</option>${GRP.flatMap((g) => g[1]).filter((q) => !NOSK.includes(q[0])).map(([k, l]) => { const B = blocks().filter((b) => b.k === k && !L_.some((q) => q[0] === b.key)); return B.length ? `<optgroup label="${esc(l)}">${B.map((b) => `<option value="${esc(b.key)}">${esc(b.ti)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select><button type="button" data-alv-my="def" class="alv-sb">↺ ${de ? 'Standard' : 'Default'}</button>` : `<span class="text-[11px] text-slate-400">${de ? 'Mit ☆ neben einer Überschrift kommt jede Statistik hier rein.' : 'Use ☆ next to a heading to add any statistic here.'}</span>`}<span data-alv-mys class="text-[11px] text-emerald-300">${esc(S.myMsg || '')}</span></div>`;
      if (!L_.length) return tool + none(de ? 'Noch leer. Drück „Bearbeiten“ und wähle Blöcke aus, oder klick in den anderen Reitern auf ☆.' : 'Still empty. Press “Edit” and choose blocks, or click ☆ in the other tabs.');
      const B = (key, i, x, c, l) => `<button type="button" data-alv-my="${c}|${i}" class="alv-mb" title="${l}" aria-label="${l}">${x}</button>`;
      return tool + `<div class="alv-my">${L_.map(([key, w], i) => { const k = key.split(':')[0], p = get(k).find((q) => q.key === key), ti = p ? (p.ti ? plainT(p.ti) : tabN(k).replace(/^\S+\s/, '')) : ''; if (!p && !ed) return '';
        const html = p ? p.L.map((el) => el.outerHTML).join('') : none(de ? 'Gibt es in diesem Replay nicht.' : 'Not available in this replay.'), wh = !LIVE.includes(k) && !(t >= dur - 1 && !T0) || (T0 && !RNGT.includes(k));
        return `<div class="alv-mc ${w === 'f' ? 'alv-mf' : ''}">${ed ? `<div class="alv-eb"><b class="flex-1 truncate">${esc(ti || key)}</b>${B(key, i, '⬆', 'up', de ? 'nach oben' : 'move up')}${B(key, i, '⬇', 'dn', de ? 'nach unten' : 'move down')}${B(key, i, w === 'f' ? '◧' : '▭', 'wd', w === 'f' ? (de ? 'halbe Breite' : 'half width') : (de ? 'ganze Breite' : 'full width'))}${B(key, i, '✕', 'rm', de ? 'entfernen' : 'remove')}</div>` : ''}${p && !p.ti ? `<div class="flex justify-between items-center mb-1"><h4 class="font-semibold text-sm text-slate-100">${esc(tabN(k))}</h4></div>` : ''}${wh ? `<div class="text-[10px] text-slate-400">🏁 ${de ? 'ganzes Match' : 'whole match'}</div>` : ''}${html}${k === 'sum' ? '' : `<div class="text-right mt-1.5"><button type="button" data-alv-st="${k}" class="text-[11px] text-slate-400 hover:text-gold-300">${de ? 'mehr in' : 'more in'} ${esc(tabN(k))} ›</button></div>`}</div>`; }).join('')}</div>`;
    };
    function mySet(L_, msg) { if (!CTX.prefs) return; CTX.prefs.set(L_).then((e) => { S.myMsg = e ? '⚠️ ' + e : msg || (de ? '✓ gespeichert, gilt für jedes Replay' : '✓ saved, applies to every replay'); const q = $('[data-alv-mys]'); if (q) q.textContent = S.myMsg; clearTimeout(S.myT); S.myT = setTimeout(() => { S.myMsg = ''; const z = $('[data-alv-mys]'); if (z) z.textContent = ''; }, 2600); }); }
    function myDo(x) { if (myOth()) return; const [c, i_] = x.split('|'), i = +i_; let L_ = layN().map((q) => q.slice()); if (c === 'ed') { S.myEd = !S.myEd; keepSt(); return; } if (c === 'def') L_ = MYD.map((q) => q.slice()); else if (c === 'rm') L_.splice(i, 1); else if (c === 'wd') L_[i][1] = L_[i][1] === 'f' ? 'h' : 'f'; else { const j = c === 'up' ? i - 1 : i + 1; if (j < 0 || j >= L_.length) return; const z = L_[i]; L_[i] = L_[j]; L_[j] = z; } mySet(L_); keepSt(); }
    const myTog = (key) => { const L_ = layN().map((q) => q.slice()), i = L_.findIndex((q) => q[0] === key); if (i >= 0) L_.splice(i, 1); else L_.push([key, 'f']); mySet(L_); return i < 0; };
    // ☆ neben jede Überschrift setzen
    function stars(el, k) {
      if (!CTX.prefs || NOSK.includes(k)) return; const L_ = layN(), b = (key) => { const x = document.createElement('button'), on = L_.some((q) => q[0] === key); x.type = 'button'; x.dataset.alvStar = key; x.className = 'alv-star'; x.setAttribute('aria-pressed', String(on)); x.textContent = on ? '★' : '☆'; x.title = on ? (de ? 'aus „Mein Überblick“ entfernen' : 'remove from “My overview”') : (de ? 'in „Mein Überblick“ aufnehmen' : 'add to “My overview”'); x.setAttribute('aria-label', x.title); return x; }, hb = (key) => { const x = document.createElement('button'), [on, n, w] = CTX.prefs.heart(key); x.type = 'button'; x.dataset.alvHeart = key; x.className = 'alv-star alv-heart'; x.setAttribute('aria-pressed', String(on)); x.textContent = (on ? '♥' : '♡') + n; x.title = (on ? (de ? 'Mag ich: wieder entfernen' : 'Liked: remove again') : (de ? 'Mag ich: das ist mir wichtig' : 'Like: this matters to me')) + (w.length ? ' · ' + (de ? 'auch: ' : 'also: ') + w.join(', ') : ''); x.setAttribute('aria-label', x.title); return x; }, both = (h, key) => { h.appendChild(b(key)); if (CTX.prefs.heart) h.appendChild(hb(key)); };
      for (const p of parts(el.querySelector('.alv-body'), k)) { if (!p.ti) { const h = el.querySelector('[data-alv-tt0]'); if (h) both(h, p.key); } else if (p.ti.tagName === 'H4') both(p.ti, p.key); }
    }
    // ---- 🔎 Suche: Spieler und Statistiken. Findet auch Tippfehler und die andere Sprache.
    const KW = { sum: 'ueberblick overview gruende warum gewonnen why reasons probleme problems beste top mvp auf einen blick glance summary zusammenfassung', end: 'wendepunkte wendepunkt turning points gekippt gedreht vorsprung lead ergebnis result punkte points score endstand final arche ark besetzung occupation auszeichnungen awards mvp', bld: 'gebaeude buildings hold gehalten held verloren lost obelisk shrine altar outpost garnison garrison besitz ownership eroberung capture', mid: 'mitte mid middle engagement anti afk aktivitaet activity rage control wut kontrolle aoe todesstoss killing blow ark arche spawn puenktlich midcall truppen troops kasten box', sit: 'garnison garnisonen garrison garrisons garrison leader falscher kommandant wrong commander wer sass wo drin who sat inside leer leere gebaeude empty buildings rausgegangen left verlassen hektor david gorgo', rally: 'rally rallys rallies leader gescheitert failed erfolgreich successful warten wait', fill: 'filling fill filler gefuellt fuellen fuellung verstaerkung reinforcement garnison garrison rally zu spaet late', gat: 'sammeln gesammelt gathered gathering gather gatherer rss ressourcen resources proviant provisions wellen waves felder', hl: 'highlights favoriten favourites szenen clips', as: 'ark skills map skills ttd to the death nomarch energetic leadership desert storm dust up master strategy', en: 'energie energy rechner calculator', tb: 'team buffs boosts anubis boss allianz alliance', pl: 'alle spieler all players kills trade schwer verwundet severely wounded', card: 'player card spieler karte profil profile trend', mar: 'maersche marches pausen breaks afk tempo speed draussen out 5 4 heim home', eff: 'effektivitaet effectiveness note grade', cmp: 'vergleich compare versus vs', duel: 'duelle duels eingekesselt surrounded nemesis angstgegner opfer', plan: 'plan teleport tp lane', rg: 'wut rage skill zyklus cycle', hit: 'flaechen treffer aoe area hits', cmd: 'kommandanten commanders paare pairs', best: 'beste maersche best marches', dt: 'schaden damage arten types konter counter', buf: 'buffs debuffs helfer support' };
    const wrd = (s) => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(Boolean);
    const dist = (a, b) => { const n = a.length, m = b.length; if (Math.abs(n - m) > 2) return 9; let p = Array.from({ length: m + 1 }, (_, i) => i); for (let i = 1; i <= n; i++) { const c = [i]; for (let j = 1; j <= m; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[m]; };
    // Punktzahl eines Suchworts gegen eine Wortliste: Anfang gleich > enthalten > höchstens 1–2 Tippfehler
    const hitW = (q, W_) => { let b = 0; for (const w of W_) { const s = w === q ? 10 : w.startsWith(q) ? 8 : q.length > 3 && w.includes(q) ? 5 : q.length > 4 && q.startsWith(w) && w.length > 4 ? 4 : q.length > 3 && dist(q, w.slice(0, Math.max(q.length, Math.min(w.length, q.length + 1)))) <= (q.length > 6 ? 2 : 1) ? 3 : 0; if (s > b) b = s; } return b; };
    function findAll(q_) {
      const q = wrd(q_), n0 = norm(q_), o = []; if (!q.length && !q_.trim()) return o; const raw = q_.trim().toLowerCase();
      R.pl.forEach((p, i) => { const a = norm(p[1]), l = p[1].toLowerCase(), s = l.startsWith(raw) || (n0 && a.startsWith(n0)) ? 12 : l.includes(raw) || (n0.length > 1 && a.includes(n0)) ? 9 : 0; if (s && plTeam(i) >= 0) o.push({ s, p: i }); }); o.sort((x, y) => y.s - x.s); const pl = o.slice(0, 6);
      if (!q.length) return pl; const st = [], all = (W_) => { let z = 0; for (const x of q) { const s = hitW(x, W_); if (!s) return 0; z += s; } return z / q.length; };
      for (const [, L_] of GRP) for (const [k, l] of L_) if (!NOSK.includes(k)) { const s = Math.max(all(wrd(l)) * 1.3, all(wrd(KW[k] || '')) * 1.1); if (s) st.push({ s: s + 0.5, k, l }); }
      for (const b of blocks()) { const s = Math.max(all(wrd(b.ti)) * 1.25, ...b.w.map((x) => all(wrd(x)) * 0.95)); if (s && !/:0$/.test(b.key)) { const w = b.w.find((x) => all(wrd(x)) && !all(wrd(b.ti))); st.push({ s, k: b.k, key: b.key, l: b.ti, sub: b.tab + (w ? ' · ' + w : '') }); } else if (s) { const w = b.w.find((x) => all(wrd(x))); const e = st.find((x) => x.k === b.k && !x.key); if (e) e.s = Math.max(e.s, s); else st.push({ s, k: b.k, l: b.tab, sub: w || '' }); } }
      st.sort((x, y) => y.s - x.s); const mx = st.length ? st[0].s : 0; return pl.concat(st.filter((x) => mx < 6 || x.s > 4.2).slice(0, 9));
    }
    function findShow() {
      const i = $('[data-alv-fq]'), b = $('[data-alv-fl]'); if (!i || !b) return; const v = i.value; if (!v.trim()) { b.classList.add('hidden'); S.fR = []; return; }
      const L_ = S.fR = findAll(v); S.fI = 0; b.innerHTML = L_.length ? L_.map((x, j) => `<button type="button" role="option" data-alv-fg="${j}" class="alv-fo1" aria-selected="${!j}">${x.p != null ? `<span>👤</span><span class="min-w-0 flex-1 truncate" style="color:${col(plTeam(x.p)).l}">${esc(plName(x.p))}</span><small>${tgN(plTeam(x.p))}</small>` : `<span class="min-w-0 flex-1 truncate">${esc(x.l)}</span><small class="truncate">${esc(x.sub || (de ? 'Reiter' : 'Tab'))}</small>`}</button>`).join('') : `<div class="px-3 py-2 text-xs text-slate-400">${de ? 'Nichts gefunden. Versuch es mit einem Spielernamen oder z. B. „Filling“, „AFK“, „Trade“.' : 'Nothing found. Try a player name or e.g. “filling”, “AFK”, “trade”.'}</div>`; b.classList.remove('hidden');
    }
    function findGo(x) {
      if (!x) return; const i = $('[data-alv-fq]'); i.value = ''; $('[data-alv-fl]').classList.add('hidden'); i.blur();
      if (x.p != null) { S.pl = x.p; S.cardP = x.p; O.focus = true; saveO(); if (S.tabStat === 'my' || S.tabStat === 'card') statKey = ''; press(); draw(0); return; }
      S.tabStat = x.k; statKey = ''; stats(); const p = x.key ? parts($('.alv-body'), x.k).find((q) => q.key === x.key) : null, el = p ? p.L[0] : $('[data-alv-stats]'); if (p && el.tagName === 'DETAILS' && !el.open) el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (p) { el.classList.add('alv-fnd'); setTimeout(() => el.classList.remove('alv-fnd'), 2400); }
    }
    // Leiste über der Statistik: gewählter Spieler
    function findBar() { const b = $('[data-alv-fs1]'); if (!b) return; const p = S.pl, h = p >= 0 ? `<span class="alv-fch"><span style="color:${col(plTeam(p)).l}">👤 ${esc(plName(p))}</span><button type="button" data-alv-cardp="${p}">🃏 ${de ? 'Karte' : 'Card'}</button><button type="button" data-alv-fokus="${p}">🎯 ${de ? 'zeigen' : 'show'}</button><button type="button" data-alv-unfocus aria-label="${de ? 'Auswahl aufheben' : 'Clear selection'}">✕</button></span>` : ''; if (b._h !== h) { b._h = h; b.innerHTML = h; } }
    // ---- ✂ Zeitraum: Streifen mit zwei Griffen
    const RNGT = ['my', 'sum', 'end', 'bld', 'sit', 'rally', 'fill', 'gat', 'as', 'tb', 'pl', 'card', 'mar', 'cmp', 'duel'];
    const rgDef = () => { const e = Math.max(S.t, Math.min(dur, ph1 + 3000)); return [Math.max(0, e - 3000), e]; };
    const rgQuick = () => { const o = [['5', de ? 'letzte 5 min' : 'last 5 min', Math.max(0, S.t - 3000), Math.max(600, S.t)], ['p1', 'Phase 1', ph1, ph2 || dur]]; if (ph2) o.push(['p2', 'Phase 2', ph2, dur]); const A_ = []; let op = false; for (const e of R.ev) { if (e[1] === 'flag1' && !op) { A_.push(e[0]); op = true; } else if (e[1] === 'ark2') op = false; } A_.forEach((t, i) => o.push(['a' + i, `🏺 ${de ? 'Arche' : 'Ark'} ${i + 1}`, Math.max(0, t - 3000), Math.min(dur, t + 1800)])); return o; };
    const rgHtml = () => `<div class="alv-rg"><canvas data-alv-rgv class="w-full block" style="height:58px;touch-action:none;cursor:ew-resize" role="img" aria-label="${de ? 'Zeitraum wählen: Griffe ziehen' : 'Choose the period: drag the handles'}"></canvas><div class="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs"><label class="flex items-center gap-1">${de ? 'von' : 'from'} <input data-alv-rgi="0" value="${ck(S.rg[0])}" inputmode="numeric" class="alv-ri"></label><label class="flex items-center gap-1">${de ? 'bis' : 'to'} <input data-alv-rgi="1" value="${ck(S.rg[1])}" inputmode="numeric" class="alv-ri"></label>${rgQuick().map(([k, l]) => `<button type="button" data-alv-rgq="${k}" class="alv-sb">${l}</button>`).join('')}</div></div>`;
    function drawRg() {
      const q = cvs('[data-alv-rgv]'); if (!q || !S.rg) return; const { c, g, w, h } = q, X_ = (t) => 8 + t / dur * (w - 16), Q = R.sc, bot = h - 14, top = 4, mx = Q.length ? Math.max(1, ...Q[Q.length - 1].slice(1)) : 1; g.fillStyle = 'rgba(148,163,184,.07)'; g.fillRect(8, top, w - 16, bot - top); axisT(g, X_, top, bot, h - 6, w);
      [0, 1].forEach((i) => { g.strokeStyle = C2[i]; g.lineWidth = 1.5; g.beginPath(); Q.forEach((s, k) => { const x = X_(s[0]), y = bot - s[1 + i] / mx * (bot - top - 3); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }); const a = X_(S.rg[0]), b = X_(S.rg[1]); g.fillStyle = 'rgba(7,9,15,.62)'; g.fillRect(8, top, a - 8, bot - top); g.fillRect(b, top, w - 8 - b, bot - top); g.fillStyle = 'rgba(245,197,66,.12)'; g.fillRect(a, top, b - a, bot - top);
      for (const x of [a, b]) { g.fillStyle = '#f5c542'; g.fillRect(x - 1.5, top, 3, bot - top); rrect(g, x - 6, (top + bot) / 2 - 10, 12, 20, 4); g.fill(); g.fillStyle = '#07090f'; g.fillRect(x - 2, (top + bot) / 2 - 5, 1.2, 10); g.fillRect(x + 1, (top + bot) / 2 - 5, 1.2, 10); }
      host.querySelectorAll('[data-alv-rgi]').forEach((i) => { if (document.activeElement !== i) i.value = ck(S.rg[+i.dataset.alvRgi]); });
    }
    const rgSet = (a, b) => { a = Math.max(0, Math.min(dur - 100, Math.round(a))); b = Math.max(a + 100, Math.min(dur, Math.round(b))); S.rg = [a, b]; };
    const drawAll = () => { drawRg(); drawSrc(); drawEn(); drawGantt(); drawSit(); drawTurn(); drawSl(); drawMid(); };
    function stats() {
      if (TOLD[S.tabStat]) S.tabStat = TOLD[S.tabStat]; if (!TAB[S.tabStat]) S.tabStat = 'my';
      const k = S.tabStat, early = S.t < Math.max(ph1 + 300, R.kf.length ? R.kf[0][0] + 50 : 0), el = $('[data-alv-stats]'), rg = S.full === 2 && S.rg && RNGT.includes(k), t = rg ? S.rg[1] : S.full || early ? dur : S.t; T0 = rg ? S.rg[0] : 0; S._st = t; statKey = k + '|' + Math.floor(S.t / 20);
      let body = TAB[k](t), hint = ''; const cg = Math.max(0, GRP.findIndex((x) => x[1].some((q) => q[0] === k))), ti = (GRP[cg][1].find((q) => q[0] === k) || ['', ''])[1], live_ = LIVE.includes(k); S.grp = S.grp || {}; S.grp[cg] = k;
      body = body.replace(/<div class="text-\[10px\] text-slate-500 mt-1">([\s\S]*?)<\/div>/g, (m_, x) => { hint += (hint ? '<br>' : '') + x; return ''; });
      // Seite soll beim Wechseln stehen bleiben: der Bereich reicht immer mindestens bis zum unteren Bildrand
      const y0 = el.getBoundingClientRect().top, st0 = el.scrollTop, same = S._lk === k, ae = document.activeElement, fa = ae && el.contains(ae) && ae.tagName === 'BUTTON' ? [...ae.attributes].find((q) => q.name.startsWith('data-alv-')) : null; S._lk = k;
      el.style.minHeight = S.kino || OV ? '' : Math.max(0, Math.ceil(window.innerHeight - y0)) + 'px';
      el.innerHTML = `<div class="rounded-xl border border-ink-700 bg-ink-900/40 p-2 sm:p-3">
        <div class="alv-grpg mb-2">${GRP.map(([gn, tabs], i) => `<button type="button" data-alv-grp="${i}" data-alv-g0="${(S.grp[i] || tabs[0][0])}" aria-pressed="${i === cg}" class="alv-grp">${gn}</button>`).join('')}</div>
        <div class="alv-subs mb-2 ${GRP[cg][1].length < 2 ? 'hidden' : ''}">${GRP[cg][1].map(([q, l], i) => `<button type="button" data-alv-st="${q}" aria-pressed="${k === q}" class="alv-sub ${GRP[cg][1].length > 4 && !UI.at && i >= 3 && k !== q ? 'hidden' : ''}">${l}</button>`).join('')}${GRP[cg][1].length > 4 ? `<button type="button" data-alv-submore aria-expanded="${!!UI.at}" class="alv-submore">${UI.at ? (de ? '‹ weniger' : '‹ fewer') : `+ ${GRP[cg][1].filter(([q], i) => i >= 3 && k !== q).length} ${de ? 'mehr' : 'more'}`}</button>` : ''}</div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-ink-700 pt-2 mb-2.5"><div class="min-w-0 flex-1" style="min-width:12rem"><div data-alv-tt0 class="font-semibold text-gold-300 text-[15px] leading-tight">${ti}</div><div class="text-[11px] text-slate-400">${TDE[k] || ''}</div></div>
          ${NOTM.includes(k) ? '' : `<span title="${de ? 'Gilt nur für die Statistik, nicht für die Karte' : 'Only for the statistics, not for the map'}">${segB('data-alv-tt', [[-1, de ? 'Beide' : 'Both'], [0, `<span class="alv-dot" style="background:${COL[0].c}"></span>${tgN(0)}`], [1, `<span class="alv-dot" style="background:${COL[1].c}"></span>${tgN(1)}`]], sT())}</span>`}
          ${live_ ? `<span class="alv-seg"><button type="button" data-alv-full="0" aria-pressed="${!S.full}" class="alv-chip">⏱ ${de ? 'Bis jetzt' : 'So far'} <span class="tabular-nums opacity-80">${ck(S.t)}</span></button><button type="button" data-alv-full="1" aria-pressed="${!!S.full && !rg}" class="alv-chip">🏁 ${de ? 'Ganzes Match' : 'Whole match'}</button>${RNGT.includes(k) ? `<button type="button" data-alv-full="2" aria-pressed="${!!rg}" class="alv-chip">✂ ${de ? 'Zeitraum' : 'Period'}</button>` : ''}</span>` : `<span class="text-[11px] text-slate-400 border border-ink-700 rounded-lg px-2 py-1">🏁 ${de ? 'Ganzes Match' : 'Whole match'}</span>`}</div>
        ${rg ? rgHtml() : ''}${live_ && !S.full && early ? `<div class="text-[11px] text-amber-200 mb-2">${de ? 'Noch kein Kampf – hier steht solange das ganze Match.' : 'No fighting yet – showing the whole match until then.'}</div>` : ''}<div class="alv-body">${body}</div>${hint ? `<details class="alv-note" ${S.note ? 'open' : ''}><summary>ℹ️ ${de ? 'Was bedeutet das?' : 'What does this mean?'}</summary>${hint}</details>` : ''}</div>`;
      host.querySelectorAll('.alv-note').forEach((d) => d.addEventListener('toggle', () => { S.note = d.open; })); el.querySelectorAll('[data-alv-fo]').forEach((d) => d.addEventListener('toggle', () => { const id = d.dataset.alvFo, was = !!(S.fo || {})[id]; (S.fo = S.fo || {})[id] = d.open; if (d.open !== was) keepSt(); }));
      { const q = el.querySelector('.alv-sub[aria-pressed="true"]'), p = q && q.parentElement; if (p && p.scrollWidth > p.clientWidth) p.scrollLeft = q.offsetLeft - p.clientWidth / 2 + q.offsetWidth / 2; }
      stars(el, k); drawAll();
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
    const whS = (on) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v4"/>${on ? '<path d="M3 9 1.500 11 3 13M21 9l1.500 2L21 13" stroke-width="1.600"/>' : '<path d="M4 20 20 4"/>'}</svg>`;
    // Mausrad auf der Karte: an = zoomt die Karte, aus = scrollt die Seite (dann zoomt Strg + Mausrad)
    const whBtn = () => { const b = $('[data-alv-whl]'), x = $('[data-alv-whx]'), on = !!UI.z; if (!b) return; const l = on ? (de ? 'Mausrad zoomt die Karte. Klick: Mausrad scrollt wieder die Seite' : 'Wheel zooms the map. Click: the wheel scrolls the page again') : (de ? 'Mausrad scrollt die Seite. Klick: Mausrad zoomt die Karte' : 'Wheel scrolls the page. Click: the wheel zooms the map'); b.innerHTML = whS(on); b.title = l; b.setAttribute('aria-label', l); b.setAttribute('aria-pressed', String(on)); x.textContent = de ? `${on ? 'Mausrad' : 'Strg + Mausrad'} / zwei Finger = Zoom · Ziehen = Verschieben · Doppelklick = zurück` : `${on ? 'Wheel' : 'Ctrl + wheel'} / two fingers = zoom · drag = pan · double-click = reset`; };
    const press = () => {
      host.querySelectorAll('[data-alv-only1]').forEach((b) => b.setAttribute('aria-pressed', String(!!(O._on && O._on.k === b.dataset.alvOnly1)))); host.querySelectorAll('[data-alv-wide]').forEach((b) => b.setAttribute('aria-pressed', String(!!UI.w)));
      if (S.pl >= 0 && S.pl !== S._lp) S.cardP = S.pl; if (!OV && S._lp !== undefined && S._lp !== S.pl) { statKey = ''; setTimeout(() => { if (host.isConnected) keepSt(); }, 0); } S._lp = S.pl; if (!OV) findBar();
      host.querySelectorAll('[data-alv-o]').forEach((b) => b.setAttribute('aria-pressed', String(!!O[b.dataset.alvO])));
      host.querySelectorAll('[data-alv-set]').forEach((b) => { const [k, v] = b.dataset.alvSet.split(':'); b.setAttribute('aria-pressed', String(String(O[k]) === v)); }); host.querySelectorAll('[data-alv-dw]').forEach((b) => b.setAttribute('aria-pressed', String(!!S[b.dataset.alvDw]))); host.querySelectorAll('[data-alv-menubtn]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.menu))); host.querySelectorAll('[data-alv-edit]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.edit)));
      host.querySelectorAll('[data-alv-ln]').forEach((b) => b.setAttribute('aria-pressed', String(O.ln === b.dataset.alvLn)));
      host.querySelectorAll('[data-alv-spd]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.alvSpd === S.spd)));
      host.querySelectorAll('[data-alv-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alvCat === S.cat)));
      host.querySelectorAll('[data-alv-dir]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.dir))); host.querySelectorAll('[data-alv-voice]').forEach((b) => b.setAttribute('aria-pressed', String(!!S.voice))); cv.style.touchAction = S.view.k > 1.01 || S.kino ? 'none' : 'pan-y';
      { const n = LKEY.filter((k) => O[k]).length + (O.ln !== 'off' ? 1 : 0), q = OKEY.filter((k) => O[k]).length, an = (v) => (v ? `(${v} ${de ? 'an' : 'on'})` : de ? '(alles aus)' : '(all off)'); $('[data-alv-lcnt]').textContent = an(n); $('[data-alv-ocnt]').textContent = O.hp ? (de ? '(ausgeblendet)' : '(hidden)') : an(q); host.querySelectorAll('[data-alv-hp]').forEach((b) => { const i = b.dataset.alvHp === 'i', l = O.hp ? (de ? 'Anzeigen einblenden' : 'Show panels') : (de ? 'Anzeigen ausblenden' : 'Hide panels'); b.innerHTML = `${eyeS(!O.hp)}${i ? '' : `<span>${l}</span>`}`; b.setAttribute('aria-pressed', String(!O.hp)); if (i) { b.title = l + ' (H)'; b.setAttribute('aria-label', l); } }); const lb = $('[data-alv-lbtn]'); lb.setAttribute('aria-expanded', String(!!UI.l)); $('[data-alv-lines]').classList.toggle('hidden', !UI.l); $('.alv-fold[data-alv-menubtn]').setAttribute('aria-expanded', String(!!S.menu)); }
      $('[data-alv-play]').textContent = S.play ? '⏸ Pause' : '▶ Play'; whBtn();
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
    const pickM = (m) => { S.dir = false; S.sel = { m }; S.lastSel = '#'; swPl(m); };
    // „Nur er“ ist an und ein anderer Spieler wird angeklickt: zu ihm wechseln
    function swPl(m) { if (S.pl < 0 || !m || mine(m)) return; S.pl = m.p; press(); }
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
      { const mw = $('[data-alv-xm]'), mb = g('[data-alv-xmb]'); if (mb) { const on = mw.classList.contains('hidden'); mw.classList.toggle('hidden', !on); mb.setAttribute('aria-expanded', String(on)); return; } if (mw && !mw.classList.contains('hidden')) { mw.classList.add('hidden'); $('[data-alv-xmb]').setAttribute('aria-expanded', 'false'); } }
      if ((b = g('[data-alv-menubtn]'))) { menu(); if (S.menu && !S.kino && !b.classList.contains('alv-fold')) $('[data-alv-mslot]').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      if (g('[data-alv-lbtn],[data-alv-lbtn2]')) { UI.l = UI.l ? 0 : 1; lsSet('aoo_live_ui', UI); press(); slotM(); return; }
      if (g('[data-alv-hp]')) { togHp(); return; }
      if (g('[data-alv-whl]')) { UI.z = UI.z ? 0 : 1; lsSet('aoo_live_ui', UI); whBtn(); whHint(UI.z ? (de ? 'Mausrad zoomt jetzt die Karte' : 'The wheel now zooms the map') : (de ? 'Mausrad scrollt jetzt die Seite' : 'The wheel now scrolls the page')); return; }
      if ((b = g('[data-alv-wbtn]'))) { if (b.closest('.alv-win') && !D.open) { S.sel = null; S.lastSel = '#'; draw(0); } else D.open = !D.open; detCtl(); return; }
      if (g('[data-alv-donly]')) { D.only = !D.only; selInfo(); detCtl(); return; }
      if ((b = g('[data-alv-dv]'))) { D.v = b.dataset.alvDv; detCtl(); return; }
      if ((b = g('[data-alv-dj]'))) { const m = R.m[+b.dataset.alvDj]; if (m) { S.sel = { m }; S.lastSel = '#'; swPl(m); host.querySelectorAll('.alv-dbx').forEach((x) => { x.scrollTop = 0; }); if (live(m, S.t)) { glide(m._p[0], m._p[1]); flashAt(m._p[0], m._p[1], m); } else draw(0); detCtl(); } return; }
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
      if ((b = g('[data-alv-submore]'))) { UI.at = UI.at ? 0 : 1; if (!OV) lsSet('aoo_live_ui', UI); statKey = ''; keepSt(); return; }
      if ((b = g('[data-alv-grp]'))) { S.tabStat = b.dataset.alvG0; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-dw]'))) { drawer(b.dataset.alvDw); return; }
      if ((b = g('[data-alv-pre]'))) { delete O._on; Object.assign(O, PRE[b.dataset.alvPre].o, { hp: false }); saveO(); if (O.idle) calcIdle(); press(); fit(); draw(0); return; }
      if ((b = g('[data-alv-set]'))) { const [k, v] = b.dataset.alvSet.split(':'); O[k] = k === 'ln' || k === 'q' || k === 'empa' ? v : +v; if (k === 'empa') O.emp = true; saveO(); if (k === 'q') S.ql = 0; if (k === 'hmin' || k === 'afkm') NOTES = buildNotes(); press(); fit(); draw(0); return; }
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
      if ((b = g('[data-alv-full]'))) { S.full = +b.dataset.alvFull; if (S.full === 2 && !S.rg) S.rg = rgDef(); statKey = ''; keepSt(); return; }
      if ((b = g('[data-alv-rgq]'))) { const q = rgQuick().find((x) => x[0] === b.dataset.alvRgq); if (q) { rgSet(q[2], q[3]); keepSt(); } return; }
      if ((b = g('[data-alv-star]'))) { const on = myTog(b.dataset.alvStar); document.querySelectorAll(`[data-alv-star="${b.dataset.alvStar}"]`).forEach((x) => { x.setAttribute('aria-pressed', String(on)); x.textContent = on ? '★' : '☆'; }); hintB(b, on ? (de ? 'In „Mein Überblick“ ✓' : 'In “My overview” ✓') : (de ? 'Entfernt' : 'Removed')); return; }
      if ((b = g('[data-alv-heart]'))) { const k = b.dataset.alvHeart, was = b.getAttribute('aria-pressed') === 'true'; CTX.prefs.heartTog(k).then((e) => { if (e) hintB(b, '⚠️ ' + e); }); hintB(b, was ? (de ? 'Herz entfernt' : 'Heart removed') : (de ? '♥ Gemerkt: das ist dir wichtig' : '♥ Noted: this matters to you')); if (S.tabStat === 'my') { statKey = ''; keepSt(); } return; }
      if ((b = g('[data-alv-my]'))) { myDo(b.dataset.alvMy); return; }
      if ((b = g('[data-alv-fg]'))) { findGo((S.fR || [])[+b.dataset.alvFg]); return; }
      if ((b = g('[data-alv-ak]'))) { S.ak = +b.dataset.alvAk; keepSt(); return; }
      if ((b = g('[data-alv-gk]'))) { S.gk = +b.dataset.alvGk; keepSt(); return; }
      if ((b = g('[data-alv-rep]'))) { const tx = repTxt(); (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(() => hintB(b, de ? '✓ kopiert, jetzt in Discord einfügen' : '✓ copied, now paste it in Discord')).catch(() => DLG.prompt(de ? 'Markieren und kopieren:' : 'Select and copy:', tx, { title: de ? 'Bericht für Discord' : 'Report for Discord' })); return; }
      if ((b = g('[data-alv-post]'))) { b.disabled = true; CTX.post(repTxt()).then((e) => { b.disabled = false; hintB(b, e || (de ? '✓ in Discord gepostet' : '✓ posted to Discord')); }); return; }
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
      if ((b = g('[data-alv-st]'))) { if (b.dataset.alvStm) S.mv = b.dataset.alvStm; S.tabStat = b.dataset.alvSt; statKey = ''; stats(); return; }
      if ((b = g('[data-alv-mk]'))) { saveMark(b.dataset.alvMkk, b.dataset.alvMk); return; }
      if ((b = g('[data-alv-fokus]'))) { S.pl = +b.dataset.alvFokus; O.focus = true; saveO(); press(); draw(0); return; }
      if ((b = g('[data-alv-only]'))) { const p = +b.dataset.alvOnly; S.pl = S.pl === p ? -1 : p; if (S.pl < 0 && O.focus) { O.focus = false; saveO(); } S.lastSel = '#'; press(); draw(0); detCtl(); return; }
      if ((b = g('[data-alv-bfb]'))) { showB(+b.dataset.alvBfb); return; }
      if ((b = g('[data-alv-bfj]'))) { const [bi, tt] = b.dataset.alvBfj.split('|').map(Number); showB(bi, tt); $('.alv-mapwrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if ((b = g('[data-alv-bfl]'))) { const [bi, n] = b.dataset.alvBfl.split('|').map(Number); S.bfo = bi; S.bfl = n ? [bi, n] : null; statKey = ''; keepSt(); if (n) setTimeout(() => { const d = $('[data-alv-bfdet]'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60); return; }
      if ((b = g('[data-alv-bfc]'))) { const r = b.getBoundingClientRect(); seek(Math.max(0, Math.min(dur, (e.clientX - r.left) / r.width * dur))); return; }
      if ((b = g('[data-alv-bfo]'))) { const bi = +b.dataset.alvBfo; S.bfo = S.bfo === bi ? null : bi; S.bfl = null; statKey = ''; keepSt(); return; }
      if ((b = g('[data-alv-bufw]'))) { if (CTX.gar && CTX.gar.bset) { CTX.gar.bset(enH(+b.dataset.alvBufw), +b.dataset.alvBufv); garNew(); } return; }
      if ((b = g('[data-alv-sitall]'))) { S.sitAll = !S.sitAll; keepSt(); return; }
      if ((b = g('[data-alv-sitk]'))) { S.sitK = b.dataset.alvSitk; keepSt(); return; }
      if ((b = g('[data-alv-garh]'))) { const h = +b.dataset.alvGarh; CTX.gar.set(enH(h), !isG(h, 0)); garNew(); return; }
      if ((b = g('[data-alv-nav]'))) { navStep(+b.dataset.alvNav); return; }
      if ((b = g('[data-alv-nvs]'))) { const [p, k] = b.dataset.alvNvs.split('|').map(Number); navTo(p, k); return; }
      if ((b = g('[data-alv-bmap]'))) { const [i, t_] = b.dataset.alvBmap.split('|'); showB(+i, t_ == null ? null : +t_); return; }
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
    host.addEventListener('pointerdown', (e) => { const c = e.target.closest && e.target.closest('[data-alv-en],[data-alv-src],[data-alv-midt]'); if (!c || !c._x) return; const r = c.getBoundingClientRect(); seek(Math.max(0, (e.clientX - r.left - c._x[0]) / (c._x[1] - c._x[0]) * dur)); statKey = ''; stats(); });
    // Zeitraum ziehen: linker oder rechter Griff, dazwischen verschiebt den ganzen Bereich
    host.addEventListener('pointerdown', (e) => {
      const c = e.target.closest && e.target.closest('[data-alv-rgv]'); if (!c || !S.rg) return; e.preventDefault(); const r = c.getBoundingClientRect(), T_ = (x) => (x - r.left - 8) / (r.width - 16) * dur, t = T_(e.clientX), [a, b] = S.rg, px = dur / (r.width - 16), m = Math.abs(t - a) <= 14 * px && Math.abs(t - a) <= Math.abs(t - b) ? 'a' : Math.abs(t - b) <= 14 * px ? 'b' : t > a && t < b ? 'm' : 'n'; let s = t;
      const mv = (q) => { const x = Math.max(0, Math.min(dur, T_(q.clientX))); if (m === 'a') rgSet(Math.min(x, S.rg[1] - 100), S.rg[1]); else if (m === 'b') rgSet(S.rg[0], Math.max(x, S.rg[0] + 100)); else if (m === 'm') { const d = Math.max(-a, Math.min(dur - b, x - t)); rgSet(a + d, b + d); } else rgSet(Math.min(s, x), Math.max(s, x)); drawRg(); }, up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); keepSt(); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
    { const i = $('[data-alv-fq]'), l = $('[data-alv-fl]'); if (i) { i.addEventListener('focus', () => { if (i.value) findShow(); }); i.addEventListener('blur', () => setTimeout(() => l.classList.add('hidden'), 180)); i.addEventListener('keydown', (e) => { e.stopPropagation(); const R_ = S.fR || []; if (e.key === 'Escape') { i.value = ''; findShow(); i.blur(); } else if (e.key === 'Enter') { e.preventDefault(); findGo(R_[S.fI || 0]); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!R_.length) return; S.fI = ((S.fI || 0) + (e.key === 'ArrowDown' ? 1 : -1) + R_.length) % R_.length; l.querySelectorAll('[data-alv-fg]').forEach((x, j) => { x.setAttribute('aria-selected', String(j === S.fI)); if (j === S.fI) x.scrollIntoView({ block: 'nearest' }); }); } }); } }
    const hintB = (b, tx) => { const r = b.getBoundingClientRect(); ctip.textContent = tx; ctip.classList.remove('hidden'); ctip.style.left = Math.max(4, Math.min(window.innerWidth - 250, r.left)) + 'px'; ctip.style.top = Math.max(4, r.top - 34) + 'px'; clearTimeout(S.hbT); S.hbT = setTimeout(() => ctip.classList.add('hidden'), 2200); };
    host.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('[data-alv-slc]'); if (!c) return; const r = c.getBoundingClientRect(); clickSl(c, e.clientX - r.left, e.clientY - r.top); });
    // Gebäude-Diagramme: Klick auf den Namen zeigt das Gebäude auf der Karte, Klick in den Balken springt zusätzlich zu dieser Minute
    host.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('[data-alv-gantt],[data-alv-sit]'); if (!c || !c._at) return; const r = c.getBoundingClientRect(), z = c._at(e.clientX - r.left, e.clientY - r.top); if (!z) return; ctOff(); if (z.bi != null) showB(z.bi, z.t); else if (z.t != null) seek(z.t); });
    host.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('[data-alv-turn]'); if (!c || !c._hit) return; const r = c.getBoundingClientRect(), px = e.clientX - r.left, p = c._hit(px, e.clientY - r.top); ctOff(); if (p) goTo(Math.max(0, p.t - 100), null); else if (px >= 46) seek(c._t(px)); });
    host.addEventListener('change', (e) => { if (e.target.matches('[data-alv-sos]')) { const [k, d] = e.target.value.split('|'); (S.ts = S.ts || {})[e.target.dataset.alvSos] = [k, +d]; keepSt(); return; }
      if (e.target.matches('[data-alv-myu]')) { S.myU = e.target.value || ''; S.myEd = false; statKey = ''; keepSt(); return; }
      if (e.target.matches('[data-alv-myadd]')) { if (e.target.value) { mySet(layN().map((q) => q.slice()).concat([[e.target.value, 'f']])); keepSt(); } return; }
      if (e.target.matches('[data-alv-rgi]')) { const q = /^(\d{1,2}):(\d{2})$/.exec(e.target.value.trim()); if (q) { const t = clockEnd - (+q[1] * 60 + +q[2]) * 10, i = +e.target.dataset.alvRgi; if (i) rgSet(Math.min(S.rg[0], t - 100), t); else rgSet(t, Math.max(S.rg[1], t + 100)); } keepSt(); return; }
      if (e.target.matches('[data-alv-sitf]')) { S['sit' + e.target.dataset.alvSitf] = +e.target.value; keepSt(); return; }
      if (e.target.matches('[data-alv-cards]')) { S.cardP = +e.target.value; statKey = ''; stats(); return; }
      if (e.target.matches('[data-alv-dk]')) { D[S.kino ? 'f' : 'k'] = e.target.value; detCtl(); return; }
      if (e.target.matches('[data-alv-cmp]')) { S[e.target.dataset.alvCmp] = +e.target.value; statKey = ''; stats(); return; }
      if (e.target.matches('[data-alv-team]')) { S.team = +e.target.value; S.pl = -1; press(); draw(0); }
      if (e.target.matches('[data-alv-pl]')) { S.pl = +e.target.value; if (S.pl < 0) O.focus = false; saveO(); press(); draw(0); }
    });
    host.addEventListener('input', (e) => { if (e.target.matches('[data-alv-fq]')) { findShow(); return; } if (e.target.matches('[data-alv-calc]')) { S.calcOwn = true; S.calc[e.target.dataset.alvCalc] = Math.max(0, +e.target.value || 0); $('[data-alv-calcout]').innerHTML = calcOut(); return; } if (e.target.matches('[data-alv-rng]')) seek(+e.target.value); });
    host.addEventListener('keydown', (e) => {
      if (e.target.closest('.ui-fade') || e.target.matches('textarea,input:not([type=range])') || (e.target.matches('input,select') && e.key !== ' ')) return;
      if (e.key === 'Escape') { if (S.edit) { editMode(false); return; } if (S.menu) { menu(false); return; } if (S.kino) { endFilm(); kino(false); return; } S.pl = -1; S.sel = null; S.follow = null; O.focus = false; saveO(); $('[data-alv-pop]').classList.add('hidden'); S.lastSel = '#'; press(); draw(0); return; }
      if (e.target === cv && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '0'].includes(e.key)) { e.preventDefault(); S.go = null; const r = cv.getBoundingClientRect(); if (e.key === '+' || e.key === '=') zoomAt(r.width / 2, r.height / 2, S.view.k * 1.3); else if (e.key === '-') zoomAt(r.width / 2, r.height / 2, S.view.k / 1.3); else if (e.key === '0') zoomAt(r.width / 2, r.height / 2, 1); else { const d = 60; S.view.x += e.key === 'ArrowLeft' ? d : e.key === 'ArrowRight' ? -d : 0; S.view.y += e.key === 'ArrowUp' ? d : e.key === 'ArrowDown' ? -d : 0; fitView(); } draw(0); return; }
      if (e.key === ' ') { e.preventDefault(); if (S.t >= dur) S.t = 0; S.play = !S.play; S.lastT = null; press(); kick(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(S.t + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 100 : 10)); }
      else if (e.key === '+' || e.key === '=') { const L_ = [0.5, 1, 2, 4, 8, 16]; S.spd = L_[Math.min(5, L_.indexOf(S.spd) + 1)]; press(); }
      else if (e.key === '-') { const L_ = [0.5, 1, 2, 4, 8, 16]; S.spd = L_[Math.max(0, L_.indexOf(S.spd) - 1)]; press(); }
      else if (e.key === 'k' || e.key === 'K') $('[data-alv-kino]').click(); else if (e.key === 'r' || e.key === 'R') toggleDir();
      else if (e.key === 'n' || e.key === 'N') jumpHL(1); else if (e.key === 'h' || e.key === 'H') togHp();
      else if (e.key === 'b' || e.key === 'B') jumpHL(-1);
      else if (e.key === 'f' || e.key === 'F') { if (S.kino) endFilm(); kino(!S.kino); wake(); } else if (e.key === 'o' || e.key === 'O') menu(); else if ((e.key === 'd' || e.key === 'D') && S.kino) { D.open = !D.open; detCtl(); }
    });
    { const tp = document.createElement('div'); tp.className = 'alv-bftip hidden'; host.appendChild(tp); let hx = null;
      const off = () => { tp.classList.add('hidden'); if (hx) { hx.remove(); hx = null; } }, put = (e, html) => { tp.innerHTML = html; tp.classList.remove('hidden'); const w = tp.offsetWidth, h = tp.offsetHeight; tp.style.left = Math.max(4, Math.min(window.innerWidth - w - 6, e.clientX + 14)) + 'px'; tp.style.top = (e.clientY + 18 + h > window.innerHeight ? Math.max(4, e.clientY - h - 12) : e.clientY + 18) + 'px'; };
      const mem = (M, c) => `<table>${M.map((x, i) => `<tr><td><b style="color:${i === c ? '#4ade80' : '#fff'}">${esc(plName(x[0]))}${i === c ? ' 👑' : ''}</b></td><td>${prN([x[1], x[2]])}${isG(x[1], x[2]) ? ' <span style="color:#4ade80">✓</span>' : ''}</td><td style="text-align:right;padding-right:0">${fmtS(x[3] || 0)}</td></tr>`).join('')}</table>`;
      host.addEventListener('pointermove', (e) => { const t = e.target.closest ? e.target : null; if (!t) return; const gs = t.closest('[data-alv-bfg]'), ch = !gs && t.closest('[data-alv-bfc]');
        if (gs) { const [bi, i] = gs.dataset.alvBfg.split('|').map(Number), s = (sitAll()[bi] || [])[i]; if (!s) { off(); return; } if (hx) { hx.remove(); hx = null; } const M = s.M1 && s.M1.length === s.M.length ? s.M1 : s.M; put(e, `<div style="color:#8492a6;margin-bottom:3px">${ck(s.f)} – ${ck(s.e)} · ${mmss((s.e - s.f) / 10)} · ${fmtS(M.reduce((z, x) => z + (x[3] || 0), 0))} ${de ? 'drin' : 'inside'}${s.z === 'r' ? ` · <span style="color:#f87171">${de ? 'falscher Kommandant führt' : 'wrong commander leads'}</span>` : s.z === 'y' ? ` · <span style="color:#fde047">${de ? 'Leader drin, führt aber nicht' : 'leader inside, not leading'}</span>` : s.z === 'u' ? ` · ${de ? 'Leader unbekannt' : 'leader unknown'}` : ''}</div>${mem(M, s.c)}`); return; }
        if (ch) { const bi = +ch.dataset.alvBfc, a = bfSide(bi), r = ch.getBoundingClientRect(), tt = Math.max(0, Math.min(dur, (e.clientX - r.left) / r.width * dur)), G = R.gd[bi] || []; let k = -1; for (let i = 0; i < G.length; i++) { if (G[i][0] <= tt) k = i; else break; } const M = (k < 0 ? [] : G[k][1]).filter((x) => plTeam(x[0]) === a), s = (sitAll()[bi] || []).find((q) => q.a === a && q.f <= tt && tt < q.e), c = s && s.c >= 0 && s.M[s.c] ? M.findIndex((x) => x[0] === s.M[s.c][0] && x[1] === s.M[s.c][1]) : -1;
          const dt_ = dur * 7 / Math.max(1, r.width), EV_ = []; for (const q of stays()) { if (q.bi !== bi || q.a !== a || q.d < 20) continue; if (Math.abs(q.f - tt) <= dt_) EV_.push([q.f, 1, q.pn, q.n0]); if (q.w[0] !== 'end' && Math.abs(q.e - tt) <= dt_) EV_.push([q.e, 0, q.pn, Math.max(q.n1, 0)]); } EV_.sort((x, y) => x[0] - y[0]);
          let ry = 0, si = 0, nr = 0, ns = 0; for (const x of bfAtk()[bi] || []) { const m = R.m[x[0]]; if (m.a === a || x[1] > tt || x[2] < tt) continue; const v = trAt(m.tr, tt) || 0; if (m.mem) { ry += v; nr++; } else { si += v; ns++; } }
          if (!hx || hx.parentNode !== ch) { if (hx) hx.remove(); hx = document.createElement('i'); hx.className = 'alv-bfhx'; ch.appendChild(hx); } hx.style.left = ((e.clientX - r.left) / r.width * 100) + '%';
          put(e, `<div style="margin-bottom:3px"><b style="color:#fff">${ck(tt)} · ${fmtS(M.reduce((z, x) => z + (x[3] || 0), 0))} ${de ? 'Truppen drin' : 'troops inside'}</b></div>${M.length ? mem(M, c) : `<div>${de ? 'niemand drin' : 'nobody inside'}</div>`}${EV_.length ? `<div style="margin-top:4px;border-top:1px solid #334155;padding-top:3px">${EV_.slice(0, 6).map((x) => `<div style="color:${x[1] ? '#4ade80' : '#f87171'}">${ck(x[0])} <b>${x[1] ? '+' : '−'} ${esc(x[2])}</b> ${x[1] ? (de ? 'rein' : 'joined') : (de ? 'raus' : 'left')} ${x[1] ? '+' : '−'}${fmtS(x[3])}</div>`).join('')}</div>` : ''}<div style="margin-top:3px;color:${ry + si ? '#c084fc' : '#8492a6'}">${ry + si ? `${de ? 'Angreifer' : 'attacking'}: ${nr ? `🔺 Rally ${fmtS(ry)}` : ''}${nr && ns ? ' + ' : ''}${ns ? `${ns >= 3 ? '🐝 ' : ''}${ns} ${de ? 'einzeln' : 'single'} ${fmtS(si)}` : ''}` : (de ? 'kein Angriff' : 'no attack')}</div><div style="color:#8492a6">${de ? 'Klick springt zu dieser Zeit' : 'click jumps to this time'}</div>`); return; }
        if (!tp.classList.contains('hidden') || hx) off(); });
      host.addEventListener('pointerleave', off); }
    // Karte: Klick, Ziehen, Zoom, Infos beim Drüberfahren
    function hitAt(px, py) {
      const t = S.t; let best = null, bd = 12;
      for (let pi = 0; pi < R.pl.length; pi++) { const c = cityAt(pi, t); if (!c) continue; const d = Math.hypot(X(c[0]) - px, Y(c[1]) - py); if (d < 9 && d < bd) { bd = d; best = { city: pi }; } }
      for (const r of rallyNow(t)) { if (!isOn(r[3], r[2]) || (r[1] >= 0 && t >= r[1])) continue; const c = cityAt(r[2], t) || [r[10], r[11]], d = Math.hypot(X(c[0]) - px, Y(c[1]) - py); if (d < 19 && d < Math.max(bd, 19)) { bd = d; best = { ry: R.ry.indexOf(r) }; } }
      if (O.mar) for (const m of S._alive || []) { if (!m._p) continue; const on = isOnM(m); if (!on && S.pl < 0) continue; const d = Math.hypot(X(m._p[0]) - px, Y(m._p[1]) - py) + (on ? 0 : 4); if (d < bd) { bd = d; best = { m }; } }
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
      S.sel = h && !same && !(h.r != null) && !(h.rs != null) ? h : null; S.lastSel = '#'; if (S.sel && S.sel.m) swPl(S.sel.m); if (same && S.follow && S.follow !== 'ark') { S.follow = null; press(); }
      draw(0); detCtl();
    });
    // Mausrad: scrollt die Seite; mit Strg, mit dem Mausrad-Knopf (UI.z) oder im Vollbild zoomt es die Karte
    const whHint = (tx) => { if (!tx) { if (S.whN >= 2 || nowMs() - (S.whA || 0) < 6000) return; S.whN = (S.whN || 0) + 1; S.whA = nowMs(); } let q = $('[data-alv-wh]'); if (!q) { q = document.createElement('div'); q.dataset.alvWh = ''; q.className = 'alv-whi'; $('.alv-mapwrap').appendChild(q); } q.textContent = tx || (de ? 'Strg + Mausrad zoomt die Karte (oder 🖱 rechts einschalten)' : 'Ctrl + mouse wheel zooms the map (or switch on 🖱 on the right)'); q.classList.add('on'); clearTimeout(S.whT); S.whT = setTimeout(() => q.classList.remove('on'), 1700); };
    cv.addEventListener('wheel', (e) => {
      if (!S.kino && !UI.z && !e.ctrlKey && !e.metaKey && !(S.edit && panAt(e.clientX - cv.getBoundingClientRect().left, e.clientY - cv.getBoundingClientRect().top))) { whHint(); return; }
      e.preventDefault(); S.go = null; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (S.edit) { const q = panAt(px, py); if (q) { const p = q[0], s0 = (POS()[p.id] || [0, 0, 1])[2] || 1, s = Math.max(0.5, Math.min(2.5, s0 * (e.deltaY < 0 ? 1.08 : 1 / 1.08))), f = s / s0; setPos(p.id, p.x, p.y, s, p.w * f, p.h * f); saveO(); draw(0); return; } }
      if (S.dir) { S.dir = false; press(); } zoomAt(px, py, S.view.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); draw(0);
    }, { passive: false });
    cv.addEventListener('dblclick', () => { S.follow = null; S.dir = false; press(); S.view = { k: 1, x: 0, y: 0 }; fit(); draw(0); });
    // Zeitleiste: Klick auf Marke springt dorthin, sonst an die Stelle; Info beim Drüberfahren
    const tip2 = $('[data-alv-tip2]');
    const markAt = (px, py) => { let best = null, bd = 9; for (const m of TMK.concat(MARKS)) { if (m._x == null) continue; const d = Math.hypot(m._x - px, m._y - py); if (d < bd) { bd = d; best = m; } } return best; };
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
    return { id: CTX.id || '', sec: () => Math.round(S.t / 10), clock: () => mmss((clockEnd - S.t) / 10), secOf: (c) => { const q = /^(\d{1,2}):(\d{2})$/.exec(c); return q ? Math.round(clockEnd / 10) - (+q[1] * 60 + +q[2]) : null; }, title: () => `${(R.al[0] || {}).tag || '?'} vs ${(R.al[1] || {}).tag || '?'}`, glideTo: (x, y) => glide(x, y), center: () => [Math.round(WX_(cxM())), Math.round(WY_(chh / 2))], el: host, stop: () => { S._dead = true; if (S.off) S.off(); if (S.film) S.film = null; stopRec(); hush(); S.play = false; if (S.kino) kino(false); press(); }, cmp: cmpVals, roles: garNew, focusPlayer: (n) => { const i = /^\d{5,}$/.test(n) && R.pl.some((p) => String(p[0]) === String(n)) ? R.pl.findIndex((p) => String(p[0]) === String(n)) : nameIdx.has(n) ? nameIdx.get(n) : R.pl.findIndex((p) => norm(p[1]) && norm(p[1]) === norm(n)); if (i < 0) return false; S.pl = i; S.cardP = i; O.focus = true; S.tabStat = 'card'; statKey = ''; press(); stats(); draw(0); return true; }, refresh: () => { if (S.tabStat === 'my' && !S.myEd) { statKey = ''; keepSt(); } }, report: () => repTxt(), redraw: () => { fit(); draw(0); }, seekSec: (s) => { seek(Math.max(0, Math.min(dur, s * 10))); }, setMarks: (m) => { S.marks = Object.assign({ tp: {} }, m || {}); ticker(true); draw(0); } };
  }

  // ======================================================================
  //  Liste + Viewer in der AoO-Seite
  // ======================================================================
  let P = null;   // dauerhafter Bereich (bleibt erhalten, wenn die AoO-Seite neu zeichnet)
  function panel(ph, ctx) {
    if (!ph) return;
    if (!P) { P = { host: document.createElement('div'), kd: null, list: null, err: '', busy: '', view: null, open: '', pending: null }; P.host.className = 'space-y-3'; P.host.addEventListener('click', onClick); P.host.addEventListener('change', onChange);
      P.host.addEventListener('input', (e) => { if (!e.target.matches('[data-alp-fq]')) return; P.fq = e.target.value; clearTimeout(P.fqT); P.fqT = setTimeout(() => { const q = P.host.querySelector('[data-alp-fq]'), y = q && q.getBoundingClientRect().top, p = q && q.selectionStart, on = document.activeElement === q; paint(); const z = P.host.querySelector('[data-alp-fq]'); if (z && on) { z.focus({ preventScroll: true }); try { z.setSelectionRange(p, p); } catch (x) { /* egal */ } window.scrollBy(0, z.getBoundingClientRect().top - y); } }, 220); });
      P.host.addEventListener('dragover', (e) => { if (!P.ctx.lead || P.open || !e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return; e.preventDefault(); P.host.classList.add('alv-dg'); }); P.host.addEventListener('dragleave', (e) => { if (!P.host.contains(e.relatedTarget)) P.host.classList.remove('alv-dg'); });
      P.host.addEventListener('drop', async (e) => { P.host.classList.remove('alv-dg'); if (!P.ctx.lead || P.open || !P.ctx.drop) return; e.preventDefault(); e.stopPropagation(); const F_ = await P.ctx.drop(e.dataTransfer), G = {}; F_.filter((x) => /_\d+_d$/.test(x.name)).forEach((x) => { const id = midOfFile(x.name); (G[id] = G[id] || []).push(x); }); const ids = Object.keys(G); if (!ids.length) { P.err = L('Keine Replay-Dateien (*_d) gefunden.', 'No replay files (*_d) found.'); paint(); return; } P.dir = { nm: '', list: ids.map((id) => ({ id, F: G[id], at: Math.max(...G[id].map((x) => x.lastModified || 0)) })).sort((a, b) => b.at - a.at) }; if (ids.length === 1) readIn(ids); else paint(); }); P.host.addEventListener('toggle', (e) => { const k = e.target.dataset && e.target.dataset.alpSec; if (k) { P.sec = P.sec || {}; P.sec[k] = e.target.open; } }, true); }
    P.ctx = ctx; if (ctx.db) { myLoad(); myOthers(); } { const k = (ctx.gar && ctx.gar.key) || ''; if (P.garK != null && P.garK !== k && P.view && P.view.roles) { const v = P.view; setTimeout(() => { if (P.view === v) v.roles(); }, 0); } P.garK = k; }
    if (ctx.open) { P.pending = ctx.open; ctx.open = null; }
    ph.replaceWith(P.host); autoDir(); if (P.pending && P.pending.dir) { P.pending = null; if (P.open) { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; } setTimeout(() => openDir(), 0); }
    if (P.kd !== String(ctx.kd)) { P.kd = String(ctx.kd); P.list = null; if (P.view && P.view.stop) P.view.stop(); P.view = null; P.open = ''; loadList(); }
    else if (P.pending && P.list) tryPending();
    paint();
  }
  async function loadList() {
    const sb = P.ctx.db; P.err = ''; P.list = null; paint();
    if (!sb) { P.err = L('Nicht angemeldet.', 'Not signed in.'); paint(); return; }
    const q = await sb.from(TABLE).select('*').eq('kingdom', +P.kd).order('played_at', { ascending: false });
    if (q.error) P.err = storeErr(q.error); else P.list = q.data || [];
    paint(); tryPending(); autoFill();
  }
  function tryPending() {
    const pd = P.pending; if (!pd || !P.list) return; P.pending = null;
    const r = P.list.find((x) => x.id === pd.id || String(x.match_id) === String(pd.mid || pd.id));
    if (r) openReplay(r.id, pd.t, pd.pl); else { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; P.busy = ''; P.err = (P.ctx.lead ? L('Für dieses Match gibt es noch kein Replay. Lies es oben über „📂 Matches“ ein.', 'There is no replay for this match yet. Read it above with “📂 Matches”.') : L('Für dieses Match gibt es noch kein Replay – der Ark-Leader muss es hochladen.', 'There is no replay for this match yet – the Ark leader has to upload it.')); paint(); }
  }
  // ---- was der Viewer von außen braucht: Werte der Mitte, frühere Matches eines Spielers, eigener Überblick, Discord
  const histOf = (r) => (gid, nm) => (P.list || []).filter((x) => x.id !== r.id && x.meta && new Date(x.played_at) < new Date(r.played_at)).slice(0, 12).map((x) => ({ at: x.played_at, fp: (x.meta.fp || []).find((q) => (q[8] ? q[8] === gid : q[0] === nm)), fx: (x.meta.fx || []).find((q) => q[0] === gid), mo: x.meta.mv >= MVO ? (x.meta.mo || []).find((q) => q[0] === gid) : null })).filter((x) => x.fp || x.fx || x.mo).slice(0, 5);
  const trnd = (v, o, bt) => { if (v == null || o == null || !(o > 0) || !Number.isFinite(v)) return ''; const d = v / o - 1; if (Math.abs(d) < 0.05) return `<span class="text-slate-500" title="${L('etwa gleich wie zuletzt', 'about the same as before')}">＝</span>`; const up = d > 0; return `<span class="${(bt < 0) === up ? 'text-emerald-300' : 'text-red-300'}" style="font-size:.85em" title="${L('letztes Match gegen den Schnitt davor', 'latest match vs the average before')}">${up ? '▲' : '▼'} ${Math.min(999, Math.round(Math.abs(d) * 100))} %</span>`; };
  // Eigener Überblick: im Konto (Tabelle aoo_prefs, Schlüssel rp) und als Kopie im Browser
  let MYL, MYP = null; const MYK = 'aoo_rp_my';
  // ♥ Herzen: jeder markiert, was ihm wichtig ist (aoo_prefs, Schlüssel lk). Wer was mag, sieht nur der Admin.
  let MYLK = [], LKALL = null; const LKK = 'aoo_rp_lk'; try { const l = JSON.parse(localStorage.getItem(LKK) || 'null'); if (Array.isArray(l)) MYLK = l; } catch (e) { /* egal */ }
  const heartTx = (key) => { const on = MYLK.includes(key), w = LKALL ? LKALL.get(key) || [] : [], n = w.length + (on ? 1 : 0); return [on, LKALL && n ? ` ${n}` : '', w]; };
  function heartSync() { document.querySelectorAll('[data-alv-heart]').forEach((x) => { const [on, n, w] = heartTx(x.dataset.alvHeart); x.setAttribute('aria-pressed', String(on)); x.textContent = (on ? '♥' : '♡') + n; x.title = (on ? L('Mag ich: wieder entfernen', 'Liked: remove again') : L('Mag ich: das ist mir wichtig', 'Like: this matters to me')) + (w.length ? ' · ' + L('auch: ', 'also: ') + w.join(', ') : ''); x.setAttribute('aria-label', x.title); }); }
  async function heartTog(key) { const i = MYLK.indexOf(key); if (i >= 0) MYLK.splice(i, 1); else MYLK.push(key); P.lkSt = true; try { localStorage.setItem(LKK, JSON.stringify(MYLK)); } catch (e) { /* egal */ } heartSync();
    try { const sb = P.ctx.db, u = (await sb.auth.getUser()).data.user.id, q0 = await sb.from('aoo_prefs').select('data').eq('user_id', u).maybeSingle(); if (q0.error) throw q0.error; const q = await sb.from('aoo_prefs').upsert({ user_id: u, data: Object.assign({}, (q0.data && q0.data.data) || {}, { lk: MYLK }) }); if (q.error) throw q.error; return null; } catch (e) { return L('nur in diesem Browser gespeichert', 'only saved in this browser'); } }
  function myLoad() {
    if (MYP) return MYP; try { const l = JSON.parse(localStorage.getItem(MYK) || 'null'); if (Array.isArray(l)) MYL = l; } catch (e) { /* egal */ }
    return (MYP = (async () => { try { const sb = P.ctx.db, u = (await sb.auth.getUser()).data.user.id, q = await sb.from('aoo_prefs').select('data').eq('user_id', u).maybeSingle(); const lk = q.data && q.data.data && q.data.data.lk; if (Array.isArray(lk) && !P.lkSt) { MYLK = lk; try { localStorage.setItem(LKK, JSON.stringify(lk)); } catch (e) { /* egal */ } heartSync(); } const l = q.data && q.data.data && q.data.data.rp; if (Array.isArray(l) && !P.mySt) { const old = JSON.stringify(MYL); MYL = l; try { localStorage.setItem(MYK, JSON.stringify(l)); } catch (e) { /* egal */ } if (old !== JSON.stringify(l) && P.view && P.view.refresh) P.view.refresh(); } } catch (e) { /* dann nur im Browser */ } })());
  }
  // Überblicke der anderen Nutzer: nur der Admin darf sie lesen (Regel „aoo_prefs admin liest“), nur zum Ansehen
  let MYO = null, MYOP = null;
  function myOthers() {
    if (MYOP || !P.ctx.admin || !P.ctx.db) return MYOP;
    return (MYOP = (async () => { try { const sb = P.ctx.db, u = (await sb.auth.getUser()).data.user.id, q = await sb.from('aoo_prefs').select('user_id,data'); if (q.error) throw q.error;
      const A_ = (q.data || []).filter((r) => r.user_id !== u && r.data), ids = A_.map((r) => r.user_id); let N = []; if (ids.length) { try { const n = await sb.rpc('admin_users'); N = (n.data || []).map((x) => ({ id: x.user_id, username: x.username })); } catch (e) { /* dann ohne Namen */ } if (!N.length) { const n = await sb.from('profiles').select('id,username').in('id', ids); N = n.data || []; } }
      const nm = (r) => ((N.find((x) => x.id === r.user_id) || {}).username || '').trim() || r.user_id.slice(0, 8), LK = new Map(); for (const r of A_) for (const k of (Array.isArray(r.data.lk) ? r.data.lk : [])) { if (typeof k !== 'string') continue; const w = LK.get(k) || []; w.push(nm(r)); LK.set(k, w); }
      MYO = A_.map((r) => ({ id: r.user_id, nm: nm(r), l: Array.isArray(r.data.rp) ? r.data.rp : null })).sort((a, b) => (a.l ? 0 : 1) - (b.l ? 0 : 1) || a.nm.localeCompare(b.nm)); LKALL = LK; heartSync(); if (P.view && P.view.refresh) P.view.refresh(); } catch (e) { MYO = []; } })());
  }
  const PREFS = { others: () => MYO, admin: () => !!P.ctx.admin, heart: heartTx, heartTog, hearts: () => ({ mine: MYLK, all: LKALL }), get: () => MYL, set: async (l) => { MYL = l; P.mySt = true; try { localStorage.setItem(MYK, JSON.stringify(l)); } catch (e) { /* egal */ } const n = P.myN = (P.myN || 0) + 1; await new Promise((z) => setTimeout(z, 500)); if (n !== P.myN) return null; try { const sb = P.ctx.db, u = (await sb.auth.getUser()).data.user.id, q0 = await sb.from('aoo_prefs').select('data').eq('user_id', u).maybeSingle(); if (q0.error) throw q0.error; const q = await sb.from('aoo_prefs').upsert({ user_id: u, data: Object.assign({}, (q0.data && q0.data.data) || {}, { rp: MYL }) }); if (q.error) throw q.error; return null; } catch (e) { return L('nur in diesem Browser gespeichert: ', 'only saved in this browser: ') + ((e && e.message) || e); } } };
  // Bericht in den Discord-Kanal des Kingdoms (api/discord.js); auto = nur, wenn dieses Match dort noch nicht steht
  async function dcPost(r, text, auto) {
    try { const s = await P.ctx.db.auth.getSession(), tk = s && s.data && s.data.session && s.data.session.access_token; if (!tk) return L('⚠️ nicht angemeldet', '⚠️ not signed in');
      const q = await fetch('/api/discord?action=post', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ kingdom: +P.kd, match_id: String(r.match_id), text, auto: !!auto }) }); const j = await q.json().catch(() => ({})); if (q.ok && !j.error) return j.skipped ? 'skip' : null; return '⚠️ ' + (j.error || (q.status === 404 ? L('Der Discord-Bot ist noch nicht eingerichtet.', 'The Discord bot is not set up yet.') : 'HTTP ' + q.status)); } catch (e) { return '⚠️ ' + ((e && e.message) || e); }
  }
  const ctxOf = (r) => ({ gar: { is: (a, b) => !!(P.ctx.gar && P.ctx.gar.is(a, b)), can: () => !!(P.ctx.gar && P.ctx.gar.can), set: (n, on) => P.ctx.gar.set(n, on), bw: (n) => (P.ctx.gar && P.ctx.gar.bw ? P.ctx.gar.bw(n) : 1), bset: (n, v) => P.ctx.gar.bset(n, v) }, mid: P.ctx.mid ? () => P.ctx.mid(r.match_id) : null, hist: histOf(r), prefs: PREFS, post: P.ctx.lead ? (tx) => dcPost(r, tx, false) : null });
  async function openReplay(id, tSec, plName_) {
    const r = (P.list || []).find((x) => x.id === id); if (!r) return;
    if (P.view && P.view.stop) P.view.stop();
    P.open = id; P.err = ''; P.busy = L('⏳ Replay wird geladen …', '⏳ Loading replay …'); P.view = null; paint();
    try {
      const bl = await getBlob(P.ctx.db, P.kd, r);
      if (P.open !== id) return;   // inzwischen zurück oder ein anderes Replay geöffnet
      const data = await gunzip(bl); if (P.open !== id) return;
      if (!data || !(data.v >= 1)) throw new Error(L('Dieses Replay ist in einem unbekannten Format – bitte neu hochladen.', 'Unknown replay format – please upload it again.'));
      const sb = P.ctx.db;
      P.view = viewer(data, { ...ctxOf(r), id: r.id, kd: P.kd, plan: P.ctx.plan || null, box: P.ctx.box || null, marks: r.marks || {}, canMark: !!P.ctx.lead,
        saveMarks: async (m) => { const q = await sb.from(TABLE).update({ marks: m }).eq('id', r.id); if (q.error) return storeErr(q.error); r.marks = m; return null; } });
      if (P.ctx.lead && data.fin && !(r.meta && r.meta.fp && 'rt' in r.meta && r.meta.mv === MV)) { const mt = Object.assign({}, r.meta, metaOf(data)); sb.from(TABLE).update({ meta: mt }).eq('id', r.id).then((q) => { if (!q.error) r.meta = mt; }); }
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
  // ---- 📂 Match-Ordner: einmal „abrecords“ wählen, danach listet die Seite alle Matches selbst auf (Chrome/Edge merken sich den Ordner)
  const midOfFile = (n) => String(n || '').split('_')[1] || '';
  const idb = (m, fn) => new Promise((ok, no) => { const q = window.indexedDB.open('aoo_dir', 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onerror = () => no(q.error); q.onsuccess = () => { const d = q.result, t = d.transaction('h', m), r = fn(t.objectStore('h')); t.oncomplete = () => { ok(r.result); d.close(); }; t.onerror = () => no(t.error); }; });
  const dirGet = () => idb('readonly', (s) => s.get('abrecords')).catch(() => null), dirPut = (h) => idb('readwrite', (s) => s.put(h, 'abrecords')).catch(() => null);
  async function openDir(pick) {
    P.err = ''; if (!window.showDirectoryPicker) { P.host.querySelector('[data-alp-file]').click(); return; }
    let h = pick ? null : await dirGet();
    if (h) { let s = 'prompt'; try { s = await h.queryPermission({ mode: 'read' }); if (s !== 'granted') s = await h.requestPermission({ mode: 'read' }); } catch (e) { s = 'prompt'; } if (s !== 'granted') { P.dir = { need: true, nm: h.name }; paint(); return; } }
    if (!h) { try { h = await window.showDirectoryPicker({ id: 'aoo-abrecords', mode: 'read' }); } catch (e) { return; } if (!/^\d+$/.test(h.name)) await dirPut(h); }
    scanDir(h);
  }
  async function scanDir(h) {
    P.dir = { nm: h.name, st: L('Suche Matches im Ordner …', 'Looking for matches in the folder …') }; paint(); const G = new Map();
    async function walk(d, depth) { for await (const e of d.values()) { if (e.kind === 'file' && /_\d+_d$/.test(e.name)) { const id = midOfFile(e.name); if (!G.has(id)) G.set(id, []); G.get(id).push(e); } else if (e.kind === 'directory' && depth < 2) await walk(e, depth + 1); } }
    try { await walk(h, 0); const list = []; for (const [id, H] of G) { let at = 0; try { at = (await H[H.length - 1].getFile()).lastModified; } catch (e) { /* egal */ } list.push({ id, H, at }); } const pl = new Map((P.list || []).map((r) => [String(r.match_id), +new Date(r.played_at)])); for (const x of list) if (pl.has(x.id)) x.at = pl.get(x.id); list.sort((a, b) => (pl.has(a.id) ? 1 : 0) - (pl.has(b.id) ? 1 : 0) || b.at - a.at); P.dir = { nm: h.name, list, h }; if (!list.length) P.dir.none = true; }
    catch (e) { P.dir = { need: true, nm: h.name }; P.err = String((e && e.message) || e); }
    paint();
  }
  // Beim Öffnen der Liste: ist der Ordner schon freigegeben, gleich nachsehen, ob es neue Matches gibt
  async function autoDir() { if (P.dirDone || !P.ctx.lead || !window.showDirectoryPicker) return; P.dirDone = true; const h = await dirGet(); if (!h) return; try { if (await h.queryPermission({ mode: 'read' }) === 'granted') scanDir(h); } catch (e) { /* egal */ } }
  async function readIn(ids) {
    const Q = ((P.dir && P.dir.list) || []).filter((x) => ids.includes(x.id)); if (!Q.length || P.busy) return; const files = []; P.busy = L('⏳ Lese Dateien …', '⏳ Reading files …'); paint();
    try { for (const x of Q) for (const f of x.F || await Promise.all(x.H.map((e) => e.getFile()))) files.push(f); } catch (e) { P.busy = ''; P.err = L('Die Dateien konnten nicht gelesen werden. Wähl den Ordner bitte noch einmal.', 'The files could not be read. Please choose the folder again.'); paint(); return; }
    P.busy = ''; uploadFiles(files);
  }
  async function uploadFiles(files) {
    P.err = ''; P.msg = ''; P.busy = L('⏳ Lese Dateien …', '⏳ Reading files …'); paint(); const say = (t) => { P.busy = t; paintBusy(); };
    try {
      const G = {}; Array.from(files).forEach((f) => { const i = fileInfo(f); if (i && i.kind === 'd') (G[i.id] = G[i.id] || []).push(f); });
      const ids = Object.keys(G), done = [], bad = []; if (!ids.length) throw new Error(L('Keine Replay-Dateien (*_d) gefunden.', 'No replay files (*_d) found.'));
      for (const [k, id] of ids.entries()) { const pre = ids.length > 1 ? `Match ${k + 1}/${ids.length}: ` : ''; try { const row = P.ctx.full ? await P.ctx.full(G[id], id, (t) => say(pre + t)) : await importFiles(G[id], { db: P.ctx.db, kd: P.kd, say: (t) => say(pre + t) }); done.push(row); } catch (e) { bad.push(`${id}: ${(e && e.message) || e}`); } }
      P.busy = ''; if (done.length) P.msg = `✅ ${L('Eingelesen', 'Read')}: ${done.map((r) => r.title).join(', ')}`; if (bad.length) P.err = bad.join(' · '); await loadList();
      for (const r of done) { const x = (P.list || []).find((q) => q.match_id === r.match_id); if (x && r._d) await autoPost(x, r._d); }
    } catch (e) { P.busy = ''; P.err = (e && e.message) || String(e); paint(); }
  }
  // Neues eigenes Match (höchstens 3 Tage alt) von selbst in den Discord-Kanal; ohne eingerichteten Bot passiert nichts
  async function autoPost(r, data) { try { if (!P.ctx.lead || ownAi(r) < 0 || !data.fin || Date.now() - new Date(r.played_at) > 3 * 864e5) return; const v = viewer(data, { ...ctxOf(r), id: r.id, kd: P.kd, plan: null, marks: {} }), tx = v.report(); v.stop(); if (!await dcPost(r, tx, true)) { P.msg += L(' · Bericht steht in Discord', ' · report posted to Discord'); paint(); } } catch (e) { console.warn('Discord', e); } }
  function dirHtml(de) {
    const D = P.dir; if (!D) return ''; const have = new Map((P.list || []).map((r) => [String(r.match_id), r])), fd = (d) => (d ? new Date(d).toLocaleString(de ? 'de-DE' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '–'), bt = (at, l, g) => `<button type="button" ${at} ${P.busy ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg text-xs font-semibold ${g ? 'bg-gold-500 text-ink-950' : 'border border-ink-600 text-slate-300 hover:text-gold-300'}">${l}</button>`;
    const head = (x) => `<div class="flex flex-wrap items-center gap-2"><div class="font-display text-lg text-gold-300 mr-auto">📂 ${de ? 'Matches in deinem Ordner' : 'Matches in your folder'} <span class="text-xs text-slate-400 font-sans" translate="no">${esc(D.nm || '')}</span></div>${x || ''}<button type="button" data-alp-dirx class="px-2 text-sm text-slate-400 hover:text-gold-300" aria-label="${de ? 'Schließen' : 'Close'}">✕</button></div>`;
    if (D.st) return `<div class="panel rounded-2xl p-3">${head()}<div class="text-xs text-slate-400 mt-1">⏳ ${esc(D.st)}</div></div>`;
    if (D.need) return `<div class="panel rounded-2xl p-3">${head()}<div class="text-sm text-slate-200 mt-1">${de ? `Der Browser fragt einmal, ob die Seite den Ordner „${esc(D.nm)}“ lesen darf. Wähl dort „Bei jedem Besuch erlauben“, dann kommt die Frage nicht mehr.` : `The browser asks once whether the page may read the folder “${esc(D.nm)}”. Choose “Allow on every visit”, then it will not ask again.`}</div><div class="flex flex-wrap gap-2 mt-2">${bt('data-alp-up', de ? 'Ordner freigeben' : 'Allow the folder', 1)}${bt('data-alp-dirp', de ? 'Anderen Ordner wählen' : 'Choose another folder')}</div></div>`;
    const neu = (D.list || []).filter((x) => !have.has(x.id)), oldV = (r) => !!r && ((r.meta && r.meta.v) || 1) < VERSION, alt = (D.list || []).filter((x) => oldV(have.get(x.id))), op = D.more, S_ = op ? D.list : (D.list || []).slice(0, 8);
    return `<div class="panel rounded-2xl p-3">${head(`${neu.length > 1 ? bt('data-alp-in="*"', de ? `⬆ Alle ${neu.length} neuen einlesen` : `⬆ Read all ${neu.length} new`, 1) : ''}${alt.length ? bt('data-alp-in="old"', de ? `↻ ${alt.length === 1 ? '1 älteres' : `Alle ${alt.length} älteren`} neu einlesen` : `↻ Read ${alt.length} older again`) : ''}${bt('data-alp-dirp', de ? 'Anderer Ordner' : 'Other folder')}`)}${alt.length ? `<div class="text-[11px] text-amber-200 mt-1">${de ? 'Neu einlesen lohnt sich: Erst dann ist bei jeder Garnison bekannt, wer sie geführt hat.' : 'Reading again pays off: only then the leader of every garrison is known.'}</div>` : ''}${D.none || !(D.list || []).length ? `<div class="text-sm text-slate-300 mt-1">${de ? 'Hier sind keine Match-Dateien. Es muss der Ordner save\\abrecords aus dem Spiel sein.' : 'No match files here. It has to be the folder save\\abrecords of the game.'}</div>` : `<div class="mt-2 grid gap-1">${S_.map((x) => { const r = have.get(x.id); return `<div class="flex flex-wrap items-center gap-2 rounded-lg border ${r ? 'border-ink-700' : 'border-gold-500/60'} bg-ink-950/60 px-2.5 py-1.5 text-sm"><span class="tabular-nums text-slate-300">${fd(r ? r.played_at : x.at)}</span><b class="flex-1 min-w-0 truncate" translate="no">${r ? esc(r.title) : `<span class="text-slate-400 font-normal text-xs">Match ${esc(x.id)}</span>`}</b>${r ? `<span class="text-xs ${oldV(r) ? 'text-amber-200' : 'text-emerald-300'}">${oldV(r) ? (de ? 'älteres Format' : 'older format') : `✓ ${de ? 'schon da' : 'already here'}`}</span>${bt(`data-alp-in="${esc(x.id)}"`, '↻ ' + (de ? 'nochmal' : 'again'))}` : `<span class="text-xs font-semibold text-gold-300">${de ? 'neu' : 'new'}</span>${bt(`data-alp-in="${esc(x.id)}"`, '⬆ ' + (de ? 'Einlesen' : 'Read'), 1)}`}</div>`; }).join('')}</div>${D.list.length > 8 ? `<button type="button" data-alp-dirm class="alv-more">${op ? (de ? 'Weniger zeigen' : 'Show less') : (de ? `Alle ${D.list.length} zeigen` : `Show all ${D.list.length}`)}</button>` : ''}`}</div>`;
  }
  function onClick(e) {
    const b = e.target.closest('[data-alp-nav],[data-alp-open],[data-alp-del],[data-alp-back],[data-alp-up],[data-alp-reload],[data-alp-ts],[data-alp-more],[data-alp-rtv],[data-alp-rtfill],[data-alp-in],[data-alp-dirp],[data-alp-dirx],[data-alp-dirm]'); if (!b) return;
    if (b.dataset.alpIn) { const have = new Set((P.list || []).map((r) => String(r.match_id))); const old = new Set((P.list || []).filter((r) => ((r.meta && r.meta.v) || 1) < VERSION).map((r) => String(r.match_id))); readIn(b.dataset.alpIn === '*' ? P.dir.list.filter((x) => !have.has(x.id)).map((x) => x.id) : b.dataset.alpIn === 'old' ? P.dir.list.filter((x) => old.has(x.id)).map((x) => x.id) : [b.dataset.alpIn]); return; }
    if (b.hasAttribute('data-alp-dirp')) { openDir(true); return; } if (b.hasAttribute('data-alp-dirx')) { P.dir = null; paint(); return; } if (b.hasAttribute('data-alp-dirm')) { P.dir.more = !P.dir.more; paint(); return; }
    if (b.dataset.alpRtv) { P.rtV = b.dataset.alpRtv; paint(); return; }
    if (b.dataset.alpTs) { const [id, k, d] = b.dataset.alpTs.split('|'), q = (P.so_ || {})[id] || [null, 1]; (P.ts = P.ts || {})[id] = q[0] === k ? [k, -q[1]] : [k, +d]; paint(); return; }
    if (b.dataset.alpMore) { (P.more = P.more || {})[b.dataset.alpMore] = !P.more[b.dataset.alpMore]; paint(); return; }
    if (b.hasAttribute('data-alp-rtfill')) { fillRt(); return; }
    if (b.dataset.alpOpen) openReplay(b.dataset.alpOpen);
    else if (b.dataset.alpDel) delReplay(b.dataset.alpDel);
    else if (b.hasAttribute('data-alp-nav')) { const on = document.documentElement.classList.toggle('alv-nav'); b.setAttribute('aria-pressed', String(on)); }
    else if (b.hasAttribute('data-alp-back')) { if (P.view && P.view.stop) P.view.stop(); P.open = ''; P.view = null; P.err = ''; P.busy = ''; paint(); autoFill(); }
    else if (b.hasAttribute('data-alp-up')) openDir();
    else if (b.hasAttribute('data-alp-reload')) loadList();
  }
  function onChange(e) {
    if (e.target.matches('[data-alp-sos]')) { const [k, d] = e.target.value.split('|'); (P.ts = P.ts || {})[e.target.dataset.alpSos] = [k, +d]; paint(); return; }
    if (e.target.matches('[data-alp-file]')) { const F_ = Array.from(e.target.files).filter((x) => /_\d+_d$/.test(x.name)), G = {}; F_.forEach((x) => { const id = midOfFile(x.name); (G[id] = G[id] || []).push(x); }); P.dir = { list: Object.keys(G).map((id) => ({ id, F: G[id], at: Math.max(...G[id].map((x) => x.lastModified || 0)) })).sort((a, b) => b.at - a.at), nm: '' }; if (!F_.length) P.err = L('Keine Replay-Dateien (*_d) gefunden.', 'No replay files (*_d) found.'); paint(); }
  }
  // ---- Über alle Matches: nur eigene Spieler. Eigenes Team = Kingdom der Seite; Replays ohne eigenes Team zählen hier nicht.
  function ownAi(r) {
    const is = (a) => +a.kd + 1000 === +P.kd || +a.kd === +P.kd, al = (r.meta && r.meta.al) || [], i = al.findIndex(is); if (i >= 0) return i;
    if (P.ownL !== P.list) { P.ownL = P.list; P.ownT = new Set(); for (const x of P.list || []) for (const a of (x.meta && x.meta.al) || []) if (is(a)) P.ownT.add(a.tag); } return al.findIndex((a) => P.ownT.has(a.tag));
  }
  const ownL = (k) => (P.list || []).filter((r) => r.meta && Array.isArray(r.meta[k]) && r.meta[k].length && (k !== 'mo' || r.meta.mv >= MVO) && ownAi(r) >= 0);
  // sortierbare Tabelle der Übersicht: Spalten [Schlüssel, Titel, Anzeige, Richtung, Erklärung]; erst die ersten Zeilen, Rest per Knopf
  function pheat(rows, hc) { const o = {}; for (const k of Object.keys(hc || {})) { const b = hc[k], V = rows.filter((r) => !r.low && Number.isFinite(r[k]) && !(b < 0 && !r[k])).map((r) => r[k]).sort((x, y) => (x - y) * -b), n = V.length; if (n < 6 || V[0] === V[n - 1]) continue; o[k] = (r) => { const v = r[k]; if (r.low || !Number.isFinite(v) || (b < 0 && !v)) return ''; const q = (V.indexOf(v) + V.lastIndexOf(v)) / 2 / (n - 1); return q >= 0.667 ? `style="background:rgba(16,185,129,${(0.07 + (q - 0.667) * 0.5).toFixed(2)})"` : q <= 0.333 ? `style="background:rgba(239,68,68,${(0.07 + (0.333 - q) * 0.45).toFixed(2)})"` : ''; }; } return o; }
  function ptbl(id, cols, rows, so, hc) {
    const HC = pheat(rows, hc), card = cols.length > 4, plain = (x) => esc(String(x).replace(/<[^>]*>/g, '')), fq = (P.fq || '').trim().toLowerCase(), isF = (r) => fq && String(r.nm || '').toLowerCase().includes(fq);
    const de = !EN(), [k, d] = (P.ts || {})[id] || so, n = 15, op = !!(P.more || {})[id], all = rows.length; (P.so_ = P.so_ || {})[id] = [k, d];
    rows = rows.slice().sort((a, b) => (a.low ? 1 : 0) - (b.low ? 1 : 0) || (a[k] == null ? 1 : 0) - (b[k] == null ? 1 : 0) || (typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : (a[k] || 0) - (b[k] || 0)) * d); if (all > n + 3 && !op) { const me = rows.slice(n).filter(isF).slice(0, 3); rows = rows.slice(0, n).concat(me); }
    return `${card ? `<label class="alv-cs mt-2">${de ? 'Sortieren nach' : 'Sort by'} <select data-alp-sos="${id}">${cols.map(([c, l, , s]) => `<option value="${c}|${s || -1}" ${c === k ? 'selected' : ''}>${plain(l)}</option>`).join('')}</select></label>` : ''}<div class="overflow-x-auto mt-2 ${op && all > 25 ? 'max-h-[28rem] overflow-y-auto' : ''}"><table class="w-full text-xs ${card ? 'alv-ct' : ''}"><thead><tr class="text-slate-400">${cols.map(([c, l, , s, ti]) => `<th class="text-left px-1.5 py-1 whitespace-nowrap font-medium" ${ti ? `title="${esc(ti)}"` : ''}><button type="button" data-alp-ts="${id}|${c}|${s || -1}" class="${k === c ? 'text-gold-300' : 'hover:text-gold-300'}">${l}${k === c ? (d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>${rows.map((q) => `<tr class="border-t border-ink-800 ${isF(q) ? 'alv-me' : ''}" ${q.low ? `style="opacity:.55" title="${de ? 'wenig Daten' : 'little data'}"` : ''}>${cols.map(([ck_, l_, f], j) => `<td class="px-1.5 py-1 whitespace-nowrap ${j ? 'tabular-nums' : 'font-semibold'}" translate="no" ${card && j ? `data-l="${plain(l_)}"` : ''} ${HC[ck_] ? HC[ck_](q) : ''}>${f(q)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${all > n + 3 ? `<button type="button" data-alp-more="${id}" class="alv-more">${op ? (de ? 'Weniger zeigen' : 'Show less') : (de ? `Alle ${all} zeigen` : `Show all ${all}`)}</button>` : ''}`;
  }
  const pbox = (id, ti, n, b, info) => { const de = !EN(); return `<details class="panel rounded-2xl p-3" data-alp-sec="${id}" ${(P.sec && id in P.sec ? P.sec[id] : id === 'all') ? 'open' : ''}><summary class="cursor-pointer font-display text-lg text-gold-300">${ti} <span class="text-xs text-slate-400 font-sans">(${n} ${de ? 'eigene Matches' : 'own matches'})</span></summary>${b}${info ? `<div class="text-[11px] text-slate-500 mt-1.5">${info}</div>` : ''}</details>`; };
  const n1_ = (v) => (v == null ? '–' : v.toFixed(1).replace('.', EN() ? '.' : ',')), pc_ = (v) => (v == null ? '–' : Math.round(v * 100) + ' %'), sS_ = (v) => (v == null ? '–' : v >= 60 ? mmss(v) : Math.round(v) + ' s');
  // Trend: letztes Match gegen den Schnitt der bis zu 5 davor (Liste: neueste zuerst)
  const avgL = (L_) => (L_.length ? L_.reduce((a, b) => a + b, 0) / L_.length : null), tr3 = (H) => { const o = H.slice(1, 6); if (!o.length) return { hp: '', hk: '', ht: '' }; const S_ = o.reduce((z, x) => z + x[2], 0); return { hp: trnd(H[0][0], avgL(o.map((x) => x[0])), -1), hk: trnd(H[0][1], avgL(o.map((x) => x[1])), -1), ht: trnd(H[0][2] ? H[0][1] / H[0][2] : null, S_ ? o.reduce((z, x) => z + x[1], 0) / S_ : null, -1) }; }, trd = (H, bt) => { const o = H.slice(1, 6); return o.length ? trnd(H[0], avgL(o), bt) : ''; };
  // 📊 Alle Matches: Werte je Spieler
  function season(de) {
    const L_ = ownL('fp'); if (!L_.length) return (P.list || []).length ? `<div class="text-[11px] text-slate-500 px-1">${de ? 'Ranglisten über alle Matches erscheinen, sobald ein Match mit eurem eigenen Team gespeichert ist.' : 'Rankings across matches appear once a match with your own team is stored.'}</div>` : ''; const M_ = new Map();
    for (const r of L_) { const own = ownAi(r); for (const x of r.meta.fp) { if (x[1] !== own) continue; const k = x[8] || x[0], q = M_.get(k) || { n: 0, nm: x[0], P: 0, K: 0, S: 0, T: 0, g: 0, a: 0, H: [] }; q.n++; if (q.n === 1) q.nm = x[0]; q.H.push([x[2], x[3], x[4]]); q.P += x[2]; q.K += x[3]; q.S += x[4]; q.T += x[5]; q.g += x[6]; q.a += x[7]; M_.set(k, q); } }
    const rows = [...M_.values()].map((q) => Object.assign(q, { p: q.P / q.n, k: q.K / q.n, s: q.S / q.n, t: q.S ? q.K / q.S : 0, tp: q.T / q.n, ...tr3(q.H) }));
    return pbox('all', '📊 ' + (de ? 'Alle Matches zusammen' : 'All matches combined'), L_.length, ptbl('all', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['n', 'Matches', (q) => q.n, -1], ['p', de ? 'Ø Punkte' : 'Avg points', (q) => `${fmtN(q.p)} ${q.hp}`, -1], ['k', de ? 'Ø Kills' : 'Avg kills', (q) => `${fmtK(q.k)} ${q.hk}`, -1], ['s', de ? 'Ø Schwerverw.' : 'Avg wounded', (q) => fmtK(q.s), -1], ['t', 'Trade', (q) => `<span class="${q.t >= 1 ? 'text-emerald-300' : 'text-red-300'}">${q.t.toFixed(2).replace('.', de ? ',' : '.')}</span> ${q.ht}`, -1], ['tp', 'Ø TP', (q) => n1_(q.tp), -1], ['g', de ? 'Gesammelt' : 'Gathered', (q) => fmtN(q.g), -1], ['a', de ? 'Arche' : 'Ark', (q) => q.a || '–', -1]], rows, ['k', -1], { p: -1, k: -1, t: -1, g: -1 }), de ? '▲ ▼ = letztes Match gegen den Schnitt der bis zu 5 davor. Echte Endwerte aus dem Spiel, nur Spieler aus eurem Kingdom. Fehlt ein Match? Als Ark-Leader einmal öffnen, dann wird es ergänzt.' : '▲ ▼ = latest match vs the average of up to 5 before. Final numbers from the game, only players of your kingdom. Match missing? Open it once as Ark leader to add it.');
  }
  const noRt = () => (P.list || []).filter((r) => !(r.meta && 'rt' in r.meta && r.meta.mv === MV));
  const fillB = (de) => { const miss = noRt(); return !miss.length ? '' : P.ctx.lead && !P.afBad ? `<span class="text-xs text-slate-400">${de ? `${miss.length} ältere Replays werden gerade von selbst eingerechnet.` : `${miss.length} older replays are being added automatically.`}</span>` : P.ctx.lead ? `<button type="button" data-alp-rtfill ${P.busy ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border border-gold-500/60 text-gold-300 hover:bg-gold-500/10 text-xs">${de ? `Fehlende Replays einrechnen (${miss.length})` : `Add missing replays (${miss.length})`}</button>` : `<span class="text-xs text-slate-400">${de ? `${miss.length} Replays fehlen noch, der Ark-Leader kann sie hier einrechnen.` : `${miss.length} replays are missing, the Ark leader can add them here.`}</span>`; };
  // ⏱ Marsch-Pausen und 5 / 4 Märsche draußen
  function seasonMo(de) {
    const L_ = ownL('mo'), fb = fillB(de); if (!L_.length && !fb) return ''; const M_ = new Map();
    for (const r of L_) { const own = ownAi(r); for (const x of r.meta.mo) { if (x[2] !== own) continue; const q = M_.get(x[0]) || { nr: 0, n: 0, S: [0, 0, 0], N: [0, 0, 0], X: 0, c: [0, 0, 0], Rs: 0, Rn: 0, Gs: 0, Gn: 0, H: [] }; q.nm = q.nr ? q.nm : x[1]; q.nr++; q.n += x[4]; if (x[3] != null) q.H.push(x[3]); if (x[13] != null) { q.Rs += x[13] * x[14]; q.Rn += x[14]; } if (x[15] != null) { q.Gs += x[15] * x[16]; q.Gn += x[16]; } [[3, 4], [5, 6], [7, 8]].forEach(([a, b], i) => { if (x[a] != null) { q.S[i] += x[a] * x[b]; q.N[i] += x[b]; } }); q.X += x[9]; q.c[0] += x[10]; q.c[1] += x[11]; q.c[2] += x[12]; M_.set(x[0], q); } }
    const rows = [...M_.values()].map((q) => { const s = q.c[0] + q.c[1] + q.c[2] || 1, a = (i) => (q.N[i] ? q.S[i] / q.N[i] : null); return Object.assign(q, { m: a(0), d: a(1), h: a(2), x: q.X / q.nr, c5: q.c[0] / s, c4: q.c[1] / s, c3: q.c[2] / s, t5: q.c[0] / q.nr, t4: q.c[1] / q.nr, ry: q.Rn ? q.Rs / q.Rn : null, gr: q.Gn ? q.Gs / q.Gn : null, low: q.n < 10 }); });
    return pbox('mo', '⏱ ' + (de ? 'Marsch-Pausen und Märsche draußen' : 'March breaks and marches out'), L_.length, (fb ? `<div class="mt-2">${fb}</div>` : '') + (rows.length ? ptbl('mo', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['nr', 'Matches', (q) => q.nr, -1], ['m', de ? 'typische Pause (Field)' : 'typical break (field)', (q) => `<b class="text-white">${sS_(q.m)}</b> ${trd(q.H, 1)}`, 1], ['d', de ? 'nach Niederlage' : 'after defeat', (q) => sS_(q.d), 1], ['h', de ? 'normal heim' : 'normal return', (q) => sS_(q.h), 1], ['x', de ? 'über 1 Min. je Match' : 'over 1 min per match', (q) => n1_(q.x), 1], ['c5', de ? '5 Märsche draußen' : '5 marches out', (q) => `<b>${pc_(q.c5)}</b> <span class="text-slate-500">${mmss(q.t5)}</span>`, -1, de ? 'Anteil am Match und Zeit je Match' : 'share of the match and time per match'], ['c4', de ? '4 Märsche' : '4 marches', (q) => `${pc_(q.c4)} <span class="text-slate-500">${mmss(q.t4)}</span>`, -1], ['c3', de ? 'weniger' : 'fewer', (q) => pc_(q.c3), 1], ['ry', de ? 'Pause Rally' : 'break rally', (q) => sS_(q.ry), 1], ['gr', de ? 'Pause Garnison' : 'break garrison', (q) => sS_(q.gr), 1]], rows, ['m', 1], { m: 1, d: 1, h: 1, x: 1, c5: -1, c3: 1 }) : `<div class="text-xs text-slate-400 mt-2">${de ? 'Noch keine Werte gespeichert.' : 'No values stored yet.'}</div>`), de ? 'Pause = wie lange ein Marsch-Platz zu Hause frei bleibt, bis der nächste losgeht. Die Hauptwerte zählen nur Field Marches, Rally und Garnison stehen extra. Als „draußen“ zählt alles: Feld, Rückweg, Sammeln, Garnison und Rally.' : 'Break = how long a march slot stays free at home until the next one leaves. The main values only count field marches, rally and garrison are separate. Everything counts as “out”: field, way back, gathering, garrison and rally.');
  }
  // 🧩 Aufstellungs-Hilfe: wer passt wofür, verglichen mit den eigenen Leuten über alle Matches
  function seasonRo(de) {
    const L_ = ownL('ro').filter((r) => r.meta.mv >= MVO); if (!L_.length) return ''; const M_ = new Map();
    for (const r of L_) { const own = ownAi(r), fp = new Map((r.meta.fp || []).map((x) => [x[8], x])), fx = new Map((r.meta.fx || []).map((x) => [x[0], x])); for (const x of r.meta.ro) { if (x[2] !== own) continue; const q = M_.get(x[0]) || { n: 0, l: 0, ok: 0, ve: 0, j: 0, la: 0, g: 0, tr: 0, f: 0, pt: 0, K: 0, E: 0, en: 0, sp: 0, fr: 0 }; if (!q.n) q.nm = x[1]; q.n++; q.l += x[3]; q.ok += x[4]; q.ve += x[5]; q.j += x[6]; q.la += x[7]; q.g += x[8]; q.tr += x[8] * x[9]; q.f += x[10]; q.pt += x[11]; if (x[12] > 180) q.sp++; if (x[13] >= 0) q.fr++; const a = fp.get(x[0]), b = fx.get(x[0]); if (a) q.K += a[3]; if (b && b[8] != null) { q.E += b[8] * b[3]; q.en += b[3]; } M_.set(x[0], q); } }
    const R_ = [...M_.values()].map((q) => Object.assign(q, { eff: q.en ? q.E / q.en : null, k: q.K / q.n, ry: (q.j - q.la * 0.5 + q.l * 1.5) / q.n, gm: q.g / q.n / 60, at: q.g ? q.tr / q.g : 0, pm: q.pt / q.n, lp: q.j ? q.la / q.j : null })); if (R_.length < 4) return '';
    const rk = (fn, min) => { const V = R_.map(fn).filter((v) => v != null && v > min).sort((a, b) => a - b); return (r) => { const v = fn(r); if (v == null || !(v > min) || V.length < 3) return null; return Math.round(100 * (V.indexOf(v) + V.lastIndexOf(v)) / 2 / (V.length - 1)); }; };
    const kE = rk((r) => r.eff, 0), kK = rk((r) => r.k, 0), kR = rk((r) => r.ry, 1.5), kG = rk((r) => r.gm * Math.min(1.3, r.at / 25e4), 2), kS = rk((r) => r.pm, 60), N_ = [['fe', '⚔️ Field'], ['ra', '🔺 Rally'], ['ga', de ? '🏛 Garnison' : '🏛 Garrison'], ['sa', de ? '🌾 Sammeln' : '🌾 Gathering']];
    for (const r of R_) { const e = kE(r), k = kK(r); r.fe = e == null && k == null ? null : Math.round(((e == null ? k : e) + (k == null ? e : k)) / 2); r.ra = kR(r); r.ga = kG(r); r.sa = kS(r); const B = N_.map(([q, l]) => [r[q], l]).filter((x) => x[0] != null).sort((a, b) => b[0] - a[0]); r.B = B.filter((x, i) => !i || (i < 2 && x[0] >= 70)); r.top = B.length ? B[0][0] : -1; r.un = r.sp + r.fr; r.low = r.n < 2 && L_.length > 2; }
    const c = (v, s) => (v == null ? '<span class="text-slate-500">–</span>' : `<b>${v}</b> <span class="text-slate-400">${s}</span>`), je = de ? 'je Match' : 'per match';
    return pbox('ro', '🧩 ' + (de ? 'Aufstellungs-Hilfe' : 'Line-up helper'), L_.length, ptbl('ro', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['top', de ? 'passt am besten für' : 'fits best for', (q) => q.B.map((x) => `<span class="alv-pl">${x[1]}</span>`).join(' ') || '–', -1], ['fe', '⚔️ Field', (q) => c(q.fe, `${q.eff == null ? '' : pc_(q.eff) + ' · '}${fmtK(q.k)} Kills`), -1], ['ra', '🔺 Rally', (q) => c(q.ra, [q.l ? `${de ? 'startet' : 'leads'} ${n1_(q.l / q.n)} ${je}${q.ok + q.ve ? ` (${q.ok}/${q.ok + q.ve} ${de ? 'geklappt' : 'worked'})` : ''}` : '', q.j ? `${de ? 'füllt' : 'joins'} ${n1_(q.j / q.n)} ${je}` : ''].filter(Boolean).join(' · ')), -1], ['ga', de ? '🏛 Garnison' : '🏛 Garrison', (q) => c(q.ga, `${Math.round(q.gm)} min · Ø ${fmtK(q.at)}`), -1], ['sa', de ? '🌾 Sammeln' : '🌾 Gathering', (q) => c(q.sa, `${fmtN(q.pm)} ${de ? 'Punkte' : 'points'}`), -1], ['un', de ? 'Zuverlässig?' : 'Reliable?', (q) => [q.sp ? `<span class="text-amber-300">${q.sp}× ${de ? 'erst später da' : 'joined later'}</span>` : '', q.fr ? `<span class="text-red-300">${q.fr}× ${de ? 'früh weg' : 'left early'}</span>` : '', q.lp > 0.1 ? `<span class="text-amber-300">${pc_(q.lp)} ${de ? 'zu spät zur Rally' : 'late to rallies'}</span>` : ''].filter(Boolean).join(' · ') || '<span class="text-emerald-300">✓</span>', 1], ['n', 'Matches', (q) => q.n, -1]], R_, ['top', -1], { fe: -1, ra: -1, ga: -1, sa: -1 }), de ? 'Zahl = Platz unter euren eigenen Leuten: 100 = bester, 0 = letzter. Field: Effektivität und Kills. Rally: wie oft dabei, pünktlich und als Leader. Garnison: Zeit und Truppen darin. Sammeln: Punkte je Match. „Erst später da“ = kam mehr als 3 Minuten nach dem Start (auch Nachrücker), „früh weg“ = danach bis zum Ende nichts mehr gemacht.' : 'Number = position among your own players: 100 = best, 0 = last. Field: effectiveness and kills. Rally: how often joined, on time and as leader. Garrison: time and troops inside. Gathering: points per match. “Joined later” = arrived more than 3 minutes after the start (substitutes too), “left early” = did nothing afterwards until the end.');
  }
  // 🔥 Wut-Tempo: je Kommandanten-Paar oder je Spieler
  function seasonRt(de) {
    const L_ = ownL('rt'); if (!L_.length) return ''; const V = P.rtV || 'pl', M_ = new Map(), nS = (v) => (v == null ? '–' : n1_(v) + ' s');
    for (const r of L_) { const own = ownAi(r); for (const x of r.meta.rt) { if (x[2] !== own) continue; const k = V === 'pl' ? x[0] : x[3] + '|' + x[4]; let q = M_.get(k); if (!q) { q = { nm: V === 'pl' ? x[1] : heroName(x[3]) + (x[4] ? ' + ' + heroName(x[4]) : ''), F: 0, nf: 0, C: 0, nc: 0, P: new Set(), R: new Set(), H: new Map() }; M_.set(k, q); } if (V === 'pl') q.nm = x[1]; if (x[5] != null) { q.F += x[5] * x[6]; q.nf += x[6]; } if (x[7] != null) { q.C += x[7] * x[8]; q.nc += x[8]; } q.P.add(x[0]); q.R.add(r.id); q.H.set(x[3] + '|' + x[4], (q.H.get(x[3] + '|' + x[4]) || 0) + x[8]); } }
    const rows = [...M_.values()].map((q) => { q.f = q.nf ? q.F / q.nf : null; q.c = q.nc ? q.C / q.nc : null; q.s = per60(q.f, q.c); q.np = q.P.size; q.nr = q.R.size; const h = [...q.H.entries()].sort((a, b) => b[1] - a[1])[0][0].split('|').map(Number); q.hx = heroName(h[0]) + (h[1] ? ' + ' + heroName(h[1]) : ''); q.low = q.nc < 40; return q; });
    return pbox('rt', '🔥 ' + (de ? 'Wut-Tempo' : 'Rage speed'), L_.length, `<div class="mt-2 text-xs"><span class="inline-flex rounded-lg border border-ink-600 overflow-hidden">${[['pl', de ? 'Spieler' : 'Players'], ['pair', de ? 'Kommandanten-Paare' : 'Commander pairs']].map(([v, l]) => `<button type="button" data-alp-rtv="${v}" aria-pressed="${v === V}" class="px-2.5 py-1 ${v === V ? 'bg-gold-500 text-ink-950 font-semibold' : 'text-slate-300'}">${l}</button>`).join('')}</span></div>${ptbl('rt' + V, [['nm', V === 'pl' ? (de ? 'Spieler' : 'Player') : (de ? 'Kommandanten' : 'Commanders'), (q) => esc(q.nm), 1], ['f', de ? '0 → 1. Skill' : '0 → 1st skill', (q) => nS(q.f), 1], ['c', de ? 'danach alle' : 'then every', (q) => `<b class="text-white">${nS(q.c)}</b>`, 1], ['s', 'Skills in 60 s', (q) => (q.s == null ? '–' : q.s), -1], ['nc', de ? 'Messungen' : 'Measured', (q) => fmtN(q.nc), -1], V === 'pl' ? ['hx', de ? 'vor allem mit' : 'mostly with', (q) => esc(q.hx), 1] : ['np', de ? 'Spieler' : 'Players', (q) => q.np, -1], ['nr', 'Matches', (q) => q.nr, -1]], rows, ['c', 1], { f: 1, c: 1, s: -1 })}`, de ? '„Danach alle“ = Zeit von Skill zu Skill im Dauerkampf. Blasse Zeilen = unter 40 Messungen, sie stehen deshalb unten. Rallys zählen nicht mit.' : '“Then every” = time from skill to skill in non-stop fighting. Pale rows = under 40 measurements, therefore listed last. Rallies are left out.');
  }
  // Von selbst im Hintergrund, sobald ein Ark-Leader die Liste offen hat; ein geöffnetes Replay hat Vorrang
  function autoFill() { clearTimeout(P.afT); if (!P.ctx.lead || P.afBad) return; P.afT = setTimeout(async () => { if (P.auto || P.open || P.busy || !P.host.isConnected || !P.list || document.hidden) return; const L_ = noRt(), sb = P.ctx.db, kd = P.kd; if (!L_.length) return; let ch = 0;
    for (let i = 0; i < L_.length; i++) { if (P.kd !== kd || P.open || P.busy || !P.host.isConnected) break; P.auto = L(`Neue Werte werden eingerechnet: ${i + 1} von ${L_.length}`, `Adding new values: ${i + 1} of ${L_.length}`); const b = P.host.querySelector('[data-alp-auto]'); if (b) b.textContent = '⏳ ' + P.auto; const r = L_[i];
      try { const data = await gunzip(await getBlob(sb, kd, r)); await new Promise((z) => setTimeout(z, 30)); const mt = Object.assign({}, r.meta, metaOf(data)), q = await sb.from(TABLE).update({ meta: mt }).eq('id', r.id).select('id'); if (q.error) throw q.error; if (!q.data || !q.data.length) throw new Error('rls'); r.meta = mt; ch++; } catch (e) { P.afBad = (P.afBad || 0) + 1; r._bad = 1; } await new Promise((z) => setTimeout(z, 250)); }
    P.auto = ''; if (P.kd === kd && !P.open && P.host.isConnected) { if (ch) paint(); else { const b = P.host.querySelector('[data-alp-auto]'); if (b) b.textContent = ''; } } }, 1200); }
  async function fillRt() {   // ältere Replays nachrechnen: laden, Werte bilden, nur die Übersicht speichern
    const L_ = noRt(), sb = P.ctx.db, kd = P.kd; let n = 0, bad = 0; if (!L_.length || P.busy) return; P.sec = Object.assign({}, P.sec, { rt: true });
    for (const r of L_) { P.busy = L(`⏳ Rechne Replay ${++n} von ${L_.length} …`, `⏳ Working on replay ${n} of ${L_.length} …`); if (n === 1) paint(); else paintBusy(); if (P.kd !== kd || P.open) break;
      try { const data = await gunzip(await getBlob(sb, kd, r)); const mt = Object.assign({}, r.meta, metaOf(data)); const q = await sb.from(TABLE).update({ meta: mt }).eq('id', r.id).select('id'); if (q.error) throw q.error; if (!q.data || !q.data.length) throw new Error('rls'); r.meta = mt; } catch (e) { bad++; } await new Promise((f) => setTimeout(f, 20)); }
    P.busy = ''; if (P.kd !== kd || P.open) return; if (bad) P.err = L(`${bad} Replays konnten nicht eingerechnet werden. Bitte noch einmal versuchen.`, `${bad} replays could not be added. Please try again.`); paint();
  }
  // Übersichts-Werte eines geladenen Replays; ältere Wut-Kurven werden dafür einmal bereinigt
  const metaOf = (d) => { if ((d.v || 0) < 6 && !d._rf) { d._rf = 1; d.m.forEach(rageFix); } const cp = cpOf(d); return Object.assign(d.fin ? { fp: fpOf(d) } : {}, mx6(d), cp ? { cp } : {}); };
  // ======================================================================
  //  📅 Anwesenheit: wer war in welchem eigenen Match dabei
  // ======================================================================
  function seasonAt(de) {
    const L_ = ownL('fp').slice().sort((a, b) => new Date(b.played_at) - new Date(a.played_at)).slice(0, 12); if (!L_.length) return ''; const M_ = new Map(), fd = (d) => new Date(d).toLocaleDateString(de ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit' });
    L_.forEach((r, i) => { const own = ownAi(r), ro = new Map((r.meta.ro || []).map((x) => [x[0], x])), last = r.meta.cp && r.meta.cp.ce ? r.meta.cp.ce / 10 : 3600; for (const x of r.meta.fp) { if (x[1] !== own) continue; const k = x[8] || x[0], q = M_.get(k) || { nm: x[0], c: 0, V: {} }; const z = ro.get(x[8]), lt = z && z[12] > 180 ? z[12] : 0, le = z && z[13] >= 0 && z[13] < last - 300 ? z[13] : 0; q.c++; q.V[i] = [lt, le]; M_.set(k, q); } });
    const rows = [...M_.values()].map((q) => Object.assign(q, { q: q.c / L_.length, l: L_.findIndex((r, i) => q.V[i]) })), mm = (s) => Math.round(s / 60), cell = (q, i) => { const v = q.V[i]; if (!v) return '<span class="text-slate-600">–</span>'; const ti = [v[0] ? (de ? `kam ${mm(v[0])} min später` : `arrived ${mm(v[0])} min late`) : '', v[1] ? (de ? `ab Minute ${mm(v[1])} nichts mehr` : `nothing after minute ${mm(v[1])}`) : ''].filter(Boolean).join(', '); return ti ? `<span class="alv-ak text-amber-300" title="${ti}">◐<small>${v[1] ? mm(v[1]) + '′' : '+' + mm(v[0]) + '′'}</small></span>` : '<span class="text-emerald-400 font-bold">✓</span>'; };
    const cols = [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['q', de ? 'dabei' : 'present', (q) => `<b class="text-white">${q.c}</b><span class="text-slate-500">/${L_.length}</span> <span class="${q.q >= 0.75 ? 'text-emerald-300' : q.q < 0.4 ? 'text-red-300' : 'text-amber-200'}">${Math.round(100 * q.q)} %</span>`, -1], ['l', de ? 'zuletzt' : 'last seen', (q) => fd(L_[q.l].played_at), 1]].concat(L_.map((r, i) => { const al = r.meta.al || [], o = ownAi(r); return ['m' + i, `${fd(r.played_at)} <span class="font-normal opacity-70">${esc((al[1 - o] || {}).tag || '')}</span>`, (q) => cell(q, i), -1, esc(r.title)]; }));
    rows.forEach((q) => L_.forEach((r, i) => { q['m' + i] = q.V[i] ? 1 : 0; }));
    return pbox('att', '📅 ' + (de ? 'Anwesenheit' : 'Attendance'), L_.length, `<div class="alv-att">${ptbl('att', cols, rows, ['q', -1])}</div>`, de ? '✓ = dabei · ◐ = kam später oder war nicht bis zum Ende dabei (Minute) · – = nicht im Match. Gezählt werden nur Spieler aus eurem Kingdom, die letzten 12 eigenen Matches.' : '✓ = present · ◐ = came late or did not stay until the end (minute) · – = not in the match. Only players of your kingdom, the last 12 own matches.');
  }
  // ======================================================================
  //  🆚 Match-Vergleich: zwei bis vier Matches nebeneinander (eigener Bereich der Ark-Seite)
  // ======================================================================
  const CCOL = ['#c8931a', '#1fa7c4', '#8f74e8', '#c2578f']; let C = null;
  const cpOf = (d) => { let v = null; try { v = viewer(d, { marks: {}, kd: 0 }); return v.cmp(); } catch (e) { console.warn('Match-Vergleich', e); return null; } finally { if (v) v.stop(); } };
  function compare(ph, ctx) {
    if (!ph) return; injectCss();
    if (!C) { C = { host: document.createElement('div'), kd: null, list: null, sel: null, side: {}, md: 'lead', err: '', cp: new Map(), ld: new Set() }; C.host.className = 'space-y-3'; C.host.addEventListener('click', cClick); C.host.addEventListener('pointermove', cHover); C.host.addEventListener('pointerleave', () => { const q = C.host.querySelector('[data-alc-tip]'); if (q) q.classList.add('hidden'); }); new ResizeObserver(() => cDraw()).observe(C.host); }
    C.ctx = ctx; ph.replaceWith(C.host); if (C.kd !== String(ctx.kd)) { C.kd = String(ctx.kd); C.list = null; C.sel = null; C.err = ''; cLoad(); } else if (ctx.fresh) cLoad(true); cPaint();
  }
  async function cLoad(quiet) {
    if (!C.ctx.db) { C.err = L('Nicht angemeldet.', 'Not signed in.'); cPaint(); return; } const kd = C.kd; if (P && P.kd === kd && P.list && !quiet) { C.list = P.list; cPick(); cPaint(); return; }
    const q = await C.ctx.db.from(TABLE).select('*').eq('kingdom', +kd).order('played_at', { ascending: false }); if (kd !== C.kd) return; if (q.error) C.err = storeErr(q.error); else { C.list = q.data || []; C.err = ''; } cPick(); cPaint();
  }
  const cOwn = (r) => { const al = (r.meta && r.meta.al) || [], is = (a) => +a.kd + 1000 === +C.kd || +a.kd === +C.kd, i = al.findIndex(is); if (i >= 0) return i; const T_ = new Set(); for (const x of C.list || []) for (const a of (x.meta && x.meta.al) || []) if (is(a)) T_.add(a.tag); return al.findIndex((a) => T_.has(a.tag)); };
  const cSide = (r) => (C.side[r.id] != null ? C.side[r.id] : Math.max(0, cOwn(r))), cSel = () => (C.sel || []).map((id) => (C.list || []).find((r) => r.id === id)).filter(Boolean).sort((a, b) => new Date(b.played_at) - new Date(a.played_at));
  function cPick() { if (C.sel && cSel().length) return; const L_ = C.list || [], own = L_.filter((r) => cOwn(r) >= 0); let s = null; try { s = JSON.parse(localStorage.getItem('aoo_cmp_' + C.kd) || 'null'); } catch (e) { /* egal */ } s = Array.isArray(s) ? s.filter((id) => L_.some((r) => r.id === id)) : []; C.sel = s.length > 1 ? s.slice(0, 4) : (own.length > 1 ? own : L_).slice().sort((a, b) => new Date(b.played_at) - new Date(a.played_at)).slice(0, 3).map((r) => r.id); }
  const cKeep = () => { try { localStorage.setItem('aoo_cmp_' + C.kd, JSON.stringify(C.sel)); } catch (e) { /* egal */ } };
  // Kurzwerte: aus der gespeicherten Liste, sonst einmal aus dem Replay gerechnet
  const cVal = (r) => (r.meta && r.meta.cp && r.meta.cp.v === 1 ? r.meta.cp : C.cp.get(r.id));
  async function cNeed(r) { if (cVal(r) || C.ld.has(r.id)) return; C.ld.add(r.id); try { const d = await gunzip(await getBlob(C.ctx.db, C.kd, r)); C.cp.set(r.id, cpOf(d) || { bad: 1 }); } catch (e) { C.cp.set(r.id, { bad: 1 }); } C.ld.delete(r.id); cPaint(); }
  function cClick(e) {
    const g = (s) => e.target.closest(s); let b; const top_ = () => { cKeep(); cPaint(); };
    if ((b = g('[data-alc-m]'))) { const id = b.dataset.alcM, i = C.sel.indexOf(id); if (i >= 0) { if (C.sel.length > 1) C.sel.splice(i, 1); } else { if (C.sel.length >= 4) C.sel.shift(); C.sel.push(id); } top_(); return; }
    if ((b = g('[data-alc-side]'))) { const [id, s] = b.dataset.alcSide.split('|'); C.side[id] = +s; cPaint(); return; }
    if ((b = g('[data-alc-md]'))) { C.md = b.dataset.alcMd; cPaint(); return; }
    if ((b = g('[data-alc-all]'))) { C.all = !C.all; cPaint(); return; }
    if ((b = g('[data-alc-go]'))) { const [id, t] = b.dataset.alcGo.split('|'); if (C.ctx.go) C.ctx.go(id, t ? +t : null); return; }
    if ((b = g('canvas[data-alc-ch]')) && b._near) { const r = b.getBoundingClientRect(), z = b._near(e.clientX - r.left, e.clientY - r.top); if (z && z.r && C.ctx.go) C.ctx.go(z.r.id, Math.max(0, Math.round(z.t / 10) - 5)); }
  }
  function cHover(e) {
    const c = e.target.closest && e.target.closest('canvas[data-alc-ch]'), q = C.host.querySelector('[data-alc-tip]'); if (!q) return; if (!c || !c._near) { q.classList.add('hidden'); return; } const r = c.getBoundingClientRect(), z = c._near(e.clientX - r.left, e.clientY - r.top); if (!z) { q.classList.add('hidden'); return; }
    q.innerHTML = z.html; q.classList.remove('hidden'); q.style.left = (e.clientX > window.innerWidth - 270 ? Math.max(4, e.clientX - 255) : e.clientX + 14) + 'px'; q.style.top = Math.max(4, e.clientY - 14) + 'px';
  }
  const cClk = (v, t) => (t == null || t < 0 ? '–' : mmss(Math.max(0, v.ce - t) / 10));
  function cPaint() {
    if (!C) return; const de = !EN(), S_ = cSel(), fd = (d) => new Date(d).toLocaleDateString(de ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }); S_.forEach(cNeed);
    const X = S_.map((r, i) => { const v = cVal(r), a = cSide(r), al = (r.meta && r.meta.al) || []; return { r, i, v: v && !v.bad ? v : null, bad: v && v.bad, a, tg: (al[a] || {}).tag || '?', en: (al[1 - a] || {}).tag || '?', c: CCOL[i], own: cOwn(r) >= 0 }; }), R_ = X.filter((x) => x.v);
    const no = (x) => `<span class="alc-n" style="background:${x.c}">${x.i + 1}</span>`, all = (C.list || []).slice().sort((a, b) => new Date(b.played_at) - new Date(a.played_at)), sh = C.all ? all : all.filter((r, i) => i < 10 || C.sel.includes(r.id));
    const pick = `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-xl text-gold-300">🆚 ${de ? 'Match-Vergleich' : 'Match comparison'}</div><div class="text-[11px] text-slate-400 mb-2">${de ? 'Zwei bis vier Matches auswählen. Sie stehen dann nebeneinander: der Start und das ganze Match.' : 'Choose two to four matches. They are shown side by side: the opening and the whole match.'}</div>
      ${C.err ? `<div class="text-xs text-amber-200">⚠️ ${esc(C.err)}</div>` : !C.list ? `<div class="text-sm text-slate-500">⏳ ${de ? 'Lade Matches …' : 'Loading matches …'}</div>` : !all.length ? `<div class="text-sm text-slate-400">${de ? 'Noch keine Replays gespeichert.' : 'No replays stored yet.'}</div>` : `<div class="flex flex-wrap gap-1.5">${sh.map((r) => { const x = X.find((q) => q.r.id === r.id), al = (r.meta && r.meta.al) || []; return `<button type="button" data-alc-m="${esc(r.id)}" aria-pressed="${!!x}" class="alc-m" ${x ? `style="border-color:${x.c}"` : ''} translate="no">${x ? no(x) : ''}<span class="text-slate-400 tabular-nums">${fd(r.played_at)}</span> ${esc((al[0] || {}).tag || '?')} : ${esc((al[1] || {}).tag || '?')}</button>`; }).join('')}${all.length > 10 ? `<button type="button" data-alc-all class="alv-more">${C.all ? (de ? 'weniger' : 'less') : (de ? `alle ${all.length}` : `all ${all.length}`)}</button>` : ''}</div>`}</div>`;
    let o = '';
    if (X.length) {
      // Kopf mit den Matches: Ergebnis, Seite, Replay öffnen
      const cols = `grid-template-columns:minmax(8.5rem,1.15fr) repeat(${X.length},minmax(6.2rem,1fr))`, head = `<div class="grid gap-2" style="grid-template-columns:repeat(auto-fit,minmax(min(13rem,46%),1fr))">${X.map((x) => { const v = x.v, w = v ? v.x[x.a].tot - v.x[1 - x.a].tot : 0; return `<div class="rounded-2xl border-2 bg-ink-950/60 p-3" style="border-color:${x.c}"><div class="flex items-center gap-2">${no(x)}<span class="text-xs text-slate-400 tabular-nums">${fd(x.r.played_at)}</span>${v ? `<span class="ml-auto text-xs font-semibold ${w > 0 ? 'text-emerald-300' : 'text-red-300'}">${w > 0 ? (de ? 'gewonnen' : 'won') : (de ? 'verloren' : 'lost')}</span>` : ''}</div><div class="font-display text-lg mt-1" translate="no">${esc(x.tg)} <span class="text-slate-500 text-sm">vs</span> ${esc(x.en)}</div><div class="tabular-nums text-sm">${v ? `<b class="text-white">${fmtN(v.x[x.a].tot)}</b> <span class="text-slate-500">:</span> ${fmtN(v.x[1 - x.a].tot)}` : x.bad ? `<span class="text-amber-200 text-xs">${de ? 'Dieses Replay konnte nicht gelesen werden.' : 'This replay could not be read.'}</span>` : `<span class="text-slate-400 text-xs">⏳ ${de ? 'wird gerechnet …' : 'calculating …'}</span>`}</div><div class="flex flex-wrap gap-1.5 mt-2"><button type="button" data-alc-go="${esc(x.r.id)}|" class="px-2.5 py-1 rounded-lg bg-gold-500 text-ink-950 text-xs font-semibold">▶ Replay</button>${x.own ? '' : `<button type="button" data-alc-side="${esc(x.r.id)}|${1 - x.a}" class="px-2 py-1 rounded-lg border border-ink-600 text-xs text-slate-300 hover:text-gold-300">⇄ ${esc(x.en)}</button>`}</div></div>`; }).join('')}</div>`;
      // Zeile: bester Wert grün, schlechtester rot (dir −1 = mehr ist besser, 1 = weniger ist besser, 0 = ohne Farbe)
      const row = (l, f, dir, fm, ti) => { const V_ = X.map((x) => (x.v ? f(x) : null)), W_ = V_.map((q) => (q && typeof q === 'object' ? q.v : q)), N_ = W_.filter((q) => q != null && Number.isFinite(q)), mx = Math.max(...N_), mn = Math.min(...N_), on = dir && N_.length > 1 && mx !== mn; return `<div class="alc-r" style="${cols}"><div class="alc-l" ${ti ? `title="${esc(ti)}"` : ''}>${l}</div>${X.map((x, i) => { const q = V_[i], v = W_[i], z = on && v != null ? (v === (dir < 0 ? mx : mn) ? 'alc-g' : v === (dir < 0 ? mn : mx) ? 'alc-b' : '') : ''; return `<div class="alc-c ${z}">${!x.v ? '<span class="text-slate-600">…</span>' : v == null && !(q && q.h) ? '<span class="text-slate-600">–</span>' : q && q.h ? q.h : fm(v)}</div>`; }).join('')}</div>`; };
      const hd = (t) => `<div class="alc-r alc-h" style="${cols}"><div class="alc-l">${t}</div>${X.map((x) => `<div class="alc-c">${no(x)} <span class="truncate" translate="no">${esc(x.en)}</span></div>`).join('')}</div>`, at = (x, clk) => { const i = Math.round((x.v.ce - clk * 600) / 200); return i < 0 || i >= x.v.q[0].length ? null : x.v.q[x.a][i]; }, atE = (x, clk) => { const i = Math.round((x.v.ce - clk * 600) / 200); return i < 0 || i >= x.v.q[0].length ? null : x.v.q[1 - x.a][i]; };
      const nm = (cfg) => bldName(cfg), LN_ = { bot: 'Bot', top: 'Top', out: '' }, bC = (own, ln, i) => (x) => { const b = x.v.b.find((q) => (q[0] === x.a) === own && q[1] === ln && q[2] === i); if (!b) return null; const me = b[4 + x.a], he = b[5 - x.a]; return { v: me >= 0 ? me : null, h: `${me >= 0 ? `<button type="button" data-alc-go="${esc(x.r.id)}|${Math.max(0, Math.round(me / 10) - 10)}" class="hover:text-gold-300">▶ ${cClk(x.v, me)}</button>` : `<span class="text-slate-500">${de ? 'nie' : 'never'}</span>`}${he >= 0 && (me < 0 || he < me) ? `<small class="block text-slate-400">${esc(x.en)} ${cClk(x.v, he)}</small>` : ''}` }; };
      const bRows = (own) => { const K = new Map(); for (const x of R_) for (const b of x.v.b) if ((b[0] === x.a) === own) { const k = b[1] + '|' + b[2]; if (!K.has(k)) K.set(k, b[3]); } return [...K.entries()].map(([k, cfg]) => { const [ln, i] = k.split('|'); const names = new Set(R_.map((x) => { const b = x.v.b.find((q) => (q[0] === x.a) === own && q[1] === ln && q[2] === +i); return b ? nm(b[3]) : null; }).filter(Boolean)); return row(`${LN_[ln] ? `<span class="text-gold-200">${LN_[ln]}</span> ` : ''}${esc([...names].join(' / '))}${ln === 'out' ? ' ' + '①②③'[+i] : ''}`, bC(own, ln, +i), 1, null); }).join(''); };
      const cap = (x, own) => x.v.b.filter((b) => (b[0] === x.a) === own && b[4 + x.a] >= 0 && x.v.ce - b[4 + x.a] >= 30000).length, sc = (x) => x.v.x[x.a], se = (x) => x.v.x[1 - x.a], vs = (f, fm) => (x) => { const a = f(sc(x)), b = f(se(x)); return a == null ? null : { v: a, h: `<b>${fm(a)}</b><small class="block text-slate-500">${esc(x.en)} ${b == null ? '–' : fm(b)}</small>` }; }, pc = (v) => Math.round(v * 100) + ' %';
      const leg = `<div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300 mb-1">${X.map((x) => `<span class="inline-flex items-center gap-1">${no(x)} ${esc(x.tg)} vs ${esc(x.en)}</span>`).join('')}</div>`, seg = (L_, cur, at_) => `<span class="alv-seg">${L_.map(([v, l]) => `<button type="button" ${at_}="${v}" aria-pressed="${v === cur}" class="alv-chip">${l}</button>`).join('')}</span>`;
      const box = (t, d, b) => `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300">${t}</div><div class="text-[11px] text-slate-400 mb-2">${d}</div>${b}</div>`;
      o = head + (R_.length ? box('🚀 ' + (de ? 'Der Start' : 'The opening'), de ? 'Wann war welches Gebäude voll erobert (Uhr im Match), und wie viele Punkte hattet ihr? Grün = am schnellsten oder am meisten. Ein Klick auf die Uhrzeit öffnet das Replay dort.' : 'When was each building fully captured (match clock), and how many points did you have? Green = fastest or most. Click a time to open the replay there.', leg + `<canvas data-alc-ch="s" class="w-full block cursor-pointer" style="height:210px" role="img" aria-label="${de ? 'Punkte in den ersten Minuten' : 'Points in the first minutes'}"></canvas><div class="text-[10px] text-slate-500 mb-2">${de ? 'Durchgezogen = euer Team, gestrichelt = Gegner' : 'Solid = your team, dashed = enemy'}</div><div class="overflow-x-auto"><div class="alc-t">${hd(de ? 'Punkte und Gebäude' : 'Points and buildings')}${[53, 50, 47].map((c) => row(`${de ? 'Punkte um' : 'Points at'} ${c}:00`, (x) => { const a = at(x, c), b = atE(x, c); return a == null ? null : { v: a, h: `<b>${fmtN(a)}</b><small class="block text-slate-500">${esc(x.en)} ${fmtN(b)}</small>` }; }, -1, fmtN)).join('')}${row(de ? 'Gebäude voll erobert bis 50:00' : 'Buildings fully captured by 50:00', (x) => cap(x, true) + cap(x, false), -1, (v) => v)}<div class="alc-s">🏠 ${de ? 'Eure Seite der Karte' : 'Your side of the map'}</div>${bRows(true)}<div class="alc-s">⚔️ ${de ? 'Seite des Gegners' : 'Enemy side'}</div>${bRows(false)}</div></div>`)
        + box('🏁 ' + (de ? 'Das ganze Match' : 'The whole match'), de ? 'Klick in die Kurve öffnet das Replay an dieser Stelle.' : 'Click the curve to open the replay at that moment.', `<div class="flex flex-wrap items-center gap-2 mb-1.5">${seg([['lead', de ? 'Vorsprung' : 'Lead'], ['own', de ? 'Eure Punkte' : 'Your points']], C.md, 'data-alc-md')}</div>${leg}<canvas data-alc-ch="w" class="w-full block cursor-pointer" style="height:240px" role="img" aria-label="${de ? 'Verlauf über das ganze Match' : 'Course of the whole match'}"></canvas><div class="overflow-x-auto mt-2"><div class="alc-t">${hd(de ? 'Werte' : 'Values')}
          ${row(de ? '🏆 Punkte' : '🏆 Points', vs((q) => q.tot, fmtN), -1)}${row(de ? '🏛 aus Gebäuden' : '🏛 from buildings', vs((q) => q.src[1], fmtN), -1)}${row(de ? '🏺 aus der Arche' : '🏺 from the Ark', vs((q) => q.src[0], (v) => fmtN(v)), -1)}${row(de ? '🌾 aus Sammeln' : '🌾 from gathering', vs((q) => q.src[2], fmtN), -1)}
          ${row('🏛 Hold', (x) => ({ v: sc(x).h, h: `<b>${pc(sc(x).h / Math.max(1, x.v.b.length * (x.v.ce - x.v.ph) / 600))}</b><small class="block text-slate-500">${fmtN(sc(x).h)} min</small>` }), -1, null, de ? 'Anteil aller Gebäude-Minuten ab der Öffnung, in denen euer Team Punkte bekam' : 'share of all building minutes since the opening in which your team scored')}${row(de ? '⚔️ Kills' : '⚔️ Kills', vs((q) => q.k, fmtK), -1)}${row('⚖️ Trade', (x) => (sc(x).s ? sc(x).k / sc(x).s : null), -1, (v) => v.toFixed(2).replace('.', de ? ',' : '.'))}
          ${row(de ? '🚩 Ø Märsche draußen' : '🚩 Avg marches out', vs((q) => q.av, (v) => v.toFixed(1).replace('.', de ? ',' : '.')), -1)}${row(de ? '⏱ typische Pause (Field)' : '⏱ typical break (field)', vs((q) => q.gp, sS_), 1)}${row(de ? '🔺 Rallys erfolgreich' : '🔺 Rallies successful', (x) => { const q = sc(x), n = q.ok + q.ve; return n ? { v: q.ok / n, h: `<b>${pc(q.ok / n)}</b><small class="block text-slate-500">${q.ok} ${de ? 'von' : 'of'} ${n}</small>` } : null; }, -1)}
          ${row('🧱 Filling', vs((q) => q.f, fmtK), -1)}${row(de ? '🧱 zu spät gefüllt' : '🧱 filled too late', (x) => sc(x).fl, 1, (v) => v + '×')}${row(de ? '💔 Gebäude verloren' : '💔 Buildings lost', vs((q) => q.lo, (v) => v + '×'), 1)}${row(de ? '🕳 davon leer' : '🕳 of these empty', (x) => sc(x).le, 1, (v) => v + '×')}${row(de ? '🔁 zurückgeholt nach' : '🔁 taken back after', vs((q) => q.rt, sS_), 1, null, de ? 'typische Zeit vom Verlust bis zum Zurückholen, nur Gebäude, die innerhalb von 5 Minuten zurückkamen' : 'typical time from losing to retaking, only buildings that came back within 5 minutes')}${row(de ? '🛡 leer gestanden (alle Gebäude)' : '🛡 stood empty (all buildings)', vs((q) => q.em, (v) => fmtN(Math.round(v / 60)) + ' min'), 1)}</div></div>`) : '');
    }
    C.host.innerHTML = pick + o + `<div data-alc-tip class="alv-tip hidden" style="position:fixed;z-index:10000"></div>`; C.X = X; cDraw();
  }
  function cDraw() {
    if (!C || !C.X || !C.host.isConnected) return; const de = !EN(), R_ = C.X.filter((x) => x.v), cv_ = (k) => { const c = C.host.querySelector(`[data-alc-ch="${k}"]`); if (!c) return null; const r = c.getBoundingClientRect(); if (r.width < 50) return null; const q = Math.max(1, window.devicePixelRatio || 1); c.width = Math.round(r.width * q); c.height = Math.round(r.height * q); const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.textBaseline = 'middle'; return { c, g, w: r.width, h: r.height }; };
    const step = (v) => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))), q = v / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }, kf_ = (v) => (Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + 'k' : fmtN(v));
    // Linien-Diagramm über der Uhr im Match: series = { x, V: [[Uhr in Sek., Wert]], dash }
    const chart = (k, SR, c0, c1, tick, zero) => {
      const q = cv_(k); if (!q || !SR.length) return; const { c, g, w, h } = q, L0 = 48, Rr = 24, top = 10, bot = h - 20, X_ = (clk) => L0 + (c0 - clk) / (c0 - c1) * (w - L0 - Rr), all = SR.flatMap((s) => s.V.filter((v) => v[0] <= c0 && v[0] >= c1).map((v) => v[1])), hi = Math.max(1, ...all), lo = zero ? Math.min(0, ...all) : 0, Y_ = (v) => top + (hi - v) / Math.max(1, hi - lo) * (bot - top), st = step((hi - lo) / 4);
      g.font = '10px Inter, system-ui'; for (let v = Math.ceil(lo / st) * st + 0; v <= hi; v += st) { g.fillStyle = v || !zero ? 'rgba(148,163,184,.13)' : 'rgba(203,213,225,.5)'; g.fillRect(L0, Math.round(Y_(v)), w - L0 - Rr, 1); g.fillStyle = '#8fa0b8'; g.textAlign = 'right'; g.fillText((zero && v > 0 ? '+' : '') + kf_(v), L0 - 5, Y_(v)); }
      for (let t = Math.floor(c0 / tick) * tick; t >= c1; t -= tick) { const x = X_(t); g.fillStyle = 'rgba(148,163,184,.13)'; g.fillRect(Math.round(x), top, 1, bot - top); g.fillStyle = '#8fa0b8'; g.textAlign = 'center'; g.fillText(mmss(t), x, h - 8); }
      const ends = []; for (const s of SR) { const V_ = s.V.filter((v) => v[0] <= c0 + 1 && v[0] >= c1 - 1); if (!V_.length) continue; g.strokeStyle = s.x.c; g.lineWidth = s.dash ? 1.5 : 2.4; g.globalAlpha = s.dash ? 0.6 : 1; g.setLineDash(s.dash ? [5, 4] : []); g.lineJoin = 'round'; g.beginPath(); V_.forEach((v, i) => (i ? g.lineTo(X_(v[0]), Y_(v[1])) : g.moveTo(X_(v[0]), Y_(v[1])))); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; if (!s.dash) { const v = V_[V_.length - 1]; ends.push({ s, x: X_(v[0]), y: Y_(v[1]) }); } }
      ends.sort((a, b) => a.y - b.y).forEach((e, i, A) => { if (i && e.y - A[i - 1].y < 16) e.y = A[i - 1].y + 16; g.fillStyle = e.s.x.c; g.beginPath(); g.arc(e.x + 12, e.y, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 10px Inter, system-ui'; g.textAlign = 'center'; g.fillText(String(e.s.x.i + 1), e.x + 12, e.y + 0.5); });
      const val = (s, clk) => { let b = null; for (const v of s.V) if (!b || Math.abs(v[0] - clk) < Math.abs(b[0] - clk)) b = v; return b && Math.abs(b[0] - clk) < 60 ? b[1] : null; };
      c._near = (px, py) => { if (px < L0 || px > w - Rr + 8 || py < top - 6 || py > bot + 6) return null; const clk = c0 - (px - L0) / (w - L0 - Rr) * (c0 - c1), M_ = SR.filter((s) => !s.dash).map((s) => ({ s, v: val(s, clk), e: SR.find((q_) => q_.dash && q_.x === s.x) })).filter((x) => x.v != null); if (!M_.length) return null; const n = M_.reduce((a, b) => (Math.abs(Y_(b.v) - py) < Math.abs(Y_(a.v) - py) ? b : a)).s.x; return { r: n.r, t: n.v.ce - clk * 10, html: `<b>${mmss(clk)}</b>${M_.map((x) => `<br><span class="alc-n" style="background:${x.s.x.c}">${x.s.x.i + 1}</span> ${esc(x.s.x.tg)} <b>${zero && x.v > 0 ? '+' : ''}${fmtN(x.v)}</b>${x.e ? ` <span style="color:#94a3b8">${esc(x.s.x.en)} ${fmtN(val(x.e, clk) || 0)}</span>` : ` <span style="color:#94a3b8">vs ${esc(x.s.x.en)}</span>`}`).join('')}<br><span style="color:#fde68a">${de ? 'Klick öffnet Match' : 'Click opens match'} ${n.i + 1}</span>` }; };
    };
    const sr = (x, a, dash) => ({ x, dash, V: x.v.q[a].map((v, i) => [(x.v.ce - i * 200) / 10, v]) }); chart('s', R_.flatMap((x) => [sr(x, 1 - x.a, true), sr(x, x.a, false)]), 58 * 60, 46 * 60, 120, false);
    chart('w', R_.map((x) => ({ x, V: x.v.s[0].map((_, i) => [Math.max(0, (x.v.ce - i * 600) / 10), C.md === 'own' ? x.v.s[x.a][i] : x.v.s[x.a][i] - x.v.s[1 - x.a][i]]) })), 60 * 60, 0, window.innerWidth < 640 ? 900 : 600, C.md !== 'own');
  }

  // 🏆 Effektivität, 🎖 Leadership (alle Matches je Spieler zusammengefasst) und 🔋 Energie
  function season6(de) {
    const L_ = ownL('fx'); if (!L_.length) return ''; const PF = new Map(), LD = new Map(), SK = new Map();
    for (const r of L_) { const own = ownAi(r);
      for (const x of r.meta.fx) { if (x[2] !== own) continue; const q = PF.get(x[0]) || { m: 0, c: 0, v: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0], H: [] }; q.nm = q.m ? q.nm : x[1]; q.m++; q.c += x[3]; if (x[8] != null) q.H.push(x[8]); [4, 5, 6, 7, 8].forEach((i, j) => { if (x[i] != null) { q.v[j] += x[i] * x[3]; q.n[j] += x[3]; } }); PF.set(x[0], q); }
      for (const x of r.meta.ld || []) { if (x[2] !== own) continue; const s = ska(x[3]), I = SKI[s]; if (!I || s === 53) continue; const q = LD.get(x[0]) || { n: 0, R: new Set(), S: new Map() }; q.nm = x[1]; q.n++; q.R.add(r.id); const z = q.S.get(s) || { n: 0, h: 0, b: 0 }; z.n++; z.h += x[4]; z.b = Math.max(z.b, x[4]); q.S.set(s, z); LD.set(x[0], q); if (['own', 'foe', 'near', 'any'].includes(I[4])) SK.set(s, (SK.get(s) || 0) + 1); } }
    const av = (q, j) => (q.n[j] ? q.v[j] / q.n[j] : null), pf = [...PF.values()].filter((q) => q.c >= 30 && av(q, 4) != null).map((q) => Object.assign(q, { all: av(q, 4), aoe: av(q, 0), use: av(q, 1), act: av(q, 2), tr: av(q, 3) }));
    const sk = [...SK.keys()].sort((a, b) => SK.get(b) - SK.get(a)), ld = [...LD.values()].map((q) => { const o = { nm: q.nm, n: q.n, nr: q.R.size, S: q.S, q: null }; let a = 0, b = 0; for (const [s, z] of q.S) { o['s' + s] = z.h / z.n; if (SKI[s][4] === 'own') { a += z.h; b += z.n * 30; } } o.q = b ? a / b : null; o.team = [...q.S.entries()].filter(([s]) => !SK.has(s)).reduce((z, x) => z + x[1].n, 0); return o; });
    const en = L_.filter((r) => (r.meta.em || []).some(Boolean)), sum = [0, 1].map(() => ({ n: 0, v: [0, 0, 0, 0, 0], sc: 0 })); for (const r of en) { const o = ownAi(r); [o, 1 - o].forEach((a, i) => { const x = r.meta.em[a]; if (!x) return; sum[i].n++; sum[i].sc += (r.meta.score || [])[a] || 0; x.forEach((v, j) => { sum[i].v[j] += v; }); }); }
    const enR = (l, c, sc, x, top) => `<tr class="${top ? 'border-t border-ink-700' : ''}"><td class="px-1.5 py-1 text-slate-400 whitespace-nowrap">${l[0]}</td><td class="px-1.5 font-semibold" style="color:${c}">${l[1]}</td><td class="px-1.5 tabular-nums">${fmtN(sc)}</td>${x ? [fmtN(x[3]), `<span class="${x[0] >= 40 ? 'text-red-300' : ''}">≈ ${fmtN(x[0])}</span>`, mmss(x[4]), d1_(x[2]) + '×', mmss(x[1])].map((v) => `<td class="px-1.5 tabular-nums whitespace-nowrap">${v}</td>`).join('') : '<td colspan="5" class="px-1.5 text-slate-500">–</td>'}</tr>`, d1_ = (v) => (Number.isInteger(v) ? v : n1_(v));
    return pbox('pf', '🏆 ' + (de ? 'Effektivität' : 'Effectiveness'), L_.length, ptbl('pf', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['all', de ? 'Effektivität' : 'Effectiveness', (q) => `<b class="text-gold-300">${pc_(q.all)}</b> ${trd(q.H, -1)}`, -1], ['aoe', de ? 'AoE-Treffer' : 'AoE hits', (q) => pc_(q.aoe), -1], ['use', de ? 'Wut-Nutzung' : 'Rage use', (q) => pc_(q.use), -1], ['act', de ? 'Aktivität' : 'Activity', (q) => pc_(q.act), -1], ['tr', de ? 'Kampf-Tausch' : 'Exchange', (q) => pc_(q.tr), -1], ['c', 'Skills', (q) => fmtN(q.c), -1], ['m', 'Matches', (q) => q.m, -1]], pf, ['all', -1], { all: -1, aoe: -1, use: -1, act: -1, tr: -1 }))
      + (ld.length ? pbox('ld', '🎖 ' + (de ? 'Leadership-Rangliste' : 'Leadership ranking'), L_.length, ptbl('ld', [['nm', de ? 'Spieler' : 'Player', (q) => esc(q.nm), 1], ['q', de ? 'Trefferquote' : 'Hit rate', (q) => `<b class="text-gold-300">${pc_(q.q)}</b>`, -1, de ? 'eigene Märsche in To The Death!, Master Strategy von höchstens 30' : 'own marches in To The Death!, Master Strategy out of 30'], ['n', de ? 'Einsätze' : 'Uses', (q) => q.n, -1], ['nr', 'Matches', (q) => q.nr, -1], ...sk.map((s) => ['s' + s, esc(skillName(s)), (q) => { const z = q.S.get(s); return z ? `<b>${n1_(z.h / z.n)}</b>${SKI[s][4] === 'own' ? '/30' : ''} <span class="text-slate-500">${z.n}× · ${de ? 'beste' : 'best'} ${z.b}</span>` : '–'; }, -1]), ['team', de ? 'Team-Skills' : 'Team skills', (q) => (q.team ? q.team + '×' : '–'), -1, de ? 'Energetic, Nomarch, Time Warp, Stocking Up, Total Vision' : 'Energetic, Nomarch, Time Warp, Stocking Up, Total Vision']], ld, ['n', -1]), de ? 'Alle Matches je Spieler zusammengefasst. Je Skill: Ø getroffene Märsche, wie oft eingesetzt und der beste Einsatz.' : 'All matches combined per player. Per skill: average marches hit, number of uses and the best use.') : '')
      + (en.length ? pbox('en', '🔋 ' + (de ? 'Energie' : 'Energy'), en.length, `<div class="overflow-x-auto mt-2"><table class="w-full text-xs"><thead><tr class="text-slate-400">${(de ? ['Match', 'Team', 'Punkte', 'ausgegeben', 'verschenkt', 'Leiste voll', 'Energetic', 'Aufhol-Bonus'] : ['Match', 'Team', 'Score', 'spent', 'wasted', 'bar full', 'Energetic', 'catch-up bonus']).map((x) => `<th class="text-left px-1.5 py-1 font-medium">${x}</th>`).join('')}</tr></thead><tbody>${[0, 1].map((i) => (sum[i].n ? enR([i ? '' : `<b class="text-slate-200">${de ? 'Schnitt aller Matches' : 'Average of all matches'}</b>`, i ? (de ? 'Gegner' : 'Enemies') : (de ? 'Wir' : 'Us')], i ? '#94a3b8' : '#fde68a', sum[i].sc / sum[i].n, sum[i].v.map((v) => v / sum[i].n), !i) : '')).join('')}${en.map((r) => { const o = ownAi(r); return [o, 1 - o].map((a, i) => enR([i ? '' : esc(r.title), esc(((r.meta.al || [])[a] || {}).tag || '')], i ? '#94a3b8' : '#fde68a', (r.meta.score || [])[a], r.meta.em[a], !i)).join(''); }).join('')}</tbody></table></div>`) : '');
  }
  function paintBusy() { const b = P.host.querySelector('[data-alp-busy]'); if (b) b.textContent = P.busy; else paint(); }
  function paint() {
    injectCss(); document.documentElement.classList.toggle('alv-open', !!P.open); if (!P.open) document.documentElement.classList.remove('alv-nav');
    const de = !EN(), lead = !!P.ctx.lead;
    const fd = (d) => (d ? new Date(d).toLocaleString(de ? 'de-DE' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '–');
    const head = `<div class="panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-start justify-between gap-2">
        <div><div class="font-display text-xl text-gold-300">🎬 Replay</div>
          <div class="alv-intro text-[11px] text-slate-400">${de ? 'Matches wie ein Video ansehen: eigene Karte, Märsche, Live-Ticker, Statistik. Nur mit Häkchen „AoO-Replay“ (🔑 Freigaben).' : 'Watch matches like a video: own map, marches, live ticker, stats. Needs the “AoO Replay” tick (🔑 Approvals).'}</div>
          ${lead ? `<div class="alv-intro text-[11px] text-sky-300 mt-0.5">${de ? 'Neue Matches: „📂 Matches“ anklicken und einmal den Ordner save\\abrecords wählen, oder einen Match-Ordner hier reinziehen. Replay und Match-Auswertung werden zusammen gespeichert.' : 'New matches: click “📂 Matches” and choose the folder save\\abrecords once, or drop a match folder here. Replay and match analysis are saved together.'}</div>` : ''}</div>
        <div class="flex flex-wrap gap-1.5">${P.open ? `<button type="button" data-alp-nav aria-pressed="${document.documentElement.classList.contains('alv-nav')}" class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300" title="${de ? 'Die Kacheln (Vergleich, Plan, My Stats …) ein- oder ausblenden' : 'Show or hide the tiles (Compare, Plan, My Stats …)'}">▦ ${de ? 'Bereiche' : 'Areas'}</button><button type="button" data-alp-back class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">← ${de ? 'Liste' : 'List'}</button>` : `<button type="button" data-alp-reload class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">↻</button>`}
          ${lead ? `<button type="button" data-alp-up class="px-2.5 py-1.5 rounded-lg border border-gold-500/60 bg-gold-500/10 text-xs font-semibold text-gold-200 hover:bg-gold-500/20">📂 Matches</button><input type="file" data-alp-file webkitdirectory multiple class="hidden">` : ''}</div></div>`;
    const busy = P.busy ? `<div data-alp-busy class="rounded-xl border border-sky-400/40 bg-sky-500/10 text-sky-200 text-xs px-3 py-2">${esc(P.busy)}</div>` : '';
    const err = P.err ? `<div class="rounded-xl border border-amber-400/50 bg-amber-500/10 text-amber-200 text-xs px-3 py-2">⚠️ ${esc(P.err)}</div>` : '';
    const msg = P.msg && !P.busy ? `<div class="rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 text-xs px-3 py-2">${esc(P.msg)}</div>` : '';
    let list = '';
    if (!P.open) {
      if (!P.list && !P.err) list = `<div class="text-sm text-slate-500 text-center py-6">⏳ ${de ? 'Lade Replays …' : 'Loading replays …'}</div>`;
      else if (P.list && !P.list.length) list = `<div class="panel rounded-2xl p-5 text-sm text-slate-400">${de ? 'Noch keine Replays für dieses Kingdom – oder dir fehlt das Häkchen „AoO-Replay“.' : 'No replays for this kingdom yet – or you are missing the “AoO Replay” tick.'}</div>`;
      else if (P.list) list = `<div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">${P.list.map((r) => { const m = r.meta || {}, al = m.al || [], s = m.score || [];
        return `<div class="rounded-2xl border border-ink-700 bg-ink-950/60 p-3 flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2"><div class="font-display text-lg" translate="no"><span style="color:${COL[0].l}">${esc(al[0] ? al[0].tag : '?')}</span> <span class="text-slate-500 text-sm">vs</span> <span style="color:${COL[1].l}">${esc(al[1] ? al[1].tag : '?')}</span></div><span class="text-xs text-slate-400">${fd(r.played_at)}</span></div>
          <div class="text-sm tabular-nums"><span style="color:${COL[0].l}">${fmtN(s[0])}</span> : <span style="color:${COL[1].l}">${fmtN(s[1])}</span> <span class="text-[11px] text-slate-500">· ${m.nm || '?'} ${de ? 'Märsche' : 'marches'} · ${(r.size / 1e6).toFixed(1)} MB${(m.v || 1) < VERSION ? ' · ⚠️ ' + (de ? 'alt' : 'old') : ''}</span></div>
          <div class="flex gap-1.5"><button type="button" data-alp-open="${esc(r.id)}" class="flex-1 px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 text-sm font-semibold">▶ ${de ? 'Ansehen' : 'Watch'}</button>${lead ? `<button type="button" data-alp-del="${esc(r.id)}" class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-400 hover:text-red-300" aria-label="${de ? 'Löschen' : 'Delete'}">🗑</button>` : ''}</div></div>`; }).join('')}</div>` + (ownL('fp').length ? `<div class="alv-find"><div class="flex-1 min-w-0" style="max-width:28rem"><input data-alp-fq type="search" autocomplete="off" value="${esc(P.fq || '')}" placeholder="🔎 ${de ? 'Spieler in den Ranglisten suchen' : 'Find a player in the rankings'}" aria-label="${de ? 'Spieler suchen' : 'Find a player'}"></div></div>` : '') + season(de) + seasonAt(de) + seasonRo(de) + seasonMo(de) + season6(de) + seasonRt(de);
    }
    const keep = P.view && P.view.el;
    if (keep && keep.parentNode === P.host) keep.remove();
    P.host.innerHTML = [head, busy, err, msg, P.open || !lead ? '' : dirHtml(de), P.open ? '' : `<div data-alp-auto class="text-[11px] text-slate-400 px-1">${P.auto ? '⏳ ' + esc(P.auto) : ''}</div>`, list].join('');
    if (P.open && P.view) { P.host.appendChild(P.view.el); setTimeout(() => P.view && P.view.redraw && P.view.redraw(), 0); }
  }

  root.AooLive = { current: () => (P && P.view && P.open && P.host.isConnected ? P.view : null), build, importFiles, panel, compare, viewer, version: VERSION, _cp: cpOf, _tempo: tempoOf, _mid: midOf, _mx: mx6, _fp: fpOf, _names: { heroName, troopName, bldName, skillName } };
})(typeof window !== 'undefined' ? window : globalThis);
