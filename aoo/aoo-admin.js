// Wiz fan Club – AOO Teil „Admin“: Kommandanten-Liste
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

  // =====================================================================
  //  🛡️ Admin: Kommandanten-Liste (Rolle & AoE) – nur für Admins
  // =====================================================================
  function adminHtml() {
    const R5 = WX5(), W = WX();
    if (!mList && !mErr) loadMatches(); if (!st && !stLoading) loadState(false);
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-xl text-gold-300">${R5.adm}</div><div class="text-[11px] text-slate-400">${R5.admD}</div></div>${mList ? cmdListHtml(W, true) : ''}`;
  }

  // ---------- ⚙️ Kommandanten-Liste ----------
  function cmdListHtml(W, open) {
    const seen = new Set(); (mList || []).forEach((m) => { if (m.x) m.x.lv.forEach((r) => { const c = cnm(m.x, r[1]); if (c) seen.add(c); }); }); Object.keys(cmdT()).forEach((k) => seen.add(k));
    const q = wCmdQ.trim().toLowerCase(); const L = [...seen].filter((n) => !q || n.toLowerCase().includes(q)).sort((a, b) => String(a || '').localeCompare(String(b || '')));
    const dis = !isLead || !st;
    const rows = L.map((n) => { const c = cmdT()[n] || {}; return `<div class="grid grid-cols-[1fr_5rem_7rem] gap-2 items-center text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" translate="no">${esc(n)}</span>
      ${sel(`data-aoo-wcmda="${esc(n)}"`, [['', W.unk], ['1', '1'], ['3', '3'], ['5', '5']], c.a ? String(c.a) : '', dis)}${sel(`data-aoo-wcmdr="${esc(n)}"`, [['', '–'], ['x', W.roles.x], ['r', W.roles.r], ['g', W.roles.g], ['f', W.roles.f], ['ga', W.roles.ga]], c.r || '', dis)}</div>`; }).join('');
    return `<details class="panel rounded-2xl p-3 sm:p-4" ${wCmdOpen || open ? 'open' : ''} data-aoo-wcmdbox><summary class="cursor-pointer font-display text-lg text-gold-300">${W.cmdT}</summary><div class="text-[11px] text-slate-400 mt-1">${W.cmdD}</div>
      <input data-aoo-wcmdq value="${esc(wCmdQ)}" placeholder="${W.cmdQ}" class="mt-2 w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"><div class="mt-2 space-y-0.5 max-h-96 overflow-y-auto">${rows || `<div class="text-xs text-slate-500">${W.none}</div>`}</div></details>`;
  }

