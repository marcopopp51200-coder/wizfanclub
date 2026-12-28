// Vercel Function: /api/discord — Discord-Bot des Wiz fan Club (Ark)
//
//   GET  /api/discord?setup=1        einmal im Browser öffnen: meldet die Befehle und diese Adresse bei Discord an und zeigt den Einlade-Link
//   POST /api/discord                hier kommen die Befehle von Discord an (/card, /link, /unlink, /setup)
//   POST /api/discord?action=post    Website (Ark-Leader): Match-Bericht in den eingestellten Kanal schreiben
//
// Nötig in Vercel → Settings → Environment Variables: DISCORD_BOT_TOKEN (dazu das vorhandene SUPABASE_SERVICE_ROLE_KEY)
// Tabellen: discord_guilds, discord_links, discord_posts (nur der Server liest und schreibt sie)

const crypto = require('crypto');

const SITE = 'https://wiz-fanclub.vercel.app';
const SB_URL = (process.env.SUPABASE_URL || 'https://tqkhnicaiokyckiqwvpw.supabase.co').replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const TOKEN = (process.env.DISCORD_BOT_TOKEN || '').trim().replace(/^Bot\s+/i, '');
const API = 'https://discord.com/api/v10';
const MANAGE = 0x20n | 0x8n;   // „Server verwalten“ oder Administrator

const json = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const now = () => new Date().toISOString();

async function rest(method, path, body, prefer, auth) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { method, headers: { apikey: SB_KEY, Authorization: `Bearer ${auth || SB_KEY}`, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
  if (!r.ok) { const e = new Error((d && (d.message || d.hint)) || `Supabase ${r.status}`); e.status = r.status; e.code = d && d.code; throw e; }
  return d;
}
async function dc(method, path, body) {
  const r = await fetch(API + path, { method, headers: { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const d = await r.json().catch(() => null); if (!r.ok) { const e = new Error((d && d.message) || `Discord ${r.status}`); e.status = r.status; e.data = d; throw e; } return d;
}
// Angaben zur eigenen Discord-App (ID, Prüfschlüssel, Besitzer), bleiben im Speicher der Funktion
let APP = null, APPP = null; async function app() { if (APP) return APP; if (!APPP) APPP = dc('GET', '/applications/@me').finally(() => { APPP = null; }); const p = APPP; APP = await p; return APP; }
if (TOKEN) app().catch(() => {});   // gleich beim Start holen, spart Zeit beim ersten Befehl
const isOwner = (a, uid) => !!uid && ((a.owner && a.owner.id === uid) || !!(a.team && (a.team.members || []).some((m) => m.user && m.user.id === uid)));

// ---------- Prüfung: kommt die Anfrage wirklich von Discord? ----------
function verify(pub, sig, ts, raw) {
  try {
    if (!/^[0-9a-f]{64}$/i.test(pub || '') || !/^[0-9a-f]{128}$/i.test(sig || '') || !/^\d+$/.test(ts || '') || Math.abs(Date.now() / 1000 - +ts) > 600) return false;
    const key = crypto.createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(pub, 'hex')]), format: 'der', type: 'spki' });
    return crypto.verify(null, Buffer.from(ts + raw), key, Buffer.from(sig, 'hex'));
  } catch (e) { return false; }
}

