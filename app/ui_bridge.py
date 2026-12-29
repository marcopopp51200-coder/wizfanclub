# -*- coding: utf-8 -*-
"""
Neue Oberflaeche der Wiz-fan-Club-App – die Bruecke zwischen Kern und Fenster.

Zwei Prozesse, eine .exe:
  1. Kern    = rok_app.py wie bisher (Scanner, Zaehlen, Uploads, Hotkeys, Toene, Overlays mit Tkinter).
  2. Fenster = dieselbe .exe mit --ui-window: zeigt app/ui/ in WebView2 (Grafikkarte). Rechnet nichts, liest keine Dateien.

Verbindung nur ueber 127.0.0.1 mit einem Zufallsschluessel, der bei jedem Start neu ist.
Der Kern schickt fertige Zahlen, und davon nur die, die sich geaendert haben.

WICHTIG: In den Hintergrund-Faeden hier nie Tkinter-Objekte anfassen und nie gc.collect() aufrufen (App friert sonst ein).
Alles, was die App veraendert, laeuft ueber Host.on_main() im Fenster-Faden des Kerns.
"""
import hmac, json, os, queue, re, secrets, subprocess, sys, threading, time, traceback
from urllib.parse import unquote

FROZEN = getattr(sys, "frozen", False)
WIN = sys.platform == "win32"
HERE = os.path.dirname(os.path.abspath(sys.executable if FROZEN else __file__))
RES = getattr(sys, "_MEIPASS", HERE)
UI_DIR = os.path.join(RES, "ui")
ENV = "WFC_UI"                       # so bekommt das Fenster Port und Schluessel (nicht in der Befehlszeile, die waere fuer andere sichtbar)
EXIT_OK, EXIT_NOWEB, EXIT_ERR = 0, 3, 4
MIME = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ttf": "font/ttf", ".woff2": "font/woff2"}
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; "
       "base-uri 'none'; form-action 'none'; frame-ancestors 'none'")

