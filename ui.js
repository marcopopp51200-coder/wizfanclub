// ================= Dialoge im Stil der Seite (statt confirm/alert/prompt des Browsers) =================
// UI.confirm(text) → Promise<true|false> · UI.alert(text) → Promise · UI.prompt(text, vorgabe, {max}) → Promise<string|null>
// UI.form(text, [{k, l, v, max, ph, re, er, w, area}]) → Promise<{k: wert, …}|null> (mehrere Felder in einem Fenster)
window.UI = (() => {
  const tr = (s) => (window.I18N ? I18N.tr(s) : s), en = () => !!(window.I18N && I18N.lang === 'en');
  function open({ msg, title, fields, ok, cancel, danger, icon }) {
    return new Promise((resolve) => {
      const prevFocus = document.activeElement, prevOverflow = document.body.style.overflow, F = fields || [];
      const root = document.createElement('div');
      root.className = 'fixed inset-0 z-[90] grid place-items-center p-4 bg-ink-950/80 backdrop-blur-sm ui-fade';
      root.style.cssText = 'display:grid;z-index:10050;overflow-y:auto';   // auch über dem Replay im Vollbild
      root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', title);
      const ic = icon || (danger ? '⚠️' : F.length ? '✎' : cancel ? '❔' : 'ℹ️'), inC = 'ui-in w-full bg-ink-950 border border-ink-600 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500';
      root.innerHTML = `<div class="panel !bg-ink-900 w-full max-w-md rounded-2xl p-6 shadow-2xl ui-pop">
          <div class="flex items-start gap-4">
            <div class="ui-ic w-11 h-11 shrink-0 rounded-xl grid place-items-center text-xl ${danger ? 'bg-red-500/15 border border-red-500/40' : 'bg-gold-500/15 border border-gold-500/40 text-gold-300'}"></div>
            <div class="min-w-0 flex-1">
              <h3 class="ui-title font-display text-xl gold-text leading-tight"></h3>
              <p class="ui-msg mt-2 text-sm text-slate-300 whitespace-pre-line break-words"></p>
            </div>
          </div>
          ${F.length ? `<div class="ui-fs mt-5 flex flex-wrap gap-3">${F.map((f) => `<label class="block" style="flex:${f.w ? '0 1 9rem' : '1 1 14rem'}">${f.l ? '<span class="ui-l block text-xs text-slate-400 mb-1"></span>' : ''}${f.area ? `<textarea class="${inC}" rows="4"></textarea>` : `<input class="${inC}" autocomplete="off">`}</label>`).join('')}</div><div class="ui-er text-xs text-red-300 mt-2" role="alert"></div>` : ''}
          <div class="mt-6 flex flex-wrap justify-end gap-2">
            ${cancel ? '<button type="button" class="ui-no px-4 py-2.5 rounded-lg border border-ink-600 hover:border-gold-500/60 hover:text-gold-300 text-sm"></button>' : ''}
            <button type="button" class="ui-ok px-5 py-2.5 rounded-lg font-semibold text-sm ${danger ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-gold-500 hover:bg-gold-400 text-ink-950'}"></button>
          </div>
        </div>`;
      root.querySelector('.ui-ic').textContent = ic;
      root.querySelector('.ui-title').textContent = title;
      root.querySelector('.ui-msg').textContent = tr(String(msg ?? '')).replace(/^⚠️?\s*/, '');
      root.querySelector('.ui-ok').textContent = ok;
      if (cancel) root.querySelector('.ui-no').textContent = cancel;
      const inp = [...root.querySelectorAll('.ui-in')], lb = [...root.querySelectorAll('.ui-fs label')];
      F.forEach((f, i) => { inp[i].value = f.v ?? ''; inp[i].maxLength = f.max || 60; if (f.ph) inp[i].placeholder = f.ph; if (f.l) lb[i].querySelector('.ui-l').textContent = f.l; });
      const done = (v) => {
        document.removeEventListener('keydown', onKey, true);
        root.remove(); document.body.style.overflow = prevOverflow;
        try { prevFocus?.focus?.({ preventScroll: true }); } catch {}
        resolve(v);
      };
      const yes = () => {
        if (!F.length) { done(true); return; }
        const bad = F.findIndex((f, i) => f.re && !f.re.test(inp[i].value.trim())); if (bad >= 0) { root.querySelector('.ui-er').textContent = F[bad].er || (en() ? 'Please check this field.' : 'Bitte dieses Feld prüfen.'); inp[bad].focus(); return; }
        done(Object.fromEntries(F.map((f, i) => [f.k, f.re ? inp[i].value.trim() : inp[i].value])));
      };
      const no = () => done(F.length ? null : !cancel);
      const onKey = (ev) => {
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); no(); }
        else if (ev.key === 'Enter' && document.activeElement?.tagName !== 'TEXTAREA' && !document.activeElement?.classList.contains('ui-no')) { ev.preventDefault(); ev.stopPropagation(); yes(); }
        else if (ev.key === 'Tab') {   // mit Tab im Fenster bleiben
          const L = [...root.querySelectorAll('input,textarea,button')], i = L.indexOf(document.activeElement); ev.preventDefault(); ev.stopPropagation(); L[(i + (ev.shiftKey ? L.length - 1 : 1)) % L.length].focus();
        }
      };
      root.querySelector('.ui-ok').onclick = yes;
      if (cancel) root.querySelector('.ui-no').onclick = no;
      root.addEventListener('click', (ev) => { ev.stopPropagation(); if (ev.target === root) no(); });
      document.addEventListener('keydown', onKey, true);
      (document.fullscreenElement || document.body).appendChild(root); document.body.style.overflow = 'hidden';
      setTimeout(() => { if (inp[0]) { inp[0].focus(); inp[0].select(); } else root.querySelector(danger && cancel ? '.ui-no' : '.ui-ok').focus(); }, 30);
    });
  }
  const isDanger = (m) => /⚠|lösch|zurücksetzen|entfernen|überschreiben|unwiderruflich/i.test(String(m));
  return {
    t: (de, eng) => (en() ? eng : de),   // Text passend zur Sprache der Seite
    confirm: (msg, o = {}) => open({ msg, title: o.title || 'Bitte bestätigen', ok: o.ok || 'Bestätigen', cancel: o.cancel || 'Abbrechen', danger: o.danger ?? isDanger(msg), icon: o.icon }),
    alert: (msg, o = {}) => open({ msg, title: o.title || 'Hinweis', ok: o.ok || 'OK', cancel: '', icon: o.icon }),
    prompt: (msg, def = '', o = {}) => open({ msg, title: o.title || 'Eingabe', fields: [{ k: 'x', v: def, max: o.max, ph: o.ph }], ok: o.ok || 'Übernehmen', cancel: o.cancel ?? 'Abbrechen', icon: o.icon }).then((v) => (v ? v.x : null)),
    form: (msg, fields, o = {}) => open({ msg, title: o.title || 'Eingabe', fields, ok: o.ok || 'Speichern', cancel: o.cancel ?? 'Abbrechen', icon: o.icon })
  };
})();
