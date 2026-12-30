// Wiz fan Club – Memory 2.0: Jahresrückblick im Stil von Spotify Wrapped, pro Spieler
// Daten kommen aus dem, was die Website über das Jahr selbst gesammelt hat (App/Uploader):
//   rok_overall (PvP, Märsche, Gegner, Königreiche, Uhrzeiten, Heatmap-Archiv), rok_heat_kvk (Karte),
//   rok_barb_daily (Barbaren + Ketten), rok_res_daily (Sammeln), rok_play (Spielzeit), rok_pilot_sess (Pilot),
//   leaderboard (Name, Profilbild, Hintergrund) und – falls vorhanden – das Jahrbuch aus dem Spiel (rok_memory).
// Admins können jeden Spieler mit Governor-ID auswählen. Eigenständig, scanner.js muss nicht geändert werden.
(function () {
  'use strict';

  // ---------- Englische Texte ----------
  const EN = {
    '🎁 Memory': '🎁 Memory', 'Dein Jahr': 'Your year', 'in Rise of Kingdoms': 'in Rise of Kingdoms', 'Spieler': 'Player', 'Jahr': 'Year',
    'Lade deinen Rückblick …': 'Loading your review …', 'Für dieses Jahr gibt es noch keine Daten.': 'There is no data for this year yet.',
    'Die Memory füllt sich, sobald die App oder der Uploader Kampfberichte, Sammel-Mails oder Spielzeit hochlädt.': 'The Memory fills up as soon as the app or the uploader sends battle reports, gathering mails or play time.',
    'Tippen: rechts weiter · links zurück · gedrückt halten = Pause': 'Tap: right next · left back · hold = pause',
    '⏸ Pause': '⏸ Pause', '▶ Weiter': '▶ Play', '↺ Von vorn': '↺ Restart', '🖼️ Als Bild speichern': '🖼️ Save as image', '📋 Alle Zahlen': '📋 All numbers',
    'Nur du und der Admin sehen deinen Rückblick.': 'Only you and the admin can see your review.',
    // Folien
    'Zeit im Spiel': 'Time in the game', 'Stunden mit der App erfasst': 'hours tracked by the app', 'Sitzungen': 'Sessions', 'Längste Sitzung': 'Longest session', 'Märsche losgeschickt': 'Marches sent',
    'laut Jahrbuch im Spiel': 'according to the in-game yearbook', 'Stunden online': 'hours online', 'Deine Lieblingszeit': 'Your favourite time', 'Uhr': '',
    'Nachteule': 'Night owl', 'Frühaufsteher': 'Early bird', 'Feierabend-Krieger': 'After-work warrior', 'Mittagspausen-Held': 'Lunch-break hero',
    'Auf dem Schlachtfeld': 'On the battlefield', 'Kill Points': 'Kill Points', 'Kämpfe': 'Battles', 'Acclaim': 'Acclaim', 'Kampftage': 'Days of battle', 'Gegner': 'Enemies',
    'Kill Points pro Tag': 'Kill Points per day', 'Kill Points pro Woche': 'Kill Points per week', 'Dein stärkster Tag': 'Your strongest day', 'an einem einzigen Tag': 'in a single day', 'Größter Einzelkampf': 'Biggest single battle',
    'Dein Champion': 'Your champion', 'Kill Points mit diesem Marsch': 'Kill Points with this march', 'Trade': 'Trade',
    'Deine Top-Märsche': 'Your top marches', 'nach Kill Points': 'by Kill Points',
    'Dein Lieblingsgegner': 'Your favourite target', 'KP hast du an ihm verdient': 'KP you earned from them', 'Deine Nemesis': 'Your nemesis', 'KP hat er an dir verdient': 'KP they earned from you',
    'Meistbekämpfte Königreiche': 'Most fought kingdoms',
    'Hier hast du gekämpft': 'This is where you fought', 'Kampfpunkte auf der Karte': 'battle points on the map',
    'Der Trade': 'The trade', 'Gegner tot + schwer verwundet': 'Enemies dead + severely wounded', 'eigene tot + schwer verwundet': 'own dead + severely wounded',
    'für jeden eigenen Verlust': 'for every loss of your own', 'Wann du kämpfst': 'When you fight', 'Die meisten KP um': 'Most KP at',
    'Die Barbaren zittern': 'The barbarians tremble', 'Barbaren besiegt': 'barbarians defeated', 'Höchstes Level': 'Highest level', 'Längste Kette': 'Longest chain', 'Ø Level': 'Avg. level',
    'Dein Barbaren-Marsch': 'Your barbarian march',
    'Deine Sammeltrupps': 'Your gatherers', 'Ressourcen gesammelt': 'resources gathered', 'Nahrung': 'Food', 'Holz': 'Wood', 'Stein': 'Stone', 'Gold': 'Gold', 'Edelsteine': 'Gems',
    'Teamwork': 'Teamwork', 'Du hast für andere gesteuert': 'You piloted for others', 'Andere haben für dich gesteuert': 'Others piloted for you', 'KP für Freunde': 'KP for friends',
    'Ark of Osiris': 'Ark of Osiris', 'Kämpfe in der Arche': 'battles in the Ark', 'Spiele': 'Games', 'Siege': 'Wins', 'Bestwert': 'Best score',
    'Dein Jahrbuch': 'Your yearbook', 'Login-Tage': 'Login days', 'Chatnachrichten': 'Chat messages', 'aller Statthalter': 'of all governors', 'Barbaren': 'Barbarians',
    'Dein Spielertyp': 'Your player type', 'Dein Jahr in einem Bild': 'Your year in one picture',
    '⚔️ Der Kriegsherr': '⚔️ The Warlord', 'Wo gekämpft wird, bist du nicht weit.': 'Wherever there is a fight, you are not far.',
    '🪓 Der Barbarenjäger': '🪓 The Barbarian Hunter', 'Kein Barbar ist vor dir sicher.': 'No barbarian is safe from you.',
    '🌾 Der Ressourcen-Magnat': '🌾 The Resource Tycoon', 'Deine Lager sind nie leer.': 'Your storehouses are never empty.',
    '🛡️ Der Allrounder': '🛡️ The All-Rounder', 'Kämpfen, farmen, sammeln – du machst alles.': 'Fight, farm, gather – you do it all.',
    '🦉 Der Dauerbrenner': '🦉 The Night Shift', 'Wenn andere schlafen, bist du noch online.': 'When others sleep, you are still online.',
    'Online': 'Online', 'Barbaren + Forts': 'Barbarians + forts', 'Rivalen': 'Rivals', 'besiegt': 'defeated', 'Forts': 'Forts', 'Barbaren-Tage': 'Barbarian days', 'ohne Ark of Osiris': 'without Ark of Osiris', 'KvK': 'KvK', 'Heimat-Königreich': 'Home kingdom', 'KvK / Heimat-Königreich': 'KvK / home kingdom', 'Wiz fan Club · Jahresrückblick': 'Wiz fan Club · Year in review', 'Rohdaten': 'Raw data', 'Kampf': 'Combat', 'Märsche & Gegner': 'Marches & enemies', 'Spielzeit': 'Play time', 'Start': 'Start', 'Bester Tag': 'Best day', 'Champion': 'Champion', 'Top-Märsche': 'Top marches', 'Karte': 'Map', 'Ressourcen': 'Resources', 'Spielertyp': 'Player type', 'Fazit': 'Summary', 'Jahrbuch': 'Yearbook', 'Ark': 'Ark', 'Größter Einzelkampf': 'Biggest single battle', 'Gesammelt': 'Gathered', 'Top-Marsch': 'Top march', 'Mrd.': 'B', 'Mio.': 'M', 'Tsd.': 'K', 'Tage': 'days', 'h': 'h', 'Min.': 'min',
    'mal': 'times', 'Kämpfe gegen ihn': 'battles against them', 'Königreich': 'Kingdom', 'Auf der KvK-Karte': 'On the KvK map', 'verschiedene Gegner': 'different enemies', 'Wiz fan Club': 'Wiz fan Club',
  };
  function hookI18n() { try { const t = window.I18N?.translations?.en?.texts; if (t) Object.keys(EN).forEach(k => { if (t[k] == null) t[k] = EN[k]; }); } catch {} }
  hookI18n();
  const tr = (s) => { try { return window.I18N?.tr ? window.I18N.tr(s) : s; } catch { return s; } };
  const isEn = () => { try { return window.I18N?.lang?.() === 'en'; } catch { return false; } };

  // ---------- Helfer ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const de = (n, f = 0) => (Number(n) || 0).toLocaleString('de-DE', { maximumFractionDigits: f, minimumFractionDigits: 0 });
  const shortP = (n) => { n = Number(n) || 0; const a = Math.abs(n);
    if (a >= 1e9) return [de(n / 1e9, a >= 1e11 ? 0 : a >= 1e10 ? 1 : 2), 'Mrd.']; if (a >= 1e6) return [de(n / 1e6, a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2), 'Mio.']; if (a >= 1e4) return [de(n / 1e3, a >= 1e5 ? 0 : 1), 'Tsd.']; return [de(n), '']; };
  const short = (n) => { const [a, b] = shortP(n); return b ? `${a} ${tr(b)}` : a; };
  const dDe = (iso) => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; };
  const num = (v) => { const n = +v; return isFinite(n) ? n : 0; };
  const sum = (L, f) => L.reduce((s, x) => s + num(f(x)), 0);
  const kdNum = (k) => { k = +k; return k > 0 && k < 10000 ? k + 1000 : 0; };   // Bericht: Server-Nummer = Königreich − 1000
  const pick = (L, f) => L.reduce((b, x) => (b == null || f(x) > f(b) ? x : b), null);
  const hrsTxt = (m) => m >= 600 ? de(m / 60) + ' h' : m >= 60 ? de(m / 60, 1) + ' h' : de(m) + ' ' + tr('Min.');
  const offH = () => Math.round(-new Date().getTimezoneOffset() / 60);

  // ---------- Kommandanten-Bilder (Name im Bericht → icons/comander/<id>.webp, große Bilder in icons/chars) ----------
  const HM_ICON = {"Achilleus":"achilles","Iwan IV.":"ivan","Julius Caesar":"caesar","Sun Tzu":"sun","Frederick I":"fred","Minamoto no Yoshitsune":"mina","Yi Seong-Gye":"ysg","Cao Cao":"cc","Richard I":"richard","El Cid":"cid","Hermann":"hermann","Kusunoki Masashige":"kuso","Scipio Africanus":"scipio","Eulji Mundeok":"eulji","Boudica":"boudica","Pelagius":"pelagius","Centurion":"centurion","Hannibal Barca":"barca","Cleopatra VII":"cleo","Constance":"constance","Gaius Marius":"gaius","Tomoe Gozen":"tomoe","Lancelot":"lancelot","Lohar":"lohar","Šárka":"sarka","Belisarius":"beli","Baibars":"baibars","Osman I":"osman","Saladin":"saladin","Mehmed II":"mehmed","Genghis Khan":"khan","Mulan":"mulan","Wu Zetian":"wu","Charlemagne":"charlemagne","Alexander the Great":"alex","Æthelflæd":"aethel","Aethelflaed":"aethel","Æthelflaed":"aethel","Aethelflæd":"aethel","Ethelfleda":"aethel","Ethelflaed":"aethel","Æthelflæd von Mercia":"aethel","Aethelflaed of Mercia":"aethel","Choe Yeong":"choe","Choi Young":"choe","Choe Young":"choe","Ch'oe Yŏng":"choe","Choe":"choe","Tomyris":"tomy","Seondeok":"seondeok","Keira":"keira","Keira's Secondary Commander":"keira","Keira's Guard":"keira","Keira's Elite Guard":"keira","Attila":"attila","Takeda Shingen":"takeda","Ishida Mitsunari":"ishida","Theodora":"theo","Guan Yu":"guan","Leonidas I":"leo","Artemisia I":"art","Yi Sun-sin":"yss","Chandragupta Maurya":"chandra","William I":"william","Matilda of Flanders":"matilda","Zenobia":"zeno","Lu Bu":"lubu","Diaochan":"diaochan","Cyrus the Great":"cyrus","Nebuchadnezzar II":"nebu","Moctezuma I":"mocte","Trajan":"trajan","Jadwiga":"jad","Xiang Yu":"xy","Ragnar Lodbrok":"ragnar","Cheok Jun-gyeong":"cj","Gilgamesh":"gilga","Amanitore":"amani","Honda Tadakatsu":"honda","Bertrand du Guesclin":"bert","Alexander Nevsky":"nevsky","Flavius Aetius":"flav","Thutmose III":"thutmose","Imhotep":"imhotep","Henry V":"henry","Lohar's Guard":"lohar","Lohar's Elite Guard":"lohar","Jan Žižka":"jan","Tariq ibn Ziyad":"tariq","Babur":"babur","Heraclius":"hera","Dido":"dido","Zhuge Liang":"zl","Pyrrhus":"pyrrhus","Pericles":"pericles","Huo Qubing":"huo","Justinian I":"justinian","Liu Che":"liu","Ashurbanipal":"ash","Lapulapu":"lapu","Gorgo":"gorgo","Gonzalo de Córdoba":"gonzalo","Gajah Mada":"gajah","Eleanor of Aquitaine":"eleanor","William Wallace":"wallace","Shajar al-Durr":"shajar","Philip II":"philip","Stephen III":"stephen","John Hunyadi":"john","Narses":"narses","Subutai":"subutai","Arthur Pendragon":"arthur","Bai Qi":"bq","Tokugawa Ieyasu":"toku","Shapur I":"shapur","Qin Shi Huang":"qin","Archimedes":"archimedes","Achilles":"achilles","Hector":"hector","Casimir III":"casimir","David IV":"david","Gang Gamchan":"gamchan","Ivar":"ivar","Alp Arslan":"alp","Hayam Wuruk":"hayam","Vercingetorix":"verci","Elizabeth I":"elizabeth","William Marshal":"marshal","Charles Martel":"cm","Constantine the Great":"const","Joan of Arc":"joan","Pakal the Great":"pakal","Ramesses II":"ramesses","Sargon the Great":"sargon","Suleiman I":"suleiman","Edward of Woodstock":"edward","Harald Sigurdsson":"harald","Björn Ironside":"bjorn","Afonso I":"afonso","Pepin the Short":"pepin","Mary I":"mary","Matthias Corvinus":"matthias","Margaret I":"margaret","Tamar":"tamar","Catherine I":"catherine","Ivan IV":"ivan","Afonso I.":"afonso","Alexander der Große":"alex","Alexander Newski":"nevsky","Artemisia I.":"art","Assurbanipal":"ash","Björn Eisenseite":"bjorn","Cy":"cy","Choe Yeong":"cy","David IV.":"david","Dschingis Khan":"khan","Edward von Woodstock":"edward","Eleonore von Aquitanien":"eleanor","Elisabeth I.":"elizabeth","Friedrich I.":"fred","Gang Gam-chan":"gamchan","Gilgamesch":"gilga","Harald Hardrada":"harald","Heinrich V.":"henry","Hektor":"hector","Herakleios":"hera","Iwan III.":"ivan","Jeanne d’Arc":"joan","Johann Hunyadi":"john","Justinian I.":"justinian","Karl der Große":"charlemagne","Karl Martell":"cm","Kasimir III.":"casimir","Kleopatra VII.":"cleo","Konstantin der Große":"const","Kyros der Große":"cyrus","Lapu-Lapu":"lapu","Leonidas":"leo","Lü Bu":"lubu","Margarete I.":"margaret","Maria I.":"mary","Mehmed II.":"mehmed","Moctezuma I.":"mocte","Nebukadnezar II.":"nebu","Osman I.":"osman","Pakal der Große":"pakal","Philipp II.":"philip","Pippin der Jüngere":"pepin","Ragnar (alt)":"ragnarold","Ramses II.":"ramesses","Richard I.":"richard","Sargon der Große":"sargon","Sa":"sa","Shapur I.":"shapur","Siyaj Chan":"siyaj","Stephan I.":"stephen","Süleyman I.":"suleiman","Thutmosis III.":"thutmose","Wilhelm I.":"william","Yi Seong-gye":"ysg","Belisarius (Episch)":"beliepic","Boudica (Episch)":"boudicaepic","Hermann (Episch)":"hermannepic","Jeanne d’Arc (Episch)":"joanepic","Katharina":"catherine","Lady Six Sky":"wak","Mathilde von Flandern":"matilda","Perikles":"pericles","Scipio (Episch)":"scipioepic","Sun Tzu (Episch)":"sunepic","Drachenlanzer":"dragonlancer","Schützin":"markswoman","Stadtwächter":"citykeeper","Zenturio":"centurion","Selim I":"selim","Selim I.":"selim","Yi Do":"yido","Yi To":"yido","YiTo":"yido","Queen Tamar of Georgia":"tamar","Kʼinich Janaabʼ Pakal":"pakal","Artus Pendragon":"arthur"};
  const CHAR_ART = { qin: 'qsh', sun: 'suntzu', bq: 'baiqi', ivan: 'ivan', arthur: 'arthur', cc: 'caocao', cm: 'charles' };
  const HN = new Map(); const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  Object.entries(HM_ICON).forEach(([k, v]) => { const a = norm(k); if (!HN.has(a)) HN.set(a, v); const b = norm(k.split(/[ .]/)[0]); if (b.length >= 3 && !HN.has(b)) HN.set(b, v); });
  const heroId = (n) => { n = String(n || '').trim(); if (!n || n === '–') return ''; return HM_ICON[n] || HN.get(norm(n)) || HN.get(norm(n.split(/[ .]/)[0])) || ''; };
  const heroImg = (id) => id ? 'icons/comander/' + id + '.webp' : '';
  const imgErr = "this.onerror=null;this.style.visibility='hidden'";
  const portrait = (name, size, extra = '') => { const id = heroId(name); return id ? `<img class="mw2-por" src="${heroImg(id)}" alt="" onerror="${imgErr}" style="width:${size}px;height:${size}px;${extra}" loading="lazy">` : `<span class="mw2-por mw2-por0" style="width:${size}px;height:${size}px;${extra}">⚔️</span>`; };

  const MAPS = { heroic_anthem: { img: 'icons/map_heroic_anthem.webp', size: 1200, unit: 6, pad: 1.1, n: 'Heroic Anthem' }, mighty_assembly: { img: 'icons/map_mighty_assembly.webp', size: 1200, unit: 6, pad: 1.1, n: 'Mighty Assembly' }, siege_of_orleans: { img: 'icons/map_siege_of_orleans.webp', size: 1200, unit: 6, pad: 1.4, n: 'Siege of Orleans' } };
  const RES = { 1: ['ressourcen/corn.png', 'Nahrung', '#4ade80'], 2: ['ressourcen/wood.png', 'Holz', '#c08a4a'], 3: ['ressourcen/stone.png', 'Stein', '#a8b3c4'], 4: ['ressourcen/gold.png', 'Gold', '#facc15'], 5: ['ressourcen/gems.png', 'Edelsteine', '#f472b6'] };

  // ---------- Stil ----------
  function css() {
    if (document.getElementById('mw2Style')) return;
    const st = document.createElement('style'); st.id = 'mw2Style';
    st.textContent = `
#memoryView .mw2-page{position:relative;border-radius:32px;overflow:hidden;isolation:isolate;min-height:calc(100vh - 140px);background:#05070d;border:1px solid rgba(255,255,255,.06)}
#memoryView .mw2-amb{position:absolute;inset:-12%;z-index:-2;background-size:cover;background-position:center;filter:blur(70px) saturate(1.6) brightness(.55);transform:scale(1.1)}
#memoryView .mw2-amb.fade{animation:mw2AmbIn 1.4s ease forwards}
@keyframes mw2AmbIn{from{opacity:.15}to{opacity:1}}
#memoryView .mw2-amb2{position:absolute;inset:0;z-index:-1;transition:background 1s ease}
#memoryView .mw2-page::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(120% 80% at 50% 0%,transparent 40%,rgba(5,7,13,.85) 100%),linear-gradient(180deg,rgba(5,7,13,.25),rgba(5,7,13,.7))}
#memoryView .mw2-inner{position:relative;padding:34px 20px 40px;display:flex;flex-direction:column;align-items:center}
#memoryView .mw2-hero{text-align:center}
#memoryView .mw2-eye{font-size:.7rem;font-weight:800;letter-spacing:.32em;text-transform:uppercase;color:rgba(253,230,138,.8)}
#memoryView .mw2-h{font-family:Cinzel,serif;font-weight:800;font-size:clamp(2rem,5vw,3rem);line-height:1.1;margin-top:6px;background:linear-gradient(180deg,#fff7d6,#f5c542 55%,#b7830f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 20px rgba(245,197,66,.25))}
#memoryView .mw2-gift{-webkit-text-fill-color:initial;font-size:.8em;display:inline-block;animation:mw2Bob 3s ease-in-out infinite}
@keyframes mw2Bob{50%{transform:translateY(-5px) rotate(-6deg)}}
#memoryView .mw2-yr{font-family:Inter,sans-serif;font-weight:900;letter-spacing:-.03em}
#memoryView .mw2-sub{color:rgba(226,232,240,.6);font-size:.85rem;margin-top:6px}
#memoryView .mw2-bar0{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:22px 0 18px;padding:7px;border-radius:26px;background:rgba(10,13,22,.55);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 12px 40px -18px rgba(0,0,0,.8)}
#memoryView .mw2-pill{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 6px 0 16px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);color:#e2e8f0;font-size:.86rem;font-weight:600;cursor:pointer;transition:all .2s}
#memoryView .mw2-pill:hover{border-color:rgba(245,197,66,.55);background:rgba(245,197,66,.08)}
#memoryView .mw2-pl{color:rgba(226,232,240,.55);font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em}
#memoryView .mw2-pill select{appearance:none;-webkit-appearance:none;background:transparent;border:0;color:#fff;font-weight:700;font-size:.9rem;padding:0 28px 0 4px;height:100%;cursor:pointer;outline:none;background-image:linear-gradient(45deg,transparent 50%,#f5c542 50%),linear-gradient(135deg,#f5c542 50%,transparent 50%);background-position:calc(100% - 14px) 52%,calc(100% - 9px) 52%;background-size:5px 5px;background-repeat:no-repeat}
#memoryView .mw2-pill select option{background:#0c1019;color:#e2e8f0}
#memoryView .mw2-raw{padding:0 18px;background:linear-gradient(180deg,rgba(245,197,66,.18),rgba(245,197,66,.06));border-color:rgba(245,197,66,.35);color:#fde68a}
#memoryView .mw2-center{display:flex;flex-direction:column;align-items:center;width:100%}
#memoryView .mw2-tap{display:flex;align-items:stretch;justify-content:center;width:100%}
#memoryView .mw2-tap #mw2Stage{flex:0 1 430px;margin:0}
#memoryView .mw2-side{flex:1 1 0;min-width:0;max-width:260px;display:flex;align-items:center;background:transparent;border:0;cursor:pointer;color:#fff;padding:0 22px;-webkit-tap-highlight-color:transparent}
#memoryView .mw2-side.l{justify-content:flex-end}
#memoryView .mw2-side.r{justify-content:flex-start}
#memoryView .mw2-side span{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2rem;line-height:1;padding-bottom:4px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);opacity:.55;transition:all .25s}
#memoryView .mw2-side:hover span{opacity:1;background:rgba(255,255,255,.14);border-color:rgba(245,197,66,.55);transform:scale(1.08);box-shadow:0 0 30px -6px rgba(245,197,66,.6)}
@media(max-width:620px){#memoryView .mw2-side{padding:0 4px;flex-basis:0;max-width:44px}#memoryView .mw2-side span{width:34px;height:34px;font-size:1.4rem}}
#mw2Stage.mw2-snap *{animation:none!important;transition:none!important}
#mw2Stage.mw2-snap .in,#mw2Stage.mw2-snap .pop,#mw2Stage.mw2-snap .slideL{opacity:1!important;transform:none!important}
#mw2Stage.mw2-snap .barT>i{width:var(--w)!important}
#mw2Stage.mw2-snap svg .draw{stroke-dashoffset:0!important}
#mw2Stage.mw2-snap svg path[opacity="0"],#mw2Stage.mw2-snap svg circle[opacity="0"]{opacity:1!important}
#mw2Stage.mw2-snap .mw2-bg{transform:none!important;inset:0!important}
#mw2Stage .tw{padding:12px;border-radius:18px;background:rgba(10,12,20,.32);border:1px solid rgba(255,255,255,.08)}
#memoryView .mw2-ctl{display:flex;align-items:center;gap:8px;margin-top:20px;padding:7px;border-radius:999px;background:rgba(10,13,22,.6);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
#memoryView .mw2-cb{height:42px;min-width:42px;padding:0 14px;white-space:nowrap;border-radius:999px;border:1px solid transparent;background:transparent;color:#e2e8f0;font-size:.95rem;font-weight:700;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;justify-content:center;gap:6px}
#memoryView .mw2-cb:hover{background:rgba(255,255,255,.08)}
#memoryView .mw2-play{width:52px;height:52px;min-width:52px;padding:0;background:#fff;color:#07090f;font-size:.85rem;letter-spacing:-.1em;box-shadow:0 0 30px -4px rgba(255,255,255,.5)}
#memoryView .mw2-play:hover{background:#fde68a;transform:scale(1.06)}
#memoryView .mw2-play.paused{letter-spacing:0;font-size:1rem}
#memoryView .mw2-sep{width:1px;height:26px;background:rgba(255,255,255,.12);margin:0 4px}
#memoryView .mw2-save{background:linear-gradient(180deg,#f8d260,#e0a91b);color:#1a1205;font-size:.85rem}
#memoryView .mw2-save:hover{background:linear-gradient(180deg,#fde68a,#f5c542);transform:translateY(-1px)}
#memoryView .mw2-save:disabled{opacity:.6;cursor:wait}
#memoryView .mw2-chap{display:flex;gap:6px;margin-top:16px;max-width:min(760px,100%);overflow-x:auto;padding:4px 24px 8px;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent)}
#memoryView .mw2-chap::-webkit-scrollbar{display:none}
#memoryView .mw2-ch{flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:3px;width:62px;padding:8px 4px;border-radius:16px;border:1px solid transparent;background:transparent;color:rgba(226,232,240,.55);cursor:pointer;transition:all .25s}
#memoryView .mw2-ch:hover{background:rgba(255,255,255,.06);color:#fff}
#memoryView .mw2-chi{font-size:1.25rem;line-height:1;filter:grayscale(.7);opacity:.75;transition:all .25s}
#memoryView .mw2-cht{font-size:.6rem;font-weight:700;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:58px}
#memoryView .mw2-ch.on{background:rgba(255,255,255,.09);border-color:rgba(245,197,66,.45);color:#fde68a;box-shadow:0 6px 20px -8px rgba(245,197,66,.5)}
#memoryView .mw2-ch.on .mw2-chi{filter:none;opacity:1;transform:scale(1.15)}
#memoryView .mw2-empty{margin-top:30px;max-width:460px;text-align:center;padding:50px 26px;border-radius:28px;background:rgba(10,13,22,.55);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);color:#cbd5e1}
#memoryView .mw2-et{font-family:Cinzel,serif;font-weight:800;font-size:1.3rem;color:#fde68a;margin-top:10px}
#memoryView .mw2-empty p{color:#94a3b8;font-size:.88rem;margin-top:8px}
#memoryView .mw2-spin{width:42px;height:42px;margin:0 auto 14px;border-radius:50%;border:3px solid rgba(245,197,66,.2);border-top-color:#f5c542;animation:mw2Spin 1s linear infinite}
#memoryView .mw2-modal{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,5,10,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .25s}
#memoryView .mw2-modal[hidden]{display:none}
#memoryView .mw2-modal.on{opacity:1}
#memoryView .mw2-sheet{width:min(860px,100%);max-height:86vh;overflow:auto;border-radius:28px;padding:24px;background:linear-gradient(180deg,rgba(20,26,42,.97),rgba(9,12,20,.98));border:1px solid rgba(245,197,66,.18);box-shadow:0 40px 100px -30px rgba(0,0,0,.9);transform:translateY(16px) scale(.98);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
#memoryView .mw2-modal.on .mw2-sheet{transform:none}
#memoryView .mw2-sh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px}
#memoryView .mw2-st{font-family:Cinzel,serif;font-weight:800;font-size:1.4rem;color:#fff;margin-top:4px}
#memoryView .mw2-x{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#e2e8f0;font-size:1rem;cursor:pointer}
#memoryView .mw2-x:hover{border-color:rgba(245,197,66,.6);color:#fde68a}
#memoryView .mw2-grp{margin-top:18px}
#memoryView .mw2-gt{font-size:.72rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(253,230,138,.75);margin-bottom:9px}
#memoryView .mw2-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
@media(max-width:520px){#memoryView .mw2-tiles{grid-template-columns:1fr 1fr}#memoryView .mw2-save>span{display:none}#memoryView .mw2-inner{padding:24px 10px 30px}#memoryView .mw2-sheet{padding:18px}#memoryView .mw2-tile b{font-size:1rem}}
#memoryView .mw2-tile{border-radius:16px;padding:12px 14px;background:linear-gradient(160deg,rgba(255,255,255,.065),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.08)}
#memoryView .mw2-tile b{display:flex;align-items:center;gap:7px;font-size:1.12rem;font-weight:800;color:#fff;line-height:1.25}
#memoryView .mw2-tile b img{width:22px;height:22px;object-fit:contain}
#memoryView .mw2-tile>span{display:block;margin-top:3px;font-size:.66rem;color:#94a3b8;text-transform:uppercase;letter-spacing:.07em;font-weight:700}
#mw2Stage{position:relative;width:100%;max-width:430px;aspect-ratio:9/16;max-height:80vh;min-height:560px;margin:0 auto;border-radius:32px;overflow:hidden;background:#07090f;color:#fff;
  box-shadow:0 40px 80px -30px rgba(0,0,0,.95),0 0 0 1px rgba(255,255,255,.07),0 0 60px -10px var(--glow,rgba(224,169,27,.25));user-select:none;-webkit-user-select:none;cursor:pointer;touch-action:manipulation;transition:box-shadow .8s;font-family:Inter,system-ui,sans-serif}
#mw2Stage .mw2-s{position:absolute;inset:0;overflow:hidden}
#mw2Stage .mw2-bg{position:absolute;inset:-6%;background-size:cover;background-position:center;animation:mw2Ken 14s ease-out forwards;filter:saturate(1.15)}
@keyframes mw2Ken{from{transform:scale(1.12) translate(1.5%,1%)}to{transform:scale(1) translate(0,0)}}
#mw2Stage .mw2-shade{position:absolute;inset:0}
#mw2Stage .mw2-grain{position:absolute;inset:0;opacity:.09;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
#mw2Stage .mw2-c{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:70px 26px 46px;z-index:3}
#mw2Stage .mw2-bars{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:4px;z-index:9}
#mw2Stage .mw2-bar{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden}
#mw2Stage .mw2-bar>i{display:block;height:100%;width:0;background:#fff;box-shadow:0 0 8px #fff}
#mw2Stage .mw2-head{position:absolute;top:24px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;z-index:9;font-size:.7rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.9}
#mw2Stage .mw2-head img{width:22px;height:22px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;border:1px solid rgba(255,255,255,.4)}
#mw2Stage .mw2-hint{position:absolute;bottom:14px;left:0;right:0;text-align:center;font-size:.68rem;opacity:.55;z-index:9}
#mw2Stage .in{opacity:0;transform:translateY(22px);animation:mw2In .8s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes mw2In{to{opacity:1;transform:none}}
#mw2Stage .pop{opacity:0;transform:scale(.55);animation:mw2Pop .9s cubic-bezier(.2,1.5,.3,1) forwards}
@keyframes mw2Pop{to{opacity:1;transform:none}}
#mw2Stage .slideL{opacity:0;transform:translateX(60px);animation:mw2SL 1.1s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes mw2SL{to{opacity:1;transform:none}}
#mw2Stage .kick{font-size:.78rem;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:var(--acc,#fde68a)}
#mw2Stage .big{font-weight:900;line-height:.92;letter-spacing:-.045em;font-size:clamp(3.2rem,16vw,5.2rem);
  background:linear-gradient(180deg,#fff 30%,var(--acc,#fde68a));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 24px rgba(0,0,0,.45))}
#mw2Stage .big small{font-size:.38em;letter-spacing:-.01em}
#mw2Stage .ttl{font-family:Cinzel,serif;font-weight:800;font-size:clamp(1.7rem,8vw,2.4rem);line-height:1.05;text-shadow:0 4px 24px rgba(0,0,0,.6)}
#mw2Stage .sub{font-size:1.05rem;font-weight:700;opacity:.95}
#mw2Stage .note{font-size:.86rem;opacity:.8}
#mw2Stage .grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#mw2Stage .grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
#mw2Stage .chip{padding:11px 12px;border-radius:16px;background:rgba(10,12,20,.45);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#mw2Stage .chip b{display:block;font-size:1.22rem;font-weight:900;letter-spacing:-.02em}
#mw2Stage .chip span{display:block;font-size:.64rem;font-weight:700;opacity:.75;text-transform:uppercase;letter-spacing:.07em;margin-top:2px}
#mw2Stage .mw2-por{border-radius:50%;object-fit:cover;object-position:top;border:2px solid rgba(255,255,255,.55);box-shadow:0 8px 24px rgba(0,0,0,.5);background:#1a2030;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center}
#mw2Stage .mw2-por0{font-size:1.2rem}
#mw2Stage .ava{width:128px;height:128px;border-radius:50%;padding:5px;background:conic-gradient(from 0deg,#f5c542,#f472b6,#8b5cf6,#38bdf8,#f5c542);animation:mw2Spin 6s linear infinite}
#mw2Stage .ava>img,#mw2Stage .ava>span{width:100%;height:100%;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;background:#0c1019;font-size:3rem;animation:mw2Spin 6s linear infinite reverse}
@keyframes mw2Spin{to{transform:rotate(360deg)}}
#mw2Stage .art{position:absolute;right:-30px;bottom:0;height:78%;max-width:none;z-index:2;filter:drop-shadow(0 0 40px var(--acc,#f5c542)) drop-shadow(0 20px 30px rgba(0,0,0,.6));-webkit-mask-image:linear-gradient(180deg,#000 75%,transparent);mask-image:linear-gradient(180deg,#000 75%,transparent)}
#mw2Stage .glowP{box-shadow:0 0 0 3px rgba(255,255,255,.7),0 0 50px 8px var(--acc,#f5c542)!important}
#mw2Stage .row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:rgba(10,12,20,.42);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px)}
#mw2Stage .rk{font-weight:900;font-size:1.5rem;width:26px;text-align:center;color:var(--acc,#fde68a)}
#mw2Stage .barT{height:6px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:5px}
#mw2Stage .barT>i{display:block;height:100%;border-radius:6px;width:0;background:linear-gradient(90deg,var(--acc,#f5c542),#fff);animation:mw2Grow 1.4s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes mw2Grow{to{width:var(--w)}}
#mw2Stage .orb{position:absolute;border-radius:50%;filter:blur(50px);opacity:.55;pointer-events:none;animation:mw2Orb 10s ease-in-out infinite alternate}
@keyframes mw2Orb{to{transform:translate(40px,-50px) scale(1.25)}}
#mw2Stage .spark{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;opacity:0;animation:mw2Spark linear infinite}
@keyframes mw2Spark{0%{opacity:0;transform:translateY(0)}15%{opacity:.9}100%{opacity:0;transform:translateY(-220px)}}
#mw2Stage .fall{position:absolute;top:-60px;width:38px;height:38px;object-fit:contain;z-index:1;animation:mw2Fall linear forwards;filter:drop-shadow(0 6px 8px rgba(0,0,0,.5))}
@keyframes mw2Fall{to{transform:translateY(calc(var(--h) + 120px)) rotate(var(--r))}}
#mw2Stage svg .draw{stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:mw2Draw 2s .5s cubic-bezier(.4,.1,.2,1) forwards}
@keyframes mw2Draw{to{stroke-dashoffset:0}}
#mw2Stage .mapBox{position:relative;width:100%;aspect-ratio:1;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,.15);box-shadow:0 20px 50px rgba(0,0,0,.6)}
#mw2Stage .mapBox img,#mw2Stage .mapBox canvas{position:absolute;inset:0;width:100%;height:100%}
#mw2Stage .mapBox img{filter:brightness(.55) saturate(.8)}
#mw2Stage .shine{background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.55) 50%,transparent 70%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;animation:mw2Shine 3.5s 1s ease-in-out infinite}
@keyframes mw2Shine{from{background-position:150% 0}to{background-position:-50% 0}}
@media (prefers-reduced-motion:reduce){#mw2Stage *{animation-duration:.01s!important;animation-iteration-count:1!important}}
`;
    document.head.appendChild(st);
  }

  // ---------- Daten laden ----------
  async function pages(mk, max = 20000) { const out = []; for (let f = 0; f < max; f += 1000) { const { data, error } = await mk().range(f, f + 999); if (error) throw error; out.push(...(data || [])); if (!data || data.length < 1000) break; } return out; }
  async function loadData(db, gid, year) {
    const RokAuth = window.RokAuth;
    const a = year + '-01-01', b = year + '-12-31', A = a + 'T00:00:00Z', B = (year + 1) + '-01-01T00:00:00Z', W = { gid, year };
    const safe = (p) => p.then(x => x, e => { console.warn('Memory', e?.message || e); return null; });
    const [lb, ov, barb, res, play, pil1, pil2, mem, set, forts, kIds, kMaps] = await Promise.all([
      safe(db.from('leaderboard').select('user_id,username,alliance_tag,avatar,prof_bg,vip_level,kvk_map').eq('governor_id', String(gid)).maybeSingle().then(r => r.data)),
      safe(db.rpc('rok_overall', { p_player: gid, p_a: a, p_b: b }).then(r => { if (r.error) throw r.error; return r.data; })),
      safe(pages(() => db.from('rok_barb_daily').select('day,march,hero1,hero2,n,chains').eq('player_id', gid).gte('day', a).lte('day', b).order('day'))),
      safe(pages(() => db.from('rok_res_daily').select('day,res_type,total,cnt').eq('player_id', gid).gte('day', a).lte('day', b).order('day'))),
      safe(pages(() => db.from('rok_play').select('start_at,minutes,marches').eq('player_id', gid).gte('start_at', A).lt('start_at', B).order('start_at'))),
      safe(pages(() => db.from('rok_pilot_sess').select('player_id,pilot_name,self_name,n_pvp,kp,acc,a,server_id,map_role').eq('pilot_gov', gid).gte('a', A).lt('a', B))),
      safe(pages(() => db.from('rok_pilot_sess').select('pilot_gov,pilot_name,self_name,n_pvp,kp,acc,a,server_id,map_role').eq('player_id', gid).gte('a', A).lt('a', B))),
      safe(db.from('rok_memory').select('data').eq('governor_id', gid).eq('year', year).maybeSingle().then(r => r.data?.data || null)),
      safe(db.from('rok_mydata_settings').select('settings').eq('user_id', RokAuth?.userId?.() || '').maybeSingle().then(r => r.data?.settings || null)),   // Einstellungen des Betrachters (Admin: Karten seiner Spieler)
      safe(db.from('rok_battles').select('mail_id', { count: 'exact', head: true }).eq('player_id', gid).eq('npc_btype', 2).gte('npc_type', 101).lte('npc_type', 110).gte('battle_start', A).lt('battle_start', B).then(r => { if (r.error) throw r.error; return r.count || 0; })),
      safe(db.from('rok_kvk_ids').select('kvk,map').eq('governor_id', gid).then(r => r.data || [])),
      safe(db.from('rok_kvk_maps').select('c_code,map').then(r => r.data || [])),
    ]);
    Object.assign(W, { forts: forts || 0, lb, ov, barb: barb || [], res: res || [], play: play || [], pil1: (pil1 || []).filter(r => String(r.player_id) !== String(gid)), pil2: (pil2 || []).filter(r => String(r.pilot_gov) !== String(gid)), mem });
    // Karte des Haupt-KvKs: Kartenart aus den My-Data-Einstellungen oder dem Profil, sonst Heroic Anthem
    const hp = (ov?.hp || []).filter(h => +h[0] >= 10000 && +h[1] === 1).sort((x, y) => y[2] - x[2])[0];
    if (hp) {
      // Karte wie im Battles-Bereich: C-Nummer (Server − 2804) → gemeinsame Karten-Tabelle, Eintrag des Accounts, Einstellungen des Betrachters, Profil
      const srv = +hp[0], C = 'C' + (srv - 2804), ok = (m) => (MAPS[m] ? m : '');
      const ids = kIds || [], idC = ids.find(x => String(x.kvk || '').toUpperCase() === C), mp = (kMaps || []).find(x => String(x.c_code || '').toUpperCase() === C) || (kMaps || []).find(x => String(x.c_code || '').toUpperCase() === 'C' + srv);
      const k2 = typeof lb?.kvk_map === 'string' ? lb.kvk_map : lb?.kvk_map?.map;
      const map = ok(mp?.map) || ok(idC?.map) || ok(set?.accKvk?.[String(gid)]?.map) || ok(ids[0]?.map) || ok(k2) || 'heroic_anthem';
      W.heat = { srv, n: +hp[2], map, c: C, pts: null };
      W.heat.pts = await safe(db.rpc('rok_heat_kvk', { p_player: gid, p_srv: srv, p_a: a, p_b: b }).then(r => { if (r.error) throw r.error; return r.data; }));
    }
    return W;
  }

  // ---------- Auswerten ----------
  function compute(W) {
    const S = { gid: W.gid, year: W.year, name: W.lb?.username || W.ov?.nm || String(W.gid), tag: W.lb?.alliance_tag || '', avatar: W.lb?.avatar || '', bg: W.lb?.prof_bg || '', vip: +W.lb?.vip_level || 0 };
    // PvP
    const K = ['day', 'srv', 'role', 'pil', 'n', 'kp', 'ekp', 'ac', 'sd', 'ss', 'sw', 'ed', 'es', 'ew', 'rn', 'rkp', 'rekp', 'reps', 'sec', 'ses', 'bk', 'bt', 't1', 't2'];
    const rows = (W.ov?.d || []).map(a => { const o = {}; K.forEach((k, i) => { o[k] = i === 0 || i === 2 ? a[i] : num(a[i]); }); return o; }).filter(r => !r.pil);
    const ark = rows.filter(r => r.role === 'dungeon'), pv = rows;
    if (pv.length) {
      const D = new Map(); pv.forEach(r => D.set(r.day, (D.get(r.day) || 0) + r.kp));
      const best = [...D.entries()].sort((a, b) => b[1] - a[1])[0], big = pick(pv, r => r.bk);
      S.pvp = { n: sum(pv, r => r.n), kp: sum(pv, r => r.kp), ekp: sum(pv, r => r.ekp), ac: sum(pv, r => r.ac), sd: sum(pv, r => r.sd), ss: sum(pv, r => r.ss), ed: sum(pv, r => r.ed), es: sum(pv, r => r.es),
        days: D.size, best: best ? { day: best[0], kp: best[1] } : null, big: big && big.bk ? { kp: big.bk, t: big.bt * 1000 } : null, foes: num(W.ov?.fn), D };
      // Verlauf: nur das Haupt-KvK (Karte mit den meisten KP), sonst alle Kampftage; lange Zeiträume wochenweise
      const KS = new Map(); pv.filter(r => r.srv >= 10000 && r.role !== 'dungeon').forEach(r => KS.set(r.srv, (KS.get(r.srv) || 0) + r.kp));
      const main = [...KS.entries()].sort((a, b) => b[1] - a[1])[0], DD = new Map(); pv.filter(r => !main || r.srv === main[0]).forEach(r => DD.set(r.day, (DD.get(r.day) || 0) + r.kp));
      const ks = [...DD.keys()].sort(), a = ks[0], b = ks[ks.length - 1], span = (Date.parse(b) - Date.parse(a)) / 864e5, step = span > 70 ? 7 : 1, ser = [];
      for (let t = Date.parse(a); t <= Date.parse(b) && ser.length < 400; t += step * 864e5) { let v = 0; for (let j = 0; j < step; j++) v += DD.get(new Date(t + j * 864e5).toISOString().slice(0, 10)) || 0; ser.push([new Date(t).toISOString().slice(0, 10), v]); }
      S.pvp.ser = ser; S.pvp.week = step === 7;
      const own = S.pvp.sd + S.pvp.ss, en = S.pvp.ed + S.pvp.es; S.pvp.trade = own > 0 ? en / own : null;
    }
    if (ark.length) S.ark = { n: sum(ark, r => r.n), kp: sum(ark, r => r.kp), days: new Set(ark.map(r => r.day)).size };
    if (W.mem?.ark?.games) S.ark = { ...(S.ark || {}), games: +W.mem.ark.games, wins: +W.mem.ark.wins || 0, best: +W.mem.ark.best || 0 };
    // Märsche (Kommandanten-Paare, gleiche Kommandanten in DE/EN werden zusammengelegt)
    const M = new Map();
    Object.entries(W.ov?.m || {}).forEach(([k, v]) => { const ps = k.split(' / ').map(s => s.trim()).filter(s => s && s !== '–'); if (!ps.length) return; const ids = ps.map(p => heroId(p) || norm(p)), key = ids.join('|');
      const o = M.get(key) || M.set(key, { h: ps, ids, n: 0, kp: 0, ekp: 0, my: 0, en: 0 }).get(key); o.n += num(v[0]); o.kp += num(v[1]); o.ekp += num(v[2]); o.my += num(v[3]); o.en += num(v[4]); });
    S.marches = [...M.values()].filter(m => m.kp > 0).sort((a, b) => b.kp - a.kp).map(m => ({ ...m, trade: m.my > 0 ? m.en / m.my : null }));
    S.foe = (W.ov?.f || [])[0] ? { nm: W.ov.f[0][1], kd: kdNum(W.ov.f[0][2]), n: +W.ov.f[0][3], kp: +W.ov.f[0][4] } : null;
    const ne = (W.ov?.fe || [])[0]; S.nem = ne && +ne[5] > 0 ? { nm: ne[1], kd: kdNum(ne[2]), n: +ne[3], ekp: +ne[5] } : null;
    S.kds = Object.entries(W.ov?.k || {}).map(([k, v]) => ({ kd: kdNum(k), n: +v[0], kp: +v[1] })).filter(x => x.kd).sort((a, b) => b.n - a.n).slice(0, 4);
    const H = new Array(24).fill(0); Object.entries(W.ov?.h || {}).forEach(([k, v]) => { H[(+k + offH() + 24) % 24] += num(v); }); S.hours = H.some(x => x) ? H : null;
    // Heatmap
    if (W.heat?.pts?.length) S.heat = { ...W.heat, total: sum(W.heat.pts, p => p[3]) };
    // Barbaren
    if (W.barb.length) {
      let maxL = 0, maxC = 0, cnt = 0, lvS = 0, lvN = 0; const BM = new Map();
      W.barb.forEach(r => { const key = [r.hero1, r.hero2].filter(Boolean).join(' / ') || r.march || '–'; BM.set(key, (BM.get(key) || 0) + num(r.n));
        let ch = r.chains; if (typeof ch === 'string') { try { ch = JSON.parse(ch); } catch { ch = []; } }
        (ch || []).forEach(c => { const L = Array.isArray(c?.[1]) ? c[1] : []; cnt++; if (L.length > maxC) maxC = L.length; L.forEach(l => { l = +l; if (l > maxL) maxL = l; lvS += l; lvN++; }); }); });
      const fav = [...BM.entries()].sort((a, b) => b[1] - a[1])[0];
      S.barb = { n: sum(W.barb, r => r.n), maxL, maxC, chains: cnt, avg: lvN ? lvS / lvN : 0, days: new Set(W.barb.map(r => r.day)).size, fav: fav ? { k: fav[0], n: fav[1] } : null };
    }
    if (W.forts) S.barb = { n: 0, maxC: 0, ...(S.barb || {}), forts: W.forts };
    if (S.barb && !S.barb.n && !S.barb.forts) delete S.barb;
    // Ressourcen
    if (W.res.length) { const T = {}; W.res.forEach(r => { T[+r.res_type] = (T[+r.res_type] || 0) + num(r.total); }); const tot = [1, 2, 3, 4].reduce((s, k) => s + (T[k] || 0), 0);
      if (tot || T[5]) S.res = { T, tot, gems: T[5] || 0, top: [1, 2, 3, 4].sort((a, b) => (T[b] || 0) - (T[a] || 0))[0], trips: sum(W.res.filter(r => +r.res_type !== 5), r => r.cnt) }; }
    // Spielzeit
    if (W.play.length && sum(W.play, r => r.minutes) >= 120) { const HM = new Array(24).fill(0); W.play.forEach(r => { HM[new Date(r.start_at).getHours()] += num(r.minutes); });
      S.play = { min: sum(W.play, r => r.minutes), ses: W.play.length, longest: Math.max(...W.play.map(r => num(r.minutes))), marches: sum(W.play, r => r.marches), H: HM, days: new Set(W.play.map(r => String(r.start_at).slice(0, 10))).size }; }
    // Pilot
    // Pilot: Ark-Kämpfe (Kartenart „dungeon“) zählen nicht; KP getrennt nach KvK (Server ab 10000) und Heimat-Königreich
    const grp = (L, key) => { const R0 = L.filter(r => r.map_role !== 'dungeon'); if (!R0.length) return null; const G = new Map();
      R0.forEach(r => { const k = r[key] || '?', o = G.get(k) || G.set(k, { nm: k, kp: 0, kvk: 0, home: 0, n: 0, ses: 0 }).get(k), v = num(r.kp); o.kp += v; if (+r.server_id >= 10000) o.kvk += v; else o.home += v; o.n += num(r.n_pvp); o.ses++; });
      const P = [...G.values()].filter(x => x.kp > 0).sort((a, b) => b.kp - a.kp); return P.length ? { list: P, kp: sum(P, x => x.kp), kvk: sum(P, x => x.kvk), home: sum(P, x => x.home) } : null; };
    S.pilotFor = grp(W.pil1, 'self_name'); S.pilotBy = grp(W.pil2, 'pilot_name');
    if (!S.pilotFor) delete S.pilotFor; if (!S.pilotBy) delete S.pilotBy;
    // Jahrbuch aus dem Spiel
    if (W.mem) S.mem = W.mem;
    S.type = archetype(S);
    S.empty = !S.pvp && !S.barb && !S.res && !S.play && !S.mem;
    return S;
  }
  function archetype(S) {
    const sc = [
      ['⚔️ Der Kriegsherr', 'Wo gekämpft wird, bist du nicht weit.', (S.pvp?.kp || 0) / 3e8],
      ['🪓 Der Barbarenjäger', 'Kein Barbar ist vor dir sicher.', ((S.barb?.n || 0) + (S.barb?.forts || 0) * 3) / 1500],
      ['🌾 Der Ressourcen-Magnat', 'Deine Lager sind nie leer.', (S.res?.tot || 0) / 6e8],
    ].sort((a, b) => b[2] - a[2]);
    if (!sc[0][2]) return null;
    const night = S.play ? (S.play.H.slice(0, 5).reduce((a, b) => a + b, 0) / Math.max(1, S.play.min)) : 0;
    if (night > 0.3 && S.play.min > 600) return ['🦉 Der Dauerbrenner', 'Wenn andere schlafen, bist du noch online.'];
    if (sc[1][2] > sc[0][2] * 0.7) return ['🛡️ Der Allrounder', 'Kämpfen, farmen, sammeln – du machst alles.'];
    return sc[0];
  }

  // ---------- Folien ----------
  const dl = (i) => `animation-delay:${(0.12 + i * 0.16).toFixed(2)}s`;
  const cnt = (v, mode = 'int') => { if (mode === 'short') { const [a, u] = shortP(v); return `<span data-cnt="${num(v)}" data-m="s">${a}</span>${u ? `<small> <span>${u}</span></small>` : ''}`; } return `<span data-cnt="${num(v)}">${de(v)}</span>`; };
  const chip = (val, label, i) => `<div class="chip in" style="${dl(i)}"><b>${val}</b><span>${label}</span></div>`;
  const orbs = (a, b) => `<div class="orb" style="width:260px;height:260px;background:${a};top:-80px;left:-90px"></div><div class="orb" style="width:300px;height:300px;background:${b};bottom:-110px;right:-100px;animation-delay:-5s"></div>`;
  const sparks = (n = 14) => Array.from({ length: n }, (_, i) => `<i class="spark" style="left:${(i * 37 % 100)}%;bottom:${(i * 23 % 40)}%;animation-duration:${4 + (i % 5)}s;animation-delay:${(i * .43) % 4}s"></i>`).join('');
  const shade = (c1, c2, a = .82) => `linear-gradient(180deg,${c1} 0%,rgba(7,9,15,${a * .55}) 38%,rgba(7,9,15,${a}) 70%,${c2} 100%)`;
  const BG = { thron: 'icons/charbg/thronsaal.webp', nacht: 'icons/charbg/nacht.webp', schlacht: 'icons/charbg/schlachtfeld.webp', lava: 'icons/charbg/lava.webp', wald: 'icons/charbg/wald.webp', burg: 'icons/charbg/burghof.webp', winter: 'icons/charbg/winter.webp', wueste: 'icons/charbg/wueste.webp', wolken: 'icons/charbg/wolken.webp', pagode: 'icons/charbg/pagode.webp', wasser: 'icons/charbg/wasserfall.webp' };

  function slides(S) {
    const L = [], add = (o) => L.push(o);
    const tdays = (m) => m >= 1440 ? de(m / 1440, 1) + ' ' + tr('Tage') : hrsTxt(m);
    // 1 · Intro
    add({ ic: '👑', t: 'Start', acc: '#fde68a', glow: 'rgba(245,197,66,.35)', img: S.bg || BG.thron, sh: shade('rgba(30,20,60,.55)', 'rgba(60,30,10,.95)', .7), fx: orbs('rgba(245,197,66,.55)', 'rgba(147,51,234,.55)') + sparks(18), html: `
      <div class="in" style="${dl(0)};display:flex;justify-content:center"><div class="ava">${S.avatar ? `<img src="${esc(S.avatar)}" alt="">` : '<span>👑</span>'}</div></div>
      <div class="ttl in" style="${dl(1)};text-align:center;margin-top:18px" translate="no">${esc(S.name)}</div>
      ${S.tag ? `<div class="note in" style="${dl(2)};text-align:center;margin-top:4px" translate="no">[${esc(S.tag)}] · ID ${esc(S.gid)}</div>` : ''}
      <div class="kick in" style="${dl(3)};text-align:center;margin-top:34px"><span>Dein Jahr</span></div>
      <div class="big pop" style="${dl(4)};text-align:center;font-size:clamp(5rem,26vw,8rem)"><span class="shine">${S.year}</span></div>
      <div class="sub in" style="${dl(5)};text-align:center;margin-top:8px"><span>in Rise of Kingdoms</span></div>` });
    // 2 · Zeit im Spiel
    if (S.play || S.mem?.online?.hours) {
      const p = S.play, g = S.mem?.online;
      const peak = p ? p.H.indexOf(Math.max(...p.H)) : -1, who = peak < 0 ? '' : peak < 5 ? 'Nachteule' : peak < 10 ? 'Frühaufsteher' : peak < 15 ? 'Mittagspausen-Held' : peak < 20 ? 'Feierabend-Krieger' : 'Nachteule';
      add({ ic: '⏳', t: 'Spielzeit', acc: '#a5f3fc', glow: 'rgba(56,189,248,.35)', img: BG.nacht, sh: shade('rgba(8,30,60,.6)', 'rgba(5,10,30,.97)'), fx: orbs('rgba(56,189,248,.45)', 'rgba(99,102,241,.5)') + sparks(10), html: `
        <div class="kick in" style="${dl(0)}"><span>Zeit im Spiel</span></div>
        ${p ? `<div class="big pop" style="${dl(1)};margin-top:8px">${cnt(p.min / 60)}<small> h</small></div><div class="sub in" style="${dl(2)}"><span>Stunden mit der App erfasst</span></div>` : ''}
        ${g?.hours ? `<div class="chip in" style="${dl(3)};margin-top:14px"><b>${de(g.hours)} h · ${de(g.days || 0)} <span style="display:inline;font-size:.9rem;text-transform:none;letter-spacing:0;opacity:.9">${tr('Login-Tage')}</span></b><span>laut Jahrbuch im Spiel</span></div>` : ''}
        ${p ? `<div style="margin:18px auto 0;width:min(240px,62%)" class="in" data-clock></div>
        <div class="grid3" style="margin-top:14px">${chip(de(p.ses), 'Sitzungen', 4)}${chip(hrsTxt(p.longest), 'Längste Sitzung', 5)}${chip(de(p.marches), 'Märsche losgeschickt', 6)}</div>
        ${who ? `<div class="note in" style="${dl(7)};text-align:center;margin-top:12px">🕐 <span>Deine Lieblingszeit</span>: <b>${peak}–${peak + 1}</b> · <b><span>${who}</span></b></div>` : ''}` : ''}`,
        on: (el) => p && clock(el.querySelector('[data-clock]'), p.H, '#7dd3fc') });
    }
    // 3 · Schlachtfeld
    if (S.pvp?.kp) {
      const P = S.pvp;
      add({ ic: '⚔️', t: 'Kill Points', acc: '#fca5a5', glow: 'rgba(239,68,68,.4)', img: BG.schlacht, sh: shade('rgba(80,10,10,.55)', 'rgba(25,5,5,.97)'), fx: orbs('rgba(239,68,68,.5)', 'rgba(249,115,22,.5)') + sparks(16), html: `
        <div class="kick in" style="${dl(0)}"><span>Auf dem Schlachtfeld</span></div>
        <div class="big pop" style="${dl(1)};margin-top:8px">${cnt(P.kp, 'short')}</div><div class="sub in" style="${dl(2)}"><span>Kill Points</span></div>
        <div class="in" style="${dl(3)};margin-top:16px" data-spark></div>
        <div class="grid2" style="margin-top:14px">${chip(de(P.n), 'Kämpfe', 4)}${chip(short(P.ac), 'Acclaim', 5)}${chip(de(P.days), 'Kampftage', 6)}${chip(de(P.foes), 'verschiedene Gegner', 7)}</div>`,
        on: (el) => spark(el.querySelector('[data-spark]'), P.ser, '#fca5a5', P.week) });
      if (P.best) add({ ic: '🔥', t: 'Bester Tag', acc: '#fde047', glow: 'rgba(250,204,21,.35)', img: BG.lava, sh: shade('rgba(60,20,0,.5)', 'rgba(20,6,0,.97)'), fx: orbs('rgba(250,204,21,.45)', 'rgba(239,68,68,.45)') + sparks(20), html: `
        <div class="kick in" style="${dl(0)}"><span>Dein stärkster Tag</span></div>
        <div class="ttl pop" style="${dl(1)};margin-top:10px;font-size:clamp(2.4rem,12vw,3.4rem)">${dDe(P.best.day)}</div>
        <div class="big in" style="${dl(2)};margin-top:14px">+${cnt(P.best.kp, 'short')}</div><div class="sub in" style="${dl(3)}"><span>Kill Points</span> <span>an einem einzigen Tag</span></div>
        ${P.big ? `<div class="chip in" style="${dl(4)};margin-top:22px"><b>${short(P.big.kp)} KP</b><span><span style="display:inline">${tr('Größter Einzelkampf')}</span> · ${new Date(P.big.t).toLocaleString(isEn() ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span></div>` : ''}` });
    }
    // 4 · Champion (Top-Marsch, mit großem Bild)
    const top = S.marches?.[0];
    if (top) {
      const id1 = top.ids[0], art = CHAR_ART[id1] || CHAR_ART[top.ids[1]], other = CHAR_ART[id1] ? top.h[1] : top.h[0];
      add({ ic: '🦸', t: 'Champion', acc: '#fde68a', glow: 'rgba(245,197,66,.45)', img: BG.burg, sh: 'linear-gradient(90deg,rgba(7,9,15,.95) 0%,rgba(7,9,15,.7) 55%,rgba(7,9,15,.35) 100%),linear-gradient(180deg,rgba(7,9,15,.4),rgba(7,9,15,.9))', fx: orbs('rgba(245,197,66,.45)', 'rgba(234,88,12,.4)') + sparks(12) + (art ? `<img class="art slideL" src="icons/chars/${art}.webp" alt="" onerror="${imgErr}" style="${dl(1)}">` : ''), html: `
        <div style="position:relative;z-index:3;max-width:${art ? '62%' : '100%'}">
          <div class="kick in" style="${dl(0)}"><span>Dein Champion</span></div>
          ${art ? '' : `<div class="pop" style="${dl(1)};margin:14px 0 6px">${portrait(top.h[0], 128, '')}</div>`}
          <div class="ttl in" style="${dl(2)};margin-top:12px" translate="no">${esc(top.h[art && !CHAR_ART[id1] ? 1 : 0])}</div>
          ${top.h[1] ? `<div class="in" style="${dl(3)};display:flex;align-items:center;gap:8px;margin-top:10px">${portrait(other, 40)}<span class="note">+ <span translate="no">${esc(other)}</span></span></div>` : ''}
          <div class="big in" style="${dl(4)};margin-top:22px;font-size:clamp(2.6rem,12vw,3.6rem)">${cnt(top.kp, 'short')}</div><div class="note in" style="${dl(5)}"><span>Kill Points mit diesem Marsch</span></div>
          <div class="grid2" style="margin-top:14px">${chip(de(top.n), 'Kämpfe', 6)}${top.trade != null ? chip(de(top.trade, 2) + ' : 1', 'Trade', 7) : ''}</div>
        </div>` });
    }
    // 5 · Top-Märsche
    if (S.marches?.length > 1) {
      const T = S.marches.slice(0, 5), mx = T[0].kp;
      add({ ic: '🏆', t: 'Top-Märsche', acc: '#c4b5fd', glow: 'rgba(139,92,246,.4)', img: BG.pagode, sh: shade('rgba(40,10,80,.6)', 'rgba(15,5,35,.97)', .88), fx: orbs('rgba(139,92,246,.5)', 'rgba(236,72,153,.45)'), html: `
        <div class="kick in" style="${dl(0)}"><span>Deine Top-Märsche</span></div>
        <div class="note in" style="${dl(0)};margin-bottom:12px"><span>nach Kill Points</span></div>
        <div style="display:grid;gap:8px">${T.map((m, i) => `<div class="row in" style="${dl(i + 1)}"><span class="rk">${i + 1}</span>
          <span style="display:flex">${portrait(m.h[0], 42)}${m.h[1] ? portrait(m.h[1], 42, 'margin-left:-14px') : ''}</span>
          <span style="flex:1;min-width:0"><b style="display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" translate="no">${esc(m.h.join(' / '))}</b>
          <span style="font-size:.74rem;opacity:.8">${short(m.kp)} KP · ${de(m.n)}×</span><div class="barT"><i style="--w:${Math.max(4, m.kp / mx * 100).toFixed(1)}%;${dl(i + 2)}"></i></div></span></div>`).join('')}</div>` });
    }
    // 6 · Gegner
    if (S.foe || S.nem) {
      add({ ic: '🎯', t: 'Rivalen', acc: '#fda4af', glow: 'rgba(244,63,94,.4)', img: BG.winter, sh: shade('rgba(60,0,20,.55)', 'rgba(20,0,8,.97)', .86), fx: orbs('rgba(244,63,94,.45)', 'rgba(59,130,246,.35)'), html: `
        ${S.foe ? `<div class="kick in" style="${dl(0)}"><span>Dein Lieblingsgegner</span></div>
          <div class="ttl pop" style="${dl(1)};margin-top:8px" translate="no">${esc(S.foe.nm)}</div>
          <div class="note in" style="${dl(2)};margin-top:4px">${S.foe.kd ? `<span>Königreich</span> <span translate="no">#${S.foe.kd}</span> · ` : ''}${de(S.foe.n)} <span>Kämpfe gegen ihn</span></div>
          <div class="big in" style="${dl(3)};margin-top:10px;font-size:clamp(2.4rem,11vw,3.2rem)">${cnt(S.foe.kp, 'short')}</div><div class="note in" style="${dl(3)}"><span>KP hast du an ihm verdient</span></div>` : ''}
        ${S.nem ? `<div class="chip in" style="${dl(5)};margin-top:20px"><span style="margin:0 0 4px">😈 <span style="display:inline">${tr('Deine Nemesis')}</span></span><b translate="no">${esc(S.nem.nm)}</b><span style="text-transform:none;letter-spacing:0;font-size:.8rem;opacity:.85">${short(S.nem.ekp)} <span style="display:inline">${tr('KP hat er an dir verdient')}</span></span></div>` : ''}
        ${S.kds.length ? `<div class="note in" style="${dl(6)};margin-top:16px;font-weight:700"><span>Meistbekämpfte Königreiche</span></div><div class="grid2" style="margin-top:8px">${S.kds.map((k, i) => chip('#' + k.kd, de(k.n) + ' ' + tr('Kämpfe'), 7 + i)).join('')}</div>` : ''}` });
    }
    // 7 · Heatmap
    if (S.heat) {
      const m = MAPS[S.heat.map];
      add({ ic: '🗺️', t: 'Karte', acc: '#fdba74', glow: 'rgba(249,115,22,.45)', img: '', sh: 'radial-gradient(circle at 50% 30%,#2a1606,#07090f 70%)', fx: orbs('rgba(249,115,22,.4)', 'rgba(239,68,68,.35)'), html: `
        <div class="kick in" style="${dl(0)}"><span>Hier hast du gekämpft</span></div>
        <div class="note in" style="${dl(0)};margin-bottom:12px"><span>Auf der KvK-Karte</span> ${esc(m.n)} · C${S.heat.srv >= 10000 ? S.heat.srv - 2804 : S.heat.srv}</div>
        <div class="mapBox pop" style="${dl(1)}"><img src="${m.img}" alt=""><canvas data-heat></canvas></div>
        <div class="sub in" style="${dl(3)};margin-top:14px;text-align:center"><b>${de(S.heat.total)}</b> <span>Kampfpunkte auf der Karte</span></div>`,
        on: (el) => heat(el.querySelector('[data-heat]'), S.heat, m) });
    }
    // 8 · Trade + Uhrzeit
    if (S.pvp && (S.pvp.ed + S.pvp.es) > 0) {
      const en = S.pvp.ed + S.pvp.es, own = S.pvp.sd + S.pvp.ss, mx = Math.max(en, own, 1), pk = S.hours ? S.hours.indexOf(Math.max(...S.hours)) : -1;
      add({ ic: '⚖️', t: 'Trade', acc: '#86efac', glow: 'rgba(34,197,94,.35)', img: BG.wolken, sh: shade('rgba(5,40,20,.6)', 'rgba(3,15,8,.97)', .88), fx: orbs('rgba(34,197,94,.4)', 'rgba(20,184,166,.4)'), html: `
        <div class="kick in" style="${dl(0)}"><span>Der Trade</span></div>
        ${S.pvp.trade != null ? `<div class="big pop" style="${dl(1)};margin-top:8px">${de(S.pvp.trade, S.pvp.trade >= 10 ? 0 : 1)}<small> : 1</small></div><div class="sub in" style="${dl(2)}"><span>für jeden eigenen Verlust</span></div>` : ''}
        <div style="margin-top:16px;display:grid;gap:10px">
          <div class="in" style="${dl(3)}"><div class="note"><b>${short(en)}</b> · <span>Gegner tot + schwer verwundet</span></div><div class="barT" style="height:12px"><i style="--w:${(en / mx * 100).toFixed(1)}%;${dl(4)}"></i></div></div>
          <div class="in" style="${dl(4)}"><div class="note"><b>${short(own)}</b> · <span>eigene tot + schwer verwundet</span></div><div class="barT" style="height:12px"><i style="--w:${Math.max(1, own / mx * 100).toFixed(1)}%;background:linear-gradient(90deg,#f87171,#fff);${dl(5)}"></i></div></div></div>
        ${S.hours ? `<div class="kick in" style="${dl(6)};margin-top:22px"><span>Wann du kämpfst</span></div><div style="margin:10px auto 0;width:min(200px,55%)" class="in" data-clock></div>
          <div class="note in" style="${dl(7)};text-align:center;margin-top:8px"><span>Die meisten KP um</span> <b>${pk}–${pk + 1}</b></div>` : ''}`,
        on: (el) => S.hours && clock(el.querySelector('[data-clock]'), S.hours, '#86efac') });
    }
    // 9 · Barbaren + Forts
    if (S.barb) {
      const B = S.barb, fh = B.fav ? B.fav.k.split(' / ') : [];
      add({ ic: '🪓', t: 'Barbaren', acc: '#bef264', glow: 'rgba(132,204,22,.38)', img: BG.wald, sh: shade('rgba(20,50,5,.55)', 'rgba(5,15,3,.97)'), fx: orbs('rgba(132,204,22,.45)', 'rgba(234,179,8,.4)') + sparks(10), html: `
        <div class="kick in" style="${dl(0)}"><span>Barbaren + Forts</span></div>
        <div class="big pop" style="${dl(1)};margin-top:8px">${cnt(B.n + (B.forts || 0))}</div><div class="sub in" style="${dl(2)}"><span>besiegt</span></div>
        <div class="grid2" style="margin-top:18px">${chip('🪓 ' + de(B.n), 'Barbaren', 3)}${chip('🏰 ' + de(B.forts || 0), 'Forts', 4)}</div>
        ${B.maxC ? `<div class="grid2" style="margin-top:8px">${chip(de(B.maxC) + '×', 'Längste Kette', 5)}${B.days ? chip(de(B.days), 'Barbaren-Tage', 6) : ''}</div>` : ''}
        ${B.fav ? `<div class="row in" style="${dl(7)};margin-top:14px"><span style="display:flex">${portrait(fh[0], 46)}${fh[1] ? portrait(fh[1], 46, 'margin-left:-14px') : ''}</span><span style="flex:1;min-width:0"><span class="note"><span>Dein Barbaren-Marsch</span></span><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" translate="no">${esc(B.fav.k)}</b><span class="note">${de(B.fav.n)} <span>Barbaren</span></span></span></div>` : ''}` });
    }
    // 10 · Ressourcen (Icons regnen herunter)
    if (S.res?.tot) {
      const R = S.res, mx = Math.max(...[1, 2, 3, 4].map(k => R.T[k] || 0), 1);
      add({ ic: '🌾', t: 'Ressourcen', acc: '#fde68a', glow: 'rgba(250,204,21,.38)', img: BG.wueste, sh: shade('rgba(60,40,0,.5)', 'rgba(20,12,0,.97)', .85), fx: orbs('rgba(250,204,21,.4)', 'rgba(74,222,128,.35)') + '<div data-rain style="position:absolute;inset:0;overflow:hidden"></div>', html: `
        <div class="kick in" style="${dl(0)}"><span>Deine Sammeltrupps</span></div>
        <div class="big pop" style="${dl(1)};margin-top:8px">${cnt(R.tot, 'short')}</div><div class="sub in" style="${dl(2)}"><span>Ressourcen gesammelt</span></div>
        <div style="display:grid;gap:9px;margin-top:18px">${[1, 2, 3, 4].filter(k => R.T[k]).map((k, i) => `<div class="row in" style="${dl(3 + i)};padding:7px 10px"><img src="icons/${RES[k][0]}" alt="" style="width:30px;height:30px;object-fit:contain" onerror="${imgErr}">
          <span style="flex:1"><span style="display:flex;justify-content:space-between;font-size:.82rem"><b><span>${RES[k][1]}</span></b><b>${short(R.T[k])}</b></span><div class="barT"><i style="--w:${(R.T[k] / mx * 100).toFixed(1)}%;background:linear-gradient(90deg,${RES[k][2]},#fff);${dl(4 + i)}"></i></div></span></div>`).join('')}</div>
        ${R.gems ? `<div class="chip in" style="${dl(8)};margin-top:12px;display:flex;align-items:center;gap:10px"><img src="icons/ressourcen/gems.png" alt="" style="width:30px;height:30px"><span style="margin:0;font-size:.85rem;text-transform:none;letter-spacing:0;opacity:1"><b style="display:inline;font-size:1.1rem">${de(R.gems)}</b> <span style="display:inline">${tr('Edelsteine')}</span></span></div>` : ''}`,
        on: (el) => rain(el.querySelector('[data-rain]'), [1, 2, 3, 4, 5].filter(k => R.T[k]).map(k => 'icons/' + RES[k][0])) });
    }
    // 11 · Teamwork / Pilot (ohne Ark, KP nach KvK und Heimat)
    if (S.pilotFor || S.pilotBy) {
      const side = (P, title, line, i0) => `<div class="tw in" style="${dl(i0)}"><div class="note" style="font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:.68rem"><span>${title}</span></div>
          <div style="display:flex;align-items:baseline;gap:8px;margin-top:2px"><b style="font-size:1.9rem;font-weight:900;letter-spacing:-.03em">${short(P.kp)}</b><span class="note">KP</span></div>
          <div class="note" style="margin-top:4px;display:flex;gap:14px;flex-wrap:wrap"><span>⚔️ <span>KvK</span> <b>${short(P.kvk)}</b></span><span>🏠 <span>Heimat-Königreich</span> <b>${short(P.home)}</b></span></div>
          <div style="display:grid;gap:6px;margin-top:10px">${P.list.slice(0, line).map((x, i) => `<div class="row in" style="${dl(i0 + 3 + i)};padding:6px 12px"><span translate="no" style="flex:1;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.nm)}</span><b style="font-size:.85rem">${short(x.kp)}</b></div>`).join('')}</div></div>`;
      const two = S.pilotFor && S.pilotBy;
      add({ ic: '🤝', t: 'Teamwork', acc: '#7dd3fc', glow: 'rgba(14,165,233,.38)', img: BG.wasser, sh: shade('rgba(0,30,60,.55)', 'rgba(0,8,20,.97)', .86), fx: orbs('rgba(14,165,233,.45)', 'rgba(168,85,247,.35)'), html: `
        <div class="kick in" style="${dl(0)}"><span>Teamwork</span></div><div class="note in" style="${dl(0)};margin-bottom:10px"><span>ohne Ark of Osiris</span></div>
        ${S.pilotFor ? side(S.pilotFor, 'Du hast für andere gesteuert', two ? 2 : 4, 1) : ''}
        ${S.pilotBy ? `<div style="margin-top:${two ? 14 : 0}px">${side(S.pilotBy, 'Andere haben für dich gesteuert', two ? 2 : 4, 7)}</div>` : ''}` });
    }
    // 12 · Ark
    if (S.ark) {
      const K2 = S.ark;
      add({ ic: '🏛️', t: 'Ark', acc: '#fcd34d', glow: 'rgba(245,158,11,.4)', img: BG.wueste, sh: shade('rgba(70,40,0,.45)', 'rgba(25,12,0,.97)'), fx: orbs('rgba(245,158,11,.45)', 'rgba(14,165,233,.35)') + sparks(10), html: `
        <div class="kick in" style="${dl(0)}"><span>Ark of Osiris</span></div>
        ${K2.n ? `<div class="big pop" style="${dl(1)};margin-top:8px">${cnt(K2.kp, 'short')}</div><div class="sub in" style="${dl(2)}"><span>Kill Points</span> · ${de(K2.n)} <span>Kämpfe in der Arche</span></div>` : ''}
        ${K2.games ? `<div class="grid3" style="margin-top:18px">${chip(de(K2.games), 'Spiele', 3)}${chip(de(K2.wins), 'Siege', 4)}${K2.best ? chip(short(K2.best), 'Bestwert', 5) : ''}</div>` : ''}` });
    }
    // 13 · Jahrbuch aus dem Spiel
    if (S.mem) {
      const m = S.mem, tops = [['killDiff', '⚔️', 'Kill Points'], ['gather', '🌾', 'Gesammelt'], ['chat', '💬', 'Chatnachrichten']].filter(t => m.top?.[t[0]] > 0);
      const topTxt = (v) => { const p = v * 100; return 'Top ' + de(p, p < .1 ? 3 : p < 1 ? 2 : 1) + ' %'; };
      add({ ic: '📖', t: 'Jahrbuch', acc: '#f0abfc', glow: 'rgba(217,70,239,.38)', img: BG.thron, sh: shade('rgba(60,0,60,.55)', 'rgba(20,0,20,.97)', .86), fx: orbs('rgba(217,70,239,.45)', 'rgba(245,197,66,.35)') + sparks(12), html: `
        <div class="kick in" style="${dl(0)}"><span>Dein Jahrbuch</span></div>
        ${m.cmd?.name ? `<div class="in" style="${dl(1)};display:flex;align-items:center;gap:12px;margin-top:12px">${portrait(m.cmd.name, 64)}<span><span class="note">⭐</span> <b class="sub" translate="no">${esc(isEn() && m.cmd.name_en ? m.cmd.name_en : m.cmd.name)}</b></span></div>` : ''}
        <div class="grid2" style="margin-top:14px">${m.online?.hours ? chip(de(m.online.hours) + ' h', 'Online', 2) : ''}${m.online?.days ? chip(de(m.online.days), 'Login-Tage', 3) : ''}${m.barb?.kills ? chip(de(m.barb.kills), 'Barbaren', 4) : ''}${m.online?.chat ? chip(de(m.online.chat), 'Chatnachrichten', 5) : ''}</div>
        ${tops.length ? `<div style="display:grid;gap:7px;margin-top:12px">${tops.map((t, i) => `<div class="row in" style="${dl(6 + i)};padding:8px 12px"><span style="flex:1">${t[1]} <span>${t[2]}</span></span><b>${topTxt(m.top[t[0]])}</b></div>`).join('')}<div class="note in" style="${dl(9)};text-align:right"><span>aller Statthalter</span></div></div>` : ''}` });
    }
    // 14 · Spielertyp
    if (S.type) add({ ic: '🎭', t: 'Spielertyp', acc: '#fde68a', glow: 'rgba(245,197,66,.5)', img: BG.lava, sh: 'radial-gradient(circle at 50% 45%,rgba(60,30,0,.35),rgba(7,9,15,.96) 72%)', fx: orbs('rgba(245,197,66,.5)', 'rgba(236,72,153,.45)') + sparks(24), html: `
      <div class="kick in" style="${dl(0)};text-align:center"><span>Dein Spielertyp</span></div>
      <div class="pop" style="${dl(1)};text-align:center;font-size:6.5rem;line-height:1;margin-top:20px;filter:drop-shadow(0 0 30px rgba(245,197,66,.7))">${S.type[0].split(' ')[0]}</div>
      <div class="ttl in" style="${dl(2)};text-align:center;margin-top:18px"><span>${S.type[0]}</span></div>
      <div class="sub in" style="${dl(3)};text-align:center;margin-top:10px;opacity:.85"><span>${S.type[1]}</span></div>` });
    // 15 · Zusammenfassung
    const tiles = summaryTiles(S);
    add({ ic: '✨', t: 'Fazit', acc: '#fde68a', glow: 'rgba(245,197,66,.45)', img: S.bg || BG.thron, sh: 'linear-gradient(180deg,rgba(7,9,15,.55),rgba(7,9,15,.93) 45%,rgba(7,9,15,.98))', fx: orbs('rgba(245,197,66,.45)', 'rgba(147,51,234,.45)'), html: `
      <div class="in" style="${dl(0)};display:flex;align-items:center;gap:12px">
        <div class="ava" style="width:74px;height:74px;padding:3px">${S.avatar ? `<img src="${esc(S.avatar)}" alt="">` : '<span style="font-size:1.8rem">👑</span>'}</div>
        <div style="min-width:0"><div class="kick"><span>Dein Jahr in einem Bild</span></div><div class="ttl" style="font-size:1.5rem" translate="no">${esc(S.name)}</div>${S.type ? `<div class="note" style="color:#fde68a;font-weight:700"><span>${S.type[0]}</span></div>` : ''}</div></div>
      ${top ? `<div class="row in" style="${dl(1)};margin-top:14px"><span style="display:flex">${portrait(top.h[0], 44)}${top.h[1] ? portrait(top.h[1], 44, 'margin-left:-14px') : ''}</span><span style="flex:1;min-width:0"><span class="note"><span>Top-Marsch</span></span><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" translate="no">${esc(top.h.join(' / '))}</b></span></div>` : ''}
      <div class="grid2" style="margin-top:12px">${tiles.map((t, i) => chip(t[0], t[1], 2 + i)).join('')}</div>
      <div class="note in" style="${dl(10)};text-align:center;margin-top:14px;font-size:.72rem" translate="no">Wiz fan Club · Memory ${S.year}</div>` });
    return L;
  }
  function summaryTiles(S) {
    return [S.pvp?.kp && [short(S.pvp.kp), 'Kill Points'], S.pvp?.n && [de(S.pvp.n), 'Kämpfe'], S.pvp?.trade != null && [de(S.pvp.trade, 1) + ' : 1', 'Trade'], S.barb && [de(S.barb.n + (S.barb.forts || 0)), 'Barbaren + Forts'],
      S.res?.tot && [short(S.res.tot), 'Gesammelt'], S.play && [hrsTxt(S.play.min), 'Online'], S.pvp?.ac && [short(S.pvp.ac), 'Acclaim'], S.heat && [de(S.heat.total), 'Kampfpunkte auf der Karte']].filter(Boolean).slice(0, 6);
  }

  // ---------- Animationen und Grafiken ----------
  function countUp(root) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('[data-cnt]').forEach((el) => {
      const to = +el.dataset.cnt || 0, s = el.dataset.m === 's', div = Math.abs(to) >= 1e9 ? 1e9 : Math.abs(to) >= 1e6 ? 1e6 : 1e3, fin = el.textContent, t0 = performance.now() + 250, dur = 1500;
      const step = (now) => { if (!el.isConnected) return; const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 4), v = to * e;
        el.textContent = p >= 1 ? fin : s && Math.abs(to) >= 1e4 ? de(v / div, 1) : de(v); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
  function spark(box, ser, col, week) {
    if (!box || !ser || ser.length < 2) return; const W = 360, H = 90, mx = Math.max(...ser.map(x => x[1]), 1), dx = W / (ser.length - 1);
    const pts = ser.map((x, i) => [i * dx, H - 6 - x[1] / mx * (H - 14)]), d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '), bi = ser.findIndex(x => x[1] === mx);
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H + 14}" style="width:100%;height:auto;overflow:visible"><defs><linearGradient id="mw2g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L ${W} ${H} L 0 ${H} Z" fill="url(#mw2g)" opacity="0" style="animation:mw2In 1s 1.6s forwards"/><path class="draw" d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" style="--len:${W * 3}"/>
      <circle cx="${pts[bi][0]}" cy="${pts[bi][1]}" r="5" fill="#fff" opacity="0" style="animation:mw2In .5s 2.3s forwards;filter:drop-shadow(0 0 6px ${col})"/>
      <text x="0" y="${H + 13}" fill="#fff" opacity=".6" font-size="10">${dDe(ser[0][0]).slice(0, 5)}</text><text x="${W}" y="${H + 13}" fill="#fff" opacity=".6" font-size="10" text-anchor="end">${dDe(ser[ser.length - 1][0]).slice(0, 5)}</text></svg>
      <div class="note" style="text-align:center;margin-top:2px;font-size:.7rem"><span>${week ? 'Kill Points pro Woche' : 'Kill Points pro Tag'}</span></div>`;
  }
  function clock(box, H, col) {
    if (!box) return; const mx = Math.max(...H, 1), R0 = 42, R1 = 96, c = 110;
    const bars = H.map((v, i) => { const a = (i / 24) * Math.PI * 2 - Math.PI / 2 + Math.PI / 24, r = R0 + 6 + (v / mx) * (R1 - R0 - 6), x1 = c + Math.cos(a) * R0, y1 = c + Math.sin(a) * R0, x2 = c + Math.cos(a) * r, y2 = c + Math.sin(a) * r;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-opacity="${(.25 + v / mx * .75).toFixed(2)}" stroke-width="7" stroke-linecap="round" class="draw" style="--len:80;animation-delay:${(.4 + i * .03).toFixed(2)}s"/>`; }).join('');
    const lab = [0, 6, 12, 18].map(h => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2, x = c + Math.cos(a) * 28, y = c + Math.sin(a) * 28 + 3; return `<text x="${x}" y="${y}" fill="#fff" opacity=".7" font-size="10" text-anchor="middle">${h}</text>`; }).join('');
    box.innerHTML = `<svg viewBox="0 0 220 220" style="width:100%;height:auto"><circle cx="${c}" cy="${c}" r="${R1 + 6}" fill="rgba(0,0,0,.25)" stroke="rgba(255,255,255,.12)"/><circle cx="${c}" cy="${c}" r="${R0 - 4}" fill="rgba(255,255,255,.05)"/>${bars}${lab}</svg>`;
  }
  function heat(cv, h, m) {
    if (!cv) return; const box = cv.parentElement, W = box.clientWidth || 360, dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = W * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const p = (m.pad || 0) / 100, P = h.pts.map(a => { const gx = (+a[0] + .5) * 18, gy = (+a[1] + .5) * 18, u = gx / m.unit / m.size, v = gy / m.unit / m.size; return [(p + u * (1 - 2 * p)) * W, (p + (1 - v) * (1 - 2 * p)) * W, +a[3]]; }).sort((a, b) => a[2] - b[2]);
    const mx = Math.max(...P.map(q => q[2]), 1), t0 = performance.now() + 500, dur = 1800;
    const draw = (now) => { if (!cv.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / dur)), n = Math.floor(P.length * k); x.clearRect(0, 0, W, W); x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) { const [px, py, c] = P[i], s = Math.sqrt(c / mx), r = 4 + s * 18, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,${Math.round(220 - s * 170)},60,${(.35 + s * .6).toFixed(2)})`); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
      if (k < 1) requestAnimationFrame(draw); };
    requestAnimationFrame(draw);
  }
  function rain(box, imgs) {
    if (!box || !imgs.length || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return; const H = box.clientHeight || 700; let n = 0;
    const one = () => { if (!box.isConnected || n++ > 46) return; const im = document.createElement('img'); im.className = 'fall'; im.src = imgs[n % imgs.length]; im.alt = '';
      im.style.left = (Math.random() * 92) + '%'; im.style.setProperty('--h', H + 'px'); im.style.setProperty('--r', (Math.random() * 540 - 270).toFixed(0) + 'deg'); im.style.animationDuration = (2.6 + Math.random() * 2.4).toFixed(2) + 's'; im.style.opacity = (.55 + Math.random() * .45).toFixed(2); im.style.width = im.style.height = (26 + Math.random() * 22).toFixed(0) + 'px';
      box.appendChild(im); im.addEventListener('animationend', () => im.remove()); setTimeout(one, 90 + Math.random() * 140); };
    setTimeout(one, 300);
  }

  // ---------- Aktuelle Folie als Bild speichern ----------
  async function loadH2I() { if (window.htmlToImage) return; await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js'; s.onload = ok; s.onerror = () => no(new Error('html-to-image')); document.head.appendChild(s); }); }
  async function saveSlide(stg, S, i, t) {
    await loadH2I(); try { await document.fonts?.ready; } catch {}
    stg.classList.add('mw2-snap'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const skip = ['mw2-bars', 'mw2-hint', 'mw2-pos', 'fall', 'spark', 'mw2-grain'];
      const url = await window.htmlToImage.toPng(stg, { pixelRatio: Math.max(2, 1080 / (stg.clientWidth || 430)), backgroundColor: '#07090f', filter: (n) => !(n.classList && skip.some(c => n.classList.contains(c))) });
      const a = document.createElement('a'); a.download = `memory-${S.year}-${(S.name || 'rok').replace(/[^\w-]+/g, '')}-${String(i + 1).padStart(2, '0')}-${String(t || '').replace(/[^\w-]+/g, '').toLowerCase() || 'folie'}.png`; a.href = url; document.body.appendChild(a); a.click(); a.remove();
    } finally { stg.classList.remove('mw2-snap'); }
  }

  // ---------- Fallback: Zusammenfassung als Bild (1080 × 1920), falls html-to-image nicht lädt ----------
  const loadImg = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function saveImage(S) {
    try { await document.fonts?.ready; } catch {}
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), top = S.marches?.[0];
    const [bg, av, p1, p2, art] = await Promise.all([loadImg(S.bg || BG.thron), loadImg(S.avatar), loadImg(top && heroImg(heroId(top.h[0]))), loadImg(top?.h[1] && heroImg(heroId(top.h[1]))), loadImg(top && CHAR_ART[top.ids[0]] ? 'icons/chars/' + CHAR_ART[top.ids[0]] + '.webp' : '')]);
    x.fillStyle = '#07090f'; x.fillRect(0, 0, W, H);
    if (bg) { const s = Math.max(W / bg.width, H / bg.height); x.globalAlpha = .55; x.filter = 'blur(6px) saturate(1.2)'; x.drawImage(bg, (W - bg.width * s) / 2, (H - bg.height * s) / 2, bg.width * s, bg.height * s); x.filter = 'none'; x.globalAlpha = 1; }
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(7,9,15,.35)'); g.addColorStop(.45, 'rgba(7,9,15,.85)'); g.addColorStop(1, 'rgba(7,9,15,.98)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const blob = (cx, cy, r, col) => { const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H); };
    blob(150, 200, 560, 'rgba(245,197,66,.28)'); blob(950, 1700, 650, 'rgba(147,51,234,.32)');
    if (art) { const h2 = 820, w2 = art.width * h2 / art.height; x.globalAlpha = .5; x.drawImage(art, W - w2 + 140, 330, w2, h2); x.globalAlpha = 1; const fg = x.createLinearGradient(0, 850, 0, 1150); fg.addColorStop(0, 'rgba(7,9,15,0)'); fg.addColorStop(1, 'rgba(7,9,15,1)'); x.fillStyle = fg; x.fillRect(0, 850, W, 300); }
    const circ = (im, cx, cy, r, ring) => { x.save(); if (ring) { const rg = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); rg.addColorStop(0, '#f5c542'); rg.addColorStop(.5, '#f472b6'); rg.addColorStop(1, '#38bdf8'); x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r + ring, 0, 7); x.fill(); }
      x.beginPath(); x.arc(cx, cy, r, 0, 7); x.closePath(); x.clip(); if (im) { const s = Math.max(2 * r / im.width, 2 * r / im.height); x.drawImage(im, cx - im.width * s / 2, cy - r, im.width * s, im.height * s); } else { x.fillStyle = '#1a2030'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); } x.restore(); };
    circ(av, 190, 250, 105, 10);
    x.fillStyle = '#fff'; x.textBaseline = 'top'; x.font = '800 34px Inter, sans-serif'; x.globalAlpha = .8; x.fillText(('WIZ FAN CLUB · MEMORY ' + S.year), 330, 160); x.globalAlpha = 1;
    x.font = '800 74px Cinzel, serif'; x.fillText(S.name, 330, 205, 700); if (S.tag) { x.font = '600 34px Inter, sans-serif'; x.globalAlpha = .75; x.fillText('[' + S.tag + ']', 332, 300); x.globalAlpha = 1; }
    x.font = '900 260px Inter, sans-serif'; const yg = x.createLinearGradient(0, 420, 0, 680); yg.addColorStop(0, '#fff'); yg.addColorStop(1, '#f5c542'); x.fillStyle = yg; x.fillText(String(S.year), 80, 420);
    if (S.type) { x.fillStyle = '#fde68a'; x.font = '800 60px Inter, sans-serif'; x.fillText(tr(S.type[0]), 90, 720, 900); x.fillStyle = '#fff'; x.globalAlpha = .8; x.font = '500 34px Inter, sans-serif'; x.fillText(tr(S.type[1]), 90, 800, 900); x.globalAlpha = 1; }
    let y = 900;
    if (top) { x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); (x.roundRect ? x.roundRect(80, y, 920, 170, 34) : x.rect(80, y, 920, 170)); x.fill(); circ(p1, 175, y + 85, 58, 4); if (p2) circ(p2, 265, y + 85, 58, 4);
      x.fillStyle = '#fff'; x.globalAlpha = .7; x.font = '700 28px Inter, sans-serif'; x.fillText(tr('Top-Marsch').toUpperCase(), 355, y + 38); x.globalAlpha = 1; x.font = '800 44px Inter, sans-serif'; x.fillText(top.h.join(' / '), 355, y + 78, 620); y += 210; }
    const T = summaryTiles(S), cw = 445, ch = 170, gp = 30;
    T.forEach((t, i) => { const cx = 80 + (i % 2) * (cw + gp), cy = y + Math.floor(i / 2) * (ch + gp); x.fillStyle = 'rgba(255,255,255,.07)'; x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 2; x.beginPath(); (x.roundRect ? x.roundRect(cx, cy, cw, ch, 30) : x.rect(cx, cy, cw, ch)); x.fill(); x.stroke();
      x.fillStyle = '#fff'; x.font = '900 64px Inter, sans-serif'; x.fillText(tr(t[0]), cx + 30, cy + 28, cw - 50); x.globalAlpha = .7; x.font = '700 26px Inter, sans-serif'; x.fillText(tr(t[1]).toUpperCase(), cx + 30, cy + 112, cw - 50); x.globalAlpha = 1; });
    x.textAlign = 'center'; x.globalAlpha = .6; x.font = '600 30px Inter, sans-serif'; x.fillText('wiz-fanclub.vercel.app', W / 2, H - 90); x.globalAlpha = 1;
    const a = document.createElement('a'); a.download = `memory-${S.year}-${(S.name || 'rok').replace(/[^\w-]+/g, '')}.png`; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Modul ----------
  function init(R) {
    if (!R || R.__memoryInit) return; R.__memoryInit = true;
    const view = document.getElementById('memoryView'); if (!view) return;
    hookI18n(); css();
    R.VIEW_EL.memory = 'memoryView'; if (!R.MAIN_VIEWS.includes('memory')) R.MAIN_VIEWS.push('memory');
    const RokAuth = window.RokAuth, db = () => RokAuth?.db?.();
    const ownGid = () => +(RokAuth?.ownMeta?.()?.governor_id || 0) || 0;
    const FIRST_Y = 2026, nowY = Math.max(FIRST_Y, new Date().getFullYear()), defY = Math.max(FIRST_Y, new Date().getMonth() === 0 && new Date().getDate() < 15 ? new Date().getFullYear() - 1 : new Date().getFullYear());
    let st = { gid: 0, year: defY, players: null, admin: false, S: null, loading: false, err: '' }, cache = new Map();
    let idx = 0, timer = 0, t0 = 0, elapsed = 0, paused = false, holdT = 0, SL = [];
    const DUR = 7500;

    async function players() {
      if (st.players) return; st.admin = !!(await Promise.resolve(RokAuth?.isAdmin?.()).catch(() => false));
      if (!st.admin) { st.players = []; return; }
      try { const { data } = await db().from('leaderboard').select('username,governor_id').not('governor_id', 'is', null).order('username'); st.players = (data || []).filter(p => +p.governor_id > 0); } catch { st.players = []; }
    }
    async function load() {
      const gid = st.gid || ownGid(); if (!gid) { st.err = 'gid'; render(); return; } st.gid = gid;
      const key = gid + '|' + st.year; if (cache.has(key)) { st.S = cache.get(key); idx = 0; paused = false; render(); return; }
      st.loading = true; st.S = null; render();
      try { const W = await loadData(db(), gid, st.year); st.S = compute(W); cache.set(key, st.S); st.err = ''; }
      catch (e) { st.err = e?.message || String(e); }
      st.loading = false; idx = 0; paused = false; render();
    }

    // --- Abspielen ---
    const stop = () => { cancelAnimationFrame(timer); timer = 0; };
    function tick() { if (R.view !== 'memory' || paused || !SL.length) { timer = 0; return; }
      const p = Math.min(1, (elapsed + performance.now() - t0) / DUR), bar = view.querySelector(`.mw2-bar[data-i="${idx}"]>i`); if (bar) bar.style.width = (p * 100) + '%';
      if (p >= 1) { if (idx < SL.length - 1) { go(idx + 1); return; } paused = true; syncBtn(); timer = 0; return; } timer = requestAnimationFrame(tick); }
    const play = () => { stop(); t0 = performance.now(); timer = requestAnimationFrame(tick); };
    function go(i) {
      idx = Math.max(0, Math.min(SL.length - 1, i)); elapsed = 0; const stg = view.querySelector('#mw2Stage'); if (!stg) return; const s = SL[idx];
      stg.querySelectorAll('.mw2-bar').forEach(b => { b.firstElementChild.style.width = +b.dataset.i < idx ? '100%' : '0%'; });
      stg.style.setProperty('--acc', s.acc); stg.style.setProperty('--glow', s.glow);
      const box = stg.querySelector('.mw2-s'); box.innerHTML = `${s.img ? `<div class="mw2-bg" style="background-image:url('${s.img.replace(/'/g, '%27')}')"></div>` : ''}<div class="mw2-shade" style="background:${s.sh}"></div><div style="position:absolute;inset:0;overflow:hidden">${s.fx || ''}</div><div class="mw2-grain"></div><div class="mw2-c">${s.html}</div>`;
      countUp(box); try { s.on && s.on(box); } catch (e) { console.warn(e); }
      stg.querySelector('.mw2-pos').textContent = `${idx + 1} / ${SL.length}`;
      const am = view.querySelector('#mw2Amb'), am2 = view.querySelector('#mw2Amb2'); if (am) { am.style.backgroundImage = s.img ? `url('${s.img.replace(/'/g, '%27')}')` : 'none'; am.classList.remove('fade'); void am.offsetWidth; am.classList.add('fade'); }
      if (am2) am2.style.background = `radial-gradient(60% 50% at 50% 38%, ${s.glow}, transparent 70%)`;
      view.querySelectorAll('.mw2-ch').forEach(b => b.classList.toggle('on', +b.dataset.go === idx));
      const ac = view.querySelector('.mw2-ch.on'); if (ac && ac.parentElement.scrollWidth > ac.parentElement.clientWidth) ac.parentElement.scrollTo({ left: ac.offsetLeft - ac.parentElement.clientWidth / 2 + ac.clientWidth / 2, behavior: 'smooth' });
      if (!paused) play();
    }
    const syncBtn = () => { const b = view.querySelector('#mw2Pause'); if (b) { b.textContent = paused ? '▶' : '❚❚'; b.classList.toggle('paused', paused); } };
    function setPause(on) { if (on === paused) return; if (on) { elapsed += performance.now() - t0; paused = true; stop(); } else { paused = false; if (idx === SL.length - 1 && elapsed >= DUR) go(0); else play(); } syncBtn(); }

    // --- Darstellung ---
    function head() {
      const P = st.admin ? (st.players || []) : [], yrs = []; for (let y = nowY; y >= FIRST_Y; y--) yrs.push(y);
      return `<div class="mw2-hero"><div class="mw2-eye"><span>Wiz fan Club · Jahresrückblick</span></div>
        <div class="mw2-h"><span class="mw2-gift">🎁</span> Memory <span class="mw2-yr">${st.year}</span></div>
        <div class="mw2-sub"><span>Nur du und der Admin sehen deinen Rückblick.</span></div></div>
        <div class="mw2-bar0">${P.length ? `<label class="mw2-pill"><span class="mw2-pl"><span>Spieler</span></span><select id="mw2P">${P.map(p => `<option value="${esc(p.governor_id)}" ${+p.governor_id === st.gid ? 'selected' : ''}>${esc(p.username)}</option>`).join('')}</select></label>` : ''}
          ${yrs.length > 1 ? `<label class="mw2-pill"><span class="mw2-pl"><span>Jahr</span></span><select id="mw2Y">${yrs.map(y => `<option ${y === st.year ? 'selected' : ''}>${y}</option>`).join('')}</select></label>` : ''}
          ${st.S && !st.S.empty && !st.loading ? '<button class="mw2-pill mw2-raw" id="mw2Raw" type="button">📊 <span>Rohdaten</span></button>' : ''}</div>`;
    }
    const shell = (inner) => `<div class="mw2-page"><div class="mw2-amb" id="mw2Amb"></div><div class="mw2-amb2" id="mw2Amb2"></div><div class="mw2-inner">${head()}${inner}</div></div>`;
    function render() {
      stop(); const S = st.S;
      if (st.loading || !S) { view.innerHTML = shell(`<div class="mw2-empty">${st.err === 'gid' ? '<span>Für dieses Jahr gibt es noch keine Daten.</span>' : st.err ? esc(st.err) : '<div class="mw2-spin"></div><span>Lade deinen Rückblick …</span>'}</div>`); bind(); return; }
      if (S.empty) { view.innerHTML = shell(`<div class="mw2-empty"><div style="font-size:3.2rem">🎁</div><div class="mw2-et"><span>Für dieses Jahr gibt es noch keine Daten.</span></div><p><span>Die Memory füllt sich, sobald die App oder der Uploader Kampfberichte, Sammel-Mails oder Spielzeit hochlädt.</span></p></div>`); bind(); return; }
      SL = slides(S); if (idx >= SL.length) idx = 0;
      view.innerHTML = shell(`<div class="mw2-center">
          <div class="mw2-tap"><button type="button" class="mw2-side l" id="mw2SL" aria-label="Zurück"><span>‹</span></button>
          <div id="mw2Stage"><div class="mw2-bars">${SL.map((_, i) => `<div class="mw2-bar" data-i="${i}"><i></i></div>`).join('')}</div>
            <div class="mw2-head"><span>${S.avatar ? `<img src="${esc(S.avatar)}" alt="">` : ''}<span translate="no">${esc(S.name)} · ${S.year}</span></span><span class="mw2-pos" translate="no"></span></div>
            <div class="mw2-s"></div><div class="mw2-hint"><span>Tippen: rechts weiter · links zurück · gedrückt halten = Pause</span></div></div>
          <button type="button" class="mw2-side r" id="mw2SR" aria-label="Weiter"><span>›</span></button></div>
          <div class="mw2-ctl"><button class="mw2-cb" id="mw2Prev" aria-label="Zurück" type="button">◀</button><button class="mw2-cb mw2-play" id="mw2Pause" type="button" aria-label="Pause">${paused ? '▶' : '❚❚'}</button><button class="mw2-cb" id="mw2Next" aria-label="Weiter" type="button">▶</button>
            <span class="mw2-sep"></span><button class="mw2-cb" id="mw2Re" type="button" title="Von vorn">↺</button><button class="mw2-cb mw2-save" id="mw2Img" type="button">🖼️ <span>Als Bild speichern</span></button></div>
          <div class="mw2-chap">${SL.map((x, i) => `<button type="button" class="mw2-ch" data-go="${i}" title="${esc(tr(x.t || ''))}"><span class="mw2-chi">${x.ic || '•'}</span><span class="mw2-cht"><span>${x.t || ''}</span></span></button>`).join('')}</div>
        </div>
        <div class="mw2-modal" id="mw2Modal" hidden><div class="mw2-sheet"><div class="mw2-sh"><div><div class="mw2-eye"><span>Rohdaten</span></div><div class="mw2-st" translate="no">${esc(S.name)} · ${S.year}</div></div><button class="mw2-x" id="mw2X" type="button" aria-label="Schließen">✕</button></div>${allTiles(S)}</div></div>`);
      bind();
      const stg = view.querySelector('#mw2Stage');
      stg.addEventListener('pointerdown', () => { holdT = setTimeout(() => { holdT = -1; setPause(true); }, 280); });
      stg.addEventListener('pointerup', (ev) => { if (holdT === -1) { holdT = 0; setPause(false); return; } clearTimeout(holdT); holdT = 0; const r = stg.getBoundingClientRect(); go(ev.clientX - r.left < r.width * .33 ? idx - 1 : idx + 1); });
      stg.addEventListener('pointerleave', () => { if (holdT === -1) { holdT = 0; setPause(false); } else clearTimeout(holdT); });
      view.querySelector('#mw2Prev').onclick = () => go(idx - 1); view.querySelector('#mw2Next').onclick = () => go(idx + 1);
      view.querySelector('#mw2SL').onclick = () => go(idx - 1); view.querySelector('#mw2SR').onclick = () => go(idx + 1);
      view.querySelector('#mw2Pause').onclick = () => setPause(!paused); view.querySelector('#mw2Re').onclick = () => { paused = false; syncBtn(); go(0); };
      view.querySelector('#mw2Img').onclick = (ev) => { const b = ev.currentTarget, was = paused; b.disabled = true; setPause(true);
        saveSlide(stg, S, idx, SL[idx]?.t).catch(e => { console.warn('Memory Bild', e); return saveImage(S); }).catch(e => console.warn(e)).finally(() => { b.disabled = false; if (!was) setPause(false); }); };
      view.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => go(+b.dataset.go); });
      const md = view.querySelector('#mw2Modal'), open = (on) => { md.hidden = !on; if (on) { wasPaused = paused; setPause(true); requestAnimationFrame(() => md.classList.add('on')); } else { md.classList.remove('on'); if (!wasPaused) setPause(false); } };
      view.querySelector('#mw2Raw').onclick = () => open(true); view.querySelector('#mw2X').onclick = () => open(false);
      md.addEventListener('click', (ev) => { if (ev.target === md) open(false); });
      go(idx);
    }
    let wasPaused = false;
    function bind() {
      const p = view.querySelector('#mw2P'); if (p) p.onchange = () => { st.gid = +p.value; load(); };
      const y = view.querySelector('#mw2Y'); if (y) y.onchange = () => { st.year = +y.value; load(); };
    }
    function allTiles(S) {
      const G = [
        ['⚔️', 'Kampf', [S.pvp && [short(S.pvp.kp), 'Kill Points'], S.pvp && [de(S.pvp.n), 'Kämpfe'], S.pvp?.ac && [short(S.pvp.ac), 'Acclaim'], S.pvp && [de(S.pvp.days), 'Kampftage'],
          S.pvp?.trade != null && [de(S.pvp.trade, 2) + ' : 1', 'Trade'], S.pvp?.best && [short(S.pvp.best.kp), 'Dein stärkster Tag'], S.pvp?.big && [short(S.pvp.big.kp), 'Größter Einzelkampf'],
          S.pvp && [de(S.pvp.foes), 'verschiedene Gegner'], S.heat && [de(S.heat.total), 'Kampfpunkte auf der Karte'], S.ark?.n && [short(S.ark.kp), 'Ark of Osiris']]],
        ['👥', 'Märsche & Gegner', [S.marches?.[0] && [`<span translate="no">${esc(S.marches[0].h.join(' / '))}</span>`, 'Top-Marsch'], S.marches?.[0] && [short(S.marches[0].kp), 'Kill Points mit diesem Marsch'],
          S.foe && [`<span translate="no">${esc(S.foe.nm)}</span>`, 'Dein Lieblingsgegner'], S.nem && [`<span translate="no">${esc(S.nem.nm)}</span>`, 'Deine Nemesis'],
          S.pilotFor && [short(S.pilotFor.kp), 'Du hast für andere gesteuert'], S.pilotFor && [short(S.pilotFor.kvk) + ' / ' + short(S.pilotFor.home), 'KvK / Heimat-Königreich'],
          S.pilotBy && [short(S.pilotBy.kp), 'Andere haben für dich gesteuert']]],
        ['🪓', 'Barbaren + Forts', [S.barb && [de(S.barb.n), 'Barbaren besiegt'], S.barb && [de(S.barb.forts || 0), 'Forts'], S.barb?.maxC && [de(S.barb.maxC) + '×', 'Längste Kette'], S.barb?.days && [de(S.barb.days), 'Barbaren-Tage']]],
        ['🌾', 'Ressourcen', [S.res?.tot && [short(S.res.tot), 'Ressourcen gesammelt'], ...[1, 2, 3, 4, 5].filter(k => S.res?.T?.[k]).map(k => [`<img src="icons/${RES[k][0]}" alt="" onerror="${imgErr}">${short(S.res.T[k])}`, RES[k][1]])]],
        ['⏳', 'Spielzeit', [S.play && [hrsTxt(S.play.min), 'Stunden mit der App erfasst'], S.play && [de(S.play.ses), 'Sitzungen'], S.play && [hrsTxt(S.play.longest), 'Längste Sitzung'], S.play && [de(S.play.marches), 'Märsche losgeschickt'],
          S.mem?.online?.hours && [de(S.mem.online.hours) + ' h', 'Stunden online'], S.type && [`<span>${S.type[0]}</span>`, 'Dein Spielertyp']]],
      ].map(g => [g[0], g[1], g[2].filter(Boolean)]).filter(g => g[2].length);
      return G.map(g => `<div class="mw2-grp"><div class="mw2-gt">${g[0]} <span>${g[1]}</span></div><div class="mw2-tiles">${g[2].map(t => `<div class="mw2-tile"><b>${t[0]}</b><span>${t[1]}</span></div>`).join('')}</div></div>`).join('');
    }
    document.addEventListener('keydown', (ev) => { const md = view.querySelector('#mw2Modal'); if (md && !md.hidden) { if (ev.key === 'Escape') view.querySelector('#mw2X')?.click(); return; } if (R.view !== 'memory' || !SL.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if (ev.key === 'ArrowRight') { go(idx + 1); ev.preventDefault(); } else if (ev.key === 'ArrowLeft') { go(idx - 1); ev.preventDefault(); } else if (ev.key === ' ') { setPause(!paused); ev.preventDefault(); } });
    document.addEventListener('rok:view', (ev) => { if (ev.detail !== 'memory') stop(); });
    window.addEventListener('langchange', () => { if (R.view === 'memory') render(); });
    R.viewHooks.memory = async () => { await players(); if (!st.S && !st.loading) load(); else render(); };
    if (R.view === 'memory') R.viewHooks.memory();
  }

  // ---------- Einhängen ----------
  const tryInit = () => { if (window.Rok && window.Rok.VIEW_EL && window.Rok.viewHooks) { try { init(window.Rok); } catch (e) { console.error('Modul memory', e); } return true; } return false; };
  if (!tryInit()) {
    const orig = window.RokApp;
    if (typeof orig === 'function') window.RokApp = function () { const r = orig.apply(this, arguments); tryInit(); return r; };
    document.addEventListener('rok:view', function once() { if (tryInit()) document.removeEventListener('rok:view', once); });
  }
})();
