// 🎨 Farben: jeder stellt sich die Website so ein, wie er mag (Menü oben rechts → Farben).
// Ändert nur die Farbwerte in den fertigen Stil-Regeln, nichts an den Seiten selbst. Ohne Auswahl passiert hier gar nichts.
// Auswahl: localStorage 'wfc_design' (gilt für diesen Browser).
(function () {
  'use strict';
  const KEY = 'wfc_design', GOLD = '#f5c542';
  // Goldtöne und dunkle Flächen der Seite; alle anderen Farben (Seltenheit, Rohstoffe, Warnungen, Karten) bleiben, wie sie sind
  const G = ['#fff7d1', '#fef7d6', '#fdeca6', '#fde68a', '#f5c542', '#e0a91b', '#b7830f', '#7a5508'];
  const I = ['#07090f', '#0c1019', '#111725', '#161e2f', '#212b40', '#2e3a55'];
  const HUES = [['Gold', GOLD], ['Kupfer', '#f0975a'], ['Rubin', '#ff6961'], ['Rosa', '#ff7ab8'], ['Amethyst', '#b794ff'], ['Indigo', '#7c9cff'], ['Saphir', '#5aa9ff'], ['Türkis', '#35d0d8'], ['Smaragd', '#3ddc97'], ['Limette', '#a8d94a'], ['Silber', '#cfd6e0']];
  const TX = { de: { m: 'Farben', t: 'Farben der Website', s: 'Gilt in diesem Browser. Diagramme und Karten behalten ihre eigenen Farben.', c: 'Farbe', own: 'Eigene Farbe', b: 'Hintergrund', nacht: 'Nachtblau', schwarz: 'Schwarz', farbe: 'Passend zur Farbe', x: 'Fertig', r: 'Zurück auf Gold' },
    en: { m: 'Colours', t: 'Website colours', s: 'Applies to this browser. Charts and maps keep their own colours.', c: 'Colour', own: 'Own colour', b: 'Background', nacht: 'Night blue', schwarz: 'Black', farbe: 'Matching the colour', x: 'Done', r: 'Back to gold' } };
  const EN = { Kupfer: 'Copper', Rubin: 'Ruby', Rosa: 'Pink', Amethyst: 'Amethyst', Saphir: 'Sapphire', 'Türkis': 'Turquoise', Smaragd: 'Emerald', Limette: 'Lime', Silber: 'Silver' };
  const lang = () => { try { return localStorage.getItem('lang') === 'en' ? 'en' : 'de'; } catch { return 'de'; } };

  // ---- Farbrechnung (OKLCH: gleiche Helligkeit für das Auge, darum bleibt jede Schrift so gut lesbar wie vorher)
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  function lch(h) { const [r, g, b] = rgb(h).map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b),
    a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s; return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, B), Math.atan2(B, a)]; }
  function toRgb(L, C, H) { for (let c = C; ; c -= 0.004) { const a = Math.max(0, c) * Math.cos(H), b = Math.max(0, c) * Math.sin(H), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3,
    v = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || v.every((x) => x > -0.002 && x < 1.002)) return v.map((x) => Math.round(Math.max(0, Math.min(1, gam(Math.max(0, x)))) * 255)); } }
  const hexOf = (v) => '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
  const okHex = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { c: okHex(d.c) ? d.c.toLowerCase() : GOLD, b: ['nacht', 'schwarz', 'farbe'].includes(d.b) ? d.b : 'nacht' }; } catch { return { c: GOLD, b: 'nacht' }; } };
  const plain = (d) => d.c === GOLD && d.b === 'nacht';

  let map = null;                                                  // „r g b“ -> [r, g, b]
  function build(d) {
    if (plain(d)) return null; const m = new Map(), [La, Ca, Ha] = lch(d.c), [Lg, Cg] = lch(GOLD), dl = Math.max(-0.04, Math.min(0.13, (Lg - La) * 0.75));
    if (d.c !== GOLD) G.forEach((h) => { const [L, C] = lch(h); m.set(rgb(h).join(' '), toRgb(L > 0.93 ? L : Math.max(L < 0.55 ? 0.4 : 0.6, L - dl), C / Cg * Ca, Ha)); });
    if (d.b === 'schwarz') I.forEach((h, i) => m.set(rgb(h).join(' '), [[0, 0, 0], [9, 9, 10], [16, 16, 18], [24, 24, 27], [37, 37, 41], [57, 57, 63]][i]));
    if (d.b === 'farbe') I.forEach((h) => { const [L] = lch(h); m.set(rgb(h).join(' '), toRgb(L, Math.min(0.05, Ca * 0.3) * (0.45 + L), Ha)); });
    return m;
  }
  const swap = (s) => s.replace(/rgba?\((\d+)(?:,\s*|\s+)(\d+)(?:,\s*|\s+)(\d+)|#([0-9a-f]{6})\b/gi, (q, r, g, b, h) => {
    const v = map.get(h ? rgb('#' + h).join(' ') : r + ' ' + g + ' ' + b); if (!v) return q; return h ? hexOf(v) : q.slice(0, q.indexOf('(') + 1) + v.join(q.includes(',') ? ', ' : ' '); });

  // ---- 1) Stil-Regeln: Farbwerte an Ort und Stelle tauschen (Reihenfolge der Regeln bleibt, darum verschiebt sich nichts)
  const orig = new Map(), HAS = /(rgba?\(|#[0-9a-f]{6})/i;
  function rules(L) { for (const r of L) { if (r.cssRules && r.cssRules.length) rules(r.cssRules); if (!r.style) continue;
    const o = orig.has(r) ? orig.get(r) : r.style.cssText; if (!HAS.test(o)) continue; const n = map ? swap(/(from|via|to)-amber/.test(r.selectorText || '') ? o.replace(/#f59e0b|#fbbf24/gi, '#e0a91b') : o) : o;
    if (n !== o || orig.has(r)) { if (!orig.has(r)) orig.set(r, o); if (r.style.cssText !== n) r.style.cssText = n; } } }
  const sheets = () => { for (const s of document.styleSheets) { if (s.ownerNode && s.ownerNode.id === 'wfcDesignCss') continue; try { rules(s.cssRules); } catch { /* fremde Datei (Schrift) */ } } };

  // ---- 2) fest eingetragene Goldtöne im Text der Seiten (style, fill, stroke)
  const AT = ['style', 'fill', 'stroke', 'stop-color'], SEL = AT.flatMap((a) => G.slice(3, 7).map((h) => `[${a}*="${h}" i]`)).join(), kept = new Set();
  let busy = 0;
  // Rahmen der Items (.gdia, .ghex, Legendär-Verlauf) zeigen die Seltenheit und bleiben
  function inline() { busy = 0; if (!map || !document.body) return; for (const e of document.querySelectorAll(SEL)) { if (e.closest('#wfcDesign, .gdia, .ghex')) continue; const k = e.__wfc || (e.__wfc = {}); for (const a of AT) { const v = e.getAttribute(a); if (!v || !HAS.test(v) || /#(f59e0b|9a5b07|b45309|d97706)/i.test(v)) continue; const n = swap(v); if (n !== v) { k[a] = v; e.setAttribute(a, n); } } kept.add(new WeakRef(e)); } }
  function restore() { kept.forEach((w) => { const e = w.deref(); if (e && e.__wfc) { for (const a in e.__wfc) e.setAttribute(a, e.__wfc[a]); e.__wfc = null; } }); kept.clear(); }
  const mo = new MutationObserver((L) => { if (L.some((m) => [...m.addedNodes].some((n) => n.nodeName === 'STYLE' || n.nodeName === 'LINK'))) sheets(); if (!busy) busy = requestAnimationFrame(inline); });

  let on = false;
  function apply(d) {
    restore(); map = build(d); if (map || orig.size) sheets(); inline();
    if (map && !on) { mo.observe(document.documentElement, { childList: true, subtree: true }); on = true; } else if (!map && on) { mo.disconnect(); on = false; }
    const t = document.querySelector('meta[name="theme-color"]'); if (t) t.content = map && map.get('7 9 15') ? hexOf(map.get('7 9 15')) : '#07090f';
  }
  const save = (d) => { try { plain(d) ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* egal */ } apply(d); };
  apply(load());                                                  // sofort im Kopf der Seite: kein kurzes Aufblitzen in Gold

  // ---- 3) Menüpunkt + Fenster
  function css() { if (document.getElementById('wfcDesignCss')) return; const s = document.createElement('style'); s.id = 'wfcDesignCss';
    s.textContent = `#wfcDesign{position:fixed;inset:0;margin:auto;width:min(440px,calc(100vw - 24px));height:fit-content;max-height:92vh;overflow:auto;padding:22px;border-radius:18px;border:1px solid #3c4a68;background:#10151f;color:#e6ebf2;font:14px/1.45 Inter,system-ui,sans-serif}
#wfcDesign::backdrop{background:rgba(3,5,9,.6)} #wfcDesign h2{font-size:18px;font-weight:700} #wfcDesign p{margin-top:3px;color:#a5b1c4;font-size:13px} #wfcDesign h3{margin:18px 0 9px;font-size:14px;font-weight:600}
#wfcDesign .h{display:flex;flex-wrap:wrap;gap:10px;align-items:center} #wfcDesign .h>button{width:36px;height:36px;border-radius:50%;background:var(--h);border:3px solid #10151f;box-shadow:0 0 0 1px #46556f} #wfcDesign .h>button[aria-checked=true]{box-shadow:0 0 0 3px #fff}
#wfcDesign label{display:inline-flex;align-items:center;gap:9px;padding:4px 13px 4px 5px;border:1px solid #46556f;border-radius:20px;cursor:pointer;font-weight:600} #wfcDesign label[data-on=true]{border-color:#fff} #wfcDesign input{width:28px;height:28px;padding:0;border:0;background:none;cursor:pointer} #wfcDesign input::-webkit-color-swatch-wrapper{padding:0} #wfcDesign input::-webkit-color-swatch{border:0;border-radius:50%}
#wfcDesign .b{display:grid;grid-template-columns:repeat(3,1fr);gap:8px} #wfcDesign .b button{padding:8px 6px 9px;border:1px solid #46556f;border-radius:11px;font-weight:600;font-size:13px} #wfcDesign .b button[aria-checked=true]{border-color:#fff;box-shadow:inset 0 0 0 1px #fff} #wfcDesign .b i{display:block;height:24px;margin-bottom:7px;border-radius:6px;border:1px solid #46556f;background:var(--h)}
#wfcDesign .f{display:flex;justify-content:flex-end;gap:10px;margin-top:22px} #wfcDesign .f button{padding:8px 15px;border-radius:10px;border:1px solid #46556f;font-weight:600} #wfcDesign .f button:last-child{background:#e6ebf2;color:#10151f;border-color:#e6ebf2} #wfcDesign button:focus-visible,#wfcDesign label:focus-within{outline:2px solid #7fb3ff;outline-offset:2px}`; document.head.append(s); }
  const el = (t, p, ...k) => { const e = document.createElement(t); for (const a in p) a === 'on' ? e.addEventListener('click', p.on) : e.setAttribute(a, p[a]); e.append(...k); return e; };
  function open() {
    css(); document.getElementById('wfcDesign')?.remove(); const T = TX[lang()]; let d = load();
    const hue = HUES.map(([n, c]) => { const b = el('button', { type: 'button', role: 'radio', title: lang() === 'en' ? EN[n] || n : n, 'aria-label': lang() === 'en' ? EN[n] || n : n, on: () => set({ c }) }); b.style.setProperty('--h', c); return b; });
    const own = el('input', { type: 'color', 'aria-label': T.own }), lab = el('label', {}, own, T.own); own.addEventListener('input', () => { const x = { ...d, c: own.value }; clearTimeout(own._t); own._t = setTimeout(() => apply(x), 60); }); own.addEventListener('change', () => { clearTimeout(own._t); set({ c: own.value }); });
    const bg = ['nacht', 'schwarz', 'farbe'].map((b) => el('button', { type: 'button', role: 'radio', on: () => set({ b }) }, el('i', {}), T[b]));
    const draw = () => { hue.forEach((b, i) => b.setAttribute('aria-checked', HUES[i][1] === d.c)); own.value = d.c; lab.dataset.on = !HUES.some((x) => x[1] === d.c);
      bg.forEach((b, i) => { const k = ['nacht', 'schwarz', 'farbe'][i], m = build({ c: d.c, b: k }), f = (h) => hexOf((m && m.get(rgb(h).join(' '))) || rgb(h)); b.setAttribute('aria-checked', k === d.b); b.firstChild.style.setProperty('--h', `linear-gradient(115deg, ${f('#07090f')} 50%, ${f('#161e2f')} 50%)`); }); };
    const set = (x) => { d = { ...d, ...x }; save(d); draw(); };
    const dlg = el('dialog', { id: 'wfcDesign', translate: 'no', 'aria-label': T.t }, el('h2', {}, T.t), el('p', {}, T.s), el('h3', {}, T.c), el('div', { class: 'h', role: 'radiogroup', 'aria-label': T.c }, ...hue, lab), el('h3', {}, T.b), el('div', { class: 'b', role: 'radiogroup', 'aria-label': T.b }, ...bg),
      el('div', { class: 'f' }, el('button', { type: 'button', on: () => set({ c: GOLD, b: 'nacht' }) }, T.r), el('button', { type: 'button', on: () => dlg.close() }, T.x)));
    dlg.addEventListener('close', () => dlg.remove()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); document.body.append(dlg); draw(); dlg.showModal();
  }
  window.WfcDesign = { open, apply: save, load };
  document.addEventListener('DOMContentLoaded', () => {
    inline(); const ref = document.getElementById('menuLang'); if (!ref) return;
    const t = el('span', {}, TX[lang()].m), b = el('button', { type: 'button', role: 'menuitem', id: 'menuDesign', class: ref.className, on: () => { document.getElementById('userMenu')?.classList.add('hidden'); document.getElementById('userMenuBtn')?.setAttribute('aria-expanded', 'false'); open(); } }, el('span', {}, '🖌️'), t);
    ref.parentElement.insertBefore(b, ref);                        // im Block „Language“ (translate=no)
    document.addEventListener('click', () => setTimeout(() => { const n = TX[lang()].m; if (t.textContent !== n) t.textContent = n; }, 50));
  });
})();
