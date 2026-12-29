// Wiz fan Club – AOO Teil „Admin“: Kommandanten-Liste
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

  // =====================================================================
  //  🛡️ Admin: Kommandanten-Liste (Rolle & AoE) – nur für Admins
  // =====================================================================
  // 👑 Leadership: KD-Einstellungen, Mitte-Kasten, Hochladen (nur Leitung)
  function leadHtml() {
    const de = lang() === 'de';
    if (!mList && !mErr) loadMatches(); if (!st && !stLoading) loadState(false);
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-xl text-gold-300">👑 Leadership</div><div class="text-[11px] text-slate-400">${de ? 'Hochladen, KD-Einstellungen und Mitte-Kasten – gilt für alle Matches dieses Kingdoms.' : 'Upload, KD settings and mid box – applies to all matches of this kingdom.'}</div></div>
      <div class="space-y-3">${testPanel()}<div class="grid lg:grid-cols-2 gap-2">${secMidBox(null, WX())}<div>${secBoxEdit(null).replace('<details ', '<details open ')}</div></div></div>`;
  }
  function adminHtml() {
    const R5 = WX5(), W = WX();
    if (!mList && !mErr) loadMatches(); if (!st && !stLoading) loadState(false);
    return `<div class="panel rounded-2xl p-3 sm:p-4"><div class="font-display text-xl text-gold-300">${R5.adm}</div><div class="text-[11px] text-slate-400">${R5.admD}</div></div>${dlAdminHtml()}${mList ? cmdListHtml(W, true) : ''}`;
  }

  // ---------- ⬇ Ark Downloader: Datei liegt geschützt in Supabase Storage (Bucket ark-dl), Knopf nur mit Häkchen „Ark Downloader“ ----------
  const DL_BUCKET = 'ark-dl';
  let dlFile = undefined, dlBusy = '', dlErr = '';
  const DLX = () => (EN() ? { t: '⬇ Ark Downloader', d: 'Only players with the “Ark Downloader” tick (🔑 Approvals) see the download button.', none: 'No file uploaded yet.', up: '📤 Upload new file', del: '🗑 Delete', upl: 'Uploading …', miss: 'The storage for the Ark Downloader is missing in Supabase – please run the SQL from the chat.', big: 'The file is too large (max. 50 MB).', delQ: 'Delete the Ark Downloader file?', btn: '⬇ Ark Downloader', noFile: 'The admin has not uploaded the Ark Downloader yet.', fail: 'Download failed: ' }
    : { t: '⬇ Ark Downloader', d: 'Den Download-Knopf sehen nur Spieler mit dem Häkchen „Ark Downloader“ (🔑 Freigaben).', none: 'Noch keine Datei hochgeladen.', up: '📤 Neue Datei hochladen', del: '🗑 Löschen', upl: 'Wird hochgeladen …', miss: 'Der Speicher für den Ark Downloader fehlt noch in Supabase – bitte das SQL aus dem Chat ausführen.', big: 'Die Datei ist zu groß (max. 50 MB).', delQ: 'Die Ark-Downloader-Datei löschen?', btn: '⬇ Ark Downloader', noFile: 'Der Admin hat den Ark Downloader noch nicht hochgeladen.', fail: 'Download fehlgeschlagen: ' });
  const dlSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  async function dlList() {
    const sb = db(); if (!sb) return [];
    const r = await sb.storage.from(DL_BUCKET).list('', { limit: 20, sortBy: { column: 'created_at', order: 'desc' } });
    if (r.error) throw r.error;
    return (r.data || []).filter((f) => f.name && !f.name.startsWith('.'));
  }
  function dlLoad() { dlList().then((L) => { dlFile = L[0] || null; dlErr = ''; }).catch((e) => { dlFile = null; dlErr = /bucket|not found/i.test(e.message || '') ? DLX().miss : (e.message || String(e)); }).then(() => { if (sub === 'admin') render(); }); }
  function dlAdminHtml() {
    const X = DLX(); if (dlFile === undefined) { dlFile = null; dlLoad(); }
    const f = dlFile, dt = f && (f.updated_at || f.created_at) ? new Date(f.updated_at || f.created_at).toLocaleString(EN() ? 'en-GB' : 'de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '';
    return `<div class="panel rounded-2xl p-3 sm:p-4 flex flex-col gap-2">
      <div class="font-display text-xl text-gold-300">${X.t}</div><div class="text-[11px] text-slate-400">${X.d}</div>
      ${dlErr ? `<div class="text-xs text-amber-300">⚠ ${esc(dlErr)}</div>` : ''}
      <div class="flex flex-wrap items-center gap-2 text-sm">${f ? `<span class="text-slate-100" translate="no">📦 ${esc(f.name)}</span><span class="text-xs text-slate-400">${f.metadata && f.metadata.size ? dlSize(f.metadata.size) + ' · ' : ''}${esc(dt)}</span>` : `<span class="text-slate-400">${X.none}</span>`}</div>
      <div class="flex flex-wrap items-center gap-2">
        <label class="cursor-pointer px-3 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 text-xs font-semibold ${dlBusy ? 'opacity-60 pointer-events-none' : ''}">${dlBusy || X.up}<input type="file" data-aoo-dlfile class="hidden"></label>
        ${f ? `<button type="button" data-aoo-dldel class="px-3 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-300 hover:text-red-300 hover:border-red-400/60">${X.del}</button><button type="button" data-aoo-dl class="px-3 py-1.5 rounded-lg border border-ink-600 text-xs text-slate-300 hover:text-gold-300">${X.btn}</button>` : ''}
      </div></div>`;
  }
  async function dlUpload(file) {
    const X = DLX(), sb = db(); if (!file || !sb) return;
    if (file.size > 50 * 1048576) { UI.alert(X.big, { title: 'Ark Downloader' }); return; }
    dlBusy = X.upl; render();
    try {
      const name = String(file.name || 'ark-downloader').replace(/[^A-Za-z0-9._ -]+/g, '_').replace(/\s+/g, '_').slice(0, 80) || 'ark-downloader';
      const old = await dlList().catch(() => []);
      const r = await sb.storage.from(DL_BUCKET).upload(name, file, { upsert: true, contentType: file.type || 'application/octet-stream' });
      if (r.error) throw r.error;
      const rm = old.map((o) => o.name).filter((n) => n !== name); if (rm.length) await sb.storage.from(DL_BUCKET).remove(rm);
      dlErr = '';
    } catch (e) { dlErr = /bucket|not found/i.test((e && e.message) || '') ? X.miss : ((e && e.message) || String(e)); }
    dlBusy = ''; dlFile = undefined; render();
  }
  async function dlDelete() {
    const sb = db(); if (!sb || !dlFile || !await UI.confirm(DLX().delQ, { title: 'Ark Downloader', ok: UI.t('Datei löschen', 'Delete file'), cancel: UI.t('Behalten', 'Keep'), danger: true })) return;
    const L = await dlList().catch(() => []); if (L.length) await sb.storage.from(DL_BUCKET).remove(L.map((o) => o.name));
    dlFile = undefined; render();
  }
  async function dlDownload() {   // kurzer, geheimer Link (5 Min.) – nur für freigegebene Spieler
    const X = DLX(), sb = db(); if (!sb) return;
    try {
      const L = await dlList(); if (!L.length) { UI.alert(X.noFile, { title: 'Ark Downloader' }); return; }
      const r = await sb.storage.from(DL_BUCKET).createSignedUrl(L[0].name, 300, { download: L[0].name });
      if (r.error) throw r.error;
      const a = document.createElement('a'); a.href = r.data.signedUrl; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { UI.alert(X.fail + ((e && e.message) || e), { title: 'Ark Downloader' }); }
  }

  // ---------- ⚙️ Kommandanten-Liste ----------
  function cmdListHtml(W, open) {
    const seen = new Set(); (mList || []).forEach((m) => { if (m.x) m.x.lv.forEach((r) => { const c = cnm(m.x, r[1]); if (c) seen.add(c); }); }); Object.keys(cmdT()).forEach((k) => seen.add(k));
    const q = wCmdQ.trim().toLowerCase(); const L = [...seen].filter((n) => !q || n.toLowerCase().includes(q)).sort((a, b) => String(a || '').localeCompare(String(b || '')));
    const dis = !isLead || !st;
    const rows = L.map((n) => { const c = cmdT()[n] || {}; return `<div class="grid grid-cols-[1fr_5rem_7rem] gap-2 items-center text-[11px] rounded bg-ink-950/60 px-2 py-1"><span class="truncate" translate="no">${esc(n)}</span>
      ${sel(`data-aoo-wcmda="${esc(n)}"`, [['', AOEN[n] ? 'auto ' + AOEN[n] : W.unk], ['1', '1'], ['3', '3'], ['5', '5']], c.a ? String(c.a) : '', dis)}${sel(`data-aoo-wcmdr="${esc(n)}"`, [['', GAREN.has(n) ? 'auto 🛡 ' + W.roles.g : '–'], ['x', W.roles.x], ['r', W.roles.r], ['g', W.roles.g], ['f', W.roles.f], ['ga', W.roles.ga]], c.r || '', dis)}</div>`; }).join('');
    return `<details class="panel rounded-2xl p-3 sm:p-4" ${wCmdOpen || open ? 'open' : ''} data-aoo-wcmdbox><summary class="cursor-pointer font-display text-lg text-gold-300">${W.cmdT}</summary><div class="text-[11px] text-slate-400 mt-1">${W.cmdD}</div>
      <input data-aoo-wcmdq value="${esc(wCmdQ)}" placeholder="${W.cmdQ}" class="mt-2 w-full rounded-lg bg-ink-950 border border-ink-700 px-3 py-1.5 text-sm"><div class="mt-2 space-y-0.5 max-h-96 overflow-y-auto">${rows || `<div class="text-xs text-slate-500">${W.none}</div>`}</div></details>`;
  }