// ---------- Texte ----------
const de_ = (i) => /^de/.test(i.locale || i.guild_locale || '');
const md = (s) => String(s == null ? '' : s).replace(/([\\*_~`|>])/g, '\\$1');
const nf = (n, de) => (n == null ? '–' : Math.round(n).toLocaleString(de ? 'de-DE' : 'en-US'));
const kf = (n, de) => { n = n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', de ? ',' : '.') + (de ? ' Mio.' : 'M') : n >= 1e4 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); };
const sf = (s) => (s == null ? '–' : s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')} min` : `${Math.round(s)} s`);
const pf = (v) => (v == null ? '–' : Math.round(v * 100) + ' %');
const say = (content, o) => json({ type: 4, data: { content, allowed_mentions: { parse: [] }, flags: 64, ...(o || {}) } });

// ---------- Match-Werte (die Kurzwerte, die die Website je Replay speichert) ----------
const CACHE = new Map();
async function matches(kd) {
  const c = CACHE.get(kd); if (c && Date.now() - c.t < 60e3) return c.L;
  const L = (await rest('GET', `aoo_replays?kingdom=eq.${+kd}&select=id,match_id,title,played_at,al:meta->al,score:meta->score,fp:meta->fp,fx:meta->fx,mo:meta->mo,mv:meta->mv&order=played_at.desc&limit=20`)) || [];
  const is = (a) => +a.kd + 1000 === +kd || +a.kd === +kd, tags = new Set(); for (const m of L) for (const a of m.al || []) if (is(a)) tags.add(a.tag);
  for (const m of L) { const al = m.al || []; m.own = al.findIndex(is); if (m.own < 0) m.own = al.findIndex((a) => tags.has(a.tag)); }
  const O = L.filter((m) => m.own >= 0 && Array.isArray(m.fp) && m.fp.length); CACHE.set(kd, { t: Date.now(), L: O }); return O;
}
// eigene Spieler: ID → Name (der neueste)
function players(L) { const M = new Map(); for (const m of L) for (const x of m.fp) if (x[1] === m.own && +x[8] > 1e5) { const q = M.get(+x[8]); if (q) q.n++; else M.set(+x[8], { id: +x[8], nm: x[0], n: 1 }); } return M; }
const plain = (s) => String(s || '').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function search(M, q) { const s = plain(q), r = String(q || '').trim().toLowerCase(), L = [...M.values()]; return (s || r ? L.filter((p) => String(p.id).includes(r) || p.nm.toLowerCase().includes(r) || (s && plain(p.nm).includes(s))) : L).sort((a, b) => b.n - a.n || a.nm.localeCompare(b.nm)).slice(0, 25); }

// ---------- Die Karte ----------
function card(L, gid, idx, de, uid) {
  const H = L.filter((m) => m.fp.some((x) => +x[8] === gid && x[1] === m.own)); if (!H.length) return null; const i = Math.max(0, Math.min(H.length - 1, idx)), m = H[i], T = m.fp.filter((x) => x[1] === m.own), f = T.find((x) => +x[8] === gid), val = (q, fn) => { try { const v = fn(q); return v != null && Number.isFinite(v) ? v : null; } catch (e) { return null; } };
  const of = (q) => { const a = q.fp.find((x) => +x[8] === gid), b = (q.fx || []).find((x) => +x[0] === gid), c = +q.mv >= 3 ? (q.mo || []).find((x) => +x[0] === gid) : null; return { a, b, c }; }, prev = H.slice(i + 1, i + 6).map(of), cur = of(m);
  const rank = (fn, v, less) => { if (v == null) return ''; const R = T.map((x) => val(x, fn)).filter((x) => x != null), r = 1 + R.filter((x) => (less ? x < v : x > v)).length; return `#${r}/${R.length}`; };
  const arrow = (v, fn, less) => { const P = prev.map((q) => val(q, fn)).filter((x) => x != null); if (v == null || !P.length) return ''; const o = P.reduce((x, y) => x + y, 0) / P.length; if (!(o > 0)) return ''; const d = v / o - 1; if (Math.abs(d) < 0.05) return ' ＝'; return ` ${(d > 0) !== !!less ? '🟢' : '🔴'}${d > 0 ? '▲' : '▼'}${Math.min(999, Math.round(Math.abs(d) * 100))}%`; };
  const tr = (x) => (x[4] ? x[3] / x[4] : null), o5 = (c) => c[10] / Math.max(1, c[10] + c[11] + c[12]), F = [], add = (n, v) => F.push({ name: n, value: v, inline: true });
  add(de ? 'Punkte' : 'Points', `**${nf(f[2], de)}** ${rank((x) => x[2], f[2])}${arrow(f[2], (q) => q.a[2])}`); add('Kills', `**${kf(f[3], de)}** ${rank((x) => x[3], f[3])}${arrow(f[3], (q) => q.a[3])}`);
  { const v = tr(f); add('Trade', `**${v == null ? '–' : v.toFixed(2).replace('.', de ? ',' : '.')}** ${rank(tr, v)}${arrow(v, (q) => tr(q.a))}`); } add(de ? 'Schwer verwundet' : 'Severely wounded', kf(f[4], de));
  if (cur.b && cur.b[8] != null) { add(de ? 'Effektivität' : 'Effectiveness', `**${pf(cur.b[8])}**${arrow(cur.b[8], (q) => q.b[8])}`); if (cur.b[4] != null) add(de ? 'AoE-Treffer' : 'AoE hits', `${pf(cur.b[4])}${arrow(cur.b[4], (q) => q.b[4])}`); }
  if (cur.c) { add(de ? 'Pause je Field March' : 'Break per field march', `**${sf(cur.c[3])}**${arrow(cur.c[3], (q) => q.c[3], true)}`); add(de ? 'Pausen über 1 min' : 'Breaks over 1 min', `${cur.c[9]}×`); add(de ? '5 Märsche draußen' : '5 marches out', `${pf(o5(cur.c))}${arrow(o5(cur.c), (q) => o5(q.c))}`); }
  if (f[6]) add(de ? 'Gesammelt' : 'Gathered', nf(f[6], de)); if (f[7]) add(de ? 'Arche' : 'Ark', String(f[7]));
  const s = m.score || [], w = s[m.own] > s[1 - m.own] ? 1 : s[m.own] < s[1 - m.own] ? -1 : 0, tg = (k) => md((m.al[k] || {}).tag || '?'), bold = (k, x) => (k === m.own ? `**${x}**` : x), url = `${SITE}/?aoo_rp=${encodeURIComponent(m.id)}&p=${gid}`;
  const embed = { title: `🃏 ${md(f[0])}`, url, color: w > 0 ? 0x34d399 : w < 0 ? 0xf87171 : 0xf5c542, description: `${w > 0 ? '🏆' : w < 0 ? '💔' : '🤝'} ${bold(0, `${tg(0)} ${nf(s[0], de)}`)} : ${bold(1, `${nf(s[1], de)} ${tg(1)}`)} · <t:${Math.floor(Date.parse(m.played_at) / 1000)}:d>`, fields: F, footer: { text: `${de ? `# = Platz unter ${T.length} Spielern von` : `# = rank among ${T.length} players of`} ${(m.al[m.own] || {}).tag || ''}${prev.length ? (de ? ` · ▲▼ gegen den Schnitt der ${prev.length} Matches davor` : ` · ▲▼ vs the average of the ${prev.length} matches before`) : ''}` } };
  const b = (l, j, dis) => ({ type: 2, style: 2, label: l, custom_id: `c|${gid}|${j}|${uid}`, disabled: dis });
  return { embeds: [embed], components: [{ type: 1, components: [b(de ? '◀ Match davor' : '◀ Previous match', i + 1, i + 1 >= H.length), b(de ? 'Match danach ▶' : 'Next match ▶', i - 1, i <= 0), { type: 2, style: 5, label: '🎬 Replay', url }] }], allowed_mentions: { parse: [] } };
}

// ---------- Befehle ----------
const COMMANDS = [
  { name: 'card', description: 'Show an Ark player card', description_localizations: { de: 'Zeigt die Ark-Karte eines Spielers' }, options: [{ type: 3, name: 'player', description: 'Player name or governor ID (empty = you)', description_localizations: { de: 'Name oder Governor-ID (leer = du selbst)' }, autocomplete: true }, { type: 6, name: 'member', description: 'A Discord member who is linked', description_localizations: { de: 'Ein Discord-Mitglied, das verknüpft ist' } }] },
  { name: 'link', description: 'Link your Discord account with your governor ID', description_localizations: { de: 'Verknüpft deinen Discord-Account mit deiner Governor-ID' }, options: [{ type: 3, name: 'id', description: 'Your governor ID or name', description_localizations: { de: 'Deine Governor-ID oder dein Name' }, required: true, autocomplete: true }] },
  { name: 'unlink', description: 'Remove your link', description_localizations: { de: 'Löscht deine Verknüpfung' } },
  { name: 'setup', description: 'Bot owner: connect this server with a kingdom, reports go to this channel', description_localizations: { de: 'Nur Bot-Besitzer: Server mit einem Kingdom verbinden, Berichte kommen in diesen Kanal' }, default_member_permissions: '32', options: [{ type: 4, name: 'kingdom', description: 'Kingdom, e.g. 1079', description_localizations: { de: 'Kingdom, z. B. 1079' }, required: true, min_value: 1, max_value: 99999 }, { type: 8, name: 'leader', description: 'Role that may confirm links', description_localizations: { de: 'Rolle, die Verknüpfungen bestätigen darf' } }] },
].map((c) => ({ ...c, type: 1, contexts: [0], integration_types: [0] }));

const CFG = new Map(); const cfgOf = async (g) => { if (!g) return null; const c = CFG.get(g); if (c && Date.now() - c.t < 60e3) return c.v; const v = ((await rest('GET', `discord_guilds?guild_id=eq.${encodeURIComponent(g)}&select=*`)) || [])[0] || null; if (v) CFG.set(g, { t: Date.now(), v }); return v; };
const linkOf = async (kd, uid) => ((await rest('GET', `discord_links?kingdom=eq.${+kd}&discord_id=eq.${encodeURIComponent(uid)}&select=*`)) || [])[0] || null;
const canLead = (i, cfg, a) => { const u = (i.member && i.member.user) || i.user || {}; try { if (BigInt((i.member && i.member.permissions) || '0') & MANAGE) return true; } catch (e) { /* egal */ } return !!(cfg && cfg.leader_role && i.member && (i.member.roles || []).includes(cfg.leader_role)) || isOwner(a, u.id); };

async function command(i, a) {
  const de = de_(i), u = (i.member && i.member.user) || i.user || {}, n = i.data.name, opt = (k) => { const o = (i.data.options || []).find((x) => x.name === k); return o ? o.value : undefined; };
  if (n === 'setup') {
    if (!isOwner(a, u.id)) return say(de ? '🔒 Das darf nur der Besitzer des Bots.' : '🔒 Only the owner of the bot may do this.');
    const kd = +opt('kingdom'), row = { guild_id: i.guild_id, kingdom: kd, channel_id: i.channel_id || (i.channel && i.channel.id) || null, leader_role: opt('leader') || null, updated_at: now() }; await rest('POST', 'discord_guilds?on_conflict=guild_id', [row], 'resolution=merge-duplicates,return=minimal'); CFG.delete(i.guild_id); const L = await matches(kd), P = BigInt(i.app_permissions || '0'), okW = (P & 0x8n) || ((P & 0x400n) && (P & 0x800n));
    return say((de ? `✅ Dieser Server gehört jetzt zu Kingdom **${kd}**. Match-Berichte kommen in diesen Kanal.\nGespeicherte eigene Matches: **${L.length}**, Spieler: **${players(L).size}**\nVerknüpfungen bestätigen: ${row.leader_role ? `<@&${row.leader_role}>` : 'alle mit dem Recht „Server verwalten“'}` : `✅ This server now belongs to kingdom **${kd}**. Match reports go to this channel.\nStored own matches: **${L.length}**, players: **${players(L).size}**\nWho confirms links: ${row.leader_role ? `<@&${row.leader_role}>` : 'everyone with “Manage server”'}`) + (okW ? '' : (de ? '\n⚠️ Mir fehlt hier das Recht „Nachrichten senden“. Bitte in den Kanal-Einstellungen geben, sonst kommen keine Berichte.' : '\n⚠️ I am missing “Send messages” in this channel. Please allow it, otherwise no reports arrive.')));
  }
  const cfg = await cfgOf(i.guild_id); if (!cfg) return say(de ? 'Dieser Server ist noch nicht verbunden. Der Bot-Besitzer muss einmal `/setup` ausführen.' : 'This server is not connected yet. The bot owner has to run `/setup` once.');
  if (n === 'unlink') { await rest('DELETE', `discord_links?kingdom=eq.${cfg.kingdom}&discord_id=eq.${encodeURIComponent(u.id)}`); return say(de ? '✅ Deine Verknüpfung ist gelöscht.' : '✅ Your link has been removed.'); }
  const L = await matches(cfg.kingdom), M = players(L); if (!L.length) return say(de ? 'Für dieses Kingdom ist noch kein eigenes Match gespeichert.' : 'No own match is stored for this kingdom yet.');
  const pick = (v) => { const id = +String(v).trim(); if (M.has(id)) return M.get(id); const S = search(M, v), e = S.filter((p) => p.nm.toLowerCase() === String(v).trim().toLowerCase()); return e.length === 1 ? e[0] : S.length === 1 ? S[0] : null; };
  if (n === 'link') {
    const p = pick(opt('id')); if (!p) return say(de ? 'Diesen Spieler finde ich in keinem gespeicherten Match. Wähl deinen Namen aus der Liste, die beim Tippen erscheint.' : 'I cannot find this player in any stored match. Choose your name from the list that appears while typing.');
    const other = ((await rest('GET', `discord_links?kingdom=eq.${cfg.kingdom}&governor_id=eq.${p.id}&status=eq.ok&select=discord_id`)) || [])[0]; if (other && other.discord_id !== u.id) return say(de ? `**${md(p.nm)}** ist schon mit <@${other.discord_id}> verknüpft. Ist das falsch, soll sich ein Leader melden.` : `**${md(p.nm)}** is already linked with <@${other.discord_id}>. If that is wrong, please ask a leader.`);
    const ok = canLead(i, cfg, a); await rest('POST', 'discord_links?on_conflict=kingdom,discord_id', [{ kingdom: cfg.kingdom, discord_id: u.id, governor_id: p.id, gov_name: p.nm, status: ok ? 'ok' : 'wait', confirmed_by: ok ? u.id : null, updated_at: now() }], 'resolution=merge-duplicates,return=minimal');
    if (ok) return say(de ? `✅ Du bist jetzt mit **${md(p.nm)}** (${p.id}) verknüpft. Probier \`/card\`.` : `✅ You are now linked with **${md(p.nm)}** (${p.id}). Try \`/card\`.`);
    return json({ type: 4, data: { content: de ? `🔗 <@${u.id}> möchte sich mit **${md(p.nm)}** (${p.id}) verknüpfen. Ein Leader muss das bestätigen.` : `🔗 <@${u.id}> wants to link with **${md(p.nm)}** (${p.id}). A leader has to confirm.`, allowed_mentions: { parse: [] }, components: [{ type: 1, components: [{ type: 2, style: 3, label: de ? '✓ Stimmt' : '✓ Confirm', custom_id: `l|1|${u.id}|${p.id}` }, { type: 2, style: 4, label: de ? '✕ Ablehnen' : '✕ Decline', custom_id: `l|0|${u.id}|${p.id}` }] }] } });
  }
  if (n === 'card') {
    const mb = opt('member'), q = opt('player'); let p = null;
    if (q != null && q !== '') { p = pick(q); if (!p) return say(de ? 'Diesen Spieler finde ich nicht. Wähl ihn aus der Liste, die beim Tippen erscheint.' : 'I cannot find this player. Choose one from the list that appears while typing.'); }
    else { const l = await linkOf(cfg.kingdom, mb || u.id); if (!l) return say(mb ? (de ? `<@${mb}> hat sich noch nicht mit \`/link\` verknüpft.` : `<@${mb}> has not linked with \`/link\` yet.`) : (de ? 'Verknüpf dich zuerst mit `/link` und deiner Governor-ID. Oder such jemanden mit `/card player:Name`.' : 'Link yourself first with `/link` and your governor ID. Or look someone up with `/card player:name`.')); if (l.status !== 'ok') return say(de ? '⏳ Die Verknüpfung wartet noch auf die Bestätigung eines Leaders.' : '⏳ The link is still waiting for a leader to confirm it.'); p = { id: +l.governor_id, nm: l.gov_name }; }
    const c = card(L, p.id, 0, de, u.id); return c ? json({ type: 4, data: c }) : say(de ? `Für **${md(p.nm)}** ist kein Match gespeichert.` : `No match is stored for **${md(p.nm)}**.`);
  }
  return say('?');
}

async function complete(i) {   // Vorschläge beim Tippen
  const cfg = await cfgOf(i.guild_id); if (!cfg) return json({ type: 8, data: { choices: [] } }); const o = (i.data.options || []).find((x) => x.focused) || {};
  return json({ type: 8, data: { choices: search(players(await matches(cfg.kingdom)), o.value).map((p) => ({ name: `${p.nm} · ${p.id}`.slice(0, 100), value: String(p.id) })) } });
}

async function button(i, a) {
  const de = de_(i), u = (i.member && i.member.user) || i.user || {}, [k, x, y, z] = String(i.data.custom_id || '').split('|'), cfg = await cfgOf(i.guild_id); if (!cfg) return say('–');
  if (k === 'c') { if (z !== u.id) return say(de ? 'Blättern kann nur, wer die Karte aufgerufen hat. Hol dir mit `/card` deine eigene.' : 'Only the person who opened the card can browse. Use `/card` for your own.'); const c = card(await matches(cfg.kingdom), +x, +y, de, u.id); return c ? json({ type: 7, data: c }) : json({ type: 6 }); }
  if (k === 'l') {
    if (!canLead(i, cfg, a)) return say(de ? '🔒 Das darf nur ein Leader.' : '🔒 Only a leader may do this.'); if (!/^\d+$/.test(y) || !/^\d+$/.test(z)) return json({ type: 6 }); const F = `discord_links?kingdom=eq.${cfg.kingdom}&discord_id=eq.${y}&governor_id=eq.${z}`, l = ((await rest('GET', F + '&select=*')) || [])[0], done = (t) => json({ type: 7, data: { content: t, components: [], allowed_mentions: { parse: [] } } });
    if (!l) return done(de ? 'Diese Anfrage gibt es nicht mehr.' : 'This request no longer exists.');
    if (x !== '1') { if (l.status !== 'ok') await rest('DELETE', F); return done(de ? `✕ <@${u.id}> hat die Verknüpfung von <@${y}> mit **${md(l.gov_name)}** abgelehnt.` : `✕ <@${u.id}> declined linking <@${y}> with **${md(l.gov_name)}**.`); }
    try { await rest('PATCH', F, { status: 'ok', confirmed_by: u.id, updated_at: now() }, 'return=minimal'); } catch (e) { if (e.code === '23505') return done(de ? `**${md(l.gov_name)}** ist schon mit jemand anderem verknüpft.` : `**${md(l.gov_name)}** is already linked with someone else.`); throw e; }
    return done(de ? `✅ <@${y}> ist jetzt **${md(l.gov_name)}** (bestätigt von <@${u.id}>). \`/card\` zeigt die Karte.` : `✅ <@${y}> is now **${md(l.gov_name)}** (confirmed by <@${u.id}>). \`/card\` shows the card.`);
  }
  return json({ type: 6 });
}

// ---------- Website → Kanal ----------
async function postReport(req) {
  const tk = String(req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); if (!tk || !SB_KEY) return json({ error: 'Nicht angemeldet.' }, 401);
  const b = await req.json().catch(() => ({})), kd = +b.kingdom, mid = String(b.match_id || ''), text = String(b.text || ''); if (!(kd > 0) || !/^\d{5,25}$/.test(mid) || !text.trim()) return json({ error: 'Angaben fehlen.' }, 400);
  const who = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${tk}` } }); if (!who.ok) return json({ error: 'Bitte neu einloggen.' }, 401);
  let lead = false; try { lead = await rest('POST', 'rpc/rp_can_edit', { kd }, null, tk); } catch (e) { lead = false; } if (lead !== true) return json({ error: 'Nur Ark-Leader dieses Kingdoms.' }, 403);
  if (!TOKEN) return json({ error: 'Der Discord-Bot ist noch nicht eingerichtet (DISCORD_BOT_TOKEN fehlt in Vercel).' }, 501);
  const G = ((await rest('GET', `discord_guilds?kingdom=eq.${kd}&channel_id=not.is.null&select=guild_id,channel_id`)) || []); if (!G.length) return json({ error: 'Noch kein Discord-Kanal verbunden. Führ im gewünschten Kanal einmal /setup aus.' }, 404);
  const rp = ((await rest('GET', `aoo_replays?id=eq.${kd}_${mid}&select=id`)) || [])[0]; if (!rp) return json({ error: 'Dieses Replay ist nicht gespeichert.' }, 404);
  if (b.auto) { const old = ((await rest('GET', `discord_posts?kingdom=eq.${kd}&match_id=eq.${mid}&select=match_id`)) || [])[0]; if (old) return json({ ok: true, skipped: true }); }
  const content = text.replace(/https?:\/\/[^\s<>]+?\/[^\s<>?]*\?aoo_rp=/g, SITE + '/?aoo_rp=').slice(0, 1990), bad = []; let n = 0, last = null;
  for (const g of G) try { last = await dc('POST', `/channels/${g.channel_id}/messages`, { content, allowed_mentions: { parse: [] }, flags: 4 }); n++; } catch (e) { bad.push(e.status === 403 ? 'Dem Bot fehlt im Kanal das Recht „Nachrichten senden“.' : e.status === 404 ? 'Den Kanal gibt es nicht mehr. Führ /setup im neuen Kanal aus.' : e.message); }
  if (!n) return json({ error: bad[0] || 'Discord hat die Nachricht nicht angenommen.' }, 502);
  await rest('POST', 'discord_posts?on_conflict=kingdom,match_id', [{ kingdom: kd, match_id: mid, message_id: last && last.id, posted_at: now() }], 'resolution=merge-duplicates,return=minimal').catch(() => {}); return json({ ok: true });
}

// ---------- Einrichten im Browser ----------
const page = (t, b, status) => new Response(`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Discord-Bot · Wiz fan Club</title><style>body{background:#07090f;color:#e2e8f0;font:16px/1.6 system-ui;margin:0;padding:32px 18px}main{max-width:38rem;margin:auto}h1{color:#f5c542;font-size:24px}a.b{display:inline-block;background:#f5c542;color:#07090f;font-weight:700;text-decoration:none;border-radius:10px;padding:10px 18px;margin:8px 0}code{background:#161d2c;border-radius:6px;padding:2px 6px}li{margin:6px 0}</style><main><h1>${t}</h1>${b}</main></html>`, { status: status || 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
async function setup() {
  if (!TOKEN) return page('Es fehlt noch der Bot-Token', '<p>In Vercel unter <b>Settings → Environment Variables</b> den Eintrag <code>DISCORD_BOT_TOKEN</code> anlegen, danach einmal neu veröffentlichen (<b>Deployments → ⋯ → Redeploy</b>) und diese Seite neu laden.</p>', 503);
  if (!SB_KEY) return page('Es fehlt SUPABASE_SERVICE_ROLE_KEY', '<p>Der Eintrag fehlt in Vercel unter <b>Settings → Environment Variables</b>.</p>', 503);
  let a; try { APP = null; a = await app(); } catch (e) { return page('Discord nimmt den Token nicht an', '<p>Bitte im Discord Developer Portal unter <b>Bot → Reset Token</b> einen neuen Token holen und in Vercel eintragen. Danach neu veröffentlichen.</p>', 502); }
  try { await rest('GET', 'discord_guilds?select=guild_id&limit=1'); await rest('GET', 'discord_links?select=kingdom&limit=1'); await rest('GET', 'discord_posts?select=kingdom&limit=1'); } catch (e) { return page('Es fehlt noch das SQL', '<p>Bitte das SQL aus dem Chat einmal im Supabase SQL Editor ausführen und diese Seite neu laden.</p>', 503); }
  try { await dc('PUT', `/applications/${a.id}/commands`, COMMANDS); } catch (e) { return page('Die Befehle konnten nicht angemeldet werden', `<p>${String(e.message).replace(/[<&]/g, '')}</p>`, 502); }
  const url = SITE + '/api/discord'; if (a.interactions_endpoint_url !== url) try { APP = await dc('PATCH', '/applications/@me', { interactions_endpoint_url: url }); } catch (e) { return page('Discord erreicht die Website noch nicht', `<p>Die Datei <code>api/discord.js</code> und der Token müssen auf der Live-Seite sein (Branch <b>main</b>, Umgebung <b>Production</b>). Danach diese Seite neu laden.</p><p style="color:#94a3b8">${String(e.message).replace(/[<&]/g, '')}</p>`, 502); }
  const inv = `https://discord.com/oauth2/authorize?client_id=${a.id}&scope=bot+applications.commands&permissions=19456`;
  return page('✅ Der Bot ist bereit', `<p>Jetzt nur noch auf euren Server holen:</p><p><a class="b" href="${inv}">Bot einladen</a></p><ol><li>Im Kanal, in den die Match-Berichte sollen, <code>/setup kingdom:1079</code> eingeben. Bei <code>leader</code> kannst du die Rolle wählen, die Verknüpfungen bestätigt.</li><li>Jeder verknüpft sich einmal mit <code>/link</code>.</li><li><code>/card</code> zeigt die eigene Karte, <code>/card player:Name</code> die von jemand anderem.</li></ol>`);
}

// ---------- Antworten: Discord wartet höchstens 3 Sekunden ----------
// Dauert es länger als WAIT, kommt sofort „denkt nach …“, und die richtige Antwort wird nachgereicht (dafür sind 15 Minuten Zeit).
const WAIT = 1200, pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ctx = () => { try { const c = globalThis[Symbol.for('@vercel/request-context')]; return (c && c.get && c.get()) || {}; } catch (e) { return {}; } };   // wie waitUntil aus @vercel/functions
async function work(i, a) {
  try { if (i.type === 2) return await command(i, a); if (i.type === 4) return await complete(i); if (i.type === 3) return await button(i, a); return json({ type: 6 }); }
  catch (e) { console.error('discord', e); if (i.type === 4) return json({ type: 8, data: { choices: [] } }); const de = de_(i); return say(/relation|does not exist|schema cache/i.test(e.message || '') ? (de ? 'Für den Bot fehlt noch das SQL in Supabase.' : 'The SQL for the bot is still missing in Supabase.') : (de ? 'Das hat gerade nicht geklappt. Bitte gleich noch einmal versuchen.' : 'That did not work right now. Please try again in a moment.')); }
}
async function finish(i, a, res) {
  const o = await res.json(), d = { ...(o.data || {}) }, eph = d.flags === 64, H = `/webhooks/${a.id}/${i.token}`; delete d.flags; if (o.type === 6) return;
  const add = i.type === 3 && o.type === 4;   // Hinweis nur für den, der gedrückt hat; sonst die wartende Nachricht füllen
  for (let n = 0; ; n++) { try { return add ? await dc('POST', H, { ...d, flags: eph ? 64 : 0 }) : await dc('PATCH', H + '/messages/@original', d); } catch (e) { if (e.status !== 404 || n >= 5) throw e; await pause(300 + n * 300); } }   // 404: „denkt nach …“ ist bei Discord noch nicht angekommen
}
async function answer(i, a, t0) {
  const w = work(i, a); if (i.type === 4) return w; let tm; const q = await Promise.race([w, new Promise((ok) => { tm = setTimeout(() => ok(null), Math.max(0, WAIT - (Date.now() - t0))); })]); clearTimeout(tm); if (q) return q;
  const open = i.type === 2 && (i.data.name === 'card' || (i.data.name === 'link' && !canLead(i, null, a))), ack = i.type === 3 ? { type: 6 } : { type: 5, data: open ? {} : { flags: 64 } }, bad = (e) => console.error('discord nachreichen', e), c = ctx();
  if (typeof c.waitUntil === 'function') { c.waitUntil(w.then((r) => finish(i, a, r)).catch(bad)); return json(ack); }
  await dc('POST', `/interactions/${i.id}/${i.token}/callback`, ack); await w.then((r) => finish(i, a, r)).catch(bad); return new Response(null, { status: 202 });
}

async function GET(req) { try { const q = new URL(req.url, SITE).searchParams; if (q.has('setup')) return await setup(); return json({ ok: true, bot: !!TOKEN }); } catch (e) { return page('Das hat nicht geklappt', `<p>${String((e && e.message) || e).replace(/[<&]/g, '')}</p>`, 500); } }
async function POST(req) {
  if (new URL(req.url, SITE).searchParams.get('action') === 'post') { try { return await postReport(req); } catch (e) { return json({ error: /relation|does not exist|schema cache/i.test(e.message || '') ? 'Für Discord fehlt noch das SQL aus dem Chat.' : String((e && e.message) || e) }, 500); } }
  const t0 = Date.now(), raw = await req.text(); if (!TOKEN) return json({ error: 'DISCORD_BOT_TOKEN fehlt' }, 503); let a; try { a = await app(); } catch (e) { return json({ error: 'Discord' }, 502); }
  if (!verify(a.verify_key, req.headers.get('x-signature-ed25519'), req.headers.get('x-signature-timestamp'), raw)) return new Response('invalid request signature', { status: 401 });
  const i = JSON.parse(raw); if (i.type === 1) return json({ type: 1 });
  return answer(i, a, t0);
}

module.exports = { GET, POST };
