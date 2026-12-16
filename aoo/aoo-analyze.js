// AoO-Analyse: rechnet aus den Marsch-Wegen eines Replays (AooReplay.read(...).trk) die Auswertungen für „Watched“.
// Wird beim Hochladen einmal berechnet und mit dem Match gespeichert (M.x).
(function (root) {
  'use strict';
  const HG = [[4.205054439062464, 0.5506444935402602, -3999.361903333898], [-0.06000485239527815, -2.732351029163673, 3803.179075887351], [1.4878937072193362e-05, 0.00042552450758287703, 1.0]];
  const g2i = (x, y) => { const w = HG[2][0] * x + HG[2][1] * y + HG[2][2]; return [(HG[0][0] * x + HG[0][1] * y + HG[0][2]) / w, (HG[1][0] * x + HG[1][1] * y + HG[1][2]) / w]; };
  const SEG = [[[850, 143], [1370, 523]], [[550, 183], [1262, 696]], [[284, 323], [997, 883]], [[174, 483], [663, 938]]];
  const LINES = SEG.map(([a, b]) => ({ x: a[0], y: a[1], k: (b[1] - a[1]) / (b[0] - a[0]) }));
  // Lane-Zone 1..5 = TD, TC, M, TB, TA (Raster)
  const zone = (x, y) => { const [ix, iy] = g2i(x, y); return 1 + LINES.filter((L) => iy > L.y + L.k * (ix - L.x)).length; };
  // Mitte = Kasten am Ark-Turm zwischen den zwei Wänden (+ etwas Rand). Wände laufen entlang x−y, liegen bei x+y ≈ 2082 und ≈ 2200.
  const BOX0 = { s0: 2065, s1: 2220, d0: -100, d1: 115 }; let BOX = BOX0;
  const inBox = (x, y) => { const s = x + y, d = x - y; return s >= BOX.s0 && s <= BOX.s1 && d >= BOX.d0 && d <= BOX.d1; };
  const zk = (x, y) => (inBox(x, y) ? 0 : zone(x, y)); // 0 = Mitte (Kasten), 1..5 Lanes
  const NEAR = 14;
  const med = (a) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  const r1 = (v) => Math.round(v * 10) / 10;
  const secOf = (c0, t) => { const a = /^(\d+):(\d+):(\d+)/.exec(c0 || ''), b = /^(\d+):(\d+)(?::(\d+))?/.exec(String(t || '')); if (!a || !b) return null; let d = ((+b[1]) * 3600 + (+b[2]) * 60 + (+(b[3] || 0))) - ((+a[1]) * 3600 + (+a[2]) * 60 + (+a[3])); if (d < -43200) d += 86400; return d; };

  function run(M, T, onProgress, opts) {
    BOX = (opts && opts.box && opts.box.s1 > opts.box.s0 && opts.box.d1 > opts.box.d0) ? opts.box : BOX0;
    const say = (t) => { try { if (onProgress) onProgress(t); } catch (e) { /* egal */ } };
    if (!T || !T.u || !T.u.length) return null;
    const tags = (M.al || []).map((a) => a.tag);
    const team = (tag) => tags.indexOf(tag);
    const PL = [], pIdx = new Map();
    const pi = (n, tag) => { const k = n + '|' + tag; if (!pIdx.has(k)) { pIdx.set(k, PL.length); PL.push([n, tag]); } return pIdx.get(k); };
    const L = T.u.filter((u) => u.p.length >= 2 && team(u.tag) >= 0).map((u) => {
      const p = u.p.filter((q) => Math.abs(q[1]) >= 1 || Math.abs(q[2]) >= 1); let tr = null; const P = p.map((q) => { if (q[3] != null) tr = q[3]; return [q[0], q[1], q[2], tr]; });
      let first = P.find((q) => q[3] != null); first = first ? first[3] : null;
      const last = P[P.length - 1][3];
      if (P.length < 2) return null;
      return { o: u.o, pl: pi(u.n, u.tag), t: team(u.tag), c1: u.c1, c2: u.c2, sp: u.sp, mx: u.mx || first || 0, P, a: P[0][0], b: P[P.length - 1][0], first, sad: first === 0, wiped: last != null && last <= 0 };
    }).filter(Boolean);
    const seq = {}; L.forEach((l) => { const k = l.pl + '|' + l.c1; (seq[k] = seq[k] || []).push(l); });
    Object.values(seq).forEach((a) => { a.sort((x, y) => x.a - y.a); a.forEach((l, i) => { if (l.sad && i > 0 && !a[i - 1].sad && l.a - a[i - 1].b < 40) a[i - 1].wiped = true; l.sadNew = l.sad && !(i > 0 && a[i - 1].sad && l.a - a[i - 1].b < 90); }); });
    const spawn0 = Math.min(...L.map((l) => l.a));
    const byO = new Map(L.map((l) => [l.o, l]));
    const at = (l, s) => {
      const P = l.P; if (s < l.a || s > l.b) return null;
      let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] <= s) lo = m; else hi = m; }
      const A = P[lo], B = P[hi]; const f = B[0] > A[0] ? (s - A[0]) / (B[0] - A[0]) : 0;
      return [A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, A[3]];
    };
    const alive = (q) => q && (q[2] == null || q[2] > 0);
    const end = Math.max(...L.map((l) => l.b));
    const H = (T.h || []).filter((h) => byO.has(h[1]) && byO.has(h[2]) && byO.get(h[1]).t !== byO.get(h[2]).t && (h[5] + h[6]) > 0);
    const atk = new Map(); H.forEach((h) => { let s = atk.get(h[1]); if (!s) { s = new Set(); atk.set(h[1], s); } s.add(Math.floor(h[0] / 2)); });
    const hitNear = (o, s) => { const A = atk.get(o), k = Math.floor(s / 2); return A && (A.has(k) || A.has(k - 1) || A.has(k + 1)); };

    // ---------- Rollen: Rally / Garnison / Filler aus Berichten ----------
    say('Rollen werden erkannt …');
    const roles = {}; const setR = (pl, c1, r) => { if (pl == null || !c1) return; const k = pl + '|' + c1; const pr = { r: 3, g: 2, f: 1 }; if (!roles[k] || pr[r] > pr[roles[k]]) roles[k] = r; };
    (M.rep || []).forEach((r) => { if (!String(r[1] || '').includes(' / ')) return; const pl = pIdx.get(r[3] + '|' + r[4]); if (pl != null && (r[18] || 0) > 450000) setR(pl, r[5], 'r');
      const gName = String(r[1]).split(' / ')[0].trim(), gTag = r[2]; const gp = pIdx.get(gName + '|' + gTag); const s = secOf(T.c0, r[0]);
      if (gp != null && s != null && typeof r[25] === 'number') { const cand = L.filter((l) => l.pl === gp && !l.sad && l.b <= s + 5 && l.b >= s - 900).filter((l) => { const e = l.P[l.P.length - 1]; return Math.hypot(e[1] - r[25], e[2] - r[26]) < 25; }).sort((x, y) => y.b - x.b)[0]; if (cand) setR(gp, cand.c1, 'g'); } });
    (M.bev || []).forEach((r) => { if (!/18|join/i.test(String(r[3]))) return; const pl = pIdx.get(r[5] + '|' + r[6]); if (pl == null) return; const c1 = String(r[7] || '').split(' + ')[0]; if (c1) setR(pl, c1, 'f'); });

    // ---------- Mittelkämpfe (Ark 1, Ark 2 …): Minuten mit vielen Treffern im Kasten ----------
    say('Mitte wird ausgewertet …');
    const perMin = [];
    H.forEach((h) => { if (!inBox(h[3], h[4])) return; const m = Math.floor(h[0] / 60); perMin[m] = (perMin[m] || 0) + 1; });
    const pm = Array.from({ length: perMin.length }, (_, i) => perMin[i] || 0);
    const peak = Math.max(0, ...pm), thr = Math.max(25, peak * 0.08);
    const segs = []; let cur = null;
    pm.forEach((v, m) => { const on = v >= thr || (cur && (pm[m + 1] || 0) >= thr && v > 0); if (on) { if (!cur) { cur = { a: m, b: m }; segs.push(cur); } else cur.b = m; } else cur = null; });
    const FT = segs.filter((g) => pm.slice(g.a, g.b + 1).reduce((x, y) => x + y, 0) >= 60).map((g) => ({ a: g.a * 60, b: (g.b + 1) * 60 }));
    const fightCalc = (F) => {
      const { a: wa, b: wb } = F; const inW = (s) => s >= wa && s < wb;
      const midL = L.filter((l) => !l.sad && l.b >= wa - 300 && l.a < wb);
      // Ankunft jedes Marschs im Kasten
      const arr = new Map(); midL.forEach((l) => { for (let s = Math.max(l.a, wa - 300); s <= Math.min(l.b, wb); s += 2) { const q = at(l, s); if (alive(q) && inBox(q[0], q[1])) { arr.set(l.o, s); break; } } });
      // AFK
      const R = new Map();
      for (let s = wa; s < wb; s += 2) {
        const pos = []; midL.forEach((l) => { const q = at(l, s); if (alive(q)) pos.push([l, q]); });
        pos.forEach(([l, q]) => { if (!inBox(q[0], q[1])) return; let r = R.get(l.o); if (!r) { r = { mid: 0, near: 0, afk: 0 }; R.set(l.o, r); } r.mid += 2;
          const near = pos.some(([k, w]) => k.t !== l.t && Math.abs(w[0] - q[0]) < NEAR && Math.abs(w[1] - q[1]) < NEAR && Math.hypot(w[0] - q[0], w[1] - q[1]) < NEAR); if (!near) return; r.near += 2;
          if (hitNear(l.o, s)) return; const q2 = at(l, s + 2); if (!(q2 && Math.hypot(q2[0] - q[0], q2[1] - q[1]) > 1.2)) r.afk += 2; });
      }
      // Wutkontrolle: Todesstöße (eigener Marsch macht den letzten Treffer, Gegner fällt auf 0) und Zielwechsel
      const kills = new Map(), sw = new Map(), hits = new Map();
      const HW = H.filter((h) => inW(h[0]) && inBox(h[3], h[4]));
      const lastHit = new Map(); HW.forEach((h) => { lastHit.set(h[2], h); });
      L.filter((l) => l.wiped && l.b >= wa && l.b <= wb + 10).forEach((l) => { const h = lastHit.get(l.o); if (h && l.b - h[0] < 6) kills.set(h[1], (kills.get(h[1]) || 0) + 1); });
      const byA = new Map(); HW.forEach((h) => { let a = byA.get(h[1]); if (!a) { a = []; byA.set(h[1], a); } a.push(h); hits.set(h[1], (hits.get(h[1]) || 0) + 1); });
      byA.forEach((a, o) => { let n = 0; for (let i = 1; i < a.length; i++) if (a[i][2] !== a[i - 1][2]) n++; sw.set(o, n); });
      // AoE: Skill-Effekte auf mehrere Gegner gleichzeitig (je Kommandant)
      const G = new Map();
      (T.e || []).forEach(([s, a, b, k]) => { if (!inW(s)) return; const A = byO.get(a), B = byO.get(b); if (!A || !B || A.t === B.t) return; const key = a + '|' + Math.floor(s) + '|' + k; let g = G.get(key); if (!g) { g = { o: a, s, n: new Set() }; G.set(key, g); } g.n.add(b); });
      const aoe = {}; G.forEach((g) => { if (g.n.size < 2) return; const l = byO.get(g.o); const q = at(l, g.s); if (q && !inBox(q[0], q[1])) return; const k = l.pl + '|' + l.c1; const r = (aoe[k] = aoe[k] || [l.pl, l.c1, 0, 0]); r[2]++; r[3] += Math.min(g.n.size, 8); });
      // je Spieler
      const P = {}; const gp = (l) => (P[l.pl] = P[l.pl] || { pl: l.pl, t: l.t, arr: null, lives: 0, mid: 0, near: 0, afk: 0, kills: 0, kl: 0, sw: 0, hits: 0 });
      midL.forEach((l) => { const r = R.get(l.o); const a = arr.get(l.o); if ((!r || r.mid < 6) && a == null) return; const p = gp(l); p.lives++; if (r) { p.mid += r.mid; p.near += r.near; p.afk += r.afk; } if (a != null && (p.arr == null || a < p.arr)) p.arr = a;
        const k = kills.get(l.o) || 0; p.kills += k; if (k) p.kl++; p.sw += sw.get(l.o) || 0; p.hits += hits.get(l.o) || 0; });
      const teams = tags.map((tag, ti) => {
        const A = midL.filter((l) => l.t === ti && arr.has(l.o)).map((l) => arr.get(l.o)).sort((x, y) => x - y);
        const k = Math.min(3, Math.floor(A.length * 0.15)); const A2 = A.slice(k, A.length - k);
        const spread = A2.length ? A2[A2.length - 1] - A2[0] : 0;
        const PP = Object.values(P).filter((p) => p.t === ti);
        const near = PP.reduce((x, p) => x + p.near, 0), afk = PP.reduce((x, p) => x + p.afk, 0);
        const atkL = PP.reduce((x, p) => x + (p.hits ? p.lives : 0), 0), kl = PP.reduce((x, p) => x + p.kl, 0);
        return { tag, n: PP.length, marches: A.length, a0: A[0] != null ? A[0] : null, a1: A.length ? A[A.length - 1] : null, t0: A2[0] != null ? A2[0] : null, t1: A2.length ? A2[A2.length - 1] : null, cut: k, spread, aMed: med(A),
          eng: A.length ? Math.max(0, Math.round(100 - spread / 3)) : 0, afkSec: afk, nearSec: near, afk: near ? Math.round(100 - (afk / near) * 100) : 0,
          kills: PP.reduce((x, p) => x + p.kills, 0), kl, atkL, sw: PP.reduce((x, p) => x + p.sw, 0), rage: atkL ? Math.max(0, Math.round(100 * (1 - kl / atkL))) : 0 };
      });
      const rows = Object.values(P).map((p) => { const tm = teams[p.t]; return [p.pl, p.arr, p.arr != null && tm.aMed != null ? Math.round(p.arr - tm.aMed) : null, p.near ? Math.round((p.afk / p.near) * 100) : 0, p.lives, p.kills, p.sw, p.hits, Math.round(p.mid / 60), p.near]; });
      return { a: wa, b: wb, teams, rows, aoe: Object.values(aoe) };
    };
    const fights = FT.map(fightCalc);

    // ---------- Truppen im Kasten je Minute; traurig/frisch ----------
    say('Zeitverläufe werden berechnet …');
    const nMin = Math.ceil(end / 60) + 1;
    const midTr = [], sadF = [];
    for (let m = 0; m < nMin; m++) { midTr.push([m, 0, 0]); sadF.push([m, 0, 0, 0, 0]); }
    for (let m = 0; m < nMin; m++) { const s = m * 60 + 30; L.forEach((l) => { const q = at(l, s); if (q && q[2] > 0 && inBox(q[0], q[1])) midTr[m][1 + l.t] += q[2]; }); }
    const sadP = PL.map(() => 0), freshP = PL.map(() => 0);
    L.forEach((l) => { const m0 = Math.floor(l.a / 60);
      if (!l.sad && l.a > spawn0 + 60 && l.first != null && l.mx && l.first >= l.mx * 0.9 && sadF[m0]) { sadF[m0][3 + l.t]++; freshP[l.pl]++; }
      if (l.sadNew && sadF[m0]) { sadF[m0][1 + l.t]++; sadP[l.pl]++; } });

    // ---------- Lanes: Märsche je Zone + Rolle ----------
    const role = (l) => roles[l.pl + '|' + l.c1] || '';
    const lanes = [1, 2, 3, 4, 5].map((z) => ({ z, lives: [new Set(), new Set()], pl: [new Set(), new Set()], ro: {} }));
    H.forEach((h) => { const z = zone(h[3], h[4]); const A = byO.get(h[1]); const ln = lanes[z - 1]; if (!ln || ln.lives[A.t].has(A.o)) return; ln.lives[A.t].add(A.o); ln.pl[A.t].add(A.pl); const r = role(A) || 'x'; ln.ro[r] = ln.ro[r] || [0, 0]; ln.ro[r][A.t]++; });
    const laneOut = lanes.map((ln) => [ln.z, ln.lives[0].size, ln.lives[1].size, ln.pl[0].size, ln.pl[1].size, ln.ro]);

    // ---------- Tempo ----------
    const spd = {}; L.forEach((l) => { if (!(l.sp > 0)) return; const k = l.pl + '|' + l.c1 + '|' + l.c2; if (!spd[k]) spd[k] = [l.pl, l.c1, l.c2, [], 0]; spd[k][3].push(l.sp); spd[k][4]++; });
    const speed = Object.values(spd).map(([p, c1, c2, a, n]) => [p, c1, c2, r1(med(a)), r1(Math.max(...a)), n]).sort((a, b) => b[3] - a[3]);

    // ---------- Anubis: Treffer auf Nicht-Märsche bei den Boss-Punkten ----------
    const BOSS = []; (M.ev || []).forEach((e) => { if (/boss/i.test(e[2]) && typeof e[5] === 'number') BOSS.push([e[5], e[6]]); });
    if (!BOSS.length) BOSS.push([859, 849], [1294, 1296]);
    const anubis = BOSS.map(([bx, by], i) => { const hs = (T.h || []).filter((h) => !byO.has(h[2]) && byO.has(h[1]) && Math.hypot(h[3] - bx, h[4] - by) < 30); if (!hs.length) return null;
      const n = [0, 0]; hs.forEach((h) => { n[byO.get(h[1]).t]++; }); const lh = hs[hs.length - 1]; return [i, bx, by, Math.round(hs[0][0]), Math.round(lh[0]), byO.get(lh[1]).t, n[0], n[1], byO.get(lh[1]).pl]; }).filter(Boolean);

    // ---------- Übermacht-Momente, Rotation, Leerlauf (10-s-Raster) ----------
    say('Rotation & Leerlauf …');
    const rot = [], midIO = PL.map(() => [0, 0]), zoneOf = new Map();
    const om = []; const omCur = {};
    const idleP = PL.map(() => [0, 0, 0]), idleEp = [];
    const idleSt = new Map();
    for (let s = Math.floor(spawn0 / 10) * 10; s <= end; s += 10) {
      const pos = []; L.forEach((l) => { const q = at(l, s); if (alive(q)) pos.push([l, q, zk(q[0], q[1])]); });
      const cnt = {}; pos.forEach(([l, q, z]) => { const c = (cnt[z] = cnt[z] || [0, 0, 0, 0]); c[l.t]++; c[2 + l.t] += q[2] || 0; });
      Object.entries(cnt).forEach(([z, c]) => { [0, 1].forEach((t) => { const o = c[t], e = c[1 - t]; if (s > spawn0 + 180 && o >= 2 && e >= 5 && e >= o * 2) { const k = z + '|' + t; let ep = omCur[k];
        if (!ep || s - ep[1] > 20) { ep = [s, s, +z, t, o, e, c[2 + t], c[3 - t]]; omCur[k] = ep; om.push(ep); } ep[1] = s; ep[4] = Math.min(ep[4], o); ep[5] = Math.max(ep[5], e); ep[6] = Math.max(ep[6], c[2 + t]); ep[7] = Math.max(ep[7], c[3 - t]); } }); });
      pos.forEach(([l, , z]) => { let r = zoneOf.get(l.o); if (!r) { r = { z, c: z, n: 0 }; zoneOf.set(l.o, r); } if (z === r.c) r.n++; else { r.c = z; r.n = 1; }
        if (r.n === 3 && r.c !== r.z) { rot.push([s - 20, l.pl, r.z, r.c, l.t]); if (r.c === 0) midIO[l.pl][0]++; if (r.z === 0) midIO[l.pl][1]++; r.z = r.c; } });
      pos.forEach(([l, q]) => { if (s - l.a < 20 || l.b - s < 10) return; const q2 = at(l, s + 10); const still = q2 && Math.hypot(q2[0] - q[0], q2[1] - q[1]) < 2 && !hitNear(l.o, s) && !hitNear(l.o, s + 4) && !hitNear(l.o, s + 8);
        let st_ = idleSt.get(l.o);
        if (still) { const mates = pos.some(([k, w]) => k !== l && k.t === l.t && Math.hypot(w[0] - q[0], w[1] - q[1]) < 15); if (!st_) { st_ = { s, x: q[0], y: q[1], w: 0, n: 0, e: s + 10 }; idleSt.set(l.o, st_); } st_.n++; if (mates) st_.w++; st_.e = s + 10; }
        else if (st_) { if (st_.e - st_.s >= 30) { const d = st_.e - st_.s, wait = st_.w >= st_.n / 2; idleP[l.pl][0] += d; idleP[l.pl][wait ? 1 : 2] += d; idleEp.push([st_.s, st_.e, l.pl, Math.round(st_.x), Math.round(st_.y), wait ? 1 : 0, zk(st_.x, st_.y)]); } idleSt.delete(l.o); } });
    }
    const OM = om.filter((e) => e[1] - e[0] >= 20).sort((a, b) => a[0] - b[0]).slice(0, 120);
    idleEp.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));

    // ---------- Kämpfe überall + Zu spät gekommen ----------
    say('Kämpfe & Verspätungen …');
    const CL = [], act = [];
    H.slice().sort((a, b) => a[0] - b[0]).forEach((h) => {
      let c = null; for (let i = act.length - 1; i >= 0; i--) { const k = act[i]; if (h[0] - k.e > 45) { act.splice(i, 1); continue; } if (Math.hypot(h[3] - k.x, h[4] - k.y) < 40) { c = k; break; } }
      if (!c) { c = { s: h[0], e: h[0], x: h[3], y: h[4], n: 0, P: new Map() }; act.push(c); CL.push(c); }
      c.e = h[0]; c.n++; c.x += (h[3] - c.x) / c.n; c.y += (h[4] - c.y) / c.n;
      [h[1], h[2]].forEach((o) => { const l = byO.get(o); if (!c.P.has(l.pl) || c.P.get(l.pl)[0] > h[0]) c.P.set(l.pl, [h[0], l.t]); });
    });
    const lateP = PL.map(() => 0);
    const fightsAll = CL.filter((c) => c.P.size >= 8 && c.e - c.s >= 30).map((c) => {
      const pp = [...c.P.entries()]; const out = [];
      [0, 1].forEach((t) => { const A = pp.filter(([, v]) => v[1] === t).map(([, v]) => v[0]); const md = med(A); pp.filter(([, v]) => v[1] === t).forEach(([pl, v]) => { const late = md != null && v[0] > md + 30 && v[0] > c.s + 30 ? 1 : 0; if (late) lateP[pl]++; out.push([pl, Math.round(v[0]), late]); }); });
      return [Math.round(c.s), Math.round(c.e), zk(c.x, c.y), Math.round(c.x), Math.round(c.y), out];
    }).slice(0, 150);

    // ---------- Wege zum Speichern (ausgedünnt) + Kampfstellen ----------
    say('Wege werden gespeichert …');
    const fightsOf = new Map(); H.forEach((h) => { let f = fightsOf.get(h[1]); if (!f) { f = []; fightsOf.set(h[1], f); } f.push(h); });
    // kompakt: Zahlen als kurze Zeichenfolge (zigzag + 5-Bit-Stücke), Kommandanten als Nummer in x.cn
    const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const enc = (A) => { let o = ''; for (const v0 of A) { let u = v0 < 0 ? -2 * v0 - 1 : 2 * v0; while (u >= 32) { o += AL[32 + (u & 31)]; u = Math.floor(u / 32); } o += AL[u]; } return o; };
    const CN = [], CNI = new Map(); const cni = (n) => { if (!n) return -1; if (!CNI.has(n)) { CNI.set(n, CN.length); CN.push(n); } return CNI.get(n); };
    const lv = L.filter((l) => l.P.length >= 3 && l.b - l.a >= 5).map((l) => {
      // ausdünnen: nur Punkte behalten, ohne die die Linie (nach Zeit gerechnet) mehr als 2,5 Felder daneben läge oder die Truppen sich deutlich ändern
      const P = l.P, KI = [0], thr = Math.max(3000, (l.mx || 0) * 0.08); let k = 0;
      const ok = (k0, e) => { const A = P[k0], B = P[e], dt = B[0] - A[0];
        for (let m = k0 + 1; m < e; m++) { const q = P[m], f = dt > 0 ? (q[0] - A[0]) / dt : 0; if (Math.hypot(A[1] + (B[1] - A[1]) * f - q[1], A[2] + (B[2] - A[2]) * f - q[2]) > 3) return false;
          if (q[3] != null && A[3] != null && Math.abs(q[3] - A[3]) > thr) return false; }
        return !(B[3] != null && A[3] != null && Math.abs(B[3] - A[3]) > thr && e - k0 > 1); };
      for (let e = 2; e < P.length; e++) { if (!ok(k, e) || e - k > 400) { k = e - 1; KI.push(k); } }
      if (P.length > 1) KI.push(P.length - 1);
      const pts = []; let prv = null;
      KI.forEach((i) => { const q = P[i];
        // platzsparend: Zeit/Ort als Differenz zum vorigen Punkt, Truppen -1 = unbekannt, -2 = gleich wie vorher
        const S = Math.round(q[0]), X_ = Math.round(q[1]), Y_ = Math.round(q[2]), TR = q[3] == null ? -1 : Math.round(q[3] / 100);
        if (!pts.length) { pts.push(S, X_, Y_, TR); } else { pts.push(S - prv[0], X_ - prv[1], Y_ - prv[2], TR === prv[3] && TR >= 0 ? -2 : TR); }
        prv = [S, X_, Y_, TR];
      });
      const F = []; let cur2 = null;
      (fightsOf.get(l.o) || []).sort((a, b) => a[0] - b[0]).forEach((h) => {
        if (!cur2 || h[0] - cur2.e > 10) { cur2 = { s: h[0], e: h[0], x: h[3], y: h[4], tg: new Map() }; F.push(cur2); }
        cur2.e = h[0]; const tp = byO.get(h[2]).pl; cur2.tg.set(tp, (cur2.tg.get(tp) || 0) + 1);
      });
      const fo = F.map((f) => { let b = -1, n = 0; f.tg.forEach((v, k) => { if (v > n) { n = v; b = k; } }); return [Math.round(f.s), Math.round(f.e), Math.round(f.x), Math.round(f.y), b]; });
      return [l.pl, cni(l.c1), cni(l.c2), l.sp, Math.round((l.mx || 0) / 100), l.wiped ? 1 : 0, enc(pts), fo];
    });
    return {
      v: 4, cn: CN, c0: T.c0 || '', end: Math.round(end), pl: PL, lv, roles, s0: Math.round(spawn0),
      cty: (T.cty || []).map(([n, tag, L]) => [pIdx.has(n + '|' + tag) ? pIdx.get(n + '|' + tag) : pi(n, tag), L.map(([s, x, y]) => [Math.round(s), x, y])]),
      mid: { perMin: pm, fights, tr: midTr, near: NEAR, box: BOX },
      sad: sadF, sadP, freshP, lanes: laneOut, speed, anubis,
      om: OM, rot, midIO, idleP, idle: idleEp.slice(0, 120), fa: fightsAll, lateP
    };
  }
  root.AooAnalyze = { run, zone, inBox, BOX: BOX0 };
  if (typeof module !== 'undefined' && module.exports) module.exports = { run, zone, inBox, BOX: BOX0 };
})(typeof window !== 'undefined' ? window : globalThis);
