// Vercel Serverless Function: /api/uploader?action=...
// Verbindet die Desktop-App (Wiz fan Club App) mit einem Website-Account – ohne Service-Key in der App.
//
//  Website (eingeloggt, Header "Authorization: Bearer <Supabase-JWT>"):
//    POST newcode            -> { code, expires_at }       6-stelliger Code, 10 Minuten gueltig
//    GET  overview           -> { links, devices }         gebundene IDs + verbundene PCs
//    POST revoke  {id}       -> PC trennen
//    POST unlink  {governor_id}
//    GET  codestatus ?code=  -> {used}  (Ein-Klick: hat die App den Code benutzt?)
//    POST pilot_answer {id, allow}   -> Pilot-Anfrage fuer die eigene Profil-ID erlauben/ablehnen
//  App (Header "X-Device-Token: <token>"):
//    POST pair    {code, device_name} -> { token, user }   (ohne Token)
//    GET  me                          -> { user, links }
//    POST link    {governor_id, gov_name, kind}   kind: main (= ID im Website-Profil), alt (eigener Zweitaccount), pilot (fremder Account, den ich spiele)
//    POST unlink  {governor_id}
//    GET  stats   ?since=<unix>&pvp=1&pilot=0  -> Summen wie in My Data (fuers Overlay)
//    POST upload  {rows}              -> nur Kampfzeilen eigener, gebundener IDs
//    POST heat    {points}            -> feste Heatmap-Punkte (Tabelle rok_heat_points)
//    POST loot    {loot, barb}        -> Beute (rok_loot) + Barbaren-Tagessummen (rok_barb_daily, Marsch *, src app)
//    POST gather  {rows, days}        -> Gesammeltes: Sammel-Mails der letzten 7 Tage (rok_mails, Typ Rss) + ältere Tagessummen (rok_res_daily)
//    POST gather_sum {players, before} -> {days:[[Spieler, Tag, Art, Summe, Anzahl]]} Tagessummen für den einmaligen Abgleich in der App
//    GET  lead_me                     -> {ok} darf diese ID Leadership-Nachrichten senden? (Tabelle lead_access)
//    POST lead_send {text, sub, secs, test}  -> Nachricht mit Countdown an alle Apps (test = nur an mich)
//    GET  appsync                     -> Gear-Sets, Blaupausen, Kalender (von der Website, user_state.app_sync)
//    POST app_edit {kind, data}       -> Änderung aus der App (Gear bearbeiten / Gear-Scan) in rok_app_edits, Website übernimmt sie
//    POST mention {key, text, norm, x, y}  -> Name im Marker? Einmal (egal wie viele Apps ihn sehen) in Discord posten + Person markieren
//    GET  mention_me                  -> eigene Discord-Einstellung
//    POST mention_reg {on, discord_id, name} -> „Ich wurde erwähnt → Discord“ an/aus (nur Main-Name in normalen Buchstaben)
//
// Benoetigt in Vercel → Settings → Environment Variables: SUPABASE_SERVICE_ROLE_KEY (optional SUPABASE_URL)
// Für Discord-Erwähnungen zusätzlich: DISCORD_WEBHOOK_MENTION (Webhook-URL des gewünschten Kanals)

const crypto = require('crypto');

const SB_URL = (process.env.SUPABASE_URL || 'https://tqkhnicaiokyckiqwvpw.supabase.co').replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // ohne 0/O/1/I
const CODE_MIN = 10;
const MAX_ROWS = 500;

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const now = () => new Date().toISOString();

async function rest(method, path, body, prefer) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const txt = await r.text();
  let data = null; try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
  if (!r.ok) { const e = new Error((data && (data.message || data.hint)) || `Supabase ${r.status}`); e.status = r.status; throw e; }
  return data;
}

// ⚔️ Kill Points automatisch: letzter Scan (kp_base, kp_base_at) + KP aus allen hochgeladenen Kämpfen danach. Läuft höchstens alle 10 min pro Spieler.
async function liveKp(userId) {
  const lb = (await rest('GET', `leaderboard?user_id=eq.${userId}&select=kill_points,kp_base,kp_base_at,kp_auto_at,governor_id`))?.[0];
  if (!lb || !lb.governor_id) return;
  if (lb.kp_auto_at && Date.now() - Date.parse(lb.kp_auto_at) < 10 * 60e3) return;
  const nowIso = new Date().toISOString();
  if (lb.kp_base == null || !lb.kp_base_at) {   // erstes Mal: ab jetzt zählen, damit nichts doppelt kommt
    if (lb.kill_points == null) return;
    await rest('PATCH', `leaderboard?user_id=eq.${userId}`, { kp_base: lb.kill_points, kp_base_at: nowIso, kp_auto_at: nowIso }); return; }
  const add = +(await rest('POST', 'rpc/kp_since', { p_gov: +String(lb.governor_id).replace(/\D/g, ''), p_since: lb.kp_base_at })) || 0;
  await rest('PATCH', `leaderboard?user_id=eq.${userId}`, { kill_points: Math.round(+lb.kp_base + add), kp_auto_at: nowIso });
}

