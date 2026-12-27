# -*- coding: utf-8 -*-
"""Wiz fan Club App – Baukasten fuer die Seiten der neuen Oberflaeche.

Die Seiten in rok_app.py beschreiben, WAS zu sehen ist (Karte, Text, Knopf, Schalter …) und was beim Klick passiert.
Frueher hat Tkinter das gezeichnet. Hier entsteht daraus eine fertige Beschreibung (JSON), die das neue Fenster
ueber die Grafikkarte zeichnet (app/ui/seiten.js). Die Logik der Seiten bleibt dadurch dieselbe, nichts geht verloren.

    V            ein Element der Seite (Rahmen, Text, Knopf …); versteht dieselben Aufrufe wie das alte Fenster
    Seite        die Wurzel: verteilt Nummern, merkt sich Klicks und baut die Beschreibung
    einbauen()   schaltet die Weiche: gehoert das Eltern-Element zu einer neuen Seite, entsteht ein V, sonst wie bisher ein echtes Tk-Element
"""
import itertools
import os
import re
import time
import tkinter as _tk

TclError = _tk.TclError
R = None                    # rok_app (setzt einbauen())
CTX = {"on": False, "ui": None}       # laeuft gerade ein Klick aus dem neuen Fenster?


def _num(v, d=0):
    try:
        return float(str(v))
    except (TypeError, ValueError):
        return d


def lpx(v):
    """Bildschirm-Pixel -> logische Pixel (die Groesse stellt das neue Fenster selbst ein)."""
    return int(round(_num(v) / (R.SCALE if R else 1)))


def _pad(v):
    if isinstance(v, (tuple, list)):
        a = [lpx(x) for x in v] + [0, 0]
        return a[0], a[1]
    n = lpx(v)
    return n, n


class Ev:
    """Klick / Taste, so wie es die Seiten von Tkinter kennen."""

    def __init__(self, w, **k):
        self.widget, self.x, self.y, self.x_root, self.y_root = w, 0, 0, 0, 0
        self.width = self.height = self.state = self.keycode = self.delta = 0
        self.keysym = self.char = ""
        self.__dict__.update(k)


class V:
    kind = "f"
    WATCH = ()                 # Eigenschaften, die sich direkt aendern lassen (b.text = …)

    def __init__(self, parent, **o):
        self.__dict__["_ok"] = True
        self.master, self.r = parent, parent.r
        self.kids, self.o, self.slaves, self.mgr, self.ev, self.cols = [], {}, [], None, {}, {}
        self.n = self.r.neu(self)
        parent.kids.append(self)
        self.configure(**o)

    # ---- Eigenschaften
    def configure(self, cnf=None, **o):
        self._leb()
        if cnf:
            o = dict(cnf, **o)
        if o:
            self.o.update(o)
            self.r.dirty = True
    config = configure

    def cget(self, k):
        k = {"background": "bg", "foreground": "fg"}.get(k, k)
        if k in self.o:
            return self.o[k]
        if k == "bg":
            return self.master.cget("bg") if self.master is not self else R.C["bg"]
        return "" if k not in ("width", "height", "padx", "pady", "wraplength") else 0
    __getitem__ = cget

    def __setitem__(self, k, v):
        self.configure(**{k: v})

    def keys(self):
        return list(self.o)

    def _leb(self):
        if not self._ok:
            raise TclError("Element gibt es nicht mehr")

    def __bool__(self):
        return True

    def __str__(self):
        return ".v%s" % self.n

    # ---- Anordnung
    def _weg(self):
        if self.mgr:
            p = self.mgr[2]
            p.slaves = [s for s in p.slaves if s is not self]
            self.mgr = None
            self.r.dirty = True

    def _dran(self, how, k):
        self._leb()
        p = k.pop("in_", None) or self.master
        vor, nach = k.pop("before", None), k.pop("after", None)
        self._weg()
        i = len(p.slaves)
        if vor is not None and vor in p.slaves:
            i = p.slaves.index(vor)
        elif nach is not None and nach in p.slaves:
            i = p.slaves.index(nach) + 1
        p.slaves.insert(i, self)
        self.mgr = (how, k, p)
        self.r.dirty = True

    def pack(self, cnf=None, **k):
        self._dran("p", dict(cnf or {}, **k))
    pack_configure = pack

    def grid(self, cnf=None, **k):
        self._dran("g", dict(cnf or {}, **k))
    grid_configure = grid

    def place(self, cnf=None, **k):
        self._dran("p", {})
    place_configure = place

    def pack_forget(self):
        self._weg()
    grid_forget = grid_remove = place_forget = pack_forget

    def grid_info(self):
        return dict(self.mgr[1], row=self.mgr[1].get("row", 0), column=self.mgr[1].get("column", 0)) if self.mgr and self.mgr[0] == "g" else {}

    def pack_info(self):
        return dict(self.mgr[1]) if self.mgr and self.mgr[0] == "p" else {}

    def winfo_manager(self):
        return {"p": "pack", "g": "grid"}.get(self.mgr[0], "") if self.mgr else ""

    def columnconfigure(self, i, weight=None, **k):
        for j in (i if isinstance(i, (tuple, list)) else (i,)):
            if weight is not None:
                self.cols[j] = weight
        self.r.dirty = True
    grid_columnconfigure = columnconfigure

    def rowconfigure(self, *a, **k):
        pass
    grid_rowconfigure = pack_propagate = grid_propagate = rowconfigure

    # ---- Leben
    def destroy(self):
        if not self._ok:
            return
        self._weg()
        for k in list(self.kids):
            k.destroy()
        self.__dict__["_ok"] = False
        if self.master is not self and self in self.master.kids:
            self.master.kids.remove(self)
        self.r.w.pop(self.n, None)
        self.r.dirty = True

    def winfo_exists(self):
        return 1 if self._ok else 0

    def winfo_ismapped(self):
        return 1 if self._ok and self.mgr else 0
    winfo_viewable = winfo_ismapped

    def winfo_children(self):
        self._leb()
        return list(self.kids)

    def winfo_toplevel(self):
        return self.r

    def winfo_width(self):
        self._leb()
        return R.px(self.o.get("_w", 900))

    def winfo_height(self):
        return int(_num(self.o.get("height"), 40))

    def winfo_reqwidth(self):
        return int(_num(self.o.get("width"), 200))

    def winfo_reqheight(self):
        return int(_num(self.o.get("height"), 40))

    def winfo_rootx(self):
        return 0
    winfo_rooty = winfo_x = winfo_y = winfo_id = winfo_rootx

    def winfo_screenwidth(self):
        return R.CORE.root.winfo_screenwidth()

    def winfo_screenheight(self):
        return R.CORE.root.winfo_screenheight()

    def _nix(self, *a, **k):
        return None
    update_idletasks = update = lift = lower = tkraise = focus_force = grab_set = grab_release = focus_get = _nix
    title = geometry = transient = resizable = minsize = attributes = overrideredirect = protocol = withdraw = deiconify = iconbitmap = wm_attributes = _nix

    def focus_set(self):
        self.r.focus = self.n
        self.r.dirty = True
    focus = focus_set

    # ---- Zeit
    def after(self, ms, fn=None, *a):
        def f():
            if self._ok:
                fn(*a)
                self.r.ui.touch()
        return R.CORE.root.after(ms, f)

    def after_idle(self, fn, *a):
        return self.after(1, fn, *a)

    def after_cancel(self, j):
        R.CORE.root.after_cancel(j)

    # ---- Ereignisse
    def bind(self, seq=None, fn=None, add=None):
        self._leb()
        if seq and fn:
            if add:
                self.ev.setdefault(seq, []).append(fn)
            else:
                self.ev[seq] = [fn]
            if seq == "<Configure>":
                self.after(1, lambda: fn(Ev(self, width=self.winfo_width(), height=self.winfo_height())))
            self.r.dirty = True
        return "b"

    def unbind(self, seq, _id=None):
        self.ev.pop(seq, None)

    def bind_all(self, *a, **k):
        pass

    def fire(self, seqs, e=None):
        hit = False
        for s in seqs:
            for f in list(self.ev.get(s, ())):
                hit = True
                if f(e or Ev(self)) == "break":
                    return True
        return hit

    CLICK = ("<Button-1>", "<ButtonPress-1>", "<ButtonRelease-1>", "<Double-Button-1>")

    def event(self, e, g):
        """Ereignis aus dem Fenster."""
        if e == "click":
            self.fire(self.CLICK, Ev(self, x=R.px(_num(g.get("x"))), y=R.px(_num(g.get("y")))))
        elif e == "menu":
            self.fire(("<Button-3>",))
        elif e == "size":
            if self.o.get("_w") != int(_num(g.get("v"), 900)):
                self.o["_w"] = int(_num(g.get("v"), 900))
                self.fire(("<Configure>",), Ev(self, width=self.winfo_width(), height=self.winfo_height()))
        elif e == "key":
            self.fire(("<KeyPress>", "<Key>"), taste(self, g))

    # ---- Beschreibung fuer das Fenster
    def style(self, s):
        return s

    def node(self):
        d = {"k": self.kind}
        fl = "".join(c for c, q in (("c", self.CLICK), ("r", ("<Button-3>",)), ("w", ("<Configure>",)), ("t", ("<KeyPress>", "<Key>"))) if any(self.ev.get(x) for x in q))
        if fl or self.n in self.r.act:
            d["n"] = self.n
        if fl:
            d["e"] = fl
        self.data(d)
        return d

    def data(self, d):
        d["c"] = anordnen(self)


