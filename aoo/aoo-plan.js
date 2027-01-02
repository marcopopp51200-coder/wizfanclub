// Wiz fan Club – AOO Teil „Plan“: Plan, Spieler, Truppen, Karte (Planer)
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

  // =====================================================================
  //  📋 Plan
  // =====================================================================
  let planEdit = false;
  let slideNo = 1, planText = null, planErr = false, planLoading = false, planQuery = LS.get('aoo_me', '');
  const planId = () => (st && st.planId) || DEFAULT_PLAN[KD] || '';
  const planFromLink = (v) => { v = String(v || '').trim(); const m = v.match(/\/presentation\/d\/([A-Za-z0-9_-]{20,})/); return m ? m[1] : (/^[A-Za-z0-9_-]{20,}$/.test(v) ? v : ''); };
  function loadPlan(force) {
    if (planLoading || (planText && !force)) return;
    if (!planId()) return;
    planLoading = true; planErr = false;
    fetch('/api/aooplan?id=' + encodeURIComponent(planId()) + (force ? '&t=' + Date.now() : ''))
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((txt) => { planText = txt; })
      .catch(() => { planErr = true; })
      .finally(() => { planLoading = false; paintTasks(); });
  }
  const CODE_RE = /\b(\d{1,2})\s?([A-Da-d])\b/g;
  const isHead = (l) => l.length >= 3 && l.length <= 60 && /[A-Z]/.test(l) && l === l.toUpperCase();
  function planIndex() {
    const lines = planText.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim());
    // Blöcke: jede Zeile, die mit einem Code (1A, 12C …) beginnt und kurz ist, startet einen Block
    const blocks = {}; let cur = null;
    lines.forEach((l, i) => {
      const m = /^(\d{1,2})\s?([A-D])\b/.exec(l);
      if (m && l.length <= 40) { cur = { code: m[1] + m[2], start: i, lines: [] }; (blocks[cur.code] = blocks[cur.code] || []).push(cur); }
      if (cur) cur.lines.push(l);
    });
    // Name ↔ Code aus Zeilen wie „3A: Saif“ / „3A – Saif“ / „3A Saif“
    const names = {};
    lines.forEach((l) => {
      const re = /\b(\d{1,2}[A-D])\s*[:\-–—)]?\s*([^\s:–—][^:–—\t]{1,28}?)(?=\s{2,}|\s*$|\s+\d{1,2}[A-D]\b)/g; let m;
      while ((m = re.exec(l))) { const nm = m[2].trim(); if (nm && !/^(team|teleport|march|role)/i.test(nm)) (names[m[1]] = names[m[1]] || {})[nm] = ((names[m[1]] || {})[nm] || 0) + 1; }
    });
    return { lines, blocks, names };
  }
  function findTasks(q) {
    const idx = planIndex(); const ql = q.trim().toLowerCase();
    if (!ql) return null;
    let code = null;
    const cm = /^(\d{1,2})\s?([a-d])$/i.exec(ql);
    if (cm) code = cm[1] + cm[2].toUpperCase();
    if (!code) {
      const votes = {};
      idx.lines.forEach((l, i) => {
        if (!l.toLowerCase().includes(ql)) return;
        const near = [l, idx.lines[i - 1] || '', idx.lines[i + 1] || ''];
        near.forEach((x, j) => { let m; const re = new RegExp(CODE_RE.source, 'g'); while ((m = re.exec(x))) { const c = m[1] + m[2].toUpperCase(); votes[c] = (votes[c] || 0) + (j === 0 ? 3 : 1); } });
      });
      Object.entries(idx.names).forEach(([c, nm]) => { if (Object.keys(nm).some((n) => n.toLowerCase() === ql)) votes[c] = (votes[c] || 0) + 10; });
      const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
      if (best) code = best[0];
    }
    const main = code && idx.blocks[code] ? idx.blocks[code].slice().sort((a, b) => b.lines.length - a.lines.length)[0] : null;
    const nm = code && idx.names[code] ? Object.entries(idx.names[code]).sort((a, b) => b[1] - a[1])[0][0] : '';
    // weitere Erwähnungen (Name oder Code) außerhalb des Hauptblocks, mit Überschrift davor
    const mentions = []; let head = '';
    const tokens = [ql]; if (code) tokens.push(code.toLowerCase()); if (nm) tokens.push(nm.toLowerCase());
    idx.lines.forEach((l, i) => {
      if (isHead(l)) head = l;
      if (main && i >= main.start && i < main.start + main.lines.length) return;
      const low = l.toLowerCase();
      const hit = tokens.some((tk) => tk.length >= 2 && (tk === code?.toLowerCase() ? new RegExp('\\b' + tk + '\\b', 'i').test(l) : low.includes(tk)));
      if (hit && l.length > 1 && mentions.length < 40) mentions.push({ head, l });
    });
    if (!main && !mentions.length) return { none: true };
    return { code, name: nm, main, mentions };
  }
  function tasksHtml(t) {
    if (planLoading && !planText) return `<div class="text-sm text-slate-400 py-6 text-center">${t.planLoading}</div>`;
    if (planErr) return `<div class="text-xs text-red-300">${t.planErr}</div>`;
    if (!planText) return '';
    if (!planQuery.trim()) return `<div class="text-xs text-slate-400">${t.pickHint}</div>`;
    const r = findTasks(planQuery);
    if (!r || r.none) return `<div class="text-sm text-amber-200">${t.notFound}</div>`;
    let h = `<div class="flex items-baseline gap-2 mb-2"><span class="font-display text-2xl text-gold-300" translate="no">${esc(r.code || '')}</span><span class="font-semibold text-white" translate="no">${esc(r.name || planQuery)}</span></div>`;
    if (r.main) {
      h += `<div class="space-y-1">` + r.main.lines.slice(1).filter((l) => l).map((l) => isHead(l)
        ? `<div class="pt-2 text-[11px] font-bold uppercase tracking-wider text-gold-300">${esc(l)}</div>`
        : `<div class="text-sm text-slate-200 leading-snug">• ${esc(l)}</div>`).join('') + `</div>`;
    }
    if (r.mentions.length) {
      h += `<div class="mt-4 pt-3 border-t border-ink-700"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">${t.alsoIn}</div>` +
        r.mentions.map((m) => `<div class="text-xs text-slate-300 leading-snug py-0.5">${m.head ? `<span class="text-gold-300/80">${esc(m.head)}:</span> ` : ''}${esc(m.l)}</div>`).join('') + `</div>`;
    }
    return h;
  }
  function paintTasks() { const el = rootEl && rootEl.querySelector('[data-aoo-tasks]'); if (el) el.innerHTML = tasksHtml(T()); }
  const planSrc = () => `https://docs.google.com/presentation/d/${planId()}/embed?start=false&loop=false&delayms=60000&rm=minimal#slide=${slideNo}`;
  function planHtml(t) {
    const P = EN() ? { none: 'No plan set for this kingdom yet.', lead: 'Paste the Google Slides link (sharing: “Anyone with the link”):', save: 'Save plan', change: '🔗 Change plan link', wait: 'Loading …' }
      : { none: 'Für dieses Kingdom ist noch kein Plan eingestellt.', lead: 'Google-Slides-Link einfügen (Freigabe: „Jeder mit dem Link“):', save: 'Plan speichern', change: '🔗 Plan-Link ändern', wait: 'Wird geladen …' };
    const setForm = `<form data-aoo-planset class="flex flex-wrap items-center gap-2"><input name="plan" value="${esc(st && st.planId ? 'https://docs.google.com/presentation/d/' + st.planId + '/edit' : '')}" placeholder="https://docs.google.com/presentation/d/…" class="flex-1 min-w-[16rem] bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold-500"><button class="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 text-sm font-semibold">${P.save}</button></form>`;
    if (!st) return `<div class="panel rounded-2xl p-5 text-sm text-slate-400">⏳ ${P.wait}</div>`;
    if (!planId()) return `<div class="panel rounded-2xl p-5 flex flex-col gap-3"><div class="text-sm text-slate-300">📋 ${P.none}</div>${isLead ? `<div class="text-xs text-slate-400">${P.lead}</div>${setForm}` : ''}</div>`;
    loadPlan(false);
    const arrow = (d, s) => `<button type="button" data-aoo-slide="${d}" title="${d < 0 ? '◀' : '▶'}" class="aoo-arrow shrink-0 w-10 sm:w-12 self-stretch rounded-xl border border-ink-600 bg-ink-950/80 hover:border-gold-400 hover:text-gold-300 text-2xl grid place-items-center">${s}</button>`;
    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs text-slate-400">${t.planHint}</p>
        <div class="flex gap-2">
          ${isLead ? `<button type="button" data-aoo-planedit class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${P.change}</button>` : ''}
          <button type="button" data-aoo-reload class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.reload}</button>
          <button type="button" data-aoo-full="aooPlanWrap" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.full}</button>
          <a href="https://docs.google.com/presentation/d/${planId()}/view" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.openNew}</a>
        </div>
      </div>
      ${planEdit && isLead ? `<div class="panel rounded-2xl p-3 flex flex-col gap-2"><div class="text-xs text-slate-400">${P.lead}</div>${setForm}</div>` : ''}
      <div id="aooPlanWrap" class="aoo-fs grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-3">
        <div class="aoo-fs-main flex flex-col gap-2 min-w-0">
          <div class="flex gap-2 items-stretch flex-1 min-h-0">
            ${arrow(-1, '‹')}
            <div class="aoo-frame relative flex-1 min-w-0 overflow-hidden rounded-xl bg-ink-950 border border-ink-700">
              <div class="aoo-ratio" style="padding-top:59.3%"></div>
              <iframe data-aoo-frame src="${planSrc()}" class="absolute inset-0 w-full h-full" frameborder="0" allowfullscreen="true" title="AOO Plan"></iframe>
            </div>
            ${arrow(1, '›')}
          </div>
          <div class="flex items-center justify-center gap-3 text-xs text-slate-400">
            <span>${t.slide} <b data-aoo-slideno class="text-slate-200 tabular-nums">${slideNo}</b></span>
            <button type="button" data-aoo-fsexit class="aoo-fs-only hidden px-3 py-1 rounded-lg border border-ink-600 hover:text-gold-300">${t.exitFull}</button>
          </div>
        </div>
        <aside class="aoo-fs-side panel rounded-2xl p-4 flex flex-col min-h-0">
          <div class="font-display text-lg text-gold-300 mb-2">🧭 ${t.myTasks}</div>
          <form data-aoo-find class="flex gap-2 mb-3">
            <input data-aoo-me value="${esc(planQuery)}" placeholder="${t.namePh}" class="flex-1 min-w-0 rounded-lg bg-ink-950 border border-ink-700 px-3 py-2 text-sm focus:outline-none focus:border-gold-500/60" translate="no">
            <button class="px-3 py-2 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-sm font-semibold">${t.find}</button>
          </form>
          <div data-aoo-tasks class="overflow-y-auto min-h-0 flex-1 pr-1" style="max-height:70vh">${tasksHtml(t)}</div>
        </aside>
      </div>`;
  }

  // =====================================================================
  //  👥 Spieler
  // =====================================================================
  const sel = (attr, opts, val, dis, cls = '') => `<select ${attr} ${dis ? 'disabled' : ''} class="rounded-md bg-ink-950 border border-ink-700 px-1.5 py-1 text-xs ${cls}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const inp = (attr, val, ph, dis, cls = '') => `<input ${attr} value="${esc(val)}" placeholder="${esc(ph)}" ${dis ? 'disabled' : ''} class="rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs focus:outline-none focus:border-gold-500/60 disabled:opacity-80 ${cls}">`;
  const teamOpts = (t) => [['', t.none]].concat(LETTERS.slice(0, st.teams).split('').map((L) => [L, 'Team ' + L]));
  function teamStats(L) {
    const ps = st.players.filter((p) => p.team === L);
    const s = { n: ps.length, m: 0, types: { '': 0, garrison: 0, rally: 0, gather: 0, extra: 0 }, tr: { inf: 0, cav: 0, arc: 0, sie: 0 } };
    ps.forEach((p) => { s.m += p.marches; for (let i = 0; i < p.marches; i++) s.types[p.m[i].t || ''] = (s.types[p.m[i].t || ''] || 0) + 1; TROOPS.forEach(([k]) => { s.tr[k] += p.tr[k] || 0; }); });
    s.trTotal = TROOPS.reduce((a, [k]) => a + s.tr[k], 0);
    s.lanes = Object.entries(laneMap()).filter(([k, v]) => v === L && k !== '3').map(([k]) => k).concat(st.mid.includes(L) ? ['3'] : []).sort();
    s.blds = BLD.filter((b) => bTeam(b) === L);
    return s;
  }
  function midCard(t) {   // Mitte: Spieler mit Haken „+ Mitte“ (aus allen Teams)
    const ps = st.players.filter((p) => p.mid); if (!ps.length && !st.mid.length) return '';
    const tr = ps.reduce((a, p) => a + TROOPS.reduce((b, [k]) => b + (p.tr[k] || 0), 0), 0), mm = ps.reduce((a, p) => a + p.marches, 0);
    return `<div class="rounded-xl border bg-ink-950/60 p-3" style="border-color:${MID_COL}66">
      <div class="flex items-center gap-2"><span class="w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-ink-950" style="background:${MID_COL}">M</span><span class="font-semibold text-white">${t.midT}</span>${st.mid.length ? `<span class="ml-auto text-[11px] text-slate-400">Team ${st.mid.join(' + ')}</span>` : ''}</div>
      <div class="mt-2 text-xs text-slate-300">${t.players}: <b>${ps.length}</b> · ${t.marches}: <b>${mm}</b> · ${t.total}: <b class="text-gold-300">${short(tr)}</b></div>
      <div class="mt-1 flex flex-wrap gap-1">${ps.map((p) => `<span class="px-1.5 py-0.5 rounded bg-ink-900 text-[11px]" translate="no">${p.team ? `<b style="color:${teamCol(p.team)}">${p.team}</b> ` : ''}${esc(p.name)}</span>`).join('')}</div></div>`;
  }
  function teamCard(L, t) {
    const s = teamStats(L), c = teamCol(L);
    const chip = (k, n) => `<span class="px-1.5 py-0.5 rounded bg-ink-950 border border-ink-700 ${k === '' && n ? 'text-amber-300' : 'text-slate-300'}">${t['t_' + k]} <b class="tabular-nums">${n}</b></span>`;
    return `<div class="rounded-xl border bg-ink-950/60 p-3" style="border-color:${c}66">
      <div class="flex items-center gap-2"><span class="w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-ink-950" style="background:${c}">${L}</span>
        <span class="font-semibold text-white">Team ${L}</span>${s.lanes.length ? `<span class="ml-auto text-[11px] text-slate-400">${s.lanes.map((z) => ZN[z]).join(', ')}</span>` : ''}</div>
      ${s.blds.length ? `<div class="mt-1 text-[11px] text-slate-400">🏛️ ${TX().blds}: <span class="text-slate-200">${s.blds.map((b) => esc(bName(b, t))).join(', ')}</span></div>` : ''}
      <div class="mt-2 text-xs text-slate-300">${t.players}: <b>${s.n}</b> · ${t.marches}: <b>${s.m}</b></div>
      <div class="mt-1.5 flex flex-wrap gap-1 text-[11px]">${['garrison', 'rally', 'gather', 'extra', ''].map((k) => chip(k, s.types[k] || 0)).join('')}</div>
      <div class="mt-1.5 grid grid-cols-2 gap-x-3 text-[11px] text-slate-400">${TROOPS.map(([k, ic]) => `<span>${ic} ${t[k]}: <b class="text-slate-200 tabular-nums">${short(s.tr[k])}</b></span>`).join('')}</div>
      <div class="mt-1 text-[11px] text-slate-400">${t.total}: <b class="text-gold-300 tabular-nums">${short(s.trTotal)}</b></div>
    </div>`;
  }
  function playerRow(p, t) {
    const dis = !isLead;
    const marchOpts = [1, 2, 3, 4, 5].map((n) => [n, n]);
    const bOpts = [['', t.building]].concat(BLD.map((b) => [b.id, bName(b, t)]));
    const slots = Array.from({ length: p.marches }, (_, i) => {
      const m = p.m[i];
      return `<div class="flex flex-wrap items-center gap-1 rounded-lg bg-ink-950/70 border border-ink-700 px-1.5 py-1 w-full sm:w-[calc(50%-0.2rem)] xl:w-[calc(33.3%-0.3rem)]">
        <span class="text-[10px] font-bold text-slate-500">M${i + 1}</span>
        ${sel(`data-aoo-mt="${p.k}:${i}"`, MTYPES.map((k) => [k, t['t_' + k]]), m.t, dis, m.t ? '' : 'text-amber-300')}
        ${sel(`data-aoo-mb="${p.k}:${i}"`, bOpts, m.b, dis, 'max-w-[9.5rem]')}
        ${m.t === 'rally' ? sel(`data-aoo-mr="${p.k}:${i}"`, [['', t.rmAlways], ['start', t.rmStart]], m.rm, dis) : ''}
        <textarea data-aoo-mn="${p.k}:${i}" rows="2" placeholder="+ ${esc(t.note)}" ${dis ? 'disabled' : ''} class="w-full rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs focus:outline-none focus:border-gold-500/60 disabled:opacity-80 resize-y">${esc(m.n)}</textarea>
      </div>`;
    }).join('');
    return `<div class="rounded-xl border border-ink-700 bg-ink-900/60 p-2.5 space-y-2">
      <div class="flex flex-wrap items-center gap-1.5">
        ${inp(`data-aoo-pf="${p.k}:name"`, p.name, t.name, dis, 'w-36 font-semibold !text-sm')}
        ${inp(`data-aoo-pf="${p.k}:gid"`, p.gid, t.govId, dis, 'w-28')}
        ${sel(`data-aoo-pf="${p.k}:team"`, teamOpts(t), p.team, dis)}
        <label class="flex items-center gap-1 text-[11px] font-semibold" style="color:${MID_COL}"><input type="checkbox" data-aoo-pmid="${p.k}" ${p.mid ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${t.midP}</label>
        <span class="text-[11px] text-slate-400 ml-1">${t.marches}</span>${sel(`data-aoo-pf="${p.k}:marches"`, marchOpts, p.marches, dis)}
        ${TROOPS.map(([k, ic]) => `<span class="text-xs" title="${t[k]}">${ic}</span>${inp(`data-aoo-tr="${p.k}:${k}"`, p.tr[k] ? short(p.tr[k]) : '', t[k], dis, 'w-16 text-right')}`).join('')}
        ${isLead ? `<button type="button" data-aoo-del="${p.k}" title="${t.del}" class="ml-auto px-2 py-1 rounded-md text-red-300 hover:bg-red-600 hover:text-white text-xs">✕</button>` : ''}
      </div>
      <div class="flex flex-wrap gap-1.5">${slots}</div>
      ${p.tp ? (() => { const X = TX(), nb = nearBld(p.tp), ck = tpCheck(p); return `<div class="text-[11px] text-slate-400">📍 ${X.tpOf}: <span class="text-slate-200">${nb ? esc(bName(nb, t)) : X.field}</span>
        ${ck && !ck.nodata ? (ck.ok ? ` · <b class="text-emerald-300">✓ ${X.tpOk}</b>` : ` · <b class="text-red-300">✕ ${X.tpBad} (${X.tpOff(ck.d)})</b>`) : ''}</div>`; })() : ''}
    </div>`;
  }
  function playersHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
    const dis = !isLead;
    const letters = LETTERS.slice(0, st.teams).split('');
    const groups = letters.map((L) => [L, st.players.filter((p) => p.team === L)]).concat([['', st.players.filter((p) => !p.team || !letters.includes(p.team))]]);
    return `
      ${noTable ? `<div class="text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">${t.noTable}</div>` : ''}
      ${!isLead ? `<div class="text-xs text-slate-400">🔒 ${t.readOnly}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-slate-300">${t.teams}:</span>
        ${sel('data-aoo-teams', [2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, `${n} (A–${LETTERS[n - 1]})`]), st.teams, dis)}
        <span data-aoo-save class="text-xs text-slate-400"></span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 ${st.teams === 4 ? '' : 'lg:grid-cols-3'} gap-2">${letters.map((L) => teamCard(L, t)).join('')}${midCard(t)}</div>
      ${isLead ? `<form data-aoo-add class="panel rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
        <span class="text-sm font-semibold text-gold-300 mr-1">${t.addPlayer}</span>
        <input name="name" required placeholder="${t.name}" class="w-36 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-sm">
        <input name="gid" placeholder="${t.govId}" class="w-28 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs">
        ${sel('name="team"', teamOpts(t), '', false)}
        <span class="text-[11px] text-slate-400">${t.marches}</span>${sel('name="marches"', [1, 2, 3, 4, 5].map((n) => [n, n]), 5, false)}
        ${TROOPS.map(([k, ic]) => `<span class="text-xs" title="${t[k]}">${ic}</span><input name="${k}" placeholder="${t[k]}" class="w-16 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs text-right">`).join('')}
        <button class="ml-auto px-3 py-1.5 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-sm font-semibold">${t.add}</button>
      </form>` : ''}
      ${st.players.length ? groups.filter(([, ps]) => ps.length).map(([L, ps]) => `
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-sm font-semibold" style="color:${L ? teamCol(L) : '#94a3b8'}">${L ? 'Team ' + L : t.noTeam} <span class="text-xs text-slate-500">(${ps.length})</span></div>
          ${ps.map((p) => playerRow(p, t)).join('')}
        </div>`).join('') : `<div class="panel rounded-2xl p-6 text-center text-sm text-slate-400">${t.noPlayers}</div>`}`;
  }

  // =====================================================================
  //  🗺️ Karte
  // =====================================================================
  let selB = null;

  // ---------- Match-Daten auf der Karte: Heatmap, Gebäude-Geschichte, TP-Planung ----------
  // Spielkoordinaten (aus den Berichten) -> Bildkoordinaten der Karte (aus 18 Gebäuden berechnet)
  const HG = [[4.205054439062464, 0.5506444935402602, -3999.361903333898], [-0.06000485239527815, -2.732351029163673, 3803.179075887351], [1.4878937072193362e-05, 0.00042552450758287703, 1.0]];
  const inv3 = (m) => { const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2]; const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C;
    return [[A / det, (c * h - b * i) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, (c * d - a * f) / det], [C / det, (b * g - a * h) / det, (a * e - b * d) / det]]; };
  const HI = inv3(HG);
  const proj = (M, p) => { const w = M[2][0] * p[0] + M[2][1] * p[1] + M[2][2]; return [(M[0][0] * p[0] + M[0][1] * p[1] + M[0][2]) / w, (M[1][0] * p[0] + M[1][1] * p[1] + M[1][2]) / w]; };
  const g2i = (p) => proj(HG, p), i2g = (p) => proj(HI, p);
  const TX = () => lang() === 'de' ? {
    heat: 'Heatmap', hOff: 'Aus', hAll: 'Alle Kämpfe', hRally: 'Rallys', hGar: 'Garnisonen', tp: 'TP planen', tpPick: 'Spieler wählen …', tpHint: 'Spieler wählen, dann auf die Karte oder ein Gebäude tippen.', tpShow: 'TPs zeigen',
    inMatch: 'Im Match (aus den Berichten)', noMatch: 'In den Berichten kein Kampf an diesem Gebäude.', og: 'Eigene Garnison', or: 'Eigene Rally', er: 'Gegner-Rally', eg: 'Gegner-Garnison (angegriffen)',
    held: 'gehalten', lost: 'verloren', unk: 'unklar', win: 'Sieg', fail: 'gescheitert', members: 'Teilnehmer', vs: 'gegen', size: 'Größe', fights: 'Gefechte', minutes: 'Minute', near: 'bei', field: 'freies Feld',
    cluster: 'Kampfpunkt', of: 'davon', tpCheck: 'TP-Check', tpOk: 'richtig', tpBad: 'falsch TP', tpOff: (d) => `${d} Felder daneben`, planned: 'geplant', actual: 'tatsächlich', noTp: 'Kein TP geplant.',
    tpNoData: 'keine Berichte von diesem Spieler', tpRemove: 'TP löschen', tpOf: 'TP', path: 'Weg laut Berichten', spawn: 'Start', min: 'Min.',
    pAll: 'Alle Spieler', pOwn: 'Eigene', pEnemy: 'Gegner', time: 'Zeit', play: '▶ Abspielen', pause: '⏸ Pause', reset: '↺', fAll: 'Alle', fGar: 'Garnisonen', fRally: 'Rallys',
    fillers: (n, m) => `${n} Füller · ${m} Märsche`, show: 'anzeigen', hide: 'ausblenden', lead: 'Leader', arm: 'Armaments', gear: 'Ausrüstung', joinedLate: 'kam nach',
    base: 'Basis', baseTop: 'Basis oben (Iset)', baseBot: 'Basis unten (Seth)', ours: 'unsere', theirs: 'Gegner', side: 'Wir starten', sTop: 'oben', sBot: 'unten', auto: 'automatisch erkannt', baseFights: 'Kämpfe nahe der Basis', cmp: 'Leader-Vergleich', otpTeam: 'Teamfarben', otpChk: 'Richtig/Falsch', otpMove: 'Plätze verschieben', otpFix: 'Fertig (fest)', otpAuto: 'automatisch anordnen', front: 'vorne', etpInfo: 'Vorne 3 Plätze, dahinter 7 × 4. Farbe pro Platz: Rot/Blau (Seite) oder Teamfarbe.', gTiers: 'Iconic-Stufen gesamt', gSpec: 'Teile mit Spezialisierung', gNote: 'Ausrüstungswerte ohne Crit (Crit steht nicht im Kampfbericht) · römische Zahl = Iconic-Stufe · Symbol = Spezialisierung', midZ: 'Mitte', selPl: 'Spieler', etpTitle: 'Entry-TP-Reihenfolge', etpNone: 'Noch keine Reihenfolge eingetragen.', etpShort: 'Entry-TP', name: 'Name', red: 'Rot', blue: 'Blau', slot: 'Platz', otpTitle: 'Obelisk-TP', otpInfo: 'Zeit = Restzeit auf der Match-Uhr (z. B. 45:30) oder leer = sofort. Grün/rot nach den Stadt-Koordinaten aus den Berichten.', now: 'sofort', tooEarly: 'zu früh', noRepS: 'keine Berichte', markOk: 'richtig', tasksOf: 'Aufgaben von', swTot: 'Truppen gesamt', garInfo: 'Unsere Garnisonen: 🔴 von Rally angegriffen · 🟡 geswarmt (kleine Märsche bis zur Swarm-Grenze)', cap: 'eingenommen', lostB: 'verloren', heldB: 'gehalten', bTitle: 'Gebäude eingenommen / verloren', bInfo: 'Laut Berichten: eingenommen = eigene Rally hat gewonnen · verloren = eigene Garnison ist gefallen.', hSwarm: 'Swarm', swMax: 'Swarm bis', zones: 'Zonen', halfOwn: 'unsere Hälfte · Garnisonen', halfEn: 'Gegner-Hälfte · Rallys', ztInfo: (n) => `Märsche je Zone im Zeitabschnitt · 🟢 eigene (aus den Berichten von ${n}) · 🔴 verschiedene Gegner-Märsche`, swTitle: 'Swarm an diesem Gebäude', swOwn: 'unser Swarm', swEn: 'Gegner-Swarm', marchesN: (n) => `${n} Märsche`, us: 'Wir', them: 'Gegner', diff: 'Unterschied', cTroops: 'Truppen', cLv: 'Level', cStars: 'Sterne', cAw: 'Erwacht', cSk: 'Skill-Punkte', cAtk: 'Armament Angriff', cDef: 'Armament Verteidigung', cHp: 'Armament Gesundheit', cOther: 'Armament sonstige', noOpp: 'Gegner-Leader nicht im Bericht', enFill: (n, m) => `+${n} Füller · ${m} Märsche`, split: 'Einteilung', s5: '5 Lanes', s3: '3 Bereiche', zone: 'Bereich', zN: ['', 'Oben', 'Mitte', 'Unten'], bteam: 'Besetzt von', bteamAuto: 'wie Lane/Bereich', blds: 'Gebäude', insc: 'Inschriften' } : {
    heat: 'Heatmap', hOff: 'Off', hAll: 'All fights', hRally: 'Rallies', hGar: 'Garrisons', tp: 'Plan TP', tpPick: 'Choose player …', tpHint: 'Choose a player, then tap the map or a building.', tpShow: 'Show TPs',
    inMatch: 'In the match (from the reports)', noMatch: 'No fight at this building in the reports.', og: 'Own garrison', or: 'Own rally', er: 'Enemy rally', eg: 'Enemy garrison (attacked)',
    held: 'held', lost: 'lost', unk: 'unclear', win: 'win', fail: 'failed', members: 'Members', vs: 'vs', size: 'Size', fights: 'fights', minutes: 'minute', near: 'at', field: 'open field',
    cluster: 'Fight spot', of: 'of them', tpCheck: 'TP check', tpOk: 'correct', tpBad: 'wrong TP', tpOff: (d) => `${d} tiles off`, planned: 'planned', actual: 'actual', noTp: 'No TP planned.',
    tpNoData: 'no reports from this player', tpRemove: 'Delete TP', tpOf: 'TP', path: 'Path from the reports', spawn: 'Start', min: 'min',
    pAll: 'All players', pOwn: 'Own', pEnemy: 'Enemy', time: 'Time', play: '▶ Play', pause: '⏸ Pause', reset: '↺', fAll: 'All', fGar: 'Garrisons', fRally: 'Rallies',
    fillers: (n, m) => `${n} fillers · ${m} marches`, show: 'show', hide: 'hide', lead: 'Leader', arm: 'Armaments', gear: 'Equipment', joinedLate: 'joined after',
    base: 'Base', baseTop: 'Base top (Iset)', baseBot: 'Base bottom (Seth)', ours: 'ours', theirs: 'enemy', side: 'We start', sTop: 'top', sBot: 'bottom', auto: 'detected automatically', baseFights: 'Fights near the base', cmp: 'Leader comparison', otpTeam: 'Team colours', otpChk: 'Right/wrong', otpMove: 'Move slots', otpFix: 'Done (fixed)', otpAuto: 'arrange automatically', front: 'front', etpInfo: 'Front 3 slots, behind them 7 × 4. Colour per slot: red/blue (side) or team colour.', gTiers: 'Iconic tiers total', gSpec: 'Pieces with specialization', gNote: 'Equipment values without crit (crit is not in the battle report) · roman number = iconic tier · icon = specialization', midZ: 'Middle', selPl: 'Player', etpTitle: 'Entry teleport order', etpNone: 'No order entered yet.', etpShort: 'Entry TP', name: 'Name', red: 'Red', blue: 'Blue', slot: 'Slot', otpTitle: 'Obelisk TP', otpInfo: 'Time = time left on the match clock (e.g. 45:30) or empty = right away. Green/red from the city coordinates in the reports.', now: 'right away', tooEarly: 'too early', noRepS: 'no reports', markOk: 'correct', tasksOf: 'Tasks of', swTot: 'total troops', garInfo: 'Our garrisons: 🔴 hit by a rally · 🟡 swarmed (small marches up to the swarm limit)', cap: 'captured', lostB: 'lost', heldB: 'held', bTitle: 'Buildings captured / lost', bInfo: 'From the reports: captured = own rally won · lost = own garrison fell.', hSwarm: 'Swarm', swMax: 'Swarm up to', zones: 'Zones', halfOwn: 'our half · garrisons', halfEn: 'enemy half · rallies', ztInfo: (n) => `Marches per zone in the time range · 🟢 own (from ${n}'s reports) · 🔴 different enemy marches`, swTitle: 'Swarm at this building', swOwn: 'our swarm', swEn: 'enemy swarm', marchesN: (n) => `${n} marches`, us: 'Us', them: 'Enemy', diff: 'Difference', cTroops: 'Troops', cLv: 'Level', cStars: 'Stars', cAw: 'Awakened', cSk: 'Skill points', cAtk: 'Armament attack', cDef: 'Armament defense', cHp: 'Armament health', cOther: 'Armament other', noOpp: 'Enemy leader not in the report', enFill: (n, m) => `+${n} fillers · ${m} marches`, split: 'Split', s5: '5 lanes', s3: '3 zones', zone: 'Zone', zN: ['', 'Top', 'Middle', 'Bottom'], bteam: 'Held by', bteamAuto: 'same as lane/zone', blds: 'Buildings', insc: 'Inscriptions' };
  let heatMode = ['off', 'all', 'rally', 'gar', 'swarm'].includes(LS.get('aoo_heat', 'all')) ? LS.get('aoo_heat', 'all') : 'all', selC = null, tpPlayer = '', showTp = LS.get('aoo_tpshow', '1') === '1';
  let selPl = '', swThr = Number(LS.get('aoo_swthr', '350000')) || 350000, heatP = '', tFrom = 0, tTo = 60, playT = null, evF = 'all', openF = {}, selBase = null;
  // Basen (Startpunkte) auf dem Kartenbild
  const BASES = { top: { x: 215, y: 140, r: 115 }, bot: { x: 1385, y: 1000, r: 125 } };
  function autoSide() { const m = match(); if (!m || !m.castle || !m.castle.length) return ''; const [x, y] = g2i([m.castle[0][1], m.castle[0][2]]);
    return Math.hypot(x - BASES.top.x, y - BASES.top.y) < Math.hypot(x - BASES.bot.x, y - BASES.bot.y) ? 'top' : 'bot'; }
  const ourSide = () => (st && st.side) || autoSide() || 'top';
  // Kommandanten-Icon / Gear-Icon / Rauten
  const cIcon = (id) => id ? `<img src="/icons/comander/${esc(id)}.webp" alt="" class="w-9 h-9 rounded-lg object-cover border border-ink-600 bg-ink-900" loading="lazy" onerror="this.style.display='none'">` : '';
  const GSLOT = ['⚔️', '🪖', '🛡️', '🧤', '👖', '👢', '💍', '💍'];
  // Ausrüstung in Rautenform wie im Spiel (Helm oben, Brust, Waffe/Handschuhe, Beine, Accessoires, Schuhe)
  const ROMN = ['', 'I', 'II', 'III', 'IV', 'V'], SPEC = { 1: ['infantry.webp', 'Infanterie', 'Infantry'], 2: ['archer (1).webp', 'Bogen', 'Archer'], 3: ['cavalry (1).webp', 'Kavallerie', 'Cavalry'] };
  // Ausrüstungs-Werte aus equipment.json (ohne Crit – steht nicht im Bericht): Grundwerte + Iconic bis zur Stufe + Set-Boni
  function gearStats(L) {
    const m = match(), EQ = m && m.eq, r = {}, de = lang() === 'de';
    let tiers = 0, spec = 0;
    if (!EQ || !L || !L.gear) return { r, tiers, spec };
    const add = (en, dn, v) => { if (/Special skill/i.test(en) || /^\d+$/.test(String(en)) || (!/Base|Capacity/i.test(en) && v >= 1)) return; const k = en; r[k] = r[k] || { l: de ? dn : en, v: 0, abs: /Base|Capacity/i.test(en) }; r[k].v += v; };
    const sets = {};
    L.gear.forEach((x) => { const it = EQ.items[x[4]]; tiers += x[5] || 0; if (x[6]) spec++; if (!it) return;
      it.s.forEach((st) => add(st[0], st[1], st[2]));
      for (let l = 1; l <= (x[5] || 0); l++) { const ic = it.ic[l - 1]; if (ic) add(ic[0], ic[1], ic[2]); }
      if (it.set) sets[it.set] = (sets[it.set] || 0) + 1; });
    Object.entries(sets).forEach(([g, n]) => { const S = EQ.sets[g]; if (S) S.b.forEach(([pc, l]) => { if (n >= pc) l.forEach((st) => add(st[0], st[1], st[2])); }); });
    return { r, tiers, spec };
  }
  const gfmt = (o, v) => (o.abs ? '+' + Math.round(v).toLocaleString(loc()) : '+' + (v * 100).toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%');
  const GPOS = { 2: [0, 0], 3: [0, 1], 1: [-0.5, 1.5], 4: [0.5, 1.5], 5: [0, 2], 7: [-0.5, 2.5], 8: [0.5, 2.5], 6: [0, 3] };
  function gearForm(gear, D = 40) {
    const de = lang() === 'de';
    if (!gear || !gear.length) return '';
    return `<div class="aoo-gf" style="--d:${D}px;width:${2 * D}px;height:${4 * D}px">${gear.map((x) => { const p = GPOS[x[0]] || [0, 0];
      const tier = x[5] || 0, spec = SPEC[x[6]];
      return `<div style="left:${(p[0] + 0.5) * D}px;top:${p[1] * D}px" title="${esc(de ? x[2] : x[1])}${tier ? ' · Iconic ' + ROMN[tier] : ''}${spec ? ' · ' + (de ? spec[1] : spec[2]) : ''}"><i>${x[3] ? `<img src="/icons/gear/${esc(x[3])}.webp" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${GSLOT[x[0] - 1] || '•'}'))">` : `<span>${GSLOT[x[0] - 1] || '•'}</span>`}</i>
        ${tier ? `<b class="aoo-gt" style="font-size:${Math.max(10, D * 0.27)}px">${ROMN[tier]}</b>` : ''}${spec ? `<img class="aoo-gs" src="/icons/gear/${encodeURIComponent(spec[0])}" alt="" style="width:${D * 0.32}px;height:${D * 0.32}px">` : ''}</div>`; }).join('')}</div>`;
  }
  const INSC_C = { y: ['linear-gradient(180deg,#fde68a,#f8b62c 55%,#e58a0e)', '#7a2e08', '#fff3c4'], b: ['linear-gradient(180deg,#e0e7ff,#aab6fb 55%,#7f8ef0)', '#1f2f80', '#f0f3ff'], g: ['linear-gradient(180deg,#f1f5f9,#cbd5e1 55%,#94a3b8)', '#1f2937', '#f8fafc'] };
  const HEX = 'clip-path:polygon(8% 0,92% 0,100% 50%,92% 100%,8% 100%,0 50%)';
  const inscPill = (i, sm) => { const c = INSC_C[i[2]] || INSC_C.g; return `<div style="background:${c[2]};padding:1.5px;${HEX}${sm ? ';max-width:100%' : ''}"><div class="grid place-items-center font-extrabold whitespace-nowrap overflow-hidden ${sm ? 'px-1.5 text-[8.5px] h-[18px]' : 'px-2.5 text-[10.5px] h-6'} leading-none" style="background:${c[0]};color:${c[1]};${HEX}" translate="no">${esc(lang() === 'de' ? i[1] : i[0])}</div></div>`; };
  const ARM_DE = { Attack: 'Angriff', Defense: 'Verteidigung', Health: 'Gesundheit', 'March Speed': 'Marschtempo', Damage: 'Schaden' };
  function armStats(L) {   // Armament-Werte zusammengefasst (ohne Truppenart), wie im Showcase
    const r = {};
    ((L && L.arm) || []).forEach((x) => (x[1] || []).forEach((b) => { const k = String(b[1] || '').replace(/^(Infantry|Cavalry|Archer|Siege|Troop|All Troops?)\s+/i, ''); r[k] = (r[k] || 0) + b[2]; }));
    return r;
  }
  const armLbl = (k) => (lang() === 'de' ? ARM_DE[k] || k : k);
  const pct = (v) => (v ? '+' : '') + v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%';
  function inscOf(L) { const out = []; ((L && L.arm) || []).forEach((x) => (x[4] || []).forEach((i) => out.push(i))); return out.sort((a, b) => 'ybg'.indexOf(a[2]) - 'ybg'.indexOf(b[2])); }
  function armList(arm, X) {
    const L = { arm }, ins = inscOf(L), st2 = armStats(L);
    if (!ins.length && !Object.keys(st2).length) return '';
    const ord = ['Attack', 'Defense', 'Health', 'March Speed'];
    const ks = Object.keys(st2).sort((a, b) => (ord.indexOf(a) + 1 || 9) - (ord.indexOf(b) + 1 || 9));
    return `<div class="flex flex-col items-center gap-1">${ins.map(inscPill).join('')}
      <div class="mt-0.5 text-[11px] leading-snug">${ks.map((k) => `<div><span class="text-sky-400">➘</span> <span class="text-slate-100">${esc(armLbl(k))}</span> <b class="text-emerald-400">${pct(st2[k])}</b></div>`).join('')}</div></div>`;
  }
  const STATK = ['cTroops', 'cLv', 'cStars', 'cAw', 'cSk'];
  const fmtV = (k, v) => v == null ? '–' : k === 'cTroops' ? short(v) : /^c(Atk|Def|Hp|Other)$/.test(k) ? v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%' : String(v);
  const cmdHead = (L, right) => `<div class="flex flex-col items-center gap-1 w-[3.4rem]">${cIcon(L.ic && L.ic[0])}${cIcon(L.ic && L.ic[1])}<div class="text-[10px] leading-tight text-center ${right ? 'text-red-200' : 'text-emerald-200'} font-semibold break-words w-full" translate="no">${esc(L.name)}</div></div>`;
  function leaderHtml(L, X, label, d) {
    if (!L) return '';
    const V = cmpVals(Object.assign({}, d || {}, { L, troops: d ? d.troops : null })), ks = STATK.filter((k) => V[k] != null);
    return `<div class="mt-1.5 rounded-xl bg-ink-900/60 border border-ink-700 p-2">
      <div class="text-xs mb-1"><span class="text-slate-400">${label || X.lead}:</span> <b class="text-white" translate="no">${esc(L.name)}</b> <span class="text-slate-500">${esc(L.abbr || '')}</span> · <span class="text-slate-300" translate="no">${esc(L.h.filter(Boolean).join(' + '))}</span></div>
      <div class="flex gap-3"><div class="flex flex-col gap-1">${cIcon(L.ic && L.ic[0])}${cIcon(L.ic && L.ic[1])}</div>
        <div class="grid grid-cols-[auto_auto] gap-x-3 text-[11px] content-start">${ks.map((k) => `<span class="text-slate-400">${X[k]}</span><b class="text-slate-100 tabular-nums">${fmtV(k, V[k])}</b>`).join('')}</div></div>
      <div class="mt-2 flex flex-wrap gap-4 items-start justify-center">${gearForm(L.gear, 32)}${(() => { const g = gearStats(L), ks = Object.keys(g.r).sort((a, b) => (g.r[b].abs ? 0 : g.r[b].v) - (g.r[a].abs ? 0 : g.r[a].v)).slice(0, 8);
          return ks.length || g.tiers ? `<div class="text-[11px] leading-snug"><div class="text-[10px] uppercase tracking-wider text-slate-500">${X.gear}</div><div class="text-slate-300">${X.gTiers}: <b class="text-amber-200">${g.tiers}</b> · ${X.gSpec}: <b class="text-white">${g.spec}</b></div>${ks.map((k) => `<div><span class="text-slate-100">${esc(g.r[k].l)}</span> <b class="text-emerald-400">${gfmt(g.r[k], g.r[k].v)}</b></div>`).join('')}<div class="text-[10px] text-slate-500 mt-0.5">${X.gNote}</div></div>` : ''; })()}${armList(L.arm, X)}</div></div>`;
  }
  function vsGrid(rows, headL, headR) {   // 5 Spalten: Kopf links | Wert | Name + Unterschied | Wert | Kopf rechts
    const N = Math.max(1, rows.length);
    return `<div class="grid" style="grid-template-columns:auto auto 1fr auto auto;column-gap:8px;row-gap:3px;align-items:center">
      ${headL ? `<div style="grid-column:1;grid-row:1 / span ${N}" class="self-start">${headL}</div>` : ''}
      ${rows.map(([lbl, a, b, d, fmt], i) => { const col = d == null || Math.abs(d) < 1e-9 ? 'text-slate-500' : d > 0 ? 'text-emerald-300' : 'text-red-300';
        const ds = d == null ? '' : Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '−') + fmt(Math.abs(d));
        return `<b class="text-right text-[11px] tabular-nums text-slate-100" style="grid-column:2;grid-row:${i + 1}">${a == null ? '–' : fmt(a)}</b>
        <div class="text-center leading-none" style="grid-column:3;grid-row:${i + 1}"><div class="text-[10px] text-slate-500">${lbl}</div><div class="text-[11px] font-bold tabular-nums ${col}">${ds}</div></div>
        <b class="text-left text-[11px] tabular-nums text-red-100" style="grid-column:4;grid-row:${i + 1}">${b == null ? '–' : fmt(b)}</b>`; }).join('')}
      ${headR ? `<div style="grid-column:5;grid-row:1 / span ${N}" class="self-start">${headR}</div>` : ''}</div>`;
  }
  function vsCard(pr, X) {
    const A = cmpVals(pr.us), B = cmpVals(pr.them);
    const main = STATK.filter((k) => A[k] != null && B[k] != null).map((k) => [X[k], A[k], B[k], (v) => fmtV(k, v)]);
    const sa = armStats(pr.us.L), sb = armStats(pr.them.L), ord = ['Attack', 'Defense', 'Health', 'March Speed'];
    const ak = [...new Set([...Object.keys(sa), ...Object.keys(sb)])].sort((a, b) => (ord.indexOf(a) + 1 || 9) - (ord.indexOf(b) + 1 || 9));
    const pf = (v) => v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%';
    const arm = ak.map((k) => [armLbl(k), sa[k] || 0, sb[k] || 0, pf]);
    const ga = gearStats(pr.us.L), gb = gearStats(pr.them.L);
    const gk = [...new Set([...Object.keys(ga.r), ...Object.keys(gb.r)])].sort((a, b) => Math.max(gb.r[b]?.v || 0, ga.r[b]?.v || 0) * (ga.r[b]?.abs || gb.r[b]?.abs ? 0.002 : 1) - Math.max(gb.r[a]?.v || 0, ga.r[a]?.v || 0) * (ga.r[a]?.abs || gb.r[a]?.abs ? 0.002 : 1)).slice(0, 8);
    const gear = [[X.gTiers, ga.tiers, gb.tiers, (v) => String(v)], [X.gSpec, ga.spec, gb.spec, (v) => String(v)]].concat(gk.map((k) => { const o = ga.r[k] || gb.r[k]; return [o.l, ga.r[k]?.v || 0, gb.r[k]?.v || 0, (v) => gfmt(o, v).replace('+', '')]; }));
    const line = ([lbl, a, b, fmt]) => { const d = a - b, col = Math.abs(d) < 1e-9 ? 'text-slate-500' : d > 0 ? 'text-emerald-300' : 'text-red-300', ds = Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '−') + fmt(Math.abs(d));
      return `<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-1 py-[2px] border-b border-ink-800/80 last:border-0"><b class="text-right text-[11px] tabular-nums text-slate-100">${fmt(a)}</b>
        <div class="text-center leading-none min-w-[4rem] max-w-[7.5rem] mx-auto"><div class="text-[10px] text-slate-500 leading-tight">${lbl}</div><div class="text-[10.5px] font-bold tabular-nums ${col}">${ds}</div></div><b class="text-left text-[11px] tabular-nums text-red-100">${fmt(b)}</b></div>`; };
    const side = (L, right) => `<div class="flex flex-col items-center gap-1 min-w-0">
      <div class="flex gap-0.5">${cIcon(L.ic && L.ic[0])}${cIcon(L.ic && L.ic[1])}</div>
      <div class="text-[10px] leading-tight text-center font-semibold ${right ? 'text-red-200' : 'text-emerald-200'} break-words w-full" translate="no">${esc(L.name)}</div>
      ${gearForm(L.gear, 30)}
      <div class="flex flex-col items-center gap-0.5 w-full">${inscOf(L).map((i) => inscPill(i, true)).join('')}</div></div>`;
    return `<div class="mt-2 rounded-xl bg-ink-900/70 border border-ink-700 p-2">
      <div class="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-1"><span class="text-emerald-300">${X.us}</span><span class="text-gold-300">⚖️ ${X.cmp}</span><span class="text-red-300">${X.them}</span></div>
      <div class="grid grid-cols-[6rem_1fr_6rem] gap-1.5 items-start">${side(pr.us.L)}
        <div class="min-w-0">${main.map(line).join('')}
          ${ga.tiers || gb.tiers || gk.length ? `<div class="mt-1 pt-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">${X.gear}</div>${gear.map(line).join('')}` : ''}
          ${arm.length ? `<div class="mt-1 pt-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">${X.arm}</div>${arm.map(line).join('')}` : ''}</div>
        ${side(pr.them.L, true)}</div>
      <div class="mt-1 text-[10px] text-slate-500 text-center">${X.gNote}</div></div>`;
  }
  const duo = (pr, d, X) => (pr && pr.us && pr.them && pr.us.L && pr.them.L ? vsCard(pr, X) : leaderHtml(d.L, X, '', d));
  // Füller: nur Namen, Anzahl Märsche, aufklappbar; bei eigenen mit Ankunft
  function fillersHtml(key, d, X, enemy) {
    const names = d.members.map((x) => x[0]).filter((n) => !d.L || n !== d.L.name);
    const uniq = [...new Set(names)];
    if (enemy) return uniq.length ? `<div class="mt-1 text-[11px] text-slate-500">👥 ${X.enFill(uniq.length, names.length)}</div>` : '';
    const open = !!openF[key];
    return `<button type="button" data-aoo-fopen="${esc(key)}" class="mt-1 text-[11px] text-sky-300 hover:underline">👥 ${X.fillers(uniq.length, names.length)} ${open ? '▴' : '▾'}</button>
      ${open ? `<div class="mt-1 flex flex-wrap gap-1">${uniq.map((n) => { const cnt = names.filter((x) => x === n).length, j = d.j && d.j[n], late = j && lateJ(j);
        return `<span class="px-1.5 py-0.5 rounded-md text-[11px] ${late ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40' : 'bg-ink-900 text-slate-200'}" translate="no">${esc(n)}${cnt > 1 ? ` <b>×${cnt}</b>` : ''}${j ? ` <span class="text-[10px] opacity-80">+${j[0]}s · ${short(j[1])}</span>` : ''}</span>`; }).join('')}</div>` : ''}`;
  }
  // Gegenüber eines Ereignisses: unser Leader vs. Gegner-Leader
  const near2 = (list, d) => (list || []).filter((x) => x.b && x.b === d.b && Math.abs(x.min - d.min) <= 2).sort((a, b) => Math.abs(a.min - d.min) - Math.abs(b.min - d.min))[0] || null;
  function pairOf(k, d) {
    const m = match(); if (!m) return null;
    if (k === 'og') { const o = near2(m.enemyRallies, d); return { us: d, them: o }; }
    if (k === 'or') { const o = near2(m.enemyGarrisons, d); return { us: d, them: o }; }
    if (k === 'er') { const o = near2(m.ownGarrisons, d); return { us: o, them: d }; }
    if (k === 'eg') { const o = near2(m.ownRallies, d); return { us: o, them: d }; }
    return null;
  }
  function armSum(L) {
    const r = { atk: 0, def: 0, hp: 0, oth: 0 };
    ((L && L.arm) || []).forEach((x) => (x[1] || []).forEach((b) => { const n = b[1] || ''; const k = /Attack/.test(n) ? 'atk' : /Defense/.test(n) ? 'def' : /Health/.test(n) ? 'hp' : 'oth'; r[k] += b[2]; }));
    return r;
  }
  function cmpVals(d) {
    const L = d && d.L, i = (L && L.info) || {}, a = armSum(L);
    const sum = (v) => (v || []).reduce((x, y) => x + (Number(y) || 0), 0);
    return { cTroops: d ? d.troops : null, cLv: L ? sum(i.lv) : null, cStars: L ? sum(i.st) : null, cAw: L ? (i.aw || []).filter(Boolean).length : null,
      cSk: L ? sum((i.sk || []).join('').split('')) : null, cAtk: L ? a.atk : null, cDef: L ? a.def : null, cHp: L ? a.hp : null, cOther: L ? a.oth : null };
  }
  function cmpHtml(pair, X) {
    if (!pair || !pair.us || !pair.them || !pair.us.L || !pair.them.L) return '';
    const A = cmpVals(pair.us), B = cmpVals(pair.them);
    const f = (k, v) => v == null ? '–' : k === 'cTroops' ? short(v) : /^c(Atk|Def|Hp|Other)$/.test(k) ? v.toLocaleString(loc(), { maximumFractionDigits: 1 }) + '%' : String(v);
    const rows = ['cTroops', 'cLv', 'cStars', 'cAw', 'cSk', 'cAtk', 'cDef', 'cHp', 'cOther'].filter((k) => A[k] != null && B[k] != null && (A[k] || B[k])).map((k) => {
      const d = A[k] - B[k], col = Math.abs(d) < 1e-9 ? 'text-slate-400' : d > 0 ? 'text-emerald-300' : 'text-red-300';
      const ds = Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '−') + f(k, Math.abs(d)).replace(/^-/, '');
      return `<tr class="border-t border-ink-800"><td class="py-0.5 pr-2 text-slate-400">${X[k]}</td><td class="py-0.5 px-1 text-right text-slate-100 tabular-nums">${f(k, A[k])}</td><td class="py-0.5 px-1 text-right text-red-100 tabular-nums">${f(k, B[k])}</td><td class="py-0.5 pl-1 text-right font-bold tabular-nums ${col}">${ds}</td></tr>`; }).join('');
    return `<div class="mt-2 rounded-lg bg-ink-900/70 border border-ink-700 px-2 py-1.5"><div class="text-[10px] font-bold uppercase tracking-wider text-gold-300">⚖️ ${X.cmp}</div>
      <table class="w-full text-[11px] mt-1"><thead><tr class="text-[10px] text-slate-500"><th></th><th class="text-right px-1 font-semibold text-emerald-200" translate="no">${X.us} · ${esc(pair.us.L.name)}</th><th class="text-right px-1 font-semibold text-red-200" translate="no">${X.them} · ${esc(pair.them.L.name)}</th><th class="text-right pl-1">${X.diff}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  // Erfolg aus unserer Sicht: true = grün, false = rot, null = grau
  function evOk(e) {
    const m = match(), d = e.d;
    if (e.k === 'og') return d.held;
    if (e.k === 'or') return d.enemyLeft === 0 ? true : (d.enemyLeft > 0 ? false : null);
    if (e.k === 'er') { const g = (m.ownGarrisons || []).find((x) => x.b === d.b && Math.abs(x.min - d.min) <= 2); return g ? g.held : null; }
    if (e.k === 'eg') return (d.kpOurs || 0) >= (d.kpTheirs || 0);
    return null;
  }
  const okCol = (ok) => ok === true ? '#34d399' : ok === false ? '#f87171' : '#94a3b8';
  // Heatmap aus Einzelpunkten: Filter Spieler + Zeit + Art, dann zusammenfassen
  function heatPoints() {
    const m = match(); if (!m) return [];
    if (heatMode === 'gar') {
      let gp = (m.gp || []).filter((x) => x[2] >= tFrom && x[2] <= tTo).map((x) => [x[0], x[1], x[3] === 2 || x[5] > swThr ? 2 : 3, x[2], x[4]]);
      if (heatP.startsWith('en:')) gp = gp.filter((p) => p[4] === heatP.slice(3));
      return gp;
    }
    if (heatMode === 'swarm') {
      let sw = (m.sw || []).filter((x) => x[3] && x[3] <= swThr && x[1] >= tFrom && x[1] <= tTo).map((x) => [x[6], x[7], 3, x[1], x[0] === 1 ? x[4] : '', x[0]]);
      if (heatP.startsWith('en:')) sw = sw.filter((p) => p[4] === heatP.slice(3));
      else if (heatP) sw = sw.filter((p) => p[5] === 0 && heatP === 'me:' + m.me);
      return sw;
    }
    const pts = m.pts || [];
    let list = pts.filter((p) => p[3] >= tFrom && p[3] <= tTo && p[2] !== 1 && (heatMode === 'all' || p[2] === 2));
    if (heatP) {
      if (heatP === 'me:' + m.me) { /* alle Punkte des Bericht-Besitzers */ }
      else if (heatP.startsWith('en:')) { const n = heatP.slice(3); list = list.filter((p) => p[4] === n); }
      else if (heatP.startsWith('own:')) { const n = heatP.slice(4); list = [];
        [...(m.ownGarrisons || []).map((g) => [g, 1]), ...(m.ownRallies || []).map((g) => [g, 2])].forEach(([g, k]) => {
          if (g.pos && g.min >= tFrom && g.min <= tTo && k === 2 && (g.members.some((x) => x[0] === n) || (g.L && g.L.name === n))) list.push([g.pos[0], g.pos[1], k, g.min, (g.enemy || [])[0] || '']); }); }
    }
    return list;
  }
  function heatList() {
    if (heatMode === 'off') return [];
    const C = [];
    heatPoints().forEach((p) => { let best = null, bd = 1e9; C.forEach((c) => { const d = Math.hypot(c.sx / c.n - p[0], c.sy / c.n - p[1]); if (d < bd) { bd = d; best = c; } });
      if (!best || bd > 28) { best = { sx: 0, sy: 0, n: 0, k: [0, 0, 0, 0], m: [p[3], p[3]], en: {} }; C.push(best); }
      best.sx += p[0]; best.sy += p[1]; best.n++; best.k[p[2]]++; best.m = [Math.min(best.m[0], Math.floor(p[3])), Math.max(best.m[1], Math.ceil(p[3]))]; if (p[4]) best.en[p[4]] = (best.en[p[4]] || 0) + 1; });
    return C.map((c, i) => ({ i, w: c.n, c: { x: c.sx / c.n, y: c.sy / c.n, n: c.n, k: c.k, m: c.m, en: Object.entries(c.en).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]) } })).sort((a, b) => b.w - a.w);
  }
  let heatCache = [];

  const match = () => (stats && stats[0]) || null;
  const bById = (id) => BLD.find((b) => b.id === id);
  const normN = (s) => String(s || '').normalize('NFKD').replace(/[Łł]/g, 'l').replace(/[Øø]/g, 'o').toLowerCase().replace(/[^a-z0-9]/g, '');
  function reportOf(p) {   // gehört der Spieler zu den Berichten? (ID oder Name)
    const m = match(); if (!m || !p) return null;
    const a = normN(p.name), b = normN(m.me);
    return (p.gid && String(p.gid) === String(m.mePid)) || (a && b && (a === b || (a.length >= 3 && b.includes(a)))) ? m : null;
  }
  function tpCheck(p) {
    if (!p.tp) return null;
    const m = reportOf(p); if (!m || !m.castle || m.castle.length < 2) return { nodata: true };
    const g = i2g(p.tp), a = m.castle[1];               // castle[0] = Start in der Basis, castle[1] = erster TP
    const d = Math.round(Math.hypot(a[1] - g[0], a[2] - g[1]));
    return { d, ok: d <= 20, act: [a[1], a[2]], min: a[0], path: m.castle };
  }
  const nearBld = (pt) => { let best = null, bd = 1e9; BLD.forEach((b) => { const d = Math.hypot(b.x - pt[0], b.y - 22 - pt[1]); if (d < bd) { bd = d; best = b; } }); return bd < 90 ? best : null; };
  function bldEvents(bid) {
    const m = match(); if (!m) return [];
    const ev = [];
    (m.ownGarrisons || []).forEach((d) => d.b === bid && ev.push({ k: 'og', d }));
    (m.ownRallies || []).forEach((d) => d.b === bid && ev.push({ k: 'or', d }));
    (m.enemyRallies || []).forEach((d) => d.b === bid && ev.push({ k: 'er', d }));
    (m.enemyGarrisons || []).forEach((d) => d.b === bid && ev.push({ k: 'eg', d }));
    return ev.sort((a, b) => a.d.min - b.d.min);
  }
  // ---- 75 Entry-TP-Reihenfolge (Leitung trägt ein)
  const ETPC = { r: '#e06666', b: '#6d9eeb' };
  // Farbe eines Platzes: r/b = rote/blaue Seite, A–J = Teamfarbe
  const slotCol = (c) => (c === 'r' ? ETPC.r : c === 'b' ? ETPC.b : c && LETTERS.includes(c) ? teamCol(c) : '#94a3b8');
  function etpHtml(X) {
    const dis = !isLead, E = st.etp;
    const colOpts = [['', '—'], ['r', X.red], ['b', X.blue]].concat(LETTERS.slice(0, st.teams).split('').map((L) => [L, 'Team ' + L]));
    const card = (x, key, num) => `<div class="flex flex-col items-center gap-1 min-w-0">
        ${dis ? `<div class="w-full rounded-md bg-slate-100 text-ink-950 text-center text-[11px] font-bold px-1 py-1.5 truncate shadow" translate="no">${esc(x.p || (key.startsWith('g') && num === 28 ? 'N/A' : '—'))}</div>`
          : `<input list="aooPl" data-aoo-etpn="${key}" value="${esc(x.p)}" placeholder="—" class="w-full rounded-md bg-slate-100 text-ink-950 text-center text-[11px] font-bold px-1 py-1.5 shadow focus:outline-none focus:ring-2 focus:ring-gold-400">`}
        ${dis ? `<div class="px-3 rounded text-white text-xs font-extrabold" style="background:${slotCol(x.c)}">${num}</div>`
          : `<select data-aoo-etpc="${key}" class="w-full min-w-0 appearance-none text-center rounded text-white text-[10.5px] font-extrabold px-0.5 py-0.5 border-0 truncate" style="background:${slotCol(x.c)}">${colOpts.map(([v, l]) => `<option value="${v}" ${v === x.c ? 'selected' : ''} style="background:#0b0d12">${num}${v ? ' ' + esc(v === 'r' || v === 'b' ? l : v) : ''}</option>`).join('')}</select>`}</div>`;
    return `<div class="mt-3 rounded-xl p-2 sm:p-3" style="background:#d2b183">
      <div class="inline-block rounded-lg px-4 py-1.5 text-white font-extrabold text-sm shadow" style="background:#e69138">🚀 ${X.etpTitle}</div>
      ${dis ? '' : `<datalist id="aooPl">${st.players.map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist>`}
      <div class="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2">
        <div class="col-start-4">${card(E.f[0], 'f0', 1)}</div>
        <div class="col-start-3 row-start-2">${card(E.f[1], 'f1', 2)}</div><div class="col-start-5 row-start-2">${card(E.f[2], 'f2', 3)}</div></div>
      ${[0, 1, 2, 3].map((r) => `<div class="mt-2 pt-2 ${r ? 'border-t-2 border-dashed border-ink-950/70' : ''} grid grid-cols-7 gap-1.5 sm:gap-2">${E.g.slice(r * 7, r * 7 + 7).map((x, i) => card(x, 'g' + (r * 7 + i), r * 7 + i + 1)).join('')}</div>`).join('')}
      <div class="mt-2 text-[10px] text-ink-950/70">${X.etpInfo}</div></div>`;
  }
  // ---- 77 Obelisk-TP
  const parseClock = (v) => { v = String(v || '').trim().toLowerCase(); if (!v || /^(jetzt|now|sofort|0)$/.test(v)) return 0; const m = /^(\d{1,2})(?::(\d{1,2}))?$/.exec(v); return m ? Math.max(0, 60 - (Number(m[1]) + (Number(m[2] || 0) / 60))) : 0; };
  const playerByName = (n) => { const a = normN(n); return a ? st.players.find((p) => normN(p.name) === a) || st.players.find((p) => { const b = normN(p.name); return b.length >= 3 && (a.includes(b) || b.includes(a)); }) : null; };
  function otpCheck(b, s1) {   // ok | early | bad | null (keine Berichte)
    if (!s1 || !s1.p) return null;
    if (s1.ok) return 'ok';
    const p = playerByName(s1.p), m = p ? reportOf(p) : null;
    if (!m || !m.castle || m.castle.length < 2) return null;
    const g = BPOS[b.id] || i2g([b.x, b.y - 22]), plan = parseClock(s1.t);
    const hit = m.castle.slice(1).find((c) => Math.hypot(c[1] - g[0], c[2] - g[1]) <= 32);
    if (!hit) return 'bad';
    return hit[0] < plan - 1.5 ? 'early' : 'ok';
  }
  function otpState(bid) { const b = bById(bid), L = (st && st.otp[bid]) || []; const r = L.map((x) => otpCheck(b, x)).filter(Boolean); return !r.length ? null : r.every((x) => x === 'ok') ? 'ok' : 'bad'; }
  let otpEdit = false, otpMode = LS.get('aoo_otpmode', 'team') === 'chk' ? 'chk' : 'team', otpDrag = null;
  function otpHtml(b, X, t) {
    const L = st.otp[b.id] || [], dis = !isLead, W = 340, cx = W / 2, cy = W / 2;
    const pos = (i) => { const x = L[i]; if (x && Number.isFinite(x.x) && Number.isFinite(x.y)) return [x.x, x.y];
      const inner = i < 5, k = inner ? i : i - 5, n = inner ? Math.min(5, L.length) : Math.max(1, L.length - 5), r = inner ? 82 : 146, a = -Math.PI / 2 + k / n * Math.PI * 2 + (inner ? 0 : Math.PI / Math.max(5, n)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const SC = { ok: '#34d399', early: '#f87171', bad: '#f87171' }, chk = otpMode === 'chk';
    const svg = `<svg data-aoo-otpsvg="${b.id}" viewBox="0 0 ${W} ${W}" class="w-full max-w-sm mx-auto ${otpEdit ? 'touch-none' : ''}"><circle cx="${cx}" cy="${cy}" r="${L.length > 5 ? 168 : 112}" fill="#eef2f7" fill-opacity=".07"/>
      <circle cx="${cx}" cy="${cy}" r="26" fill="#f59e0b"/><text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="26">🗼</text>
      ${L.map((x, i) => { const [px, py] = pos(i), p = playerByName(x.p), ck = otpCheck(b, x), tcol = p && p.team ? teamCol(p.team) : '#94a3b8', col = chk ? (ck ? SC[ck] : '#64748b') : tcol;
        return `<g data-aoo-otpslot="${b.id}:${i}" transform="translate(${px.toFixed(1)},${py.toFixed(1)})" style="${otpEdit ? 'cursor:grab' : ''}"><circle r="30" fill="${col}" fill-opacity="${chk ? .45 : .3}" stroke="${!chk && ck ? SC[ck] : '#000'}" stroke-width="${!chk && ck ? 5 : 2}" ${ck || chk ? '' : 'stroke-dasharray="4 3"'}/>
          <rect x="-12" y="-40" width="24" height="16" rx="4" fill="${col}"/><text y="-28" text-anchor="middle" font-size="11" font-weight="800" fill="#0b0d12">${i + 1}</text>
          <text y="3" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${esc((x.p || '—').slice(0, 11))}</text>
          ${x.t ? `<text y="17" text-anchor="middle" font-size="10" font-weight="700" fill="#fde68a" stroke="#000" stroke-width="3" paint-order="stroke">${esc(x.t)}</text>` : ''}</g>`; }).join('')}</svg>`;
    const tools = `<div class="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
      <div class="flex gap-0.5 p-0.5 rounded-md bg-ink-900 border border-ink-700"><button type="button" data-aoo-otpmode="team" aria-pressed="${!chk}" class="seg-btn rounded px-2 py-0.5 font-semibold">${X.otpTeam}</button><button type="button" data-aoo-otpmode="chk" aria-pressed="${chk}" class="seg-btn rounded px-2 py-0.5 font-semibold">${X.otpChk}</button></div>
      ${dis ? '' : `<button type="button" data-aoo-otpedit class="px-2 py-0.5 rounded-md border font-semibold ${otpEdit ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-ink-600 text-slate-300'}">${otpEdit ? '✓ ' + X.otpFix : '✥ ' + X.otpMove}</button>${L.some((x) => Number.isFinite(x.x)) ? `<button type="button" data-aoo-otpreset="${b.id}" class="px-2 py-0.5 rounded-md border border-ink-600 text-slate-400">↺ ${X.otpAuto}</button>` : ''}`}</div>`;
    const dl = `<datalist id="aooPl2">${st.players.map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist>`;
    return `<div class="mt-3 rounded-xl border border-gold-500/30 bg-ink-950/60 p-2">
      <div class="text-[11px] font-bold uppercase tracking-wider text-gold-300">🗼 ${X.otpTitle}</div>
      <div class="text-[10px] text-slate-500">${X.otpInfo}</div>${svg}${tools}
      <div class="mt-1 space-y-1">${L.map((x, i) => { const ck = otpCheck(b, x);
        return `<div class="flex flex-wrap items-center gap-1.5 text-xs"><b class="w-5 text-right tabular-nums">${i + 1}</b>
          ${dis ? `<span class="flex-1 text-slate-100" translate="no">${esc(x.p || '—')}</span><span class="text-gold-200 tabular-nums">${esc(x.t || X.now)}</span>`
            : `<input list="aooPl2" data-aoo-otpp="${b.id}:${i}" value="${esc(x.p || '')}" placeholder="${X.name}" class="flex-1 min-w-[7rem] rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs">
              <input data-aoo-otpt="${b.id}:${i}" value="${esc(x.t || '')}" placeholder="${X.now} / 45:30" class="w-24 rounded-md bg-ink-950 border border-ink-700 px-2 py-1 text-xs">`}
          <span class="text-[11px] font-bold ${ck === 'ok' ? 'text-emerald-300' : ck ? 'text-red-300' : 'text-slate-500'}">${ck === 'ok' ? '✓ ' + X.tpOk : ck === 'early' ? '✕ ' + X.tooEarly : ck === 'bad' ? '✕ ' + X.tpBad : X.noRepS}</span>
          ${dis ? '' : `<label class="flex items-center gap-1 text-[11px] text-slate-400"><input type="checkbox" data-aoo-otpok="${b.id}:${i}" ${x.ok ? 'checked' : ''}> ${X.markOk}</label><button type="button" data-aoo-otpdel="${b.id}:${i}" class="px-1.5 text-red-300">✕</button>`}</div>`; }).join('')}</div>
      ${dis ? '' : `${dl}<button type="button" data-aoo-otpadd="${b.id}" class="mt-2 px-3 py-1.5 rounded-lg bg-gold-500/90 text-ink-950 text-xs font-semibold">+ ${X.slot}</button>`}</div>`;
  }
  // ---- 78 Wege eines Spielers + 76 Aufgaben
  function plRoute(p) {
    const B = BASES[ourSide()], start = [B.x, B.y], steps = [];
    let tp = null;
    Object.entries(st.otp || {}).forEach(([bid, L]) => L.forEach((x, i) => { if (!tp && x.p && playerByName(x.p) === p) { const b = bById(bid); if (b) tp = { b, t: x.t, n: i + 1 }; } }));
    const ms = p.m.slice(0, p.marches).map((m, i) => Object.assign({ i }, m)).filter((m) => m.b && bById(m.b));
    ms.filter((m) => m.t === 'rally' && m.rm === 'start').forEach((m) => steps.push({ k: 1, a: start, b: bById(m.b), m }));
    const from = tp ? [tp.b.x, tp.b.y - 22] : start;
    if (tp) steps.push({ k: 2, a: start, b: tp.b, tp });
    ms.filter((m) => !(m.t === 'rally' && m.rm === 'start')).forEach((m) => steps.push({ k: 3, a: from, b: bById(m.b), m }));
    return steps;
  }
  function pathsSvg() {
    const p = selPl && findP(selPl); if (!p) return '';
    const ci = p.team ? 2 + LETTERS.indexOf(p.team) : 1, col = p.team ? teamCol(p.team) : '#fff';
    return plRoute(p).map((s) => { const bx = s.b.x, by = s.b.y - 22, [ax, ay] = s.a, d = Math.hypot(bx - ax, by - ay) || 1, ex = bx - (bx - ax) / d * 50, ey = by - (by - ay) / d * 50;
      const c = s.k === 1 ? '#f97316' : col, mi = s.k === 1 ? 0 : ci, mx = (ax + ex) / 2, my = (ay + ey) / 2;
      const lbl = s.k === 2 ? (s.tp.t || TX().now) : 'M' + (s.m.i + 1) + (s.m.t ? ' ' + T()['t_' + s.m.t] : '');
      return `<line x1="${ax}" y1="${ay}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#000" stroke-opacity=".5" stroke-width="13" stroke-linecap="round"/>
        <line x1="${ax}" y1="${ay}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${c}" stroke-width="8" stroke-linecap="round" ${s.k === 2 ? 'stroke-dasharray="26 14"' : ''} marker-end="url(#aooArr${mi})"/>
        <g transform="translate(${mx.toFixed(1)},${my.toFixed(1)})"><circle r="20" fill="${c}" stroke="#000" stroke-width="3"/><text y="8" text-anchor="middle" font-size="22" font-weight="800" fill="#0b0d12">${['', '①', '②', '③'][s.k]}</text>
        <text y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">${esc(lbl)}</text></g>`; }).join('');
  }
  function myTasks(t) {
    const p = selPl && findP(selPl); if (!p) return '';
    const X = TX(), eAll = st.etp.f.map((e, i) => ['f', i, e]).concat(st.etp.g.map((e, i) => ['g', i, e])), eH = eAll.find(([, , e]) => e.p && playerByName(e.p) === p);
    let tp = null; Object.entries(st.otp || {}).forEach(([bid, L]) => L.forEach((x, i) => { if (!tp && x.p && playerByName(x.p) === p) tp = { b: bById(bid), x, n: i + 1 }; }));
    return `<div class="panel rounded-2xl p-3 sm:p-4 mb-3"><div class="font-display text-lg text-gold-300">📋 ${X.tasksOf} <span translate="no">${esc(p.name)}</span> ${p.team ? `<span class="text-sm" style="color:${teamCol(p.team)}">Team ${p.team}</span>` : ''}${p.mid ? ` <span class="text-sm" style="color:${MID_COL}">+ ${t.midT}</span>` : ''}</div>
      <div class="mt-1 flex flex-wrap gap-2 text-xs">${eH ? `<span class="px-2 py-1 rounded-lg text-white font-bold" style="background:${slotCol(eH[2].c)}">🚀 ${X.etpShort} ${eH[0] === 'f' ? X.front + ' ' : ''}#${eH[1] + 1}</span>` : ''}
        ${tp && tp.b ? `<span class="px-2 py-1 rounded-lg bg-ink-900 border border-gold-500/40 text-gold-200">🗼 ${esc(bName(tp.b, t))} · #${tp.n} · ${esc(tp.x.t || X.now)}</span>` : ''}</div>
      <div class="mt-2 space-y-1.5">${p.m.slice(0, p.marches).map((m, i) => `<div class="rounded-lg bg-ink-950/70 border border-ink-700 px-2 py-1.5">
        <div class="text-sm"><b class="text-slate-400">M${i + 1}</b> · <b class="text-white">${t['t_' + m.t]}</b>${m.b && bById(m.b) ? ` → ${esc(bName(bById(m.b), t))}` : ''}${m.t === 'rally' ? ` <span class="text-[11px] text-orange-300">(${m.rm === 'start' ? t.rmStart : t.rmAlways})</span>` : ''}</div>
        ${m.n ? `<div class="mt-0.5 text-xs text-slate-300 whitespace-pre-wrap">${esc(m.n)}</div>` : ''}</div>`).join('')}</div></div>`;
  }
  function bldCount(bid) {   // laut Berichten: eingenommen (eigene Rally gewonnen) / verloren (eigene Garnison gefallen) / gehalten
    const m = match(); if (!m) return { cap: 0, lost: 0, held: 0 };
    return { cap: (m.ownRallies || []).filter((r) => r.b === bid && r.enemyLeft === 0).length, lost: (m.ownGarrisons || []).filter((g) => g.b === bid && g.held === false).length, held: (m.ownGarrisons || []).filter((g) => g.b === bid && g.held === true).length };
  }
  function swCard(g2, X) {   // Swarm-Welle groß: Gesamt-Truppen + alle Märsche
    const b = bById(g2.bid), tot = g2.list.reduce((a, y) => a + y[3], 0);
    return `<div class="rounded-xl bg-ink-950/70 border border-gold-500/40 p-3">
      <div class="flex flex-wrap items-baseline justify-between gap-2"><div class="text-sm font-bold text-gold-300">🐝 ${g2.side ? X.swEn : X.swOwn}${b ? ' · ' + esc(bName(b, T())) : ''}</div><div class="text-xs text-slate-400">${X.min} ${Math.floor(g2.a)}${Math.ceil(g2.b) > Math.floor(g2.a) ? '–' + Math.ceil(g2.b) : ''}</div></div>
      <div class="mt-2 grid grid-cols-2 gap-2 text-center"><div class="rounded-lg bg-ink-900 p-2"><div class="font-display text-xl text-white">${short(tot)}</div><div class="text-[10px] text-slate-400">${X.swTot}</div></div><div class="rounded-lg bg-ink-900 p-2"><div class="font-display text-xl text-white">${g2.list.length}</div><div class="text-[10px] text-slate-400">${X.marchesN('').trim()}</div></div></div>
      <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1">${g2.list.map((y) => `<div class="rounded-lg bg-ink-900/80 px-2 py-1 text-xs flex justify-between gap-2"><span translate="no"><b class="${g2.side ? 'text-red-200' : 'text-emerald-200'}">${esc(y[4])}</b> <span class="text-slate-400">${esc(y[5])}</span></span><b class="tabular-nums text-slate-100">${short(y[3])}</b></div>`).join('')}</div></div>`;
  }
  function swarmAt(bid) {   // Swarm-Märsche an einem Gebäude, in 3-Minuten-Wellen gruppiert
    const m = match(); if (!m) return [];
    const L = (m.sw || []).filter((x) => x[2] === bid && x[3] && x[3] <= swThr).sort((a, b) => a[1] - b[1]), G = [];
    L.forEach((x) => { const g = G.find((y) => y.side === x[0] && x[1] - y.b <= 3); if (g) { g.list.push(x); g.b = x[1]; } else G.push({ side: x[0], a: x[1], b: x[1], list: [x] }); });
    return G;
  }
  const EVI = { og: ['🛡️', '#60a5fa'], or: ['⚔️', '#f5c542'], er: ['🎯', '#f87171'], eg: ['🏰', '#c084fc'] };
  const mem = (list) => list.map((x) => `<span class="text-slate-200" translate="no">${esc(x[0])}</span> <span class="text-slate-500">(${esc(x[1])}${x[2] ? ' + ' + esc(x[2]) : ''})</span>`).join(' · ');
  function evHtml(e, t, X, key) {
    const d = e.d, [ic] = EVI[e.k], ok = evOk(e), col = okCol(ok);
    const res = ok === true ? `<b class="text-emerald-300">✓ ${e.k === 'og' ? X.held : X.win}</b>` : ok === false ? `<b class="text-red-300">✕ ${e.k === 'og' ? X.lost : X.fail}</b>` : `<span class="text-slate-400">${X.unk}</span>`;
    const title = { og: X.og, or: X.or, er: X.er, eg: X.eg }[e.k];
    return `<div class="rounded-lg bg-ink-950/70 border-l-4 px-2 py-1.5" style="border-color:${col}">
      <div class="flex flex-wrap items-baseline justify-between gap-1"><div class="text-xs text-slate-200">${ic} <b class="tabular-nums">${esc(d.t)}</b> <span class="text-slate-500">(${X.min} ${d.min})</span> · ${title}</div><div class="text-xs">${res}</div></div>
      ${(() => { const pr = pairOf(e.k, d), en = e.k === 'er' || e.k === 'eg', opp = pr && (en ? pr.us : pr.them);
        return `<div class="text-[11px] text-slate-400">${X.size} <b class="text-white">${short(d.troops)}</b>${!en && opp && opp.L ? ` · ${X.vs} <span class="text-red-200" translate="no">${esc(opp.L.name)}</span>` : ''}${en && opp && opp.L ? ` · ${X.vs} <span class="text-emerald-200" translate="no">${esc(opp.L.name)}</span>` : ''}</div>
      ${duo(pr, d, X)}
      ${fillersHtml(key || (e.k + d.t), d, X, en)}`; })()}
    </div>`;
  }

  const lineY = (L, x) => L.y + L.k * (x - L.x);
  function clip(poly, L, keepBelow) {
    const out = []; const ins = (p) => (keepBelow ? p[1] >= lineY(L, p[0]) : p[1] <= lineY(L, p[0]));
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ia = ins(a), ib = ins(b);
      if (ia) out.push(a);
      if (ia !== ib) { const fa = a[1] - lineY(L, a[0]), fb = b[1] - lineY(L, b[0]); const u = fa / (fa - fb); out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]); }
    }
    return out;
  }
  const is3 = () => false;
  const LNS = () => (is3() ? LINES3 : LINES);
  const laneMap = () => (is3() ? st.zones : st.lanes);
  const laneNo = (b) => 1 + LINES.filter((L) => b.y - 22 > lineY(L, b.x)).length;
  const bTeam = (b) => (st.bt && st.bt[b.id]) || (laneNo(b) === 3 ? st.mid[0] || '' : laneMap()[laneNo(b)]) || '';
  const laneLbl = (b) => TX().zone + ' ' + ZN[laneNo(b)];
  function lanePoly(n) {   // n = 1..5 (bzw. 1..3)
    const LL = LNS(), N = LL.length + 1;
    let p = [[0, 0], [MAP_W, 0], [MAP_W, MAP_H], [0, MAP_H]];
    if (n > 1) p = clip(p, LL[n - 2], true);
    if (n < N) p = clip(p, LL[n - 1], false);
    return p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
  }
  const garOf = (bid) => { const r = []; st.players.forEach((p) => { for (let i = 0; i < p.marches; i++) if ((p.m[i].t === 'garrison' || p.m[i].t === 'filler') && p.m[i].b === bid) r.push({ p, i }); }); return r; };
  function mapSvg(t) {
    const X = TX(), LM = laneMap(), NL = LNS().length + 1;
    const lanes = Array.from({ length: NL }, (_, i) => i + 1).map((n) => { const L = n === 3 && st.mid.length ? 'M' : LM[n]; return L ? `<polygon points="${lanePoly(n)}" fill="${L === 'M' ? MID_COL : teamCol(L)}" fill-opacity=".16"/>` : ''; }).join('');
    const lines = is3() ? SEG3.map(([a, b], i) => { const L = LINES3[i];
        return `<line x1="0" y1="${lineY(L, 0)}" x2="${MAP_W}" y2="${lineY(L, MAP_W)}" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-dasharray="10 14"/>
        <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-opacity=".8" stroke-width="7" stroke-dasharray="26 12" stroke-linecap="round"/>`; }).join('')
      : SEG.map(([a, b], i) => { const L = LINES[i];
        return `<line x1="0" y1="${lineY(L, 0)}" x2="${MAP_W}" y2="${lineY(L, MAP_W)}" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-dasharray="8 14"/>
        <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-dasharray="22 12" stroke-linecap="round"/>`; }).join('');
    const sideTop = ourSide() === 'top', A1 = ANUBIS.A1, A2 = ANUBIS.A2, ang = Math.atan2(A2[1] - A1[1], A2[0] - A1[0]) * 180 / Math.PI;
    const nx = -(A2[1] - A1[1]), ny = A2[0] - A1[0], nl = Math.hypot(nx, ny), P0 = [A1[0] + 0.32 * (A2[0] - A1[0]), A1[1] + 0.32 * (A2[1] - A1[1])];
    const half = (sgn, txt, col) => { const px = P0[0] + sgn * nx / nl * 46, py = P0[1] + sgn * ny / nl * 46;
      return `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" text-anchor="middle" font-size="26" font-weight="800" fill="${col}" stroke="#000" stroke-width="6" paint-order="stroke">${txt}</text>`; };
    const midLine = `<line x1="${A1[0]}" y1="${A1[1]}" x2="${A2[0]}" y2="${A2[1]}" stroke="#f5c542" stroke-opacity=".85" stroke-width="6" stroke-dasharray="30 14" stroke-linecap="round"/>
      ${half(-1, sideTop ? '▲ ' + X.halfOwn : '▲ ' + X.halfEn, sideTop ? '#6ee7b7' : '#fca5a5')}${half(1, sideTop ? '▼ ' + X.halfEn : '▼ ' + X.halfOwn, sideTop ? '#fca5a5' : '#6ee7b7')}
      ${Object.entries(ANUBIS).map(([k, [x, y]]) => `<g transform="translate(${x},${y})"><circle r="40" fill="#0b0d12" fill-opacity=".85" stroke="#f5c542" stroke-width="5"/><text y="-2" text-anchor="middle" font-size="34">🐺</text><text y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#f5c542">${k}</text></g>`).join('')}`;
    const labels = LANE_LBL.map(([x, y], i) => { const z = i + 1, mid = z === 3, L = mid ? '' : LM[z];
      const txt = mid ? (st.mid.length ? X.midZ + ' · ' + st.mid.join('+') : X.midZ) : L ? 'Team ' + L : ZN[z], c = mid ? (st.mid.length ? MID_COL : '#1f2937') : L ? teamCol(L) : '#1f2937', w = Math.max(76, txt.length * 19 + 24), dark = mid ? st.mid.length : L;
      return `<g transform="translate(${x},${y})"><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="14" fill="${c}" fill-opacity="${dark ? .95 : .8}" stroke="#000" stroke-opacity=".3"/>
        <text x="0" y="11" text-anchor="middle" font-size="30" font-weight="800" fill="${dark ? '#0b0d12' : '#fff'}">${esc(txt)}</text></g>`; }).join('');
    heatCache = heatList();
    const side = ourSide();
    const bases = Object.entries(BASES).map(([k, B]) => { const ours = k === side, col = ours ? '#34d399' : '#f87171', on = selBase === k;
      return `<g data-aoo-base="${k}" style="cursor:pointer"><circle cx="${B.x}" cy="${B.y}" r="${B.r}" fill="${col}" fill-opacity="${on ? .28 : .14}" stroke="${col}" stroke-width="${on ? 9 : 6}" stroke-dasharray="22 12"/>
        <text x="${B.x}" y="${B.y + 12}" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke">${ours ? '🏠 ' + X.ours : '⚠️ ' + X.theirs}</text></g>`; }).join('');
    const lbl = [];
    const heat = heatCache.map(({ c, i, w }) => { const [x, y] = g2i([c.x, c.y]); const r = 9 + Math.sqrt(w) * 3, col = heatMode === 'rally' ? '#f87171' : heatMode === 'swarm' ? '#f5c542' : heatMode === 'gar' ? (c.k[2] >= c.k[3] ? '#f87171' : '#f5c542') : '#fb923c';
      const showL = w >= 2 && !lbl.some(([a, b]) => Math.hypot(a - x, b - y) < 72); if (showL) lbl.push([x, y]);
      return `<g data-aoo-c="${i}" style="cursor:pointer"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" fill-opacity="${selC === i ? .75 : .45}" stroke="${col}" stroke-width="${selC === i ? 6 : 2.5}"/>
        ${showL ? `<text x="${x.toFixed(1)}" y="${(y + 8).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" stroke="#000" stroke-width="5" paint-order="stroke">${w}</text>` : ''}</g>`; }).join('');
    const tps = false ? st.players.filter((p) => p.tp).map((p) => { const [x, y] = p.tp, col = p.team ? teamCol(p.team) : '#e5e7eb', ck = tpCheck(p);
      let extra = '';
      if (ck && ck.act) { const [ax, ay] = g2i(ck.act); extra = `<line x1="${x}" y1="${y}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="${ck.ok ? '#34d399' : '#f87171'}" stroke-width="5" stroke-dasharray="12 8"/>
        <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="16" fill="${ck.ok ? '#34d399' : '#f87171'}" stroke="#000" stroke-width="3"/>`; }
      return `${extra}<g transform="translate(${x},${y})"><path d="M0 0 L-16 -34 A20 20 0 1 1 16 -34 Z" fill="${col}" stroke="#000" stroke-width="3"/>
        <text x="0" y="-62" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">${esc(p.name)}</text></g>`; }).join('') : '';
    const blds = BLD.map((b) => { const g = garOf(b.id).length, L = bTeam(b), own = st.bt && st.bt[b.id], c = own ? teamCol(own) : laneNo(b) === 3 && st.mid.length ? MID_COL : L ? teamCol(L) : '#f5c542', on = selB === b.id;
      const oc2 = b.k === 'ob' ? otpState(b.id) : null;
      const ev = bldEvents(b.id), cnt = (k) => ev.filter((e) => e.k === k).length;
      const oc = cnt('og') + cnt('or'), en = cnt('er') + cnt('eg');
      const badge = ev.length ? `<g transform="translate(${b.x},${b.y + 34})"><rect x="-58" y="-20" width="116" height="34" rx="12" fill="#0b0d12" fill-opacity=".85" stroke="#f5c542" stroke-opacity=".5"/>
        <text x="0" y="6" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">${oc ? '🛡️' + oc : ''}${oc && en ? ' ' : ''}${en ? '🎯' + en : ''}</text></g>` : '';
      return `<g data-aoo-b="${b.id}" class="aoo-bld" style="cursor:pointer">
        ${oc2 ? `<circle cx="${b.x}" cy="${b.y - 22}" r="62" fill="none" stroke="${oc2 === 'ok' ? '#34d399' : '#f87171'}" stroke-width="10" stroke-opacity=".75" filter="url(#aooGlow)"/>` : ''}
        <circle cx="${b.x}" cy="${b.y - 22}" r="${on ? 52 : 44}" fill="${c}" fill-opacity="${on ? .35 : .12}" stroke="${c}" stroke-width="${on ? 6 : 4}" stroke-opacity=".9"/>
        ${own ? `<g transform="translate(${b.x - 40},${b.y - 64})"><rect x="-22" y="-22" width="44" height="44" rx="10" fill="${c}" stroke="#0b0d12" stroke-width="3"/><text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="#0b0d12">${own}</text></g>` : ''}
        ${g ? `<g transform="translate(${b.x + 38},${b.y - 62})"><circle r="22" fill="#f5c542" stroke="#0b0d12" stroke-width="3"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#0b0d12">${g}</text></g>` : ''}
        ${badge}
      </g>`; }).join('');
    return `<svg data-aoo-svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="block w-full h-auto select-none ${tpPlayer ? 'cursor-crosshair' : ''}" xmlns="http://www.w3.org/2000/svg">
      <image href="${MAP_URL}" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/><defs><filter id="aooGlow"><feGaussianBlur stdDeviation="6"/></filter>${['#f97316', '#fff', ...TEAM_COL].map((c, i) => `<marker id="aooArr${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join('')}</defs>
      ${lanes}${lines}${midLine}${bases}${heat}${pRss ? rssLayer({ faint: true }) : ''}${blds}${labels}${tps}${pRoutes ? ARR_DEF + routeLayer(gRoutes()) : ''}${pathsSvg()}</svg>`;
  }
  function bldPanel(t) {
    const X = TX();
    if (selBase) {
      const ours = selBase === ourSide();
      return `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl ${ours ? 'text-emerald-300' : 'text-red-300'}">${ours ? '🏠' : '⚠️'} ${selBase === 'top' ? X.baseTop : X.baseBot}</div>
          <div class="text-xs text-slate-400">${ours ? X.ours : X.theirs}${!(st && st.side) && autoSide() ? ' · ' + X.auto : ''}</div></div>
          <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
        ${ours ? etpHtml(X) : ''}`;
    }
    if (selC != null && heatCache.find((h) => h.i === selC)) {
      const c = heatCache.find((h) => h.i === selC).c; const nbI = (() => { const [x, y] = g2i([c.x, c.y]); return nearBld([x, y]); })(), nb = nbI;
      return `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">🔥 ${X.cluster}</div>
          <div class="text-xs text-slate-400">${nb ? X.near + ' ' + esc(bName(nb, t)) : X.field}</div></div>
          <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
        <div class="mt-3 grid grid-cols-3 gap-1.5 text-center">
          <div class="rounded-lg bg-ink-950/70 p-2"><div class="font-display text-xl text-white">${c.n}</div><div class="text-[10px] text-slate-400">${X.fights}</div></div>
          <div class="rounded-lg bg-ink-950/70 p-2"><div class="font-display text-xl text-red-300">${c.k[2]}</div><div class="text-[10px] text-slate-400">${X.hRally}</div></div>
          <div class="rounded-lg bg-ink-950/70 p-2"><div class="font-display text-xl text-gold-300">${c.k[3]}</div><div class="text-[10px] text-slate-400">🐝 ${X.hSwarm}</div></div></div>
        ${heatMode === 'gar' ? `<div class="mt-1 text-[11px] text-slate-400">🛡️ ${X.garInfo}</div>` : ''}
        <div class="mt-2 text-xs text-slate-300">⏱️ ${X.min} ${c.m[0]}–${c.m[1]}</div>
        <div class="mt-1 text-xs text-slate-400">${X.vs}: <span class="text-red-200" translate="no">${esc(c.en.join(', '))}</span></div>`;
    }
    const b = BLD.find((x) => x.id === selB);
    if (!b) {
      const obs = BLD.filter((x) => x.k === 'ob' && (st.otp[x.id] || []).length);
      return `<div class="text-xs text-slate-400">${t.mapHint}</div>
        ${obs.length ? `<div class="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">🗼 ${X.otpTitle}</div><div class="mt-1 flex flex-wrap gap-1.5">${obs.map((x) => { const sx = otpState(x.id);
          return `<button type="button" data-aoo-b="${x.id}" class="px-2 py-1 rounded-lg text-xs border ${sx === 'ok' ? 'border-emerald-400/60 text-emerald-300' : sx === 'bad' ? 'border-red-400/60 text-red-300' : 'border-ink-600 text-slate-300'}">${esc(bName(x, t))} · ${(st.otp[x.id] || []).length}</button>`; }).join('')}</div>` : ''}`;
    }
    const L = bTeam(b), gar = garOf(b.id), dis = !isLead;
    const trSum = (p) => TROOPS.reduce((a, [k]) => a + (p.tr[k] || 0), 0);
    let h = `<div class="flex items-start justify-between gap-2"><div><div class="font-display text-xl text-gold-300">${esc(bName(b, t))}</div>
      <div class="text-xs text-slate-400">${laneLbl(b)}${L ? ` · <b style="color:${teamCol(L)}">Team ${L}</b>` : ''}</div></div>
      <button type="button" data-aoo-bclose class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">✕</button></div>
      ${b.k === 'ob' ? otpHtml(b, X, t) : ''}
      <label class="mt-2 flex items-center gap-2 text-xs text-slate-300">🚩 ${X.bteam}: ${sel(`data-aoo-bt="${b.id}"`, [['', X.bteamAuto + (laneMap()[laneNo(b)] ? ' (' + laneMap()[laneNo(b)] + ')' : '')]].concat(LETTERS.slice(0, st.teams).split('').map((x) => [x, 'Team ' + x])), (st.bt && st.bt[b.id]) || '', dis)}</label>
      <div class="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">🛡️ ${t.garrison} (${gar.length})</div>
      <div class="mt-1 space-y-1">${gar.length ? gar.map(({ p, i }) => `<div class="flex items-center gap-2 rounded-lg bg-ink-950/70 border border-ink-700 px-2 py-1.5 text-sm">
          ${p.team ? `<span class="text-[10px] font-bold px-1 rounded text-ink-950" style="background:${teamCol(p.team)}">${p.team}</span>` : ''}
          <span class="text-slate-100 truncate" translate="no">${esc(p.name)}</span><span class="text-[11px] text-slate-500">M${i + 1} · ${t['t_' + p.m[i].t]}</span>
          <span class="ml-auto text-[11px] text-slate-400 tabular-nums">${short(trSum(p))}</span>
          ${isLead ? `<button type="button" data-aoo-gdel="${p.k}:${i}" class="px-1.5 rounded text-red-300 hover:bg-red-600 hover:text-white text-xs">✕</button>` : ''}
        </div>`).join('') : `<div class="text-xs text-slate-500">${t.noGar}</div>`}</div>`;
    const bc = bldCount(b.id);
    h += `<div class="mt-3 flex flex-wrap gap-1.5 text-[11px]"><span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">🏳️ ${X.cap} ${bc.cap}</span><span class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 font-bold">🏴 ${X.lostB} ${bc.lost}</span><span class="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">🛡️ ${X.heldB} ${bc.held}</span></div>`;
    const swB = swarmAt(b.id);
    if (swB.length) h += `<div class="mt-4 text-[11px] font-bold uppercase tracking-wider text-gold-300">🐝 ${X.swTitle}</div><div class="mt-1 space-y-2">${swB.map((g) => swCard(Object.assign({ bid: b.id }, g), X)).join('')}</div>`;
    const evAll = bldEvents(b.id), ev = evAll.filter((e) => evF === 'all' || (evF === 'gar' ? (e.k === 'og' || e.k === 'eg') : (e.k === 'or' || e.k === 'er')));
    const fb = (k, l) => `<button type="button" data-aoo-evf="${k}" aria-pressed="${evF === k}" class="seg-btn rounded-md px-2.5 py-1 text-[11px] font-semibold">${l}</button>`;
    h += `<div class="mt-4 flex items-center justify-between gap-2"><div class="text-[11px] font-bold uppercase tracking-wider text-gold-300">📜 ${X.inMatch}</div>
      <div class="flex gap-1 p-0.5 rounded-lg bg-ink-950 border border-ink-700">${fb('all', X.fAll)}${fb('gar', X.fGar)}${fb('rally', X.fRally)}</div></div>`;
    if (ev.length) {
      h += `<div class="mt-1.5 flex flex-wrap gap-1">${ev.map((e) => { const c = okCol(evOk(e)); return `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums" style="background:${c}26;color:${c};box-shadow:inset 0 0 0 1px ${c}66">${EVI[e.k][0]} ${esc(e.d.t)}</span>`; }).join('')}</div>
        <div class="mt-2 space-y-1.5">${ev.map((e, i) => evHtml(e, t, X, b.id + ':' + i)).join('')}</div>`;
    } else h += `<div class="mt-1 text-xs text-slate-500">${X.noMatch}</div>`;
    if (!dis) {
      const lanePs = st.players.filter((p) => L && p.team === L), others = st.players.filter((p) => !(L && p.team === L));
      const optP = (p) => `<option value="${p.k}">${esc(p.name)}${p.team ? ' (' + p.team + ')' : ''}</option>`;
      h += `<form data-aoo-gadd class="mt-3 flex flex-wrap gap-1.5 items-center">
        <select name="p" required class="flex-1 min-w-[9rem] rounded-md bg-ink-950 border border-ink-700 px-2 py-1.5 text-xs">
          <option value="">${t.pickPlayer}</option>
          ${lanePs.length ? `<optgroup label="${t.inLane}">${lanePs.map(optP).join('')}</optgroup>` : ''}
          ${others.length ? `<optgroup label="${t.other}">${others.map(optP).join('')}</optgroup>` : ''}
        </select>
        <select name="m" class="rounded-md bg-ink-950 border border-ink-700 px-2 py-1.5 text-xs"></select>
        <button class="px-3 py-1.5 rounded-lg bg-gold-500/90 hover:bg-gold-400 text-ink-950 text-xs font-semibold">${t.addGar}</button>
      </form>`;
    }
    return h;
  }
  function fillMarchSelect(form) {
    const t = T(); const p = st.players.find((x) => x.k === fv(form, 'p')); const s = form.querySelector('[name="m"]');
    if (!p) { s.innerHTML = ''; return; }
    s.innerHTML = Array.from({ length: p.marches }, (_, i) => { const m = p.m[i]; const busy = m.t && !(m.t === 'garrison' && !m.b);
      const where = m.t === 'garrison' && m.b ? (BLD.find((b) => b.id === m.b) ? bName(BLD.find((b) => b.id === m.b), t) : '') : t['t_' + m.t];
      return `<option value="${i}" ${busy ? '' : ''}>${t.march} ${i + 1} – ${busy ? where : t.free}</option>`; }).join('');
    const firstFree = p.m.slice(0, p.marches).findIndex((m) => !m.t); if (firstFree >= 0) s.value = String(firstFree);
  }
  function mapHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
    const dis = !isLead, X = TX();
    const hb = (k, l) => `<button type="button" data-aoo-heat="${k}" aria-pressed="${heatMode === k}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap">${l}</button>`;
    const toolbar = `<div class="flex flex-wrap items-center gap-2">
        <button type="button" data-aoo-prss aria-pressed="${pRss}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">🌾 ${lang() === 'de' ? 'Ressourcen' : 'Resources'}</button><button type="button" data-aoo-proutes aria-pressed="${pRoutes}" class="seg-btn rounded-md px-2.5 py-1 text-xs font-semibold">🧭 ${lang() === 'de' ? 'Sammel-Routen' : 'Gather routes'} (${gRoutes().length})</button>
        <span class="text-sm text-slate-300">🔥 ${X.heat}:</span>
        <div class="flex flex-wrap gap-1 p-1 rounded-lg bg-ink-950 border border-ink-700 max-w-full">${hb('off', X.hOff)}${hb('all', X.hAll)}${hb('rally', X.hRally)}${hb('gar', '🛡️ ' + X.hGar)}${hb('swarm', '🐝 ' + X.hSwarm)}</div>
        ${heatMode === 'swarm' || heatMode === 'gar' ? `<label class="flex items-center gap-1 text-xs text-slate-300">${X.swMax} ${sel('data-aoo-swthr', [250000, 300000, 350000, 400000, 500000].map((v) => [v, '≤ ' + short(v)]), swThr, false)}</label>` : ''}
        ${(() => { const m = match(); if (!m) return ''; const own = new Set([m.me]); [...(m.ownGarrisons || []), ...(m.ownRallies || [])].forEach((g) => { g.members.forEach((x) => own.add(x[0])); if (g.L) own.add(g.L.name); });
          const opts = [['', X.pAll]].concat([...own].map((n) => [n === m.me ? 'me:' + n : 'own:' + n, '🟢 ' + n])).concat(m.enemies.map((e) => ['en:' + e.name, '🔴 ' + e.name]));
          return sel('data-aoo-heatp', opts, heatP, false, 'max-w-[11rem]'); })()}
        <label class="flex items-center gap-1 text-xs text-slate-300">👤 ${X.selPl}: ${sel('data-aoo-selpl', [['', '—']].concat(st.players.map((p) => [p.k, (p.team ? p.team + ' · ' : '') + p.name])), selPl, false, 'max-w-[10rem]')}</label>
        <label class="flex items-center gap-1 text-xs text-slate-300">${X.side}: ${sel('data-aoo-side', [['', (autoSide() ? (autoSide() === 'top' ? X.sTop : X.sBot) + ' (' + X.auto + ')' : '—')], ['top', X.sTop], ['bot', X.sBot]], (st && st.side) || '', !isLead)}</label>
      </div>
      <div class="flex flex-wrap items-center gap-2 rounded-xl bg-ink-950/60 border border-ink-700 px-3 py-2">
        <span class="text-xs text-slate-300">⏱️ ${X.time}: <b class="text-white tabular-nums" data-aoo-trange>${tFrom}–${tTo} ${X.min}</b></span>
        <input type="range" min="0" max="60" value="${tFrom}" data-aoo-tfrom aria-label="${EN() ? 'from minute' : 'von Minute'}" class="w-24 accent-amber-400">
        <input type="range" min="0" max="60" value="${tTo}" data-aoo-tto aria-label="${EN() ? 'to minute' : 'bis Minute'}" class="w-24 accent-amber-400">
        <button type="button" data-aoo-play class="px-2.5 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${playT ? X.pause : X.play}</button>
        <button type="button" data-aoo-treset class="px-2 py-1 rounded-md border border-ink-600 text-xs hover:text-gold-300">${X.reset}</button>
        <div data-aoo-zt class="w-full">${zoneTl()}</div>
      </div>
      <div class="hidden">
        ${isLead ? `<span class="text-sm text-slate-300">📍 ${X.tp}:</span>${sel('data-aoo-tpp', [['', X.tpPick]].concat(st.players.map((p) => [p.k, p.name + (p.tp ? ' ✓' : '')])), tpPlayer, false)}
          ${tpPlayer ? `<span class="text-[11px] text-amber-200">${X.tpHint}</span>${(st.players.find((p) => p.k === tpPlayer) || {}).tp ? `<button type="button" data-aoo-tpdel class="px-2 py-1 rounded-md text-xs text-red-300 border border-red-500/30">${X.tpRemove}</button>` : ''}` : ''}` : ''}
      </div>`;
    return `
      ${noTable ? `<div class="text-xs rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 px-3 py-2">${t.noTable}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-slate-300">${X.zones}:</span>
        ${[5, 4].map((n) => `<label class="flex items-center gap-1 text-xs text-slate-400"><b class="text-slate-200">${ZN[n]}</b> ${sel(`data-aoo-lane="${n}"`, teamOpts(t), st.lanes[n] || '', dis)}</label>`).join('')}
        <span class="flex items-center gap-1 text-xs rounded-md px-1.5 py-0.5 border" style="border-color:${MID_COL}66"><b style="color:${MID_COL}">${X.midZ}</b>${LETTERS.slice(0, st.teams).split('').map((L) => `<label class="flex items-center gap-0.5"><input type="checkbox" data-aoo-midt="${L}" ${st.mid.includes(L) ? 'checked' : ''} ${dis ? 'disabled' : ''}><span style="color:${teamCol(L)}">${L}</span></label>`).join('')}</span>
        ${[2, 1].map((n) => `<label class="flex items-center gap-1 text-xs text-slate-400"><b class="text-slate-200">${ZN[n]}</b> ${sel(`data-aoo-lane="${n}"`, teamOpts(t), st.lanes[n] || '', dis)}</label>`).join('')}
        <button type="button" data-aoo-full="aooMapWrap" class="ml-auto px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-xs">${t.full}</button>
        <span data-aoo-save class="text-xs text-slate-400"></span>
      </div>
      ${toolbar}
      <div id="aooMapWrap" class="aoo-fs grid grid-cols-1 gap-3">
        <div class="aoo-fs-main min-w-0"><div class="panel rounded-2xl p-1.5 overflow-hidden"><div data-aoo-map class="aoo-mapbox">${mapSvg(t)}</div></div>
          <div class="mt-2 flex justify-center"><button type="button" data-aoo-fsexit class="aoo-fs-only hidden px-3 py-1 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${t.exitFull}</button></div></div>
        <div data-aoo-mytasks>${myTasks(t)}</div>
        <aside class="aoo-fs-side panel rounded-2xl p-4 min-h-0" data-aoo-bpanel>${bldPanel(t)}</aside>
      </div>`;
  }
  // Märsche je Zone im gewählten Zeitabschnitt (eigene = Märsche des Bericht-Besitzers, Gegner = verschiedene Gegner-Märsche)
  function zoneTl() {
    const m = match(); if (!m) return '';
    const X = TX(), own = {}, en = {};
    (m.pts || []).forEach((p) => { if (p[3] < tFrom || p[3] > tTo) return; const [x, y] = g2i([p[0], p[1]]); const z = 1 + LINES.filter((L) => y > lineY(L, x)).length;
      (own[z] = own[z] || new Set()).add(p[5]); (en[z] = en[z] || new Set()).add(p[4] + '|' + p[6]); });
    return `<div class="mt-1 grid grid-cols-5 gap-1 text-center">${[5, 4, 3, 2, 1].map((z) => `<div class="rounded-lg bg-ink-900/80 border border-ink-700 px-1 py-1"><div class="text-[11px] font-bold text-slate-200">${ZN[z]}${z === 3 && st.mid.length ? ` <span style="color:${MID_COL}">(${st.mid.join('+')})</span>` : laneMap()[z] && z !== 3 ? ` <span style="color:${teamCol(laneMap()[z])}">(${laneMap()[z]})</span>` : ''}</div>
      <div class="text-[11px] tabular-nums leading-tight"><span class="text-emerald-300">🟢 ${own[z] ? own[z].size : 0}</span><br><span class="text-red-300">🔴 ${en[z] ? en[z].size : 0}</span></div></div>`).join('')}</div>
      <div class="text-[10px] text-slate-500 mt-0.5">${X.ztInfo(m.me)}</div>`;
  }
  function paintTime() {
    const r = rootEl && rootEl.querySelector('[data-aoo-trange]'); if (r) r.textContent = `${tFrom}–${tTo} ${TX().min}`;
    const a = rootEl && rootEl.querySelector('[data-aoo-tfrom]'); if (a) a.value = tFrom;
    const b = rootEl && rootEl.querySelector('[data-aoo-tto]'); if (b) b.value = tTo;
    selC = null; repaintMap();
  }
  function stopPlay() { if (playT) { clearInterval(playT); playT = null; const b = rootEl && rootEl.querySelector('[data-aoo-play]'); if (b) b.textContent = TX().play; } }
  function togglePlay() {
    if (playT) { stopPlay(); return; }
    if (tTo >= 60) tTo = tFrom;
    playT = setInterval(() => { tTo = Math.min(60, tTo + 1); paintTime(); if (tTo >= 60) stopPlay(); }, 350);
    const b = rootEl && rootEl.querySelector('[data-aoo-play]'); if (b) b.textContent = TX().pause;
  }
  function repaintMap() {
    const t = T();
    const m = rootEl.querySelector('[data-aoo-map]'); if (m) m.innerHTML = mapSvg(t);
    const p = rootEl.querySelector('[data-aoo-bpanel]'); if (p) p.innerHTML = bldPanel(t);
    const z = rootEl.querySelector('[data-aoo-zt]'); if (z) z.innerHTML = zoneTl();
  }



  // ---------- 🪖 Truppen (gehört zum Plan) ----------
  let trMin = 60;
  function troopsHtml(t) {
    if (!st) { loadState(true); return `<div class="py-12 text-center text-sm text-slate-400">${t.loadingState}</div>`; }
    if (!stats && !statsErr) loadStats();
    const de = lang() === 'de', m = match();
    const L = de ? { title: 'Truppen nach Teams', info: 'Start = Truppen aus „Spieler“. Abgezogen werden Schwerverwundete + Tote aus den Kampfberichten (ohne Heilen). Live, sobald die App die Berichte hochlädt.', upTo: 'bis Minute', start: 'Start', lost: 'verloren', left: 'übrig', noRep: 'keine Berichte', noP: 'Noch keine Spieler im Reiter „Spieler“.', u50: 'unter 50 %', u25: 'unter 25 %', ready: 'bereit für die Mitte (≥ 50 %)', noTeam: 'ohne Team', id: 'ID' }
                 : { title: 'Troops by team', info: 'Start = troops from “Players”. Severely wounded + dead from the battle reports are subtracted (no healing). Live once the app uploads the reports.', upTo: 'up to minute', start: 'Start', lost: 'lost', left: 'left', noRep: 'no reports', noP: 'No players in the “Players” tab yet.', u50: 'below 50 %', u25: 'below 25 %', ready: 'ready for the middle (≥ 50 %)', noTeam: 'no team', id: 'ID' };
    const lossUpTo = (mm) => (m && m.loss ? m.loss.filter((x) => x[0] <= mm).reduce((a, x) => a + x[1] + x[2], 0) : 0);
    const hsh = (n) => [...String(n)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997;
    const rows = st.players.map((p) => { const s0 = TROOPS.reduce((a, [k]) => a + (p.tr[k] || 0), 0), rep = reportOf(p), lost = rep ? lossUpTo(trMin) : testMode ? Math.round(s0 * (0.2 + hsh(p.name) * 0.75) * trMin / 60) : null;
      const left = lost == null ? null : Math.max(0, s0 - lost); return { p, s0, lost, left, pct: s0 && left != null ? Math.round(left / s0 * 100) : null }; });
    const known = rows.filter((r) => r.pct != null), u50 = known.filter((r) => r.pct < 50), u25 = known.filter((r) => r.pct < 25), ready = known.filter((r) => r.pct >= 50);
    const row = (r) => `<div class="grid grid-cols-[1fr_auto] items-center gap-2 rounded-lg bg-ink-950/60 px-2 py-1.5 ${r.pct != null && r.pct < 25 ? 'ring-1 ring-red-500/50' : r.pct != null && r.pct < 50 ? 'ring-1 ring-amber-400/40' : ''}">
      <div class="min-w-0"><div class="flex items-center gap-2"><span class="text-sm text-slate-100 truncate" translate="no">${esc(r.p.name)}</span>${r.p.gid ? `<span class="text-[10px] text-slate-500 tabular-nums">${L.id} ${esc(r.p.gid)}</span>` : ''}${r.p.mid ? `<span class="text-[10px] font-bold" style="color:${MID_COL}">M</span>` : ''}</div>
        ${r.pct != null ? `<div class="mt-1 h-1.5 rounded-full bg-ink-800 overflow-hidden"><div class="h-full rounded-full ${r.pct >= 50 ? 'bg-emerald-400' : r.pct >= 25 ? 'bg-amber-400' : 'bg-red-400'}" style="width:${r.pct}%"></div></div>` : ''}</div>
      <div class="text-right text-[11px] text-slate-400 whitespace-nowrap">${L.start} <b class="text-slate-200">${r.s0 ? short(r.s0) : '–'}</b>${r.lost != null ? ` · ${L.lost} <b class="text-red-300">${short(r.lost)}</b><br>${L.left} <b class="${r.pct >= 50 ? 'text-emerald-300' : r.pct >= 25 ? 'text-amber-300' : 'text-red-300'} text-sm">${short(r.left)}</b> (${r.pct}%)` : `<br><span class="text-slate-600">${L.noRep}</span>`}</div></div>`;
    const groups = LETTERS.slice(0, st.teams).split('').map((T_) => [T_, rows.filter((r) => r.p.team === T_)]).concat([['', rows.filter((r) => !r.p.team)]]).filter(([, l]) => l.length);
    const grpCard = (T_, l, isMid) => { const c = isMid ? MID_COL : T_ ? teamCol(T_) : '#94a3b8', s0 = l.reduce((a, r) => a + r.s0, 0), lf = l.reduce((a, r) => a + (r.left != null ? r.left : r.s0), 0);
      return `<div class="rounded-xl border bg-ink-950/40 p-2 space-y-1" style="border-color:${c}55"><div class="flex flex-wrap items-baseline justify-between gap-2 px-1"><b style="color:${c}">${isMid ? t.midT : T_ ? 'Team ' + T_ : L.noTeam}</b>
        <span class="text-[11px] text-slate-400">${l.length} · ${L.start} <b class="text-slate-200">${short(s0)}</b> · ${L.left} <b class="text-white">${short(lf)}</b>${s0 ? ` (${Math.round(lf / s0 * 100)}%)` : ''}</span></div>${l.sort((a, b) => (a.pct ?? 101) - (b.pct ?? 101)).map(row).join('')}</div>`; };
    const mids = rows.filter((r) => r.p.mid);
    const cnt = (lbl, l, cls) => `<div class="rounded-xl bg-ink-950/70 border border-ink-700 p-2 text-center"><div class="font-display text-2xl ${cls}">${l.length}</div><div class="text-[10px] text-slate-400">${lbl}</div>
      <div class="mt-0.5 text-[10px] text-slate-300 leading-tight" translate="no">${esc(l.slice(0, 8).map((r) => r.p.name).join(', '))}${l.length > 8 ? '…' : ''}</div></div>`;
    return `<div class="panel rounded-2xl p-3 sm:p-4 space-y-3">
      <div class="font-display text-lg text-gold-300">🪖 ${L.title}</div>
      <div class="text-[11px] text-slate-400">${L.info}</div>
      <label class="flex items-center gap-2 text-xs text-slate-300">⏱️ ${L.upTo} <b class="text-white tabular-nums w-6">${trMin}</b><input type="range" min="0" max="60" value="${trMin}" data-aoo-trmin class="flex-1 max-w-xs accent-amber-400"></label>
      <div class="grid grid-cols-3 gap-2">${cnt(L.ready, ready, 'text-emerald-300')}${cnt(L.u50, u50, 'text-amber-300')}${cnt(L.u25, u25, 'text-red-300')}</div>
      ${rows.length ? `<div class="grid grid-cols-1 ${st.teams === 4 ? 'md:grid-cols-2' : 'lg:grid-cols-2'} gap-2">${groups.map(([T_, l]) => grpCard(T_, l)).join('')}${mids.length ? grpCard('', mids, true) : ''}</div>` : `<div class="text-xs text-slate-500">${L.noP}</div>`}
    </div>`;
  }
  // ---- 69 Spieler-Profil