TEXTS = {
    "de": {
        "ui_try": "Normale Oberfläche starten",
        "ui_start": "Oberfläche startet …",
        "ui_noweb": "Die App braucht „Microsoft Edge WebView2“ für ihr Fenster. Das fehlt auf diesem PC. Bis es da ist, läuft eine einfache Ansicht.\n\nSoll ich die kostenlose Installation von Microsoft öffnen? Danach die App neu starten.",
        "ui_fail": "Das Fenster der App ist nicht gestartet. Bis zum nächsten Start läuft eine einfache Ansicht, Details stehen in app_log.txt.",
        "ui_lost": "Keine Verbindung zur App. Neuer Versuch läuft …", "ui_retry": "Das hat nicht geklappt. Bitte nochmal versuchen.",
        "ui_account": "Account", "ui_pilot": "Ich pilotiere", "ui_pilot_info": "Zählt für den gewählten Account. Dein eigener Name bleibt oben stehen.",
        "ui_mode": "Modus", "ui_mode_fight_s": "Kill Points, Acclaim, Trade", "ui_mode_off_s": "Barbaren, Forts, Ketten",
        "ui_mode_ark_s": "Nur das laufende Match", "ui_mode_auto": "Modus automatisch umschalten", "ui_ark_auto": "Ark-Match automatisch erkennen",
        "ui_overlay": "Overlay", "ui_cal_ov": "Kalender als Overlay", "ui_cal_ov_s": "Die nächsten Events direkt über dem Spiel, mit den Teilen für dein Gear.", "ui_ov_all": "Overlay anzeigen", "ui_ov_on_s": "Overlay, Märsche, Feed und Pop-ups laufen.",
        "ui_ark_btn": "Match und Zeit", "ui_ov_off_s": "Aus. Nur das Ark-Overlay kommt im Match trotzdem. Strg+Alt+O schaltet alles an.", "ui_click": "Durchklicken", "ui_click_s": "Mausklicks gehen durch das Overlay ins Spiel.",
        "ui_sound": "Ton", "ui_sound_all": "Ton für alle Alarme", "ui_vol": "Lautstärke", "ui_site": "Website öffnen", "ui_connect": "Verbindung",
        "ui_notconn_t": "Noch nicht mit der Website verbunden", "ui_notconn": "Klick auf der Website auf „Mit App verbinden“ oder gib den Code von Hand ein.",
        "ui_code": "Code eingeben", "ui_menu": "Bereiche", "ui_search": "Suchen", "ui_yes": "Ja", "ui_no": "Nein", "ui_ok": "OK", "ui_id": "ID {n}",
        "ui_st_up": "Hochladen", "ui_st_mail": "Mails", "ui_st_loot": "Beute", "ui_st_heat": "Heatmap", "ui_st_act": "Gerade aktiv", "ui_st_err": "Upload-Fehler",
        "ui_st_up_v": "{t}, {n} Zeilen", "ui_st_loot_v": "{r} Zeilen, {d} Barbaren-Tage", "ui_st_left": "noch {n} Mails", "ui_st_none": "noch nichts",
        "ui_st_off": "aus (Einstellungen)", "ui_sound_muted": "Ton ist aus", "ui_setup": "Einrichtung starten",
        "ui_info": "Erklärung", "ui_cancel": "Abbrechen", "ui_save": "Speichern", "ui_close": "Schließen",
        "u_dh": "{d} T {h} Std", "u_hm": "{h} Std {m} Min", "u_m": "{m} Min", "u_now": "heute", "u_tomorrow": "morgen", "u_in": "in {n} Tagen", "u_in_z": "in {t}",
        "look_tab": "Aussehen", "look_sub": "Farbe, Hintergrund und Aufbau der App, so wie du es magst.",
        "look_sets": "Fertige Vorlagen", "look_color": "Farbe", "look_own": "Eigene Farbe", "look_bg": "Hintergrund", "look_skin": "Aufbau", "look_size": "Größe",
        "look_t_gold": "Gold", "look_t_saphir": "Saphir", "look_t_smaragd": "Smaragd", "look_t_rubin": "Rubin", "look_t_amethyst": "Amethyst", "look_t_tuerkis": "Türkis", "look_t_tag": "Tageslicht", "look_t_kupfer": "Kupfer",
        "look_s_hof": "Klassisch", "look_s_klar": "Klar", "look_s_schmal": "Kompakt", "look_s_banner": "Banner",
        "look_si_hof": "Wie die Website: Karten und Leiste links.", "look_si_klar": "Ohne Kästen, ruhig, mit großen Überschriften.",
        "look_si_schmal": "Nur Symbole links. Gut für ein kleines Fenster neben dem Spiel.", "look_si_banner": "Leiste oben, der Kopf in deiner Farbe.",
        "look_b_nacht": "Nachtblau", "look_b_schwarz": "Schwarz", "look_b_farbe": "Passend zur Farbe", "look_b_hell": "Hell",
        "look_old": "Farbe auch fürs Overlay", "look_old_s": "Gilt nach dem nächsten Start der App.",
        "pl_at": "Stand {t}", "pl_sync": "Neu holen", "pl_none_t": "Noch keine Daten von der Website",
        "pl_none": "Kalender und Plan kommen von der Website. Öffne sie einmal, warte etwa 15 Sekunden und klick hier auf „Neu holen“.",
        "cal_runs": "läuft gerade", "cal_clock": "{t} Uhr", "cal_cost": "{n} Gems", "cal_till_start": "bis zum Start", "cal_till_end": "bis zum Ende",
        "cal_prev": "Voriger Monat", "cal_next": "Nächster Monat", "cal_today_b": "Heute", "cal_list": "Nächste Events", "cal_none2": "In den nächsten 60 Tagen steht nichts an.",
        "cal_k_egg": "Egg", "cal_k_hammer": "Hammer", "cal_k_mtg": "More than Gems", "cal_k_mge": "MGE", "cal_k_house": "Esmeraldas House", "cal_k_craft": "Gear machbar", "cal_k_rem": "Erinnerung",
        "cal_day_none": "An diesem Tag ist nichts eingetragen.", "cal_dayof": "Tag {a} von {b}", "cal_rem_here": "Erinnerung für diesen Tag",
        "cal_miss": "es fehlen {n}", "cal_left": "danach {n}", "cal_cd_tip": "Countdown ins Timer-Overlay, eine Stunde vorher Ton",
        "cal_rem_none": "Noch keine Erinnerung angelegt.", "cal_rem_ph": "z. B. Ark-Anmeldung", "cal_rem_edit": "Erinnerung bearbeiten", "cal_rem_del": "Erinnerung löschen",
        "cal_rem_n": "Name", "cal_rem_t": "Uhrzeit", "cal_rem_pre": "Minuten vorher melden", "cal_rem_wd": "Jede Woche an", "cal_rem_date": "oder einmalig am", "cal_daily": "jeden Tag", "cal_pre": "{n} Min vorher",
        "sl_helm": "Helm", "sl_chest": "Brust", "sl_weapon": "Waffe", "sl_gloves": "Handschuhe", "sl_legs": "Beine", "sl_acc1": "Accessoire 1", "sl_acc2": "Accessoire 2", "sl_boots": "Stiefel",
        "mat_leather": "Leder", "mat_iron": "Eisenerz", "mat_ebony": "Ebenholz", "mat_bone": "Tierknochen", "mat_choice": "Wahlkisten", "mat_gold": "Gold", "mat_bp": "Blaupausen", "mat_crystal": "Iconic-Kristalle",
        "st_craft": "Neu schmieden", "st_tier": "Stufe {t}", "st_ref": "Refine {a} → {p} %", "st_now": "Jetzt möglich", "st_far": "Nicht in 12 Monaten", "st_unknown": "Kosten unbekannt", "st_bpw": "wartet auf Blaupause",
        "gear_ed": "Ändern", "gear_ed_tip": "Stufe, Refine und Blaupausen unten ändern", "gear_none_t": "Noch keine Gear-Sets", "gear_none2": "Deine Sets kommen von der Website. Leg dort unter Craft ein Set an, warte etwa 15 Sekunden und klick hier auf „Neu holen“.", "gear_empty": "Leer", "gear_t0": "ohne Stufe", "gear_crit": "voll refined", "gear_ref": "Refine {n} %", "gear_bp": "{n} Blaupausen im Bestand",
        "gear_goal": "Ziel: {n}", "gear_ok": "Ziel erreicht, hier ist nichts mehr zu tun.", "gear_nogoal": "Kein Ziel gesetzt. Das Ziel legst du auf der Website unter Craft fest.",
        "gear_sum": "{n} Schritte bis alle Ziele erreicht sind", "gear_sum_1": "Noch ein Schritt bis alle Ziele erreicht sind", "gear_sum_0": "Alle Ziele erreicht", "gear_sum_now": "Davon kannst du jetzt schon {n} bezahlen. Insgesamt brauchst du:", "gear_sum_none": "Im Moment reicht das Material für keinen davon. Insgesamt brauchst du:",
        "gear_new": "neues Teil", "gear_c": "Voll", "gear_done": "fertig", "gear_crits": "{a} von {b} voll refined", "gear_pct": "{n} % des Materials da", "gear_pct_none": "Kosten noch nicht geladen",
        "plan_tab": "Mein Plan", "plan_sub": "Was als Nächstes geht und ob Gems und Material reichen.", "plan_next": "Nächster Schritt", "plan_done": "Alles fertig", "plan_done_s": "Ist und Ziel sind überall gleich.",
        "plan_can": "das Material ist da", "plan_from": "ab {d}", "plan_from_bp": "ab {d}, vorher fehlt die Blaupause", "plan_gems": "Gems in den nächsten 60 Tagen", "plan_gems_now": "{n} Gems jetzt", "plan_gems_day": "etwa {n} pro Tag dazu, {m} im Monat",
        "plan_gems_bad": "Ab dem {d} reicht es nicht mehr: Für „{e}“ fehlen dir {n} Gems.", "plan_gems_ok": "Alle geplanten Events und Käufe sind bezahlt.", "plan_gems_none": "Du hast noch kein Event eingeplant. Das geht auf der Website bei den Gems.",
        "plan_table": "Als Liste zeigen", "plan_table_off": "Liste ausblenden", "plan_left": "{n} übrig", "plan_mats": "Material", "plan_neck": "Am längsten wartest du auf {m}", "plan_neck_s": "Dir fehlen insgesamt {n} legendäre Materialien. {c} davon kannst du aus Wahlkisten holen.",
        "plan_neck_no": "Das Material reicht für alles", "plan_neck_no_s": "Du kannst alle offenen Schritte bezahlen.", "plan_have": "{a} von {b}", "plan_miss": "es fehlen {n}", "plan_enough": "reicht", "plan_perday": "+{n} pro Tag",
        "plan_steps": "Reihenfolge", "plan_more": "Alle {n} zeigen", "plan_less": "Weniger zeigen",
    },
    "en": {
        "ui_try": "Start the normal interface",
        "ui_start": "Starting the interface …",
        "ui_noweb": "The app needs “Microsoft Edge WebView2” for its window. It is missing on this PC. Until it is there, a simple view is running.\n\nShall I open the free installer from Microsoft? Restart the app afterwards.",
        "ui_fail": "The app window did not start. A simple view runs until the next start, see app_log.txt for details.",
        "ui_lost": "No connection to the app. Trying again …", "ui_retry": "That did not work. Please try again.",
        "ui_account": "Account", "ui_pilot": "I am piloting", "ui_pilot_info": "Counts for the chosen account. Your own name stays at the top.",
        "ui_mode": "Mode", "ui_mode_fight_s": "Kill points, acclaim, trade", "ui_mode_off_s": "Barbarians, forts, chains",
        "ui_mode_ark_s": "Only the current match", "ui_mode_auto": "Switch mode automatically", "ui_ark_auto": "Detect ark matches automatically",
        "ui_overlay": "Overlay", "ui_cal_ov": "Calendar as overlay", "ui_cal_ov_s": "The next events right on top of the game, with the pieces for your gear.", "ui_ov_all": "Show overlay", "ui_ov_on_s": "Overlay, marches, feed and pop-ups are running.",
        "ui_ark_btn": "Match and time", "ui_ov_off_s": "Off. Only the ark overlay still shows up in a match. Ctrl+Alt+O turns everything on.", "ui_click": "Click-through", "ui_click_s": "Mouse clicks go through the overlay into the game.",
        "ui_sound": "Sound", "ui_sound_all": "Sound for all alerts", "ui_vol": "Volume", "ui_site": "Open website", "ui_connect": "Connection",
        "ui_notconn_t": "Not connected to the website yet", "ui_notconn": "On the website click “Connect with app”, or enter the code by hand.",
        "ui_code": "Enter code", "ui_menu": "Sections", "ui_search": "Search", "ui_yes": "Yes", "ui_no": "No", "ui_ok": "OK", "ui_id": "ID {n}",
        "ui_st_up": "Upload", "ui_st_mail": "Mails", "ui_st_loot": "Loot", "ui_st_heat": "Heatmap", "ui_st_act": "Active now", "ui_st_err": "Upload error",
        "ui_st_up_v": "{t}, {n} rows", "ui_st_loot_v": "{r} rows, {d} barbarian days", "ui_st_left": "{n} mails left", "ui_st_none": "nothing yet",
        "ui_st_off": "off (settings)", "ui_sound_muted": "Sound is off", "ui_setup": "Start setup",
        "ui_info": "Explanation", "ui_cancel": "Cancel", "ui_save": "Save", "ui_close": "Close",
        "u_dh": "{d}d {h}h", "u_hm": "{h}h {m}m", "u_m": "{m} min", "u_now": "today", "u_tomorrow": "tomorrow", "u_in": "in {n} days", "u_in_z": "in {t}",
        "look_tab": "Appearance", "look_sub": "Colour, background and layout of the app, the way you like it.",
        "look_sets": "Ready-made looks", "look_color": "Colour", "look_own": "Own colour", "look_bg": "Background", "look_skin": "Layout", "look_size": "Size",
        "look_t_gold": "Gold", "look_t_saphir": "Sapphire", "look_t_smaragd": "Emerald", "look_t_rubin": "Ruby", "look_t_amethyst": "Amethyst", "look_t_tuerkis": "Turquoise", "look_t_tag": "Daylight", "look_t_kupfer": "Copper",
        "look_s_hof": "Classic", "look_s_klar": "Clear", "look_s_schmal": "Compact", "look_s_banner": "Banner",
        "look_si_hof": "Like the website: cards and a bar on the left.", "look_si_klar": "No boxes, calm, with large headings.",
        "look_si_schmal": "Icons only on the left. Good for a small window next to the game.", "look_si_banner": "Bar at the top, header in your colour.",
        "look_b_nacht": "Night blue", "look_b_schwarz": "Black", "look_b_farbe": "Matching the colour", "look_b_hell": "Light",
        "look_old": "Use the colour for the overlay too", "look_old_s": "Takes effect the next time the app starts.",
        "pl_at": "As of {t}", "pl_sync": "Fetch again", "pl_none_t": "No data from the website yet",
        "pl_none": "Calendar and plan come from the website. Open it once, wait about 15 seconds and click “Fetch again” here.",
        "cal_runs": "is running", "cal_clock": "{t}", "cal_cost": "{n} gems", "cal_till_start": "until it starts", "cal_till_end": "until it ends",
        "cal_prev": "Previous month", "cal_next": "Next month", "cal_today_b": "Today", "cal_list": "Next events", "cal_none2": "Nothing is coming up in the next 60 days.",
        "cal_k_egg": "Egg", "cal_k_hammer": "Hammer", "cal_k_mtg": "More than Gems", "cal_k_mge": "MGE", "cal_k_house": "Esmeralda's House", "cal_k_craft": "Gear affordable", "cal_k_rem": "Reminder",
        "cal_day_none": "Nothing is planned on this day.", "cal_dayof": "Day {a} of {b}", "cal_rem_here": "Reminder for this day",
        "cal_miss": "{n} short", "cal_left": "{n} left after", "cal_cd_tip": "Countdown in the timer overlay, sound one hour before",
        "cal_rem_none": "No reminder yet.", "cal_rem_ph": "e.g. Ark sign-up", "cal_rem_edit": "Edit reminder", "cal_rem_del": "Delete reminder",
        "cal_rem_n": "Name", "cal_rem_t": "Time", "cal_rem_pre": "Notify minutes before", "cal_rem_wd": "Every week on", "cal_rem_date": "or once on", "cal_daily": "every day", "cal_pre": "{n} min before",
        "sl_helm": "Helmet", "sl_chest": "Chest", "sl_weapon": "Weapon", "sl_gloves": "Gloves", "sl_legs": "Legs", "sl_acc1": "Accessory 1", "sl_acc2": "Accessory 2", "sl_boots": "Boots",
        "mat_leather": "Leather", "mat_iron": "Iron ore", "mat_ebony": "Ebony", "mat_bone": "Animal bone", "mat_choice": "Choice chests", "mat_gold": "Gold", "mat_bp": "Blueprints", "mat_crystal": "Iconic crystals",
        "st_craft": "Craft", "st_tier": "Tier {t}", "st_ref": "Refine {a} → {p}%", "st_now": "Possible now", "st_far": "Not within 12 months", "st_unknown": "Costs unknown", "st_bpw": "waiting for a blueprint",
        "gear_ed": "Edit", "gear_ed_tip": "Change tier, refine and blueprints below", "gear_none_t": "No gear sets yet", "gear_none2": "Your sets come from the website. Create one there under Craft, wait about 15 seconds and click “Fetch again” here.", "gear_empty": "Empty", "gear_t0": "no tier", "gear_crit": "fully refined", "gear_ref": "refine {n}%", "gear_bp": "{n} blueprints in stock",
        "gear_goal": "Goal: {n}", "gear_ok": "Goal reached, nothing left to do here.", "gear_nogoal": "No goal set. You set the goal on the website under Craft.",
        "gear_sum": "{n} steps until every goal is reached", "gear_sum_1": "One step left until every goal is reached", "gear_sum_0": "All goals reached", "gear_sum_now": "You can already pay for {n} of them. In total you need:", "gear_sum_none": "Right now the materials are not enough for any of them. In total you need:",
        "gear_new": "new piece", "gear_c": "Full", "gear_done": "done", "gear_crits": "{a} of {b} fully refined", "gear_pct": "{n}% of the materials ready", "gear_pct_none": "Costs not loaded yet",
        "plan_tab": "My plan", "plan_sub": "What you can do next, and whether gems and materials are enough.", "plan_next": "Next step", "plan_done": "All done", "plan_done_s": "Every piece has reached its goal.",
        "plan_can": "the materials are ready", "plan_from": "from {d}", "plan_from_bp": "from {d}, the blueprint is missing until then", "plan_gems": "Gems over the next 60 days", "plan_gems_now": "{n} gems now", "plan_gems_day": "about {n} more per day, {m} per month",
        "plan_gems_bad": "From {d} it is not enough: you are {n} gems short for “{e}”.", "plan_gems_ok": "All planned events and purchases are covered.", "plan_gems_none": "You have not planned any event yet. You can do that on the website under Gems.",
        "plan_table": "Show as a list", "plan_table_off": "Hide the list", "plan_left": "{n} left", "plan_mats": "Materials", "plan_neck": "You wait longest for {m}", "plan_neck_s": "You are {n} legendary materials short in total. Choice chests can cover {c} of them.",
        "plan_neck_no": "The materials cover everything", "plan_neck_no_s": "You can pay for every open step.", "plan_have": "{a} of {b}", "plan_miss": "{n} short", "plan_enough": "enough", "plan_perday": "+{n} per day",
        "plan_steps": "Order", "plan_more": "Show all {n}", "plan_less": "Show less",
    },
}