# ---------------------------------------------------------------- Farben und Schrift -> Namen, die das Fenster in seinen Farben zeichnet
_NAMES = ("text", "muted", "dim", "gold", "gold2", "good", "bad", "gold_dim", "card", "card2", "bg", "line", "line2", "input", "side")


def farbe(c):
    if not c:
        return None
    c = str(c).lower()
    for k in _NAMES:
        if str(R.C.get(k, "")).lower() == c:
            return k
    return {"#fb923c": "warn", "#fbbf24": "warn", "#c084fc": "acc"}.get(c, c if c.startswith("#") and len(c) == 7 else None)


def schrift(f):
    """(Familie, Groesse, fett) -> (Groesse, fett, Ziffern)"""
    if f is None or f == "":
        return 10, False, False
    if isinstance(f, (tuple, list)):
        return abs(int(_num(f[1], 10))) if len(f) > 1 else 10, len(f) > 2 and "bold" in str(f[2]), f[0] == R.MONO
    try:
        a = f.actual()
        return abs(int(a["size"])), a["weight"] == "bold", a["family"] == R.MONO
    except Exception:
        return 10, False, False


def _aussen(w):
    """Abstaende und Ausrichtung eines Elements in seiner Reihe / Spalte."""
    k = w.mgr[1]
    (l, r), (t, b) = _pad(k.get("padx", 0)), _pad(k.get("pady", 0))
    return l, t, r, b