async function userFromJwt(req) {
  const h = req.headers.authorization || '';
  const jwt = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!jwt) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${jwt}` } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? u : null;
}

async function userFromDevice(req) {
  const tok = String(req.headers['x-device-token'] || '');
  if (tok.length < 20) return null;
  const rows = await rest('GET', `uploader_devices?token_hash=eq.${sha(tok)}&select=id,user_id`);
  const d = rows && rows[0];
  if (!d) return null;
  rest('PATCH', `uploader_devices?id=eq.${d.id}`, { last_seen: now() }).catch(() => {});
  return { id: d.user_id, device_id: d.id };
}

async function userName(uid) {
  try {
    const lb = await rest('GET', `leaderboard?user_id=eq.${uid}&select=username,governor_id&limit=1`);
    if (lb && lb[0]) return { name: lb[0].username || 'Spieler', profile_gov: lb[0].governor_id || null };
  } catch {}
  return { name: 'Spieler', profile_gov: null };
}

const LCOLS = 'id,governor_id,gov_name,kind,status,verified,created_at';
const isAdmin = async (uid) => {                               // gleiche Regel wie auf der Website: feature_access 'admin'
  try { const r = await rest('GET', `feature_access?user_id=eq.${uid}&feature=eq.admin&select=feature&limit=1`); return !!(r && r[0]); } catch { return false; }
};
// Freigabe „My Battles“ (Tabelle user_access, Admin-Seite „Freigaben“) – nur damit funktioniert die App
const canBattles = async (uid) => {   // Ergebnis 2 Minuten merken (die App fragt alle 15 s)
  const C = globalThis.__wfcAcc || (globalThis.__wfcAcc = new Map()), hit = C.get(uid);
  if (hit && Date.now() - hit.t < 120000) return hit.v;
  const v = await canBattles0(uid); if (C.size > 1000) C.clear(); C.set(uid, { t: Date.now(), v }); return v;
};
const canBattles0 = async (uid) => {
  if (await isAdmin(uid)) return true;
  try { const r = await rest('GET', `user_access?user_id=eq.${uid}&select=battles`); return !!(r && r[0] && r[0].battles); }
  catch (e) { return e && (e.status === 404 || /user_access|does not exist|schema cache/i.test(e.message || '')); }   // Tabelle fehlt noch → wie bisher
};
const NO_BATTLES = 'Für die App (My Battles) fehlt dir die Freigabe – frag den Admin.';
const links = (uid) => rest('GET', `governor_links?user_id=eq.${uid}&select=${LCOLS}&order=created_at`);
const okIds = async (uid) => new Map(((await links(uid)) || []).filter((x) => x.status === 'ok').map((x) => [String(x.governor_id), x.gov_name || String(x.governor_id)]));
const gidOf = (v) => { const s = String(v ?? '').replace(/\D/g, ''); return s && s.length <= 12 ? s : ''; };

async function doLink(u, body, res) {
      const g = gidOf(body.governor_id);
  if (!g) return res.status(400).json({ error: 'Ungültige Governor-ID.' });
  const kind = ['main', 'alt', 'pilot'].includes(body.kind) ? body.kind : 'alt';
  const prof = gidOf((await userName(u.id)).profile_gov);
  const owners = ((await rest('GET', `leaderboard?governor_id=eq.${g}&select=user_id,username`)) || []).filter((o) => o.user_id !== u.id);
  const ex = ((await rest('GET', `governor_links?governor_id=eq.${g}&select=user_id,kind`)) || []).filter((x) => x.user_id !== u.id && x.kind !== 'pilot');
  let status = 'ok', verified = false;
  if (kind === 'main') {
    if (!prof) return res.status(400).json({ error: 'In deinem Website-Profil ist noch keine Governor-ID eingetragen. Trag sie dort zuerst ein.' });
    if (prof !== g) return res.status(400).json({ error: `Diese ID stimmt nicht mit der Governor-ID in deinem Profil (${prof}) überein.` });
    verified = true;
  } else if (kind === 'alt') {
    if (owners.length) return res.status(409).json({ error: `Diese ID steht im Profil von ${owners[0].username || 'einem anderen Spieler'}. Wenn du den Account spielst, binde ihn als „Pilot“.` });
  } else {
    if (owners.length) status = 'pending';               // Besitzer ist auf der Website -> muss erlauben
  }
  if (kind !== 'pilot' && ex.length) return res.status(409).json({ error: 'Diese ID ist schon mit einem anderen Account verbunden.' });
  await rest('POST', 'governor_links?on_conflict=governor_id,user_id',
    { governor_id: +g, user_id: u.id, gov_name: String(body.gov_name || '').slice(0, 40) || null, kind, status, verified }, 'resolution=merge-duplicates');
  return res.json({ ok: true, status, links: await links(u.id) });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!SB_KEY) return res.status(500).json({ error: 'Server nicht konfiguriert: SUPABASE_SERVICE_ROLE_KEY fehlt in Vercel.' });
  const action = String(req.query?.action || '');
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  try {
    // ---------- Website ----------
    if (action === 'newcode' || action === 'overview' || action === 'revoke' || action === 'pilot_answer' || action === 'codestatus' || action === 'weblink' || (action === 'unlink' && !req.headers['x-device-token'])) {
      const u = await userFromJwt(req);
      if (!u) return res.status(401).json({ error: 'Nicht eingeloggt.' });

      if (action === 'newcode') {
        if (!(await canBattles(u.id))) return res.status(403).json({ error: NO_BATTLES });
        await rest('DELETE', `uploader_codes?user_id=eq.${u.id}&used=eq.false`);
        let code = '';
        for (let i = 0; i < 6; i++) code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
        const expires_at = new Date(Date.now() + CODE_MIN * 60000).toISOString();
        await rest('POST', 'uploader_codes', { code, user_id: u.id, expires_at });
        return res.json({ code, expires_at });
      }
      if (action === 'codestatus') {                          // wurde mein Code schon von der App benutzt?
        const code = String(req.query.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const r = await rest('GET', `uploader_codes?code=eq.${code}&user_id=eq.${u.id}&select=used`);
        return res.json({ used: !!(r && r[0] && r[0].used) });
      }
      const prof = gidOf((await userName(u.id)).profile_gov);
      const admin = await isAdmin(u.id);
      if (action === 'weblink') return doLink(u, body, res);   // Website: Account per ID binden (z. B. Pilot-Account, dessen Besitzer nicht auf der Website ist)
      if (action === 'overview') {
        let d = null;                                          // verbundene PCs sieht nur der Admin (alle, mit Besitzer)
        if (admin) {
          d = (await rest('GET', 'uploader_devices?select=id,user_id,device_name,created_at,last_seen&order=last_seen.desc.nullslast&limit=200')) || [];
          const uids = [...new Set(d.map((x) => x.user_id))];
          const lb = uids.length ? ((await rest('GET', `leaderboard?user_id=in.(${uids.join(',')})&select=user_id,username`)) || []) : [];
          const nm = new Map(lb.map((x) => [x.user_id, x.username]));
          d = d.map((x) => ({ id: x.id, device_name: x.device_name, created_at: x.created_at, last_seen: x.last_seen, owner: nm.get(x.user_id) || 'Spieler' }));
        }
        const l = await links(u.id);
        let pilots = [];                                       // wer pilotiert meine Profil-ID?
        if (prof) {
          pilots = (await rest('GET', `governor_links?governor_id=eq.${prof}&kind=eq.pilot&user_id=neq.${u.id}&select=id,user_id,status,created_at`)) || [];
          if (pilots.length) {
            const lb = (await rest('GET', `leaderboard?user_id=in.(${pilots.map((p) => p.user_id).join(',')})&select=user_id,username`)) || [];
            const nm = new Map(lb.map((x) => [x.user_id, x.username]));
            pilots = pilots.map((p) => ({ id: p.id, status: p.status, created_at: p.created_at, name: nm.get(p.user_id) || 'Spieler' }));
          }
        }
        return res.json({ links: l || [], devices: d, admin, pilots, profile_gov: prof || null });
      }
      if (action === 'pilot_answer') {
        if (!prof) return res.status(400).json({ error: 'In deinem Profil ist keine Governor-ID eingetragen.' });
        const id = parseInt(body.id, 10) || 0;
        const q = `governor_links?id=eq.${id}&governor_id=eq.${prof}&kind=eq.pilot`;
        const lk = ((await rest('GET', q + '&select=user_id')) || [])[0];
        if (body.allow) await rest('PATCH', q, { status: 'ok' }); else await rest('DELETE', q);
        // 🕹️ Kämpfe, die der Pilot schon vor der Freigabe hochgeladen hat: freigeben – oder bei Ablehnung löschen
        if (lk?.user_id) { const qb = `rok_battles?player_id=eq.${prof}&pilot_user=eq.${lk.user_id}&pilot_ok=eq.false`;
          try { if (body.allow) await rest('PATCH', qb, { pilot_ok: true }); else await rest('DELETE', qb); } catch { /* Spalte pilot_ok fehlt noch */ } }
        return res.json({ ok: true });
      }
      if (action === 'revoke') {
        if (!admin) return res.status(403).json({ error: 'Nur für Admins.' });
        await rest('DELETE', `uploader_devices?id=eq.${parseInt(body.id, 10) || 0}`);
        return res.json({ ok: true });
      }
      const g = gidOf(body.governor_id);
      await rest('DELETE', `governor_links?governor_id=eq.${g || 0}&user_id=eq.${u.id}`);
      return res.json({ ok: true });
    }

    // ---------- App: Koppeln ----------
    if (action === 'pair') {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Nur POST.' });
      const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) return res.status(400).json({ error: 'Code muss 6 Zeichen haben.' });
      const rows = await rest('GET', `uploader_codes?code=eq.${code}&select=user_id,expires_at,used`);
      const c = rows && rows[0];
      if (!c || c.used || new Date(c.expires_at) < new Date()) return res.status(400).json({ error: 'Code ungültig oder abgelaufen.' });
      await rest('PATCH', `uploader_codes?code=eq.${code}`, { used: true });
      const token = crypto.randomBytes(32).toString('base64url');
      const dn = String(body.device_name || 'PC').slice(0, 60);
      await rest('DELETE', `uploader_devices?user_id=eq.${c.user_id}&device_name=eq.${encodeURIComponent(dn)}`).catch(() => {});   // App neu heruntergeladen/verbunden → alter Eintrag desselben PCs fliegt raus
      await rest('POST', 'uploader_devices', { user_id: c.user_id, token_hash: sha(token), device_name: dn, last_seen: now() });
      return res.json({ token, user: await userName(c.user_id) });
    }

    // ---------- App: alles weitere nur mit Geraete-Token ----------
    const u = await userFromDevice(req);
    if (!u) return res.status(401).json({ error: 'App ist nicht (mehr) verbunden. Bitte neu koppeln.' });
    if (!(await canBattles(u.id))) return res.status(403).json({ error: NO_BATTLES });

    if (action === 'me') {
      const me = await userName(u.id);
      return res.json({ user: { ...me, profile_gov: gidOf(me.profile_gov) || null }, links: (await links(u.id)) || [] });
    }
    if (action === 'link') return doLink(u, body, res);
    if (action === 'unlink') {
      const g = gidOf(body.governor_id);
      await rest('DELETE', `governor_links?governor_id=eq.${g || 0}&user_id=eq.${u.id}`);
      return res.json({ ok: true, links: await links(u.id) });
    }
    if (action === 'stats') {                                   // Overlay: gleiche Summen wie My Data
      const okl = ((await links(u.id)) || []).filter((x) => x.status === 'ok');
      const only = String(req.query.only || '').replace(/\D/g, '');
      const ids = only ? (okl.some((x) => String(x.governor_id) === only) ? [only] : [])        // ein bestimmter (z. B. gerade pilotierter) Account
                       : okl.filter((x) => x.kind !== 'pilot' || req.query.pilot === '1').map((x) => String(x.governor_id));
      if (!ids.length) return res.json({ ok: true, empty: true });
      const since = new Date((+req.query.since || 0) * 1000).toISOString();
      // Entlastung: gleiche Anfrage höchstens alle 60 s wirklich rechnen (die App fragt alle 15 s) – sonst Antwort aus dem Zwischenspeicher
      const SC = globalThis.__wfcStats || (globalThis.__wfcStats = new Map()), ck = [u.id, ids.join(','), since.slice(0, 16), req.query.pvp].join('|'), hit = SC.get(ck);
      if (hit && Date.now() - hit.t < 60000) return res.json({ ok: true, stats: hit.d, cached: true });
      if (SC.size > 500) SC.clear();
      const r = await fetch(`${SB_URL}/rest/v1/rpc/app_stats`, { method: 'POST',
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_ids: ids, p_since: since, p_pvp: req.query.pvp !== '0' }) });
      const d = await r.json().catch(() => null);
      if (!r.ok) return res.status(400).json({ error: (d && d.message) || 'SQL-Funktion app_stats fehlt – SQL aus dem Chat ausführen.' });
      SC.set(ck, { t: Date.now(), d });
      return res.json({ ok: true, stats: d });
    }
    if (action === 'upload') {
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, MAX_ROWS) : [];
      if (!rows.length) return res.json({ ok: true, saved: 0 });
      // bestätigte Bindungen + offene Pilot-Anfragen: Pilot-Kämpfe werden schon gespeichert, zählen aber erst nach der Freigabe (pilot_ok)
      const LK = (await links(u.id)) || [];
      const mine = new Map(LK.filter((x) => x.status === 'ok' || x.kind === 'pilot').map((x) => [String(x.governor_id), x.gov_name || String(x.governor_id)]));
      const pend = new Set(LK.filter((x) => x.kind === 'pilot' && x.status !== 'ok').map((x) => String(x.governor_id)));
      // vorerst: ALLE IDs speichern, egal wer spielt / ob verknüpft (nur nach ID). Zurück auf „nur eigene“: OPEN_UPLOAD = false
      const OPEN_UPLOAD = true;
      const ok = rows.filter((r) => r && r.mail_id && r.opponent_id != null && +r.player_id > 0 && (OPEN_UPLOAD || mine.has(String(r.player_id))))
        .map((r) => ({ ...r, account: mine.get(String(r.player_id)) || String(r.account || r.self_name || r.player_id).slice(0, 60) }));
      // 🕹️ Pilot: Kämpfe eines als „pilot“ gebundenen Accounts bekommen den Piloten (Profil-ID + Name) dazu.
      // Die Kämpfe zählen beim gesteuerten Account (player_id); pilot_gov zeigt, wer gesteuert hat.
      // 12/2026: Die App ist an deinen Main gebunden → JEDER andere Account, der an diesem PC gespielt wird, gilt automatisch als gepilotet
      // (kein „Ich pilotiere ihn“ mehr nötig). Nicht als Pilot zählen: dein Profil-Main + alles, was du als Main/Zweitaccount gebunden hast.
      let me = null; try { me = ((await rest('GET', `leaderboard?user_id=eq.${u.id}&select=username,governor_id`)) || [])[0] || null; } catch { me = null; }
      const pGov = me ? gidOf(me.governor_id) : null, pName = me ? String(me.username || '').slice(0, 40) : null;
      const own = new Set(LK.filter((x) => x.kind !== 'pilot').map((x) => String(x.governor_id))); if (pGov) own.add(String(pGov));
      const isP = (r) => own.size > 0 && !own.has(String(r.player_id));   // ohne eigenen Main nichts als Pilot markieren
      const rowsP = ok.map((r) => isP(r) ? { ...r, pilot_gov: pGov ? +pGov : null, pilot_name: pName, pilot_user: u.id, pilot_ok: true } : r);
      // ignore-duplicates: hat dein PC-Uploader den Kampf schon gespeichert, bleibt seine Zeile unveraendert (kein Doppelt, kein Ueberschreiben)
      // fehlt in Supabase eine neue Spalte (SQL noch nicht ausgeführt), wird sie weggelassen statt dass der Upload scheitert
      const put = async (arr) => { let cur = arr; for (let i = 0; i < 6; i++) { try { await rest('POST', 'rok_battles?on_conflict=mail_id,opponent_id', cur, 'resolution=ignore-duplicates,return=minimal'); return; }
        catch (e) { const m = /'([a-z0-9_]+)' column/.exec(e.message || ''); if (!m || i === 5) throw e; const col = m[1]; cur = cur.map((x) => { const y = { ...x }; delete y[col]; return y; }); } } };
      // PostgREST verlangt bei einem Sammel-Insert in jeder Zeile dieselben Spalten („All object keys must match“ → 400).
      // Pilot-Zeilen haben 4 Spalten mehr, ältere Uploader weniger → nach Spalten-Satz getrennt speichern.
      if (rowsP.length) { const G = new Map(); rowsP.forEach((r) => { const k = Object.keys(r).sort().join(','); (G.get(k) || G.set(k, []).get(k)).push(r); }); for (const arr of G.values()) await put(arr); }
      // schon vorhandene Zeilen (z. B. vom Uploader des Besitzers) nachträglich als gepilotet markieren
      const byAcc = new Map(); rowsP.filter((r) => r.pilot_user).forEach((r) => { const k = String(r.player_id); if (!byAcc.has(k)) byAcc.set(k, new Set()); byAcc.get(k).add(String(r.mail_id)); });
      for (const [pid, ms] of byAcc) { const ids = [...ms].filter((m) => /^[\w-]+$/.test(m));
        for (let i = 0; i < ids.length; i += 150) await rest('PATCH', `rok_battles?player_id=eq.${+pid}&mail_id=in.(${ids.slice(i, i + 150).join(',')})&pilot_user=is.null`, { pilot_gov: pGov ? +pGov : null, pilot_name: pName, pilot_user: u.id, pilot_ok: true }).catch(() => {}); }
      const ok2 = rowsP;
      if (ok2.some((r) => r.is_pvp)) await liveKp(u.id).catch(() => {});   // Kill Points im Leaderboard automatisch mitziehen (höchstens alle 10 min)
      return res.json({ ok: true, saved: ok2.length, piloted: ok2.filter((r) => r.pilot_user).length, skipped: rows.length - ok2.length });
    }
    if (action === 'heat') {                                    // 🗺️ feste Heatmap-Punkte (rok_heat_points) – gleiches Format wie Uploader v34, wird nie aufgeräumt
      const pts = Array.isArray(body.points) ? body.points.slice(0, 1000) : [];
      const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(+v)) ? null : +v;
      const int = (v, lo, hi) => { const n = num(v); return n == null ? null : Math.max(lo, Math.min(hi, Math.round(n))); };
      const ok = pts.filter((p) => p && +p.player_id > 0 && p.mail_id && p.t && !Number.isNaN(Date.parse(p.t)) && num(p.x) != null && num(p.y) != null).map((p) => ({
        mail_id: String(p.mail_id).slice(0, 40), opp: String(p.opp ?? '').slice(0, 40), player_id: +p.player_id, t: String(p.t).slice(0, 30),
        server_id: int(p.server_id, 0, 2e9), map_role: p.map_role ? String(p.map_role).slice(0, 16) : null,
        x: num(p.x), y: num(p.y), cx: num(p.cx), cy: num(p.cy), kind: int(p.kind, 0, 2e9) || 0, lv: int(p.lv, 0, 32767), grp: int(p.grp, 0, 32767), pvp: !!p.pvp,
      }));
      // ignore-duplicates: ein Punkt, der schon da ist, bleibt wie er ist (mehrfach senden schadet nicht)
      if (ok.length) await rest('POST', 'rok_heat_points?on_conflict=mail_id,opp', ok, 'resolution=ignore-duplicates,return=minimal');
      return res.json({ ok: true, saved: ok.length, skipped: pts.length - ok.length });
    }
    if (action === 'loot') {                                    // 🎁 Beute aus der App – wie Uploader v34: rok_loot + Barbaren-Tagessummen (rok_barb_daily, Marsch „*“, src „app“)
      const LK = (await links(u.id)) || [];
      const mine = new Map(LK.filter((x) => x.status === 'ok' || x.kind === 'pilot').map((x) => [String(x.governor_id), x.gov_name || String(x.governor_id)]));
      const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(+v)) ? null : +v;
      const int = (v) => { const n = num(v); return n == null ? null : Math.round(n); };
      // wie bei den Kämpfen: Beute von JEDEM Account speichern, der an diesem PC gespielt wird (auch gepilotete, z. B. Saif / Dane)
      let L = (Array.isArray(body.loot) ? body.loot.slice(0, 2000) : []).filter((r) => r && r.mail_id && r.idx != null && +r.player_id > 0).map((r) => ({
        account: String(mine.get(String(r.player_id)) || r.account || r.player_id).slice(0, 60), mail_id: String(r.mail_id).slice(0, 40), idx: String(r.idx).slice(0, 40), player_id: +r.player_id,
        got_at: r.got_at && !Number.isNaN(Date.parse(r.got_at)) ? String(r.got_at).slice(0, 30) : null, source: r.source ? String(r.source).slice(0, 20) : null,
        event_name: r.event_name ? String(r.event_name).slice(0, 60) : null, item_type: int(r.item_type), item_id: int(r.item_id), amount: int(r.amount) || 0,
        npc_btype: int(r.npc_btype), npc_level: int(r.npc_level),
      }));
      // Liegt dieselbe Mail in zwei Spiel-Ordnern, schickt die App sie zweimal mit → Postgres lehnt dann das ganze Paket ab
      // („ON CONFLICT DO UPDATE command cannot affect row a second time“) und die App hängt in einer Endlosschleife. Darum hier: jede Zeile nur einmal.
      const once = (arr, key) => [...new Map(arr.map((r) => [key(r), r])).values()];
      L = once(L, (r) => r.account + '|' + r.mail_id + '|' + r.idx);
      // Mail schon da (z. B. vom Python-Uploader mit anderem Account-Namen)? Dann nicht noch einmal speichern -> nichts doppelt
      const mids = [...new Set(L.map((r) => r.mail_id))].filter((m) => /^[\w-]+$/.test(m));
      for (let i = 0; i < mids.length; i += 150) {
        const have = [];   // seitenweise: Supabase gibt höchstens 1.000 Zeilen auf einmal zurück
        for (let o = 0; o < 20000; o += 1000) { const h = (await rest('GET', `rok_loot?select=mail_id,account&mail_id=in.(${mids.slice(i, i + 150).join(',')})&order=mail_id,account,idx&limit=1000&offset=${o}`)) || []; have.push(...h); if (h.length < 1000) break; }
        const mineKeys = new Set(L.map((r) => r.mail_id + '|' + r.account));
        const other = new Set(have.filter((h) => !mineKeys.has(h.mail_id + '|' + h.account)).map((h) => h.mail_id));
        if (other.size) L = L.filter((r) => !other.has(r.mail_id));
      }
      const day = /^\d{4}-\d{2}-\d{2}$/;
      let B = (Array.isArray(body.barb) ? body.barb.slice(0, 1000) : []).filter((r) => r && +r.player_id > 0 && day.test(String(r.day)) && r.loot && typeof r.loot === 'object').map((r) => {
        const loot = {}; for (const [k, v] of Object.entries(r.loot).slice(0, 300)) if (/^-?\d+_-?\d+$/.test(k) && Array.isArray(v)) loot[k] = v.slice(0, 4).map((x) => int(x) || 0);
        return { player_id: +r.player_id, day: String(r.day), march: '*', src: 'app', account: null, hero1: null, hero2: null, n: 0, chains: [], wounded: 0, severe: 0, dead: 0, loot, updated_at: new Date().toISOString() };
      });
      B = once(B, (r) => r.player_id + '|' + r.day);
      // Tag hat schon eine Beute-Summe vom Python-Uploader (src „up“)? Dann gilt die – App-Zeile nicht speichern
      if (B.length) {
        const pids = [...new Set(B.map((r) => r.player_id))], days = [...new Set(B.map((r) => r.day))];
        const up = (await rest('GET', `rok_barb_daily?select=player_id,day&march=eq.*&src=eq.up&loot=not.is.null&player_id=in.(${pids.join(',')})&day=in.(${days.join(',')})`)) || [];
        const hasUp = new Set(up.map((x) => x.player_id + '|' + x.day));
        B = B.filter((r) => !hasUp.has(r.player_id + '|' + r.day));
      }
      let err = null;   // ein Fehler bei der Beute darf die Barbaren-Summen nicht mit blockieren (und umgekehrt)
      if (L.length) { try { await rest('POST', 'rok_loot?on_conflict=account,mail_id,idx', L, 'resolution=merge-duplicates,return=minimal'); } catch (e) { err = e; } }
      if (B.length) { try { await rest('POST', 'rok_barb_daily?on_conflict=player_id,day,march,src', B, 'resolution=merge-duplicates,return=minimal'); } catch (e) { err = err || e; } }
      if (err) throw err;
      return res.json({ ok: true, loot: L.length, barb_days: B.length });
    }
    if (action === 'gather') {                                  // 🌾 Gesammeltes aus der App (Edelsteine, Nahrung, Holz, Stein, Gold)
      const LK = (await links(u.id)) || [], DAY = 864e5, t0 = Date.now(), iso = (ms) => new Date(ms).toISOString();
      const mine = new Map(LK.filter((x) => x.status === 'ok' || x.kind === 'pilot').map((x) => [String(x.governor_id), x.gov_name || String(x.governor_id)]));
      const int = (v, hi) => (Number.isFinite(+v) ? Math.max(0, Math.min(hi, Math.round(+v))) : 0), pidOk = (v) => Number.isInteger(+v) && +v > 0 && +v < 1e12, typOk = (v) => [1, 2, 3, 4, 5].includes(+v);
      // Mails ab 7 Tagen fasst die Datenbank zu Tagessummen zusammen (rok_res_rollup) – hier nur jüngere annehmen, sonst zählt etwas doppelt
      let G = (Array.isArray(body.rows) ? body.rows.slice(0, 1000) : []).filter((r) => r && /^\d{5,40}$/.test(String(r.mail_id)) && pidOk(r.player_id) && typOk(r.type) && +r.val > 0 && +r.t * 1000 > t0 - 7 * DAY + 6e5 && +r.t * 1000 < t0 + 36e5);
      const maxDay = iso(t0 - 9 * DAY).slice(0, 10);   // Tagessummen nur für Tage, die sicher schon zusammengefasst sind
      let D = (Array.isArray(body.days) ? body.days.slice(0, 1000) : []).filter((r) => r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.day)) && !Number.isNaN(Date.parse(r.day)) && r.day <= maxDay && pidOk(r.player_id) && typOk(r.type) && +r.total > 0);
      // Lädt der PC-Uploader (Python) die Mails dieses Accounts schon hoch? Dann hier nichts speichern – die App versucht es später wieder
      const skip = [];
      for (const pid of [...new Set([...G, ...D].map((r) => +r.player_id))].slice(0, 40)) {
        const h = (await rest('GET', `rok_mails?select=mail_id&player_id=eq.${pid}&box=neq.App&uploaded_at=gte.${iso(t0 - 2 * DAY)}&limit=1`)) || [];
        if (h.length) skip.push(String(pid));
      }
      G = G.filter((r) => !skip.includes(String(+r.player_id))); D = D.filter((r) => !skip.includes(String(+r.player_id)));
      const seen = new Set(), ids = [...new Set(G.map((r) => String(r.mail_id)))];
      for (let i = 0; i < ids.length; i += 150) ((await rest('GET', `rok_mails?select=mail_id&mail_type=eq.Rss&mail_id=in.(${ids.slice(i, i + 150).join(',')})&limit=1000`)) || []).forEach((x) => seen.add(String(x.mail_id)));
      const rows = G.filter((r) => !seen.has(String(r.mail_id)) && seen.add(String(r.mail_id))).map((r) => ({ account: String(mine.get(String(+r.player_id)) || +r.player_id).slice(0, 60), mail_id: String(r.mail_id), player_id: +r.player_id,
        mail_type: 'Rss', box: 'App', sender: 'app', sent_at: iso(+r.t * 1000), content: { content: { ResType: +r.type, ResValue: int(r.val, 1e10), talentAdd: int(r.talent, 1e10), ResCollectCrystal: int(r.crystal, 1e10), Level: int(r.lvl, 99) } } }));
      if (rows.length) await rest('POST', 'rok_mails?on_conflict=account,mail_id', rows, 'resolution=ignore-duplicates,return=minimal');
      const dk = new Set(), days = D.filter((r) => { const k = +r.player_id + '|' + r.day + '|' + +r.type; return !dk.has(k) && dk.add(k); })
        .map((r) => ({ player_id: +r.player_id, account: String(mine.get(String(+r.player_id)) || +r.player_id).slice(0, 60), day: r.day, res_type: +r.type, total: int(r.total, 1e13), cnt: Math.max(1, int(r.cnt, 1e5)), talent: 0, crystal: 0 }));
      if (days.length) await rest('POST', 'rok_res_daily?on_conflict=player_id,day,res_type', days, 'resolution=ignore-duplicates,return=minimal');   // Tag schon da → bleibt, wie er ist
      return res.json({ ok: true, rows: rows.length, days: days.length, skip });
    }
    // 🌾 Tagessummen „Gesammelt“ zurück an die App: v1.9.5 gleicht damit einmalig ihre alten, zu hohen Summen ab (nur Summen, keine Namen)
    if (action === 'gather_sum') {
      const P = [...new Set((Array.isArray(body.players) ? body.players : []).map(Number).filter((v) => Number.isInteger(v) && v > 0 && v < 1e12))].slice(0, 60);
      const before = /^\d{4}-\d{2}-\d{2}$/.test(String(body.before)) ? String(body.before) : new Date(Date.now() - 9 * 864e5).toISOString().slice(0, 10), days = [];
      if (P.length) for (let f = 0; f < 60000; f += 1000) {
        const L = (await rest('GET', `rok_res_daily?select=player_id,day,res_type,total,cnt&player_id=in.(${P.join(',')})&day=lt.${before}&order=player_id,day,res_type&limit=1000&offset=${f}`)) || [];
        L.forEach((r) => days.push([r.player_id, r.day, r.res_type, r.total, r.cnt])); if (L.length < 1000) break;
      }
      return res.json({ ok: true, days });
    }
    // ---------- 📣 Discord: Name im Marker ----------
    const plain = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i').replace(/ʀ/g, 'r').replace(/ø/g, 'o').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
    if (action === 'mention_me') {
      const r = ((await rest('GET', `discord_names?user_id=eq.${u.id}&select=name,discord_id,on_off`)) || [])[0] || null;
      return res.json({ ok: true, reg: r });
    }
    if (action === 'mention_reg') {
      const name = plain(body.name).slice(0, 30), did = String(body.discord_id || '').replace(/\D/g, '').slice(0, 25);
      if (body.on && (name.length < 3 || did.length < 15)) return res.status(400).json({ error: 'Name (mind. 3 Buchstaben) und Discord-ID (Zahl) nötig.' });
      await rest('POST', 'discord_names?on_conflict=user_id', [{ user_id: u.id, name, discord_id: did || null, on_off: !!body.on, updated_at: now() }], 'resolution=merge-duplicates,return=minimal');
      return res.json({ ok: true });
    }
    if (action === 'mention') {
      const key = String(body.key || '').replace(/[^\w.|:-]/g, '').slice(0, 120);
      const norm = String(body.norm || plain(body.text)).replace(/[^a-z0-9]/g, '').slice(0, 300);
      if (!key || !norm) return res.json({ ok: true, hit: 0 });
      // Namen aller, die „Ich wurde erwähnt → Discord“ an haben (kurz zwischengespeichert)
      const NC = globalThis.__wfcNames || (globalThis.__wfcNames = { t: 0, d: [] });
      if (Date.now() - NC.t > 120000) { NC.d = (await rest('GET', 'discord_names?on_off=eq.true&select=name,discord_id')) || []; NC.t = Date.now(); }
      const hits = NC.d.filter((x) => x.name && x.name.length >= 3 && x.discord_id && norm.includes(x.name));
      if (!hits.length) return res.json({ ok: true, hit: 0 });
      // nur EINMAL posten, egal wie viele Apps denselben Marker sehen: Schlüssel = Marker (Ort + Text + 5-Min.-Fenster)
      const ins = await rest('POST', 'discord_mentions?on_conflict=key', [{ key, names: hits.map((h) => h.name).join(','), at: now() }], 'resolution=ignore-duplicates,return=representation');
      if (!Array.isArray(ins) || !ins.length) return res.json({ ok: true, hit: hits.length, dup: true });
      const hook = process.env.DISCORD_WEBHOOK_MENTION || '';
      if (!hook) return res.json({ ok: true, hit: hits.length, nohook: true });
      const txt = String(body.text || '').replace(/[@`]/g, '').slice(0, 150);
      const xy = Number.isFinite(+body.x) && Number.isFinite(+body.y) ? ` · X ${Math.round(+body.x)} Y ${Math.round(+body.y)}` : '';
      const ids = [...new Set(hits.map((h) => String(h.discord_id)))];
      await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: `📣 ${ids.map((i) => `<@${i}>`).join(' ')} – du wurdest im Marker erwähnt: „${txt}“${xy}`, allowed_mentions: { users: ids } }) }).catch(() => {});
      return res.json({ ok: true, hit: hits.length, posted: true });
    }
    // ---------- 📢 Leadership (nur freigegebene Governor-IDs aus public.lead_access) ----------
    const leadIds = async () => {
      const mine = new Set(((await links(u.id)) || []).filter((x) => x.status === 'ok' && x.kind !== 'pilot').map((x) => String(x.governor_id)));
      const prof = gidOf((await userName(u.id)).profile_gov); if (prof) mine.add(prof);
      if (!mine.size) return [];
      const rows = (await rest('GET', `lead_access?governor_id=in.(${[...mine].map((g) => +g).join(',')})&select=governor_id,kingdom`)) || [];
      return rows;
    };
    if (action === 'lead_me') {
      try { const r = await leadIds(); return res.json({ ok: r.length > 0, ids: r.map((x) => String(x.governor_id)) }); }
      catch (e) { return res.json({ ok: false, missing: true }); }       // Tabelle noch nicht angelegt
    }
    if (action === 'lead_send') {
      const r = await leadIds();
      if (!r.length) return res.status(403).json({ error: 'Deine ID ist nicht für Leadership freigegeben.' });
      const text = String(body.text || '').replace(/[<>]/g, '').trim().slice(0, 80);
      if (!text) return res.status(400).json({ error: 'Kein Text.' });
      const secs = Math.max(0, Math.min(6 * 3600, Math.round(+body.secs || 0)));
      const row = { title: text, body: String(body.sub || '').replace(/[<>]/g, '').slice(0, 120) || null,
        ends_at: secs ? new Date(Date.now() + secs * 1000).toISOString() : null, kingdom: r[0].kingdom || null,
        sender_gov: +r[0].governor_id, target_gov: body.test ? +r[0].governor_id : null };
      await rest('POST', 'leader_msgs', [row], 'return=minimal');
      return res.json({ ok: true });
    }
    // ---------- 🛡 Gear, Blaupausen, Kalender von der Website (Kurzfassung aus user_state, Key app_sync) ----------
    if (action === 'appsync') {
      const st = ((await rest('GET', `user_state?user_id=eq.${u.id}&select=data`)) || [])[0];
      const d = st && st.data ? st.data : {};
      let v = d.app_sync || null;
      if (typeof v === 'string') { try { v = JSON.parse(v); } catch { v = null; } }
      let k = d.kvk_app || null;
      if (typeof k === 'string') { try { k = JSON.parse(k); } catch { k = null; } }
      return res.json({ ok: true, sync: v, kvk: k });
    }
    // ---------- 📸 Scans aus der App (nur Zahlen, keine Bilder) ----------
    if (action === 'scan_put') {
      const gid = gidOf(body.governor_id);
      const d = body.data && typeof body.data === 'object' ? body.data : null;
      if (!d) return res.status(400).json({ error: 'Keine Scan-Daten.' });
      const txt = JSON.stringify(d);
      if (txt.length > 60000) return res.status(400).json({ error: 'Scan zu groß.' });
      const row = (await rest('POST', 'rok_scans', { user_id: u.id, governor_id: gid || null, data: d }, 'return=representation')) || [];
      return res.json({ ok: true, id: row[0] && row[0].id, at: row[0] && row[0].created_at });
    }
    // ---------- 🛡 v1.8.8: Änderungen aus der App (Gear bearbeiten / Gear-Scan) – Website übernimmt sie (neuere Änderung gewinnt) ----------
    if (action === 'app_edit') {
      const kind = String(body.kind || '');
      if (!['gear', 'gear_scan', 'kvk'].includes(kind)) return res.status(400).json({ error: 'Unbekannte Änderung.' });
      const d = body.data && typeof body.data === 'object' ? body.data : null;
      if (!d || JSON.stringify(d).length > 20000) return res.status(400).json({ error: 'Änderung fehlt oder ist zu groß.' });
      try {
        const row = (await rest('POST', 'rok_app_edits', { user_id: u.id, kind, data: d }, 'return=representation')) || [];
        return res.json({ ok: true, id: row[0] && row[0].id });
      } catch (e) {
        return res.status(500).json({ error: /rok_app_edits|42P01|does not exist|schema cache/i.test(e.message || '') ? 'Tabelle rok_app_edits fehlt – bitte das SQL aus v1.8.8 ausführen.' : e.message });
      }
    }
    if (action === 'scan_get') {
      const gid = gidOf(body.governor_id);
      const rows = (await rest('GET', `rok_scans?user_id=eq.${u.id}${gid ? `&governor_id=eq.${gid}` : ''}&select=id,governor_id,data,created_at&order=created_at.desc&limit=60`)) || [];
      return res.json({ ok: true, rows });
    }
    // ---------- 🏛 AoO-Replays: welche Match-Ordner (save\\abrecords) sind schon auf der Website? ----------
    if (action === 'aoo_have') {
      const ids = (Array.isArray(body.ids) ? body.ids : []).map((x) => String(x)).filter((x) => /^\d{6,24}$/.test(x)).slice(0, 200);
      if (!ids.length) return res.json({ ok: true, have: {} });
      const rows = (await rest('GET', `aoo_matches?select=id,kingdom,title,folder:data->>folder&data->>folder=in.(${ids.join(',')})`)) || [];
      const have = {};
      for (const r of rows) if (r.folder && !have[r.folder]) have[r.folder] = { id: r.id, kingdom: r.kingdom, title: r.title };
      return res.json({ ok: true, have });
    }
    return res.status(400).json({ error: 'Unbekannte Aktion.' });
  } catch (e) {
    return res.status(e.status && e.status < 500 ? 400 : 500).json({ error: e.message || 'Serverfehler' });
  }
};
