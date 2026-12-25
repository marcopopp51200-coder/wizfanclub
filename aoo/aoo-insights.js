// Wiz fan Club – AOO Teil „Insights“: Auswertungen für die Leitung (Truppen-Stufen, Laufwege, Lane-Druck, Fehler, Gebäude, Kontrolle, Zusammenfassung)
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-gather → aoo-insights → aoo-page

  const WXI = () => lang() === 'de' ? {
    tier: 'Truppen-Stufen', tierD: 'Stufe des Haupt-Truppentyps je Marsch (T5 = Royal …/Elite …, T4 = Knight, Crossbowman …).', t5: 'T5-Anteil', low: 'mit T1–T3',
    out: 'Ausgelaufen', outD: 'Ab wann mindestens die Hälfte der restlichen Feld-Märsche nur noch T4 hatte oder deutlich kleiner war (unter 85 % der größten Marschgröße desselben Kommandanten-Paars). Einzelne kleine Märsche zählen nicht.', outT4: 'nur noch T4', outLess: 'weniger Truppen', since: 'ab', noOut: 'Niemand ausgelaufen.',
    eff: 'Laufweg-Effizienz', effD: 'Jeder Laufweg zwischen zwei Stopps wird mit der direkten Strecke verglichen. Umwege und Umdrehen kosten Zeit.', detour: 'Umweg', turns: 'umgedreht', lost: 'verschenkt', best: 'beste Wege', worst: 'schlechteste Wege', legs: 'Laufwege', per: 'Ø pro Marsch',
    iso: 'Isolierte Märsche', isoD: 'Allein unterwegs (kein eigener Marsch in der Nähe) und gestorben – ohne Gebäude, Ark oder Rally in der Nähe.', none: 'Keine gefunden.',
    ret: 'Rückkehr mit Truppen', retD: (n) => `Märsche, die mit mindestens ${n} Truppen (ohne traurig zu sein) in die Stadt zurückgelaufen sind – das kostet Zeit. Grenze unter Leadership einstellbar.`, back: 'Rückweg', open: '🧭 zeigen',
    rt: 'Rückkehrzeit nach dem Tod', rtD: 'Zeit vom traurigen Marsch (0 Truppen) bis zum nächsten frischen Marsch.', avg: 'Ø', max: 'max',
    lp: 'Lane-Druck', lpD: 'Märsche je Lane und Minute: grün = wir mehr, rot = Gegner mehr. Antippen springt in die Marsch-Linien.', our: 'Team',
    mc: 'Karten-Kontrolle', mcD: 'Anteil der Gebäude je Team Minute für Minute. Maus/Finger drüber für Werte.', maj: 'Minuten mit Mehrheit', streak: 'längste Kontrolle',
    def: 'Verteidigung', defD: 'Angriffe auf Gebäude: wie schnell kam der erste Verteidiger, und was fiel ohne Garnison.', react: 'Reaktionszeit', noGarn: 'ohne Garnison verloren', help: 'Hilfe in der Nähe, kam aber nicht', attacks: 'Angriffe', fell: 'gefallen', held: 'gehalten', noDef: 'kein Verteidiger',
    bld: 'Gebäude', bldAll: 'Alle Gebäude', heldT: 'gehalten', changes: 'Wechsel', pts: 'Punkte', garn: 'Garnison', tapB: 'Gebäude antippen für Details.',
    sum: 'Zusammenfassung', good: 'Stärken', bad: 'Probleme', go: '→',
    rally: '🔺 Rallys', retM: '↩ Rückkehr', isoM: '☠️ allein gestorben', effM: '🐌 Umwege'
  } : {
    tier: 'Troop tiers', tierD: 'Tier of the main troop type per march (T5 = Royal …/Elite …, T4 = Knight, Crossbowman …).', t5: 'T5 share', low: 'with T1–T3',
    out: 'Ran out', outD: 'From when at least half of the remaining field marches had only T4 or were clearly smaller (below 85% of the biggest march of the same commander pair). Single small marches do not count.', outT4: 'T4 only', outLess: 'fewer troops', since: 'from', noOut: 'Nobody ran out.',
    eff: 'Path efficiency', effD: 'Every walk between two stops is compared with the direct distance. Detours and turning around cost time.', detour: 'detour', turns: 'turned', lost: 'wasted', best: 'best paths', worst: 'worst paths', legs: 'walks', per: 'Ø per march',
    iso: 'Isolated marches', isoD: 'Alone (no own march nearby) and died – without a building, ark or rally nearby.', none: 'None found.',
    ret: 'Returns with troops', retD: (n) => `Marches that walked back to the city with at least ${n} troops (without being sad) – that costs time. Threshold in Leadership.`, back: 'way back', open: '🧭 show',
    rt: 'Return time after death', rtD: 'Time from a sad march (0 troops) to the next fresh march.', avg: 'Ø', max: 'max',
    lp: 'Lane pressure', lpD: 'Marches per lane and minute: green = we had more, red = enemy had more. Tap to jump to march lines.', our: 'Team',
    mc: 'Map control', mcD: 'Share of buildings per team minute by minute. Hover/tap for values.', maj: 'minutes with majority', streak: 'longest control',
    def: 'Defense', defD: 'Attacks on buildings: how fast the first defender arrived, and what fell without a garrison.', react: 'Reaction time', noGarn: 'lost without garrison', help: 'help nearby but did not come', attacks: 'attacks', fell: 'fell', held: 'held', noDef: 'no defender',
    bld: 'Buildings', bldAll: 'All buildings', heldT: 'held', changes: 'changes', pts: 'points', garn: 'Garrison', tapB: 'Tap a building for details.',
    sum: 'Summary', good: 'Strengths', bad: 'Problems', go: '→',
    rally: '🔺 Rallies', retM: '↩ Returns', isoM: '☠️ died alone', effM: '🐌 Detours'
  };
  const RALLY_COL = ['#a855f7', '#f97316'];   // Rallys: blaues Team lila, rotes Team orange
  // ---------- Truppen-Stufen (aus dem Haupt-Truppentyp des Marschs) ----------
  const TIER = [[/^(royal |elite |strife )|trebuchet/i, 5], [/^(long swordsman|knight|crossbowman|ballista)$/i, 4], [/^(spearman|heavy cavalry|composite bowman|mangonel)$/i, 3], [/^(swordsman|light cavalry|bowman|arcuballista)$/i, 2], [/^(warrior|horseman|slinger|battering ram)$/i, 1]];
  const tierOf = (ty) => { const s = String(ty || '').split(',')[0].trim(); if (!s) return null; for (const [re, t] of TIER) if (re.test(s)) return t; if (civU(s)) return /^elite/i.test(s) ? 5 : 4; return null; };
  const isField = (M, r) => { const own = (cmdT()[r[3]] || {}).r; return own ? ['x', 'r'].includes(own) : (r[8] || 0) >= 50000; };
  function tierStats(M) {
    if (M._ti) return M._ti; const P = {};
    (M.mar || []).slice().sort((a, b) => String(a[0]).localeCompare(String(b[0]))).forEach((r) => { if (!isField(M, r)) return; const t = tierOf(r[7]); const o = (P[r[1]] = P[r[1]] || { n: r[1], tag: r[2], c: 0, t5: 0, low: 0, max: 0, out4: null, outL: null, outPct: null, A: [], bp: {} });
      const s = r[8] || 0, k = [r[3], r[5]].join('|'), b = o.bp[k] || 0; o.A.push({ t: r[0], f4: t != null && t <= 4 && o.t5 > 0, sm: b > 0 && s < b * 0.85, pc: b ? s / b : 1 }); o.bp[k] = Math.max(b, s);
      o.c++; if (t === 5) o.t5++; if (t != null && t <= 3) o.low++; o.max = Math.max(o.max, s); });
    // ausgelaufen = ab hier war mindestens die Hälfte aller restlichen Märsche betroffen (mind. 3) – einzelne kleine oder T4-Märsche zählen nicht
    const from = (A, k) => { for (let i = 0; i + 3 <= A.length; i++) { if (!A[i][k]) continue; const R_ = A.slice(i), n = R_.filter((q) => q[k]).length; if (n >= 3 && n * 2 >= R_.length) return R_; } return null; };
    Object.values(P).forEach((o) => { const f = from(o.A, 'f4'), l = from(o.A, 'sm'); if (f) o.out4 = f[0].t; if (l) { o.outL = l[0].t; const q = l.filter((x) => x.sm); o.outPct = Math.round((q.reduce((x, y) => x + y.pc, 0) / q.length) * 100); } delete o.A; delete o.bp; });
    M._ti = P; return P;
  }
  function secTier(M, compact) {
    const I = WXI(), P = Object.values(tierStats(M)); if (!P.length) return '';
    const teams = M.al.filter((a) => !mAl || a.tag === mAl);
    const out = P.filter((o) => o.out4 || o.outL).sort((a, b) => String(a.out4 || a.outL).localeCompare(String(b.out4 || b.outL)));
    const head = `<div class="grid ${teams.length > 1 ? 'sm:grid-cols-2' : ''} gap-2">${teams.map((a) => { const T_ = P.filter((o) => o.tag === a.tag), c = T_.reduce((s, o) => s + o.c, 0), t5 = T_.reduce((s, o) => s + o.t5, 0), lo = T_.filter((o) => o.low).length;
      return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, a.tag)}"><b style="color:${alCol(M, a.tag)}">${esc(a.tag)}</b> <span class="text-[11px] text-slate-300">${I.t5} <b class="text-white">${c ? Math.round((t5 / c) * 100) : 0}%</b> · ${lo} ${lang() === 'de' ? 'Spieler' : 'players'} ${I.low} · ${out.filter((o) => o.tag === a.tag).length} ${I.out.toLowerCase()}</span></div>`; }).join('')}</div>`;
    if (compact) return panel('🪖 ' + I.tier, `<div class="text-[11px] text-slate-400 mb-1">${I.tierD}</div>${head}`);
    return panel('🪫 ' + I.out, `<div class="text-[11px] text-slate-400 mb-1">${I.outD}</div>${head}<div class="mt-2 space-y-0.5">${out.filter((o) => !mAl || o.tag === mAl).map((o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" translate="no"><b style="color:${alCol(M, o.tag)}">${esc(o.n)}</b> <span class="text-slate-400">${I.t5} ${Math.round((o.t5 / o.c) * 100)}%${o.low ? ' · ' + o.low + '× ' + I.low : ''}</span></span><span class="tabular-nums text-amber-300">${o.out4 ? I.outT4 + ' ' + I.since + ' ' + String(o.out4).slice(0, 5) : ''}${o.out4 && o.outL ? ' · ' : ''}${o.outL ? I.outLess + ' ' + I.since + ' ' + String(o.outL).slice(0, 5) + ' (' + o.outPct + '%)' : ''}</span></div>`).join('') || `<div class="text-xs text-slate-500">${I.noOut}</div>`}</div>`);
  }
  // ---------- Laufweg-Effizienz: Laufwege zwischen zwei Stopps ----------
  function legsOf(l) {   // Abschnitte zwischen Stillstand/Kampf; je Abschnitt Strecke, direkte Strecke, Umdrehen
    const P = l.P, out = []; let a = 0;
    const stop = (k) => k === P.length - 1 || (P[k + 1][0] - P[k][0] >= 8 && Math.hypot(P[k + 1][1] - P[k][1], P[k + 1][2] - P[k][2]) < 2.5) || l.F.some((f) => f[0] >= P[k][0] - 1 && f[0] <= (P[k + 1] ? P[k + 1][0] : P[k][0]));
    for (let k = 1; k < P.length; k++) { if (!stop(k)) continue; let len = 0, turns = 0, pv = null, mv = 0;
      for (let j = a + 1; j <= k; j++) { const dx = P[j][1] - P[j - 1][1], dy = P[j][2] - P[j - 1][2], d = Math.hypot(dx, dy); if (d > 150) { len = -1; break; } if (d < 0.5) continue; len += d; mv += P[j][0] - P[j - 1][0];
        if (d > 4) { const v = [dx / d, dy / d]; if (pv && pv[0] * v[0] + pv[1] * v[1] < -0.6) turns++; pv = v; } }
      const dir = Math.hypot(P[k][1] - P[a][1], P[k][2] - P[a][2]);
      if (len > 40 && mv > 0) { const sp = len / mv, waste = Math.max(0, (len - dir) / sp); out.push({ a: P[a][0], b: P[k][0], len, dir, turns, waste, x0: P[a][1], y0: P[a][2], x1: P[k][1], y1: P[k][2] }); }
      a = k; }
    return out;
  }
  function effStats(M) {
    if (M._ef) return M._ef; const L = lives(M), P = {};
    L.forEach((l) => { const G = legsOf(l); const o = (P[l.n] = P[l.n] || { n: l.n, tag: l.tag, legs: 0, len: 0, dir: 0, waste: 0, turns: 0, lives: 0, bad: [] }); o.lives++;
      G.forEach((g) => { o.legs++; o.len += g.len; o.dir += g.dir; o.waste += g.waste; o.turns += g.turns; if (g.waste > 25 || g.turns >= 2) o.bad.push(Object.assign({ l }, g)); }); });
    M._ef = P; return P;
  }
  function effLayer(M, R) {
    let h = ''; Object.values(effStats(M)).forEach((o) => { if (mAl && o.tag !== mAl) return; o.bad.forEach((g) => { if (R && (g.b < R[0] || g.a > R[1])) return; const l = g.l, P = l.P.filter((q) => q[0] >= g.a && q[0] <= g.b); if (P.length < 2) return; const I = P.map((q) => g2i([q[1], q[2]]));
      h += `<polyline points="${I.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="7 6" stroke-opacity=".85"><title>${esc(l.n)} · ${clk(M, g.a)}–${clk(M, g.b)} · +${Math.round(g.waste)} s ${WXI().detour}${g.turns ? ' · ' + g.turns + '× ' + WXI().turns : ''}</title></polyline>`; }); });
    return h;
  }
  function secEff(M, R) {
    const I = WXI(), E = Object.values(effStats(M)).filter((o) => o.legs && (!mAl || o.tag === mAl)); if (!E.length) return '';
    const teams = M.al.filter((a) => !mAl || a.tag === mAl);
    const row = (o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" translate="no"><b style="color:${alCol(M, o.tag)}">${esc(o.n)}</b> <span class="text-slate-400">${o.legs} ${I.legs} · ${Math.round((o.len / Math.max(1, o.dir)) * 100 - 100)}% ${I.detour} · ${o.turns}× ${I.turns}</span></span><b class="tabular-nums ${o.waste / o.lives > 30 ? 'text-red-300' : o.waste / o.lives > 12 ? 'text-amber-300' : 'text-emerald-300'}">${mmss(o.waste)} · ${Math.round(o.waste / o.lives)} s</b></div>`;
    const S = E.slice().sort((a, b) => b.waste / b.lives - a.waste / a.lives);
    const bad = E.flatMap((o) => o.bad).filter((g) => !R || (g.b >= R[0] && g.a <= R[1])).sort((a, b) => b.waste - a.waste).slice(0, 12);
    return panel('🐌 ' + I.eff, `<div class="text-[11px] text-slate-400">${I.effD}</div>
      <div class="grid ${teams.length > 1 ? 'sm:grid-cols-2' : ''} gap-2 mt-2">${teams.map((a) => { const T_ = E.filter((o) => o.tag === a.tag), w = T_.reduce((s, o) => s + o.waste, 0), lv = T_.reduce((s, o) => s + o.lives, 0); return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, a.tag)}"><b style="color:${alCol(M, a.tag)}">${esc(a.tag)}</b> <span class="text-[11px] text-slate-300">${I.lost} <b class="text-white">${mmss(w)}</b> · ${I.per} ${Math.round(w / Math.max(1, lv))} s</span></div>`; }).join('')}</div>
      <div class="grid lg:grid-cols-2 gap-3 mt-2"><div><div class="text-[10px] uppercase tracking-wider text-slate-500">${I.worst}</div><div class="space-y-0.5 mt-1">${S.slice(0, 10).map(row).join('')}</div></div><div><div class="text-[10px] uppercase tracking-wider text-slate-500">${I.best}</div><div class="space-y-0.5 mt-1">${S.slice(-10).reverse().map(row).join('')}</div></div></div>
      ${bad.length ? `<div class="text-[10px] uppercase tracking-wider text-slate-500 mt-2">${I.detour} (Top ${bad.length})</div><div class="space-y-0.5 mt-1">${bad.map((g) => `<button type="button" data-aoo-ijump="${Math.max(0, Math.floor(g.a / 60))}|${esc(g.l.n)}" class="w-full grid grid-cols-[5.5rem_1fr_auto] gap-2 text-left text-[11px] rounded bg-ink-950/60 hover:bg-ink-800 px-2 py-0.5"><span class="tabular-nums text-slate-400">${clk(M, g.a)}</span><span class="truncate" translate="no">${esc(g.l.n)} <span class="text-slate-400">${esc([g.l.c1, g.l.c2].filter(Boolean).join(' + '))}</span></span><span class="tabular-nums text-red-300">+${Math.round(g.waste)} s${g.turns ? ' · ' + g.turns + '↩' : ''}</span></button>`).join('')}</div>` : ''}`);
  }
  // ---------- Rallys als Dreiecke ----------
  function rallyLayer(M, R) {
    let h = ''; lives(M).forEach((l) => { if (roleOf(M, l.pl, l.c1) !== 'r') return; if (mAl && l.tag !== mAl) return; if (R && (l.b < R[0] || l.a > R[1])) return;
      const tgt = l.F.length ? [l.F[0][2], l.F[0][3]] : [l.P[l.P.length - 1][1], l.P[l.P.length - 1][2]], p = g2i(tgt), tr = Math.max(...l.P.map((q) => q[3] || 0)), r = 10 + Math.min(16, Math.sqrt(tr / 20000) * 3), c = RALLY_COL[l.t] || '#a855f7';
      h += `<path d="M${p[0].toFixed(1)},${(p[1] - r).toFixed(1)} L${(p[0] + r * 0.9).toFixed(1)},${(p[1] + r * 0.7).toFixed(1)} L${(p[0] - r * 0.9).toFixed(1)},${(p[1] + r * 0.7).toFixed(1)} Z" fill="${c}" fill-opacity=".85" stroke="#000" stroke-width="2"><title>Rally · ${esc(l.n)} · ${esc([l.c1, l.c2].filter(Boolean).join(' + '))} · ${clk(M, l.a)} · ${short(tr)}${l.wiped ? ' · 💀' : ''}</title></path>`; });
    return h;
  }
  // ---------- Isolierte Märsche (allein gestorben) ----------
  function isoList(M) {
    if (M._iso) return M._iso; const L = lives(M), out = [];
    L.forEach((l) => { if (!l.wiped || roleOf(M, l.pl, l.c1) === 'r') return; const t = l.b, q = lifeAt(l, t); if (!q) return;
      if (nearB4(q[0], q[1]) || inBoxUI(q[0], q[1])) return;
      const mates = L.some((o) => o !== l && o.tag === l.tag && o.a <= t && o.b >= t - 5 && (() => { const p = lifeAt(o, Math.min(o.b, t)); return p && Math.hypot(p[0] - q[0], p[1] - q[1]) < 60; })());
      if (mates) return; const en = l.F.length ? (M.x.pl[l.F[l.F.length - 1][4]] || [])[0] : '';
      out.push({ l, t, x: q[0], y: q[1], en }); });
    M._iso = out; return out;
  }
  // ---------- Rückkehr mit Truppen + Rückkehrzeit nach dem Tod ----------
  function retList(M) {
    const lim = DEF().ret || 100000, key = 'r' + lim; if (M._rt && M._rt.k === key) return M._rt.v; const L = lives(M), x = M.x, out = [];
    const cityAt = (pi, t) => { const c = (x.cty || []).find((q) => q[0] === pi); if (!c) return null; let r = null; c[1].forEach((q) => { if (q[0] <= t) r = q; }); return r; };
    const gat = new Set(typeof gatherList === 'function' ? gatherList(M).map((g) => g.l).filter(Boolean) : []);
    L.forEach((l) => { if (l.wiped || gat.has(l)) return; const e = l.P[l.P.length - 1]; if ((e[3] || 0) < lim) return; const c = cityAt(l.pl, l.b); if (!c || Math.hypot(c[1] - e[1], c[2] - e[2]) > 25) return;
      let k = l.P.length - 1; while (k > 0 && !l.F.some((f) => f[1] >= l.P[k][0] - 2 && f[0] <= l.P[k][0])) { if (k > 1 && l.P[k][0] - l.P[k - 1][0] >= 8 && Math.hypot(l.P[k][1] - l.P[k - 1][1], l.P[k][2] - l.P[k - 1][2]) < 2.5) break; k--; }
      const from = l.P[Math.max(0, k)]; out.push({ l, t0: from[0], t1: l.b, tr: e[3], x: from[1], y: from[2], dur: l.b - from[0] }); });
    M._rt = { k: key, v: out }; return out;
  }
  function deathReturn(M) {
    if (M._dr) return M._dr; const L = lives(M), by = {}; L.forEach((l) => { (by[l.n] = by[l.n] || []).push(l); }); const P = {};
    Object.entries(by).forEach(([n, A]) => { A.sort((a, b) => a.a - b.a); A.forEach((l, i) => { if (!l.wiped) return; const nx = A.slice(i + 1).find((o) => o.a > l.b); if (!nx) return; const o = (P[n] = P[n] || { n, tag: l.tag, c: 0, sum: 0, max: 0 }); const d = nx.a - l.b; o.c++; o.sum += d; o.max = Math.max(o.max, d); }); });
    M._dr = P; return P;
  }
  function retLayer(M, R) { let h = ''; retList(M).forEach((r) => { if (mAl && r.l.tag !== mAl) return; if (R && (r.t1 < R[0] || r.t0 > R[1])) return; const p = g2i([r.x, r.y]); h += `<text x="${p[0].toFixed(1)}" y="${(p[1] + 9).toFixed(1)}" text-anchor="middle" font-size="26">↩️<title>${esc(r.l.n)} · ${clk(M, r.t0)} · ${short(r.tr)} · ${mmss(r.dur)} ${WXI().back}</title></text>`; }); return h; }
  function isoLayer(M, R) { let h = ''; isoList(M).forEach((r) => { if (mAl && r.l.tag !== mAl) return; if (R && (r.t < R[0] || r.t > R[1])) return; const p = g2i([r.x, r.y]); h += `<text x="${p[0].toFixed(1)}" y="${(p[1] + 9).toFixed(1)}" text-anchor="middle" font-size="26">☠️<title>${esc(r.l.n)} · ${clk(M, r.t)}${r.en ? ' · ' + esc(r.en) : ''}</title></text>`; }); return h; }
  const jumpBtn = (M, s, n) => `<button type="button" data-aoo-ijump="${Math.max(0, Math.floor(s / 60))}|${esc(n)}" class="text-sky-300 hover:underline">${WXI().open}</button>`;
  function secMistakes(M) {
    const I = WXI(), iso = isoList(M).filter((r) => !mAl || r.l.tag === mAl), ret = retList(M).filter((r) => !mAl || r.l.tag === mAl), D = Object.values(deathReturn(M)).filter((o) => !mAl || o.tag === mAl).sort((a, b) => b.sum / b.c - a.sum / a.c);
    const cnt = (A, f) => { const C = {}; A.forEach((r) => { const k = f(r); C[k] = (C[k] || 0) + 1; }); return Object.entries(C).sort((a, b) => b[1] - a[1]); };
    return `${panel('☠️ ' + I.iso + ` (${iso.length})`, `<div class="text-[11px] text-slate-400">${I.isoD}</div>${iso.length ? `<div class="text-[11px] text-slate-300 mt-1">${cnt(iso, (r) => r.l.n).slice(0, 10).map(([n, c]) => `<b translate="no">${esc(n)}</b> ${c}×`).join(' · ')}</div><div class="space-y-0.5 mt-1 max-h-64 overflow-y-auto">${iso.map((r) => `<div class="grid grid-cols-[5.5rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${clk(M, r.t)}</span><span class="truncate" translate="no"><b style="color:${alCol(M, r.l.tag)}">${esc(r.l.n)}</b> <span class="text-slate-400">${zn(zm(imgZone(...g2i([r.x, r.y]))))}${r.en ? ' · vs ' + esc(r.en) : ''}</span></span>${jumpBtn(M, r.t - 60, r.l.n)}</div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${I.none}</div>`}`)}
      ${panel('↩️ ' + I.ret + ` (${ret.length})`, `<div class="text-[11px] text-slate-400">${I.retD(fmt(DEF().ret || 100000))}</div>${ret.length ? `<div class="text-[11px] text-slate-300 mt-1">${cnt(ret, (r) => r.l.n).slice(0, 10).map(([n, c]) => `<b translate="no">${esc(n)}</b> ${c}×`).join(' · ')}</div><div class="space-y-0.5 mt-1 max-h-64 overflow-y-auto">${ret.sort((a, b) => b.tr - a.tr).map((r) => `<div class="grid grid-cols-[5.5rem_1fr_auto_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${clk(M, r.t0)}</span><span class="truncate" translate="no"><b style="color:${alCol(M, r.l.tag)}">${esc(r.l.n)}</b> <span class="text-slate-400">${esc([r.l.c1, r.l.c2].filter(Boolean).join(' + '))}</span></span><span class="tabular-nums text-amber-300">${short(r.tr)} · ${mmss(r.dur)}</span>${jumpBtn(M, r.t0 - 30, r.l.n)}</div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${I.none}</div>`}`)}
      ${panel('⏳ ' + I.rt, `<div class="text-[11px] text-slate-400">${I.rtD}</div><div class="grid sm:grid-cols-2 gap-1 mt-1">${D.slice(0, 20).map((o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" translate="no"><b style="color:${alCol(M, o.tag)}">${esc(o.n)}</b> <span class="text-slate-400">${o.c}×</span></span><span class="tabular-nums ${o.sum / o.c > 90 ? 'text-red-300' : 'text-slate-300'}">${I.avg} ${mmss(o.sum / o.c)} · ${I.max} ${mmss(o.max)}</span></div>`).join('') || `<div class="text-xs text-slate-500">${I.none}</div>`}</div>`)}`;
  }
  // ---------- Lane-Druck (Lane × Minute) ----------
  function lanePress(M) {
    if (M._lp) return M._lp; const L = lives(M), end = M.x.end, nm = Math.ceil(end / 60), G = {};
    for (let m = 0; m < nm; m++) { const t = m * 60 + 30; L.forEach((l) => { if (l.a > t || l.b < t) return; const q = lifeAt(l, t); if (!q) return; const p = g2i([q[0], q[1]]); const z = zm(inBoxUI(q[0], q[1]) ? 0 : imgZone(p[0], p[1])); const k = z + '|' + m; (G[k] = G[k] || [0, 0])[l.t] = ((G[k] || [0, 0])[l.t] || 0) + 1; }); }
    M._lp = { G, nm }; return M._lp;
  }
  // unser Team = die Allianz, die in den meisten eigenen Matches dieses Kingdoms vorkommt
  function ourIdx(M) {
    const c = {}; (mList || []).filter((q) => (q.cat || 'kark') !== 'other').forEach((q) => (q.al || []).forEach((a) => { c[a.tag] = (c[a.tag] || 0) + 1; }));
    let b = 0; M.al.forEach((a, k) => { if ((c[a.tag] || 0) > (c[M.al[b].tag] || 0)) b = k; }); return b;
  }
  function secLanePress(M) {
    const I = WXI(), { G, nm } = lanePress(M), me = mAl ? tIdx(M, mAl) : ourIdx(M), op = 1 - me;
    const cell = (z, m) => { const v = G[z + '|' + m] || [0, 0], d = (v[me] || 0) - (v[op] || 0), a = Math.min(1, Math.abs(d) / 6); return `<td data-aoo-ijump="${m}|" title="${minClk(M, m)} · ${M.al[me].tag} ${v[me] || 0} : ${v[op] || 0} ${M.al[op] ? M.al[op].tag : ''}" class="cursor-pointer text-center tabular-nums text-[10px] ${d ? 'text-white' : 'text-slate-600'}" style="background:${d > 0 ? `rgba(16,185,129,${0.15 + a * 0.6})` : d < 0 ? `rgba(239,68,68,${0.15 + a * 0.6})` : 'transparent'}">${d > 0 ? '+' + d : d || '·'}</td>`; };
    return panel('🛣️ ' + I.lp, `<div class="flex flex-wrap items-center justify-between gap-2"><div class="text-[11px] text-slate-400">${I.lpD} ${I.our}: <b style="color:${alCol(M, M.al[me].tag)}">${esc(M.al[me].tag)}</b></div>${teamChips(M, WX())}</div>
      <div class="overflow-x-auto mt-1"><table class="text-[10px] border-separate" style="border-spacing:1px;table-layout:fixed;width:${40 + nm * 21}px"><colgroup><col style="width:40px">${'<col style="width:20px">'.repeat(nm)}</colgroup><thead><tr><th></th>${Array.from({ length: nm }, (_, m) => `<th class="text-slate-500 font-normal text-left whitespace-nowrap" style="overflow:visible">${m % 5 === 0 ? minClk(M, m).slice(0, 5) : ''}</th>`).join('')}</tr></thead><tbody>${[5, 4, 3, 2, 1].map((z) => `<tr><th class="pr-2 text-left text-gold-200">${zn(z)}</th>${Array.from({ length: nm }, (_, m) => cell(z, m)).join('')}</tr>`).join('')}</tbody></table></div>`);
  }
  // ---------- Karten-Kontrolle über Zeit ----------
  function ctrlSeries(M) {
    if (M._mc) return M._mc; const { O, end } = owners(M), nm = Math.ceil(end / 60), n = BLD.length, S = [];
    for (let m = 0; m <= nm; m++) { const t = m * 60, c = [0, 0]; BLD.forEach((b) => { let o = ''; (O[b.id] || []).forEach((g) => { if (g[0] <= t) o = g[2]; }); const i = o ? tIdx(M, o) : -1; if (i >= 0 && i < 2) c[i]++; }); S.push([m, c[0] / n, c[1] / n, c[0], c[1]]); }
    M._mc = S; return S;
  }
  function secCtrl(M) {
    const I = WXI(), S = ctrlSeries(M); if (!S.length) return ''; const CW = 900, CH = 200, m1 = S[S.length - 1][0] || 1, X_ = (m) => 50 + (m / m1) * (CW - 70), mid = CH / 2;
    const up = S.map((r) => `${X_(r[0]).toFixed(1)},${(mid - r[1] * (mid - 12)).toFixed(1)}`).join(' '), dn = S.map((r) => `${X_(r[0]).toFixed(1)},${(mid + r[2] * (mid - 12)).toFixed(1)}`).join(' ');
    let g = `<polygon points="${X_(0)},${mid} ${up} ${X_(m1)},${mid}" fill="${ALC[0]}" fill-opacity=".55"/><polygon points="${X_(0)},${mid} ${dn} ${X_(m1)},${mid}" fill="${ALC[1]}" fill-opacity=".55"/><line x1="50" x2="${CW - 20}" y1="${mid}" y2="${mid}" stroke="#000" stroke-width="1.5"/>`;
    arkSpawns(M).forEach((sp, i) => { g += `<line x1="${X_(sp / 60)}" x2="${X_(sp / 60)}" y1="6" y2="${CH - 18}" stroke="#facc15" stroke-dasharray="4 4"/><text x="${X_(sp / 60) + 3}" y="14" font-size="11" fill="#facc15">🏺${i + 1}</text>`; });
    for (let m = 0; m <= m1; m += 5) g += `<text x="${X_(m)}" y="${CH - 4}" text-anchor="middle" font-size="11" fill="#64748b">${minClk(M, m).slice(0, 5)}</text>`;
    const maj = [0, 1].map((i) => S.filter((r) => r[3 + i] > r[4 - i]).length);
    const streak = [0, 1].map((i) => { let b = 0, c = 0; S.forEach((r) => { if (r[3 + i] > r[4 - i]) { c++; b = Math.max(b, c); } else c = 0; }); return b; });
    return panel('🗺️ ' + I.mc, `<div class="text-[11px] text-slate-400">${I.mcD}</div><div class="flex flex-wrap gap-3 text-[11px] mt-1">${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)}: ${maj[i]} ${I.maj} · ${I.streak} ${streak[i]} Min.</b>`).join('')}</div>
      <div class="text-[11px] text-slate-300 min-h-[1.2rem]" data-aoo-scinfo></div><svg viewBox="0 0 ${CW} ${CH}" class="w-full h-auto touch-pan-y" data-aoo-mcs data-m1="${m1}" style="cursor:crosshair">${g}<g data-aoo-sch pointer-events="none"></g></svg>`);
  }
  function mcHover(sv, clientX) {
    const M = mList && mList.find((m) => m.id === selM); if (!M) return; const S = ctrlSeries(M); const pt = sv.createSVGPoint(); pt.x = clientX; pt.y = 0; const cm = sv.getScreenCTM(); if (!cm) return; const vx = pt.matrixTransform(cm.inverse()).x;
    const CW = 900, CH = 200, m1 = +sv.dataset.m1 || 1, m = Math.max(0, Math.min(m1, Math.round(((vx - 50) / (CW - 70)) * m1))), r = S[m] || S[S.length - 1], X_ = 50 + (m / m1) * (CW - 70);
    const g = sv.querySelector('[data-aoo-sch]'); if (g) g.innerHTML = `<line x1="${X_}" x2="${X_}" y1="6" y2="${CH - 18}" stroke="#e2e8f0" stroke-width="1.5"/>`;
    const box = sv.parentElement && sv.parentElement.querySelector('[data-aoo-scinfo]'); if (box) box.innerHTML = `<b class="tabular-nums text-white">${minClk(M, m)}</b> · ${M.al.map((a, i) => `<b style="color:${ALC[i]}">${esc(a.tag)} ${r[3 + i]} (${Math.round(r[1 + i] * 100)}%)</b>`).join(' · ')} · ${lang() === 'de' ? 'neutral' : 'neutral'} ${BLD.length - r[3] - r[4]}`;
  }
  // ---------- Verteidigung: Angriffe auf Gebäude ----------
  function defStats(M) {
    if (M._df) return M._df; const { O } = owners(M), L = lives(M), out = [];
    const secR = (r) => { const s = M.x ? clkToSec(M, String(r[0]).slice(0, 8)) : null; return s; };
    const byB = {}; (M.rep || []).forEach((r) => { const b = bAt(r[25], r[26]); const s = secR(r); if (!b || s == null) return; (byB[b.id] = byB[b.id] || []).push([s, r]); });
    Object.entries(byB).forEach(([bid, R]) => { R.sort((a, b) => a[0] - b[0]); const b = bById(bid), bp = BPOS[bid]; let ep = null;
      const flush = () => { if (!ep) return; const own = ownerAt(M, bid, ep.a - 1); if (!own) { ep = null; return; } const atk = ep.R.find((x) => x[1][4] && x[1][4] !== own); if (!atk) { ep = null; return; }
        const after = ownerAt(M, bid, ep.b + 30); const garn = ep.R.some((x) => String(x[1][1] || '').includes(' / ') && x[1][2] === own);
        let first = null; L.forEach((l) => { if (l.tag !== own || l.b < ep.a || l.a > ep.b + 120) return; for (let t = Math.max(ep.a, l.a); t <= Math.min(ep.b + 120, l.b); t += 5) { const q = lifeAt(l, t); if (q && Math.hypot(q[0] - bp[0], q[1] - bp[1]) < 30) { if (first == null || t < first) first = t; break; } } });
        const near = new Set(); L.forEach((l) => { if (l.tag !== own || l.b < ep.a || l.a > ep.a) return; const q = lifeAt(l, ep.a); if (q && Math.hypot(q[0] - bp[0], q[1] - bp[1]) < 150) near.add(l.n); });
        out.push({ b, own, atk: atk[1][4], a: ep.a, e: ep.b, fell: after && after !== own, garn, react: first != null ? Math.max(0, first - ep.a) : null, near: [...near] }); ep = null; };
      R.forEach(([s, r]) => { if (ep && s - ep.b > 120) flush(); if (!ep) ep = { a: s, b: s, R: [] }; ep.b = s; ep.R.push([s, r]); }); flush(); });
    out.sort((a, b) => a.a - b.a); M._df = out; return out;
  }
  function secDefense(M) {
    const I = WXI(), D = defStats(M).filter((d) => !mAl || d.own === mAl); if (!D.length) return panel('🛡️ ' + I.def, `<div class="text-xs text-slate-500">${I.none}</div>`);
    const teams = M.al.filter((a) => !mAl || a.tag === mAl);
    return panel('🛡️ ' + I.def, `<div class="flex flex-wrap items-center justify-between gap-2"><div class="text-[11px] text-slate-400">${I.defD}</div>${teamChips(M, WX())}</div>
      <div class="grid ${teams.length > 1 ? 'sm:grid-cols-2' : ''} gap-2 mt-2">${teams.map((a) => { const T_ = D.filter((d) => d.own === a.tag), rc = T_.map((d) => d.react).filter((v) => v != null); return `<div class="rounded-xl bg-ink-950/60 p-2 border-l-4" style="border-color:${alCol(M, a.tag)}"><b style="color:${alCol(M, a.tag)}">${esc(a.tag)}</b> <span class="text-[11px] text-slate-300">${T_.length} ${I.attacks} · ${T_.filter((d) => d.fell).length} ${I.fell} · ${I.react} Ø ${rc.length ? mmss(rc.reduce((s, v) => s + v, 0) / rc.length) : '–'} · <span class="text-red-300">${T_.filter((d) => d.fell && !d.garn).length} ${I.noGarn}</span></span></div>`; }).join('')}</div>
      <div class="space-y-0.5 mt-2 max-h-80 overflow-y-auto">${D.map((d) => `<div class="grid grid-cols-[5.5rem_1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="tabular-nums text-slate-400">${clk(M, d.a)}</span><span class="truncate"><b style="color:${alCol(M, d.own)}">${esc(d.own)}</b> ${esc(bName(d.b, T()))} ← <b style="color:${alCol(M, d.atk)}">${esc(d.atk)}</b>${d.fell && !d.garn ? ` <span class="text-red-300">· ${I.noGarn}</span>` : ''}${d.fell && d.react == null && d.near.length ? ` <span class="text-amber-300" translate="no">· ${I.help}: ${d.near.slice(0, 4).map(esc).join(', ')}</span>` : ''}</span><span class="tabular-nums ${d.fell ? 'text-red-300' : 'text-emerald-300'}">${d.fell ? I.fell : I.held} · ${d.react == null ? I.noDef : d.react <= 5 ? (lang() === 'de' ? 'Verteidiger schon da' : 'defender already there') : I.react + ' ' + mmss(d.react)}</span></div>`).join('')}</div>`);
  }
  // ---------- Reiter „Gebäude“ ----------
  let wBldTab = '';
  function mBldHtml(M, W) {
    const I = WXI(), { O, end } = owners(M), B = typeof bldLoss === 'function' ? bldLoss(M) : null, D = defStats(M);
    const rows = BLD.map((b) => { const G = O[b.id] || []; const held = M.al.map((a) => G.filter((g) => g[2] === a.tag).reduce((s, g) => s + (g[1] - g[0]), 0)); 
      return { b, held, ch: Math.max(0, G.length - 1), pts: M.al.map((a) => (B ? Math.round(B.pts[b.id][a.tag] || 0) : 0)), ng: D.filter((d) => d.b.id === b.id && d.fell && !d.garn).length, att: D.filter((d) => d.b.id === b.id).length }; }).filter((r) => r.held.some((v) => v > 0) || r.att);
    const tbl = `<div class="overflow-x-auto"><table class="w-full text-[11px]"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-500"><th class="text-left">${I.bld}</th>${M.al.map((a, i) => `<th class="text-right" style="color:${ALC[i]}">${esc(a.tag)} ${I.heldT}</th>`).join('')}<th class="text-right">${I.changes}</th><th class="text-right">${I.attacks}</th>${B ? M.al.map((a, i) => `<th class="text-right" style="color:${ALC[i]}">${I.pts} ≈</th>`).join('') : ''}<th class="text-right">${I.noGarn}</th></tr></thead>
      <tbody>${rows.map((r) => `<tr data-aoo-mbld="${r.b.id}" class="border-t border-ink-800 cursor-pointer hover:bg-ink-800/60 ${wBld === r.b.id ? 'bg-gold-500/10' : ''}"><td class="py-0.5">${esc(bName(r.b, T()))} <span class="text-slate-500">${zn(r.b.lane || imgZone(r.b.x, r.b.y))}</span></td>${r.held.map((h) => `<td class="text-right tabular-nums">${mmss(h)} <span class="text-slate-500">${Math.round((h / end) * 100)}%</span></td>`).join('')}<td class="text-right tabular-nums">${r.ch}</td><td class="text-right tabular-nums">${r.att}</td>${B ? r.pts.map((p) => `<td class="text-right tabular-nums">${fmt(p)}</td>`).join('') : ''}<td class="text-right tabular-nums ${r.ng ? 'text-red-300' : 'text-slate-500'}">${r.ng || '–'}</td></tr>`).join('')}${B ? `<tr class="border-t border-ink-700 font-bold"><td class="py-0.5 text-white">Σ</td><td colspan="${M.al.length + 2}"></td>${M.al.map((a, q) => `<td class="text-right tabular-nums" style="color:${ALC[q]}">${fmt(rows.reduce((s, r) => s + r.pts[q], 0))}</td>`).join('')}<td></td></tr>` : ''}</tbody></table></div>`;
    const t = T();
    return `${panel('🏛️ ' + I.bldAll, `<div class="text-[11px] text-slate-400 mb-1">${I.tapB}</div>${tbl}`)}${wBld ? bldCardFull(M, t) : ''}${secDefense(M)}${secBldTl(M, W)}${typeof secBldLoss === 'function' ? secBldLoss(M) : ''}`;
  }
  function bldCardFull(M, t) {   // wie die Karte, aber ganzes Spiel + Kommandanten der Garnison
    const keep = mT; mT = [0, 999]; let h = ''; try { h = bldCard(M, t); } finally { mT = keep; }
    const b = bById(wBld); if (!b) return h;
    const reps = (M.rep || []).filter((r) => { const bb = bAt(r[25], r[26]); return bb && bb.id === b.id && String(r[1] || '').includes(' / '); });
    const G = {}; reps.forEach((r) => { const g = String(r[1]).split(' / ')[0].trim(); const o = (G[g] = G[g] || { n: g, tag: r[2], c: 0, cm: new Set() }); o.c++; });
    const CM = {}; (M.rep || []).forEach((r) => { if (G[r[3]] && String(r[1] || '').includes(' / ') && bAt(r[25], r[26]) && bAt(r[25], r[26]).id === b.id) { const k = [r[5], r[7]].filter(Boolean).join(' + '); if (k) { const c = (CM[r[3]] = CM[r[3]] || {}); c[k] = (c[k] || 0) + 1; } } });
    Object.values(G).forEach((o) => { o.cm = new Set(Object.entries(CM[o.n] || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map((e) => e[0])); });
    const L = Object.values(G).sort((p, q) => q.c - p.c);
    return h + (L.length ? panel('🛡️ ' + WXI().garn + ' · ' + esc(bName(b, t)), `<div class="space-y-0.5">${L.map((o) => `<div class="grid grid-cols-[1fr_auto] gap-2 text-[11px] rounded bg-ink-950/60 px-2 py-0.5"><span class="truncate" translate="no"><b style="color:${alCol(M, o.tag)}">${esc(o.n)}</b> <span class="text-slate-400">${[...o.cm].filter(Boolean).map(esc).join(' · ')}</span></span><span class="tabular-nums text-slate-300">${o.c}× ${lang() === 'de' ? 'in Berichten' : 'in reports'}</span></div>`).join('')}</div>`) : '');
  }
  // ---------- Zusammenfassung (3 Stärken / 3 Probleme je Team) ----------
  function secSummary(M) {
    const I = WXI(), de = lang() === 'de'; if (!M.x) return '';
    let A = null, iso = [], ret = [], ti = {}, ef = {}, df = [], mc = [], bl = null;
    try { A = arkEng(M); } catch (e) { /* egal */ } try { iso = isoList(M); } catch (e) { /* egal */ } try { ret = retList(M); } catch (e) { /* egal */ }
    try { ti = tierStats(M); } catch (e) { /* egal */ } try { ef = effStats(M); } catch (e) { /* egal */ } try { df = defStats(M); } catch (e) { /* egal */ }
    try { mc = ctrlSeries(M); } catch (e) { /* egal */ } try { bl = bldLoss(M); } catch (e) { /* egal */ }
    const teams = M.al.map((a, i) => { const tag = a.tag, P = [], G = []; const add = (arr, sc, tx, tab) => arr.push({ sc, tx, tab });
      if (A) A.forEach((k, j) => { const R = k.rows.filter((r) => r.tag === tag), late = R.filter((r) => r.st !== 'ok').length, sc = teamArkSc(A, tag, j); if (late >= 4) add(P, late * 3, de ? `Ark ${j + 1}: ${late} Spieler zu spät/nicht da` : `Ark ${j + 1}: ${late} players late/missing`, 'mid'); else if (sc != null && sc >= 85) add(G, sc / 10, de ? `Ark ${j + 1}: pünktlich (Score ${sc})` : `Ark ${j + 1}: on time (score ${sc})`, 'mid'); });
      const is = iso.filter((r) => r.l.tag === tag).length; if (is >= 3) add(P, is * 2, de ? `${is} Märsche allein gestorben` : `${is} marches died alone`, 'ana');
      const rt = ret.filter((r) => r.l.tag === tag).length; if (rt >= 3) add(P, rt * 1.5, de ? `${rt}× mit Truppen zurückgelaufen` : `${rt}× walked back with troops`, 'ana');
      const out = Object.values(ti).filter((o) => o.tag === tag && (o.out4 || o.outL)).length; if (out >= 3) add(P, out * 1.5, de ? `${out} Spieler ausgelaufen (T4/weniger Truppen)` : `${out} players ran out (T4/fewer troops)`, 'ana');
      const E = Object.values(ef).filter((o) => o.tag === tag), w = E.reduce((s, o) => s + o.waste, 0) / Math.max(1, E.reduce((s, o) => s + o.lives, 0)); if (w > 15) add(P, w / 3, de ? `Ø ${Math.round(w)} s Umweg pro Marsch` : `Ø ${Math.round(w)} s detour per march`, 'march'); else if (E.length) add(G, 3, de ? `saubere Laufwege (Ø ${Math.round(w)} s Umweg)` : `clean paths (Ø ${Math.round(w)} s detour)`, 'march');
      const ng = df.filter((d) => d.own === tag && d.fell && !d.garn).length; if (ng >= 2) add(P, ng * 2.5, de ? `${ng} Gebäude ohne Garnison verloren` : `${ng} buildings lost without garrison`, 'bld');
      const pv = (a.sd || {}).prov, po = ((M.al[1 - i] || {}).sd || {}).prov; if (pv != null && po != null) { if (pv > po * 1.5 && pv - po > 300) add(G, 4, de ? `mehr Versorgungs-Punkte (${fmt(pv)} zu ${fmt(po)})` : `more provision points (${fmt(pv)} vs ${fmt(po)})`, 'gath'); else if (po > pv * 1.5 && po - pv > 300) add(P, 4, de ? `weniger Versorgungs-Punkte (${fmt(pv)} zu ${fmt(po)})` : `fewer provision points (${fmt(pv)} vs ${fmt(po)})`, 'gath'); }
      const maj = mc.filter((r) => r[3 + i] > r[4 - i]).length, majO = mc.filter((r) => r[4 - i] > r[3 + i]).length; if (maj > majO * 1.3) add(G, 5, de ? `Karte kontrolliert (${maj} Min. Mehrheit)` : `controlled the map (${maj} min majority)`, 'tl'); else if (majO > maj * 1.3) add(P, 5, de ? `Karte meist beim Gegner (${majO} Min.)` : `map mostly enemy's (${majO} min)`, 'tl');
      if (bl && bl.tot[tag] > 3000) add(P, bl.tot[tag] / 1000, de ? `≈ ${fmt(bl.tot[tag])} Punkte durch Gebäudeverluste` : `≈ ${fmt(bl.tot[tag])} points lost to building losses`, 'bld');
      const sd = a.sd || {}, so = (M.al[1 - i] || {}).sd || {}; if (sd.ark > (so.ark || 0)) add(G, 6, de ? `mehr Ark-Punkte (${fmt(sd.ark)})` : `more ark points (${fmt(sd.ark)})`, 'tl');
      return { a, i, P: P.sort((x, y) => y.sc - x.sc).slice(0, 3), G: G.sort((x, y) => y.sc - x.sc).slice(0, 3) }; });
    const it = (o, c) => `<button type="button" data-aoo-mtab="${o.tab}" class="w-full text-left text-[11px] rounded bg-ink-950/60 hover:bg-ink-800 px-2 py-1 ${c}">${esc(o.tx)} <span class="text-slate-500">${I.go}</span></button>`;
    return panel('📋 ' + I.sum, `<div class="grid ${teams.length > 1 ? 'lg:grid-cols-2' : ''} gap-3">${teams.filter((T_) => !mAl || T_.a.tag === mAl).map((T_) => `<div class="rounded-xl p-2 border-l-4" style="border-color:${ALC[T_.i]}"><b style="color:${ALC[T_.i]}">${esc(T_.a.tag)}</b>
      <div class="grid sm:grid-cols-2 gap-2 mt-1"><div><div class="text-[10px] uppercase tracking-wider text-emerald-400">✅ ${I.good}</div><div class="space-y-0.5 mt-0.5">${T_.G.map((o) => it(o, 'text-emerald-200')).join('') || '<div class="text-[11px] text-slate-500">–</div>'}</div></div>
      <div><div class="text-[10px] uppercase tracking-wider text-red-400">⚠️ ${I.bad}</div><div class="space-y-0.5 mt-0.5">${T_.P.map((o) => it(o, 'text-red-200')).join('') || '<div class="text-[11px] text-slate-500">–</div>'}</div></div></div></div>`).join('')}</div>`);
  }