def anordnen(p):
    """Kinder von p in verschachtelte Spalten und Reihen uebersetzen (genau die Regeln, nach denen Tkinter „pack“ und „grid“ anordnet)."""
    S = [s for s in p.slaves if s._ok and s.mgr]
    if not S:
        return []
    if S[0].mgr[0] == "g":
        out = []
        for s in S:
            if s.mgr[0] != "g":
                continue
            k, st = s.mgr[1], str(s.mgr[1].get("sticky", ""))
            d = {"d": s.node(), "r": int(k.get("row", 0)), "o": int(k.get("column", 0))}
            for a, b in (("rs", "rowspan"), ("cs", "columnspan")):
                if int(k.get(b, 1)) > 1:
                    d[a] = int(k[b])
            m = _aussen(s)
            if any(m):
                d["m"] = m
            if not ("e" in st and "w" in st):
                d["j"] = "s" if "w" in st else "e" if "e" in st else "c"
            out.append(d)
        n = max(x["o"] + x.get("cs", 1) for x in out)
        return [{"d": {"k": "g", "w": [p.cols.get(i, 0) for i in range(n)], "c": out}, "a": "f"}]

    def bau(L):
        s0 = L[0].mgr[1].get("side", "top")
        senk = s0 in ("top", "bottom")
        i = 0
        while i < len(L) and (L[i].mgr[1].get("side", "top") in ("top", "bottom")) == senk:
            i += 1
        vorn, hint = [], []
        for w in L[:i]:
            k = w.mgr[1]
            f, an = str(k.get("fill", "")), str(k.get("anchor", "center")).replace("center", "")
            d = {"d": w.node()}
            m = _aussen(w)
            if any(m):
                d["m"] = m
            if k.get("expand"):
                d["g"] = 1
            if senk:
                d["a"] = "f" if f in ("x", "both") else "s" if "w" in an else "e" if "e" in an else "c"
            else:
                d["a"] = "f" if f in ("y", "both") else "s" if "n" in an else "e" if an.startswith("s") else "c"
                if f in ("x", "both") and k.get("expand"):
                    d["g"] = 2
            (vorn if k.get("side", "top") in ("top", "left") else hint).append(d)
        rest = bau(L[i:]) if i < len(L) else None
        c = vorn[:]
        if rest:
            c.append({"d": rest, "g": 2, "a": "f"})
        elif hint and not senk and not any(x.get("g") for x in vorn + hint):
            c.append({"d": {"k": "sp"}, "g": 3})
        c += hint[::-1]
        return {"k": "v" if senk else "h", "c": c}
    b = bau(S)
    return b["c"] if b["k"] == "v" else [{"d": b, "a": "f"}]


# ---------------------------------------------------------------- Elemente
def taste_txt(t):
    """Tastennamen in der Sprache der App (gespeichert wird immer „Strg“)"""
    return t.replace("Strg+", "Ctrl+").replace("Strg/", "Ctrl/") if "Strg" in t and R.CORE.cfg.get("lang") == "en" else t


class Frame(V):
    kind = "f"

    def data(self, d):
        o = self.o
        bg, pb = farbe(o.get("bg")), farbe(self.master.cget("bg")) if self.master is not self else "bg"
        h = lpx(o.get("height", 0))
        if not self.slaves:
            if 0 < h <= 4 and "width" not in o:
                d["k"] = "hr"
                d["b"] = bg
                return
            if o.get("width") or h:
                d.update(k="box", w=lpx(o.get("width", 0)), h=h, b=bg)
                return
        d["c"] = anordnen(self)
        if bg and bg != pb and bg not in ("bg", "card", "side"):
            d["b"] = bg
        if _num(o.get("highlightthickness")) > 0:
            d["bo"] = farbe(o.get("highlightbackground")) or "line"
        pa = _pad(o.get("padx", 0))[0], _pad(o.get("pady", 0))[0]
        if any(pa):
            d["p"] = pa


class Label(V):
    kind = "t"

    def text(self):
        v = self.o.get("textvariable")
        return str(v.get()) if v is not None else str(self.o.get("text", ""))

    def data(self, d):
        o = self.o
        d["x"] = taste_txt(self.text())
        s, b, mono = schrift(o.get("font"))
        if s != 10:
            d["s"] = s
        if b:
            d["f"] = 1
        if mono:
            d["z"] = 1
        fg = farbe(o.get("fg"))
        if fg and fg != "text":
            d["o"] = fg
        bg, pb = farbe(o.get("bg")), farbe(self.master.cget("bg"))
        if bg and bg != pb and bg not in ("bg", "card", "side", "card2", "input"):
            d["b"] = bg
        elif bg and bg != pb and (o.get("padx") or o.get("pady")):
            d["b"] = bg
        if o.get("wraplength") or "\n" in d["x"]:
            d["w"] = 1
        if o.get("wraplength") and fg in ("dim", "muted") and ist_hinweis(d["x"]):
            d["hi"] = 1
        if o.get("width") and str(o.get("justify", o.get("anchor", ""))) != "":
            d["mw"] = int(_num(o["width"]))
        if str(o.get("anchor", "")) == "e" or o.get("justify") == "right":
            d["j"] = "e"
        elif o.get("justify") == "center" or (o.get("width") and not o.get("anchor")):
            d["j"] = "c"
        im = o.get("image")
        if im:
            d["i"] = self.r.bild(im)
        if _num(o.get("highlightthickness")) > 0:
            d["bo"] = farbe(o.get("highlightbackground")) or "line"


# v2.5: Erklaerungen stehen nicht mehr als kleiner Text auf der Seite, sondern hinter einem „!“. Erkannt werden sie am Namen im Woerterbuch (…_info), Meldungen und Zustaende bleiben stehen
_HINW = re.compile(r"(_info\d?|_how|^ov_hint|^upload_hint|^vals_explain|^perf_tips|^rp_hand_s)$")
_HINW_NICHT = {"pilot_top_info", "aoo_nohead_info", "ovn_info", "ui_pilot_info"}
_HIN = {}


def ist_hinweis(t):
    lang = R.CORE.cfg.get("lang", "de") if getattr(R, "CORE", None) else "de"
    if lang not in _HIN:
        X = R.TXT.get(lang) or R.TXT["de"]
        _HIN[lang] = {taste_txt(str(v)).strip() for k, v in X.items() if _HINW.search(k) and k not in _HINW_NICHT and isinstance(v, str) and len(v) > 24}
    return t.strip() in _HIN[lang]


class Teil(V):
    """v2.5: Platz fuer einen Teil, den die Oberflaeche selbst zeichnet (UI.teil in app/ui), z. B. die Bilder zum Aussuchen des Overlay-Stils"""
    kind = "js"

    def data(self, d):
        d["t"] = self.o.get("name", "")


