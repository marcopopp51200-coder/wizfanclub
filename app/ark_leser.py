# -*- coding: utf-8 -*-
"""Liest im Bild eines Ark-Replays (Rise of Kingdoms) die Uhr oben, die Zeit unten und die beiden Allianz-Kuerzel.

v2.1.2: ersetzt dafuer die Texterkennung von Windows, die im Spiel nur ab und zu etwas gefunden hat. Die Schrift des Spiels ist bekannt und steht immer
an derselben Stelle, deshalb reicht ein Vergleich mit gespeicherten Schriftbildern (Noto Sans CJK, Open Font License). Braucht nur Pillow, dauert wenige Millisekunden.
Alle Masse sind Anteile von u = min(Hoehe, Breite / 1,5) und an echten 4K-Bildern ausgemessen."""
import base64, io, math, re
from operator import mul
from PIL import Image, ImageChops

NORM, OBEN, UNTEN = 24, 23, 7            # Schriftgroesse der Vergleichsbilder, Zeilen ueber / unter der Grundlinie
C_GR, C_Y = 0.01458, 0.06198             # Restzeit oben „00:56:25“ (weiss, fett): Schriftgroesse, Grundlinie
B_GR, B_Y = 0.01829, 0.97471             # Zeit unten „03:35/59:59“ (gruen)
T_GR, T_Y = 0.01644, 0.0633              # Kuerzel „[LX17]“: Grundlinie schwankt zwischen 0.061 und 0.0656
T_X = {"l": (-0.43, -0.125), "r": (0.125, 0.43)}
M_GR, M_Y = 0.01806, 0.12569             # Skill-Meldung „Hidden Sentry“ (goldgelb, fett), darueber „[S79]Name“ (weiss, duenn)
N_GR, N_Y = 0.01644, 0.10148
P_GR, P_Y = 0.01829, 0.02778             # Punkte oben neben den Schwertern
SKILLS = {"Energetic": 86, "Raise Dust": 55, "Dust Up": 55, "Desert Storm": 49, "Nomarch": 109, "Hidden Sentry": 53, "To The Death!": 52, "To the Death!": 52, "To the Death": 52,
          "Time Warp": 108, "Stocking Up": 84, "Mass Teleport": 54, "Mass teleport": 54}
_G = {}


def _laden():
    if not _G:
        _G["b"] = Image.open(io.BytesIO(base64.b64decode(_PNG))).convert("L")
        _G["t"] = _TAB
        _G["v"] = {}
    return _G


def _satz(text, art):
    """Text als Vergleichsbild -> (breite, hoehe, [werte], [x der Zeichen]) oder None, wenn ein Zeichen nicht dabei ist."""
    G = _laden()
    k = (art, text)
    if k in G["v"]:
        return G["v"][k]
    T, h = G["t"][art], (OBEN + UNTEN) * 2
    if any(c not in T and c != " " for c in text):
        G["v"][k] = None
        return None
    xs, x = [], 2.0
    for c in text:
        xs.append(x); x += T[c][0] if c != " " else 5.4
    w = int(math.ceil(x + 2))
    im = Image.new("L", (w * 2, h))
    for c, x0 in zip(text, xs):
        if c == " ":
            continue
        _a, gw, gx, gz = T[c]
        g = G["b"].crop((gx, gz * h, gx + gw, (gz + 1) * h))
        px = int(round(x0 * 2)) - 4
        im.paste(ImageChops.lighter(im.crop((px, 0, px + gw, h)), g), (px, 0))
    im = im.resize((w, OBEN + UNTEN), Image.BOX)
    G["v"][k] = r = (w, OBEN + UNTEN, list(im.tobytes()), xs)
    if len(G["v"]) > 1500:
        G["v"].clear()
    return r


def _norm(v):
    """Vergleichswerte vorbereiten: Mittel 0, Laenge 1."""
    m = sum(v) / float(len(v))
    v = [a - m for a in v]
    q = math.sqrt(sum(map(mul, v, v))) or 1.0
    return [a / q for a in v]


def _gleich(a, t):
    """Wie aehnlich sind Ausschnitt und Vergleichsbild (−1 … 1)? Unabhaengig von Helligkeit und Kontrast."""
    n = float(len(a))
    s = sum(a)
    q = sum(map(mul, a, a)) - s * s / n
    if q < 60.0 * n:                      # fast einfarbig
        return 0.0
    return sum(map(mul, a, t)) / math.sqrt(q)


