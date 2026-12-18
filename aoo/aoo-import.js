// AoO-Import: wandelt die Replay-Excel (Deutsch oder Englisch) in die kompakten Match-Daten der Website um.
// getRows(name) liefert ein Blatt als Array von Zeilen (Arrays) oder null.
(function (root) {
  const SHEETS = {
    ov: ['Overview', 'Übersicht'], pl: ['Players', 'Spieler'], tl: ['Score Timeline', 'Punkteverlauf'], ev: ['Events', 'Ereignisse'],
    sum: ['Battle Totals', 'Kampf-Summen'], rep: ['Battle Reports', 'Kampfberichte'], mar: ['Marches', 'Märsche'],
    cmd: ['Commanders & Equipment', 'Kommandanten & Ausrüstung'], sk: ['Map Skills', 'Map-Skills'], city: ['Cities (positions)', 'Städte (Positionen)'],
    mobj: ['March Objects', 'Marsch-Objekte'], bld: ['Buildings', 'Gebäude'], ct: ['Combat Ticks', 'Kampf-Ticks'], mo: ['March Orders', 'Marsch-Befehle'],
    eqp: ['Equipment per pair', 'Ausrüstung je Paar'], bev: ['Battle Events', 'Kampf-Ereignisse'], sd: ['Score Details', 'Punkte-Details'], sp: ['Score Parts'], miss: ['Missing Parts'], rsp: ['Resource Spawns'], gat: ['Gathering']
  };
  const BG = { oi_3: [987.7, 1167.8], oi_1: [987.7, 1262.8], oi_2: [892.7, 1167.8], os_1: [1167.7, 987.8], os_2: [1262.7, 987.8], os_3: [1167.7, 892.8], sow_w: [962.7, 1082.8], sol_s: [962.7, 892.8], sky_e: [1252.7, 1172.8],
    sky_w: [902.7, 982.8], da_n: [1132.7, 1162.8], da_s: [1022.7, 992.8], ob_w: [872.7, 1082.8], ob_n: [1102.7, 1262.8], sow_e: [1192.2, 1072.9], sol_n: [1192.7, 1262.8], ob_e: [1282.7, 1072.8], ob_s: [1052.7, 892.8] };
  const nb = (x, y, max) => { if (typeof x !== 'number' || x <= 0) return null; let b = null, d = 1e9; for (const k in BG) { const e = Math.hypot(BG[k][0] - x, BG[k][1] - y); if (e < d) { d = e; b = k; } } return d < (max || 12) ? b : null; };
  const num = (v) => (typeof v === 'number' ? v : v == null || v === '' ? 0 : isNaN(+v) ? v : +v);
  const low = (s) => String(s == null ? '' : s).toLowerCase().trim();
  function sheet(getRows, key) { for (const n of SHEETS[key]) { const r = getRows(n); if (r && r.length) return r; } return null; }
  // Spalte über den Kopf suchen (mehrere mögliche Namen, auch Teil-Treffer); nth = n-ter Treffer (für doppelte Köpfe wie „Lv“)
  function cols(head, spec) {
    const H = head.map(low), out = {};
    Object.entries(spec).forEach(([k, names]) => {
      let nth = 0, list = names; if (typeof names[0] === 'number') { nth = names[0]; list = names.slice(1); }
      for (const n of list) { const L = low(n).replace(/^=/, ''); const idx = H.map((h, i) => (h === L ? i : -1)).filter((i) => i >= 0); if (idx.length > nth) { out[k] = idx[nth]; return; } }
      for (const n of list) { if (String(n).startsWith('=')) continue; const L = low(n); const idx = H.map((h, i) => (h.startsWith(L) ? i : -1)).filter((i) => i >= 0); if (idx.length > nth) { out[k] = idx[nth]; return; } }
    });
    return out;
  }
  const pick = (row, C, k) => (C[k] == null ? null : row[C[k]]);
  function table(getRows, key, spec) {
    const R = sheet(getRows, key); if (!R) return [];
    const hi = R.findIndex((r) => r && r.filter((v) => v != null && v !== '').length >= 2); if (hi < 0) return [];
    const C = cols(R[hi], spec);
    return R.slice(hi + 1).filter((r) => r && r.some((v) => v != null && v !== '')).map((r) => { const o = {}; Object.keys(spec).forEach((k) => { o[k] = pick(r, C, k); }); return o; });
  }
  function convert(getRows) {
    const ov = sheet(getRows, 'ov') || [];
    const title = String((ov[0] || [])[0] || 'AoO').replace(/^Ark of Osiris\s*[–-]\s*/, '');
    const info = String((ov[1] || [])[0] || '');
    const dm = /(\d{1,2}\.\d{1,2}\.\d{4})/.exec(info), tm = /(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/.exec(info), fm = /abrecords\\+(\d+)/.exec(info);
    const hi = ov.findIndex((r) => r && /^(Allianz|Alliance)$/i.test(String(r[0] || '')));
    const al = ov.slice(hi + 1, hi + 3).filter((r) => r && r[0]).map((r) => ({ name: r[0], tag: r[1], n: num(r[2]), score: num(r[3]), res: r[4], kw: num(r[5]), pts: num(r[6]), win: /sieg|victory|win/i.test(String(r[4] || '')) }));
    const T = {}; const out = { v: 2, id: '', title, date: dm ? dm[1] : '', from: tm ? tm[1] : '', to: tm ? tm[2] : '', folder: fm ? fm[1] : '', src: 'replay', kind: 'watched', al };
    out.id = ((al[0] ? al[0].tag : 'a') + '-vs-' + (al[1] ? al[1].tag : 'b') + '-' + out.date).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    out.pl = table(getRows, 'pl', { n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], pts: ['Player points', 'Spielerpunkte'], kw: ['Combat value', 'Kampfwert'], id: ['Player ID', 'Spieler-ID'] }).map((r) => [r.n, r.tag, num(r.pts), num(r.kw), r.id]);
    out.tl = table(getRows, 'tl', { m: ['Minute'], c: ['Time', 'Uhrzeit'], a: [al[0] && al[0].tag], b: [al[1] && al[1].tag] }).map((r) => [num(r.m), r.c, num(r.a), num(r.b)]);
    out.ev = table(getRows, 'ev', { t: ['Time', 'Uhrzeit'], s: ['Sec.', 'Sek.'], m: ['Minute'], e: ['Event', 'Ereignis'], tag: ['Alliance', 'Allianz'], b: ['Building', 'Gebäude'], x: ['X', 'Position X'], y: ['Y', 'Position Y'], md: ['More data', 'Weitere Daten'] })
      .map((r) => [r.t, r.m != null ? num(r.m) : Math.round(num(r.s) / 60), r.e, r.tag, r.b, num(r.x) || null, num(r.y) || null, nb(num(r.x), num(r.y)), r.md || '', r.s != null && r.s !== '' ? num(r.s) : null]);
    out.sum = table(getRows, 'sum', { n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], f: ['Fights', 'Kämpfe'], kp: ['Kill points', 'Kill-Punkte'], es: ['Enemy severely', 'Gegner schwer'], el: ['Enemy slightly', 'Gegner leicht'], os: ['Own severely', 'Eigene schwer'], ol: ['Own slightly', 'Eigene leicht'], h: ['Own healing', 'Eigene Heilung'], p: ['Own power', 'Eigener Machtverlust'] })
      .map((r) => [r.n, r.tag, num(r.f), num(r.kp), num(r.es), num(r.el), num(r.os), num(r.ol), num(r.h), num(r.p)]);
    out.rep = table(getRows, 'rep', { t: ['Time', 'Zeit'], b: ['Building', 'Gebäude'], bo: ['Building owner', 'Gebäude gehört'], n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], c1: ['Commander 1', 'Kommandant 1'], l1: [0, 'Lv'], c2: ['Commander 2', 'Kommandant 2'], l2: [1, 'Lv'],
      os: ['Own troops start', 'Eigene Truppen Start'], om: ['Own troops max', 'Eigene Truppen Max'], ol: ['Own slightly', 'Eigene leicht'], osv: ['Own severely', 'Eigene schwer'], od: ['Own dead', 'Eigene Tote'], oh: ['Own healing', 'Eigene Heilung'], kp: ['Own kill points', 'Kill-Punkte erzielt (Spieler)'], pw: ['Own power', 'Machtänderung eigene'], oe: ['Own troops end', 'Eigene Truppen Ende'],
      es: ['Enemy troops start', 'Gegner Truppen Start'], em: ['Enemy troops max', 'Gegner Truppen Max'], el: ['Enemy slightly', 'Gegner leicht'], esv: ['Enemy severely', 'Gegner schwer'], ed: ['Enemy dead', 'Gegner Tote'], eh: ['Enemy healing', 'Gegner Heilung'], ekp: ['Enemy kill points', 'Kill-Punkte erzielt (Gegner)'], x: ['Location X', 'X'], y: ['Location Y', 'Y'] })
      .map((r) => [r.t, r.b, r.bo, r.n, r.tag, r.c1, num(r.l1), r.c2, num(r.l2), num(r.os), num(r.om), num(r.ol), num(r.osv), num(r.od), num(r.oh), num(r.kp), num(r.pw), num(r.oe), num(r.es), num(r.em), num(r.el), num(r.esv), num(r.ed), num(r.eh), num(r.ekp), num(r.x) || null, num(r.y) || null]);
    out.mar = table(getRows, 'mar', { t: ['Start'], n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], c1: ['Commander 1', 'Kommandant 1'], l1: [0, 'Lv'], c2: ['Commander 2', 'Kommandant 2'], l2: [1, 'Lv'], ty: ['Troop type', 'Truppenart'], s: ['Troops start', 'Truppen Start'], mx: ['Troops max', 'Truppen Max'], mn: ['Troops minimum', 'Truppen Minimum'], e: ['Troops end', 'Truppen Ende'], l: ['Loss', 'Verlust'] })
      .map((r) => [r.t, r.n, r.tag, r.c1, num(r.l1), r.c2, num(r.l2), r.ty, num(r.s), num(r.mx), num(r.mn), num(r.e), num(r.l)]);
    // Ausrüstung: alte Excel = Spalte je Spieler; neue Excel = Blatt „Ausrüstung je Paar“ (häufigstes Paar zuerst)
    const eqp = table(getRows, 'eqp', { n: ['Player', 'Spieler'], c1: ['Commander 1', 'Kommandant 1'], c2: ['Commander 2', 'Kommandant 2'], g: ['Equipment', 'Ausrüstung'] });
    out.cmd = table(getRows, 'cmd', { n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], p: ['Pairs used', 'Genutzte Paare'], f: ['=Formation'], h: ['Commanders', 'Verfügbare Kommandanten', 'Kommandanten'], g: ['Ausrüstung', 'Equipment'], i: ['Inschriften', 'Formation & armaments'] })
      .map((r) => { const pairs = String(r.p || ''); const gear = r.g ? String(r.g).split(',').map((x) => x.trim()).filter(Boolean) : [];
        const byPair = eqp.filter((e) => e.n === r.n).map((e) => [[e.c1, e.c2].filter(Boolean).join(' + '), String(e.g || '').split(',').map((x) => x.trim()).filter(Boolean)]);
        const top = byPair.slice().sort((a, b) => (pairs.indexOf(a[0]) < 0 ? 999 : pairs.indexOf(a[0])) - (pairs.indexOf(b[0]) < 0 ? 999 : pairs.indexOf(b[0])))[0];
        const form = r.f || (String(r.i || '').match(/^([^#\n]+?) Formation/m) || [])[0] || '';
        return [r.n, r.tag, pairs, form, r.h, gear.length ? gear : top ? top[1] : [], r.i, byPair]; });
    out.sk = table(getRows, 'sk', { t: ['Time', 'Zeit'], s: ['Sec.', 'Sek.'], m: ['Minute'], n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], k: ['Map-Skill'], a: ['Action', 'Aktion'], x: ['X'], y: ['Y'] })
      .filter((r) => !r.a || /used|eingesetzt|placed|platziert/i.test(String(r.a))).map((r) => [r.t, r.m != null ? num(r.m) : Math.round(num(r.s) / 60), r.n, r.tag, r.k, num(r.x) || 0, num(r.y) || 0]);
    // Städte (Endposition) + Marsch-Startpunkte je Spieler (Stadt oder Gebäude), zusammengefasst
    out.city = table(getRows, 'city', { n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], x: ['X'], y: ['Y'] }).map((r) => [r.n, r.tag, num(r.x), num(r.y)]);
    const st = {}; table(getRows, 'mobj', { id: ['Object ID', 'Objekt-ID'], n: ['Player', 'Spieler'], x: ['Start X'], y: ['Start Y'] }).sort((a, b) => num(a.id) - num(b.id)).forEach((r) => {
      const x = num(r.x), y = num(r.y); if (!x) return; const L = (st[r.n] = st[r.n] || []); const c = L.find((p) => Math.hypot(p[0] - x, p[1] - y) < 12); if (c) c[2]++; else L.push([Math.round(x), Math.round(y), 1, nb(x, y, 25)]); });
    out.st = st;
    // Kampf-Ticks: Feldkämpfe (Spieler gegen Spieler) und Gebäudekämpfe als Raster je Allianz und Minute
    const ff = {}, bf = {}, G = 8; let t0 = null;
    table(getRows, 'ct', { s: ['Sec.', 'Sek.'], a: ['Attacker', 'Angreifer'], tag: ['Alliance', 'Allianz'], tg: ['Target', 'Ziel'], x: ['X'], y: ['Y'] }).forEach((r) => {
      const x = num(r.x), y = num(r.y); if (!x || !r.tag) return; const bld = /#/.test(String(r.a)) || /#/.test(String(r.tg)); const T_ = bld ? bf : ff;
      const k = r.tag + '|' + Math.round(x / G) + '|' + Math.round(y / G) + '|' + Math.floor(num(r.s) / 60); T_[k] = (T_[k] || 0) + 1; });
    const pack = (T_) => { const o = {}; Object.entries(T_).forEach(([k, n]) => { const [tag, gx, gy, m] = k.split('|'); (o[tag] = o[tag] || []).push([+gx * G, +gy * G, +m, n]); }); return o; };
    out.ff = pack(ff); out.bf = pack(bf);
    // Marsch-Befehle: Weg je Spieler (Ziel-Punkte, kleine Schritte zusammengefasst)
    const rt = {}; table(getRows, 'mo', { s: ['Sec.', 'Sek.'], n: ['Unit', 'Einheit'], tx: ['To X', 'Nach X'], ty: ['To Y', 'Nach Y'], fx: ['From X', 'Von X'], fy: ['From Y', 'Von Y'] }).forEach((r) => {
      const x = num(r.tx), y = num(r.ty); if (!x || !r.n || /^#/.test(String(r.n))) return; const L = (rt[r.n] = rt[r.n] || []); const l = L[L.length - 1];
      if (l && Math.hypot(l[1] - x, l[2] - y) < 10) return; L.push([Math.round(num(r.s)), Math.round(x), Math.round(y), Math.round(num(r.fx)), Math.round(num(r.fy))]); });
    out.rt = rt;
    out.bh = table(getRows, 'bld', { id: ['Object ID', 'Objekt-ID'], ty: ['Type', 'Typ'], x: ['X'], y: ['Y'], c: ['Owner changes', 'Besitzerwechsel'], f: ['First capture', 'Erste Eroberung'], fb: ['First by', 'Zuerst von'], e: ['Owner at end', 'Besitzer am Ende'], h: ['History', 'Verlauf'] })
      .map((r) => [nb(num(r.x), num(r.y)), r.ty, num(r.c), r.f, r.fb, r.e, r.h]).filter((r) => r[0]);
    out.bev = table(getRows, 'bev', { t: ['Battle time', 'Kampfzeit'], b: ['Building', 'Gebäude'], x: ['Location X'], y: ['Location Y'], ev: ['Event', 'Ereignis'], s: ['Sec. after', 'Sek. nach'], n: ['Player', 'Spieler'], tag: ['Alliance', 'Allianz'], c1: ['Commander 1'], c2: ['Commander 2'], tr: ['Troops', 'Truppen'] })
      .map((r) => [r.t, r.b, nb(num(r.x), num(r.y), 30), r.ev, num(r.s), r.n, r.tag, [r.c1, r.c2].filter(Boolean).join(' + '), num(r.tr)]);
    // Startseite je Allianz: erster Angriff auf Außenposten Iset (oben) oder Seth (unten)
    al.forEach((A) => { const fb = out.ev.find((e) => e[3] === A.tag && e[7] && /^o[is]_/.test(e[7])); A.side = fb ? (fb[7].startsWith('oi') ? 'top' : 'bot') : ''; });
    // Punkte-Aufteilung je Minute + fehlende Replay-Stücke – nur aus dem Replay-Ordner
    const SP = {}; table(getRows, 'sp', { m: ['Minute'], tag: ['Alliance'], o: ['Occupation'], a: ['Ark'], p: ['Provisions'] }).forEach((r) => { (SP[r.tag] = SP[r.tag] || []).push([num(r.m), num(r.o), num(r.a), num(r.p)]); });
    if (Object.keys(SP).length) out.tlp = SP;
    const MS = table(getRows, 'miss', { a: ['From (s)'], b: ['To (s)'], ca: ['From'], cb: ['To'] }).map((r) => [num(r.a), num(r.b), r.ca, r.cb]);
    if (MS.length) out.miss = MS;
    // Ressourcen: Spawns dieses Matches + wer wo gesammelt hat (mit Start-Position des Marschs)
    const RS = table(getRows, 'rsp', { s: ['Sec.'], f: ['Field'], x: ['X'], y: ['Y'], l: ['Level'], a: ['Amount'] }).map((r) => [num(r.s), num(r.x), num(r.y), num(r.l), num(r.a)]);
    if (RS.length) out.rsp = RS;
    const GT = table(getRows, 'gat', { s: ['Sec.'], f: ['Field'], x: ['X'], y: ['Y'], l: ['Level'], a: ['Amount'], n: ['Player'], tag: ['Alliance'], cx: ['City X'], cy: ['City Y'], r: ['Rate'] }).map((r) => [num(r.s), num(r.x), num(r.y), num(r.l), num(r.a), r.n, r.tag, num(r.cx) || null, num(r.cy) || null, num(r.r)]);
    if (GT.length) out.gat = GT;
    // Punkte-Details (Besatzung, Ark, Versorgung, Teleports, Kills …) – nur aus dem Replay-Ordner
    table(getRows, 'sd', { tag: ['Alliance'], occ: ['Occupation'], ark: ['Ark'], prov: ['Provisions'], tot: ['Total'], tp: ['Teleports'], kills: ['Kills'], sev: ['Severely wounded'], res: ['Resources'] })
      .forEach((r) => { const A = al.find((a) => a.tag === r.tag); if (A) A.sd = { occ: num(r.occ), ark: num(r.ark), prov: num(r.prov), tot: num(r.tot), tp: num(r.tp), kills: num(r.kills), sev: num(r.sev), res: num(r.res) }; });
    return out;
  }
  root.AooImport = { convert, SHEETS };
  if (typeof module !== 'undefined') module.exports = { convert, SHEETS };
})(typeof window !== 'undefined' ? window : globalThis);
