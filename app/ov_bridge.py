# -*- coding: utf-8 -*-
"""
Neue Overlays ueber die Grafikkarte (v2.0) – eigener Prozess, damit sie auch weiterlaufen, waehrend der Kern rechnet.

  Kern          = rok_app.py: rechnet, schickt fertige Zahlen (OvUi, unten).
  Overlay       = dieselbe .exe mit --ov-window: kleine Fenster mit WebView2 ueber dem Spiel (Fenster, unten).

Die Fenster entstehen direkt mit Windows-Aufrufen (kein WinForms), weil nur so der Hintergrund je Bildpunkt durchsichtig
und gleichzeitig durchklickbar ist: WS_EX_NOREDIRECTIONBITMAP muss schon beim Anlegen gesetzt sein.
Klappt die Durchsichtigkeit auf einem PC nicht, werden die Fenster fest (dunkler Kasten). Startet gar nichts, nimmt der Kern das alte Overlay.

Nichts davon fasst das Spiel an: es sind nur eigene Fenster, die oben drueber liegen.
"""
import base64, json, os, queue, re, sys, threading, time, traceback

import ui_bridge as B
from ui_bridge import EXIT_ERR, EXIT_NOWEB, EXIT_OK, FROZEN, HERE, RES, WIN, Client

ENV = "WFC_OV"
ARGS = "--disable-features=ElasticOverscroll"        # genau wie im Hauptfenster (pywebview) -> beide teilen sich die Browser-Prozesse, spart Speicher
AOO_NAME = re.compile(r"^\d{1,20}_\d{1,20}_\d{1,6}_d$")


# ================================================================ Overlay-Prozess
class Feld:
    def __init__(self, d):
        self.id, self.d = d["id"], d
        self.h = 0                                       # Fenster-Nummer von Windows
        self.ctl = self.wv = None
        self.x, self.y = int(d.get("x") or 0), int(d.get("y") or 0)      # Platz der Karte (ohne Schatten-Rand)
        self.m = 0                                       # Rand fuer den Schatten in Bildpunkten
        self.w = self.hh = 2
        self.shut = 0.0
        self.vis = True
        self.rect = None
        self.thru = False                                # Maus geht durchs ganze Fenster
        self.weich = False                               # Maus soll durch, das geht auf diesem PC aber nicht -> Fenster weicht der Maus aus
        self.fort = False                                # gerade ausgewichen
        self.blass = 0.0                                 # v2.6: blendet gerade aus, um diese Zeit geht es zur Seite
        self.raus = 0.0                                  # seit wann ist die Maus wieder weg?
        self.S = None                                    # v2.6 „Maus geht durch“: das Fenster als Bild (Bilder), durch das die Maus immer durchgeht
        self.st = None                                   # Spiegel: {task, neu, t, n, ok, seit}
        self.B = None                                    # Ark-Overlay: die Felder als Bilder (Bilder)
        self.chk = [0, 0.0]                              # Ark-Overlay: Pruefungen am Bildschirm, naechste Zeit


def schirm_bild(x0, y0, x1, y1, alles=False):
    """Nur diesen Ausschnitt vom Bildschirm holen. Pillow (ImageGrab) fotografiert dafuer jedes Mal alle Monitore komplett – das hat das Spiel haengen lassen."""
    import ctypes
    from ctypes import wintypes
    from PIL import Image
    u, g = ctypes.windll.user32, ctypes.windll.gdi32
    vp, w, h = ctypes.c_void_p, int(x1 - x0), int(y1 - y0)
    u.GetDC.restype, u.GetDC.argtypes = vp, [wintypes.HWND]
    u.ReleaseDC.argtypes = [wintypes.HWND, vp]
    g.CreateCompatibleDC.restype, g.CreateCompatibleDC.argtypes = vp, [vp]
    g.CreateCompatibleBitmap.restype, g.CreateCompatibleBitmap.argtypes = vp, [vp, ctypes.c_int, ctypes.c_int]
    g.SelectObject.restype, g.SelectObject.argtypes = vp, [vp, vp]
    g.BitBlt.argtypes = [vp, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, vp, ctypes.c_int, ctypes.c_int, wintypes.DWORD]
    g.DeleteObject.argtypes = [vp]
    g.DeleteDC.argtypes = [vp]
    g.GetDIBits.argtypes = [vp, vp, ctypes.c_uint, ctypes.c_uint, vp, vp, ctypes.c_uint]
    hdc = u.GetDC(None)
    mdc = g.CreateCompatibleDC(hdc)
    bmp = g.CreateCompatibleBitmap(hdc, w, h)
    old = g.SelectObject(mdc, bmp)
    try:
        if not g.BitBlt(mdc, 0, 0, w, h, hdc, int(x0), int(y0), 0x40CC0020 if alles else 0x00CC0020):      # SRCCOPY, mit „alles“ auch durchklickbare Fenster
            return None
        g.SelectObject(mdc, old)

        class BIH(ctypes.Structure):
            _fields_ = [("biSize", wintypes.DWORD), ("biWidth", wintypes.LONG), ("biHeight", wintypes.LONG), ("biPlanes", wintypes.WORD),
                        ("biBitCount", wintypes.WORD), ("biCompression", wintypes.DWORD), ("biSizeImage", wintypes.DWORD),
                        ("biXPelsPerMeter", wintypes.LONG), ("biYPelsPerMeter", wintypes.LONG), ("biClrUsed", wintypes.DWORD), ("biClrImportant", wintypes.DWORD)]
        bi = BIH(); bi.biSize = ctypes.sizeof(BIH); bi.biWidth = w; bi.biHeight = -h; bi.biPlanes = 1; bi.biBitCount = 32
        buf = ctypes.create_string_buffer(w * h * 4)
        if not g.GetDIBits(hdc, bmp, 0, h, ctypes.addressof(buf), ctypes.addressof(bi), 0):
            return None
        return Image.frombuffer("RGB", (w, h), buf.raw, "raw", "BGRX", 0, 1).copy()
    finally:
        g.DeleteObject(bmp)
        g.DeleteDC(mdc)
        u.ReleaseDC(None, hdc)


