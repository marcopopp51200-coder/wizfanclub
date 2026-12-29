// Wiz fan Club – Showcases (Seite im Profil-Menü zwischen KvK und Language)
// Bereiche: Gear Showcase (Editor aus showcase.js) · Charakter Showcase · KvK Showcase (KvKs + Bilanz-Bild) · AoO Showcase (Ark-of-Osiris-Karte) · Playercard (alles auf einer Karte)
// Alles hier bearbeiten und ins Profil laden. Läuft innerhalb von RokApp (scanner.js); R = geteilter Kontext (window.Rok).
// Supabase: leaderboard.kvk_card (text) · leaderboard.aoo_card (jsonb) · leaderboard.player_card (jsonb)
window.RokMods = window.RokMods || {};
window.RokMods.showcases = (R) => {
  const $ = R.$, esc = R.esc, A = window.RokAuth, root = $('showcasesView');
  const AOO_ROLES = ['Rally-Lead', 'Garnison', 'Feld / Open Field', 'Flanke & Support', 'Fresh / Fresh-Lead', 'Scout'];
  const AOO_BG = { nile: 'linear-gradient(135deg,#0b2a4a,#0c1019 60%,#3a2706)', gold: 'linear-gradient(135deg,#5a3d08,#0c1019 65%)', jade: 'linear-gradient(135deg,#0d3b2e,#0c1019 65%)', blood: 'linear-gradient(135deg,#5a0f15,#0c1019 65%)', night: 'linear-gradient(135deg,#1e1b4b,#0c1019 65%)' };
  const st = { tab: 'gear', aoo: null, msg: ['', ''], busy: false };
  // Englische Texte der Playercard (Deutsch → Englisch); alles andere steht in i18n.js – vorhandene Einträge bleiben unverändert
  if (window.I18N && I18N.translations) {
    const have = I18N.translations.en.texts, add = {
      'Gear, KvK, Ark of Osiris und deine Playercard – hier bearbeiten und ins Profil laden': 'Gear, KvK, Ark of Osiris and your playercard – edit here and load into your profile',
      'Kill-Punkte': 'Kill points', 'Energie': 'Power', 'Verdienst': 'Acclaim', 'Trade': 'Trade', 'Bester Tag': 'Best day', 'Kampfzeit': 'Fighting time', 'Siege': 'Wins', 'Rekorde': 'Records', 'Alleinherrscher': 'Autarch',
      'Einheiten getötet': 'Units killed', 'Einheiten geheilt': 'Units healed', 'Verlorenes Königreich': 'Lost Kingdom', 'Noch keine KvK- oder Ark-Werte': 'No KvK or Ark values yet', '↻ Karte umdrehen': '↻ Flip card',
      'Nochmal laden': 'Load again', 'Karte wird geladen …': 'Loading card …', 'Bild': 'Image', 'Sets kommen aus deinem Gear Showcase und bleiben auf der Karte immer aktuell': 'Sets come from your gear showcase and always stay up to date on the card',
      'Dieses Set ist in deinem Gear Showcase privat. Andere sehen hier stattdessen ein freigegebenes Set, deinen City-Skin oder dein Profilbild.': 'This set is private in your gear showcase. Others see a shared set, your city skin or your profile picture here instead.',
      'City-Skin': 'City skin', 'Profilbild': 'Profile picture', 'Ausrüstung': 'Gear', 'Runensäulen': 'Rune pillars', 'Linien': 'Lines', 'Hintergrund': 'Background', 'Wie im Charakter Showcase': 'Same as in the character showcase',
      'Bewegung im Bild': 'Movement in the image', 'Aus': 'Off', '🔥 Glut': '🔥 Embers', '❄️ Schnee': '❄️ Snow', '✨ Sterne': '✨ Stars', 'Vorderseite': 'Front', 'Werte aus deinem Profil': 'Values from your profile', 'Kommandanten': 'Commanders',
      'Rahmen nach Kill-Punkten': 'Frame by kill points', 'Fortgeschritten': 'Advanced', 'Episch': 'Epic', 'Legendär': 'Legendary', 'Aus deiner KvK-History – für andere erst sichtbar, wenn du die Karte speicherst': 'From your KvK history – visible to others only after you save the card', 'zeigen': 'show',
      'Trag in deinem Profil deine Governor ID ein, dann erscheinen hier deine KvKs.': 'Enter your governor ID in your profile and your KvKs will appear here.', 'Noch kein gespeichertes KvK für deinen Account. Du kannst unten eines von Hand eintragen.': 'No saved KvK for your account yet. You can add one by hand below.',
      'KvK von Hand eintragen': 'Add a KvK by hand', 'von Hand': 'by hand', 'z. B. KvK 5 Heroic Anthem': 'e.g. KvK 5 Heroic Anthem', 'z. B. 850 Mio': 'e.g. 850 M', 'Verdienst (optional)': 'Acclaim (optional)', 'Hinzufügen': 'Add', 'Eintrag entfernen': 'Remove entry', 'Auf der Karte zählen': 'Count on the card',
      'Siege aus dem Profil, der Rest aus deinem AoO Showcase': 'Wins from your profile, the rest from your AoO showcase', 'Noch keine Siege eingetragen': 'No wins entered yet', '✎ AoO Showcase bearbeiten': '✎ Edit AoO showcase', 'Rest der Rückseite': 'Rest of the back', 'Rekorde (getötet, geheilt)': 'Records (killed, healed)', 'Motto': 'Motto',
      'z. B. Erst der Pass, dann der Kaffee': 'e.g. First the pass, then the coffee', '👤 Im Profil speichern': '👤 Save to profile', '⬇ Als Bild': '⬇ As image', '📰 Im Feed posten': '📰 Post to feed', '✕ Aus Profil entfernen': '✕ Remove from profile',
      'Noch nicht im Profil – nur du siehst diese Karte.': 'Not in your profile yet – only you can see this card.', 'Geändert – andere sehen noch die alte Karte, bis du speicherst.': 'Changed – others still see the old card until you save.',
      'In Supabase fehlt noch die Spalte player_card. Bis dahin bleibt die Karte nur für dich (SQL aus dem Chat ausführen, dann neu laden).': 'The column player_card is still missing in Supabase. Until then the card stays private (run the SQL from the chat, then reload).',
      'Für dich gespeichert. Andere sehen die Karte erst, wenn die Spalte player_card in Supabase angelegt ist (SQL aus dem Chat).': 'Saved for you. Others see the card once the column player_card exists in Supabase (SQL from the chat).',
      'Wird entfernt …': 'Removing …', 'Wird gespeichert …': 'Saving …', '✓ Aus dem Profil entfernt – dein Entwurf bleibt hier': '✓ Removed from profile – your draft stays here', '✓ Im Profil gespeichert': '✓ Saved to profile', 'Wird gepostet …': 'Posting …', 'Bild wird erstellt …': 'Creating image …', '✓ Im Feed gepostet': '✓ Posted to feed', '✓ Bild gespeichert': '✓ Image saved',
      'Playercard im Feed posten (beide Seiten als Bild).': 'Post your playercard to the feed (both sides as an image).', 'Text dazu (optional):': 'Text (optional):', 'Trag die Kill-Punkte als Zahl ein, z. B. 850 Mio.': 'Enter the kill points as a number, e.g. 850 M.',
      'Lava-Plateau': 'Lava plateau', 'Wasserfall-Plateau': 'Waterfall plateau', 'Wolken-Plateau': 'Cloud plateau', 'Burghof': 'Castle courtyard', 'Pagode': 'Pagoda', 'Thronsaal': 'Throne room', 'Dunkel': 'Dark', 'Deine KvKs': 'Your KvKs', 'Aus deiner KvK-History, nur für dich': 'From your KvK history, only for you', '🃏 Auf die Playercard': '🃏 Put on the playercard', 'Noch nicht gespeichert': 'Not saved yet', '✎ Bearbeiten': '✎ Edit' };
    Object.keys(add).forEach((k) => { if (have[k] == null) have[k] = add[k]; });
    I18N.translations.en.patterns.unshift([/^Kill-Punkte im (KvK.*)$/i, 'Kill points in $1'], [/^Kill-Punkte in (\d+) KvKs$/, 'Kill points in $1 KvKs'], [/^([\d.,]+) Siege$/, '$1 wins'], [/^Playercard im Feed posten \(beide Seiten als Bild\)\.\s+Text dazu \(optional\):$/, 'Post your playercard to the feed (both sides as an image).\n\nText (optional):'],
      [/^Noch ([\d.,]+)( Mrd\.| Mio\.| Tsd\.)? bis (Fortgeschritten|Elite|Episch|Legendär)$/, (m, n, u, r) => `${n}${{ ' Mrd.': ' B', ' Mio.': ' M', ' Tsd.': ' K' }[u] || ''} left to ${{ Fortgeschritten: 'Advanced', Elite: 'Elite', Episch: 'Epic', 'Legendär': 'Legendary' }[r]}`]);
  }
  let placeholder = null;   // Platz von #profShowcase im Profil (wird hierher verschoben und zurückgelegt)

  // ---------- Gear Showcase: Editor hierher holen / zurücklegen ----------
  function takeShowcase() {
    const sh = $('profShowcase'), host = $('scsGearHost'); if (!sh || !host || sh.parentElement === host) return;
    if (!placeholder) { placeholder = document.createComment('profShowcase'); sh.parentElement.insertBefore(placeholder, sh); }
    host.appendChild(sh); sh.classList.remove('hidden');
    const meta = A.ownMeta() || {}, g = A.govNow ? A.govNow() : {};
    R.renderShowcase(true, null, { name: R.PROFILE.name, avatar: meta.avatar, tag: meta.alliance_tag || '', ally: meta.alliance_name || '', kd: meta.kingdom || '', vip: null, power: g.energy ?? null, kp: g.kill_points ?? null, merit: null });
  }
  function giveBack() {
    const sh = $('profShowcase'); if (!sh || !placeholder || !placeholder.parentElement) return;
    if (sh.parentElement !== placeholder.parentElement) { placeholder.parentElement.insertBefore(sh, placeholder); }
  }
  document.addEventListener('rok:view', (ev) => { if (ev.detail !== 'showcases') giveBack(); });

  // ---------- AoO Showcase ----------
  const aooDefault = () => ({ wins: ((A.govNow && A.govNow().ark_wins) ?? (A.ownMeta() || {}).ark_wins) ?? null, mvp: null, role: '', cmds: [], motto: '', bg: 'nile' });
  const aooCur = () => st.aoo || (st.aoo = { ...aooDefault(), ...((A.ownMeta() || {}).aoo_card || {}) });
  const cmdOpt = (sel) => `<option value="">–</option>${R.COMMANDERS.filter((c) => c.r === 'legendary').map((c) => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}`;
  R.aooCardHTML = (c, big) => {   // auch im Profil und im Feed genutzt
    if (!c) return '';
    const cmds = (c.cmds || []).filter(Boolean).map((id) => { const m = R.COMMANDERS.find((x) => x.id === id); return m ? `<span class="inline-flex items-center gap-1.5 rounded-lg bg-ink-950/60 border border-sky-400/30 px-2 py-1"><img src="${R.cmdImg(id, true)}" alt="" class="w-7 h-7 rounded-full object-cover"><span class="text-xs">${esc(m.name)}</span></span>` : ''; }).join('');
    return `<div class="relative overflow-hidden rounded-2xl border border-sky-400/40 p-4 sm:p-5 text-slate-100" style="background:${AOO_BG[c.bg] || AOO_BG.nile}">
      <div class="flex items-start justify-between gap-3">
        <div><div class="text-[10px] uppercase tracking-[.3em] text-sky-300">Ark of Osiris</div><div class="font-display ${big ? 'text-2xl' : 'text-xl'} gold-text">🏛️ AoO Showcase</div></div>
        <div class="text-right"><div class="text-[10px] uppercase tracking-widest text-slate-400">Siege</div><div class="font-display text-3xl text-gold-300 tabular-nums">${c.wins != null ? R.fmt(+c.wins) : '–'}</div></div>
      </div>
      <div class="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        ${c.mvp != null && c.mvp !== '' ? `<span>⭐ <b class="tabular-nums">${R.fmt(+c.mvp)}</b> × MVP</span>` : ''}
        ${c.role ? `<span>🎯 ${esc(c.role)}</span>` : ''}
      </div>
      ${cmds ? `<div class="mt-3 flex flex-wrap gap-1.5">${cmds}</div>` : ''}
      ${c.motto ? `<div class="mt-3 text-sm italic text-slate-200">„${esc(c.motto)}“</div>` : ''}
      <div class="mt-3 text-[10px] text-slate-500">⚔️ Wiz fan Club</div>
    </div>`;
  };
  async function saveAoo(remove) {
    if (st.busy) return; st.busy = true; msg(remove ? 'Wird entfernt …' : 'Wird gespeichert …', 'busy');
    try {
      const c = remove ? null : aooCur();
      const ok = await A.saveAooCard(c); st.aooDirty = false;
      msg(ok ? (remove ? '✓ Aus dem Profil entfernt' : '✓ Im Profil gespeichert') : 'Lokal gespeichert · für andere erst sichtbar, wenn die Spalte aoo_card in Supabase angelegt ist', ok ? 'ok' : 'warn');
      if (remove) st.aoo = { ...aooDefault() };
    } catch (e) { msg('Speichern fehlgeschlagen: ' + (e.message || e), 'err'); }
    st.busy = false; render();
  }

  // ---------- Darstellung ----------
  const tabBtn = (k, lab) => `<button type="button" data-scs-tab="${k}" aria-pressed="${st.tab === k}" class="seg-btn rounded-lg px-4 py-2 text-sm font-semibold border border-ink-600 transition">${lab}</button>`;
  const inp = 'w-full bg-ink-950 border border-ink-600 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500';
  function kvkSection() {
    const img = (A.ownMeta() || {}).kvk_card;
    return kvkList() + `<div class="panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div><h3 class="font-display text-lg gold-text">🏁 KvK Showcase</h3><p class="text-xs text-slate-500">Dein KvK-Bilanz-Bild – wird im Profil zwischen Countdown und Showcase gezeigt</p></div>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-scs-kvk-edit class="text-xs px-3 py-1.5 rounded-lg border border-gold-500/50 text-gold-300 hover:bg-gold-500/10">✎ Bearbeiten (KvK → Stats → Bild)</button>
          ${img ? `<button type="button" data-scs-kvk-feed class="text-xs px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300">📰 Im Feed posten</button>
          <button type="button" data-scs-kvk-del class="text-xs px-3 py-1.5 rounded-lg border border-ink-600 text-slate-400 hover:border-red-400/60 hover:text-red-300">✕ Aus Profil entfernen</button>` : ''}
        </div></div>
      ${img ? `<img src="${esc(img)}" alt="KvK-Bilanz" class="w-full rounded-xl border border-gold-500/30">` : `<p class="text-sm text-slate-400 rounded-xl border border-dashed border-ink-600 p-6 text-center">Noch kein Bild. Im KvK-Bereich unter <b>Stats → Bild für dein Profil</b> gestalten und mit „Im Profil zeigen“ speichern.</p>`}
    </div>`;
  }
  // Gespeicherte KvKs aus der KvK-History (nur für einen selbst) – dieselben Werte nutzt die Playercard
  function kvkList() {
    if (!pc.loaded || !pc.hist.length) return '';
    const t = (l, v) => v ? `<span class="whitespace-nowrap"><span class="text-slate-500">${l}</span> <b class="tabular-nums text-slate-100">${v}</b></span>` : '';
    return `<div class="panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3"><div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="font-display text-lg gold-text">Deine KvKs</h3><p class="text-xs text-slate-500">Aus deiner KvK-History, nur für dich</p></div>
        <button type="button" data-scs-tab="card" class="text-xs px-3 py-1.5 rounded-lg border border-gold-500/50 text-gold-300 hover:bg-gold-500/10">🃏 Auf die Playercard</button></div>
      ${pc.hist.map((r) => `<div class="rounded-xl border border-ink-700 bg-ink-950/50 px-3 py-2.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm"><span class="min-w-[9rem]"><b class="text-white" translate="no">${esc(r.n || r.c)}</b> <span class="text-xs text-slate-500">${pcDate(r)}</span></span>
        ${t('Kill-Punkte', pcShort(r.kp))}${t('Trade', pcTrade(r.kp, r.ekp))}${t('Verdienst', r.ac ? pcShort(r.ac) : '')}${t('Bester Tag', r.day ? pcShort(r.day) : '')}${t('Kampfzeit', r.ms >= 36e5 ? Math.round(r.ms / 36e5) + ' Std.' : '')}</div>`).join('')}</div>`;
  }
  function aooSection() {
    const c = aooCur(), saved = !!(A.ownMeta() || {}).aoo_card;
    return `<div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start">
      <div class="panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div><h3 class="font-display text-lg gold-text">🏛️ AoO Showcase bearbeiten</h3><p class="text-xs text-slate-500">Ark of Osiris – Siege, Rolle, Lieblings-Kommandanten und Motto</p></div>
        <div class="grid grid-cols-2 gap-3">
          <label class="text-xs text-slate-400">🏆 Siege<input type="number" min="0" data-aoo="wins" value="${c.wins ?? ''}" class="mt-1 ${inp} text-right tabular-nums"></label>
          <label class="text-xs text-slate-400">⭐ MVP (Anzahl)<input type="number" min="0" data-aoo="mvp" value="${c.mvp ?? ''}" class="mt-1 ${inp} text-right tabular-nums"></label>
          <label class="text-xs text-slate-400 col-span-2">🎯 Rolle<select data-aoo="role" class="mt-1 ${inp}"><option value="">–</option>${AOO_ROLES.map((r) => `<option ${c.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
          <label class="text-xs text-slate-400">Kommandant 1<select data-aoo="cmd0" class="mt-1 ${inp}">${cmdOpt((c.cmds || [])[0])}</select></label>
          <label class="text-xs text-slate-400">Kommandant 2<select data-aoo="cmd1" class="mt-1 ${inp}">${cmdOpt((c.cmds || [])[1])}</select></label>
          <label class="text-xs text-slate-400 col-span-2">💬 Motto<input type="text" maxlength="80" data-aoo="motto" value="${esc(c.motto || '')}" placeholder="z. B. Erst die Ark, dann der Rest" class="mt-1 ${inp}"></label>
          <div class="col-span-2 text-xs text-slate-400">🖼️ Hintergrund<div class="mt-1 flex flex-wrap gap-1.5">${Object.keys(AOO_BG).map((k) => `<button type="button" data-aoo-bg="${k}" aria-pressed="${c.bg === k}" class="w-12 h-8 rounded-lg border-2 ${c.bg === k ? 'border-gold-400' : 'border-ink-600'}" style="background:${AOO_BG[k]}" title="${k}"></button>`).join('')}</div></div>
        </div>
        <div class="flex flex-wrap gap-2 pt-2 border-t border-ink-700">
          <button type="button" data-aoo-save ${st.busy ? 'disabled' : ''} class="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 font-semibold text-sm disabled:opacity-50">👤 Im Profil speichern</button>
          ${saved ? `<button type="button" data-aoo-feed class="text-xs px-3 py-2 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300">📰 Im Feed posten</button>
          <button type="button" data-aoo-del class="text-xs px-3 py-2 rounded-lg border border-ink-600 text-slate-400 hover:border-red-400/60 hover:text-red-300">✕ Aus Profil entfernen</button>` : ''}
        </div>
        <p id="scsAooDirty" class="text-xs text-amber-300 ${st.aooDirty ? '' : 'hidden'}">Noch nicht gespeichert</p>
        <div id="scsMsg" class="text-xs min-h-[1em]"></div>
      </div>
      <div id="scsAooPreview"><div class="text-[10px] uppercase tracking-widest text-slate-500 mb-2">👁 Vorschau</div>${R.aooCardHTML(c, true)}</div>
    </div>`;
  }
  // ---------- 🧍 Charakter Showcase: jedes Set als Bild mit Charakter, Hintergrund und Runensäulen ----------
  function charSection() {
    const all = R.scProfSets ? R.scProfSets().filter((p) => (R.GEAR_SLOTS || []).some((sl) => p.gear?.[sl.k]?.item)) : [];
    const list = all.filter((p) => !p.prof.hidden), hid = all.filter((p) => p.prof.hidden);
    if (!R.charBoardHTML) return '<p class="panel rounded-2xl p-6 text-sm text-slate-500 text-center">Der Craft-Bereich ist noch nicht geladen.</p>';
    const hidBar = hid.length ? `<div class="panel rounded-2xl p-3 flex flex-wrap items-center gap-2 text-xs text-slate-400"><span class="mr-1">🗑 Entfernt:</span>${hid.map((p) => `<button type="button" data-scp-unhide="${esc(p.scId + '|' + p.setId)}" class="px-2.5 py-1 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300" title="wieder anzeigen">↺ ${esc(p.name)}</button>`).join('')}</div>` : '';
    if (!list.length) return (all.length ? '<p class="panel rounded-2xl p-6 text-sm text-slate-500 text-center">Alle Charakter-Bilder sind entfernt – unten wieder anzeigen.</p>' : '<p class="panel rounded-2xl p-6 text-sm text-slate-500 text-center">Noch keine Sets mit Ausrüstung – zuerst im ⚔️ Gear Showcase Ausrüstung eintragen.</p>') + hidBar;
    const fi = 'w-full bg-ink-950 border border-ink-600 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-gold-500';
    const AT = { flag: '🚩', emblem: '🛡', scroll: '📜', instrument: '📯' };
    return `<p class="text-xs text-slate-500">Jedes Set aus deinem Gear Showcase als Charakter-Bild. Die Runensäulen kommen aus der „Rüstung“ im ⚔️ Gear Showcase: gewählte Armaments oder die goldenen/blauen Inschriften.</p>
      <div class="grid gap-5 md:grid-cols-2">${list.map((p) => { const id = esc(p.scId + '|' + p.setId), parts = (R.armParts ? R.armParts({ ...p.arm, order: p.prof.order }).map((q) => q.k) : Object.keys(AT).filter((k) => p.arm?.arms?.[k]));
        return `<section class="panel rounded-2xl p-4 flex flex-col gap-3" data-scp="${id}">
          <div class="flex items-baseline justify-between gap-2"><div class="font-display text-xl gold-text truncate" translate="no">${esc(p.name)}</div><span class="text-[11px] text-slate-500 truncate">${esc(p.scTitle || '')}</span></div>
          <div data-scp-img class="relative mx-auto w-full max-w-[460px] aspect-square">${R.scCharBoard ? R.scCharBoard(p.scId, p.setId, R.scProfCtxOf(p, st.scpEdit === id)) : R.charBoardHTML(p.gear, R.scProfCtxOf(p, st.scpEdit === id))}</div>
          ${st.scpEdit === id ? `<div class="rounded-xl border border-gold-500/40 bg-gold-500/5 p-3 grid gap-2 text-xs">
            <div class="text-slate-300">✥ Gelbe Punkte im Bild ziehen = wohin die Linien zeigen</div>
            ${[['bgY', '🖼 Hintergrund', -12, 12, 0.5, '↑ hoch · ↓ runter'], ['chY', '🧍 Charakter hoch/runter', -20, 20, 0.5, ''], ['chS', '🔍 Charakter-Größe', 0.7, 1.25, 0.01, '']].map(([k, l, lo, hi, step]) => `<label class="flex items-center gap-2"><span class="w-40 text-slate-400">${l}</span><input type="range" data-scp-adj="${k}" min="${lo}" max="${hi}" step="${step}" value="${p.prof[k]}" class="flex-1 accent-yellow-500"><span class="w-10 text-right tabular-nums text-gold-200">${k === 'chS' ? Math.round(p.prof[k] * 100) + '%' : p.prof[k]}</span></label>`).join('')}
            <div class="flex flex-wrap gap-2 justify-end"><button type="button" data-scp-reset class="px-3 py-1.5 rounded-lg border border-ink-600 hover:border-red-500/60 hover:text-red-300">↺ Zurücksetzen</button><button type="button" data-scp-edit class="px-3 py-1.5 rounded-lg bg-gold-500 text-ink-950 font-semibold">✓ Fertig</button></div></div>` : ''}
          <div class="grid grid-cols-2 gap-2 text-xs">
            <label class="text-slate-400">Charakter<select data-scp-f="char" class="${fi} mt-1"><option value="">🔄 automatisch</option>${(R.charList?.() || []).map((c) => `<option value="${esc(c.id)}"${p.prof.char === c.id ? ' selected' : ''}>🧍 ${esc(c.name)}</option>`).join('')}</select></label>
            <label class="text-slate-400">Hintergrund<select data-scp-f="bg" class="${fi} mt-1">${(R.charBgList?.() || []).map(([k, l]) => `<option value="${k}"${p.prof.bg === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
            <label class="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer"><input type="checkbox" data-scp-f="stones" ${p.prof.stones ? 'checked' : ''} class="w-4 h-4 accent-yellow-500">🪨 Runensäulen</label>
            <label class="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer mr-auto"><input type="checkbox" data-scp-f="lines" ${p.prof.lines ? 'checked' : ''} class="w-4 h-4 accent-yellow-500">〰 Linien</label>
            ${p.prof.stones && parts.length ? `<div class="w-full flex flex-wrap items-center gap-1.5"><span class="text-[11px] text-slate-500">Säulen (links → rechts):</span>${parts.map((k, i) => `<span class="inline-flex items-center rounded-md border border-ink-600 overflow-hidden">
              <button type="button" data-scp-mv="${k}" data-d="-1" ${i ? '' : 'disabled'} title="nach links" class="px-1.5 py-1 text-slate-300 hover:bg-gold-500/10 disabled:opacity-25">◀</button>
              <button type="button" data-scp-flip="${k}" title="${esc(R.armData?.TYPES?.[k]?.label || k)} · Säule neigen" class="px-1.5 py-1 border-x border-ink-600 ${p.prof.flip[k] ? 'text-gold-200 bg-gold-500/10' : 'text-slate-200'}">${AT[k]} ${p.prof.flip[k] < 0 ? '↖' : p.prof.flip[k] > 0 ? '↗' : '⬆'}</button>
              <button type="button" data-scp-mv="${k}" data-d="1" ${i < parts.length - 1 ? '' : 'disabled'} title="nach rechts" class="px-1.5 py-1 text-slate-300 hover:bg-gold-500/10 disabled:opacity-25">▶</button></span>`).join('')}</div>` : ''}
            ${p.prof.stones && !parts.length ? '<span class="w-full text-[11px] text-amber-300">Keine Runensäulen: im ⚔️ Gear Showcase unter „Rüstung“ Armaments oder goldene/blaue Inschriften wählen.</span>' : ''}
            <button type="button" data-scp-edit class="px-3 py-1.5 rounded-lg border ${st.scpEdit === id ? 'border-gold-400 text-gold-200' : 'border-ink-600 text-slate-200'} hover:border-gold-400 font-semibold">✥ Anpassen</button>
            <button type="button" data-scp-dl class="px-3 py-1.5 rounded-lg border border-gold-500/60 text-gold-200 hover:border-gold-400 font-semibold">⬇ Download</button>
            <button type="button" data-scp-feed class="px-3 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 font-semibold">📰 Im Feed posten</button>
            <button type="button" data-scp-hide title="Charakter-Bild entfernen (das Set im Gear Showcase bleibt)" class="px-2.5 py-1.5 rounded-lg border border-ink-600 text-slate-400 hover:border-red-500/60 hover:text-red-300">🗑</button></div>
          ${R.scProfGfxHtml ? `<details data-scp-gfxbox class="rounded-xl border border-ink-700 bg-ink-950/40 p-3 text-xs" ${st.scpGfx === id ? 'open' : ''}>
            <summary class="cursor-pointer select-none font-semibold text-gold-300">✨ Expertise-Rahmen &amp; Partikel</summary>
            <div class="mt-2">${R.scProfGfxHtml(p.scId, p.setId)}</div>
            ${Object.keys(p.prof.gfx || {}).length ? '<button type="button" data-scp-gfxreset class="mt-2 px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300">↺ Wie im Gear Showcase</button>' : ''}</details>` : ''}
        </section>`; }).join('')}</div>${hidBar}`;
  }
  // Ziehen der Linien-Punkte (Maus + Finger)
  let scpDrag = null;
  root.addEventListener('pointerdown', (ev) => { const h = ev.target.closest('[data-ptk]'); if (!h) return; const img = h.closest('[data-scp-img]'); if (!img) return;
    ev.preventDefault(); h.setPointerCapture(ev.pointerId); scpDrag = { h, img, k: h.dataset.ptk, x: 0, y: 0 }; });
  root.addEventListener('pointermove', (ev) => { if (!scpDrag) return; const r = scpDrag.img.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)), y = Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100));
    scpDrag.x = x; scpDrag.y = y; scpDrag.h.style.left = x + '%'; scpDrag.h.style.top = y + '%';
    scpDrag.img.querySelector(`[data-ln="${scpDrag.k}"]`)?.setAttribute('x2', x); scpDrag.img.querySelector(`[data-ln="${scpDrag.k}"]`)?.setAttribute('y2', y);
    scpDrag.img.querySelector(`[data-cc="${scpDrag.k}"]`)?.setAttribute('cx', x); scpDrag.img.querySelector(`[data-cc="${scpDrag.k}"]`)?.setAttribute('cy', y); });
  const scpDrop = async () => { if (!scpDrag) return; const d = scpDrag; scpDrag = null; if (!d.x && !d.y) return; const p = scpOf(d.img); if (!p) return;
    await R.scProfPut(p.scId, p.setId, { pts: { [d.k]: [d.x, d.y] } }); };
  root.addEventListener('pointerup', scpDrop); root.addEventListener('pointercancel', scpDrop);
  root.addEventListener('input', async (ev) => { const t = ev.target; if (!t.dataset?.scpAdj) return; const p = scpOf(t); if (!p) return;
    const v = +t.value; t.nextElementSibling.textContent = t.dataset.scpAdj === 'chS' ? Math.round(v * 100) + '%' : v;
    clearTimeout(st.scpT); st.scpT = setTimeout(async () => { await R.scProfPut(p.scId, p.setId, { [t.dataset.scpAdj]: v }); render(); }, 120); });
  const scpOf = (el) => { const box = el.closest('[data-scp]'); if (!box) return null; const [scId, setId] = box.dataset.scp.split('|'); return (R.scProfSets?.() || []).find((p) => p.scId === scId && p.setId === setId) || null; };
  root.addEventListener('change', async (ev) => { const t = ev.target, f = t.dataset?.scpF; if (!f) return; const p = scpOf(t); if (!p) return;
    await R.scProfPut(p.scId, p.setId, { [f]: f === 'stones' || f === 'lines' ? t.checked : t.value }); render(); });
  root.addEventListener('change', async (ev) => { const t = ev.target; if (!t.matches?.('[data-scp-gpt]')) return; const p = scpOf(t); if (!p) return;
    await R.scProfPut(p.scId, p.setId, { gfx: { pt: t.checked } }); render(); });
  root.addEventListener('toggle', (ev) => { const d = ev.target; if (!d.matches?.('[data-scp-gfxbox]')) return; const id = d.closest('[data-scp]')?.dataset.scp;
    if (d.open) st.scpGfx = id; else if (st.scpGfx === id) st.scpGfx = null; }, true);
  root.addEventListener('click', async (ev) => {
    const fb = ev.target.closest('[data-scp-flip]'); if (fb) { const p = scpOf(fb); if (!p) return; const k = fb.dataset.scpFlip, v = p.prof.flip[k] || 0;
      await R.scProfPut(p.scId, p.setId, { flip: { [k]: v === 0 ? -8 : v === -8 ? 8 : 0 } }); render(); return; }
    const hb = ev.target.closest('[data-scp-hide]'); if (hb) { const p = scpOf(hb); if (!p) return;
      if (!(await window.UI.confirm(`Charakter-Bild „${p.name}“ entfernen?\n\nDas Set im ⚔️ Gear Showcase bleibt erhalten – du kannst das Bild unten jederzeit wieder anzeigen.`))) return;
      await R.scProfPut(p.scId, p.setId, { hidden: true }); render(); return; }
    const ub = ev.target.closest('[data-scp-unhide]'); if (ub) { const [scId, setId] = ub.dataset.scpUnhide.split('|'); await R.scProfPut(scId, setId, { hidden: false }); render(); return; }
    const gb = ev.target.closest('[data-scp-gfr]'); if (gb) { const p = scpOf(gb); if (!p) return;
      await R.scProfPut(p.scId, p.setId, { gfx: { [gb.dataset.scpGfc === 'purple' ? 'fp' : 'fr']: gb.dataset.scpGfr } }); render(); return; }
    const gr = ev.target.closest('[data-scp-gfxreset]'); if (gr) { const p = scpOf(gr); if (!p) return; await R.scProfPut(p.scId, p.setId, { gfx: null }); render(); return; }
    const mv = ev.target.closest('[data-scp-mv]'); if (mv) { const p = scpOf(mv); if (!p) return;
      const ord = R.armParts({ ...p.arm, order: p.prof.order }).map((q) => q.k), i = ord.indexOf(mv.dataset.scpMv), j = i + +mv.dataset.d;
      if (i < 0 || j < 0 || j >= ord.length) return; [ord[i], ord[j]] = [ord[j], ord[i]];
      await R.scProfPut(p.scId, p.setId, { order: ord }); render(); return; }
    const eb = ev.target.closest('[data-scp-edit]'); if (eb) { const box = eb.closest('[data-scp]'); st.scpEdit = st.scpEdit === box.dataset.scp ? null : box.dataset.scp; render(); return; }
    const rb = ev.target.closest('[data-scp-reset]'); if (rb) { const p = scpOf(rb); if (!p) return; await R.scProfPut(p.scId, p.setId, { bgY: 0, chY: 0, chS: 1, pts: null }); render(); return; }
    const db = ev.target.closest('[data-scp-dl]');
    if (db) { const p = scpOf(db), node = db.closest('[data-scp]')?.querySelector('[data-scp-img]'); if (!p || !node || !R.downloadNode) return;
      db.disabled = true; try { await R.downloadNode(node, 'charakter-' + p.name); } catch (e) { msg(e.message || 'Download fehlgeschlagen.', 'err'); } db.disabled = false; return; }
    const pb = ev.target.closest('[data-scp-feed]'); if (!pb) return; const p = scpOf(pb); if (!p) return;
    if (!R.feedShareSet) { msg('Der Feed ist noch nicht geladen – bitte Seite neu laden.', 'warn'); return; }
    const note = await window.UI.prompt(`„${p.name}“ als Charakter-Bild im Feed posten.\n\nText dazu (optional):`, '', { title: '📰 Im Feed posten', ok: 'Posten' }); if (note === null) return;
    const gear = Object.fromEntries((R.GEAR_SLOTS || []).map((sl) => { const v = p.gear?.[sl.k], it = R.gItem?.(v?.item); return [sl.k, v?.item ? { item: v.item, name: it?.name || '', icon: it?.icon || '', rarity: it?.rarity || v.rarity, tier: v.tier || 0, refine: v.refine || 0, refType: v.refType } : null]; }));
    const ctx = R.scProfCtxOf(p);
    try { await R.feedShareSet({ name: p.name, gear, char: p.prof.char || R.charOf?.(gear, { name: p.name })?.id || '', bg: ctx.bg, arm: ctx.arm, adj: ctx.adj, lines: ctx.lines, gfx: R.scGfxOf?.(p.scId, p.setId), note: note.trim() }); msg('✓ Im Feed gepostet', 'ok'); }
    catch (e) { msg('Posten fehlgeschlagen: ' + (e.message || e), 'err'); }
  });
  // ---------- 🃏 Playercard: eine Karte aus Profil, Gear-Set, KvK und Ark (Vorder- und Rückseite) ----------
  // Entwurf nur auf diesem Gerät (rok_pc_draft_…), damit nicht jeder Klick einen Cloud-Stand erzeugt. „Im Profil speichern“ legt ihn im eigenen Konto ab
  // (rok_scanner_playercard) und macht die Karte für andere sichtbar (Spalte leaderboard.player_card, jsonb).
  // Werte, Set und Ark kommen beim Anzeigen immer frisch aus Profil/Showcase; nur die KvK-Summe wird mitgespeichert (die KvK-Tabelle ist privat).
  const PC_KEY = 'rok_scanner_playercard', pcTmp = () => 'rok_pc_draft_' + A.userId();
  const PC_RANKS = [['normal', 'Normal', 0], ['advanced', 'Fortgeschritten', 1e8], ['elite', 'Elite', 1e9], ['epic', 'Episch', 5e9], ['legendary', 'Legendär', 1e10]];   // Rahmen nach Kill-Punkten
  const PC_FX = [['', 'Aus'], ['glut', '🔥 Glut'], ['schnee', '❄️ Schnee'], ['sterne', '✨ Sterne']];
  const PC_PIC = ['set', 'skin', 'avatar'];
  const PC_HIDE = ['energy', 'kp', 'merit', 'cmd', 'kvk', 'lk', 'ark', 'rec'];
  const pcNum = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(+v) ? null : +v);
  const pcImgOk = (v) => (typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '');
  const pcRank = (kp) => { let i = 0; PC_RANKS.forEach((r, n) => { if ((+kp || 0) >= r[2]) i = n; }); return i; };
  const pcShort = (n) => { n = +n || 0; const [d, u] = n >= 1e9 ? [1e9, ' Mrd.'] : n >= 1e6 ? [1e6, ' Mio.'] : n >= 1e4 ? [1e3, ' Tsd.'] : [1, '']; const v = n / d;
    return v.toLocaleString('de-DE', { maximumFractionDigits: d === 1 || v >= 100 ? 0 : v >= 10 ? 1 : 2 }) + u; };
  const pcC = (c) => { const n = +String(c || '').replace(/\D/g, ''); return n >= 16000 ? 'C' + (n - 2804) : n ? 'C' + n : ''; };   // C-Nummer wie in der KvK-History
  const pcRowNorm = (r) => ({ c: String(r?.c || '').slice(0, 12), n: String(r?.n || '').slice(0, 40), from: /^\d{4}-\d\d-\d\d$/.test(r?.from || '') ? r.from : '', to: /^\d{4}-\d\d-\d\d$/.test(r?.to || '') ? r.to : '',
    kp: Math.max(0, pcNum(r?.kp) || 0), ekp: Math.max(0, pcNum(r?.ekp) || 0), ac: Math.max(0, pcNum(r?.ac) || 0), ms: Math.max(0, pcNum(r?.ms) || 0), day: Math.max(0, pcNum(r?.day) || 0) });
  const pcNorm = (c) => { c = c && typeof c === 'object' ? c : {};
    return { ...c, v: 1, pic: PC_PIC.includes(c.pic) ? c.pic : 'set', set: String(c.set || '').slice(0, 80), gear: c.gear !== false, stones: !!c.stones, lines: !!c.lines,
      bg: typeof c.bg === 'string' ? c.bg.slice(0, 40) : null, fx: PC_FX.some((f) => f[0] === c.fx) ? c.fx : 'glut', motto: String(c.motto || '').slice(0, 90),
      hide: Object.fromEntries(PC_HIDE.filter((k) => c.hide?.[k]).map((k) => [k, true])), off: (Array.isArray(c.off) ? c.off : []).map((x) => String(x).slice(0, 24)).slice(0, 60),
      man: (Array.isArray(c.man) ? c.man : []).map(pcRowNorm).slice(0, 12), kvk: Array.isArray(c.kvk) ? c.kvk.map(pcRowNorm).slice(0, 40) : null, at: pcNum(c.at) || 0 }; };
  // Sets aus einem Showcase (eigenes: vollständig, fremdes: nur der öffentliche Teil)
  const pcSets = (doc) => (Array.isArray(doc?.list) ? doc.list : []).flatMap((sh) => (Array.isArray(sh?.sets) ? sh.sets : []).filter((x) => x && (!x.kind || x.gearOn)).map((x, i) => ({
    id: sh.id + '|' + x.id, name: x.kind === 'garrison' ? '🛡 Garnison' : x.kind === 'rally' ? '🚩 Rally' : String(x.name || '').trim() || 'Set ' + (i + 1), title: String(sh.title || ''), x })))
    .filter((s) => (R.GEAR_SLOTS || []).some((sl) => s.x.gear?.[sl.k]?.item));
  const pcSetOf = (c, D) => D.sets.find((s) => s.id === c.set) || D.sets[0] || null;
  const PC_FOOT = { 'img:lava': 5.5, 'img:wolken': 3.5 };   // ohne Runensäulen: Füße auf das Plateau setzen
  function pcCtx(s, c) {   // gleiche Angaben wie im Charakter Showcase, dazu die Wahl auf der Karte
    const p = s.x.prof || {}, a = s.x.arm || {}, bgs = (R.charBgList?.() || []).map((b) => b[0]), bg = c.bg !== null && bgs.includes(c.bg) ? c.bg : typeof p.bg === 'string' && bgs.includes(p.bg) ? p.bg : 'img:lava';
    const own = c.bg === null || c.bg === p.bg;   // Feinjustierung passt nur zum gleichen Hintergrund
    return { pick: String(p.char || ''), name: s.name, bg: { k: bg }, lines: !!(c.lines && c.gear), adj: { bgY: own ? +p.bgY || 0 : 0, chY: +p.chY || (c.stones ? 0 : PC_FOOT[bg] || 0), chS: +p.chS || 1, pts: p.pts || {} },
      arm: { ...a, insc: (Array.isArray(a.insc) ? a.insc : []).map((i) => ({ t: String(i?.t || ''), c: String(i?.c || '') })), scene: c.stones, order: Array.isArray(p.order) ? p.order : [],
        flip: Object.fromEntries(['flag', 'emblem', 'scroll', 'instrument'].map((k) => [k, +p.flip?.[k] || 0])) } };
  }
  const pcSetImg = (s, c) => { try { const ctx = pcCtx(s, c); return c.gear ? R.scBoardFor(s.x.gear, { ...(s.x.gfx || {}), ...(s.x.prof?.gfx || {}) }, ctx) : R.charBack(s.x.gear, ctx); } catch (e) { console.warn('Playercard-Bild', e); return ''; } };
  const PC_VIP = ['', 'DUrDYKeK', 'Cj-G4yWx', 'Cz8Phbm4', 'Bdy2MIzr', 'MetN1-aU', 'B5ZQriM4', 'y_c05v7q', 'B2x01bHp', 'P5Bx69Tt', 'B4YD6XR5', 'BA0AOhFr', 'DzZ5Vg1w', 'zaVJJ7I6', 'C5xh3Tfv', 'n-mkREEd', 'CWEqBH9A', 'D6t0oXfU', 'DdGVcREr', 'DL8E3A8A'];
  const pcVip = (l) => { l = +l || 0; if (!l) return ''; const src = l >= 20 ? '/icons/sonstiges/svip._LSdqpwn.webp' : `/icons/sonstiges/vip${l}.${PC_VIP[l]}.webp`;
    return `<div class="pc-vip" translate="no" title="${esc(R.vipName ? R.vipName(l) : 'VIP ' + l)}"><img src="${src}" alt="" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src='/icons/anything/vip16.webp'}">${l >= 20 ? '' : `<b>${l}</b>`}</div>`; };
  const pcFx = (k) => { if (!k) return ''; let s = 7; const rnd = () => (s = (s * 73 + 41) % 997) / 997;   // feste Verteilung, damit beim Neuzeichnen nichts springt
    return `<div class="pc-fx pc-fx-${k}" data-ptk aria-hidden="true">${Array.from({ length: k === 'sterne' ? 22 : 18 }, () => { const z = 0.7 + rnd() * 1.3, d = k === 'sterne' ? 2 + rnd() * 3 : k === 'schnee' ? 7 + rnd() * 6 : 4 + rnd() * 5;
      return `<i style="left:${(rnd() * 100).toFixed(1)}%;${k === 'sterne' ? `top:${(rnd() * 70).toFixed(1)}%;` : ''}width:${z.toFixed(2)}cqw;height:${z.toFixed(2)}cqw;--dx:${(rnd() * 16 - 8).toFixed(1)}cqw;animation-duration:${d.toFixed(1)}s;animation-delay:-${(rnd() * d).toFixed(1)}s"></i>`; }).join('')}</div>`; };
  const pcCmds = (ids) => { const L = ids.filter((x) => x?.id && /^[a-z0-9_-]+$/i.test(x.id)).map((x) => ({ ...x, m: R.COMMANDERS.find((m) => m.id === x.id) })).filter((x) => x.m).slice(0, 2);
    return { n: L.length, img: L.map((x) => `<img src="${R.cmdImg(x.id, x.exp !== 0 && x.exp !== false)}" alt="" class="pc-cmd">`).join(''), txt: L.map((x) => esc(x.m.name)).join(' + ') }; };
  const pcHead = (D, vip) => { const nm = String(D.name || '?'), w = (vip && D.vip ? 0 : 14) + (D.kd ? 0 : 15) + 58;
    return `<div class="pc-head">${vip ? pcVip(D.vip) : ''}<div class="pc-id" translate="no"><div class="pc-name" style="font-size:${Math.min(8, w / Math.max(4, nm.length) / 0.7).toFixed(2)}cqw">${esc(nm)}</div>
      ${D.tag || D.ally ? `<div class="pc-ally">${D.tag ? `[${esc(D.tag)}] ` : ''}${esc(D.ally || '')}</div>` : ''}</div>${D.kd ? `<div class="pc-kd" translate="no">#${esc(D.kd)}</div>` : ''}</div>`; };
  const pcBase = (D) => `<div class="pc-base"><span class="pc-rank">${PC_RANKS[pcRank(D.kp)][1]}</span><span translate="no">Wiz fan Club</span></div>`;
  function pcFront(c, D) {
    const s = pcSetOf(c, D), skin = pcImgOk(D.skin), av = pcImgOk(D.avatar), pic = c.pic === 'set' && !s ? (skin ? 'skin' : 'avatar') : c.pic === 'skin' && !skin ? (s ? 'set' : 'avatar') : c.pic;
    const cm = pic === 'set' && !c.hide.cmd ? pcCmds(s.x.cmd || []) : { n: 0 };
    const art = pic === 'set' ? pcSetImg(s, c) : pic === 'skin' ? `<img src="${skin}" alt="" class="pc-skin">` : av ? `<img src="${av}" alt="" class="pc-av">` : `<div class="pc-avt" translate="no">${esc(D.avatar && String(D.avatar).length <= 8 ? D.avatar : String(D.name || '?').charAt(0).toUpperCase())}</div>`;
    const st = [['energy', 'Energie', D.energy], ['kp', 'Kill-Punkte', D.kp], ['merit', 'Verdienst', D.merit]].filter(([k, , v]) => !c.hide[k] && pcNum(v) != null);
    return `<div class="pc-face pc-front${pic === 'set' ? '' : ' pc-noset'}"><div class="pc-body">${pcHead(D, true)}
      <div class="pc-art">${art}${pcFx(c.fx)}</div>
      <div class="pc-foot">${pic === 'set' ? `<div class="pc-set">${cm.n ? `<div class="pc-cmds">${cm.img}</div>` : ''}<div class="pc-setn"><div class="pc-sn"${s.x.kind ? '' : ' translate="no"'}>${esc(s.name)}</div>${cm.n ? `<div class="pc-cn" translate="no">${cm.txt}</div>` : ''}</div></div>` : ''}
        ${st.length ? `<div class="pc-stats" style="grid-template-columns:repeat(${st.length},minmax(0,1fr))">${st.map(([k, l, v]) => `<div><b class="pc-v-${k}">${pcShort(v)}</b><span>${l}</span></div>`).join('')}</div>` : ''}
        ${pcBase(D)}</div></div><i class="pc-foil" data-ptk></i></div>`;
  }
  const pcSum = (rows) => rows.reduce((a, r) => ({ n: a.n + 1, kp: a.kp + r.kp, ekp: a.ekp + r.ekp, tkp: a.tkp + (r.ekp ? r.kp : 0), ac: a.ac + r.ac, ms: a.ms + r.ms, day: Math.max(a.day, r.day) }), { n: 0, kp: 0, ekp: 0, tkp: 0, ac: 0, ms: 0, day: 0 });
  const pcTrade = (kp, ekp) => (ekp > 0 ? (kp / ekp >= 10 ? String(Math.round(kp / ekp)) : (kp / ekp).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' : 1' : '');
  function pcBack(c, D) {
    const rows = !c.hide.kvk && c.kvk ? [...c.kvk].sort((a, b) => b.kp - a.kp) : [], k = pcSum(rows), ark = c.hide.ark ? null : D.aoo || {}, wins = c.hide.ark ? null : Math.max(pcNum(D.ark) ?? -1, pcNum(D.aoo?.wins) ?? -1);
    const mt = c.motto || (c.hide.ark ? '' : String(D.aoo?.motto || '').slice(0, 90)), tight = k.n > 1 && !!ark && wins > 0 && !c.hide.rec && (pcNum(D.uk) > 0 || pcNum(D.uh) > 0) && mt.length > 38;   // volle Rückseite: etwas kompakter
    const cell = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
    const kv = [k.ekp ? cell(pcTrade(k.tkp, k.ekp), 'Trade') : '', k.ac ? cell(pcShort(k.ac), 'Verdienst') : '', k.day ? cell(pcShort(k.day), 'Bester Tag') : '', k.ms >= 36e5 ? cell(Math.round(k.ms / 36e5) + ' Std.', 'Kampfzeit') : ''].filter(Boolean);
    const lk = !c.hide.lk && D.lk > 0 ? `<div class="pc-lk">👑 <b>${R.fmt(D.lk)}×</b> <span>Alleinherrscher</span></div>` : '';
    const kvk = k.n || lk ? `<section class="pc-sec"><h4><span>${k.n ? 'KvK' : 'Verlorenes Königreich'}</span>${lk}</h4>
      ${k.n ? `<div class="pc-big"><b>${pcShort(k.kp)}</b><span>${k.n === 1 ? `Kill-Punkte im ${/^kvk/i.test(rows[0].n) ? '' : 'KvK '}${esc(rows[0].n || rows[0].c)}` : `Kill-Punkte in ${k.n} KvKs`}</span></div>
      ${kv.length ? `<div class="pc-stats pc-sm" style="grid-template-columns:repeat(${Math.max(2, kv.length)},minmax(0,1fr))">${kv.join('')}</div>` : ''}
      ${k.n > 1 ? `<div class="pc-rows">${rows.slice(0, tight ? 2 : 3).map((r) => `<div><span translate="no">${esc(r.n || r.c)}</span>${r.ekp ? `<i>${pcTrade(r.kp, r.ekp)}</i>` : ''}<b>${pcShort(r.kp)}</b></div>`).join('')}</div>` : ''}` : ''}</section>` : '';
    const ac = ark ? pcCmds((Array.isArray(ark.cmds) ? ark.cmds : []).map((id) => ({ id: String(id || ''), exp: 1 }))) : { n: 0 }, mvp = ark ? pcNum(ark.mvp) : null, role = ark && AOO_ROLES.includes(ark.role) ? ark.role : '';
    const arkH = ark && (wins > 0 || mvp > 0 || role || ac.n) ? `<section class="pc-sec"><h4><span translate="no">Ark of Osiris</span></h4>
      <div class="pc-ark">${wins > 0 ? `<div class="pc-big"><b>${R.fmt(wins)}</b><span>Siege</span></div>` : ''}<div class="pc-arkr">${mvp > 0 ? `<div>⭐ <b>${R.fmt(mvp)}×</b> <span>MVP</span></div>` : ''}${role ? `<div>🎯 <span>${esc(role)}</span></div>` : ''}</div>${ac.n ? `<div class="pc-cmds">${ac.img}</div>` : ''}</div></section>` : '';
    const rc = c.hide.rec ? [] : [['Einheiten getötet', D.uk], ['Einheiten geheilt', D.uh]].filter(([, v]) => pcNum(v) > 0);
    const rec = rc.length ? `<section class="pc-sec"><h4><span>Rekorde</span></h4><div class="pc-stats pc-sm" style="grid-template-columns:repeat(2,minmax(0,1fr))">${rc.map(([l, v]) => cell(pcShort(v), l)).join('')}</div></section>` : '';
    const s = pcSetOf(c, D), bgs = R.charBgList?.() || [], bk = s ? pcCtx(s, c).bg.k : c.bg, bgi = /^img:[a-z]+$/.test(bk || '') && bgs.some((b) => b[0] === bk) ? bk.slice(4) : '';
    const inner = kvk + arkH + rec;
    return `<div class="pc-face pc-back"><div class="pc-body">${bgi ? `<div class="pc-bgi" style="background-image:url('/icons/charbg/${bgi}.webp')"></div>` : ''}${pcHead(D, false)}
      <div class="pc-main${tight ? ' pc-tight' : ''}">${inner || '<div class="pc-none">Noch keine KvK- oder Ark-Werte</div>'}${mt ? `<div class="pc-motto" translate="no">„${esc(mt)}“</div>` : ''}</div>
      <div class="pc-foot">${pcBase(D)}</div></div><i class="pc-foil" data-ptk></i></div>`;
  }
  const pcCardHTML = (c, D, o = {}) => `<div class="pc-wrap${o.flat ? ' pc-flat' : ''}"><div class="pc-card pc-r-${PC_RANKS[pcRank(D.kp)][0]}${o.flip ? ' is-flip' : ''}" data-pc><div class="pc-in">${pcFront(c, D)}${pcBack(c, D)}</div></div>
    ${o.flat ? '' : '<div class="pc-turn"><button type="button" data-pc-turn>↻ Karte umdrehen</button></div>'}</div>`;
  // Werte einer Karte: aus der Ranglisten-Zeile; beim eigenen Profil die neuesten eigenen Werte darüber
  function pcData(row, own) {
    row = row || {};
    const D = { name: row.username || '', tag: row.alliance_tag || '', ally: String(row.alliance_name || row.player_card?.ally || '').slice(0, 40), kd: String(row.kingdom || row.player_card?.kd || '').replace(/\D/g, '').slice(0, 5), vip: row.vip_points != null && R.lbLevel ? R.lbLevel(+row.vip_points || 0) : pcNum(row.vip_level),
      energy: pcNum(row.energy), kp: pcNum(row.kill_points), merit: pcNum(row.highest_merit), ark: pcNum(row.ark_wins), lk: pcNum(row.lk_autarch), uk: pcNum(row.units_killed), uh: pcNum(row.units_healed), avatar: row.avatar || '', skin: row.city_skin || '',
      aoo: row.aoo_card && typeof row.aoo_card === 'object' ? row.aoo_card : null, sets: [] };
    if (own) { const m = A.ownMeta() || {}, g = A.govNow ? A.govNow() : {}; let v = null, x = {}; try { v = R.vipNumbers?.(); } catch {} try { x = JSON.parse(R.LS.get('rok_scanner_prof_extra', '{}')) || {}; } catch {}
      D.name = R.PROFILE.name || D.name; D.tag = m.alliance_tag || D.tag; D.ally = m.alliance_name || x.alliance_name || D.ally; D.kd = String(m.kingdom || x.kingdom || D.kd || '').replace(/\D/g, ''); D.avatar = m.avatar || D.avatar; D.skin = m.city_skin || D.skin; D.aoo = m.aoo_card || D.aoo;
      if (v && (v.current != null || v.inventory) && R.lbLevel) D.vip = R.lbLevel(v.after);
      ['energy', 'kill_points', 'ark_wins', 'lk_autarch'].forEach((k) => { if (pcNum(g[k]) != null) D[{ energy: 'energy', kill_points: 'kp', ark_wins: 'ark', lk_autarch: 'lk' }[k]] = +g[k]; });
      try { D.sets = pcSets(R.ownShowcase()); } catch {} }
    else { let sc = row.showcase; if (typeof sc === 'string') { try { sc = JSON.parse(sc); } catch { sc = null; } } D.sets = pcSets(sc); }
    return D;
  }
  // Fürs Profil (profil.js): gespeicherte Karte eines Spielers als HTML, '' = keine gespeichert
  R.playerCardHTML = (row, own) => { const c = row?.player_card; if (!c || typeof c !== 'object') return ''; try { return pcCardHTML(pcNorm(c), pcData(row, own)); } catch (e) { console.warn('Playercard', e); return ''; } };
  R.playerCardEdit = () => { st.tab = 'card'; R.goView('showcases'); };

  const PC_CSS = `
.pc-wrap{container-type:inline-size;width:100%}
.pc-card{--r1:#d5d8de;--r2:#4b5563;--w:100%;position:relative;width:min(100%,400px);margin:0 auto;aspect-ratio:2/3;perspective:1600px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pc-r-advanced{--r1:#4ade80;--r2:#0f6b32}.pc-r-elite{--r1:#38bdf8;--r2:#075985}.pc-r-epic{--r1:#d58bff;--r2:#6b21a8}.pc-r-legendary{--r1:#ffb224;--r2:#b4460a}
.pc-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .65s cubic-bezier(.3,.9,.35,1);transform:rotateX(var(--tx,0deg)) rotateY(var(--ty,0deg))}
.pc-card.is-tilt .pc-in{transition-duration:.12s}
.pc-card.is-flip .pc-in{transform:rotateX(var(--tx,0deg)) rotateY(calc(180deg + var(--ty,0deg)))}
.pc-face{container-type:inline-size;position:absolute;inset:0;overflow:hidden;border-radius:18px;-webkit-backface-visibility:hidden;backface-visibility:hidden;color:#f4f1e8;
  background:linear-gradient(160deg,#fff0a8 0%,#f5c542 14%,#a8680f 34%,#f7d36a 52%,#8a500b 74%,#f0bd3c 100%);box-shadow:0 18px 44px -12px rgba(0,0,0,.85),0 0 34px -10px var(--r1)}
.pc-back{transform:rotateY(180deg)}
.pc-body{position:absolute;inset:2.1cqw;border-radius:13px;overflow:hidden;display:flex;flex-direction:column;border:.9cqw solid var(--r1);background:radial-gradient(130% 62% at 50% 0,var(--r2),#11131f 78%),#0b0e18}
.pc-head{position:relative;z-index:3;display:flex;align-items:center;gap:2cqw;height:17.5cqw;flex:none;padding:0 3cqw}
.pc-vip{position:relative;width:14cqw;height:14cqw;flex:none;margin-left:-1cqw}.pc-vip img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .5cqw 1cqw rgba(0,0,0,.6))}
.pc-vip b{position:absolute;left:0;right:0;top:51%;transform:translateY(-50%);text-align:center;font:800 4.3cqw/1 Inter,system-ui,sans-serif;color:#fff6d8;text-shadow:0 0 .8cqw #3b1c00,0 .3cqw .3cqw #3b1c00}
.pc-id{flex:1;min-width:0}.pc-name{font-family:Cinzel,serif;font-weight:800;line-height:1.15;white-space:nowrap;color:#fff;text-shadow:0 .4cqw .8cqw rgba(0,0,0,.65)}
.pc-ally{font-size:3.4cqw;line-height:1.3;color:#f3e3bd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-kd{flex:none;font:700 4.4cqw/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff3cf;background:rgba(6,8,16,.55);border-radius:1.6cqw;padding:1.6cqw 2cqw}
.pc-art{position:relative;flex:1;min-height:0;overflow:hidden;background:#0b0e18}
.pc-art>.absolute.inset-0{border-radius:0}
.pc-front .pc-art{flex:none;height:94cqw}.pc-front.pc-noset .pc-art{height:105cqw}
.pc-skin{position:absolute;inset:6%;width:88%;height:88%;object-fit:contain;filter:drop-shadow(0 2cqw 3cqw rgba(0,0,0,.6))}.pc-av{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pc-avt{position:absolute;inset:0;display:grid;place-items:center;font:800 46cqw/1 Cinzel,serif;color:var(--r1)}
.pc-foot{position:relative;z-index:3;display:flex;flex-direction:column;flex:none;margin-top:auto;padding:0 3cqw}
.pc-front .pc-foot{flex:1;justify-content:space-between}
.pc-set{display:flex;align-items:center;gap:2.4cqw;margin-top:.8cqw;min-height:10.4cqw}
.pc-cmds{display:flex;flex:none}.pc-cmd{width:10.4cqw;height:10.4cqw;border-radius:50%;object-fit:cover;background:#1a1420;box-shadow:0 0 0 .55cqw #f0c04a,0 .8cqw 2cqw rgba(0,0,0,.7)}.pc-cmd+.pc-cmd{margin-left:-2.4cqw}
.pc-setn{min-width:0;flex:1}.pc-sn{font:700 4.6cqw/1.15 Cinzel,serif;color:#ffe7a6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pc-cn{font-size:3.2cqw;line-height:1.3;color:#cbd0dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-stats{display:grid;gap:1.6cqw}.pc-stats>div{min-width:0;text-align:center;border-radius:1.8cqw;background:rgba(5,7,14,.55);padding:1.4cqw .6cqw 1.2cqw}
.pc-stats b{display:block;font:800 5cqw/1.1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em;white-space:nowrap;color:#fff}.pc-stats span{display:block;font-size:3.1cqw;line-height:1.25;color:#b9bfcd;margin-top:.5cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-stats .pc-v-kp{color:#ffd66b}.pc-stats.pc-sm b{font-size:4.4cqw}
.pc-base{display:flex;align-items:center;justify-content:space-between;height:6.4cqw;font-size:3.1cqw;color:#a9afbd}.pc-rank{display:inline-flex;align-items:center;gap:1.6cqw;font-weight:700;color:var(--r1)}.pc-rank::before{content:"";width:2.4cqw;height:2.4cqw;transform:rotate(45deg);background:var(--r1)}
.pc-bgi{position:absolute;inset:0;background:center/cover;opacity:.3;-webkit-mask-image:linear-gradient(transparent 6%,#000 40%);mask-image:linear-gradient(transparent 6%,#000 40%)}
.pc-main{position:relative;z-index:3;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-evenly;gap:2cqw;padding:0 3.4cqw}
.pc-sec h4{display:flex;align-items:baseline;justify-content:space-between;gap:2cqw;font:700 5.2cqw/1.2 Cinzel,serif;color:#ffe7a6;border-bottom:.35cqw solid var(--r1);padding-bottom:.9cqw;margin:0 0 1.8cqw}
.pc-lk{font:600 3.4cqw/1.2 Inter,system-ui,sans-serif;color:#e6e9f0;white-space:nowrap}.pc-lk b{color:#ffd66b}
.pc-big b{display:block;font:800 11.5cqw/1 Cinzel,serif;color:#fff;letter-spacing:-.01em;white-space:nowrap}.pc-big span{display:block;font-size:3.5cqw;line-height:1.3;color:#cbd0dc;margin-top:.7cqw}
.pc-big+.pc-stats{margin-top:2.2cqw}.pc-rows{margin-top:1.8cqw;font-size:3.6cqw}.pc-rows>div{display:flex;align-items:baseline;gap:2cqw;padding:.8cqw 0}.pc-rows span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#dfe3ec}.pc-rows i{font-style:normal;color:#a9afbd;font-variant-numeric:tabular-nums}.pc-rows b{font-variant-numeric:tabular-nums;color:#ffd66b;min-width:19cqw;text-align:right}
.pc-ark{display:flex;align-items:center;gap:4cqw}.pc-arkr{flex:1;min-width:0;font-size:3.7cqw;line-height:1.55;color:#e6e9f0}.pc-arkr b{color:#fff}
.pc-tight{gap:1.2cqw}.pc-tight .pc-big b{font-size:9.6cqw}.pc-tight .pc-sec h4{margin-bottom:1.3cqw}
.pc-motto{text-align:center;font-size:4cqw;line-height:1.35;font-style:italic;color:#f3e3bd}.pc-none{text-align:center;font-size:4cqw;color:#a9afbd}
.pc-foil{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .3s;mix-blend-mode:screen;background:linear-gradient(112deg,transparent 34%,rgba(255,236,170,.34) 46%,rgba(150,210,255,.24) 53%,transparent 64%) no-repeat;background-size:300% 100%;background-position:var(--px,50%) 0}
.pc-card.is-tilt .pc-foil{opacity:1}
.pc-turn{text-align:center;margin-top:14px}.pc-turn button{font-size:13px;padding:7px 14px;border-radius:9px;border:1px solid #33405a;color:#d7dce8}.pc-turn button:hover,.pc-turn button:focus-visible{border-color:#f5c542;color:#fde68a}
.pc-fx{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:30}.pc-fx i{position:absolute;border-radius:50%;animation:pcUp linear infinite}
.pc-fx-glut i{bottom:-4%;background:radial-gradient(circle,#ffe9a8,#ff8a1f 55%,transparent 75%);box-shadow:0 0 1.6cqw #ff7a18}
.pc-fx-schnee i{top:-4%;background:rgba(255,255,255,.88);animation-name:pcDown}
.pc-fx-sterne i{background:radial-gradient(circle,#fff,#bcd7ff 45%,transparent 72%);box-shadow:0 0 1.4cqw #9cc4ff;animation-name:pcTw;animation-timing-function:ease-in-out}
@keyframes pcUp{0%{transform:translate(0,0);opacity:0}12%{opacity:1}70%{opacity:.8}100%{transform:translate(var(--dx),-84cqw);opacity:0}}
@keyframes pcDown{0%{transform:translate(0,0);opacity:0}10%{opacity:.95}85%{opacity:.8}100%{transform:translate(var(--dx),100cqw);opacity:0}}
@keyframes pcTw{0%,100%{opacity:.08;transform:scale(.6)}50%{opacity:1;transform:scale(1.15)}}
.pc-flat .pc-card,.pc-flat .pc-in,.pc-flat .pc-face{transform:none!important}
.pc-flat .pc-card{width:100%;aspect-ratio:auto;cursor:default}.pc-flat .pc-in{position:static;display:grid;grid-template-columns:1fr 1fr;gap:32px}.pc-flat .pc-face{position:relative;inset:auto;aspect-ratio:2/3}
@container (min-width:760px){.pc-card{width:min(100%,852px);aspect-ratio:auto;cursor:default}.pc-in,.pc-card.is-flip .pc-in{position:static;display:grid;grid-template-columns:1fr 1fr;gap:36px;transform:rotateX(var(--tx,0deg)) rotateY(var(--ty,0deg))}.pc-face{position:relative;inset:auto;aspect-ratio:2/3}.pc-back{transform:none}.pc-turn{display:none}}
.pce-tile{position:relative;width:86px;border-radius:12px;border:2px solid #2a3550;background:#0b101c;padding:6px 4px 5px;text-align:center;font-size:11px;line-height:1.25;color:#cfd6e6}.pce-tile:hover{border-color:#6b5a2a}.pce-tile[aria-pressed="true"]{border-color:#f5c542;color:#fff}
.pce-tile img,.pce-tile i{display:block;height:66px;width:100%;object-fit:contain;font:normal 34px/66px system-ui}.pce-tile span{display:block;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pce-gap{margin-right:14px}
.pce-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}.pce-tabs>:last-child{grid-column:1/-1}@media (min-width:640px){.pce-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}.pce-tabs>:last-child{grid-column:auto}}@media (min-width:1024px){.pce-tabs{grid-template-columns:repeat(5,minmax(0,1fr))}}
.pce-grid{display:grid;gap:20px;align-items:start}@media (min-width:1024px){.pce-grid{grid-template-columns:minmax(0,1fr) 430px}.pce-prev{position:sticky;top:84px}}@media (max-width:1023px){.pce-prev{order:-1}}
@media (prefers-reduced-motion:reduce){.pc-in{transition:none}.pc-fx{display:none}}`;
  if (!document.getElementById('pcCss')) { const s = document.createElement('style'); s.id = 'pcCss'; s.textContent = PC_CSS; document.head.appendChild(s); }
  // Umdrehen und Neigen – gilt überall, wo eine Karte steht (Editor und Profile)
  const pcWide = (card) => getComputedStyle(card.querySelector('.pc-in')).position === 'static';
  document.addEventListener('click', (ev) => { const b = ev.target.closest?.('[data-pc-turn]'), card = b ? b.closest('.pc-wrap')?.querySelector('[data-pc]') : ev.target.closest?.('[data-pc]'); if (!card || pcWide(card)) return;
    card.classList.remove('is-tilt'); card.style.removeProperty('--tx'); card.style.removeProperty('--ty'); const on = card.classList.toggle('is-flip'); if (root.contains(card)) pc.flip = on; });
  document.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse') return; const card = ev.target.closest?.('[data-pc]'); if (!card) return; const r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height, k = pcWide(card) ? 3 : 7;
    card.classList.add('is-tilt'); card.style.setProperty('--ty', ((x - 0.5) * k).toFixed(2) + 'deg'); card.style.setProperty('--tx', ((0.5 - y) * k).toFixed(2) + 'deg'); card.style.setProperty('--px', (100 - x * 100).toFixed(0) + '%'); }, { passive: true });
  document.addEventListener('pointerout', (ev) => { const card = ev.target.closest?.('[data-pc]'); if (!card || card.contains(ev.relatedTarget)) return; card.classList.remove('is-tilt'); card.style.removeProperty('--tx'); card.style.removeProperty('--ty'); });

  // ---- Editor ----
  const pc = { c: null, pub: undefined, row: null, hist: [], histErr: '', missing: false, loading: false, loaded: false, err: '', flip: false, busy: false };
  const pcStable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((q) => [q, x[q]])) : x));   // jsonb sortiert die Schlüssel um
  // Doppelte Einträge (gleiche C-Nummer oder mehr als die Hälfte derselbe Zeitraum) zählen nur einmal – wie in der KvK-History
  function pcHist(rows, gid) {
    const L = (rows || []).filter((h) => gid && String(h.governor_id) === String(gid) && +h.tot?.kp > 0).map((h) => ({ ...h, code: h.srv ? pcC(h.srv) : pcC(h.c_code) }));
    const ov = (a, b) => { const T = (d) => Date.parse(d), x = Math.max(T(a.date_from), T(b.date_from)), y = Math.min(T(a.date_to), T(b.date_to)), s = Math.min(T(a.date_to) - T(a.date_from), T(b.date_to) - T(b.date_from)) || 1; return y > x && (y - x) / s > 0.5; };
    L.sort((a, b) => (b.srv ? 1 : 0) - (a.srv ? 1 : 0) || (+b.v || 1) - (+a.v || 1) || String(b.updated_at || '').localeCompare(a.updated_at || ''));
    const keep = []; L.forEach((h) => { if (!keep.some((k) => k.code === h.code || ov(k, h))) keep.push(h); });
    return keep.sort((a, b) => String(b.date_from).localeCompare(String(a.date_from))).map((h) => pcRowNorm({ c: h.code, n: h.name && !/^C?\d+$/i.test(h.name) ? h.name : h.code, from: String(h.date_from || '').slice(0, 10), to: String(h.date_to || '').slice(0, 10), kp: h.tot.kp, ekp: h.tot.ekp, ac: h.tot.acclaim, ms: h.tot.ftMs, day: h.tot.bestDay?.[1] }));
  }
  const pcDraft = () => pc.c || (pc.c = pcNorm(null));
  const pcRows = () => { const c = pcDraft(); return [...pc.hist.filter((r) => !c.off.includes(r.c)), ...c.man.filter((r) => r.kp > 0)]; };
  const pcView = () => ({ ...pcDraft(), kvk: pcRows() });   // so sieht die Karte gerade aus
  const pcPublic = () => { const { off, man, at, kvk, ...c } = pcView(), D = pcData(pc.row, true); return { ...c, kd: D.kd, ally: D.ally, kvk: c.hide.kvk ? null : kvk }; };   // ausgeblendete KvK-Werte gar nicht erst veröffentlichen
  const pcDirty = () => { if (!pc.pub) return false; const { at, ...p } = pc.pub; return pcStable(p) !== pcStable(pcPublic()); };
  function pcKeep() { const c = pcDraft(); c.at = Date.now(); R.LS.set(pcTmp(), JSON.stringify(c)); }
  async function pcLoad() {
    if (pc.loading) return; pc.loading = true; pc.err = '';
    try {
      const db = A.db(), uid = A.userId(); if (!db || !uid) throw new Error('Bitte einloggen.');
      const [r, h] = await Promise.all([db.from('leaderboard').select('*').eq('user_id', uid).maybeSingle(),
        db.from('rok_kvk_history').select('id,governor_id,c_code,name,date_from,date_to,updated_at,srv:data->srv,v:data->v,tot:data->tot').eq('user_id', uid)]);
      if (r.error) throw r.error;
      pc.row = r.data || null; pc.missing = !!(r.data && !('player_card' in r.data)); pc.pub = r.data?.player_card && typeof r.data.player_card === 'object' ? r.data.player_card : null;
      pc.histErr = h.error ? String(h.error.message || h.error) : ''; pc.hist = pcHist(h.data, pc.row?.governor_id || (A.ownMeta() || {}).governor_id);
      const loc = [pcTmp(), PC_KEY].map((k) => { try { return JSON.parse(R.LS.get(k, 'null')); } catch { return null; } }).filter((x) => x && typeof x === 'object').sort((a, b) => (+b.at || 0) - (+a.at || 0))[0] || null;   // neuester Entwurf
      if (!pc.c) pc.c = pcNorm(loc && (+loc.at || 0) >= (+pc.pub?.at || 0) ? loc : pc.pub ? { ...pc.pub, man: loc?.man || [], off: loc?.off || [] } : loc);
      pc.loaded = true;
    } catch (e) { pc.err = A.germanError ? A.germanError(e) : e.message || String(e); }
    pc.loading = false; if (R.view === 'showcases' && (st.tab === 'card' || st.tab === 'kvk')) render();
  }
  async function pcSave(remove) {
    if (pc.busy) return; pc.busy = true; pcKeep(); const c = pcDraft(); R.LS.set(PC_KEY, JSON.stringify(c)); render(); msg(remove ? 'Wird entfernt …' : 'Wird gespeichert …', 'busy');
    try {
      const val = remove ? null : { ...pcPublic(), at: c.at }, row = { user_id: A.userId(), username: String(R.PROFILE.name || '').slice(0, 40), player_card: val };
      if (!pc.row) { row.vip_points = 0; row.vip_level = 0; row.updated_at = new Date().toISOString(); }
      const { error } = await A.db().from('leaderboard').upsert(row);
      if (error) { if (!/player_card/i.test(error.message || '')) throw error; pc.missing = true; msg('Für dich gespeichert. Andere sehen die Karte erst, wenn die Spalte player_card in Supabase angelegt ist (SQL aus dem Chat).', 'warn'); }
      else { pc.missing = false; pc.pub = val; pc.row = { ...(pc.row || row), player_card: val }; msg(remove ? '✓ Aus dem Profil entfernt – dein Entwurf bleibt hier' : '✓ Im Profil gespeichert', 'ok'); }
    } catch (e) { msg('Speichern fehlgeschlagen: ' + (A.germanError ? A.germanError(e) : e.message || e), 'err'); }
    pc.busy = false; render();
  }
  // Schriften der Seite (Cinzel, Inter) ins Bild einbetten – die Bibliothek darf das Google-Stylesheet nicht selbst lesen
  let pcFontP = null;
  const pcFonts = () => pcFontP || (pcFontP = (async () => {
    const href = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href).find((h) => /^https:\/\/fonts\.googleapis\.com\//.test(h)); if (!href) return '';
    const css = await (await fetch(href)).text(), faces = (css.match(/@font-face\s*{[^}]*}/g) || []).filter((f) => !/unicode-range/.test(f) || /U\+0000-00FF|U\+0100/i.test(f)), seen = {};
    const load = (u) => seen[u] || (seen[u] = fetch(u).then((x) => x.blob()).then((b) => new Promise((ok, no) => { const rd = new FileReader(); rd.onload = () => ok(rd.result); rd.onerror = no; rd.readAsDataURL(b); })));
    return (await Promise.all(faces.map(async (f) => { const m = f.match(/url\((['"]?)(https:[^)'"]+)\1\)/); return m ? f.replace(m[0], `url(${await load(m[2])})`) : f; }))).join('\n');
  })().catch(() => { pcFontP = null; return ''; }));
  // Beide Seiten nebeneinander als Bild (Download und Feed)
  async function pcImage(type) {
    if (!window.htmlToImage) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js'; s.onload = ok; s.onerror = () => no(new Error('Download-Bibliothek konnte nicht geladen werden (Internet/Adblocker prüfen).')); document.head.appendChild(s); });
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;z-index:-1';
    box.innerHTML = `<div style="width:900px;padding:24px;box-sizing:border-box;background:#07090f">${pcCardHTML({ ...pcView(), fx: '' }, pcData(pc.row, true), { flat: true })}</div>`; document.body.appendChild(box);
    try {
      window.I18N?.apply?.(box);
      await Promise.race([Promise.all([...box.querySelectorAll('img')].map((i) => (i.complete ? 0 : new Promise((ok) => { i.addEventListener('load', ok); i.addEventListener('error', ok); })))), new Promise((ok) => setTimeout(ok, 8000))]);
      const n = box.firstElementChild, fonts = await Promise.race([pcFonts(), new Promise((ok) => setTimeout(ok, 6000, ''))]), o = { ...(fonts ? { fontEmbedCSS: fonts } : {}), pixelRatio: 2, quality: 0.92, backgroundColor: '#07090f', cacheBust: true, filter: (x) => !(x.dataset && x.dataset.ptk !== undefined) };
      try { return await window.htmlToImage[type](n, o); } catch { return await window.htmlToImage[type](n, { ...o, skipFonts: true }); }
    } finally { box.remove(); }
  }
  async function pcOut(feed) {
    if (pc.busy) return; let note = '';
    if (feed) { note = await window.UI.prompt('Playercard im Feed posten (beide Seiten als Bild).\n\nText dazu (optional):', '', { title: '📰 Im Feed posten', ok: 'Posten' }); if (note === null) return; }
    pc.busy = true; msg(feed ? 'Wird gepostet …' : 'Bild wird erstellt …', 'busy');
    try {
      const url = await pcImage(feed ? 'toJpeg' : 'toPng');
      if (feed) { const img = await A.uploadImage(await (await fetch(url)).blob(), 'feed_card_' + Date.now());
        const { error } = await A.db().from('feed_posts').insert({ user_id: A.userId(), kind: 'showcase', body: note.trim().slice(0, 1000), image: img, data: { title: 'Playercard' } }); if (error) throw error; msg('✓ Im Feed gepostet', 'ok'); }
      else { const a = document.createElement('a'); a.href = url; a.download = 'playercard-' + String(R.PROFILE.name || 'ich').replace(/[^\wäöüÄÖÜß-]+/g, '_') + '.png'; document.body.appendChild(a); a.click(); a.remove(); msg('✓ Bild gespeichert', 'ok'); }
    } catch (e) { msg((feed ? 'Posten fehlgeschlagen: ' : 'Download fehlgeschlagen: ') + (e.message || e), 'err'); }
    pc.busy = false;
  }
  const pcDate = (r) => (r.from ? [r.from, r.to].filter(Boolean).map((d) => d.split('-').reverse().slice(0, 2).join('.') + '.').join(' – ') : '');
  const pcPreview = () => pcCardHTML(pcView(), pcData(pc.row, true), { flip: pc.flip });
  const pcRedraw = () => { const b = $('pcePrev'); if (b) b.innerHTML = pcPreview(); const d = $('pceDirty'); if (d) d.classList.toggle('hidden', !pcDirty()); };
  const pcWait = () => (pc.err ? `<div class="panel rounded-2xl p-6 text-sm text-center"><p class="text-red-300">Laden fehlgeschlagen: ${esc(pc.err)}</p><button type="button" data-pce-reload class="mt-3 px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 text-sm">Nochmal laden</button></div>` : '<p class="panel rounded-2xl p-6 text-sm text-slate-400 text-center">Karte wird geladen …</p>');
  function pcSection() {
    if (!pc.loaded) return pcWait();
    const c = pcDraft(), D = pcData(pc.row, true), s = pcSetOf(c, D), rk = pcRank(D.kp), nx = PC_RANKS[rk + 1], doc = (() => { try { return R.ownShowcase(); } catch { return null; } })();
    const chk = (k, l, on, dis) => `<label class="inline-flex items-center gap-1.5 text-sm text-slate-200 ${dis ? 'opacity-50' : 'cursor-pointer'}"><input type="checkbox" data-pce="${k}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''} class="w-4 h-4 accent-yellow-500">${l}</label>`;
    const show = (k, l, v) => chk('show:' + k, l, !c.hide[k], v === null);
    const h = (t, sub) => `<div><h3 class="font-display text-lg gold-text">${t}</h3>${sub ? `<p class="text-xs text-slate-500">${sub}</p>` : ''}</div>`, box = (x) => `<div class="panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3">${x}</div>`;
    const tile = (pic, id, img, l, on) => `<button type="button" class="pce-tile" data-pce-pic="${pic}" data-id="${esc(id)}" aria-pressed="${!!on}" title="${esc(l)}">${img}<span${pic === 'set' ? ' translate="no"' : ''}>${esc(l)}</span></button>`;
    const pic = c.pic === 'set' && !s ? (pcImgOk(D.skin) ? 'skin' : 'avatar') : c.pic;
    const tiles = D.sets.map((x) => { const ch = R.charOf?.(x.x.gear, { pick: x.x.prof?.char, name: x.name }); return tile('set', x.id, ch ? `<img src="${esc('icons/chars/' + ch.file + (/\.(webp|png|jpe?g)$/i.test(ch.file) ? '' : '.webp'))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<i>⚔️</i>', x.name, pic === 'set' && s?.id === x.id); }).join('')
      + (pcImgOk(D.skin) ? tile('skin', '', `<img src="${pcImgOk(D.skin)}" alt="">`, 'City-Skin', pic === 'skin') : '') + tile('avatar', '', pcImgOk(D.avatar) ? `<img src="${pcImgOk(D.avatar)}" alt="">` : '<i>👤</i>', 'Profilbild', pic === 'avatar');
    const hiddenSet = pic === 'set' && doc && (doc.show === 'none' || (doc.show && doc.show !== 'all' && !s.id.startsWith(doc.show + '|')));
    const kr = pc.hist, aoo = D.aoo, line = (r, i, man) => `<div class="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-950/50 px-3 py-2 text-sm">
        ${man ? '' : `<input type="checkbox" data-pce-kvk="${esc(r.c)}" ${c.off.includes(r.c) ? '' : 'checked'} class="w-4 h-4 accent-yellow-500" aria-label="Auf der Karte zählen">`}
        <span class="min-w-0 flex-1 truncate"><b class="text-slate-100" translate="no">${esc(r.n || r.c || 'KvK')}</b> <span class="text-xs text-slate-500">${man ? 'von Hand' : pcDate(r)}</span></span>
        <span class="tabular-nums text-gold-300 font-semibold">${pcShort(r.kp)}</span>${man ? `<button type="button" data-pce-mandel="${i}" title="Eintrag entfernen" aria-label="Eintrag entfernen" class="w-7 h-7 rounded-lg text-slate-400 hover:text-red-300">✕</button>` : ''}</div>`;
    return `<div class="pce-grid"><div class="flex flex-col gap-4 min-w-0">
      ${box(`${h('Bild', 'Sets kommen aus deinem Gear Showcase und bleiben auf der Karte immer aktuell')}<div class="flex flex-wrap gap-2">${tiles}</div>
        ${hiddenSet ? '<p class="text-xs text-amber-300">Dieses Set ist in deinem Gear Showcase privat. Andere sehen hier stattdessen ein freigegebenes Set, deinen City-Skin oder dein Profilbild.</p>' : ''}
        ${pic === 'set' ? `<div class="flex flex-wrap gap-x-5 gap-y-2">${chk('gear', 'Ausrüstung', c.gear)}${chk('stones', 'Runensäulen', c.stones)}${chk('lines', 'Linien', c.lines, !c.gear)}</div>
        <label class="text-xs text-slate-400">Hintergrund<select data-pce="bg" class="mt-1 ${inp}"><option value="__set" ${c.bg === null ? 'selected' : ''}>Wie im Charakter Showcase</option>${(R.charBgList?.() || []).map(([k, l]) => `<option value="${esc(k)}" ${c.bg === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
        <div class="text-xs text-slate-400">Bewegung im Bild<div class="mt-1 flex flex-wrap gap-1.5">${PC_FX.map(([k, l]) => `<button type="button" data-pce-fx="${k}" aria-pressed="${c.fx === k}" class="px-3 py-1.5 rounded-lg border text-sm ${c.fx === k ? 'border-gold-400 text-gold-200 bg-gold-500/10' : 'border-ink-600 text-slate-300 hover:border-gold-500/60'}">${l}</button>`).join('')}</div></div>`)}
      ${box(`${h('Vorderseite', 'Werte aus deinem Profil')}<div class="flex flex-wrap gap-x-5 gap-y-2">${show('energy', 'Energie', D.energy)}${show('kp', 'Kill-Punkte', D.kp)}${show('merit', 'Verdienst', D.merit)}${show('cmd', 'Kommandanten')}</div>
        <div class="text-xs text-slate-400">Rahmen nach Kill-Punkten<div class="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">${PC_RANKS.map(([k, l, v], i) => `<span class="pc-r-${k} inline-flex items-center gap-1.5 ${i === rk ? 'text-white font-semibold' : ''}"><i class="inline-block w-2.5 h-2.5 rotate-45" style="background:var(--r1,#d5d8de)"></i><span>${l}</span>${v ? ` <span class="text-slate-500 font-normal">${pcShort(v)}</span>` : ''}</span>`).join('')}</div>
        ${nx ? `<p class="mt-1.5">Noch ${pcShort(nx[2] - (+D.kp || 0))} bis ${nx[1]}</p>` : ''}</div>`)}
      ${box(`<div class="flex flex-wrap items-start justify-between gap-2">${h('KvK', 'Aus deiner KvK-History – für andere erst sichtbar, wenn du die Karte speicherst')}${show('kvk', 'zeigen')}</div>
        ${kr.map((r, i) => line(r, i)).join('')}${c.man.map((r, i) => line(r, i, true)).join('')}
        ${!kr.length ? `<p class="text-sm text-slate-400">${!(pc.row?.governor_id || (A.ownMeta() || {}).governor_id) ? 'Trag in deinem Profil deine Governor ID ein, dann erscheinen hier deine KvKs.' : 'Noch kein gespeichertes KvK für deinen Account. Du kannst unten eines von Hand eintragen.'}</p>` : ''}
        <details class="rounded-xl border border-ink-700 bg-ink-950/40 p-3 text-sm" ${pc.manOpen ? 'open' : ''} data-pce-manbox><summary class="cursor-pointer select-none text-gold-300">KvK von Hand eintragen</summary>
          <div class="mt-3 grid grid-cols-2 gap-3"><label class="text-xs text-slate-400 col-span-2">Name<input type="text" maxlength="40" data-pce-man="n" placeholder="z. B. KvK 5 Heroic Anthem" class="mt-1 ${inp}"></label>
          <label class="text-xs text-slate-400">Kill-Punkte<input type="text" inputmode="numeric" data-pce-man="kp" placeholder="z. B. 850 Mio" class="mt-1 ${inp} text-right"></label><label class="text-xs text-slate-400">Verdienst (optional)<input type="text" inputmode="numeric" data-pce-man="ac" class="mt-1 ${inp} text-right"></label>
          <button type="button" data-pce-manadd class="col-span-2 px-3 py-2 rounded-lg border border-gold-500/50 text-gold-300 hover:bg-gold-500/10">Hinzufügen</button></div></details>`)}
      ${box(`<div class="flex flex-wrap items-start justify-between gap-2">${h('Ark of Osiris', 'Siege aus dem Profil, der Rest aus deinem AoO Showcase')}${show('ark', 'zeigen')}</div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-300"><span>${[D.ark != null || aoo?.wins != null ? `${R.fmt(Math.max(+D.ark || 0, +aoo?.wins || 0))} Siege` : 'Noch keine Siege eingetragen', aoo?.mvp ? `${R.fmt(+aoo.mvp)}× MVP` : '', aoo?.role ? esc(aoo.role) : ''].filter(Boolean).map((x) => `<span class="pce-gap">${x}</span>`).join('')}</span>
        <button type="button" data-scs-tab="aoo" class="text-xs px-3 py-1.5 rounded-lg border border-gold-500/50 text-gold-300 hover:bg-gold-500/10">✎ AoO Showcase bearbeiten</button></div>`)}
      ${box(`${h('Rest der Rückseite')}<div class="flex flex-wrap gap-x-5 gap-y-2">${show('lk', 'Alleinherrscher', D.lk > 0 ? 1 : null)}${show('rec', 'Rekorde (getötet, geheilt)', D.uk || D.uh ? 1 : null)}</div>
        <label class="text-xs text-slate-400">Motto<input type="text" maxlength="90" data-pce="motto" value="${esc(c.motto)}" placeholder="${esc(aoo?.motto || 'z. B. Erst der Pass, dann der Kaffee')}" class="mt-1 ${inp}"></label>`)}
    </div>
    <div class="pce-prev flex flex-col gap-3 min-w-0"><div id="pcePrev">${pcPreview()}</div>
      <div class="panel rounded-2xl p-4 flex flex-col gap-2.5">
        <button type="button" data-pce-save ${pc.busy ? 'disabled' : ''} class="px-4 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-ink-950 font-semibold text-sm disabled:opacity-50">👤 Im Profil speichern</button>
        <div class="grid grid-cols-2 gap-2"><button type="button" data-pce-dl class="text-sm px-3 py-2 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300">⬇ Als Bild</button><button type="button" data-pce-feed class="text-sm px-3 py-2 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300">📰 Im Feed posten</button></div>
        ${pc.pub ? '<button type="button" data-pce-del class="text-xs px-3 py-1.5 rounded-lg text-slate-400 hover:text-red-300">✕ Aus Profil entfernen</button>' : '<p class="text-xs text-slate-500 text-center">Noch nicht im Profil – nur du siehst diese Karte.</p>'}
        <p id="pceDirty" class="text-xs text-amber-300 text-center ${pcDirty() ? '' : 'hidden'}">Geändert – andere sehen noch die alte Karte, bis du speicherst.</p>
        ${pc.missing ? '<p class="text-xs text-amber-300">In Supabase fehlt noch die Spalte player_card. Bis dahin bleibt die Karte nur für dich (SQL aus dem Chat ausführen, dann neu laden).</p>' : ''}
        <div id="scsMsg" class="text-xs min-h-[1em]"></div></div></div></div>`;
  }
  // Zahl aus „850 Mio“, „1,2 Mrd“, „850.000.000“
  const pcParse = (t) => { t = String(t || '').trim().toLowerCase(); const m = t.match(/^([\d.,\s]+)\s*(mrd|mio|tsd|b|m|k)?\.?$/); if (!m) return 0; const f = { mrd: 1e9, b: 1e9, mio: 1e6, m: 1e6, tsd: 1e3, k: 1e3 }[m[2]] || 1; let n = m[1].replace(/\s/g, '');
    n = f === 1 ? n.replace(/[.,]/g, '') : n.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'); return Math.round((+n || 0) * f); };
  const pcEdit = (fn, back) => { fn(pcDraft()); if (back !== undefined) pc.flip = back; pcKeep(); st.msg = ['', '']; render(); };
  root.addEventListener('change', (ev) => { const t = ev.target, k = t.dataset?.pce;
    if (t.dataset?.pceKvk !== undefined) { const id = t.dataset.pceKvk; pcEdit((c) => { c.off = t.checked ? c.off.filter((x) => x !== id) : [...c.off, id]; }, true); return; }
    if (!k || k === 'motto') return;
    if (k === 'bg') { pcEdit((c) => { c.bg = t.value === '__set' ? null : t.value; }); return; }
    if (k.startsWith('show:')) { const f = k.slice(5); pcEdit((c) => { if (t.checked) delete c.hide[f]; else c.hide[f] = true; }, ['kvk', 'ark', 'lk', 'rec'].includes(f)); return; }
    pcEdit((c) => { c[k] = t.checked; }, false); });
  root.addEventListener('input', (ev) => { if (ev.target.dataset?.pce !== 'motto') return; pcDraft().motto = ev.target.value.slice(0, 90); pc.flip = true; pcKeep(); pcRedraw(); });
  root.addEventListener('toggle', (ev) => { if (ev.target.matches?.('[data-pce-manbox]')) pc.manOpen = ev.target.open; }, true);
  root.addEventListener('click', (ev) => { const t = ev.target, q = (s) => t.closest(s);
    const p = q('[data-pce-pic]'); if (p) { pcEdit((c) => { c.pic = p.dataset.pcePic; if (c.pic === 'set') c.set = p.dataset.id; }, false); return; }
    const f = q('[data-pce-fx]'); if (f) { pcEdit((c) => { c.fx = f.dataset.pceFx; }, false); return; }
    const d = q('[data-pce-mandel]'); if (d) { pcEdit((c) => { c.man = c.man.filter((_, i) => i !== +d.dataset.pceMandel); }, true); return; }
    if (q('[data-pce-manadd]')) { const v = (k) => root.querySelector(`[data-pce-man="${k}"]`)?.value || '', kp = pcParse(v('kp')); if (!(kp > 0)) { msg('Trag die Kill-Punkte als Zahl ein, z. B. 850 Mio.', 'warn'); return; }
      pcEdit((c) => { c.man = [...c.man, pcRowNorm({ n: v('n').trim() || 'KvK', kp, ac: pcParse(v('ac')) })].slice(0, 12); delete c.hide.kvk; }, true); return; }
    if (q('[data-pce-save]')) { pcSave(false); return; }
    if (q('[data-pce-del]')) { pcSave(true); return; }
    if (q('[data-pce-dl]')) { pcOut(false); return; }
    if (q('[data-pce-feed]')) { pcOut(true); return; }
    if (q('[data-pce-reload]')) { pcLoad(); render(); } });
  function msg(t, tone) { st.msg = [t, tone]; const el = $('scsMsg'); if (!el) return; el.textContent = t; el.className = 'text-xs min-h-[1em] ' + ({ ok: 'text-emerald-400', warn: 'text-amber-300', err: 'text-red-300', busy: 'text-slate-300' }[tone] || 'text-slate-500'); }
  function render() {
    if (!root) return;
    giveBack();
    root.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div><h2 class="font-display text-2xl gold-text">🎨 Showcases</h2><p class="text-xs text-slate-500">Gear, KvK, Ark of Osiris und deine Playercard – hier bearbeiten und ins Profil laden</p></div>
        <button type="button" id="scsBack" class="text-xs px-3 py-1.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300">← Zurück</button>
      </div>
      <div class="pce-tabs grid gap-1 p-1 rounded-xl bg-ink-950 border border-ink-700" role="tablist">${tabBtn('gear', '⚔️ Gear Showcase')}${tabBtn('char', '🧍 Charakter Showcase')}${tabBtn('kvk', '🏁 KvK Showcase')}${tabBtn('aoo', '🏛️ AoO Showcase')}${tabBtn('card', '🃏 Playercard')}</div>
      ${st.tab === 'char' ? charSection() : ''}
      ${st.tab === 'gear' ? `<div class="flex flex-col gap-3"><p class="text-xs text-slate-500">Dein Showcase-Editor – alles, was du hier änderst, steht so auch in deinem Profil. Mit ✎ oben rechts öffnest du die Werkzeuge.</p><div id="scsGearHost"></div></div>` : ''}
      ${st.tab === 'kvk' ? kvkSection() : ''}
      ${st.tab === 'aoo' ? aooSection() : ''}
      ${st.tab === 'card' ? pcSection() : ''}`;
    if (st.tab === 'gear') takeShowcase();
    if ((st.tab === 'card' || st.tab === 'kvk') && !pc.loaded && !pc.loading && !pc.err) pcLoad();
    msg(st.msg[0], st.msg[1]);
  }
  root.addEventListener('click', (ev) => {
    const t = ev.target;
    const tb = t.closest('[data-scs-tab]'); if (tb) { st.tab = tb.dataset.scsTab; st.msg = ['', '']; render(); return; }
    if (t.closest('#scsBack')) { R.goView('feed'); return; }
    if (t.closest('[data-scs-kvk-edit]')) { const K = window.KvKCalc; if (K) { const s = K.getState(); s.tab = 'end'; s.open.endImg = true; K.setState(s); } R.goView('kvk'); K?.render(); return; }
    if (t.closest('[data-scs-kvk-del]')) { A.saveKvkCard(null).then(() => { window.dispatchEvent(new CustomEvent('kvk:card')); msg('✓ Aus dem Profil entfernt', 'ok'); render(); }).catch((e) => msg(e.message || String(e), 'err')); return; }
    if (t.closest('[data-scs-kvk-feed]') || t.closest('[data-aoo-feed]')) { R.goView('feed'); setTimeout(() => document.querySelector(t.closest('[data-aoo-feed]') ? '[data-feed-attach="aoo"]' : '[data-feed-attach="kvk"]')?.click(), 300); return; }
    const bg = t.closest('[data-aoo-bg]'); if (bg) { aooCur().bg = bg.dataset.aooBg; st.aooDirty = true; render(); return; }
    if (t.closest('[data-aoo-save]')) { saveAoo(false); return; }
    if (t.closest('[data-aoo-del]')) { saveAoo(true); return; }
  });
  root.addEventListener('input', (ev) => {
    const el = ev.target, k = el.dataset && el.dataset.aoo; if (!k) return;
    const c = aooCur(); st.aooDirty = true; $('scsAooDirty')?.classList.remove('hidden');
    if (k === 'cmd0' || k === 'cmd1') { c.cmds = c.cmds || []; c.cmds[+k.slice(3)] = el.value; }
    else if (k === 'wins' || k === 'mvp') c[k] = el.value === '' ? null : Math.max(0, Math.round(+el.value || 0));
    else c[k] = el.value;
    const box = $('scsAooPreview');   // Vorschau neu zeichnen
    if (box) box.innerHTML = `<div class="text-[10px] uppercase tracking-widest text-slate-500 mb-2">👁 Vorschau</div>${R.aooCardHTML(c, true)}`;
  });
  R.viewHooks.showcases = () => { if (!st.aooDirty) st.aoo = null; if (!pc.busy) { pc.loaded = false; pc.err = ''; } render(); };
};
