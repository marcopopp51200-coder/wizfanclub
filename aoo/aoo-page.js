// Wiz fan Club – AOO Teil „Seite“: Seite zeichnen, Klicks/Eingaben, Einhängen in die Website
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Reihenfolge: aoo-core → aoo-plan → aoo-stats → aoo-matches → aoo-admin → aoo-page

  // =====================================================================
  //  Seite
  // =====================================================================
  function kdBar() {
    const a = accInfo(), L = kdList(), K = EN() ? { kd: 'Kingdom', open: 'Open', imp: '📥 Take over old aoo/ files', lead: '✏️ Leader', view: '👁 view only' } : { kd: 'Kingdom', open: 'Öffnen', imp: '📥 Alte aoo/-Dateien übernehmen', lead: '✏️ Leader', view: '👁 nur ansehen' };
    const pick = L.length > 1 ? `<select data-aoo-kd class="bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-sm font-semibold text-gold-200 focus:outline-none focus:border-gold-500">${L.map((k) => `<option value="${k}" ${k === KD ? 'selected' : ''}>${K.kd} ${k}</option>`).join('')}</select>`
      : `<span class="px-2.5 py-1.5 rounded-lg border border-gold-500/40 text-sm font-semibold text-gold-200">${K.kd} ${esc(KD)}</span>`;
    const dl = window.RokAccess && window.RokAccess.arkDl && window.RokAccess.arkDl() ? `<button type="button" data-aoo-dl class="px-2.5 py-1.5 rounded-lg border border-gold-500/50 bg-gold-500/10 text-xs font-semibold text-gold-200 hover:bg-gold-500/20">${DLX().btn}</button>` : '';
    return `<div class="flex flex-wrap items-center gap-2">${pick}<span class="text-[11px] ${isLead ? 'text-emerald-300' : 'text-slate-500'}">${isLead ? K.lead : K.view}</span>${dl}
      ${a.admin ? `<form data-aoo-kdopen class="flex items-center gap-1"><input name="kd" inputmode="numeric" placeholder="1234" class="w-20 bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-gold-500"><button class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs hover:text-gold-300">${K.open}</button></form>
` : ''}</div>`;
  }
  // Namen in arabischer Schrift kapseln (U+2068 … U+2069), sonst springen Zahlen und Uhrzeiten daneben auf die falsche Seite
  function bidiFix(el) {
    const RT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/, RUN = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC](?:[^\u2068\u2069\n]*[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC])?/g;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; let n; while ((n = w.nextNode())) if (RT.test(n.data) && !n.data.includes('\u2068') && !(n.parentNode && /^(TEXTAREA|SCRIPT|STYLE)$/.test(n.parentNode.nodeName))) L.push(n);
    L.forEach((q) => { q.data = q.data.split(/( · |, |: | → )/).map((s) => s.replace(RUN, '\u2068$&\u2069')).join(''); });
  }
  function render() {
    if (!rootEl) return;
    if (!KD) {
      pickKd();
      if (!KD) {
        const a = accInfo();
        rootEl.innerHTML = `<h2 class="font-display text-3xl gold-text">🏺 ${T().title}</h2>
          <div class="panel rounded-2xl p-6 text-sm text-slate-300">🏰 ${EN() ? 'No kingdom assigned – ask the admin to add your kingdom.' : 'Kein Kingdom zugewiesen – frag den Admin, dein Kingdom einzutragen.'}</div>
          ${a.admin ? `<div class="panel rounded-2xl p-4">${kdBar()}</div>` : ''}`;
        return;
      }
      checkLead(); loadState(true);
    }
    if (sub === 'plan' && !LS.get('aoo_sub', '') && canReplay()) sub = 'replay';   // Startseite: Replay, solange noch nichts anderes gewählt wurde
    if ((sub === 'lead' && !isLead) || (sub === 'admin' && !accInfo().admin)) { sub = 'plan'; LS.set('aoo_sub', sub); }
    const t = T();
    const btn = (k, l) => `<button type="button" data-aoo-sub="${k}" aria-pressed="${sub === k}" class="seg-btn rounded-lg px-3 sm:px-4 py-2 text-sm font-semibold transition whitespace-nowrap">${l}</button>`;
    const W = WX(), R5 = WX5(), area = sub === 'matches' ? wCat : sub === 'admin' ? 'admin' : sub === 'replay' ? 'replay' : sub === 'vgl' ? 'vgl' : sub === 'lead' ? 'lead' : PLAN_SUBS.includes(sub) ? 'plan' : 'stats', adm = accInfo().admin, rpOk = canReplay();
    const acard = (k, ic, ti, de) => `<button type="button" data-aoo-area="${k}" aria-pressed="${area === k}" title="${esc(de)}" class="rounded-xl border transition flex items-center justify-center min-w-0 ${area === k ? 'border-gold-300 shadow-lg shadow-gold-500/20' : 'bg-ink-950/60 border-ink-700 hover:border-gold-500/60'}" style="gap:.5rem;padding:.6rem .55rem;${area === k ? 'background:linear-gradient(135deg,#f5c542,#c8941c)' : ''}"><span style="font-size:1.2rem;line-height:1" aria-hidden="true">${ic}</span><span class="font-display whitespace-nowrap ${area === k ? 'text-ink-950' : 'text-gold-200'}" style="font-size:clamp(.82rem,.62rem + .55vw,1.12rem);line-height:1.2">${ti}</span></button>`;
    const body = sub === 'replay' || sub === 'vgl' ? (rpOk ? `<div data-aoo-${sub === 'vgl' ? 'vgl' : 'live'}></div>` : `<div class="panel rounded-2xl p-5 text-sm text-slate-300">🔒 ${lang() === 'de' ? 'Für Replays fehlt dir das Häkchen „AoO-Replay“ – frag den Admin.' : 'You need the “AoO Replay” tick for replays – ask the admin.'}</div>`) : sub === 'gather' ? gatherHtml() : sub === 'lead' ? leadHtml() : sub === 'admin' ? adminHtml() : sub === 'plan' ? planHtml(t) : sub === 'players' ? playersHtml(t) : sub === 'troops' ? troopsHtml(t) : sub === 'profile' ? profileHtml(t) : sub === 'map' ? mapHtml(t) : sub === 'fill' ? fillHtml(t) : sub === 'stats' ? statsHtml(t) : sub === 'matches' ? matchesHtml(t) : gamesHtml(t);
    rootEl.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3"><h2 class="font-display text-3xl gold-text">🏺 ${t.title}</h2>${kdBar()}</div>
        <div class="flex flex-wrap items-center gap-2">${isLead ? `<button type="button" data-aoo-appget class="px-2.5 py-1.5 rounded-lg border border-sky-400/60 bg-sky-500/10 text-xs font-semibold text-sky-200 hover:border-sky-300">🖥 ${lang() === 'de' ? 'Replays aus der App holen' : 'Get replays from the app'}</button>` : ''}
        ${adm ? `<button type="button" data-aoo-area="admin" class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${sub === 'admin' ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-ink-600 text-slate-400 hover:text-gold-200'}">🛡️ Admin</button>` : ''}<button type="button" data-aoo-test class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${testMode ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200' : 'border-ink-600 text-slate-400 hover:text-fuchsia-200'}">🧪 ${t.testBtn}</button></div>
      </div>
      ${!testMode && mApp ? appBox() : ''}
      <div data-aoo-tiles="${area}" class="mt-3 grid p-1.5 rounded-2xl border border-ink-700 bg-ink-950/40" style="grid-template-columns:repeat(auto-fit,minmax(min(9.2rem,46%),1fr));gap:.4rem">${rpOk ? acard('replay', '🎬', 'Replay', lang() === 'de' ? 'Matches ansehen, mit allen Statistiken' : 'Watch matches, with all statistics') + acard('vgl', '🆚', lang() === 'de' ? 'Vergleich' : 'Compare', lang() === 'de' ? 'Zwei bis vier Matches nebeneinander: Start und ganzes Match' : 'Two to four matches side by side: opening and whole match') : ''}${acard('plan', '📋', R5.aPlan, R5.aPlanD)}${acard('stats', '📈', R5.aStats, R5.aStatsD)}${acard('kark', '🏺', R5.aK, R5.aKD)}${acard('other', '🌍', R5.aO, R5.aOD)}${isLead ? acard('lead', '👑', 'Leadership', R5.aLeadD) : ''}</div>
      ${area === 'plan' ? `<div class="mt-2 flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 max-w-full" role="tablist">${btn('plan', t.tPlan)}${btn('players', t.tPlayers)}${btn('troops', t.tTroops)}${btn('map', t.tMap)}${btn('gather', WXG().tab)}</div>` : ''}
      ${area === 'stats' ? `<div class="mt-2 flex flex-wrap gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700 max-w-full" role="tablist">${btn('profile', t.tProfile)}${btn('fill', t.tFill)}${btn('stats', t.tStats)}${btn('games', t.tGames)}</div>` : ''}
      ${testMode ? `<div class="mt-3 rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/10 text-fuchsia-200 text-xs px-3 py-2">🧪 <b>${t.testOn}</b> – ${t.testInfo}</div>` : ''}
      <div class="space-y-4 mt-3" ${sub !== 'replay' && sub !== 'vgl' && (sub !== 'matches' || !selM) ? `data-aoo-body="o:${sub}"` : ''}>${body}</div>`;
    paintSave();
    try { enhance(); } catch (e) { console.warn('AoO enhance', e); }
    try { bidiFix(rootEl); } catch (e) { /* egal */ }
    if (rpOk && sub === 'replay') liveMount(); else if (rpOk && sub === 'vgl') vglMount();
  }
  // 🎬 Replay: Teil aoo/aoo-live.js wird erst hier geladen; sein Bereich bleibt beim Neuzeichnen erhalten
  // Link „?aoo_rp=<id>&t=<Sek.>“ oder Sprung aus der Match-Ansicht → Replay direkt öffnen
  var rpOpen = (() => { try { const q = new URLSearchParams(location.search); const id = q.get('aoo_rp'); if (!id) return null; const t = q.get('t'); return { id, t: t != null ? +t : null, pl: q.get('p') || '' }; } catch (e) { return null; } })();   // &p=<Governor-ID> öffnet gleich die Karte dieses Spielers (Link aus Discord)
  function canReplay() { const a = accInfo(); return !!(a.admin || isLead || (window.RokAccess && window.RokAccess.arkRp && window.RokAccess.arkRp())); }   // Ark-Leader dürfen Replays auch ohne Häkchen (sie laden sie hoch)
  function goReplay(mid, pl, t) { rpOpen = { mid, t: t == null ? null : t, pl: pl || '' }; selM = ''; sub = 'replay'; LS.set('aoo_sub', sub); loadState(false); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function liveMount() {
    const ph = rootEl && rootEl.querySelector('[data-aoo-live]'); if (!ph) return;
    const plan = st ? { players: (st.players || []).map((p) => ({ name: p.name, team: p.team, mid: !!p.mid })), lanes: st.lanes || {}, mid: st.mid || [], etp: st.etp || null } : null;
    const go = () => { const p2 = rootEl && rootEl.querySelector('[data-aoo-live]'); if (p2 && window.AooLive) { window.AooLive.panel(p2, { db: db(), kd: KD, lead: isLead, plan, box: st && st.box, open: rpOpen, mid: rpMid, full: rpFull, drop: dropFiles, gar: garCtx(), admin: !!accInfo().admin }); rpOpen = null; } };
    if (window.AooLive) { go(); return; }
    ph.innerHTML = `<div class="text-sm text-slate-500 text-center py-6">⏳ ${lang() === 'de' ? 'Replay wird geladen …' : 'Loading replay …'}</div>`;
    loadScript(LIVE_JS).then(go).catch(() => { const p2 = rootEl && rootEl.querySelector('[data-aoo-live]'); if (p2) p2.innerHTML = '<div class="text-sm text-red-300">⚠️ aoo/aoo-live.js fehlt.</div>'; });
  }
  // 🆚 Match-Vergleich: eigener Bereich, gleiche Datei wie das Replay
  function vglMount() {
    const go = () => { const q = rootEl && rootEl.querySelector('[data-aoo-vgl]'); if (q && window.AooLive && window.AooLive.compare) window.AooLive.compare(q, { db: db(), kd: KD, lead: isLead, go: (id, t) => { rpOpen = { id, t: t == null ? null : t, pl: '' }; sub = 'replay'; LS.set('aoo_sub', sub); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }); };
    if (window.AooLive) { go(); return; } const q = rootEl && rootEl.querySelector('[data-aoo-vgl]'); if (!q) return; q.innerHTML = `<div class="text-sm text-slate-500 text-center py-6">⏳ ${lang() === 'de' ? 'Wird geladen …' : 'Loading …'}</div>`;
    loadScript(LIVE_JS).then(go).catch(() => { const z = rootEl && rootEl.querySelector('[data-aoo-vgl]'); if (z) z.innerHTML = '<div class="text-sm text-red-300">⚠️ aoo/aoo-live.js fehlt.</div>'; });
  }

  const fv = (f, n) => { const x = f.querySelector(`[name="${n}"]`); return x ? x.value : ''; };
  function findP(k) { return st && st.players.find((p) => p.k === k); }
  function bind(el) {
    const svgPt = (svg, ev) => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [Math.max(30, Math.min(310, q.x)), Math.max(40, Math.min(310, q.y))]; };
    el.addEventListener('pointerdown', (e) => {
      const g = otpEdit && isLead && e.target.closest('[data-aoo-otpslot]'); if (!g) return;
      const svg = g.ownerSVGElement; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
      otpDrag = { g, svg, key: g.dataset.aooOtpslot };
    });
    el.addEventListener('pointermove', (e) => { if (!otpDrag) return; const [x, y] = svgPt(otpDrag.svg, e); otpDrag.g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`); otpDrag.pos = [x, y]; });
    const endDrag = () => { if (!otpDrag) return; const d = otpDrag; otpDrag = null; if (!d.pos || !st) return; const [b, i] = d.key.split(':'); const s1 = (st.otp[b] || [])[+i]; if (!s1) return; s1.x = Math.round(d.pos[0]); s1.y = Math.round(d.pos[1]); changed(); };
    el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag);
    el.addEventListener('click', (e) => {
      if (sub === 'gather' && !e.target.closest('[data-aoo-sub],[data-aoo-area]') && gatherClick(e)) return;
      const s = e.target.closest('[data-aoo-sub]');
      if (s) { sub = s.dataset.aooSub; LS.set('aoo_sub', sub); if (PLAN_SUBS.includes(sub)) LS.set('aoo_plansub', sub); else if (STAT_SUBS.includes(sub)) LS.set('aoo_statssub', sub); stopPb(); if (sub === 'players' || sub === 'map' || sub === 'troops' || sub === 'profile') loadState(false); render(); return; }
      if (e.target.closest('[data-aoo-import]')) { const wr = String(KD) !== '1079' ? (EN() ? `\n\n⚠️ These old files belong to kingdom 1079 – are you sure you want them in ${KD}?` : `\n\n⚠️ Die alten Dateien gehören zu Kingdom 1079 – wirklich in ${KD} übernehmen?`) : ''; UI.confirm((EN() ? `Copy the old files from the aoo/ folder into kingdom ${KD}?` : `Die alten Dateien aus dem Ordner aoo/ in Kingdom ${KD} übernehmen?`) + wr, { title: UI.t('Alte Dateien übernehmen', 'Copy old files'), ok: UI.t('Übernehmen', 'Copy'), cancel: UI.t('Abbrechen', 'Cancel') }).then((ok) => { if (ok) importOldFiles(); }); return; }
      if (e.target.closest('[data-aoo-planedit]')) { planEdit = !planEdit; render(); return; }
      if (e.target.closest('[data-aoo-dl]')) { dlDownload(); return; }
      if (e.target.closest('[data-aoo-dldel]') && accInfo().admin) { dlDelete(); return; }
      if (e.target.closest('[data-aoo-reload]')) { const f = el.querySelector('[data-aoo-frame]'); if (f) { f.src = 'about:blank'; setTimeout(() => { f.src = planSrc(); }, 50); } loadPlan(true); return; }
      const sl = e.target.closest('[data-aoo-slide]');
      if (sl) { slideNo = Math.max(1, slideNo + Number(sl.dataset.aooSlide)); const f = el.querySelector('[data-aoo-frame]'); if (f) f.src = planSrc(); const n = el.querySelector('[data-aoo-slideno]'); if (n) n.textContent = slideNo; return; }
      const fs = e.target.closest('[data-aoo-full]');
      if (fs) { const w = document.getElementById(fs.dataset.aooFull); if (w && w.requestFullscreen) w.requestFullscreen().catch(() => {}); else if (w && w.webkitRequestFullscreen) w.webkitRequestFullscreen(); return; }
      if (e.target.closest('[data-aoo-fsexit]')) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; }
      // Karte
      const hm = e.target.closest('[data-aoo-heat]'); if (hm) { heatMode = hm.dataset.aooHeat; LS.set('aoo_heat', heatMode); selC = null; render(); return; }
      if (e.target.closest('[data-aoo-tpdel]') && isLead) { const p = findP(tpPlayer); if (p) { delete p.tp; changed(); } tpPlayer = ''; render(); return; }
      const svg = e.target.closest('[data-aoo-svg]');
      if (svg && tpPlayer && isLead) {
        const p = findP(tpPlayer); if (!p) return;
        const bb = e.target.closest('[data-aoo-b]'); let pt;
        if (bb) { const B = bById(bb.dataset.aooB); pt = [B.x, B.y - 22]; }
        else { const sp = svg.createSVGPoint(); sp.x = e.clientX; sp.y = e.clientY; const q = sp.matrixTransform(svg.getScreenCTM().inverse()); pt = [Math.round(q.x), Math.round(q.y)]; }
        p.tp = pt; tpPlayer = ''; changed(); render(); return;
      }
      const b = e.target.closest('[data-aoo-b]');
      if (b) { selB = b.dataset.aooB; selC = null; selBase = null; repaintMap(); return; }
      const bs = e.target.closest('[data-aoo-base]'); if (bs) { selBase = bs.dataset.aooBase; selB = null; selC = null; repaintMap(); return; }
      const ef = e.target.closest('[data-aoo-evf]'); if (ef) { evF = ef.dataset.aooEvf; repaintMap(); return; }
      const fo = e.target.closest('[data-aoo-fopen]'); if (fo) { const k = fo.dataset.aooFopen; openF[k] = !openF[k]; if (sub === 'map') repaintMap(); else render(); return; }
      if (e.target.closest('[data-aoo-play]')) { togglePlay(); return; }
      if (e.target.closest('[data-aoo-treset]')) { stopPlay(); tFrom = 0; tTo = 60; render(); return; }
      const cc = e.target.closest('[data-aoo-c]');
      if (cc) { selC = Number(cc.dataset.aooC); selB = null; selBase = null; repaintMap(); return; }
      if (e.target.closest('[data-aoo-bclose]')) { selB = null; selC = null; selBase = null; repaintMap(); return; }
      const gd = e.target.closest('[data-aoo-gdel]');
      if (gd && isLead) { const [k, i] = gd.dataset.aooGdel.split(':'); const p = findP(k); if (p) { p.m[i] = { t: '', n: '', b: '' }; changed(); repaintMap(); } return; }
      // Spieler
      const d = e.target.closest('[data-aoo-del]');
      if (d && isLead) { const k_ = d.dataset.aooDel, pl_ = st.players.find((p) => p.k === k_); UI.confirm(T().delQ, { title: (pl_ && (pl_.n || pl_.name)) || UI.t('Spieler entfernen', 'Remove player'), ok: T().del, cancel: UI.t('Behalten', 'Keep'), danger: true }).then((ok) => { if (!ok || !st) return; st.players = st.players.filter((p) => p.k !== k_); changed(); render(); }); return; }
      // Filling
      const fr = e.target.closest('[data-aoo-frep]'); if (fr) { fRep = fr.dataset.aooFrep; fSide = 'all'; LS.set('aoo_frep', fRep); render(); return; }
      const fs2 = e.target.closest('[data-aoo-fside]'); if (fs2) { fSide = fs2.dataset.aooFside; render(); return; }
      if (isLead && st) {
        if (e.target.closest('[data-aoo-etpadd]')) { st.etp.push({ p: '', c: 'r' }); changed(); repaintMap(); return; }
        const ec = e.target.closest('button[data-aoo-etpc]'); if (ec) { const x = st.etp[+ec.dataset.aooEtpc]; x.c = x.c === 'b' ? 'r' : 'b'; changed(); repaintMap(); return; }
        const eu = e.target.closest('[data-aoo-etpup]'); if (eu) { const i = +eu.dataset.aooEtpup; if (i > 0) { const y = st.etp.splice(i, 1)[0]; st.etp.splice(i - 1, 0, y); changed(); repaintMap(); } return; }
        const ed = e.target.closest('[data-aoo-etpdel]'); if (ed) { st.etp.splice(+ed.dataset.aooEtpdel, 1); changed(); repaintMap(); return; }
        const oa = e.target.closest('[data-aoo-otpadd]'); if (oa) { (st.otp[oa.dataset.aooOtpadd] = st.otp[oa.dataset.aooOtpadd] || []).push({ p: '', t: '', ok: false }); changed(); repaintMap(); return; }
        const od = e.target.closest('[data-aoo-otpdel]'); if (od) { const [b, i] = od.dataset.aooOtpdel.split(':'); st.otp[b].splice(+i, 1); if (!st.otp[b].length) delete st.otp[b]; changed(); repaintMap(); return; }
      }
      const om = e.target.closest('[data-aoo-otpmode]'); if (om) { otpMode = om.dataset.aooOtpmode; LS.set('aoo_otpmode', otpMode); repaintMap(); return; }
      if (e.target.closest('[data-aoo-otpedit]')) { otpEdit = !otpEdit; repaintMap(); return; }
      const orr = e.target.closest('[data-aoo-otpreset]'); if (orr && isLead && st) { (st.otp[orr.dataset.aooOtpreset] || []).forEach((x) => { delete x.x; delete x.y; }); changed(); repaintMap(); return; }
      const ml = e.target.closest('[data-aoo-mlay]'); if (ml) { mLay[ml.dataset.aooMlay] = !mLay[ml.dataset.aooMlay]; render(); return; }
      const mr = e.target.closest('[data-aoo-mroute]'); if (mr) { mRoute = mr.dataset.aooMroute; mTab = 'map'; mT = [0, 60]; render(); return; }
      const sdel = e.target.closest('[data-aoo-sdel]'); if (sdel) { UI.confirm(WX3().delSt, { title: UI.t('Match löschen', 'Delete match'), ok: UI.t('Löschen', 'Delete'), cancel: UI.t('Behalten', 'Keep'), danger: true }).then((ok) => { if (ok) delStatic(sdel.dataset.aooSdel); }); return; }
      const md = e.target.closest('[data-aoo-mdel]'); if (md) { UI.confirm(MX().delQ, { title: UI.t('Match löschen', 'Delete match'), ok: UI.t('Löschen', 'Delete'), cancel: UI.t('Behalten', 'Keep'), danger: true }).then((ok) => { if (!ok) return; const sb = db(); if (sb) sb.from('aoo_matches').delete().eq('id', md.dataset.aooMdel).select('id').then((q) => { if (q.error || !(q.data || []).length) { UI.alert((lang() === 'de' ? 'Das Match konnte nicht gelöscht werden' : 'The match could not be deleted') + (q.error ? ': ' + q.error.message : lang() === 'de' ? ' (keine Berechtigung).' : ' (no permission).'), { title: UI.t('Nicht gelöscht', 'Not deleted') }); return; } selM = ''; mList = null; loadMatches(); }); }); return; }
      const ms = e.target.closest('[data-aoo-msel]'); if (ms) { stopPb(); pbT = null; wPl = ''; wPairs = null; wLife = -1; wT = null; wAll = false; wStart = false; wAfk = false; wExtra = ''; wFi = -1; wNoteP = ''; if (selM && NOTES[selM] && NOTES[selM].st === 'dirty') saveNote(selM); selM = ms.dataset.aooMsel; mTab = 'over'; mPl = ''; mAl = ''; mQ = ''; render(); window.scrollTo({ top: rootEl.offsetTop - 10 }); return; }
      if (e.target.closest('[data-aoo-appx]')) { mApp = false; mAppList = null; if (!(mUp && mUp.st)) mUp = null; render(); return; }
      if (e.target.closest('[data-aoo-appget]')) { appList(); return; }
      const ao = e.target.closest('[data-aoo-appone]'); if (ao) { appGet(ao.dataset.aooAppone); return; }
      if (e.target.closest('[data-aoo-rpdir]')) { pickDir(); return; }
      const gs = e.target.closest('[data-aoo-gosub]'); if (gs) { sub = gs.dataset.aooGosub; LS.set('aoo_sub', sub); render(); return; }
      const mt = e.target.closest('[data-aoo-mtab]'); if (mt) { if (mTab === 'note' && NOTES[selM] && NOTES[selM].st === 'dirty') saveNote(selM); mTab = mt.dataset.aooMtab; if (mTab !== 'march') stopPb(); render(); return; }
      const tr_ = e.target.closest('[data-aoo-toreplay]'); if (tr_) { goReplay(tr_.dataset.aooToreplay); return; }
      const wx_ = e.target.closest('[data-aoo-wextra]'); if (wx_) { setExtra(wx_.dataset.aooWextra); if (wStart) { const M = mList && mList.find((m) => m.id === selM); pbT = M && M.x ? (M.x.s0 != null ? M.x.s0 : 0) : null; } render(); return; }
      const ar = e.target.closest('[data-aoo-area]'); if (ar) { const k = ar.dataset.aooArea; selM = ''; if (k === 'kark' || k === 'other') { wCat = k; LS.set('aoo_cat', k); sub = 'matches'; } else if (k === 'admin') sub = 'admin'; else if (k === 'lead') { sub = 'lead'; if (!st && !stLoading) loadState(false); } else if (k === 'replay') { sub = 'replay'; rpIds = null; loadState(false); } else if (k === 'vgl') sub = 'vgl'; else { const L_ = k === 'plan' ? PLAN_SUBS : STAT_SUBS; sub = LS.get('aoo_' + k + 'sub', L_[0]); if (!L_.includes(sub)) sub = L_[0]; if (sub === 'players' || sub === 'map' || sub === 'troops' || sub === 'profile') loadState(false); }
        LS.set('aoo_sub', sub); render(); return; }
      const pd = e.target.closest('[data-aoo-pend]'); if (pd) { const [i, c] = pd.dataset.aooPend.split('|'); const P = mPend[+i]; if (!P) return; if (c === 'x') { mPend.splice(+i, 1); render(); return; }
        (async () => { const id = await saveMatch(P.M, c); if (id) { mPend = mPend.filter((q) => q !== P); mUp = { ok: P.M.al.map((a) => a.tag).join(' vs ') + ' ' + WX5().saved + ' · ' + (c === 'kark' ? WX5().inK : WX5().inO) }; wCat = c; LS.set('aoo_cat', c); if (!mPend.length) { sub = 'matches'; selM = id; LS.set('aoo_sub', sub); } mList = null; loadMatches(); } else render(); })(); return; }
      const mc = e.target.closest('[data-aoo-mcat]'); if (mc) { const M = mList && mList.find((m) => m.id === selM); moveCat(M, mc.dataset.aooMcat); return; }
      if (e.target.closest('[data-aoo-wall]')) { wAll = !wAll; if (wAll) wStart = false; render(); return; }
      const tli = e.target.closest('[data-aoo-wtli]'); if (tli) { wTlInfo = wTlInfo === tli.dataset.aooWtli ? '' : tli.dataset.aooWtli; render(); return; }
      if (e.target.closest('[data-aoo-wtpw]')) { wTpW = !wTpW; render(); return; }
      const tph = e.target.closest('[data-aoo-wtph]'); if (tph) { wTpHi = wTpHi === tph.dataset.aooWtph ? '' : tph.dataset.aooWtph; render(); return; }
      if (e.target.closest('[data-aoo-wnames]')) { wNames = !wNames; render(); return; }
      if (e.target.closest('[data-aoo-wtp]')) { wTp = !wTp; render(); return; }
      if (e.target.closest('[data-aoo-wrngpl]')) { wRngPl = !wRngPl; stopPb(); pbT = null; render(); return; }
      if (e.target.closest('[data-aoo-wpairall]')) { wPairs = wPairs ? null : []; render(); return; }
      if (e.target.closest('[data-aoo-winfox]')) { wInfo = null; wLife = -1; render(); return; }
      if (e.target.closest('[data-aoo-wball]')) { wBallEdit = !wBallEdit; render(); return; }
      const wdot = e.target.closest('[data-aoo-wdot]'); if (wdot) { wInfo = { i: +wdot.dataset.aooWdot, s: pbT }; wLife = +wdot.dataset.aooWdot; render(); return; }
      if (wBallEdit && wStart && isLead && st && e.target.closest('[data-aoo-wsvg] svg')) { const sv = e.target.closest('svg'); const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = sv.getScreenCTM(); if (m) { const q = pt.matrixTransform(m.inverse()); const g = i2g([q.x, q.y]); st.ball = st.ball || {}; st.ball[selM] = ballsOf().concat([{ x: Math.round(g[0]), y: Math.round(g[1]), t: mAl || '' }]); changed(); render(); } return; }
      const bdel = e.target.closest('[data-aoo-wballdel]'); if (bdel && isLead && st) { const B = ballsOf().slice(); B.splice(+bdel.dataset.aooWballdel, 1); st.ball = st.ball || {}; st.ball[selM] = B; changed(); render(); return; }
      const aki = e.target.closest('[data-aoo-warki]'); if (aki) { wArkI = +aki.dataset.aooWarki; render(); return; }
      if (e.target.closest('[data-aoo-prss]')) { pRss = !pRss; render(); return; }
      if (e.target.closest('[data-aoo-proutes]')) { pRoutes = !pRoutes; render(); return; }
      if (e.target.closest('[data-aoo-wrally]')) { wRally = !wRally; render(); return; }
      if (e.target.closest('[data-aoo-weff]')) { wEff = !wEff; render(); return; }
      if (e.target.closest('[data-aoo-werr]')) { wErr = !wErr; render(); return; }
      const gs_ = e.target.closest('[data-aoo-wgsel]'); if (gs_) { wGsel = wGsel === gs_.dataset.aooWgsel ? '' : gs_.dataset.aooWgsel; render(); return; }
      const ij = e.target.closest('[data-aoo-ijump]'); if (ij) { const [m, n] = ij.dataset.aooIjump.split('|'); const s0 = (+m || 0) * 60, M_ = mList && mList.find((q) => q.id === selM); if (hasRp(M_)) { goReplay(M_.folder, n, s0); return; } stopPb(); wExtra = 'lines'; mTab = 'march'; wStart = false; wT = [s0, s0 + 300]; if (n) { wPl = n; wPairs = null; wAll = false; wRngPl = false; wPbOnly = false; } else { wPl = ''; wAll = true; } pbT = s0; render(); try { rootEl.querySelector('[data-aoo-wsvg]').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (er) { /* egal */ } return; }
      if (e.target.closest('[data-aoo-wgath]')) { wGath = !wGath; render(); return; }
      if (e.target.closest('[data-aoo-warkl]')) { wArkL = !wArkL; render(); return; }
      const aks = e.target.closest('[data-aoo-warksel]'); if (aks) { wArkSel = +aks.dataset.aooWarksel; render(); return; }
      if (e.target.closest('[data-aoo-wafk]')) { wAfk = !wAfk; if (wAfk) wAfkS = DEF().afkS || 20; render(); return; }
      if (e.target.closest('[data-aoo-wafkg]')) { wAfkG = !wAfkG; render(); return; }
      if (e.target.closest('[data-aoo-wplclr]')) { wPl = ''; wPairs = null; wLife = -1; wInfo = null; render(); return; }
      if (e.target.closest('[data-aoo-wcardclr]')) { wCard = ''; render(); return; }
      if (e.target.closest('[data-aoo-wnpclr]')) { wNoteP = ''; render(); return; }
      if (e.target.closest('[data-aoo-sc]')) { scHover(e.target.closest('[data-aoo-sc]'), e.clientX); return; }
      if (e.target.closest('[data-aoo-sp]')) { spHover(e.target.closest('[data-aoo-sp]'), e.clientX); return; }
      const inb = e.target.closest('[data-aoo-info]'); if (inb) { e.preventDefault(); const h = inb.closest('.font-display') || inb.parentElement; let d = h.parentElement.querySelector(':scope > [data-aoo-infotx]'); if (d) d.remove(); else { d = document.createElement('div'); d.setAttribute('data-aoo-infotx', ''); d.setAttribute('data-aoo-hc', ''); d.className = 'text-[11px] text-sky-200 bg-sky-500/10 border border-sky-500/30 rounded-lg px-2 py-1 my-1'; d.textContent = inb.dataset.aooInfo; h.after(d); } return; }
      if (e.target.closest('[data-aoo-arr]')) { wArr = !wArr; render(); return; }
      const arrr = e.target.closest('[data-aoo-arrreset]'); if (arrr) { delete PREF.ord[arrr.dataset.aooArrreset]; savePref(); render(); return; }
      const mvs = e.target.closest('[data-aoo-mv]'); if (mvs) { moveSec(mvs.dataset.aooMv); return; }
      const colb = e.target.closest('[data-aoo-col]'); if (colb) { e.preventDefault(); const k = colb.dataset.aooCol; PREF.col[k] = !PREF.col[k]; if (!PREF.col[k]) delete PREF.col[k]; savePref(); render(); return; }
      const mbl = e.target.closest('[data-aoo-mbld]'); if (mbl) { wBld = wBld === mbl.dataset.aooMbld ? '' : mbl.dataset.aooMbld; render(); return; }
      if (e.target.closest('[data-aoo-wsadl]')) { wSadLine = !wSadLine; render(); return; }
      if (e.target.closest('[data-aoo-wboxreset]') && isLead && st) { delete st.box; changed(); render(); return; }
      const wpa = e.target.closest('[data-aoo-wpair]'); if (wpa) { const M = mList && mList.find((m) => m.id === selM); const all = M ? [...new Set(lives(M).filter((l) => l.n === wPl).map((l) => l.c1 + '|' + l.c2))] : []; let S_ = wPairs ? wPairs.slice() : all.slice(); const k = wpa.dataset.aooWpair, i = S_.indexOf(k); if (i >= 0) S_.splice(i, 1); else S_.push(k); wPairs = S_.length === all.length ? null : S_; render(); return; }
      const wl = e.target.closest('[data-aoo-wlife]'); if (wl) { const i = +wl.dataset.aooWlife; wLife = wLife === i ? -1 : i; wInfo = wLife < 0 ? null : { i, s: null }; render(); return; }
      if (e.target.closest('[data-aoo-wplay]')) { const M = mList && mList.find((m) => m.id === selM); if (!M) return; if (pbTimer) { stopPb(); render(); } else { if (pbT == null) pbT = (wT || [0])[0]; render(); startPb(M); const b = rootEl.querySelector('[data-aoo-wplay]'); if (b) b.textContent = WX().pause; } return; }
      const wms = e.target.closest('[data-aoo-wms]'); if (wms) { wMs = +wms.dataset.aooWms; render(); return; }
      const curM = () => mList && mList.find((m) => m.id === selM);
      const wfi = e.target.closest('[data-aoo-wfi]'); if (wfi) { wFi = +wfi.dataset.aooWfi; render(); return; }
      if (e.target.closest('[data-aoo-wark]')) { wArk = !wArk; render(); return; }
      if (e.target.closest('[data-aoo-wrole]')) { wRole = !wRole; render(); return; }
      if (e.target.closest('[data-aoo-wstart]')) { wStart = !wStart; stopPb(); if (wStart) { wAll = false; const M = curM(); pbT = M && M.x ? (M.x.s0 != null ? M.x.s0 : 0) : null; } else { wBallEdit = false; pbT = null; } render(); return; }
      if (e.target.closest('[data-aoo-wpbonly]')) { wPbOnly = !wPbOnly; render(); return; } if (false) { const M = curM(); const g = rootEl.querySelector('[data-aoo-pbl]'); if (M && g && pbT != null) g.innerHTML = pbLayer(M, pbT); const b = e.target.closest('[data-aoo-wpbonly]'); b.setAttribute('aria-pressed', String(wPbOnly)); return; }
      const wca = e.target.closest('[data-aoo-wcardall]'); if (wca) { wCardAll = wca.dataset.aooWcardall === '1'; render(); return; }
      const wcg = e.target.closest('[data-aoo-wcardgo]'); if (wcg) { wCard = wcg.dataset.aooWcardgo; wCardAll = false; mTab = 'pl'; stopPb(); render(); return; }
      const wcl = e.target.closest('[data-aoo-wcardlines]'); if (wcl) { const M = curM(), who = wcl.dataset.aooWcardlines; if (hasRp(M)) { goReplay(M.folder, who); return; } wExtra = 'lines'; wPl = who; wPairs = null; wLife = -1; wAll = false; wStart = false; mTab = 'march'; render(); return; }
      if (e.target.closest('[data-aoo-wnsave]')) { saveNote(selM); return; }
      if (e.target.closest('[data-aoo-wncopy]')) { const M = curM(); if (!M) return; const txt = noteText(M); const b = e.target.closest('[data-aoo-wncopy]'); const ok = () => { b.textContent = WX().copied; setTimeout(() => { b.textContent = WX().copy; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => {}); else { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (er) { /* egal */ } ta.remove(); } return; }
      const wnpg = e.target.closest('[data-aoo-wnpgo]'); if (wnpg) { wNoteP = wnpg.dataset.aooWnpgo; render(); return; }
      if (e.target.closest('[data-aoo-myedit]')) { myEdit = !myEdit; myMsg = ''; render(); return; }
      if (e.target.closest('[data-aoo-mysave]')) { saveMy(false); return; }
      if (e.target.closest('[data-aoo-mydef]')) { saveMy(true); return; }
      const mmv = e.target.closest('[data-aoo-mymv]'); if (mmv) { const [i, d] = mmv.dataset.aooMymv.split('|').map(Number); if (myLay && myLay[i]) { const it = myLay.splice(i, 1)[0]; const j = d <= -99 ? 0 : d >= 99 ? myLay.length : Math.max(0, Math.min(myLay.length, i + d)); myLay.splice(j, 0, it); } render(); return; }
      const mwd = e.target.closest('[data-aoo-mywd]'); if (mwd) { const i = +mwd.dataset.aooMywd; if (myLay && myLay[i]) myLay[i] = [myLay[i][0], myLay[i][1] === 'f' ? 'h' : 'f']; render(); return; }
      const mrm = e.target.closest('[data-aoo-myrm]'); if (mrm) { const i = +mrm.dataset.aooMyrm; if (myLay) myLay.splice(i, 1); render(); return; }
      if (e.target.closest('[data-aoo-wcmp]')) { wCmp = !wCmp; render(); return; }
      const wcc = e.target.closest('[data-aoo-wcmpcat]'); if (wcc) { const k = wcc.dataset.aooWcmpcat, i = wCmpCats.indexOf(k); if (i >= 0) wCmpCats.splice(i, 1); else wCmpCats.push(k); render(); return; }
      const mso = e.target.closest('[data-aoo-msort]'); if (mso) { mSort = mso.dataset.aooMsort; render(); return; }
      const mal = e.target.closest('[data-aoo-mal]'); if (mal) { mAl = mal.dataset.aooMal; render(); return; }
      const mpl = e.target.closest('[data-aoo-mpl]'); if (mpl) { mPl = mPl === mpl.dataset.aooMpl ? '' : mpl.dataset.aooMpl; render(); return; }
      if (e.target.closest('[data-aoo-test]')) { testMode = !testMode; LS.set('aoo_test', testMode ? '1' : ''); applyTest(); heatCache = []; selC = null; chSel = null; render(); return; }
      if (e.target.closest('[data-aoo-gall]')) { gAll = !gAll; render(); return; }
      const chm = e.target.closest('[data-aoo-chm]'); if (chm) { chMode = chm.dataset.aooChm; LS.set('aoo_chart', chMode); chSel = null; render(); return; }
      const chs = e.target.closest('[data-aoo-chs]'); if (chs) { chSel = chSel === chs.dataset.aooChs ? null : chs.dataset.aooChs; render(); return; }
      const mv = e.target.closest('[data-aoo-mvm]'); if (mv) { mvmOpen[mv.dataset.aooMvm] = !mvmOpen[mv.dataset.aooMvm]; render(); return; }
      if (e.target.closest('[data-aoo-fallp]')) { fAllP = !fAllP; render(); return; }
      const fk = e.target.closest('[data-aoo-fkind]'); if (fk) { fKind = fk.dataset.aooFkind; LS.set('aoo_fkind', fKind); render(); return; }
      if (e.target.closest('[data-aoo-fpopen]')) { fPOpen = !fPOpen; LS.set('aoo_fpopen', fPOpen ? '1' : '0'); render(); return; }
      const fso = e.target.closest('[data-aoo-fsort]'); if (fso) { fSort = fso.dataset.aooFsort; render(); return; }
      const mf = e.target.closest('[data-aoo-mf]'); if (mf && isLead && st) { const [k, n] = mf.dataset.aooMf.split('|'); const L = (st.mf[k] = st.mf[k] || []); const i = L.indexOf(n); if (i >= 0) L.splice(i, 1); else L.push(n); if (!L.length) delete st.mf[k]; changed(); render(); return; }
      const frw = e.target.closest('[data-aoo-frow]'); if (frw) { const k = frw.dataset.aooFrow; fOpenRow[k] = !fOpenRow[k]; render(); return; }
      const frs = e.target.closest('[data-aoo-frs]'); if (frs) { frSide = frs.dataset.aooFrs; render(); return; }
      const frk = e.target.closest('[data-aoo-frk]'); if (frk) { frKind = frk.dataset.aooFrk; render(); return; }
      const so2 = e.target.closest('[data-aoo-sopen]'); if (so2) { const k = so2.dataset.aooSopen; sOpen[k] = !sOpen[k]; render(); return; }
      // Spiele
      const o = e.target.closest('[data-aoo-open]'); if (o) { openG[o.dataset.aooOpen] = !openG[o.dataset.aooOpen]; render(); return; }
      const so = e.target.closest('[data-aoo-sort]'); if (so) { const [id, k] = so.dataset.aooSort.split(':'); sortBy[id] = k; render(); return; }
      const al = e.target.closest('[data-aoo-ally]'); if (al) { const [id, a] = al.dataset.aooAlly.split(':'); filt[id] = Object.assign({ q: '' }, filt[id], { ally: Number(a) }); render(); }
    });
    el.addEventListener('toggle', (e) => { const d = e.target; if (d && d.dataset && d.dataset.aooOk) { PREF.open[d.dataset.aooOk] = d.open; savePref(); } }, true);
    // Übereinanderliegende Punkte: mehrmals auf dieselbe Stelle tippen = der nächste darunter kommt dran
    let cyc = { x: 0, y: 0, t: 0, n: 0 };
    const STK = '[data-aoo-wdot],[data-aoo-wtph],[data-aoo-wlife],[data-aoo-grss],[data-aoo-mbld]';
    el.addEventListener('click', (e) => { if (!e.isTrusted || !e.target.closest || !e.target.closest(STK)) return;
      const L = []; document.elementsFromPoint(e.clientX, e.clientY).forEach((n) => { const k = n.closest && n.closest(STK); if (k && !L.includes(k)) L.push(k); });
      const same = Math.hypot(e.clientX - cyc.x, e.clientY - cyc.y) < 8 && Date.now() - cyc.t < 5000; cyc = { x: e.clientX, y: e.clientY, t: Date.now(), n: same ? cyc.n + 1 : 0 };
      if (L.length < 2 || !cyc.n) return; const tgt = L[cyc.n % L.length]; e.stopImmediatePropagation(); e.preventDefault();
      tgt.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY })); }, true);
    el.addEventListener('pointermove', (e) => { if (!e.target.closest) return; const sv = e.target.closest('[data-aoo-sc]'); if (sv) scHover(sv, e.clientX); const sp = e.target.closest('[data-aoo-sp]'); if (sp) spHover(sp, e.clientX); const mc_ = e.target.closest('[data-aoo-mcs]'); if (mc_) mcHover(mc_, e.clientX); });
    el.addEventListener('submit', (e) => {
      if (e.target.matches('[data-aoo-warkcf]')) { e.preventDefault(); if (!isLead || !st) return; const M = mList && mList.find((m) => m.id === selM); if (!M || wArkI < 0) return; const v = e.target.querySelector('[name="mc"]').value.trim();
        let sec = null; if (v) { sec = clkToSec(M, v); if (sec == null) { UI.alert(EN() ? 'Please enter the time like 21:30:05.' : 'Bitte die Uhrzeit so eingeben: 21:30:05', { title: UI.t('Uhrzeit nicht erkannt', 'Time not recognized') }); return; } }
        if (st.arkCall && st.arkCall[selM]) { const lc = Object.assign({}, st.arkCall[selM]); delete lc[wArkI]; st.arkCall[selM] = lc; }
        st.arkCfg = st.arkCfg || {}; const o = Object.assign({}, st.arkCfg[selM] || {}); o[wArkI] = Object.assign({}, o[wArkI] || {}, { call: sec }); if (sec == null) delete o[wArkI].call; st.arkCfg[selM] = o; changed(); render(); return; }
      if (e.target.matches('[data-aoo-wmcf]')) { e.preventDefault(); if (!isLead || !st) return; const M = mList && mList.find((m) => m.id === selM); if (!M || wFi < 0) return; const v = e.target.querySelector('[name="mc"]').value.trim();
        st.midCall = st.midCall || {}; const o = Object.assign({}, st.midCall[selM] || {}); if (!v) delete o[wFi]; else { const sec = clkToSec(M, v); if (sec == null) { UI.alert(EN() ? 'Please enter the time like 21:30:05.' : 'Bitte die Uhrzeit so eingeben: 21:30:05', { title: UI.t('Uhrzeit nicht erkannt', 'Time not recognized') }); return; } o[wFi] = sec; } st.midCall[selM] = o; changed(); render(); return; }
      if (e.target.matches('[data-aoo-kdopen]')) { e.preventDefault(); const v = e.target.querySelector('[name="kd"]').value; switchKd(v); return; }
      if (e.target.matches('[data-aoo-planset]') && isLead && st) {
        e.preventDefault(); const id = planFromLink(e.target.querySelector('[name="plan"]').value);
        if (!id) { UI.alert(EN() ? 'That is not a Google Slides link.' : 'Das ist kein Google-Slides-Link.', { title: UI.t('Link nicht erkannt', 'Link not recognized') }); return; }
        st.planId = id; planText = null; planErr = false; planEdit = false; changed(); render(); return;
      }
      const f = e.target;
      if (f.matches('[data-aoo-find]')) { e.preventDefault(); planQuery = f.querySelector('[data-aoo-me]').value; LS.set('aoo_me', planQuery); paintTasks(); return; }
      if (f.matches('[data-aoo-add]') && isLead) {
        e.preventDefault();
        const name = fv(f, 'name').trim(); if (!name) return;
        const tr = {}; TROOPS.forEach(([k]) => { tr[k] = parseNum(fv(f, k)); });
        st.players.push(norm({ players: [{ name, gid: fv(f, 'gid').trim(), team: fv(f, 'team'), marches: Number(fv(f, 'marches')), tr }] }).players[0]);
        changed(); render();
        const n = el.querySelector('[data-aoo-add] [name="name"]'); if (n) n.focus();
        return;
      }
      if (f.matches('[data-aoo-gadd]') && isLead) {
        e.preventDefault();
        const p = findP(fv(f, 'p')); if (!p || !selB) return;
        const i = Number(fv(f, 'm')) || 0;
        p.m[i] = { t: 'garrison', b: selB, n: p.m[i].n || '' };
        changed(); repaintMap();
      }
    });
    el.addEventListener('change', (e) => {
      if (sub === 'gather' && gatherChange(e)) return;
      if (e.target.matches && e.target.matches('[data-aoo-kd]')) { switchKd(e.target.value); return; }
      if (e.target.matches && e.target.matches('[data-aoo-dlfile]') && accInfo().admin) { const f = e.target.files && e.target.files[0]; e.target.value = ''; dlUpload(f); return; }
      const x = e.target;
      if (x.matches('[data-aoo-gadd] [name="p"]')) { fillMarchSelect(x.form); return; }
      if (x.matches('[data-aoo-tpshow]')) { showTp = x.checked; LS.set('aoo_tpshow', showTp ? '1' : '0'); repaintMap(); return; }
      if (x.matches('[data-aoo-selpl]')) { selPl = x.value; repaintMap(); const mt = rootEl.querySelector('[data-aoo-mytasks]'); if (mt) mt.innerHTML = myTasks(T()); return; }
      if (x.matches('[data-aoo-tpp]')) { tpPlayer = x.value; render(); return; }
      if (x.matches('[data-aoo-heatp]')) { heatP = x.value; selC = null; repaintMap(); return; }
      if (x.matches('[data-aoo-side]') && isLead && st) { st.side = x.value; changed(); repaintMap(); return; }
      if (x.matches('[data-aoo-mup]') && x.files && x.files[0]) { uploadMatch(x.files[0]); return; }
      if (x.matches('[data-aoo-rpup]') && x.files && x.files.length) { uploadReplay(x.files); return; }
      if (x.matches('[data-aoo-wpl]')) { wPl = x.value; wPairs = []; wLife = -1; wInfo = null; wPbOnly = true; render(); return; }
      if (x.matches('[data-aoo-warkcfg]') && isLead && st && wArkI >= 0) { st.arkCfg = st.arkCfg || {}; const o = Object.assign({}, st.arkCfg[selM] || {}); o[wArkI] = Object.assign({}, o[wArkI] || {}, { [x.dataset.aooWarkcfg]: Math.max(0, +x.value || 0) }); st.arkCfg[selM] = o; changed(); render(); return; }
      if (x.matches('[data-aoo-def]') && isLead && st) { st.def = Object.assign({}, st.def || {}, { [x.dataset.aooDef]: Math.max(0, +x.value || 0) }); if (x.dataset.aooDef === 'afkS') wAfkS = Math.max(5, +x.value || 20); changed(); render(); return; }
      if (x.matches('[data-aoo-wafks]')) { wAfkS = Math.max(5, +x.value || 20); render(); return; }
      if (x.matches('[data-aoo-warkwin]') && isLead && st) { st.arkWin = Math.max(0, Math.min(15, +x.value || 0)); changed(); render(); return; }
      if (x.matches('[data-aoo-wstartmin]')) { wStartMin = +x.value || 5; stopPb(); const M = mList && mList.find((m) => m.id === selM); pbT = M && M.x ? (M.x.s0 != null ? M.x.s0 : 0) : null; render(); return; }
      if (x.matches('[data-aoo-wballlane]')) { wBallLane = +x.value; return; }
      if (x.matches('[data-aoo-wbox]') && isLead && st) { const B = Object.assign({}, boxCur()); let w = B.s1 - B.s0, l = B.d1 - B.d0, cs = (B.s0 + B.s1) / 2, cd = (B.d0 + B.d1) / 2; const v = +x.value, k = x.dataset.aooWbox;
        if (k === 'w') w = v; if (k === 'l') l = v; if (k === 'cs') cs = v; if (k === 'cd') cd = v; st.box = { s0: Math.round(cs - w / 2), s1: Math.round(cs + w / 2), d0: Math.round(cd - l / 2), d1: Math.round(cd + l / 2) }; changed(); render(); return; }
      if (x.matches('[data-aoo-wpbspd]')) { wPbSpd = +x.value || 1; return; }
      if (x.matches('[data-aoo-wcard]')) { wCard = x.value.trim(); render(); return; }
      if (x.matches('[data-aoo-wnp]')) { wNoteP = x.value.trim(); render(); return; }
      if (x.matches('[data-aoo-wcmdq]')) { wCmdQ = x.value; wCmdOpen = true; render(); return; }
      if (x.matches('[data-aoo-wcmda],[data-aoo-wcmdr]')) { if (!isLead || !st) return; st.cmdT = st.cmdT || {}; const n = x.dataset.aooWcmda || x.dataset.aooWcmdr; const o = Object.assign({}, st.cmdT[n] || {}); if (x.dataset.aooWcmda != null) o.a = x.value ? +x.value : undefined; else o.r = x.value || undefined; st.cmdT[n] = o; wCmdOpen = true; changed(); return; }
      if (x.matches('[data-aoo-myadd]')) { if (x.value) { myLay = (myLay || []).concat([[x.value, 'h']]); } render(); return; }
      if (x.matches('[data-aoo-wcmpa]')) { wCmpA = x.value; wCmpTa = 0; render(); return; }
      if (x.matches('[data-aoo-wcmpb]')) { wCmpB = x.value; wCmpTb = 0; render(); return; }
      if (x.matches('[data-aoo-wcmpta]')) { wCmpTa = +x.value; render(); return; }
      if (x.matches('[data-aoo-wcmptb]')) { wCmpTb = +x.value; render(); return; }
      if (x.matches('[data-aoo-wt0],[data-aoo-wt1]')) { const M = mList && mList.find((m) => m.id === selM); const end = M && M.x ? M.x.end : 3600; const r = wT || [0, end]; const v = +x.value * 60; wT = x.matches('[data-aoo-wt0]') ? [Math.min(v, r[1]), r[1]] : [r[0], Math.max(r[0], Math.min(end, v))]; if (pbT != null) pbT = Math.max(wT[0], Math.min(wT[1], pbT)); render(); return; }
      if (x.matches('[data-aoo-mroutesel]')) { mRoute = x.value; if (mRoute) mT = [0, 60]; render(); return; }
      if (x.matches('[data-aoo-mt0],[data-aoo-mt1]')) { const v = +x.value; if (x.matches('[data-aoo-mt0]')) mT = [Math.min(v, mT[1]), mT[1]]; else mT = [mT[0], Math.max(v, mT[0])]; render(); return; }
      if (x.matches('[data-aoo-prof]')) { profP = x.value; LS.set('aoo_prof', profP); render(); return; }
      if (x.matches('[data-aoo-trmin]')) { trMin = Number(x.value); render(); return; }
      if (x.matches('[data-aoo-swthr]')) { swThr = Number(x.value); LS.set('aoo_swthr', String(swThr)); selC = null; render(); return; }
      if (!st || !isLead) return;
      if (x.matches('[data-aoo-teams]')) { st.teams = Number(x.value); changed(); render(); return; }
      if (st && isLead) {
        if (x.dataset.aooEtpn != null) { const k = x.dataset.aooEtpn; (k[0] === 'f' ? st.etp.f : st.etp.g)[+k.slice(1)].p = x.value.trim(); changed(); repaintMap(); return; }
        if (x.dataset.aooEtpc != null && x.tagName === 'SELECT') { const k = x.dataset.aooEtpc; (k[0] === 'f' ? st.etp.f : st.etp.g)[+k.slice(1)].c = x.value; changed(); repaintMap(); return; }
        if (x.dataset.aooOtpp) { const [b, i] = x.dataset.aooOtpp.split(':'); st.otp[b][+i].p = x.value.trim(); changed(); repaintMap(); return; }
        if (x.dataset.aooOtpt) { const [b, i] = x.dataset.aooOtpt.split(':'); st.otp[b][+i].t = x.value.trim(); changed(); repaintMap(); return; }
        if (x.dataset.aooOtpok) { const [b, i] = x.dataset.aooOtpok.split(':'); st.otp[b][+i].ok = x.checked; changed(); repaintMap(); return; }
      }
      if (x.matches('[data-aoo-midt]')) { const L = x.dataset.aooMidt; st.mid = st.mid.filter((y) => y !== L); if (x.checked) st.mid.push(L); st.mid.sort(); changed(); render(); return; }
      if (x.matches('[data-aoo-split]')) { st.split = x.value === '3' ? '3' : '5'; changed(); render(); return; }
      if (x.matches('[data-aoo-zone]')) { st.zones[x.dataset.aooZone] = x.value; if (!x.value) delete st.zones[x.dataset.aooZone]; changed(); repaintMap(); return; }
      if (x.matches('[data-aoo-bt]')) { st.bt[x.dataset.aooBt] = x.value; if (!x.value) delete st.bt[x.dataset.aooBt]; changed(); repaintMap(); return; }
      if (x.matches('[data-aoo-lane]')) { st.lanes[x.dataset.aooLane] = x.value; if (!x.value) delete st.lanes[x.dataset.aooLane]; changed(); repaintMap(); return; }
      if (x.dataset.aooPf) {
        const [k, f] = x.dataset.aooPf.split(':'); const p = findP(k); if (!p) return;
        p[f] = f === 'marches' ? Math.min(5, Math.max(1, Number(x.value))) : x.value.trim();
        changed(); if (f === 'team' || f === 'marches') render(); return;
      }
      if (x.dataset.aooTr) { const [k, f] = x.dataset.aooTr.split(':'); const p = findP(k); if (!p) return; p.tr[f] = parseNum(x.value); x.value = p.tr[f] ? short(p.tr[f]) : ''; changed(); refreshCards(); return; }
      if (x.dataset.aooMt) { const [k, i] = x.dataset.aooMt.split(':'); const p = findP(k); if (!p) return; p.m[i].t = x.value; changed(); render(); return; }
      if (x.dataset.aooMr) { const [k, i] = x.dataset.aooMr.split(':'); const p = findP(k); if (!p) return; p.m[i].rm = x.value; changed(); return; }
      if (x.dataset.aooPmid) { const p = findP(x.dataset.aooPmid); if (!p) return; p.mid = x.checked; changed(); refreshCards(); return; }
      if (x.dataset.aooMb) { const [k, i] = x.dataset.aooMb.split(':'); const p = findP(k); if (!p) return; p.m[i].b = x.value; changed(); return; }
      if (x.dataset.aooMn) { const [k, i] = x.dataset.aooMn.split(':'); const p = findP(k); if (!p) return; p.m[i].n = x.value.trim(); changed(); }
    });
    const dz = (e) => e.target.closest && e.target.closest('[data-aoo-drop]');
    el.addEventListener('dragover', (e) => { const z = dz(e); if (!z) return; e.preventDefault(); z.classList.add('border-gold-400', 'bg-gold-500/10'); });
    el.addEventListener('dragleave', (e) => { const z = dz(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('border-gold-400', 'bg-gold-500/10'); });
    el.addEventListener('drop', async (e) => { const z = dz(e); if (!z) return; e.preventDefault(); z.classList.remove('border-gold-400', 'bg-gold-500/10'); if (mUp && mUp.st) return;
      const fs = await dropFiles(e.dataTransfer); if (fs.length === 1 && /\.xlsx$/i.test(fs[0].name)) uploadMatch(fs[0]); else uploadReplay(fs); });
    el.addEventListener('input', (e) => {
      const wn = e.target.closest('[data-aoo-wnote],[data-aoo-wnpt]');
      if (wn) { const N = NOTES[selM]; if (!N) return; if (wn.matches('[data-aoo-wnote]')) N.t = wn.value; else { N.p = N.p || {}; N.p[wNoteP] = wn.value; } N.st = 'dirty'; paintNote(selM); clearTimeout(noteTimer); noteTimer = setTimeout(() => saveNote(selM), 4000); return; }
      const pbs = e.target.closest('[data-aoo-wpbt]');
      if (pbs) { const M = mList && mList.find((m) => m.id === selM); if (!M) return; stopPb(); pbT = +pbs.value; const g = el.querySelector('[data-aoo-pbl]'); if (g) g.innerHTML = pbLayer(M, pbT); const b = el.querySelector('[data-aoo-wplay]'); if (b) b.textContent = WX().play; return; }
      const tr = e.target.closest('[data-aoo-tfrom],[data-aoo-tto]');
      if (tr) { stopPlay(); const v = Number(tr.value); if (tr.matches('[data-aoo-tfrom]')) tFrom = Math.min(v, tTo); else tTo = Math.max(v, tFrom); paintTime(); return; }
      const mq = e.target.closest('[data-aoo-mq]');
      if (mq) { mQ = mq.value; const pos = mq.selectionStart; render(); const n = el.querySelector('[data-aoo-mq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } return; }
      const fq = e.target.closest('[data-aoo-fq]');
      if (fq) { fQ = fq.value; const pos = fq.selectionStart; render(); const n = el.querySelector('[data-aoo-fq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } return; }
      const q = e.target.closest('[data-aoo-q]'); if (!q) return;
      const id = q.dataset.aooQ; filt[id] = Object.assign({ ally: 0 }, filt[id], { q: q.value });
      const pos = q.selectionStart; render();
      const n = el.querySelector(`[data-aoo-q="${id}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
    });
  }
  function refreshCards() {   // Team-Karten neu, ohne die Eingabefelder zu stören
    const t = T(); const grid = rootEl.querySelector('[data-aoo-teams]')?.closest('div')?.nextElementSibling;
    if (grid) grid.innerHTML = LETTERS.slice(0, st.teams).split('').map((L) => teamCard(L, t)).join('') + midCard(t);
  }

  function injectCss() {
    if (document.getElementById('aoo-css')) return;
    const s = document.createElement('style'); s.id = 'aoo-css';
    s.textContent = `.aoo-fs:fullscreen{background:#07090d;padding:14px;height:100vh;width:100vw;grid-template-columns:1fr 22rem;overflow:hidden}
      .aoo-fs:fullscreen .aoo-fs-main{height:100%;min-height:0}
      .aoo-fs:fullscreen .aoo-ratio{display:none}
      .aoo-fs:fullscreen .aoo-frame{height:100%}
      .aoo-fs:fullscreen .aoo-fs-side{height:100%;overflow-y:auto}
      .aoo-fs:fullscreen [data-aoo-tasks]{max-height:none!important}
      .aoo-fs:fullscreen .aoo-fs-only{display:inline-block!important}
      .aoo-fs:fullscreen .aoo-mapbox svg{max-height:calc(100vh - 80px);width:auto;max-width:100%;margin:0 auto}
      .aoo-bld:hover circle:first-child{fill-opacity:.3}
      .aoo-gf{position:relative;flex:none}
      #aooView .text-slate-500{color:#8b9ab0}#aooView .text-slate-600{color:#7f8da3}
      @media (pointer:coarse){#aooView [data-aoo-ijump],#aooView [data-aoo-mdel],#aooView [data-aoo-mcat],#aooView [data-aoo-wcardgo],#aooView [data-aoo-mal],#aooView [data-alc-go],#aooView [data-aoo-chs],#aooView [data-aoo-wfi],#aooView [data-aoo-wms],#aooView [data-aoo-arr],#aooView [data-aoo-mvm],#aooView [data-aoo-fopen],#aooView [data-aoo-mtab],#aooView [data-aoo-warki],#aooView [data-aoo-warksel],#aooView summary{min-height:30px;display:inline-flex;align-items:center;padding-top:.2rem;padding-bottom:.2rem}#aooView [data-aoo-col]{min-width:30px;min-height:30px;display:inline-grid;place-items:center}#aooView [data-aoo-mdel],#aooView [data-aoo-ijump]{min-width:34px;justify-content:center}#aooView select,#aooView [data-alp-more]{min-height:32px}}
      .aoo-gt{position:absolute;bottom:2%;left:50%;transform:translateX(-50%);font-weight:900;line-height:1;color:#fde68a;text-shadow:0 0 3px #000,0 0 2px #000;pointer-events:none}
      .aoo-gs{position:absolute;top:8%;right:8%;pointer-events:none;filter:drop-shadow(0 0 2px #000)}
      .aoo-gf>div{position:absolute;width:var(--d);height:var(--d);display:grid;place-items:center}
      .aoo-gf>div>i{width:64%;height:64%;transform:rotate(45deg);border:2px solid #e0a91b;border-radius:5px;background:linear-gradient(135deg,#8a6416,#3b2a0a);overflow:hidden;display:grid;place-items:center;box-shadow:0 0 0 1px #000}
      .aoo-gf>div>i>*{transform:rotate(-45deg);width:135%;height:135%;object-fit:contain;display:grid;place-items:center;font-style:normal}
      .aoo-dias{display:flex;flex-wrap:wrap;gap:6px;padding:6px 4px 4px}
      .aoo-dia{width:30px;height:30px;transform:rotate(45deg);border:1.5px solid #e0a91b;border-radius:6px;background:linear-gradient(135deg,#1e293b,#0b0f19);display:grid;place-items:center;overflow:hidden;margin:3px}
      .aoo-dia>*{transform:rotate(-45deg);max-width:34px;max-height:34px}
      .aoo-dia img{width:30px;height:30px;object-fit:contain}
      .aoo-dia-arm{border-color:#f97316}
      .aoo-dia-arm b{position:absolute;font-size:9px;color:#fff;text-shadow:0 0 3px #000;transform:rotate(-45deg) translate(9px,9px)}
      .aoo-vth{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;font-size:11px;font-weight:600;padding:6px 3px;margin:0 1px;border-radius:6px;max-height:7.5rem;overflow:hidden;text-overflow:ellipsis;min-width:28px;display:flex;align-items:center}
      .aoo-sticky{position:sticky;left:0;z-index:1;background:#0d1320}
      @media (max-width:1023px){.aoo-fs:fullscreen{grid-template-columns:1fr;grid-template-rows:1fr auto}.aoo-fs:fullscreen .aoo-fs-side{max-height:40vh}}`;
    document.head.appendChild(s);
  }

  function init(R) {
    if (!R || R.__aooInit) return; R.__aooInit = true; R0 = R;
    injectCss();
    let sec = document.getElementById('aooView');
    if (!sec) {
      sec = document.createElement('section'); sec.id = 'aooView'; sec.className = 'hidden space-y-6';
      const after = document.getElementById('kingdomView');
      if (after && after.parentNode) after.parentNode.insertBefore(sec, after.nextSibling); else document.body.appendChild(sec);
    }
    rootEl = sec; rootEl.setAttribute('translate', 'no');
    bind(rootEl);

    // Knopf oben in der Mitte direkt neben „My Kingdom“
    const slot = document.getElementById('kingdomSlot'), kTab = document.getElementById('kingdomTab');
    let tab = document.getElementById('aooTab');
    if (!tab && slot) {
      slot.classList.add('flex', 'gap-2');
      if (kTab) { kTab.classList.remove('sm:min-w-[17rem]'); kTab.classList.add('sm:min-w-[13rem]', 'flex-1', 'sm:flex-none'); }
      tab = document.createElement('button'); tab.type = 'button'; tab.id = 'aooTab';
      tab.className = 'main-tab seg-btn relative flex-1 sm:flex-none sm:min-w-[9rem] rounded-xl border border-gold-500/40 bg-ink-950 px-6 py-3.5 font-display text-lg tracking-wide text-gold-200 hover:border-gold-400 transition';
      tab.dataset.view = 'aoo'; tab.setAttribute('role', 'tab'); tab.setAttribute('aria-pressed', 'false'); tab.setAttribute('translate', 'no');
      tab.innerHTML = `🏺 <span data-aoo-tab>${T().tab}</span>`;
      if (kTab && kTab.parentNode === slot) slot.insertBefore(tab, kTab.nextSibling); else slot.appendChild(tab);
    }
    if (tab) tab.onclick = () => { R.view = 'aoo'; R.applyView && R.applyView(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    if (rpOpen) {   // geteilter Replay-Link: Kingdom aus der ID, Replay-Bereich öffnen
      const kd = String(rpOpen.id).split('_')[0]; if (/^\d+$/.test(kd)) LS.set('aoo_kd', kd);
      sub = 'replay'; LS.set('aoo_sub', 'replay');
      setTimeout(() => { R.view = 'aoo'; R.applyView && R.applyView(); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* egal */ } }, 600);
    }

    R.VIEW_EL.aoo = 'aooView';
    try { NP.init(); } catch (e) { console.error('AoO Notizblock', e); }
    if (!R.MAIN_VIEWS.includes('aoo')) R.MAIN_VIEWS.push('aoo');
    document.addEventListener('rok:arkdl', () => { if (R.view === 'aoo') render(); });
    R.viewHooks.aoo = () => { if (!KD) pickKd(); checkLead(); loadState(false); loadAdminKds(); render(); };
    window.addEventListener('langchange', () => { const s = document.querySelector('[data-aoo-tab]'); if (s) s.textContent = T().tab; if (R.view === 'aoo') render(); });
    // Stand anderer Leader alle 20 s nachladen (nicht während man tippt)
    setInterval(() => {
      if (R.view !== 'aoo' || !(sub === 'players' || sub === 'map') || document.visibilityState !== 'visible' || dirty) return;
      const a = document.activeElement; if (a && rootEl.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return;
      const before = JSON.stringify(st); loadStateQuiet().then(() => { if (JSON.stringify(st) !== before) { if (sub === 'map') repaintMap(); else render(); } });
    }, 20000);

    let last = null; try { last = localStorage.getItem('rok_view'); } catch (e) {}
    if (R.view === 'aoo' || last === 'aoo') { R.view = 'aoo'; R.applyView && R.applyView(); }
    if (APP_Q) {                                     // v1.8.6/1.8.9: Replay aus der App – AoO-Seite erzwingen, auch wenn danach etwas anderes die Startseite zeigt
      const go = () => { if (R.view !== 'aoo') { R.view = 'aoo'; R.applyView && R.applyView(); } window.scrollTo({ top: 0 }); };
      go(); [300, 1000, 2500, 5000].forEach((t) => setTimeout(go, t)); setTimeout(appBridge, 700);
    }
  }
  async function loadStateQuiet() {
    const sb = db(); if (!sb || noTable) return;
    if (!KD) return; const kd = KD;
    try { const r = await sb.from('aoo_state').select('data').eq('id', kd).maybeSingle(); if (!r.error && !dirty && kd === KD) st = norm(r.data && r.data.data); } catch (e) {}
  }

  window.AOO = { state: () => st, findTasks: (q) => (planText ? findTasks(q) : null) };

  // ---------- Einhängen: nach dem Start von scanner.js ----------
  const tryInit = () => { if (window.Rok && window.Rok.VIEW_EL && window.Rok.viewHooks) { try { init(window.Rok); } catch (e) { console.error('Modul aoo', e); } return true; } return false; };
  if (!tryInit()) {
    const orig = window.RokApp;
    if (typeof orig === 'function') window.RokApp = function () { const r = orig.apply(this, arguments); tryInit(); return r; };
    document.addEventListener('rok:view', function once() { if (tryInit()) document.removeEventListener('rok:view', once); });
    document.addEventListener('DOMContentLoaded', () => { tryInit(); });
  }
})();