class Bilder:
    """v2.3.1: Die Felder des Ark-Overlays als fertige Bilder ueber dem Spiel – je Feld ein kleines Fenster, das Windows direkt ein Bild mit Durchsichtigkeit bekommt (UpdateLayeredWindow).
    Das grosse WebView-Fenster ueber dem ganzen Spiel zeigte Windows auf manchen PCs gar nicht an. Diese Technik ist alt und geht ueberall, die Maus geht immer durch, und das Spiel bleibt sonst frei."""

    def __init__(self, cls, hinst):
        import ctypes as ct
        from ctypes import wintypes as W
        self.ct, self.W, self.cls, self.hinst = ct, W, cls, hinst
        u = self.u = ct.WinDLL("user32", use_last_error=True)
        g = self.g = ct.WinDLL("gdi32", use_last_error=True)

        class SIZE(ct.Structure):
            _fields_ = [("cx", W.LONG), ("cy", W.LONG)]

        class BLEND(ct.Structure):
            _fields_ = [("op", ct.c_ubyte), ("fl", ct.c_ubyte), ("al", ct.c_ubyte), ("fmt", ct.c_ubyte)]

        class BIH(ct.Structure):
            _fields_ = [("biSize", W.DWORD), ("biWidth", W.LONG), ("biHeight", W.LONG), ("biPlanes", W.WORD), ("biBitCount", W.WORD), ("biCompression", W.DWORD),
                        ("biSizeImage", W.DWORD), ("biX", W.LONG), ("biY", W.LONG), ("biUsed", W.DWORD), ("biImp", W.DWORD)]
        self.SIZE, self.BLEND, self.BIH = SIZE, BLEND, BIH

        def f(lib, name, res, *a):
            fn = getattr(lib, name)
            fn.restype, fn.argtypes = res, list(a)
        P, I = ct.POINTER, ct.c_int
        f(u, "CreateWindowExW", W.HWND, W.DWORD, W.LPCWSTR, W.LPCWSTR, W.DWORD, I, I, I, I, W.HWND, W.HMENU, W.HINSTANCE, W.LPVOID)
        f(u, "DestroyWindow", W.BOOL, W.HWND)
        f(u, "ShowWindow", W.BOOL, W.HWND, I)
        f(u, "SetWindowPos", W.BOOL, W.HWND, W.HWND, I, I, I, I, W.UINT)
        f(u, "GetWindowLongW", W.LONG, W.HWND, I)
        f(u, "SetWindowLongW", W.LONG, W.HWND, I, W.LONG)
        f(u, "UpdateLayeredWindow", W.BOOL, W.HWND, W.HDC, P(W.POINT), P(SIZE), W.HDC, P(W.POINT), W.DWORD, P(BLEND), W.DWORD)
        f(g, "CreateCompatibleDC", W.HDC, W.HDC)
        f(g, "CreateDIBSection", W.HBITMAP, W.HDC, W.LPVOID, W.UINT, P(ct.c_void_p), W.HANDLE, W.DWORD)
        f(g, "SelectObject", W.HANDLE, W.HDC, W.HANDLE)
        f(g, "DeleteObject", W.BOOL, W.HANDLE)
        f(g, "DeleteDC", W.BOOL, W.HDC)
        self.dc = g.CreateCompatibleDC(None)
        self.l = {}                                      # Feld -> {h, x, y, w, hh, da, raw}
        self.org, self.maus, self.an = (0, 0), False, True

    def _neu(self):
        ex = 0x80000 | 0x8 | 0x80 | 0x08000000 | (0 if self.maus else 0x20)      # mit Bild, immer oben, nicht in der Taskleiste, ohne Fokus; 0x20 = Maus geht durch
        h = self.u.CreateWindowExW(ex, self.cls, "Wiz fan Club Overlay", 0x80000000, 0, 0, 1, 1, None, None, self.hinst, None)
        if not h:
            raise self.ct.WinError(self.ct.get_last_error())
        return h

    def bild(self, i, x, y, w, hh, raw):
        """raw = Bildpunkte BGRA, Farbe schon mit der Deckkraft malgenommen"""
        ct, W, g = self.ct, self.W, self.g
        if w < 1 or hh < 1 or len(raw) != w * hh * 4:
            raise ValueError("Bild %s: %dx%d, %d Bytes" % (i, w, hh, len(raw)))
        e = self.l.get(i)
        if e is None:
            e = self.l[i] = {"h": self._neu(), "da": False}
        bi = self.BIH(ct.sizeof(self.BIH), w, -hh, 1, 32, 0, 0, 0, 0, 0, 0)
        bits = ct.c_void_p()
        bmp = g.CreateDIBSection(None, ct.byref(bi), 0, ct.byref(bits), None, 0)
        if not bmp:
            raise ct.WinError(ct.get_last_error())
        ct.memmove(bits, raw, len(raw))
        old = g.SelectObject(self.dc, bmp)
        ok = self.u.UpdateLayeredWindow(e["h"], None, ct.byref(W.POINT(self.org[0] + x, self.org[1] + y)), ct.byref(self.SIZE(w, hh)), self.dc, ct.byref(W.POINT(0, 0)), 0,
                                        ct.byref(self.BLEND(0, 0, 255, 1)), 2)
        err = ct.get_last_error()
        g.SelectObject(self.dc, old)
        g.DeleteObject(bmp)
        if not ok:
            raise ct.WinError(err)
        e.update(x=x, y=y, w=w, hh=hh, raw=raw)
        self._da(e, self.an)

    def _da(self, e, an):
        if an != e["da"]:
            e["da"] = an
            self.u.ShowWindow(e["h"], 8 if an else 0)
            if an:
                self.u.SetWindowPos(e["h"], self.W.HWND(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0200)

    def platz(self, i, x, y):
        e = self.l.get(i)
        if e and (e["x"], e["y"]) != (x, y):
            e["x"], e["y"] = x, y
            self.u.SetWindowPos(e["h"], None, self.org[0] + x, self.org[1] + y, 0, 0, 0x0001 | 0x0004 | 0x0010 | 0x0200)

    def nur(self, ids):
        """Felder, die es gerade nicht mehr gibt, wegnehmen."""
        for i in [i for i in self.l if i not in ids]:
            self.u.DestroyWindow(self.l.pop(i)["h"])

    def ursprung(self, x, y):
        if (x, y) != self.org:
            self.org = (x, y)
            for e in self.l.values():
                self.u.SetWindowPos(e["h"], None, x + e["x"], y + e["y"], 0, 0, 0x0001 | 0x0004 | 0x0010 | 0x0200)

    def zeigen(self, an):
        self.an = an
        for e in self.l.values():
            self._da(e, an)

    def anfassen(self, maus):
        """Anordnen: die Felder nehmen die Maus an, sonst geht sie durch."""
        if maus != self.maus:
            self.maus = maus
            for e in self.l.values():
                ex = self.u.GetWindowLongW(e["h"], -20)
                self.u.SetWindowLongW(e["h"], -20, (ex & ~0x20) if maus else (ex | 0x20))

    def oben(self):
        for e in self.l.values():
            if e["da"]:
                self.u.SetWindowPos(e["h"], self.W.HWND(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0200)

    def pruefen(self):
        """Stehen die Felder wirklich auf dem Bildschirm? -> True / False / None (kein Vergleich moeglich).
        Je Punkt muss die Farbe zwischen „Feld ueber Schwarz“ und „Feld ueber Weiss“ liegen; helle Punkte (Schrift) sagen am meisten."""
        L = [e for e in self.l.values() if e["da"]]
        if not L:
            return None
        e = max(L, key=lambda q: sum(1 for b in q["raw"][3::28] if b >= 200))      # nicht das groesste, sondern das mit den meisten deckenden Punkten (Meldungen blenden aus)
        w, hh, raw = e["w"], e["hh"], e["raw"]
        P = [k for k in range(w * 2 + 1, w * (hh - 2)) if raw[k * 4 + 3] >= 200]
        hell = [k for k in P if max(raw[k * 4:k * 4 + 3]) > 110]
        Q = hell if len(hell) >= 12 else P
        if len(Q) < 12:
            return None
        Q = Q[:: max(1, len(Q) // 200)]
        x, y = self.org[0] + e["x"], self.org[1] + e["y"]
        im = schirm_bild(x, y, x + w, y + hh, True)
        if im is None:
            return None
        n = 0
        for k in Q:
            p, rest = im.getpixel((k % w, k // w)), 255 - raw[k * 4 + 3]
            n += all(raw[k * 4 + 2 - c] - 24 <= p[c] <= raw[k * 4 + 2 - c] + rest + 24 for c in (0, 1, 2))
        return n >= len(Q) * (0.6 if Q[0] in hell or len(hell) >= 12 else 0.95)

    def zu(self):
        self.nur(())


class Fenster:
    """Fensterteil: legt je Overlay ein durchsichtiges Fenster an, verschiebt es und haelt es oben. Rechnet nichts."""
    CLS = "WfcOverlay"

    def __init__(self, cl, inf):
        self.cl, self.inf = cl, inf
        self.q = queue.Queue()
        self.f, self.byh = {}, {}
        self.env = None
        self.busy = self.bye = False
        self.code = EXIT_OK
        self.drag = None
        self.solid = inf.get("art") == "solid"
        self.probe = None if self.solid else {"n": 0, "t": 0.0}
        self.last_top = 0.0
        self.keinspiegel = self.spiegelok = False        # v2.6: Fenster als Bild geht hier nicht / wurde schon nachgesehen
        self.mp = (0, 0, 0.0)                            # letzte Mausstelle und Zeit (fuers Ausweichen)
        self.ebene = None                                # v2.3: sind durchklickbare Fenster hier wirklich zu sehen? (None = noch nicht geprueft)
        self.nlog = 0
        self.bb = {}                                     # Fenster-Nummer eines Bild-Felds -> Feld (fuers Anordnen)
        self.zug = None                                  # Anordnen: Feld, das gerade gezogen wird
        self.zf = None                                   # und wie: {"art": mv | sz | "", "id", Start}

    def log(self, m):
        self.cl.post("/api/log", {"m": "Overlay: " + str(m)[:1400]})

    # ---- Start
    def run(self):
        import ctypes
        from ctypes import wintypes as W
        self.ct, self.W = ctypes, W
        try:
            ctypes.windll.shcore.SetProcessDpiAwareness(1)          # gleiche Stufe wie der Kern, sonst passen die Plaetze nicht
        except Exception:
            try:
                ctypes.windll.user32.SetProcessDPIAware()
            except Exception:
                pass
        try:
            try:
                import clr
            except Exception:
                os.environ["PYTHONNET_RUNTIME"] = "coreclr"
                import clr
            from webview.util import interop_dll_path
            clr.AddReference("System.Drawing")
            clr.AddReference("System.Threading")
            clr.AddReference(interop_dll_path("Microsoft.Web.WebView2.Core.dll"))
            for p in ("win-arm64", "win-x64", "win-x86"):
                os.environ["Path"] = os.environ.get("Path", "") + ";" + interop_dll_path(p)
            from System.Threading import ApartmentState, Thread, ThreadStart
        except Exception:
            self.log("WebView2 laden: " + traceback.format_exc()[-900:])
            return EXIT_NOWEB
        t = Thread(ThreadStart(self._guard))
        t.SetApartmentState(ApartmentState.STA)
        t.Start()
        while t.IsAlive:
            t.Join(500)
        return self.code

    def _guard(self):
        try:
            self._api()
            self._loop()
        except Exception:
            self.code = EXIT_ERR
            self.log(traceback.format_exc()[-1200:])

    def _api(self):
        """Windows-Aufrufe mit festen Typen (sonst werden Fenster-Nummern auf 64 Bit abgeschnitten)."""
        ct, W = self.ct, self.W
        self.LRESULT = ct.c_ssize_t
        self.PROC = ct.WINFUNCTYPE(self.LRESULT, W.HWND, W.UINT, W.WPARAM, W.LPARAM)
        u = self.u = ct.WinDLL("user32", use_last_error=True)
        g = self.g = ct.WinDLL("gdi32", use_last_error=True)
        k = self.k = ct.WinDLL("kernel32", use_last_error=True)

        class WNDCLASS(ct.Structure):
            _fields_ = [("cbSize", W.UINT), ("style", W.UINT), ("lpfnWndProc", self.PROC), ("cbClsExtra", ct.c_int), ("cbWndExtra", ct.c_int),
                        ("hInstance", W.HANDLE), ("hIcon", W.HANDLE), ("hCursor", W.HANDLE), ("hbrBackground", W.HANDLE),
                        ("lpszMenuName", W.LPCWSTR), ("lpszClassName", W.LPCWSTR), ("hIconSm", W.HANDLE)]
        self.WNDCLASS = WNDCLASS

        def f(lib, name, res, *a):
            fn = getattr(lib, name)
            fn.restype, fn.argtypes = res, list(a)
        P = ct.POINTER
        f(k, "GetModuleHandleW", W.HMODULE, W.LPCWSTR)
        f(u, "RegisterClassExW", W.ATOM, P(WNDCLASS))
        f(u, "CreateWindowExW", W.HWND, W.DWORD, W.LPCWSTR, W.LPCWSTR, W.DWORD, ct.c_int, ct.c_int, ct.c_int, ct.c_int, W.HWND, W.HMENU, W.HINSTANCE, W.LPVOID)
        f(u, "DefWindowProcW", self.LRESULT, W.HWND, W.UINT, W.WPARAM, W.LPARAM)
        f(u, "DestroyWindow", W.BOOL, W.HWND)
        f(u, "ShowWindow", W.BOOL, W.HWND, ct.c_int)
        f(u, "SetWindowPos", W.BOOL, W.HWND, W.HWND, ct.c_int, ct.c_int, ct.c_int, ct.c_int, W.UINT)
        f(u, "SetLayeredWindowAttributes", W.BOOL, W.HWND, W.DWORD, ct.c_ubyte, W.DWORD)
        f(u, "GetLayeredWindowAttributes", W.BOOL, W.HWND, P(W.DWORD), P(ct.c_ubyte), P(W.DWORD))
        f(u, "SetWindowRgn", ct.c_int, W.HWND, W.HANDLE, W.BOOL)
        f(u, "SetWindowLongW", W.LONG, W.HWND, ct.c_int, W.LONG)
        f(u, "SetCapture", W.HWND, W.HWND)
        f(u, "ReleaseCapture", W.BOOL)
        f(u, "PostMessageW", W.BOOL, W.HWND, W.UINT, W.WPARAM, W.LPARAM)
        f(u, "PostQuitMessage", None, ct.c_int)
        f(u, "GetMessageW", ct.c_int, P(W.MSG), W.HWND, W.UINT, W.UINT)
        f(u, "PeekMessageW", W.BOOL, P(W.MSG), W.HWND, W.UINT, W.UINT, W.UINT)
        f(u, "TranslateMessage", W.BOOL, P(W.MSG))
        f(u, "DispatchMessageW", self.LRESULT, P(W.MSG))
        f(u, "MsgWaitForMultipleObjects", W.DWORD, W.DWORD, W.LPVOID, W.BOOL, W.DWORD, W.DWORD)
        f(u, "SetTimer", ct.c_size_t, W.HWND, ct.c_size_t, W.UINT, W.LPVOID)
        f(u, "KillTimer", W.BOOL, W.HWND, ct.c_size_t)
        f(u, "GetCursorPos", W.BOOL, P(W.POINT))
        f(u, "GetAsyncKeyState", ct.c_short, ct.c_int)
        f(u, "GetSystemMetrics", ct.c_int, ct.c_int)
        f(u, "IsWindow", W.BOOL, W.HWND)
        f(u, "IsIconic", W.BOOL, W.HWND)
        f(u, "IsWindowVisible", W.BOOL, W.HWND)
        f(u, "GetClientRect", W.BOOL, W.HWND, P(W.RECT))
        f(u, "ClientToScreen", W.BOOL, W.HWND, P(W.POINT))
        f(u, "WindowFromPoint", W.HWND, W.POINT)
        f(u, "GetAncestor", W.HWND, W.HWND, W.UINT)
        f(u, "GetDC", W.HDC, W.HWND)
        f(u, "ReleaseDC", ct.c_int, W.HWND, W.HDC)
        f(g, "GetPixel", W.DWORD, W.HDC, ct.c_int, ct.c_int)
        f(g, "CreateRoundRectRgn", W.HANDLE, ct.c_int, ct.c_int, ct.c_int, ct.c_int, ct.c_int, ct.c_int)
        try:
            f(u, "SetWindowDisplayAffinity", W.BOOL, W.HWND, W.DWORD)
        except AttributeError:
            pass

    def _loop(self):
        ct, u = self.ct, self.u
        self.hinst = self.k.GetModuleHandleW(None)
        self.proc = self.PROC(self._wnd)                          # Verweis behalten, sonst raeumt Python die Funktion weg
        c = self.WNDCLASS()
        c.cbSize = ct.sizeof(c)
        c.lpfnWndProc, c.hInstance, c.lpszClassName = self.proc, self.hinst, self.CLS
        if not u.RegisterClassExW(ct.byref(c)):
            raise ct.WinError(ct.get_last_error())
        self.msgw = u.CreateWindowExW(0, self.CLS, "", 0, 0, 0, 0, 0, self.W.HWND(-3), None, self.hinst, None)      # unsichtbares Empfangs-Fenster
        if not self.msgw:
            raise ct.WinError(ct.get_last_error())
        self._env()
        threading.Thread(target=self._listen, daemon=True).start()
        u.SetTimer(self.msgw, 2, 300, None)
        msg = self.W.MSG()
        while u.GetMessageW(ct.byref(msg), None, 0, 0) > 0:
            u.TranslateMessage(ct.byref(msg))
            u.DispatchMessageW(ct.byref(msg))

    def _env(self):
        """WebView2-Umgebung: zuerst dieselbe wie das Hauptfenster (spart Speicher), sonst eine eigene."""
        from Microsoft.Web.WebView2.Core import CoreWebView2Environment, CoreWebView2EnvironmentOptions
        err = None
        for store in (self.inf.get("store"), str(self.inf.get("store") or "ui_web") + "_ov"):
            try:
                o = CoreWebView2EnvironmentOptions()
                o.AdditionalBrowserArguments = ARGS
                self.env = self._wait(CoreWebView2Environment.CreateAsync(None, store, o), 40)
                self.store = store
                return
            except Exception as e:
                err = e
        raise RuntimeError("WebView2-Umgebung: %s" % err)

    def _wait(self, task, sec=30):
        """Auf Windows warten, ohne die eigenen Fenster anzuhalten."""
        ct, u, end, msg = self.ct, self.u, time.time() + sec, self.W.MSG()
        while not task.IsCompleted:
            if u.PeekMessageW(ct.byref(msg), None, 0, 0, 1):
                if msg.message == 0x12:                            # WM_QUIT
                    u.PostQuitMessage(0)
                    raise RuntimeError("beendet")
                u.TranslateMessage(ct.byref(msg))
                u.DispatchMessageW(ct.byref(msg))
            else:
                u.MsgWaitForMultipleObjects(0, None, False, 20, 0x04FF)
            if time.time() > end:
                raise RuntimeError("Zeit abgelaufen")
        if task.IsFaulted:
            e = task.Exception
            raise RuntimeError(str(e.InnerException.Message if e.InnerException is not None else e.Message))
        return task.Result

    # ---- Nachrichten
    def _wnd(self, h, m, w, l):
        try:
            if m == 0x8000:                                        # Befehle vom Kern
                self._drain()
                return 0
            if m == 0x0113:                                        # Uhr
                self._timer(int(w))
                return 0
            if m in (0x0200, 0x0201, 0x0202) and h in self.bb:
                self._maus(h, m)
                return 0
            if m == 0x0021:                                        # Klick aufs Overlay darf dem Spiel nicht den Fokus nehmen
                return 3
            if m == 0x0014:
                return 1
            if m == 0x0010:
                return 0
        except Exception:
            self.log(traceback.format_exc()[-900:])
            return 0
        return self.u.DefWindowProcW(h, m, w, l)

    def _drain(self):
        if self.busy:                                              # wird gerade ein Fenster gebaut -> danach weiter
            return
        self.busy = True
        try:
            while True:
                try:
                    d = self.q.get_nowait()
                except queue.Empty:
                    return
                try:
                    self._do(d)
                except Exception:
                    self.log("%s: %s" % (d.get("c"), traceback.format_exc()[-900:]))
        finally:
            self.busy = False

    def _do(self, d):
        c, i = d.get("c"), d.get("id")
        f = self.f.get(i)
        if c == "close":
            self.bye = True
            for q in list(self.f.values()):
                self._kill(q)
            self.u.PostQuitMessage(0)
        elif c == "feld":
            if f:
                same = all(f.d.get(k) == d.get(k) for k in (("url",) if f.B is not None else ("click", "ca", "url", "rec", "edit")))
                f.d = d
                f.shut = 0.0
                if same:
                    if f.B is not None:
                        f.B.anfassen(bool(d.get("edit")))
                    if f.vis:
                        self._tell(f, "da")
                        if f.B is not None:
                            f.B.zeigen(True)
                    self._place(f, d.get("x"), d.get("y"))
                    return
                self._kill(f)
            self._make(d)
        elif c == "zu" and f:
            if f.B is not None:
                f.B.zeigen(False)
            if f.S is not None:
                f.S.zeigen(False)
            self._tell(f, "zu")                                    # weich ausblenden, danach ganz schliessen (gibt den Speicher frei)
            f.shut = time.time() + 0.35
        elif c == "pos" and f:
            self._place(f, d.get("x"), d.get("y"))
        elif c == "neu" and f:
            self._kill(f)
            self._make(dict(d, c="feld"))
        elif c == "reload":
            for q in list(self.f.values()):
                self._kill(q)
                self._make(q.d)
        elif c == "art":
            self.solid = bool(d.get("solid"))
            self.probe = None if self.solid else {"n": 0, "t": 0.0}
            for q in list(self.f.values()):
                self._kill(q)
                self._make(q.d)

    def _tell(self, f, s):
        if f.wv is not None:
            try:
                f.wv.PostWebMessageAsString(s)
            except Exception:
                pass

    # ---- Fenster anlegen / schliessen
    def _make(self, d):
        from System import Int64, IntPtr
        from System.Drawing import Color, Rectangle
        u, f = self.u, Feld(d)
        voll = bool(d.get("full"))                                 # Ark-Overlay: diese Seite rechnet und zeichnet nur (winziges Fenster), zu sehen sind die Bilder je Feld
        thru = bool(d.get("click")) and not voll
        spiegel = False
        if thru and not self.solid and not d.get("still"):
            if d.get("ca") == "bild":                              # nur fuer den Selbsttest: gleich als Bild
                thru, spiegel = False, True
            elif d.get("ca") != "durch":                             # v2.6: „ausweichen“ – das Fenster blendet aus, sobald die Maus kommt
                thru, f.weich = False, True
            else:                                                  # „durchgehen“ – das Fenster bleibt stehen
                if self.ebene is None:
                    self._sichtprobe(int(d.get("x") or 0), int(d.get("y") or 0))
                thru = bool(self.ebene)
                spiegel = not thru and not self.keinspiegel
                f.weich = not thru and not spiegel
        if d.get("weich"):                                         # Pop-ups und Warnbalken: sicher zu sehen, gehen der Maus aus dem Weg
            thru, f.weich, spiegel = False, True, False
        f.thru = thru
        if spiegel:                                                # zu sehen ist nur das Bild; die Seite selbst zeichnet in einem 2x2 Punkte kleinen Fenster (wie beim Ark-Overlay)
            f.S = Bilder(self.CLS, self.hinst)
            f.st = {"task": None, "neu": 0.0, "t": 0.0, "n": 0, "ok": 0, "seit": time.time(), "raw": None, "bg": False, "sc": 0, "falsch": 0}
        if voll:
            f.B = Bilder(self.CLS, self.hinst)
            f.B.anfassen(bool(d.get("edit")))
        ex = 0x8 | 0x80 | 0x08000000                               # immer oben, kein Taskleisten-Eintrag, nimmt keinen Fokus
        if not self.solid:
            ex |= 0x00200000                                       # NOREDIRECTIONBITMAP: Hintergrund je Bildpunkt durchsichtig
        if thru and not (self.ebene == 2 or d.get("still") == 2):
            ex |= 0x80000 | 0x20                                   # Maus geht ins Spiel
        f.before = self._pix(f.x, f.y) if self.probe is not None and not d.get("full") and not d.get("still") else None
        f.h = u.CreateWindowExW(ex, self.CLS, "Wiz fan Club Overlay", 0x80000000, f.x, f.y, f.w, f.hh, None, None, self.hinst, None)
        if not f.h:
            raise self.ct.WinError(self.ct.get_last_error())
        self.f[f.id] = f
        self.byh[f.h] = f
        self._ebene(f)
        f.hid = 0
        if voll:
            self._follow(f, True)
        u.ShowWindow(f.h, 8)                                       # zeigen, ohne aktiv zu werden
        self._ebene(f)                                             # beim Zeigen geht sie verloren
        if thru and (self.ebene == 2 or d.get("still") == 2):
            u.SetWindowLongW(f.h, -20, ex | 0x80000 | 0x20)
            self._ebene(f)
        try:
            ctl = self._wait(self.env.CreateCoreWebView2ControllerAsync(IntPtr.op_Explicit(Int64(int(f.h)))), 40)
        except Exception as e:
            if getattr(self, "store", "").endswith("_ov"):
                raise
            self.log("geteilte Umgebung geht nicht (%s) -> eigene" % e)
            self.inf["store"] = str(self.inf.get("store") or "ui_web") + "_ov"
            self._env()
            ctl = self._wait(self.env.CreateCoreWebView2ControllerAsync(IntPtr.op_Explicit(Int64(int(f.h)))), 40)
        f.ctl, f.wv = ctl, ctl.CoreWebView2
        ctl.DefaultBackgroundColor = Color.FromArgb(255, 9, 12, 19) if self.solid else Color.Transparent
        ctl.Bounds = Rectangle(0, 0, f.w, f.hh)
        s = f.wv.Settings
        s.AreDefaultContextMenusEnabled = s.AreDevToolsEnabled = s.IsStatusBarEnabled = s.IsZoomControlEnabled = False
        s.AreDefaultScriptDialogsEnabled = s.AreHostObjectsAllowed = s.IsBuiltInErrorPageEnabled = False
        try:
            s.AreBrowserAcceleratorKeysEnabled = False
        except Exception:
            pass
        f.wv.WebMessageReceived += lambda _s, a, f=f: self._msg(f, a)
        f.wv.ProcessFailed += lambda _s, a, f=f: self._failed(f, a)
        ctl.IsVisible = True
        f.wv.Navigate("http://127.0.0.1:%d%s#k=%s&w=%s%s" % (self.cl.port, d["url"], self.cl.key, f.id, "&bild" if voll else "&fest" if self.solid else ""))
        self.cl.post("/api/wininfo", {"id": f.id, "hwnd": int(f.h), "hid": f.hid, "solid": self.solid})
        if f.weich or f.S is not None:
            u.SetTimer(self.msgw, 3, 33, None)

    # ---- v2.6: „Maus geht durch“ als Bild
    def _spiegeln(self, f):
        """Hat sich auf der Seite etwas geaendert, ein Bild davon holen (mit Durchsichtigkeit) und Windows geben. Laeuft im Takt, wartet nie."""
        s, now = f.st, time.time()
        if f.wv is None or f.shut or not f.rect:
            return
        t = s["task"]
        if t is not None:
            if not t.IsCompleted:
                if now - s["t"] > 6:
                    self._spiegel_aus(f, "keine Antwort")
                return
            s["task"] = None
            if t.IsFaulted or t.IsCanceled:
                s["n"] += 1
                if s["n"] > 4:
                    self._spiegel_aus(f, str(t.Exception)[:200])
                return
            self._spiegel_bild(f, str(t.Result))
        if (s["neu"] and now >= s["neu"] and now - s["t"] > 0.09) or now - s["t"] > 5:      # zur Sicherheit alle 5 s auch ohne Meldung
            s["neu"], s["t"] = 0.0, now
            if not s["bg"]:
                s["bg"] = True
                f.wv.CallDevToolsProtocolMethodAsync("Emulation.setDefaultBackgroundColorOverride", '{"color":{"r":0,"g":0,"b":0,"a":0}}')
            a, k = {"format": "png", "optimizeForSpeed": True}, max(0.5, f.m / 16.0)
            if s["sc"]:                                            # manche WebView2-Fassungen liefern das Bild in CSS-Groesse statt in Bildpunkten
                a["clip"] = {"x": 0, "y": 0, "width": f.rect[2] / k, "height": f.rect[3] / k, "scale": s["sc"]}
            s["task"] = f.wv.CallDevToolsProtocolMethodAsync("Page.captureScreenshot", json.dumps(a))

    def _spiegel_bild(self, f, js):
        import io
        from PIL import Image
        s = f.st
        im = Image.open(io.BytesIO(base64.b64decode(json.loads(js)["data"])))
        im = im.convert("RGBA")
        w, hh = f.rect[2], f.rect[3]
        if abs(im.width - w) > 2 or abs(im.height - hh) > 2:       # Groesse passt nicht: entweder waechst das Fenster gerade, oder das Bild ist anders skaliert
            q = w / float(im.width)
            if not s["sc"] and abs(q - f.m / 16.0) < 0.04 and abs(hh / float(im.height) - q) < 0.04:
                s["sc"] = f.m / 16.0
            s["neu"], s["falsch"] = time.time() + 0.05, s["falsch"] + 1
            if s["falsch"] < 8:
                return
            im = im.resize((w, hh), Image.BILINEAR)
        s["falsch"] = 0
        raw = im.tobytes("raw", "BGRa")                            # Farbe mit der Deckkraft malgenommen, so will es Windows
        if raw == s["raw"] and f.S.l:
            return
        if not s["ok"] and not im.getbbox():                       # Seite ist noch leer
            s["neu"] = time.time() + 0.15
            return
        s["raw"], s["ok"], s["n"] = raw, s["ok"] + 1, 0
        f.S.org = (0, 0)
        f.S.bild("b", f.rect[0], f.rect[1], im.width, im.height, raw)
        if s["ok"] == 1:
            f.chk = [0, time.time() + 0.8]

    def _spiegel_pruef(self, f):
        """Einmal nachsehen, ob das Bild wirklich auf dem Bildschirm steht. Wenn nicht, weicht das Fenster der Maus aus wie bisher."""
        f.chk = [f.chk[0] + 1, 0.0]
        r = f.S.pruefen()
        if r is None or (r is False and f.chk[0] < 4):
            f.chk[1] = time.time() + 1.5 if f.chk[0] < 5 else 0.0
            return
        if not self.spiegelok:
            self.spiegelok = True
            self.log("Maus geht durch, als Bild: zu sehen %s" % ("ja" if r else "nein"))
        if not r:
            self._spiegel_aus(f, "auf dem Bildschirm nicht zu sehen")

    def _spiegel_aus(self, f, warum):
        self.keinspiegel = True
        self.log("Maus geht durch, als Bild: %s -> Fenster weichen der Maus aus" % warum)
        for q in [q for q in self.f.values() if q.S is not None]:
            self.q.put(dict(q.d, c="neu"))
        self.u.PostMessageW(self.msgw, 0x8000, 0, 0)

    def _ebene(self, f):
        """v2.3: Ein durchklickbares Fenster (WS_EX_LAYERED) zeigt Windows erst, wenn es eine Deckkraft bekommen hat."""
        if f.thru and f.h:
            self.u.SetLayeredWindowAttributes(f.h, 0, 255, 2)

    def _pump(self, sec):
        """Kurz warten, ohne die eigenen Fenster anzuhalten."""
        ct, u, end, msg = self.ct, self.u, time.time() + sec, self.W.MSG()
        while time.time() < end:
            if u.PeekMessageW(ct.byref(msg), None, 0, 0, 1):
                if msg.message == 0x12:
                    u.PostQuitMessage(0)
                    raise RuntimeError("beendet")
                u.TranslateMessage(ct.byref(msg))
                u.DispatchMessageW(ct.byref(msg))
            else:
                u.MsgWaitForMultipleObjects(0, None, False, 10, 0x04FF)

    def _sichtprobe(self, x, y):
        """Einmal je Start, nur fuer „Durchklicken“ bei den kleinen Fenstern: ein winziges Fenster kurz gruen faerben und am Bildschirm nachsehen, ob es wirklich da ist.
        Zwei Wege (1 = von Anfang an durchklickbar, 2 = erst nach dem Zeigen) und eine Kontrolle mit einem normalen Fenster. Klappt keiner -> 0, die Fenster weichen der Maus aus."""
        self.ebene, out = 0, []
        for art in (1, 2, 0):
            sicht = self._sicht1(x, y, art)
            out.append("%s %s" % (("Kontrolle", "Weg 1", "Weg 2")[art], "ja" if sicht else "nein"))
            if sicht and art:
                self.ebene = art
                break
        self.log("durchklickbare Fenster zu sehen: %s%s" % (", ".join(out), "" if self.ebene else " -> Fenster weichen der Maus aus"))

    def _sicht1(self, x, y, art):
        from System.Drawing import Color, Rectangle
        f, sicht = None, False
        gruen = lambda p: abs(p[0] - 3) < 16 and abs(p[1] - 201) < 16 and abs(p[2] - 77) < 16
        try:
            self._make({"id": "sicht", "url": "/ov.html", "x": x, "y": y, "click": bool(art), "still": art or 3})
            f = self.f["sicht"]
            self.u.SetWindowPos(f.h, self.W.HWND(-1), x, y, 24, 24, 0x0010 | 0x0200)
            f.ctl.Bounds = Rectangle(0, 0, 24, 24)
            f.ctl.DefaultBackgroundColor = Color.FromArgb(255, 3, 201, 77)
            for _ in range(8):
                self._pump(0.15)
                im = schirm_bild(x + 8, y + 8, x + 16, y + 16, True)
                if im and all(gruen(im.getpixel((a, b))) for a in (0, 3, 7) for b in (0, 3, 7)):
                    sicht = True
                    break
        except Exception:
            self.log("Sichtprobe: " + traceback.format_exc()[-600:])
        finally:
            if f is not None:
                self._kill(f)
        return sicht

    def _kill(self, f):
        self.f.pop(f.id, None) if self.f.get(f.id) is f else None
        if f.B is not None:
            f.B.zu()
            self.bb.clear()
        if f.S is not None:
            f.S.zu()
        self.byh.pop(f.h, None)
        try:
            if f.ctl is not None:
                f.ctl.Close()
        except Exception:
            pass
        if f.h:
            self.u.DestroyWindow(f.h)
        if self.drag and self.drag[0] is f:
            self.drag = None
        self.cl.post("/api/wininfo", {"id": f.id, "hwnd": 0})

    def _failed(self, f, a):
        k = str(a.ProcessFailedKind)
        self.log("Seite %s abgestuerzt: %s" % (f.id, k))
        if "BrowserProcess" in k:                                  # alles weg -> Kern startet den Overlay-Prozess neu
            self.code = EXIT_ERR
            self.u.PostQuitMessage(1)
        elif "Render" in k:
            try:
                f.wv.Reload()
            except Exception:
                pass

    # ---- Seite meldet sich
    def _msg(self, f, a):
        try:
            d = json.loads(a.TryGetWebMessageAsString())
        except Exception:
            return
        k = d.get("k")
        if f.d.get("still"):
            return
        if k == "bild":
            self._bild(f, d)
        elif k == "griff":                                         # v2.5: Antwort auf „maus:down“: welches Feld, und verschieben (mv) oder Groesse (sz)?
            if self.zug is f and self.zf is not None:
                e = f.B.l.get(d.get("id")) if f.B is not None else None
                self.zf.update(art=d.get("z") if e else "", id=d.get("id"), x=e["x"] if e else 0, y=e["y"] if e else 0)
                if e and d.get("z") == "mv":
                    self.u.SetWindowPos(e["h"], self.W.HWND(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0200)
        elif k == "neu":                                           # Seite hat sich geaendert -> neues Bild
            if f.st is not None and not f.st["neu"]:
                f.st["neu"] = time.time() + 0.02
        elif k == "size" and f.B is None:
            f.m = int(d.get("m") or 0)
            f.w, f.hh = max(2, min(6000, int(d["w"]))), max(2, min(6000, int(d["h"])))
            self._place(f)
            if self.probe is not None and not self.probe["t"] and not f.d.get("full") and f.S is None:
                self.probe.update(t=time.time() + 0.8, f=f)
        elif k == "drag" and not f.d.get("lock"):
            p = self.W.POINT()
            self.u.GetCursorPos(self.ct.byref(p))
            self.drag = (f, p.x - f.x, p.y - f.y)
            self.u.SetTimer(self.msgw, 1, 8, None)
        elif k == "ready":
            if f.B is not None and f.rect:
                self._tell(f, "mass:%d:%d" % f.rect[2:])
            if f.S is not None:
                self._tell(f, "spiegel")
            if not f.vis:                                          # Spiel war beim Laden der Seite nicht vorne
                self._tell(f, "zu")
        elif k == "weg":
            if f.shut:
                self._kill(f)

    def _bild(self, f, d):
        """Neue Felder vom Ark-Overlay: [id, x, y, breite, hoehe, bild | 0]; 0 = Inhalt unveraendert, hoechstens verschoben."""
        if f.B is None or f.shut:
            return
        L = d.get("l") or []
        try:
            for i, x, y, w, h, b in L:
                if b:
                    f.B.bild(i, int(x), int(y), int(w), int(h), base64.b64decode(b))
                elif i in f.B.l:
                    f.B.platz(i, int(x), int(y))
                else:                                              # Bild fehlt hier -> die Seite schickt alles nochmal
                    self._tell(f, "alles")
        except Exception:
            if self.nlog < 40:
                self.nlog += 1
                self.log("Ark-Bild: " + traceback.format_exc()[-500:])
        f.B.nur({q[0] for q in L})
        self.bb = {e["h"]: f for e in f.B.l.values()}
        if L and f.chk[0] < 6 and not f.chk[1]:
            f.chk[1] = time.time() + 0.6

    def _pruefen(self, f):
        """Ist das Ark-Overlay wirklich auf dem Bildschirm? Erst dann blendet der Kern die kleinen Fenster aus."""
        f.chk[0] += 1
        f.chk[1] = 0.0
        r = f.B.pruefen()
        if r is None and f.chk[0] < 6:
            f.chk[1] = time.time() + 1.5
            return
        if r is False and f.chk[0] < 6:
            f.chk[1] = time.time() + 1.0
        else:
            f.chk[0] = 99
        self.log("Ark-Felder auf dem Bildschirm zu sehen: %s (%d Felder)" % ({True: "ja", False: "nein"}.get(r, "nicht pruefbar"), len(f.B.l)))
        threading.Thread(target=self.cl.post, args=("/api/wininfo", {"ark_da": r is not False}), daemon=True).start()

    def _maus(self, h, m):
        """Anordnen: Klicks auf ein Bild-Feld an die Seite weitergeben, dort sitzt das Verschieben, Vergroessern und Ausblenden."""
        f = self.bb.get(h)
        if f is None or not f.d.get("edit") or not f.rect:
            return
        p = self.W.POINT()
        self.u.GetCursorPos(self.ct.byref(p))
        if m == 0x0201:
            self.zug = f
            self.zf = {"art": None, "id": None, "x": 0, "y": 0, "px": p.x, "py": p.y, "t": 0.0}
            self.u.SetCapture(h)
        elif self.zug is not f:
            return
        z, sag = self.zf, lambda a: self._tell(f, "maus:%s:%d:%d" % (a, p.x - f.rect[0], p.y - f.rect[1]))
        if m == 0x0201:
            sag("down")
        elif m == 0x0200:
            if z["art"] == "mv":                                   # v2.5: Windows schiebt das fertige Bild direkt mit der Maus, die Seite rechnet erst beim Loslassen neu
                e = f.B.l.get(z["id"])
                if e:
                    f.B.platz(z["id"], max(-e["w"] // 2, min(f.rect[2] - e["w"] // 2, z["x"] + p.x - z["px"])), max(-e["hh"] // 2, min(f.rect[3] - e["hh"] // 2, z["y"] + p.y - z["py"])))
            elif z["art"] == "sz" and time.time() - z["t"] > 0.04:
                z["t"] = time.time()
                sag("move")
        else:
            if z["art"] != "" and (abs(p.x - z["px"]) > 2 or abs(p.y - z["py"]) > 2):
                sag("move")
            sag("up")
            self.zug = self.zf = None
            self.u.ReleaseCapture()

    def _place(self, f, x=None, y=None):
        from System.Drawing import Rectangle
        if x is not None and y is not None:
            f.x, f.y = int(x), int(y)
        if f.d.get("full"):
            return
        r = (f.x - f.m, f.y - f.m, f.w, f.hh)
        if r == f.rect:
            return
        grow = f.rect is None or r[2:] != f.rect[2:]
        f.rect = r
        if f.S is not None:
            self.u.SetWindowPos(f.h, self.W.HWND(-1), r[0], r[1], 2, 2, 0x0010 | 0x0200)
            f.S.platz("b", r[0], r[1])
        else:
            self.u.SetWindowPos(f.h, self.W.HWND(-1), *((-20000, -20000) if f.fort else r[:2]), r[2], r[3], 0x0010 | 0x0200)
        if grow:
            if f.ctl is not None:
                f.ctl.Bounds = Rectangle(0, 0, r[2], r[3])
            if f.st is not None:
                f.st["neu"] = time.time() + 0.05
            if self.solid:                                         # fester Kasten: wenigstens runde Ecken
                e = max(12, self.u.GetSystemMetrics(4))
                self.u.SetWindowRgn(f.h, self.g.CreateRoundRectRgn(0, 0, r[2] + 1, r[3] + 1, e, e), True)
        self.cl_rect(f)

    def cl_rect(self, f):
        f.sent = time.time()
        f.due = True

    def _follow(self, f, first=False):
        """Ark-Overlay: genau ueber dem Spielfenster, und nur sichtbar, wenn das Spiel vorne ist."""
        ct, u, W = self.ct, self.u, self.W
        g = W.HWND(int(f.d.get("game") or 0))
        r, p, ok, n = W.RECT(), W.POINT(0, 0), False, 0
        if g and u.IsWindow(g) and u.IsWindowVisible(g) and not u.IsIconic(g) and u.GetClientRect(g, ct.byref(r)) and u.ClientToScreen(g, ct.byref(p)) and r.right > 200:
            top = lambda q: u.GetAncestor(u.WindowFromPoint(W.POINT(p.x + int(r.right * q[0]), p.y + int(r.bottom * q[1]))), 2)
            pts = ((.5, .056), (.2, .2), (.5, .2), (.8, .2), (.25, .45), (.5, .5), (.75, .45), (.25, .75), (.75, .75))      # v2.1.1: die App oder ein kleines Fenster mitten im Spiel blendet es nicht mehr aus
            n = sum(1 for h in (top(q) for q in pts) if h == g.value or h in self.byh or h in self.bb)
            ok = bool(f.d.get("edit") or f.d.get("demo")) or n >= (2 if f.vis else 3)
        if ok:
            rc = (p.x, p.y, r.right, r.bottom)
            if rc != f.rect:
                neu, f.rect = f.rect is None or rc[2:] != f.rect[2:], rc
                u.SetWindowPos(f.h, W.HWND(-1), rc[0], rc[1], 2, 2, 0x0010 | 0x0200)      # die Seite selbst bleibt ein 2x2 Punkte kleines, durchsichtiges Fenster in der Ecke
                f.B.ursprung(rc[0], rc[1])
                if neu:
                    self._tell(f, "mass:%d:%d" % rc[2:])
        elif first:
            u.SetWindowPos(f.h, W.HWND(-1), 0, 0, 2, 2, 0x0010 | 0x0200)
        if (ok != f.vis or first) and self.nlog < 40:
            self.nlog += 1
            self.log("Ark-Overlay %s (Spiel %d x %d, an %d von 9 Stellen zu sehen)" % ("an" if ok else "versteckt", r.right, r.bottom, n))
        if ok != f.vis:
            f.vis = ok
            f.B.zeigen(ok)
            self._tell(f, "da" if ok else "zu")

    # ---- Takte
    def _timer(self, n):
        u, now = self.u, time.time()
        if n == 1:                                                 # ziehen
            f, dx, dy = self.drag or (None, 0, 0)
            b = 2 if u.GetSystemMetrics(23) else 1                 # Maustasten vertauscht?
            if f is None or not (u.GetAsyncKeyState(b) & 0x8000):
                u.KillTimer(self.msgw, 1)
                self.drag = None
                if f is not None:
                    threading.Thread(target=self._platz_merken, args=(f.id, f.x, f.y), daemon=True).start()
                return
            p = self.W.POINT()
            u.GetCursorPos(self.ct.byref(p))
            self._place(f, p.x - dx, p.y - dy)
            return
        if self.busy:
            return
        if n == 3:                                                 # v2.6: schneller Takt nur, solange ein Fenster ausweicht oder als Bild gezeigt wird
            L = [f for f in self.f.values() if (f.weich or f.S is not None) and not f.d.get("still")]
            if not L:
                u.KillTimer(self.msgw, 3)
                return
            p = self.W.POINT()
            u.GetCursorPos(self.ct.byref(p))
            x0, y0, t0 = self.mp
            dt = max(0.01, min(0.2, now - t0))
            self.mp = (p.x, p.y, now)
            for f in L:
                try:
                    if f.S is not None:
                        self._spiegeln(f)
                        if f.chk[1] and now > f.chk[1]:
                            self._spiegel_pruef(f)
                    elif f.rect:
                        self._ausweichen(f, p.x, p.y, (p.x - x0) / dt, (p.y - y0) / dt, now)
                except Exception:
                    if self.nlog < 40:
                        self.nlog += 1
                        self.log("Takt %s: %s" % (f.id, traceback.format_exc()[-500:]))
                    if f.S is not None:
                        f.st["n"] += 1
                        if f.st["n"] > 4:
                            self._spiegel_aus(f, "Fehler")
            return
        top = now - self.last_top > 1.4
        if top:
            self.last_top = now
        info = {}
        for f in list(self.f.values()):
            if f.shut and now > f.shut:
                self._kill(f)
                continue
            if f.B is not None:
                self._follow(f)
                if f.chk[1] and now > f.chk[1] and f.vis:
                    self._pruefen(f)
                if top:
                    f.B.oben()
            if f.fort:
                continue
            if f.S is not None and top:
                f.S.oben()
            if top:
                u.SetWindowPos(f.h, self.W.HWND(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0200)
                if f.thru and not u.GetLayeredWindowAttributes(f.h, self.W.DWORD(0), self.ct.c_ubyte(0), self.W.DWORD(0)):
                    self._ebene(f)
            if getattr(f, "due", False) and f.rect:
                f.due = False
                info[f.id] = [f.rect[0] + f.m, f.rect[1] + f.m, f.rect[2] - 2 * f.m, f.rect[3] - 2 * f.m]
        if info:
            threading.Thread(target=self.cl.post, args=("/api/wininfo", {"rects": info}), daemon=True).start()
        if self.probe is not None and self.probe["t"] and now > self.probe["t"]:
            self._probe()

    def _platz_merken(self, i, x, y):
        """v2.5: neuen Platz sofort an den Kern geben, der ihn gleich auf die Platte schreibt. Klappt es nicht, noch ein paar Mal versuchen."""
        for n in range(6):
            if self.cl.post("/api/cmd", {"c": "ov_pos", "a": {"id": i, "x": x, "y": y}}, timeout=8):
                return
            time.sleep(0.5 * (n + 1))
        self.log("Platz von %s nicht gespeichert" % i)

    def _ausweichen(self, f, x, y, vx, vy, now):
        """„Ausweichen“: Kommt die Maus aufs Fenster, blendet es weich aus und geht zur Seite, bis sie wieder weg ist.
        v2.6: faengt schon an, wenn die Maus darauf zufliegt, und kommt erst zurueck, wenn sie wirklich weg ist (kein Flackern am Rand)."""
        r = f.rect
        k = max(1.0, f.m / 16.0)                                   # Bildpunkte je CSS-Punkt (der Rand ist immer 16)
        L, O, R_, U = r[0] + f.m, r[1] + f.m, r[0] + r[2] - f.m, r[1] + r[3] - f.m
        nah = lambda a, b, g: L - g <= a < R_ + g and O - g <= b < U + g
        weg = f.fort or f.blass
        if not weg:
            v = (vx * vx + vy * vy) ** 0.5
            if nah(x, y, 14 * k) or (v > 250 * k and nah(x, y, 0.16 * v) and any(nah(x + vx * s, y + vy * s, 2) for s in (0.05, 0.1, 0.16))):
                f.blass, f.raus = now + 0.14, 0.0
                self._tell(f, "fort")
            return
        if nah(x, y, 40 * k):
            f.raus = 0.0
        elif not f.raus:
            f.raus = now
        if f.blass and now >= f.blass:                             # ausgeblendet -> aus dem Weg
            f.blass, f.fort = 0.0, True
            self.u.SetWindowPos(f.h, self.W.HWND(-1), -20000, -20000, 0, 0, 0x0001 | 0x0010 | 0x0200)
        elif f.raus and now - f.raus > 0.25 and not f.blass:
            f.fort, f.raus = False, 0.0
            self.u.SetWindowPos(f.h, self.W.HWND(-1), r[0], r[1], 0, 0, 0x0001 | 0x0010 | 0x0200)
            self._tell(f, "her")

    def _pix(self, x, y):
        """Farben an vier Stellen im Rand des Overlays (dort zeichnet es nichts)."""
        dc = self.u.GetDC(None)
        try:
            return [self.g.GetPixel(dc, x + a, y + b) for a, b in ((1, 1), (3, 1), (1, 3), (4, 4))]
        finally:
            self.u.ReleaseDC(None, dc)

    def _probe(self):
        """Ist der Hintergrund wirklich durchsichtig? Einfarbig schwarz/weiss im Rand -> kurz zur Seite schieben und vergleichen."""
        P, f = self.probe, self.probe.get("f")
        if f is None or self.f.get(f.id) is not f or not f.rect:   # inzwischen geschlossen -> mit dem naechsten Fenster pruefen
            self.probe = {"n": 0, "t": 0.0}
            return
        u, x, y = self.u, f.rect[0], f.rect[1]
        a = self._pix(x, y)
        res = True
        if len(set(a)) == 1 and a[0] in (0, 0xFFFFFF):
            u.SetWindowPos(f.h, self.W.HWND(-1), -20000, -20000, 0, 0, 0x0001 | 0x0010 | 0x0200)
            time.sleep(0.08)
            b = self._pix(x, y)
            u.SetWindowPos(f.h, self.W.HWND(-1), x, y, 0, 0, 0x0001 | 0x0010 | 0x0200)
            if b == a:                                             # Bildschirm ist dort gerade selbst schwarz -> spaeter nochmal
                P["n"] += 1
                P["t"] = time.time() + 12
                if P["n"] < 4:
                    return
            else:
                res = False
        self.probe = None
        threading.Thread(target=self.cl.post, args=("/api/wininfo", {"trans": res}), daemon=True).start()
        if not res:
            self.log("Hintergrund ist auf diesem PC nicht durchsichtig -> fester Kasten")
            self.q.put({"c": "art", "solid": True})
            u.PostMessageW(self.msgw, 0x8000, 0, 0)

    # ---- Leitung zum Kern
    def _listen(self):
        miss = 0
        while miss < 4 and not self.bye:
            try:
                c, r = self.cl.open("/api/win", timeout=30)
                if r.status != 200:
                    raise OSError(r.status)
                miss = 0
                while True:
                    ln = r.readline()
                    if not ln:
                        break
                    if ln.strip():
                        self.q.put(json.loads(ln.decode("utf-8")))
                        self.u.PostMessageW(self.msgw, 0x8000, 0, 0)
            except Exception:
                pass
            miss += 1
            time.sleep(1)
        self.q.put({"c": "close"})
        self.u.PostMessageW(self.msgw, 0x8000, 0, 0)


def window_main():
    """Einstieg mit --ov-window."""
    try:
        inf = json.loads(os.environ.pop(ENV, "") or "{}")
        cl = Client(int(inf["port"]), inf["key"])
    except Exception:
        return EXIT_ERR
    if not WIN:
        cl.post("/api/log", {"m": "Overlay: geht nur unter Windows"})
        return EXIT_NOWEB
    return Fenster(cl, inf).run()


# ================================================================ Kern-Seite
class OvUi(B.Host):
    """Haelt fest, welche neuen Overlays offen sein sollen, und schickt ihnen die Werte. Alles hier laeuft im Fenster-Faden des Kerns."""
    ARG, ENVV, SCRIPT, INDEX = "--ov-window", ENV, os.path.abspath(__file__), "/ov.html"

    def __init__(self, app, R):
        super().__init__(R.log, R.DATA)
        self.a, self.R, self.root = app, R, app.root
        self.pan = {}                       # id -> Vorgaben fuer den Overlay-Prozess
        self.box = {}                       # id -> [x, y, breite, hoehe] der Karte
        self.hid = {}                       # id -> 1, wenn Windows das Fenster aus Bildschirmfotos heraushaelt
        self.trans = None                   # True/False: Hintergrund durchsichtig?
        self.arkok = False                  # Ark-Overlay wirklich auf dem Bildschirm? Erst dann gehen die kleinen Match-Fenster weg
        self.models = {}                    # id -> Funktion, die die fertigen Werte liefert
        self.dead, self._crash, self._idle, self._menu = False, [], 0, {}
        self.src = None                     # Ark: (match-id, ordner)

    # ---- Schalter
    def want(self):
        """Neue Technik eingeschaltet und benutzbar?"""
        return bool(self.a.cfg["overlay"].get("ov_neu")) and not self.dead and (WIN or bool(os.environ.get("WFC_OV_DEV")))

    def on_main(self, fn, timeout=20):
        return self.a.ui.on_main(fn, timeout)

    def later(self, fn):
        self.a.ui.later(fn)

    # ---- Fenster
    def ca(self):
        """v2.6: Durchklicken – „weich“ = Fenster weicht der Maus aus, „durch“ = Fenster bleibt, die Maus geht durch"""
        return "durch" if self.a.cfg["overlay"].get("click_art") == "durch" else "weich"

    def ca_neu(self):
        for i in list(self.pan):
            self.change(i, ca=self.ca())

    def open(self, i, x=0, y=0, **o):
        d = dict({"c": "feld", "id": i, "url": "/ov.html", "x": int(x), "y": int(y), "click": bool(self.a.cfg["overlay"].get("clickthrough")), "ca": self.ca(), "lock": False}, **o)
        self.pan[i] = d
        self._idle = 0
        self.push()
        if self.alive():
            self.win(d["c"], **{k: v for k, v in d.items() if k != "c"})
        else:
            self._spawn()

    def close(self, i):
        if self.pan.pop(i, None) is not None:
            self.box.pop(i, None)
            self.win("zu", id=i)
            self._idle = time.time()

    def change(self, i, **o):
        d = self.pan.get(i)
        if d is None or all(d.get(k) == v for k, v in o.items()):
            return
        d.update(o)
        if set(o) <= {"x", "y"}:
            self.win("pos", id=i, x=d["x"], y=d["y"])
        else:
            self.win("feld", **{k: v for k, v in d.items() if k != "c"})

    def expect_page(self):
        return bool(self.pan)

    def win_hello(self):
        """Overlay-Prozess ist (wieder) da: ihm alle offenen Fenster nennen."""
        return [dict(d) for d in list(self.pan.values())]

    def _spawn(self):
        if self.alive() or not self.pan:
            return
        try:
            self.arkok = False
            self.spawn(art=self.a.cfg["overlay"].get("ov_art") or "auto")
        except Exception as e:
            self.fail("Start: %s" % e)

    def on_ready(self):
        self.later(lambda: self.a.ovn_state())

    def on_exit(self, code):
        def f():
            if not self.pan:
                return
            now = time.time()
            self._crash = [t for t in self._crash if now - t < 300] + [now]
            self.log("neues Overlay beendet (Code %s)" % code)
            if self.ready and len(self._crash) <= 2:
                self._spawn()
            else:
                self.fail(self.a.t("ui_noweb") if code == EXIT_NOWEB else self.a.t("ovn_fail"))
        try:
            self.later(f)
        except Exception:
            pass

    def fail(self, msg):
        """Neue Technik geht auf diesem PC nicht -> altes Overlay, bis man es wieder anschaltet."""
        self.dead = True
        self.pan.clear()
        self.a.ovn_failed(str(msg))

    def tick(self):
        """Jede Sekunde: Werte schicken; ohne offene Fenster nach 20 s den Prozess beenden (gibt den Speicher frei)."""
        if self.pan:
            self.push()
        elif self._idle and self.alive() and time.time() - self._idle > 20:
            self._idle = 0
            threading.Thread(target=self.stop, daemon=True).start()

    def push(self):
        try:
            new = {"all": self.a.ovn_all()}
            for i in self.pan:
                m = self.models.get(i)
                if m:
                    new[i] = m()
            self.publish(new)
        except Exception:
            self.log("neues Overlay, Zustand: " + traceback.format_exc()[-900:])

    def rects(self):
        """Rechtecke der neuen Overlays (fuer die Uhr-Erkennung: eigene Fenster ausblenden)."""
        out = [(b[0], b[1], b[0] + b[2], b[1] + b[3]) for i, b in self.box.items() if i in self.pan and i != "ark"]
        if "ark" in self.pan and not self.hid.get("ark") and self.a.ark_L() and not self.a.ark_model()["h"]:
            g = (getattr(self.a, "_ark", None) or {}).get("r") or (0, 0)
            out += [(r[0] + g[0], r[1] + g[1], r[2] + g[0], r[3] + g[1]) for r in self.box.get("ark_r") or []]
        return out

    # ---- vom Overlay
    def init_data(self):
        lang = self.a.cfg.get("lang", "de")
        return {"lang": lang, "txt": {k: v for k, v in (self.R.TXT.get(lang) or self.R.TXT["de"]).items() if k.startswith(("ovn_", "cw_"))}}

    def command(self, name, g):
        i = str(g.get("id") or "")
        if name == "ov_pos":
            if i in self.pan:
                x, y = int(g["x"]), int(g["y"])
                self.pan[i].update(x=x, y=y)
                self.a.ovn_moved(i, x, y)
            return
        if name == "ov_menu":
            tree = self.a.ovn_menu(i, g.get("y") or 0)
            self._menu = {}
            return self._tree(tree)
        if name == "ov_menu_do":
            fn = self._menu.get(int(g.get("n", -1)))
            if fn:
                fn()
                self.push()
            return
        if name == "ov_klick":
            return self.a.ovn_klick(i)
        if name == "ov_copy":
            return self.a.ovn_copy(i)
        if name == "ark_pos":
            return self.a.ark_saved(g)
        if name == "ark_r":
            self.box["ark_r"] = [[int(v) for v in r[:4]] for r in (g.get("r") or [])[:20]]
            return
        if name == "ark_da":
            self.log("Ark-Overlay zeichnet %d Felder" % int(g.get("n") or 0))
            return
        if name == "ark_done":
            return self.a.ark_done(g)
        raise KeyError(name)

    def _tree(self, items):
        out = []
        for it in items:
            if it is None:
                out.append(None)
                continue
            o = {"t": it["t"]}
            if "on" in it:
                o["on"] = bool(it["on"])
            if it.get("sub") is not None:
                o["sub"] = self._tree(it["sub"])
            elif it.get("f"):
                n = len(self._menu)
                self._menu[n] = it["f"]
                o["n"] = n
            out.append(o)
        return out

    def api_get(self, p):
        """Replay-Dateien des geladenen Matches (nur *_d aus dem einen Ordner, nur Lesen)."""
        if not self.src:
            return None
        mid, d = self.src
        if p == "/api/ark/list":
            fs = []
            for e in os.scandir(d):
                if AOO_NAME.match(e.name):
                    s = e.stat()
                    fs.append([e.name, s.st_size, int(s.st_mtime * 1000)])
            return json.dumps({"id": str(mid), "f": sorted(fs)}).encode("utf-8")
        n = p[len("/api/ark/f/"):] if p.startswith("/api/ark/f/") else ""
        if AOO_NAME.match(n):
            with open(os.path.join(d, n), "rb") as f:
                return f.read()
        return None

    def _wininfo(self, d):
        if "trans" in d:
            self.trans = bool(d["trans"])
            self.log("neues Overlay: Hintergrund durchsichtig: %s" % ("ja" if self.trans else "nein -> fester Kasten"))
            self.later(lambda: self.a.ovn_state())
        if "ark_da" in d:                                          # v2.3.1: am Bildschirm nachgesehen
            self.arkok = bool(d["ark_da"])
            self.later(lambda: self.a.ark_gesehen())
        for i, r in (d.get("rects") or {}).items():
            self.box[i] = r
        if d.get("id"):
            self.hid[d["id"]] = d.get("hid")


class NeuWin:
    """Stellvertreter fuer ein Tk-Fenster: gleiche Befehle, das echte Fenster gehoert aber dem Overlay-Prozess."""
    neu = True

    def __init__(self, ovn, i, x, y, **o):
        self.o, self.i = ovn, i
        ovn.open(i, x, y, **o)

    def _d(self):
        return self.o.pan.get(self.i) or {}

    def geometry(self, s=None):
        m = re.match(r"^\+(-?\d+)\+(-?\d+)$", str(s or ""))
        if m:
            self.o.change(self.i, x=int(m.group(1)), y=int(m.group(2)))

    def winfo_x(self):
        return int(self._d().get("x") or 0)

    def winfo_y(self):
        return int(self._d().get("y") or 0)
    winfo_rootx, winfo_rooty = winfo_x, winfo_y

    def winfo_width(self):
        return int((self.o.box.get(self.i) or [0, 0, 260, 300])[2])

    def winfo_height(self):
        return int((self.o.box.get(self.i) or [0, 0, 260, 300])[3])

    def winfo_viewable(self):
        return True
    winfo_ismapped = winfo_exists = winfo_viewable

    def attributes(self, *a):
        self.o.push()

    def configure(self, **k):
        if "highlightthickness" in k:                              # „Live-Vorschau“: kurz aufblinken
            self.o.a._ovn_blink = self.i if k["highlightthickness"] else None
            self.o.push()

    def destroy(self):
        self.o.close(self.i)

    def after(self, ms, fn=None):
        return self.o.root.after(ms, fn) if fn else None

    def _nix(self, *a, **k):
        return None
    update_idletasks = lift = deiconify = withdraw = focus_set = _nix


class MenuRec:
    """Nimmt ein Tk-Rechtsklick-Menue als Liste auf, damit das neue Overlay genau dasselbe Menue zeigen kann."""

    def __init__(self, master=None, **_k):
        self.it = []

    def add_command(self, label="", command=None, **_k):
        self.it.append({"t": str(label), "f": command})

    def add_separator(self, **_k):
        self.it.append(None)

    def add_cascade(self, label="", menu=None, **_k):
        self.it.append({"t": str(label), "sub": menu.it if menu is not None else []})

    def add_checkbutton(self, label="", variable=None, command=None, **_k):
        def f():
            variable.set(not variable.get())
            if command:
                command()
        self.it.append({"t": str(label), "on": bool(variable.get()) if variable is not None else False, "f": f if variable is not None else command})

    def add_radiobutton(self, label="", variable=None, value=None, command=None, **_k):
        def f():
            variable.set(value)
            if command:
                command()
        self.it.append({"t": str(label), "on": variable is not None and variable.get() == value, "f": f if variable is not None else command})

    def _nix(self, *a, **k):
        return None
    tk_popup = grab_release = post = configure = config = entryconfigure = entryconfig = delete = bind = _nix


# ================================================================ Selbsttest unter Windows (laeuft beim Bauen auf GitHub)
DEMO = {"all": {"lang": "de", "look": None, "blink": None},
        "ov": {"style": "tiles", "fs": 11, "ba": .85, "head": "PvP · Test · ab 13:00", "clock": True, "live": "live", "ok": 1, "sp": 7, "wadd": 0, "fl": 0,
               "rows": [["m_kp", "⚔", "KP", "12,4 Mio.", "gold", None], ["m_dead", "☠", "Tote", "1.234", None, None]],
               "goals": [], "lines": [], "kb": [], "tm": [], "al": [], "mk": None}}


def ov_test(out):
    """--ov-test=<Datei>: prueft auf einem echten Windows, ob das Overlay startet, durchsichtig ist und Klicks durchlaesst."""
    import ctypes, tempfile
    from ctypes import wintypes as W
    lines, ready, info = [], threading.Event(), {}

    class T(OvUi):
        def __init__(self):
            B.Host.__init__(self, lines.append, tempfile.mkdtemp(prefix="wfc_ov_"))
            self.pan, self.box, self.hid, self.src = {}, {}, {}, None

        def on_main(self, fn, timeout=20):
            return fn()

        def init_data(self):
            return {"lang": "de", "txt": {}}

        def on_ready(self):
            ready.set()

        def on_exit(self, code):
            info["code"] = code
            ready.set()

        def _wininfo(self, d):
            info.update(d)
            for i, r in (d.get("rects") or {}).items():
                self.box[i] = r
    u, g = ctypes.WinDLL("user32"), ctypes.WinDLL("gdi32")
    u.GetDC.restype, u.GetDC.argtypes = W.HDC, [W.HWND]
    g.GetPixel.restype, g.GetPixel.argtypes = W.DWORD, [W.HDC, ctypes.c_int, ctypes.c_int]
    u.WindowFromPoint.restype, u.WindowFromPoint.argtypes = W.HWND, [W.POINT]
    u.GetWindowThreadProcessId.argtypes = [W.HWND, ctypes.POINTER(W.DWORD)]
    u.ReleaseDC.argtypes = [W.HWND, W.HDC]
    import tkinter as tk
    bg = tk.Tk()                                                   # lila Flaeche als „Spiel“
    bg.overrideredirect(True)
    bg.geometry("700x600+0+0")
    bg.configure(bg="#ff00ff")
    bg.update()

    def pix(x, y):
        dc = u.GetDC(None)
        try:
            return g.GetPixel(dc, x, y)
        finally:
            u.ReleaseDC(None, dc)

    def pid(x, y):
        p = W.DWORD(0)
        u.GetWindowThreadProcessId(u.WindowFromPoint(W.POINT(x, y)), ctypes.byref(p))
        return p.value

    def sleep(s):
        e = time.time() + s
        while time.time() < e:
            bg.update()
            time.sleep(0.02)
    h, res = T(), {}
    try:
        for click in (True, False):
            h.pan = {"ov": {"c": "feld", "id": "ov", "url": "/ov.html", "x": 100, "y": 100, "click": click, "lock": False}}
            h.publish(DEMO)
            if h.alive():
                h.win("feld", **{k: v for k, v in h.pan["ov"].items() if k != "c"})
            else:
                h.spawn(art="auto")
            e = time.time() + 45
            while not ready.is_set() and time.time() < e:
                sleep(0.1)
            sleep(4)
            b = h.box.get("ov") or [100, 100, 200, 100]
            cx, cy = b[0] + b[2] // 2, b[1] + b[3] // 2
            near = lambda p: abs((p & 255) - 255) < 9 and (p >> 8 & 255) < 9 and abs((p >> 16 & 255) - 255) < 9      # lila?
            if click:                                              # nur zur Info: durchklickbare Fenster stehen nicht in jedem Bildschirmfoto
                q = schirm_bild(cx, b[1] + 4, cx + 2, b[1] + 6, True)
                lines.append("durchklickbar, Karte im Foto zu sehen: %s" % (bool(q) and q.getpixel((0, 0)) != (255, 0, 255)))
            else:
                res["Karte zu sehen"] = not near(pix(cx, b[1] + 4))
            res["Rand durchsichtig"] = near(pix(b[0] - 14, b[1] - 14))
            res["Klick geht durch" if click else "Klick trifft das Overlay"] = (pid(cx, cy) == os.getpid()) == click
        res["Groesse"] = h.box.get("ov")
        try:                                                       # v2.6: dasselbe Fenster als Bild, durch das die Maus geht (nur zur Info)
            h.pan["ov"].update(click=True, ca="bild")
            h.win("feld", **{k: v for k, v in h.pan["ov"].items() if k != "c"})
            sleep(6)
            b = h.box.get("ov") or b
            q = schirm_bild(b[0] + b[2] // 2, b[1] + 4, b[0] + b[2] // 2 + 2, b[1] + 6, True)
            info["bild"] = "zu sehen %s, Maus geht durch %s" % (bool(q) and q.getpixel((0, 0)) != (255, 0, 255), pid(b[0] + b[2] // 2, b[1] + b[3] // 2) == os.getpid())
        except Exception:
            lines.append(traceback.format_exc())
        try:                                                       # nur zur Info: Ark-Felder als Bilder, kleiner Bildschirm-Ausschnitt lesbar
            u.GetAncestor.restype, u.GetAncestor.argtypes = W.HWND, [W.HWND, W.UINT]
            q = Bilder("Static", None)
            q.bild("t", 400, 300, 120, 60, bytes((40, 220, 0, 255)) * (60 * 60) + bytes((0, 0, 0, 128)) * (60 * 60))
            sleep(1)
            lines.append("Ark-Feld als Bild: zu sehen %s, Maus kommt durch %s, halb durchsichtig %s" % (q.pruefen(), pid(410, 310) == os.getpid(), schirm_bild(410, 355, 411, 356, True).getpixel((0, 0))))
            q.zu()
            t = time.time()
            im = schirm_bild(600, 500, 640, 530)
            lines.append("Ausschnitt (lila erwartet): %s %s in %.1f ms" % (im and im.size, im and im.getpixel((20, 15)), (time.time() - t) * 1000))
        except Exception:
            lines.append(traceback.format_exc())
    except Exception:
        lines.append(traceback.format_exc())
    h.stop()
    ersatz = any("Ersatzweg" in str(x) for x in lines)             # dann faengt ein kleines Fenster die Maus ab, das ist so gewollt
    ok = bool(res) and all(v for k, v in res.items() if not (ersatz and k == "Klick geht durch")) and "code" not in info
    with open(out, "w", encoding="utf-8") as f:
        f.write("%s · %s · als Bild: %s · Ende-Code %s · durchsichtig laut Overlay: %s\n%s\n" % ("OK" if ok else "FEHLER", res, info.get("bild"), info.get("code"), info.get("trans"), "\n".join(lines)))
    return 0 if ok else 1


def entry(argv):
    if "--ov-window" in argv:
        return window_main()
    t = next((a for a in argv if a.startswith("--ov-test=")), None)
    if t:
        return ov_test(t.partition("=")[2])
    return None


if __name__ == "__main__":
    rc = entry(sys.argv[1:])
    sys.stdout and sys.stdout.flush()
    os._exit(0 if rc is None else rc)
