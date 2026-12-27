/* Baukasten-Seiten: Der Kern schickt eine fertige Beschreibung (Karte, Text, Knopf …) aus ui_seiten.py.
   Hier wird sie gezeichnet. Kommt eine neue, tauscht patch() nur, was anders ist: nichts springt, nichts flackert, der Cursor bleibt im Feld. */
'use strict';
const SEITEN = (() => {
  const { h, icon, text, attr } = UI;
  const EM = /[\u{2190}-\u{2BFF}\u{1F000}-\u{1FAFF}]\u{FE0F}?(?:\u{200D}[\u{2190}-\u{2BFF}\u{1F000}-\u{1FAFF}]\u{FE0F}?)*/gu;
  const PX = { 7: 11.5, 8: 12, 9: 13, 10: 14, 11: 15, 12: 16, 13: 17, 14: 18, 16: 20, 18: 22, 20: 24 };
  const px = (s) => PX[s] || Math.round(s * 1.33);
  const TOK = { text: 'text', muted: 'muted', dim: 'dim', gold: 'gold', gold2: 'gold2', good: 'good', bad: 'bad', warn: 'warn', acc: 'pi', line: 'line', line2: 'line2', card: 'card', card2: 'card2', input: 'ink-900', bg: 'bg', side: 'side', gold_dim: 'g24' };
  const col = (c) => (TOK[c] ? 'var(--' + TOK[c] + ')' : c && c[0] === '#' ? 'color-mix(in srgb, ' + c + ' var(--fremd, 100%), #000)' : '');
  const send = (el, e, v) => {
    const g = el.closest('[data-g]'); if (!g) return;
    return UI.send('w', Object.assign({ g: +g.dataset.g, n: el._n, e }, v || {}));
  };

  /* Text mit Symbolen: aus ⚔, 🗑 … werden die gezeichneten Symbole der App, unbekannte bleiben, wie sie sind */
  function rich(el, s) {
    s = s == null ? '' : String(s);
    if (el._x === s) return;
    el._x = s;
    if (!EM.test(s)) { EM.lastIndex = 0; el.textContent = s; return; }
    EM.lastIndex = 0;
    const out = []; let i = 0;
    for (const m of s.matchAll(EM)) {
      const k = EMO[m[0]] || EMO[m[0].replace('\ufe0f', '')];
      if (!k) continue;
      if (m.index > i) out.push(s.slice(i, m.index));
      i = m.index + m[0].length;
      const zwei = Array.isArray(k), ic = icon(zwei ? k[0] : k, 'em');
      if (zwei) ic.style.color = 'var(--' + k[1] + ')';
      out.push(ic);
      while (s[i] === ' ') i++;
      if (i < s.length) out.push('\u00a0');
    }
    if (i < s.length) out.push(s.slice(i));
    el.replaceChildren(...out);
    el.normalize();
  }

  const K = {};
  const mk = (tag, cls) => () => h(tag, cls ? { class: cls } : {});
  const klick = (el) => { el.addEventListener('click', (e) => { e.stopPropagation(); send(el, 'click'); }); return el; };

  function patch(alt, d) {
    let el = alt;
    const k = d.k === 'js' ? 'js:' + d.t : d.k;
    if (!el || el._k !== k || (el._t && el._t !== K[d.k].tag)) { el = K[d.k].neu(d); el._k = k; }
    const j = JSON.stringify(d);
    if (el._j !== j) {
      el._j = j; el._n = d.n; el._css = '';
      K[d.k].set(el, d);
      attr(el, 'data-e', d.e || '');
      if (d.e && d.e.includes('c') && !el.matches('button,input,select')) { attr(el, 'role', 'button'); el.tabIndex = 0; }
      else if (el.getAttribute('role') === 'button' && !el.matches('button')) { el.removeAttribute('role'); el.removeAttribute('tabindex'); }
    } else el._n = d.n;
    return el;
  }
  const AL = { f: 'stretch', s: 'flex-start', c: 'center', e: 'flex-end' };
  function platz(el, it, art) {
    let s = el._css || '';
    if (it.m) s += 'margin:' + it.m[1] + 'px ' + it.m[2] + 'px ' + it.m[3] + 'px ' + it.m[0] + 'px;';
    if (art === 'v') s += 'align-self:' + (AL[it.a] || 'stretch') + ';';
    if (art === 'h') { s += 'align-self:' + (AL[it.a] || 'center') + ';'; if (it.g) s += 'flex:' + (it.g === 3 ? '1 1 8px' : '1 1 0') + ';min-width:0;'; }
    if (art === 'g') s += 'grid-area:' + (it.r + 1) + '/' + (it.o + 1) + '/span ' + (it.rs || 1) + '/span ' + (it.cs || 1) + ';justify-self:' + (AL[it.j] || 'stretch') + ';';
    if (el._st !== s) { el._st = s; el.style.cssText = s; }
    if (el._nach) el._nach();
  }
  /* Erklärungen (hi) hängen sich als „!“ an das, was darüber steht. Steht nichts darüber, bekommt sie die Überschrift der Karte (kopf). */
  function sammeln(L, kopf) {
    if (!L.some((it) => it.d.hi)) return L;
    const out = [];
    for (const it of L) {
      if (!it.d.hi) { out.push(it); continue; }
      const v = out[out.length - 1];
      if (!v) { if (kopf) kopf.push(it.d.x); else out.push({ d: { k: 'mit', t: it.d.x }, a: 's', m: it.m }); continue; }
      if (v.d.k === 'mit') { v.d = Object.assign({}, v.d, { t: v.d.t + '\n\n' + it.d.x }); continue; }
      out[out.length - 1] = Object.assign({}, v, { d: { k: 'mit', d: v.d, t: it.d.x, br: v.a === 'f' && /^(h|g|sl|v|f)$/.test(v.d.k) ? 1 : 0 } });
    }
    return out;
  }
  function kinder(box, L, art) {
    if (art === 'v') L = sammeln(L);
    const alt = box.children;
    L.forEach((it, i) => { const a = alt[i], n = patch(a, it.d); if (n !== a) { if (a) a.replaceWith(n); else box.append(n); } platz(n, it, art); });
    while (alt.length > L.length) box.lastChild.remove();
  }
  const def = (k, neu, set) => { K[k] = { neu, set }; };

  /* ---------- Anordnung ---------- */
  def('v', mk('div', 'v'), (e, d) => kinder(e, d.c, 'v'));
  def('h', mk('div', 'hz'), (e, d) => kinder(e, d.c, 'h'));
  def('g', mk('div', 'gr'), (e, d) => { e._css = 'grid-template-columns:' + d.w.map((w) => (w ? 'minmax(0,' + w + 'fr)' : 'auto')).join(' ') + ';'; kinder(e, d.c, 'g'); attr(e, 'data-n', d.w.length); });
  def('f', mk('div', 'v'), (e, d) => {
    e.className = 'v' + (d.b === 'card2' || d.b === 'input' ? ' ein' : d.b ? ' fb' : d.bo ? ' rand' : '');
    e._css = (d.b && d.b !== 'card2' && d.b !== 'input' ? 'background:' + col(d.b) + ';' : '') + (d.bo ? 'border:1px solid ' + col(d.bo) + ';' : '') + (d.p ? 'padding:' + d.p[1] + 'px ' + d.p[0] + 'px;' : '');
    kinder(e, d.c || [], 'v');
  });
  def('fl', mk('div', 'fl'), (e, d) => { e._css = d.gp ? 'gap:6px ' + d.gp + 'px;' : ''; kinder(e, d.c, 'x'); });
  def('scr', mk('div', 'v scr'), (e, d) => { e._css = 'max-height:' + d.h + 'px;'; kinder(e, d.c, 'v'); });
  def('sp', mk('div', 'sp'), () => {});
  def('hr', mk('div', 'strich'), (e, d) => { e._css = d.b && d.b !== 'line' ? 'background:' + col(d.b) + ';' : ''; });
  def('box', mk('div'), (e, d) => { e._css = 'width:' + (d.w ? d.w + 'px' : 'auto') + ';height:' + (d.h ? d.h + 'px' : 'auto') + ';border-radius:3px;background:' + (col(d.b) || 'none') + ';'; });
  def('card', () => { const t = h('h2'), b = h('div', { class: 'v' }), e = h('section', { class: 'panel' }, t, b); e.t = t; e.b = b; t.addEventListener('click', () => { if (e._f != null) send(e, 'fold'); }); return e; }, (e, d) => {
    const hin = [], c = d.fo === 0 ? d.c : sammeln(d.c, d.t ? hin : null);
    UI.show(e.t, !!d.t); rich(e.t, d.t || ''); ruf(e, hin.join('\n\n'));
    e._f = d.fo;
    if (d.fo != null) attr(e.t, 'data-auf', d.fo); else e.t.removeAttribute('data-auf');
    e._css = (d.bo ? 'border-color:' + col(d.bo) + ';' : '') + (d.b && d.b !== 'card' ? 'background:' + col(d.b) + ';' : '');
    e.t.style.color = d.to && d.to !== 'gold' && d.to !== 'text' ? col(d.to) : '';
    UI.show(e.b, d.fo !== 0); kinder(e.b, c, 'v');
  });

  /* „!“ mit Erklärung: ruf(Karte, Text) hängt es an die Überschrift */
  const rufzeichen = (t) => { const b = h('button', { class: 'inf', type: 'button', 'aria-label': UI.T('ui_info') }, '!'); b._x = t; b.addEventListener('click', (e) => { e.stopPropagation(); tipp(b, b._t || '', b._x); }); return b; };
  function ruf(e, t) {
    if (!t) { if (e.ru) { e.ru.remove(); e.ru = null; } return; }
    if (!e.ru) e.ru = rufzeichen(t);
    e.ru._x = t; e.ru._t = e.t.textContent.trim(); if (e.ru.parentNode !== e.t) e.t.append(e.ru);
  }
  def('mit', () => h('div', { class: 'mit' }), (e, d) => {
    if (!e.ru) { e.ru = rufzeichen(d.t); e.append(e.ru); }
    const alt = e.ru.previousElementSibling;
    if (d.d) { const n = patch(alt, d.d); if (n !== alt) { if (alt) alt.replaceWith(n); else e.prepend(n); } platz(n, {}, 'h2'); n.style.flex = d.br ? '1 1 auto' : ''; n.style.minWidth = d.br ? '0' : ''; } else if (alt) alt.remove();
    attr(e, 'data-allein', !d.d); e.ru._x = d.t; e.ru._t = d.d && d.d.x && d.d.x.length < 60 ? d.d.x.replace(EM, '').trim() : '';
  });
  def('js', (d) => UI.teil(d.t), () => {});

  /* ---------- Text ---------- */
  def('t', () => h('div', { class: 't' }), (e, d) => {
    if (d.i) { if (!e.im) { e.im = h('img', { alt: '', draggable: false }); e.sp = h('span'); e.replaceChildren(e.im, e.sp); e._x = null; } if (e.im.src !== d.i) e.im.src = d.i; rich(e.sp, d.x); }
    else { if (e.im) { e.im = null; e._x = null; } rich(e, d.x); }
    e.className = 't' + (d.b ? ' mk' : '') + (d.w ? ' lang' : '') + (d.z ? ' zf' : '');
    e._css = (d.s ? 'font-size:' + px(d.s) + 'px;' : '') + (d.f ? 'font-weight:' + (d.s >= 13 ? 650 : 600) + ';' : '') + (d.o ? 'color:' + col(d.o) + ';' : '') + (d.b ? 'background:' + col(d.b) + ';' : '') +
      (d.bo ? 'border:1px solid ' + col(d.bo) + ';' : '') + (d.mw ? 'min-width:min(' + d.mw + 'ch, var(--mw, 100ch));' : '') + (d.j ? 'text-align:' + (d.j === 'e' ? 'right' : 'center') + ';' : '');
  });
  def('info', () => { const b = h('button', { class: 'inf', type: 'button', 'aria-label': UI.T('ui_info') }, '!'); b.addEventListener('click', (e) => { e.stopPropagation(); tipp(b, b._d.t, b._d.x); }); return b; }, (e, d) => { e._d = d; });

  /* ---------- Bedienung ---------- */
  def('b', () => { const s = h('span'), e = h('button', { class: 'btn', type: 'button' }, s); e.s = s; return klick(e); }, (e, d) => {
    rich(e.s, d.x); e.className = 'btn' + (d.a === 'gold' ? ' main' : d.a === 'danger' ? ' weg' : ''); e.disabled = !!d.off;
    if (e.s.childNodes.length === 1 && e.s.firstElementChild) e.classList.add('nur');
  });
  def('ch', () => klick(h('button', { class: 'chip', type: 'button' })), (e, d) => { rich(e, d.x); attr(e, 'aria-pressed', !!d.v); });
  def('seg', () => h('div', { class: 'seg', role: 'radiogroup' }), (e, d) => {
    d.o.forEach((o, i) => {
      let b = e.children[i];
      if (!b) { b = h('button', { type: 'button', role: 'radio' }); b.addEventListener('click', (x) => { x.stopPropagation(); [...e.children].forEach((c) => attr(c, 'aria-checked', c === b)); send(e, 'set', { v: i }); }); e.append(b); }
      rich(b, o); attr(b, 'aria-checked', i === d.v);
    });
    while (e.children.length > d.o.length) e.lastChild.remove();
  });
  def('sw', () => { const b = h('b'), e = h('button', { class: 'sw', type: 'button', role: 'switch' }, h('i'), h('span', {}, b)); e.b = b; e.addEventListener('click', (x) => { x.stopPropagation(); attr(e, 'aria-checked', e.getAttribute('aria-checked') !== 'true'); send(e, 'click'); }); return e; },
    (e, d) => { rich(e.b, d.x); attr(e, 'aria-checked', !!d.v); e.b.style.color = d.o ? col(d.o) : ''; });
  def('dd', () => { const s = UI.pick('', (v) => send(s, 'set', { v: +v })); s.classList.add('dd'); return s; }, (e, d) => {
    let g = '', L = [];
    d.o.forEach(([t, kopf], i) => { if (kopf) g = t.replace(/^[─\s]+|[─\s]+$/g, ''); else L.push([String(i), t.replace(EM, '').trim() || t, g]); });
    e.fill(L, d.v < 0 ? '' : String(d.v), d.v < 0 ? d.x.replace(EM, '').trim() || d.x : null);
  });
  def('in', () => {
    const e = h('input', { class: 'in', type: 'text' }); e.spellcheck = false;
    let zuletzt = 0, warte = 0;
    const raus = () => { clearTimeout(warte); warte = 0; zuletzt = Date.now(); send(e, 'set', { v: e.value }); };
    e.addEventListener('input', () => { if (e._t9) return; if (Date.now() - zuletzt > 200) raus(); else if (!warte) warte = setTimeout(raus, 200); });
    e.addEventListener('focus', () => { e._alt = e.value; if (e._t9) e.select(); });
    e.addEventListener('blur', () => { clearTimeout(warte); warte = 0; if (!e._t9 && (e.value !== e._alt || e._d0)) send(e, 'blur', { v: e.value }); });
    e.addEventListener('keydown', (x) => {
      if (e._t9) {                                                        // Feld für eine Tastenkombination: die gedrückte Taste wird aufgenommen
        if (x.key === 'Tab') return;
        x.preventDefault(); x.stopPropagation();
        if (!x.repeat) send(e, 'key', { key: x.key, code: x.code, c: x.ctrlKey, a: x.altKey, s: x.shiftKey });
      } else if (x.key === 'Enter') { clearTimeout(warte); warte = 0; e._alt = e.value; send(e, 'enter', { v: e.value }); }
    });
    return e;
  }, (e, d) => {
    e._t9 = !!(d.e && d.e.includes('t'));
    if ((document.activeElement !== e || e._t9) && e.value !== d.v) e.value = d.v;
    e.type = d.pw ? 'password' : 'text';
    e.className = 'in' + (d.big ? ' gross' : '') + (e._t9 ? ' taste' : '');
    e._css = 'width:calc(' + (d.big ? d.w * 1.4 : d.w) + 'ch + 26px);' + (d.j ? 'text-align:center;' : '');
  });
  def('sl', () => {
    const r = h('input', { type: 'range' }), o = h('output'), e = h('div', { class: 'vol reg' }, r, o); e.r = r; e.o = o;
    const lauf = () => { r.style.setProperty('--p', (100 * (r.value - r.min)) / ((r.max - r.min) || 1) + '%'); };
    e.lauf = lauf; let t = 0;
    r.addEventListener('input', () => { e.zieht = true; lauf(); if (Date.now() - t > 45) { t = Date.now(); send(e, 'move', { v: +r.value }); } });
    r.addEventListener('change', () => { e.zieht = false; send(e, 'done', { v: +r.value }); });
    return e;
  }, (e, d) => {
    const sp = d.a[1] - d.a[0];
    e.r.min = d.a[0]; e.r.max = d.a[1]; e.r.step = sp <= 4 ? 0.01 : sp <= 12 ? 0.1 : 1;
    if (!e.zieht) e.r.value = d.v;
    e.lauf(); text(e.o, d.x);
  });
  def('dots', () => h('div', { class: 'dots', role: 'radiogroup' }), (e, d) => {
    if (e.children.length !== d.o.length) e.replaceChildren(...d.o.map((c, i) => { const b = h('button', { type: 'button', role: 'radio', 'aria-label': c || 'Standard' }, c ? '' : 'A'); b.style.setProperty('--c', c || 'transparent'); b.addEventListener('click', () => send(e, 'set', { v: i })); return b; }));
    [...e.children].forEach((b, i) => attr(b, 'aria-checked', i === d.v));
  });

  /* ---------- Kennzahlen, Tabellen, Listen ---------- */
  def('kpi', () => { const t = h('span'), m = h('small'), b = h('b'), e = h('div', { class: 'kpi' }, t, b, m); Object.assign(e, { t, m, b }); return e; }, (e, d) => {
    const an = d.t.includes('✓'); rich(e.t, d.t.replace('✓', '').trim()); text(e.b, d.x); text(e.m, d.m); attr(e, 'data-an', an);
    e.b.style.color = d.o && d.o !== 'text' ? col(d.o) : ''; e.m.style.color = d.mo && d.mo !== 'dim' ? col(d.mo) : '';
  });
  const held = (src, name, cls) => (src ? h('img', { class: cls, src, alt: '', draggable: false }) : h('span', { class: cls + ' leer' }, (name || '?').replace('#', '').slice(0, 1).toUpperCase() || '?'));
  def('mt', () => h('div', { class: 'tab' }), (e, d) => {
    const kopf = h('tr', {}, h('th', {}, d.h[0]), d.h.slice(1).map(([k, t]) => { const b = h('button', { type: 'button', 'data-an': String(k === d.v) }, t); b.addEventListener('click', () => send(e, 'set', { v: k })); return h('th', { 'aria-sort': k === d.v ? 'descending' : 'none' }, b); }));
    const R = d.r.map(([nm, im, z, ant]) => h('tr', {}, h('td', {}, h('div', { class: 'paar' }, h('span', { class: 'bild' }, held(im[0], nm[0], 'b1'), nm[1] && held(im[1], nm[1], 'b2')), h('span', {}, h('b', {}, nm[0]), nm[1] && h('small', {}, nm[1])))),
      z.map((c, i) => { const td = h('td', {}, h('b', {}, c[0])); if (c[1]) td.firstChild.style.color = col(c[1]); if (ant != null && d.h[i + 1][0] === d.bk) { const s = h('i'); s.style.transform = 'scaleX(' + ant + ')'; td.append(h('span', { class: 'ant' }, s)); } return td; })));
    e.replaceChildren(R.length ? h('table', {}, h('thead', {}, kopf), h('tbody', {}, R)) : h('p', { class: 'empty' }, d.x));
  });
  def('ml', () => h('div', { class: 'mks' }), (e, d) => {
    e.replaceChildren(...(d.r.length ? d.r.map((m) => h('div', { class: 'mk1', 'data-ball': String(!!m.b) }, icon(m.b ? 'e_target' : 'e_pin'), h('div', {}, h('div', { class: 'row' }, h('b', {}, m.p), m.r && h('span', { class: 'mark' }, m.r), h('small', { 'data-neu': String(!!m.f) }, m.a)), h('p', {}, m.x), h('small', {}, m.m)),
      UI.btn(d.cp, 'e_clip', () => send(e, 'copy', { v: m.k })), h('button', { class: 'ib', type: 'button', 'aria-label': '✕', onclick: () => send(e, 'del', { v: m.k }) }, icon('close')))) : [h('p', { class: 'empty' }, d.x)]));
  });

  /* ---------- Zeichenfläche ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] !== '' && a[k] != null) e.setAttribute(k, a[k]); return e; };
  const melden = new ResizeObserver((L) => { for (const x of L) { const e = x.target, w = Math.round(x.contentRect.width); if (w > 20 && e.isConnected && Math.abs(w - (e._w || 0)) > 2 && (e._j || '').includes('"e":"') && (e.getAttribute('data-e') || '').includes('w')) { e._w = w; send(e, 'size', { v: w }); } } });
  def('cv', () => {
    const s = sv('svg', {}), e = h('div', { class: 'cv' }); e.append(s); e.s = s; melden.observe(e);
    const pos = (x) => { const r = e.getBoundingClientRect(), f = r.width / (e._wd || e.offsetWidth) || 1; return { x: (x.clientX - r.left) / f, y: (x.clientY - r.top) / f }; };
    let z = false, zt = 0;
    const zieh = () => (e.getAttribute('data-e') || '').includes('z');
    e.addEventListener('pointerdown', (x) => { if (zieh()) { z = true; e.setPointerCapture(x.pointerId); send(e, 'press', pos(x)); } });
    e.addEventListener('pointermove', (x) => { if (z && Date.now() - zt > 25) { zt = Date.now(); send(e, 'drag', pos(x)); } });
    e.addEventListener('pointerup', (x) => { if (z) { z = false; send(e, 'drop', pos(x)); } });
    return e;
  }, (e, d) => {
    e._wd = d.wd;
    if (d.wd) { e.s.setAttribute('viewBox', '0 0 ' + d.wd + ' ' + d.h); e._css = 'flex:0 1 ' + d.wd + 'px;width:' + d.wd + 'px;max-width:100%;aspect-ratio:' + d.wd + '/' + d.h + ';'; }
    else e._css = 'height:' + d.h + 'px;';
    e.s.replaceChildren(...d.it.map((q) => {
      const p = q[1], w = q[4];
      const st = (o) => Object.assign(o, { fill: q[2] ? col(q[2]) : 'none', stroke: q[3] ? col(q[3]) : '', 'stroke-width': q[3] ? w : '' });
      if (q[0] === 't') { const t = sv('text', { x: p[0], y: p[1], fill: col(q[2]), 'font-size': px(q[4]), 'font-weight': q[5] ? 600 : '', 'text-anchor': /w/.test(q[6]) ? 'start' : /e(?!n)/.test(q[6].replace('center', '')) ? 'end' : 'middle', 'dominant-baseline': /^n/.test(q[6]) ? 'hanging' : /^s/.test(q[6]) ? 'auto' : 'central' }); t.textContent = q[3].replace(EM, '').trim() || q[3]; return t; }
      if (q[0] === 'i') return sv('image', { x: q[3] === 'nw' ? p[0] : p[0] - q[4][0] / 2, y: q[3] === 'nw' ? p[1] : p[1] - q[4][1] / 2, width: q[4][0], height: q[4][1], href: q[2] });
      if (q[0] === 'l') return sv('polyline', { points: p.join(' '), fill: 'none', stroke: col(q[2]) || 'currentColor', 'stroke-width': w });
      if (q[0] === 'p') return sv('polygon', st({ points: p.join(' ') }));
      const xs = p.filter((_v, i) => i % 2 === 0), ys = p.filter((_v, i) => i % 2), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
      if (q[0] === 'o') return sv('ellipse', st({ cx: x0 + W / 2, cy: y0 + H / 2, rx: W / 2, ry: H / 2 }));
      return sv('rect', st({ x: x0, y: y0, width: W, height: H, rx: q[0] === 'rr' ? Math.min(Math.abs(p[2] - p[8] || 0) || 8, 12, H / 2, W / 2) : W > 6 && H > 3 ? 2 : 0 }));
    }));
  });

  /* ---------- eigene Fensterchen, Menü, Erklärung ---------- */
  const offen = new Map();
  function fenster(L, g) {
    const da = new Set();
    L.forEach((d) => {
      da.add(d.n);
      let f = offen.get(d.n);
      if (!f) {
        const t = h('h2'), b = h('div', { class: 'v' }), dl = h('dialog', { class: 'gross' }, h('div', { class: 'dk' }, t, h('button', { class: 'ib', type: 'button', 'aria-label': UI.T('ui_close'), onclick: () => zu() }, icon('close'))), b);
        const zu = () => { dl._n = d.n; send(dl, 'close'); };
        dl.addEventListener('cancel', (e) => { e.preventDefault(); zu(); });
        document.body.append(dl); f = { dl, t, b }; offen.set(d.n, f); dl.dataset.g = g; dl.showModal();
      }
      f.dl.dataset.g = g; rich(f.t, d.t); kinder(f.b, d.c, 'v');
    });
    for (const [n, f] of offen) if (!da.has(n)) { offen.delete(n); f.dl.close(); f.dl.remove(); }
  }
  let mx = 200, my = 200;
  document.addEventListener('pointerdown', (e) => { mx = e.clientX; my = e.clientY; }, true);
  function schweben(box, x, y) {                                          // Kästchen neben die Stelle legen, ohne aus dem Fenster zu ragen
    document.body.append(box);
    const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1; box.style.zoom = z;
    const r = box.getBoundingClientRect();
    box.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 10)) / z + 'px';
    box.style.top = (y + r.height + 14 > innerHeight ? Math.max(8, y - r.height - 14) : y + 8) / z + 'px';
  }
  let men = null;
  const menZu = (i) => { if (!men) return; const m = men; men = null; m.e.remove(); UI.send('menu', { id: m.id, i: i == null ? -1 : i }); };
  UI.bind('app', 'menu', (m) => {
    if (!m) { if (men) { men.e.remove(); men = null; } return; }
    if (men && men.id === m.id) return;
    if (men) men.e.remove();
    const liste = (L) => L.map((x) => {
      if (!x) return h('hr');
      const t = h('span'); rich(t, x[0]);
      if (Array.isArray(x[1])) { const u = h('div', { class: 'unter' }, liste(x[1])); return h('div', { class: 'mehr' }, h('button', { type: 'button' }, t, icon('chevron')), u); }
      return h('button', { type: 'button', disabled: x[1] < 0, onclick: () => menZu(x[1]) }, x[2] >= 0 ? h('i', { class: 'hak' }, x[2] ? icon('ok') : '') : null, t);
    });
    const e = h('div', { class: 'menu', role: 'menu' }, liste(m.l));
    men = { id: m.id, e }; schweben(e, mx, my);
    const b = e.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', (e) => { if (men && !men.e.contains(e.target)) menZu(); if (tp && !tp.contains(e.target) && !e.target.closest('.inf')) tippZu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (men) menZu(); tippZu(); } });
  let tp = null, tpv = null;
  const tippZu = () => { if (tp) { tp.remove(); tp = null; tpv = null; } };
  function tipp(b, t, x) {
    const gleich = tpv === b; tippZu(); if (gleich) return;
    const r = b.getBoundingClientRect(); tp = h('div', { class: 'tipp', role: 'tooltip' }, t && h('b', {}, t), h('p', {}, x)); tpv = b;
    (b.closest('dialog') || document.body).append(tp); schweben(tp, r.left - 12, r.bottom);
  }

  /* ---------- Seite einhängen ---------- */
  function mount(ziel) {
    const e = h('div', { class: 'v bau' }); ziel.append(e);
    e.addEventListener('click', (x) => { const t = x.target.closest('[data-e*="c"]'); if (t && e.contains(t) && !t.matches('button,input,select')) { const r = t.getBoundingClientRect(); send(t, 'click', { x: x.clientX - r.left, y: x.clientY - r.top }); } });
    e.addEventListener('keydown', (x) => { if ((x.key === 'Enter' || x.key === ' ') && x.target.getAttribute('role') === 'button' && !x.target.matches('button')) { x.preventDefault(); x.target.click(); } });
    e.addEventListener('contextmenu', (x) => { const t = x.target.closest('[data-e*="r"]'); if (t) send(t, 'menu'); });
    return e;
  }
  function zeig(e, g, t) {
    e.dataset.g = g;
    kinder(e, t ? t.c : [], 'v');
    fenster(t ? t.w || [] : [], g);
    if (t && t.f) { const z = [...e.querySelectorAll('input')].find((x) => x._n === t.f); if (z) { z.focus(); z.select(); } }
  }
  return { mount, zeig, rich, tippZu, tipp, rufzeichen };
})();