class Info(V):
    """kleines „!“ mit Erklaerung"""
    kind = "info"

    def data(self, d):
        d.update(t=self.o.get("title", ""), x=self.o.get("text", ""))


class Leer(V):
    kind = "sp"


class Canvas(V):
    """Zeichenflaeche: alles, was gezeichnet wird, kommt als SVG im Fenster an."""
    kind = "cv"

    def __init__(self, parent, **o):
        self.it, self._id, self._imgs = [], itertools.count(1), []
        super().__init__(parent, **o)

    def _neu(self, art, pts, k):
        i = next(self._id)
        if len(pts) == 1 and isinstance(pts[0], (tuple, list)):
            pts = pts[0]
        P = []
        for q in pts:
            P.extend(q) if isinstance(q, (tuple, list)) else P.append(q)
        tg = k.pop("tags", ())
        self.it.append({"i": i, "a": art, "p": [round(_num(q) / R.SCALE, 1) for q in P], "k": k, "t": (tg,) if isinstance(tg, str) else tuple(tg)})
        self.r.dirty = True
        return i

    def create_rectangle(self, *p, **k):
        return self._neu("r", p, k)

    def create_polygon(self, *p, **k):
        return self._neu("p", p, k)

    def create_line(self, *p, **k):
        return self._neu("l", p, k)

    def create_oval(self, *p, **k):
        return self._neu("o", p, k)

    def create_text(self, *p, **k):
        return self._neu("t", p, k)

    def create_image(self, *p, **k):
        return self._neu("i", p, k)

    def create_window(self, *p, window=None, **k):
        if window is not None:
            window.pack(fill="both", expand=True)
        return 0

    def _sel(self, t):
        return self.it if t == "all" else [x for x in self.it if x["i"] == t or t in x["t"]]

    def delete(self, *ts):
        for t in ts:
            weg = {x["i"] for x in self._sel(t)}
            self.it = [x for x in self.it if x["i"] not in weg]
        self.r.dirty = True

    def itemconfigure(self, t, **k):
        for x in self._sel(t):
            x["k"].update(k)
        self.r.dirty = True
    itemconfig = itemconfigure

    def itemcget(self, t, k):
        return next((x["k"].get(k, "") for x in self._sel(t)), "")

    def coords(self, t, *p):
        L = self._sel(t)
        if not p:
            return [q * R.SCALE for q in L[0]["p"]] if L else []
        for x in L:
            x["p"] = [round(_num(q) / R.SCALE, 1) for q in p]
        self.r.dirty = True

    def bbox(self, t):
        P = []
        for x in self._sel(t):
            if x["a"] == "t" and len(x["p"]) >= 2:               # Text: Breite aus der Schrift ausrechnen
                f = R.fnt(font=x["k"].get("font") or (R.FONT, 10))
                w, h, an = f.measure(str(x["k"].get("text", ""))), f.metrics("linespace"), str(x["k"].get("anchor", "center"))
                px_, py = x["p"][0] * R.SCALE, x["p"][1] * R.SCALE
                x0 = px_ if "w" in an else px_ - w if an.replace("center", "").endswith("e") else px_ - w / 2
                y0 = py if an.startswith("n") else py - h if an.startswith("s") else py - h / 2
                P += [x0, y0, x0 + w, y0 + h]
            else:
                P += [q * R.SCALE for q in x["p"]]
        return (min(P[::2]), min(P[1::2]), max(P[::2]), max(P[1::2])) if P else None

    def tag_bind(self, t, seq, fn, add=None):
        self.ev.setdefault("tag", {}).setdefault(t, {})[seq] = fn

    def tag_raise(self, *a):
        pass
    tag_lower = yview = xview = yview_scroll = yview_moveto = tag_raise

    def find_withtag(self, t):
        return tuple(x["i"] for x in self._sel(t))

    def event(self, e, g):
        P = Ev(self, x=R.px(_num(g.get("x"))), y=R.px(_num(g.get("y"))))
        if e == "press":
            self.fire(("<Button-1>", "<ButtonPress-1>"), P)
        elif e == "drag":
            self.fire(("<B1-Motion>",), P)
        elif e == "drop":
            self.fire(("<ButtonRelease-1>",), P)
        else:
            super().event(e, g)

    def data(self, d):
        o = self.o
        if self.slaves:
            d["k"] = "f"
            d["c"] = anordnen(self)
            return
        d["h"] = lpx(o.get("height", 0))
        if self.mgr and str(self.mgr[1].get("fill", "")) not in ("x", "both") and o.get("width"):
            d["wd"] = lpx(o["width"])
        if self.ev.get("<B1-Motion>"):
            d["e"] = d.get("e", "").replace("c", "") + "z"
            d["n"] = self.n
        L = []
        for x in self.it:
            k = x["k"]
            q = [x["a"], x["p"], farbe(k.get("fill")) or "", farbe(k.get("outline")) or "", round(_num(k.get("width"), 1) / R.SCALE, 1)]
            if x["a"] == "t":
                s, b, _m = schrift(k.get("font"))
                q = ["t", x["p"], farbe(k.get("fill")) or "text", str(k.get("text", "")), s, 1 if b else 0, str(k.get("anchor", "center"))]
            elif x["a"] == "i":
                q = ["i", x["p"], self.r.bild(k.get("image")), str(k.get("anchor", "center")), [lpx(k["image"].width()), lpx(k["image"].height())]]
            elif x["a"] == "p" and k.get("smooth"):              # abgerundetes Rechteck
                q[0] = "rr"
            L.append(q)
        d["it"] = L


