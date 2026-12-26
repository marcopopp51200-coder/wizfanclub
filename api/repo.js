// Vercel Serverless Function: /api/repo
// Damit Website und App nicht mehr direkt bei GitHub nachfragen – so darf das Repository privat sein.
//
//   GET /api/repo?icons=gear            -> [{ "name": "…" }, …]   Dateinamen in icons/<Ordner>/ (gleiche Form wie bei GitHub)
//   GET /api/repo?app=main | test       -> leitet zur neuesten WizFanClubApp.exe weiter
//
// Die Bilderlisten kommen aus den mitgelieferten Ordnern (vercel.json → includeFiles) und brauchen keinen Schlüssel.
// Für den App-Download aus einem PRIVATEN Repository: Vercel → Settings → Environment Variables → GITHUB_TOKEN
// (fine-grained Token, nur dieses Repository, nur „Contents: Read-only“). Solange das Repository öffentlich ist, geht es auch ohne.

const fs = require('fs');
const path = require('path');

const REPO = `${process.env.VERCEL_GIT_REPO_OWNER || 'marcopopp51200-coder'}/${process.env.VERCEL_GIT_REPO_SLUG || 'wizfanclub'}`;   // Vercel kennt den aktuellen Namen – Umbenennen macht nichts kaputt
const DIRS = ['gear', 'frames', 'avatar', 'city skins'];   // nur diese Ordner werden aufgelistet
const EXE = 'WizFanClubApp.exe';
const TOKEN = (process.env.GITHUB_TOKEN || '').trim();
const BRANCH = process.env.VERCEL_GIT_COMMIT_REF || 'main';

const gh = (url, accept, extra) => fetch(url, {
  headers: { Accept: accept, 'User-Agent': 'WizFanClub', 'X-GitHub-Api-Version': '2022-11-28', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) }, ...extra,
});

async function icons(dir) {
  try {   // 1. aus den mitgelieferten Dateien
    const A = fs.readdirSync(path.join(process.cwd(), 'icons', dir), { withFileTypes: true }).filter((f) => f.isFile()).map((f) => ({ name: f.name }));
    return A;
  } catch { if (fs.existsSync(path.join(process.cwd(), 'icons', 'gear'))) return []; /* Bilder sind dabei, diesen Ordner gibt es nur nicht */ }
  const r = await gh(`https://api.github.com/repos/${REPO}/contents/icons/${encodeURIComponent(dir)}?ref=${encodeURIComponent(BRANCH)}`, 'application/vnd.github+json');   // 2. über GitHub
  if (r.status === 404) return [];   // Ordner gibt es (noch) nicht
  if (!r.ok) throw new Error('github ' + r.status);
  const d = await r.json();
  return (Array.isArray(d) ? d : []).filter((x) => x && x.type === 'file').map((x) => ({ name: String(x.name) }));
}

async function exe(tag) {   // Adresse der Datei oder null
  if (TOKEN) {
    try {
      const r = await gh(`https://api.github.com/repos/${REPO}/releases/tags/${tag}`, 'application/vnd.github+json');
      const a = r.ok ? ((await r.json()).assets || []).find((x) => x.name === EXE) : null;
      if (a) {
        const d = await gh(`https://api.github.com/repos/${REPO}/releases/assets/${Number(a.id)}`, 'application/octet-stream', { redirect: 'manual' });
        const to = d.headers.get('location');
        if (to && to.startsWith('https://')) return to;   // fertige Adresse, nur wenige Minuten gültig, ohne den Schlüssel
      }
    } catch { /* weiter mit dem öffentlichen Weg */ }
  }
  const pub = `https://github.com/${REPO}/releases/download/${tag}/${EXE}`;
  const h = await fetch(pub, { method: 'HEAD', redirect: 'manual' });
  return h.status >= 200 && h.status < 400 ? pub : null;
}

module.exports = async (req, res) => {
  const q = req.query || {};
  try {
    if (q.icons !== undefined) {
      const dir = String(q.icons);
      if (!DIRS.includes(dir)) { res.status(400).json({ error: 'bad folder' }); return; }
      const A = await icons(dir);
      res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
      res.status(200).json(A); return;
    }
    if (q.app === 'main' || q.app === 'test') {
      const to = await exe('app-' + q.app);
      res.setHeader('Cache-Control', 'no-store');
      if (to) { res.setHeader('Location', to); res.status(302).end(); return; }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(503).send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Wiz fan Club App</title><body style="font:16px system-ui;background:#07090f;color:#e2e8f0;display:grid;place-items:center;min-height:90vh;text-align:center;padding:20px"><div><h1 style="font-size:20px">Download gerade nicht verfügbar</h1><p>Bitte sag dem Admin Bescheid (GITHUB_TOKEN in Vercel fehlt oder ist abgelaufen).</p><p style="color:#94a3b8">The download is not available right now. Please tell the admin.</p><p><a href="/" style="color:#f5c542">Zur Website</a></p></div>');
      return;
    }
    res.status(400).json({ error: 'icons=… oder app=main|test' });
  } catch (e) {
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};