def _aus(v, w, x, y, bw, bh):
    r = []
    for z in range(y, y + bh):
        o = z * w + x
        r += v[o:o + bw]
    return r


def _streifen(im, x0, x1, y0, y1, k, art=False):
    """Ausschnitt (Bildpunkte, darf krumm sein) auf Schriftgroesse NORM bringen -> (breite, hoehe, [werte]).
    art: False = Weissheit, True = Gruenanteil, "gold", "blau", "rot" = wie sehr der Punkt diese Schriftfarbe hat."""
    W, H = im.size
    a, b, c, d = max(0, int(x0) - 3), max(0, int(y0) - 3), min(W, int(x1) + 4), min(H, int(y1) + 4)
    if c - a < 8 or d - b < 6:
        return None
    r, g, bl = im.crop((a, b, c, d)).convert("RGB").split()
    if art is True:
        q = ImageChops.subtract(g, ImageChops.lighter(r, bl))
    elif art == "gold":
        q = ImageChops.subtract(ImageChops.darker(r, g), bl)
    elif art == "blau":
        q = ImageChops.darker(g, bl)
    elif art == "rot":
        q = ImageChops.darker(r, g).point([min(255, int(v * 2.2)) for v in range(256)])
    else:
        q = ImageChops.darker(ImageChops.darker(r, g), bl)
    w, h = max(8, int(round((x1 - x0) * k))), max(8, int(round((y1 - y0) * k)))
    bx = (min(max(0.0, x0 - a), q.width - 2.0), min(max(0.0, y0 - b), q.height - 2.0), min(float(q.width), x1 - a), min(float(q.height), y1 - b))
    q = q.resize((w, h), Image.BICUBIC, box=bx)
    return w, h, list(q.tobytes())


def _mass(im):
    W, H = im.info.get("voll") or im.size                 # „voll“: im ist nur der obere Streifen eines groesseren Bildes
    return min(H, W / 1.5), W / 2.0


