// Wiz fan Club – AOO Teil „Notizblock“: persönliche Notizen, überall in der Ark-Seite über die Sprechblase (auch im Replay-Vollbild)
// Wird von aoo/aoo.js zusammen mit den anderen Teilen geladen (alle Teile teilen sich denselben Code-Bereich).
// Speicher: Tabelle aoo_notepad (jeder sieht nur seine eigenen Zeilen) + Kopie im Browser, damit offline nichts verloren geht

  const NP = (() => {
    const T = (d, e) => (lang() === 'de' ? d : e), TAB = 'aoo_notepad', DAY = 864e5, COLS = ['', '#f5c542', '#38bdf8', '#34d399', '#f87171', '#a78bfa', '#fb923c'];
    let L = [], uid_ = null, root = null, win = null, saveT = 0, state = '', noTab = false, lastPull = 0, busy = false, q = '', trash = false, menuO = false, mapO = null, range = null;
    const W = (() => { const d = { open: false, big: false, x: null, y: null, w: 340, h: 400, id: '', bx: null, by: null }; try { return Object.assign(d, JSON.parse(LS.get('aoo_np_win', '{}'))); } catch (e) { return d; } })();
    const saveW = () => LS.set('aoo_np_win', JSON.stringify(W));
    const key = () => 'aoo_np_' + (uid_ || 'local'), now = () => new Date().toISOString(), ms = (t) => { const v = Date.parse(t || ''); return Number.isFinite(v) ? v : 0; };
    const id_ = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)));
    const phone = () => window.innerWidth < 640, cur = () => L.find((n) => n.id === W.id && !n.del) || null, $ = (s) => root && root.querySelector(s);
    const keep = () => { try { localStorage.setItem(key(), JSON.stringify(L)); } catch (e) { /* voll oder gesperrt: dann nur online */ } };
    const live = () => (window.AooLive && window.AooLive.current ? window.AooLive.current() : null);
    // ---- erlaubtes HTML: nur einfache Formatierung und eigene Marken, alles andere wird Text
    function clean(html) {
      const doc = new DOMParser().parseFromString('<body>' + String(html || '') + '</body>', 'text/html'); let n = 0;
      const walk = (nd) => { let o = ''; nd.childNodes.forEach((c) => { if (++n > 20000) return; if (c.nodeType === 3) { o += esc(c.data); return; } if (c.nodeType !== 1) return; const t = c.nodeName;
        if (t === 'BR') { o += '<br>'; return; } if (/^(SCRIPT|STYLE|IFRAME|OBJECT|TEMPLATE|SVG|MATH)$/i.test(t)) return; const k = c.dataset || {};
        if (t === 'SPAN' && k.k === 't' && /^\d+_\d+$/.test(k.id || '') && /^\d{1,5}$/.test(k.s || '')) { o += chipT(k.id, +k.s, c.textContent.replace('🕒', '').trim()); return; }
        if (t === 'SPAN' && k.k === 'p' && /^\d{1,4}$/.test(k.x || '') && /^\d{1,4}$/.test(k.y || '')) { o += chipP(+k.x, +k.y, c.textContent.replace('📍', '').trim()); return; }
        const i = walk(c); if (t === 'DIV' && c.classList.contains('np-ck')) { o += `<div class="np-ck" data-c="${k.c === '1' ? 1 : 0}">${i || '<br>'}</div>`; return; }
        const m = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', H1: 'h3', H2: 'h3', H3: 'h3', UL: 'ul', OL: 'ol', LI: 'li', DIV: 'div', P: 'div' }[t]; o += m ? `<${m}>${i || (m === 'div' || m === 'li' || m === 'h3' ? '<br>' : '')}</${m}>` : i; }); return o; };
      return walk(doc.body);
    }
    const chipT = (id, s, l) => `<span class="np-chip" contenteditable="false" data-k="t" data-id="${esc(id)}" data-s="${s}">🕒 ${esc(l || '')}</span>`;
    const chipP = (x, y, l) => `<span class="np-chip" contenteditable="false" data-k="p" data-x="${x}" data-y="${y}">📍 ${esc(l || x + '/' + y)}</span>`;
    const plain = (html) => { const d = new DOMParser().parseFromString('<body>' + String(html || '').replace(/<\/(div|h3|li)>|<br>|<\/span>/g, '$& ') + '</body>', 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
    function toText(n) {   // für Discord: ** fett **, ## Überschrift, Listen, Häkchen
      const d = new DOMParser().parseFromString('<body>' + n.body + '</body>', 'text/html'), out = []; let line = '';
      const nl = () => { out.push(line); line = ''; }; const inl = (nd) => { let o = ''; nd.childNodes.forEach((c) => { if (c.nodeType === 3) o += c.data; else if (c.nodeName === 'BR') o += '\n'; else { const i = inl(c); o += c.nodeName === 'B' && i.trim() ? `**${i.trim()}**` : c.nodeName === 'I' && i.trim() ? `*${i.trim()}*` : i; } }); return o; };
      const blk = (nd) => nd.childNodes.forEach((c) => { const t = c.nodeName; if (t === 'H3') { if (line) nl(); line = '## ' + inl(c); nl(); } else if (t === 'UL' || t === 'OL') { if (line) nl(); let i = 0; c.childNodes.forEach((x) => { line = (t === 'OL' ? ++i + '. ' : '- ') + inl(x).trim(); nl(); }); } else if (t === 'DIV') { if (line) nl(); if (c.classList.contains('np-ck')) { line = (c.dataset.c === '1' ? '☑ ' : '☐ ') + inl(c).trim(); nl(); } else if (c.querySelector('div,ul,ol,h3')) blk(c); else { line = inl(c).replace(/\n$/, ''); nl(); } } else if (t === 'BR') nl(); else line += c.nodeType === 3 ? c.data : inl({ childNodes: [c] }); });
      blk(d.body); if (line) nl(); return (n.title ? `**${n.title}**\n` : '') + out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }
    // ---- Laden, Speichern, Abgleich
    const me = () => (window.RokAuth && window.RokAuth.myId ? window.RokAuth.myId() : null);
    function boot() { const u = me(); if (u === uid_ && root) return; uid_ = u; L = []; noTab = false; lastPull = 0; try { const x = JSON.parse(localStorage.getItem(key()) || '[]'); if (Array.isArray(x)) L = x.filter((n) => n && n.id); } catch (e) { L = []; } pull(); }
    const row = (n) => ({ id: n.id, user_id: uid_, title: (n.title || '').slice(0, 200), body: n.body || '', color: n.color || '', pin: !!n.pin, created_at: n.c || n.u, updated_at: n.u, deleted_at: n.del || null });
    const errTab = (e) => /aoo_notepad|42P01|PGRST205|does not exist|schema cache/i.test(String(e && (e.code + ' ' + e.message)));
    const tooLong = (n) => n.dirty && (n.body || '').length > 195000;   // die Datenbank nimmt höchstens 200.000 Zeichen je Notiz
    async function push() {
      const sb = db(); clearTimeout(saveT); if (!sb || !uid_ || noTab) { state = 'local'; paintState(); return; } const D = L.filter((n) => n.dirty && !tooLong(n)); if (!D.length) { state = L.some(tooLong) ? 'long' : 'ok'; paintState(); return; } if (busy) { saveT = setTimeout(push, 600); return; }
      busy = true; state = 'save'; paintState(); const snap = D.map((n) => [n, n.u]);
      try { const r = await sb.from(TAB).upsert(D.map(row)); if (r.error) throw r.error; snap.forEach(([n, u]) => { n.base = u; if (n.u === u) n.dirty = false; }); keep(); state = L.some((n) => n.dirty && !tooLong(n)) ? 'save' : L.some(tooLong) ? 'long' : 'ok'; }
      catch (e) { if (errTab(e)) noTab = true; state = noTab ? 'local' : 'err'; if (!noTab) saveT = setTimeout(push, 15000); }
      busy = false; paintState(); if (state === 'save') saveT = setTimeout(push, 700);
    }
    async function pull() {
      const sb = db(); if (!sb || !uid_ || noTab || busy) return; busy = true; lastPull = Date.now(); const u0 = uid_;
      try { const r = await sb.from(TAB).select('id,title,body,color,pin,created_at,updated_at,deleted_at').eq('user_id', uid_).order('updated_at', { ascending: false }).limit(1000); if (r.error) throw r.error; if (u0 !== uid_) { busy = false; return; }
        const S = new Map((r.data || []).map((x) => [x.id, x])), typing = win && win.contains(document.activeElement) ? W.id : ''; let ch = false;
        for (const x of S.values()) { const n = L.find((k) => k.id === x.id), v = { id: x.id, title: x.title || '', body: clean(x.body), color: /^#[0-9a-f]{6}$/i.test(x.color || '') ? x.color : '', pin: !!x.pin, c: x.created_at, u: x.updated_at, base: x.updated_at, del: x.deleted_at || null, dirty: false };
          if (!n) { L.push(v); ch = true; continue; } if (ms(x.updated_at) === ms(n.base) || ms(x.updated_at) === ms(n.u)) continue;
          if (!n.dirty) { Object.assign(n, v); ch = true; } else if (ms(x.updated_at) > ms(n.base) && (x.body !== n.body || x.title !== n.title) && n.id !== typing) { L.push(Object.assign({}, n, { id: id_(), title: (n.title || T('Notiz', 'Note')) + T(' (Kopie von diesem Gerät)', ' (copy from this device)'), base: null, dirty: true })); Object.assign(n, v); ch = true; } }
        const n0 = L.length; L = L.filter((n) => S.has(n.id) || n.dirty || !n.base); if (L.length !== n0) ch = true;   // auf einem anderen Gerät endgültig gelöscht
        const old = L.filter((n) => n.del && ms(n.del) < Date.now() - 30 * DAY); if (old.length) { L = L.filter((n) => !old.includes(n)); await sb.from(TAB).delete().in('id', old.map((n) => n.id)); ch = true; }
        keep(); state = 'ok'; if (ch && !typing) { if (W.open) draw(); } }
      catch (e) { if (errTab(e)) noTab = true; state = noTab ? 'local' : 'err'; }
      busy = false; paintState(); if (L.some((n) => n.dirty)) push();
    }
    function touch(n) { n.u = now(); n.dirty = true; state = 'save'; keep(); paintState(); clearTimeout(saveT); saveT = setTimeout(push, 900); }
    function fresh(t) { const n = { id: id_(), title: t || '', body: '', color: '', pin: false, c: now(), u: now(), base: null, del: null, dirty: true }; L.push(n); W.id = n.id; saveW(); return n; }
    const sorted = () => L.filter((n) => !!n.del === trash && (!q || (n.title + ' ' + plain(n.body)).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || ms(b.u) - ms(a.u));
    // ---- Zeichnen
    const IC = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#07090f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 4.500h16a1.500 1.500 0 0 1 1.500 1.500v9.500A1.500 1.500 0 0 1 20 17h-8.500L7 21v-4H4a1.500 1.500 0 0 1-1.500-1.500V6A1.500 1.500 0 0 1 4 4.500z"/><path d="M7 9h10M7 12.500h6"/></svg>';
    const btn = (k, l, ti, on, c) => `<button type="button" data-np="${k}" title="${esc(ti)}" aria-label="${esc(ti)}"${on == null ? '' : ` aria-pressed="${!!on}"`} class="np-b ${c || ''}">${l}</button>`;
    const when = (t) => { const d = new Date(t), h = (Date.now() - d) / 36e5; return h < 20 ? d.toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString(loc(), { day: '2-digit', month: '2-digit', year: h > 24 * 300 ? '2-digit' : undefined }); };
    function css() {
      if (document.getElementById('np-css')) return; const s = document.createElement('style'); s.id = 'np-css';
      s.textContent = `.np-root{position:fixed;inset:0;pointer-events:none;z-index:58;font-size:13px;line-height:1.45;color:#e2e8f0}.np-root.np-top{z-index:10050}.np-root>*{pointer-events:auto}.aoo-live.alv-kino>.np-root:not(.np-off){display:block}.np-root.np-off{display:none}
      .np-bub{position:absolute;width:52px;height:52px;border-radius:50%;border:2px solid #fde68a;background:linear-gradient(145deg,#f5c542,#c8941c);box-shadow:0 6px 22px rgba(0,0,0,.55);display:grid;place-items:center;cursor:pointer;touch-action:none}.np-bub:hover{filter:brightness(1.1)}.np-bub:focus-visible,.np-b:focus-visible{outline:2px solid #fff;outline-offset:2px}
      .np-win{position:absolute;display:flex;flex-direction:column;background:#0b101b;border:1px solid #33415f;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.65);overflow:hidden}.np-win.np-mini{min-width:250px;min-height:200px}
      .np-head{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 8px;background:#121a2b;border-bottom:1px solid #24304a;cursor:move;touch-action:none;user-select:none}.np-win.np-big .np-head,.np-win.np-sheet .np-head{cursor:default}
      .np-ti{flex:1;min-width:0;background:transparent;border:0;color:#fff;font-weight:700;font-size:15px;padding:3px 4px;border-radius:6px;cursor:text}.np-ti:focus{outline:1px solid #f5c542;background:#07090f}.np-ti::placeholder{color:#64748b}
      .np-b{min-width:28px;height:28px;padding:0 6px;border-radius:7px;border:1px solid transparent;background:transparent;color:#cbd5e1;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}.np-b:hover{background:#24304a;color:#fff}.np-b[aria-pressed=true]{background:#f5c542;color:#07090f}.np-b.np-go{background:#f5c542;color:#07090f;font-weight:700}.np-b.np-line{border-color:#33415f}
      .np-bar{display:flex;flex-wrap:wrap;gap:2px;padding:4px 6px;border-bottom:1px solid #1c2740;background:#0e1524}
      .np-ed{flex:1;min-height:60px;overflow-y:auto;padding:10px 12px 24px;outline:none;font-size:14px;overflow-wrap:anywhere}.np-ed:empty:before{content:attr(data-ph);color:#64748b}.np-ed h3{font-size:17px;font-weight:800;color:#fde68a;margin:8px 0 2px}.np-ed ul{list-style:disc;padding-left:20px;margin:2px 0}.np-ed ol{list-style:decimal;padding-left:22px;margin:2px 0}.np-ed b{color:#fff;font-weight:800}
      .np-ck{position:relative;padding-left:24px;margin:3px 0}.np-ck:before{content:'';position:absolute;left:2px;top:3px;width:14px;height:14px;border:2px solid #94a3b8;border-radius:4px;background:#07090f;cursor:pointer}.np-ck[data-c="1"]{color:#7c8aa3;text-decoration:line-through}.np-ck[data-c="1"]:before{background:#22c55e;border-color:#22c55e;content:'✓';color:#07090f;font-size:12px;line-height:13px;text-align:center;font-weight:900;text-decoration:none}
      .np-chip{display:inline-block;padding:0 7px;border-radius:9px;background:#1e3a5f;color:#bae6fd;font-weight:700;cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums}.np-chip:hover{background:#2563eb;color:#fff}.np-chip[data-k=p]{background:#3b2a0a;color:#fde68a}.np-chip[data-k=p]:hover{background:#a16207;color:#fff}
      .np-foot{display:flex;align-items:center;gap:6px;padding:4px 8px;border-top:1px solid #1c2740;font-size:11px;color:#94a3b8;background:#0e1524}.np-foot .np-st{flex:1;min-width:0}
      .np-list{display:flex;flex-direction:column;min-height:0;background:#0a0f1a}.np-big .np-list{width:250px;border-right:1px solid #24304a;flex:none}.np-items{flex:1;overflow-y:auto;padding:4px}.np-it{display:block;width:100%;text-align:left;border-radius:9px;padding:6px 8px;border-left:4px solid transparent;color:#cbd5e1;cursor:pointer;background:transparent}.np-it:hover{background:#151f33}.np-it[aria-current=true]{background:#1e2a44;color:#fff}.np-it b{display:block;color:#fff;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.np-it span{display:block;font-size:11px;color:#8b9ab5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .np-q{margin:6px;background:#07090f;border:1px solid #24304a;border-radius:8px;padding:5px 8px;color:#fff;font-size:13px}.np-body{flex:1;min-height:0;display:flex}.np-main{flex:1;min-width:0;display:flex;flex-direction:column}.np-pop{position:absolute;left:6px;right:6px;top:42px;bottom:34px;z-index:3;border:1px solid #33415f;border-radius:10px;overflow:hidden}.np-map{position:absolute;inset:0;z-index:4;background:#07090ff5;display:flex;flex-direction:column;gap:6px;padding:8px}.np-map svg{flex:1;min-height:0;width:100%;border-radius:8px;cursor:crosshair}
      .np-rs{position:absolute;right:0;bottom:0;width:20px;height:20px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#64748b 50%,#64748b 60%,transparent 60%,transparent 72%,#64748b 72%,#64748b 82%,transparent 82%)}.np-col{width:18px;height:18px;border-radius:50%;border:2px solid #33415f;cursor:pointer;padding:0}.np-col[aria-pressed=true]{border-color:#fff}
      @media (max-width:639px){.np-big .np-list{width:100%;border-right:0}.np-ed{font-size:16px}.np-ti,.np-q{font-size:16px}.np-b{min-width:34px;height:34px}}`;
      document.head.appendChild(s);
    }
    const stTxt = () => (state === 'long' ? '⚠️ ' + T('zu lang zum Speichern: bitte auf zwei Notizen aufteilen', 'too long to save: please split it into two notes') : state === 'save' ? T('speichert …', 'saving …') : state === 'err' ? '⚠️ ' + T('nicht gespeichert, neuer Versuch läuft', 'not saved, retrying') : state === 'local' ? (noTab ? '⚠️ ' + (accInfo().admin ? T('nur in diesem Browser: SQL für den Notizblock fehlt noch', 'this browser only: the notepad SQL is missing') : T('nur in diesem Browser gespeichert', 'saved in this browser only')) : T('nur in diesem Browser gespeichert', 'saved in this browser only')) : '✓ ' + T('gespeichert', 'saved'));
    function paintState() { const e = $('.np-st'); if (e) e.textContent = stTxt(); }
    function listHtml() {
      const A = sorted(), nT = L.filter((n) => n.del).length;
      return `<input class="np-q" data-np-q type="search" value="${esc(q)}" placeholder="${T('Suchen …', 'Search …')}" aria-label="${T('Notizen durchsuchen', 'Search notes')}"><div class="np-items">${A.map((n) => trash ? `<div class="np-it" style="border-left-color:${n.color || '#33415f'};cursor:default"><b>${esc(n.title || plain(n.body).slice(0, 40) || T('Ohne Titel', 'Untitled'))}</b><span>${T('gelöscht', 'deleted')} ${when(n.del)} · ${T('noch', 'still')} ${Math.max(1, Math.ceil(30 - (Date.now() - ms(n.del)) / DAY))} ${T('Tage da', 'days left')}</span><span style="display:flex;gap:4px;margin-top:3px"><button type="button" class="np-b np-line" data-np-back="${n.id}">↩ ${T('zurückholen', 'restore')}</button><button type="button" class="np-b np-line" data-np-kill="${n.id}">${T('endgültig löschen', 'delete for good')}</button></span></div>`
        : `<button type="button" class="np-it" data-np-open="${n.id}" aria-current="${n.id === W.id}" style="border-left-color:${n.color || '#33415f'}"><b>${n.pin ? '📌 ' : ''}${esc(n.title || plain(n.body).slice(0, 40) || T('Ohne Titel', 'Untitled'))}</b><span>${when(n.u)} · ${esc(plain(n.body).slice(0, 60)) || T('leer', 'empty')}</span></button>`).join('') || `<div style="padding:14px;color:#64748b;text-align:center">${trash ? T('Papierkorb ist leer.', 'Trash is empty.') : q ? T('Nichts gefunden.', 'Nothing found.') : T('Noch keine Notizen.', 'No notes yet.')}</div>`}</div>
        <div class="np-foot">${btn('new', '＋ ' + T('Neue Notiz', 'New note'), T('Neue Notiz', 'New note'), null, 'np-go')}<span class="np-st"${W.big && !phone() ? ' style="display:none"' : ''}></span>${btn('trash', '🗑 ' + nT, T('Papierkorb', 'Trash'), trash)}</div>`;
    }
    const REP = () => { const v = live(); return v && /^\d+_\d+$/.test(v.id) ? v : null; };
    function barHtml(n) {
      return `<div class="np-bar">${btn('b', '<b>B</b>', T('Fett (Strg+B)', 'Bold (Ctrl+B)'))}${btn('i', '<i>I</i>', T('Kursiv (Strg+I)', 'Italic (Ctrl+I)'))}${btn('h', 'H', T('Überschrift', 'Heading'))}${btn('ul', '•', T('Liste', 'List'))}${btn('ck', '☑', T('Checkliste', 'Checklist'))}${btn('time', '🕒', T('Zeit aus dem Replay einfügen', 'Insert the replay time'))}${btn('place', '📍', T('Ort auf der Karte einfügen', 'Insert a map location'))}<span style="flex:1"></span>${btn('pin', '📌', T('Oben anheften', 'Pin to top'), n.pin)}${btn('copy', '📋', T('Für Discord kopieren', 'Copy for Discord'))}${btn('del', '🗑', T('In den Papierkorb', 'Move to trash'))}</div>
        <div class="np-bar" style="gap:6px;align-items:center">${COLS.map((c) => `<button type="button" class="np-col" data-np-col="${c}" aria-pressed="${(n.color || '') === c}" aria-label="${T('Farbe', 'Colour')}" style="background:${c || '#0b101b'}"></button>`).join('')}</div>`;
    }
    function draw() {
      if (!root) return; if (win) { win.remove(); win = null; } menuO = false; mapO = null; if (!W.open) { bubble(); return; } const n = cur(), ph = phone(), big = W.big;
      win = document.createElement('div'); win.className = 'np-win ' + (big ? 'np-big' : ph ? 'np-sheet' : 'np-mini'); win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', T('Notizblock', 'Notepad'));
      const ed = n ? `${barHtml(n)}<div class="np-ed" data-np-ed contenteditable="true" role="textbox" aria-multiline="true" spellcheck="true" data-ph="${T('Hier schreiben …', 'Write here …')}">${n.body}</div>` : `<div style="flex:1;display:grid;place-items:center;padding:20px;text-align:center;color:#94a3b8"><div>${T('Schreib auf, was du dir für die Ark merken willst.', 'Write down what you want to remember for the Ark.')}<br><span style="display:inline-block;margin-top:10px">${btn('new', '＋ ' + T('Neue Notiz', 'New note'), T('Neue Notiz', 'New note'), null, 'np-go')}</span></div></div>`;
      const head = `<div class="np-head" data-np-drag>${big && ph && n && !W.lst ? btn('list', '←', T('Zur Liste', 'To the list')) : ''}${!big ? btn('list', '☰', T('Alle Notizen', 'All notes')) : ''}${n && !(big && ph && W.lst) ? `<input class="np-ti" data-np-ti value="${esc(n.title)}" maxlength="200" placeholder="${T('Titel', 'Title')}" aria-label="${T('Titel', 'Title')}">` : `<b class="np-ti" style="cursor:inherit">💬 ${T('Notizblock', 'Notepad')}</b>`}${!big ? btn('new', '＋', T('Neue Notiz', 'New note')) : ''}${btn('size', big ? '🗗' : '⛶', big ? T('Kleines Fenster', 'Small window') : T('Großes Fenster', 'Large window'))}${btn('min', '–', T('Zuklappen (Taste M)', 'Minimise (key M)'))}</div>`;
      const foot = `<div class="np-foot"><span class="np-st"></span>${big ? '' : '<span style="width:14px"></span>'}</div>`;
      if (big && ph) win.innerHTML = head + `<div class="np-body">${W.lst || !n ? `<div class="np-list">${listHtml()}</div>` : `<div class="np-main">${ed}${foot}</div>`}</div>`;
      else if (big) win.innerHTML = head + `<div class="np-body"><div class="np-list">${listHtml()}</div><div class="np-main">${ed}${foot}</div></div>`;
      else win.innerHTML = head + `<div class="np-main">${ed}</div>${foot}${ph ? '' : '<div class="np-rs" data-np-rs></div>'}`;
      root.appendChild(win); size(); bubble(); paintState();
    }
    function size() {
      if (!win) return; const vw = window.innerWidth, vh = window.innerHeight, s = win.style; s.left = s.top = s.right = s.bottom = s.width = s.height = '';
      if (W.big) { if (phone()) { s.left = s.top = '0'; s.width = '100%'; s.height = '100%'; s.borderRadius = '0'; } else { const w = Math.min(1100, vw - 40), h = Math.min(820, vh - 40); s.width = w + 'px'; s.height = h + 'px'; s.left = (vw - w) / 2 + 'px'; s.top = (vh - h) / 2 + 'px'; } return; }
      if (phone()) { s.left = '0'; s.right = '0'; s.bottom = '0'; s.height = '58%'; s.borderRadius = '14px 14px 0 0'; return; }
      const w = Math.max(250, Math.min(vw - 16, W.w)), h = Math.max(200, Math.min(vh - 16, W.h)), x = W.x == null ? vw - w - 18 : W.x, y = W.y == null ? vh - h - 84 : W.y; s.width = w + 'px'; s.height = h + 'px'; s.left = Math.max(4, Math.min(vw - w - 4, x)) + 'px'; s.top = Math.max(4, Math.min(vh - h - 4, y)) + 'px';
    }
    function bubble() {
      const b = $('.np-bub'); if (!b) return; const vw = window.innerWidth, vh = window.innerHeight, kino = root.classList.contains('np-top'); b.style.display = W.open && (W.big || phone()) ? 'none' : ''; b.setAttribute('aria-expanded', String(!!W.open)); b.title = T('Notizblock (Taste M)', 'Notepad (key M)'); b.setAttribute('aria-label', b.title);
      const x = W.bx == null ? (kino ? 14 : vw - 70) : W.bx * (vw - 52), y = W.by == null ? vh - (kino ? 128 : 72) : W.by * (vh - 52); b.style.left = Math.max(2, Math.min(vw - 54, x)) + 'px'; b.style.top = Math.max(2, Math.min(vh - 54, y)) + 'px';
    }
    // ---- Text bearbeiten
    const edEl = () => $('[data-np-ed]');
    function store() { const n = cur(), e = edEl(); if (!n || !e) return; const h = clean(e.innerHTML), v = h === '<br>' || h === '<div><br></div>' ? '' : h; if (v.length > 200000) { state = 'err'; paintState(); return; } if (v !== n.body) { n.body = v; touch(n); } }
    const keepRange = () => { const s = window.getSelection(), e = edEl(); if (s.rangeCount && e && e.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); };
    function focusEd() { const e = edEl(); if (!e) return; const s = window.getSelection(); if (document.activeElement === e && s.rangeCount && e.contains(s.anchorNode)) return; e.focus(); if (range && e.contains(range.startContainer)) { s.removeAllRanges(); s.addRange(range); } else { const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); s.removeAllRanges(); s.addRange(r); } }
    const insHtml = (h) => { focusEd(); document.execCommand('insertHTML', false, h + ' '); store(); };
    const block = () => { let nd = window.getSelection().anchorNode; const e = edEl(); if (!e || !nd || !e.contains(nd)) return null; if (nd === e) return null; while (nd.parentNode && nd.parentNode !== e) { if (nd.nodeType === 1 && /^(LI|DIV|H3)$/.test(nd.nodeName)) break; nd = nd.parentNode; } return nd; };
    function fmtIt(k) {
      focusEd(); if (k === 'b') document.execCommand('bold'); else if (k === 'i') document.execCommand('italic'); else if (k === 'ul') document.execCommand('insertUnorderedList');
      else if (k === 'h') { const b = block(); document.execCommand('formatBlock', false, b && b.nodeName === 'H3' ? 'div' : 'h3'); }
      else if (k === 'ck') { let b = block(); if (b && b.nodeName === 'LI') { document.execCommand('insertUnorderedList'); b = block(); } if (!b || b.nodeType === 3 || b.nodeName !== 'DIV') { document.execCommand('formatBlock', false, 'div'); b = block(); } if (b && b.nodeName === 'DIV') { if (b.classList.contains('np-ck')) { b.classList.remove('np-ck'); b.removeAttribute('data-c'); } else { b.className = 'np-ck'; b.dataset.c = '0'; } } else insHtml('<div class="np-ck" data-c="0"><br></div>'); }
      store();
    }
    // ---- 🕒 Zeit und 📍 Ort
    function addTime() { const v = REP(); if (!v) { flash(T('Öffne zuerst ein Replay, dann kann ich die Uhrzeit einfügen.', 'Open a replay first, then I can insert the time.')); return; } insHtml(chipT(v.id, v.sec(), `${v.clock()} · ${v.title()}`)); }
    function goTime(id, s) { const v = live(); if (v && v.id === id) { v.seekSec(s); return; } if (!canReplay()) { flash(T('Für Replays fehlt dir das Häkchen „AoO-Replay“.', 'You are missing the “AoO Replay” tick.')); return; } if (W.big) { W.big = false; saveW(); draw(); } const kd = id.split('_')[0]; if (kd !== String(KD) && kdList().includes(kd)) switchKd(kd); rpOpen = { id, t: s }; selM = ''; sub = 'replay'; LS.set('aoo_sub', sub); render(); }
    const near = (x, y) => { const p = g2i([x, y]); let b = null, bd = 30; BLD.forEach((q_) => { const d = Math.hypot(q_.x - p[0], q_.y + 10 - p[1]); if (d < bd) { bd = d; b = q_; } }); return b ? bName(b, I18N[lang()]) : ''; };
    function mapView(x, y) {   // kleine Karte: Ort zeigen (x,y gegeben) oder auswählen
      mapO = { x, y, pick: x == null }; const B_ = [-150, -70, MAP_W + 330, MAP_H + 180], old = $('.np-map'); if (old) old.remove(); const m = document.createElement('div'); m.className = 'np-map';
      const p = x != null ? g2i([x, y]) : null; m.innerHTML = `<div style="display:flex;align-items:center;gap:6px"><b style="flex:1">${p ? `📍 ${esc(near(x, y) ? near(x, y) + ' · ' : '')}X ${x} · Y ${y}` : T('Tippe auf die Karte', 'Tap on the map')}</b>${p && live() ? btn('mapgo', '🎬 ' + T('im Replay zeigen', 'show in replay'), T('im Replay zeigen', 'show in replay'), null, 'np-line') : ''}${btn('mapx', '✕', T('Schließen', 'Close'))}</div><svg viewBox="${B_.join(' ')}" preserveAspectRatio="xMidYMid meet"><rect x="${B_[0]}" y="${B_[1]}" width="${B_[2]}" height="${B_[3]}" fill="#d1af83"/><image href="${MAP_URL}" width="${MAP_W}" height="${MAP_H}"/>${typeof rssLayer === 'function' ? rssLayer({ faint: true, heat: false }) : ''}${p ? `<circle cx="${p[0]}" cy="${p[1]}" r="60" fill="none" stroke="#dc2626" stroke-width="10"/><circle cx="${p[0]}" cy="${p[1]}" r="12" fill="#dc2626" stroke="#fff" stroke-width="5"/>` : ''}</svg>`;
      (win || root).appendChild(m);
    }
    function pickAt(e) { const sv = e.target.closest('svg'), pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const c = sv.getScreenCTM(); if (!c) return; const r = pt.matrixTransform(c.inverse()); let g = i2g([r.x, r.y]).map((v) => Math.round(v)), best = null, bd = 16; RSS.forEach((s) => { const k = rssPt(s), d = Math.hypot(k[0] - r.x, k[1] - r.y); if (d < bd) { bd = d; best = s; } }); if (best) g = [Math.round(best[0]), Math.round(best[1])]; if (!(g[0] > 0 && g[1] > 0 && g[0] < 9999 && g[1] < 9999)) return; const nm = best ? `${T('Stufe', 'Level')} ${best[2]} ${g[0]}/${g[1]}` : near(g[0], g[1]); $('.np-map').remove(); mapO = null; insHtml(chipP(g[0], g[1], nm || `${g[0]}/${g[1]}`)); }
    let flT = 0; function flash(t) { const e = $('.np-st'); if (!e) return; e.textContent = t; clearTimeout(flT); flT = setTimeout(paintState, 3500); }
    // ---- Klicks und Tasten
    function toggle(on) { W.open = on == null ? !W.open : on; if (W.open) { boot(); if (!cur() && !W.big) { const a = L.filter((n) => !n.del).sort((x, y) => ms(y.u) - ms(x.u))[0]; W.id = a ? a.id : ''; } if (Date.now() - lastPull > 20000) pull(); } else store(); saveW(); draw(); if (W.open && !phone()) { const e = edEl(); if (e) { range = null; focusEd(); } } }
    function act(k) {
      const n = cur();
      if (k === 'min') toggle(false); else if (k === 'size') { store(); W.big = !W.big; W.lst = false; saveW(); draw(); if (!phone() && edEl()) { range = null; focusEd(); } } else if (k === 'new') { store(); trash = false; q = ''; W.lst = false; fresh(); touch(cur()); draw(); const t = $('[data-np-ti]'); if (t) t.focus(); }
      else if (k === 'list') { store(); if (W.big) { W.lst = true; draw(); return; } menuO = !menuO; const o = $('.np-pop'); if (o) o.remove(); if (menuO) { const d = document.createElement('div'); d.className = 'np-pop np-list'; d.innerHTML = listHtml(); win.appendChild(d); } }
      else if (k === 'trash') { trash = !trash; relist(); } else if (k === 'mapx') { $('.np-map').remove(); mapO = null; } else if (k === 'mapgo') { const v = live(), o = mapO; if (v && o) { if (W.big) { W.big = false; saveW(); draw(); } else act('mapx'); v.glideTo(o.x, o.y); } }
      else if (!n) return; else if (['b', 'i', 'h', 'ul', 'ck'].includes(k)) fmtIt(k); else if (k === 'time') addTime(); else if (k === 'place') mapView(null, null);
      else if (k === 'pin') { n.pin = !n.pin; touch(n); const b = $('[data-np="pin"]'); if (b) b.setAttribute('aria-pressed', String(n.pin)); if (W.big) relist(); }
      else if (k === 'copy') { store(); const t = toText(n); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => flash('📋 ' + T('kopiert', 'copied')), () => { UI.form(T('Text markieren und kopieren:', 'Select and copy the text:'), [{ k: 'x', v: t, max: 100000, area: 1 }], { title: T('Notiz kopieren', 'Copy note'), ok: 'OK', cancel: '' }); }); }
      else if (k === 'del') { store(); if (!n.title && !n.body) { L = L.filter((x) => x !== n); keep(); if (n.base) { n.del = now(); L.push(n); touch(n); } } else { n.del = now(); touch(n); } W.id = ''; if (!W.big) { const a = L.filter((x) => !x.del).sort((x, y) => ms(y.u) - ms(x.u))[0]; W.id = a ? a.id : ''; } else if (phone()) W.lst = true; saveW(); draw(); flash('🗑 ' + T('Im Papierkorb, 30 Tage lang wiederherstellbar', 'In the trash, can be restored for 30 days')); }
    }
    function relist() { const l = $('.np-list'); if (!l) return; const f = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-np-q]'), sc = l.querySelector('.np-items'), y = sc ? sc.scrollTop : 0; l.innerHTML = listHtml(); const s2 = l.querySelector('.np-items'); if (s2) s2.scrollTop = y; paintState(); if (f) { const i = l.querySelector('[data-np-q]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
    function onClick(e) {
      e.stopPropagation(); const t = e.target; let b;
      if ((b = t.closest('.np-chip'))) { if (b.dataset.k === 't') goTime(b.dataset.id, +b.dataset.s); else mapView(+b.dataset.x, +b.dataset.y); return; }
      if (mapO && mapO.pick && t.closest('.np-map svg')) { pickAt(e); return; }
      if ((b = t.closest('.np-ck')) && e.clientX - b.getBoundingClientRect().left < 22) { b.dataset.c = b.dataset.c === '1' ? '0' : '1'; store(); return; }
      if ((b = t.closest('[data-np-open]'))) { store(); W.id = b.dataset.npOpen; W.lst = false; saveW(); range = null; draw(); return; }
      if ((b = t.closest('[data-np-back]'))) { const n = L.find((x) => x.id === b.dataset.npBack); if (n) { n.del = null; touch(n); W.id = n.id; trash = false; W.lst = false; saveW(); draw(); } return; }
      if ((b = t.closest('[data-np-kill]'))) { const n = L.find((x) => x.id === b.dataset.npKill); if (n) UI.confirm(T('Sie lässt sich danach nicht zurückholen.', 'It cannot be brought back afterwards.'), { title: T('Notiz endgültig löschen?', 'Delete this note for good?'), ok: T('Löschen', 'Delete'), cancel: T('Behalten', 'Keep'), danger: true }).then((ok) => { if (!ok) return; L = L.filter((x) => x !== n); keep(); const sb = db(); if (sb && uid_ && n.base && !noTab) sb.from(TAB).delete().eq('id', n.id).then(() => {}, () => {}); relist(); }); return; }
      if ((b = t.closest('[data-np-col]'))) { const n = cur(); if (n) { n.color = b.dataset.npCol; touch(n); root.querySelectorAll('[data-np-col]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (W.big) relist(); } return; }
      if ((b = t.closest('[data-np]'))) act(b.dataset.np);
    }
    function onKey(e) {
      e.stopPropagation(); const ed = e.target.closest && e.target.closest('[data-np-ed]');
      if (e.key === 'Escape') { e.preventDefault(); if (mapO) act('mapx'); else if (menuO) act('list'); else toggle(false); return; }
      if (e.target.matches && e.target.matches('[data-np-ti]') && e.key === 'Enter') { e.preventDefault(); range = null; focusEd(); return; }
      if (!ed) return; const b = block(), ck = b && b.nodeType === 1 && b.classList.contains('np-ck');
      if (ck && e.key === 'Enter' && !b.textContent.trim()) { e.preventDefault(); b.classList.remove('np-ck'); b.removeAttribute('data-c'); store(); } else if (ck && e.key === 'Enter') setTimeout(() => { const x = block(); if (x && x !== b && x.classList && x.classList.contains('np-ck')) x.dataset.c = '0'; store(); }, 0);
      else if (ck && e.key === 'Backspace') { const s = window.getSelection(); if (s.isCollapsed && s.anchorOffset === 0 && (s.anchorNode === b || b.firstChild === s.anchorNode)) { e.preventDefault(); b.classList.remove('np-ck'); b.removeAttribute('data-c'); store(); } }
    }
    function onInput(e) {
      e.stopPropagation(); const t = e.target; if (t.matches('[data-np-q]')) { q = t.value; relist(); return; } const n = cur(); if (!n) return;
      if (t.matches('[data-np-ti]')) { n.title = t.value; touch(n); if (W.big) { const b = root.querySelector(`[data-np-open="${n.id}"] b`); if (b) b.textContent = (n.pin ? '📌 ' : '') + (n.title || T('Ohne Titel', 'Untitled')); } } else if (t.closest('[data-np-ed]')) { clearTimeout(onInput.t); onInput.t = setTimeout(store, 250); }
    }
    function drag(e) {   // Sprechblase, Fenster und Größe mit Maus oder Finger ziehen
      e.stopPropagation(); const t = e.target; if (e.button > 0) return; const bub = t.closest('.np-bub'), rs = t.closest('[data-np-rs]'), hd = t.closest('[data-np-drag]'); if (t.closest('.np-bar')) { if (t.closest('button')) { keepRange(); e.preventDefault(); } return; } if (!bub && !rs && !(hd && !t.closest('button,input') && !W.big && !phone())) return;
      const x0 = e.clientX, y0 = e.clientY, o = (bub || win).getBoundingClientRect(); let mv = false; const vw = window.innerWidth, vh = window.innerHeight; if (!bub) e.preventDefault();
      const move = (v) => { const dx = v.clientX - x0, dy = v.clientY - y0; if (!mv && Math.hypot(dx, dy) < 6) return; mv = true; if (bub) { W.bx = Math.max(0, Math.min(1, (o.left + dx) / (vw - 52))); W.by = Math.max(0, Math.min(1, (o.top + dy) / (vh - 52))); bubble(); } else if (rs) { W.w = Math.max(250, o.width + dx); W.h = Math.max(200, o.height + dy); W.x = o.left; W.y = o.top; size(); } else { W.x = o.left + dx; W.y = Math.max(4, o.top + dy); size(); } };
      const up = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); if (mv) saveW(); else if (bub) toggle(); };
      window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
    }
    // ---- Einhängen: Sprechblase nur auf der Ark-Seite; im Vollbild wandert sie mit
    function place() {
      if (!root) return; const on = !!(R0 && R0.view === 'aoo') && !!(rootEl && !rootEl.classList.contains('hidden')), fs = document.fullscreenElement, kino = document.querySelector('.alv-kino'), p = fs || kino || document.body, top = !!(fs || kino);
      if (root.classList.contains('np-off') === on) { root.classList.toggle('np-off', !on); if (on) { boot(); draw(); } else store(); } if (root.parentNode !== p || root.classList.contains('np-top') !== top) { store(); p.appendChild(root); root.classList.toggle('np-top', top); size(); bubble(); }
      if (on && me() !== uid_) { store(); boot(); draw(); }
    }
    function init() {
      if (root) return; css(); root = document.createElement('div'); root.className = 'np-root np-off'; root.setAttribute('translate', 'no'); root.innerHTML = `<button type="button" class="np-bub">${IC}</button>`; document.body.appendChild(root); uid_ = undefined;
      root.addEventListener('click', onClick); root.addEventListener('keydown', onKey); root.addEventListener('keyup', (e) => { e.stopPropagation(); keepRange(); }); root.addEventListener('keypress', (e) => e.stopPropagation()); root.addEventListener('input', onInput); root.addEventListener('change', (e) => e.stopPropagation()); root.addEventListener('pointerdown', drag); root.addEventListener('mouseup', keepRange); root.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      root.querySelector('.np-bub').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      root.addEventListener('paste', (e) => { if (!e.target.closest('[data-np-ed]')) return; e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
      root.addEventListener('focusout', (e) => { if (e.target.closest && e.target.closest('[data-np-ed]')) { keepRange(); store(); } });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && W.open && W.big && !root.classList.contains('np-off') && (!document.activeElement || document.activeElement === document.body)) { toggle(false); return; } if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey && !root.classList.contains('np-off') && !(e.target.closest && e.target.closest('input,select,textarea,[contenteditable="true"]'))) { e.preventDefault(); toggle(); } });
      window.addEventListener('resize', () => { size(); bubble(); }); document.addEventListener('fullscreenchange', () => setTimeout(place, 30)); document.addEventListener('rok:view', () => setTimeout(place, 30)); window.addEventListener('langchange', () => { store(); draw(); });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { store(); if (L.some((n) => n.dirty)) push(); } else if (!root.classList.contains('np-off') && Date.now() - lastPull > 30000) pull(); }); window.addEventListener('pagehide', () => { store(); });
      setInterval(place, 700); place();
    }
    return { init, clean, toText, _: () => ({ L, W, state, noTab }) };
  })();
