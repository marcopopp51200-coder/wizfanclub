// Wiz fan Club – AOO Teil „Gather“: Ressourcen-Spawns (feste Punkte), Sammel-Routen planen, Sammel-Märsche aus dem Replay
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-gather → aoo-page

  // =====================================================================
  //  🌾 Gather-Spawns (aus RoK_AoO_Ressourcen_Koordinaten.xlsx, Karte GVG_66_6)
  // =====================================================================
  // je Punkt: [X, Y, Stufe 1–3, gesehen (Anzahl Spawns), in wie vielen Matches, näher an B(lau)/R(ot)/M(itte)]
  const RSS = [[1067.2,1391.1,1,2,2,"B"],[1046.6,1391,2,4,4,"B"],[1020.1,1389,1,3,3,"B"],[1094.1,1385.7,2,3,3,"B"],[1076.9,1381,2,4,4,"B"],[1033.1,1380,3,2,2,"B"],[1111.7,1379.3,1,4,4,"B"],[1035.6,1367.3,1,4,4,"B"],[1122.1,1364.1,3,1,1,"B"],[1076.3,1362.3,3,2,2,"B"],[1146.8,1360,1,3,3,"B"],[1051.1,1357.9,1,3,3,"B"],[1091.5,1355.3,1,3,3,"B"],[1011,1351.2,3,2,2,"B"],[1117.2,1343.3,1,3,3,"B"],[1154.2,1341.1,2,2,2,"B"],[1028.9,1340.2,1,2,2,"B"],[986.9,1331.1,1,4,4,"B"],[1008.3,1330.5,1,4,4,"B"],[1104.3,1329.9,3,3,3,"B"],[1136.7,1329.2,2,2,2,"B"],[1045.8,1328.9,3,5,5,"B"],[954.1,1326.1,1,5,5,"B"],[1171.3,1325.3,1,3,3,"B"],[971.8,1320.7,3,3,3,"B"],[1023.2,1318.8,2,3,3,"B"],[1153.6,1314.6,3,2,2,"B"],[960.4,1311.1,2,6,5,"B"],[1090.2,1310.1,1,5,5,"B"],[1063.9,1309.8,1,2,2,"B"],[1132.5,1307.8,1,3,3,"B"],[975.8,1305.1,2,3,3,"B"],[1194.8,1303.4,2,6,6,"B"],[988,1291.9,1,5,4,"B"],[1154.1,1290.3,1,3,3,"B"],[961.8,1285.1,2,5,4,"B"],[1179.9,1277.7,3,1,1,"B"],[1213,1275.9,1,4,4,"B"],[944.7,1264.7,1,5,4,"B"],[1246.9,1245.3,1,2,2,"M"],[954.1,1235.6,1,5,5,"B"],[1188.1,1228.4,3,3,3,"M"],[1025.7,1226.3,2,4,4,"B"],[978.3,1218,3,3,3,"B"],[1062.3,1214.2,3,7,5,"B"],[1216.1,1212.7,2,5,5,"M"],[1111.3,1205,2,4,4,"B"],[880.2,1201.3,3,4,4,"B"],[998,1190.3,1,5,4,"B"],[773.1,1187.9,1,1,1,"B"],[874.6,1187.8,1,5,5,"B"],[962.8,1186.4,2,5,5,"B"],[832.2,1185.5,1,3,3,"B"],[1152.3,1182.2,3,1,1,"M"],[1113.2,1179.6,3,3,3,"B"],[857.8,1179.2,1,4,4,"B"],[930.4,1168.7,2,3,3,"B"],[740.2,1164.7,1,2,2,"B"],[1029.3,1164.1,2,5,4,"B"],[1094.9,1159.8,1,3,3,"B"],[1234.5,1153.6,3,3,3,"R"],[856.3,1151,1,5,5,"B"],[741.8,1145.7,2,2,2,"B"],[877.4,1139.2,3,2,2,"B"],[1025.7,1138,2,5,5,"B"],[935.5,1137.8,1,4,4,"B"],[975.3,1133.9,3,2,2,"B"],[1197.7,1127.2,2,3,3,"R"],[844.8,1117.9,1,4,4,"B"],[1157.2,1115.4,3,3,3,"R"],[1242.9,1110.2,1,4,3,"R"],[836.4,1108.3,1,4,4,"B"],[803.9,1105.6,1,5,4,"B"],[1033.6,1103.2,2,6,6,"B"],[1204.1,1100.8,3,4,4,"R"],[1345.1,1095.6,3,3,3,"R"],[828.4,1083.9,3,3,3,"B"],[803,1083.5,2,1,1,"B"],[1356.7,1071.3,1,2,2,"R"],[965.5,1065,3,3,2,"B"],[1371.4,1055.6,1,2,2,"R"],[807.3,1055.4,2,2,2,"B"],[912.6,1053.4,1,5,5,"B"],[1327.9,1049.8,1,4,4,"R"],[1359.1,1046.8,2,4,3,"R"],[1108.2,1041.8,2,5,5,"R"],[859.1,1040.4,2,3,3,"B"],[1250.6,1039.1,2,2,2,"R"],[992.9,1037,2,2,2,"B"],[918.2,1034.3,3,2,2,"B"],[968,1031.7,1,3,3,"B"],[1310.4,1022.5,2,1,1,"R"],[1422,1018.5,1,2,2,"R"],[1144,1017.5,2,4,3,"R"],[1199.5,1012,1,3,3,"R"],[1283.4,1012,1,3,3,"R"],[1001.2,1011.3,3,2,2,"M"],[1454,1009.3,2,2,2,"R"],[1238.8,1007.5,3,3,3,"R"],[922.3,1004.9,2,4,4,"B"],[1097.4,1004.5,1,5,5,"R"],[1300.9,994.1,3,3,3,"R"],[1124.1,990.7,3,2,2,"R"],[1345.9,984.7,1,3,3,"R"],[1324.3,975.1,2,3,2,"R"],[1422.8,974.9,2,3,3,"R"],[1202.5,971.1,2,4,3,"R"],[1300.3,967.5,1,2,2,"R"],[1029.6,967,2,5,5,"R"],[1256.5,965.3,1,5,4,"R"],[1396.3,958.9,3,2,2,"R"],[1352.3,956.9,1,1,1,"R"],[1136.2,956.3,1,2,2,"R"],[1279.3,949.7,3,2,2,"R"],[1381.5,948.9,1,3,3,"R"],[1328.7,947.4,3,1,1,"R"],[1164.7,945.9,2,2,2,"R"],[930.3,938.2,1,3,3,"M"],[1090.2,937.7,2,3,3,"R"],[1028.5,936.1,1,6,6,"R"],[991.1,933.4,3,1,1,"R"],[959.9,925.5,1,3,3,"M"],[1200.6,922.5,3,2,2,"R"],[1160.8,908.9,2,3,3,"R"],[935.2,908.8,2,2,2,"M"],[1222.2,902.6,1,2,2,"R"],[892.9,897.6,1,2,2,"M"],[986.6,894.8,2,5,5,"R"],[1191,892.3,1,3,3,"R"],[1214.7,879.6,3,1,1,"R"],[921,879,1,2,2,"M"],[1004.3,876.2,3,2,2,"R"],[982.5,868.5,3,2,2,"R"],[1168.7,867.7,3,3,3,"R"],[1231.7,863.8,2,4,3,"R"],[1021.2,861.6,1,3,3,"R"],[1141,858.6,1,4,4,"R"],[1202.1,858.1,1,3,3,"R"],[949.1,858,1,3,3,"R"],[1105.8,850.7,2,1,1,"R"],[1050.8,850.5,2,4,3,"R"],[992.3,849.6,1,2,2,"R"],[1166.2,842.5,1,2,2,"R"],[1077.6,841.8,1,4,3,"R"],[969,837.5,3,2,2,"R"],[1195.8,836.4,1,2,2,"R"],[1124.5,832.9,1,3,3,"R"],[1006.3,830.8,1,3,3,"R"],[1095.3,826,1,5,4,"R"],[1158,822.7,1,2,2,"R"],[1042,819.2,2,1,1,"R"],[1134,810.9,3,1,1,"R"],[1068,804.6,1,2,2,"R"],[998,804,2,2,2,"R"],[1035.6,788.2,3,3,3,"R"],[1215,786,1,2,2,"R"],[1118,775.6,1,3,3,"R"],[1086.5,774.6,3,2,2,"R"],[1128.3,752.5,2,3,3,"R"]];
  const RSS_MATCHES = 7, RSS_WAVE = 600, RSS_AMT = { 1: 50, 2: 75, 3: 100 };
  const RSS_COL = { 1: '#4ade80', 2: '#fbbf24', 3: '#f87171' };
  const WXG = () => lang() === 'de' ? {
    tab: '🌾 Gather', title: '🌾 Gather-Spawns', info: 'Feste Ressourcen-Punkte auf der AoO-Karte. Jeder Punkt hat immer dieselbe Stufe – nur welche Punkte pro Welle kommen, ist Zufall.',
    pts: 'feste Punkte', lv: 'Stufe', amt: 'Menge', allPts: 'Allianz-Punkte', persPts: 'persönlich', wave: 'Spawn-Welle', waveD: 'alle 10 Min. (Minute 0, 10, 20 … nach Kampfstart)', perWave: 'pro Welle', perWaveD: '≈ 70 Felder zufällig aus den festen Punkten (Tabelle: 40 normal + 20 hoch + 10 Stufe 3)', energy: 'Sammel-Energie-Limit',
    seen: 'gesehen', inM: 'in Matches', near: 'näher an', blue: 'Blau', red: 'Rot', mid: 'Mitte', all: 'alle', often: 'Häufigkeit', names: '🏷️ Nr.', heat: '🔥 nach Häufigkeit',
    routes: '🧭 Sammel-Routen', rNew: '✏️ Neue Route', rDraw: 'Zeichnen: Punkte auf der Karte antippen (rastet auf Ressourcen-Punkte ein). Fertig mit ✓.', rDone: '✓ Fertig', rUndo: '↶ letzter Punkt', rCancel: '✖ abbrechen', rName: 'Name der Route', rNone: 'Noch keine Routen.', rLen: 'Länge', rSum: 'Summe Menge', rDel: 'löschen', rOnly: 'Nur die Leitung kann Routen zeichnen.', tiles: 'Felder', stops: 'Punkte',
    gm: '🌾 Sammeln', gmL: 'Sammel-Märsche', gmNone: 'Keine Sammel-Märsche erkannt.', gmCnt: 'Sammel-Stopps'
  } : {
    tab: '🌾 Gather', title: '🌾 Gather spawns', info: 'Fixed resource points on the AoO map. Every point always has the same level – only which points come per wave is random.',
    pts: 'fixed points', lv: 'Level', amt: 'Amount', allPts: 'Alliance points', persPts: 'personal', wave: 'Spawn wave', waveD: 'every 10 min (minute 0, 10, 20 … after battle start)', perWave: 'per wave', perWaveD: '≈ 70 fields randomly from the fixed points (table: 40 normal + 20 high + 10 level 3)', energy: 'Gathering energy limit',
    seen: 'seen', inM: 'in matches', near: 'closer to', blue: 'Blue', red: 'Red', mid: 'Middle', all: 'all', often: 'Frequency', names: '🏷️ No.', heat: '🔥 by frequency',
    routes: '🧭 Gather routes', rNew: '✏️ New route', rDraw: 'Drawing: tap points on the map (snaps to resource points). Finish with ✓.', rDone: '✓ Done', rUndo: '↶ last point', rCancel: '✖ cancel', rName: 'Route name', rNone: 'No routes yet.', rLen: 'Length', rSum: 'Total amount', rDel: 'delete', rOnly: 'Only leadership can draw routes.', tiles: 'tiles', stops: 'points',
    gm: '🌾 Gathering', gmL: 'Gathering marches', gmNone: 'No gathering marches detected.', gmCnt: 'gather stops'
  };
  let pRss = false, pRoutes = false;   // Plan → Karte: Ressourcen-Punkte / Sammel-Routen einblenden
  let gSide = 'all', gLv = 0, gNo = false, gHeat = true, gDraw = null, gSel = -1;
  const ROUTE_COLS = ['#38bdf8', '#f472b6', '#a78bfa', '#facc15', '#34d399', '#fb923c', '#e879f9', '#94a3b8'];
  const gRoutes = () => (st && Array.isArray(st.gRoutes) ? st.gRoutes : []);
  const rssPt = (r) => g2i([r[0], r[1]]);
  const routeLen = (P) => { let d = 0; for (let i = 1; i < P.length; i++) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return Math.round(d); };
  const routeSum = (P) => P.reduce((s, p) => { const r = RSS.find((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.5); return s + (r ? RSS_AMT[r[2]] : 0); }, 0);
  function rssLayer(opts) {
    const o = Object.assign({ side: 'all', lv: 0, nums: false, heat: true, faint: false }, opts || {}); const mxSeen = Math.max(...RSS.map((r) => r[3]));
    return RSS.map((r, i) => { if (o.side !== 'all' && r[5] !== o.side) return ''; if (o.lv && r[2] !== o.lv) return ''; const p = rssPt(r), f = o.heat ? 0.35 + 0.65 * (r[3] / mxSeen) : 1, rad = 7 + r[2] * 3;
      return `<g data-aoo-grss="${i}"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rad}" fill="${RSS_COL[r[2]]}" fill-opacity="${(o.faint ? 0.35 : 0.85) * f}" stroke="#000" stroke-opacity="${o.faint ? .3 : .8}" stroke-width="1.5"><title>#${i + 1} · ${WXG().lv} ${r[2]} (${RSS_AMT[r[2]]}) · ${WXG().seen} ${r[3]}× · ${Math.round(r[0])}, ${Math.round(r[1])}</title></circle>${o.nums ? `<text x="${p[0].toFixed(1)}" y="${(p[1] - rad - 3).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${i + 1}</text>` : ''}</g>`; }).join('');
  }
  function routeLayer(R, hi) {
    return R.map((rt, i) => { if (!rt.p || rt.p.length < 1) return ''; const I = rt.p.map((p) => g2i(p)), c = rt.c || ROUTE_COLS[i % ROUTE_COLS.length], on = hi == null || hi < 0 || hi === i;
      return `<g opacity="${on ? 1 : .35}"><polyline points="${I.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${on ? 7 : 5}" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#aooArr)"/>${I.map((p, k) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="11" fill="${c}" stroke="#000" stroke-width="2"/><text x="${p[0].toFixed(1)}" y="${(p[1] + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#000">${k + 1}</text>`).join('')}<text x="${(I[0][0] + 14).toFixed(1)}" y="${(I[0][1] - 14).toFixed(1)}" font-size="18" font-weight="800" fill="${c}" stroke="#000" stroke-width="5" paint-order="stroke">${esc(rt.n || '')}</text></g>`; }).join('');
  }
  const ARR_DEF = '<defs><marker id="aooArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>';
  function gatherHtml() {
    const G = WXG(); if (!st && !stLoading) loadState(false);
    const lvCnt = [1, 2, 3].map((l) => RSS.filter((r) => r[2] === l).length), tot = RSS.reduce((s, r) => s + r[3], 0);
    const card = (t, v, d) => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2"><div class="text-[10px] uppercase tracking-wider text-slate-500">${t}</div><div class="font-display text-lg text-white">${v}</div>${d ? `<div class="text-[11px] text-slate-400">${d}</div>` : ''}</div>`;
    const tg = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${l}</button>`;
    const R = gRoutes();
    const draw = gDraw ? routeLayer([gDraw], 0) : '';
    const svg = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="block w-full h-auto" data-aoo-gsvg style="${gDraw ? 'cursor:crosshair' : ''}">${ARR_DEF}<image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>${rssLayer({ side: gSide, lv: gLv, nums: gNo, heat: gHeat })}${routeLayer(R, gSel)}${gcLayer()}${draw}</svg>`;
    const lvTbl = `<table class="w-full text-xs"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500"><th class="text-left">${G.lv}</th><th class="text-right">${G.pts}</th><th class="text-right">${G.amt}</th><th class="text-right">${G.allPts}</th><th class="text-right">${G.persPts}</th></tr></thead><tbody>${[1, 2, 3].map((l) => `<tr class="border-t border-ink-800"><td><span class="inline-block w-3 h-3 rounded-full align-middle mr-1" style="background:${RSS_COL[l]}"></span>${G.lv} ${l}</td><td class="text-right tabular-nums">${lvCnt[l - 1]}</td><td class="text-right tabular-nums">${RSS_AMT[l]}</td><td class="text-right tabular-nums">≈ ${nf2(RSS_AMT[l] / 66)}</td><td class="text-right tabular-nums">≈ ${nf2(RSS_AMT[l] / 300)}</td></tr>`).join('')}</tbody></table>`;
    const top = RSS.map((r, i) => [r, i]).sort((a, b) => b[0][3] - a[0][3]).filter(([r]) => gSide === 'all' || r[5] === gSide).slice(0, 12);
    const routeList = R.length ? R.map((rt, i) => `<div class="flex flex-wrap items-center gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-1 ${gSel === i ? 'ring-1 ring-gold-500/60' : ''}"><button type="button" data-aoo-gsel="${i}" class="flex-1 text-left"><span class="inline-block w-3 h-3 rounded-full align-middle mr-1" style="background:${rt.c || ROUTE_COLS[i % ROUTE_COLS.length]}"></span><b class="text-white">${esc(rt.n || '#' + (i + 1))}</b> <span class="text-slate-400">${rt.p.length} ${G.stops} · ${G.rLen} ${fmt(routeLen(rt.p))} ${G.tiles} · ${G.rSum} ${fmt(routeSum(rt.p))}</span></button>${isLead ? `<button type="button" data-aoo-gdel="${i}" class="text-slate-400 hover:text-red-300">✖ ${G.rDel}</button>` : ''}</div>`).join('') : `<div class="text-xs text-slate-500">${G.rNone}</div>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-xl text-gold-300">${G.title}</div><div class="text-[11px] text-slate-400">${G.info}</div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">${card(G.pts, RSS.length, `${lvCnt.join(' / ')} (${G.lv} 1/2/3)`)}${card(G.wave, '10 Min.', G.waveD)}${card(G.perWave, '≈ 70', G.perWaveD)}${card(G.energy, fmt(1500), `${tot} ${G.seen} · ${RSS_MATCHES} Matches`)}</div>
        <div class="mt-2">${lvTbl}</div></div>
      <div class="flex flex-wrap items-center gap-1.5">${[['all', G.all], ['B', '🔵 ' + G.blue], ['M', G.mid], ['R', '🔴 ' + G.red]].map(([k, l]) => tg(`data-aoo-gside="${k}"`, gSide === k, l)).join('')}<span class="w-2"></span>${[[0, G.all], [1, G.lv + ' 1'], [2, G.lv + ' 2'], [3, G.lv + ' 3']].map(([k, l]) => tg(`data-aoo-glv="${k}"`, gLv === k, l)).join('')}<span class="w-2"></span>${tg('data-aoo-gno', gNo, G.names)}${tg('data-aoo-gheat', gHeat, G.heat)}</div>
      ${gDraw ? `<div class="rounded-xl border border-gold-500/60 bg-gold-500/10 px-3 py-2 text-[11px] text-gold-100 flex flex-wrap items-center gap-2">✏️ ${G.rDraw}<input data-aoo-gname value="${esc(gDraw.n || '')}" placeholder="${G.rName}" class="w-40 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm"><button type="button" data-aoo-gundo class="px-2 py-1 rounded-md border border-ink-600">${G.rUndo}</button><button type="button" data-aoo-gdone class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 font-semibold">${G.rDone}</button><button type="button" data-aoo-gcancel class="px-2 py-1 rounded-md border border-ink-600">${G.rCancel}</button><span class="text-slate-300">${gDraw.p.length} ${G.stops} · ${fmt(routeLen(gDraw.p))} ${G.tiles} · ${G.rSum} ${fmt(routeSum(gDraw.p))}</span></div>` : ''}
      <div class="panel rounded-2xl p-1.5 overflow-hidden">${svg}</div>
      ${gcHtml()}
      <div class="grid lg:grid-cols-2 gap-3">
        <div class="panel rounded-2xl p-3"><div class="flex flex-wrap items-center justify-between gap-2"><div class="font-display text-lg text-gold-300">${G.routes}</div>${isLead ? (gDraw ? '' : `<button type="button" data-aoo-gnew class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">${G.rNew}</button>`) : `<span class="text-[11px] text-slate-500">${G.rOnly}</span>`}</div><div class="mt-2 space-y-1">${routeList}</div></div>
        <div class="panel rounded-2xl p-3"><div class="font-display text-lg text-gold-300">🔥 ${G.often}</div><div class="mt-1 space-y-0.5">${top.map(([r, i]) => `<div class="grid grid-cols-[2.5rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><b class="text-white">#${i + 1}</b><span><span class="inline-block w-2.5 h-2.5 rounded-full align-middle mr-1" style="background:${RSS_COL[r[2]]}"></span>${G.lv} ${r[2]} · ${Math.round(r[0])}, ${Math.round(r[1])} · ${r[5] === 'B' ? G.blue : r[5] === 'R' ? G.red : G.mid}</span><span class="tabular-nums text-slate-300">${r[3]}× · ${r[4]}/${RSS_MATCHES}</span></div>`).join('')}</div></div></div>`;
  }
  // Klicks im Gather-Reiter (wird von aoo-page.js aufgerufen). true = erledigt
  function gatherClick(e) {
    if (gcClick(e)) return true;
    const t = e.target; let b;
    if ((b = t.closest('[data-aoo-gside]'))) { gSide = b.dataset.aooGside; render(); return true; }
    if ((b = t.closest('[data-aoo-glv]'))) { gLv = +b.dataset.aooGlv; render(); return true; }
    if (t.closest('[data-aoo-gno]')) { gNo = !gNo; render(); return true; }
    if (t.closest('[data-aoo-gheat]')) { gHeat = !gHeat; render(); return true; }
    if (t.closest('[data-aoo-gnew]') && isLead) { gDraw = { n: '', p: [], c: ROUTE_COLS[gRoutes().length % ROUTE_COLS.length] }; render(); return true; }
    if (t.closest('[data-aoo-gcancel]')) { gDraw = null; render(); return true; }
    if (t.closest('[data-aoo-gundo]') && gDraw) { gDraw.p.pop(); render(); return true; }
    if (t.closest('[data-aoo-gdone]') && gDraw && st) { const inp = rootEl.querySelector('[data-aoo-gname]'); if (inp) gDraw.n = inp.value.trim(); if (gDraw.p.length >= 2) { st.gRoutes = gRoutes().concat([gDraw]); changed(); } gDraw = null; render(); return true; }
    if ((b = t.closest('[data-aoo-gdel]')) && isLead && st) { const L = gRoutes().slice(); L.splice(+b.dataset.aooGdel, 1); st.gRoutes = L; gSel = -1; changed(); render(); return true; }
    if ((b = t.closest('[data-aoo-gsel]'))) { const i = +b.dataset.aooGsel; gSel = gSel === i ? -1 : i; render(); return true; }
    if (gDraw && t.closest('[data-aoo-gsvg]')) { const sv = t.closest('svg'); const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = sv.getScreenCTM(); if (!m) return true; const q = pt.matrixTransform(m.inverse());
      let best = null, bd = 28; RSS.forEach((r) => { const p = rssPt(r), d = Math.hypot(p[0] - q.x, p[1] - q.y); if (d < bd) { bd = d; best = r; } });
      const inp = rootEl.querySelector('[data-aoo-gname]'); if (inp) gDraw.n = inp.value.trim();
      const g = best ? [best[0], best[1]] : i2g([q.x, q.y]).map((v) => Math.round(v * 10) / 10); gDraw.p.push(g); render(); return true; }
    return false;
  }
  // ---- 🌾 Sammeln im Replay: aus den Replay-Dateien (wer an welchem Feld wann gesammelt hat, mit Start-Position) – sonst geschätzt ----
  const nf2 = (v) => v.toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function gatherList(M) {
    if (M._gl) return M._gl; const L = M.x ? lives(M) : []; let out = [];
    if ((M.gat || []).length) {
      out = M.gat.map((g) => { const [s0, x, y, lv, amt, n, tag, cx, cy, rate] = g; const dur = rate > 0 ? Math.min(1800, amt / rate) : 180;
        const l = L.find((q) => q.n === n && q.a <= s0 + 20 && q.b >= s0 - 5 && (() => { const p = lifeAt(q, Math.min(q.b, Math.max(q.a, s0))); return p && Math.hypot(p[0] - x, p[1] - y) < 15; })())
          || L.find((q) => q.n === n && q.a <= s0 + 20 && q.b >= s0 - 5);
        return { n, tag, s: s0, e: s0 + dur, x, y, lv, amt, cx, cy, l, src: 'file' }; });
    }   // ohne Sammel-Daten keine Schätzung: ein sammelnder Marsch verschwindet von der Karte, stehende Märsche sind keine Sammler
    M._gl = out; return out;
  }
  function matchRssLayer(M, R) {   // Ressourcen-Felder, die in diesem Match gespawnt sind (bis zum Ende des Zeitraums)
    if (!(M.rsp || []).length) return rssLayer({ faint: true, heat: false });
    return M.rsp.filter((r) => !R || r[0] <= R[1]).map((r) => { const p = g2i([r[1], r[2]]); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${6 + (r[3] || 1) * 2}" fill="${RSS_COL[r[3]] || '#94a3b8'}" fill-opacity=".45" stroke="#000" stroke-opacity=".5"><title>${WXG().lv} ${r[3]} · ${r[4]} · ${clk(M, r[0])}</title></circle>`; }).join('');
  }
  function gatherLayer(M, R) {   // übersichtlich: dünne Linie in Team-Farbe, ein Symbol je Feld (mit Anzahl), Namen nur mit 🏷️
    let h = '', mk = ''; const F = {};
    gatherList(M).forEach((g) => { if (mAl && g.tag !== mAl) return; if (R && (g.e < R[0] || g.s > R[1])) return; const col = ALC[tIdx(M, g.tag)] || '#4ade80', f = g2i([g.x, g.y]);
      if (g.l) { const RR = [Math.max(g.l.a, R ? R[0] : g.l.a), Math.min(g.l.b, g.s + 5, R ? R[1] : g.s + 5)]; const P = g.l.P.filter((q) => q[0] >= RR[0] && q[0] <= RR[1]); if (P.length >= 2) h += `<polyline points="${P.map((q) => { const p = g2i([q[1], q[2]]); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ')} ${f[0].toFixed(1)},${f[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="3" stroke-opacity=".8" stroke-linejoin="round"><title>${esc(g.n)} · ${clk(M, g.s)}</title></polyline>`; }
      else if (g.cx != null) { const c = g2i([g.cx, g.cy]); h += `<line x1="${c[0].toFixed(1)}" y1="${c[1].toFixed(1)}" x2="${f[0].toFixed(1)}" y2="${f[1].toFixed(1)}" stroke="${col}" stroke-width="3" stroke-dasharray="8 6" stroke-opacity=".8"><title>${esc(g.n)} · ${clk(M, g.s)}</title></line>`; }
      const k = Math.round(g.x) + '|' + Math.round(g.y); (F[k] = F[k] || { f, lv: g.lv, L: [] }).L.push(g); });
    Object.values(F).forEach((o) => { const tt = o.L.map((g) => `${g.n} (${g.tag}) ${clk(M, g.s).slice(0, 5)}`).join('\n');
      mk += `<g><circle cx="${o.f[0].toFixed(1)}" cy="${o.f[1].toFixed(1)}" r="12" fill="${RSS_COL[o.lv] || '#4ade80'}" stroke="#000" stroke-width="2"><title>${esc(tt)}</title></circle><text x="${o.f[0].toFixed(1)}" y="${(o.f[1] + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#000" pointer-events="none">${o.L.length > 1 ? o.L.length : '🌾'}</text>${wNames ? `<text x="${(o.f[0] + 15).toFixed(1)}" y="${(o.f[1] - 8).toFixed(1)}" font-size="13" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke" pointer-events="none">${esc(o.L.map((g) => g.n).join(', ').slice(0, 40))}</text>` : ''}</g>`; });
    return h + mk;
  }
  function secGatherM(M, R) {
    const G = WXG(), de = lang() === 'de', A = gatherList(M).filter((g) => (!mAl || g.tag === mAl) && (!R || (g.e >= R[0] && g.s <= R[1])));
    if (!(M.gat || []).length && !(M.rsp || []).length) return gathNone(M);
    if (!A.length) return panel('🌾 ' + G.gmL, `<div class="text-xs text-slate-500">${G.gmNone}</div>`);
    const src = A[0].src === 'file' ? (de ? 'aus den Replay-Dateien (genau)' : 'from the replay files (exact)') : (de ? 'geschätzt (Marsch stand an einem Ressourcen-Punkt) – Ordner neu hochladen für genaue Daten' : 'estimated (march stood at a resource point) – re-upload the folder for exact data');
    return panel('🌾 ' + G.gmL, `<div class="text-[11px] text-slate-400 mb-1">${src}</div><div class="grid ${M.al.length > 1 && !mAl ? 'lg:grid-cols-2' : ''} gap-3">${M.al.filter((a) => !mAl || a.tag === mAl).map((a) => { const T_ = A.filter((g) => g.tag === a.tag).sort((p, q) => p.s - q.s); const P = {}; T_.forEach((g) => { const o = (P[g.n] = P[g.n] || { n: g.n, c: 0, amt: 0 }); o.c++; o.amt += g.amt || 0; });
      return `<div><div class="flex justify-between text-xs font-bold mb-1" style="color:${alCol(M, a.tag)}"><span>${esc(a.tag)}</span><span>${T_.length} ${G.gmCnt} · ${G.amt} ${fmt(T_.reduce((s, g) => s + (g.amt || 0), 0))}</span></div>
        <div class="space-y-0.5">${Object.values(P).sort((p, q) => q.amt - p.amt).map((o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" translate="no">${esc(o.n)}</span><span class="tabular-nums text-slate-300">${o.c}× · ${fmt(o.amt)}</span></div>`).join('') || '<div class="text-[11px] text-slate-500">–</div>'}</div>
        <details class="mt-1"><summary class="cursor-pointer text-[11px] text-sky-300">${T_.length}× ${de ? 'einzeln' : 'single'}</summary><div class="space-y-0.5 mt-1 max-h-64 overflow-y-auto">${T_.map((g) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-900/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${clk(M, g.s).slice(0, 5)}</span><span class="truncate" translate="no">${esc(g.n)}</span><span class="tabular-nums"><span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${RSS_COL[g.lv]}"></span>${G.lv} ${g.lv} · ${g.amt}</span></div>`).join('')}</div></details></div>`; }).join('')}</div>`);
  }

  // =====================================================================
  //  🌾 Reiter „Gather“ im Match: Spawns je Seite, wer wie viel gesammelt hat, Buff, Routen-Qualität
  // =====================================================================
  const START = { B: [813, 1334], R: [1349, 837] };
  const sideOf = (x, y) => { const r = RSS.find((q) => Math.hypot(q[0] - x, q[1] - y) < 8); if (r) return r[5]; const dB = Math.hypot(x - START.B[0], y - START.B[1]), dR = Math.hypot(x - START.R[0], y - START.R[1]); return Math.abs(dB - dR) < 120 ? 'M' : dB < dR ? 'B' : 'R'; };
  function gatherQual(M) {   // Buff (Tempo im Vergleich zum langsamsten der gleichen Stufe) + Laufweg + näheres freies Feld
    if (M._gq) return M._gq; const G = gatherList(M), base = {}; G.forEach((g) => { const r = (M.gat || []).find((q) => q[0] === g.s && q[5] === g.n); g.rate = r ? r[9] : 0; if (g.rate > 0) base[g.lv] = Math.min(base[g.lv] || 1e9, g.rate); });
    G.forEach((g) => { g.buff = g.rate > 0 && base[g.lv] ? g.rate / base[g.lv] - 1 : 0; g.saved = g.buff > 0.25 ? g.amt / base[g.lv] - g.amt / g.rate : 0;
      g.leg = null; g.alt = null; if (g.l) { const Lg = legsOf(g.l).filter((q) => Math.hypot(q.x1 - g.x, q.y1 - g.y) < 20 && q.b <= g.s + 15); g.leg = Lg.length ? Lg[Lg.length - 1] : null; }
      const from = g.leg ? [g.leg.x0, g.leg.y0] : g.cx != null ? [g.cx, g.cy] : null;
      if (from && (M.rsp || []).length) { const taken = (x, y) => G.some((o) => o !== g && o.s < g.s && Math.hypot(o.x - x, o.y - y) < 2); const dC = Math.hypot(g.x - from[0], g.y - from[1]);
        let best = null; M.rsp.forEach((r) => { if (r[0] > g.s || r[0] < g.s - 900 || (r[3] || 0) < g.lv || taken(r[1], r[2])) return; const d = Math.hypot(r[1] - from[0], r[2] - from[1]); if (!best || d < best.d) best = { d, x: r[1], y: r[2], lv: r[3] }; });
        if (best && dC > best.d * 1.3 && dC - best.d > 40) g.alt = Object.assign(best, { save: (dC - best.d) / 1.6 }); } });
    M._gq = G; return G;
  }
  let wGsel = '';
  function gathNone(M) {   // Match wurde vor der Sammel-Auswertung hochgeladen
    const de = lang() === 'de', pv = M.al.some((a) => a.sd && a.sd.prov != null);
    return panel('🌾 ' + (de ? 'Ressourcen in diesem Match' : 'Resources in this match'), `<div class="text-xs text-slate-300">${de ? 'Für dieses Match gibt es noch keine Sammel-Daten, weil es vorher hochgeladen wurde.' : 'There is no gathering data for this match yet, because it was uploaded earlier.'} ${isLead ? (de ? 'Lade den Match-Ordner unter 👑 Leadership noch einmal hoch, dann erscheinen hier Felder, Sammler, Buffs und Routen.' : 'Upload the match folder again under 👑 Leadership, then fields, gatherers, buffs and routes show up here.') : (de ? 'Die Leitung kann den Match-Ordner noch einmal hochladen.' : 'Leadership can upload the match folder again.')}</div>${pv ? `<div class="grid grid-cols-2 gap-2 mt-2">${M.al.map((a, k) => `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${ALC[k]}"><b style="color:${ALC[k]}">${esc(a.tag)}</b><div class="font-display text-2xl tabular-nums text-white">${fmt((a.sd || {}).prov || 0)}</div><div class="text-[11px] text-slate-400">${de ? 'Versorgungs-Punkte (Endstand)' : 'provision points (final)'}</div></div>`).join('')}</div>` : ''}`);
  }
  function mGathHtml(M, W) {
    if (!(M.gat || []).length && !(M.rsp || []).length) return gathNone(M);
    const G = WXG(), de = lang() === 'de', R = [0, (M.x && M.x.end) || 3600], A = gatherQual(M).filter((g) => !mAl || g.tag === mAl);
    const sideL = { B: '🔵 ' + G.blue, M: G.mid, R: '🔴 ' + G.red };
    const sp = (M.rsp || []), bySide = { B: [0, 0, 0, 0], M: [0, 0, 0, 0], R: [0, 0, 0, 0] }; sp.forEach((r) => { const s_ = sideOf(r[1], r[2]); bySide[s_][0]++; bySide[s_][r[3]] = (bySide[s_][r[3]] || 0) + 1; });
    const waves = {}; sp.forEach((r) => { const w = Math.floor(r[0] / 600); waves[w] = (waves[w] || 0) + 1; });
    const gotSide = (tag, s_) => gatherList(M).filter((g) => g.tag === tag && sideOf(g.x, g.y) === s_).length;
    const spawnCard = sp.length ? `<div class="grid sm:grid-cols-3 gap-2">${['B', 'M', 'R'].map((k) => `<div class="rounded-xl bg-ink-950/60 p-2"><b class="text-white">${sideL[k]}</b> <span class="text-[11px] text-slate-300">${bySide[k][0]} ${de ? 'Felder' : 'fields'} · ${[1, 2, 3].map((l) => `<span style="color:${RSS_COL[l]}">${bySide[k][l] || 0}</span>`).join(' / ')}</span><div class="text-[11px] text-slate-400">${M.al.map((a, i) => `<span style="color:${ALC[i]}">${esc(a.tag)} ${gotSide(a.tag, k)}</span>`).join(' · ')} ${de ? 'gesammelt' : 'gathered'}</div></div>`).join('')}</div>
      <div class="text-[11px] text-slate-400 mt-1">${de ? 'Wellen' : 'Waves'}: ${Object.entries(waves).map(([w, n]) => `${minClk(M, w * 10)} ${n}`).join(' · ')}</div>` : `<div class="text-xs text-slate-400">${de ? 'Keine Spawn-Daten (Ordner neu hochladen).' : 'No spawn data (re-upload the folder).'}</div>`;
    const buffed = A.filter((g) => g.buff > 0.25), badR = A.filter((g) => g.alt || (g.leg && (g.leg.waste > 20 || g.leg.turns >= 2)));
    const pl = {}; A.forEach((g) => { const o = (pl[g.n] = pl[g.n] || { n: g.n, tag: g.tag, c: 0, amt: 0, buff: 0, saved: 0, waste: 0, alt: 0 }); o.c++; o.amt += g.amt || 0; if (g.buff > 0.25) o.buff++; o.saved += g.saved || 0; o.waste += g.leg ? g.leg.waste : 0; if (g.alt) o.alt += g.alt.save; });
    const P = Object.values(pl).sort((a, b) => b.amt - a.amt);
    const svg = wMapSvg(matchRssLayer(M, null) + gatherLayer(M, null) + (wGsel ? (() => { const g = A.find((q) => q.s + '|' + q.n === wGsel); if (!g || !g.alt) return ''; const p = g2i([g.alt.x, g.alt.y]); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="22" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>`; })() : ''));
    return `${panel('🌾 ' + (de ? 'Ressourcen in diesem Match' : 'Resources in this match'), spawnCard)}
      <div class="flex flex-wrap items-center gap-2">${teamChips(M, W)}<button type="button" data-aoo-wnames aria-pressed="${wNames}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">🏷️ ${de ? 'Namen' : 'Names'}</button></div>
      <div class="panel rounded-2xl p-1.5 overflow-hidden">${svg}</div>
      ${panel('👥 ' + (de ? 'Wer hat gesammelt' : 'Who gathered'), `<div class="space-y-0.5">${P.map((o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" translate="no"><b style="color:${alCol(M, o.tag)}">${esc(o.n)}</b> <span class="text-slate-400">${o.c}× · ${G.amt} ${fmt(o.amt)}${o.buff ? ` · ⚡ ${o.buff}× Buff (−${mmss(o.saved)})` : ''}</span></span><span class="tabular-nums ${o.waste + o.alt > 60 ? 'text-red-300' : 'text-slate-300'}">${o.waste + o.alt > 1 ? (de ? 'verschenkt ' : 'wasted ') + mmss(o.waste + o.alt) : '✓'}</span></div>`).join('') || `<div class="text-xs text-slate-500">${G.gmNone}</div>`}</div>`)}
      ${panel('⚡ Buff', `<div class="text-[11px] text-slate-400">${de ? 'Sammel-Tempo im Vergleich zum langsamsten Sammeln der gleichen Stufe in diesem Match (≥ 25 % schneller = Buff). Geschätzt.' : 'Gathering speed compared with the slowest gathering of the same level in this match (≥ 25 % faster = buff). Estimated.'}</div>${buffed.length ? `<div class="space-y-0.5 mt-1">${buffed.map((g) => `<div class="grid grid-cols-[3.6rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${clk(M, g.s).slice(0, 5)}</span><span class="truncate" translate="no"><b style="color:${alCol(M, g.tag)}">${esc(g.n)}</b> ${G.lv} ${g.lv}</span><span class="tabular-nums text-emerald-300">+${Math.round(g.buff * 100)}% · −${mmss(g.saved)}</span></div>`).join('')}<div class="text-[11px] text-slate-300 mt-1">${de ? 'Zeit gespart gesamt' : 'Time saved total'}: <b>${mmss(buffed.reduce((s, g) => s + g.saved, 0))}</b></div></div>` : `<div class="text-xs text-slate-500">${de ? 'Kein Buff erkannt.' : 'No buff detected.'}</div>`}`)}
      ${panel('🧭 ' + (de ? 'Routen-Qualität' : 'Route quality'), `<div class="text-[11px] text-slate-400">${de ? 'Umweg auf dem Weg zum Feld, und ob zur selben Zeit ein näheres freies Feld (gleiche oder höhere Stufe) da war. Antippen zeigt das bessere Feld (weißer Kreis).' : 'Detour on the way to the field, and whether a closer free field (same or higher level) was available. Tap to show the better field (white circle).'}</div>${badR.length ? `<div class="space-y-0.5 mt-1">${badR.map((g) => `<button type="button" data-aoo-wgsel="${esc(g.s + '|' + g.n)}" class="w-full grid grid-cols-[3.6rem_1fr_auto] gap-2 text-left text-[11px] rounded px-2 py-0.5 ${wGsel === g.s + '|' + g.n ? 'bg-gold-500/15' : 'bg-ink-950/60 hover:bg-ink-800'}"><span class="tabular-nums text-slate-400">${clk(M, g.s).slice(0, 5)}</span><span class="truncate" translate="no"><b style="color:${alCol(M, g.tag)}">${esc(g.n)}</b> <span class="text-slate-400">${G.lv} ${g.lv}${g.leg && g.leg.turns >= 2 ? ' · ' + g.leg.turns + '↩' : ''}</span></span><span class="tabular-nums text-red-300">${g.leg && g.leg.waste > 20 ? '+' + Math.round(g.leg.waste) + ' s ' + (de ? 'Umweg' : 'detour') : ''}${g.alt ? (g.leg && g.leg.waste > 20 ? ' · ' : '') + (de ? 'näheres Feld −' : 'closer field −') + Math.round(g.alt.save) + ' s' : ''}</span></button>`).join('')}</div>` : `<div class="text-xs text-emerald-300 mt-1">✓ ${de ? 'Keine schlechten Routen gefunden.' : 'No bad routes found.'}</div>`}`)}
      ${secGatherM(M, R)}`;
  }
  // =====================================================================
  //  🧮 Routen-Rechner (Plan → Gather): beste Reihenfolge über die festen Punkte, mit 10-Min.-Wellen
  // =====================================================================
  let gcSide = 'B', gcN = 2, gcMin = 30, gcMid = false, gcRes = null;
  function gcRates() {   // aus euren Matches (Kingdom Ark zuerst): Ø Sammel-Tempo je Stufe + Laufgeschwindigkeit
    const L = (mList || []).filter((m) => (m.gat || []).length).sort((a, b) => (catOf(b) === 'kark') - (catOf(a) === 'kark'));
    const rate = { 1: [], 2: [], 3: [] }; L.forEach((m) => m.gat.forEach((g) => { if (g[9] > 0 && rate[g[3]]) rate[g[3]].push(g[9]); }));
    const med = (A, d) => { if (!A.length) return d; const S = A.slice().sort((a, b) => a - b); return S[Math.floor(S.length / 2)]; };
    return { r: { 1: med(rate[1], 0.3), 2: med(rate[2], 0.44), 3: med(rate[3], 0.59) }, v: 1.6, n: L.length };
  }
  function gcRun() {
    const K = gcRates(), T_ = gcMin * 60, WAVES = Math.max(1, Math.ceil(T_ / RSS_WAVE)), pool = RSS.map((r, i) => ({ r, i, p: Math.min(1, r[3] / (RSS_MATCHES * 6)) })).filter((o) => o.r[5] === gcSide || (gcMid && o.r[5] === 'M'));
    const used = new Map(), M_ = []; const st0 = START[gcSide];
    for (let k = 0; k < gcN; k++) { let pos = st0.slice(), t = 0; const stops = [];
      for (let it = 0; it < 60; it++) { let best = null;
        pool.forEach((o) => { const w = Math.floor(t / RSS_WAVE); if ((used.get(o.i) || -1) >= w) return; const d = Math.hypot(o.r[0] - pos[0], o.r[1] - pos[1]), walk = d / K.v, gt = RSS_AMT[o.r[2]] / K.r[o.r[2]], end = t + walk + gt; if (end > T_) return; const val = (RSS_AMT[o.r[2]] * o.p) / (walk + gt); if (!best || val > best.val) best = { o, walk, gt, val, end }; });
        if (!best) break; used.set(best.o.i, Math.floor((t + best.walk) / RSS_WAVE)); stops.push({ i: best.o.i, r: best.o.r, arr: t + best.walk, end: best.end }); t = best.end; pos = [best.o.r[0], best.o.r[1]]; }
      M_.push({ stops, t }); }
    gcRes = { M: M_, K, WAVES, amt: M_.reduce((s, m) => s + m.stops.reduce((a, q) => a + RSS_AMT[q.r[2]], 0), 0) };
  }
  function gcHtml() {
    const de = lang() === 'de', tg = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-md px-2 py-1 text-[11px] font-semibold">${l}</button>`;
    const res = gcRes ? `<div class="mt-2 text-[11px] text-slate-300">${de ? 'Grundlage' : 'Based on'}: ${gcRes.K.n ? `${gcRes.K.n} Matches` : (de ? 'Standardwerte' : 'defaults')} · ${de ? 'Tempo' : 'rate'} ${[1, 2, 3].map((l) => `${WXG().lv} ${l}: ${nf2(gcRes.K.r[l])}/s`).join(' · ')} · ${de ? 'Laufen' : 'walk'} ${gcRes.K.v} ${de ? 'Felder/s' : 'tiles/s'}</div>
      <div class="font-display text-lg text-white mt-1">≈ ${fmt(gcRes.amt)} ${WXG().amt} · ${de ? 'fertig nach' : 'done after'} ${mmss(Math.max(...gcRes.M.map((m) => m.t)))}</div>
      <div class="grid sm:grid-cols-2 gap-2 mt-1">${gcRes.M.map((m, k) => `<div class="rounded-xl bg-ink-950/60 p-2"><b style="color:${ROUTE_COLS[k % ROUTE_COLS.length]}">${de ? 'Marsch' : 'March'} ${k + 1}</b> <span class="text-[11px] text-slate-400">${m.stops.length} ${WXG().stops} · ${mmss(m.t)}</span><div class="text-[11px] text-slate-300 mt-0.5">${m.stops.map((q, j) => `${j + 1}. #${q.i + 1} <span style="color:${RSS_COL[q.r[2]]}">${WXG().lv} ${q.r[2]}</span> ${mmss(q.arr)}`).join(' · ')}</div></div>`).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-1">${de ? 'Geplant für den besten Fall: Welche Felder pro Welle kommen, ist Zufall – häufige Punkte werden bevorzugt. Ein Feld wird höchstens einmal pro 10-Min.-Welle eingeplant.' : 'Planned for the best case: which fields come per wave is random – frequent points are preferred. A field is used at most once per 10-min wave.'}</div>${isLead ? `<button type="button" data-aoo-gcsave class="mt-1 px-2.5 py-1 rounded-md border border-gold-500/60 text-gold-200 text-xs font-semibold">💾 ${de ? 'als Sammel-Routen speichern' : 'save as gather routes'}</button>` : ''}` : '';
    return panel('🧮 ' + (de ? 'Routen-Rechner' : 'Route calculator'), `<div class="text-[11px] text-slate-400">${de ? 'Rechnet die beste Reihenfolge über die festen Punkte deiner Seite: Laufzeit + Sammelzeit, mit 10-Min.-Wellen. Tempo aus euren hochgeladenen Matches.' : 'Calculates the best order over the fixed points of your side: walking + gathering time, with 10-min waves. Speeds from your uploaded matches.'}</div>
      <div class="flex flex-wrap items-center gap-1.5 mt-2">${tg('data-aoo-gcside="B"', gcSide === 'B', '🔵 ' + WXG().blue)}${tg('data-aoo-gcside="R"', gcSide === 'R', '🔴 ' + WXG().red)}${tg('data-aoo-gcmid', gcMid, '+ ' + WXG().mid)}
        <label class="text-[11px] text-slate-300 ml-2">${de ? 'Märsche' : 'Marches'} <input type="number" min="1" max="5" value="${gcN}" data-aoo-gcn class="w-14 rounded-md bg-ink-950 border border-ink-700 px-1.5 py-0.5 text-xs"></label>
        <label class="text-[11px] text-slate-300">${de ? 'Minuten' : 'Minutes'} <input type="number" min="10" max="60" step="5" value="${gcMin}" data-aoo-gcmin class="w-16 rounded-md bg-ink-950 border border-ink-700 px-1.5 py-0.5 text-xs"></label>
        <button type="button" data-aoo-gcrun class="px-2.5 py-1 rounded-md bg-gold-500/90 text-ink-950 text-xs font-semibold">🧮 ${de ? 'Berechnen' : 'Calculate'}</button>${gcRes ? `<button type="button" data-aoo-gcclr class="px-2 py-1 rounded-md border border-ink-600 text-xs">✖</button>` : ''}</div>${res}`);
  }
  const gcLayer = () => (gcRes ? routeLayer(gcRes.M.map((m, k) => ({ n: (lang() === 'de' ? 'Marsch ' : 'March ') + (k + 1), c: ROUTE_COLS[k % ROUTE_COLS.length], p: [START[gcSide]].concat(m.stops.map((q) => [q.r[0], q.r[1]])) }))) : '');
  function gcClick(e) {
    const t = e.target; let b;
    if ((b = t.closest('[data-aoo-gcside]'))) { gcSide = b.dataset.aooGcside; gcRes = null; render(); return true; }
    if (t.closest('[data-aoo-gcmid]')) { gcMid = !gcMid; gcRes = null; render(); return true; }
    if (t.closest('[data-aoo-gcrun]')) { const n = rootEl.querySelector('[data-aoo-gcn]'), m = rootEl.querySelector('[data-aoo-gcmin]'); if (n) gcN = Math.max(1, Math.min(5, +n.value || 2)); if (m) gcMin = Math.max(10, Math.min(60, +m.value || 30)); if (!mList && !mErr) loadMatches(); gcRun(); render(); return true; }
    if (t.closest('[data-aoo-gcclr]')) { gcRes = null; render(); return true; }
    if (t.closest('[data-aoo-gcsave]') && gcRes && isLead && st) { const add = gcRes.M.map((m, k) => ({ n: `${gcSide === 'B' ? WXG().blue : WXG().red} ${k + 1} (${lang() === 'de' ? 'Rechner' : 'calc'})`, c: ROUTE_COLS[(gRoutes().length + k) % ROUTE_COLS.length], p: [START[gcSide]].concat(m.stops.map((q) => [q.r[0], q.r[1]])) })); st.gRoutes = gRoutes().concat(add); changed(); gcRes = null; render(); return true; }
    return false;
  }
