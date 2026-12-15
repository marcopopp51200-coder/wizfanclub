// AoO-Analyse: rechnet aus den Marsch-Wegen eines Replays (AooReplay.read(...).trk) die Auswertungen für „Watched“.
// Ergebnis wird beim Hochladen einmal berechnet und mit dem Match gespeichert (M.x).
(function (root) {
  'use strict';
  // Spielkoordinaten -> Kartenbild (gleiche Werte wie in aoo.js)
  const HG = [[4.205054439062464, 0.5506444935402602, -3999.361903333898], [-0.06000485239527815, -2.732351029163673, 3803.179075887351], [1.4878937072193362e-05, 0.00042552450758287703, 1.0]];
  const g2i = (x, y) => { const w = HG[2][0] * x + HG[2][1] * y + HG[2][2]; return [(HG[0][0] * x + HG[0][1] * y + HG[0][2]) / w, (HG[1][0] * x + HG[1][1] * y + HG[1][2]) / w]; };
  const SEG = [[[850, 143], [1370, 523]], [[550, 183], [1262, 696]], [[284, 323], [997, 883]], [[174, 483], [663, 938]]];
  const LINES = SEG.map(([a, b]) => ({ x: a[0], y: a[1], k: (b[1] - a[1]) / (b[0] - a[0]) }));
  // Zone 1..5 = TD, TC, M, TB, TA (wie Raster auf der Karte)
  const zone = (x, y) => { const [ix, iy] = g2i(x, y); return 1 + LINES.filter((L) => iy > L.y + L.k * (ix - L.x)).length; };
  const MID = 3, NEAR = 14, AOE_REF = 5;
  const med = (a) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  const r1 = (v) => Math.round(v * 10) / 10;

  function run(M, T, onProgress) {
    const say = (t) => { try { if (onProgress) onProgress(t); } catch (e) { /* egal */ } };
    if (!T || !T.u || !T.u.length) return null;
    const tags = (M.al || []).map((a) => a.tag);
    const team = (tag) => tags.indexOf(tag);
    // Spieler-Index
    const PL = [], pIdx = new Map();
    const pi = (n, tag) => { const k = n + '|' + tag; if (!pIdx.has(k)) { pIdx.set(k, PL.length); PL.push([n, tag]); } return pIdx.get(k); };
    // Leben (= ein ausgesandter Marsch, bis er zurück oder auf 0 ist)
    const L = T.u.filter((u) => u.p.length >= 2 && team(u.tag) >= 0).map((u) => {
      const p = u.p; let tr = null; const P = p.map((q) => { if (q[3] != null) tr = q[3]; return [q[0], q[1], q[2], tr]; });
      let first = P.find((q) => q[3] != null); first = first ? first[3] : null;
      const last = P[P.length - 1][3];
      return { o: u.o, pl: pi(u.n, u.tag), t: team(u.tag), c1: u.c1, c2: u.c2, sp: u.sp, mx: u.mx || first || 0, P, a: P[0][0], b: P[P.length - 1][0], first, sad: first === 0, wiped: last != null && last <= 0 };
    });
    // „Traurig“ = Marsch mit 0 Truppen (zurückgeworfen). Der Marsch davor (gleicher Spieler + Kommandant) wurde vernichtet → Wut weg.
    const seq = {}; L.forEach((l) => { const k = l.pl + '|' + l.c1; (seq[k] = seq[k] || []).push(l); });
    Object.values(seq).forEach((a) => { a.sort((x, y) => x.a - y.a); a.forEach((l, i) => { if (l.sad && i > 0 && !a[i - 1].sad && l.a - a[i - 1].b < 40) a[i - 1].wiped = true; l.sadNew = l.sad && !(i > 0 && a[i - 1].sad && l.a - a[i - 1].b < 90); }); });
    const spawn0 = Math.min(...L.map((l) => l.a));
    const byO = new Map(L.map((l) => [l.o, l]));
    const at = (l, s) => { // Position + Truppen zur Sekunde s (linear)
      const P = l.P; if (s < l.a || s > l.b) return null;
      let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] <= s) lo = m; else hi = m; }
      const A = P[lo], B = P[hi]; const f = B[0] > A[0] ? (s - A[0]) / (B[0] - A[0]) : 0;
      return [A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, A[3]];
    };
    const end = Math.max(...L.map((l) => l.b));
    // Treffer zwischen Märschen
    const H = (T.h || []).filter((h) => byO.has(h[1]) && byO.has(h[2]) && byO.get(h[1]).t !== byO.get(h[2]).t && (h[5] + h[6]) > 0);
    say('Mitte wird ausgewertet …');
    // ---------- Mitte-Zeitraum: Minuten mit vielen Treffern in Zone M ----------
    const perMin = [];
    H.forEach((h) => { if (zone(h[3], h[4]) !== MID) return; const m = Math.floor(h[0] / 60); perMin[m] = (perMin[m] || 0) + 1; });
    let pk = 0; perMin.forEach((v, m) => { if ((v || 0) > (perMin[pk] || 0)) pk = m; });
    const thr = Math.max(40, (perMin[pk] || 0) * 0.05);
    let ma = pk, mb = pk;
    const ok = (m) => (perMin[m] || 0) >= thr || ((perMin[m - 1] || 0) >= thr && (perMin[m + 1] || 0) >= thr);
    while (ma > 0 && ok(ma - 1)) ma--;
    while (mb < perMin.length - 1 && ok(mb + 1)) mb++;
    const midOn = (perMin[pk] || 0) >= 15;
    const wa = ma * 60, wb = (mb + 1) * 60;
    const inW = (s) => s >= wa && s < wb;
    // ---------- Engagement: erster Treffer jedes Spielers in der Mitte ----------
    const eng = new Map(); // pl -> sec
    H.forEach((h) => { if (h[0] < wa - 300 || h[0] >= wb || zone(h[3], h[4]) !== MID) return; [h[1], h[2]].forEach((o) => { const l = byO.get(o); if (!eng.has(l.pl) || eng.get(l.pl) > h[0]) eng.set(l.pl, h[0]); }); });
    // ---------- AFK: Gegner in der Nähe, aber kein eigener Angriff und keine Bewegung ----------
    const atk = new Map(); H.forEach((h) => { let s = atk.get(h[1]); if (!s) { s = new Set(); atk.set(h[1], s); } s.add(Math.floor(h[0] / 2)); });
    const lifeMid = new Map(); // o -> {near, afk, inMid}
    const midL = L.filter((l) => !l.sad && l.b >= wa && l.a < wb);
    if (midOn) {
      for (let s = wa; s < wb; s += 2) {
        const pos = []; midL.forEach((l) => { const q = at(l, s); if (q && (q[2] == null || q[2] > 0)) pos.push([l, q]); });
        pos.forEach(([l, q]) => {
          if (zone(q[0], q[1]) !== MID) return;
          let R = lifeMid.get(l.o); if (!R) { R = { near: 0, afk: 0, mid: 0 }; lifeMid.set(l.o, R); }
          R.mid += 2;
          const near = pos.some(([k, w]) => k.t !== l.t && Math.abs(w[0] - q[0]) < NEAR && Math.abs(w[1] - q[1]) < NEAR && Math.hypot(w[0] - q[0], w[1] - q[1]) < NEAR);
          if (!near) return; R.near += 2;
          const A = atk.get(l.o), k2 = Math.floor(s / 2);
          const hit = A && (A.has(k2) || A.has(k2 - 1) || A.has(k2 + 1));
          if (hit) return;
          const q2 = at(l, s + 2); const moving = q2 && Math.hypot(q2[0] - q[0], q2[1] - q[1]) > 1.2;
          if (!moving) R.afk += 2;
        });
      }
    }
    // ---------- Flächenschaden: Skill-Effekte auf mehrere Gegner gleichzeitig ----------
    const G = new Map();
    (T.e || []).forEach(([s, a, b, k]) => {
      if (!inW(s)) return; const A = byO.get(a), B = byO.get(b); if (!A || !B || A.t === B.t) return;
      const key = a + '|' + Math.floor(s) + '|' + k; let g = G.get(key); if (!g) { g = { o: a, s, n: new Set() }; G.set(key, g); } g.n.add(b);
    });
    const aoe = new Map(); // o -> {casts, tg}
    G.forEach((g) => { if (g.n.size < 2) return; const l = byO.get(g.o); const q = at(l, g.s); if (q && zone(q[0], q[1]) !== MID) return; let r = aoe.get(g.o); if (!r) { r = { c: 0, tg: 0 }; aoe.set(g.o, r); } r.c++; r.tg += Math.min(g.n.size, 8); });
    // ---------- je Spieler + je Team ----------
    const pr = PL.map(([n, tag], i) => ({ i, n, tag, t: team(tag), eng: eng.has(i) ? eng.get(i) : null, mid: 0, near: 0, afk: 0, lives: 0, wiped: 0, casts: 0, tg: 0, hits: 0 }));
    midL.forEach((l) => { const R = lifeMid.get(l.o); if (!R || R.mid < 10) return; const p = pr[l.pl]; p.mid += R.mid; p.near += R.near; p.afk += R.afk; p.lives++; if (l.wiped && l.b < wb + 30) p.wiped++; });
    aoe.forEach((r, o) => { const p = pr[byO.get(o).pl]; p.casts += r.c; p.tg += r.tg; });
    H.forEach((h) => { if (inW(h[0]) && zone(h[3], h[4]) === MID) pr[byO.get(h[1]).pl].hits++; });
    const teams = tags.map((tag, ti) => {
      const P = pr.filter((p) => p.t === ti && (p.lives > 0 || p.eng != null));
      const E = P.map((p) => p.eng).filter((v) => v != null).sort((a, b) => a - b);
      let best = 0, bestA = E[0] || 0; for (let i = 0; i < E.length; i++) { let j = i; while (j + 1 < E.length && E[j + 1] - E[i] <= 300) j++; if (j - i + 1 > best) { best = j - i + 1; bestA = E[i]; } }
      const engS = E.length ? Math.round((best / E.length) * 100) : 0;
      const near = P.reduce((a, p) => a + p.near, 0), afk = P.reduce((a, p) => a + p.afk, 0);
      const afkS = near ? Math.round(100 - (afk / near) * 100) : 0;
      const lives = P.reduce((a, p) => a + p.lives, 0), wiped = P.reduce((a, p) => a + p.wiped, 0);
      const rageS = lives ? Math.round(100 * (1 - wiped / lives)) : 0;
      const casts = P.reduce((a, p) => a + p.casts, 0), tg = P.reduce((a, p) => a + p.tg, 0);
      const aoeAvg = casts ? tg / casts : 0, aoeS = Math.min(100, Math.round((aoeAvg / AOE_REF) * 100));
      const all = Math.round((engS + afkS + rageS + aoeS) / 4);
      return { tag, n: P.length, eng: engS, eA: bestA, e0: E[0] != null ? E[0] : null, eMed: med(E), e1: E.length ? E[E.length - 1] : null, afk: afkS, afkSec: afk, nearSec: near, rage: rageS, lives, wiped, aoe: aoeS, aoeAvg: r1(aoeAvg), casts, all };
    });
    const rows = pr.filter((p) => p.lives > 0 || p.eng != null).map((p) => {
      const tm = teams[p.t]; const afkP = p.near ? Math.round((p.afk / p.near) * 100) : 0; const avg = p.casts ? r1(p.tg / p.casts) : 0;
      const dEng = p.eng != null && tm.eMed != null ? Math.round(p.eng - tm.eMed) : null;
      const sEng = dEng == null ? 0 : Math.max(0, Math.round(100 - Math.abs(dEng) / 3));
      const sAll = Math.round((sEng + (100 - afkP) + (p.lives ? 100 * (1 - p.wiped / p.lives) : 0) + Math.min(100, (avg / AOE_REF) * 100)) / 4);
      return [p.i, p.eng, dEng, afkP, p.lives, p.wiped, p.casts, avg, p.hits, sAll, Math.round(p.mid / 60)];
    });
    say('Zeitverläufe werden berechnet …');
    // ---------- Truppen in der Mitte je Minute, traurig (0) / frisch je Minute ----------
    const nMin = Math.ceil(end / 60) + 1;
    const midTr = []; const sadF = [];
    for (let m = 0; m < nMin; m++) { midTr.push([m, 0, 0]); sadF.push([m, 0, 0, 0, 0]); }
    for (let m = 0; m < nMin; m++) { const s = m * 60 + 30; L.forEach((l) => { const q = at(l, s); if (q && q[2] > 0 && zone(q[0], q[1]) === MID) midTr[m][1 + l.t] += q[2]; }); }
    const sadP = PL.map(() => 0);
    L.forEach((l) => {
      const m0 = Math.floor(l.a / 60), m1 = Math.floor(l.b / 60);
      if (!l.sad && l.a > spawn0 + 60 && l.first != null && l.mx && l.first >= l.mx * 0.9 && sadF[m0]) sadF[m0][3 + l.t]++;
      if (l.sadNew && sadF[m0]) { sadF[m0][1 + l.t]++; sadP[l.pl]++; }
    });
    // ---------- Lanes: Märsche & Treffer je Zone ----------
    const lanes = [1, 2, 3, 4, 5].map((z) => ({ z, lives: [new Set(), new Set()], pl: [new Set(), new Set()], hits: [0, 0] }));
    H.forEach((h) => { const z = zone(h[3], h[4]); const A = byO.get(h[1]); const ln = lanes[z - 1]; if (!ln) return; ln.lives[A.t].add(A.o); ln.pl[A.t].add(A.pl); ln.hits[A.t]++; });
    const laneOut = lanes.map((ln) => [ln.z, ln.lives[0].size, ln.lives[1].size, ln.pl[0].size, ln.pl[1].size, ln.hits[0], ln.hits[1]]);
    // ---------- Geschwindigkeit je Spieler + Paar ----------
    const spd = {}; L.forEach((l) => { if (!(l.sp > 0)) return; const k = l.pl + '|' + l.c1 + '|' + l.c2; if (!spd[k]) spd[k] = [l.pl, l.c1, l.c2, [], 0]; spd[k][3].push(l.sp); spd[k][4]++; });
    const speed = Object.values(spd).map(([p, c1, c2, a, n]) => [p, c1, c2, r1(med(a)), r1(Math.max(...a)), n]).sort((a, b) => b[3] - a[3]);
    // ---------- Wege zum Speichern (ausgedünnt) + Kampfstellen ----------
    say('Wege werden gespeichert …');
    const fightsOf = new Map(); H.forEach((h) => { let f = fightsOf.get(h[1]); if (!f) { f = []; fightsOf.set(h[1], f); } f.push(h); });
    const lv = L.filter((l) => l.P.length >= 3 && l.b - l.a >= 5).map((l) => {
      const pts = []; let last = null;
      l.P.forEach((q, i) => {
        const keep = !last || i === l.P.length - 1 || q[0] - last[0] >= 3 || Math.hypot(q[1] - last[1], q[2] - last[2]) >= 6 || (q[3] != null && last[3] != null && Math.abs(q[3] - last[3]) > Math.max(2000, (l.mx || 0) * 0.05));
        if (!keep) return; last = q; pts.push(Math.round(q[0]), Math.round(q[1]), Math.round(q[2]), q[3] == null ? -1 : Math.round(q[3] / 100));
      });
      const F = []; let cur = null;
      (fightsOf.get(l.o) || []).sort((a, b) => a[0] - b[0]).forEach((h) => {
        if (!cur || h[0] - cur.e > 10) { cur = { s: h[0], e: h[0], x: h[3], y: h[4], tg: new Map() }; F.push(cur); }
        cur.e = h[0]; const tp = byO.get(h[2]).pl; cur.tg.set(tp, (cur.tg.get(tp) || 0) + 1);
      });
      const fo = F.map((f) => { let b = -1, n = 0; f.tg.forEach((v, k) => { if (v > n) { n = v; b = k; } }); return [Math.round(f.s), Math.round(f.e), Math.round(f.x), Math.round(f.y), b]; });
      return [l.pl, l.c1, l.c2, l.sp, Math.round((l.mx || 0) / 100), l.wiped ? 1 : 0, pts, fo];
    });
    return {
      v: 1, c0: T.c0 || '', end: Math.round(end), pl: PL, lv,
      mid: { on: midOn, a: wa, b: wb, perMin: Array.from({ length: perMin.length }, (_, i) => perMin[i] || 0), teams, rows, tr: midTr, near: NEAR, ref: AOE_REF },
      sad: sadF, sadP, lanes: laneOut, speed
    };
  }
  root.AooAnalyze = { run, zone };
  if (typeof module !== 'undefined' && module.exports) module.exports = { run, zone };
})(typeof window !== 'undefined' ? window : globalThis);