def _ziffern(im, muster, gr, yg, art, gruen, merk):
    """Zeitangabe an fester Stelle lesen. muster: „dd:dd:dd“ (d = Ziffer) -> (text, guete, schwaechste Stelle, [[(ziffer, guete)] je Stelle])"""
    u, c = _mass(im)
    k = NORM / (gr * u)
    T = _laden()["t"][art]
    adv = [T["0" if ch == "d" else ch][0] for ch in muster]
    lang, R = sum(adv), 6                                  # R = Suchbereich in Normpunkten
    y = u * yg if yg < 0.5 else im.size[1] - (1 - yg) * u
    bw, bh, ob = 14, 22, 4                                 # Feld je Ziffer: Zeilen 4…26 des Vergleichsbilds
    key = ("z", art)
    _laden()
    if key not in _G["v"]:
        _G["v"][key] = {ch: _norm(_aus(_satz(ch, art)[2], _satz(ch, art)[0], 2, ob, min(bw, int(T[ch][0] + 0.5)), bh)) for ch in ("0123456789:/" if art == "R" else "0123456789:")}
    Z = _G["v"][key]
    xs, x = [], float(R + 2)
    for a in adv:
        xs.append(x); x += a

    def streif(fx=0.0, fy=0.0):                            # fx, fy: Bruchteile eines Punktes, damit die Vergleichsbilder genau aufliegen
        S = _streifen(im, c + (fx - lang / 2 - R - 2) / k, c + (fx + lang / 2 + R + 2) / k, y + (fy - OBEN - R) / k, y + (fy + UNTEN + R) / k, k, gruen)
        return S if S and S[0] >= lang + 2 * R and S[1] >= OBEN + UNTEN + 2 * R - 1 else None

    def probe(S, dx, dy, alle=False):
        w, _h, v = S
        su, mi, tx, F = 0.0, 1.0, "", []
        for ch, x0 in zip(muster, xs):
            px, py = int(round(x0)) + dx, R + ob + dy
            if ch != "d":
                g = _gleich(_aus(v, w, px, py, len(Z[ch]) // bh, bh), Z[ch])
                tx += ch
                su += g
                continue
            f = _aus(v, w, px, py, len(Z["0"]) // bh, bh)
            L = sorted(((_gleich(f, Z[z]), z) for z in "0123456789"), reverse=True)
            g = L[0][0]
            tx += L[0][1]
            su += g
            mi = min(mi, g if g - L[1][0] > 0.012 else min(g, 0.3))
            if alle:
                F.append([(z, round(q, 3)) for q, z in L if g - q < 0.09][:4])
        return su / len(muster), mi, tx, F
    m = merk.get(art)
    if m and m[0] == im.size:
        S = streif(m[3], m[4])
        r = probe(S, m[1], m[2], True) if S else (0.0, 0.0, "", [])
        if r[0] > 0.8:
            return r[2], r[0], r[1], r[3]
    S = streif()
    if not S:
        return "", 0.0, 0.0, []
    g, dx, dy = max((probe(S, dx, dy)[0], dx, dy) for dx in range(-R + 1, R, 2) for dy in range(-R + 1, R, 2))
    fx = fy = 0.0
    if g > 0.35:
        g, dx, dy = max((probe(S, dx + a, dy + b)[0], dx + a, dy + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if abs(dx + a) <= R and abs(dy + b) <= R)
    if g > 0.6:
        for ax in (0, 1):
            L = [(g, fx, fy, S)]
            for f in (-0.5, -0.25, 0.25, 0.5):
                q = streif(f if not ax else fx, f if ax else fy)
                if q:
                    L.append((probe(q, dx, dy)[0], f if not ax else fx, f if ax else fy, q))
            g, fx, fy, S = max(L, key=lambda z: z[0])
    r = probe(S, dx, dy, True)
    if r[0] > 0.72:
        merk[art] = (im.size, dx, dy, fx, fy)
    return r[2], r[0], r[1], r[3]


_MERK = {}


def uhr(im, offen=None):
    """-> {"left": Restzeit in s | None, "el": vergangene s | None, "ges": Gesamtzeit unten in s | None, "sure": beide passen zusammen, "g": (guete oben, guete unten), "t": (gelesen oben, unten)}
    v2.6: Solange das Spiel das Replay noch laedt, waechst die Gesamtzeit (55:30, 56:30 … 60:00) und die Restzeit oben zaehlt bis zum bisher Geladenen -> gerechnet wird mit der Gesamtzeit aus der Leiste."""
    offen = offen or {}
    out = {"left": None, "el": None, "ges": None, "sure": False, "g": [0.0, 0.0], "t": ["", ""]}
    A, B, ges = [], [], []                                 # moegliche Lesarten: (abzug, sekunden)

    def lesarten(F, zahl, gut):
        """Unklare Stellen (8 oder 0?) offen lassen: alle Lesarten mit ihrem Rueckstand, beste zuerst"""
        L = [(0.0, "")]
        for f in F:
            L = sorted((ab + f[0][1] - q, tx + z) for ab, tx in L for z, q in f)[:24]
        o = []
        for ab, tx in L:
            w = zahl(tx)
            if w is not None and gut(w):
                o.append((ab, w))
        return o
    if offen.get("c", True):
        t, g, _m, F = _ziffern(im, "dd:dd:dd", C_GR, C_Y, "S", False, _MERK)
        out["g"][0], out["t"][0] = round(g, 2), t
        if g > 0.7:
            A = lesarten(F, lambda z: int(z[:2]) * 3600 + int(z[2:4]) * 60 + int(z[4:]) if int(z[2:4]) < 60 and int(z[4:]) < 60 else None, lambda w: w <= 3660)
    if offen.get("b", True):
        t, g, _m, F = _ziffern(im, "dd:dd/dd:dd", B_GR, B_Y, "R", True, _MERK)
        out["g"][1], out["t"][1] = round(g, 2), t
        if g > 0.7:
            ges = lesarten(F[4:], lambda z: int(z[:2]) * 60 + int(z[2:]) if int(z[2:]) < 60 else None, lambda w: 60 <= w <= 3700)
            ges = [q for q in ges if q[0] < 0.03][:4]
            if ges:
                B = lesarten(F[:4], lambda z: int(z[:2]) * 60 + int(z[2:]) if int(z[2:]) < 60 else None, lambda w: w <= ges[0][1] + 1)
    P = sorted((a + b + c, x, y, g) for a, x in A for b, y in B for c, g in ges if abs(x + y - g) <= 1)      # beide Uhren zusammen muessen die Gesamtzeit ergeben
    if P and P[0][0] < 0.12:
        out["left"], out["el"], out["ges"], out["sure"] = P[0][1], P[0][2], P[0][3], True
        return out
    if ges and ges[0][1] < 3000:                           # so kurz geladen glauben wir es nur, wenn beide Uhren zusammenpassen
        ges, B = [], []
    klar = lambda L: bool(L) and L[0][0] < 0.02 and (len(L) < 2 or L[1][0] - L[0][0] > 0.012)
    a, b = klar(A), klar(B)
    if a and b:                                            # widersprechen sich -> nur glauben, wenn eine viel deutlicher ist
        if abs(out["g"][0] - out["g"][1]) < 0.08:
            return out
        a, b = out["g"][0] > out["g"][1], out["g"][1] > out["g"][0]
    if a:
        out["left"] = A[0][1]
    if b:
        out["el"], out["ges"] = B[0][1], ges[0][1]
    return out


def _klammern(S):
    """Stellen, an denen „[“ steht (fett, weiss) -> [(guete, x, y)]"""
    w, h, v = S
    kl = _satz("[", "S")
    bw, bh, ob = 9, 28, 1
    t = _norm(_aus(kl[2], kl[0], 1, ob, bw, bh))
    P = []
    for y in range(0, h - bh + 1, 2):
        for x in range(0, w - 60):
            if v[(y + 14) * w + x + 3] < 90 and v[(y + 14) * w + x + 4] < 90:      # kein heller Strich -> gar nicht erst vergleichen
                continue
            g = _gleich(_aus(v, w, x, y, bw, bh), t)
            if g > 0.55:
                P.append((g, x, y))
    P.sort(reverse=True)
    out = []
    for p in P:
        if all(abs(p[1] - q[1]) > 4 for q in out):
            out.append(p)
        if len(out) >= 4:
            break
    return [(g, x - 1, y - ob) for g, x, y in out]


def _lies(S, P):
    """Text zwischen „[“ und „]“ frei lesen (auch fuer Matches, die nicht auf dem PC liegen) -> (text, guete)"""
    w, h, v = S
    T = _laden()["t"]["S"]
    kl = _satz("]", "S")
    bw, bh, ob = 9, 28, 1
    zu = _norm(_aus(kl[2], kl[0], 1, ob, bw, bh))
    key = "lies"
    if key not in _G["v"]:
        L = []
        for c in T:
            if c in "[]|'`.,:;_\"":
                continue
            V = _satz(c, "S")
            cb = max(6, int(round(T[c][0])))
            L.append((c, T[c][0], cb, _norm(_aus(V[2], V[0], 2, 2, cb, 26))))
        _G["v"][key] = L
    best = ("", 0.0)
    for _g, x, y in P[:2]:
        a = x + 2 + T["["][0]                              # hier beginnt das erste Zeichen
        E = sorted(((_gleich(_aus(v, w, q, y + ob, bw, bh), zu), q) for q in range(int(a) + 14, min(int(a) + 105, w - bw)) if 0 <= y + ob <= h - bh), reverse=True)[:3]
        for ge, q in E:
            if ge < 0.6:
                break
            ende = q + 1.0
            Z, fertig, cache = {0: (0.0, a, "")}, [], {}
            for _n in range(7):
                N = {}
                for su, x0, tx in Z.values():
                    px = int(round(x0))
                    if px not in cache:
                        cache[px] = [(c, ad, cb, _gleich(_aus(v, w, px, y + 2, cb, 26), t)) for c, ad, cb, t in _G["v"][key] if px + cb <= w and 0 <= y + 2 <= h - 26]
                    for c, ad, cb, g in cache[px]:
                        if g < 0.45 or x0 + ad > ende + 2.2:
                            continue
                        n = (su + g * ad, x0 + ad, tx + c)
                        if abs(n[1] - ende) <= 2.2:
                            fertig.append((n[0] / (n[1] - a), n[2]))
                        k = int(round(n[1]))
                        if k not in N or n[0] / (n[1] - a) > N[k][0] / (N[k][1] - a):
                            N[k] = n
                Z = N
                if not Z:
                    break
            if fertig:
                g, tx = max(fertig)
                if g > best[1]:
                    best = (tx, round(g, 3))
    return best


def kuerzel(im, tags, offen=None, frei=True):
    """Welche Kuerzel stehen links und rechts? tags: moegliche Kuerzel -> ({kuerzel: guete}, {kuerzel: guete}, (frei gelesen links, rechts))"""
    u, c = _mass(im)
    k = NORM / (T_GR * u)
    out, les = [], []
    for s in "lr":
        G = {}
        out.append(G); les.append(("", 0.0))
        if offen and not offen.get(s, True):
            continue
        a, b = T_X[s]
        S = _streifen(im, max(0.0, c + a * u), min(float(im.size[0]), c + b * u), T_Y * u - (OBEN + 8) / k, T_Y * u + (UNTEN + 8) / k, k)
        if not S:
            continue
        w, h, v = S
        P = _klammern(S)
        if frei:
            les[-1] = _lies(S, P)
        for t in tags:
            V = _satz("[" + t + "]", "S")
            if not V:
                continue
            bw, bh = V[0] - 2, 26
            kk = ("k", t)
            if kk not in _G["v"]:
                _G["v"][kk] = _norm(_aus(V[2], V[0], 1, 2, bw, bh))
            n, best = _G["v"][kk], 0.0
            for _g, x, y in P:
                for dx, dy in ((0, 0), (0, 1), (0, -1), (1, 0), (-1, 0)):
                    X, Y = x + 1 + dx, y + 2 + dy
                    if X < 0 or Y < 0 or X + bw > w or Y + bh > h:
                        continue
                    g = _gleich(_aus(v, w, X, Y, bw, bh), n)
                    if g > best:
                        best = g
                    elif g < 0.3 and not dx and not dy:
                        break                              # passt gar nicht -> naechste Stelle
            G[t] = round(best, 3)
    return out[0], out[1], les


def _gruppen(S, y0, y1, hell, luecke):
    """Zusammenhaengende helle Spalten -> [(von, bis)]"""
    w, h, v = S
    an = [max(v[y * w + x] for y in range(y0, y1)) > hell for x in range(w)]
    out, a, l = [], None, 0
    for x, z in enumerate(an + [False] * (luecke + 1)):
        if z:
            if a is None:
                a = x
            l = x
        elif a is not None and x - l > luecke:
            out.append((a, l + 1)); a = None
    return out


def _wort(S, a, b, zeichen, art="S"):
    """Ein Wort zwischen den Spalten a und b frei lesen -> (text, guete)"""
    w, h, v = S
    T = _laden()["t"][art]
    key = ("wort", art, zeichen)
    if key not in _G["v"]:
        L = []
        for c in zeichen:
            V = _satz(c, art)
            cb = max(5, int(round(T[c][0])))
            L.append((c, T[c][0], cb, _norm(_aus(V[2], V[0], 2, 2, cb, 27))))
        _G["v"][key] = L
    best = ("", 0.0)
    for dy in range(0, max(1, h - 28)):
        for start in (a - 1.0, a - 2.0, a, a - 3.0):
            if start < 0:
                continue
            Z, cache, fertig = {0: (0.0, start, "")}, {}, []
            for _n in range(16):
                N = {}
                for su, x0, tx in Z.values():
                    px = int(round(x0))
                    if px not in cache:
                        cache[px] = [(c, ad, _gleich(_aus(v, w, px, dy, cb, 27), t)) for c, ad, cb, t in _G["v"][key] if px + cb <= w]
                    for c, ad, g in cache[px]:
                        if g < 0.4 or x0 + ad > b + 3.5:
                            continue
                        n = (su + g * ad, x0 + ad, tx + c)
                        if n[1] >= b - 0.5:
                            fertig.append((n[0] / (n[1] - start), n[2]))
                        q = int(round(n[1]))
                        if q not in N or n[0] > N[q][0]:
                            N[q] = n
                Z = N
                if not Z:
                    break
            if fertig:
                g, tx = max(fertig)
                if g > best[1]:
                    best = (tx, g)
    return best[0], round(best[1], 3)


_ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!'-0123456789"


def meldung(im, tags=("", ""), frei=True):
    """Skill-Meldung oben im Bild („[S79]Name / Hidden Sentry“) -> None oder {"name", "skill": Nummer | None, "team": 0 links | 1 rechts | None, "g": guete}"""
    u, c = _mass(im)
    k = NORM / (M_GR * u)
    y = M_Y * u
    S = _streifen(im, c - 0.36 * u, c + 0.40 * u, y - (OBEN + 3) / k, y + (UNTEN + 3) / k, k, "gold")
    if not S:
        return None
    w, h, v = S
    best = None
    for a, b in _gruppen(S, 9, 25, 105, 11):
        if not 34 <= b - a <= 330:
            continue
        for name, nr in SKILLS.items():
            V = _satz(name, "S")
            if abs((V[0] - 4) - (b - a)) > 6:
                continue
            kk = ("m", name)
            bw = V[0] - 2
            if kk not in _G["v"]:
                _G["v"][kk] = _norm(_aus(V[2], V[0], 1, 3, bw, 25))
            for x in range(a - 4, a + 3):
                for yy in range(3, 10):
                    if x < 0 or x + bw > w or yy + 25 > h:
                        continue
                    g = _gleich(_aus(v, w, x, yy, bw, 25), _G["v"][kk])
                    if best is None or g > best[0]:
                        best = (g, name, nr, a, b)
        if frei and (best is None or best[0] < 0.6):
            P = [(p, q) for p, q in _gruppen(S, 9, 25, 105, 3) if p >= a - 1 and q <= b + 1]
            W = [_wort(S, p, q, _ABC) for p, q in _worte(P)]
            if W and min(x[1] for x in W) > 0.66 and sum(len(x[0]) for x in W) >= 4:
                best = (min(x[1] for x in W), " ".join(x[0] for x in W), None, a, b)
    if not best or best[0] < 0.6:
        return None
    g, name, nr, a, b = best
    if nr is None:                                         # fast richtig gelesen („Hidden Bentry“)
        from difflib import get_close_matches
        q = get_close_matches(name, list(SKILLS), 1, 0.82)
        if q:
            name, nr = q[0], SKILLS[q[0]]
    # Welches Team? Zuerst das Kuerzel davor, sonst die Farbe des Bands
    team, tg = None, [0.0, 0.0]
    k2 = NORM / (N_GR * u)
    xm = c - 0.36 * u + (a + b) / 2.0 / k
    Q = _streifen(im, xm - 0.2 * u, xm + 0.1 * u, N_Y * u - (OBEN + 4) / k2, N_Y * u + (UNTEN + 4) / k2, k2)
    if Q:
        for i, t in enumerate(tags[:2]):
            V = _satz("[" + t + "]", "R") if t else None
            if not V:
                continue
            n = _norm(_aus(V[2], V[0], 1, 2, V[0] - 2, 26))
            for x in range(0, Q[0] - V[0]):
                if Q[2][16 * Q[0] + x + 3] < 90 and Q[2][16 * Q[0] + x + 4] < 90 and Q[2][16 * Q[0] + x + 2] < 90:
                    continue
                for yy in range(3, 10):
                    if yy + 26 <= Q[1]:
                        tg[i] = max(tg[i], _gleich(_aus(Q[2], Q[0], x, yy, V[0] - 2, 26), n))
        if max(tg) > 0.7 and abs(tg[0] - tg[1]) > 0.04:
            team = 0 if tg[0] > tg[1] else 1
    x0, x1 = c - 0.36 * u + (a - 26) / k, c - 0.36 * u + (a - 5) / k
    r, _gr, bl = im.crop((int(max(0, x0)), int(y - 14 / k), int(max(2, x1)), int(y - 2 / k))).convert("RGB").resize((1, 1), Image.BOX).getpixel((0, 0))
    if team is None:
        team = 0 if bl > r + 25 else 1 if r > bl + 110 else None
    return {"name": name, "skill": nr, "team": team, "g": round(g, 2), "tag": [round(x, 2) for x in tg], "x": round((a + b) / 2.0 / k / u - 0.36, 3), "farbe": (r, _gr, bl)}


def _worte(P):
    """Buchstaben-Gruppen zu Woertern verbinden (Abstand unter 5 Normpunkten = gleiches Wort)"""
    out = []
    for p, q in P:
        if out and p - out[-1][1] < 5:
            out[-1] = (out[-1][0], q)
        else:
            out.append((p, q))
    return out


def punkte(im):
    """Punktestand oben neben den Schwertern -> ([links | None, rechts | None], (gelesen, gelesen))"""
    u, c = _mass(im)
    k = NORM / (P_GR * u)
    out, tx = [], []
    for a, b, art in ((-0.125, -0.0108, "blau"), (0.0108, 0.125, "rot")):
        S = _streifen(im, c + a * u, c + b * u, P_Y * u - (OBEN + 2) / k, P_Y * u + (UNTEN + 1) / k, k, art)
        t, z = "", None
        if S:
            G = [(p, q) for p, q in _gruppen(S, 10, 24, 150, 5) if q - p >= 3]
            if G:
                p, q = max(G, key=lambda g: g[1] - g[0])
                t, g = _wort(S, p, q, "0123456789,.KM")
                m = re.match(r"^(\d{1,3}(?:[.,]\d{3})*|\d+)$", t)
                if g > 0.72 and m:
                    z = int(re.sub(r"\D", "", t))
                elif g > 0.72 and re.match(r"^\d+(?:[.,]\d+)?[KM]$", t):
                    z = int(float(t[:-1].replace(",", ".")) * (1000 if t[-1] == "K" else 1000000))
                t = "%s (%.2f)" % (t, g)
        out.append(z); tx.append(t)
    return out, tuple(tx)


def paarung(im, matches, offen=None):
    """Welche Matches passen zu den Kuerzeln im Bild? -> ([match-id, neuestes zuerst], (kuerzel links, rechts) wie gelesen, info)"""
    M = []
    for m in matches:
        al = m.get("al") or []
        if len(al) >= 2:
            M.append((m, str(al[0].get("tag") or "").strip(), str(al[1].get("tag") or "").strip()))
    L, R, les = kuerzel(im, sorted({t for x in M for t in x[1:] if t}), offen)
    tx = tuple(t if g >= 0.7 else "" for t, g in les)
    top = lambda G: max(G.items(), key=lambda x: x[1]) if G else ("", 0.0)
    info = "links %s %.2f (gelesen %s), rechts %s %.2f (gelesen %s)" % (top(L) + (tx[0] or "-",) + top(R) + (tx[1] or "-",))
    gut = lambda G, t, le: t in G and (G[t] >= 0.8 or (G[t] >= 0.62 and le == t)) and not (le and le != t and le in G and G[le] > G[t])
    P = {}
    for m, a, b in M:
        for x, y in ((a, b), (b, a)):
            if gut(L, x, tx[0]) and gut(R, y, tx[1]):
                s = L[x] + R[y] + 0.05 * (tx[0] == x) + 0.05 * (tx[1] == y)
                k = tuple(sorted((a, b)))
                P[k] = max(P.get(k, 0), s)
    Q = sorted(((s, k) for k, s in P.items()), reverse=True)
    if not Q or (len(Q) > 1 and Q[0][0] - Q[1][0] < 0.025):      # zwei Paarungen gleich gut -> lieber nichts behaupten
        return [], tx, info
    k = Q[0][1]
    if any(t and t not in k and g > 0.85 for t, g in les) and Q[0][0] < 1.85:      # im Bild steht klar ein anderes Kuerzel (dieses Match liegt nicht auf dem PC)
        return [], tx, info
    ids = sorted((m for m, a, b in M if tuple(sorted((a, b))) == k), key=lambda m: -(m.get("t0") or (m.get("mt") or 0) * 1000))
    return [m["id"] for m in ids], tx, info


_TAB = {"S":{"!":[9.527,27,0,0],"\"":[15.145,38,27,0],"#":[14.615,37,65,0],"$":[14.615,37,102,0],"%":[23.664,55,139,0],"&":[18.553,45,194,0],"'":[8.424,25,239,0],"(":[9.6,27,264,0],")":[9.6,27,291,0],"*":[12.695,33,318,0],"+":[14.615,37,351,0],",":[8.424,25,388,0],"-":[9.191,26,413,0],".":[8.424,25,439,0],"/":[9.24,26,464,0],"0":[14.615,37,490,0],"1":[14.615,37,527,0],"2":[14.615,37,564,0],"3":[14.615,37,601,0],"4":[14.615,37,638,0],"5":[14.615,37,675,0],"6":[14.615,37,712,0],"7":[14.615,37,749,0],"8":[14.615,37,786,0],"9":[14.615,37,823,0],":":[8.424,25,860,0],";":[8.424,25,885,0],"<":[14.615,37,910,0],"=":[14.615,37,947,0],">":[14.615,37,984,0],"?":[12.863,34,1021,0],"@":[24.984,58,1055,0],"A":[15.84,40,1113,0],"B":[16.68,41,1153,0],"C":[16.008,40,1194,0],"D":[17.496,43,1234,0],"E":[15.119,38,1277,0],"F":[14.496,37,1315,0],"G":[17.592,43,1352,0],"H":[18.576,45,1395,0],"I":[8.4,25,1440,0],"J":[14.064,36,1465,0],"K":[16.992,42,1501,0],"L":[14.352,37,1543,0],"M":[21.049,50,1580,0],"N":[18.336,45,1630,0],"O":[18.863,46,1675,0],"P":[16.488,41,0,1],"Q":[18.863,46,41,1],"R":[16.992,42,87,1],"S":[15.336,39,129,1],"T":[15.359,39,168,1],"U":[18.312,45,207,1],"V":[15.432,39,252,1],"W":[22.439,53,291,1],"X":[15.768,40,344,1],"Y":[14.592,37,384,1],"Z":[14.855,38,421,1],"[":[9.6,27,459,1],"\\":[9.24,26,486,1],"]":[9.6,27,512,1],"^":[14.615,37,539,1],"_":[13.729,35,576,1],"`":[15.287,39,611,1],"a":[14.545,37,650,1],"b":[15.793,40,687,1],"c":[12.889,34,727,1],"d":[15.793,40,761,1],"e":[14.305,37,801,1],"f":[9.553,27,838,1],"g":[14.783,38,865,1],"h":[15.793,40,903,1],"i":[7.703,23,943,1],"j":[7.752,24,966,1],"k":[15.217,38,990,1],"l":[7.969,24,1028,1],"m":[23.641,55,1052,1],"n":[15.793,40,1107,1],"o":[15.287,39,1147,1],"p":[15.793,40,1186,1],"q":[15.793,40,1226,1],"r":[11.137,30,1266,1],"s":[12.24,32,1296,1],"t":[10.68,29,1328,1],"u":[15.695,39,1357,1],"v":[14.568,37,1396,1],"w":[21.527,51,1433,1],"x":[14.352,37,1484,1],"y":[14.496,37,1521,1],"z":[12.768,34,1558,1],"{":[9.6,27,1592,1],"|":[7.465,23,1619,1],"}":[9.6,27,1642,1],"~":[14.615,37,1669,1]},"R":{"!":[7.752,24,0,2],"\"":[11.377,31,24,2],"#":[13.32,35,55,2],"$":[13.32,35,90,2],"%":[22.104,52,125,2],"&":[16.32,41,177,2],"'":[6.672,21,218,2],"(":[8.111,24,239,2],")":[8.111,24,263,2],"*":[11.207,30,287,2],"+":[13.32,35,317,2],",":[6.672,21,352,2],"-":[8.328,25,373,2],".":[6.672,21,398,2],"/":[9.408,27,419,2],"0":[13.32,35,446,2],"1":[13.32,35,481,2],"2":[13.32,35,516,2],"3":[13.32,35,551,2],"4":[13.32,35,586,2],"5":[13.32,35,621,2],"6":[13.32,35,656,2],"7":[13.32,35,691,2],"8":[13.32,35,726,2],"9":[13.32,35,761,2],":":[6.672,21,796,2],";":[6.672,21,817,2],"<":[13.32,35,838,2],"=":[13.32,35,873,2],">":[13.32,35,908,2],"?":[11.377,31,943,2],"@":[22.703,53,974,2],"A":[14.592,37,1027,2],"B":[15.768,40,1064,2],"C":[15.312,39,1104,2],"D":[16.512,41,1143,2],"E":[14.137,36,1184,2],"F":[13.248,34,1220,2],"G":[16.535,41,1254,2],"H":[17.473,43,1295,2],"I":[7.031,22,1338,2],"J":[12.84,34,1360,2],"K":[15.504,39,1394,2],"L":[13.031,34,1433,2],"M":[19.488,47,1467,2],"N":[17.352,43,1514,2],"O":[17.809,44,1557,2],"P":[15.191,38,0,3],"Q":[17.809,44,38,3],"R":[15.24,38,82,3],"S":[14.305,37,120,3],"T":[14.377,37,157,3],"U":[17.305,43,194,3],"V":[13.801,36,237,3],"W":[21.072,50,273,3],"X":[13.752,36,323,3],"Y":[12.744,33,359,3],"Z":[14.473,37,392,3],"[":[8.111,24,429,3],"\\":[9.408,27,453,3],"]":[8.111,24,480,3],"^":[13.32,35,504,3],"_":[13.416,35,539,3],"`":[14.545,37,574,3],"a":[13.512,35,611,3],"b":[14.832,38,646,3],"c":[12.24,32,684,3],"d":[14.881,38,716,3],"e":[13.297,35,754,3],"f":[7.801,24,789,3],"g":[13.535,35,813,3],"h":[14.568,37,848,3],"i":[6.6,21,885,3],"j":[6.6,21,906,3],"k":[13.248,34,927,3],"l":[6.816,22,961,3],"m":[22.225,52,983,3],"n":[14.641,37,1035,3],"o":[14.545,37,1072,3],"p":[14.881,38,1109,3],"q":[14.881,38,1147,3],"r":[9.312,27,1185,3],"s":[11.232,30,1212,3],"t":[9.049,26,1242,3],"u":[14.568,37,1268,3],"v":[12.504,33,1305,3],"w":[19.248,46,1338,3],"x":[11.951,32,1384,3],"y":[12.504,33,1416,3],"z":[11.4,31,1449,3],"{":[8.111,24,1480,3],"|":[6.48,21,1504,3],"}":[8.111,24,1525,3],"~":[13.32,35,1549,3]}}
_PNG = (
    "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")
