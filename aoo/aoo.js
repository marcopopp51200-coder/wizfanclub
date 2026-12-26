// Wiz fan Club – AOO (Ark of Osiris) – Lader
// Der eigentliche Code ist in Teile aufgeteilt (damit man nur den Teil ändern muss, um den es geht):
//   aoo/aoo-core.js     Einstellungen, Hilfsfunktionen, Kingdom, gemeinsamer Stand
//   aoo/aoo-plan.js     Plan, Spieler, Truppen, Karte (Planer)
//   aoo/aoo-stats.js    My Stats: Profil, Filling, Analyse, Spiele
//   aoo/aoo-matches.js  Kingdom Ark & Other Games: Auswertungen, Hochladen, Testmodus
//   aoo/aoo-admin.js    Admin: Kommandanten-Liste
//   aoo/aoo-gather.js   🌾 Gather-Spawns (Ressourcen-Punkte, Sammel-Routen, Routen-Rechner, Gather im Match)
//   aoo/aoo-insights.js Auswertungen für die Leitung (Stufen, Laufwege, Lane-Druck, Fehler, Gebäude, Kontrolle, Zusammenfassung)
//   aoo/aoo-notes.js    💬 Notizblock (persönliche Notizen, Sprechblase)
//   aoo/aoo-page.js     Seite zeichnen, Klicks/Eingaben, Einhängen in die Website
// Die Teile werden hier der Reihe nach geladen und als EIN Skript ausgeführt (sie teilen sich alle Variablen).
// index.html muss dafür nicht geändert werden – sie lädt weiter nur aoo/aoo.js.
(function () {
  'use strict';
  const PARTS = ['aoo-core', 'aoo-plan', 'aoo-stats', 'aoo-matches', 'aoo-admin', 'aoo-gather', 'aoo-insights', 'aoo-notes', 'aoo-page'];
  const base = (() => { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, '') : '/aoo/'; })();
  const get = (name) => {   // absichtlich synchron: so läuft alles genau wie früher, bevor die Seite weiterlädt
    const x = new XMLHttpRequest(); x.open('GET', base + name + '.js', false);
    try { x.send(); } catch (e) { throw new Error(name + '.js: ' + ((e && e.message) || e)); }
    if (x.status !== 200 && x.status !== 0) throw new Error(name + '.js: HTTP ' + x.status);
    return x.responseText;
  };
  try {
    const code = PARTS.map((p) => `// ===== ${p}.js =====\n` + get(p)).join('\n');
    const s = document.createElement('script');
    s.textContent = code + '\n//# sourceURL=aoo-bundle.js';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {
    console.error('AOO konnte nicht geladen werden:', e);
    document.addEventListener('DOMContentLoaded', () => { const v = document.getElementById('aooView'); if (v) v.innerHTML = `<div class="panel rounded-2xl p-4 text-red-300">⚠️ AOO konnte nicht geladen werden: ${String((e && e.message) || e)}</div>`; });
  }
})();
