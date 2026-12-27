/* Aussehen: Vorlage, Aufbau, Hintergrund und Farbe (die Farbrechnung steht in farben.js) */
'use strict';
UI.page('look', (body) => {
  const { T, h, text, attr, get, bind, send, panel, sw } = UI;
  const cur = () => LOOK.norm(get('look', 'v'));
  const set = (d) => {
    const v = Object.assign(cur(), d), k = LOOK.colors(v);
    send('look', { v, win: { bg: k.bg, side: k.side, text: k.text, light: k.light, gold: k.gold, gold2: k.gold2 } }, { 'look.v': v });
  };
  const radio = (label, e, on) => { attr(e, 'role', 'radio'); attr(e, 'aria-checked', on); };

  /* kleine Zeichnung des Fensters in den Farben der Vorlage */
  const mini = (skin, bg, c) => { const m = h('span', { class: 'mini', 'aria-hidden': 'true' }, h('i', { class: 'm-s' }, h('u'), h('u'), h('u'), h('u')), h('i', { class: 'm-t' }), h('i', { class: 'm-a' }), h('i', { class: 'm-b' }), h('i', { class: 'm-c' })); m.dataset.skin = skin; LOOK.paint(m, { skin, bg, c }); return m; };
  const cards = LOOK.SETS.map(([k, skin, bg, c]) => h('button', { type: 'button', class: 'tpl', onclick: () => set({ skin, bg, c }) }, mini(skin, bg, c), h('b', {}, T('look_t_' + k)), h('small', {}, T('look_s_' + skin))));

  const skins = LOOK.SKINS.map((s) => h('button', { type: 'button', class: 'opt', onclick: () => set({ skin: s }) }, h('b', {}, T('look_s_' + s)), h('small', {}, T('look_si_' + s))));
  const grounds = LOOK.GROUNDS.map((b) => h('button', { type: 'button', class: 'opt', onclick: () => set({ bg: b }) }, h('span', { class: 'sample' }), h('b', {}, T('look_b_' + b))));
  const hues = LOOK.HUES.map((c) => { const b = h('button', { type: 'button', class: 'hue', 'aria-label': c, onclick: () => set({ c }) }); b.style.setProperty('--h', c); return b; });
  const own = h('input', { type: 'color', 'aria-label': T('look_own') });
  own.addEventListener('input', () => LOOK.apply(Object.assign(cur(), { c: own.value })));           // beim Ziehen sofort zeigen, gespeichert wird am Ende
  own.addEventListener('change', () => set({ c: own.value }));
  const ownB = h('label', { class: 'own' }, own, h('span', {}, T('look_own')));
  const sizes = [90, 100, 112, 125].map((z) => h('button', { type: 'button', class: 'opt slim', onclick: () => set({ size: z }) }, h('b', {}, z + ' %')));

  bind('look', 'v', (v) => {
    v = LOOK.norm(v);
    cards.forEach((e, i) => { const [, s, b, c] = LOOK.SETS[i]; radio('', e, s === v.skin && b === v.bg && c === v.c); });
    skins.forEach((e, i) => radio('', e, LOOK.SKINS[i] === v.skin));
    grounds.forEach((e, i) => { radio('', e, LOOK.GROUNDS[i] === v.bg); const k = LOOK.colors({ bg: LOOK.GROUNDS[i], c: v.c }); e.firstChild.style.background = 'linear-gradient(115deg, ' + k.bg + ' 50%, ' + k.card2 + ' 50%)'; });
    hues.forEach((e, i) => radio('', e, LOOK.HUES[i] === v.c));
    sizes.forEach((e, i) => radio('', e, [90, 100, 112, 125][i] === v.size));
    own.value = v.c; attr(ownB, 'data-on', !LOOK.HUES.includes(v.c));
  });
  const old = sw(T('look_old'), T('look_old_s'), 'look', 'old', 'look_old');
  const langs = [['de', 'Deutsch'], ['en', 'English']].map(([k, n]) => h('button', { type: 'button', class: 'opt slim', lang: k, onclick: () => { if (UI.lang() !== k) send('lang', { v: k }); } }, h('b', {}, n)));
  bind('app', 'lang', (l) => langs.forEach((e) => radio('', e, e.lang === l)));
  body.append(
    panel(T('lang'), h('div', { class: 'opts four', role: 'radiogroup', 'aria-label': T('lang') }, langs)),
    panel(T('look_sets'), h('div', { class: 'tpls', role: 'radiogroup', 'aria-label': T('look_sets') }, cards)),
    panel(T('look_color'), h('div', { class: 'hues', role: 'radiogroup', 'aria-label': T('look_color') }, hues, ownB), h('div', { class: 'gap' }), old),
    panel(T('look_bg'), h('div', { class: 'opts four', role: 'radiogroup', 'aria-label': T('look_bg') }, grounds)),
    panel(T('look_skin'), h('div', { class: 'opts', role: 'radiogroup', 'aria-label': T('look_skin') }, skins)),
    panel(T('look_size'), h('div', { class: 'opts four', role: 'radiogroup', 'aria-label': T('look_size') }, sizes)));
});