# ================================================================ 1. Prozess: Kern-Seite
class Host:
    """Mini-Server nur auf 127.0.0.1 + Start/Ende des Fenster-Prozesses. Kennt Tkinter nicht."""
    ARG, ENVV, SCRIPT, INDEX = "--ui-window", ENV, os.path.abspath(__file__), "/fenster.html"

    def __init__(self, log=None, data=None):
        self.log = log or (lambda m: None)
        self.data = data or HERE
        self.key, self.srv, self.port = "", None, 0
        self.lock = threading.Lock()
        self.pages, self.wins = [], []           # offene Leitungen: Seite(n) / Fenster-Prozess
        self.snap, self.proc, self.ready = {}, None, False
        self.spawned = self.shown_ms = 0
        self.stat = {"sw": [], "lag": [], "cmd": []}
        self._page_gone = 0
        self.hwnd = self.seq = 0

    # ---- von der App zu fuellen
    def init_data(self):
        return {}

    def on_main(self, fn, timeout=20):
        """fn im Fenster-Faden des Kerns ausfuehren und auf das Ergebnis warten."""
        return fn()

    def command(self, name, arg):
        raise KeyError(name)

    def on_ready(self):
        pass

    def on_exit(self, code):
        pass

    def win_hello(self):
        """Befehle, die der Fenster-Prozess gleich nach dem Verbinden bekommt."""
        return []

    def expect_page(self):
        """Muesste gerade eine Seite verbunden sein? (sonst gilt sie als abgestuerzt)"""
        return True

    def api_get(self, p):
        """Weitere Daten zum Abholen (Bytes) – None = gibt es nicht."""
        return None

    # ---- Zustand: nur Aenderungen verschicken
    def publish(self, new):
        with self.lock:
            diff = {}
            for sl, d in new.items():
                o = self.snap.get(sl)
                ch = d if o is None else {k: v for k, v in d.items() if k not in o or o[k] != v}
                if ch:
                    diff[sl] = ch
            if not diff:
                return False
            self.snap = new
            self.seq += 1
            line = self._line({"t": "p", "n": self.seq, "d": diff})
            for q in list(self.pages):
                try:
                    q.put_nowait(line)
                except queue.Full:                       # Seite liest nicht mehr -> Leitung zu, sie holt sich danach alles neu
                    self.pages.remove(q)
                    q.dead = True
        return True

    @staticmethod
    def _line(o):
        return (json.dumps(o, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")

    def win(self, cmd, **kw):
        """Befehl an den Fenster-Prozess: show, hide, close, reload, look."""
        with self.lock:
            for q in self.wins:
                q.put_nowait(self._line(dict(kw, c=cmd)))
            return bool(self.wins)

    # ---- Server
    def serve(self):
        if self.srv:
            return
        import http.server
        import socketserver
        self.key = secrets.token_urlsafe(32)
        self.files = self._files()
        host = self

        class Srv(http.server.ThreadingHTTPServer):
            daemon_threads = True
            allow_reuse_address = not WIN                 # Windows: sonst koennte sich ein anderes Programm auf denselben Port setzen

            def server_bind(self):                        # ohne getfqdn (kann unter Windows Sekunden dauern)
                socketserver.TCPServer.server_bind(self)
                self.server_name, self.server_port = self.server_address[:2]

            def handle_error(self, request, addr):
                pass                                      # abgebrochene Leitung = Fenster zu, kein Fehler

        class H(http.server.BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"
            disable_nagle_algorithm = True
            timeout = 120

            def log_message(self, *a):
                pass

            def out(self, code, body=b"", ctype="application/json"):
                self.send_response(code)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.send_header("X-Content-Type-Options", "nosniff")
                if ctype.startswith("text/html"):
                    self.send_header("Content-Security-Policy", CSP)
                    self.send_header("Referrer-Policy", "no-referrer")
                self.end_headers()
                self.wfile.write(body)

            def js(self, o, code=200):
                self.out(code, json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))

            def allowed(self):
                if (self.headers.get("Host") or "") != "127.0.0.1:%d" % host.port:      # Schutz vor umgebogenen Adressen
                    return False
                o = self.headers.get("Origin")
                if o and o != "http://127.0.0.1:%d" % host.port:                        # fremde Website im Browser
                    return False
                return hmac.compare_digest((self.headers.get("X-Key") or "").encode("utf-8", "replace"), host.key.encode())

            def do_GET(self):
                p = unquote(self.path.split("?", 1)[0])
                if not p.startswith("/api/"):             # Oberflaeche selbst: enthaelt keine Daten, nur Dateien aus app/ui
                    f = host.files.get(p)
                    if not f or (self.headers.get("Host") or "") != "127.0.0.1:%d" % host.port:
                        return self.out(404, b"", "text/plain")
                    with open(f, "rb") as fh:
                        b = fh.read()
                    return self.out(200, b, MIME.get(os.path.splitext(f)[1].lower(), "application/octet-stream"))
                if not self.allowed():
                    return self.js({"error": "key"}, 403)
                if p == "/api/init":
                    return self.js(host.init_data())
                if p in ("/api/events", "/api/win"):
                    return self.stream(p == "/api/win")
                try:
                    b = host.api_get(p)
                except OSError:
                    b = None
                if b is not None:
                    return self.out(200, b, "application/octet-stream")
                self.js({"error": "path"}, 404)

            def stream(self, is_win):
                q = queue.Queue(0 if is_win else 400)
                with host.lock:
                    (host.wins if is_win else host.pages).append(q)
                    if is_win:
                        for c in host.win_hello():
                            q.put_nowait(host._line(c))
                    if not is_win:
                        host._page_gone = 0
                        q.put_nowait(host._line({"t": "s", "n": host.seq, "d": host.snap}))            # erst alles, danach nur noch Aenderungen
                try:
                    self.send_response(200)
                    self.send_header("Content-Type", "application/x-ndjson")
                    self.send_header("Cache-Control", "no-store")
                    self.send_header("Connection", "close")
                    self.end_headers()
                    self.close_connection = True
                    while not getattr(q, "dead", False):
                        try:
                            b = q.get(timeout=10)
                        except queue.Empty:
                            b = b"\n"                     # Lebenszeichen
                        self.wfile.write(b); self.wfile.flush()
                except OSError:
                    pass
                finally:
                    with host.lock:
                        l = host.wins if is_win else host.pages
                        if q in l:
                            l.remove(q)
                        if not is_win and not host.pages:
                            host._page_gone = time.time()

            def do_POST(self):
                if not self.allowed():
                    self.close_connection = True
                    return self.js({"error": "key"}, 403)
                n = int(self.headers.get("Content-Length") or 0)
                if n > 1_000_000:
                    self.close_connection = True
                    return self.js({"error": "size"}, 413)
                try:
                    d = json.loads(self.rfile.read(n).decode("utf-8") or "{}")
                    p = self.path
                    if p == "/api/cmd":
                        r = host.on_main(lambda: host.command(str(d.get("c")), d.get("a") or {}))
                        return self.js({"ok": 1, "r": r, "n": host.seq})         # n: ab dieser Aenderung gilt der Befehl als angekommen
                    if p == "/api/ready":
                        host._ready(d)
                    elif p == "/api/perf":
                        host._perf(d)
                    elif p == "/api/wininfo":
                        host._wininfo(d)
                    elif p == "/api/log":
                        host.log("neue Oberflaeche: " + str(d.get("m"))[:1500])
                    else:
                        return self.js({"error": "path"}, 404)
                    self.js({"ok": 1})
                except OSError:
                    raise
                except Exception as e:
                    host.log("neue Oberflaeche, Befehl %s: %s" % (self.path, traceback.format_exc()[-900:]))
                    self.js({"error": str(e)[:200]}, 500)

        self.srv = Srv(("127.0.0.1", 0), H)
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, kwargs={"poll_interval": 0.5}, daemon=True).start()

    def _files(self):
        """Feste Liste erlaubter Dateien – andere Pfade gibt es nicht."""
        out = {}
        for d, _s, names in os.walk(UI_DIR):
            for n in names:
                if os.path.splitext(n)[1].lower() in MIME:
                    f = os.path.join(d, n)
                    out["/" + os.path.relpath(f, UI_DIR).replace(os.sep, "/")] = f
        if self.INDEX in out:
            out["/"] = out[self.INDEX]
        for d in (RES, os.path.join(HERE, "..")):                  # Replay-Zeichner der Website (Ark-Overlay)
            f = os.path.join(d, "aoo", "aoo-live.js")
            if os.path.isfile(f):
                out["/aoo-live.js"] = f
                break
        for sub in ("gear", "mats", "ressourcen", "aoo"):               # Bilder der Items: in der .exe unter icons/, beim Entwickeln aus dem Repo
            for base in (os.path.join(RES, "icons", sub), os.path.join(HERE, "..", "icons", sub)):
                if os.path.isdir(base):
                    for n in os.listdir(base):
                        if n.lower().endswith((".webp", ".png")):
                            out["/icons/%s/%s" % (sub, n)] = os.path.join(base, n)
                    break
        for base in (os.path.join(RES, "heroicons"), os.path.join(HERE, "heroicons"), os.path.join(self.data or HERE, "heroicons")):      # Kommandanten-Bilder
            if os.path.isdir(base):
                for n in os.listdir(base):
                    if n.endswith(".png"):
                        out["/hero/" + n] = os.path.join(base, n)
                break
        for d in (RES, HERE):
            f = os.path.join(d, "Cinzel.ttf")
            if os.path.isfile(f):
                out["/Cinzel.ttf"] = f
                break
        return out

    # ---- Fenster-Prozess
    def alive(self):
        return self.proc is not None and self.proc.poll() is None

    def spawn(self, **opt):
        """Dieselbe .exe nochmal starten, aber nur als Fenster (benutzt die schon entpackten Dateien dieser Kopie mit)."""
        if self.alive():
            return
        self.serve()
        if "/" not in self.files:
            raise RuntimeError("Ordner ui fehlt")
        self.ready = False
        self._page_gone = 0
        info = dict(opt, port=self.port, key=self.key, pid=os.getpid(), store=os.path.join(self.data, "ui_web"))
        env = dict(os.environ)
        env[self.ENVV] = json.dumps(info)
        cmd = [sys.executable, self.ARG] if FROZEN else [sys.executable, self.SCRIPT, self.ARG]
        self.spawned = time.time()
        self.proc = subprocess.Popen(cmd, env=env, cwd=HERE, close_fds=True)
        threading.Thread(target=self._watch, args=(self.proc,), daemon=True).start()

    def _watch(self, p):
        """Wartet auf das Ende des Fensters, bemerkt haengende Starts und eine abgestuerzte Seite."""
        reloads = 0
        while True:
            try:
                code = p.wait(timeout=1)
                break
            except subprocess.TimeoutExpired:
                pass
            now = time.time()
            if not self.ready and now - self.spawned > 45:
                self.log("neue Oberflaeche: nach 45 s nicht bereit -> beendet")
                p.kill()
            elif self.ready and self._page_gone and now - self._page_gone > 12 and reloads < 3 and self.expect_page():
                reloads += 1
                self._page_gone = now
                self.log("neue Oberflaeche: Seite antwortet nicht -> neu laden")
                self.win("reload")
        if p is self.proc:
            self.proc = None
            self.hwnd = 0
            self._summary()
            if not getattr(p, "wfc_stop", False):          # nicht von uns selbst geschlossen
                self.on_exit(code)

    def stop(self, wait=3.0):
        """Fenster schliessen und warten, bis es wirklich weg ist (sonst sind Dateien der .exe noch gesperrt)."""
        p = self.proc
        if p is None:
            return
        p.wfc_stop = True
        if p.poll() is not None:
            return
        self.win("close")
        for last in (False, True):
            try:
                p.wait(timeout=wait if not last else 2)
                return
            except subprocess.TimeoutExpired:
                try:
                    p.kill()
                except OSError:
                    return

    def rects(self):
        """Bildschirm-Rechteck des neuen Fensters (fuer die Uhr-Erkennung: eigene Fenster ausblenden)."""
        if not (WIN and self.hwnd and self.alive()):
            return []
        try:
            import ctypes
            from ctypes import wintypes
            u, h, r = ctypes.windll.user32, wintypes.HWND(self.hwnd), wintypes.RECT()
            if u.IsWindowVisible(h) and not u.IsIconic(h) and u.GetWindowRect(h, ctypes.byref(r)):
                return [(r.left, r.top, r.right, r.bottom)]
        except Exception:
            pass
        return []

    # ---- Messwerte (stehen in app_log.txt, damit man alt und neu vergleichen kann)
    def _ready(self, d):
        first = not self.ready
        self.ready = True
        if first:
            self.shown_ms = int((time.time() - self.spawned) * 1000)
            self.log("⏱ neu: Fenster bereit nach %d ms (Seite aufgebaut in %d ms) · Grafik: %s" % (self.shown_ms, int(d.get("ms") or 0), str(d.get("gpu"))[:120]))
            self.on_ready()

    def _perf(self, d):
        for k in ("sw", "lag", "cmd"):
            for name, ms in (d.get(k) or [])[:200]:
                ms = float(ms)
                self.stat[k].append(ms)
                if (k == "sw" and ms > 50) or (k == "lag" and ms > 100):
                    self.log("⏱ neu, langsam: %s %s – %d ms" % ("Seite" if k == "sw" else "Hänger auf Seite", str(name)[:30], ms))

    def _summary(self):
        s = self.stat
        if s["sw"]:
            v = sorted(s["sw"])
            self.log("⏱ neu: %d Seitenwechsel, Mitte %.1f ms, längster %.0f ms · Hänger über 100 ms: %d · Befehle: %d, Mitte %.0f ms"
                     % (len(v), v[len(v) // 2], v[-1], sum(1 for x in s["lag"] if x > 100), len(s["cmd"]), sorted(s["cmd"])[len(s["cmd"]) // 2] if s["cmd"] else 0))
        self.stat = {"sw": [], "lag": [], "cmd": []}

    def _wininfo(self, d):
        if d.get("hwnd"):
            self.hwnd = int(d["hwnd"])


WEBVIEW2 = "https://go.microsoft.com/fwlink/p/?LinkId=2124703"      # kostenlose Installation von Microsoft


def CTX_AN(S):
    return bool(S.CTX["on"])


class AppUi(Host):
    """Verbindet die App (rok_app.App) mit dem neuen Fenster."""

    def __init__(self, app, R):
        super().__init__(R.log, R.DATA)
        self.a, self.R = app, R
        self.root = app.root
        self.on = False                    # neue Oberflaeche ist die sichtbare
        self.old_open = True               # altes Fenster ist gerade offen
        self._due = False
        self._dlg, self._dlg_n, self._sidx, self._crash = None, 0, [], []
        self.seite, self._soll, self._stamp, self._stamp_t, self._pg, self._nav_n = None, True, None, 0, {"k": "", "g": 0, "t": None}, 0
        self._menu, self._menu_n, self._menu_f, self._pics = None, 0, [], {}
        if R.UIS is not None:
            R.UIS.CTX["ui"] = self

    # ---- alt / neu umschalten
    def hidden(self):
        """Altes Fenster ist zu -> seine Seiten nicht im Hintergrund bauen."""
        return self.on and not self.old_open

    def start(self, minimized=False, wait=False):
        """Neues Fenster starten. Das alte verschwindet erst, wenn das neue fertig ist. wait = erst zeigen, wenn RoK laeuft."""
        if int(self.a.cfg.get("ui_try") or 0) >= 2:         # zweimal hintereinander nicht bis „bereit“ gekommen -> nicht noch einmal haengen bleiben
            self.a.cfg["ui_try"] = 0
            self.back(self.a.t("ui_fail"))
            return
        self.on = True
        self.R.save_cfg(self.a.cfg)
        self.push()
        if not wait:
            self._spawn(minimized)

    def _spawn(self, minimized=False):
        if self.alive():
            return
        g = self.a.cfg.get("ui_win") or {}
        self.a.cfg["ui_try"] = int(self.a.cfg.get("ui_try") or 0) + 1
        self.R.save_cfg(self.a.cfg)
        try:
            self.spawn(min=bool(minimized), x=g.get("x"), y=g.get("y"), w=g.get("w") or 1060, h=g.get("h") or 720, max=bool(g.get("max")),
                       title="Wiz fan Club App", icon=os.path.join(RES, "icon.ico"), look=self.a.cfg.get("ui_look") or None)
        except Exception as e:
            self.log("neue Oberflaeche starten: %s" % e)
            self.back(self.a.t("ui_fail"))

    def later(self, fn):
        """fn im Fenster-Faden des Kerns starten. Beim App-Start kann das neue Fenster schneller fertig sein als der Kern -> kurz warten."""
        for _i in range(15):
            try:
                self.root.after(0, fn)
                return
            except RuntimeError:                           # Kern laeuft noch nicht (Tkinter wartet selbst schon bis zu 1 s)
                time.sleep(0.1)
        raise RuntimeError("Kern antwortet nicht")

    def on_ready(self):
        self.later(self._hide_old)

    def _hide_old(self):
        self.a.cfg["ui_try"] = 0
        self.R.save_cfg(self.a.cfg)
        if self.on and self.old_open:
            self.old_open = False
            self.root.withdraw()

    def back(self, msg=None, page=None, ask=False, web=False):
        """Notfall: das Fenster startet nicht (z. B. WebView2 fehlt) -> einfache Ansicht bis zum naechsten Start."""
        self.on = False
        self.R.save_cfg(self.a.cfg)
        self.show_old(page)
        self.root.update_idletasks()
        self.stop()
        if msg:
            self.log("neue Oberflaeche: " + msg)
            self.a.flash("⚠ " + msg)
            if ask:
                if web:
                    if self.R.messagebox.askyesno("Wiz fan Club", msg):
                        import webbrowser
                        webbrowser.open(WEBVIEW2)
                else:
                    self.R.messagebox.showinfo("Wiz fan Club", msg)

    def show_old(self, page=None, go=None):
        """Altes Fenster zeigen (ganz oder nur fuer eine Seite, die es in der neuen Oberflaeche noch nicht gibt)."""
        self.old_open = True
        a = self.a
        cur, pc = getattr(a, "_pcur", None), a.__dict__.setdefault("_pcache", {})
        for k, fr in list(pc.items()):                     # gemerkte Seiten sind veraltet -> frisch bauen
            if fr is not cur:
                fr.destroy()
            pc.pop(k, None)
        if go:
            go()
        elif page:
            a.go(page)
        else:
            a.render()
        a.root.deiconify()
        a.dark_title()
        a.root.lift()
        try:
            a.root.attributes("-topmost", True)
            a.root.after(300, lambda: a.root.attributes("-topmost", False))
        except Exception:
            pass

    def close_old(self):
        """X am alten Fenster, waehrend die neue Oberflaeche laeuft: nur dieses Fenster zu."""
        self.old_open = False
        self.root.withdraw()
        self.touch()

    def on_exit(self, code):
        def f():
            if not self.on:
                return
            if code == EXIT_OK:                            # Fenster mit X geschlossen -> App beenden wie bisher
                self.a.quit()
                return
            now = time.time()
            self._crash = [t for t in self._crash if now - t < 300] + [now]
            self.log("neue Oberflaeche: Fenster beendet (Code %s)" % code)
            if self.ready and len(self._crash) <= 2:
                self._spawn()
            else:
                self.back(self.a.t("ui_noweb" if code == EXIT_NOWEB else "ui_fail"), ask=True, web=code == EXIT_NOWEB)
        try:
            self.later(f)
        except Exception:                                  # App wird gerade beendet
            pass

    def show(self, minimized=False):
        """App nach vorne holen (Link von der Website, zweiter Start, RoK gestartet)."""
        if self.alive():
            self.win("show")
        else:
            self._spawn(minimized)

    def hide(self):
        self.win("hide")

    # ---- Zustand
    def on_main(self, fn, timeout=20):
        box, ev = {}, threading.Event()

        def run():
            try:
                box["r"] = fn()
            except Exception as e:
                box["e"] = e
                self.log("Befehl: " + traceback.format_exc()[-900:])
            finally:
                ev.set()
        self.later(run)
        if not ev.wait(timeout):
            raise RuntimeError("Zeit abgelaufen")
        if "e" in box:
            raise RuntimeError(str(box["e"]))
        return box.get("r")

    def touch(self):
        """Etwas hat sich vielleicht geaendert -> gleich einmal vergleichen und nur Unterschiede schicken."""
        if self.on and not self._due:
            self._due = True
            self.root.after(20, self._flush)

    def _flush(self):
        self._due = False
        if self.on:
            self.push()

    def push(self):
        self.seite_pruefen()
        try:
            self.publish(self.build())
        except Exception:
            self.log("neue Oberflaeche, Zustand: " + traceback.format_exc()[-900:])

    # ---- Seiten aus dem Baukasten (ui_seiten.py)
    EIGEN = ("home", "cal", "gear", "look", "plan", "baul", "kvk")          # diese Seiten haben eine eigene Datei in app/ui

    def neu_bauen(self):
        self._soll = True

    def bereit(self):
        return self.on and self.ready and self.alive()

    def _braucht(self):
        a = self.a
        if a.page == "home":                                       # Einrichtung beim ersten Start
            return None if a.cfg.get("setup_done") or (a.cfg.get("token") and a.cfg.get("links")) else a.page_setup
        if a.page == "gear":                                       # Anhang unter der neuen Gear-Seite: scannen und aendern
            return a.page_gear_teil
        return None if a.page in self.EIGEN else getattr(a, "page_" + a.page, None)

    def seite_pruefen(self):
        """Seite neu beschreiben, wenn sich etwas geaendert hat."""
        a, S = self.a, self.R.UIS
        if S is None or not self.on:
            return
        if not self._soll and self.seite is not None and a.page in a.DYN_PAGES and time.time() - self._stamp_t > 3:
            self._stamp_t = time.time()                             # neue Berichte -> Zahlen auf der offenen Seite mitziehen
            if a.page_stamp(a.page) != self._stamp and not CTX_AN(S):
                self._soll = True
        if self._soll and not CTX_AN(S):
            self._soll = False
            alt, bau = self.seite, self._braucht()
            t0 = time.time()
            if alt is not None:
                alt.tot = dict(alt.w)
                offen = [w for w in alt.wins] if alt.key == a.page else []
                for k in list(alt.kids):
                    if k not in offen:
                        k.destroy()
                self._alt = alt
            self.seite = None
            if bau:
                s = self.seite = S.Seite(self, a.page)
                if alt is not None and alt.wins and alt.key == a.page:         # offenes Fensterchen bleibt ueber der neu gebauten Seite stehen
                    for w in alt.wins:
                        self._umzug(w, alt, s)
                try:
                    top = getattr(a, "pagetop_" + a.page, None)
                    if top and a.page != "home":
                        tb = S.Frame(s, bg=self.R.C["bg"]); tb.pack(fill="x", pady=(0, self.R.px(8)))
                        top(tb)
                    body = S.Frame(s, bg=self.R.C["bg"]); body.pack(fill="both", expand=True)
                    bau(body)
                except Exception:
                    self.log("Seite %s: %s" % (a.page, traceback.format_exc()[-1500:]))
                a._owners_keys = tuple(sorted(a.scanner.owners))
                self._stamp, self._stamp_t = a.page_stamp(a.page) if a.page in a.DYN_PAGES else None, time.time()
            self.R.slow_log("Seite %s (neu)" % a.page, t0)
            self._pg = {"k": a.page, "g": self.seite.gen if self.seite else 0, "t": self.seite.baum() if self.seite else None}
        elif self.seite is not None and self.seite.dirty:
            self._pg = dict(self._pg, t=self.seite.baum())

    def _umzug(self, w, alt, neu):
        """offenes Fensterchen an die neue Seite haengen"""
        def geh(x):
            x.r = neu
            x.n = neu.neu(x)
            for k in x.kids:
                geh(k)
        w.master = neu
        neu.kids.append(w); neu.wins.append(w)
        geh(w)

    def held(self, hid):
        f = self.a.icons.file_for(hid) if hid else None
        return "/hero/" + os.path.basename(f) if f else ""

    def bild(self, im):
        """Bild aus der App (Tk) -> Adresse fuer das Fenster"""
        if not im:
            return ""
        k = str(im)
        x = self._pics.get(k)
        if x is None or x[0] is not im:
            try:
                import base64
                d = im.tk.call(k, "data", "-format", "png")
                b = d if isinstance(d, bytes) else str(d).encode("latin-1")
                x = (im, "data:image/png;base64," + base64.b64encode(b).decode("ascii"))
            except Exception as e:
                self.log("Bild: %s" % e)
                x = (im, "")
            if len(self._pics) > 60:
                self._pics.clear()
            self._pics[k] = x
        return x[1]

    def do_page(self, g):
        p = str(g.get("p"))
        if p in {x[0] for x in self.R.PAGES} or p in self.EIGEN:
            if p != self.a.page or g.get("neu"):
                self.a.go(p)

    def do_w(self, g):
        """Klick, Eingabe … auf ein Element einer Baukasten-Seite. Laeuft gleich danach, damit Rueckfragen („Wirklich loeschen?“) warten duerfen."""
        self.root.after(0, lambda: self._w(g))

    def _w(self, g):
        S = self.R.UIS
        s, n = self.seite, int(g.get("n") or 0)
        if g.get("g") != (s.gen if s else 0):
            s = getattr(self, "_alt", None)
            if s is None or s.gen != g.get("g"):
                return
            w = s.tot.get(n)
        else:
            w = s.w.get(n)
        if w is None:
            return
        self.a._user_act = time.time()
        vor, S.CTX["on"] = S.CTX["on"], True
        try:
            w.event(str(g.get("e")), g)
        except self.R.tk.TclError as e:
            self.log("Klick: %s" % e)
        except Exception as e:
            self.log("Klick auf %s: %s" % (self.a.page, traceback.format_exc()[-1500:]))
            self.a.flash("⚠ " + str(e)[:120])
        finally:
            S.CTX["on"] = vor
        if self.seite is not None:
            self.seite.dirty = True                                 # Schalter und Felder koennen sich geaendert haben
        self.push()

    # ---- Rueckfragen, die auf eine Antwort warten (wie messagebox)
    def _warten(self, **d):
        v = self.R.UIS._tk.StringVar(self.root, value="")
        box = {}
        S = self.R.UIS
        vor, S.CTX["on"] = S.CTX["on"], False                       # waehrend der Frage laeuft die App normal weiter

        def fertig(x):
            box["x"] = x
            v.set("1")
        self._dlg_n += 1
        self._dlg_cb = (fertig, fertig)
        self._dlg = dict(d, id=self._dlg_n)
        self.show()
        self.push()
        try:
            self.root.wait_variable(v)
        except self.R.tk.TclError:
            pass
        finally:
            S.CTX["on"] = vor
        return box.get("x")

    def frage(self, _n, titel="", text="", **k):
        return bool(self._warten(text=str(text), ask=True))

    def meldung(self, _n, titel="", text="", **k):
        self._warten(text=str(text), ask=False)
        return "ok"

    def eingabe(self, _n, titel="", text="", **k):
        x = self._warten(text=str(text), ask=True, inp=str(k.get("initialvalue") or ""))
        return str(x.get("v", "")) if isinstance(x, dict) else None

    def datei(self, n, **k):
        """Ordner / Datei waehlen: das macht das Fenster selbst, dann liegt die Auswahl sicher vorne."""
        v = self.R.UIS._tk.StringVar(self.root, value="")
        self._pick_n = getattr(self, "_pick_n", 0) + 1
        nr, box = self._pick_n, {}

        def fertig(p):
            box["p"] = p
            v.set("1")
        self._pick_cb = (nr, fertig)
        if not self.win("pick", id=nr, art=n, start=str(k.get("initialdir") or ""), name=str(k.get("initialfile") or ""), typ=[[str(a), " ".join(b) if isinstance(b, (tuple, list)) else str(b)] for a, b in k.get("filetypes") or []]):
            return getattr(self.R.filedialog._alt, n)(**k)
        S = self.R.UIS
        vor, S.CTX["on"] = S.CTX["on"], False
        try:
            self.root.wait_variable(v)
        finally:
            S.CTX["on"] = vor
        return str(box.get("p") or "")

    def menue(self, m):
        self._menu_f = []
        self._menu_n += 1
        self._menu = {"id": self._menu_n, "l": m.liste(self._menu_f)}

    def do_menu(self, g):
        i, m = int(g.get("i", -1)), self._menu
        self._menu = None
        if m and m["id"] == g.get("id") and 0 <= i < len(self._menu_f):
            self.root.after(0, lambda f=self._menu_f[i]: self._mausf(f))

    def _mausf(self, f):
        S = self.R.UIS
        vor, S.CTX["on"] = S.CTX["on"], True
        try:
            f()
        except Exception as e:
            self.log("Menue: " + traceback.format_exc()[-900:])
            self.a.flash("⚠ " + str(e)[:120])
        finally:
            S.CTX["on"] = vor
        if self.seite is not None:
            self.seite.dirty = True
        self.push()

    KIND = {"⭐": "main", "🌾": "farm", "🎮": "pilot", "👤": "other", "⚡": "auto", "👥": "all"}

    def accounts(self):
        """[Wert, Name, Gruppe, Art] – aus derselben Liste wie in der alten Oberflaeche."""
        out, grp = [], ""
        for v, t in self.a.acc_items():
            t = t.strip()
            ic, _s, nm = t.strip("─ ").partition(" ")
            if v is None:
                grp = nm.strip()
            else:
                out.append([str(v), nm.strip() or t, grp, self.KIND.get(ic, "other")])
        return out

    @staticmethod
    def plain(t):
        """Symbol am Anfang weg – die neue Oberflaeche zeichnet eigene."""
        h, _s, r = str(t).partition(" ")
        return r if r and not any(c.isalnum() for c in h) else str(t)

    def build(self):
        a, T = self.a, self.a.t
        cfg, now, sc = a.cfg, time.time(), a.scanner
        ov, al = cfg["overlay"], cfg["alerts"]
        accs = self.accounts()
        mg = str(a.main_gid() or "")
        msg, ts = a._flash
        fresh = bool(msg) and now - ts < 8
        ment = now < getattr(a, "_mention_until", 0)
        ut, _c = a.upd_text()
        ust = a._upd.get("state") or ("new" if a.update_avail else "")
        up = getattr(a, "_last_upload", None)
        act = sc.active[0]
        rows = [["act", "good" if act else "", T("ui_st_act"), a.acc_name(act) if act else "–"],
                ["up", "", T("ui_st_up"), T("ui_st_up_v", t=a.ago(up[0]), n=up[1]) if up else T("ui_st_none" if cfg.get("upload") else "ui_st_off")],
                ["mail", "", T("ui_st_mail"), sc.status or "…"]]
        hl, ha = getattr(sc, "heat_left", None), getattr(sc, "heat_arch", None)
        if hl or ha:
            rows.append(["heat", "", T("ui_st_heat"), T("ui_st_left", n=hl) if hl else str(ha)])
        if cfg.get("loot_up", True):
            ls, ll = sc.loot_stat, getattr(sc, "loot_left", 0)
            rows.append(["loot", "", T("ui_st_loot"), T("ui_st_loot_v", r=ls.get("rows", 0), d=ls.get("days", 0)) + ((", " + T("ui_st_left", n=ll)) if ll else "")])
        if getattr(a, "up_err", None) and now < (getattr(sc, "_up_wait", 0) or 0):
            rows.append(["err", "bad", T("ui_st_err"), str(a.up_err)[:120]])
        pilots = [x for x in accs if x[0].isdigit() and x[0] != mg]
        ark = None                                           # v2.2: Ark-Replay im Spiel erkannt -> Zeile auf der Startseite
        if a._rp.get("st") in ("ok", "uhr", "fremd") and time.time() - a._rp.get("st_t", 0) < 30:
            nm = next((a.aoo_vs(m, True) for m in a.aoorec.matches if a.aool and m["id"] == a.aool.get("id")), "") if a._rp["st"] == "ok" else ""
            ark = [a._rp["st"], nm, a.replay_text()[0]]
        return {
            "pg": self._pg,
            "app": {"fav": [str(k) for k in cfg.get("nav_fav") or []], "lang": cfg.get("lang", "de"), "lead": bool(a.lead_ok()), "dialog": self._dlg, "menu": self._menu,
                    "flash": [round(ts, 2), str(msg)] if fresh else None},
            "side": {"conn": bool(cfg.get("token")), "user": cfg.get("user_name") or "?", "gid": mg, "pilot": a.pilot_name() or "",
                     "status": ("%s %s" % (T("mention_title"), getattr(a, "_mention_text", "")[:60])) if ment else (str(msg) if fresh else (sc.status or "")),
                     "alarm": ment, "focus": str(ov.get("focus", "auto")), "accs": accs},
            "upd": {"st": ust, "text": self.plain(ut), "pct": int(a._upd.get("pct") or 0), "ver": (a.update_avail or {}).get("ver"),
                    "info": T("upd_old_m", old=self.R.APP_VERSION, new=a.update_avail["ver"]) if a.update_avail else "",
                    "old": T("upd_old_s", old=self.R.APP_VERSION) if ust == "new" else "", "msg": a.upd_msg(),
                    "err": str(a._upd.get("err") or "") if ust == "err" else ""},
            "home": {"setup": bool(cfg.get("setup_done") or (cfg.get("token") and cfg.get("links"))), "mode": a.mode(), "mode_auto": bool(cfg.get("mode_auto")),
                     "ark_auto": bool(cfg.get("ark_auto", True)), "ark": ark, "sound": bool(al.get("sound_on", True)), "vol": int(al.get("master_vol", 100)),
                     "ov_on": bool(ov.get("all_on", True)), "click": bool(ov.get("clickthrough", False)), "ca": "durch" if ov.get("click_art") == "durch" else "weich", "rows": rows,
                     "ovn": bool(ov.get("ov_neu")) or a.ovn is None, "ovn_s": a.ovn_status()[0], "cov": bool(ov.get("cal_win")),
                     "pilot_on": bool(cfg.get("pilot_on") and cfg.get("pilot_gid")), "pilot_gid": str(cfg.get("pilot_gid") or ""), "pilots": pilots},
            "look": {"v": {k: v for k, v in (cfg.get("ui_look") or {}).items() if k in ("skin", "bg", "c", "size")}, "old": bool(cfg.get("ui_look_old", True))},
            "sync": self.planner(),
            "off": a.off_daten() if a.page == "pve" else self.snap.get("off") or {},
            "ovs": {"neu": bool(ov.get("ov_neu")), "style": ov.get("style", "tiles"), "box": ov.get("ov_box", "card"), "size": int(ov.get("size", 11)), "alpha": round(float(ov.get("alpha", 0.85)), 2),
                    "cal": bool(ov.get("cal_win")), "cn": int(ov.get("cal_n", 4)), "cs": ov.get("cal_style", "full"), "csz": int(ov.get("cal_size", 11)),
                    "ck": [k for k in self.R.CAL_KINDS if k not in (ov.get("cal_off") or [])], "kinds": list(self.R.CAL_KINDS),
                    "aon": bool(ov.get("ark_ov", True)), "alay": a.ark_lay(), "apan": a.ark_flags(), "aat": ov.get("ark_at", "t"), "asz": float(ov.get("ark_sz", 1)), "aal": float(ov.get("ark_al", 0.84)),
                    "arun": a.ark_on(), "avs": a.ark_vs_text() if a.page == "aoo" else "", "apos": bool(ov.get("ark_p")), "afein": a.ark_fein(),
                    "ars": time.time() - a.__dict__.get("_rs", {}).get("ark_p", 0) < 6, "aundo": bool(a.undo_da("ark_p")), **{k: int(ov.get(k, d)) for k, (d, _v) in a.ARK_NUM.items()}},
        }

    def planner(self):
        """Kalender, Gear und Plan: kommen fertig gerechnet von der Website (app_sync), dazu Countdowns und Erinnerungen der App."""
        a = self.a
        sd = a.sync_data() or {}
        rem = [{"id": str(r.get("id")), "n": str(r.get("n") or ""), "wd": [int(x) for x in r.get("wd") or []], "date": r.get("date") or "", "time": r.get("time") or "00:00",
                "pre": int(r.get("pre") or 0), "on": bool(r.get("on", True)), "ov": bool(r.get("ov", True)), "next": int(a.rem_next(r) or 0)} for r in a.reminders()]
        run = {x.get("p") for x in a.timers_run()}
        B = a.baulur()
        bau = {k: B[k] for k in ("on", "art", "a", "b", "start", "pre", "min", "ov")}
        bau["ex"] = {k: v for k, v in (B.get("ex") or {}).items() if k >= time.strftime("%Y-%m-%d", time.localtime(time.time() - 86400))}
        bau["next"] = [[int(x * 1000), int(y * 1000), i, n] for x, y, i, n in a.baulur_naechste(8)]
        W_ = a.cfg.get("ark_woche") if isinstance(a.cfg.get("ark_woche"), dict) else {}
        ark = {"ts": int(W_["ts"] * 1000) if a.ark_woche() else 0, "wd": W_.get("wd", 5), "time": W_.get("time") or "20:00", "pre": int(W_.get("pre", 30))}
        return {"kvk": a.kvk_daten(), "utc": a.zeit_utc(), "off": [k for k in a.cfg["overlay"].get("cal_off") or []], "ark": ark, "baul": bau, "t": sd.get("t") or 0, "cal": sd.get("cal") or [], "gems": sd.get("gems"), "plan": sd.get("plan"), "sets": sd.get("sets") or [], "ov": list(a.cfg.get("gear_ov") or []), "ed": sorted(str(x) for x in a.__dict__.get("_gear_open") or ()),
                "cd": ["%s|%s" % (e.get("k"), e.get("date")) for e in sd.get("cal") or [] if a.cal_pk(e) in run], "rem": rem}

    def init_data(self):
        a, R = self.a, self.R
        lang = a.cfg.get("lang", "de")
        nav = [{"k": k, "lab": lab, "sub": sub, "grp": R.IN_GROUP.get(k), "hide": k in R.NAV_HIDDEN} for k, _i, lab, sub in R.PAGES]
        grp = [{"k": g[0], "lab": g[2], "after": g[4]} for g in R.NAV_GROUPS]
        at = {n["k"]: i for i, n in enumerate(nav)}             # Seiten, die es nur in der neuen Oberflaeche gibt
        nav.insert(at["set"], {"k": "look", "lab": "look_tab", "sub": "look_sub", "grp": R.IN_GROUP.get("set"), "hide": False})
        nav.insert(at["cal"] + 1, {"k": "baul", "lab": "baul_tab", "sub": "baul_sub", "grp": R.IN_GROUP.get("cal"), "hide": False})
        nav.insert(at["cal"] + 2, {"k": "kvk", "lab": "kvk_tab", "sub": "kvk_sub", "grp": R.IN_GROUP.get("cal"), "hide": False})
        nav.insert(at["gear"] + 3, {"k": "plan", "lab": "plan_tab", "sub": "plan_sub", "grp": R.IN_GROUP.get("gear"), "hide": False})
        return {"ver": R.APP_VERSION + (" Test" if R.UPD_BRANCH == "test" else ""), "lang": lang, "txt": R.TXT.get(lang) or R.TXT["de"], "nav": nav, "grp": grp}

    # ---- Rueckfragen (alt: Meldungsfenster, neu: im Fenster selbst)
    def ask(self, text, yes, no=None):
        self._dlg_n += 1
        self._dlg_cb = (yes, no)
        self._dlg = {"id": self._dlg_n, "text": text, "ask": bool(yes)}
        self.show()
        self.push()

    def say(self, text):
        self.ask(text, None)

    # ---- Befehle aus dem Fenster (laufen im Fenster-Faden des Kerns)
    def command(self, name, g):
        f = getattr(self, "do_" + name, None) if name.isidentifier() else None
        if f is None:
            raise KeyError("Befehl %s" % name)
        self.a._user_act = time.time()
        r = f(g)
        self.push()
        return r

    def do_mode(self, g):
        self.a.set_mode(str(g.get("v")))

    def do_mode_auto(self, g):
        self.a.cfg["mode_auto"] = bool(g.get("v")); self.R.save_cfg(self.a.cfg)

    def do_ark_auto(self, g):
        self.a.cfg["ark_auto"] = bool(g.get("v")); self.R.save_cfg(self.a.cfg)

    def do_sound(self, g):
        on = bool(g.get("v"))
        self.a.cfg["alerts"]["sound_on"] = on; self.R.SOUND_MASTER["on"] = on
        self.R.save_cfg(self.a.cfg)

    def do_vol(self, g):
        v = max(0, min(100, int(g.get("v", 100))))
        self.a.cfg["alerts"]["master_vol"] = v; self.R.SOUND_MASTER["vol"] = v
        self.R.save_cfg(self.a.cfg); self.R.play_sound("ding", 80)

    def do_overlay(self, g):
        self.a.set_master(bool(g.get("v")))

    def do_click(self, g):
        self.a.set_clickthrough(bool(g.get("v")))

    def do_click_art(self, g):
        self.a.set_click_art(str(g.get("v")))

    def do_zeit(self, g):
        self.a.zeit_setz(bool(g.get("utc")))

    def do_cal_hide(self, g):
        """Event-Art ueberall aus- oder einblenden (Kalender, Liste, Events-Overlay)."""
        k, ov = str(g.get("k")), self.a.cfg["overlay"]
        if k in self.R.CAL_KINDS:
            off = [x for x in ov.get("cal_off") or [] if x != k]
            ov["cal_off"] = off + [k] if g.get("v") else off
            self.R.save_cfg(self.a.cfg); self.a.calwin.draw(True)

    def do_ark_woche(self, g):
        t = re.fullmatch(r"(\d{1,2}):(\d{2})", str(g.get("time") or ""))
        if g.get("weg"):
            return self.a.ark_woche_weg()
        if not t or int(t.group(1)) > 23 or int(t.group(2)) > 59 or int(g.get("wd")) not in (5, 6):
            raise ValueError("Uhrzeit")
        self.a.ark_woche_setz(int(g["wd"]), "%02d:%s" % (int(t.group(1)), t.group(2)), max(0, min(1440, int(g.get("pre") or 0))))

    def do_ovn(self, g):
        self.a.set_ovn(bool(g.get("v")))

    def do_ovs(self, g):
        self.a.set_ovs(str(g.get("k")), g.get("v"))

    def do_fav(self, g):
        """Seiten, die links oben angepinnt sind (Reihenfolge = Reihenfolge des Anpinnens)"""
        gibt = {n["k"] for n in self.init_data()["nav"] if not n["hide"]}
        self.a.cfg["nav_fav"] = list(dict.fromkeys(str(k) for k in (g.get("v") or []) if str(k) in gibt))[:12]
        self.R.save_cfg(self.a.cfg)

    def do_ov_tab(self, g):
        t, s = str(g.get("t")), str(g.get("s"))
        if t in self.a.OV_TREE and s in [x[0] for x in self.a.OV_TREE[t]]:
            self.a.search_go(("ov", t, s))

    def do_cal_ov(self, g):
        self.a.sw_set("cal", bool(g.get("v")))

    def do_focus(self, g):
        v = str(g.get("v"))
        if v in {x[0] for x in self.accounts()}:
            self.a.set_focus(v)

    def do_pilot(self, g):
        gid = g.get("gid")
        if gid is not None and str(gid) not in {x[0] for x in self.accounts() if x[0].isdigit()}:
            return
        self.a.pilot_set(on=g.get("on"), gid=gid)

    def do_update(self, g):
        self.a.upd_click()

    def do_upd_seen(self, g):
        self.a.upd_seen()

    def do_upd_web(self, g):
        import webbrowser
        if self.a.update_avail:
            webbrowser.open(self.a.update_avail["url"])

    def do_site(self, g):
        self.a.open_site()

    def do_look(self, g):
        v, w = g.get("v") or {}, g.get("win") or {}
        hexc = lambda c: bool(re.fullmatch(r"#[0-9a-fA-F]{6}", str(c or "")))
        look = {"skin": str(v.get("skin"))[:12], "bg": str(v.get("bg"))[:12], "c": v["c"] if hexc(v.get("c")) else "#f5c542", "size": int(v.get("size") or 100)}
        for k in ("bg", "side", "text", "gold", "gold2"):        # vom Fenster ausgerechnet: fuer Titelleiste, Startfarbe und altes Design
            if hexc(w.get(k)):
                look["w_" + k] = w[k]
        look["w_light"] = bool(w.get("light"))
        self.a.cfg["ui_look"] = look
        self.R.save_cfg(self.a.cfg)
        self.win("look", look=look)

    def do_lang(self, g):
        v = str(g.get("v"))
        if v in ("de", "en") and v != self.a.cfg.get("lang", "de"):
            self.a.set_lang(v)

    def do_look_old(self, g):
        self.a.cfg["ui_look_old"] = bool(g.get("v")); self.R.save_cfg(self.a.cfg)

    # ---- Planer
    def do_sync_now(self, g):
        self.a.sync_fetch(True); self.a.flash("↻ " + self.a.t("sync_busy"))

    def do_cal_cd(self, g):
        for e in (self.a.sync_data() or {}).get("cal") or []:
            if e.get("k") == g.get("k") and e.get("date") == g.get("date"):
                self.a.cal_cd_toggle(e)
                return

    def do_gear_ed(self, g):
        ed, sid = self.a.__dict__.setdefault("_gear_open", set()), str(g.get("id"))
        (ed.add if g.get("v") else ed.discard)(sid)
        self.neu_bauen()

    def do_gear_ov(self, g):
        sid = str(g.get("id"))
        if sid in {str(s.get("id")) for s in (self.a.sync_data() or {}).get("sets") or []}:
            o = [x for x in self.a.cfg.get("gear_ov") or [] if x != sid]
            self.a.cfg["gear_ov"] = o + [sid] if g.get("v") else o
            self.R.save_cfg(self.a.cfg); self.a._sig_reset()

    def do_rem_set(self, g):
        """Erinnerung anlegen oder aendern (alles gepruefte Werte)."""
        t = re.fullmatch(r"(\d{1,2}):(\d{2})", str(g.get("time") or ""))
        if not t or int(t.group(1)) > 23 or int(t.group(2)) > 59:
            raise ValueError("Uhrzeit")
        d = str(g.get("date") or "")
        if d:
            time.strptime(d, "%Y-%m-%d")
        L = self.a.reminders()
        r = next((x for x in L if str(x.get("id")) == str(g.get("id"))), None) if g.get("id") else None
        if r is None:
            r = {"id": "r%d" % int(time.time() * 1000)}
            L.append(r)
        r.update(n=str(g.get("n") or "").strip()[:40] or "⏰", time="%02d:%s" % (int(t.group(1)), t.group(2)), pre=max(0, min(1440, int(g.get("pre") or 0))),
                 wd=[] if d else sorted({int(x) for x in g.get("wd") or [] if 0 <= int(x) <= 6}), on=bool(g.get("on", True)), ov=bool(g.get("ov", True)))
        r.pop("date", None)
        if d:
            r["date"] = d
        self.R.save_cfg(self.a.cfg)

    def do_rem_del(self, g):
        self.a.cfg["reminders"] = [x for x in self.a.reminders() if str(x.get("id")) != str(g.get("id"))]
        self.R.save_cfg(self.a.cfg)

    def do_off(self, g):
        self.a.off_setz(str(g.get("k")), g.get("v"))

    def do_kvk_edit(self, g):
        self.a.kvk_edit(g.get("v") or {})

    def do_kvk_sync(self, g):
        """Seite ist offen: Stand der Website holen (hoechstens alle 45 s)."""
        if time.time() - getattr(self.a, "_sync_at", 0) > 45:
            self.a.sync_fetch(True)

    def do_baul_set(self, g):
        """Baulur-Run einstellen (alles gepruefte Werte)."""
        a, B = self.a, self.a.baulur()
        for k in ("on", "ov"):
            if k in g:
                B[k] = bool(g[k])
        if g.get("art") in ("gleich", "wechsel"):
            B["art"] = g["art"]
        for k in ("a", "b"):
            if isinstance(g.get(k), list):
                B[k] = a.uhrzeiten(g[k]) or B[k]
        if "start" in g:
            d = str(g.get("start") or "")
            time.strptime(d, "%Y-%m-%d")
            B["start"] = d
        if not B.get("start"):
            B["start"] = time.strftime("%Y-%m-%d")
        for k, lo, hi in (("pre", 0, 1440), ("min", 1, 600)):
            if k in g:
                B[k] = max(lo, min(hi, int(g.get(k) or 0)))
        self._baul_speichern(B)

    def do_baul_tag(self, g):
        """Nur fuer einen Tag andere Zeiten (t = Liste) oder wieder wie geplant (t = null)."""
        a, B, d = self.a, self.a.baulur(), str(g.get("date") or "")
        time.strptime(d, "%Y-%m-%d")
        ex = dict(B.get("ex") or {})
        if g.get("t") is None:
            ex.pop(d, None)
        else:
            ex[d] = a.uhrzeiten(g["t"])
        B["ex"] = ex
        self._baul_speichern(B)

    def _baul_speichern(self, B):
        heute = time.strftime("%Y-%m-%d", time.localtime(time.time() - 86400))
        B["ex"] = {k: v for k, v in (B.get("ex") or {}).items() if k >= heute}      # vorbei: weg damit
        B["v27"] = 1
        self.a.cfg["baulur"] = B
        self.R.save_cfg(self.a.cfg)
        self.a.calwin.draw(True)

    def do_search_index(self, g):
        ix = self.a.search_index()
        self._sidx = [d for _l, _w, d in ix]
        return [[l, w, d[0], bool(d[1] or d[2])] for l, w, d in ix]

    def do_search_go(self, g):
        i = int(g.get("i", -1))
        if 0 <= i < len(self._sidx):
            self.a._user_act = time.time()
            self.a.search_go(self._sidx[i])

    def do_answer(self, g):
        if not self._dlg or g.get("id") != self._dlg["id"]:
            return
        self._dlg = None
        yes, no = self._dlg_cb
        f = yes if g.get("ok") else no
        if f and f is no and yes is no:                          # wartende Frage: bekommt die Antwort selbst
            f({"v": str(g["v"])} if g.get("ok") and "v" in g else bool(g.get("ok")))
        elif f:
            f()

    def _wininfo(self, d):
        super()._wininfo(d)
        pk = d.get("pick")
        if isinstance(pk, list) and len(pk) == 2 and getattr(self, "_pick_cb", (None,))[0] == pk[0]:
            f, self._pick_cb = self._pick_cb[1], (None, None)
            self.later(lambda: f(str(pk[1] or "")))
        g = d.get("geo")
        if isinstance(g, dict):
            o = self.a.cfg.get("ui_win") or {}
            self.a.cfg["ui_win"] = dict(o, **{k: g[k] for k in ("x", "y", "w", "h", "max") if k in g and isinstance(g[k], (int, bool))})


# ================================================================ 2. Prozess: nur das Fenster
class Client:
    def __init__(self, port, key):
        self.port, self.key = port, key

    def open(self, path, body=None, timeout=5):
        import http.client
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=timeout)
        c.request("POST" if body is not None else "GET", path, json.dumps(body).encode("utf-8") if body is not None else None,
                  {"X-Key": self.key, "Content-Type": "application/json"})
        return c, c.getresponse()

    def post(self, path, body, timeout=3):
        try:
            c, r = self.open(path, body, timeout)
            r.read(); c.close()
            return r.status == 200
        except Exception:
            return False


def _dark_title(hwnd, look=None):
    """Titelleiste in der Farbe der App, auch wenn Windows anders eingestellt ist."""
    look = look or {}
    bgr = lambda c: int(c[5:7] + c[3:5] + c[1:3], 16)
    try:
        import ctypes
        d = ctypes.windll.dwmapi.DwmSetWindowAttribute
        for attr, val in ((20, 0 if look.get("w_light") else 1), (35, bgr(look.get("w_side") or "#0b0e16")), (36, bgr(look.get("w_text") or "#e2e8f0"))):      # hell/dunkel; Win 11: Farbe der Leiste und Schrift
            v = ctypes.c_int(val)
            d(ctypes.c_void_p(hwnd), attr, ctypes.byref(v), 4)
    except Exception:
        pass


def window_main():
    """Einstieg mit --ui-window. Kein Tkinter, kein Scanner, keine Dateien vom Spiel."""
    try:
        inf = json.loads(os.environ.pop(ENV, "") or "{}")
        cl = Client(int(inf["port"]), inf["key"])
    except Exception:
        return EXIT_ERR
    try:
        import webview
        g = webview.initialize("edgechromium" if WIN else "qt")
        g = g or webview.guilib
        if WIN:
            import webview.platforms.winforms as wf
            if getattr(wf, "renderer", "") != "edgechromium":
                cl.post("/api/log", {"m": "WebView2 fehlt (gefunden: %s)" % getattr(wf, "renderer", "?")})
                return EXIT_NOWEB
    except Exception:
        cl.post("/api/log", {"m": "Fenster-Baustein laden: " + traceback.format_exc()[-1200:]})
        return EXIT_ERR
    webview.settings["ALLOW_FILE_URLS"] = False
    webview.settings["OPEN_EXTERNAL_LINKS_IN_BROWSER"] = True
    url = "http://127.0.0.1:%d/#k=%s" % (cl.port, inf["key"])      # Teil hinter # verlaesst das Fenster nie
    W, H = max(900, int(inf.get("w") or 1060)), max(600, int(inf.get("h") or 720))
    x, y = inf.get("x"), inf.get("y")
    try:                                                          # gemerkter Platz nur, wenn der Bildschirm noch da ist
        if x is None or y is None or not any(s.x <= x + 80 < s.x + s.width and s.y <= y + 20 < s.y + s.height for s in webview.screens):
            x = y = None
    except Exception:
        x = y = None
    st = {"max": bool(inf.get("max")), "min": bool(inf.get("min")), "bye": False}
    w = webview.create_window(inf.get("title") or "Wiz fan Club App", url, width=W, height=H, x=x, y=y, min_size=(900, 600), background_color=(inf.get("look") or {}).get("w_bg") or "#07090f",
                              minimized=st["min"], maximized=st["max"] and not st["min"], text_select=False, zoomable=False)

    def geo():
        d = {"max": st["max"]}
        try:
            if not st["max"] and not st["min"]:
                d.update(x=int(w.x), y=int(w.y), w=int(w.width), h=int(w.height))
        except Exception:
            pass
        return d

    def shown():
        h = 0
        if WIN:
            try:
                h = int(w.native.Handle.ToInt64())
                _dark_title(h, inf.get("look"))
            except Exception:
                pass
        cl.post("/api/wininfo", {"hwnd": h})

    def closing():
        if WIN or not st["bye"]:
            cl.post("/api/wininfo", {"geo": geo()}, 1.5)

    def maxi():
        st.update(max=True, min=False)

    def mini():
        st["min"] = True

    def rest():
        st.update(max=False, min=False)

    def resized(*_a):
        if WIN and st["max"]:                                     # manche Windows-Versionen melden „wiederhergestellt“ nur als neue Groesse
            try:
                st["max"] = "Maximized" in str(w.native.WindowState)
            except Exception:
                pass
    w.events.shown += shown
    w.events.closing += closing
    w.events.maximized += maxi
    w.events.minimized += mini
    w.events.restored += rest
    w.events.resized += resized

    def pick(d):
        """Ordner oder Datei waehlen lassen"""
        p = ""
        try:
            FD = webview.FileDialog
            art = {"askdirectory": FD.FOLDER, "asksaveasfilename": FD.SAVE}.get(d.get("art"), FD.OPEN)
            k = {}
            if d.get("start") and os.path.isdir(d["start"]):
                k["directory"] = d["start"]
            if art is FD.SAVE:
                k["save_filename"] = d.get("name") or ""
            if art is not FD.FOLDER:
                k["file_types"] = tuple("%s (%s)" % (re.sub(r"[^\w ]", "", a).strip() or "Dateien", ";".join(b.split())) for a, b in d.get("typ") or [])
            r = w.create_file_dialog(art, **k)
            p = r if isinstance(r, str) else str(r[0]) if r else ""
        except Exception:
            cl.post("/api/log", {"m": "Auswahl: " + traceback.format_exc()[-900:]})
        cl.post("/api/wininfo", {"pick": [d.get("id"), p]})

    def listen():
        """Befehle vom Kern. Ist der Kern weg, schliesst sich das Fenster."""
        w.events.shown.wait(30)
        miss = 0
        while miss < 4:
            try:
                c, r = cl.open("/api/win", timeout=30)
                if r.status != 200:
                    raise OSError(r.status)
                miss = 0
                while True:
                    ln = r.readline()
                    if not ln:
                        break
                    if not ln.strip():
                        continue
                    ln_d = json.loads(ln.decode("utf-8"))
                    cmd = ln_d.get("c")
                    if cmd == "close":
                        st["bye"] = True
                        w.destroy()
                        return
                    if cmd == "show":
                        w.show()
                        if st["min"]:
                            w.restore()
                        w.on_top = True
                        time.sleep(0.3)
                        w.on_top = False
                    elif cmd == "hide":
                        w.hide()
                    elif cmd == "pick":
                        threading.Thread(target=pick, args=(ln_d,), daemon=True).start()
                    elif cmd == "look" and WIN:
                        _dark_title(int(w.native.Handle.ToInt64()), ln_d.get("look"))
                    elif cmd == "reload":
                        w.load_url(url)
            except Exception:
                pass
            miss += 1
            time.sleep(1)
        w.destroy()
    threading.Thread(target=listen, daemon=True).start()
    try:
        webview.start(gui="edgechromium" if WIN else "qt", private_mode=False, storage_path=inf.get("store") or None,
                      icon=inf.get("icon") if os.path.isfile(str(inf.get("icon") or "")) else None)
    except Exception:
        cl.post("/api/log", {"m": "Fenster: " + traceback.format_exc()[-1200:]})
        return EXIT_ERR
    return EXIT_OK


# ================================================================ Selbsttest (laeuft beim Bauen auf GitHub unter Windows)
PROBE = {"w": [], "f": 0, "c": [{"d": d, "a": "f"} for d in (
    {"k": "card", "t": "⚔ Karte", "fo": 1, "n": 1, "c": [{"d": {"k": "t", "x": "Text mit 🗑 Symbol", "s": 9, "o": "muted", "w": 1}, "a": "s"}, {"d": {"k": "hr"}, "a": "f"}, {"d": {"k": "h", "c": [
        {"d": {"k": "b", "n": 2, "x": "💾 Knopf", "a": "gold"}, "a": "c"}, {"d": {"k": "sp"}, "g": 3}, {"d": {"k": "ch", "n": 3, "x": "Pille", "v": 1}, "a": "c"}]}, "a": "f"}]},
    {"k": "fl", "c": [{"d": {"k": "seg", "n": 4, "o": ["A", "B"], "v": 0}}, {"d": {"k": "sw", "n": 5, "x": "Schalter", "v": 1}}, {"d": {"k": "in", "n": 6, "v": "Feld", "w": 8}},
                      {"d": {"k": "dd", "n": 7, "x": "Wahl", "o": [["Gruppe", 1], ["Eins"], ["Zwei"]], "v": 1}}, {"d": {"k": "sl", "n": 8, "v": 50, "a": [0, 100], "x": "50 %"}},
                      {"d": {"k": "dots", "n": 9, "o": ["", "#f87171"], "v": 0}}, {"d": {"k": "info", "t": "Info", "x": "Text"}}]},
    {"k": "g", "w": [1, 1], "c": [{"d": {"k": "kpi", "t": "⚔ KP", "x": "1", "m": "2", "o": "gold", "mo": "dim"}, "r": 0, "o": 0}, {"d": {"k": "f", "b": "card2", "c": []}, "r": 0, "o": 1}]},
    {"k": "mt", "n": 10, "h": ["Marsch", ["n", "Kämpfe"], ["kp", "KP"]], "v": "kp", "r": [[["A", "B"], ["", ""], [["1", ""], ["2", "gold"]], 0.5]], "bk": "kp", "x": "-"},
    {"k": "ml", "n": 11, "r": [{"k": "a", "p": "X 1 · Y 2", "b": 1, "r": "Ball", "a": "jetzt", "f": 1, "x": "Text", "m": ""}], "x": "-", "cp": "Kopieren"},
    {"k": "cv", "h": 40, "n": 12, "e": "w", "it": [["rr", [8, 1, 90, 1, 98, 1, 98, 8, 98, 30, 98, 38, 90, 38, 8, 38, 1, 38, 1, 30, 1, 8, 1, 1], "card2", "line", 1], ["t", [50, 20], "text", "Zeichnung", 9, 1, "center"]]})]}


def ui_test(out):
    """--ui-test=<Datei>: startet das Fenster als zweiten Prozess mit Beispieldaten, wartet auf „bereit“ und schreibt das Ergebnis in die Datei."""
    import tempfile
    lines, done = [], threading.Event()
    res = {"ok": False, "code": None}

    class T(Host):
        def init_data(self):
            return {"ver": "Test", "lang": "de", "txt": TEXTS["de"], "grp": [], "test": True,
                    "nav": [{"k": k, "lab": t, "sub": t, "grp": None, "hide": False} for k, t in (("home", "ui_menu"), ("mk", "ui_info"), ("cal", "cal_list"), ("gear", "plan_mats"), ("plan", "plan_tab"), ("look", "look_tab"), ("ovl", "ui_overlay"))]}

        def command(self, name, g):
            return name

        def on_ready(self):
            res["ok"] = True
            done.set()

        def on_exit(self, code):
            res["code"] = code
            done.set()
    h = T(lines.append, tempfile.mkdtemp(prefix="wfc_ui_"))
    h.publish({"app": {"lang": "de", "lead": True, "dialog": None, "flash": None},
               "side": {"conn": True, "user": "Test", "gid": "1", "pilot": None, "status": "", "alarm": False, "focus": "auto", "accs": [["auto", "Auto", "", "auto"]]},
               "upd": {"st": "", "text": "", "pct": 0, "ver": None, "info": "", "err": "", "old": "", "msg": False},
               "home": {"setup": True, "mode": "fight", "mode_auto": False, "ark_auto": True, "sound": True, "vol": 80, "ov_on": True, "click": False, "ca": "weich", "rows": [],
                        "pilot_on": False, "pilot_gid": "", "pilots": []},
               "ovs": {"neu": True, "style": "big", "box": "none", "size": 11, "alpha": 0.85, "cal": True, "cn": 5, "cs": "next", "csz": 11, "ck": ["egg"], "aon": True, "alay": "cast", "apan": {"ob": True}, "aat": "b",
                       "asz": 1.0, "aal": 0.84, "arun": False, "apos": True, "ark_nf": 6, "ark_nb": 3, "ark_nr": 7},
               "look": {"v": {"skin": "klar", "bg": "farbe", "c": "#5aa9ff", "size": 100}, "old": True},
               "sync": {"t": int(time.time() * 1000), "ov": [], "cd": [], "rem": [], "sets": [{"id": "s", "name": "Test", "pct": 40, "crit": 1, "slots": [{"s": "helm", "n": "Helm", "ic": "/icons/gear/helm_of_the_conqueror.webp", "rar": "legendary", "t": 1, "r": 100}]}],
                        "cal": [{"k": "egg", "name": "Egg Event", "date": time.strftime("%Y-%m-%d", time.gmtime()), "days": 2, "rot": "", "cost": 100}], "gems": {"now": 1000, "day": 10, "list": []},
                        "plan": {"n": 1, "need": {"iron": 5}, "stock": {"iron": 1}, "day": {"iron": 0.1}, "steps": [{"set": "s", "s": "helm", "n": "Helm", "ic": "", "k": "tier", "t": 2, "day": 3, "c": {"iron": 5}}]}}})
    try:
        h.spawn(w=1060, h=720)
        done.wait(60)
        time.sleep(2)
        h.publish(dict(h.snap, pg={"k": "mk", "g": 1, "t": PROBE}))      # eine Baukasten-Seite mit jedem Element
        time.sleep(4)                                      # solange baut das Fenster alle Seiten einmal auf, Fehler landen in lines
        h.stop()
        closed = not h.alive()
    except Exception:
        lines.append(traceback.format_exc())
        closed = False
    ok = res["ok"] and closed and not any("Error" in x for x in lines)
    txt = "%s · Ende-Code %s · sauber geschlossen: %s\n%s\n" % ("OK" if ok else "FEHLER", res["code"], "ja" if closed else "nein", "\n".join(lines))
    with open(out, "w", encoding="utf-8") as f:
        f.write(txt)
    return 0 if ok else 1


def entry(argv):
    """Startparameter fuer Fenster und Selbsttest. None = normale App."""
    if "--ui-window" in argv:
        return window_main()
    t = next((a for a in argv if a.startswith("--ui-test=")), None)
    if t:
        return ui_test(t.partition("=")[2])
    return None


if __name__ == "__main__":
    rc = entry(sys.argv[1:])
    sys.stdout and sys.stdout.flush()
    os._exit(0 if rc is None else rc)
