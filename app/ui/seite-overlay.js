/* Overlay-Stil: aussuchen, wie Haupt-Overlay, Ark-Overlay und Events über dem Spiel aussehen. Jeder Klick gilt sofort. */
'use strict';
UI.page('ovl', (body) => {
  const { T, h, text, attr, show, bind, send, panel, btn, sw, icon } = UI;
  const set = (k, v) => send('ovs', { k, v }, typeof v === 'object' ? {} : { ['ovs.' + k]: v });
  const de = UI.lang() === 'de', N = de ? ['2,4 Mio.', '1,71:1', '1,63:1', '12,4K'] : ['2.4M', '1.71:1', '1.63:1', '12.4K'];
  /* Reihe aus Karten oder Knöpfen, von denen genau eine an ist */
  function choose(label, key, items, cls) {
    const E = items.map(([v, ...c]) => h('button', { type: 'button', class: cls || 'opt slim', role: 'radio', onclick: () => set(key, v) }, ...c));
    bind('ovs', key, (x) => E.forEach((e, i) => attr(e, 'aria-checked', items[i][0] === x)));
    return h('div', { class: cls === 'tpl' ? 'tpls fuenf' : 'chips', role: 'radiogroup', 'aria-label': label }, E);
  }
  const line = (label, ...c) => h('div', { class: 'opl' }, h('span', { class: 'ol' }, label), ...c);
  const pills = (label, key, L, f) => line(label, choose(label, key, L.map((v) => [v, h('b', {}, f ? f(v) : String(v))])));
  const i = (c, ...k) => h('i', { class: c }, ...k);

  /* kleine Zeichnungen: ein Stück Spielfeld, darauf das Overlay in diesem Stil */
  const scr = (cls, ...c) => { const e = h('span', { class: 'scr ' + cls, 'aria-hidden': 'true' }, ...c); return e; };
  const pMain = {
    tiles: () => scr('p-tiles', i('bx', i('hl'), i('g2', ...N.map((n) => i('t', h('u'), h('b', {}, n)))))),
    list: () => scr('p-list', i('bx', i('hl'), ...N.slice(0, 3).map((n) => i('l', h('u'), h('b', {}, n))))),
    big: () => scr('p-big', i('bx', i('hl'), h('b', { class: 'gr' }, N[0]), i('l', h('b', {}, N[1]), h('b', {}, N[3])))),
    mini: () => scr('p-mini', i('bx', i('g2', ...N.map((n) => i('m', h('u'), h('b', {}, n)))))),
    bar: () => scr('p-bar', i('bx', ...N.slice(0, 3).map((n) => h('b', {}, n)))),
  };
  const main = choose(T('ov_style'), 'style', ['tiles', 'list', 'big', 'mini', 'bar'].map((k) => [k, pMain[k](), h('b', {}, T('st_' + k)), h('small', {}, T('ss_' + k))]), 'tpl');

  /* Ark: Felder an ihren echten Plätzen */
  const at = { ob: 'top:4%;left:33%;width:34%;height:14%', enb: 'top:20%;left:33%;width:34%;height:6%', sbar: 'top:28%;left:33%;width:34%;height:8%', ban: 'top:39%;left:39%;width:22%;height:9%',
    arkb: 'top:4%;left:2%;width:15%;height:7%', ryl: 'top:13%;left:2%;width:18%;height:20%', gth: 'top:36%;left:2%;width:15%;height:14%', race: 'top:4%;left:2%;width:17%;height:30%', kf: 'top:4%;right:2%;width:17%;height:33%', mini: 'bottom:5%;right:2%;width:13%;height:26%', bl: 'bottom:4%;left:36%;width:28%;height:9%',
    cmp: 'top:36%;left:2%;width:17%;height:34%', src: 'top:73%;left:2%;width:17%;height:11%', vlf: 'top:86%;left:2%;width:17%;height:11%', pls: 'top:38%;right:2%;width:20%;height:27%', tick: 'top:67%;right:2%;width:20%;height:20%' };
  const LAY = { all: ['ob', 'enb', 'sbar', 'ban', 'bl', 'ryl', 'arkb', 'kf', 'cmp', 'pls', 'tick', 'src'], data: ['ob', 'enb', 'cmp', 'src', 'vlf', 'pls', 'tick'], cast: ['ob', 'enb', 'ban', 'kf', 'race', 'mini'], tact: ['ob', 'sbar', 'bl', 'ryl', 'arkb', 'gth', 'mini'], comp: ['ob', 'enb', 'kf'], score: ['ob'] };
  const place = (e, s) => { for (const p of s.split(';')) { const [k, v] = p.split(':'); e.style[k] = v; } return e; };
  const pArk = (k) => scr('p-ark', ...LAY[k].map((x) => place(i('k-' + x), at[x])));
  const ark = choose(T('al_lay'), 'alay', Object.keys(LAY).map((k) => [k, pArk(k), h('b', {}, T('al_l_' + k)), h('small', {}, T('al_li_' + k))]), 'tpl');
  const PAN = ['ob', 'enb', 'sbar', 'ban', 'skb', 'kf', 'ryl', 'arkb', 'bl', 'mini', 'cmp', 'pls', 'tick', 'fgt', 'src', 'vlf', 'lane', 'race', 'gth'];
  const pan = PAN.map((k) => h('button', { type: 'button', class: 'opt slim', role: 'checkbox', onclick: () => send('ovs', { k: 'ap', v: { k, v: !(UI.get('ovs', 'apan') || {})[k] } }) }, h('b', {}, T('arkp_' + k))));
  bind('ovs', 'apan', (o) => pan.forEach((e, n) => attr(e, 'aria-checked', !!(o || {})[PAN[n]])));
  const rs = btn(T('al_reset'), null, () => set('areset', 1)), ed = btn(T('ark_edit'), 'edit', () => set('aedit', 1)), vs = btn(T('avs_btn'), 'ov', () => set('avs', 1)), vst = h('p', { class: 'hint' });
  bind('ovs', 'avs', (v) => { text(vst, v || ''); show(vst, !!v); });
  bind('ovs', 'apos', (v) => show(rs, v)); 

  /* Events */
  const EV = [['MGE', T('cw_in_d', { n: 3 })], ['Hammer', T('cw_in_d', { n: 9 })], ['Egg Event', T('cw_in_w', { n: 2 })]];
  const pCal = {
    full: () => scr('p-full', i('bx', i('hl'), ...EV.slice(0, 2).map(([a, b]) => i('e', h('u'), i('c', h('b', {}, a), i('s')), h('b', { class: 'w' }, b))))),
    slim: () => scr('p-slim', i('bx', ...EV.map(([a, b]) => i('e', h('u'), h('b', {}, a), h('b', { class: 'w' }, b))))),
    next: () => scr('p-next', i('bx', i('e', h('u'), i('c', h('b', { class: 'w' }, EV[0][1]), h('b', {}, EV[0][0]))), i('e sm', h('b', {}, EV[1][0]), h('b', { class: 'w' }, EV[1][1])))),
  };
  const cal = choose(T('ov_style'), 'cs', ['full', 'slim', 'next'].map((k) => [k, pCal[k](), h('b', {}, T('cs_' + k)), h('small', {}, T('csi_' + k))]), 'tpl');
  const KN = ['egg', 'hammer', 'mtg', 'mge', 'house', 'own', 'craft', 'rem'];
  const kinds = KN.map((k) => h('button', { type: 'button', class: 'opt slim', role: 'checkbox', onclick: () => send('ovs', { k: 'ck', v: { k, v: !(UI.get('ovs', 'ck') || []).includes(k) } }) }, h('b', {}, T('cal_k_' + k))));
  bind('ovs', 'ck', (L) => kinds.forEach((e, n) => attr(e, 'aria-checked', (L || []).includes(KN[n]))));
  const group = (label, L) => line(label, h('div', { class: 'chips', role: 'group', 'aria-label': label }, L));
  const pct = (v) => Math.round(v * 100) + ' %';

  const need = panel(null, h('p', { class: 'hint' }, T('ovl_need')), h('div', { class: 'row' }, btn(T('ovn_test'), 'update', () => UI.send('ovn', { v: true })))); bind('ovs', 'neu', (v) => show(need, !v));
  body.append(need,
    panel(T('ovl_main'), main, pills(T('ovl_box'), 'box', ['card', 'flat', 'none'], (v) => T('bx_' + v)), pills(T('ovl_size'), 'size', [9, 10, 11, 12, 14, 16, 18]), pills(T('ovl_alpha'), 'alpha', [0.4, 0.55, 0.7, 0.85, 1], pct),
      h('div', { class: 'row' }, btn(T('ovl_vals'), 'ov', () => UI.go('ov')))),
    panel(T('ovl_ark'), sw(T('ark_use'), null, 'ovs', 'aon', 'ovs', (v) => ({ k: 'aon', v })), vst, ark, pills(T('al_at'), 'aat', ['t', 'b', 'l', 'r'], (v) => T('al_at_' + v)), pills(T('ark_nb'), 'ark_nb', [1, 2, 3, 4, 5]), pills(T('ark_nf'), 'ark_nf', [3, 4, 6, 8, 10]),
      pills(T('ark_nr'), 'ark_nr', [2, 3, 5, 7]), pills(T('ark_np'), 'ark_np', [5, 8, 12, 16]), pills(T('ark_ne'), 'ark_ne', [5, 8, 12]), pills(T('al_sz'), 'asz', [0.8, 1, 1.2, 1.4], pct), group(T('al_pan'), pan), h('div', { class: 'row' }, vs, ed, rs)),
    panel(T('ovl_cal'), sw(T('ovl_cal_on'), null, 'home', 'cov', 'cal_ov'), cal, pills(T('ovl_cn'), 'cn', [1, 2, 3, 4, 5, 6, 8, 10, 12]), group(T('cw_kinds'), kinds), pills(T('ovl_size'), 'csz', [9, 10, 11, 12, 14, 16])));
});
