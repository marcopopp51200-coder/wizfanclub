// Vercel Serverless Function: GET /api/aooplan?id=<Google-Slides-ID>
// Holt den reinen Text eines öffentlich freigegebenen Google-Slides-Plans (Export als .txt),
// damit die AOO-Seite „Namen eingeben → meine Aufgaben“ auswerten kann.
// Der Browser darf Google direkt nicht abfragen (CORS) – deshalb läuft der Abruf hier über den Server.

const ID_RE = /^[A-Za-z0-9_-]{20,100}$/;

module.exports = async (req, res) => {
  try {
    const id = String((req.query && req.query.id) || '').trim();
    if (!ID_RE.test(id)) { res.status(400).json({ error: 'bad id' }); return; }
    const url = `https://docs.google.com/presentation/d/${id}/export/txt`;
    const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 WizFanClub' } });
    if (!r.ok) { res.status(502).json({ error: 'google ' + r.status }); return; }
    const type = r.headers.get('content-type') || '';
    const text = await r.text();
    if (/text\/html/i.test(type) && /<html/i.test(text.slice(0, 500))) {   // Anmeldeseite statt Text → nicht freigegeben
      res.status(403).json({ error: 'not shared' }); return;
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');   // höchstens 1 Minute alt
    res.status(200).send(text.slice(0, 2_000_000));
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
};
