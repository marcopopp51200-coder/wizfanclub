/* Farben: LOOK rechnet aus EINER Farbe alle Abstufungen aus, damit Schrift und Knöpfe mit jeder Farbe gut lesbar bleiben.
   Wird vom Fenster und von den Overlays benutzt. */
'use strict';
const LOOK = (() => {
  const GOLD = '#f5c542';
  const BG = {
    nacht: { bg: '#07090f', side: '#0b0e16', ink: '#0c1019', card: '#111725', card2: '#161e2f', line: '#212b40', line2: '#2e3a55', text: '#e2e8f0', muted: '#a3b1c6', dim: '#7c8aa3' },
    schwarz: { bg: '#000000', side: '#060607', ink: '#0a0a0b', card: '#111113', card2: '#1a1a1d', line: '#262629', line2: '#3b3b41', text: '#ececee', muted: '#b1b1b9', dim: '#878791' },
    farbe: null,                                                      // wird aus der gewählten Farbe gemischt
    hell: { bg: '#e9edf3', side: '#dfe5ed', ink: '#ffffff', card: '#ffffff', card2: '#f3f6fa', line: '#d3dae4', line2: '#b3bfce', text: '#172030', muted: '#465367', dim: '#5f6c80' },
  };
  const SKINS = ['hof', 'klar', 'schmal', 'banner'];
  /* Farbrechnung in OKLCH (gleichmäßige Helligkeit für das Auge) */
  const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  function lch(h) {
    const [r, g, b] = hex2(h).map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, B), Math.atan2(B, a)];
  }
  function hex([L, C, H]) {
    L = Math.max(0, Math.min(1, L));
    for (let c = C; ; c -= 0.004) {
      const a = Math.max(0, c) * Math.cos(H), b = Math.max(0, c) * Math.sin(H);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      const v = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
      if (c <= 0 || v.every((x) => x > -0.002 && x < 1.002)) return '#' + v.map((x) => Math.round(Math.max(0, Math.min(1, gam(Math.max(0, x)))) * 255).toString(16).padStart(2, '0')).join('');
    }
  }
  const lum = (h) => { const [r, g, b] = hex2(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, p) => { const x = hex2(a), y = hex2(b); return '#' + x.map((v, i) => Math.round((v * p + y[i] * (1 - p)) * 255).toString(16).padStart(2, '0')).join(''); };
  const ok = (c) => /^#[0-9a-f]{6}$/i.test(c || '');

  /* Aus {skin, bg, c, size} werden alle Farben */
  function colors(t) {
    const c = ok(t.c) ? t.c.toLowerCase() : GOLD, light = t.bg === 'hell', [L, C, H] = lch(c);
    let g = BG[t.bg] || null;
    if (!g) {                                                         // „Passend zur Farbe“: der Grund bekommt einen Hauch davon
      const base = hex([0.32, Math.min(C, 0.09), H]), m = (d, p) => mix(base, d, p);
      g = { bg: m('#050507', 0.22), side: m('#08080b', 0.3), ink: m('#0a0a0d', 0.34), card: m('#0f0f13', 0.44), card2: m('#141418', 0.6), line: m('#1f1f26', 0.8), line2: hex([0.43, Math.min(C, 0.07), H]), text: '#eceef2', muted: hex([0.77, Math.min(C, 0.025), H]), dim: hex([0.64, Math.min(C, 0.03), H]) };
    }
    let k;
    if (c === GOLD && !light) k = { gold: GOLD, gold0: '#fde68a', gold2: '#e0a91b', gold3: '#b7830f' };          // genau wie die Website
    else {
      let l = light ? Math.min(L, 0.62) : Math.max(0.7, Math.min(0.9, L)), h = hex([l, C, H]);
      while (con(h, light ? g.bg : g.card2) < (light ? 4.6 : 5.4) && l > 0.2 && l < 0.97) { l += light ? -0.01 : 0.01; h = hex([l, C, H]); }
      k = light ? { gold: h, gold0: hex([l + 0.06, C, H]), gold2: hex([l + 0.03, C, H]), gold3: hex([l - 0.08, C, H]) }
        : { gold: h, gold0: hex([Math.min(0.96, l + 0.1), C * 0.55, H]), gold2: hex([l - 0.085, C, H]), gold3: hex([l - 0.2, C * 0.95, H]) };
    }
    const dark = hex([0.17, Math.min(C, 0.04), H]), white = '#ffffff', worst = (x) => Math.min(con(x, k.gold), con(x, k.gold2));
    return Object.assign(k, g, { light, onGold: c === GOLD && !light ? '#161002' : worst(dark) >= worst(white) ? dark : white,
      p1: light ? '#ffffff' : t.bg === 'nacht' ? 'rgba(22, 30, 47, .92)' : g.card2, p2: light ? '#fbfcfe' : t.bg === 'nacht' ? 'rgba(12, 16, 25, .92)' : g.ink,
      good: light ? '#0f7a45' : '#4ade80', on: light ? '#12935f' : '#10b981', bad: light ? '#c02626' : '#f87171', warn: light ? '#a84d0a' : '#fb923c', pi: light ? '#6340c4' : '#c4b5fd',
      glow2: t.bg === 'nacht' ? 'rgba(56, 189, 248, .07)' : 'transparent', shadow: light ? 'rgba(40, 55, 80, .28)' : 'rgba(0, 0, 0, .55)' });
  }
  const VAR = { gold: 'gold', gold0: 'gold0', gold2: 'gold2', gold3: 'gold3', onGold: 'on-gold', bg: 'bg', side: 'side', ink: 'ink-900', card: 'card', card2: 'card2', line: 'line', line2: 'line2', text: 'text', muted: 'muted', dim: 'dim',
    p1: 'p1', p2: 'p2', good: 'good', on: 'on', bad: 'bad', warn: 'warn', pi: 'pi', glow2: 'glow2', shadow: 'shadow' };
  function norm(t) { t = t || {}; return { skin: SKINS.includes(t.skin) ? t.skin : 'hof', bg: t.bg in BG ? t.bg : 'nacht', c: ok(t.c) ? t.c.toLowerCase() : GOLD, size: [90, 100, 112, 125].includes(+t.size) ? +t.size : 100 }; }
  function paint(el, t) { const k = colors(t); for (const n in VAR) el.style.setProperty('--' + VAR[n], k[n]); return k; }
  function apply(t) {
    t = norm(t);
    const e = document.documentElement, k = paint(e, t);
    e.dataset.skin = t.skin; e.dataset.bg = t.bg; e.style.setProperty('--z', t.size / 100); e.style.colorScheme = k.light ? 'light' : 'dark';
    return k;
  }
  /* Fertige Vorlagen: Name, Aufbau, Hintergrund, Farbe */
  const SETS = [['gold', 'hof', 'nacht', GOLD], ['saphir', 'klar', 'nacht', '#5aa9ff'], ['smaragd', 'hof', 'farbe', '#3ddc97'], ['rubin', 'banner', 'farbe', '#ff6961'],
    ['amethyst', 'klar', 'schwarz', '#b794ff'], ['tuerkis', 'schmal', 'schwarz', '#35d0d8'], ['tag', 'klar', 'hell', '#1f5fd0'], ['kupfer', 'banner', 'nacht', '#f0975a']];
  const HUES = [GOLD, '#f0975a', '#ff6961', '#ff7ab8', '#b794ff', '#7c9cff', '#5aa9ff', '#35d0d8', '#3ddc97', '#a8d94a', '#cfd6e0'];
  return { apply, paint, norm, colors, SETS, HUES, SKINS, GROUNDS: Object.keys(BG), GOLD };
})();