class Blatt(Canvas):
    """Zeichenflaeche ohne Seite: das Bild eines Overlay-Fensters"""

    def __init__(self, ui):
        self.ui, self.dirty, self.w, self.act, self.focus = ui, True, {}, set(), 0
        self.r = self.master = self
        self.__dict__["_ok"] = True
        self.kids, self.o, self.slaves, self.mgr, self.ev, self.cols, self.n = [], {"bg": R.C["side"]}, [], None, {}, {}, 0
        self.it, self._id, self._imgs = [], itertools.count(1), []

    def bild(self, im):
        return self.ui.bild(im)

    def liste(self):
        if self.dirty or "_l" not in self.__dict__:
            d = {}
            self.data(d)
            self._l, self.dirty = {"w": lpx(self.o.get("width", 0)), "h": d.get("h", 0), "it": d.get("it", [])}, False
        return self._l


class Btn(V):
    kind = "b"

    def __init__(self, parent, text, cmd, kind="gold", small=False, width=None, **kw):
        self.text, self._cmd, self._on, self.art, self.small = text, cmd, True, kind, small
        super().__init__(parent, **kw)

    def __setattr__(self, k, v):
        object.__setattr__(self, k, v)
        if k in ("text", "_on", "active") and "r" in self.__dict__:
            self.r.dirty = True

    def enable(self, on=True):
        self._on = on

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        if e == "click" and self._on:
            if self._cmd:
                self._cmd()
            self.fire(self.CLICK)
        elif e != "click":
            super().event(e, g)

    def data(self, d):
        d.update(n=self.n, x=self.text, a=self.art)
        if not self._on:
            d["off"] = 1


class Chip(Btn):
    kind = "ch"

    def __init__(self, parent, text, active, cmd):
        self.active = active
        super().__init__(parent, text, None)
        self.cmd = cmd

    def set(self, active):
        self.active = active

    def event(self, e, g):
        if e == "click":
            self.cmd()
            self.fire(self.CLICK)
        else:
            super().event(e, g)

    def data(self, d):
        d.update(n=self.n, x=self.text)
        if self.active:
            d["v"] = 1


class DropDown(V):
    kind = "dd"

    def __init__(self, parent, text, items, cur, on_pick, rows=8):
        self.text, self.items, self.cur, self.on_pick = text, items, cur, on_pick
        super().__init__(parent)

    def set(self, _a=None):
        self.r.dirty = True
    draw = set

    def event(self, e, g):
        if e == "set":
            i = int(g.get("v", -1))
            if 0 <= i < len(self.items) and self.items[i][0] is not None:
                self.cur = self.items[i][0]
                self.on_pick(self.cur)

    def data(self, d):
        d.update(n=self.n, x=self.text.replace("  ▾", ""), o=[[t.strip(), 1] if v is None else [t.strip()] for v, t in self.items],
                 v=next((i for i, (v, _t) in enumerate(self.items) if v is not None and str(v) == str(self.cur)), -1))


class ColorDots(V):
    kind = "dots"

    def __init__(self, parent, cur, on_pick):
        self.cur, self.on_pick = cur or "", on_pick
        super().__init__(parent)

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        i = int(g.get("v", -1))
        if e == "set" and 0 <= i < len(R.POP_COLORS):
            self.cur = R.POP_COLORS[i][1] or ""
            self.on_pick(self.cur)

    def data(self, d):
        d.update(n=self.n, o=[c or "" for _n, c in R.POP_COLORS], v=next((i for i, (_n, c) in enumerate(R.POP_COLORS) if (c or "") == self.cur), -1))


class Slider(V):
    kind = "sl"

    def __init__(self, parent, value, lo, hi, on_move=None, on_done=None, width=220, fmt=lambda v: "%d %%" % round(v * 100)):
        self.v, self.lo, self.hi, self.on_move, self.on_done, self.fmt = float(value), lo, hi, on_move, on_done, fmt
        super().__init__(parent)

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        v = round(max(self.lo, min(self.hi, _num(g.get("v"), self.v))), 2)
        neu, self.v = v != self.v, v
        if neu and self.on_move:
            self.on_move(v)
        if e == "done" and self.on_done:
            self.on_done(v)

    def data(self, d):
        d.update(n=self.n, v=self.v, a=[self.lo, self.hi], x=str(self.fmt(self.v)))


class Toggle(V):
    kind = "sw"

    def __init__(self, parent, text, var, cmd=None, bg=None):
        self.var, self.cmd = var, cmd
        super().__init__(parent)
        self.lb = Label(self, text=text)
        self.cv = Leer(self)

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        if e == "click":
            self.var.set(not self.var.get())
            if self.cmd:
                self.cmd()
            self.fire(self.CLICK)

    def data(self, d):
        d.update(n=self.n, x=self.lb.text(), v=1 if self.var.get() else 0)
        fg = farbe(self.lb.o.get("fg"))
        if fg and fg != "text":
            d["o"] = fg


class Check(Toggle):
    """tk.Checkbutton"""

    def __init__(self, parent, text="", variable=None, command=None, **o):
        Toggle.__init__(self, parent, text, variable, command)
        self.lb.configure(**{k: v for k, v in o.items() if k in ("fg", "font")})


