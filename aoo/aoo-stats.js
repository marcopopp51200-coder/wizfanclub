// Wiz fan Club – AOO Teil „My Stats“: Profil, Filling, Analyse, Spiele (aus unseren Berichten)
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

  // =====================================================================
  //  📊 Filling (aoo-filling.json – aus Excel-Liste oder automatisch aus Kampfberichten)
  // =====================================================================
  let fill = null, fillErr = false, fillLoading = false;
  let fRep = LS.get('aoo_frep', ''), fSide = 'all', fQ = '', fAllP = false, lateRule = LS.get('aoo_late', 'p25');
  const lateJ = (j) => !!j && j[0] > 0;   // spät = nach dem ersten Treffer angekommen
  const LATE = { rep: (j) => true, s10: (j) => j[0] > 10, s20: (j) => j[0] > 20, p25: (j) => j[2] > 0 && j[1] / j[2] < 0.25, k100: (j) => j[1] < 100000 };
  const isLate = (r, n) => (r.j && r.j[n]) ? lateJ(r.j[n]) : (r.late || []).includes(n);
  // 🧪 Testmodus: ergänzt Beispieldaten für alles, was in den echten Berichten (noch) nicht vorkommt
  let testMode = LS.get('aoo_test', '') === '1', statsRaw = null, fillRaw = null;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const BGP = { sow_e: [1192.2, 1072.9], ob_e: [1282.7, 1072.8], sky_e: [1252.7, 1172.8], da_n: [1132.7, 1162.8] };
  function testStats(m0) {
    const m = clone(m0), og = m.ownGarrisons[0], er = m.enemyRallies[0], or0 = m.ownRallies[0], eg0 = (m.enemyGarrisons || [])[0];
    if (og) m.ownGarrisons.push(Object.assign(clone(og), { b: 'sow_e', pos: BGP.sow_e, t: '21:46', min: 45, held: false, troops: 1650000, kp: 3100000, kpLost: 5200000, test: 1 }));
    if (er) m.enemyRallies.push(Object.assign(clone(er), { b: 'sow_e', pos: BGP.sow_e, t: '21:46', min: 45, troops: 1500000, test: 1 }));
    ['Super Nix', 'HaHHIbal', 'TeamFuzionˢᶜ', 'Ёgoza'].forEach((n, i) => { m.sw.push([1, 45 + i * 0.2, 'sow_e', 305000 + i * 9000, n, 'Ivan IV + Achilles', BGP.sow_e[0], BGP.sow_e[1]]); (m.gp = m.gp || []).push([BGP.sow_e[0], BGP.sow_e[1], 45 + i * 0.2, 3, n, 305000 + i * 9000]); });
    m.gp.push([BGP.sow_e[0], BGP.sow_e[1], 45, 2, er ? er.lead : 'Test', 1500000]);
    if (or0) m.ownRallies.push(Object.assign(clone(or0), { b: 'ob_e', pos: BGP.ob_e, t: '21:51', min: 50, enemyLeft: 0, kp: 2400000, kpLost: 900000, test: 1 }));
    if (eg0) (m.enemyGarrisons = m.enemyGarrisons || []).push(Object.assign(clone(eg0), { b: 'ob_e', pos: BGP.ob_e, t: '21:51', min: 50, kpOurs: 2400000, kpTheirs: 900000, test: 1 }));
    ['ownGarrisons', 'enemyRallies', 'ownRallies', 'enemyGarrisons'].forEach((k) => (m[k] || []).sort((a, b) => a.min - b.min));
    // zweiter Gegner-Leader mit anderen Werten → sichtbare Unterschiede im Vergleich
    const er2 = er && Object.assign(clone(er), { b: 'sky_e', pos: BGP.sky_e, t: '21:56', min: 55, troops: 1250000, test: 1, lead: 'TestGegner' });
    if (er2 && er2.L) { er2.L.name = 'TestGegner'; er2.L.info = { lv: [60, 55], st: [6, 5], aw: [true, false], sk: ['5555', '5511'] }; er2.L.gear = er2.L.gear.slice(0, 6);
      er2.L.arm = (er2.L.arm || []).map((x) => [x[0], (x[1] || []).map((b) => [b[0], b[1], Math.round(b[2] * 6) / 10]), x[2], x[3], (x[4] || []).map((i) => [i[0], i[1], 'g'])]); m.enemyRallies.push(er2); }
    if (og) m.ownGarrisons.push(Object.assign(clone(og), { b: 'sky_e', pos: BGP.sky_e, t: '21:56', min: 55, held: true, troops: 1900000, test: 1 }));
    // Heatmap-Punkte rund um die Test-Kämpfe
    const P = (b, k, mn, n) => { const [x, y] = BGP[b]; m.pts.push([x + (mn % 3) * 4 - 4, y + (mn % 2) * 5 - 2, k, mn, n, 0, 0]); };
    [44, 45, 45, 46, 46, 47].forEach((mn, i) => P('sow_e', i % 3 ? 0 : 2, mn, ['Super Nix', 'HaHHIbal', 'TeamFuzionˢᶜ'][i % 3]));
    [48, 49, 49, 50, 50, 51, 52].forEach((mn, i) => P('ob_e', 0, mn, ['ClownyMaaLaaKii', 'JohnWShepard'][i % 2]));
    [54, 55, 55, 56].forEach((mn, i) => P('sky_e', i ? 0 : 2, mn, 'TestGegner'));
    m.gp.push([BGP.sky_e[0], BGP.sky_e[1], 55, 2, 'TestGegner', 1250000]);
    ['ownGarrisons', 'enemyRallies', 'ownRallies', 'enemyGarrisons'].forEach((k) => (m[k] || []).sort((a, b) => a.min - b.min));
    m.title = '🧪 ' + m.title;
    return m;
  }
  function testFill(reps) {
    const R0 = clone(reps), rep = R0.find((r) => r.src === 'reports');
    // Muster: [Märsche, davon spät] → rot (2/2), gelb (1/1), grün, diagonal (2/1), grün, gelb (1/1)
    const PAT = [[2, 2], [1, 1], [1, 0], [2, 1], [1, 0], [1, 1], [1, 0], [2, 0]];
    if (rep) rep.sides.forEach((sd) => sd.sections.forEach((sc) => {
      const base = sc.rows[0]; if (!base) return;
      const names = sc.cols.slice(0, PAT.length), c = {}, lc = {}, jn = [];
      let tt = 6;
      names.forEach((n, i) => { const [v, l] = PAT[i]; c[n] = v; if (l) lc[n] = l; for (let k = 0; k < l; k++) { jn.push([n, tt, 240000 + i * 30000 + k * 15000, 18]); tt += 7; } });
      if (names[2]) jn.push([names[2], 58, 0, 26]);
      jn.sort((a, b) => a[1] - b[1]);
      const cv = [[0, 1650000], [8, 1400000], [15, 1100000], [22, 1250000], [30, 900000], [38, 1020000], [46, 600000], [55, 300000], [64, 0]];
      sc.rows.push(Object.assign(clone(base), { l: (sc.kind === 'atk' ? 'Atk ' : 'Def ') + (sc.rows.length + 1), t: '21:46', s: '🧪 Test', s_en: '🧪 test', r: sc.kind === 'atk' ? 'Win' : 'Lost', ok: sc.kind === 'atk',
        c, lc, late: Object.keys(lc), j: Object.fromEntries(Object.keys(lc).map((n) => [n, [jn.find((x) => x[0] === n)[1], 0, 1650000]])), cv, st0: 1650000, st: names.filter((n) => c[n] - (lc[n] || 0) > 0), jn,
        atk: sc.kind === 'atk' ? null : { r: 1, s: 4 } }));
    }));
    return R0;
  }
  function applyTest() {
    stats = statsRaw ? (testMode && statsRaw[0] ? [testStats(statsRaw[0])].concat(statsRaw.slice(1)) : statsRaw) : stats;
    fill = fillRaw ? (testMode ? testFill(fillRaw) : fillRaw) : fill;
  }
  function loadFill() {
    if (fillLoading) return; fillLoading = true; fillErr = false;
    kdFile('filling')
      .then((d) => { fillRaw = (d && d.reports) || []; applyTest(); }).catch(() => { fillErr = true; fill = null; })
      .finally(() => { fillLoading = false; if (sub === 'fill' || sub === 'profile') render(); });
  }
  const resOk = (r) => r.ok;
  let fKind = LS.get('aoo_fkind', 'def') === 'atk' ? 'atk' : 'def', fPOpen = LS.get('aoo_fpopen', '1') === '1', fSort = 'fills', fOpenRow = {};
  const FX = () => lang() === 'de' ? { kDef: '🛡️ Garnison', kAtk: '⚔️ Rally', sortBy: 'Sortieren', sFills: 'nach Füllungen', sTeam: 'nach Team', troops: 'Truppen', troopsInfo: 'Truppen = bekannte Truppen beim Nachfüllen (aus den Berichten; Startbesetzung ohne Einzelwerte).',
      empty: 'Ohne Einträge', mainF: 'Hauptfüller', cOk: 'rechtzeitig', cLate1: '1× spät', cLate2: 'ab 2× spät', cMix: '1× rechtzeitig + 1× spät', rs: 'Rally + Swarm', mfTip: 'Name antippen = Hauptfüller (blau)', target: 'Ziel + Leader', bld: 'Gebäude + Leader', start: 'Am Anfang drin (0 s)', startTr: 'Start', joined: 'gejoint', left: 'raus', curve: 'Truppen im Verlauf', noCurve: 'Für diese Zeile gibt es keinen Verlauf (nur aus Kampfberichten).', tap: 'Zeile antippen = Verlauf', sec: 's', noTeam: 'ohne Team' }
    : { kDef: '🛡️ Garrison', kAtk: '⚔️ Rally', sortBy: 'Sort', sFills: 'by fills', sTeam: 'by team', troops: 'Troops', troopsInfo: 'Troops = known troops when joining (from the reports; starting members have no single values).',
      empty: 'No entries', mainF: 'main filler', cOk: 'on time', cLate1: '1× late', cLate2: '2×+ late', cMix: '1× on time + 1× late', rs: 'rally + swarm', mfTip: 'tap a name = main filler (blue)', target: 'Target + leader', bld: 'Building + leader', start: 'In from the start (0 s)', startTr: 'Start', joined: 'joined', left: 'left', curve: 'Troops over time', noCurve: 'No timeline for this row (only from battle reports).', tap: 'Tap a row = timeline', sec: 's', noTeam: 'no team' };
  function fillStats(rep, sides) {
    const P = {};
    sides.forEach((sd) => sd.sections.forEach((sec) => {
      sec.cols.forEach((n, j) => { const p = (P[n] = P[n] || { n, fills: 0, ev: 0, late: 0, asg: 0, asgHit: 0, tr: 0 }); if (sec.assigned[j]) p.asg += sec.rows.length; });
      sec.rows.forEach((r) => {
        Object.entries(r.c).forEach(([n, v]) => {
          const p = (P[n] = P[n] || { n, fills: 0, ev: 0, late: 0, asg: 0, asgHit: 0, tr: 0 });
          p.fills += v; p.ev += 1; if (isLate(r, n)) p.late += 1;
          const j = sec.cols.indexOf(n); if (j >= 0 && sec.assigned[j]) p.asgHit += 1;
        });
        (r.jn || []).forEach((x) => { if (x[3] === 18 && P[x[0]]) P[x[0]].tr += x[2] || 0; });
      });
    }));
    return Object.values(P).sort((a, b) => b.fills - a.fills || b.ev - a.ev || a.n.localeCompare(b.n));
  }
  const teamOfName = (n) => { if (!st) return ''; const a = normN(n); const p = st.players.find((x) => { const b = normN(x.name); return b && a && (a === b || (b.length >= 3 && a.includes(b)) || (a.length >= 3 && b.includes(a))); }); return p ? p.team : ''; };
  function curveSvg(r) {
    const F = FX(), cv = r.cv || [], jn = r.jn || [];
    if (!cv.length) return `<div class="text-xs text-slate-500">${F.noCurve}</div>`;
    const W = 640, H = 210, L = 52, Rr = 16, top = 16, bot = 150;
    const tMax = Math.max(10, ...cv.map((x) => x[0]), ...jn.map((x) => x[1])), yMax = Math.max(1, ...cv.map((x) => x[1]));
    const X = (t) => L + t / tMax * (W - L - Rr), Y = (v) => bot - v / yMax * (bot - top);
    const at = (t) => { let v = cv[0][1]; cv.forEach((x) => { if (x[0] <= t) v = x[1]; }); return v; };
    let g = '';
    [0, .5, 1].forEach((f) => { const v = yMax * f; g += `<line x1="${L}" y1="${Y(v).toFixed(1)}" x2="${W - Rr}" y2="${Y(v).toFixed(1)}" stroke="#2e3a55" stroke-dasharray="3 4"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#94a3b8">${short(v)}</text>`; });
    g += `<polyline points="${cv.map((x) => X(x[0]).toFixed(1) + ',' + Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="#22d3ee" stroke-width="3.5" stroke-linejoin="round"/>`;
    g += `<circle cx="${X(cv[0][0])}" cy="${Y(cv[0][1])}" r="5" fill="#a5f3fc"/><circle cx="${X(cv[cv.length - 1][0])}" cy="${Y(cv[cv.length - 1][1])}" r="5" fill="#a5f3fc"/>`;
    jn.forEach((x, i) => { const xx = X(x[1]), yy = Y(at(x[1])), c = x[3] === 18 ? '#f5c542' : '#f87171', ly = bot + 18 + (i % 3) * 14;
      g += `<line x1="${xx.toFixed(1)}" y1="${top}" x2="${xx.toFixed(1)}" y2="${bot}" stroke="${c}" stroke-opacity=".5" stroke-dasharray="3 3"/><circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="6" fill="${c}" stroke="#000"/>
        <text x="${xx.toFixed(1)}" y="${ly}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${c}">${esc(x[0])} ${x[3] === 18 ? '+' + short(x[2]) : '↩'}</text>`; });
    g += `<line x1="${L}" y1="${bot}" x2="${W - Rr}" y2="${bot}" stroke="#475569"/>`;
    for (let t = 0; t <= tMax; t += tMax > 80 ? 20 : 10) g += `<text x="${X(t).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#64748b">${t}${F.sec}</text>`;
    return `<div class="text-[11px] font-bold uppercase tracking-wider text-gold-300 mb-1">📉 ${F.curve}</div><svg viewBox="0 0 ${W} ${H}" class="w-full h-auto max-w-3xl">${g}</svg>
      <div class="mt-1 text-[11px] text-slate-300"><b class="text-slate-400">⏱️ ${F.start}:</b> <span translate="no">${esc((r.st || []).join(', ') || '–')}</span> · ${F.startTr} <b class="text-white">${short(r.st0 || cv[0][1])}</b></div>
      <div class="mt-0.5 flex flex-wrap gap-1">${jn.map((x) => `<span class="px-1.5 py-0.5 rounded text-[10px] ${x[3] === 18 ? 'bg-amber-400/15 text-amber-200' : 'bg-red-500/15 text-red-200'}" translate="no">+${x[1]}${F.sec} ${esc(x[0])} ${x[3] === 18 ? F.joined + ' · ' + short(x[2]) : F.left}</span>`).join('')}</div>`;
  }
  function cellStyle(v, lc) {   // grün = rechtzeitig, gelb = 1× spät, rot = ab 2× spät, diagonal = 1× rechtzeitig + 1× spät
    const on = v - lc;
    if (lc >= 2) return 'background:rgba(248,113,113,.32);color:#fecaca;box-shadow:inset 0 0 0 1px rgba(248,113,113,.7)';
    if (lc === 1 && on >= 1) return 'background:linear-gradient(135deg,rgba(52,211,153,.5) 50%,rgba(250,204,21,.5) 50%);color:#fff;box-shadow:inset 0 0 0 1px rgba(250,204,21,.6)';
    if (lc === 1) return 'background:rgba(250,204,21,.3);color:#fef08a;box-shadow:inset 0 0 0 1px rgba(250,204,21,.7)';
    return 'background:rgba(52,211,153,.22);color:#a7f3d0;box-shadow:inset 0 0 0 1px rgba(52,211,153,.5)';
  }
  const mfKey = (sec) => sec.b || sec.title || '';
  const isMain = (sec, n) => !!(st && st.mf && (st.mf[mfKey(sec)] || []).includes(n));
  function secHtml(sec, t, key) {
    const q = fQ.trim().toLowerCase(), F = FX();
    const hit = (n) => q && n.toLowerCase().includes(q);
    const tot = sec.cols.map((n) => sec.rows.reduce((a, r) => a + (r.c[n] || 0), 0));
    const wins = sec.rows.filter(resOk).length, unk = sec.rows.filter((r) => r.r === '?').length;
    const bnm = sec.b && bById(sec.b) ? bName(bById(sec.b), t) : ((EN() && sec.title_en) || sec.title);
    const th = sec.cols.map((n, j) => { const main = sec.assigned[j] || isMain(sec, n);
      return `<th class="px-1 pb-1 align-bottom"><${isLead ? `button type="button" data-aoo-mf="${esc(mfKey(sec))}|${esc(n)}" title="${F.mfTip}"` : 'div'} class="text-[11px] font-semibold leading-tight max-w-[6.5rem] break-words px-1 py-0.5 rounded ${main ? 'bg-sky-500/30 text-sky-100' : 'text-slate-200'} ${hit(n) ? 'ring-2 ring-gold-400 text-gold-200' : ''}" translate="no">${esc(n)}</${isLead ? 'button' : 'div'}></th>`; }).join('');
    const nc = sec.cols.length + 4;
    const atkB = (a) => !a ? '' : a.r && a.s ? `<div class="mt-0.5 text-[10px] font-bold text-orange-300">🎯+🐝 ${F.rs}</div>` : a.r ? `<div class="mt-0.5 text-[10px] font-bold text-red-300">🎯 Rally</div>` : a.s ? `<div class="mt-0.5 text-[10px] font-bold text-gold-300">🐝 Swarm</div>` : '';
    const rows = sec.rows.map((r, ri) => { const rk = key + ':' + ri, open = !!fOpenRow[rk], rc = r.r === '?' ? '#94a3b8' : r.ok ? '#34d399' : '#f87171';
      return `<tr class="border-t border-ink-800 ${r.cv ? 'cursor-pointer' : ''} hover:bg-ink-800/40" data-aoo-frow="${esc(rk)}">
        <td class="aoo-sticky px-2 py-1.5 whitespace-nowrap text-xs font-semibold text-slate-200" style="box-shadow:inset 3px 0 0 ${rc}">${r.cv ? (open ? '▾ ' : '▸ ') : ''}${esc(r.l)}</td>
        <td class="px-1.5 py-1.5 text-xs tabular-nums text-slate-300 whitespace-nowrap">${esc(r.t)}</td>
        <td class="px-1.5 py-1.5 text-[11px] leading-tight min-w-[8rem] max-w-[11rem]"><div class="text-slate-100">${esc(bnm)}</div>
          ${r.ld ? `<div class="text-sky-200" translate="no">👑 ${esc(r.ld)}</div><div class="text-[10px] text-slate-500" translate="no">${esc((r.lh || []).filter(Boolean).join(' + '))}</div>` : ''}
          <div class="text-[10px] text-slate-500 truncate">${esc(EN() && r.s_en ? r.s_en : r.s)}</div></td>
        <td class="px-1 py-1.5 text-center"><span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${r.r === '?' ? 'bg-ink-800 text-slate-400' : r.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}">${esc(t['fRes_' + r.r] || r.r)}</span>${atkB(r.atk)}</td>
        ${sec.cols.map((n) => { const v = r.c[n] || 0, lc = Math.min(v, r.lc ? (r.lc[n] || 0) : ((r.late || []).includes(n) ? 1 : 0));
          return `<td class="text-center tabular-nums text-xs py-1.5 ${hit(n) ? 'bg-gold-500/10' : ''}">${v ? `<span class="inline-grid place-items-center w-6 h-6 rounded-md font-bold ${v >= 2 ? 'text-sm' : ''}" style="${cellStyle(v, lc)}">${v}</span>` : '<span class="text-ink-700">·</span>'}</td>`; }).join('')}
      </tr>${open ? `<tr><td colspan="${nc}" class="px-2 py-2 bg-ink-950/70">${curveSvg(r)}</td></tr>` : ''}`; }).join('');
    const hd = (l) => `<th class="text-left text-[10px] uppercase tracking-wider text-slate-500 font-medium px-1.5 align-bottom pb-1">${l}</th>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <div><div class="font-display text-lg text-gold-300">${sec.kind === 'atk' ? '⚔️' : '🛡️'} ${esc(sec.kind === 'atk' && sec.b ? 'Rally → ' + bnm : bnm + (sec.b ? ' – ' + t.garrison : ''))}</div>
          <div class="text-[11px] text-slate-400">${esc((EN() && sec.sub_en) || sec.sub || '')}${sec.rows.some((r) => r.cv) ? ' · ' + F.tap : ''}${isLead ? ' · ' + F.mfTip : ''}</div></div>
        <div class="flex gap-1 text-[11px]"><span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">✓ ${wins}</span><span class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 font-bold">✕ ${sec.rows.length - wins - unk}</span>${unk ? `<span class="px-2 py-0.5 rounded-full bg-ink-800 text-slate-400 font-bold">? ${unk}</span>` : ''}</div>
      </div>
      ${sec.rows.length ? `<div class="overflow-x-auto -mx-1 px-1"><table class="text-sm border-separate border-spacing-0">
        <thead><tr><th class="aoo-sticky text-left text-[10px] uppercase tracking-wider text-slate-500 font-medium px-2 align-bottom pb-1">#</th>${hd(t.fTime)}${hd(sec.kind === 'atk' ? F.target : F.bld)}${hd(t.fRes)}${th}</tr></thead>
        <tbody>${rows}
          <tr class="border-t-2 border-gold-500/30"><td class="aoo-sticky px-2 py-1.5 text-xs font-bold text-gold-300">${t.fTotal}</td><td></td><td></td><td></td>
            ${tot.map((v, j) => `<td class="text-center text-xs font-bold tabular-nums py-1.5 ${hit(sec.cols[j]) ? 'bg-gold-500/10' : ''} ${v ? 'text-white' : 'text-slate-600'}">${v}</td>`).join('')}</tr>
        </tbody></table></div>` : `<div class="text-xs text-slate-500">${t.fNoSec}</div>`}
    </div>`;
  }
  function fillHtml(t) {
    if (!fill && !fillErr) { loadFill(); return `<div class="py-12 text-center text-sm text-slate-400">${t.fLoading}</div>`; }
    if (fillErr || !fill.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.fErr}</div>`;
    if (!st && !stLoading) loadState(false);
    const F = FX();
    const rep = fill.find((r) => r.id === fRep) || fill[0]; fRep = rep.id;
    const sides0 = fSide === 'all' || !rep.sides.some((s) => s.name === fSide) ? rep.sides : rep.sides.filter((s) => s.name === fSide);
    const sides = sides0.map((sd) => Object.assign({}, sd, { sections: sd.sections.filter((sc) => (sc.kind || 'def') === fKind) }));
    let stats = fillStats(rep, sides);
    stats.forEach((p) => { p.team = teamOfName(p.n); });
    const hasTeam = stats.some((p) => p.team);
    if (fSort === 'team' && hasTeam) stats = stats.slice().sort((a, b) => (a.team || '~').localeCompare(b.team || '~') || b.fills - a.fills);
    const q = fQ.trim().toLowerCase();
    const shown = fAllP || q ? stats.filter((p) => !q || p.n.toLowerCase().includes(q)) : stats.slice(0, 10);
    const maxF = Math.max(1, ...stats.map((p) => p.fills));
    const chip = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    // alle Gebäude: Abschnitte mit Gebäude-ID, dazu leere Gebäude als Liste
    const EB = I18N.en.B, secsAll = [];
    sides.forEach((sd) => sd.sections.forEach((sc, si) => secsAll.push([sd, sc, sd.name + ':' + fKind + ':' + si])));
    const withB = new Set(secsAll.map(([, sc]) => sc.b).filter(Boolean));
    const kinds = new Set(secsAll.filter(([, sc]) => !sc.b).map(([, sc]) => Object.keys(EB).find((k) => (sc.title || '').toLowerCase().includes(String(EB[k]).toLowerCase()))).filter(Boolean));
    const anyB = secsAll.some(([, sc]) => sc.b);
    const emptyL = anyB || !secsAll.length ? BLD.filter((b) => !withB.has(b.id)).map((b) => bName(b, t)) : Object.keys(t.B).filter((k) => !kinds.has(k)).map((k) => t.B[k]);
    const ordered = secsAll.slice().sort((a, b) => { const ia = a[1].b ? BLD.findIndex((x) => x.id === a[1].b) : 99, ib = b[1].b ? BLD.findIndex((x) => x.id === b[1].b) : 99; return ia - ib; });
    return `
      <div class="flex gap-1.5 overflow-x-auto pb-1">${fill.map((r) => chip(`data-aoo-frep="${esc(r.id)}"`, r.id === rep.id, (r.src === 'reports' ? '🤖 ' : '📄 ') + esc(r.title))).join('')}</div>
      <div class="text-[11px] text-slate-400 -mt-2">${esc((EN() && rep.note_en) || rep.note || '')}</div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700">${chip('data-aoo-fkind="def"', fKind === 'def', F.kDef)}${chip('data-aoo-fkind="atk"', fKind === 'atk', F.kAtk)}</div>
        ${rep.sides.length > 1 ? `<div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700 overflow-x-auto">${chip('data-aoo-fside="all"', fSide === 'all', t.fAll)}${rep.sides.map((s) => chip(`data-aoo-fside="${esc(s.name)}"`, fSide === s.name, esc(s.name))).join('')}</div>` : ''}
        <input data-aoo-fq value="${esc(fQ)}" placeholder="${t.fSearch}" class="flex-1 min-w-[10rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm focus:outline-none focus:border-gold-500/60">
      </div>
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" data-aoo-fpopen class="font-display text-lg text-gold-300">${fPOpen ? '▾' : '▸'} 🏅 ${t.fPlayers} <span class="text-xs text-slate-400 font-sans">(${stats.length})</span></button>
          ${fPOpen && hasTeam ? `<div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${chip('data-aoo-fsort="fills"', fSort === 'fills', F.sFills)}${chip('data-aoo-fsort="team"', fSort === 'team', F.sTeam)}</div>` : ''}
        </div>
        ${fPOpen ? `<div class="mt-2 space-y-1">${shown.map((p) => `<div class="grid grid-cols-[1.5rem_1fr_auto] items-center gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5">
            <span class="text-xs text-slate-500 tabular-nums">${stats.indexOf(p) + 1}</span>
            <div class="min-w-0"><div class="flex items-center gap-2">${p.team ? `<span class="text-[10px] font-bold px-1 rounded text-ink-950" style="background:${teamCol(p.team)}">${p.team}</span>` : ''}<span class="text-sm text-slate-100 truncate" translate="no">${esc(p.n)}</span>
              ${p.asg ? `<span class="text-[10px] px-1.5 rounded bg-sky-500/20 text-sky-200">${t.fAssigned} ${p.asgHit}/${p.asg}</span>` : ''}</div>
              <div class="mt-1 h-1.5 rounded-full bg-ink-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300" style="width:${Math.round(p.fills / maxF * 100)}%"></div></div></div>
            <div class="text-right text-[11px] text-slate-400 whitespace-nowrap"><b class="text-white text-sm tabular-nums">${p.fills}</b> ${p.fills === 1 ? t.fFill1 : t.fFills}${p.tr ? ` · 🪖 <b class="text-slate-200">${short(p.tr)}</b>` : ''}<br>${p.ev} ${t.fEvents}${p.late ? ` · <span class="text-amber-300">${p.late} ${t.fLate}</span>` : ''}</div>
          </div>`).join('') || `<div class="text-xs text-slate-500">${t.fNoSec}</div>`}</div>
          ${!q && stats.length > 10 ? `<button type="button" data-aoo-fallp class="mt-2 w-full px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${fAllP ? t.fShowLess : t.fShowAll + ` (${stats.length})`}</button>` : ''}
          ${stats.some((p) => p.tr) ? `<div class="mt-1 text-[10px] text-slate-500">🪖 ${F.troopsInfo}</div>` : ''}` : ''}
      </div>
      <div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
        <span><span class="inline-block w-3 h-3 rounded bg-sky-500/40 align-middle"></span> ${F.mainF}</span>
        <span><b class="text-gold-300">2</b> ${t.fLeg2}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:rgba(52,211,153,.4)"></span> ${F.cOk}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:rgba(250,204,21,.45)"></span> ${F.cLate1}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:rgba(248,113,113,.5)"></span> ${F.cLate2}</span>
        <span><span class="inline-block w-3 h-3 rounded align-middle" style="background:linear-gradient(135deg,rgba(52,211,153,.7) 50%,rgba(250,204,21,.7) 50%)"></span> ${F.cMix}</span>
        <span class="text-slate-500">(${t.fLateInfo})</span>
        <span class="text-emerald-300">▌ ${t.fLegOk}</span><span class="text-red-300">▌ ${t.fLegBad}</span>
      </div>
      ${ordered.map(([sd, sc, k]) => `${rep.sides.length > 1 ? `<div class="text-[11px] uppercase tracking-wider text-slate-500 -mb-2">${esc(sd.name)}</div>` : ''}${secHtml(sc, t, k)}`).join('')}
      ${emptyL.length ? `<div class="panel rounded-2xl p-3"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🏛️ ${F.empty}</div><div class="flex flex-wrap gap-1">${emptyL.map((n) => `<span class="px-2 py-0.5 rounded-md bg-ink-950/70 border border-ink-700 text-[11px] text-slate-400">${esc(n)}</span>`).join('')}</div></div>` : ''}`;
  }


  // =====================================================================
  //  📈 Analyse (aoo-stats.json – automatisch aus Kampfberichten, nur AOO)
  // =====================================================================
  let stats = null, statsErr = false, statsLoading = false; const sOpen = {};
  function loadStats() {
    if (statsLoading) return; statsLoading = true; statsErr = false;
    kdFile('stats')
      .then((d) => { statsRaw = (d && d.matches) || []; applyTest(); }).catch(() => { statsErr = true; stats = null; })
      .finally(() => { statsLoading = false; if (sub === 'stats' || sub === 'map' || sub === 'players' || sub === 'troops' || sub === 'profile' || sub === 'matches') render(); });
  }
  const GEAR_IC = ['⚔️', '🪖', '🛡️', '🧤', '👖', '👢', '💍', '💍'];
  const heroes = (h) => `<span class="text-slate-100" translate="no">${esc(h[0] || '–')}</span>${h[1] ? `<span class="text-slate-500"> + </span><span class="text-slate-300" translate="no">${esc(h[1])}</span>` : ''}`;
  function gearHtml(g, t) {
    if (!g || !g.length) return `<div class="text-[11px] text-slate-500">${t.sNoGear}</div>`;
    const de = lang() === 'de';
    return `<div class="flex flex-wrap gap-1">${g.map((x) => `<span class="px-1.5 py-0.5 rounded-md bg-ink-950 border border-ink-700 text-[11px] text-slate-200" translate="no">${GEAR_IC[x[0] - 1] || '•'} ${esc(de ? x[2] : x[1])}</span>`).join('')}</div>`;
  }
  const tile = (ic, l, v, cls = 'text-white') => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2.5"><div class="text-[10px] uppercase tracking-wider text-slate-400">${ic} ${l}</div><div class="mt-0.5 font-display text-xl tabular-nums ${cls}">${v}</div></div>`;
  const tog = (k, t, n) => `<button type="button" data-aoo-sopen="${k}" class="mt-2 w-full px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${sOpen[k] ? t.sLess : t.sMore + (n ? ` (${n})` : '')}</button>`;
  // Zeitachse 0–60 Min.: Gegner-Rallys (rot, oben) und eigene Rallys (gold, unten)
  let chMode = LS.get('aoo_chart', 'rally') === 'gar' ? 'gar' : 'rally', chSel = null;
  function swWaves(m) {
    const W = []; [...new Set((m.sw || []).map((x) => x[2]).filter(Boolean))].forEach((b) => swarmAt(b).forEach((g) => W.push(Object.assign({ bid: b }, g))));
    return W.sort((a, b) => a.a - b.a);
  }
  function chartItems(m) {
    const it = [];
    if (chMode === 'rally') {
      (m.ownRallies || []).forEach((d, i) => it.push({ id: 'or:' + i, up: true, min: d.min, v: d.troops, col: '#34d399', k: 'or', d, t: d.t }));
      (m.enemyRallies || []).forEach((d, i) => it.push({ id: 'er:' + i, up: false, min: d.min, v: d.troops, col: '#f87171', k: 'er', d, t: d.t }));
      swWaves(m).forEach((g, i) => it.push({ id: 'sw:' + i, up: g.side === 0, min: g.a, v: g.list.reduce((a, x) => a + x[3], 0), col: '#f5c542', k: 'sw', d: g, t: '' }));
    } else {
      (m.ownGarrisons || []).forEach((d, i) => it.push({ id: 'og:' + i, up: true, min: d.min, v: d.troops, col: '#60a5fa', k: 'og', d, t: d.t }));
      (m.enemyGarrisons || []).forEach((d, i) => it.push({ id: 'eg:' + i, up: false, min: d.min, v: d.troops, col: '#c084fc', k: 'eg', d, t: d.t }));
    }
    return it;
  }
  function rallyChart(m, T) {
    const W = 440, H = 290, L = 30, R = 14, top = 26, mid = 145, bot = 264, x = (mn) => L + Math.min(60, Math.max(0, mn)) / 60 * (W - L - R);
    const st0 = /(\d{1,2}):(\d{2})\s*$/.exec(m.start || ''); const base = st0 ? (+st0[1]) * 60 + (+st0[2]) : null;
    const clock = (mn) => base == null ? Math.round(mn) + "'" : String(Math.floor((base + mn) / 60) % 24).padStart(2, '0') + ':' + String(Math.round(base + mn) % 60).padStart(2, '0');
    let g = '';
    for (let mn = 0; mn <= 60; mn += 5) {
      const X = x(mn).toFixed(1), big = mn % 15 === 0;
      g += `<line x1="${X}" y1="${top}" x2="${X}" y2="${bot}" stroke="#2e3a55" stroke-width="${big ? 1.2 : .6}" ${big ? '' : 'stroke-dasharray="3 3"'}/>`;
      if (mn % 10 === 0) g += `<text x="${X}" y="${bot + 18}" text-anchor="middle" font-size="13" fill="#64748b">${mn}'</text><text x="${X}" y="${top - 10}" text-anchor="middle" font-size="12" fill="#64748b">${clock(mn)}</text>`;
    }
    g += `<line x1="${L}" y1="${mid}" x2="${W - R}" y2="${mid}" stroke="#64748b" stroke-width="1.2"/>`;
    g += `<text x="${L - 6}" y="${(top + mid) / 2 + 4}" text-anchor="end" font-size="17">🟢</text><text x="${L - 6}" y="${(mid + bot) / 2 + 4}" text-anchor="end" font-size="17">🔴</text>`;
    const it = chartItems(m), maxV = Math.max(1, ...it.map((a) => a.v));
    const srt = it.slice().sort((a, b) => a.min - b.min);
    srt.forEach((a) => { const grp = srt.filter((b) => b.up === a.up && Math.abs(b.min - a.min) < 1.6); a.gn = grp.length; a.gi = grp.indexOf(a); });
    srt.forEach((a) => {
      const bw = a.gn > 1 ? 6 : 10, X = x(a.min) + (a.gi - (a.gn - 1) / 2) * 7, h = 12 + (a.v / maxV) * (mid - top - 16), on = chSel === a.id, y = a.up ? mid - h : mid;
      g += `<g data-aoo-chs="${a.id}" style="cursor:pointer"><rect x="${(X - bw / 2 - 2).toFixed(1)}" y="${a.up ? top : mid}" width="${bw + 4}" height="${a.up ? mid - top : bot - mid}" fill="transparent"/>
        <rect x="${(X - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2.5" fill="${a.col}" ${on ? 'stroke="#fff" stroke-width="2.5"' : ''}/></g>`;
    });
    const chips = srt.map((a) => `<button type="button" data-aoo-chs="${a.id}" class="px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums" style="color:${a.col};background:${a.col}${chSel === a.id ? '40' : '1a'};box-shadow:inset 0 0 0 1px ${a.col}${chSel === a.id ? 'cc' : '55'}">${a.up ? '▲' : '▼'} ${a.t || clock(a.min)}${a.k === 'sw' ? ' 🐝' : ''}</button>`).join('');
    const TT = lang() === 'de' ? { r: 'Rallys', g: 'Garnisonen', oR: 'eigene Rally', eR: 'Gegner-Rally', sw: 'Swarm', oG: 'eigene Garnison', eG: 'Gegner-Garnison', up: 'oben = wir · unten = Gegner · Balken antippen', none: 'Keine Einträge.' }
                                : { r: 'Rallies', g: 'Garrisons', oR: 'own rally', eR: 'enemy rally', sw: 'Swarm', oG: 'own garrison', eG: 'enemy garrison', up: 'top = us · bottom = enemy · tap a bar', none: 'No entries.' };
    const leg = (c, l) => `<span><span class="inline-block w-2.5 h-2.5 rounded-sm align-middle" style="background:${c}"></span> ${l}</span>`;
    const btn = (k, l) => `<button type="button" data-aoo-chm="${k}" aria-pressed="${chMode === k}" class="seg-btn rounded-md px-3 py-1 text-xs font-semibold">${l}</button>`;
    const sel = it.find((a) => a.id === chSel);
    let det = '';
    if (sel && sel.k === 'sw') { const g2 = sel.d, X = TX(), b = bById(g2.bid);
      det = swCard(g2, X); }
    else if (sel) det = evHtml({ k: sel.k, d: sel.d }, T0(), TX(), 'ch' + sel.id);
    return `<div class="flex flex-wrap items-center justify-between gap-2 mb-1"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${btn('rally', '⚔️ ' + TT.r)}${btn('gar', '🛡️ ' + TT.g)}</div><span class="text-[11px] text-slate-500">${TT.up}</span></div>
      ${it.length ? `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">${g}</svg><div class="mt-1 flex flex-wrap gap-1">${chips}</div>` : `<div class="text-xs text-slate-500 py-3">${TT.none}</div>`}
      <div class="flex flex-wrap gap-3 text-[11px] text-slate-400">${chMode === 'rally' ? leg('#34d399', TT.oR) + leg('#f87171', TT.eR) + leg('#f5c542', TT.sw) : leg('#60a5fa', TT.oG) + leg('#c084fc', TT.eG)}<span>${T.hBar}</span></div>
      ${det ? `<div class="mt-2">${det}</div>` : ''}`;
  }
  const T0 = () => T();
  const infoTxt = (i) => !i ? '' : (lang() === 'de' ? `Lv ${i.lv.filter(Boolean).join('/')} · ★${i.st.filter((x) => x != null).join('/')} · ${i.aw.map((a) => a ? 'erwacht' : '–').join('/')} · Skills ${i.sk.filter(Boolean).join(' / ')}`
                                                      : `Lv ${i.lv.filter(Boolean).join('/')} · ★${i.st.filter((x) => x != null).join('/')} · ${i.aw.map((a) => a ? 'awakened' : '–').join('/')} · skills ${i.sk.filter(Boolean).join(' / ')}`);
  const ratioB = (a, b, goodHigh) => { const r = b ? a / b : 0; const good = goodHigh ? r >= 1 : r < 1; return `<b class="tabular-nums ${good ? 'text-emerald-300' : 'text-red-300'}">${r.toLocaleString(loc(), { maximumFractionDigits: 2 })}×</b>`; };
  function cmdSection(m, t, T) {
    const de = lang() === 'de';
    const L = de ? { title: 'Rally- & Garnisons-Kommandanten', eRl: 'Gegner-Rally-Leader', eGl: 'Gegner-Garnisons-Leader', oG: 'Eigene Garnisonen', oR: 'Eigene Rallys', eRm: 'Kommandanten in Gegner-Rallys (Teilnehmer)', vsT: 'Gegeneinander',
                   n: 'mal', avg: 'Ø Größe', kpT: 'KP-Verhältnis (ihre ÷ unsere)', kpO: 'KP-Verhältnis (unsere ÷ ihre)', sev: 'Schwerverwundete ihre/unsere', at: 'an', held: 'gehalten', lost: 'verloren', unk: 'unklar', rally: 'Rally', gar: 'Garnison', hint: 'Grün = gut für uns, rot = gut für den Gegner.' }
                 : { title: 'Rally & garrison commanders', eRl: 'Enemy rally leaders', eGl: 'Enemy garrison leaders', oG: 'Own garrisons', oR: 'Own rallies', eRm: 'Commanders in enemy rallies (members)', vsT: 'Head to head',
                   n: 'times', avg: 'avg. size', kpT: 'KP ratio (theirs ÷ ours)', kpO: 'KP ratio (ours ÷ theirs)', sev: 'severely wounded theirs/ours', at: 'at', held: 'held', lost: 'lost', unk: 'unclear', rally: 'Rally', gar: 'Garrison', hint: 'Green = good for us, red = good for the enemy.' };
    const bn = (id) => { const b = id && bById(id); return b ? bName(b, t) : (de ? 'Feld' : 'field'); };
    const grp = (list) => { const G = {}; list.forEach((r) => { const k = r.h.filter(Boolean).join(' + '); const x = (G[k] = G[k] || { k, n: 0, tr: 0, kO: 0, kT: 0, sO: 0, sT: 0, who: [], info: r.info });
      x.n++; x.tr += r.troops; x.kO += r.kpOurs || 0; x.kT += r.kpTheirs || 0; x.sO += r.sevOurs || 0; x.sT += r.sevTheirs || 0; if (!x.who.includes(r.lead)) x.who.push(r.lead); }); return Object.values(G).sort((a, b) => b.n - a.n); };
    const box = (x) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5"><div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100" translate="no">${esc(x.k)}</span><b class="text-red-200 text-sm">${x.n}×</b></div>
      <div class="text-[11px] text-slate-400">${L.avg} <b class="text-white">${short(Math.round(x.tr / x.n))}</b> · ${L.kpT} ${ratioB(x.kT, x.kO, false)} · ${L.sev} ${short(x.sT)}/${short(x.sO)}</div>
      <div class="text-[10px] text-slate-500" translate="no">${esc(x.who.join(', '))}${x.info ? ' · ' + esc(infoTxt(x.info)) : ''}</div></div>`;
    const memC = {}; m.enemyRallies.forEach((r) => r.members.forEach((x) => { [x[1], x[2]].filter(Boolean).forEach((h) => { memC[h] = (memC[h] || 0) + 1; }); }));
    const vs = [];
    (m.ownGarrisons || []).forEach((g) => m.enemyRallies.filter((r) => r.b === g.b && Math.abs(r.min - g.min) <= 2).forEach((r) => vs.push({ a: `🎯 ${L.rally} ${r.lead} (${r.h.filter(Boolean).join(' + ')}, ${short(r.troops)})`, b: `🛡️ ${L.gar} ${bn(g.b)} (${g.members.length}, ${short(g.troops)})`, t: g.t, res: g.held === true ? `<b class="text-emerald-300">✓ ${L.held}</b>` : g.held === false ? `<b class="text-red-300">✕ ${L.lost}</b>` : L.unk, r: ratioB(g.kp, g.kpLost, true) })));
    (m.ownRallies || []).forEach((o) => (m.enemyGarrisons || []).filter((e) => e.b === o.b && Math.abs(e.min - o.min) <= 2).forEach((e) => vs.push({ a: `⚔️ ${L.rally} (${o.members.length}, ${short(o.troops)})`, b: `🏰 ${L.gar} ${e.lead} (${e.h.filter(Boolean).join(' + ')}, ${short(e.troops)})`, t: o.t, res: '', r: ratioB(o.kp, o.kpLost, true) })));
    return `<div class="panel rounded-2xl p-3 sm:p-4 space-y-3">
      <div class="font-display text-lg text-gold-300">🧠 ${L.title}</div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🎯 ${L.eRl}</div><div class="space-y-1">${grp(m.enemyRallies).map(box).join('') || '–'}</div></div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🏰 ${L.eGl}</div><div class="space-y-1">${grp(m.enemyGarrisons || []).map(box).join('') || '–'}</div></div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🛡️ ${L.oG}</div><div class="space-y-1">${(m.ownGarrisons || []).map((g) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5">
          <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100">${esc(g.t)} · ${esc(bn(g.b))}</span><span class="text-xs">${g.held === true ? `<b class="text-emerald-300">✓ ${L.held}</b>` : g.held === false ? `<b class="text-red-300">✕ ${L.lost}</b>` : L.unk}</span></div>
          <div class="text-[11px] text-slate-400">${short(g.troops)} · ${L.kpO} ${ratioB(g.kp, g.kpLost, true)} · ${L.sev} ${short(g.sevThem)}/${short(g.sev)}</div>
          ${duo(pairOf('og', g), g, TX())}${fillersHtml('aog' + g.t, g, TX())}</div>`).join('') || '–'}</div></div>
      <div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">⚔️ ${L.oR}</div><div class="space-y-1">${(m.ownRallies || []).map((r) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5">
          <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100">${esc(r.t)} · → ${esc(bn(r.b))}</span><span class="text-[11px] text-slate-400">${short(r.troops)}</span></div>
          <div class="text-[11px] text-slate-400">${L.kpO} ${ratioB(r.kp, r.kpLost, true)} · ${L.sev} ${short(r.sevThem)}/${short(r.sev)}</div>
          ${duo(pairOf('or', r), r, TX())}${fillersHtml('aor' + r.t, r, TX())}</div>`).join('') || '–'}</div></div>
      ${vs.length ? `<div><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">🥊 ${L.vsT}</div><div class="space-y-1">${vs.map((v) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5 text-[11px] text-slate-300">
          <div class="text-slate-400">${esc(v.t)}</div><div translate="no">${esc(v.a)}</div><div class="text-slate-500">${lang() === 'de' ? 'gegen' : 'vs'}</div><div translate="no">${esc(v.b)}</div>
          <div class="mt-0.5">${v.res} ${L.kpO} ${v.r}</div></div>`).join('')}</div></div>` : ''}
      <p class="text-[11px] text-slate-500">${L.hint}</p>
    </div>`;
  }
  let frKind = 'all', frSide = 'own';
  let mvmOpen = {};
  function mvmHtml(m) {
    const de = lang() === 'de', V = m.mvm || [];
    if (!V.length) return '';
    const L = de ? { title: 'Feldmärsche: wir gegen Gegner', info: (n) => `Eigene Feldmärsche von ${n} (max. 5, jedes Paar nur einmal) gegen die Gegner-Paare, auf die sie trafen. Verhältnis = unsere KP ÷ ihre KP.`, fights: 'Gefechte', more: 'mehr', vs: 'gegen' }
                 : { title: 'Field marches: us vs enemy', info: (n) => `${n}'s own field marches (max. 5, each pair once) against the enemy pairs they met. Ratio = our KP ÷ their KP.`, fights: 'fights', more: 'more', vs: 'vs' };
    const own = [...new Set(V.map((v) => v.us))].map((k) => ({ k, list: V.filter((v) => v.us === k).sort((a, b) => b.n - a.n) })).map((o) => Object.assign(o, { n: o.list.reduce((a, v) => a + v.n, 0), kU: o.list.reduce((a, v) => a + v.kpUs, 0), kT: o.list.reduce((a, v) => a + v.kpThem, 0) })).sort((a, b) => b.n - a.n).slice(0, 5);
    return `<div class="panel rounded-2xl p-3 sm:p-4">
      <div class="font-display text-lg text-gold-300 mb-1">🗡️ ${L.title}</div>
      <div class="text-[11px] text-slate-400 mb-2">${L.info(esc(m.me))}</div>
      <div class="space-y-2">${own.map((o) => { const open = !!mvmOpen[o.k], list = open ? o.list : o.list.slice(0, 4);
        return `<div class="rounded-xl bg-ink-950/60 border border-ink-700 p-2.5">
          <div class="flex flex-wrap items-baseline justify-between gap-2"><b class="text-emerald-200 text-sm" translate="no">🟢 ${esc(o.k)}</b><span class="text-[11px] text-slate-400">${o.n} ${L.fights} · ${ratioB(o.kU, o.kT, true)}</span></div>
          <div class="mt-1 space-y-0.5">${list.map((v) => `<div class="grid grid-cols-[1fr_auto_auto] gap-2 text-[11px] items-baseline"><span class="text-red-200 truncate" translate="no">${L.vs} ${esc(v.them)} <span class="text-slate-500">(${esc(v.en.slice(0, 2).join(', '))}${v.en.length > 2 ? '…' : ''})</span></span><span class="text-slate-400 tabular-nums">${v.n}×</span>${ratioB(v.kpUs, v.kpThem, true)}</div>`).join('')}</div>
          ${o.list.length > 4 ? `<button type="button" data-aoo-mvm="${esc(o.k)}" class="mt-1 text-[11px] text-sky-300 hover:underline">${open ? '▴' : '▾ +' + (o.list.length - 4) + ' ' + L.more}</button>` : ''}</div>`; }).join('')}</div></div>`;
  }
  let profP = LS.get('aoo_prof', '');
  function profileHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
    if (!fill && !fillErr) loadFill();
    const de = lang() === 'de', X = TX(), m = match();
    const L = de ? { title: 'Spieler-Profil', pick: 'Spieler wählen …', tasks: 'Aufgaben', fill: 'Filling', fills: 'Märsche gefüllt', ev: 'Einsätze', late: 'davon spät', gar: 'Garnisonen', ral: 'Rallys', asLead: 'als Leader', asFill: 'als Füller', none: 'Keine Einträge.', rep: 'Aus den eigenen Berichten', fights: 'Gefechte', kp: 'KP', lost: 'verloren (Schwerverw. + Tote)', marches: 'Feldmärsche', swarm: 'Swarm-Märsche' }
                 : { title: 'Player profile', pick: 'Choose player …', tasks: 'Tasks', fill: 'Filling', fills: 'marches filled', ev: 'fights', late: 'of them late', gar: 'Garrisons', ral: 'Rallies', asLead: 'as leader', asFill: 'as filler', none: 'No entries.', rep: 'From own reports', fights: 'fights', kp: 'KP', lost: 'lost (sev. wounded + dead)', marches: 'Field marches', swarm: 'Swarm marches' };
    const names = new Set(st.players.map((p) => p.name));
    (fill || []).forEach((r) => r.sides.forEach((sd) => sd.sections.forEach((sc) => sc.cols.forEach((n) => names.add(n)))));
    if (m) [...(m.ownGarrisons || []), ...(m.ownRallies || [])].forEach((g) => g.members.forEach((x) => names.add(x[0])));
    const uniq = []; [...names].forEach((n) => { if (n && !uniq.some((u) => normN(u) === normN(n))) uniq.push(n); });
    uniq.sort((a, b) => a.localeCompare(b));
    const pick = sel('data-aoo-prof', [['', L.pick]].concat(uniq.map((n) => [n, n])), profP, false, 'min-w-[12rem]');
    if (!profP) return `<div class="panel rounded-2xl p-4 space-y-2"><div class="font-display text-lg text-gold-300">👤 ${L.title}</div>${pick}</div>`;
    const same = (a) => { const x = normN(a), y = normN(profP); return x && y && (x === y || (y.length >= 3 && x.includes(y)) || (x.length >= 3 && y.includes(x))); };
    const p = st.players.find((q) => same(q.name));
    // Filling
    const fr = []; let fs = 0, fe = 0, fl = 0;
    (fill || []).forEach((r) => r.sides.forEach((sd) => sd.sections.forEach((sc) => sc.rows.forEach((rw) => { const n = Object.keys(rw.c).find(same); if (!n) return;
      const v = rw.c[n], lc = Math.min(v, rw.lc ? (rw.lc[n] || 0) : (rw.late || []).includes(n) ? 1 : 0); fs += v; fe++; if (lc) fl++;
      fr.push({ r, sc, rw, v, lc }); }))));
    // Garnisonen / Rallys
    const ev = []; if (m) { (m.ownGarrisons || []).forEach((g) => { if (g.members.some((x) => same(x[0])) || (g.L && same(g.L.name))) ev.push({ k: 'og', d: g, lead: g.L && same(g.L.name) }); });
      (m.ownRallies || []).forEach((g) => { if (g.members.some((x) => same(x[0])) || (g.L && same(g.L.name))) ev.push({ k: 'or', d: g, lead: g.L && same(g.L.name) }); }); }
    const own = m && same(m.me);
    const box = (title, body) => `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">${title}</div>${body}</div>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-center gap-2"><span class="font-display text-lg text-gold-300">👤 ${L.title}</span>${pick}
        ${p && p.team ? `<span class="px-2 py-0.5 rounded text-xs font-bold text-ink-950" style="background:${teamCol(p.team)}">Team ${p.team}</span>` : ''}${p && p.mid ? `<span class="px-2 py-0.5 rounded text-xs font-bold text-ink-950" style="background:${MID_COL}">${t.midT}</span>` : ''}${p && p.gid ? `<span class="text-xs text-slate-400">ID ${esc(p.gid)}</span>` : ''}</div>
      ${p ? (() => { const sp = selPl; selPl = p.k; const h = myTasks(t); selPl = sp; return h; })() : ''}
      ${box('📊 ' + L.fill, `<div class="grid grid-cols-3 gap-2 mb-2">${tile('🎯', L.fills, fs)}${tile('⚔️', L.ev, fe)}${tile('⏰', L.late, fl, fl ? 'text-amber-300' : '')}</div>
        ${fr.length ? `<div class="space-y-1">${fr.map((x) => `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 text-xs"><span><span class="text-slate-500">${esc(x.r.title)}</span> · ${x.sc.kind === 'atk' ? '⚔️' : '🛡️'} ${esc(x.sc.b && bById(x.sc.b) ? bName(bById(x.sc.b), t) : (EN() && x.sc.title_en) || x.sc.title)} · ${esc(x.rw.l)} ${esc(x.rw.t)}</span>
          <span class="flex items-center gap-1.5"><span class="inline-grid place-items-center w-6 h-6 rounded-md font-bold" style="${cellStyle(x.v, x.lc)}">${x.v}</span><span class="${x.rw.r === '?' ? 'text-slate-400' : x.rw.ok ? 'text-emerald-300' : 'text-red-300'}">${esc(t['fRes_' + x.rw.r] || x.rw.r)}</span></span></div>`).join('')}</div>` : `<div class="text-xs text-slate-500">${L.none}</div>`}`)}
      ${box('🛡️ ' + L.gar + ' & ' + L.ral, ev.length ? `<div class="space-y-1">${ev.map((e) => { const b = bById(e.d.b), j = e.d.j && Object.entries(e.d.j).find(([n]) => same(n));
        return `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 text-xs"><span>${e.k === 'og' ? '🛡️' : '⚔️'} <b class="tabular-nums">${esc(e.d.t)}</b> · ${b ? esc(bName(b, t)) : ''} · ${e.lead ? `<b class="text-sky-300">👑 ${L.asLead}</b>` : L.asFill}${j ? ` · <span class="text-amber-300">⏰ +${j[1][0]}s</span>` : ''}</span>
          <span class="${evOk(e) === true ? 'text-emerald-300' : evOk(e) === false ? 'text-red-300' : 'text-slate-400'}">${evOk(e) === true ? '✓' : evOk(e) === false ? '✕' : '?'}</span></div>`; }).join('')}</div>` : `<div class="text-xs text-slate-500">${L.none}</div>`)}
      ${own ? box('📜 ' + L.rep, `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${tile('⚔️', L.fights, fmt(m.totals.fights))}${tile('💀', L.kp, short(m.totals.kp), 'text-gold-300')}${tile('🩸', L.lost, short((m.loss || []).reduce((a, x) => a + x[1] + x[2], 0)), 'text-red-300')}${tile('🐝', L.swarm, (m.sw || []).filter((x) => x[0] === 0).length)}</div>
        <div class="mt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">${L.marches}</div><div class="mt-1 flex flex-wrap gap-1">${m.myMarches.map((x) => `<span class="px-2 py-1 rounded-lg bg-ink-950/70 border border-ink-700 text-[11px]" translate="no">${esc(x.h.filter(Boolean).join(' + '))} · ${x.fights}</span>`).join('')}</div>`) : ''}`;
  }
  function fillRank(m, t) {
    const de = lang() === 'de';
    const L = de ? { title: 'Füller-Rangliste', all: 'Alle', rally: 'Rallys', gar: 'Garnisonen', own: 'Eigene', en: 'Gegner', fills: 'Märsche', times: 'Einsätze', late: 'spät', info: 'Wie oft jemand in Rallys/Garnisonen gefüllt hat (ohne Leader). Bei Gegnern ohne Ankunftszeit.' }
                 : { title: 'Filler ranking', all: 'All', rally: 'Rallies', gar: 'Garrisons', own: 'Own', en: 'Enemy', fills: 'marches', times: 'times', late: 'late', info: 'How often someone filled rallies/garrisons (leaders excluded). Enemies without arrival time.' };
    const src = frSide === 'own' ? [...(frKind !== 'rally' ? (m.ownGarrisons || []) : []), ...(frKind !== 'gar' ? (m.ownRallies || []) : [])]
                                 : [...(frKind !== 'rally' ? (m.enemyGarrisons || []) : []), ...(frKind !== 'gar' ? (m.enemyRallies || []) : [])];
    const P = {};
    src.forEach((g) => { const names = g.members.map((x) => x[0]).filter((n) => !g.L || n !== g.L.name); const seen = new Set();
      names.forEach((n) => { const x = (P[n] = P[n] || { n, f: 0, e: 0, late: 0 }); x.f++; if (!seen.has(n)) { seen.add(n); x.e++; const j = g.j && g.j[n]; if (j && lateJ(j)) x.late++; } }); });
    const rows = Object.values(P).sort((a, b) => b.f - a.f || b.e - a.e), mx = Math.max(1, ...rows.map((r) => r.f));
    const b = (attr, on, l) => `<button type="button" ${attr} aria-pressed="${on}" class="seg-btn rounded-md px-2.5 py-1 text-[11px] font-semibold">${l}</button>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4">
      <div class="font-display text-lg text-gold-300 mb-1">🧑‍🤝‍🧑 ${L.title}</div>
      <div class="flex flex-wrap gap-2 mb-2"><div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${b('data-aoo-frs="own"', frSide === 'own', L.own)}${b('data-aoo-frs="en"', frSide === 'en', L.en)}</div>
        <div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${b('data-aoo-frk="all"', frKind === 'all', L.all)}${b('data-aoo-frk="rally"', frKind === 'rally', L.rally)}${b('data-aoo-frk="gar"', frKind === 'gar', L.gar)}</div></div>
      <div class="space-y-1">${rows.length ? rows.map((r, i) => `<div class="grid grid-cols-[1.4rem_1fr_auto] items-center gap-2 rounded-lg bg-ink-950/60 px-2 py-1">
          <span class="text-[11px] text-slate-500 tabular-nums">${i + 1}</span>
          <div class="min-w-0"><div class="text-sm text-slate-100 truncate" translate="no">${esc(r.n)}</div><div class="h-1 rounded-full bg-ink-800"><div class="h-full rounded-full ${frSide === 'own' ? 'bg-emerald-400' : 'bg-red-400'}" style="width:${Math.round(r.f / mx * 100)}%"></div></div></div>
          <div class="text-right text-[11px] text-slate-400 whitespace-nowrap"><b class="text-white text-sm">${r.f}</b> ${L.fills} · ${r.e} ${L.times}${r.late ? ` · <span class="text-amber-300">${r.late} ${L.late}</span>` : ''}</div></div>`).join('') : '<div class="text-xs text-slate-500">–</div>'}</div>
      <p class="mt-2 text-[11px] text-slate-500">${L.info}</p></div>`;
  }
  function comboTable(list, T, own) {
    if (!list.length) return '<div class="text-xs text-slate-500">–</div>';
    return `<div class="space-y-1">${list.map((c) => `<div class="rounded-lg bg-ink-950/60 px-2 py-1.5">
      <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-slate-100 truncate" translate="no">${esc(c.k)}</span>
        <b class="shrink-0 tabular-nums text-sm ${c.r >= 1 ? (own ? 'text-emerald-300' : 'text-red-300') : (own ? 'text-red-300' : 'text-emerald-300')}">${c.r.toLocaleString(loc(), { maximumFractionDigits: 2 })}×</b></div>
      <div class="text-[11px] text-slate-400">${own ? '' : `${c.n} ${T.cUse} · `}${c.f} ${T.cF} · ${T.cKp} <b class="text-slate-200">${short(c.them)}</b> · ${T.cLost} <b class="text-slate-200">${short(c.us)}</b></div>
      ${!own && c.who.length ? `<div class="text-[10px] text-slate-500 truncate" translate="no">${esc(c.who.join(', '))}</div>` : ''}</div>`).join('')}</div>`;
  }
  function statsHtml(t) {
    if (!stats && !statsErr) { loadStats(); return `<div class="py-12 text-center text-sm text-slate-400">${t.sLoading}</div>`; }
    if (statsErr || !stats.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.sErr}</div>`;
    const m = stats[0], T0 = m.totals, de = lang() === 'de';
    const ratio = T0.lostkp ? (T0.kp / T0.lostkp) : 0;
    const totMarches = m.enemies.reduce((a, e) => a + e.marches.length, 0);
    // häufigste Gegner-Kommandanten-Paare
    const pairs = {};
    m.enemies.forEach((e) => e.marches.forEach((x) => { const k = x.h.filter(Boolean).join(' + '); const P = (pairs[k] = pairs[k] || { k, n: 0, who: [] }); P.n++; if (!P.who.includes(e.name)) P.who.push(e.name); }));
    const combos = {};
    m.enemies.forEach((e) => e.marches.forEach((x) => { const k = x.h.filter(Boolean).join(' + '); const C = (combos[k] = combos[k] || { k, n: 0, who: [], f: 0, them: 0, us: 0 });
      C.n++; if (!C.who.includes(e.name)) C.who.push(e.name); C.f += x.seen || 0; C.them += x.kpThem || 0; C.us += x.kpUs || 0; }));
    const cl = Object.values(combos).map((c) => Object.assign(c, { r: c.us ? c.them / c.us : (c.them ? 9 : 0) }));
    const byCount = cl.slice().sort((a, b) => b.n - a.n || b.f - a.f);
    const byPerf = cl.filter((c) => c.f >= 10).sort((a, b) => b.r - a.r);
    const ours = m.myMarches.filter((x) => x.fights >= 5).map((x) => ({ k: x.h.filter(Boolean).join(' + '), n: 1, who: [], f: x.fights, them: x.kp, us: x.lostkp, r: x.lostkp ? x.kp / x.lostkp : 0 })).sort((a, b) => b.r - a.r);
    const singles = {}; m.enemies.forEach((e) => e.marches.forEach((x) => x.h.filter(Boolean).forEach((h) => { singles[h] = (singles[h] || 0) + 1; })));
    const topSingles = Object.entries(singles).sort((a, b) => b[1] - a[1]).slice(0, 12);
    // Rally-Rhythmus
    const rl = m.enemyRallies, mins = rl.map((r) => r.min);
    const gaps = mins.slice(1).map((v, i) => v - mins[i]).filter((g) => g > 0);
    const avgGap = gaps.length ? gaps.reduce((a, g) => a + g, 0) / gaps.length : 0;
    const avgSize = rl.length ? rl.reduce((a, r) => a + r.troops, 0) / rl.length : 0;
    const leaders = {}; rl.forEach((r) => { const L = (leaders[r.lead] = leaders[r.lead] || { n: 0, h: r.h, abbr: r.abbr }); L.n++; });
    const enemies = sOpen.en ? m.enemies : m.enemies.slice(0, 10);
    const eRal = sOpen.er ? rl : rl.slice(0, 4);
    const T = de ? { chart: 'Rallys & Garnisonen im Spielverlauf (60 Min.)', oG: 'eigene Garnison', eR: 'Gegner-Rally', oR: 'eigene Rally', hBar: 'Balkenhöhe = Rally-Größe', combo: 'Marsch-Kombinationen', comboInfo: 'Kommandanten-Paare der Gegner – wie oft genutzt und wie gut sie gegen uns waren.', most: 'Am häufigsten', best: 'Am besten performt (mind. 10 Gefechte)', ours: 'Unsere Kombinationen', cPair: 'Kombination', cUse: 'Spieler', cF: 'Gefechte', cKp: 'KP gemacht', cLost: 'KP verloren', cR: 'Verhältnis', ratioInfo: 'Verhältnis = KP gemacht ÷ KP verloren. Über 1 = die Kombination hat mehr Schaden gemacht als bekommen. Gegner-Werte = gegen uns (Lolis Märsche).', tMarch: 'Gegner-Märsche gesamt', pairs: 'Häufigste Gegner-Kommandanten', used: 'Märsche', by: 'von', rhythm: 'Rally-Rhythmus der Gegner', every: 'alle', avgSize: 'Ø Rally-Größe', first: 'erste', last: 'letzte', lead: 'Rally-Leader', times: 'Rallys', hint: 'Tipp: Garnisonen dann auffüllen, wenn die nächste Rally fällig ist.', biggest: 'größter Marsch' }
                   : { chart: 'Rallies & garrisons over the game (60 min)', oG: 'own garrison', eR: 'enemy rally', oR: 'own rally', hBar: 'bar height = rally size', combo: 'March combinations', comboInfo: 'Enemy commander pairs – how often used and how well they did against us.', most: 'Most used', best: 'Best performing (min. 10 fights)', ours: 'Our combinations', cPair: 'Combination', cUse: 'Players', cF: 'Fights', cKp: 'KP gained', cLost: 'KP lost', cR: 'Ratio', ratioInfo: 'Ratio = KP gained ÷ KP lost. Above 1 = the combination dealt more than it took. Enemy values = against us (Loli\'s marches).', tMarch: 'Enemy marches total', pairs: 'Most used enemy commanders', used: 'marches', by: 'by', rhythm: 'Enemy rally rhythm', every: 'every', avgSize: 'Avg. rally size', first: 'first', last: 'last', lead: 'Rally leader', times: 'rallies', hint: 'Tip: fill garrisons when the next rally is due.', biggest: 'biggest march' };
    return `
      <div><div class="font-display text-xl text-gold-300">🤖 ${esc(m.title)}</div><div class="text-[11px] text-slate-400">${esc(t.sSrc(m.me))} · ${esc(m.start)}</div></div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${tile('👥', t.sEnemies, T0.enemies)}${tile('🐎', T.tMarch, totMarches, 'text-red-200')}${tile('🎯', t.sERally, T0.eRallies, 'text-red-200')}${tile('⚖️', t.sRatio, ratio.toLocaleString(loc(), { maximumFractionDigits: 2 }) + '×', ratio >= 1 ? 'text-emerald-300' : 'text-red-300')}
        ${tile('💀', t.sKp, short(T0.kp), 'text-gold-300')}${tile('🩸', t.sKpLost, short(T0.lostkp), 'text-red-300')}${tile('🤕', t.sSev, short(T0.sev))}${tile('⚔️', t.sFights, fmt(T0.fights))}
      </div>
      ${rl.length || (m.ownGarrisons || []).length ? `<div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-1">⏱️ ${T.chart}</div>
        <div class="mb-3">${rallyChart(m, T)}</div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">${T.rhythm}</div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${tile('🔁', T.every, avgGap ? '~' + avgGap.toLocaleString(loc(), { maximumFractionDigits: 1 }) + ' ' + t.sMin : '–')}${tile('📦', T.avgSize, short(Math.round(avgSize)))}
          ${tile('🟢', T.first, t.sMin + ' ' + mins[0])}${tile('🔴', T.last, t.sMin + ' ' + mins[mins.length - 1])}
        </div>
        <div class="mt-2 flex flex-wrap gap-1">${rl.map((r) => `<span class="px-2 py-0.5 rounded-md bg-red-500/15 text-red-200 text-[11px] tabular-nums">${esc(r.t)}</span>`).join('')}</div>
        <div class="mt-2 space-y-1">${Object.entries(leaders).sort((a, b) => b[1].n - a[1].n).map(([n, L]) => `<div class="text-xs"><span class="text-slate-400">${T.lead}:</span> <b class="text-red-200" translate="no">${esc(n)}</b> <span class="text-slate-500">${esc(L.abbr || '')}</span> · ${L.n} ${T.times} · ${heroes(L.h)}</div>`).join('')}</div>
        <p class="mt-2 text-[11px] text-slate-500">💡 ${T.hint}</p>
      </div>` : ''}
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-2">🎯 ${t.sERallies}</div>
        <div class="space-y-2">${eRal.map((r) => `<div class="rounded-xl bg-ink-950/60 border border-red-500/20 p-2.5 space-y-1.5">
          <div class="flex flex-wrap justify-between gap-2"><span class="text-sm">🕘 ${esc(r.t)} <span class="text-[11px] text-slate-500">(${t.sMin} ${r.min})</span> · <b class="text-red-200" translate="no">${esc(r.lead)}</b></span>
            <span class="text-[11px] text-slate-400">${t.sRallySize} <b class="text-white">${short(r.troops)}</b></span></div>
          ${r.b && bById(r.b) ? `<div class="text-xs text-slate-400">→ ${esc(bName(bById(r.b), t))}</div>` : ''}
          ${duo(pairOf('er', r), r, TX())}
          ${fillersHtml('aer' + r.t + r.lead, r, TX(), true)}
        </div>`).join('')}</div>
        ${rl.length > 4 ? tog('er', t, rl.length) : ''}
      </div>
      ${m.ownRallies.length ? `<div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-2">🚩 ${t.sORallies}</div>
        ${m.ownRallies.map((r) => `<div class="rounded-xl bg-ink-950/60 border border-ink-700 p-2.5 space-y-1.5">
          <div class="flex flex-wrap justify-between gap-2 text-sm"><span>🕘 ${esc(r.t)} <span class="text-slate-500">(${t.sMin} ${r.min})</span></span><span class="text-[11px] text-slate-400">${t.sRallySize} <b class="text-white">${short(r.troops)}</b></span></div>
          ${(() => { const pr = pairOf('or', r); return pr && pr.them && pr.them.L ? `<div class="text-[11px] text-slate-400">${t.sHitVs}: <span class="text-red-200" translate="no">${esc(pr.them.L.name)}</span></div>` : ''; })()}
          ${duo(pairOf('or', r), r, TX())}
          ${fillersHtml('aor2' + r.t, r, TX())}
        </div>`).join('')}</div>` : ''}
      ${(() => { const X = TX(), L = BLD.map((b) => [b, bldCount(b.id)]).filter(([, c]) => c.cap || c.lost || c.held);
        return L.length ? `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-lg text-gold-300 mb-2">🏳️ ${X.bTitle}</div><div class="space-y-1">${L.map(([b, c]) => `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 text-xs"><span class="text-slate-100">${esc(bName(b, t))}</span><span class="flex gap-1"><span class="px-1.5 rounded bg-emerald-500/15 text-emerald-300">🏳️ ${c.cap}</span><span class="px-1.5 rounded bg-red-500/15 text-red-300">🏴 ${c.lost}</span><span class="px-1.5 rounded bg-sky-500/15 text-sky-300">🛡️ ${c.held}</span></span></div>`).join('')}</div><div class="mt-1 text-[10px] text-slate-500">${X.bInfo}</div></div>` : ''; })()}
      ${cmdSection(m, t, T)}
      ${mvmHtml(m)}
      ${fillRank(m, t)}
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-1">🧭 ${T.combo}</div>
        <div class="text-[11px] text-slate-400 mb-2">${T.comboInfo}</div>
        <div class="flex flex-wrap gap-1 mb-3">${topSingles.map(([h, n]) => `<span class="px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/25 text-xs" translate="no">${esc(h)} <b class="text-red-200">${n}×</b></span>`).join('')}</div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">📊 ${T.most}</div>
        ${comboTable(byCount.slice(0, 8), T)}
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-3 mb-1">🏆 ${T.best}</div>
        ${comboTable(byPerf.slice(0, 8), T)}
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-3 mb-1">🛡️ ${T.ours} – ${esc(m.me)}</div>
        ${comboTable(ours, T, true)}
        <p class="mt-2 text-[11px] text-slate-500">${T.ratioInfo}</p>
      </div>
      <div class="panel rounded-2xl p-3 sm:p-4">
        <div class="font-display text-lg text-gold-300 mb-2">🛡️ ${t.sEnemyList}</div>
        <div class="space-y-1.5">${enemies.map((e) => { const big = Math.max(0, ...e.marches.map((x) => x.troops)); return `<div class="rounded-xl bg-ink-950/60 border border-ink-700 p-2.5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <span><b class="text-white" translate="no">${esc(e.name)}</b> <span class="text-[11px] text-slate-500">${esc(e.abbr || '')}</span>${e.rallies ? ` <span class="text-[10px] px-1.5 rounded bg-red-500/20 text-red-200">${t.sRallyLead} ×${e.rallies}</span>` : ''}</span>
            <span class="text-[11px] text-slate-400"><b class="text-red-200 text-sm">${e.marches.length}</b> ${t.sMarches} · ${T.biggest} <b class="text-white">${short(big)}</b> · ${t.sFromUs} <b class="text-red-300">${short(e.kpFrom)}</b></span></div>
          <div class="mt-1 flex flex-wrap gap-1">${e.marches.map((x) => `<span class="px-1.5 py-0.5 rounded-md bg-ink-900 border border-ink-700 text-[11px]" translate="no">${esc(x.h.filter(Boolean).join(' + '))} <span class="text-slate-500">${short(x.troops)}</span></span>`).join('')}</div>
        </div>`; }).join('')}</div>
        ${m.enemies.length > 10 ? tog('en', t, m.enemies.length) : ''}
      </div>
      <p class="text-[11px] text-slate-500">${t.sNote}</p>`;
  }

  // =====================================================================
  //  🎬 Spiele (aus aoo-games.json)
  // =====================================================================
  let games = null, gamesErr = false, gamesLoading = false, gAll = false;
  const OWN_KD = { includes: (k) => String(k) === KD, join: () => KD };   // eigenes Kingdom = gerade gewähltes
  const openG = {}, sortBy = {}, filt = {};
  function loadGames() {
    if (gamesLoading) return; gamesLoading = true; gamesErr = false;
    kdFile('games')
      .then((d) => { games = (d && d.games) || []; }).catch(() => { gamesErr = true; games = null; })
      .finally(() => { gamesLoading = false; if (sub === 'games' || sub === 'matches') render(); });
  }
  const COLS = [['kp', 'cKp'], ['kills', 'cKills'], ['kp_lost', 'cLost'], ['healed', 'cHealed'], ['battles', 'cBattles']];
  function allyBadge(a, g, t) {
    const won = g.complete && g.winner === a.id;
    return `<div class="flex-1 min-w-0 rounded-xl border ${won ? 'border-gold-400/70 bg-gold-500/10' : 'border-ink-700 bg-ink-950/60'} p-3">
      <div class="flex items-center gap-2 min-w-0"><span class="text-xs font-bold px-1.5 py-0.5 rounded bg-ink-800 border border-ink-600 text-slate-200" translate="no">${esc(a.tag)}</span>
        <span class="font-semibold text-slate-100 truncate" translate="no">${esc(a.name)}</span>
        ${won ? `<span class="ml-auto shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950">🏆 ${t.win}</span>` : ''}</div>
      <div class="mt-1 text-[11px] text-slate-400">${t.kingdom} ${esc(a.kingdom)}</div>
      <div class="mt-1 font-display text-2xl ${won ? 'text-gold-300' : 'text-slate-200'} tabular-nums">${fmt(a.score)}</div>
      ${g.complete ? `<div class="text-[11px] text-slate-400">${t.cKp}: <b class="text-slate-200 tabular-nums">${fmt(a.kp)}</b></div>` : `<div class="text-[11px] text-amber-300/80">${t.interim}</div>`}
    </div>`;
  }
  function gameTable(g, t) {
    const f = filt[g.id] || { ally: 0, q: '' }, col = sortBy[g.id] || 'kp';
    const tagOf = Object.fromEntries(g.alliances.map((a) => [a.id, a.tag]));
    let rows = g.players.filter((p) => (!f.ally || p.alliance === f.ally) && (!f.q || String(p.name).toLowerCase().includes(f.q.toLowerCase())));
    rows = rows.slice().sort((a, b) => (b[col] || 0) - (a[col] || 0));
    const ctl = `<div class="flex flex-wrap items-center gap-2 mb-2"><div class="flex gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700">
        ${[[0, t.all]].concat(g.alliances.map((a) => [a.id, a.tag])).map(([id, l]) => `<button type="button" data-aoo-ally="${g.id}:${id}" aria-pressed="${f.ally === id}" class="seg-btn rounded-md px-3 py-1 text-xs font-semibold" translate="no">${esc(l)}</button>`).join('')}</div>
      <input data-aoo-q="${g.id}" value="${esc(f.q)}" placeholder="${t.search}" class="flex-1 min-w-[10rem] rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm focus:outline-none focus:border-gold-500/60"></div>`;
    if (!g.complete) return ctl + `<div class="text-xs text-slate-400 mb-1">${t.seen}: ${rows.length}</div><div class="flex flex-wrap gap-1.5">${rows.sort((a, b) => String(a.name).localeCompare(String(b.name))).map((p) => `<span class="px-2 py-1 rounded-lg bg-ink-950 border border-ink-700 text-xs" translate="no"><span class="text-slate-500">${esc(tagOf[p.alliance] || '')}</span> ${esc(p.name)}</span>`).join('')}</div>`;
    const th = (k, l) => `<th class="py-2 px-2 text-right font-medium whitespace-nowrap"><button type="button" data-aoo-sort="${g.id}:${k}" class="hover:text-gold-300 ${col === k ? 'text-gold-300' : ''}">${l}${col === k ? ' ▾' : ''}</button></th>`;
    return ctl + `<div class="overflow-x-auto"><table class="w-full text-sm border-separate border-spacing-y-1">
      <thead class="text-[11px] uppercase tracking-wider text-slate-400"><tr><th class="py-2 px-2 text-left font-medium w-8">#</th><th class="py-2 px-2 text-left font-medium">${t.cName}</th>${COLS.map(([k, l]) => th(k, t[l])).join('')}</tr></thead>
      <tbody>${rows.map((p, i) => `<tr class="bg-ink-950/60 ${g.mvp && g.mvp.id === p.id ? 'ring-1 ring-gold-500/50' : ''}">
        <td class="py-1.5 px-2 rounded-l-lg text-slate-500 tabular-nums">${i + 1}</td>
        <td class="py-1.5 px-2 whitespace-nowrap" translate="no"><span class="text-[10px] text-slate-500 mr-1">${esc(tagOf[p.alliance] || '')}</span><span class="text-slate-100">${esc(p.name)}</span>${g.mvp && g.mvp.id === p.id ? ' <span class="text-[10px] font-bold text-gold-300">MVP</span>' : ''}</td>
        ${COLS.map(([k], j) => `<td class="py-1.5 px-2 text-right tabular-nums ${j === COLS.length - 1 ? 'rounded-r-lg' : ''} ${col === k ? 'text-white font-semibold' : 'text-slate-300'}">${fmt(p[k] || 0)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="mt-2 text-[11px] text-slate-500">${t.guess}</p>`;
  }
  function gameCard(g, t) {
    const dur = Math.round((g.end - g.start) / 60000); let partial = '';
    if (!g.complete && g.recorded) { const a = Math.max(0, Math.floor((g.recorded[0] - g.start) / 60000)), b = Math.ceil((g.recorded[1] - g.start) / 60000); partial = `<div class="mt-3 text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">⚠️ <b>${t.partial}</b> – ${t.partialText(a, b)}</div>`; }
    const isOpen = !!openG[g.id];
    return `<div class="panel rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3"><div class="text-sm text-slate-300">📅 ${dt(g.start)} <span class="text-slate-500">· ${t.duration} ${dur} ${t.min}</span></div>
        ${g.mvp ? `<div class="text-xs text-slate-300">⭐ ${t.mvp}: <b class="text-gold-300" translate="no">${esc(g.mvp.name)}</b></div>` : ''}</div>
      <div class="flex flex-col sm:flex-row gap-2 sm:items-stretch">${allyBadge(g.alliances[0], g, t)}<div class="self-center font-display text-slate-500 text-sm">VS</div>${allyBadge(g.alliances[1], g, t)}</div>
      ${partial}
      <button type="button" data-aoo-open="${g.id}" class="mt-3 w-full px-3 py-2 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-sm">👥 ${isOpen ? t.hide : t.show} (${g.players.length})</button>
      ${isOpen ? `<div class="mt-3">${gameTable(g, t)}</div>` : ''}</div>`;
  }
  function gamesHtml(t) {
    if (!games && !gamesErr) { loadGames(); return `<div class="py-12 text-center text-sm text-slate-400">${t.loading}</div>`; }
    if (gamesErr) return `<div class="panel rounded-2xl p-6 text-center text-sm text-red-300">${t.loadErr}</div>`;
    if (!games.length) return `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.noneG}</div>`;
    const own = games.filter((g) => (g.alliances || []).some((a) => OWN_KD.includes(Number(a.kingdom))));
    const list = gAll ? games : own;
    return `<div class="flex flex-wrap items-center justify-between gap-2"><p class="text-xs text-slate-400">${t.gamesHint}</p>
        <button type="button" data-aoo-gall class="px-3 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${gAll ? t.ownOnly.replace('{k}', OWN_KD.join('/')) : t.showAll + ' (' + games.length + ')'}</button></div>`
      + (list.length ? list.map((g) => gameCard(g, t)).join('') : `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.noOwn}</div>`);
  }