class EntryBox(V):
    kind = "in"

    def __init__(self, parent, var=None, width=30, big=False, center=False, textvariable=None, **o):
        self.var, self.big, self.center, self.auto = var if var is not None else textvariable or R.tk.StringVar(), big, center, True
        self._fo = False
        super().__init__(parent, width=width, **o)
        self._last = self.get()
        self.e = self

    def get(self):
        try:
            return str(self.var.get())
        except Exception:
            return ""

    def insert(self, _i, t):
        self.var.set(self.get() + t); self.r.dirty = True

    def delete(self, *_a):
        self.var.set(""); self.r.dirty = True

    def bind(self, seq=None, fn=None, add=None):
        if seq == "<FocusOut>":
            self._fo = True
        return super().bind(seq, fn, add="+")

    def commit(self, force=False):
        v = self.get()
        if not self.auto or not self.ev.get("<Return>") or (self._fo and not force) or v == self._last:
            return
        self._last = v
        self.fire(("<Return>",))

    def event(self, e, g):
        if e in ("set", "enter", "blur") and "v" in g:
            v = str(g["v"])[:400]
            if v != self.get():
                self.var.set(v)
                self.fire(("<KeyRelease>",))
        if e == "enter":
            self._last = self.get()
            self.fire(("<Return>",))
        elif e == "blur":
            if self.ev.get("<FocusOut>"):
                self._last = self.get()
                self.fire(("<FocusOut>",))
            else:
                self.commit()
        elif e == "focus":
            self.fire(("<FocusIn>",))
        elif e not in ("set",):
            super().event(e, g)

    def data(self, d):
        d.update(n=self.n, v=taste_txt(self.get()) if self.ev.get("<KeyPress>") else self.get(), w=int(_num(self.o.get("width"), 30)))
        if self.big:
            d["big"] = 1
        if self.center or self.o.get("justify") == "center":
            d["j"] = "c"
        if self.o.get("show"):
            d["pw"] = 1


class Card(V):
    kind = "card"

    def __init__(self, parent, title=None, pad=16, fill=None, border=None, radius=16):
        self._title, self._fold = title, None
        self.fill, self.border = fill or R.C["card"], border or R.C["line"]
        super().__init__(parent, bg=self.fill)
        self.inner = self
        self.title_lbl = Label(self, text=title) if title else None
        self.body = Frame(self, bg=self.fill)
        self.body.pack(fill="both", expand=True)

    def foldable(self, folds, key, save):
        if self.title_lbl:
            self._fold = (folds, key, save)
            self.r.dirty = True

    def set_border(self, col):
        self.border = col; self.r.dirty = True

    def redraw(self):
        self.r.dirty = True
    fit = redraw

    def event(self, e, g):
        if e == "fold" and self._fold:
            f, k, save = self._fold
            f[k] = not f.get(k, False)
            save()
            self.r.dirty = True
        else:
            super().event(e, g)

    def data(self, d):
        if self.title_lbl:
            t = self.title_lbl.text()
            d["t"] = t
            fg = farbe(self.title_lbl.o.get("fg"))
            if fg:
                d["to"] = fg
        zu = False
        if self._fold:
            d["n"], zu = self.n, bool(self._fold[0].get(self._fold[1], False))
            d["fo"] = 0 if zu else 1
        b = farbe(self.border)
        if b and b != "line":
            d["bo"] = b
        f = farbe(self.fill)
        if f and f != "card":
            d["b"] = f
        d["c"] = [] if zu else [x for s in self.slaves for x in (anordnen(s) if s is self.body else [{"d": s.node(), "a": "f"}])]


class Kpi(V):
    kind = "kpi"

    def __init__(self, parent, label, value, meta="", meta_col=None, value_col=None):
        self.label = label
        super().__init__(parent, bg=R.C["card"])
        self.val, self.meta = Label(self, text=value, fg=value_col or R.C["text"]), Label(self, text=meta, fg=meta_col or R.C["dim"])

    def winfo_children(self):
        return []

    def data(self, d):
        d.update(t=self.label, x=self.val.text(), m=self.meta.text(), o=farbe(self.val.o.get("fg")), mo=farbe(self.meta.o.get("fg")))


class Scroll(V):
    """Seiten scrollen im neuen Fenster als Ganzes"""

    def __init__(self, parent, bg=None):
        super().__init__(parent, bg=bg or parent.cget("bg"))
        self.cv = Canvas(self, bg=self.cget("bg"))
        self.cv.yview = lambda *a: (0.0, 1.0)
        self.inner = Frame(self, bg=self.cget("bg"))
        self.inner.pack(fill="both", expand=True)
        self.max = 0

    def data(self, d):
        d["c"] = anordnen(self)
        if self.max:
            d.update(k="scr", h=self.max)


class Flow(V):
    kind = "fl"

    def __init__(self, parent, bg=None, gap=4, vgap=4):
        self.items, self.gap = [], gap
        super().__init__(parent, bg=bg or parent.cget("bg"))

    def add(self, w, gap_before=0):
        self.items.append((w, gap_before))
        self.r.dirty = True
        return w

    def reflow(self):
        self.r.dirty = True

    def data(self, d):
        L = []
        for w, gb in self.items:
            if w._ok:
                x = {"d": w.node()}
                if lpx(gb) > 4 and L:                                # Abstand haengt am Element davor: bricht die Reihe um, ist er unsichtbar
                    L[-1]["m"] = (0, 0, lpx(gb), 0)
                L.append(x)
        d["c"] = L
        if self.gap > 6:
            d["gp"] = self.gap


class Seg(V):
    kind = "seg"

    def __init__(self, parent, options, value, cb, small=False):
        self.opts, self.value, self.cb = list(options), value, cb
        super().__init__(parent)

    def set(self, v):
        self.value = v; self.r.dirty = True

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        i = int(g.get("v", -1))
        if e == "set" and 0 <= i < len(self.opts):
            self.value = self.opts[i][0]
            self.cb(self.value)

    def data(self, d):
        d.update(n=self.n, o=[t for _k, t in self.opts], v=next((i for i, (k, _t) in enumerate(self.opts) if k == self.value), -1))


class MarchTable(V):
    """Maersche als Tabelle, sortierbar per Klick auf die Spalte"""
    kind = "mt"

    def __init__(self, parent, app, pve=False, only=None):
        self.app, self.rows, self.pve = app, [], pve
        M = R.MarchTable
        self.COLS = [k for k, _w in (M.COLS_PVE if pve else M.COLS_PVP)]
        if only:
            self.COLS = ["pair", only]
        self.sort = only or ("barbs" if pve else "kp")
        super().__init__(parent)

    def set(self, rows):
        self.rows = rows; self.r.dirty = True

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        k = str(g.get("v"))
        if e == "set" and k in self.COLS[1:]:
            self.sort = k
            wert = {"trade": lambda r: (lambda t: -1 if t is None else (1e9 if t == float("inf") else t))(R.trade_of(r))}.get(k, lambda r: r.get(k, 0))
            self.rows.sort(key=wert, reverse=True)
            self.r.dirty = True

    def data(self, d):
        T, lang, app = self.app.t, self.app.cfg["lang"], self.app
        komma = lambda s: s.replace(".", ",") if lang == "de" else s
        heads = {"n": T("mt_n") if not self.pve else T("mt_atk"), "kp": T("mt_kp"), "acc": T("mt_acc"), "dead": T("mt_dead"), "trade": T("mt_trade"),
                 "barbs": T("mt_barbs"), "chain": T("mt_chain"), "forts": T("ovw_forts")}
        rows = []
        bk = self.COLS[1] if len(self.COLS) == 2 else ("barbs" if self.pve else "kp")
        mx = max((r.get(bk, 0) or 0 for r in self.rows if bk != "trade"), default=1) or 1
        for r in self.rows:
            z = []
            for k in self.COLS[1:]:
                if k == "trade":
                    t = R.trade_of(r)
                    z.append(["∞" if t == float("inf") else komma("%.2f" % t) if t is not None else "–", "" if t is None else "good" if t >= 1 else "bad"])
                elif k == "chain":
                    z.append([komma("%.1f" % (r.get("chain") or 0)), ""])
                elif k == "n":
                    z.append([str(r["n"]), ""])
                else:
                    z.append([R.fmt_num(r.get(k, 0) or 0, lang), {"kp": "gold", "barbs": "gold", "acc": "acc", "forts": "warn"}.get(k, "")])
            h = r["k"]
            rows.append([[app.hero_name(x) if x else "" for x in h[:2]], [self.r.held(x) for x in h[:2]], z, round((r.get(bk, 0) or 0) / mx, 3) if bk != "trade" else None])
        d.update(n=self.n, h=[T("mt_pair")] + [[k, heads[k]] for k in self.COLS[1:]], v=self.sort, r=rows, bk=bk, x=T("march_empty"))


class MarkerList(V):
    kind = "ml"

    def __init__(self, parent, app):
        self.app, self.items = app, []
        super().__init__(parent)

    def set(self, items):
        self.items = items; self.r.dirty = True

    def draw(self):
        self.r.dirty = True

    def event(self, e, g):
        m = next((x for x in self.items if x.get("key", "") == g.get("v")), None)
        if m and e == "copy":
            self.app.copy_xy(m)
        elif m and e == "del":
            self.app.del_marker(m.get("key", ""))

    def data(self, d):
        T, now, L = self.app.t, time.time(), []
        for m in self.items:
            L.append({"k": m.get("key", ""), "p": "X %d · Y %d" % (m["x"], m["y"]), "b": 1 if m.get("_ball") else 0, "r": (m.get("_rname") or "")[:14], "a": self.app.ago(m["t"]),
                      "f": 1 if now - m["t"] < 1800 else 0, "x": (m.get("text") or "").replace("\n", " ")[:160],
                      "m": " · ".join(v for v in (T("mk_by", n=m["by"]) if m.get("by") else "", R.dts(m["t"], "%d.%m. %H:%M") if m.get("t") else "") if v)})
        d.update(n=self.n, r=L, x=T("mk_none"), cp=T("mk_copy"))


class Fenster(V):
    """eigenes Fensterchen (Toplevel) -> liegt im neuen Fenster ueber der Seite"""
    kind = "win"

    def __init__(self, parent=None, **o):
        self._titel, self._zu = "", None
        super().__init__(CTX["ui"].seite, **o)
        self.r.wins.append(self)

    def title(self, t=None):
        if t is not None:
            self._titel = t; self.r.dirty = True
        return self._titel

    def protocol(self, _n, fn):
        self._zu = fn

    def winfo_toplevel(self):
        return self

    def destroy(self):
        if self in self.r.wins:
            self.r.wins.remove(self)
        super().destroy()

    def event(self, e, g):
        if e == "close":
            (self._zu or self.destroy)()

    def data(self, d):
        d.update(n=self.n, t=self._titel, c=anordnen(self))


class Menu:
    """Aufklapp-Menue; erscheint im neuen Fenster an der Stelle des Klicks"""

    def __init__(self, parent=None, **o):
        self.items = []

    def add_command(self, label="", command=None, state="normal", **k):
        self.items.append({"t": label, "f": command if state != "disabled" else None})

    def add_checkbutton(self, label="", variable=None, command=None, **k):
        self.items.append({"t": label, "f": lambda: (variable.set(not variable.get()), command and command()), "v": 1 if variable.get() else 0})

    def add_radiobutton(self, label="", value=None, variable=None, command=None, **k):
        self.items.append({"t": label, "f": lambda: (variable.set(value), command and command()), "v": 1 if str(variable.get()) == str(value) else 0})

    def add_cascade(self, label="", menu=None, **k):
        self.items.append({"t": label, "m": menu})

    def add_separator(self, **k):
        self.items.append({})

    def tk_popup(self, x=0, y=0, entry=""):
        CTX["ui"].menue(self)
    post = tk_popup

    def grab_release(self):
        pass

    def liste(self, act):
        out = []
        for x in self.items:
            if not x:
                out.append(0)
            elif x.get("m"):
                out.append([x["t"], x["m"].liste(act)])
            else:
                i = -1
                if x["f"]:
                    act.append(x["f"]); i = len(act) - 1
                out.append([x["t"], i, x.get("v", -1)])
        return out


# ---------------------------------------------------------------- Wurzel einer Seite
class Seite(V):
    kind = "v"
    _gen = itertools.count(1)

    def __init__(self, ui, key):
        self.ui, self.key, self.r = ui, key, self
        self.w, self._z, self.dirty, self.act, self.wins, self.focus, self.bilder = {}, itertools.count(1), True, set(), [], 0, {}
        self.gen = next(Seite._gen)
        self.master = self
        self.__dict__["_ok"] = True
        self.kids, self.o, self.slaves, self.mgr, self.ev, self.cols = [], {"bg": R.C["bg"]}, [], None, {}, {}
        self.n = 0

    def neu(self, w):
        n = next(self._z)
        self.w[n] = w
        return n

    def held(self, hid):
        return self.ui.held(hid)

    def bild(self, im):
        return self.ui.bild(im)

    def baum(self):
        self.dirty = False
        f, self.focus = self.focus, 0
        return {"c": anordnen(self), "w": [w.node() for w in self.wins], "f": f}


# ---------------------------------------------------------------- Taste aus dem Fenster -> wie Tkinter sie nennt
_KEYS = {" ": "space", "PageUp": "Prior", "PageDown": "Next", "Backspace": "BackSpace", "Control": "Control_L", "Alt": "Alt_L", "Shift": "Shift_L", "Meta": "Super_L", "AltGraph": "Alt_R",
         "ArrowUp": "Up", "ArrowDown": "Down", "ArrowLeft": "Left", "ArrowRight": "Right", "Enter": "Return"}


def taste(w, g):
    k, code = str(g.get("key", "")), str(g.get("code", ""))
    vk = 0
    if code.startswith("Numpad"):
        s = code[6:]
        vk = 0x60 + int(s) if s.isdigit() else {"Add": 0x6B, "Subtract": 0x6D, "Multiply": 0x6A, "Divide": 0x6F, "Decimal": 0x6E}.get(s, 0)
    if code.startswith("Digit") and code[5:].isdigit():
        k = code[5:]
    elif code.startswith("Key") and len(code) == 4:                  # Strg+Alt+Q waere sonst „@“
        k = code[3:].lower()
    st = (0x4 if g.get("c") else 0) | (0x1 if g.get("s") else 0) | ((0x20000 if R.IS_WIN else 0x8) if g.get("a") else 0)
    ks = _KEYS.get(k, k)
    if vk and not R.IS_WIN:                                          # nur zum Testen ausserhalb von Windows
        ks = "KP_%s" % (vk - 0x60) if vk < 0x6A else {0x6B: "KP_Add", 0x6D: "KP_Subtract", 0x6A: "KP_Multiply", 0x6F: "KP_Divide", 0x6E: "KP_Decimal"}[vk]
    return Ev(w, keysym=ks, keycode=vk, state=st, char=k if len(k) == 1 else "")


# ---------------------------------------------------------------- Weiche: neues Element oder altes Tk-Element?
class _Weiche(type):
    """Sieht aus wie die alte Klasse (isinstance, Klassen-Werte), baut aber in neuen Seiten das neue Element."""

    def __call__(cls, parent=None, *a, **k):
        if isinstance(parent, V):
            return cls._neu(parent, *a, **k)
        return cls._alt(parent, *a, **k) if parent is not None else cls._alt(*a, **k)

    def __instancecheck__(cls, o):
        return isinstance(o, (cls._alt, cls._neu))

    def __getattr__(cls, n):
        return getattr(type.__getattribute__(cls, "_alt"), n)


def weiche(alt, neu):
    return _Weiche(alt.__name__, (), {"_alt": alt, "_neu": neu})


class _Tk:
    """Das Modul tkinter mit Weiche fuer die Elemente"""

    def __init__(self):
        d = {"Frame": weiche(_tk.Frame, Frame), "Label": weiche(_tk.Label, Label), "Canvas": weiche(_tk.Canvas, Canvas), "Entry": weiche(_tk.Entry, EntryBox),
             "Checkbutton": weiche(_tk.Checkbutton, Check)}
        self.__dict__.update(d)
        self._menu, self._top = _tk.Menu, _tk.Toplevel

    def __getattr__(self, n):
        return getattr(_tk, n)

    @property
    def Menu(self):
        return Menu if CTX["on"] and self._menu is _tk.Menu else self._menu

    @Menu.setter
    def Menu(self, v):                                               # Rechtsklick-Menue im Overlay tauscht das kurz aus
        self._menu = v if v is not Menu else _tk.Menu


class _Meldung:
    """messagebox / filedialog / simpledialog: im neuen Fenster statt als eigenes Windows-Fenster"""

    def __init__(self, alt, tab):
        self._alt, self._tab = alt, tab

    def __getattr__(self, n):
        ui = CTX["ui"]
        if ui is not None and n in self._tab and ui.bereit():
            return lambda *a, **k: getattr(ui, self._tab[n])(n, *a, **k)
        return getattr(self._alt, n)


def kpi_weiche(alt):
    return lambda parent, *a, **k: Kpi(parent, *a, **k) if isinstance(parent, V) else alt(parent, *a, **k)


def einbauen(G, mod):
    """G = globals() von rok_app, aufgerufen nach den Element-Klassen."""
    global R
    R = mod
    for n, neu in (("Btn", Btn), ("Chip", Chip), ("DropDown", DropDown), ("ColorDots", ColorDots), ("Slider", Slider), ("Toggle", Toggle), ("EntryBox", EntryBox), ("Card", Card),
                   ("Scroll", Scroll), ("Flow", Flow), ("Seg", Seg), ("MarchTable", MarchTable), ("MarkerList", MarkerList)):
        G[n] = weiche(G[n], neu)
    G["kpi"] = kpi_weiche(G["kpi"])
    G["tk"] = _Tk()
    for n, tab in (("messagebox", {"askyesno": "frage", "showinfo": "meldung", "showerror": "meldung", "showwarning": "meldung"}),
                   ("filedialog", {"askdirectory": "datei", "askopenfilename": "datei", "asksaveasfilename": "datei"}), ("simpledialog", {"askstring": "eingabe"})):
        if n in G:
            G[n] = _Meldung(G[n], tab)
